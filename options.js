import {
  getDefaultProfile,
  getDefaultRules,
  getSupportedProfiles,
  rulesToText,
  sanitizeRules
} from "./lib/parser.js";
import {
  DICTIONARY_STORAGE_KEY,
  buildEffectiveDictionary,
  isSheetRecord,
  setActiveDictionary
} from "./lib/vph-dictionary.js";

const STORAGE_KEY = "payloadInspectorRules";
const MODE_KEY = "payloadInspectorMode";

const profileSelect = document.querySelector("#profileSelect");
const requiredInput = document.querySelector("#requiredInput");
const recommendedInput = document.querySelector("#recommendedInput");
const optionalInput = document.querySelector("#optionalInput");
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

// ---- Scenario rules (Required / Recommended / Optional) ------------------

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

// ---- Parameter reference: view, add, edit, remove ------------------------

const referenceFilter = document.querySelector("#referenceFilter");
const apiReferenceBody = document.querySelector("#apiReferenceBody");
const jsReferenceBody = document.querySelector("#jsReferenceBody");
const apiCount = document.querySelector("#apiCount");
const jsCount = document.querySelector("#jsCount");
const addParamButton = document.querySelector("#addParamButton");
const restoreParamsButton = document.querySelector("#restoreParamsButton");
const referenceStatus = document.querySelector("#referenceStatus");

const paramDialog = document.querySelector("#paramDialog");
const paramDialogTitle = document.querySelector("#paramDialogTitle");
const paramError = document.querySelector("#paramError");
const fieldName = document.querySelector("#fieldName");
const fieldJsVar = document.querySelector("#fieldJsVar");
const fieldJsAlias = document.querySelector("#fieldJsAlias");
const fieldAliases = document.querySelector("#fieldAliases");
const fieldType = document.querySelector("#fieldType");
const fieldReq = document.querySelector("#fieldReq");
const fieldDesc = document.querySelector("#fieldDesc");
const paramSaveButton = document.querySelector("#paramSaveButton");
const paramCancelButton = document.querySelector("#paramCancelButton");

let store = { overrides: {}, removed: [], added: [] };
let records = [];
let editingId = null; // null = adding a new parameter

function requirementNote(record) {
  const parts = [];
  if (record.req) {
    parts.push(`Requirement: ${record.req}`);
  }
  if (record.type) {
    parts.push(`Type: ${record.type}`);
  }
  if (record.source === "example") {
    parts.push("Seen in example payloads; not listed on the VPH Matrix sheet.");
  }
  if (!isSheetRecord(record._id)) {
    parts.push("Added by you.");
  }
  return parts.join("\n");
}

function makeCell(text, className = "") {
  const cell = document.createElement("td");
  if (className) {
    cell.className = className;
  }
  cell.textContent = text;
  return cell;
}

function makeActionsCell(record) {
  const cell = document.createElement("td");
  cell.className = "actions-cell";

  const edit = document.createElement("button");
  edit.type = "button";
  edit.className = "row-action";
  edit.textContent = "Edit";
  edit.addEventListener("click", () => openDialog(record._id));

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "row-action row-action-danger";
  remove.textContent = "Remove";
  remove.addEventListener("click", () => removeRecord(record._id));

  cell.append(edit, remove);
  return cell;
}

function visibleRecords(query) {
  const needle = query.trim().toLowerCase();
  return records.filter((record) => {
    const haystack = [record.name, ...(record.aliases || []), record.js, record.jsVar, record.type, record.desc]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return !needle || haystack.includes(needle);
  });
}

function renderTable(tbody, rows, columns, count) {
  tbody.replaceChildren();

  if (!rows.length) {
    const empty = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 5;
    cell.className = "reference-empty";
    cell.textContent = "No parameters match this filter.";
    empty.append(cell);
    tbody.append(empty);
  }

  rows.forEach((record) => {
    const tr = document.createElement("tr");
    tr.title = `${record.desc || ""}\n${requirementNote(record)}`.trim();
    columns(record).forEach((cell) => tr.append(cell));
    tr.append(makeActionsCell(record));
    tbody.append(tr);
  });

  count.textContent = `${rows.length} of ${records.length}`;
}

function renderReference() {
  const rows = visibleRecords(referenceFilter.value);

  // API list: every parameter, under its API name.
  const apiRows = rows.filter((record) => record.name);
  renderTable(apiReferenceBody, apiRows, (record) => {
    const code = document.createElement("td");
    const text = document.createElement("code");
    text.textContent = record.name;
    code.append(text);
    return [code, makeCell(record.js || "-", "reference-secondary"), makeCell(record.type || "-", "reference-type"), makeCell(record.desc || "")];
  }, apiCount);

  // JS list: parameters with a JS alias, plus lowercase JS-only names such as _ir.
  const jsRows = rows.filter((record) => record.js || /^[a-z_]/.test(record.name || ""));
  renderTable(jsReferenceBody, jsRows, (record) => {
    const variable = document.createElement("td");
    const variableCode = document.createElement("code");
    variableCode.textContent = record.jsVar || "-";
    variable.append(variableCode);

    const alias = document.createElement("td");
    const aliasCode = document.createElement("code");
    aliasCode.textContent = record.js || record.name;
    alias.append(aliasCode);

    return [variable, alias, makeCell(record.type || "-", "reference-type"), makeCell(record.desc || "")];
  }, jsCount);
}

async function persist() {
  await chrome.storage.local.set({ [DICTIONARY_STORAGE_KEY]: store });
  records = buildEffectiveDictionary(store);
  setActiveDictionary(records);
  renderReference();
}

function fieldsFromDialog() {
  const splitNames = (value) => value.split(",").map((item) => item.trim()).filter(Boolean);
  const jsAlias = fieldJsAlias.value.trim();
  return {
    name: fieldName.value.trim(),
    jsVar: fieldJsVar.value.trim(),
    js: jsAlias,
    aliases: splitNames(fieldAliases.value),
    type: fieldType.value.trim(),
    req: fieldReq.value.trim(),
    desc: fieldDesc.value.trim()
  };
}

function validateFields(fields) {
  if (!fields.name) {
    return "API name is required.";
  }

  const clash = records.find((record) => record._id !== editingId && (
    record.name?.toLowerCase() === fields.name.toLowerCase() ||
    (fields.js && record.js?.toLowerCase() === fields.js.toLowerCase())
  ));
  if (clash) {
    return `"${clash.name}" already uses that name or JS alias. Names must be unique.`;
  }

  return "";
}

function openDialog(id = null) {
  editingId = id;
  const record = id ? records.find((item) => item._id === id) : null;

  paramDialogTitle.textContent = record ? "Edit parameter" : "Add parameter";
  fieldName.value = record?.name || "";
  fieldJsVar.value = record?.jsVar || "";
  fieldJsAlias.value = record?.js || "";
  fieldAliases.value = (record?.aliases || []).join(", ");
  fieldType.value = record?.type || "";
  fieldReq.value = record?.req || "";
  fieldDesc.value = record?.desc || "";
  paramError.textContent = "";

  paramDialog.showModal();
  fieldName.focus();
}

async function saveDialog() {
  const fields = fieldsFromDialog();
  const error = validateFields(fields);
  if (error) {
    paramError.textContent = error;
    return;
  }

  if (editingId) {
    const record = { ...fields, _id: editingId, source: isSheetRecord(editingId) ? "sheet" : undefined };
    if (isSheetRecord(editingId)) {
      store.overrides[editingId] = record;
    } else {
      store.added = store.added.map((item) => (item._id === editingId ? record : item));
    }
  } else {
    store.added.push({ ...fields, _id: `custom-${Date.now()}`, source: "custom" });
  }

  await persist();
  paramDialog.close();
  referenceStatus.textContent = editingId ? "Parameter updated." : "Parameter added.";
}

async function removeRecord(id) {
  const record = records.find((item) => item._id === id);
  if (!record) {
    return;
  }

  if (!window.confirm(`Remove ${record.name} from the parameter lists? This does not change your Required/Recommended/Optional rules.`)) {
    return;
  }

  if (isSheetRecord(id)) {
    store.removed = [...new Set([...store.removed, id])];
    delete store.overrides[id];
  } else {
    store.added = store.added.filter((item) => item._id !== id);
  }

  await persist();
  referenceStatus.textContent = `Removed ${record.name}. Use "Restore sheet defaults" to bring back sheet parameters.`;
}

async function restoreDefaults() {
  if (!window.confirm("Restore the parameter lists to the VPH Matrix defaults? Parameters you added will be deleted, and your edits to sheet parameters will be undone.")) {
    return;
  }

  store = { overrides: {}, removed: [], added: [] };
  await persist();
  referenceStatus.textContent = "Parameter lists restored to sheet defaults.";
}

async function loadDictionary() {
  const stored = await chrome.storage.local.get(DICTIONARY_STORAGE_KEY);
  store = {
    overrides: stored[DICTIONARY_STORAGE_KEY]?.overrides || {},
    removed: stored[DICTIONARY_STORAGE_KEY]?.removed || [],
    added: stored[DICTIONARY_STORAGE_KEY]?.added || []
  };
  records = buildEffectiveDictionary(store);
  setActiveDictionary(records);
  renderReference();
}

referenceFilter.addEventListener("input", renderReference);
addParamButton.addEventListener("click", () => openDialog(null));
restoreParamsButton.addEventListener("click", restoreDefaults);
paramSaveButton.addEventListener("click", saveDialog);
paramCancelButton.addEventListener("click", () => paramDialog.close());

profileSelect.addEventListener("change", loadRules);
saveButton.addEventListener("click", saveRules);
resetButton.addEventListener("click", resetDefaults);

populateProfiles();
loadDictionary();
loadSelectedProfile().then(loadRules);
