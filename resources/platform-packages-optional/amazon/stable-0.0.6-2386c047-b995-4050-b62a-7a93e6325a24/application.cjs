"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// packages/cb/amazon/application.ts
var application_exports = {};
__export(application_exports, {
  methods: () => methods
});
module.exports = __toCommonJS(application_exports);
var import_node_crypto = require("node:crypto");
var import_promises = require("node:fs/promises");
var import_node_path = __toESM(require("node:path"));

// packages/cb/amazon/data-queries/index.ts
var import_plugins = require("@dabi/plugins");

// packages/cb/amazon/data-queries/analysis-filters.json
var analysis_filters_default = {
  categoryRanges: [
    "asinCount",
    "avgAdSpendPerClick",
    "buyBoxPriceAvg",
    "glanceViewsSum",
    "netShippedGmsSum",
    "newAsinCount",
    "newBrandCount",
    "offersPerAsin",
    "returnRatio",
    "searchToPurchaseRatio",
    "searchVolumeSum",
    "unitSoldSum"
  ],
  nicheRanges: [
    "avgBestSellerRank",
    "avgBrandAgeT360",
    "avgDetailPageQuality",
    "avgOosRateT360",
    "avgProductPrice",
    "avgReviewCount",
    "avgReviewRating",
    "avgSellingPartnerAge",
    "brandCount",
    "maximumAverageUnitsSoldT360",
    "maximumPrice",
    "maximumUnitsSoldT360",
    "minimumAverageUnitsSoldT360",
    "minimumPrice",
    "minimumUnitsSoldT360",
    "newProductsLaunchedT180",
    "newProductsLaunchedT360",
    "primeProductsPercentageT360",
    "productCount",
    "returnRateT360",
    "searchVolumeGrowthT180",
    "searchVolumeGrowthT360",
    "searchVolumeGrowthT90",
    "searchVolumeT360",
    "searchVolumeT90",
    "sellingPartnerCountT360",
    "sponsoredProductsPercentageT360",
    "successfulLaunchesT180",
    "successfulLaunchesT360",
    "successfulLaunchesT90",
    "top20BrandsClickShare",
    "top20ProductsClickShareT360",
    "top5BrandsClickShare",
    "top5ProductsClickShareT360"
  ],
  categoryEnums: {
    buyBoxPriceTiers: [
      "budget",
      "luxury",
      "mainstream",
      "premium"
    ],
    searchToPurchaseRatioLevels: [
      "average",
      "excellent",
      "to_improve"
    ],
    returnRatioLevels: [
      "average",
      "excellent",
      "risk"
    ],
    asinCountLevels: [
      "<P25",
      ">P75",
      "P25-P50",
      "P50-P75"
    ],
    offersPerAsinLevels: [
      "<P25",
      ">P75",
      "P25-P50",
      "P50-P75"
    ],
    newAsinCountLevels: [
      "<P25",
      ">P75",
      "P25-P50",
      "P50-P75"
    ],
    newBrandCountLevels: [
      "<P25",
      ">P75",
      "P25-P50",
      "P50-P75"
    ],
    avgAdSpendPerClickLevels: [
      "<P25",
      ">P75",
      "P25-P50",
      "P50-P75"
    ],
    unitSoldTrendDirections: [
      "down",
      "stable",
      "strong_down",
      "strong_up",
      "up"
    ],
    unitSoldVolatilityLevels: [
      "high",
      "low",
      "medium"
    ],
    unitSoldChangeRateBuckets: [
      "high_decline",
      "high_growth",
      "low_decline",
      "low_growth",
      "medium_decline",
      "medium_growth",
      "stable"
    ],
    unitSoldLastVsSelfAvgBuckets: [
      "above_baseline",
      "around_baseline",
      "below_baseline"
    ],
    unitSoldQuantileBuckets: [
      "<P25",
      ">P75",
      "P25-P50",
      "P50-P75"
    ],
    glanceViewsTrendDirections: [
      "down",
      "stable",
      "strong_down",
      "strong_up",
      "up"
    ],
    glanceViewsVolatilityLevels: [
      "high",
      "low",
      "medium"
    ],
    glanceViewsChangeRateBuckets: [
      "high_decline",
      "high_growth",
      "low_decline",
      "low_growth",
      "medium_decline",
      "medium_growth",
      "stable"
    ],
    glanceViewsLastVsSelfAvgBuckets: [
      "above_baseline",
      "around_baseline",
      "below_baseline"
    ],
    glanceViewsQuantileBuckets: [
      "<P25",
      ">P75",
      "P25-P50",
      "P50-P75"
    ],
    searchVolumeTrendDirections: [
      "down",
      "stable",
      "strong_down",
      "strong_up",
      "up"
    ],
    searchVolumeVolatilityLevels: [
      "high",
      "low",
      "medium"
    ],
    searchVolumeChangeRateBuckets: [
      "high_decline",
      "high_growth",
      "low_decline",
      "low_growth",
      "medium_decline",
      "medium_growth",
      "stable"
    ],
    searchVolumeLastVsSelfAvgBuckets: [
      "above_baseline",
      "around_baseline",
      "below_baseline"
    ],
    searchVolumeQuantileBuckets: [
      "<P25",
      ">P75",
      "P25-P50",
      "P50-P75"
    ],
    netShippedGmsTrendDirections: [
      "down",
      "stable",
      "strong_down",
      "strong_up",
      "up"
    ],
    netShippedGmsVolatilityLevels: [
      "high",
      "low",
      "medium"
    ],
    netShippedGmsChangeRateBuckets: [
      "high_decline",
      "high_growth",
      "low_decline",
      "low_growth",
      "medium_decline",
      "medium_growth",
      "stable"
    ],
    netShippedGmsLastVsSelfAvgBuckets: [
      "above_baseline",
      "around_baseline",
      "below_baseline"
    ],
    netShippedGmsQuantileBuckets: [
      "<P25",
      ">P75",
      "P25-P50",
      "P50-P75"
    ]
  }
};

// packages/cb/amazon/data-queries/marketplaces.ts
var amazonMarketplaces = {
  amz_us: { name: "\u7F8E\u56FD", domain: "amazon.com" },
  amz_de: { name: "\u5FB7\u56FD", domain: "amazon.de" },
  amz_uk: { name: "\u82F1\u56FD", domain: "amazon.co.uk" },
  amz_jp: { name: "\u65E5\u672C", domain: "amazon.co.jp" },
  amz_fr: { name: "\u6CD5\u56FD", domain: "amazon.fr" },
  amz_it: { name: "\u610F\u5927\u5229", domain: "amazon.it" },
  amz_es: { name: "\u897F\u73ED\u7259", domain: "amazon.es" },
  amz_ca: { name: "\u52A0\u62FF\u5927", domain: "amazon.ca" },
  amz_au: { name: "\u6FB3\u5927\u5229\u4E9A", domain: "amazon.com.au" },
  amz_mx: { name: "\u58A8\u897F\u54E5", domain: "amazon.com.mx" },
  amz_sa: { name: "\u6C99\u7279", domain: "amazon.sa" },
  amz_ae: { name: "\u963F\u8054\u914B", domain: "amazon.ae" },
  amz_br: { name: "\u5DF4\u897F", domain: "amazon.com.br" },
  amz_in: { name: "\u5370\u5EA6", domain: "amazon.in" },
  amz_eg: { name: "\u57C3\u53CA", domain: "amazon.eg" },
  amz_nl: { name: "\u8377\u5170", domain: "amazon.nl" },
  amz_pl: { name: "\u6CE2\u5170", domain: "amazon.pl" },
  amz_be: { name: "\u6BD4\u5229\u65F6", domain: "amazon.com.be" }
};
var standardSites = ["amz_us", "amz_de", "amz_uk", "amz_jp", "amz_fr", "amz_it", "amz_es", "amz_ca", "amz_au", "amz_mx", "amz_sa", "amz_ae", "amz_br"];
var reviewSites = standardSites.filter((site) => site !== "amz_sa").concat(["amz_in", "amz_eg", "amz_nl", "amz_pl", "amz_be"]);
function resolveAmazonSite(value) {
  if (typeof value !== "string") throw new Error("\u8BF7\u63D0\u4F9B\u6709\u6548\u7684Amazon\u7AD9\u70B9");
  const cleaned = value.trim().replace(/站$/, "");
  const entry = Object.entries(amazonMarketplaces).find(([site, info]) => site === cleaned || info.name === cleaned);
  if (!entry) throw new Error("\u8BE5Amazon\u7AD9\u70B9\u5C1A\u672A\u652F\u6301");
  return entry[0];
}
function validateAmazonUrl(value) {
  if (typeof value !== "string" || value.length > 16e3 || /\s|[\x00-\x1f\x7f]/.test(value)) throw new Error("\u8BF7\u63D0\u4F9B\u6709\u6548\u7684Amazon HTTPS\u94FE\u63A5");
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error("\u8BF7\u63D0\u4F9B\u5B8C\u6574\u7684Amazon HTTPS\u94FE\u63A5");
  }
  const entry = Object.entries(amazonMarketplaces).find(([, info]) => parsed.hostname === info.domain || parsed.hostname === "www." + info.domain);
  if (!entry || parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.port) throw new Error("\u8BF7\u63D0\u4F9B\u5DF2\u652F\u6301\u7AD9\u70B9\u7684Amazon HTTPS\u94FE\u63A5");
  parsed.hash = "";
  return { url: parsed.href, site: entry[0] };
}
function supportsAmazonQuerySite(query2, site) {
  const allowed = query2 === "reviews" ? reviewSites : query2 === "delivery-time" ? standardSites.slice(0, 8) : standardSites;
  return allowed.includes(site);
}
function validateAmazonZipcode(site, value) {
  if (typeof value !== "string" || !value.trim() || value.length > 100 || /[\x00-\x1f\x7f]/.test(value)) throw new Error("\u8BF7\u586B\u5199\u8BE5\u7AD9\u70B9\u6709\u6548\u7684\u6536\u8D27\u5730\u533A\u6216\u90AE\u7F16");
  const zipcode = value.trim();
  const rules = {
    amz_us: /^\d{5}(?:-\d{4})?$/,
    amz_jp: /^\d{3}-?\d{4}$/,
    amz_de: /^\d{5}$/,
    amz_fr: /^\d{5}$/,
    amz_it: /^\d{5}$/,
    amz_es: /^\d{5}$/,
    amz_mx: /^\d{5}$/,
    amz_eg: /^\d{5}$/,
    amz_in: /^\d{6}$/,
    amz_ca: /^[A-Z]\d[A-Z]\s?\d[A-Z]\d$/i,
    amz_uk: /^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i,
    amz_br: /^\d{5}-?\d{3}$/,
    amz_au: /^\d{4}(?:_[A-Za-z]+)?$/
  };
  if (rules[site] && !rules[site].test(zipcode)) throw new Error("\u6536\u8D27\u90AE\u7F16\u4E0E\u76EE\u6807\u56FD\u5BB6\u7AD9\u683C\u5F0F\u4E0D\u7B26\uFF0C\u8BF7\u6838\u5BF9");
  return zipcode;
}

// packages/cb/amazon/data-queries/index.ts
var queries = [
  "product-detail",
  "keyword-search",
  "category-products",
  "seller-products",
  "best-sellers",
  "new-releases",
  "reviews",
  "delivery-time",
  "category-filter",
  "niche-filter",
  "category-search",
  "category-paths"
];
var record = (value) => Boolean(value && typeof value === "object" && !Array.isArray(value));
function fail(message) {
  throw new Error(message);
}
function text(value, label, max = 200) {
  if (typeof value !== "string" || !value.trim() || value.length > max || /[\x00-\x1f\x7f]/.test(value)) fail(`\u8BF7\u586B\u5199\u6709\u6548\u7684${label}`);
  return value.trim();
}
function integer(value, fallback, max = Number.MAX_SAFE_INTEGER) {
  const n = value === void 0 ? fallback : value;
  if (!Number.isSafeInteger(n) || Number(n) < 1 || Number(n) > max) fail("\u9875\u7801\u3001\u9875\u6570\u6216\u6BCF\u9875\u6761\u6570\u4E0D\u6B63\u786E");
  return Number(n);
}
function only(input, allowed) {
  if (Object.keys(input).some((key) => !allowed.includes(key))) fail("\u5305\u542B\u5C1A\u672A\u652F\u6301\u7684\u67E5\u8BE2\u6761\u4EF6\uFF0C\u8BF7\u6838\u5BF9\u53D6\u6570\u8303\u56F4");
}
function choice(value, fallback, allowed) {
  const selected = value === void 0 ? fallback : value;
  if (typeof selected !== "string" || !allowed.includes(selected)) fail("\u67E5\u8BE2\u9009\u9879\u4E0D\u6B63\u786E\uFF0C\u8BF7\u6838\u5BF9\u6761\u4EF6");
  return selected;
}
function buildAmazonBody(query2, input) {
  if (!queries.includes(query2) || !record(input)) fail("\u67E5\u8BE2\u7C7B\u578B\u6216\u6761\u4EF6\u4E0D\u6B63\u786E");
  const args = input;
  if (query2 === "category-paths") {
    only(args, ["categoryIds"]);
    if (!Array.isArray(args.categoryIds) || !args.categoryIds.length) fail("\u8BF7\u63D0\u4F9B\u81F3\u5C11\u4E00\u4E2A\u7C7B\u76EE\u7F16\u53F7");
    const categoryIds = args.categoryIds.map((id) => text(id, "\u7C7B\u76EE\u7F16\u53F7", 1024 * 1024));
    const body2 = { categoryIds };
    if (new TextEncoder().encode(JSON.stringify(body2)).length > 1024 * 1024) fail("\u67E5\u8BE2\u6761\u4EF6\u8FC7\u957F\uFF0C\u8BF7\u7F29\u5C0F\u8303\u56F4");
    return body2;
  }
  if (query2 === "category-search") {
    only(args, ["keyword", "page", "size"]);
    return { keyword: text(args.keyword, "\u7C7B\u76EE\u540D\u79F0\u5173\u952E\u8BCD"), page: integer(args.page, 1), size: integer(args.size, 10) };
  }
  if (query2 === "category-filter" || query2 === "niche-filter") {
    const category = query2 === "category-filter";
    const ranges = category ? analysis_filters_default.categoryRanges : analysis_filters_default.nicheRanges;
    const enums = category ? analysis_filters_default.categoryEnums : {};
    const filterFields = [...ranges.flatMap((field) => [field + "Min", field + "Max"]), ...Object.keys(enums)];
    only(args, ["marketplaceId", "page", "size", "sortField", "sortOrder", ...filterFields, ...category ? ["categoryId", "timeRange", "sampleScope"] : ["nicheId", "nicheTitle"]]);
    if (args.marketplaceId !== void 0 && args.marketplaceId !== "US") fail("\u5F53\u524D\u5206\u6790\u53EA\u652F\u6301\u7F8E\u56FD\u7AD9");
    const body2 = { marketplaceId: "US", page: integer(args.page, 1), size: integer(args.size, 10, 10) };
    if (category) {
      body2.timeRange = choice(args.timeRange, "l7d", ["l7d", "l30d", "l90d", "l12m"]);
      body2.sampleScope = choice(args.sampleScope, "all_asin", ["all_asin", "new_successful", "top_grossing"]);
      if (args.categoryId !== void 0) {
        body2.categoryId = text(args.categoryId, "\u7C7B\u76EE\u7F16\u53F7");
        if (!/^\d+$/.test(String(body2.categoryId))) fail("\u7C7B\u76EE\u7F16\u53F7\u987B\u4E3A\u6570\u5B57\u5B57\u7B26\u4E32");
      }
    } else {
      if (args.nicheId !== void 0) body2.nicheId = text(args.nicheId, "\u5E02\u573A\u7F16\u53F7");
      if (args.nicheTitle !== void 0) body2.nicheTitle = text(args.nicheTitle, "\u5E02\u573A\u5173\u952E\u8BCD");
    }
    if ((body2.categoryId || body2.nicheId) && body2.page !== 1) fail("\u5355\u4E2A\u7C7B\u76EE\u6216\u5E02\u573A\u8BE6\u60C5\u53EA\u67E5\u8BE2\u7B2C\u4E00\u9875");
    if (args.sortField !== void 0) {
      const field = text(args.sortField, "\u6392\u5E8F\u6307\u6807", 100);
      if (!/^[A-Za-z][A-Za-z0-9]*$/.test(field)) fail("\u6392\u5E8F\u6307\u6807\u683C\u5F0F\u4E0D\u6B63\u786E");
      body2.sortField = field;
      body2.sortOrder = choice(args.sortOrder, "desc", ["asc", "desc"]);
    } else if (args.sortOrder !== void 0) fail("\u8BF7\u540C\u65F6\u63D0\u4F9B\u6392\u5E8F\u6307\u6807");
    for (const field of filterFields) {
      const value = args[field];
      if (value === void 0) continue;
      if (enums[field]) {
        if (!(typeof value === "string" ? enums[field].includes(value) : Array.isArray(value) && value.length && value.every((v) => typeof v === "string" && enums[field].includes(v)))) fail("\u6863\u4F4D\u6216\u8D8B\u52BF\u7B5B\u9009\u9009\u9879\u4E0D\u6B63\u786E");
      } else {
        if (typeof value !== "number" || !Number.isSafeInteger(value)) fail("\u6307\u6807\u8303\u56F4\u987B\u4E3A\u6574\u6570");
        const maximum = args[field.slice(0, -3) + "Max"];
        if (field.endsWith("Min") && typeof maximum === "number" && value > maximum) fail("\u6307\u6807\u4E0B\u9650\u4E0D\u80FD\u5927\u4E8E\u4E0A\u9650");
      }
      body2[field] = value;
    }
    return body2;
  }
  only(args, ["site", "content", "url", "bizContext", ...query2 === "reviews" ? ["formatType", "mediaType"] : []]);
  const target = args.url === void 0 ? void 0 : validateAmazonUrl(args.url);
  const site = args.site === void 0 ? target?.site ?? "amz_us" : resolveAmazonSite(args.site);
  if (target && target.site !== site) fail("\u67E5\u8BE2\u7AD9\u70B9\u4E0E\u76EE\u6807\u94FE\u63A5\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u6838\u5BF9");
  if (!supportsAmazonQuerySite(query2, site)) fail("\u5F53\u524D\u67E5\u8BE2\u7C7B\u578B\u5C1A\u672A\u652F\u6301\u8BE5\u56FD\u5BB6\u7AD9");
  const body = { site };
  if (args.url !== void 0 && args.content !== void 0) fail("\u67E5\u8BE2\u5730\u5740\u548C\u67E5\u8BE2\u5BF9\u8C61\u8BF7\u53EA\u63D0\u4F9B\u4E00\u9879");
  if (target) body.url = target.url;
  const context = args.bizContext === void 0 ? {} : args.bizContext;
  if (!record(context)) fail("\u67E5\u8BE2\u6761\u4EF6\u683C\u5F0F\u4E0D\u6B63\u786E");
  const biz = context;
  if (query2 === "reviews") {
    if (args.content !== void 0) fail("\u8BC4\u8BBA\u5546\u54C1\u7F16\u53F7\u5E94\u586B\u5199\u5728\u8BC4\u8BBA\u67E5\u8BE2\u6761\u4EF6\u4E2D");
    only(biz, ["asin", "pageCount", "filterByStar", "sortBy"]);
    const asin = text(biz.asin, "\u5546\u54C1\u7F16\u53F7").toUpperCase();
    if (!/^[A-Z0-9]{10}$/.test(asin)) fail("\u5546\u54C1\u7F16\u53F7\u987B\u4E3A\u5341\u4F4D\u5B57\u6BCD\u6216\u6570\u5B57");
    if (body.url) {
      const found = String(body.url).match(/\/(?:dp|gp\/product|product-reviews)\/([A-Za-z0-9]{10})(?:[/?]|$)/);
      if (found && found[1].toUpperCase() !== asin || !found && new URL(String(body.url)).pathname !== "/") fail("\u8BC4\u8BBA\u5546\u54C1\u7F16\u53F7\u4E0E\u9875\u9762\u5730\u5740\u4E0D\u4E00\u81F4");
    }
    body.bizContext = {
      asin,
      pageCount: integer(biz.pageCount, 1, 10),
      filterByStar: choice(biz.filterByStar, "all_stars", ["all_stars", "one_star", "two_star", "three_star", "four_star", "five_star", "positive", "critical"]),
      sortBy: choice(biz.sortBy, "recent", ["recent", "helpful"])
    };
    body.formatType = choice(args.formatType, "all_formats", ["all_formats", "current_format"]);
    body.mediaType = choice(args.mediaType, "all_contents", ["all_contents", "media_reviews_only"]);
  } else {
    only(biz, ["zipcode"]);
    const zipcode = biz.zipcode === void 0 ? site === "amz_us" ? "10041" : void 0 : validateAmazonZipcode(site, biz.zipcode);
    if (zipcode !== void 0) body.bizContext = { zipcode };
    if (!body.url) {
      body.content = text(args.content, "\u67E5\u8BE2\u5BF9\u8C61");
      if (["product-detail", "delivery-time"].includes(query2)) {
        body.content = String(body.content).toUpperCase();
        if (!/^[A-Z0-9]{10}$/.test(String(body.content))) fail("\u5546\u54C1\u7F16\u53F7\u987B\u4E3A\u5341\u4F4D\u5B57\u6BCD\u6216\u6570\u5B57");
      }
      if (query2 === "category-products" && !/^\d+$/.test(String(body.content))) fail("\u8BF7\u63D0\u4F9B\u6570\u5B57\u7C7B\u76EE\u7F16\u53F7");
      if (query2 === "seller-products" && !/^[A-Za-z0-9]+$/.test(String(body.content))) fail("\u5356\u5BB6\u7F16\u53F7\u683C\u5F0F\u4E0D\u6B63\u786E");
    }
  }
  if (new TextEncoder().encode(JSON.stringify(body)).length > 1024 * 1024) fail("\u67E5\u8BE2\u6761\u4EF6\u8FC7\u957F\uFF0C\u8BF7\u7F29\u5C0F\u8303\u56F4");
  return body;
}
function normalizeAmazonResult(query2, content, body) {
  if (!record(content)) fail("\u672A\u53D6\u5F97\u5B8C\u6574\u6570\u636E\uFF0C\u8BF7\u52FF\u81EA\u52A8\u91CD\u67E5");
  const source = content;
  const result = {
    records: [],
    summaries: [],
    partial: false,
    failedParts: 0,
    nextPage: null,
    sourceUrl: typeof source.url === "string" ? source.url : null,
    zipcode: typeof source.zipcode === "string" ? source.zipcode : null,
    pagination: null,
    successfulPages: null
  };
  if (query2 === "category-paths") {
    if (!Array.isArray(source.items) || source.items.some((row) => !record(row) || typeof row.categoryId !== "string" || !row.categoryId.trim() || !body.categoryIds.includes(row.categoryId) || ["categoryName", "categoryNameCn"].some((key) => typeof row[key] !== "string") || ["browseNodeNamePaths", "browseNodeNamePathCns"].some((key) => !Array.isArray(row[key]) || row[key].some((path2) => typeof path2 !== "string")))) fail("\u7C7B\u76EE\u540D\u79F0\u6216\u8DEF\u5F84\u4E0D\u5B8C\u6574\uFF0C\u8BF7\u52FF\u5F53\u4F5C\u6CA1\u6709\u6570\u636E");
    result.records = source.items;
    return result;
  }
  if (query2 === "category-filter" || query2 === "niche-filter" || query2 === "category-search") {
    const items = source.items;
    if (!record(items) || !Array.isArray(items.data) || items.data.some((row) => !record(row))) fail("\u5217\u8868\u660E\u7EC6\u4E0D\u5B8C\u6574\uFF0C\u8BF7\u52FF\u5F53\u4F5C\u6CA1\u6709\u6570\u636E");
    const item = items;
    if (item.page !== body.page || item.size !== body.size || !Number.isSafeInteger(item.total) || Number(item.total) < 0 || !Number.isSafeInteger(item.totalPages) || Number(item.totalPages) < 0) fail("\u5217\u8868\u5206\u9875\u6761\u4EF6\u4E0D\u4E00\u81F4\u6216\u4E0D\u5B8C\u6574");
    if (item.data.length > Number(body.size)) fail("\u5217\u8868\u8BB0\u5F55\u6570\u91CF\u8D85\u8FC7\u6307\u5B9A\u8303\u56F4");
    if (query2 === "category-search" && item.data.some((row) => typeof row.browseNodeId !== "string" || !/^\d+$/.test(row.browseNodeId))) fail("\u7C7B\u76EE\u7F16\u53F7\u4E0D\u5B8C\u6574\uFF0C\u8BF7\u52FF\u7528\u4E8E\u67E5\u8BE2\u5546\u54C1");
    result.records = item.data;
    result.pagination = { page: Number(item.page), size: Number(item.size), total: Number(item.total), totalPages: Number(item.totalPages) };
    result.successfulPages = 1;
    return result;
  }
  if (!Array.isArray(source.json) || !source.json.length) fail("\u672A\u53D6\u5F97\u5B8C\u6574\u5546\u54C1\u6570\u636E\uFF0C\u8BF7\u52FF\u81EA\u52A8\u91CD\u67E5");
  let valid = 0;
  const next = /* @__PURE__ */ new Set();
  for (const part of source.json) {
    if (!record(part) || part.code !== void 0 && part.code !== 0 || part.data == null) {
      result.failedParts++;
      continue;
    }
    if (!record(part.data) || !Array.isArray(part.data.results) || part.data.results.some((row) => !record(row))) fail("\u5546\u54C1\u660E\u7EC6\u7ED3\u6784\u4E0D\u5B8C\u6574\uFF0C\u8BF7\u52FF\u5F53\u4F5C\u6CA1\u6709\u6570\u636E");
    valid++;
    result.records.push(...part.data.results);
    if (part.data.totalReviews !== void 0) result.summaries.push({ totalReviews: part.data.totalReviews });
    if (part.data.nextPage != null && typeof part.data.nextPage !== "string") fail("\u540E\u7EED\u9875\u9762\u5730\u5740\u4E0D\u5B8C\u6574");
    if (part.data.nextPage) next.add(String(part.data.nextPage));
  }
  if (!valid) fail("\u672C\u6B21\u672A\u53D6\u5F97\u6709\u6548\u9875\u9762\uFF0C\u8BF7\u52FF\u81EA\u52A8\u91CD\u67E5");
  if (next.size > 1) fail("\u540E\u7EED\u9875\u9762\u5730\u5740\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u5148\u6838\u5BF9\u5DF2\u6709\u7ED3\u679C");
  result.nextPage = [...next][0] || null;
  result.partial = result.failedParts > 0;
  result.successfulPages = query2 === "reviews" ? null : result.partial ? null : 1;
  return result;
}
function diagnosticText(value) {
  if (typeof value !== "string") return void 0;
  return value.replace(/https?:\/\/[^\s<>"']+/gi, "[url omitted]").replace(/\b(?:Bearer|Basic)\s+[^\s,;"']+/gi, "[credential omitted]").replace(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, "[credential omitted]").replace(/(authorization|access_token|refresh_token|api[_-]?key|token|cookie|password)[\"']?\s*[:=]\s*["']?[^\s,;}"']+/gi, "$1=[credential omitted]").replace(/[\x00-\x1f\x7f]/g, " ").slice(0, 1200);
}
async function queryAmazon(query2, input) {
  const body = buildAmazonBody(query2, input);
  const response = await (0, import_plugins.requestAPI)({ url: "/amazon/" + query2, method: "POST", body, timeoutMs: 12e4 });
  if (!response.ok) {
    const code = record(response.body) ? response.body.code : void 0;
    const trace = response.headers?.["x-trace-id"] ?? response.headers?.["x-request-id"];
    import_plugins.logger.warn("amazon-api query failed", {
      query: query2,
      status: response.status,
      code: typeof code === "number" ? code : void 0,
      reason: diagnosticText(response.message ?? (record(response.body) ? response.body.message : void 0) ?? response.statusText),
      traceId: typeof trace === "string" && /^[a-f0-9-]{8,64}$/i.test(trace) ? trace : void 0
    });
    const message = {
      "-1": "\u767B\u5F55\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u8FBE\u6BD4",
      "40001": "\u67E5\u8BE2\u6761\u4EF6\u4E0D\u6B63\u786E\uFF0C\u8BF7\u6838\u5BF9\u8303\u56F4",
      "40201": "\u53EF\u7528\u989D\u5EA6\u4E0D\u8DB3\uFF0C\u8BF7\u5145\u503C\u6216\u8054\u7CFB\u4F01\u4E1A\u7BA1\u7406\u5458",
      "40311": "\u4F01\u4E1A\u670D\u52A1\u5DF2\u5230\u671F\uFF0C\u8BF7\u8054\u7CFB\u7BA1\u7406\u5458",
      "40312": "\u4F01\u4E1A\u670D\u52A1\u5DF2\u505C\u7528\uFF0C\u8BF7\u8054\u7CFB\u7BA1\u7406\u5458",
      "50001": "\u5F53\u524D\u67E5\u8BE2\u6682\u4E0D\u53EF\u7528\uFF0C\u8BF7\u8054\u7CFB\u670D\u52A1\u63D0\u4F9B\u65B9"
    };
    const accountExpired = response.status === 0 && typeof response.message === "string" && /登录已失效|请重新登录/.test(response.message);
    fail(message[String(code)] || (accountExpired ? "\u767B\u5F55\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u8FBE\u6BD4" : "\u672C\u6B21\u67E5\u8BE2\u672A\u5B8C\u6210\uFF0C\u8BF7\u52FF\u81EA\u52A8\u91CD\u67E5\uFF1B\u8BF7\u8054\u7CFB\u670D\u52A1\u63D0\u4F9B\u65B9\u6838\u5BF9\u672C\u6B21\u67E5\u8BE2"));
  }
  return normalizeAmazonResult(query2, response.body, body);
}

// packages/cb/amazon/query-input.ts
var amazonQueryLabels = {
  "product-detail": "\u5546\u54C1\u8BE6\u60C5",
  "keyword-search": "\u5173\u952E\u8BCD\u5546\u54C1",
  "category-products": "\u7C7B\u76EE\u5546\u54C1",
  "seller-products": "\u5356\u5BB6\u5546\u54C1",
  "best-sellers": "\u7545\u9500\u699C",
  "new-releases": "\u65B0\u54C1\u699C",
  reviews: "\u5546\u54C1\u8BC4\u8BBA",
  "delivery-time": "\u914D\u9001\u65F6\u6548",
  "category-filter": "\u7C7B\u76EE\u5206\u6790",
  "niche-filter": "\u7EC6\u5206\u5E02\u573A\u5206\u6790",
  "category-search": "\u7C7B\u76EE\u540D\u79F0\u641C\u7D22",
  "category-paths": "\u7C7B\u76EE\u8DEF\u5F84\u67E5\u8BE2"
};
function parseAmazonInput(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("\u8BF7\u63D0\u4F9B\u67E5\u8BE2\u5BF9\u8C61\u548C\u6761\u4EF6");
  const data = value;
  if (Object.keys(data).some((key) => !["query", "params", "pages", "forceRefresh"].includes(key)) || typeof data.query !== "string" || !Object.hasOwn(amazonQueryLabels, data.query)) throw new Error("\u67E5\u8BE2\u7C7B\u578B\u6216\u6761\u4EF6\u4E0D\u6B63\u786E");
  const query2 = data.query;
  const pages = data.pages === void 0 ? 1 : data.pages;
  if (!Number.isSafeInteger(pages) || Number(pages) < 1) throw new Error("\u67E5\u8BE2\u9875\u6570\u987B\u4E3A\u6B63\u6574\u6570");
  if (query2 === "category-paths" && pages !== 1) throw new Error("\u7C7B\u76EE\u8DEF\u5F84\u6309\u7F16\u53F7\u6279\u91CF\u67E5\u8BE2\uFF0C\u53EA\u9700\u8C03\u7528\u4E00\u6B21");
  if (["product-detail", "delivery-time", "reviews"].includes(query2) && pages !== 1) throw new Error("\u5546\u54C1\u8BE6\u60C5\u548C\u914D\u9001\u56FA\u5B9A\u5355\u6B21\uFF0C\u8BC4\u8BBA\u9875\u6570\u8BF7\u653E\u5728\u8BC4\u8BBA\u6761\u4EF6\u4E2D");
  const params = buildAmazonBody(query2, data.params ?? {});
  if (["category-filter", "niche-filter"].includes(query2) && (params.categoryId || params.nicheId) && pages !== 1) throw new Error("\u6307\u5B9A\u5355\u4E2A\u7C7B\u76EE\u6216\u5E02\u573A\u65F6\u53EA\u67E5\u8BE2\u8BE6\u60C5");
  if (data.forceRefresh !== void 0 && typeof data.forceRefresh !== "boolean") throw new Error("\u5237\u65B0\u9009\u9879\u4E0D\u6B63\u786E");
  return { query: query2, params, pages: Number(pages), forceRefresh: data.forceRefresh === true };
}

// packages/cb/amazon/query-runner.ts
var import_plugins2 = require("@dabi/plugins");
var labels = amazonQueryLabels;
var beijingDay = (time) => {
  const timestamp = Date.parse(time);
  return Number.isFinite(timestamp) ? new Date(timestamp + 8 * 36e5).toISOString().slice(0, 10) : null;
};
function completePayload(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const data = value;
  return data.\u53D6\u6570\u72B6\u6001 === "\u5B8C\u6210" && Array.isArray(data.\u8BB0\u5F55) && data.\u8BB0\u5F55\u6570\u91CF === data.\u8BB0\u5F55.length && data.\u8BB0\u5F55.every((row) => row && typeof row === "object" && !Array.isArray(row)) && typeof data.\u67E5\u8BE2\u7C7B\u578B === "string" && typeof data.\u67E5\u8BE2\u65F6\u95F4 === "string" && beijingDay(data.\u67E5\u8BE2\u65F6\u95F4) !== null;
}
async function runAmazonQuery(value, options = {}) {
  const active = () => {
    options.signal?.throwIfAborted();
  };
  try {
    active();
    const { query: query2, params, pages, forceRefresh } = parseAmazonInput(value);
    const identity = {
      source_type: "amazon",
      source_key: "amazon.api." + query2,
      query: { params, pages }
    };
    const reviewPages = query2 === "reviews" ? Number(params.bizContext.pageCount) : 1;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    if (!forceRefresh) {
      try {
        const cached = await import_plugins2.dataResults.get(identity, { signal: options.signal });
        active();
        if (cached?.result_type === "json" && Date.parse(cached.fetched_at) <= Date.parse(now) && beijingDay(cached.fetched_at) === beijingDay(now) && completePayload(cached.result) && !(query2 === "reviews" && reviewPages > 1 && cached.result.\u5DF2\u786E\u8BA4\u6210\u529F\u9875\u6570 !== reviewPages)) {
          const payload = { ...cached.result, \u5B9E\u9645\u8BF7\u6C42\u6B21\u6570: 0, \u5DF2\u786E\u8BA4\u6210\u529F\u9875\u6570: 0, \u6570\u636E\u6765\u6E90: "\u5F53\u5929\u5DF2\u83B7\u53D6\u6570\u636E" };
          return { data: payload, message: "\u6570\u636E\u5DF2\u53D6\u5F97" };
        }
      } catch {
        active();
        import_plugins2.logger.warn("amazon result cache read failed", { query: query2 });
      }
    }
    const records = [];
    const details = [];
    const seen = /* @__PURE__ */ new Set();
    let current = params;
    let partial = false;
    let reason = null;
    let pageCount = 0;
    let requests = 0;
    for (let index = 0; index < pages; index++) {
      active();
      let result2;
      try {
        requests++;
        result2 = await queryAmazon(query2, current);
      } catch (error) {
        active();
        if (!details.length) throw error;
        partial = true;
        reason = error instanceof Error ? error.message : "\u540E\u7EED\u6570\u636E\u672A\u80FD\u53D6\u5F97";
        break;
      }
      active();
      records.push(...result2.records);
      details.push({
        \u9875\u7801: result2.pagination?.page ?? index + 1,
        \u8BB0\u5F55\u6570\u91CF: result2.records.length,
        \u5B9E\u9645\u6536\u8D27\u90AE\u7F16: result2.zipcode,
        \u5206\u9875\u6982\u51B5: result2.pagination,
        \u4E1A\u52A1\u6982\u89C8: result2.summaries ?? [],
        \u4E0D\u5B8C\u6574\u5206\u6BB5\u6570: result2.failedParts
      });
      pageCount = result2.successfulPages === null || pageCount === null ? null : pageCount + result2.successfulPages;
      partial ||= result2.partial;
      if (result2.partial) {
        reason = "\u90E8\u5206\u6570\u636E\u672A\u80FD\u53D6\u5F97\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62";
        break;
      }
      if (index + 1 >= pages || query2 === "reviews") break;
      if (result2.pagination) {
        if (!result2.records.length || result2.pagination.page >= result2.pagination.totalPages) break;
        current = { ...params, page: result2.pagination.page + 1 };
      } else {
        if (!result2.nextPage) break;
        try {
          const base = result2.sourceUrl || (typeof current.url === "string" ? current.url : void 0);
          const resolved = validateAmazonUrl(base ? new URL(result2.nextPage, validateAmazonUrl(base).url).href : result2.nextPage);
          if (resolved.site !== params.site) throw new Error("\u540E\u7EED\u9875\u9762\u7AD9\u70B9\u4E0D\u4E00\u81F4");
          const next = resolved.url;
          if (seen.has(next) || next === current.url || next === base) throw new Error("\u540E\u7EED\u9875\u9762\u91CD\u590D\uFF0C\u672C\u6B21\u5DF2\u505C\u6B62");
          seen.add(next);
          const { content: _, ...rest } = params;
          current = { ...rest, url: next };
        } catch {
          partial = true;
          reason = "\u540E\u7EED\u9875\u9762\u5730\u5740\u672A\u80FD\u786E\u8BA4\uFF0C\u672C\u6B21\u5DF2\u4FDD\u7559\u53D6\u5F97\u7684\u6570\u636E";
          break;
        }
      }
    }
    active();
    const result = {
      \u67E5\u8BE2\u7C7B\u578B: labels[query2],
      \u7AD9\u70B9: ["category-search", "category-paths"].includes(query2) ? null : amazonMarketplaces[params.site ?? "amz_us"].name,
      \u6307\u5B9A\u8C03\u7528\u9875\u6570: pages,
      \u5B9E\u9645\u8BF7\u6C42\u6B21\u6570: requests,
      \u5DF2\u786E\u8BA4\u6210\u529F\u9875\u6570: pageCount,
      \u53D6\u6570\u72B6\u6001: partial ? "\u90E8\u5206\u5B8C\u6210" : "\u5B8C\u6210",
      \u505C\u6B62\u539F\u56E0: reason,
      \u6D88\u8017\u989D\u5EA6: null,
      \u67E5\u8BE2\u65F6\u95F4: (/* @__PURE__ */ new Date()).toISOString(),
      \u5404\u6B21\u67E5\u8BE2\u6982\u51B5: details,
      \u8BB0\u5F55\u6570\u91CF: records.length,
      \u8BB0\u5F55: records
    };
    if (!partial && !(query2 === "reviews" && reviewPages > 1 && pageCount === null)) {
      try {
        await import_plugins2.dataResults.save(identity, { result_type: "json", result }, { signal: options.signal });
        active();
      } catch {
        active();
        import_plugins2.logger.warn("amazon result cache save failed", { query: query2 });
      }
    }
    return {
      data: result,
      message: !records.length ? "\u5F53\u524D\u6761\u4EF6\u4E0B\u6CA1\u6709\u6570\u636E" : partial ? "\u5DF2\u53D6\u5F97\u90E8\u5206\u6570\u636E\uFF0C\u8BF7\u67E5\u770B\u505C\u6B62\u539F\u56E0" : "\u6570\u636E\u5DF2\u53D6\u5F97"
    };
  } catch (error) {
    active();
    throw error instanceof Error ? error : new Error("\u67E5\u8BE2\u672A\u5B8C\u6210\uFF0C\u8BF7\u52FF\u81EA\u52A8\u91CD\u67E5");
  }
}

// packages/cb/amazon/application.ts
var query = async (input, context) => {
  context.assertActive();
  const payload = parseAmazonInput(input);
  const directory = import_node_path.default.join(context.dataDirectory, "\u8FBE\u6BD4\u53D6\u6570", "Amazon");
  await (0, import_promises.mkdir)(directory, { recursive: true });
  context.assertActive();
  const result = await runAmazonQuery(payload, { signal: context.signal });
  context.assertActive();
  const data = result.data;
  if (!data || !Array.isArray(data.\u8BB0\u5F55)) throw new Error("\u6570\u636E\u672A\u5B8C\u6574\u4EA4\u4ED8\uFF0C\u8BF7\u52FF\u81EA\u52A8\u91CD\u65B0\u53D6\u6570");
  const files = [];
  if (data.\u8BB0\u5F55.length) {
    const name = `${data.\u67E5\u8BE2\u7C7B\u578B}_${Date.now()}_${(0, import_node_crypto.randomUUID)()}.json`;
    const destination = import_node_path.default.join(directory, name);
    const temporary = destination + ".partial";
    try {
      await (0, import_promises.writeFile)(temporary, JSON.stringify(data, null, 2) + "\n", { encoding: "utf8", flag: "wx", signal: context.signal });
      context.assertActive();
      await (0, import_promises.rename)(temporary, destination);
      files.push(destination);
    } catch {
      await (0, import_promises.unlink)(temporary).catch(() => {
      });
      context.assertActive();
      throw new Error("\u6587\u4EF6\u4FDD\u5B58\u672A\u5B8C\u6210\uFF0C\u8BF7\u5148\u68C0\u67E5\u4FDD\u5B58\u76EE\u5F55\uFF1B\u4E0D\u8981\u81EA\u52A8\u91CD\u65B0\u53D6\u6570");
    }
  }
  context.assertActive();
  const { \u8BB0\u5F55: _, \u5404\u6B21\u67E5\u8BE2\u6982\u51B5: _details, ...summary } = data;
  return { ok: true, message: result.message, count: data.\u8BB0\u5F55.length, files, summary };
};
var methods = { "amazon.api.query": query };
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  methods
});
