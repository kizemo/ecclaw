"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// packages/cb/amazon/index.ts
var amazon_exports = {};
__export(amazon_exports, {
  amazonDetailPage: () => amazonDetailPage,
  amazonPlatformPackage: () => amazonPlatformPackage,
  amazonSearchPage: () => amazonSearchPage,
  amazonStorePage: () => amazonStorePage,
  default: () => amazon_default
});
module.exports = __toCommonJS(amazon_exports);

// packages/cb/amazon/detail/action-handler.ts
var import_plugins2 = require("@dabi/plugins");

// packages/cb/amazon/detail/actions.ts
var AMAZON_DETAIL_DOWNLOAD_PRODUCT_INFO_CAPABILITY = "amazon.product.downloadInfo";
var AMAZON_DETAIL_DOWNLOAD_MAIN_IMAGES_CAPABILITY = "amazon.product.downloadMainImages";
var AMAZON_DETAIL_DOWNLOAD_PRODUCT_VIDEOS_CAPABILITY = "amazon.product.downloadProductVideos";
var AMAZON_DETAIL_DOWNLOAD_APLUS_LONG_IMAGE_CAPABILITY = "amazon.product.downloadAplusLongImage";
var AMAZON_DETAIL_DOWNLOAD_APLUS_IMAGES_CAPABILITY = "amazon.product.downloadAplusImages";
var AMAZON_DETAIL_DOWNLOAD_BRAND_STORY_IMAGES_CAPABILITY = "amazon.product.downloadBrandStoryImages";
var AMAZON_DETAIL_DOWNLOAD_VARIATION_IMAGES_CAPABILITY = "amazon.product.downloadVariationImages";
var AMAZON_DETAIL_EXPORT_VARIATIONS_CAPABILITY = "amazon.product.exportVariations";
var AMAZON_DETAIL_EXPORT_EDITIONS_CAPABILITY = "amazon.product.exportEditions";
var AMAZON_DETAIL_EXPORT_OFFERS_CAPABILITY = "amazon.product.exportOffers";
var AMAZON_DETAIL_LOAD_ALL_OFFERS_CAPABILITY = "amazon.product.loadAllOffers";
var AMAZON_DETAIL_CANCEL_ALL_OFFERS_CAPABILITY = "amazon.product.cancelAllOffers";
var AMAZON_DETAIL_EXPORT_REVIEWS_CAPABILITY = "amazon.product.exportReviews";

// packages/cb/amazon/detail/match.ts
var import_plugins = require("@dabi/plugins");

// packages/cb/amazon/detail/match.json
var match_default = {
  includeHosts: ["amazon.com", "www.amazon.com"],
  includePathPatterns: [
    "^/(?:[^/]+/)?dp/[A-Z0-9]{10}(?:/|$)",
    "^/gp/product/[A-Z0-9]{10}(?:/|$)",
    "^/product/[A-Z0-9]{10}(?:/|$)",
    "^/gp/offer-listing/[A-Z0-9]{10}(?:/|$)"
  ],
  priority: 100
};

// packages/cb/amazon/detail/match.ts
var ASIN = "[A-Z0-9]{10}";
var DETAIL_PATTERNS = [
  new RegExp(`/(?:[^/]+/)?dp/(${ASIN})(?:/|$)`, "iu"),
  new RegExp(`/gp/product/(${ASIN})(?:/|$)`, "iu"),
  new RegExp(`/product/(${ASIN})(?:/|$)`, "iu"),
  new RegExp(`/gp/offer-listing/(${ASIN})(?:/|$)`, "iu")
];
function amazonDetailAsinFromUrl(value) {
  try {
    const url = new URL(value);
    for (const pattern of DETAIL_PATTERNS) {
      const asin = url.pathname.match(pattern)?.[1]?.toUpperCase();
      if (asin) return asin;
    }
  } catch {
  }
  return "";
}
function isAmazonDetailUrl(value) {
  return (0, import_plugins.matchURL)(value, match_default).matched && Boolean(amazonDetailAsinFromUrl(value));
}
function matchAmazonDetail(context) {
  return isAmazonDetailUrl(context.url);
}

// packages/cb/amazon/detail/normalize.ts
function record(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function records(value) {
  return Array.isArray(value) ? value.map(record).filter((item) => item !== null) : [];
}
function cleanString(value, max = 4096) {
  return value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
}
function cleanVariationText(value, max = 1024) {
  const source = cleanString(value, max);
  if (!source) return "";
  const noisePatterns = [
    /\/\*/u,
    /https?:\/\/sim\.amazon\.com/iu,
    /\bsee available options\b/iu,
    /\b(?:currently|temporarily) unavailable\b/iu,
    /\b(?:in|out of) stock\b/iu,
    /(?:US\$|[$£€¥￥])\s*\d/iu
  ];
  const noiseAt = noisePatterns.map((pattern) => source.search(pattern)).filter((index) => index >= 0).sort((left, right) => left - right)[0];
  const semantic = cleanString(noiseAt == null ? source : source.slice(0, noiseAt), max).replace(/^(?:size|style|color)\s*[:：]\s*/iu, "");
  if (/!important|centralizedApex|font-weight\s*:|margin-right\s*:/iu.test(semantic)) return "";
  return cleanString(semantic, max);
}
function cleanStrings(value, maxItems = 100, maxText = 4096) {
  if (!Array.isArray(value)) return [];
  const result = [];
  for (const item of value.slice(0, maxItems)) {
    const text = cleanString(item, maxText);
    if (text && !result.includes(text)) result.push(text);
  }
  return result;
}
function cleanAsin(value) {
  const normalized = cleanString(value, 32).toUpperCase();
  return /^[A-Z0-9]{10}$/u.test(normalized) ? normalized : "";
}
function localeUsesDecimalComma(locale) {
  return /^(?:de|fr|it|es|nl|pl|pt|tr|sv|da|fi)(?:-|_|$)/iu.test(locale);
}
function parseAmazonDisplayNumber(value, locale = "en-US") {
  const raw = cleanString(value, 256).replace(/[\u00a0\u202f]/gu, " ");
  const token = raw.match(/[+-]?\d[\d.,\s]*/u)?.[0]?.replace(/\s+/gu, "");
  if (!token) return void 0;
  let normalized = token;
  if (localeUsesDecimalComma(locale)) {
    normalized = normalized.replace(/\./gu, "").replace(",", ".");
  } else {
    const comma = normalized.lastIndexOf(",");
    const dot = normalized.lastIndexOf(".");
    if (comma > dot && /,\d{1,2}$/u.test(normalized)) {
      normalized = normalized.replace(/\./gu, "").replace(",", ".");
    } else {
      normalized = normalized.replace(/,/gu, "");
    }
  }
  const number = Number(normalized);
  return Number.isFinite(number) ? number : void 0;
}
function currencyFromDisplay(display) {
  if (/S\$/u.test(display)) return "SGD";
  if (/A\$/u.test(display)) return "AUD";
  if (/C\$/u.test(display)) return "CAD";
  if (/USD|US\$/iu.test(display)) return "USD";
  if (/GBP|£/iu.test(display)) return "GBP";
  if (/EUR|€/iu.test(display)) return "EUR";
  if (/JPY|￥|¥/iu.test(display)) return "JPY";
  if (/\$/u.test(display)) return "USD";
  return void 0;
}
function normalizeAmazonMoney(value, locale) {
  const display = cleanString(value, 256);
  if (!display) return void 0;
  const amount = parseAmazonDisplayNumber(display, locale);
  const currency = currencyFromDisplay(display);
  return {
    display,
    ...amount == null ? {} : { amount },
    ...currency ? { currency } : {}
  };
}
function normalizePageUrl(value, base) {
  const raw = cleanString(value, 8192);
  if (!raw) return void 0;
  try {
    const url = new URL(raw.startsWith("//") ? `https:${raw}` : raw, base);
    if (url.protocol !== "https:" && url.protocol !== "http:") return void 0;
    if (url.hostname !== "amazon.com" && url.hostname !== "www.amazon.com") return void 0;
    url.protocol = "https:";
    return url.href;
  } catch {
    return void 0;
  }
}
function normalizeMediaUrl(value) {
  const raw = cleanString(value, 8192);
  if (!raw || raw.startsWith("blob:") || raw.startsWith("data:")) return void 0;
  try {
    const url = new URL(raw.startsWith("//") ? `https:${raw}` : raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return void 0;
    const host = url.hostname.toLowerCase();
    const allowed = host === "m.media-amazon.com" || host.endsWith(".media-amazon.com") || host.endsWith(".ssl-images-amazon.com") || host === "images.amazon.com";
    if (!allowed) return void 0;
    url.protocol = "https:";
    return url.href;
  } catch {
    return void 0;
  }
}
function amazonImageIdentity(url) {
  try {
    const parsed = new URL(url);
    parsed.search = "";
    parsed.hash = "";
    parsed.pathname = parsed.pathname.replace(/\._[A-Z0-9,]+_\.(?=[^.]+$)/iu, ".");
    return parsed.href;
  } catch {
    return url;
  }
}
function videoKind(url) {
  const pathname = new URL(url).pathname.toLowerCase();
  if (pathname.includes(".m3u8")) return "hls";
  if (pathname.includes(".webm")) return "webm";
  if (pathname.includes(".flv")) return "flv";
  if (pathname.includes(".mp4")) return "mp4";
  return "unknown-video";
}
function normalizeImageAssets(value, kind, currentAsin) {
  const candidates = Array.isArray(value) ? value : [];
  const result = /* @__PURE__ */ new Map();
  for (const [index, item] of candidates.slice(0, 200).entries()) {
    const raw = record(item);
    const url = normalizeMediaUrl(raw ? raw.url : item);
    if (!url) continue;
    const title = cleanString(raw?.title, 512);
    if (kind === "aplus" && /\blogo\b|brand logo|icon/iu.test(title)) continue;
    const label = kind === "main" ? "\u4E3B\u56FE" : kind === "aplus" ? "\u8BE6\u60C5\u9875" : kind === "brand-story" ? "\u54C1\u724C\u6545\u4E8B" : kind === "variation" ? "\u89C4\u683C\u56FE" : "\u8BC4\u4EF7\u56FE\u7247";
    const identity = amazonImageIdentity(url);
    if (result.has(identity)) continue;
    result.set(identity, {
      url,
      kind: "image",
      title: title || `${label} ${index + 1}`,
      filename: `${currentAsin}_${label}_${index + 1}`,
      resourceCacheKey: `${kind}:${index + 1}`
    });
  }
  return Array.from(result.values()).map((item, index) => ({
    ...item,
    title: item.title || `${kind} ${index + 1}`
  }));
}
function normalizeVideoAssets(value, currentAsin) {
  const result = /* @__PURE__ */ new Map();
  for (const [index, item] of records(value).slice(0, 30).entries()) {
    const url = normalizeMediaUrl(item.url);
    if (!url) continue;
    const cover = normalizeMediaUrl(item.cover);
    result.set(url, {
      url,
      kind: videoKind(url),
      title: cleanString(item.title, 512) || `\u8BE6\u60C5\u89C6\u9891 ${index + 1}`,
      ...cover ? { cover } : {},
      filename: `${currentAsin}_\u8BE6\u60C5\u89C6\u9891_${index + 1}.mp4`,
      resourceCacheKey: `product-video:${index + 1}`
    });
  }
  return Array.from(result.values());
}
function normalizeAttributes(value) {
  const result = [];
  const seen = /* @__PURE__ */ new Set();
  for (const item of records(value).slice(0, 20)) {
    const name = cleanString(item.name || item.displayName, 128);
    const attributeValue = cleanVariationText(item.value, 512);
    const key = name.toLocaleLowerCase();
    if (name && attributeValue && !seen.has(key)) {
      seen.add(key);
      result.push({ name, value: attributeValue });
    }
  }
  return result;
}
function variationState(value, selected) {
  if (selected) return "selected";
  const normalized = cleanString(value, 64).toLowerCase();
  if (/unavailable|disabled|out.of.stock/iu.test(normalized)) return "unavailable";
  if (/available|enabled/iu.test(normalized)) return "available";
  return "unknown";
}
function variationSource(value) {
  const normalized = cleanString(value, 64);
  return normalized === "hardlines" || normalized === "softlines" || normalized === "dom" ? normalized : "dom";
}
function normalizeVariations(value, currentAsin, parentAsin, baseUrl) {
  const result = /* @__PURE__ */ new Map();
  const sourceRank = (source) => source === "softlines" ? 3 : source === "hardlines" ? 2 : 1;
  const mergeAttributes = (preferred, fallback) => {
    const merged = [];
    const seen = /* @__PURE__ */ new Set();
    for (const item of [...preferred, ...fallback]) {
      const key = item.name.toLocaleLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(item);
    }
    return merged;
  };
  for (const raw of records(value).slice(0, 500)) {
    const asin = cleanAsin(raw.asin);
    if (!asin) continue;
    const attributes = normalizeAttributes(raw.attributes);
    const label = cleanVariationText(raw.label, 1024) || attributes.map((item) => item.value).join(" / ");
    if (!label && !attributes.length) continue;
    const next = {
      asin,
      ...parentAsin ? { parentAsin } : {},
      label,
      attributes,
      state: variationState(raw.state, asin === currentAsin),
      ...normalizePageUrl(raw.url, baseUrl) ? { detailPageUrl: normalizePageUrl(raw.url, baseUrl) } : {},
      ...normalizeMediaUrl(raw.image) ? { imageUrl: normalizeMediaUrl(raw.image) } : {},
      source: variationSource(raw.source)
    };
    const previous = result.get(asin);
    if (!previous) {
      result.set(asin, next);
      continue;
    }
    const preferred = sourceRank(next.source) > sourceRank(previous.source) ? next : previous;
    const fallback = preferred === next ? previous : next;
    const mergedAttributes = mergeAttributes(preferred.attributes, fallback.attributes);
    const valuesInPreferredLabel = mergedAttributes.filter((item) => preferred.label.toLocaleLowerCase().includes(item.value.toLocaleLowerCase())).length;
    const combinedLabel = mergedAttributes.length > 1 && valuesInPreferredLabel < mergedAttributes.length ? mergedAttributes.map((item) => item.value).join(" / ") : preferred.label || mergedAttributes[0]?.value || next.label || previous.label;
    result.set(asin, {
      ...preferred,
      label: combinedLabel,
      attributes: mergedAttributes,
      state: asin === currentAsin ? "selected" : preferred.state === "unknown" ? preferred === previous ? next.state : previous.state : preferred.state,
      ...preferred.detailPageUrl || next.detailPageUrl || previous.detailPageUrl ? { detailPageUrl: preferred.detailPageUrl || next.detailPageUrl || previous.detailPageUrl } : {},
      ...preferred.imageUrl || next.imageUrl || previous.imageUrl ? { imageUrl: preferred.imageUrl || next.imageUrl || previous.imageUrl } : {}
    });
  }
  if (currentAsin && !result.has(currentAsin)) {
    result.set(currentAsin, {
      asin: currentAsin,
      ...parentAsin ? { parentAsin } : {},
      label: "\u5F53\u524D\u9009\u62E9",
      attributes: [],
      state: "selected",
      source: "dom"
    });
  }
  const dimensionValues = /* @__PURE__ */ new Map();
  for (const variation of result.values()) {
    for (const attribute of variation.attributes) {
      const key = attribute.name.toLocaleLowerCase();
      const dimension = dimensionValues.get(key) || { name: attribute.name, values: [] };
      if (!dimension.values.some((item) => item.toLocaleLowerCase() === attribute.value.toLocaleLowerCase())) {
        dimension.values.push(attribute.value);
      }
      dimensionValues.set(key, dimension);
    }
  }
  const findOccurrences = (source, value2) => {
    const output = [];
    const normalizedSource = source.toLocaleLowerCase();
    const normalizedValue = value2.toLocaleLowerCase();
    let cursor = 0;
    while (cursor < normalizedSource.length) {
      const start = normalizedSource.indexOf(normalizedValue, cursor);
      if (start < 0) break;
      const end = start + normalizedValue.length;
      const before = start === 0 || /[\s/|,;·_-]/u.test(normalizedSource[start - 1]);
      const after = end === normalizedSource.length || /[\s/|,;·_-]/u.test(normalizedSource[end]);
      if (before && after) output.push({ start, end });
      cursor = start + 1;
    }
    return output;
  };
  return Array.from(result.values()).map((variation) => {
    if (dimensionValues.size < 2 || !variation.label) return variation;
    const occupied = [];
    const overlaps = (candidate) => occupied.some((item) => candidate.start < item.end && candidate.end > item.start);
    for (const attribute of variation.attributes) {
      const match = findOccurrences(variation.label, attribute.value).find((item) => !overlaps(item));
      if (match) occupied.push(match);
    }
    const inferred = [];
    for (const [key, dimension] of dimensionValues) {
      if (variation.attributes.some((item) => item.name.toLocaleLowerCase() === key)) continue;
      const match = dimension.values.slice().sort((left, right) => right.length - left.length).flatMap((candidate) => findOccurrences(variation.label, candidate).map((range) => ({ candidate, range }))).find((item) => !overlaps(item.range));
      if (!match) continue;
      occupied.push(match.range);
      inferred.push({ name: dimension.name, value: match.candidate });
    }
    if (variation.attributes.length + inferred.length < 2) return variation;
    return {
      ...variation,
      attributes: mergeAttributes(variation.attributes, inferred)
    };
  });
}
function purchaseOptionKind(title) {
  if (/subscribe|subscription|订阅/iu.test(title)) return "subscribe_and_save";
  if (/kindle|ebook|digital|电子/iu.test(title)) return "digital";
  if (/audible|audiobook|有声/iu.test(title)) return "audiobook_membership";
  if (/\bused\b|二手/iu.test(title)) return "used";
  if (/\bnew\b|新品/iu.test(title)) return "new";
  if (/one.time|一次性/iu.test(title)) return "one_time";
  return "other";
}
function normalizePurchaseOptions(value, locale) {
  return records(value).slice(0, 50).map((item) => {
    const title = cleanString(item.title, 1024);
    if (!title) return null;
    return {
      kind: purchaseOptionKind(title),
      title,
      selected: item.selected === true,
      ...normalizeAmazonMoney(item.price, locale) ? { price: normalizeAmazonMoney(item.price, locale) } : {},
      ...cleanString(item.frequency, 256) ? { frequency: cleanString(item.frequency, 256) } : {},
      discountText: cleanStrings(item.discountText, 20, 512),
      conditions: cleanStrings(item.conditions, 20, 1024)
    };
  }).filter((item) => item !== null);
}
function normalizeOfferKind(value, condition) {
  const normalized = `${cleanString(value, 64)} ${condition}`.toLowerCase();
  if (/subscription|subscribe/iu.test(normalized)) return "subscription";
  if (/used|renewed|refurbished/iu.test(normalized)) return "used";
  if (/digital|kindle|audible/iu.test(normalized)) return "digital";
  if (/featured/iu.test(normalized)) return "featured";
  return "other";
}
function normalizeOffers(value, locale) {
  return records(value).slice(0, 500).map((raw) => {
    const item = raw;
    const condition = cleanString(item.condition, 512);
    const price = normalizeAmazonMoney(item.price, locale);
    const seller = cleanString(item.seller, 512).replace(/^Sold by\s*/iu, "");
    const shipper = cleanString(item.shipper, 512).replace(/^Ships from\s*/iu, "");
    const combined = cleanString(item.combinedShipperSeller, 512);
    if (!condition && !price && !seller && !shipper && !combined) return null;
    return {
      kind: normalizeOfferKind(item.kind, condition),
      ...condition ? { condition } : {},
      ...cleanString(item.conditionNote, 2048) ? { conditionNote: cleanString(item.conditionNote, 2048) } : {},
      ...price ? { price } : {},
      ...seller ? { seller } : {},
      ...shipper ? { shipper } : {},
      ...combined ? { combinedShipperSeller: combined } : {},
      ...cleanString(item.availability, 1024) ? { availabilityText: cleanString(item.availability, 1024) } : {},
      ...cleanString(item.delivery, 1024) ? { deliveryText: cleanString(item.delivery, 1024) } : {},
      isFeatured: item.isFeatured === true,
      isPinned: item.isPinned === true
    };
  }).filter((item) => item !== null);
}
function normalizeEditions(value, locale) {
  return records(value).slice(0, 100).map((item) => {
    const format = cleanString(item.format, 512);
    if (!format) return null;
    const asin = cleanAsin(item.asin);
    const price = normalizeAmazonMoney(item.price, locale);
    return {
      ...asin ? { asin } : {},
      format,
      ...price ? { price } : {},
      selected: item.selected === true,
      ...cleanString(item.membershipOffer, 512) ? { membershipOffer: cleanString(item.membershipOffer, 512) } : {}
    };
  }).filter((item) => item !== null);
}
function normalizeReviews(value, locale) {
  return records(value).slice(0, 20).map((raw) => {
    const item = raw;
    const title = cleanString(item.title, 1024);
    const body = cleanString(item.body, 8192);
    const ratingDisplay = cleanString(item.rating, 256);
    if (!title && !body && !ratingDisplay) return null;
    const rating = parseAmazonDisplayNumber(ratingDisplay, locale);
    return {
      ...cleanString(item.id, 128) ? { reviewId: cleanString(item.id, 128) } : {},
      ...title ? { title } : {},
      ...body ? { body } : {},
      ...rating == null ? {} : { rating },
      ...cleanString(item.date, 512) ? { dateText: cleanString(item.date, 512) } : {},
      ...cleanString(item.country, 256) ? { countryText: cleanString(item.country, 256) } : {},
      ...cleanString(item.variation, 512) ? { variationText: cleanString(item.variation, 512) } : {},
      verifiedPurchase: item.verified === true,
      ...cleanString(item.helpful, 512) ? { helpfulText: cleanString(item.helpful, 512) } : {},
      imageUrls: cleanStrings(item.imageUrls, 20, 8192).map(normalizeMediaUrl).filter((url) => Boolean(url)),
      videoUrls: cleanStrings(item.videoUrls, 10, 8192).map(normalizeMediaUrl).filter((url) => Boolean(url))
    };
  }).filter((item) => item !== null);
}
function normalizeDisplayFields(value) {
  const result = [];
  const seen = /* @__PURE__ */ new Set();
  for (const item of records(value).slice(0, 200)) {
    const group = cleanString(item.group, 256);
    const label = cleanString(item.label, 256).replace(/[:：]\s*$/u, "");
    const fieldValue = cleanString(item.value, 4096);
    const key = `${group}\0${label}\0${fieldValue}`;
    if (!label || !fieldValue || seen.has(key)) continue;
    seen.add(key);
    result.push({ ...group ? { group } : {}, label, value: fieldValue });
  }
  return result;
}
function normalizeSelectedVariation(value) {
  return records(value).slice(0, 30).map((item) => {
    const name = cleanString(item.name, 128);
    const attributeValue = cleanVariationText(item.value, 512);
    return name && attributeValue ? { name, value: attributeValue } : null;
  }).filter((item) => item !== null);
}
function flag(value, name) {
  return record(value)?.[name] === true;
}
function determinePageState(input) {
  const { probe, requestedAsin, currentAsin, title, variations } = input;
  if (flag(probe.flags, "challenge")) return "challenge";
  if (flag(probe.flags, "signIn")) return "sign_in_required";
  if (flag(probe.flags, "continueGate")) return "continue_gate";
  if (flag(probe.flags, "notFound")) return "not_found";
  if (cleanString(probe.readyState, 32) !== "complete" && (!title || !currentAsin)) return "loading";
  if (!title || !currentAsin) return "extract_failed";
  if (requestedAsin && currentAsin !== requestedAsin) return "entity_mismatch";
  if (flag(probe.flags, "unavailable")) return "product_unavailable";
  if (flag(probe.flags, "noFeaturedOffer")) return "no_featured_offer";
  return "product_ready";
}
function normalizeAmazonDetailProbe(value, sourceUrl, capturedAt = (/* @__PURE__ */ new Date()).toISOString()) {
  const probe = record(value) ?? {};
  const liveUrl2 = cleanString(probe.href, 8192) || sourceUrl;
  const requestedAsin = amazonDetailAsinFromUrl(liveUrl2) || amazonDetailAsinFromUrl(sourceUrl);
  const candidates = cleanStrings(probe.currentAsinCandidates, 50, 32).map(cleanAsin).filter(Boolean);
  const currentAsin = candidates[0] || "";
  const parentAsin = cleanStrings(probe.parentAsinCandidates, 50, 32).map(cleanAsin).find((item) => item && item !== currentAsin) || "";
  const title = cleanString(probe.productTitle, 2048);
  const documentLanguage = cleanString(probe.documentLanguage, 64);
  const canonicalAsin = amazonDetailAsinFromUrl(cleanString(probe.canonicalUrl, 8192));
  const variations = normalizeVariations(probe.variations, currentAsin, parentAsin, liveUrl2);
  const selectedVariation = normalizeSelectedVariation(probe.selectedVariation);
  const selectedVariationFallback = variations.find((item) => item.asin === currentAsin)?.attributes ?? [];
  const offersFromAod = normalizeOffers(probe.aodOffers, documentLanguage);
  const offersFromBuybox = normalizeOffers(probe.offers, documentLanguage);
  const isAodView = probe.aodView === true || offersFromAod.length > 0;
  const offerCollection = isAodView ? {
    offers: offersFromAod,
    sourceView: "aod",
    // 单次 DOM 读取不能证明懒加载已经结束；只有用户动作的稳定轮询可以标记完整。
    isComplete: false,
    completenessReason: "unknown"
  } : {
    offers: offersFromBuybox,
    sourceView: "buybox",
    isComplete: false,
    completenessReason: probe.hasAodLink === true ? "not_expanded" : "not_available"
  };
  const currentPrice = normalizeAmazonMoney(cleanStrings(probe.currentPriceTexts, 20, 256)[0], documentLanguage) ?? offerCollection.offers.find((item) => item.isFeatured)?.price;
  const listPrice = normalizeAmazonMoney(cleanStrings(probe.listPriceTexts, 20, 256)[0], documentLanguage);
  const unitPrice = normalizeAmazonMoney(cleanStrings(probe.unitPriceTexts, 20, 256)[0], documentLanguage);
  const ratingDisplay = cleanString(probe.ratingText, 256);
  const reviewCountDisplay = cleanString(probe.reviewCountText, 256);
  const ratingDistribution = records(probe.ratingDistribution).slice(0, 5).map((item) => {
    const starsDisplay = cleanString(item.stars, 64);
    const percentDisplay = cleanString(item.percent, 64);
    return {
      stars: Math.max(1, Math.min(5, Math.round(parseAmazonDisplayNumber(starsDisplay, documentLanguage) ?? 0))),
      ...parseAmazonDisplayNumber(percentDisplay, documentLanguage) == null ? {} : { percent: parseAmazonDisplayNumber(percentDisplay, documentLanguage) },
      display: `${starsDisplay} ${percentDisplay}`.trim()
    };
  }).filter((item) => item.stars > 0);
  const pageState = determinePageState({ probe, requestedAsin, currentAsin, title, variations });
  const warnings = [];
  if (canonicalAsin && currentAsin && canonicalAsin !== currentAsin) warnings.push("canonical_asin_differs");
  if (pageState === "entity_mismatch") warnings.push("entity_mismatch");
  if (!currentPrice && pageState === "product_ready") warnings.push("current_price_missing");
  let host = "www.amazon.com";
  try {
    host = new URL(liveUrl2).hostname.toLowerCase();
  } catch {
  }
  const displayCurrency = currentPrice?.currency ?? offerCollection.offers.map((item) => item.price?.currency).find(Boolean);
  return {
    schemaVersion: 1,
    source: "amazon-page",
    marketplace: {
      host,
      marketplaceId: "ATVPDKIKX0DER",
      ...documentLanguage ? { documentLanguage } : {},
      ...displayCurrency ? { displayCurrency } : {},
      deliveryContextState: "not_exported"
    },
    sourceUrl: liveUrl2,
    capturedAt,
    pageState,
    ...requestedAsin ? { requestedAsin } : {},
    ...currentAsin ? { currentAsin } : {},
    ...parentAsin ? { parentAsin } : {},
    ...canonicalAsin ? { canonicalAsin } : {},
    ...title ? { title } : {},
    ...cleanString(probe.byline, 512) ? { byline: cleanString(probe.byline, 512) } : {},
    categoryPath: cleanStrings(probe.categoryPath, 30, 512),
    price: {
      ...currentPrice ? { current: currentPrice } : {},
      ...listPrice ? { list: listPrice } : {},
      ...unitPrice ? { unit: unitPrice } : {},
      couponTexts: cleanStrings(probe.couponTexts, 20, 512)
    },
    rating: {
      ...parseAmazonDisplayNumber(ratingDisplay, documentLanguage) == null ? {} : { rating: parseAmazonDisplayNumber(ratingDisplay, documentLanguage) },
      ...ratingDisplay ? { ratingDisplay } : {},
      ...parseAmazonDisplayNumber(reviewCountDisplay, documentLanguage) == null ? {} : { count: Math.round(parseAmazonDisplayNumber(reviewCountDisplay, documentLanguage) ?? 0) },
      ...reviewCountDisplay ? { countDisplay: reviewCountDisplay } : {},
      distribution: ratingDistribution
    },
    popularitySignals: cleanStrings(probe.popularitySignals, 20, 512),
    bullets: cleanStrings(probe.bullets, 40, 4096),
    productDetails: normalizeDisplayFields(probe.productDetails),
    salesRanks: cleanStrings(probe.salesRanks, 30, 4096),
    badges: cleanStrings(probe.badges, 30, 512),
    selectedVariation: selectedVariation.length ? selectedVariation : selectedVariationFallback,
    variations,
    editions: normalizeEditions(probe.editions, documentLanguage),
    purchaseOptions: normalizePurchaseOptions(probe.purchaseOptions, documentLanguage),
    offerCollection,
    ...cleanString(probe.availabilityText, 1024) ? { availabilityText: cleanString(probe.availabilityText, 1024) } : {},
    ...cleanString(probe.deliveryText, 1024) ? { deliveryText: cleanString(probe.deliveryText, 1024) } : {},
    ...cleanString(probe.returnPolicyText, 1024) ? { returnPolicyText: cleanString(probe.returnPolicyText, 1024) } : {},
    serviceTexts: cleanStrings(probe.serviceTexts, 50, 1024),
    mainImages: normalizeImageAssets(probe.mainImages, "main", currentAsin || requestedAsin),
    productVideos: normalizeVideoAssets(probe.productVideos, currentAsin || requestedAsin),
    aplusImages: normalizeImageAssets(probe.aplusImages, "aplus", currentAsin || requestedAsin),
    brandStoryImages: normalizeImageAssets(probe.brandStoryImages, "brand-story", currentAsin || requestedAsin),
    variationImages: normalizeImageAssets(probe.variationImages, "variation", currentAsin || requestedAsin),
    ...cleanString(probe.customerReviewSummary, 4096) ? { customerReviewSummary: cleanString(probe.customerReviewSummary, 4096) } : {},
    reviewOverviewImages: normalizeImageAssets(
      probe.reviewOverviewImages,
      "review-overview",
      currentAsin || requestedAsin
    ),
    visibleReviews: normalizeReviews(probe.reviews, documentLanguage),
    hasAodLink: probe.hasAodLink === true,
    warnings
  };
}
function isAmazonProductReady(snapshot) {
  return snapshot.pageState === "product_ready" || snapshot.pageState === "product_unavailable" || snapshot.pageState === "no_featured_offer";
}

// packages/cb/amazon/detail/probe.ts
function probeAmazonDetailInPage() {
  const clean = (value, max = 4096) => value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
  const unique = (values) => Array.from(new Set(values));
  const record7 = (value) => value && typeof value === "object" && !Array.isArray(value) ? value : null;
  const visibleText = (node, max = 4096) => {
    if (!node) return "";
    let rendered = "";
    if (typeof node.cloneNode === "function") {
      const clone = node.cloneNode(true);
      clone.querySelectorAll('script,style,template,noscript,[hidden],[aria-hidden="true"],.aok-hidden').forEach((item) => item.remove());
      rendered = clone.innerText || clone.textContent || "";
    } else {
      rendered = node.innerText || node.textContent || "";
      for (const excluded of Array.from(node.querySelectorAll(
        'script,style,template,noscript,[hidden],[aria-hidden="true"],.aok-hidden'
      ))) {
        const noise = excluded.innerText || excluded.textContent || "";
        if (noise) rendered = rendered.split(noise).join(" ");
      }
    }
    const value = clean(rendered, max);
    if (/\b(?:function\s*\(|var\s+\w+\s*=|JSON\.parse\(|P\.when\()/.test(value)) return "";
    return value;
  };
  const firstText = (root, selectors, max = 4096) => {
    for (const selector of selectors) {
      const value = visibleText(root.querySelector(selector), max);
      if (value) return value;
    }
    return "";
  };
  const variationText = (value, max = 1024) => {
    const source = clean(value, max);
    if (!source) return "";
    const noisePatterns = [
      /\/\*/u,
      /https?:\/\/sim\.amazon\.com/iu,
      /\bsee available options\b/iu,
      /\b(?:currently|temporarily) unavailable\b/iu,
      /\b(?:in|out of) stock\b/iu,
      /(?:US\$|[$£€¥￥])\s*\d/iu
    ];
    const noiseAt = noisePatterns.map((pattern) => source.search(pattern)).filter((index) => index >= 0).sort((left, right) => left - right)[0];
    const semantic = clean(noiseAt == null ? source : source.slice(0, noiseAt), max).replace(/^(?:size|style|color)\s*[:：]\s*/iu, "");
    if (/!important|centralizedApex|font-weight\s*:|margin-right\s*:/iu.test(semantic)) return "";
    return clean(semantic, max);
  };
  const firstVariationText = (root, selectors, max = 1024) => {
    for (const selector of selectors) {
      const value = variationText(visibleText(root.querySelector(selector), max), max);
      if (value) return value;
    }
    return "";
  };
  const texts = (root, selector, maxItems = 50, maxText = 4096) => {
    const output = [];
    for (const node of Array.from(root.querySelectorAll(selector)).slice(0, maxItems)) {
      const value = visibleText(node, maxText);
      if (value && !output.includes(value)) output.push(value);
    }
    return output;
  };
  const attr = (node, names) => {
    if (!node) return "";
    for (const name of names) {
      const value = clean(node.getAttribute(name), 8192);
      if (value) return value;
    }
    return "";
  };
  const asin = (value) => {
    const normalized = clean(value, 32).toUpperCase();
    return /^[A-Z0-9]{10}$/u.test(normalized) ? normalized : "";
  };
  const asinFromUrl = (value) => {
    try {
      const path = new URL(clean(value, 8192), location.href).pathname;
      return asin(path.match(/\/(?:dp|product)\/([A-Z0-9]{10})(?:\/|$)/iu)?.[1] || path.match(/\/gp\/(?:product|offer-listing)\/([A-Z0-9]{10})(?:\/|$)/iu)?.[1]);
    } catch {
      return "";
    }
  };
  const safeJson = (value) => {
    if (!value || value.length > 5e5) return null;
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  };
  const walk = (value, visit, maxNodes = 4e3) => {
    const queue = [value];
    const seen = /* @__PURE__ */ new Set();
    let visited = 0;
    while (queue.length && visited < maxNodes) {
      const current = queue.shift();
      if (!current || typeof current !== "object" || seen.has(current)) continue;
      seen.add(current);
      visited += 1;
      if (Array.isArray(current)) {
        queue.push(...current.slice(0, 1e3));
        continue;
      }
      const item = current;
      visit(item);
      queue.push(...Object.values(item).slice(0, 500));
    }
  };
  const stateValues = [];
  for (const node of Array.from(document.querySelectorAll('script[type="a-state"]')).slice(0, 200)) {
    const descriptor = record7(safeJson(node.getAttribute("data-a-state") || ""));
    const name = clean(descriptor?.key || descriptor?.id || node.id, 256);
    if (!/(?:twister|variation|imageblock|landing-image|detail-page|product-details|mbsoftlines-player)/iu.test(name)) continue;
    const data = safeJson((node.textContent || "").slice(0, 500001));
    if (data != null) stateValues.push({ name, data });
  }
  const scriptTexts = [];
  for (const node of Array.from(document.querySelectorAll("script")).slice(0, 300)) {
    const source = (node.textContent || "").slice(0, 5e5);
    if (!/(?:ImageBlockATF|ImageBlockBTF|desktop-twister-sort-filter-data)/iu.test(source)) continue;
    scriptTexts.push(source);
    if (scriptTexts.length >= 40) break;
  }
  const imageBlockScope = (source, marker) => {
    const atfIndex = source.lastIndexOf("ImageBlockATF", marker);
    const btfIndex = source.lastIndexOf("ImageBlockBTF", marker);
    const bindingIndex = Math.max(atfIndex, btfIndex);
    if (bindingIndex < 0 || marker - bindingIndex > 2e4) return null;
    const callbackStart = source.indexOf("{", bindingIndex);
    if (callbackStart < 0 || callbackStart >= marker) return null;
    let depth = 0;
    let quote = "";
    let escaped = false;
    for (let index = callbackStart; index < marker; index += 1) {
      const char = source[index];
      if (quote) {
        if (escaped) escaped = false;
        else if (char === "\\") escaped = true;
        else if (char === quote) quote = "";
        continue;
      }
      if (char === '"' || char === "'" || char === "`") quote = char;
      else if (char === "{") depth += 1;
      else if (char === "}") depth -= 1;
    }
    if (depth <= 0) return null;
    return atfIndex > btfIndex ? "atf" : "btf";
  };
  const embeddedJsonValues = [];
  for (const source of scriptTexts) {
    let cursor = 0;
    while (embeddedJsonValues.length < 40) {
      const marker = source.indexOf("parseJSON('", cursor);
      if (marker < 0) break;
      const start = marker + "parseJSON('".length;
      let escaped = false;
      let end = start;
      for (; end < source.length && end - start < 5e5; end += 1) {
        const char = source[end];
        if (escaped) {
          escaped = false;
          continue;
        }
        if (char === "\\") {
          escaped = true;
          continue;
        }
        if (char === "'") break;
      }
      if (end >= source.length || end - start >= 5e5) break;
      const raw = source.slice(start, end).replace(/\\'/gu, "'");
      const parsed = safeJson(raw);
      if (parsed != null) {
        const scope = imageBlockScope(source, marker);
        if (scope) embeddedJsonValues.push({ scope, data: parsed });
      }
      cursor = end + 1;
    }
  }
  const domCurrentAsinCandidates = [
    asin(document.querySelector("#ASIN")?.value),
    asin(document.querySelector('input[name="ASIN"]')?.value),
    asin(document.querySelector("#averageCustomerReviews")?.getAttribute("data-asin")),
    asin(document.querySelector("#detailBulletsWrapper_feature_div")?.getAttribute("data-asin")),
    asin(document.querySelector("#twister .a-button-selected[data-asin]")?.getAttribute("data-asin")),
    asin(document.querySelector('#softlinesTwister_feature_div [data-asin][aria-checked="true"]')?.getAttribute("data-asin"))
  ].filter(Boolean);
  const currentAsinCandidates = [...domCurrentAsinCandidates];
  const payloadEntityAsin = domCurrentAsinCandidates[0] || asinFromUrl(location.href);
  const parentAsinCandidates = [
    asin(document.querySelector("#parentASIN")?.value),
    asin(document.querySelector('input[name="parentASIN"]')?.value)
  ].filter(Boolean);
  const variations = [];
  const variationIndexByKey = /* @__PURE__ */ new Map();
  const addVariation = (input) => {
    const value = asin(input.asin);
    if (!value) return;
    const attributes = Array.isArray(input.attributes) ? input.attributes : [];
    const label = variationText(input.label, 1024) || attributes.map((attribute) => variationText(attribute?.value, 512)).filter(Boolean).join(" / ");
    if (!label && !attributes.length) return;
    const key = `${value}\0${label}`;
    const previousIndex = variationIndexByKey.get(key);
    if (previousIndex != null) {
      const previous = variations[previousIndex];
      variations[previousIndex] = {
        ...previous,
        ...clean(input.url, 8192) ? { url: clean(input.url, 8192) } : {},
        ...clean(input.image, 8192) ? { image: clean(input.image, 8192) } : {},
        ...Array.isArray(input.attributes) && input.attributes.length ? { attributes: input.attributes } : {},
        ...clean(input.state, 64) && clean(input.state, 64) !== "unknown" ? { state: clean(input.state, 64) } : {}
      };
      return;
    }
    if (variations.length >= 500) return;
    variationIndexByKey.set(key, variations.length);
    variations.push({ ...input, asin: value, label });
  };
  const addColorMap = (mapping) => {
    const map = record7(mapping);
    if (!map) return;
    for (const [label, raw] of Object.entries(map).slice(0, 500)) {
      const values = Array.isArray(raw) ? raw : [raw];
      const value = values.map((item) => asin(record7(item)?.asin || item)).find(Boolean);
      if (value) addVariation({ asin: value, label, source: "hardlines", state: "unknown" });
    }
  };
  const addSoftlineVariation = (value) => {
    const item = record7(value);
    if (!item) return;
    const variationAsin = asin(item.asin || item.ASIN);
    if (!variationAsin) return;
    const rawAttributes = Array.isArray(item.variationAttributes) ? item.variationAttributes : Array.isArray(item.attributes) ? item.attributes : [];
    const attributes = rawAttributes.map((attribute) => {
      const raw = record7(attribute);
      return raw ? {
        name: clean(raw.name || raw.dimension || raw.attributeName, 128),
        value: variationText(raw.value || raw.displayValue || raw.attributeValue, 512)
      } : null;
    }).filter((attribute) => Boolean(attribute?.name && attribute.value));
    const label = clean(item.displayText || item.label || item.title, 1024) || attributes.map((attribute) => attribute.value).join(" / ");
    addVariation({
      asin: variationAsin,
      label,
      attributes,
      state: clean(item.dimensionValueState || item.state, 64),
      url: clean(item.pageLoadURL || item.url, 8192),
      image: clean(item.imageUrl || item.image, 8192),
      source: "softlines"
    });
  };
  const embeddedIdentity = (data) => {
    const currentCandidates = [];
    const parentCandidates = [];
    walk(data, (item) => {
      const parentCandidate = asin(item.parentAsin);
      if (parentCandidate) parentCandidates.push(parentCandidate);
      const currentCandidate = asin(item.currentAsin || item.currentASIN || item.landingAsin);
      if (currentCandidate) currentCandidates.push(currentCandidate);
    });
    return { current: unique(currentCandidates), parent: unique(parentCandidates) };
  };
  const belongsToPageEntity = (identity) => !payloadEntityAsin || !identity.current.length || identity.current.every((candidate) => candidate === payloadEntityAsin);
  const stateProductVideos = [];
  const addStateProductVideo = (value, ownerAsin = "") => {
    const item = record7(value);
    if (!item) return;
    const url = clean(item.videoUrl || item.url, 8192);
    if (!url || /^blob:/iu.test(url)) return;
    const candidateOwner = asin(
      item.productAsin || item.mediaAsin || item.pageAsin || item.productId || ownerAsin
    );
    if (payloadEntityAsin && candidateOwner && candidateOwner !== payloadEntityAsin) return;
    const videoType = clean(item.videoType || item.creatorType || item.groupType, 128);
    if (/(?:customer|review|related|influencer)/iu.test(videoType)) return;
    stateProductVideos.push({
      url,
      cover: clean(item.imageUrl || item.slateUrl || item.thumbUrl || item.thumb, 8192),
      title: clean(item.videoTitle || item.title || item.altText, 512)
    });
  };
  const readStateProductVideos = (data) => {
    walk(data, (item) => {
      if (item.videoUrl) addStateProductVideo(item);
      if (!Array.isArray(item.videos)) return;
      const ownerAsin = asin(
        item.productAsin || item.mediaAsin || item.pageAsin || item.productId
      );
      for (const video of item.videos.slice(0, 30)) addStateProductVideo(video, ownerAsin);
    });
  };
  for (const state of stateValues) {
    const identity = embeddedIdentity(state.data);
    if (!belongsToPageEntity(identity)) continue;
    currentAsinCandidates.push(...identity.current);
    parentAsinCandidates.push(...identity.parent);
    readStateProductVideos(state.data);
    walk(state.data, (item) => {
      if (record7(item.colorToAsin)) addColorMap(item.colorToAsin);
    });
    if (/desktop-twister-sort-filter-data/iu.test(state.name)) {
      walk(state.data, (item) => {
        if (Array.isArray(item.sortedVariations)) {
          for (const variation of item.sortedVariations.slice(0, 500)) addSoftlineVariation(variation);
        }
      });
    }
  }
  const embeddedIdentities = /* @__PURE__ */ new Map();
  for (const embedded of embeddedJsonValues) {
    embeddedIdentities.set(embedded.data, embeddedIdentity(embedded.data));
  }
  const authoritativeEmbeddedJsonValues = embeddedJsonValues.filter((embedded) => {
    const identity = embeddedIdentities.get(embedded.data) || { current: [], parent: [] };
    return belongsToPageEntity(identity);
  });
  for (const embedded of authoritativeEmbeddedJsonValues) {
    const identity = embeddedIdentities.get(embedded.data) || { current: [], parent: [] };
    currentAsinCandidates.push(...identity.current);
    parentAsinCandidates.push(...identity.parent);
    readStateProductVideos(embedded.data);
    walk(embedded.data, (item) => {
      if (record7(item.colorToAsin)) addColorMap(item.colorToAsin);
    });
  }
  const stateMainImages = [];
  const imageUrlFromState = (value) => {
    const item = record7(value);
    if (!item) return "";
    const highResolution = clean(item.hiRes, 8192);
    if (highResolution) return highResolution;
    const large = clean(item.large, 8192);
    if (large) return large;
    const main = record7(item.main);
    if (main) {
      const best = Object.entries(main).slice(0, 30).sort((left, right) => {
        const leftSize = Array.isArray(left[1]) ? Number(left[1][0] || 0) * Number(left[1][1] || 0) : 0;
        const rightSize = Array.isArray(right[1]) ? Number(right[1][0] || 0) * Number(right[1][1] || 0) : 0;
        return rightSize - leftSize;
      })[0]?.[0];
      if (best) return clean(best, 8192);
    }
    return clean(item.thumb, 8192);
  };
  for (const embedded of authoritativeEmbeddedJsonValues) {
    if (embedded.scope === "atf" && Array.isArray(embedded.data)) {
      for (const image of embedded.data.slice(0, 50)) {
        const url = imageUrlFromState(image);
        if (url) stateMainImages.push(url);
      }
    }
    walk(embedded.data, (item) => {
      const colorImages = record7(item.colorImages);
      if (!colorImages) return;
      const colorToAsin = record7(item.colorToAsin);
      const selectedKey = clean(item.landingAsinColor || item.defaultColor, 1024);
      const selectedImages = Array.isArray(colorImages[selectedKey]) ? colorImages[selectedKey] : Array.isArray(colorImages.initial) ? colorImages.initial : [];
      for (const image of selectedImages.slice(0, 50)) {
        const url = imageUrlFromState(image);
        if (url) stateMainImages.push(url);
      }
      if (!colorToAsin) return;
      for (const [label, images] of Object.entries(colorImages).slice(0, 100)) {
        const mapped = record7(colorToAsin[label]);
        const variationAsin = asin(mapped?.asin || colorToAsin[label]);
        const firstImage = Array.isArray(images) ? imageUrlFromState(images[0]) : "";
        if (variationAsin && firstImage) {
          addVariation({ asin: variationAsin, label, image: firstImage, source: "hardlines", state: "unknown" });
        }
      }
    });
  }
  const inlineDimension = (row) => {
    if (!row) return null;
    const fallbackName = clean(row.id.replace(/^inline-twister-row-/u, "").replace(/_name$/u, "").replace(/[_-]+/gu, " "), 128);
    const heading = firstText(row, [
      ".dimension-text",
      ".dimension-heading",
      '[id^="inline-twister-dim-title-"]'
    ], 512);
    const name = clean(heading.match(/^([^:：]{1,128})[:：]/u)?.[1] || fallbackName, 128);
    const selected = row.querySelector('[data-initiallyselected="true"],.a-button-selected,[aria-checked="true"]');
    const selectedImage = selected?.querySelector("img");
    const value = attr(selectedImage || null, ["alt", "title"]) || firstVariationText(selected || row, [
      '[data-a-selector="inline-twister-dimension-value"]',
      '[data-a-selector="inline-twister-dim-title-value"]',
      ".swatch-title-text-display",
      ".a-button-text > .a-size-base:not(.a-color-secondary)",
      ".a-button-text > span:first-child",
      ".a-button-text"
    ], 512) || firstVariationText(row, ['[id^="inline-twister-expanded-dimension-text-"]'], 512) || variationText(visibleText(selected, 512), 512);
    return name && value ? { name, value } : null;
  };
  for (const node of Array.from(document.querySelectorAll(
    "#twister [data-asin],#softlinesTwister_feature_div [data-asin],#twister-plus-inline-twister [data-asin]"
  )).slice(0, 500)) {
    const value = asin(node.getAttribute("data-asin"));
    if (!value) continue;
    const link = node.matches("a") ? node : node.querySelector("a");
    const image = node.querySelector("img");
    const row = node.closest('[id^="inline-twister-row-"]');
    const dimension = inlineDimension(row);
    const label = variationText(attr(image, ["alt", "title"]), 1024) || firstVariationText(node, [
      '[data-a-selector="inline-twister-dimension-value"]',
      ".swatch-title-text-display",
      ".a-button-text > .a-size-base:not(.a-color-secondary)",
      ".a-button-text > span:first-child",
      ".a-button-text"
    ], 1024) || variationText(visibleText(node, 1024), 1024);
    const selected = node.getAttribute("data-initiallyselected") === "true" || node.classList.contains("a-button-selected") || node.getAttribute("aria-checked") === "true" || Boolean(node.querySelector('.a-button-selected,[aria-checked="true"]'));
    const unavailable = node.getAttribute("data-initiallyunavailable") === "true" || node.getAttribute("aria-disabled") === "true" || node.classList.contains("a-button-disabled");
    addVariation({
      asin: value,
      label,
      attributes: dimension && label ? [{ name: dimension.name, value: label }] : [],
      state: selected ? "selected" : unavailable ? "unavailable" : "available",
      url: attr(link, ["href"]),
      image: attr(image, ["data-old-hires", "data-src", "src"]),
      source: "dom"
    });
  }
  const selectedVariation = [];
  for (const node of Array.from(document.querySelectorAll('[id^="variation_"][id$="_name"]')).slice(0, 20)) {
    const name = clean(node.id.replace(/^variation_/u, "").replace(/_name$/u, ""), 128);
    const value = firstText(node, [".selection", ".a-button-selected", "span"], 512).replace(/^[:：]\s*/u, "");
    if (name && value) selectedVariation.push({ name, value });
  }
  for (const node of Array.from(document.querySelectorAll('[id^="inline-twister-row-"]')).slice(0, 20)) {
    const dimension = inlineDimension(node);
    if (dimension && !selectedVariation.some((item) => item.name === dimension.name)) {
      selectedVariation.push(dimension);
    }
  }
  const editions = Array.from(document.querySelectorAll("#tmmSwatches li")).slice(0, 50).map((node) => {
    const link = node.querySelector("a");
    return {
      asin: asin(node.getAttribute("data-asin")) || asinFromUrl(attr(link, ["href"])),
      format: firstText(node, [".a-button-text", ".slot-title", "a"], 512) || visibleText(node, 512),
      price: firstText(node, [".a-color-price", ".a-price .a-offscreen"], 128),
      selected: node.classList.contains("selected") || Boolean(node.querySelector(".a-button-selected")),
      membershipOffer: firstText(node, [".a-color-secondary", ".slot-extraMessage"], 512)
    };
  }).filter((item) => item.format);
  const mainImages = [];
  mainImages.push(...stateMainImages);
  if (!mainImages.length) {
    const landingImage = document.querySelector("#landingImage");
    for (const name of ["data-old-hires", "src"]) {
      const value = attr(landingImage, [name]);
      if (value) mainImages.push(value);
    }
    const dynamicImages = record7(safeJson(attr(landingImage, ["data-a-dynamic-image"])));
    if (dynamicImages) mainImages.push(...Object.keys(dynamicImages).slice(0, 50));
    for (const image of Array.from(document.querySelectorAll("#altImages img")).slice(0, 50)) {
      const value = attr(image, ["data-old-hires", "data-a-hires", "data-src", "src"]);
      if (value) mainImages.push(value);
    }
  }
  const mediaFrom = (selector, kind, excludedAncestor = "") => {
    return Array.from(document.querySelectorAll(selector)).slice(0, 100).filter((node) => !excludedAncestor || !node.closest(excludedAncestor)).map((node, index) => {
      const url = attr(node, kind === "image" ? ["data-old-hires", "data-src", "data-lazy-src", "src"] : ["src"]);
      return {
        url,
        cover: kind === "video" ? attr(node.closest("video"), ["poster"]) : "",
        title: attr(node, ["alt", "title"]) || `${kind === "image" ? "\u56FE\u7247" : "\u89C6\u9891"} ${index + 1}`,
        width: Number(node.naturalWidth || node.width || 0),
        height: Number(node.naturalHeight || node.height || 0)
      };
    }).filter((item) => item.url);
  };
  const aplusImages = mediaFrom(
    "#aplus img",
    "image",
    '#aplusBrandStory_feature_div,.apm-brand-story,.apm-comparison-table,[id*="comparison"],a[href*="/dp/"]'
  );
  const brandStoryImages = mediaFrom(
    "#aplusBrandStory_feature_div img",
    "image",
    '.apm-brand-story-image-grid-item,a[href*="/dp/"]'
  );
  const productVideos = [
    ...stateProductVideos,
    ...mediaFrom("#imageBlock video[src],#imageBlock video source[src]", "video")
  ];
  const variationImageByAsin = /* @__PURE__ */ new Map();
  for (const item of variations) {
    const variationAsin = asin(item.asin);
    const url = clean(item.image, 8192);
    if (!variationAsin || !url || variationImageByAsin.has(variationAsin)) continue;
    variationImageByAsin.set(variationAsin, {
      url,
      title: clean(item.label, 512),
      asin: variationAsin
    });
  }
  const variationImages = Array.from(variationImageByAsin.values());
  const offerDisplay = document.querySelector("#offer-display-features,#offerDisplayFeatures_desktop");
  let seller = "";
  let shipper = "";
  let combinedShipperSeller = "";
  if (offerDisplay) {
    const labels = Array.from(offerDisplay.querySelectorAll(".offer-display-feature-label"));
    for (const labelNode of labels.slice(0, 20)) {
      const label = visibleText(labelNode, 128).toLowerCase();
      const row = labelNode.closest(".offer-display-feature") || labelNode.parentElement;
      const value = firstText(row || offerDisplay, [".offer-display-feature-text-message", ".a-col-right"], 512);
      if (!value) continue;
      if (/shipper\s*\/\s*seller/u.test(label)) combinedShipperSeller = value;
      else if (/ships?\s+from|shipper/u.test(label)) shipper = value;
      else if (/sold\s+by|seller/u.test(label)) seller = value;
    }
  }
  const currentPriceTexts = texts(
    document,
    "#corePrice_feature_div .a-price .a-offscreen,#corePriceDisplay_desktop_feature_div .a-price .a-offscreen,#apex_desktop .a-button-selected .a-price .a-offscreen,#desktop_buybox .a-price .a-offscreen,#buybox .a-price .a-offscreen",
    20,
    128
  );
  const listPriceTexts = texts(
    document,
    "#corePrice_feature_div .basisPrice .a-offscreen,#corePriceDisplay_desktop_feature_div .basisPrice .a-offscreen,#apex_desktop .a-text-price .a-offscreen",
    10,
    128
  );
  const unitPriceTexts = texts(document, "#corePrice_feature_div .a-size-mini,#apex_desktop .a-size-mini", 10, 256).filter((value) => /(?:\/|per\b|每)/iu.test(value));
  const availabilityText = firstText(document, [
    "#availability .a-color-success",
    "#availability .a-color-price",
    "#availability span",
    "#outOfStockBuyBox_feature_div",
    "#outOfStock"
  ], 1024);
  const deliveryText = firstText(document, [
    "#mir-layout-DELIVERY_BLOCK-slot-PRIMARY_DELIVERY_MESSAGE_LARGE",
    "#deliveryBlockMessage",
    "#ddmDeliveryMessage"
  ], 1024);
  const returnPolicyText = firstText(document, [
    "#returnsInfoFeature_feature_div",
    "#RETURNS_POLICY",
    "#returnPolicyFeature"
  ], 1024);
  const unavailableSignal = /currently unavailable|not available for purchase/iu.test(availabilityText);
  const noFeaturedOfferSignal = /no featured offers|see all buying options/iu.test(
    firstText(document, ["#desktop_buybox", "#buybox", "#outOfStockBuyBox_feature_div"], 2048)
  );
  const featuredOffer = {
    kind: "featured",
    price: currentPriceTexts[0] || "",
    seller,
    shipper,
    combinedShipperSeller,
    availability: availabilityText,
    delivery: deliveryText,
    isFeatured: true,
    isPinned: false
  };
  const offers = !unavailableSignal && !noFeaturedOfferSignal && (currentPriceTexts[0] || seller || shipper || combinedShipperSeller) ? [featuredOffer] : [];
  const aodRoot = document.querySelector("#aod-container,#aod-offer-list");
  const aodOffers = Array.from(aodRoot?.querySelectorAll("#aod-pinned-offer,#aod-offer") || []).slice(0, 200).map((node) => ({
    kind: /used/iu.test(firstText(node, ['[id="aod-offer-heading"]'], 256)) ? "used" : "other",
    condition: firstText(node, ['[id="aod-offer-heading"]'], 256),
    conditionNote: firstText(node, ['[id="aod-offer-condition"]', ".aod-condition-note"], 1024),
    price: firstText(node, [".a-price .a-offscreen"], 128),
    shipper: firstText(node, ['[id="aod-offer-shipsFrom"] .a-col-right', '[id="aod-offer-shipsFrom"]'], 512).replace(/^Ships from\s*/iu, ""),
    seller: firstText(node, ['[id="aod-offer-soldBy"] .a-col-right', '[id="aod-offer-soldBy"]'], 512).replace(/^Sold by\s*/iu, ""),
    availability: firstText(node, ['[id="aod-offer-availability"]'], 512),
    delivery: firstText(node, ['[id="aod-offer-deliveryOption"]', '[id="aod-offer-delivery"]'], 1024),
    isFeatured: node.id === "aod-pinned-offer",
    isPinned: node.id === "aod-pinned-offer"
  })).filter((item) => item.price || item.seller || item.shipper || item.condition);
  const purchaseOptions = Array.from(document.querySelectorAll(
    '#apex_desktop [id$="AccordionRow"],#apex_desktop .a-accordion-row-container,#buybox #newAccordionRow,#buybox #snsAccordionRowMiddle'
  )).slice(0, 30).map((node) => {
    const title = firstText(node, [".a-accordion-row-a11y", ".a-size-base", "label"], 512) || visibleText(node, 512);
    return {
      title,
      selected: Boolean(node.querySelector('[checked],.a-button-selected,[aria-checked="true"]')),
      price: firstText(node, [".a-price .a-offscreen"], 128),
      frequency: firstText(node, ["select option:checked", '[data-a-class="subscription-frequency"]'], 256),
      discountText: texts(node, ".a-color-success,.a-color-price,.couponText", 10, 256),
      conditions: texts(node, ".a-size-small,.a-color-secondary", 10, 512)
    };
  }).filter((item) => item.title);
  const productDetails = [];
  for (const row of Array.from(document.querySelectorAll(
    "#productDetails_techSpec_section_1 tr,#productDetails_detailBullets_sections1 tr,#productOverview_feature_div tr,#productDetails_expanderSectionTables .prodDetTable tr,#prodDetails .prodDetTable tr"
  )).slice(0, 100)) {
    const label = firstText(row, ["th", "td:first-child"], 256);
    const value = firstText(row, ["td:last-child"], 2048);
    const expander = row.closest(".a-expander-container");
    const group = expander ? firstText(expander, [".a-expander-prompt"], 256) : "";
    if (label && value && label !== value) productDetails.push({ group, label, value });
  }
  for (const item of Array.from(document.querySelectorAll("#detailBullets_feature_div li")).slice(0, 100)) {
    const label = firstText(item, [".a-text-bold"], 256).replace(/[:：]\s*$/u, "");
    const whole = visibleText(item, 2048);
    const value = clean(whole.slice(label.length).replace(/^[:：]\s*/u, ""), 2048);
    if (label && value) productDetails.push({ label, value });
  }
  const ratingNode = document.querySelector("#acrPopover");
  const ratingText = attr(ratingNode, ["title", "aria-label"]) || firstText(document, ["#acrPopover", '[data-hook="rating-out-of-text"]'], 256);
  const reviewCountText = firstText(document, ["#acrCustomerReviewText", '[data-hook="total-review-count"]'], 256);
  const ratingDistribution = Array.from(document.querySelectorAll("#histogramTable tr,#histogramTable li")).slice(0, 5).map((row) => {
    const ariaLabel = attr(row.querySelector("[aria-label]") || row, ["aria-label"]);
    const ariaStars = clean(ariaLabel.match(/(\d+(?:[.,]\d+)?)\s*stars?\b/iu)?.[1], 64);
    const ariaPercent = clean(ariaLabel.match(/(\d+(?:[.,]\d+)?)\s*percent\b/iu)?.[1], 64);
    return {
      stars: ariaStars ? `${ariaStars} star` : firstText(row, [".a-text-link", "td:first-child"], 64),
      percent: ariaPercent ? `${ariaPercent}%` : firstText(row, [".a-text-right", "td:last-child"], 64)
    };
  }).filter((item) => item.stars || item.percent);
  const rawCustomerReviewSummary = firstText(document, [
    '[data-testid="overall-summary"]',
    "#product-summary p",
    '[data-hook="cr-summarization-body"]',
    '[data-hook="cr-insights-widget"] #product-summary',
    "#product-summary"
  ], 4096);
  const customerReviewSummary = clean(rawCustomerReviewSummary.replace(/^customers say\s*/iu, "").replace(/\s*(?:AI\s+generated|generated from the text of customer reviews|select to learn more).*$/iu, ""), 4096);
  const reviewOverviewImages = [];
  const reviewOverviewImageUrls = /* @__PURE__ */ new Set();
  for (const image of Array.from(document.querySelectorAll([
    '#cm_cr_carousel_images_section img[alt*="Customer Image" i]',
    "#reviews-image-gallery-container img",
    "#review-image-gallery img",
    '[data-hook="cr-media-gallery"] img',
    '#customerReviews [id*="review-image-gallery"] img',
    '#customerReviews [class*="review-image-gallery"] img',
    '#customerReviews [data-hook="review-image-tile"] img',
    "#customerReviews img.review-image-tile",
    "#reviewsMedley .review-image-tile-section img",
    "#customerReviews .review-image-tile-section img"
  ].join(","))).slice(0, 50)) {
    if (image.closest('[data-hook="review"]')) continue;
    const url = attr(image, ["data-old-hires", "data-a-hires", "data-src", "src"]);
    if (!url || reviewOverviewImageUrls.has(url)) continue;
    reviewOverviewImageUrls.add(url);
    reviewOverviewImages.push({ url, title: attr(image, ["alt", "title"]) });
  }
  const reviews = Array.from(document.querySelectorAll('#customerReviews [data-hook="review"]')).slice(0, 20).map((node) => {
    const date = firstText(node, ['[data-hook="review-date"]'], 512);
    const country = clean(date.match(/^Reviewed in (?:the )?(.+?) on .+$/iu)?.[1], 256);
    const videoUrls = Array.from(node.querySelectorAll("video source[src],video[src]")).slice(0, 10).map((video) => attr(video, ["src"])).filter((url) => url && !/^blob:/iu.test(url));
    for (const container of Array.from(node.querySelectorAll('[data-hook="reviewVideo"][data-widget-model]')).slice(0, 10)) {
      const model = record7(safeJson((container.getAttribute("data-widget-model") || "").slice(0, 5e5)));
      const initialVideo = record7(model?.initialVideo);
      const url = clean(initialVideo?.shareUrl || initialVideo?.videoUrl || initialVideo?.url, 8192);
      if (url && !/^blob:/iu.test(url) && !videoUrls.includes(url)) videoUrls.push(url);
    }
    return {
      id: clean(node.getAttribute("id"), 128),
      title: firstText(node, ['[data-hook="review-title"] span:last-child', '[data-hook="reviewTitle"]'], 512),
      body: firstText(node, ['[data-hook="review-body"]', '[data-hook="reviewRichContentContainer"]'], 4096),
      rating: firstText(node, ['[data-hook="review-star-rating"]', '[data-hook="cmps-review-star-rating"]'], 128),
      date,
      country,
      variation: firstText(node, ['[data-hook="format-strip"]'], 512),
      verified: Boolean(node.querySelector('[data-hook="avp-badge"]')),
      helpful: firstText(node, ['[data-hook="helpful-vote-statement"]'], 256),
      imageUrls: Array.from(node.querySelectorAll('img[data-hook="review-image-tile"],[data-hook="review-image-tile"] img,img.review-image-tile')).slice(0, 20).map((image) => attr(image, ["data-src", "src"])).filter(Boolean),
      videoUrls
    };
  }).filter((item) => item.title || item.body || item.rating);
  const pageTitle = clean(document.title, 1024);
  const productTitle = firstText(document, ["#productTitle"], 2048);
  const bodySignal = firstText(document, ["#g", "#authportal-main-section", "#captchacharacters"], 1024);
  const flags = {
    challenge: Boolean(document.querySelector('#captchacharacters,form[action*="validateCaptcha"],#challenge-form')) || /robot check|captcha|enter the characters/iu.test(pageTitle),
    signIn: location.pathname.startsWith("/ap/signin") || Boolean(document.querySelector("#ap_email,#authportal-main-section")),
    continueGate: Boolean(document.querySelector('input[name="opfContinue"],button[name="opfContinue"]')) || /continue shopping/iu.test(bodySignal),
    notFound: /page not found|sorry.*couldn.t find that page/iu.test(`${pageTitle} ${bodySignal}`),
    unavailable: unavailableSignal,
    noFeaturedOffer: noFeaturedOfferSignal
  };
  return {
    href: location.href,
    readyState: document.readyState,
    documentLanguage: clean(document.documentElement.lang, 64),
    canonicalUrl: attr(document.querySelector('link[rel="canonical"]'), ["href"]),
    pageTitle,
    productTitle,
    byline: firstText(document, ["#bylineInfo", "#brand"], 512),
    categoryPath: texts(document, "#wayfinding-breadcrumbs_feature_div a", 20, 256),
    currentAsinCandidates: unique(currentAsinCandidates),
    parentAsinCandidates: unique(parentAsinCandidates),
    flags,
    currentPriceTexts,
    listPriceTexts,
    unitPriceTexts,
    couponTexts: texts(document, "#couponTextpctch,#couponText,#vpcButton .a-color-base", 20, 512),
    availabilityText,
    deliveryText,
    returnPolicyText,
    serviceTexts: texts(
      document,
      "#offer-display-features .offer-display-feature,#offerDisplayFeatures_desktop .offer-display-feature",
      30,
      1024
    ),
    bullets: texts(document, "#feature-bullets li span.a-list-item", 30, 2048),
    productDetails,
    salesRanks: texts(document, "#SalesRank,#detailBullets_feature_div li", 20, 2048).filter((value) => /#\s*\d|best sellers rank/iu.test(value)),
    badges: texts(document, "#acBadge_feature_div,#zeitgeistBadge_feature_div", 20, 256),
    popularitySignals: texts(document, "#social-proofing-faceout-title-tk_bought,#social-proofing-faceout-title-tk_viewed", 20, 512),
    selectedVariation,
    variations,
    editions,
    purchaseOptions,
    offers,
    aodOffers,
    aodView: Boolean(document.querySelector("#aod-container,#aod-offer-list")) || new URL(location.href).searchParams.get("aod") === "1" || location.pathname.startsWith("/gp/offer-listing/"),
    aodLoading: Boolean(document.querySelector("#aod-offer-list .a-spinner-wrapper:not(.aok-hidden),#aod-container .a-spinner-wrapper:not(.aok-hidden)")),
    hasAodLink: Boolean(document.querySelector(
      '#buybox-see-all-buying-choices,#buybox-see-all-buying-choices-announce,a[href*="aod=1"],a[href*="/gp/offer-listing/"]'
    )),
    mainImages: unique(mainImages),
    productVideos,
    aplusImages,
    brandStoryImages,
    variationImages,
    ratingText,
    reviewCountText,
    ratingDistribution,
    customerReviewSummary,
    reviewOverviewImages,
    reviews
  };
}
var AMAZON_DETAIL_PROBE_JS = `(${probeAmazonDetailInPage.toString()})()`;

// packages/cb/amazon/detail/action-handler.ts
var activeAodCollections = /* @__PURE__ */ new Map();
function record2(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function cleanString2(value, max = 4096) {
  return value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
}
function expectedAsin(payload) {
  const value = cleanString2(record2(payload)?.currentAsin, 32).toUpperCase();
  return /^[A-Z0-9]{10}$/u.test(value) ? value : "";
}
function pad(value) {
  return String(value).padStart(2, "0");
}
function workspaceDate(date = /* @__PURE__ */ new Date()) {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}
function outputPath(host, asin) {
  return ["Amazon", "\u5546\u54C1", host, asin, workspaceDate()].join("/");
}
function mediaReferer(sourceUrl) {
  try {
    const url = new URL(sourceUrl);
    if (url.protocol !== "https:" && url.protocol !== "http:") return void 0;
    return `${url.origin}/`;
  } catch {
    return void 0;
  }
}
function amazonProgressiveVideoUrl(sourceUrl) {
  try {
    const url = new URL(sourceUrl);
    const host = url.hostname.toLowerCase();
    if (host !== "m.media-amazon.com" && !host.endsWith(".media-amazon.com")) return void 0;
    const nextPath = url.pathname.replace(
      /(\/default(?:\.vertical)?\.jobtemplate)\.hls\.m3u8$/iu,
      "$1.mp4.480.mp4"
    );
    if (nextPath === url.pathname) return void 0;
    url.pathname = nextPath;
    return url.href;
  } catch {
    return void 0;
  }
}
function preferAmazonProgressiveVideos(items) {
  let changed = false;
  const preferred = items.map((item) => {
    const url = amazonProgressiveVideoUrl(item.url);
    if (!url) return item;
    changed = true;
    return { ...item, url, kind: "mp4" };
  });
  return { items: preferred, changed };
}
function optional(value) {
  return value?.trim() || "\u2014";
}
function money(value) {
  return value?.display || "\u2014";
}
function localizedState(snapshot) {
  if (snapshot.pageState === "product_unavailable") return "\u5F53\u524D\u4E0D\u53EF\u552E";
  if (snapshot.pageState === "no_featured_offer") return "\u6CA1\u6709\u63A8\u8350\u62A5\u4EF7";
  return optional(snapshot.availabilityText);
}
function localizedProductDetailGroup(group) {
  if (/^features?\s*&\s*specs?$/iu.test(group)) return "\u529F\u80FD\u4E0E\u89C4\u683C";
  if (/^measurements?$/iu.test(group)) return "\u5C3A\u5BF8\u4E0E\u91CD\u91CF";
  if (/^additional details?$/iu.test(group)) return "\u5176\u4ED6\u8BE6\u60C5";
  if (/^user guide$/iu.test(group)) return "\u4F7F\u7528\u4FE1\u606F";
  if (/^item details?$/iu.test(group)) return "\u5546\u54C1\u8BE6\u60C5";
  return group;
}
function buildAmazonProductInfoMarkdown(snapshot) {
  const lines = [
    "# Amazon \u5546\u54C1\u4FE1\u606F",
    "",
    "## \u57FA\u672C\u4FE1\u606F",
    "",
    `- **\u5546\u54C1\u540D\u79F0**\uFF1A${optional(snapshot.title)}`,
    `- **\u5F53\u524D ASIN**\uFF1A${optional(snapshot.currentAsin)}`,
    `- **\u7236 ASIN**\uFF1A${optional(snapshot.parentAsin)}`,
    `- **\u7AD9\u70B9**\uFF1A${snapshot.marketplace.host}`,
    `- **\u9875\u9762\u8BED\u8A00**\uFF1A${optional(snapshot.marketplace.documentLanguage)}`,
    `- **\u54C1\u724C/\u4F5C\u8005**\uFF1A${optional(snapshot.byline)}`,
    `- **\u7C7B\u76EE**\uFF1A${snapshot.categoryPath.join(" > ") || "\u2014"}`,
    "",
    "## \u4EF7\u683C\u4E0E\u8BC4\u4EF7",
    "",
    `- **\u5F53\u524D\u4EF7\u683C**\uFF1A${money(snapshot.price.current)}`,
    `- **\u5212\u7EBF\u4EF7**\uFF1A${money(snapshot.price.list)}`,
    `- **\u5355\u4F4D\u4EF7**\uFF1A${money(snapshot.price.unit)}`,
    `- **\u8BC4\u5206**\uFF1A${optional(snapshot.rating.ratingDisplay)}`,
    `- **\u8BC4\u4EF7\u6570\u91CF**\uFF1A${optional(snapshot.rating.countDisplay)}`,
    "",
    "## \u8D2D\u4E70\u4E0E\u670D\u52A1",
    "",
    `- **\u5546\u54C1\u72B6\u6001**\uFF1A${localizedState(snapshot)}`,
    `- **\u914D\u9001\u5C55\u793A**\uFF1A${optional(snapshot.deliveryText)}`,
    `- **\u9000\u6362\u8BF4\u660E**\uFF1A${optional(snapshot.returnPolicyText)}`
  ];
  if (snapshot.selectedVariation.length) {
    lines.push("", "## \u5F53\u524D\u89C4\u683C", "");
    for (const item of snapshot.selectedVariation) lines.push(`- **${item.name}**\uFF1A${item.value}`);
  }
  if (snapshot.popularitySignals.length) {
    lines.push("", "## \u9875\u9762\u70ED\u5EA6", "", ...snapshot.popularitySignals.map((item) => `- ${item}`));
  }
  if (snapshot.badges.length) {
    lines.push("", "## \u9875\u9762\u6807\u8BC6", "", ...snapshot.badges.map((item) => `- ${item}`));
  }
  if (snapshot.bullets.length) {
    lines.push("", "## \u5546\u54C1\u5356\u70B9", "", ...snapshot.bullets.map((item) => `- ${item}`));
  }
  if (snapshot.productDetails.length) {
    const groups = /* @__PURE__ */ new Map();
    for (const item of snapshot.productDetails) {
      const group = item.group || "";
      const items = groups.get(group) ?? [];
      items.push(item);
      groups.set(group, items);
    }
    lines.push("", "## \u4EA7\u54C1\u4FE1\u606F", "");
    for (const [group, items] of groups) {
      if (group) lines.push(`### ${localizedProductDetailGroup(group)}`, "");
      for (const item of items) lines.push(`- **${item.label}**\uFF1A${item.value}`);
      lines.push("");
    }
    if (lines.at(-1) === "") lines.pop();
  }
  if (snapshot.salesRanks.length) {
    lines.push("", "## \u9500\u552E\u6392\u540D", "", ...snapshot.salesRanks.map((item) => `- ${item}`));
  }
  if (snapshot.purchaseOptions.length) {
    lines.push("", "## \u8D2D\u4E70\u65B9\u5F0F", "");
    for (const item of snapshot.purchaseOptions) {
      lines.push(`- ${item.title}${item.price ? `\uFF1A${item.price.display}` : ""}${item.selected ? "\uFF08\u5F53\u524D\u9009\u62E9\uFF09" : ""}`);
    }
  }
  if (snapshot.price.couponTexts.length) {
    lines.push("", "## \u9875\u9762\u4F18\u60E0", "", ...snapshot.price.couponTexts.map((item) => `- ${item}`));
  }
  if (snapshot.serviceTexts.length) {
    lines.push("", "## \u670D\u52A1\u4FE1\u606F", "", ...snapshot.serviceTexts.map((item) => `- ${item}`));
  }
  lines.push("", `> \u751F\u6210\u65F6\u95F4\uFF1A${snapshot.capturedAt}`);
  return `${lines.join("\n")}
`;
}
function variationTable(snapshot) {
  const names = [];
  const seenNames = /* @__PURE__ */ new Set();
  for (const name of [
    ...snapshot.selectedVariation.map((attribute) => attribute.name),
    ...snapshot.variations.flatMap((item) => item.attributes.map((attribute) => attribute.name))
  ]) {
    const key = name.toLocaleLowerCase();
    if (!name || seenNames.has(key)) continue;
    seenNames.add(key);
    names.push(name);
  }
  const columns = [
    { key: "sequence", header: "\u5E8F\u53F7", format: "integer" },
    { key: "parentAsin", header: "\u7236 ASIN", format: "text" },
    { key: "asin", header: "\u5B50 ASIN", format: "text" },
    { key: "label", header: "\u89C4\u683C\u540D", format: "text" },
    ...names.map((name, index) => ({ key: `attribute${index + 1}`, header: name, format: "text" })),
    { key: "imageUrl", header: "\u89C4\u683C\u56FE\u7247", format: "text" }
  ];
  return {
    fileName: `\u89C4\u683C\u5217\u8868_${snapshot.parentAsin || snapshot.currentAsin}`,
    columns,
    rows: snapshot.variations.map((item, index) => ({
      sequence: index + 1,
      parentAsin: item.parentAsin ?? "",
      asin: item.asin,
      label: item.label,
      ...Object.fromEntries(names.map((name, attributeIndex) => [
        `attribute${attributeIndex + 1}`,
        item.attributes.find((attribute) => attribute.name.toLocaleLowerCase() === name.toLocaleLowerCase())?.value ?? ""
      ])),
      imageUrl: item.imageUrl ?? ""
    }))
  };
}
function editionTable(snapshot) {
  return {
    fileName: `\u7248\u672C\u683C\u5F0F_${snapshot.parentAsin || snapshot.currentAsin}`,
    columns: [
      { key: "sequence", header: "\u5E8F\u53F7", format: "integer" },
      { key: "asin", header: "ASIN", format: "text" },
      { key: "format", header: "\u7248\u672C\u683C\u5F0F", format: "text" },
      { key: "selected", header: "\u5F53\u524D\u9009\u62E9", format: "text" },
      { key: "price", header: "\u9875\u9762\u5C55\u793A\u4EF7\u683C", format: "text" },
      { key: "membershipOffer", header: "\u4F1A\u5458\u65B9\u6848", format: "text" },
      { key: "capturedAt", header: "\u91C7\u96C6\u65F6\u95F4", format: "text" }
    ],
    rows: snapshot.editions.map((item, index) => ({
      sequence: index + 1,
      asin: item.asin ?? "",
      format: item.format,
      selected: item.selected ? "\u662F" : "",
      price: item.price?.display ?? "",
      membershipOffer: item.membershipOffer ?? "",
      capturedAt: snapshot.capturedAt
    }))
  };
}
function offerRows(snapshot) {
  const optionRows = snapshot.purchaseOptions.map((item, index) => ({
    sequence: index + 1,
    recordType: "\u8D2D\u4E70\u65B9\u5F0F",
    purchaseOption: item.title,
    selected: item.selected ? "\u662F" : "",
    featured: "",
    pinned: "",
    condition: item.conditions.join(" | "),
    conditionNote: "",
    price: item.price?.display ?? "",
    seller: "",
    shipper: "",
    combinedShipperSeller: "",
    availability: snapshot.availabilityText ?? "",
    delivery: snapshot.deliveryText ?? "",
    discount: item.discountText.join(" | "),
    frequency: item.frequency ?? "",
    pageCoupon: snapshot.price.couponTexts.join(" | "),
    serviceTexts: snapshot.serviceTexts.join(" | ")
  }));
  const offerRows2 = snapshot.offerCollection.offers.map((item, index) => ({
    sequence: optionRows.length + index + 1,
    recordType: "\u62A5\u4EF7",
    purchaseOption: item.kind,
    selected: "",
    featured: item.isFeatured ? "\u662F" : "",
    pinned: item.isPinned ? "\u662F" : "",
    condition: item.condition ?? "",
    conditionNote: item.conditionNote ?? "",
    price: item.price?.display ?? "",
    seller: item.seller ?? "",
    shipper: item.shipper ?? "",
    combinedShipperSeller: item.combinedShipperSeller ?? "",
    availability: item.availabilityText ?? "",
    delivery: item.deliveryText ?? "",
    discount: "",
    frequency: "",
    pageCoupon: snapshot.price.couponTexts.join(" | "),
    serviceTexts: snapshot.serviceTexts.join(" | ")
  }));
  return [...optionRows, ...offerRows2].map((row) => ({
    ...row,
    marketplace: snapshot.marketplace.host,
    documentLanguage: snapshot.marketplace.documentLanguage ?? "",
    displayCurrency: snapshot.marketplace.displayCurrency ?? "",
    currentAsin: snapshot.currentAsin ?? "",
    sourceView: snapshot.offerCollection.sourceView === "aod" ? "\u5168\u90E8\u62A5\u4EF7" : "\u5F53\u524D\u8D2D\u4E70\u6846",
    complete: snapshot.offerCollection.isComplete ? "\u662F" : "\u5426",
    completenessReason: snapshot.offerCollection.isComplete ? "\u5F53\u524D\u9875\u9762\u62A5\u4EF7\u5DF2\u7A33\u5B9A" : "\u4EC5\u5305\u542B\u5F53\u524D\u9875\u9762\u5DF2\u5C55\u5F00\u5185\u5BB9",
    capturedAt: snapshot.capturedAt
  }));
}
function offersTable(snapshot) {
  return {
    fileName: `\u62A5\u4EF7\u4E0E\u8D2D\u4E70\u65B9\u5F0F_${snapshot.currentAsin}`,
    columns: [
      { key: "sequence", header: "\u5E8F\u53F7", format: "integer" },
      { key: "marketplace", header: "\u7AD9\u70B9", format: "text" },
      { key: "documentLanguage", header: "\u9875\u9762\u8BED\u8A00", format: "text" },
      { key: "displayCurrency", header: "\u5C55\u793A\u5E01\u79CD", format: "text" },
      { key: "currentAsin", header: "\u5F53\u524D ASIN", format: "text" },
      { key: "sourceView", header: "\u6765\u6E90\u89C6\u56FE", format: "text" },
      { key: "complete", header: "\u62A5\u4EF7\u662F\u5426\u5B8C\u6574", format: "text" },
      { key: "completenessReason", header: "\u5B8C\u6574\u6027\u8BF4\u660E", format: "text" },
      { key: "recordType", header: "\u8BB0\u5F55\u7C7B\u578B", format: "text" },
      { key: "purchaseOption", header: "\u8D2D\u4E70\u65B9\u5F0F", format: "text" },
      { key: "selected", header: "\u5F53\u524D\u9009\u62E9", format: "text" },
      { key: "featured", header: "\u63A8\u8350\u62A5\u4EF7", format: "text" },
      { key: "pinned", header: "\u7F6E\u9876\u62A5\u4EF7", format: "text" },
      { key: "condition", header: "\u5546\u54C1\u6210\u8272/\u6761\u4EF6", format: "text" },
      { key: "conditionNote", header: "\u6210\u8272\u8BF4\u660E", format: "text" },
      { key: "price", header: "\u9875\u9762\u5C55\u793A\u4EF7\u683C", format: "text" },
      { key: "seller", header: "\u5356\u5BB6", format: "text" },
      { key: "shipper", header: "\u53D1\u8D27\u65B9", format: "text" },
      { key: "combinedShipperSeller", header: "\u53D1\u8D27\u65B9/\u5356\u5BB6\u539F\u6587", format: "text" },
      { key: "availability", header: "\u5E93\u5B58\u72B6\u6001", format: "text" },
      { key: "delivery", header: "\u914D\u9001\u5C55\u793A", format: "text" },
      { key: "discount", header: "\u4F18\u60E0\u6587\u6848", format: "text" },
      { key: "frequency", header: "\u8BA2\u9605\u9891\u7387", format: "text" },
      { key: "pageCoupon", header: "\u9875\u9762\u4F18\u60E0", format: "text" },
      { key: "serviceTexts", header: "\u670D\u52A1\u4FE1\u606F", format: "text" },
      { key: "capturedAt", header: "\u91C7\u96C6\u65F6\u95F4", format: "text" }
    ],
    rows: offerRows(snapshot)
  };
}
function reviewDate(dateText) {
  const value = dateText?.trim() || "";
  return value.match(/^Reviewed in (?:the )?.+? on (.+)$/iu)?.[1] || value;
}
function reviewHelpfulCount(helpfulText, locale) {
  const value = helpfulText?.trim() || "";
  if (!value) return 0;
  if (/\bone person\b/iu.test(value)) return 1;
  return Math.max(0, Math.round(parseAmazonDisplayNumber(value, locale) ?? 0));
}
function reviewsTable(snapshot) {
  const columnCount = Math.max(11, snapshot.reviewOverviewImages.length + 1);
  const keys = Array.from({ length: columnCount }, (_, index) => `column${index + 1}`);
  const row = (...values) => Object.fromEntries(keys.map((key, index) => [key, values[index] ?? ""]));
  const overviewRows = [];
  if (snapshot.rating.rating != null || snapshot.rating.ratingDisplay) {
    overviewRows.push(row(
      "\u7EFC\u5408\u8BC4\u5206",
      snapshot.rating.rating != null ? `${snapshot.rating.rating} / 5` : snapshot.rating.ratingDisplay
    ));
  }
  if (snapshot.rating.count != null || snapshot.rating.countDisplay) {
    overviewRows.push(row(
      "\u8BC4\u5206\u603B\u6570",
      snapshot.rating.count != null ? snapshot.rating.count.toLocaleString("en-US") : snapshot.rating.countDisplay
    ));
  }
  for (const item of snapshot.rating.distribution.slice().sort((left, right) => right.stars - left.stars)) {
    overviewRows.push(row(
      `${item.stars} \u661F\u5360\u6BD4`,
      item.percent == null ? item.display : `${item.percent}%`
    ));
  }
  if (snapshot.customerReviewSummary) {
    overviewRows.push(row("\u4E70\u5BB6\u8BC4\u4EF7\u6458\u8981\uFF08\u4E9A\u9A6C\u900A\u751F\u6210\uFF09", snapshot.customerReviewSummary));
  }
  if (snapshot.reviewOverviewImages.length) {
    overviewRows.push(row("\u4E70\u5BB6\u56FE\u7247", ...snapshot.reviewOverviewImages.map((item) => item.url)));
  }
  return {
    fileName: `\u8BC4\u4EF7_${snapshot.currentAsin}`,
    columns: keys.map((key, index) => ({
      key,
      header: index === 0 ? "\u6982\u89C8\u9879\u76EE" : index === 1 ? "\u6570\u636E" : "",
      format: "text"
    })),
    rows: [
      ...overviewRows,
      row(),
      row(
        "\u5E8F\u53F7",
        "\u8BC4\u4EF7\u661F\u7EA7",
        "\u8BC4\u4EF7\u6807\u9898",
        "\u8BC4\u4EF7\u5185\u5BB9",
        "\u8BC4\u4EF7\u65E5\u671F",
        "\u56FD\u5BB6\u6216\u5730\u533A",
        "\u8D2D\u4E70\u89C4\u683C",
        "\u5DF2\u9A8C\u8BC1\u8D2D\u4E70",
        "\u6709\u5E2E\u52A9\u6570\u91CF",
        "\u8BC4\u4EF7\u56FE\u7247",
        "\u8BC4\u4EF7\u89C6\u9891"
      ),
      ...snapshot.visibleReviews.map((item, index) => row(
        index + 1,
        item.rating == null ? "" : `${item.rating} \u661F`,
        item.title ?? "",
        item.body ?? "",
        reviewDate(item.dateText),
        item.countryText ?? "",
        item.variationText ?? "",
        item.verifiedPurchase ? "\u662F" : "",
        reviewHelpfulCount(item.helpfulText, snapshot.marketplace.documentLanguage ?? "en-US"),
        item.imageUrls.join(" | "),
        item.videoUrls.join(" | ")
      ))
    ]
  };
}
async function readSnapshot(context, asin) {
  const raw = await (0, import_plugins2.evalPage)(AMAZON_DETAIL_PROBE_JS).catch(() => null);
  const snapshot = normalizeAmazonDetailProbe(raw, context.url);
  if (snapshot.pageState === "challenge" || snapshot.pageState === "sign_in_required") return snapshot;
  if (!isAmazonDetailUrl(snapshot.sourceUrl) || amazonDetailAsinFromUrl(snapshot.sourceUrl) !== asin || snapshot.requestedAsin !== asin) return null;
  if (snapshot.currentAsin && snapshot.currentAsin !== asin) return null;
  if (!snapshot.currentAsin && snapshot.requestedAsin !== asin) return null;
  return snapshot;
}
function errorResult(runId, errorCode, message) {
  return { status: "error", runId, errorCode, message };
}
function doneResult(runId, result, count) {
  return {
    status: "done",
    runId,
    count,
    outputFiles: result.saved.map((item) => item.path),
    fileIds: result.saved.map((item) => item.fileId).filter((id) => Boolean(id)),
    dataDir: result.dataDir,
    message: "\u5DF2\u5B8C\u6210"
  };
}
async function saveMediaImages(snapshot, items, kind, fileName, runId) {
  if (!items.length) return errorResult(runId, "AMAZON_DETAIL_MEDIA_NOT_FOUND", "\u5F53\u524D\u5546\u54C1\u6CA1\u6709\u53EF\u4FDD\u5B58\u7684\u8FD9\u7C7B\u56FE\u7247");
  const referer = mediaReferer(snapshot.sourceUrl);
  const result = await (0, import_plugins2.saveImages)({
    mode: kind,
    path: outputPath(snapshot.marketplace.host, snapshot.currentAsin ?? "\u5546\u54C1"),
    ...kind === "vertical" ? { fileName } : {},
    items: items.map((item) => ({
      url: item.url,
      fileName: item.filename,
      title: item.title,
      ...referer ? { referer } : {},
      resourceCacheKey: item.resourceCacheKey
    })),
    resourceCacheMetadata: {
      currentAsin: snapshot.currentAsin ?? "",
      capturedAt: snapshot.capturedAt
    }
  });
  if (!result.ok || !result.saved.length) {
    return errorResult(runId, "AMAZON_DETAIL_SAVE_FAILED", "\u56FE\u7247\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
  }
  return doneResult(runId, result, result.saved.length);
}
var PREPARE_BRAND_STORY_CAPTURE_JS = `(() => {
  const marker = 'amazon-brand-story-capture-bounds'
  return (async () => {
    const selectors = [
      '#aplusBrandStory_feature_div #apm-brand-story-carousel',
      '#aplusBrandStory_feature_div .apm-brand-story-carousel',
      '#aplusBrandStory_feature_div .apm-brand-story-carousel-container',
      '#aplusBrandStory_feature_div .apm-brand-story',
      '#aplusBrandStory_feature_div',
    ]
    const root = selectors.map((selector) => document.querySelector(selector)).find(Boolean)
    if (!root) return null
    root.scrollIntoView({ block: 'center', inline: 'nearest' })
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    const images = Array.from(root.querySelectorAll('img'))
    await Promise.race([
      Promise.all(images.map((image) => image.complete && image.naturalWidth > 0
        ? Promise.resolve()
        : new Promise((resolve) => {
            image.addEventListener('load', resolve, { once: true })
            image.addEventListener('error', resolve, { once: true })
          }))),
      new Promise((resolve) => setTimeout(resolve, 3000)),
    ])
    if (document.fonts && document.fonts.ready) await document.fonts.ready.catch(() => undefined)
    await new Promise((resolve) => requestAnimationFrame(resolve))
    const rect = root.getBoundingClientRect()
    const visibleDescendantBottom = Array.from(root.querySelectorAll('*')).reduce((bottom, node) => {
      const child = node.getBoundingClientRect()
      const overlapsRootWidth = child.right > rect.left && child.left < rect.right
      const nearRootBottom = child.top < rect.bottom + 64 && child.bottom <= rect.bottom + 64
      return child.width > 0 && child.height > 0 && overlapsRootWidth && nearRootBottom
        ? Math.max(bottom, child.bottom)
        : bottom
    }, rect.bottom)
    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight
    const left = Math.max(0, rect.left)
    const top = Math.max(0, rect.top)
    const right = Math.min(viewportWidth, rect.right)
    const bottom = Math.min(viewportHeight, visibleDescendantBottom + 4)
    const width = right - left
    const height = bottom - top
    if (rect.width < 40 || rect.height < 40 || width < rect.width * 0.98 || bottom < visibleDescendantBottom) return null
    return { marker, left, top, width, height, viewportWidth, viewportHeight }
  })()
})()`;
function brandStoryCaptureBounds(value) {
  const raw = record2(value);
  if (raw?.marker !== "amazon-brand-story-capture-bounds") return null;
  const values = ["left", "top", "width", "height", "viewportWidth", "viewportHeight"].map((key) => Number(raw[key]));
  if (values.some((item) => !Number.isFinite(item) || item < 0)) return null;
  const [left, top, width, height, viewportWidth, viewportHeight] = values;
  if (width < 40 || height < 40 || viewportWidth < 40 || viewportHeight < 40) return null;
  return { left, top, width, height, viewportWidth, viewportHeight };
}
function cropBrowserScreenshotJs(screenshotUrl, bounds) {
  return `(() => {
    const marker = 'amazon-brand-story-capture-image'
    return (async () => {
      const source = ${JSON.stringify(screenshotUrl)}
      const bounds = ${JSON.stringify(bounds)}
      const image = new Image()
      image.src = source
      try {
        await image.decode()
      } catch {
        return null
      }
      const scaleX = image.naturalWidth / bounds.viewportWidth
      const scaleY = image.naturalHeight / bounds.viewportHeight
      const sourceX = Math.max(0, Math.round(bounds.left * scaleX))
      const sourceY = Math.max(0, Math.round(bounds.top * scaleY))
      const sourceWidth = Math.min(image.naturalWidth - sourceX, Math.round(bounds.width * scaleX))
      const sourceHeight = Math.min(image.naturalHeight - sourceY, Math.round(bounds.height * scaleY))
      if (sourceWidth < 40 || sourceHeight < 40) return null
      const canvas = document.createElement('canvas')
      canvas.width = sourceWidth
      canvas.height = sourceHeight
      const context = canvas.getContext('2d')
      if (!context) return null
      context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, sourceWidth, sourceHeight)
      const dataUrl = canvas.toDataURL('image/png')
      return { marker, base64: dataUrl.slice(dataUrl.indexOf(',') + 1), mimeType: 'image/png' }
    })()
  })()`;
}
async function saveBrandStoryCapture(snapshot, runId) {
  const rawBounds = await import_plugins2.browser.eval(PREPARE_BRAND_STORY_CAPTURE_JS, { timeoutMs: 8e3 }).catch(() => null);
  const bounds = brandStoryCaptureBounds(rawBounds);
  if (!bounds) return errorResult(runId, "AMAZON_DETAIL_BRAND_STORY_NOT_VISIBLE", "\u54C1\u724C\u6545\u4E8B\u533A\u57DF\u672A\u5B8C\u6574\u663E\u793A\uFF0C\u8BF7\u6EDA\u52A8\u5230\u8BE5\u533A\u57DF\u540E\u91CD\u8BD5");
  const screenshot = await import_plugins2.browser.screenshot({ timeoutMs: 15e3 }).catch(() => null);
  const screenshotData = typeof screenshot?.data === "string" ? screenshot.data.trim() : "";
  if (!screenshotData) return errorResult(runId, "AMAZON_DETAIL_BRAND_STORY_CAPTURE_FAILED", "\u54C1\u724C\u6545\u4E8B\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
  const screenshotUrl = screenshotData.startsWith("data:image/") ? screenshotData : `data:${screenshot?.mimeType || "image/png"};base64,${screenshotData}`;
  const rawImage = await import_plugins2.browser.eval(cropBrowserScreenshotJs(screenshotUrl, bounds), { timeoutMs: 15e3 }).catch(() => null);
  const image = record2(rawImage);
  const base64 = typeof image?.base64 === "string" ? image.base64.trim() : "";
  const mimeType = typeof image?.mimeType === "string" && /^image\//u.test(image.mimeType) ? image.mimeType : "image/png";
  if (image?.marker !== "amazon-brand-story-capture-image" || !base64) {
    return errorResult(runId, "AMAZON_DETAIL_BRAND_STORY_CAPTURE_FAILED", "\u54C1\u724C\u6545\u4E8B\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
  }
  const asin = snapshot.currentAsin ?? "\u5546\u54C1";
  const result = await (0, import_plugins2.saveImages)({
    mode: "files",
    path: outputPath(snapshot.marketplace.host, asin),
    items: [{
      base64,
      mimeType,
      fileName: `\u54C1\u724C\u6545\u4E8B_${asin}.png`,
      title: "\u54C1\u724C\u6545\u4E8B",
      resourceCacheKey: "brand-story-rendered"
    }],
    resourceCacheMetadata: { currentAsin: asin, capturedAt: snapshot.capturedAt }
  });
  return result.ok && result.saved.length ? doneResult(runId, result, 1) : errorResult(runId, "AMAZON_DETAIL_SAVE_FAILED", "\u54C1\u724C\u6545\u4E8B\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
}
function pause(milliseconds, signal) {
  if (signal.aborted) return Promise.resolve(false);
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve(true);
    }, milliseconds);
    const onAbort = () => {
      clearTimeout(timer);
      resolve(false);
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}
async function loadStableAodSnapshot(context, asin, initial, signal) {
  const deadline = Date.now() + 12e3;
  const remainingBudget = () => Math.max(0, deadline - Date.now());
  if (initial.offerCollection.sourceView !== "aod") {
    const selectors = [
      "#buybox-see-all-buying-choices a[href]",
      "#buybox-see-all-buying-choices-announce",
      'a[href*="aod=1"]',
      'a[href*="/gp/offer-listing/"]'
    ];
    let clicked = false;
    for (const selector of selectors) {
      if (signal.aborted) return "cancelled";
      const timeoutMs = Math.min(3e3, remainingBudget());
      if (timeoutMs <= 0) return null;
      try {
        await import_plugins2.browser.click({ selector }, { timeoutMs });
        if (signal.aborted) return "cancelled";
        clicked = true;
        break;
      } catch {
      }
    }
    if (!clicked) return null;
  }
  let previousCount = -1;
  let stableCount = 0;
  let lastSnapshot = null;
  let enteredAod = initial.offerCollection.sourceView === "aod";
  let scrollAttempts = 0;
  let noGrowthScrolls = 0;
  while (Date.now() < deadline) {
    if (!await pause(Math.min(300, remainingBudget()), signal)) return "cancelled";
    const raw = await (0, import_plugins2.evalPage)(AMAZON_DETAIL_PROBE_JS).catch(() => null);
    const snapshot = normalizeAmazonDetailProbe(raw, context.url);
    if (snapshot.pageState === "challenge" || snapshot.pageState === "sign_in_required") return snapshot;
    if (!isAmazonDetailUrl(snapshot.sourceUrl) || amazonDetailAsinFromUrl(snapshot.sourceUrl) !== asin || snapshot.requestedAsin !== asin || snapshot.currentAsin && snapshot.currentAsin !== asin) return "page_changed";
    if (snapshot.offerCollection.sourceView !== "aod") {
      if (enteredAod) return "page_changed";
      continue;
    }
    enteredAod = true;
    if (snapshot.currentAsin !== asin) continue;
    lastSnapshot = snapshot;
    const count = snapshot.offerCollection.offers.length;
    if (count >= 200) return snapshot;
    const loading = record2(raw)?.aodLoading === true;
    const countGrew = count > previousCount;
    if (countGrew) noGrowthScrolls = 0;
    else if (count === previousCount && previousCount >= 0) noGrowthScrolls += 1;
    if (count > 0 && !loading && scrollAttempts < 8 && (countGrew || noGrowthScrolls <= 2)) {
      const timeoutMs = Math.min(3e3, remainingBudget());
      if (timeoutMs <= 0) break;
      scrollAttempts += 1;
      try {
        await import_plugins2.browser.scroll({
          deltaY: 1800,
          target: { selector: "#aod-offer-list" },
          humanize: true
        }, { timeoutMs });
      } catch {
      }
      if (signal.aborted) return "cancelled";
      stableCount = 0;
      previousCount = count;
      continue;
    }
    if (count > 0 && !loading && count === previousCount) stableCount += 1;
    else stableCount = 0;
    previousCount = count;
    if (stableCount >= 2) {
      snapshot.offerCollection.isComplete = true;
      snapshot.offerCollection.completenessReason = "stable";
      return snapshot;
    }
  }
  return lastSnapshot;
}
var runAmazonDetailAction = async (context) => {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  if (context.capability === AMAZON_DETAIL_CANCEL_ALL_OFFERS_CAPABILITY) {
    if (context.tabId == null) return errorResult(runId, "NO_TARGET", "\u6CA1\u6709\u627E\u5230\u6B63\u5728\u6574\u7406\u62A5\u4EF7\u7684 Amazon \u5546\u54C1\u9875");
    const active = activeAodCollections.get(context.tabId);
    if (!active) return errorResult(runId, "ACTION_NOT_RUNNING", "\u5F53\u524D\u62A5\u4EF7\u6574\u7406\u5DF2\u7ECF\u7ED3\u675F");
    active.controller.abort();
    await active.finished;
    return { status: "done", runId, message: "\u5DF2\u505C\u6B62" };
  }
  const asin = expectedAsin(context.payload);
  if (!asin) return errorResult(runId, "BAD_PAYLOAD", "\u7F3A\u5C11\u6709\u6548\u7684 Amazon \u5546\u54C1 ASIN");
  let snapshot = await readSnapshot(context, asin);
  if (!snapshot) return errorResult(runId, "AMAZON_DETAIL_PAGE_CHANGED", "\u5F53\u524D Amazon \u9875\u9762\u5DF2\u7ECF\u5207\u6362\uFF0C\u8BF7\u56DE\u5230\u5BF9\u5E94\u5546\u54C1\u540E\u91CD\u8BD5");
  if (snapshot.pageState === "challenge") return errorResult(runId, "AMAZON_DETAIL_CHALLENGE", "\u9875\u9762\u9700\u8981\u5B8C\u6210\u9A8C\u8BC1\uFF0C\u5B8C\u6210\u540E\u53EF\u91CD\u8BD5");
  if (snapshot.pageState === "sign_in_required") return errorResult(runId, "AMAZON_DETAIL_SIGN_IN_REQUIRED", "\u6B64\u5185\u5BB9\u9700\u8981\u5148\u767B\u5F55 Amazon");
  if (!isAmazonProductReady(snapshot)) return errorResult(runId, "AMAZON_DETAIL_NOT_READY", "\u5F53\u524D\u5546\u54C1\u4FE1\u606F\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
  const path = outputPath(snapshot.marketplace.host, asin);
  if (context.capability === AMAZON_DETAIL_DOWNLOAD_PRODUCT_INFO_CAPABILITY) {
    const result = await (0, import_plugins2.saveMarkdown)({
      path,
      fileName: `\u5546\u54C1\u4FE1\u606F_${asin}`,
      markdown: buildAmazonProductInfoMarkdown(snapshot),
      resourceCacheMetadata: { currentAsin: asin, capturedAt: snapshot.capturedAt }
    });
    return result.ok && result.saved.length ? doneResult(runId, result, 1) : errorResult(runId, "AMAZON_DETAIL_SAVE_FAILED", "\u5546\u54C1\u4FE1\u606F\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
  }
  if (context.capability === AMAZON_DETAIL_DOWNLOAD_MAIN_IMAGES_CAPABILITY) {
    return saveMediaImages(snapshot, snapshot.mainImages, "files", "", runId);
  }
  if (context.capability === AMAZON_DETAIL_DOWNLOAD_APLUS_LONG_IMAGE_CAPABILITY) {
    return saveMediaImages(snapshot, snapshot.aplusImages, "vertical", `\u8BE6\u60C5\u9875\u957F\u56FE_${asin}.png`, runId);
  }
  if (context.capability === AMAZON_DETAIL_DOWNLOAD_APLUS_IMAGES_CAPABILITY) {
    return saveMediaImages(snapshot, snapshot.aplusImages, "files", "", runId);
  }
  if (context.capability === AMAZON_DETAIL_DOWNLOAD_BRAND_STORY_IMAGES_CAPABILITY) {
    return saveBrandStoryCapture(snapshot, runId);
  }
  if (context.capability === AMAZON_DETAIL_DOWNLOAD_VARIATION_IMAGES_CAPABILITY) {
    return saveMediaImages(snapshot, snapshot.variationImages, "files", "", runId);
  }
  if (context.capability === AMAZON_DETAIL_DOWNLOAD_PRODUCT_VIDEOS_CAPABILITY) {
    if (!snapshot.productVideos.length) return errorResult(runId, "AMAZON_DETAIL_MEDIA_NOT_FOUND", "\u5F53\u524D\u5546\u54C1\u6CA1\u6709\u53EF\u4FDD\u5B58\u7684\u8BE6\u60C5\u89C6\u9891");
    const preferred = preferAmazonProgressiveVideos(snapshot.productVideos);
    const input = { path: `${path}/\u8BE6\u60C5\u89C6\u9891`, fileName: `\u8BE6\u60C5\u89C6\u9891_${asin}` };
    let result = await (0, import_plugins2.saveVideos)({ ...input, items: preferred.items });
    if (!result.queued && preferred.changed) {
      result = await (0, import_plugins2.saveVideos)({ ...input, items: snapshot.productVideos });
    }
    return result.queued ? {
      status: "done",
      runId,
      count: result.saved.length || snapshot.productVideos.length,
      outputFiles: result.saved.map((item) => item.path),
      dataDir: result.dataDir,
      message: "\u5DF2\u5B8C\u6210"
    } : errorResult(runId, "AMAZON_DETAIL_SAVE_FAILED", "\u8BE6\u60C5\u89C6\u9891\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
  }
  if (context.capability === AMAZON_DETAIL_EXPORT_VARIATIONS_CAPABILITY) {
    if (snapshot.variations.length <= 1) return errorResult(runId, "AMAZON_DETAIL_VARIATIONS_NOT_FOUND", "\u5F53\u524D\u5546\u54C1\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u89C4\u683C\u5217\u8868");
    const result = await (0, import_plugins2.saveCSV)({ path, tables: [variationTable(snapshot)], resourceCacheMetadata: { currentAsin: asin, capturedAt: snapshot.capturedAt } });
    return result.ok && result.saved.length ? doneResult(runId, result, snapshot.variations.length) : errorResult(runId, "AMAZON_DETAIL_SAVE_FAILED", "\u89C4\u683C\u5217\u8868\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
  }
  if (context.capability === AMAZON_DETAIL_EXPORT_EDITIONS_CAPABILITY) {
    if (!snapshot.editions.length) return errorResult(runId, "AMAZON_DETAIL_EDITIONS_NOT_FOUND", "\u5F53\u524D\u5546\u54C1\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u7248\u672C\u683C\u5F0F");
    const result = await (0, import_plugins2.saveCSV)({ path, tables: [editionTable(snapshot)], resourceCacheMetadata: { currentAsin: asin, capturedAt: snapshot.capturedAt } });
    return result.ok && result.saved.length ? doneResult(runId, result, snapshot.editions.length) : errorResult(runId, "AMAZON_DETAIL_SAVE_FAILED", "\u7248\u672C\u683C\u5F0F\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
  }
  if (context.capability === AMAZON_DETAIL_EXPORT_OFFERS_CAPABILITY) {
    if (snapshot.offerCollection.sourceView !== "buybox") {
      return errorResult(runId, "AMAZON_DETAIL_CURRENT_OFFERS_NOT_AVAILABLE", "\u5F53\u524D\u9875\u9762\u6CA1\u6709\u53EF\u5355\u72EC\u5BFC\u51FA\u7684\u5F53\u524D\u62A5\u4EF7");
    }
    const rows = offerRows(snapshot);
    if (!rows.length) return errorResult(runId, "AMAZON_DETAIL_OFFERS_NOT_FOUND", "\u5F53\u524D\u9875\u9762\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u8D2D\u4E70\u65B9\u5F0F\u6216\u62A5\u4EF7");
    const result = await (0, import_plugins2.saveCSV)({ path, tables: [offersTable(snapshot)], resourceCacheMetadata: { currentAsin: asin, capturedAt: snapshot.capturedAt } });
    return result.ok && result.saved.length ? doneResult(runId, result, rows.length) : errorResult(runId, "AMAZON_DETAIL_SAVE_FAILED", "\u62A5\u4EF7\u4FE1\u606F\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
  }
  if (context.capability === AMAZON_DETAIL_LOAD_ALL_OFFERS_CAPABILITY) {
    if (context.tabId == null) return errorResult(runId, "NO_TARGET", "\u6CA1\u6709\u627E\u5230\u8981\u6574\u7406\u62A5\u4EF7\u7684 Amazon \u5546\u54C1\u9875");
    if (activeAodCollections.has(context.tabId)) {
      return errorResult(runId, "ACTION_ALREADY_RUNNING", "\u5F53\u524D Amazon \u5546\u54C1\u9875\u5DF2\u6709\u62A5\u4EF7\u6574\u7406\u4EFB\u52A1\u6B63\u5728\u8FD0\u884C");
    }
    const controller = new AbortController();
    let finish;
    const finished = new Promise((resolve) => {
      finish = resolve;
    });
    const active = { controller, finished, finish };
    activeAodCollections.set(context.tabId, active);
    try {
      (0, import_plugins2.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u6253\u5F00\u5168\u90E8\u8D2D\u4E70\u9009\u9879...", progress: 24 });
      const aod = await loadStableAodSnapshot(context, asin, snapshot, controller.signal);
      if (aod === "cancelled") return errorResult(runId, "ACTION_CANCELLED", "\u52A8\u4F5C\u5DF2\u53D6\u6D88");
      if (aod === "page_changed") {
        return errorResult(runId, "AMAZON_DETAIL_PAGE_CHANGED", "\u5F53\u524D Amazon \u9875\u9762\u5DF2\u7ECF\u5207\u6362\uFF0C\u8BF7\u56DE\u5230\u5BF9\u5E94\u5546\u54C1\u540E\u91CD\u8BD5");
      }
      if (!aod) return errorResult(runId, "AMAZON_DETAIL_OFFERS_NOT_FOUND", "\u5F53\u524D\u9875\u9762\u6CA1\u6709\u53EF\u6574\u7406\u7684\u5168\u90E8\u62A5\u4EF7");
      if (aod.pageState === "challenge") return errorResult(runId, "AMAZON_DETAIL_CHALLENGE", "\u9875\u9762\u9700\u8981\u5B8C\u6210\u9A8C\u8BC1\uFF0C\u5B8C\u6210\u540E\u53EF\u91CD\u8BD5");
      if (aod.pageState === "sign_in_required") return errorResult(runId, "AMAZON_DETAIL_SIGN_IN_REQUIRED", "\u6B64\u5185\u5BB9\u9700\u8981\u5148\u767B\u5F55 Amazon");
      snapshot = aod;
      if (!snapshot.offerCollection.offers.length) return errorResult(runId, "AMAZON_DETAIL_OFFERS_NOT_FOUND", "\u5F53\u524D\u9875\u9762\u6CA1\u6709\u53EF\u6574\u7406\u7684\u5168\u90E8\u62A5\u4EF7");
      (0, import_plugins2.updateActionStatus)({ phase: "running", message: `\u6B63\u5728\u6574\u7406 ${snapshot.offerCollection.offers.length} \u6761\u62A5\u4EF7...`, progress: 72 });
      if (controller.signal.aborted) return errorResult(runId, "ACTION_CANCELLED", "\u52A8\u4F5C\u5DF2\u53D6\u6D88");
      if (activeAodCollections.get(context.tabId) === active) activeAodCollections.delete(context.tabId);
      active.finish();
      const result = await (0, import_plugins2.saveCSV)({ path, tables: [offersTable(snapshot)], resourceCacheMetadata: { currentAsin: asin, capturedAt: snapshot.capturedAt, sourceView: "aod" } });
      return result.ok && result.saved.length ? doneResult(runId, result, snapshot.offerCollection.offers.length) : errorResult(runId, "AMAZON_DETAIL_SAVE_FAILED", "\u5168\u90E8\u62A5\u4EF7\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    } finally {
      if (activeAodCollections.get(context.tabId) === active) activeAodCollections.delete(context.tabId);
      active.finish();
    }
  }
  if (context.capability === AMAZON_DETAIL_EXPORT_REVIEWS_CAPABILITY) {
    const hasReviewData = snapshot.rating.ratingDisplay || snapshot.rating.countDisplay || snapshot.customerReviewSummary || snapshot.reviewOverviewImages.length || snapshot.visibleReviews.length;
    if (!hasReviewData) return errorResult(runId, "AMAZON_DETAIL_REVIEW_PAGE_UNAVAILABLE", "\u5F53\u524D\u5546\u54C1\u9875\u6CA1\u6709\u516C\u5F00\u663E\u793A\u7684\u8BC4\u4EF7\u6570\u636E");
    const result = await (0, import_plugins2.saveCSV)({
      path,
      tables: [reviewsTable(snapshot)],
      resourceCacheMetadata: {
        currentAsin: asin,
        capturedAt: snapshot.capturedAt,
        visibleReviewDataIsSample: true
      }
    });
    return result.ok && result.saved.length ? doneResult(runId, result, Math.max(1, snapshot.visibleReviews.length)) : errorResult(runId, "AMAZON_DETAIL_SAVE_FAILED", "\u8BC4\u4EF7\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
  }
  return errorResult(runId, "ACTION_NOT_SUPPORTED", "\u5F53\u524D Amazon \u5546\u54C1\u9875\u4E0D\u652F\u6301\u8FD9\u4E2A\u64CD\u4F5C");
};

// packages/cb/amazon/detail/viewmodel.ts
var SHOW_OFFER_RESOURCES = false;
var MAIN_IMAGE_PROMPT = [
  "\u8BF7\u9010\u5F20\u5206\u6790\u8FD9\u4E2A Amazon \u5546\u54C1\u4E3B\u56FE\u7684\u70B9\u51FB\u8F6C\u5316\u80FD\u529B\uFF0C\u5305\u62EC\uFF1A",
  "1) \u6BCF\u5F20\u4E3B\u56FE\u7684\u89C6\u89C9\u7126\u70B9\u3001\u6784\u56FE\u548C\u6587\u6848\u5185\u5BB9\uFF1B",
  "2) \u6838\u5FC3\u5356\u70B9\u662F\u5426\u6E05\u6670\u7A81\u51FA\uFF1B",
  "3) \u4EBA\u7FA4\u3001\u573A\u666F\u3001\u89C4\u683C\u3001\u4EF7\u683C\u7B49\u5173\u952E\u4FE1\u606F\u662F\u5426\u8868\u8FBE\u5145\u5206\uFF1B",
  "4) \u4E3B\u56FE\u987A\u5E8F\u662F\u5426\u80FD\u9010\u6B65\u5EFA\u7ACB\u8D2D\u4E70\u5174\u8DA3\uFF1B",
  "5) \u53EF\u4F18\u5316\u7684\u4E3B\u56FE\u987A\u5E8F\u548C\u6539\u56FE\u5EFA\u8BAE\u3002",
  "\u8BF7\u8BE6\u7EC6\u63CF\u8FF0\u3002 @\u4E3B\u56FE"
].join("");
var DETAIL_PAGE_PROMPT = [
  "\u8BF7\u9010\u5C4F\u5206\u6790\u8FD9\u4E2A Amazon \u5546\u54C1\u8BE6\u60C5\u9875\u7684\u5185\u5BB9\u7ED3\u6784\uFF0C\u5305\u62EC\uFF1A",
  "1) \u6BCF\u5F20\u56FE\u7684\u89C6\u89C9\u7126\u70B9\u548C\u6587\u6848\u5185\u5BB9\uFF1B",
  "2) \u5356\u70B9\u5448\u73B0\u987A\u5E8F\uFF1B",
  "3) \u89C6\u89C9\u98CE\u683C\u548C\u914D\u8272\uFF1B",
  "4) \u8F6C\u5316\u903B\u8F91\uFF08\u5982\u4F55\u4E00\u6B65\u6B65\u5F15\u5BFC\u8D2D\u4E70\uFF09\u3002",
  "\u8BF7\u8BE6\u7EC6\u63CF\u8FF0\u3002 @\u8BE6\u60C5\u9875\u957F\u56FE"
].join("");
var VARIATION_OFFER_PROMPT = [
  "\u8BF7\u7ED3\u5408\u8FD9\u4E2A Amazon \u5546\u54C1\u7684\u89C4\u683C\u548C\u62A5\u4EF7\u5206\u6790\uFF1A",
  "1. \u89C4\u683C\u7ED3\u6784\u548C\u5F53\u524D\u9009\u62E9\uFF1B",
  "2. \u4E0D\u540C\u8D2D\u4E70\u65B9\u5F0F\u3001\u5546\u54C1\u6210\u8272\u3001\u5356\u5BB6\u548C\u5C65\u7EA6\u65B9\u5F0F\uFF1B",
  "3. \u4EF7\u683C\u4E0E\u89C4\u683C\u8868\u8FBE\u4E2D\u5BB9\u6613\u8BA9\u7528\u6237\u56F0\u60D1\u7684\u5730\u65B9\uFF1B",
  "4. \u53EF\u7528\u4E8E\u9009\u54C1\u548C\u5546\u54C1\u9875\u4F18\u5316\u7684\u5EFA\u8BAE\u3002",
  "@\u89C4\u683C\u5217\u8868 @\u5F53\u524D\u62A5\u4EF7"
].join("\n");
var REVIEW_PROMPT = [
  "\u8BF7\u7ED3\u5408\u8FD9\u4E2A Amazon \u5546\u54C1\u7684\u8BC4\u4EF7\u6982\u89C8\u548C\u5F53\u524D\u9875\u9762\u516C\u5F00\u8BC4\u4EF7\u6570\u636E\uFF0C\u5206\u6790\u7528\u6237\u771F\u5B9E\u9700\u6C42\u548C\u8D2D\u4E70\u987E\u8651\uFF0C\u5305\u62EC\uFF1A",
  "1) \u7EFC\u5408\u8BC4\u5206\u3001\u661F\u7EA7\u5206\u5E03\u548C\u4E70\u5BB6\u8BC4\u4EF7\u6458\u8981\u53CD\u6620\u7684\u6574\u4F53\u53E3\u7891\uFF1B",
  "2) \u5F53\u524D\u9875\u8BC4\u4EF7\u4E2D\u53CD\u590D\u51FA\u73B0\u7684\u597D\u8BC4\u70B9\u3001\u5DEE\u8BC4\u70B9\u3001\u4F7F\u7528\u573A\u666F\u3001\u4EBA\u7FA4\u548C\u89C4\u683C\u504F\u597D\uFF1B",
  "3) \u7528\u6237\u8D2D\u4E70\u524D\u540E\u4ECD\u7136\u5B58\u5728\u7684\u987E\u8651\uFF1B",
  "4) \u53EF\u4EE5\u53CD\u54FA\u4E3B\u56FE\u3001\u8BE6\u60C5\u9875\u3001\u5546\u54C1\u6539\u8FDB\u548C\u5BA2\u670D\u8BDD\u672F\u7684\u4F18\u5316\u5EFA\u8BAE\u3002",
  "\u8BF7\u7ED9\u51FA\u7ED3\u6784\u5316\u7ED3\u8BBA\uFF0C\u5E76\u660E\u786E\u533A\u5206\u6574\u4F53\u6982\u89C8\u4E0E\u5F53\u524D\u9875\u8BC4\u4EF7\uFF1B\u5F53\u524D\u9875\u8BC4\u4EF7\u4E0D\u4EE3\u8868\u5168\u90E8\u8BC4\u4EF7\u3002 @\u8BC4\u4EF7"
].join("");
function stateMessage(state) {
  if (state === "continue_gate") return { title: "\u9700\u8981\u7EE7\u7EED\u8BBF\u95EE", message: "\u8BF7\u5148\u5728\u9875\u9762\u4E2D\u7EE7\u7EED\u8BBF\u95EE\u5546\u54C1\uFF0C\u518D\u91CD\u8BD5\u3002", tone: "warning" };
  if (state === "challenge") return { title: "\u9875\u9762\u9700\u8981\u9A8C\u8BC1", message: "\u8BF7\u5148\u5B8C\u6210\u9875\u9762\u9A8C\u8BC1\uFF0C\u5B8C\u6210\u540E\u518D\u91CD\u8BD5\u3002", tone: "warning" };
  if (state === "sign_in_required") return { title: "\u9700\u8981\u767B\u5F55", message: "\u6B64\u5185\u5BB9\u9700\u8981\u5148\u767B\u5F55 Amazon\u3002", tone: "warning" };
  if (state === "not_found") return { title: "\u5546\u54C1\u4E0D\u5B58\u5728", message: "\u5F53\u524D\u5546\u54C1\u9875\u9762\u4E0D\u5B58\u5728\u3002", tone: "danger" };
  if (state === "entity_mismatch") return { title: "\u5546\u54C1\u6B63\u5728\u5207\u6362", message: "\u5546\u54C1\u9875\u9762\u4ECD\u5728\u5207\u6362\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002", tone: "neutral" };
  return { title: "\u5546\u54C1\u4FE1\u606F\u672A\u5C31\u7EEA", message: "\u6682\u65F6\u672A\u83B7\u53D6\u5230\u5B8C\u6574\u5546\u54C1\u4FE1\u606F\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002", tone: "neutral" };
}
function resourceAction(input) {
  const verb = input.type === "export" ? "\u5BFC\u51FA" : input.type === "collect" ? "\u6574\u7406" : "\u4E0B\u8F7D";
  return {
    id: input.id,
    type: input.type,
    label: input.label,
    capability: input.capability,
    tooltip: input.tooltip,
    payload: { currentAsin: input.currentAsin },
    metadata: {
      ...input.cacheKind && input.cacheIdentity ? {
        cacheResourceKind: input.cacheKind,
        cacheSourceIdentity: input.cacheIdentity
      } : {},
      cacheLabel: input.cacheLabel,
      readyTooltip: input.tooltip,
      runningLabel: `${verb}\u4E2D`,
      runningMessage: `\u6B63\u5728${verb}${input.cacheLabel}...`,
      doneLabel: "\u9884\u89C8",
      doneTooltip: `${input.cacheLabel}\u5DF2\u751F\u6210\uFF0C\u70B9\u51FB\u9884\u89C8`,
      errorLabel: "\u91CD\u8BD5",
      errorTooltip: `\u70B9\u51FB\u91CD\u8BD5${input.label}${input.cacheLabel}`,
      initialProgress: 16,
      ...input.interactionNotice ? { interactionNotice: true, blockInteraction: true } : {},
      ...input.interactionNotice ? {
        cancelCapability: AMAZON_DETAIL_CANCEL_ALL_OFFERS_CAPABILITY,
        cancelActionId: "cancel-all-offers",
        silentCancelErrorCodes: "ACTION_CANCELLED",
        silentCancelMessages: "\u52A8\u4F5C\u5DF2\u53D6\u6D88"
      } : {}
    }
  };
}
function resource(id, title, type, action, referenceToken, options = {}) {
  return {
    id,
    title,
    type,
    ...referenceToken ? { referenceToken } : {},
    previewable: options.previewable ?? (type === "data-table" || type === "image-set" || type === "video-set"),
    actions: [action],
    metadata: {
      cardActionId: action.id,
      ...options.doneAction || type === "data-table" ? { doneAction: options.doneAction ?? "preview" } : {}
    }
  };
}
function countTitle(title, count) {
  return count > 0 ? `${title} x ${count}` : title;
}
function blockedResult(snapshot, browserTitle) {
  const requestedAsin = snapshot.requestedAsin || "unknown";
  const entityKey = `amazon:item:${snapshot.marketplace.host}:${requestedAsin}`;
  const status = stateMessage(snapshot.pageState);
  const viewModel = {
    schemaVersion: 1,
    site: "amazon",
    platform: "cross-border",
    module: "amazon.detail",
    pageType: "product",
    identity: {
      key: entityKey,
      stableKey: entityKey,
      displayKey: snapshot.requestedAsin,
      sourceUrl: snapshot.sourceUrl,
      sourceTitle: browserTitle,
      entityType: "product",
      entityId: snapshot.requestedAsin
    },
    scope: { entityKey, datasetKey: entityKey, cacheKey: entityKey },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "ignore",
      urlChange: "refresh",
      contentChange: "refresh"
    },
    interaction: { composerEnabled: false, composerDisabledReason: status.message },
    resources: [],
    card: {
      title: "Amazon \u5546\u54C1",
      sections: [{ kind: "status", id: "status", title: status.title, message: status.message, tone: status.tone }]
    },
    suggestions: [],
    references: [],
    message: status.message
  };
  return { data: snapshot, viewModel };
}
function welcome(snapshot) {
  const lines = ["\u5DF2\u7ECF\u5E2E\u4F60\u6574\u7406\u4E86\u8FD9\u4E2A Amazon \u5546\u54C1 \u{1F447}"];
  if (snapshot.title) lines.push(`\u5546\u54C1\uFF1A**${snapshot.title}**`);
  if (snapshot.price.current?.display) lines.push(`\u{1F4B0} \u5F53\u524D\u9875\u9762\u4EF7\u683C ${snapshot.price.current.display}`);
  if (snapshot.selectedVariation.length) {
    lines.push(`\u{1F3A8} \u5F53\u524D\u89C4\u683C ${snapshot.selectedVariation.map((item) => item.value).join(" / ")}`);
  }
  if (snapshot.rating.ratingDisplay || snapshot.rating.countDisplay) {
    lines.push(`\u2B50 ${[snapshot.rating.ratingDisplay, snapshot.rating.countDisplay].filter(Boolean).join("\uFF0C")}`);
  }
  if (snapshot.pageState === "product_unavailable") lines.push("\u5F53\u524D\u9875\u9762\u663E\u793A\u5546\u54C1\u6682\u4E0D\u53EF\u552E\u3002");
  if (snapshot.pageState === "no_featured_offer") lines.push("\u5F53\u524D\u9875\u9762\u6CA1\u6709\u63A8\u8350\u62A5\u4EF7\uFF0C\u53EF\u4EE5\u6309\u9700\u6574\u7406\u5176\u4ED6\u53EF\u89C1\u62A5\u4EF7\u3002");
  lines.push("", "\u53EF\u4EE5\u5728\u5BF9\u8BDD\u4E2D\u901A\u8FC7 **`@`** \u5F15\u7528\u9875\u9762\u8D44\u6E90\u3002\u4EF7\u683C\u3001\u5E93\u5B58\u548C\u914D\u9001\u4FE1\u606F\u4EE5\u91C7\u96C6\u65F6\u9875\u9762\u5C55\u793A\u4E3A\u51C6\u3002");
  return lines.join("\n");
}
function buildAmazonDetailResult(snapshot, browserTitle) {
  if (!snapshot.currentAsin || !snapshot.title || ![
    "product_ready",
    "product_unavailable",
    "no_featured_offer"
  ].includes(snapshot.pageState)) {
    return blockedResult(snapshot, browserTitle);
  }
  const asin = snapshot.currentAsin;
  const host = snapshot.marketplace.host;
  const entityKey = `amazon:item:${host}:${asin}`;
  const cachePrefix = `${host}:${asin}`;
  const resources = [];
  const references = [];
  const addResource = (item, reference) => {
    resources.push(item);
    if (reference) references.push(reference);
  };
  addResource(resource(
    "amazon:product-info",
    "\u5546\u54C1\u4FE1\u606F",
    "document",
    resourceAction({
      id: "download-product-info",
      type: "download",
      label: "\u4E0B\u8F7D",
      capability: AMAZON_DETAIL_DOWNLOAD_PRODUCT_INFO_CAPABILITY,
      tooltip: "\u751F\u6210\u5E76\u9884\u89C8\u5F53\u524D\u5546\u54C1\u4FE1\u606F Markdown",
      currentAsin: asin,
      cacheKind: "amazon.product-info.v2",
      cacheIdentity: `${cachePrefix}:product-info:v2`,
      cacheLabel: "\u5546\u54C1\u4FE1\u606F"
    }),
    "@\u5546\u54C1\u4FE1\u606F",
    { previewable: true, doneAction: "preview" }
  ), { token: "@\u5546\u54C1\u4FE1\u606F", label: "\u5546\u54C1\u4FE1\u606F", resourceId: "amazon:product-info" });
  if (snapshot.mainImages.length) {
    addResource(resource(
      "amazon:main-images",
      countTitle("\u4E3B\u56FE", snapshot.mainImages.length),
      "image-set",
      resourceAction({
        id: "download-main-images",
        type: "download",
        label: "\u4E0B\u8F7D",
        capability: AMAZON_DETAIL_DOWNLOAD_MAIN_IMAGES_CAPABILITY,
        tooltip: `\u4E0B\u8F7D\u5F53\u524D\u5546\u54C1\u7684 ${snapshot.mainImages.length} \u5F20\u4E3B\u56FE`,
        currentAsin: asin,
        cacheKind: "amazon.main-images",
        cacheIdentity: `${cachePrefix}:main-images`,
        cacheLabel: "\u4E3B\u56FE"
      }),
      "@\u4E3B\u56FE"
    ), { token: "@\u4E3B\u56FE", label: "\u4E3B\u56FE", resourceId: "amazon:main-images", aliases: ["@\u5546\u54C1\u4E3B\u56FE"] });
  }
  if (snapshot.aplusImages.length) {
    addResource(resource(
      "amazon:aplus-long-image",
      countTitle("\u8BE6\u60C5\u9875\u957F\u56FE", snapshot.aplusImages.length),
      "image-set",
      resourceAction({
        id: "download-aplus-long-image",
        type: "download",
        label: "\u4E0B\u8F7D",
        capability: AMAZON_DETAIL_DOWNLOAD_APLUS_LONG_IMAGE_CAPABILITY,
        tooltip: "\u6309\u9875\u9762\u987A\u5E8F\u4FDD\u5B58\u8BE6\u60C5\u9875\u957F\u56FE",
        currentAsin: asin,
        cacheKind: "amazon.aplus.vertical",
        cacheIdentity: `${cachePrefix}:aplus-vertical`,
        cacheLabel: "\u8BE6\u60C5\u9875\u957F\u56FE"
      }),
      "@\u8BE6\u60C5\u9875\u957F\u56FE"
    ), { token: "@\u8BE6\u60C5\u9875\u957F\u56FE", label: "\u8BE6\u60C5\u9875\u957F\u56FE", resourceId: "amazon:aplus-long-image", aliases: ["@\u8BE6\u60C5\u9875", "@A+\u56FE\u6587"] });
    addResource(resource(
      "amazon:aplus-images",
      countTitle("\u8BE6\u60C5\u9875\u591A\u56FE", snapshot.aplusImages.length),
      "image-set",
      resourceAction({
        id: "download-aplus-images",
        type: "download",
        label: "\u4E0B\u8F7D",
        capability: AMAZON_DETAIL_DOWNLOAD_APLUS_IMAGES_CAPABILITY,
        tooltip: "\u6309\u9875\u9762\u987A\u5E8F\u4FDD\u5B58\u5168\u90E8\u8BE6\u60C5\u9875\u56FE\u7247",
        currentAsin: asin,
        cacheKind: "amazon.aplus.images",
        cacheIdentity: `${cachePrefix}:aplus-images`,
        cacheLabel: "\u8BE6\u60C5\u9875\u591A\u56FE"
      }),
      "@\u8BE6\u60C5\u9875\u591A\u56FE"
    ), { token: "@\u8BE6\u60C5\u9875\u591A\u56FE", label: "\u8BE6\u60C5\u9875\u591A\u56FE", resourceId: "amazon:aplus-images", aliases: ["@A+\u591A\u56FE"] });
  }
  if (snapshot.brandStoryImages.length) {
    addResource(resource(
      "amazon:brand-story-images",
      "\u54C1\u724C\u6545\u4E8B",
      "image-set",
      resourceAction({
        id: "download-brand-story-images",
        type: "download",
        label: "\u4E0B\u8F7D",
        capability: AMAZON_DETAIL_DOWNLOAD_BRAND_STORY_IMAGES_CAPABILITY,
        tooltip: "\u5C06\u5F53\u524D\u9875\u9762\u7684\u54C1\u724C\u6545\u4E8B\u56FE\u6587\u5B8C\u6574\u4FDD\u5B58\u4E3A\u4E00\u5F20\u56FE\u7247",
        currentAsin: asin,
        cacheKind: "amazon.brand-story.rendered.v3",
        cacheIdentity: `${cachePrefix}:brand-story-rendered:v3`,
        cacheLabel: "\u54C1\u724C\u6545\u4E8B"
      }),
      "@\u54C1\u724C\u6545\u4E8B"
    ), { token: "@\u54C1\u724C\u6545\u4E8B", label: "\u54C1\u724C\u6545\u4E8B", resourceId: "amazon:brand-story-images" });
  }
  if (snapshot.variationImages.length) {
    addResource(resource(
      "amazon:variation-images",
      countTitle("\u89C4\u683C\u56FE", snapshot.variationImages.length),
      "image-set",
      resourceAction({
        id: "download-variation-images",
        type: "download",
        label: "\u4E0B\u8F7D",
        capability: AMAZON_DETAIL_DOWNLOAD_VARIATION_IMAGES_CAPABILITY,
        tooltip: "\u4E0B\u8F7D\u9875\u9762\u660E\u786E\u5173\u8054\u89C4\u683C\u7684\u56FE\u7247",
        currentAsin: asin,
        cacheKind: "amazon.variation-images.v2",
        cacheIdentity: `${cachePrefix}:variation-images:v2`,
        cacheLabel: "\u89C4\u683C\u56FE"
      }),
      "@\u89C4\u683C\u56FE"
    ), { token: "@\u89C4\u683C\u56FE", label: "\u89C4\u683C\u56FE", resourceId: "amazon:variation-images", aliases: ["@\u53D8\u4F53\u56FE"] });
  }
  if (snapshot.variations.length > 1) {
    addResource(resource(
      "amazon:variations",
      countTitle("\u89C4\u683C\u5217\u8868", snapshot.variations.length),
      "data-table",
      resourceAction({
        id: "export-variations",
        type: "export",
        label: "\u5BFC\u51FA",
        capability: AMAZON_DETAIL_EXPORT_VARIATIONS_CAPABILITY,
        tooltip: "\u5BFC\u51FA\u9875\u9762\u660E\u786E\u7ED9\u51FA\u7684\u6709\u6548\u89C4\u683C\u7EC4\u5408",
        currentAsin: asin,
        cacheKind: "amazon.variations.csv.v7",
        cacheIdentity: `${host}:${snapshot.parentAsin || asin}:variations:v7`,
        cacheLabel: "\u89C4\u683C\u5217\u8868"
      }),
      "@\u89C4\u683C\u5217\u8868"
    ), { token: "@\u89C4\u683C\u5217\u8868", label: "\u89C4\u683C\u5217\u8868", resourceId: "amazon:variations", aliases: ["@\u53D8\u4F53\u5217\u8868"] });
  }
  if (snapshot.editions.length) {
    addResource(resource(
      "amazon:editions",
      countTitle("\u7248\u672C\u683C\u5F0F", snapshot.editions.length),
      "data-table",
      resourceAction({
        id: "export-editions",
        type: "export",
        label: "\u5BFC\u51FA",
        capability: AMAZON_DETAIL_EXPORT_EDITIONS_CAPABILITY,
        tooltip: "\u5BFC\u51FA\u56FE\u4E66\u3001\u7535\u5B50\u4E66\u6216\u6709\u58F0\u5185\u5BB9\u7684\u7248\u672C\u683C\u5F0F",
        currentAsin: asin,
        cacheKind: "amazon.editions.csv",
        cacheIdentity: `${cachePrefix}:editions`,
        cacheLabel: "\u7248\u672C\u683C\u5F0F"
      }),
      "@\u7248\u672C\u683C\u5F0F"
    ), { token: "@\u7248\u672C\u683C\u5F0F", label: "\u7248\u672C\u683C\u5F0F", resourceId: "amazon:editions" });
  }
  if (SHOW_OFFER_RESOURCES && snapshot.offerCollection.sourceView === "buybox" && (snapshot.offerCollection.offers.length || snapshot.purchaseOptions.length)) {
    addResource(resource(
      "amazon:current-offers",
      countTitle("\u5F53\u524D\u62A5\u4EF7", snapshot.offerCollection.offers.length),
      "data-table",
      resourceAction({
        id: "export-offers",
        type: "export",
        label: "\u5BFC\u51FA",
        capability: AMAZON_DETAIL_EXPORT_OFFERS_CAPABILITY,
        tooltip: "\u5BFC\u51FA\u5F53\u524D\u9875\u9762\u5C55\u793A\u7684\u8D2D\u4E70\u65B9\u5F0F\u548C\u62A5\u4EF7",
        currentAsin: asin,
        cacheLabel: "\u5F53\u524D\u62A5\u4EF7"
      }),
      "@\u5F53\u524D\u62A5\u4EF7"
    ), { token: "@\u5F53\u524D\u62A5\u4EF7", label: "\u5F53\u524D\u62A5\u4EF7", resourceId: "amazon:current-offers", aliases: ["@\u62A5\u4EF7"] });
  }
  if (SHOW_OFFER_RESOURCES && (snapshot.hasAodLink || snapshot.offerCollection.sourceView === "aod")) {
    addResource(resource(
      "amazon:all-offers",
      snapshot.offerCollection.sourceView === "aod" ? countTitle("\u5168\u90E8\u53EF\u89C1\u62A5\u4EF7", snapshot.offerCollection.offers.length) : "\u5168\u90E8\u53EF\u89C1\u62A5\u4EF7",
      "data-table",
      resourceAction({
        id: "load-all-offers",
        type: "collect",
        label: "\u6574\u7406",
        capability: AMAZON_DETAIL_LOAD_ALL_OFFERS_CAPABILITY,
        tooltip: "\u6253\u5F00\u5168\u90E8\u8D2D\u4E70\u9009\u9879\u5E76\u6574\u7406\u5F53\u524D\u4F1A\u8BDD\u53EF\u89C1\u62A5\u4EF7",
        currentAsin: asin,
        cacheLabel: "\u5168\u90E8\u53EF\u89C1\u62A5\u4EF7",
        interactionNotice: true
      }),
      "@\u5168\u90E8\u62A5\u4EF7"
    ), { token: "@\u5168\u90E8\u62A5\u4EF7", label: "\u5168\u90E8\u53EF\u89C1\u62A5\u4EF7", resourceId: "amazon:all-offers" });
  }
  if (snapshot.rating.ratingDisplay || snapshot.rating.countDisplay || snapshot.customerReviewSummary || snapshot.reviewOverviewImages.length || snapshot.visibleReviews.length) {
    addResource(resource(
      "amazon:reviews",
      countTitle("\u8BC4\u4EF7", snapshot.visibleReviews.length),
      "data-table",
      resourceAction({
        id: "export-reviews",
        type: "export",
        label: "\u5BFC\u51FA",
        capability: AMAZON_DETAIL_EXPORT_REVIEWS_CAPABILITY,
        tooltip: "\u5BFC\u51FA\u8BC4\u4EF7\u6982\u89C8\u548C\u5F53\u524D\u9875\u9762\u516C\u5F00\u663E\u793A\u7684\u8BC4\u4EF7\u6570\u636E",
        currentAsin: asin,
        cacheKind: "amazon.reviews.csv.v3",
        cacheIdentity: `${cachePrefix}:reviews:v3`,
        cacheLabel: "\u8BC4\u4EF7"
      }),
      "@\u8BC4\u4EF7"
    ), { token: "@\u8BC4\u4EF7", label: "\u8BC4\u4EF7", resourceId: "amazon:reviews", aliases: ["@\u8BC4\u4EF7\u6982\u89C8", "@\u8BC4\u4EF7\u6837\u672C"] });
  }
  const suggestions = [];
  if (snapshot.visibleReviews.length) {
    suggestions.push({
      id: "amazon-detail-reviews",
      label: "\u5206\u6790\u8BC4\u4EF7",
      prompt: REVIEW_PROMPT,
      requiredResources: [{ resourceId: "amazon:reviews" }]
    });
  }
  if (snapshot.aplusImages.length) suggestions.push({
    id: "amazon-detail-aplus",
    label: "\u5206\u6790\u8BE6\u60C5\u9875\u957F\u56FE",
    prompt: DETAIL_PAGE_PROMPT,
    requiredResources: [{ resourceId: "amazon:aplus-long-image", actionId: "download-aplus-long-image" }]
  });
  if (snapshot.mainImages.length) suggestions.push({
    id: "amazon-detail-main-images",
    label: "\u5206\u6790\u4E3B\u56FE",
    prompt: MAIN_IMAGE_PROMPT,
    requiredResources: [{ resourceId: "amazon:main-images" }]
  });
  if (SHOW_OFFER_RESOURCES && snapshot.variations.length > 1 && snapshot.offerCollection.sourceView === "buybox" && (snapshot.offerCollection.offers.length || snapshot.purchaseOptions.length)) {
    suggestions.push({
      id: "amazon-detail-variations-offers",
      label: "\u5206\u6790\u89C4\u683C\u548C\u62A5\u4EF7",
      prompt: VARIATION_OFFER_PROMPT,
      requiredResources: [
        { resourceId: "amazon:variations" },
        { resourceId: "amazon:current-offers" }
      ]
    });
  }
  const category = snapshot.categoryPath.join(" > ");
  const meta = [
    { id: "asin", label: "ASIN", value: asin, copyable: true },
    ...snapshot.parentAsin ? [{ id: "parent-asin", label: "\u7236 ASIN", value: snapshot.parentAsin, copyable: true }] : [],
    ...category ? [{ id: "category", label: "\u7C7B\u76EE", value: category, copyable: true }] : []
  ];
  const statusSections = [];
  if (snapshot.pageState === "product_unavailable") statusSections.push({
    kind: "status",
    id: "availability",
    title: "\u5F53\u524D\u72B6\u6001",
    message: "\u5F53\u524D\u9875\u9762\u663E\u793A\u5546\u54C1\u6682\u4E0D\u53EF\u552E\u3002",
    tone: "warning"
  });
  if (snapshot.pageState === "no_featured_offer") statusSections.push({
    kind: "status",
    id: "featured-offer",
    title: "\u5F53\u524D\u62A5\u4EF7",
    message: "\u5F53\u524D\u9875\u9762\u6CA1\u6709\u63A8\u8350\u62A5\u4EF7\u3002",
    tone: "neutral"
  });
  const viewModel = {
    schemaVersion: 1,
    site: "amazon",
    platform: "cross-border",
    module: "amazon.detail",
    metaInfo: { goodsId: asin },
    pageType: "product",
    identity: {
      key: entityKey,
      stableKey: entityKey,
      displayKey: asin,
      sourceUrl: snapshot.sourceUrl,
      sourceTitle: browserTitle,
      entityType: "product",
      entityId: asin
    },
    scope: {
      entityKey,
      datasetKey: `amazon:detail:${host}:${asin}`,
      cacheKey: `amazon:detail:${host}:${asin}`
    },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "ignore",
      urlChange: "refresh",
      contentChange: "refresh"
    },
    resources,
    card: {
      title: "\u5546\u54C1\u4FE1\u606F",
      info: {
        goods: {
          name: snapshot.title,
          ...snapshot.mainImages[0] ? { image: { url: snapshot.mainImages[0].url, alt: snapshot.title } } : {},
          meta
        }
      },
      sections: [
        { kind: "resources", id: "resources", title: "\u8D44\u6E90/\u6570\u636E", resourceIds: resources.map((item) => item.id) },
        ...statusSections
      ]
    },
    suggestions,
    references,
    message: welcome(snapshot),
    ...snapshot.warnings.length ? { diagnostics: { warnings: snapshot.warnings } } : {}
  };
  return { data: snapshot, viewModel };
}

// packages/cb/amazon/detail/index.ts
var AMAZON_DETAIL_READY_OBSERVATION_ID = "amazon-detail-ready";
var AMAZON_DETAIL_READY_OBSERVATION = {
  id: AMAZON_DETAIL_READY_OBSERVATION_ID,
  mode: "poll",
  intervalMs: 1e3,
  runImmediately: true
};
function isBlockedState(snapshot) {
  return [
    "continue_gate",
    "challenge",
    "sign_in_required",
    "not_found"
  ].includes(snapshot.pageState);
}
function sameReadyProduct(before, after, liveUrl2) {
  return isAmazonProductReady(before) && isAmazonProductReady(after) && before.currentAsin === after.currentAsin && before.title === after.title && before.sourceUrl === liveUrl2 && after.sourceUrl === liveUrl2;
}
async function liveUrl(context) {
  try {
    return String(await context.eval("location.href"));
  } catch {
    return "";
  }
}
async function readAmazonSnapshot(context) {
  const first = normalizeAmazonDetailProbe(
    await context.eval(AMAZON_DETAIL_PROBE_JS).catch(() => null),
    context.url
  );
  if (isBlockedState(first)) return first;
  if (!isAmazonProductReady(first)) return null;
  await context.sleep(150);
  const currentUrl = await liveUrl(context);
  if (!currentUrl || currentUrl !== context.url) return null;
  const second = normalizeAmazonDetailProbe(
    await context.eval(AMAZON_DETAIL_PROBE_JS).catch(() => null),
    currentUrl
  );
  return sameReadyProduct(first, second, currentUrl) ? second : null;
}
async function extractAmazonDetailResult(context) {
  const snapshot = await readAmazonSnapshot(context);
  if (!snapshot) return null;
  return buildAmazonDetailResult(snapshot, context.title);
}
var amazonDetailPage = {
  id: "builtin:amazon-detail",
  actions: {
    [AMAZON_DETAIL_DOWNLOAD_PRODUCT_INFO_CAPABILITY]: runAmazonDetailAction,
    [AMAZON_DETAIL_DOWNLOAD_MAIN_IMAGES_CAPABILITY]: runAmazonDetailAction,
    [AMAZON_DETAIL_DOWNLOAD_PRODUCT_VIDEOS_CAPABILITY]: runAmazonDetailAction,
    [AMAZON_DETAIL_DOWNLOAD_APLUS_LONG_IMAGE_CAPABILITY]: runAmazonDetailAction,
    [AMAZON_DETAIL_DOWNLOAD_APLUS_IMAGES_CAPABILITY]: runAmazonDetailAction,
    [AMAZON_DETAIL_DOWNLOAD_BRAND_STORY_IMAGES_CAPABILITY]: runAmazonDetailAction,
    [AMAZON_DETAIL_DOWNLOAD_VARIATION_IMAGES_CAPABILITY]: runAmazonDetailAction,
    [AMAZON_DETAIL_EXPORT_VARIATIONS_CAPABILITY]: runAmazonDetailAction,
    [AMAZON_DETAIL_EXPORT_EDITIONS_CAPABILITY]: runAmazonDetailAction,
    [AMAZON_DETAIL_EXPORT_OFFERS_CAPABILITY]: runAmazonDetailAction,
    [AMAZON_DETAIL_LOAD_ALL_OFFERS_CAPABILITY]: runAmazonDetailAction,
    [AMAZON_DETAIL_CANCEL_ALL_OFFERS_CAPABILITY]: runAmazonDetailAction,
    [AMAZON_DETAIL_EXPORT_REVIEWS_CAPABILITY]: runAmazonDetailAction
  },
  match: matchAmazonDetail,
  observations: () => [AMAZON_DETAIL_READY_OBSERVATION],
  async extract(context) {
    return extractAmazonDetailResult(context);
  },
  async observe(context) {
    if (context.event.mode !== "poll" || context.observation.id !== AMAZON_DETAIL_READY_OBSERVATION_ID) return null;
    return extractAmazonDetailResult(context);
  }
};

// packages/cb/amazon/manifest.ts
var amazonPlatformManifest = {
  schemaVersion: 1,
  packageId: "amazon",
  displayName: "Amazon",
  version: "0.0.6",
  applicationRuntime: "application.cjs",
  clientVersion: {
    stable: "3.0.32",
    preview: "3.0.31"
  },
  platform: "cross-border",
  sites: ["amazon"],
  pages: [
    {
      id: "builtin:amazon-detail",
      path: "detail",
      type: "product",
      docs: "docs/cb/amazon/product-detail.md"
    },
    {
      id: "builtin:amazon-search",
      path: "search",
      type: "search",
      docs: "docs/cb/amazon/search-results.md"
    },
    {
      id: "builtin:amazon-store",
      path: "store",
      type: "shop",
      docs: "docs/cb/amazon/store-page.md"
    }
  ]
};

// packages/cb/amazon/search/match.ts
var AMAZON_SEARCH_HOSTS = /* @__PURE__ */ new Set(["amazon.com", "www.amazon.com"]);
function isAmazonSearchUrl(value) {
  try {
    const url = new URL(value);
    return AMAZON_SEARCH_HOSTS.has(url.hostname.toLowerCase()) && (url.pathname === "/s" || url.pathname === "/s/") && Boolean(url.searchParams.get("k")?.trim());
  } catch {
    return false;
  }
}
function amazonSearchUrlState(value) {
  try {
    const url = new URL(value);
    const params = url.searchParams;
    return JSON.stringify({
      host: url.hostname.toLowerCase(),
      keyword: params.get("k")?.replace(/\s+/gu, " ").trim().toLocaleLowerCase() ?? "",
      exact: params.has("dc"),
      sort: params.get("s") || "relevanceblender",
      rh: params.get("rh") || "",
      index: params.get("i") || "",
      node: params.get("node") || "",
      lowPrice: params.get("low-price") || "",
      highPrice: params.get("high-price") || "",
      page: Math.max(1, Math.floor(Number(params.get("page"))) || 1)
    });
  } catch {
    return "";
  }
}
function matchAmazonSearch(context) {
  return isAmazonSearchUrl(context.url);
}

// packages/cb/amazon/store/match.ts
var AMAZON_STORE_HOSTS = /* @__PURE__ */ new Set(["amazon.com", "www.amazon.com"]);
var STORE_PAGE_PATTERN = /^\/stores\/page\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:\/(.+?))?\/?$/iu;
function amazonStorePageIdFromUrl(value) {
  try {
    const url = new URL(value);
    if (!AMAZON_STORE_HOSTS.has(url.hostname.toLowerCase())) return "";
    return url.pathname.match(STORE_PAGE_PATTERN)?.[1]?.toUpperCase() || "";
  } catch {
    return "";
  }
}
function amazonStoreUrlState(value) {
  try {
    const url = new URL(value);
    const match = url.pathname.match(STORE_PAGE_PATTERN);
    if (!match || !AMAZON_STORE_HOSTS.has(url.hostname.toLowerCase())) return "";
    return JSON.stringify({
      host: url.hostname.toLowerCase(),
      pageId: match[1]?.toUpperCase() || "",
      pagePath: (match[2] || "").toLocaleLowerCase()
    });
  } catch {
    return "";
  }
}
function isAmazonStoreUrl(value) {
  return Boolean(amazonStoreUrlState(value));
}
function matchAmazonStore(context) {
  return isAmazonStoreUrl(context.url);
}

// packages/cb/amazon/navigation.ts
function aodState(value) {
  try {
    const url = new URL(value);
    return url.searchParams.get("aod") === "1" || url.pathname.startsWith("/gp/offer-listing/");
  } catch {
    return false;
  }
}
function pageHost(value) {
  try {
    return new URL(value).hostname.toLowerCase();
  } catch {
    return "";
  }
}
function resolveAmazonSidePanelNavigation(previousUrl, url) {
  if (isAmazonStoreUrl(url)) {
    if (!isAmazonStoreUrl(previousUrl)) return { openable: true, action: "reload" };
    return amazonStoreUrlState(previousUrl) === amazonStoreUrlState(url) ? { openable: true, action: "keep" } : { openable: true, action: "update" };
  }
  if (isAmazonSearchUrl(url)) {
    if (!isAmazonSearchUrl(previousUrl)) return { openable: true, action: "reload" };
    return amazonSearchUrlState(previousUrl) === amazonSearchUrlState(url) ? { openable: true, action: "keep" } : { openable: true, action: "update" };
  }
  if (!isAmazonDetailUrl(url)) return { openable: false };
  if (!isAmazonDetailUrl(previousUrl)) return { openable: true, action: "reload" };
  const previousAsin = amazonDetailAsinFromUrl(previousUrl);
  const asin = amazonDetailAsinFromUrl(url);
  if (!previousAsin || !asin || previousAsin !== asin || pageHost(previousUrl) !== pageHost(url)) {
    return { openable: true, action: "reload" };
  }
  if (aodState(previousUrl) !== aodState(url)) {
    return { openable: true, action: "update" };
  }
  return { openable: true, action: "keep" };
}

// packages/cb/amazon/search/action-handler.ts
var import_plugins3 = require("@dabi/plugins");

// packages/cb/amazon/search/actions.ts
var AMAZON_SEARCH_EXPORT_PRODUCTS_CAPABILITY = "amazon.search.exportProducts";
var AMAZON_SEARCH_DOWNLOAD_MAIN_IMAGES_CAPABILITY = "amazon.search.downloadMainImages";
var AMAZON_SEARCH_CANCEL_CAPABILITY = "amazon.search.cancel";
var AMAZON_SEARCH_CANCEL_ACTION_ID = "cancel-search-collection";

// packages/cb/amazon/search/collection.ts
var collections = /* @__PURE__ */ new Map();
function collectionKey(tabId, scopeKey) {
  return `${tabId ?? "page"}|${scopeKey}`;
}
function uniqueAppearances(items) {
  const result = /* @__PURE__ */ new Map();
  for (const item of items) {
    const key = `${item.page}|${item.cardSequence}|${item.placement}|${item.organicRank ?? ""}`;
    if (!result.has(key)) result.set(key, item);
  }
  return Array.from(result.values()).sort((a, b) => a.page - b.page || a.cardSequence - b.cardSequence || a.placement.localeCompare(b.placement));
}
function uniqueColors(items) {
  const result = /* @__PURE__ */ new Map();
  for (const item of items) {
    const key = `${item.label.toLocaleLowerCase()}|${item.asin ?? ""}`;
    if (!result.has(key)) result.set(key, item);
  }
  return Array.from(result.values());
}
function uniqueParameters(items) {
  const result = /* @__PURE__ */ new Map();
  for (const item of items) {
    const key = `${item.label.toLocaleLowerCase()}|${item.value.toLocaleLowerCase()}`;
    if (!result.has(key)) result.set(key, item);
  }
  return Array.from(result.values());
}
function mergeItem(existing, incoming) {
  return {
    ...incoming,
    ...Object.fromEntries(Object.entries(existing).filter(([, value]) => value !== void 0 && value !== "")),
    mainImage: existing.mainImage || incoming.mainImage,
    badges: Array.from(/* @__PURE__ */ new Set([...existing.badges, ...incoming.badges])),
    colors: uniqueColors([...existing.colors, ...incoming.colors]),
    parameters: uniqueParameters([...existing.parameters, ...incoming.parameters]),
    appearances: uniqueAppearances([...existing.appearances, ...incoming.appearances])
  };
}
function flattenPages(pages) {
  const result = /* @__PURE__ */ new Map();
  for (const page of [...pages].sort((a, b) => a.currentPage - b.currentPage)) {
    for (const item of [...page.items].sort((a, b) => (a.appearances[0]?.cardSequence ?? 0) - (b.appearances[0]?.cardSequence ?? 0))) {
      const existing = result.get(item.asin);
      result.set(item.asin, existing ? mergeItem(existing, item) : item);
    }
  }
  return Array.from(result.values()).sort((a, b) => {
    const left = a.appearances[0];
    const right = b.appearances[0];
    return (left?.page ?? 0) - (right?.page ?? 0) || (left?.cardSequence ?? 0) - (right?.cardSequence ?? 0);
  });
}
function mergeAmazonSearchSnapshots(previous, incoming) {
  if (!previous || previous.scopeKey !== incoming.scopeKey || incoming.pageState !== "ready") return incoming;
  const pageMap = new Map(previous.pages.map((page) => [page.currentPage, page]));
  for (const page of incoming.pages) pageMap.set(page.currentPage, page);
  const pages = Array.from(pageMap.values()).sort((a, b) => a.currentPage - b.currentPage);
  const keepCorrection = incoming.correctionMode === "none" && previous.correctionMode === "auto_corrected" && previous.effectiveKeyword === incoming.effectiveKeyword;
  return {
    ...incoming,
    requestedKeyword: keepCorrection ? previous.requestedKeyword : incoming.requestedKeyword,
    correctionMode: keepCorrection ? previous.correctionMode : incoming.correctionMode,
    exactSearchUrl: incoming.exactSearchUrl || previous.exactSearchUrl,
    selectedFilters: incoming.selectedFilters.length ? incoming.selectedFilters : previous.selectedFilters,
    collectedPages: pages.map((page) => page.currentPage),
    items: flattenPages(pages),
    pages
  };
}
function rememberAmazonSearchSnapshot(tabId, incoming) {
  if (incoming.pageState !== "ready" || incoming.resultMode !== "primary") return incoming;
  const key = collectionKey(tabId, incoming.scopeKey);
  const merged = mergeAmazonSearchSnapshots(collections.get(key) ?? null, incoming);
  collections.set(key, merged);
  if (collections.size > 100) {
    const oldest = collections.keys().next().value;
    if (oldest) collections.delete(oldest);
  }
  return merged;
}
function readAmazonSearchCollection(tabId, scopeKey) {
  return collections.get(collectionKey(tabId, scopeKey)) ?? null;
}
function selectAmazonSearchPages(snapshot, maxPage) {
  const pages = snapshot.pages.filter((page) => page.currentPage <= maxPage).sort((a, b) => a.currentPage - b.currentPage);
  if (!pages.length) return { ...snapshot, collectedPages: [], items: [], pages: [] };
  const latest = pages[pages.length - 1];
  return {
    ...snapshot,
    sourceUrl: latest.sourceUrl,
    currentPage: latest.currentPage,
    resultMode: latest.resultMode,
    rangeStart: latest.rangeStart,
    rangeEnd: latest.rangeEnd,
    reportedTotalText: latest.reportedTotalText,
    reportedTotal: latest.reportedTotal,
    reportedTotalApproximate: latest.reportedTotalApproximate,
    organicCount: latest.organicCount,
    sponsoredCount: latest.sponsoredCount,
    collectedPages: pages.map((page) => page.currentPage),
    items: flattenPages(pages),
    pages
  };
}

// packages/cb/amazon/search/normalize.ts
function record3(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function records2(value, max = 500) {
  return Array.isArray(value) ? value.slice(0, max).map(record3).filter((item) => item !== null) : [];
}
function cleanString3(value, max = 4096) {
  return value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
}
function cleanStrings2(value, maxItems = 100, maxText = 4096) {
  if (!Array.isArray(value)) return [];
  const result = [];
  for (const item of value.slice(0, maxItems)) {
    const text = cleanString3(item, maxText);
    if (text && !result.includes(text)) result.push(text);
  }
  return result;
}
function positiveInteger(value, fallback = 0) {
  const number = Math.floor(Number(value));
  return Number.isFinite(number) && number > 0 ? number : fallback;
}
function cleanAsin2(value) {
  const normalized = cleanString3(value, 32).toUpperCase();
  return /^[A-Z0-9]{10}$/u.test(normalized) ? normalized : "";
}
function normalizeSearchText(value) {
  return value.replace(/\s+/gu, " ").trim().toLocaleLowerCase();
}
function normalizeHost(value) {
  try {
    const host = new URL(value).hostname.toLowerCase();
    return host === "amazon.com" || host === "www.amazon.com" ? host : "www.amazon.com";
  } catch {
    return "www.amazon.com";
  }
}
function normalizeMediaUrl2(value) {
  const raw = cleanString3(value, 16384);
  if (!raw || raw.startsWith("data:") || raw.startsWith("blob:")) return void 0;
  try {
    const url = new URL(raw.startsWith("//") ? `https:${raw}` : raw);
    const host = url.hostname.toLowerCase();
    const allowed = host === "m.media-amazon.com" || host.endsWith(".media-amazon.com") || host.endsWith(".ssl-images-amazon.com") || host === "images.amazon.com";
    if (!allowed || url.protocol !== "https:" && url.protocol !== "http:") return void 0;
    url.protocol = "https:";
    return url.href;
  } catch {
    return void 0;
  }
}
function compactNumber(value, locale) {
  const text = cleanString3(value, 128);
  if (!text) return void 0;
  const multiplier = /\bK\b|K\+/iu.test(text) ? 1e3 : /\bM\b|M\+/iu.test(text) ? 1e6 : 1;
  const number = parseAmazonDisplayNumber(text, locale);
  return number == null ? void 0 : Math.round(number * multiplier);
}
function normalizeColors(value) {
  const result = /* @__PURE__ */ new Map();
  for (const item of records2(value, 50)) {
    const label = cleanString3(item.label, 128);
    if (!label) continue;
    const asin = cleanAsin2(item.asin);
    const key = `${label.toLocaleLowerCase()}|${asin}`;
    if (!result.has(key)) result.set(key, { label, ...asin ? { asin } : {} });
  }
  return Array.from(result.values());
}
function normalizeParameters(value) {
  const result = /* @__PURE__ */ new Map();
  for (const item of records2(value, 50)) {
    const label = cleanString3(item.label, 128);
    const parameterValue = cleanString3(item.value, 512).replace(/^[:：]\s*/u, "");
    if (!label || !parameterValue || label === parameterValue || /^[-–—]+$/u.test(parameterValue)) continue;
    const key = `${label.toLocaleLowerCase()}|${parameterValue.toLocaleLowerCase()}`;
    if (!result.has(key)) result.set(key, { label, value: parameterValue });
  }
  return Array.from(result.values());
}
function normalizeItem(value, input) {
  const item = record3(value);
  if (!item) return null;
  const asin = cleanAsin2(item.asin);
  const title = cleanString3(item.title, 1024);
  if (!asin || !title) return null;
  const cardSequence = positiveInteger(item.cardSequence);
  if (!cardSequence) return null;
  const placement = item.sponsored === true ? "sponsored" : "organic";
  const organicRank = placement === "organic" ? positiveInteger(item.organicRank) : 0;
  const appearance = {
    page: input.page,
    cardSequence,
    placement,
    ...organicRank ? { organicRank } : {}
  };
  const ratingText = cleanString3(item.ratingText, 128);
  const ratingCountText = cleanString3(item.ratingCountText, 128);
  const boughtText = cleanString3(item.boughtText, 256);
  const couponText = cleanString3(item.couponText, 256);
  const otherOffersCountText = cleanString3(item.otherOffersCountText, 128);
  const currentPrice = normalizeAmazonMoney(item.currentPriceText, input.locale);
  const listPrice = normalizeAmazonMoney(item.listPriceText, input.locale);
  const unitPrice = normalizeAmazonMoney(item.unitPriceText, input.locale);
  const couponPrice = normalizeAmazonMoney(item.couponPriceText, input.locale);
  const otherOffersPrice = normalizeAmazonMoney(item.otherOffersPriceText, input.locale);
  const mainImage = normalizeMediaUrl2(item.mainImage);
  const rating = parseAmazonDisplayNumber(ratingText, input.locale);
  const ratingCount = compactNumber(ratingCountText, input.locale);
  const boughtLowerBound = compactNumber(boughtText, input.locale);
  const otherOffersCount = compactNumber(otherOffersCountText, input.locale);
  return {
    asin,
    title,
    canonicalUrl: `https://${input.host}/dp/${asin}`,
    ...mainImage ? { mainImage } : {},
    ...currentPrice ? { currentPrice } : {},
    ...listPrice ? { listPrice } : {},
    ...unitPrice ? { unitPrice } : {},
    ...couponText ? { couponText } : {},
    ...couponPrice ? { couponPrice } : {},
    ...rating == null ? {} : { rating },
    ...ratingText ? { ratingText } : {},
    ...ratingCount == null ? {} : { ratingCount },
    ...ratingCountText ? { ratingCountText } : {},
    ...boughtText ? { boughtText } : {},
    ...boughtLowerBound == null ? {} : { boughtLowerBound },
    ...cleanString3(item.stockText, 256) ? { stockText: cleanString3(item.stockText, 256) } : {},
    ...cleanString3(item.deliveryPrimaryText, 512) ? { deliveryPrimaryText: cleanString3(item.deliveryPrimaryText, 512) } : {},
    ...cleanString3(item.deliverySecondaryText, 512) ? { deliverySecondaryText: cleanString3(item.deliverySecondaryText, 512) } : {},
    ...cleanString3(item.actionText, 128) ? { actionText: cleanString3(item.actionText, 128) } : {},
    ...otherOffersPrice ? { otherOffersPrice } : {},
    ...otherOffersCount == null ? {} : { otherOffersCount },
    ...otherOffersCountText ? { otherOffersCountText } : {},
    ...cleanString3(item.optionSummary, 256) ? { optionSummary: cleanString3(item.optionSummary, 256) } : {},
    badges: cleanStrings2(item.badges, 30, 256).filter((badge) => !/^Sponsored$/iu.test(badge)),
    colors: normalizeColors(item.colors),
    parameters: normalizeParameters(item.parameters),
    appearances: [appearance]
  };
}
function normalizePageState(value) {
  return [
    "ready",
    "continue_gate",
    "challenge",
    "sign_in_required",
    "loading",
    "extract_failed"
  ].includes(String(value)) ? value : "extract_failed";
}
function normalizeResultMode(value) {
  return ["primary", "more_results", "empty"].includes(String(value)) ? value : "empty";
}
function normalizeCorrectionMode(value, exactSearch) {
  if (exactSearch) return "exact";
  return value === "auto_corrected" ? "auto_corrected" : "none";
}
function normalizePagination(value) {
  return records2(value, 100).map((item) => {
    const page = positiveInteger(item.page);
    const href = cleanString3(item.href, 16384);
    return {
      ...page ? { page } : {},
      ...href ? { href } : {},
      current: item.current === true,
      next: item.next === true,
      previous: item.previous === true
    };
  });
}
function amazonSearchScopeKey(input) {
  return JSON.stringify({
    host: input.host.toLowerCase(),
    keyword: normalizeSearchText(input.effectiveKeyword),
    exactSearch: input.exactSearch,
    sort: input.sortValue || "relevanceblender",
    filter: input.filterKey || "{}"
  });
}
function normalizeAmazonSearchProbe(value, fallbackUrl, capturedAt = (/* @__PURE__ */ new Date()).toISOString()) {
  const probe = record3(value) ?? {};
  const sourceUrl = cleanString3(probe.href, 16384) || fallbackUrl;
  const host = normalizeHost(sourceUrl);
  const documentLanguage = cleanString3(probe.documentLanguage, 64);
  const locale = documentLanguage || "en-US";
  let pageState = normalizePageState(probe.pageState);
  const resultMode = normalizeResultMode(probe.resultMode);
  const requestedKeyword = cleanString3(probe.requestedKeyword, 512);
  const effectiveKeyword = cleanString3(probe.effectiveKeyword, 512) || requestedKeyword;
  const exactSearch = probe.exactSearch === true;
  const correctionMode = normalizeCorrectionMode(probe.correctionMode, exactSearch);
  const sortValue = cleanString3(probe.sortValue, 128) || "relevanceblender";
  const sortLabel = cleanString3(probe.sortLabel, 128) || "Featured";
  const filterKey = cleanString3(probe.filterKey, 4096) || "{}";
  const selectedFilters = cleanStrings2(probe.selectedFilters, 100, 256);
  const currentPage = positiveInteger(probe.currentPage, 1);
  const normalizedItems = records2(probe.cards, 250).map((item) => normalizeItem(item, { host, locale, page: currentPage })).filter((item) => item !== null);
  const items = resultMode === "primary" ? normalizedItems : [];
  const organicCount = items.filter((item) => item.appearances[0]?.placement === "organic").length;
  const sponsoredCount = items.filter((item) => item.appearances[0]?.placement === "sponsored").length;
  const warnings = [];
  if (pageState === "ready" && resultMode === "primary" && items.length === 0) {
    pageState = "extract_failed";
    warnings.push("primary_results_without_cards");
  }
  const rangeStart = positiveInteger(probe.rangeStart);
  const rangeEnd = positiveInteger(probe.rangeEnd);
  const reportedTotal = positiveInteger(probe.reportedTotal);
  const pagination = normalizePagination(probe.pagination);
  const page = {
    sourceUrl,
    currentPage,
    resultMode,
    ...rangeStart ? { rangeStart } : {},
    ...rangeEnd ? { rangeEnd } : {},
    ...cleanString3(probe.reportedTotalText, 128) ? { reportedTotalText: cleanString3(probe.reportedTotalText, 128) } : {},
    ...reportedTotal ? { reportedTotal } : {},
    reportedTotalApproximate: probe.reportedTotalApproximate === true,
    organicCount,
    sponsoredCount,
    pagination,
    items,
    capturedAt
  };
  const scopeKey = amazonSearchScopeKey({ host, effectiveKeyword, exactSearch, sortValue, filterKey });
  return {
    source: "amazon-page",
    sourceUrl,
    host,
    ...documentLanguage ? { documentLanguage } : {},
    pageState,
    resultMode,
    requestedKeyword,
    effectiveKeyword,
    correctionMode,
    exactSearch,
    ...cleanString3(probe.exactSearchUrl, 16384) ? { exactSearchUrl: cleanString3(probe.exactSearchUrl, 16384) } : {},
    sortValue,
    sortLabel,
    filterKey,
    selectedFilters,
    scopeKey,
    currentPage,
    collectedPages: pageState === "ready" ? [currentPage] : [],
    ...rangeStart ? { rangeStart } : {},
    ...rangeEnd ? { rangeEnd } : {},
    ...page.reportedTotalText ? { reportedTotalText: page.reportedTotalText } : {},
    ...reportedTotal ? { reportedTotal } : {},
    reportedTotalApproximate: page.reportedTotalApproximate,
    organicCount: page.organicCount,
    sponsoredCount: page.sponsoredCount,
    items,
    pages: pageState === "ready" ? [page] : [],
    capturedAt,
    warnings
  };
}
function amazonSearchTextIdentity(value) {
  return normalizeSearchText(value);
}

// packages/cb/amazon/search/probe.ts
function probeAmazonSearchInPage() {
  const clean = (value, max = 4096) => value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
  const visibleText = (node, max = 4096) => {
    if (!node) return "";
    let rendered = "";
    if (typeof node.cloneNode === "function") {
      const clone = node.cloneNode(true);
      clone.querySelectorAll('script,style,template,noscript,[hidden],[aria-hidden="true"],.aok-hidden').forEach((item) => item.remove());
      rendered = clone.innerText || clone.textContent || "";
    } else {
      rendered = node.innerText || node.textContent || "";
      for (const excluded of Array.from(node.querySelectorAll(
        'script,style,template,noscript,[hidden],[aria-hidden="true"],.aok-hidden'
      ))) {
        const noise = excluded.innerText || excluded.textContent || "";
        if (noise) rendered = rendered.split(noise).join(" ");
      }
    }
    const value = clean(rendered, max);
    if (/\b(?:function\s*\(|var\s+\w+\s*=|JSON\.parse\(|P\.when\()/.test(value)) return "";
    return value;
  };
  const unique = (values) => Array.from(new Set(values.filter(Boolean)));
  const attr = (node, name, max = 8192) => clean(node?.getAttribute(name), max);
  const asin = (value) => {
    const normalized = clean(value, 32).toUpperCase();
    return /^[A-Z0-9]{10}$/u.test(normalized) ? normalized : "";
  };
  const asinFromUrl = (value) => {
    try {
      const url2 = new URL(clean(value, 8192), location.href);
      const direct = url2.pathname.match(/\/dp\/([A-Z0-9]{10})(?:\/|$)/iu)?.[1];
      if (direct) return asin(direct);
      const redirect = url2.searchParams.get("url") || "";
      return asin(decodeURIComponent(redirect).match(/\/dp\/([A-Z0-9]{10})(?:\/|$|\?)/iu)?.[1]);
    } catch {
      return "";
    }
  };
  const highestSrcset = (node) => {
    if (!node) return "";
    const entries = attr(node, "srcset", 32768).split(",").map((entry) => {
      const match = entry.trim().match(/^(\S+)\s+([\d.]+)x$/u);
      return match ? { url: match[1] || "", density: Number(match[2]) || 0 } : null;
    }).filter((entry) => Boolean(entry?.url));
    entries.sort((a, b) => b.density - a.density);
    return entries[0]?.url || attr(node, "src", 8192);
  };
  const firstCurrencyText = (value) => clean(
    value.match(/(?:US|S|A|C)?[$£€¥]\s*[\d,.]+/u)?.[0],
    128
  );
  const smallestMatchingNode = (root, selector, pattern) => Array.from(root.querySelectorAll(selector)).map((node) => ({ node, text: visibleText(node, 512) })).filter((entry) => pattern.test(entry.text)).sort((a, b) => a.text.length - b.text.length)[0]?.node || null;
  const url = new URL(location.href);
  const bodyText = visibleText(document.body, 12e3);
  const challenge = Boolean(document.querySelector(
    'form[action*="validateCaptcha"], input[name="cvf_captcha_input"], #captchacharacters'
  )) || /Robot Check|Enter the characters you see below/iu.test(`${document.title} ${bodyText}`);
  const signIn = /\/ap\/(?:signin|register)/iu.test(location.pathname) || Boolean(document.querySelector('form[name="signIn"], #ap_email, #authportal-main-section'));
  const continueGate = !challenge && /Click the button below to continue shopping/iu.test(bodyText);
  const requestedKeyword = clean(url.searchParams.get("k"), 512);
  const effectiveKeyword = clean(
    document.querySelector("#twotabsearchtextbox")?.value || requestedKeyword,
    512
  );
  const exactSearch = url.searchParams.has("dc");
  const exactLink = Array.from(document.querySelectorAll("a[href]")).find((node) => /^Search instead for\b/iu.test(visibleText(node, 512)));
  const correctionMode = exactSearch ? "exact" : exactLink && requestedKeyword.localeCompare(effectiveKeyword, void 0, { sensitivity: "accent" }) !== 0 ? "auto_corrected" : "none";
  const sort = document.querySelector("#s-result-sort-select");
  const sortValue = clean(sort?.value || url.searchParams.get("s") || "relevanceblender", 128);
  const sortLabel = clean(sort?.selectedOptions?.[0]?.textContent || "Featured", 128);
  const stableFilter = {
    rh: url.searchParams.get("rh") || "",
    index: url.searchParams.get("i") || "",
    node: url.searchParams.get("node") || "",
    lowPrice: url.searchParams.get("low-price") || "",
    highPrice: url.searchParams.get("high-price") || ""
  };
  const filterKey = JSON.stringify(stableFilter);
  const selectedFilters = unique(Array.from(document.querySelectorAll(
    '#s-refinements a[aria-current="true"], #s-refinements input:checked'
  )).map((node) => {
    const label = clean(node.getAttribute("aria-label"), 512).replace(/^Remove\s+/iu, "").replace(/\s+filter to expand results$/iu, "");
    return label || visibleText(node.closest("li") || node, 512);
  })).slice(0, 100);
  const headingText = Array.from(document.querySelectorAll("h1,h2")).map((node) => visibleText(node, 2048)).find((value) => /^\d[\d,]*\s*-\s*\d[\d,]*\s+of\s+/iu.test(value)) || "";
  const headingMatch = headingText.match(
    /^(\d[\d,]*)\s*-\s*(\d[\d,]*)\s+of\s+(over\s+)?([\d,]+)\s+results?\s+for\s+["“](.+?)["”]/iu
  );
  const rangeStart = headingMatch ? Number((headingMatch[1] || "").replace(/,/gu, "")) : null;
  const rangeEnd = headingMatch ? Number((headingMatch[2] || "").replace(/,/gu, "")) : null;
  const reportedTotal = headingMatch ? Number((headingMatch[4] || "").replace(/,/gu, "")) : null;
  const reportedTotalText = headingMatch ? `${headingMatch[3] ? "over " : ""}${headingMatch[4] || ""}` : "";
  const searchResultsRoot = document.querySelector('[data-component-type="s-search-results"]');
  const resultList = searchResultsRoot?.querySelector(".s-main-slot.s-search-results") || searchResultsRoot;
  const resultHeadings = Array.from(resultList?.querySelectorAll("h1,h2,h3") || []);
  const primaryHeading = resultHeadings.find((node) => /^Results$/iu.test(visibleText(node, 128))) || null;
  const moreHeading = resultHeadings.find((node) => /^More results$/iu.test(visibleText(node, 128))) || null;
  const resultChildren = Array.from(resultList?.children || []);
  const directChildFor = (node) => node && resultList ? resultChildren.find((child) => child === node || child.contains(node)) || null : null;
  const primarySectionChild = directChildFor(primaryHeading);
  const moreSectionChild = directChildFor(moreHeading);
  const legacyMoreResults = visibleText(
    document.querySelector('[data-component-type="s-messaging-widget-results-header"]'),
    512
  ) === "More results";
  const moreResults = Boolean(moreHeading) || !primaryHeading && legacyMoreResults;
  const rangeBackedPrimary = Boolean(headingMatch);
  const resultStartChild = primarySectionChild || (rangeBackedPrimary ? moreSectionChild : null);
  const resultStart = resultStartChild ? resultChildren.indexOf(resultStartChild) + 1 : 0;
  const cardNodes = moreResults && !primaryHeading && !rangeBackedPrimary ? [] : resultChildren.slice(resultStart).flatMap((node) => {
    if (node.matches('[data-component-type="s-search-result"][data-asin]')) return [node];
    return Array.from(node.querySelectorAll('[data-component-type="s-search-result"][data-asin]'));
  }).slice(0, 250);
  let organicOffset = 0;
  const cards = cardNodes.map((card, index) => {
    const cardAsin = asin(card.getAttribute("data-asin"));
    const sponsored = Boolean(card.querySelector(
      '.puis-sponsored-label-text, [aria-label^="View Sponsored information"], h2[aria-label^="Sponsored Ad -"]'
    ));
    const titleCandidates = Array.from(card.querySelectorAll("h2")).map((node) => {
      const aria = attr(node, "aria-label", 1024).replace(/^Sponsored Ad\s*-\s*/iu, "");
      return clean(aria || visibleText(node, 1024), 1024);
    }).filter(Boolean).sort((a, b) => b.length - a.length);
    const title = titleCandidates[0] || clean(attr(card.querySelector("img.s-image"), "alt", 1024).replace(/^Sponsored Ad\s*-\s*/iu, ""), 1024);
    const titleNode = Array.from(card.querySelectorAll("h2")).sort((a, b) => visibleText(b, 1024).length - visibleText(a, 1024).length)[0] || null;
    const productHref = attr(titleNode?.closest("a[href]") || card.querySelector(`a[href*="/dp/${cardAsin}"]`), "href");
    const priceRoot = card.querySelector(".puis-price-instructions-style") || card;
    const currentPriceText = visibleText(
      priceRoot.querySelector(".a-price:not(.a-text-price) .a-offscreen"),
      128
    );
    const secondaryPrices = Array.from(priceRoot.querySelectorAll(".a-price.a-text-price"));
    const listPriceNode = secondaryPrices.find((node) => /\bList(?: Price)?\s*:/iu.test(
      visibleText(node.parentElement, 512)
    )) || null;
    const unitPriceNode = secondaryPrices.find((node) => /\/[a-z][a-z -]{0,30}\)?$/iu.test(
      visibleText(node.parentElement, 512)
    )) || null;
    const couponNode = card.querySelector(".s-coupon-unclipped") || smallestMatchingNode(card, "span,div", /\bwith coupon\b/iu);
    const couponText = visibleText(couponNode, 256);
    const couponPriceText = firstCurrencyText(couponText.match(/You pay\s+(.+)/iu)?.[1] || "");
    const ratingText = visibleText(card.querySelector(".a-icon-alt"), 128);
    const ratingLink = Array.from(card.querySelectorAll("a[aria-label]")).find((node) => /\bratings?$/iu.test(attr(node, "aria-label", 128))) || null;
    const ratingCountText = attr(ratingLink, "aria-label", 128) || visibleText(card.querySelector('a[href*="#customerReviews"]'), 128);
    const boughtNode = smallestMatchingNode(card, "span,div", /bought in past month/iu);
    const stockNode = smallestMatchingNode(card, "span,div", /left in stock|temporarily out of stock/iu);
    const otherOffersNode = smallestMatchingNode(card, "div,span", /More Buying Choices/iu);
    const otherOffersText = visibleText(otherOffersNode, 512);
    const optionNode = card.querySelector(".s-variation-options-link");
    const optionSummary = clean(attr(optionNode, "aria-label", 256).replace(/^Options:\s*/iu, ""), 256) || visibleText(optionNode, 256);
    const actionText = Array.from(card.querySelectorAll('.a-button-text,button,input[type="submit"]')).map((node) => clean(node.value || visibleText(node, 128), 128)).find((value) => /^(?:Add to cart|See options|Choose options|Buy now)$/iu.test(value)) || "";
    const badges = unique(Array.from(card.querySelectorAll(
      ".a-badge-text,.a-badge-label,.a-color-deal,.s-label-popover-default"
    )).map((node) => visibleText(node, 256))).slice(0, 30);
    const colors = Array.from(card.querySelectorAll(".s-color-swatch-container a[aria-label][href]")).slice(0, 30).map((node) => ({
      label: attr(node, "aria-label", 128),
      asin: asinFromUrl(attr(node, "href")) || void 0
    })).filter((item) => item.label);
    const parameterPairs = Array.from(card.querySelectorAll(
      '[data-cy="product-details-recipe"] .s-product-specs-view > .puisg-col, .s-product-specs-view > .puisg-col, .s-product-specs-view > .a-column, [class*="product-specs-view"] > .a-column'
    )).map((node) => {
      const rows = Array.from(node.children).map((child) => visibleText(child, 256)).filter(Boolean);
      if (rows.length >= 2) return { label: rows[0] || "", value: rows.slice(1).join(" ") };
      const values = Array.from(node.querySelectorAll("span,div")).filter((child) => !child.querySelector("span,div")).map((child) => visibleText(child, 256)).filter((value) => Boolean(value) && !/^[:：]$/u.test(value));
      return { label: values[0] || "", value: values.slice(1).join(" ") };
    }).filter((item) => item.label && item.value && item.label !== item.value);
    const parameters = Array.from(new Map(parameterPairs.map((item) => [
      `${item.label.toLocaleLowerCase()}|${item.value.toLocaleLowerCase()}`,
      item
    ])).values()).slice(0, 30);
    const organicRank = sponsored || rangeStart == null ? null : rangeStart + organicOffset++;
    return {
      asin: cardAsin,
      title,
      productHref,
      mainImage: highestSrcset(card.querySelector("img.s-image")),
      sponsored,
      cardSequence: index + 1,
      organicRank,
      currentPriceText,
      listPriceText: visibleText(listPriceNode?.querySelector(".a-offscreen") || listPriceNode, 128),
      unitPriceText: visibleText(unitPriceNode?.querySelector(".a-offscreen") || unitPriceNode, 128),
      couponText,
      couponPriceText,
      ratingText,
      ratingCountText,
      boughtText: visibleText(boughtNode, 256),
      stockText: visibleText(stockNode, 256),
      deliveryPrimaryText: visibleText(card.querySelector(".udm-primary-delivery-message"), 512),
      deliverySecondaryText: visibleText(card.querySelector(".udm-secondary-delivery-message"), 512),
      actionText,
      otherOffersPriceText: firstCurrencyText(otherOffersText),
      otherOffersCountText: clean(otherOffersText.match(/\(([^)]*offers?[^)]*)\)/iu)?.[1], 128),
      optionSummary,
      badges,
      colors,
      parameters
    };
  });
  const resultMode = primaryHeading || rangeBackedPrimary ? "primary" : moreResults ? "more_results" : cards.length ? "primary" : "empty";
  const pagination = Array.from(document.querySelectorAll(".s-pagination-container .s-pagination-item")).slice(0, 100).map((node) => {
    const text = visibleText(node, 128);
    const href = attr(node, "href");
    let page = /^\d+$/u.test(text) ? Number(text) : void 0;
    if (!page && href) {
      try {
        page = Math.max(1, Math.floor(Number(new URL(href, location.href).searchParams.get("page"))) || 1);
      } catch {
        page = void 0;
      }
    }
    return {
      ...page ? { page } : {},
      ...href ? { href } : {},
      current: node.getAttribute("aria-current") === "page",
      next: /^Next$/iu.test(text),
      previous: /^Previous$/iu.test(text)
    };
  });
  const selectedPage = pagination.find((item) => item.current)?.page;
  const currentPage = selectedPage || Math.max(1, Math.floor(Number(url.searchParams.get("page"))) || 1);
  let pageState = "loading";
  if (challenge) pageState = "challenge";
  else if (signIn) pageState = "sign_in_required";
  else if (continueGate) pageState = "continue_gate";
  else if (searchResultsRoot && rangeBackedPrimary && cards.length === 0) pageState = "loading";
  else if (searchResultsRoot) pageState = "ready";
  else if (document.readyState === "complete") pageState = "extract_failed";
  return {
    href: location.href,
    documentLanguage: clean(document.documentElement.lang, 64),
    pageState,
    resultMode,
    requestedKeyword,
    effectiveKeyword,
    correctionMode,
    exactSearch,
    exactSearchUrl: exactLink ? new URL(attr(exactLink, "href"), location.href).href : void 0,
    sortValue,
    sortLabel,
    filterKey,
    selectedFilters,
    currentPage,
    rangeStart,
    rangeEnd,
    reportedTotalText,
    reportedTotal: Number.isFinite(reportedTotal) ? reportedTotal : null,
    reportedTotalApproximate: Boolean(headingMatch?.[3]),
    organicCount: cards.filter((item) => !item.sponsored).length,
    sponsoredCount: cards.filter((item) => item.sponsored).length,
    cards,
    pagination
  };
}
var AMAZON_SEARCH_PROBE_JS = `(${probeAmazonSearchInPage.toString()})()`;

// packages/cb/amazon/search/action-handler.ts
var AMAZON_SEARCH_PAGE_STABLE_TIMEOUT_MS = 3e4;
var AMAZON_SEARCH_NAVIGATION_TIMEOUT_MS = 3e4;
var AMAZON_SEARCH_CLICK_TIMEOUT_MS = 15e3;
var AMAZON_SEARCH_NON_PRIMARY_STABLE_MS = 2e3;
var AMAZON_SEARCH_PAGINATION_MARKER = "data-dabi-amazon-search-page";
var ACTION_LIFECYCLE_ERROR_CODES = /* @__PURE__ */ new Set([
  "ACTION_TARGET_DESTROYED",
  "ACTION_REQUESTER_DESTROYED",
  "ACTION_TARGET_MISMATCH",
  "ACTION_CANCELLED"
]);
var activeCollections = /* @__PURE__ */ new Map();
function record4(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function cleanString4(value, max = 4096) {
  return value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
}
function rethrowActionLifecycleError(error) {
  const errorCode = cleanString4(record4(error)?.errorCode, 64);
  if (ACTION_LIFECYCLE_ERROR_CODES.has(errorCode)) throw error;
}
function positiveInteger2(value, fallback, max = 500) {
  const number = Math.floor(Number(value));
  return Number.isFinite(number) && number > 0 ? Math.min(number, max) : fallback;
}
function optionsFromPayload(value) {
  const payload = record4(value);
  if (!payload) return null;
  const effectiveKeyword = cleanString4(payload.effectiveKeyword, 512);
  const sortValue = cleanString4(payload.sortValue, 128) || "relevanceblender";
  const filterKey = cleanString4(payload.filterKey, 4096) || "{}";
  if (!effectiveKeyword) return null;
  const gridValue = record4(payload.grid);
  const grid = gridValue ? {
    columns: positiveInteger2(gridValue.columns, 8, 20),
    cellSize: positiveInteger2(gridValue.cellSize, 400, 1e3)
  } : void 0;
  return {
    effectiveKeyword,
    exactSearch: payload.exactSearch === true,
    sortValue,
    filterKey,
    maxPages: positiveInteger2(payload.maxPages, 4, 20),
    productLimit: payload.productLimit == null ? null : positiveInteger2(payload.productLimit, 40, 500),
    mainImageLimit: payload.mainImageLimit == null ? null : positiveInteger2(payload.mainImageLimit, 40, 500),
    mainImageMode: payload.mainImageMode === "grid" ? "grid" : "files",
    ...grid ? { grid } : {}
  };
}
function pad2(value) {
  return String(value).padStart(2, "0");
}
function workspaceDate2(date = /* @__PURE__ */ new Date()) {
  return `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}`;
}
function safeSegment(value, fallback) {
  const normalized = value.replace(/[\\/:*?"<>|\u0000-\u001f]/gu, " ").replace(/\s+/gu, " ").replace(/^\.+|\.+$/gu, "").trim().slice(0, 100);
  return normalized || fallback;
}
function mediaReferer2(sourceUrl) {
  try {
    const url = new URL(sourceUrl);
    if (url.protocol !== "https:" && url.protocol !== "http:") return void 0;
    return `${url.origin}/`;
  } catch {
    return void 0;
  }
}
function outputRoot(snapshot) {
  const keyword = safeSegment(snapshot.effectiveKeyword, "Amazon\u641C\u7D22");
  const sort = safeSegment(snapshot.sortLabel, "Featured");
  const exact = snapshot.exactSearch ? "-\u7CBE\u786E\u641C\u7D22" : "";
  return ["Amazon", "\u641C\u7D22", `${keyword}${exact}-${sort}`, workspaceDate2()].join("/");
}
function scopeMatches(snapshot, options) {
  return amazonSearchTextIdentity(snapshot.effectiveKeyword) === amazonSearchTextIdentity(options.effectiveKeyword) && snapshot.exactSearch === options.exactSearch && snapshot.sortValue === options.sortValue && snapshot.filterKey === options.filterKey;
}
function pause2(milliseconds, signal) {
  if (signal.aborted) return Promise.resolve(false);
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve(true);
    }, milliseconds);
    const onAbort = () => {
      clearTimeout(timer);
      resolve(false);
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}
async function readLiveSnapshot(fallbackUrl) {
  const raw = await (0, import_plugins3.evalPage)(AMAZON_SEARCH_PROBE_JS);
  return normalizeAmazonSearchProbe(raw, fallbackUrl);
}
async function tryReadLiveSnapshot(fallbackUrl) {
  try {
    return await readLiveSnapshot(fallbackUrl);
  } catch (error) {
    rethrowActionLifecycleError(error);
    return null;
  }
}
function pageSignature(snapshot) {
  const page = snapshot.pages.find((item) => item.currentPage === snapshot.currentPage);
  const organicAsins = page?.items.filter((item) => item.appearances.some((appearance) => appearance.page === snapshot.currentPage && appearance.placement === "organic")).slice(0, 12).map((item) => item.asin).join(",") || "";
  return `${snapshot.currentPage}|${organicAsins}`;
}
async function markPaginationTarget(targetPage, markerToken, navigationHref) {
  let raw;
  try {
    raw = await import_plugins3.browser.eval(`(() => {
    const targetPage = ${targetPage};
    const markerAttr = ${JSON.stringify(AMAZON_SEARCH_PAGINATION_MARKER)};
    const markerToken = ${JSON.stringify(markerToken)};
    const navigationHref = ${JSON.stringify(navigationHref)};
    const root = document.querySelector('.s-pagination-container');
    if (!root) return { status: targetPage > 1 ? 'end' : 'missing' };
    root.querySelectorAll('[' + markerAttr + ']').forEach((node) => {
      node.removeAttribute(markerAttr);
    });
    const nodes = Array.from(root.querySelectorAll('.s-pagination-item'));
    const clean = (value) => String(value || '').replace(/\\s+/g, ' ').trim();
    const pageFor = (node) => {
      if (!node) return 0;
      const text = clean(node.textContent);
      if (/^\\d+$/.test(text)) return Number(text);
      const href = node.getAttribute('href');
      if (!href) return 0;
      try {
        const value = new URL(href, location.href).searchParams.get('page');
        return Math.max(1, Math.floor(Number(value)) || 1);
      } catch { return 0; }
    };
    const current = nodes.find((node) => node.getAttribute('aria-current') === 'page');
    if (pageFor(current) === targetPage) return { status: 'current' };
    let target = nodes.find((node) => pageFor(node) === targetPage && node.hasAttribute('href'));
    if (!target) {
      target = nodes.find((node) => /^Next$/i.test(clean(node.textContent))
        && pageFor(node) === targetPage && node.hasAttribute('href'));
    }
    if (target) {
      target.setAttribute(markerAttr, markerToken);
      // Amazon \u67D0\u4E9B\u641C\u7D22\u9875\u7684\u201C\u7B2C 1 \u9875\u201D\u94FE\u63A5\u53EA\u4FDD\u7559 k\uFF0C\u4F1A\u4E22\u6389\u5F53\u524D\u5206\u7C7B\u3001\u6392\u5E8F\u548C\u7B5B\u9009\u3002
      // \u70B9\u51FB\u524D\u6539\u6210\u7531\u5F53\u524D\u641C\u7D22\u8303\u56F4\u91CD\u5EFA\u7684\u5730\u5740\uFF0C\u907F\u514D\u56DE\u5230\u7B2C 1 \u9875\u65F6\u6084\u6084\u6362\u4E86\u8303\u56F4\u3002
      target.setAttribute('href', navigationHref);
      return {
        status: 'ready',
        href: navigationHref,
      };
    }
    const hasNext = nodes.some((node) => /^Next$/i.test(clean(node.textContent)) && node.hasAttribute('href'));
    return { status: hasNext ? 'missing' : 'end' };
  })()`);
  } catch (error) {
    rethrowActionLifecycleError(error);
    return { status: "missing" };
  }
  const result = record4(raw);
  const status = cleanString4(result?.status, 32);
  const href = cleanString4(result?.href, 8192);
  return {
    status: status === "current" || status === "ready" || status === "end" ? status : "missing",
    ...href ? { href } : {}
  };
}
function scopedPaginationHref(sourceUrl, targetPage, options) {
  try {
    const url = new URL(sourceUrl);
    const host = url.hostname.toLowerCase().replace(/^www\./u, "");
    if (url.protocol !== "https:" || host !== "amazon.com" || url.pathname !== "/s") return "";
    url.searchParams.set("page", String(targetPage));
    url.searchParams.set("ref", `sr_pg_${targetPage}`);
    if (options.sortValue && options.sortValue !== "relevanceblender") {
      url.searchParams.set("s", options.sortValue);
    } else {
      url.searchParams.delete("s");
    }
    const filter = record4(JSON.parse(options.filterKey));
    const stableParams = [
      ["rh", "rh"],
      ["index", "i"],
      ["node", "node"],
      ["lowPrice", "low-price"],
      ["highPrice", "high-price"]
    ];
    for (const [filterKey, parameter] of stableParams) {
      const value = cleanString4(filter?.[filterKey], 4096);
      if (value) url.searchParams.set(parameter, value);
      else url.searchParams.delete(parameter);
    }
    return url.href;
  } catch {
    return "";
  }
}
function safePaginationHref(value, sourceUrl) {
  if (!value) return "";
  try {
    const target = new URL(value);
    const source = new URL(sourceUrl);
    const targetHost = target.hostname.toLowerCase().replace(/^www\./u, "");
    const sourceHost = source.hostname.toLowerCase().replace(/^www\./u, "");
    return target.protocol === "https:" && targetHost === "amazon.com" && targetHost === sourceHost && target.pathname === "/s" ? target.href : "";
  } catch {
    return "";
  }
}
async function navigateToPage(input) {
  const markerToken = `p${input.targetPage}-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  const navigationHref = scopedPaginationHref(input.scopeUrl, input.targetPage, input.options);
  if (!navigationHref) return null;
  const marker = await markPaginationTarget(input.targetPage, markerToken, navigationHref);
  if (marker.status === "end") return "end";
  if (marker.status === "missing") return null;
  if (marker.status === "ready") {
    if (input.signal.aborted) return "cancelled";
    const navigation = import_plugins3.browser.waitForNavigation({ timeoutMs: AMAZON_SEARCH_NAVIGATION_TIMEOUT_MS });
    void navigation.catch(() => void 0);
    if (!await pause2(120, input.signal)) return "cancelled";
    try {
      await import_plugins3.browser.click(
        { selector: `[${AMAZON_SEARCH_PAGINATION_MARKER}="${markerToken}"]` },
        { timeoutMs: AMAZON_SEARCH_CLICK_TIMEOUT_MS, humanize: false, scrollIntoView: true }
      );
    } catch (error) {
      rethrowActionLifecycleError(error);
    }
    const clickObservationDeadline = Date.now() + 2400;
    let clickedSnapshot = null;
    while (Date.now() < clickObservationDeadline) {
      if (!await pause2(300, input.signal)) return "cancelled";
      clickedSnapshot = await tryReadLiveSnapshot(input.context.url);
      if (clickedSnapshot?.currentPage === input.targetPage && scopeMatches(clickedSnapshot, input.options)) break;
    }
    if (clickedSnapshot?.currentPage !== input.targetPage || !scopeMatches(clickedSnapshot, input.options)) {
      const href = safePaginationHref(marker.href, input.scopeUrl);
      if (!href) return null;
      try {
        await import_plugins3.browser.eval(`location.assign(${JSON.stringify(href)})`);
      } catch {
      }
    }
  }
  const deadline = Date.now() + AMAZON_SEARCH_PAGE_STABLE_TIMEOUT_MS;
  let wrongScopeSince = 0;
  let nonPrimarySince = 0;
  let nonPrimarySignature = "";
  while (Date.now() < deadline) {
    if (!await pause2(300, input.signal)) return "cancelled";
    const snapshot = await tryReadLiveSnapshot(input.context.url);
    if (!snapshot) continue;
    if (snapshot.pageState === "challenge" || snapshot.pageState === "sign_in_required" || snapshot.pageState === "continue_gate") return snapshot;
    if (snapshot.pageState !== "ready" || snapshot.currentPage !== input.targetPage) continue;
    if (!scopeMatches(snapshot, input.options)) {
      if (!wrongScopeSince) wrongScopeSince = Date.now();
      if (Date.now() - wrongScopeSince > 1e3) return "scope_changed";
      continue;
    }
    if (snapshot.resultMode !== "primary") {
      const signature2 = [
        snapshot.currentPage,
        snapshot.resultMode,
        snapshot.rangeStart ?? "",
        snapshot.rangeEnd ?? "",
        snapshot.reportedTotal ?? ""
      ].join("|");
      if (signature2 !== nonPrimarySignature) {
        nonPrimarySignature = signature2;
        nonPrimarySince = Date.now();
        continue;
      }
      if (Date.now() - nonPrimarySince < AMAZON_SEARCH_NON_PRIMARY_STABLE_MS) continue;
      if (!await pause2(300, input.signal)) return "cancelled";
      const stable2 = await tryReadLiveSnapshot(snapshot.sourceUrl);
      if (stable2?.pageState === "ready" && stable2.currentPage === input.targetPage && stable2.resultMode === snapshot.resultMode && scopeMatches(stable2, input.options)) return stable2;
      continue;
    }
    nonPrimarySince = 0;
    nonPrimarySignature = "";
    const signature = pageSignature(snapshot);
    if (!signature || signature.endsWith("|")) continue;
    if (!await pause2(260, input.signal)) return "cancelled";
    const stable = await tryReadLiveSnapshot(snapshot.sourceUrl);
    if (stable?.pageState === "ready" && stable.currentPage === input.targetPage && scopeMatches(stable, input.options) && pageSignature(stable) === signature) return stable;
  }
  return null;
}
function errorResult2(runId, errorCode, message) {
  return { status: "error", runId, errorCode, message };
}
function doneResult2(runId, result, count, message = "\u5DF2\u5B8C\u6210") {
  return {
    status: "done",
    runId,
    count,
    collectedCount: count,
    outputFiles: result.saved.map((item) => item.path),
    fileIds: result.saved.map((item) => item.fileId).filter((item) => Boolean(item)),
    dataDir: result.dataDir,
    message
  };
}
function placementLabel(item) {
  const organic = item.appearances.some((appearance) => appearance.placement === "organic");
  const sponsored = item.appearances.some((appearance) => appearance.placement === "sponsored");
  if (organic && sponsored) return "\u81EA\u7136\u4F4D\u548C\u63A8\u5E7F\u4F4D\u5747\u51FA\u73B0";
  return sponsored ? "\u63A8\u5E7F\u4F4D" : "\u81EA\u7136\u4F4D";
}
function firstAppearance(item) {
  return [...item.appearances].sort((a, b) => a.page - b.page || a.cardSequence - b.cardSequence)[0];
}
function firstOrganicRank(item) {
  return [...item.appearances].filter((appearance) => appearance.organicRank != null).sort((a, b) => (a.organicRank ?? 0) - (b.organicRank ?? 0))[0]?.organicRank ?? null;
}
function amazonSearchProductsTable(snapshot, items = snapshot.items) {
  const filename = `${safeSegment(snapshot.effectiveKeyword, "Amazon\u641C\u7D22")}_${safeSegment(snapshot.sortLabel, "Featured")}`;
  const columns = [
    { key: "sequence", header: "\u5E8F\u53F7", format: "integer" },
    { key: "asin", header: "ASIN", format: "text" },
    { key: "title", header: "\u5546\u54C1\u6807\u9898", format: "text" },
    { key: "currentPrice", header: "\u5F53\u524D\u4EF7", format: "number", decimals: 2 },
    { key: "currency", header: "\u5E01\u79CD", format: "text" },
    { key: "listPrice", header: "\u5212\u7EBF\u4EF7", format: "number", decimals: 2 },
    { key: "unitPrice", header: "\u5355\u4F4D\u4EF7", format: "text" },
    { key: "couponPrice", header: "\u4F18\u60E0\u540E\u4EF7", format: "number", decimals: 2 },
    { key: "couponText", header: "\u4F18\u60E0\u4FE1\u606F", format: "text" },
    { key: "rating", header: "\u8BC4\u5206", format: "number", decimals: 1 },
    { key: "ratingCount", header: "\u8BC4\u4EF7\u6570", format: "integer" },
    { key: "ratingCountText", header: "\u8BC4\u4EF7\u6570\u539F\u6587", format: "text" },
    { key: "boughtText", header: "\u8FD1\u4E00\u4E2A\u6708\u8D2D\u4E70\u91CF", format: "text" },
    { key: "boughtLowerBound", header: "\u8FD1\u4E00\u4E2A\u6708\u8D2D\u4E70\u91CF\u4E0B\u9650", format: "integer" },
    { key: "stockText", header: "\u5E93\u5B58\u63D0\u793A", format: "text" },
    { key: "delivery", header: "\u914D\u9001\u4FE1\u606F", format: "text" },
    { key: "optionSummary", header: "\u53EF\u9009\u89C4\u683C", format: "text" },
    { key: "colors", header: "\u53EF\u9009\u989C\u8272", format: "text" },
    { key: "parameters", header: "\u53C2\u6570", format: "text" },
    { key: "placement", header: "\u5C55\u793A\u7C7B\u578B", format: "text" },
    { key: "organicRank", header: "\u81EA\u7136\u6392\u540D", format: "integer" },
    { key: "page", header: "\u9875\u7801", format: "integer" },
    { key: "mainImage", header: "\u5546\u54C1\u4E3B\u56FE", format: "text" },
    { key: "canonicalUrl", header: "\u5546\u54C1\u94FE\u63A5", format: "text" },
    { key: "effectiveKeyword", header: "\u641C\u7D22\u8BCD", format: "text" },
    { key: "correctionMode", header: "\u641C\u7D22\u8BCD\u72B6\u6001", format: "text" },
    { key: "sortLabel", header: "\u6392\u5E8F\u65B9\u5F0F", format: "text" },
    { key: "selectedFilters", header: "\u5F53\u524D\u7B5B\u9009", format: "text" }
  ];
  const correctionLabel = snapshot.correctionMode === "auto_corrected" ? "\u5DF2\u81EA\u52A8\u7EA0\u8BCD" : snapshot.exactSearch ? "\u7CBE\u786E\u641C\u7D22" : "\u666E\u901A\u641C\u7D22";
  return {
    fileName: filename,
    columns,
    rows: items.map((item, index) => {
      const first = firstAppearance(item);
      return {
        sequence: index + 1,
        asin: item.asin,
        title: item.title,
        currentPrice: item.currentPrice?.amount ?? null,
        currency: item.currentPrice?.currency ?? "",
        listPrice: item.listPrice?.amount ?? null,
        unitPrice: item.unitPrice?.display ?? "",
        couponPrice: item.couponPrice?.amount ?? null,
        couponText: item.couponText ?? "",
        rating: item.rating ?? null,
        ratingCount: item.ratingCount ?? null,
        ratingCountText: item.ratingCountText ?? "",
        boughtText: item.boughtText ?? "",
        boughtLowerBound: item.boughtLowerBound ?? null,
        stockText: item.stockText ?? "",
        delivery: [item.deliveryPrimaryText, item.deliverySecondaryText].filter(Boolean).join(" | "),
        optionSummary: item.optionSummary ?? "",
        colors: item.colors.map((color) => `${color.label}${color.asin ? ` (${color.asin})` : ""}`).join(" | "),
        parameters: item.parameters.map((parameter) => `${parameter.label}: ${parameter.value}`).join("\uFF1B"),
        placement: placementLabel(item),
        organicRank: firstOrganicRank(item),
        page: first?.page ?? null,
        mainImage: item.mainImage ?? "",
        canonicalUrl: item.canonicalUrl,
        effectiveKeyword: snapshot.effectiveKeyword,
        correctionMode: correctionLabel,
        sortLabel: snapshot.sortLabel,
        selectedFilters: snapshot.selectedFilters.join(" | ")
      };
    })
  };
}
async function collectPages(input) {
  let live = input.initial;
  let merged = rememberAmazonSearchSnapshot(input.context.tabId, live);
  for (let targetPage = 1; targetPage <= input.options.maxPages; targetPage += 1) {
    if (input.signal.aborted) return "cancelled";
    const cached = readAmazonSearchCollection(input.context.tabId, merged.scopeKey);
    if (cached?.pages.some((page) => page.currentPage === targetPage)) {
      merged = cached;
      continue;
    }
    (0, import_plugins3.updateActionStatus)({
      phase: "running",
      progress: Math.max(8, Math.round((targetPage - 1) / input.options.maxPages * 72)),
      message: `\u6B63\u5728\u8BFB\u53D6\u7B2C ${targetPage}/${input.options.maxPages} \u9875\u5546\u54C1`
    });
    const navigated = await navigateToPage({
      context: input.context,
      targetPage,
      scopeUrl: input.initial.sourceUrl,
      options: input.options,
      signal: input.signal
    });
    if (navigated === "cancelled") return "cancelled";
    if (navigated === "scope_changed") return "scope_changed";
    if (navigated === "end") break;
    if (!navigated) return null;
    if (navigated.pageState !== "ready") return navigated;
    if (navigated.resultMode !== "primary") break;
    live = navigated;
    merged = rememberAmazonSearchSnapshot(input.context.tabId, live);
    if (targetPage < input.options.maxPages && !await pause2(420, input.signal)) return "cancelled";
  }
  return selectAmazonSearchPages(merged, input.options.maxPages);
}
async function saveSearchImages(input) {
  const candidates = input.items.filter((item) => Boolean(item.mainImage)).slice(0, input.options.mainImageLimit ?? input.items.length);
  if (!candidates.length) {
    return errorResult2(input.runId, "AMAZON_SEARCH_IMAGES_EMPTY", "\u5F53\u524D\u8303\u56F4\u6CA1\u6709\u53EF\u4E0B\u8F7D\u7684\u5546\u54C1\u4E3B\u56FE");
  }
  (0, import_plugins3.updateActionStatus)({
    phase: "running",
    progress: 86,
    message: `\u5DF2\u53D6\u5F97 ${candidates.length} \u5F20\u5546\u54C1\u4E3B\u56FE\uFF0C\u6B63\u5728\u4E0B\u8F7D\u4FDD\u5B58`
  });
  const items = candidates.map((item) => ({
    url: item.mainImage,
    fileName: item.asin,
    title: item.title,
    referer: mediaReferer2(input.snapshot.sourceUrl),
    resourceCacheKey: item.asin
  }));
  const path = `${outputRoot(input.snapshot)}/\u4E3B\u56FE`;
  const metadata = {
    keyword: input.snapshot.effectiveKeyword,
    exactSearch: input.snapshot.exactSearch,
    sort: input.snapshot.sortValue,
    pages: input.snapshot.collectedPages.join(","),
    count: candidates.length,
    capturedAt: input.snapshot.capturedAt
  };
  const saved = input.options.mainImageMode === "grid" ? await (0, import_plugins3.saveImages)({
    mode: "grid",
    path,
    fileName: `${safeSegment(input.snapshot.effectiveKeyword, "Amazon\u641C\u7D22")}_\u5546\u54C1\u4E3B\u56FE\u62FC\u56FE.jpg`,
    grid: input.options.grid,
    items,
    resourceCacheMetadata: metadata
  }) : await (0, import_plugins3.saveImages)({ mode: "files", path, items, resourceCacheMetadata: metadata });
  if (!saved.ok || !saved.saved.length) {
    return errorResult2(input.runId, "AMAZON_SEARCH_IMAGE_SAVE_FAILED", "\u5546\u54C1\u4E3B\u56FE\u4E0B\u8F7D\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
  }
  const outputCount = input.options.mainImageMode === "grid" ? Math.max(0, candidates.length - saved.failed.length) : saved.saved.length;
  const message = saved.failed.length ? `\u5DF2\u4E0B\u8F7D ${outputCount} \u5F20\u5546\u54C1\u4E3B\u56FE\uFF0C\u53E6\u6709 ${saved.failed.length} \u5F20\u672A\u80FD\u4FDD\u5B58` : `\u5DF2\u4E0B\u8F7D ${outputCount} \u5F20\u5546\u54C1\u4E3B\u56FE`;
  return doneResult2(input.runId, saved, outputCount, message);
}
var runAmazonSearchAction = async (context) => {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  if (context.capability === AMAZON_SEARCH_CANCEL_CAPABILITY) {
    if (context.tabId == null) return errorResult2(runId, "NO_TARGET", "\u6CA1\u6709\u627E\u5230\u6B63\u5728\u6574\u7406\u7684 Amazon \u641C\u7D22\u9875");
    const active2 = activeCollections.get(context.tabId);
    if (!active2) return errorResult2(runId, "ACTION_NOT_RUNNING", "\u5F53\u524D\u641C\u7D22\u7ED3\u679C\u6574\u7406\u5DF2\u7ECF\u7ED3\u675F");
    active2.controller.abort();
    await active2.finished;
    return { status: "done", runId, message: "\u5DF2\u505C\u6B62" };
  }
  if (context.tabId == null) return errorResult2(runId, "NO_TARGET", "\u6CA1\u6709\u627E\u5230\u8981\u6574\u7406\u7684 Amazon \u641C\u7D22\u9875");
  if (activeCollections.has(context.tabId)) {
    return errorResult2(runId, "ACTION_ALREADY_RUNNING", "\u5F53\u524D Amazon \u641C\u7D22\u9875\u5DF2\u6709\u6574\u7406\u4EFB\u52A1\u6B63\u5728\u8FD0\u884C");
  }
  const options = optionsFromPayload(context.payload);
  if (!options) return errorResult2(runId, "BAD_PAYLOAD", "\u7F3A\u5C11\u6709\u6548\u7684 Amazon \u641C\u7D22\u8303\u56F4");
  const initial = await readLiveSnapshot(context.url);
  if (initial.pageState === "challenge" || initial.pageState === "continue_gate") {
    return errorResult2(runId, "AMAZON_SEARCH_CHALLENGE", "\u9875\u9762\u9700\u8981\u5B8C\u6210\u9A8C\u8BC1\uFF0C\u5B8C\u6210\u540E\u53EF\u91CD\u8BD5");
  }
  if (initial.pageState === "sign_in_required") {
    return errorResult2(runId, "AMAZON_SEARCH_SIGN_IN_REQUIRED", "\u6B64\u5185\u5BB9\u9700\u8981\u5148\u767B\u5F55 Amazon");
  }
  if (initial.pageState !== "ready") {
    return errorResult2(runId, "AMAZON_SEARCH_NOT_READY", "\u5F53\u524D\u641C\u7D22\u7ED3\u679C\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
  }
  if (initial.resultMode !== "primary") {
    return errorResult2(runId, "AMAZON_SEARCH_RESULTS_EMPTY", "\u5F53\u524D\u9875\u9762\u4E0D\u5728 Results \u5546\u54C1\u533A\u57DF");
  }
  if (!scopeMatches(initial, options)) {
    return errorResult2(runId, "AMAZON_SEARCH_SCOPE_CHANGED", "\u5F53\u524D\u641C\u7D22\u8BCD\u3001\u6392\u5E8F\u6216\u7B5B\u9009\u5DF2\u7ECF\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C");
  }
  const controller = new AbortController();
  let finish;
  const finished = new Promise((resolve) => {
    finish = resolve;
  });
  const active = { controller, finished, finish };
  activeCollections.set(context.tabId, active);
  try {
    (0, import_plugins3.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u6574\u7406\u5F53\u524D Amazon \u641C\u7D22\u7ED3\u679C", progress: 8 });
    const collected = await collectPages({ context, options, initial, signal: controller.signal });
    if (collected === "cancelled") return errorResult2(runId, "ACTION_CANCELLED", "\u52A8\u4F5C\u5DF2\u53D6\u6D88");
    if (collected === "scope_changed") {
      return errorResult2(runId, "AMAZON_SEARCH_SCOPE_CHANGED", "\u5F53\u524D\u641C\u7D22\u8BCD\u3001\u6392\u5E8F\u6216\u7B5B\u9009\u5DF2\u7ECF\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C");
    }
    if (!collected) {
      return errorResult2(runId, "AMAZON_SEARCH_PAGE_LOAD_FAILED", "\u90E8\u5206\u641C\u7D22\u7ED3\u679C\u9875\u52A0\u8F7D\u5F02\u5E38\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    }
    if (collected.pageState === "challenge" || collected.pageState === "continue_gate") {
      return errorResult2(runId, "AMAZON_SEARCH_CHALLENGE", "\u9875\u9762\u9700\u8981\u5B8C\u6210\u9A8C\u8BC1\uFF0C\u5B8C\u6210\u540E\u53EF\u91CD\u8BD5");
    }
    if (collected.pageState === "sign_in_required") {
      return errorResult2(runId, "AMAZON_SEARCH_SIGN_IN_REQUIRED", "\u6B64\u5185\u5BB9\u9700\u8981\u5148\u767B\u5F55 Amazon");
    }
    let items = collected.items;
    if (options.productLimit) items = items.slice(0, options.productLimit);
    if (!items.length) return errorResult2(runId, "AMAZON_SEARCH_PRODUCTS_EMPTY", "\u5F53\u524D\u8303\u56F4\u6CA1\u6709\u53EF\u4FDD\u5B58\u7684\u5546\u54C1");
    if (controller.signal.aborted) return errorResult2(runId, "ACTION_CANCELLED", "\u52A8\u4F5C\u5DF2\u53D6\u6D88");
    if (activeCollections.get(context.tabId) === active) activeCollections.delete(context.tabId);
    active.finish();
    if (context.capability === AMAZON_SEARCH_EXPORT_PRODUCTS_CAPABILITY) {
      (0, import_plugins3.updateActionStatus)({ phase: "running", message: `\u6B63\u5728\u4FDD\u5B58 ${items.length} \u4E2A\u53BB\u91CD\u5546\u54C1`, progress: 88 });
      const result = await (0, import_plugins3.saveCSV)({
        path: outputRoot(collected),
        tables: [amazonSearchProductsTable(collected, items)],
        resourceCacheMetadata: {
          keyword: collected.effectiveKeyword,
          requestedKeyword: collected.requestedKeyword,
          exactSearch: collected.exactSearch,
          sort: collected.sortValue,
          pages: collected.collectedPages.join(","),
          count: items.length,
          capturedAt: collected.capturedAt
        }
      });
      return result.ok && result.saved.length ? doneResult2(runId, result, items.length, `\u5DF2\u5BFC\u51FA ${items.length} \u4E2A\u53BB\u91CD\u5546\u54C1`) : errorResult2(runId, "AMAZON_SEARCH_SAVE_FAILED", "\u5546\u54C1\u641C\u7D22\u7ED3\u679C\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    }
    if (context.capability === AMAZON_SEARCH_DOWNLOAD_MAIN_IMAGES_CAPABILITY) {
      return saveSearchImages({ snapshot: collected, items, options, runId });
    }
    return errorResult2(runId, "ACTION_NOT_SUPPORTED", "\u5F53\u524D Amazon \u641C\u7D22\u9875\u4E0D\u652F\u6301\u8FD9\u4E2A\u64CD\u4F5C");
  } finally {
    if (activeCollections.get(context.tabId) === active) activeCollections.delete(context.tabId);
    active.finish();
  }
};

// packages/cb/amazon/search/viewmodel.ts
var DEFAULT_EXPORT_PAGES = 4;
var MAX_EXPORT_PAGES = 20;
var MARKET_OPPORTUNITY_PAGES = 3;
var MARKET_OPPORTUNITY_LIMIT = 40;
var MARKET_GRID = { columns: 8, cellSize: 400 };
var MARKET_PRODUCTS_ACTION_ID = "prepare-market-opportunity-products";
var MARKET_IMAGES_ACTION_ID = "prepare-market-opportunity-main-images";
var NO_CACHE_METADATA = {
  cacheResourceKind: null,
  cacheSourceIdentity: null,
  blockInteraction: true,
  cancelCapability: AMAZON_SEARCH_CANCEL_CAPABILITY,
  cancelActionId: AMAZON_SEARCH_CANCEL_ACTION_ID,
  silentCancelErrorCodes: "ACTION_CANCELLED",
  silentCancelMessages: "\u52A8\u4F5C\u5DF2\u53D6\u6D88"
};
var PRICE_DEMAND_PROMPT = [
  "\u8BF7\u57FA\u4E8E\u5F53\u524D Amazon \u5546\u54C1\u641C\u7D22\u7ED3\u679C\uFF0C\u5206\u6790\u4EF7\u683C\u5E26\u548C\u9700\u6C42\u70ED\u5EA6\u5206\u5E03\uFF0C\u91CD\u70B9\u56DE\u7B54\uFF1A",
  "1) \u5546\u54C1\u4E3B\u8981\u96C6\u4E2D\u5728\u54EA\u4E9B\u4EF7\u683C\u5E26\uFF0C\u5404\u4EF7\u683C\u5E26\u7684\u5546\u54C1\u5BC6\u5EA6\u3001\u8BC4\u5206\u3001\u8BC4\u4EF7\u91CF\u548C\u8FD1\u4E00\u4E2A\u6708\u8D2D\u4E70\u70ED\u5EA6\u5982\u4F55\uFF1B",
  "2) \u54EA\u4E9B\u4EF7\u683C\u5E26\u7ADE\u4E89\u6700\u6FC0\u70C8\uFF0C\u54EA\u4E9B\u4EF7\u683C\u5E26\u5B58\u5728\u5DEE\u5F02\u5316\u673A\u4F1A\uFF1B",
  "3) \u9AD8\u70ED\u5EA6\u5546\u54C1\u901A\u5E38\u843D\u5728\u54EA\u4E9B\u4EF7\u683C\u6BB5\uFF0C\u5B83\u4EEC\u5171\u540C\u7684\u6807\u9898\u3001\u4F18\u60E0\u3001\u8BC4\u5206\u6216\u914D\u9001\u7279\u5F81\u662F\u4EC0\u4E48\uFF1B",
  "4) \u8FD1\u4E00\u4E2A\u6708\u8D2D\u4E70\u91CF\u662F\u9875\u9762\u533A\u95F4\u6587\u6848\uFF0C\u4E0D\u8981\u628A\u5B83\u5F53\u6210\u7CBE\u786E\u9500\u91CF\u3002",
  "\u8BF7\u8F93\u51FA\u4EF7\u683C\u5E26\u6982\u89C8\u3001\u7ADE\u4E89\u5F3A\u5EA6\u3001\u673A\u4F1A\u533A\u95F4\u548C\u5B9A\u4EF7\u5EFA\u8BAE\u3002 @\u5546\u54C1\u641C\u7D22\u7ED3\u679C"
].join("\n");
var TITLE_TERMS_PROMPT = [
  "\u8BF7\u57FA\u4E8E\u5F53\u524D Amazon \u5546\u54C1\u641C\u7D22\u7ED3\u679C\uFF0C\u62C6\u89E3\u5546\u54C1\u6807\u9898\u4E2D\u7684\u9AD8\u9891\u8BCD\u548C\u8BCD\u6839\u3002",
  "\u5206\u522B\u5F52\u7EB3\u54C1\u724C\u8BCD\u3001\u529F\u80FD\u8BCD\u3001\u89C4\u683C\u8BCD\u3001\u9002\u914D\u5BF9\u8C61\u3001\u4EBA\u7FA4\u8BCD\u3001\u573A\u666F\u8BCD\u548C\u4FE1\u4EFB\u8BCD\uFF0C",
  "\u5E76\u8BF4\u660E\u54EA\u4E9B\u8BCD\u66F4\u5E38\u51FA\u73B0\u5728\u9AD8\u8BC4\u5206\u3001\u9AD8\u8BC4\u4EF7\u91CF\u6216\u9AD8\u8D2D\u4E70\u70ED\u5EA6\u5546\u54C1\u4E2D\u3002 @\u5546\u54C1\u641C\u7D22\u7ED3\u679C"
].join("\n");
var PLACEMENT_PROMPT = [
  "\u8BF7\u57FA\u4E8E\u5F53\u524D Amazon \u5546\u54C1\u641C\u7D22\u7ED3\u679C\uFF0C\u5206\u6790\u81EA\u7136\u4F4D\u4E0E Sponsored \u63A8\u5E7F\u4F4D\u7684\u7ADE\u4E89\u60C5\u51B5\u3002",
  "\u7EDF\u8BA1\u63A8\u5E7F\u5546\u54C1\u5360\u6BD4\u3001\u63A8\u5E7F\u5546\u54C1\u4EF7\u683C\u548C\u8BC4\u4EF7\u7279\u5F81\u3001\u8DE8\u9875\u91CD\u590D\u51FA\u73B0\u7684 ASIN\uFF0C",
  "\u5E76\u6307\u51FA\u81EA\u7136\u7ED3\u679C\u4E2D\u503C\u5F97\u91CD\u70B9\u89C2\u5BDF\u7684\u7ADE\u54C1\u3002 @\u5546\u54C1\u641C\u7D22\u7ED3\u679C"
].join("\n");
function stableHash(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}
function maxObservedPage(snapshot) {
  return Math.max(1, snapshot.currentPage, ...snapshot.collectedPages);
}
function pageScopeLabel(snapshot) {
  const pages = [...snapshot.collectedPages].sort((a, b) => a - b);
  if (!pages.length) return `\u7B2C ${snapshot.currentPage} \u9875`;
  if (pages.length === 1) return `\u7B2C ${pages[0]} \u9875`;
  const contiguousFromFirst = pages.every((page, index) => page === (pages[0] ?? 1) + index);
  if (contiguousFromFirst && pages[0] === 1) return `\u524D ${pages[pages.length - 1]} \u9875`;
  if (contiguousFromFirst) return `\u7B2C ${pages[0]}-${pages[pages.length - 1]} \u9875`;
  return `\u7B2C ${pages.join("\u3001")} \u9875`;
}
function actionMaxPages(snapshot) {
  if (snapshot.resultMode !== "primary") return 1;
  const paginationHint = Math.max(
    0,
    ...snapshot.pages.flatMap((page) => page.pagination.map((item) => item.page ?? 0))
  );
  const defaultTarget = paginationHint > 0 ? Math.min(DEFAULT_EXPORT_PAGES, paginationHint) : Math.min(DEFAULT_EXPORT_PAGES, Math.max(1, snapshot.currentPage));
  return Math.min(MAX_EXPORT_PAGES, Math.max(defaultTarget, maxObservedPage(snapshot)));
}
function actionPayload(snapshot, maxPages) {
  return {
    effectiveKeyword: snapshot.effectiveKeyword,
    exactSearch: snapshot.exactSearch,
    sortValue: snapshot.sortValue,
    filterKey: snapshot.filterKey,
    maxPages
  };
}
function actionMetadata(input) {
  const pageScope = input.maxPages === 1 ? "1" : `1-${input.maxPages}`;
  return {
    cacheResourceKind: input.kind === "products" ? "amazon-search.products.csv" : "amazon-search.main-images",
    cacheSourceIdentity: `pages:${pageScope}:${input.kind}`,
    cacheLabel: input.maxPages === 1 ? `${input.label} \u7B2C 1 \u9875` : `${input.label} \u524D ${input.maxPages} \u9875`,
    maxPages: input.maxPages,
    interactionNotice: true,
    blockInteraction: true,
    cancelCapability: AMAZON_SEARCH_CANCEL_CAPABILITY,
    cancelActionId: AMAZON_SEARCH_CANCEL_ACTION_ID,
    silentCancelErrorCodes: "ACTION_CANCELLED",
    silentCancelMessages: "\u52A8\u4F5C\u5DF2\u53D6\u6D88",
    runningLabel: "\u4E0B\u8F7D\u4E2D",
    runningMessage: input.runningMessage,
    doneLabel: "\u9884\u89C8",
    doneTooltip: input.doneTooltip,
    errorLabel: "\u91CD\u8BD5",
    errorTooltip: `\u70B9\u51FB\u91CD\u8BD5${input.label}`,
    initialProgress: 8
  };
}
function productAction(snapshot, maxPages) {
  return {
    id: "export-products",
    type: "export",
    label: "\u4E0B\u8F7D",
    capability: AMAZON_SEARCH_EXPORT_PRODUCTS_CAPABILITY,
    tooltip: `\u5BFC\u51FA\u524D ${maxPages} \u9875\u5546\u54C1\u641C\u7D22\u7ED3\u679C`,
    payload: actionPayload(snapshot, maxPages),
    metadata: actionMetadata({
      kind: "products",
      label: "\u5546\u54C1\u641C\u7D22\u7ED3\u679C",
      runningMessage: `\u6B63\u5728\u6574\u7406\u524D ${maxPages} \u9875\u5546\u54C1\u641C\u7D22\u7ED3\u679C`,
      doneTooltip: "\u5DF2\u4E0B\u8F7D\u5546\u54C1\u641C\u7D22\u7ED3\u679C\uFF0C\u70B9\u51FB\u9884\u89C8",
      maxPages
    })
  };
}
function imageAction(snapshot, maxPages) {
  const label = "\u5546\u54C1\u4E3B\u56FE";
  return {
    id: "download-main-images",
    type: "download",
    label: "\u4E0B\u8F7D",
    capability: AMAZON_SEARCH_DOWNLOAD_MAIN_IMAGES_CAPABILITY,
    tooltip: `\u4E0B\u8F7D\u524D ${maxPages} \u9875${label}`,
    payload: actionPayload(snapshot, maxPages),
    metadata: actionMetadata({
      kind: "main-images",
      label,
      runningMessage: `\u6B63\u5728\u6574\u7406\u524D ${maxPages} \u9875\u5E76\u4E0B\u8F7D${label}`,
      doneTooltip: `\u5DF2\u4E0B\u8F7D${label}\uFF0C\u70B9\u51FB\u9884\u89C8`,
      maxPages
    })
  };
}
function referenceAction(source, id) {
  return {
    ...source,
    id,
    type: "reference",
    label: "\u5F15\u7528",
    tooltip: void 0,
    metadata: NO_CACHE_METADATA,
    defaultState: "hidden"
  };
}
function resource2(id, title, type, action, references = []) {
  return {
    id,
    title,
    type,
    previewable: true,
    actions: [action, ...references],
    metadata: { cardActionId: action.id, doneAction: "preview" }
  };
}
function blockedMessage(snapshot) {
  if (snapshot.pageState === "challenge" || snapshot.pageState === "continue_gate") {
    return { title: "\u9700\u8981\u5B8C\u6210\u9875\u9762\u9A8C\u8BC1", message: "\u8BF7\u5148\u5728 Amazon \u9875\u9762\u5B8C\u6210\u9A8C\u8BC1\uFF0C\u7136\u540E\u91CD\u8BD5\u3002", tone: "warning" };
  }
  if (snapshot.pageState === "sign_in_required") {
    return { title: "\u9700\u8981\u767B\u5F55 Amazon", message: "\u8BF7\u5148\u5728\u9875\u9762\u767B\u5F55 Amazon\uFF0C\u7136\u540E\u91CD\u8BD5\u3002", tone: "warning" };
  }
  if (snapshot.pageState === "loading") {
    return { title: "\u641C\u7D22\u7ED3\u679C\u6B63\u5728\u52A0\u8F7D", message: "\u9875\u9762\u4ECD\u5728\u52A0\u8F7D\u5546\u54C1\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002", tone: "neutral" };
  }
  if (snapshot.pageState === "extract_failed") {
    return { title: "\u641C\u7D22\u7ED3\u679C\u8BFB\u53D6\u5931\u8D25", message: "\u5F53\u524D\u9875\u9762\u5546\u54C1\u4FE1\u606F\u6CA1\u6709\u7A33\u5B9A\u663E\u793A\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5\u3002", tone: "danger" };
  }
  return null;
}
function resultCountMessage(snapshot) {
  if (!snapshot.reportedTotalText) return "";
  return snapshot.reportedTotalApproximate ? `Amazon \u663E\u793A\u8D85\u8FC7 ${snapshot.reportedTotal ?? snapshot.reportedTotalText.replace(/^over\s+/iu, "")} \u6761\u7ED3\u679C\uFF0C\u6570\u91CF\u4E3A\u9875\u9762\u4F30\u7B97\u3002` : `Amazon \u5F53\u524D\u663E\u793A ${snapshot.reportedTotal ?? snapshot.reportedTotalText} \u6761\u7ED3\u679C\u3002`;
}
function correctionMessage(snapshot) {
  if (snapshot.correctionMode === "auto_corrected") {
    return `\u539F\u59CB\u641C\u7D22\u8BCD\u4E3A\u300C${snapshot.requestedKeyword}\u300D\uFF0CAmazon \u5F53\u524D\u6309\u300C${snapshot.effectiveKeyword}\u300D\u5C55\u793A\u3002`;
  }
  if (snapshot.exactSearch) return `\u5F53\u524D\u4F7F\u7528\u7CBE\u786E\u641C\u7D22\u8BCD\u300C${snapshot.effectiveKeyword}\u300D\u3002`;
  return "";
}
function buildAmazonSearchResult(snapshot, browserTitle) {
  const blocked = blockedMessage(snapshot);
  const keyword = snapshot.effectiveKeyword || snapshot.requestedKeyword || "Amazon \u641C\u7D22";
  const entityKey = `amazon:search:${snapshot.host}:${stableHash(JSON.stringify({
    keyword: keyword.toLocaleLowerCase(),
    exact: snapshot.exactSearch
  }))}`;
  const datasetKey = `amazon:search:${stableHash(snapshot.scopeKey)}`;
  const scopeLabel = pageScopeLabel(snapshot);
  const maxPages = actionMaxPages(snapshot);
  const products = productAction(snapshot, maxPages);
  const images = imageAction(snapshot, maxPages);
  const hasProducts = snapshot.pageState === "ready" && snapshot.items.length > 0;
  const hasMainImages = snapshot.items.some((item) => Boolean(item.mainImage));
  const resources = [];
  if (hasProducts) {
    resources.push(resource2(
      "amazon-search:products",
      "\u5546\u54C1",
      "data-table",
      products,
      [referenceAction(products, MARKET_PRODUCTS_ACTION_ID)]
    ));
  }
  if (hasProducts && hasMainImages) {
    resources.push(resource2(
      "amazon-search:main-images",
      `\u5546\u54C1\u4E3B\u56FE x ${scopeLabel}`,
      "image-set",
      images,
      [referenceAction(images, MARKET_IMAGES_ACTION_ID)]
    ));
  }
  const statusSections = [];
  if (blocked) {
    statusSections.push({ kind: "status", id: "amazon-search-status", ...blocked });
  } else if (snapshot.resultMode === "more_results") {
    statusSections.push({
      kind: "status",
      id: "amazon-search-more-results",
      title: "\u5F53\u524D\u4E0D\u5728 Results \u5546\u54C1\u533A\u57DF",
      message: "Amazon \u5F53\u524D\u663E\u793A More results\uFF0C\u8FD9\u90E8\u5206\u76F8\u5173\u5546\u54C1\u4E0D\u8BA1\u5165\u641C\u7D22\u7ED3\u679C\u3002",
      tone: "neutral"
    });
  } else if (snapshot.resultMode === "empty") {
    statusSections.push({
      kind: "status",
      id: "amazon-search-empty",
      title: "\u6CA1\u6709\u627E\u5230\u5546\u54C1",
      message: "\u5F53\u524D\u641C\u7D22\u8303\u56F4\u6CA1\u6709\u53EF\u6574\u7406\u7684\u5546\u54C1\u3002",
      tone: "neutral"
    });
  }
  const sections = [...statusSections];
  if (resources.length) {
    sections.push({
      kind: "resources",
      id: "amazon-search-resources",
      title: "\u8D44\u6E90/\u6570\u636E",
      resourceIds: resources.map((item) => item.id)
    });
  }
  const firstImage = snapshot.items.find((item) => item.mainImage);
  const primaryReady = snapshot.pageState === "ready" && snapshot.resultMode === "primary" && snapshot.items.length > 0;
  const currentPageProductCount = snapshot.organicCount + snapshot.sponsoredCount;
  const message = blocked?.message || (snapshot.resultMode === "more_results" ? `\u5173\u952E\u8BCD\u300C${keyword}\u300D\u5F53\u524D\u663E\u793A More results\uFF0C\u8FD9\u90E8\u5206\u5185\u5BB9\u672A\u8BA1\u5165\u5546\u54C1\u641C\u7D22\u7ED3\u679C\u3002` : snapshot.resultMode === "empty" ? `\u5173\u952E\u8BCD\u300C${keyword}\u300D\u5F53\u524D\u6CA1\u6709\u53EF\u6574\u7406\u7684\u5546\u54C1\u3002` : [
    `\u5DF2\u8BC6\u522B\u5173\u952E\u8BCD\u300C${keyword}\u300D\uFF0C\u5DF2\u8BFB\u53D6${scopeLabel}\u3001${snapshot.sortLabel}\u3002\u5F53\u524D\u9875\u5171 ${currentPageProductCount} \u4E2A\u5546\u54C1\u3002`,
    correctionMessage(snapshot),
    resultCountMessage(snapshot)
  ].filter(Boolean).join("\n\n"));
  const marketOpportunityPrompt = hasMainImages ? `\u6211\u662F\u5356\u300C${keyword}\u300D\u7684\u5356\u5BB6\uFF0C\u6839\u636E Amazon \u5546\u54C1\u641C\u7D22\u7ED3\u679C\u548C\u5546\u54C1\u4E3B\u56FE\uFF0C\u5E2E\u6211\u5206\u6790\u4EBA\u7FA4\u9700\u6C42\u3001\u9690\u6027\u9700\u6C42\u3001\u5E02\u573A\u7A7A\u4F4D\u548C\u5546\u54C1\u5F00\u53D1\u673A\u4F1A\u3002 @\u5546\u54C1\u641C\u7D22\u7ED3\u679C @\u5546\u54C1\u4E3B\u56FE` : `\u6211\u662F\u5356\u300C${keyword}\u300D\u7684\u5356\u5BB6\uFF0C\u6839\u636E Amazon \u5546\u54C1\u641C\u7D22\u7ED3\u679C\uFF0C\u5E2E\u6211\u5206\u6790\u4EBA\u7FA4\u9700\u6C42\u3001\u9690\u6027\u9700\u6C42\u3001\u5E02\u573A\u7A7A\u4F4D\u548C\u5546\u54C1\u5F00\u53D1\u673A\u4F1A\u3002 @\u5546\u54C1\u641C\u7D22\u7ED3\u679C`;
  const suggestions = primaryReady ? [
    {
      id: "amazon-search-market-opportunity",
      label: "\u5BFB\u627E\u5E02\u573A\u673A\u4F1A",
      prompt: marketOpportunityPrompt,
      requiredResources: [
        {
          resourceId: "amazon-search:products",
          actionId: MARKET_PRODUCTS_ACTION_ID,
          payloadOverride: { maxPages: MARKET_OPPORTUNITY_PAGES, productLimit: MARKET_OPPORTUNITY_LIMIT },
          metadataOverride: { ...NO_CACHE_METADATA, runningMessage: "\u6B63\u5728\u51C6\u5907\u6700\u591A 40 \u4E2A\u5546\u54C1\u641C\u7D22\u7ED3\u679C" }
        },
        ...hasMainImages ? [{
          resourceId: "amazon-search:main-images",
          actionId: MARKET_IMAGES_ACTION_ID,
          payloadOverride: {
            maxPages: MARKET_OPPORTUNITY_PAGES,
            productLimit: MARKET_OPPORTUNITY_LIMIT,
            mainImageLimit: MARKET_OPPORTUNITY_LIMIT,
            mainImageMode: "grid",
            grid: MARKET_GRID
          },
          metadataOverride: { ...NO_CACHE_METADATA, runningMessage: "\u6B63\u5728\u51C6\u5907\u6700\u591A 40 \u4E2A\u5546\u54C1\u7684\u4E3B\u56FE\u62FC\u56FE" }
        }] : []
      ]
    },
    { id: "amazon-search-price-demand", label: "\u5206\u6790\u4EF7\u683C\u5E26\u548C\u9700\u6C42\u70ED\u5EA6", prompt: PRICE_DEMAND_PROMPT, requiredResources: [{ resourceId: "amazon-search:products" }] },
    { id: "amazon-search-title-terms", label: "\u603B\u7ED3\u6807\u9898\u9AD8\u9891\u8BCD", prompt: TITLE_TERMS_PROMPT, requiredResources: [{ resourceId: "amazon-search:products" }] },
    { id: "amazon-search-placement", label: "\u5206\u6790\u81EA\u7136\u4F4D\u548C\u63A8\u5E7F\u4F4D", prompt: PLACEMENT_PROMPT, requiredResources: [{ resourceId: "amazon-search:products" }] }
  ] : [];
  const references = resources.map((item) => {
    if (item.id === "amazon-search:products") return { token: "@\u5546\u54C1\u641C\u7D22\u7ED3\u679C", label: "\u5546\u54C1\u641C\u7D22\u7ED3\u679C", resourceId: item.id };
    return { token: "@\u5546\u54C1\u4E3B\u56FE", label: "\u5546\u54C1\u4E3B\u56FE", resourceId: item.id };
  });
  const viewModel = {
    schemaVersion: 1,
    site: "amazon",
    platform: "cross-border",
    module: "amazon.search",
    pageType: "search",
    identity: {
      key: entityKey,
      stableKey: entityKey,
      displayKey: keyword,
      sourceUrl: snapshot.sourceUrl,
      sourceTitle: browserTitle,
      entityType: "search",
      entityId: keyword
    },
    scope: {
      entityKey,
      datasetKey,
      pageKey: `page=${snapshot.currentPage};sort=${snapshot.sortValue}`,
      cacheKey: datasetKey
    },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "append-resources",
      urlChange: "append",
      contentChange: "refresh"
    },
    interaction: blocked || snapshot.resultMode !== "primary" ? {
      composerEnabled: false,
      composerDisabledReason: blocked?.message || (snapshot.resultMode === "more_results" ? "\u5F53\u524D\u9875\u9762\u4E0D\u5728 Results \u5546\u54C1\u533A\u57DF\u3002" : "\u5F53\u524D\u641C\u7D22\u8303\u56F4\u6CA1\u6709\u53EF\u7528\u5546\u54C1\u3002")
    } : { composerEnabled: true },
    resources,
    card: {
      title: "\u5546\u54C1\u641C\u7D22\u7ED3\u679C",
      info: {
        goodsSearch: {
          title: `\u641C\u7D22\u5173\u952E\u8BCD ${keyword} \u7684\u5546\u54C1`,
          keyword,
          ...firstImage?.mainImage ? { image: { url: firstImage.mainImage, alt: firstImage.title } } : {},
          tags: [`${scopeLabel}\uFF0C${snapshot.sortLabel}`, `\u5F53\u524D\u9875\u5546\u54C1 ${currentPageProductCount}`]
        }
      },
      sections
    },
    suggestions,
    references,
    message
  };
  return { data: snapshot, viewModel };
}

// packages/cb/amazon/search/index.ts
var AMAZON_SEARCH_OBSERVATION_ID = "amazon-search-ready";
var AMAZON_SEARCH_OBSERVATION = {
  id: AMAZON_SEARCH_OBSERVATION_ID,
  mode: "poll",
  lifecycle: "page",
  intervalMs: 1e3,
  runImmediately: true
};
var lastSignatureByPage = /* @__PURE__ */ new Map();
function pageKey(context) {
  return context.pageIdentitySeed ?? context.pageIdentity ?? `${context.tabId ?? "page"}|amazon-search`;
}
function snapshotSignature(snapshot) {
  return JSON.stringify(snapshot, (key, value) => key === "capturedAt" ? void 0 : value);
}
function rememberSignature(context, snapshot) {
  const key = pageKey(context);
  const signature = snapshotSignature(snapshot);
  const changed = lastSignatureByPage.get(key) !== signature;
  lastSignatureByPage.set(key, signature);
  if (lastSignatureByPage.size > 200) {
    const oldest = lastSignatureByPage.keys().next().value;
    if (oldest) lastSignatureByPage.delete(oldest);
  }
  return changed;
}
function immediatelyPublishable(snapshot) {
  return ["challenge", "continue_gate", "sign_in_required", "extract_failed"].includes(snapshot.pageState);
}
function stablePage(before, after) {
  if (before.pageState !== "ready" || after.pageState !== "ready") return false;
  const beforeAsins = before.pages[0]?.items.slice(0, 12).map((item) => item.asin).join(",") ?? "";
  const afterAsins = after.pages[0]?.items.slice(0, 12).map((item) => item.asin).join(",") ?? "";
  return before.scopeKey === after.scopeKey && before.currentPage === after.currentPage && before.resultMode === after.resultMode && beforeAsins === afterAsins;
}
async function readStableSnapshot(context) {
  const first = normalizeAmazonSearchProbe(
    await context.eval(AMAZON_SEARCH_PROBE_JS).catch(() => null),
    context.url
  );
  if (immediatelyPublishable(first)) return first;
  if (first.pageState !== "ready") return null;
  await context.sleep(150);
  const liveUrl2 = cleanLiveUrl(await context.eval("location.href").catch(() => ""));
  if (!liveUrl2 || !isAmazonSearchUrl(liveUrl2)) return null;
  const second = normalizeAmazonSearchProbe(
    await context.eval(AMAZON_SEARCH_PROBE_JS).catch(() => null),
    liveUrl2
  );
  return stablePage(first, second) ? second : null;
}
function cleanLiveUrl(value) {
  return value == null ? "" : String(value).trim();
}
async function extractResult(context, onlyWhenChanged = false) {
  const current = await readStableSnapshot(context);
  if (!current) return null;
  const snapshot = current.pageState === "ready" ? rememberAmazonSearchSnapshot(context.tabId, current) : current;
  const changed = rememberSignature(context, snapshot);
  return onlyWhenChanged && !changed ? null : buildAmazonSearchResult(snapshot, context.title);
}
var amazonSearchPage = {
  id: "builtin:amazon-search",
  actions: {
    [AMAZON_SEARCH_EXPORT_PRODUCTS_CAPABILITY]: runAmazonSearchAction,
    [AMAZON_SEARCH_DOWNLOAD_MAIN_IMAGES_CAPABILITY]: runAmazonSearchAction,
    [AMAZON_SEARCH_CANCEL_CAPABILITY]: runAmazonSearchAction
  },
  match: matchAmazonSearch,
  shouldRebindObservations({ previousUrl, url }) {
    return !(isAmazonSearchUrl(previousUrl) && isAmazonSearchUrl(url));
  },
  observations: () => [AMAZON_SEARCH_OBSERVATION],
  async extract(context) {
    return extractResult(context);
  },
  async observe(context) {
    if (context.event.mode !== "poll" || context.observation.id !== AMAZON_SEARCH_OBSERVATION_ID) return null;
    return extractResult(context, true);
  }
};

// packages/cb/amazon/store/action-handler.ts
var import_plugins4 = require("@dabi/plugins");

// packages/cb/amazon/store/actions.ts
var AMAZON_STORE_EXPORT_PRODUCTS_CAPABILITY = "amazon.store.exportProducts";
var AMAZON_STORE_CANCEL_CAPABILITY = "amazon.store.cancel";
var AMAZON_STORE_CANCEL_ACTION_ID = "cancel-store-collection";

// packages/cb/amazon/store/model.ts
var AMAZON_STORE_PRODUCT_LIMIT = 500;

// packages/cb/amazon/store/normalize.ts
function record5(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function records3(value, max = 1e3) {
  return Array.isArray(value) ? value.slice(0, max).map(record5).filter((item) => item !== null) : [];
}
function cleanString5(value, max = 4096) {
  return value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
}
function cleanStrings3(value, maxItems = 100, maxText = 4096) {
  if (!Array.isArray(value)) return [];
  const result = [];
  for (const item of value.slice(0, maxItems)) {
    const text = cleanString5(item, maxText);
    if (text && !result.includes(text)) result.push(text);
  }
  return result;
}
function positiveInteger3(value, fallback = 0) {
  const number = Math.floor(Number(value));
  return Number.isFinite(number) && number > 0 ? number : fallback;
}
function nonNegativeInteger(value) {
  const number = Math.floor(Number(value));
  return Number.isFinite(number) && number >= 0 ? number : 0;
}
function cleanAsin3(value) {
  const normalized = cleanString5(value, 64).toUpperCase().replace(/^AMZN1\.ASIN\./u, "");
  return /^[A-Z0-9]{10}$/u.test(normalized) ? normalized : "";
}
function normalizeHost2(value) {
  try {
    const host = new URL(value).hostname.toLowerCase();
    return host === "amazon.com" || host === "www.amazon.com" ? host : "www.amazon.com";
  } catch {
    return "www.amazon.com";
  }
}
function canonicalStoreUrl(value) {
  try {
    const url = new URL(value);
    url.protocol = "https:";
    url.search = "";
    url.hash = "";
    return url.href;
  } catch {
    return value;
  }
}
function normalizeMediaUrl3(value) {
  const raw = cleanString5(value, 16384);
  if (!raw || raw.startsWith("data:") || raw.startsWith("blob:")) return void 0;
  try {
    const url = new URL(raw.startsWith("//") ? `https:${raw}` : raw);
    const host = url.hostname.toLowerCase();
    const allowed = host === "m.media-amazon.com" || host.endsWith(".media-amazon.com") || host.endsWith(".ssl-images-amazon.com") || host === "images.amazon.com";
    if (!allowed || url.protocol !== "https:" && url.protocol !== "http:") return void 0;
    url.protocol = "https:";
    return url.href;
  } catch {
    return void 0;
  }
}
function normalizeProductUrl(value, base) {
  const raw = cleanString5(value, 16384);
  if (!raw) return void 0;
  try {
    const url = new URL(raw, base);
    const host = url.hostname.toLowerCase().replace(/^www\./u, "");
    if (url.protocol !== "https:" || host !== "amazon.com") return void 0;
    const asin = cleanAsin3(url.pathname.match(/\/dp\/(?:product\/)?([A-Z0-9]{10})(?:\/|$)/iu)?.[1]);
    if (!asin) return void 0;
    return `https://${url.hostname.toLowerCase()}/dp/${asin}`;
  } catch {
    return void 0;
  }
}
function compactNumber2(value, locale) {
  const text = cleanString5(value, 128);
  if (!text) return void 0;
  const multiplier = /K(?:\+|\b)/iu.test(text) ? 1e3 : /M(?:\+|\b)/iu.test(text) ? 1e6 : 1;
  const number = parseAmazonDisplayNumber(text, locale);
  return number == null ? void 0 : Math.round(number * multiplier);
}
function normalizeDisplayType(value) {
  return ["product_grid", "product_carousel", "editorial_product", "interactive_image", "unknown"].includes(String(value)) ? value : "unknown";
}
function normalizePageState2(value) {
  return [
    "ready",
    "loading",
    "empty",
    "continue_gate",
    "challenge",
    "sign_in_required",
    "extract_failed"
  ].includes(String(value)) ? value : "extract_failed";
}
function normalizeColors2(value) {
  const result = /* @__PURE__ */ new Map();
  for (const item of records3(value, 50)) {
    const label = cleanString5(item.label, 128);
    const asin = cleanAsin3(item.asin);
    if (!label) continue;
    const key = `${label.toLocaleLowerCase()}|${asin}`;
    if (!result.has(key)) result.set(key, { label, ...asin ? { asin } : {} });
  }
  return Array.from(result.values());
}
function normalizeParameters2(value) {
  const result = /* @__PURE__ */ new Map();
  for (const item of records3(value, 50)) {
    const label = cleanString5(item.label, 128);
    const parameterValue = cleanString5(item.value, 512).replace(/^[:：]\s*/u, "");
    if (!label || !parameterValue || label === parameterValue || /^[-–—]+$/u.test(parameterValue)) continue;
    const key = `${label.toLocaleLowerCase()}|${parameterValue.toLocaleLowerCase()}`;
    if (!result.has(key)) result.set(key, { label, value: parameterValue });
  }
  return Array.from(result.values());
}
function normalizeCard(value, input) {
  const item = record5(value);
  if (!item) return null;
  const asin = cleanAsin3(item.asin);
  const title = cleanString5(item.title, 1024);
  if (!asin && !title) return null;
  const pagePosition = positiveInteger3(item.pagePosition, input.fallbackPosition);
  const hotspotIndex = item.hotspotIndex == null ? -1 : nonNegativeInteger(item.hotspotIndex);
  const displayType = normalizeDisplayType(item.displayType);
  const sectionTitle = cleanString5(item.sectionTitle, 256);
  const sourceKey = cleanString5(item.sourceKey, 512) || `${displayType}:${pagePosition}:${asin || title.toLocaleLowerCase()}`;
  const appearance = {
    sourceKey,
    displayType,
    ...sectionTitle ? { sectionTitle } : {},
    pagePosition,
    ...hotspotIndex >= 0 ? { hotspotIndex } : {}
  };
  const productUrl = asin ? `https://${input.host}/dp/${asin}` : normalizeProductUrl(item.productHref, input.sourceUrl);
  const mainImage = normalizeMediaUrl3(item.mainImage);
  const priceText = cleanString5(item.priceText, 512);
  const currentPrice = normalizeAmazonMoney(item.currentPriceText, input.locale);
  const maxPrice = normalizeAmazonMoney(item.maxPriceText, input.locale);
  const listPrice = normalizeAmazonMoney(item.listPriceText, input.locale);
  const unitPrice = normalizeAmazonMoney(item.unitPriceText, input.locale);
  const couponText = cleanString5(item.couponText, 256);
  const couponPrice = normalizeAmazonMoney(item.couponPriceText, input.locale);
  const ratingText = cleanString5(item.ratingText, 128);
  const ratingCountText = cleanString5(item.ratingCountText, 128);
  const boughtText = cleanString5(item.boughtText, 256);
  const rating = parseAmazonDisplayNumber(ratingText, input.locale);
  const ratingCount = compactNumber2(ratingCountText, input.locale);
  const boughtLowerBound = compactNumber2(boughtText, input.locale);
  return {
    sourceKeys: [sourceKey],
    ...asin ? { asin } : {},
    title,
    ...productUrl ? { canonicalUrl: productUrl } : {},
    ...mainImage ? { mainImage } : {},
    identificationStatus: asin ? "asin" : "page_only",
    ...priceText ? { priceText } : {},
    ...currentPrice ? { currentPrice } : {},
    ...maxPrice ? { maxPrice } : {},
    ...listPrice ? { listPrice } : {},
    ...unitPrice ? { unitPrice } : {},
    ...couponText ? { couponText } : {},
    ...couponPrice ? { couponPrice } : {},
    ...rating == null ? {} : { rating },
    ...ratingText ? { ratingText } : {},
    ...ratingCount == null ? {} : { ratingCount },
    ...ratingCountText ? { ratingCountText } : {},
    ...boughtText ? { boughtText } : {},
    ...boughtLowerBound == null ? {} : { boughtLowerBound },
    ...cleanString5(item.stockText, 256) ? { stockText: cleanString5(item.stockText, 256) } : {},
    ...cleanString5(item.deliveryPrimaryText, 512) ? { deliveryPrimaryText: cleanString5(item.deliveryPrimaryText, 512) } : {},
    ...cleanString5(item.deliverySecondaryText, 512) ? { deliverySecondaryText: cleanString5(item.deliverySecondaryText, 512) } : {},
    ...cleanString5(item.actionText, 128) ? { actionText: cleanString5(item.actionText, 128) } : {},
    ...cleanString5(item.optionSummary, 512) ? { optionSummary: cleanString5(item.optionSummary, 512) } : {},
    badges: cleanStrings3(item.badges, 30, 256),
    colors: normalizeColors2(item.colors),
    parameters: normalizeParameters2(item.parameters),
    appearances: [appearance]
  };
}
function mergeUniqueStrings(left, right) {
  return Array.from(new Set([...left, ...right].filter(Boolean)));
}
function mergeColors(left, right) {
  return Array.from(new Map([...left, ...right].map((item) => [
    `${item.label.toLocaleLowerCase()}|${item.asin || ""}`,
    item
  ])).values());
}
function mergeParameters(left, right) {
  return Array.from(new Map([...left, ...right].map((item) => [
    `${item.label.toLocaleLowerCase()}|${item.value.toLocaleLowerCase()}`,
    item
  ])).values());
}
function preferText(left = "", right = "") {
  const preferred = right.length > left.length ? right : left;
  return preferred || void 0;
}
function mergeItem2(left, right) {
  const appearances = Array.from(new Map([...left.appearances, ...right.appearances].map((item) => [item.sourceKey, item])).values()).sort((a, b) => a.pagePosition - b.pagePosition);
  return {
    ...left,
    ...right,
    sourceKeys: mergeUniqueStrings(left.sourceKeys, right.sourceKeys),
    ...left.asin || right.asin ? { asin: left.asin || right.asin } : {},
    title: preferText(left.title, right.title) || "",
    ...left.canonicalUrl || right.canonicalUrl ? { canonicalUrl: left.canonicalUrl || right.canonicalUrl } : {},
    ...left.mainImage || right.mainImage ? { mainImage: left.mainImage || right.mainImage } : {},
    identificationStatus: left.asin || right.asin ? "asin" : "page_only",
    ...preferText(left.priceText, right.priceText) ? { priceText: preferText(left.priceText, right.priceText) } : {},
    currentPrice: left.currentPrice || right.currentPrice,
    maxPrice: left.maxPrice || right.maxPrice,
    listPrice: left.listPrice || right.listPrice,
    unitPrice: left.unitPrice || right.unitPrice,
    couponText: preferText(left.couponText, right.couponText),
    couponPrice: left.couponPrice || right.couponPrice,
    rating: left.rating ?? right.rating,
    ratingText: preferText(left.ratingText, right.ratingText),
    ratingCount: left.ratingCount ?? right.ratingCount,
    ratingCountText: preferText(left.ratingCountText, right.ratingCountText),
    boughtText: preferText(left.boughtText, right.boughtText),
    boughtLowerBound: left.boughtLowerBound ?? right.boughtLowerBound,
    stockText: preferText(left.stockText, right.stockText),
    deliveryPrimaryText: preferText(left.deliveryPrimaryText, right.deliveryPrimaryText),
    deliverySecondaryText: preferText(left.deliverySecondaryText, right.deliverySecondaryText),
    actionText: preferText(left.actionText, right.actionText),
    optionSummary: preferText(left.optionSummary, right.optionSummary),
    badges: mergeUniqueStrings(left.badges, right.badges),
    colors: mergeColors(left.colors, right.colors),
    parameters: mergeParameters(left.parameters, right.parameters),
    appearances
  };
}
function mergeItems(values) {
  const resolved = /* @__PURE__ */ new Map();
  const unresolved = /* @__PURE__ */ new Map();
  const resolvedSourceKeys = /* @__PURE__ */ new Set();
  for (const item of values) {
    if (item.asin) {
      for (const sourceKey2 of item.sourceKeys) {
        resolvedSourceKeys.add(sourceKey2);
        unresolved.delete(sourceKey2);
      }
      const current2 = resolved.get(item.asin);
      resolved.set(item.asin, current2 ? mergeItem2(current2, item) : item);
      continue;
    }
    const sourceKey = item.sourceKeys[0];
    if (!sourceKey || resolvedSourceKeys.has(sourceKey)) continue;
    const current = unresolved.get(sourceKey);
    unresolved.set(sourceKey, current ? mergeItem2(current, item) : item);
  }
  const items = [...resolved.values(), ...unresolved.values()].sort((left, right) => (left.appearances[0]?.pagePosition || 0) - (right.appearances[0]?.pagePosition || 0) || Number(Boolean(right.asin)) - Number(Boolean(left.asin)));
  const identifiedCount = items.filter((item) => item.asin).length;
  let keptIdentified = 0;
  let keptUnresolved = 0;
  const kept = items.filter((item) => {
    if (item.asin) {
      keptIdentified += 1;
      return keptIdentified <= AMAZON_STORE_PRODUCT_LIMIT;
    }
    keptUnresolved += 1;
    return keptUnresolved <= 120;
  });
  return { items: kept, truncated: identifiedCount > AMAZON_STORE_PRODUCT_LIMIT };
}
function normalizeAmazonStoreProbe(value, fallbackUrl, capturedAt = (/* @__PURE__ */ new Date()).toISOString()) {
  const probe = record5(value) ?? {};
  const rawSourceUrl = cleanString5(probe.href, 16384) || fallbackUrl;
  const sourceUrl = canonicalStoreUrl(rawSourceUrl);
  const host = normalizeHost2(rawSourceUrl);
  const documentLanguage = cleanString5(probe.documentLanguage, 64);
  const locale = documentLanguage || "en-US";
  const pageId = cleanString5(probe.pageId, 64).toUpperCase() || amazonStorePageIdFromUrl(rawSourceUrl);
  const storeId = cleanString5(probe.storeId, 64).toUpperCase();
  const scopeKey = amazonStoreUrlState(rawSourceUrl);
  const pageState = normalizePageState2(probe.pageState);
  const normalized = records3(probe.cards, 1e3).map((item, index) => normalizeCard(item, { host, locale, sourceUrl: rawSourceUrl, fallbackPosition: index + 1 })).filter((item) => item !== null);
  const merged = mergeItems(normalized);
  const identifiedCount = merged.items.filter((item) => item.asin).length;
  const warnings = [];
  if (!scopeKey || !pageId) warnings.push("invalid_store_scope");
  if (pageState === "ready" && !merged.items.length) warnings.push("ready_without_products");
  if (merged.truncated || identifiedCount >= AMAZON_STORE_PRODUCT_LIMIT) warnings.push("product_limit_reached");
  return {
    schemaVersion: 1,
    source: "amazon-page",
    sourceUrl,
    host,
    ...documentLanguage ? { documentLanguage } : {},
    pageState,
    scopeKey,
    pageId,
    ...storeId ? { storeId } : {},
    brandName: cleanString5(probe.brandName, 256) || "Amazon \u5E97\u94FA",
    pageName: cleanString5(probe.pageName, 256) || "\u5E97\u94FA\u9875\u9762",
    rootFound: probe.rootFound === true,
    scrollY: nonNegativeInteger(probe.scrollY),
    scrollHeight: nonNegativeInteger(probe.scrollHeight),
    viewportHeight: nonNegativeInteger(probe.viewportHeight),
    atBottom: probe.atBottom === true,
    skeletonCount: nonNegativeInteger(probe.skeletonCount),
    showMoreCount: nonNegativeInteger(probe.showMoreCount),
    hotspotCount: nonNegativeInteger(probe.hotspotCount),
    unresolvedHotspotCount: merged.items.filter((item) => !item.asin && item.appearances.some((appearance) => appearance.displayType === "interactive_image")).length,
    items: merged.items,
    truncated: merged.truncated,
    capturedAt,
    warnings
  };
}
function mergeAmazonStoreSnapshots(left, right) {
  if (!left.scopeKey || left.scopeKey !== right.scopeKey) return right;
  const merged = mergeItems([...left.items, ...right.items]);
  const identifiedCount = merged.items.filter((item) => item.asin).length;
  const warnings = mergeUniqueStrings(left.warnings, right.warnings);
  if ((merged.truncated || identifiedCount >= AMAZON_STORE_PRODUCT_LIMIT) && !warnings.includes("product_limit_reached")) warnings.push("product_limit_reached");
  return {
    ...right,
    items: merged.items,
    unresolvedHotspotCount: merged.items.filter((item) => !item.asin && item.appearances.some((appearance) => appearance.displayType === "interactive_image")).length,
    truncated: left.truncated || right.truncated || merged.truncated,
    capturedAt: right.capturedAt,
    warnings
  };
}

// packages/cb/amazon/store/probe.ts
function probeAmazonStoreInPage() {
  const clean = (value, max = 4096) => value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
  const attr = (node, name, max = 8192) => clean(node?.getAttribute(name), max);
  const visibleText = (node, max = 4096) => {
    if (!node) return "";
    let rendered = "";
    if (typeof node.cloneNode === "function") {
      const clone = node.cloneNode(true);
      clone.querySelectorAll('script,style,template,noscript,[hidden],[aria-hidden="true"],.aok-hidden').forEach((item) => item.remove());
      rendered = clone.innerText || clone.textContent || "";
    } else {
      rendered = node.innerText || node.textContent || "";
    }
    const value = clean(rendered, max);
    return /\b(?:function\s*\(|var\s+\w+\s*=|JSON\.parse\(|P\.when\()/.test(value) ? "" : value;
  };
  const unique = (values) => Array.from(new Set(values.filter(Boolean)));
  const asin = (value) => {
    const normalized = clean(value, 64).toUpperCase().replace(/^AMZN1\.ASIN\./u, "");
    return /^[A-Z0-9]{10}$/u.test(normalized) ? normalized : "";
  };
  const asinFromUrl = (value) => {
    try {
      const url2 = new URL(clean(value, 8192), location.href);
      return asin(url2.pathname.match(/\/dp\/(?:product\/)?([A-Z0-9]{10})(?:\/|$)/iu)?.[1]) || asin(url2.pathname.match(/\/(?:gp\/)?product\/([A-Z0-9]{10})(?:\/|$)/iu)?.[1]);
    } catch {
      return "";
    }
  };
  const pageIdFromUrl = (value) => {
    try {
      return clean(new URL(clean(value, 8192), location.href).pathname.match(/\/stores\/page\/([0-9a-f-]{36})(?:\/|$)/iu)?.[1], 64).toUpperCase();
    } catch {
      return "";
    }
  };
  const highestSrcset = (node) => {
    if (!node) return "";
    const candidates = [attr(node, "srcset", 32768), attr(node, "data-srcset", 32768)].flatMap((value) => value.split(",")).map((entry) => {
      const match = entry.trim().match(/^(\S+)\s+([\d.]+)(x|w)$/u);
      if (!match) return null;
      const score = Number(match[2]) || 0;
      return { url: match[1] || "", score: match[3] === "x" ? score * 1e4 : score };
    }).filter((entry) => Boolean(entry?.url)).sort((left, right) => right.score - left.score);
    return candidates[0]?.url || attr(node, "data-src", 8192) || attr(node, "src", 8192);
  };
  const smallestMatchingNode = (root2, selector, pattern) => Array.from(root2.querySelectorAll(selector)).map((node) => ({ node, text: visibleText(node, 1024) })).filter((entry) => pattern.test(entry.text)).sort((left, right) => left.text.length - right.text.length)[0]?.node || null;
  const moneyTokens = (value) => unique(
    Array.from(value.matchAll(/(?:US|S|A|C)?\s*[$£€¥￥]\s*\d[\d.,]*/gu)).map((match) => clean(match[0], 128))
  );
  const cleanTitle = (value) => clean(value, 1024).replace(/^(?:Sponsored Ad\s*-\s*|Image of\s+|See options,?\s*|Add to Cart,?\s*)/iu, "");
  const url = new URL(location.href);
  const root = document.querySelector(".stores-page") || document.querySelector('[class~="stores-page"]');
  const bodyText = visibleText(document.body, 12e3);
  const challenge = Boolean(document.querySelector(
    'form[action*="validateCaptcha"], input[name="cvf_captcha_input"], #captchacharacters'
  )) || /Robot Check|Enter the characters you see below/iu.test(`${document.title} ${bodyText}`);
  const signIn = /\/ap\/(?:signin|register)/iu.test(location.pathname) || Boolean(document.querySelector('form[name="signIn"], #ap_email, #authportal-main-section'));
  const continueGate = !challenge && /Click the button below to continue shopping/iu.test(bodyText);
  const breadcrumbNodes = root ? Array.from(root.querySelectorAll('.breadcrumbs li, [class*="breadcrumbs"] li, [class*="breadcrumbs"] a')) : [];
  const breadcrumbs = unique(breadcrumbNodes.map((node) => visibleText(node, 256))).filter(Boolean);
  const brandLink = root?.querySelector('a[aria-label="brand-logo"], a[aria-label*="brand-logo" i]') || null;
  const navigationLabel = attr(root?.querySelector('[aria-label$=" Navigation Bar"]') || null, "aria-label", 256).replace(/\s+Navigation Bar$/iu, "");
  const brandName = breadcrumbs[0] || navigationLabel || clean(document.title.match(/^Amazon\.com:\s*([^:]+)(?::|$)/iu)?.[1], 256);
  const pageName = breadcrumbs[breadcrumbs.length - 1] || clean(document.title.split(":").pop(), 256) || "\u5E97\u94FA\u9875\u9762";
  const pageId = pageIdFromUrl(location.href);
  const storeId = pageIdFromUrl(attr(brandLink, "href")) || pageId;
  const rows = root ? Array.from(root.querySelectorAll(".stores-row")) : [];
  const sectionFor = (node) => {
    const row = node.closest(".stores-row");
    const rowIndex = row ? Math.max(0, rows.indexOf(row)) : 0;
    const headingSelector = [
      "h1",
      "h2",
      "h3",
      "h4",
      '[role="heading"]',
      '[class*="ProductGrid__title__"]',
      '[class*="ProductCarousel__title__"]',
      '[class*="SectionTitle__"]',
      '[class*="Headline__"]'
    ].join(",");
    const heading = row ? Array.from(row.querySelectorAll(headingSelector)).map((item) => visibleText(item, 256)).find((value) => value.length > 0 && value.length <= 180) || "" : "";
    if (heading) return { title: heading, rowIndex };
    for (let offset = 1; offset <= 2; offset += 1) {
      const previous = rows[rowIndex - offset];
      if (!previous) continue;
      if (previous.querySelector('a[href*="/dp/"], [data-csa-c-item-type="asin"], [data-testid="point-area"]')) break;
      const title = Array.from(previous.querySelectorAll(headingSelector)).map((item) => visibleText(item, 256)).find((value) => value.length > 0 && value.length <= 180) || "";
      if (title) return { title, rowIndex };
    }
    return { title: `\u7B2C ${rowIndex + 1} \u4E2A\u5546\u54C1\u533A\u5757`, rowIndex };
  };
  const displayTypeFor = (node) => {
    const classes = clean(node.className, 2048);
    const testId = attr(node, "data-testid", 256);
    if (testId === "product-grid-item" || /ProductGridItem__/u.test(classes)) return "product_grid";
    if (/ProductCarouselItem__/u.test(classes) || testId === "product-carousel-image") return "product_carousel";
    if (/ProductCard__/u.test(classes) || node.closest('[data-testid="point-area"]')) return "interactive_image";
    if (/EditorialTile__/u.test(classes) || /editorial-tile/iu.test(testId)) return "editorial_product";
    return "unknown";
  };
  const productContainerFor = (node) => node.closest([
    '[data-testid="product-grid-item"]',
    '[class*="ProductCarouselItem__slide__"]',
    '[class*="ProductCard__itemInfo__"]',
    '[data-csa-c-item-type="asin"]',
    '[data-testid="mini-editorial-tile"]',
    '[data-testid="small-editorial-tile"]',
    '[class*="EditorialTile__tile__"]'
  ].join(",")) || node;
  const asinFor = (node, container) => {
    const semantic = node.closest('[data-csa-c-item-type="asin"]') || container;
    return asin(attr(node, "data-click-asin")) || asin(attr(node, "data-asin")) || asin(attr(semantic, "data-csa-c-item-id")) || asin(attr(container, "data-click-asin")) || asin(attr(container, "data-asin")) || asin(attr(container, "data-csa-c-item-id")) || asinFromUrl(attr(node.closest("a[href]"), "href")) || asinFromUrl(attr(container.querySelector('a[href*="/dp/"]'), "href"));
  };
  const extractCard = (input) => {
    const { container } = input;
    const productLinks = Array.from(container.querySelectorAll("a[href]")).filter((node) => asinFromUrl(attr(node, "href")) === input.cardAsin || !input.cardAsin && /\/dp\//iu.test(attr(node, "href")));
    const productLink = productLinks.find((node) => !/^See options/iu.test(
      attr(node, "aria-label") || attr(node, "title") || visibleText(node, 256)
    )) || productLinks[0] || null;
    const titleCandidates = [
      input.hotspotTitle || "",
      ...productLinks.flatMap((node) => [attr(node, "aria-label", 1024), attr(node, "title", 1024)]),
      attr(container.querySelector("img"), "alt", 1024)
    ];
    const titleNodes = Array.from(container.querySelectorAll(
      '[class*="titleText__"], [class*="ProductCard__title__"], [class*="ProductGridItem__title__"]'
    )).map((node) => visibleText(node, 1024));
    const image = Array.from(container.querySelectorAll("img")).find((node) => /Image of|product/i.test(attr(node, "alt"))) || container.querySelector("img");
    const title = [...titleCandidates, ...titleNodes, attr(image, "alt", 1024)].map(cleanTitle).filter((value) => value && !/^(?:Quick look|See options|Add to Cart)$/iu.test(value)).sort((left, right) => right.length - left.length)[0] || "";
    const currentPriceNode = container.querySelector([
      '[class*="ProductGridItem__buyPrice__"]',
      '[class*="ProductCard__buyPrice__"]',
      '[class*="PriceSectionAPEX__main__"] [class*="Price__price__"]:not([class*="strikethrough"])',
      ".a-price:not(.a-text-price) .a-offscreen"
    ].join(","));
    const priceRoot = container.querySelector(
      '[class*="ProductGridItem__price__"], [class*="ProductCard__price__"], .puis-price-instructions-style'
    ) || currentPriceNode;
    const priceText = visibleText(currentPriceNode || priceRoot, 512);
    const currentTokens = moneyTokens(priceText);
    const listPriceNode = container.querySelector(
      '[class*="StrikeThroughPrice__strikePrice__"], [class*="Price__strikethrough__"], .a-price.a-text-price .a-offscreen'
    );
    const unitPriceNode = smallestMatchingNode(container, "span,div", /\(\s*(?:US|S|A|C)?\s*[$£€¥￥].+\/\s*[a-z]/iu);
    const couponNode = smallestMatchingNode(container, "span,div", /\b(?:with coupon|You pay)\b/iu);
    const couponText = visibleText(couponNode, 256);
    const ratingNode = container.querySelector(
      '.a-icon-alt, [class*="review-stars__"], [aria-label*="out of 5 stars" i]'
    );
    const ratingText = attr(ratingNode, "aria-label", 128) || visibleText(ratingNode, 128);
    const reviewNode = container.querySelector('[class*="reviewCount__"]') || smallestMatchingNode(container, "span,a,div", /customer reviews|\bratings?$/iu);
    const reviewText = attr(reviewNode, "aria-label", 256) || visibleText(reviewNode, 256);
    const ratingCountText = clean(
      reviewText.match(/([\d,.]+\s*[KM]?\+?)\s*(?:customer reviews|ratings?)/iu)?.[1] || reviewText,
      128
    );
    const boughtNode = smallestMatchingNode(container, "span,div", /bought in past month/iu);
    const stockNode = smallestMatchingNode(
      container,
      "span,div",
      /left in stock|temporarily out of stock|currently unavailable|out of stock/iu
    );
    const deliveryNodes = Array.from(container.querySelectorAll(
      '[class*="delivery__"], [class*="Delivery__"], .udm-primary-delivery-message, .udm-secondary-delivery-message'
    )).map((node) => visibleText(node, 512)).filter(Boolean);
    if (!deliveryNodes.length) {
      const deliveryNode = smallestMatchingNode(container, "span,div", /\b(?:FREE delivery|Get it by|delivery)\b/iu);
      const text = visibleText(deliveryNode, 512);
      if (text) deliveryNodes.push(text);
    }
    const actionText = Array.from(container.querySelectorAll('button,a[role="button"],.a-button-text')).map((node) => visibleText(node, 256)).map((value) => clean(value.match(/^(Add to Cart|Add to cart|See options|Choose options|Buy now)/iu)?.[1], 128)).find(Boolean) || "";
    const optionNode = productLinks.find((node) => /^See options/iu.test(
      attr(node, "aria-label") || visibleText(node, 256)
    )) || container.querySelector('[class*="variation" i]');
    const rawOptionSummary = clean(attr(optionNode, "aria-label", 256) || visibleText(optionNode, 256), 256);
    const optionSummary = /^Options?:\s*/iu.test(rawOptionSummary) ? clean(rawOptionSummary.replace(/^Options?:\s*/iu, ""), 256) : /^(?:\+?\d+\s+(?:other\s+)?(?:colors?|patterns?|sizes?|styles?|options?))\b/iu.test(rawOptionSummary) ? rawOptionSummary : "";
    const badgeTexts = Array.from(container.querySelectorAll(
      '[class*="Badge__"], [class*="badge__"], [class*="PriceSavings__"], .a-badge-text, .a-color-deal'
    )).map((node) => visibleText(node, 256));
    const imageBadges = Array.from(container.querySelectorAll("img[alt]")).map((node) => attr(node, "alt", 128)).filter((value) => /^(?:Prime|Amazon's Choice|Best Seller)$/iu.test(value));
    const colors = Array.from(container.querySelectorAll('a[aria-label][href*="/dp/"]')).filter((node) => /color|swatch/iu.test(clean(node.className, 512) + clean(node.parentElement?.className, 512))).slice(0, 30).map((node) => ({ label: attr(node, "aria-label", 128), asin: asinFromUrl(attr(node, "href")) || void 0 })).filter((item) => item.label);
    const parameters = Array.from(container.querySelectorAll('[class*="product-specs-view"] > *')).map((node) => {
      const values = Array.from(node.querySelectorAll("span,div")).filter((child) => !child.querySelector("span,div")).map((child) => visibleText(child, 256)).filter((value) => value && !/^[:：]$/u.test(value));
      return { label: values[0] || "", value: values.slice(1).join(" ") };
    }).filter((item) => item.label && item.value && item.label !== item.value);
    return {
      sourceKey: input.sourceKey,
      ...input.hotspotIndex == null ? {} : { hotspotIndex: input.hotspotIndex },
      ...input.cardAsin ? { asin: input.cardAsin } : {},
      title,
      productHref: attr(productLink, "href"),
      mainImage: highestSrcset(image),
      displayType: input.displayType,
      sectionTitle: input.sectionTitle,
      pagePosition: input.pagePosition,
      priceText,
      currentPriceText: currentTokens[0] || "",
      maxPriceText: currentTokens.length > 1 && /[-–—]/u.test(priceText) ? currentTokens[1] || "" : "",
      listPriceText: moneyTokens(visibleText(listPriceNode, 256))[0] || "",
      unitPriceText: moneyTokens(visibleText(unitPriceNode, 256))[0] || "",
      couponText,
      couponPriceText: moneyTokens(clean(couponText.match(/You pay\s+(.+)/iu)?.[1], 256))[0] || "",
      ratingText,
      ratingCountText,
      boughtText: visibleText(boughtNode, 256),
      stockText: visibleText(stockNode, 256),
      deliveryPrimaryText: deliveryNodes[0] || "",
      deliverySecondaryText: deliveryNodes.slice(1).join(" | "),
      actionText,
      optionSummary,
      badges: unique([...badgeTexts, ...imageBadges]).slice(0, 30),
      colors,
      parameters
    };
  };
  const directContainers = [];
  const seenContainers = /* @__PURE__ */ new Set();
  if (root) {
    const strongNodes = Array.from(root.querySelectorAll(
      '[data-csa-c-item-type="asin"], [data-click-asin], [data-asin], a[href*="/dp/"], a[href*="/product/"]'
    ));
    for (const node of strongNodes) {
      const container = productContainerFor(node);
      if (seenContainers.has(container) || container.closest('[data-testid="point-area"]')) continue;
      const cardAsin = asinFor(node, container);
      if (!cardAsin) continue;
      seenContainers.add(container);
      directContainers.push({ node: container, asin: cardAsin });
    }
  }
  const hotspots = root ? Array.from(root.querySelectorAll('[data-testid="point-area"]')) : [];
  const elementOrder = new Map(
    Array.from(root?.querySelectorAll("*") || []).map((node, index) => [node, index])
  );
  const entries = [
    ...directContainers.map((item) => ({ kind: "direct", node: item.node, asin: item.asin })),
    ...hotspots.map((point, hotspotIndex) => {
      const productCard = point.querySelector('[class*="ProductCard__itemInfo__"]');
      return {
        kind: "hotspot",
        node: productCard || point,
        asin: productCard ? asinFor(productCard, productCard) : "",
        hotspotIndex,
        hotspotTitle: attr(point, "title", 1024)
      };
    })
  ].sort((left, right) => (elementOrder.get(left.node) ?? Number.MAX_SAFE_INTEGER) - (elementOrder.get(right.node) ?? Number.MAX_SAFE_INTEGER));
  const occurrence = /* @__PURE__ */ new Map();
  const seenProductAsins = /* @__PURE__ */ new Set();
  let unresolvedCardCount = 0;
  const cards = [];
  for (const [index, entry] of entries.entries()) {
    if (cards.length >= 1e3) break;
    if (entry.asin && seenProductAsins.size >= 500 && !seenProductAsins.has(entry.asin)) continue;
    if (!entry.asin && unresolvedCardCount >= 120) continue;
    if (entry.asin) seenProductAsins.add(entry.asin);
    else unresolvedCardCount += 1;
    const section = sectionFor(entry.node);
    const displayType = entry.kind === "hotspot" ? "interactive_image" : displayTypeFor(entry.node);
    const occurrenceKey = `${section.rowIndex}|${displayType}|${entry.asin || "page-only"}`;
    const nextOccurrence = (occurrence.get(occurrenceKey) || 0) + 1;
    occurrence.set(occurrenceKey, nextOccurrence);
    const sourceKey = entry.kind === "hotspot" ? `hotspot:${section.rowIndex}:${entry.hotspotIndex}` : `direct:${section.rowIndex}:${displayType}:${entry.asin}:${nextOccurrence}`;
    cards.push(extractCard({
      container: entry.node,
      cardAsin: entry.asin,
      sourceKey,
      displayType,
      sectionTitle: section.title,
      pagePosition: index + 1,
      ...entry.hotspotIndex == null ? {} : { hotspotIndex: entry.hotspotIndex },
      ...entry.hotspotTitle ? { hotspotTitle: entry.hotspotTitle } : {}
    }));
  }
  const scrolling = document.scrollingElement || document.documentElement;
  const scrollY = Math.max(0, Math.round(window.scrollY || scrolling.scrollTop || 0));
  const viewportHeight = Math.max(0, Math.round(window.innerHeight || document.documentElement.clientHeight || 0));
  const scrollHeight = Math.max(
    Math.round(scrolling.scrollHeight || 0),
    Math.round(document.documentElement.scrollHeight || 0),
    Math.round(document.body?.scrollHeight || 0)
  );
  const skeletonCount = root ? root.querySelectorAll(
    '[class*="skeleton"], [class*="Skeleton"], [data-testid*="skeleton"], [data-testid*="Skeleton"]'
  ).length : 0;
  const showMoreCount = root ? Array.from(root.querySelectorAll('button,[role="button"]')).filter((node) => /^Show more$/iu.test(visibleText(node, 128)) && !node.hasAttribute("disabled")).length : 0;
  let pageState = "loading";
  if (challenge) pageState = "challenge";
  else if (signIn) pageState = "sign_in_required";
  else if (continueGate) pageState = "continue_gate";
  else if (!root && document.readyState === "complete") pageState = "extract_failed";
  else if (cards.length > 0) pageState = "ready";
  else if (root && skeletonCount === 0 && document.readyState === "complete") pageState = "empty";
  return {
    href: location.href,
    documentLanguage: clean(document.documentElement.lang, 64),
    pageState,
    pageId,
    storeId,
    brandName,
    pageName,
    rootFound: Boolean(root),
    scrollY,
    scrollHeight,
    viewportHeight,
    atBottom: scrollHeight > 0 && scrollY + viewportHeight >= scrollHeight - 120,
    skeletonCount,
    showMoreCount,
    hotspotCount: hotspots.length,
    cards
  };
}
var AMAZON_STORE_PROBE_JS = `(${probeAmazonStoreInPage.toString()})()`;

// packages/cb/amazon/store/action-handler.ts
var AMAZON_STORE_SCROLL_TIMEOUT_MS = 1e4;
var AMAZON_STORE_CLICK_TIMEOUT_MS = 1e4;
var AMAZON_STORE_COLLECTION_TIMEOUT_MS = 9e4;
var AMAZON_STORE_SCROLL_SETTLE_MS = 120;
var AMAZON_STORE_SCROLL_VIEWPORT_RATIO = 2;
var AMAZON_STORE_MAX_SCROLLS = 120;
var AMAZON_STORE_MAX_SHOW_MORE_CLICKS = 12;
var AMAZON_STORE_MAX_HOTSPOTS = 120;
var AMAZON_STORE_BOTTOM_STABLE_READS = 2;
var AMAZON_STORE_SHOW_MORE_MARKER = "data-dabi-amazon-store-show-more";
var AMAZON_STORE_SHOW_MORE_ATTEMPTED = "data-dabi-amazon-store-show-more-attempted";
var AMAZON_STORE_HOTSPOT_MARKER = "data-dabi-amazon-store-hotspot";
var ACTION_LIFECYCLE_ERROR_CODES2 = /* @__PURE__ */ new Set([
  "ACTION_TARGET_DESTROYED",
  "ACTION_REQUESTER_DESTROYED",
  "ACTION_TARGET_MISMATCH",
  "ACTION_CANCELLED"
]);
var activeCollections2 = /* @__PURE__ */ new Map();
function record6(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function cleanString6(value, max = 4096) {
  return value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
}
function positiveInteger4(value, fallback, max = AMAZON_STORE_PRODUCT_LIMIT) {
  const number = Math.floor(Number(value));
  return Number.isFinite(number) && number > 0 ? Math.min(number, max) : fallback;
}
function optionsFromPayload2(value) {
  const payload = record6(value);
  if (!payload) return null;
  const scopeKey = cleanString6(payload.scopeKey, 1024);
  const pageId = cleanString6(payload.pageId, 64).toUpperCase();
  if (!scopeKey || !pageId) return null;
  return {
    scopeKey,
    pageId,
    productLimit: positiveInteger4(payload.productLimit, AMAZON_STORE_PRODUCT_LIMIT)
  };
}
function rethrowActionLifecycleError2(error) {
  const errorCode = cleanString6(record6(error)?.errorCode, 64);
  if (ACTION_LIFECYCLE_ERROR_CODES2.has(errorCode)) throw error;
}
function pause3(milliseconds, signal) {
  if (signal.aborted) return Promise.resolve(false);
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve(true);
    }, milliseconds);
    const onAbort = () => {
      clearTimeout(timer);
      resolve(false);
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}
async function readLiveSnapshot2(fallbackUrl) {
  return normalizeAmazonStoreProbe(await (0, import_plugins4.evalPage)(AMAZON_STORE_PROBE_JS), fallbackUrl);
}
async function tryReadLiveSnapshot2(fallbackUrl) {
  try {
    return await readLiveSnapshot2(fallbackUrl);
  } catch (error) {
    rethrowActionLifecycleError2(error);
    return null;
  }
}
function scopeMatches2(snapshot, options) {
  return snapshot.scopeKey === options.scopeKey && snapshot.pageId === options.pageId && isAmazonStoreUrl(snapshot.sourceUrl);
}
function collectionSignature(snapshot) {
  return [
    snapshot.items.length,
    snapshot.scrollHeight,
    snapshot.skeletonCount,
    snapshot.showMoreCount,
    snapshot.hotspotCount
  ].join("|");
}
function identifiedItems(snapshot) {
  return snapshot.items.filter((item) => Boolean(item.asin));
}
async function markNextShowMore(token) {
  try {
    const raw = await import_plugins4.browser.eval(`(() => {
      const root = document.querySelector('.stores-page') || document.querySelector('[class~="stores-page"]');
      if (!root) return false;
      const marker = ${JSON.stringify(AMAZON_STORE_SHOW_MORE_MARKER)};
      const attempted = ${JSON.stringify(AMAZON_STORE_SHOW_MORE_ATTEMPTED)};
      root.querySelectorAll('[' + marker + ']').forEach(node => node.removeAttribute(marker));
      const clean = value => String(value || '').replace(/\\s+/g, ' ').trim();
      const target = Array.from(root.querySelectorAll('button,[role="button"]')).find(node => (
        /^Show more$/i.test(clean(node.textContent))
        && !node.hasAttribute('disabled')
        && node.getAttribute(attempted) !== 'true'
      ));
      if (!target) return false;
      target.setAttribute(marker, ${JSON.stringify(token)});
      target.setAttribute(attempted, 'true');
      return true;
    })()`);
    return raw === true;
  } catch (error) {
    rethrowActionLifecycleError2(error);
    return false;
  }
}
async function markHotspot(index, token) {
  try {
    const raw = await import_plugins4.browser.eval(`(() => {
      const root = document.querySelector('.stores-page') || document.querySelector('[class~="stores-page"]');
      if (!root) return false;
      const marker = ${JSON.stringify(AMAZON_STORE_HOTSPOT_MARKER)};
      root.querySelectorAll('[' + marker + ']').forEach(node => node.removeAttribute(marker));
      const points = Array.from(root.querySelectorAll('[data-testid="point-area"]'));
      const point = points[${index}];
      if (!point) return false;
      point.setAttribute(marker, ${JSON.stringify(token)});
      return true;
    })()`);
    return raw === true;
  } catch (error) {
    rethrowActionLifecycleError2(error);
    return false;
  }
}
async function restoreScrollPosition(scrollY, pageId) {
  try {
    await import_plugins4.browser.eval(`(() => {
      const currentPageId = location.pathname.match(/\\/stores\\/page\\/([0-9a-f-]{36})(?:\\/|$)/i)?.[1]?.toUpperCase() || '';
      if (currentPageId !== ${JSON.stringify(pageId)}) return false;
      window.scrollTo(0, ${Math.max(0, Math.round(scrollY))});
      return true;
    })()`);
  } catch (error) {
    rethrowActionLifecycleError2(error);
  }
}
function unresolvedHotspots(snapshot) {
  const result = /* @__PURE__ */ new Map();
  for (const item of snapshot.items) {
    if (item.asin) continue;
    for (const appearance of item.appearances) {
      if (appearance.displayType !== "interactive_image" || appearance.hotspotIndex == null) continue;
      result.set(appearance.sourceKey, {
        sourceKey: appearance.sourceKey,
        hotspotIndex: appearance.hotspotIndex
      });
    }
  }
  return Array.from(result.values()).slice(0, AMAZON_STORE_MAX_HOTSPOTS);
}
function sourceResolved(snapshot, sourceKey) {
  return snapshot.items.some((item) => item.asin && item.sourceKeys.includes(sourceKey));
}
async function expandHotspotProducts(input) {
  let merged = input.snapshot;
  const hotspots = unresolvedHotspots(merged);
  for (const [position, hotspot] of hotspots.entries()) {
    if (identifiedItems(merged).length >= input.options.productLimit) break;
    if (Date.now() - input.startedAt >= AMAZON_STORE_COLLECTION_TIMEOUT_MS) break;
    if (input.signal.aborted) return "cancelled";
    (0, import_plugins4.updateActionStatus)({
      phase: "running",
      progress: Math.min(86, 72 + Math.round((position + 1) / Math.max(1, hotspots.length) * 14)),
      message: `\u6B63\u5728\u8BFB\u53D6\u573A\u666F\u56FE\u4E2D\u7684\u5546\u54C1 ${position + 1}/${hotspots.length}`
    });
    const token = `h-${Date.now()}-${position}-${Math.floor(Math.random() * 1e6)}`;
    if (!await markHotspot(hotspot.hotspotIndex, token)) continue;
    try {
      await import_plugins4.browser.click(
        { selector: `[${AMAZON_STORE_HOTSPOT_MARKER}="${token}"]` },
        { timeoutMs: AMAZON_STORE_CLICK_TIMEOUT_MS, humanize: true, scrollIntoView: true }
      );
    } catch (error) {
      rethrowActionLifecycleError2(error);
      continue;
    }
    for (let read = 0; read < 6; read += 1) {
      if (!await pause3(220, input.signal)) return "cancelled";
      const live = await tryReadLiveSnapshot2(merged.sourceUrl);
      if (!live) continue;
      if (!scopeMatches2(live, input.options)) return "scope_changed";
      if (live.pageState === "challenge" || live.pageState === "continue_gate" || live.pageState === "sign_in_required") return live.scopeKey === merged.scopeKey ? live : "scope_changed";
      merged = mergeAmazonStoreSnapshots(merged, live);
      if (sourceResolved(merged, hotspot.sourceKey)) break;
    }
  }
  return merged;
}
async function collectCurrentPage(input) {
  const startedAt = Date.now();
  let live = input.initial;
  let merged = input.initial;
  let stableBottomReads = 0;
  let lastSignature = "";
  let showMoreClicks = 0;
  try {
    for (let attempt = 0; attempt < AMAZON_STORE_MAX_SCROLLS; attempt += 1) {
      if (input.signal.aborted) return "cancelled";
      if (identifiedItems(merged).length >= input.options.productLimit) {
        merged = {
          ...merged,
          truncated: true,
          warnings: Array.from(/* @__PURE__ */ new Set([...merged.warnings, "product_limit_reached"]))
        };
        break;
      }
      if (Date.now() - startedAt >= AMAZON_STORE_COLLECTION_TIMEOUT_MS) break;
      const signature = collectionSignature(live);
      if (live.atBottom && live.skeletonCount === 0) {
        stableBottomReads = signature === lastSignature ? stableBottomReads + 1 : 0;
        if (stableBottomReads >= AMAZON_STORE_BOTTOM_STABLE_READS) {
          if (live.showMoreCount > 0 && showMoreClicks < AMAZON_STORE_MAX_SHOW_MORE_CLICKS) {
            const token = `m-${Date.now()}-${showMoreClicks}-${Math.floor(Math.random() * 1e6)}`;
            if (await markNextShowMore(token)) {
              try {
                await import_plugins4.browser.click(
                  { selector: `[${AMAZON_STORE_SHOW_MORE_MARKER}="${token}"]` },
                  { timeoutMs: AMAZON_STORE_CLICK_TIMEOUT_MS, humanize: true, scrollIntoView: true }
                );
                showMoreClicks += 1;
                stableBottomReads = 0;
                lastSignature = "";
                if (!await pause3(320, input.signal)) return "cancelled";
                continue;
              } catch (error) {
                rethrowActionLifecycleError2(error);
              }
            }
          }
          break;
        }
      } else {
        stableBottomReads = 0;
      }
      lastSignature = signature;
      (0, import_plugins4.updateActionStatus)({
        phase: "running",
        progress: Math.min(70, 10 + Math.round(identifiedItems(merged).length / input.options.productLimit * 50) + Math.min(10, attempt)),
        message: `\u6B63\u5728\u5411\u4E0B\u8BFB\u53D6\u5F53\u524D\u9875\u9762\uFF0C\u5DF2\u6574\u7406 ${identifiedItems(merged).length} \u4E2A\u5546\u54C1`
      });
      const scrollDelta = Math.max(
        1200,
        Math.min(3200, Math.round((live.viewportHeight || 900) * AMAZON_STORE_SCROLL_VIEWPORT_RATIO))
      );
      try {
        await import_plugins4.browser.scroll({ deltaY: scrollDelta, humanize: true }, { timeoutMs: AMAZON_STORE_SCROLL_TIMEOUT_MS });
      } catch (error) {
        rethrowActionLifecycleError2(error);
      }
      if (!await pause3(AMAZON_STORE_SCROLL_SETTLE_MS, input.signal)) return "cancelled";
      const next = await tryReadLiveSnapshot2(live.sourceUrl);
      if (!next) continue;
      if (!scopeMatches2(next, input.options)) return "scope_changed";
      if (next.pageState === "challenge" || next.pageState === "continue_gate" || next.pageState === "sign_in_required") return next;
      live = next;
      merged = mergeAmazonStoreSnapshots(merged, next);
    }
    const expanded = await expandHotspotProducts({
      snapshot: merged,
      options: input.options,
      signal: input.signal,
      startedAt
    });
    if (expanded === "cancelled" || expanded === "scope_changed") return expanded;
    if (identifiedItems(expanded).length >= input.options.productLimit) {
      return {
        ...expanded,
        truncated: true,
        warnings: Array.from(/* @__PURE__ */ new Set([...expanded.warnings, "product_limit_reached"]))
      };
    }
    return expanded;
  } finally {
    await restoreScrollPosition(input.initial.scrollY, input.initial.pageId).catch(() => void 0);
  }
}
function pad3(value) {
  return String(value).padStart(2, "0");
}
function workspaceDate3(date = /* @__PURE__ */ new Date()) {
  return `${date.getFullYear()}${pad3(date.getMonth() + 1)}${pad3(date.getDate())}`;
}
function safeSegment2(value, fallback) {
  const normalized = value.replace(/[\\/:*?"<>|\u0000-\u001f]/gu, " ").replace(/\s+/gu, " ").replace(/^\.+|\.+$/gu, "").trim().slice(0, 100);
  return normalized || fallback;
}
function outputRoot2(snapshot) {
  return [
    "Amazon",
    "\u5E97\u94FA",
    `${safeSegment2(snapshot.brandName, "Amazon\u5E97\u94FA")}-${safeSegment2(snapshot.pageName, "\u5E97\u94FA\u9875\u9762")}`,
    workspaceDate3()
  ].join("/");
}
function displayTypeLabel(value) {
  if (value === "product_grid") return "\u5546\u54C1\u7F51\u683C";
  if (value === "product_carousel") return "\u6A2A\u5411\u5546\u54C1\u680F";
  if (value === "editorial_product") return "\u4E13\u9898\u5546\u54C1\u5757";
  if (value === "interactive_image") return "\u573A\u666F\u56FE\u5546\u54C1\u70B9";
  return "\u5176\u4ED6\u5546\u54C1\u6A21\u5757";
}
function amazonStoreProductsTable(snapshot, items = snapshot.items) {
  const exportItems = items.filter((item) => Boolean(item.asin)).slice(0, AMAZON_STORE_PRODUCT_LIMIT);
  const columns = [
    { key: "sequence", header: "\u5E8F\u53F7", format: "integer" },
    { key: "asin", header: "ASIN", format: "text" },
    { key: "title", header: "\u5546\u54C1\u6807\u9898", format: "text" },
    { key: "identificationStatus", header: "\u5546\u54C1\u8BC6\u522B\u72B6\u6001", format: "text" },
    { key: "currentPrice", header: "\u5F53\u524D\u4EF7", format: "number", decimals: 2 },
    { key: "maxPrice", header: "\u6700\u9AD8\u4EF7", format: "number", decimals: 2 },
    { key: "priceText", header: "\u4EF7\u683C\u539F\u6587", format: "text" },
    { key: "currency", header: "\u5E01\u79CD", format: "text" },
    { key: "listPrice", header: "\u5212\u7EBF\u4EF7", format: "number", decimals: 2 },
    { key: "unitPrice", header: "\u5355\u4F4D\u4EF7", format: "text" },
    { key: "couponText", header: "\u4F18\u60E0\u4FE1\u606F", format: "text" },
    { key: "rating", header: "\u8BC4\u5206", format: "number", decimals: 1 },
    { key: "ratingCount", header: "\u8BC4\u4EF7\u6570", format: "integer" },
    { key: "ratingCountText", header: "\u8BC4\u4EF7\u6570\u539F\u6587", format: "text" },
    { key: "boughtText", header: "\u8FD1\u4E00\u4E2A\u6708\u8D2D\u4E70\u91CF", format: "text" },
    { key: "stockText", header: "\u5E93\u5B58\u63D0\u793A", format: "text" },
    { key: "delivery", header: "\u914D\u9001\u4FE1\u606F", format: "text" },
    { key: "actionText", header: "\u8D2D\u4E70\u65B9\u5F0F", format: "text" },
    { key: "parameters", header: "\u53C2\u6570", format: "text" },
    { key: "badges", header: "\u5546\u54C1\u6807\u7B7E", format: "text" },
    { key: "mainImage", header: "\u5546\u54C1\u4E3B\u56FE", format: "text" },
    { key: "canonicalUrl", header: "\u5546\u54C1\u94FE\u63A5", format: "text" },
    { key: "brandName", header: "\u5E97\u94FA\u54C1\u724C", format: "text" },
    { key: "pageName", header: "\u5E97\u94FA\u9875\u9762", format: "text" },
    { key: "sourceUrl", header: "\u9875\u9762\u94FE\u63A5", format: "text" },
    { key: "displayTypes", header: "\u5C55\u793A\u5F62\u5F0F", format: "text" }
  ];
  return {
    fileName: `${safeSegment2(snapshot.brandName, "Amazon\u5E97\u94FA")}_${safeSegment2(snapshot.pageName, "\u5E97\u94FA\u9875\u9762")}_\u5546\u54C1\u5217\u8868`,
    columns,
    rows: exportItems.map((item, index) => {
      const appearances = [...item.appearances].sort((left, right) => left.pagePosition - right.pagePosition);
      return {
        sequence: index + 1,
        asin: item.asin,
        title: item.title,
        identificationStatus: "\u5DF2\u8BC6\u522B ASIN",
        currentPrice: item.currentPrice?.amount ?? null,
        maxPrice: item.maxPrice?.amount ?? null,
        priceText: item.priceText ?? "",
        currency: item.currentPrice?.currency || item.maxPrice?.currency || item.listPrice?.currency || "",
        listPrice: item.listPrice?.amount ?? null,
        unitPrice: item.unitPrice?.display ?? "",
        couponText: item.couponText ?? "",
        rating: item.rating ?? null,
        ratingCount: item.ratingCount ?? null,
        ratingCountText: item.ratingCountText ?? "",
        boughtText: item.boughtText ?? "",
        stockText: item.stockText ?? "",
        delivery: [item.deliveryPrimaryText, item.deliverySecondaryText].filter(Boolean).join(" | "),
        actionText: item.actionText ?? "",
        parameters: item.parameters.map((parameter) => `${parameter.label}: ${parameter.value}`).join("\uFF1B"),
        badges: item.badges.join(" | "),
        mainImage: item.mainImage ?? "",
        canonicalUrl: item.canonicalUrl ?? "",
        brandName: snapshot.brandName,
        pageName: snapshot.pageName,
        sourceUrl: snapshot.sourceUrl,
        displayTypes: Array.from(new Set(appearances.map((appearance) => displayTypeLabel(appearance.displayType)))).join(" | ")
      };
    })
  };
}
function errorResult3(runId, errorCode, message) {
  return { status: "error", runId, errorCode, message };
}
function doneResult3(runId, result, count, message) {
  return {
    status: "done",
    runId,
    count,
    collectedCount: count,
    outputFiles: result.saved.map((item) => item.path),
    fileIds: result.saved.map((item) => item.fileId).filter((item) => Boolean(item)),
    dataDir: result.dataDir,
    message
  };
}
var runAmazonStoreAction = async (context) => {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  if (context.capability === AMAZON_STORE_CANCEL_CAPABILITY) {
    if (context.tabId == null) return errorResult3(runId, "NO_TARGET", "\u6CA1\u6709\u627E\u5230\u6B63\u5728\u6574\u7406\u7684 Amazon \u5E97\u94FA\u9875");
    const active2 = activeCollections2.get(context.tabId);
    if (!active2) return errorResult3(runId, "ACTION_NOT_RUNNING", "\u5F53\u524D\u5E97\u94FA\u9875\u9762\u6574\u7406\u5DF2\u7ECF\u7ED3\u675F");
    active2.controller.abort();
    await active2.finished;
    return { status: "done", runId, message: "\u5DF2\u505C\u6B62" };
  }
  if (context.capability !== AMAZON_STORE_EXPORT_PRODUCTS_CAPABILITY) {
    return errorResult3(runId, "ACTION_NOT_SUPPORTED", "\u5F53\u524D Amazon \u5E97\u94FA\u9875\u4E0D\u652F\u6301\u8FD9\u4E2A\u64CD\u4F5C");
  }
  if (context.tabId == null) return errorResult3(runId, "NO_TARGET", "\u6CA1\u6709\u627E\u5230\u8981\u6574\u7406\u7684 Amazon \u5E97\u94FA\u9875");
  if (activeCollections2.has(context.tabId)) {
    return errorResult3(runId, "ACTION_ALREADY_RUNNING", "\u5F53\u524D Amazon \u5E97\u94FA\u9875\u5DF2\u6709\u6574\u7406\u4EFB\u52A1\u6B63\u5728\u8FD0\u884C");
  }
  const options = optionsFromPayload2(context.payload);
  if (!options) return errorResult3(runId, "BAD_PAYLOAD", "\u7F3A\u5C11\u6709\u6548\u7684 Amazon \u5E97\u94FA\u9875\u9762\u8303\u56F4");
  const initial = await readLiveSnapshot2(context.url);
  if (initial.pageState === "challenge" || initial.pageState === "continue_gate") {
    return errorResult3(runId, "AMAZON_STORE_CHALLENGE", "\u9875\u9762\u9700\u8981\u5B8C\u6210\u9A8C\u8BC1\uFF0C\u5B8C\u6210\u540E\u53EF\u91CD\u8BD5");
  }
  if (initial.pageState === "sign_in_required") {
    return errorResult3(runId, "AMAZON_STORE_SIGN_IN_REQUIRED", "\u6B64\u5185\u5BB9\u9700\u8981\u5148\u767B\u5F55 Amazon");
  }
  if (!initial.rootFound || initial.pageState === "extract_failed") {
    return errorResult3(runId, "AMAZON_STORE_NOT_READY", "\u5F53\u524D\u5E97\u94FA\u9875\u9762\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5");
  }
  if (!scopeMatches2(initial, options)) {
    return errorResult3(runId, "AMAZON_STORE_SCOPE_CHANGED", "\u5F53\u524D\u5E97\u94FA\u9875\u9762\u5DF2\u7ECF\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C");
  }
  const controller = new AbortController();
  let finish;
  const finished = new Promise((resolve) => {
    finish = resolve;
  });
  const active = { controller, finished, finish };
  activeCollections2.set(context.tabId, active);
  try {
    (0, import_plugins4.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D Amazon \u5E97\u94FA\u9875\u9762", progress: 8 });
    const collected = await collectCurrentPage({ initial, options, signal: controller.signal });
    if (collected === "cancelled") return errorResult3(runId, "ACTION_CANCELLED", "\u52A8\u4F5C\u5DF2\u53D6\u6D88");
    if (collected === "scope_changed") {
      return errorResult3(runId, "AMAZON_STORE_SCOPE_CHANGED", "\u5F53\u524D\u5E97\u94FA\u9875\u9762\u5DF2\u7ECF\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C");
    }
    if (collected.pageState === "challenge" || collected.pageState === "continue_gate") {
      return errorResult3(runId, "AMAZON_STORE_CHALLENGE", "\u9875\u9762\u9700\u8981\u5B8C\u6210\u9A8C\u8BC1\uFF0C\u5B8C\u6210\u540E\u53EF\u91CD\u8BD5");
    }
    if (collected.pageState === "sign_in_required") {
      return errorResult3(runId, "AMAZON_STORE_SIGN_IN_REQUIRED", "\u6B64\u5185\u5BB9\u9700\u8981\u5148\u767B\u5F55 Amazon");
    }
    const items = identifiedItems(collected).slice(0, options.productLimit);
    if (!items.length) {
      return errorResult3(runId, "AMAZON_STORE_PRODUCTS_EMPTY", "\u5F53\u524D\u5E97\u94FA\u9875\u9762\u6CA1\u6709\u8BFB\u53D6\u5230\u53EF\u4FDD\u5B58\u7684\u5B8C\u6574\u5546\u54C1");
    }
    if (controller.signal.aborted) return errorResult3(runId, "ACTION_CANCELLED", "\u52A8\u4F5C\u5DF2\u53D6\u6D88");
    if (activeCollections2.get(context.tabId) === active) activeCollections2.delete(context.tabId);
    active.finish();
    (0, import_plugins4.updateActionStatus)({ phase: "running", message: `\u6B63\u5728\u4FDD\u5B58 ${items.length} \u4E2A\u9875\u9762\u5546\u54C1`, progress: 90 });
    const result = await (0, import_plugins4.saveCSV)({
      path: outputRoot2(collected),
      tables: [amazonStoreProductsTable(collected, items)],
      resourceCacheMetadata: {
        brandName: collected.brandName,
        pageName: collected.pageName,
        pageId: collected.pageId,
        count: items.length,
        productLimit: options.productLimit,
        reachedLimit: collected.truncated || items.length >= options.productLimit,
        unresolvedHotspots: collected.unresolvedHotspotCount,
        capturedAt: collected.capturedAt
      }
    });
    if (!result.ok || !result.saved.length) {
      return errorResult3(runId, "AMAZON_STORE_SAVE_FAILED", "\u5E97\u94FA\u9875\u9762\u5546\u54C1\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    }
    const limitMessage = collected.truncated || items.length >= options.productLimit ? `\uFF0C\u5DF2\u8FBE\u5230\u5355\u9875 ${options.productLimit} \u4E2A\u4E0A\u9650` : "";
    const unresolvedMessage = collected.unresolvedHotspotCount ? `\uFF1B\u53E6\u6709 ${collected.unresolvedHotspotCount} \u4E2A\u573A\u666F\u56FE\u5546\u54C1\u672A\u8BC6\u522B\u5230 ASIN\uFF0C\u5DF2\u5FFD\u7565` : "";
    return doneResult3(runId, result, items.length, `\u5DF2\u5BFC\u51FA ${items.length} \u4E2A\u9875\u9762\u5546\u54C1${limitMessage}${unresolvedMessage}`);
  } finally {
    if (activeCollections2.get(context.tabId) === active) activeCollections2.delete(context.tabId);
    active.finish();
  }
};

// packages/cb/amazon/store/viewmodel.ts
function stableHash2(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}
function blockedMessage2(snapshot) {
  if (snapshot.pageState === "challenge" || snapshot.pageState === "continue_gate") {
    return { title: "\u9700\u8981\u5B8C\u6210\u9875\u9762\u9A8C\u8BC1", message: "\u8BF7\u5148\u5728 Amazon \u9875\u9762\u5B8C\u6210\u9A8C\u8BC1\uFF0C\u7136\u540E\u91CD\u8BD5\u3002", tone: "warning" };
  }
  if (snapshot.pageState === "sign_in_required") {
    return { title: "\u9700\u8981\u767B\u5F55 Amazon", message: "\u8BF7\u5148\u5728\u9875\u9762\u767B\u5F55 Amazon\uFF0C\u7136\u540E\u91CD\u8BD5\u3002", tone: "warning" };
  }
  if (snapshot.pageState === "extract_failed") {
    return { title: "\u5E97\u94FA\u9875\u9762\u8BFB\u53D6\u5931\u8D25", message: "\u5F53\u524D\u5E97\u94FA\u9875\u9762\u6CA1\u6709\u7A33\u5B9A\u663E\u793A\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5\u3002", tone: "danger" };
  }
  return null;
}
function exportAction(snapshot) {
  return {
    id: "export-store-products",
    type: "export",
    label: "\u4E0B\u8F7D",
    capability: AMAZON_STORE_EXPORT_PRODUCTS_CAPABILITY,
    tooltip: `\u81EA\u52A8\u8BFB\u53D6\u5F53\u524D\u9875\u9762\u5E76\u5BFC\u51FA\uFF0C\u6700\u591A ${AMAZON_STORE_PRODUCT_LIMIT} \u4E2A\u5546\u54C1`,
    payload: {
      scopeKey: snapshot.scopeKey,
      pageId: snapshot.pageId,
      productLimit: AMAZON_STORE_PRODUCT_LIMIT
    },
    metadata: {
      cacheResourceKind: "amazon-store.products.csv",
      cacheSourceIdentity: `scope:${stableHash2(snapshot.scopeKey)}:limit:${AMAZON_STORE_PRODUCT_LIMIT}`,
      cacheLabel: `${snapshot.pageName} \u5546\u54C1\u4FE1\u606F`,
      interactionNotice: true,
      blockInteraction: true,
      cancelCapability: AMAZON_STORE_CANCEL_CAPABILITY,
      cancelActionId: AMAZON_STORE_CANCEL_ACTION_ID,
      silentCancelErrorCodes: "ACTION_CANCELLED",
      silentCancelMessages: "\u52A8\u4F5C\u5DF2\u53D6\u6D88",
      runningLabel: "\u4E0B\u8F7D\u4E2D",
      runningMessage: `\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u5E97\u94FA\u9875\u9762\uFF0C\u6700\u591A\u6574\u7406 ${AMAZON_STORE_PRODUCT_LIMIT} \u4E2A\u5546\u54C1`,
      doneLabel: "\u9884\u89C8",
      doneTooltip: "\u5DF2\u4E0B\u8F7D\u5E97\u94FA\u9875\u9762\u5546\u54C1\uFF0C\u70B9\u51FB\u9884\u89C8",
      errorLabel: "\u91CD\u8BD5",
      errorTooltip: "\u70B9\u51FB\u91CD\u65B0\u4E0B\u8F7D\u5E97\u94FA\u9875\u9762\u5546\u54C1",
      initialProgress: 8,
      productLimit: AMAZON_STORE_PRODUCT_LIMIT
    }
  };
}
function buildAmazonStoreResult(snapshot, browserTitle) {
  const blocked = blockedMessage2(snapshot);
  const action = exportAction(snapshot);
  const canExport = snapshot.rootFound && !blocked;
  const resources = canExport ? [{
    id: "amazon-store:products",
    title: "\u5546\u54C1\u5217\u8868",
    type: "data-table",
    previewable: true,
    actions: [action],
    metadata: { cardActionId: action.id, doneAction: "preview" }
  }] : [];
  const sections = [];
  if (blocked) {
    sections.push({ kind: "status", id: "amazon-store-status", ...blocked });
  } else if (snapshot.pageState === "loading") {
    sections.push({
      kind: "status",
      id: "amazon-store-loading",
      title: "\u9875\u9762\u5546\u54C1\u4ECD\u5728\u52A0\u8F7D",
      message: "\u4E0B\u8F7D\u65F6\u4F1A\u7EE7\u7EED\u5411\u4E0B\u8BFB\u53D6\u5F53\u524D\u9875\u9762\uFF0C\u5E76\u7B49\u5F85\u5546\u54C1\u663E\u793A\u5B8C\u6574\u3002",
      tone: "neutral"
    });
  } else if (snapshot.pageState === "empty") {
    sections.push({
      kind: "status",
      id: "amazon-store-empty",
      title: "\u5F53\u524D\u533A\u57DF\u8FD8\u6CA1\u6709\u663E\u793A\u5546\u54C1",
      message: "\u53EF\u4EE5\u70B9\u51FB\u4E0B\u8F7D\uFF0C\u7CFB\u7EDF\u4F1A\u7EE7\u7EED\u68C0\u67E5\u5F53\u524D\u9875\u9762\u7684\u540E\u7EED\u5185\u5BB9\u3002",
      tone: "neutral"
    });
  }
  if (resources.length) {
    sections.push({
      kind: "resources",
      id: "amazon-store-resources",
      title: "\u8D44\u6E90/\u6570\u636E",
      resourceIds: resources.map((item) => item.id)
    });
  }
  const storeIdentity = snapshot.storeId || snapshot.brandName.toLocaleLowerCase();
  const entityKey = `amazon:store:${snapshot.host}:${stableHash2(storeIdentity)}`;
  const datasetKey = `amazon:store-page:${stableHash2(snapshot.scopeKey)}`;
  const unresolved = snapshot.unresolvedHotspotCount;
  const identifiedCount = snapshot.items.filter((item) => item.asin).length;
  const message = blocked?.message || [
    `\u6B63\u5728\u67E5\u770B Amazon \u5E97\u94FA\u300C**${snapshot.brandName}**\u300D\u7684\u300C**${snapshot.pageName}**\u300D\u9875\u9762\u3002`,
    identifiedCount ? `\u5F53\u524D\u5DF2\u7ECF\u663E\u793A ${identifiedCount} \u4E2A\u53EF\u8BC6\u522B\u5546\u54C1\u3002` : "\u5F53\u524D\u533A\u57DF\u8FD8\u6CA1\u6709\u7A33\u5B9A\u663E\u793A\u5B8C\u6574\u5546\u54C1\u3002",
    unresolved ? `\u5176\u4E2D\u6709 ${unresolved} \u4E2A\u573A\u666F\u56FE\u5546\u54C1\u70B9\u5C1A\u672A\u5C55\u5F00\uFF0C\u4E0B\u8F7D\u65F6\u4F1A\u7EE7\u7EED\u8BFB\u53D6\u3002` : "",
    `\u4E0B\u8F7D\u65F6\u53EA\u6574\u7406\u5F53\u524D\u9875\u9762\uFF0C\u81EA\u52A8\u5904\u7406\u6EDA\u52A8\u52A0\u8F7D\uFF0C\u6700\u591A\u5BFC\u51FA ${AMAZON_STORE_PRODUCT_LIMIT} \u4E2A\u5546\u54C1\u3002`
  ].filter(Boolean).join("\n\n");
  const viewModel = {
    schemaVersion: 1,
    site: "amazon",
    platform: "cross-border",
    module: "amazon.store",
    pageType: "shop",
    identity: {
      key: entityKey,
      stableKey: entityKey,
      displayKey: snapshot.brandName,
      sourceUrl: snapshot.sourceUrl,
      sourceTitle: browserTitle,
      entityType: "shop",
      entityId: storeIdentity
    },
    scope: {
      entityKey,
      datasetKey,
      pageKey: snapshot.pageId,
      cacheKey: datasetKey
    },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "replace-resources",
      urlChange: "append",
      contentChange: "refresh"
    },
    interaction: blocked ? { composerEnabled: false, composerDisabledReason: blocked.message } : { composerEnabled: true },
    resources,
    card: {
      title: "Amazon \u5E97\u94FA\u5546\u54C1",
      info: {
        tags: [`\u5E97\u94FA ${snapshot.brandName}`]
      },
      sections
    },
    suggestions: canExport ? [
      {
        id: "amazon-store-product-structure",
        label: "\u5206\u6790\u9875\u9762\u5546\u54C1\u7ED3\u6784",
        prompt: "\u5206\u6790\u8FD9\u4E2A Amazon \u5E97\u94FA\u9875\u9762\u7684\u5546\u54C1\u7ED3\u6784\u3001\u5C55\u793A\u533A\u5757\u3001\u6838\u5FC3\u54C1\u7C7B\u548C\u91CD\u70B9\u5546\u54C1\u3002 @\u5E97\u94FA\u9875\u9762\u5546\u54C1",
        requiredResources: [{ resourceId: "amazon-store:products" }]
      },
      {
        id: "amazon-store-price-demand",
        label: "\u5206\u6790\u4EF7\u683C\u5E26\u548C\u9700\u6C42",
        prompt: "\u5206\u6790\u8FD9\u4E2A Amazon \u5E97\u94FA\u9875\u9762\u5546\u54C1\u7684\u4EF7\u683C\u5E26\u3001\u8BC4\u5206\u3001\u8BC4\u4EF7\u91CF\u548C\u8FD1\u4E00\u4E2A\u6708\u8D2D\u4E70\u70ED\u5EA6\u3002\u8D2D\u4E70\u91CF\u662F\u9875\u9762\u533A\u95F4\u6587\u6848\uFF0C\u4E0D\u8981\u5F53\u6210\u7CBE\u786E\u9500\u91CF\u3002 @\u5E97\u94FA\u9875\u9762\u5546\u54C1",
        requiredResources: [{ resourceId: "amazon-store:products" }]
      }
    ] : [],
    references: canExport ? [{ token: "@\u5E97\u94FA\u9875\u9762\u5546\u54C1", label: "\u5E97\u94FA\u9875\u9762\u5546\u54C1", resourceId: "amazon-store:products" }] : [],
    message
  };
  return { data: snapshot, viewModel };
}

// packages/cb/amazon/store/index.ts
var AMAZON_STORE_OBSERVATION_ID = "amazon-store-ready";
var AMAZON_STORE_OBSERVATION = {
  id: AMAZON_STORE_OBSERVATION_ID,
  mode: "poll",
  lifecycle: "page",
  intervalMs: 1e3,
  runImmediately: true
};
var lastSignatureByPage2 = /* @__PURE__ */ new Map();
function pageKey2(context) {
  return context.pageIdentitySeed ?? context.pageIdentity ?? `${context.tabId ?? "page"}|amazon-store`;
}
function snapshotSignature2(snapshot) {
  return JSON.stringify(snapshot, (key, value) => key === "capturedAt" ? void 0 : value);
}
function rememberSignature2(context, snapshot) {
  const key = pageKey2(context);
  const signature = snapshotSignature2(snapshot);
  const changed = lastSignatureByPage2.get(key) !== signature;
  lastSignatureByPage2.set(key, signature);
  if (lastSignatureByPage2.size > 200) {
    const oldest = lastSignatureByPage2.keys().next().value;
    if (oldest) lastSignatureByPage2.delete(oldest);
  }
  return changed;
}
function immediatelyPublishable2(snapshot) {
  return ["challenge", "continue_gate", "sign_in_required", "extract_failed"].includes(snapshot.pageState);
}
function stablePage2(before, after) {
  if (before.scopeKey !== after.scopeKey || before.pageId !== after.pageId) return false;
  if (before.pageState !== after.pageState && !(before.pageState === "loading" && ["ready", "empty"].includes(after.pageState))) return false;
  const beforeIdentity = before.items.slice(0, 12).map((item) => item.asin || item.sourceKeys[0] || "").join(",");
  const afterIdentity = after.items.slice(0, 12).map((item) => item.asin || item.sourceKeys[0] || "").join(",");
  return !beforeIdentity || !afterIdentity || beforeIdentity === afterIdentity;
}
async function readStableSnapshot2(context) {
  const first = normalizeAmazonStoreProbe(
    await context.eval(AMAZON_STORE_PROBE_JS).catch(() => null),
    context.url
  );
  if (immediatelyPublishable2(first)) return first;
  if (!first.scopeKey) return null;
  await context.sleep(180);
  const liveUrl2 = String(await context.eval("location.href").catch(() => "") || "").trim();
  if (!liveUrl2 || !isAmazonStoreUrl(liveUrl2)) return null;
  const second = normalizeAmazonStoreProbe(
    await context.eval(AMAZON_STORE_PROBE_JS).catch(() => null),
    liveUrl2
  );
  return stablePage2(first, second) ? second : null;
}
async function extractResult2(context, onlyWhenChanged = false) {
  const snapshot = await readStableSnapshot2(context);
  if (!snapshot) return null;
  const changed = rememberSignature2(context, snapshot);
  return onlyWhenChanged && !changed ? null : buildAmazonStoreResult(snapshot, context.title);
}
var amazonStorePage = {
  id: "builtin:amazon-store",
  actions: {
    [AMAZON_STORE_EXPORT_PRODUCTS_CAPABILITY]: runAmazonStoreAction,
    [AMAZON_STORE_CANCEL_CAPABILITY]: runAmazonStoreAction
  },
  match: matchAmazonStore,
  shouldRebindObservations({ previousUrl, url }) {
    return amazonStoreUrlState(previousUrl) !== amazonStoreUrlState(url);
  },
  observations: () => [AMAZON_STORE_OBSERVATION],
  async extract(context) {
    return extractResult2(context);
  },
  async observe(context) {
    if (context.event.mode !== "poll" || context.observation.id !== AMAZON_STORE_OBSERVATION_ID) return null;
    return extractResult2(context, true);
  }
};

// packages/cb/amazon/index.ts
var amazonPlatformPackage = {
  manifest: amazonPlatformManifest,
  pages: [amazonDetailPage, amazonSearchPage, amazonStorePage],
  canOpenSidePanel({ url }) {
    const context = { url, tabId: null };
    return { openable: this.pages.some((page) => page.match(context)) };
  },
  resolveSidePanelNavigation({ previousUrl, url }) {
    return resolveAmazonSidePanelNavigation(previousUrl, url);
  }
};
var amazon_default = amazonPlatformPackage;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  amazonDetailPage,
  amazonPlatformPackage,
  amazonSearchPage,
  amazonStorePage
});
