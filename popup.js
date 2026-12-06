import { DICTIONARY_STORAGE_KEY, buildEffectiveDictionary, setActiveDictionary } from "./lib/vph-dictionary.js";
import {
  PROFILE_LABELS,
  comparePayloadToRules,
  detectPayloadProfile,
  getDefaultProfile,
  getDefaultRules,
  getSupportedProfiles,
  parsePayload,
  sanitizeRules
} from "./lib/parser.js";

const STORAGE_KEY = "payloadInspectorRules";
const MODE_KEY = "payloadInspectorMode";
const SESSION_KEY = "payloadInspectorSession";
const SESSION_TTL_MS = 5 * 60 * 1000;

const payloadInput = document.querySelector("#payloadInput");
const pasteButton = document.querySelector("#pasteButton");
const statusLine = document.querySelector("#statusLine");
const clearButton = document.querySelector("#clearButton");
const openOptionsButton = document.querySelector("#openOptionsButton");
const copyReadableButton = document.querySelector("#copyReadableButton");
const apiModeButton = document.querySelector("#apiModeButton");
const jsModeButton = document.querySelector("#jsModeButton");
const apiSubtypeSwitcher = document.querySelector("#apiSubtypeSwitcher");
const salesSubtypeButton = document.querySelector("#salesSubtypeButton");
const leadSubtypeButton = document.querySelector("#leadSubtypeButton");
const validationCard = document.querySelector("#validationCard");
const suspectLine = document.querySelector("#suspectLine");
const parsedCard = document.querySelector("#parsedCard");
const parsedSummary = document.querySelector("#parsedSummary");
const missingRequiredSummary = document.querySelector("#missingRequiredSummary");
const missingRecommendedSummary = document.querySelector("#missingRecommendedSummary");
const extraSummary = document.querySelector("#extraSummary");
const missingRequiredList = document.querySelector("#missingRequiredList");
const missingRecommendedList = document.querySelector("#missingRecommendedList");
const extraList = document.querySelector("#extraList");
const specialBlock = document.querySelector("#specialBlock");
const specialList = document.querySelector("#specialList");
const parsedTableBody = document.querySelector("#parsedTableBody");

let lastReadablePayload = "";
let currentMode = getDefaultProfile();
// true until the user picks a type with the toggles; a new paste turns it back on
let autoDetect = true;
const TEXTAREA_MAX_LINES = 25;
const COPY_BUTTON_LABEL = "Copy parsed parameters";

async function saveSession(payloadText) {
  if (!payloadText) {
    await chrome.storage.local.remove(SESSION_KEY);
    return;
  }

  await chrome.storage.local.set({
    [SESSION_KEY]: {
      payload: payloadText,
      savedAt: Date.now()
    }
  });
}

async function clearSession() {
  await chrome.storage.local.remove(SESSION_KEY);
}

async function restoreSession() {
  const stored = await chrome.storage.local.get(SESSION_KEY);
  const session = stored[SESSION_KEY];

  if (!session?.payload || !session?.savedAt) {
    return false;
  }

  if (Date.now() - session.savedAt > SESSION_TTL_MS) {
    await clearSession();
    return false;
  }

  payloadInput.value = session.payload;
  autoSizeTextarea();
  await analyzePayload({ persist: false });
  return true;
}

function autoSizeTextarea() {
  const styles = window.getComputedStyle(payloadInput);
  const lineHeight = Number.parseFloat(styles.lineHeight) || 20;
  const paddingTop = Number.parseFloat(styles.paddingTop) || 0;
  const paddingBottom = Number.parseFloat(styles.paddingBottom) || 0;
  const borderTop = Number.parseFloat(styles.borderTopWidth) || 0;
  const borderBottom = Number.parseFloat(styles.borderBottomWidth) || 0;
  const maxHeight = (lineHeight * TEXTAREA_MAX_LINES) + paddingTop + paddingBottom + borderTop + borderBottom;

  payloadInput.style.height = "auto";
  payloadInput.style.height = `${Math.min(payloadInput.scrollHeight, maxHeight)}px`;
  payloadInput.style.overflowY = payloadInput.scrollHeight > maxHeight ? "auto" : "hidden";
}

function setModeUI(mode) {
  currentMode = mode;

  [
    [apiModeButton, mode === "api-sales" || mode === "api-lead"],
    [jsModeButton, mode === "js-sales" || mode === "js-lead"],
    [salesSubtypeButton, mode === "api-sales" || mode === "js-sales"],
    [leadSubtypeButton, mode === "api-lead" || mode === "js-lead"]
  ].forEach(([button, isActive]) => {
    button.classList.toggle("chip-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  apiSubtypeSwitcher.hidden = false;

  if (mode === "js-sales") {
    payloadInput.placeholder = "oid=8BD5A44D-9D2E-F111-99E0-0050569DF051&currcd=USD&amt1=42.95&cat1=Horse%20Supplies";
  } else if (mode === "js-lead") {
    payloadInput.placeholder = "oid=OID-123&custprofileid=UUID-123&custid=657584&custemail=3be1c5898e7d600b2765f964e27cf0af531c4970";
  } else if (mode === "api-lead") {
    payloadInput.placeholder = "CampaignId=49232&ActionTrackerId=70053&EventDate=01-AUG-2017%2023%3A55%3A24%20PST&IpAddress=76.35.76.208&ClickId=clickid123&OrderId=OID-123&CustomerId=657584&CustomerEmail=3be1c5898e7d600b2765f964e27cf0af531c4970&CustomerStatus=NEW&OrderPromoCode=PROMO-123";
  } else {
    payloadInput.placeholder = "CampaignId=49232&ActionTrackerId=70053&EventDate=27-Mar-2026%2008%3A42%3A23%20UTC";
  }
}

async function loadMode() {
  const stored = await chrome.storage.local.get(MODE_KEY);
  const supportedProfiles = new Set(getSupportedProfiles().map((profile) => profile.id));
  const storedMode = stored[MODE_KEY];
  setModeUI(supportedProfiles.has(storedMode) ? storedMode : getDefaultProfile());
}

async function saveMode(mode) {
  setModeUI(mode);
  await chrome.storage.local.set({
    [MODE_KEY]: mode
  });
}

async function getRules(mode = currentMode) {
  const stored = await chrome.storage.local.get(STORAGE_KEY);
  const allStoredRules = stored[STORAGE_KEY] || {};
  const hasLegacyShape = allStoredRules.requiredText || allStoredRules.recommendedText || allStoredRules.optionalText;

  if (mode === "api-sales" && hasLegacyShape) {
    return sanitizeRules(allStoredRules, mode);
  }

  if (!allStoredRules[mode]) {
    return getDefaultRules(mode);
  }

  return sanitizeRules(allStoredRules[mode], mode);
}

function renderResultCards(container, items, emptyLabel, variant) {
  container.replaceChildren();

  if (!items.length) {
    const empty = document.createElement("div");
    empty.className = "result-item result-item-empty";
    empty.textContent = emptyLabel;
    container.append(empty);
    return;
  }

  items.forEach((item) => {
    const row = document.createElement("div");
    row.className = `result-item result-item-${variant}`;

    const name = document.createElement("strong");
    name.textContent = item.raw || item.key || item.originalKey || "";

    const description = document.createElement("span");
    description.textContent = item.description || "";

    row.append(name, description);
    container.append(row);
  });
}

function formatReadablePayload(entries) {
  return entries
    .map((entry) => `${entry.displayKey}=${entry.value}`)
    .join("\n");
}

function toTitleCase(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function renderParsedRows(rows) {
  parsedTableBody.replaceChildren();

  rows.forEach((row) => {
    const tr = document.createElement("tr");

    const parameterCell = document.createElement("td");
    parameterCell.className = "parameter-cell";
    parameterCell.textContent = row.displayKey;

    const valueCell = document.createElement("td");
    valueCell.className = "value-cell";
    valueCell.textContent = row.value || "(empty)";

    if (row.warning) {
      const warning = document.createElement("span");
      warning.className = "value-warning";
      warning.textContent = row.warning;
      valueCell.append(warning);
      tr.classList.add("has-warning");
    }

    if (row.dataType) {
      tr.title = `Expected: ${row.dataType}`;
    }

    const levelCell = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = `level-badge level-${row.level}`;
    badge.textContent = toTitleCase(row.level);
    levelCell.append(badge);

    tr.append(parameterCell, valueCell, levelCell);
    parsedTableBody.append(tr);
  });
}

async function analyzePayload({ persist = true } = {}) {
  const rawPayload = payloadInput.value.trim();

  if (!rawPayload) {
    validationCard.hidden = true;
    parsedCard.hidden = true;
    lastReadablePayload = "";
    parsedTableBody.replaceChildren();
    if (persist) {
      await clearSession();
    }
    return;
  }

  let detection = null;
  if (autoDetect) {
    detection = detectPayloadProfile(rawPayload);
    if (detection) {
      setModeUI(detection.profile);
    }
  }

  suspectLine.textContent = !autoDetect
    ? `Type set manually: ${PROFILE_LABELS[currentMode]}.`
    : detection
      ? `Looks like a ${detection.label} conversion${detection.reasons.length ? ` (found ${detection.reasons.slice(0, 4).join(", ")})` : " (no item or revenue fields found)"}. Use the toggles under the box to change it.`
      : "";

  const rules = await getRules(currentMode);
  const parsed = parsePayload(rawPayload, currentMode, rules);
  const comparison = comparePayloadToRules(parsed, rules);

  lastReadablePayload = formatReadablePayload(parsed.entries);
  payloadInput.value = lastReadablePayload;
  autoSizeTextarea();

  parsedSummary.textContent = `${parsed.entries.length} params`;
  missingRequiredSummary.textContent = `${comparison.missingRequired.length} Missing Required`;
  missingRecommendedSummary.textContent = `${comparison.missingRecommended.length} Missing Recommended`;
  extraSummary.textContent = `${comparison.extras.length} Unexpected`;

  renderResultCards(missingRequiredList, comparison.missingRequired, "No required parameters missing", "required");
  renderResultCards(missingRecommendedList, comparison.missingRecommended, "No recommended parameters missing", "recommended");
  renderResultCards(extraList, comparison.extras, "No unexpected parameters", "extra");
  renderResultCards(specialList, comparison.specialParams, "No special session payload found", "special");
  specialBlock.hidden = comparison.specialParams.length === 0;
  renderParsedRows(comparison.parsedRows);

  validationCard.hidden = false;
  parsedCard.hidden = false;

  if (persist) {
    await saveSession(lastReadablePayload);
  }
}

let statusTimer = null;

function showStatus(message) {
  statusLine.textContent = message;
  statusLine.hidden = !message;
  window.clearTimeout(statusTimer);
  if (message) {
    statusTimer = window.setTimeout(() => showStatus(""), 6000);
  }
}

pasteButton.addEventListener("click", async () => {
  // If the box already has text, parse that text as it is. Clear the box first to paste from the clipboard.
  if (payloadInput.value.trim()) {
    showStatus("");
    await analyzePayload();
    return;
  }

  let text = "";
  try {
    text = await navigator.clipboard.readText();
  } catch (error) {
    showStatus(`Could not read the clipboard (${error?.message || error}). If you just updated the extension, reload it on chrome://extensions and try again.`);
    return;
  }

  if (!text.trim()) {
    showStatus("The clipboard is empty. Copy a payload first.");
    return;
  }

  showStatus("");
  autoDetect = true;
  payloadInput.value = text;
  autoSizeTextarea();
  await analyzePayload();
});

// A toggle click overrides auto-detection for the current payload and re-checks it with the chosen type.
function chooseMode(mode) {
  autoDetect = false;
  saveMode(mode);
  if (payloadInput.value.trim()) {
    analyzePayload();
  }
}

apiModeButton.addEventListener("click", () => {
  chooseMode(currentMode === "js-lead" ? "api-lead" : "api-sales");
});

jsModeButton.addEventListener("click", () => {
  chooseMode(currentMode === "api-lead" ? "js-lead" : "js-sales");
});

salesSubtypeButton.addEventListener("click", () => {
  chooseMode(currentMode.startsWith("js") ? "js-sales" : "api-sales");
});

leadSubtypeButton.addEventListener("click", () => {
  chooseMode(currentMode.startsWith("js") ? "js-lead" : "api-lead");
});

payloadInput.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
    analyzePayload();
  }
});

payloadInput.addEventListener("input", autoSizeTextarea);

clearButton.addEventListener("click", async () => {
  payloadInput.value = "";
  validationCard.hidden = true;
  parsedCard.hidden = true;
  specialBlock.hidden = true;
  parsedTableBody.replaceChildren();
  lastReadablePayload = "";
  autoSizeTextarea();
  await clearSession();
});

openOptionsButton.addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

copyReadableButton.addEventListener("click", async () => {
  if (!lastReadablePayload) {
    showStatus("Nothing to copy yet. Paste and parse a payload first.");
    return;
  }

  try {
    await navigator.clipboard.writeText(lastReadablePayload);
  } catch (error) {
    showStatus(`Could not copy (${error?.message || error}).`);
    return;
  }

  copyReadableButton.textContent = "Copied!";
  window.setTimeout(() => {
    copyReadableButton.textContent = "Copy parsed";
  }, 1500);
});

async function loadParameterList() {
  const stored = await chrome.storage.local.get(DICTIONARY_STORAGE_KEY);
  setActiveDictionary(buildEffectiveDictionary(stored[DICTIONARY_STORAGE_KEY]));
}

async function initPopup() {
  await loadParameterList();
  await loadMode();
  autoSizeTextarea();
  await restoreSession();
}

initPopup();
