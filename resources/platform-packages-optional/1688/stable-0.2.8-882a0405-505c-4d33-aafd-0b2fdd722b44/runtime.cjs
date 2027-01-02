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

// packages/tx/1688/index.ts
var __exports = {};
__export(__exports, {
  alibaba1688CompanySearchPage: () => alibaba1688CompanySearchPage,
  alibaba1688DetailPage: () => alibaba1688DetailPage,
  alibaba1688FactoryDetailPage: () => alibaba1688FactoryDetailPage,
  alibaba1688FactoryProductsPage: () => alibaba1688FactoryProductsPage,
  alibaba1688FactorySearchPage: () => alibaba1688FactorySearchPage,
  alibaba1688PlatformPackage: () => alibaba1688PlatformPackage,
  alibaba1688SearchPage: () => alibaba1688SearchPage,
  alibaba1688ShopPage: () => alibaba1688ShopPage,
  default: () => __default
});
module.exports = __toCommonJS(__exports);

// packages/tx/1688/company-search/action-handler.ts
var import_plugins3 = require("@dabi/plugins");

// packages/tx/1688/company-search/actions.ts
var ALIBABA_1688_COMPANY_EXPORT_CAPABILITY = "1688.companySearch.exportCompanies";
var ALIBABA_1688_COMPANY_DEFAULT_EXPORT_PAGES = 4;
var ALIBABA_1688_COMPANY_MAX_EXPORT_PAGES = 50;

// packages/tx/1688/company-search/api.ts
var import_plugins = require("@dabi/plugins");

// packages/tx/1688/company-search/normalize.ts
function alibaba1688CompanyRecord(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function alibaba1688CompanyCleanString(value) {
  return value == null ? "" : String(value).trim();
}
function positiveInteger(value) {
  const text13 = alibaba1688CompanyCleanString(value).replace(/,/gu, "");
  const number4 = Math.floor(Number(text13.match(/\d+(?:\.\d+)?/u)?.[0]));
  return Number.isFinite(number4) && number4 > 0 ? number4 : void 0;
}
function nonNegativeInteger(value) {
  const text13 = alibaba1688CompanyCleanString(value).replace(/,/gu, "");
  const number4 = Math.floor(Number(text13.match(/\d+(?:\.\d+)?/u)?.[0]));
  return Number.isFinite(number4) && number4 >= 0 ? number4 : void 0;
}
function nonNegativeNumber(value) {
  const text13 = alibaba1688CompanyCleanString(value).replace(/,/gu, "");
  const number4 = Number(text13.match(/\d+(?:\.\d+)?/u)?.[0]);
  return Number.isFinite(number4) && number4 >= 0 ? number4 : void 0;
}
function rate(value) {
  const text13 = alibaba1688CompanyCleanString(value);
  if (!text13) return void 0;
  const number4 = Number(text13.match(/\d+(?:\.\d+)?/u)?.[0]);
  if (!Number.isFinite(number4) || number4 < 0) return void 0;
  const normalized = text13.includes("%") || number4 > 1 ? number4 / 100 : number4;
  return normalized <= 1 ? normalized : void 0;
}
function trueLike(value) {
  return value === true || value === 1 || ["true", "1", "y", "yes"].includes(
    alibaba1688CompanyCleanString(value).toLowerCase()
  );
}
function httpUrl(value) {
  const text13 = alibaba1688CompanyCleanString(value);
  if (!text13) return void 0;
  const normalized = text13.startsWith("//") ? `https:${text13}` : /^[\w-]+\.1688\.com(?:\/|$)/iu.test(text13) ? `https://${text13}` : text13;
  try {
    const url4 = new URL(normalized);
    return url4.protocol === "http:" || url4.protocol === "https:" ? url4.toString() : void 0;
  } catch {
    return void 0;
  }
}
function entryText(value) {
  if (typeof value === "string" || typeof value === "number") {
    return alibaba1688CompanyCleanString(value);
  }
  const raw = alibaba1688CompanyRecord(value);
  return alibaba1688CompanyCleanString(
    raw?.text || raw?.title || raw?.name || raw?.tagName || raw?.label || raw?.valueName || raw?.value
  );
}
function stringList(...values2) {
  const result = [];
  for (const value of values2) {
    const candidates = Array.isArray(value) ? value.map(entryText) : alibaba1688CompanyRecord(value) ? Object.values(value).map(entryText) : alibaba1688CompanyCleanString(value).split(/[;；,，、|]/u);
    for (const candidate of candidates.map((item) => item.trim()).filter(Boolean)) {
      if (!result.includes(candidate)) result.push(candidate);
    }
  }
  return result.slice(0, 40);
}
function employeeScale(value) {
  const text13 = alibaba1688CompanyCleanString(value);
  if (!text13 || text13 === "-1" || text13 === "0") return void 0;
  const labels = {
    a: "10\u4EBA\u4EE5\u4E0B",
    b: "11-50\u4EBA",
    c: "51-100\u4EBA",
    d: "101-500\u4EBA",
    e: "501-1000\u4EBA",
    f: "1000\u4EBA\u4EE5\u4E0A"
  };
  return labels[text13.toLowerCase()] ?? (/^\d+$/u.test(text13) ? `${text13}\u4EBA` : text13);
}
function companyProduct(value) {
  const raw = alibaba1688CompanyRecord(value);
  if (!raw) return null;
  const offerId = alibaba1688CompanyCleanString(raw.offerId || raw.id) || alibaba1688CompanyCleanString(raw.detailUrl || raw.offerUrl).match(/offer\/(\d+)/u)?.[1] || "";
  const subject = alibaba1688CompanyCleanString(raw.subject || raw.title);
  if (!offerId && !subject) return null;
  const offerUrl = httpUrl(raw.detailUrl || raw.offerUrl) ?? (offerId ? `https://detail.1688.com/offer/${encodeURIComponent(offerId)}.html` : void 0);
  const image = httpUrl(raw.picUrl || raw.image || raw.imageUrl);
  const price = nonNegativeNumber(raw.price || raw.priceValue);
  const unit = alibaba1688CompanyCleanString(raw.unit);
  const monthlySales = nonNegativeInteger(raw.quantitySumMonth || raw.monthlySales);
  const totalSales = nonNegativeInteger(raw.saleQuantity || raw.totalSales);
  return {
    offerId,
    subject,
    ...offerUrl ? { offerUrl } : {},
    ...image ? { image } : {},
    ...price === void 0 ? {} : { price },
    ...unit ? { unit } : {},
    ...monthlySales === void 0 ? {} : { monthlySales },
    ...totalSales === void 0 ? {} : { totalSales }
  };
}
function sort(value) {
  const text13 = alibaba1688CompanyCleanString(value).toLowerCase();
  return ["default", "lookback", "response-rate", "booked-count"].includes(text13) ? text13 : void 0;
}
function dimensions(value) {
  if (!Array.isArray(value)) return [];
  const result = [];
  const seen = /* @__PURE__ */ new Set();
  for (const item of value) {
    const raw = alibaba1688CompanyRecord(item);
    const name = alibaba1688CompanyCleanString(raw?.name).slice(0, 80);
    const dimensionValue2 = alibaba1688CompanyCleanString(raw?.value).slice(0, 240);
    const key = `${name}\0${dimensionValue2}`;
    if (!name || !dimensionValue2 || seen.has(key)) continue;
    seen.add(key);
    result.push({ name, value: dimensionValue2 });
  }
  return result.slice(0, 40);
}
function normalizeAlibaba1688CompanyItem(value, fallbackPage = 1) {
  const raw = alibaba1688CompanyRecord(value);
  const model = alibaba1688CompanyRecord(raw?.companyModel) ?? raw;
  if (!raw || !model) return null;
  const company = alibaba1688CompanyCleanString(model.company || model.companyName || model.name);
  const loginId = alibaba1688CompanyCleanString(model.loginId || model.loginid);
  const companyId = alibaba1688CompanyCleanString(
    model.companyId || model.id || model.userId || model.memberId || loginId
  );
  if (!company || !companyId) return null;
  const companyUrl = httpUrl(model.domainUri || model.companyUrl || model.shopUrl) ?? `https://winport.1688.com/page/index.html?memberId=${encodeURIComponent(companyId)}`;
  const offers = (Array.isArray(raw.companyOffers) ? raw.companyOffers : []).map(companyProduct).filter((item) => item !== null).slice(0, 5);
  const mainImage = httpUrl(
    model.factoryCoverPic || model.factoryPanorcPic || model.coverImage || offers[0]?.image
  );
  const mainCategories = stringList(
    model.productionService,
    model.categoryNames,
    model.mainCategories,
    model.mainProducts
  );
  const capabilities = stringList(
    raw.manufactureType,
    raw.oemMode,
    raw.orderType,
    raw.technologyType,
    model.manufactureType
  );
  const qualificationTags = stringList(
    model.memberTags,
    model.factoryTag,
    model.tags,
    trueLike(raw.businessInspection) ? "\u6DF1\u5EA6\u5546\u68C0" : "",
    trueLike(raw.factoryInspection) ? "\u6DF1\u5EA6\u9A8C\u5382" : "",
    trueLike(raw.shiliCompany) ? "\u5B9E\u529B\u5546\u5BB6" : "",
    trueLike(raw.shiliFactory) ? "\u5B9E\u529B\u5DE5\u5382" : "",
    trueLike(raw.superFactory) ? "\u8D85\u7EA7\u5DE5\u5382" : "",
    trueLike(raw.trust) ? "\u8BDA\u4FE1\u901A" : ""
  );
  const isFactory = trueLike(raw.factoryInspection) || trueLike(raw.shiliFactory) || trueLike(raw.superFactory) || trueLike(model.isFactory);
  const sourcePage = positiveInteger(raw.sourcePage) ?? fallbackPage;
  const city = alibaba1688CompanyCleanString(model.city || model.province);
  const address = alibaba1688CompanyCleanString(model.address);
  const businessMode = alibaba1688CompanyCleanString(model.businessMode);
  const recentTradeValue = alibaba1688CompanyCleanString(
    raw.fuzzyPayOrdAmt3m || model.fuzzyPayOrdAmt3m || model.payOrdAmt3m
  );
  const factoryLevel = alibaba1688CompanyCleanString(model.factoryLevel || model.factoryRanking);
  return {
    companyId,
    company,
    companyUrl,
    sourcePage,
    companyType: isFactory ? "\u5DE5\u5382" : "\u5E97\u94FA",
    ...loginId ? { loginId } : {},
    ...city ? { city } : {},
    ...address ? { address } : {},
    ...mainImage ? { mainImage } : {},
    ...positiveInteger(model.tpServiceYear || model.shopYear) ? {
      yearsOnPlatform: positiveInteger(model.tpServiceYear || model.shopYear)
    } : {},
    ...businessMode ? { businessMode } : {},
    mainCategories,
    capabilities,
    ...nonNegativeNumber(model.factorySize) === void 0 ? {} : {
      factoryArea: nonNegativeNumber(model.factorySize)
    },
    ...employeeScale(model.employeesCount) ? { employeeScale: employeeScale(model.employeesCount) } : {},
    ...rate(model.wwResponseRate || model.responseRate) === void 0 ? {} : {
      responseRate: rate(model.wwResponseRate || model.responseRate)
    },
    ...rate(model.complianceRate || model.fulfillmentRate) === void 0 ? {} : {
      fulfillmentRate: rate(model.complianceRate || model.fulfillmentRate)
    },
    ...rate(model.repeatRate || model.repurchaseRate || model.lookbackRate) === void 0 ? {} : {
      repurchaseRate: rate(model.repeatRate || model.repurchaseRate || model.lookbackRate)
    },
    ...recentTradeValue ? { recentTradeValue } : {},
    ...nonNegativeInteger(raw.memberBookedCount || model.memberBookedCount) === void 0 ? {} : {
      bookedCount: nonNegativeInteger(raw.memberBookedCount || model.memberBookedCount)
    },
    ...nonNegativeNumber(model.compositeNewScore || model.serviceScore) === void 0 ? {} : {
      serviceScore: nonNegativeNumber(model.compositeNewScore || model.serviceScore)
    },
    ...factoryLevel ? { factoryLevel } : {},
    qualificationTags,
    productSamples: offers
  };
}
function canonicalCompanyUrl(value) {
  try {
    const url4 = new URL(value);
    return `${url4.hostname.toLocaleLowerCase()}${url4.pathname.replace(/\/$/u, "")}`;
  } catch {
    return value.trim().toLocaleLowerCase();
  }
}
function alibaba1688CompanyIdentity(company) {
  return (company.loginId || canonicalCompanyUrl(company.companyUrl) || `${company.company}|${company.city ?? ""}`).trim().toLocaleLowerCase();
}
function preferredCompanyId(previous, current) {
  const score = (id, loginId) => {
    if (/^\d+$/u.test(id)) return 3;
    if (id && id !== loginId) return 2;
    return id ? 1 : 0;
  };
  return score(current.companyId, current.loginId) > score(previous.companyId, previous.loginId) ? current.companyId : previous.companyId;
}
function dedupeAlibaba1688Companies(companies) {
  const items = /* @__PURE__ */ new Map();
  for (const company of companies) {
    const key = alibaba1688CompanyIdentity(company);
    const previous = items.get(key);
    items.set(key, previous ? {
      ...previous,
      ...company,
      companyId: preferredCompanyId(previous, company),
      sourcePage: Math.min(previous.sourcePage, company.sourcePage),
      mainCategories: Array.from(/* @__PURE__ */ new Set([...previous.mainCategories, ...company.mainCategories])),
      capabilities: Array.from(/* @__PURE__ */ new Set([...previous.capabilities, ...company.capabilities])),
      qualificationTags: Array.from(/* @__PURE__ */ new Set([
        ...previous.qualificationTags,
        ...company.qualificationTags
      ])),
      productSamples: Array.from(new Map(
        [...previous.productSamples, ...company.productSamples].map((product) => [product.offerId || product.subject, product])
      ).values()).slice(0, 5)
    } : company);
  }
  return Array.from(items.values());
}
function normalizeAlibaba1688CompanySearchSummary(value, fallback) {
  const raw = alibaba1688CompanyRecord(value);
  const currentPage = positiveInteger(raw?.currentPage) ?? 1;
  const visibleCompanies = dedupeAlibaba1688Companies(
    (Array.isArray(raw?.visibleCompanies) ? raw.visibleCompanies : []).map((item) => normalizeAlibaba1688CompanyItem(item, currentPage)).filter((item) => item !== null)
  );
  const collectedPages = Array.isArray(raw?.collectedPages) ? Array.from(new Set(raw.collectedPages.map(positiveInteger).filter((page) => page !== void 0))).sort((a, b) => a - b) : [];
  const totalPages = positiveInteger(raw?.totalPages);
  const totalCount = nonNegativeInteger(raw?.totalCount);
  const visitedMaxPage = positiveInteger(raw?.visitedMaxPage);
  const rawVisibleCount = nonNegativeInteger(raw?.rawVisibleCount) ?? visibleCompanies.length;
  const coverImage = httpUrl(raw?.coverImage) ?? visibleCompanies.find((item) => item.mainImage)?.mainImage;
  const normalizedDimensions = dimensions(raw?.dimensions);
  return {
    keyword: alibaba1688CompanyCleanString(raw?.keyword) || fallback.keyword,
    pageTitle: alibaba1688CompanyCleanString(raw?.pageTitle) || fallback.pageTitle,
    filterScope: alibaba1688CompanyCleanString(raw?.filterScope) || fallback.filterScope || "[]",
    dimensions: normalizedDimensions.length ? normalizedDimensions : dimensions(fallback.dimensions),
    sort: sort(raw?.sort) ?? fallback.sort,
    currentPage,
    ...visitedMaxPage ? { visitedMaxPage } : {},
    ...totalPages ? { totalPages } : {},
    ...totalCount === void 0 ? {} : { totalCount },
    ...collectedPages.length ? { collectedPages } : {},
    rawVisibleCount,
    ...coverImage ? { coverImage } : {},
    visibleCompanies
  };
}

// packages/tx/1688/security.ts
var ALIBABA_1688_SECURITY_NODE_SELECTOR = [
  "#nocaptcha",
  ".nc-container .nc_scale",
  'iframe[src*="_____tmd_____"]',
  'iframe[src*="/punish"]'
].join(",");
var ALIBABA_1688_SECURITY_TEXTS = [
  "\u8BF7\u62D6\u52A8\u4E0B\u65B9\u6ED1\u5757\u5B8C\u6210\u9A8C\u8BC1",
  "\u901A\u8FC7\u9A8C\u8BC1\u4EE5\u786E\u4FDD\u6B63\u5E38\u8BBF\u95EE"
];
function buildAlibaba1688SecurityGuardSource(options = {}) {
  const normalContentSelector = options.normalContentSelector?.trim() ?? "";
  return String.raw`
    const alibaba1688SecurityNodeVisible = (node) => {
      if (!node || typeof node.getBoundingClientRect !== 'function') return false;
      for (let current = node; current && current.nodeType === 1; current = current.parentElement) {
        const style = typeof getComputedStyle === 'function' ? getComputedStyle(current) : null;
        if (
          current.hidden
          || style?.display === 'none'
          || style?.visibility === 'hidden'
          || style?.visibility === 'collapse'
          || (style?.opacity && Number(style.opacity) <= 0)
        ) return false;
      }
      const rect = node.getBoundingClientRect();
      const viewportWidth = window.innerWidth || document.documentElement?.clientWidth || 0;
      const viewportHeight = window.innerHeight || document.documentElement?.clientHeight || 0;
      return rect.width > 0 && rect.height > 0 && rect.right > 0 && rect.bottom > 0
        && rect.left < viewportWidth && rect.top < viewportHeight;
    };
    const alibaba1688SecurityBlocked = () => {
      const securitySelector = ${JSON.stringify(ALIBABA_1688_SECURITY_NODE_SELECTOR)};
      const challengeNodes = typeof document.querySelectorAll === 'function'
        ? Array.from(document.querySelectorAll(securitySelector))
        : typeof document.querySelector === 'function'
          ? [document.querySelector(securitySelector)].filter(Boolean)
          : [];
      const challengeVisible = challengeNodes.some(alibaba1688SecurityNodeVisible);
      if (challengeVisible) return true;
      const bodyText = String(document.body?.innerText || '');
      if (!/验证码|滑块|安全验证|访问过于频繁|访问受限|访问异常|verify|captcha/i.test(bodyText)) return false;
      const normalContentSelector = ${JSON.stringify(normalContentSelector)};
      return !normalContentSelector || !document.querySelector(normalContentSelector);
    };
  `;
}
function alibaba1688SecurityAutomationFailWhen() {
  return [
    { type: "visible", selector: ALIBABA_1688_SECURITY_NODE_SELECTOR },
    ...ALIBABA_1688_SECURITY_TEXTS.map((value) => ({ type: "text", value }))
  ];
}

// packages/tx/1688/company-search/api.ts
var ALIBABA_1688_COMPANY_REQUEST_DELAY_MIN_MS = 5e3;
var ALIBABA_1688_COMPANY_REQUEST_DELAY_MAX_MS = 1e4;
var ALIBABA_1688_COMPANY_API_TIMEOUT_MS = 45e3;
function positiveInteger2(value, fallback) {
  const number4 = Math.floor(Number(value));
  return Number.isFinite(number4) && number4 > 0 ? number4 : fallback;
}
function nonNegativeInteger2(value) {
  const number4 = Math.floor(Number(value));
  return Number.isFinite(number4) && number4 >= 0 ? number4 : 0;
}
function alibaba1688CompanyRequestDelayMs(random = Math.random) {
  const value = Math.min(1, Math.max(0, random()));
  return Math.min(
    ALIBABA_1688_COMPANY_REQUEST_DELAY_MAX_MS,
    Math.floor(
      ALIBABA_1688_COMPANY_REQUEST_DELAY_MIN_MS + value * (ALIBABA_1688_COMPANY_REQUEST_DELAY_MAX_MS - ALIBABA_1688_COMPANY_REQUEST_DELAY_MIN_MS + 1)
    )
  );
}
function sortParam(sort2) {
  if (sort2 === "lookback") return "lookback";
  if (sort2 === "response-rate") return "wwResponseRate";
  if (sort2 === "booked-count") return "bookedCount";
  return "normal";
}
function buildAlibaba1688CompanyApiRequestSource(input) {
  const safeInput = {
    keyword: alibaba1688CompanyCleanString(input.keyword).slice(0, 128),
    sort: input.sort,
    sortParam: sortParam(input.sort),
    filterScope: alibaba1688CompanyCleanString(input.filterScope).slice(0, 12e3) || "[]",
    page: positiveInteger2(input.page, 1),
    delayMs: Math.min(
      ALIBABA_1688_COMPANY_REQUEST_DELAY_MAX_MS,
      Math.max(ALIBABA_1688_COMPANY_REQUEST_DELAY_MIN_MS, nonNegativeInteger2(input.delayMs))
    )
  };
  return String.raw`(async () => {
    const input = ${JSON.stringify(safeInput)};
    const fail = (code, message) => {
      const error = new Error(message);
      error.code = code;
      throw error;
    };
    const clean = (value) => value == null ? '' : String(value).trim();
    ${buildAlibaba1688SecurityGuardSource({ normalContentSelector: ".company-offer-card" })}
    const ignoredScopeParams = new Set([
      'keywords', 'beginPage', 'page', 'pageNo', 'sortType', 'spm', '_', 'sessionId',
      'requestId', 'userId', 'lastLoginUserId', 'lastLoginMemberId', 'gStId', 'abInfo',
      'p4pAbBuckets', 'async', 'asyncCount', 'startIndex', 'pageSize', 'pageName', 'charset'
    ]);
    const scopeKey = (url) => JSON.stringify(Array.from(url.searchParams.entries())
      .filter(([key]) => !ignoredScopeParams.has(key) && !/^utm_/i.test(key))
      .sort(([leftKey, leftValue], [rightKey, rightValue]) => (
        leftKey.localeCompare(rightKey) || leftValue.localeCompare(rightValue)
      )));
    const initialUrl = location.href;
    const pageUrl = new URL(initialUrl);
    const pageKeyword = clean(document.querySelector([
      'input[name="keywords"]', 'input[name="keyword"]', 'input[type="search"]'
    ].join(','))?.value);
    if (!input.keyword || (pageKeyword && pageKeyword !== input.keyword)) {
      fail('ALIBABA_1688_COMPANY_SCOPE_CHANGED', '采集过程中供应商搜索关键词发生变化');
    }
    if (scopeKey(pageUrl) !== input.filterScope) {
      fail('ALIBABA_1688_COMPANY_SCOPE_CHANGED', '采集过程中供应商筛选条件发生变化');
    }
    if (clean(pageUrl.searchParams.get('sortType') || 'normal').toLowerCase()
      !== input.sortParam.toLowerCase()) {
      fail('ALIBABA_1688_COMPANY_SCOPE_CHANGED', '采集过程中供应商排序发生变化');
    }
    if (alibaba1688SecurityBlocked()) {
      fail('ALIBABA_1688_SECURITY_VERIFICATION_REQUIRED', '1688 要求安全验证，请在当前页面处理后重试');
    }
    await new Promise((resolve) => setTimeout(resolve, input.delayMs));
    if (location.href !== initialUrl || scopeKey(new URL(location.href)) !== input.filterScope) {
      fail('ALIBABA_1688_COMPANY_SCOPE_CHANGED', '采集过程中供应商搜索页面发生变化');
    }
    const state = window.data || {};
    const config = state.pageConfigData || {};
    const resultState = state.offerresultData || {};
    const escapedKeyword = clean(config.escapedKeywords) || input.keyword;
    const sessionId = clean(resultState.sessionId || state.pageMessage?.sessionId);
    const requestId = clean(config.requestId || resultState.requestId);
    const pageName = clean(state.pageMessage?.pageName) || 'supplier';
    const requestChunk = async (startIndex, asyncCount) => {
      const params = new URLSearchParams(location.search);
      params.delete('charset');
      params.set('async', 'true');
      params.set('asyncCount', String(asyncCount));
      params.set('beginPage', String(input.page));
      params.set('keywords', escapedKeyword);
      params.set('pageSize', '20');
      params.set('requestId', requestId);
      params.set('sessionId', sessionId);
      params.set('startIndex', String(startIndex));
      params.set('pageName', pageName);
      params.set('sortType', input.sortParam);
      const requestUrl = 'https://search.1688.com/service/companySearchBusinessService?'
        + params.toString();
      const response = await fetch(requestUrl, {
        method: 'GET',
        mode: 'cors',
        credentials: 'include'
      });
      if (!response.ok) {
        fail('ALIBABA_1688_COMPANY_SERVICE_FAILED', '1688 供应商搜索接口返回 ' + response.status);
      }
      const body = await response.json();
      const payload = body?.data?.data?.companyWithOfferLists
        ? body.data.data
        : body?.data?.companyWithOfferLists ? body.data : body;
      if (!payload || !Array.isArray(payload.companyWithOfferLists)) {
        fail('ALIBABA_1688_COMPANY_SERVICE_FAILED', '1688 供应商搜索接口没有返回列表数据');
      }
      return { requestUrl, payload };
    };
    const first = await requestChunk(0, 6);
    await new Promise((resolve) => setTimeout(resolve, 400));
    const second = await requestChunk(6, 14);
    if (alibaba1688SecurityBlocked()) {
      fail('ALIBABA_1688_SECURITY_VERIFICATION_REQUIRED', '1688 要求安全验证，请在当前页面处理后重试');
    }
    return {
      keyword: input.keyword,
      page: input.page,
      delayMs: input.delayMs,
      contextUrl: initialUrl,
      requestUrls: [first.requestUrl, second.requestUrl],
      totalPages: Number(first.payload.pageCount || second.payload.pageCount) || undefined,
      totalCount: Number(first.payload.totalCount || second.payload.totalCount) || 0,
      companies: [
        ...first.payload.companyWithOfferLists,
        ...second.payload.companyWithOfferLists
      ].map((item) => ({ ...item, sourcePage: input.page }))
    };
  })()`;
}
function normalizeAlibaba1688CompanyApiPage(value) {
  const raw = alibaba1688CompanyRecord(value);
  const keyword = alibaba1688CompanyCleanString(raw?.keyword);
  const page = positiveInteger2(raw?.page, 0);
  if (!keyword || !page) throw new Error("1688 \u4F9B\u5E94\u5546\u641C\u7D22\u63A5\u53E3\u54CD\u5E94\u7F3A\u5C11\u8BF7\u6C42\u4E0A\u4E0B\u6587");
  const companies = dedupeAlibaba1688Companies(
    (Array.isArray(raw?.companies) ? raw.companies : []).map((item) => normalizeAlibaba1688CompanyItem(item, page)).filter((item) => item !== null)
  );
  const totalPages = positiveInteger2(raw?.totalPages, 0) || void 0;
  const totalCount = nonNegativeInteger2(raw?.totalCount);
  if (companies.length === 0 && (!totalPages || totalCount > 0)) {
    throw new Error(`1688 \u4F9B\u5E94\u5546\u641C\u7D22\u7B2C ${page} \u9875\u6CA1\u6709\u8FD4\u56DE\u53EF\u5BFC\u51FA\u7684\u516C\u53F8\u6570\u636E`);
  }
  return {
    keyword,
    page,
    delayMs: nonNegativeInteger2(raw?.delayMs),
    ...totalPages ? { totalPages } : {},
    totalCount,
    companies
  };
}
function assertPageIsNotRepeated(page, companies, pages) {
  const current = new Set(companies.map(alibaba1688CompanyIdentity));
  for (const [previousPage, previousCompanies] of pages) {
    if (previousPage === page) continue;
    const previous = new Set(previousCompanies.map(alibaba1688CompanyIdentity));
    const comparable = Math.min(current.size, previous.size);
    if (comparable < 10) continue;
    const overlap = Array.from(current).filter((identity) => previous.has(identity)).length;
    if (overlap / comparable < 0.9) continue;
    throw new Error(
      `\u7B2C ${page} \u9875\u4E0E\u7B2C ${previousPage} \u9875\u8FD4\u56DE\u7684\u4F9B\u5E94\u5546\u9AD8\u5EA6\u91CD\u590D\uFF08${overlap}/${comparable}\uFF09\uFF0C1688 \u672A\u6309\u9875\u7801\u8FD4\u56DE\u6570\u636E\uFF0C\u5DF2\u505C\u6B62\u5BFC\u51FA\uFF1B\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5`
    );
  }
}
function cachedPageIsComplete(snapshot) {
  const expected = snapshot.totalCount && snapshot.totalCount > 0 ? Math.min(20, Math.max(0, snapshot.totalCount - (snapshot.page - 1) * 20)) : 20;
  return snapshot.companies.length >= expected;
}
async function collectAlibaba1688CompanyPages(options) {
  const maxPages = Math.max(1, Math.floor(options.maxPages));
  const evaluate = options.evaluate ?? ((source) => (0, import_plugins.evalPage)(source, {
    timeoutMs: ALIBABA_1688_COMPANY_API_TIMEOUT_MS
  }));
  const pageItems = /* @__PURE__ */ new Map();
  let knownTotalPages;
  let knownTotalCount;
  for (const snapshot of options.cachedPages ?? []) {
    if (snapshot.page < 1 || snapshot.page > maxPages || !snapshot.companies.length || !cachedPageIsComplete(snapshot)) continue;
    pageItems.set(snapshot.page, dedupeAlibaba1688Companies(snapshot.companies));
    knownTotalPages = snapshot.totalPages ?? knownTotalPages;
    knownTotalCount = snapshot.totalCount ?? knownTotalCount;
  }
  let requestCount = 0;
  for (let page = 1; page <= maxPages && page <= (knownTotalPages ?? maxPages); page += 1) {
    if (pageItems.has(page)) continue;
    const delayMs = alibaba1688CompanyRequestDelayMs(options.random);
    options.onProgress?.({
      stage: "requesting",
      page,
      maxPages,
      itemCount: 0,
      requestCount,
      delayMs
    });
    const result = normalizeAlibaba1688CompanyApiPage(await evaluate(
      buildAlibaba1688CompanyApiRequestSource({
        keyword: options.keyword,
        sort: options.sort,
        filterScope: options.filterScope,
        page,
        delayMs
      })
    ));
    requestCount += 1;
    assertPageIsNotRepeated(page, result.companies, pageItems);
    pageItems.set(page, result.companies);
    knownTotalPages = result.totalPages ?? knownTotalPages;
    knownTotalCount = result.totalCount ?? knownTotalCount;
    options.onPage?.({
      page,
      companies: result.companies,
      ...knownTotalPages ? { totalPages: knownTotalPages } : {},
      ...knownTotalCount === void 0 ? {} : { totalCount: knownTotalCount }
    });
    options.onProgress?.({
      stage: "completed",
      page,
      maxPages: Math.min(maxPages, knownTotalPages ?? maxPages),
      itemCount: Array.from(pageItems.values()).flat().length,
      requestCount,
      delayMs
    });
  }
  const requestedPages = Math.min(maxPages, knownTotalPages ?? maxPages);
  const pages = Array.from(pageItems.entries()).filter(([page]) => page <= requestedPages).sort(([left], [right]) => left - right).map(([page, companies2]) => ({
    page,
    companies: companies2,
    ...knownTotalPages ? { totalPages: knownTotalPages } : {},
    ...knownTotalCount === void 0 ? {} : { totalCount: knownTotalCount }
  }));
  const companies = dedupeAlibaba1688Companies(pages.flatMap((snapshot) => snapshot.companies));
  return {
    keyword: options.keyword,
    requestedPages,
    collectedPages: pages.length,
    requestCount,
    serviceRequestCount: requestCount * 2,
    pages,
    pageItems: new Map(pages.map((snapshot) => [snapshot.page, snapshot.companies])),
    companies
  };
}

// packages/tx/1688/company-search/match.ts
var import_plugins2 = require("@dabi/plugins");

// packages/tx/1688/company-search/match.json
var match_default = {
  includeUrlPatterns: [
    "^https?://s\\.1688\\.com/company/company_search\\.htm(?:[?#]|$)"
  ]
};

// packages/tx/1688/company-search/match.ts
var IGNORED_SCOPE_PARAMS = /* @__PURE__ */ new Set([
  "keywords",
  "beginPage",
  "page",
  "pageNo",
  "sortType",
  "spm",
  "_",
  "sessionId",
  "requestId",
  "userId",
  "lastLoginUserId",
  "lastLoginMemberId",
  "gStId",
  "abInfo",
  "p4pAbBuckets",
  "async",
  "asyncCount",
  "startIndex",
  "pageSize",
  "pageName",
  "charset"
]);
function isAlibaba1688CompanySearchUrl(value) {
  return (0, import_plugins2.matchURL)(value, match_default).matched;
}
function alibaba1688CompanySearchKeywordFromUrl(value) {
  try {
    const keyword = new URL(value).searchParams.get("keywords")?.trim() ?? "";
    return keyword.includes("\uFFFD") ? "" : keyword;
  } catch {
    return "";
  }
}
function alibaba1688CompanySearchKeywordIdentityFromUrl(value) {
  try {
    return new URL(value).search.match(/(?:^|[?&])keywords=([^&]*)/u)?.[1] ?? "";
  } catch {
    return "";
  }
}
function alibaba1688CompanySearchScopeKeyFromUrl(value) {
  try {
    const url4 = new URL(value);
    return JSON.stringify(Array.from(url4.searchParams.entries()).filter(([key]) => !IGNORED_SCOPE_PARAMS.has(key) && !/^utm_/iu.test(key)).sort(([leftKey, leftValue], [rightKey, rightValue]) => leftKey.localeCompare(rightKey) || leftValue.localeCompare(rightValue)));
  } catch {
    return "[]";
  }
}
function alibaba1688CompanySearchSortFromUrl(value) {
  try {
    const sort2 = new URL(value).searchParams.get("sortType")?.trim().toLowerCase();
    if (sort2 === "lookback") return "lookback";
    if (sort2 === "wwresponserate") return "response-rate";
    if (sort2 === "bookedcount") return "booked-count";
    return "default";
  } catch {
    return "default";
  }
}
function matchAlibaba1688CompanySearch(context) {
  return isAlibaba1688CompanySearchUrl(context.url);
}

// packages/tx/1688/company-search/model.ts
function alibaba1688CompanySortLabel(sort2) {
  if (sort2 === "lookback") return "\u56DE\u5934\u7387\u6392\u5E8F";
  if (sort2 === "response-rate") return "\u54CD\u5E94\u7387\u6392\u5E8F";
  if (sort2 === "booked-count") return "\u6210\u4EA4\u6570\u91CF\u6392\u5E8F";
  return "\u7EFC\u5408\u6392\u5E8F";
}

// packages/tx/1688/company-search/probe.ts
var ALIBABA_1688_COMPANY_SEARCH_PROBE_JS = String.raw`(() => {
  const clean = (value) => value == null ? '' : String(value).trim();
  const positiveInt = (value) => {
    const number = Math.floor(Number(value));
    return Number.isFinite(number) && number > 0 ? number : undefined;
  };
  const clone = (value) => {
    try { return JSON.parse(JSON.stringify(value)); } catch { return null; }
  };
  const companyProps = (element) => {
    const fiberKey = Object.keys(element || {}).find((key) => key.startsWith('__reactInternalInstance$'));
    let fiber = fiberKey ? element[fiberKey] : null;
    for (let depth = 0; fiber && depth < 10; depth += 1, fiber = fiber.return) {
      const props = fiber.memoizedProps || fiber.pendingProps;
      if (props && props.companyModel) return clone(props);
    }
    return null;
  };
  const url = new URL(location.href);
  const state = window.data || {};
  const results = state.offerresultData || {};
  const config = state.pageConfigData || {};
  const currentPage = positiveInt(url.searchParams.get('beginPage'))
    || positiveInt(config.beginPage)
    || 1;
  const cards = Array.from(document.querySelectorAll('.company-offer-card'));
  const rendered = cards.map(companyProps).filter(Boolean);
  const initial = Array.isArray(results.companyWithOfferLists)
    ? results.companyWithOfferLists.map(clone).filter(Boolean)
    : [];
  const visibleCompanies = rendered.length ? rendered : initial;
  const urlKeyword = clean(url.searchParams.get('keywords'));
  // The search box value is only a draft until the user submits it. Reading
  // input.value here would change the SidePanel identity on every keystroke.
  // The applied result state is authoritative; the URL is a UTF-8 fallback
  // for pages whose result state has not exposed the keyword yet.
  const keyword = clean(results.keywords)
    || (urlKeyword.includes('\uFFFD') ? '' : urlKeyword);
  const coverImage = clean(document.querySelector('.company-offer-card img')?.currentSrc)
    || clean(document.querySelector('.company-offer-card img')?.src);
  const reportField = (report, key) => clean(report).split('^')
    .map((part) => part.split('@'))
    .find((parts) => parts[0] === key)?.slice(1).join('@') || '';
  const filterValues = (value) => clean(value).split(/[;,]/).map(clean).filter(Boolean);
  const filterParameters = ['postCategoryId', 'featurePair'];
  const currentFilters = new Map(filterParameters.map((parameter) => [
    parameter,
    new Set(filterValues(url.searchParams.get(parameter)))
  ]));
  const filterOptions = [];
  const filterOptionKeys = new Set();
  const rowName = (element, report) => {
    const reported = reportField(report, 'group_label');
    if (reported) return reported.replace(/[：:]\s*$/, '');
    let row = element.closest(
      '.sn-row, .sm-widget-row, [class*="filter-row"], [class*="filt-row"]'
    );
    for (let depth = 0; row && depth < 5; depth += 1, row = row.parentElement) {
      const known = clean(row.querySelector(
        '.sn-item-label, .sm-widget-title label, [class*="filter-label"], [class*="filt-label"]'
      )?.textContent).replace(/[：:]\s*$/, '');
      if (known && known.length <= 30) return known;
      const match = clean(row.textContent).match(/^([^：:\n]{1,30})\s*[：:]/);
      if (match) return clean(match[1]);
    }
    return '';
  };
  const addFilterOption = (parameter, id, name, value) => {
    const normalizedName = clean(name).replace(/[：:]\s*$/, '');
    const normalizedValue = clean(value);
    const normalizedId = clean(id);
    if (!filterParameters.includes(parameter) || !normalizedId || !normalizedName || !normalizedValue) return;
    const key = parameter + '\u0000' + normalizedId;
    if (filterOptionKeys.has(key)) return;
    filterOptionKeys.add(key);
    filterOptions.push({ parameter, id: normalizedId, name: normalizedName, value: normalizedValue });
  };
  for (const element of Array.from(document.querySelectorAll('[data-aplus-report]'))) {
    const report = clean(element.getAttribute('data-aplus-report'));
    const parameter = reportField(report, 'sub_object_type');
    if (!filterParameters.includes(parameter)) continue;
    addFilterOption(
      parameter,
      reportField(report, 'object_id'),
      rowName(element, report),
      clean(element.textContent) || reportField(report, 'object_value')
    );
  }
  for (const element of Array.from(document.querySelectorAll('a[href]'))) {
    let target;
    try { target = new URL(element.href, location.href); } catch { continue; }
    const report = clean(
      element.getAttribute('data-aplus-report')
      || element.closest('[data-aplus-report]')?.getAttribute('data-aplus-report')
    );
    const name = rowName(element, report);
    const value = clean(element.textContent) || reportField(report, 'object_value');
    if (!name || !value) continue;
    for (const parameter of filterParameters) {
      const targetValues = filterValues(target.searchParams.get(parameter));
      const currentValues = currentFilters.get(parameter) || new Set();
      for (const id of targetValues.filter((item) => !currentValues.has(item))) {
        addFilterOption(parameter, id, name, value);
      }
    }
  }
  return {
    keyword,
    pageTitle: document.title,
    currentPage,
    totalPages: positiveInt(results.pageCount),
    totalCount: Math.max(0, Math.floor(Number(results.totalCount) || 0)),
    rawVisibleCount: Math.max(cards.length, visibleCompanies.length),
    coverImage,
    filterOptions,
    visibleCompanies
  };
})()`;

// packages/tx/1688/company-search/page-cache.ts
var datasets = /* @__PURE__ */ new Map();
var DATASET_CACHE_LIMIT = 40;
var COMPANY_PAGE_SIZE = 20;
function fallbackPageIdentity(urlValue) {
  try {
    const url4 = new URL(urlValue);
    for (const key of ["beginPage", "page", "pageNo"]) url4.searchParams.delete(key);
    url4.hash = "";
    return url4.toString();
  } catch {
    return urlValue;
  }
}
function datasetKey(context, data) {
  const identity = "tabId" in context && context.tabId != null ? `tab:${context.tabId}` : "pageIdentitySeed" in context && context.pageIdentitySeed ? context.pageIdentitySeed : "pageIdentity" in context && context.pageIdentity ? context.pageIdentity : fallbackPageIdentity(context.url);
  return `${identity}\0${data.keyword}\0${data.filterScope}\0${data.sort}`;
}
function pageSignature(snapshot) {
  return JSON.stringify(snapshot.companies.map((company) => [
    company.companyId,
    company.loginId ?? "",
    company.companyUrl,
    company.company
  ]));
}
function mergePageSnapshots(previous, current) {
  return {
    page: current.page,
    companies: dedupeAlibaba1688Companies([
      ...previous?.companies ?? [],
      ...current.companies
    ]),
    ...current.totalPages ?? previous?.totalPages ? {
      totalPages: current.totalPages ?? previous?.totalPages
    } : {},
    ...current.totalCount ?? previous?.totalCount ? {
      totalCount: current.totalCount ?? previous?.totalCount
    } : {}
  };
}
function replacePageSnapshot(previous, current) {
  return {
    ...current,
    ...current.totalPages ?? previous?.totalPages ? {
      totalPages: current.totalPages ?? previous?.totalPages
    } : {},
    ...current.totalCount ?? previous?.totalCount ? {
      totalCount: current.totalCount ?? previous?.totalCount
    } : {}
  };
}
function isCompletePageSnapshot(snapshot) {
  const expected = snapshot.totalCount && snapshot.totalCount > 0 ? Math.min(COMPANY_PAGE_SIZE, Math.max(
    0,
    snapshot.totalCount - (snapshot.page - 1) * COMPANY_PAGE_SIZE
  )) : COMPANY_PAGE_SIZE;
  return snapshot.companies.length >= expected;
}
function touch(key, dataset) {
  datasets.delete(key);
  datasets.set(key, dataset);
  while (datasets.size > DATASET_CACHE_LIMIT) {
    const oldest = datasets.keys().next().value;
    if (oldest == null) break;
    datasets.delete(oldest);
  }
}
function rememberAlibaba1688CompanyPage(context, data, snapshot) {
  const key = datasetKey(context, data);
  const dataset = datasets.get(key) ?? {
    pages: /* @__PURE__ */ new Map(),
    pendingPages: /* @__PURE__ */ new Map(),
    revision: 0
  };
  const isLivePage = snapshot === void 0;
  const candidate = snapshot ?? {
    page: data.currentPage,
    companies: data.visibleCompanies,
    ...data.totalPages ? { totalPages: data.totalPages } : {},
    ...data.totalCount === void 0 ? {} : { totalCount: data.totalCount }
  };
  const normalized = {
    ...candidate,
    companies: dedupeAlibaba1688Companies(candidate.companies)
  };
  const expectedOnLivePage = data.totalCount && data.totalCount > 0 ? Math.min(COMPANY_PAGE_SIZE, Math.max(0, data.totalCount - (data.currentPage - 1) * COMPANY_PAGE_SIZE)) : COMPANY_PAGE_SIZE;
  const livePageIsComplete = !isLivePage || (data.rawVisibleCount ?? normalized.companies.length) >= expectedOnLivePage && normalized.companies.length >= expectedOnLivePage;
  if (normalized.page > 0 && normalized.companies.length > 0) {
    const completePage = dataset.pages.get(normalized.page);
    if (isLivePage) {
      if (livePageIsComplete && isCompletePageSnapshot(normalized)) {
        const replacement = replacePageSnapshot(completePage, normalized);
        if (!completePage || pageSignature(completePage) !== pageSignature(replacement)) {
          dataset.pages.set(replacement.page, replacement);
          dataset.revision += 1;
        }
        dataset.pendingPages.delete(normalized.page);
      }
    } else if (completePage) {
      if (isCompletePageSnapshot(normalized)) {
        const replacement = replacePageSnapshot(completePage, normalized);
        if (pageSignature(completePage) !== pageSignature(replacement)) {
          dataset.pages.set(replacement.page, replacement);
          dataset.revision += 1;
        }
      }
      dataset.pendingPages.delete(normalized.page);
    } else {
      const pendingPage = dataset.pendingPages.get(normalized.page);
      const accumulated = mergePageSnapshots(pendingPage, normalized);
      if (isCompletePageSnapshot(accumulated)) {
        dataset.pages.set(accumulated.page, accumulated);
        dataset.pendingPages.delete(accumulated.page);
        dataset.revision += 1;
      } else {
        dataset.pendingPages.set(accumulated.page, accumulated);
      }
    }
  }
  touch(key, dataset);
  return snapshotFor(dataset);
}
function readAlibaba1688CompanyPageCache(context, data) {
  const key = datasetKey(context, data);
  const dataset = datasets.get(key);
  if (!dataset) return { pages: [], visitedMaxPage: 1, revision: 0 };
  touch(key, dataset);
  return snapshotFor(dataset);
}
function snapshotFor(dataset) {
  const pages = Array.from(dataset.pages.values()).sort((left, right) => left.page - right.page);
  return {
    pages,
    visitedMaxPage: Math.max(1, ...pages.map((page) => page.page)),
    revision: dataset.revision
  };
}

// packages/tx/1688/company-search/action-handler.ts
var actionCache = /* @__PURE__ */ new Map();
var ACTION_CACHE_LIMIT = 40;
function safeSegment(value, fallback) {
  return value.trim().replace(/[\\/:*?"<>|]/gu, "").replace(/[\s.]+$/gu, "").slice(0, 120) || fallback;
}
function filterFingerprint(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36).padStart(7, "0");
}
function dimensionFileSuffix(data) {
  const hasCategoryFilter = /"(?:featurePair|postCategoryId)"/u.test(data.filterScope);
  if (!data.dimensions.length && !hasCategoryFilter) return "";
  const readable = data.dimensions.length ? safeSegment(
    data.dimensions.map((dimension) => `${dimension.name}-${dimension.value}`).join("_"),
    "\u7B5B\u9009\u6761\u4EF6"
  ).slice(0, 72) : "\u7B5B\u9009\u6761\u4EF6";
  return `_${readable}_\u7B5B\u9009-${filterFingerprint(data.filterScope)}`;
}
function dateStamp(date = /* @__PURE__ */ new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}
function outputGroup(data) {
  return [
    "1688",
    "\u641C\u7D22",
    `${safeSegment(data.keyword, "\u4F9B\u5E94\u5546")}-\u627E\u4F9B\u5E94\u5546-${alibaba1688CompanySortLabel(data.sort)}`,
    dateStamp()
  ].join("/");
}
function targetPageCount(payload, data) {
  const observed = Math.max(
    1,
    data.currentPage,
    data.visitedMaxPage ?? 1,
    Math.floor(Number(payload?.visitedMaxPage) || 0)
  );
  const requested = Math.max(
    ALIBABA_1688_COMPANY_DEFAULT_EXPORT_PAGES,
    observed,
    Math.floor(Number(payload?.maxPages) || 0)
  );
  return Math.max(1, Math.min(
    ALIBABA_1688_COMPANY_MAX_EXPORT_PAGES,
    requested,
    data.totalPages ?? requested
  ));
}
function pageLabel(count) {
  return count === 1 ? "\u7B2C 1 \u9875" : `\u524D ${count} \u9875`;
}
function cacheKey(context, data, maxPages, revision) {
  const tab = context.tabId == null ? context.url : `tab:${context.tabId}`;
  return `${tab}|${data.keyword}|${data.filterScope}|${data.sort}|${maxPages}|${revision}`;
}
function remember(key, prepared) {
  actionCache.delete(key);
  actionCache.set(key, prepared);
  while (actionCache.size > ACTION_CACHE_LIMIT) {
    const oldest = actionCache.keys().next().value;
    if (oldest == null) break;
    actionCache.delete(oldest);
  }
}
function payloadSort(value) {
  const text13 = alibaba1688CompanyCleanString(value);
  if (text13 === "lookback" || text13 === "response-rate" || text13 === "booked-count") return text13;
  return "default";
}
async function prepareCollection(context) {
  const payload = alibaba1688CompanyRecord(context.payload);
  const fallback = {
    keyword: alibaba1688CompanyCleanString(payload?.keyword),
    pageTitle: context.title?.trim() || "",
    filterScope: alibaba1688CompanySearchScopeKeyFromUrl(context.url),
    sort: alibaba1688CompanySearchSortFromUrl(context.url),
    dimensions: Array.isArray(payload?.dimensions) ? payload.dimensions : []
  };
  const initialData = normalizeAlibaba1688CompanySearchSummary(
    await (0, import_plugins3.evalPage)(ALIBABA_1688_COMPANY_SEARCH_PROBE_JS, { timeoutMs: 15e3 }),
    fallback
  );
  if (!initialData.keyword) throw new Error("\u6CA1\u6709\u8BFB\u53D6\u5230\u4F9B\u5E94\u5546\u641C\u7D22\u5173\u952E\u8BCD");
  const observed = rememberAlibaba1688CompanyPage(context, initialData);
  initialData.visitedMaxPage = observed.visitedMaxPage;
  initialData.collectedPages = observed.pages.map((page) => page.page);
  const maxPages = targetPageCount(payload, initialData);
  const key = cacheKey(context, initialData, maxPages, observed.revision);
  const cached = actionCache.get(key);
  if (cached) return { ...cached, cacheHit: true };
  const cachedPages = readAlibaba1688CompanyPageCache(
    context,
    initialData
  ).pages.filter((page) => page.page <= maxPages);
  const collection = await collectAlibaba1688CompanyPages({
    keyword: initialData.keyword,
    sort: initialData.sort,
    filterScope: initialData.filterScope,
    maxPages,
    cachedPages,
    onPage(snapshot) {
      rememberAlibaba1688CompanyPage(context, initialData, snapshot);
    },
    onProgress(progress) {
      const completed = progress.stage === "completed" ? progress.page : progress.page - 1;
      const ratio = Math.max(0, Math.min(1, completed / Math.max(1, progress.maxPages)));
      (0, import_plugins3.updateActionStatus)({
        phase: "running",
        progress: Math.round(12 + ratio * 72),
        message: progress.stage === "requesting" ? `\u6B63\u5728\u8BFB\u53D6\u7B2C ${progress.page}/${progress.maxPages} \u9875\u4F9B\u5E94\u5546\u4FE1\u606F` : `\u5DF2\u8BFB\u53D6 ${progress.itemCount} \u5BB6\u4F9B\u5E94\u5546`
      });
    }
  });
  for (const page of collection.pages) rememberAlibaba1688CompanyPage(context, initialData, page);
  const prepared = { initialData, targetPageCount: collection.requestedPages, collection };
  const latest = readAlibaba1688CompanyPageCache(context, initialData);
  remember(cacheKey(context, initialData, maxPages, latest.revision), prepared);
  return { ...prepared, cacheHit: false };
}
function samplesText(products3, field) {
  return products3.map((product) => {
    const value = product[field];
    return value == null || value === "" ? "" : String(value);
  }).filter(Boolean).join("\uFF1B");
}
function companiesTable(data, companies) {
  const columns = [
    { key: "sequence", header: "\u5E8F\u53F7", format: "integer" },
    { key: "companyId", header: "\u4F9B\u5E94\u5546ID", format: "text" },
    { key: "company", header: "\u4F9B\u5E94\u5546\u540D\u79F0", format: "text" },
    { key: "companyType", header: "\u4F9B\u5E94\u5546\u7C7B\u578B", format: "text" },
    { key: "city", header: "\u6240\u5728\u5730\u533A", format: "text" },
    { key: "address", header: "\u5730\u5740", format: "text" },
    { key: "businessMode", header: "\u7ECF\u8425\u6A21\u5F0F", format: "text" },
    { key: "mainCategories", header: "\u4E3B\u8425\u54C1\u7C7B", format: "text", joinWith: "\u3001" },
    { key: "yearsOnPlatform", header: "\u7ECF\u8425\u5E74\u9650", format: "integer" },
    { key: "capabilities", header: "\u52A0\u5DE5\u4E0E\u63A5\u5355\u80FD\u529B", format: "text", joinWith: "\u3001" },
    { key: "factoryArea", header: "\u5382\u623F\u9762\u79EF(\u33A1)", format: "number", decimals: 0 },
    { key: "employeeScale", header: "\u5458\u5DE5\u89C4\u6A21", format: "text" },
    { key: "responseRate", header: "\u54CD\u5E94\u7387", format: "percent", decimals: 0 },
    { key: "fulfillmentRate", header: "\u5C65\u7EA6\u7387", format: "percent", decimals: 0 },
    { key: "repurchaseRate", header: "\u56DE\u5934\u7387", format: "percent", decimals: 0 },
    { key: "recentTradeValue", header: "\u8FD13\u4E2A\u6708\u6210\u4EA4", format: "text" },
    { key: "bookedCount", header: "\u6210\u4EA4\u6570\u91CF", format: "integer" },
    { key: "serviceScore", header: "\u7EFC\u5408\u670D\u52A1\u5206", format: "number", decimals: 2 },
    { key: "factoryLevel", header: "\u5DE5\u5382\u7B49\u7EA7", format: "text" },
    { key: "qualificationTags", header: "\u8BA4\u8BC1\u4E0E\u6807\u7B7E", format: "text", joinWith: "\u3001" },
    { key: "sampleProducts", header: "\u6837\u54C1\u5546\u54C1", format: "text" },
    { key: "samplePrices", header: "\u6837\u54C1\u4EF7\u683C", format: "text" },
    { key: "sampleMonthlySales", header: "\u6837\u54C1\u8FD1\u6708\u9500\u91CF", format: "text" },
    { key: "sampleUrls", header: "\u6837\u54C1\u94FE\u63A5", format: "text" },
    { key: "sourcePage", header: "\u9875\u9762\u9875\u7801", format: "integer" },
    { key: "mainImage", header: "\u4F9B\u5E94\u5546\u4E3B\u56FE", format: "text" },
    { key: "companyUrl", header: "\u4F9B\u5E94\u5546\u94FE\u63A5", format: "text" },
    { key: "loginId", header: "\u65FA\u65FAID", format: "text" },
    { key: "keyword", header: "\u641C\u7D22\u5173\u952E\u8BCD", format: "text" },
    { key: "sort", header: "\u6392\u5E8F\u65B9\u5F0F", format: "text" }
  ];
  return {
    fileName: `${safeSegment(data.keyword, "1688\u4F9B\u5E94\u5546").slice(0, 48)}_\u4F9B\u5E94\u5546\u5217\u8868_${alibaba1688CompanySortLabel(data.sort)}${dimensionFileSuffix(data)}.csv`,
    columns,
    rows: companies.map((company, index) => {
      const { productSamples, ...companyFields } = company;
      return {
        sequence: index + 1,
        ...companyFields,
        sampleProducts: samplesText(productSamples, "subject"),
        samplePrices: samplesText(productSamples, "price"),
        sampleMonthlySales: samplesText(productSamples, "monthlySales"),
        sampleUrls: samplesText(productSamples, "offerUrl"),
        keyword: data.keyword,
        sort: alibaba1688CompanySortLabel(data.sort)
      };
    })
  };
}
async function exportCompanies(context) {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  const payload = alibaba1688CompanyRecord(context.payload);
  const requestedSort = payloadSort(payload?.sort);
  (0, import_plugins3.updateActionStatus)({
    phase: "running",
    progress: 8,
    message: `\u6B63\u5728\u51C6\u5907\u5BFC\u51FA\u524D ${Math.max(ALIBABA_1688_COMPANY_DEFAULT_EXPORT_PAGES, Number(payload?.maxPages) || 0)} \u9875${alibaba1688CompanySortLabel(requestedSort)}\u4F9B\u5E94\u5546\u4FE1\u606F`
  });
  let prepared;
  try {
    prepared = await prepareCollection(context);
  } catch (error) {
    const message = error instanceof Error ? error.message : "1688 \u4F9B\u5E94\u5546\u591A\u9875\u91C7\u96C6\u5931\u8D25";
    return {
      status: "error",
      runId,
      errorCode: /安全验证|验证码|滑块|访问过于频繁/u.test(message) ? "ALIBABA_1688_SECURITY_VERIFICATION_REQUIRED" : "ALIBABA_1688_COMPANY_MULTI_PAGE_FAILED",
      message
    };
  }
  const { companies, pageItems } = prepared.collection;
  (0, import_plugins3.updateActionStatus)({
    phase: "running",
    progress: 88,
    message: `\u5DF2\u83B7\u53D6 ${companies.length} \u5BB6\u4F9B\u5E94\u5546\uFF0C\u6B63\u5728\u751F\u6210\u6587\u4EF6`
  });
  const saved = await (0, import_plugins3.saveCSV)({
    path: outputGroup(prepared.initialData),
    tables: [companiesTable(prepared.initialData, companies)],
    resourceCacheMetadata: {
      keyword: prepared.initialData.keyword,
      filterScope: prepared.initialData.filterScope,
      sort: alibaba1688CompanySortLabel(prepared.initialData.sort),
      dimensions: prepared.initialData.dimensions,
      sourcePages: Array.from(pageItems.keys()),
      maxPages: prepared.targetPageCount,
      totalPages: prepared.initialData.totalPages ?? null,
      totalCount: prepared.initialData.totalCount ?? null,
      pageCounts: Object.fromEntries(Array.from(pageItems.entries()).map(([page, items]) => [page, items.length])),
      requestCount: prepared.cacheHit ? 0 : prepared.collection.serviceRequestCount,
      count: companies.length
    }
  });
  if (!saved.ok || saved.saved.length === 0) {
    return {
      status: "error",
      runId,
      errorCode: "CSV_SAVE_FAILED",
      message: saved.message || "1688 \u4F9B\u5E94\u5546 CSV \u4FDD\u5B58\u5931\u8D25"
    };
  }
  return {
    status: "done",
    runId,
    progress: 100,
    count: companies.length,
    collectedCount: companies.length,
    outputFiles: saved.saved.map((item) => item.path),
    fileIds: saved.saved.map((item) => item.fileId),
    dataDir: saved.dataDir,
    message: `\u5DF2\u5BFC\u51FA${pageLabel(prepared.targetPageCount)}${alibaba1688CompanySortLabel(prepared.initialData.sort)} ${companies.length} \u5BB6\u4F9B\u5E94\u5546`,
    context: {
      keyword: prepared.initialData.keyword,
      sourcePages: Array.from(pageItems.keys()),
      pageCounts: Object.fromEntries(Array.from(pageItems.entries()).map(([page, items]) => [page, items.length])),
      collectionRounds: prepared.cacheHit ? 0 : prepared.collection.requestCount
    }
  };
}
async function runAlibaba1688CompanySearchAction(context) {
  if (context.capability === ALIBABA_1688_COMPANY_EXPORT_CAPABILITY) return exportCompanies(context);
  return {
    status: "error",
    runId: `sidepanel-action:${context.capability}:${Date.now()}`,
    errorCode: "UNSUPPORTED_ACTION",
    message: `\u4E0D\u652F\u6301\u7684 1688 \u4F9B\u5E94\u5546\u641C\u7D22\u52A8\u4F5C\uFF1A${context.capability}`
  };
}

// packages/tx/1688/company-search/filter-dimensions.ts
var optionCacheByContext = /* @__PURE__ */ new Map();
var CONTEXT_CACHE_LIMIT = 40;
var OPTION_CACHE_LIMIT = 500;
function clean(value) {
  return value == null ? "" : String(value).trim();
}
function record(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function contextKey(context) {
  return context.tabId == null ? context.pageIdentitySeed ?? context.pageIdentity ?? context.url : `tab:${context.tabId}`;
}
function optionKey(parameter, id) {
  return `${parameter}\0${id}`;
}
function normalizeOption(value) {
  const raw = record(value);
  if (!raw) return null;
  const parameter = clean(raw.parameter);
  const id = clean(raw.id);
  const name = clean(raw.name).replace(/[：:]\s*$/u, "");
  const optionValue = clean(raw.value);
  if (parameter !== "featurePair" && parameter !== "postCategoryId" || !id || !name || !optionValue) return null;
  return { parameter, id, name, value: optionValue };
}
function rawOptions(value) {
  const raw = record(value);
  return (Array.isArray(raw?.filterOptions) ? raw.filterOptions : []).map(normalizeOption).filter((option) => option !== null);
}
function activeOptions(urlValue) {
  try {
    const url4 = new URL(urlValue);
    return ["postCategoryId", "featurePair"].flatMap((parameter) => clean(url4.searchParams.get(parameter)).split(/[;,]/u).map((id) => id.trim()).filter(Boolean).map((id) => ({ parameter, id })));
  } catch {
    return [];
  }
}
function rememberOptions(context, options) {
  const key = contextKey(context);
  const cache = optionCacheByContext.get(key) ?? /* @__PURE__ */ new Map();
  for (const option of options) {
    const key2 = optionKey(option.parameter, option.id);
    cache.delete(key2);
    cache.set(key2, option);
  }
  while (cache.size > OPTION_CACHE_LIMIT) {
    const oldest = cache.keys().next().value;
    if (oldest == null) break;
    cache.delete(oldest);
  }
  optionCacheByContext.delete(key);
  optionCacheByContext.set(key, cache);
  while (optionCacheByContext.size > CONTEXT_CACHE_LIMIT) {
    const oldest = optionCacheByContext.keys().next().value;
    if (oldest == null) break;
    optionCacheByContext.delete(oldest);
  }
  return cache;
}
function resolveAlibaba1688CompanySearchDimensions(input) {
  const cache = rememberOptions(input.context, rawOptions(input.raw));
  const grouped = /* @__PURE__ */ new Map();
  for (const active of activeOptions(input.url)) {
    const option = cache.get(optionKey(active.parameter, active.id));
    if (!option) continue;
    const values2 = grouped.get(option.name) ?? [];
    if (!values2.includes(option.value)) values2.push(option.value);
    grouped.set(option.name, values2);
  }
  const dimensions4 = Array.from(grouped.entries()).map(([name, values2]) => ({ name, value: values2.join("\u3001") }));
  return { ...input.data, dimensions: dimensions4 };
}

// packages/tx/1688/company-search/viewmodel.ts
var COMPANY_REFERENCE = { token: "@\u4F9B\u5E94\u5546\u641C\u7D22\u7ED3\u679C", label: "\u4F9B\u5E94\u5546\u641C\u7D22\u7ED3\u679C" };
var RESOURCE_CACHE_TARGET_KEY_MAX_LENGTH = 256;
var RESOURCE_CACHE_SOURCE_IDENTITY_MAX_LENGTH = 512;
function cacheText(value, maximum) {
  return value.slice(0, maximum);
}
function observedMaxPage(data) {
  return Math.max(1, data.currentPage, data.visitedMaxPage ?? 1);
}
function exportPageCount(data) {
  const requested = Math.max(ALIBABA_1688_COMPANY_DEFAULT_EXPORT_PAGES, observedMaxPage(data));
  return Math.max(1, Math.min(
    ALIBABA_1688_COMPANY_MAX_EXPORT_PAGES,
    requested,
    data.totalPages ?? requested
  ));
}
function pageLabel2(count) {
  return count === 1 ? "\u7B2C 1 \u9875" : `\u524D ${count} \u9875`;
}
function actionPayload(data) {
  return {
    keyword: data.keyword,
    filterScope: data.filterScope,
    sort: data.sort,
    currentPage: data.currentPage,
    visitedMaxPage: data.visitedMaxPage,
    totalPages: data.totalPages,
    totalCount: data.totalCount,
    collectedPages: data.collectedPages,
    dimensions: data.dimensions,
    maxPages: exportPageCount(data),
    companies: data.visibleCompanies
  };
}
function companyResource(data) {
  const sortLabel = alibaba1688CompanySortLabel(data.sort);
  const exportPages = exportPageCount(data);
  const resourcePages = Math.min(observedMaxPage(data), data.totalPages ?? observedMaxPage(data));
  const action = {
    id: "export-companies",
    type: "export",
    // The selected sort is the button's business identity. Keep it visible
    // instead of using the generic “下载” label.
    label: sortLabel,
    capability: ALIBABA_1688_COMPANY_EXPORT_CAPABILITY,
    tooltip: `\u5BFC\u51FA${pageLabel2(exportPages)}${sortLabel}\u4F9B\u5E94\u5546\u4FE1\u606F`,
    payload: actionPayload(data),
    defaultState: "ready",
    metadata: {
      cacheResourceKind: "1688-company-search.companies.csv",
      cacheSourceIdentity: cacheText(
        `scope:${data.filterScope}:sort:${data.sort}:companies`,
        RESOURCE_CACHE_SOURCE_IDENTITY_MAX_LENGTH
      ),
      cacheLabel: sortLabel,
      maxPages: exportPages,
      readyTooltip: `\u70B9\u51FB\u5BFC\u51FA${pageLabel2(exportPages)}${sortLabel}\u4F9B\u5E94\u5546\u4FE1\u606F`,
      runningLabel: "\u5BFC\u51FA\u4E2D",
      runningMessage: `\u6B63\u5728\u8BFB\u53D6${pageLabel2(exportPages)}${sortLabel}\u4F9B\u5E94\u5546\u4FE1\u606F`,
      doneLabel: "\u9884\u89C8",
      doneTooltip: "\u4F9B\u5E94\u5546 CSV \u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8",
      errorLabel: "\u91CD\u8BD5",
      initialProgress: 10
    }
  };
  return {
    id: "1688-company-search:companies",
    title: `${sortLabel} x ${pageLabel2(resourcePages)}`,
    type: "data-table",
    referenceToken: COMPANY_REFERENCE.token,
    previewable: true,
    actions: [action],
    metadata: {
      cardActionId: action.id,
      doneAction: "preview",
      count: data.visibleCompanies.length
    }
  };
}
function buildAlibaba1688CompanySearchResult(input) {
  const { data } = input;
  const keyword = data.keyword.trim();
  const entityKey = keyword ? `1688:company-search:${keyword}` : "1688:company-search:page";
  const datasetKey2 = `${entityKey}:scope:${data.filterScope}:sort:${data.sort}`;
  const resource4 = companyResource(data);
  const info = keyword ? {
    goodsSearch: {
      title: `\u641C\u7D22\u5173\u952E\u8BCD ${keyword} \u7684\u4F9B\u5E94\u5546`,
      keyword,
      tags: []
    }
  } : { title: "1688 \u627E\u4F9B\u5E94\u5546\u641C\u7D22\u9875", tags: [] };
  const filterText = data.dimensions.map((dimension) => `${dimension.name}\uFF1A${dimension.value}`).join("  \n");
  const greeting4 = keyword ? `\u5DF2\u7ECF\u5E2E\u4F60\u770B\u8FC7\u5173\u952E\u8BCD\u300C**${keyword}**\u300D\u7684\u4F9B\u5E94\u5546\u641C\u7D22\u7B2C ${data.currentPage} \u9875\u4E86\u3002` : "\u5DF2\u7ECF\u5E2E\u4F60\u770B\u8FC7\u5F53\u524D 1688 \u627E\u4F9B\u5E94\u5546\u641C\u7D22\u9875\u4E86\u3002";
  return {
    data,
    viewModel: {
      schemaVersion: 1,
      site: "1688",
      platform: "1688",
      module: "alibaba1688.company-search",
      pageType: "search",
      identity: {
        key: entityKey,
        stableKey: datasetKey2,
        displayKey: keyword || "1688 \u627E\u4F9B\u5E94\u5546",
        sourceUrl: input.url,
        sourceTitle: input.title || data.pageTitle || void 0,
        entityType: "search",
        entityId: keyword || void 0
      },
      scope: {
        entityKey,
        datasetKey: datasetKey2,
        pageKey: `page=${data.currentPage}`,
        cacheKey: cacheText(datasetKey2, RESOURCE_CACHE_TARGET_KEY_MAX_LENGTH)
      },
      refreshPolicy: {
        entityChange: "preserve-conversation",
        datasetChange: "replace-resources",
        pageChange: "append-resources",
        urlChange: "refresh",
        contentChange: "refresh"
      },
      interaction: { composerEnabled: true },
      resources: [resource4],
      card: {
        title: "\u4F9B\u5E94\u5546\u4FE1\u606F",
        info,
        sections: [{
          kind: "resources",
          id: "1688-company-search-resources",
          title: "\u8D44\u6E90/\u6570\u636E",
          resourceIds: [resource4.id]
        }]
      },
      suggestions: [
        {
          id: "1688-company-search-compare",
          label: "\u5BF9\u6BD4\u4F9B\u5E94\u5546",
          prompt: "\u8BF7\u57FA\u4E8E\u5F53\u524D\u4F9B\u5E94\u5546\u5217\u8868\uFF0C\u4ECE\u7ECF\u8425\u5E74\u9650\u3001\u7ECF\u8425\u6A21\u5F0F\u3001\u56DE\u5934\u7387\u3001\u54CD\u5E94\u7387\u3001\u6210\u4EA4\u3001\u670D\u52A1\u5206\u3001\u5DE5\u5382\u89C4\u6A21\u548C\u52A0\u5DE5\u80FD\u529B\u7B49\u7EF4\u5EA6\u5BF9\u6BD4\uFF0C\u5E76\u5217\u51FA\u503C\u5F97\u4F18\u5148\u8054\u7CFB\u7684\u4F9B\u5E94\u5546\u53CA\u7406\u7531\u3002 @\u4F9B\u5E94\u5546\u641C\u7D22\u7ED3\u679C",
          requiredResources: [{ resourceId: resource4.id }]
        },
        {
          id: "1688-company-search-shortlist",
          label: "\u7B5B\u9009\u5408\u4F5C\u4F9B\u5E94\u5546",
          prompt: "\u8BF7\u57FA\u4E8E\u5F53\u524D\u4F9B\u5E94\u5546\u5217\u8868\u7B5B\u9009\u9002\u5408\u8FDB\u4E00\u6B65\u8BE2\u76D8\u6216\u6253\u6837\u7684\u5019\u9009\u4F9B\u5E94\u5546\uFF0C\u8BF4\u660E\u4F18\u52BF\u3001\u98CE\u9669\u70B9\u548C\u5EFA\u8BAE\u6838\u5B9E\u7684\u95EE\u9898\u3002 @\u4F9B\u5E94\u5546\u641C\u7D22\u7ED3\u679C",
          requiredResources: [{ resourceId: resource4.id }]
        }
      ],
      references: [{ ...COMPANY_REFERENCE, resourceId: resource4.id }],
      message: filterText ? `${greeting4}

${filterText}` : greeting4
    }
  };
}

// packages/tx/1688/company-search/passive-observation.ts
var import_node_buffer = require("node:buffer");
var ALIBABA_1688_COMPANY_RESULTS_OBSERVATION = {
  id: "1688-company-search-results",
  mode: "network-response",
  lifecycle: "page",
  request: { urlIncludes: ["companySearchBusinessService"] },
  captureBody: true
};
var ALIBABA_1688_COMPANY_STATE_OBSERVATION = {
  id: "1688-company-search-state",
  mode: "poll",
  lifecycle: "sidepanel",
  intervalMs: 500,
  runImmediately: true
};
var alibaba1688CompanySearchObservations = [
  ALIBABA_1688_COMPANY_RESULTS_OBSERVATION,
  ALIBABA_1688_COMPANY_STATE_OBSERVATION
];
var latestRefreshByTab = /* @__PURE__ */ new Map();
var REFRESH_CACHE_LIMIT = 40;
function observationKey(context) {
  return context.tabId == null ? context.pageIdentitySeed ?? context.pageIdentity ?? context.url : `tab:${context.tabId}`;
}
function touchRefresh(key, value) {
  latestRefreshByTab.delete(key);
  latestRefreshByTab.set(key, value);
  while (latestRefreshByTab.size > REFRESH_CACHE_LIMIT) {
    const oldest = latestRefreshByTab.keys().next().value;
    if (oldest == null) break;
    latestRefreshByTab.delete(oldest);
  }
}
function positiveInteger3(value) {
  const number4 = Math.floor(Number(value));
  return Number.isFinite(number4) && number4 > 0 ? number4 : void 0;
}
function nonNegativeInteger3(value) {
  const number4 = Math.floor(Number(value));
  return Number.isFinite(number4) && number4 >= 0 ? number4 : void 0;
}
function decodeBody(bodyText, base64Encoded) {
  const text13 = base64Encoded ? import_node_buffer.Buffer.from(bodyText ?? "", "base64").toString("utf8") : bodyText ?? "";
  try {
    return JSON.parse(text13);
  } catch {
    return null;
  }
}
function extractAlibaba1688ObservedCompanyPage(input) {
  let requestUrl;
  try {
    requestUrl = new URL(input.requestUrl);
  } catch {
    return null;
  }
  if (!/\/service\/companySearchBusinessService/iu.test(requestUrl.pathname)) return null;
  if (alibaba1688CompanySearchScopeKeyFromUrl(requestUrl.toString()) !== input.expectedFilterScope) return null;
  if (alibaba1688CompanyCleanString(requestUrl.searchParams.get("keywords")) !== input.expectedKeyword) return null;
  const expectedSort = input.expectedSort === "response-rate" ? "wwresponserate" : input.expectedSort === "booked-count" ? "bookedcount" : input.expectedSort === "lookback" ? "lookback" : "normal";
  if (alibaba1688CompanyCleanString(requestUrl.searchParams.get("sortType") || "normal").toLowerCase() !== expectedSort) {
    return null;
  }
  const page = positiveInteger3(requestUrl.searchParams.get("beginPage"));
  if (!page) return null;
  const body = alibaba1688CompanyRecord(decodeBody(input.bodyText, input.base64Encoded));
  const firstData = alibaba1688CompanyRecord(body?.data);
  const payload = alibaba1688CompanyRecord(firstData?.data) ?? firstData ?? body;
  const companies = dedupeAlibaba1688Companies(
    (Array.isArray(payload?.companyWithOfferLists) ? payload.companyWithOfferLists : []).map((item) => normalizeAlibaba1688CompanyItem(item, page)).filter((item) => item !== null)
  );
  if (companies.length === 0) return null;
  const totalPages = positiveInteger3(payload?.pageCount);
  const totalCount = nonNegativeInteger3(payload?.totalCount);
  return {
    page,
    companies,
    ...totalPages ? { totalPages } : {},
    ...totalCount === void 0 ? {} : { totalCount }
  };
}
function pagesSignature(pages) {
  return pages.map((page) => `${page.page}:${page.companies.length}`).join("|");
}
function summarySignature(data) {
  return JSON.stringify({
    keyword: data.keyword,
    filterScope: data.filterScope,
    sort: data.sort,
    currentPage: data.currentPage,
    visitedMaxPage: data.visitedMaxPage,
    collectedPages: data.collectedPages,
    dimensions: data.dimensions,
    rawVisibleCount: data.rawVisibleCount,
    companies: data.visibleCompanies.map((company) => [company.companyId, company.company])
  });
}
function dataWithCachedPages(context, data) {
  const cached = rememberAlibaba1688CompanyPage(context, data);
  const currentPage = cached.pages.find((page) => page.page === data.currentPage);
  return {
    ...data,
    visitedMaxPage: cached.visitedMaxPage,
    collectedPages: cached.pages.map((page) => page.page),
    ...currentPage ? {
      rawVisibleCount: currentPage.companies.length,
      visibleCompanies: currentPage.companies
    } : {}
  };
}
async function observeAlibaba1688CompanySearch(context) {
  if (context.event.mode !== "network-response" && context.event.mode !== "poll") return null;
  const liveUrl = await context.eval("location.href").catch(() => context.url);
  const refreshKey = observationKey(context);
  if (context.event.mode === "poll") {
    const previous = latestRefreshByTab.get(refreshKey);
    if (!previous || previous.url !== liveUrl) {
      touchRefresh(refreshKey, { url: liveUrl, signature: "" });
      return null;
    }
  }
  const fallback = {
    keyword: alibaba1688CompanySearchKeywordFromUrl(liveUrl),
    pageTitle: context.title ?? "",
    filterScope: alibaba1688CompanySearchScopeKeyFromUrl(liveUrl),
    sort: alibaba1688CompanySearchSortFromUrl(liveUrl)
  };
  if (context.event.mode === "poll") {
    const raw2 = await context.eval(ALIBABA_1688_COMPANY_SEARCH_PROBE_JS).catch(() => null);
    const data2 = dataWithCachedPages(
      context,
      resolveAlibaba1688CompanySearchDimensions({
        context,
        url: liveUrl,
        raw: raw2,
        data: normalizeAlibaba1688CompanySearchSummary(raw2, fallback)
      })
    );
    if (!data2.keyword) return null;
    const signature = summarySignature(data2);
    if (latestRefreshByTab.get(refreshKey)?.signature === signature) return null;
    touchRefresh(refreshKey, { url: liveUrl, signature });
    return buildAlibaba1688CompanySearchResult({ data: data2, url: liveUrl, title: context.title });
  }
  const observed = extractAlibaba1688ObservedCompanyPage({
    requestUrl: context.event.request.url,
    bodyText: context.event.bodyText,
    base64Encoded: context.event.base64Encoded,
    expectedKeyword: fallback.keyword,
    expectedFilterScope: fallback.filterScope,
    expectedSort: fallback.sort
  });
  if (!observed || !fallback.keyword) return null;
  const raw = await context.eval(ALIBABA_1688_COMPANY_SEARCH_PROBE_JS).catch(() => null);
  const data = resolveAlibaba1688CompanySearchDimensions({
    context,
    url: liveUrl,
    raw,
    data: normalizeAlibaba1688CompanySearchSummary(raw, fallback)
  });
  if (data.keyword !== fallback.keyword || data.filterScope !== fallback.filterScope || data.sort !== fallback.sort) return null;
  const before = readAlibaba1688CompanyPageCache(context, data);
  const after = rememberAlibaba1688CompanyPage(context, data, observed);
  if (pagesSignature(before.pages) === pagesSignature(after.pages)) return null;
  data.visitedMaxPage = after.visitedMaxPage;
  data.collectedPages = after.pages.map((page) => page.page);
  const currentPage = after.pages.find((page) => page.page === data.currentPage);
  if (currentPage) {
    data.rawVisibleCount = currentPage.companies.length;
    data.visibleCompanies = currentPage.companies;
  }
  touchRefresh(refreshKey, { url: liveUrl, signature: summarySignature(data) });
  return buildAlibaba1688CompanySearchResult({ data, url: liveUrl, title: context.title });
}

// packages/tx/1688/company-search/index.ts
async function readStableSummary(context, fallback) {
  let latest = null;
  for (let attempt = 0; attempt <= 30; attempt += 1) {
    if (attempt > 0) await context.sleep(200);
    const liveUrl = await context.eval("location.href").catch(() => "");
    if (liveUrl !== context.url) return null;
    const raw = await context.eval(ALIBABA_1688_COMPANY_SEARCH_PROBE_JS).catch(() => null);
    latest = resolveAlibaba1688CompanySearchDimensions({
      context,
      url: context.url,
      raw,
      data: normalizeAlibaba1688CompanySearchSummary(raw, fallback)
    });
    if (latest.rawVisibleCount && latest.rawVisibleCount > 0) return latest;
    if (latest.totalCount === 0) return latest;
  }
  return latest;
}
var alibaba1688CompanySearchPage = {
  id: "builtin:1688-company-search",
  match: matchAlibaba1688CompanySearch,
  actions: {
    [ALIBABA_1688_COMPANY_EXPORT_CAPABILITY]: runAlibaba1688CompanySearchAction
  },
  observations: () => alibaba1688CompanySearchObservations,
  observe: observeAlibaba1688CompanySearch,
  async extract(context) {
    const fallback = {
      keyword: alibaba1688CompanySearchKeywordFromUrl(context.url),
      pageTitle: context.title?.trim() || "",
      filterScope: alibaba1688CompanySearchScopeKeyFromUrl(context.url),
      sort: alibaba1688CompanySearchSortFromUrl(context.url)
    };
    const data = await readStableSummary(context, fallback);
    if (!data) return null;
    const cached = rememberAlibaba1688CompanyPage(context, data);
    data.visitedMaxPage = cached.visitedMaxPage;
    data.collectedPages = cached.pages.map((page) => page.page);
    return buildAlibaba1688CompanySearchResult({ data, url: context.url, title: context.title });
  }
};

// packages/tx/1688/detail/action-handler.ts
var import_plugins6 = require("@dabi/plugins");

// packages/tx/1688/detail/actions.ts
var ALIBABA_1688_DETAIL_DOWNLOAD_INFO_CAPABILITY = "1688.product.downloadInfo";
var ALIBABA_1688_DETAIL_DOWNLOAD_MAIN_VIDEOS_CAPABILITY = "1688.product.downloadMainVideos";
var ALIBABA_1688_DETAIL_DOWNLOAD_MAIN_IMAGES_CAPABILITY = "1688.product.downloadMainImages";
var ALIBABA_1688_DETAIL_DOWNLOAD_DETAIL_IMAGES_CAPABILITY = "1688.product.downloadDetailImages";
var ALIBABA_1688_DETAIL_DOWNLOAD_DETAIL_IMAGE_FILES_CAPABILITY = "1688.product.downloadDetailImageFiles";
var ALIBABA_1688_DETAIL_DOWNLOAD_SKU_IMAGES_CAPABILITY = "1688.product.downloadSkuImages";
var ALIBABA_1688_DETAIL_EXPORT_SKU_LIST_CAPABILITY = "1688.product.exportSkuList";
var ALIBABA_1688_DETAIL_COLLECT_REVIEWS_CAPABILITY = "1688.product.collectReviews";

// packages/tx/1688/detail/probe.ts
var ALIBABA_1688_DETAIL_PROBE_JS = String.raw`(function () {
  try {
    var clean = function (value) {
      return value == null ? '' : String(value).replace(/\s+/g, ' ').trim();
    };
    var decodeText = function (value) {
      return clean(value)
        .replace(/&gt;/gi, '>')
        .replace(/&lt;/gi, '<')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;|&apos;/gi, "'")
        .replace(/&amp;/gi, '&');
    };
    var skuSpecParts = function (sku) {
      return decodeText(sku && sku.specAttrs).split(/\s*>\s*|\s*;\s*/).map(clean).filter(Boolean);
    };
    var absoluteUrl = function (value) {
      var text = clean(value);
      if (!text || /^data:|^javascript:/i.test(text)) return '';
      if (text.indexOf('//') === 0) return 'https:' + text;
      try {
        var url = new URL(text, location.href);
        return /^https?:$/i.test(url.protocol) ? url.href : '';
      } catch (_) {
        return '';
      }
    };
    var uniqueUrls = function (values) {
      var seen = {};
      var result = [];
      (Array.isArray(values) ? values : []).forEach(function (value) {
        var url = absoluteUrl(value);
        if (!url || seen[url]) return;
        seen[url] = true;
        result.push(url);
      });
      return result;
    };
    var findModuleProps = function (id, moduleName) {
      var element = document.getElementById(id);
      if (!element) return null;
      var key = Object.keys(element).find(function (name) { return name.indexOf('__reactFiber$') === 0; });
      var queue = key ? [element[key]] : [];
      var visited = 0;
      while (queue.length && visited < 2500) {
        var node = queue.pop();
        visited += 1;
        var props = node && node.memoizedProps;
        if (props && props.moduleName === moduleName) return props;
        if (node && node.sibling) queue.push(node.sibling);
        if (node && node.child) queue.push(node.child);
      }
      return null;
    };
    var findFiberArray = function (id, propertyName) {
      var element = document.getElementById(id);
      if (!element) return [];
      var key = Object.keys(element).find(function (name) { return name.indexOf('__reactFiber$') === 0; });
      var queue = key ? [element[key]] : [];
      var visited = 0;
      while (queue.length && visited < 2500) {
        var node = queue.pop();
        visited += 1;
        var props = node && node.memoizedProps;
        if (props && Array.isArray(props[propertyName]) && props[propertyName].length) return props[propertyName];
        if (node && node.sibling) queue.push(node.sibling);
        if (node && node.child) queue.push(node.child);
      }
      return [];
    };
    var findNestedValue = function (root, keys) {
      var queue = [{ value: root, depth: 0 }];
      var seen = [];
      var visited = 0;
      while (queue.length && visited < 1200) {
        var current = queue.shift();
        var value = current.value;
        visited += 1;
        if (!value || typeof value !== 'object' || current.depth > 8) continue;
        if (seen.indexOf(value) >= 0) continue;
        seen.push(value);
        for (var i = 0; i < keys.length; i += 1) {
          if (Object.prototype.hasOwnProperty.call(value, keys[i])) {
            var found = clean(value[keys[i]]);
            if (found) return found;
          }
        }
        Object.keys(value).slice(0, 80).forEach(function (key) {
          var child = value[key];
          if (child && typeof child === 'object' && !child.nodeType) {
            queue.push({ value: child, depth: current.depth + 1 });
          }
        });
      }
      return '';
    };
    var findNestedObject = function (root, keys) {
      var queue = [{ value: root, depth: 0 }];
      var seen = [];
      var visited = 0;
      while (queue.length && visited < 1200) {
        var current = queue.shift();
        var value = current.value;
        visited += 1;
        if (!value || typeof value !== 'object' || current.depth > 8) continue;
        if (seen.indexOf(value) >= 0) continue;
        seen.push(value);
        for (var i = 0; i < keys.length; i += 1) {
          var found = value[keys[i]];
          if (found && typeof found === 'object' && !Array.isArray(found)) return found;
        }
        Object.keys(value).slice(0, 80).forEach(function (key) {
          var child = value[key];
          if (child && typeof child === 'object' && !child.nodeType) {
            queue.push({ value: child, depth: current.depth + 1 });
          }
        });
      }
      return null;
    };
    var sectionProperties = function (id) {
      var root = document.getElementById(id);
      if (!root) return [];
      var result = [];
      var seen = {};
      var candidates = root.querySelectorAll('li, tr, [class*="item"], [class*="Item"], [class*="row"], [class*="Row"]');
      for (var i = 0; i < candidates.length && result.length < 120; i += 1) {
        var node = candidates[i];
        var texts = Array.from(node.querySelectorAll(':scope > *')).map(function (child) {
          return clean(child.innerText || child.textContent);
        }).filter(Boolean);
        if (texts.length < 2) continue;
        var name = texts[0];
        var value = texts.slice(1).join('：');
        if (!name || !value || name.length > 80 || value.length > 500) continue;
        var identity = name + '\u0000' + value;
        if (seen[identity]) continue;
        seen[identity] = true;
        result.push({ name: name, value: value });
      }
      if (result.length) return result;
      var lines = String(root.innerText || root.textContent || '').split(/\n+/).map(clean).filter(Boolean);
      for (var lineIndex = 0; lineIndex + 1 < lines.length && result.length < 120; lineIndex += 2) {
        if (lines[lineIndex].length <= 80 && lines[lineIndex + 1].length <= 500) {
          result.push({ name: lines[lineIndex], value: lines[lineIndex + 1] });
        }
      }
      return result;
    };
    var descImages = function () {
      var imageUrls = function (root) {
        return Array.from(root.querySelectorAll('img')).map(function (img) {
          return ['src', 'data-src', 'data-lazyload'].map(function (name) {
            return absoluteUrl(img.getAttribute(name));
          }).find(Boolean) || '';
        });
      };
      // 新版详情正文位于当前商品 description 内的开放 Shadow DOM，不能从 document
      // 或整个 description 扫图，否则会混入商家装饰、推荐商品等非详情素材。
      var description = document.getElementById('description');
      var renderedImages = [];
      if (description) {
        Array.from(description.querySelectorAll('.html-description')).forEach(function (host) {
          renderedImages = renderedImages.concat(imageUrls(host.shadowRoot || host));
        });
      }
      var images = uniqueUrls(renderedImages);
      if (images.length) return images;
      var content = window.offer_details && window.offer_details.content;
      if (typeof content !== 'string' || !content.trim()) return [];
      var root = new DOMParser().parseFromString(content, 'text/html');
      return uniqueUrls(imageUrls(root));
    };
    var titleProps = findModuleProps('productTitle', 'od_title') || {};
    var priceProps = findModuleProps('mainPrice', 'od_main_price') || {};
    var galleryProps = findModuleProps('gallery', 'od_picture_gallery') || {};
    var evaluationProps = findModuleProps('productEvaluation', 'od_product_evaluation') || {};
    var offerId = (location.pathname.match(/^\/offer\/(\d+)\.html$/) || [])[1] || clean(galleryProps.offerId);
    if (!offerId) return null;
    var mainImages = uniqueUrls(galleryProps.mainImage || []);
    var offerImages = uniqueUrls(galleryProps.offerImgList || []);
    if (!mainImages.length && offerImages.length) mainImages = offerImages.slice(0, 5);
    var mainSet = {};
    mainImages.forEach(function (url) { mainSet[url] = true; });
    var gallerySkuImages = offerImages.filter(function (url) { return !mainSet[url]; });
    var trade = priceProps.finalPriceModel && priceProps.finalPriceModel.tradeWithoutPromotion || {};
    // skuSelection.dataList 在单规格商品里是完整展示列表，但多规格商品里只包含当前选中
    // 一级规格的子列表。完整组合必须来自 skuMapOriginal，再按购买面板各规格值出现的顺序排序。
    var displaySkus = findFiberArray('skuSelection', 'dataList');
    var completeSkus = Array.isArray(trade.skuMapOriginal) ? trade.skuMapOriginal : [];
    var useCompleteSkus = !displaySkus.length || completeSkus.length > displaySkus.length;
    var rawSkus = useCompleteSkus ? completeSkus.slice() : displaySkus.slice();
    var firstDefined = function (values) {
      for (var valueIndex = 0; valueIndex < values.length; valueIndex += 1) {
        var value = values[valueIndex];
        if (value != null && clean(value)) return value;
      }
      return undefined;
    };
    // 1688 有两种 SKU 定价结构：按规格分别定价时，skuMapOriginal 自身带 price；
    // 全部规格共用阶梯报价时，完整 SKU 只带规格/库存，页面行价来自起批量最小的报价档。
    var priceModel = priceProps.priceModel || {};
    var priceRanges = Array.isArray(trade.offerPriceRanges) ? trade.offerPriceRanges.slice() : [];
    priceRanges.sort(function (left, right) {
      return (Number(left && left.beginAmount) || 0) - (Number(right && right.beginAmount) || 0);
    });
    var firstPriceRange = priceRanges[0] || {};
    var currentPriceRanges = Array.isArray(priceModel.currentPrices) ? priceModel.currentPrices.slice() : [];
    currentPriceRanges.sort(function (left, right) {
      return (Number(left && left.beginAmount) || 0) - (Number(right && right.beginAmount) || 0);
    });
    var originalPriceRanges = Array.isArray(priceProps.originalPricesWithoutPromotion)
      ? priceProps.originalPricesWithoutPromotion.slice()
      : Array.isArray(priceModel.originalPricesWithoutPromotion) ? priceModel.originalPricesWithoutPromotion.slice() : [];
    originalPriceRanges.sort(function (left, right) {
      return (Number(left && left.beginAmount) || 0) - (Number(right && right.beginAmount) || 0);
    });
    var defaultCurrentPrice = firstDefined([
      firstPriceRange.discountPrice,
      firstPriceRange.price,
      currentPriceRanges[0] && currentPriceRanges[0].price
    ]);
    var defaultOriginalPrice = firstDefined([
      firstPriceRange.price,
      originalPriceRanges[0] && originalPriceRanges[0].price,
      defaultCurrentPrice
    ]);
    var skuSelectionRoot = document.getElementById('skuSelection');
    var skuSelectionText = clean(skuSelectionRoot && (skuSelectionRoot.innerText || skuSelectionRoot.textContent));
    if (useCompleteSkus) {
      rawSkus = rawSkus.map(function (sku, index) { return { sku: sku, index: index }; }).sort(function (left, right) {
        var leftParts = skuSpecParts(left.sku);
        var rightParts = skuSpecParts(right.sku);
        var length = Math.max(leftParts.length, rightParts.length);
        for (var partIndex = 0; partIndex < length; partIndex += 1) {
          var leftPart = leftParts[partIndex] || '';
          var rightPart = rightParts[partIndex] || '';
          var leftRank = skuSelectionText && leftPart ? skuSelectionText.indexOf(leftPart) : -1;
          var rightRank = skuSelectionText && rightPart ? skuSelectionText.indexOf(rightPart) : -1;
          leftRank = leftRank >= 0 ? leftRank : Number.MAX_SAFE_INTEGER;
          rightRank = rightRank >= 0 ? rightRank : Number.MAX_SAFE_INTEGER;
          if (leftRank !== rightRank) return leftRank - rightRank;
        }
        return left.index - right.index;
      }).map(function (entry) { return entry.sku; });
    }
    var displaySkuById = {};
    var imageByFirstSpec = {};
    displaySkus.forEach(function (sku) {
      var skuId = clean(sku && sku.skuId);
      if (skuId) displaySkuById[skuId] = sku;
      var parts = skuSpecParts(sku);
      var image = absoluteUrl(sku && sku.currentLabelProps && sku.currentLabelProps.imageUrl || (sku && sku.imageUrl));
      if (parts[0] && image && !imageByFirstSpec[parts[0]]) imageByFirstSpec[parts[0]] = image;
    });
    var firstSpecs = [];
    rawSkus.forEach(function (sku) {
      var first = skuSpecParts(sku)[0];
      if (first && firstSpecs.indexOf(first) < 0) firstSpecs.push(first);
    });
    firstSpecs.forEach(function (first, index) {
      if (!imageByFirstSpec[first] && gallerySkuImages[index]) imageByFirstSpec[first] = gallerySkuImages[index];
    });
    var skus = rawSkus.map(function (sku, index) {
      var skuId = clean(sku && sku.skuId);
      var displaySku = displaySkuById[skuId] || {};
      var labelProps = sku && sku.currentLabelProps || displaySku.currentLabelProps || {};
      var specAttrs = decodeText(sku && sku.specAttrs);
      var firstSpec = skuSpecParts(sku)[0] || '';
      var price = firstDefined([
        sku && sku.price,
        displaySku.price,
        defaultOriginalPrice,
        sku && sku.discountPrice,
        displaySku.discountPrice,
        displaySku.currentPrice,
        defaultCurrentPrice
      ]);
      var discountPrice = firstDefined([
        sku && sku.discountPrice,
        displaySku.discountPrice,
        displaySku.currentPrice,
        sku && sku.price,
        displaySku.price,
        defaultCurrentPrice,
        defaultOriginalPrice
      ]);
      return {
        skuId: skuId,
        specId: clean(sku && sku.specId),
        specAttrs: specAttrs,
        price: price,
        discountPrice: discountPrice,
        stock: sku && sku.canBookCount,
        saleCount: sku && sku.saleCount,
        image: absoluteUrl(labelProps.imageUrl || (sku && sku.imageUrl)) || imageByFirstSpec[firstSpec] || gallerySkuImages[index] || ''
      };
    }).filter(function (sku) { return sku.skuId; });
    var skuImages = uniqueUrls(skus.map(function (sku) { return sku.image; }).concat(gallerySkuImages));
    var video = galleryProps.video || {};
    var videoUrl = absoluteUrl(video.videoUrl);
    var rateInfo = titleProps.rateInfo || findNestedObject(evaluationProps, ['offerRateInfo', 'evaluateRateInfo', 'rateInfo']) || {};
    if (!rateInfo || typeof rateInfo !== 'object') rateInfo = titleProps.rateInfo || {};
    var reviewKeywords = [];
    var impressions = Array.isArray(rateInfo.impressionTagNodeList) ? rateInfo.impressionTagNodeList : [];
    impressions.forEach(function (item) {
      var title = clean(item && (item.title || item.name || item.tagName));
      if (title) reviewKeywords.push({ title: title, count: Number(item.count) || null });
    });
    var evaluationText = clean((document.getElementById('productEvaluation') || {}).innerText);
    var reviewCountMatch = evaluationText.match(/([\d.]+)\s*(亿|万|千)?\s*(\+?)\s*条评价/);
    var reviewCountText = reviewCountMatch
      ? reviewCountMatch[1] + (reviewCountMatch[2] || '') + (reviewCountMatch[3] || '')
      : '';
    var reviewCountMultiplier = reviewCountMatch && reviewCountMatch[2] === '亿'
      ? 100000000
      : reviewCountMatch && reviewCountMatch[2] === '万'
        ? 10000
        : reviewCountMatch && reviewCountMatch[2] === '千' ? 1000 : 1;
    var reviewCountFromText = reviewCountMatch ? Math.floor(Number(reviewCountMatch[1]) * reviewCountMultiplier) : 0;
    var nestedReviewCount = Number(findNestedValue(evaluationProps, ['totalRateCount', 'rateCount', 'totalCount']));
    var reviewCount = Number(rateInfo.rateCount || rateInfo.totalRateCount || rateInfo.totalCount || nestedReviewCount || reviewCountFromText);
    var loginId = findNestedValue(evaluationProps, ['sellerLoginId', 'loginId']);
    if (!loginId) loginId = findNestedValue(titleProps, ['sellerLoginId', 'loginId']);
    var shopInfo = titleProps.shopInfo || {};
    return {
      offerId: offerId,
      title: clean(titleProps.title) || clean(document.querySelector('h1') && document.querySelector('h1').innerText) || clean(document.title),
      pageTitle: clean(document.title),
      mainImage: mainImages[0] || '',
      mainImages: mainImages,
      skuImages: skuImages,
      detailImages: descImages(),
      videos: videoUrl ? [{
        url: videoUrl,
        kind: 'mp4',
        title: clean(video.typeName || video.title) || '主图视频',
        cover: absoluteUrl(video.coverUrl) || mainImages[0] || ''
      }] : [],
      skus: skus,
      priceMin: trade.offerMinPrice,
      priceMax: trade.offerMaxPrice,
      priceText: clean(trade.offerPriceDisplay),
      beginAmount: trade.offerBeginAmount,
      totalStock: trade.canBookedAmountOriginal,
      salesText: [clean(titleProps.newSaleCount), clean(titleProps.saleNum), clean(titleProps.unit)].filter(Boolean).join(''),
      unit: clean(titleProps.unit || priceProps.unit),
      companyName: clean(shopInfo.authCompanyName || shopInfo.companyName),
      sellerLoginId: loginId,
      sellerServiceScore: clean(shopInfo.sellerSlrServiceScore),
      repeatPurchaseRate: clean(shopInfo.byrRepeatRate3m),
      favorableRate: clean(rateInfo.goodRates),
      goodsGrade: clean(rateInfo.goodsGrade),
      reviewCount: Number.isFinite(reviewCount) && reviewCount > 0 ? reviewCount : null,
      reviewCountText: reviewCountText,
      reviewKeywords: reviewKeywords,
      productProperties: sectionProperties('productAttributes'),
      packagingProperties: sectionProperties('productPackInfo'),
      serviceText: clean((document.getElementById('mainServices') || {}).innerText),
      shippingText: clean((document.getElementById('shippingServices') || {}).innerText)
    };
  } catch (_) {
    return null;
  }
})()`;

// packages/tx/1688/detail/review-browse.ts
var import_plugins5 = require("@dabi/plugins");

// packages/tx/1688/detail/match.ts
var import_plugins4 = require("@dabi/plugins");

// packages/tx/1688/detail/match.json
var match_default2 = {
  includeUrlPatterns: [
    "^https?://detail\\.1688\\.com/offer/[0-9]+\\.html(?:[?#]|$)"
  ],
  priority: 100
};

// packages/tx/1688/detail/match.ts
function isAlibaba1688DetailUrl(value) {
  return (0, import_plugins4.matchURL)(value, match_default2).matched;
}
function alibaba1688OfferIdFromUrl(value) {
  try {
    return new URL(value).pathname.match(/^\/offer\/(\d+)\.html$/u)?.[1] ?? "";
  } catch {
    return "";
  }
}
function matchAlibaba1688Detail(context) {
  return isAlibaba1688DetailUrl(context.url);
}

// packages/tx/1688/detail/review-browse.ts
var ALIBABA_1688_REVIEW_SESSION_KEY = "alibaba1688ReviewApi";
var REVIEW_API_PATH = "/h5/mtop.1688.trade.service.mtoprateservice.queryitemratedlistv2/";
var REVIEW_ENTRY_SELECTOR = '#productEvaluation button:has(od-text[i18n="viewAllReviews"]), #productEvaluation button.ant-btn-default';
var REVIEW_DRAWER_SELECTOR = ".module-evaluate-panel.ant-drawer-open";
var REVIEW_CONTENT_SELECTOR = `${REVIEW_DRAWER_SELECTOR} .evaluate-panel-content`;
var REVIEW_CLOSE_SELECTOR = `${REVIEW_DRAWER_SELECTOR} .ant-drawer-close`;
var REVIEW_LIMIT = 200;
var REVIEW_MAX_PAGE = 20;
var REVIEW_PAGINATION_STATE_KEY = "__dabi1688ReviewPaginationState";
var REVIEW_PAGE_TARGET_MARKER = "data-dabi-1688-review-page-target";
var REVIEW_PAGER_HELPERS_JS = String.raw`
  const clean=(value)=>String(value==null?'':value).replace(/\s+/g,' ').trim();
  const disabled=(node)=>!!(node&&(
    node.disabled===true||node.getAttribute&&node.getAttribute('aria-disabled')==='true'||
    /(?:^|\s)(?:ant-pagination-disabled|disabled)(?:\s|$)/i.test(String(node.className||''))||
    node.closest&&node.closest('.ant-pagination-disabled,[aria-disabled="true"]')
  ));
  const clickTarget=(node)=>{
    if(!node)return null;
    if(node.matches&&node.matches('button,a,[role="button"]'))return node;
    return node.querySelector&&node.querySelector('button,a,[role="button"]')||node;
  };
  const readPager=()=>{
    const drawer=document.querySelector(${JSON.stringify(REVIEW_DRAWER_SELECTOR)});
    if(!drawer)return null;
    const roots=Array.from(drawer.querySelectorAll('.ant-pagination,[class*="pagination"],[class*="Pagination"]'));
    let best=null;
    roots.forEach((root)=>{
      const nodes=Array.from(root.querySelectorAll('li,button,a,[role="button"]'));
      const numeric=nodes.filter((node)=>/^\d+$/.test(clean(node.textContent)));
      const distinct=Array.from(new Set(numeric.map((node)=>Number(clean(node.textContent))).filter((value)=>Number.isFinite(value)&&value>0)));
      if(distinct.length<2)return;
      const active=root.querySelector('.ant-pagination-item-active,[aria-current="page"],[class*="pagination-item-active"],[class*="PaginationItemActive"]');
      const currentPage=Math.max(0,Math.floor(Number(active&&(
        active.getAttribute&&active.getAttribute('title')||clean(active.textContent)
      ))||0));
      const next=root.querySelector('.ant-pagination-next,[class*="pagination-next"],[class*="PaginationNext"]')||nodes.find((node)=>{
        const label=clean([
          node.getAttribute&&node.getAttribute('title'),
          node.getAttribute&&node.getAttribute('aria-label'),
          node.textContent,
        ].filter(Boolean).join(' '));
        return /下一页|next/i.test(label)||/^(?:>|›|»|→)$/.test(clean(node.textContent));
      })||null;
      const score=(root.matches&&root.matches('.ant-pagination')?100:0)+distinct.length+(next?20:0)+(currentPage?20:0);
      if(!best||score>best.score)best={root,nodes,numeric,currentPage,totalPages:Math.max(...distinct),next,score};
    });
    return best;
  };
  const clearPageTargets=()=>document.querySelectorAll('[${REVIEW_PAGE_TARGET_MARKER}]').forEach((node)=>node.removeAttribute('${REVIEW_PAGE_TARGET_MARKER}'));
  const markPageTarget=(page)=>{
    clearPageTargets();
    const pager=readPager();
    if(!pager)throw Object.assign(new Error('评价分页器尚未显示，请稍后重试'),{errorCode:'REVIEW_PAGER_MISSING'});
    if(page>pager.totalPages)return null;
    if(pager.currentPage&&pager.currentPage!==page-1){
      throw Object.assign(new Error('评价页码尚未切换完成，请稍后重试'),{errorCode:'REVIEW_PAGE_NOT_READY'});
    }
    const exact=pager.numeric.find((node)=>Number(clean(node.textContent))===page&&!disabled(node))||null;
    const numbered=clickTarget(exact);
    const next=clickTarget(pager.next);
    const target=numbered||(!disabled(pager.next)&&!disabled(next)?next:null);
    if(!target)throw Object.assign(new Error('评价分页器没有可用的下一页'),{errorCode:'REVIEW_NEXT_PAGE_MISSING'});
    target.setAttribute('${REVIEW_PAGE_TARGET_MARKER}',String(page));
    return {currentPage:pager.currentPage,totalPages:pager.totalPages,targetPage:page,mode:numbered?'number':'next'};
  };
  const reviewSignature=()=>{
    const content=document.querySelector(${JSON.stringify(REVIEW_CONTENT_SELECTOR)});
    if(!content)return '';
    const images=Array.from(content.querySelectorAll('img')).map((image)=>image.currentSrc||image.src||'').filter(Boolean).slice(0,40);
    return (clean(content.innerText||content.textContent).slice(0,20000)+'|'+images.join('|')).slice(0,30000);
  };
  const reviewTotal=()=>{
    const root=document.getElementById('productEvaluation');
    const key=root&&Object.keys(root).find((name)=>name.startsWith('__reactFiber$'));
    const queue=key?[root[key]]:[];
    const seen=new Set();
    let visited=0;
    while(queue.length&&visited<5000){
      const value=queue.shift();
      visited+=1;
      if(!value||typeof value!=='object'||seen.has(value))continue;
      seen.add(value);
      const total=Number(value.evaluateRateInfo&&value.evaluateRateInfo.totalRateCount);
      if(Number.isFinite(total)&&total>0)return Math.floor(total);
      Object.keys(value).slice(0,100).forEach((name)=>{
        const child=value[name];
        if(child&&typeof child==='object'&&!child.nodeType)queue.push(child);
      });
    }
    return null;
  };
`;
var CLOSE_REVIEW_DRAWER_JS = `async()=>{
  const close=document.querySelector(${JSON.stringify(REVIEW_CLOSE_SELECTOR)});
  if(!close||typeof close.click!=='function')return true;
  close.click();
  const deadline=Date.now()+3000;
  while(document.querySelector(${JSON.stringify(REVIEW_DRAWER_SELECTOR)})&&Date.now()<deadline){
    await new Promise((resolve)=>setTimeout(resolve,50));
  }
  return true;
}`;
var ASSERT_REVIEW_ENTRY_FOUND_JS = `(ctx)=>{
  if(ctx&&ctx.scrollToReviewEntryFound)return true;
  throw Object.assign(new Error('\u9875\u9762\u6CA1\u6709\u627E\u5230\u201C\u67E5\u770B\u5168\u90E8\u8BC4\u4EF7\u201D\u5165\u53E3\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5'),{errorCode:'REVIEW_ENTRY_MISSING'});
}`;
function readInitialReviewPlanJs(offerId) {
  const expectedPath = JSON.stringify(`/offer/${offerId}.html`);
  return `async()=>{
    ${buildAlibaba1688SecurityGuardSource()}
    ${REVIEW_PAGER_HELPERS_JS}
    const deadline=Date.now()+10000;
    const notBefore=Date.now()+800;
    let previousSignature='';
    let stableSince=0;
    while(Date.now()<deadline){
      if(alibaba1688SecurityBlocked())throw Object.assign(new Error('\u5F53\u524D 1688 \u9875\u9762\u89E6\u53D1\u5B89\u5168\u9A8C\u8BC1\uFF0C\u8BF7\u5148\u5B8C\u6210\u9A8C\u8BC1\u540E\u518D\u91CD\u8BD5'),{errorCode:'RISK_CAPTCHA'});
      if(location.pathname!==${expectedPath})throw Object.assign(new Error('\u91C7\u96C6\u8FC7\u7A0B\u4E2D\u5546\u54C1\u9875\u9762\u53D1\u751F\u53D8\u5316'),{errorCode:'DETAIL_SCOPE_CHANGED'});
      const signature=reviewSignature();
      const pager=readPager();
      const currentPage=Math.max(1,Math.floor(Number(pager&&pager.currentPage)||1));
      if(Date.now()>=notBefore&&signature&&currentPage===1){
        if(signature===previousSignature){
          if(!stableSince)stableSince=Date.now();
          if(Date.now()-stableSince>=300){
            const total=reviewTotal();
            const targetTotal=Math.min(${REVIEW_LIMIT},total||${REVIEW_LIMIT});
            const totalPages=Math.max(1,Math.floor(Number(pager&&pager.totalPages)||1));
            const finalPage=Math.max(1,Math.min(${REVIEW_MAX_PAGE},totalPages));
            return {firstPage:1,total,targetTotal,totalPages,finalPage};
          }
        }else{
          previousSignature=signature;
          stableSince=Date.now();
        }
      }
      await new Promise((resolve)=>setTimeout(resolve,100));
    }
    throw Object.assign(new Error('\u7B2C\u4E00\u9875\u8BC4\u4EF7\u6CA1\u6709\u52A0\u8F7D\u5B8C\u6210\uFF0C\u8BF7\u91CD\u8BD5'),{errorCode:'REVIEW_PAGE_NOT_READY'});
  }`;
}
function prepareReviewPageJs(page, offerId) {
  const expectedPath = JSON.stringify(`/offer/${offerId}.html`);
  return `(ctx)=>{
    ${buildAlibaba1688SecurityGuardSource()}
    ${REVIEW_PAGER_HELPERS_JS}
    if(alibaba1688SecurityBlocked())throw Object.assign(new Error('\u5F53\u524D 1688 \u9875\u9762\u89E6\u53D1\u5B89\u5168\u9A8C\u8BC1\uFF0C\u8BF7\u5148\u5B8C\u6210\u9A8C\u8BC1\u540E\u518D\u91CD\u8BD5'),{errorCode:'RISK_CAPTCHA'});
    if(location.pathname!==${expectedPath})throw Object.assign(new Error('\u91C7\u96C6\u8FC7\u7A0B\u4E2D\u5546\u54C1\u9875\u9762\u53D1\u751F\u53D8\u5316'),{errorCode:'DETAIL_SCOPE_CHANGED'});
    const finalPage=Math.max(1,Math.floor(Number(ctx&&ctx.execute_reviewPlan&&ctx.execute_reviewPlan.finalPage)||1));
    if(${page}>finalPage){
      clearPageTargets();
      try{delete window[${JSON.stringify(REVIEW_PAGINATION_STATE_KEY)}];}catch(_){window[${JSON.stringify(REVIEW_PAGINATION_STATE_KEY)}]=null;}
      return false;
    }
    const beforeSignature=reviewSignature();
    if(!beforeSignature)throw Object.assign(new Error('\u5F53\u524D\u8BC4\u4EF7\u5185\u5BB9\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5'),{errorCode:'REVIEW_PAGE_NOT_READY'});
    const plan=markPageTarget(${page});
    if(!plan)return false;
    window[${JSON.stringify(REVIEW_PAGINATION_STATE_KEY)}]={page:${page},beforeSignature};
    return true;
  }`;
}
function waitForReviewPageJs(page, offerId) {
  const expectedPath = JSON.stringify(`/offer/${offerId}.html`);
  return `async()=>{
    const state=window[${JSON.stringify(REVIEW_PAGINATION_STATE_KEY)}];
    ${buildAlibaba1688SecurityGuardSource()}
    ${REVIEW_PAGER_HELPERS_JS}
    if(!state||state.page!==${page})throw Object.assign(new Error('\u8BC4\u4EF7\u5206\u9875\u51C6\u5907\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5'),{errorCode:'REVIEW_PAGE_NOT_READY'});
    const deadline=Date.now()+15000;
    let activeSince=0;
    while(Date.now()<deadline){
      if(alibaba1688SecurityBlocked())throw Object.assign(new Error('\u5F53\u524D 1688 \u9875\u9762\u89E6\u53D1\u5B89\u5168\u9A8C\u8BC1\uFF0C\u8BF7\u5148\u5B8C\u6210\u9A8C\u8BC1\u540E\u518D\u91CD\u8BD5'),{errorCode:'RISK_CAPTCHA'});
      if(location.pathname!==${expectedPath})throw Object.assign(new Error('\u91C7\u96C6\u8FC7\u7A0B\u4E2D\u5546\u54C1\u9875\u9762\u53D1\u751F\u53D8\u5316'),{errorCode:'DETAIL_SCOPE_CHANGED'});
      const pager=readPager();
      const currentPage=Math.max(0,Math.floor(Number(pager&&pager.currentPage)||0));
      const signature=reviewSignature();
      if(currentPage===${page}&&signature){
        if(signature!==state.beforeSignature){
          delete window[${JSON.stringify(REVIEW_PAGINATION_STATE_KEY)}];
          return {page:${page}};
        }
        if(!activeSince)activeSince=Date.now();
        if(Date.now()-activeSince>=1500){
          delete window[${JSON.stringify(REVIEW_PAGINATION_STATE_KEY)}];
          return {page:${page}};
        }
      }else{
        activeSince=0;
      }
      await new Promise((resolve)=>setTimeout(resolve,50));
    }
    throw Object.assign(new Error('\u7B2C ${page} \u9875\u8BC4\u4EF7\u52A0\u8F7D\u8D85\u65F6\uFF0C\u8BF7\u91CD\u8BD5'),{errorCode:'REVIEW_PAGE_NOT_READY'});
  }`;
}
function record2(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function text(value, max = 16384) {
  return value == null ? "" : String(value).trim().slice(0, max);
}
function number(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}
function safeUrl(value) {
  const cleaned = text(value);
  if (!cleaned) return "";
  try {
    const parsed = new URL(cleaned.startsWith("//") ? `https:${cleaned}` : cleaned);
    return /^https?:$/u.test(parsed.protocol) ? parsed.href : "";
  } catch {
    return "";
  }
}
function normalizeCapturedReview(value) {
  const item = record2(record2(value)?.raw);
  const id = text(item?.id, 128);
  if (!id) return null;
  const images2 = Array.isArray(item?.images) ? item.images.map((image) => safeUrl(record2(image)?.url)).filter(Boolean) : [];
  return {
    id,
    content: text(item?.content, 2e4),
    publishedAt: text(item?.gmtPublished, 200),
    createdAt: text(item?.gmtCreate, 200),
    starLevel: number(item?.starLevel),
    specInfo: text(item?.specInfo, 2e3),
    quantity: number(item?.quantity),
    unit: text(item?.unit, 100),
    buyerNick: text(item?.raterUserNick, 500),
    buyerLevel: text(item?.raterLevel, 200),
    regularCustomer: item?.regularCustomer === true,
    plusUser: item?.plusUser === true,
    systemRemark: text(item?.systemRemark, 5e3),
    images: images2
  };
}
function mapAlibaba1688CapturedReviews(captured, limit = REVIEW_LIMIT) {
  const seen = /* @__PURE__ */ new Set();
  const rows = [];
  for (const value of captured) {
    const row = normalizeCapturedReview(value);
    if (!row || seen.has(row.id)) continue;
    seen.add(row.id);
    rows.push(row);
    if (rows.length >= limit) break;
  }
  return rows;
}
function reviewCaptureStep() {
  return {
    id: "captureReviewApi",
    description: "\u6B63\u5728\u83B7\u53D6\u6570\u636E",
    action: "sessionCapture",
    timeout: 3e3,
    params: {
      sessionList: [{
        sessionKey: ALIBABA_1688_REVIEW_SESSION_KEY,
        urlIncludes: [REVIEW_API_PATH],
        valueKey: [{ name: "raw", path: "data.model[]" }]
      }]
    }
  };
}
function reviewGuardSteps() {
  return [
    {
      id: "assertLoggedIn",
      description: "\u6B63\u5728\u83B7\u53D6\u6570\u636E",
      action: "assertPageState",
      timeout: 1e4,
      params: {
        failWhen: [
          { type: "url", includes: "login.1688.com" },
          { type: "exist", selector: "#login-form" }
        ],
        errorCode: "AUTH_REQUIRED",
        errorMessage: "\u5F53\u524D 1688 \u9875\u9762\u672A\u767B\u5F55\uFF0C\u8BF7\u5148\u767B\u5F55\u540E\u518D\u91CD\u8BD5"
      }
    },
    {
      id: "assertNotBlocked",
      description: "\u6B63\u5728\u83B7\u53D6\u6570\u636E",
      action: "assertPageState",
      timeout: 1e4,
      params: {
        failWhen: alibaba1688SecurityAutomationFailWhen(),
        errorCode: "RISK_CAPTCHA",
        errorMessage: "\u5F53\u524D 1688 \u9875\u9762\u89E6\u53D1\u5B89\u5168\u9A8C\u8BC1\uFF0C\u8BF7\u5148\u5B8C\u6210\u9A8C\u8BC1\u540E\u518D\u91CD\u8BD5"
      }
    }
  ];
}
function buildAlibaba1688ReviewBrowseScript(offerIdInput) {
  const offerId = text(offerIdInput, 128);
  const pageSteps = [];
  for (let page = 2; page <= REVIEW_MAX_PAGE; page += 1) {
    const readyKey = `execute_reviewPage${page}Ready`;
    pageSteps.push(
      {
        id: `prepareReviewPage${page}`,
        description: "\u6B63\u5728\u83B7\u53D6\u6570\u636E",
        action: "execute",
        timeout: 1e4,
        postWait: 0,
        params: { fn: prepareReviewPageJs(page, offerId), saveAs: `reviewPage${page}Ready` }
      },
      {
        id: `paceReviewPage${page}`,
        description: "\u6B63\u5728\u83B7\u53D6\u6570\u636E",
        action: "wait",
        when: readyKey,
        duration: [5e3, 1e4]
      },
      {
        id: `clickReviewPage${page}`,
        description: "\u6B63\u5728\u83B7\u53D6\u6570\u636E",
        action: "click",
        when: readyKey,
        timeout: 15e3,
        retry: 2,
        retryDelayMin: 600,
        retryDelayMax: 1200,
        target: { selector: `[${REVIEW_PAGE_TARGET_MARKER}="${page}"]` },
        postWait: [600, 1200]
      },
      {
        id: `waitReviewPage${page}`,
        description: "\u6B63\u5728\u83B7\u53D6\u6570\u636E",
        action: "execute",
        when: readyKey,
        timeout: 2e4,
        params: { fn: waitForReviewPageJs(page, offerId) }
      },
      {
        id: `settleReviewCapture${page}`,
        description: "\u6B63\u5728\u83B7\u53D6\u6570\u636E",
        action: "wait",
        when: readyKey,
        duration: [300, 600]
      }
    );
  }
  return {
    id: "__inline:1688-review-browse",
    platform: "1688",
    name: "1688 \xB7 \u8BC4\u4EF7\u6A21\u62DF\u6D4F\u89C8\u91C7\u96C6\uFF08\u5185\u8054\uFF09",
    steps: [
      reviewCaptureStep(),
      ...reviewGuardSteps(),
      {
        id: "closeExistingReviewDrawer",
        description: "\u6B63\u5728\u83B7\u53D6\u6570\u636E",
        action: "execute",
        timeout: 5e3,
        params: { fn: CLOSE_REVIEW_DRAWER_JS }
      },
      {
        id: "scrollToReviewEntry",
        description: "\u6B63\u5728\u83B7\u53D6\u6570\u636E",
        action: "scroll",
        timeout: 35e3,
        params: { maxScrollAttempts: 6, restoreTopOnNotFound: true },
        target: { selector: REVIEW_ENTRY_SELECTOR }
      },
      {
        id: "assertReviewEntryFound",
        description: "\u6B63\u5728\u83B7\u53D6\u6570\u636E",
        action: "execute",
        timeout: 5e3,
        params: { fn: ASSERT_REVIEW_ENTRY_FOUND_JS }
      },
      {
        id: "openReviewDrawer",
        description: "\u6B63\u5728\u83B7\u53D6\u6570\u636E",
        action: "click",
        timeout: 15e3,
        retry: 2,
        retryDelayMin: 600,
        retryDelayMax: 1200,
        target: { selector: REVIEW_ENTRY_SELECTOR }
      },
      {
        id: "waitReviewDrawer",
        description: "\u6B63\u5728\u83B7\u53D6\u6570\u636E",
        action: "waitForElement",
        timeout: 1e4,
        target: { selector: REVIEW_CONTENT_SELECTOR }
      },
      {
        id: "readReviewPlan",
        description: "\u6B63\u5728\u83B7\u53D6\u6570\u636E",
        action: "execute",
        timeout: 15e3,
        params: { fn: readInitialReviewPlanJs(offerId), saveAs: "reviewPlan" }
      },
      ...pageSteps,
      {
        id: "closeReviewDrawer",
        description: "\u6B63\u5728\u83B7\u53D6\u6570\u636E",
        action: "execute",
        timeout: 5e3,
        timeoutMode: "continue",
        params: { fn: CLOSE_REVIEW_DRAWER_JS }
      }
    ]
  };
}
async function collectAlibaba1688ReviewsByBrowsing(args) {
  const sourceUrl = String(await (0, import_plugins5.evalPage)("location.href").catch(() => ""));
  if (alibaba1688OfferIdFromUrl(sourceUrl) !== args.offerId) {
    const error = new Error("\u5F53\u524D\u9875\u4E0D\u662F\u8981\u91C7\u96C6\u7684 1688 \u5546\u54C1\u9875");
    error.errorCode = "DETAIL_SCOPE_CHANGED";
    throw error;
  }
  const limitTotal = REVIEW_LIMIT;
  args.onProgress?.({
    action: "captureReviewApi",
    sessionKey: ALIBABA_1688_REVIEW_SESSION_KEY,
    count: 0,
    limitTotal,
    progress: 0
  });
  try {
    const progress = (value) => {
      if (value.sessionKey === ALIBABA_1688_REVIEW_SESSION_KEY) {
        args.onProgress?.(value);
        return;
      }
      const step = Math.max(0, Math.floor(value.step ?? 0));
      const total = Math.max(0, Math.floor(value.total ?? 0));
      if (!step || !total) return;
      args.onProgress?.({
        action: "collectReviewPages",
        sessionKey: ALIBABA_1688_REVIEW_SESSION_KEY,
        count: 0,
        limitTotal,
        progress: Math.min(99, Math.round(step / total * 100))
      });
    };
    const result = await (0, import_plugins5.runAutomationScript)(buildAlibaba1688ReviewBrowseScript(args.offerId), {}, {
      timeoutMs: 36e4,
      onProgress: progress
    });
    const finalUrl = String(await (0, import_plugins5.evalPage)("location.href").catch(() => ""));
    if (alibaba1688OfferIdFromUrl(finalUrl) !== args.offerId) {
      const error = new Error("\u91C7\u96C6\u8FC7\u7A0B\u4E2D\u5546\u54C1\u9875\u9762\u53D1\u751F\u53D8\u5316");
      error.errorCode = "DETAIL_SCOPE_CHANGED";
      throw error;
    }
    const plan = record2(result.context.execute_reviewPlan);
    const exactTotal = plan?.total == null ? null : number(plan.total);
    const plannedTarget = number(plan?.targetTotal) ?? limitTotal;
    const target = Math.max(1, Math.min(limitTotal, Math.floor(exactTotal ?? plannedTarget)));
    const captured = result.sessions[ALIBABA_1688_REVIEW_SESSION_KEY] ?? [];
    const rows = mapAlibaba1688CapturedReviews(captured, target);
    if (!rows.length || exactTotal !== null && rows.length < target) {
      const error = new Error(`\u8BC4\u4EF7\u6570\u636E\u6CA1\u6709\u5B8C\u6574\u83B7\u53D6\uFF1A\u9884\u8BA1 ${target} \u6761\uFF0C\u5B9E\u9645 ${rows.length} \u6761`);
      error.errorCode = "REVIEW_PAGE_NOT_CAPTURED";
      throw error;
    }
    args.onProgress?.({
      action: "collectReviewPages",
      sessionKey: ALIBABA_1688_REVIEW_SESSION_KEY,
      count: rows.length,
      limitTotal: target,
      progress: 100
    });
    return { sourceUrl, limitTotal: target, rows };
  } finally {
    await (0, import_plugins5.evalPage)(`(function(){
      document.querySelectorAll('[${REVIEW_PAGE_TARGET_MARKER}]').forEach(function(node){node.removeAttribute('${REVIEW_PAGE_TARGET_MARKER}');});
      try{delete window[${JSON.stringify(REVIEW_PAGINATION_STATE_KEY)}];}catch(_){window[${JSON.stringify(REVIEW_PAGINATION_STATE_KEY)}]=null;}
      var close=document.querySelector(${JSON.stringify(REVIEW_CLOSE_SELECTOR)});
      if(close&&typeof close.click==='function')close.click();
    })()`).catch(() => void 0);
  }
}

// packages/tx/1688/detail/action-handler.ts
function record3(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function text2(value, max = 16384) {
  return value == null ? "" : String(value).trim().slice(0, max);
}
function number2(value) {
  if (value == null || typeof value === "string" && !value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}
function safeUrl2(value) {
  const cleaned = text2(value);
  if (!cleaned) return "";
  try {
    const parsed = new URL(cleaned.startsWith("//") ? `https:${cleaned}` : cleaned);
    return /^https?:$/u.test(parsed.protocol) ? parsed.href : "";
  } catch {
    return "";
  }
}
function workspaceDate(date = /* @__PURE__ */ new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}
function detailDownloadPath(offerId) {
  const id = text2(offerId, 128);
  return id ? ["1688", "\u5546\u54C1", id, workspaceDate()].join("/") : void 0;
}
function outputFiles(result) {
  return result.saved.map((file) => file.path);
}
function fileIds(result) {
  return result.saved.map((file) => file.fileId).filter((id) => Boolean(id));
}
function mediaItems(value) {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    const item = record3(entry);
    const url4 = safeUrl2(item?.url);
    if (!url4) return [];
    const rawKind = text2(item?.kind, 64);
    const kind = rawKind === "mp4" || rawKind === "hls" || rawKind === "webm" || rawKind === "flv" || rawKind === "unknown-video" ? rawKind : "image";
    return [{
      url: url4,
      kind,
      title: text2(item?.title, 500) || void 0,
      filename: text2(item?.filename, 500) || void 0,
      mime: text2(item?.mime, 200) || void 0,
      cover: safeUrl2(item?.cover) || void 0,
      resourceCacheKey: text2(item?.resourceCacheKey, 256) || void 0
    }];
  });
}
function imageSaveItems(items) {
  return items.filter((item) => item.kind === "image").map((item) => ({
    url: item.url,
    fileName: item.filename,
    title: item.title,
    mimeType: item.mime,
    referer: "https://detail.1688.com/",
    resourceCacheKey: item.resourceCacheKey
  }));
}
function properties(value) {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    const item = record3(entry);
    const name = text2(item?.name, 160);
    const propertyValue = text2(item?.value, 2e3);
    return name && propertyValue ? [{ name, value: propertyValue }] : [];
  });
}
function propertyLines(lines, title, values2) {
  if (!values2.length) return;
  lines.push("", `\u3010${title}\u3011`, "");
  values2.forEach((item) => lines.push(`${item.name}\uFF1A${item.value}`));
}
function productInfoText(value) {
  const offerId = text2(value.offerId, 128);
  const unit = text2(value.unit, 100) || "\u4EF6";
  const explicitPrice = text2(value.priceText, 300);
  const price = explicitPrice ? `\xA5${explicitPrice}` : value.priceMin != null ? value.priceMax != null && Number(value.priceMax) !== Number(value.priceMin) ? `\xA5${value.priceMin}\uFF5E\xA5${value.priceMax}` : `\xA5${value.priceMin}` : "\u2014";
  const lines = [
    "\u5546\u54C1\u4FE1\u606F",
    "========",
    "",
    `\u5546\u54C1\u540D\u79F0\uFF1A${text2(value.title, 2e3) || "\u2014"}`,
    `\u5546\u54C1ID\uFF1A${offerId || "\u2014"}`,
    `\u5546\u54C1\u4EF7\u683C\uFF1A${price}`,
    `\u8D77\u6279\u91CF\uFF1A${value.beginAmount != null ? `${value.beginAmount}${unit}` : "\u2014"}`,
    `\u9875\u9762\u9500\u91CF\uFF1A${text2(value.salesText, 300) || "\u2014"}`,
    `SKU\u6570\u91CF\uFF1A${Array.isArray(value.skus) ? value.skus.length : 0}`,
    `\u603B\u5E93\u5B58\uFF1A${value.totalStock != null ? String(value.totalStock) : "\u2014"}`,
    `\u4F9B\u5E94\u5546\uFF1A${text2(value.companyName, 1e3) || "\u2014"}`,
    `\u5E97\u94FA\u670D\u52A1\u5206\uFF1A${text2(value.sellerServiceScore, 200) || "\u2014"}`,
    `\u8FD13\u4E2A\u6708\u590D\u8D2D\u7387\uFF1A${text2(value.repeatPurchaseRate, 200) || "\u2014"}`,
    `\u5546\u54C1\u8BC4\u5206\uFF1A${text2(value.goodsGrade, 200) || "\u2014"}`,
    `\u597D\u8BC4\u7387\uFF1A${text2(value.favorableRate, 200) ? `${text2(value.favorableRate, 200)}%` : "\u2014"}`,
    `\u8BC4\u4EF7\u6570\u91CF\uFF1A${text2(value.reviewCountText, 100) || (value.reviewCount != null ? String(value.reviewCount) : "\u2014")}`
  ];
  propertyLines(lines, "\u5546\u54C1\u5C5E\u6027", properties(value.productProperties));
  propertyLines(lines, "\u5305\u88C5\u4FE1\u606F", properties(value.packagingProperties));
  if (text2(value.serviceText, 4e3)) lines.push("", "\u3010\u670D\u52A1\u4FDD\u969C\u3011", "", text2(value.serviceText, 4e3));
  if (text2(value.shippingText, 4e3)) lines.push("", "\u3010\u7269\u6D41\u4FE1\u606F\u3011", "", text2(value.shippingText, 4e3));
  return `${lines.join("\n")}
`;
}
async function runProductInfoAction(context, runId) {
  const payload = record3(context.payload);
  const offerId = text2(payload?.offerId, 128);
  if (!payload || !offerId) return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u5546\u54C1\u57FA\u7840\u4FE1\u606F" };
  (0, import_plugins6.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u751F\u6210\u5546\u54C1\u4FE1\u606F\u6587\u4EF6...", progress: 72 });
  const saved = await (0, import_plugins6.saveText)({
    path: detailDownloadPath(offerId),
    fileName: "\u5546\u54C1\u4FE1\u606F",
    text: productInfoText(payload),
    resourceCacheMetadata: {
      offerId,
      title: text2(payload.title, 1e3) || null,
      propertyCount: properties(payload.productProperties).length,
      packagingPropertyCount: properties(payload.packagingProperties).length
    }
  });
  if (!saved.ok) return { status: "error", runId, errorCode: "SAVE_FAILED", message: saved.message || "\u5546\u54C1\u4FE1\u606F\u4FDD\u5B58\u5931\u8D25" };
  return {
    status: "done",
    runId,
    progress: 0,
    count: 1,
    outputFiles: outputFiles(saved),
    fileIds: fileIds(saved),
    dataDir: saved.dataDir,
    message: "\u5DF2\u4E0B\u8F7D"
  };
}
async function runMediaAction(context, runId) {
  const payload = record3(context.payload) ?? {};
  const offerId = text2(payload.offerId, 128);
  let items = mediaItems(payload.items);
  const path = detailDownloadPath(offerId);
  const isDetailImage = context.capability === ALIBABA_1688_DETAIL_DOWNLOAD_DETAIL_IMAGES_CAPABILITY || context.capability === ALIBABA_1688_DETAIL_DOWNLOAD_DETAIL_IMAGE_FILES_CAPABILITY;
  if (offerId && isDetailImage) (0, import_plugins6.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u6574\u7406\u5546\u54C1\u8BE6\u60C5\u56FE\u7247...", progress: 8 });
  if (offerId && !items.length && isDetailImage) {
    const current = record3(await (0, import_plugins6.evalPage)(ALIBABA_1688_DETAIL_PROBE_JS));
    if (text2(current?.offerId, 128) !== offerId) {
      return { status: "error", runId, errorCode: "PAGE_CHANGED", message: "\u5546\u54C1\u9875\u9762\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u5F53\u524D\u5546\u54C1\u7684\u5BFC\u51FA\u9762\u677F" };
    }
    items = mediaItems(Array.isArray(current?.detailImages) ? current.detailImages.map((url4, index) => ({
      url: url4,
      kind: "image",
      title: `\u8BE6\u60C5\u9875 ${index + 1}`,
      filename: `\u8BE6\u60C5\u9875_${String(index + 1).padStart(2, "0")}.jpg`
    })) : []);
    if (!items.length) return { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: "\u5546\u54C1\u8BE6\u60C5\u56FE\u7247\u5C1A\u672A\u52A0\u8F7D\uFF0C\u8BF7\u5148\u67E5\u770B\u5546\u54C1\u8BE6\u60C5\u540E\u91CD\u8BD5" };
  }
  if (!offerId || !items.length) return { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: "\u9875\u9762\u6CA1\u6709\u89E3\u6790\u5230\u53EF\u4E0B\u8F7D\u7684\u5A92\u4F53\u8D44\u6E90" };
  if (context.capability === ALIBABA_1688_DETAIL_DOWNLOAD_MAIN_VIDEOS_CAPABILITY) {
    (0, import_plugins6.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u4E0B\u8F7D\u4E3B\u56FE\u89C6\u9891...", progress: 36 });
    const videos3 = items.filter((item) => item.kind !== "image");
    const result2 = await (0, import_plugins6.saveVideos)({ id: context.resourceId, items: videos3, path });
    return result2.queued ? { status: "done", runId, progress: 0, count: result2.saved.length || videos3.length, outputFiles: outputFiles(result2), dataDir: result2.dataDir, message: "\u5DF2\u4E0B\u8F7D" } : { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: result2.message || "\u4E3B\u56FE\u89C6\u9891\u4E0D\u53EF\u7528" };
  }
  const imageItems = imageSaveItems(items);
  if (!imageItems.length) return { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: "\u9875\u9762\u6CA1\u6709\u89E3\u6790\u5230\u56FE\u7247\u8D44\u6E90" };
  if (context.capability === ALIBABA_1688_DETAIL_DOWNLOAD_DETAIL_IMAGES_CAPABILITY) {
    (0, import_plugins6.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u4E0B\u8F7D\u5E76\u751F\u6210\u8BE6\u60C5\u9875\u957F\u56FE...", progress: 36 });
    const result2 = await (0, import_plugins6.saveImages)({
      mode: "vertical",
      path,
      fileName: text2(payload.filename, 500) || `\u8BE6\u60C5\u9875_${offerId}.png`,
      items: imageItems,
      derivatives: [{ key: "ai-reference", width: 500, maxHeight: 47500, quality: 92, role: "reference" }]
    });
    if (!result2.ok) return { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: result2.message || "\u8BE6\u60C5\u9875\u957F\u56FE\u751F\u6210\u5931\u8D25" };
    const reference = result2.derivatives?.["ai-reference"];
    return {
      status: "done",
      runId,
      progress: 0,
      count: imageItems.length,
      outputFiles: outputFiles(result2),
      fileIds: fileIds(result2),
      dataDir: result2.dataDir,
      message: "\u5DF2\u4E0B\u8F7D",
      context: {
        referenceOutputFiles: reference ? [reference.path] : [],
        referenceMarkdown: reference ? "- @\u8BE6\u60C5\u9875\u957F\u56FE: \u5DF2\u751F\u6210\u9002\u5408\u63D0\u4EA4\u5206\u6790\u7684\u957F\u56FE\u526F\u672C\u3002" : "- @\u8BE6\u60C5\u9875\u957F\u56FE: \u957F\u56FE\u526F\u672C\u751F\u6210\u5931\u8D25\u3002"
      }
    };
  }
  const label = context.capability === ALIBABA_1688_DETAIL_DOWNLOAD_DETAIL_IMAGE_FILES_CAPABILITY ? "\u8BE6\u60C5\u9875\u56FE\u7247" : context.capability === ALIBABA_1688_DETAIL_DOWNLOAD_SKU_IMAGES_CAPABILITY ? "SKU\u56FE" : "\u4E3B\u56FE";
  (0, import_plugins6.updateActionStatus)({ phase: "running", message: `\u6B63\u5728\u4E0B\u8F7D${label}...`, progress: 36 });
  const result = await (0, import_plugins6.saveImages)({ mode: "files", path, items: imageItems });
  return result.ok ? { status: "done", runId, progress: 0, count: result.saved.length || imageItems.length, outputFiles: outputFiles(result), fileIds: fileIds(result), dataDir: result.dataDir, message: "\u5DF2\u4E0B\u8F7D" } : { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: result.message || `${label}\u4E0B\u8F7D\u5931\u8D25` };
}
function skus(value) {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    const item = record3(entry);
    const skuId = text2(item?.skuId, 128);
    if (!skuId) return [];
    return [{
      skuId,
      specId: text2(item?.specId, 128) || void 0,
      specAttrs: text2(item?.specAttrs, 1e3),
      price: number2(item?.price),
      discountPrice: number2(item?.discountPrice),
      stock: number2(item?.stock),
      saleCount: number2(item?.saleCount),
      image: safeUrl2(item?.image) || void 0
    }];
  });
}
async function runSkuAction(context, runId) {
  const payload = record3(context.payload);
  const offerId = text2(payload?.offerId, 128);
  const rows = skus(payload?.skus).map((sku, index) => ({
    sequence: index + 1,
    skuId: sku.skuId,
    specId: sku.specId || "",
    specAttrs: sku.specAttrs,
    price: sku.price,
    discountPrice: sku.discountPrice,
    stock: sku.stock,
    saleCount: sku.saleCount,
    image: sku.image || ""
  }));
  if (!offerId || !rows.length) return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11 SKU \u5217\u8868\u6570\u636E" };
  const columns = [
    { key: "sequence", header: "\u5E8F\u53F7", format: "integer" },
    { key: "skuId", header: "SKU ID", format: "text" },
    { key: "specId", header: "\u89C4\u683CID", format: "text" },
    { key: "specAttrs", header: "\u89C4\u683C", format: "text" },
    { key: "discountPrice", header: "\u5F53\u524D\u4EF7\u683C", format: "currency" },
    { key: "price", header: "\u539F\u4EF7", format: "currency" },
    { key: "stock", header: "\u53EF\u552E\u5E93\u5B58", format: "integer" },
    { key: "saleCount", header: "\u5DF2\u552E\u6570\u91CF", format: "integer" },
    { key: "image", header: "SKU\u56FE\u7247", format: "text" }
  ];
  (0, import_plugins6.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u5BFC\u51FASKU\u5217\u8868...", progress: 64 });
  const saved = await (0, import_plugins6.saveCSV)({
    path: detailDownloadPath(offerId),
    tables: [{ fileName: `SKU\u5217\u8868_${offerId}`, columns, rows }],
    resourceCacheMetadata: { offerId, title: text2(payload?.title, 1e3) || null, skuCount: rows.length }
  });
  if (!saved.ok) return { status: "error", runId, errorCode: "SAVE_FAILED", message: saved.message || "SKU \u5217\u8868\u4FDD\u5B58\u5931\u8D25" };
  return { status: "done", runId, count: rows.length, outputFiles: outputFiles(saved), fileIds: fileIds(saved), dataDir: saved.dataDir, message: "\u5DF2\u5BFC\u51FA" };
}
async function runReviewAction(context, runId) {
  const payload = record3(context.payload);
  const offerId = text2(payload?.offerId, 128);
  if (!offerId) return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u5546\u54C1 ID" };
  let collected;
  try {
    const data = await collectAlibaba1688ReviewsByBrowsing({
      offerId,
      onProgress: (progress) => {
        const count = Math.max(0, Math.floor(progress.count ?? 0));
        const target = Math.max(1, Math.floor(progress.limitTotal ?? 100));
        const reported = Number(progress.progress);
        const ratio = Number.isFinite(reported) ? Math.max(0, Math.min(1, reported / 100)) : Math.min(count, target) / target;
        (0, import_plugins6.updateActionStatus)({
          phase: "running",
          message: "\u6B63\u5728\u83B7\u53D6\u6570\u636E",
          progress: Math.min(90, 12 + Math.round(ratio * 78))
        });
      }
    });
    collected = data.rows;
  } catch (error) {
    const item = error;
    const code = text2(item.errorCode, 128);
    const failures = {
      ACTION_CANCELLED: { errorCode: "ACTION_CANCELLED", message: "\u52A8\u4F5C\u5DF2\u53D6\u6D88" },
      AUTH_REQUIRED: { errorCode: "AUTH_REQUIRED", message: "\u5F53\u524D 1688 \u9875\u9762\u672A\u767B\u5F55\uFF0C\u8BF7\u5148\u767B\u5F55\u540E\u518D\u91CD\u8BD5" },
      RISK_CAPTCHA: { errorCode: "RISK_CAPTCHA", message: "\u5F53\u524D 1688 \u9875\u9762\u89E6\u53D1\u5B89\u5168\u9A8C\u8BC1\uFF0C\u8BF7\u5148\u5B8C\u6210\u9A8C\u8BC1\u540E\u518D\u91CD\u8BD5" },
      DETAIL_SCOPE_CHANGED: { errorCode: "DETAIL_SCOPE_CHANGED", message: "\u91C7\u96C6\u8FC7\u7A0B\u4E2D\u5546\u54C1\u9875\u9762\u53D1\u751F\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u91C7\u96C6" },
      REVIEW_ENTRY_MISSING: { errorCode: "REVIEW_ENTRY_MISSING", message: "\u9875\u9762\u6CA1\u6709\u627E\u5230\u8BC4\u4EF7\u5165\u53E3\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5" },
      REVIEW_PAGE_NOT_READY: { errorCode: "REVIEW_PAGE_NOT_READY", message: "\u8BC4\u4EF7\u9875\u9762\u52A0\u8F7D\u8D85\u65F6\uFF0C\u8BF7\u91CD\u8BD5" },
      REVIEW_PAGE_NOT_CAPTURED: { errorCode: "REVIEW_PAGE_NOT_CAPTURED", message: "\u90E8\u5206\u8BC4\u4EF7\u6570\u636E\u6CA1\u6709\u83B7\u53D6\u6210\u529F\uFF0C\u8BF7\u91CD\u8BD5" },
      REVIEW_PAGER_MISSING: { errorCode: "REVIEW_PAGE_CLICK_FAILED", message: "\u8BC4\u4EF7\u7FFB\u9875\u6682\u65F6\u6CA1\u6709\u54CD\u5E94\uFF0C\u8BF7\u91CD\u8BD5" },
      REVIEW_NEXT_PAGE_MISSING: { errorCode: "REVIEW_PAGE_CLICK_FAILED", message: "\u8BC4\u4EF7\u7FFB\u9875\u6682\u65F6\u6CA1\u6709\u54CD\u5E94\uFF0C\u8BF7\u91CD\u8BD5" },
      MOUSE_MOVE_TIMEOUT: { errorCode: "REVIEW_PAGE_CLICK_FAILED", message: "\u8BC4\u4EF7\u7FFB\u9875\u6682\u65F6\u6CA1\u6709\u54CD\u5E94\uFF0C\u8BF7\u91CD\u8BD5" }
    };
    const failure = failures[code] ?? { errorCode: "REVIEW_COLLECT_FAILED", message: "\u8BC4\u4EF7\u6570\u636E\u83B7\u53D6\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5" };
    return { status: "error", runId, ...failure };
  }
  if (!collected.length) return { status: "error", runId, errorCode: "REVIEW_EMPTY", message: "\u6CA1\u6709\u91C7\u96C6\u5230\u8BC4\u4EF7\u6570\u636E" };
  (0, import_plugins6.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u83B7\u53D6\u6570\u636E", progress: 92 });
  const rows = collected.map((row, index) => ({
    sequence: index + 1,
    id: row.id,
    publishedAt: row.publishedAt || row.createdAt,
    starLevel: row.starLevel,
    content: row.content,
    specInfo: row.specInfo,
    quantity: row.quantity,
    unit: row.unit,
    buyerNick: row.buyerNick,
    buyerLevel: row.buyerLevel,
    regularCustomer: row.regularCustomer ? "\u662F" : "\u5426",
    plusUser: row.plusUser ? "\u662F" : "\u5426",
    systemRemark: row.systemRemark,
    images: row.images.join("\n")
  }));
  const columns = [
    { key: "sequence", header: "\u5E8F\u53F7", format: "integer" },
    { key: "id", header: "\u8BC4\u4EF7ID", format: "text" },
    { key: "publishedAt", header: "\u8BC4\u4EF7\u65F6\u95F4", format: "text" },
    { key: "starLevel", header: "\u661F\u7EA7", format: "integer" },
    { key: "content", header: "\u8BC4\u4EF7\u5185\u5BB9", format: "text" },
    { key: "specInfo", header: "\u8D2D\u4E70\u89C4\u683C", format: "text" },
    { key: "quantity", header: "\u8D2D\u4E70\u6570\u91CF", format: "integer" },
    { key: "unit", header: "\u5355\u4F4D", format: "text" },
    { key: "buyerNick", header: "\u4E70\u5BB6\u6635\u79F0", format: "text" },
    { key: "buyerLevel", header: "\u4E70\u5BB6\u7B49\u7EA7", format: "text" },
    { key: "regularCustomer", header: "\u662F\u5426\u8001\u5BA2", format: "text" },
    { key: "plusUser", header: "PLUS\u4E70\u5BB6", format: "text" },
    { key: "systemRemark", header: "\u7CFB\u7EDF\u8BC4\u4EF7", format: "text" },
    { key: "images", header: "\u8BC4\u4EF7\u56FE\u7247", format: "text" }
  ];
  const saved = await (0, import_plugins6.saveCSV)({
    path: detailDownloadPath(offerId),
    tables: [{ fileName: `\u8BC4\u4EF7_${offerId}`, columns, rows }],
    resourceCacheMetadata: { offerId, title: text2(payload?.title, 1e3) || null, reviewCount: rows.length }
  });
  if (!saved.ok) return { status: "error", runId, errorCode: "SAVE_FAILED", message: saved.message || "\u8BC4\u4EF7\u6570\u636E\u4FDD\u5B58\u5931\u8D25" };
  return { status: "done", runId, count: rows.length, outputFiles: outputFiles(saved), fileIds: fileIds(saved), dataDir: saved.dataDir, message: `\u5DF2\u91C7\u96C6 ${rows.length} \u6761\u8BC4\u4EF7` };
}
var runAlibaba1688DetailAction = async (context) => {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  if (context.capability === ALIBABA_1688_DETAIL_DOWNLOAD_INFO_CAPABILITY) return runProductInfoAction(context, runId);
  if (context.capability === ALIBABA_1688_DETAIL_EXPORT_SKU_LIST_CAPABILITY) return runSkuAction(context, runId);
  if (context.capability === ALIBABA_1688_DETAIL_COLLECT_REVIEWS_CAPABILITY) return runReviewAction(context, runId);
  if (context.capability === ALIBABA_1688_DETAIL_DOWNLOAD_MAIN_VIDEOS_CAPABILITY || context.capability === ALIBABA_1688_DETAIL_DOWNLOAD_MAIN_IMAGES_CAPABILITY || context.capability === ALIBABA_1688_DETAIL_DOWNLOAD_DETAIL_IMAGES_CAPABILITY || context.capability === ALIBABA_1688_DETAIL_DOWNLOAD_DETAIL_IMAGE_FILES_CAPABILITY || context.capability === ALIBABA_1688_DETAIL_DOWNLOAD_SKU_IMAGES_CAPABILITY) return runMediaAction(context, runId);
  return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u7684 1688 \u5546\u54C1\u8BE6\u60C5\u52A8\u4F5C" };
};

// packages/tx/1688/detail/normalize.ts
function record4(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function text3(value, max = 4096) {
  return value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
}
function url(value) {
  const cleaned = text3(value, 16384);
  if (!cleaned) return "";
  try {
    const parsed = new URL(cleaned.startsWith("//") ? `https:${cleaned}` : cleaned);
    return /^https?:$/u.test(parsed.protocol) ? parsed.href : "";
  } catch {
    return "";
  }
}
function uniqueUrls(value) {
  if (!Array.isArray(value)) return [];
  return Array.from(new Set(value.map(url).filter(Boolean)));
}
function number3(value) {
  if (value == null || typeof value === "string" && !value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}
function properties2(value) {
  if (!Array.isArray(value)) return [];
  const seen = /* @__PURE__ */ new Set();
  return value.flatMap((entry) => {
    const item = record4(entry);
    const name = text3(item?.name, 160);
    const propertyValue = text3(item?.value, 2e3);
    const key = `${name}\0${propertyValue}`;
    if (!name || !propertyValue || seen.has(key)) return [];
    seen.add(key);
    return [{ name, value: propertyValue }];
  });
}
function skus2(value) {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    const item = record4(entry);
    const skuId = text3(item?.skuId, 128);
    if (!skuId) return [];
    return [{
      skuId,
      specId: text3(item?.specId, 128) || void 0,
      specAttrs: text3(item?.specAttrs, 1e3),
      price: number3(item?.price),
      discountPrice: number3(item?.discountPrice),
      stock: number3(item?.stock),
      saleCount: number3(item?.saleCount),
      image: url(item?.image) || void 0
    }];
  });
}
function reviewKeywords(value) {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    const item = record4(entry);
    const title = text3(item?.title, 200);
    return title ? [{ title, count: number3(item?.count) }] : [];
  });
}
function normalizeAlibaba1688DetailSummary(value, fallback) {
  const raw = record4(value);
  const offerId = text3(raw?.offerId || fallback.offerId, 128);
  if (!offerId) return null;
  const mainImages = uniqueUrls(raw?.mainImages);
  const mainImage = url(raw?.mainImage) || mainImages[0] || "";
  const rawVideos = Array.isArray(raw?.videos) ? raw.videos : [];
  const videos3 = rawVideos.flatMap((entry) => {
    const item = record4(entry);
    const videoUrl = url(item?.url);
    if (!videoUrl) return [];
    const kind = item?.kind === "hls" || item?.kind === "webm" || item?.kind === "flv" ? item.kind : "mp4";
    return [{
      url: videoUrl,
      kind,
      title: text3(item?.title, 300) || void 0,
      cover: url(item?.cover) || void 0
    }];
  });
  return {
    offerId,
    title: text3(raw?.title, 1e3),
    pageTitle: text3(raw?.pageTitle || fallback.pageTitle, 1e3),
    mainImage,
    mainImages: mainImages.length ? mainImages : mainImage ? [mainImage] : [],
    skuImages: uniqueUrls(raw?.skuImages),
    detailImages: uniqueUrls(raw?.detailImages),
    videos: videos3,
    skus: skus2(raw?.skus),
    priceMin: number3(raw?.priceMin),
    priceMax: number3(raw?.priceMax),
    priceText: text3(raw?.priceText, 300) || void 0,
    beginAmount: number3(raw?.beginAmount),
    totalStock: number3(raw?.totalStock),
    salesText: text3(raw?.salesText, 300) || void 0,
    unit: text3(raw?.unit, 100) || void 0,
    companyName: text3(raw?.companyName, 500) || void 0,
    sellerLoginId: text3(raw?.sellerLoginId, 300) || void 0,
    sellerServiceScore: text3(raw?.sellerServiceScore, 100) || void 0,
    repeatPurchaseRate: text3(raw?.repeatPurchaseRate, 100) || void 0,
    favorableRate: text3(raw?.favorableRate, 100) || void 0,
    goodsGrade: text3(raw?.goodsGrade, 100) || void 0,
    reviewCount: number3(raw?.reviewCount),
    reviewCountText: text3(raw?.reviewCountText, 100) || void 0,
    reviewKeywords: reviewKeywords(raw?.reviewKeywords),
    productProperties: properties2(raw?.productProperties),
    packagingProperties: properties2(raw?.packagingProperties),
    serviceText: text3(raw?.serviceText, 4e3) || void 0,
    shippingText: text3(raw?.shippingText, 4e3) || void 0
  };
}

// packages/tx/1688/detail/viewmodel.ts
var REVIEW_ANALYSIS_PROMPT = [
  "\u8BF7\u7ED3\u5408\u8FD9\u4E2A 1688 \u5546\u54C1\u7684\u8BC4\u4EF7\u6570\u636E\uFF0C\u5206\u6790\u91C7\u8D2D\u8005\u7684\u771F\u5B9E\u9700\u6C42\u548C\u8D2D\u4E70\u987E\u8651\uFF0C\u5305\u62EC\uFF1A",
  "1) \u9AD8\u9891\u597D\u8BC4\u70B9\u548C\u5DEE\u8BC4\u70B9\uFF1B",
  "2) \u53CD\u590D\u51FA\u73B0\u7684\u4F7F\u7528\u573A\u666F\u3001\u4EBA\u7FA4\u548C\u75DB\u70B9\uFF1B",
  "3) \u89C4\u683C\u3001\u5B9A\u5236\u3001\u8D28\u91CF\u3001\u4EA4\u671F\u548C\u670D\u52A1\u65B9\u9762\u7684\u987E\u8651\uFF1B",
  "4) \u53EF\u4EE5\u53CD\u54FA\u4E3B\u56FE\u3001\u8BE6\u60C5\u9875\u548C\u5BA2\u670D\u8BDD\u672F\u7684\u4F18\u5316\u5EFA\u8BAE\u3002",
  "\u8BF7\u7ED9\u51FA\u7ED3\u6784\u5316\u7ED3\u8BBA\u3002 @\u8BC4\u4EF7\u6570\u636E"
].join("\n");
var DETAIL_ANALYSIS_PROMPT = [
  "\u8BF7\u9010\u5C4F\u5206\u6790\u8FD9\u4E2A 1688 \u5546\u54C1\u8BE6\u60C5\u9875\u7684\u5185\u5BB9\u7ED3\u6784\uFF0C\u5305\u62EC\u89C6\u89C9\u7126\u70B9\u3001\u6587\u6848\u3001\u5356\u70B9\u987A\u5E8F\u3001\u89C6\u89C9\u98CE\u683C\u548C\u8F6C\u5316\u903B\u8F91\u3002",
  "\u8BF7\u6307\u51FA\u9762\u5411\u6279\u53D1\u91C7\u8D2D\u548C\u5B9A\u5236\u5BA2\u6237\u65F6\u53EF\u4EE5\u4F18\u5316\u7684\u5185\u5BB9\u3002 @\u8BE6\u60C5\u9875\u957F\u56FE"
].join("\n");
var MAIN_IMAGE_ANALYSIS_PROMPT = [
  "\u8BF7\u9010\u5F20\u5206\u6790\u8FD9\u4E2A 1688 \u5546\u54C1\u4E3B\u56FE\u7684\u70B9\u51FB\u8F6C\u5316\u80FD\u529B\uFF0C\u5305\u62EC\u6784\u56FE\u3001\u6587\u6848\u3001\u6838\u5FC3\u5356\u70B9\u3001\u89C4\u683C\u548C\u91C7\u8D2D\u573A\u666F\u8868\u8FBE\u3002",
  "\u8BF7\u7ED9\u51FA\u4E3B\u56FE\u987A\u5E8F\u548C\u6539\u56FE\u5EFA\u8BAE\u3002 @\u4E3B\u56FE"
].join("\n");
var MAIN_VIDEO_ANALYSIS_PROMPT = [
  "\u8BF7\u5206\u6790\u8FD9\u4E2A 1688 \u5546\u54C1\u4E3B\u56FE\u89C6\u9891\u7684\u5185\u5BB9\u7ED3\u6784\u548C\u8F6C\u5316\u903B\u8F91\uFF0C\u5305\u62EC\u5F00\u5934\u5438\u5F15\u529B\u3001\u573A\u666F\u3001\u4EA7\u54C1\u4E0E\u5DE5\u5382\u5B9E\u529B\u3001\u5B57\u5E55\u8282\u594F\u548C\u91C7\u8D2D\u987E\u8651\u3002",
  "\u8BF7\u7ED9\u51FA\u53EF\u590D\u7528\u7684\u89C6\u9891\u811A\u672C\u7ED3\u6784\u548C\u4F18\u5316\u5EFA\u8BAE\u3002 @\u4E3B\u56FE\u89C6\u9891"
].join("\n");
function compact(items) {
  return items.filter(Boolean);
}
function visibleTitle(title, count, showSingle = false) {
  return count && (showSingle || count !== 1) ? `${title} x ${count}` : title;
}
function mediaItems2(urls, title, kind = "image") {
  return urls.map((url4, index) => ({
    url: url4,
    kind: kind === "image" ? "image" : "mp4",
    title: `${title} ${index + 1}`,
    filename: `${title}_${String(index + 1).padStart(2, "0")}.${kind === "image" ? "jpg" : "mp4"}`
  }));
}
function actionMetadata(input) {
  return {
    cacheResourceKind: `1688.${input.kind}`,
    cacheSourceIdentity: `${input.offerId}:${input.kind}`,
    cacheLabel: input.label,
    readyTooltip: `\u70B9\u51FB${input.label}`,
    runningLabel: "\u5904\u7406\u4E2D",
    runningMessage: input.runningMessage,
    doneLabel: input.doneLabel ?? "\u9884\u89C8",
    doneTooltip: input.doneTooltip ?? `${input.label}\u5DF2\u751F\u6210\uFF0C\u70B9\u51FB\u9884\u89C8`,
    errorLabel: "\u91CD\u8BD5",
    errorTooltip: `\u70B9\u51FB\u91CD\u8BD5${input.label}`,
    initialProgress: input.initialProgress ?? 12
  };
}
function resourceAction(input) {
  return { ...input, defaultState: "ready" };
}
function resource(input) {
  return {
    id: input.id,
    title: input.title,
    type: input.type,
    referenceToken: input.token,
    previewable: true,
    actions: [input.action],
    metadata: { cardActionId: input.action.id, doneAction: "preview" }
  };
}
function priceText(data) {
  if (data.priceText) return `\xA5${data.priceText}`;
  if (data.priceMin == null) return "";
  return data.priceMax != null && data.priceMax !== data.priceMin ? `\xA5${data.priceMin}\uFF5E\xA5${data.priceMax}` : `\xA5${data.priceMin}`;
}
function welcome(data) {
  const lines = [`\u5DF2\u7ECF\u5E2E\u4F60\u770B\u8FC7\u8FD9\u4E2A 1688 \u5546\u54C1\u4E86\uFF1A**${data.title || data.offerId}**`];
  const price = priceText(data);
  if (price) lines.push(`\u{1F4B0} \u4EF7\u683C ${price}`);
  if (data.beginAmount != null) lines.push(`\u{1F4E6} ${data.beginAmount}${data.unit || "\u4EF6"}\u8D77\u6279`);
  if (data.skus.length) lines.push(`\u{1F3A8} \u4E00\u5171\u6709 ${data.skus.length} \u4E2A SKU`);
  if (data.salesText) lines.push(`\u{1F525} ${data.salesText}`);
  if (data.reviewCountText || data.reviewCount) lines.push(`\u2B50 \u9875\u9762\u663E\u793A ${data.reviewCountText || data.reviewCount} \u6761\u8BC4\u4EF7`);
  lines.push("", "\u5728\u5BF9\u8BDD\u4E2D\u53EF\u4EE5\u901A\u8FC7 **`@`** \u5F15\u7528\u9875\u9762\u8D44\u6E90\uFF0C\u4F8B\u5982 **`@\u4E3B\u56FE`**\u3001**`@\u8BE6\u60C5\u9875\u957F\u56FE`**\u3001**`@SKU\u5217\u8868`** \u548C **`@\u8BC4\u4EF7\u6570\u636E`**\u3002");
  return lines.join("\n");
}
function buildAlibaba1688DetailResult(input) {
  const data = input.data;
  const mainImageItems = mediaItems2(data.mainImages, "\u4E3B\u56FE");
  const skuImageItems = mediaItems2(data.skuImages, "SKU\u56FE");
  const videoItems = data.videos.map((video, index) => ({
    ...video,
    title: video.title || `\u4E3B\u56FE\u89C6\u9891 ${index + 1}`,
    filename: `\u4E3B\u56FE\u89C6\u9891_${String(index + 1).padStart(2, "0")}.mp4`
  }));
  const detailItems = mediaItems2(data.detailImages, "\u8BE6\u60C5\u9875");
  const commonPayload = { offerId: data.offerId, title: data.title };
  const resources = compact([
    resource({
      id: "1688:product-info",
      title: "\u5546\u54C1\u4FE1\u606F",
      type: "document",
      token: "@\u5546\u54C1\u4FE1\u606F",
      action: resourceAction({
        id: "download-product-info",
        type: "download",
        label: "\u4E0B\u8F7D",
        capability: ALIBABA_1688_DETAIL_DOWNLOAD_INFO_CAPABILITY,
        tooltip: "\u70B9\u51FB\u4E0B\u8F7D\u5546\u54C1\u4FE1\u606F",
        payload: data,
        metadata: actionMetadata({ kind: "product-info.txt", offerId: data.offerId, label: "\u4E0B\u8F7D\u5546\u54C1\u4FE1\u606F", runningMessage: "\u6B63\u5728\u751F\u6210\u5546\u54C1\u4FE1\u606F..." })
      })
    }),
    data.videos.length ? resource({
      id: "1688:main-videos",
      title: visibleTitle("\u4E3B\u56FE\u89C6\u9891", data.videos.length, true),
      type: "video-set",
      token: "@\u4E3B\u56FE\u89C6\u9891",
      action: resourceAction({
        id: "download-main-videos",
        type: "download",
        label: "\u4E0B\u8F7D",
        capability: ALIBABA_1688_DETAIL_DOWNLOAD_MAIN_VIDEOS_CAPABILITY,
        tooltip: "\u70B9\u51FB\u4E0B\u8F7D\u4E3B\u56FE\u89C6\u9891",
        payload: { ...commonPayload, items: videoItems },
        metadata: actionMetadata({ kind: "main-videos", offerId: data.offerId, label: "\u4E0B\u8F7D\u4E3B\u56FE\u89C6\u9891", runningMessage: "\u6B63\u5728\u4E0B\u8F7D\u4E3B\u56FE\u89C6\u9891...", doneLabel: "\u9884\u89C8\u89C6\u9891", doneTooltip: "\u4E3B\u56FE\u89C6\u9891\u5DF2\u4E0B\u8F7D\uFF0C\u70B9\u51FB\u9884\u89C8" })
      })
    }) : null,
    data.mainImages.length ? resource({
      id: "1688:main-images",
      title: visibleTitle("\u4E3B\u56FE", data.mainImages.length),
      type: "image-set",
      token: "@\u4E3B\u56FE",
      action: resourceAction({
        id: "download-main-images",
        type: "download",
        label: "\u4E0B\u8F7D",
        capability: ALIBABA_1688_DETAIL_DOWNLOAD_MAIN_IMAGES_CAPABILITY,
        tooltip: "\u70B9\u51FB\u4E0B\u8F7D\u5168\u90E8\u4E3B\u56FE",
        payload: { ...commonPayload, items: mainImageItems },
        metadata: actionMetadata({ kind: "main-images", offerId: data.offerId, label: "\u4E0B\u8F7D\u5168\u90E8\u4E3B\u56FE", runningMessage: "\u6B63\u5728\u4E0B\u8F7D\u4E3B\u56FE...", doneLabel: "\u9884\u89C8", doneTooltip: "\u4E3B\u56FE\u5DF2\u4E0B\u8F7D\uFF0C\u70B9\u51FB\u9884\u89C8" })
      })
    }) : null,
    resource({
      id: "1688:detail-images",
      title: visibleTitle("\u8BE6\u60C5\u9875\u957F\u56FE", data.detailImages.length || null, true),
      type: "image-set",
      token: "@\u8BE6\u60C5\u9875\u957F\u56FE",
      action: resourceAction({
        id: "download-detail-images",
        type: "download",
        label: "\u4E0B\u8F7D",
        capability: ALIBABA_1688_DETAIL_DOWNLOAD_DETAIL_IMAGES_CAPABILITY,
        tooltip: "\u70B9\u51FB\u4E0B\u8F7D\u8BE6\u60C5\u9875\u957F\u56FE",
        payload: { ...commonPayload, items: detailItems, mode: "vertical", filename: `\u8BE6\u60C5\u9875_${data.offerId}.png` },
        metadata: { ...actionMetadata({ kind: "detail-images", offerId: data.offerId, label: "\u4E0B\u8F7D\u8BE6\u60C5\u9875\u957F\u56FE", runningMessage: "\u6B63\u5728\u4E0B\u8F7D\u5E76\u751F\u6210\u8BE6\u60C5\u9875\u957F\u56FE...", doneLabel: "\u9884\u89C8", doneTooltip: "\u8BE6\u60C5\u9875\u957F\u56FE\u5DF2\u4E0B\u8F7D\uFF0C\u70B9\u51FB\u9884\u89C8", initialProgress: 8 }), referenceOutputFromCache: true }
      })
    }),
    resource({
      id: "1688:detail-image-files",
      title: visibleTitle("\u8BE6\u60C5\u9875\u591A\u56FE", data.detailImages.length || null, true),
      type: "image-set",
      token: "@\u8BE6\u60C5\u9875\u591A\u56FE",
      action: resourceAction({
        id: "download-detail-image-files",
        type: "download",
        label: "\u4E0B\u8F7D",
        capability: ALIBABA_1688_DETAIL_DOWNLOAD_DETAIL_IMAGE_FILES_CAPABILITY,
        tooltip: "\u70B9\u51FB\u4E0B\u8F7D\u5168\u90E8\u8BE6\u60C5\u9875\u56FE\u7247",
        payload: { ...commonPayload, items: detailItems, mode: "files" },
        metadata: actionMetadata({ kind: "detail-image-files", offerId: data.offerId, label: "\u4E0B\u8F7D\u5168\u90E8\u8BE6\u60C5\u9875\u56FE\u7247", runningMessage: "\u6B63\u5728\u4E0B\u8F7D\u8BE6\u60C5\u9875\u56FE\u7247...", doneLabel: "\u9884\u89C8", doneTooltip: "\u8BE6\u60C5\u9875\u591A\u56FE\u5DF2\u4E0B\u8F7D\uFF0C\u70B9\u51FB\u9884\u89C8", initialProgress: 8 })
      })
    }),
    data.skuImages.length ? resource({
      id: "1688:sku-images",
      title: visibleTitle("SKU\u56FE", data.skuImages.length),
      type: "image-set",
      token: "@SKU\u56FE",
      action: resourceAction({
        id: "download-sku-images",
        type: "download",
        label: "\u4E0B\u8F7D",
        capability: ALIBABA_1688_DETAIL_DOWNLOAD_SKU_IMAGES_CAPABILITY,
        tooltip: "\u70B9\u51FB\u4E0B\u8F7D\u5168\u90E8SKU\u56FE",
        payload: { ...commonPayload, items: skuImageItems },
        metadata: actionMetadata({ kind: "sku-images", offerId: data.offerId, label: "\u4E0B\u8F7D\u5168\u90E8SKU\u56FE", runningMessage: "\u6B63\u5728\u4E0B\u8F7DSKU\u56FE...", doneLabel: "\u9884\u89C8", doneTooltip: "SKU\u56FE\u5DF2\u4E0B\u8F7D\uFF0C\u70B9\u51FB\u9884\u89C8" })
      })
    }) : null,
    data.skus.length ? resource({
      id: "1688:sku-list",
      title: visibleTitle("SKU\u5217\u8868", data.skus.length),
      type: "data-table",
      token: "@SKU\u5217\u8868",
      action: resourceAction({
        id: "export-sku-list",
        type: "export",
        label: "\u5BFC\u51FA",
        capability: ALIBABA_1688_DETAIL_EXPORT_SKU_LIST_CAPABILITY,
        tooltip: "\u70B9\u51FB\u5BFC\u51FASKU\u5217\u8868",
        payload: { ...commonPayload, skus: data.skus },
        metadata: actionMetadata({ kind: "sku-list.csv", offerId: data.offerId, label: "\u5BFC\u51FASKU\u5217\u8868", runningMessage: "\u6B63\u5728\u5BFC\u51FASKU\u5217\u8868..." })
      })
    }) : null,
    resource({
      id: "1688:reviews",
      title: visibleTitle("\u8BC4\u4EF7", data.reviewCountText || data.reviewCount || null),
      type: "data-table",
      token: "@\u8BC4\u4EF7\u6570\u636E",
      action: resourceAction({
        id: "collect-reviews",
        type: "collect",
        label: "\u91C7\u96C6",
        capability: ALIBABA_1688_DETAIL_COLLECT_REVIEWS_CAPABILITY,
        tooltip: "\u70B9\u51FB\u91C7\u96C6\u8BC4\u4EF7",
        payload: commonPayload,
        metadata: {
          ...actionMetadata({ kind: "review.csv", offerId: data.offerId, label: "\u91C7\u96C6\u8BC4\u4EF7", runningMessage: "\u6B63\u5728\u83B7\u53D6\u6570\u636E" }),
          blockInteraction: true
        }
      })
    })
  ]);
  const goodsMeta = compact([
    { id: "offer-id", label: "\u5546\u54C1ID", value: data.offerId, copyable: true },
    data.companyName ? { id: "company", label: "\u4F9B\u5E94\u5546", value: data.companyName } : null,
    data.beginAmount != null ? { id: "begin-amount", label: "\u8D77\u6279\u91CF", value: `${data.beginAmount}${data.unit || "\u4EF6"}` } : null,
    data.favorableRate ? { id: "favorable-rate", label: "\u597D\u8BC4\u7387", value: `${data.favorableRate}%` } : null
  ]);
  const resourceIds = new Set(resources.map((item) => item.id));
  const references = [
    { token: "@\u5546\u54C1\u4FE1\u606F", label: "\u5546\u54C1\u4FE1\u606F", resourceId: "1688:product-info", description: "\u5F53\u524D\u5546\u54C1\u57FA\u7840\u4FE1\u606F\u3001\u5C5E\u6027\u548C\u5305\u88C5\u4FE1\u606F" },
    { token: "@\u4E3B\u56FE", label: "\u4E3B\u56FE", resourceId: "1688:main-images", aliases: ["@\u5546\u54C1\u4E3B\u56FE"] },
    { token: "@\u8BE6\u60C5\u9875\u957F\u56FE", label: "\u8BE6\u60C5\u9875\u957F\u56FE", resourceId: "1688:detail-images", aliases: ["@\u8BE6\u60C5\u9875"] },
    { token: "@\u8BE6\u60C5\u9875\u591A\u56FE", label: "\u8BE6\u60C5\u9875\u591A\u56FE", resourceId: "1688:detail-image-files" },
    { token: "@\u4E3B\u56FE\u89C6\u9891", label: "\u4E3B\u56FE\u89C6\u9891", resourceId: "1688:main-videos" },
    { token: "@SKU\u56FE", label: "SKU\u56FE", resourceId: "1688:sku-images" },
    { token: "@SKU\u5217\u8868", label: "SKU\u5217\u8868", resourceId: "1688:sku-list" },
    { token: "@\u8BC4\u4EF7\u6570\u636E", label: "\u8BC4\u4EF7\u6570\u636E", resourceId: "1688:reviews" }
  ].filter((item) => resourceIds.has(item.resourceId));
  const suggestions = compact([
    { id: "1688-review-analysis", label: "\u5206\u6790\u8BC4\u4EF7", prompt: REVIEW_ANALYSIS_PROMPT, requiredResources: [{ resourceId: "1688:reviews" }] },
    { id: "1688-detail-analysis", label: "\u5206\u6790\u8BE6\u60C5\u9875\u957F\u56FE", prompt: DETAIL_ANALYSIS_PROMPT, requiredResources: [{ resourceId: "1688:detail-images", actionId: "download-detail-images" }] },
    resourceIds.has("1688:main-images") ? { id: "1688-main-image-analysis", label: "\u5206\u6790\u4E3B\u56FE", prompt: MAIN_IMAGE_ANALYSIS_PROMPT, requiredResources: [{ resourceId: "1688:main-images" }] } : null,
    resourceIds.has("1688:main-videos") ? { id: "1688-main-video-analysis", label: "\u5206\u6790\u4E3B\u56FE\u89C6\u9891", prompt: MAIN_VIDEO_ANALYSIS_PROMPT, requiredResources: [{ resourceId: "1688:main-videos" }] } : null
  ]);
  const entityKey = `1688:offer:${data.offerId}`;
  const viewModel = {
    schemaVersion: 1,
    site: "1688",
    platform: "1688",
    module: "alibaba1688.detail",
    metaInfo: { goodsId: data.offerId },
    pageType: "product",
    identity: {
      key: entityKey,
      stableKey: entityKey,
      displayKey: data.offerId,
      sourceUrl: input.url,
      sourceTitle: input.title || data.pageTitle || data.title,
      entityType: "product",
      entityId: data.offerId
    },
    scope: { entityKey, datasetKey: "default", cacheKey: entityKey },
    refreshPolicy: {
      entityChange: "preserve-conversation",
      datasetChange: "ignore",
      pageChange: "ignore",
      urlChange: "ignore",
      contentChange: "refresh"
    },
    interaction: { composerEnabled: true },
    resources,
    card: {
      title: "\u5546\u54C1\u4FE1\u606F",
      info: {
        goods: {
          name: data.title || `1688 \u5546\u54C1 ${data.offerId}`,
          image: data.mainImage ? { url: data.mainImage, alt: data.title } : void 0,
          meta: goodsMeta
        }
      },
      sections: [{ kind: "resources", id: "resources", title: "\u8D44\u6E90/\u6570\u636E", resourceIds: resources.map((item) => item.id) }]
    },
    suggestions,
    references,
    message: welcome(data)
  };
  return { data, viewModel };
}

// packages/tx/1688/detail/index.ts
var alibaba1688DetailPage = {
  id: "builtin:1688-detail",
  match: matchAlibaba1688Detail,
  actions: {
    [ALIBABA_1688_DETAIL_DOWNLOAD_INFO_CAPABILITY]: runAlibaba1688DetailAction,
    [ALIBABA_1688_DETAIL_DOWNLOAD_MAIN_VIDEOS_CAPABILITY]: runAlibaba1688DetailAction,
    [ALIBABA_1688_DETAIL_DOWNLOAD_MAIN_IMAGES_CAPABILITY]: runAlibaba1688DetailAction,
    [ALIBABA_1688_DETAIL_DOWNLOAD_DETAIL_IMAGES_CAPABILITY]: runAlibaba1688DetailAction,
    [ALIBABA_1688_DETAIL_DOWNLOAD_DETAIL_IMAGE_FILES_CAPABILITY]: runAlibaba1688DetailAction,
    [ALIBABA_1688_DETAIL_DOWNLOAD_SKU_IMAGES_CAPABILITY]: runAlibaba1688DetailAction,
    [ALIBABA_1688_DETAIL_EXPORT_SKU_LIST_CAPABILITY]: runAlibaba1688DetailAction,
    [ALIBABA_1688_DETAIL_COLLECT_REVIEWS_CAPABILITY]: runAlibaba1688DetailAction
  },
  async extract(context) {
    const fallback = { offerId: alibaba1688OfferIdFromUrl(context.url), pageTitle: context.title };
    let data = normalizeAlibaba1688DetailSummary(await context.eval(ALIBABA_1688_DETAIL_PROBE_JS), fallback);
    if (!data || !data.title && !data.mainImage) {
      await context.sleep(500);
      const stillCurrent = await context.eval("location.href").catch(() => "");
      if (stillCurrent !== context.url) return null;
      data = normalizeAlibaba1688DetailSummary(await context.eval(ALIBABA_1688_DETAIL_PROBE_JS), fallback);
    }
    return data ? buildAlibaba1688DetailResult({ data, url: context.url, title: context.title }) : null;
  }
};

// packages/tx/1688/factory-detail/actions.ts
var ALIBABA_1688_FACTORY_DETAIL_EXPORT_PROFILE_CAPABILITY = "1688.factoryDetail.exportProfile";
var ALIBABA_1688_FACTORY_DETAIL_DOWNLOAD_IMAGES_CAPABILITY = "1688.factoryDetail.downloadImages";
var ALIBABA_1688_FACTORY_DETAIL_DOWNLOAD_VIDEOS_CAPABILITY = "1688.factoryDetail.downloadVideos";
var ALIBABA_1688_FACTORY_DETAIL_EXPORT_REVIEWS_CAPABILITY = "1688.factoryDetail.exportReviews";

// packages/tx/1688/factory-detail/action-handler.ts
var import_plugins7 = require("@dabi/plugins");

// packages/tx/1688/factory-detail/normalize.ts
function record5(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function text4(value, max = 16384) {
  return value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
}
function safeUrl3(value) {
  const cleaned = text4(value, 8192);
  if (!cleaned) return "";
  try {
    const url4 = new URL(cleaned.startsWith("//") ? `https:${cleaned}` : cleaned);
    return /^https?:$/u.test(url4.protocol) ? url4.href : "";
  } catch {
    return "";
  }
}
function strings(value, max = 200) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map((item) => text4(item, 2e3)).filter(Boolean))].slice(0, max);
}
function images(value) {
  if (!Array.isArray(value)) return [];
  const seen = /* @__PURE__ */ new Set();
  return value.flatMap((entry, index) => {
    const item = record5(entry);
    const url4 = safeUrl3(item?.url);
    if (!url4 || seen.has(url4)) return [];
    seen.add(url4);
    const rawCategory = text4(item?.category, 64);
    const category = rawCategory === "production" || rawCategory === "certification" || rawCategory === "vr" ? rawCategory : "factory";
    return [{
      url: url4,
      category,
      title: text4(item?.title, 500) || `\u5DE5\u5382\u56FE\u7247 ${index + 1}`
    }];
  });
}
function videos(value) {
  if (!Array.isArray(value)) return [];
  const seen = /* @__PURE__ */ new Set();
  return value.flatMap((entry, index) => {
    const item = record5(entry);
    const url4 = safeUrl3(item?.url);
    if (!url4 || seen.has(url4)) return [];
    seen.add(url4);
    const rawKind = text4(item?.kind, 64);
    const kind = rawKind === "hls" || rawKind === "webm" || rawKind === "flv" || rawKind === "unknown-video" ? rawKind : "mp4";
    return [{
      url: url4,
      kind,
      title: text4(item?.title, 500) || `\u5DE5\u5382\u89C6\u9891 ${index + 1}`,
      filename: text4(item?.filename, 500) || `\u5DE5\u5382\u89C6\u9891_${String(index + 1).padStart(2, "0")}.mp4`,
      cover: safeUrl3(item?.cover) || void 0
    }];
  });
}
function reviews(value) {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    const item = record5(entry);
    const content = text4(item?.content, 8e3);
    if (!content) return [];
    return [{
      buyerName: text4(item?.buyerName, 500),
      content,
      date: text4(item?.date, 200) || void 0,
      images: Array.isArray(item?.images) ? [...new Set(item.images.map(safeUrl3).filter(Boolean))].slice(0, 50) : []
    }];
  });
}
function links(value) {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    const item = record5(entry);
    const name = text4(item?.name, 500);
    if (!name) return [];
    return [{ name, url: safeUrl3(item?.url) || void 0 }];
  });
}
function profileFields(value) {
  if (!Array.isArray(value)) return [];
  const seen = /* @__PURE__ */ new Set();
  return value.flatMap((entry) => {
    const item = record5(entry);
    const field = text4(item?.field, 500);
    const fieldValue = text4(item?.value, 8e3);
    const identity = `${field}\0${fieldValue}`;
    if (!field || !fieldValue || seen.has(identity)) return [];
    seen.add(identity);
    return [{ field, value: fieldValue }];
  }).slice(0, 200);
}
function normalizeAlibaba1688FactoryDetailSummary(value, fallback) {
  const raw = record5(value);
  if (!raw) return null;
  const pageUrl = safeUrl3(raw.pageUrl) || safeUrl3(fallback.url);
  const memberId = text4(raw.memberId, 256);
  const companyName = text4(raw.companyName, 1e3) || text4(fallback.title, 1e3).replace(/[-_—|].*$/u, "").trim();
  if (!pageUrl || !memberId || !companyName) return null;
  return {
    memberId,
    companyName,
    pageUrl,
    shopUrl: safeUrl3(raw.shopUrl) || void 0,
    qualificationReportUrl: safeUrl3(raw.qualificationReportUrl) || void 0,
    qualificationReportNumber: text4(raw.qualificationReportNumber, 500) || void 0,
    mapUrl: safeUrl3(raw.mapUrl) || void 0,
    address: text4(raw.address, 2e3) || void 0,
    tenureText: text4(raw.tenureText, 200) || void 0,
    mainProducts: strings(raw.mainProducts),
    foundedAt: text4(raw.foundedAt, 200) || void 0,
    factoryArea: text4(raw.factoryArea, 200) || void 0,
    employeeCount: text4(raw.employeeCount, 200) || void 0,
    annualTurnover: text4(raw.annualTurnover, 200) || void 0,
    factoryIntroduction: text4(raw.factoryIntroduction, 8e3) || void 0,
    factoryLevel: text4(raw.factoryLevel, 500) || void 0,
    customContractTrade: text4(raw.customContractTrade, 500) || void 0,
    onTimeFulfillmentRate: text4(raw.onTimeFulfillmentRate, 200) || void 0,
    serviceResponseRate: text4(raw.serviceResponseRate, 200) || void 0,
    intendedCustomerCount: text4(raw.intendedCustomerCount, 200) || void 0,
    repeatPurchaseRate: text4(raw.repeatPurchaseRate, 200) || void 0,
    directorName: text4(raw.directorName, 500) || void 0,
    directorTitle: text4(raw.directorTitle, 500) || void 0,
    directorAvatar: safeUrl3(raw.directorAvatar) || void 0,
    certificationText: text4(raw.certificationText, 1e3) || void 0,
    rankings: strings(raw.rankings),
    suppliedCustomers: strings(raw.suppliedCustomers),
    customMoq: text4(raw.customMoq, 500) || void 0,
    privateLabelMoq: text4(raw.privateLabelMoq, 500) || void 0,
    acceptsForeignOrders: text4(raw.acceptsForeignOrders, 500) || void 0,
    processingMethods: strings(raw.processingMethods),
    invoiceRate: text4(raw.invoiceRate, 500) || void 0,
    hasVatInvoice: text4(raw.hasVatInvoice, 500) || void 0,
    productionEmployeeCount: text4(raw.productionEmployeeCount, 500) || void 0,
    monthlyOutput: text4(raw.monthlyOutput, 500) || void 0,
    materialProcurementDays: text4(raw.materialProcurementDays, 500) || void 0,
    specialProcesses: strings(raw.specialProcesses),
    profileFields: profileFields(raw.profileFields),
    integrityItems: links(raw.integrityItems),
    images: images(raw.images),
    videos: videos(raw.videos),
    reviewTags: strings(raw.reviewTags),
    reviews: reviews(raw.reviews)
  };
}

// packages/tx/1688/factory-detail/probe.ts
var ALIBABA_1688_FACTORY_DETAIL_PROBE_JS = String.raw`(function () {
  try {
    var clean = function (value) {
      return value == null ? '' : String(value).replace(/\s+/g, ' ').trim();
    };
    ${buildAlibaba1688SecurityGuardSource({
  normalContentSelector: '[component-name="@ali/cmod-zgc-card-baseinfo-pc"]'
})}
    var absoluteUrl = function (value) {
      var raw = clean(value);
      if (!raw || /^(?:data|javascript|blob):/i.test(raw)) return '';
      if (raw.indexOf('//') === 0) raw = 'https:' + raw;
      try {
        var parsed = new URL(raw, location.href);
        return /^https?:$/i.test(parsed.protocol) ? parsed.href : '';
      } catch (_) {
        return '';
      }
    };
    var unique = function (values) {
      var seen = {};
      return (Array.isArray(values) ? values : []).filter(function (value) {
        var key = typeof value === 'string' ? value : JSON.stringify(value);
        if (!key || seen[key]) return false;
        seen[key] = true;
        return true;
      });
    };
    var component = function (name) {
      return document.querySelector('[component-name="' + name + '"]');
    };
    var textOf = function (node) {
      return clean(node && (node.innerText || node.textContent));
    };
    var valueAfter = function (source, label, nextLabels) {
      var escaped = String(label).replace(/[.*+?^$()|[\]\\{}]/g, '\\$&');
      var next = (Array.isArray(nextLabels) ? nextLabels : []).map(function (item) {
        return String(item).replace(/[.*+?^$()|[\]\\{}]/g, '\\$&');
      }).join('|');
      var pattern = new RegExp(escaped + '\\s*([^\\n]{1,500}?)' + (next ? '(?=' + next + '|$)' : '$'));
      var match = clean(source).match(pattern);
      return clean(match && match[1]);
    };
    // 工厂档案的能力项为 ability_key / ability_value 键值对。
    // 先按结构读取，只有旧版或非标准卡片才回退到整段文本匹配。
    var abilityValue = function (root, labels) {
      if (!root) return '';
      var expected = (Array.isArray(labels) ? labels : [labels]).map(clean).filter(Boolean);
      if (!expected.length) return '';
      var keySelector = '.ability_key,[class*="ability_key"],[class*="abilityKey"]';
      var valueSelector = '.ability_value,[class*="ability_value"],[class*="abilityValue"]';
      var keys = Array.from(root.querySelectorAll(keySelector));
      for (var keyIndex = 0; keyIndex < keys.length; keyIndex += 1) {
        var key = keys[keyIndex];
        if (expected.indexOf(textOf(key)) < 0) continue;
        var parent = key.parentElement;
        var valueNode = parent && parent.querySelector(valueSelector);
        var value = clean(valueNode && (valueNode.innerText || valueNode.textContent));
        if (!value) value = clean(key.nextElementSibling && (key.nextElementSibling.innerText || key.nextElementSibling.textContent));
        if (value && expected.indexOf(value) < 0) return value;
      }
      return '';
    };
    var abilityFields = function (root) {
      if (!root) return [];
      var keySelector = '.ability_key,[class*="ability_key"],[class*="abilityKey"]';
      var valueSelector = '.ability_value,[class*="ability_value"],[class*="abilityValue"]';
      var seen = {};
      return Array.from(root.querySelectorAll(keySelector)).map(function (key) {
        var field = textOf(key);
        var parent = key.parentElement;
        var valueNode = parent && parent.querySelector(valueSelector);
        var value = clean(valueNode && (valueNode.innerText || valueNode.textContent));
        if (!value) value = clean(key.nextElementSibling && (key.nextElementSibling.innerText || key.nextElementSibling.textContent));
        var identity = field + '\u0000' + value;
        if (!field || !value || seen[identity]) return null;
        seen[identity] = true;
        return { field: field, value: value };
      }).filter(Boolean);
    };
    var matchValue = function (source, pattern) {
      var match = clean(source).match(pattern);
      return clean(match && match[1]);
    };
    var splitValues = function (value) {
      return unique(clean(value).split(/[、,，;；|]/).map(clean).filter(Boolean));
    };
    var url = new URL(location.href);
    var memberId = '';
    url.searchParams.forEach(function (value, key) {
      if (!memberId && String(key).toLowerCase() === 'memberid') memberId = clean(value);
    });
    if (!memberId) return null;
    var bodyText = textOf(document.body);
    if (!bodyText || alibaba1688SecurityBlocked()) return null;

    var serviceRoot = component('@ali/cmod-zgc-pc-seo-card-service');
    var mediaRoot = component('@ali/cmod-zgc-card-medialist-pc');
    var baseRoot = component('@ali/cmod-zgc-card-baseinfo-pc');
    var exhibitionRoot = component('@ali/cmod-zgc-card-exhibition-pc');
    var commentsRoot = component('@ali/cmod-zgc-card-comments-pc');
    var productionRoot = component('@ali/cmod-zgc-card-production-pc');
    var serviceText = textOf(serviceRoot);
    var baseText = textOf(baseRoot);
    var exhibitionText = textOf(exhibitionRoot);
    var productionText = textOf(productionRoot);

    var titleName = clean(document.title).replace(/[-_—|].*$/i, '');
    var metaDescription = clean(document.querySelector('meta[name="description"]') && document.querySelector('meta[name="description"]').content);
    var companyName = titleName;
    if (!companyName || !/(?:有限公司|公司|工厂|厂|商行|经营部)$/i.test(companyName)) {
      var companyMatch = (baseText + ' ' + metaDescription).match(/([\u4e00-\u9fa5A-Za-z0-9（）()·]{4,100}(?:有限公司|公司|工厂|厂|商行|经营部))/);
      companyName = clean(companyMatch && companyMatch[1]);
    }
    if (!companyName) return null;

    var descriptionProducts = matchValue(metaDescription, /主营\s*(.{1,300}?)(?:[,，。]\s*地址|$)/);
    var mainProducts = splitValues(descriptionProducts || valueAfter(baseText, '主营:', ['创立时间', '工厂面积', '员工人数']));
    var reportLink = baseRoot && baseRoot.querySelector('a[href*="fcaReport"],a[href*="/auth/"]');
    var mapLink = baseRoot && baseRoot.querySelector('a[href*="amap.com/marker"]');
    var shopLink = baseRoot && Array.from(baseRoot.querySelectorAll('a[href]')).filter(function (anchor) {
      try { return /^shop[a-z0-9]+\.1688\.com$/i.test(new URL(anchor.href, location.href).hostname); } catch (_) { return false; }
    })[0];
    var reportText = textOf(reportLink);
    var address = clean(mapLink && (mapLink.getAttribute('aria-label') || mapLink.title || mapLink.textContent));
    address = address.replace(/\s*地图查看\s*$/i, '');
    if (!address) address = matchValue(metaDescription, /地址\s*([^,，。]{4,300})/);

    var directorName = matchValue(serviceText, /([^\s]{1,30})\s*厂长/);
    var directorTitle = serviceText.indexOf('负责工厂对外洽谈业务') >= 0 ? '负责工厂对外洽谈业务' : '';
    var directorAvatar = '';
    if (serviceRoot) {
      var serviceImages = Array.from(serviceRoot.querySelectorAll('img'));
      for (var avatarIndex = 0; avatarIndex < serviceImages.length && !directorAvatar; avatarIndex += 1) {
        var candidateAvatar = absoluteUrl(serviceImages[avatarIndex].currentSrc || serviceImages[avatarIndex].src);
        if (/cbucrm\.jpg/i.test(candidateAvatar)) directorAvatar = candidateAvatar;
      }
    }

    var rankings = baseRoot ? unique(Array.from(baseRoot.querySelectorAll('a')).map(textOf).filter(function (value) {
      return /(?:上榜|入围|第\s*\d+\s*名|一钻工厂|二钻工厂|三钻工厂)/.test(value);
    })) : [];
    var factoryLevel = rankings.filter(function (value) { return /(?:一钻|二钻|三钻|超级工厂|金牌制造)/.test(value); })[0] || '';
    var certificationText = matchValue(textOf(mediaRoot), /(已通过[^\s]{1,100}机构认证)/);

    var intro = valueAfter(exhibitionText, '工厂展厅', ['查看更多', '工厂档案']);
    var suppliedCustomersText = valueAfter(exhibitionText, '供货客户', ['合作方式']);
    suppliedCustomersText = suppliedCustomersText.replace(/^\s*[（(]\d+[）)]\s*/, '');
    var processingText = valueAfter(exhibitionText, '加工方式', ['开票点数', '增值税发票', '企业诚信']);
    var specialProcessText = valueAfter(productionText, '特殊工艺', []);
    var factoryAreaValue = abilityValue(exhibitionRoot, ['工厂面积']) || abilityValue(baseRoot, ['工厂面积']);
    var employeeCountValue = abilityValue(exhibitionRoot, ['员工总数', '员工人数']) || abilityValue(baseRoot, ['员工总数', '员工人数']);
    var profileFields = [];
    var profileFieldKeys = {};
    [baseRoot, exhibitionRoot, productionRoot].forEach(function (root) {
      abilityFields(root).forEach(function (item) {
        var identity = item.field + '\u0000' + item.value;
        if (profileFieldKeys[identity]) return;
        profileFieldKeys[identity] = true;
        profileFields.push(item);
      });
    });

    var integrityItems = [];
    if (exhibitionRoot) {
      Array.from(exhibitionRoot.querySelectorAll('a[href]')).forEach(function (anchor) {
        var name = textOf(anchor);
        if (!name || !/(?:资质|税务|年报|企业信用|知识产权)/.test(name)) return;
        integrityItems.push({ name: name, url: absoluteUrl(anchor.href || anchor.getAttribute('href')) });
      });
    }
    ['税务评级', '企业年报', '企业信用', '知识产权'].forEach(function (name) {
      if (exhibitionText.indexOf(name) < 0 || integrityItems.some(function (item) { return item.name === name; })) return;
      integrityItems.push({ name: name });
    });

    var imageByUrl = {};
    var collectImages = function (root, defaultCategory) {
      if (!root) return;
      Array.from(root.querySelectorAll('img')).forEach(function (image) {
        var imageUrl = absoluteUrl(image.currentSrc || image.src || image.getAttribute('data-src') || image.getAttribute('data-lazyload'));
        if (!imageUrl || /(?:tbvideo|tps-|sprite|icon|logo|qrcode|qr-code|avatar)/i.test(imageUrl)) return;
        var category = defaultCategory;
        if (/av-auth-doc/i.test(imageUrl)) category = 'certification';
        else if (/pano_src/i.test(imageUrl) || /VR看厂/i.test(clean(image.alt))) category = 'vr';
        else if (!/(?:cbucrm|av-auth-doc|pano_src)/i.test(imageUrl)) return;
        var categoryTitle = category === 'production' ? '工厂产线'
          : category === 'certification' ? '认证资料'
            : category === 'vr' ? 'VR看厂' : '工厂实景';
        if (!imageByUrl[imageUrl]) imageByUrl[imageUrl] = {
          url: imageUrl,
          category: category,
          title: categoryTitle
        };
      });
    };
    collectImages(mediaRoot, 'factory');
    collectImages(exhibitionRoot, 'factory');
    collectImages(productionRoot, 'production');
    var images = Object.keys(imageByUrl).map(function (imageUrl, index) {
      var item = imageByUrl[imageUrl];
      item.title = item.title + ' ' + String(index + 1);
      return item;
    });

    var videos = [];
    if (mediaRoot) {
      Array.from(mediaRoot.querySelectorAll('video')).forEach(function (video, index) {
        var source = video.querySelector('source');
        var videoUrl = absoluteUrl(video.currentSrc || video.src || video.getAttribute('src') || (source && (source.src || source.getAttribute('src'))));
        if (!videoUrl) return;
        videos.push({
          url: videoUrl,
          kind: /\.m3u8(?:[?#]|$)/i.test(videoUrl) ? 'hls' : 'mp4',
          title: '工厂视频 ' + String(index + 1),
          filename: '工厂视频_' + String(index + 1).padStart(2, '0') + '.mp4',
          cover: absoluteUrl(video.poster || video.getAttribute('poster'))
        });
      });
    }

    var reviewTags = [];
    var reviews = [];
    if (commentsRoot) {
      var tagContainer = Array.from(commentsRoot.querySelectorAll('div')).filter(function (node) {
        var style = clean(node.getAttribute('style'));
        return style.indexOf('flex-wrap:wrap') >= 0 && style.indexOf('overflow:hidden') >= 0;
      })[0];
      if (tagContainer) reviewTags = unique(Array.from(tagContainer.children).map(textOf).filter(Boolean));
      Array.from(commentsRoot.querySelectorAll('[data-btrack^="pc-card-comment-card"]')).forEach(function (card) {
        var spans = Array.from(card.querySelectorAll('span')).map(textOf).filter(Boolean);
        var date = spans.filter(function (value) { return /^\d{4}[.\/-]\d{1,2}[.\/-]\d{1,2}$/.test(value); })[0] || '';
        var buyerName = spans[0] || '';
        var content = spans.filter(function (value) { return value !== buyerName && value !== date; }).sort(function (a, b) { return b.length - a.length; })[0] || '';
        var reviewImages = unique(Array.from(card.querySelectorAll('img')).map(function (image) {
          var imageUrl = absoluteUrl(image.currentSrc || image.src || image.getAttribute('data-src'));
          return /(?:-rate\.jpg|rate\.jpg)/i.test(imageUrl) ? imageUrl : '';
        }).filter(Boolean));
        if (content) reviews.push({ buyerName: buyerName, content: content, date: date, images: reviewImages });
      });
    }

    return {
      memberId: memberId,
      companyName: companyName,
      pageUrl: location.href,
      shopUrl: absoluteUrl(shopLink && (shopLink.href || shopLink.getAttribute('href'))),
      qualificationReportUrl: absoluteUrl(reportLink && (reportLink.href || reportLink.getAttribute('href'))),
      qualificationReportNumber: reportText.replace(/^报告编号[：:]?\s*/i, ''),
      mapUrl: absoluteUrl(mapLink && (mapLink.href || mapLink.getAttribute('href'))),
      address: address,
      tenureText: matchValue(baseText, /(?:^|\s)(\d+\s*年)(?=\s*主营)/),
      mainProducts: mainProducts,
      foundedAt: matchValue(exhibitionText + ' ' + baseText, /成立时间\s*([0-9年月日.\/-]{4,30})/) || matchValue(baseText, /([0-9]{4}[.]\d{1,2})\s*创立时间/),
      factoryArea: factoryAreaValue || matchValue(exhibitionText + ' ' + baseText, /工厂面积\s*([\d,.]+\s*m²)/i) || matchValue(baseText, /([\d,.]+\s*m²)\s*工厂面积/i),
      employeeCount: employeeCountValue || matchValue(exhibitionText + ' ' + baseText, /员工总数\s*([^\s]{1,80}人)/) || matchValue(baseText, /([^\s]{1,80}人)\s*员工人数/),
      annualTurnover: matchValue(exhibitionText, /年交易额\s*([^\s]{1,80})/),
      factoryIntroduction: intro,
      factoryLevel: factoryLevel,
      customContractTrade: matchValue(serviceText, /工厂牌级\s*(.*?)\s*定制合约交易/),
      onTimeFulfillmentRate: matchValue(serviceText, /([\d.]+\s*%)\s*准时履约率/),
      serviceResponseRate: matchValue(serviceText, /([\d.]+\s*%)\s*服务响应率/),
      intendedCustomerCount: matchValue(serviceText, /([\d,.]+)\s*意向客户/),
      repeatPurchaseRate: matchValue(serviceText, /([\d.]+\s*%)\s*回头率/),
      directorName: directorName,
      directorTitle: directorTitle,
      directorAvatar: directorAvatar,
      certificationText: certificationText,
      rankings: rankings,
      suppliedCustomers: splitValues(suppliedCustomersText),
      customMoq: matchValue(exhibitionText, /定制起订量\s*([^\s]{1,80})/),
      privateLabelMoq: matchValue(exhibitionText, /贴牌起订量\s*([^\s]{1,80})/),
      acceptsForeignOrders: matchValue(exhibitionText, /接外贸订单\s*([^\s]{1,80})/),
      processingMethods: splitValues(processingText.replace(/\s+/g, '、')),
      invoiceRate: matchValue(exhibitionText, /开票点数\s*([^\s]{1,80})/),
      hasVatInvoice: matchValue(exhibitionText, /增值税发票\s*([^\s]{1,80})/),
      productionEmployeeCount: matchValue(productionText, /生产人数\s*([^\s]{1,80})/),
      monthlyOutput: matchValue(productionText, /月产值\s*([^\s]{1,80})/),
      materialProcurementDays: matchValue(productionText, /原材料采购时间\s*([^\s]{1,80})/),
      specialProcesses: splitValues(specialProcessText.replace(/\s+/g, '、')),
      profileFields: profileFields,
      integrityItems: integrityItems,
      images: images,
      videos: videos,
      reviewTags: reviewTags,
      reviews: reviews
    };
  } catch (_) {
    return null;
  }
})()`;
var ALIBABA_1688_FACTORY_DETAIL_REVEAL_REVIEWS_JS = String.raw`(async function () {
  try {
    var clean = function (value) {
      return value == null ? '' : String(value).replace(/\s+/g, ' ').trim();
    };
    var root = document.querySelector('[component-name="@ali/cmod-zgc-card-comments-pc"]');
    if (!root) return { clicked: false, expanded: false, reviewCount: 0 };
    var reviewCount = function () {
      return root.querySelectorAll('[data-btrack^="pc-card-comment-card"]').length;
    };
    var result = function (clicked, expanded, count) {
      return { clicked: clicked, expanded: expanded, reviewCount: count };
    };
    var before = reviewCount();
    var allText = clean(root.innerText || root.textContent);
    if (/收起\s*更多评价/.test(allText)) {
      return result(false, true, before);
    }
    var candidate = Array.from(root.querySelectorAll('*')).filter(function (node) {
      return /^展开\s*更多评价(?:\s*[⌄∨▼])?$/.test(clean(node.innerText || node.textContent));
    })[0];
    if (!candidate || typeof candidate.click !== 'function') {
      return result(false, false, before);
    }
    candidate.click();
    var deadline = Date.now() + 5_000;
    while (Date.now() < deadline) {
      await new Promise(function (resolve) { setTimeout(resolve, 100); });
      var text = clean(root.innerText || root.textContent);
      var count = reviewCount();
      if (/收起\s*更多评价/.test(text) || count > before) {
        return result(true, true, count);
      }
    }
    return result(true, false, reviewCount());
  } catch (_) {
    return { clicked: false, expanded: false, reviewCount: 0 };
  }
})()`;

// packages/tx/1688/factory-detail/action-handler.ts
var ALIBABA_1688_FACTORY_IMAGE_REFERER = "https://sale.1688.com/";
function record6(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function text5(value, max = 16384) {
  return value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
}
function safeSegment2(value, fallback) {
  const cleaned = value.trim().replace(/[\\/:*?"<>|]/gu, "").replace(/[\s.]+$/gu, "").replace(/^[\s.]+/gu, "").slice(0, 120);
  return cleaned || fallback;
}
function dateStamp2(date = /* @__PURE__ */ new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}
function factoryPath(data, suffix) {
  const parts = ["1688", "\u5DE5\u5382", safeSegment2(data.companyName, data.memberId || "\u5DE5\u5382"), dateStamp2()];
  if (suffix) parts.push(suffix);
  return parts.join("/");
}
function outputFiles2(result) {
  return result.saved.map((file) => file.path);
}
function fileIds2(result) {
  return result.saved.map((file) => file.fileId).filter((id) => Boolean(id));
}
function payloadSummary(context) {
  const payload = record6(context.payload);
  return normalizeAlibaba1688FactoryDetailSummary(payload, {
    url: context.url,
    title: text5(payload?.companyName, 1e3)
  });
}
async function liveSummary(context) {
  const payload = payloadSummary(context);
  const raw = await (0, import_plugins7.evalPage)(ALIBABA_1688_FACTORY_DETAIL_PROBE_JS, { timeoutMs: 15e3 }).catch(() => null);
  return normalizeAlibaba1688FactoryDetailSummary(raw, {
    url: context.url,
    title: payload?.companyName
  }) ?? payload;
}
function profileRows(data) {
  const fixedRows = [
    ["\u5DE5\u5382\u540D\u79F0", data.companyName],
    ["\u4F01\u4E1AID", data.memberId],
    ["\u5DE5\u5382\u540D\u7247\u9875", data.pageUrl],
    ["1688\u5E97\u94FA", data.shopUrl ?? ""],
    ["\u5165\u9A7B\u5E74\u9650", data.tenureText ?? ""],
    ["\u4E3B\u8425\u4EA7\u54C1", data.mainProducts.join("\u3001")],
    ["\u5DE5\u5382\u7B49\u7EA7", data.factoryLevel ?? ""],
    ["\u5DE5\u5382\u724C\u7EA7/\u5B9A\u5236\u5408\u7EA6\u4EA4\u6613", data.customContractTrade ?? ""],
    ["\u51C6\u65F6\u5C65\u7EA6\u7387", data.onTimeFulfillmentRate ?? ""],
    ["\u670D\u52A1\u54CD\u5E94\u7387", data.serviceResponseRate ?? ""],
    ["\u610F\u5411\u5BA2\u6237", data.intendedCustomerCount ?? ""],
    ["\u56DE\u5934\u7387", data.repeatPurchaseRate ?? ""],
    ["\u5730\u5740", data.address ?? ""],
    ["\u5730\u56FE\u94FE\u63A5", data.mapUrl ?? ""],
    ["\u699C\u5355/\u5DE5\u5382\u7B49\u7EA7", data.rankings.join("\u3001")],
    ["\u4F01\u4E1A\u8D44\u8D28", data.integrityItems.map((item) => item.url ? `${item.name}\uFF1A${item.url}` : item.name).join("\n")],
    ["\u5DE5\u5382\u7B80\u4ECB", data.factoryIntroduction ?? ""],
    ["\u4F9B\u8D27\u5BA2\u6237", data.suppliedCustomers.join("\u3001")]
  ];
  const rows = [];
  const seen = /* @__PURE__ */ new Set();
  const append = (field, value) => {
    const cleanedField = text5(field, 500);
    const cleanedValue = text5(value, 16384);
    if (!cleanedField || !cleanedValue || /^(?:暂无数据|--|-)$/u.test(cleanedValue) || seen.has(cleanedField)) return;
    seen.add(cleanedField);
    rows.push({ field: cleanedField, value: cleanedValue });
  };
  fixedRows.forEach(([field, value]) => append(field, value));
  data.profileFields.forEach((item) => append(item.field, item.value));
  return rows;
}
async function exportProfile(context, runId) {
  (0, import_plugins7.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u751F\u6210\u5DE5\u5382\u4FE1\u606F...", progress: 64 });
  const data = await liveSummary(context);
  if (!data) return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u65E0\u6CD5\u8BFB\u53D6\u5F53\u524D\u5DE5\u5382\u540D\u7247\u9875" };
  const columns = [
    { key: "field", header: "\u5B57\u6BB5", format: "text" },
    { key: "value", header: "\u5185\u5BB9", format: "text" }
  ];
  const rows = profileRows(data);
  const saved = await (0, import_plugins7.saveCSV)({
    path: factoryPath(data),
    tables: [{ fileName: `${safeSegment2(data.companyName, "1688\u5DE5\u5382")}_\u5DE5\u5382\u4FE1\u606F.csv`, columns, rows }],
    resourceCacheMetadata: {
      kind: "1688-factory-detail-profile",
      memberId: data.memberId,
      companyName: data.companyName,
      count: rows.length,
      qualificationCount: data.rankings.length + data.integrityItems.length
    }
  });
  if (!saved.ok || !saved.saved.length) {
    return { status: "error", runId, errorCode: "SAVE_FAILED", message: saved.message || "\u5DE5\u5382\u4FE1\u606F\u4FDD\u5B58\u5931\u8D25" };
  }
  return {
    status: "done",
    runId,
    count: 1,
    outputFiles: outputFiles2(saved),
    fileIds: fileIds2(saved),
    dataDir: saved.dataDir,
    message: "\u5DF2\u5BFC\u51FA\u5DE5\u5382\u4FE1\u606F"
  };
}
async function downloadImages(context, runId) {
  (0, import_plugins7.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u4E0B\u8F7D\u5DE5\u5382\u56FE\u96C6...", progress: 32 });
  const data = await liveSummary(context);
  if (!data?.images.length) {
    return { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: "\u5F53\u524D\u5DE5\u5382\u6CA1\u6709\u53EF\u4E0B\u8F7D\u7684\u56FE\u96C6" };
  }
  const categoryNames = {
    factory: "\u5DE5\u5382\u5B9E\u666F",
    production: "\u5DE5\u5382\u4EA7\u7EBF",
    certification: "\u8BA4\u8BC1\u8D44\u6599",
    vr: "VR\u770B\u5382"
  };
  const counters = /* @__PURE__ */ new Map();
  const saved = await (0, import_plugins7.saveImages)({
    mode: "files",
    path: factoryPath(data, "\u5DE5\u5382\u56FE\u96C6"),
    items: data.images.map((item) => {
      const category = categoryNames[item.category];
      const sequence = (counters.get(category) ?? 0) + 1;
      counters.set(category, sequence);
      return {
        url: item.url,
        fileName: `${category}_${String(sequence).padStart(2, "0")}`,
        title: item.title,
        referer: ALIBABA_1688_FACTORY_IMAGE_REFERER
      };
    }),
    resourceCacheMetadata: {
      kind: "1688-factory-detail-images",
      memberId: data.memberId,
      companyName: data.companyName,
      count: data.images.length
    }
  });
  if (!saved.ok || !saved.saved.length) {
    return { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: saved.message || "\u5DE5\u5382\u56FE\u96C6\u4E0B\u8F7D\u5931\u8D25" };
  }
  return {
    status: "done",
    runId,
    count: saved.saved.length,
    outputFiles: outputFiles2(saved),
    fileIds: fileIds2(saved),
    dataDir: saved.dataDir,
    message: `\u5DF2\u4E0B\u8F7D ${saved.saved.length} \u5F20\u5DE5\u5382\u56FE\u7247`
  };
}
async function downloadVideos(context, runId) {
  (0, import_plugins7.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u4E0B\u8F7D\u5DE5\u5382\u89C6\u9891...", progress: 32 });
  const data = await liveSummary(context);
  if (!data?.videos.length) {
    return { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: "\u5F53\u524D\u5DE5\u5382\u6CA1\u6709\u53EF\u4E0B\u8F7D\u7684\u89C6\u9891" };
  }
  const saved = await (0, import_plugins7.saveVideos)({
    id: context.resourceId,
    path: factoryPath(data, "\u5DE5\u5382\u89C6\u9891"),
    items: data.videos
  });
  if (!saved.queued && !saved.saved.length) {
    return { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: saved.message || "\u5DE5\u5382\u89C6\u9891\u4E0B\u8F7D\u5931\u8D25" };
  }
  return {
    status: "done",
    runId,
    count: saved.saved.length || data.videos.length,
    outputFiles: outputFiles2(saved),
    dataDir: saved.dataDir,
    message: saved.queued ? `\u5DF2\u52A0\u5165 ${data.videos.length} \u4E2A\u89C6\u9891\u4E0B\u8F7D\u4EFB\u52A1` : `\u5DF2\u4E0B\u8F7D ${saved.saved.length} \u4E2A\u5DE5\u5382\u89C6\u9891`
  };
}
async function exportReviews(context, runId) {
  (0, import_plugins7.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u5C55\u5F00\u66F4\u591A\u8BC4\u4EF7...", progress: 28 });
  await (0, import_plugins7.evalPage)(ALIBABA_1688_FACTORY_DETAIL_REVEAL_REVIEWS_JS, { timeoutMs: 1e4 }).catch(() => null);
  (0, import_plugins7.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u8BFB\u53D6\u5DF2\u5C55\u5F00\u7684\u4E70\u5BB6\u8BC4\u4EF7...", progress: 64 });
  const data = await liveSummary(context);
  if (!data?.reviews.length) {
    return { status: "error", runId, errorCode: "REVIEW_EMPTY", message: "\u5F53\u524D\u5DE5\u5382\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u4E70\u5BB6\u8BC4\u4EF7" };
  }
  const columns = [
    { key: "sequence", header: "\u5E8F\u53F7", format: "integer" },
    { key: "buyerName", header: "\u4E70\u5BB6", format: "text" },
    { key: "content", header: "\u8BC4\u4EF7\u5185\u5BB9", format: "text" },
    { key: "date", header: "\u8BC4\u4EF7\u65E5\u671F", format: "text" },
    { key: "images", header: "\u8BC4\u4EF7\u56FE\u7247", format: "text" },
    { key: "reviewTags", header: "\u8BC4\u4EF7\u6807\u7B7E", format: "text" }
  ];
  const rows = data.reviews.map((review, index) => ({
    sequence: index + 1,
    buyerName: review.buyerName,
    content: review.content,
    date: review.date ?? "",
    images: review.images.join("\n"),
    reviewTags: data.reviewTags.join("\u3001")
  }));
  const saved = await (0, import_plugins7.saveCSV)({
    path: factoryPath(data),
    tables: [{ fileName: `${safeSegment2(data.companyName, "1688\u5DE5\u5382")}_\u4E70\u5BB6\u8BC4\u4EF7.csv`, columns, rows }],
    resourceCacheMetadata: {
      kind: "1688-factory-detail-reviews-expanded",
      memberId: data.memberId,
      companyName: data.companyName,
      count: rows.length
    }
  });
  if (!saved.ok || !saved.saved.length) {
    return { status: "error", runId, errorCode: "SAVE_FAILED", message: saved.message || "\u4E70\u5BB6\u8BC4\u4EF7\u4FDD\u5B58\u5931\u8D25" };
  }
  return {
    status: "done",
    runId,
    count: rows.length,
    outputFiles: outputFiles2(saved),
    fileIds: fileIds2(saved),
    dataDir: saved.dataDir,
    message: `\u5DF2\u5BFC\u51FA ${rows.length} \u6761\u4E70\u5BB6\u8BC4\u4EF7`
  };
}
var runAlibaba1688FactoryDetailAction = async (context) => {
  const runId = `1688-factory-detail:${context.capability}:${Date.now()}`;
  try {
    if (context.capability === ALIBABA_1688_FACTORY_DETAIL_EXPORT_PROFILE_CAPABILITY) return exportProfile(context, runId);
    if (context.capability === ALIBABA_1688_FACTORY_DETAIL_DOWNLOAD_IMAGES_CAPABILITY) return downloadImages(context, runId);
    if (context.capability === ALIBABA_1688_FACTORY_DETAIL_DOWNLOAD_VIDEOS_CAPABILITY) return downloadVideos(context, runId);
    if (context.capability === ALIBABA_1688_FACTORY_DETAIL_EXPORT_REVIEWS_CAPABILITY) return exportReviews(context, runId);
    return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u7684 1688 \u5DE5\u5382\u8BE6\u60C5\u52A8\u4F5C" };
  } catch (error) {
    return {
      status: "error",
      runId,
      errorCode: "ALIBABA_1688_FACTORY_DETAIL_ACTION_FAILED",
      message: error instanceof Error ? error.message : "1688 \u5DE5\u5382\u8BE6\u60C5\u52A8\u4F5C\u6267\u884C\u5931\u8D25"
    };
  }
};

// packages/tx/1688/factory-detail/match.ts
var import_plugins8 = require("@dabi/plugins");

// packages/tx/1688/factory-detail/match.json
var match_default3 = {
  includeHosts: ["sale.1688.com"],
  includePaths: ["/factory/card.html"],
  priority: 95
};

// packages/tx/1688/factory-detail/match.ts
function isAlibaba1688FactoryDetailUrl(value) {
  if (!(0, import_plugins8.matchURL)(value, match_default3).matched) return false;
  try {
    return [...new URL(value).searchParams.entries()].some(([key, memberId]) => key.toLowerCase() === "memberid" && Boolean(memberId.trim()));
  } catch {
    return false;
  }
}
function alibaba1688FactoryDetailIdentityFromUrl(value) {
  try {
    const url4 = new URL(value);
    const memberId = [...url4.searchParams.entries()].find(([key]) => key.toLowerCase() === "memberid")?.[1]?.trim() ?? "";
    return memberId || `${url4.hostname.toLowerCase()}${url4.pathname.toLowerCase()}`;
  } catch {
    return "";
  }
}
function matchAlibaba1688FactoryDetail(context) {
  return isAlibaba1688FactoryDetailUrl(context.url);
}

// packages/tx/1688/factory-detail/viewmodel.ts
function resourceAction2(input) {
  return { ...input, defaultState: "ready" };
}
function actionMetadata2(input) {
  const dataExport = input.dataExport !== false;
  return {
    cacheResourceKind: input.kind,
    cacheSourceIdentity: input.identity,
    cacheLabel: input.label,
    readyTooltip: dataExport ? "\u5BFC\u51FA\u6570\u636E" : `\u70B9\u51FB\u4E0B\u8F7D${input.label}`,
    runningLabel: dataExport ? "\u5BFC\u51FA\u4E2D" : "\u4E0B\u8F7D\u4E2D",
    runningMessage: input.runningMessage,
    doneLabel: "\u9884\u89C8",
    doneTooltip: `${input.label}\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8`,
    errorLabel: "\u91CD\u8BD5",
    errorTooltip: dataExport ? "\u91CD\u65B0\u5BFC\u51FA\u6570\u636E" : `\u91CD\u65B0\u4E0B\u8F7D${input.label}`,
    initialProgress: 12
  };
}
function resource2(input) {
  return {
    id: input.id,
    title: input.title,
    type: input.type,
    referenceToken: input.token,
    previewable: true,
    actions: [input.action],
    metadata: { cardActionId: input.action.id, doneAction: "preview" }
  };
}
function greeting(data) {
  const lines = [`\u6B63\u5728\u67E5\u770B 1688 \u5DE5\u5382\u300C**${data.companyName}**\u300D\u3002`];
  if (data.factoryLevel) lines.push(`\u5DE5\u5382\u7B49\u7EA7\uFF1A**${data.factoryLevel}**`);
  if (data.mainProducts.length) lines.push(`\u4E3B\u8425\u4EA7\u54C1\uFF1A${data.mainProducts.join("\u3001")}`);
  if (data.factoryArea) lines.push(`\u5DE5\u5382\u9762\u79EF\uFF1A**${data.factoryArea}**`);
  if (data.employeeCount) lines.push(`\u5458\u5DE5\u4EBA\u6570\uFF1A**${data.employeeCount}**`);
  if (data.repeatPurchaseRate) lines.push(`\u56DE\u5934\u7387\uFF1A**${data.repeatPurchaseRate}**`);
  return lines.join("\n");
}
function buildAlibaba1688FactoryDetailResult(input) {
  const data = input.data;
  const entityKey = `1688:factory:${data.memberId}`;
  const commonPayload = { ...data };
  const resources = [
    resource2({
      id: "1688-factory-detail:profile",
      title: "\u5DE5\u5382\u4FE1\u606F",
      type: "data-table",
      token: "@\u5DE5\u5382\u4FE1\u606F",
      action: resourceAction2({
        id: "export-factory-profile",
        type: "export",
        label: "\u5BFC\u51FA\u6570\u636E",
        capability: ALIBABA_1688_FACTORY_DETAIL_EXPORT_PROFILE_CAPABILITY,
        tooltip: "\u5BFC\u51FA\u5DE5\u5382\u57FA\u7840\u4FE1\u606F\u3001\u7ECF\u8425\u6307\u6807\u3001\u751F\u4EA7\u80FD\u529B\u548C\u8D44\u8D28\u699C\u5355",
        payload: commonPayload,
        metadata: actionMetadata2({
          kind: "1688-factory-detail.profile.csv",
          identity: `${data.memberId}:profile`,
          label: "\u5DE5\u5382\u4FE1\u606F",
          runningMessage: "\u6B63\u5728\u751F\u6210\u5DE5\u5382\u4FE1\u606F"
        })
      })
    })
  ];
  if (data.images.length) {
    resources.push(resource2({
      id: "1688-factory-detail:images",
      title: `\u5DE5\u5382\u56FE\u96C6 x ${data.images.length}`,
      type: "image-set",
      token: "@\u5DE5\u5382\u56FE\u96C6",
      action: resourceAction2({
        id: "download-factory-images",
        type: "download",
        label: "\u4E0B\u8F7D\u56FE\u7247",
        capability: ALIBABA_1688_FACTORY_DETAIL_DOWNLOAD_IMAGES_CAPABILITY,
        tooltip: `\u4E0B\u8F7D ${data.images.length} \u5F20\u5DE5\u5382\u5B9E\u666F\u3001\u4EA7\u7EBF\u6216\u8BA4\u8BC1\u56FE\u7247`,
        payload: commonPayload,
        metadata: actionMetadata2({
          kind: "1688-factory-detail.images",
          identity: `${data.memberId}:images`,
          label: "\u5DE5\u5382\u56FE\u96C6",
          runningMessage: "\u6B63\u5728\u4E0B\u8F7D\u5DE5\u5382\u56FE\u96C6",
          dataExport: false
        })
      })
    }));
  }
  if (data.videos.length) {
    resources.push(resource2({
      id: "1688-factory-detail:videos",
      title: `\u5DE5\u5382\u89C6\u9891 x ${data.videos.length}`,
      type: "video-set",
      token: "@\u5DE5\u5382\u89C6\u9891",
      action: resourceAction2({
        id: "download-factory-videos",
        type: "download",
        label: "\u4E0B\u8F7D\u89C6\u9891",
        capability: ALIBABA_1688_FACTORY_DETAIL_DOWNLOAD_VIDEOS_CAPABILITY,
        tooltip: `\u4E0B\u8F7D ${data.videos.length} \u4E2A\u5DE5\u5382\u89C6\u9891`,
        payload: commonPayload,
        metadata: actionMetadata2({
          kind: "1688-factory-detail.videos",
          identity: `${data.memberId}:videos`,
          label: "\u5DE5\u5382\u89C6\u9891",
          runningMessage: "\u6B63\u5728\u4E0B\u8F7D\u5DE5\u5382\u89C6\u9891",
          dataExport: false
        })
      })
    }));
  }
  if (data.reviews.length) {
    resources.push(resource2({
      id: "1688-factory-detail:reviews",
      title: "\u4E70\u5BB6\u8BC4\u4EF7",
      type: "data-table",
      token: "@\u4E70\u5BB6\u8BC4\u4EF7",
      action: resourceAction2({
        id: "export-factory-reviews",
        type: "export",
        label: "\u5BFC\u51FA\u6570\u636E",
        capability: ALIBABA_1688_FACTORY_DETAIL_EXPORT_REVIEWS_CAPABILITY,
        tooltip: "\u5C55\u5F00\u9875\u9762\u66F4\u591A\u8BC4\u4EF7\u540E\uFF0C\u5BFC\u51FA\u5B9E\u9645\u6E32\u67D3\u7684\u8BC4\u4EF7\u3001\u65E5\u671F\u548C\u8BC4\u4EF7\u56FE\u7247",
        payload: commonPayload,
        metadata: actionMetadata2({
          kind: "1688-factory-detail.reviews.csv",
          identity: `${data.memberId}:reviews:expanded`,
          label: "\u4E70\u5BB6\u8BC4\u4EF7",
          runningMessage: "\u6B63\u5728\u5BFC\u51FA\u4E70\u5BB6\u8BC4\u4EF7"
        })
      })
    }));
  }
  const references = [
    { token: "@\u5DE5\u5382\u4FE1\u606F", label: "\u5DE5\u5382\u4FE1\u606F", resourceId: "1688-factory-detail:profile" }
  ];
  if (data.images.length) references.push({ token: "@\u5DE5\u5382\u56FE\u96C6", label: "\u5DE5\u5382\u56FE\u96C6", resourceId: "1688-factory-detail:images" });
  if (data.videos.length) references.push({ token: "@\u5DE5\u5382\u89C6\u9891", label: "\u5DE5\u5382\u89C6\u9891", resourceId: "1688-factory-detail:videos" });
  if (data.reviews.length) references.push({ token: "@\u4E70\u5BB6\u8BC4\u4EF7", label: "\u4E70\u5BB6\u8BC4\u4EF7", resourceId: "1688-factory-detail:reviews" });
  const info = {
    shop: {
      name: data.companyName,
      meta: [
        { id: "platform", label: "\u5E73\u53F0", value: "1688" },
        { id: "member-id", label: "\u4F01\u4E1AID", value: data.memberId, copyable: true },
        data.address ? { id: "address", label: "\u5730\u5740", value: data.address } : null
      ].filter((item) => Boolean(item))
    }
  };
  const suggestions = [{
    id: "1688-factory-detail-strengths",
    label: "\u5206\u6790\u5DE5\u5382\u5B9E\u529B",
    prompt: "\u7ED3\u5408\u5DE5\u5382\u89C4\u6A21\u3001\u5C65\u7EA6\u3001\u751F\u4EA7\u80FD\u529B\u548C\u8D44\u8D28\u4FE1\u606F\u5206\u6790\u8FD9\u5BB6\u5DE5\u5382\u7684\u4F18\u52BF\u4E0E\u98CE\u9669 @\u5DE5\u5382\u4FE1\u606F",
    requiredResources: [{ resourceId: "1688-factory-detail:profile" }]
  }];
  if (data.reviews.length) suggestions.push({
    id: "1688-factory-detail-reviews",
    label: "\u5206\u6790\u4E70\u5BB6\u8BC4\u4EF7",
    prompt: "\u5F52\u7EB3\u5F53\u524D\u9875\u9762\u4E70\u5BB6\u8BC4\u4EF7\u4E2D\u7684\u4F18\u70B9\u3001\u95EE\u9898\u548C\u91C7\u8D2D\u98CE\u9669 @\u4E70\u5BB6\u8BC4\u4EF7",
    requiredResources: [{ resourceId: "1688-factory-detail:reviews" }]
  });
  const viewModel = {
    schemaVersion: 1,
    site: "1688",
    platform: "1688",
    module: "alibaba1688.factory-detail",
    pageType: "shop",
    identity: {
      key: entityKey,
      stableKey: entityKey,
      displayKey: data.memberId,
      sourceUrl: input.url,
      sourceTitle: input.title,
      entityType: "shop",
      entityId: data.memberId
    },
    scope: {
      entityKey,
      datasetKey: entityKey,
      pageKey: entityKey,
      cacheKey: entityKey
    },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "ignore",
      urlChange: "refresh",
      contentChange: "refresh"
    },
    interaction: { composerEnabled: true },
    resources,
    card: {
      title: "\u5DE5\u5382\u4FE1\u606F",
      info,
      sections: [{
        kind: "resources",
        id: "1688-factory-detail-resources",
        title: "\u8D44\u6E90/\u6570\u636E",
        resourceIds: resources.map((item) => item.id)
      }]
    },
    suggestions,
    references,
    message: greeting(data)
  };
  return { data, viewModel };
}

// packages/tx/1688/factory-detail/index.ts
var alibaba1688FactoryDetailPage = {
  id: "builtin:1688-factory-detail",
  match: matchAlibaba1688FactoryDetail,
  actions: {
    [ALIBABA_1688_FACTORY_DETAIL_EXPORT_PROFILE_CAPABILITY]: runAlibaba1688FactoryDetailAction,
    [ALIBABA_1688_FACTORY_DETAIL_DOWNLOAD_IMAGES_CAPABILITY]: runAlibaba1688FactoryDetailAction,
    [ALIBABA_1688_FACTORY_DETAIL_DOWNLOAD_VIDEOS_CAPABILITY]: runAlibaba1688FactoryDetailAction,
    [ALIBABA_1688_FACTORY_DETAIL_EXPORT_REVIEWS_CAPABILITY]: runAlibaba1688FactoryDetailAction
  },
  async extract(context) {
    let data = normalizeAlibaba1688FactoryDetailSummary(
      await context.eval(ALIBABA_1688_FACTORY_DETAIL_PROBE_JS).catch(() => null),
      { url: context.url, title: context.title }
    );
    if (!data) {
      await context.sleep(500);
      const stillCurrent = await context.eval("location.href").catch(() => "");
      if (stillCurrent !== context.url) return null;
      data = normalizeAlibaba1688FactoryDetailSummary(
        await context.eval(ALIBABA_1688_FACTORY_DETAIL_PROBE_JS).catch(() => null),
        { url: context.url, title: context.title }
      );
    }
    return data ? buildAlibaba1688FactoryDetailResult({ data, url: context.url, title: context.title }) : null;
  }
};

// packages/tx/1688/factory-products/actions.ts
var ALIBABA_1688_FACTORY_PRODUCTS_EXPORT_CAPABILITY = "1688.factoryProducts.exportProducts";
var ALIBABA_1688_FACTORY_PRODUCTS_CANCEL_CAPABILITY = "1688.factoryProducts.cancelExportProducts";

// packages/tx/1688/factory-products/action-handler.ts
var import_plugins10 = require("@dabi/plugins");

// packages/tx/1688/factory-products/normalize.ts
function record7(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function text6(value, max = 8e3) {
  return value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
}
function url2(value) {
  const raw = text6(value, 8e3);
  if (!raw) return "";
  try {
    const parsed = new URL(raw.startsWith("//") ? `https:${raw}` : raw);
    return /^https?:$/u.test(parsed.protocol) ? parsed.href : "";
  } catch {
    return "";
  }
}
function products(value) {
  if (!Array.isArray(value)) return [];
  const seen = /* @__PURE__ */ new Set();
  return value.flatMap((entry) => {
    const item = record7(entry);
    const offerId = text6(item?.offerId, 64);
    const detailUrl = url2(item?.detailUrl);
    const title = text6(item?.title, 2e3);
    if (!offerId || !detailUrl || !title || seen.has(offerId)) return [];
    seen.add(offerId);
    return [{
      offerId,
      detailUrl,
      title,
      mainImage: url2(item?.mainImage) || void 0,
      priceText: text6(item?.priceText, 300) || void 0,
      salesText: text6(item?.salesText, 300) || void 0,
      minimumOrderText: text6(item?.minimumOrderText, 300) || void 0,
      tagText: text6(item?.tagText, 500) || void 0
    }];
  }).slice(0, 2e3);
}
function normalizeAlibaba1688FactoryProductsSummary(value, fallback) {
  const raw = record7(value);
  if (!raw) return null;
  const pageUrl = url2(raw.pageUrl) || url2(fallback.url);
  const factoryId = text6(raw.factoryId, 200);
  const factoryName = text6(raw.factoryName, 1e3) || text6(fallback.title, 1e3).replace(/[-_—|].*$/u, "");
  if (!pageUrl || !factoryId || !factoryName) return null;
  const total = Number(raw.totalProducts);
  return {
    factoryId,
    memberId: text6(raw.memberId, 300) || void 0,
    factoryName,
    pageUrl,
    activeCategory: text6(raw.activeCategory, 300) || void 0,
    activeCategoryId: text6(raw.activeCategoryId, 300) || void 0,
    totalProducts: Number.isFinite(total) && total >= 0 ? Math.floor(total) : void 0,
    visibleProducts: products(raw.visibleProducts)
  };
}

// packages/tx/1688/factory-products/probe.ts
var ALIBABA_1688_FACTORY_PRODUCTS_PROBE_JS = String.raw`(function () {
  try {
    var clean = function (value) {
      return value == null ? '' : String(value).replace(/\s+/g, ' ').trim();
    };
    ${buildAlibaba1688SecurityGuardSource({
  normalContentSelector: 'a[href*="detail.1688.com/offer/"]'
})}
    var pathMatch = location.pathname.match(/^\/factory\/([a-z0-9]+)\.html$/i);
    if (!pathMatch) return null;
    var bodyText = clean(document.body && (document.body.innerText || document.body.textContent));
    if (!bodyText || alibaba1688SecurityBlocked()) return null;
    var memberId = new URL(location.href).searchParams.get('memberId') || '';
    var factoryName = '';
    Array.from(document.querySelectorAll('h1,h2,h3,div,span')).slice(0, 1200).some(function (node) {
      var value = clean(node.innerText || node.textContent);
      if (!/(?:有限公司|有限责任公司|公司|工厂|厂|商行|经营部)$/i.test(value) || value.length > 100) return false;
      factoryName = value;
      return true;
    });
    if (!factoryName) {
      var companyMatch = bodyText.match(/(?:^|\s)([\u4e00-\u9fa5A-Za-z0-9（）()·]{2,80}(?:股份有限公司|有限责任公司|有限公司|工厂|商行|经营部))(?:\s|$)/);
      factoryName = companyMatch ? clean(companyMatch[1]) : '';
    }
    factoryName = factoryName || clean(document.title).replace(/[-_—|].*$/i, '');
    if (!factoryName) return null;
    var category = Array.from(document.querySelectorAll('[class*="active"], [class*="Active"], [aria-current="true"]'))
      .map(function (node) { return clean(node.innerText || node.textContent); })
      .find(function (value) {
        return value && value.length <= 100
          && !/^(?:综合|销量|价格|综合排序|销量排序|价格升序|价格降序)$/.test(value);
      }) || '全部';
    return {
      factoryId: pathMatch[1],
      memberId: clean(memberId),
      factoryName: factoryName,
      pageUrl: location.href,
      activeCategory: category,
      visibleProducts: []
    };
  } catch (_) { return null; }
})()`;

// packages/tx/1688/factory-products/browse.ts
var import_plugins9 = require("@dabi/plugins");
var SIDEBAR_SERVICE = "recommendItemTabV3Service";
var PRODUCTS_SERVICE = "recommendRollingItemV3Service";
var PAGE_SIZE = 20;
var MAX_PAGES = 100;
var MAX_PRODUCTS = 2e3;
var MIN_REQUEST_DELAY = 5e3;
var MAX_REQUEST_DELAY = 1e4;
var API_TIMEOUT = 45e3;
function record8(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function text7(value, max = 8e3) {
  return value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
}
function positiveInteger4(value) {
  const number4 = Math.floor(Number(value));
  return Number.isFinite(number4) && number4 > 0 ? number4 : void 0;
}
function nonNegativeInteger4(value) {
  const number4 = Math.floor(Number(value));
  return Number.isFinite(number4) && number4 >= 0 ? number4 : void 0;
}
function httpUrl2(value) {
  const source = text7(value, 16384);
  if (!source) return "";
  try {
    const url4 = new URL(source.startsWith("//") ? `https:${source}` : source);
    return /^https?:$/u.test(url4.protocol) ? url4.href : "";
  } catch {
    return "";
  }
}
function apiFailure(response) {
  const ret = Array.isArray(response?.ret) ? response.ret.map((value) => text7(value, 300)).filter(Boolean).join("\uFF1B") : text7(response?.ret, 300);
  return ret && !/^SUCCESS(?:::|$)/iu.test(ret) ? ret : "";
}
function buildAlibaba1688FactoryProductsPreparationSource(input) {
  const safeInput = {
    factoryId: text7(input.factoryId, 300),
    memberId: text7(input.memberId, 500),
    category: text7(input.category, 300) || "\u5168\u90E8",
    categoryId: text7(input.categoryId, 300),
    totalProducts: nonNegativeInteger4(input.totalProducts),
    requestTemplate: input.requestTemplate
  };
  return String.raw`(async () => {
    const input = ${JSON.stringify(safeInput)};
    const SIDEBAR_SERVICE = ${JSON.stringify(SIDEBAR_SERVICE)};
    const PRODUCTS_SERVICE = ${JSON.stringify(PRODUCTS_SERVICE)};
    const clean = (value) => value == null ? '' : String(value).replace(/\s+/g, ' ').trim();
    const fail = (code, message) => {
      const error = new Error(message);
      error.code = code;
      throw error;
    };
    ${buildAlibaba1688SecurityGuardSource({
    normalContentSelector: 'a[href*="detail.1688.com/offer/"]'
  })}
    const clone = (value) => JSON.parse(JSON.stringify(value));
    const object = (value) => value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    const parseParams = (data) => {
      try {
        return object(typeof data.params === 'string' ? JSON.parse(data.params) : data.params);
      } catch (_) {
        return null;
      }
    };
    const parseTemplate = (candidate) => {
      try {
        if (candidate && typeof candidate === 'object' && object(candidate.data)) {
          return { api: clean(candidate.api), v: clean(candidate.v) || '2.0', data: clone(candidate.data) };
        }
        const url = new URL(clean(candidate));
        const data = object(JSON.parse(url.searchParams.get('data') || 'null'));
        const api = clean(url.searchParams.get('api'));
        return data && api ? { api, v: clean(url.searchParams.get('v')) || '2.0', data } : null;
      } catch (_) {
        return null;
      }
    };
    const pathFactoryId = (location.pathname.match(/^\/factory\/([a-z0-9]+)\.html$/i) || [])[1] || '';
    const liveMemberId = new URL(location.href).searchParams.get('memberId') || '';
    if (pathFactoryId !== input.factoryId
      || (input.memberId && liveMemberId && liveMemberId !== input.memberId)) {
      fail('ALIBABA_1688_FACTORY_PRODUCTS_SCOPE_CHANGED', '页面内容发生了变化，请保持当前工厂和分类不变后重试');
    }
    if (alibaba1688SecurityBlocked()) {
      fail('ALIBABA_1688_SECURITY_VERIFICATION_REQUIRED', '1688 要求安全验证，请在当前页面处理后重试');
    }
    const supplied = parseTemplate(input.requestTemplate);
    const templates = performance.getEntriesByType('resource')
      .map((entry) => parseTemplate(entry && entry.name))
      .filter(Boolean);
    if (supplied) templates.push(supplied);
    const productTemplates = templates.filter((template) => (
      clean(template.data.serviceName) === PRODUCTS_SERVICE
      && clean(parseParams(template.data)?.facMemberId) === (input.memberId || liveMemberId)
    ));
    const baseTemplate = productTemplates[productTemplates.length - 1];
    if (!baseTemplate) {
      fail('ALIBABA_1688_FACTORY_PRODUCTS_RUNTIME_MISSING', '商品数据还没有准备好，请刷新页面后重试');
    }
    const runtime = window.lib && window.lib.mtop;
    const request = runtime && runtime.request;
    if (typeof request !== 'function') {
      fail('ALIBABA_1688_FACTORY_PRODUCTS_RUNTIME_MISSING', '商品数据还没有准备好，请刷新页面后重试');
    }
    const callGateway = async (template, serviceName, params) => {
      const data = clone(template.data);
      data.serviceName = serviceName;
      data.params = JSON.stringify(params);
      const response = await request.call(runtime, {
        api: template.api,
        v: template.v || '2.0',
        data,
        type: 'get',
        dataType: 'jsonp',
        timeout: 20000
      });
      const ret = Array.isArray(response && response.ret) ? response.ret.join(';') : clean(response && response.ret);
      if (ret && !/^SUCCESS(?:::|$)/i.test(ret)) {
        fail('ALIBABA_1688_FACTORY_PRODUCTS_SERVICE_FAILED', '读取商品失败，请稍后重试');
      }
      return response;
    };
    const normalizeCategories = (value) => Array.isArray(value) ? value.map((entry) => {
      const raw = object(entry) || {};
      const count = Number(raw.count);
      return {
        id: clean(raw.id),
        name: clean(raw.name),
        count: Number.isFinite(count) && count >= 0 ? Math.floor(count) : undefined,
        children: normalizeCategories(raw.value)
      };
    }).filter((entry) => entry.id && entry.name) : [];
    const flatten = (items) => items.flatMap((item) => [item].concat(flatten(item.children)));
    const categoryCount = (item) => {
      if (item.count !== undefined) return item.count;
      const counts = item.children.map(categoryCount);
      return counts.length && counts.every((count) => count !== undefined)
        ? counts.reduce((sum, count) => sum + count, 0)
        : undefined;
    };
    let categoryId = clean(input.categoryId);
    let totalProducts = Number.isFinite(Number(input.totalProducts))
      ? Math.max(0, Math.floor(Number(input.totalProducts))) : undefined;
    if (!categoryId || totalProducts === undefined) {
      const sidebarResponse = await callGateway(baseTemplate, SIDEBAR_SERVICE, {
        facMemberId: input.memberId || liveMemberId,
        isPC: 'Y'
      });
      const sidebarData = object(sidebarResponse && sidebarResponse.data);
      const allCategories = flatten(normalizeCategories(sidebarData && sidebarData.result));
      const selected = allCategories.find((item) => item.id === categoryId)
        || allCategories.find((item) => item.name === input.category);
      if (!selected) {
        fail('ALIBABA_1688_FACTORY_PRODUCTS_CATEGORY_MISSING', '没有识别到当前分类，请重新选择该分类后重试');
      }
      categoryId = selected.id;
      totalProducts = categoryCount(selected);
    }
    const matchingTemplates = productTemplates.filter((template) => {
      const params = parseParams(template.data);
      const extend = object(params && params.extendParam);
      return clean(extend && extend.tabIds) === categoryId;
    });
    const productTemplate = matchingTemplates[matchingTemplates.length - 1];
    if (!productTemplate) {
      fail('ALIBABA_1688_FACTORY_PRODUCTS_TEMPLATE_MISMATCH', '当前分类还没有加载完成，请重新选择该分类后重试');
    }
    const params = parseParams(productTemplate.data);
    const extend = object(params && params.extendParam) || {};
    const pageSize = Math.max(1, Math.min(100, Math.floor(Number(extend.pageSize)) || ${PAGE_SIZE}));
    return {
      factoryId: input.factoryId,
      memberId: input.memberId || liveMemberId,
      category: input.category,
      categoryId,
      totalProducts,
      pageSize,
      requestTemplate: {
        api: productTemplate.api,
        v: productTemplate.v,
        data: productTemplate.data,
        facMemberId: input.memberId || liveMemberId,
        categoryId
      }
    };
  })()`;
}
function normalizeAlibaba1688FactoryProductsPreparation(value) {
  const raw = record8(value);
  const template = record8(raw?.requestTemplate);
  const data = record8(template?.data);
  const factoryId = text7(raw?.factoryId, 300);
  const memberId = text7(raw?.memberId, 500);
  const category = text7(raw?.category, 300) || "\u5168\u90E8";
  const categoryId = text7(raw?.categoryId, 300);
  const pageSize = positiveInteger4(raw?.pageSize) ?? PAGE_SIZE;
  const api = text7(template?.api, 300);
  const facMemberId = text7(template?.facMemberId, 500);
  if (!factoryId || !memberId || !categoryId || !api || !data || facMemberId !== memberId) {
    throw new Error("\u5546\u54C1\u6570\u636E\u8FD8\u6CA1\u6709\u51C6\u5907\u597D\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5");
  }
  return {
    factoryId,
    memberId,
    category,
    categoryId,
    totalProducts: nonNegativeInteger4(raw?.totalProducts),
    pageSize,
    requestTemplate: {
      api,
      v: text7(template?.v, 40) || "2.0",
      data,
      facMemberId,
      categoryId
    }
  };
}
function buildAlibaba1688FactoryProductsPageSource(input) {
  const safeInput = {
    factoryId: input.preparation.factoryId,
    memberId: input.preparation.memberId,
    categoryId: input.preparation.categoryId,
    pageSize: input.preparation.pageSize,
    page: positiveInteger4(input.page) ?? 1,
    requestTemplate: input.preparation.requestTemplate
  };
  return String.raw`(async () => {
    const input = ${JSON.stringify(safeInput)};
    const clean = (value) => value == null ? '' : String(value).trim();
    const fail = (code, message) => {
      const error = new Error(message);
      error.code = code;
      throw error;
    };
    ${buildAlibaba1688SecurityGuardSource({
    normalContentSelector: 'a[href*="detail.1688.com/offer/"]'
  })}
    const pathFactoryId = (location.pathname.match(/^\/factory\/([a-z0-9]+)\.html$/i) || [])[1] || '';
    const liveMemberId = new URL(location.href).searchParams.get('memberId') || '';
    if (pathFactoryId !== input.factoryId
      || (input.memberId && liveMemberId && liveMemberId !== input.memberId)) {
      fail('ALIBABA_1688_FACTORY_PRODUCTS_SCOPE_CHANGED', '页面内容发生了变化，请保持当前工厂和分类不变后重试');
    }
    if (alibaba1688SecurityBlocked()) {
      fail('ALIBABA_1688_SECURITY_VERIFICATION_REQUIRED', '1688 要求安全验证，请在当前页面处理后重试');
    }
    const runtime = window.lib && window.lib.mtop;
    const request = runtime && runtime.request;
    if (typeof request !== 'function') {
      fail('ALIBABA_1688_FACTORY_PRODUCTS_RUNTIME_MISSING', '商品数据还没有准备好，请刷新页面后重试');
    }
    const data = JSON.parse(JSON.stringify(input.requestTemplate.data));
    let params;
    try {
      params = typeof data.params === 'string' ? JSON.parse(data.params) : data.params;
    } catch (_) {
      fail('ALIBABA_1688_FACTORY_PRODUCTS_TEMPLATE_INVALID', '商品数据读取失败，请刷新页面后重试');
    }
    const extend = params && params.extendParam && typeof params.extendParam === 'object'
      ? params.extendParam : {};
    params.facMemberId = input.memberId;
    params.extendParam = Object.assign({}, extend, {
      tabIds: input.categoryId,
      pageNo: input.page,
      pageSize: input.pageSize,
      isPC: 'Y'
    });
    data.serviceName = ${JSON.stringify(PRODUCTS_SERVICE)};
    data.params = JSON.stringify(params);
    const response = await request.call(runtime, {
      api: input.requestTemplate.api,
      v: input.requestTemplate.v || '2.0',
      data,
      type: 'get',
      dataType: 'jsonp',
      timeout: 20000
    });
    if (alibaba1688SecurityBlocked()) {
      fail('ALIBABA_1688_SECURITY_VERIFICATION_REQUIRED', '1688 要求安全验证，请在当前页面处理后重试');
    }
    return { page: input.page, pageSize: input.pageSize, categoryId: input.categoryId, response };
  })()`;
}
function normalizeAlibaba1688FactoryProductsApiPage(value, expected) {
  const raw = record8(value);
  const response = record8(raw?.response);
  const failure = apiFailure(response);
  if (failure) throw new Error(`\u7B2C ${expected.page} \u9875\u5546\u54C1\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5`);
  const data = record8(response?.data);
  const result = record8(data?.result);
  if (!result) throw new Error(`\u7B2C ${expected.page} \u9875\u5546\u54C1\u6570\u636E\u4E0D\u5B8C\u6574\uFF0C\u8BF7\u91CD\u8BD5`);
  const echoed = record8(data?.__params__);
  const echoedCategory = text7(echoed?.tabIds, 300);
  const echoedPage = positiveInteger4(echoed?.pageNo);
  if (echoedCategory && echoedCategory !== expected.categoryId || echoedPage && echoedPage !== expected.page) {
    throw new Error("\u9875\u9762\u5206\u7C7B\u6216\u9875\u7801\u53D1\u751F\u4E86\u53D8\u5316\uFF0C\u8BF7\u91CD\u8BD5");
  }
  const items = Array.isArray(result?.items) ? result.items : [];
  const products3 = [];
  const seenOfferIds = /* @__PURE__ */ new Set();
  let pageItemCount;
  for (const entry of items) {
    const item = record8(entry);
    if (!item || text7(item.type, 100) === "sectionTag") continue;
    const offerId = text7(item.offerId ?? item.itemId, 64).match(/^\d+$/u)?.[0] ?? "";
    if (!offerId) continue;
    if (seenOfferIds.has(offerId)) {
      throw new Error(`\u7B2C ${expected.page} \u9875\u51FA\u73B0\u91CD\u590D\u5546\u54C1\uFF0C\u5DF2\u505C\u6B62\u5BFC\u51FA\uFF0C\u8BF7\u91CD\u8BD5`);
    }
    seenOfferIds.add(offerId);
    const tabId = text7(item.tabId, 300);
    if (tabId !== expected.categoryId) {
      throw new Error("\u8BFB\u53D6\u5230\u5176\u4ED6\u5206\u7C7B\u7684\u5546\u54C1\uFF0C\u5DF2\u505C\u6B62\u5BFC\u51FA\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u5F53\u524D\u5206\u7C7B\u540E\u91CD\u8BD5");
    }
    const title = text7(item.offerSubject, 2e3);
    if (!title) throw new Error(`\u7B2C ${expected.page} \u9875\u5B58\u5728\u4FE1\u606F\u4E0D\u5B8C\u6574\u7684\u5546\u54C1\uFF0C\u8BF7\u91CD\u8BD5`);
    const count = nonNegativeInteger4(item.offerCount);
    if (count !== void 0) {
      if (pageItemCount !== void 0 && pageItemCount !== count) {
        throw new Error(`\u7B2C ${expected.page} \u9875\u5546\u54C1\u6570\u91CF\u5F02\u5E38\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5`);
      }
      pageItemCount = count;
    }
    const saleCount = record8(item.saleCount);
    const sold = nonNegativeInteger4(saleCount?.count);
    const unit = text7(saleCount?.unit, 40) || "\u4EF6";
    const minimum = positiveInteger4(item.minSaleNum);
    const hotSaleList = Array.isArray(item.hotSaleList) ? item.hotSaleList : [];
    const cpvList = Array.isArray(item.cpvList) ? item.cpvList : [];
    const tagText = Array.from(new Set([...hotSaleList, ...cpvList].map((value2) => text7(value2, 100)).filter(Boolean))).slice(0, 12).join("\uFF1B");
    const detailUrl = httpUrl2(item.pcItemUrl) || `https://detail.1688.com/offer/${offerId}.html`;
    products3.push({
      offerId,
      title,
      detailUrl,
      mainImage: httpUrl2(item.imgUrl) || void 0,
      priceText: text7(item.offerMinPrice, 300) || void 0,
      salesText: sold && sold > 0 ? `\u9500${sold}${unit}` : void 0,
      minimumOrderText: minimum ? `${minimum}${unit}\u8D77\u8BA2` : void 0,
      tagText: tagText || void 0
    });
  }
  return {
    page: positiveInteger4(raw?.page) ?? expected.page,
    pageSize: positiveInteger4(raw?.pageSize) ?? expected.pageSize,
    categoryId: expected.categoryId,
    nextPageNo: positiveInteger4(result?.nextPageNo),
    nextIndex: nonNegativeInteger4(result?.nextIndex),
    pageItemCount,
    products: products3
  };
}
function requestDelayMs(random = Math.random) {
  const unit = Number(random());
  const normalized = Number.isFinite(unit) ? Math.max(0, Math.min(1, unit)) : 0;
  return Math.min(
    MAX_REQUEST_DELAY,
    MIN_REQUEST_DELAY + Math.floor(normalized * (MAX_REQUEST_DELAY - MIN_REQUEST_DELAY + 1))
  );
}
function cancelledError() {
  return Object.assign(new Error("\u52A8\u4F5C\u5DF2\u53D6\u6D88"), { errorCode: "ACTION_CANCELLED" });
}
async function defaultWait(milliseconds, signal) {
  if (signal?.aborted) throw cancelledError();
  await new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, milliseconds);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(cancelledError());
    }, { once: true });
  });
}
async function defaultEvaluate(source) {
  return (0, import_plugins9.evalPage)(source, { timeoutMs: API_TIMEOUT });
}
async function browseAlibaba1688FactoryProducts(initial, onProgress, signal, requestTemplate, cachedPages = [], options = {}) {
  const evaluate = options.evaluate ?? defaultEvaluate;
  const wait = options.wait ?? defaultWait;
  if (signal?.aborted) throw cancelledError();
  const preparation = normalizeAlibaba1688FactoryProductsPreparation(await evaluate(
    buildAlibaba1688FactoryProductsPreparationSource({
      factoryId: initial.factoryId,
      memberId: initial.memberId,
      category: initial.activeCategory,
      categoryId: initial.activeCategoryId,
      totalProducts: initial.totalProducts,
      requestTemplate
    })
  ));
  const targetTotal = preparation.totalProducts;
  if (targetTotal !== void 0 && targetTotal > MAX_PRODUCTS) {
    throw new Error(`\u5F53\u524D\u5206\u7C7B\u5171\u6709 ${targetTotal} \u4E2A\u5546\u54C1\uFF0C\u8D85\u8FC7\u5355\u6B21\u5B89\u5168\u5BFC\u51FA\u4E0A\u9650 ${MAX_PRODUCTS}`);
  }
  const totalPages = targetTotal === void 0 ? MAX_PAGES : Math.max(1, Math.ceil(targetTotal / preparation.pageSize));
  const products3 = /* @__PURE__ */ new Map();
  const reusablePages = new Map(cachedPages.filter((page) => page.categoryId === preparation.categoryId && page.pageSize === preparation.pageSize).map((page) => [page.page, page]));
  let complete = false;
  let requestedPages = 0;
  let requestCount = 0;
  for (let page = 1; page <= totalPages; page += 1) {
    if (signal?.aborted) throw cancelledError();
    const expectedPageProducts = targetTotal === void 0 ? preparation.pageSize : Math.max(0, Math.min(
      preparation.pageSize,
      targetTotal - (page - 1) * preparation.pageSize
    ));
    const cached = reusablePages.get(page);
    const canReuse = Boolean(cached && cached.products.length === expectedPageProducts && (cached.pageItemCount === void 0 || cached.pageItemCount === cached.products.length));
    let result;
    if (canReuse && cached) {
      result = cached;
      onProgress?.({ stage: "cached", page, totalPages, itemCount: products3.size });
    } else {
      if (requestCount > 0) await wait(requestDelayMs(options.random), signal);
      onProgress?.({ stage: "requesting", page, totalPages, itemCount: products3.size });
      result = normalizeAlibaba1688FactoryProductsApiPage(await evaluate(
        buildAlibaba1688FactoryProductsPageSource({ preparation, page })
      ), {
        page,
        pageSize: preparation.pageSize,
        categoryId: preparation.categoryId
      });
      requestCount += 1;
    }
    if (signal?.aborted) throw cancelledError();
    if (result.page !== page) throw new Error("\u5546\u54C1\u9875\u7801\u53D1\u751F\u4E86\u53D8\u5316\uFF0C\u8BF7\u91CD\u8BD5");
    if (result.pageItemCount !== void 0 && result.pageItemCount !== result.products.length) {
      throw new Error(`\u7B2C ${page} \u9875\u5546\u54C1\u6570\u91CF\u5F02\u5E38\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5`);
    }
    for (const product of result.products) products3.set(product.offerId, product);
    requestedPages = page;
    if (targetTotal !== void 0 && products3.size > targetTotal) {
      throw new Error(`\u5F53\u524D\u5206\u7C7B\u663E\u793A ${targetTotal} \u4E2A\u5546\u54C1\uFF0C\u4F46\u5B9E\u9645\u8BFB\u53D6\u5230\u66F4\u591A\u5546\u54C1\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5`);
    }
    onProgress?.({ stage: "completed", page, totalPages, itemCount: products3.size });
    if (targetTotal !== void 0 && products3.size === targetTotal) {
      complete = true;
      break;
    }
    const rolledToNextCategory = result.nextIndex !== void 0 && result.nextIndex > 0 && result.nextPageNo === 1;
    if (result.products.length < preparation.pageSize || rolledToNextCategory) {
      complete = targetTotal === void 0;
      break;
    }
  }
  if (targetTotal !== void 0 && products3.size !== targetTotal) {
    throw new Error(`\u5F53\u524D\u5206\u7C7B\u671F\u671B ${targetTotal} \u4E2A\u5546\u54C1\uFF0C\u5B9E\u9645\u53EA\u8BFB\u53D6\u5230 ${products3.size} \u4E2A\uFF0C\u5DF2\u505C\u6B62\u5BFC\u51FA`);
  }
  return {
    factoryId: initial.factoryId,
    memberId: preparation.memberId,
    factoryName: initial.factoryName,
    pageUrl: initial.pageUrl,
    activeCategory: preparation.category,
    activeCategoryId: preparation.categoryId,
    totalProducts: targetTotal,
    visibleProducts: Array.from(products3.values()),
    complete,
    requestedPages,
    requestCount
  };
}

// packages/tx/1688/factory-products/passive-observation.ts
var import_node_buffer2 = require("node:buffer");

// packages/tx/1688/factory-products/viewmodel.ts
function actionMetadata3(input) {
  return {
    cacheResourceKind: "1688-factory-products.xlsx",
    cacheSourceIdentity: input.identity,
    cacheLabel: input.label,
    readyTooltip: "\u5BFC\u51FA\u5F53\u524D\u5206\u7C7B\u7684\u5168\u90E8\u5546\u54C1",
    runningLabel: "\u5BFC\u51FA\u4E2D",
    runningMessage: "\u6B63\u5728\u6574\u7406\u5F53\u524D\u5206\u7C7B\u7684\u5546\u54C1",
    doneLabel: "\u9884\u89C8",
    doneTooltip: "Excel \u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8",
    errorLabel: "\u91CD\u8BD5",
    errorTooltip: "\u91CD\u65B0\u5BFC\u51FA\u5F53\u524D\u5206\u7C7B\u7684\u5546\u54C1",
    initialProgress: 8,
    blockInteraction: false,
    cancelCapability: ALIBABA_1688_FACTORY_PRODUCTS_CANCEL_CAPABILITY,
    cancelActionId: "cancel-factory-products-export",
    silentCancelErrorCodes: "ACTION_CANCELLED",
    silentCancelMessages: "\u52A8\u4F5C\u5DF2\u53D6\u6D88"
  };
}
function buildAlibaba1688FactoryProductsResult(input) {
  const data = input.data;
  const category = data.activeCategory || "\u5168\u90E8";
  const categoryId = data.activeCategoryId || category;
  const resourceLabel = `\u5546\u54C1\u4FE1\u606F-${category}`;
  const entityId = data.memberId || data.factoryId;
  const entityKey = `1688:factory-products:${entityId}`;
  const datasetKey2 = JSON.stringify({ categoryId });
  const resourceId = "1688-factory-products:list";
  const resource4 = {
    id: resourceId,
    title: resourceLabel,
    type: "data-table",
    referenceToken: "@\u5DE5\u5382\u5546\u54C1",
    previewable: true,
    actions: [{
      id: "export-factory-products",
      type: "export",
      label: resourceLabel,
      capability: ALIBABA_1688_FACTORY_PRODUCTS_EXPORT_CAPABILITY,
      tooltip: "\u5BFC\u51FA\u5F53\u524D\u5206\u7C7B\u7684\u5168\u90E8\u5546\u54C1",
      payload: { ...data },
      defaultState: "ready",
      metadata: actionMetadata3({
        identity: `${entityId}:${categoryId}`,
        label: resourceLabel
      })
    }],
    metadata: { cardActionId: "export-factory-products", doneAction: "preview" }
  };
  const viewModel = {
    schemaVersion: 1,
    site: "1688",
    platform: "1688",
    module: "alibaba1688.factory-products",
    pageType: "shop",
    identity: {
      key: entityKey,
      stableKey: entityKey,
      displayKey: entityId,
      sourceUrl: input.url,
      sourceTitle: input.title,
      entityType: "shop",
      entityId
    },
    scope: {
      entityKey,
      datasetKey: datasetKey2,
      pageKey: "product-list",
      cacheKey: entityKey
    },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "ignore",
      urlChange: "refresh",
      contentChange: "refresh"
    },
    interaction: { composerEnabled: true },
    resources: [resource4],
    card: {
      title: "\u5DE5\u5382\u5546\u54C1",
      info: {
        shop: {
          name: data.factoryName,
          meta: [
            { id: "platform", label: "\u5E73\u53F0", value: "1688" },
            { id: "factory-id", label: "\u5DE5\u5382\u6807\u8BC6", value: entityId, copyable: true },
            { id: "category", label: "\u5F53\u524D\u5206\u7C7B", value: category }
          ]
        }
      },
      sections: [{ kind: "resources", id: "1688-factory-products-resources", title: "\u8D44\u6E90/\u6570\u636E", resourceIds: [resourceId] }]
    },
    suggestions: [{
      id: "1688-factory-products-analysis",
      label: "\u5206\u6790\u5546\u54C1\u7ED3\u6784",
      prompt: "\u5206\u6790\u5F53\u524D\u5DE5\u5382\u5546\u54C1\u7684\u6807\u9898\u3001\u4EF7\u683C\u3001\u9500\u91CF\u3001\u8D77\u8BA2\u91CF\u548C\u5546\u54C1\u6807\u7B7E\u7ED3\u6784 @\u5DE5\u5382\u5546\u54C1",
      requiredResources: [{ resourceId }]
    }],
    references: [{ token: "@\u5DE5\u5382\u5546\u54C1", label: "\u5DE5\u5382\u5546\u54C1", resourceId }],
    message: `\u6B63\u5728\u67E5\u770B 1688 \u5DE5\u5382\u300C**${data.factoryName}**\u300D\u7684\u5546\u54C1\u76EE\u5F55\u3002`
  };
  return { data, viewModel };
}

// packages/tx/1688/factory-products/passive-observation.ts
var SIDEBAR_SERVICE2 = "recommendItemTabV3Service";
var PRODUCTS_SERVICE2 = "recommendRollingItemV3Service";
var CACHE_LIMIT = 40;
var SELECTION_SIGNAL_PREFIX = "DABI_1688_FACTORY_PRODUCTS_SELECTION:";
var SELECTION_OBSERVER_KEY = "__DABI_1688_FACTORY_PRODUCTS_SELECTION_OBSERVER__";
var ALIBABA_1688_FACTORY_PRODUCTS_OBSERVATION = {
  id: "1688-factory-products-gateway",
  mode: "network-response",
  lifecycle: "page",
  request: {
    urlIncludes: [SIDEBAR_SERVICE2, PRODUCTS_SERVICE2]
  },
  captureBody: true
};
var ALIBABA_1688_FACTORY_PRODUCTS_SELECTION_OBSERVATION = {
  id: "1688-factory-products-selection",
  mode: "dom-signal",
  lifecycle: "page",
  signalPrefix: SELECTION_SIGNAL_PREFIX,
  installScript: `(function(){
    try {
      var key = ${JSON.stringify(SELECTION_OBSERVER_KEY)};
      var signal = ${JSON.stringify(SELECTION_SIGNAL_PREFIX)};
      var previous = window[key];
      if (previous && previous.stop) previous.stop();
      var clean = function(value){ return value == null ? '' : String(value).replace(/\\s+/g, ' ').trim(); };
      var listener = function(event){
        var node = event && event.target && event.target.nodeType === 1 ? event.target : null;
        for (var depth = 0; node && depth < 6; depth += 1, node = node.parentElement) {
          var label = clean(node.textContent);
          if (label === '\u7EFC\u5408' || label === '\u9500\u91CF' || label === '\u4EF7\u683C') {
            return;
          }
          if (label && label.length <= 40) {
            console.info(signal + JSON.stringify({ kind: 'category', label: label }));
            return;
          }
        }
      };
      document.addEventListener('click', listener, true);
      window[key] = { stop: function(){ document.removeEventListener('click', listener, true); } };
      return true;
    } catch (_) { return false; }
  })()`,
  stopScript: `(function(){
    try {
      var observer = window[${JSON.stringify(SELECTION_OBSERVER_KEY)}];
      if (observer && observer.stop) observer.stop();
      delete window[${JSON.stringify(SELECTION_OBSERVER_KEY)}];
    } catch (_) {}
    return true;
  })()`
};
var alibaba1688FactoryProductsObservations = [
  ALIBABA_1688_FACTORY_PRODUCTS_OBSERVATION,
  ALIBABA_1688_FACTORY_PRODUCTS_SELECTION_OBSERVATION
];
var observedByTab = /* @__PURE__ */ new Map();
function record9(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function text8(value, max = 8e3) {
  return value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
}
function nonNegativeInteger5(value) {
  const number4 = Math.floor(Number(value));
  return Number.isFinite(number4) && number4 >= 0 ? number4 : void 0;
}
function positiveInteger5(value) {
  const number4 = Math.floor(Number(value));
  return Number.isFinite(number4) && number4 > 0 ? number4 : void 0;
}
function decodeJson(value) {
  if (typeof value !== "string") return value;
  const source = value.trim();
  if (!source) return null;
  try {
    return JSON.parse(source);
  } catch {
    return null;
  }
}
function decodeBody2(bodyText, base64Encoded) {
  const source = base64Encoded ? import_node_buffer2.Buffer.from(bodyText ?? "", "base64").toString("utf8") : bodyText ?? "";
  const trimmed = source.trim();
  const jsonp = /^[^(]+\(([\s\S]*)\)\s*;?$/u.exec(trimmed);
  return decodeJson(trimmed) ?? decodeJson(jsonp?.[1]);
}
function requestData(input) {
  try {
    const url4 = new URL(input.requestUrl);
    const queryData = url4.searchParams.get("data");
    const postData = input.postData ? new URLSearchParams(input.postData).get("data") : null;
    return record9(decodeJson(queryData || postData));
  } catch {
    return null;
  }
}
function extractAlibaba1688FactoryProductsGatewayRequest(input) {
  let url4;
  try {
    url4 = new URL(input.requestUrl);
  } catch {
    return null;
  }
  const api = text8(url4.searchParams.get("api"), 300);
  if (api.toLowerCase() !== "mtop.mbox.fc.common.gateway") return null;
  const data = requestData(input);
  const serviceName = text8(data?.serviceName, 300);
  if (serviceName !== SIDEBAR_SERVICE2 && serviceName !== PRODUCTS_SERVICE2) return null;
  const params = record9(decodeJson(data?.params));
  if (!params) return null;
  const extend = record9(params.extendParam);
  const facMemberId = text8(params.facMemberId, 500);
  if (!facMemberId) return null;
  const categoryId = text8(extend?.tabIds, 300);
  return {
    serviceName,
    params,
    template: {
      api,
      v: text8(url4.searchParams.get("v"), 40) || "2.0",
      data: { ...data },
      facMemberId,
      ...categoryId ? { categoryId } : {}
    }
  };
}
function categories(value) {
  if (!Array.isArray(value)) return [];
  const seen = /* @__PURE__ */ new Set();
  return value.flatMap((entry) => {
    const raw = record9(entry);
    const id = text8(raw?.id, 300);
    const name = text8(raw?.name, 300);
    if (!id || !name || seen.has(id)) return [];
    seen.add(id);
    const count = nonNegativeInteger5(raw?.count);
    return [{
      id,
      name,
      ...count === void 0 ? {} : { count },
      children: categories(raw?.value)
    }];
  });
}
function categoryCount(category) {
  if (category.count !== void 0) return category.count;
  const childCounts = category.children.map(categoryCount);
  return childCounts.length > 0 && childCounts.every((count) => count !== void 0) ? childCounts.reduce((sum, count) => sum + (count ?? 0), 0) : void 0;
}
function flattenCategories(items) {
  return items.flatMap((item) => [item, ...flattenCategories(item.children)]);
}
function host(value) {
  try {
    return new URL(value).hostname.toLowerCase();
  } catch {
    return "";
  }
}
function observationKey2(context) {
  return context.tabId == null ? `url:${context.url}` : `tab:${context.tabId}`;
}
function urlMemberId(value) {
  try {
    return [...new URL(value).searchParams.entries()].find(([key]) => key.toLowerCase() === "memberid")?.[1]?.trim() ?? "";
  } catch {
    return "";
  }
}
function urlFactoryId(value) {
  try {
    return new URL(value).pathname.match(/^\/factory\/([a-z0-9]+)\.html$/iu)?.[1] ?? "";
  } catch {
    return "";
  }
}
function templateKey(template) {
  return template.categoryId ?? "";
}
function completeObservedPage(page) {
  if (page.pageItemCount !== void 0) return page.products.length === page.pageItemCount;
  return page.products.length === page.pageSize;
}
function rememberObserved(context, parsed, observedCategories, observedPage) {
  const key = observationKey2(context);
  const currentHost = host(context.url);
  const currentFactoryId = urlFactoryId(context.url);
  const previous = observedByTab.get(key);
  const sameFactory = previous?.host === currentHost && previous.factoryId === currentFactoryId && previous.facMemberId === parsed.template.facMemberId;
  const state = sameFactory ? previous : {
    host: currentHost,
    factoryId: currentFactoryId,
    facMemberId: parsed.template.facMemberId,
    categories: [],
    templates: /* @__PURE__ */ new Map(),
    pages: /* @__PURE__ */ new Map()
  };
  if (observedCategories.length > 0) state.categories = observedCategories;
  if (parsed.serviceName === PRODUCTS_SERVICE2 && parsed.template.categoryId) {
    const key2 = templateKey(parsed.template);
    state.templates.delete(key2);
    state.templates.set(key2, parsed.template);
  }
  if (observedPage) {
    const scope = observedPage.categoryId;
    const pages = observedPage.page === 1 ? /* @__PURE__ */ new Map() : state.pages.get(scope) ?? /* @__PURE__ */ new Map();
    pages.set(observedPage.page, observedPage);
    state.pages.set(scope, pages);
  }
  observedByTab.delete(observationKey2(context));
  observedByTab.set(observationKey2(context), state);
  while (observedByTab.size > CACHE_LIMIT) {
    const oldest = observedByTab.keys().next().value;
    if (oldest == null) break;
    observedByTab.delete(oldest);
  }
  return state;
}
function matchingState(context, data) {
  const state = observedByTab.get(observationKey2(context));
  if (!state || state.host !== host(context.url)) return null;
  if (state.factoryId !== urlFactoryId(context.url)) return null;
  if (data.memberId && state.facMemberId !== data.memberId) return null;
  return state;
}
function extractAlibaba1688FactoryProductsSelectionSignal(message) {
  if (!message.startsWith(SELECTION_SIGNAL_PREFIX)) return null;
  const payload = record9(decodeJson(message.slice(SELECTION_SIGNAL_PREFIX.length)));
  const kind = text8(payload?.kind, 40);
  const label = text8(payload?.label, 40);
  if (kind === "category" && label) return { kind: "category", label };
  return null;
}
function rememberSelectedCategory(context, data, label) {
  const state = matchingState(context, data);
  if (!state) return false;
  const category = flattenCategories(state.categories).find((item) => item.name === label);
  if (!category) return false;
  state.selectedCategoryId = category.id;
  state.selectedCategoryName = category.name;
  return true;
}
function enrichAlibaba1688FactoryProductsApiState(context, data) {
  const state = matchingState(context, data);
  if (!state) return data;
  const allCategories = flattenCategories(state.categories);
  const selectedCategory = state.selectedCategoryId ? allCategories.find((item) => item.id === state.selectedCategoryId) : void 0;
  const category = selectedCategory ?? allCategories.find((item) => item.id === data.activeCategoryId) ?? allCategories.find((item) => item.name === (data.activeCategory || "\u5168\u90E8"));
  if (!category) return data;
  const cachedPages = state.pages.get(category.id);
  const cachedProducts = cachedPages ? [...cachedPages.values()].sort((left, right) => left.page - right.page).flatMap((page) => page.products) : [];
  return {
    ...data,
    activeCategory: category.name,
    activeCategoryId: category.id,
    totalProducts: categoryCount(category) ?? data.totalProducts,
    visibleProducts: cachedProducts.length > 0 ? Array.from(new Map(cachedProducts.map((item) => [item.offerId, item])).values()) : data.visibleProducts
  };
}
function getAlibaba1688FactoryProductsRequestTemplate(context, data) {
  const state = matchingState(context, data);
  if (!state) return void 0;
  const categoryId = data.activeCategoryId ?? flattenCategories(state.categories).find((item) => item.name === (data.activeCategory || "\u5168\u90E8"))?.id;
  const matching = [...state.templates.values()].filter((template) => template.categoryId === categoryId);
  return matching[matching.length - 1];
}
function getAlibaba1688FactoryProductsCachedPages(context, data) {
  const state = matchingState(context, data);
  if (!state) return [];
  const categoryId = data.activeCategoryId ?? flattenCategories(state.categories).find((item) => item.name === (data.activeCategory || "\u5168\u90E8"))?.id;
  if (!categoryId) return [];
  const pages = state.pages.get(categoryId);
  return pages ? [...pages.values()].sort((left, right) => left.page - right.page) : [];
}
async function observeAlibaba1688FactoryProducts(context) {
  if (context.event.mode === "dom-signal") {
    const signal = extractAlibaba1688FactoryProductsSelectionSignal(context.event.message);
    if (!signal) return null;
    const liveUrl2 = await context.eval("location.href").catch(() => context.url);
    const raw2 = await context.eval(ALIBABA_1688_FACTORY_PRODUCTS_PROBE_JS).catch(() => null);
    const normalized2 = normalizeAlibaba1688FactoryProductsSummary(raw2, {
      url: liveUrl2,
      title: context.title
    });
    if (!normalized2) return null;
    const remembered = rememberSelectedCategory(context, normalized2, signal.label);
    if (!remembered) return null;
    const data2 = enrichAlibaba1688FactoryProductsApiState(context, normalized2);
    return buildAlibaba1688FactoryProductsResult({ data: data2, url: liveUrl2, title: context.title });
  }
  if (context.event.mode !== "network-response") return null;
  const parsed = extractAlibaba1688FactoryProductsGatewayRequest({
    requestUrl: context.event.request.url,
    postData: context.event.request.postData
  });
  if (!parsed) return null;
  const liveUrl = await context.eval("location.href").catch(() => context.url);
  const liveMemberId = urlMemberId(liveUrl);
  if (liveMemberId && liveMemberId !== parsed.template.facMemberId) return null;
  const decodedResponse = record9(decodeBody2(context.event.bodyText, context.event.base64Encoded));
  const responseData = record9(decodedResponse?.data);
  const observedCategories = parsed.serviceName === SIDEBAR_SERVICE2 ? categories(responseData?.result) : [];
  let observedPage;
  if (parsed.serviceName === PRODUCTS_SERVICE2 && parsed.template.categoryId && decodedResponse) {
    const extend = record9(parsed.params.extendParam);
    const page = positiveInteger5(extend?.pageNo);
    const pageSize = positiveInteger5(extend?.pageSize);
    if (page && pageSize) {
      try {
        const normalizedPage = normalizeAlibaba1688FactoryProductsApiPage({
          page,
          pageSize,
          response: decodedResponse
        }, {
          page,
          pageSize,
          categoryId: parsed.template.categoryId
        });
        if (completeObservedPage(normalizedPage)) observedPage = normalizedPage;
      } catch {
      }
    }
  }
  rememberObserved(
    { tabId: context.tabId, url: liveUrl },
    parsed,
    observedCategories,
    observedPage
  );
  const raw = await context.eval(ALIBABA_1688_FACTORY_PRODUCTS_PROBE_JS).catch(() => null);
  const normalized = normalizeAlibaba1688FactoryProductsSummary(raw, {
    url: liveUrl,
    title: context.title
  });
  if (!normalized) return null;
  const data = enrichAlibaba1688FactoryProductsApiState(context, normalized);
  return buildAlibaba1688FactoryProductsResult({ data, url: liveUrl, title: context.title });
}

// packages/tx/1688/factory-products/action-handler.ts
var IMAGE_REFERER = "https://sale.1688.com/";
var activeExports = /* @__PURE__ */ new Map();
function activeExport(tabId) {
  if (!tabId) return null;
  return [...activeExports.values()].find((item) => item.tabId === tabId) ?? null;
}
function createActiveExport(tabId) {
  let finish = () => void 0;
  const finished = new Promise((resolve) => {
    finish = resolve;
  });
  return { tabId, controller: new AbortController(), finished, finish };
}
function record10(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function text9(value, max = 8e3) {
  return value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
}
function safeSegment3(value, fallback) {
  const cleaned = value.trim().replace(/[\\/:*?"<>|]/gu, "").replace(/[\s.]+$/gu, "").replace(/^[\s.]+/gu, "").slice(0, 120);
  return cleaned || fallback;
}
function dateStamp3(date = /* @__PURE__ */ new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}
function factoryPath2(data) {
  return ["1688", "\u5DE5\u5382", safeSegment3(data.factoryName, data.memberId || data.factoryId), dateStamp3()].join("/");
}
function outputFiles3(result) {
  return result.saved.map((file) => file.path);
}
function fileIds3(result) {
  return result.saved.map((file) => file.fileId).filter((id) => Boolean(id));
}
function payloadSummary2(context) {
  const payload = record10(context.payload);
  return normalizeAlibaba1688FactoryProductsSummary(payload, {
    url: context.url,
    title: text9(payload?.factoryName, 1e3)
  });
}
async function liveSummary2(context) {
  const payload = payloadSummary2(context);
  const raw = await (0, import_plugins10.evalPage)(ALIBABA_1688_FACTORY_PRODUCTS_PROBE_JS, { timeoutMs: 15e3 }).catch(() => null);
  const live = normalizeAlibaba1688FactoryProductsSummary(raw, {
    url: context.url,
    title: payload?.factoryName
  });
  const sameFactory = live && payload && live.factoryId === payload.factoryId && (!live.memberId || !payload.memberId || live.memberId === payload.memberId);
  const data = sameFactory ? {
    ...live,
    activeCategory: payload.activeCategory,
    activeCategoryId: payload.activeCategoryId,
    totalProducts: payload.totalProducts
  } : live ?? payload;
  return data ? enrichAlibaba1688FactoryProductsApiState(context, data) : null;
}
function sameDataset(left, right) {
  return left.factoryId === right.factoryId && (!left.memberId || !right.memberId || left.memberId === right.memberId) && (left.activeCategoryId && right.activeCategoryId ? left.activeCategoryId === right.activeCategoryId : (left.activeCategory || "\u5168\u90E8") === (right.activeCategory || "\u5168\u90E8"));
}
var runAlibaba1688FactoryProductsAction = async (context) => {
  const runId = `1688-factory-products:${context.capability}:${Date.now()}`;
  if (context.capability === ALIBABA_1688_FACTORY_PRODUCTS_CANCEL_CAPABILITY) {
    const active2 = activeExport(context.tabId);
    if (!active2) {
      return { status: "error", runId, errorCode: "ACTION_NOT_RUNNING", message: "\u5F53\u524D\u5DE5\u5382\u5546\u54C1\u5BFC\u51FA\u5DF2\u7ECF\u7ED3\u675F" };
    }
    active2.controller.abort();
    await active2.finished;
    return { status: "done", runId };
  }
  if (context.capability !== ALIBABA_1688_FACTORY_PRODUCTS_EXPORT_CAPABILITY) {
    return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u7684\u5DE5\u5382\u5546\u54C1\u52A8\u4F5C" };
  }
  const initial = await liveSummary2(context);
  if (!initial) {
    return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u5F53\u524D\u9875\u9762\u672A\u8BFB\u53D6\u5230\u5DE5\u5382\u5546\u54C1\uFF0C\u8BF7\u7B49\u5F85\u5546\u54C1\u5217\u8868\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5" };
  }
  const exportKey = [
    context.tabId ?? "tab",
    initial.memberId || initial.factoryId,
    initial.activeCategoryId || initial.activeCategory || "all"
  ].join(":");
  if (!context.tabId) {
    return { status: "error", runId, errorCode: "NO_TARGET", message: "\u6CA1\u6709\u627E\u5230\u8981\u5BFC\u51FA\u7684\u5DE5\u5382\u5546\u54C1\u9875" };
  }
  if (activeExports.has(exportKey) || activeExport(context.tabId)) {
    return { status: "error", runId, errorCode: "EXPORT_RUNNING", message: "\u8BE5\u5DE5\u5382\u5546\u54C1\u6B63\u5728\u5BFC\u51FA\uFF0C\u8BF7\u7B49\u5F85\u5F53\u524D\u4EFB\u52A1\u5B8C\u6210" };
  }
  const active = createActiveExport(context.tabId);
  activeExports.set(exportKey, active);
  try {
    const requestTemplate = getAlibaba1688FactoryProductsRequestTemplate(context, initial);
    const cachedPages = getAlibaba1688FactoryProductsCachedPages(context, initial);
    (0, import_plugins10.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u6574\u7406\u5F53\u524D\u5206\u7C7B\u7684\u5546\u54C1...", progress: 4 });
    const raw = await browseAlibaba1688FactoryProducts(initial, (progress) => {
      const completedPages = progress.page - (progress.stage === "completed" ? 0 : 1);
      (0, import_plugins10.updateActionStatus)({
        phase: "running",
        message: progress.stage === "cached" ? `\u6B63\u5728\u6574\u7406\u5546\u54C1\uFF0C\u7B2C ${progress.page}/${progress.totalPages} \u9875\uFF08\u5DF2\u627E\u5230 ${progress.itemCount} \u4E2A\uFF09` : progress.stage === "requesting" ? `\u6B63\u5728\u83B7\u53D6\u5546\u54C1\uFF0C\u7B2C ${progress.page}/${progress.totalPages} \u9875\uFF08\u5DF2\u627E\u5230 ${progress.itemCount} \u4E2A\uFF09` : `\u5DF2\u5B8C\u6210\u7B2C ${progress.page}/${progress.totalPages} \u9875\uFF0C\u5171 ${progress.itemCount} \u4E2A\u5546\u54C1`,
        progress: Math.min(92, Math.max(
          6,
          Math.round(completedPages / progress.totalPages * 88)
        ))
      });
    }, active.controller.signal, requestTemplate, cachedPages);
    const data = normalizeAlibaba1688FactoryProductsSummary(raw, {
      url: initial.pageUrl,
      title: initial.factoryName
    });
    if (!data || !sameDataset(initial, data)) {
      return { status: "error", runId, errorCode: "PAGE_CHANGED", message: "\u5DE5\u5382\u9875\u9762\u5DF2\u53D8\u5316\uFF0C\u672A\u5BFC\u51FA\u65E7\u9875\u9762\u5546\u54C1" };
    }
    if (!data.visibleProducts.length) {
      return { status: "error", runId, errorCode: "PRODUCTS_EMPTY", message: "\u672A\u8BFB\u53D6\u5230\u53EF\u5BFC\u51FA\u7684\u5DE5\u5382\u5546\u54C1" };
    }
    const complete = raw.complete === true;
    const targetTotal = data.totalProducts ?? 0;
    (0, import_plugins10.updateActionStatus)({ phase: "running", message: `\u6B63\u5728\u751F\u6210 ${data.visibleProducts.length} \u4E2A\u5546\u54C1\u7684 Excel...`, progress: 96 });
    const allProducts = data.visibleProducts;
    const rows = allProducts.map((item, index) => ({
      sequence: index + 1,
      image: "",
      title: item.title,
      offerId: item.offerId,
      detailUrl: item.detailUrl,
      priceText: item.priceText || "",
      salesText: item.salesText || "",
      minimumOrderText: item.minimumOrderText || "",
      tagText: item.tagText || "",
      factoryName: data.factoryName,
      category: data.activeCategory || "\u5168\u90E8"
    }));
    const saved = await (0, import_plugins10.saveXLSX)({
      path: factoryPath2(data),
      workbooks: [{
        fileName: `${safeSegment3(data.factoryName, "1688\u5DE5\u5382")}${(data.activeCategory || "\u5168\u90E8") === "\u5168\u90E8" ? "" : `_${safeSegment3(data.activeCategory || "", "\u5206\u7C7B")}`}_\u5546\u54C1\u4FE1\u606F.xlsx`,
        sheets: [{
          name: "\u5546\u54C1\u5217\u8868",
          freezeHeader: true,
          showGridLines: true,
          columns: [
            { key: "sequence", header: "\u5E8F\u53F7", format: "integer", width: 9 },
            { key: "image", header: "\u4E3B\u56FE", width: 15 },
            { key: "title", header: "\u5546\u54C1\u6807\u9898", width: 56 },
            { key: "offerId", header: "\u5546\u54C1ID", format: "text", width: 22 },
            { key: "detailUrl", header: "\u5546\u54C1\u94FE\u63A5", format: "text", width: 46 },
            { key: "priceText", header: "\u4EF7\u683C", format: "text", width: 16 },
            { key: "salesText", header: "\u9500\u91CF", format: "text", width: 16 },
            { key: "minimumOrderText", header: "\u8D77\u8BA2\u91CF", format: "text", width: 16 },
            { key: "tagText", header: "\u5546\u54C1\u6807\u7B7E", format: "text", width: 22 },
            { key: "factoryName", header: "\u6240\u5C5E\u5DE5\u5382", width: 28 },
            { key: "category", header: "\u5546\u54C1\u5206\u7C7B", width: 18 }
          ],
          rows,
          rowHeights: Object.fromEntries(rows.map((_row, index) => [index + 2, 76])),
          images: allProducts.flatMap((item, index) => item.mainImage ? [{
            url: item.mainImage,
            referer: IMAGE_REFERER,
            col: 1,
            row: index + 1,
            width: 96,
            height: 96
          }] : [])
        }]
      }],
      resourceCacheMetadata: {
        kind: "1688-factory-products.xlsx",
        factoryId: data.factoryId,
        memberId: data.memberId ?? null,
        factoryName: data.factoryName,
        category: data.activeCategory || "\u5168\u90E8",
        categoryId: data.activeCategoryId ?? null,
        totalProducts: targetTotal || null,
        loadedCount: allProducts.length,
        requestCount: Number(raw.requestCount) || 0,
        complete
      }
    });
    if (!saved.ok || !saved.saved.length) {
      return { status: "error", runId, errorCode: "SAVE_FAILED", message: saved.message || "\u5DE5\u5382\u5546\u54C1 Excel \u4FDD\u5B58\u5931\u8D25" };
    }
    return {
      status: "done",
      runId,
      progress: 0,
      count: allProducts.length,
      outputFiles: outputFiles3(saved),
      fileIds: fileIds3(saved),
      dataDir: saved.dataDir,
      message: complete ? `\u5DF2\u5BFC\u51FA\u5168\u90E8 ${allProducts.length} \u4E2A\u5DE5\u5382\u5546\u54C1` : `\u5DF2\u5BFC\u51FA\u5DF2\u52A0\u8F7D\u7684 ${allProducts.length} \u4E2A\u5DE5\u5382\u5546\u54C1`,
      context: { factoryId: data.factoryId, category: data.activeCategory || "\u5168\u90E8", complete }
    };
  } catch (error) {
    if (active.controller.signal.aborted || error?.errorCode === "ACTION_CANCELLED") {
      return { status: "error", runId, errorCode: "ACTION_CANCELLED", message: "\u52A8\u4F5C\u5DF2\u53D6\u6D88" };
    }
    return {
      status: "error",
      runId,
      errorCode: "FACTORY_PRODUCTS_EXPORT_FAILED",
      message: error instanceof Error ? error.message : "\u5DE5\u5382\u5546\u54C1\u5BFC\u51FA\u5931\u8D25"
    };
  } finally {
    activeExports.delete(exportKey);
    active.finish();
  }
};

// packages/tx/1688/factory-products/match.ts
var import_plugins11 = require("@dabi/plugins");

// packages/tx/1688/factory-products/match.json
var match_default4 = {
  includeHosts: ["sale.1688.com"],
  includePathPatterns: ["^/factory/l[a-z0-9]{5,}\\.html$"],
  priority: 94
};

// packages/tx/1688/factory-products/match.ts
var FACTORY_PRODUCT_PATH = /^\/factory\/(l[a-z0-9]{5,})\.html$/iu;
function factoryProductSlug(value) {
  try {
    const slug = new URL(value).pathname.match(FACTORY_PRODUCT_PATH)?.[1] ?? "";
    return slug;
  } catch {
    return "";
  }
}
function isAlibaba1688FactoryProductsUrl(value) {
  if (!(0, import_plugins11.matchURL)(value, match_default4).matched) return false;
  return Boolean(factoryProductSlug(value));
}
function alibaba1688FactoryProductsIdentityFromUrl(value) {
  try {
    const url4 = new URL(value);
    const slug = factoryProductSlug(value);
    const memberId = [...url4.searchParams.entries()].find(([key]) => key.toLowerCase() === "memberid")?.[1]?.trim() ?? "";
    return memberId || slug;
  } catch {
    return "";
  }
}
function matchAlibaba1688FactoryProducts(context) {
  return isAlibaba1688FactoryProductsUrl(context.url);
}

// packages/tx/1688/factory-products/index.ts
var alibaba1688FactoryProductsPage = {
  id: "builtin:1688-factory-products",
  match: matchAlibaba1688FactoryProducts,
  actions: {
    [ALIBABA_1688_FACTORY_PRODUCTS_EXPORT_CAPABILITY]: runAlibaba1688FactoryProductsAction,
    [ALIBABA_1688_FACTORY_PRODUCTS_CANCEL_CAPABILITY]: runAlibaba1688FactoryProductsAction
  },
  observations: () => alibaba1688FactoryProductsObservations,
  observe: observeAlibaba1688FactoryProducts,
  async extract(context) {
    let data = normalizeAlibaba1688FactoryProductsSummary(
      await context.eval(ALIBABA_1688_FACTORY_PRODUCTS_PROBE_JS).catch(() => null),
      { url: context.url, title: context.title }
    );
    if (!data) {
      await context.sleep(500);
      const stillCurrent = await context.eval("location.href").catch(() => "");
      if (stillCurrent !== context.url) return null;
      data = normalizeAlibaba1688FactoryProductsSummary(
        await context.eval(ALIBABA_1688_FACTORY_PRODUCTS_PROBE_JS).catch(() => null),
        { url: context.url, title: context.title }
      );
    }
    if (!data) return null;
    data = enrichAlibaba1688FactoryProductsApiState(context, data);
    return buildAlibaba1688FactoryProductsResult({ data, url: context.url, title: context.title });
  }
};

// packages/tx/1688/factory-search/action-handler.ts
var import_plugins14 = require("@dabi/plugins");

// packages/tx/1688/factory-search/actions.ts
var ALIBABA_1688_FACTORY_EXPORT_CAPABILITY = "1688.factorySearch.exportFactories";
var ALIBABA_1688_FACTORY_DEFAULT_EXPORT_PAGES = 4;
var ALIBABA_1688_FACTORY_MAX_EXPORT_PAGES = 50;

// packages/tx/1688/factory-search/api.ts
var import_plugins12 = require("@dabi/plugins");

// packages/tx/1688/factory-search/normalize.ts
function alibaba1688FactoryRecord(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
var FACTORY_DIMENSION_NAMES = /* @__PURE__ */ new Set([
  "\u4EA7\u54C1\u5206\u7C7B",
  "\u4EA7\u54C1\u6750\u8D28",
  "\u6240\u5728\u5730\u533A"
]);
function dimensions2(value) {
  if (!Array.isArray(value)) return [];
  const items = /* @__PURE__ */ new Map();
  for (const item of value) {
    const raw = alibaba1688FactoryRecord(item);
    const name = alibaba1688FactoryCleanString(raw?.name);
    const dimensionValue2 = alibaba1688FactoryCleanString(raw?.value);
    if (!FACTORY_DIMENSION_NAMES.has(name) || !dimensionValue2) continue;
    items.set(name, { name, value: dimensionValue2 });
  }
  return Array.from(items.values());
}
function alibaba1688FactoryCleanString(value) {
  return value == null ? "" : String(value).trim();
}
function positiveInteger6(value) {
  const number4 = Math.floor(Number(alibaba1688FactoryCleanString(value).replace(/,/gu, "")));
  return Number.isFinite(number4) && number4 > 0 ? number4 : void 0;
}
function factorySort(value) {
  const sort2 = alibaba1688FactoryCleanString(value).toLowerCase();
  if (sort2 === "default" || sort2 === "lookback") return sort2;
  return void 0;
}
function nonNegativeInteger6(value) {
  const text13 = alibaba1688FactoryCleanString(value).replace(/,/gu, "");
  const match = text13.match(/-?\d+(?:\.\d+)?/u);
  const number4 = match ? Math.floor(Number(match[0])) : Number.NaN;
  return Number.isFinite(number4) && number4 >= 0 ? number4 : void 0;
}
function positiveNumber(value) {
  const text13 = alibaba1688FactoryCleanString(value).replace(/,/gu, "");
  const match = text13.match(/\d+(?:\.\d+)?/u);
  const number4 = match ? Number(match[0]) : Number.NaN;
  return Number.isFinite(number4) && number4 > 0 ? number4 : void 0;
}
function rate2(value) {
  const text13 = alibaba1688FactoryCleanString(value);
  if (!text13) return void 0;
  const match = text13.match(/-?\d+(?:\.\d+)?/u);
  const number4 = match ? Number(match[0]) : Number.NaN;
  if (!Number.isFinite(number4) || number4 < 0) return void 0;
  const normalized = text13.includes("%") || number4 > 1 ? number4 / 100 : number4;
  return normalized >= 0 && normalized <= 1 ? normalized : void 0;
}
function trueLike2(value) {
  return value === true || value === 1 || ["true", "1", "y", "yes"].includes(
    alibaba1688FactoryCleanString(value).toLowerCase()
  );
}
function httpUrl3(value) {
  const text13 = alibaba1688FactoryCleanString(value);
  if (!text13) return void 0;
  const normalized = text13.startsWith("//") ? `https:${text13}` : text13;
  try {
    const parsed = new URL(normalized);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.toString() : void 0;
  } catch {
    return void 0;
  }
}
function entryText2(value) {
  if (typeof value === "string" || typeof value === "number") {
    return alibaba1688FactoryCleanString(value);
  }
  const raw = alibaba1688FactoryRecord(value);
  return alibaba1688FactoryCleanString(
    raw?.text || raw?.title || raw?.name || raw?.tagName || raw?.label || raw?.desc || raw?.valueName || raw?.value
  );
}
function stringList2(...values2) {
  const items = values2.flatMap((value) => {
    if (Array.isArray(value)) return value.map(entryText2);
    const raw = alibaba1688FactoryRecord(value);
    if (raw) return Object.values(raw).map(entryText2);
    return alibaba1688FactoryCleanString(value).split(/[;；,，、|]/u);
  });
  return Array.from(new Set(items.map((item) => item.trim()).filter(Boolean))).slice(0, 40);
}
function humanStringList(...values2) {
  return stringList2(...values2).filter((item) => !/^\d+$/u.test(item));
}
function employeeScale2(value) {
  const text13 = alibaba1688FactoryCleanString(value);
  if (!text13 || text13 === "-1" || text13 === "0") return void 0;
  const labels = {
    a: "10\u4EBA\u4EE5\u4E0B",
    b: "11-50\u4EBA",
    c: "51-100\u4EBA",
    d: "101-500\u4EBA",
    e: "501-1000\u4EBA",
    f: "1000\u4EBA\u4EE5\u4E0A"
  };
  return labels[text13.toLowerCase()] ?? text13;
}
function itemRecord(value) {
  const entry = alibaba1688FactoryRecord(value);
  if (!entry) return null;
  const dataProcessed = alibaba1688FactoryRecord(entry.dataProcessed);
  const data = alibaba1688FactoryRecord(entry.data);
  return alibaba1688FactoryRecord(entry.factoryInfo) ?? alibaba1688FactoryRecord(dataProcessed?.factoryInfo) ?? alibaba1688FactoryRecord(data?.factoryInfo) ?? dataProcessed ?? data ?? entry;
}
function normalizeAlibaba1688FactoryItem(value, fallbackPage = 1) {
  const raw = itemRecord(value);
  if (!raw) return null;
  const company = alibaba1688FactoryCleanString(raw.company || raw.companyName || raw.name);
  const loginId = alibaba1688FactoryCleanString(raw.loginId || raw.loginid || raw.loginIdOfUtf8);
  const factoryId = alibaba1688FactoryCleanString(
    raw.userId || raw.memberId || raw.memberid || raw.member_id || loginId
  );
  if (!company || !factoryId) return null;
  const factoryDetailUrl = httpUrl3(raw.factoryDetailUrl || raw.companyUrl || raw.shopUrl);
  const factoryUrl = factoryDetailUrl ?? `https://sale.1688.com/factory/card.html?memberId=${encodeURIComponent(factoryId)}`;
  const mainImage = httpUrl3(
    raw.factoryMainImage || raw.factoryCoverPic || raw.picUrl || raw.factoryPanorcPic || raw.coverImage
  );
  const sourcePage = positiveInteger6(raw.sourcePage) ?? fallbackPage;
  const factoryRecommMap = alibaba1688FactoryRecord(raw.factoryRecommMap);
  const highQualityTags = factoryRecommMap?.highQualityTagList || factoryRecommMap?.highQualityTags || factoryRecommMap?.factoryTags;
  const mainCategories = stringList2(
    raw.productionService,
    raw.categoryNames,
    raw.mp_std_category_name_top3
  );
  const qualificationTags = humanStringList(
    raw.recommendWords,
    raw.tags,
    raw.memberTags,
    raw.highQualityTagList,
    raw.highQualityTags,
    highQualityTags
  );
  const superFactory = trueLike2(raw.superFactory || raw.isSuperFactory || raw.is_super_factory_all);
  const strengthFactory = trueLike2(raw.shili || raw.isShiliShop || raw.is_shili_shop);
  const factoryType = superFactory ? "\u8D85\u7EA7\u5DE5\u5382" : strengthFactory ? "\u5B9E\u529B\u5DE5\u5382" : "\u666E\u901A\u5DE5\u5382";
  const rawType = alibaba1688FactoryCleanString(raw.type).toLowerCase();
  const promoted = rawType === "p4p" || rawType === "bidking" || trueLike2(raw.isP4p || raw.isP4P);
  const factoryLevel = alibaba1688FactoryCleanString(raw.factoryLevel || raw.manufacturingLevel);
  return {
    factoryId,
    company,
    factoryUrl,
    sourcePage,
    occupyType: promoted ? "\u5E7F\u544A\u4F4D" : "\u81EA\u7136\u4F4D",
    ...loginId ? { loginId } : {},
    ...alibaba1688FactoryCleanString(raw.city || raw.mp_reg_org_city) ? {
      city: alibaba1688FactoryCleanString(raw.city || raw.mp_reg_org_city)
    } : {},
    ...mainImage ? { mainImage } : {},
    ...positiveInteger6(raw.tpServiceYear || raw.tp_service_year || raw.shopYear) ? {
      yearsOnPlatform: positiveInteger6(raw.tpServiceYear || raw.tp_service_year || raw.shopYear)
    } : {},
    mainCategories,
    factoryType,
    ...positiveNumber(raw.factorySize || raw.mp_factory_acreage) ? {
      factoryArea: positiveNumber(raw.factorySize || raw.mp_factory_acreage)
    } : {},
    ...employeeScale2(raw.employeesCount || raw.mp_employees_num_span_v2) ? {
      employeeScale: employeeScale2(raw.employeesCount || raw.mp_employees_num_span_v2)
    } : {},
    ...rate2(raw.wwResponseRate || raw.responseRate || raw.mp_ww_timely_response_rate_30d) === void 0 ? {} : {
      responseRate: rate2(raw.wwResponseRate || raw.responseRate || raw.mp_ww_timely_response_rate_30d)
    },
    ...rate2(raw.complianceRate || raw.fulfillmentRate || raw.zgc_compliance_rate) === void 0 ? {} : {
      fulfillmentRate: rate2(raw.complianceRate || raw.fulfillmentRate || raw.zgc_compliance_rate)
    },
    ...rate2(raw.repeatRate || raw.repurchaseRate || raw.mp_e_repeat_rate_3m) === void 0 ? {} : {
      repurchaseRate: rate2(raw.repeatRate || raw.repurchaseRate || raw.mp_e_repeat_rate_3m)
    },
    ...nonNegativeInteger6(raw.buyerWillCnt || raw.buyerIntentCount || raw.mp_buyer_will_cnt_90d) === void 0 ? {} : {
      buyerIntentCount: nonNegativeInteger6(raw.buyerWillCnt || raw.buyerIntentCount || raw.mp_buyer_will_cnt_90d)
    },
    ...nonNegativeInteger6(raw.payOrdAmt3m || raw.tradeValue || raw.e_pay_mord_cnt_3m_001) === void 0 ? {} : {
      tradeValue: nonNegativeInteger6(raw.payOrdAmt3m || raw.tradeValue || raw.e_pay_mord_cnt_3m_001)
    },
    ...factoryLevel ? { factoryLevel } : {},
    qualificationTags
  };
}
function dedupeAlibaba1688Factories(factories) {
  const items = /* @__PURE__ */ new Map();
  for (const factory of factories) {
    const identity = (factory.loginId || `${factory.company}|${factory.city ?? ""}`).trim().toLocaleLowerCase();
    const previous = items.get(identity);
    items.set(identity, previous ? {
      ...previous,
      ...factory,
      sourcePage: Math.min(previous.sourcePage, factory.sourcePage),
      occupyType: previous.occupyType === "\u81EA\u7136\u4F4D" || factory.occupyType === "\u81EA\u7136\u4F4D" ? "\u81EA\u7136\u4F4D" : "\u5E7F\u544A\u4F4D",
      mainCategories: Array.from(/* @__PURE__ */ new Set([...previous.mainCategories, ...factory.mainCategories])),
      qualificationTags: Array.from(/* @__PURE__ */ new Set([...previous.qualificationTags, ...factory.qualificationTags]))
    } : factory);
  }
  return Array.from(items.values());
}
function normalizeAlibaba1688FactorySearchSummary(value, fallback) {
  const raw = alibaba1688FactoryRecord(value);
  const currentPage = positiveInteger6(raw?.currentPage) ?? 1;
  const visitedMaxPage = positiveInteger6(raw?.visitedMaxPage);
  const emptyResult = raw?.emptyResult === true;
  const visibleFactories = emptyResult ? [] : dedupeAlibaba1688Factories(
    (Array.isArray(raw?.visibleFactories) ? raw.visibleFactories : []).map((item) => normalizeAlibaba1688FactoryItem(item, currentPage)).filter((item) => item !== null)
  );
  const totalPages = positiveInteger6(raw?.totalPages);
  const collectedPages = Array.isArray(raw?.collectedPages) ? Array.from(new Set(raw.collectedPages.map(positiveInteger6).filter((page) => page !== void 0))).sort((left, right) => left - right) : [];
  const coverImage = httpUrl3(raw?.coverImage) ?? visibleFactories.find((item) => item.mainImage)?.mainImage;
  const rawVisibleCount = emptyResult ? 0 : nonNegativeInteger6(raw?.rawVisibleCount) ?? visibleFactories.length;
  return {
    keyword: alibaba1688FactoryCleanString(raw?.keyword) || fallback.keyword.trim(),
    pageTitle: alibaba1688FactoryCleanString(raw?.pageTitle) || fallback.pageTitle.trim(),
    filterScope: alibaba1688FactoryCleanString(raw?.filterScope) || alibaba1688FactoryCleanString(fallback.filterScope) || "[]",
    sort: factorySort(raw?.sort) ?? fallback.sort ?? "default",
    dimensions: dimensions2(raw?.dimensions).length ? dimensions2(raw?.dimensions) : dimensions2(fallback.dimensions),
    currentPage,
    ...visitedMaxPage === void 0 ? {} : { visitedMaxPage },
    ...totalPages === void 0 ? {} : { totalPages },
    ...collectedPages.length === 0 ? {} : { collectedPages },
    rawVisibleCount,
    ...emptyResult ? { emptyResult: true } : {},
    ...coverImage ? { coverImage } : {},
    visibleFactories
  };
}

// packages/tx/1688/factory-search/api.ts
var ALIBABA_1688_FACTORY_REQUEST_DELAY_MIN_MS = 5e3;
var ALIBABA_1688_FACTORY_REQUEST_DELAY_MAX_MS = 1e4;
var ALIBABA_1688_FACTORY_API_TIMEOUT_MS = 4e4;
function positiveInteger7(value, fallback) {
  const number4 = Math.floor(Number(value));
  return Number.isFinite(number4) && number4 > 0 ? number4 : fallback;
}
function nonNegativeInteger7(value) {
  const number4 = Math.floor(Number(value));
  return Number.isFinite(number4) && number4 >= 0 ? number4 : 0;
}
function parseRequestParams(requestUrl) {
  const encoded = requestUrl.searchParams.get("data");
  if (!encoded) return null;
  try {
    const data = alibaba1688FactoryRecord(JSON.parse(encoded));
    return typeof data?.params === "string" ? alibaba1688FactoryRecord(JSON.parse(data.params)) : alibaba1688FactoryRecord(data?.params);
  } catch {
    return null;
  }
}
function alibaba1688FactoryRequestScopeKey(requestUrl) {
  try {
    const params = parseRequestParams(new URL(requestUrl));
    if (!params || alibaba1688FactoryCleanString(params.method) !== "getCompanyList") return "";
    return JSON.stringify(Object.entries(params).filter(([key]) => !["beginPage", "pageSize", "pageId", "sessionId", "spm", "netType"].includes(key)).sort(([left], [right]) => left.localeCompare(right)));
  } catch {
    return "";
  }
}
function alibaba1688FactoryRequestDelayMs(random = Math.random) {
  const value = Math.min(1, Math.max(0, random()));
  return Math.min(
    ALIBABA_1688_FACTORY_REQUEST_DELAY_MAX_MS,
    Math.floor(
      ALIBABA_1688_FACTORY_REQUEST_DELAY_MIN_MS + value * (ALIBABA_1688_FACTORY_REQUEST_DELAY_MAX_MS - ALIBABA_1688_FACTORY_REQUEST_DELAY_MIN_MS + 1)
    )
  );
}
function buildAlibaba1688FactoryApiRequestSource(input) {
  const safeInput = {
    keyword: alibaba1688FactoryCleanString(input.keyword).slice(0, 128),
    page: positiveInteger7(input.page, 1),
    sessionId: alibaba1688FactoryCleanString(input.sessionId).slice(0, 512),
    expectedRequestScopeKey: alibaba1688FactoryCleanString(input.expectedRequestScopeKey).slice(0, 8192),
    delayMs: Math.min(
      ALIBABA_1688_FACTORY_REQUEST_DELAY_MAX_MS,
      Math.max(ALIBABA_1688_FACTORY_REQUEST_DELAY_MIN_MS, nonNegativeInteger7(input.delayMs))
    )
  };
  return String.raw`(async () => {
    const input = ${JSON.stringify(safeInput)};
    const fail = (code, message) => {
      const error = new Error(message);
      error.code = code;
      throw error;
    };
    const clean = (value) => value == null ? '' : String(value).trim();
    ${buildAlibaba1688SecurityGuardSource()}
    const initialUrl = location.href;
    const pageKeyword = clean(document.querySelector([
      'input[name="keywords"]',
      'input[name="keyword"]',
      'input[type="search"]'
    ].join(','))?.value);
    if (!input.keyword || (pageKeyword && pageKeyword !== input.keyword)) {
      fail('ALIBABA_1688_FACTORY_SCOPE_CHANGED', '采集过程中工厂搜索关键词发生变化');
    }
    const requestScopeKey = (params) => JSON.stringify(Object.entries(params)
      .filter(([key]) => !['beginPage', 'pageSize', 'pageId', 'sessionId', 'spm', 'netType'].includes(key))
      .sort(([left], [right]) => left.localeCompare(right)));
    const pageUrl = new URL(initialUrl);
    const matchesPageDimensions = (params) => [
      'postCategoryId',
      'featurePair',
      'city',
      'province',
      'sortType',
      'descendOrder'
    ].every((key) => clean(params?.[key]) === clean(pageUrl.searchParams.get(key)));
    const templates = performance.getEntriesByType('resource')
      .map((entry) => clean(entry && entry.name))
      .filter((name) => name.includes('mtop.relationrecommend.wirelessrecommend.recommend'))
      .map((name) => {
        try {
          const url = new URL(name);
          const dataText = url.searchParams.get('data');
          if (!dataText) return null;
          const data = JSON.parse(dataText);
          const params = typeof data?.params === 'string' ? JSON.parse(data.params) : data?.params;
          return params?.method === 'getCompanyList'
            ? { url, data, params, scopeKey: requestScopeKey(params) }
            : null;
        } catch {
          return null;
        }
      })
      .filter(Boolean);
    const dimensionMatchedTemplates = templates.filter((item) => matchesPageDimensions(item.params));
    const matchedTemplates = input.expectedRequestScopeKey
      ? dimensionMatchedTemplates.filter((item) => item.scopeKey === input.expectedRequestScopeKey)
      : dimensionMatchedTemplates;
    const template = matchedTemplates[matchedTemplates.length - 1];
    const nativeFetchSearchData = window.searchUtil?.fetchSearchData;
    const nativeFetchTpp = window.searchUtil?.fetchTpp;
    const nativeGetOfferQuery = window.searchUtil?.getOfferQuery;
    if (
      !template
      && typeof nativeFetchTpp !== 'function'
      && typeof nativeFetchSearchData !== 'function'
    ) {
      fail(
        input.expectedRequestScopeKey
          ? 'ALIBABA_1688_FACTORY_SCOPE_CHANGED'
          : 'ALIBABA_1688_FACTORY_RUNTIME_MISSING',
        input.expectedRequestScopeKey
          ? '没有找到当前筛选条件对应的 1688 原生工厂搜索请求，请刷新页面后重试'
          : '没有找到 1688 页面原生工厂搜索请求'
      );
    }
    const request = window.lib?.mtop?.request;
    if (
      typeof nativeFetchTpp !== 'function'
      && typeof nativeFetchSearchData !== 'function'
      && typeof request !== 'function'
    ) {
      fail('ALIBABA_1688_FACTORY_RUNTIME_MISSING', '没有找到 1688 页面内置 MTop 运行时');
    }
    if (alibaba1688SecurityBlocked()) {
      fail('ALIBABA_1688_SECURITY_VERIFICATION_REQUIRED', '1688 要求安全验证，请在当前页面处理后重试');
    }
    await new Promise((resolve) => setTimeout(resolve, input.delayMs));
    if (location.href !== initialUrl) {
      fail('ALIBABA_1688_FACTORY_SCOPE_CHANGED', '采集过程中工厂搜索页面发生变化');
    }
    if (alibaba1688SecurityBlocked()) {
      fail('ALIBABA_1688_SECURITY_VERIFICATION_REQUIRED', '1688 要求安全验证，请在当前页面处理后重试');
    }
    const templateParams = template?.params || {};
    const templateData = template?.data || { appId: 32517 };
    const api = template?.url.searchParams.get('api')
      || 'mtop.relationrecommend.WirelessRecommend.recommend';
    let params;
    let response;
    if (typeof nativeFetchTpp === 'function') {
      const queryParams = typeof nativeGetOfferQuery === 'function'
        ? nativeGetOfferQuery({ excludeKeys: ['beginPage', 'netType'] }) || {}
        : {};
      params = {
        ...templateParams,
        ...queryParams,
        beginPage: String(input.page),
        pageSize: Number(templateParams.pageSize || queryParams.pageSize) || 20,
        netType: input.page === 1 ? '1,11,16' : '16',
        method: 'getCompanyList',
        // Page 1 starts without the visible page's session. Each later page uses
        // the session returned by the preceding collected page.
        sessionId: input.sessionId
      };
      const nativeBody = await new Promise((resolve, reject) => {
        let settled = false;
        const timer = setTimeout(() => {
          if (settled) return;
          settled = true;
          reject(new Error('1688 页面原生工厂搜索接口请求超时'));
        }, 20_000);
        const done = (body) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(body);
        };
        const failed = (error) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          reject(error instanceof Error ? error : new Error(clean(error) || '1688 工厂搜索接口请求失败'));
        };
        try {
          nativeFetchTpp(Number(templateData.appId) || 32517, params, done, failed);
        } catch (error) {
          failed(error);
        }
      });
      response = { data: nativeBody };
      if (!matchesPageDimensions(params)) {
        fail('ALIBABA_1688_FACTORY_SCOPE_CHANGED', '采集过程中工厂搜索筛选条件发生变化');
      }
    } else if (typeof nativeFetchSearchData === 'function') {
      const nativeResult = await new Promise((resolve, reject) => {
        let settled = false;
        const timer = setTimeout(() => {
          if (settled) return;
          settled = true;
          reject(new Error('1688 页面原生工厂搜索接口请求超时'));
        }, 20_000);
        const done = (body, requestParams) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve({ body, requestParams });
        };
        const responseState = window.data?.offerV2?.response;
        const originalSessionId = responseState?.sessionId;
        try {
          if (responseState) responseState.sessionId = input.sessionId;
          nativeFetchSearchData({
            beginPage: String(input.page),
            pageSize: Number(templateParams.pageSize) || 20,
            netType: input.page === 1 ? '1,11,16' : '16',
            method: 'getCompanyList'
          }, done, { excludeKeys: ['beginPage', 'netType'] });
        } catch (error) {
          clearTimeout(timer);
          reject(error);
        } finally {
          if (responseState) responseState.sessionId = originalSessionId;
        }
      });
      params = nativeResult.requestParams;
      response = { data: nativeResult.body };
      if (Number(params?.beginPage) !== input.page) {
        fail(
          'ALIBABA_1688_FACTORY_PAGE_MISMATCH',
          '1688 页面原生工厂搜索接口没有采用目标页码'
        );
      }
      if (!matchesPageDimensions(params)) {
        fail('ALIBABA_1688_FACTORY_SCOPE_CHANGED', '采集过程中工厂搜索筛选条件发生变化');
      }
    } else {
      const nativePage = typeof templateParams.beginPage === 'string'
        ? String(input.page)
        : input.page;
      const pageId = clean(window.data?.pageId);
      params = {
        ...templateParams,
        beginPage: nativePage,
        netType: input.page === 1 ? '1,11,16' : '16',
        sessionId: input.sessionId,
        ...(pageId ? { pageId } : {})
      };
      const fallbackData = { ...templateData, params: JSON.stringify(params) };
      response = await request.call(window.lib.mtop, {
        api,
        v: template?.url.searchParams.get('v') || '2.0',
        data: fallbackData,
        ecode: 0,
        type: 'get',
        dataType: 'jsonp',
        jsonpIncPrefix: 'reqTppId_32517_getCompanyList',
        timeout: 20_000
      });
    }
    if (alibaba1688SecurityBlocked()) {
      fail('ALIBABA_1688_SECURITY_VERIFICATION_REQUIRED', '1688 要求安全验证，请在当前页面处理后重试');
    }
    const data = { ...templateData, params: JSON.stringify(params) };
    const requestUrl = new URL('https://h5api.m.1688.com/h5/mtop.relationrecommend.wirelessrecommend.recommend/2.0/');
    requestUrl.searchParams.set('api', api);
    requestUrl.searchParams.set('v', template?.url.searchParams.get('v') || '2.0');
    requestUrl.searchParams.set('data', JSON.stringify(data));
    return {
      keyword: input.keyword,
      page: input.page,
      delayMs: input.delayMs,
      requestUrl: requestUrl.toString(),
      contextUrl: initialUrl,
      body: response
    };
  })()`;
}
function factoryIdentity(factory) {
  return (factory.loginId || `${factory.company}|${factory.city ?? ""}`).trim().toLocaleLowerCase();
}
function repeatedFactoryCount(current, previous) {
  const currentIds = new Set(current.map(factoryIdentity));
  const previousIds = new Set(previous.map(factoryIdentity));
  let overlapCount = 0;
  for (const identity of currentIds) {
    if (previousIds.has(identity)) overlapCount += 1;
  }
  return {
    currentCount: currentIds.size,
    overlapCount,
    previousCount: previousIds.size
  };
}
function assertFactoryPageIsNotRepeated(page, factories, pageItems) {
  for (const [previousPage, previousFactories2] of pageItems) {
    if (previousPage === page) continue;
    const counts2 = repeatedFactoryCount(factories, previousFactories2);
    const comparableCount = Math.min(counts2.currentCount, counts2.previousCount);
    if (comparableCount < 10 || counts2.overlapCount / comparableCount < 0.9) continue;
    throw new Error(
      `\u7B2C ${page} \u9875\u4E0E\u7B2C ${previousPage} \u9875\u8FD4\u56DE\u7684\u5DE5\u5382\u9AD8\u5EA6\u91CD\u590D\uFF08${counts2.overlapCount}/${comparableCount}\uFF09\uFF0C1688 \u672A\u6309\u9875\u7801\u8FD4\u56DE\u6570\u636E\uFF0C\u5DF2\u505C\u6B62\u5BFC\u51FA\uFF1B\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5`
    );
  }
  const previousFactories = Array.from(pageItems.values()).flat();
  if (previousFactories.length === 0) return;
  const counts = repeatedFactoryCount(factories, previousFactories);
  if (counts.currentCount < 10 || counts.overlapCount / counts.currentCount < 0.9) return;
  const previousPages = Array.from(pageItems.keys()).sort((left, right) => left - right).join("\u3001");
  throw new Error(
    `\u7B2C ${page} \u9875\u8FD4\u56DE\u7684\u5DE5\u5382\u4E0E\u524D\u9762\u9875\u9AD8\u5EA6\u91CD\u590D\uFF08${counts.overlapCount}/${counts.currentCount}\uFF0C\u5DF2\u8BFB\u53D6\u7B2C ${previousPages} \u9875\uFF09\uFF0C1688 \u672A\u6309\u9875\u7801\u8FD4\u56DE\u6570\u636E\uFF0C\u5DF2\u505C\u6B62\u5BFC\u51FA\uFF1B\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5`
  );
}
function apiFailureReason(value) {
  const raw = alibaba1688FactoryRecord(value);
  const body = alibaba1688FactoryRecord(raw?.body);
  const messages = [
    ...Array.isArray(body?.ret) ? body.ret : [],
    alibaba1688FactoryRecord(body?.data)?.code,
    alibaba1688FactoryRecord(body?.data)?.message
  ].map(alibaba1688FactoryCleanString).filter(Boolean);
  return messages.length ? `\uFF08${messages.join("\uFF1B")}\uFF09` : "";
}
function normalizeAlibaba1688FactoryApiPage(value) {
  const raw = alibaba1688FactoryRecord(value);
  const keyword = alibaba1688FactoryCleanString(raw?.keyword);
  const page = positiveInteger7(raw?.page, 0);
  const delayMs = nonNegativeInteger7(raw?.delayMs);
  const requestUrl = alibaba1688FactoryCleanString(raw?.requestUrl);
  if (!keyword || !page || !requestUrl) throw new Error("1688 \u5DE5\u5382\u641C\u7D22\u63A5\u53E3\u54CD\u5E94\u7F3A\u5C11\u8BF7\u6C42\u4E0A\u4E0B\u6587");
  const params = parseRequestParams(new URL(requestUrl));
  if (alibaba1688FactoryCleanString(params?.method) !== "getCompanyList") {
    throw new Error("1688 \u5DE5\u5382\u641C\u7D22\u63A5\u53E3\u8BF7\u6C42\u65B9\u6CD5\u4E0D\u5339\u914D");
  }
  const requestPage = positiveInteger7(params?.beginPage, 0);
  if (requestPage !== page) {
    throw new Error(`1688 \u5DE5\u5382\u641C\u7D22\u63A5\u53E3\u9875\u7801\u4E0D\u4E00\u81F4\uFF1A\u671F\u671B\u7B2C ${page} \u9875\uFF0C\u8BF7\u6C42\u7B2C ${requestPage} \u9875`);
  }
  const body = alibaba1688FactoryRecord(raw?.body);
  const responseData = alibaba1688FactoryRecord(body?.data);
  const responsePayload = alibaba1688FactoryRecord(responseData?.data);
  const offer = alibaba1688FactoryRecord(responsePayload?.OFFER);
  const list = Array.isArray(offer?.companyWithOfferLists) ? offer.companyWithOfferLists : [];
  const factories = dedupeAlibaba1688Factories(list.map((item) => normalizeAlibaba1688FactoryItem(item, page)).filter((item) => item !== null));
  const totalPages = positiveInteger7(offer?.pageCount, 0) || void 0;
  const sessionId = alibaba1688FactoryCleanString(responseData?.sessionId);
  if (factories.length === 0 && (!totalPages || page <= totalPages)) {
    throw new Error(`1688 \u5DE5\u5382\u641C\u7D22\u63A5\u53E3\u7B2C ${page} \u9875\u6CA1\u6709\u53D6\u5F97\u53EF\u5BFC\u51FA\u7684\u5DE5\u5382${apiFailureReason(value)}`);
  }
  return {
    keyword,
    page,
    delayMs,
    ...totalPages === void 0 ? {} : { totalPages },
    ...sessionId ? { sessionId } : {},
    factories
  };
}
async function defaultEvaluate2(source) {
  return (0, import_plugins12.evalPage)(source, { timeoutMs: ALIBABA_1688_FACTORY_API_TIMEOUT_MS });
}
async function collectAlibaba1688FactoryPages(options) {
  const keyword = alibaba1688FactoryCleanString(options.keyword);
  if (!keyword) throw new Error("\u7F3A\u5C11 1688 \u5DE5\u5382\u641C\u7D22\u5173\u952E\u8BCD");
  const requestedPages = Math.min(50, positiveInteger7(options.maxPages, 1));
  const evaluate = options.evaluate ?? defaultEvaluate2;
  const pageItems = /* @__PURE__ */ new Map();
  const pageTotals = /* @__PURE__ */ new Map();
  const pageSessions = /* @__PURE__ */ new Map();
  let requestCount = 0;
  const cachedPagesByNumber = new Map(
    [...options.cachedPages ?? []].filter((snapshot) => snapshot.page > 0 && snapshot.page <= requestedPages && snapshot.factories.length > 0).sort((left, right) => left.page - right.page).map((snapshot) => [snapshot.page, snapshot])
  );
  const contiguousCachedPages = [];
  for (let page = 1; page <= requestedPages; page += 1) {
    const snapshot = cachedPagesByNumber.get(page);
    if (!snapshot) break;
    contiguousCachedPages.push(snapshot);
  }
  for (const snapshot of contiguousCachedPages) {
    const factories2 = dedupeAlibaba1688Factories(snapshot.factories);
    assertFactoryPageIsNotRepeated(snapshot.page, factories2, pageItems);
    pageItems.set(snapshot.page, factories2);
    if (snapshot.totalPages) pageTotals.set(snapshot.page, snapshot.totalPages);
    if (snapshot.sessionId) pageSessions.set(snapshot.page, snapshot.sessionId);
  }
  let effectivePageCount = requestedPages;
  let sessionId = "";
  for (let page = 1; page <= effectivePageCount; page += 1) {
    const cached = pageItems.get(page);
    const laterPageNeedsRequest = Array.from(
      { length: Math.max(0, effectivePageCount - page) },
      (_, index) => page + index + 1
    ).some((laterPage) => !pageItems.get(laterPage)?.length);
    const cachedSessionId = pageSessions.get(page);
    if (cached?.length && (cachedSessionId || !laterPageNeedsRequest)) {
      if (cachedSessionId) sessionId = cachedSessionId;
      const cachedTotal = pageTotals.get(page);
      await options.onProgress?.({
        stage: "completed",
        page,
        maxPages: effectivePageCount,
        itemCount: dedupeAlibaba1688Factories(Array.from(pageItems.values()).flat()).length,
        requestCount,
        delayMs: 0,
        completedPageSnapshot: {
          page,
          factories: cached,
          ...cachedTotal ? { totalPages: cachedTotal } : {},
          ...cachedSessionId ? { sessionId: cachedSessionId } : {}
        }
      });
      if (cachedTotal && cachedTotal < effectivePageCount) effectivePageCount = cachedTotal;
      continue;
    }
    const delayMs = alibaba1688FactoryRequestDelayMs(options.random);
    await options.onProgress?.({
      stage: "requesting",
      page,
      maxPages: effectivePageCount,
      itemCount: dedupeAlibaba1688Factories(Array.from(pageItems.values()).flat()).length,
      requestCount,
      delayMs
    });
    const result = normalizeAlibaba1688FactoryApiPage(await evaluate(
      buildAlibaba1688FactoryApiRequestSource({
        keyword,
        page,
        delayMs,
        sessionId,
        expectedRequestScopeKey: options.expectedRequestScopeKey
      })
    ));
    requestCount += 1;
    assertFactoryPageIsNotRepeated(page, result.factories, pageItems);
    pageItems.set(page, result.factories);
    if (result.sessionId) {
      sessionId = result.sessionId;
      pageSessions.set(page, result.sessionId);
    }
    if (result.totalPages) {
      pageTotals.set(page, result.totalPages);
      effectivePageCount = Math.min(effectivePageCount, result.totalPages);
    }
    const remainingPageNeedsRequest = Array.from(
      { length: Math.max(0, effectivePageCount - page) },
      (_, index) => page + index + 1
    ).some((laterPage) => !pageItems.get(laterPage)?.length);
    if (remainingPageNeedsRequest && !result.sessionId) {
      throw new Error(`1688 \u5DE5\u5382\u641C\u7D22\u63A5\u53E3\u7B2C ${page} \u9875\u6CA1\u6709\u8FD4\u56DE\u540E\u7EED\u5206\u9875\u6240\u9700\u7684\u4F1A\u8BDD`);
    }
    await options.onProgress?.({
      stage: "completed",
      page,
      maxPages: effectivePageCount,
      itemCount: dedupeAlibaba1688Factories(Array.from(pageItems.values()).flat()).length,
      requestCount,
      delayMs,
      completedPageSnapshot: {
        page,
        factories: result.factories,
        ...result.totalPages ? { totalPages: result.totalPages } : {},
        ...result.sessionId ? { sessionId: result.sessionId } : {}
      }
    });
  }
  for (let page = 1; page <= effectivePageCount; page += 1) {
    if (!pageItems.get(page)?.length) throw new Error(`\u7B2C ${page} \u9875\u6CA1\u6709\u53D6\u5F97\u53EF\u5BFC\u51FA\u7684\u5DE5\u5382`);
  }
  const pages = Array.from(pageItems.entries()).filter(([page]) => page <= effectivePageCount).sort(([left], [right]) => left - right).map(([page, factories2]) => ({
    page,
    factories: factories2,
    ...pageTotals.get(page) ? { totalPages: pageTotals.get(page) } : {},
    ...pageSessions.get(page) ? { sessionId: pageSessions.get(page) } : {}
  }));
  const factories = dedupeAlibaba1688Factories(pages.flatMap((page) => page.factories));
  return {
    keyword,
    requestedPages: effectivePageCount,
    collectedPages: pages.length,
    requestCount,
    pages,
    pageItems: new Map(pages.map((page) => [page.page, page.factories])),
    factories
  };
}

// packages/tx/1688/factory-search/match.ts
var import_plugins13 = require("@dabi/plugins");

// packages/tx/1688/factory-search/match.json
var match_default5 = {
  includeUrlPatterns: [
    "^https?://s\\.1688\\.com/company/pc/factory_search\\.htm(?:[?#]|$)"
  ]
};

// packages/tx/1688/factory-search/match.ts
var IGNORED_SCOPE_PARAMS2 = /* @__PURE__ */ new Set([
  "keywords",
  "beginPage",
  "page",
  "pageNo",
  "spm",
  "_",
  "sessionId",
  "netType"
]);
function isAlibaba1688FactorySearchUrl(value) {
  return (0, import_plugins13.matchURL)(value, match_default5).matched;
}
function alibaba1688FactorySearchKeywordFromUrl(value) {
  try {
    const keyword = new URL(value).searchParams.get("keywords")?.trim() ?? "";
    return keyword.includes("\uFFFD") ? "" : keyword;
  } catch {
    return "";
  }
}
function alibaba1688FactorySearchKeywordIdentityFromUrl(value) {
  try {
    const match = new URL(value).search.match(/(?:^|[?&])keywords=([^&]*)/u);
    return match?.[1] ?? "";
  } catch {
    return "";
  }
}
function alibaba1688FactorySearchScopeKeyFromUrl(value) {
  try {
    const url4 = new URL(value);
    const lookbackSort = url4.searchParams.get("sortType")?.trim().toLowerCase() === "lookback";
    return JSON.stringify(Array.from(url4.searchParams.entries()).filter(([key]) => !IGNORED_SCOPE_PARAMS2.has(key) && !/^utm_/iu.test(key) && (lookbackSort || key !== "sortType" && key !== "descendOrder")).sort(([leftKey, leftValue], [rightKey, rightValue]) => leftKey.localeCompare(rightKey) || leftValue.localeCompare(rightValue)));
  } catch {
    return "[]";
  }
}
function alibaba1688FactorySearchSortFromUrl(value) {
  try {
    return new URL(value).searchParams.get("sortType")?.trim().toLowerCase() === "lookback" ? "lookback" : "default";
  } catch {
    return "default";
  }
}
function matchAlibaba1688FactorySearch(context) {
  return isAlibaba1688FactorySearchUrl(context.url);
}

// packages/tx/1688/factory-search/model.ts
function alibaba1688FactorySortLabel(sort2) {
  return sort2 === "lookback" ? "\u56DE\u5934\u7387\u6392\u5E8F" : "\u7EFC\u5408\u6392\u5E8F";
}

// packages/tx/1688/factory-search/passive-observation.ts
var import_node_buffer3 = require("node:buffer");

// packages/tx/1688/factory-search/probe.ts
var ALIBABA_1688_FACTORY_SEARCH_PROBE_JS = String.raw`(() => {
  const clean = (value) => value == null ? '' : String(value).trim();
  const positiveInt = (value) => {
    const number = Math.floor(Number(value));
    return Number.isFinite(number) && number > 0 ? number : undefined;
  };
  const url = new URL(location.href);
  const input = document.querySelector([
    'input[name="keywords"]',
    'input[name="keyword"]',
    'input[type="search"]'
  ].join(','));
  const state = window.data?.offerV2Showed || {};
  const currentPage = positiveInt(document.querySelector('.next-pagination-item.current')?.textContent)
    || positiveInt(url.searchParams.get('beginPage'))
    || positiveInt(state.beginPage)
    || 1;
  const asyncData = Array.isArray(state.asyncData) ? state.asyncData : [];
  let currentState = state;
  for (let index = asyncData.length - 1; index >= 0; index -= 1) {
    if (positiveInt(asyncData[index]?.beginPage) === currentPage) {
      currentState = asyncData[index];
      break;
    }
  }
  const pageText = clean(document.body?.innerText);
  const recommendationText = '您可能对以下工厂感兴趣';
  const recommendationMarker = Array.from(document.querySelectorAll('div,span,p'))
    .find((element) => clean(element.textContent) === recommendationText);
  const offerList = Array.isArray(currentState.offerList)
    ? currentState.offerList
    : Array.isArray(state.offerList) ? state.offerList : [];
  const renderedPrimaryList = document.querySelector(
    '.space-company-offer-list-temp .offerlist, .offerlist'
  );
  const recommendationsOnly = Boolean(
    recommendationMarker
    && renderedPrimaryList
    && !clean(renderedPrimaryList.textContent)
  );
  // offerList is the applied result of the page's native getCompanyList
  // response. The recommendation section is rendered independently and is
  // present even when real factories exist, so it must never turn a non-empty
  // interface result into an empty result.
  const emptyResult = recommendationsOnly || (
    offerList.length === 0
    && Boolean(
      recommendationMarker
      || /没有找到相关工厂|暂无相关工厂|未找到相关工厂/.test(pageText)
    )
  );
  const visibleFactories = (emptyResult ? [] : offerList)
    .map((item) => ({ ...item, sourcePage: currentPage }));
  const paginationText = clean(document.querySelector('.next-pagination, [class*="pagination" i]')?.textContent)
    || clean(document.body?.innerText?.match(/共\s*\d+\s*页/)?.[0]);
  const totalPages = positiveInt(paginationText.match(/共\s*(\d+)\s*页/)?.[1]);
  const ignoredScopeParams = new Set([
    'keywords', 'beginPage', 'page', 'pageNo', 'spm', '_', 'sessionId', 'netType'
  ]);
  const sort = clean(url.searchParams.get('sortType')).toLowerCase() === 'lookback'
    ? 'lookback'
    : 'default';
  const filterScope = JSON.stringify(Array.from(url.searchParams.entries())
    .filter(([key]) => (
      !ignoredScopeParams.has(key)
      && !/^utm_/i.test(key)
      && (sort === 'lookback' || (key !== 'sortType' && key !== 'descendOrder'))
    ))
    .sort(([leftKey, leftValue], [rightKey, rightValue]) => (
      leftKey.localeCompare(rightKey) || leftValue.localeCompare(rightValue)
    )));
  const selectedLabels = Array.from(document.querySelectorAll(
    '.filter-select-items .filt-select-label'
  )).map((element) => clean(element.textContent)).filter(Boolean);
  let selectedIndex = 0;
  const dimensions = [];
  const categoryIds = clean(url.searchParams.get('postCategoryId'))
    .split(',').map(clean).filter(Boolean);
  if (categoryIds.length) {
    const values = selectedLabels.slice(selectedIndex, selectedIndex + categoryIds.length);
    selectedIndex += categoryIds.length;
    if (values.length) dimensions.push({ name: '产品分类', value: values.join(' / ') });
  }
  const featurePairs = clean(url.searchParams.get('featurePair'))
    .split(/[;,]/).map(clean).filter(Boolean);
  if (featurePairs.length) {
    const values = Array.from(new Set(
      selectedLabels.slice(selectedIndex, selectedIndex + featurePairs.length)
    ));
    selectedIndex += featurePairs.length;
    if (values.length) dimensions.push({ name: '产品材质', value: values.join('、') });
  }
  const region = clean(url.searchParams.get('city') || url.searchParams.get('province'));
  if (region) dimensions.push({ name: '所在地区', value: region });
  return {
    keyword: clean(input?.value),
    pageTitle: clean(document.title),
    filterScope,
    sort,
    dimensions,
    currentPage,
    totalPages,
    emptyResult,
    rawVisibleCount: visibleFactories.length,
    visibleFactories
  };
})()`;

// packages/tx/1688/factory-search/read-summary.ts
var FILTER_SETTLE_INTERVAL_MS = 200;
var FILTER_SETTLE_MAX_ATTEMPTS = 30;
var FILTER_SETTLE_MIN_MS = 600;
function clean2(value) {
  return value == null ? "" : String(value).trim();
}
function values(value, separator) {
  return clean2(value).split(separator).map(clean2).filter(Boolean);
}
function expectedDimensionShape(url4) {
  try {
    const searchParams = new URL(url4).searchParams;
    const categoryCount2 = values(searchParams.get("postCategoryId"), /,/u).length;
    const materialCount = values(searchParams.get("featurePair"), /[;,]/u).length;
    const region = clean2(searchParams.get("city") || searchParams.get("province"));
    return {
      categoryCount: categoryCount2,
      materialCount,
      region,
      hasDimensions: categoryCount2 > 0 || materialCount > 0 || Boolean(region)
    };
  } catch {
    return { categoryCount: 0, materialCount: 0, region: "", hasDimensions: false };
  }
}
function dimensionValue(data, name) {
  return data.dimensions.find((dimension) => dimension.name === name)?.value ?? "";
}
function dimensionsMatchUrl(data, url4) {
  const expected = expectedDimensionShape(url4);
  const categoryCount2 = values(dimensionValue(data, "\u4EA7\u54C1\u5206\u7C7B"), /\s*\/\s*/u).length;
  const materialCount = values(dimensionValue(data, "\u4EA7\u54C1\u6750\u8D28"), /、/u).length;
  const region = clean2(dimensionValue(data, "\u6240\u5728\u5730\u533A"));
  return categoryCount2 === expected.categoryCount && materialCount === expected.materialCount && region === expected.region;
}
function dimensionSignature(data) {
  return JSON.stringify({
    filterScope: data.filterScope,
    sort: data.sort,
    dimensions: data.dimensions
  });
}
async function readStableAlibaba1688FactorySearchSummary(input) {
  const expected = expectedDimensionShape(input.expectedUrl);
  let previousSignature = "";
  let latest = null;
  const needsSettling = expected.hasDimensions;
  for (let attempt = 0; attempt <= FILTER_SETTLE_MAX_ATTEMPTS; attempt += 1) {
    if (attempt > 0) await input.context.sleep(FILTER_SETTLE_INTERVAL_MS);
    const liveUrl = await input.context.eval("location.href").catch(() => "");
    if (liveUrl !== input.expectedUrl) return null;
    latest = normalizeAlibaba1688FactorySearchSummary(
      await input.context.eval(ALIBABA_1688_FACTORY_SEARCH_PROBE_JS).catch(() => null),
      input.fallback
    );
    const signature = dimensionSignature(latest);
    const elapsed = attempt * FILTER_SETTLE_INTERVAL_MS;
    const dimensionsReady = dimensionsMatchUrl(latest, input.expectedUrl);
    const contentReady = latest.emptyResult === true || latest.visibleFactories.length > 0;
    if (!needsSettling && contentReady) return latest;
    if (elapsed >= (needsSettling ? FILTER_SETTLE_MIN_MS : 400) && signature === previousSignature && dimensionsReady && contentReady) return latest;
    previousSignature = signature;
  }
  return latest && dimensionsMatchUrl(latest, input.expectedUrl) ? latest : null;
}

// packages/tx/1688/factory-search/viewmodel.ts
var FACTORY_REFERENCE = {
  token: "@\u5DE5\u5382\u641C\u7D22\u7ED3\u679C",
  label: "\u5DE5\u5382\u641C\u7D22\u7ED3\u679C"
};
var FACTORY_PAGE_SIZE = 20;
function observedMaxPage2(data) {
  const collectedMaxPage = Math.max(1, ...data.collectedPages ?? []);
  return Math.max(1, data.currentPage, data.visitedMaxPage ?? 1, collectedMaxPage);
}
function exportPageCount2(data) {
  const requested = Math.max(ALIBABA_1688_FACTORY_DEFAULT_EXPORT_PAGES, observedMaxPage2(data));
  return Math.max(1, Math.min(
    ALIBABA_1688_FACTORY_MAX_EXPORT_PAGES,
    requested,
    data.totalPages ?? requested
  ));
}
function exportPageLabel(data) {
  const count = exportPageCount2(data);
  return count === 1 ? "\u7B2C 1 \u9875" : `\u524D ${count} \u9875`;
}
function visiblePageCount(data) {
  const count = observedMaxPage2(data);
  return Math.max(1, Math.min(count, data.totalPages ?? count));
}
function visiblePageLabel(data) {
  const count = visiblePageCount(data);
  return count === 1 ? "\u7B2C 1 \u9875" : `\u524D ${count} \u9875`;
}
function visibleFactoryCount(data) {
  return Math.min(FACTORY_PAGE_SIZE, Math.max(
    data.rawVisibleCount ?? 0,
    data.visibleFactories.length
  ));
}
function visibleScopeSummary(data) {
  const estimatedCount = visibleFactoryCount(data) * visiblePageCount(data);
  return `${visiblePageLabel(data)}\uFF0C\u7EA6 ${estimatedCount} \u5BB6\u5DE5\u5382`;
}
function actionPayload2(data) {
  return {
    keyword: data.keyword,
    filterScope: data.filterScope,
    sort: data.sort,
    dimensions: data.dimensions,
    currentPage: data.currentPage,
    visitedMaxPage: data.visitedMaxPage,
    totalPages: data.totalPages,
    collectedPages: data.collectedPages,
    maxPages: exportPageCount2(data),
    factories: data.visibleFactories
  };
}
function factoryResource(data) {
  const exportLabel = exportPageLabel(data);
  const resourceLabel = visiblePageLabel(data);
  const sortLabel = alibaba1688FactorySortLabel(data.sort);
  const maxPages = exportPageCount2(data);
  const action = {
    id: "export-factories",
    type: "export",
    label: "\u4E0B\u8F7D",
    capability: ALIBABA_1688_FACTORY_EXPORT_CAPABILITY,
    tooltip: `\u5BFC\u51FA${exportLabel}${sortLabel}\u5DE5\u5382\u4FE1\u606F`,
    payload: actionPayload2(data),
    defaultState: "ready",
    metadata: {
      cacheResourceKind: "1688-factory-search.factories.csv",
      // Completion belongs to the keyword/filter dataset, not to the page
      // range currently shown by the button. The existing result remains the
      // sole file for this scope until the user deletes it.
      cacheSourceIdentity: `scope:${data.filterScope}:sort:${data.sort}:factories`,
      cacheLabel: sortLabel,
      maxPages,
      readyTooltip: `\u70B9\u51FB\u4E0B\u8F7D${exportLabel}${sortLabel}\u5DE5\u5382\u4FE1\u606F`,
      runningLabel: "\u4E0B\u8F7D\u4E2D",
      runningMessage: `\u6B63\u5728\u8BFB\u53D6${exportLabel}${sortLabel}\u5DE5\u5382\u4FE1\u606F`,
      doneLabel: "\u9884\u89C8",
      doneTooltip: "\u5DE5\u5382 CSV \u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8",
      errorLabel: "\u91CD\u8BD5",
      initialProgress: 10
    }
  };
  return {
    id: "1688-factory-search:factories",
    title: `${sortLabel} x ${resourceLabel}`,
    type: "data-table",
    referenceToken: FACTORY_REFERENCE.token,
    previewable: true,
    actions: [action],
    metadata: {
      cardActionId: action.id,
      doneAction: "preview",
      count: data.visibleFactories.length
    }
  };
}
function filterConditionText(data) {
  if (data.dimensions.length === 0) return "";
  return data.dimensions.map((dimension) => `${dimension.name}\uFF1A${dimension.value}`).join("  \n");
}
function greeting2(data) {
  const count = visibleFactoryCount(data);
  const pageLabel4 = `\u7B2C ${Math.max(1, data.currentPage)} \u9875`;
  const overview = data.keyword ? `\u5DF2\u7ECF\u5E2E\u4F60\u770B\u8FC7\u5173\u952E\u8BCD\u300C**${data.keyword}**\u300D\u7684\u5DE5\u5382\u641C\u7D22${pageLabel4}\u4E86${count ? `\uFF0C\u5F53\u524D\u8BFB\u53D6\u5230 ${count} \u5BB6\u5DE5\u5382\u3002` : "\u3002"}` : `\u5DF2\u7ECF\u5E2E\u4F60\u770B\u8FC7\u5F53\u524D 1688 \u627E\u5DE5\u5382\u641C\u7D22\u9875\u4E86${count ? `\uFF0C\u5F53\u524D\u8BFB\u53D6\u5230 ${count} \u5BB6\u5DE5\u5382\u3002` : "\u3002"}`;
  return filterConditionText(data) ? `${overview}

${filterConditionText(data)}` : overview;
}
function buildAlibaba1688FactorySearchResult(input) {
  const keyword = input.data.keyword.trim();
  const entityKey = keyword ? `1688:factory-search:${keyword}` : "1688:factory-search:page";
  const datasetKey2 = `${entityKey}:scope:${input.data.filterScope}:sort:${input.data.sort}`;
  const resource4 = factoryResource(input.data);
  const firstFactory = input.data.visibleFactories[0];
  const coverImage = input.data.coverImage ?? input.data.visibleFactories.find((item) => item.mainImage)?.mainImage;
  const info = keyword ? {
    goodsSearch: {
      title: `\u641C\u7D22\u5173\u952E\u8BCD ${keyword} \u7684\u5DE5\u5382`,
      keyword,
      image: coverImage ? { url: coverImage, alt: firstFactory?.company || keyword } : void 0,
      tags: [visibleScopeSummary(input.data)]
    }
  } : { title: "1688 \u627E\u5DE5\u5382\u641C\u7D22\u9875", tags: [] };
  const viewModel = {
    schemaVersion: 1,
    site: "1688",
    platform: "1688",
    module: "alibaba1688.factory-search",
    pageType: "search",
    identity: {
      key: entityKey,
      // Each filter dataset gets its own local SidePanel draft/conversation.
      // This lets background navigation keep the old panel visible while the
      // next dataset is read, then atomically switch both the card and greeting
      // instead of retaining the previous filter's seeded message.
      stableKey: datasetKey2,
      displayKey: keyword || "1688 \u627E\u5DE5\u5382",
      sourceUrl: input.url,
      sourceTitle: input.title || input.data.pageTitle || void 0,
      entityType: "search",
      entityId: keyword || void 0
    },
    scope: {
      entityKey,
      datasetKey: datasetKey2,
      pageKey: `page=${input.data.currentPage}`,
      cacheKey: datasetKey2
    },
    refreshPolicy: {
      entityChange: "preserve-conversation",
      datasetChange: "replace-resources",
      pageChange: "append-resources",
      urlChange: "refresh",
      contentChange: "refresh"
    },
    interaction: { composerEnabled: true },
    resources: [resource4],
    card: {
      title: "\u5DE5\u5382\u4FE1\u606F",
      info,
      sections: [{
        kind: "resources",
        id: "1688-factory-search-resources",
        title: "\u8D44\u6E90/\u6570\u636E",
        resourceIds: [resource4.id]
      }]
    },
    suggestions: [
      {
        id: "1688-factory-search-strength",
        label: "\u5206\u6790\u5DE5\u5382\u5B9E\u529B",
        prompt: "\u8BF7\u57FA\u4E8E\u5F53\u524D\u5DE5\u5382\u5217\u8868\uFF0C\u4ECE\u7ECF\u8425\u5E74\u9650\u3001\u5DE5\u5382\u89C4\u6A21\u3001\u54CD\u5E94\u7387\u3001\u5C65\u7EA6\u7387\u3001\u56DE\u5934\u7387\u3001\u8BA4\u8BC1\u548C\u52A0\u5DE5\u80FD\u529B\u7B49\u7EF4\u5EA6\u5206\u6790\u5DE5\u5382\u5B9E\u529B\uFF0C\u5E76\u5217\u51FA\u503C\u5F97\u4F18\u5148\u8054\u7CFB\u7684\u5DE5\u5382\u53CA\u7406\u7531\u3002 @\u5DE5\u5382\u641C\u7D22\u7ED3\u679C",
        requiredResources: [{ resourceId: resource4.id }]
      },
      {
        id: "1688-factory-search-shortlist",
        label: "\u7B5B\u9009\u5408\u4F5C\u5DE5\u5382",
        prompt: "\u8BF7\u57FA\u4E8E\u5F53\u524D\u5DE5\u5382\u5217\u8868\uFF0C\u7B5B\u9009\u9002\u5408\u8FDB\u4E00\u6B65\u6253\u6837\u6216\u8BE2\u76D8\u7684\u5019\u9009\u5DE5\u5382\uFF0C\u8BF4\u660E\u5404\u81EA\u4F18\u52BF\u3001\u9700\u8981\u6838\u5B9E\u7684\u98CE\u9669\u70B9\u548C\u5EFA\u8BAE\u8BE2\u95EE\u7684\u95EE\u9898\u3002 @\u5DE5\u5382\u641C\u7D22\u7ED3\u679C",
        requiredResources: [{ resourceId: resource4.id }]
      }
    ],
    references: [{ ...FACTORY_REFERENCE, resourceId: resource4.id }],
    message: greeting2(input.data)
  };
  return { data: input.data, viewModel };
}

// packages/tx/1688/factory-search/passive-observation.ts
var ALIBABA_1688_FACTORY_RESULTS_OBSERVATION = {
  id: "1688-factory-search-results",
  mode: "network-response",
  lifecycle: "page",
  request: {
    urlIncludes: ["mtop.relationrecommend.wirelessrecommend.recommend"]
  },
  captureBody: true
};
var ALIBABA_1688_FACTORY_FILTER_STATE_OBSERVATION = {
  id: "1688-factory-search-filter-state",
  mode: "poll",
  lifecycle: "sidepanel",
  intervalMs: 500,
  runImmediately: true
};
var ALIBABA_1688_FACTORY_CACHE_REFRESH_SIGNAL_PREFIX = "DABI_1688_FACTORY_CACHE_REFRESH:";
var ALIBABA_1688_FACTORY_CACHE_REFRESH_SIGNAL_JS = `console.info('${ALIBABA_1688_FACTORY_CACHE_REFRESH_SIGNAL_PREFIX}' + Date.now())`;
var ALIBABA_1688_FACTORY_CACHE_REFRESH_OBSERVATION = {
  id: "1688-factory-search-cache-refresh",
  mode: "dom-signal",
  lifecycle: "page",
  installScript: "void 0",
  signalPrefix: ALIBABA_1688_FACTORY_CACHE_REFRESH_SIGNAL_PREFIX
};
var alibaba1688FactorySearchObservations = [
  ALIBABA_1688_FACTORY_RESULTS_OBSERVATION,
  ALIBABA_1688_FACTORY_FILTER_STATE_OBSERVATION,
  ALIBABA_1688_FACTORY_CACHE_REFRESH_OBSERVATION
];
var latestByTab = /* @__PURE__ */ new Map();
var latestRefreshByTab2 = /* @__PURE__ */ new Map();
var visitedMaxPageByDataset = /* @__PURE__ */ new Map();
var CACHE_LIMIT2 = 40;
function observationKey3(context) {
  return context.tabId == null ? context.pageIdentitySeed ?? context.pageIdentity ?? context.url : `tab:${context.tabId}`;
}
function observationDatasetKey(input) {
  return `${observationKey3(input.context)}\0${input.keyword}\0${input.filterScope}`;
}
function rememberAlibaba1688FactoryVisitedPage(input) {
  const page = positiveInteger8(input.page) ?? 1;
  if (!input.keyword) return page;
  const key = observationDatasetKey(input);
  const maxPage = Math.max(page, visitedMaxPageByDataset.get(key) ?? 1);
  visitedMaxPageByDataset.delete(key);
  visitedMaxPageByDataset.set(key, maxPage);
  while (visitedMaxPageByDataset.size > CACHE_LIMIT2) {
    const oldest = visitedMaxPageByDataset.keys().next().value;
    if (oldest == null) break;
    visitedMaxPageByDataset.delete(oldest);
  }
  return maxPage;
}
function positiveInteger8(value) {
  const number4 = Math.floor(Number(value));
  return Number.isFinite(number4) && number4 > 0 ? number4 : void 0;
}
function decodeBody3(bodyText, base64Encoded) {
  const text13 = base64Encoded ? import_node_buffer3.Buffer.from(bodyText ?? "", "base64").toString("utf8") : bodyText ?? "";
  const trimmed = text13.trim();
  const jsonp = /^[^(]+\(([\s\S]*)\)\s*;?$/u.exec(trimmed);
  for (const candidate of [trimmed, jsonp?.[1]]) {
    if (!candidate) continue;
    try {
      return JSON.parse(candidate);
    } catch {
    }
  }
  return null;
}
function parseRequestParams2(requestUrl) {
  const dataText = requestUrl.searchParams.get("data");
  if (!dataText) return null;
  try {
    const data = alibaba1688FactoryRecord(JSON.parse(dataText));
    return typeof data?.params === "string" ? alibaba1688FactoryRecord(JSON.parse(data.params)) : alibaba1688FactoryRecord(data?.params);
  } catch {
    return null;
  }
}
var FILTER_DIMENSION_PARAM_KEYS = [
  "postCategoryId",
  "featurePair",
  "city",
  "province"
];
function filterScopeParams(filterScope) {
  try {
    const entries = JSON.parse(filterScope);
    if (!Array.isArray(entries)) return /* @__PURE__ */ new Map();
    return new Map(entries.filter((entry) => Array.isArray(entry) && entry.length === 2 && typeof entry[0] === "string").map(([key, value]) => [key, alibaba1688FactoryCleanString(value)]));
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function normalizedFilterParam(key, value) {
  const cleaned = alibaba1688FactoryCleanString(value);
  if (key !== "postCategoryId" && key !== "featurePair") return cleaned;
  return cleaned.split(/[;,]/u).map(alibaba1688FactoryCleanString).filter(Boolean).sort().join(",");
}
function normalizedSort(params) {
  const value = (key) => params instanceof Map ? params.get(key) : params[key];
  if (alibaba1688FactoryCleanString(value("sortType")).toLowerCase() !== "lookback") {
    return "default";
  }
  return alibaba1688FactoryCleanString(value("descendOrder")).toLowerCase() === "true" ? "lookback" : "invalid";
}
function requestMatchesFilterScope(params, filterScope) {
  const expected = filterScopeParams(filterScope);
  return FILTER_DIMENSION_PARAM_KEYS.every((key) => normalizedFilterParam(key, params[key]) === normalizedFilterParam(key, expected.get(key))) && normalizedSort(params) === normalizedSort(expected);
}
function matchesAlibaba1688FactoryRequestScope(input) {
  let requestUrl;
  try {
    requestUrl = new URL(input.requestUrl);
  } catch {
    return false;
  }
  if (!/mtop\.relationrecommend\.wirelessrecommend\.recommend/iu.test(
    requestUrl.searchParams.get("api") ?? requestUrl.href
  )) return false;
  const params = parseRequestParams2(requestUrl);
  if (alibaba1688FactoryCleanString(params?.method) !== "getCompanyList") return false;
  const expectedFilterScope = alibaba1688FactoryCleanString(input.expectedFilterScope);
  return !expectedFilterScope || Boolean(params && requestMatchesFilterScope(params, expectedFilterScope));
}
function extractAlibaba1688ObservedFactoryPage(input) {
  let requestUrl;
  try {
    requestUrl = new URL(input.requestUrl);
  } catch {
    return null;
  }
  if (!matchesAlibaba1688FactoryRequestScope({
    requestUrl: input.requestUrl,
    expectedFilterScope: input.expectedFilterScope
  })) return null;
  const params = parseRequestParams2(requestUrl);
  const expectedFilterScope = alibaba1688FactoryCleanString(input.expectedFilterScope);
  const filterScope = expectedFilterScope || "[]";
  const page = positiveInteger8(params?.beginPage) ?? 1;
  const body = alibaba1688FactoryRecord(decodeBody3(input.bodyText, input.base64Encoded));
  const responseData = alibaba1688FactoryRecord(body?.data);
  const responsePayload = alibaba1688FactoryRecord(responseData?.data);
  const offer = alibaba1688FactoryRecord(responsePayload?.OFFER);
  const list = Array.isArray(offer?.companyWithOfferLists) ? offer.companyWithOfferLists : [];
  const factories = dedupeAlibaba1688Factories(list.map((item) => normalizeAlibaba1688FactoryItem(item, page)).filter((item) => item !== null));
  if (factories.length === 0) return null;
  const keyword = alibaba1688FactoryCleanString(input.expectedKeyword);
  if (!keyword) return null;
  const totalPages = positiveInteger8(offer?.pageCount);
  const sessionId = alibaba1688FactoryCleanString(responseData?.sessionId);
  const scopeKey = alibaba1688FactoryRequestScopeKey(requestUrl.toString());
  if (!scopeKey) return null;
  return {
    keyword,
    filterScope,
    scopeKey,
    snapshot: {
      page,
      factories,
      ...totalPages === void 0 ? {} : { totalPages },
      ...sessionId ? { sessionId } : {}
    }
  };
}
function touchState(key, state) {
  latestByTab.delete(key);
  latestByTab.set(key, state);
  while (latestByTab.size > CACHE_LIMIT2) {
    const oldest = latestByTab.keys().next().value;
    if (oldest == null) break;
    latestByTab.delete(oldest);
  }
}
function summarySignature2(data) {
  return JSON.stringify({
    filterScope: data.filterScope,
    sort: data.sort,
    dimensions: data.dimensions,
    currentPage: data.currentPage,
    totalPages: data.totalPages,
    emptyResult: data.emptyResult,
    rawVisibleCount: data.rawVisibleCount,
    collectedPages: data.collectedPages,
    factories: data.visibleFactories.map((factory) => [factory.factoryId, factory.company])
  });
}
function dataWithObservedPage(context, data) {
  const visitedMaxPage = rememberAlibaba1688FactoryVisitedPage({
    context,
    keyword: data.keyword,
    filterScope: data.filterScope,
    page: data.currentPage
  });
  if (data.emptyResult === true) {
    return {
      ...data,
      visitedMaxPage,
      rawVisibleCount: 0,
      visibleFactories: [],
      collectedPages: []
    };
  }
  return {
    ...data,
    visitedMaxPage,
    collectedPages: getAlibaba1688ObservedFactoryPages({
      context,
      keyword: data.keyword,
      filterScope: data.filterScope
    }),
    // The page-applied offerList is authoritative for the visible summary.
    // A raw response can include an extra hidden/ad item that is valid for the
    // export cache but must not inflate the card or greeting count.
    visibleFactories: data.visibleFactories.length ? data.visibleFactories : getAlibaba1688ObservedFactories({
      context,
      keyword: data.keyword,
      filterScope: data.filterScope,
      page: data.currentPage
    })
  };
}
function touchRefresh2(key, state) {
  latestRefreshByTab2.delete(key);
  latestRefreshByTab2.set(key, state);
  while (latestRefreshByTab2.size > CACHE_LIMIT2) {
    const oldest = latestRefreshByTab2.keys().next().value;
    if (oldest == null) break;
    latestRefreshByTab2.delete(oldest);
  }
}
function remember2(context, observed) {
  const key = observationKey3(context);
  const previous = latestByTab.get(key);
  const reset = !previous || previous.keyword !== observed.keyword || previous.filterScope !== observed.filterScope;
  const state = reset ? {
    keyword: observed.keyword,
    filterScope: observed.filterScope,
    scopeKey: observed.scopeKey,
    pages: /* @__PURE__ */ new Map()
  } : previous;
  state.scopeKey = observed.scopeKey;
  state.pages.set(observed.snapshot.page, observed.snapshot);
  touchState(key, state);
  return state;
}
function getAlibaba1688ObservedFactoryPageCache(input) {
  const state = latestByTab.get(observationKey3(input.context));
  if (!state || state.keyword !== input.keyword || state.filterScope !== input.filterScope) return null;
  return {
    scopeKey: state.scopeKey,
    pages: Array.from(state.pages.values()).sort((left, right) => left.page - right.page)
  };
}
function getAlibaba1688ObservedFactoryPages(input) {
  return getAlibaba1688ObservedFactoryPageCache(input)?.pages.map((page) => page.page) ?? [];
}
function getAlibaba1688ObservedFactories(input) {
  return getAlibaba1688ObservedFactoryPageCache(input)?.pages.find((snapshot) => snapshot.page === input.page)?.factories ?? [];
}
function recordAlibaba1688FactoryPages(input) {
  if (!input.keyword || !input.scopeKey) return;
  const key = observationKey3(input.context);
  const previous = latestByTab.get(key);
  const reset = !previous || previous.keyword !== input.keyword || previous.filterScope !== input.filterScope;
  const state = reset ? {
    keyword: input.keyword,
    filterScope: input.filterScope,
    scopeKey: input.scopeKey,
    pages: /* @__PURE__ */ new Map()
  } : previous;
  state.scopeKey = input.scopeKey;
  for (const snapshot of input.pages) {
    if (snapshot.page <= 0 || snapshot.factories.length === 0) continue;
    state.pages.set(snapshot.page, {
      ...snapshot,
      factories: dedupeAlibaba1688Factories(snapshot.factories)
    });
  }
  touchState(key, state);
}
async function observeAlibaba1688FactorySearch(context) {
  if (context.event.mode !== "network-response" && context.event.mode !== "poll" && context.event.mode !== "dom-signal") return null;
  const liveUrl = await context.eval("location.href").catch(() => context.url);
  const refreshKey = observationKey3(context);
  if (context.event.mode === "poll") {
    const previousRefresh = latestRefreshByTab2.get(refreshKey);
    if (!previousRefresh || previousRefresh.url !== liveUrl) {
      touchRefresh2(refreshKey, { url: liveUrl, signature: "" });
      return null;
    }
  }
  const fallback = {
    keyword: alibaba1688FactorySearchKeywordFromUrl(liveUrl),
    pageTitle: context.title ?? "",
    filterScope: alibaba1688FactorySearchScopeKeyFromUrl(liveUrl),
    sort: alibaba1688FactorySearchSortFromUrl(liveUrl),
    dimensions: []
  };
  if (context.event.mode === "dom-signal") {
    if (!context.event.message.startsWith(ALIBABA_1688_FACTORY_CACHE_REFRESH_SIGNAL_PREFIX)) return null;
    const data2 = dataWithObservedPage(
      context,
      normalizeAlibaba1688FactorySearchSummary(
        await context.eval(ALIBABA_1688_FACTORY_SEARCH_PROBE_JS).catch(() => null),
        fallback
      )
    );
    touchRefresh2(refreshKey, { url: liveUrl, signature: summarySignature2(data2) });
    return buildAlibaba1688FactorySearchResult({ data: data2, url: liveUrl, title: context.title });
  }
  if (context.event.mode === "poll" && latestRefreshByTab2.get(refreshKey)?.signature) {
    const quickData = dataWithObservedPage(
      context,
      normalizeAlibaba1688FactorySearchSummary(
        await context.eval(ALIBABA_1688_FACTORY_SEARCH_PROBE_JS).catch(() => null),
        fallback
      )
    );
    if (summarySignature2(quickData) === latestRefreshByTab2.get(refreshKey)?.signature) return null;
  }
  const stableData = await readStableAlibaba1688FactorySearchSummary({
    context,
    expectedUrl: liveUrl,
    fallback
  });
  if (!stableData) return null;
  let data = normalizeAlibaba1688FactorySearchSummary(stableData, fallback);
  data.visitedMaxPage = rememberAlibaba1688FactoryVisitedPage({
    context,
    keyword: data.keyword,
    filterScope: data.filterScope,
    page: data.currentPage
  });
  if (context.event.mode === "poll") {
    data = dataWithObservedPage(context, data);
    const signature = summarySignature2(data);
    if (latestRefreshByTab2.get(refreshKey)?.signature === signature) return null;
    touchRefresh2(refreshKey, { url: liveUrl, signature });
    return buildAlibaba1688FactorySearchResult({ data, url: liveUrl, title: context.title });
  }
  if (data.emptyResult === true) {
    if (!matchesAlibaba1688FactoryRequestScope({
      requestUrl: context.event.request.url,
      expectedFilterScope: data.filterScope
    })) return null;
    data = {
      ...data,
      rawVisibleCount: 0,
      visibleFactories: [],
      collectedPages: []
    };
    touchRefresh2(refreshKey, { url: liveUrl, signature: summarySignature2(data) });
    return buildAlibaba1688FactorySearchResult({ data, url: liveUrl, title: context.title });
  }
  const observed = extractAlibaba1688ObservedFactoryPage({
    requestUrl: context.event.request.url,
    bodyText: context.event.bodyText,
    base64Encoded: context.event.base64Encoded,
    expectedKeyword: data.keyword,
    expectedFilterScope: data.filterScope
  });
  if (!observed) return null;
  const state = remember2(context, observed);
  if (data.currentPage !== observed.snapshot.page) return null;
  if (data.keyword !== observed.keyword) return null;
  data = {
    ...data,
    collectedPages: Array.from(state.pages.keys()).sort((left, right) => left - right),
    // The rendered list is authoritative for the visible page. Merging an
    // export-time response can double the displayed count when 1688 uses a
    // different result session for that request.
    visibleFactories: data.visibleFactories.length ? data.visibleFactories : observed.snapshot.factories,
    totalPages: data.totalPages ?? observed.snapshot.totalPages
  };
  touchRefresh2(refreshKey, { url: liveUrl, signature: summarySignature2(data) });
  return buildAlibaba1688FactorySearchResult({ data, url: liveUrl, title: context.title });
}

// packages/tx/1688/factory-search/action-handler.ts
var Alibaba1688FactoryActionError = class extends Error {
  constructor(errorCode, message) {
    super(message);
    this.errorCode = errorCode;
  }
};
var actionCollectionCache = /* @__PURE__ */ new Map();
var ACTION_CACHE_LIMIT2 = 40;
function record11(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function cleanString(value) {
  return value == null ? "" : String(value).trim();
}
function safeSegment4(value, fallback) {
  const cleaned = value.trim().replace(/[\\/:*?"<>|]/gu, "").replace(/[\s.]+$/gu, "").replace(/^[\s.]+/gu, "").slice(0, 120);
  return cleaned || fallback;
}
function dateStamp4(date = /* @__PURE__ */ new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}
function dimensionsText(data) {
  return data.dimensions.map((dimension) => `${dimension.name}-${dimension.value}`).join("_");
}
function outputGroup2(data) {
  const dimensionSuffix = dimensionsText(data) ? `-${safeSegment4(dimensionsText(data), "\u7B5B\u9009\u7EF4\u5EA6")}` : "";
  return [
    "1688",
    "\u641C\u7D22",
    `${safeSegment4(data.keyword, "\u5DE5\u5382")}-\u627E\u5DE5\u5382-${alibaba1688FactorySortLabel(data.sort)}${dimensionSuffix}`,
    dateStamp4()
  ].join("/");
}
function targetPageCount2(payload, initialData) {
  const observedMax = Math.max(
    1,
    initialData.currentPage,
    initialData.visitedMaxPage ?? 1,
    Math.floor(Number(payload?.visitedMaxPage) || 0)
  );
  const requested = Math.max(
    ALIBABA_1688_FACTORY_DEFAULT_EXPORT_PAGES,
    observedMax,
    Math.floor(Number(payload?.maxPages) || 0)
  );
  return Math.max(1, Math.min(
    ALIBABA_1688_FACTORY_MAX_EXPORT_PAGES,
    requested,
    initialData.totalPages ?? requested
  ));
}
function pageLabel3(pageCount) {
  return pageCount === 1 ? "\u7B2C 1 \u9875" : `\u524D ${pageCount} \u9875`;
}
function cacheKey2(context, keyword, scopeKey) {
  const pageKey = context.tabId == null ? context.url : `tab:${context.tabId}`;
  return `${pageKey}|${keyword}|${scopeKey}`;
}
function rememberCollection(context, prepared) {
  const key = cacheKey2(context, prepared.initialData.keyword, prepared.scopeKey);
  actionCollectionCache.delete(key);
  actionCollectionCache.set(key, prepared);
  while (actionCollectionCache.size > ACTION_CACHE_LIMIT2) {
    const oldest = actionCollectionCache.keys().next().value;
    if (oldest == null) break;
    actionCollectionCache.delete(oldest);
  }
}
function mergeSnapshots(...groups) {
  const pages = /* @__PURE__ */ new Map();
  for (const snapshot of groups.flatMap((group) => group ?? [])) {
    const previous = pages.get(snapshot.page);
    pages.set(snapshot.page, {
      page: snapshot.page,
      factories: dedupeAlibaba1688Factories([
        ...previous?.factories ?? [],
        ...snapshot.factories
      ]),
      ...snapshot.totalPages ?? previous?.totalPages ? {
        totalPages: snapshot.totalPages ?? previous?.totalPages
      } : {},
      ...snapshot.sessionId ?? previous?.sessionId ? {
        sessionId: snapshot.sessionId ?? previous?.sessionId
      } : {}
    });
  }
  return Array.from(pages.values()).sort((left, right) => left.page - right.page);
}
function actionError(error) {
  const raw = record11(error);
  const message = error instanceof Error ? error.message : cleanString(error);
  const code = cleanString(raw?.code);
  if (code) return new Alibaba1688FactoryActionError(code, message || "1688 \u5DE5\u5382\u91C7\u96C6\u5931\u8D25");
  if (/安全验证|验证码|滑块|访问过于频繁/u.test(message)) {
    return new Alibaba1688FactoryActionError("ALIBABA_1688_SECURITY_VERIFICATION_REQUIRED", message);
  }
  if (/原生工厂搜索请求|MTop 运行时/u.test(message)) {
    return new Alibaba1688FactoryActionError("ALIBABA_1688_FACTORY_RUNTIME_MISSING", message);
  }
  return new Alibaba1688FactoryActionError(
    "ALIBABA_1688_FACTORY_MULTI_PAGE_FAILED",
    message || "1688 \u591A\u9875\u5DE5\u5382\u91C7\u96C6\u5931\u8D25"
  );
}
async function prepareCollection2(context) {
  const payload = record11(context.payload);
  let initialData;
  try {
    initialData = normalizeAlibaba1688FactorySearchSummary(
      await (0, import_plugins14.evalPage)(ALIBABA_1688_FACTORY_SEARCH_PROBE_JS, { timeoutMs: 15e3 }),
      {
        keyword: cleanString(payload?.keyword),
        pageTitle: context.title ?? "",
        sort: alibaba1688FactorySearchSortFromUrl(context.url)
      }
    );
  } catch (error) {
    throw new Alibaba1688FactoryActionError(
      "ALIBABA_1688_FACTORY_READ_FAILED",
      error instanceof Error ? error.message : "1688 \u5DE5\u5382\u641C\u7D22\u9875\u8BFB\u53D6\u5931\u8D25"
    );
  }
  if (!initialData.keyword) {
    throw new Alibaba1688FactoryActionError("ALIBABA_1688_FACTORY_KEYWORD_MISSING", "\u6CA1\u6709\u8BFB\u53D6\u5230\u5DE5\u5382\u641C\u7D22\u5173\u952E\u8BCD");
  }
  initialData.visitedMaxPage = rememberAlibaba1688FactoryVisitedPage({
    context,
    keyword: initialData.keyword,
    filterScope: initialData.filterScope,
    page: Math.max(initialData.currentPage, Math.floor(Number(payload?.visitedMaxPage) || 0))
  });
  const observed = getAlibaba1688ObservedFactoryPageCache({
    context,
    keyword: initialData.keyword,
    filterScope: initialData.filterScope
  });
  initialData.collectedPages = observed?.pages.map((page) => page.page) ?? initialData.collectedPages;
  const maxPages = targetPageCount2(payload, initialData);
  const scopeKey = observed?.scopeKey || alibaba1688FactorySearchScopeKeyFromUrl(context.url);
  const cached = actionCollectionCache.get(cacheKey2(context, initialData.keyword, scopeKey));
  if (cached?.targetPageCount === maxPages) return { ...cached, cacheHit: true };
  const payloadFactories = Array.isArray(payload?.factories) ? normalizeAlibaba1688FactorySearchSummary({
    keyword: initialData.keyword,
    currentPage: initialData.currentPage,
    visibleFactories: payload.factories
  }, { keyword: initialData.keyword, pageTitle: initialData.pageTitle }).visibleFactories : [];
  const currentFactories = dedupeAlibaba1688Factories([
    ...initialData.visibleFactories,
    ...payloadFactories
  ]);
  const currentSnapshot = initialData.filterScope === "[]" && initialData.emptyResult !== true && initialData.currentPage === 1 && initialData.currentPage <= maxPages && currentFactories.length ? [{
    page: initialData.currentPage,
    factories: currentFactories,
    ...initialData.totalPages ? { totalPages: initialData.totalPages } : {}
  }] : [];
  const cachedPages = mergeSnapshots(currentSnapshot, observed?.pages).filter((snapshot) => snapshot.page <= maxPages);
  let publishedPage = Math.max(
    1,
    initialData.currentPage,
    initialData.visitedMaxPage ?? 1,
    ...cachedPages.map((snapshot) => snapshot.page)
  );
  const recordCompletedPage = async (snapshot) => {
    if (!snapshot?.factories.length) return;
    recordAlibaba1688FactoryPages({
      context,
      keyword: initialData.keyword,
      filterScope: initialData.filterScope,
      scopeKey,
      pages: [snapshot]
    });
    if (snapshot.page <= publishedPage) return;
    publishedPage = snapshot.page;
    await (0, import_plugins14.evalPage)(ALIBABA_1688_FACTORY_CACHE_REFRESH_SIGNAL_JS, { timeoutMs: 5e3 }).catch(() => void 0);
  };
  const collection = await collectAlibaba1688FactoryPages({
    keyword: initialData.keyword,
    maxPages,
    expectedRequestScopeKey: observed?.scopeKey,
    cachedPages,
    async onProgress(progress) {
      const completed = progress.stage === "completed" ? progress.page : progress.page - 1;
      const ratio = Math.max(0, Math.min(1, completed / Math.max(1, progress.maxPages)));
      (0, import_plugins14.updateActionStatus)({
        phase: "running",
        progress: Math.round(12 + ratio * 72),
        message: progress.stage === "requesting" ? `\u6B63\u5728\u8BFB\u53D6\u7B2C ${progress.page}/${progress.maxPages} \u9875\u5DE5\u5382\u4FE1\u606F` : `\u5DF2\u8BFB\u53D6 ${progress.itemCount} \u5BB6\u5DE5\u5382`
      });
      if (progress.stage === "completed") {
        await recordCompletedPage(progress.completedPageSnapshot);
      }
    }
  });
  recordAlibaba1688FactoryPages({
    context,
    keyword: initialData.keyword,
    filterScope: initialData.filterScope,
    scopeKey,
    pages: collection.pages
  });
  const prepared = {
    initialData,
    scopeKey,
    targetPageCount: collection.requestedPages,
    collection
  };
  rememberCollection(context, prepared);
  return { ...prepared, cacheHit: false };
}
function factoriesTable(data, factories) {
  const columns = [
    { key: "sequence", header: "\u5E8F\u53F7", format: "integer" },
    { key: "factoryId", header: "\u5DE5\u5382ID", format: "text" },
    { key: "company", header: "\u5DE5\u5382\u540D\u79F0", format: "text" },
    { key: "city", header: "\u6240\u5728\u5730\u533A", format: "text" },
    { key: "mainCategories", header: "\u4E3B\u8425\u54C1\u7C7B", format: "text", joinWith: "\u3001" },
    { key: "yearsOnPlatform", header: "\u7ECF\u8425\u5E74\u9650", format: "integer" },
    { key: "factoryType", header: "\u5DE5\u5382\u7C7B\u578B", format: "text" },
    { key: "factoryArea", header: "\u5DE5\u5382\u9762\u79EF(\u33A1)", format: "number", decimals: 0 },
    { key: "employeeScale", header: "\u5458\u5DE5\u89C4\u6A21", format: "text" },
    { key: "responseRate", header: "\u54CD\u5E94\u7387", format: "percent", decimals: 0 },
    { key: "fulfillmentRate", header: "\u5C65\u7EA6\u7387", format: "percent", decimals: 0 },
    { key: "repurchaseRate", header: "\u56DE\u5934\u7387", format: "percent", decimals: 0 },
    { key: "buyerIntentCount", header: "\u610F\u5411\u4E70\u5BB6", format: "integer" },
    { key: "tradeValue", header: "\u8FD13\u4E2A\u6708\u6210\u4EA4", format: "integer" },
    { key: "factoryLevel", header: "\u5236\u9020\u7B49\u7EA7", format: "text" },
    { key: "qualificationTags", header: "\u8BA4\u8BC1\u4E0E\u52A0\u5DE5\u80FD\u529B", format: "text", joinWith: "\u3001" },
    { key: "occupyType", header: "\u4F4D\u7F6E\u7C7B\u578B", format: "text" },
    { key: "sourcePage", header: "\u9875\u9762\u9875\u7801", format: "integer" },
    { key: "mainImage", header: "\u5DE5\u5382\u4E3B\u56FE", format: "text" },
    { key: "factoryUrl", header: "\u5DE5\u5382\u94FE\u63A5", format: "text" },
    { key: "loginId", header: "\u65FA\u65FAID", format: "text" },
    { key: "keyword", header: "\u641C\u7D22\u5173\u952E\u8BCD", format: "text" },
    { key: "dimensions", header: "\u7EF4\u5EA6", format: "text" }
  ];
  const dimensionValue2 = data.dimensions.map((dimension) => `${dimension.name}\uFF1A${dimension.value}`).join("\uFF1B");
  return {
    fileName: [
      safeSegment4(data.keyword, "1688\u5DE5\u5382"),
      "\u5DE5\u5382\u5217\u8868",
      alibaba1688FactorySortLabel(data.sort),
      ...dimensionsText(data) ? [safeSegment4(dimensionsText(data), "\u7B5B\u9009\u7EF4\u5EA6")] : []
    ].join("_") + ".csv",
    columns,
    rows: factories.map((factory, index) => ({
      sequence: index + 1,
      ...factory,
      keyword: data.keyword,
      dimensions: dimensionValue2
    }))
  };
}
async function exportFactories(context) {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  const payload = record11(context.payload);
  const requestedSortLabel = alibaba1688FactorySortLabel(
    cleanString(payload?.sort) === "lookback" ? "lookback" : "default"
  );
  (0, import_plugins14.updateActionStatus)({
    phase: "running",
    progress: 8,
    message: `\u6B63\u5728\u51C6\u5907\u5BFC\u51FA\u524D ${Math.max(ALIBABA_1688_FACTORY_DEFAULT_EXPORT_PAGES, Number(payload?.maxPages) || 0)} \u9875${requestedSortLabel}\u5DE5\u5382\u4FE1\u606F`
  });
  let prepared;
  try {
    prepared = await prepareCollection2(context);
  } catch (error) {
    const failure = actionError(error);
    return {
      status: "error",
      runId,
      errorCode: failure.errorCode,
      message: failure.message
    };
  }
  const label = pageLabel3(prepared.targetPageCount);
  const { factories, pageItems } = prepared.collection;
  (0, import_plugins14.updateActionStatus)({
    phase: "running",
    progress: 88,
    message: `\u5DF2\u83B7\u53D6 ${factories.length} \u5BB6\u5DE5\u5382\uFF0C\u6B63\u5728\u751F\u6210\u6587\u4EF6`
  });
  const saved = await (0, import_plugins14.saveCSV)({
    path: outputGroup2(prepared.initialData),
    tables: [factoriesTable(prepared.initialData, factories)],
    resourceCacheMetadata: {
      keyword: prepared.initialData.keyword,
      filterScope: prepared.initialData.filterScope,
      dimensions: prepared.initialData.dimensions,
      sort: alibaba1688FactorySortLabel(prepared.initialData.sort),
      sourcePages: Array.from(pageItems.keys()),
      maxPages: prepared.targetPageCount,
      totalPages: prepared.initialData.totalPages ?? null,
      pageCounts: Object.fromEntries(Array.from(pageItems.entries()).map(([page, items]) => [page, items.length])),
      requestCount: prepared.cacheHit ? 0 : prepared.collection.requestCount,
      count: factories.length
    }
  });
  if (!saved.ok || saved.saved.length === 0) {
    return {
      status: "error",
      runId,
      errorCode: "CSV_SAVE_FAILED",
      message: saved.message || "1688 \u5DE5\u5382 CSV \u4FDD\u5B58\u5931\u8D25"
    };
  }
  return {
    status: "done",
    runId,
    progress: 100,
    count: factories.length,
    collectedCount: factories.length,
    outputFiles: saved.saved.map((item) => item.path),
    fileIds: saved.saved.map((item) => item.fileId),
    dataDir: saved.dataDir,
    message: `\u5DF2\u5BFC\u51FA${label}${alibaba1688FactorySortLabel(prepared.initialData.sort)} ${factories.length} \u5BB6\u5DE5\u5382`,
    context: {
      keyword: prepared.initialData.keyword,
      sourcePages: Array.from(pageItems.keys()),
      pageCounts: Object.fromEntries(Array.from(pageItems.entries()).map(([page, items]) => [page, items.length])),
      collectionRounds: prepared.cacheHit ? 0 : prepared.collection.requestCount
    }
  };
}
async function runAlibaba1688FactorySearchAction(context) {
  if (context.capability === ALIBABA_1688_FACTORY_EXPORT_CAPABILITY) return exportFactories(context);
  return {
    status: "error",
    runId: `sidepanel-action:${context.capability}:${Date.now()}`,
    errorCode: "UNSUPPORTED_ACTION",
    message: `\u4E0D\u652F\u6301\u7684 1688 \u5DE5\u5382\u641C\u7D22\u52A8\u4F5C\uFF1A${context.capability}`
  };
}

// packages/tx/1688/factory-search/index.ts
var alibaba1688FactorySearchPage = {
  id: "builtin:1688-factory-search",
  match: matchAlibaba1688FactorySearch,
  actions: {
    [ALIBABA_1688_FACTORY_EXPORT_CAPABILITY]: runAlibaba1688FactorySearchAction
  },
  observations: () => alibaba1688FactorySearchObservations,
  observe: observeAlibaba1688FactorySearch,
  async extract(context) {
    const fallback = {
      keyword: alibaba1688FactorySearchKeywordFromUrl(context.url),
      pageTitle: context.title?.trim() || "",
      filterScope: alibaba1688FactorySearchScopeKeyFromUrl(context.url),
      sort: alibaba1688FactorySearchSortFromUrl(context.url),
      dimensions: []
    };
    const stableData = await readStableAlibaba1688FactorySearchSummary({
      context,
      expectedUrl: context.url,
      fallback
    });
    if (!stableData) return null;
    const data = normalizeAlibaba1688FactorySearchSummary(stableData, fallback);
    data.visitedMaxPage = rememberAlibaba1688FactoryVisitedPage({
      context,
      keyword: data.keyword,
      filterScope: data.filterScope,
      page: data.currentPage
    });
    data.collectedPages = getAlibaba1688ObservedFactoryPages({
      context,
      keyword: data.keyword,
      filterScope: data.filterScope
    });
    data.visibleFactories = data.visibleFactories.length ? data.visibleFactories : getAlibaba1688ObservedFactories({
      context,
      keyword: data.keyword,
      filterScope: data.filterScope,
      page: data.currentPage
    });
    return buildAlibaba1688FactorySearchResult({ data, url: context.url, title: context.title });
  }
};

// packages/tx/1688/manifest.ts
var alibaba1688PlatformManifest = {
  schemaVersion: 1,
  packageId: "1688",
  displayName: "1688",
  version: "0.2.8",
  clientVersion: {
    stable: "3.0.22",
    preview: "2.1.5-beta.10"
  },
  platform: "1688",
  sites: ["1688"],
  pages: [
    {
      id: "builtin:1688-detail",
      path: "detail",
      type: "product",
      docs: "docs/tx/1688/product-detail.md"
    },
    {
      id: "builtin:1688-search",
      path: "search",
      type: "search",
      docs: "docs/tx/1688/search-results.md"
    },
    {
      id: "builtin:1688-factory-search",
      path: "factory-search",
      type: "search",
      docs: "docs/tx/1688/factory-search.md"
    },
    {
      id: "builtin:1688-company-search",
      path: "company-search",
      type: "search",
      docs: "docs/tx/1688/company-search.md"
    },
    {
      id: "builtin:1688-factory-detail",
      path: "factory-detail",
      type: "shop",
      docs: "docs/tx/1688/factory-detail.md"
    },
    {
      id: "builtin:1688-factory-products",
      path: "factory-products",
      type: "shop",
      docs: "docs/tx/1688/factory-products.md"
    },
    {
      id: "builtin:1688-shop",
      path: "shop",
      type: "shop",
      docs: "docs/tx/1688/shop.md"
    }
  ]
};

// packages/tx/1688/search/match.ts
var import_plugins15 = require("@dabi/plugins");

// packages/tx/1688/search/match.json
var match_default6 = {
  includeUrlPatterns: [
    "^https?://www\\.1688\\.com/zw/page\\.html(?:[?#]|$)",
    "^https?://s\\.1688\\.com/selloffer/offer_search\\.htm(?:[?#]|$)",
    "^https?://s\\.1688\\.com/selloffer/imall_search\\.htm(?:[?#]|$)"
  ]
};

// packages/tx/1688/search/match.ts
var SEARCH_KEYWORD_PARAMS = ["keywords", "keyword", "q", "query"];
var IGNORED_SCOPE_PARAMS3 = /* @__PURE__ */ new Set([
  ...SEARCH_KEYWORD_PARAMS,
  "beginPage",
  "beginpage",
  "page",
  "pageNo",
  "spm",
  "_",
  "sessionId",
  "netType"
]);
function isAlibaba1688SearchUrl(value) {
  return (0, import_plugins15.matchURL)(value, match_default6).matched;
}
function alibaba1688SearchKeywordFromUrl(value) {
  try {
    const url4 = new URL(value);
    for (const key of SEARCH_KEYWORD_PARAMS) {
      const keyword = url4.searchParams.get(key)?.trim();
      if (keyword) return keyword;
    }
    return "";
  } catch {
    return "";
  }
}
function alibaba1688SearchPageVariantFromUrl(value) {
  try {
    const url4 = new URL(value);
    if (url4.hostname !== "s.1688.com") return "graph";
    if (url4.pathname === "/selloffer/offer_search.htm") return "offer-search";
    if (url4.pathname === "/selloffer/imall_search.htm") return "imall-search";
    return "graph";
  } catch {
    return "graph";
  }
}
function alibaba1688SearchScopeKeyFromUrl(value) {
  try {
    const url4 = new URL(value);
    return JSON.stringify(Array.from(url4.searchParams.entries()).filter(([key]) => !IGNORED_SCOPE_PARAMS3.has(key) && !/^utm_/iu.test(key)).map(([key, rawValue]) => [
      key,
      key === "featurePair" || key === "postCategoryId" ? rawValue.split(/[;,]/u).map((item) => item.trim()).filter(Boolean).sort().join(";") : rawValue
    ]).sort(([leftKey, leftValue], [rightKey, rightValue]) => leftKey.localeCompare(rightKey) || leftValue.localeCompare(rightValue)));
  } catch {
    return "[]";
  }
}
function alibaba1688SearchSortFromUrl(value) {
  try {
    const url4 = new URL(value);
    const sortType = (url4.searchParams.get("sortType") ?? "").trim().toLowerCase();
    const descending = url4.searchParams.get("descendOrder") !== "false";
    if (sortType.includes("sales")) return "sales";
    if (sortType === "price" || sortType.includes("price")) return descending ? "price-desc" : "price-asc";
    return "default";
  } catch {
    return "default";
  }
}
function matchAlibaba1688Search(context) {
  return isAlibaba1688SearchUrl(context.url);
}

// packages/tx/1688/shop/match.ts
var import_plugins16 = require("@dabi/plugins");

// packages/tx/1688/shop/match.json
var match_default7 = {
  includeHosts: ["*.1688.com"],
  excludeHosts: [
    "1688.com",
    "www.1688.com",
    "s.1688.com",
    "detail.1688.com",
    "login.1688.com",
    "trade.1688.com",
    "cart.1688.com",
    "work.1688.com",
    "air.1688.com",
    "global.1688.com",
    "mind.1688.com",
    "fastx.1688.com",
    "ufuwu.1688.com",
    "fuwu.1688.com",
    "mindx.1688.com",
    "wiki.1688.com",
    "peixun.1688.com",
    "purchase.1688.com",
    "guanjia.1688.com",
    "kj.1688.com",
    "rongzi.1688.com",
    "syt.1688.com",
    "jinrong.1688.com",
    "tradeconfig.1688.com",
    "page.1688.com",
    "fsc-invoice.1688.com",
    "dadan.1688.com",
    "pages-fast.1688.com",
    "cxt.1688.com",
    "chajian.1688.com",
    "sycm.1688.com",
    "sale.1688.com",
    "show.1688.com",
    "rule.1688.com",
    "rulechannel.1688.com"
  ],
  excludePathPatterns: ["(?:^|/)(?:login|trade|order|cart|pay)(?:/|$)"],
  priority: 80
};

// packages/tx/1688/shop/match.ts
var ALIBABA_1688_SHOP_HOST_PATTERN = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)\.1688\.com$/;
function isAlibaba1688ShopUrl(value) {
  if (!(0, import_plugins16.matchURL)(value, match_default7).matched) return false;
  try {
    return ALIBABA_1688_SHOP_HOST_PATTERN.test(new URL(value).hostname.toLowerCase());
  } catch {
    return false;
  }
}
function alibaba1688ShopIdentityFromUrl(value) {
  try {
    const url4 = new URL(value);
    return url4.hostname.toLowerCase();
  } catch {
    return "";
  }
}
function matchAlibaba1688Shop(context) {
  return isAlibaba1688ShopUrl(context.url);
}

// packages/tx/1688/navigation.ts
function resolveAlibaba1688SidePanelNavigation(previousUrl, url4) {
  if (isAlibaba1688DetailUrl(url4)) {
    if (!isAlibaba1688DetailUrl(previousUrl)) return { openable: true, action: "reload" };
    const previousOfferId = alibaba1688OfferIdFromUrl(previousUrl);
    const nextOfferId = alibaba1688OfferIdFromUrl(url4);
    return {
      openable: true,
      action: previousOfferId && previousOfferId === nextOfferId ? "keep" : "reload"
    };
  }
  if (isAlibaba1688FactoryDetailUrl(url4)) {
    if (previousUrl === url4) return { openable: true, action: "keep" };
    if (!isAlibaba1688FactoryDetailUrl(previousUrl)) return { openable: true, action: "reload" };
    return {
      openable: true,
      action: alibaba1688FactoryDetailIdentityFromUrl(previousUrl) === alibaba1688FactoryDetailIdentityFromUrl(url4) ? "update" : "reload"
    };
  }
  if (isAlibaba1688FactoryProductsUrl(url4)) {
    if (previousUrl === url4) return { openable: true, action: "keep" };
    if (!isAlibaba1688FactoryProductsUrl(previousUrl)) return { openable: true, action: "reload" };
    return {
      openable: true,
      action: alibaba1688FactoryProductsIdentityFromUrl(previousUrl) === alibaba1688FactoryProductsIdentityFromUrl(url4) ? "update" : "reload"
    };
  }
  if (isAlibaba1688CompanySearchUrl(url4)) {
    if (previousUrl === url4) return { openable: true, action: "keep" };
    if (!isAlibaba1688CompanySearchUrl(previousUrl)) return { openable: true, action: "reload" };
    return {
      openable: true,
      action: alibaba1688CompanySearchKeywordIdentityFromUrl(previousUrl) === alibaba1688CompanySearchKeywordIdentityFromUrl(url4) ? "update" : "reload"
    };
  }
  if (isAlibaba1688FactorySearchUrl(url4)) {
    if (previousUrl === url4) return { openable: true, action: "keep" };
    if (!isAlibaba1688FactorySearchUrl(previousUrl)) return { openable: true, action: "reload" };
    return {
      openable: true,
      action: alibaba1688FactorySearchKeywordIdentityFromUrl(previousUrl) === alibaba1688FactorySearchKeywordIdentityFromUrl(url4) ? "update" : "reload"
    };
  }
  if (isAlibaba1688SearchUrl(url4)) {
    if (previousUrl === url4) return { openable: true, action: "keep" };
    if (!isAlibaba1688SearchUrl(previousUrl)) return { openable: true, action: "reload" };
    if (alibaba1688SearchPageVariantFromUrl(previousUrl) !== alibaba1688SearchPageVariantFromUrl(url4)) {
      return { openable: true, action: "reload" };
    }
    return {
      openable: true,
      action: alibaba1688SearchKeywordFromUrl(previousUrl) === alibaba1688SearchKeywordFromUrl(url4) ? "update" : "reload"
    };
  }
  if (isAlibaba1688ShopUrl(url4)) {
    if (previousUrl === url4) return { openable: true, action: "keep" };
    if (!isAlibaba1688ShopUrl(previousUrl)) return { openable: true, action: "reload" };
    return {
      openable: true,
      action: alibaba1688ShopIdentityFromUrl(previousUrl) === alibaba1688ShopIdentityFromUrl(url4) ? "update" : "reload"
    };
  }
  return { openable: false };
}

// packages/tx/1688/search/action-handler.ts
var import_plugins18 = require("@dabi/plugins");

// packages/tx/1688/search/actions.ts
var ALIBABA_1688_SEARCH_EXPORT_PRODUCTS_CAPABILITY = "1688.search.exportProducts";
var ALIBABA_1688_SEARCH_DOWNLOAD_MAIN_IMAGES_CAPABILITY = "1688.search.downloadMainImages";
var ALIBABA_1688_SEARCH_DOWNLOAD_PROMOTED_IMAGES_CAPABILITY = "1688.search.downloadPromotedImages";
var ALIBABA_1688_SEARCH_ACTION_DEFAULT_PAGES = 4;
var ALIBABA_1688_SEARCH_ACTION_MAX_PAGES = 50;

// packages/tx/1688/search/api.ts
var import_plugins17 = require("@dabi/plugins");

// packages/tx/1688/search/passive-observation.ts
var import_node_buffer4 = require("node:buffer");

// packages/tx/1688/search/model.ts
function isAlibaba1688MtopSearchPageVariant(value) {
  return value === "offer-search" || value === "imall-search";
}
function alibaba1688SearchSortLabel(sort2, options) {
  const suffix = options?.short ? "" : "\u6392\u5E8F";
  if (sort2 === "sales") return `\u9500\u91CF${suffix}`;
  if (sort2 === "price-asc") return `\u4EF7\u683C\u5347\u5E8F${suffix}`;
  if (sort2 === "price-desc") return `\u4EF7\u683C\u964D\u5E8F${suffix}`;
  return `\u7EFC\u5408${suffix}`;
}

// packages/tx/1688/search/normalize.ts
function record12(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function cleanString2(value) {
  return typeof value === "string" ? value.trim() : "";
}
function positiveInteger9(value) {
  const number4 = Math.floor(Number(value));
  return Number.isFinite(number4) && number4 > 0 ? number4 : void 0;
}
function nonNegativeInteger8(value) {
  const number4 = Math.floor(Number(value));
  return Number.isFinite(number4) && number4 >= 0 ? number4 : void 0;
}
function pageVariant(value) {
  return value === "offer-search" || value === "imall-search" || value === "graph" ? value : void 0;
}
function pageItemCounts(value) {
  if (!Array.isArray(value)) return [];
  const counts = /* @__PURE__ */ new Map();
  for (const item of value) {
    const raw = record12(item);
    const page = positiveInteger9(raw?.page);
    const itemCount = nonNegativeInteger8(raw?.itemCount);
    const prefixItemCount = nonNegativeInteger8(raw?.prefixItemCount);
    if (page === void 0 || itemCount === void 0) continue;
    const previous = counts.get(page);
    counts.set(page, {
      itemCount: Math.max(previous?.itemCount ?? 0, itemCount),
      ...prefixItemCount === void 0 && previous?.prefixItemCount === void 0 ? {} : {
        prefixItemCount: Math.max(previous?.prefixItemCount ?? 0, prefixItemCount ?? 0)
      }
    });
  }
  return Array.from(counts.entries()).map(([page, count]) => ({
    page,
    itemCount: count.itemCount,
    ...count.prefixItemCount === void 0 ? {} : { prefixItemCount: count.prefixItemCount }
  })).sort((left, right) => left.page - right.page);
}
function searchSort(value) {
  return value === "default" || value === "sales" || value === "price-asc" || value === "price-desc" ? value : void 0;
}
function dimensions3(value) {
  if (!Array.isArray(value)) return [];
  const items = /* @__PURE__ */ new Map();
  for (const item of value) {
    const raw = record12(item);
    const name = cleanString2(raw?.name).slice(0, 80);
    const dimensionValue2 = cleanString2(raw?.value).slice(0, 160);
    const pair = cleanString2(raw?.pair).slice(0, 160);
    if (!name || !dimensionValue2) continue;
    const key = `${name}\0${dimensionValue2}`;
    items.set(key, {
      name,
      value: dimensionValue2,
      ...pair ? { pair } : {}
    });
  }
  return Array.from(items.values()).slice(0, 40);
}
function httpUrl4(value) {
  const text13 = cleanString2(value);
  if (!text13) return void 0;
  const normalized = text13.startsWith("//") ? `https:${text13}` : text13;
  try {
    const url4 = new URL(normalized);
    return url4.protocol === "http:" || url4.protocol === "https:" ? url4.toString() : void 0;
  } catch {
    return void 0;
  }
}
function normalizeItem(value, fallbackPage, fallbackBeginPage) {
  const raw = record12(value);
  if (!raw) return null;
  const offerId = cleanString2(raw.offerId).match(/^\d+$/u)?.[0] ?? "";
  const title = cleanString2(raw.title);
  if (!offerId || !title) return null;
  const detailUrl = httpUrl4(raw.detailUrl) ?? `https://detail.1688.com/offer/${offerId}.html`;
  const sourcePage = positiveInteger9(raw.sourcePage) ?? fallbackPage;
  const requestBeginPage = nonNegativeInteger8(raw.requestBeginPage) ?? fallbackBeginPage;
  const requestAsyncBatch = positiveInteger9(raw.requestAsyncBatch);
  const mainImage = httpUrl4(raw.mainImage);
  const serviceTags2 = Array.isArray(raw.serviceTags) ? Array.from(new Set(raw.serviceTags.map(cleanString2).filter(Boolean))) : [];
  return {
    offerId,
    title,
    detailUrl,
    ...mainImage ? { mainImage } : {},
    ...cleanString2(raw.priceText) ? { priceText: cleanString2(raw.priceText) } : {},
    ...cleanString2(raw.tradeText) ? { tradeText: cleanString2(raw.tradeText) } : {},
    ...cleanString2(raw.company) ? { company: cleanString2(raw.company) } : {},
    ...cleanString2(raw.activityText) ? { activityText: cleanString2(raw.activityText) } : {},
    serviceTags: serviceTags2,
    occupyType: raw.occupyType === "\u5E7F\u544A\u4F4D" ? "\u5E7F\u544A\u4F4D" : "\u81EA\u7136\u4F4D",
    sourcePage,
    ...requestBeginPage === void 0 ? {} : { requestBeginPage },
    ...requestAsyncBatch === void 0 ? {} : { requestAsyncBatch }
  };
}
function normalizeAlibaba1688SearchSummary(value, fallback) {
  const raw = record12(value);
  const currentPage = positiveInteger9(raw?.currentPage) ?? 1;
  const visitedMaxPage = positiveInteger9(raw?.visitedMaxPage);
  const visitedMaxPageItemCount = nonNegativeInteger8(raw?.visitedMaxPageItemCount);
  const requestBeginPage = nonNegativeInteger8(raw?.requestBeginPage);
  const requestAsyncBatch = positiveInteger9(raw?.requestAsyncBatch);
  const requestAsyncBatches = Array.isArray(raw?.requestAsyncBatches) ? Array.from(new Set(
    raw.requestAsyncBatches.map(positiveInteger9).filter((batch) => batch !== void 0 && batch <= 6)
  )).sort((left, right) => left - right) : [];
  const items = Array.isArray(raw?.visibleItems) ? raw.visibleItems.map((item) => normalizeItem(item, currentPage, requestBeginPage)).filter((item) => item !== null) : [];
  const dedupedItems = Array.from(new Map(items.map((item) => [item.offerId, item])).values());
  const coverImage = httpUrl4(raw?.coverImage) ?? dedupedItems.find((item) => item.mainImage)?.mainImage;
  const totalPages = positiveInteger9(raw?.totalPages);
  const collectedPages = Array.isArray(raw?.collectedPages) ? Array.from(new Set(raw.collectedPages.map(positiveInteger9).filter((page) => page !== void 0))).sort((left, right) => left - right) : [];
  const collectedPageItemCounts = pageItemCounts(raw?.collectedPageItemCounts);
  const collectionRounds = nonNegativeInteger8(raw?.collectionRounds);
  const offerColCnt = positiveInteger9(raw?.offerColCnt);
  const rawVisibleCount = nonNegativeInteger8(raw?.rawVisibleCount) ?? items.length;
  const normalizedPageVariant = pageVariant(raw?.pageVariant) ?? fallback.pageVariant ?? "graph";
  const preferredPriceRanges = isAlibaba1688MtopSearchPageVariant(normalizedPageVariant) && Array.isArray(raw?.preferredPriceRanges) ? Array.from(new Set(raw.preferredPriceRanges.map(cleanString2).map((item) => item.replace(/\s+/gu, "")).filter((item) => /^\d+(?:\.\d+)?%用户喜欢的价位\(\d+(?:\.\d+)?-(?:\d+(?:\.\d+)?)?\)$/u.test(item)))).slice(0, 6) : [];
  const navigationError = cleanString2(raw?.navigationError);
  const normalizedDimensions = dimensions3(raw?.dimensions);
  return {
    keyword: cleanString2(raw?.keyword) || fallback.keyword.trim(),
    pageTitle: cleanString2(raw?.pageTitle) || fallback.pageTitle.trim(),
    pageVariant: normalizedPageVariant,
    sort: searchSort(raw?.sort) ?? fallback.sort ?? "default",
    filterScope: cleanString2(raw?.filterScope) || cleanString2(fallback.filterScope) || "[]",
    dimensions: normalizedDimensions.length ? normalizedDimensions : dimensions3(fallback.dimensions),
    ...coverImage ? { coverImage } : {},
    currentPage,
    ...visitedMaxPage === void 0 ? {} : { visitedMaxPage },
    ...visitedMaxPageItemCount === void 0 ? {} : { visitedMaxPageItemCount },
    ...totalPages === void 0 ? {} : { totalPages },
    ...collectedPages.length === 0 ? {} : { collectedPages },
    ...collectedPageItemCounts.length === 0 ? {} : { collectedPageItemCounts },
    ...requestBeginPage === void 0 ? {} : { requestBeginPage },
    ...requestAsyncBatch === void 0 ? {} : { requestAsyncBatch },
    ...requestAsyncBatches.length === 0 ? {} : { requestAsyncBatches },
    ...offerColCnt === void 0 ? {} : { offerColCnt },
    rawVisibleCount,
    ...preferredPriceRanges.length === 0 ? {} : { preferredPriceRanges },
    visibleItems: dedupedItems,
    ...collectionRounds === void 0 ? {} : { collectionRounds },
    ...raw?.scopeChanged === true ? { scopeChanged: true } : {},
    ...navigationError ? { navigationError } : {}
  };
}

// packages/tx/1688/search/probe.ts
var ALIBABA_1688_SEARCH_PAGE_READER_JS = String.raw`
  const clean = (value) => value == null ? '' : String(value).trim();
  const positiveInt = (value) => {
    const number = Math.floor(Number(value));
    return Number.isFinite(number) && number > 0 ? number : undefined;
  };
  const normalizeUrl = (value) => {
    const text = clean(value);
    if (!text) return '';
    return text.startsWith('//') ? 'https:' + text : text;
  };
  const url = new URL(location.href);
  const keywordParams = ['keywords', 'keyword', 'q', 'query'];
  const keywordFromUrl = keywordParams
    .map((key) => clean(url.searchParams.get(key)))
    .find(Boolean) || '';
  const input = document.querySelector([
    'input[name="keywords"]',
    'input[name="keyword"]',
    'input[type="search"]',
  ].join(','));
  const pageVariant = location.hostname !== 's.1688.com'
    ? 'graph'
    : location.pathname === '/selloffer/offer_search.htm'
      ? 'offer-search'
      : location.pathname === '/selloffer/imall_search.htm'
        ? 'imall-search'
        : 'graph';
  const isMtopSearch = pageVariant === 'offer-search' || pageVariant === 'imall-search';
  const sortType = clean(url.searchParams.get('sortType')).toLowerCase();
  const descending = url.searchParams.get('descendOrder') !== 'false';
  const sort = sortType.includes('sales')
    ? 'sales'
    : sortType.includes('price')
      ? descending ? 'price-desc' : 'price-asc'
      : 'default';
  const ignoredScopeParams = new Set([
    'keywords', 'keyword', 'q', 'query', 'beginPage', 'beginpage', 'page', 'pageNo',
    'spm', '_', 'sessionId', 'netType'
  ]);
  const filterScope = JSON.stringify(Array.from(url.searchParams.entries())
    .filter(([key]) => !ignoredScopeParams.has(key) && !/^utm_/i.test(key))
    .map(([key, rawValue]) => [
      key,
      key === 'featurePair' || key === 'postCategoryId'
        ? rawValue.split(/[;,]/).map(clean).filter(Boolean).sort().join(';')
        : rawValue
    ])
    .sort(([leftKey, leftValue], [rightKey, rightValue]) => (
      leftKey.localeCompare(rightKey) || leftValue.localeCompare(rightValue)
    )));
  const reportField = (report, key) => clean(report).split('^')
    .map((part) => part.split('@'))
    .find((parts) => parts[0] === key)?.slice(1).join('@') || '';
  const activeFeaturePairs = new Set(clean(url.searchParams.get('featurePair'))
    .split(/[;,]/).map(clean).filter(Boolean));
  const dimensions = [];
  const dimensionKeys = new Set();
  for (const selected of Array.from(document.querySelectorAll(
    '.search-filt-item.type-cpv.is-selected'
  ))) {
    const report = clean(selected.getAttribute('data-aplus-report'));
    const row = selected.closest('.sn-row');
    const name = clean(row?.querySelector('.sn-item-label')?.textContent)
      || reportField(report, 'group_label');
    const value = clean(selected.textContent) || reportField(report, 'object_value');
    const pair = reportField(report, 'object_id');
    if (!name || !value) continue;
    if (activeFeaturePairs.size && pair && !activeFeaturePairs.has(pair)) continue;
    const key = name + '\u0000' + value;
    if (dimensionKeys.has(key)) continue;
    dimensionKeys.add(key);
    dimensions.push({ name, value, ...(pair ? { pair } : {}) });
  }
  const currentPage = positiveInt(document.querySelector('.next-pagination-item.current')?.textContent)
    || positiveInt(url.searchParams.get('beginPage'))
    || 1;
  const offerRoot = document.querySelector('.space-pc-ui2024--ai');
  const offerColCntFromCss = offerRoot && typeof window.getComputedStyle === 'function'
    ? positiveInt(window.getComputedStyle(offerRoot).getPropertyValue('--offer-col-cnt'))
    : undefined;
  const offerColCnt = isMtopSearch
    ? offerColCntFromCss || (window.innerWidth <= 1419 ? 5 : 6)
    : undefined;
  const paginationText = clean(document.querySelector('.next-pagination, [class*="pagination" i]')?.textContent)
    || clean(document.body?.innerText?.match(/共\s*\d+\s*页/)?.[0]);
  const pageFraction = paginationText.match(/\b(\d+)\s*\/\s*(\d+)\b/);
  const totalPages = positiveInt(pageFraction && pageFraction[2])
    || positiveInt(paginationText.match(/共\s*(\d+)\s*页/)?.[1]);
  const asyncEntries = performance.getEntriesByType('resource')
    .map((entry) => clean(entry && entry.name))
    .filter((name) => name.includes('p4psearch.1688.com/hamlet/async/v1.json'));
  const requestAsyncBatches = [];
  for (let index = 0; index < asyncEntries.length; index += 1) {
    try {
      const requestUrl = new URL(asyncEntries[index]);
      const beginPage = Math.floor(Number(requestUrl.searchParams.get('beginpage')));
      if (beginPage === currentPage) {
        const asyncBatch = Math.floor(Number(requestUrl.searchParams.get('asyncreq')));
        if (Number.isFinite(asyncBatch) && asyncBatch > 0 && asyncBatch <= 6) {
          requestAsyncBatches.push(asyncBatch);
        }
      }
    } catch {}
  }
  const uniqueRequestAsyncBatches = Array.from(new Set(requestAsyncBatches))
    .sort((left, right) => left - right);
  const requestBeginPage = uniqueRequestAsyncBatches.length ? currentPage : undefined;
  const requestAsyncBatch = uniqueRequestAsyncBatches[uniqueRequestAsyncBatches.length - 1];
  const preferredPriceRangePattern = /\d+(?:\.\d+)?%\s*用户喜欢的价位\s*\([^)]{1,80}\)/g;
  const preferredPriceRangeNodes = isMtopSearch
    ? Array.from(document.querySelectorAll('.price-filter-range-img .search-tooltip-wrapper'))
    : [];
  const preferredPriceRangeSources = !isMtopSearch
    ? []
    : preferredPriceRangeNodes.length
      ? preferredPriceRangeNodes.map((node) => clean(node.textContent))
      : [clean(
          document.querySelector('.price-filter-range-img, .price-filter')?.textContent
          || document.body?.textContent,
        )];
  const preferredPriceRanges = Array.from(new Set(preferredPriceRangeSources.flatMap((source) => (
    (source.match(preferredPriceRangePattern) || []).map((item) => item.replace(/\s+/g, ''))
  ))));
  const visibleCards = pageVariant === 'imall-search'
    ? Array.from(document.querySelectorAll('[data-aplus-report*="object_type@offer"]'))
    : Array.from(document.querySelectorAll('#offerList .offer_exp'));
  const visibleItems = visibleCards.map((card) => {
    const report = clean(card.getAttribute('data-aplus-report'));
    const offerId = report.match(/(?:^|\^)object_id@(\d+)(?:\^|$)/)?.[1] || '';
    const images = Array.from(card.querySelectorAll(
      pageVariant === 'imall-search' ? 'img' : 'img.main-img'
    ));
    const activeImage = card.querySelector('img.main-img.next-slick-active') || images[0];
    const title = clean(activeImage?.getAttribute('alt'))
      || clean(card.querySelector('img.main-img[alt]')?.getAttribute('alt'))
      || clean(card.querySelector('.title-text')?.textContent)
      || clean(card.querySelector('.new_ui_offer span')?.textContent)
      || clean(card.textContent).split('\n').find(Boolean)
      || '';
    const text = clean(card.innerText);
    const priceText = text.match(/[￥¥]\s*\d+(?:\.\d+)?(?:\s*[-~至]\s*\d+(?:\.\d+)?)?/)?.[0] || '';
    const tradeText = clean(card.querySelector('.solt.solt-r')?.textContent)
      || text.split('\n').map(clean).find((line) => /成交|已售|销量|回头率/.test(line))
      || '';
    const activityText = clean(card.querySelector('.solt.solt-activity')?.textContent);
    const serviceTags = Array.from(card.querySelectorAll(
      pageVariant === 'imall-search' ? '.offer-tag-row > *' : '.tag.service'
    ))
      .map((node) => clean(node.textContent))
      .filter(Boolean);
    const company = clean(card.querySelector('.offer-shop-row')?.textContent)
      .replace(/旺旺在线\s*$/i, '');
    return {
      offerId,
      title,
      detailUrl: offerId ? 'https://detail.1688.com/offer/' + offerId + '.html' : '',
      mainImage: normalizeUrl(activeImage?.currentSrc || activeImage?.getAttribute('src')),
      priceText,
      tradeText,
      activityText,
      company,
      serviceTags: Array.from(new Set(serviceTags)),
      occupyType: /(?:^|\^)_p_isad@1(?:\^|$)|(?:^|\^)sub_object_type@p4p(?:\^|$)/.test(report)
        ? '广告位'
        : '自然位',
      sourcePage: currentPage,
      requestBeginPage,
      requestAsyncBatch,
    };
  }).filter((item) => item.offerId && item.title);
  return {
    keyword: isMtopSearch
      ? clean(input && input.value) || keywordFromUrl
      : keywordFromUrl || clean(input && input.value),
    pageTitle: clean(document.title),
    pageVariant,
    sort,
    filterScope,
    dimensions,
    coverImage: visibleItems.find((item) => item.mainImage)?.mainImage,
    currentPage,
    totalPages,
    requestBeginPage,
    requestAsyncBatch,
    requestAsyncBatches: uniqueRequestAsyncBatches,
    offerColCnt,
    rawVisibleCount: visibleItems.length,
    preferredPriceRanges,
    visibleItems,
  };
`;
var ALIBABA_1688_SEARCH_PROBE_JS = String.raw`(() => {
${ALIBABA_1688_SEARCH_PAGE_READER_JS}
})()`;

// packages/tx/1688/search/viewmodel.ts
var ALIBABA_1688_PRICE_TRADE_ANALYSIS_PROMPT = [
  "\u8BF7\u57FA\u4E8E\u5F53\u524D 1688 \u5546\u54C1\u5217\u8868\uFF0C\u5206\u6790\u4EF7\u683C\u5E26\u548C\u6210\u4EA4\u5206\u5E03\uFF0C\u91CD\u70B9\u56DE\u7B54\uFF1A",
  "1) \u5546\u54C1\u4E3B\u8981\u96C6\u4E2D\u5728\u54EA\u4E9B\u4EF7\u683C\u5E26\uFF0C\u5404\u4EF7\u683C\u5E26\u7684\u5546\u54C1\u6570\u91CF\u548C\u6210\u4EA4\u8868\u73B0\u5982\u4F55\uFF1B",
  "2) \u54EA\u4E9B\u4EF7\u683C\u5E26\u7ADE\u4E89\u6700\u6FC0\u70C8\uFF0C\u54EA\u4E9B\u4EF7\u683C\u5E26\u53EF\u80FD\u8FD8\u6709\u5DEE\u5F02\u5316\u673A\u4F1A\uFF1B",
  "3) \u9AD8\u6210\u4EA4\u5546\u54C1\u901A\u5E38\u6709\u54EA\u4E9B\u5171\u540C\u7684\u6807\u9898\u3001\u5356\u70B9\u6216\u4F9B\u5E94\u5546\u7279\u5F81\uFF1B",
  "4) \u5982\u679C\u8981\u5F00\u53D1\u65B0\u54C1\uFF0C\u5EFA\u8BAE\u4E3B\u653B\u54EA\u4E2A\u4EF7\u683C\u5E26\u3002",
  "\u8BF7\u8F93\u51FA\u4EF7\u683C\u5E26\u6982\u89C8\u3001\u7ADE\u4E89\u5224\u65AD\u548C\u9009\u54C1\u5EFA\u8BAE\u3002 @\u5546\u54C1\u641C\u7D22\u7ED3\u679C"
].join("\n");
var ALIBABA_1688_TITLE_TERMS_PROMPT = [
  "\u8BF7\u57FA\u4E8E\u5F53\u524D 1688 \u5546\u54C1\u5217\u8868\uFF0C\u62C6\u89E3\u5546\u54C1\u6807\u9898\u4E2D\u7684\u9AD8\u9891\u8BCD\u548C\u8BCD\u6839\uFF0C\u91CD\u70B9\u5206\u6790\u529F\u80FD\u3001\u6750\u8D28\u3001\u4EBA\u7FA4\u3001\u573A\u666F\u3001\u6B3E\u5F0F\u548C\u89C4\u683C\u8BCD\u3002",
  "\u8BF7\u533A\u5206\u57FA\u7840\u5FC5\u5907\u8BCD\u548C\u53EF\u80FD\u7684\u5DEE\u5F02\u5316\u673A\u4F1A\u8BCD\uFF0C\u5E76\u7ED9\u51FA\u53EF\u7528\u4E8E\u9009\u54C1\u3001\u6807\u9898\u548C\u4E3B\u56FE\u6587\u6848\u7684\u8BCD\u7EC4\u5EFA\u8BAE\u3002 @\u5546\u54C1\u641C\u7D22\u7ED3\u679C"
].join("\n");
var ALIBABA_1688_FIND_COMPETITORS_PROMPT = [
  "\u8BF7\u4ECE\u5F53\u524D 1688 \u5546\u54C1\u5217\u8868\u4E2D\u627E\u51FA\u503C\u5F97\u91CD\u70B9\u89C2\u5BDF\u7684\u4F4E\u4EF7\u9AD8\u6210\u4EA4\u5546\u54C1\u3002",
  "\u8BF7\u5217\u51FA\u5019\u9009\u5546\u54C1\u7684\u6807\u9898\u3001\u4EF7\u683C\u3001\u6210\u4EA4\u4FE1\u606F\u3001\u4F9B\u5E94\u5546\u548C\u4F4D\u7F6E\u7C7B\u578B\uFF0C\u5E76\u5206\u6790\u5B83\u4EEC\u6210\u4EA4\u8868\u73B0\u8F83\u597D\u7684\u53EF\u80FD\u539F\u56E0\u4EE5\u53CA\u53EF\u501F\u9274\u7684\u9009\u54C1\u3001\u5B9A\u4EF7\u548C\u6807\u9898\u7B56\u7565\u3002 @\u5546\u54C1\u641C\u7D22\u7ED3\u679C"
].join("\n");
var ALIBABA_1688_PRODUCTS_REFERENCE = {
  token: "@\u5546\u54C1\u641C\u7D22\u7ED3\u679C",
  label: "\u5546\u54C1\u641C\u7D22\u7ED3\u679C"
};
var ALIBABA_1688_MARKET_OPPORTUNITY_MAX_PAGES = 1;
var ALIBABA_1688_MARKET_OPPORTUNITY_LIMIT = 40;
var ALIBABA_1688_MARKET_OPPORTUNITY_GRID = { columns: 8, cellSize: 400 };
var ALIBABA_1688_MARKET_OPPORTUNITY_PRODUCTS_ACTION_ID = "prepare-market-opportunity-products";
var ALIBABA_1688_MARKET_OPPORTUNITY_MAIN_IMAGES_ACTION_ID = "prepare-market-opportunity-main-images";
var ALIBABA_1688_OFFER_SEARCH_PAGE_SIZE = 60;
var ALIBABA_1688_SEARCH_COLLECTION_CACHE_VERSION = "complete-page-v2";
var ALIBABA_1688_REFERENCE_CACHE_METADATA = {
  cacheResourceKind: null,
  cacheSourceIdentity: null
};
function searchFilterScope(data) {
  return data.filterScope || "[]";
}
function searchDimensions(data) {
  return data.dimensions ?? [];
}
function marketOpportunityPrompt(keyword) {
  return `\u6211\u662F\u5356\u300C${keyword}\u300D\u7684\u5546\u5BB6\uFF0C\u8BF7\u7ED3\u5408\u5F53\u524D 1688 \u5546\u54C1\u5217\u8868\u548C\u5546\u54C1\u4E3B\u56FE\uFF0C\u5206\u6790\u8FD9\u4E2A\u5173\u952E\u8BCD\u4E0B\u7684\u4EBA\u7FA4\u9700\u6C42\u3001\u9690\u6027\u9700\u6C42\u548C\u5E02\u573A\u673A\u4F1A\uFF0C\u5E76\u7ED9\u51FA\u5546\u54C1\u5F00\u53D1\u5EFA\u8BAE\u3002 @\u5546\u54C1\u641C\u7D22\u7ED3\u679C @\u5546\u54C1\u4E3B\u56FE`;
}
function searchActionPayload(data) {
  return {
    keyword: data.keyword,
    filterScope: searchFilterScope(data),
    dimensions: searchDimensions(data),
    currentPage: data.currentPage,
    visitedMaxPage: data.visitedMaxPage,
    visitedMaxPageItemCount: data.visitedMaxPageItemCount,
    totalPages: data.totalPages,
    requestBeginPage: data.requestBeginPage,
    requestAsyncBatch: data.requestAsyncBatch,
    pageVariant: data.pageVariant,
    sort: data.sort,
    maxPages: actionPageCount(data),
    items: data.visibleItems
  };
}
function observedMaxPage3(data) {
  const collectedMaxPage = Math.max(1, ...data.collectedPages ?? []);
  return Math.max(1, data.currentPage, data.visitedMaxPage ?? 1, collectedMaxPage);
}
function actionPageCount(data) {
  const requestedPages = Math.max(ALIBABA_1688_SEARCH_ACTION_DEFAULT_PAGES, observedMaxPage3(data));
  return Math.max(
    1,
    Math.min(
      ALIBABA_1688_SEARCH_ACTION_MAX_PAGES,
      requestedPages,
      data.totalPages ?? requestedPages
    )
  );
}
function actionPageLabel(data) {
  return `\u524D ${actionPageCount(data)} \u9875`;
}
function visiblePageCount2(data) {
  return Math.max(
    1,
    Math.min(
      observedMaxPage3(data),
      data.totalPages ?? Number.POSITIVE_INFINITY
    )
  );
}
function visiblePageScopeLabel(data) {
  const page = visiblePageCount2(data);
  return page === 1 ? "\u7B2C 1 \u9875" : `\u524D ${page} \u9875`;
}
function visibleItemCount(data) {
  return Math.max(data.rawVisibleCount ?? 0, data.visibleItems.length);
}
function collectedPrefixItemCount(data, pageCount) {
  return data.collectedPageItemCounts?.find((item) => item.page === pageCount)?.prefixItemCount;
}
function goodsSearchMetaLabel(data) {
  const visibleCount = visibleItemCount(data);
  const pageCount = visiblePageCount2(data);
  const lastPageItemCount = data.totalPages !== void 0 && data.visitedMaxPage === data.totalPages ? data.visitedMaxPageItemCount : data.currentPage === data.totalPages ? visibleCount : void 0;
  const count = data.pageVariant === "imall-search" ? collectedPrefixItemCount(data, pageCount) ?? (pageCount === 1 ? visibleCount : void 0) : isAlibaba1688MtopSearchPageVariant(data.pageVariant) && pageCount > 1 ? lastPageItemCount === void 0 ? pageCount * ALIBABA_1688_OFFER_SEARCH_PAGE_SIZE : (pageCount - 1) * ALIBABA_1688_OFFER_SEARCH_PAGE_SIZE + Math.min(ALIBABA_1688_OFFER_SEARCH_PAGE_SIZE, lastPageItemCount) : visibleCount;
  return [
    visiblePageScopeLabel(data),
    count !== void 0 && count > 0 ? `\u7EA6 ${count} \u4E2A` : "",
    alibaba1688SearchSortLabel(data.sort)
  ].filter(Boolean).join("\uFF0C");
}
function searchGreeting(data) {
  const keyword = data.keyword.trim();
  const count = visibleItemCount(data);
  const pageLabel4 = `\u7B2C ${Math.max(1, data.currentPage)} \u9875`;
  const detailSuffix = data.preferredPriceRanges?.length ? "\uFF1A\u{1F447}" : "\u3002";
  const lines = [keyword ? count > 0 ? `\u5DF2\u7ECF\u5E2E\u4F60\u770B\u8FC7\u5173\u952E\u8BCD\u300C**${keyword}**\u300D\u7684**${pageLabel4}**\u641C\u7D22\u7ED3\u679C\u4E86\uFF0C\u4E00\u5171\u662F ${count} \u4E2A\u5546\u54C1${detailSuffix}` : `\u5DF2\u7ECF\u5E2E\u4F60\u770B\u8FC7\u5173\u952E\u8BCD\u300C**${keyword}**\u300D\u7684**${pageLabel4}**\u641C\u7D22\u7ED3\u679C\u4E86${detailSuffix}` : `\u5DF2\u7ECF\u5E2E\u4F60\u770B\u8FC7\u5F53\u524D 1688 \u5546\u54C1\u641C\u7D22\u9875\u4E86${detailSuffix}`];
  if (data.preferredPriceRanges?.length) {
    lines.push(`\u{1F4B0}${data.preferredPriceRanges.join(" / ")}`);
  }
  const groupedDimensions = /* @__PURE__ */ new Map();
  for (const dimension of searchDimensions(data)) {
    const values2 = groupedDimensions.get(dimension.name) ?? [];
    if (!values2.includes(dimension.value)) values2.push(dimension.value);
    groupedDimensions.set(dimension.name, values2);
  }
  if (groupedDimensions.size) {
    lines.push("", ...Array.from(groupedDimensions.entries()).map(([name, values2]) => `${name}\uFF1A${values2.join("\u3001")}`));
  }
  return lines.join("\n");
}
function productAction(data) {
  const pageLabel4 = actionPageLabel(data);
  const sortLabel = alibaba1688SearchSortLabel(data.sort);
  return {
    id: "export-products",
    type: "export",
    label: "\u4E0B\u8F7D",
    capability: ALIBABA_1688_SEARCH_EXPORT_PRODUCTS_CAPABILITY,
    tooltip: `\u5BFC\u51FA${pageLabel4}${sortLabel}\u5546\u54C1\u4FE1\u606F`,
    payload: searchActionPayload(data),
    defaultState: "ready",
    metadata: {
      cacheResourceKind: "1688-search.products.csv",
      // Completion belongs to the keyword/filter/sort dataset, not to the
      // page range currently shown by the button. Keep one result until the
      // user deletes it, matching the factory-search resource behavior.
      cacheSourceIdentity: `scope:${searchFilterScope(data)}:sort:${data.sort ?? "default"}:${ALIBABA_1688_SEARCH_COLLECTION_CACHE_VERSION}:products`,
      cacheLabel: `${sortLabel} ${pageLabel4}`,
      maxPages: actionPageCount(data),
      readyTooltip: `\u70B9\u51FB\u4E0B\u8F7D${pageLabel4}${sortLabel}\u5546\u54C1\u4FE1\u606F`,
      runningLabel: "\u4E0B\u8F7D\u4E2D",
      runningMessage: `\u6B63\u5728\u8BFB\u53D6${pageLabel4}${sortLabel}\u5546\u54C1\u4FE1\u606F`,
      doneLabel: "\u9884\u89C8",
      doneTooltip: "\u5546\u54C1 CSV \u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8",
      errorLabel: "\u91CD\u8BD5",
      initialProgress: 12
    }
  };
}
function referenceAction(input) {
  return {
    id: input.id,
    type: "reference",
    label: "\u5F15\u7528",
    capability: input.capability,
    payload: searchActionPayload(input.data),
    defaultState: "hidden",
    metadata: ALIBABA_1688_REFERENCE_CACHE_METADATA
  };
}
function imageAction(input) {
  const maxPages = actionPageCount(input.data);
  const pageLabel4 = actionPageLabel(input.data);
  return {
    id: input.id,
    type: "download",
    label: "\u4E0B\u8F7D",
    capability: input.capability,
    tooltip: `\u4E0B\u8F7D${pageLabel4}${input.label}`,
    payload: searchActionPayload(input.data),
    defaultState: "ready",
    metadata: {
      cacheResourceKind: input.kind === "main-images" ? "1688-search.main-images" : "1688-search.promoted-images",
      cacheSourceIdentity: `scope:${searchFilterScope(input.data)}:sort:${input.data.sort ?? "default"}:${ALIBABA_1688_SEARCH_COLLECTION_CACHE_VERSION}:${input.kind}`,
      cacheLabel: `${input.label} ${pageLabel4}`,
      maxPages,
      readyTooltip: `\u70B9\u51FB\u4E0B\u8F7D${pageLabel4}${input.label}`,
      runningLabel: "\u4E0B\u8F7D\u4E2D",
      runningMessage: `\u6B63\u5728\u8BFB\u53D6${pageLabel4}\u5E76\u4E0B\u8F7D${input.label}`,
      doneLabel: "\u9884\u89C8",
      doneTooltip: `\u5DF2\u4E0B\u8F7D {count} \u5F20${input.label}\uFF0C\u70B9\u51FB\u9884\u89C8`,
      errorLabel: "\u91CD\u8BD5",
      errorTooltip: `\u70B9\u51FB\u91CD\u8BD5\u4E0B\u8F7D${input.label}`,
      initialProgress: 8
    }
  };
}
function searchResources(data) {
  const pageLabel4 = visiblePageScopeLabel(data);
  const sortLabel = alibaba1688SearchSortLabel(data.sort);
  const products3 = productAction(data);
  const marketOpportunityProducts = referenceAction({
    id: ALIBABA_1688_MARKET_OPPORTUNITY_PRODUCTS_ACTION_ID,
    capability: ALIBABA_1688_SEARCH_EXPORT_PRODUCTS_CAPABILITY,
    data
  });
  const mainImages = imageAction({
    id: "download-main-images",
    capability: ALIBABA_1688_SEARCH_DOWNLOAD_MAIN_IMAGES_CAPABILITY,
    label: "\u5546\u54C1\u4E3B\u56FE",
    kind: "main-images",
    data
  });
  const marketOpportunityMainImages = referenceAction({
    id: ALIBABA_1688_MARKET_OPPORTUNITY_MAIN_IMAGES_ACTION_ID,
    capability: ALIBABA_1688_SEARCH_DOWNLOAD_MAIN_IMAGES_CAPABILITY,
    data
  });
  const promotedImages = imageAction({
    id: "download-promoted-images",
    capability: ALIBABA_1688_SEARCH_DOWNLOAD_PROMOTED_IMAGES_CAPABILITY,
    label: "\u63A8\u5E7F\u8F66\u56FE",
    kind: "promoted-images",
    data
  });
  return [
    {
      id: "1688-search:products",
      title: `${sortLabel} x ${pageLabel4}`,
      type: "data-table",
      referenceToken: ALIBABA_1688_PRODUCTS_REFERENCE.token,
      previewable: true,
      actions: [products3, marketOpportunityProducts],
      metadata: { cardActionId: products3.id, doneAction: "preview", count: data.visibleItems.length }
    },
    {
      id: "1688-search:main-images",
      title: `\u5546\u54C1\u4E3B\u56FE x ${pageLabel4}`,
      type: "image-set",
      referenceToken: "@\u5546\u54C1\u4E3B\u56FE",
      previewable: true,
      actions: [mainImages, marketOpportunityMainImages],
      metadata: { cardActionId: mainImages.id, doneAction: "preview" }
    },
    {
      id: "1688-search:promoted-images",
      title: `\u63A8\u5E7F\u8F66\u56FE x ${pageLabel4}`,
      type: "image-set",
      referenceToken: "@\u63A8\u5E7F\u8F66\u56FE",
      previewable: true,
      actions: [promotedImages],
      metadata: { cardActionId: promotedImages.id, doneAction: "preview" }
    }
  ];
}
function buildAlibaba1688SearchResult(input) {
  const keyword = input.data.keyword.trim();
  const entityKey = keyword ? `1688:search:${keyword}` : "1688:search:page";
  const datasetKey2 = `${input.data.pageVariant ?? "graph"}:${entityKey}:scope:${searchFilterScope(input.data)}:sort:${input.data.sort ?? "default"}`;
  const resources = searchResources(input.data);
  const marketOpportunityProductPayloadOverride = {
    maxPages: ALIBABA_1688_MARKET_OPPORTUNITY_MAX_PAGES,
    pages: [1],
    productLimit: ALIBABA_1688_MARKET_OPPORTUNITY_LIMIT
  };
  const marketOpportunityImagePayloadOverride = {
    ...marketOpportunityProductPayloadOverride,
    mainImageLimit: ALIBABA_1688_MARKET_OPPORTUNITY_LIMIT,
    mainImageMode: "grid",
    grid: ALIBABA_1688_MARKET_OPPORTUNITY_GRID,
    preserveProductOrder: true
  };
  const firstImage = input.data.visibleItems.find((item) => item.mainImage);
  const coverImage = input.data.coverImage ?? firstImage?.mainImage;
  const info = keyword ? {
    goodsSearch: {
      title: `\u641C\u7D22\u5173\u952E\u8BCD ${keyword} \u7684\u5546\u54C1`,
      keyword,
      image: coverImage ? { url: coverImage, alt: firstImage?.title || keyword } : void 0,
      tags: [goodsSearchMetaLabel(input.data)]
    }
  } : { title: "1688 \u5546\u54C1\u641C\u7D22\u9875", tags: [goodsSearchMetaLabel(input.data)] };
  const viewModel = {
    schemaVersion: 1,
    site: "1688",
    platform: "1688",
    module: "alibaba1688.search",
    pageType: "search",
    identity: {
      key: entityKey,
      stableKey: datasetKey2,
      displayKey: keyword || "1688 \u5546\u54C1\u641C\u7D22",
      sourceUrl: input.url,
      sourceTitle: input.title || input.data.pageTitle || void 0,
      entityType: "search",
      entityId: keyword || void 0
    },
    scope: {
      entityKey,
      datasetKey: datasetKey2,
      pageKey: `page=${input.data.currentPage}`,
      cacheKey: datasetKey2
    },
    refreshPolicy: {
      entityChange: "preserve-conversation",
      datasetChange: "replace-resources",
      pageChange: "append-resources",
      urlChange: "refresh",
      contentChange: "refresh"
    },
    interaction: { composerEnabled: true },
    resources,
    card: {
      title: "\u5546\u54C1\u4FE1\u606F",
      info,
      sections: [{
        kind: "resources",
        id: "1688-search-resources",
        title: "\u8D44\u6E90/\u6570\u636E",
        resourceIds: resources.map((resource4) => resource4.id)
      }]
    },
    suggestions: [
      {
        id: "1688-search-market-opportunity",
        label: "\u5BFB\u627E\u5E02\u573A\u673A\u4F1A",
        prompt: marketOpportunityPrompt(keyword),
        requiredResources: [
          {
            resourceId: "1688-search:products",
            actionId: ALIBABA_1688_MARKET_OPPORTUNITY_PRODUCTS_ACTION_ID,
            payloadOverride: marketOpportunityProductPayloadOverride,
            metadataOverride: {
              ...ALIBABA_1688_REFERENCE_CACHE_METADATA,
              runningMessage: "\u6B63\u5728\u51C6\u5907\u7B2C 1 \u9875\u5546\u54C1\u641C\u7D22\u7ED3\u679C"
            }
          },
          {
            resourceId: "1688-search:main-images",
            actionId: ALIBABA_1688_MARKET_OPPORTUNITY_MAIN_IMAGES_ACTION_ID,
            payloadOverride: marketOpportunityImagePayloadOverride,
            metadataOverride: {
              ...ALIBABA_1688_REFERENCE_CACHE_METADATA,
              runningMessage: "\u6B63\u5728\u51C6\u5907\u7B2C 1 \u9875\u5546\u54C1\u4E3B\u56FE\u62FC\u56FE"
            }
          }
        ]
      },
      {
        id: "1688-search-price-trade",
        label: "\u5206\u6790\u4EF7\u683C\u5E26\u548C\u6210\u4EA4\u5206\u5E03",
        prompt: ALIBABA_1688_PRICE_TRADE_ANALYSIS_PROMPT,
        requiredResources: [{ resourceId: "1688-search:products" }]
      },
      {
        id: "1688-search-title-terms",
        label: "\u603B\u7ED3\u6807\u9898\u9AD8\u9891\u8BCD",
        prompt: ALIBABA_1688_TITLE_TERMS_PROMPT,
        requiredResources: [{ resourceId: "1688-search:products" }]
      },
      {
        id: "1688-search-find-competitors",
        label: "\u627E\u51FA\u4F4E\u4EF7\u9AD8\u6210\u4EA4\u5546\u54C1",
        prompt: ALIBABA_1688_FIND_COMPETITORS_PROMPT,
        requiredResources: [{ resourceId: "1688-search:products" }]
      }
    ],
    references: [
      { ...ALIBABA_1688_PRODUCTS_REFERENCE, resourceId: "1688-search:products" },
      { token: "@\u5546\u54C1\u4E3B\u56FE", label: "\u5546\u54C1\u4E3B\u56FE", resourceId: "1688-search:main-images" },
      { token: "@\u63A8\u5E7F\u8F66\u56FE", label: "\u63A8\u5E7F\u8F66\u56FE", resourceId: "1688-search:promoted-images" }
    ],
    message: searchGreeting(input.data)
  };
  return { data: input.data, viewModel };
}

// packages/tx/1688/search/offer-layout.ts
function isSpecialAd(node) {
  return node.typeFlag === "17" || node.typeFlag === "30";
}
function insertData(offers, ads, colCnt) {
  const specialAd = ads.find(isSpecialAd);
  const regularAds = specialAd ? ads.filter((ad) => !isSpecialAd(ad)) : ads;
  const result = [];
  let adIndex = 0;
  for (let index = 0; index < offers.length; index += 1) {
    result.push(offers[index]);
    if ((index + 1) % (colCnt - 1) === 0 && regularAds[adIndex]) {
      result.push(regularAds[adIndex]);
      adIndex += 1;
    }
  }
  if (specialAd) result.unshift(specialAd);
  return result;
}
function insertAds(offers, ads, colCnt) {
  if (ads.length === 0) return offers;
  const dividerIndex = offers.findIndex((offer) => offer.cellType === "pc_less_search") + 1;
  if (dividerIndex < 1) return insertData(offers, ads, colCnt);
  const prefix = offers.slice(0, dividerIndex);
  const suffix = offers.slice(dividerIndex);
  const prefixAdCount = Math.floor(prefix.length / (colCnt - 1));
  return [
    ...insertData(prefix, ads.slice(0, prefixAdCount), colCnt),
    ...insertData(suffix, ads.slice(prefixAdCount), colCnt)
  ];
}
function processAlibaba1688OfferLayout(input) {
  const colCnt = Math.max(2, Math.floor(input.colCnt) || 5);
  const pageSize = Math.max(1, Math.floor(input.pageSize ?? 60) || 60);
  const offers = input.offers.slice();
  const carry = input.carry ?? [];
  if (carry.length > 0) {
    const firstNaturalOffer = offers.findIndex((node) => node.item?.occupyType === "\u81EA\u7136\u4F4D");
    offers.splice(firstNaturalOffer < 0 ? 0 : firstNaturalOffer, 0, ...carry);
  }
  let ads = input.ads.slice();
  if (ads.some(isSpecialAd)) {
    ads = [{ empty: true }, { empty: true }, ...ads];
  }
  const dividerIndex = offers.findIndex((offer) => offer.cellType === "pc_less_search");
  if (dividerIndex > -1) {
    const prefixLength = offers.slice(0, dividerIndex).length;
    const remainder2 = prefixLength % (colCnt - 1);
    if (prefixLength > 0 && remainder2 > 0) {
      const count = colCnt - 1 - remainder2;
      const adStart = prefixLength < colCnt ? 0 : Math.floor(prefixLength / (colCnt - 1));
      offers.splice(prefixLength, 0, ...ads.splice(adStart, count));
    }
  }
  const nodes = insertAds(offers, ads, colCnt);
  if (input.isLastPage || nodes.length <= pageSize) return { nodes, carry: [] };
  const renderedDividerIndex = nodes.findIndex((node) => node.cellType === "pc_less_search") + 1;
  const remainder = (renderedDividerIndex > 0 ? nodes.length - renderedDividerIndex : nodes.length) % colCnt;
  if (remainder <= 0) return { nodes, carry: [] };
  return {
    nodes: nodes.slice(0, -remainder),
    carry: nodes.slice(-remainder)
  };
}

// packages/tx/1688/search/passive-observation.ts
var ALIBABA_1688_SEARCH_RESULTS_OBSERVATION = {
  id: "1688-search-results",
  mode: "network-response",
  lifecycle: "page",
  request: {
    urlIncludes: [
      "p4psearch.1688.com/hamlet/async/v1.json",
      "mtop.relationrecommend.wirelessrecommend.recommend"
    ]
  },
  captureBody: true
};
var ALIBABA_1688_SEARCH_CACHE_REFRESH_SIGNAL_PREFIX = "DABI_1688_SEARCH_CACHE_REFRESH:";
var ALIBABA_1688_SEARCH_CACHE_REFRESH_SIGNAL_JS = `console.info('${ALIBABA_1688_SEARCH_CACHE_REFRESH_SIGNAL_PREFIX}' + Date.now())`;
var ALIBABA_1688_SEARCH_CACHE_REFRESH_OBSERVATION = {
  id: "1688-search-cache-refresh",
  mode: "dom-signal",
  lifecycle: "page",
  installScript: "void 0",
  signalPrefix: ALIBABA_1688_SEARCH_CACHE_REFRESH_SIGNAL_PREFIX
};
var alibaba1688SearchObservations = [
  ALIBABA_1688_SEARCH_RESULTS_OBSERVATION,
  ALIBABA_1688_SEARCH_CACHE_REFRESH_OBSERVATION
];
var latestByTab2 = /* @__PURE__ */ new Map();
var stableCoverByTab = /* @__PURE__ */ new Map();
var visitedMaxPageByDataset2 = /* @__PURE__ */ new Map();
var CACHE_LIMIT3 = 40;
function record13(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function cleanString3(value) {
  return value == null ? "" : String(value).trim();
}
function positiveInteger10(value) {
  const number4 = Math.floor(Number(value));
  return Number.isFinite(number4) && number4 > 0 ? number4 : null;
}
function decodeBody4(bodyText, base64Encoded) {
  const text13 = base64Encoded ? import_node_buffer4.Buffer.from(bodyText ?? "", "base64").toString("utf8") : bodyText ?? "";
  const trimmed = text13.trim();
  const jsonp = /^[^(]+\(([\s\S]*)\)\s*;?$/u.exec(trimmed);
  for (const candidate of [trimmed, jsonp?.[1]]) {
    if (!candidate) continue;
    try {
      return JSON.parse(candidate);
    } catch {
    }
  }
  return null;
}
function stripHighlight(value) {
  return cleanString3(value).replace(/<[^>]*>/gu, "");
}
function serviceTags(value) {
  const tags = record13(value);
  if (!tags) return [];
  return Array.from(new Set(Object.values(tags).map((item) => cleanString3(record13(item)?.tagName)).filter(Boolean)));
}
function activityText(value) {
  if (!Array.isArray(value)) return "";
  return Array.from(new Set(value.map((item) => cleanString3(record13(item)?.activityName || record13(item)?.couponName)).filter(Boolean))).join("\uFF1B");
}
function normalizeApiItem(value, page, asyncBatch) {
  const raw = record13(value);
  if (!raw) return null;
  const offerId = cleanString3(raw.offerId || raw.offerid || raw.itemId).match(/^\d+$/u)?.[0] ?? "";
  const title = stripHighlight(raw.simpleSubject || raw.subject || raw.title);
  if (!offerId || !title) return null;
  const price = cleanString3(raw.price || raw.strPriceMoney);
  const saleVolume = cleanString3(raw.saleVolume || raw.salesVolume);
  const unit = cleanString3(raw.unit) || "\u4EF6";
  const promoted = raw.isP4p === true || raw.isP4p === 1 || raw.isP4p === "true" || raw.adType === "ad";
  return {
    offerId,
    title,
    detailUrl: `https://detail.1688.com/offer/${offerId}.html`,
    ...cleanString3(raw.imgUrl) ? { mainImage: cleanString3(raw.imgUrl) } : {},
    ...price ? { priceText: price.startsWith("\uFFE5") || price.startsWith("\xA5") ? price : `\uFFE5${price}` } : {},
    ...saleVolume && saleVolume !== "0" ? { tradeText: `\u6210\u4EA4${saleVolume}${unit}` } : {},
    ...cleanString3(raw.company) ? { company: cleanString3(raw.company) } : {},
    ...activityText(raw.marketingTagList) ? { activityText: activityText(raw.marketingTagList) } : {},
    serviceTags: serviceTags(raw.offerTagMap),
    occupyType: promoted ? "\u5E7F\u544A\u4F4D" : "\u81EA\u7136\u4F4D",
    sourcePage: page,
    requestBeginPage: page,
    requestAsyncBatch: asyncBatch
  };
}
function trueLike3(value) {
  return value === true || value === 1 || cleanString3(value).toLowerCase() === "true";
}
function httpUrl5(value) {
  const text13 = cleanString3(value);
  if (!text13) return "";
  const normalized = text13.startsWith("//") ? `https:${text13}` : text13;
  try {
    const url4 = new URL(normalized);
    return url4.protocol === "http:" || url4.protocol === "https:" ? url4.toString() : "";
  } catch {
    return "";
  }
}
function itemTags(...groups) {
  return Array.from(new Set(groups.flatMap((group) => {
    if (!Array.isArray(group)) return [];
    return group.map((entry) => {
      const tag = record13(entry);
      return cleanString3(tag?.text || tag?.title || tag?.name || tag?.tagName);
    }).filter(Boolean);
  })));
}
function normalizeMtopOfferItem(value, page, forcePromoted = false) {
  const entry = record13(value);
  const raw = record13(entry?.data) ?? entry;
  if (!raw) return null;
  const offerId = cleanString3(raw.offerId || raw.offerid || raw.itemId).match(/^\d+$/u)?.[0] ?? "";
  const title = stripHighlight(raw.title || raw.subject || raw.simpleSubject);
  if (!offerId || !title) return null;
  const priceInfo = record13(raw.priceInfo);
  const afterPrice = record13(raw.afterPrice);
  const offerTags = record13(raw.offerTags);
  const detailUrl = httpUrl5(raw.linkUrl || raw.detailUrl) || `https://detail.1688.com/offer/${offerId}.html`;
  const price = cleanString3(priceInfo?.price || raw.price || raw.strPriceMoney);
  const tradeText2 = cleanString3(afterPrice?.text || raw.saleVolume || raw.salesVolume);
  const promoted = forcePromoted || trueLike3(raw.isBid) || trueLike3(raw.realBid) || trueLike3(raw.isP4P) || cleanString3(raw.type).toLowerCase() === "bid" || /(?:[?&])_p_isad=1(?:&|$)/u.test(detailUrl);
  return {
    offerId,
    title,
    detailUrl,
    ...httpUrl5(raw.offerPicUrl || raw.odPicUrl || raw.imgUrl) ? {
      mainImage: httpUrl5(raw.offerPicUrl || raw.odPicUrl || raw.imgUrl)
    } : {},
    ...price ? { priceText: price.startsWith("\uFFE5") || price.startsWith("\xA5") ? price : `\uFFE5${price}` } : {},
    ...tradeText2 ? { tradeText: tradeText2 } : {},
    ...cleanString3(raw.loginId || record13(raw.shop)?.text || raw.company) ? {
      company: cleanString3(raw.loginId || record13(raw.shop)?.text || raw.company)
    } : {},
    serviceTags: itemTags(raw.tags, raw.offerMiddle, offerTags?.serviceTags),
    occupyType: promoted ? "\u5E7F\u544A\u4F4D" : "\u81EA\u7136\u4F4D",
    sourcePage: page,
    requestBeginPage: page,
    requestAsyncBatch: 1
  };
}
function parseMtopRequestParams(requestUrl) {
  const encoded = requestUrl.searchParams.get("data");
  if (!encoded) return null;
  try {
    const data = record13(JSON.parse(encoded));
    return typeof data?.params === "string" ? record13(JSON.parse(data.params)) : record13(data?.params);
  } catch {
    return null;
  }
}
function normalizeMtopLayoutNode(value, page, forcePromoted = false) {
  const entry = record13(value);
  const raw = record13(entry?.data) ?? entry;
  const item = normalizeMtopOfferItem(value, page, forcePromoted);
  return {
    ...item ? { item } : {},
    ...cleanString3(entry?.cellType || raw?.cellType) ? {
      cellType: cleanString3(entry?.cellType || raw?.cellType)
    } : {},
    ...cleanString3(entry?.typeFlag || raw?.typeFlag) ? {
      typeFlag: cleanString3(entry?.typeFlag || raw?.typeFlag)
    } : {}
  };
}
var FILTER_REQUEST_KEYS = [
  "featurePair",
  "postCategoryId",
  "province",
  "city",
  "priceStart",
  "priceEnd"
];
function filterScopeParams2(filterScope) {
  try {
    const entries = JSON.parse(filterScope);
    if (!Array.isArray(entries)) return /* @__PURE__ */ new Map();
    return new Map(entries.filter((entry) => Array.isArray(entry) && entry.length === 2 && typeof entry[0] === "string").map(([key, value]) => [key, cleanString3(value)]));
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function normalizedFilterValue(key, value) {
  const cleaned = cleanString3(value);
  return key === "featurePair" || key === "postCategoryId" ? cleaned.split(/[;,]/u).map(cleanString3).filter(Boolean).sort().join(",") : cleaned;
}
function requestMatchesFilterScope2(params, filterScope) {
  const expected = filterScopeParams2(filterScope);
  return FILTER_REQUEST_KEYS.every((key) => normalizedFilterValue(key, params[key]) === normalizedFilterValue(key, expected.get(key)));
}
function observationKey4(context) {
  return context.tabId == null ? context.pageIdentitySeed ?? context.pageIdentity ?? context.url : `tab:${context.tabId}`;
}
function observationDatasetKey2(input) {
  return [
    observationKey4(input.context),
    input.pageVariant ?? "graph",
    input.keyword,
    input.filterScope,
    input.sort ?? "default"
  ].join("\0");
}
function rememberAlibaba1688SearchVisitedPage(input) {
  const page = positiveInteger10(input.page) ?? 1;
  const itemCount = Math.max(0, Math.floor(Number(input.itemCount) || 0));
  if (!input.keyword) return { page, itemCount };
  const key = observationDatasetKey2(input);
  const previous = visitedMaxPageByDataset2.get(key);
  const remembered = !previous || page > previous.page ? { page, itemCount } : page === previous.page ? { page, itemCount: Math.max(previous.itemCount, itemCount) } : previous;
  visitedMaxPageByDataset2.delete(key);
  visitedMaxPageByDataset2.set(key, remembered);
  while (visitedMaxPageByDataset2.size > CACHE_LIMIT3) {
    const oldest = visitedMaxPageByDataset2.keys().next().value;
    if (oldest == null) break;
    visitedMaxPageByDataset2.delete(oldest);
  }
  return remembered;
}
function previewImageUrl(value) {
  const raw = cleanString3(value);
  if (!raw) return "";
  const absolute = raw.startsWith("//") ? `https:${raw}` : raw;
  try {
    const url4 = new URL(absolute);
    return url4.protocol === "http:" || url4.protocol === "https:" ? url4.toString() : "";
  } catch {
    return "";
  }
}
function stabilizeAlibaba1688SearchCoverImage(context, data) {
  const key = observationKey4(context);
  const keyword = data.keyword.trim();
  const previous = stableCoverByTab.get(key);
  if (previous && previous.keyword === keyword && previous.filterScope === data.filterScope && previous.pageVariant === (data.pageVariant ?? "graph") && previous.sort === (data.sort ?? "default")) return { ...data, coverImage: previous.url };
  if (previous) stableCoverByTab.delete(key);
  const incoming = previewImageUrl(data.coverImage) || previewImageUrl(data.visibleItems.find((item) => item.mainImage)?.mainImage);
  if (!keyword || !incoming) return data;
  stableCoverByTab.set(key, {
    keyword,
    filterScope: data.filterScope,
    pageVariant: data.pageVariant ?? "graph",
    sort: data.sort ?? "default",
    url: incoming
  });
  while (stableCoverByTab.size > CACHE_LIMIT3) {
    const oldest = stableCoverByTab.keys().next().value;
    if (oldest == null) break;
    stableCoverByTab.delete(oldest);
  }
  return { ...data, coverImage: incoming };
}
function extractAlibaba1688ObservedBatch(input) {
  let url4;
  try {
    url4 = new URL(input.requestUrl);
  } catch {
    return null;
  }
  const contextUrl = input.contextUrl || input.requestUrl;
  const pageVariant2 = alibaba1688SearchPageVariantFromUrl(contextUrl);
  const sort2 = alibaba1688SearchSortFromUrl(contextUrl);
  const contextScopeKey = alibaba1688SearchScopeKeyFromUrl(contextUrl);
  if (/mtop\.relationrecommend\.wirelessrecommend\.recommend/iu.test(url4.searchParams.get("api") ?? url4.href)) {
    const body2 = record13(decodeBody4(input.bodyText, input.base64Encoded));
    const responseData = record13(body2?.data);
    const responsePayload = record13(responseData?.data);
    const offer2 = record13(responsePayload?.OFFER);
    const list2 = Array.isArray(offer2?.items) ? offer2.items : [];
    const advertisement = record13(responsePayload?.ADVERTISEMENT);
    const advertisementData = record13(advertisement?.data) ?? advertisement;
    const cpt = Array.isArray(advertisementData?.cpt) ? advertisementData.cpt : [];
    const cpc = Array.isArray(advertisementData?.cpc) ? advertisementData.cpc : [];
    const keyword2 = cleanString3(offer2?.keywords) || cleanString3(input.expectedKeyword) || alibaba1688SearchKeywordFromUrl(contextUrl);
    const contextPage = (() => {
      try {
        return positiveInteger10(new URL(contextUrl).searchParams.get("beginPage"));
      } catch {
        return null;
      }
    })();
    const requestParams = parseMtopRequestParams(url4);
    if (!requestParams || !requestMatchesFilterScope2(requestParams, contextScopeKey)) return null;
    const page2 = positiveInteger10(requestParams?.beginPage || requestParams?.page) || contextPage || 1;
    const pageSize = positiveInteger10(requestParams?.pageSize) || 60;
    const found = positiveInteger10(offer2?.found) || 1;
    const pageCount = Math.ceil(found / pageSize);
    const hasMore = cleanString3(offer2?.hasMore).toLowerCase();
    const isLastPage = hasMore === "false" || hasMore === "0" || pageCount <= 1 || page2 >= pageCount;
    const offerColCnt = Math.max(2, positiveInteger10(input.offerColCnt) || 5);
    const carry = (input.offerSearchLayoutCarry ?? []).map((node) => ({
      ...node,
      ...node.item ? { item: { ...node.item, sourcePage: page2 } } : {}
    }));
    const layout = processAlibaba1688OfferLayout({
      offers: list2.map((item) => normalizeMtopLayoutNode(item, page2)),
      ads: [...cpt, ...cpc].map((item) => normalizeMtopLayoutNode(item, page2, true)),
      carry,
      colCnt: offerColCnt,
      pageSize,
      isLastPage
    });
    const items2 = layout.nodes.map((node) => node.item).filter((item) => item != null);
    if (!keyword2 || items2.length === 0) return null;
    return {
      keyword: keyword2,
      scopeKey: contextScopeKey,
      pageVariant: pageVariant2,
      sort: sort2,
      page: page2,
      asyncBatch: 1,
      terminal: true,
      items: items2,
      offerSearchLayoutCarry: layout.carry,
      offerColCnt,
      offerSearchRawItemCount: list2.length,
      offerSearchTotalPages: pageCount
    };
  }
  if (url4.hostname !== "p4psearch.1688.com" || url4.pathname !== "/hamlet/async/v1.json") return null;
  const keyword = cleanString3(url4.searchParams.get("keyword") || url4.searchParams.get("keywords"));
  const page = positiveInteger10(url4.searchParams.get("beginpage"));
  const asyncBatch = positiveInteger10(url4.searchParams.get("asyncreq"));
  if (!keyword || !page || !asyncBatch) return null;
  if (!requestMatchesFilterScope2(Object.fromEntries(url4.searchParams.entries()), contextScopeKey)) return null;
  const body = record13(decodeBody4(input.bodyText, input.base64Encoded));
  const offer = record13(record13(body?.module)?.offer);
  const list = Array.isArray(offer?.list) ? offer.list : [];
  const items = list.map((item) => normalizeApiItem(item, page, asyncBatch)).filter((item) => item !== null);
  return {
    keyword,
    scopeKey: contextScopeKey,
    pageVariant: pageVariant2,
    sort: sort2,
    page,
    asyncBatch,
    terminal: list.length < 20,
    items
  };
}
function touchState2(key, state) {
  latestByTab2.delete(key);
  latestByTab2.set(key, state);
  while (latestByTab2.size > CACHE_LIMIT3) {
    const oldest = latestByTab2.keys().next().value;
    if (oldest == null) break;
    latestByTab2.delete(oldest);
  }
}
function remember3(context, batch) {
  const key = observationKey4(context);
  const previous = latestByTab2.get(key);
  const reset = !previous || previous.keyword !== batch.keyword || previous.scopeKey !== batch.scopeKey || previous.pageVariant !== batch.pageVariant || previous.sort !== batch.sort;
  const state = reset ? {
    keyword: batch.keyword,
    scopeKey: batch.scopeKey,
    pageVariant: batch.pageVariant,
    sort: batch.sort,
    pages: /* @__PURE__ */ new Map()
  } : previous;
  const page = state.pages.get(batch.page) ?? { batches: /* @__PURE__ */ new Map() };
  page.batches.set(batch.asyncBatch, batch);
  state.pages.set(batch.page, page);
  touchState2(key, state);
  return state;
}
function dedupeItems(items) {
  return Array.from(new Map(items.map((item) => [item.offerId, item])).values());
}
function pageSnapshot(pageNumber, page) {
  const batches = Array.from(page.batches.values()).filter((batch) => batch.asyncBatch > 0 && batch.asyncBatch <= 6).sort((left, right) => left.asyncBatch - right.asyncBatch).map((batch) => ({
    batch: batch.asyncBatch,
    terminal: batch.terminal || batch.asyncBatch >= 6,
    items: dedupeItems(batch.items),
    ...batch.offerSearchLayoutCarry === void 0 ? {} : {
      offerSearchLayoutCarry: batch.offerSearchLayoutCarry
    },
    ...batch.offerColCnt === void 0 ? {} : { offerColCnt: batch.offerColCnt },
    ...batch.offerSearchRawItemCount === void 0 ? {} : {
      offerSearchRawItemCount: batch.offerSearchRawItemCount
    },
    ...batch.offerSearchTotalPages === void 0 ? {} : {
      offerSearchTotalPages: batch.offerSearchTotalPages
    }
  }));
  if (batches.length === 0) return null;
  return {
    page: pageNumber,
    batches
  };
}
function pageItemCounts2(pages) {
  const seen = /* @__PURE__ */ new Set();
  let expectedPage = 1;
  return pages.slice().sort((left, right) => left.page - right.page).map((snapshot) => {
    const items = dedupeItems(snapshot.batches.flatMap((batch) => batch.items));
    const contiguous = snapshot.page === expectedPage;
    if (contiguous) {
      expectedPage += 1;
      for (const item of items) seen.add(item.offerId);
    }
    return {
      page: snapshot.page,
      itemCount: items.length,
      ...contiguous ? { prefixItemCount: seen.size } : {}
    };
  });
}
function getAlibaba1688ObservedPageCache(input) {
  const state = latestByTab2.get(observationKey4(input.context));
  if (!state || state.keyword !== input.keyword || input.filterScope && state.scopeKey !== input.filterScope || input.pageVariant && state.pageVariant !== input.pageVariant || input.sort && state.sort !== input.sort) return null;
  const pages = Array.from(state.pages.entries()).map(([pageNumber, page]) => pageSnapshot(pageNumber, page)).filter((page) => page !== null).sort((left, right) => left.page - right.page);
  return { scopeKey: state.scopeKey, pages };
}
function recordAlibaba1688SearchPageSnapshots(input) {
  const key = observationKey4(input.context);
  const previous = latestByTab2.get(key);
  const effectiveScopeKey = input.scopeKey || previous?.scopeKey;
  if (!effectiveScopeKey) return;
  const reset = !previous || previous.keyword !== input.keyword || previous.scopeKey !== effectiveScopeKey || previous.pageVariant !== (input.pageVariant ?? "graph") || previous.sort !== (input.sort ?? "default");
  const state = reset ? {
    keyword: input.keyword,
    scopeKey: effectiveScopeKey,
    pageVariant: input.pageVariant ?? "graph",
    sort: input.sort ?? "default",
    pages: /* @__PURE__ */ new Map()
  } : previous;
  for (const snapshot of input.pages) {
    if (snapshot.page <= 0 || snapshot.batches.length === 0) continue;
    const page = state.pages.get(snapshot.page) ?? { batches: /* @__PURE__ */ new Map() };
    for (const batch of snapshot.batches) {
      if (batch.batch <= 0 || batch.batch > 6) continue;
      page.batches.set(batch.batch, {
        keyword: input.keyword,
        scopeKey: effectiveScopeKey,
        pageVariant: input.pageVariant ?? "graph",
        sort: input.sort ?? "default",
        page: snapshot.page,
        asyncBatch: batch.batch,
        terminal: batch.terminal || batch.batch >= 6,
        items: dedupeItems(batch.items),
        ...batch.offerSearchLayoutCarry === void 0 ? {} : {
          offerSearchLayoutCarry: batch.offerSearchLayoutCarry
        },
        ...batch.offerColCnt === void 0 ? {} : { offerColCnt: batch.offerColCnt },
        ...batch.offerSearchRawItemCount === void 0 ? {} : {
          offerSearchRawItemCount: batch.offerSearchRawItemCount
        },
        ...batch.offerSearchTotalPages === void 0 ? {} : {
          offerSearchTotalPages: batch.offerSearchTotalPages
        }
      });
    }
    state.pages.set(snapshot.page, page);
  }
  touchState2(key, state);
}
function getAlibaba1688ObservedItems(input) {
  const page = getAlibaba1688ObservedPageCache(input)?.pages.find((snapshot) => snapshot.page === input.page);
  return dedupeItems(page?.batches.flatMap((batch) => batch.items) ?? []);
}
function getAlibaba1688ObservedPages(input) {
  return getAlibaba1688ObservedPageCache(input)?.pages.map((page) => page.page) ?? [];
}
function getAlibaba1688ObservedPageItemCounts(input) {
  return pageItemCounts2(getAlibaba1688ObservedPageCache(input)?.pages ?? []);
}
function mergeItems(domItems, apiItems) {
  const items = new Map(domItems.map((item) => [item.offerId, item]));
  for (const apiItem of apiItems) {
    const domItem = items.get(apiItem.offerId);
    items.set(apiItem.offerId, {
      ...domItem,
      ...apiItem,
      serviceTags: Array.from(/* @__PURE__ */ new Set([...domItem?.serviceTags ?? [], ...apiItem.serviceTags]))
    });
  }
  return Array.from(items.values());
}
async function observeAlibaba1688Search(context) {
  if (context.event.mode === "dom-signal") {
    if (!context.event.message.startsWith(ALIBABA_1688_SEARCH_CACHE_REFRESH_SIGNAL_PREFIX)) return null;
    let data2 = normalizeAlibaba1688SearchSummary(
      await context.eval(ALIBABA_1688_SEARCH_PROBE_JS).catch(() => null),
      {
        keyword: alibaba1688SearchKeywordFromUrl(context.url),
        pageTitle: context.title ?? "",
        pageVariant: alibaba1688SearchPageVariantFromUrl(context.url),
        sort: alibaba1688SearchSortFromUrl(context.url),
        filterScope: alibaba1688SearchScopeKeyFromUrl(context.url),
        dimensions: []
      }
    );
    const visited2 = rememberAlibaba1688SearchVisitedPage({
      context,
      keyword: data2.keyword,
      filterScope: data2.filterScope,
      pageVariant: data2.pageVariant,
      sort: data2.sort,
      page: data2.currentPage,
      itemCount: Math.max(data2.rawVisibleCount ?? 0, data2.visibleItems.length)
    });
    data2.visitedMaxPage = visited2.page;
    data2.visitedMaxPageItemCount = visited2.itemCount;
    data2.collectedPages = getAlibaba1688ObservedPages({
      context,
      keyword: data2.keyword,
      filterScope: data2.filterScope,
      pageVariant: data2.pageVariant,
      sort: data2.sort
    });
    data2.collectedPageItemCounts = getAlibaba1688ObservedPageItemCounts({
      context,
      keyword: data2.keyword,
      filterScope: data2.filterScope,
      pageVariant: data2.pageVariant,
      sort: data2.sort
    });
    data2 = stabilizeAlibaba1688SearchCoverImage(context, data2);
    return buildAlibaba1688SearchResult({ data: data2, url: context.url, title: context.title });
  }
  if (context.event.mode !== "network-response") return null;
  const extractionInput = {
    requestUrl: context.event.request.url,
    contextUrl: context.url,
    bodyText: context.event.bodyText,
    base64Encoded: context.event.base64Encoded
  };
  let batch = extractAlibaba1688ObservedBatch(extractionInput);
  if (!batch) return null;
  await context.sleep(120);
  let data = normalizeAlibaba1688SearchSummary(
    await context.eval(ALIBABA_1688_SEARCH_PROBE_JS).catch(() => null),
    {
      keyword: batch.keyword,
      pageTitle: context.title ?? "",
      pageVariant: batch.pageVariant,
      sort: batch.sort,
      filterScope: batch.scopeKey,
      dimensions: []
    }
  );
  if (isAlibaba1688MtopSearchPageVariant(batch.pageVariant)) {
    const previous = latestByTab2.get(observationKey4(context));
    const previousCarry = previous?.keyword === batch.keyword && previous.scopeKey === batch.scopeKey ? previous.pages.get(batch.page - 1)?.batches.get(1)?.offerSearchLayoutCarry : void 0;
    batch = extractAlibaba1688ObservedBatch({
      ...extractionInput,
      offerColCnt: data.offerColCnt,
      offerSearchLayoutCarry: previousCarry
    }) ?? batch;
  }
  if (data.keyword !== batch.keyword || data.filterScope !== batch.scopeKey) return null;
  const observedState = remember3(context, batch);
  data.collectedPages = Array.from(observedState.pages.keys()).sort((left, right) => left - right);
  data.collectedPageItemCounts = pageItemCounts2(Array.from(observedState.pages.entries()).map(([page, observedPage]) => pageSnapshot(page, observedPage)).filter((snapshot) => snapshot !== null));
  if (data.currentPage === batch.page && batch.pageVariant === "graph") {
    data.requestBeginPage = batch.page;
    data.requestAsyncBatch = batch.asyncBatch;
  }
  if (data.currentPage === batch.page) {
    data.visibleItems = mergeItems(
      data.visibleItems,
      getAlibaba1688ObservedItems({
        context,
        keyword: data.keyword,
        page: data.currentPage,
        filterScope: data.filterScope,
        pageVariant: data.pageVariant,
        sort: data.sort
      })
    );
  }
  const visited = rememberAlibaba1688SearchVisitedPage({
    context,
    keyword: data.keyword,
    filterScope: data.filterScope,
    pageVariant: data.pageVariant,
    sort: data.sort,
    page: data.currentPage,
    itemCount: Math.max(data.rawVisibleCount ?? 0, data.visibleItems.length)
  });
  data.visitedMaxPage = visited.page;
  data.visitedMaxPageItemCount = visited.itemCount;
  data = stabilizeAlibaba1688SearchCoverImage(context, data);
  return buildAlibaba1688SearchResult({ data, url: context.url, title: context.title });
}

// packages/tx/1688/search/api.ts
var ALIBABA_1688_SEARCH_API_TIMEOUT_MS = 45e3;
var ALIBABA_1688_SEARCH_REQUEST_DELAY_MIN_MS = 5e3;
var ALIBABA_1688_SEARCH_REQUEST_DELAY_MAX_MS = 1e4;
var ALIBABA_1688_SEARCH_BATCHES_PER_PAGE = 6;
function record14(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function cleanString4(value, max = 2048) {
  return value == null ? "" : String(value).trim().slice(0, max);
}
function positiveInt(value, fallback) {
  const number4 = Math.floor(Number(value));
  return Number.isFinite(number4) && number4 > 0 ? number4 : fallback;
}
function nonNegativeInt(value) {
  const number4 = Math.floor(Number(value));
  return Number.isFinite(number4) && number4 >= 0 ? number4 : 0;
}
function dedupe(items) {
  return Array.from(new Map(items.map((item) => [item.offerId, item])).values());
}
function dedupeAcrossPages(items) {
  const seen = /* @__PURE__ */ new Set();
  return items.filter((item) => {
    if (seen.has(item.offerId)) return false;
    seen.add(item.offerId);
    return true;
  });
}
function mtopFailureReason(value) {
  const raw = record14(value);
  const body = record14(raw?.body);
  const ret = Array.isArray(body?.ret) ? body.ret.map((entry) => cleanString4(entry, 256)).filter(Boolean).join("\uFF1B") : cleanString4(body?.ret, 256);
  if (ret && !/^SUCCESS(?:::|$)/iu.test(ret)) return `MTop \u8FD4\u56DE ${ret}`;
  const responseData = record14(body?.data);
  const payload = record14(responseData?.data);
  const offer = record14(payload?.OFFER);
  const responseCode = cleanString4(offer?.code || responseData?.code, 64);
  if (responseCode && responseCode !== "200") return `OFFER \u8FD4\u56DE code=${responseCode}`;
  if (!offer) {
    const keys = payload ? Object.keys(payload).slice(0, 8).join(", ") : "";
    return keys ? `\u54CD\u5E94\u7F3A\u5C11 OFFER\uFF0C\u4EC5\u5305\u542B ${keys}` : "\u54CD\u5E94\u7F3A\u5C11 OFFER \u6570\u636E";
  }
  const itemCount = Array.isArray(offer.items) ? offer.items.length : 0;
  return itemCount === 0 ? "OFFER.items \u4E3A\u7A7A" : `OFFER.items \u7684 ${itemCount} \u6761\u6570\u636E\u65E0\u6CD5\u5F52\u4E00\u5316`;
}
function collectedItemsThrough(pageBatches, page, batch) {
  return dedupe(Array.from(pageBatches.entries()).flatMap(([sourcePage, batches]) => sourcePage < page ? Array.from(batches.values()).flatMap((snapshot) => snapshot.items) : sourcePage === page ? Array.from(batches.values()).filter((snapshot) => snapshot.batch <= batch).flatMap((snapshot) => snapshot.items) : []));
}
function alibaba1688SearchRequestDelayMs(random = Math.random) {
  const unit = Number(random());
  const normalized = Number.isFinite(unit) ? Math.max(0, unit) : 0;
  return Math.min(
    ALIBABA_1688_SEARCH_REQUEST_DELAY_MAX_MS,
    ALIBABA_1688_SEARCH_REQUEST_DELAY_MIN_MS + Math.floor(normalized * (ALIBABA_1688_SEARCH_REQUEST_DELAY_MAX_MS - ALIBABA_1688_SEARCH_REQUEST_DELAY_MIN_MS + 1))
  );
}
function buildAlibaba1688SearchApiRequestSource(input) {
  const safeInput = {
    keyword: cleanString4(input.keyword, 128),
    page: positiveInt(input.page, 1),
    batch: Math.min(ALIBABA_1688_SEARCH_BATCHES_PER_PAGE, positiveInt(input.batch, 1)),
    delayMs: Math.min(
      ALIBABA_1688_SEARCH_REQUEST_DELAY_MAX_MS,
      Math.max(ALIBABA_1688_SEARCH_REQUEST_DELAY_MIN_MS, nonNegativeInt(input.delayMs))
    )
  };
  return String.raw`(async () => {
    const input = ${JSON.stringify(safeInput)};
    const fail = (code, message) => {
      const error = new Error(message);
      error.code = code;
      throw error;
    };
    const clean = (value) => value == null ? '' : String(value).trim();
    ${buildAlibaba1688SecurityGuardSource()}
    const findRuntime = () => {
      const candidates = Array.from(document.querySelectorAll('#offerList .offer_exp, #offerList'));
      for (const candidate of candidates) {
        for (let node = candidate; node; node = node.parentElement) {
          const key = Object.getOwnPropertyNames(node)
            .find((name) => name.startsWith('__reactInternalInstance$'));
          let host = key ? node[key] : null;
          for (let depth = 0; host && depth < 30; depth += 1, host = host._hostParent) {
            const owner = host._currentElement && host._currentElement._owner;
            const instance = owner && owner._instance;
            if (
              instance?.props?.formParams
              && typeof instance?.props?.dispatch === 'function'
              && Array.isArray(instance?.props?.list)
            ) {
              return instance;
            }
          }
        }
      }
      return null;
    };
    const initialUrl = location.href;
    const runtime = findRuntime();
    if (!runtime) fail('ALIBABA_1688_SEARCH_RUNTIME_MISSING', '没有找到 1688 页面内置搜索接口');
    const formParams = runtime?.props?.formParams || {};
    const runtimeKeyword = clean(formParams.keyword || formParams.keywords || window.pageConfig?.keywords);
    if (!input.keyword || (runtimeKeyword && runtimeKeyword !== input.keyword)) {
      fail('ALIBABA_1688_SEARCH_SCOPE_CHANGED', '采集过程中搜索关键词发生变化');
    }
    if (alibaba1688SecurityBlocked()) fail('ALIBABA_1688_SECURITY_VERIFICATION_REQUIRED', '1688 要求安全验证，请在当前页面处理后重试');
    await new Promise((resolve) => setTimeout(resolve, input.delayMs));
    if (location.href !== initialUrl) fail('ALIBABA_1688_SEARCH_SCOPE_CHANGED', '采集过程中页面地址发生变化');
    if (alibaba1688SecurityBlocked()) fail('ALIBABA_1688_SECURITY_VERIFICATION_REQUIRED', '1688 要求安全验证，请在当前页面处理后重试');

    const endpoint = window.location.href.includes('pre-p4psearch.1688.com')
      || window.location.href.includes('preMode')
      ? 'https://pre-p4psearch.1688.com/hamlet/async/v1.json'
      : 'https://p4psearch.1688.com/hamlet/async/v1.json';
    if (runtime.props.isLoading) {
      fail('ALIBABA_1688_SEARCH_RUNTIME_BUSY', '1688 页面仍在加载上一批数据，请稍后重试');
    }
    const snapshot = {
      list: runtime.props.list.slice(),
      reqOnlyList: runtime.props.reqOnlyList,
      formParams: { ...runtime.props.formParams },
      isLoading: runtime.props.isLoading,
      bodyLoading: runtime.props.bodyLoading,
      isEnd: runtime.props.isEnd
    };
    const previousBatch = runtime.props.reqOnlyList;
    let items = [];
    try {
      runtime.props.dispatch('offer/getGraphList', {
        beginpage: input.page,
        asyncreq: input.batch,
        keyword: input.keyword
      });
      const deadline = Date.now() + 25_000;
      while (Date.now() < deadline) {
        if (!runtime.props.isLoading && runtime.props.reqOnlyList !== previousBatch) break;
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
      if (runtime.props.reqOnlyList === previousBatch) {
        fail('ALIBABA_1688_SEARCH_API_TIMEOUT', '1688 页面内置搜索接口请求超时');
      }
      items = Array.isArray(runtime.props.reqOnlyList)
        ? runtime.props.reqOnlyList.slice()
        : [];
    } finally {
      runtime.props.dispatch('offer/setValues', {
        list: snapshot.list,
        reqOnlyList: snapshot.reqOnlyList,
        isLoading: snapshot.isLoading,
        bodyLoading: snapshot.bodyLoading,
        isEnd: snapshot.isEnd
      });
      runtime.props.dispatch('offer/setParams', snapshot.formParams);
    }
    if (alibaba1688SecurityBlocked()) fail('ALIBABA_1688_SECURITY_VERIFICATION_REQUIRED', '1688 要求安全验证，请在当前页面处理后重试');
    const requestUrl = new URL(endpoint);
    requestUrl.searchParams.set('keyword', input.keyword);
    requestUrl.searchParams.set('beginpage', String(input.page));
    requestUrl.searchParams.set('asyncreq', String(input.batch));
    return {
      keyword: input.keyword,
      page: input.page,
      batch: input.batch,
      delayMs: input.delayMs,
      requestUrl: requestUrl.toString(),
      body: { success: true, module: { offer: { list: items } } }
    };
  })()`;
}
function buildAlibaba1688OfferSearchApiRequestSource(input) {
  const safeInput = {
    keyword: cleanString4(input.keyword, 128),
    page: positiveInt(input.page, 1),
    delayMs: Math.min(
      ALIBABA_1688_SEARCH_REQUEST_DELAY_MAX_MS,
      Math.max(ALIBABA_1688_SEARCH_REQUEST_DELAY_MIN_MS, nonNegativeInt(input.delayMs))
    )
  };
  return String.raw`(async () => {
    const input = ${JSON.stringify(safeInput)};
    const fail = (code, message) => {
      const error = new Error(message);
      error.code = code;
      throw error;
    };
    const clean = (value) => value == null ? '' : String(value).trim();
    const canonicalList = (value) => clean(value).split(/[;,]/)
      .map(clean).filter(Boolean).sort().join(',');
    ${buildAlibaba1688SecurityGuardSource()}
    const initialUrl = location.href;
    const initialSearchUrl = new URL(initialUrl);
    const expectedFeaturePair = canonicalList(initialSearchUrl.searchParams.get('featurePair'));
    const expectedCategoryIds = canonicalList(initialSearchUrl.searchParams.get('postCategoryId'));
    const inputKeyword = clean(document.querySelector([
      'input[name="keywords"]',
      'input[name="keyword"]',
      'input[type="search"]'
    ].join(','))?.value);
    if (!input.keyword || (inputKeyword && inputKeyword !== input.keyword)) {
      fail('ALIBABA_1688_SEARCH_SCOPE_CHANGED', '采集过程中搜索关键词发生变化');
    }
    const templates = performance.getEntriesByType('resource')
      .map((entry) => clean(entry && entry.name))
      .filter((name) => name.includes('mtop.relationrecommend.wirelessrecommend.recommend'))
      .map((name) => {
        try {
          const url = new URL(name);
          const dataText = url.searchParams.get('data');
          if (!dataText) return null;
          const data = JSON.parse(dataText);
          const params = typeof data?.params === 'string'
            ? JSON.parse(data.params)
            : data?.params;
          return params?.method === 'getOfferList'
            && canonicalList(params?.featurePair) === expectedFeaturePair
            && canonicalList(params?.postCategoryId) === expectedCategoryIds
            ? { url, data, params }
            : null;
        } catch {
          return null;
        }
      })
      .filter(Boolean);
    const template = templates[templates.length - 1];
    if (!template) fail(
      'ALIBABA_1688_SEARCH_RUNTIME_MISSING',
      '没有找到与当前筛选维度对应的 1688 页面内置搜索接口'
    );
    const request = window.lib?.mtop?.request;
    if (typeof request !== 'function') {
      fail('ALIBABA_1688_SEARCH_RUNTIME_MISSING', '没有找到 1688 页面内置 MTop 运行时');
    }
    if (alibaba1688SecurityBlocked()) fail('ALIBABA_1688_SECURITY_VERIFICATION_REQUIRED', '1688 要求安全验证，请在当前页面处理后重试');
    await new Promise((resolve) => setTimeout(resolve, input.delayMs));
    if (location.href !== initialUrl) fail('ALIBABA_1688_SEARCH_SCOPE_CHANGED', '采集过程中页面地址发生变化');
    if (alibaba1688SecurityBlocked()) fail('ALIBABA_1688_SECURITY_VERIFICATION_REQUIRED', '1688 要求安全验证，请在当前页面处理后重试');

    const params = { ...template.params, beginPage: input.page };
    const data = { ...template.data, params: JSON.stringify(params) };
    const api = template.url.searchParams.get('api')
      || 'mtop.relationrecommend.WirelessRecommend.recommend';
    const response = await request.call(window.lib.mtop, {
      api,
      v: template.url.searchParams.get('v') || '2.0',
      data,
      type: 'get',
      dataType: 'jsonp',
      jsonpIncPrefix: 'reqTppId_32517_getOfferList',
      timeout: 20_000
    });
    if (alibaba1688SecurityBlocked()) fail('ALIBABA_1688_SECURITY_VERIFICATION_REQUIRED', '1688 要求安全验证，请在当前页面处理后重试');
    const requestUrl = new URL('https://h5api.m.1688.com/h5/mtop.relationrecommend.wirelessrecommend.recommend/2.0/');
    requestUrl.searchParams.set('api', api);
    requestUrl.searchParams.set('v', '2.0');
    requestUrl.searchParams.set('data', JSON.stringify(data));
    const offerRoot = document.querySelector('.space-pc-ui2024--ai');
    const cssColCnt = offerRoot && typeof window.getComputedStyle === 'function'
      ? Number.parseInt(window.getComputedStyle(offerRoot).getPropertyValue('--offer-col-cnt').trim(), 10)
      : 0;
    const offerColCnt = Number.isFinite(cssColCnt) && cssColCnt > 0
      ? cssColCnt
      : window.innerWidth <= 1419 ? 5 : 6;
    return {
      keyword: input.keyword,
      page: input.page,
      batch: 1,
      delayMs: input.delayMs,
      requestUrl: requestUrl.toString(),
      contextUrl: initialUrl,
      offerColCnt,
      body: response
    };
  })()`;
}
function normalizeAlibaba1688SearchApiResponse(value, options) {
  const raw = record14(value);
  const keyword = cleanString4(raw?.keyword, 128);
  const page = positiveInt(raw?.page, 0);
  const batch = positiveInt(raw?.batch, 0);
  const delayMs = nonNegativeInt(raw?.delayMs);
  const requestUrl = cleanString4(raw?.requestUrl, 16384);
  if (!keyword || !page || !batch || !requestUrl) throw new Error("1688 \u641C\u7D22\u63A5\u53E3\u54CD\u5E94\u7F3A\u5C11\u8BF7\u6C42\u4E0A\u4E0B\u6587");
  const parsed = extractAlibaba1688ObservedBatch({
    requestUrl,
    contextUrl: cleanString4(raw?.contextUrl, 16384) || void 0,
    bodyText: JSON.stringify(raw?.body ?? null),
    expectedKeyword: keyword,
    offerColCnt: positiveInt(raw?.offerColCnt, 5),
    offerSearchLayoutCarry: options?.offerSearchLayoutCarry
  });
  if (!parsed) throw new Error(`1688 \u641C\u7D22\u63A5\u53E3\u7B2C ${page} \u9875\u65E0\u6CD5\u89E3\u6790\uFF1A${mtopFailureReason(value)}`);
  if (parsed.keyword !== keyword) {
    throw new Error(`1688 \u641C\u7D22\u63A5\u53E3\u7B2C ${page} \u9875\u5173\u952E\u8BCD\u4E0D\u4E00\u81F4\uFF1A\u671F\u671B\u201C${keyword}\u201D\uFF0C\u8FD4\u56DE\u201C${parsed.keyword}\u201D`);
  }
  if (parsed.page !== page) {
    throw new Error(`1688 \u641C\u7D22\u63A5\u53E3\u9875\u7801\u4E0D\u4E00\u81F4\uFF1A\u671F\u671B\u7B2C ${page} \u9875\uFF0C\u8FD4\u56DE\u7B2C ${parsed.page} \u9875`);
  }
  if (parsed.asyncBatch !== batch) {
    throw new Error(`1688 \u641C\u7D22\u63A5\u53E3\u7B2C ${page} \u9875\u6279\u6B21\u4E0D\u4E00\u81F4\uFF1A\u671F\u671B ${batch}\uFF0C\u8FD4\u56DE ${parsed.asyncBatch}`);
  }
  return {
    page,
    batch,
    delayMs,
    terminal: parsed.terminal,
    items: parsed.items,
    ...parsed.offerSearchLayoutCarry ? {
      offerSearchLayoutCarry: parsed.offerSearchLayoutCarry
    } : {},
    ...parsed.offerColCnt ? { offerColCnt: parsed.offerColCnt } : {},
    ...parsed.offerSearchRawItemCount === void 0 ? {} : {
      offerSearchRawItemCount: parsed.offerSearchRawItemCount
    },
    ...parsed.offerSearchTotalPages === void 0 ? {} : {
      offerSearchTotalPages: parsed.offerSearchTotalPages
    }
  };
}
function isIncompleteAlibaba1688OfferSearchPage(page, batch) {
  return batch.offerSearchRawItemCount === 0 && batch.offerSearchTotalPages !== void 0 && page < batch.offerSearchTotalPages;
}
async function collectAlibaba1688OfferSearchApiPages(options) {
  const keyword = cleanString4(options.keyword, 128);
  if (!keyword) throw new Error("\u7F3A\u5C11 1688 \u641C\u7D22\u5173\u952E\u8BCD");
  const requestedPages = Math.min(50, positiveInt(options.maxPages, 1));
  const evaluate = options.evaluate ?? defaultEvaluate3;
  const pageBatches = /* @__PURE__ */ new Map();
  const batches = [];
  let requestCount = 0;
  let offerSearchLayoutCarry = [];
  let canUseCachedPrefix = true;
  const cachedBatches = new Map((options.cachedPages ?? []).flatMap((snapshot) => {
    const page = positiveInt(snapshot.page, 0);
    const batch = snapshot.batches.find((entry) => entry.batch === 1);
    const complete = batch && !isIncompleteAlibaba1688OfferSearchPage(page, batch) && (batch.offerSearchRawItemCount !== void 0 ? batch.offerSearchRawItemCount > 0 || page >= (batch.offerSearchTotalPages ?? Number.POSITIVE_INFINITY) : true);
    return page > 0 && page <= requestedPages && batch?.items.length && complete ? [[page, batch]] : [];
  }));
  for (let page = 1; page <= requestedPages; page += 1) {
    const cached = cachedBatches.get(page);
    if (canUseCachedPrefix && cached?.offerSearchLayoutCarry !== void 0) {
      offerSearchLayoutCarry = cached.offerSearchLayoutCarry;
      pageBatches.set(page, /* @__PURE__ */ new Map([[1, {
        batch: 1,
        terminal: true,
        items: dedupe(cached.items),
        offerSearchLayoutCarry,
        ...cached.offerColCnt === void 0 ? {} : { offerColCnt: cached.offerColCnt },
        ...cached.offerSearchRawItemCount === void 0 ? {} : {
          offerSearchRawItemCount: cached.offerSearchRawItemCount
        },
        ...cached.offerSearchTotalPages === void 0 ? {} : {
          offerSearchTotalPages: cached.offerSearchTotalPages
        }
      }]]));
      await options.onProgress?.({
        stage: "completed",
        page,
        batch: 1,
        maxPages: requestedPages,
        itemCount: dedupe(Array.from(pageBatches.values()).flatMap((values2) => Array.from(values2.values()).flatMap((value) => value.items))).length,
        requestCount,
        delayMs: 0,
        completedBatchCount: page,
        totalBatchCount: requestedPages,
        completedPageSnapshot: {
          page,
          batches: Array.from(pageBatches.get(page)?.values() ?? [])
        }
      });
      continue;
    }
    canUseCachedPrefix = false;
    let result;
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      const delayMs = alibaba1688SearchRequestDelayMs();
      await options.onProgress?.({
        stage: "requesting",
        page,
        batch: 1,
        maxPages: requestedPages,
        itemCount: dedupe(Array.from(pageBatches.values()).flatMap((values2) => Array.from(values2.values()).flatMap((value) => value.items))).length,
        requestCount,
        delayMs,
        completedBatchCount: page - 1,
        totalBatchCount: requestedPages
      });
      const candidate = normalizeAlibaba1688SearchApiResponse(
        await evaluate(buildAlibaba1688OfferSearchApiRequestSource({ keyword, page, delayMs })),
        { offerSearchLayoutCarry }
      );
      requestCount += 1;
      if (!isIncompleteAlibaba1688OfferSearchPage(page, candidate)) {
        result = candidate;
        break;
      }
      if (attempt === 2) {
        throw new Error(
          `\u7B2C ${page} \u9875\u4ECD\u6709\u66F4\u591A\u7ED3\u679C\uFF0C\u4F46\u63A5\u53E3\u8FDE\u7EED\u4E24\u6B21\u6CA1\u6709\u8FD4\u56DE\u5546\u54C1\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5`
        );
      }
    }
    if (!result) throw new Error(`\u7B2C ${page} \u9875\u6CA1\u6709\u53D6\u5F97\u53EF\u5BFC\u51FA\u7684\u5546\u54C1`);
    offerSearchLayoutCarry = result.offerSearchLayoutCarry ?? [];
    batches.push(result);
    pageBatches.set(page, /* @__PURE__ */ new Map([[1, {
      batch: 1,
      terminal: true,
      items: dedupe(result.items),
      offerSearchLayoutCarry,
      ...result.offerColCnt === void 0 ? {} : { offerColCnt: result.offerColCnt },
      ...result.offerSearchRawItemCount === void 0 ? {} : {
        offerSearchRawItemCount: result.offerSearchRawItemCount
      },
      ...result.offerSearchTotalPages === void 0 ? {} : {
        offerSearchTotalPages: result.offerSearchTotalPages
      }
    }]]));
    await options.onProgress?.({
      stage: "completed",
      page,
      batch: 1,
      maxPages: requestedPages,
      itemCount: dedupe(Array.from(pageBatches.values()).flatMap((values2) => Array.from(values2.values()).flatMap((value) => value.items))).length,
      requestCount,
      delayMs: result.delayMs,
      completedBatchCount: page,
      totalBatchCount: requestedPages,
      completedPageSnapshot: {
        page,
        batches: Array.from(pageBatches.get(page)?.values() ?? [])
      }
    });
  }
  const pageSnapshots = Array.from(pageBatches.entries()).sort(([left], [right]) => left - right).map(([page, values2]) => ({ page, batches: Array.from(values2.values()) }));
  const pageItems = new Map(pageSnapshots.map((snapshot) => [snapshot.page, dedupe(snapshot.batches.flatMap((batch) => batch.items))]));
  for (let page = 1; page <= requestedPages; page += 1) {
    if ((pageItems.get(page) ?? []).length === 0) throw new Error(`\u7B2C ${page} \u9875\u6CA1\u6709\u53D6\u5F97\u53EF\u5BFC\u51FA\u7684\u5546\u54C1`);
  }
  return {
    keyword,
    requestedPages,
    collectedPages: pageItems.size,
    requestCount,
    batches,
    pageSnapshots,
    pageItems,
    items: dedupeAcrossPages(Array.from(pageItems.values()).flat())
  };
}
async function defaultEvaluate3(source) {
  return (0, import_plugins17.evalPage)(source, { timeoutMs: ALIBABA_1688_SEARCH_API_TIMEOUT_MS });
}
async function collectAlibaba1688SearchApiPages(options) {
  const keyword = cleanString4(options.keyword, 128);
  if (!keyword) throw new Error("\u7F3A\u5C11 1688 \u641C\u7D22\u5173\u952E\u8BCD");
  const requestedPages = Math.min(50, positiveInt(options.maxPages, 1));
  const evaluate = options.evaluate ?? defaultEvaluate3;
  const pageBatches = /* @__PURE__ */ new Map();
  const batches = [];
  let requestCount = 0;
  for (const snapshot of options.cachedPages ?? []) {
    const page = positiveInt(snapshot.page, 0);
    if (!page || page > requestedPages) continue;
    const pageBatchMap = pageBatches.get(page) ?? /* @__PURE__ */ new Map();
    for (const snapshotBatch of snapshot.batches) {
      const batch = positiveInt(snapshotBatch.batch, 0);
      if (!batch || batch > ALIBABA_1688_SEARCH_BATCHES_PER_PAGE) continue;
      pageBatchMap.set(batch, {
        batch,
        terminal: snapshotBatch.terminal || batch >= ALIBABA_1688_SEARCH_BATCHES_PER_PAGE,
        items: dedupe(snapshotBatch.items)
      });
    }
    if (pageBatchMap.size > 0) pageBatches.set(page, pageBatchMap);
  }
  const pageSnapshots = [];
  for (let page = 1; page <= requestedPages; page += 1) {
    const pageBatchMap = pageBatches.get(page) ?? /* @__PURE__ */ new Map();
    pageBatches.set(page, pageBatchMap);
    let terminalBatch = Math.min(
      ALIBABA_1688_SEARCH_BATCHES_PER_PAGE,
      ...Array.from(pageBatchMap.values()).filter((batch) => batch.terminal).map((batch) => batch.batch)
    );
    for (let batch = 1; batch <= terminalBatch; batch += 1) {
      const cachedBatch = pageBatchMap.get(batch);
      if (cachedBatch) {
        await options.onProgress?.({
          stage: "completed",
          page,
          batch,
          maxPages: requestedPages,
          itemCount: collectedItemsThrough(pageBatches, page, batch).length,
          requestCount,
          delayMs: 0,
          completedBatchCount: cachedBatch.terminal ? page * ALIBABA_1688_SEARCH_BATCHES_PER_PAGE : (page - 1) * ALIBABA_1688_SEARCH_BATCHES_PER_PAGE + batch,
          totalBatchCount: requestedPages * ALIBABA_1688_SEARCH_BATCHES_PER_PAGE,
          ...cachedBatch.terminal ? {
            completedPageSnapshot: {
              page,
              batches: Array.from(pageBatchMap.values()).filter((entry) => entry.batch <= batch).sort((left, right) => left.batch - right.batch)
            }
          } : {}
        });
        continue;
      }
      const delayMs = alibaba1688SearchRequestDelayMs();
      await options.onProgress?.({
        stage: "requesting",
        page,
        batch,
        maxPages: requestedPages,
        itemCount: collectedItemsThrough(pageBatches, page, batch - 1).length,
        requestCount,
        delayMs,
        completedBatchCount: (page - 1) * ALIBABA_1688_SEARCH_BATCHES_PER_PAGE + batch - 1,
        totalBatchCount: requestedPages * ALIBABA_1688_SEARCH_BATCHES_PER_PAGE
      });
      const result = normalizeAlibaba1688SearchApiResponse(await evaluate(
        buildAlibaba1688SearchApiRequestSource({ keyword, page, batch, delayMs })
      ));
      requestCount += 1;
      batches.push(result);
      pageBatchMap.set(batch, {
        batch,
        terminal: result.terminal || batch >= ALIBABA_1688_SEARCH_BATCHES_PER_PAGE,
        items: result.items
      });
      const currentItems = dedupe(Array.from(pageBatchMap.values()).flatMap((value) => value.items));
      await options.onProgress?.({
        stage: "completed",
        page,
        batch,
        maxPages: requestedPages,
        itemCount: collectedItemsThrough(pageBatches, page, batch).length,
        requestCount,
        delayMs,
        completedBatchCount: result.terminal ? page * ALIBABA_1688_SEARCH_BATCHES_PER_PAGE : (page - 1) * ALIBABA_1688_SEARCH_BATCHES_PER_PAGE + batch,
        totalBatchCount: requestedPages * ALIBABA_1688_SEARCH_BATCHES_PER_PAGE,
        ...result.terminal || batch >= ALIBABA_1688_SEARCH_BATCHES_PER_PAGE ? {
          completedPageSnapshot: {
            page,
            batches: Array.from(pageBatchMap.values()).filter((entry) => entry.batch <= batch).sort((left, right) => left.batch - right.batch)
          }
        } : {}
      });
      if (result.terminal) {
        terminalBatch = batch;
        for (const cachedBatch2 of Array.from(pageBatchMap.keys())) {
          if (cachedBatch2 > terminalBatch) pageBatchMap.delete(cachedBatch2);
        }
        break;
      }
      if (currentItems.length === 0) break;
    }
    if (pageBatchMap.size > 0) {
      pageSnapshots.push({
        page,
        batches: Array.from(pageBatchMap.values()).filter((batch) => batch.batch <= terminalBatch).sort((left, right) => left.batch - right.batch).map((batch) => ({
          ...batch,
          terminal: batch.terminal || batch.batch >= ALIBABA_1688_SEARCH_BATCHES_PER_PAGE,
          items: dedupe(batch.items)
        }))
      });
    }
  }
  const pageItems = new Map(Array.from(pageBatches.entries()).map(([page, pageBatchMap]) => [page, dedupe(Array.from(pageBatchMap.values()).flatMap((batch) => batch.items))]));
  for (let page = 1; page <= requestedPages; page += 1) {
    if ((pageItems.get(page) ?? []).length === 0) throw new Error(`\u7B2C ${page} \u9875\u6CA1\u6709\u53D6\u5F97\u53EF\u5BFC\u51FA\u7684\u5546\u54C1`);
  }
  return {
    keyword,
    requestedPages,
    collectedPages: pageItems.size,
    requestCount,
    batches,
    pageSnapshots,
    pageItems,
    items: dedupeAcrossPages(Array.from(pageItems.values()).flat())
  };
}

// packages/tx/1688/search/action-handler.ts
function record15(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function cleanString5(value) {
  return typeof value === "string" ? value.trim() : "";
}
function safeSegment5(value, fallback) {
  const cleaned = value.trim().replace(/[\\/:*?"<>|]/gu, "").replace(/[\s.]+$/gu, "").replace(/^[\s.]+/gu, "").slice(0, 120);
  return cleaned || fallback;
}
function dateStamp5(date = /* @__PURE__ */ new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}
function productsTable(data, sortLabel, pageLabel4, items) {
  const keyword = data.keyword;
  const pageKind = data.pageVariant === "imall-search" ? "\u5DE5\u4E1A\u54C1_" : "";
  const dimensionText = searchDimensionText(data);
  const columns = [
    { key: "sequence", header: "\u5E8F\u53F7", format: "integer" },
    { key: "offerId", header: "\u5546\u54C1ID", format: "text" },
    { key: "title", header: "\u5546\u54C1\u6807\u9898", format: "text" },
    { key: "priceText", header: "\u4EF7\u683C", format: "text" },
    { key: "tradeText", header: "\u6210\u4EA4\u4FE1\u606F", format: "text" },
    { key: "company", header: "\u516C\u53F8\u540D\u79F0", format: "text" },
    { key: "activityText", header: "\u6D3B\u52A8\u4FE1\u606F", format: "text" },
    { key: "serviceTags", header: "\u670D\u52A1\u6807\u7B7E", format: "text" },
    { key: "occupyType", header: "\u4F4D\u7F6E\u7C7B\u578B", format: "text" },
    { key: "sourcePage", header: "\u9875\u9762\u9875\u7801", format: "integer" },
    { key: "mainImage", header: "\u5546\u54C1\u4E3B\u56FE", format: "text" },
    { key: "detailUrl", header: "\u5546\u54C1\u94FE\u63A5", format: "text" },
    { key: "keyword", header: "\u641C\u7D22\u5173\u952E\u8BCD", format: "text" },
    { key: "dimensions", header: "\u7EF4\u5EA6", format: "text" }
  ];
  return {
    fileName: `${safeSegment5(keyword, "1688\u641C\u7D22")}_${pageKind}${sortLabel}${searchDimensionFileSuffix(data)}_${pageLabel4.replace(/\s/gu, "")}.csv`,
    columns,
    rows: items.map((item, index) => ({
      sequence: index + 1,
      offerId: item.offerId,
      title: item.title,
      priceText: item.priceText,
      tradeText: item.tradeText,
      company: item.company,
      activityText: item.activityText,
      serviceTags: item.serviceTags,
      occupyType: item.occupyType,
      sourcePage: item.sourcePage,
      mainImage: item.mainImage,
      detailUrl: item.detailUrl,
      keyword,
      dimensions: dimensionText
    }))
  };
}
function isSecurityVerificationFailure(error) {
  return Boolean(error && /安全验证|验证码|滑块|访问过于频繁/u.test(error.message));
}
function payloadPositiveInteger(payload, key, maximum = Number.MAX_SAFE_INTEGER) {
  const value = Math.floor(Number(payload?.[key]));
  return Number.isFinite(value) && value > 0 ? Math.min(value, maximum) : void 0;
}
function explicitPayloadPages(payload) {
  if (!Array.isArray(payload?.pages)) return [];
  return Array.from(new Set(payload.pages.map((page) => Math.floor(Number(page))).filter((page) => Number.isFinite(page) && page > 0 && page <= ALIBABA_1688_SEARCH_ACTION_MAX_PAGES))).sort((left, right) => left - right);
}
function isFirstPageOnly(payload) {
  const pages = explicitPayloadPages(payload);
  return pages.length === 1 && pages[0] === 1;
}
function actionPageCount2(payload, totalPages) {
  const explicitPages = explicitPayloadPages(payload);
  const requested = explicitPages.length ? Math.max(...explicitPages) : Math.max(
    ALIBABA_1688_SEARCH_ACTION_DEFAULT_PAGES,
    Math.floor(Number(payload?.maxPages) || 0),
    Math.floor(Number(payload?.currentPage) || 0)
  );
  const maxPages = Math.min(requested, ALIBABA_1688_SEARCH_ACTION_MAX_PAGES);
  return Math.max(1, Math.min(maxPages, totalPages ?? maxPages));
}
function payloadSort2(payload) {
  return payload?.sort === "sales" || payload?.sort === "price-asc" || payload?.sort === "price-desc" || payload?.sort === "default" ? payload.sort : "default";
}
function requestedPageLabel(payload) {
  if (isFirstPageOnly(payload)) return "\u7B2C 1 \u9875";
  return `\u524D ${actionPageCount2(payload, void 0)} \u9875`;
}
function actionPageLabel2(payload, pageCount) {
  if (isFirstPageOnly(payload)) return "\u7B2C 1 \u9875";
  return `\u524D ${pageCount} \u9875`;
}
var Alibaba1688SearchActionError = class extends Error {
  constructor(errorCode, message) {
    super(message);
    this.errorCode = errorCode;
  }
};
var actionCollectionCache2 = /* @__PURE__ */ new Map();
var ACTION_COLLECTION_CACHE_LIMIT = 40;
function actionCollectionKey(context, keyword, scopeKey, pageVariant2) {
  const pageKey = context.tabId == null ? context.url : `tab:${context.tabId}`;
  return `${pageKey}|${pageVariant2 ?? "graph"}|${keyword}|${scopeKey}`;
}
function rememberActionCollection(context, prepared) {
  const key = actionCollectionKey(
    context,
    prepared.initialData.keyword,
    prepared.scopeKey,
    prepared.initialData.pageVariant
  );
  actionCollectionCache2.delete(key);
  actionCollectionCache2.set(key, prepared);
  while (actionCollectionCache2.size > ACTION_COLLECTION_CACHE_LIMIT) {
    const oldest = actionCollectionCache2.keys().next().value;
    if (oldest == null) break;
    actionCollectionCache2.delete(oldest);
  }
}
function mergePageSnapshots2(...groups) {
  const pages = /* @__PURE__ */ new Map();
  for (const snapshot of groups.flatMap((group) => group ?? [])) {
    const page = pages.get(snapshot.page) ?? /* @__PURE__ */ new Map();
    for (const snapshotBatch of snapshot.batches) {
      const previous = page.get(snapshotBatch.batch);
      page.set(snapshotBatch.batch, {
        batch: snapshotBatch.batch,
        terminal: previous?.terminal === true || snapshotBatch.terminal,
        items: Array.from(new Map(
          [...previous?.items ?? [], ...snapshotBatch.items].map((item) => [item.offerId, item])
        ).values()),
        ...snapshotBatch.offerSearchLayoutCarry !== void 0 ? {
          offerSearchLayoutCarry: snapshotBatch.offerSearchLayoutCarry
        } : previous?.offerSearchLayoutCarry === void 0 ? {} : {
          offerSearchLayoutCarry: previous.offerSearchLayoutCarry
        },
        ...snapshotBatch.offerColCnt !== void 0 ? {
          offerColCnt: snapshotBatch.offerColCnt
        } : previous?.offerColCnt === void 0 ? {} : {
          offerColCnt: previous.offerColCnt
        },
        ...snapshotBatch.offerSearchRawItemCount !== void 0 ? {
          offerSearchRawItemCount: snapshotBatch.offerSearchRawItemCount
        } : previous?.offerSearchRawItemCount === void 0 ? {} : {
          offerSearchRawItemCount: previous.offerSearchRawItemCount
        },
        ...snapshotBatch.offerSearchTotalPages !== void 0 ? {
          offerSearchTotalPages: snapshotBatch.offerSearchTotalPages
        } : previous?.offerSearchTotalPages === void 0 ? {} : {
          offerSearchTotalPages: previous.offerSearchTotalPages
        }
      });
    }
    pages.set(snapshot.page, page);
  }
  return Array.from(pages.entries()).map(([page, batches]) => ({
    page,
    batches: Array.from(batches.values()).sort((left, right) => left.batch - right.batch)
  })).sort((left, right) => left.page - right.page);
}
function normalizeImageUrl(value) {
  const url4 = cleanString5(value);
  if (!url4) return "";
  const absolute = url4.startsWith("//") ? `https:${url4}` : url4;
  try {
    const parsed = new URL(absolute);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.toString() : "";
  } catch {
    return "";
  }
}
function groupedSearchDimensions(data) {
  const grouped = /* @__PURE__ */ new Map();
  for (const dimension of data.dimensions) {
    const values2 = grouped.get(dimension.name) ?? [];
    if (!values2.includes(dimension.value)) values2.push(dimension.value);
    grouped.set(dimension.name, values2);
  }
  return Array.from(grouped.entries());
}
function searchDimensionText(data) {
  return groupedSearchDimensions(data).map(([name, values2]) => `${name}\uFF1A${values2.join("\u3001")}`).join("\uFF1B");
}
function searchDimensionFileSuffix(data) {
  const text13 = groupedSearchDimensions(data).map(([name, values2]) => `${name}-${values2.join("\u3001")}`).join("_");
  return text13 ? `_${safeSegment5(text13, "\u7EF4\u5EA6").slice(0, 100)}` : "";
}
function searchOutputGroup(data, sortLabel) {
  const channelLabel = data.pageVariant === "imall-search" ? "\u5DE5\u4E1A\u54C1" : "";
  return [
    "1688",
    "\u641C\u7D22",
    `${safeSegment5(data.keyword, "\u5546\u54C1")}-${channelLabel ? `${channelLabel}-` : ""}${sortLabel}${searchDimensionFileSuffix(data)}`,
    dateStamp5()
  ].join("/");
}
function imageKindForCapability(capability) {
  if (capability === ALIBABA_1688_SEARCH_DOWNLOAD_MAIN_IMAGES_CAPABILITY) return "main-images";
  if (capability === ALIBABA_1688_SEARCH_DOWNLOAD_PROMOTED_IMAGES_CAPABILITY) return "promoted-images";
  return null;
}
function imageKindLabel(kind) {
  return kind === "promoted-images" ? "\u63A8\u5E7F\u8F66\u56FE" : "\u5546\u54C1\u4E3B\u56FE";
}
function imageKindSubdir(kind) {
  return kind === "promoted-images" ? "\u8F66\u56FE" : "\u4E3B\u56FE";
}
async function prepareActionCollection(context) {
  const payload = record15(context.payload);
  const fallbackKeyword = cleanString5(payload?.keyword) || alibaba1688SearchKeywordFromUrl(context.url);
  const fallbackPageVariant = payload?.pageVariant === "offer-search" || payload?.pageVariant === "imall-search" || payload?.pageVariant === "graph" ? payload.pageVariant : alibaba1688SearchPageVariantFromUrl(context.url);
  const fallbackSort = payload?.sort === "sales" || payload?.sort === "price-asc" || payload?.sort === "price-desc" || payload?.sort === "default" ? payload.sort : alibaba1688SearchSortFromUrl(context.url);
  const fallbackFilterScope = cleanString5(payload?.filterScope) || alibaba1688SearchScopeKeyFromUrl(context.url);
  let observedCache = getAlibaba1688ObservedPageCache({
    context,
    keyword: fallbackKeyword,
    filterScope: fallbackFilterScope,
    pageVariant: fallbackPageVariant,
    sort: fallbackSort
  });
  const scopeKey = observedCache?.scopeKey ?? fallbackFilterScope;
  const cached = actionCollectionCache2.get(actionCollectionKey(
    context,
    fallbackKeyword,
    scopeKey,
    fallbackPageVariant
  ));
  if (cached && cached.targetPageCount === actionPageCount2(payload, cached.initialData.totalPages)) {
    return { ...cached, cacheHit: true };
  }
  let initialData;
  try {
    initialData = normalizeAlibaba1688SearchSummary(
      await (0, import_plugins18.evalPage)(ALIBABA_1688_SEARCH_PROBE_JS, { timeoutMs: 15e3 }),
      {
        keyword: fallbackKeyword,
        pageTitle: "",
        pageVariant: fallbackPageVariant,
        sort: fallbackSort,
        filterScope: fallbackFilterScope,
        dimensions: Array.isArray(payload?.dimensions) ? payload.dimensions : []
      }
    );
  } catch (error) {
    throw new Alibaba1688SearchActionError(
      "ALIBABA_1688_SEARCH_READ_FAILED",
      error instanceof Error ? error.message : "1688 \u641C\u7D22\u9875\u8BFB\u53D6\u5931\u8D25"
    );
  }
  const targetPageCount3 = actionPageCount2(payload, initialData.totalPages);
  const targetPages = Array.from({ length: targetPageCount3 }, (_value, index) => index + 1);
  observedCache = getAlibaba1688ObservedPageCache({
    context,
    keyword: initialData.keyword,
    filterScope: initialData.filterScope,
    pageVariant: initialData.pageVariant,
    sort: initialData.sort
  });
  const payloadData = normalizeAlibaba1688SearchSummary({
    ...payload,
    visibleItems: Array.isArray(payload?.items) ? payload.items : []
  }, {
    keyword: initialData.keyword,
    pageTitle: initialData.pageTitle,
    pageVariant: initialData.pageVariant,
    sort: initialData.sort,
    filterScope: initialData.filterScope,
    dimensions: initialData.dimensions
  });
  const initialObservedItems = getAlibaba1688ObservedItems({
    context,
    keyword: initialData.keyword,
    page: initialData.currentPage,
    filterScope: initialData.filterScope,
    pageVariant: initialData.pageVariant,
    sort: initialData.sort
  });
  const initialItems = mergeItems(
    mergeItems(initialData.visibleItems, initialObservedItems),
    payloadData.visibleItems
  ).map((item) => ({ ...item, sourcePage: initialData.currentPage }));
  const observedCurrentBatches = new Set(
    observedCache?.pages.find((page) => page.page === initialData.currentPage)?.batches.map((batch) => batch.batch) ?? []
  );
  const actualCurrentBatches = isAlibaba1688MtopSearchPageVariant(initialData.pageVariant) ? [1] : initialData.requestBeginPage === initialData.currentPage ? Array.from(new Set(
    (initialData.requestAsyncBatches?.length ? initialData.requestAsyncBatches : initialData.requestAsyncBatch == null ? [] : [initialData.requestAsyncBatch]).filter((batch) => batch > 0 && batch <= ALIBABA_1688_SEARCH_BATCHES_PER_PAGE)
  )).sort((left, right) => left - right) : [];
  const currentPageSnapshot = targetPages.includes(initialData.currentPage) && actualCurrentBatches.length > 0 && initialItems.length > 0 ? [{
    page: initialData.currentPage,
    batches: actualCurrentBatches.filter((batch) => !observedCurrentBatches.has(batch)).map((batch) => ({
      batch,
      terminal: isAlibaba1688MtopSearchPageVariant(initialData.pageVariant) || batch >= ALIBABA_1688_SEARCH_BATCHES_PER_PAGE,
      items: initialItems.map((item) => ({
        ...item,
        requestBeginPage: initialData.currentPage,
        requestAsyncBatch: batch
      }))
    }))
  }] : [];
  const cachedPages = mergePageSnapshots2(
    cached?.collection.pageSnapshots,
    observedCache?.pages,
    currentPageSnapshot
  ).filter((page) => targetPages.includes(page.page));
  let publishedPage = Math.max(
    1,
    initialData.currentPage,
    initialData.visitedMaxPage ?? 1,
    ...cachedPages.map((page) => page.page)
  );
  const recordCompletedPage = async (snapshot) => {
    if (!snapshot?.batches.length) return;
    recordAlibaba1688SearchPageSnapshots({
      context,
      keyword: initialData.keyword,
      scopeKey: observedCache?.scopeKey ?? scopeKey,
      pageVariant: initialData.pageVariant,
      sort: initialData.sort,
      pages: [snapshot]
    });
    if (snapshot.page <= publishedPage) return;
    publishedPage = snapshot.page;
    await (0, import_plugins18.evalPage)(ALIBABA_1688_SEARCH_CACHE_REFRESH_SIGNAL_JS, { timeoutMs: 5e3 }).catch(() => void 0);
  };
  let collection;
  let progressTimer;
  let displayedProgress = 12;
  const stopProgressTimer = () => {
    if (progressTimer != null) clearInterval(progressTimer);
    progressTimer = void 0;
  };
  const collectionProgress = (completed, total) => 12 + Math.max(0, Math.min(total, completed)) / Math.max(1, total) * 72;
  try {
    const collectionOptions = {
      keyword: initialData.keyword,
      maxPages: targetPageCount3,
      cachedPages,
      onProgress: ({
        stage,
        page,
        maxPages,
        itemCount,
        delayMs,
        completedBatchCount,
        totalBatchCount,
        completedPageSnapshot
      }) => {
        stopProgressTimer();
        const exactProgress = collectionProgress(completedBatchCount, totalBatchCount);
        displayedProgress = Math.max(displayedProgress, exactProgress);
        const message = `\u6B63\u5728\u8BFB\u53D6\u7B2C ${page}/${maxPages} \u9875\uFF0C\u5DF2\u83B7\u53D6 ${itemCount} \u4E2A\u5546\u54C1`;
        (0, import_plugins18.updateActionStatus)({
          phase: "running",
          progress: displayedProgress,
          message
        });
        if (stage === "completed") return recordCompletedPage(completedPageSnapshot);
        const startedAt = Date.now();
        const nextProgress = collectionProgress(completedBatchCount + 1, totalBatchCount);
        const durationMs = Math.max(5e3, delayMs + 1500);
        progressTimer = setInterval(() => {
          const ratio = Math.min(0.92, (Date.now() - startedAt) / durationMs);
          displayedProgress = Math.max(
            displayedProgress,
            exactProgress + (nextProgress - exactProgress) * ratio
          );
          (0, import_plugins18.updateActionStatus)({ phase: "running", progress: displayedProgress, message });
        }, 420);
      }
    };
    collection = isAlibaba1688MtopSearchPageVariant(initialData.pageVariant) ? await collectAlibaba1688OfferSearchApiPages(collectionOptions) : await collectAlibaba1688SearchApiPages(collectionOptions);
  } catch (error) {
    const failure = error instanceof Error ? error : new Error("1688 \u591A\u9875\u5546\u54C1\u91C7\u96C6\u5931\u8D25");
    throw new Alibaba1688SearchActionError(
      isSecurityVerificationFailure(failure) ? "ALIBABA_1688_SECURITY_VERIFICATION_REQUIRED" : "ALIBABA_1688_MULTI_PAGE_FAILED",
      failure.message
    );
  } finally {
    stopProgressTimer();
  }
  const resolvedScopeKey = observedCache?.scopeKey ?? scopeKey;
  recordAlibaba1688SearchPageSnapshots({
    context,
    keyword: initialData.keyword,
    scopeKey: resolvedScopeKey,
    pageVariant: initialData.pageVariant,
    sort: initialData.sort,
    pages: collection.pageSnapshots
  });
  const prepared = {
    initialData,
    scopeKey: resolvedScopeKey,
    targetPageCount: targetPageCount3,
    targetPages,
    collection
  };
  rememberActionCollection(context, prepared);
  return { ...prepared, cacheHit: false };
}
async function exportProducts(context) {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  const payload = record15(context.payload);
  const requestedSortLabel = alibaba1688SearchSortLabel(payloadSort2(payload));
  (0, import_plugins18.updateActionStatus)({
    phase: "running",
    progress: 8,
    message: `\u6B63\u5728\u51C6\u5907\u5BFC\u51FA${requestedPageLabel(payload)}${requestedSortLabel}\u5546\u54C1`
  });
  let prepared;
  try {
    prepared = await prepareActionCollection(context);
  } catch (error) {
    const failure = error instanceof Alibaba1688SearchActionError ? error : new Alibaba1688SearchActionError("ALIBABA_1688_MULTI_PAGE_FAILED", "1688 \u591A\u9875\u5546\u54C1\u91C7\u96C6\u5931\u8D25");
    return {
      status: "error",
      runId,
      errorCode: failure.errorCode,
      message: failure.message
    };
  }
  const { initialData, targetPageCount: targetPageCount3, targetPages, collection } = prepared;
  const sortLabel = alibaba1688SearchSortLabel(initialData.sort);
  const pageLabel4 = actionPageLabel2(payload, targetPageCount3);
  const productLimit = payloadPositiveInteger(payload, "productLimit", 1e4);
  const items = productLimit ? collection.items.slice(0, productLimit) : collection.items;
  const apiPageCounts = new Map(Array.from(collection.pageItems.entries()).map(([page, pageItems]) => [page, pageItems.length]));
  const pageCounts = productLimit ? new Map(targetPages.map((page) => [
    page,
    items.filter((item) => item.sourcePage === page).length
  ])) : new Map(apiPageCounts);
  const pageUniqueCount = Array.from(collection.pageItems.values()).reduce((sum, pageItems) => sum + pageItems.length, 0);
  const withinPageDuplicateCount = Math.max(
    0,
    (initialData.rawVisibleCount ?? initialData.visibleItems.length) - initialData.visibleItems.length
  );
  const duplicateCount = withinPageDuplicateCount + Math.max(0, pageUniqueCount - collection.items.length);
  (0, import_plugins18.updateActionStatus)({
    phase: "running",
    progress: 88,
    message: `\u5DF2\u83B7\u53D6${pageLabel4} ${items.length} \u4E2A\u5546\u54C1\uFF0C\u6B63\u5728\u751F\u6210\u6587\u4EF6`
  });
  const path = searchOutputGroup(initialData, sortLabel);
  const saved = await (0, import_plugins18.saveCSV)({
    path,
    tables: [productsTable(initialData, sortLabel, pageLabel4, items)],
    resourceCacheMetadata: {
      keyword: initialData.keyword,
      sort: sortLabel,
      filterScope: initialData.filterScope,
      dimensions: initialData.dimensions,
      sourcePages: targetPages,
      maxPages: targetPageCount3,
      totalPages: initialData.totalPages ?? null,
      pageCounts: Object.fromEntries(pageCounts),
      apiPageCounts: Object.fromEntries(apiPageCounts),
      duplicateCount,
      productLimit: productLimit ?? null,
      count: items.length
    }
  });
  if (!saved.ok || saved.saved.length === 0) {
    return {
      status: "error",
      runId,
      errorCode: "CSV_SAVE_FAILED",
      message: saved.message || "1688 \u5546\u54C1 CSV \u4FDD\u5B58\u5931\u8D25"
    };
  }
  return {
    status: "done",
    runId,
    progress: 100,
    count: items.length,
    collectedCount: items.length,
    outputFiles: saved.saved.map((item) => item.path),
    fileIds: saved.saved.map((item) => item.fileId),
    dataDir: saved.dataDir,
    message: `\u5DF2\u5BFC\u51FA${pageLabel4} ${items.length} \u4E2A\u5546\u54C1`,
    context: {
      keyword: initialData.keyword,
      sourcePages: targetPages,
      pageCounts: Object.fromEntries(pageCounts),
      apiPageCounts: Object.fromEntries(apiPageCounts),
      duplicateCount,
      collectionRounds: prepared.cacheHit ? 0 : collection.requestCount
    }
  };
}
async function downloadImages2(context, kind) {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  const label = imageKindLabel(kind);
  const payload = record15(context.payload);
  (0, import_plugins18.updateActionStatus)({
    phase: "running",
    progress: 8,
    message: `\u6B63\u5728\u51C6\u5907${requestedPageLabel(payload)}${label}`
  });
  let prepared;
  try {
    prepared = await prepareActionCollection(context);
  } catch (error) {
    const failure = error instanceof Alibaba1688SearchActionError ? error : new Alibaba1688SearchActionError("ALIBABA_1688_MULTI_PAGE_FAILED", "1688 \u591A\u9875\u5546\u54C1\u91C7\u96C6\u5931\u8D25");
    return {
      status: "error",
      runId,
      errorCode: failure.errorCode,
      message: failure.message
    };
  }
  const { initialData, targetPageCount: targetPageCount3, targetPages, collection } = prepared;
  const sortLabel = alibaba1688SearchSortLabel(initialData.sort);
  const pageLabel4 = actionPageLabel2(payload, targetPageCount3);
  const productLimit = payloadPositiveInteger(payload, "productLimit", 1e4);
  const mainImageLimit = payloadPositiveInteger(payload, "mainImageLimit", 1e4);
  const useGrid = kind === "main-images" && payload?.mainImageMode === "grid";
  const grid = record15(payload?.grid);
  const gridOptions = useGrid ? {
    columns: payloadPositiveInteger(grid, "columns", 20),
    cellSize: payloadPositiveInteger(grid, "cellSize", 1e3)
  } : void 0;
  const sourceItems = productLimit ? collection.items.slice(0, productLimit) : collection.items;
  const candidates = sourceItems.filter((item) => kind !== "promoted-images" || item.occupyType === "\u5E7F\u544A\u4F4D").map((item) => ({ item, url: normalizeImageUrl(item.mainImage) })).filter((entry) => Boolean(entry.url)).slice(0, mainImageLimit ?? Number.POSITIVE_INFINITY);
  if (candidates.length === 0) {
    return {
      status: "error",
      runId,
      errorCode: "ALIBABA_1688_SEARCH_IMAGES_EMPTY",
      message: kind === "promoted-images" ? "\u5F53\u524D\u8303\u56F4\u6CA1\u6709\u53EF\u4E0B\u8F7D\u7684\u63A8\u5E7F\u8F66\u56FE" : "\u5F53\u524D\u8303\u56F4\u6CA1\u6709\u53EF\u4E0B\u8F7D\u7684\u5546\u54C1\u4E3B\u56FE"
    };
  }
  (0, import_plugins18.updateActionStatus)({
    phase: "running",
    progress: 86,
    message: `\u5DF2\u53D6\u5F97 ${candidates.length} \u5F20${label}\uFF0C\u6B63\u5728\u4E0B\u8F7D\u4FDD\u5B58`
  });
  const path = `${searchOutputGroup(initialData, sortLabel)}/${imageKindSubdir(kind)}`;
  const imageItems = candidates.map(({ item, url: url4 }, index) => ({
    url: url4,
    fileName: safeSegment5(item.offerId, `${label}_${index + 1}`),
    title: item.title,
    referer: "https://www.1688.com/"
  }));
  const resourceCacheMetadata = {
    keyword: initialData.keyword,
    sort: sortLabel,
    filterScope: initialData.filterScope,
    dimensions: initialData.dimensions,
    kind,
    sourcePages: targetPages,
    maxPages: targetPageCount3,
    productLimit: productLimit ?? null,
    mainImageLimit: mainImageLimit ?? null,
    mainImageMode: useGrid ? "grid" : "files",
    gridColumns: gridOptions?.columns ?? null,
    gridCellSize: gridOptions?.cellSize ?? null,
    preserveProductOrder: payload?.preserveProductOrder === true,
    count: candidates.length
  };
  const saved = useGrid ? await (0, import_plugins18.saveImages)({
    mode: "grid",
    path,
    fileName: `${safeSegment5(initialData.keyword, "1688\u641C\u7D22")}_${sortLabel}_${pageLabel4.replace(/\s/gu, "")}_\u5546\u54C1\u4E3B\u56FE\u62FC\u56FE.jpg`,
    grid: gridOptions,
    items: imageItems,
    resourceCacheMetadata
  }) : await (0, import_plugins18.saveImages)({
    mode: "files",
    path,
    items: imageItems,
    resourceCacheMetadata
  });
  if (!saved.ok || saved.saved.length === 0) {
    return {
      status: "error",
      runId,
      errorCode: "ALIBABA_1688_SEARCH_IMAGE_DOWNLOAD_EMPTY",
      message: saved.message || `${label}\u4E0B\u8F7D\u5931\u8D25`,
      context: {
        keyword: initialData.keyword,
        kind,
        failed: saved.failed.length
      }
    };
  }
  const completedImageCount = useGrid ? Math.max(0, candidates.length - saved.failed.length) : saved.saved.length;
  return {
    status: "done",
    runId,
    progress: 100,
    count: completedImageCount,
    collectedCount: completedImageCount,
    outputFiles: saved.saved.map((item) => item.path),
    fileIds: saved.saved.map((item) => item.fileId).filter((fileId) => Boolean(fileId)),
    dataDir: saved.dataDir,
    message: useGrid ? `\u5DF2\u8BFB\u53D6${pageLabel4}\uFF0C\u5C06 ${completedImageCount} \u5F20${label}\u5408\u6210\u62FC\u56FE${saved.failed.length ? `\uFF0C\u5931\u8D25 ${saved.failed.length} \u5F20` : ""}` : `\u5DF2\u8BFB\u53D6${pageLabel4}\uFF0C\u4E0B\u8F7D ${saved.saved.length} \u5F20${label}${saved.failed.length ? `\uFF0C\u5931\u8D25 ${saved.failed.length} \u5F20` : ""}`,
    context: {
      keyword: initialData.keyword,
      kind,
      sourcePages: targetPages,
      collectionRounds: prepared.cacheHit ? 0 : collection.requestCount,
      failed: saved.failed.length
    }
  };
}
var runAlibaba1688SearchAction = async (context) => {
  if (context.capability === ALIBABA_1688_SEARCH_EXPORT_PRODUCTS_CAPABILITY) {
    return exportProducts(context);
  }
  const imageKind = imageKindForCapability(context.capability);
  if (imageKind) return downloadImages2(context, imageKind);
  return {
    status: "error",
    runId: `1688-search-unsupported:${context.capability}:${Date.now()}`,
    errorCode: "ACTION_NOT_SUPPORTED",
    message: "\u4E0D\u652F\u6301\u7684 1688 \u641C\u7D22\u52A8\u4F5C"
  };
};

// packages/tx/1688/search/index.ts
var alibaba1688SearchPage = {
  id: "builtin:1688-search",
  match: matchAlibaba1688Search,
  actions: {
    [ALIBABA_1688_SEARCH_EXPORT_PRODUCTS_CAPABILITY]: runAlibaba1688SearchAction,
    [ALIBABA_1688_SEARCH_DOWNLOAD_MAIN_IMAGES_CAPABILITY]: runAlibaba1688SearchAction,
    [ALIBABA_1688_SEARCH_DOWNLOAD_PROMOTED_IMAGES_CAPABILITY]: runAlibaba1688SearchAction
  },
  observations: () => alibaba1688SearchObservations,
  observe: observeAlibaba1688Search,
  async extract(context) {
    const fallback = {
      keyword: alibaba1688SearchKeywordFromUrl(context.url),
      pageTitle: context.title?.trim() || "",
      pageVariant: alibaba1688SearchPageVariantFromUrl(context.url),
      sort: alibaba1688SearchSortFromUrl(context.url),
      filterScope: alibaba1688SearchScopeKeyFromUrl(context.url),
      dimensions: []
    };
    let data = normalizeAlibaba1688SearchSummary(
      await context.eval(ALIBABA_1688_SEARCH_PROBE_JS),
      fallback
    );
    if (data.visibleItems.length === 0) {
      await context.sleep(500);
      const stillCurrent = await context.eval("location.href").catch(() => "");
      if (stillCurrent !== context.url) return null;
      data = normalizeAlibaba1688SearchSummary(
        await context.eval(ALIBABA_1688_SEARCH_PROBE_JS),
        fallback
      );
    }
    const visited = rememberAlibaba1688SearchVisitedPage({
      context,
      keyword: data.keyword,
      filterScope: data.filterScope,
      pageVariant: data.pageVariant,
      sort: data.sort,
      page: data.currentPage,
      itemCount: Math.max(data.rawVisibleCount ?? 0, data.visibleItems.length)
    });
    data.visitedMaxPage = visited.page;
    data.visitedMaxPageItemCount = visited.itemCount;
    data.collectedPages = getAlibaba1688ObservedPages({
      context,
      keyword: data.keyword,
      filterScope: data.filterScope,
      pageVariant: data.pageVariant,
      sort: data.sort
    });
    data.collectedPageItemCounts = getAlibaba1688ObservedPageItemCounts({
      context,
      keyword: data.keyword,
      filterScope: data.filterScope,
      pageVariant: data.pageVariant,
      sort: data.sort
    });
    data = stabilizeAlibaba1688SearchCoverImage(context, data);
    return buildAlibaba1688SearchResult({
      data,
      url: context.url,
      title: context.title
    });
  }
};

// packages/tx/1688/shop/actions.ts
var ALIBABA_1688_SHOP_EXPORT_PROFILE_CAPABILITY = "1688.shop.exportProfile";
var ALIBABA_1688_SHOP_EXPORT_PRODUCTS_CAPABILITY = "1688.shop.exportProducts";
var ALIBABA_1688_SHOP_EXPORT_CATEGORY_LAYOUT_CAPABILITY = "1688.shop.exportCategoryLayout";
var ALIBABA_1688_SHOP_DOWNLOAD_HOMEPAGE_ASSETS_CAPABILITY = "1688.shop.downloadHomepageAssets";

// packages/tx/1688/shop/action-handler.ts
var import_plugins20 = require("@dabi/plugins");

// packages/tx/1688/shop/api.ts
var import_plugins19 = require("@dabi/plugins");

// packages/tx/1688/shop/passive-observation.ts
var import_node_buffer5 = require("node:buffer");

// packages/tx/1688/shop/normalize.ts
function record16(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function text10(value, max = 4096) {
  return value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
}
function url3(value, baseUrl) {
  const cleaned = text10(value, 16384);
  if (!cleaned) return "";
  try {
    const parsed = new URL(cleaned.startsWith("//") ? `https:${cleaned}` : cleaned, baseUrl);
    return /^https?:$/u.test(parsed.protocol) ? parsed.href : "";
  } catch {
    return "";
  }
}
function uniqueBy(items, key) {
  const seen = /* @__PURE__ */ new Set();
  return items.filter((item) => {
    const value = key(item);
    if (!value || seen.has(value)) return false;
    seen.add(value);
    return true;
  });
}
function products2(value, baseUrl) {
  if (!Array.isArray(value)) return [];
  return uniqueBy(value.flatMap((entry) => {
    const item = record16(entry);
    const offerId = text10(item?.offerId, 128);
    const detailUrl = url3(item?.detailUrl, baseUrl) || (offerId ? `https://detail.1688.com/offer/${offerId}.html` : "");
    const title = text10(item?.title, 1e3);
    const mainImage = url3(item?.mainImage, baseUrl);
    if (!title) return [];
    return [{
      offerId,
      title,
      detailUrl,
      mainImage: mainImage || void 0,
      priceText: text10(item?.priceText, 200) || void 0,
      tradeText: text10(item?.tradeText, 300) || void 0
    }];
  }), (item) => item.offerId || `${item.title}
${item.mainImage ?? ""}`).slice(0, 2e3);
}
function categories2(value, baseUrl) {
  if (!Array.isArray(value)) return [];
  return uniqueBy(value.flatMap((entry) => {
    const item = record16(entry);
    const rawName = text10(item?.name, 200);
    const countTokens = rawName.match(/[（(]\s*\d+\s*(?:件)?\s*[）)]/gu) ?? [];
    if (countTokens.length > 1) return [];
    const countMatch = /^(.*?)\s*[（(]\s*(\d+)\s*(?:件)?\s*[）)]$/u.exec(rawName);
    const name = text10(countMatch?.[1] || rawName, 200);
    const productCount = Math.floor(Number(item?.productCount ?? countMatch?.[2]));
    return name ? [{
      name,
      url: url3(item?.url, baseUrl) || void 0,
      productCount: Number.isFinite(productCount) && productCount >= 0 ? productCount : void 0
    }] : [];
  }), (item) => item.name.replace(/\s+/gu, "").toLowerCase()).slice(0, 120);
}
function scores(value) {
  if (!Array.isArray(value)) return [];
  return uniqueBy(value.flatMap((entry) => {
    const item = record16(entry);
    const name = text10(item?.name, 100);
    const scoreValue2 = text10(item?.value, 100);
    return name && scoreValue2 ? [{ name, value: scoreValue2 }] : [];
  }), (item) => item.name).slice(0, 12);
}
function positivePages(value) {
  if (!Array.isArray(value)) return [];
  return Array.from(new Set(value.flatMap((item) => {
    const page = Math.floor(Number(item));
    return Number.isFinite(page) && page > 0 ? [page] : [];
  }))).sort((left, right) => left - right);
}
function videos2(value, baseUrl) {
  if (!Array.isArray(value)) return [];
  return uniqueBy(value.flatMap((entry) => {
    const item = record16(entry);
    const videoUrl = url3(item?.url, baseUrl);
    if (!videoUrl) return [];
    const kind = item?.kind === "hls" || item?.kind === "webm" || item?.kind === "flv" ? item.kind : "mp4";
    return [{
      url: videoUrl,
      kind,
      title: text10(item?.title, 300) || void 0,
      cover: url3(item?.cover, baseUrl) || void 0
    }];
  }), (item) => item.url).slice(0, 80);
}
function normalizeAlibaba1688ShopSummary(value, fallback) {
  const raw = record16(value);
  const shopUrl = url3(raw?.shopUrl || fallback.url, fallback.url);
  const candidateShopName = text10(raw?.shopName || fallback.title, 500).replace(/(?:店铺推荐|的旺铺|旺铺|首页)[-_—|]*.*$/u, "").trim();
  const shopName = /^(?:全部商品页?|所有商品页?|店铺推荐|旺铺|首页)$/u.test(candidateShopName) ? "" : candidateShopName;
  if (!shopName || !shopUrl || /(?:验证码|滑块|安全验证|访问受限|访问异常|拦截|verify|captcha)/iu.test(shopName)) return null;
  const currentPage = Math.floor(Number(raw?.currentPage));
  const totalPages = Math.floor(Number(raw?.totalPages));
  const pageType = raw?.pageType === "products" || raw?.pageType === "other" ? raw.pageType : "home";
  const homepageImages = pageType === "home" ? uniqueBy(
    (Array.isArray(raw?.homepageImages) ? raw.homepageImages : []).map((item) => url3(item, shopUrl)).filter(Boolean),
    (item) => item
  ).slice(0, 500) : [];
  return {
    shopName,
    companyId: text10(raw?.companyId, 128) || void 0,
    sellerLoginId: text10(raw?.sellerLoginId, 300) || void 0,
    shopUrl,
    logo: url3(raw?.logo, shopUrl) || void 0,
    fansText: text10(raw?.fansText, 100) || void 0,
    tenureText: text10(raw?.tenureText, 100) || void 0,
    serviceScore: text10(raw?.serviceScore, 100) || void 0,
    mainCategory: text10(raw?.mainCategory, 500) || void 0,
    repeatPurchaseRate: text10(raw?.repeatPurchaseRate, 100) || void 0,
    fulfillmentRate: text10(raw?.fulfillmentRate, 100) || void 0,
    region: text10(raw?.region, 300) || void 0,
    establishedAt: text10(raw?.establishedAt, 100) || void 0,
    address: text10(raw?.address, 1e3).replace(/^(?:地址[：:]?\s*)+/gu, "") || void 0,
    companyIntroduction: text10(raw?.companyIntroduction, 5e3) || void 0,
    scores: scores(raw?.scores),
    categories: categories2(raw?.categories, shopUrl),
    visibleProducts: products2(raw?.visibleProducts, shopUrl),
    homepageImages,
    homepageVideos: pageType === "home" ? videos2(raw?.homepageVideos, shopUrl) : [],
    pageType,
    keyword: text10(raw?.keyword, 300) || void 0,
    activeCategory: text10(raw?.activeCategory, 300) || void 0,
    currentPage: Number.isFinite(currentPage) && currentPage > 0 ? currentPage : 1,
    collectedPages: positivePages(raw?.collectedPages),
    totalPages: Number.isFinite(totalPages) && totalPages > 0 ? totalPages : void 0,
    totalProductsText: text10(raw?.totalProductsText, 100) || void 0
  };
}

// packages/tx/1688/shop/profile-cache.ts
var stableShopByPage = /* @__PURE__ */ new Map();
var CACHE_LIMIT4 = 40;
var INVALID_SHOP_NAME = /(?:验证码|滑块|安全验证|访问受限|访问异常|拦截|verify|captcha)/iu;
function shopHost(value) {
  try {
    return new URL(value).hostname.toLowerCase();
  } catch {
    return "";
  }
}
function cacheKey3(context) {
  const host3 = shopHost(context.url);
  return context.tabId == null ? `host:${host3}` : `tab:${context.tabId}:${host3}`;
}
function validProfile(data) {
  if (!data.shopName || INVALID_SHOP_NAME.test(data.shopName)) return false;
  return Boolean(
    data.companyId || data.sellerLoginId || /(?:有限责任公司|有限公司|公司|商行|经营部|工厂|厂|旗舰店|专营店|专卖店)$/u.test(data.shopName)
  );
}
function profile(data) {
  return {
    shopName: data.shopName,
    companyId: data.companyId,
    sellerLoginId: data.sellerLoginId,
    logo: data.logo,
    fansText: data.fansText,
    tenureText: data.tenureText,
    serviceScore: data.serviceScore,
    mainCategory: data.mainCategory,
    repeatPurchaseRate: data.repeatPurchaseRate,
    fulfillmentRate: data.fulfillmentRate,
    region: data.region,
    establishedAt: data.establishedAt,
    address: data.address,
    companyIntroduction: data.companyIntroduction,
    scores: data.scores.map((item) => ({ ...item }))
  };
}
function mergeScores(fixed, incoming) {
  const scores2 = new Map(fixed.map((item) => [item.name, { ...item }]));
  for (const item of incoming) {
    if (!scores2.has(item.name)) scores2.set(item.name, { ...item });
  }
  return Array.from(scores2.values());
}
function mergeProfile(fixed, incoming) {
  return {
    shopName: fixed.shopName,
    companyId: fixed.companyId || incoming.companyId,
    sellerLoginId: fixed.sellerLoginId || incoming.sellerLoginId,
    logo: fixed.logo || incoming.logo,
    fansText: fixed.fansText || incoming.fansText,
    tenureText: fixed.tenureText || incoming.tenureText,
    serviceScore: fixed.serviceScore || incoming.serviceScore,
    mainCategory: fixed.mainCategory || incoming.mainCategory,
    repeatPurchaseRate: fixed.repeatPurchaseRate || incoming.repeatPurchaseRate,
    fulfillmentRate: fixed.fulfillmentRate || incoming.fulfillmentRate,
    region: fixed.region || incoming.region,
    establishedAt: fixed.establishedAt || incoming.establishedAt,
    address: fixed.address || incoming.address,
    companyIntroduction: fixed.companyIntroduction || incoming.companyIntroduction,
    scores: mergeScores(fixed.scores, incoming.scores)
  };
}
function applyProfile(data, fixed) {
  return {
    ...data,
    ...fixed,
    scores: fixed.scores.map((item) => ({ ...item }))
  };
}
function mergeAlibaba1688ShopProfile(fixed, incoming) {
  return applyProfile(incoming, mergeProfile(profile(fixed), profile(incoming)));
}
function stabilizeAlibaba1688ShopProfile(context, data) {
  const key = cacheKey3(context);
  const previous = stableShopByPage.get(key);
  if (!validProfile(data)) return previous?.latest ?? null;
  const fixed = previous?.profile ?? profile(data);
  const latest = applyProfile(data, fixed);
  stableShopByPage.delete(key);
  stableShopByPage.set(key, { profile: fixed, latest });
  while (stableShopByPage.size > CACHE_LIMIT4) {
    const oldest = stableShopByPage.keys().next().value;
    if (oldest == null) break;
    stableShopByPage.delete(oldest);
  }
  return latest;
}
function getStableAlibaba1688ShopSummary(context) {
  return stableShopByPage.get(cacheKey3(context))?.latest ?? null;
}

// packages/tx/1688/shop/probe.ts
var ALIBABA_1688_SHOP_PROBE_JS = String.raw`(function () {
  try {
    var clean = function (value) {
      return value == null ? '' : String(value).replace(/\s+/g, ' ').trim();
    };
    var priceTextFromCard = function (value) {
      var match = clean(value).match(/[¥￥]\s*\d+(?:\s*\.\s*\d+)?(?:\s*[-~至]\s*\d+(?:\s*\.\s*\d+)?)?/);
      return clean(match && match[0])
        .replace(/^([¥￥])\s*/, '$1')
        .replace(/\s*\.\s*/g, '.');
    };
    var absoluteUrl = function (value) {
      var text = clean(value);
      if (!text || /^(?:data|javascript|blob):/i.test(text)) return '';
      if (text.indexOf('//') === 0) text = 'https:' + text;
      try {
        var parsed = new URL(text, location.href);
        return /^https?:$/i.test(parsed.protocol) ? parsed.href : '';
      } catch (_) {
        return '';
      }
    };
    var unique = function (values) {
      var seen = {};
      var result = [];
      (Array.isArray(values) ? values : []).forEach(function (value) {
        var key = clean(value);
        if (!key || seen[key]) return;
        seen[key] = true;
        result.push(value);
      });
      return result;
    };
    var numberFromUrl = function (value) {
      var text = clean(value);
      return (text.match(/(?:companyId|memberId|userId|shopId|sellerId)=([0-9]+)/i) || [])[1] || '';
    };
    var nestedValue = function (roots, keys) {
      var queue = (Array.isArray(roots) ? roots : []).map(function (value) {
        return { value: value, depth: 0 };
      });
      var seen = [];
      var visited = 0;
      while (queue.length && visited < 1800) {
        var entry = queue.shift();
        var value = entry.value;
        visited += 1;
        if (!value || typeof value !== 'object' || entry.depth > 7 || value.nodeType) continue;
        if (seen.indexOf(value) >= 0) continue;
        seen.push(value);
        for (var keyIndex = 0; keyIndex < keys.length; keyIndex += 1) {
          if (!Object.prototype.hasOwnProperty.call(value, keys[keyIndex])) continue;
          var found = clean(value[keys[keyIndex]]);
          if (found && found !== '[object Object]') return found;
        }
        Object.keys(value).slice(0, 80).forEach(function (key) {
          var child = value[key];
          if (child && typeof child === 'object' && !child.nodeType) {
            queue.push({ value: child, depth: entry.depth + 1 });
          }
        });
      }
      return '';
    };
    ${buildAlibaba1688SecurityGuardSource()}
    var bodyText = clean(document.body && (document.body.innerText || document.body.textContent));
    var allDomText = clean(document.body && document.body.textContent);
    if (alibaba1688SecurityBlocked()) return null;
    var stateRoots = [
      window.__INITIAL_STATE__,
      window.__INIT_DATA__,
      window.__PRELOADED_STATE__,
      window.__NEXT_DATA__,
      window.__STORE__,
      window.pageData,
      window.__TURBO_DATA,
      window.__XSTORE_GLOBAL_QUEUE,
      window.g_config
    ].filter(Boolean);
    var titleName = clean(document.title)
      .replace(/(?:店铺推荐|的旺铺|旺铺|首页)[-_—|]*.*$/i, '')
      .replace(/[-_—|]*阿里巴巴.*$/i, '')
      .trim();
    var stateShopName = nestedValue(stateRoots, [
      'authCompanyName', 'companyName', 'shopName', 'supplierName', 'sellerName'
    ]);
    var domShopName = '';
    var shopNameNodes = Array.from(document.querySelectorAll('h1,h2,h3,a,div,span')).slice(0, 4000);
    for (var shopNameIndex = 0; shopNameIndex < shopNameNodes.length && !domShopName; shopNameIndex += 1) {
      var shopNameText = clean(shopNameNodes[shopNameIndex].innerText || shopNameNodes[shopNameIndex].textContent);
      if (shopNameText.length < 4 || shopNameText.length > 100) continue;
      if (!/(?:有限责任公司|有限公司|公司|商行|经营部|工厂|厂)$/i.test(shopNameText)) continue;
      var shopNameRoot = shopNameNodes[shopNameIndex];
      for (var shopNameDepth = 0; shopNameDepth < 5 && shopNameRoot; shopNameDepth += 1, shopNameRoot = shopNameRoot.parentElement) {
        var shopNameContext = clean(shopNameRoot.innerText || shopNameRoot.textContent);
        if (/粉丝/.test(shopNameContext) && /(?:入驻|服务分|主营类目)/.test(shopNameContext)) {
          domShopName = shopNameText;
          break;
        }
      }
    }
    var genericShopTitle = /^(?:全部商品页?|所有商品页?|店铺推荐|旺铺|首页)$/i;
    var shopName = !genericShopTitle.test(stateShopName) && stateShopName
      ? stateShopName
      : domShopName || (!genericShopTitle.test(titleName) ? titleName : '');
    var companyId = nestedValue(stateRoots, [
      'companyId', 'memberId', 'shopId', 'sellerId', 'userId'
    ]);
    if (!companyId) {
      var identityLinks = Array.from(document.querySelectorAll('a[href]')).slice(0, 500);
      for (var identityIndex = 0; identityIndex < identityLinks.length && !companyId; identityIndex += 1) {
        companyId = numberFromUrl(identityLinks[identityIndex].href || identityLinks[identityIndex].getAttribute('href'));
      }
    }
    var sellerLoginId = nestedValue(stateRoots, ['sellerLoginId', 'loginId', 'memberLoginId']);
    var textMatch = function (pattern) {
      var sources = [bodyText, allDomText];
      for (var sourceIndex = 0; sourceIndex < sources.length; sourceIndex += 1) {
        var match = sources[sourceIndex].match(pattern);
        var value = clean(match && match[1]);
        if (value) return value;
      }
      return '';
    };
    var fansText = textMatch(/(?:关注\s*[·|]\s*)?([\d,.]+\s*(?:万|[kK])?\+?)\s*粉丝/)
      || textMatch(/粉丝数[：:]?\s*([\d,.]+\s*(?:万|[kK]|人)?\+?)/);
    var tenureText = textMatch(/(入驻(?:年限)?\s*\d+\s*年)/) || textMatch(/公司年限[：:]?\s*([^\s]{1,20})/);
    var serviceScore = textMatch(/(?:^|[^综])服务分\s*([\d.]+)/);
    var mainCategory = textMatch(/主营类目[：:]?\s*([^\n]{1,80}?)(?=回头率|所在地|地址|成立|$)/)
      || textMatch(/主营[：:]\s*([^\n]{1,80}?)(?=地址|粉丝数|成立时间|$)/);
    var repeatPurchaseRate = textMatch(/回头率\s*([\d.]+%)/);
    var fulfillmentRate = textMatch(/履约率\s*([\d.]+%)/) || textMatch(/([\d.]+%)\s*履约率/);
    var region = textMatch(/所在地(?:区)?[：:]?\s*([\u4e00-\u9fa5\s]{2,40}?)(?=地址|成立|入驻|服务|$)/)
      || textMatch(/([\u4e00-\u9fa5]{2,}(?:省|自治区|市)\s*[\u4e00-\u9fa5]{0,12}(?:市|区|县)?)(?=\s*\d{4}[.年]|\s*成立|\s*入驻)/);
    var establishedAt = textMatch(/(\d{4}[.]\d{2}\s*成立)/)
      || textMatch(/成立时间[：:]?\s*([0-9年月日.\-/]{4,30})/);
    var address = textMatch(/地址[：:]\s*([^\n]{3,180}?)(?=粉丝数|成立时间|综合服务|咨询体验|$)/);
    if (!address) {
      var addressNodes = Array.from(document.querySelectorAll('address,a,div,p,span')).slice(0, 6000)
        .map(function (node) { return clean(node.innerText || node.textContent); })
        .filter(function (value) {
          return value.length >= 8 && value.length <= 180
            && /(?:北京|天津|上海|重庆|河北|山西|辽宁|吉林|黑龙江|江苏|浙江|安徽|福建|江西|山东|河南|湖北|湖南|广东|海南|四川|贵州|云南|陕西|甘肃|青海|台湾|内蒙古|广西|西藏|宁夏|新疆|香港|澳门)/.test(value)
            && /(?:市|区|县)/.test(value)
            && /(?:路|街|道|镇|乡|村|园|栋|楼|号|室)/.test(value)
            && !/(?:综合服务|售后体验|商品体验|物流体验|咨询体验|履约率)/.test(value);
        })
        .sort(function (left, right) { return left.length - right.length; });
      address = addressNodes[0] || '';
    }
    address = clean(address.replace(/^(?:地址[：:]?\s*)+/i, ''));
    if (!region && address) {
      var provinceNames = '(?:北京|天津|上海|重庆|河北|山西|辽宁|吉林|黑龙江|江苏|浙江|安徽|福建|江西|山东|河南|湖北|湖南|广东|海南|四川|贵州|云南|陕西|甘肃|青海|台湾|内蒙古|广西|西藏|宁夏|新疆|香港|澳门)';
      var addressRegionMatch = address.match(new RegExp('^(' + provinceNames + '(?:省|市|自治区|特别行政区)?)([\\u4e00-\\u9fa5]{2,10}市)?([\\u4e00-\\u9fa5]{2,10}(?:区|县))?'));
      region = clean(addressRegionMatch && [addressRegionMatch[1], addressRegionMatch[2], addressRegionMatch[3]].filter(Boolean).join(' '));
    }
    var scoreNames = ['综合服务', '咨询体验', '物流体验', '商品体验', '售后体验'];
    var scoresAfterLabel = [];
    var scoresBeforeLabel = [];
    scoreNames.forEach(function (name) {
      var afterLabel = textMatch(new RegExp(name + '(?:分)?\\s*([\\d.]+)'));
      var beforeLabel = textMatch(new RegExp('([\\d.]+)\\s*' + name + '(?:分)?'));
      if (afterLabel) scoresAfterLabel.push({ name: name, value: afterLabel });
      if (beforeLabel) scoresBeforeLabel.push({ name: name, value: beforeLabel });
    });
    var scores = scoresBeforeLabel.length > scoresAfterLabel.length ? scoresBeforeLabel : scoresAfterLabel;
    var comprehensiveScore = scores.filter(function (item) { return item.name === '综合服务'; })[0];
    if (comprehensiveScore) serviceScore = comprehensiveScore.value;
    var companyIntroduction = '';
    var introLabels = Array.from(document.querySelectorAll('h1,h2,h3,h4,div,span,p')).filter(function (node) {
      return clean(node.textContent) === '公司介绍';
    });
    for (var introIndex = 0; introIndex < introLabels.length && !companyIntroduction; introIndex += 1) {
      var root = introLabels[introIndex];
      for (var parentIndex = 0; parentIndex < 5 && root; parentIndex += 1, root = root.parentElement) {
        var introText = clean(root && (root.innerText || root.textContent));
        if (introText.length < 80 || introText.length > 6000) continue;
        var description = introText
          .replace(/^公司介绍\s*/, '')
          .replace(shopName, '')
          .replace(/\d+\s*年\s*/, '')
          .replace(/主营[：:].*?(?=地址[：:]|粉丝数[：:]|成立时间[：:]|综合服务|$)/, '')
          .replace(/地址[：:].*?(?=粉丝数[：:]|成立时间[：:]|综合服务|$)/, '')
          .replace(/粉丝数[：:].*?(?=成立时间[：:]|综合服务|$)/, '')
          .replace(/成立时间[：:].*?(?=综合服务|$)/, '')
          .replace(/(?:综合服务|咨询体验|物流体验|商品体验|售后体验)\s*[\d.]+/g, '')
          .replace(/查看更多.*$/, '')
          .trim();
        if (description.length >= 40) companyIntroduction = description.slice(0, 5000);
      }
    }
    var logoCandidates = Array.from(document.querySelectorAll('img')).map(function (img) {
      var rect = typeof img.getBoundingClientRect === 'function'
        ? img.getBoundingClientRect()
        : { top: 0, width: Number(img.width) || 0, height: Number(img.height) || 0 };
      var className = clean(img.className);
      var alt = clean(img.alt);
      var url = absoluteUrl(img.currentSrc || img.src || img.getAttribute('data-src'));
      var score = 0;
      if (/logo|avatar|shop/i.test(className)) score += 6;
      if (alt && shopName && (alt.indexOf(shopName) >= 0 || shopName.indexOf(alt) >= 0)) score += 5;
      if (rect.top >= 0 && rect.top < 700) score += 3;
      if (rect.width >= 40 && rect.width <= 220 && rect.height >= 40 && rect.height <= 220) score += 3;
      return { url: url, score: score };
    }).filter(function (item) { return item.url; }).sort(function (left, right) {
      return right.score - left.score;
    });
    var categoryByName = {};
    Array.from(document.querySelectorAll('a[href]')).forEach(function (anchor) {
      var href = absoluteUrl(anchor.href || anchor.getAttribute('href'));
      var name = clean(anchor.innerText || anchor.textContent || anchor.title);
      if (!href || !name || name.length > 80) return;
      var countTokens = name.match(/[（(]\s*\d+\s*(?:件)?\s*[）)]/g) || [];
      if (countTokens.length > 1) return;
      try {
        var parsed = new URL(href);
        var isShopLink = parsed.hostname === location.hostname;
        var isProductList = /\/page\/offerlist\.htm/i.test(parsed.pathname)
          || /(?:offerlist|categoryId|categoryid|category)/i.test(parsed.href);
        if (!isShopLink || !isProductList) return;
        var countMatch = name.match(/^(.*?)\s*[（(]\s*(\d+)\s*(?:件)?\s*[）)]$/);
        var normalizedName = clean(countMatch ? countMatch[1] : name);
        if (!normalizedName) return;
        categoryByName[normalizedName] = {
          name: normalizedName,
          url: parsed.href,
          productCount: countMatch ? Number(countMatch[2]) : undefined
        };
      } catch (_) {
        return;
      }
    });
    Array.from(document.querySelectorAll('a,button,li,div,span')).slice(0, 6000).forEach(function (node) {
      var label = clean(node.innerText || node.textContent);
      if (label.length < 5 || label.length > 100) return;
      var countTokens = label.match(/[（(]\s*\d+\s*(?:件)?\s*[）)]/g) || [];
      if (countTokens.length !== 1) return;
      var match = label.match(/^(.*?)\s*[（(]\s*(\d+)\s*(?:件)?\s*[）)]$/);
      if (!match) return;
      var name = clean(match[1]);
      if (!name || /(?:评价|评论|排行|年|月|日)/.test(name)) return;
      var previous = categoryByName[name] || {};
      categoryByName[name] = {
        name: name,
        url: previous.url,
        productCount: Number(match[2])
      };
    });
    var categories = Object.keys(categoryByName).map(function (name) {
      return categoryByName[name];
    }).slice(0, 120);
    var productById = {};
    var productCandidates = Array.from(document.querySelectorAll([
      'a[href*="detail.1688.com/offer/"]',
      'a[href*="/offer/"]',
      '[data-aplus-report*="object_id@"]',
      '[data-offer-id]',
      '[data-offerid]'
    ].join(','))).slice(0, 2000);
    productCandidates.forEach(function (candidate) {
      var anchor = candidate.matches && candidate.matches('a[href]')
        ? candidate
        : candidate.querySelector && candidate.querySelector('a[href*="/offer/"]');
      var href = absoluteUrl(anchor && (anchor.href || anchor.getAttribute('href')));
      var report = clean(candidate.getAttribute && candidate.getAttribute('data-aplus-report'));
      var offerId = (href.match(/\/offer\/(\d+)\.html/i) || [])[1]
        || (report.match(/(?:^|\^)object_id@(\d+)(?:\^|$)/i) || [])[1]
        || clean(candidate.getAttribute && (candidate.getAttribute('data-offer-id') || candidate.getAttribute('data-offerid')));
      if (!/^\d{5,}$/.test(offerId)) return;
      if (!href) href = 'https://detail.1688.com/offer/' + offerId + '.html';
      var card = candidate;
      for (var depth = 0; depth < 6 && card && clean(card.innerText || card.textContent).length < 12; depth += 1) {
        card = card.parentElement;
      }
      var cardText = clean(card && (card.innerText || card.textContent));
      var image = (anchor && anchor.querySelector && anchor.querySelector('img')) || (card && card.querySelector && card.querySelector('img'));
      var title = clean(anchor && (anchor.title || anchor.getAttribute('aria-label')))
        || clean(image && image.alt)
        || clean(card && card.querySelector && card.querySelector('[title]') && card.querySelector('[title]').getAttribute('title'))
        || cardText.split(/¥|￥|成交|已售|回头率/)[0].trim();
      if (!title || title.length > 500) title = '商品 ' + offerId;
      var tradeMatch = cardText.match(/(?:成交|已售|销量|回头率)[^\s]{0,30}/);
      var next = {
        offerId: offerId,
        title: title,
        detailUrl: href,
        mainImage: absoluteUrl(image && (image.currentSrc || image.src || image.getAttribute('data-src') || image.getAttribute('data-lazyload'))),
        priceText: priceTextFromCard(cardText),
        tradeText: clean(tradeMatch && tradeMatch[0])
      };
      var previous = productById[offerId];
      if (!previous || (previous.title === '商品 ' + offerId && next.title !== previous.title)) productById[offerId] = next;
    });
    var fallbackHash = function (value) {
      var hash = 2166136261;
      for (var index = 0; index < value.length; index += 1) {
        hash ^= value.charCodeAt(index);
        hash = Math.imul(hash, 16777619);
      }
      return (hash >>> 0).toString(36);
    };
    Array.from(document.querySelectorAll('img')).slice(0, 2000).forEach(function (image) {
      var rawImageUrl = clean(image.currentSrc || image.src || image.getAttribute('data-src') || image.getAttribute('data-lazyload'));
      var imageUrl = absoluteUrl(rawImageUrl);
      var isKnownProductImage = /(?:-0-cib(?:[._/?-]|$)|\.310x310(?:[._/?-]|$))/i.test(imageUrl);
      var isProductPlaceholder = /^data:image\//i.test(rawImageUrl)
        && clean(image.getAttribute('source')) === '[object Object]';
      if (!isKnownProductImage && !isProductPlaceholder) return;
      var bestCard = null;
      var bestScore = 0;
      var root = image.parentElement;
      for (var depth = 0; depth < 8 && root; depth += 1, root = root.parentElement) {
        var rootText = clean(root.innerText || root.textContent);
        if (rootText.length < 10 || rootText.length > 1200 || /所有类目|相关产品/.test(rootText)) continue;
        var imageCount = root.querySelectorAll ? root.querySelectorAll('img').length : 0;
        if (imageCount > 3) continue;
        var score = 0;
        if (/[¥￥]\s*\d/.test(rootText)) score += 4;
        if (/(?:已售|成交|销量)\s*\d/i.test(rootText)) score += 4;
        if (/\d+\+?\s*人评价/.test(rootText)) score += 2;
        if (rootText.length >= 18 && rootText.length <= 500) score += 2;
        if (imageCount === 1) score += 2;
        if (score > bestScore) {
          bestCard = root;
          bestScore = score;
        }
      }
      if (!bestCard || bestScore < 4) return;
      var cardText = clean(bestCard.innerText || bestCard.textContent);
      var title = clean(image.alt);
      if (!title || title.length < 6 || title.length > 500) {
        title = clean(cardText
          .replace(/本店(?:收藏|销量)排行第\s*\d+\s*名/g, '')
          .split(/(?:\d+\+?\s*人评价|[¥￥]\s*\d|(?:已售|成交|销量)\s*\d)/)[0]);
      }
      if (!title || title.length < 6 || title.length > 500) return;
      var tradeMatch = cardText.match(/(?:成交|已售|销量)[^\s]{0,30}/);
      var fallbackKey = 'dom:' + fallbackHash(title + '\n' + imageUrl);
      var alreadyCaptured = Object.keys(productById).some(function (key) {
        var product = productById[key];
        return product && ((imageUrl && product.mainImage === imageUrl) || product.title === title);
      });
      if (alreadyCaptured || productById[fallbackKey]) return;
      productById[fallbackKey] = {
        offerId: '',
        title: title,
        detailUrl: '',
        mainImage: imageUrl,
        priceText: priceTextFromCard(cardText),
        tradeText: clean(tradeMatch && tradeMatch[0])
      };
    });
    var homepageImages = unique(Array.from(document.querySelectorAll('img')).map(function (img) {
      var url = absoluteUrl(img.currentSrc || img.src || img.getAttribute('data-src') || img.getAttribute('data-lazyload'));
      if (!url || /(?:sprite|icon|avatar|qrcode|qr-code|logo)(?:[._/-]|$)/i.test(url)) return '';
      var rect = typeof img.getBoundingClientRect === 'function'
        ? img.getBoundingClientRect()
        : { width: Number(img.width) || 0, height: Number(img.height) || 0 };
      var naturalWidth = Number(img.naturalWidth) || rect.width || 0;
      var naturalHeight = Number(img.naturalHeight) || rect.height || 0;
      return naturalWidth >= 180 || naturalHeight >= 120 || rect.width >= 180 || rect.height >= 120 ? url : '';
    }).filter(Boolean)).slice(0, 500);
    var homepageVideos = unique(Array.from(document.querySelectorAll('video')).map(function (video) {
      var source = video.querySelector('source');
      var url = absoluteUrl(video.currentSrc || video.src || video.getAttribute('src') || (source && (source.src || source.getAttribute('src'))));
      if (!url) return null;
      return JSON.stringify({
        url: url,
        kind: /\.m3u8(?:[?#]|$)/i.test(url) ? 'hls' : 'mp4',
        title: clean(video.title || video.getAttribute('aria-label')) || '店铺首页视频',
        cover: absoluteUrl(video.poster || video.getAttribute('poster'))
      });
    }).filter(Boolean)).map(function (item) { return JSON.parse(item); }).slice(0, 80);
    var path = location.pathname.toLowerCase();
    var pageType = /\/page\/offerlist\.htm\/?$/.test(path) || /^(?:全部商品|所有商品)页?$/.test(clean(document.title))
      ? 'products'
      : path === '/' || /\/index\.htm\/?$/.test(path) ? 'home' : 'other';
    var keywordInput = document.querySelector('input[placeholder*="搜本店"], input[name="keywords"], input[name="keyword"]');
    var keyword = clean(keywordInput && keywordInput.value) || clean(new URL(location.href).searchParams.get('keywords'));
    // “所有类目 >”下方紧跟整张分类列表；不能把列表第一项误判成当前分类。
    // 只有页面渲染了可关闭的“分类：名称 ×”筛选标签，或分类节点本身有选中态时才认定为分类范围。
    var activeCategory = textMatch(/所有类目\s*>\s*分类[：:]\s*([^\s]{1,80}?)\s*[x×](?=\s|$)/).trim();
    if (!activeCategory) {
      var categoryNames = categories.map(function (item) { return item.name; });
      var selectedCategoryNodes = Array.from(document.querySelectorAll([
        '[aria-selected="true"]',
        '[aria-current="true"]',
        '[class*="category"] [class*="active"]',
        '[class*="category"] [class*="selected"]',
        '[class*="cate"] [class*="current"]'
      ].join(','))).slice(0, 300);
      for (var selectedCategoryIndex = 0; selectedCategoryIndex < selectedCategoryNodes.length && !activeCategory; selectedCategoryIndex += 1) {
        var selectedCategoryText = clean(selectedCategoryNodes[selectedCategoryIndex].innerText || selectedCategoryNodes[selectedCategoryIndex].textContent)
          .replace(/\s*[（(]\s*\d+\s*[）)]\s*$/, '')
          .trim();
        if (categoryNames.indexOf(selectedCategoryText) >= 0) activeCategory = selectedCategoryText;
      }
    }
    var paginationCurrent = document.querySelector('.next-pagination-item.current, [class*="pagination"] [class*="current"]');
    var paginationTextMatch = bodyText.match(/(\d+)\s*\/\s*(\d+)\s*到/);
    var currentPage = Number(clean(paginationCurrent && paginationCurrent.textContent))
      || Number(paginationTextMatch && paginationTextMatch[1])
      || Number(new URL(location.href).searchParams.get('pageNo'))
      || Number(new URL(location.href).searchParams.get('page'))
      || 1;
    var paginationNumbers = Array.from(document.querySelectorAll([
      '.next-pagination-item',
      '[class*="pagination"] [class*="item"]',
      '[class*="pagination"] button',
      '[class*="pagination"] a'
    ].join(','))).map(function (node) {
      var value = Number(clean(node.textContent));
      return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
    }).filter(Boolean);
    var totalPages = Number(paginationTextMatch && paginationTextMatch[2])
      || (paginationNumbers.length ? Math.max.apply(Math, paginationNumbers) : 0)
      || 1;
    var totalProductsText = textMatch(/共[^\d]{0,16}([\d,.万+]+)[^产品]{0,16}(?:相关)?产品/)
      || textMatch(/共\s*([\d,.万+]+)\s*件相关产品/)
      || textMatch(/所有类目\s*>?\s*共\s*([\d,.万+]+)\s*件相关产品/)
      || textMatch(/(?:全部商品|所有商品|供应产品)[^\d]{0,8}([\d,.万+]+)\s*(?:件|个)?/)
      || textMatch(/共\s*([\d,.万+]+)\s*(?:件|个)?商品/);
    if (!shopName) return null;
    return {
      shopName: shopName,
      companyId: companyId,
      sellerLoginId: sellerLoginId,
      shopUrl: location.href,
      logo: logoCandidates[0] && logoCandidates[0].score >= 3 ? logoCandidates[0].url : '',
      fansText: fansText,
      tenureText: tenureText,
      serviceScore: serviceScore,
      mainCategory: mainCategory,
      repeatPurchaseRate: repeatPurchaseRate,
      fulfillmentRate: fulfillmentRate,
      region: region,
      establishedAt: establishedAt,
      address: address,
      companyIntroduction: companyIntroduction,
      scores: scores,
      categories: categories,
      visibleProducts: Object.keys(productById).map(function (key) { return productById[key]; }),
      homepageImages: pageType === 'home' ? homepageImages : [],
      homepageVideos: pageType === 'home' ? homepageVideos : [],
      pageType: pageType,
      keyword: keyword,
      activeCategory: activeCategory,
      currentPage: Math.max(1, Math.floor(currentPage) || 1),
      totalPages: Math.max(1, Math.floor(totalPages) || 1),
      totalProductsText: totalProductsText
    };
  } catch (_) {
    return null;
  }
})()`;
var ALIBABA_1688_SHOP_PROFILE_CARD_REVEAL_JS = String.raw`(async function () {
  try {
    var clean = function (value) {
      return value == null ? '' : String(value).replace(/\s+/g, ' ').trim();
    };
    var nodes = Array.from(document.querySelectorAll('h1,h2,h3,a,div,span')).slice(0, 4000);
    var candidate = null;
    for (var index = 0; index < nodes.length && !candidate; index += 1) {
      var text = clean(nodes[index].innerText || nodes[index].textContent);
      if (text.length < 4 || text.length > 100 || !/(?:有限公司|公司|商行|经营部|工厂|厂)$/.test(text)) continue;
      var root = nodes[index];
      for (var depth = 0; depth < 5 && root; depth += 1, root = root.parentElement) {
        var context = clean(root.innerText || root.textContent);
        if (/粉丝/.test(context) || /关注/.test(context)) {
          candidate = nodes[index];
          break;
        }
      }
    }
    if (!candidate) return false;
    candidate.setAttribute('data-dabi-1688-profile-trigger', 'true');
    var targets = [];
    var target = candidate;
    for (var parentDepth = 0; parentDepth < 4 && target; parentDepth += 1, target = target.parentElement) {
      targets.push(target);
    }
    targets.forEach(function (node) {
      ['pointerover', 'mouseover', 'mouseenter'].forEach(function (type) {
        var EventConstructor = type.indexOf('pointer') === 0 && typeof PointerEvent === 'function' ? PointerEvent : MouseEvent;
        node.dispatchEvent(new EventConstructor(type, { bubbles: type !== 'mouseenter', view: window }));
      });
    });
    await new Promise(function (resolve) { setTimeout(resolve, 450); });
    return true;
  } catch (_) {
    return false;
  }
})()`;
var ALIBABA_1688_SHOP_PROFILE_CARD_HIDE_JS = String.raw`(async function () {
  try {
    var candidate = document.querySelector('[data-dabi-1688-profile-trigger="true"]');
    if (!candidate) return false;
    var targets = [];
    var target = candidate;
    for (var depth = 0; depth < 4 && target; depth += 1, target = target.parentElement) {
      targets.push(target);
    }
    targets.forEach(function (node) {
      ['pointerout', 'mouseout', 'mouseleave'].forEach(function (type) {
        var EventConstructor = type.indexOf('pointer') === 0 && typeof PointerEvent === 'function' ? PointerEvent : MouseEvent;
        node.dispatchEvent(new EventConstructor(type, {
          bubbles: type !== 'mouseleave',
          relatedTarget: document.body,
          view: window
        }));
      });
    });
    candidate.removeAttribute('data-dabi-1688-profile-trigger');
    if (document.body) {
      document.body.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, view: window }));
      document.body.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, view: window }));
    }
    await new Promise(function (resolve) { setTimeout(resolve, 120); });
    return true;
  } catch (_) {
    return false;
  }
})()`;

// packages/tx/1688/shop/viewmodel.ts
function stableHash(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}
function shopHost2(value) {
  try {
    return new URL(value).hostname.toLowerCase();
  } catch {
    return "";
  }
}
function resourceAction3(input) {
  const { defaultState = "ready", ...action } = input;
  return { ...action, defaultState };
}
function actionMetadata4(input) {
  const dataExport = input.dataExport !== false;
  return {
    cacheResourceKind: input.kind,
    cacheSourceIdentity: input.identity,
    cacheLabel: input.label,
    readyTooltip: input.readyTooltip || (dataExport ? "\u5BFC\u51FA\u6570\u636E" : `\u70B9\u51FB\u4E0B\u8F7D${input.label}`),
    runningLabel: dataExport ? "\u5BFC\u51FA\u4E2D" : "\u4E0B\u8F7D\u4E2D",
    runningMessage: input.runningMessage,
    doneLabel: "\u9884\u89C8",
    doneTooltip: dataExport ? "\u9884\u89C8\u5BFC\u51FA\u6570\u636E" : `${input.label}\u5DF2\u4E0B\u8F7D\uFF0C\u70B9\u51FB\u9884\u89C8`,
    errorLabel: "\u91CD\u8BD5",
    errorTooltip: dataExport ? "\u91CD\u65B0\u5BFC\u51FA\u6570\u636E" : `\u91CD\u65B0\u4E0B\u8F7D${input.label}`,
    initialProgress: 12
  };
}
function resource3(input) {
  return {
    id: input.id,
    title: input.title,
    type: input.type,
    referenceToken: input.token,
    previewable: true,
    actions: [input.action],
    metadata: { cardActionId: input.action.id, doneAction: "preview" }
  };
}
function greeting3(data) {
  const lines = [`\u6B63\u5728\u67E5\u770B 1688 \u5E97\u94FA\u300C**${data.shopName}**\u300D\u3002`];
  if (data.fansText) lines.push(`\u7C89\u4E1D\u6570\uFF1A**${data.fansText}**`);
  if (data.mainCategory) lines.push(`\u4E3B\u8425\u7C7B\u76EE\uFF1A${data.mainCategory}`);
  if (data.serviceScore) lines.push(`\u670D\u52A1\u5206\uFF1A**${data.serviceScore}**`);
  if (data.repeatPurchaseRate) lines.push(`\u56DE\u5934\u7387\uFF1A**${data.repeatPurchaseRate}**`);
  if (data.region) lines.push(`\u6240\u5728\u5730\u533A\uFF1A${data.region}`);
  if (data.pageType === "products") lines.push(`\u5F53\u524D\u5206\u7C7B\uFF1A**${data.activeCategory || "\u6240\u6709\u7C7B\u76EE"}**`);
  return lines.join("\n");
}
function pageScopeText(pageCount) {
  return pageCount === 1 ? "\u7B2C 1 \u9875" : `\u524D ${pageCount} \u9875`;
}
function buildAlibaba1688ShopResult(input) {
  const data = input.data;
  const host3 = shopHost2(data.shopUrl || input.url);
  const subjectId = data.companyId || data.sellerLoginId || host3;
  const entityKey = `1688:shop:${subjectId}`;
  const datasetKey2 = JSON.stringify({
    pageType: data.pageType,
    keyword: data.keyword ?? "",
    activeCategory: data.activeCategory ?? ""
  });
  const productScope = data.keyword ? "search" : data.activeCategory ? "category" : "all";
  const productResourceId = productScope === "search" ? "1688-shop:search-products" : productScope === "category" ? "1688-shop:category-products" : "1688-shop:all-products";
  const productReferenceToken = productScope === "search" ? "@\u5E97\u5185\u641C\u7D22\u5546\u54C1" : productScope === "category" ? "@\u5F53\u524D\u5206\u7C7B\u5546\u54C1" : "@\u5168\u5E97\u5546\u54C1";
  const productScopeLabel = productScope === "search" ? `\u5E97\u5185\u641C\u7D22\u201C${data.keyword}\u201D` : productScope === "category" ? `\u5F53\u524D\u5206\u7C7B\u201C${data.activeCategory}\u201D` : "\u5168\u5E97";
  const productVisiblePageCount = alibaba1688ShopVisiblePageCount(data);
  const productVisiblePageScopeText = pageScopeText(productVisiblePageCount);
  const productTitleScope = data.keyword || data.activeCategory || (data.pageType === "products" ? "\u6240\u6709\u7C7B\u76EE" : "");
  const productTitle = `\u5546\u54C1\u4FE1\u606F${productTitleScope ? `-${productTitleScope}` : ""}`;
  const productExportPageCount = alibaba1688ShopExportPageCount(data);
  const productExportPageScopeText = pageScopeText(productExportPageCount);
  const productsPageReady = data.pageType === "products";
  const commonPayload = { ...data };
  const resources = [
    resource3({
      id: "1688-shop:profile",
      title: "\u5E97\u94FA\u4FE1\u606F",
      type: "document",
      token: "@\u5E97\u94FA\u4FE1\u606F",
      action: resourceAction3({
        id: "export-profile",
        type: "export",
        label: "\u5BFC\u51FA\u6570\u636E",
        capability: ALIBABA_1688_SHOP_EXPORT_PROFILE_CAPABILITY,
        tooltip: "\u5BFC\u51FA\u5E97\u94FA\u4FE1\u606F",
        payload: commonPayload,
        metadata: actionMetadata4({
          kind: "1688-shop.profile.txt",
          identity: subjectId,
          label: "\u5E97\u94FA\u4FE1\u606F",
          runningMessage: "\u6B63\u5728\u751F\u6210\u5E97\u94FA\u4FE1\u606F"
        })
      })
    }),
    resource3({
      id: productResourceId,
      title: `${productTitle} x ${productVisiblePageScopeText}`,
      type: "data-table",
      token: productReferenceToken,
      action: resourceAction3({
        id: "export-products",
        type: "export",
        label: "\u5BFC\u51FA\u6570\u636E",
        capability: ALIBABA_1688_SHOP_EXPORT_PRODUCTS_CAPABILITY,
        tooltip: data.pageType === "products" ? `\u5BFC\u51FA${productScopeLabel}\u5546\u54C1\uFF1B\u91C7\u96C6${productExportPageScopeText}\uFF0C\u6BCF\u9875\u8BF7\u6C42\u524D\u7B49\u5F85 5\u201310 \u79D2` : "\u8BF7\u8FDB\u5165\u5546\u54C1\u9875\u9762",
        payload: commonPayload,
        defaultState: "ready",
        metadata: actionMetadata4({
          kind: "1688-shop.products.xlsx",
          identity: `${subjectId}:${stableHash(datasetKey2)}:pages=1-${productExportPageCount}`,
          label: `${productScopeLabel}\u5546\u54C1\u4FE1\u606F`,
          runningMessage: data.pageType === "products" ? `\u6B63\u5728\u8BFB\u53D6${productScopeLabel}\u5546\u54C1\u4FE1\u606F` : "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u9875\u9762\u5546\u54C1\u4FE1\u606F",
          readyTooltip: productsPageReady ? `\u70B9\u51FB\u5BFC\u51FA${productScopeLabel}${productExportPageScopeText}\u5546\u54C1\u4FE1\u606F` : "\u8BF7\u8FDB\u5165\u5546\u54C1\u9875\u9762"
        })
      })
    })
  ];
  const info = {
    shop: {
      name: data.shopName,
      image: data.logo ? { url: data.logo, alt: data.shopName } : void 0,
      meta: [
        { id: "platform", label: "\u5E73\u53F0", value: "1688" },
        data.companyId ? { id: "company-id", label: "\u4F01\u4E1AID", value: data.companyId, copyable: true } : null
      ].filter((item) => Boolean(item)),
      followers: data.fansText
    }
  };
  const viewModel = {
    schemaVersion: 1,
    site: "1688",
    platform: "1688",
    module: "alibaba1688.shop",
    pageType: "shop",
    identity: {
      key: entityKey,
      stableKey: entityKey,
      displayKey: data.companyId || host3 || data.shopName,
      sourceUrl: input.url,
      sourceTitle: input.title,
      entityType: "shop",
      entityId: subjectId
    },
    scope: {
      entityKey,
      datasetKey: datasetKey2,
      pageKey: `page=${data.currentPage}`,
      cacheKey: entityKey
    },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "replace-resources",
      urlChange: "refresh",
      contentChange: "refresh"
    },
    interaction: { composerEnabled: true },
    resources,
    card: {
      title: "\u5E97\u94FA\u4FE1\u606F",
      info,
      sections: [{
        kind: "resources",
        id: "1688-shop-resources",
        title: "\u8D44\u6E90/\u6570\u636E",
        resourceIds: resources.map((item) => item.id)
      }]
    },
    suggestions: [
      {
        id: "1688-shop-products",
        label: "\u5206\u6790\u5546\u54C1\u7ED3\u6784",
        prompt: "\u5206\u6790\u5F53\u524D\u5E97\u94FA\u5DF2\u52A0\u8F7D\u5546\u54C1\u7684\u4EF7\u683C\u3001\u6210\u4EA4\u548C\u6807\u9898\u7ED3\u6784 @\u5546\u54C1\u4FE1\u606F",
        requiredResources: [{ resourceId: productResourceId }]
      }
    ],
    references: [
      { token: "@\u5E97\u94FA\u4FE1\u606F", label: "\u5E97\u94FA\u4FE1\u606F", resourceId: "1688-shop:profile" },
      { token: productReferenceToken, label: `${productScopeLabel}\u5546\u54C1`, resourceId: productResourceId }
    ],
    message: greeting3(data)
  };
  return { data, viewModel };
}

// packages/tx/1688/shop/passive-observation.ts
var ALIBABA_1688_SHOP_PRODUCTS_OBSERVATION = {
  id: "1688-shop-products",
  mode: "network-response",
  lifecycle: "page",
  request: {
    urlIncludes: [
      "mtop.relationrecommend.wirelessrecommend.recommend",
      "mtop.alibaba.alisite.cbu.server.moduleasyncservice"
    ]
  },
  captureBody: true
};
var alibaba1688ShopObservations = [ALIBABA_1688_SHOP_PRODUCTS_OBSERVATION];
var observedShopProductsByTab = /* @__PURE__ */ new Map();
var CACHE_LIMIT5 = 40;
var MAX_VISITED_NODES = 2e4;
function record17(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function cleanString6(value, max = 4096) {
  return value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
}
function positiveInteger11(value) {
  const number4 = Math.floor(Number(value));
  return Number.isFinite(number4) && number4 > 0 ? number4 : null;
}
var SHOP_PAGE_KEYS = /* @__PURE__ */ new Set([
  "page",
  "pageno",
  "pagenum",
  "pagenumber",
  "pageindex",
  "currentpage",
  "beginpage"
]);
function nestedRequestPage(value, depth = 0) {
  if (depth > 8 || value == null) return null;
  if (typeof value === "string") {
    const source = value.trim();
    if (!source || !/^(?:\[|\{)/u.test(source)) return null;
    try {
      return nestedRequestPage(JSON.parse(source), depth + 1);
    } catch {
      return null;
    }
  }
  if (typeof value !== "object") return null;
  const entries = Array.isArray(value) ? value.map((item, index) => [String(index), item]) : Object.entries(value);
  for (const [key, child] of entries) {
    if (SHOP_PAGE_KEYS.has(key.toLowerCase())) {
      const page = positiveInteger11(child);
      if (page) return page;
    }
    const nested = nestedRequestPage(child, depth + 1);
    if (nested) return nested;
  }
  return null;
}
function extractAlibaba1688ObservedShopPage(input) {
  try {
    const url4 = new URL(input.requestUrl);
    for (const [key, value] of url4.searchParams) {
      if (SHOP_PAGE_KEYS.has(key.toLowerCase())) {
        const page = positiveInteger11(value);
        if (page) return page;
      }
      const nested = nestedRequestPage(value);
      if (nested) return nested;
    }
  } catch {
  }
  const postData = input.postData?.trim() ?? "";
  if (!postData) return null;
  const nestedPost = nestedRequestPage(postData);
  if (nestedPost) return nestedPost;
  for (const [key, value] of new URLSearchParams(postData)) {
    if (SHOP_PAGE_KEYS.has(key.toLowerCase())) {
      const page = positiveInteger11(value);
      if (page) return page;
    }
    const nested = nestedRequestPage(value);
    if (nested) return nested;
  }
  return null;
}
function decodeBody5(bodyText, base64Encoded) {
  const text13 = base64Encoded ? import_node_buffer5.Buffer.from(bodyText ?? "", "base64").toString("utf8") : bodyText ?? "";
  const trimmed = text13.trim();
  const jsonp = /^[^(]+\(([\s\S]*)\)\s*;?$/u.exec(trimmed);
  for (const candidate of [trimmed, jsonp?.[1]]) {
    if (!candidate) continue;
    try {
      return JSON.parse(candidate);
    } catch {
    }
  }
  return null;
}
function shopHost3(url4) {
  try {
    return new URL(url4).hostname.toLowerCase();
  } catch {
    return "";
  }
}
function observationKey5(context) {
  return context.tabId == null ? `url:${shopHost3(context.url)}` : `tab:${context.tabId}`;
}
function observationScope(data) {
  return JSON.stringify({
    pageType: data.pageType,
    keyword: data.keyword ?? "",
    activeCategory: data.activeCategory ?? ""
  });
}
function scopedObservationKey(context, data) {
  return `${observationKey5(context)}:${observationScope(data)}`;
}
function imageUrl(value) {
  const path = cleanString6(value, 16384);
  if (!path) return "";
  try {
    const normalized = path.startsWith("//") ? `https:${path}` : path;
    const url4 = new URL(normalized, "https://cbu01.alicdn.com/");
    return /^https?:$/u.test(url4.protocol) ? url4.toString() : "";
  } catch {
    return "";
  }
}
function priceText2(value) {
  const price = cleanString6(value, 200);
  if (!price) return "";
  return /^[￥¥]/u.test(price) ? price : `\xA5${price}`;
}
function tradeText(raw) {
  const offerModel = record17(raw.offerModel);
  const quantities = [
    raw.vagueSaleQuantity,
    raw.ninetySaleQuantity,
    offerModel?.saleQuantity,
    raw.saleQuantity,
    raw.soldQuantity,
    raw.soldCount,
    raw.tradeCount
  ].map((value) => cleanString6(value, 100)).filter(Boolean);
  const quantity = quantities.find((value) => !/^0(?:\.0+)?$/u.test(value)) || quantities[0] || "";
  if (!quantity) return "";
  return /(?:已售|成交|销量)/u.test(quantity) ? quantity : `\u5DF2\u552E${quantity}\u4EF6`;
}
function normalizeObservedProduct(value) {
  const raw = record17(value);
  if (!raw) return null;
  const offerId = cleanString6(raw.id, 128).match(/^\d+$/u)?.[0] ?? "";
  const offerImages = Array.isArray(raw.offerImages) ? raw.offerImages : [];
  const firstImage = record17(offerImages[0]);
  const mainImage = imageUrl(firstImage?.size310x310ImageURI);
  if (!offerId || !mainImage) return null;
  const title = cleanString6(
    raw.subject || raw.title || raw.offerTitle || raw.simpleSubject || raw.name,
    1e3
  );
  const price = priceText2(raw.offerPrice);
  const trade = tradeText(raw);
  return {
    offerId,
    ...title ? { title } : {},
    mainImage,
    ...price ? { priceText: price } : {},
    ...trade ? { tradeText: trade } : {}
  };
}
function extractAlibaba1688ObservedShopProducts(input) {
  const decoded = decodeBody5(input.bodyText, input.base64Encoded);
  if (!decoded || typeof decoded !== "object") return [];
  const queue = [decoded];
  const seen = /* @__PURE__ */ new Set();
  const products3 = /* @__PURE__ */ new Map();
  let visited = 0;
  let cursor = 0;
  while (cursor < queue.length && visited < MAX_VISITED_NODES) {
    const value = queue[cursor];
    cursor += 1;
    if (!value || typeof value !== "object" || seen.has(value)) continue;
    seen.add(value);
    visited += 1;
    const product = normalizeObservedProduct(value);
    if (product) {
      const previous = products3.get(product.offerId);
      products3.set(product.offerId, { ...previous, ...product });
    }
    const children = Array.isArray(value) ? value : Object.values(value);
    for (const child of children) {
      if (child && typeof child === "object") queue.push(child);
    }
  }
  return Array.from(products3.values()).slice(0, 2e3);
}
function comparableTitle(value) {
  return cleanString6(value, 1e3).replace(/[\s\p{P}\p{S}]+/gu, "").toLowerCase();
}
function mergeProduct(rendered, observed) {
  return {
    ...rendered,
    offerId: observed.offerId,
    detailUrl: `https://detail.1688.com/offer/${observed.offerId}.html`,
    mainImage: observed.mainImage || rendered.mainImage,
    priceText: rendered.priceText || observed.priceText,
    tradeText: rendered.tradeText || observed.tradeText
  };
}
function mergeAlibaba1688ObservedShopProducts(data, observed) {
  if (observed.length === 0) return data;
  const byId = new Map(observed.map((item) => [item.offerId, item]));
  const byTitle = new Map(observed.flatMap((item) => {
    const title = comparableTitle(item.title);
    return title ? [[title, item]] : [];
  }));
  const canUseResponseOrder = observed.length === data.visibleProducts.length;
  const visibleProducts = data.visibleProducts.map((item, index) => {
    const byOfferId = item.offerId ? byId.get(item.offerId) : void 0;
    const byExactTitle = byTitle.get(comparableTitle(item.title));
    const ordered = canUseResponseOrder ? observed[index] : void 0;
    const match = byOfferId || byExactTitle || ordered;
    return match ? mergeProduct(item, match) : item;
  });
  return { ...data, visibleProducts };
}
function rememberObservedProducts(context, data, products3, request) {
  const key = scopedObservationKey(context, data);
  const previous = observedShopProductsByTab.get(key);
  const currentHost = shopHost3(context.url);
  const sameHost = previous?.host === currentHost;
  const page = request ? extractAlibaba1688ObservedShopPage(request) : null;
  observedShopProductsByTab.delete(key);
  observedShopProductsByTab.set(key, {
    host: currentHost,
    products: products3,
    page: page ?? (sameHost ? previous.page : void 0),
    requestUrl: request?.requestUrl,
    postData: request?.postData
  });
  while (observedShopProductsByTab.size > CACHE_LIMIT5) {
    const oldest = observedShopProductsByTab.keys().next().value;
    if (oldest == null) break;
    observedShopProductsByTab.delete(oldest);
  }
}
function getAlibaba1688ObservedShopRequestTemplate(context, data) {
  const state = observedShopProductsByTab.get(scopedObservationKey(context, data));
  return state?.host === shopHost3(context.url) && state.requestUrl ? { requestUrl: state.requestUrl, postData: state.postData } : void 0;
}
function getAlibaba1688ObservedShopProducts(context, data) {
  const state = observedShopProductsByTab.get(scopedObservationKey(context, data));
  return state?.host === shopHost3(context.url) ? state.products : [];
}
function getAlibaba1688ObservedShopPages(context, data) {
  const state = observedShopProductsByTab.get(scopedObservationKey(context, data));
  return state?.host === shopHost3(context.url) && state.page ? [state.page] : [];
}
function mergeAlibaba1688ObservedShopPages(data, pages) {
  const collectedPages = Array.from(new Set([
    ...data.collectedPages ?? [],
    ...pages
  ].filter((page) => Number.isFinite(page) && page > 0).map(Math.floor))).sort((left, right) => left - right);
  return collectedPages.length ? { ...data, collectedPages } : data;
}
async function observeAlibaba1688Shop(context) {
  if (context.event.mode !== "network-response") return null;
  const observed = extractAlibaba1688ObservedShopProducts({
    bodyText: context.event.bodyText,
    base64Encoded: context.event.base64Encoded
  });
  if (observed.length === 0) return null;
  await context.sleep(80);
  let data = normalizeAlibaba1688ShopSummary(
    await context.eval(ALIBABA_1688_SHOP_PROBE_JS).catch(() => null),
    { url: context.url, title: context.title }
  );
  if (!data) return null;
  data = stabilizeAlibaba1688ShopProfile(context, data);
  if (!data) return null;
  rememberObservedProducts(context, data, observed, {
    requestUrl: context.event.request.url,
    postData: context.event.request.postData
  });
  const merged = mergeAlibaba1688ObservedShopPages(
    mergeAlibaba1688ObservedShopProducts(data, observed),
    getAlibaba1688ObservedShopPages(context, data)
  );
  return buildAlibaba1688ShopResult({ data: merged, url: context.url, title: context.title });
}

// packages/tx/1688/shop/api.ts
var SHOP_API_TIMEOUT_MS = 45e3;
var SHOP_REQUEST_DELAY_MIN_MS = 5e3;
var SHOP_REQUEST_DELAY_MAX_MS = 1e4;
var ALIBABA_1688_SHOP_DEFAULT_EXPORT_PAGES = 4;
function record18(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function text11(value, max = 4096) {
  return value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
}
function positiveInt2(value, fallback) {
  const number4 = Math.floor(Number(value));
  return Number.isFinite(number4) && number4 > 0 ? number4 : fallback;
}
function observedShopPageCount(input) {
  const currentPage = positiveInt2(input.currentPage, 1);
  const collectedPage = Math.max(
    1,
    ...(input.collectedPages ?? []).map((page) => positiveInt2(page, 1))
  );
  const observedPages = Math.max(currentPage, collectedPage);
  const totalPages = positiveInt2(input.totalPages, observedPages);
  return Math.max(1, Math.min(observedPages, totalPages));
}
function alibaba1688ShopVisiblePageCount(input) {
  return observedShopPageCount(input);
}
function alibaba1688ShopExportPageCount(input) {
  const visiblePages = observedShopPageCount(input);
  const requestedPages = Math.max(ALIBABA_1688_SHOP_DEFAULT_EXPORT_PAGES, visiblePages);
  const totalPages = positiveInt2(input.totalPages, requestedPages);
  return Math.max(1, Math.min(requestedPages, totalPages));
}
function alibaba1688ShopRequestDelayMs(random = Math.random) {
  const unit = Number(random());
  const normalized = Number.isFinite(unit) ? Math.max(0, unit) : 0;
  return Math.min(
    SHOP_REQUEST_DELAY_MAX_MS,
    SHOP_REQUEST_DELAY_MIN_MS + Math.floor(normalized * (SHOP_REQUEST_DELAY_MAX_MS - SHOP_REQUEST_DELAY_MIN_MS + 1))
  );
}
function buildAlibaba1688ShopApiRequestSource(input) {
  const safeInput = {
    page: positiveInt2(input.page, 1),
    delayMs: Math.min(
      SHOP_REQUEST_DELAY_MAX_MS,
      Math.max(SHOP_REQUEST_DELAY_MIN_MS, Math.floor(Number(input.delayMs)) || SHOP_REQUEST_DELAY_MIN_MS)
    ),
    expectedHost: text11(input.expectedHost, 500).toLowerCase(),
    requestUrl: text11(input.requestUrl, 32768),
    postData: text11(input.postData, 65536)
  };
  return String.raw`(async () => {
    const input = ${JSON.stringify(safeInput)};
    const fail = (code, message) => {
      const error = new Error(message);
      error.code = code;
      throw error;
    };
    const clean = (value) => value == null ? '' : String(value).trim();
    ${buildAlibaba1688SecurityGuardSource()}
    const pageKeys = new Set(['page', 'pageno', 'pagenum', 'pagenumber', 'pageindex', 'currentpage', 'beginpage']);
    const patchPage = (value, depth = 0) => {
      if (!value || typeof value !== 'object' || depth > 8) return 0;
      let changed = 0;
      const entries = Array.isArray(value)
        ? value.map((item, index) => [String(index), item])
        : Object.entries(value);
      for (const [key, child] of entries) {
        if (!Array.isArray(value) && pageKeys.has(key.toLowerCase())) {
          value[key] = input.page;
          changed += 1;
          continue;
        }
        if (child && typeof child === 'object') {
          changed += patchPage(child, depth + 1);
          continue;
        }
        if (typeof child !== 'string' || !/^[\[{]/.test(child.trim())) continue;
        try {
          const parsed = JSON.parse(child);
          const nestedChanges = patchPage(parsed, depth + 1);
          if (nestedChanges > 0) {
            value[key] = JSON.stringify(parsed);
            changed += nestedChanges;
          }
        } catch (_) {
          // Not a nested JSON request field.
        }
      }
      return changed;
    };
    const candidates = performance.getEntriesByType('resource')
      .map((entry) => clean(entry && entry.name))
      .concat([input.requestUrl])
      .filter((name) => (
        name.includes('mtop.relationrecommend.wirelessrecommend.recommend')
        || name.includes('mtop.alibaba.alisite.cbu.server.moduleasyncservice')
      ));
    const templates = candidates
      .map((name) => {
        try {
          const url = new URL(name);
          const rawData = url.searchParams.get('data')
            || (name === input.requestUrl && input.postData
              ? new URLSearchParams(input.postData).get('data')
              : '');
          if (!rawData) return null;
          const data = JSON.parse(rawData);
          const cloned = JSON.parse(JSON.stringify(data));
          return patchPage(cloned) > 0 ? { url, data: cloned } : null;
        } catch (_) {
          return null;
        }
      })
      .filter(Boolean);
    const template = templates[templates.length - 1];
    if (!template) fail('ALIBABA_1688_SHOP_RUNTIME_MISSING', '没有找到 1688 店铺页面原生商品请求');
    const runtime = window.lib && window.lib.mtop;
    const request = runtime && runtime.request;
    if (typeof request !== 'function') {
      fail('ALIBABA_1688_SHOP_RUNTIME_MISSING', '没有找到 1688 页面内置 MTop 运行时');
    }
    if (input.expectedHost && location.hostname.toLowerCase() !== input.expectedHost) {
      fail('ALIBABA_1688_SHOP_SCOPE_CHANGED', '采集过程中店铺页面发生变化');
    }
    if (alibaba1688SecurityBlocked()) fail('ALIBABA_1688_SECURITY_VERIFICATION_REQUIRED', '1688 要求安全验证，请在当前页面处理后重试');
    await new Promise((resolve) => setTimeout(resolve, input.delayMs));
    if (input.expectedHost && location.hostname.toLowerCase() !== input.expectedHost) {
      fail('ALIBABA_1688_SHOP_SCOPE_CHANGED', '采集过程中店铺页面发生变化');
    }
    if (alibaba1688SecurityBlocked()) fail('ALIBABA_1688_SECURITY_VERIFICATION_REQUIRED', '1688 要求安全验证，请在当前页面处理后重试');
    const api = template.url.searchParams.get('api');
    if (!api) fail('ALIBABA_1688_SHOP_RUNTIME_MISSING', '1688 原生商品请求缺少 API 名称');
    const response = await request.call(runtime, {
      api,
      v: template.url.searchParams.get('v') || '1.0',
      data: template.data,
      type: 'get',
      dataType: 'jsonp',
      timeout: 20_000
    });
    if (alibaba1688SecurityBlocked()) fail('ALIBABA_1688_SECURITY_VERIFICATION_REQUIRED', '1688 要求安全验证，请在当前页面处理后重试');
    return { page: input.page, delayMs: input.delayMs, response };
  })()`;
}
function apiFailureReason2(value) {
  const raw = record18(value);
  const response = record18(raw?.response);
  const ret = Array.isArray(response?.ret) ? response.ret.map((item) => text11(item, 300)).filter(Boolean).join("\uFF1B") : text11(response?.ret, 300);
  return ret && !/^SUCCESS(?:::|$)/iu.test(ret) ? `\uFF1A${ret}` : "";
}
function normalizeAlibaba1688ShopApiPage(value) {
  const raw = record18(value);
  const page = positiveInt2(raw?.page, 0);
  const delayMs = Math.max(0, Math.floor(Number(raw?.delayMs)) || 0);
  if (!page) throw new Error("1688 \u5E97\u94FA\u5546\u54C1\u63A5\u53E3\u54CD\u5E94\u7F3A\u5C11\u9875\u7801");
  const observed = extractAlibaba1688ObservedShopProducts({
    bodyText: JSON.stringify(raw?.response ?? null)
  });
  const products3 = observed.flatMap((item) => {
    const title = text11(item.title, 1e3);
    if (!item.offerId || !title) return [];
    return [{
      offerId: item.offerId,
      title,
      detailUrl: `https://detail.1688.com/offer/${item.offerId}.html`,
      mainImage: item.mainImage,
      priceText: item.priceText,
      tradeText: item.tradeText
    }];
  });
  if (products3.length === 0) {
    throw new Error(`1688 \u5E97\u94FA\u5546\u54C1\u63A5\u53E3\u7B2C ${page} \u9875\u6CA1\u6709\u53D6\u5F97\u53EF\u5BFC\u51FA\u7684\u5546\u54C1${apiFailureReason2(value)}`);
  }
  return { page, delayMs, products: products3 };
}
function dedupeProducts(products3) {
  return Array.from(new Map(products3.map((item) => [item.offerId, item])).values());
}
async function defaultEvaluate4(source) {
  return (0, import_plugins19.evalPage)(source, { timeoutMs: SHOP_API_TIMEOUT_MS });
}
async function collectAlibaba1688ShopApiPages(options) {
  const totalPages = positiveInt2(options.totalPages, 1);
  const evaluate = options.evaluate ?? defaultEvaluate4;
  const pages = [];
  let products3 = [];
  for (let page = 1; page <= totalPages; page += 1) {
    const delayMs = alibaba1688ShopRequestDelayMs(options.random);
    options.onProgress?.({
      stage: "requesting",
      page,
      totalPages,
      itemCount: products3.length,
      delayMs
    });
    const result = normalizeAlibaba1688ShopApiPage(await evaluate(
      buildAlibaba1688ShopApiRequestSource({
        page,
        delayMs,
        expectedHost: options.expectedHost,
        requestUrl: options.requestTemplate?.requestUrl,
        postData: options.requestTemplate?.postData
      })
    ));
    if (result.page !== page) {
      throw new Error(`1688 \u5E97\u94FA\u5546\u54C1\u63A5\u53E3\u9875\u7801\u4E0D\u4E00\u81F4\uFF1A\u671F\u671B\u7B2C ${page} \u9875\uFF0C\u8FD4\u56DE\u7B2C ${result.page} \u9875`);
    }
    pages.push(result);
    products3 = dedupeProducts([...products3, ...result.products]);
    options.onProgress?.({
      stage: "completed",
      page,
      totalPages,
      itemCount: products3.length,
      delayMs
    });
  }
  return {
    requestedPages: totalPages,
    requestCount: pages.length,
    pages,
    products: products3
  };
}

// packages/tx/1688/shop/action-handler.ts
var ALIBABA_1688_IMAGE_REFERER = "https://www.1688.com/";
function record19(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function text12(value, max = 4096) {
  return value == null ? "" : String(value).replace(/\s+/gu, " ").trim().slice(0, max);
}
function safeSegment6(value, fallback) {
  const cleaned = value.trim().replace(/[\\/:*?"<>|]/gu, "").replace(/[\s.]+$/gu, "").replace(/^[\s.]+/gu, "").slice(0, 120);
  return cleaned || fallback;
}
function dateStamp6(date = /* @__PURE__ */ new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}
function shopPath(data, suffix) {
  const parts = ["1688", "\u5E97\u94FA", safeSegment6(data.shopName, data.companyId || "\u5E97\u94FA"), dateStamp6()];
  if (suffix) parts.push(suffix);
  return parts.join("/");
}
function scoreValue(data, name) {
  return data.scores.find((item) => item.name === name)?.value ?? "";
}
function displayedProductTotal(data) {
  const value = text12(data.totalProductsText, 100).replace(/,/gu, "");
  const match = value.match(/(\d+(?:\.\d+)?)\s*(万)?/u);
  if (!match) return null;
  const count = Number(match[1]) * (match[2] ? 1e4 : 1);
  return Number.isFinite(count) && count >= 0 ? Math.floor(count) : null;
}
function host2(value) {
  try {
    return new URL(value).hostname.toLowerCase();
  } catch {
    return "";
  }
}
function buildAlibaba1688ShopProfileText(data) {
  const lines = [
    `\u5E97\u94FA\u540D\u79F0\uFF1A${data.shopName}`,
    "\u5E73\u53F0\uFF1A1688",
    `\u4F01\u4E1AID\uFF1A${data.companyId || ""}`,
    `\u5356\u5BB6\u767B\u5F55\u540D\uFF1A${data.sellerLoginId || ""}`,
    `\u7C89\u4E1D\u6570\uFF1A${data.fansText || ""}`,
    `\u5165\u9A7B\u5E74\u9650\uFF1A${data.tenureText || ""}`,
    `\u670D\u52A1\u5206\uFF1A${scoreValue(data, "\u7EFC\u5408\u670D\u52A1") || data.serviceScore || ""}`,
    `\u552E\u540E\u4F53\u9A8C\uFF1A${scoreValue(data, "\u552E\u540E\u4F53\u9A8C")}`,
    `\u5546\u54C1\u4F53\u9A8C\uFF1A${scoreValue(data, "\u5546\u54C1\u4F53\u9A8C")}`,
    `\u7269\u6D41\u4F53\u9A8C\uFF1A${scoreValue(data, "\u7269\u6D41\u4F53\u9A8C")}`,
    `\u54A8\u8BE2\u4F53\u9A8C\uFF1A${scoreValue(data, "\u54A8\u8BE2\u4F53\u9A8C")}`,
    `\u4E3B\u8425\u7C7B\u76EE\uFF1A${data.mainCategory || ""}`,
    `\u56DE\u5934\u7387\uFF1A${data.repeatPurchaseRate || ""}`,
    `\u5C65\u7EA6\u7387\uFF1A${data.fulfillmentRate || ""}`,
    `\u6240\u5728\u5730\u533A\uFF1A${data.region || ""}`,
    `\u6210\u7ACB\u65F6\u95F4\uFF1A${data.establishedAt || ""}`,
    `\u5730\u5740\uFF1A${(data.address || "").replace(/^(?:地址[：:]?\s*)+/gu, "")}`,
    `\u5E97\u94FA\u9875\u9762\uFF1A${data.shopUrl}`,
    `\u5E97\u94FA\u5206\u7C7B\uFF1A${data.categories.map((item) => item.productCount == null ? item.name : `${item.name}\uFF08${item.productCount}\u4EF6\uFF09`).join("\u3001")}`
  ];
  return `${lines.join("\n")}
`;
}
function outputFiles4(result) {
  return result.saved.map((file) => file.path);
}
function fileIds4(result) {
  return result.saved.map((file) => file.fileId).filter((id) => Boolean(id));
}
function payloadSummary3(context) {
  const payload = record19(context.payload);
  return normalizeAlibaba1688ShopSummary(payload, {
    url: context.url,
    title: text12(payload?.shopName, 500)
  });
}
async function liveSummary3(context) {
  const payload = payloadSummary3(context);
  const page = await (0, import_plugins20.evalPage)(ALIBABA_1688_SHOP_PROBE_JS, { timeoutMs: 15e3 }).catch(() => null);
  const live = normalizeAlibaba1688ShopSummary(page, {
    url: context.url,
    title: payload?.shopName
  });
  const data = live && payload ? mergeAlibaba1688ShopProfile(payload, live) : live ?? payload;
  return data ? mergeAlibaba1688ObservedShopPages(
    mergeAlibaba1688ObservedShopProducts(data, getAlibaba1688ObservedShopProducts(context, data)),
    [
      ...payload?.collectedPages ?? [],
      ...getAlibaba1688ObservedShopPages(context, data)
    ]
  ) : null;
}
async function exportProfile2(context, runId) {
  const payload = payloadSummary3(context);
  if (!payload) return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11 1688 \u5E97\u94FA\u4FE1\u606F" };
  (0, import_plugins20.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u751F\u6210\u5E97\u94FA\u4FE1\u606F...", progress: 72 });
  await (0, import_plugins20.evalPage)(ALIBABA_1688_SHOP_PROFILE_CARD_REVEAL_JS, { timeoutMs: 5e3 }).catch(() => null);
  const data = await (async () => {
    try {
      return await liveSummary3(context) ?? payload;
    } finally {
      await (0, import_plugins20.evalPage)(ALIBABA_1688_SHOP_PROFILE_CARD_HIDE_JS, { timeoutMs: 5e3 }).catch(() => null);
    }
  })();
  const saved = await (0, import_plugins20.saveText)({
    path: shopPath(data),
    fileName: `${safeSegment6(data.shopName, "1688\u5E97\u94FA")}_\u5E97\u94FA\u4FE1\u606F.txt`,
    text: buildAlibaba1688ShopProfileText(data),
    resourceCacheMetadata: {
      kind: "1688-shop-profile",
      shopName: data.shopName,
      companyId: data.companyId ?? null
    }
  });
  if (!saved.ok || !saved.saved.length) {
    return { status: "error", runId, errorCode: "SAVE_FAILED", message: saved.message || "\u5E97\u94FA\u4FE1\u606F\u4FDD\u5B58\u5931\u8D25" };
  }
  return {
    status: "done",
    runId,
    progress: 0,
    count: 1,
    outputFiles: outputFiles4(saved),
    fileIds: fileIds4(saved),
    dataDir: saved.dataDir,
    message: "\u5DF2\u5BFC\u51FA\u5E97\u94FA\u4FE1\u606F"
  };
}
async function exportProducts2(context, runId) {
  const initial = payloadSummary3(context);
  const initialScope = initial?.keyword ? `\u5E97\u5185\u641C\u7D22\u201C${initial.keyword}\u201D` : initial?.activeCategory ? `\u5206\u7C7B\u201C${initial.activeCategory}\u201D` : "\u5168\u5E97";
  (0, import_plugins20.updateActionStatus)({
    phase: "running",
    message: `\u6B63\u5728\u51C6\u5907\u5BFC\u51FA${initialScope}\u5546\u54C1`,
    progress: 5
  });
  const data = await liveSummary3(context);
  if (!data) return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u65E0\u6CD5\u8BFB\u53D6\u5F53\u524D 1688 \u5E97\u94FA\u9875\u9762" };
  if (data.pageType !== "products") {
    return {
      status: "error",
      runId,
      errorCode: "SHOP_PRODUCTS_PAGE_REQUIRED",
      message: "\u8BF7\u8FDB\u5165\u5546\u54C1\u9875\u9762"
    };
  }
  if (!data.visibleProducts.length) {
    return {
      status: "error",
      runId,
      errorCode: "ALIBABA_1688_SHOP_PRODUCTS_UNAVAILABLE",
      message: "\u5F53\u524D\u9875\u9762\u672A\u89E3\u6790\u5230\u53EF\u5BFC\u51FA\u7684\u5546\u54C1\uFF0C\u8BF7\u7B49\u5F85\u5546\u54C1\u5217\u8868\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5"
    };
  }
  let products3 = data.visibleProducts;
  let requestedPages = 1;
  let requestCount = 0;
  const targetPages = alibaba1688ShopExportPageCount(data);
  const needsNativeProductHydration = data.visibleProducts.some((item) => !item.offerId || !item.mainImage || !item.tradeText);
  if (targetPages > 1 || needsNativeProductHydration) {
    try {
      const collection = await collectAlibaba1688ShopApiPages({
        totalPages: targetPages,
        expectedHost: host2(data.shopUrl),
        requestTemplate: getAlibaba1688ObservedShopRequestTemplate(context, data),
        onProgress: ({ stage, page, totalPages, itemCount }) => {
          (0, import_plugins20.updateActionStatus)({
            phase: "running",
            progress: 10 + (page - (stage === "requesting" ? 1 : 0)) / totalPages * 72,
            message: `\u6B63\u5728\u8BFB\u53D6\u7B2C ${page}/${totalPages} \u9875\uFF0C\u5DF2\u83B7\u53D6 ${itemCount} \u4E2A\u5546\u54C1`
          });
        }
      });
      products3 = collection.products;
      requestedPages = collection.requestedPages;
      requestCount = collection.requestCount;
    } catch (error) {
      return {
        status: "error",
        runId,
        errorCode: "ALIBABA_1688_SHOP_MULTI_PAGE_FAILED",
        message: error instanceof Error ? error.message : "1688 \u5E97\u94FA\u591A\u9875\u5546\u54C1\u91C7\u96C6\u5931\u8D25"
      };
    }
  }
  const displayedTotal = displayedProductTotal(data);
  const completeScope = requestedPages > 1 ? requestedPages === data.totalPages && displayedTotal != null && displayedTotal === products3.length : displayedTotal != null && displayedTotal === products3.length;
  const logicalScope = data.keyword ? "search" : data.activeCategory ? "category" : "all";
  const exportScope = completeScope ? logicalScope === "search" ? "search-products" : logicalScope === "category" ? "category-products" : "all-products" : requestedPages > 1 ? `${logicalScope}-partial-products` : "current-page";
  const scopeFileLabel = logicalScope === "category" ? safeSegment6(data.activeCategory || "\u5F53\u524D\u5206\u7C7B", "\u5F53\u524D\u5206\u7C7B") : logicalScope === "search" ? safeSegment6(data.keyword || "\u5E97\u5185\u641C\u7D22", "\u5E97\u5185\u641C\u7D22") : "\u5168\u5E97";
  const rows = products3.map((item) => ({
    image: "",
    title: item.title,
    offerId: item.offerId,
    detailUrl: `https://detail.1688.com/offer/${item.offerId}.html`,
    priceText: item.priceText || "",
    tradeText: item.tradeText || "",
    shopName: data.shopName
  }));
  const saved = await (0, import_plugins20.saveXLSX)({
    path: shopPath(data),
    workbooks: [{
      fileName: `${safeSegment6(data.shopName, "1688\u5E97\u94FA")}_${scopeFileLabel}_\u5546\u54C1\u4FE1\u606F.xlsx`,
      sheets: [{
        name: "\u5546\u54C1\u4FE1\u606F",
        freezeHeader: true,
        showGridLines: true,
        columns: [
          { key: "image", header: "\u4E3B\u56FE", width: 15 },
          { key: "title", header: "\u5546\u54C1\u6807\u9898", width: 50 },
          { key: "offerId", header: "\u5546\u54C1ID", format: "text", width: 22 },
          { key: "detailUrl", header: "\u5546\u54C1\u94FE\u63A5", format: "text", width: 46 },
          { key: "priceText", header: "\u4EF7\u683C", format: "text", width: 18 },
          { key: "tradeText", header: "\u6210\u4EA4\u4FE1\u606F", format: "text", width: 18 },
          { key: "shopName", header: "\u6240\u5C5E\u4F9B\u5E94\u5546", width: 28 }
        ],
        rows,
        rowHeights: Object.fromEntries(rows.map((_row, index) => [index + 2, 76])),
        images: products3.flatMap((item, index) => item.mainImage ? [{
          url: item.mainImage,
          referer: ALIBABA_1688_IMAGE_REFERER,
          col: 0,
          row: index + 1,
          width: 96,
          height: 96
        }] : [])
      }]
    }],
    resourceCacheMetadata: {
      kind: "1688-shop-products",
      shopName: data.shopName,
      companyId: data.companyId ?? null,
      page: data.currentPage,
      pages: requestedPages,
      requestCount,
      count: products3.length,
      scope: exportScope
    }
  });
  if (!saved.ok || !saved.saved.length) {
    return { status: "error", runId, errorCode: "SAVE_FAILED", message: saved.message || "\u5E97\u94FA\u5546\u54C1 Excel \u4FDD\u5B58\u5931\u8D25" };
  }
  return {
    status: "done",
    runId,
    progress: 0,
    count: products3.length,
    outputFiles: outputFiles4(saved),
    fileIds: fileIds4(saved),
    dataDir: saved.dataDir,
    message: `${exportScope === "all-products" ? `\u9875\u9762\u5546\u54C1\u603B\u6570\u4E0E\u5DF2\u8BFB\u53D6\u7ED3\u679C\u4E00\u81F4\uFF0C\u5DF2\u5BFC\u51FA\u5168\u5E97 ${products3.length} \u4E2A\u5546\u54C1` : logicalScope === "category" ? `\u5DF2\u5BFC\u51FA\u5206\u7C7B\u201C${data.activeCategory}\u201D${completeScope ? "\u5168\u90E8" : "\u524D"} ${requestedPages} \u9875 ${products3.length} \u4E2A\u5546\u54C1` : logicalScope === "search" ? `\u5DF2\u5BFC\u51FA\u5E97\u5185\u641C\u7D22\u201C${data.keyword}\u201D${completeScope ? "\u5168\u90E8" : "\u524D"} ${requestedPages} \u9875 ${products3.length} \u4E2A\u5546\u54C1` : requestedPages > 1 ? `\u5DF2\u5BFC\u51FA${completeScope ? "\u5168\u90E8" : "\u524D"} ${requestedPages} \u9875 ${products3.length} \u4E2A\u5546\u54C1` : `\u5DF2\u5BFC\u51FA\u5F53\u524D\u9875\u9762 ${products3.length} \u4E2A\u5546\u54C1`}${saved.message?.includes("\u56FE\u7247\u8BFB\u53D6\u5931\u8D25") ? `\uFF1B${saved.message.split("\uFF1B").at(-1)}` : ""}`,
    context: { scope: exportScope, shopName: data.shopName, pages: requestedPages, requestCount }
  };
}
async function downloadHomepageAssets(context, runId) {
  (0, import_plugins20.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u8BFB\u53D6\u5E97\u94FA\u9996\u9875\u7D20\u6750...", progress: 28 });
  const data = await liveSummary3(context);
  if (!data) return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u65E0\u6CD5\u8BFB\u53D6\u5F53\u524D 1688 \u5E97\u94FA\u9875\u9762" };
  if (data.pageType !== "home") {
    return { status: "error", runId, errorCode: "SHOP_HOME_REQUIRED", message: "\u8BF7\u5207\u6362\u5230\u201C\u5E97\u94FA\u63A8\u8350\u201D\u6216\u5E97\u94FA\u9996\u9875\u540E\u518D\u4E0B\u8F7D\u9996\u9875\u7D20\u6750" };
  }
  if (!data.homepageImages.length && !data.homepageVideos.length) {
    return { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: "\u5F53\u524D\u9875\u9762\u6CA1\u6709\u89E3\u6790\u5230\u53EF\u4E0B\u8F7D\u7684\u5E97\u94FA\u7D20\u6750" };
  }
  const imageResult = data.homepageImages.length ? await (0, import_plugins20.saveImages)({
    mode: "files",
    path: shopPath(data, "\u9996\u9875\u7D20\u6750/images"),
    items: data.homepageImages.map((url4, index) => ({
      url: url4,
      fileName: `homepage_${String(index + 1).padStart(3, "0")}`,
      title: `\u5E97\u94FA\u9996\u9875\u56FE\u7247 ${index + 1}`,
      referer: data.shopUrl
    })),
    resourceCacheMetadata: {
      kind: "1688-shop-homepage-images",
      shopName: data.shopName,
      companyId: data.companyId ?? null,
      count: data.homepageImages.length
    }
  }) : null;
  const videoResult = data.homepageVideos.length ? await (0, import_plugins20.saveVideos)({
    id: context.resourceId,
    path: shopPath(data, "\u9996\u9875\u7D20\u6750/videos"),
    items: data.homepageVideos.map((item, index) => ({
      ...item,
      title: item.title || `\u5E97\u94FA\u9996\u9875\u89C6\u9891 ${index + 1}`,
      filename: `homepage_video_${String(index + 1).padStart(2, "0")}.mp4`
    }))
  }) : null;
  const imageFiles = imageResult?.ok ? outputFiles4(imageResult) : [];
  const videoFiles = videoResult ? outputFiles4(videoResult) : [];
  const queuedVideos = videoResult?.queued === true ? data.homepageVideos.length : 0;
  if (!imageFiles.length && !videoFiles.length && !queuedVideos) {
    return { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: imageResult?.message || videoResult?.message || "\u5E97\u94FA\u9996\u9875\u7D20\u6750\u4E0B\u8F7D\u5931\u8D25" };
  }
  const savedImagesByUrl = new Map(
    (imageResult?.saved ?? []).map((file) => [file.url ?? "", file.path])
  );
  const failedImageUrls = new Set((imageResult?.failed ?? []).map((file) => file.url ?? ""));
  const ownerId = data.companyId || data.sellerLoginId || "";
  const manifestRows = [
    ...data.homepageImages.map((url4, index) => {
      const filePath = savedImagesByUrl.get(url4) ?? "";
      return {
        mediaUrl: url4,
        ownerType: "shop-homepage-image",
        ownerId,
        title: `\u5E97\u94FA\u9996\u9875\u56FE\u7247 ${index + 1}`,
        filePath,
        status: filePath ? "done" : "failed",
        reason: failedImageUrls.has(url4) ? "download failed" : ""
      };
    }),
    ...data.homepageVideos.map((item, index) => ({
      mediaUrl: item.url,
      ownerType: "shop-homepage-video",
      ownerId,
      title: item.title || `\u5E97\u94FA\u9996\u9875\u89C6\u9891 ${index + 1}`,
      filePath: videoFiles[index] ?? "",
      status: videoFiles[index] ? "done" : videoResult?.queued ? "queued" : "failed",
      reason: videoResult?.queued ? "" : videoResult?.message || ""
    }))
  ];
  const manifestResult = await (0, import_plugins20.saveCSV)({
    path: shopPath(data, "\u9996\u9875\u7D20\u6750"),
    tables: [{
      fileName: "media_manifest.csv",
      columns: [
        { key: "mediaUrl", header: "\u7D20\u6750\u94FE\u63A5", format: "text" },
        { key: "ownerType", header: "\u7D20\u6750\u7C7B\u578B", format: "text" },
        { key: "ownerId", header: "\u4F01\u4E1AID", format: "text" },
        { key: "title", header: "\u6807\u9898", format: "text" },
        { key: "filePath", header: "\u672C\u5730\u6587\u4EF6", format: "text" },
        { key: "status", header: "\u72B6\u6001", format: "text" },
        { key: "reason", header: "\u5931\u8D25\u539F\u56E0", format: "text" }
      ],
      rows: manifestRows
    }],
    resourceCacheMetadata: {
      kind: "1688-shop-homepage-assets:manifest",
      shopName: data.shopName,
      companyId: data.companyId ?? null,
      count: manifestRows.length
    }
  });
  const manifestFiles = manifestResult.ok ? outputFiles4(manifestResult) : [];
  return {
    status: "done",
    runId,
    progress: 0,
    count: imageFiles.length + (videoFiles.length || queuedVideos),
    outputFiles: [...imageFiles, ...videoFiles, ...manifestFiles],
    fileIds: [
      ...imageResult ? fileIds4(imageResult) : [],
      ...manifestResult.ok ? fileIds4(manifestResult) : []
    ],
    dataDir: imageResult?.dataDir || videoResult?.dataDir || manifestResult.dataDir,
    message: "\u5DF2\u4E0B\u8F7D\u5E97\u94FA\u9996\u9875\u7D20\u6750"
  };
}
var runAlibaba1688ShopAction = async (context) => {
  const runId = `1688-shop:${context.capability}:${Date.now()}`;
  try {
    if (context.capability === ALIBABA_1688_SHOP_EXPORT_PROFILE_CAPABILITY) {
      return exportProfile2(context, runId);
    }
    if (context.capability === ALIBABA_1688_SHOP_EXPORT_PRODUCTS_CAPABILITY) {
      return exportProducts2(context, runId);
    }
    if (context.capability === ALIBABA_1688_SHOP_EXPORT_CATEGORY_LAYOUT_CAPABILITY) {
      return {
        status: "error",
        runId,
        errorCode: "ACTION_NOT_IMPLEMENTED",
        message: "\u5F53\u524D\u9875\u53EA\u80FD\u8BFB\u53D6\u5E97\u94FA\u81EA\u5B9A\u4E49\u5206\u7C7B\u53CA\u5546\u54C1\u6570\uFF0C\u4E0D\u5305\u542B\u6DD8\u5B9D\u54C1\u7C7B\u5E03\u5C40\u7684\u6392\u540D\u3001GMV\u3001\u5E02\u573A\u4EFD\u989D\u3001\u8BBF\u5BA2\u6216\u8F6C\u5316\u7387\uFF1B\u5165\u53E3\u6682\u4E0D\u751F\u6210\u66FF\u4EE3\u6570\u636E"
      };
    }
    if (context.capability === ALIBABA_1688_SHOP_DOWNLOAD_HOMEPAGE_ASSETS_CAPABILITY) {
      return downloadHomepageAssets(context, runId);
    }
    return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u7684 1688 \u5E97\u94FA\u52A8\u4F5C" };
  } catch (error) {
    return {
      status: "error",
      runId,
      errorCode: "ALIBABA_1688_SHOP_ACTION_FAILED",
      message: error instanceof Error ? error.message : "1688 \u5E97\u94FA\u52A8\u4F5C\u6267\u884C\u5931\u8D25"
    };
  }
};

// packages/tx/1688/shop/index.ts
var alibaba1688ShopPage = {
  id: "builtin:1688-shop",
  match: matchAlibaba1688Shop,
  actions: {
    [ALIBABA_1688_SHOP_EXPORT_PROFILE_CAPABILITY]: runAlibaba1688ShopAction,
    [ALIBABA_1688_SHOP_EXPORT_PRODUCTS_CAPABILITY]: runAlibaba1688ShopAction,
    [ALIBABA_1688_SHOP_EXPORT_CATEGORY_LAYOUT_CAPABILITY]: runAlibaba1688ShopAction,
    [ALIBABA_1688_SHOP_DOWNLOAD_HOMEPAGE_ASSETS_CAPABILITY]: runAlibaba1688ShopAction
  },
  observations: () => alibaba1688ShopObservations,
  observe: observeAlibaba1688Shop,
  async extract(context) {
    let data = normalizeAlibaba1688ShopSummary(
      await context.eval(ALIBABA_1688_SHOP_PROBE_JS).catch(() => null),
      { url: context.url, title: context.title }
    );
    if (!data) {
      await context.sleep(500);
      const stillCurrent = await context.eval("location.href").catch(() => "");
      if (stillCurrent !== context.url) return null;
      data = normalizeAlibaba1688ShopSummary(
        await context.eval(ALIBABA_1688_SHOP_PROBE_JS).catch(() => null),
        { url: context.url, title: context.title }
      );
    }
    if (!data) data = getStableAlibaba1688ShopSummary(context);
    else data = stabilizeAlibaba1688ShopProfile(context, data);
    if (data) {
      data = mergeAlibaba1688ObservedShopPages(
        mergeAlibaba1688ObservedShopProducts(
          data,
          getAlibaba1688ObservedShopProducts(context, data)
        ),
        getAlibaba1688ObservedShopPages(context, data)
      );
    }
    return data ? buildAlibaba1688ShopResult({ data, url: context.url, title: context.title }) : null;
  }
};

// packages/tx/1688/index.ts
var alibaba1688PlatformPackage = {
  manifest: alibaba1688PlatformManifest,
  pages: [
    alibaba1688DetailPage,
    alibaba1688FactoryDetailPage,
    alibaba1688FactoryProductsPage,
    alibaba1688SearchPage,
    alibaba1688CompanySearchPage,
    alibaba1688FactorySearchPage,
    alibaba1688ShopPage
  ],
  canOpenSidePanel({ url: url4 }) {
    const context = { url: url4, tabId: null };
    return { openable: this.pages.some((page) => page.match(context)) };
  },
  resolveSidePanelNavigation({ previousUrl, url: url4 }) {
    return resolveAlibaba1688SidePanelNavigation(previousUrl, url4);
  }
};
var __default = alibaba1688PlatformPackage;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  alibaba1688CompanySearchPage,
  alibaba1688DetailPage,
  alibaba1688FactoryDetailPage,
  alibaba1688FactoryProductsPage,
  alibaba1688FactorySearchPage,
  alibaba1688PlatformPackage,
  alibaba1688SearchPage,
  alibaba1688ShopPage
});
