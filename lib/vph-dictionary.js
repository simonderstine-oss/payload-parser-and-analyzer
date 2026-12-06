// Parameter dictionary generated from the "VPH Matrix" sheet
// (tab "VPH Matrix", columns: Variable / json alias / API name / Data Type / Requirement / Description).
//
// Each entry:
//   name     - API parameter name as it appears in the sheet ("{i}" marks an indexed item field)
//   js       - JS query-string alias (the "json" column, e.g. "amt" for ItemSubTotal). Asterisks removed.
//   aliases  - other accepted spellings of the same parameter
//   type     - data type from the sheet
//   req      - requirement from the sheet
//   desc     - short description
//   source   - "sheet" or "example" (seen in the example conversions doc but not in the sheet)

export const VPH_PARAMETERS = [
  // ---- Program / event -------------------------------------------------
  { name: "CampaignId", aliases: ["ProgramId"], type: "INTEGER (10)", req: "Required", desc: "Program (campaign) ID." },
  { name: "ActionTrackerId", aliases: ["EventTypeId"], js: "irchannel", type: "INTEGER (10)", req: "Required unless EventTypeCode", desc: "Event type (action tracker) ID." },
  { name: "EventTypeCode", type: "STRING (128)", req: "Event type code", desc: "Event type code." },
  { name: "EventCode", aliases: ["Event"], type: "STRING (128)", req: "Required unless EventTypeId", desc: "Configured event code, e.g. SALE or LEAD." },
  { name: "EventDate", type: "DATETIME (ISO 8601)", req: "Required", desc: "When the conversion happened (ISO 8601), or NOW." },
  { name: "OrderId", aliases: ["Oid"], js: "oid", type: "STRING (64)", req: "Required", desc: "Your unique ID for the order/event." },
  { name: "ClickId", js: "clickid", type: "STRING (64)", req: "Required unless other attribution key", desc: "impact.com click ID from the landing page URL." },
  { name: "CustomerId", js: "custid", type: "STRING (255)", req: "Attribution / optional", desc: "Your non-identifying customer ID." },
  { name: "CustomerEmail", js: "custemail", type: "EMAIL (SHA1 hash or plain email)", req: "Optional", desc: "SHA1 hash of the customer email (plain text also accepted)." },
  { name: "CustomerEmailSHA256", type: "STRING", req: "Optional", desc: "SHA256 hash of the customer email." },
  { name: "CustomerStatus", js: "cs", type: "STRING (255)", req: "Optional", desc: "New or Returning (must be mapped in the event type)." },
  { name: "CustomProfileId", js: "custprofileid", aliases: ["customProfileId"], type: "STRING (70)", req: "Required unless other attribution key", desc: "Anonymous or signed-in visitor identifier." },
  { name: "CurrencyCode", aliases: ["Currency"], js: "currcd", type: "CURRENCY (ISO 4217)", req: "Optional", desc: "Three-letter ISO 4217 currency code." },
  { name: "IpAddress", type: "IP ADDRESS", req: "Optional", desc: "Customer public IP address (IPv4 or IPv6)." },
  { name: "PropertyId", aliases: ["IrAppId", "AppId"], type: "INTEGER", req: "Optional (mobile)", desc: "System App ID for mobile app conversions." },
  { name: "MediaId", aliases: ["MediaPartnerId"], type: "INTEGER (10)", req: "Forced attribution only", desc: "Partner/media ID to force attribution to." },
  { name: "Test", js: "test", type: "STRING", req: "Optional", desc: "Test-flag field." },

  // ---- Order level -----------------------------------------------------
  { name: "OrderPromoCode", aliases: ["PromoCode"], js: "pmoc", type: "STRING (255)", req: "Optional", desc: "Single promo code for the order." },
  { name: "OrderPromoCodeDesc", js: "pmod", type: "STRING", req: "Optional", desc: "Description of the order promo code." },
  { name: "OrderDiscount", js: "odsc", type: "DECIMAL (12,2)", req: "Optional", desc: "Total order-level discount." },
  { name: "OrderDiscountRate", type: "DECIMAL", req: "Optional", desc: "Order-level discount rate." },
  { name: "OrderShipping", js: "st", type: "DECIMAL (14,2)", req: "Optional", desc: "Shipping cost (not included in payout sale amount)." },
  { name: "OrderTax", js: "tax", type: "DECIMAL (14,2)", req: "Optional", desc: "Tax on the order." },
  { name: "OrderSubtotal", js: "oabd", type: "DECIMAL", req: "Optional (do not combine with item-level revenue)", desc: "Order subtotal before discounts." },
  { name: "OrderSubTotalPostDiscount", js: "amount", type: "DECIMAL", req: "Optional (do not combine with item-level revenue)", desc: "Order subtotal after discounts." },
  { name: "OrderMargin", type: "DECIMAL (14,2)", req: "Optional", desc: "Total margin on the conversion." },
  { name: "OrderRebate", js: "rebate", type: "STRING", req: "Optional", desc: "Rebate on the order." },
  { name: "GiftPurchase", aliases: ["IsGiftPurchase"], js: "gp", type: "BOOLEAN", req: "Optional", desc: "True if the order is a gift purchase." },
  { name: "PaymentType", js: "pt", type: "STRING (32)", req: "Optional", desc: "Payment method, e.g. CREDIT." },
  { name: "DispositionCode", type: "STRING (64)", req: "Optional", desc: "Configured disposition code (changes reporting/action state)." },
  { name: "Note", js: "note", type: "STRING (255)", req: "Optional", desc: "General event-level note." },
  { name: "ReferenceId", js: "refid", type: "STRING", req: "Optional", desc: "Your reference ID (order level)." },
  { name: "SearchTerm", js: "searchtxt", type: "STRING", req: "Optional", desc: "Search term used on the site." },
  { name: "SiteVersion", js: "sitever", type: "STRING", req: "Optional", desc: "Site version." },
  { name: "SiteCategory", js: "sitecat", type: "STRING", req: "Optional", desc: "Site category." },
  { name: "HearAboutUs", js: "hrau", type: "STRING", req: "Optional", desc: "How the customer heard about us." },
  { name: "CallerId", type: "STRING", req: "Call tracking only", desc: "Call tracking caller ID." },
  { name: "PhoneNumber", type: "STRING", req: "Call tracking only", desc: "Phone number the customer called." },
  { name: "CountryCode", type: "STRING (2)", req: "Call tracking only", desc: "ISO 3166-1 alpha-2 country code of the phone number." },

  // ---- Customer / location ---------------------------------------------
  { name: "CustomerCity", js: "custct", type: "STRING (128)", req: "Optional", desc: "City where the customer converted." },
  { name: "CustomerCountry", js: "custctry", type: "STRING (128)", req: "Optional", desc: "Country where the customer converted." },
  { name: "CustomerPostalCode", aliases: ["CustomerPostCode"], js: "postcode", type: "STRING (32)", req: "Optional", desc: "Postal/ZIP code." },
  { name: "CustomerRegion", js: "custrgn", type: "STRING (128)", req: "Optional", desc: "Region code (e.g. EMEA, AMER, APAC)." },
  { name: "LocationType", js: "lt", type: "STRING (64)", req: "Optional", desc: "Location category (e.g. Hotel)." },
  { name: "LocationId", js: "li", type: "STRING (64)", req: "Optional", desc: "Location unique ID." },
  { name: "LocationName", js: "ln", type: "STRING (64)", req: "Optional", desc: "Location name." },

  // ---- Attribution / tracking helpers ----------------------------------
  { name: "UniqueUrl", type: "STRING (255)", req: "Attribution (if available)", desc: "Unique URL for a partner or source." },
  { name: "SharedId", type: "STRING (255)", req: "Forced attribution only", desc: "Partner traffic segment identifier." },
  { name: "SubId1", type: "STRING (255)", req: "Forced attribution only", desc: "Partner segment text field 1." },
  { name: "SubId2", type: "STRING (255)", req: "Forced attribution only", desc: "Partner segment text field 2." },
  { name: "SubId3", type: "STRING (255)", req: "Forced attribution only", desc: "Partner segment text field 3." },
  { name: "ReferringUrl", type: "STRING (2048)", req: "Optional", desc: "URL the click originated from." },
  { name: "PageUrl", type: "STRING (2048)", req: "Optional", desc: "Destination URL intercepted by the app." },
  { name: "FirstPartyProfileId", type: "STRING (64)", req: "Optional", desc: "First-party IR_PI cookie value (~40 chars)." },
  { name: "TrackingConsent", type: "BOOLEAN", req: "Optional (mobile)", desc: "Whether the user consented to tracking." },
  { name: "UserAgent", type: "STRING (1024)", req: "Optional", desc: "Customer user agent." },

  // ---- Mobile / app ----------------------------------------------------
  { name: "AppInstallRef", type: "STRING (255)", req: "Optional (Android)", desc: "Google Play install referrer." },
  { name: "AppName", type: "STRING (255)", req: "Optional (mobile)", desc: "Mobile app name." },
  { name: "AppPackage", type: "STRING (255)", req: "Optional (mobile)", desc: "Mobile app package name." },
  { name: "AppVer", type: "STRING (255)", req: "Optional (mobile)", desc: "Mobile app version." },
  { name: "AppleIfa", type: "STRING (36)", req: "Attribution (iOS, if available)", desc: "Apple advertising ID (IDFA)." },
  { name: "AppleIfv", type: "STRING (36)", req: "Attribution (iOS, if available)", desc: "Apple vendor ID (IDFV)." },
  { name: "GoogAid", aliases: ["GoogAId"], type: "STRING (36)", req: "Attribution (Android, if available)", desc: "Google advertising ID." },
  { name: "DeviceMfr", type: "STRING (255)", req: "Optional (mobile)", desc: "Device manufacturer." },
  { name: "DeviceModel", type: "STRING (255)", req: "Optional (mobile)", desc: "Device model." },
  { name: "DeviceOs", type: "STRING", req: "Optional (mobile)", desc: "Device OS version (seen in examples).", source: "example" },

  // ---- Order-level generic fields --------------------------------------
  { name: "Date1", js: "date1", type: "DATETIME (ISO 8601)", req: "Optional", desc: "General date field (ISO 8601)." },
  { name: "Date2", js: "date2", type: "DATETIME (ISO 8601)", req: "Optional", desc: "General date field (ISO 8601)." },
  { name: "Date3", js: "date3", type: "DATETIME (ISO 8601)", req: "Optional", desc: "General date field (ISO 8601)." },
  { name: "Money1", js: "mny1", type: "DECIMAL (18,3)", req: "Optional", desc: "General money field." },
  { name: "Money2", js: "mny2", type: "DECIMAL (18,3)", req: "Optional", desc: "General money field." },
  { name: "Money3", js: "mny3", type: "DECIMAL (18,3)", req: "Optional", desc: "General money field." },
  { name: "Numeric1", js: "num1", type: "DECIMAL (18,3)", req: "Optional", desc: "General numeric field." },
  // The sheet pairs these oddly: the row with JS alias num2 lists API name Numeric3, and num3 lists Numeric2.
  { name: "Numeric3", js: "num2", type: "DECIMAL (18,3)", req: "Optional", desc: "General numeric field (sheet row 'Numeric 2')." },
  { name: "Numeric2", js: "num3", type: "DECIMAL (18,3)", req: "Optional", desc: "General numeric field (sheet row 'Numeric 3')." },
  { name: "Text1", js: "str1", type: "STRING (64)", req: "Optional", desc: "General text field." },
  { name: "Text2", js: "str2", type: "STRING (64)", req: "Optional", desc: "General text field." },
  { name: "Text3", js: "str3", type: "STRING (64)", req: "Optional", desc: "General text field." },

  // ---- Mobile / platform fields seen in examples -----------------------
  { name: "IntegrationSource", type: "STRING", req: "Optional (MMP / plugin)", desc: "Where the conversion came from (e.g. APPSFLYER).", source: "example" },
  { name: "IpAddressCarrier", type: "IP ADDRESS", req: "Optional (MMP)", desc: "IP address seen on carrier network.", source: "example" },
  { name: "IpAddressWifi", type: "IP ADDRESS", req: "Optional (MMP)", desc: "IP address seen on Wi-Fi.", source: "example" },
  { name: "_ir", jsOnly: true, type: "STRING", req: "Session payload (JS)", desc: "UTT identity/session payload.", source: "example" },

  // ---- Item level (indexed with {i}) -----------------------------------
  { name: "ItemSku{i}", js: "sku{i}", type: "STRING (255)", req: "Required with item details", desc: "SKU of the item." },
  { name: "ItemName{i}", js: "nme{i}", type: "STRING (255)", req: "Optional", desc: "Item name." },
  { name: "ItemCategory{i}", js: "cat{i}", type: "STRING (255)", req: "Required with item details", desc: "Item category." },
  { name: "ItemSubCategory{i}", js: "sc{i}", type: "STRING (255)", req: "Optional", desc: "Item subcategory." },
  { name: "ItemSubTotal{i}", js: "amt{i}", type: "DECIMAL (14,2)", req: "Required with item details (do not send with ItemPrice)", desc: "Line item total before discounts." },
  { name: "ItemPrice{i}", js: "pr{i}", type: "DECIMAL", req: "Required with item details (do not send with ItemSubTotal)", desc: "Unit price." },
  { name: "ItemQuantity{i}", js: "qty{i}", type: "INTEGER", req: "Required with item details", desc: "Quantity purchased." },
  { name: "ItemDiscount{i}", js: "r{i}", type: "DECIMAL (12,2)", req: "Optional", desc: "Discount per unit." },
  { name: "ItemTotalDiscount{i}", js: "tr{i}", type: "DECIMAL (12,2)", req: "Optional", desc: "Discount on the line item." },
  { name: "ItemTotalRebate{i}", js: "rbt{i}", type: "STRING", req: "Optional", desc: "Rebate on the line item." },
  { name: "ItemBrand{i}", js: "bnd{i}", type: "STRING (64)", req: "Optional", desc: "Brand name." },
  { name: "ItemMpn{i}", js: "ms{i}", type: "STRING (64)", req: "Optional", desc: "Manufacturer part number." },
  { name: "ItemDeliveryType{i}", js: "dt{i}", type: "STRING (64)", req: "Optional", desc: "Delivery method for the item." },
  { name: "ItemPromoCode{i}", js: "p{i}", type: "STRING (255)", req: "Optional", desc: "Promo code applied to the item." },
  { name: "ItemPromoCodeDesc{i}", js: "pd{i}", type: "STRING", req: "Optional", desc: "Description of the item promo code." },
  { name: "ItemReferenceId{i}", js: "refid{i}", type: "STRING", req: "Optional", desc: "Your reference ID (item level)." },

  // ---- Item-level generic fields (API only, marked "forthcoming" on the sheet)
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({ name: `ItemDate{i}_${n}`, type: "DATETIME (ISO 8601)", req: "Optional", desc: `Item date field ${n}.` })),
  ...[1, 2, 3].map((n) => ({ name: `ItemMoney{i}_${n}`, type: "DECIMAL", req: "Optional", desc: `Item money field ${n}.` })),
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({ name: `ItemNumeric{i}_${n}`, type: "DECIMAL", req: "Optional", desc: `Item numeric field ${n}.` })),
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({ name: `ItemText{i}_${n}`, type: "STRING", req: "Optional", desc: `Item text field ${n}.` })),
  // ---- Numbered generic fields seen in real payloads but not listed on the sheet (matched last, so sheet names win)
  { name: "Text{i}", type: "STRING", req: "Optional", desc: "Generic text field (not on sheet; seen in plugin payloads).", source: "example" },
  { name: "Numeric{i}", type: "DECIMAL", req: "Optional", desc: "Generic numeric field (not on sheet; seen in plugin payloads).", source: "example" },
  { name: "Money{i}", type: "DECIMAL", req: "Optional", desc: "Generic money field (not on sheet; seen in plugin payloads).", source: "example" },
  { name: "Date{i}", type: "DATETIME (ISO 8601)", req: "Optional", desc: "Generic date field (not on sheet; seen in plugin payloads).", source: "example" },
  { name: "ItemOnSale{i}", type: "BOOLEAN", req: "Optional", desc: "Whether the item was on sale (Shopify plugin).", source: "example" },
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Turns "ItemSku{i}" into a case-insensitive regex that matches "ItemSku1", "itemsku12", etc.
function patternFor(name) {
  const source = name
    .split("{i}")
    .map((part) => escapeRegex(part))
    .join("\\d+");
  return new RegExp(`^${source}$`, "i");
}

// JS client-side variable name for each JS alias, from the sheet's "Variable" column.
// Example: the client passes "subTotal" and the payload carries "amt".
export const JS_VARIABLE_BY_ALIAS = {
  irchannel: "actiontrackerid",
  clickid: "clickid",
  custid: "customerid",
  custemail: "customeremail",
  cs: "customerStatus",
  custprofileid: "customProfileId",
  currcd: "currencycode",
  custct: "customercity",
  custctry: "customercountry",
  postcode: "customerpostcode",
  custrgn: "customerregion",
  date1: "date1",
  date2: "date2",
  date3: "date3",
  dt: "deliveryType",
  r: "discount",
  gp: "giftPurchase",
  hrau: "hearAboutUs",
  lt: "locationType",
  li: "locationId",
  ln: "locationName",
  ms: "mpn",
  nme: "name",
  note: "note",
  odsc: "orderDiscount",
  oid: "orderId",
  pmoc: "orderPromoCode",
  pmod: "orderPromoCodeDesc",
  rebate: "orderRebate",
  st: "orderShipping",
  amount: "orderSubtotalPostDiscount",
  oabd: "orderSubtotalPreDiscount",
  tax: "orderTax",
  pt: "paymentType",
  pr: "price",
  p: "promoCode",
  pd: "promoCodeDesc",
  qty: "quantity",
  refid: "referenceId",
  searchtxt: "searchTerm",
  sitecat: "siteCategory",
  sitever: "siteVersion",
  sku: "sku",
  sc: "subCategory",
  amt: "subTotal",
  test: "test",
  tr: "totalDiscount",
  rbt: "totalRebate",
  mny1: "money1",
  mny2: "money2",
  mny3: "money3",
  num1: "numeric1",
  num2: "numeric2",
  num3: "numeric3",
  str1: "text1",
  str2: "text2",
  str3: "text3",
  bnd: "brand",
  cat: "category",
  "sku{i}": "sku",
  "nme{i}": "name",
  "cat{i}": "category",
  "sc{i}": "subCategory",
  "amt{i}": "subTotal",
  "pr{i}": "price",
  "qty{i}": "quantity",
  "r{i}": "discount",
  "tr{i}": "totalDiscount",
  "rbt{i}": "totalRebate",
  "bnd{i}": "brand",
  "ms{i}": "mpn",
  "dt{i}": "deliveryType",
  "p{i}": "promoCode",
  "pd{i}": "promoCodeDesc",
  "refid{i}": "referenceId"
};

// Friendly labels from the VPH Matrix "Name" column, keyed by the dictionary's API name.
const SHEET_NAME_BY_API = {
  AppInstallRef: "App Install Ref",
  AppName: "App Name",
  AppPackage: "App Pacakge",
  AppVer: "App Version",
  AppleIfa: "Apple IFA",
  AppleIfv: "Apple IFV",
  CallerId: "Caller Id",
  CountryCode: "Country Code",
  CurrencyCode: "Currency Code",
  CustomProfileId: "Custom Profile Id",
  CustomerCity: "Customer City",
  CustomerCountry: "Customer Country",
  CustomerEmail: "Customer Email SHA1",
  CustomerEmailSHA256: "Customer Email SHA256",
  CustomerId: "Customer Id",
  CustomerPostalCode: "Customer Post Code",
  CustomerRegion: "Customer Region",
  CustomerStatus: "Customer Status",
  DeviceMfr: "Device Manufacturer",
  DeviceModel: "Device Model",
  DispositionCode: "Disposition Code",
  EventDate: "Event Date",
  EventTypeCode: "Event Type Code",
  EventCode: "Event Code",
  ActionTrackerId: "Event Type Id",
  FirstPartyProfileId: "First Party Profile Id",
  GiftPurchase: "Gift Purchase",
  GoogAid: "Google AID",
  HearAboutUs: "Hear About Us",
  IpAddress: "IP Address",
  LocationType: "Location Type",
  LocationId: "Location Id",
  LocationName: "Location Name",
  MediaId: "Media Id",
  Note: "Note",
  OrderDiscount: "Order Discount",
  OrderId: "Order Id",
  OrderMargin: "Order Margin",
  OrderPromoCode: "Order Promo Code",
  OrderPromoCodeDesc: "Order Promo Code Description",
  OrderRebate: "Order Rebate",
  OrderShipping: "Order shipping",
  OrderSubTotalPostDiscount: "Order SubTotal Post Discount",
  OrderSubtotal: "Order SubTotal Pre Discount",
  OrderTax: "Order Tax",
  PageUrl: "PageUrl",
  PaymentType: "Payment Type",
  PhoneNumber: "Phone Number",
  CampaignId: "Program Id",
  PropertyId: "Property Id",
  ReferenceId: "Reference Id",
  ReferringUrl: "ReferringUrl",
  SearchTerm: "Search Term",
  SharedId: "Shared Id",
  SiteCategory: "Site Category",
  SiteVersion: "Site Version",
  Test: "Test",
  TrackingConsent: "Tracking Consent",
  UniqueUrl: "Unique URL",
  UserAgent: "User Agent",
  OrderDiscountRate: "Order Discount Rate",
  ItemBrand: "Brand",
  ItemCategory: "Category",
  ItemDeliveryType: "Delivery Type",
  ItemDiscount: "Discount",
  ItemMpn: "MPN",
  ItemName: "Name",
  ItemPrice: "Price",
  ItemPromoCode: "Promo Code",
  ItemPromoCodeDesc: "Promo Code Description",
  ItemQuantity: "Quantity",
  ItemReferenceId: "Reference Id",
  ItemSku: "Sku",
  ItemSubCategory: "Subcategory",
  ItemSubTotal: "SubTotal",
  ItemTotalDiscount: "Total Discount",
  ItemTotalRebate: "Total Rebate"
};

// Item-level names are indexed in the dictionary ("ItemSku{i}"); the map above uses the bare names.
for (const key of Object.keys(SHEET_NAME_BY_API)) {
  if (key.startsWith("Item")) {
    SHEET_NAME_BY_API[`${key}{i}`] = SHEET_NAME_BY_API[key];
  }
}
SHEET_NAME_BY_API.ClickId = "Click Id";

for (let n = 1; n <= 3; n += 1) {
  SHEET_NAME_BY_API[`Date${n}`] = `Date ${n}`;
  SHEET_NAME_BY_API[`Money${n}`] = `Money ${n}`;
  SHEET_NAME_BY_API[`Text${n}`] = `Text ${n}`;
  SHEET_NAME_BY_API[`SubId${n}`] = `Sub Id ${n}`;
  SHEET_NAME_BY_API[`ItemMoney{i}_${n}`] = `Item Money ${n}`;
}
// The sheet pairs these oddly: the row labelled "Numeric 2" lists API name Numeric3, and "Numeric 3" lists Numeric2.
SHEET_NAME_BY_API.Numeric1 = "Numeric 1";
SHEET_NAME_BY_API.Numeric3 = "Numeric 2";
SHEET_NAME_BY_API.Numeric2 = "Numeric 3";
for (let n = 1; n <= 10; n += 1) {
  SHEET_NAME_BY_API[`ItemDate{i}_${n}`] = `Item Date ${n}`;
  SHEET_NAME_BY_API[`ItemNumeric{i}_${n}`] = `Item Numeric ${n}`;
  SHEET_NAME_BY_API[`ItemText{i}_${n}`] = `Item Text ${n}`;
}

// Sheet label for a parameter, or "" if the sheet has none (for example, example-only fields).
export function sheetLabelFor(apiName) {
  return SHEET_NAME_BY_API[apiName] || "";
}

function compileEntries(list) {
  return list.map((entry) => {
    const names = [entry.name, ...(entry.aliases || []), ...(entry.js ? [entry.js] : [])].filter(Boolean);
    return {
      entry,
      patterns: names.map(patternFor)
    };
  });
}

let compiled = compileEntries(VPH_PARAMETERS);

// Replaces the list used for recognition (called with the sheet list plus the user's edits).
export function setActiveDictionary(list) {
  compiled = compileEntries(list);
}

export const DICTIONARY_STORAGE_KEY = "payloadInspectorDictionary";

// The sheet's version of a parameter, as the code ships it.
export function baseRecordFor(name) {
  const entry = VPH_PARAMETERS.find((item) => item.name === name);
  return entry ? { ...entry, jsVar: JS_VARIABLE_BY_ALIAS[entry.js] || "" } : null;
}

// Storage shape: { overrides: { [baseName]: changedFields }, removed: [baseName], added: [record] }.
// Overrides hold only the fields the user changed, so later sheet updates still reach users.
// Every record carries _id: the base name for sheet entries, or a generated id for added ones.
export function buildEffectiveDictionary(store) {
  const overrides = store?.overrides || {};
  const removed = new Set(store?.removed || []);

  const base = VPH_PARAMETERS
    .filter((entry) => !removed.has(entry.name))
    .map((entry) => {
      const record = { ...baseRecordFor(entry.name), ...(overrides[entry.name] || {}) };
      return { ...record, _id: entry.name };
    });

  return [...base, ...(store?.added || []).map((record) => ({ ...record }))];
}

export function isSheetRecord(id) {
  return VPH_PARAMETERS.some((entry) => entry.name === id);
}

// Returns the dictionary entry whose API name, alias or JS alias matches the key, or null.
export function findDictionaryEntry(key) {
  if (!key) {
    return null;
  }

  const trimmed = key.trim();
  const match = compiled.find((item) => item.patterns.some((pattern) => pattern.test(trimmed)));
  return match ? match.entry : null;
}

function maxLengthOf(type) {
  if (!/^(STRING|ALPHANUMERIC|ENUM|EMAIL)/i.test(type)) {
    return null;
  }
  const match = type.match(/\((\d+)\)/);
  return match ? Number(match[1]) : null;
}

// Returns a short warning string if the value does not fit the sheet's data type, or "" if it looks fine.
export function validateValue(entry, value) {
  if (!entry) {
    return "";
  }

  if (value === "" || value == null) {
    return "Blank value";
  }

  const type = (entry.type || "").toUpperCase();

  if (type.startsWith("DATETIME")) {
    const isoPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/i;
    return value.toUpperCase() === "NOW" || isoPattern.test(value) ? "" : "Expected ISO 8601 date-time (e.g. 2026-12-03T18:24:10Z)";
  }

  if (type.startsWith("DECIMAL")) {
    return /^-?\d+(\.\d+)?$/.test(value) ? "" : "Expected a decimal number";
  }

  if (type.startsWith("INTEGER")) {
    return /^\d+$/.test(value) ? "" : "Expected a whole number";
  }

  if (type.startsWith("BOOLEAN")) {
    return /^(true|false)$/i.test(value) ? "" : "Expected true or false";
  }

  if (type.startsWith("CURRENCY")) {
    return /^[A-Z]{3}$/.test(value) ? "" : "Expected a 3-letter ISO 4217 code (e.g. USD)";
  }

  if (type.startsWith("IP ADDRESS")) {
    const ipv4 = /^(\d{1,3}\.){3}\d{1,3}$/;
    const ipv6 = /^[0-9a-f:]+$/i;
    return ipv4.test(value) || (value.includes(":") && ipv6.test(value)) ? "" : "Expected an IPv4 or IPv6 address";
  }

  if (type.startsWith("EMAIL")) {
    const sha1 = /^[a-f0-9]{40}$/i;
    const plainEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return sha1.test(value) || plainEmail.test(value) ? "" : "Expected a SHA1 hash (40 hex characters) or an email address";
  }

  const maxLength = maxLengthOf(type);
  if (maxLength && value.length > maxLength) {
    return `Longer than ${maxLength} characters (${value.length})`;
  }

  return "";
}
