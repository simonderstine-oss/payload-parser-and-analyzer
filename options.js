import {
  getAliasReference,
  getDefaultProfile,
  getDefaultRules,
  getSupportedProfiles,
  rulesToText,
  sanitizeRules
} from "./lib/parser.js";
import { VPH_PARAMETERS } from "./lib/vph-dictionary.js";

const STORAGE_KEY = "payloadInspectorRules";
const MODE_KEY = "payloadInspectorMode";

const profileSelect = document.querySelector("#profileSelect");
const requiredInput = document.querySelector("#requiredInput");
const recommendedInput = document.querySelector("#recommendedInput");
const optionalInput = document.querySelector("#optionalInput");
const aliasSection = document.querySelector("#aliasSection");
const aliasList = document.querySelector("#aliasList");
const saveButton = document.querySelector("#saveButton");
const resetButton = document.querySelector("#resetButton");
const statusMessage = document.querySelector("#statusMessage");

function setStatus(message) {
  statusMessage.textContent = message;
  window.setTimeout(() => {
    if (statusMessage.textContent === message) {
      statusMessage.textContent = "";
    }
  }, 2500);
}

function getSelectedProfile() {
  return profileSelect.value || getDefaultProfile();
}

function populateProfiles() {
  profileSelect.replaceChildren();
  getSupportedProfiles().forEach((profile) => {
    const option = document.createElement("option");
    option.value = profile.id;
    option.textContent = profile.label;
    profileSelect.append(option);
  });
}

async function loadSelectedProfile() {
  const stored = await chrome.storage.local.get(MODE_KEY);
  const selectedProfile = stored[MODE_KEY] || getDefaultProfile();
  profileSelect.value = selectedProfile;
}

function renderAliasReference() {
  const profile = getSelectedProfile();
  const aliases = getAliasReference(profile);

  aliasList.replaceChildren();
  aliasSection.hidden = aliases.length === 0;

  aliases.forEach((alias) => {
    const row = document.createElement("div");
    row.className = "alias-row";

    const shortened = document.createElement("code");
    shortened.textContent = alias.shortened;

    const arrow = document.createElement("span");
    arrow.className = "alias-arrow";
    arrow.textContent = "->";

    const canonical = document.createElement("code");
    canonical.textContent = alias.canonical;

    row.append(shortened, arrow, canonical);
    aliasList.append(row);
  });
}

async function loadRules() {
  const stored = await chrome.storage.local.get(STORAGE_KEY);
  const allStoredRules = stored[STORAGE_KEY] || {};
  const profile = getSelectedProfile();
  const hasLegacyShape = allStoredRules.requiredText || allStoredRules.recommendedText || allStoredRules.optionalText;
  const rules = profile === "api-sales" && hasLegacyShape
    ? sanitizeRules(allStoredRules, profile)
    : allStoredRules[profile]
      ? sanitizeRules(allStoredRules[profile], profile)
      : getDefaultRules(profile);
  const { requiredText, recommendedText, optionalText } = rulesToText(rules);

  requiredInput.value = requiredText;
  recommendedInput.value = recommendedText;
  optionalInput.value = optionalText;
  renderAliasReference();
}

async function saveRules() {
  const stored = await chrome.storage.local.get(STORAGE_KEY);
  const allStoredRules = stored[STORAGE_KEY] || {};
  const hasLegacyShape = allStoredRules.requiredText || allStoredRules.recommendedText || allStoredRules.optionalText;
  const profile = getSelectedProfile();
  const payload = {
    requiredText: requiredInput.value,
    recommendedText: recommendedInput.value,
    optionalText: optionalInput.value
  };

  const nextStoredRules = hasLegacyShape
    ? {
        "api-sales": {
          requiredText: allStoredRules.requiredText || "",
          recommendedText: allStoredRules.recommendedText || "",
          optionalText: allStoredRules.optionalText || ""
        }
      }
    : allStoredRules;

  await chrome.storage.local.set({
    [STORAGE_KEY]: {
      ...nextStoredRules,
      [profile]: payload
    }
  });

  setStatus("Rules saved");
}

async function resetDefaults() {
  const stored = await chrome.storage.local.get(STORAGE_KEY);
  const allStoredRules = stored[STORAGE_KEY] || {};
  const hasLegacyShape = allStoredRules.requiredText || allStoredRules.recommendedText || allStoredRules.optionalText;
  const profile = getSelectedProfile();
  const defaults = getDefaultRules(profile);
  const { requiredText, recommendedText, optionalText } = rulesToText(defaults);

  requiredInput.value = requiredText;
  recommendedInput.value = recommendedText;
  optionalInput.value = optionalText;

  const nextStoredRules = hasLegacyShape
    ? {
        "api-sales": {
          requiredText: allStoredRules.requiredText || "",
          recommendedText: allStoredRules.recommendedText || "",
          optionalText: allStoredRules.optionalText || ""
        }
      }
    : allStoredRules;

  await chrome.storage.local.set({
    [STORAGE_KEY]: {
      ...nextStoredRules,
      [profile]: {
        requiredText,
        recommendedText,
        optionalText
      }
    }
  });

  setStatus("Defaults restored");
}

// ---- Parameter reference tables ------------------------------------------

const referenceFilter = document.querySelector("#referenceFilter");
const apiReferenceBody = document.querySelector("#apiReferenceBody");
const jsReferenceBody = document.querySelector("#jsReferenceBody");
const apiCount = document.querySelector("#apiCount");
const jsCount = document.querySelector("#jsCount");

function requirementNote(entry) {
  const parts = [];
  if (entry.req) {
    parts.push(`Requirement: ${entry.req}`);
  }
  if (entry.type) {
    parts.push(`Type: ${entry.type}`);
  }
  if (entry.source === "example") {
    parts.push("Seen in example payloads; not listed on the VPH Matrix sheet.");
  }
  return parts.join("\n");
}

// API list: every dictionary entry. JS list: entries with a JS alias, plus lowercase JS-only names like _ir.
const API_ROWS = VPH_PARAMETERS.map((entry) => ({
  primary: entry.name,
  secondary: entry.js || "",
  type: entry.type || "",
  description: entry.desc || "",
  note: requirementNote(entry),
  search: [entry.name, ...(entry.aliases || []), entry.js || "", entry.type || "", entry.desc || ""].join(" ")
}));

const JS_ROWS = VPH_PARAMETERS
  .filter((entry) => entry.js || /^[a-z_]/.test(entry.name))
  .map((entry) => ({
    primary: entry.js || entry.name,
    secondary: entry.js ? entry.name : "",
    type: entry.type || "",
    description: entry.desc || "",
    note: requirementNote(entry),
    search: [entry.js || "", entry.name, entry.type || "", entry.desc || ""].join(" ")
  }));

function renderReferenceRows(tbody, rows, query) {
  tbody.replaceChildren();
  const needle = query.trim().toLowerCase();
  const visible = rows.filter((row) => !needle || row.search.toLowerCase().includes(needle));

  if (!visible.length) {
    const empty = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.className = "reference-empty";
    cell.textContent = "No parameters match this filter.";
    empty.append(cell);
    tbody.append(empty);
    return visible.length;
  }

  visible.forEach((row) => {
    const tr = document.createElement("tr");
    tr.title = row.note;

    const primary = document.createElement("td");
    const code = document.createElement("code");
    code.textContent = row.primary;
    primary.append(code);

    const secondary = document.createElement("td");
    secondary.className = "reference-secondary";
    secondary.textContent = row.secondary || "-";

    const type = document.createElement("td");
    type.className = "reference-type";
    type.textContent = row.type || "-";

    const description = document.createElement("td");
    description.textContent = row.description;

    tr.append(primary, secondary, type, description);
    tbody.append(tr);
  });

  return visible.length;
}

function renderReference() {
  const query = referenceFilter.value;
  apiCount.textContent = `${renderReferenceRows(apiReferenceBody, API_ROWS, query)} of ${API_ROWS.length}`;
  jsCount.textContent = `${renderReferenceRows(jsReferenceBody, JS_ROWS, query)} of ${JS_ROWS.length}`;
}

referenceFilter.addEventListener("input", renderReference);

profileSelect.addEventListener("change", loadRules);
saveButton.addEventListener("click", saveRules);
resetButton.addEventListener("click", resetDefaults);

populateProfiles();
renderReference();
loadSelectedProfile().then(loadRules);
