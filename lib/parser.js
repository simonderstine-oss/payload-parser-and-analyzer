import { findDictionaryEntry, validateValue } from "./vph-dictionary.js";

const STORAGE_PROFILES = {
  apiSales: "api-sales",
  apiLead: "api-lead",
  jsSales: "js-sales",
  jsLead: "js-lead"
};

// Sheet rule: ClickId is required "unless another attribution parameter is provided", so any one of these satisfies it.
const ATTRIBUTION_KEYS = [
  "ClickId",
  "CustomProfileId",
  "CustomerId",
  "OrderPromoCode",
  "UniqueUrl",
  "AppleIfa",
  "GoogAid",
  "MediaId"
];

const DEFAULT_PROFILES = {
  [STORAGE_PROFILES.apiSales]: {
    label: "API Sales",
    group: "api",
    requiredParams: [
      "CampaignId",
      "EventDate",
      "ClickId",
      "OrderId",
      "ActionTrackerId OR EventTypeId OR EventTypeCode OR EventCode",
      "ItemCategory{i}",
      "ItemSku{i}",
      "ItemSubTotal{i}",
      "ItemQuantity{i}"
    ],
    recommendedParams: [
      "IpAddress",
      "CustomerId",
      "CustomerEmail",
      "CustomerStatus",
      "OrderPromoCode",
      "CurrencyCode",
      "OrderDiscount",
      "ItemName{i}"
    ],
    optionalParams: [],
    attributionKeys: ATTRIBUTION_KEYS,
    metadata: {
      CampaignId: "Value specific to your program",
      ActionTrackerId: "Value specific to each conversion event",
      EventDate: "Timestamp of the event",
      ClickId: "Click ID captured from landing page URL",
      OrderId: "Unique trackable ID per event",
      OrderDiscount: "Total discounts applied to the conversion",
      "ItemCategory{i}": "Item category identifier",
      "ItemSku{i}": "Item-specific identifier",
      "ItemSubTotal{i}": "Line item subtotal",
      "ItemQuantity{i}": "Quantity of the line item",
      IpAddress: "Customer public IP for fraud detection",
      CustomerId: "Internal customer identifier",
      CustomerEmail: "SHA1 hash of customer email",
      CustomerStatus: "Customer status, usually New or Existing",
      OrderPromoCode: "Single promo code or empty string",
      CurrencyCode: "ISO 4217 currency code",
      "ItemName{i}": "Name of the line item"
    },
    aliases: {}
  },
  [STORAGE_PROFILES.apiLead]: {
    label: "API Lead",
    group: "api",
    requiredParams: [
      "CampaignId",
      "EventDate",
      "ClickId",
      "OrderId",
      "ActionTrackerId OR EventTypeId OR EventTypeCode OR EventCode"
    ],
    recommendedParams: [
      "IpAddress",
      "CustomerId",
      "CustomerEmail",
      "CustomerStatus",
      "OrderPromoCode"
    ],
    optionalParams: [],
    attributionKeys: ATTRIBUTION_KEYS,
    metadata: {
      CampaignId: "Value specific to your program",
      ActionTrackerId: "Value specific to each conversion event",
      EventDate: "Submit ISO-8601 or dd-MMM-yyyy HH:mm:ss z",
      IpAddress: "Public Internet IP address of the customer",
      ClickId: "Click ID captured on the landing page URL",
      OrderId: "Unique trackable ID for each event",
      CustomerId: "Platform-specific customer identifier",
      CustomerEmail: "SHA1 hash of the customer's email",
      CustomerStatus: "Usually New or Returning",
      OrderPromoCode: "Single promo code or empty string"
    },
    aliases: {}
  },
  [STORAGE_PROFILES.jsSales]: {
    label: "JS Sales",
    group: "js",
    requiredParams: [
      "orderId",
      "subTotal{i}",
      "category{i}",
      "sku{i}",
      "quantity{i}"
    ],
    recommendedParams: [
      "customProfileId",
      "customerId",
      "customerEmail",
      "customerStatus",
      "currencycode",
      "orderPromoCode",
      "orderDiscount",
      "name{i}"
    ],
    optionalParams: [],
    specialParams: [
      "_ir"
    ],
    metadata: {
      orderId: "Unique trackable ID for each event",
      customProfileId: "Unique visitor identifier used across signed-in and anonymous sessions",
      customerId: "Platform-specific customer identifier",
      customerEmail: "SHA1 hash of the customer's email",
      customerStatus: "Usually New or Existing",
      currencycode: "ISO 4217 currency code",
      orderPromoCode: "Single promo code",
      orderDiscount: "Total order discount applied to the conversion",
      "subTotal{i}": "Item subtotal before shipping and tax",
      "category{i}": "Item category identifier",
      "sku{i}": "Item-specific identifier",
      "quantity{i}": "Quantity of the item",
      "name{i}": "Item name",
      _ir: "UTT identity/session payload used to tie on-site events together"
    },
    aliases: {
      ordersubtotalprediscount: "oabd",
      ordersubtotalpostdiscount: "amount",
      referenceid: "refid",
      customerEmail: "custemail",
      customProfileId: "custprofileid",
      customerId: "custid",
      searchterm: "searchtxt",
      actiontrackerid: "actiontrackerid",
      eventtypeid: "eventtypeid",
      eventtypecode: "eventtypecode",
      customercity: "custct",
      customercountry: "custctry",
      customerpostcode: "postcode",
      customerregion: "custrgn",
      orderrebate: "rebate",
      orderDiscount: "odsc",
      orderpromocodedesc: "pmod",
      orderPromoCode: "pmoc",
      siteversion: "sitever",
      sitecategory: "sitecat",
      hearaboutus: "hrau",
      ordershipping: "st",
      customerStatus: "cs",
      currencycode: "currcd",
      ordertax: "tax",
      giftpurchase: "gp",
      orderId: "oid",
      paymenttype: "pt",
      locationname: "ln",
      locationtype: "lt",
      locationid: "li",
      propertyid: "propid",
      "sku{i}": "sku{i}",
      "promocodedesc{i}": "pd{i}",
      "promocode{i}": "p{i}",
      "price{i}": "pr{i}",
      "subTotal{i}": "amt{i}",
      "quantity{i}": "qty{i}",
      "name{i}": "nme{i}",
      "mpn{i}": "ms{i}",
      "subcategory{i}": "sc{i}",
      "deliverytype{i}": "dt{i}",
      "discount{i}": "r{i}",
      "category{i}": "cat{i}",
      "totaldiscount{i}": "tr{i}",
      "totalrebate{i}": "rbt{i}",
      "brand{i}": "bnd{i}",
      "referenceid{i}": "refid{i}",
      "custparam{i}": "cup{i}",
      "discountrate{i}": "rr{i}"
    }
  },
  [STORAGE_PROFILES.jsLead]: {
    label: "JS Lead",
    group: "js",
    requiredParams: [
      "orderId"
    ],
    recommendedParams: [
      "customProfileId",
      "customerId",
      "customerEmail"
    ],
    optionalParams: [],
    specialParams: [
      "_ir"
    ],
    metadata: {
      orderId: "Unique trackable ID for each event",
      customProfileId: "Unique visitor identifier used across signed-in and anonymous sessions",
      customerId: "Platform-specific customer identifier",
      customerEmail: "SHA1 hash of the customer's email",
      _ir: "UTT identity/session payload used to tie on-site events together"
    },
    aliases: {
      orderId: "oid",
      customProfileId: "custprofileid",
      customerId: "custid",
      customerEmail: "custemail"
    }
  }
};

function safeDecode(value) {
  try {
    // "+" means a space in query strings, except a trailing timezone offset such as +05:30 or +0000.
    return decodeURIComponent(value.replace(/\+(?!\d{2}:?\d{2}$)/g, " "));
  } catch {
    return value;
  }
}

function normalizeKey(key) {
  return key.trim().toLowerCase();
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function parseParamList(input) {
  return input
    .split(/[\n,]/)
    .map((value) => value.trim())
    .filter(Boolean)
    .map((value) => ({
      raw: value,
      normalized: normalizeKey(value)
    }));
}

function parseJsonObject(input) {
  const trimmed = input.trim();
  if (!trimmed.startsWith("{") || !trimmed.endsWith("}")) {
    return null;
  }

  try {
    const parsed = JSON.parse(trimmed);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }

    return Object.entries(parsed).map(([key, value]) => ({
      rawKey: String(key),
      rawValue: value == null ? "" : String(value),
      raw: `${key}=${value == null ? "" : String(value)}`
    }));
  } catch {
    return null;
  }
}

function parseScriptObject(input) {
  const trimmed = input.trim();
  const trackIndex = trimmed.indexOf("trackConversion");
  if (trackIndex === -1 || !trimmed.includes("{")) {
    return null;
  }

  const blocks = [];
  let depth = 0;
  let start = -1;
  let inString = false;
  let stringQuote = "";
  let escaped = false;

  for (let index = 0; index < trimmed.length; index += 1) {
    const char = trimmed[index];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === "\\") {
        escaped = true;
      } else if (char === stringQuote) {
        inString = false;
      }
      continue;
    }

    if (char === "\"" || char === "'") {
      inString = true;
      stringQuote = char;
      continue;
    }

    if (char === "{") {
      if (depth === 0) {
        start = index;
      }
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
      if (depth === 0 && start >= 0) {
        blocks.push(trimmed.slice(start, index + 1));
        start = -1;
      }
    }
  }

  if (!blocks.length) {
    return null;
  }

  const parseBlock = (block) => {
    const inner = block.slice(1, -1);
    const pairs = [];
    let current = "";
    let localDepth = 0;
    let localInString = false;
    let localQuote = "";
    let localEscaped = false;

    for (let index = 0; index < inner.length; index += 1) {
      const char = inner[index];

      if (localInString) {
        current += char;
        if (localEscaped) {
          localEscaped = false;
        } else if (char === "\\") {
          localEscaped = true;
        } else if (char === localQuote) {
          localInString = false;
        }
        continue;
      }

      if (char === "\"" || char === "'") {
        localInString = true;
        localQuote = char;
        current += char;
        continue;
      }

      if (char === "{" || char === "[" || char === "(") {
        localDepth += 1;
      } else if (char === "}" || char === "]" || char === ")") {
        localDepth -= 1;
      }

      if (char === "," && localDepth === 0) {
        if (current.trim()) {
          pairs.push(current.trim());
        }
        current = "";
        continue;
      }

      current += char;
    }

    if (current.trim()) {
      pairs.push(current.trim());
    }

    return pairs
      .map((pair) => {
        const separatorIndex = pair.indexOf(":");
        if (separatorIndex === -1) {
          return null;
        }

        const rawKey = pair.slice(0, separatorIndex).trim().replace(/^["']|["']$/g, "");
        const rawValue = pair.slice(separatorIndex + 1).trim().replace(/^["']|["']$/g, "");

        return {
          rawKey,
          rawValue,
          raw: `${rawKey}=${rawValue}`
        };
      })
      .filter(Boolean);
  };

  const leadPayload = parseBlock(blocks[0]);
  const optionsPayload = blocks[1] ? parseBlock(blocks[1]) : [];
  return [...leadPayload, ...optionsPayload];
}

function splitTokens(input) {
  const jsonPairs = parseJsonObject(input);
  if (jsonPairs) {
    return jsonPairs;
  }

  const scriptPairs = parseScriptObject(input);
  if (scriptPairs) {
    return scriptPairs;
  }

  const trimmed = input.trim();
  if (!trimmed) {
    return [];
  }

  if (trimmed.includes("&")) {
    return trimmed
      .split("&")
      .map((token) => token.trim())
      .filter(Boolean)
      .map((token) => {
        const separatorIndex = token.indexOf("=");
        return {
          rawKey: separatorIndex >= 0 ? token.slice(0, separatorIndex) : token,
          rawValue: separatorIndex >= 0 ? token.slice(separatorIndex + 1) : "",
          raw: token
        };
      });
  }

  return trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const separatorIndex = line.indexOf("=");
      return {
        rawKey: separatorIndex >= 0 ? line.slice(0, separatorIndex) : line,
        rawValue: separatorIndex >= 0 ? line.slice(separatorIndex + 1) : "",
        raw: line
      };
    });
}

function buildPatternMatcher(pattern) {
  const normalized = normalizeKey(pattern);
  if (!normalized.includes("{i}")) {
    return {
      raw: pattern,
      normalized,
      matches: (value) => normalizeKey(value) === normalized
    };
  }

  const regex = new RegExp(`^${escapeRegex(normalized).replace("\\{i\\}", "\\d+")}$`);
  return {
    raw: pattern,
    normalized,
    matches: (value) => regex.test(normalizeKey(value))
  };
}

function invertAliases(aliases) {
  return Object.entries(aliases).reduce((result, [canonical, shortened]) => {
    result[normalizeKey(canonical)] = shortened;
    return result;
  }, {});
}

// A required entry such as "ActionTrackerId OR EventTypeId" is satisfied by any one of its keys.
function splitAnyOf(raw) {
  const keys = String(raw).split(/\s+OR\s+/i).map((key) => key.trim()).filter(Boolean);
  return keys.length > 1 ? keys : null;
}

function buildRuleDefinitions(profileRules) {
  const aliasMap = invertAliases(profileRules.aliases || {});
  const createDefinitions = (patterns, level, metadata) => {
    return parseParamList(patterns.join("\n")).map((item) => {
      const matcher = buildPatternMatcher(item.raw);
      return {
        ...matcher,
        level,
        description: metadata[item.raw] || "",
        alias: aliasMap[normalizeKey(item.raw)] || ""
      };
    });
  };

  return [
    ...createDefinitions(profileRules.requiredParams.filter((raw) => !splitAnyOf(raw)), "required", profileRules.metadata || {}),
    ...createDefinitions(profileRules.recommendedParams, "recommended", profileRules.metadata || {}),
    ...createDefinitions(profileRules.optionalParams || [], "optional", profileRules.metadata || {}),
    ...createDefinitions(profileRules.specialParams || [], "special", profileRules.metadata || {})
  ];
}

function buildAliasResolvers(profileRules) {
  const aliases = profileRules.aliases || {};

  return Object.entries(aliases).map(([canonical, aliasPattern]) => {
    const canonicalValue = canonical;
    const aliasLower = normalizeKey(aliasPattern);

    if (!aliasLower.includes("{i}")) {
      return {
        matches: (value) => normalizeKey(value) === aliasLower,
        resolve: () => canonicalValue
      };
    }

    const aliasPrefix = aliasLower.replace("{i}", "");
    return {
      matches: (value) => {
        const normalized = normalizeKey(value);
        const suffix = normalized.slice(aliasPrefix.length);
        return normalized.startsWith(aliasPrefix) && /^\d+$/.test(suffix);
      },
      resolve: (value) => {
        const normalized = normalizeKey(value);
        const index = normalized.slice(aliasPrefix.length);
        return canonicalValue.replace("{i}", index);
      }
    };
  });
}

function canonicalizeKey(key, profileRules) {
  const resolvers = buildAliasResolvers(profileRules);
  const directMatch = resolvers.find((resolver) => resolver.matches(key));
  if (directMatch) {
    return directMatch.resolve(key);
  }

  return key;
}

export function parsePayload(input, profile = STORAGE_PROFILES.apiSales, overrideRules = null) {
  const profileRules = overrideRules || getDefaultRules(profile);
  const tokens = splitTokens(input);
  const entries = [];
  const params = new Map();

  tokens.forEach((token, index) => {
    const originalKey = safeDecode(token.rawKey.trim());
    const value = safeDecode(token.rawValue.trim());
    const key = canonicalizeKey(originalKey, profileRules);
    const normalizedKey = normalizeKey(key);

    entries.push({
      index: index + 1,
      key,
      value,
      normalizedKey,
      raw: token.raw,
      originalKey,
      displayKey: originalKey
    });

    if (!params.has(normalizedKey)) {
      params.set(normalizedKey, []);
    }

    params.get(normalizedKey).push({
      key,
      value,
      raw: token.raw,
      originalKey
    });
  });

  return { entries, params };
}

export function comparePayloadToRules(parsedPayload, rules) {
  const definitions = buildRuleDefinitions(rules);
  const required = definitions.filter((item) => item.level === "required");
  const recommended = definitions.filter((item) => item.level === "recommended");
  const special = definitions.filter((item) => item.level === "special");

  const missingRequired = required.filter((item) => {
    return !parsedPayload.entries.some((entry) => item.matches(entry.key));
  });

  // Attribution keys are always flagged when missing. When another attribution key is present,
  // the flag says so, so the reviewer can judge whether this one is actually needed.
  const attributionKeys = rules.attributionKeys || [];
  const presentAttributionKeys = attributionKeys.filter((key) => {
    const matcher = buildPatternMatcher(key);
    return parsedPayload.entries.some((entry) => matcher.matches(entry.key) || matcher.matches(entry.originalKey));
  });
  missingRequired.forEach((item) => {
    if (!attributionKeys.some((key) => normalizeKey(key) === normalizeKey(item.raw))) {
      return;
    }

    item.description = presentAttributionKeys.length
      ? `Covered by ${presentAttributionKeys.join(", ")}. Only needed if no other attribution key is sent.`
      : `Needed: no attribution key is present (any one of ${attributionKeys.join(", ")}).`;
  });
  const missingRecommended = recommended.filter((item) => {
    return !parsedPayload.entries.some((entry) => item.matches(entry.key));
  });

  // "OR" entries in the Required list: any one key satisfies the requirement.
  rules.requiredParams.map((raw) => splitAnyOf(raw)).filter(Boolean).forEach((keys) => {
    const present = keys.some((key) => {
      const matcher = buildPatternMatcher(key);
      return parsedPayload.entries.some((entry) => matcher.matches(entry.key) || matcher.matches(entry.originalKey));
    });

    if (!present) {
      const label = keys.join(" OR ");
      missingRequired.push({
        raw: label,
        normalized: normalizeKey(label),
        level: "required",
        description: `Any one of: ${keys.join(", ")}`,
        alias: ""
      });
    }
  });

  const dictionaryFor = (entry) => findDictionaryEntry(entry.originalKey) || findDictionaryEntry(entry.key);

  const extras = parsedPayload.entries.filter((entry, index, array) => {
    if (definitions.some((item) => item.matches(entry.key))) {
      return false;
    }

    if (dictionaryFor(entry)) {
      return false;
    }

    return array.findIndex((candidate) => candidate.normalizedKey === entry.normalizedKey) === index;
  });

  return {
    missingRequired,
    missingRecommended,
    extras,
    specialParams: parsedPayload.entries
      .map((entry) => {
        const match = special.find((item) => item.matches(entry.key));
        return match
          ? {
              ...entry,
              description: match.description || "",
              alias: match.alias || ""
            }
          : null;
      })
      .filter(Boolean),
    parsedRows: parsedPayload.entries.map((entry) => {
      const match = definitions.find((item) => item.matches(entry.key));
      const dictionaryEntry = dictionaryFor(entry);
      // Optional parameters are not flagged; they show as Known like any recognized parameter.
      const level = match
        ? (match.level === "optional" ? "known" : match.level)
        : (dictionaryEntry ? "known" : "unexpected");
      return {
        ...entry,
        level,
        description: match?.description || dictionaryEntry?.desc || "",
        dataType: dictionaryEntry?.type || "",
        warning: dictionaryEntry ? validateValue(dictionaryEntry, entry.value) : ""
      };
    })
  };
}

export function rulesToText(rules) {
  return {
    requiredText: rules.requiredParams.join("\n"),
    recommendedText: rules.recommendedParams.join("\n"),
    optionalText: (rules.optionalParams || []).join("\n")
  };
}

export function sanitizeRules(rawRules, profile = STORAGE_PROFILES.apiSales) {
  const defaults = getDefaultRules(profile);
  const requiredParams = parseParamList((rawRules?.requiredText || "").trim()).map((item) => item.raw);
  const recommendedParams = parseParamList((rawRules?.recommendedText || "").trim()).map((item) => item.raw);
  // Optional was merged into Recommended; older saved optional entries are folded in here.
  const legacyOptional = parseParamList((rawRules?.optionalText || "").trim()).map((item) => item.raw);
  const seen = new Set();
  const mergedRecommended = [...recommendedParams, ...legacyOptional].filter((raw) => {
    const key = normalizeKey(raw);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });

  return {
    ...defaults,
    requiredParams: requiredParams.length ? requiredParams : defaults.requiredParams,
    recommendedParams: mergedRecommended.length ? mergedRecommended : defaults.recommendedParams,
    optionalParams: []
  };
}

export function getDefaultRules(profile = STORAGE_PROFILES.apiSales) {
  return {
    ...DEFAULT_PROFILES[profile],
    requiredParams: [...DEFAULT_PROFILES[profile].requiredParams],
    recommendedParams: [...DEFAULT_PROFILES[profile].recommendedParams],
    optionalParams: [...DEFAULT_PROFILES[profile].optionalParams],
    specialParams: [...(DEFAULT_PROFILES[profile].specialParams || [])],
    metadata: { ...(DEFAULT_PROFILES[profile].metadata || {}) },
    aliases: { ...(DEFAULT_PROFILES[profile].aliases || {}) }
  };
}

const API_SALE_SIGNALS = /^(item(sku|subtotal|category|quantity|price|discount|totaldiscount|name)\d*|orderdiscount|ordersubtotal\w*|ordertax|ordershipping|ordermargin)$/i;
const JS_SALE_SIGNALS = /^(amt|sku|cat|qty|pr|nme|odsc|st|tax|oabd|amount)\d*$/i;

// Guesses the profile from the parameter names:
//  - PascalCase names (CampaignId, ItemSku1) => API; short lowercase names (oid, amt1) => JS
//  - Item or revenue fields present => Sale; otherwise => Lead
export function detectPayloadProfile(input) {
  const keys = splitTokens(input)
    .map((token) => safeDecode(token.rawKey.trim()))
    .filter(Boolean);

  if (!keys.length) {
    return null;
  }

  const pascalCount = keys.filter((key) => /^[A-Z]/.test(key)).length;
  const isJs = keys.length - pascalCount > pascalCount;
  const saleSignals = keys.filter((key) => (isJs ? JS_SALE_SIGNALS : API_SALE_SIGNALS).test(key));
  const isSale = saleSignals.length > 0;

  const profile = `${isJs ? "js" : "api"}-${isSale ? "sales" : "lead"}`;
  return {
    profile,
    label: PROFILE_LABELS[profile],
    reasons: [...new Set(saleSignals)]
  };
}

export const PROFILE_LABELS = {
  "api-sales": "Sale API",
  "api-lead": "Lead API",
  "js-sales": "Sale JS",
  "js-lead": "Lead JS"
};

export function getDefaultProfile() {
  return STORAGE_PROFILES.apiSales;
}

export function getSupportedProfiles() {
  return Object.entries(DEFAULT_PROFILES).map(([id, profile]) => ({
    id,
    label: profile.label,
    group: profile.group
  }));
}

export function getAliasReference(profile = STORAGE_PROFILES.apiSales) {
  const aliases = getDefaultRules(profile).aliases || {};

  return Object.entries(aliases)
    .map(([canonical, shortened]) => ({
      canonical,
      shortened
    }))
    .sort((left, right) => left.canonical.localeCompare(right.canonical));
}
