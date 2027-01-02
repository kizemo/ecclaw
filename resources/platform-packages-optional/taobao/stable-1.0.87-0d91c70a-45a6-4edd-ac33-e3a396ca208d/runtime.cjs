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

// packages/tx/taobao/index.ts
var taobao_exports = {};
__export(taobao_exports, {
  taobaoDetailPage: () => taobaoDetailPage,
  taobaoPlatformPackage: () => taobaoPlatformPackage,
  taobaoSearchPage: () => taobaoSearchPage2,
  taobaoShopPage: () => taobaoShopPage2
});
module.exports = __toCommonJS(taobao_exports);

// packages/tx/taobao/data-queries/goods-feedback.ts
var import_plugins = require("@dabi/plugins");
function downloadUrl(value) {
  if (typeof value !== "string") return null;
  if (!value.trim()) return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? value : null;
  } catch {
    return null;
  }
}
async function queryTaobaoGoodsFeedback(input) {
  input.signal?.throwIfAborted();
  if (!/^\d{1,32}$/.test(input.goodsId)) return null;
  try {
    const result = await (0, import_plugins.requestAPI)({
      url: "/datacollect/goods/feedback",
      method: "GET",
      params: { channel: "tb", goods_id: input.goodsId },
      signal: input.signal
    });
    input.signal?.throwIfAborted();
    const data = result.body;
    const reviewUrl = downloadUrl(data?.pj_url);
    const qaUrl = downloadUrl(data?.wdj_url);
    if (!result.ok || !data || data.channel !== "tb" || data.goods_id !== input.goodsId || !["pjnum", "wdjnum"].every((key) => typeof data[key] === "number" && Number.isSafeInteger(data[key]) && data[key] >= 0) || reviewUrl === null || qaUrl === null || data.update_time !== null && typeof data.update_time !== "string") {
      console.warn("[taobao-social-download] query unavailable", { itemId: input.goodsId, status: result.status });
      return null;
    }
    return { review: { url: reviewUrl, count: data.pjnum }, qa: { url: qaUrl, count: data.wdjnum }, updatedAt: data.update_time };
  } catch (error) {
    input.signal?.throwIfAborted();
    console.warn("[taobao-social-download] query failed", { itemId: input.goodsId, errorType: error instanceof Error ? error.name : "unknown" });
    return null;
  }
}

// packages/tx/taobao/urls.ts
var import_plugins2 = require("@dabi/plugins");

// packages/tx/taobao/detail/match.json
var match_default = {
  includeHosts: ["*.taobao.com", "*.tmall.com", "*.tmall.hk"],
  excludeHosts: ["web.m.taobao.com", "main.m.taobao.com", "login.taobao.com", "h5api.m.taobao.com"],
  includePathPatterns: ["item"],
  excludePathPatterns: ["^/app/", "trade", "pay", "order", "cart", "member", "login"],
  requiredSearchParams: ["id"],
  priority: 100
};

// packages/tx/taobao/search/match.json
var match_default2 = {
  includeHosts: ["s.taobao.com", "www.taobao.com", "taobao.com", "list.tmall.com"],
  excludeHosts: ["web.m.taobao.com", "main.m.taobao.com", "login.taobao.com", "h5api.m.taobao.com"],
  includePaths: ["/search", "/list", "/search_product.htm"],
  excludePathPatterns: ["^/app/", "trade", "pay", "order", "cart", "member", "login"],
  priority: 80
};

// packages/tx/taobao/shop/match.json
var match_default3 = {
  includeHosts: ["shop*.taobao.com", "*.tmall.com", "*.tmall.hk", "*.jiyoujia.com"],
  includeUrlPatterns: [
    "^https?://[^/]+\\.taobao\\.com/shop/view_shop\\.htm(?:[?#]|$)",
    "^https?://[^/]+\\.taobao\\.com/(?:category(?:-[0-9]+)?|search)\\.htm(?:[?#]|$)"
  ],
  excludeHosts: ["taobao.com", "www.taobao.com", "s.taobao.com", "list.taobao.com", "web.m.taobao.com", "main.m.taobao.com", "login.taobao.com", "h5api.m.taobao.com", "www.tmall.com", "list.tmall.com", "detail.tmall.com", "login.tmall.com", "jiyoujia.com", "www.jiyoujia.com", "seller.taobao.com", "trade.taobao.com", "cart.taobao.com", "sycm.taobao.com", "*.sycm.taobao.com"],
  includePaths: ["/", "/index.htm", "/category.htm", "/search.htm", "/shop/view_shop.htm"],
  includePathPatterns: ["^/category-[0-9]+\\.htm$"],
  excludePaths: ["/item.htm", "/search_product.htm"],
  excludePathPrefixes: ["/app/"],
  excludePathPatterns: ["trade", "pay", "order", "cart", "member", "login"],
  priority: 40
};

// packages/tx/taobao/urls.ts
var TAOBAO_DETAIL_PAGE_ID = "builtin:taobao-detail";
var TAOBAO_SEARCH_PAGE_ID = "builtin:taobao-search";
var TAOBAO_SHOP_PAGE_ID = "builtin:taobao-shop";
function searchParamLower(params, keys) {
  for (const key of keys) {
    const value = params.get(key);
    if (value) return value.trim().toLowerCase();
  }
  return "";
}
function isTaobaoSearchShopTabUrl(url) {
  try {
    const params = new URL(url).searchParams;
    const tab = searchParamLower(params, ["tab"]);
    const searchType = searchParamLower(params, ["search_type", "searchType"]);
    return tab === "shop" || searchType === "shop";
  } catch {
    return false;
  }
}
var TAOBAO_SIDE_PANEL_MATCH_PAGES = [
  {
    pageId: TAOBAO_DETAIL_PAGE_ID,
    pageType: "product",
    match: match_default
  },
  {
    pageId: TAOBAO_SEARCH_PAGE_ID,
    pageType: "search",
    match: match_default2
  },
  {
    pageId: TAOBAO_SHOP_PAGE_ID,
    pageType: "shop",
    match: match_default3
  }
];
function classifyUrlByMatchRules(url, pages) {
  const candidates = [];
  let lastReason = "no-pages";
  pages.forEach((page, index) => {
    const result = (0, import_plugins2.matchURL)(url, page.match);
    if (!result.matched) {
      lastReason = result.reason;
      return;
    }
    candidates.push({
      page,
      index,
      priority: Number.isFinite(page.match.priority) ? page.match.priority ?? 0 : 0
    });
  });
  if (!candidates.length) return { matched: false, reason: lastReason };
  candidates.sort((a, b) => b.priority - a.priority || a.index - b.index);
  const winner = candidates[0].page;
  return {
    matched: true,
    pageId: winner.pageId,
    pageType: winner.pageType
  };
}
function classifyTaobaoUrl(url) {
  const result = classifyUrlByMatchRules(url, TAOBAO_SIDE_PANEL_MATCH_PAGES);
  if (result.matched && result.pageId === TAOBAO_SEARCH_PAGE_ID && isTaobaoSearchShopTabUrl(url)) {
    return { matched: false, reason: "taobao-search-shop-tab-disabled" };
  }
  return result;
}
function isTaobaoDetailUrl(url) {
  const result = classifyTaobaoUrl(url);
  return result.matched && result.pageId === TAOBAO_DETAIL_PAGE_ID;
}
function isTaobaoSearchUrl(url) {
  const result = classifyTaobaoUrl(url);
  return result.matched && result.pageId === TAOBAO_SEARCH_PAGE_ID;
}
function isTaobaoShopUrl(url) {
  const result = classifyTaobaoUrl(url);
  return result.matched && result.pageId === TAOBAO_SHOP_PAGE_ID;
}
function parseHttpUrl(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed : null;
  } catch {
    return null;
  }
}
function taobaoShopUrlIdentityKey(url) {
  const parsed = parseHttpUrl(url);
  if (!parsed) return url;
  const shopId = parsed.searchParams.get("shop_id") || parsed.searchParams.get("shopId");
  const sellerId = parsed.searchParams.get("seller_id") || parsed.searchParams.get("sellerId") || parsed.searchParams.get("userId");
  if (shopId) return `taobao-shop:shop:${shopId}`;
  if (sellerId) return `taobao-shop:seller:${sellerId}`;
  const hostname = parsed.hostname.toLowerCase();
  if (hostname !== "shop.taobao.com") return `taobao-shop:url:${hostname}`;
  const pathname = parsed.pathname.replace(/\/(?:search|category|list).*$/i, "").replace(/\/+$/, "");
  return `taobao-shop:url:${hostname}${pathname}`;
}
function isTaobaoShopFallbackCandidate(url) {
  if (classifyTaobaoUrl(url).matched) return false;
  return (0, import_plugins2.matchURL)(url, {
    includeUrlPatterns: ["^https?://[a-z0-9-]+\\.taobao\\.com(?::[0-9]+)?/"],
    excludeHosts: [
      ...match_default3.excludeHosts,
      "item.taobao.com",
      "detail.taobao.com",
      "myseller.taobao.com",
      "dmp.taobao.com",
      "subway.simba.taobao.com",
      "adbrain.taobao.com",
      "oauth.taobao.com",
      "passport.taobao.com",
      "reg.taobao.com",
      "i.taobao.com",
      "my.taobao.com",
      "buyertrade.taobao.com",
      "consumerservice.taobao.com",
      "service.taobao.com",
      "help.taobao.com"
    ],
    excludePaths: match_default3.excludePaths,
    excludePathPrefixes: match_default3.excludePathPrefixes,
    excludePathPatterns: match_default3.excludePathPatterns
  }).matched;
}

// packages/tx/taobao/detail/actions.ts
var TAOBAO_SOCIAL_CANCEL_CAPABILITY = "taobao.product.cancelSocialCollect";
var TAOBAO_REVIEW_DEFAULT_LIMIT = 200;
var TAOBAO_QA_DEFAULT_LIMIT = 100;
var TAOBAO_SOCIAL_HOVER = "taobao.product.querySocialFiles";
function socialResourceId(kind, mode) {
  const id = kind === "review" ? "taobao:reviews" : "taobao:qa";
  return mode ? `${id}:${mode}` : id;
}
function socialCacheIdentity(itemId, kind, mode) {
  const filename = `${kind === "review" ? "\u8BC4\u4EF7" : "\u95EE\u5927\u5BB6"}_${itemId}.csv`;
  return {
    targetKey: `taobao:item:${itemId}`,
    resourceKind: kind === "review" ? "taobao.review.csv" : "taobao.qa.csv",
    sourceIdentity: mode ? `${filename}:${mode}` : filename
  };
}

// packages/tx/taobao/detail/social-hover.ts
var lookups = /* @__PURE__ */ new Map();
var sequence = 0;
var latestLookups = /* @__PURE__ */ new Map();
var lookupKey = (itemId, kind, tabId) => `${tabId ?? 0}:${itemId}:${kind}`;
var LOOKUP_TTL_MS = 24e4;
function takeSocialFeedbackLookup(id, itemId, tabId, kind) {
  const key = id ?? (kind ? latestLookups.get(lookupKey(itemId, kind, tabId)) : void 0);
  if (!key) return void 0;
  const lookup = lookups.get(key);
  if (!lookup || lookup.expires <= Date.now() || lookup.itemId !== itemId || lookup.tabId !== tabId) return void 0;
  return { feedback: lookup.feedback };
}
var runTaobaoSocialHover = async (context) => {
  const payload = context.payload;
  const itemId = typeof payload?.itemId === "string" ? payload.itemId : "";
  const kind = payload?.kind;
  const runId = `social-hover:${++sequence}`;
  if (!isTaobaoDetailUrl(context.url) || new URL(context.url).searchParams.get("id") !== itemId || kind !== "review" && kind !== "qa") {
    return { status: "error", runId, message: "\u5546\u54C1\u5DF2\u5207\u6362\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u5F53\u524D\u5546\u54C1" };
  }
  latestLookups.set(lookupKey(itemId, kind, context.tabId), runId);
  while (latestLookups.size > 32) latestLookups.delete(latestLookups.keys().next().value);
  const feedback = await queryTaobaoGoodsFeedback({ goodsId: itemId, signal: context.signal });
  context.signal?.throwIfAborted();
  for (const [key, value] of lookups) if (value.expires <= Date.now()) lookups.delete(key);
  while (lookups.size >= 32) lookups.delete(lookups.keys().next().value);
  lookups.set(runId, { itemId, tabId: context.tabId ?? void 0, feedback, expires: Date.now() + LOOKUP_TTL_MS });
  const file = kind === "review" ? feedback?.review : feedback?.qa;
  const base = { ...payload, kind: void 0, feedbackLookupId: runId };
  const actionId = kind === "review" ? "collect-reviews" : "collect-qa";
  const realtime = { id: "realtime", label: "\u5B9E\u65F6", resourceId: socialResourceId(kind, "realtime"), actionId, payload: { ...base, mode: "realtime" } };
  const updatedDate = feedback?.updatedAt?.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
  const description = updatedDate ? `\u66F4\u65B0\u4E8E ${updatedDate}` : void 0;
  return {
    status: "done",
    runId,
    presentation: {
      payload: file?.url ? { ...base, mode: "cloud" } : realtime.payload,
      tooltip: file?.url ? `\u4E91\u7AEF ${file.count} \u6761${description ? `\uFF0C${description}` : ""}` : feedback ? "\u70B9\u51FB\u5BFC\u51FA\u5B9E\u65F6\u6570\u636E" : "\u4E91\u7AEF\u6570\u636E\u6682\u4E0D\u53EF\u7528\uFF0C\u53EF\u5BFC\u51FA\u5B9E\u65F6\u6570\u636E",
      options: file?.url ? [
        { id: "cloud", resourceId: socialResourceId(kind, "cloud"), actionId, label: `\u4E91\u7AEF \xB7 ${file.count}\u6761`, description, descriptionPlacement: "inline", payload: { ...base, mode: "cloud" } },
        realtime
      ] : []
    }
  };
};

// packages/tx/taobao/detail/social-cache.ts
var import_plugins4 = require("@dabi/plugins");

// packages/tx/taobao/detail/result-reuse.ts
var import_plugins3 = require("@dabi/plugins");

// packages/tx/taobao/detail/match.ts
function matchTaobaoDetail(context) {
  return isTaobaoDetailUrl(context.url);
}

// packages/tx/taobao/detail/result-reuse.ts
function productResultDate(now = /* @__PURE__ */ new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(now);
  const part = (type) => parts.find((value) => value.type === type).value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}
function record(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function prepareProductResultPayload(payload, itemId, reuse) {
  return { ...record(payload), itemId, _productResultReuse: reuse };
}
function productResultForceRefresh(payload) {
  return record(record(payload)?._productResultReuse)?.forceRefresh === true;
}
function isProductResultRequest(payload) {
  return record(record(payload)?._productResultReuse) !== null;
}
function queryIdentity(context) {
  const payload = record(context.payload);
  const reuse = record(payload?._productResultReuse);
  if (!reuse) return null;
  const itemId = typeof payload?.itemId === "string" ? payload.itemId.trim() : "";
  if (!context.url || !isTaobaoDetailUrl(context.url) || !itemId || new URL(context.url).searchParams.get("id")?.trim() !== itemId || typeof reuse.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(reuse.date) || typeof reuse.forceRefresh !== "boolean") {
    throw Object.assign(new Error("\u5546\u54C1\u53D6\u6570\u6761\u4EF6\u65E0\u6548\uFF0C\u8BF7\u91CD\u65B0\u83B7\u53D6"), { errorCode: "BAD_PAYLOAD" });
  }
  const query = { itemId, date: reuse.date };
  if (context.capability === "taobao.product.collectReviews" || context.capability === "taobao.product.collectQa") {
    const limit = payload?.limit === void 0 ? context.capability === "taobao.product.collectReviews" ? TAOBAO_REVIEW_DEFAULT_LIMIT : TAOBAO_QA_DEFAULT_LIMIT : payload.limit;
    if (limit === "all" && context.capability === "taobao.product.collectQa") query.limit = "all";
    else {
      const value = typeof limit === "number" ? limit : typeof limit === "string" ? Number(limit) : NaN;
      if (!Number.isSafeInteger(value) || value <= 0) {
        throw Object.assign(new Error("\u91C7\u96C6\u6570\u91CF\u65E0\u6548\uFF0C\u8BF7\u586B\u5199\u6B63\u6574\u6570"), { errorCode: "BAD_PAYLOAD" });
      }
      query.limit = value;
    }
  }
  return { source_type: "tx", source_key: context.capability, query, data_version: 1 };
}
function nonnegativeInteger(value) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}
function reusableResult(result, identity2) {
  if (result.status !== "done" || !result.name?.trim() || !result.outputFiles?.length || result.outputFiles.some((path) => typeof path !== "string" || !path.trim()) || !nonnegativeInteger(result.count) || result.count === 0 || result.collectedCount === 0) return false;
  if (identity2.query.limit === void 0) return true;
  const diagnostics = record(result.context?.diagnostics);
  return Boolean(diagnostics && Array.isArray(diagnostics.failedPages) && diagnostics.failedPages.length === 0);
}
function resultMetadata(result) {
  const data = { name: result.name };
  if (nonnegativeInteger(result.count)) data.count = result.count;
  if (nonnegativeInteger(result.collectedCount)) data.collectedCount = result.collectedCount;
  if (typeof result.message === "string") data.message = result.message;
  if (typeof result.dataDir === "string") data.dataDir = result.dataDir;
  if (Array.isArray(result.fileIds) && result.fileIds.every((id) => typeof id === "string")) data.fileIds = result.fileIds;
  return data;
}
function restoredResult(cached, capability) {
  if (cached.result_type !== "mixed") return null;
  const data = record(cached.result.data);
  if (!data || typeof data.name !== "string" || !data.name.trim() || !cached.result.files.length || cached.result.files.some((path) => typeof path !== "string" || !path.trim()) || !nonnegativeInteger(data.count) || data.count === 0 || data.collectedCount !== void 0 && (!nonnegativeInteger(data.collectedCount) || data.collectedCount === 0) || data.message !== void 0 && typeof data.message !== "string" || data.dataDir !== void 0 && typeof data.dataDir !== "string" || data.fileIds !== void 0 && (!Array.isArray(data.fileIds) || data.fileIds.some((id) => typeof id !== "string"))) return null;
  return {
    status: "done",
    runId: `sidepanel-action:${capability}:${Date.now()}`,
    name: data.name,
    outputFiles: [...cached.result.files],
    ...data.count !== void 0 ? { count: data.count } : {},
    ...data.collectedCount !== void 0 ? { collectedCount: data.collectedCount } : {},
    ...data.message !== void 0 ? { message: data.message } : {},
    ...data.dataDir !== void 0 ? { dataDir: data.dataDir } : {},
    ...data.fileIds !== void 0 ? { fileIds: [...data.fileIds] } : {}
  };
}
function withProductResultReuse(handler) {
  return async (context) => {
    context.signal?.throwIfAborted();
    const identity2 = queryIdentity(context);
    if (!identity2) return handler(context);
    const options = { signal: context.signal, forceRefresh: productResultForceRefresh(context.payload) };
    (0, import_plugins3.updateActionStatus)({ phase: "running", progress: 8, message: "\u6B63\u5728\u51C6\u5907\u5546\u54C1\u8D44\u6599..." });
    if (!options.forceRefresh) {
      try {
        const cached = await import_plugins3.dataResults.get(identity2, options);
        context.signal?.throwIfAborted();
        const restored = cached && restoredResult(cached, context.capability);
        if (restored) return restored;
      } catch (error) {
        context.signal?.throwIfAborted();
        import_plugins3.logger.warn("\u6DD8\u5B9D\u5546\u54C1\u53D6\u6570\u7ED3\u679C\u8BFB\u53D6\u5931\u8D25\uFF0C\u7EE7\u7EED\u539F\u53D6\u6570\u6D41\u7A0B", {
          source_type: identity2.source_type,
          source_key: identity2.source_key,
          error: error instanceof Error ? error.name : "UnknownError"
        });
      }
    }
    context.signal?.throwIfAborted();
    const result = await handler(context);
    context.signal?.throwIfAborted();
    if (reusableResult(result, identity2)) {
      try {
        await import_plugins3.dataResults.save(identity2, {
          result_type: "mixed",
          result: { data: resultMetadata(result), files: result.outputFiles }
        }, options);
        context.signal?.throwIfAborted();
      } catch (error) {
        context.signal?.throwIfAborted();
        import_plugins3.logger.warn("\u6DD8\u5B9D\u5546\u54C1\u53D6\u6570\u7ED3\u679C\u672A\u6301\u4E45\u5316\uFF0C\u4FDD\u7559\u672C\u6B21\u6210\u529F\u4EA7\u7269", {
          source_type: identity2.source_type,
          source_key: identity2.source_key,
          error: error instanceof Error ? error.name : "UnknownError"
        });
      }
    }
    return result;
  };
}

// packages/tx/taobao/detail/social-cache.ts
function restore(status, kind, primary) {
  if (status.phase !== "ready" || !status.outputPath || !status.fileId) return null;
  const metadata = primary?.fileId === status.fileId ? primary.metadata : void 0;
  const count = metadata?.collectedCount ?? metadata?.count;
  return {
    status: "done",
    runId: `social-cache:${status.fileId}`,
    name: kind === "review" ? "\u8BC4\u4EF7\u6570\u636E" : "\u95EE\u5927\u5BB6\u6570\u636E",
    outputFiles: [status.outputPath],
    fileIds: [status.fileId],
    dataDir: status.dataDir,
    ...typeof count === "number" ? { count, collectedCount: count } : {}
  };
}
function withSocialDailyCache(handler) {
  return async (context) => {
    const payload = context.payload;
    const itemId = typeof payload?.itemId === "string" ? payload.itemId : "";
    const kind = context.capability === "taobao.product.collectReviews" ? "review" : "qa";
    const mode = payload?.mode === "realtime" ? "realtime" : "cloud";
    if (payload?.mode !== void 0 && payload.mode !== "cloud" && payload.mode !== "realtime" || !itemId || !isTaobaoDetailUrl(context.url) || new URL(context.url).searchParams.get("id") !== itemId) return handler(context);
    context.signal?.throwIfAborted();
    const primaryIdentity = socialCacheIdentity(itemId, kind);
    if (!productResultForceRefresh(payload)) {
      try {
        const primary = import_plugins4.resourceCache.get(primaryIdentity);
        const saved = payload?.reuseSaved === true ? primary : import_plugins4.resourceCache.get(socialCacheIdentity(itemId, kind, mode));
        const restored = restore(saved, kind, primary);
        const withinLimit = mode !== "realtime" || payload?.reuseSaved === true || payload?.limit === void 0 || typeof payload.limit === "number" && restored?.count !== void 0 && restored.count <= payload.limit;
        if (restored && withinLimit) return restored;
      } catch {
        context.signal?.throwIfAborted();
        console.warn("[taobao-social-cache] saved file check unavailable", { itemId, kind });
      }
    }
    const reuse = payload?._productResultReuse;
    const invocation = reuse && payload?.reuseSaved !== true ? { ...context, payload: { ...payload, _productResultReuse: { ...reuse, forceRefresh: true } } } : context;
    const result = context.resourceId === socialResourceId(kind, mode) ? await import_plugins4.resourceCache.run(primaryIdentity, () => handler(invocation)) : await handler(invocation);
    context.signal?.throwIfAborted();
    if (result.status === "done" && result.fileIds?.length) {
      const archive = result.context?.archive;
      if (!archive?.status) return result;
      const source = archive.status === "downloaded" ? "cloud" : "realtime";
      try {
        const registered = await import_plugins4.resourceCache.run(socialCacheIdentity(itemId, kind, source), async () => import_plugins4.resourceCache.registerFiles(result.fileIds));
        if (!registered) console.warn("[taobao-social-cache] source file binding failed", { itemId, kind, source });
      } catch {
        context.signal?.throwIfAborted();
        console.warn("[taobao-social-cache] source file binding unavailable", { itemId, kind, source });
      }
    }
    return result;
  };
}

// packages/tx/taobao/detail/blacktech-goods.ts
var TAOBAO_FETCH_BLACKTECH_GOODS_30D_CAPABILITY = "taobao.product.fetchBlackTechGoods30d";
var TAOBAO_FETCH_BLACKTECH_GOODS_REPORT_CAPABILITY = "taobao.product.fetchBlackTechGoodsReport";
var BLACKTECH_GOODS_REPORT_RESOURCE = {
  resourceId: "taobao:blacktech-goods-report",
  token: "@\u5546\u54C1\u6D41\u91CF\u6570\u636E",
  label: "\u5546\u54C1\u6D41\u91CF\u6570\u636E",
  cardTitle: "\u5546\u54C1\u6D41\u91CF\u6570\u636E",
  description: "\u5546\u54C1\u6700\u8FD130\u5929\u6D41\u91CF\u6765\u6E90\u4E0E\u63A8\u5E7F\u6570\u636E\u62A5\u8868"
};
var BLACKTECH_GOODS_30D_RESOURCES = [
  {
    kind: "sales30d",
    resourceId: "taobao:blacktech-goods-sales-30d",
    token: "@\u5546\u54C130\u5929\u9500\u91CF\u6570\u636E",
    label: "\u5546\u54C130\u5929\u9500\u91CF\u6570\u636E",
    cardTitle: "30\u5929\u9500\u91CF\u6570\u636E",
    description: "\u5546\u54C1\u6700\u8FD130\u5929\u6210\u4EA4\u3001\u5BA2\u5355\u4EF7\u548C\u8F6C\u5316\u6570\u636E"
  },
  {
    kind: "flow30d",
    resourceId: "taobao:blacktech-goods-flow-30d",
    token: "@\u5546\u54C130\u5929\u6D41\u91CF\u6570\u636E",
    label: "\u5546\u54C130\u5929\u6D41\u91CF\u6570\u636E",
    cardTitle: "30\u5929\u6D41\u91CF\u6570\u636E",
    description: "\u5546\u54C1\u6700\u8FD130\u5929\u66DD\u5149\u3001\u8BBF\u5BA2\u3001\u70B9\u51FB\u548C\u52A0\u8D2D\u6570\u636E"
  },
  {
    kind: "promotion30d",
    resourceId: "taobao:blacktech-goods-promotion-30d",
    token: "@\u5546\u54C130\u5929\u63A8\u5E7F\u6570\u636E",
    label: "\u5546\u54C130\u5929\u63A8\u5E7F\u6570\u636E",
    cardTitle: "30\u5929\u63A8\u5E7F\u6570\u636E",
    description: "\u5546\u54C1\u6700\u8FD130\u5929\u63A8\u5E7F\u6E20\u9053\u70B9\u51FB\u3001\u6210\u4EA4\u548C\u8F6C\u5316\u6570\u636E"
  }
];
function blackTechGoods30dResource(kind) {
  return BLACKTECH_GOODS_30D_RESOURCES.find((item) => item.kind === kind);
}
function blackTechGoods30dKindFromResourceId(resourceId) {
  return BLACKTECH_GOODS_30D_RESOURCES.find((item) => item.resourceId === resourceId)?.kind ?? null;
}
function isBlackTechGoodsReportResourceId(resourceId) {
  return resourceId === BLACKTECH_GOODS_REPORT_RESOURCE.resourceId;
}

// packages/tx/taobao/detail/blacktech-action.ts
var import_plugins6 = require("@dabi/plugins");

// packages/tx/taobao/detail/blacktech-goods-export.ts
function formatNumber(value, digits = 0) {
  if (value == null || !Number.isFinite(value)) return "\u2014";
  return value.toLocaleString("zh-CN", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits
  });
}
function formatMoney(value) {
  if (value == null || !Number.isFinite(value)) return "\u2014";
  return `\xA5${formatNumber(value, 2)}`;
}
function formatPercent(value) {
  if (value == null || !Number.isFinite(value)) return "\u2014";
  return `${formatNumber(value * 100, 2)}%`;
}
function csvNumberValue(value, digits = 0) {
  return value == null || !Number.isFinite(value) ? "" : formatNumber(value, digits);
}
function csvMoneyValue(value) {
  return value == null || !Number.isFinite(value) ? "" : formatMoney(value);
}
function csvPercentValue(value) {
  return value == null || !Number.isFinite(value) ? "" : formatPercent(value);
}
function promotionClickRateValue(value) {
  if (typeof value === "number") return csvPercentValue(value);
  const text12 = value?.trim() ?? "";
  if (!text12) return "";
  const isPercent = text12.endsWith("%");
  const numericText = isPercent ? text12.slice(0, -1).trim() : text12;
  if (!numericText) return "";
  const number = Number(numericText);
  return csvPercentValue(isPercent ? number / 100 : number);
}
function metric(label, value) {
  return { label, value };
}
function line(item) {
  return `${item.label}:${item.value}`;
}
function channelTypeLabel(channelType) {
  if (channelType === "organic") return "\u975E\u5E7F\u544A";
  if (channelType === "ad") return "\u6548\u679C\u5E7F\u544A";
  if (channelType === "brand_ad") return "\u54C1\u724C\u53CA\u7AD9\u5916\u5E7F\u544A";
  return channelType || "\u672A\u77E5\u6765\u6E90";
}
function flattenFlowChannels(channels, ancestors = [], inheritedChannelType) {
  const rows = [];
  for (const channel of channels ?? []) {
    const channelType = inheritedChannelType || channel.channelType;
    const parentPath = ancestors.length > 0 ? ancestors : [channelTypeLabel(channelType)];
    const pathParts = [...parentPath, channel.name].filter(Boolean);
    if (channel.subChannels?.length) {
      rows.push(...flattenFlowChannels(channel.subChannels, pathParts, channelType));
      continue;
    }
    rows.push({
      path: pathParts.join(" > "),
      channelType,
      clicks: channel.clicks,
      paidCount: channel.paidCount,
      cartRate: channel.cartRate,
      payRate: channel.payRate
    });
  }
  return rows;
}
function ratio(part, total) {
  if (!part || total <= 0) return 0;
  return part / total;
}
function totalClicks(rows) {
  return rows.reduce((sum, row) => sum + (row.clicks ?? 0), 0);
}
function totalPaidCount(rows) {
  return rows.reduce((sum, row) => sum + (row.paidCount ?? 0), 0);
}
function isPromotionFlowRow(row) {
  return row.channelType === "ad" || row.channelType === "brand_ad";
}
function isOrganicFlowRow(row) {
  return row.channelType === "organic";
}
function parseYmd(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? "");
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return null;
  return new Date(Date.UTC(year, month - 1, day));
}
function formatYmd(date2) {
  const year = date2.getUTCFullYear();
  const month = String(date2.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date2.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
function dateRangeLabel(endYmd, days) {
  const end = parseYmd(endYmd);
  if (!end) return "";
  const start = new Date(end.getTime());
  start.setUTCDate(start.getUTCDate() - Math.max(days - 1, 0));
  return `${formatYmd(start)}\u81F3${formatYmd(end)}`;
}
function safeFilenamePart(value) {
  return value.replace(/[\\/:*?"<>|\s]+/g, "_").replace(/^_+|_+$/g, "") || "report";
}
function salesContext(goodsId, data) {
  const recent30 = data.recent30;
  if (!recent30) return null;
  const metrics = [
    metric("\u6210\u4EA4\u91D1\u989D", formatMoney(recent30.transactionAmount)),
    metric("\u652F\u4ED8\u4E70\u5BB6\u6570", formatNumber(recent30.paidBuyers)),
    metric("\u5BA2\u5355\u4EF7", formatMoney(recent30.unitPrice)),
    metric("\u652F\u4ED8\u8F6C\u5316\u7387", formatPercent(recent30.payRate))
  ];
  return {
    kind: "sales30d",
    goodsId,
    updatedAt: data.updatedAt,
    displayValue: formatMoney(recent30.transactionAmount),
    metrics,
    lines: metrics.map(line)
  };
}
function flowContext(goodsId, data) {
  const recent30 = data.recent30;
  if (!recent30) return null;
  const metrics = [
    metric("\u66DD\u5149\u4EBA\u6570", formatNumber(recent30.impressions)),
    metric("\u8BBF\u5BA2\u6570", formatNumber(recent30.visitors)),
    metric("\u70B9\u51FB\u7387", formatPercent(recent30.clickRate)),
    metric("\u52A0\u8D2D\u4EBA\u6570", formatNumber(recent30.cartUsers)),
    metric("\u52A0\u8D2D\u7387", formatPercent(recent30.cartRate))
  ];
  return {
    kind: "flow30d",
    goodsId,
    updatedAt: data.updatedAt,
    displayValue: `${formatNumber(recent30.visitors)}\u8BBF\u5BA2`,
    metrics,
    lines: metrics.map(line)
  };
}
function promotionContext(goodsId, data) {
  const recent30 = data.recent30;
  if (!recent30) return null;
  const promotionChannels = flattenFlowChannels(recent30.flow).filter(isPromotionFlowRow);
  const clicks = totalClicks(promotionChannels);
  const paidCount = totalPaidCount(promotionChannels);
  const metrics = [
    metric("\u63A8\u5E7F\u6E20\u9053\u6570", formatNumber(promotionChannels.length)),
    metric("\u63A8\u5E7F\u70B9\u51FB\u91CF", formatNumber(clicks)),
    metric("\u63A8\u5E7F\u6210\u4EA4", formatNumber(paidCount))
  ];
  const channelLines = promotionChannels.slice(0, 6).map(
    (channel) => `\u6E20\u9053:${channel.path} \u70B9\u51FB:${formatNumber(channel.clicks)} \u6210\u4EA4:${formatNumber(channel.paidCount)} \u652F\u4ED8\u8F6C\u5316\u7387:${formatPercent(channel.payRate)} \u52A0\u8D2D\u7387:${formatPercent(channel.cartRate)}`
  );
  return {
    kind: "promotion30d",
    goodsId,
    updatedAt: data.updatedAt,
    displayValue: `${formatNumber(promotionChannels.length)}\u6E20\u9053`,
    metrics,
    lines: [
      ...metrics.map(line),
      ...channelLines.length ? channelLines : ["\u6E20\u9053:\u672A\u8FD4\u56DE\u63A8\u5E7F\u6E20\u9053\u660E\u7EC6"]
    ]
  };
}
function buildBlackTechGoods30dContext(kind, goodsId, data) {
  if (!data) return null;
  if (kind === "sales30d") return salesContext(goodsId, data);
  if (kind === "flow30d") return flowContext(goodsId, data);
  return promotionContext(goodsId, data);
}
function reportCell(value, formatter) {
  return value == null || !Number.isFinite(value) ? "" : formatter(value);
}
function flowRowsForReport(period, predicate, denominatorRows = flattenFlowChannels(period.flow)) {
  const rows = flattenFlowChannels(period.flow).filter(predicate);
  const clicks = totalClicks(denominatorRows);
  const paidCount = totalPaidCount(denominatorRows);
  return rows.map((row) => [
    channelTypeLabel(row.channelType),
    row.path,
    reportCell(row.clicks, formatNumber),
    reportCell(ratio(row.clicks, clicks), formatPercent),
    reportCell(row.paidCount, formatNumber),
    reportCell(ratio(row.paidCount, paidCount), formatPercent),
    reportCell(row.cartRate, formatPercent),
    reportCell(row.payRate, formatPercent)
  ]);
}
function sectionRows(title, headers, rows, emptyText) {
  return [
    [],
    [title],
    headers,
    ...rows.length ? rows : [[emptyText]]
  ];
}
function worksheetMatrixForPeriod(args) {
  const allFlowRows = flattenFlowChannels(args.period.flow);
  const organicRows = flowRowsForReport(args.period, isOrganicFlowRow, allFlowRows);
  const paidRows = flowRowsForReport(args.period, isPromotionFlowRow, allFlowRows);
  const paidClicks = totalClicks(allFlowRows.filter(isPromotionFlowRow));
  const paidCount = totalPaidCount(allFlowRows.filter(isPromotionFlowRow));
  const paidDetailRows = allFlowRows.filter(isPromotionFlowRow).map((row) => [
    channelTypeLabel(row.channelType),
    row.path,
    reportCell(row.clicks, formatNumber),
    reportCell(ratio(row.clicks, paidClicks), formatPercent),
    reportCell(row.paidCount, formatNumber),
    reportCell(ratio(row.paidCount, paidCount), formatPercent),
    reportCell(row.cartRate, formatPercent),
    reportCell(row.payRate, formatPercent),
    ""
  ]);
  return [
    [`\u5546\u54C1\u6D41\u91CF\u6570\u636E - ${args.label}`],
    ["\u5546\u54C1\u540D", args.goodsName, "\u5546\u54C1ID", args.goodsId, "\u7EDF\u8BA1\u65F6\u95F4", args.label, "\u65F6\u95F4", args.timeRange, "\u6570\u636E\u65E5\u671F", args.updatedAt || ""],
    [],
    ["1. \u6D41\u91CF\u6765\u6E90"],
    ...sectionRows(
      "\u81EA\u7136\u6D41\u91CF",
      ["\u6765\u6E90\u7C7B\u578B", "\u5206\u6790\u5BF9\u8C61", "\u70B9\u51FB\u91CF", "\u70B9\u51FB\u91CF\u5360\u6BD4", "\u6210\u4EA4\u7B14\u6570", "\u6210\u4EA4\u7B14\u6570\u5360\u6BD4", "\u52A0\u8D2D\u7387", "\u652F\u4ED8\u8F6C\u5316\u7387"],
      organicRows,
      "\u65E0\u81EA\u7136\u6D41\u91CF\u6765\u6E90\u6570\u636E"
    ),
    ...sectionRows(
      "\u4ED8\u8D39\u6D41\u91CF",
      ["\u6765\u6E90\u7C7B\u578B", "\u5206\u6790\u5BF9\u8C61", "\u70B9\u51FB\u91CF", "\u70B9\u51FB\u91CF\u5360\u6BD4", "\u6210\u4EA4\u7B14\u6570", "\u6210\u4EA4\u7B14\u6570\u5360\u6BD4", "\u52A0\u8D2D\u7387", "\u652F\u4ED8\u8F6C\u5316\u7387"],
      paidRows,
      "\u65E0\u4ED8\u8D39\u6D41\u91CF\u6765\u6E90\u6570\u636E"
    ),
    [],
    ["2. \u63A8\u5E7F\u82B1\u8D39\u7EC6\u5206"],
    ["\u63A8\u5E7F\u7C7B\u578B", "\u63A8\u5E7F\u6E20\u9053", "\u70B9\u51FB\u91CF", "\u63A8\u5E7F\u70B9\u51FB\u5360\u6BD4", "\u6210\u4EA4\u7B14\u6570", "\u63A8\u5E7F\u6210\u4EA4\u5360\u6BD4", "\u52A0\u8D2D\u7387", "\u652F\u4ED8\u8F6C\u5316\u7387", "\u82B1\u8D39"],
    ...paidDetailRows.length ? paidDetailRows : [["\u65E0\u63A8\u5E7F\u6765\u6E90\u6570\u636E"]],
    ...sectionRows(
      "3. \u63A8\u5E7F\u6548\u679C\u5206\u6790",
      ["\u63A8\u5E7F\u7B56\u7565\u540D\u79F0", "\u5C55\u73B0\u91CF\u533A\u95F4", "\u70B9\u51FB\u91CF\u533A\u95F4", "\u76F4\u63A5\u5F15\u5BFC\u6210\u4EA4\u91D1\u989D\u533A\u95F4", "\u63A8\u5E7F\u82B1\u8D39", "\u70B9\u51FB\u7387"],
      (args.period.promotionEffects ?? []).map((effect) => [
        effect.name,
        effect.impressionRange,
        effect.clickRange,
        effect.directTransactionAmountRange,
        csvMoneyValue(effect.promotionSpend),
        promotionClickRateValue(effect.clickRate)
      ]),
      "\u6682\u65E0\u63A8\u5E7F\u6548\u679C\u6570\u636E"
    )
  ];
}
function buildBlackTechGoodsReportFiles(goodsId, data, goodsName = "") {
  if (!data) return [];
  const specs = [
    { period: "recent30", label: "\u6700\u8FD130\u5929", days: 30, data: data.recent30 }
  ];
  return specs.flatMap((spec) => {
    if (!spec.data) return [];
    const timeRange = dateRangeLabel(data.updatedAt, spec.days);
    const filename = `\u5546\u54C1\u6D41\u91CF\u6570\u636E_${spec.label}_${safeFilenamePart(goodsId)}.csv`;
    const matrix = worksheetMatrixForPeriod({
      goodsId,
      goodsName,
      label: spec.label,
      timeRange,
      updatedAt: data.updatedAt,
      period: spec.data
    });
    return [{
      period: spec.period,
      label: spec.label,
      timeRange,
      filename,
      matrix
    }];
  });
}
function buildBlackTechGoodsReportContext(goodsId, data, files) {
  if (!data || files.length === 0) return null;
  return {
    goodsId,
    updatedAt: data.updatedAt,
    displayValue: "30\u5929\u62A5\u8868",
    periods: files.map((file) => ({
      key: file.period,
      label: file.label,
      timeRange: file.timeRange,
      filename: file.filename
    }))
  };
}
function flowSummaryMatrix(data) {
  const rows = [
    ["\u7EDF\u8BA1\u65F6\u95F4", "\u65F6\u95F4", "\u66DD\u5149\u6B21\u6570", "\u70B9\u51FB\u7387", "\u8BBF\u5BA2\u6570", "\u652F\u4ED8\u8F6C\u5316\u7387", "\u652F\u4ED8\u4E70\u5BB6\u6570", "\u5BA2\u5355\u4EF7", "\u6210\u4EA4\u91D1\u989D"]
  ];
  const periods = [
    { label: "\u6700\u8FD130\u5929", days: 30, period: data.recent30 },
    { label: "\u6700\u8FD17\u5929", days: 7, period: data.recent7 },
    { label: "\u6700\u8FD11\u5929", days: 1, period: data.day }
  ];
  for (const item of periods) {
    rows.push([
      item.label,
      dateRangeLabel(data.updatedAt, item.days),
      csvNumberValue(item.period?.impressions),
      csvPercentValue(item.period?.clickRate),
      csvNumberValue(item.period?.visitors),
      csvPercentValue(item.period?.payRate),
      csvNumberValue(item.period?.paidBuyers),
      csvMoneyValue(item.period?.unitPrice),
      csvMoneyValue(item.period?.transactionAmount)
    ]);
  }
  return rows;
}
function blackTechGoods30dMatrix(kind, goodsId, data) {
  const context = buildBlackTechGoods30dContext(kind, goodsId, data);
  const recent30 = data?.recent30;
  if (!context || !recent30) return null;
  const spec = blackTechGoods30dResource(kind);
  if (kind === "flow30d") {
    return flowSummaryMatrix(data);
  }
  const sourceRows = kind === "promotion30d" ? flattenFlowChannels(recent30.flow).filter(isPromotionFlowRow) : kind === "sales30d" ? flattenFlowChannels(recent30.flow) : [];
  const sourcePaidCount = totalPaidCount(sourceRows);
  const rows = [
    ["\u5546\u54C1ID", "\u6570\u636E\u7C7B\u578B", "\u5468\u671F", "\u6570\u636E\u65E5\u671F", "\u8BB0\u5F55\u7C7B\u578B", "\u6307\u6807", "\u6570\u503C", "\u6E20\u9053\u540D\u79F0", "\u6E20\u9053\u7C7B\u578B", "\u70B9\u51FB\u91CF", "\u6210\u4EA4\u6570", "\u652F\u4ED8\u8F6C\u5316\u7387", "\u52A0\u8D2D\u7387", "\u6210\u4EA4\u5360\u6BD4"],
    ...context.metrics.map((item) => [
      goodsId,
      spec.label,
      "\u6700\u8FD130\u5929",
      context.updatedAt || "",
      "\u6307\u6807",
      item.label,
      item.value,
      "",
      "",
      "",
      "",
      "",
      "",
      ""
    ])
  ];
  for (const row of sourceRows) {
    rows.push([
      goodsId,
      spec.label,
      "\u6700\u8FD130\u5929",
      context.updatedAt || "",
      kind === "sales30d" ? "\u6765\u6E90" : "\u6E20\u9053",
      "",
      "",
      row.path,
      row.channelType || "",
      formatNumber(row.clicks),
      formatNumber(row.paidCount),
      formatPercent(row.payRate),
      formatPercent(row.cartRate),
      formatPercent(ratio(row.paidCount, sourcePaidCount))
    ]);
  }
  return rows;
}

// packages/tx/taobao/detail/blacktech-goods-request.ts
var import_plugins5 = require("@dabi/plugins");

// packages/tx/taobao/detail/blacktech-goods-data.ts
function asRecord(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function clean(value) {
  if (value == null) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}
function num(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return void 0;
}
function normalizeFlowChannel(raw) {
  const record6 = asRecord(raw);
  if (!record6) return null;
  const name = clean(record6.qdmc ?? record6.name ?? record6.channelName);
  if (!name) return null;
  const subChannels = Array.isArray(record6.subChannels) ? record6.subChannels.map(normalizeFlowChannel).filter((item) => Boolean(item)) : void 0;
  return {
    channelType: clean(record6.channelType) || void 0,
    name,
    clicks: num(record6.djcs),
    paidCount: num(record6.cjrs),
    cartRate: num(record6.jgl),
    payRate: num(record6.zfzhl),
    ...subChannels?.length ? { subChannels } : {}
  };
}
function normalizePeriod(raw) {
  const record6 = asRecord(raw);
  if (!record6) return void 0;
  return {
    impressions: num(record6.bgrs),
    transactionAmount: num(record6.cjje),
    clickRate: num(record6.djl),
    visitors: num(record6.fks),
    visitorValue: num(record6.fkjz),
    cartRate: num(record6.jgl),
    cartUsers: num(record6.jgrs),
    unitPrice: num(record6.kdj),
    paidBuyers: num(record6.zfmjs),
    payRate: num(record6.zfzhl),
    flow: Array.isArray(record6.flow) ? record6.flow.map(normalizeFlowChannel).filter((item) => Boolean(item)) : void 0,
    promotionEffects: Array.isArray(record6.tgcl) ? record6.tgcl.flatMap((rawEffect) => {
      const effect = asRecord(rawEffect);
      if (!effect) return [];
      return [{
        name: clean(effect.name),
        impressionRange: clean(effect.zxlStr),
        clickRange: clean(effect.djlStr),
        directTransactionAmountRange: clean(effect.zjydcjjeStr),
        promotionSpend: num(effect.tghf),
        clickRate: typeof effect.djlv === "string" ? effect.djlv : num(effect.djlv)
      }];
    }) : void 0
  };
}
function normalizeBlackTechGoodsData(raw) {
  const record6 = asRecord(raw);
  if (!record6) return null;
  const normalized = {
    day: normalizePeriod(record6.day),
    recent7: normalizePeriod(record6.recent7),
    recent30: normalizePeriod(record6.recent30),
    updatedAt: clean(record6.rq) || void 0
  };
  return normalized.day || normalized.recent7 || normalized.recent30 ? normalized : null;
}

// packages/tx/taobao/search/model.ts
function taobaoSearchSortLabel(sort, options) {
  const normalized = (sort || "").trim();
  const suffix = options?.short ? "" : "\u6392\u5E8F";
  if (!normalized || normalized === "_coefp" || normalized === "default") return `\u7EFC\u5408${suffix}`;
  const lower = normalized.toLowerCase();
  if (lower === "bid") return `\u4EF7\u683C\u5347\u5E8F${suffix}`;
  if (lower === "_bid") return `\u4EF7\u683C\u964D\u5E8F${suffix}`;
  if (lower.includes("sale")) return `\u9500\u91CF${suffix}`;
  if (lower.includes("price") && (lower.includes("asc") || lower.includes("up"))) return `\u4EF7\u683C\u5347\u5E8F${suffix}`;
  if (lower.includes("price") && (lower.includes("desc") || lower.includes("down"))) return `\u4EF7\u683C\u964D\u5E8F${suffix}`;
  if (lower === "_ratesum" || lower.includes("credit")) return `\u4FE1\u7528${suffix}`;
  if (lower.includes("renqi") || lower.includes("hot")) return `\u4EBA\u6C14${suffix}`;
  return normalized.replace(/排序$/, "") + suffix;
}
function normalizedSearchPages(d) {
  const fromCollected = (d.collectedPages ?? []).map((page) => Number(page)).filter((page) => Number.isFinite(page) && page > 0).map((page) => Math.floor(page));
  const pages = fromCollected.length ? fromCollected : d.currentPage && d.currentPage > 0 ? [Math.floor(d.currentPage)] : [];
  return Array.from(new Set(pages)).sort((a, b) => a - b);
}
function isContinuousPages(pages) {
  if (pages.length <= 1) return true;
  for (let i = 1; i < pages.length; i += 1) {
    if (pages[i] !== pages[i - 1] + 1) return false;
  }
  return true;
}
function taobaoSearchPageScopeLabel(d) {
  const pages = normalizedSearchPages(d);
  if (!pages.length) return "\u5F53\u524D\u9875";
  if (pages.length === 1) return `\u7B2C ${pages[0]} \u9875`;
  const first = pages[0];
  const last = pages[pages.length - 1];
  if (first === 1 && isContinuousPages(pages)) return `\u524D ${last} \u9875`;
  if (isContinuousPages(pages)) return `\u7B2C ${first}-${last} \u9875`;
  return `\u7B2C ${pages.join("\u3001")} \u9875`;
}
function taobaoSearchPageMetaLabel(d) {
  const pages = normalizedSearchPages(d);
  const scope = taobaoSearchPageScopeLabel(d);
  return pages.length > 1 ? scope : scope === "\u5F53\u524D\u9875" ? scope : `\u5F53\u524D${scope}`;
}
function formatTaobaoSearchPriceRangeLabel(range) {
  const rawLabel = range.label.trim();
  const sentinelMaxPrice = 9999999999;
  const rawRangeMatch = rawLabel.match(/^(\d+(?:\.\d+)?)\s*(?:-|~|至)\s*(\d+(?:\.\d+)?)$/);
  if (rawLabel) {
    if (/元|以上|以下/.test(rawLabel)) return rawLabel.replace(/-9999999999元?$/, "\u4EE5\u4E0A");
    if (rawRangeMatch) {
      const start = rawRangeMatch[1];
      const end = Number(rawRangeMatch[2]);
      return end >= sentinelMaxPrice ? `${start}\u4EE5\u4E0A` : `${rawLabel}\u5143`;
    }
    return rawLabel;
  }
  if (range.startPrice != null && range.endPrice != null) {
    return range.endPrice >= sentinelMaxPrice ? `${range.startPrice}\u4EE5\u4E0A` : `${range.startPrice}-${range.endPrice}\u5143`;
  }
  if (range.startPrice != null) return `${range.startPrice}\u4EE5\u4E0A`;
  if (range.endPrice != null) return `${range.endPrice}\u4EE5\u4E0B`;
  return "\u672A\u547D\u540D\u4EF7\u683C\u6BB5";
}
function formatTaobaoSearchPriceRangeDistribution(range) {
  const label = formatTaobaoSearchPriceRangeLabel(range);
  const countText = typeof range.count === "number" && Number.isFinite(range.count) ? `${Math.max(0, Math.floor(range.count))}\u4E2A` : range.countText?.trim();
  const percentText = range.percent?.trim();
  const details = Array.from(new Set([
    countText && !/%|选择/.test(countText) ? countText : "",
    percentText || (countText && /%|选择/.test(countText) ? countText : "")
  ].filter(Boolean)));
  return details.length ? `${label}\uFF08${details.join("\uFF0C")}\uFF09` : label;
}
function searchVisibleItemCount(d) {
  if (typeof d.visibleCount === "number" && Number.isFinite(d.visibleCount) && d.visibleCount > 0) return d.visibleCount;
  const fromItems = d.visibleItems?.length ?? 0;
  if (fromItems > 0) return fromItems;
  return 0;
}
function normalizeSearchValue(value) {
  if (value == null) return "";
  return String(value).trim();
}
function taobaoSearchScopeKey(data) {
  return JSON.stringify({
    keyword: normalizeSearchValue(data.keyword),
    tab: normalizeSearchValue(data.tab),
    sort: normalizeSearchValue(data.sort || "_coefp"),
    loc: normalizeSearchValue(data.loc),
    priceMin: data.priceMin ?? "",
    priceMax: data.priceMax ?? "",
    filterTag: normalizeSearchValue(data.filterTag)
  });
}
function taobaoSearchPage(data) {
  const page = Number(data.currentPage);
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}
function taobaoSearchItemIds(items) {
  return (items ?? []).map((item) => item.itemId).filter(Boolean);
}
function itemIdOverlapRatio(a, b) {
  const aIds = taobaoSearchItemIds(a);
  const bIds = taobaoSearchItemIds(b);
  if (!aIds.length || !bIds.length) return 1;
  const aSet = new Set(aIds);
  let overlap = 0;
  for (const id of bIds) if (aSet.has(id)) overlap += 1;
  return overlap / Math.min(aIds.length, bIds.length);
}
function uniqueItemCount(items) {
  return new Set(taobaoSearchItemIds(items)).size;
}
function flattenSearchPages(pages, excludePage) {
  const out = [];
  for (const [page, items] of pages) {
    if (excludePage != null && page === excludePage) continue;
    out.push(...items);
  }
  return out;
}
function mergeTaobaoSearchForSidePanel(incoming, previous) {
  const scopeKey = taobaoSearchScopeKey(incoming);
  const page = taobaoSearchPage(incoming);
  const existingPage = previous?.scopeKey === scopeKey ? previous.pages.get(page) : void 0;
  const samePageOverlapRatio = existingPage ? itemIdOverlapRatio(existingPage, incoming.visibleItems) : null;
  const resetReason = !previous ? "no-cache" : previous.scopeKey !== scopeKey ? "scope-change" : "none";
  const shouldReset = !previous || previous.scopeKey !== scopeKey;
  const previousPages = previous && previous.scopeKey === scopeKey ? Array.from(previous.pages.keys()).sort((a, b) => a - b) : [];
  const previousUniqueCount = previous && previous.scopeKey === scopeKey ? uniqueItemCount(flattenSearchPages(previous.pages)) : 0;
  const incomingIds = new Set(taobaoSearchItemIds(incoming.visibleItems));
  const otherPageIds = new Set(taobaoSearchItemIds(previous && previous.scopeKey === scopeKey ? flattenSearchPages(previous.pages, page) : []));
  let duplicateWithOtherPagesCount = 0;
  for (const id of incomingIds) if (otherPageIds.has(id)) duplicateWithOtherPagesCount += 1;
  const pages = shouldReset ? /* @__PURE__ */ new Map() : new Map(previous.pages);
  if (incoming.visibleItems?.length) pages.set(page, incoming.visibleItems);
  const mergedItems = [];
  const seen = /* @__PURE__ */ new Set();
  const collectedPages = Array.from(pages.keys()).sort((a, b) => a - b);
  for (const [, items] of Array.from(pages.entries()).sort(([a], [b]) => a - b)) {
    for (const item of items) {
      if (seen.has(item.itemId)) continue;
      seen.add(item.itemId);
      mergedItems.push(item);
    }
  }
  const lastData = shouldReset ? null : previous.lastData;
  const visibleCount = mergedItems.length || incoming.visibleCount || null;
  const data = {
    ...incoming,
    totalPages: incoming.totalPages ?? lastData?.totalPages,
    priceRanges: incoming.priceRanges ?? lastData?.priceRanges,
    collectedPages: collectedPages.length ? collectedPages : incoming.collectedPages,
    visibleItems: mergedItems.length ? mergedItems : incoming.visibleItems,
    visibleCount
  };
  const nextPages = Array.from(pages.keys()).sort((a, b) => a - b);
  return {
    data,
    accumulator: { scopeKey, pages, lastData: data },
    debug: {
      scopeKey,
      previousScopeKey: previous?.scopeKey ?? "",
      incomingPage: page,
      previousPages,
      nextPages,
      incomingCount: incoming.visibleItems?.length ?? 0,
      incomingPriceRangeCount: incoming.priceRanges?.length ?? 0,
      nextPriceRangeCount: data.priceRanges?.length ?? 0,
      existingPageCount: existingPage?.length ?? 0,
      previousUniqueCount,
      nextUniqueCount: uniqueItemCount(mergedItems),
      samePageOverlapRatio,
      duplicateWithOtherPagesCount,
      resetReason
    }
  };
}
function formatSearchAddress(address) {
  const parts = address.trim().split(/\s+/).filter(Boolean);
  return parts.length >= 2 ? parts[parts.length - 1] : address.trim();
}
function searchAddressCounts(d) {
  const counts = /* @__PURE__ */ new Map();
  for (const item of d.visibleItems ?? []) {
    const address = item.address?.trim() ? formatSearchAddress(item.address) : "";
    if (!address) continue;
    counts.set(address, (counts.get(address) ?? 0) + 1);
  }
  return Array.from(counts, ([address, count]) => ({ address, count })).sort((a, b) => b.count - a.count || a.address.localeCompare(b.address, "zh-Hans-CN"));
}
function taobaoSearchPriceFilterLabel(d) {
  const min = d.priceMin;
  const max = d.priceMax;
  if (min != null && max != null) return `\u4EF7\u683C\u533A\u95F4\uFF1A${min}\u2013${max} \u5143`;
  if (min != null) return `\u4EF7\u683C\u533A\u95F4\uFF1A${min} \u5143\u53CA\u4EE5\u4E0A`;
  if (max != null) return `\u4EF7\u683C\u533A\u95F4\uFF1A${max} \u5143\u53CA\u4EE5\u4E0B`;
  return null;
}
function isTaobaoSearchSnapshotReady(data, snapshot) {
  if (!snapshot || !Number.isSafeInteger(data.currentPage) || (data.currentPage ?? 0) < 1 || taobaoSearchScopeKey(data) !== taobaoSearchScopeKey(snapshot) || data.currentPage !== snapshot.currentPage) return false;
  const currentItems = (data.visibleItems ?? []).filter((item) => item.sourcePage == null || item.sourcePage === data.currentPage);
  const itemIds = new Set(snapshot.visibleItems?.map((item) => item.itemId).filter(Boolean));
  return currentItems.length > 0 && currentItems.length === itemIds.size && currentItems.every((item) => itemIds.has(item.itemId));
}
function applyTaobaoSearchPriceSnapshot(data, snapshot) {
  if (!snapshot?.priceRanges || !isTaobaoSearchSnapshotReady(data, snapshot)) return null;
  return { ...data, priceRanges: snapshot.priceRanges };
}
function buildTaobaoSearchGreeting(d) {
  const count = searchVisibleItemCount(d);
  const ranges = d.priceRanges ?? [];
  const addresses = searchAddressCounts(d);
  const pageScope = taobaoSearchPageScopeLabel(d);
  const lines = [
    count > 0 ? `\u5DF2\u7ECF\u5E2E\u4F60\u770B\u8FC7\u5173\u952E\u8BCD\u300C**${d.keyword}**\u300D\u7684**${pageScope}**\u641C\u7D22\u7ED3\u679C\u4E86\uFF0C\u4E00\u5171\u662F ${count} \u4E2A\u5546\u54C1\uFF1A\u{1F447}` : `\u5DF2\u7ECF\u5E2E\u4F60\u770B\u8FC7\u5173\u952E\u8BCD\u300C**${d.keyword}**\u300D\u7684**${pageScope}**\u641C\u7D22\u7ED3\u679C\u4E86\uFF1A\u{1F447}`
  ];
  const priceFilter = taobaoSearchPriceFilterLabel(d);
  if (priceFilter) lines.push(`\u7B5B\u9009\u6761\u4EF6\uFF1A${priceFilter}\u3002`);
  if (ranges.length) {
    lines.push(`\u{1F4B0}\u4EF7\u683C\u6BB5\uFF1A${ranges.map(formatTaobaoSearchPriceRangeDistribution).join(" / ")}`);
  }
  if (addresses.length) {
    lines.push(`\u{1F3E0}\u53D1\u8D27\u5730\uFF08\u524D5\u540D\uFF09\uFF1A${addresses.slice(0, 5).map((item) => item.address).join("\u3001")}\u3002`);
  }
  return lines.join("\n");
}

// packages/tx/taobao/util.ts
function compact(items) {
  return items.filter(Boolean);
}
function text(value, fallback = "") {
  if (value == null) return fallback;
  const v = String(value).trim();
  return v || fallback;
}
function taobaoDataRequestFailureMessage(input, fallback) {
  const message = text(input.message);
  if (input.status === -1 || input.status === 401 || /(?:未登录|登录(?:状态)?(?:已)?(?:失效|过期)|请.*登录)/.test(message)) {
    return "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u540E\u91CD\u8BD5";
  }
  if (input.status === 40201 || /余额不足|请充值/.test(message)) {
    return "\u4F59\u989D\u4E0D\u8DB3\uFF0C\u8BF7\u5145\u503C\u540E\u91CD\u8BD5";
  }
  if (input.status === 403 || /无权限|账号.*(?:禁用|停用)/.test(message)) {
    return "\u5F53\u524D\u8D26\u53F7\u6682\u65E0\u6743\u9650\u4F7F\u7528\u6B64\u529F\u80FD";
  }
  if (/安全验证|滑块|验证码/.test(message)) {
    return "\u8BF7\u5B8C\u6210\u9875\u9762\u5B89\u5168\u9A8C\u8BC1\u540E\u91CD\u8BD5";
  }
  return fallback;
}
function workspaceDownloadDate(date2 = /* @__PURE__ */ new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return [
    date2.getFullYear(),
    pad(date2.getMonth() + 1),
    pad(date2.getDate())
  ].join("");
}
function taobaoProductDownloadPath(itemId, date2 = workspaceDownloadDate()) {
  const id = text(itemId);
  return id ? ["\u6DD8\u5B9D", "\u5546\u54C1", id, date2].join("/") : void 0;
}
function taobaoSearchDownloadPath(input, date2 = workspaceDownloadDate()) {
  const keyword = text(input.keyword);
  return keyword ? ["\u6DD8\u5B9D", "\u641C\u7D22", `${keyword}-${taobaoSearchSortLabel(input.sort)}`, date2].join("/") : void 0;
}
function taobaoShopDownloadPath(input, date2 = workspaceDownloadDate()) {
  const id = text(input.shopName || input.shopId || input.sellerId);
  return id ? ["\u6DD8\u5B9D", "\u5E97\u94FA", id, date2].join("/") : void 0;
}
function stableHash(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}
function defaultRefreshPolicy(kind) {
  if (kind === "taobao-search") {
    return {
      entityChange: "preserve-conversation",
      datasetChange: "replace-resources",
      pageChange: "append-resources",
      urlChange: "append",
      contentChange: "refresh"
    };
  }
  if (kind === "taobao") {
    return {
      entityChange: "preserve-conversation",
      datasetChange: "ignore",
      pageChange: "ignore",
      urlChange: "ignore",
      contentChange: "refresh"
    };
  }
  if (kind === "taobao-shop") {
    return {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "append-resources",
      urlChange: "append",
      contentChange: "refresh"
    };
  }
  return {
    entityChange: "preserve-conversation",
    datasetChange: "replace-resources",
    pageChange: "ignore",
    urlChange: "refresh",
    contentChange: "refresh"
  };
}
function meta(id, label, value, copyable = false) {
  return value ? { id, label, value, copyable } : null;
}
function resourceAction(id, type, label, capability, tooltip, payload, metadata, options) {
  return {
    id,
    type,
    label,
    capability,
    tooltip,
    ...payload === void 0 ? {} : { payload },
    ...metadata === void 0 ? {} : { metadata },
    ...options?.defaultState === void 0 ? {} : { defaultState: options.defaultState }
  };
}
function resource(id, title, type, referenceToken, actions, metadata) {
  return {
    id,
    title,
    type,
    referenceToken,
    previewable: metadata?.doneAction === "preview" || type === "image-set" || type === "video-set" || actions.some((action) => action.type === "preview"),
    actions,
    ...metadata === void 0 ? {} : { metadata }
  };
}
function csvTable(fileName, columns, sourceRows) {
  return {
    fileName,
    columns: columns.map((column, index) => {
      const out = {
        key: `c${index}`,
        header: column.header
      };
      if (column.format !== void 0) out.format = column.format;
      if (column.decimals !== void 0) out.decimals = column.decimals;
      if (column.emptyValues !== void 0) out.emptyValues = column.emptyValues;
      if (column.joinWith !== void 0) out.joinWith = column.joinWith;
      if (column.currencySymbol !== void 0) out.currencySymbol = column.currencySymbol;
      return out;
    }),
    rows: sourceRows.map((row) => Object.fromEntries(
      columns.map((column, index) => [`c${index}`, column.value(row)])
    ))
  };
}

// packages/tx/taobao/detail/blacktech-goods-request.ts
var BLACKTECH_GOODS_REQUEST_TIMEOUT_MS = 65e3;
async function fetchBlackTechGoodsData(goodsId) {
  const response = await (0, import_plugins5.requestAPI)({
    url: "/blacktech/goods",
    method: "POST",
    body: {
      ip: "127.0.0.1",
      goodsId
    },
    timeoutMs: BLACKTECH_GOODS_REQUEST_TIMEOUT_MS
  });
  if (!response.ok) {
    throw new Error(taobaoDataRequestFailureMessage(
      response,
      "\u5546\u54C1\u6D41\u91CF\u6570\u636E\u83B7\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5"
    ));
  }
  return normalizeBlackTechGoodsData(response.body);
}

// packages/tx/taobao/detail/blacktech-action.ts
function itemIdFromPayload(payload) {
  const record6 = payload && typeof payload === "object" ? payload : null;
  const value = record6?.itemId ?? record6?.goodsId;
  return typeof value === "string" ? value.trim() : "";
}
function itemTitleFromPayload(payload) {
  const record6 = payload && typeof payload === "object" ? payload : null;
  const value = record6?.title ?? record6?.goodsName;
  return typeof value === "string" ? value.trim() : "";
}
function matrixToSaveCSVTable(fileName, matrix) {
  const width = Math.max(1, ...matrix.map((row) => row.length));
  const first = matrix[0] ?? [];
  const columns = Array.from({ length: width }, (_, index) => ({
    key: `c${index}`,
    header: first[index] == null ? "" : String(first[index])
  }));
  const rows = matrix.slice(1).map((row) => {
    const out = {};
    for (let index = 0; index < width; index += 1) {
      const value = row[index];
      out[`c${index}`] = value == null ? "" : typeof value === "string" || typeof value === "number" || typeof value === "boolean" ? value : String(value);
    }
    return out;
  });
  return { fileName, columns, rows };
}
async function publishBlackTechGoodsCsv(args) {
  const result = await (0, import_plugins6.saveCSV)({
    path: args.path,
    tables: [matrixToSaveCSVTable(`\u5546\u54C1\u900F\u89C6_goods_${args.kind}_${args.goodsId}.csv`, args.matrix)],
    resourceCacheMetadata: {
      goodsId: args.goodsId,
      kind: args.kind
    }
  });
  if (!result.ok) throw new Error(result.message || "\u5546\u54C1\u6570\u636E\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5");
  return {
    outputFiles: result.saved.map((file) => file.path),
    dataDir: result.dataDir,
    fileIds: result.saved.map((file) => file.fileId).filter(Boolean)
  };
}
async function publishBlackTechGoodsReportCsv(args) {
  const outputFiles = [];
  const fileIds = [];
  let dataDir;
  for (const file of args.files) {
    const result = await (0, import_plugins6.saveCSV)({
      path: args.path,
      tables: [matrixToSaveCSVTable(file.filename, file.matrix)],
      resourceCacheKey: file.period,
      resourceCacheMetadata: {
        goodsId: args.goodsId,
        period: file.period,
        filename: file.filename,
        blacktechGoodsReport: args.reportContext
      }
    });
    if (!result.ok) throw new Error(result.message || "\u5546\u54C1\u6D41\u91CF\u6570\u636E\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5");
    outputFiles.push(...result.saved.map((item) => item.path));
    fileIds.push(...result.saved.map((item) => item.fileId).filter(Boolean));
    dataDir = dataDir ?? result.dataDir;
  }
  return {
    outputFiles,
    dataDir,
    fileIds
  };
}
var runTaobaoBlackTechGoodsAction = async (context) => {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  if (context.capability !== TAOBAO_FETCH_BLACKTECH_GOODS_30D_CAPABILITY && context.capability !== TAOBAO_FETCH_BLACKTECH_GOODS_REPORT_CAPABILITY) {
    return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u7684\u5546\u54C1\u6D41\u91CF\u6570\u636E\u64CD\u4F5C" };
  }
  const itemId = itemIdFromPayload(context.payload);
  const itemTitle = itemTitleFromPayload(context.payload);
  if (!itemId) {
    return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u5546\u54C1 ID" };
  }
  const outputPath = taobaoProductDownloadPath(itemId);
  if (!outputPath) {
    return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u5546\u54C1 ID" };
  }
  if (context.capability === TAOBAO_FETCH_BLACKTECH_GOODS_REPORT_CAPABILITY || isBlackTechGoodsReportResourceId(context.resourceId)) {
    const data2 = await fetchBlackTechGoodsData(itemId);
    const files = buildBlackTechGoodsReportFiles(itemId, data2, itemTitle);
    const output2 = buildBlackTechGoodsReportContext(itemId, data2, files);
    if (!output2) {
      return { status: "error", runId, errorCode: "NO_DATA", message: "\u6682\u672A\u83B7\u53D6\u5230\u5546\u54C1\u6D41\u91CF\u6570\u636E" };
    }
    const published2 = await publishBlackTechGoodsReportCsv({
      goodsId: itemId,
      files,
      reportContext: output2,
      path: outputPath
    });
    return {
      status: "done",
      runId,
      name: BLACKTECH_GOODS_REPORT_RESOURCE.label,
      count: files.length,
      collectedCount: files.length,
      message: `\u5DF2\u751F\u6210 ${files.length} \u4E2A${BLACKTECH_GOODS_REPORT_RESOURCE.label} CSV`,
      outputFiles: published2.outputFiles,
      dataDir: published2.dataDir,
      fileIds: published2.fileIds,
      sessions: { blacktechGoodsReport: published2.outputFiles.map((file) => ({ file })) },
      context: {
        blacktechGoodsReport: output2
      }
    };
  }
  const kind = blackTechGoods30dKindFromResourceId(context.resourceId);
  if (!kind) {
    return { status: "error", runId, errorCode: "BAD_RESOURCE", message: "\u672A\u77E5\u7684\u5546\u54C1\u6D41\u91CF\u6570\u636E\u8D44\u6E90" };
  }
  const data = await fetchBlackTechGoodsData(itemId);
  const output = buildBlackTechGoods30dContext(kind, itemId, data);
  if (!output) {
    return { status: "error", runId, errorCode: "NO_DATA", message: "\u6682\u672A\u83B7\u53D6\u5230\u5546\u54C1\u6700\u8FD130\u5929\u6570\u636E" };
  }
  const matrix = blackTechGoods30dMatrix(kind, itemId, data);
  if (!matrix) {
    return { status: "error", runId, errorCode: "NO_DATA", message: "\u5546\u54C1\u6700\u8FD130\u5929\u6570\u636E\u6682\u65F6\u65E0\u6CD5\u751F\u6210\u6587\u4EF6" };
  }
  const published = await publishBlackTechGoodsCsv({
    kind,
    goodsId: itemId,
    matrix,
    path: outputPath
  });
  return {
    status: "done",
    runId,
    count: output.metrics.length,
    collectedCount: output.metrics.length,
    message: `\u5DF2\u83B7\u53D6 ${output.displayValue},CSV \u5DF2\u4FDD\u5B58`,
    outputFiles: published.outputFiles,
    dataDir: published.dataDir,
    fileIds: published.fileIds,
    sessions: { blacktechGoods30d: published.outputFiles.map((file) => ({ file })) },
    context: {
      blacktechGoods30d: output
    }
  };
};

// packages/tx/taobao/detail/action-handler.ts
var import_plugins11 = require("@dabi/plugins");

// packages/tx/taobao/detail/collectors/social-extractor.ts
function asRecord2(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function asArray(value) {
  return Array.isArray(value) ? value : [];
}
function text2(value) {
  if (value == null) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "";
}
function firstText(record6, keys) {
  if (!record6) return "";
  for (const key of keys) {
    const value = text2(record6[key]);
    if (value) return value;
  }
  return "";
}
function normalizeUrl(value) {
  const raw = text2(value);
  if (!raw) return "";
  if (raw.startsWith("//")) return `https:${raw}`;
  if (/^https?:\/\//i.test(raw)) return raw;
  return "";
}
function urlsFromUnknown(value) {
  const out = [];
  const push = (raw) => {
    const direct2 = normalizeUrl(raw);
    if (direct2) {
      out.push(direct2);
      return;
    }
    const record6 = asRecord2(raw);
    if (!record6) return;
    for (const key of ["url", "picUrl", "pictureUrl", "imageUrl", "imgUrl", "cover", "cloudVideoUrl", "videoUrl"]) {
      const url = normalizeUrl(record6[key]);
      if (url) {
        out.push(url);
        return;
      }
    }
  };
  if (Array.isArray(value)) value.forEach(push);
  else push(value);
  return [...new Set(out)];
}
function nestedRecord(record6, keys) {
  if (!record6) return null;
  for (const key of keys) {
    const child = asRecord2(record6[key]);
    if (child) return child;
  }
  return null;
}
function normalizeReview(raw, itemId, pageNo) {
  const record6 = asRecord2(raw) ?? {};
  const append = nestedRecord(record6, ["appendedFeed", "append", "appendRate", "appendList"]) ?? asRecord2(asArray(record6.appendList)[0]) ?? {};
  const interact = nestedRecord(record6, ["interactInfo"]);
  const video = record6.video ?? record6.videos ?? record6.feedbackVideo;
  const appendVideo = append.video ?? append.videos ?? append.feedbackVideo;
  return {
    itemId,
    pageNo,
    rateId: firstText(record6, ["id", "rateId", "feedId", "tradeId"]),
    userNick: firstText(record6, ["displayUserNick", "userNick", "nick", "nickName"]),
    sku: firstText(record6, ["skuValueStr", "auctionSku", "skuInfo", "skuText"]),
    feedbackTime: firstText(record6, ["feedbackDate", "rateDate", "createTime", "gmtCreate"]),
    feedbackContent: firstText(record6, ["feedback", "content", "rateContent", "commentContent"]),
    feedbackImages: urlsFromUnknown(record6.feedPicPathList ?? record6.pics ?? record6.photos ?? record6.images ?? record6.feedPicList),
    feedbackVideos: urlsFromUnknown(video),
    appendTime: firstText(append, ["feedbackDate", "rateDate", "createTime", "gmtCreate"]),
    appendContent: firstText(append, ["appendedFeedback", "feedback", "content", "rateContent", "commentContent"]),
    appendImages: urlsFromUnknown(append.appendFeedPicPathList ?? append.feedPicPathList ?? append.pics ?? append.photos ?? append.images ?? append.feedPicList),
    appendVideos: urlsFromUnknown(appendVideo),
    usefulCount: firstText(record6, ["usefulCount", "usefulCnt", "likeCount"]) || firstText(interact, ["likeCount"])
  };
}

// packages/tx/taobao/detail/collectors/cancel.ts
function socialCollectionCancelledError() {
  const error = new Error("\u52A8\u4F5C\u5DF2\u53D6\u6D88");
  error.errorCode = "ACTION_CANCELLED";
  return error;
}
function throwIfSocialCollectionCancelled(signal) {
  if (signal?.aborted) throw socialCollectionCancelledError();
}
function waitForSocialCollection(ms, signal) {
  throwIfSocialCollectionCancelled(signal);
  if (!signal) return new Promise((resolve) => setTimeout(resolve, ms));
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(socialCollectionCancelledError());
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

// packages/tx/taobao/detail/probe.ts
var TAOBAO_DETAIL_EXTRACT_JS = `(function(){
  try {
    var resFromLoaderData = function(loaderData){
      var home = loaderData && loaderData.home;
      var value = home && home.data && home.data.res;
      return value && typeof value === 'object' ? value : null;
    };
    var resFromProps = function(mp){
      if (!mp || typeof mp !== 'object') return null;
      var direct = mp.data && mp.data.res;
      if (direct && typeof direct === 'object') return direct;
      var fromValue = mp.value && resFromLoaderData(mp.value.loaderData);
      if (fromValue) return fromValue;
      var fromState = mp.value && mp.value.state && resFromLoaderData(mp.value.state.loaderData);
      if (fromState) return fromState;
      return resFromLoaderData(mp.loaderData);
    };
    // \u65E7\u7248\u56FA\u5B9A\u4E24\u5C42\u4ECD\u4F18\u5148\uFF1B\u65B0\u7248 CSR \u7684\u6570\u636E\u7531 React Router DataRouterStateContext \u6301\u6709\uFF0C
    // \u4ECE\u9875\u9762 DOM \u7684 fiber \u6709\u9650\u5411\u4E0A\u67E5\u627E Provider.value.loaderData\u3002\u4E0A\u9650\u9632\u6B62\u65E0\u754C\u904D\u5386\u3002
    var resFromNode = function(node){
      if (!node) return null;
      var ks = Object.keys(node), fk = '';
      for (var i = 0; i < ks.length; i++) { if (ks[i].indexOf('__reactFiber$') === 0) { fk = ks[i]; break; } }
      if (!fk) return null;
      var fb = node[fk];
      var mp = fb && fb.return && fb.return.return && fb.return.return.memoizedProps;
      var oldRes = resFromProps(mp);
      if (oldRes) return oldRes;
      for (var depth = 0; fb && depth < 64; depth++, fb = fb.return) {
        var current = resFromProps(fb.memoizedProps);
        if (current) return current;
      }
      return null;
    };
    // \u2460 item.taobao.com(ICE \u6846\u67B6)\u8D70\u5168\u5C40\u6001 __ICE_APP_CONTEXT__\u2026res\u3002
    var ctx = window.__ICE_APP_CONTEXT__;
    var res = ctx && ctx.loaderData && ctx.loaderData.home && ctx.loaderData.home.data && ctx.loaderData.home.data.res;
    // \u2461 detail.tmall.com \u8D70 fiber:\u4F18\u5148\u7528\u56FA\u5B9A\u951A\u70B9 #J_SiteNav(\u6DD8\u5B9D/\u5929\u732B\u901A\u7528\u9876\u90E8\u5BFC\u822A)\u76F4\u63A5\u4E0A\u6EAF,\u7701\u5168\u91CF\u626B\u63CF\u3002
    if (!res || typeof res !== 'object') res = resFromNode(document.getElementById('J_SiteNav'));
    // \u2462 \u951A\u70B9\u4E0D\u5728 / \u7ED3\u6784\u53D8\u52A8 \u2192 fallback \u904D\u5386 #ice-container \u5B50\u6811,\u627E\u7B2C\u4E00\u4E2A\u80FD\u4E0A\u6EAF\u5230 res \u7684\u8282\u70B9\u3002
    if (!res || typeof res !== 'object') {
      try {
        var nodes = document.querySelectorAll('#ice-container *');
        for (var ni = 0; ni < nodes.length && ni < 3000 && !res; ni++) { res = resFromNode(nodes[ni]); }
      } catch (e) { /* fiber \u7ED3\u6784\u53D8\u52A8 / \u8BBF\u95EE\u5931\u8D25 \u2192 \u653E\u5F03\u515C\u5E95 */ }
    }
    if (!res || typeof res !== 'object') return null;
    var item = res.item || {};
    var cvo = res.componentsVO || {};
    var id = item.itemId != null ? String(item.itemId) : '';
    var title = (cvo.titleVO && cvo.titleVO.title && cvo.titleVO.title.title) || (typeof item.title === 'string' ? item.title : '');
    var pageId = '', pageSkuId = '';
    var pageHref = window.location && typeof window.location.href === 'string' ? window.location.href : '';
    try {
      var pageUrl = new URL(pageHref);
      pageId = pageUrl.searchParams.get('id') || '';
      pageSkuId = pageUrl.searchParams.get('skuId') || pageUrl.searchParams.get('skuid') || '';
    } catch (e) {
      var pageIdMatch = pageHref.match(/[?&]id=([0-9]+)/);
      if (pageIdMatch) pageId = pageIdMatch[1];
      var pageSkuIdMatch = pageHref.match(/[?&]skuid=([0-9]+)/i);
      if (pageSkuIdMatch) pageSkuId = pageSkuIdMatch[1];
    }
    // \u5929\u732B\u5C11\u91CF\u6620\u5C04\u5546\u54C1\u7684\u5916\u5C42 URL id \u4E0E\u771F\u5B9E\u5546\u54C1\u6001 itemId \u4E0D\u540C\u3002\u9009\u8FC7\u89C4\u683C\u65F6\u7528 skuId
    // \u5F52\u5C5E\u8BC1\u660E\u6620\u5C04\uFF1B\u9996\u5C4F\u8FD8\u6CA1\u6709 skuId \u65F6\uFF0C\u53EA\u63A5\u53D7\u201C\u672C\u6B21\u4E3B\u6587\u6863\u5BFC\u822A\u5C31\u662F\u5F53\u524D URL id\uFF0C\u4E14
    // document.title \u5305\u542B\u540C\u4E00\u4EFD state \u6807\u9898\u201D\u7684\u7EC4\u5408\u8BC1\u636E\u3002SPA \u5207\u9875\u4E0D\u4F1A\u66F4\u65B0 navigation
    // entry\uFF0C\u56E0\u800C\u65E7 state \u5373\u4F7F\u4ECD\u6302\u5728 Fiber \u4E0A\u4E5F\u4E0D\u80FD\u901A\u8FC7\u8FD9\u6761\u6821\u9A8C\u3002
    var pageSkuMatchesState = false;
    var identitySkus = res.skuBase && Array.isArray(res.skuBase.skus) ? res.skuBase.skus : [];
    if (pageSkuId) {
      for (var identitySkuIndex = 0; identitySkuIndex < identitySkus.length; identitySkuIndex++) {
        var identitySku = identitySkus[identitySkuIndex];
        if (identitySku && identitySku.skuId != null && String(identitySku.skuId) === pageSkuId) {
          pageSkuMatchesState = true;
          break;
        }
      }
    }
    var directNavigationMatchesPage = false;
    try {
      var navigationEntries = window.performance && typeof window.performance.getEntriesByType === 'function'
        ? window.performance.getEntriesByType('navigation') : [];
      var navigationHref = navigationEntries && navigationEntries[0] && typeof navigationEntries[0].name === 'string'
        ? navigationEntries[0].name : '';
      if (navigationHref) {
        var navigationUrl = new URL(navigationHref);
        directNavigationMatchesPage = Boolean(pageId && navigationUrl.searchParams.get('id') === pageId);
      }
    } catch (e) { /* Navigation Timing \u4E0D\u53EF\u7528 \u2192 \u4E0D\u653E\u5BBD\u522B\u540D\u6821\u9A8C */ }
    var compactIdentityTitle = function(value){ return typeof value === 'string' ? value.replace(/\\s+/g, '') : ''; };
    var stateTitleForIdentity = compactIdentityTitle(title);
    var documentTitleForIdentity = compactIdentityTitle(typeof document.title === 'string' ? document.title : '');
    var documentTitleMatchesState = Boolean(stateTitleForIdentity && documentTitleForIdentity.indexOf(stateTitleForIdentity) >= 0);
    var directAliasMatchesState = directNavigationMatchesPage && documentTitleMatchesState;
    if (pageId && id && pageId !== id && !pageSkuMatchesState && !directAliasMatchesState) return null;
    if (!id && !title) return null;
    var norm = function(u){ return typeof u === 'string' && u ? (u.indexOf('//') === 0 ? 'https:' + u : u) : ''; };
    // \u4E3B\u56FE\u8F6E\u64AD:componentsVO.headImageVO.images \u4E3A\u4E3B,\u7F3A\u5931\u6216\u4E3A\u7A7A\u65F6\u56DE\u9000 item.images\u3002\u89C4\u8303\u5316 + \u53BB\u7A7A\u3002
    var headImageVOImages = (cvo.headImageVO && Array.isArray(cvo.headImageVO.images) ? cvo.headImageVO.images : []).map(norm).filter(Boolean);
    var itemImages = (Array.isArray(item.images) ? item.images : []).map(norm).filter(Boolean);
    var images = headImageVOImages.length > 0 ? headImageVOImages : itemImages;
    var mainImage = images.length > 0 ? images[0] : '';
    var mediaKind = function(u){
      var p = String(u || '').split('?')[0].toLowerCase();
      if (p.indexOf('.m3u8') >= 0) return 'hls';
      if (p.endsWith('.mp4') || p.indexOf('.mp4/') >= 0) return 'mp4';
      if (p.endsWith('.webm')) return 'webm';
      if (p.endsWith('.flv')) return 'flv';
      return 'unknown-video';
    };
    var pickVideoUrl = function(v){
      if (typeof v === 'string') return norm(v);
      if (!v || typeof v !== 'object') return '';
      var candidates = [
        v.url, v.videoUrl, v.video_url, v.playUrl, v.play_url, v.video, v.src, v.source,
        v.videoInfo && v.videoInfo.url,
        v.videoInfo && v.videoInfo.videoUrl,
        v.videoInfo && v.videoInfo.playUrl
      ];
      for (var vi = 0; vi < candidates.length; vi++) {
        var vu = norm(candidates[vi]);
        if (vu) return vu;
      }
      return '';
    };
    var pickCover = function(v){
      if (!v || typeof v !== 'object') return '';
      return norm(v.cover || v.coverUrl || v.cover_url || v.poster || v.picUrl || v.image || v.img);
    };
    // \u65B0\u7248\u5929\u732B\u8BE6\u60C5\u9875\u4F1A\u5728\u5546\u54C1\u72B6\u6001\u5C31\u7EEA\u540E\u5355\u72EC\u67E5\u8BE2\u4E91\u89C6\u9891\uFF0C\u5E76\u628A\u7B7E\u540D\u64AD\u653E\u5730\u5740\u5199\u5165 VideoX\u3002
    // \u4F18\u5148\u8BFB\u53D6\u9875\u9762\u5B9E\u9645\u6B63\u5728\u64AD\u653E\u7684\u5730\u5740\uFF1B\u64AD\u653E\u5668\u5C1A\u672A\u5C31\u7EEA\u65F6\u518D\u56DE\u9000\u5546\u54C1\u72B6\u6001\u91CC\u7684\u65E7\u89C6\u9891\u5B57\u6BB5\u3002
    var currentVideoUrl = '';
    try {
      var currentVideo = document.getElementById('videox-video-el');
      currentVideoUrl = norm(currentVideo && currentVideo.src);
    } catch (e) { /* \u64AD\u653E\u5668 DOM \u4E0D\u53EF\u8BBF\u95EE \u2192 \u7EE7\u7EED\u8D70\u65E7\u6570\u636E\u6E90 */ }
    var rawVideos = Array.isArray(item.videos) ? item.videos
      : (item.video ? [item.video] : []);
    var videos = [];
    if (currentVideoUrl) {
      videos.push({ url: currentVideoUrl, kind: mediaKind(currentVideoUrl), title: title, cover: mainImage });
    } else {
      for (var vdi = 0; vdi < rawVideos.length && videos.length < 10; vdi++) {
        var rv = rawVideos[vdi];
        var vurl = pickVideoUrl(rv);
        if (!vurl) continue;
        var vt = rv && typeof rv === 'object' && rv.title ? String(rv.title) : title;
        videos.push({ url: vurl, kind: mediaKind(vurl), title: vt, cover: pickCover(rv) || mainImage });
      }
    }
    // \u4EF7\u683C:\u7528 componentsVO.priceVO(\u9875\u9762\u5C55\u793A\u4EF7)\u3002price=\u4F18\u60E0\u524D/\u539F\u4EF7,extraPrice=\u4FC3\u9500/\u79D2\u6740\u4EF7\u3002
    // (\u65E7\u903B\u8F91\u8BFB skuCore.sku2info[k].price,\u5728 hideOtherPrice \u5546\u54C1\u4E0A\u51E0\u4E4E\u5168\u7A7A \u2192 priceMin/Max \u6052 null\u3002)
    var pNum = function(o){
      if (!o || typeof o !== 'object') return NaN;
      if (o.priceText) { var f = parseFloat(o.priceText); if (!isNaN(f)) return f; }
      if (o.priceMoney) { var m = parseFloat(o.priceMoney); if (!isNaN(m)) return m / 100; }
      return NaN;
    };
    var priceVO = cvo.priceVO || {}, pPrices = [];
    var pp = pNum(priceVO.price); if (!isNaN(pp)) pPrices.push(pp);
    var pe = pNum(priceVO.extraPrice); if (!isNaN(pe)) pPrices.push(pe);
    var priceMin = pPrices.length ? Math.min.apply(null, pPrices) : null;
    var priceMax = pPrices.length ? Math.max.apply(null, pPrices) : null;
    // \u5C5E\u6027 + SKU \u5217\u8868:props.values[].{vid,name,image} \u2192 valueMap;skuBase.skus[].{skuId,propPath} \u62FC SKU\u3002
    var sku2 = (res.skuCore && res.skuCore.sku2info) || {};
    var rawProps = (res.skuBase && Array.isArray(res.skuBase.props)) ? res.skuBase.props : [];
    var props = [], valueMap = {};
    rawProps.forEach(function(pr){
      if (!pr || !pr.name) return;
      var vals = [], rv = pr.values;
      var pid = pr.pid != null ? String(pr.pid) : '';
      var propName = String(pr.name);
      var collect = function(v){
        if (v && v.name) {
          vals.push(v.name);
          if (v.vid != null) {
            var key = pid + ':' + String(v.vid);
            valueMap[key] = { pid: pid, propertyName: propName, vid: String(v.vid), valueName: String(v.name), image: norm(v.image) };
          }
        }
      };
      if (Array.isArray(rv)) rv.forEach(collect);
      else if (rv && typeof rv === 'object') Object.keys(rv).forEach(function(k){ collect(rv[k]); });
      if (vals.length) props.push({ name: pr.name, values: vals });
    });
    var rawSkus = (res.skuBase && Array.isArray(res.skuBase.skus)) ? res.skuBase.skus : [];
    var skus = [];
    for (var si = 0; si < rawSkus.length; si++) {
      var sk = rawSkus[si];
      if (!sk || sk.skuId == null) continue;
      var propPairs = String(sk.propPath || '').split(';').map(function(seg){
        var parts = seg.split(':');
        return parts.length >= 2 ? { pid: parts[0], vid: parts[1], key: parts[0] + ':' + parts[1] } : null;
      }).filter(Boolean);
      var names = [], img = '', skuProps = [];
      propPairs.forEach(function(pair){
        var m = valueMap[pair.key];
        if (m) {
          if (m.valueName) names.push(m.valueName);
          if (!img && m.image) img = m.image;
          skuProps.push({ pid: m.pid, propertyName: m.propertyName, vid: m.vid, valueName: m.valueName });
        }
      });
      var info = sku2[String(sk.skuId)] || {};
      var price = null, promoPrice = null;
      if (info.price) { var f1 = pNum(info.price); if (!isNaN(f1)) price = f1; }
      if (info.subPrice) { var f2 = pNum(info.subPrice); if (!isNaN(f2)) promoPrice = f2; }
      var quantity = typeof info.quantity === 'number' && isFinite(info.quantity) ? info.quantity : null;
      var quantityText = typeof info.quantityText === 'string' ? info.quantityText : '';
      skus.push({
        skuId: String(sk.skuId),
        name: names.join(' '),
        image: img,
        price: price,
        promoPrice: promoPrice,
        quantity: quantity,
        quantityText: quantityText,
        properties: skuProps
      });
    }
    var skuCount = rawSkus.length || Object.keys(sku2).filter(function(k){ return k && k !== '0'; }).length;
    var rateVO = cvo.rateVO || {}, deliveryVO = cvo.deliveryVO || {}, seller = res.seller || {};
    var shopName = typeof seller.shopName === 'string' ? seller.shopName : '';
    // \u90E8\u5206\u5929\u732B\u56FD\u9645\u5546\u54C1\u4ECD\u4F7F\u7528 detail.tmall.com\u3002\u53EA\u8BFB\u53D6\u9875\u9762\u9876\u90E8\u53EF\u89C1\u7684\u56FD\u9645\u7AD9\u54C1\u724C\u5165\u53E3\uFF1A
    // \u5B83\u5FC5\u987B\u5B9E\u9645\u94FE\u63A5\u5230 tmall.hk\uFF0C\u4E14\u5728\u9996\u5C4F\u9875\u5934\u3002\u5E97\u94FA\u540D\u3001\u5546\u54C1\u6807\u9898\u548C\u641C\u7D22\u53C2\u6570\u90FD\u4E0D\u80FD\u4F5C\u4E3A\u5E73\u53F0\u8EAB\u4EFD\u3002
    var isTmallGlobal = (function(){
      try {
        var anchors = document.querySelectorAll('a[href]');
        for (var ai = 0; ai < anchors.length && ai < 200; ai++) {
          var anchor = anchors[ai];
          var href = anchor && (anchor.getAttribute('href') || anchor.href || '');
          if (!href) continue;
          var host = (pageHref ? new URL(href, pageHref) : new URL(href)).hostname.toLowerCase();
          if (host !== 'tmall.hk' && host.slice(-9) !== '.tmall.hk') continue;
          var rect = typeof anchor.getBoundingClientRect === 'function' ? anchor.getBoundingClientRect() : null;
          if (!rect || (rect.top >= 0 && rect.top < 400 && rect.bottom > 0)) return true;
        }
      } catch (e) { /* \u9875\u9762\u8282\u70B9\u6216 URL \u4E0D\u53EF\u8BFB\u65F6\u4E0D\u731C\u6D4B */ }
      return false;
    })();
    // \u597D\u8BC4\u7387:rateVO.favorableRate \u662F\u5BF9\u8C61 {rateText}(\u65E7\u903B\u8F91\u6309 string \u5224 \u2192 \u6052\u7A7A)\u3002\u517C\u5BB9\u5BF9\u8C61 / \u5B57\u7B26\u4E32\u4E24\u79CD\u5F62\u6001\u3002
    var fr = rateVO.favorableRate, favorableRate = '';
    if (fr && typeof fr === 'object' && typeof fr.rateText === 'string') favorableRate = fr.rateText;
    else if (typeof fr === 'string') favorableRate = fr;
    // \u8BC4\u4EF7\u5173\u952E\u8BCD(rateVO.keywords:\u4E70\u5BB6\u9AD8\u9891\u63D0\u53CA\u6807\u7B7E + \u6B21\u6570) + \u5E97\u94FA\u4E09\u9879\u8BC4\u5206(seller.evaluates) + \u7269\u6D41\u65F6\u6548\u3002
    var reviewKeywords = [];
    if (Array.isArray(rateVO.keywords)) {
      for (var kwi = 0; kwi < rateVO.keywords.length && reviewKeywords.length < 30; kwi++) {
        var kw = rateVO.keywords[kwi];
        if (kw && kw.title) reviewKeywords.push({ title: String(kw.title), count: kw.count != null ? String(kw.count) : '' });
      }
    }
    var shopScores = [];
    if (Array.isArray(seller.evaluates)) {
      for (var evi = 0; evi < seller.evaluates.length; evi++) {
        var ev = seller.evaluates[evi];
        if (ev && ev.title && ev.score != null) shopScores.push({ title: String(ev.title), score: String(ev.score).trim() });
      }
    }
    var deliveryAging = typeof deliveryVO.agingDesc === 'string' ? deliveryVO.agingDesc : '';
    // \u9996\u8BC4\u6B63\u6587(rateVO.group.items:\u9996\u5C4F\u6E32\u67D3\u7684\u51E0\u6761\u771F\u5B9E\u8BC4\u4EF7,\u542B\u4E70\u7684\u578B\u53F7) + \u670D\u52A1\u4FDD\u969C(services.allServices)\u3002
    var reviewSamples = [];
    if (rateVO.group && Array.isArray(rateVO.group.items)) {
      for (var rsi = 0; rsi < rateVO.group.items.length && reviewSamples.length < 5; rsi++) {
        var rit = rateVO.group.items[rsi];
        if (rit && typeof rit.content === 'string' && rit.content) {
          reviewSamples.push({ content: String(rit.content), sku: typeof rit.skuInfo === 'string' ? rit.skuInfo : '' });
        }
      }
    }
    var serviceTags = [];
    if (res.services && Array.isArray(res.services.allServices)) {
      for (var svi = 0; svi < res.services.allServices.length && serviceTags.length < 12; svi++) {
        var sv = res.services.allServices[svi];
        var svn = sv && (sv.name || sv.title);
        if (svn) serviceTags.push(String(svn));
      }
    }
    // \u7C7B\u76EE\u540D\u79F0\u4ECD\u53D6\u8BE6\u60C5\u6570\u636E\uFF0CID \u4F18\u5148\u7528\u9875\u9762\u57CB\u70B9\u7684\u53F6\u5B50\u7C7B\u76EE\u3002
    var categoryName = (typeof item.categoryName === 'string' && item.categoryName) ? item.categoryName
      : (res.category && typeof res.category.name === 'string' ? res.category.name : '');
    var readCategoryId = function(value){
      var text = typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
      return /^[0-9]+$/.test(text) && /[1-9]/.test(text) ? text : '';
    };
    var beaconCategoryId = '';
    try {
      var exparams = document.getElementById('tb-beacon-aplus')?.getAttribute('exparams');
      var categoryPair = exparams && new URLSearchParams(exparams).get('category');
      // category \u7684\u7B2C\u4E8C\u6BB5\u662F\u53F6\u5B50\u7C7B\u76EE\uFF0C\u7B2C\u4E00\u6BB5\u4E0D\u80FD\u4EE3\u66FF\u5B83\u3002
      beaconCategoryId = readCategoryId(categoryPair && categoryPair.split('_')[1]);
    } catch (e) { /* \u57CB\u70B9\u4E0D\u53EF\u8BFB\u65F6\u7EE7\u7EED\u4F7F\u7528\u8BE6\u60C5\u6570\u636E */ }
    var categoryId = beaconCategoryId || readCategoryId(item.categoryId) || readCategoryId(item.catId)
      || readCategoryId(cvo.xsRedPacketParamVO?.xsRedPocketParams?.leafCategory);
    // \u95EE\u5927\u5BB6\u6570\u91CF:\u9875\u9762 JS \u521D\u59CB\u6001\u4E0D\u542B\u6B64\u6570,\u4F46\u300C\u67E5\u770B\u5168\u90E8\u95EE\u7B54\u300D\u6A21\u5757\u6E32\u67D3\u540E DOM \u6807\u9898\u5199\u4F5C"\u95EE\u5927\u5BB6\xB7122"\u3002
    // \u76F4\u63A5\u8BFB DOM(\u96F6\u8BF7\u6C42);\u6A21\u5757\u61D2\u52A0\u8F7D\u672A\u6E32\u67D3\u65F6\u53D6\u4E0D\u5230 \u2192 null(\u8D44\u6E90\u5361\u6309\u9700\u91C7\u96C6\u65F6\u4ECD\u53EF\u8865)\u3002
    var qaCount = (function(){
      try {
        var el = document.querySelector('[class*="askAnswerTitle--"]');
        if (!el) return null;
        var t = (el.textContent || '').replace(/\\s/g, '');
        var m = t.match(/(\\d+(?:\\.\\d+)?)(\u4E07)?/);
        if (!m) return null;
        var n = parseFloat(m[1]);
        if (m[2]) n = Math.round(n * 10000);
        return Number.isSafeInteger(n) && n >= 0 ? n : null;
      } catch (e) { return null; }
    })();
    return {
      itemId: id,
      title: title,
      mainImage: mainImage,
      images: images,
      videos: videos,
      categoryName: categoryName,
      categoryId: categoryId,
      salesDesc: (cvo.titleVO && cvo.titleVO.salesDesc) || item.vagueSellCount || '',
      priceMin: priceMin,
      priceMax: priceMax,
      skuCount: skuCount,
      props: props,
      skus: skus,
      rateCount: rateVO.totalCount != null ? String(rateVO.totalCount) : '',
      favorableRate: favorableRate,
      questionCount: qaCount,
      shopName: shopName,
      freight: typeof deliveryVO.freight === 'string' ? deliveryVO.freight : '',
      deliveryFrom: typeof deliveryVO.deliveryFromAddr === 'string' ? deliveryVO.deliveryFromAddr : '',
      deliveryAging: deliveryAging,
      reviewKeywords: reviewKeywords,
      shopScores: shopScores,
      reviewSamples: reviewSamples,
      serviceTags: serviceTags,
      isTmallGlobal: isTmallGlobal
    };
  } catch (e) { return null; }
})()`;
var TAOBAO_DESC_IMAGE_DOM_EXTRACT_JS = `(function(){
  try {
    var content = document.getElementById('imageTextInfo-content');
    if (!content) return { descImages: [] };
    var nodes = content.querySelectorAll('img');
    var images = [];
    var seen = {};
    for (var i = 0; i < nodes.length; i++) {
      var raw = nodes[i].getAttribute('data-src') || nodes[i].getAttribute('src') || '';
      raw = String(raw).trim();
      if (!raw) continue;
      var url = raw.indexOf('//') === 0 ? 'https:' + raw : raw;
      if (url.indexOf('https://') !== 0 && url.indexOf('http://') !== 0) continue;
      try {
        var parsed = new URL(url);
        if (parsed.hostname === 'g.alicdn.com' && parsed.pathname === '/s.gif') continue;
      } catch (e) { continue; }
      if (seen[url]) continue;
      seen[url] = true;
      images.push(url);
    }
    return { descImages: images };
  } catch (e) {
    return { descImages: [] };
  }
})()`;
var TAOBAO_QA_COUNT_READY_JS = `(()=>{const e=document.querySelector('[class*="askAnswerTitle--"]');return !!(e&&/\\d/.test(e.textContent||''))})()`;

// packages/tx/taobao/detail/collectors/review-browse.ts
var import_plugins7 = require("@dabi/plugins");
var REVIEW_SESSION_KEY = "taobaoCommentApi";
var REVIEW_PAGE_SIZE = 20;
var REVIEW_CLOSE_SELECTOR = '[class*="detailContentClassName"] [class*="closeWrap"]';
var REVIEW_ENTRY_SELECTOR = '[class*="ShowButton"], [class*="footer"] [class*="ShowButton"]';
var PREPARE_REVIEW_VIEWPORT = `()=>{
  if(window.scrollX<=0)return false;
  const width=window.innerWidth;
  const height=window.innerHeight;
  const entry=document.querySelector(${JSON.stringify(REVIEW_ENTRY_SELECTOR)});
  const rect=entry?.getBoundingClientRect();
  const horizontalVisible=rect&&rect.width>0&&rect.left>=0&&rect.right<=width;
  if(horizontalVisible&&rect.top>=8&&rect.bottom<=height-8)return false;
  const horizontalClipped=rect&&rect.width>0&&!horizontalVisible;
  let nestedScroll=false;
  for(let node=document.elementFromPoint(width/2,height/2);node&&node!==document.body&&node!==document.documentElement;node=node.parentElement){
    const style=getComputedStyle(node);
    if(/^(auto|scroll)$/.test(style.overflowY)&&node.scrollHeight>node.clientHeight+1){nestedScroll=true;break}
  }
  if(!horizontalClipped&&!nestedScroll)return false;
  window.scrollTo({left:0,top:window.scrollY,behavior:'instant'});
  return true;
}`;
function mapCapturedReviewRows(captured, itemId) {
  return captured.map((row) => row.raw).filter((raw) => raw != null && typeof raw === "object").map((raw) => normalizeReview(raw, itemId, 0));
}
function buildReviewBrowseScript(limitTotal) {
  return {
    id: "__inline:taobao-review-browse",
    platform: "taobao",
    name: "\u6DD8\u7CFB \xB7 \u8BC4\u4EF7\u6A21\u62DF\u6D4F\u89C8\u91C7\u96C6(\u5185\u8054)",
    steps: [
      {
        id: "captureReviewApi",
        description: "\u51C6\u5907\u91C7\u96C6\u8BC4\u4EF7\u6570\u636E",
        action: "sessionCapture",
        timeout: 3e3,
        params: {
          sessionList: [
            {
              sessionKey: REVIEW_SESSION_KEY,
              urlIncludes: ["/h5/mtop.taobao.rate.detaillist.get/"],
              valueKey: [{ name: "raw", path: "data.rateList[]" }],
              hasNextKey: "data.hasNext"
            }
          ]
        }
      },
      {
        id: "assertLoggedIn",
        description: "\u6821\u9A8C\u5F53\u524D\u9875\u9762\u5DF2\u767B\u5F55",
        action: "assertPageState",
        timeout: 1e4,
        params: {
          failWhen: [
            { type: "url", includes: "login.taobao.com" },
            { type: "url", includes: "login.tmall.com" },
            { type: "exist", selector: "#fm-login-id" }
          ],
          errorCode: "AUTH_REQUIRED",
          errorMessage: "\u5F53\u524D\u6DD8\u5B9D/\u5929\u732B\u9875\u9762\u672A\u767B\u5F55\uFF0C\u8BF7\u5148\u767B\u5F55\u540E\u518D\u91CD\u8BD5"
        }
      },
      {
        id: "assertNotBlocked",
        description: "\u6821\u9A8C\u5F53\u524D\u9875\u9762\u672A\u88AB\u98CE\u63A7\u62E6\u622A",
        action: "assertPageState",
        timeout: 1e4,
        params: {
          failWhen: [
            { type: "exist", selector: "#baxia-punish .captcha-tips" },
            { type: "exist", selector: "#baxia-punish .warnning-text" },
            { type: "exist", selector: "#nocaptcha" },
            { type: "exist", selector: "#nc_1_wrapper" },
            { type: "exist", selector: ".nc-container .nc_scale" },
            { type: "text", value: "\u8BF7\u62D6\u52A8\u4E0B\u65B9\u6ED1\u5757\u5B8C\u6210\u9A8C\u8BC1" },
            { type: "text", value: "\u901A\u8FC7\u9A8C\u8BC1\u4EE5\u786E\u4FDD\u6B63\u5E38\u8BBF\u95EE" }
          ],
          errorCode: "RISK_CAPTCHA",
          errorMessage: "\u5F53\u524D\u6DD8\u5B9D/\u5929\u732B\u9875\u9762\u89E6\u53D1\u98CE\u63A7\u6ED1\u5757\u9A8C\u8BC1\uFF0C\u8BF7\u5148\u5B8C\u6210\u9A8C\u8BC1\u540E\u518D\u91CD\u8BD5"
        }
      },
      {
        id: "dismissPromotionPopup",
        description: "\u5173\u95ED\u8425\u9500\u5F39\u7A97\uFF08\u4E0D\u5B58\u5728\u5219\u8DF3\u8FC7\uFF09",
        action: "click",
        timeout: 5e3,
        timeoutMode: "continue",
        target: {
          selector: '[class*="redpacketItemClose"], [class*="popMask"] ~ [class*="closeBtn"], [class*="popMask"] ~ * [class*="closeBtn"], [class*="index_module_closeButton__"]'
        }
      },
      {
        id: "prepareReviewViewport",
        description: "\u51C6\u5907\u8BC4\u4EF7\u533A\u57DF",
        action: "execute",
        params: { fn: PREPARE_REVIEW_VIEWPORT, saveAs: "reviewViewportAdjusted" }
      },
      {
        id: "scrollToReviewEntry",
        description: "\u9010\u6B65\u6EDA\u52A8\u76F4\u5230\u300C\u67E5\u770B\u5168\u90E8\u8BC4\u4EF7\u300D\u6309\u94AE\u51FA\u73B0\uFF08\u89E6\u53D1\u61D2\u52A0\u8F7D\uFF09",
        action: "scroll",
        timeout: 35e3,
        params: { maxScrollAttempts: 5, restoreTopOnNotFound: true },
        target: { selector: REVIEW_ENTRY_SELECTOR }
      },
      {
        id: "openReviewDrawer",
        description: "\u70B9\u51FB\u300C\u67E5\u770B\u5168\u90E8\u8BC4\u4EF7\u300D\u5E76\u786E\u8BA4\u8BC4\u8BBA\u62BD\u5C49\u51FA\u73B0",
        action: "click",
        when: "scrollToReviewEntryFound",
        timeout: 6e4,
        timeoutMode: "continue",
        target: { selector: REVIEW_ENTRY_SELECTOR }
      },
      {
        id: "scrollReviewDrawer",
        description: "\u8BC4\u8BBA\u62BD\u5C49\u5185\u6EDA\u52A8\u52A0\u8F7D\u6570\u636E",
        action: "scrollForSession",
        when: "scrollToReviewEntryFound",
        timeoutMode: "continue",
        params: {
          sessionKey: REVIEW_SESSION_KEY,
          // limitTotal=min(200,总数)。退出靠引擎四条逻辑路径(够数/停滞/超时),滚动幅度引擎按
          // 容器剩余距离自适应,不写死 px(含视频/不含视频页高不一也不卡)。
          limitTotal
        },
        target: { selector: '[class*="detailContentClassName"] [class*="Comment"] [class*="comments"]' }
      },
      {
        id: "closeReviewDrawer",
        description: "\u5173\u95ED\u8BC4\u8BBA\u62BD\u5C49",
        action: "click",
        when: "scrollToReviewEntryFound",
        timeout: 15e3,
        timeoutMode: "continue",
        target: { selector: REVIEW_CLOSE_SELECTOR }
      }
    ]
  };
}
function buildReviewCloseScript() {
  return {
    id: "__inline:taobao-review-close",
    platform: "taobao",
    name: "\u6DD8\u7CFB \xB7 \u5173\u95ED\u8BC4\u4EF7\u62BD\u5C49(\u5185\u8054)",
    steps: [
      {
        id: "detectReviewDrawer",
        description: "\u68C0\u67E5\u8BC4\u4EF7\u62BD\u5C49\u662F\u5426\u6253\u5F00",
        action: "execute",
        params: {
          fn: `()=>{const el=document.querySelector(${JSON.stringify(REVIEW_CLOSE_SELECTOR)});if(!el)return false;const rect=el.getBoundingClientRect();const style=getComputedStyle(el);return rect.width>0&&rect.height>0&&style.display!=='none'&&style.visibility!=='hidden'}`,
          saveAs: "reviewDrawerOpen"
        }
      },
      {
        id: "closeReviewDrawer",
        description: "\u5173\u95ED\u8BC4\u4EF7\u62BD\u5C49",
        action: "click",
        when: "execute_reviewDrawerOpen",
        timeout: 15e3,
        target: { selector: REVIEW_CLOSE_SELECTOR }
      }
    ]
  };
}
async function closeReviewDrawerAfterCancellation(itemId, sourceUrl) {
  try {
    await (0, import_plugins7.runAutomationScript)(buildReviewCloseScript(), {});
  } catch (cause) {
    console.error("[taobao-social] failed to close review drawer after cancellation", {
      itemId,
      sourceUrl,
      cause
    });
    const error = new Error("\u505C\u6B62\u91C7\u96C6\u540E\u5173\u95ED\u8BC4\u4EF7\u62BD\u5C49\u5931\u8D25");
    error.errorCode = "CANCEL_CLEANUP_FAILED";
    error.cause = cause;
    throw error;
  }
}
async function readReviewTotal(itemId) {
  try {
    const value = await (0, import_plugins7.evalPage)(TAOBAO_DETAIL_EXTRACT_JS);
    if (!value || typeof value !== "object") return null;
    const data = value;
    if (String(data.itemId ?? "") !== itemId) return null;
    const raw = data.rateCount;
    if (typeof raw !== "number" && typeof raw !== "string") return null;
    if (typeof raw === "string" && !raw.trim()) return null;
    const count = Number(raw);
    return Number.isSafeInteger(count) && count >= 0 ? count : null;
  } catch {
    return null;
  }
}
async function collectTaobaoReviewsByBrowsing(options, onProgress, signal) {
  throwIfSocialCollectionCancelled(signal);
  const itemId = options.itemId;
  const sourceUrl = String(await (0, import_plugins7.evalPage)("location.href").catch(() => ""));
  const total = await readReviewTotal(itemId);
  throwIfSocialCollectionCancelled(signal);
  if (total === 0) {
    return {
      kind: "review",
      itemId,
      rows: [],
      diagnostics: { sourceUrl, maxPages: 0, pageSize: REVIEW_PAGE_SIZE, total: 0, fetchedPages: [], failedPages: [] }
    };
  }
  const collectLimit = options.limit ?? TAOBAO_REVIEW_DEFAULT_LIMIT;
  const limitTotal = total != null ? Math.min(collectLimit, total) : collectLimit;
  const maxPages = Math.ceil(limitTotal / REVIEW_PAGE_SIZE);
  console.log("[taobao-social] review collect start", { itemId, sourceUrl, pageTotal: total, collectLimit, limitTotal });
  onProgress?.({
    step: 0,
    total: 0,
    action: "scrollForSession",
    sessionKey: REVIEW_SESSION_KEY,
    count: 0,
    limitTotal,
    progress: 0
  });
  const script = buildReviewBrowseScript(limitTotal);
  try {
    const { sessions } = await (0, import_plugins7.runAutomationScript)(script, {}, {
      signal,
      onProgress: (progress) => {
        if (progress.sessionKey === REVIEW_SESSION_KEY) onProgress?.(progress);
      }
    });
    const captured = sessions[REVIEW_SESSION_KEY] ?? [];
    const normalized = mapCapturedReviewRows(captured, itemId);
    const rows = normalized.slice(0, collectLimit);
    console.log("[taobao-social] review collect done", { itemId, pageTotal: total, limitTotal, captured: captured.length, rows: rows.length });
    return {
      kind: "review",
      itemId,
      rows,
      diagnostics: {
        sourceUrl,
        maxPages,
        pageSize: REVIEW_PAGE_SIZE,
        total: total ?? void 0,
        fetchedPages: [],
        failedPages: []
      }
    };
  } catch (err) {
    const code = typeof err.errorCode === "string" ? err.errorCode : "MTOP_REVIEW_FAILED";
    const message = err instanceof Error ? err.message : String(err);
    if (code === "ACTION_CANCELLED") {
      console.info("[taobao-social] review-browse cancelled", { itemId, sourceUrl });
      await closeReviewDrawerAfterCancellation(itemId, sourceUrl);
    } else {
      console.error("[taobao-social] review-browse failed", { itemId, sourceUrl, code, message });
    }
    return {
      kind: "review",
      itemId,
      rows: [],
      diagnostics: {
        sourceUrl,
        maxPages,
        pageSize: REVIEW_PAGE_SIZE,
        total: total ?? void 0,
        fetchedPages: [],
        failedPages: [{ pageNo: 1, code, message }]
      }
    };
  }
}

// packages/tx/taobao/detail/collectors/qa-browse.ts
var import_plugins8 = require("@dabi/plugins");
var QA_SESSION_KEY = "taobaoAskAnswerApi";
var QA_PAGE_SIZE = 10;
var QA_ENTRY_SELECTOR = '[class*="bottomBtnWrap"] > [class*="bottomBtn"], [class*="bottomBtn--"]';
var QA_DRAWER_SELECTOR = '[class*="AskAnswersWrap--"], [class*="AskAnswersWrap"]';
var QA_CONTENT_SELECTOR = '[class*="AskAnswersWrap--"] [class*="ContentArea--"], [class*="AskAnswersWrap"] [class*="ContentArea"], [class*="AskAnswersWrap--"], [class*="AskAnswersWrap"]';
var QA_CLOSE_SELECTOR = '[class*="leftDrawer"] [class*="closeWrap"], [class*="AskAnswersWrap"] [class*="closeWrap"], [class*="leftDrawer"] [class*="close"], [class*="AskAnswersWrap"] [class*="close"]';
function str(value) {
  if (value == null) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "";
}
function asRecord3(value) {
  return value && typeof value === "object" ? value : {};
}
function qaRowKey(row) {
  return row.questionId || `${row.question}
${row.firstAnswer}`;
}
function mergeQaRows(domRows, capturedRows, limitTotal) {
  const seen = /* @__PURE__ */ new Set();
  const rows = [];
  for (const row of [...domRows, ...capturedRows]) {
    const key = qaRowKey(row);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    rows.push(row);
    if (rows.length >= limitTotal) break;
  }
  return rows;
}
function mapCapturedQaRows(captured, itemId) {
  return captured.map((row) => asRecord3(row.raw)).filter((raw) => str(raw.questionId) || str(raw.questionTitle)).map((raw) => {
    const answers = Array.isArray(raw.topAnswerList) ? raw.topAnswerList.map(asRecord3) : [];
    const first = answers[0] ?? {};
    return {
      itemId,
      pageNo: 0,
      questionId: str(raw.questionId),
      questionTime: str(raw.gmtCreate),
      question: str(raw.questionTitle),
      firstAnswer: str(first.answerTitle) || str(first.title),
      firstAnswerUser: str(first.userNick) || str(first.nick),
      firstAnswerTime: str(first.gmtCreate) || str(first.createTime),
      allAnswers: answers.map((a) => str(a.answerTitle) || str(a.title)).filter(Boolean)
    };
  });
}
function buildQaBrowseScript(limitTotal) {
  return {
    id: "__inline:taobao-qa-browse",
    platform: "taobao",
    name: "\u6DD8\u7CFB \xB7 \u95EE\u5927\u5BB6\u6A21\u62DF\u6D4F\u89C8\u91C7\u96C6(\u5185\u8054)",
    steps: [
      {
        id: "captureQaApi",
        description: "\u51C6\u5907\u91C7\u96C6\u95EE\u5927\u5BB6\u6570\u636E",
        action: "sessionCapture",
        timeout: 3e3,
        params: {
          sessionList: [
            {
              sessionKey: QA_SESSION_KEY,
              urlIncludes: ["/h5/mtop.taobao.wdj.list.merge.search/"],
              valueKey: [{ name: "raw", path: "data.questionList[]" }],
              hasNextKey: "data.hasNext"
            }
          ]
        }
      },
      {
        id: "assertLoggedIn",
        description: "\u6821\u9A8C\u5F53\u524D\u9875\u9762\u5DF2\u767B\u5F55",
        action: "assertPageState",
        timeout: 1e4,
        params: {
          failWhen: [
            { type: "url", includes: "login.taobao.com" },
            { type: "url", includes: "login.tmall.com" },
            { type: "exist", selector: "#fm-login-id" }
          ],
          errorCode: "AUTH_REQUIRED",
          errorMessage: "\u5F53\u524D\u6DD8\u5B9D/\u5929\u732B\u9875\u9762\u672A\u767B\u5F55\uFF0C\u8BF7\u5148\u767B\u5F55\u540E\u518D\u91CD\u8BD5"
        }
      },
      {
        id: "assertNotBlocked",
        description: "\u6821\u9A8C\u5F53\u524D\u9875\u9762\u672A\u88AB\u98CE\u63A7\u62E6\u622A",
        action: "assertPageState",
        timeout: 1e4,
        params: {
          failWhen: [
            { type: "exist", selector: "#baxia-punish .captcha-tips" },
            { type: "exist", selector: "#baxia-punish .warnning-text" },
            { type: "exist", selector: "#nocaptcha" },
            { type: "exist", selector: "#nc_1_wrapper" },
            { type: "exist", selector: ".nc-container .nc_scale" },
            { type: "text", value: "\u8BF7\u62D6\u52A8\u4E0B\u65B9\u6ED1\u5757\u5B8C\u6210\u9A8C\u8BC1" },
            { type: "text", value: "\u901A\u8FC7\u9A8C\u8BC1\u4EE5\u786E\u4FDD\u6B63\u5E38\u8BBF\u95EE" }
          ],
          errorCode: "RISK_CAPTCHA",
          errorMessage: "\u5F53\u524D\u6DD8\u5B9D/\u5929\u732B\u9875\u9762\u89E6\u53D1\u98CE\u63A7\u6ED1\u5757\u9A8C\u8BC1\uFF0C\u8BF7\u5148\u5B8C\u6210\u9A8C\u8BC1\u540E\u518D\u91CD\u8BD5"
        }
      },
      {
        id: "dismissPromotionPopup",
        description: "\u5173\u95ED\u8425\u9500\u5F39\u7A97\uFF08\u4E0D\u5B58\u5728\u5219\u8DF3\u8FC7\uFF09",
        action: "click",
        timeout: 5e3,
        timeoutMode: "continue",
        target: {
          selector: '[class*="redpacketItemClose"], [class*="popMask"] ~ [class*="closeBtn"], [class*="popMask"] ~ * [class*="closeBtn"], [class*="index_module_closeButton__"]'
        }
      },
      {
        id: "scrollToQaEntry",
        description: "\u9010\u6B65\u6EDA\u52A8\u76F4\u5230\u300C\u67E5\u770B\u5168\u90E8\u95EE\u7B54\u300D\u6309\u94AE\u51FA\u73B0\uFF08\u89E6\u53D1\u61D2\u52A0\u8F7D\uFF09",
        action: "scroll",
        timeout: 35e3,
        params: { maxScrollAttempts: 5, restoreTopOnNotFound: true },
        target: { selector: QA_ENTRY_SELECTOR }
      },
      {
        id: "openQaDrawer",
        description: "\u70B9\u51FB\u300C\u67E5\u770B\u5168\u90E8\u95EE\u7B54\u300D\u5E76\u786E\u8BA4\u95EE\u7B54\u62BD\u5C49\u51FA\u73B0",
        action: "click",
        when: "scrollToQaEntryFound",
        timeout: 15e3,
        timeoutMode: "continue",
        target: { selector: QA_ENTRY_SELECTOR }
      },
      {
        id: "waitQaDrawer",
        description: "\u7B49\u5F85\u95EE\u5927\u5BB6\u62BD\u5C49\u5185\u5BB9\u6E32\u67D3",
        action: "waitForElement",
        when: "scrollToQaEntryFound",
        timeout: 8e3,
        target: { selector: QA_DRAWER_SELECTOR }
      },
      {
        id: "scrollQaDrawer",
        description: "\u95EE\u7B54\u62BD\u5C49\u5185\u6EDA\u52A8\u52A0\u8F7D\u6570\u636E",
        action: "scrollForSession",
        when: "scrollToQaEntryFound",
        timeoutMode: "continue",
        params: {
          sessionKey: QA_SESSION_KEY,
          // 同评价:limitTotal=min(100,总数),退出靠引擎四条逻辑路径,滚动幅度自适应。
          limitTotal
        },
        target: { selector: QA_CONTENT_SELECTOR }
      },
      {
        id: "closeQaDrawer",
        description: "\u5173\u95ED\u95EE\u7B54\u62BD\u5C49",
        action: "click",
        when: "scrollToQaEntryFound",
        timeout: 15e3,
        timeoutMode: "continue",
        target: { selector: QA_CLOSE_SELECTOR }
      }
    ]
  };
}
function buildQaOpenScript() {
  return {
    ...buildQaBrowseScript(QA_PAGE_SIZE),
    id: "__inline:taobao-qa-open",
    name: "\u6DD8\u7CFB \xB7 \u6253\u5F00\u95EE\u5927\u5BB6\u62BD\u5C49(\u5185\u8054)",
    steps: buildQaBrowseScript(QA_PAGE_SIZE).steps.filter((step) => step.id !== "scrollQaDrawer" && step.id !== "closeQaDrawer")
  };
}
function buildQaScrollOpenedScript(limitTotal) {
  return {
    id: "__inline:taobao-qa-scroll-opened",
    platform: "taobao",
    name: "\u6DD8\u7CFB \xB7 \u95EE\u5927\u5BB6\u5DF2\u6253\u5F00\u540E\u6EDA\u52A8\u91C7\u96C6(\u5185\u8054)",
    steps: [
      {
        id: "captureQaApi",
        description: "\u51C6\u5907\u91C7\u96C6\u95EE\u5927\u5BB6\u6570\u636E",
        action: "sessionCapture",
        timeout: 3e3,
        params: {
          sessionList: [
            {
              sessionKey: QA_SESSION_KEY,
              urlIncludes: ["/h5/mtop.taobao.wdj.list.merge.search/"],
              valueKey: [{ name: "raw", path: "data.questionList[]" }],
              hasNextKey: "data.hasNext"
            }
          ]
        }
      },
      {
        id: "scrollQaDrawer",
        description: "\u95EE\u7B54\u62BD\u5C49\u5185\u6EDA\u52A8\u52A0\u8F7D\u6570\u636E",
        action: "scrollForSession",
        timeoutMode: "continue",
        params: {
          sessionKey: QA_SESSION_KEY,
          limitTotal
        },
        target: { selector: QA_CONTENT_SELECTOR }
      },
      {
        id: "closeQaDrawer",
        description: "\u5173\u95ED\u95EE\u7B54\u62BD\u5C49",
        action: "click",
        timeout: 15e3,
        timeoutMode: "continue",
        target: { selector: QA_CLOSE_SELECTOR }
      }
    ]
  };
}
function buildQaCloseScript() {
  return {
    id: "__inline:taobao-qa-close",
    platform: "taobao",
    name: "\u6DD8\u7CFB \xB7 \u5173\u95ED\u95EE\u5927\u5BB6\u62BD\u5C49(\u5185\u8054)",
    steps: [
      {
        id: "detectQaDrawer",
        description: "\u68C0\u67E5\u95EE\u5927\u5BB6\u62BD\u5C49\u662F\u5426\u6253\u5F00",
        action: "execute",
        params: {
          fn: `()=>{const el=document.querySelector(${JSON.stringify(QA_CLOSE_SELECTOR)});if(!el)return false;const rect=el.getBoundingClientRect();const style=getComputedStyle(el);return rect.width>0&&rect.height>0&&style.display!=='none'&&style.visibility!=='hidden'}`,
          saveAs: "qaDrawerOpen"
        }
      },
      {
        id: "closeQaDrawer",
        description: "\u5173\u95ED\u95EE\u7B54\u62BD\u5C49",
        action: "click",
        when: "execute_qaDrawerOpen",
        timeout: 15e3,
        target: { selector: QA_CLOSE_SELECTOR }
      }
    ]
  };
}
async function closeQaDrawerAfterCancellation(itemId, sourceUrl) {
  try {
    await (0, import_plugins8.runAutomationScript)(buildQaCloseScript(), {});
  } catch (cause) {
    console.error("[taobao-social] failed to close qa drawer after cancellation", {
      itemId,
      sourceUrl,
      cause
    });
    const error = new Error("\u505C\u6B62\u91C7\u96C6\u540E\u5173\u95ED\u95EE\u5927\u5BB6\u62BD\u5C49\u5931\u8D25");
    error.errorCode = "CANCEL_CLEANUP_FAILED";
    error.cause = cause;
    throw error;
  }
}
var TAOBAO_QA_PREFLIGHT_JS = `(function(){
  var data = ${TAOBAO_DETAIL_EXTRACT_JS};
  if (!data) return null;
  return {
    itemId: data.itemId,
    total: data.questionCount,
    ready: document.readyState === 'complete',
    hasModule: Boolean(document.querySelector('[class*="askAnswerTitle--"], [class*="askAnswer"]')),
    hasEntry: Array.from(document.querySelectorAll('${QA_ENTRY_SELECTOR}')).some(function(el){
      return /\u67E5\u770B\u5168\u90E8\u95EE\u7B54|\u67E5\u770B\u5168\u90E8\u63D0\u95EE|\u95EE\u5927\u5BB6/.test(el.textContent || '');
    })
  };
})()`;
async function readQaPreflight(itemId) {
  const value = asRecord3(await (0, import_plugins8.evalPage)(TAOBAO_QA_PREFLIGHT_JS).catch(() => null));
  if (value.itemId !== itemId || typeof value.ready !== "boolean" || typeof value.hasModule !== "boolean" || typeof value.hasEntry !== "boolean") {
    throw Object.assign(new Error("\u95EE\u5927\u5BB6\u9875\u9762\u72B6\u6001\u672A\u786E\u8BA4"), { errorCode: "QA_PAGE_NOT_READY" });
  }
  const raw = value.total;
  const n = typeof raw === "number" || typeof raw === "string" && raw.trim() ? Number(raw) : NaN;
  return {
    total: Number.isSafeInteger(n) && n >= 0 ? n : null,
    ready: value.ready,
    hasModule: value.hasModule,
    hasEntry: value.hasEntry
  };
}
async function readQaDomRows(itemId, limit) {
  if (limit <= 0) return [];
  try {
    const rows = await (0, import_plugins8.evalPage)(`(function(itemId, limit){
      function clean(value) {
        return value == null ? '' : String(value).replace(/\\s+/g, ' ').trim();
      }
      function cleanQaText(value) {
        return clean(value).replace(/^[\u95EE\u7B54]\\s*[\uFF1A:]?\\s*/, '').trim();
      }
      function isQuestionLabel(text) {
        return /^\u95EE[\uFF1A:]?$/.test(text);
      }
      function isAnswerLabel(text) {
        return /^\u7B54[\uFF1A:]?$/.test(text);
      }
      function looksLikeQuestion(text) {
        return /[?\uFF1F]$/.test(text) || /\u5417$/.test(text) || /\u5462$/.test(text) || /\u5982\u4F55/.test(text) || /\u600E\u4E48/.test(text);
      }
      function unique(values) {
        var out = [];
        var seen = {};
        for (var i = 0; i < values.length; i++) {
          var text = cleanQaText(values[i]);
          if (!text || seen[text]) continue;
          seen[text] = true;
          out.push(text);
        }
        return out;
      }
      function textsBySelectors(root, selectors) {
        var values = [];
        for (var i = 0; i < selectors.length; i++) {
          var nodes = root.querySelectorAll(selectors[i]);
          for (var j = 0; j < nodes.length; j++) {
            var text = clean(nodes[j].textContent);
            if (text && text.length <= 180) values.push(text);
          }
        }
        return unique(values);
      }
      function leafTexts(root) {
        var values = [];
        var nodes = root.querySelectorAll('*');
        for (var i = 0; i < nodes.length; i++) {
          if (nodes[i].children && nodes[i].children.length) continue;
          var text = clean(nodes[i].textContent);
          if (!text || text.length > 180) continue;
          if (/^\u95EE\u5927\u5BB6/.test(text) || /\u67E5\u770B\u5168\u90E8\u95EE\u7B54/.test(text) || /^\\d+$/.test(text) || text === '\xB7') continue;
          values.push(text);
        }
        return unique(values);
      }
      function qaLeafTexts(root) {
        var values = [];
        var nodes = root.querySelectorAll('*');
        for (var i = 0; i < nodes.length; i++) {
          if (nodes[i].children && nodes[i].children.length) continue;
          var text = clean(nodes[i].textContent);
          if (!text || text.length > 180) continue;
          if (/^\u95EE\u5927\u5BB6/.test(text) || /\u67E5\u770B\u5168\u90E8\u95EE\u7B54/.test(text) || /^\\d+$/.test(text) || text === '\xB7') continue;
          values.push(text);
        }
        return values;
      }
      function markerRows(root) {
        var leaves = qaLeafTexts(root);
        var rows = [];
        var current = null;
        function pushCurrent() {
          if (!current) return;
          if (!current.question && !current.firstAnswer) return;
          rows.push(current);
        }
        for (var i = 0; i < leaves.length; i++) {
          var text = clean(leaves[i]);
          var questionMatch = text.match(/^\u95EE[\uFF1A:](.+)$/);
          var answerMatch = text.match(/^\u7B54[\uFF1A:](.+)$/);
          if (isQuestionLabel(text) && i + 1 < leaves.length) {
            pushCurrent();
            current = {
              itemId: itemId,
              pageNo: 0,
              questionId: '',
              questionTime: '',
              question: cleanQaText(leaves[++i]),
              firstAnswer: '',
              firstAnswerUser: '',
              firstAnswerTime: '',
              allAnswers: []
            };
          } else if (questionMatch) {
            pushCurrent();
            current = {
              itemId: itemId,
              pageNo: 0,
              questionId: '',
              questionTime: '',
              question: cleanQaText(questionMatch[1]),
              firstAnswer: '',
              firstAnswerUser: '',
              firstAnswerTime: '',
              allAnswers: []
            };
          } else if ((isAnswerLabel(text) || answerMatch) && current) {
            var answer = cleanQaText(answerMatch ? answerMatch[1] : (i + 1 < leaves.length ? leaves[++i] : ''));
            if (answer) {
              if (!current.firstAnswer) current.firstAnswer = answer;
              current.allAnswers.push(answer);
            }
          }
        }
        pushCurrent();
        return rows;
      }
      function textRows(root) {
        var text = root.innerText || root.textContent || '';
        if (!text) return [];
        var lines = text.split(/\\n+/).map(clean).filter(Boolean).filter(function(line) {
          return !(/^\u95EE\u5927\u5BB6/.test(line) || /\u67E5\u770B\u5168\u90E8\u95EE\u7B54/.test(line) || /^\\d+$/.test(line) || line === '\xB7');
        });
        var rows = [];
        var current = null;
        function pushCurrent() {
          if (!current) return;
          if (!current.question && !current.firstAnswer) return;
          rows.push(current);
        }
        for (var i = 0; i < lines.length; i++) {
          var line = lines[i];
          var questionMatch = line.match(/^\u95EE[\uFF1A:](.+)$/);
          var answerMatch = line.match(/^\u7B54[\uFF1A:](.+)$/);
          var question = isQuestionLabel(line) && i + 1 < lines.length ? cleanQaText(lines[++i]) : '';
          if (questionMatch || question || (!current && looksLikeQuestion(line))) {
            pushCurrent();
            current = {
              itemId: itemId,
              pageNo: 0,
              questionId: '',
              questionTime: '',
              question: cleanQaText(questionMatch ? questionMatch[1] : (question || line)),
              firstAnswer: '',
              firstAnswerUser: '',
              firstAnswerTime: '',
              allAnswers: []
            };
          } else if (answerMatch || isAnswerLabel(line) || current) {
            if (!current) continue;
            var answer = cleanQaText(answerMatch ? answerMatch[1] : (isAnswerLabel(line) && i + 1 < lines.length ? lines[++i] : line));
            if (answer && answer !== current.question) {
              if (!current.firstAnswer) current.firstAnswer = answer;
              current.allAnswers.push(answer);
            }
          }
        }
        pushCurrent();
        return rows;
      }
      function questionIdFrom(node) {
        return clean(node.getAttribute('data-question-id')) ||
          clean(node.getAttribute('data-questionid')) ||
          clean(node.getAttribute('data-id')) ||
          clean(node.dataset && (node.dataset.questionId || node.dataset.questionid || node.dataset.id));
      }
      function textFromNode(node) {
        return clean(node && (node.getAttribute('title') || node.textContent));
      }
      function answerTextsFromQaItem(node) {
        var values = [];
        var answerItems = node.querySelectorAll('[class*="answerItem--"], [class*="AnswerItem--"]');
        for (var i = 0; i < answerItems.length; i++) {
          var item = answerItems[i];
          var itemValues = [];
          var initContent = item.querySelector('[class*="initContent--"], [class*="InitContent--"]');
          if (initContent) {
            var clone = initContent.cloneNode(true);
            var tags = clone.querySelectorAll('[class*="initTag--"], [class*="InitTag--"]');
            for (var t = 0; t < tags.length; t++) tags[t].remove();
            var initText = cleanQaText(clone.textContent);
            if (initText) itemValues.push(initText);
          }
          if (!itemValues.length) {
            var converted = item.querySelectorAll('[class*="convertEmoji--"], [class*="ConvertEmoji--"]');
            for (var c = 0; c < converted.length; c++) {
              var convertedText = cleanQaText(converted[c].textContent);
              if (convertedText && convertedText !== '\u5DF2\u8D2D') itemValues.push(convertedText);
            }
          }
          values = values.concat(itemValues);
        }
        return unique(values);
      }
      function rowFromQaItem(node) {
        var qNode = node.querySelector('[class*="questionTitle--"], [class*="QuestionTitle--"]');
        var question = textFromNode(qNode);
        var answerTexts = answerTextsFromQaItem(node);
        var firstAnswer = answerTexts[0] || '';
        if (!question && !firstAnswer) return null;
        return {
          itemId: itemId,
          pageNo: 0,
          questionId: questionIdFrom(node),
          questionTime: '',
          question: question,
          firstAnswer: firstAnswer,
          firstAnswerUser: '',
          firstAnswerTime: '',
          allAnswers: answerTexts
        };
      }
      function rowFromNode(node) {
        if (/(^|\\s)qaItem--|(^|\\s)QaItem--/.test(node.className || '')) {
          return rowFromQaItem(node);
        }
        var questionTexts = textsBySelectors(node, [
          '[class*="questionTitle--"]',
          '[class*="QuestionTitle--"]',
          '[class*="questionContent--"]',
          '[class*="QuestionContent--"]',
          '[class*="question--"]',
          '[class*="Question--"]'
        ]);
        var answerTexts = textsBySelectors(node, [
          '[class*="answerTitle--"]',
          '[class*="AnswerTitle--"]',
          '[class*="answerContent--"]',
          '[class*="AnswerContent--"]',
          '[class*="answer--"]',
          '[class*="Answer--"]'
        ]);
        var leaves = leafTexts(node);
        var question = questionTexts[0] || leaves.find(function(text) {
          return /[?\uFF1F]$/.test(text) || /\u5417$/.test(text) || /\u5462$/.test(text);
        }) || leaves[0] || '';
        if (!answerTexts.length) {
          answerTexts = leaves.filter(function(text) { return text !== question; });
        }
        var firstAnswer = answerTexts[0] || '';
        if (!question && !firstAnswer) return null;
        return {
          itemId: itemId,
          pageNo: 0,
          questionId: questionIdFrom(node),
          questionTime: '',
          question: question,
          firstAnswer: firstAnswer,
          firstAnswerUser: '',
          firstAnswerTime: '',
          allAnswers: answerTexts
        };
      }
      var root = document.querySelector('[class*="AskAnswersWrap--"] [class*="ContentArea--"], [class*="AskAnswersWrap"] [class*="ContentArea"]') ||
        document.querySelector('[class*="AskAnswersWrap--"], [class*="AskAnswersWrap"]') ||
        document.querySelector('[class*="leftDrawer"]');
      if (!root) {
        var title = document.querySelector('[class*="askAnswerTitle--"]');
        if (!title) return [];
        root = title;
        for (var depth = 0; depth < 8 && root.parentElement; depth++) {
          root = root.parentElement;
          if (root.querySelector('[class*="bottomBtnWrap"] > [class*="bottomBtn"], [class*="bottomBtn--"]')) break;
        }
      }
      var nodeList = root.querySelectorAll([
        '[class*="qaItem--"]',
        '[class*="QaItem--"]',
        '[class*="questionItem--"]',
        '[class*="QuestionItem--"]',
        '[class*="askAnswerItem--"]',
        '[class*="AskAnswerItem--"]',
        '[class*="questionList--"] > *',
        '[class*="QuestionList--"] > *'
      ].join(','));
      var rows = [];
      var seen = {};
      function pushRow(row) {
        if (!row || rows.length >= limit) return;
        var key = row.questionId || (row.question + '\\n' + row.firstAnswer);
        if (!key || seen[key]) return;
        seen[key] = true;
        rows.push(row);
      }
      for (var i = 0; i < nodeList.length && rows.length < limit; i++) {
        pushRow(rowFromNode(nodeList[i]));
      }
      var marker = markerRows(root);
      for (var j = 0; j < marker.length && rows.length < limit; j++) {
        pushRow(marker[j]);
      }
      var textParsed = textRows(root);
      for (var k = 0; k < textParsed.length && rows.length < limit; k++) {
        pushRow(textParsed[k]);
      }
      return rows;
    })(${JSON.stringify(itemId)}, ${limit})`);
    if (!Array.isArray(rows)) return [];
    return rows.map((row) => asRecord3(row)).map((row) => ({
      itemId,
      pageNo: 0,
      questionId: str(row.questionId),
      questionTime: str(row.questionTime),
      question: str(row.question),
      firstAnswer: str(row.firstAnswer),
      firstAnswerUser: str(row.firstAnswerUser),
      firstAnswerTime: str(row.firstAnswerTime),
      allAnswers: Array.isArray(row.allAnswers) ? row.allAnswers.map(str).filter(Boolean) : []
    })).filter((row) => row.question || row.firstAnswer).slice(0, limit);
  } catch {
    return [];
  }
}
async function waitQaDomRows(itemId, limit, signal) {
  const deadline = Date.now() + 2e3;
  let rows = [];
  while (Date.now() < deadline) {
    throwIfSocialCollectionCancelled(signal);
    rows = await readQaDomRows(itemId, limit);
    if (rows.length > 0) return rows;
    await waitForSocialCollection(250, signal);
  }
  return rows;
}
async function collectTaobaoQaByBrowsing(options, onProgress, signal) {
  throwIfSocialCollectionCancelled(signal);
  const itemId = options.itemId;
  const sourceUrl = String(await (0, import_plugins8.evalPage)("location.href").catch(() => ""));
  let preflight = await readQaPreflight(itemId);
  for (let attempt = 0; !preflight.ready && attempt < 20; attempt++) {
    await waitForSocialCollection(500, signal);
    preflight = await readQaPreflight(itemId);
  }
  throwIfSocialCollectionCancelled(signal);
  if (!preflight.ready) throw Object.assign(new Error("\u5546\u54C1\u9875\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210"), { errorCode: "QA_PAGE_NOT_READY" });
  const moduleMissing = (state) => state.total == null && !state.hasModule && !state.hasEntry;
  if (moduleMissing(preflight)) {
    await waitForSocialCollection(1e3, signal);
    preflight = await readQaPreflight(itemId);
    throwIfSocialCollectionCancelled(signal);
    if (!preflight.ready) throw Object.assign(new Error("\u5546\u54C1\u9875\u72B6\u6001\u5DF2\u53D8\u5316"), { errorCode: "QA_PAGE_NOT_READY" });
  }
  const total = preflight.total;
  if (total === 0 || moduleMissing(preflight)) {
    return {
      kind: "qa",
      itemId,
      rows: [],
      diagnostics: {
        sourceUrl,
        maxPages: 0,
        pageSize: QA_PAGE_SIZE,
        ...total === 0 ? { total: 0, questionCount: 0 } : {},
        emptyReason: total === 0 ? "zero-count" : "module-absent",
        fetchedPages: [],
        failedPages: []
      }
    };
  }
  const collectLimit = options.all ? Number.MAX_SAFE_INTEGER : options.limit ?? TAOBAO_QA_DEFAULT_LIMIT;
  const limitTotal = total != null ? Math.min(collectLimit, total) : collectLimit;
  const progressLimit = options.all && total == null ? void 0 : limitTotal;
  const maxPages = Math.ceil(limitTotal / QA_PAGE_SIZE);
  console.log("[taobao-social] qa collect start", { itemId, sourceUrl, pageTotal: total, collectLimit, limitTotal });
  const emitProgress = (action, description, count, progress) => {
    onProgress?.({
      step: 0,
      total: 0,
      action,
      description,
      sessionKey: QA_SESSION_KEY,
      count,
      limitTotal: progressLimit,
      progress
    });
  };
  emitProgress("openQaDrawer", "\u6B63\u5728\u6253\u5F00\u95EE\u5927\u5BB6...", 0, 12);
  try {
    const opened = await (0, import_plugins8.runAutomationScript)(buildQaOpenScript(), {}, {
      signal,
      onProgress: (progress) => {
        if (progress.sessionKey === QA_SESSION_KEY) onProgress?.(progress);
      }
    });
    const openedRows = mapCapturedQaRows(opened.sessions[QA_SESSION_KEY] ?? [], itemId);
    emitProgress("readQaFirstPage", "\u6B63\u5728\u8BFB\u53D6\u9996\u5C4F\u95EE\u5927\u5BB6...", openedRows.length, 24);
    const domRows = await waitQaDomRows(itemId, Math.min(QA_PAGE_SIZE, limitTotal), signal);
    const firstRows = mergeQaRows(domRows, openedRows, limitTotal);
    if (firstRows.length > 0) emitProgress("qaFirstRowsReady", "\u5DF2\u8BFB\u53D6\u9996\u5C4F\u95EE\u5927\u5BB6", firstRows.length, 35);
    if (total != null && total <= QA_PAGE_SIZE && firstRows.length > 0) {
      try {
        await (0, import_plugins8.runAutomationScript)(buildQaCloseScript(), {}, { signal });
      } catch (err) {
        throwIfSocialCollectionCancelled(signal);
        console.warn("[taobao-social] qa drawer close failed", err);
      }
      console.log("[taobao-social] qa collect done", {
        itemId,
        pageTotal: total,
        limitTotal,
        domRows: domRows.length,
        captured: openedRows.length,
        rows: firstRows.length
      });
      return {
        kind: "qa",
        itemId,
        rows: firstRows,
        diagnostics: {
          sourceUrl,
          maxPages,
          pageSize: QA_PAGE_SIZE,
          total,
          questionCount: total,
          fetchedPages: [],
          failedPages: []
        }
      };
    }
    const remainingLimit = Math.max(0, limitTotal - firstRows.length);
    if (remainingLimit <= 0) {
      try {
        await (0, import_plugins8.runAutomationScript)(buildQaCloseScript(), {}, { signal });
      } catch (err) {
        throwIfSocialCollectionCancelled(signal);
        console.warn("[taobao-social] qa drawer close failed", err);
      }
      return {
        kind: "qa",
        itemId,
        rows: firstRows,
        diagnostics: {
          sourceUrl,
          maxPages,
          pageSize: QA_PAGE_SIZE,
          total: total ?? void 0,
          questionCount: total ?? void 0,
          fetchedPages: [],
          failedPages: []
        }
      };
    }
    const { sessions } = await (0, import_plugins8.runAutomationScript)(buildQaScrollOpenedScript(remainingLimit), {}, {
      signal,
      onProgress: (progress) => {
        if (progress.sessionKey === QA_SESSION_KEY) onProgress?.({
          ...progress,
          count: firstRows.length + (progress.count ?? 0),
          limitTotal: progressLimit,
          ...progressLimit === void 0 ? { progress: void 0 } : {}
        });
      }
    });
    const captured = sessions[QA_SESSION_KEY] ?? [];
    const capturedRows = mapCapturedQaRows(captured, itemId);
    const rows = mergeQaRows(firstRows, capturedRows, limitTotal);
    if (total != null && total > 0 && rows.length === 0) {
      return {
        kind: "qa",
        itemId,
        rows: [],
        diagnostics: {
          sourceUrl,
          maxPages,
          pageSize: QA_PAGE_SIZE,
          total,
          questionCount: total,
          fetchedPages: [],
          failedPages: [{
            pageNo: 1,
            code: "TAOBAO_QA_DOM_EMPTY",
            message: "\u95EE\u5927\u5BB6\u62BD\u5C49\u5DF2\u6253\u5F00\uFF0C\u4F46\u672A\u89E3\u6790\u5230\u95EE\u7B54\u6570\u636E"
          }]
        }
      };
    }
    console.log("[taobao-social] qa collect done", {
      itemId,
      pageTotal: total,
      limitTotal,
      domRows: domRows.length,
      captured: openedRows.length + captured.length,
      rows: rows.length
    });
    return {
      kind: "qa",
      itemId,
      rows,
      diagnostics: {
        sourceUrl,
        maxPages,
        pageSize: QA_PAGE_SIZE,
        total: total ?? void 0,
        questionCount: total ?? void 0,
        fetchedPages: [],
        failedPages: []
      }
    };
  } catch (err) {
    const code = typeof err.errorCode === "string" ? err.errorCode : "MTOP_QA_FAILED";
    const message = err instanceof Error ? err.message : String(err);
    if (code === "ACTION_CANCELLED") {
      console.info("[taobao-social] qa-browse cancelled", { itemId, sourceUrl });
      await closeQaDrawerAfterCancellation(itemId, sourceUrl);
    } else {
      console.error("[taobao-social] qa-browse failed", { itemId, sourceUrl, code, message });
    }
    return {
      kind: "qa",
      itemId,
      rows: [],
      diagnostics: {
        sourceUrl,
        maxPages,
        pageSize: QA_PAGE_SIZE,
        total: total ?? void 0,
        questionCount: total ?? void 0,
        fetchedPages: [],
        failedPages: [{ pageNo: 1, code, message }]
      }
    };
  }
}

// packages/tx/taobao/detail/collectors/social-schema.ts
var TAOBAO_REVIEW_COLUMNS = [
  { header: "\u5546\u54C1ID", value: (row) => row.itemId },
  { header: "\u9875\u7801", value: (row) => row.pageNo },
  { header: "\u8BC4\u4EF7ID", value: (row) => row.rateId },
  { header: "\u7528\u6237\u6635\u79F0", value: (row) => row.userNick },
  { header: "SKU", value: (row) => row.sku },
  { header: "\u521D\u8BC4\u65F6\u95F4", value: (row) => row.feedbackTime },
  { header: "\u521D\u8BC4\u5185\u5BB9", value: (row) => row.feedbackContent },
  { header: "\u521D\u8BC4\u56FE\u7247URL", value: (row) => row.feedbackImages, joinWith: "\n" },
  { header: "\u521D\u8BC4\u89C6\u9891URL", value: (row) => row.feedbackVideos, joinWith: "\n" },
  { header: "\u8FFD\u8BC4\u65F6\u95F4", value: (row) => row.appendTime },
  { header: "\u8FFD\u8BC4\u5185\u5BB9", value: (row) => row.appendContent },
  { header: "\u8FFD\u8BC4\u56FE\u7247URL", value: (row) => row.appendImages, joinWith: "\n" },
  { header: "\u8FFD\u8BC4\u89C6\u9891URL", value: (row) => row.appendVideos, joinWith: "\n" },
  { header: "\u6709\u7528\u6570", value: (row) => row.usefulCount }
];
var TAOBAO_QA_COLUMNS = [
  { header: "\u5546\u54C1ID", value: (row) => row.itemId },
  { header: "\u9875\u7801", value: (row) => row.pageNo },
  { header: "\u95EE\u9898ID", value: (row) => row.questionId },
  { header: "\u63D0\u95EE\u65F6\u95F4", value: (row) => row.questionTime },
  { header: "\u95EE\u9898", value: (row) => row.question },
  { header: "\u9996\u6761\u56DE\u7B54", value: (row) => row.firstAnswer },
  { header: "\u9996\u6761\u56DE\u7B54\u4EBA", value: (row) => row.firstAnswerUser },
  { header: "\u9996\u6761\u56DE\u7B54\u65F6\u95F4", value: (row) => row.firstAnswerTime },
  { header: "\u5168\u90E8\u56DE\u7B54", value: (row) => row.allAnswers, joinWith: "\n" }
];

// packages/tx/taobao/detail/collectors/social.ts
var import_plugins10 = require("@dabi/plugins");

// packages/tx/taobao/detail/collectors/social-upload.ts
var import_plugins9 = require("@dabi/plugins");
async function uploadTaobaoSocialCsv(input) {
  throwIfSocialCollectionCancelled(input.signal);
  if (input.count === 0) return { status: "empty" };
  const kind = input.kind === "review" ? "pj" : "wdj";
  try {
    if (!input.file) throw new Error("SAVED_FILE_CONTENT_UNAVAILABLE");
    const result = await (0, import_plugins9.requestAPI)({
      url: "/datacollect/goods/feedback",
      method: "POST",
      body: { channel: "tb", goods_id: input.itemId, kind, file: input.file },
      signal: input.signal
    });
    throwIfSocialCollectionCancelled(input.signal);
    const receipt = result.body;
    if (!result.ok || !receipt || receipt.channel !== "tb" || receipt.kind !== kind || !["inserted", "updated", "duplicate"].every((key) => typeof receipt[key] === "number" && Number.isSafeInteger(receipt[key]) && receipt[key] >= 0)) {
      console.warn("[taobao-social-upload] upload rejected", {
        itemId: input.itemId,
        kind,
        status: result.status,
        message: result.message
      });
      return { status: "failed" };
    }
    const archive = {
      status: "uploaded",
      inserted: receipt.inserted,
      updated: receipt.updated,
      duplicate: receipt.duplicate
    };
    console.info("[taobao-social-upload] upload completed", { itemId: input.itemId, kind, ...archive });
    return archive;
  } catch (error) {
    throwIfSocialCollectionCancelled(input.signal);
    console.warn("[taobao-social-upload] upload failed", {
      itemId: input.itemId,
      kind,
      message: error instanceof Error ? error.message : String(error)
    });
    return { status: "failed" };
  }
}

// packages/tx/taobao/detail/collectors/social.ts
function isTaobaoSocialSourceUrl(url) {
  return isTaobaoDetailUrl(url);
}
function taobaoSocialSessionKey(kind) {
  return kind === "review" ? "taobaoCommentApi" : "taobaoAskAnswerApi";
}
function taobaoSocialDisplayCount(kind, data) {
  if (kind === "qa") {
    const questionCount = data.diagnostics.questionCount;
    if (typeof questionCount === "number" && Number.isFinite(questionCount) && questionCount > 0) {
      return questionCount;
    }
  }
  return data.rows.length;
}
function socialFailureMessage(kind, code) {
  const label = kind === "review" ? "\u8BC4\u4EF7" : "\u95EE\u5927\u5BB6";
  if (code === "ACTION_CANCELLED") return "\u52A8\u4F5C\u5DF2\u53D6\u6D88";
  if (code === "CANCEL_CLEANUP_FAILED") return `\u505C\u6B62\u91C7\u96C6\u540E\u5173\u95ED${label}\u62BD\u5C49\u5931\u8D25`;
  if (code === "AUTH_REQUIRED") return "\u8BF7\u5148\u767B\u5F55\u6DD8\u5B9D/\u5929\u732B\u540E\u518D\u91C7\u96C6";
  if (code === "RISK_CAPTCHA") return "\u8BF7\u5148\u5B8C\u6210\u5546\u54C1\u9875\u7684\u5B89\u5168\u9A8C\u8BC1\u540E\u518D\u91C7\u96C6";
  if (code === "QA_PAGE_NOT_READY") return "\u5546\u54C1\u9875\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u7A0D\u540E\u518D\u91C7\u96C6\u95EE\u5927\u5BB6";
  if (code === "SOCIAL_DOWNLOAD_FAILED") return `\u4E91\u7AEF${label}\u6587\u4EF6\u4E0B\u8F7D\u672A\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5`;
  if (code === "SOCIAL_SAVE_FAILED") return `${label}\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5`;
  if (code.includes("TIMEOUT")) return "\u5546\u54C1\u9875\u64CD\u4F5C\u8D85\u65F6\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5";
  return `${label}\u91C7\u96C6\u672A\u5B8C\u6210\uFF0C\u8BF7\u5237\u65B0\u5546\u54C1\u9875\u540E\u91CD\u8BD5`;
}
async function publishTaobaoSocialOutputs(args) {
  const basename = args.kind === "review" ? `\u8BC4\u4EF7_${args.data.itemId}` : `\u95EE\u5927\u5BB6_${args.data.itemId}`;
  const filename = `${basename}.csv`;
  const table = args.kind === "review" ? csvTable(filename, TAOBAO_REVIEW_COLUMNS, args.data.rows) : csvTable(filename, TAOBAO_QA_COLUMNS, args.data.rows);
  const saved = await (0, import_plugins10.saveCSV)({
    signal: args.signal,
    path: taobaoProductDownloadPath(args.data.itemId),
    tables: [table],
    returnFiles: true,
    resourceCacheMetadata: {
      itemId: args.data.itemId,
      kind: args.kind,
      count: taobaoSocialDisplayCount(args.kind, args.data),
      collectedCount: args.data.rows.length
    }
  });
  throwIfSocialCollectionCancelled(args.signal);
  if (!saved.ok || saved.saved.length !== 1) {
    const error = new Error("SOCIAL_SAVE_FAILED");
    error.errorCode = "SOCIAL_SAVE_FAILED";
    throw error;
  }
  const archive = await uploadTaobaoSocialCsv({
    itemId: args.data.itemId,
    kind: args.kind,
    count: args.data.rows.length,
    file: saved.saved[0].file,
    signal: args.signal
  });
  return {
    archive,
    outputFiles: saved.saved.map((file) => file.path),
    dataDir: saved.dataDir ?? "",
    fileIds: saved.saved.map((file) => file.fileId)
  };
}
async function collectTaobaoSocialForSidePanelAction(args) {
  const runId = `taobao-social:${args.kind}:${args.options.itemId}:${Date.now()}`;
  try {
    throwIfSocialCollectionCancelled(args.signal);
    const sourceUrl = String(await (0, import_plugins10.evalPage)("location.href").catch(() => ""));
    if (!isTaobaoSocialSourceUrl(sourceUrl)) {
      return { status: "error", runId, errorCode: "NOT_TAOBAO_PRODUCT", message: "\u5F53\u524D\u9875\u4E0D\u662F\u6DD8\u5B9D/\u5929\u732B\u5546\u54C1\u9875" };
    }
    if (new URL(sourceUrl).searchParams.get("id") !== args.options.itemId) {
      return { status: "error", runId, errorCode: "PRODUCT_CHANGED", message: "\u5546\u54C1\u5DF2\u5207\u6362\uFF0C\u8BF7\u91CD\u65B0\u5BFC\u51FA\u5F53\u524D\u5546\u54C1\u7684\u6570\u636E" };
    }
    const lookup = takeSocialFeedbackLookup(args.options.feedbackLookupId, args.options.itemId, args.tabId, args.kind);
    const feedback = args.options.mode === "realtime" ? null : lookup ? lookup.feedback : await queryTaobaoGoodsFeedback({ goodsId: args.options.itemId, signal: args.signal });
    throwIfSocialCollectionCancelled(args.signal);
    const archiveFile = args.kind === "review" ? feedback?.review : feedback?.qa;
    if (archiveFile?.url) {
      args.onProgress?.({ step: 0, total: 0, action: "downloadArchive", progress: 85 });
      const label = args.kind === "review" ? "\u8BC4\u4EF7" : "\u95EE\u5927\u5BB6";
      let saved;
      try {
        saved = await (0, import_plugins10.saveFiles)({
          signal: args.signal,
          path: taobaoProductDownloadPath(args.options.itemId),
          files: [{ url: archiveFile.url, fileName: `${label}_${args.options.itemId}.csv` }],
          resourceCacheMetadata: { itemId: args.options.itemId, kind: args.kind, count: archiveFile.count, collectedCount: archiveFile.count }
        });
      } catch {
        throwIfSocialCollectionCancelled(args.signal);
        throw Object.assign(new Error("SOCIAL_DOWNLOAD_FAILED"), { errorCode: "SOCIAL_DOWNLOAD_FAILED" });
      }
      throwIfSocialCollectionCancelled(args.signal);
      if (!saved.ok || saved.saved.length !== 1) {
        throw Object.assign(new Error("SOCIAL_DOWNLOAD_FAILED"), { errorCode: "SOCIAL_DOWNLOAD_FAILED" });
      }
      console.info("[taobao-social-download] download completed", { itemId: args.options.itemId, kind: args.kind, count: archiveFile.count });
      return {
        status: "done",
        runId,
        name: `${label}\u6570\u636E`,
        count: archiveFile.count,
        collectedCount: archiveFile.count,
        outputFiles: saved.saved.map((file) => file.path),
        fileIds: saved.saved.map((file) => file.fileId),
        dataDir: saved.dataDir ?? "",
        context: { itemId: args.options.itemId, kind: args.kind, archive: { status: "downloaded", updatedAt: feedback.updatedAt } },
        summary: { sessions: { [taobaoSocialSessionKey(args.kind)]: archiveFile.count }, contextKeys: ["itemId", "kind", "archive"] }
      };
    }
    console.info("[taobao-social-download] using page collection", {
      itemId: args.options.itemId,
      kind: args.kind,
      reason: args.options.mode === "realtime" ? "realtime" : feedback ? "no-link" : "query-unavailable"
    });
    const data = args.kind === "review" ? await collectTaobaoReviewsByBrowsing(args.options, args.onProgress, args.signal) : await collectTaobaoQaByBrowsing(args.options, args.onProgress, args.signal);
    const firstFailure = data.diagnostics.failedPages[0];
    if (data.rows.length === 0 && firstFailure) {
      return {
        status: "error",
        runId,
        errorCode: firstFailure.code,
        message: socialFailureMessage(args.kind, firstFailure.code),
        context: { itemId: data.itemId, diagnostics: data.diagnostics }
      };
    }
    if (args.kind === "review" && data.rows.length === 0 && data.diagnostics.total !== 0) {
      return {
        status: "error",
        runId,
        errorCode: "REVIEW_NOT_LOADED",
        message: "\u672A\u8BFB\u53D6\u5230\u8BC4\u4EF7\u6570\u636E\uFF0C\u8BF7\u5237\u65B0\u5546\u54C1\u9875\u540E\u91CD\u8BD5",
        context: { itemId: data.itemId, diagnostics: data.diagnostics }
      };
    }
    const sessionKey = taobaoSocialSessionKey(args.kind);
    if (args.kind === "qa") {
      args.onProgress?.({
        step: 0,
        total: 0,
        action: "saveResult",
        description: "\u6B63\u5728\u4FDD\u5B58\u95EE\u5927\u5BB6\u7ED3\u679C...",
        sessionKey,
        count: data.rows.length,
        limitTotal: Math.max(1, data.rows.length),
        progress: 95
      });
    }
    throwIfSocialCollectionCancelled(args.signal);
    const published = await publishTaobaoSocialOutputs({ kind: args.kind, data, signal: args.signal });
    throwIfSocialCollectionCancelled(args.signal);
    const allQa = args.kind === "qa" && args.options.all;
    const total = data.diagnostics.questionCount;
    const incomplete = allQa && typeof total === "number" && data.rows.length < total;
    const scopeMessage = incomplete ? `\u5DF2\u83B7\u53D6 ${data.rows.length} \u6761\u95EE\u5927\u5BB6\uFF0C\u9875\u9762\u663E\u793A\u5171 ${total} \u6761\uFF0C\u672C\u6B21\u672A\u53D6\u5168` : allQa && total == null ? `\u5DF2\u83B7\u53D6\u5F53\u524D\u53EF\u52A0\u8F7D\u7684 ${data.rows.length} \u6761\u95EE\u5927\u5BB6\uFF0C\u672A\u786E\u8BA4\u603B\u6570` : "";
    const message = [scopeMessage, published.archive.status === "failed" ? "\u91C7\u96C6\u7ED3\u679C\u5DF2\u4FDD\u5B58\uFF0C\u4E91\u7AEF\u7559\u6863\u672A\u5B8C\u6210" : ""].filter(Boolean).join("\uFF1B");
    return {
      status: incomplete ? "error" : "done",
      runId,
      name: args.kind === "review" ? "\u8BC4\u4EF7\u6570\u636E" : "\u95EE\u5927\u5BB6\u6570\u636E",
      count: data.rows.length,
      collectedCount: data.rows.length,
      ...incomplete ? { errorCode: "QA_INCOMPLETE" } : {},
      ...message ? { message } : {},
      sessions: { [sessionKey]: data.rows },
      context: { itemId: data.itemId, kind: data.kind, diagnostics: data.diagnostics, archive: published.archive },
      summary: {
        sessions: { [sessionKey]: data.rows.length },
        contextKeys: ["itemId", "kind", "diagnostics"]
      },
      outputFiles: published.outputFiles,
      dataDir: published.dataDir,
      fileIds: published.fileIds
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const errorCode = typeof err?.errorCode === "string" ? err.errorCode : args.signal?.aborted ? "ACTION_CANCELLED" : "TAOBAO_SOCIAL_COLLECT_FAILED";
    if (errorCode === "ACTION_CANCELLED") {
      console.info("[taobao-social] collection cancelled", {
        itemId: args.options.itemId,
        kind: args.kind
      });
    } else {
      console.error("[taobao-social] collection failed", {
        itemId: args.options.itemId,
        kind: args.kind,
        errorCode,
        message
      });
    }
    return {
      status: "error",
      runId,
      errorCode,
      message: socialFailureMessage(args.kind, errorCode)
    };
  }
}

// packages/tx/taobao/detail/action-handler.ts
var activeSocialCollections = /* @__PURE__ */ new Map();
function socialKindForCapability(capability) {
  if (capability === "taobao.product.collectReviews") return "review";
  if (capability === "taobao.product.collectQa") return "qa";
  return null;
}
function socialKindForResourceId(resourceId) {
  if (/^taobao:reviews(?::(?:cloud|realtime))?$/.test(resourceId)) return "review";
  if (/^taobao:qa(?::(?:cloud|realtime))?$/.test(resourceId)) return "qa";
  return null;
}
function normalizeSocialPayload(payload, kind) {
  if (!payload || typeof payload !== "object") return null;
  const raw = payload;
  const itemId = typeof raw.itemId === "string" ? raw.itemId.trim() : "";
  if (!itemId || raw.mode !== void 0 && raw.mode !== "cloud" && raw.mode !== "realtime") return null;
  const numberOption = (key) => {
    const value = raw[key];
    const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
    return Number.isFinite(n) ? n : void 0;
  };
  const all = kind === "qa" && raw.limit === "all";
  const limit = all ? void 0 : raw.limit === void 0 ? kind === "review" ? TAOBAO_REVIEW_DEFAULT_LIMIT : TAOBAO_QA_DEFAULT_LIMIT : numberOption("limit");
  if (raw.limit !== void 0 && !all && (limit === void 0 || !Number.isSafeInteger(limit) || limit <= 0)) return null;
  return {
    itemId,
    ...typeof raw.feedbackLookupId === "string" ? { feedbackLookupId: raw.feedbackLookupId } : {},
    ...raw.mode !== void 0 ? { mode: raw.mode } : {},
    ...limit !== void 0 ? { limit } : {},
    ...all ? { all: true } : {},
    maxPages: numberOption("maxPages") ?? (kind === "review" ? 10 : 3),
    pageSize: numberOption("pageSize") ?? (kind === "review" ? 20 : 10),
    includeFullAnswers: raw.includeFullAnswers === true,
    collectTags: kind === "qa" ? raw.collectTags !== false : void 0
  };
}
function clampProgress(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}
function progressCount(progress) {
  return Math.max(0, Math.floor(progress.count ?? 0));
}
function progressTarget(progress) {
  return Math.max(0, Math.floor(progress.limitTotal ?? 0));
}
function defaultSocialProgressPercent(progress) {
  const collectedCount = progressCount(progress);
  const targetCount = progressTarget(progress);
  return targetCount > 0 ? clampProgress(collectedCount / targetCount * 100) : clampProgress(progress.progress ?? 0);
}
function qaProgressPercent(progress) {
  const action = progress.action ?? "";
  if (action === "openQaDrawer") return 18;
  if (action === "readQaFirstPage") return 26;
  if (action === "saveResult") return 95;
  if (action === "downloadArchive") return 85;
  const collectedCount = progressCount(progress);
  const targetCount = progressTarget(progress);
  if (targetCount <= 0) return clampProgress(progress.progress ?? 18);
  const collectedRatio = Math.min(collectedCount, targetCount) / targetCount;
  return clampProgress(35 + collectedRatio * 57);
}
function socialProgressMessage(kind, progress) {
  if (progress.action === "downloadArchive") return kind === "review" ? "\u6B63\u5728\u4E0B\u8F7D\u8BC4\u4EF7\u6587\u4EF6..." : "\u6B63\u5728\u4E0B\u8F7D\u95EE\u5927\u5BB6\u6587\u4EF6...";
  if (kind === "qa") {
    if (progress.action === "openQaDrawer") return "\u6B63\u5728\u6253\u5F00\u95EE\u5927\u5BB6...";
    if (progress.action === "readQaFirstPage") return "\u6B63\u5728\u8BFB\u53D6\u9996\u5C4F\u95EE\u5927\u5BB6...";
    if (progress.action === "saveResult") return "\u6B63\u5728\u4FDD\u5B58\u95EE\u5927\u5BB6\u7ED3\u679C...";
  }
  const collectedCount = progressCount(progress);
  const targetCount = progressTarget(progress);
  return targetCount > 0 ? `\u5DF2\u91C7\u96C6 ${collectedCount}/${targetCount} \u6761` : `\u5DF2\u91C7\u96C6 ${collectedCount} \u6761`;
}
function normalizeSkuListPayload(payload) {
  if (!payload || typeof payload !== "object") return null;
  const raw = payload;
  const itemId = typeof raw.itemId === "string" ? raw.itemId.trim() : "";
  if (!itemId || !Array.isArray(raw.skus)) return null;
  const skus = raw.skus.map((sku) => {
    if (!sku || typeof sku !== "object") return null;
    const item = sku;
    const skuId = typeof item.skuId === "string" ? item.skuId.trim() : "";
    if (!skuId) return null;
    return {
      skuId,
      name: typeof item.name === "string" ? item.name : "",
      image: typeof item.image === "string" ? item.image : "",
      price: typeof item.price === "number" && Number.isFinite(item.price) ? item.price : null,
      promoPrice: typeof item.promoPrice === "number" && Number.isFinite(item.promoPrice) ? item.promoPrice : null,
      quantity: typeof item.quantity === "number" && Number.isFinite(item.quantity) ? item.quantity : null,
      quantityText: typeof item.quantityText === "string" ? item.quantityText : "",
      properties: Array.isArray(item.properties) ? item.properties.map((property) => {
        if (!property || typeof property !== "object") return null;
        const p = property;
        const pid = typeof p.pid === "string" ? p.pid : "";
        const propertyName = typeof p.propertyName === "string" ? p.propertyName : "";
        const vid = typeof p.vid === "string" ? p.vid : "";
        const valueName = typeof p.valueName === "string" ? p.valueName : "";
        if (!pid && !propertyName && !vid && !valueName) return null;
        return { pid, propertyName, vid, valueName };
      }).filter((property) => property !== null) : void 0
    };
  }).filter((sku) => sku !== null);
  if (skus.length === 0) return null;
  return {
    itemId,
    title: typeof raw.title === "string" ? raw.title.trim() : void 0,
    skus
  };
}
function skuPropertyText(sku) {
  const properties = sku.properties ?? [];
  if (properties.length === 0) return "";
  return properties.map((property) => {
    const name = property.propertyName.trim();
    const value = property.valueName.trim();
    return name && value ? `${name}:${value}` : value || name;
  }).filter(Boolean).join("; ");
}
var skuListColumns = [
  { header: "\u5E8F\u53F7", value: (sku) => sku.index, format: "integer" },
  { header: "SKU ID", value: (sku) => sku.skuId },
  { header: "SKU\u540D\u79F0", value: (sku) => sku.name },
  { header: "\u4EF7\u683C", value: (sku) => sku.promoPrice ?? sku.price ?? null, format: "currency" },
  { header: "\u539F\u4EF7", value: (sku) => sku.price ?? null, format: "currency" },
  { header: "\u4FC3\u9500\u4EF7", value: (sku) => sku.promoPrice ?? null, format: "currency" },
  { header: "\u5E93\u5B58", value: (sku) => sku.quantity ?? null, format: "integer" },
  { header: "\u5E93\u5B58\u72B6\u6001", value: (sku) => sku.quantityText || "" },
  { header: "\u56FE\u7247", value: (sku) => sku.image },
  { header: "\u89C4\u683C\u660E\u7EC6", value: (sku) => skuPropertyText(sku) }
];
function skuListRows(skus) {
  return skus.map((sku, index) => ({ ...sku, index: index + 1 }));
}
var runTaobaoSkuListAction = async (context) => {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  if (context.capability !== "taobao.product.exportSkuList") {
    return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u7684\u6DD8\u5B9D\u8BE6\u60C5\u52A8\u4F5C" };
  }
  const options = normalizeSkuListPayload(context.payload);
  if (!options) {
    return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11 SKU \u5217\u8868\u6570\u636E" };
  }
  const saved = await (0, import_plugins11.saveCSV)({
    path: taobaoProductDownloadPath(options.itemId),
    tables: [csvTable(`SKU\u5217\u8868_${options.itemId}`, skuListColumns, skuListRows(options.skus))],
    resourceCacheMetadata: {
      itemId: options.itemId,
      title: options.title || null,
      skuCount: options.skus.length
    }
  });
  if (!saved.ok) {
    return {
      status: "error",
      runId,
      errorCode: "SAVE_FAILED",
      message: saved.message || "SKU \u5217\u8868\u4FDD\u5B58\u5931\u8D25"
    };
  }
  return {
    status: "done",
    runId,
    name: "SKU\u5217\u8868",
    count: options.skus.length,
    outputFiles: saved.saved.map((file) => file.path),
    fileIds: saved.saved.map((file) => file.fileId).filter(Boolean),
    dataDir: saved.dataDir
  };
};
var runTaobaoSocialAction = async (context) => {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  if (context.capability === TAOBAO_SOCIAL_CANCEL_CAPABILITY) {
    const kind2 = socialKindForResourceId(context.resourceId);
    if (!kind2) {
      return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u505C\u6B62\u8FD9\u4E2A\u6DD8\u5B9D\u91C7\u96C6\u52A8\u4F5C" };
    }
    if (!context.tabId) {
      return { status: "error", runId, errorCode: "NO_TARGET", message: "\u6CA1\u6709\u627E\u5230\u6B63\u5728\u91C7\u96C6\u7684\u5546\u54C1\u9875" };
    }
    const active2 = activeSocialCollections.get(context.tabId);
    if (!active2 || active2.kind !== kind2) {
      return { status: "error", runId, errorCode: "ACTION_NOT_RUNNING", message: "\u5F53\u524D\u91C7\u96C6\u4EFB\u52A1\u5DF2\u7ECF\u7ED3\u675F" };
    }
    active2.controller.abort();
    await active2.finished;
    if (active2.cancelError) {
      return {
        status: "error",
        runId,
        errorCode: active2.cancelError.errorCode,
        message: active2.cancelError.message
      };
    }
    return { status: "done", runId };
  }
  const kind = socialKindForCapability(context.capability);
  if (!kind) {
    return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u7684\u6DD8\u5B9D\u8BE6\u60C5\u52A8\u4F5C" };
  }
  const options = normalizeSocialPayload(context.payload, kind);
  if (!options) {
    return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u5546\u54C1 ID" };
  }
  if (!context.tabId) {
    return { status: "error", runId, errorCode: "NO_TARGET", message: "\u6CA1\u6709\u627E\u5230\u8981\u91C7\u96C6\u7684\u5546\u54C1\u9875" };
  }
  if (activeSocialCollections.has(context.tabId)) {
    return { status: "error", runId, errorCode: "ACTION_ALREADY_RUNNING", message: "\u5F53\u524D\u5546\u54C1\u9875\u5DF2\u6709\u91C7\u96C6\u4EFB\u52A1\u6B63\u5728\u8FD0\u884C" };
  }
  const controller = new AbortController();
  const abort = () => controller.abort(context.signal?.reason);
  context.signal?.addEventListener("abort", abort, { once: true });
  if (context.signal?.aborted) abort();
  let finishCollection;
  const finished = new Promise((resolve) => {
    finishCollection = resolve;
  });
  const activeCollection = { kind, controller, finished };
  activeSocialCollections.set(context.tabId, activeCollection);
  let lastProgress = 8;
  try {
    (0, import_plugins11.updateActionStatus)({ phase: "running", progress: lastProgress, message: kind === "review" ? "\u6B63\u5728\u68C0\u67E5\u8BC4\u4EF7\u6570\u636E..." : "\u6B63\u5728\u51C6\u5907\u95EE\u5927\u5BB6\u6570\u636E..." });
    const result = await collectTaobaoSocialForSidePanelAction({
      kind,
      options,
      tabId: context.tabId,
      signal: controller.signal,
      onProgress: (progress) => {
        const pct = kind === "qa" ? qaProgressPercent(progress) : defaultSocialProgressPercent(progress);
        lastProgress = Math.max(lastProgress, Math.min(99, pct));
        (0, import_plugins11.updateActionStatus)({
          itemId: options.itemId,
          phase: "running",
          progress: lastProgress,
          message: socialProgressMessage(kind, progress)
        });
      }
    });
    if (controller.signal.aborted && result.status === "error" && result.errorCode === "CANCEL_CLEANUP_FAILED") {
      activeCollection.cancelError = {
        errorCode: result.errorCode,
        message: result.message || "\u505C\u6B62\u91C7\u96C6\u540E\u7684\u9875\u9762\u6E05\u7406\u5931\u8D25"
      };
    }
    return result;
  } finally {
    context.signal?.removeEventListener("abort", abort);
    const active2 = activeSocialCollections.get(context.tabId);
    if (active2?.controller === controller) activeSocialCollections.delete(context.tabId);
    finishCollection();
  }
};

// packages/tx/taobao/detail/media-action.ts
var import_plugins14 = require("@dabi/plugins");

// packages/tx/taobao/detail/normalize.ts
function mediaKindFromUrl(url) {
  const path = (() => {
    try {
      return new URL(url).pathname.toLowerCase();
    } catch {
      return url.split("?")[0].toLowerCase();
    }
  })();
  if (path.includes(".m3u8")) return "hls";
  if (/\.(jpe?g|png|webp|gif|avif)(?:$|\/)/i.test(path)) return "image";
  if (path.endsWith(".mp4") || path.includes(".mp4/")) return "mp4";
  if (path.endsWith(".webm")) return "webm";
  if (path.endsWith(".flv")) return "flv";
  return "unknown-video";
}
function normalizeSiteUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  const raw = value.trim();
  const normalized = raw.startsWith("//") ? `https:${raw}` : raw;
  try {
    const u = new URL(normalized);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : "";
  } catch {
    return "";
  }
}
function isPageMediaKind(value) {
  return value === "image" || value === "mp4" || value === "hls" || value === "webm" || value === "flv" || value === "unknown-video";
}
function narrowSiteMedia(raw, fallbackTitle = "") {
  if (!raw || typeof raw !== "object") return null;
  const r = raw;
  const url = normalizeSiteUrl(r.url);
  if (!url) return null;
  const kind = isPageMediaKind(r.kind) ? r.kind : mediaKindFromUrl(url);
  const title = typeof r.title === "string" && r.title ? r.title : fallbackTitle;
  const cover = normalizeSiteUrl(r.cover);
  const mime = typeof r.mime === "string" && r.mime ? r.mime : void 0;
  const filename = typeof r.filename === "string" && r.filename ? r.filename : void 0;
  const size = typeof r.size === "number" && Number.isFinite(r.size) && r.size > 0 ? r.size : void 0;
  return {
    url,
    kind,
    ...title ? { title } : {},
    ...cover ? { cover } : {},
    ...filename ? { filename } : {},
    ...mime ? { mime } : {},
    ...size ? { size } : {}
  };
}
function narrowTaobaoDetail(raw) {
  if (!raw || typeof raw !== "object") return null;
  const r = raw;
  const itemId = typeof r.itemId === "string" ? r.itemId.trim() : "";
  const title = typeof r.title === "string" ? r.title.trim() : "";
  if (!itemId) return null;
  const str2 = (v) => typeof v === "string" && v ? v : void 0;
  const num2 = (v) => typeof v === "number" && Number.isFinite(v) ? v : null;
  let props;
  if (Array.isArray(r.props)) {
    props = r.props.map((p) => {
      if (!p || typeof p !== "object") return null;
      const name = p.name;
      if (typeof name !== "string") return null;
      const rawVals = p.values;
      const values = Array.isArray(rawVals) ? rawVals.filter((v) => typeof v === "string") : [];
      return { name, values };
    }).filter((p) => p !== null);
  }
  let skus;
  if (Array.isArray(r.skus)) {
    skus = r.skus.map((s) => {
      if (!s || typeof s !== "object") return null;
      const o = s;
      const skuId = typeof o.skuId === "string" ? o.skuId : "";
      if (!skuId) return null;
      return {
        skuId,
        name: typeof o.name === "string" ? o.name : "",
        image: typeof o.image === "string" ? o.image : "",
        price: typeof o.price === "number" && Number.isFinite(o.price) ? o.price : null,
        promoPrice: typeof o.promoPrice === "number" && Number.isFinite(o.promoPrice) ? o.promoPrice : null,
        quantity: typeof o.quantity === "number" && Number.isFinite(o.quantity) ? o.quantity : null,
        quantityText: typeof o.quantityText === "string" ? o.quantityText : "",
        properties: Array.isArray(o.properties) ? o.properties.map((p) => {
          if (!p || typeof p !== "object") return null;
          const prop = p;
          const pid = typeof prop.pid === "string" ? prop.pid : "";
          const propertyName = typeof prop.propertyName === "string" ? prop.propertyName : "";
          const vid = typeof prop.vid === "string" ? prop.vid : "";
          const valueName = typeof prop.valueName === "string" ? prop.valueName : "";
          if (!pid && !vid && !propertyName && !valueName) return null;
          return { pid, propertyName, vid, valueName };
        }).filter((p) => p !== null) : void 0
      };
    }).filter((s) => s !== null);
  }
  const reviewKeywords = Array.isArray(r.reviewKeywords) ? r.reviewKeywords.map((k) => {
    if (!k || typeof k !== "object") return null;
    const o = k;
    if (typeof o.title !== "string") return null;
    return { title: o.title, count: typeof o.count === "string" ? o.count : "" };
  }).filter((k) => k !== null) : void 0;
  const shopScores = Array.isArray(r.shopScores) ? r.shopScores.map((s) => {
    if (!s || typeof s !== "object") return null;
    const o = s;
    if (typeof o.title !== "string" || typeof o.score !== "string") return null;
    return { title: o.title, score: o.score };
  }).filter((s) => s !== null) : void 0;
  const reviewSamples = Array.isArray(r.reviewSamples) ? r.reviewSamples.map((s) => {
    if (!s || typeof s !== "object") return null;
    const o = s;
    if (typeof o.content !== "string") return null;
    return { content: o.content, sku: typeof o.sku === "string" ? o.sku : "" };
  }).filter((s) => s !== null) : void 0;
  const serviceTags = Array.isArray(r.serviceTags) ? r.serviceTags.filter((v) => typeof v === "string") : void 0;
  const videos = Array.isArray(r.videos) ? r.videos.map((v) => narrowSiteMedia(v, title)).filter((v) => v !== null) : void 0;
  return {
    itemId,
    title,
    mainImage: typeof r.mainImage === "string" ? r.mainImage : "",
    images: Array.isArray(r.images) ? r.images.filter((v) => typeof v === "string") : void 0,
    videos,
    categoryName: str2(r.categoryName),
    categoryId: str2(r.categoryId),
    salesDesc: str2(r.salesDesc),
    priceMin: num2(r.priceMin),
    priceMax: num2(r.priceMax),
    skuCount: typeof r.skuCount === "number" ? r.skuCount : void 0,
    props,
    skus,
    rateCount: str2(r.rateCount),
    favorableRate: str2(r.favorableRate),
    questionCount: num2(r.questionCount) ?? void 0,
    shopName: str2(r.shopName),
    freight: str2(r.freight),
    deliveryFrom: str2(r.deliveryFrom),
    deliveryAging: str2(r.deliveryAging),
    reviewKeywords,
    shopScores,
    reviewSamples,
    serviceTags,
    isTmallGlobal: r.isTmallGlobal === true
  };
}
function safeMediaExtFromUrl(url, fallback) {
  try {
    const ext = pathExt(new URL(url).pathname);
    if (ext) return ext;
  } catch {
    const ext = pathExt(url.split("?")[0] ?? "");
    if (ext) return ext;
  }
  return fallback;
}
function pathExt(value) {
  const ext = value.match(/\.([a-z0-9]{2,5})$/i)?.[1]?.toLowerCase();
  if (!ext) return "";
  return ["jpg", "jpeg", "png", "webp", "gif", "avif", "mp4", "webm", "flv"].includes(ext) ? `.${ext}` : "";
}
function videoOutputExt(kind) {
  if (kind === "webm") return ".webm";
  if (kind === "flv") return ".flv";
  return ".mp4";
}
function taobaoMediaFilePrefix(product) {
  return product.itemId.trim().replace(/[/\\:*?"<>|]/g, "").slice(0, 120) || "\u5546\u54C1";
}
function buildTaobaoProductMedia(product, descImages = []) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const filePrefix = taobaoMediaFilePrefix(product);
  const add = (asset) => {
    const url = asset.url.trim();
    if (!url || seen.has(url)) return;
    seen.add(url);
    out.push({ ...asset, url });
  };
  const mainImages = product.images?.length ? product.images : product.mainImage ? [product.mainImage] : [];
  mainImages.forEach((url, index) => {
    add({
      url,
      kind: "image",
      title: `\u4E3B\u56FE ${index + 1}`,
      filename: `\u4E3B\u56FE_${index + 1}_${filePrefix}${safeMediaExtFromUrl(url, ".jpg")}`
    });
  });
  const skuImageUrls = Array.from(new Set(
    (product.skus ?? []).map((sku) => sku.image.trim()).filter(Boolean)
  ));
  skuImageUrls.forEach((url, index) => {
    add({
      url,
      kind: "image",
      title: `SKU\u56FE ${index + 1}`,
      filename: `SKU\u56FE_${index + 1}_${filePrefix}${safeMediaExtFromUrl(url, ".jpg")}`
    });
  });
  const videos = product.videos ?? [];
  videos.forEach((video, index) => {
    add({
      ...video,
      title: `\u4E3B\u56FE\u89C6\u9891 ${index + 1}`,
      filename: `\u89C6\u9891_${index + 1}_${filePrefix}${videoOutputExt(video.kind)}`
    });
  });
  descImages.slice(0, 80).forEach((url, index) => {
    add({
      url,
      kind: "image",
      title: `\u8BE6\u60C5\u9875 ${index + 1}`,
      filename: `\u8BE6\u60C5\u9875_${index + 1}_${filePrefix}${safeMediaExtFromUrl(url, ".jpg")}`
    });
  });
  return out;
}

// packages/tx/taobao/detail/image-file-cache.ts
var import_plugins12 = require("@dabi/plugins");
var queues = /* @__PURE__ */ new Map();
function identity(itemId, kind, url) {
  return {
    targetKey: `taobao:item:${itemId}`,
    resourceKind: `taobao.${kind}.image`,
    sourceIdentity: `${itemId}:${stableHash(url)}`
  };
}
async function saveTaobaoImageFiles(itemId, kind, items, path, reuseExisting = true) {
  const key = `${itemId}:${kind}`;
  const previous = queues.get(key) ?? Promise.resolve();
  const task = previous.then(() => saveImageFiles(itemId, kind, items, path, reuseExisting));
  const tail = task.then(() => void 0, () => void 0);
  queues.set(key, tail);
  try {
    return await task;
  } finally {
    if (queues.get(key) === tail) queues.delete(key);
  }
}
async function saveImageFiles(itemId, kind, items, path, reuseExisting) {
  if (!itemId || !items.length || items.some((item) => !item.url)) {
    return { ok: false, saved: [], failed: [], message: "\u672A\u83B7\u53D6\u5230\u5B8C\u6574\u56FE\u7247\u4FE1\u606F" };
  }
  const keys = items.map((item) => identity(itemId, kind, item.url));
  const cached = reuseExisting ? import_plugins12.resourceCache.getMany(keys) : [];
  const saved = [];
  const failed = [];
  let dataDir;
  for (const [index, item] of items.entries()) {
    const status = cached[index];
    if (status?.phase === "ready" && status.outputPath && status.fileId && status.metadata?.imageUrl === item.url) {
      saved.push({ path: status.outputPath, fileId: status.fileId, url: item.url, fileName: item.fileName });
      dataDir ??= status.dataDir;
      continue;
    }
    const result = await import_plugins12.resourceCache.run(keys[index], () => (0, import_plugins12.saveImages)({
      mode: "files",
      path,
      items: [item],
      resourceCacheMetadata: { imageUrl: item.url }
    }));
    if (result.ok && result.saved.length === 1 && !result.failed.length && result.saved[0]?.fileId) {
      saved.push({ ...result.saved[0], url: item.url });
      dataDir ??= result.dataDir;
    } else {
      failed.push({ url: item.url, fileName: item.fileName, message: "\u56FE\u7247\u4E0B\u8F7D\u5931\u8D25" });
    }
  }
  if (saved.length !== items.length || failed.length) return { ok: false, saved, failed, dataDir };
  return { ok: true, saved, failed, dataDir };
}

// packages/tx/taobao/detail/desc-image-cache.ts
var descImagesByItemId = /* @__PURE__ */ new Map();
function normalizedItemId(itemId) {
  return itemId.trim();
}
function narrowTaobaoDescImages(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return [];
  const images = value.descImages;
  return Array.isArray(images) ? images.filter((url) => typeof url === "string" && url.trim().length > 0) : [];
}
function cacheTaobaoDescImages(itemId, images) {
  const key = normalizedItemId(itemId);
  if (!key) return [];
  const seen = /* @__PURE__ */ new Set();
  const normalized = images.map((url) => url.trim()).filter((url) => {
    if (!url || seen.has(url)) return false;
    seen.add(url);
    return true;
  });
  if (normalized.length > 0) descImagesByItemId.set(key, normalized);
  return [...normalized];
}
function cachedTaobaoDescImages(itemId) {
  const cached = descImagesByItemId.get(normalizedItemId(itemId));
  return cached ? [...cached] : [];
}

// packages/tx/taobao/detail/unavailable-images.ts
var import_plugins13 = require("@dabi/plugins");
async function unavailableDetailImages(urls, sourceUrl) {
  let itemId = "";
  try {
    itemId = new URL(sourceUrl ?? "").searchParams.get("id") ?? "";
  } catch {
  }
  const candidates = [...new Set(urls)].filter((value) => {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && !url.username && !url.password && !url.port && (url.hostname === "alicdn.com" || url.hostname.endsWith(".alicdn.com"));
    } catch {
      return false;
    }
  });
  if (!itemId || !candidates.length) return /* @__PURE__ */ new Set();
  const result = await (0, import_plugins13.evalPage)(`(async function () {
    if (new URL(location.href).searchParams.get('id') !== ${JSON.stringify(itemId)}) return [];
    var urls = ${JSON.stringify(candidates)};
    var unavailable = [];
    var next = 0;
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 5000);
    async function check() {
      while (next < urls.length && !controller.signal.aborted) {
        var url = urls[next++];
        try {
          // \u4E0E\u4E0B\u8F7D\u4E00\u81F4\u4F7F\u7528 GET\uFF1B\u53EA\u8BFB\u53D6\u72B6\u6001\u540E\u53D6\u6D88\u54CD\u5E94\u4F53\uFF0C\u4E0D\u91CD\u4E0B\u6574\u5F20\u56FE\u7247\u3001\u4E0D\u4F7F\u7528\u5360\u4F4D\u56FE\u3002
          var response = await fetch(url, { credentials: 'omit', redirect: 'error', signal: controller.signal });
          if (response.status === 404 || response.status === 410) unavailable.push(url);
          if (response.body) await response.body.cancel().catch(function () {});
        } catch (_) { /* \u8D85\u65F6\u3001\u8DE8\u57DF\u6216\u5176\u4ED6\u5931\u8D25\u4E0D\u80FD\u8BA4\u5B9A\u4E3A\u539F\u56FE\u5931\u6548\u3002 */ }
      }
    }
    try {
      await Promise.all(Array.from({ length: Math.min(4, urls.length) }, check));
      return unavailable;
    } finally { clearTimeout(timer); }
  })()`, { timeoutMs: 7e3 }).catch(() => null);
  return new Set(Array.isArray(result) ? result.filter((url) => typeof url === "string" && candidates.includes(url)) : []);
}

// packages/tx/taobao/detail/media-action.ts
var DETAIL_IMAGE_SUBMISSION_WIDTH = 500;
var DETAIL_IMAGE_SUBMISSION_MAX_HEIGHT = 47500;
var DETAIL_IMAGE_SUBMISSION_QUALITY = 92;
var DETAIL_IMAGE_SUBMISSION_DERIVATIVE_KEY = "ai-reference";
var DETAIL_IMAGE_PROGRESS_START = 10;
var DETAIL_IMAGE_PROGRESS_MIDDLE = 70;
var DETAIL_IMAGE_PROGRESS_CAP = 90;
var DETAIL_IMAGE_PROGRESS_STAGE_MS = 2e3;
var DETAIL_IMAGE_PROGRESS_INTERVAL_MS = 100;
function payloadRecord(value) {
  return value && typeof value === "object" ? value : {};
}
function stringList(value) {
  return Array.isArray(value) ? value.filter((item) => typeof item === "string" && item.trim().length > 0) : [];
}
function stringField(value) {
  return typeof value === "string" ? value.trim() : "";
}
function mediaAssetItems(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    if (!item || typeof item !== "object") return null;
    const raw = item;
    const url = stringField(raw.url);
    if (!url) return null;
    const kind = raw.kind === "mp4" || raw.kind === "hls" || raw.kind === "webm" || raw.kind === "flv" || raw.kind === "unknown-video" ? raw.kind : "image";
    return {
      url,
      kind,
      title: stringField(raw.title) || void 0,
      cover: stringField(raw.cover) || void 0,
      filename: stringField(raw.filename) || void 0,
      mime: stringField(raw.mime) || void 0,
      resourceCacheKey: stringField(raw.resourceCacheKey) || void 0
    };
  }).filter((item) => item !== null);
}
function itemIdFromPayloadOrUrl(payload, sourceUrl) {
  const payloadItemId = stringField(payload.itemId);
  if (payloadItemId) return payloadItemId;
  if (!sourceUrl) return "";
  try {
    return new URL(sourceUrl).searchParams.get("id")?.trim() ?? "";
  } catch {
    return "";
  }
}
function detailImageAssets(itemId, descImages) {
  return buildTaobaoProductMedia({
    itemId: itemId || "\u5546\u54C1",
    title: "",
    mainImage: ""
  }, descImages).filter((item) => item.kind === "image" && /^详情页\s+\d+/.test(item.title ?? ""));
}
function imageItems(assets) {
  return assets.map((asset) => ({
    url: asset.url,
    fileName: asset.filename,
    title: asset.title,
    mimeType: asset.mime,
    referer: "https://item.taobao.com/",
    resourceCacheKey: asset.resourceCacheKey
  }));
}
async function readDetailImageAssets(payload, sourceUrl) {
  const itemId = itemIdFromPayloadOrUrl(payload, sourceUrl);
  let descImages = isProductResultRequest(payload) ? [] : cachedTaobaoDescImages(itemId);
  if (descImages.length === 0) {
    const raw = await (0, import_plugins14.evalPage)(TAOBAO_DESC_IMAGE_DOM_EXTRACT_JS).catch(() => null);
    descImages = cacheTaobaoDescImages(itemId, narrowTaobaoDescImages(raw));
  }
  return detailImageAssets(itemId, descImages);
}
function mediaOutputPath(payload, sourceUrl) {
  const itemId = itemIdFromPayloadOrUrl(payload, sourceUrl);
  return taobaoProductDownloadPath(itemId);
}
function outputFilesOf(result) {
  return result.saved.map((file) => file.path);
}
function fileIdsOf(result) {
  return result.saved.map((file) => file.fileId).filter((fileId) => Boolean(fileId));
}
function emitMediaActionProgress(message, progress) {
  (0, import_plugins14.updateActionStatus)({
    phase: "running",
    message,
    progress
  });
}
async function withDetailImageSimulatedProgress(task) {
  const message = "\u6B63\u5728\u4E0B\u8F7D\u5E76\u751F\u6210\u8BE6\u60C5\u9875\u957F\u56FE...";
  let progress = DETAIL_IMAGE_PROGRESS_START;
  emitMediaActionProgress(message, progress);
  const startedAt = Date.now();
  const timer = setInterval(() => {
    const elapsed = Date.now() - startedAt;
    const next = elapsed <= DETAIL_IMAGE_PROGRESS_STAGE_MS ? DETAIL_IMAGE_PROGRESS_START + (DETAIL_IMAGE_PROGRESS_MIDDLE - DETAIL_IMAGE_PROGRESS_START) * elapsed / DETAIL_IMAGE_PROGRESS_STAGE_MS : DETAIL_IMAGE_PROGRESS_MIDDLE + (DETAIL_IMAGE_PROGRESS_CAP - DETAIL_IMAGE_PROGRESS_MIDDLE) * (elapsed - DETAIL_IMAGE_PROGRESS_STAGE_MS) / DETAIL_IMAGE_PROGRESS_STAGE_MS;
    const rounded = Math.min(DETAIL_IMAGE_PROGRESS_CAP, Math.round(next));
    if (rounded <= progress) return;
    progress = rounded;
    emitMediaActionProgress(message, progress);
    if (progress >= DETAIL_IMAGE_PROGRESS_CAP) clearInterval(timer);
  }, DETAIL_IMAGE_PROGRESS_INTERVAL_MS);
  try {
    return await task();
  } finally {
    clearInterval(timer);
  }
}
function mediaLabelForCapability(capability) {
  if (capability === "taobao.product.downloadMainImages") return "\u4E3B\u56FE";
  if (capability === "taobao.product.downloadDetailImageFiles") return "\u8BE6\u60C5\u9875\u591A\u56FE";
  if (capability === "taobao.product.downloadSkuImages") return "SKU\u56FE";
  return "\u5A92\u4F53";
}
function usesSingleImageCache(actionId) {
  return actionId === "reference-main-images" || actionId === "reference-detail-image-files";
}
async function completeImageFilesAction(runId, name, expectedCount, result, context, sourceUrls) {
  context.signal?.throwIfAborted();
  const unavailable = name === "\u8BE6\u60C5\u9875\u591A\u56FE" ? await unavailableDetailImages(result.failed.flatMap((item) => item.url && sourceUrls.includes(item.url) ? [item.url] : []), context.url) : /* @__PURE__ */ new Set();
  context.signal?.throwIfAborted();
  const skippedCount = result.failed.filter((item) => item.url && unavailable.has(item.url)).length;
  const incompleteCount = result.failed.length - skippedCount;
  if (skippedCount === expectedCount && result.saved.length === 0) {
    return { status: "error", runId, errorCode: "ORIGINAL_IMAGES_UNAVAILABLE", message: "\u6CA1\u6709\u53EF\u4E0B\u8F7D\u7684\u56FE\u7247" };
  }
  if (!result.ok && !skippedCount || incompleteCount > 0 || result.saved.length + skippedCount !== expectedCount) {
    return {
      status: "error",
      runId,
      errorCode: "IMAGES_INCOMPLETE",
      message: `\u5DF2\u4E0B\u8F7D ${result.saved.length}/${expectedCount - skippedCount} \u5F20\u56FE\u7247\uFF0C\u8BF7\u91CD\u8BD5\u8865\u9F50`
    };
  }
  const fileIds = fileIdsOf(result);
  if (usesSingleImageCache(context.actionId) && !isProductResultRequest(context.payload) && fileIds.length === result.saved.length) {
    import_plugins14.resourceCache.registerFiles?.(fileIds);
  }
  return {
    status: "done",
    runId,
    name,
    count: result.saved.length,
    outputFiles: outputFilesOf(result),
    fileIds,
    dataDir: result.dataDir,
    message: "\u5DF2\u4E0B\u8F7D"
  };
}
var runTaobaoMediaDownloadAction = async (context) => {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  const payload = payloadRecord(context.payload);
  const ids = stringList(payload.ids ?? payload.mediaIds);
  const items = mediaAssetItems(payload.items);
  const id = stringField(payload.id) || context.resourceId;
  const filename = stringField(payload.filename ?? payload.fileName) || void 0;
  const outputPath = mediaOutputPath(payload, context.url);
  const checkImageFiles = usesSingleImageCache(context.actionId);
  if (context.capability === "taobao.product.downloadDetailImageFiles") emitMediaActionProgress("\u6B63\u5728\u51C6\u5907\u8BE6\u60C5\u9875\u56FE\u7247...", 8);
  if (context.capability === "taobao.product.downloadMainVideos") {
    const videoItems = items.filter((item) => item.kind !== "image");
    emitMediaActionProgress("\u6B63\u5728\u4E0B\u8F7D\u4E3B\u56FE\u89C6\u9891...", 36);
    const result = await (0, import_plugins14.saveVideos)({ id, ids, items: videoItems, path: outputPath, fileName: filename });
    if (result.queued) emitMediaActionProgress("\u6B63\u5728\u6574\u7406\u4E3B\u56FE\u89C6\u9891\u6587\u4EF6...", 92);
    return result.queued ? { status: "done", runId, progress: 0, count: result.saved.length || Math.max(1, ids.length || items.length), outputFiles: outputFilesOf(result), dataDir: result.dataDir, message: "\u5DF2\u4E0B\u8F7D" } : { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: result.message || "\u5A92\u4F53\u8D44\u6E90\u4E0D\u53EF\u7528" };
  }
  if (context.capability === "taobao.product.downloadDetailImages" && ids.length === 0) {
    emitMediaActionProgress("\u6B63\u5728\u8BFB\u53D6\u8BE6\u60C5\u9875\u56FE\u7247...", 8);
    const sourceAssets = await readDetailImageAssets(payload, context.url);
    if (!sourceAssets.length) {
      return { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: "\u672A\u83B7\u53D6\u5230\u8BE6\u60C5\u9875\u6570\u636E" };
    }
    context.signal?.throwIfAborted();
    const unavailable = await unavailableDetailImages(sourceAssets.map((item) => item.url), context.url);
    context.signal?.throwIfAborted();
    const assets = sourceAssets.filter((item) => !unavailable.has(item.url));
    if (!assets.length) {
      return { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: "\u6CA1\u6709\u53EF\u62FC\u63A5\u7684\u8BE6\u60C5\u9875\u56FE\u7247" };
    }
    const result = await withDetailImageSimulatedProgress(() => (0, import_plugins14.saveImages)({
      mode: "vertical",
      path: outputPath,
      fileName: filename || "\u8BE6\u60C5\u9875\u957F\u56FE.png",
      items: imageItems(assets),
      derivatives: [{
        key: DETAIL_IMAGE_SUBMISSION_DERIVATIVE_KEY,
        width: DETAIL_IMAGE_SUBMISSION_WIDTH,
        maxHeight: DETAIL_IMAGE_SUBMISSION_MAX_HEIGHT,
        quality: DETAIL_IMAGE_SUBMISSION_QUALITY,
        role: "reference"
      }]
    }));
    if (!result.ok || isProductResultRequest(payload) && (result.failed.length > 0 || result.saved.length !== 1)) {
      return { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: "\u8BE6\u60C5\u9875\u957F\u56FE\u751F\u6210\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5" };
    }
    emitMediaActionProgress("\u6B63\u5728\u6574\u7406\u8BE6\u60C5\u9875\u957F\u56FE\u6587\u4EF6...", 92);
    const referenceFile = result.derivatives?.[DETAIL_IMAGE_SUBMISSION_DERIVATIVE_KEY];
    return {
      status: "done",
      runId,
      name: "\u8BE6\u60C5\u9875\u957F\u56FE",
      progress: 0,
      count: assets.length,
      outputFiles: outputFilesOf(result),
      fileIds: fileIdsOf(result),
      dataDir: result.dataDir,
      message: "\u5DF2\u4E0B\u8F7D",
      context: {
        referenceOutputFiles: referenceFile ? [referenceFile.path] : [],
        referenceMarkdown: referenceFile ? `- @\u8BE6\u60C5\u9875\u957F\u56FE: \u5DF2\u751F\u6210 ${DETAIL_IMAGE_SUBMISSION_WIDTH}px \u5BBD\u3001\u9AD8\u5EA6\u4E0D\u8D85\u8FC7 ${DETAIL_IMAGE_SUBMISSION_MAX_HEIGHT}px \u7684\u63D0\u4EA4\u526F\u672C\u3002` : "- @\u8BE6\u60C5\u9875\u957F\u56FE: \u63D0\u4EA4\u526F\u672C\u751F\u6210\u5931\u8D25\uFF0C\u672C\u6B21\u672A\u9644\u52A0\u5B8C\u6574\u957F\u56FE\u3002"
      }
    };
  }
  if (context.capability === "taobao.product.downloadDetailImageFiles" && ids.length === 0) {
    emitMediaActionProgress("\u6B63\u5728\u8BFB\u53D6\u8BE6\u60C5\u9875\u56FE\u7247...", 24);
    const assets = await readDetailImageAssets(payload, context.url);
    if (!assets.length) {
      return { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: "\u672A\u83B7\u53D6\u5230\u8BE6\u60C5\u9875\u6570\u636E" };
    }
    emitMediaActionProgress("\u6B63\u5728\u4E0B\u8F7D\u8BE6\u60C5\u9875\u56FE\u7247...", 36);
    const result = checkImageFiles ? await saveTaobaoImageFiles(itemIdFromPayloadOrUrl(payload, context.url), "detail-image-files", imageItems(assets), outputPath, !isProductResultRequest(payload)) : await (0, import_plugins14.saveImages)({ mode: "files", path: outputPath, items: imageItems(assets) });
    if (result.ok) emitMediaActionProgress("\u6B63\u5728\u6574\u7406\u8BE6\u60C5\u9875\u56FE\u7247\u6587\u4EF6...", 92);
    return completeImageFilesAction(runId, "\u8BE6\u60C5\u9875\u591A\u56FE", assets.length, result, context, assets.map((item) => item.url));
  }
  if (context.capability === "taobao.product.downloadDetailImages") {
    const result = await withDetailImageSimulatedProgress(() => (0, import_plugins14.saveImages)({
      mode: "vertical",
      id,
      ids,
      path: outputPath,
      fileName: filename
    }));
    if (result.ok) emitMediaActionProgress("\u6B63\u5728\u6574\u7406\u8BE6\u60C5\u9875\u957F\u56FE\u6587\u4EF6...", 92);
    return result.ok ? { status: "done", runId, name: "\u8BE6\u60C5\u9875\u957F\u56FE", progress: 0, count: result.saved.length || ids.length, outputFiles: outputFilesOf(result), fileIds: fileIdsOf(result), dataDir: result.dataDir, message: "\u5DF2\u4E0B\u8F7D" } : { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: "\u8BE6\u60C5\u9875\u957F\u56FE\u751F\u6210\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5" };
  }
  if (context.capability === "taobao.product.downloadMainImages" || context.capability === "taobao.product.downloadDetailImageFiles" || context.capability === "taobao.product.downloadSkuImages") {
    const mediaLabel = mediaLabelForCapability(context.capability);
    const imageAssets = items.filter((item) => item.kind === "image");
    if (imageAssets.length > 0) {
      emitMediaActionProgress(`\u6B63\u5728\u4E0B\u8F7D${mediaLabel}...`, context.capability === "taobao.product.downloadMainImages" ? 8 : 36);
      const kind = context.capability === "taobao.product.downloadMainImages" ? "main-images" : "detail-image-files";
      const result2 = !checkImageFiles ? await (0, import_plugins14.saveImages)({ mode: "files", path: outputPath, items: imageItems(imageAssets) }) : await saveTaobaoImageFiles(itemIdFromPayloadOrUrl(payload, context.url), kind, imageItems(imageAssets), outputPath, !isProductResultRequest(payload));
      if (result2.ok) emitMediaActionProgress(`\u6B63\u5728\u6574\u7406${mediaLabel}\u6587\u4EF6...`, 92);
      if (context.capability === "taobao.product.downloadMainImages" || context.capability === "taobao.product.downloadDetailImageFiles" || isProductResultRequest(payload)) {
        return completeImageFilesAction(runId, mediaLabel, imageAssets.length, result2, context, imageAssets.map((item) => item.url));
      }
      return result2.ok ? { status: "done", runId, name: mediaLabel, progress: 0, count: result2.saved.length || imageAssets.length, outputFiles: outputFilesOf(result2), fileIds: fileIdsOf(result2), dataDir: result2.dataDir, message: "\u5DF2\u4E0B\u8F7D" } : { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: result2.message || "\u56FE\u7247\u4E0B\u8F7D\u5931\u8D25" };
    }
    if (ids.length === 0) {
      return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u5A92\u4F53\u8D44\u6E90" };
    }
    emitMediaActionProgress(`\u6B63\u5728\u4E0B\u8F7D${mediaLabel}...`, 36);
    const result = await (0, import_plugins14.saveImages)({ mode: "files", id, ids, path: outputPath });
    if (result.ok) emitMediaActionProgress(`\u6B63\u5728\u6574\u7406${mediaLabel}\u6587\u4EF6...`, 92);
    return result.ok ? { status: "done", runId, name: mediaLabel, progress: 0, count: result.saved.length || ids.length, outputFiles: outputFilesOf(result), fileIds: fileIdsOf(result), dataDir: result.dataDir, message: "\u5DF2\u4E0B\u8F7D" } : { status: "error", runId, errorCode: "MEDIA_NOT_FOUND", message: result.message || "\u5A92\u4F53\u8D44\u6E90\u4E0D\u53EF\u7528" };
  }
  return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u7684\u6DD8\u5B9D\u8BE6\u60C5\u5A92\u4F53\u52A8\u4F5C" };
};

// packages/tx/taobao/detail/analysis-report-specs.ts
var TAOBAO_PRODUCT_ANALYSIS_REPORTS = [
  {
    kind: "audience",
    resourceId: "taobao:product-audience-report",
    token: "@\u4EBA\u7FA4\u7ED3\u6784\u6570\u636E",
    label: "\u4EBA\u7FA4\u7ED3\u6784\u6570\u636E",
    cardTitle: "\u4EBA\u7FA4\u7ED3\u6784\u6570\u636E",
    description: "\u5546\u54C1\u6700\u8FD130\u5929\u4EBA\u7FA4\u7ED3\u6784\u5206\u6790\u62A5\u8868",
    capability: "taobao.product.exportAudienceReport",
    actionId: "export-audience-report",
    cacheResourceKind: "taobao.product-audience-report.csv",
    cacheSourceSuffix: "audience:recent30"
  },
  {
    kind: "core-metrics",
    resourceId: "taobao:product-core-metrics-report",
    token: "@\u5546\u54C1\u6307\u6807\u6570\u636E",
    label: "\u5546\u54C1\u6307\u6807\u6570\u636E",
    cardTitle: "\u5546\u54C1\u6307\u6807\u6570\u636E",
    description: "\u5546\u54C1\u4E09\u4E2A\u65F6\u95F4\u6BB5\u7684\u6838\u5FC3\u6307\u6807\u6570\u636E",
    capability: "taobao.product.exportCoreMetricsReport",
    actionId: "export-core-metrics-report",
    cacheResourceKind: "taobao.product-core-metrics-report.csv",
    cacheSourceSuffix: "core-metrics:three-periods"
  },
  {
    kind: "promotion",
    resourceId: "taobao:product-promotion-report",
    token: "@\u63A8\u5E7F\u6570\u636E",
    label: "\u63A8\u5E7F\u6570\u636E",
    cardTitle: "\u63A8\u5E7F\u6570\u636E",
    description: "\u5546\u54C1\u8FD17\u5929\u63A8\u5E7F\u82B1\u8D39\u6C47\u603B\u53CA\u6E20\u9053\u660E\u7EC6",
    capability: "taobao.product.exportPromotionReport",
    actionId: "export-promotion-report",
    cacheResourceKind: "taobao.product-promotion-report.csv",
    cacheSourceSuffix: "promotion:recent30"
  }
];

// packages/tx/taobao/detail/viewmodel.ts
var DETAIL_OPERATION_REPORTS_ENABLED = false;
var TAOBAO_REVIEW_QA_ANALYSIS_PROMPT = [
  "\u8BF7\u7ED3\u5408\u8FD9\u4E2A\u5546\u54C1\u7684\u8BC4\u4EF7\u6570\u636E\u548C\u95EE\u5927\u5BB6\u6570\u636E\uFF0C\u5206\u6790\u7528\u6237\u771F\u5B9E\u9700\u6C42\u548C\u8D2D\u4E70\u987E\u8651\uFF0C\u5305\u62EC\uFF1A",
  "1) \u9AD8\u9891\u597D\u8BC4\u70B9\u548C\u5DEE\u8BC4\u70B9\uFF1B",
  "2) \u53CD\u590D\u51FA\u73B0\u7684\u4F7F\u7528\u573A\u666F\u3001\u4EBA\u7FA4\u548C\u75DB\u70B9\uFF1B",
  "3) \u95EE\u5927\u5BB6\u91CC\u66B4\u9732\u7684\u8D2D\u4E70\u524D\u7591\u8651\uFF1B",
  "4) \u53EF\u4EE5\u53CD\u54FA\u4E3B\u56FE\u3001\u8BE6\u60C5\u9875\u548C\u5BA2\u670D\u8BDD\u672F\u7684\u4F18\u5316\u5EFA\u8BAE\u3002\u8BF7\u7ED9\u51FA\u7ED3\u6784\u5316\u7ED3\u8BBA\u3002",
  "@\u8BC4\u4EF7\u6570\u636E @\u95EE\u5927\u5BB6\u6570\u636E"
].join("\n");
var TAOBAO_DETAIL_PAGE_ANALYSIS_PROMPT = [
  "\u8BF7\u9010\u5C4F\u5206\u6790\u8FD9\u4E2A\u7535\u5546\u8BE6\u60C5\u9875\u7684\u5185\u5BB9\u7ED3\u6784\uFF0C\u5305\u62EC\uFF1A",
  "1) \u6BCF\u5F20\u56FE\u7684\u89C6\u89C9\u7126\u70B9\u548C\u6587\u6848\u5185\u5BB9\uFF1B",
  "2) \u5356\u70B9\u5448\u73B0\u987A\u5E8F\uFF1B",
  "3) \u89C6\u89C9\u98CE\u683C\u548C\u914D\u8272\uFF1B",
  "4) \u8F6C\u5316\u903B\u8F91\uFF08\u5982\u4F55\u4E00\u6B65\u6B65\u5F15\u5BFC\u8D2D\u4E70\uFF09\u3002\u8BF7\u8BE6\u7EC6\u63CF\u8FF0\u3002",
  "@\u8BE6\u60C5\u9875\u957F\u56FE"
].join("\n");
var TAOBAO_MAIN_IMAGE_ANALYSIS_PROMPT = [
  "\u8BF7\u9010\u5F20\u5206\u6790\u8FD9\u4E2A\u5546\u54C1\u4E3B\u56FE\u7684\u70B9\u51FB\u8F6C\u5316\u80FD\u529B\uFF0C\u5305\u62EC\uFF1A",
  "1) \u6BCF\u5F20\u4E3B\u56FE\u7684\u89C6\u89C9\u7126\u70B9\u3001\u6784\u56FE\u548C\u6587\u6848\u5185\u5BB9\uFF1B",
  "2) \u6838\u5FC3\u5356\u70B9\u662F\u5426\u6E05\u6670\u7A81\u51FA\uFF1B",
  "3) \u4EBA\u7FA4\u3001\u573A\u666F\u3001\u89C4\u683C\u3001\u4EF7\u683C\u7B49\u5173\u952E\u4FE1\u606F\u662F\u5426\u8868\u8FBE\u5145\u5206\uFF1B",
  "4) \u4E3B\u56FE\u987A\u5E8F\u662F\u5426\u80FD\u9010\u6B65\u5EFA\u7ACB\u8D2D\u4E70\u5174\u8DA3\uFF1B",
  "5) \u53EF\u4F18\u5316\u7684\u4E3B\u56FE\u987A\u5E8F\u548C\u6539\u56FE\u5EFA\u8BAE\u3002\u8BF7\u8BE6\u7EC6\u63CF\u8FF0\u3002",
  "@\u4E3B\u56FE"
].join("\n");
var TAOBAO_MAIN_VIDEO_ANALYSIS_PROMPT = [
  "\u8BF7\u5206\u6790\u8FD9\u4E2A\u5546\u54C1\u4E3B\u56FE\u89C6\u9891\u7684\u5185\u5BB9\u7ED3\u6784\u548C\u8F6C\u5316\u903B\u8F91\uFF0C\u5305\u62EC\uFF1A",
  "1) \u5F00\u59343\u79D2\u662F\u5426\u6293\u4F4F\u6CE8\u610F\u529B\uFF1B",
  "2) \u5C55\u793A\u4E86\u54EA\u4E9B\u4F7F\u7528\u573A\u666F\u3001\u529F\u80FD\u5356\u70B9\u548C\u4FE1\u4EFB\u8BC1\u636E\uFF1B",
  "3) \u955C\u5934\u8282\u594F\u3001\u5B57\u5E55\u548C\u6587\u6848\u8868\u8FBE\u662F\u5426\u6E05\u6670\uFF1B",
  "4) \u7528\u6237\u8D2D\u4E70\u987E\u8651\u662F\u5426\u88AB\u89E3\u51B3\uFF1B",
  "5) \u53EF\u590D\u7528\u7684\u89C6\u9891\u811A\u672C\u7ED3\u6784\u548C\u4F18\u5316\u5EFA\u8BAE\u3002",
  "\u8BF7\u8BE6\u7EC6\u63CF\u8FF0\u3002 @\u4E3B\u56FE\u89C6\u9891"
].join("");
var TAOBAO_GOODS_OPERATION_ANALYSIS_PROMPT = [
  "\u8BF7\u5206\u6790\u8FD9\u4E2A\u5546\u54C1\u6700\u8FD130\u5929\u7684\u6D41\u91CF\u7ED3\u6784\u53CA\u63A8\u5E7F\u6548\u679C\u6570\u636E\uFF0C\u5305\u62EC\uFF1A",
  "1) \u81EA\u7136\u6D41\u91CF\u4E0E\u4ED8\u8D39\u6D41\u91CF\u7ED3\u6784\uFF0C\u4EE5\u53CA\u4E3B\u8981\u6E20\u9053\u8868\u73B0\uFF1B",
  "2) \u63A8\u5E7F\u82B1\u8D39\u548C\u4E3B\u8981\u6D88\u8017\u6765\u6E90\uFF1B",
  "3) \u63A8\u5E7F\u6548\u679C\u6570\u636E\u8868\u73B0\uFF08\u53EF\u8BA1\u7B97\u70B9\u51FB\u7387\u7684\u6E20\u9053\u5747\u8981\u7EDF\u8BA1\u70B9\u51FB\u7387\u5E76\u663E\u793A\uFF09\uFF1B",
  "4) \u53EF\u80FD\u7684\u589E\u957F\u70B9\u3001\u98CE\u9669\u70B9\u3001\u4F18\u5148\u7EA7\u548C\u4E0B\u4E00\u6B65\u6D41\u91CF\u4F18\u5316\u53CA\u63A8\u5E7F\u6548\u679C\u5EFA\u8BAE\u3002\u8BF7\u7ED9\u51FA\u7ED3\u6784\u5316\u8BCA\u65AD",
  "@\u5546\u54C1\u6D41\u91CF\u6570\u636E"
].join("\n");
var TAOBAO_AUDIENCE_ANALYSIS_PROMPT = [
  "\u8BF7\u5206\u6790\u8FD9\u4E2A\u5546\u54C1\u6700\u8FD130\u5929\u7684\u4EBA\u7FA4\u6570\u636E\uFF0C\u5305\u62EC\uFF1A",
  "1) \u5206\u6790\u4EBA\u7FA4\u6570\u636E\u5728\u6D4F\u89C8\uFF0C\u641C\u7D22\uFF0C\u8D2D\u4E70\u884C\u4E3A\u7684\u4E3B\u8981\u8868\u73B0\uFF1B",
  "2) \u6838\u5FC3\u4EBA\u7FA4\u753B\u50CF\uFF0C\u5305\u62EC\u6027\u522B\u3001\u5E74\u9F84\u3001\u6D88\u8D39\u80FD\u529B\u3001\u57CE\u5E02\u7B49\u7EA7\u548C\u6D88\u8D39\u9891\u6B21\u7B49\u5206\u5E03\uFF1B",
  "@\u4EBA\u7FA4\u7ED3\u6784\u6570\u636E"
].join("\n");
var TAOBAO_PROMOTION_ANALYSIS_PROMPT = [
  "\u8BF7\u7ED3\u5408\u5546\u54C1\u4FE1\u606F\uFF0C\u5206\u6790\u8FD9\u4E2A\u5546\u54C1\u6700\u8FD17\u5929\u7684\u63A8\u5E7F\u82B1\u8D39\uFF1A",
  "1\uFF09\u6982\u8FF0\u603B\u82B1\u8D39\u3001\u65E5\u5747\u82B1\u8D39\u548C\u5404\u6E20\u9053\u7684\u82B1\u8D39\u5206\u5E03\uFF1B",
  "2\uFF09\u7ED3\u5408\u5404\u6E20\u9053\u82B1\u8D39\u5360\u6BD4\u548C\u65E5\u5747\u82B1\u8D39\uFF0C\u8BC6\u522B\u4E3B\u8981\u6D88\u8017\u6765\u6E90\u3001\u6295\u653E\u96C6\u4E2D\u7A0B\u5EA6\u53CA\u9700\u8981\u6838\u67E5\u7684\u95EE\u9898\uFF1B",
  "3\uFF09\u7ED9\u51FA\u6709\u6570\u636E\u4F9D\u636E\u7684\u9884\u7B97\u5206\u914D\u5EFA\u8BAE\uFF0C\u5E76\u8BF4\u660E\u9700\u8981\u8865\u5145\u7684\u6210\u6548\u6570\u636E\u3002",
  "\u6CE8\u610F\uFF1A\u73B0\u6709\u63A8\u5E7F\u6570\u636E\u4EC5\u5305\u542B\u82B1\u8D39\u53CA\u5360\u6BD4\uFF0C\u4E0D\u80FD\u636E\u6B64\u5224\u65ADROI\u3001\u8F6C\u5316\u6548\u679C\u6216\u5229\u6DA6\u3002",
  "@\u5546\u54C1\u4FE1\u606F @\u63A8\u5E7F\u6570\u636E"
].join("\n");
function mediaResourceCacheKey(asset) {
  return asset.url ? `url:${stableHash(asset.url)}` : void 0;
}
function mediaItems(assets) {
  return assets.map((asset) => ({
    url: asset.url,
    kind: asset.kind,
    title: asset.title,
    filename: asset.filename,
    mime: asset.mime,
    cover: asset.cover,
    resourceCacheKey: mediaResourceCacheKey(asset)
  }));
}
function detailImageFileName(data) {
  return `\u8BE6\u60C5\u9875_${data.itemId.trim()}.png`;
}
function visibleResourceTitle(title, count, options = {}) {
  const value = typeof count === "number" ? Number.isFinite(count) ? String(count) : "" : count?.trim() ?? "";
  if (!value) return title;
  const numeric = Number(value);
  return !options.showSingle && Number.isFinite(numeric) && numeric === 1 ? title : `${title} x ${value}`;
}
function readyTooltipWithCount(label, count, unit) {
  const value = typeof count === "number" ? Number.isFinite(count) ? String(count) : "" : count?.trim() ?? "";
  return value ? `${label}\uFF0C\u5171 ${value} ${unit}` : label;
}
function taobaoSkuListActionMetadata(itemId, skuCount) {
  const normalizedItemId2 = itemId.trim();
  return {
    cacheResourceKind: "taobao.sku-list.csv",
    cacheSourceIdentity: `SKU\u5217\u8868_${normalizedItemId2}.csv`,
    cacheLabel: "SKU\u5217\u8868 CSV",
    readyTooltip: readyTooltipWithCount("\u70B9\u51FB\u5BFC\u51FASKU\u5217\u8868", skuCount, "\u6761"),
    runningLabel: "\u5BFC\u51FA\u4E2D",
    runningMessage: "\u6B63\u5728\u5BFC\u51FASKU\u5217\u8868...",
    doneLabel: "\u9884\u89C8",
    doneTooltip: "\u5DF2\u5BFC\u51FA {count} \u6761\uFF0C\u70B9\u51FB\u9884\u89C8",
    errorLabel: "\u91CD\u8BD5",
    errorTooltip: "\u70B9\u51FB\u91CD\u8BD5\u5BFC\u51FASKU\u5217\u8868",
    initialProgress: 8
  };
}
function taobaoProductInfoActionMetadata(itemId) {
  const normalizedItemId2 = itemId.trim();
  return {
    cacheResourceKind: "taobao.product-info.txt",
    cacheSourceIdentity: `\u5546\u54C1\u4FE1\u606F_${normalizedItemId2}.txt`,
    cacheLabel: "\u5546\u54C1\u4FE1\u606F TXT",
    readyTooltip: "\u70B9\u51FB\u4E0B\u8F7D\u5546\u54C1\u4FE1\u606F",
    runningLabel: "\u4E0B\u8F7D\u4E2D",
    runningMessage: "\u6B63\u5728\u4E0B\u8F7D\u5546\u54C1\u4FE1\u606F...",
    doneLabel: "\u9884\u89C8",
    doneTooltip: "\u5546\u54C1\u4FE1\u606F\u5DF2\u4E0B\u8F7D\uFF0C\u70B9\u51FB\u9884\u89C8",
    errorLabel: "\u91CD\u8BD5",
    errorTooltip: "\u70B9\u51FB\u91CD\u8BD5\u4E0B\u8F7D\u5546\u54C1\u4FE1\u606F",
    initialProgress: 18
  };
}
function taobaoDataAssetActionMetadata(kind, itemId, visibleCount) {
  const normalizedItemId2 = itemId.trim();
  const label = kind === "review" ? "\u8BC4\u4EF7" : "\u95EE\u5927\u5BB6";
  return kind === "review" ? {
    cacheResourceKind: "taobao.review.csv",
    cacheSourceIdentity: `\u8BC4\u4EF7_${normalizedItemId2}.csv`,
    cacheLabel: "\u8BC4\u4EF7 CSV",
    readyTooltip: readyTooltipWithCount("\u70B9\u51FB\u91C7\u96C6\u8BC4\u4EF7", visibleCount, "\u6761"),
    runningLabel: "\u91C7\u96C6\u4E2D",
    runningMessage: "\u6B63\u5728\u91C7\u96C6\u8BC4\u4EF7...",
    doneLabel: "\u9884\u89C8",
    doneTooltip: "\u5DF2\u91C7\u96C6 {count} \u6761\u8BC4\u4EF7\uFF0C\u70B9\u51FB\u9884\u89C8",
    errorLabel: "\u91CD\u8BD5",
    errorTooltip: "\u70B9\u51FB\u91CD\u8BD5\u91C7\u96C6\u8BC4\u4EF7",
    initialProgress: 8,
    blockInteraction: true,
    cancelCapability: TAOBAO_SOCIAL_CANCEL_CAPABILITY,
    cancelActionId: "cancel-social-collection",
    silentCancelErrorCodes: "ACTION_CANCELLED",
    silentCancelMessages: "\u52A8\u4F5C\u5DF2\u53D6\u6D88"
  } : {
    cacheResourceKind: "taobao.qa.csv",
    cacheSourceIdentity: `\u95EE\u5927\u5BB6_${normalizedItemId2}.csv`,
    cacheLabel: "\u95EE\u5927\u5BB6 CSV",
    readyTooltip: readyTooltipWithCount(`\u70B9\u51FB\u91C7\u96C6${label}`, visibleCount, "\u6761"),
    runningLabel: "\u91C7\u96C6\u4E2D",
    runningMessage: `\u6B63\u5728\u91C7\u96C6${label}...`,
    doneLabel: "\u9884\u89C8",
    doneTooltip: `\u5DF2\u91C7\u96C6 {count} \u6761${label}\uFF0C\u70B9\u51FB\u9884\u89C8`,
    errorLabel: "\u91CD\u8BD5",
    errorTooltip: `\u70B9\u51FB\u91CD\u8BD5\u91C7\u96C6${label}`,
    initialProgress: 8,
    blockInteraction: true,
    cancelCapability: TAOBAO_SOCIAL_CANCEL_CAPABILITY,
    cancelActionId: "cancel-social-collection",
    silentCancelErrorCodes: "ACTION_CANCELLED",
    silentCancelMessages: "\u52A8\u4F5C\u5DF2\u53D6\u6D88"
  };
}
function taobaoMediaActionMetadata(kind, itemId, cacheLabel) {
  const readyTooltip = kind === "main-images" ? "\u70B9\u51FB\u4E0B\u8F7D\u5168\u90E8\u4E3B\u56FE" : kind === "detail-image-files" ? "\u70B9\u51FB\u4E0B\u8F7D\u5168\u90E8\u8BE6\u60C5\u9875\u56FE\u7247" : kind === "sku-images" ? "\u70B9\u51FB\u4E0B\u8F7D\u5168\u90E8SKU\u56FE" : `\u70B9\u51FB\u4E0B\u8F7D${cacheLabel}`;
  return {
    cacheResourceKind: `taobao.${kind}`,
    cacheSourceIdentity: `${itemId.trim()}:${kind}`,
    cacheLabel,
    readyTooltip,
    runningLabel: "\u4E0B\u8F7D\u4E2D",
    runningMessage: `\u6B63\u5728\u4E0B\u8F7D${cacheLabel}...`,
    doneLabel: kind === "main-videos" ? "\u9884\u89C8\u89C6\u9891" : "\u9884\u89C8",
    doneTooltip: `${cacheLabel}\u5DF2\u4E0B\u8F7D\uFF0C\u70B9\u51FB\u9884\u89C8`,
    errorLabel: "\u91CD\u8BD5",
    errorTooltip: `\u70B9\u51FB\u91CD\u8BD5\u4E0B\u8F7D${cacheLabel}`,
    initialProgress: kind === "main-videos" || kind === "sku-images" ? 12 : 8,
    ...kind === "detail-images" ? { referenceOutputFromCache: true } : {}
  };
}
function taobaoBlackTechGoodsReportActionMetadata(itemId) {
  const normalizedItemId2 = itemId.trim();
  return {
    cacheResourceKind: "taobao.blacktech-goods-report.csv",
    cacheSourceIdentity: `${normalizedItemId2}:recent30`,
    cacheResourceKey: "recent30",
    cacheLabel: BLACKTECH_GOODS_REPORT_RESOURCE.label,
    readyTooltip: `\u70B9\u51FB\u83B7\u53D6${BLACKTECH_GOODS_REPORT_RESOURCE.label}`,
    runningLabel: "\u83B7\u53D6\u4E2D",
    runningMessage: `\u6B63\u5728\u83B7\u53D6${BLACKTECH_GOODS_REPORT_RESOURCE.label}...`,
    doneLabel: "\u9884\u89C8",
    doneTooltip: `${BLACKTECH_GOODS_REPORT_RESOURCE.label}\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8`,
    errorLabel: "\u91CD\u8BD5",
    errorTooltip: `\u70B9\u51FB\u91CD\u8BD5\u83B7\u53D6${BLACKTECH_GOODS_REPORT_RESOURCE.label}`,
    initialProgress: 12
  };
}
function taobaoProductAnalysisReportActionMetadata(spec, itemId) {
  const normalizedItemId2 = itemId.trim();
  return {
    cacheResourceKind: spec.cacheResourceKind,
    cacheSourceIdentity: `${normalizedItemId2}:${spec.cacheSourceSuffix}`,
    cacheResourceKey: spec.kind === "core-metrics" ? "three-periods" : "recent30",
    cacheLabel: `${spec.label}\u62A5\u8868`,
    readyTooltip: `\u70B9\u51FB\u4E0B\u8F7D${spec.label}\u62A5\u8868`,
    runningLabel: "\u751F\u6210\u4E2D",
    runningMessage: `\u6B63\u5728\u751F\u6210${spec.label}\u62A5\u8868...`,
    doneLabel: "\u9884\u89C8",
    doneTooltip: `${spec.label}\u62A5\u8868\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8`,
    errorLabel: "\u91CD\u8BD5",
    errorTooltip: `\u70B9\u51FB\u91CD\u8BD5\u4E0B\u8F7D${spec.label}\u62A5\u8868`,
    initialProgress: spec.kind === "core-metrics" || spec.kind === "promotion" ? 8 : 12
  };
}
function buildTaobaoProductWelcome(data) {
  const lines = ["\u5DF2\u7ECF\u5E2E\u4F60\u770B\u4E86\u8FD9\u4E2A\u5546\u54C1 \u{1F447}"];
  if (data.title) lines.push(`\u5546\u54C1\uFF1A**${data.title}**`);
  const categoryName = data.categoryName?.trim();
  if (categoryName) lines.push(`\u{1F3F7}\uFE0F \u7C7B\u76EE\uFF1A${categoryName}`);
  if (data.priceMin != null) {
    lines.push(data.priceMax != null && data.priceMax !== data.priceMin ? `\u{1F4B0} \u4EF7\u683C\u4ECE \xA5${data.priceMin} \u5230 \xA5${data.priceMax}` : `\u{1F4B0} \u4EF7\u683C \xA5${data.priceMin}`);
  }
  if (data.skuCount != null) lines.push(`\u{1F3A8} \u4E00\u5171\u6709 ${data.skuCount} \u4E2A SKU`);
  if (data.salesDesc) lines.push(`\u{1F525} ${data.salesDesc}`);
  if (data.rateCount) lines.push(`\u2B50 \u5171\u6709 ${data.rateCount} \u6761\u8BC4\u4EF7`);
  lines.push("");
  lines.push("\u5728\u5BF9\u8BDD\u4E2D\u53EF\u4EE5\u901A\u8FC7 **`@`** \u6765\u5F15\u7528\u9875\u9762\u4E0A\u7684\u8D44\u6E90/\u6570\u636E\uFF0C\u6BD4\u5982 **`@\u4E3B\u56FE`** \u53EF\u4EE5\u628A\u4E3B\u56FE\u53D1\u7ED9AI\u8FDB\u884C\u5206\u6790\uFF0C**`@\u8BE6\u60C5\u9875\u957F\u56FE`** \u53EF\u4EE5\u53D1\u9001\u8BE6\u60C5\u9875\u957F\u56FE");
  return lines.join("\n");
}
function inferTaobaoSite(url) {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.endsWith("tmall.com") || host.endsWith("tmall.hk")) return "tmall";
  } catch {
    return "taobao";
  }
  return "taobao";
}
function isTmallGlobalDetail(data, url) {
  if (data.isTmallGlobal) return true;
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host === "tmall.hk" || host.endsWith(".tmall.hk");
  } catch {
    return false;
  }
}
function socialActionWithHover(action) {
  const payload = action.payload;
  return {
    ...action,
    payload: { ...payload, mode: "cloud" },
    metadata: { ...action.metadata, cacheTargetKey: `taobao:item:${payload.itemId}`, persistentOptions: true },
    hoverAction: { capability: TAOBAO_SOCIAL_HOVER, payload: { ...payload, kind: action.capability === "taobao.product.collectReviews" ? "review" : "qa" } }
  };
}
function socialActions(action) {
  return [socialActionWithHover(action), {
    ...action,
    id: `reference-${action.id}`,
    type: "export",
    payload: { ...action.payload, mode: "realtime", reuseSaved: true },
    // 同一资源的来源选项声明，宿主据关联资源持续核对有效文件。
    options: ["cloud", "realtime"].map((mode) => ({
      id: mode,
      label: mode === "cloud" ? "\u4E91\u7AEF" : "\u5B9E\u65F6",
      resourceId: socialResourceId(action.capability === "taobao.product.collectReviews" ? "review" : "qa", mode),
      actionId: action.id,
      payload: { ...action.payload, mode }
    }))
  }];
}
function taobaoReviewResource(data) {
  return resource("taobao:reviews", visibleResourceTitle("\u8BC4\u4EF7", data.rateCount), "data-table", "@\u8BC4\u4EF7\u6570\u636E", [
    ...socialActions(resourceAction("collect-reviews", "collect", "\u91C7\u96C6", "taobao.product.collectReviews", "\u70B9\u51FB\u91C7\u96C6\u8BC4\u4EF7", {
      itemId: data.itemId,
      maxPages: 10,
      pageSize: 20
    }, taobaoDataAssetActionMetadata("review", data.itemId, data.rateCount)))
  ], { cardActionId: "collect-reviews", doneAction: "preview" });
}
function buildTaobaoDetailBaseViewModel(input) {
  const data = input.data;
  const site = inferTaobaoSite(input.url);
  const supportsGoodsAnalysisReports = !isTmallGlobalDetail(data, input.url);
  const showOperationReports = supportsGoodsAnalysisReports && DETAIL_OPERATION_REPORTS_ENABLED;
  const analysisReports = TAOBAO_PRODUCT_ANALYSIS_REPORTS.filter((spec) => showOperationReports || spec.kind === "audience");
  const itemId = text(data.itemId);
  const category = data.categoryName || data.categoryId;
  const goods = data.title ? {
    name: text(data.title),
    image: data.mainImage ? { url: data.mainImage, alt: data.title } : void 0,
    meta: compact([
      meta("item-id", "\u5546\u54C1ID", itemId, true),
      category ? meta("category", "\u7C7B\u76EE", category) : null
    ])
  } : null;
  const questionCount = typeof data.questionCount === "number" && data.questionCount > 0 ? data.questionCount : void 0;
  const media = buildTaobaoProductMedia(data);
  const mainImages = media.filter((item) => item.kind === "image" && /^主图\s+\d+/.test(item.title ?? ""));
  const skuImages = media.filter((item) => item.kind === "image" && /^SKU图\s+\d+/.test(item.title ?? ""));
  const videos = media.filter((item) => item.kind !== "image" && /^主图视频\s+\d+/.test(item.title ?? ""));
  const hasMainVideos = videos.length > 0;
  const hasReviewsResource = Boolean(data.rateCount);
  const hasQaResource = true;
  const mainImageMetadata = taobaoMediaActionMetadata("main-images", data.itemId, "\u4E3B\u56FE");
  const detailImageMetadata = taobaoMediaActionMetadata("detail-images", data.itemId, "\u8BE6\u60C5\u9875\u957F\u56FE");
  const detailImageFilesMetadata = taobaoMediaActionMetadata("detail-image-files", data.itemId, "\u8BE6\u60C5\u9875\u591A\u56FE");
  const mainVideoMetadata = taobaoMediaActionMetadata("main-videos", data.itemId, "\u4E3B\u56FE\u89C6\u9891");
  const skuImageMetadata = taobaoMediaActionMetadata("sku-images", data.itemId, "SKU\u56FE");
  const mainImageCount = data.images?.length || 1;
  const mainImageTitle = visibleResourceTitle("\u4E3B\u56FE", mainImageCount);
  const detailImageCount = input.descImageCount;
  const detailImageTitle = visibleResourceTitle("\u8BE6\u60C5\u9875\u957F\u56FE", detailImageCount, { showSingle: true });
  const detailImageFilesTitle = visibleResourceTitle("\u8BE6\u60C5\u9875\u591A\u56FE", detailImageCount, { showSingle: true });
  const mainVideoTitle = visibleResourceTitle("\u4E3B\u56FE\u89C6\u9891", videos.length, { showSingle: true });
  const skuImageCount = skuImages.length;
  const skuImageTitle = visibleResourceTitle("SKU\u56FE", skuImageCount);
  const skuListTitle = visibleResourceTitle("SKU\u5217\u8868", data.skus?.length);
  const qaTitle = visibleResourceTitle("\u95EE\u5927\u5BB6", questionCount, { showSingle: true });
  const resources = compact([
    resource("taobao:product-info", "\u5546\u54C1\u4FE1\u606F", "document", "@\u5546\u54C1\u4FE1\u606F", [
      resourceAction("download-product-info", "download", "\u4E0B\u8F7D", "taobao.product.downloadInfo", "\u70B9\u51FB\u4E0B\u8F7D\u5546\u54C1\u4FE1\u606F", {
        title: data.title,
        itemId: data.itemId,
        categoryName: data.categoryName,
        categoryId: data.categoryId,
        priceMin: data.priceMin,
        priceMax: data.priceMax,
        salesDesc: data.salesDesc,
        rateCount: data.rateCount,
        shopName: data.shopName
      }, taobaoProductInfoActionMetadata(data.itemId))
    ], { cardActionId: "download-product-info", doneAction: "preview" }),
    hasMainVideos ? resource("taobao:main-videos", mainVideoTitle, "video-set", "@\u4E3B\u56FE\u89C6\u9891", [
      resourceAction("download-main-videos", "download", "\u4E0B\u8F7D", "taobao.product.downloadMainVideos", "\u70B9\u51FB\u4E0B\u8F7D\u4E3B\u56FE\u89C6\u9891", {
        id: "taobao:main-videos",
        itemId: data.itemId,
        items: mediaItems(videos)
      }, mainVideoMetadata)
    ], { cardActionId: "download-main-videos" }) : null,
    data.images?.length || data.mainImage ? resource("taobao:main-images", mainImageTitle, "image-set", "@\u4E3B\u56FE", [
      resourceAction("reference-main-images", "reference", "\u4E0B\u8F7D", "taobao.product.downloadMainImages", "\u70B9\u51FB\u4E0B\u8F7D\u5168\u90E8\u4E3B\u56FE", {
        id: "taobao:main-images",
        itemId: data.itemId,
        items: mediaItems(mainImages)
      }, mainImageMetadata)
    ], { cardActionId: "reference-main-images" }) : null,
    resource("taobao:detail-images", detailImageTitle, "image-set", "@\u8BE6\u60C5\u9875\u957F\u56FE", [
      resourceAction("download-detail-images", "download", "\u4E0B\u8F7D", "taobao.product.downloadDetailImages", "\u70B9\u51FB\u4E0B\u8F7D\u8BE6\u60C5\u9875\u957F\u56FE", {
        id: "taobao:detail-images",
        itemId: data.itemId,
        mode: "vertical",
        filename: detailImageFileName(data)
      }, detailImageMetadata)
    ], { cardActionId: "download-detail-images" }),
    resource("taobao:detail-image-files", detailImageFilesTitle, "image-set", "@\u8BE6\u60C5\u9875\u591A\u56FE", [
      resourceAction("reference-detail-image-files", "reference", "\u4E0B\u8F7D", "taobao.product.downloadDetailImageFiles", "\u70B9\u51FB\u4E0B\u8F7D\u5168\u90E8\u8BE6\u60C5\u9875\u56FE\u7247", {
        id: "taobao:detail-image-files",
        itemId: data.itemId,
        mode: "files"
      }, detailImageFilesMetadata)
    ], { cardActionId: "reference-detail-image-files" }),
    skuImageCount > 0 ? resource("taobao:sku-images", skuImageTitle, "image-set", "@SKU\u56FE", [
      resourceAction("download-sku-images", "download", "\u4E0B\u8F7D", "taobao.product.downloadSkuImages", "\u70B9\u51FB\u4E0B\u8F7D\u5168\u90E8SKU\u56FE", {
        id: "taobao:sku-images",
        itemId: data.itemId,
        items: mediaItems(skuImages)
      }, skuImageMetadata)
    ], { cardActionId: "download-sku-images" }) : null,
    data.skus?.length ? resource("taobao:sku-list", skuListTitle, "data-table", "@SKU\u5217\u8868", [
      resourceAction("export-sku-list", "export", "\u5BFC\u51FA", "taobao.product.exportSkuList", "\u70B9\u51FB\u5BFC\u51FASKU\u5217\u8868", {
        itemId: data.itemId,
        title: data.title,
        skus: data.skus ?? []
      }, taobaoSkuListActionMetadata(data.itemId, data.skus.length))
    ], { cardActionId: "export-sku-list", doneAction: "preview" }) : null,
    hasReviewsResource ? taobaoReviewResource(data) : null,
    hasQaResource ? resource("taobao:qa", qaTitle, "data-table", "@\u95EE\u5927\u5BB6\u6570\u636E", [
      ...socialActions(resourceAction("collect-qa", "collect", "\u91C7\u96C6", "taobao.product.collectQa", "\u70B9\u51FB\u91C7\u96C6\u95EE\u5927\u5BB6", {
        itemId: data.itemId,
        maxPages: 3,
        pageSize: 10,
        collectTags: true
      }, taobaoDataAssetActionMetadata("qa", data.itemId, questionCount)))
    ], { cardActionId: "collect-qa", doneAction: "preview" }) : null,
    showOperationReports ? {
      ...resource(BLACKTECH_GOODS_REPORT_RESOURCE.resourceId, BLACKTECH_GOODS_REPORT_RESOURCE.cardTitle, "metric", BLACKTECH_GOODS_REPORT_RESOURCE.token, [
        resourceAction("fetch-blacktech-goods-report", "collect", "\u83B7\u53D6", TAOBAO_FETCH_BLACKTECH_GOODS_REPORT_CAPABILITY, `\u70B9\u51FB\u83B7\u53D6${BLACKTECH_GOODS_REPORT_RESOURCE.label}`, {
          itemId: data.itemId,
          title: data.title
        }, taobaoBlackTechGoodsReportActionMetadata(data.itemId))
      ], { cardActionId: "fetch-blacktech-goods-report", doneAction: "preview" }),
      previewable: true
    } : null,
    ...supportsGoodsAnalysisReports ? analysisReports.map((spec) => ({
      ...resource(spec.resourceId, spec.cardTitle, "metric", spec.token, [
        resourceAction(spec.actionId, "export", "\u4E0B\u8F7D", spec.capability, `\u70B9\u51FB\u4E0B\u8F7D${spec.label}\u62A5\u8868`, {
          itemId: data.itemId,
          title: data.title
        }, taobaoProductAnalysisReportActionMetadata(spec, data.itemId))
      ], { cardActionId: spec.actionId, doneAction: "preview" }),
      previewable: true
    })) : []
  ]);
  const socialSourceResources = resources.flatMap((entry) => {
    const kind = entry.id === "taobao:reviews" ? "review" : entry.id === "taobao:qa" ? "qa" : null;
    if (!kind) return [];
    const action = entry.actions.find((action2) => action2.id === entry.metadata?.cardActionId);
    return ["cloud", "realtime"].map((mode) => {
      const identity2 = socialCacheIdentity(itemId, kind, mode);
      return resource(socialResourceId(kind, mode), entry.title, entry.type, void 0, [{
        ...action,
        hoverAction: void 0,
        payload: { ...action.payload, mode },
        metadata: {
          ...action.metadata,
          cacheTargetKey: identity2.targetKey,
          cacheSourceIdentity: identity2.sourceIdentity,
          doneTooltip: "\u6587\u4EF6\u5DF2\u5BFC\u51FA\uFF0C\u70B9\u51FB\u9884\u89C8",
          doneStatusLabel: "\u5DF2\u5BFC\u51FA"
        }
      }], { cardActionId: action.id, doneAction: "preview" });
    });
  });
  const suggestions = compact([
    hasReviewsResource && hasQaResource ? { id: "taobao-review-qa", label: "\u5206\u6790\u8BC4\u4EF7\u548C\u95EE\u5927\u5BB6", prompt: TAOBAO_REVIEW_QA_ANALYSIS_PROMPT, requiredResources: [{ resourceId: "taobao:reviews" }, { resourceId: "taobao:qa" }] } : null,
    { id: "taobao-detail-image", label: "\u5206\u6790\u8BE6\u60C5\u9875\u957F\u56FE", prompt: TAOBAO_DETAIL_PAGE_ANALYSIS_PROMPT, requiredResources: [{ resourceId: "taobao:detail-images", actionId: "download-detail-images" }] },
    { id: "taobao-main-image", label: "\u5206\u6790\u4E3B\u56FE", prompt: TAOBAO_MAIN_IMAGE_ANALYSIS_PROMPT, requiredResources: [{ resourceId: "taobao:main-images" }] },
    hasMainVideos ? { id: "taobao-main-video", label: "\u5206\u6790\u4E3B\u56FE\u89C6\u9891", prompt: TAOBAO_MAIN_VIDEO_ANALYSIS_PROMPT, requiredResources: [{ resourceId: "taobao:main-videos" }] } : null,
    showOperationReports ? {
      id: "taobao-diagnosis",
      label: "\u6D41\u91CF\u6E20\u9053\u6548\u679C\u5206\u6790",
      prompt: TAOBAO_GOODS_OPERATION_ANALYSIS_PROMPT,
      requiredResources: [{ resourceId: "taobao:blacktech-goods-report", actionId: "fetch-blacktech-goods-report" }]
    } : null,
    supportsGoodsAnalysisReports ? {
      id: "taobao-audience-analysis",
      label: "\u4EBA\u7FA4\u6570\u636E\u5206\u6790",
      prompt: TAOBAO_AUDIENCE_ANALYSIS_PROMPT,
      requiredResources: [{ resourceId: "taobao:product-audience-report", actionId: "export-audience-report" }]
    } : null,
    showOperationReports ? {
      id: "taobao-core-metrics-analysis",
      label: "\u6838\u5FC3\u6307\u6807\u900F\u89C6",
      prompt: "\u8BF7\u5206\u6790\u8FD9\u4E2A\u5546\u54C1\u6700\u8FD11\u5929\uFF0C\u6700\u8FD17\u5929\uFF0C\u6700\u8FD130\u5929\u7684\u6838\u5FC3\u6307\u6807\u6570\u636E @\u5546\u54C1\u6307\u6807\u6570\u636E",
      requiredResources: [{ resourceId: "taobao:product-core-metrics-report", actionId: "export-core-metrics-report" }]
    } : null,
    showOperationReports ? {
      id: "taobao-promotion-analysis",
      label: "\u5206\u6790\u63A8\u5E7F\u6570\u636E",
      prompt: TAOBAO_PROMOTION_ANALYSIS_PROMPT,
      requiredResources: [
        { resourceId: "taobao:product-info", actionId: "download-product-info" },
        { resourceId: "taobao:product-promotion-report", actionId: "export-promotion-report" }
      ]
    } : null
  ]);
  const cardResourceIds = resources.map((resource2) => resource2.id);
  const sections = [{ kind: "resources", id: "resources", title: "\u8D44\u6E90/\u6570\u636E", resourceIds: cardResourceIds }];
  return {
    schemaVersion: 1,
    site,
    platform: "taobao-family",
    module: "tb_detail",
    metaInfo: { goodsId: data.itemId, ...data.shopName ? { shopName: data.shopName } : {} },
    pageType: "product",
    identity: {
      key: `taobao:item:${itemId}`,
      stableKey: `taobao:item:${itemId}`,
      displayKey: itemId,
      sourceUrl: input.url,
      sourceTitle: input.title,
      entityType: "product",
      entityId: itemId
    },
    scope: {
      entityKey: `taobao:item:${itemId}`,
      datasetKey: "default",
      cacheKey: `taobao:item:${itemId}`
    },
    refreshPolicy: defaultRefreshPolicy("taobao"),
    resources: [...resources, ...socialSourceResources],
    card: { title: "\u5546\u54C1\u4FE1\u606F", info: { ...goods ? { goods } : {} }, sections },
    suggestions,
    references: compact([
      { token: "@\u5546\u54C1\u4FE1\u606F", label: "\u5546\u54C1\u4FE1\u606F", resourceId: "taobao:product-info", description: "\u4E0B\u8F7D\u5E76\u5F15\u7528\u5F53\u524D\u5546\u54C1\u57FA\u7840\u4FE1\u606F\u548C\u5B8C\u6574\u53C2\u6570" },
      { token: "@\u4E3B\u56FE", label: "\u4E3B\u56FE", resourceId: "taobao:main-images", aliases: ["@\u5546\u54C1\u4E3B\u56FE"] },
      { token: "@\u8BE6\u60C5\u9875\u957F\u56FE", label: "\u8BE6\u60C5\u9875\u957F\u56FE", resourceId: "taobao:detail-images", aliases: ["@\u8BE6\u60C5\u9875"] },
      { token: "@\u8BE6\u60C5\u9875\u591A\u56FE", label: "\u8BE6\u60C5\u9875\u591A\u56FE", resourceId: "taobao:detail-image-files" },
      hasMainVideos ? { token: "@\u4E3B\u56FE\u89C6\u9891", label: "\u4E3B\u56FE\u89C6\u9891", resourceId: "taobao:main-videos" } : null,
      { token: "@SKU\u56FE", label: "SKU\u56FE", resourceId: "taobao:sku-images" },
      { token: "@SKU\u5217\u8868", label: "SKU\u5217\u8868", resourceId: "taobao:sku-list" },
      { token: "@\u8BC4\u4EF7\u6570\u636E", label: "\u8BC4\u4EF7\u6570\u636E", resourceId: "taobao:reviews" },
      { token: "@\u95EE\u5927\u5BB6\u6570\u636E", label: "\u95EE\u5927\u5BB6\u6570\u636E", resourceId: "taobao:qa" },
      showOperationReports ? {
        token: BLACKTECH_GOODS_REPORT_RESOURCE.token,
        label: BLACKTECH_GOODS_REPORT_RESOURCE.label,
        resourceId: BLACKTECH_GOODS_REPORT_RESOURCE.resourceId,
        description: BLACKTECH_GOODS_REPORT_RESOURCE.description
      } : null,
      ...supportsGoodsAnalysisReports ? analysisReports.map((spec) => ({
        token: spec.token,
        label: spec.label,
        resourceId: spec.resourceId,
        description: spec.description
      })) : []
    ]),
    message: buildTaobaoProductWelcome(data)
  };
}
function buildTaobaoDetailViewModel(input) {
  const viewModel = buildTaobaoDetailBaseViewModel({
    data: input.data,
    url: input.url,
    title: input.title,
    descImageCount: input.descImageCount
  });
  return {
    data: input.data,
    viewModel
  };
}

// packages/tx/taobao/detail/blacktech-goods-base-info.ts
function asRecord4(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function clean2(value) {
  if (value == null) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}
function firstString(record6, keys) {
  for (const key of keys) {
    const value = clean2(record6[key]);
    if (value) return value;
  }
  return "";
}
function looksLikeNumericId(value) {
  return /^\d+$/.test(value.trim());
}
function categoryPathName(value) {
  if (Array.isArray(value)) {
    const names = value.map((item) => {
      const record6 = asRecord4(item);
      return record6 ? firstString(record6, ["name", "title", "categoryName", "cateName", "catName"]) : clean2(item);
    }).filter((name) => name && !looksLikeNumericId(name));
    return names.join(" / ");
  }
  return "";
}
function categoryFields(raw) {
  const category = asRecord4(raw.category);
  const categoryPath = categoryPathName(raw.categoryPath ?? raw.category_path ?? raw.catPath ?? raw.catePath);
  const directCategory = clean2(raw.category);
  const categoryName = firstString(raw, ["categoryName", "category_name", "cateName", "cate_name", "catName", "cat_name", "categoryPathName", "qlmmc", "lmmc"]) || categoryPath || (category ? firstString(category, ["name", "title", "categoryName", "cateName", "catName"]) : "") || (directCategory && !looksLikeNumericId(directCategory) ? directCategory : "");
  const categoryId = firstString(raw, ["categoryId", "category_id", "cateId", "cate_id", "catId", "cat_id", "cid", "itemCatId", "lmid", "qlmid"]) || (category ? firstString(category, ["id", "categoryId", "cateId", "catId", "cid"]) : "") || (directCategory && looksLikeNumericId(directCategory) ? directCategory : "");
  return {
    ...categoryId ? { categoryId } : {},
    ...categoryName ? { categoryName } : {}
  };
}
function normalizeBlackTechGoodsBaseInfo(raw) {
  const record6 = asRecord4(raw);
  if (!record6) return null;
  const normalized = {
    goodsId: firstString(record6, ["goodsId", "goods_id", "itemId", "item_id", "id"]),
    ...categoryFields(record6)
  };
  const compacted = Object.fromEntries(
    Object.entries(normalized).filter(([, value]) => typeof value === "string" && value.trim())
  );
  return Object.keys(compacted).length ? compacted : null;
}
function mergeTaobaoProductWithBlackTechCategory(product, info) {
  if (!info) return product;
  return {
    ...product,
    categoryName: product.categoryName || info.categoryName,
    categoryId: product.categoryId || info.categoryId
  };
}

// packages/tx/taobao/detail/enrichment.ts
var import_plugins15 = require("@dabi/plugins");

// packages/tx/taobao/detail/category-dictionary.ts
var import_node_util = require("node:util");
var import_node_zlib = require("node:zlib");
var CATEGORY_DICTIONARY_URL = "https://image.daguands.cn/plugin/categroy.js";
var DICTIONARY_TIMEOUT_MS = 1500;
var DICTIONARY_RETRY_DELAY_MS = 6e4;
var MAX_SCRIPT_BYTES = 2 * 1024 * 1024;
var MAX_DICTIONARY_BYTES = 16 * 1024 * 1024;
var FETCH_DICTIONARY_JS = `(async () => {
  const response = await fetch(${JSON.stringify(CATEGORY_DICTIONARY_URL)}, {
    credentials: 'omit',
    redirect: 'error',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(${DICTIONARY_TIMEOUT_MS}),
  });
  if (!response.ok || !response.body) return null;
  if (Number(response.headers.get('content-length')) > ${MAX_SCRIPT_BYTES}) {
    await response.body.cancel();
    return null;
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let bytesRead = 0;
  let source = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) return source + decoder.decode();
    bytesRead += value.byteLength;
    if (bytesRead > ${MAX_SCRIPT_BYTES}) {
      await reader.cancel();
      return null;
    }
    source += decoder.decode(value, { stream: true });
  }
})()`;
var dictionary;
var pendingLoad;
var retryAfter = 0;
async function loadDictionary(context) {
  try {
    const source = await context.eval(FETCH_DICTIONARY_JS);
    if (typeof source !== "string" || source.length > MAX_SCRIPT_BYTES) return;
    const encoded = /(?:^|\n)\s*var\s+DG_CATA_GROY\s*=\s*"([A-Za-z0-9+/=]+)"/.exec(source)?.[1];
    if (!encoded) return;
    const buffer = await (0, import_node_util.promisify)(import_node_zlib.inflate)(Buffer.from(encoded, "base64"), { maxOutputLength: MAX_DICTIONARY_BYTES });
    const parsed = JSON.parse(decodeURIComponent(buffer.toString("utf8")));
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      dictionary = parsed;
    }
  } catch {
  }
}
async function lookupTaobaoCategoryName(categoryId, context) {
  if (!/^[0-9]+$/.test(categoryId)) return void 0;
  if (!dictionary && Date.now() >= retryAfter) {
    pendingLoad ??= loadDictionary(context).finally(() => {
      pendingLoad = void 0;
      if (!dictionary) retryAfter = Date.now() + DICTIONARY_RETRY_DELAY_MS;
    });
    await pendingLoad;
  }
  const entry = dictionary?.[categoryId];
  if (typeof entry !== "string") return void 0;
  try {
    const path = JSON.parse(entry);
    if (!Array.isArray(path) || String(path.at(-1)?.id) !== categoryId) return void 0;
    const names = path.map((node) => typeof node?.name === "string" ? node.name.trim() : "");
    if (names.every(Boolean)) return names.join(" > ");
  } catch {
  }
  return void 0;
}

// packages/tx/taobao/detail/enrichment.ts
var SIDE_PANEL_GOODS_BASE_INFO_TIMEOUT_MS = 1500;
async function tryFetchBlackTechGoodsBaseInfo(goodsId) {
  try {
    const response = await (0, import_plugins15.requestAPI)({
      url: "/blacktech/goods-base-info",
      method: "POST",
      body: { goodsId },
      timeoutMs: SIDE_PANEL_GOODS_BASE_INFO_TIMEOUT_MS
    });
    if (!response.ok) {
      import_plugins15.logger.warn("taobao-detail goods-base-info request failed", {
        goodsId,
        status: response.status,
        message: response.message || response.statusText
      });
      return null;
    }
    return normalizeBlackTechGoodsBaseInfo(response.body);
  } catch (error) {
    import_plugins15.logger.warn("taobao-detail goods-base-info request failed", {
      goodsId,
      message: error instanceof Error ? error.message : String(error)
    });
    return null;
  }
}
async function enrichTaobaoDetailCategory(product, context) {
  if (!product.itemId || product.categoryName) return product;
  if (product.categoryId) {
    const categoryName = await lookupTaobaoCategoryName(product.categoryId, context);
    if (categoryName) return { ...product, categoryName };
  }
  const info = await tryFetchBlackTechGoodsBaseInfo(product.itemId);
  const enriched = mergeTaobaoProductWithBlackTechCategory(product, info);
  if (!enriched.categoryName && !enriched.categoryId) {
    import_plugins15.logger.warn("taobao-detail category enrichment produced no usable category", {
      itemId: product.itemId,
      sourceHadCategoryName: Boolean(product.categoryName),
      sourceHadCategoryId: Boolean(product.categoryId),
      portalHadInfo: info !== null,
      portalFields: info ? Object.keys(info) : []
    });
  }
  return enriched;
}

// packages/tx/taobao/detail/desc-image-count-probe.ts
function createDescImageCountProbeTracker(maxAttempts = 5) {
  if (!Number.isInteger(maxAttempts) || maxAttempts <= 0) {
    throw new Error("maxAttempts must be a positive integer");
  }
  const stateByTab = /* @__PURE__ */ new Map();
  return {
    begin(context) {
      const tabKey = context.tabId ?? `page:${context.pageIdentity}`;
      let state = stateByTab.get(tabKey);
      if (!state || state.pageIdentity !== context.pageIdentity) {
        state = {
          pageIdentity: context.pageIdentity,
          attempts: 0,
          inFlight: false,
          completed: false
        };
        stateByTab.set(tabKey, state);
      }
      if (state.inFlight || state.completed || state.attempts >= maxAttempts) return null;
      state.attempts += 1;
      state.inFlight = true;
      let finished = false;
      return {
        number: state.attempts,
        finish(success) {
          if (finished) return;
          finished = true;
          state.inFlight = false;
          if (success || state.attempts >= maxAttempts) state.completed = true;
        }
      };
    }
  };
}

// packages/tx/taobao/page-access.ts
var TAOBAO_PAGE_ACCESS_PROBE_JS = `(() => {
  const host = new URL(location.href).hostname;
  if (!/(^|\\.)(taobao\\.com|tmall\\.com|tmall\\.hk)$/.test(host)) return null;
  const loginHost = host => host === 'login.taobao.com' || host === 'login.tmall.com';
  const visible = node => {
    if (!node || node.getClientRects().length === 0) return false;
    const style = getComputedStyle(node);
    return style.visibility !== 'hidden' && style.visibility !== 'collapse' && style.display !== 'none';
  };
  const loginFrame = Array.from(document.querySelectorAll('iframe')).some(frame => {
    if (!visible(frame)) return false;
    try { return loginHost(new URL(frame.src, location.href).hostname); } catch { return false; }
  });
  if (loginHost(host) || visible(document.querySelector('#fm-login-id')) || loginFrame) {
    return { errorCode: 'AUTH_REQUIRED', message: '\u5F53\u524D\u6DD8\u5B9D\u9875\u9762\u672A\u767B\u5F55\uFF0C\u8BF7\u5148\u767B\u5F55\u540E\u518D\u53D6\u6570' };
  }
  const selectors = ['#baxia-punish .captcha-tips', '#baxia-punish .warnning-text', '#nocaptcha', '#nc_1_wrapper', '.nc-container .nc_scale'];
  const text = String(document.body && (document.body.innerText || document.body.textContent) || '').slice(0, 12000);
  if (selectors.some(selector => visible(document.querySelector(selector))) || /\u8BF7\u62D6\u52A8\u4E0B\u65B9\u6ED1\u5757\u5B8C\u6210\u9A8C\u8BC1|\u901A\u8FC7\u9A8C\u8BC1\u4EE5\u786E\u4FDD\u6B63\u5E38\u8BBF\u95EE|\u8BBF\u95EE\u8FC7\u4E8E\u9891\u7E41|\u54CE\u54DF\u5582\uFF0C\u88AB\u6324\u7206\u5566/.test(text)) {
    return { errorCode: 'RISK_CAPTCHA', message: '\u5F53\u524D\u6DD8\u5B9D\u9875\u9762\u9700\u8981\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1\u6216\u8BBF\u95EE\u53D7\u9650\uFF0C\u8BF7\u5904\u7406\u540E\u518D\u53D6\u6570' };
  }
  return null;
})()`;
var checkTaobaoPageAccess = (context) => context.eval(TAOBAO_PAGE_ACCESS_PROBE_JS);

// packages/tx/taobao/automation-readiness.ts
var READY_TIMEOUT_MS = 6e4;
function readinessProbe(extract) {
  return `(() => {
    const blocker = ${TAOBAO_PAGE_ACCESS_PROBE_JS};
    if (blocker) return blocker;
    const complete = document.readyState === 'complete';
    return { complete, data: complete ? (${extract}) : null };
  })()`;
}
async function waitForTaobaoAutomationData(context, options) {
  const deadline = Date.now() + READY_TIMEOUT_MS;
  const probe = readinessProbe(options.extract);
  while (true) {
    const state = await context.eval(probe);
    if (state?.errorCode) throw Object.assign(new Error(state.message), { errorCode: state.errorCode });
    if (state?.complete) {
      const data = options.select(state.data);
      if (data) return data;
    }
    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      throw Object.assign(new Error(state?.complete ? options.message : "\u6DD8\u5B9D\u9875\u9762\u52A0\u8F7D\u8D85\u65F6\uFF0C\u672A\u5F00\u59CB\u91C7\u96C6"), { errorCode: options.errorCode });
    }
    await context.sleep(Math.min(1e3, remaining));
  }
}

// packages/tx/taobao/detail/automation.ts
function fail(message, errorCode) {
  throw Object.assign(new Error(message), { errorCode });
}
async function readCurrentProduct(context) {
  if (!isTaobaoDetailUrl(context.url)) return fail("\u5F53\u524D\u9875\u4E0D\u662F\u6DD8\u5B9D/\u5929\u732B\u5546\u54C1\u9875", "NOT_TAOBAO_PRODUCT");
  const itemId = new URL(context.url).searchParams.get("id");
  if (!itemId) return fail("\u7F3A\u5C11\u5546\u54C1 ID", "BAD_PAYLOAD");
  return waitForTaobaoAutomationData(context, {
    extract: TAOBAO_DETAIL_EXTRACT_JS,
    select: (raw) => {
      const data = narrowTaobaoDetail(raw);
      return data?.itemId === itemId && data.title ? data : null;
    },
    errorCode: "PRODUCT_NOT_READY",
    message: "\u5546\u54C1\u6570\u636E\u52A0\u8F7D\u8D85\u65F6\uFF0C\u672A\u80FD\u8BFB\u53D6\u5230\u5F53\u524D\u5546\u54C1\u4FE1\u606F"
  });
}
function prepareTaobaoResourceAutomation(capability) {
  return async (context) => {
    const date2 = productResultDate();
    const isReview = capability === "taobao.product.collectReviews";
    const isSocial = isReview || capability === "taobao.product.collectQa";
    if (context.input !== void 0 && (!context.input || typeof context.input !== "object" || Array.isArray(context.input) || Object.keys(context.input).some((key2) => key2 !== "forceRefresh" && (!isSocial || key2 !== "limit" && key2 !== "mode")))) {
      return fail("\u5F53\u524D\u64CD\u4F5C\u7684\u53C2\u6570\u65E0\u6548", "BAD_PAYLOAD");
    }
    const input = context.input ?? {};
    if (input.forceRefresh !== void 0 && typeof input.forceRefresh !== "boolean") {
      return fail("\u91CD\u65B0\u83B7\u53D6\u53C2\u6570\u65E0\u6548", "BAD_PAYLOAD");
    }
    if (isSocial && input.mode !== void 0 && input.mode !== "cloud" && input.mode !== "realtime") {
      return fail("\u83B7\u53D6\u65B9\u5F0F\u65E0\u6548\uFF0C\u8BF7\u9009\u62E9\u4E91\u7AEF\u6216\u5B9E\u65F6", "BAD_PAYLOAD");
    }
    let limit;
    if (isSocial) {
      if (!isReview && input.limit === "all") limit = "all";
      else {
        const supplied = input.limit === void 0 ? isReview ? TAOBAO_REVIEW_DEFAULT_LIMIT : TAOBAO_QA_DEFAULT_LIMIT : input.limit;
        const number = typeof supplied === "number" ? supplied : typeof supplied === "string" ? Number(supplied) : NaN;
        if (!Number.isSafeInteger(number) || number <= 0) return fail("\u91C7\u96C6\u6570\u91CF\u65E0\u6548\uFF0C\u8BF7\u586B\u5199\u6B63\u6574\u6570", "BAD_PAYLOAD");
        limit = number;
      }
    }
    let data = await readCurrentProduct(context);
    if (capability === "taobao.product.downloadInfo") data = await enrichTaobaoDetailCategory(data, context);
    const { viewModel } = buildTaobaoDetailViewModel({ data, url: context.url, title: context.title });
    const resource2 = isReview ? taobaoReviewResource(data) : viewModel.resources.find((resource3) => resource3.actions.some((action2) => action2.capability === capability));
    const checkImageFiles = capability === "taobao.product.downloadMainImages" || capability === "taobao.product.downloadDetailImageFiles";
    const action = resource2?.actions.find((action2) => action2.capability === capability && (checkImageFiles ? action2.type === "reference" : action2.id === resource2.metadata?.cardActionId));
    if (!resource2 || !action) return fail("\u5F53\u524D\u5546\u54C1\u6682\u4E0D\u652F\u6301\u83B7\u53D6\u8FD9\u9879\u6570\u636E", "RESOURCE_UNAVAILABLE");
    const metadata = action.metadata ?? {};
    const resourceCache5 = {
      targetKey: viewModel.identity.key,
      bucketDate: date2.replaceAll("-", ""),
      resourceKind: String(metadata.cacheResourceKind),
      sourceIdentity: String(metadata.cacheSourceIdentity)
    };
    const key = metadata.cacheResourceKey;
    return {
      resourceId: resource2.id,
      actionId: action.id,
      payload: prepareProductResultPayload(
        isSocial ? { ...action.payload, limit, mode: input.mode ?? "realtime", ...input.mode === void 0 && input.limit === void 0 ? { reuseSaved: true } : {} } : action.payload,
        data.itemId,
        { date: date2, forceRefresh: input.forceRefresh === true }
      ),
      cache: typeof key === "string" && key ? { resourceCacheByMediaId: { [key]: resourceCache5 } } : { resourceCache: resourceCache5 }
    };
  };
}

// packages/tx/taobao/detail/product-info.ts
var import_plugins16 = require("@dabi/plugins");
var TAOBAO_VISIBLE_PRODUCT_PROPERTIES_JS = `(function(){
  try {
    var root = document.querySelector('.paramsInfoArea');
    var clean = function(value){ return typeof value === 'string' ? value.replace(/\\s+/g, ' ').trim() : ''; };
    var read = function(item, selector){
      var node = item.querySelector(selector);
      if (!node) return '';
      return clean(node.getAttribute('title') || node.textContent || '');
    };
    var itemProperties = [];
    // \u5F3A\u8C03\u53C2\u6570\u4E0A\u65B9\u662F\u503C\u3001\u4E0B\u65B9\u662F\u540D\u79F0\uFF1B\u666E\u901A\u53C2\u6570\u7684\u987A\u5E8F\u76F8\u53CD\u3002
    // \u6BCF\u9879\u53EA\u5728\u6240\u5C5E\u5361\u7247\u5185\u914D\u5BF9\uFF0C\u54C1\u724C\u4E5F\u6CBF\u7528\u76F8\u540C\u89C4\u5219\u3002
    var collect = function(itemSelector, nameSelector, valueSelector, section){
      var items = root.querySelectorAll(itemSelector);
      for (var i = 0; i < items.length; i++) {
        var name = read(items[i], nameSelector);
        var value = read(items[i], valueSelector);
        if (name && value) itemProperties.push({ name: name, value: value, section: section });
      }
    };
    if (root) {
      collect('[class*="emphasisParamsInfoItem--"]', '[class*="emphasisParamsInfoItemSubTitle--"]', '[class*="emphasisParamsInfoItemTitle--"]', 'core');
      collect('[class*="generalParamsInfoItem--"]', '[class*="generalParamsInfoItemTitle--"]', '[class*="generalParamsInfoItemSubTitle--"]', 'detail');
    }

    var result = { itemProperties: itemProperties };
    var sectionTitle = Array.from(document.querySelectorAll('[class*="tabDetailItemTitle--"]'))
      .find(function(node){ return clean(node.textContent) === '\u5C3A\u7801\u4FE1\u606F'; });
    var section = sectionTitle && sectionTitle.closest('[class*="tabDetailItem--"]');
    var tableTitle = section && Array.from(section.querySelectorAll('[class*="headerTitle--"]'))
      .find(function(node){ return clean(node.textContent) === '\u5C3A\u5BF8\u8868'; });
    var block = tableTitle && tableTitle.closest('[class*="block--"]');
    var table = block && block.querySelector('table');
    if (!table) return result;

    var rows = Array.from(table.querySelectorAll('tr'), function(row){
      return Array.from(row.querySelectorAll('th, td'), function(cell){ return clean(cell.textContent); });
    });
    // \u9884\u89C8\u8868\u53EF\u80FD\u53EA\u663E\u793A\u5355\u4F4D\u5BF9\u5E94\u7684\u6570\u503C\uFF0C\u5355\u4F4D\u4ECD\u7531\u540C\u4E00\u5C3A\u7801\u7EC4\u4EF6\u63D0\u4F9B\u3002
    var unit = '';
    var fiberKey = Object.keys(tableTitle).find(function(key){ return key.indexOf('__reactFiber$') === 0; });
    for (var fiber = fiberKey && tableTitle[fiberKey], depth = 0; fiber && depth < 12; fiber = fiber.return, depth++) {
      var boundTable = fiber.memoizedProps?.sizeInfoData?.sizeTable;
      if (boundTable?.title === '\u5C3A\u5BF8\u8868') {
        unit = clean(boundTable.titleUnit);
        break;
      }
    }
    return { itemProperties: itemProperties, sizeTable: { headers: rows[0], rows: rows.slice(1), unit: unit } };
  } catch (e) {
    return { itemProperties: [] };
  }
})()`;
function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}
function cleanNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}
function normalizeProductInfoPayload(value) {
  if (!value || typeof value !== "object") return null;
  const raw = value;
  const itemId = cleanText(raw.itemId);
  if (!itemId) return null;
  return {
    itemId,
    title: cleanText(raw.title),
    categoryName: cleanText(raw.categoryName) || void 0,
    categoryId: cleanText(raw.categoryId) || void 0,
    priceMin: cleanNumber(raw.priceMin),
    priceMax: cleanNumber(raw.priceMax),
    salesDesc: cleanText(raw.salesDesc) || void 0,
    rateCount: cleanText(raw.rateCount) || void 0,
    shopName: cleanText(raw.shopName) || void 0
  };
}
function narrowTaobaoProductProperties(value) {
  if (!value || typeof value !== "object") return null;
  const raw = value;
  if (!Array.isArray(raw.itemProperties)) return null;
  const seen = /* @__PURE__ */ new Set();
  const properties = [];
  for (const value2 of raw.itemProperties) {
    if (!value2 || typeof value2 !== "object") continue;
    const item = value2;
    const name = cleanText(item.name);
    const propertyValue = cleanText(item.value);
    if (!name || !propertyValue) continue;
    const key = `${name}\0${propertyValue}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const section = item.section === "core" || item.section === "detail" ? item.section : void 0;
    properties.push({ name, value: propertyValue, ...section ? { section } : {} });
  }
  return properties;
}
function narrowTaobaoProductSizeTable(value) {
  const raw = value?.sizeTable;
  if (!Array.isArray(raw?.headers) || !Array.isArray(raw.rows)) return null;
  const headers = raw.headers.map(cleanText);
  if (headers.length < 2 || headers.some((header) => !header)) return null;
  const rows = raw.rows.filter((row) => Array.isArray(row) && row.length === headers.length).map((row) => row.map(cleanText)).filter((row) => row.some(Boolean));
  return rows.length ? { headers, rows, unit: cleanText(raw.unit) } : null;
}
function formatMoney2(value) {
  return `\xA5${value.toFixed(2)}`;
}
function formatPrice(info) {
  if (info.priceMin == null) return "\u2014";
  if (info.priceMax != null && info.priceMax !== info.priceMin) {
    return `${formatMoney2(info.priceMin)}\uFF5E${formatMoney2(info.priceMax)}`;
  }
  return formatMoney2(info.priceMin);
}
function infoValue(value) {
  return value?.trim() || "\u2014";
}
function appendPropertySection(lines, title, properties) {
  if (properties.length === 0) return;
  lines.push("", `\u3010${title}\u3011`, "");
  for (const property of properties) lines.push(`${property.name}\uFF1A${property.value}`);
}
function buildTaobaoProductInfoText(info, properties, sizeTable) {
  const lines = [
    "\u5546\u54C1\u4FE1\u606F",
    "========",
    "",
    `\u5E97\u94FA\uFF1A${infoValue(info.shopName)}`,
    `\u5546\u54C1\u540D\u79F0\uFF1A${infoValue(info.title)}`,
    `\u5546\u54C1ID\uFF1A${infoValue(info.itemId)}`,
    `\u5546\u54C1\u7C7B\u76EE\uFF1A${infoValue(info.categoryName || info.categoryId)}`,
    `\u5546\u54C1\u4EF7\u683C\uFF1A${formatPrice(info)}`,
    `\u5546\u54C1\u9500\u91CF\uFF1A${infoValue(info.salesDesc)}`,
    `\u8BC4\u4EF7\u6570\u91CF\uFF1A${infoValue(info.rateCount)}`
  ];
  appendPropertySection(lines, "\u6838\u5FC3\u53C2\u6570", properties.filter((property) => property.section === "core"));
  appendPropertySection(lines, "\u8BE6\u7EC6\u53C2\u6570", properties.filter((property) => property.section !== "core"));
  if (sizeTable) {
    const title = sizeTable.unit ? `\u5C3A\u5BF8\u8868\uFF08${sizeTable.unit}\uFF09` : "\u5C3A\u5BF8\u8868";
    lines.push("", `\u3010${title}\u3011`, "", sizeTable.headers.join(" | "));
    for (const row of sizeTable.rows) lines.push(row.join(" | "));
  }
  return `${lines.join("\n")}
`;
}
var runTaobaoProductInfoAction = async (context) => {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  if (context.capability !== "taobao.product.downloadInfo") {
    return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u7684\u6DD8\u5B9D\u5546\u54C1\u4FE1\u606F\u52A8\u4F5C" };
  }
  const info = normalizeProductInfoPayload(context.payload);
  if (!info) {
    return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u5546\u54C1\u57FA\u7840\u4FE1\u606F" };
  }
  (0, import_plugins16.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u8BFB\u53D6\u5546\u54C1\u53C2\u6570...", progress: 8 });
  let resolvedProperties = [];
  let sizeTable = null;
  try {
    const raw = await (0, import_plugins16.evalPage)(TAOBAO_VISIBLE_PRODUCT_PROPERTIES_JS);
    resolvedProperties = narrowTaobaoProductProperties(raw) ?? [];
    sizeTable = narrowTaobaoProductSizeTable(raw);
  } catch {
  }
  (0, import_plugins16.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u751F\u6210\u5546\u54C1\u4FE1\u606F\u6587\u4EF6...", progress: 82 });
  const saved = await (0, import_plugins16.saveText)({
    path: taobaoProductDownloadPath(info.itemId),
    fileName: "\u5546\u54C1\u4FE1\u606F",
    text: buildTaobaoProductInfoText(info, resolvedProperties, sizeTable),
    resourceCacheMetadata: {
      itemId: info.itemId,
      title: info.title || null,
      propertyCount: resolvedProperties.length
    }
  });
  if (!saved.ok) {
    return { status: "error", runId, errorCode: "SAVE_FAILED", message: saved.message || "\u5546\u54C1\u4FE1\u606F\u4FDD\u5B58\u5931\u8D25" };
  }
  return {
    status: "done",
    runId,
    name: "\u5546\u54C1\u4FE1\u606F",
    progress: 0,
    count: 1,
    outputFiles: saved.saved.map((file) => file.path),
    fileIds: saved.saved.map((file) => file.fileId),
    dataDir: saved.dataDir,
    message: "\u5DF2\u4E0B\u8F7D"
  };
};

// packages/tx/taobao/detail/analysis-reports.ts
var import_plugins18 = require("@dabi/plugins");

// packages/tx/taobao/detail/blacktech-population.ts
var import_plugins17 = require("@dabi/plugins");
var BLACKTECH_POPULATION_REQUEST_TIMEOUT_MS = 4e4;
var BLACKTECH_POPULATION_BEHAVIORS = [
  { key: "view", label: "\u6D4F\u89C8\u4EBA\u7FA4" },
  { key: "collect", label: "\u6536\u85CF\u4EBA\u7FA4" },
  { key: "card", label: "\u52A0\u8D2D\u4EBA\u7FA4" },
  { key: "pay", label: "\u8D2D\u4E70\u4EBA\u7FA4" },
  { key: "search", label: "\u641C\u7D22\u4EBA\u7FA4" }
];
function asRecord5(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function clean3(value) {
  return typeof value === "string" ? value.trim() : "";
}
function normalizePopulationRows(value) {
  if (!Array.isArray(value)) throw new Error("\u4EBA\u7FA4\u7ED3\u6784\u6570\u636E\u83B7\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
  return value.map((item) => {
    const record6 = asRecord5(item);
    const tagName = clean3(record6?.tagName);
    const optionName = clean3(record6?.optionName);
    const optionNum = record6?.optionNum;
    const rate = record6?.rate;
    if (!tagName || !optionName || typeof optionNum !== "number" || !Number.isFinite(optionNum) || typeof rate !== "number" || !Number.isFinite(rate)) {
      throw new Error("\u4EBA\u7FA4\u7ED3\u6784\u6570\u636E\u83B7\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    }
    return {
      tagName,
      optionName,
      optionNum,
      rate
    };
  });
}
function normalizeBlackTechPopulationData(raw) {
  const record6 = asRecord5(raw);
  if (!record6) throw new Error("\u4EBA\u7FA4\u7ED3\u6784\u6570\u636E\u83B7\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
  const data = {};
  let hasBehaviorNode = false;
  for (const { key } of BLACKTECH_POPULATION_BEHAVIORS) {
    if (!(key in record6)) continue;
    hasBehaviorNode = true;
    const rows = normalizePopulationRows(record6[key]);
    if (rows.length) data[key] = rows;
  }
  if (Object.keys(data).length) return data;
  if (Object.keys(record6).length && !hasBehaviorNode) throw new Error("\u4EBA\u7FA4\u7ED3\u6784\u6570\u636E\u83B7\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
  return null;
}
async function fetchBlackTechPopulationData(goodsId) {
  const response = await (0, import_plugins17.requestAPI)({
    url: "/blacktech/customer-group-analysis",
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: {
      ip: await (0, import_plugins17.resolveClientIpv4)(),
      // 商品字段使用 camelCase；五种行为由服务端在同一次请求中返回。
      goodsId
    },
    timeoutMs: BLACKTECH_POPULATION_REQUEST_TIMEOUT_MS
  });
  if (!response.ok) {
    throw new Error(taobaoDataRequestFailureMessage(
      response,
      "\u4EBA\u7FA4\u7ED3\u6784\u6570\u636E\u83B7\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5"
    ));
  }
  return normalizeBlackTechPopulationData(response.body);
}

// packages/tx/taobao/detail/analysis-reports.ts
function reportSpecForContext(context) {
  return TAOBAO_PRODUCT_ANALYSIS_REPORTS.find((spec) => spec.kind === "audience" && spec.capability === context.capability && spec.resourceId === context.resourceId) ?? null;
}
function asDateOnly(date2) {
  return new Date(date2.getFullYear(), date2.getMonth(), date2.getDate());
}
function addDays(date2, days) {
  const result = new Date(date2);
  result.setDate(result.getDate() + days);
  return result;
}
function paddedDate(date2) {
  const year = date2.getFullYear();
  const month = String(date2.getMonth() + 1).padStart(2, "0");
  const day = String(date2.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
function displayDate(date2) {
  return `${date2.getFullYear()}/${date2.getMonth() + 1}/${date2.getDate()}`;
}
function taobaoProductAnalysisReportDates(now = /* @__PURE__ */ new Date()) {
  const end = addDays(asDateOnly(now), -1);
  const start = addDays(end, -29);
  return {
    timeRange: `${paddedDate(start)}\u81F3${paddedDate(end)}`,
    dataDate: displayDate(end)
  };
}
function populationPercent(value) {
  if (value == null || !Number.isFinite(value)) return "";
  return `${(value * 100).toFixed(2)}%`;
}
function populationOptionName(value) {
  return value === "unknown" ? "\u672A\u77E5" : value;
}
function populationGroups(rows) {
  const groups = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const group = groups.get(row.tagName);
    if (group) group.push(row);
    else groups.set(row.tagName, [row]);
  }
  return Array.from(groups, ([tagName, groupRows]) => ({ tagName, rows: groupRows }));
}
function buildTaobaoProductAudienceReportFile(args) {
  const behaviors = BLACKTECH_POPULATION_BEHAVIORS.flatMap(({ key, label }) => {
    const rows = args.data?.[key] ?? [];
    return rows.length ? [{ label, rows }] : [];
  });
  if (behaviors.length === 0) return null;
  const dates = taobaoProductAnalysisReportDates(args.now);
  const detailRows = behaviors.flatMap((behavior, behaviorIndex) => [
    ...behaviorIndex === 0 ? [] : [[" "]],
    [`${behaviorIndex + 1}. ${behavior.label}`],
    ...populationGroups(behavior.rows).flatMap((group, groupIndex) => [
      ...groupIndex === 0 ? [] : [[" "]],
      [`${behaviorIndex + 1}.${groupIndex + 1} ${group.tagName}`],
      ["\u9009\u9879\u540D\u79F0", "\u4EBA\u6570", "\u5360\u6BD4"],
      ...group.rows.map((row) => [
        populationOptionName(row.optionName),
        row.optionNum,
        populationPercent(row.rate)
      ])
    ])
  ]);
  const matrix = [
    ["\u5546\u54C1\u4EBA\u7FA4\u7ED3\u6784\u6570\u636E - \u6700\u8FD130\u5929"],
    [
      "\u5546\u54C1\u540D",
      args.goodsName,
      "\u5546\u54C1ID",
      args.goodsId,
      "\u7EDF\u8BA1\u65F6\u95F4",
      "\u6700\u8FD130\u5929",
      "\u65F6\u95F4",
      dates.timeRange,
      "\u6570\u636E\u65E5\u671F",
      dates.dataDate
    ],
    [" "],
    ...detailRows
  ];
  return {
    kind: "audience",
    filename: `\u5546\u54C1\u4EBA\u7FA4\u7ED3\u6784\u6570\u636E_\u6700\u8FD130\u5929_${args.goodsId}.csv`,
    matrix,
    count: behaviors.reduce((total, behavior) => total + behavior.rows.length, 0),
    ...dates
  };
}
function matrixToSaveCSVTable2(fileName, matrix) {
  const width = Math.max(1, ...matrix.map((row) => row.length));
  const first = matrix[0] ?? [];
  const columns = Array.from({ length: width }, (_, index) => ({
    key: `c${index}`,
    header: first[index] == null ? "" : String(first[index])
  }));
  const rows = matrix.slice(1).map((row) => {
    const out = {};
    for (let index = 0; index < width; index += 1) {
      const value = row[index];
      out[`c${index}`] = value == null ? "" : typeof value === "string" || typeof value === "number" || typeof value === "boolean" ? value : String(value);
    }
    return out;
  });
  return { fileName, columns, rows };
}
function reportPayload(payload) {
  const record6 = payload && typeof payload === "object" ? payload : null;
  const itemId = typeof record6?.itemId === "string" ? record6.itemId.trim() : "";
  if (!itemId) return null;
  return {
    itemId,
    title: typeof record6?.title === "string" ? record6.title.trim() : ""
  };
}
var runTaobaoProductAnalysisReportAction = async (context) => {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  const spec = reportSpecForContext(context);
  if (!spec) {
    return {
      status: "error",
      runId,
      errorCode: "ACTION_NOT_SUPPORTED",
      message: "\u4E0D\u652F\u6301\u7684\u6DD8\u5B9D\u5546\u54C1\u5206\u6790\u62A5\u8868\u52A8\u4F5C"
    };
  }
  const payload = reportPayload(context.payload);
  if (!payload) {
    return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u5546\u54C1 ID" };
  }
  const path = taobaoProductDownloadPath(payload.itemId);
  if (!path) {
    return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u5546\u54C1 ID" };
  }
  const data = await fetchBlackTechPopulationData(payload.itemId);
  const file = buildTaobaoProductAudienceReportFile({
    goodsId: payload.itemId,
    goodsName: payload.title,
    data
  });
  if (!file) {
    return {
      status: "error",
      runId,
      errorCode: "NO_DATA",
      message: "\u672A\u83B7\u53D6\u5230\u6700\u8FD130\u5929\u4EBA\u7FA4\u7ED3\u6784\u6570\u636E"
    };
  }
  const saved = await (0, import_plugins18.saveCSV)({
    path,
    tables: [matrixToSaveCSVTable2(file.filename, file.matrix)],
    resourceCacheKey: "recent30",
    resourceCacheMetadata: {
      kind: spec.kind,
      itemId: payload.itemId,
      period: "recent30",
      timeRange: file.timeRange,
      dataDate: file.dataDate,
      interfaceConnected: true
    }
  });
  if (!saved.ok) {
    return {
      status: "error",
      runId,
      errorCode: "SAVE_FAILED",
      message: saved.message || `${spec.label}\u62A5\u8868\u4FDD\u5B58\u5931\u8D25`
    };
  }
  const outputFiles = saved.saved.map((item) => item.path);
  const fileIds = saved.saved.map((item) => item.fileId).filter(Boolean);
  return {
    status: "done",
    runId,
    name: spec.label,
    count: file.count,
    collectedCount: file.count,
    message: `\u4EBA\u7FA4\u7ED3\u6784\u6570\u636E\u62A5\u8868\u5DF2\u751F\u6210\uFF0C\u5305\u542B ${file.count} \u6761\u753B\u50CF\u6570\u636E`,
    outputFiles,
    dataDir: saved.dataDir,
    fileIds,
    sessions: {
      taobaoProductAnalysisReports: outputFiles.map((filePath) => ({
        file: filePath,
        kind: spec.kind
      }))
    },
    context: {
      taobaoProductAnalysisReport: {
        kind: spec.kind,
        itemId: payload.itemId,
        timeRange: file.timeRange,
        dataDate: file.dataDate,
        interfaceConnected: true
      }
    }
  };
};

// packages/tx/taobao/detail/core-metrics-report.ts
var import_plugins19 = require("@dabi/plugins");
var CoreMetricsReportError = class extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
};
async function fetchTaobaoCoreMetricsData(goodsId) {
  let timer;
  let response;
  const fallback = "\u6570\u636E\u83B7\u53D6\u5931\u8D25";
  try {
    response = await Promise.race([
      (0, import_plugins19.requestAPI)({
        url: "/blacktech/goods-core",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: { ip: "127.0.0.1", goodsId },
        timeoutMs: 65e3
      }),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("CORE_METRICS_TIMEOUT")), 65e3);
      })
    ]);
  } catch (error) {
    import_plugins19.logger.warn("taobao core metrics request did not complete", { reason: error instanceof Error ? error.message : String(error) });
    throw new CoreMetricsReportError("REQUEST_FAILED", fallback);
  } finally {
    clearTimeout(timer);
  }
  if (!response.ok) {
    import_plugins19.logger.warn("taobao core metrics request rejected", {
      status: response.status,
      message: response.message ?? ""
    });
    throw new CoreMetricsReportError("REQUEST_FAILED", taobaoDataRequestFailureMessage(response, fallback));
  }
  return response.body;
}
var TAOBAO_CORE_METRICS = [
  ["cjje", "\u6210\u4EA4\u91D1\u989D"],
  ["kdj", "\u5BA2\u5355\u4EF7"],
  ["zfmjs", "\u652F\u4ED8\u4E70\u5BB6\u6570"]
];
function buildTaobaoCoreMetricsReportFile(input) {
  const hasData = input.periods.some((period) => TAOBAO_CORE_METRICS.some(([key]) => {
    const value = period.metrics[key];
    return typeof value === "number" ? Number.isFinite(value) : typeof value === "string" && value.trim() !== "";
  }));
  if (!hasData) return null;
  return {
    filename: `\u5546\u54C1\u6307\u6807\u6570\u636E_${input.goodsId}.csv`,
    matrix: [
      ["\u5546\u54C1\u6307\u6807\u6570\u636E"],
      ["\u5546\u54C1\u540D", input.goodsName, "\u5546\u54C1ID", input.goodsId],
      [" "],
      ["\u7EDF\u8BA1\u5468\u671F", ...TAOBAO_CORE_METRICS.map(([, label]) => label)],
      ...input.periods.map((period) => [period.label, ...TAOBAO_CORE_METRICS.map(([key]) => {
        const value = period.metrics[key];
        return typeof value === "number" && !Number.isFinite(value) ? "" : value ?? "";
      })])
    ]
  };
}
function invalidData() {
  throw new CoreMetricsReportError("INVALID_DATA", "\u5546\u54C1\u6307\u6807\u6570\u636E\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5");
}
function record2(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return invalidData();
  return value;
}
function metricValue(key, raw) {
  if (raw == null || raw === "") return null;
  if (typeof raw !== "string" && typeof raw !== "number") return invalidData();
  if (typeof raw === "number" && (!Number.isFinite(raw) || Number.isInteger(raw) && !Number.isSafeInteger(raw))) return invalidData();
  const text12 = String(raw).trim();
  if (!text12) return null;
  const n = Number(text12);
  if (!Number.isFinite(n)) return text12;
  if (key === "cjje" || key === "kdj") return `\xA5${n.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return raw;
}
function coreMetricsReportInput(raw) {
  if (raw == null) return { dataDate: "", periods: [
    { label: "\u6700\u8FD130\u5929", metrics: {} },
    { label: "\u6700\u8FD17\u5929", metrics: {} },
    { label: "\u6700\u8FD11\u5929", metrics: {} }
  ] };
  const data = record2(raw);
  if (Object.keys(data).length && !["day", "recent7", "recent30"].some((key) => Object.hasOwn(data, key))) return invalidData();
  if (data.rq != null && typeof data.rq !== "string") return invalidData();
  const dataDate = typeof data.rq === "string" ? data.rq.trim() : "";
  const period = (key, label) => {
    const source = data[key] == null ? {} : record2(data[key]);
    return { label, metrics: Object.fromEntries(
      TAOBAO_CORE_METRICS.map(([field]) => [field, metricValue(field, source[field])])
    ) };
  };
  return { dataDate, periods: [period("recent30", "\u6700\u8FD130\u5929"), period("recent7", "\u6700\u8FD17\u5929"), period("day", "\u6700\u8FD11\u5929")] };
}
var runTaobaoCoreMetricsReportAction = async (context) => {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  if (context.capability !== "taobao.product.exportCoreMetricsReport" || context.resourceId !== "taobao:product-core-metrics-report") {
    return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u7684\u5546\u54C1\u6838\u5FC3\u6307\u6807\u64CD\u4F5C" };
  }
  const payload = context.payload;
  const itemId = typeof payload?.itemId === "string" ? payload.itemId.trim() : "";
  if (!itemId) return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u5546\u54C1 ID" };
  (0, import_plugins19.updateActionStatus)({ phase: "running", progress: 8, message: "\u6B63\u5728\u83B7\u53D6\u5546\u54C1\u6307\u6807\u6570\u636E..." });
  try {
    const input = coreMetricsReportInput(await fetchTaobaoCoreMetricsData(itemId));
    const file = buildTaobaoCoreMetricsReportFile({
      goodsId: itemId,
      goodsName: typeof payload?.title === "string" ? payload.title.trim() : "",
      ...input
    });
    if (!file) return { status: "error", runId, errorCode: "NO_DATA", message: "\u6682\u65E0\u5546\u54C1\u6307\u6807\u6570\u636E" };
    (0, import_plugins19.updateActionStatus)({ phase: "running", progress: 92, message: "\u6B63\u5728\u4FDD\u5B58\u5546\u54C1\u6307\u6807\u6570\u636E..." });
    const saved = await (0, import_plugins19.saveCSV)({
      path: taobaoProductDownloadPath(itemId),
      tables: [matrixToSaveCSVTable2(file.filename, file.matrix)],
      resourceCacheKey: "three-periods",
      resourceCacheMetadata: { kind: "core-metrics", itemId, dataDate: input.dataDate }
    }).catch(() => null);
    if (!saved?.ok) return { status: "error", runId, errorCode: "SAVE_FAILED", message: "\u5546\u54C1\u6307\u6807\u6570\u636E\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5" };
    return {
      status: "done",
      runId,
      name: "\u5546\u54C1\u6307\u6807\u6570\u636E",
      count: TAOBAO_CORE_METRICS.length,
      collectedCount: TAOBAO_CORE_METRICS.length,
      message: "\u5546\u54C1\u6307\u6807\u6570\u636E\u5DF2\u751F\u6210",
      outputFiles: saved.saved.map((item) => item.path),
      fileIds: saved.saved.map((item) => item.fileId).filter(Boolean),
      dataDir: saved.dataDir
    };
  } catch (error) {
    return {
      status: "error",
      runId,
      errorCode: error instanceof CoreMetricsReportError ? error.code : "REPORT_FAILED",
      message: error instanceof CoreMetricsReportError ? error.message : "\u5546\u54C1\u6307\u6807\u6570\u636E\u6682\u65F6\u65E0\u6CD5\u751F\u6210\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5"
    };
  }
};

// packages/tx/taobao/detail/promotion-report.ts
var import_plugins21 = require("@dabi/plugins");

// packages/tx/taobao/detail/promotion-data.ts
var import_plugins20 = require("@dabi/plugins");
var PromotionReportError = class extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
};
function invalidData2() {
  throw new PromotionReportError("INVALID_DATA", "\u63A8\u5E7F\u6570\u636E\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5");
}
function record3(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return invalidData2();
  return value;
}
function cell(value) {
  if (value == null || value === "") return void 0;
  if (typeof value === "number") {
    if (!Number.isFinite(value) || Number.isInteger(value) && !Number.isSafeInteger(value)) return invalidData2();
    return value;
  }
  if (typeof value === "string") {
    const text12 = value.trim();
    if (!text12) return void 0;
    if (/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(text12) && Number.isFinite(Number(text12))) return text12;
  }
  return invalidData2();
}
function date(value) {
  if (value == null || value === "") return "";
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return invalidData2();
  const time = /* @__PURE__ */ new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(time.getTime()) || time.toISOString().slice(0, 10) !== value) return invalidData2();
  return value;
}
function normalizePromotionData(value) {
  const body = record3(value);
  if (!Object.hasOwn(body, "data")) return invalidData2();
  const data = body.data == null ? {} : record3(body.data);
  if (body.data != null && !["channels", "weekSpend", "weekSpendAvg"].some((key) => Object.hasOwn(data, key))) return invalidData2();
  const beginDate = date(data.beginDate);
  const endDate = date(data.endDate);
  if (beginDate && endDate && beginDate > endDate) return invalidData2();
  if (data.channels != null && !Array.isArray(data.channels)) return invalidData2();
  const channels = (data.channels ?? []).map((value2) => {
    const row = record3(value2);
    if (typeof row.channelName !== "string" || !row.channelName.trim()) return invalidData2();
    return { channelName: row.channelName.trim(), charge: cell(row.charge), spend: cell(row.spend), spendAvg: cell(row.spendAvg) };
  });
  return { beginDate, endDate, weekSpend: cell(data.weekSpend), weekSpendAvg: cell(data.weekSpendAvg), channels };
}
async function fetchPromotionData(goodsId) {
  const failureMessage = "\u63A8\u5E7F\u6570\u636E\u83B7\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5";
  const startedAt = Date.now();
  const timeoutError = new Error("PROMOTION_TIMEOUT");
  let response;
  let timer;
  try {
    response = await Promise.race([
      (0, import_plugins20.requestAPI)({
        url: "/blacktech/goods-promotion-analysis",
        method: "POST",
        body: { goodsId },
        timeoutMs: 65e3
      }),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(timeoutError), 65e3);
      })
    ]);
  } catch (error) {
    import_plugins20.logger.warn("taobao promotion request did not complete", {
      goodsId,
      elapsedMs: Date.now() - startedAt,
      reason: error === timeoutError ? "timeout" : "request_error"
    });
    throw new PromotionReportError("REQUEST_FAILED", failureMessage);
  } finally {
    clearTimeout(timer);
  }
  if (!response.ok) {
    let reason = "upstream_error";
    if (response.status === 0) {
      reason = "request_error";
      if (response.message === "\u8BF7\u6C42\u8D85\u65F6") reason = "timeout";
      if (response.message === "\u7F51\u7EDC\u9519\u8BEF") reason = "network_error";
    }
    import_plugins20.logger.warn("taobao promotion request failed", {
      goodsId,
      elapsedMs: Date.now() - startedAt,
      status: response.status,
      reason
    });
    throw new PromotionReportError("REQUEST_FAILED", taobaoDataRequestFailureMessage(
      response,
      failureMessage
    ));
  }
  import_plugins20.logger.info("taobao promotion response received", {
    goodsId,
    elapsedMs: Date.now() - startedAt,
    status: response.status
  });
  return normalizePromotionData(response.body);
}

// packages/tx/taobao/detail/promotion-report.ts
function fixedDecimal(value, shift) {
  if (value == null) return "";
  const text12 = String(value).toLowerCase().replace(/^\+/, "");
  const negative = text12.startsWith("-");
  const [mantissa, exponent = "0"] = text12.replace(/^-/, "").split("e");
  const [integer, fraction = ""] = mantissa.split(".");
  const digits = integer + fraction;
  const point = integer.length + Number(exponent) + shift + 2;
  let hundredths = point >= digits.length ? BigInt(digits + "0".repeat(point - digits.length)) : BigInt(point > 0 ? digits.slice(0, point) : "0");
  if (point >= 0 && point < digits.length && digits[point] >= "5") hundredths += 1n;
  const fixed = hundredths.toString().padStart(3, "0");
  return `${negative && hundredths !== 0n ? "-" : ""}${fixed.slice(0, -2)}.${fixed.slice(-2)}`;
}
function promotionPercent(value) {
  return value == null ? "" : `${fixedDecimal(value, 2)}%`;
}
function buildPromotionReport(args) {
  const { data } = args;
  const hasSummary = data.weekSpend != null || data.weekSpendAvg != null;
  const count = data.channels.length + (hasSummary ? 1 : 0);
  if (!count) return null;
  const timeRange = data.beginDate && data.endDate ? `${data.beginDate}\u81F3${data.endDate}` : "";
  const matrix = [
    ["\u5546\u54C1\u63A8\u5E7F\u6570\u636E"],
    ["\u5546\u54C1\u540D", args.goodsName, "\u5546\u54C1ID", args.goodsId, "\u7EDF\u8BA1\u5468\u671F", timeRange],
    [" "],
    ["1. \u6574\u4F53\u6C47\u603B"],
    ["\u6700\u8FD17\u5929\u603B\u82B1\u8D39\uFF08\u5143\uFF09", "\u6700\u8FD17\u5929\u65E5\u5747\u82B1\u8D39\uFF08\u5143\uFF09"],
    ...hasSummary ? [[fixedDecimal(data.weekSpend, 0), fixedDecimal(data.weekSpendAvg, 0)]] : [["\u6682\u65E0\u6574\u4F53\u82B1\u8D39\u6570\u636E"]],
    [" "],
    ["2. \u6E20\u9053\u660E\u7EC6"],
    ["\u63A8\u5E7F\u6E20\u9053", "\u82B1\u8D39\u5360\u6BD4", "\u8FD17\u5929\u82B1\u8D39\uFF08\u5143\uFF09", "\u8FD17\u5929\u65E5\u5747\u82B1\u8D39\uFF08\u5143\uFF09"],
    ...data.channels.length ? data.channels.map((row) => [
      row.channelName,
      promotionPercent(row.charge),
      fixedDecimal(row.spend, 0),
      fixedDecimal(row.spendAvg, 0)
    ]) : [["\u6682\u65E0\u6E20\u9053\u82B1\u8D39\u6570\u636E"]]
  ];
  return { filename: `\u5546\u54C1\u63A8\u5E7F\u6570\u636E_${args.goodsId}.csv`, matrix, count, timeRange };
}
var runTaobaoPromotionReportAction = async (context) => {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  if (context.capability !== "taobao.product.exportPromotionReport" || context.resourceId !== "taobao:product-promotion-report") {
    return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u7684\u5546\u54C1\u63A8\u5E7F\u6570\u636E\u64CD\u4F5C" };
  }
  const payload = context.payload;
  const itemId = typeof payload?.itemId === "string" ? payload.itemId.trim() : "";
  if (!itemId) return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u5546\u54C1 ID" };
  try {
    const file = buildPromotionReport({
      goodsId: itemId,
      goodsName: typeof payload?.title === "string" ? payload.title.trim() : "",
      data: await fetchPromotionData(itemId)
    });
    if (!file) return { status: "error", runId, errorCode: "NO_DATA", message: "\u6682\u65E0\u5546\u54C1\u63A8\u5E7F\u6570\u636E" };
    const saved = await (0, import_plugins21.saveCSV)({
      path: taobaoProductDownloadPath(itemId),
      tables: [matrixToSaveCSVTable2(file.filename, file.matrix)],
      resourceCacheKey: "recent30",
      resourceCacheMetadata: { kind: "promotion", itemId, timeRange: file.timeRange }
    }).catch(() => null);
    if (!saved?.ok) return { status: "error", runId, errorCode: "SAVE_FAILED", message: "\u63A8\u5E7F\u6570\u636E\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5" };
    return {
      status: "done",
      runId,
      count: file.count,
      collectedCount: file.count,
      message: "\u5546\u54C1\u63A8\u5E7F\u6570\u636E\u5DF2\u751F\u6210",
      outputFiles: saved.saved.map((item) => item.path),
      fileIds: saved.saved.map((item) => item.fileId).filter(Boolean),
      dataDir: saved.dataDir
    };
  } catch (error) {
    return {
      status: "error",
      runId,
      errorCode: error instanceof PromotionReportError ? error.code : "REPORT_FAILED",
      message: error instanceof PromotionReportError ? error.message : "\u63A8\u5E7F\u6570\u636E\u6682\u65F6\u65E0\u6CD5\u751F\u6210\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5"
    };
  }
};

// packages/tx/taobao/detail/index.ts
var qaCountProbedPageIdentities = /* @__PURE__ */ new Set();
var detailReadyPageIdentities = /* @__PURE__ */ new Set();
var detailReadyStoppedPageIdentities = /* @__PURE__ */ new Set();
var detailReadyStartedAtByIdentity = /* @__PURE__ */ new Map();
var detailReadyConfirmationPageIdentities = /* @__PURE__ */ new Set();
var descImageCountProbeTracker = createDescImageCountProbeTracker(1);
var TAOBAO_DETAIL_READY_OBSERVATION_ID = "taobao-detail-ready";
var TAOBAO_DETAIL_READY_TIMEOUT_MS = 1e4;
var TAOBAO_QA_COUNT_OBSERVATION_ID = "taobao-detail-qa-count";
var TAOBAO_DESC_IMAGE_COUNT_OBSERVATION_ID = "taobao-detail-desc-image-count";
var TAOBAO_DETAIL_READY_OBSERVATION = {
  id: TAOBAO_DETAIL_READY_OBSERVATION_ID,
  mode: "poll",
  intervalMs: 1e3,
  runImmediately: true
};
var TAOBAO_QA_COUNT_OBSERVATION = {
  id: TAOBAO_QA_COUNT_OBSERVATION_ID,
  mode: "poll",
  intervalMs: 3e3,
  runImmediately: true
};
var TAOBAO_DESC_IMAGE_COUNT_OBSERVATION = {
  id: TAOBAO_DESC_IMAGE_COUNT_OBSERVATION_ID,
  mode: "poll",
  intervalMs: 3e3,
  runImmediately: true
};
function cachedDescImageCount(itemId) {
  const count = cachedTaobaoDescImages(itemId).length;
  return count > 0 ? count : void 0;
}
async function readDescImageCount(context, itemId) {
  const cached = cachedDescImageCount(itemId);
  if (cached != null) return cached;
  const readOnce = async () => {
    const images = narrowTaobaoDescImages(await context.eval(TAOBAO_DESC_IMAGE_DOM_EXTRACT_JS).catch(() => null));
    return cacheTaobaoDescImages(itemId, images).length;
  };
  const initialCount = await readOnce();
  if (initialCount > 0) return initialCount;
  await context.sleep(1e3);
  if (!await isStillOnPage(context)) return void 0;
  const afterOneSecondCount = await readOnce();
  return afterOneSecondCount > 0 ? afterOneSecondCount : void 0;
}
async function isStillOnPage(context) {
  try {
    return String(await context.eval("location.href")) === context.url;
  } catch {
    return false;
  }
}
async function waitForTaobaoQaCountDom(context) {
  const hasCount = async () => {
    try {
      return Boolean(await context.eval(TAOBAO_QA_COUNT_READY_JS));
    } catch {
      return false;
    }
  };
  await context.sleep(1e3);
  const deadline = Date.now() + 1600;
  while (Date.now() < deadline) {
    if (await hasCount()) return true;
    await context.sleep(200);
  }
  return hasCount();
}
async function extractTaobaoDetailResult(context) {
  let data = narrowTaobaoDetail(await context.eval(TAOBAO_DETAIL_EXTRACT_JS));
  if (!data) {
    return null;
  }
  data = await enrichTaobaoDetailCategory(data, context);
  const descImageCount = cachedDescImageCount(data.itemId);
  return buildTaobaoDetailViewModel({
    data,
    url: context.url,
    title: context.title,
    descImageCount
  });
}
function detailReadyIdentity(context) {
  return context.pageIdentity ?? `${context.tabId ?? "page"}|${context.url}`;
}
function clearDetailReadyAttempt(identity2) {
  detailReadyStartedAtByIdentity.delete(identity2);
  detailReadyConfirmationPageIdentities.delete(identity2);
}
function markDetailReady(identity2) {
  detailReadyPageIdentities.add(identity2);
  detailReadyStoppedPageIdentities.delete(identity2);
  clearDetailReadyAttempt(identity2);
}
async function extractReadyTaobaoDetailResult(context) {
  const result = await extractTaobaoDetailResult(context);
  if (result) {
    markDetailReady(detailReadyIdentity(context));
  }
  return result;
}
async function isDocumentComplete(context) {
  try {
    return await context.eval('document.readyState === "complete"') === true;
  } catch {
    return false;
  }
}
async function isTaobaoDetailBusinessReady(context) {
  if (!await isDocumentComplete(context)) return false;
  return detailReadyPageIdentities.has(detailReadyIdentity(context));
}
async function observeReadyTaobaoDetailResult(context) {
  const identity2 = detailReadyIdentity(context);
  if (detailReadyPageIdentities.has(identity2) || detailReadyStoppedPageIdentities.has(identity2)) return null;
  if (!await isDocumentComplete(context)) {
    clearDetailReadyAttempt(identity2);
    return null;
  }
  const startedAt = detailReadyStartedAtByIdentity.get(identity2) ?? Date.now();
  if (!detailReadyStartedAtByIdentity.has(identity2)) detailReadyStartedAtByIdentity.set(identity2, startedAt);
  const result = await extractTaobaoDetailResult(context).catch(() => null);
  if (result) {
    if (detailReadyConfirmationPageIdentities.has(identity2)) {
      markDetailReady(identity2);
    } else {
      detailReadyConfirmationPageIdentities.add(identity2);
    }
    return result;
  }
  if (Date.now() - startedAt < TAOBAO_DETAIL_READY_TIMEOUT_MS) return null;
  detailReadyStoppedPageIdentities.add(identity2);
  clearDetailReadyAttempt(identity2);
  return null;
}
var taobaoDetailPage = {
  id: "builtin:taobao-detail",
  automationActions: {
    "taobao.product.collectReviews": prepareTaobaoResourceAutomation("taobao.product.collectReviews"),
    "taobao.product.downloadInfo": prepareTaobaoResourceAutomation("taobao.product.downloadInfo"),
    "taobao.product.downloadMainImages": prepareTaobaoResourceAutomation("taobao.product.downloadMainImages"),
    "taobao.product.fetchBlackTechGoodsReport": prepareTaobaoResourceAutomation("taobao.product.fetchBlackTechGoodsReport"),
    "taobao.product.exportAudienceReport": prepareTaobaoResourceAutomation("taobao.product.exportAudienceReport"),
    "taobao.product.exportCoreMetricsReport": prepareTaobaoResourceAutomation("taobao.product.exportCoreMetricsReport"),
    "taobao.product.collectQa": prepareTaobaoResourceAutomation("taobao.product.collectQa"),
    "taobao.product.downloadDetailImages": prepareTaobaoResourceAutomation("taobao.product.downloadDetailImages"),
    "taobao.product.downloadDetailImageFiles": prepareTaobaoResourceAutomation("taobao.product.downloadDetailImageFiles"),
    "taobao.product.downloadSkuImages": prepareTaobaoResourceAutomation("taobao.product.downloadSkuImages"),
    "taobao.product.exportSkuList": prepareTaobaoResourceAutomation("taobao.product.exportSkuList")
  },
  actions: {
    [TAOBAO_SOCIAL_HOVER]: runTaobaoSocialHover,
    "taobao.product.downloadInfo": withProductResultReuse(runTaobaoProductInfoAction),
    "taobao.product.downloadMainImages": withProductResultReuse(runTaobaoMediaDownloadAction),
    "taobao.product.downloadDetailImages": withProductResultReuse(runTaobaoMediaDownloadAction),
    "taobao.product.downloadDetailImageFiles": withProductResultReuse(runTaobaoMediaDownloadAction),
    "taobao.product.downloadMainVideos": runTaobaoMediaDownloadAction,
    "taobao.product.downloadSkuImages": withProductResultReuse(runTaobaoMediaDownloadAction),
    "taobao.product.exportSkuList": withProductResultReuse(runTaobaoSkuListAction),
    "taobao.product.collectReviews": withSocialDailyCache(withProductResultReuse(runTaobaoSocialAction)),
    "taobao.product.collectQa": withSocialDailyCache(withProductResultReuse(runTaobaoSocialAction)),
    [TAOBAO_SOCIAL_CANCEL_CAPABILITY]: runTaobaoSocialAction,
    "taobao.product.fetchBlackTechGoods30d": runTaobaoBlackTechGoodsAction,
    "taobao.product.fetchBlackTechGoodsReport": withProductResultReuse(runTaobaoBlackTechGoodsAction),
    ...Object.fromEntries(TAOBAO_PRODUCT_ANALYSIS_REPORTS.map((spec) => [
      spec.capability,
      spec.kind === "core-metrics" ? withProductResultReuse(runTaobaoCoreMetricsReportAction) : spec.kind === "promotion" ? runTaobaoPromotionReportAction : withProductResultReuse(runTaobaoProductAnalysisReportAction)
    ]))
  },
  match: matchTaobaoDetail,
  observations: () => [
    TAOBAO_DETAIL_READY_OBSERVATION,
    TAOBAO_QA_COUNT_OBSERVATION,
    TAOBAO_DESC_IMAGE_COUNT_OBSERVATION
  ],
  async extract(context) {
    if (!await isDocumentComplete(context)) return null;
    return extractReadyTaobaoDetailResult(context);
  },
  async observe(context) {
    if (context.event.mode !== "poll") return null;
    if (context.observation.id === TAOBAO_DETAIL_READY_OBSERVATION_ID) {
      return observeReadyTaobaoDetailResult(context);
    }
    if (!await isTaobaoDetailBusinessReady(context)) return null;
    if (context.observation.id === TAOBAO_DESC_IMAGE_COUNT_OBSERVATION_ID) {
      const attempt = descImageCountProbeTracker.begin(context);
      if (!attempt) return null;
      let succeeded = false;
      try {
        if (!await isStillOnPage(context)) return null;
        const data2 = narrowTaobaoDetail(await context.eval(TAOBAO_DETAIL_EXTRACT_JS).catch(() => null));
        if (!data2) return null;
        const descImageCount = await readDescImageCount(context, data2.itemId);
        if (descImageCount == null) return null;
        if (!await isStillOnPage(context)) return null;
        const enriched = await enrichTaobaoDetailCategory(data2, context);
        const result = buildTaobaoDetailViewModel({
          data: enriched,
          url: context.url,
          title: context.title,
          descImageCount
        });
        succeeded = true;
        return result;
      } finally {
        attempt.finish(succeeded);
      }
    }
    if (context.observation.id !== TAOBAO_QA_COUNT_OBSERVATION_ID) return null;
    const data = narrowTaobaoDetail(await context.eval(TAOBAO_DETAIL_EXTRACT_JS));
    if (!data) return null;
    if (qaCountProbedPageIdentities.has(context.pageIdentity)) return null;
    if (typeof data.questionCount === "number" && Number.isFinite(data.questionCount) && data.questionCount > 0) {
      qaCountProbedPageIdentities.add(context.pageIdentity);
      return null;
    }
    if (!await waitForTaobaoQaCountDom(context)) {
      qaCountProbedPageIdentities.add(context.pageIdentity);
      return null;
    }
    if (!await isStillOnPage(context)) {
      qaCountProbedPageIdentities.add(context.pageIdentity);
      return null;
    }
    qaCountProbedPageIdentities.add(context.pageIdentity);
    return extractTaobaoDetailResult(context);
  }
};

// packages/tx/taobao/manifest.ts
var taobaoPlatformManifest = {
  schemaVersion: 1,
  packageId: "taobao",
  displayName: "\u6DD8\u5B9D/\u5929\u732B",
  version: "1.0.87",
  clientVersion: {
    stable: "3.0.32",
    preview: "3.0.31"
  },
  platform: "taobao-family",
  sites: ["taobao", "tmall"],
  pages: [
    {
      id: "builtin:taobao-detail",
      path: "detail",
      type: "product",
      docs: "docs/tx/taobao/product-detail.md"
    },
    {
      id: "builtin:taobao-search",
      path: "search",
      type: "search",
      docs: "docs/tx/taobao/search-results.md"
    },
    {
      id: "builtin:taobao-shop",
      path: "shop",
      type: "shop",
      docs: "docs/tx/taobao/shop.md"
    }
  ]
};

// packages/tx/taobao/search/actions.ts
var TAOBAO_SEARCH_ESTIMATE_PAGES_CAPABILITY = "taobao.search.estimateSnapshotPages";
var TAOBAO_SEARCH_ESTIMATE_ACTION_ID = "estimate-taobao-search-pages";
var TAOBAO_SEARCH_CANCEL_CAPABILITY = "taobao.search.cancelSnapshotAction";
var TAOBAO_SEARCH_CANCEL_ACTION_ID = "cancel-taobao-search-action";
var TAOBAO_SEARCH_EXPORT_PRODUCTS_WITH_IMAGES_CAPABILITY = "taobao.search.exportProductsWithImages";

// packages/tx/taobao/search/collectors/page-browse.ts
var import_plugins22 = require("@dabi/plugins");

// packages/tx/taobao/search/probe.ts
function buildTaobaoSearchExtractJs(searchParamsExpression, fallbackSetup = "") {
  return `(function(){
  try {
    var decodeLoose = function(v){
      if (v == null) return '';
      v = String(v);
      for (var i = 0; i < 3; i++) {
        try {
          var d = decodeURIComponent(v.replace(/\\+/g, ' '));
          if (d === v) break;
          v = d;
        } catch (e) { break; }
      }
      return v.trim();
    };
    var num = function(v){
      if (v == null || v === '') return null;
      var n = Number(v);
      return isFinite(n) ? n : null;
    };
    var textFromHtml = function(v){
      if (v == null) return '';
      var template = document.createElement('template');
      template.innerHTML = String(v);
      // \u6392\u9664 HTML \u6CE8\u91CA\uFF0C\u4FDD\u7559\u6587\u672C\u548C\u5B9E\u4F53\u89E3\u7801\u540E\u7684\u5B57\u7B26\u3002
      return Array.from(template.content.childNodes, function(node) {
        return node.nodeType === 8 ? '' : node.textContent;
      }).join('').trim();
    };
    var normalizeImage = function(v){
      if (typeof v !== 'string' || !v) return '';
      var out = v.replace(/g\\.search\\d*\\.alicdn\\.com/g, 'img.alicdn.com');
      if (out.indexOf('//') === 0) out = 'https:' + out;
      if (out.indexOf('http://') === 0) out = 'https://' + out.slice(7);
      return out;
    };
    var priceNumber = function(v){
      if (v == null || v === '') return null;
      if (typeof v === 'number') return isFinite(v) ? v : null;
      var text = String(v).replace(/[^0-9.]/g, '');
      var n = Number(text);
      return isFinite(n) ? n : null;
    };
    var reactFiberKey = function(el){
      if (!el) return '';
      var keys = Object.keys(el);
      for (var i = keys.length - 1; i >= 0; i--) {
        if (keys[i].indexOf('__reactFiber$') === 0) return keys[i];
      }
      return '';
    };
    var normalizeItem = function(raw){
      if (!raw || typeof raw !== 'object') return null;
      var itemId = raw.item_id != null ? String(raw.item_id) : raw.nid != null ? String(raw.nid) : '';
      if (!itemId) return null;
      var title = textFromHtml(raw.title || raw.raw_title || raw.itemTitle || '');
      var shopName = (raw.shopInfo && raw.shopInfo.title) ||
        (raw.structuredShopInfo && raw.structuredShopInfo.infoList && raw.structuredShopInfo.infoList[0] && raw.structuredShopInfo.infoList[0].text) ||
        raw.shopName || '';
      var iconList = Array.isArray(raw.iconList) ? raw.iconList.join(',') : String(raw.iconList || '');
      var clickUrl = typeof raw.clickUrl === 'string' ? raw.clickUrl : '';
      var umpPriceLog = raw.umpPriceLog;
      return {
        itemId: itemId,
        title: title,
        mainImage: normalizeImage(raw.pic_path || (raw.itemPic && raw.itemPic.src) || raw.picUrl || ''),
        price: priceNumber(raw.priceShow && raw.priceShow.price != null ? raw.priceShow.price : raw.price),
        sales: raw.sold != null ? raw.sold : raw.realSales != null ? raw.realSales : null,
        shopName: shopName,
        sellerType: iconList.indexOf('tmall') >= 0 ? '\u5929\u732B' : '\u6DD8\u5B9D',
        address: raw.procity || raw.location || '',
        occupyType: raw.isP4p === 'true' || (clickUrl && umpPriceLog) ? '\u5E7F\u544A\u4F4D' : '\u81EA\u7136\u4F4D'
      };
    };
    var flattenFiberData = function(value, out, depth){
      if (!value || depth > 8) return out;
      if (Array.isArray(value)) {
        for (var i = 0; i < value.length; i++) flattenFiberData(value[i], out, depth + 1);
        return out;
      }
      if (typeof value === 'object') {
        if (value.props && value.props.data && typeof value.props.data === 'object') out.push(value.props.data);
        flattenFiberData(value.props && value.props.children, out, depth + 1);
        flattenFiberData(value.children, out, depth + 1);
      }
      return out;
    };
    var readFiberItems = function(){
      var selectors = [
        'div[class^="Content--contentInner"]',
        'div[class^="contentInner--"]',
        '#content_items_wrapper',
        "#pageContent div[class^='content--']"
      ];
      for (var si = 0; si < selectors.length; si++) {
        var container = document.querySelector(selectors[si]);
        var key = reactFiberKey(container);
        if (!key) continue;
        var fiber = container[key];
        var props = fiber && fiber.memoizedProps;
        var roots = Array.isArray(props && props.children)
          ? props.children
          : props && props.children ? [props.children] : [];
        var rawItems = flattenFiberData(roots, [], 0);
        var items = [];
        for (var i = 0; i < rawItems.length; i++) {
          var item = normalizeItem(rawItems[i]);
          if (item) {
            item.sourcePage = currentPage || undefined;
            items.push(item);
          }
        }
        if (items.length) return items;
      }
      return [];
    };
    var fallbackSnapshot = null;
    ${fallbackSetup}
    var sp = new URLSearchParams(location.search);
    // \u672C\u5730\u515C\u5E95\u53C2\u6570\u5DF2\u6765\u81EA\u5DF2\u63D0\u4EA4\u72B6\u6001\uFF1B\u7A7A\u7B5B\u9009\u4E0D\u80FD\u518D\u88AB\u5730\u5740\u680F\u7684\u65E7\u6761\u4EF6\u586B\u56DE\u3002
    var urlParam = function(key){ return fallbackSnapshot ? null : sp.get(key); };
    var lastParams = ${searchParamsExpression};
    var param = function(key) {
      var v = lastParams && lastParams[key];
      return v == null || v === '' ? null : v;
    };
    var keyword = fallbackSnapshot ? fallbackSnapshot.keyword
      : decodeLoose(param('q')) || decodeLoose(urlParam('q')) || decodeLoose(urlParam('keyword')) || decodeLoose(urlParam('query'));
    if (!keyword) {
      var el = document.querySelector('input[name="q"], input[aria-label*="\u641C\u7D22"], input[placeholder*="\u641C\u7D22"], .search-suggest-combobox input');
      if (el) keyword = decodeLoose(el.value || el.getAttribute('value') || '');
    }
    if (!keyword) return null;
    // URL \u7684\u9875\u7801\u53EF\u80FD\u5C1A\u672A\u751F\u6548\uFF1B\u7F3A\u5C11\u9875\u9762\u5B9E\u9645\u641C\u7D22\u9875\u7801\u65F6\u7B49\u5F85\uFF0C\u4E0D\u7ED9\u5546\u54C1\u731C\u6D4B\u6765\u6E90\u9875\u3002
    var currentPage = num(param('page'));
    if (!Number.isSafeInteger(currentPage) || currentPage < 1) return null;
    var seen = {};
    var visibleItems = [];
    try {
      var fiberItems = readFiberItems();
      for (var fi = 0; fi < fiberItems.length; fi++) {
        if (!seen[fiberItems[fi].itemId]) {
          seen[fiberItems[fi].itemId] = 1;
          visibleItems.push(fiberItems[fi]);
        }
      }
    } catch (e) {}
    var domSeen = {};
    var domVisibleCount = 0;
    try {
      var links = document.querySelectorAll('a[href*="item.taobao.com/item.htm"], a[href*="detail.tmall.com/item.htm"], a[href*="item.htm?id="]');
      for (var i = 0; i < links.length; i++) {
        var href = links[i].href || '';
        var m = href.match(/[?&]id=(\\d+)/);
        if (m && !domSeen[m[1]]) { domSeen[m[1]] = 1; domVisibleCount++; }
      }
    } catch (e) {}
    if (fallbackSnapshot) {
      var expectedIds = new Set(fallbackSnapshot.visibleItems.map(function(item){ return item.itemId; }));
      if (!visibleItems.length || expectedIds.size !== visibleItems.length
        || visibleItems.some(function(item){ return !expectedIds.has(item.itemId); })) return null;
    }
    var visibleCount = visibleItems.length > 0 ? visibleItems.length : domVisibleCount;
    return {
      keyword: keyword,
      currentPage: currentPage,
      tab: String(param('tab') || urlParam('tab') || ''),
      sort: String(param('sort') || urlParam('sort') || ''),
      loc: fallbackSnapshot ? fallbackSnapshot.loc : decodeLoose(param('loc')) || decodeLoose(urlParam('loc')) || '',
      priceMin: fallbackSnapshot ? num(param('start_price'))
        : num(param('start_price') || param('startPrice') || urlParam('start_price') || urlParam('startPrice')),
      priceMax: fallbackSnapshot ? num(param('end_price'))
        : num(param('end_price') || param('endPrice') || urlParam('end_price') || urlParam('endPrice')),
      filterTag: String(param('filterTag') || urlParam('filterTag') || ''),
      pageSize: num(param('pageSize') || param('n') || urlParam('pageSize') || urlParam('n')) || 48,
      visibleCount: visibleCount || null,
      visibleItems: visibleItems.slice(0, 80)
    };
  } catch (e) { return null; }
})()`;
}
var TAOBAO_SEARCH_COMMITTED_ITEMS_JS = buildTaobaoSearchExtractJs(`({
  q: snapshot.keyword, page: snapshot.currentPage, tab: snapshot.tab, sort: snapshot.sort,
  loc: snapshot.loc, start_price: snapshot.priceMin, end_price: snapshot.priceMax,
  filterTag: snapshot.filterTag
})`);
var TAOBAO_SEARCH_PRICE_RANGES_EXTRACT_JS = `(() => {
  const el = document.querySelector('#sortBarWrap_left');
  if (!el) return null;
  const key = Object.keys(el).find(key => key.startsWith('__reactFiber$'));
  let fiber = key ? el[key] : null;
  const decode = value => {
    let text = String(value ?? '');
    try { text = decodeURIComponent(text); } catch {}
    return text.trim();
  };
  const number = value => value == null || value === '' || !Number.isFinite(Number(value)) ? null : Number(value);
  for (let depth = 0; fiber && depth < 4; depth++, fiber = fiber.return) {
    let hook = fiber.memoizedState;
    for (let index = 0; hook && index < 30; index++, hook = hook.next) {
      const value = hook.memoizedState;
      const store = Array.isArray(value) && Array.isArray(value[1]) ? value[1][0] : null;
      if (typeof store?.getState !== 'function') continue;
      const state = store.getState()?.srp;
      if (!state || state.loading || state.loadingMetaData || state.showSkeleton) return null;
      if (!Array.isArray(state.srpList)) return null;
      const keyword = decode(state.q);
      if (!keyword || keyword !== decode(new URLSearchParams(location.search).get('q'))) return null;
      return {
        keyword,
        currentPage: number(state.page),
        tab: String(state.tab || ''),
        sort: String(state.sort || ''),
        loc: decode(state.loc),
        priceMin: number(state.startPrice),
        priceMax: number(state.endPrice),
        filterTag: String(state.filterTag || ''),
        // n \u662F\u5546\u54C1\u67E5\u8BE2\u6761\u6570\uFF1Bstate.pageSize \u662F\u5206\u9875\u7EC4\u4EF6\u53E3\u5F84\uFF0C\u5B9E\u9875\u5206\u522B\u4E3A 48 / 50\u3002
        pageSize: number(state.n),
        visibleItems: state.srpList.map(item => ({ itemId: String(item?.item_id ?? item?.nid ?? '') })).filter(item => item.itemId),
        priceRanges: Array.isArray(state.percentRange) ? state.percentRange.map(option => {
          const param = key => option.params?.find(entry => entry.key === key)?.value;
          return {
            label: String(option.showText || ''),
            startPrice: number(param('start_price')),
            endPrice: number(param('end_price')),
            percent: String(option.subTitle || ''),
            filterTag: String(param('filterTag') || ''),
          };
        }) : undefined,
      };
    }
  }
  return null;
})()`;
var TAOBAO_SEARCH_EXTRACT_JS = buildTaobaoSearchExtractJs("nativeParams || fallbackParams", `
    var nativeParams = window.__last_search_params && typeof window.__last_search_params === 'object'
      ? window.__last_search_params : null;
    var fallbackParams = null;
    if (!nativeParams) {
      if (document.readyState !== 'complete') return null;
      fallbackSnapshot = ${TAOBAO_SEARCH_PRICE_RANGES_EXTRACT_JS};
      if (!fallbackSnapshot) return null;
      fallbackParams = {
        q: fallbackSnapshot.keyword, page: fallbackSnapshot.currentPage,
        tab: fallbackSnapshot.tab, sort: fallbackSnapshot.sort, loc: fallbackSnapshot.loc,
        start_price: fallbackSnapshot.priceMin, end_price: fallbackSnapshot.priceMax,
        filterTag: fallbackSnapshot.filterTag, n: fallbackSnapshot.pageSize
      };
    }
`);

// packages/tx/taobao/search/collectors/taobao-search-extractor.ts
function asRecord6(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function asArray2(value) {
  return Array.isArray(value) ? value : [];
}
function unwrap(value) {
  let out = value;
  let hops = 0;
  while (out && typeof out === "object" && "_rawValue" in out && hops < 8) {
    out = out._rawValue;
    hops += 1;
  }
  return out;
}
function text3(value) {
  const unwrapped = unwrap(value);
  if (unwrapped == null) return "";
  return String(unwrapped).trim();
}
function firstValue(...values) {
  for (const value of values) {
    const unwrapped = unwrap(value);
    if (unwrapped !== void 0 && unwrapped !== null && unwrapped !== "") return unwrapped;
  }
  return "";
}
function htmlToText(value) {
  const html = text3(value);
  if (!html) return "";
  const withoutTags = html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]*>/g, "");
  const map = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " "
  };
  return withoutTags.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, key) => {
    if (key.startsWith("#")) {
      const n = key.charAt(1).toLowerCase() === "x" ? Number.parseInt(key.slice(2), 16) : Number.parseInt(key.slice(1), 10);
      return Number.isFinite(n) ? String.fromCharCode(n) : match;
    }
    return map[key.toLowerCase()] ?? match;
  }).replace(/\s+/g, " ").trim();
}
function normalizeUrl2(value) {
  const raw = text3(value);
  if (!raw) return "";
  const withHost = raw.replace(/g\.search\d*\.alicdn\.com/g, "img.alicdn.com");
  if (withHost.startsWith("//")) return `https:${withHost}`;
  if (withHost.startsWith("http://")) return `https://${withHost.slice(7)}`;
  return /^https:\/\//i.test(withHost) ? withHost : "";
}
function toNumberOrBlank(value) {
  const raw = unwrap(value);
  if (raw === void 0 || raw === null || raw === "") return "";
  const n = Number(String(raw).replace(/,/g, ""));
  return Number.isFinite(n) ? n : "";
}
function normalizeSales(value) {
  const raw = unwrap(value);
  if (raw === void 0 || raw === null || raw === "") return "";
  if (typeof raw === "number") return raw;
  const textValue = String(raw).replace(/人付款|人收货|付款|收货|已售|成交|人/g, "").replace(/\+/g, "").trim();
  if (textValue.includes("\u4E07")) {
    const n2 = Number(textValue.replace("\u4E07", ""));
    return Number.isFinite(n2) ? Math.round(n2 * 1e4) : String(raw);
  }
  const n = Number(textValue.replace(/,/g, ""));
  return Number.isFinite(n) ? n : String(raw);
}
function pageNumber(value) {
  const n = Number(unwrap(value));
  return Number.isFinite(n) ? n : "";
}
function normalizeRow(entry, keyword) {
  const raw = asRecord6(unwrap(entry.raw !== void 0 ? entry.raw : entry));
  if (!raw) return null;
  const shopInfo = asRecord6(unwrap(raw.shopInfo)) ?? {};
  const structured = asRecord6(unwrap(raw.structuredShopInfo)) ?? {};
  const infoList = asArray2(structured.infoList);
  const info0 = asRecord6(infoList[0]) ?? {};
  const itemId = text3(firstValue(raw.item_id, raw.itemId, raw.auctionId, raw.nid, raw.item_id_str, raw.id));
  if (!itemId) return null;
  const iconText = (() => {
    try {
      return JSON.stringify(firstValue(raw.iconList, raw.icons, raw.icon, shopInfo.iconList, ""));
    } catch {
      return "";
    }
  })();
  const shopName = text3(firstValue(shopInfo.title, shopInfo.shopName, structured.title, info0.text, raw.shopName)) || "\u5B98\u65B9\u6682\u65E0\u6570\u636E";
  const clickUrl = text3(raw.clickUrl);
  const umpPriceLog = text3(raw.umpPriceLog);
  const rawItemUrl = normalizeUrl2(firstValue(raw.item_url, raw.itemUrl, raw.auctionURL, raw.url));
  return {
    keyword,
    page: pageNumber(entry.page),
    mainImage: normalizeUrl2(firstValue(raw.pic_path, raw.picPath, asRecord6(raw.itemPic)?.src, raw.picUrl, raw.img)),
    title: htmlToText(firstValue(raw.title, raw.raw_title, raw.shortTitle)),
    itemId,
    category: "",
    leafCategory: text3(firstValue(raw.leafCategory, raw.leaf_category, raw.categoryId, raw.catId)),
    originPrice: toNumberOrBlank(firstValue(raw.price, raw.reservePrice, raw.originPrice)),
    price: toNumberOrBlank(firstValue(asRecord6(raw.priceShow)?.price, raw.view_price, raw.priceWap, raw.price)),
    sales: normalizeSales(firstValue(raw.sold, raw.realSales, raw.view_sales, raw.saleCount)),
    shopName,
    sellerType: /tmall|天猫/i.test(iconText) || /tmall|天猫/i.test(text3(firstValue(shopInfo.shopType, raw.sellerType))) ? "\u5929\u732B" : "\u6DD8\u5B9D",
    nick: text3(firstValue(raw.nick, raw.sellerNick, shopInfo.nick)) || "-",
    address: text3(firstValue(raw.procity, raw.location, raw.item_loc)) || "\u5B98\u65B9\u6682\u65E0\u6570\u636E",
    sameCount: toNumberOrBlank(raw.sameCount),
    occupyType: text3(raw.isP4p).toLowerCase() === "true" || Boolean(clickUrl && umpPriceLog) ? "\u5E7F\u544A\u4F4D" : "\u81EA\u7136\u4F4D",
    itemUrl: rawItemUrl || `https://item.taobao.com/item.htm?id=${itemId}`
  };
}
function normalizeTaobaoSearchRows(rawItems, keyword) {
  const rows = [];
  const seen = /* @__PURE__ */ new Set();
  for (const item of rawItems) {
    const entry = asRecord6(item);
    if (!entry) continue;
    const row = normalizeRow(entry, keyword);
    if (!row || seen.has(row.itemId)) continue;
    seen.add(row.itemId);
    rows.push(row);
  }
  return rows;
}
function taobaoSearchRowsToItems(rows) {
  return rows.map((row) => ({
    itemId: row.itemId,
    title: row.title,
    sourcePage: typeof row.page === "number" && Number.isFinite(row.page) && row.page > 0 ? Math.floor(row.page) : void 0,
    mainImage: row.mainImage || void 0,
    price: typeof row.price === "number" ? row.price : null,
    sales: row.sales || null,
    shopName: row.shopName || void 0,
    sellerType: row.sellerType === "\u5929\u732B" ? "\u5929\u732B" : "\u6DD8\u5B9D",
    address: row.address || void 0,
    occupyType: row.occupyType === "\u5E7F\u544A\u4F4D" ? "\u5E7F\u544A\u4F4D" : "\u81EA\u7136\u4F4D"
  }));
}
function looksLikeTaobaoSearchRawItem(value) {
  const record6 = asRecord6(value);
  if (!record6) return false;
  const strongItemId = firstValue(
    record6.item_id,
    record6.itemId,
    record6.auctionId,
    record6.nid,
    record6.item_id_str
  );
  if (text3(strongItemId)) return true;
  const rawUrl = text3(firstValue(record6.item_url, record6.itemUrl, record6.auctionURL, record6.url));
  if (/(?:item\.taobao\.com|detail\.tmall\.com|item\.htm\?id=)/i.test(rawUrl)) return true;
  if (!text3(record6.id)) return false;
  return Boolean(
    text3(firstValue(record6.title, record6.raw_title, record6.shortTitle)) || text3(firstValue(record6.pic_path, record6.picPath, record6.picUrl, record6.img)) || asRecord6(record6.itemPic) || asRecord6(record6.priceShow) || text3(firstValue(record6.view_price, record6.priceWap, record6.price))
  );
}
function extractTaobaoSearchRawItems(response) {
  const out = [];
  const seenItems = /* @__PURE__ */ new Set();
  const seenObjects = /* @__PURE__ */ new WeakSet();
  let scans = 0;
  const itemKey = (value) => {
    const record6 = asRecord6(value);
    if (!record6) return "";
    const itemId = text3(firstValue(record6.item_id, record6.itemId, record6.auctionId, record6.nid, record6.item_id_str, record6.id));
    if (itemId) return `id:${itemId}`;
    const rawUrl = normalizeUrl2(firstValue(record6.item_url, record6.itemUrl, record6.auctionURL, record6.url));
    return rawUrl ? `url:${rawUrl}` : "";
  };
  const addItem = (value) => {
    if (!looksLikeTaobaoSearchRawItem(value)) return;
    const key = itemKey(value);
    if (key && seenItems.has(key)) return;
    if (key) seenItems.add(key);
    out.push(value);
  };
  const walk = (value, depth = 0) => {
    if (!value || depth > 10 || scans++ > 4e3) return;
    if (typeof value === "string") {
      try {
        walk(JSON.parse(value), depth + 1);
      } catch {
      }
      return;
    }
    if (looksLikeTaobaoSearchRawItem(value)) {
      addItem(value);
      return;
    }
    if (typeof value !== "object") return;
    if (seenObjects.has(value)) return;
    seenObjects.add(value);
    if (Array.isArray(value)) {
      for (const item of value) {
        if (looksLikeTaobaoSearchRawItem(item)) {
          addItem(item);
        } else {
          walk(item, depth + 1);
        }
      }
      return;
    }
    const record6 = asRecord6(value);
    if (!record6) return;
    for (const key of ["itemsArray", "items", "list", "auctionList", "itemList", "dataList", "auctions"]) {
      walk(record6[key], depth + 1);
    }
    for (const key of ["data", "result", "module", "mods", "sections", "cards", "children", "content"]) {
      walk(record6[key], depth + 1);
    }
    for (const child of Object.values(record6)) {
      walk(child, depth + 1);
    }
  };
  walk(response);
  return out;
}

// packages/tx/taobao/search/collectors/page-browse.ts
var SEARCH_PAGE_STABLE_TIMEOUT_MS = 3e4;
var SEARCH_AUTOMATION_TIMEOUT_MS = 6e4;
var SEARCH_SESSION_KEY = "taobaoSearchPaginationApi";
var SEARCH_PAGINATION_MARKER = "data-dabi-taobao-search-page-target";
var SEARCH_BLOCKER_PROBE_JS = `(() => {
  const href = String(location.href || '');
  if (/login\\.(?:taobao|tmall)\\.com/i.test(href)) return { reason: '\u5F53\u524D\u6DD8\u5B9D\u9875\u9762\u672A\u767B\u5F55\uFF0C\u8BF7\u5148\u767B\u5F55\u540E\u91CD\u8BD5', errorCode: 'AUTH_REQUIRED' };
  const selectors = [
    '#baxia-punish .captcha-tips',
    '#baxia-punish .warnning-text',
    '#nocaptcha',
    '#nc_1_wrapper',
    '.nc-container .nc_scale'
  ];
  if (selectors.some((selector) => document.querySelector(selector))) {
    return { reason: '\u5F53\u524D\u6DD8\u5B9D\u641C\u7D22\u9875\u9700\u8981\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1\uFF0C\u8BF7\u9A8C\u8BC1\u540E\u91CD\u8BD5', errorCode: 'RISK_CAPTCHA' };
  }
  const bodyText = String(document.body && (document.body.innerText || document.body.textContent) || '').slice(0, 12000);
  if (/\u8BF7\u62D6\u52A8\u4E0B\u65B9\u6ED1\u5757\u5B8C\u6210\u9A8C\u8BC1|\u901A\u8FC7\u9A8C\u8BC1\u4EE5\u786E\u4FDD\u6B63\u5E38\u8BBF\u95EE|\u8BBF\u95EE\u8FC7\u4E8E\u9891\u7E41|\u54CE\u54DF\u5582\uFF0C\u88AB\u6324\u7206\u5566/.test(bodyText)) {
    return { reason: '\u5F53\u524D\u6DD8\u5B9D\u641C\u7D22\u9875\u9700\u8981\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1\u6216\u8BBF\u95EE\u53D7\u9650\uFF0C\u8BF7\u5904\u7406\u540E\u91CD\u8BD5', errorCode: 'RISK_CAPTCHA' };
  }
  return { reason: '' };
})()`;
var defaultRuntime = {
  eval: (source, options) => (0, import_plugins22.evalPage)(source, options),
  runScript: (script, options) => (0, import_plugins22.runAutomationScript)(script, {}, options),
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  random: Math.random
};
function record4(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function text4(value) {
  return value == null ? "" : String(value).trim();
}
function numberOrNull(value) {
  if (value == null || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}
function positiveIntOrNull(value) {
  const number = numberOrNull(value);
  return number != null && number > 0 ? Math.floor(number) : null;
}
function boundedRandomInt(runtime, min, max) {
  return min + Math.floor(Math.max(0, Math.min(0.999999, runtime.random())) * (max - min + 1));
}
function actionCancelledError() {
  const error = new Error("\u52A8\u4F5C\u5DF2\u53D6\u6D88");
  error.errorCode = "ACTION_CANCELLED";
  return error;
}
function throwIfCancelled(signal) {
  if (signal?.aborted) throw actionCancelledError();
}
function waitForBrowseRuntime(runtime, milliseconds, signal) {
  throwIfCancelled(signal);
  if (!signal) return runtime.sleep(milliseconds);
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (callback) => {
      if (settled) return;
      settled = true;
      signal.removeEventListener("abort", onAbort);
      callback();
    };
    const onAbort = () => finish(() => reject(actionCancelledError()));
    signal.addEventListener("abort", onAbort, { once: true });
    void runtime.sleep(milliseconds).then(
      () => finish(resolve),
      (error) => finish(() => reject(error))
    );
  });
}
function normalizeSort(value) {
  const normalized = text4(value).toLowerCase();
  return !normalized || normalized === "default" || normalized === "_coefp" ? "_coefp" : normalized;
}
function sameNumber(left, right) {
  if (left == null && right == null) return true;
  return left != null && right != null && Math.abs(left - right) < 1e-6;
}
function normalizeSearchPageSnapshot(value) {
  const raw = record4(value);
  if (!raw) return null;
  const keyword = text4(raw.keyword);
  const currentPage = positiveIntOrNull(raw.currentPage);
  if (!keyword || currentPage == null) return null;
  const visibleItems = Array.isArray(raw.visibleItems) ? raw.visibleItems.filter((item) => Boolean(
    item && typeof item === "object" && text4(item.itemId)
  )) : [];
  return {
    keyword,
    currentPage,
    sort: text4(raw.sort),
    loc: text4(raw.loc),
    priceMin: numberOrNull(raw.priceMin),
    priceMax: numberOrNull(raw.priceMax),
    filterTag: text4(raw.filterTag),
    visibleItems
  };
}
function assertSearchScope(snapshot, options) {
  const mismatches = [];
  if (snapshot.keyword !== options.keyword.trim()) mismatches.push("\u5173\u952E\u8BCD");
  if (normalizeSort(snapshot.sort) !== normalizeSort(options.sort)) mismatches.push("\u6392\u5E8F");
  if (snapshot.loc !== options.loc.trim()) mismatches.push("\u53D1\u8D27\u5730");
  if (!sameNumber(snapshot.priceMin, options.priceMin)) mismatches.push("\u6700\u4F4E\u4EF7");
  if (!sameNumber(snapshot.priceMax, options.priceMax)) mismatches.push("\u6700\u9AD8\u4EF7");
  if (snapshot.filterTag !== options.filterTag.trim()) mismatches.push("\u7B5B\u9009\u6761\u4EF6");
  if (mismatches.length) {
    throw new Error(`\u6DD8\u5B9D\u641C\u7D22\u9875\u7684${mismatches.join("\u3001")}\u5DF2\u53D8\u5316\uFF0C\u5DF2\u505C\u6B62\u8865\u9875`);
  }
}
function pageItemSignature(snapshot) {
  return snapshot.visibleItems.map((item) => item.itemId).filter(Boolean).slice(0, 80).join("|");
}
function paginationPlan(value) {
  const raw = record4(value);
  if (!raw) return null;
  return {
    found: raw.found === true,
    reason: text4(raw.reason),
    currentPage: positiveIntOrNull(raw.currentPage),
    totalPages: positiveIntOrNull(raw.totalPages),
    targetPage: positiveIntOrNull(raw.targetPage),
    targetFound: raw.targetFound === true,
    targetEnabled: raw.targetEnabled === true,
    targetVisible: raw.targetVisible === true,
    targetCount: Math.max(0, Math.floor(numberOrNull(raw.targetCount) ?? 0)),
    paginatorVisible: raw.paginatorVisible === true,
    paginatorTop: numberOrNull(raw.paginatorTop) ?? 0,
    paginatorBottom: numberOrNull(raw.paginatorBottom) ?? 0,
    viewportHeight: numberOrNull(raw.viewportHeight) ?? 0,
    scrollY: numberOrNull(raw.scrollY) ?? 0,
    scrollHeight: numberOrNull(raw.scrollHeight) ?? 0
  };
}
function buildTaobaoSearchPaginationProbeJs(targetPage, markerToken = "") {
  const normalizedTarget = positiveIntOrNull(targetPage);
  return `(() => {
    const markerAttr = ${JSON.stringify(SEARCH_PAGINATION_MARKER)};
    const markerToken = ${JSON.stringify(markerToken)};
    const targetPage = ${normalizedTarget ?? "null"};
    const clean = (value) => value == null ? '' : String(value).replace(/\\s+/g, ' ').trim();
    const visible = (node) => {
      if (!(node instanceof Element)) return false;
      const style = getComputedStyle(node);
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity || '1') === 0) return false;
      const rect = node.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    };
    const disabled = (node) => Boolean(
      node.disabled
      || node.getAttribute('aria-disabled') === 'true'
      || /(?:^|[-_\\s])(disabled|unavailable)(?:$|[-_\\s])/i.test(clean(node.className))
    );
    const active = (node) => Boolean(
      node.getAttribute('aria-current') === 'page'
      || node.getAttribute('aria-selected') === 'true'
      || /(?:^|[-_\\s])(active|current|selected)(?:$|[-_\\s])/i.test(clean(node.className))
    );
    // Prefer the verified component. If its classes change, accept only a
    // compact, semantically labelled pager after the search product list.
    // Never treat pointer cursors or arbitrary numeric descendants as pages.
    const controlSelector = 'button,a,[role="button"],[role="link"]';
    const pageLabel = (control) => clean(control.getAttribute('aria-label'))
      .match(/^\u7B2C\\s*(\\d+)\\s*\u9875[\uFF0C,]\\s*\u5171\\s*(\\d+)\\s*\u9875$/);
    const direction = (control, name) => clean(control.textContent) === name
      || clean(control.getAttribute('aria-label')).startsWith(name + '\uFF0C');
    const semanticPager = (node) => {
      if (node.querySelector('img,video,input,textarea,select')) return false;
      const controls = Array.from(node.querySelectorAll(controlSelector)).filter(visible);
      const pages = controls.filter((control) => pageLabel(control));
      if (!pages.length || controls.filter((control) => direction(control, '\u4E0A\u4E00\u9875')).length !== 1
        || controls.filter((control) => direction(control, '\u4E0B\u4E00\u9875')).length !== 1) return false;
      if (controls.some((control) => !pageLabel(control)
        && !direction(control, '\u4E0A\u4E00\u9875') && !direction(control, '\u4E0B\u4E00\u9875'))) return false;
      const totals = new Set(pages.map((control) => Number(pageLabel(control)[2])));
      if (totals.size !== 1 || pages.some((control) => {
        const label = pageLabel(control);
        return Number(clean(control.textContent)) !== Number(label[1])
          || Number(label[1]) < 1 || Number(label[1]) > Number(label[2]);
      })) return false;
      // All remaining text must be pagination punctuation; reject product text.
      const copy = node.cloneNode(true);
      copy.querySelectorAll(controlSelector).forEach((control) => control.remove());
      if (clean(copy.textContent).replace(/[.\u2026\u3002\\s]/g, '')) return false;
      let boundary = node;
      for (let depth = 0; boundary && depth < 3; depth += 1, boundary = boundary.parentElement) {
        let previous = boundary.previousElementSibling;
        while (previous) {
          if (previous.querySelector('a[href*="item.htm"]')) return true;
          previous = previous.previousElementSibling;
        }
      }
      return false;
    };
    document.querySelectorAll('[' + markerAttr + ']').forEach((node) => node.removeAttribute(markerAttr));
    let roots = Array.from(document.querySelectorAll('.next-pagination.next-normal')).filter(visible);
    if (!roots.length) {
      const matches = new Set();
      const seeds = Array.from(document.querySelectorAll(controlSelector))
        .filter((control) => visible(control) && pageLabel(control));
      for (const seed of seeds) {
        let node = seed.parentElement;
        for (let depth = 0; node && depth < 5; depth += 1, node = node.parentElement) {
          if (node.querySelector('img,video,input,textarea,select')) break;
          if (semanticPager(node)) { matches.add(node); break; }
        }
      }
      roots = Array.from(matches).filter((node) => !Array.from(matches)
        .some((other) => other !== node && node.contains(other)));
    }
    const candidates = roots.map((node) => {
      const numeric = Array.from(node.querySelectorAll(controlSelector))
        .filter((control) => visible(control) && /^\\d+$/.test(clean(control.textContent))
          && (pageLabel(control) || control.matches('.next-pagination-list button')));
      const ratio = clean(node.textContent).match(/(\\d+)\\s*\\/\\s*(\\d+)/);
      const labels = numeric.map(pageLabel);
      const totals = Array.from(new Set(labels.filter(Boolean).map((label) => Number(label[2]))));
      return { node, numeric, ratio, total: totals.length === 1 ? totals[0] : null };
    });
    const picked = candidates.length === 1 ? candidates[0] : null;
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    const scrollHeight = Math.max(document.documentElement.scrollHeight || 0, document.body && document.body.scrollHeight || 0);
    if (!picked) {
      return {
        marker: '__DABI_TAOBAO_SEARCH_PAGINATION__',
        found: false,
        reason: candidates.length > 1 ? '\u641C\u7D22\u7ED3\u679C\u5206\u9875\u533A\u57DF\u4E0D\u552F\u4E00' : '\u6CA1\u6709\u8BC6\u522B\u5230\u641C\u7D22\u7ED3\u679C\u5206\u9875\u5668',
        currentPage: null,
        totalPages: null,
        targetPage,
        targetFound: false,
        targetEnabled: false,
        targetVisible: false,
        targetCount: 0,
        paginatorVisible: false,
        paginatorTop: 0,
        paginatorBottom: 0,
        viewportHeight,
        scrollY,
        scrollHeight
      };
    }
    const ratioCurrent = picked.ratio ? Number(picked.ratio[1]) : null;
    const ratioTotal = picked.ratio ? Number(picked.ratio[2]) : null;
    const lineageMatches = (node, predicate) => {
      let current = node;
      while (current && picked.node.contains(current)) {
        if (predicate(current)) return true;
        if (current === picked.node) break;
        current = current.parentElement;
      }
      return false;
    };
    const currentControl = picked.numeric.find((node) => lineageMatches(node, active));
    const navigationPages = Array.from(new Set(Array.from(picked.node.querySelectorAll(controlSelector))
      .filter(visible).map((control) => clean(control.getAttribute('aria-label'))
        .match(/^(?:\u4E0A\u4E00\u9875|\u4E0B\u4E00\u9875)[\uFF0C,]\\s*\u5F53\u524D\u7B2C\\s*(\\d+)\\s*\u9875$/))
      .filter(Boolean).map((match) => Number(match[1]))));
    const currentPage = currentControl ? Number(clean(currentControl.textContent))
      : navigationPages.length === 1 ? navigationPages[0] : ratioCurrent;
    const numericPages = picked.numeric.map((node) => Number(clean(node.textContent))).filter(Number.isFinite);
    const totalPages = picked.total || (Number.isFinite(ratioTotal) && ratioTotal > 0 ? ratioTotal : numericPages.length ? Math.max(...numericPages) : null);
    const targetControls = targetPage == null
      ? []
      : picked.numeric.filter((node) => Number(clean(node.textContent)) === targetPage);
    const targetControl = targetControls.length === 1 ? targetControls[0] : null;
    const markedNode = targetControl || (targetPage == null ? picked.node : null);
    if (markedNode && markerToken) markedNode.setAttribute(markerAttr, markerToken);
    const rect = picked.node.getBoundingClientRect();
    const targetRect = targetControl ? targetControl.getBoundingClientRect() : null;
    return {
      marker: '__DABI_TAOBAO_SEARCH_PAGINATION__',
      found: true,
      reason: '',
      currentPage: Number.isFinite(currentPage) && currentPage > 0 ? currentPage : null,
      totalPages: Number.isFinite(totalPages) && totalPages > 0 ? totalPages : null,
      targetPage,
      targetFound: Boolean(targetControl),
      targetEnabled: Boolean(
        targetControl
        && targetPage !== currentPage
        && !lineageMatches(targetControl, disabled)
        && !lineageMatches(targetControl, active)
      ),
      targetVisible: Boolean(targetRect && targetRect.top >= 8 && targetRect.bottom <= viewportHeight - 8),
      targetCount: targetControls.length,
      paginatorVisible: rect.top >= 8 && rect.bottom <= viewportHeight - 8,
      paginatorTop: rect.top,
      paginatorBottom: rect.bottom,
      viewportHeight,
      scrollY,
      scrollHeight
    };
  })()`;
}
async function readSearchPageSnapshot(runtime, signal) {
  throwIfCancelled(signal);
  const blocker = record4(await runtime.eval(SEARCH_BLOCKER_PROBE_JS, { timeoutMs: 8e3 }));
  throwIfCancelled(signal);
  const blockedReason = text4(blocker?.reason);
  if (blockedReason) {
    const error = new Error(blockedReason);
    if (["RISK_CAPTCHA", "AUTH_REQUIRED"].includes(text4(blocker?.errorCode))) error.errorCode = text4(blocker?.errorCode);
    throw error;
  }
  const snapshot = normalizeSearchPageSnapshot(await runtime.eval(TAOBAO_SEARCH_EXTRACT_JS, { timeoutMs: 15e3 }));
  throwIfCancelled(signal);
  if (!snapshot) throw new Error("\u6CA1\u6709\u8BFB\u53D6\u5230\u5F53\u524D\u6DD8\u5B9D\u641C\u7D22\u9875\u6570\u636E");
  return snapshot;
}
async function readPaginationPlan(runtime, targetPage, markerToken = "", signal) {
  throwIfCancelled(signal);
  const plan = paginationPlan(await runtime.eval(
    buildTaobaoSearchPaginationProbeJs(targetPage, markerToken),
    { timeoutMs: 1e4 }
  ));
  throwIfCancelled(signal);
  if (!plan) throw new Error("\u6CA1\u6709\u8BFB\u53D6\u5230\u6DD8\u5B9D\u641C\u7D22\u5206\u9875\u5668\u72B6\u6001");
  return plan;
}
function paginationPreparationFunction(targetPage, markerToken, requireVisible) {
  const probe = buildTaobaoSearchPaginationProbeJs(targetPage, markerToken);
  const target = positiveIntOrNull(targetPage);
  return `()=>{
    const plan=${probe};
    if(!plan||plan.found!==true)throw new Error(plan&&plan.reason||'\u6CA1\u6709\u8BC6\u522B\u5230\u6DD8\u5B9D\u641C\u7D22\u5E95\u90E8\u5206\u9875\u5668');
    ${target == null ? "" : `
    if(plan.targetCount!==1||plan.targetFound!==true)throw new Error('\u5E95\u90E8\u5206\u9875\u5668\u6CA1\u6709\u552F\u4E00\u7684\u7B2C ${target} \u9875\u6570\u5B57\u6309\u94AE');
    if(plan.targetEnabled!==true)throw new Error('\u5E95\u90E8\u5206\u9875\u5668\u7684\u7B2C ${target} \u9875\u6570\u5B57\u6309\u94AE\u5F53\u524D\u4E0D\u53EF\u70B9\u51FB');
    ${requireVisible ? `if(plan.targetVisible!==true)throw new Error('\u5E95\u90E8\u5206\u9875\u5668\u7684\u7B2C ${target} \u9875\u6570\u5B57\u6309\u94AE\u5F53\u524D\u4E0D\u53EF\u89C1');` : ""}
    `}
    return plan;
  }`;
}
function searchPageGuardSteps() {
  return [
    {
      id: "assertLoggedIn",
      description: "\u6821\u9A8C\u5F53\u524D\u6DD8\u5B9D\u641C\u7D22\u9875\u5DF2\u767B\u5F55",
      action: "assertPageState",
      timeout: 1e4,
      params: {
        failWhen: [
          { type: "url", includes: "login.taobao.com" },
          { type: "url", includes: "login.tmall.com" },
          { type: "exist", selector: "#fm-login-id" }
        ],
        errorCode: "AUTH_REQUIRED",
        errorMessage: "\u5F53\u524D\u6DD8\u5B9D\u9875\u9762\u672A\u767B\u5F55\uFF0C\u8BF7\u5148\u767B\u5F55\u540E\u91CD\u8BD5"
      }
    },
    {
      id: "assertNotBlocked",
      description: "\u6821\u9A8C\u5F53\u524D\u6DD8\u5B9D\u641C\u7D22\u9875\u662F\u5426\u9700\u8981\u5B89\u5168\u9A8C\u8BC1",
      action: "assertPageState",
      timeout: 1e4,
      params: {
        failWhen: [
          { type: "exist", selector: "#baxia-punish .captcha-tips" },
          { type: "exist", selector: "#baxia-punish .warnning-text" },
          { type: "exist", selector: "#nocaptcha" },
          { type: "exist", selector: "#nc_1_wrapper" },
          { type: "exist", selector: ".nc-container .nc_scale" },
          { type: "text", value: "\u8BF7\u62D6\u52A8\u4E0B\u65B9\u6ED1\u5757\u5B8C\u6210\u9A8C\u8BC1" },
          { type: "text", value: "\u901A\u8FC7\u9A8C\u8BC1\u4EE5\u786E\u4FDD\u6B63\u5E38\u8BBF\u95EE" },
          { type: "text", value: "\u8BBF\u95EE\u8FC7\u4E8E\u9891\u7E41" }
        ],
        errorCode: "RISK_CAPTCHA",
        errorMessage: "\u5F53\u524D\u6DD8\u5B9D\u641C\u7D22\u9875\u9700\u8981\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1\u6216\u8BBF\u95EE\u53D7\u9650\uFF0C\u8BF7\u5904\u7406\u540E\u91CD\u8BD5"
      }
    }
  ];
}
function searchPageBrowseSteps() {
  return [
    {
      id: "detectSearchPageBottom",
      description: "\u68C0\u67E5\u5F53\u524D\u6D4F\u89C8\u4F4D\u7F6E",
      action: "execute",
      params: {
        fn: `()=>{
          const root=document.scrollingElement||document.documentElement;
          const remaining=Math.max(0,(root.scrollHeight||0)-(root.scrollTop||window.scrollY||0)-(root.clientHeight||window.innerHeight||0));
          return (root.scrollTop||window.scrollY||0)>400&&remaining<120;
        }`,
        saveAs: "searchPageAtBottom"
      }
    },
    {
      id: "backAwayFromSearchBottom",
      description: "\u56DE\u770B\u5F53\u524D\u9875\u5546\u54C1",
      action: "scroll",
      when: "execute_searchPageAtBottom",
      value: -900,
      postWait: [350, 650]
    },
    {
      id: "browseSearchProducts1",
      description: "\u6D4F\u89C8\u5F53\u524D\u9875\u5546\u54C1",
      action: "scroll",
      value: 960,
      postWait: [250, 450]
    },
    {
      id: "browseSearchProducts2",
      description: "\u6D4F\u89C8\u5F53\u524D\u9875\u5269\u4F59\u5546\u54C1",
      action: "scroll",
      value: 1080,
      postWait: [250, 450]
    }
  ];
}
function buildTaobaoSearchPageAutomationScript(targetPage, markerToken) {
  const page = positiveIntOrNull(targetPage);
  if (page == null) throw new Error("\u6DD8\u5B9D\u641C\u7D22\u76EE\u6807\u9875\u7801\u65E0\u6548");
  const selector = `[${SEARCH_PAGINATION_MARKER}="${markerToken}"]`;
  return {
    id: `__inline:taobao-search-page-${page}`,
    platform: "taobao",
    name: `\u6DD8\u7CFB \xB7 \u641C\u7D22\u7B2C ${page} \u9875\u6A21\u62DF\u6D4F\u89C8\uFF08\u5185\u8054\uFF09`,
    steps: [
      ...searchPageGuardSteps(),
      ...searchPageBrowseSteps(),
      {
        id: "markSearchTargetPage",
        description: `\u5B9A\u4F4D\u5E95\u90E8\u5206\u9875\u5668\u7B2C ${page} \u9875`,
        action: "execute",
        params: {
          fn: paginationPreparationFunction(page, markerToken, false),
          saveAs: "searchPaginationPlan"
        }
      },
      {
        id: "scrollToSearchTargetPage",
        description: `\u6EDA\u52A8\u5230\u7B2C ${page} \u9875\u6570\u5B57\u6309\u94AE`,
        action: "scroll",
        timeout: 35e3,
        target: { selector },
        postWait: [300, 600]
      },
      {
        id: "verifySearchTargetPage",
        description: `\u786E\u8BA4\u7B2C ${page} \u9875\u6570\u5B57\u6309\u94AE\u53EF\u70B9\u51FB`,
        action: "execute",
        params: {
          fn: paginationPreparationFunction(page, markerToken, true),
          saveAs: "searchPaginationPlan"
        }
      },
      {
        id: "captureSearchPageApi",
        description: `\u6B63\u5728\u8BFB\u53D6\u7B2C ${page} \u9875\u5546\u54C1`,
        action: "sessionCapture",
        timeout: 3e3,
        params: {
          sessionList: [{
            sessionKey: SEARCH_SESSION_KEY,
            urlIncludes: ["mtop.relationrecommend.wirelessrecommend.recommend"],
            valueKey: [
              { name: "raw", path: "data.itemsArray[]" },
              { name: "page", path: "data.mainInfo.page" },
              { name: "currentPage", path: "data.mainInfo.currentPage" },
              { name: "totalPage", path: "data.mainInfo.totalPage" },
              { name: "totalPages", path: "data.mainInfo.totalPages" },
              { name: "pageInfoPage", path: "data.pageInfo.page" },
              { name: "pageInfoTotal", path: "data.pageInfo.totalPage" }
            ]
          }]
        }
      },
      {
        id: "clickSearchTargetPage",
        description: `\u70B9\u51FB\u5E95\u90E8\u5206\u9875\u5668\u7B2C ${page} \u9875`,
        action: "click",
        timeout: 15e3,
        target: { selector },
        postWait: [900, 1500]
      },
      {
        id: "waitForSearchPageResponse",
        description: `\u7B49\u5F85\u7B2C ${page} \u9875\u5546\u54C1\u52A0\u8F7D\u5B8C\u6210`,
        action: "wait",
        duration: [700, 1300]
      }
    ]
  };
}
function buildTaobaoSearchJumpAutomationScript(page, marker) {
  const script = buildTaobaoSearchPageAutomationScript(page, marker);
  const selector = `[${SEARCH_PAGINATION_MARKER}="${marker}"]`;
  const prepare2 = `()=>{
    const plan=${buildTaobaoSearchPaginationProbeJs(void 0, marker)};
    if(!plan.found||!plan.totalPages||${page}>plan.totalPages)throw new Error('\u8BF7\u6C42\u9875\u7801\u8D85\u51FA\u5206\u9875\u5668\u8303\u56F4');
    const root=document.querySelector(${JSON.stringify(selector)});
    const inputs=root?.querySelectorAll('.next-pagination-jump-input input');
    const buttons=root?.querySelectorAll('button.next-pagination-jump-go');
    if(inputs?.length!==1||buttons?.length!==1||inputs[0].disabled||buttons[0].disabled)throw new Error('\u5206\u9875\u8DF3\u8F6C\u63A7\u4EF6\u4E0D\u53EF\u7528');
    return plan;
  }`;
  for (const step of script.steps) {
    if (step.id === "markSearchTargetPage" || step.id === "verifySearchTargetPage") step.params = { fn: prepare2 };
    if (step.id === "clickSearchTargetPage") step.target = { selector: `${selector} button.next-pagination-jump-go` };
  }
  const captureIndex = script.steps.findIndex((step) => step.id === "captureSearchPageApi");
  script.steps.splice(captureIndex, 0, {
    id: "selectSearchJumpInput",
    action: "execute",
    description: "\u9009\u4E2D\u8DF3\u9875\u8F93\u5165\u6846\u539F\u5185\u5BB9",
    params: { fn: `()=>{
      const input=document.querySelector(${JSON.stringify(`${selector} .next-pagination-jump-input input`)});
      if(!input||input.disabled)throw new Error('\u5206\u9875\u8DF3\u8F6C\u8F93\u5165\u6846\u4E0D\u53EF\u7528');
      input.focus();input.select();
      if(document.activeElement!==input)throw new Error('\u5206\u9875\u8DF3\u8F6C\u8F93\u5165\u6846\u672A\u83B7\u5F97\u7126\u70B9');
    }` }
  }, {
    id: "typeSearchTargetPage",
    action: "type",
    description: `\u8F93\u5165\u76EE\u6807\u9875\u7801 ${page}`,
    target: { selector: `${selector} .next-pagination-jump-input input` },
    value: String(page),
    noClick: true
  });
  return script;
}
function buildTaobaoSearchRevealPaginationScript(markerToken) {
  const selector = `[${SEARCH_PAGINATION_MARKER}="${markerToken}"]`;
  return {
    id: "__inline:taobao-search-reveal-pagination",
    platform: "taobao",
    name: "\u6DD8\u7CFB \xB7 \u641C\u7D22\u5206\u9875\u5668\u663E\u793A\u51C6\u5907\uFF08\u5185\u8054\uFF09",
    steps: [
      ...searchPageGuardSteps(),
      ...searchPageBrowseSteps(),
      {
        id: "markSearchPaginator",
        description: "\u5B9A\u4F4D\u9875\u9762\u5E95\u90E8\u5206\u9875\u5668",
        action: "execute",
        params: {
          fn: paginationPreparationFunction(void 0, markerToken, false),
          saveAs: "searchPaginationPlan"
        }
      },
      {
        id: "scrollToSearchPaginator",
        description: "\u6D4F\u89C8\u5230\u9875\u9762\u5E95\u90E8\u5206\u9875\u5668",
        action: "scroll",
        timeout: 35e3,
        target: { selector }
      }
    ]
  };
}
async function waitForTargetPage(runtime, options, targetPage, beforeSignature, signal) {
  let elapsedMs = 0;
  let stableReads = 0;
  let lastSignature = "";
  let lastReadError = "";
  while (elapsedMs < SEARCH_PAGE_STABLE_TIMEOUT_MS) {
    await waitForBrowseRuntime(runtime, 400, signal);
    elapsedMs += 400;
    let snapshot;
    try {
      snapshot = await readSearchPageSnapshot(runtime, signal);
    } catch (error) {
      const message = error instanceof Error ? error.message : text4(error);
      if (error?.errorCode === "ACTION_CANCELLED") throw error;
      if (/未登录|安全验证|访问限制|访问受限/.test(message)) throw error;
      lastReadError = message;
      continue;
    }
    assertSearchScope(snapshot, options);
    if (snapshot.currentPage !== targetPage || snapshot.visibleItems.length === 0) continue;
    const signature = pageItemSignature(snapshot);
    if (!signature) continue;
    stableReads = signature === lastSignature ? stableReads + 1 : 0;
    lastSignature = signature;
    if (stableReads >= 2 && signature !== beforeSignature) return snapshot;
  }
  const detail = lastReadError ? `\uFF1A${lastReadError}` : "";
  throw new Error(`\u70B9\u51FB\u7B2C ${targetPage} \u9875\u540E\uFF0C\u9875\u9762\u5546\u54C1\u5217\u8868\u6CA1\u6709\u7A33\u5B9A\u52A0\u8F7D${detail}`);
}
function capturedSearchPageData(automation) {
  const captured = automation.sessions[SEARCH_SESSION_KEY] ?? [];
  const rawItems = extractTaobaoSearchRawItems(captured.map((row) => row.raw));
  const pages = Array.from(new Set(captured.map((row) => positiveIntOrNull(row.page ?? row.currentPage ?? row.pageInfoPage)).filter((page) => page != null)));
  const totals = captured.map((row) => positiveIntOrNull(row.totalPage ?? row.totalPages ?? row.pageInfoTotal)).filter((page) => page != null);
  return {
    rawItems,
    pages,
    page: pages.length === 1 ? pages[0] : null,
    totalPages: totals.length ? Math.min(...totals) : null
  };
}
function emptyBrowseResult(options) {
  return {
    rows: [],
    items: [],
    fetchedPages: [],
    failedPages: [],
    pageDiagnostics: [],
    pageErrors: [],
    rawItemCount: 0,
    clickedPages: [],
    skippedPages: [],
    totalPages: null,
    effectiveMaxPage: options.maxPages
  };
}
async function browseTaobaoSearchSnapshotPages(options, runtime = defaultRuntime, signal, onPage, onPageStart) {
  const result = emptyBrowseResult(options);
  const cachedPages = new Set(options.cachedPages);
  const missingPages = (options.pages ?? Array.from({ length: options.maxPages }, (_value, index) => index + 1)).filter((page) => !cachedPages.has(page));
  if (!missingPages.length) return result;
  let activeTarget = null;
  try {
    throwIfCancelled(signal);
    let snapshot = await readSearchPageSnapshot(runtime, signal);
    assertSearchScope(snapshot, options);
    let plan = await readPaginationPlan(runtime, void 0, "", signal);
    if (!plan.found) {
      const markerToken = `reveal-${Date.now()}-${boundedRandomInt(runtime, 1e3, 9999)}`;
      await runtime.runScript(
        buildTaobaoSearchRevealPaginationScript(markerToken),
        { timeoutMs: SEARCH_AUTOMATION_TIMEOUT_MS, signal }
      );
      plan = await readPaginationPlan(runtime, void 0, "", signal);
    }
    if (!plan.found) throw new Error(plan.reason || "\u6CA1\u6709\u8BC6\u522B\u5230\u6DD8\u5B9D\u641C\u7D22\u5E95\u90E8\u5206\u9875\u5668");
    result.totalPages = plan.totalPages;
    result.effectiveMaxPage = plan.totalPages == null ? options.maxPages : Math.min(options.maxPages, plan.totalPages);
    const targetPages = missingPages.filter((page) => {
      if (plan.totalPages != null && page > plan.totalPages) {
        result.skippedPages.push(page);
        return false;
      }
      return true;
    });
    for (const targetPage of targetPages) {
      activeTarget = targetPage;
      if (result.totalPages != null && targetPage > result.totalPages) {
        result.skippedPages.push(targetPage);
        continue;
      }
      plan = await readPaginationPlan(runtime, void 0, "", signal);
      if (!plan.found) throw new Error(plan.reason || "\u6CA1\u6709\u8BC6\u522B\u5230\u6DD8\u5B9D\u641C\u7D22\u5E95\u90E8\u5206\u9875\u5668");
      if (plan.totalPages != null && targetPage > plan.totalPages) {
        result.skippedPages.push(targetPage);
        continue;
      }
      await onPageStart?.(targetPage, Math.min(options.maxPages, plan.totalPages ?? options.maxPages));
      throwIfCancelled(signal);
      const markerToken = `p${targetPage}-${Date.now()}-${boundedRandomInt(runtime, 1e3, 9999)}`;
      const beforeSignature = pageItemSignature(snapshot);
      const automation = await runtime.runScript(
        options.pages && !(await readPaginationPlan(runtime, targetPage, "", signal)).targetFound ? buildTaobaoSearchJumpAutomationScript(targetPage, markerToken) : buildTaobaoSearchPageAutomationScript(targetPage, markerToken),
        { timeoutMs: SEARCH_AUTOMATION_TIMEOUT_MS, signal }
      );
      result.clickedPages.push(targetPage);
      snapshot = await waitForTargetPage(runtime, options, targetPage, beforeSignature, signal);
      const responseInfo = capturedSearchPageData(automation);
      const unexpectedPages = responseInfo.pages.filter((page) => page !== targetPage);
      if (unexpectedPages.length) {
        throw new Error(`\u7B2C ${targetPage} \u9875\u5546\u54C1\u52A0\u8F7D\u5F02\u5E38\uFF0C\u8BF7\u91CD\u8BD5`);
      }
      if (responseInfo.totalPages != null) {
        result.totalPages = result.totalPages == null ? responseInfo.totalPages : Math.min(result.totalPages, responseInfo.totalPages);
        result.effectiveMaxPage = Math.min(options.maxPages, result.totalPages);
      }
      const rawItems = responseInfo.rawItems;
      const wrappedItems = rawItems.map((raw) => ({ page: targetPage, raw }));
      const rows = normalizeTaobaoSearchRows(wrappedItems, options.keyword);
      if (!rows.length) throw new Error(`\u7B2C ${targetPage} \u9875\u6CA1\u6709\u52A0\u8F7D\u51FA\u5546\u54C1\u6570\u636E\uFF0C\u8BF7\u91CD\u8BD5`);
      result.rows.push(...rows);
      result.items.push(...taobaoSearchRowsToItems(rows));
      result.rawItemCount += rawItems.length;
      result.fetchedPages.push(targetPage);
      result.pageDiagnostics.push({
        page: targetPage,
        method: "host-automation",
        count: rows.length,
        responsePage: responseInfo.page,
        totalPages: responseInfo.totalPages
      });
      await onPage?.(result);
    }
    throwIfCancelled(signal);
    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : text4(error);
    const errorCode = typeof error?.errorCode === "string" ? String(error.errorCode) : void 0;
    if (activeTarget != null && !result.failedPages.includes(activeTarget)) result.failedPages.push(activeTarget);
    result.pageErrors.push({
      method: "host-automation",
      page: activeTarget,
      message: message || "\u6DD8\u5B9D\u641C\u7D22\u9875\u9762\u8865\u9875\u5931\u8D25"
    });
    result.errorCode = errorCode;
    result.error = message || "\u6DD8\u5B9D\u641C\u7D22\u9875\u9762\u8865\u9875\u5931\u8D25";
    return result;
  }
}

// packages/tx/taobao/search/normalize.ts
function narrowTaobaoSearch(raw) {
  if (!raw || typeof raw !== "object") return null;
  const r = raw;
  const keyword = typeof r.keyword === "string" ? r.keyword.trim() : "";
  if (!keyword) return null;
  const finiteNum = (v) => typeof v === "number" && Number.isFinite(v) ? v : null;
  const str2 = (v) => typeof v === "string" && v ? v : void 0;
  const numOrNull = (v) => {
    const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN;
    return Number.isFinite(n) ? n : null;
  };
  const positiveIntOrNull5 = (v) => {
    const n = numOrNull(v);
    return n != null && n > 0 ? Math.floor(n) : null;
  };
  const visibleItems = Array.isArray(r.visibleItems) ? r.visibleItems.map((item) => {
    if (!item || typeof item !== "object") return null;
    const o = item;
    const itemId = typeof o.itemId === "string" ? o.itemId.trim() : "";
    if (!itemId) return null;
    const sellerType = o.sellerType === "\u5929\u732B" || o.sellerType === "\u6DD8\u5B9D" ? o.sellerType : void 0;
    const occupyType = o.occupyType === "\u5E7F\u544A\u4F4D" || o.occupyType === "\u81EA\u7136\u4F4D" ? o.occupyType : void 0;
    const sourcePage = numOrNull(o.sourcePage);
    return {
      itemId,
      title: typeof o.title === "string" ? o.title : "",
      sourcePage: sourcePage != null && sourcePage > 0 ? Math.floor(sourcePage) : void 0,
      mainImage: str2(o.mainImage),
      price: finiteNum(o.price),
      sales: typeof o.sales === "number" && Number.isFinite(o.sales) ? o.sales : typeof o.sales === "string" ? o.sales : null,
      shopName: str2(o.shopName),
      sellerType,
      address: str2(o.address),
      occupyType
    };
  }).filter((item) => item !== null) : void 0;
  const normalizedVisibleItems = visibleItems?.length ? visibleItems : void 0;
  const priceRanges = Array.isArray(r.priceRanges) ? r.priceRanges.map((item) => {
    if (!item || typeof item !== "object") return null;
    const o = item;
    const label = typeof o.label === "string" ? o.label.trim() : "";
    if (!label) return null;
    return {
      label,
      startPrice: numOrNull(o.startPrice),
      endPrice: numOrNull(o.endPrice),
      count: numOrNull(o.count),
      countText: str2(o.countText),
      percent: str2(o.percent),
      filterTag: str2(o.filterTag)
    };
  }).filter((item) => item !== null) : void 0;
  return {
    keyword,
    currentPage: finiteNum(r.currentPage),
    totalPages: positiveIntOrNull5(r.totalPages),
    tab: str2(r.tab),
    sort: str2(r.sort),
    loc: str2(r.loc),
    priceMin: finiteNum(r.priceMin),
    priceMax: finiteNum(r.priceMax),
    filterTag: str2(r.filterTag),
    priceRanges,
    pageSize: finiteNum(r.pageSize),
    visibleCount: finiteNum(r.visibleCount) ?? normalizedVisibleItems?.length ?? null,
    visibleItems: normalizedVisibleItems
  };
}

// packages/tx/taobao/search/automation-filters.ts
var import_plugins23 = require("@dabi/plugins");

// packages/tx/taobao/search/match.ts
function matchTaobaoSearch(context) {
  return isTaobaoSearchUrl(context.url);
}

// packages/tx/taobao/search/automation-filters.ts
function fail2(message, errorCode = "SEARCH_FILTER_UNAVAILABLE") {
  throw Object.assign(new Error(message), { errorCode });
}
function searchAutomationScope(url) {
  if (!isTaobaoSearchUrl(url)) fail2("\u5F53\u524D\u9875\u4E0D\u662F\u6DD8\u5B9D\u5546\u54C1\u641C\u7D22\u9875", "RESOURCE_UNAVAILABLE");
  const params = new URL(url).searchParams;
  const keyword = params.get("q")?.trim() ?? "";
  const sort = params.get("sort") || "_coefp";
  const price = (key) => {
    const value = params.get(key);
    if (value == null || value === "") return null;
    const number = Number(value);
    if (!Number.isFinite(number) || number < 0) fail2("\u4EF7\u683C\u5FC5\u987B\u662F\u975E\u8D1F\u6570", "BAD_PAYLOAD");
    return number;
  };
  const priceMin = price("start_price"), priceMax = price("end_price");
  if (params.get("loc") && (sort === "bid" || sort === "_bid")) {
    fail2("\u5F53\u524D\u6DD8\u5B9D\u9875\u9762\u7684\u4EF7\u683C\u6392\u5E8F\u4E0E\u53D1\u8D27\u5730\u7EC4\u5408\u4E0D\u80FD\u53EF\u9760\u751F\u6548\uFF0C\u6682\u4E0D\u652F\u6301\u6309\u8FD9\u4E2A\u7EC4\u5408\u53D6\u6570\uFF1B\u8BF7\u4FDD\u7559\u5176\u4E2D\u4E00\u4E2A\u6761\u4EF6", "SEARCH_FILTER_UNAVAILABLE");
  }
  if (!keyword) fail2("\u7F3A\u5C11\u641C\u7D22\u5173\u952E\u8BCD", "BAD_PAYLOAD");
  if (!["_coefp", "_sale", "_ratesum", "_bid", "bid"].includes(sort)) fail2("\u4E0D\u652F\u6301\u8FD9\u9879\u641C\u7D22\u6392\u5E8F", "BAD_PAYLOAD");
  if (priceMin != null && priceMax != null && priceMin > priceMax) fail2("\u6700\u4F4E\u4EF7\u4E0D\u80FD\u9AD8\u4E8E\u6700\u9AD8\u4EF7", "BAD_PAYLOAD");
  return { keyword, tab: params.get("tab") || "all", sort, loc: params.get("loc") || "", priceMin, priceMax, filterTag: params.get("filterTag") || "" };
}
var SEARCH_AUTOMATION_SNAPSHOT_JS = `(() => {
  const state = ${TAOBAO_SEARCH_PRICE_RANGES_EXTRACT_JS};
  const data = ${TAOBAO_SEARCH_EXTRACT_JS};
  if (!state || !data || state.currentPage !== data.currentPage || state.keyword !== data.keyword) return null;
  const ids = new Set(state.visibleItems.map(item => item.itemId).filter(Boolean));
  if (!data.visibleItems.length || data.visibleItems.some(item => !ids.has(item.itemId))) return null;
  return { ...data, ...state, pageSize: data.pageSize, visibleItems: data.visibleItems };
})()`;
function controlSteps(id, selector, label, action = "click") {
  const marker = `data-dabi-search-filter-${id}`;
  const description = label || (id === "location" ? "\u53D1\u8D27\u5730" : "\u6392\u5E8F");
  return [
    { id: `mark-${id}`, action: "execute", params: { fn: `() => {
      document.querySelectorAll('[${marker}]').forEach(e => e.removeAttribute('${marker}'));
      const elements = Array.from(document.querySelectorAll(${JSON.stringify(selector)})).filter(e => e.getClientRects().length && (${JSON.stringify(label)} === null || e.textContent.trim() === ${JSON.stringify(label)}));
      if (elements.length !== 1) throw new Error('\u5F53\u524D\u9875\u9762\u6CA1\u6709\u53EF\u7528\u7684${description}\u7B5B\u9009\u63A7\u4EF6');
      elements[0].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
      elements[0].setAttribute('${marker}', 'true'); return true;
    }` } },
    { id, action, target: { selector: `[${marker}="true"]` }, postWait: [500, 800] }
  ];
}
function searchSortSteps(sort) {
  if (sort === "bid" || sort === "_bid") return [
    ...controlSteps("price-sort", '#sortBarWrap_left [role="tab"]', "\u4EF7\u683C", "hover"),
    ...controlSteps("price-order", '[data-spm="sortbar_price"] [class^="priceTag--"]', sort === "bid" ? "\u4ECE\u4F4E\u5230\u9AD8" : "\u4ECE\u9AD8\u5230\u4F4E")
  ];
  return controlSteps("sort", `#sortBarWrap_left [role="tab"][data-spm="${sort}"]`, null);
}
function searchPriceSteps(min, max) {
  const steps = controlSteps("price-range", '#sortBarWrap_left [role="tab"]', "\u533A\u95F4", "hover");
  for (const [key, label, value] of [["min", "\u6700\u4F4E\u4EF7", min], ["max", "\u6700\u9AD8\u4EF7", max]]) {
    if (value == null) continue;
    const selector = `.next-overlay-wrapper.opened input[placeholder="\xA5 ${label}"]`;
    steps.push({ id: `select-price-${key}`, action: "execute", params: { fn: `() => {
      const input = document.querySelector(${JSON.stringify(selector)});
      if (!input) throw new Error('\u6CA1\u6709\u627E\u5230${label}\u8F93\u5165\u6846'); input.focus(); input.select(); return true;
    }` } }, { id: `type-price-${key}`, action: "type", target: { selector }, value: String(value), noClick: true });
  }
  return [...steps, ...controlSteps("confirm-price", '.next-overlay-wrapper.opened [class^="confirmButton--"]', "\u786E\u5B9A")];
}
function searchLocationSteps(loc) {
  return [
    ...controlSteps("location", 'button[data-spm="deliverGoodLoc"]', null, "hover"),
    ...controlSteps("location-option", '[data-spm="sortbar_deliverloc"] [data-spm-click]', loc)
  ];
}
async function applySearchAutomationFilters(url, signal) {
  const expected = searchAutomationScope(url);
  const assertActive2 = () => {
    if (signal?.aborted) fail2("\u5DF2\u53D6\u6D88\u641C\u7D22\u53D6\u6570", "ACTION_CANCELLED");
  };
  const wait = async (matches) => {
    for (let attempt = 0; attempt < 30; attempt++) {
      assertActive2();
      const blocker = await (0, import_plugins23.evalPage)(SEARCH_BLOCKER_PROBE_JS);
      if (blocker?.reason) fail2(blocker.reason, blocker.errorCode || "AUTH_REQUIRED");
      const data2 = await (0, import_plugins23.evalPage)(SEARCH_AUTOMATION_SNAPSHOT_JS);
      assertActive2();
      if (data2 && data2.keyword !== expected.keyword) fail2("\u641C\u7D22\u5173\u952E\u8BCD\u5DF2\u53D8\u5316\uFF0C\u4EFB\u52A1\u5DF2\u505C\u6B62", "ACTION_TARGET_MISMATCH");
      if (data2 && matches(data2)) return data2;
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    fail2("\u641C\u7D22\u7B5B\u9009\u6216\u5546\u54C1\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5", "SEARCH_NOT_READY");
  };
  const run = async (steps) => {
    assertActive2();
    const submitIndex = steps.length - 1 - [...steps].reverse().findIndex((step) => step.action === "click");
    steps.splice(submitIndex, 0, { id: "capture-filter-results", action: "sessionCapture", params: {
      sessionList: [{ sessionKey: "searchFilterResults", urlIncludes: ["mtop.relationrecommend.wirelessrecommend.recommend"], valueKey: [{ name: "raw", path: "data.itemsArray[]" }] }]
    } });
    steps.push({ id: "wait-filter-results", action: "wait", duration: [1500, 2500] });
    const result = await (0, import_plugins23.runAutomationScript)({ id: "__inline:taobao-search-filters", platform: "taobao", name: "\u5E94\u7528\u6DD8\u5B9D\u641C\u7D22\u6761\u4EF6", steps }, {}, { timeoutMs: 3e4, signal });
    assertActive2();
    const ids = new Set((result.sessions.searchFilterResults ?? []).map((row) => {
      const raw = row.raw;
      return String(raw?.item_id ?? raw?.nid ?? "");
    }).filter(Boolean));
    if (!ids.size) {
      const blocker = await (0, import_plugins23.evalPage)(SEARCH_BLOCKER_PROBE_JS);
      if (blocker?.reason) fail2(blocker.reason, blocker.errorCode || "AUTH_REQUIRED");
      fail2("\u672A\u8BFB\u53D6\u5230\u672C\u6B21\u7B5B\u9009\u7684\u5546\u54C1\u54CD\u5E94\uFF0C\u672A\u4FDD\u5B58\u6570\u636E\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5", "SEARCH_RESPONSE_MISSING");
    }
    return ids;
  };
  let data = await wait(() => true);
  if ((data.tab || "all") !== expected.tab || (data.filterTag || "") !== expected.filterTag) fail2("\u5F53\u524D\u641C\u7D22\u9875\u672A\u5E94\u7528\u6307\u5B9A\u9875\u7B7E\u6216\u7B5B\u9009\u6761\u4EF6");
  if (data.sort !== expected.sort) {
    if (expected.sort === "_ratesum" && !await (0, import_plugins23.evalPage)(`!!document.querySelector('#sortBarWrap_left [role="tab"][data-spm="_ratesum"]')`)) fail2("\u5F53\u524D\u6DD8\u5B9D\u9875\u9762\u672A\u63D0\u4F9B\u4FE1\u7528\u6392\u5E8F\uFF0C\u65E0\u6CD5\u6309\u4FE1\u7528\u6392\u5E8F\u53D6\u6570");
    const ids = await run(searchSortSteps(expected.sort));
    data = await wait((value) => value.sort === expected.sort && value.visibleItems.every((item) => ids.has(item.itemId)));
  }
  if ((data.priceMin ?? null) !== expected.priceMin || (data.priceMax ?? null) !== expected.priceMax) {
    if (expected.priceMin == null && data.priceMin != null || expected.priceMax == null && data.priceMax != null) fail2("\u5F53\u524D\u9875\u9762\u5B58\u5728\u989D\u5916\u4EF7\u683C\u7B5B\u9009\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u641C\u7D22\u540E\u91CD\u8BD5");
    const ids = await run(searchPriceSteps(expected.priceMin ?? null, expected.priceMax ?? null));
    data = await wait((value) => value.priceMin === expected.priceMin && value.priceMax === expected.priceMax && value.visibleItems.every((item) => ids.has(item.itemId)));
  }
  if ((data.loc || "") !== expected.loc) {
    if (!expected.loc) fail2("\u5F53\u524D\u9875\u9762\u5B58\u5728\u989D\u5916\u53D1\u8D27\u5730\u7B5B\u9009\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u641C\u7D22\u540E\u91CD\u8BD5");
    const ids = await run(searchLocationSteps(expected.loc));
    data = await wait((value) => value.loc === expected.loc && value.visibleItems.every((item) => ids.has(item.itemId)));
  }
  if (taobaoSearchScopeKey(data) !== taobaoSearchScopeKey(expected)) fail2("\u641C\u7D22\u6761\u4EF6\u5DF2\u7ECF\u53D8\u5316\uFF0C\u672A\u4FDD\u5B58\u4E0D\u7B26\u5408\u6761\u4EF6\u7684\u6570\u636E", "ACTION_TARGET_MISMATCH");
  return data;
}

// packages/tx/taobao/search/passive-observation.ts
var import_node_buffer = require("node:buffer");

// packages/tx/taobao/search/association.ts
var import_plugins24 = require("@dabi/plugins");

// packages/tx/taobao/data-require/keyword-association.ts
function createTaobaoAssociationRuntime() {
  const query = async ({ word }) => {
    if (!word?.trim() || word !== word.trim()) throw Error("INVALID_WORD");
    if (location.hostname !== "s.taobao.com") throw Error("WRONG_PAGE");
    const request = window.lib?.mtop?.request;
    if (typeof request !== "function") throw Error("NOT_READY");
    let timer;
    try {
      const result = await Promise.race([
        request.call(window.lib.mtop, { api: "mtop.relationrecommend.wirelessrecommend.recommend", v: "2.0", type: "POST", timeout: 15e3, data: { appId: "44720", params: JSON.stringify({ q: word }) } }),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(Error("QUERY_TIMEOUT")), 2e4);
        })
      ]);
      if (!Array.isArray(result?.ret) || !result.ret.some((v) => typeof v === "string" && v.startsWith("SUCCESS::"))) throw result;
      if (!Array.isArray(result.data?.suggestWords)) throw Error("INVALID_RESULT");
      const words = result.data.suggestWords.map((item) => {
        if (typeof item?.searchText !== "string" || !item.searchText.trim()) throw Error("INVALID_RESULT");
        return item.searchText.trim();
      });
      return { word, words };
    } catch (error) {
      const code = Array.isArray(error?.ret) ? error.ret.join(" ") : "";
      if (/SESSION|TOKEN|LOGIN|AUTH/i.test(code)) throw Error("AUTH_REQUIRED");
      if (/RGV|CAPTCHA|VALIDATE|TRAFFIC|FLOW_LIMIT|USER_VALIDATE/i.test(code)) throw Error("RISK_CAPTCHA");
      throw error instanceof Error ? error : Error("QUERY_FAILED");
    } finally {
      if (timer) clearTimeout(timer);
    }
  };
  return { query };
}
var taobaoAssociationExpression = (word) => `(${createTaobaoAssociationRuntime.toString()})().query(${JSON.stringify({ word })})`;

// packages/tx/taobao/search/association.ts
var ASSOCIATION_ACTION = "taobao.search.exportAssociation";
var INPUT_REQUIRED = "\u8BF7\u5148\u5728\u641C\u7D22\u6846\u8F93\u5165\u5173\u952E\u8BCD";
function readAssociationInput(committedWord = "") {
  const input = document.querySelector('input#q[name="q"]');
  if (!input || !input.getClientRects().length) return null;
  for (let e = input; e; e = e.parentElement) {
    const style = getComputedStyle(e);
    if (e.hasAttribute("hidden") || e.getAttribute("aria-hidden") === "true" || style.display === "none" || style.visibility === "hidden" || style.visibility === "collapse" || style.opacity === "0") return null;
  }
  const now = /* @__PURE__ */ new Date(), pad = (v) => String(v).padStart(2, "0");
  return { word: input.value.trim() || committedWord.trim(), day: `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`, documentId: performance.timeOrigin, url: location.href };
}
var associationProbeForKeyword = (expression) => `(${readAssociationInput.toString()})(${expression})`;
var ASSOCIATION_PROBE = associationProbeForKeyword(`(${TAOBAO_SEARCH_PRICE_RANGES_EXTRACT_JS})?.keyword || ''`);
var associationIdentity = (targetKey, s) => ({ targetKey, resourceKind: "taobao-search.association.csv", sourceIdentity: JSON.stringify({ word: s.word, day: s.day }), cacheDateBucket: false });
function associationResource(s, targetKey) {
  const saved = associationIdentity(targetKey, s);
  return {
    id: `taobao-search:association:${stableHash(saved.sourceIdentity)}`,
    title: "\u8054\u60F3\u8BCD\u6570\u636E",
    type: "data-table",
    previewable: true,
    actions: [{ id: "export-association", type: "download", label: "\u5BFC\u51FA", capability: ASSOCIATION_ACTION, defaultState: "ready", tooltip: s.word ? "\u67E5\u8BE2\u5E76\u5BFC\u51FA\u641C\u7D22\u6846\u4E2D\u5173\u952E\u8BCD\u7684\u8054\u60F3\u8BCD" : INPUT_REQUIRED, payload: { snapshot: s, targetKey }, metadata: {
      ...s.word ? { initialProgress: 8, cacheResourceKind: saved.resourceKind, cacheSourceIdentity: saved.sourceIdentity, cacheDateBucket: false } : {},
      runningMessage: s.word ? "\u6B63\u5728\u6574\u7406\u8054\u60F3\u8BCD\u6570\u636E" : INPUT_REQUIRED,
      runningLabel: "\u5BFC\u51FA\u4E2D",
      doneLabel: "\u9884\u89C8",
      doneTooltip: "\u8054\u60F3\u8BCD\u6570\u636E\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8",
      errorLabel: "\u91CD\u8BD5",
      referenceOutputFromCache: true
    } }],
    metadata: { cardActionId: "export-association", doneAction: "preview" }
  };
}
var runAssociation = async (c) => {
  const runId = `taobao-association-${Date.now()}`;
  try {
    const { snapshot: expected, targetKey } = c.payload;
    if (c.capability !== ASSOCIATION_ACTION || !targetKey?.startsWith("taobao:search:")) throw Error("CHANGED");
    const blocker = await (0, import_plugins24.evalPage)(TAOBAO_PAGE_ACCESS_PROBE_JS);
    if (blocker) return { status: "error", runId, errorCode: "TAOBAO_ASSOCIATION_BLOCKED", message: blocker.message };
    const current = await (0, import_plugins24.evalPage)(ASSOCIATION_PROBE);
    if (!current || !isTaobaoSearchUrl(current.url)) throw Error("CHANGED");
    if (!current.word) throw Error("WORD_REQUIRED");
    if (current.documentId !== expected?.documentId || current.url !== expected.url) throw Error("CHANGED");
    const savedIdentity = associationIdentity(targetKey, current), cache = import_plugins24.resourceCache.get(savedIdentity);
    let files = cache.phase === "ready" && cache.fileId && cache.outputPath && cache.metadata?.complete === true ? [{ fileId: cache.fileId, path: cache.outputPath }] : [];
    let count = files.length && typeof cache.metadata?.records === "number" ? cache.metadata.records : void 0;
    const check = async () => {
      const final = await (0, import_plugins24.evalPage)(ASSOCIATION_PROBE);
      if (JSON.stringify(final) !== JSON.stringify(current)) throw Error("CHANGED");
    };
    if (!files.length) {
      (0, import_plugins24.updateActionStatus)({ phase: "running", progress: 8, message: "\u6B63\u5728\u6574\u7406\u8054\u60F3\u8BCD\u6570\u636E" });
      const result = await (0, import_plugins24.evalPage)(taobaoAssociationExpression(current.word), { timeoutMs: 25e3 });
      if (result.word !== current.word || !Array.isArray(result.words) || result.words.some((w) => typeof w !== "string" || !w.trim())) throw Error("INVALID_RESULT");
      if (!result.words.length) throw Error("NO_DATA");
      count = result.words.length;
      (0, import_plugins24.updateActionStatus)({ phase: "running", progress: 80, message: "\u6B63\u5728\u6838\u5BF9\u8054\u60F3\u8BCD\u6570\u636E" });
      await check();
      const word = current.word.replace(/[\\/*?"<>|\u0000-\u001f]/g, "_");
      (0, import_plugins24.updateActionStatus)({ phase: "running", progress: 94, message: "\u6B63\u5728\u4FDD\u5B58\u8054\u60F3\u8BCD\u6570\u636E" });
      const saved = await import_plugins24.resourceCache.run(savedIdentity, () => (0, import_plugins24.saveCSV)({ path: `\u6DD8\u5B9D/\u641C\u7D22/${word}-\u8054\u60F3\u8BCD/${current.day}`, tables: [{ fileName: `\u8054\u60F3\u8BCD\u6570\u636E_${word}_${current.day}.csv`, columns: [{ key: "rank", header: "\u5E8F\u53F7", format: "text" }, { key: "word", header: "\u641C\u7D22\u8BCD", format: "text" }, { key: "suggestion", header: "\u8054\u60F3\u8BCD", format: "text" }], rows: result.words.map((suggestion, i) => ({ rank: String(i + 1), word: current.word, suggestion })) }], resourceCacheMetadata: { complete: true, records: count } }));
      if (!saved.ok || saved.saved.length !== 1 || !saved.saved[0].fileId) throw Error("SAVE_FAILED");
      files = saved.saved;
    } else await check();
    const description = `\u6DD8\u5B9D\u8054\u60F3\u8BCD\uFF1B\u641C\u7D22\u8BCD\uFF1A${current.word}\uFF1B\u83B7\u53D6\u65E5\u671F\uFF1A${current.day}${count == null ? "" : `\uFF1B\u5171${count}\u4E2A\u8054\u60F3\u8BCD`}\u3002`;
    return { status: "done", runId, message: "\u8054\u60F3\u8BCD\u6570\u636E\u5DF2\u4FDD\u5B58\u3002", count, outputFiles: files.map((f) => f.path), fileIds: files.map((f) => f.fileId), context: { persistReferenceResult: true, referenceOutputFiles: files.map((f) => f.path), referenceMarkdown: description, summary: description } };
  } catch (error) {
    const code = error instanceof Error ? error.message : String(error);
    import_plugins24.logger.debug("Taobao association export failed", { code });
    const messages = { WORD_REQUIRED: INPUT_REQUIRED, NO_DATA: "\u5F53\u524D\u641C\u7D22\u8BCD\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u8054\u60F3\u8BCD\u3002", CHANGED: "\u641C\u7D22\u8BCD\u6216\u9875\u9762\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u8F93\u5165\u91CD\u65B0\u5BFC\u51FA\u3002", AUTH_REQUIRED: "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u540E\u91CD\u8BD5\u3002", RISK_CAPTCHA: "\u8BF7\u5B8C\u6210\u9875\u9762\u5B89\u5168\u9A8C\u8BC1\u540E\u91CD\u8BD5\u3002" };
    return { status: "error", runId, errorCode: "TAOBAO_ASSOCIATION_EXPORT_FAILED", message: messages[code] ?? "\u8054\u60F3\u8BCD\u6570\u636E\u6682\u672A\u4FDD\u5B58\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002" };
  }
};

// packages/tx/taobao/search/viewmodel.ts
var TAOBAO_SEARCH_PRICE_SALES_ANALYSIS_PROMPT = [
  "\u8BF7\u57FA\u4E8E\u5F53\u524D\u6DD8\u5B9D\u641C\u7D22\u7ED3\u679C,\u5206\u6790\u4EF7\u683C\u5E26\u548C\u9500\u91CF\u5206\u5E03,\u91CD\u70B9\u56DE\u7B54:",
  "1) \u5546\u54C1\u4E3B\u8981\u96C6\u4E2D\u5728\u54EA\u4E9B\u4EF7\u683C\u5E26,\u6BCF\u4E2A\u4EF7\u683C\u5E26\u7684\u4F9B\u7ED9\u5BC6\u5EA6\u548C\u9500\u91CF\u8868\u73B0\u5982\u4F55;",
  "2) \u54EA\u4E9B\u4EF7\u683C\u5E26\u7ADE\u4E89\u6700\u6FC0\u70C8,\u54EA\u4E9B\u4EF7\u683C\u5E26\u8FD8\u6709\u7A7A\u4F4D\u6216\u5DEE\u5F02\u5316\u673A\u4F1A;",
  "3) \u9AD8\u9500\u91CF\u5546\u54C1\u901A\u5E38\u843D\u5728\u54EA\u4E9B\u4EF7\u683C\u6BB5,\u5B83\u4EEC\u5171\u540C\u7684\u6807\u9898\u3001\u5356\u70B9\u6216\u5E97\u94FA\u7279\u5F81\u662F\u4EC0\u4E48;",
  "4) \u5982\u679C\u8981\u505A\u65B0\u54C1\u6216\u91CD\u505A\u94FE\u63A5,\u5EFA\u8BAE\u4E3B\u653B\u54EA\u4E2A\u4EF7\u683C\u5E26,\u5E94\u907F\u5F00\u54EA\u4E9B\u4EF7\u683C\u6BB5\u3002",
  "\u8BF7\u8F93\u51FA\u7ED3\u6784\u5316\u7ED3\u8BBA:\u4EF7\u683C\u5E26\u6982\u89C8\u3001\u7ADE\u4E89\u5F3A\u5EA6\u5224\u65AD\u3001\u5B9A\u4EF7\u673A\u4F1A\u3001\u5EFA\u8BAE\u4E3B\u63A8\u4EF7\u683C\u5E26\u3002 @\u5546\u54C1\u641C\u7D22\u7ED3\u679C"
].join("\n");
var TAOBAO_SEARCH_TITLE_TERMS_ANALYSIS_PROMPT = [
  "\u8BF7\u57FA\u4E8E\u5F53\u524D\u6DD8\u5B9D\u641C\u7D22\u7ED3\u679C,\u62C6\u89E3\u5546\u54C1\u6807\u9898\u91CC\u7684\u9AD8\u9891\u8BCD\u548C\u8BCD\u6839,\u91CD\u70B9\u56DE\u7B54:",
  "1) \u9AD8\u9891\u529F\u80FD\u8BCD\u3001\u6750\u8D28\u8BCD\u3001\u4EBA\u7FA4\u8BCD\u3001\u573A\u666F\u8BCD\u3001\u6B3E\u5F0F/\u89C4\u683C\u8BCD\u5206\u522B\u6709\u54EA\u4E9B;",
  "2) \u54EA\u4E9B\u8BCD\u548C\u9AD8\u9500\u91CF\u3001\u9AD8\u4EF7\u6216\u4F4E\u4EF7\u5546\u54C1\u66F4\u76F8\u5173;",
  "3) \u54EA\u4E9B\u8BCD\u5C5E\u4E8E\u57FA\u7840\u5FC5\u5907\u8BCD,\u54EA\u4E9B\u8BCD\u53EF\u80FD\u662F\u5DEE\u5F02\u5316\u673A\u4F1A\u8BCD;",
  "4) \u7ED9\u51FA\u53EF\u7528\u4E8E\u6807\u9898\u3001\u4E3B\u56FE\u6587\u6848\u548C\u641C\u7D22\u6295\u653E\u7684\u8BCD\u7EC4\u5EFA\u8BAE\u3002",
  "\u8BF7\u6309\u201C\u8BCD\u6839\u5206\u7C7B / \u4EE3\u8868\u5546\u54C1 / \u4F7F\u7528\u5EFA\u8BAE\u201D\u8F93\u51FA\u3002 @\u5546\u54C1\u641C\u7D22\u7ED3\u679C"
].join("\n");
var TAOBAO_SEARCH_FIND_COMPETITORS_PROMPT = [
  "\u8BF7\u4ECE\u5F53\u524D\u6DD8\u5B9D\u641C\u7D22\u7ED3\u679C\u4E2D\u7B5B\u9009\u503C\u5F97\u91CD\u70B9\u89C2\u5BDF\u7684\u9AD8\u9500\u91CF\u4F4E\u4EF7\u7ADE\u54C1,\u91CD\u70B9\u56DE\u7B54:",
  "1) \u5148\u8BF4\u660E\u7B5B\u9009\u53E3\u5F84:\u4F4E\u4EF7\u76F8\u5BF9\u5F53\u524D\u7ED3\u679C\u4EF7\u683C\u5206\u5E03,\u9AD8\u9500\u91CF\u76F8\u5BF9\u5F53\u524D\u7ED3\u679C\u9500\u91CF\u5206\u5E03;",
  "2) \u5217\u51FA 5-10 \u4E2A\u5019\u9009\u7ADE\u54C1,\u5305\u542B\u6807\u9898\u3001\u4EF7\u683C\u3001\u9500\u91CF/\u6536\u8D27\u3001\u5E97\u94FA\u3001\u53D1\u8D27\u5730\u3001\u63A8\u5E7F/\u81EA\u7136\u4F4D;",
  "3) \u5206\u6790\u5B83\u4EEC\u4F4E\u4EF7\u8FD8\u80FD\u5356\u52A8\u7684\u539F\u56E0:\u5356\u70B9\u3001\u89C4\u683C\u3001\u6807\u9898\u8BCD\u3001\u56FE\u7247\u8868\u8FBE\u6216\u5E97\u94FA\u4FE1\u4EFB;",
  "4) \u6807\u51FA\u4E0D\u5EFA\u8BAE\u5BF9\u6807\u7684\u5F02\u5E38\u4F4E\u4EF7\u6216\u7591\u4F3C\u5F15\u6D41\u6B3E;",
  "5) \u7ED9\u51FA\u53EF\u501F\u9274\u7684\u5B9A\u4EF7\u3001\u4E3B\u56FE\u548C\u6807\u9898\u7B56\u7565\u3002",
  "\u8BF7\u7528\u8868\u683C\u52A0\u7B80\u77ED\u7ED3\u8BBA\u8F93\u51FA\u3002 @\u5546\u54C1\u641C\u7D22\u7ED3\u679C"
].join("\n");
var TAOBAO_SEARCH_ACTION_MAX_PAGES = 4;
var TAOBAO_SEARCH_MARKET_OPPORTUNITY_MAX_PAGES = 1;
var TAOBAO_SEARCH_MARKET_OPPORTUNITY_LIMIT = 40;
var TAOBAO_SEARCH_MARKET_OPPORTUNITY_GRID = { columns: 8, cellSize: 400 };
var TAOBAO_SEARCH_MARKET_OPPORTUNITY_PRODUCTS_ACTION_ID = "prepare-market-opportunity-products";
var TAOBAO_SEARCH_MARKET_OPPORTUNITY_MAIN_IMAGES_ACTION_ID = "prepare-market-opportunity-main-images";
var TAOBAO_SEARCH_REFERENCE_CACHE_METADATA = {
  cacheResourceKind: null,
  cacheSourceIdentity: null,
  blockInteraction: true,
  cancelCapability: TAOBAO_SEARCH_CANCEL_CAPABILITY,
  cancelActionId: TAOBAO_SEARCH_CANCEL_ACTION_ID,
  silentCancelErrorCodes: "ACTION_CANCELLED",
  silentCancelMessages: "\u52A8\u4F5C\u5DF2\u53D6\u6D88"
};
var TAOBAO_SEARCH_PROGRESS_PAGE_MS = 6e3;
function buildTaobaoSearchMarketOpportunityPrompt(keyword) {
  return `\u6211\u662F\u5356\u300C${keyword}\u300D\u7684\u5356\u5BB6\uFF0C\u6839\u636E\u5546\u54C1\u641C\u7D22\u7ED3\u679C\u548C\u5546\u54C1\u4E3B\u56FE\uFF0C\u5E2E\u6211\u627E\u51FA\u8FD9\u4E2A\u5173\u952E\u8BCD\u5E02\u573A\u7684\u4EBA\u7FA4\u9700\u6C42\u548C\u9690\u6027\u9700\u6C42\uFF0C\u5206\u6790\u5E02\u573A\u673A\u4F1A\u5728\u54EA\u91CC\uFF0C\u7ED9\u6211\u4E00\u4E2A\u5546\u54C1\u5F00\u53D1\u5EFA\u8BAE\u62A5\u544A @\u5546\u54C1\u641C\u7D22\u7ED3\u679C @\u5546\u54C1\u4E3B\u56FE`;
}
function taobaoSearchDatasetKey(data) {
  return JSON.stringify({
    sort: data.sort || "_coefp",
    loc: data.loc || "",
    priceMin: data.priceMin ?? "",
    priceMax: data.priceMax ?? ""
  });
}
function taobaoSearchActionMaxPages(data) {
  const totalPages = Number(data.totalPages);
  const availablePages = Number.isFinite(totalPages) && totalPages > 0 ? Math.floor(totalPages) : TAOBAO_SEARCH_ACTION_MAX_PAGES;
  return Math.max(1, Math.min(TAOBAO_SEARCH_ACTION_MAX_PAGES, availablePages));
}
function taobaoSearchDownloadStatus(data, maxPages) {
  const pages = /* @__PURE__ */ new Set();
  const addPage = (value) => {
    if (value != null && Number.isFinite(value) && value > 0) pages.add(Math.floor(value));
  };
  for (const page of data.collectedPages ?? []) addPage(page);
  for (const item of data.visibleItems ?? []) {
    addPage(item.sourcePage);
    if (item.sourcePage == null || item.sourcePage === data.currentPage) addPage(data.currentPage);
  }
  const totalPages = Number(data.totalPages);
  const isSmallResult = Number.isFinite(totalPages) && totalPages > 0 && totalPages <= TAOBAO_SEARCH_ACTION_MAX_PAGES;
  for (let page = 1; page <= maxPages; page += 1) {
    if (!pages.has(page)) return isSmallResult ? "\u81EA\u52A8\u8865\u9F50\u5168\u90E8\u6570\u636E" : "\u81EA\u52A8\u8865\u9F50\u524D4\u9875\u6570\u636E";
  }
  if (isSmallResult) return "\u5DF2\u83B7\u53D6\u5168\u90E8\u6570\u636E";
  const scope = taobaoSearchPageScopeLabel({ ...data, collectedPages: Array.from(pages) });
  return `\u5DF2\u83B7\u53D6${scope.replaceAll(" ", "")}\u6570\u636E`;
}
function taobaoSearchActionPayload(data) {
  return {
    cacheTargetKey: `taobao:search:${stableHash(taobaoSearchScopeKey(data))}`,
    keyword: data.keyword,
    currentPage: data.currentPage,
    totalPages: data.totalPages,
    collectedPages: data.collectedPages ?? [],
    sort: data.sort,
    loc: data.loc,
    priceMin: data.priceMin,
    priceMax: data.priceMax,
    filterTag: data.filterTag,
    pageSize: data.pageSize,
    maxPages: taobaoSearchActionMaxPages(data),
    items: data.visibleItems ?? []
  };
}
function taobaoSearchActionOutputPageKey(data) {
  const pages = /* @__PURE__ */ new Set();
  for (let page = 1; page <= taobaoSearchActionMaxPages(data); page += 1) pages.add(page);
  for (const page of data.collectedPages ?? []) {
    const n = Number(page);
    if (Number.isFinite(n) && n > 0) pages.add(Math.floor(n));
  }
  if (data.currentPage) {
    const n = Number(data.currentPage);
    if (Number.isFinite(n) && n > 0) pages.add(Math.floor(n));
  }
  for (const item of data.visibleItems ?? []) {
    const n = Number(item.sourcePage);
    if (Number.isFinite(n) && n > 0) pages.add(Math.floor(n));
  }
  return Array.from(pages).sort((a, b) => a - b).join(",");
}
function taobaoSearchActionOutputPageLabel(data) {
  const collectedPages = taobaoSearchActionOutputPageKey(data).split(",").map(Number);
  return taobaoSearchPageScopeLabel({ ...data, collectedPages });
}
function taobaoSearchActionCacheSourceIdentity(data, kind) {
  return `pages:${taobaoSearchActionOutputPageKey(data)}:${kind}`;
}
function visibleResourceTitle2(title, count) {
  const value = typeof count === "number" ? Number.isFinite(count) ? String(count) : "" : count?.trim() ?? "";
  if (!value) return title;
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric === 1 ? title : `${title} x ${value}`;
}
function taobaoSearchActionMetadata(kind, unitLabel, runningMessage, cacheLabel, cacheSourceIdentity, maxPages, downloadStatus) {
  const label = kind === "products" || kind === "products-with-images" ? "\u5546\u54C1\u4FE1\u606F" : kind === "main-images" ? "\u5546\u54C1\u4E3B\u56FE" : "\u63A8\u5E7F\u8F66\u56FE";
  return {
    cacheResourceKind: kind === "main-images" ? "taobao-search.main-images" : kind === "promoted-images" ? "taobao-search.promoted-images" : kind === "products-with-images" ? "taobao-search.products.xlsx" : "taobao-search.products.csv",
    cacheSourceIdentity,
    cacheLabel,
    maxPages,
    readyTooltip: `\u70B9\u51FB\u4E0B\u8F7D${label}\uFF0C${downloadStatus}\u3002`,
    runningLabel: "\u4E0B\u8F7D\u4E2D",
    runningMessage,
    doneLabel: "\u9884\u89C8",
    doneTooltip: `\u5DF2\u4E0B\u8F7D {count} ${unitLabel}${label}\uFF0C\u70B9\u51FB\u9884\u89C8`,
    errorLabel: "\u91CD\u8BD5",
    errorTooltip: `\u70B9\u51FB\u91CD\u8BD5\u4E0B\u8F7D${label}`,
    initialProgress: 8,
    progressMode: "estimated-pages",
    progressEstimateCapability: TAOBAO_SEARCH_ESTIMATE_PAGES_CAPABILITY,
    progressEstimateActionId: `${TAOBAO_SEARCH_ESTIMATE_ACTION_ID}:${kind}`,
    progressPageMs: TAOBAO_SEARCH_PROGRESS_PAGE_MS,
    progressCap: 92,
    blockInteraction: true,
    cancelCapability: TAOBAO_SEARCH_CANCEL_CAPABILITY,
    cancelActionId: TAOBAO_SEARCH_CANCEL_ACTION_ID,
    silentCancelErrorCodes: "ACTION_CANCELLED",
    silentCancelMessages: "\u52A8\u4F5C\u5DF2\u53D6\u6D88"
  };
}
function buildTaobaoSearchBaseViewModel(input) {
  const data = input.data;
  const keyword = data.keyword;
  const sortLabel = taobaoSearchSortLabel(data.sort, { short: true });
  const sortResourceTitle = taobaoSearchSortLabel(data.sort);
  const itemCount = data.visibleItems?.length;
  const count = itemCount ?? data.visibleCount ?? 0;
  const displayCount = data.visibleCount ?? itemCount;
  const first = data.visibleItems?.find((item) => item.mainImage);
  const searchTitle = `\u641C\u7D22\u5173\u952E\u8BCD ${keyword} \u7684\u5546\u54C1`;
  const goodsSearchTags = compact([
    [
      taobaoSearchPageMetaLabel(data),
      displayCount != null ? `\u7EA6 ${displayCount} \u4E2A` : null,
      `${sortLabel}\u6392\u5E8F`
    ].filter(Boolean).join("\uFF0C"),
    taobaoSearchPriceFilterLabel(data)
  ]);
  const goodsSearch = {
    title: searchTitle,
    keyword,
    image: first?.mainImage ? { url: first.mainImage, alt: first.title } : void 0,
    tags: goodsSearchTags
  };
  const promotedCount = data.visibleItems?.filter((item) => item.occupyType === "\u5E7F\u544A\u4F4D" && item.mainImage).length ?? 0;
  const actionMaxPages = taobaoSearchActionMaxPages(data);
  const downloadStatus = taobaoSearchDownloadStatus(data, actionMaxPages);
  const actionPayload = taobaoSearchActionPayload(data);
  const actionPageScopeLabel = taobaoSearchActionOutputPageLabel(data);
  const pageScopeLabel = taobaoSearchPageScopeLabel(data);
  const productsTitle = visibleResourceTitle2(sortResourceTitle, pageScopeLabel);
  const productsWithImagesTitle = visibleResourceTitle2(`${sortResourceTitle}\xB7\u542B\u56FE\u7247`, pageScopeLabel);
  const mainImagesTitle = visibleResourceTitle2("\u5546\u54C1\u4E3B\u56FE", pageScopeLabel);
  const promotedImagesTitle = visibleResourceTitle2("\u63A8\u5E7F\u8F66\u56FE", pageScopeLabel);
  const marketOpportunityProductPayloadOverride = {
    maxPages: TAOBAO_SEARCH_MARKET_OPPORTUNITY_MAX_PAGES,
    pages: [1],
    productLimit: TAOBAO_SEARCH_MARKET_OPPORTUNITY_LIMIT
  };
  const marketOpportunityImagePayloadOverride = {
    ...marketOpportunityProductPayloadOverride,
    mainImageLimit: TAOBAO_SEARCH_MARKET_OPPORTUNITY_LIMIT,
    mainImageMode: "grid",
    grid: TAOBAO_SEARCH_MARKET_OPPORTUNITY_GRID,
    preserveProductOrder: true
  };
  const cardResources = compact([
    resource("taobao-search:products", productsTitle, "data-table", "@\u5546\u54C1\u641C\u7D22\u7ED3\u679C", [
      resourceAction(
        "export-products",
        "export",
        "\u4E0B\u8F7D",
        "taobao.search.exportProducts",
        "\u70B9\u51FB\u4E0B\u8F7D\u5546\u54C1\u4FE1\u606F",
        { ...actionPayload, kind: "products" },
        taobaoSearchActionMetadata("products", "\u6761", `\u6B63\u5728\u5BFC\u51FA${visibleResourceTitle2(sortResourceTitle, actionPageScopeLabel)}`, `${sortResourceTitle} ${pageScopeLabel}`, taobaoSearchActionCacheSourceIdentity(data, "products"), actionMaxPages, downloadStatus)
      ),
      resourceAction(
        TAOBAO_SEARCH_MARKET_OPPORTUNITY_PRODUCTS_ACTION_ID,
        "reference",
        "\u5F15\u7528",
        "taobao.search.exportProducts",
        void 0,
        { ...actionPayload, kind: "products" },
        TAOBAO_SEARCH_REFERENCE_CACHE_METADATA,
        { defaultState: "hidden" }
      )
    ], { cardActionId: "export-products", doneAction: "preview" }),
    resource("taobao-search:products-with-images", productsWithImagesTitle, "data-table", "@\u5546\u54C1\u641C\u7D22\u7ED3\u679C\xB7\u542B\u56FE\u7247", [
      resourceAction(
        "export-products-with-images",
        "export",
        "\u4E0B\u8F7D",
        TAOBAO_SEARCH_EXPORT_PRODUCTS_WITH_IMAGES_CAPABILITY,
        "\u70B9\u51FB\u4E0B\u8F7D\u542B\u56FE\u7247\u5546\u54C1\u4FE1\u606F",
        { ...actionPayload, kind: "products-with-images" },
        taobaoSearchActionMetadata("products-with-images", "\u6761", `\u6B63\u5728\u5BFC\u51FA${visibleResourceTitle2(`${sortResourceTitle}\xB7\u542B\u56FE\u7247`, actionPageScopeLabel)}`, `${sortResourceTitle}\xB7\u542B\u56FE\u7247 ${pageScopeLabel}`, taobaoSearchActionCacheSourceIdentity(data, "products-with-images"), actionMaxPages, downloadStatus)
      )
    ], { cardActionId: "export-products-with-images", doneAction: "preview" }),
    count ? resource("taobao-search:main-images", mainImagesTitle, "image-set", "@\u5546\u54C1\u4E3B\u56FE", [
      resourceAction(
        "download-main-images",
        "download",
        "\u4E0B\u8F7D",
        "taobao.search.downloadMainImages",
        "\u70B9\u51FB\u4E0B\u8F7D\u5546\u54C1\u4E3B\u56FE",
        { ...actionPayload, kind: "main-images" },
        taobaoSearchActionMetadata("main-images", "\u5F20", `\u6B63\u5728\u4E0B\u8F7D${visibleResourceTitle2("\u5546\u54C1\u4E3B\u56FE", actionPageScopeLabel)}`, `\u5546\u54C1\u4E3B\u56FE ${pageScopeLabel}`, taobaoSearchActionCacheSourceIdentity(data, "main-images"), actionMaxPages, downloadStatus)
      ),
      resourceAction(
        TAOBAO_SEARCH_MARKET_OPPORTUNITY_MAIN_IMAGES_ACTION_ID,
        "reference",
        "\u5F15\u7528",
        "taobao.search.downloadMainImages",
        void 0,
        { ...actionPayload, kind: "main-images" },
        TAOBAO_SEARCH_REFERENCE_CACHE_METADATA,
        { defaultState: "hidden" }
      )
    ], { cardActionId: "download-main-images", doneAction: "preview" }) : null,
    promotedCount ? resource("taobao-search:promoted-images", promotedImagesTitle, "image-set", "@\u63A8\u5E7F\u8F66\u56FE", [
      resourceAction(
        "download-promoted-images",
        "download",
        "\u4E0B\u8F7D",
        "taobao.search.downloadPromotedImages",
        "\u70B9\u51FB\u4E0B\u8F7D\u63A8\u5E7F\u8F66\u56FE",
        { ...actionPayload, kind: "promoted-images" },
        taobaoSearchActionMetadata("promoted-images", "\u5F20", `\u6B63\u5728\u4E0B\u8F7D${visibleResourceTitle2("\u63A8\u5E7F\u8F66\u56FE", actionPageScopeLabel)}`, `\u63A8\u5E7F\u8F66\u56FE ${pageScopeLabel}`, taobaoSearchActionCacheSourceIdentity(data, "promoted-images"), actionMaxPages, downloadStatus)
      )
    ], { cardActionId: "download-promoted-images", doneAction: "preview" }) : null
  ]);
  const association = input.association ? associationResource(input.association, String(actionPayload.cacheTargetKey)) : null;
  if (association) cardResources.push(association);
  const sections = [{ kind: "resources", id: "resources", title: "\u8D44\u6E90/\u6570\u636E", resourceIds: cardResources.map((resource2) => resource2.id) }];
  return {
    schemaVersion: 1,
    pageActions: [{ id: "taobao-battlefield", label: "\u6218\u573A\u6C99\u76D8\u63D2\u4EF6", icon: "bar-chart", capability: "taobao.search.openBattlefield", tooltip: "\u6309\u9500\u91CF\u6392\u5E8F\u5206\u6790\u641C\u7D22\u5546\u54C1" }],
    site: "taobao",
    platform: "taobao-family",
    module: "tb_detail.search",
    metaInfo: { tips: data.keyword },
    pageType: "search",
    identity: {
      key: `taobao:search:${keyword}`,
      stableKey: `taobao:search:${keyword}`,
      displayKey: keyword,
      sourceUrl: input.url,
      sourceTitle: input.title,
      entityType: "search"
    },
    scope: {
      entityKey: `taobao:search:${keyword}`,
      datasetKey: input.association ? JSON.stringify([taobaoSearchDatasetKey(data), input.association.word, input.association.day]) : taobaoSearchDatasetKey(data),
      pageKey: data.currentPage ? `page=${data.currentPage}` : void 0,
      cacheKey: `taobao:search:${stableHash(taobaoSearchScopeKey(data))}`
    },
    refreshPolicy: defaultRefreshPolicy("taobao-search"),
    resources: cardResources,
    card: { title: "\u5546\u54C1\u4FE1\u606F", info: { goodsSearch }, sections },
    suggestions: [
      {
        id: "taobao-search-market-opportunity",
        label: "\u5BFB\u627E\u5E02\u573A\u673A\u4F1A",
        prompt: buildTaobaoSearchMarketOpportunityPrompt(keyword),
        requiredResources: [
          {
            resourceId: "taobao-search:products",
            actionId: TAOBAO_SEARCH_MARKET_OPPORTUNITY_PRODUCTS_ACTION_ID,
            payloadOverride: marketOpportunityProductPayloadOverride,
            metadataOverride: {
              ...TAOBAO_SEARCH_REFERENCE_CACHE_METADATA,
              runningMessage: "\u6B63\u5728\u51C6\u5907\u7B2C 1 \u9875\u5546\u54C1\u641C\u7D22\u7ED3\u679C"
            }
          },
          {
            resourceId: "taobao-search:main-images",
            actionId: TAOBAO_SEARCH_MARKET_OPPORTUNITY_MAIN_IMAGES_ACTION_ID,
            payloadOverride: marketOpportunityImagePayloadOverride,
            metadataOverride: {
              ...TAOBAO_SEARCH_REFERENCE_CACHE_METADATA,
              runningMessage: "\u6B63\u5728\u51C6\u5907\u7B2C 1 \u9875\u5546\u54C1\u4E3B\u56FE\u62FC\u56FE"
            }
          }
        ]
      },
      { id: "taobao-search-price-sales", label: "\u5206\u6790\u4EF7\u683C\u5E26\u548C\u9500\u91CF\u5206\u5E03", prompt: TAOBAO_SEARCH_PRICE_SALES_ANALYSIS_PROMPT, requiredResources: [{ resourceId: "taobao-search:products" }] },
      { id: "taobao-search-title-terms", label: "\u603B\u7ED3\u6807\u9898\u9AD8\u9891\u8BCD", prompt: TAOBAO_SEARCH_TITLE_TERMS_ANALYSIS_PROMPT, requiredResources: [{ resourceId: "taobao-search:products" }] },
      { id: "taobao-search-find-competitors", label: "\u627E\u51FA\u9AD8\u9500\u91CF\u4F4E\u4EF7\u7ADE\u54C1", prompt: TAOBAO_SEARCH_FIND_COMPETITORS_PROMPT, requiredResources: [{ resourceId: "taobao-search:products" }] }
    ],
    references: compact([
      ...association ? [{ token: "@\u8054\u60F3\u8BCD\u6570\u636E", label: "\u8054\u60F3\u8BCD\u6570\u636E", resourceId: association.id, bindToResource: true, onPrepareError: "stop" }] : [],
      { token: "@\u5546\u54C1\u641C\u7D22\u7ED3\u679C", label: "\u5546\u54C1\u641C\u7D22\u7ED3\u679C", resourceId: "taobao-search:products" },
      { token: "@\u5546\u54C1\u641C\u7D22\u7ED3\u679C\xB7\u542B\u56FE\u7247", label: "\u5546\u54C1\u641C\u7D22\u7ED3\u679C\xB7\u542B\u56FE\u7247", resourceId: "taobao-search:products-with-images" },
      { token: "@\u5546\u54C1\u4E3B\u56FE", label: "\u5546\u54C1\u4E3B\u56FE", resourceId: "taobao-search:main-images" },
      { token: "@\u63A8\u5E7F\u8F66\u56FE", label: "\u63A8\u5E7F\u8F66\u56FE", resourceId: "taobao-search:promoted-images" }
    ]),
    message: buildTaobaoSearchGreeting(data)
  };
}
function buildTaobaoSearchViewModel(input) {
  const viewModel = buildTaobaoSearchBaseViewModel({
    data: input.data,
    association: input.association,
    url: input.url,
    title: input.title
  });
  return {
    data: input.data,
    viewModel
  };
}
function buildTaobaoSearchStatusResult(context, message) {
  const params = new URL(context.url).searchParams;
  const data = { keyword: params.get("q") || params.get("keyword") || params.get("query") || "\u5546\u54C1\u641C\u7D22" };
  const { viewModel } = buildTaobaoSearchViewModel({ data, url: context.url, title: context.title });
  return {
    data,
    viewModel: {
      ...viewModel,
      message: void 0,
      resources: [],
      pageActions: [],
      suggestions: [],
      references: [],
      interaction: { composerEnabled: false, composerDisabledReason: message },
      card: {
        title: "\u5546\u54C1\u641C\u7D22",
        sections: [{ kind: "status", id: "taobao-search-status", title: "\u641C\u7D22\u7ED3\u679C", tone: "neutral", message }]
      }
    }
  };
}

// packages/tx/taobao/search/readiness.ts
var TAOBAO_SEARCH_SIDEPANEL_READY_JS = `(() => {
  const url = location.href;
  const documentId = performance.timeOrigin;
  const blocker = ${TAOBAO_PAGE_ACCESS_PROBE_JS};
  if (blocker) return { url, documentId, blocker };
  if (document.readyState !== 'complete') return { url, documentId, pendingReason: 'document-loading' };
  const snapshot = ${TAOBAO_SEARCH_PRICE_RANGES_EXTRACT_JS};
  if (!snapshot) return { url, documentId, pendingReason: 'search-state-pending' };
  const rendered = ${TAOBAO_SEARCH_COMMITTED_ITEMS_JS};
  const data = rendered ? { ...snapshot, visibleItems: rendered.visibleItems,
    visibleCount: rendered.visibleCount, pageSize: rendered.pageSize } : null;
  return { url, documentId, data, snapshot, association: ${associationProbeForKeyword("snapshot.keyword")} };
})()`;
async function readTaobaoSearchReadiness(context) {
  const state = await context.eval(TAOBAO_SEARCH_SIDEPANEL_READY_JS);
  if (state.url !== context.url) return null;
  if (state.blocker) return { documentId: state.documentId, data: null, message: state.blocker.message };
  const data = narrowTaobaoSearch(state.data);
  const snapshot = narrowTaobaoSearch(state.snapshot);
  if (data && snapshot && Number.isSafeInteger(data.currentPage) && (data.currentPage ?? 0) > 0 && data.currentPage === snapshot.currentPage && taobaoSearchScopeKey(data) === taobaoSearchScopeKey(snapshot) && !snapshot.visibleItems?.length && !data.visibleItems?.length && !data.visibleCount) {
    return { documentId: state.documentId, data: null, message: "\u5F53\u524D\u641C\u7D22\u6761\u4EF6\u4E0B\u6CA1\u6709\u627E\u5230\u5546\u54C1\uFF0C\u53EF\u4EE5\u8C03\u6574\u5173\u952E\u8BCD\u6216\u7B5B\u9009\u6761\u4EF6\u3002" };
  }
  return {
    documentId: state.documentId,
    association: state.association,
    data: data && isTaobaoSearchSnapshotReady(data, snapshot) ? applyTaobaoSearchPriceSnapshot(data, snapshot) ?? data : null,
    pendingReason: state.pendingReason ?? (data ? "products-pending" : "page-pending")
  };
}

// packages/tx/taobao/shop/legacy.ts
var LEGACY_SCOPE_PARAM_GROUPS = {
  categoryId: ["catid", "categoryid", "cat_id", "cid"],
  keyword: ["keyword", "q", "query", "searchword"],
  sort: ["sort", "order", "ordertype", "order_type"],
  sortType: ["sorttype", "sort_type"],
  priceMin: ["pricemin", "start_price", "minprice", "lowprice", "startprice"],
  priceMax: ["pricemax", "end_price", "maxprice", "highprice", "endprice"]
};
var LEGACY_SCOPE_FILTER_PARAMS = /* @__PURE__ */ new Set([
  "filter",
  "filtertag",
  "filtertype",
  "props",
  "prop",
  "service",
  "loc",
  "location",
  "brand",
  "istmall",
  "ship",
  "discount"
]);
function legacyScopeParam(params, names) {
  for (const name of names) {
    const value = params.get(name)?.find((item) => item.trim());
    if (value) return value.trim();
  }
  return "";
}
function taobaoShopLegacyNavigationScopeKey(url) {
  const pageType = taobaoShopLegacyListPageType(url);
  if (!url || !pageType) return null;
  try {
    const parsed = new URL(url);
    const params = /* @__PURE__ */ new Map();
    for (const [rawName, rawValue] of parsed.searchParams) {
      const name = rawName.toLowerCase();
      const values = params.get(name) ?? [];
      values.push(rawValue);
      params.set(name, values);
    }
    const filters = Array.from(params.entries()).filter(([name]) => LEGACY_SCOPE_FILTER_PARAMS.has(name)).flatMap(([name, values]) => values.map((value) => [name, value.trim()])).filter(([, value]) => Boolean(value)).sort(([leftName, leftValue], [rightName, rightValue]) => leftName.localeCompare(rightName) || leftValue.localeCompare(rightValue));
    return JSON.stringify({
      host: parsed.hostname.toLowerCase(),
      path: parsed.pathname.toLowerCase().replace(/\/{2,}/g, "/"),
      pageType,
      categoryId: legacyScopeParam(params, LEGACY_SCOPE_PARAM_GROUPS.categoryId),
      keyword: legacyScopeParam(params, LEGACY_SCOPE_PARAM_GROUPS.keyword),
      sort: legacyScopeParam(params, LEGACY_SCOPE_PARAM_GROUPS.sort),
      sortType: legacyScopeParam(params, LEGACY_SCOPE_PARAM_GROUPS.sortType),
      priceMin: legacyScopeParam(params, LEGACY_SCOPE_PARAM_GROUPS.priceMin),
      priceMax: legacyScopeParam(params, LEGACY_SCOPE_PARAM_GROUPS.priceMax),
      filters
    });
  } catch {
    return null;
  }
}
var TAOBAO_SHOP_LEGACY_LIST_ROOT_SELECTORS = [
  "#J_ShopSearchResult .J_TItems",
  "#shop-search-list .J_TItems",
  "#shop-search-list",
  ".shop-hesper-bd .J_TItems",
  ".shop-hesper-bd"
];
var TAOBAO_SHOP_IS_LEGACY_RECOMMENDATION_JS = `(() => {
  const structureCache = new WeakMap()
  const textOf = (value) => String(value?.innerText || value?.textContent || '').replace(/\\s+/g, ' ').trim()
  const recommendationPattern = /recommend|shop-recommend|hotsell-recommend|\u638C\u67DC\u63A8\u8350|\u70ED\u5356\u63A8\u8350|\u5E97\u957F\u63A8\u8350|\u672C\u5E97\u5185\u63A8\u8350|\u672C\u5E97\u63A8\u8350|\u5E97\u5185\u63A8\u8350|\u731C\u4F60\u559C\u6B22|\u770B\u4E86\u53C8\u770B/i
  const recommendationHeadingPattern = /^(?:recommend(?:ed)?|recommendations?|\u638C\u67DC\u63A8\u8350|\u70ED\u5356\u63A8\u8350|\u5E97\u957F\u63A8\u8350|\u672C\u5E97\u5185\u63A8\u8350|\u672C\u5E97\u63A8\u8350|\u5E97\u5185\u63A8\u8350|\u731C\u4F60\u559C\u6B22|\u770B\u4E86\u53C8\u770B|\u5176\u4ED6\u4EBA\u8FD8\u8D2D\u4E70\u4E86|\u5176\u4ED6\u4EBA\u8FD8\u4E70\u4E86|\u76F8\u5173\u63A8\u8350|\u4E3A\u4F60\u63A8\u8350|\u4E70\u4E86\u53C8\u4E70|\u642D\u914D\u63A8\u8350)(?:\u5546\u54C1|\u5B9D\u8D1D)?$/i
  const productLinkSelector = 'a[href*="item.taobao.com/item.htm"],a[href*="detail.tmall.com/item.htm"],a[href*="item.htm?id="]'
  const isProductSibling = (value) => {
    if (!value?.querySelector) return false
    const tagName = String(value.tagName || '').toLowerCase()
    const marker = [value.id, value.className].map((item) => String(item || '')).join(' ')
    return Boolean(value.querySelector(productLinkSelector)) && (
      tagName === 'li' || tagName === 'dl' || /(?:^|[\\s_-])(?:item|product|goods)(?:$|[\\s_-])/i.test(marker)
    )
  }
  const layoutAfterHeading = (target, heading) => {
    if (typeof target?.getBoundingClientRect !== 'function' || typeof heading?.getBoundingClientRect !== 'function') return null
    const targetRect = target.getBoundingClientRect()
    const headingRect = heading.getBoundingClientRect()
    const headingHasLayout = Number(headingRect?.width) > 0 && Number(headingRect?.height) > 0
    const targetHasLayout = Number(targetRect?.width) > 0 && Number(targetRect?.height) > 0
    if (!headingHasLayout) return false
    if (!targetHasLayout) return null
    return Number(targetRect.top) >= Number(headingRect.top)
  }
  const structureFor = (scope) => {
    if (!scope?.querySelectorAll) return null
    const cached = structureCache.get(scope)
    if (cached) return cached
    const elements = Array.from(scope.querySelectorAll('*'))
    const position = new WeakMap(elements.map((element, index) => [element, index]))
    const headings = elements.filter((candidate) => (
      candidate.matches?.('h1,h2,h3,h4,h5,h6,[role="heading"],dt,strong,b,p,span,div') &&
      candidate.childElementCount <= 4 && recommendationHeadingPattern.test(textOf(candidate).slice(0, 80))
    ))
    const structure = { headings, position }
    structureCache.set(scope, structure)
    return structure
  }
  return (node, boundary) => {
    let current = node
    for (let depth = 0; current && depth < 8; depth += 1) {
      const marker = [
        current.id,
        current.className,
        current.getAttribute?.('data-spm'),
        current.getAttribute?.('title'),
        current.getAttribute?.('aria-label')
      ].map((value) => String(value || '')).join(' ')
      if (recommendationPattern.test(marker)) return true
      let sibling = current.previousElementSibling
      for (let offset = 0; sibling && offset < 80; offset += 1, sibling = sibling.previousElementSibling) {
        const siblingText = textOf(sibling).slice(0, 80)
        if (!siblingText) continue
        if (recommendationHeadingPattern.test(siblingText)) {
          const followsHeading = layoutAfterHeading(current, sibling)
          if (followsHeading !== false) return true
          break
        }
        if (isProductSibling(sibling)) continue
        break
      }
      if (current === boundary) break
      current = current.parentElement
    }
    if (boundary?.contains?.(node)) {
      const structure = structureFor(boundary)
      const nodePosition = structure?.position.get(node)
      for (const heading of structure?.headings || []) {
        if (heading === node || heading.contains?.(node)) return true
        const followsHeading = layoutAfterHeading(node, heading)
        if (followsHeading === true) return true
        if (followsHeading === false) continue
        const headingPosition = structure.position.get(heading)
        if (typeof headingPosition === 'number' && typeof nodePosition === 'number' && headingPosition < nodePosition) return true
      }
    }
    return false
  }
})()`;
var TAOBAO_SHOP_SELECT_LEGACY_LIST_ROOT_JS = `(rootDocument, selectors, productLinkSelector) => {
  const textOf = (node) => String(node?.innerText || node?.textContent || '').replace(/\\s+/g, ' ').trim()
  const emptyResultPattern = /^(?:\u6682\u65E0\u5546\u54C1|\u6682\u65E0\u5B9D\u8D1D|\u6682\u65E0\u76F8\u5173\u5546\u54C1|\u6682\u65E0\u76F8\u5173\u5B9D\u8D1D|\u6682\u65E0\u7B26\u5408\u6761\u4EF6\u7684\u5546\u54C1|\u6682\u65E0\u7B26\u5408\u6761\u4EF6\u7684\u5B9D\u8D1D|\u6CA1\u6709\u627E\u5230\u76F8\u5173\u5546\u54C1|\u6CA1\u6709\u627E\u5230\u76F8\u5173\u5B9D\u8D1D|\u6CA1\u6709\u627E\u5230\u7B26\u5408\u6761\u4EF6\u7684\u5546\u54C1|\u6CA1\u6709\u627E\u5230\u7B26\u5408\u6761\u4EF6\u7684\u5B9D\u8D1D|\u672A\u627E\u5230\u76F8\u5173\u5546\u54C1|\u672A\u627E\u5230\u76F8\u5173\u5B9D\u8D1D)$/
  const inRecommendationRegion = ${TAOBAO_SHOP_IS_LEGACY_RECOMMENDATION_JS}
  const containerFor = (root) => root?.closest?.('#J_ShopSearchResult,#shop-search-list,.shop-hesper-bd') || root?.parentElement || root
  const hasExplicitEmptyResult = (root) => Array.from(root?.querySelectorAll?.('div,p,span,li,td') || [])
    .some((node) => emptyResultPattern.test(textOf(node)))
  for (const selector of selectors) {
    for (const root of rootDocument.querySelectorAll(selector)) {
      const container = containerFor(root)
      const productIds = new Set(Array.from(root.querySelectorAll(productLinkSelector)).filter((link) => (
        !inRecommendationRegion(link, container)
      )).map((link) => {
        const href = link.getAttribute('href') || ''
        return href.match(/[?&]id=(\\d+)/)?.[1] || href
      }).filter(Boolean))
      const productCount = productIds.size
      const explicitEmpty = productCount === 0 && !inRecommendationRegion(root, container) && hasExplicitEmptyResult(container)
      if (!productCount && !explicitEmpty) continue
      return root
    }
  }
  return null
}`;
var LEGACY_PRODUCT_LINK_SELECTOR = [
  'a[href*="item.taobao.com/item.htm"]',
  'a[href*="detail.tmall.com/item.htm"]',
  'a[href*="item.htm?id="]'
].join(",");
function taobaoShopLegacyListPageType(url) {
  if (!url) return null;
  try {
    const path = new URL(url).pathname.toLowerCase().replace(/\/{2,}/g, "/");
    if (/\/category(?:-\d+)?\.htm$/.test(path)) return "category";
    if (/\/search\.htm$/.test(path)) return "search";
  } catch {
    return null;
  }
  return null;
}
var TAOBAO_SHOP_LAYOUT_DETECT_JS = `(() => {
  const path = location.pathname.toLowerCase().replace(/\\/{2,}/g, '/')
  const legacyListPath = /\\/category(?:-\\d+)?\\.htm$/.test(path) || /\\/search\\.htm$/.test(path)
  const productLinkSelector = ${JSON.stringify(LEGACY_PRODUCT_LINK_SELECTOR)}
  const selectLegacyListRoot = ${TAOBAO_SHOP_SELECT_LEGACY_LIST_ROOT_JS}
  const legacyRoot = legacyListPath
    ? selectLegacyListRoot(document, ${JSON.stringify(TAOBAO_SHOP_LEGACY_LIST_ROOT_SELECTORS)}, productLinkSelector)
    : null
  if (legacyRoot) {
    return { layout: 'legacy-pagination', signal: 'legacy-product-list' }
  }

  const explicitModernRoot = Array.from(document.querySelectorAll('[class*="shopProductShelf"],[class*="productShelf"],[class*="ProductShelf"],[class*="cardContainer"]'))
    .find((node) => node.querySelector(productLinkSelector))
  const candidates = Array.from(document.querySelectorAll('main,[class*="item-list"],[class*="ItemList"],[class*="product"],[class*="Product"]')).slice(0, 240)
  const reactManaged = candidates.some((node) => (
    node.querySelectorAll(productLinkSelector).length >= 2 &&
    Object.keys(node).some((key) => key.startsWith('__reactFiber$') || key.startsWith('__reactContainer$'))
  ))
  if (explicitModernRoot || reactManaged) {
    return { layout: 'modern-scroll', signal: explicitModernRoot ? 'modern-shelf-root' : 'react-managed-list' }
  }
  return { layout: 'unknown', signal: 'no-supported-layout-signal' }
})()`;
var TAOBAO_SHOP_READ_LEGACY_PAGINATION_JS = `(listRoot, container, inRecommendationRegion, productLinkSelector) => {
  const textOf = (node) => {
    if (!node) return ''
    const value = node.matches?.('input,textarea,select') ? node.value : ''
    return String(node.innerText || node.textContent || value || node.getAttribute?.('aria-label') || node.getAttribute?.('title') || '').replace(/\\s+/g, ' ').trim()
  }
  const compactTextOf = (node) => textOf(node).replace(/\\s+/g, '')
  const rendered = (node) => {
    if (!node) return false
    const style = getComputedStyle(node)
    const rect = node.getBoundingClientRect()
    return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0
  }
  const markerOf = (node) => [
    node?.id,
    node?.className,
    node?.getAttribute?.('rel'),
    node?.getAttribute?.('aria-label'),
    node?.getAttribute?.('title')
  ].map((value) => String(value || '')).join(' ')
  const directionOf = (node) => {
    const label = compactTextOf(node)
    if (/^(?:\u4E0A\u4E00\u9875|\u4E0A\u9875|previous|prev)(?:<|\u2039|\xAB|\u2190)?$/i.test(label) || /^(?:<|\u2039|\xAB|\u2190)$/.test(label)) return 'previous'
    if (/^(?:\u4E0B\u4E00\u9875|\u4E0B\u9875|next|nextpage)(?:>|\u203A|\xBB|\u2192)?$/i.test(label) || /^(?:>|\u203A|\xBB|\u2192)$/.test(label)) return 'next'
    if (/^\\d{1,5}$/.test(label)) return ''
    const marker = markerOf(node)
    if (/(?:^|[\\s_-])(?:prev|previous|pre)(?:$|[\\s_-])/i.test(marker)) return 'previous'
    if (/(?:^|[\\s_-])next(?:page)?(?:$|[\\s_-])/i.test(marker) || /J_Next|ui-page-(?:s-)?next/i.test(marker)) return 'next'
    return ''
  }
  const counterFromValues = (values) => {
    for (const value of values) {
      const label = String(value || '')
      const matched = label.match(/(?:^|\\D)(\\d{1,5})\\s*[\\/\uFF0F]\\s*(\\d{1,5})(?:\\D|$)/)
        || label.match(/(?:\u7B2C\\s*)?(\\d{1,5})\\s*\u9875?\\s*(?:\u5171|of)\\s*(\\d{1,5})\\s*\u9875?/i)
      if (!matched) continue
      const current = Number(matched[1])
      const total = Number(matched[2])
      if (Number.isInteger(current) && Number.isInteger(total) && current > 0 && total >= current) {
        return { current, total }
      }
    }
    return null
  }
  const counterOf = (node) => {
    if (!node) return null
    const attributeCurrent = Number(
      node.getAttribute?.('data-current-page')
      || node.getAttribute?.('data-page-current')
      || node.getAttribute?.('data-current')
      || 0,
    )
    const attributeTotal = Number(
      node.getAttribute?.('data-total-page')
      || node.getAttribute?.('data-page-count')
      || node.getAttribute?.('data-total-pages')
      || 0,
    )
    if (
      Number.isInteger(attributeCurrent)
      && Number.isInteger(attributeTotal)
      && attributeCurrent > 0
      && attributeTotal >= attributeCurrent
    ) {
      return { current: attributeCurrent, total: attributeTotal }
    }
    for (const child of Array.from(node.querySelectorAll?.('span,em,strong,b,i,label') || [])) {
      const label = textOf(child)
      if (!rendered(child) || label.length > 48) continue
      const counter = counterFromValues([
        label,
        child.getAttribute?.('aria-label'),
        child.getAttribute?.('title'),
        child.getAttribute?.('data-page-info'),
        child.getAttribute?.('data-page')
      ])
      if (counter) return counter
    }
    const label = textOf(node)
    return counterFromValues([
      label.length <= 48 ? label : '',
      node.getAttribute?.('aria-label'),
      node.getAttribute?.('title'),
      node.getAttribute?.('data-page-info'),
      node.getAttribute?.('data-page')
    ])
  }
  const activePageOf = (root) => {
    const selectors = [
      '[aria-current="page"]',
      '.current',
      '.active',
      '.ui-page-current',
      '.page-current',
      '.page-cur',
      '.page-now',
      '.J_Current'
    ]
    for (const selector of selectors) {
      for (const node of root.querySelectorAll(selector)) {
        if (!rendered(node)) continue
        const matched = compactTextOf(node).match(/^\\d{1,5}$/)
        if (matched) return Number(matched[0])
      }
    }
    for (const node of root.querySelectorAll('strong,em,b,span')) {
      if (!rendered(node)) continue
      const matched = compactTextOf(node).match(/^\\d{1,5}$/)
      if (!matched) continue
      const marker = markerOf(node)
      if (/current|active|selected|cur|now/i.test(marker)) return Number(matched[0])
    }
    return 0
  }
  const inferredCurrentPageOf = (root) => {
    const activePage = activePageOf(root)
    if (activePage) return activePage
    const clickablePages = Array.from(root.querySelectorAll('a,button,[role="button"]'))
      .filter(rendered)
      .map((node) => Number(compactTextOf(node)))
      .filter((value) => Number.isInteger(value) && value > 0)
    if (!clickablePages.length) return 0
    const plainPages = Array.from(root.querySelectorAll('span,em,strong,b'))
      .filter((node) => rendered(node) && !node.closest('a,button,[role="button"]'))
      .map((node) => Number(compactTextOf(node)))
      .filter((value) => Number.isInteger(value) && value > 0)
    const distinctPlainPages = Array.from(new Set(plainPages))
    if (distinctPlainPages.length !== 1) return 0
    const current = distinctPlainPages[0]
    return clickablePages.some((value) => Math.abs(value - current) <= Math.max(2, clickablePages.length + 1))
      ? current
      : 0
  }
  const insideMainBoundary = (node) => Boolean(
    node && container && container.contains(node) && !inRecommendationRegion(node, container)
  )
  const controls = Array.from(container?.querySelectorAll?.('a,button,[role="button"],span,em,strong,input') || [])
    .filter((node) => insideMainBoundary(node) && rendered(node))
    .slice(0, 1600)
  const directionalControls = controls.filter((node) => Boolean(directionOf(node)))
  const containerNodes = Array.from(container?.querySelectorAll?.('*') || [])
  const mainProductLinks = Array.from(listRoot?.querySelectorAll?.(productLinkSelector) || [])
    .filter((link) => insideMainBoundary(link))
  const productPositions = mainProductLinks
    .map((link) => containerNodes.indexOf(link))
    .filter((position) => position >= 0)
  const firstProductPosition = productPositions.length ? Math.min(...productPositions) : -1
  const positionOf = (node) => containerNodes.indexOf(node)
  const roleOf = (root) => {
    const position = positionOf(root)
    if (position < 0 || firstProductPosition < 0) return ''
    if (position < firstProductPosition) return 'top'
    if (position > firstProductPosition) return 'bottom'
    return ''
  }
  const insideProductCard = (root) => {
    if (!root || !listRoot?.contains?.(root)) return false
    let current = root?.parentElement
    while (current && current !== listRoot && current !== container) {
      if (mainProductLinks.some((link) => current.contains(link))) return true
      current = current.parentElement
    }
    return false
  }
  const numericControlsOf = (root) => Array.from(root.querySelectorAll('a,button,[role="button"],span,em,strong,b'))
    .filter(rendered)
    .map((node) => Number(compactTextOf(node)))
    .filter((value) => Number.isInteger(value) && value > 0)
  const rootSelectors = [
    '.pagination',
    '.ui-page',
    '.ui-page-s',
    '[class*="pagination"]',
    '[class*="Pagination"]',
    '[class*="pager"]',
    '[class*="Pager"]',
    '[class*="paging"]',
    '[class*="Paging"]',
    '[class*="page-nav"]',
    '[class*="pageNav"]'
  ].join(',')
  const roots = []
  const rememberRoot = (root) => {
    const role = roleOf(root)
    if (!role || !insideMainBoundary(root) || !rendered(root) || roots.includes(root)) return
    if (root.querySelector(productLinkSelector) || insideProductCard(root)) return
    const hasCounter = Boolean(counterOf(root))
    const hasDirection = directionalControls.some((node) => root.contains(node))
    const currentPage = inferredCurrentPageOf(root)
    const numericControls = numericControlsOf(root)
    const hasNumericPager = role === 'bottom' && numericControls.length >= 2 && (hasDirection || currentPage > 0)
    if (!hasCounter && !hasDirection && !currentPage && !hasNumericPager) return
    roots.push(root)
  }
  for (const root of Array.from(container?.querySelectorAll?.(rootSelectors) || [])) rememberRoot(root)
  const structuralSignals = controls.filter((node) => (
    Boolean(directionOf(node)) || /^\\d{1,5}$/.test(compactTextOf(node))
  ))
  for (const signal of structuralSignals) {
    let root = signal.parentElement
    for (let depth = 0; root && root !== container && depth < 5; depth += 1, root = root.parentElement) {
      if (root.querySelector(productLinkSelector) || insideProductCard(root)) continue
      const hasCounter = Boolean(counterOf(root))
      const directionCount = directionalControls.filter((node) => root.contains(node)).length
      const hasDirection = directionCount > 0
      const numericControls = numericControlsOf(root)
      if (hasCounter || directionCount >= 2 || (hasDirection && numericControls.length >= 1) || numericControls.length >= 2) {
        rememberRoot(root)
        break
      }
    }
  }
  const topRoots = roots.filter((root) => roleOf(root) === 'top')
  const nearestBottomRoot = roots
    .filter((root) => roleOf(root) === 'bottom')
    .sort((left, right) => positionOf(left) - positionOf(right))[0] || null
  const paginationRoots = [...topRoots, nearestBottomRoot].filter(Boolean)

  const counters = paginationRoots.map(counterOf).filter(Boolean)
  const activePages = paginationRoots.map(inferredCurrentPageOf).filter((value) => value > 0)
  const currentValues = Array.from(new Set([
    ...counters.map((value) => value.current),
    ...activePages
  ]))
  const totalValues = Array.from(new Set(counters.map((value) => value.total)))
  const conflicting = currentValues.length > 1 || totalValues.length > 1
  const currentPage = conflicting ? 0 : (currentValues[0] || 0)
  const totalPages = conflicting ? 0 : (totalValues[0] || 0)
  return {
    roots: paginationRoots,
    topRoots,
    bottomRoots: nearestBottomRoot ? [nearestBottomRoot] : [],
    currentPage,
    totalPages,
    totalPagesVerified: Boolean(currentPage && totalPages),
    conflicting,
    directionOf,
    textOf,
    rendered
  }
}`;
var TAOBAO_SHOP_LEGACY_PAGINATION_PLAN_JS = `(() => {
  const textOf = (node) => String(node?.innerText || node?.textContent || node?.getAttribute?.('aria-label') || node?.getAttribute?.('title') || '').replace(/\\s+/g, ' ').trim()
  const rendered = (node) => {
    if (!node) return false
    const style = getComputedStyle(node)
    const rect = node.getBoundingClientRect()
    return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0
  }
  const clickable = (node) => rendered(node) && getComputedStyle(node).pointerEvents !== 'none'
  const disabled = (node) => {
    const cls = String(node?.className || '')
    return Boolean(node?.disabled || node?.getAttribute?.('aria-disabled') === 'true' || /(?:^|[\\s_-])disable(?:d)?(?:$|[\\s_-])/i.test(cls))
  }
  const sameShopHref = (raw) => {
    if (!raw || /^javascript:/i.test(raw)) return ''
    try {
      const url = new URL(raw, location.href)
      return url.origin === location.origin ? url.href : ''
    } catch {
      return ''
    }
  }
  const path = location.pathname.toLowerCase().replace(/\\/{2,}/g, '/')
  if (!/\\/(?:category(?:-\\d+)?|search)\\.htm$/.test(path)) {
    return { mode: 'error', reason: '\u8001\u65FA\u94FA\u53EA\u652F\u6301\u5546\u54C1\u5206\u7C7B\u9875\u548C\u5E97\u5185\u641C\u7D22\u9875' }
  }
  const productLinkSelector = ${JSON.stringify(LEGACY_PRODUCT_LINK_SELECTOR)}
  const selectLegacyListRoot = ${TAOBAO_SHOP_SELECT_LEGACY_LIST_ROOT_JS}
  const inRecommendationRegion = ${TAOBAO_SHOP_IS_LEGACY_RECOMMENDATION_JS}
  const listRoot = selectLegacyListRoot(
    document,
    ${JSON.stringify(TAOBAO_SHOP_LEGACY_LIST_ROOT_SELECTORS)},
    productLinkSelector
  )
  if (!listRoot) return { mode: 'error', reason: '\u8001\u65FA\u94FA\u5F53\u524D\u9875\u9762\u6CA1\u6709\u8BC6\u522B\u5230\u5546\u54C1\u4E3B\u5217\u8868' }

  const container = listRoot.closest('#J_ShopSearchResult,#shop-search-list,.shop-hesper-bd') || listRoot.parentElement
  const mainProductLinks = Array.from(listRoot.querySelectorAll(productLinkSelector)).filter((link) => (
    !inRecommendationRegion(link, container)
  ))
  const productCount = new Set(mainProductLinks.map((link) => {
    const href = link.getAttribute('href') || ''
    return href.match(/[?&]id=(\\d+)/)?.[1] || href
  }).filter(Boolean)).size
  const emptyResultPattern = /^(?:\u6682\u65E0\u5546\u54C1|\u6682\u65E0\u5B9D\u8D1D|\u6682\u65E0\u76F8\u5173\u5546\u54C1|\u6682\u65E0\u76F8\u5173\u5B9D\u8D1D|\u6682\u65E0\u7B26\u5408\u6761\u4EF6\u7684\u5546\u54C1|\u6682\u65E0\u7B26\u5408\u6761\u4EF6\u7684\u5B9D\u8D1D|\u6CA1\u6709\u627E\u5230\u76F8\u5173\u5546\u54C1|\u6CA1\u6709\u627E\u5230\u76F8\u5173\u5B9D\u8D1D|\u6CA1\u6709\u627E\u5230\u7B26\u5408\u6761\u4EF6\u7684\u5546\u54C1|\u6CA1\u6709\u627E\u5230\u7B26\u5408\u6761\u4EF6\u7684\u5B9D\u8D1D|\u672A\u627E\u5230\u76F8\u5173\u5546\u54C1|\u672A\u627E\u5230\u76F8\u5173\u5B9D\u8D1D)$/
  const explicitEmpty = productCount === 0 && Array.from(container?.querySelectorAll('div,p,span,li,td') || [])
    .some((node) => emptyResultPattern.test(textOf(node)))
  const readPagination = ${TAOBAO_SHOP_READ_LEGACY_PAGINATION_JS}
  const pagination = readPagination(listRoot, container, inRecommendationRegion, productLinkSelector)
  const paginationRoots = pagination.roots
  const currentPage = pagination.currentPage
  const totalPagesVerified = pagination.totalPagesVerified
  let totalPages = pagination.totalPages
  let pageNumbers = []
  if (!totalPages) {
    pageNumbers = paginationRoots
      .flatMap((root) => Array.from(root.querySelectorAll('a,span,em,strong')))
      .map((node) => Number(textOf(node)))
      .filter((value) => Number.isInteger(value) && value > 0)
    totalPages = pageNumbers.length ? Math.max(...pageNumbers) : 0
  }
  if (explicitEmpty) {
    return {
      mode: 'done',
      currentPage: 1,
      totalPages: 1,
      totalPagesVerified: true,
      completionVerified: true,
      emptyResult: true,
      reason: '\u8001\u65FA\u94FA\u5F53\u524D\u7B5B\u9009\u6CA1\u6709\u5546\u54C1'
    }
  }
  if (!paginationRoots.length) {
    return {
      mode: 'done',
      currentPage: 1,
      totalPages: 1,
      totalPagesVerified: true,
      completionVerified: true,
      reason: '\u8001\u65FA\u94FA\u5546\u54C1\u4E3B\u5217\u8868\u6CA1\u6709\u5206\u9875\u5668\uFF0C\u6309\u5355\u9875\u7ED3\u679C\u5904\u7406'
    }
  }
  if (pagination.conflicting) {
    return { mode: 'error', reason: '\u8001\u65FA\u94FA\u5206\u9875\u5668\u6B63\u5728\u66F4\u65B0\u9875\u7801\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5' }
  }
  if (!currentPage) {
    return { mode: 'error', reason: '\u8001\u65FA\u94FA\u5206\u9875\u5668\u5C1A\u672A\u663E\u793A\u5F53\u524D\u9875\u7801\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5' }
  }

  const expectedNextPage = currentPage + 1
  const hrefFor = (node) => {
    const rawHref = node?.getAttribute?.('href') || ''
    const href = sameShopHref(rawHref)
    if (rawHref && !href && !/^javascript:/i.test(rawHref)) return null
    return href
  }
  const containerNodes = Array.from(container.querySelectorAll('*'))
  const productPositions = mainProductLinks
    .map((link) => containerNodes.indexOf(link))
    .filter((position) => position >= 0)
  const firstProductPosition = productPositions.length ? Math.min(...productPositions) : -1
  const exactNext = (node) => /^(?:\u4E0B\u4E00\u9875|\u4E0B\u9875|next|nextpage|>|\u203A|\xBB|\u2192)$/i.test(textOf(node).replace(/\\s+/g, ''))
  const positionedTopRoots = pagination.topRoots.map((root) => ({ root, position: containerNodes.indexOf(root) }))
  const topPaginationRoot = positionedTopRoots
    .filter((value) => (
      value.position >= 0
      && firstProductPosition >= 0
      && value.position < firstProductPosition
      && !value.root.querySelector(productLinkSelector)
      && Array.from(value.root.querySelectorAll('a,button,[role="button"],span')).some((node) => rendered(node) && exactNext(node))
    ))
    .sort((left, right) => right.position - left.position)[0]?.root || null
  const positionedBottomRoots = pagination.bottomRoots.map((root) => ({ root, position: containerNodes.indexOf(root) }))
  const bottomPaginationRoot = positionedBottomRoots
    .filter((value) => (
      value.position > firstProductPosition
      && firstProductPosition >= 0
      && !value.root.querySelector(productLinkSelector)
    ))
    .sort((left, right) => left.position - right.position)[0]?.root || null
  const topNextControls = topPaginationRoot
    ? Array.from(topPaginationRoot.querySelectorAll('a,button,[role="button"]')).filter((node) => rendered(node) && exactNext(node))
    : []
  const candidate = topNextControls.find((node) => !disabled(node) && clickable(node) && hrefFor(node) != null) || null
  const candidateHref = candidate ? hrefFor(candidate) || '' : ''
  const disabledCandidate = topNextControls.find((node) => disabled(node) || !clickable(node)) || null

  document.querySelectorAll('[data-dabi-shop-first]').forEach((node) => node.removeAttribute('data-dabi-shop-first'))
  let firstPageCandidate = null
  let firstPageHref = ''
  if (currentPage > 1 && bottomPaginationRoot) {
    const firstPageCandidates = Array.from(bottomPaginationRoot.querySelectorAll('a,button,[role="button"]'))
      .filter((node) => textOf(node).replace(/\\s+/g, '') === '1' && rendered(node) && !disabled(node) && clickable(node))
    for (const node of firstPageCandidates) {
      const href = hrefFor(node)
      if (href == null) continue
      firstPageCandidate = node
      firstPageHref = href
      break
    }
  }
  if (firstPageCandidate) firstPageCandidate.setAttribute('data-dabi-shop-first', 'true')
  if (firstPageCandidate) bottomPaginationRoot.setAttribute('data-dabi-shop-first-pager', 'true')
  const firstPageTarget = firstPageCandidate
    ? {
        firstPageSelector: '[data-dabi-shop-first="true"]',
        firstPageScrollSelector: '[data-dabi-shop-first-pager="true"]',
        ...(firstPageHref ? { firstPageHref } : {})
      }
    : {}
  if (totalPagesVerified && totalPages > 0 && currentPage >= totalPages) {
    return { mode: 'done', currentPage, totalPages, totalPagesVerified, completionVerified: true, ...firstPageTarget, reason: '\u8001\u65FA\u94FA\u5DF2\u5230\u6700\u540E\u4E00\u9875' }
  }
  if (candidate) {
    document.querySelectorAll('[data-dabi-shop-next]').forEach((node) => node.removeAttribute('data-dabi-shop-next'))
    document.querySelectorAll('[data-dabi-shop-pager]').forEach((node) => node.removeAttribute('data-dabi-shop-pager'))
    candidate.setAttribute('data-dabi-shop-next', 'true')
    topPaginationRoot.setAttribute('data-dabi-shop-pager', 'true')
    return {
      mode: 'click',
      selector: '[data-dabi-shop-next="true"]',
      scrollSelector: '[data-dabi-shop-pager="true"]',
      ...(candidateHref ? { href: candidateHref } : {}),
      currentPage,
      targetPage: expectedNextPage,
      totalPages,
      totalPagesVerified,
      ...firstPageTarget
    }
  }
  if (totalPagesVerified && totalPages > 0 && currentPage < totalPages) {
    return { mode: 'error', currentPage, totalPages, totalPagesVerified, ...firstPageTarget, reason: '\u8001\u65FA\u94FA\u663E\u793A\u7B2C ' + currentPage + '/' + totalPages + ' \u9875\uFF0C\u4F46\u6CA1\u6709\u8BC6\u522B\u5230\u4E0B\u4E00\u9875' }
  }
  if (disabledCandidate) {
    return { mode: 'done', currentPage, totalPages, totalPagesVerified, completionVerified: true, ...firstPageTarget, reason: '\u8001\u65FA\u94FA\u5DF2\u5230\u6700\u540E\u4E00\u9875' }
  }
  const uniquePageNumbers = Array.from(new Set(pageNumbers))
  if (!totalPagesVerified && currentPage === 1 && uniquePageNumbers.length === 1 && uniquePageNumbers[0] === 1) {
    return { mode: 'done', currentPage, totalPages, totalPagesVerified, completionVerified: true, reason: '\u8001\u65FA\u94FA\u5DF2\u5230\u6700\u540E\u4E00\u9875' }
  }
  return { mode: 'done', currentPage, totalPages, totalPagesVerified, completionVerified: false, ...firstPageTarget, reason: '\u8001\u65FA\u94FA\u5206\u9875\u5668\u6CA1\u6709\u53EF\u9A8C\u8BC1\u7684\u7ED3\u675F\u72B6\u6001' }
})()`;

// packages/tx/taobao/shop/modern/probe.ts
var TAOBAO_SHOP_MODERN_FILTER_STATE_SELECTOR = [
  '[class*="filter"] [class*="active"]',
  '[class*="Filter"] [class*="active"]',
  '[class*="selector"] [class*="selected"]',
  '[class*="Selector"] [class*="selected"]',
  '[class*="crumb"] [class*="selected"]',
  '[class*="Crumb"] [class*="selected"]',
  '[aria-checked="true"]'
].join(",");
var TAOBAO_SHOP_MODERN_MAIN_LIST_SELECTOR = [
  '[class*="shopProductShelf"]',
  '[class*="ShopProductShelf"]',
  '[class*="productShelf"]',
  '[class*="ProductShelf"]',
  '[data-testid*="shop-product"]'
].join(",");
var TAOBAO_SHOP_MODERN_CARD_SELECTOR = [
  "a.shop-item-card[data-item-id]",
  '[class~="shop-item-card"][data-item-id]',
  '[class*="cardContainer"]',
  '[class*="CardContainer"]',
  '[data-testid*="product-card"]',
  '[data-testid*="item-card"]'
].join(",");
var TAOBAO_SHOP_MODERN_MAIN_LIST_JS = `(document) => {
  const rendered = (node) => {
    try {
      for (let current = node, depth = 0; current && depth < 8; depth += 1, current = current.parentElement) {
        const style = getComputedStyle(current)
        if (style.display === 'none' || style.visibility === 'hidden') return false
      }
      return true
    } catch {
      return false
    }
  }
  const explicitRoots = Array.from(document.querySelectorAll(${JSON.stringify(TAOBAO_SHOP_MODERN_MAIN_LIST_SELECTOR)})).filter(rendered)
  const semanticCards = Array.from(document.querySelectorAll('a.shop-item-card[data-item-id],[class~="shop-item-card"][data-item-id]')).filter(rendered)
  const semanticRootCounts = new Map()
  for (const card of semanticCards) {
    const root = card.parentElement
    if (!root) continue
    semanticRootCounts.set(root, (semanticRootCounts.get(root) || 0) + 1)
  }
  let semanticRoot = null
  let semanticRootCount = 0
  for (const [root, count] of semanticRootCounts) {
    if (count > semanticRootCount) {
      semanticRoot = root
      semanticRootCount = count
    }
  }
  if (semanticRootCount < 2) semanticRoot = null
  const sourceFrom = (node) => {
    let best = null
    const remember = (root, value) => {
      if (!Array.isArray(value) || (best && best.itemsCardData.length >= value.length)) return
      best = { root, itemsCardData: value }
    }
    for (const key of Object.keys(node || {})) {
      if (!key.startsWith('__reactFiber$') && !key.startsWith('__reactInternalInstance$') && !key.startsWith('__reactProps$')) continue
      let runtime = node[key]
      if (key.startsWith('__reactProps$')) {
        remember(node, runtime?.itemsCardData)
        continue
      }
      if (runtime?.current) runtime = runtime.current
      let nearestHost = node
      for (let depth = 0; runtime && depth < 8; depth += 1, runtime = runtime.return) {
        if (runtime.stateNode?.nodeType === 1 && runtime.stateNode.contains?.(node)) nearestHost = runtime.stateNode
        for (const props of [runtime.memoizedProps, runtime.pendingProps]) {
          remember(nearestHost, props?.itemsCardData)
        }
      }
    }
    return best
  }
  const resultFrom = (source) => {
    // Only the Provider above this rendered shelf can supply its total. Never
    // search a global store or a neighbouring recommendation component.
    let shelfState = null
    const key = Object.keys(source.root || {}).find((name) => name.startsWith('__reactFiber$') || name.startsWith('__reactInternalInstance$'))
    let fiber = key ? source.root[key] : null
    for (let depth = 0; fiber && depth < 24; depth += 1, fiber = fiber.return) {
      const store = fiber.memoizedProps?.store
      if (typeof store?.getState !== 'function') continue
      const state = store.getState()
      if (!state?.productShelfModel?.shopShelf || !state?.globalDataModel?.shopInfo) continue
      shelfState = state
      break
    }
    return {
      ...source,
      shelfState,
      contextRoot: source.root?.parentElement?.parentElement || source.root,
      rootFound: true,
    }
  }
  const rootCandidates = [semanticRoot, ...explicitRoots].filter(Boolean)
  const cardCountIn = (root) => {
    const cards = []
    if (root.matches?.(${JSON.stringify(TAOBAO_SHOP_MODERN_CARD_SELECTOR)})) cards.push(root)
    cards.push(...Array.from(root.querySelectorAll?.(${JSON.stringify(TAOBAO_SHOP_MODERN_CARD_SELECTOR)}) || []))
    return cards.filter((card) => (
      rendered(card)
      && !card.closest?.('[class*="recommend" i],[class*="guess" i],[data-testid*="recommend" i]')
    )).length
  }
  let explicitRoot = null
  let explicitRootCardCount = 0
  for (const candidate of rootCandidates) {
    const cardCount = cardCountIn(candidate)
    const narrowerAtSameCount = cardCount === explicitRootCardCount && explicitRoot?.contains?.(candidate)
    if (cardCount > explicitRootCardCount || narrowerAtSameCount) {
      explicitRoot = candidate
      explicitRootCardCount = cardCount
    }
  }
  if (!explicitRoot) explicitRoot = explicitRoots[0] || semanticRoot || null
  const primaryCard = Array.from((explicitRoot || document).querySelectorAll(${JSON.stringify(TAOBAO_SHOP_MODERN_CARD_SELECTOR)}))
    .filter(rendered)
    .find((card) => !card.closest?.('[class*="recommend" i],[class*="guess" i],[data-testid*="recommend" i]')) || null
  let source = null
  for (const node of [explicitRoot, primaryCard]) {
    const candidate = sourceFrom(node)
    if (candidate && (!source || candidate.itemsCardData.length > source.itemsCardData.length)) source = candidate
  }
  if (source) return resultFrom(source)
  return {
    root: explicitRoot,
    contextRoot: explicitRoot?.parentElement?.parentElement || explicitRoot,
    itemsCardData: null,
    rootFound: Boolean(explicitRoot),
  }
}`;
var TAOBAO_SHOP_MODERN_REACT_LIST_JS = `(mainList, normalizeItem) => {
  const readList = (value) => {
    if (!Array.isArray(value)) return null
    const items = []
    const seenItems = new Set()
    let validCount = 0
    for (let index = 0; index < value.length; index += 1) {
      const item = normalizeItem(value[index], items.length)
      if (!item) continue
      validCount += 1
      if (seenItems.has(item.itemId)) continue
      seenItems.add(item.itemId)
      items.push(item)
    }
    return validCount === value.length ? items : null
  }
  const root = mainList?.root || null
  const domItemCount = root?.querySelectorAll?.(${JSON.stringify(TAOBAO_SHOP_MODERN_CARD_SELECTOR)}).length || 0
  const items = readList(mainList?.itemsCardData)
  return items
    ? { found: true, rootFound: true, domItemCount, items, totalCount: null }
    : { found: false, rootFound: Boolean(mainList?.rootFound), domItemCount, items: [], totalCount: null }
}`;
var TAOBAO_SHOP_MODERN_BOUND_META_JS = `(mainList, scope) => {
  const state = mainList.shelfState
  if (!state) return { total: null, loading: false }
  const model = state.productShelfModel
  const shelf = model?.shopShelf
  const filters = model?.filterToolsState
  const shop = state.globalDataModel?.shopInfo
  const str = (value) => String(value == null ? '' : value).trim()
  if (!filters || !shop || shelf?.data !== mainList.itemsCardData) return { total: null, loading: true }
  if ((scope.shopId && str(shop.shopId) !== scope.shopId) || (scope.sellerId && str(shop.sellerId) !== scope.sellerId)) return { total: null, loading: true }
  const categoryId = str(filters.catId || '')
  let categoryName = ''
  const queue = [...(Array.isArray(model.categoryTree) ? model.categoryTree : [])]
  for (let visits = 0; queue.length && visits < 1000; visits += 1) {
    const category = queue.shift()
    if (str(category.categoryId) === categoryId) categoryName = str(category.categoryName)
    if (Array.isArray(category.subCategoryInfoList)) queue.push(...category.subCategoryInfoList)
  }
  const order = str(filters.orderType).toLowerCase()
  const direction = str(filters.sortType).toLowerCase()
  const sort = /popular|default/.test(order) ? 'default'
    : /sale|hotsell|uvsum365/.test(order) ? 'sales_desc'
    : /new/.test(order) ? 'new_desc'
    : /price/.test(order) ? (/asc/.test(direction) ? 'price_asc' : /desc|des/.test(direction) ? 'price_desc' : 'price')
    : ''
  const loading = state.loading?.models?.productShelfModel === true
    || str(filters.keyword) !== str(scope.keyword)
    || (categoryId ? !categoryName || categoryName !== str(scope.categoryName) : Boolean(scope.categoryName))
    || Boolean(sort && scope.sort && sort !== scope.sort)
  const total = Number(shelf.totalCnt)
  return {
    loading,
    total: !loading && shelf.totalCnt !== null && shelf.totalCnt !== undefined && shelf.totalCnt !== ''
      && Number.isSafeInteger(total) && total >= mainList.itemsCardData.length ? total : null,
  }
}`;
var TAOBAO_SHOP_MODERN_UI_STATE_JS = `(document, getComputedStyle, textOf, mainListRoot) => {
  const compact = (value) => String(value || '').replace(/\\s+/g, '')
  const allProductsPattern = /^(?:\u5168\u90E8(?:\u5B9D\u8D1D|\u5546\u54C1|\u4EA7\u54C1)|\u6240\u6709(?:\u5B9D\u8D1D|\u5546\u54C1|\u4EA7\u54C1)|\u672C\u5E97\u6240\u6709\u5546\u54C1|\u67E5\u770B\u6240\u6709\u5B9D\u8D1D)$/
  const sortPattern = /^(?:\u7EFC\u5408(?:\u6392\u5E8F)?|\u4EBA\u6C14|\u9500\u91CF|\u65B0\u54C1|\u6536\u85CF|\u4EF7\u683C|\u53E3\u7891)$/
  const ignoredCategoryPattern = /^(?:\u5217\u8868(?:\u6A21\u5F0F)?|\u7F51\u683C(?:\u6A21\u5F0F)?|\u5927\u56FE|\u5C0F\u56FE|\u9996\u9875|\u5E97\u94FA\u9996\u9875|\u5BA2\u670D|\u8D2D\u7269\u8F66|\u641C\u7D22|\u641C\u672C\u5E97|\u641C\u7D22\u5B9D\u8D1D|\u641C\u7D22\u5546\u54C1)$/
  const visibleStyle = (node) => {
    try {
      const style = getComputedStyle(node)
      return style.display !== 'none' && style.visibility !== 'hidden'
        ? style
        : null
    } catch {
      return null
    }
  }
  const rendered = (node) => {
    return Boolean(visibleStyle(node))
  }
  const visuallyActive = (node, allowBold) => {
    if (!node) return false
    const label = textOf(node)
    const candidates = [node]
    if (node.parentElement && textOf(node.parentElement) === label) candidates.push(node.parentElement)
    for (const child of Array.from(node.querySelectorAll?.('span,em,strong') || []).slice(0, 12)) {
      if (textOf(child) === label) candidates.push(child)
    }
    for (const candidate of candidates) {
      const style = visibleStyle(candidate)
      if (!style) continue
      const color = String(style.color || '').match(/\\d+(?:\\.\\d+)?/g) || []
      const background = String(style.backgroundColor || '').match(/\\d+(?:\\.\\d+)?/g) || []
      const warmColor = Number(color[0] || 0) >= 180
        && Number(color[0] || 0) > Number(color[1] || 0) * 1.35
        && Number(color[1] || 0) < 170
        && Number(color[2] || 0) < 140
      const warmBackground = Number(background[0] || 0) >= 235
        && Number(background[1] || 0) >= 210
        && Number(background[1] || 0) < Number(background[0] || 0)
        && Number(background[2] || 0) < Number(background[1] || 0)
      if (warmColor || warmBackground || (allowBold && Number(style.fontWeight) >= 600)) return true
    }
    return false
  }
  const uniqueShortLabels = (root, selector, pattern) => {
    const labels = new Set()
    for (const node of Array.from(root?.querySelectorAll?.(selector) || [])) {
      const label = compact(textOf(node))
      if (label && label.length <= 40 && (!pattern || pattern.test(label))) labels.add(label)
    }
    return labels
  }
  const categoryRoots = []
  const rememberCategoryRoot = (root) => {
    if (root?.querySelectorAll && !categoryRoots.includes(root)) categoryRoots.push(root)
  }
  for (const root of document.querySelectorAll(
    '[role="tree"],.ant-tree,.shop-category,[class*="shopCategory"],[class*="ShopCategory"],[class*="categoryTree"],[class*="CategoryTree"],[class*="cats-tree"],[class*="catsTree"]'
  )) rememberCategoryRoot(root)
  if (!categoryRoots.length) {
    const categoryMarkers = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,dt,a,button,[role="treeitem"],[role="tab"],li,div,p,span,strong')).slice(0, 3000)
    for (const marker of categoryMarkers) {
      const markerLabel = compact(textOf(marker))
      if (markerLabel !== '\u5B9D\u8D1D\u5206\u7C7B' && !allProductsPattern.test(markerLabel)) continue
      let parent = marker.parentElement
      for (let depth = 0; parent && depth < 8; depth += 1, parent = parent.parentElement) {
        const labels = uniqueShortLabels(parent, 'a,button,[role="treeitem"],[role="tab"],li')
        if (labels.size < 2) continue
        rememberCategoryRoot(parent)
        break
      }
    }
  }
  const categoryCandidates = []
  const rememberCategoryCandidate = (node) => {
    if (node && !categoryCandidates.includes(node)) categoryCandidates.push(node)
  }
  for (const node of document.querySelectorAll(
    '[class*="activeCategorize"],[class*="ActiveCategorize"],[class*="activeCategory"],[class*="ActiveCategory"],[class*="active-category"],[class*="active_category"]'
  )) {
    rememberCategoryCandidate(node)
  }
  for (const root of categoryRoots) {
    for (const node of root.querySelectorAll(
      'a,button,[role="treeitem"],[role="tab"],li,.ant-tree-node-selected,[class*="activeCategorize"],[class*="ActiveCategorize"],[class*="activeCategory"],[class*="ActiveCategory"],[class*="active-category"],[class*="active_category"],[aria-selected="true"]'
    )) rememberCategoryCandidate(node)
  }
  let categoryName = ''
  let categoryScore = -1
  for (const node of categoryCandidates) {
    const label = textOf(node)
    const normalized = compact(label)
    if (!normalized || normalized.length > 40 || sortPattern.test(normalized) || ignoredCategoryPattern.test(normalized)) continue
    const explicit = /(?:activeCategorize|activeCategory|active-category|active_category|(?:^|[\\s_-])(?:active|selected|current)(?:[\\s_-]|$))/i.test(String(node.className || ''))
      || String(node.getAttribute?.('aria-selected') || '').toLowerCase() === 'true'
    if (!explicit && !visuallyActive(node, false)) continue
    if (allProductsPattern.test(normalized)) {
      if (categoryScore < 0) categoryName = ''
      continue
    }
    const ariaLevel = Number(node.getAttribute?.('aria-level') || 0)
    let nesting = 0
    for (let parent = node.parentElement; parent && nesting < 20; parent = parent.parentElement) nesting += 1
    const score = ariaLevel * 100 + nesting + (explicit ? 20 : 0)
    if (score >= categoryScore) {
      categoryName = label
      categoryScore = score
    }
  }

  const sortCandidates = []
  const rememberSortCandidate = (node) => {
    if (node && !sortCandidates.includes(node)) sortCandidates.push(node)
  }
  for (const node of mainListRoot?.querySelectorAll(
    '.shop-sort [class*="active"],.shop-sort .selected,.shop-sort .current,.sort-bar [class*="active"],.sort-bar .selected,.sort-bar .current,.sorts [class*="active"],.sorts .selected,.sorts .current,.J_Sort .selected,.J_Sort .current,[class*="Sort"] [class*="active"],[class*="sort"] [aria-selected="true"]'
  ) || []) rememberSortCandidate(node)
  const possibleSortNodes = mainListRoot?.querySelectorAll('a,button,[role="button"],[role="tab"],div,li,p,span,em,strong') || []
  for (const node of Array.from(possibleSortNodes).slice(0, 3000)) {
    if (!sortPattern.test(compact(textOf(node)))) continue
    let group = node.parentElement
    let inSortGroup = false
    for (let depth = 0; group && depth < 4; depth += 1, group = group.parentElement) {
      const labels = uniqueShortLabels(group, 'a,button,[role="button"],[role="tab"],div,li,p,span,em,strong', sortPattern)
      if (labels.size >= 2 && compact(textOf(group)).length <= 100) {
        inSortGroup = true
        break
      }
    }
    if (inSortGroup) rememberSortCandidate(node)
  }
  let sortText = ''
  let sortClass = ''
  let sortDirection = ''
  for (const node of sortCandidates) {
    const label = compact(textOf(node))
    const explicit = /(?:^|[\\s_-])(?:active|selected|current)(?:[\\s_-]|$)/i.test(String(node.className || ''))
      || String(node.getAttribute?.('aria-selected') || '').toLowerCase() === 'true'
    if (!sortPattern.test(label) || (!explicit && !visuallyActive(node, true))) continue
    sortText = label
    sortClass = String(node.className || '')
    if (/\u4EF7\u683C/.test(label)) {
      const descendingArrow = node.querySelector?.('[class*="arrowIconDes"]')
      const opacity = Number.parseFloat(descendingArrow ? getComputedStyle(descendingArrow).opacity : '')
      if (Number.isFinite(opacity)) sortDirection = opacity === 1 ? 'desc' : 'asc'
    }
    break
  }

  const filterLabels = []
  for (const node of mainListRoot?.querySelectorAll(${JSON.stringify(TAOBAO_SHOP_MODERN_FILTER_STATE_SELECTOR)}) || []) {
    const label = textOf(node)
    const normalized = compact(label)
    if (!label || label.length > 80 || sortPattern.test(normalized) || allProductsPattern.test(normalized)) continue
    if (!filterLabels.includes(label)) filterLabels.push(label)
    if (filterLabels.length >= 20) break
  }
  // category.htm \u4E5F\u627F\u8F7D\u5E97\u5185\u641C\u7D22\u3002\u8BFB\u53D6\u5F53\u524D\u8D27\u67B6\u7684\u5DF2\u751F\u6548\u63D0\u793A\uFF0C\u4E0D\u80FD\u628A\u641C\u7D22\u6846
  // \u5C1A\u672A\u63D0\u4EA4\u7684\u6587\u5B57\u6216\u65E7 URL \u53C2\u6570\u5F53\u6210\u5F53\u524D\u7ED3\u679C\u7684\u5173\u952E\u8BCD\u3002
  const searchKeywords = new Set()
  for (const node of Array.from(mainListRoot?.querySelectorAll?.('span,p,div') || []).slice(0, 3000)) {
    if (node.children?.length) continue
    const label = textOf(node)
    const match = label.length <= 256 ? label.match(/^\u5F53\u524D\u641C\u7D22\\s*[:\uFF1A]\\s*(.+)$/) : null
    if (!match) continue
    let visible = true
    for (let parent = node; parent; parent = parent.parentElement) {
      if (!visibleStyle(parent)) { visible = false; break }
      if (parent === mainListRoot) break
    }
    if (visible) searchKeywords.add(match[1].trim())
  }
  const keyword = searchKeywords.size === 1 ? Array.from(searchKeywords)[0] : ''
  return { categoryName, sortText, sortClass, sortDirection, filterLabels, keyword }
}`;
var TAOBAO_SHOP_STATE_FINGERPRINT_JS = `(function(){
  try {
    var text = function(node){ return node ? String(node.innerText || node.textContent || '').replace(/\\s+/g, ' ').trim() : ''; };
    var mainList = (${TAOBAO_SHOP_MODERN_MAIN_LIST_JS})(document);
    var uiState = (${TAOBAO_SHOP_MODERN_UI_STATE_JS})(document, getComputedStyle, text, mainList.contextRoot || mainList.root);
    var list = (${TAOBAO_SHOP_MODERN_REACT_LIST_JS})(mainList, function(raw){
      if (!raw || typeof raw !== 'object') return null;
      if (raw.itemCardData && typeof raw.itemCardData === 'object') raw = raw.itemCardData;
      var itemId = String(raw.itemId || raw.item_id || raw.nid || raw.auctionId || '');
      return /^\\d{5,}$/.test(itemId) ? { itemId: itemId } : null;
    });
    return [location.href, uiState.categoryName, uiState.keyword, uiState.sortText, uiState.sortClass, uiState.sortDirection, uiState.filterLabels.join('|'), list.found, list.domItemCount, mainList.shelfState?.productShelfModel?.shopShelf?.totalCnt ?? '', mainList.shelfState?.loading?.models?.productShelfModel ?? '', list.items.map(function(item){ return item.itemId; }).join(',')].join('::');
  } catch(e) {
    return '';
  }
})()`;
var TAOBAO_SHOP_EXTRACT_JS = `(function(){
  try {
    var str = function(v){ return v == null ? '' : String(v).replace(/\\s+/g, ' ').trim(); };
    var norm = function(u){
      u = str(u);
      if (!u) return '';
      if (u.indexOf('//') === 0) return 'https:' + u;
      if (u.indexOf('http://') === 0) return 'https://' + u.slice(7);
      try { return new URL(u, location.href).toString(); } catch(e) { return ''; }
    };
    var textOf = function(el){ return el ? str(el.innerText || el.textContent || (el.getAttribute && el.getAttribute('title')) || (el.getAttribute && el.getAttribute('aria-label'))) : ''; };
    var mainList = (${TAOBAO_SHOP_MODERN_MAIN_LIST_JS})(document);
    var mainListRoot = mainList.root;
    var mainListContextRoot = mainList.contextRoot || mainListRoot;
    var uiState = (${TAOBAO_SHOP_MODERN_UI_STATE_JS})(document, getComputedStyle, textOf, mainListContextRoot);
    var firstText = function(){
      for (var i=0;i<arguments.length;i++) { var v = str(arguments[i]); if (v) return v; }
      return '';
    };
	    var maybeDecode = function(v){
	      v = str(v);
	      if (!/%[0-9a-f]{2}/i.test(v)) return v;
	      try { return decodeURIComponent(v); } catch(e) { return v; }
	    };
	    var pageSearchKeyword = function(){
	      if (uiState.keyword) return str(uiState.keyword);
	      if (!/\\/search\\.htm$/.test(location.pathname.toLowerCase())) return '';
	      var inputs = document.querySelectorAll('input');
	      var matched = null;
	      var matchedScore = 0;
	      for (var inputIndex=0;inputIndex<inputs.length;inputIndex++) {
	        var input = inputs[inputIndex];
	        var type = str(input.getAttribute('type')).toLowerCase();
	        if (type && type !== 'text' && type !== 'search') continue;
	        var container = input.closest && input.closest('form') || input.parentElement;
	        var contextText = textOf(container).slice(0, 180);
	        var marker = [
	          input.getAttribute && input.getAttribute('placeholder'),
	          input.getAttribute && input.getAttribute('aria-label'),
	          input.getAttribute && input.getAttribute('name'),
	          contextText
	        ].map(str).join(' ');
	        var score = 0;
	        if (/\u5F53\u524D\u7ED3\u679C|\u5E97\u5185|\u672C\u5E97|\u641C\u7D22\u5B9D\u8D1D|\u641C\u7D22\u5546\u54C1/.test(marker)) score += 4;
	        if (/\u641C\u672C\u5E97|\u641C\u7D22\u5E97\u94FA|\u672C\u5E97\u641C\u7D22/.test(contextText)) score += 3;
	        if (/(?:^|\\s)(?:keyword|q|query)(?:\\s|$)/i.test(marker)) score += 1;
	        if (/\u641C\u5929\u732B|\u641C\u6DD8\u5B9D/.test(contextText) && !/\u641C\u672C\u5E97|\u5E97\u5185|\u672C\u5E97/.test(contextText)) score = 0;
	        if (score > matchedScore) {
	          matched = input;
	          matchedScore = score;
	        }
	      }
	      return str(matched && matched.value);
	    };
	    var idFromUrl = function(u){
	      try { return new URL(norm(u) || u, location.href).searchParams.get('id') || ''; } catch(e) { return ''; }
	    };
	    var usableItemTitle = function(value){
	      value = str(value);
	      if (!value || value.length > 512) return '';
	      var compact = value.replace(/\\s+/g, '');
	      if (/^(?:[<>\u2039\u203A\xAB\xBB\u2190\u2192]+|\u4E0A\u4E00\u9875|\u4E0B\u4E00\u9875|\u4E0A\u4E00\u4E2A|\u4E0B\u4E00\u4E2A|\u67E5\u770B\u8BE6\u60C5|\u5546\u54C1\u8BE6\u60C5)$/.test(compact)) return '';
	      return value;
	    };
		    var priceNumber = function(v){
		      v = str(v).replace(/[,\xA5\uFFE5\\s]/g, '');
		      if (!/^\\d{1,8}(?:\\.\\d{1,2})?$/.test(v)) return null;
		      var n = Number(v);
		      return isFinite(n) ? n : null;
		    };
    var maybeItem = function(raw, index){
      if (!raw || typeof raw !== 'object') return null;
      if (raw.itemCardData && typeof raw.itemCardData === 'object') raw = raw.itemCardData;
      var itemId = firstText(raw.itemId, raw.item_id, raw.nid, raw.auctionId, raw.id);
      var detailUrl = firstText(raw.detailUrl, raw.itemUrl, raw.item_url, raw.auctionURL, raw.url, raw.href);
      if (!itemId) itemId = idFromUrl(detailUrl);
      if (!itemId) return null;
      if (!/^\\d{5,}$/.test(String(itemId))) return null;
	      var title = usableItemTitle(firstText(raw.title, raw.raw_title, raw.itemTitle, raw.name, raw.shortTitle));
      var itemPic = raw.itemPic && typeof raw.itemPic === 'object' ? raw.itemPic : {};
      var promotionList = Array.isArray(raw.benefitPointList) ? raw.benefitPointList.map(function(item){ return firstText(item && item.text, item && item.title); }).filter(Boolean).join(' ') : '';
	      return {
        itemId: itemId,
        title: title,
        detailUrl: norm(detailUrl) || ('https://item.taobao.com/item.htm?id=' + itemId),
        mainImage: norm(firstText(raw.mainImage, raw.picUrl, raw.pic_url, raw.pic_path, raw.img, raw.image, itemPic.src)),
	        price: null,
	        sales: firstText(raw.sales, raw.sold, raw.realSales, raw.view_sales, raw.saleCount, raw.saleNum, raw.vagueSold365),
	        vagueSold365: firstText(raw.vagueSold365),
        promotion: firstText(raw.promotion, raw.promotionText, raw.activity, raw.tag, promotionList),
        rankIndex: index + 1
	      };
	    };
    var findInObject = function(root, keys, limit){
      var queue = [root], seen = [], visits = 0;
      while (queue.length && visits++ < limit) {
        var obj = queue.shift();
        if (!obj || typeof obj !== 'object') continue;
        if (seen.indexOf(obj) >= 0) continue;
        seen.push(obj);
        for (var k=0;k<keys.length;k++) {
          var v = obj[keys[k]];
          if (v != null && str(v)) return v;
        }
        var names = Object.keys(obj).slice(0, 80);
        for (var i=0;i<names.length;i++) {
          var child = obj[names[i]];
          if (child && typeof child === 'object') queue.push(child);
        }
      }
      return '';
    };
    var roots = [
      window.__ICE_APP_CONTEXT__,
      window.__INITIAL_STATE__,
      window.__STORE_DATA__,
      window.__INIT_DATA__,
      window.__PAGE_DATA__,
      window.__shopData,
      window.g_config,
      window.shop_config,
      window.Shop
    ].filter(function(v){ return v && typeof v === 'object'; });
    var shopName = '';
    var shopId = '';
    var sellerId = '';
    var logo = '';
    var avatar = '';
    var fansCount = '';
    var itemCount = '';
    for (var r=0;r<roots.length;r++) {
      shopName = shopName || str(findInObject(roots[r], ['shopName','shop_name','storeName','sellerName','nickName','nick'], 600));
      shopId = shopId || str(findInObject(roots[r], ['shopId','shop_id'], 600));
      sellerId = sellerId || str(findInObject(roots[r], ['sellerId','seller_id','userId','user_id'], 600));
      itemCount = itemCount || str(findInObject(roots[r], ['itemCount','auctionCount','goodsCount'], 600));
    }
    var sp = new URLSearchParams(location.search);
    shopId = shopId || str(sp.get('shop_id') || sp.get('shopId'));
    sellerId = sellerId || str(sp.get('seller_id') || sp.get('sellerId') || sp.get('userId'));
    var shopNameSelectors = [
      '.shop-name',
      '.slogo-shopname',
	      '[class*="shopName"]',
	      '[class*="ShopName"]',
	      '[class*="storeName"]',
	      '[class*="StoreName"]'
	    ];
    for (var sn=0;sn<shopNameSelectors.length && !shopName;sn++) shopName = textOf(document.querySelector(shopNameSelectors[sn]));
    if (!shopName) shopName = str(document.title).replace(/[-_].*$/, '').replace(/\u6DD8\u5B9D\u7F51|\u5929\u732B|Tmall|\u9996\u9875|\u5E97\u94FA/g, '').trim();
	    var logoEl = document.querySelector('.shop-logo img,[class*="shopLogo"] img,[class*="ShopLogo"] img');
    logo = logo || norm(logoEl && (logoEl.getAttribute('data-src') || logoEl.getAttribute('src')));
    avatar = avatar || logo;
    var firstShortText = function(nodes, accept, maxLen){
      var best = '';
      Array.prototype.forEach.call(nodes, function(el){
        var t = textOf(el);
        if (!t || t.length > maxLen || !accept(t)) return;
        if (!best || t.length < best.length) best = t;
      });
      return best;
    };
	    if (!fansCount) {
	      fansCount = firstShortText(document.querySelectorAll('span,em,div,a'), function(t){ return /\\d/.test(t) && /(?:\u7C89\u4E1D|\u5173\u6CE8)/.test(t) && !/\u8D2D\u7269\u8F66|\u5BA2\u670D|\u9996\u9875|\u5B9D\u8D1D/.test(t); }, 40);
	    }
	    var shopTags = [];
	    var shopTagSeen = {};
	    var shopTagNodes = document.querySelectorAll('[class*="shopTag"],[class*="ShopTag"],[class*="storeTag"],[class*="StoreTag"],[class*="shopLabel"],[class*="ShopLabel"]');
	    for (var tagIndex=0;tagIndex<shopTagNodes.length && shopTags.length<12;tagIndex++) {
	      var tag = textOf(shopTagNodes[tagIndex]);
	      if (!tag || tag.length>40 || shopTagSeen[tag] || /\u9996\u9875|\u5BA2\u670D|\u8D2D\u7269\u8F66|\u6536\u85CF|\u641C\u7D22/.test(tag)) continue;
	      shopTagSeen[tag] = 1;
	      shopTags.push(tag);
	    }
	    var scores = [];
	    var scoreSeen = {};
	    var scoreLabels = ['\u7EFC\u5408\u4F53\u9A8C','\u5B9D\u8D1D\u8D28\u91CF','\u7269\u6D41\u901F\u5EA6','\u670D\u52A1\u4FDD\u969C','\u5B9D\u8D1D\u63CF\u8FF0','\u63CF\u8FF0\u76F8\u7B26','\u5356\u5BB6\u670D\u52A1','\u670D\u52A1\u6001\u5EA6','\u7269\u6D41\u670D\u52A1','\u53D1\u8D27\u901F\u5EA6'];
	    var addShopScore = function(title, score, level){
	      title = str(title);
	      score = str(score);
	      level = str(level);
	      if (!title || !/^[0-5](?:\\.\\d{1,2})?$/.test(score) || scoreSeen[title]) return;
	      scoreSeen[title] = 1;
	      scores.push({ title: title, score: score, level: level });
	    };
	    var collectShopScores = function(value){
	      value = str(value);
	      if (!value || value.length > 160) return;
	      for (var scoreLabelIndex=0;scoreLabelIndex<scoreLabels.length && scores.length<10;scoreLabelIndex++) {
	        var label = scoreLabels[scoreLabelIndex];
	        var labelIndex = value.indexOf(label);
	        if (labelIndex < 0) continue;
	        var tail = value.slice(labelIndex + label.length, labelIndex + label.length + 24);
	        var scoreMatch = tail.match(/(?:^|[^0-9])([0-5](?:\\.\\d{1,2})?)(?:[^0-9]|$)/);
	        if (!scoreMatch) continue;
	        var levelMatch = tail.match(/(?:\u9AD8\u4E8E|\u4F4E\u4E8E|\u6301\u5E73|\u8F83\u9AD8|\u8F83\u4F4E|\u9AD8|\u4F4E|\u2191|\u2193)/);
	        addShopScore(label, scoreMatch[1], levelMatch ? levelMatch[0] : '');
	      }
	    };
	    var scoreText = textOf(document.body).slice(0, 12000);
	    collectShopScores(scoreText.slice(0, 4000));
	    if (!scores.length) {
	      var compactHeaderScore = '';
	      var compactHeaderNodes = document.querySelectorAll('header,div,ul,dl');
	      for (var compactScoreIndex=0;compactScoreIndex<compactHeaderNodes.length && compactScoreIndex<1600;compactScoreIndex++) {
	        var compactText = textOf(compactHeaderNodes[compactScoreIndex]);
	        if (
	          compactText.length < 8 ||
	          compactText.length > 100 ||
	          !/\u5B9D\u8D1D/.test(compactText) ||
	          !/\u670D\u52A1/.test(compactText) ||
	          !/\u7269\u6D41/.test(compactText)
	        ) continue;
	        var compactScores = compactText.match(/[0-5](?:\\.\\d{1,2})/g) || [];
	        if (compactScores.length < 3) continue;
	        if (!compactHeaderScore || compactText.length < compactHeaderScore.length) compactHeaderScore = compactText;
	      }
	      if (compactHeaderScore) {
	        var headerScores = compactHeaderScore.match(/[0-5](?:\\.\\d{1,2})/g) || [];
	        var headerLevels = compactHeaderScore.match(/[\u2191\u2193]/g) || [];
	        addShopScore('\u5B9D\u8D1D', headerScores[0], headerLevels[0] || '');
	        addShopScore('\u670D\u52A1', headerScores[1], headerLevels[1] || '');
	        addShopScore('\u7269\u6D41', headerScores[2], headerLevels[2] || '');
	      }
	    }
	    var scoreNodes = document.querySelectorAll('[class*="score"],[class*="Score"],[class*="evaluate"],[class*="Evaluate"],span,em,p,li,div');
	    for (var scoreNodeIndex=0;scoreNodeIndex<scoreNodes.length && scoreNodeIndex<1600 && scores.length<10;scoreNodeIndex++) {
	      collectShopScores(textOf(scoreNodes[scoreNodeIndex]));
	    }
		    var looksLikeSortOrPager = function(t){ return /\u7EFC\u5408\u6392\u5E8F|\u9500\u91CF|\u65B0\u54C1|\u6536\u85CF|\u4EF7\u683C|\u53E3\u7891|\u5E97\u94FAVIP\u5546\u54C1|\u5927\u56FE|\u5C0F\u56FE|\u4E0A\u4E00\u9875|\u4E0B\u4E00\u9875|<|>/.test(t); };
	    if (!itemCount) {
		      itemCount = firstShortText(document.querySelectorAll('span,em,div,a'), function(t){ return /\\d/.test(t) && /(?:\u5546\u54C1|\u5B9D\u8D1D)/.test(t) && !looksLikeSortOrPager(t) && !/\u8D2D\u7269\u8F66|\u5DF2\u4E70\u5230|\u5DF2\u5356\u51FA|\u6DD8\u5B9D\u7F51\u9996\u9875|\u5343\u725B|\u5E2E\u52A9\u4E2D\u5FC3|\u5546\u54C1\u641C\u7D22\u9875|\u672C\u5E97\u5171\u6709|\u5168\u5E97\u5546\u54C1\u5BFC\u51FA|\u88AB\u52A0\u8D2D|\u56DE\u5934\u5BA2|\u4E0B\u5355|\u8BC4\u4EF7|\u8FD1\\d/.test(t); }, 50);
	    }
		    var categories = [];
		    var catSeen = {};
		    var categoryLinkSelector = 'a[href*="category"],a[href*="catId"],a[href*="shop/search"],a[href*="search.htm"]';
		    var categorySidebarRoots = [];
		    var rememberCategorySidebarRoot = function(root){
		      if (!root || !root.querySelectorAll || categorySidebarRoots.indexOf(root) >= 0) return;
		      categorySidebarRoots.push(root);
		    };
		    var knownCategorySidebarRoots = document.querySelectorAll('[role="tree"],.ant-tree,.shop-category,[class*="shopCategory"],[class*="ShopCategory"],[class*="categoryTree"],[class*="CategoryTree"],[class*="cats-tree"],[class*="catsTree"]');
		    for (var knownCategoryRootIndex=0;knownCategoryRootIndex<knownCategorySidebarRoots.length;knownCategoryRootIndex++) {
		      rememberCategorySidebarRoot(knownCategorySidebarRoots[knownCategoryRootIndex]);
		    }
		    var categoryHeadingNodes = document.querySelectorAll('h1,h2,h3,h4,h5,dt,div,p,span,strong');
		    for (var categoryHeadingIndex=0;categoryHeadingIndex<categoryHeadingNodes.length;categoryHeadingIndex++) {
		      if (textOf(categoryHeadingNodes[categoryHeadingIndex]).replace(/\\s+/g, '') !== '\u5B9D\u8D1D\u5206\u7C7B') continue;
		      var categoryHeadingParent = categoryHeadingNodes[categoryHeadingIndex].parentElement;
		      for (var categoryHeadingDepth=0;categoryHeadingParent && categoryHeadingDepth<8;categoryHeadingDepth++,categoryHeadingParent=categoryHeadingParent.parentElement) {
		        if (categoryHeadingParent.querySelectorAll('a,button,[role="treeitem"],li').length < 2) continue;
		        rememberCategorySidebarRoot(categoryHeadingParent);
		        break;
		      }
		    }
		    var categorySidebarNodes = function(selector){
		      var nodes = [];
		      for (var categoryRootIndex=0;categoryRootIndex<categorySidebarRoots.length;categoryRootIndex++) {
		        var categoryRoot = categorySidebarRoots[categoryRootIndex];
		        if (categoryRoot.matches && categoryRoot.matches(selector) && nodes.indexOf(categoryRoot) < 0) nodes.push(categoryRoot);
		        var matches = categoryRoot.querySelectorAll(selector);
		        for (var categoryMatchIndex=0;categoryMatchIndex<matches.length;categoryMatchIndex++) {
		          if (nodes.indexOf(matches[categoryMatchIndex]) < 0) nodes.push(matches[categoryMatchIndex]);
		        }
		      }
		      return nodes;
		    };
		    var isCategoryNavigationLink = function(link, label){
		      if (/^(?:\u4E0A\u4E00\u9875|\u4E0B\u4E00\u9875|\u9996\u9875|\u5C3E\u9875|\u786E\u5B9A|\u641C\u7D22|\u7EFC\u5408(?:\u6392\u5E8F)?|\u4EBA\u6C14|\u9500\u91CF|\u65B0\u54C1|\u4EF7\u683C|\u6536\u85CF|\u53E3\u7891|\u5217\u8868(?:\u6A21\u5F0F)?|\u7F51\u683C(?:\u6A21\u5F0F)?|\u5927\u56FE|\u5C0F\u56FE)$/.test(str(label))) return false;
		      return !(link.closest && link.closest('.pagination,.ui-page,.shop-sort,.sort-bar,.sorts,.J_Sort,[class*="Pagination"],[class*="pagination"]'));
		    };
		    var catLinks = categorySidebarNodes(categoryLinkSelector);
    for (var c=0;c<catLinks.length && categories.length<120;c++) {
      var ca = catLinks[c];
      var name = textOf(ca);
      if (!name || name.length > 40 || /\u767B\u5F55|\u9000\u51FA|\u53CD\u9988|\u6536\u85CF|\u5BA2\u670D|\u8D2D\u7269\u8F66|\u5DF2\u4E70\u5230|\u5DF2\u5356\u51FA|\u6DD8\u5B9D\u7F51\u9996\u9875|\u7F51\u9875\u65E0\u969C\u788D|\u5343\u725B|\u5E2E\u52A9\u4E2D\u5FC3/.test(name)) continue;
      var cu = norm(ca.href);
      try {
        var cup = new URL(cu);
        if (cup.hostname !== location.hostname) continue;
      } catch(e) {}
      if (!isCategoryNavigationLink(ca, name)) continue;
      var ck = name + '|' + cu;
      if (catSeen[ck]) continue;
      catSeen[ck] = 1;
      categories.push({ categoryId: '', name: name, url: cu, level: 0 });
    }
    var assets = [];
    var assetSeen = {};
    var imgs = document.querySelectorAll('img');
    for (var im=0;im<imgs.length && assets.length<80;im++) {
      var src = norm(imgs[im].getAttribute('data-src') || imgs[im].getAttribute('src'));
      if (!src || assetSeen[src]) continue;
      var w = imgs[im].naturalWidth || Number(imgs[im].getAttribute('width')) || 0;
      var h = imgs[im].naturalHeight || Number(imgs[im].getAttribute('height')) || 0;
      var alt = str(imgs[im].getAttribute('alt'));
      if (/logo|icon|sprite|avatar/i.test(src) && !/banner|activity|shop|\u5E97/i.test(alt)) continue;
      if (w && h && (w < 120 || h < 60)) continue;
      assetSeen[src] = 1;
      assets.push(src);
	    }
	    var path = location.pathname.toLowerCase();
	    shopName = maybeDecode(shopName);
		    var keyword = pageSearchKeyword();
		    var categoryId = '';
		    var categoryName = str(uiState.categoryName);
		    var activeSortText = str(uiState.sortText);
		    var sort = '';
		    if (/\u4EBA\u6C14/.test(activeSortText)) sort = 'popularity_desc';
		    else if (/\u9500\u91CF/.test(activeSortText)) sort = 'sales_desc';
		    else if (/\u65B0\u54C1/.test(activeSortText)) sort = 'new_desc';
		    else if (/\u6536\u85CF/.test(activeSortText)) sort = 'collect_desc';
		    else if (/\u53E3\u7891/.test(activeSortText)) sort = 'reputation_desc';
		    else if (/\u4EF7\u683C/.test(activeSortText)) {
		      sort = uiState.sortDirection === 'asc' ? 'price_asc' : uiState.sortDirection === 'desc' ? 'price_desc' : 'price';
		    } else if (/\u7EFC\u5408/.test(activeSortText)) sort = 'default';
		    var priceValue = function(names){
		      for (var priceIndex=0;priceIndex<names.length;priceIndex++) {
		        var inputs = mainListContextRoot ? mainListContextRoot.querySelectorAll('input[name="' + names[priceIndex] + '"]') : [];
		        for (var inputIndex=0;inputIndex<inputs.length;inputIndex++) {
		          var input = inputs[inputIndex];
		          var inputStyle = getComputedStyle(input);
		          if (inputStyle.display === 'none' || inputStyle.visibility === 'hidden') continue;
		          var number = priceNumber(input.value);
		          if (number != null) return number;
		        }
		      }
		      return null;
		    };
		    var priceMin = priceValue(['priceMin','start_price','minPrice','lowPrice','startPrice']);
		    var priceMax = priceValue(['priceMax','end_price','maxPrice','highPrice','endPrice']);
		    var filterTags = [];
		    var filterSeen = {};
		    var addFilterTag = function(value){
		      value = str(value);
		      if (!value || value.length > 80 || filterSeen[value] || /^(?:\u7EFC\u5408(?:\u6392\u5E8F)?|\u4EBA\u6C14|\u9500\u91CF|\u65B0\u54C1|\u6536\u85CF|\u4EF7\u683C|\u53E3\u7891|\u5168\u90E8|\u6240\u6709\u5206\u7C7B)$/.test(value)) return;
		      filterSeen[value] = 1;
		      filterTags.push(value);
		    };
		    var activeFilters = Array.isArray(uiState.filterLabels) ? uiState.filterLabels : [];
		    for (var activeFilterIndex=0;activeFilterIndex<activeFilters.length && filterTags.length<20;activeFilterIndex++) addFilterTag(activeFilters[activeFilterIndex]);
		    var filterTag = filterTags.join(' | ');
			    var pageType = keyword || /\\/search\\.htm$/.test(path)
			      ? 'search'
			      : categoryId || categoryName || /\\/category(?:-\\d+)?\\.htm$/.test(path)
		        ? 'category'
		        : 'home';
		    var primaryList = (${TAOBAO_SHOP_MODERN_REACT_LIST_JS})(mainList, maybeItem);
		    var boundMeta = (${TAOBAO_SHOP_MODERN_BOUND_META_JS})(mainList, { shopId: shopId, sellerId: sellerId, keyword: keyword, categoryName: categoryName, sort: sort });
		    var items = primaryList.items;
		    var listTextRoot = mainListRoot || document;
		    var currentPage = 1;
		    var pageSize = items.length || null;
		    var exhaustedText = firstShortText(listTextRoot.querySelectorAll('span,em,div,p'), function(value){
		      return /^(?:\u6CA1\u6709\u66F4\u591A\u5546\u54C1|\u6CA1\u6709\u66F4\u591A\u5B9D\u8D1D|\u6CA1\u6709\u66F4\u591A\u4E86|\u5DF2\u7ECF\u5230\u5E95\u5566|\u5168\u90E8\u52A0\u8F7D\u5B8C\u6210|\u6682\u65E0\u66F4\u591A\u5546\u54C1|\u6682\u65E0\u66F4\u591A\u5B9D\u8D1D)$/.test(value);
		    }, 30);
		    var emptyText = items.length === 0
		      ? firstShortText(listTextRoot.querySelectorAll('div,p,span'), function(value){
		          return /^(?:\u6682\u65E0\u5546\u54C1|\u6682\u65E0\u5B9D\u8D1D|\u6682\u65E0\u76F8\u5173\u5546\u54C1|\u6682\u65E0\u76F8\u5173\u5B9D\u8D1D|\u6CA1\u6709\u627E\u5230\u76F8\u5173\u5546\u54C1|\u6CA1\u6709\u627E\u5230\u76F8\u5173\u5B9D\u8D1D)$/.test(value);
		        }, 40)
		      : '';
		    var diagnostics = (!shopId && !sellerId) ? ['\u672A\u4ECE\u9875\u9762\u72B6\u6001\u8BFB\u53D6\u5230 shopId/sellerId,\u4EC5 DOM \u515C\u5E95\u53EF\u80FD\u4E0D\u8DB3\u3002'] : [];
		    if (primaryList.found && items.length === 0 && primaryList.domItemCount > 0) diagnostics.push('source-mismatch:true');
		    else if (primaryList.found) diagnostics.push('source:react-main-list');
		    else if (primaryList.domItemCount > 0) diagnostics.push('source-mismatch:true');
		    else if (primaryList.rootFound) diagnostics.push('list-loading:true');
		    else diagnostics.push('main-list-missing:true');
		    if (boundMeta.loading) diagnostics.push('scope-loading:true');
		    if (!boundMeta.loading && ((primaryList.found && boundMeta.total === 0) || emptyText)) diagnostics.push('empty:true');
		    if (!boundMeta.loading && exhaustedText) diagnostics.push('exhausted:true');
		    return {
      shopName: shopName,
      shopId: shopId,
      sellerId: sellerId,
      platform: location.hostname.indexOf('tmall.hk') >= 0 ? 'tmallhk' : location.hostname.indexOf('tmall.com') >= 0 ? 'tmall' : 'taobao',
      shopUrl: location.href,
      avatar: avatar,
	      logo: logo,
	      fansCount: fansCount,
	      shopTags: shopTags,
	      scores: scores,
	      itemCount: itemCount,
	      totalItemCount: boundMeta.total,
	      categories: categories,
	      pageType: pageType,
	      pageLayout: 'modern-scroll',
	      keyword: keyword,
      categoryId: categoryId,
      categoryName: categoryName,
	      sort: sort,
	      priceMin: priceMin,
	      priceMax: priceMax,
	      filterTag: filterTag,
	      currentPage: currentPage,
	      pageSize: pageSize,
		      visibleCount: items.length,
		      visibleItems: items,
		      priceSource: '',
		      homepageAssets: pageType === 'home' ? assets : [],
		      diagnostics: diagnostics
	    };
  } catch (e) {
    return null;
  }
})()`;

// packages/tx/taobao/search/card-category-injection.ts
var CATEGORY_MARKER_ATTR = "data-openclaw-taobao-search-category";
var CATEGORY_FULL_ATTR = "data-openclaw-taobao-category-full";
var CATEGORY_STATE_ATTR = "data-openclaw-taobao-category-state";
var CATEGORY_STYLE_ID = "openclaw-taobao-search-category-style";
var CATEGORY_TOOLTIP_ID = "openclaw-taobao-search-category-tooltip";
var CATEGORY_RUNTIME_KEY = "__openclawTaobaoSearchCategoryUi";
var TAOBAO_SEARCH_CATEGORY_SIGNAL_PREFIX = "__openclaw_taobao_search_category_ui__:";
function cleanItemId(value) {
  return typeof value === "string" && /^\d{1,32}$/.test(value.trim()) ? value.trim() : "";
}
function cleanCategoryPath(value) {
  if (typeof value !== "string") return "";
  const rawPath = value.trim().slice(0, 1024);
  if (!rawPath) return "";
  return rawPath.split(/\s*(?:>|›|»)\s*/u).map((part) => part.trim()).filter(Boolean).join(" > ");
}
function taobaoSearchCategoryLeafName(categoryPath) {
  const fullPath = cleanCategoryPath(categoryPath);
  if (!fullPath) return "";
  return fullPath.split(" > ").map((part) => part.trim()).filter(Boolean).at(-1) || fullPath;
}
function taobaoSearchCategoryPlaceholder() {
  return "\u67E5\u8BE2\u4E2D\u2026";
}
function taobaoSearchCategoryCardEntries(items) {
  const entries = [];
  const seen = /* @__PURE__ */ new Set();
  for (const item of items ?? []) {
    const itemId = cleanItemId(item?.itemId);
    if (!itemId || seen.has(itemId)) continue;
    seen.add(itemId);
    const fullText = cleanCategoryPath(item.categoryPath);
    const state = fullText ? "loaded" : item.categoryState === "missing" ? "missing" : "loading";
    entries.push({
      itemId,
      displayText: fullText ? taobaoSearchCategoryLeafName(fullText) : state === "missing" ? "\u672A\u67E5\u8BE2\u5230\u7C7B\u76EE" : taobaoSearchCategoryPlaceholder(),
      fullText,
      state
    });
  }
  return entries;
}
function buildTaobaoSearchCategoryCardInjection(items, options = {}) {
  const entries = taobaoSearchCategoryCardEntries(items);
  if (!entries.length && !options.discoverFromDom) return null;
  return `(() => {
    const entries = ${JSON.stringify(entries)};
    const discoverFromDom = ${options.discoverFromDom === true};
    const surface = ${JSON.stringify(options.surface ?? "search")};
    const markerAttr = ${JSON.stringify(CATEGORY_MARKER_ATTR)};
    const fullCategoryAttr = ${JSON.stringify(CATEGORY_FULL_ATTR)};
    const categoryStateAttr = ${JSON.stringify(CATEGORY_STATE_ATTR)};
    const styleId = ${JSON.stringify(CATEGORY_STYLE_ID)};
    const tooltipId = ${JSON.stringify(CATEGORY_TOOLTIP_ID)};
    const ensureStyle = () => {
      const css = [
        '.oc-taobao-search-category__column { display: flex !important; flex-direction: column; }',
        '.oc-taobao-search-category__shop-card { display: flex !important; flex-direction: column; align-self: stretch !important; }',
        '.oc-taobao-search-category__shop-card > .oc-taobao-search-category { margin: auto 0 0; }',
        '.oc-taobao-search-category__legacy-card { padding-bottom: 0 !important; }',
        '.oc-taobao-search-category__legacy-card > .oc-taobao-search-category { position: relative; clear: both; float: none !important; margin-top: 28px; }',
        '.oc-taobao-search-category__legacy-category-card > .oc-taobao-search-category { width: 100%; margin-right: 0; margin-bottom: 0; margin-left: 0; }',
        '.oc-taobao-search-category__legacy-search-card { padding-bottom: 5px !important; }',
        '.oc-taobao-search-category__legacy-search-card > .oc-taobao-search-category { width: auto; margin-right: 5px; margin-bottom: 0; margin-left: 5px; }',
        '.oc-taobao-search-category { unicode-bidi: isolate; --oc-category-accent: #ff5000; --oc-category-surface: rgba(31, 31, 51, 0.08); --oc-category-surface-hover: rgba(31, 31, 51, 0.12); box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; flex: 0 0 40px; width: 100%; min-height: 40px; margin: auto 0 0; padding: 4px 8px; border: 0; border-radius: 8px; background: var(--oc-category-surface) !important; color: rgba(9, 9, 10, 0.48); font-family: "PingFang SC", "Microsoft YaHei", sans-serif; font-size: 12px; line-height: 16px; font-weight: 400; letter-spacing: normal; text-decoration: none; text-indent: 0; transition: background 140ms ease; }',
        '.oc-taobao-search-category__column > [class*="doubleCardWrapper"]:has([class*="cardBottomButtons"]) + .oc-taobao-search-category { visibility: hidden; pointer-events: none; }',
        '.oc-taobao-search-category:hover { background: var(--oc-category-surface-hover) !important; }',
        '.oc-taobao-search-category *, .oc-taobao-search-category *::before, .oc-taobao-search-category *::after { box-sizing: border-box; }',
        '.oc-taobao-search-category__content { display: grid; grid-template-columns: max-content minmax(0, 1fr); column-gap: 0; row-gap: 0; min-width: 0; }',
        '.oc-taobao-search-category__row { display: contents; }',
        '.oc-taobao-search-category__label { display: flex; align-items: center; justify-content: space-between; height: 16px; padding-right: 4px; color: rgba(9, 9, 10, 0.48); font-size: 12px; font-weight: 400; line-height: 16px; white-space: nowrap; }',
        '.oc-taobao-search-category__data { display: flex; align-items: center; gap: 0; min-width: 0; height: 16px; }',
        '.oc-taobao-search-category__item-id, .oc-taobao-search-category__value { flex: 0 1 auto; min-width: 0; overflow: hidden; font-weight: 400; white-space: nowrap; text-overflow: ellipsis; }',
        '.oc-taobao-search-category__item-id { color: rgba(9, 9, 10, 0.48); font-variant-numeric: tabular-nums; }',
        '.oc-taobao-search-category__item-id { cursor: pointer; }',
        '.oc-taobao-search-category__value { color: var(--oc-category-accent); }',
        '.oc-taobao-search-category[data-openclaw-taobao-category-state="loaded"] .oc-taobao-search-category__value { cursor: pointer; }',
        '.oc-taobao-search-category[data-openclaw-taobao-category-state="loading"] .oc-taobao-search-category__value, .oc-taobao-search-category[data-openclaw-taobao-category-state="missing"] .oc-taobao-search-category__value { color: #999; font-weight: 400; }',
        '.oc-taobao-search-category__copy { position: relative; display: inline-flex; flex: 0 0 16px; align-items: center; justify-content: center; min-width: 16px; min-height: 16px; width: 16px; height: 16px; margin: 0 0 0 2px; padding: 0; border: 0; border-radius: 4px; appearance: none; -webkit-appearance: none; background: transparent; color: rgba(9, 9, 10, 0.48); font: inherit; font-size: 12px; line-height: 16px; cursor: pointer; vertical-align: middle; transition: background 120ms ease, color 120ms ease, transform 120ms ease; }',
        '.oc-taobao-search-category__copy svg { width: 12px; height: 12px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }',
        '.oc-taobao-search-category__copy:hover { background: rgba(0, 0, 0, 0.04); color: rgba(9, 9, 10, 0.48); }',
        '.oc-taobao-search-category__copy:active { transform: translateY(1px); }',
        '.oc-taobao-search-category__copy:focus-visible { outline: 2px solid var(--oc-category-accent); outline-offset: 2px; }',
        '.oc-taobao-search-category__copy:disabled { visibility: hidden; pointer-events: none; }',
        '.oc-taobao-search-category__copy[data-copy-state="success"] { background: transparent; color: var(--oc-category-accent); }',
        '.oc-taobao-search-category__copy[data-copy-state="success"] .oc-taobao-search-category__copy-icon { display: none; }',
        '.oc-taobao-search-category__copy[data-copy-state="success"] .oc-taobao-search-category__check-icon { display: block; }',
        '.oc-taobao-search-category__check-icon { display: none; }',
        '.oc-taobao-search-category__copy[data-copy-state="error"] { background: rgba(0, 0, 0, 0.04); color: rgba(9, 9, 10, 0.48); }',
        '.oc-taobao-search-category-tooltip { unicode-bidi: isolate; position: fixed; z-index: 2147483647; display: block; width: max-content; max-width: min(324px, calc(100vw - 16px)); padding: 8px; border: 0; border-radius: 8px; background: #1f1f1f; box-shadow: 0 4px 8px 0 rgb(0 0 0 / 0.12); color: white; font-family: "PingFang SC", "Microsoft YaHei", sans-serif; font-size: 12px; line-height: 16px; font-weight: 400; overflow-wrap: anywhere; pointer-events: none; opacity: 0; visibility: hidden; transform: translateY(2px); transition: opacity 100ms ease, transform 100ms ease, visibility 100ms ease; }',
        '.oc-taobao-search-category-tooltip[data-visible="true"] { opacity: 1; visibility: visible; transform: translateY(0); }'
      ].join('');
      let style = document.getElementById(styleId);
      if (!style) {
        style = document.createElement('style');
        style.id = styleId;
        (document.head || document.documentElement).appendChild(style);
      }
      if (style.textContent !== css) style.textContent = css;
    };
    const ensureTooltip = () => {
      let tooltip = document.getElementById(tooltipId);
      if (!tooltip) {
        tooltip = document.createElement('span');
        tooltip.id = tooltipId;
        tooltip.className = 'oc-taobao-search-category-tooltip';
        tooltip.setAttribute('role', 'tooltip');
        tooltip.setAttribute('aria-hidden', 'true');
        (document.body || document.documentElement).appendChild(tooltip);
      }
      return tooltip;
    };
    const hideCategoryTooltip = () => {
      const tooltip = document.getElementById(tooltipId);
      if (!tooltip) return;
      tooltip.removeAttribute('data-visible');
      tooltip.setAttribute('aria-hidden', 'true');
    };
    const showCategoryTooltip = (root, value) => {
      const fullCategory = root.getAttribute(fullCategoryAttr) || '';
      if (!fullCategory) return;
      const tooltip = ensureTooltip();
      tooltip.textContent = fullCategory;
      tooltip.removeAttribute('data-visible');
      tooltip.style.left = '8px';
      tooltip.style.top = '8px';
      const anchorRect = value.getBoundingClientRect();
      const tooltipRect = tooltip.getBoundingClientRect();
      const viewportWidth = Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
      const viewportHeight = Math.max(document.documentElement.clientHeight || 0, window.innerHeight || 0);
      const gap = 6;
      const anchorCenter = anchorRect.left + anchorRect.width / 2;
      const centeredLeft = anchorCenter - tooltipRect.width / 2;
      const left = Math.max(8, Math.min(centeredLeft, viewportWidth - tooltipRect.width - 8));
      let top = anchorRect.top - tooltipRect.height - gap;
      if (top < 8) top = Math.min(anchorRect.bottom + gap, viewportHeight - tooltipRect.height - 8);
      tooltip.style.left = Math.round(left) + 'px';
      tooltip.style.top = Math.max(8, Math.round(top)) + 'px';
      tooltip.setAttribute('aria-hidden', 'false');
      tooltip.setAttribute('data-visible', 'true');
    };
    const bindCategoryTooltip = (root, value) => {
      if (!value || value.getAttribute('data-tooltip-bound') === '1') return;
      value.setAttribute('data-tooltip-bound', '1');
      value.addEventListener('mouseenter', () => showCategoryTooltip(root, value));
      value.addEventListener('mouseleave', hideCategoryTooltip);
      value.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        const button = root.querySelector('.oc-taobao-search-category__copy--category');
        if (button && !button.disabled) button.click();
      });
    };
    const bindItemIdCopy = (root, value) => {
      if (!value || value.getAttribute('data-copy-target-bound') === '1') return;
      value.setAttribute('data-copy-target-bound', '1');
      value.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        const button = root.querySelector('.oc-taobao-search-category__copy--item-id');
        if (button && !button.disabled) button.click();
      });
    };
    const ensureCategoryContent = (root) => {
      const obsoleteIcon = root.querySelector('.oc-taobao-search-category__icon');
      if (obsoleteIcon) obsoleteIcon.remove();
      if (!root.querySelector('.oc-taobao-search-category__data')) {
        const previousItemIdText = root.querySelector('.oc-taobao-search-category__item-id')?.textContent || '';
        const previousCategoryText = root.querySelector('.oc-taobao-search-category__value')?.textContent || '';
        root.innerHTML = '<span class="oc-taobao-search-category__content"><span class="oc-taobao-search-category__row"><span class="oc-taobao-search-category__label"></span><span class="oc-taobao-search-category__data"><span class="oc-taobao-search-category__item-id"></span></span></span><span class="oc-taobao-search-category__row oc-taobao-search-category__row--category"><span class="oc-taobao-search-category__label"></span><span class="oc-taobao-search-category__data"><span class="oc-taobao-search-category__value"></span></span></span></span>';
        root.querySelector('.oc-taobao-search-category__item-id').textContent = previousItemIdText;
        root.querySelector('.oc-taobao-search-category__value').textContent = previousCategoryText;
      }
      const itemIdValue = root.querySelector('.oc-taobao-search-category__item-id');
      const itemIdData = itemIdValue && itemIdValue.parentElement;
      const itemIdLabel = itemIdData && itemIdData.previousElementSibling;
      if (itemIdLabel && itemIdLabel.getAttribute('data-label-layout') !== 'item-id-whole') {
        itemIdLabel.textContent = '\u5546\u54C1ID:';
        itemIdLabel.setAttribute('data-label-layout', 'item-id-whole');
        itemIdLabel.setAttribute('aria-label', '\u5546\u54C1ID:');
      }
      const categoryValue = root.querySelector('.oc-taobao-search-category__value');
      const categoryData = categoryValue && categoryValue.parentElement;
      const categoryLabel = categoryData && categoryData.previousElementSibling;
      if (categoryLabel && categoryLabel.getAttribute('data-label-layout') !== 'category-aligned') {
        categoryLabel.innerHTML = '<span>\u7C7B</span><span>\u76EE:</span>';
        categoryLabel.setAttribute('data-label-layout', 'category-aligned');
        categoryLabel.setAttribute('aria-label', '\u7C7B\u76EE:');
      }
    };
    const copyText = async (text) => {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        return;
      }
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      (document.body || document.documentElement).appendChild(textarea);
      textarea.focus();
      textarea.select();
      const copied = typeof document.execCommand === 'function' && document.execCommand('copy');
      textarea.remove();
      if (!copied) throw new Error('copy failed');
    };
    const bindCopyButton = (root, kind) => {
      const isItemId = kind === 'item-id';
      const value = root.querySelector(isItemId
        ? '.oc-taobao-search-category__item-id'
        : '.oc-taobao-search-category__value');
      const row = value && value.parentElement;
      if (!row) return null;
      const modifierClass = 'oc-taobao-search-category__copy--' + kind;
      const idleTitle = isItemId ? '\u590D\u5236\u5546\u54C1ID' : '\u590D\u5236\u5B8C\u6574\u7C7B\u76EE';
      let button = row.querySelector('.' + modifierClass) || row.querySelector('.oc-taobao-search-category__copy');
      if (!button) {
        button = document.createElement('button');
        button.type = 'button';
        button.className = 'oc-taobao-search-category__copy';
      }
      button.classList.add(modifierClass);
      button.setAttribute('aria-label', idleTitle);
      if (!button.hasAttribute('data-copy-state')) button.setAttribute('title', idleTitle);
      if (!button.querySelector('.oc-taobao-search-category__copy-icon') || !button.querySelector('.oc-taobao-search-category__check-icon')) {
        button.innerHTML = '<svg class="oc-taobao-search-category__copy-icon" aria-hidden="true" viewBox="0 0 24 24"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></svg><svg class="oc-taobao-search-category__check-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"></path></svg>';
      }
      if (button.parentElement !== row) row.appendChild(button);
      if (button.getAttribute('data-copy-bound') === '1') return button;
      button.setAttribute('data-copy-bound', '1');
      button.addEventListener('click', async (event) => {
        event.preventDefault();
        event.stopPropagation();
        const text = isItemId
          ? root.getAttribute(markerAttr) || ''
          : root.getAttribute(fullCategoryAttr) || '';
        if (!text) return;
        try {
          await copyText(text);
          button.setAttribute('data-copy-state', 'success');
          button.setAttribute('title', '\u5DF2\u590D\u5236');
        } catch (_) {
          button.setAttribute('data-copy-state', 'error');
          button.setAttribute('title', '\u590D\u5236\u5931\u8D25');
        }
        if (button.__ocCopyTimer) clearTimeout(button.__ocCopyTimer);
        button.__ocCopyTimer = setTimeout(() => {
          button.removeAttribute('data-copy-state');
          button.setAttribute('title', idleTitle);
        }, 1200);
      });
      return button;
    };
    const itemIdFromHref = (href) => {
      try {
        const url = new URL(href, location.href);
        const id = url.searchParams.get('id') || url.searchParams.get('itemId') || url.searchParams.get('item_id');
        return id && /^\\d{1,32}$/.test(id) ? id : '';
      } catch (_) {
        const match = String(href || '').match(/[?&](?:id|itemId|item_id)=(\\d{1,32})(?:[&#]|$)/);
        return match ? match[1] : '';
      }
    };
    const cardWrapperSelector = '[class*="doubleCardWrapper"]';
    const cardFallbackSelector = [
      '[class*="DoubleCard"]',
      '[class*="itemCard"]',
      '[class*="ItemCard"]'
    ].join(',');
    const columnSelector = '.tbpc-col.search-content-col';
    const searchListSelectors = [
      'div[class^="Content--contentInner"]',
      'div[class^="contentInner--"]',
      '#content_items_wrapper',
      '#pageContent div[class^="content--"]'
    ];
    const searchListRoot = surface === 'search'
      ? searchListSelectors.map((selector) => document.querySelector(selector)).find(Boolean)
      : null;
    const mountByColumn = new WeakMap();
    const mountForSearchLink = (link) => {
      const card = link.closest(cardWrapperSelector) || link.closest(cardFallbackSelector);
      if (!card || !searchListRoot.contains(card) || !card.querySelector('img')) return null;
      const column = card.closest(columnSelector) || card.parentElement;
      if (!column || !searchListRoot.contains(column)) return null;
      const existing = mountByColumn.get(column);
      if (existing) return existing;
      const mount = { card, column };
      mountByColumn.set(column, mount);
      return mount;
    };
    const mountsByItemId = new Map();
    const orderedMounts = [];
    const seenColumns = new Set();
    let activeShopSurfaceRoot = null;
    if (surface === 'shop-legacy') {
      const legacyProductLinkSelector = 'a[href*="item.taobao.com/item.htm"],a[href*="detail.tmall.com/item.htm"],a[href*="item.htm?id="]';
      const pagePath = location.pathname.toLowerCase().replace(/\\/{2,}/g, '/');
      const legacyCategoryPath = /\\/category(?:-\\d+)?\\.htm$/.test(pagePath);
      const legacyListPath = legacyCategoryPath || /\\/search\\.htm$/.test(pagePath);
      const selectLegacyListRoot = ${TAOBAO_SHOP_SELECT_LEGACY_LIST_ROOT_JS};
      const inLegacyRecommendationRegion = ${TAOBAO_SHOP_IS_LEGACY_RECOMMENDATION_JS};
      const legacyRoot = legacyListPath
        ? selectLegacyListRoot(document, ${JSON.stringify(TAOBAO_SHOP_LEGACY_LIST_ROOT_SELECTORS)}, legacyProductLinkSelector)
        : null;
      const legacyBoundary = legacyRoot && (legacyRoot.closest('#J_ShopSearchResult,#shop-search-list,.shop-hesper-bd') || legacyRoot);
      activeShopSurfaceRoot = legacyRoot;
      const legacyPriceSelector = '.c-price,.item-price,.sale-price,.J_TPrice,[data-price],[itemprop="price"],[class*="price"],[class*="Price"]';
      const legacyCardItemIds = (card) => {
        const itemIds = new Set();
        if (!card || !card.querySelectorAll) return itemIds;
        for (const cardLink of Array.from(card.querySelectorAll(legacyProductLinkSelector))) {
          const itemId = itemIdFromHref(cardLink.getAttribute('href') || cardLink.href || '');
          if (itemId) itemIds.add(itemId);
        }
        return itemIds;
      };
      const findLegacyProductCard = (link) => {
        const structuralCard = link.closest('li,dl,[class~="item"],[class*="item-card"],[class*="ItemCard"]');
        if (
          structuralCard && structuralCard !== legacyRoot && legacyRoot.contains(structuralCard) &&
          structuralCard.querySelector('img') && structuralCard.querySelector(legacyPriceSelector) &&
          legacyCardItemIds(structuralCard).size <= 1
        ) return structuralCard;
        let node = link;
        for (let depth = 0; node && depth < 9; depth += 1, node = node.parentElement) {
          if (node === legacyRoot) break;
          if (!node.querySelector || !node.querySelector('img') || !node.querySelector(legacyPriceSelector)) continue;
          if (legacyCardItemIds(node).size <= 1) return node;
        }
        return null;
      };
      if (legacyRoot) {
        for (const link of Array.from(legacyRoot.querySelectorAll(legacyProductLinkSelector))) {
          if (inLegacyRecommendationRegion(link, legacyBoundary)) continue;
          const linkedItemId = itemIdFromHref(link.getAttribute('href') || link.href || '');
          if (!linkedItemId) continue;
          const card = findLegacyProductCard(link);
          if (!card || inLegacyRecommendationRegion(card, legacyBoundary)) continue;
          const mount = {
            card,
            column: card,
            insideCard: true,
            legacyCard: true,
            legacyLayout: legacyCategoryPath ? 'category' : 'search'
          };
          if (!mountsByItemId.has(linkedItemId)) mountsByItemId.set(linkedItemId, mount);
          if (!seenColumns.has(card)) {
            seenColumns.add(card);
            orderedMounts.push(mount);
          }
        }
      }
    } else if (surface === 'shop-modern') {
      const shopPrimaryCardSelector = 'a.shop-item-card[data-item-id],[class~="shop-item-card"][data-item-id],[class*="doubleCardWrapper"]';
      const shopFallbackCardSelector = [
        '[class*="cardContainer"]',
        '[class*="CardContainer"]',
        '[class*="DoubleCard"]',
        '[class*="itemCard"]',
        '[class*="ItemCard"]',
        '[data-testid*="product-card"]',
        '[data-testid*="item-card"]'
      ].join(',');
      const probedList = (${TAOBAO_SHOP_MODERN_MAIN_LIST_JS})(document);
      const probedRoot = probedList && probedList.root;
      const probedItemIdList = [];
      const seenProbedItemIds = new Set();
      for (const item of Array.isArray(probedList && probedList.itemsCardData) ? probedList.itemsCardData : []) {
        const itemId = String(item && (item.itemId || item.itemCardData && item.itemCardData.itemId) || '').trim();
        if (!/^\\d{1,32}$/.test(itemId) || seenProbedItemIds.has(itemId)) continue;
        seenProbedItemIds.add(itemId);
        probedItemIdList.push(itemId);
      }
      const probedItemIds = new Set(probedItemIdList);
      const reactItemIdIn = (value) => {
        const queue = [value];
        const seen = new Set();
        for (let visits = 0; queue.length && visits < 80; visits += 1) {
          const current = queue.shift();
          if (!current || typeof current !== 'object' || seen.has(current)) continue;
          seen.add(current);
          const item = current.itemCardData && typeof current.itemCardData === 'object'
            ? current.itemCardData
            : current;
          const itemId = String(item.itemId || item.item_id || item.nid || item.auctionId || '').trim();
          if (/^\\d{1,32}$/.test(itemId)) return itemId;
          for (const child of [current.itemCardData, current.props, current.data, current.item, current.auction, current.children]) {
            if (Array.isArray(child)) queue.push(...child.slice(0, 80));
            else if (child && typeof child === 'object') queue.push(child);
          }
        }
        return '';
      };
      const reactItemIdFromCard = (card) => {
        for (const key of Object.keys(card || {})) {
          if (!key.startsWith('__reactFiber$') && !key.startsWith('__reactInternalInstance$') && !key.startsWith('__reactProps$')) continue;
          let runtime = card[key];
          if (key.startsWith('__reactProps$')) {
            const itemId = reactItemIdIn(runtime);
            if (itemId) return itemId;
            continue;
          }
          if (runtime && runtime.current) runtime = runtime.current;
          for (let depth = 0; runtime && depth < 3; depth += 1, runtime = runtime.return) {
            const itemId = reactItemIdIn(runtime.memoizedProps) || reactItemIdIn(runtime.pendingProps);
            if (itemId) return itemId;
          }
        }
        return '';
      };
      const allShopCards = [];
      const seenShopCards = new Set();
      for (const image of Array.from(probedRoot ? probedRoot.querySelectorAll('img') : [])) {
        const card = image.closest(shopPrimaryCardSelector) || image.closest(shopFallbackCardSelector);
        if (!card || !probedRoot.contains(card) || seenShopCards.has(card)) continue;
        if (card.closest('[class*="recommend" i],[class*="guess" i],[data-testid*="recommend" i]')) continue;
        seenShopCards.add(card);
        allShopCards.push(card);
      }
      const shopRoot = probedRoot;
      activeShopSurfaceRoot = shopRoot;
      if (shopRoot) {
        for (let cardIndex = 0; cardIndex < allShopCards.length; cardIndex += 1) {
          const card = allShopCards[cardIndex];
          if (!shopRoot.contains(card)) continue;
          const links = card.matches('a[href]') ? [card] : [];
          links.push(...Array.from(card.querySelectorAll('a[href]')));
          const linkedItemId = String(card.getAttribute('data-item-id') || '').trim() ||
            links.map((link) => itemIdFromHref(link.getAttribute('href') || link.href || '')).find(Boolean) ||
            reactItemIdFromCard(card) ||
            (allShopCards.length === probedItemIdList.length ? probedItemIdList[cardIndex] : '') || '';
          if (!linkedItemId || (probedItemIds.size && !probedItemIds.has(linkedItemId))) continue;
          const mount = { card, column: card, insideCard: true };
          if (!mountsByItemId.has(linkedItemId)) mountsByItemId.set(linkedItemId, mount);
          if (!seenColumns.has(card)) {
            seenColumns.add(card);
            orderedMounts.push(mount);
          }
        }
      }
    } else if (searchListRoot) {
      for (const link of Array.from(searchListRoot.querySelectorAll('a[href]'))) {
        const mount = mountForSearchLink(link);
        if (!mount) continue;
        const linkedItemId = itemIdFromHref(link.getAttribute('href') || link.href || '');
        if (linkedItemId) {
          const current = mountsByItemId.get(linkedItemId);
          if (!current || link === mount.card || link.querySelector('img')) mountsByItemId.set(linkedItemId, mount);
        }
        if (!seenColumns.has(mount.column)) {
          seenColumns.add(mount.column);
          orderedMounts.push(mount);
        }
      }
    }
    const readFiberItemIds = () => {
      const reactFiberKey = (element) => {
        if (!element) return '';
        const keys = Object.keys(element);
        for (let i = keys.length - 1; i >= 0; i -= 1) {
          if (keys[i].indexOf('__reactFiber$') === 0) return keys[i];
        }
        return '';
      };
      const itemIdOf = (raw) => {
        if (!raw || typeof raw !== 'object') return '';
        const value = raw.item_id != null
          ? raw.item_id
          : raw.itemId != null
            ? raw.itemId
            : raw.auctionId != null
              ? raw.auctionId
              : raw.nid != null
                ? raw.nid
                : raw.item_id_str;
        const itemId = value == null ? '' : String(value).trim();
        return /^\\d{1,32}$/.test(itemId) ? itemId : '';
      };
      const flattenFiberData = (value, out, depth) => {
        if (!value || depth > 8) return out;
        if (Array.isArray(value)) {
          for (const child of value) flattenFiberData(child, out, depth + 1);
          return out;
        }
        if (typeof value === 'object') {
          if (value.props && value.props.data && typeof value.props.data === 'object') out.push(value.props.data);
          flattenFiberData(value.props && value.props.children, out, depth + 1);
          flattenFiberData(value.children, out, depth + 1);
        }
        return out;
      };
      for (const selector of searchListSelectors) {
        const container = document.querySelector(selector);
        if (!container || !searchListRoot.contains(container)) continue;
        const key = reactFiberKey(container);
        if (!key) continue;
        const fiber = container[key];
        const props = fiber && fiber.memoizedProps;
        const roots = Array.isArray(props && props.children)
          ? props.children
          : props && props.children ? [props.children] : [];
        const ids = [];
        const seen = new Set();
        for (const raw of flattenFiberData(roots, [], 0)) {
          const itemId = itemIdOf(raw);
          if (!itemId || seen.has(itemId)) continue;
          seen.add(itemId);
          ids.push(itemId);
        }
        if (ids.length) return ids;
      }
      return [];
    };
    const fiberItemIds = searchListRoot ? readFiberItemIds() : [];
    if (orderedMounts.length && fiberItemIds.length) {
      const fiberIndexById = new Map(fiberItemIds.map((itemId, index) => [itemId, index]));
      const offsetCounts = new Map();
      for (let mountIndex = 0; mountIndex < orderedMounts.length; mountIndex += 1) {
        const mount = orderedMounts[mountIndex];
        for (const [itemId, knownMount] of mountsByItemId) {
          if (knownMount !== mount || !fiberIndexById.has(itemId)) continue;
          const offset = fiberIndexById.get(itemId) - mountIndex;
          offsetCounts.set(offset, (offsetCounts.get(offset) || 0) + 1);
        }
      }
      let preferredOffset = 0;
      let preferredCount = 0;
      for (const [offset, count] of offsetCounts) {
        if (count > preferredCount) {
          preferredOffset = offset;
          preferredCount = count;
        }
      }
      for (let mountIndex = 0; mountIndex < orderedMounts.length; mountIndex += 1) {
        const itemId = fiberItemIds[mountIndex + preferredOffset];
        if (itemId && !mountsByItemId.has(itemId)) mountsByItemId.set(itemId, orderedMounts[mountIndex]);
      }
    }
    const targetEntries = entries.length || !discoverFromDom
      ? entries
      : Array.from(mountsByItemId.keys()).map((itemId) => ({
          itemId,
          displayText: '\u67E5\u8BE2\u4E2D\u2026',
          fullText: '',
          state: 'loading'
        }));
    if (targetEntries.length) ensureStyle();
    let injected = 0;
    let mounted = 0;
    const activeShopCards = new Set(orderedMounts.map((mount) => mount.card));
    for (const entry of targetEntries) {
      const mount = mountsByItemId.get(entry.itemId);
      if (!mount) continue;
      mounted += 1;
      const directChildren = Array.from(mount.column.children || []);
      let root = directChildren.find((child) => child.hasAttribute && child.hasAttribute(markerAttr)) ||
        mount.card.querySelector('[' + markerAttr + ']');
      if (!root) {
        root = document.createElement('span');
        root.className = 'oc-taobao-search-category';
        root.setAttribute(markerAttr, entry.itemId);
        injected += 1;
      }
      if (mount.insideCard) {
        const previousParent = root.parentElement;
        if (previousParent && previousParent !== mount.card) {
          previousParent.classList.remove('oc-taobao-search-category__shop-card');
          previousParent.classList.remove('oc-taobao-search-category__legacy-card');
          previousParent.classList.remove('oc-taobao-search-category__legacy-category-card');
          previousParent.classList.remove('oc-taobao-search-category__legacy-search-card');
        }
        if (mount.legacyCard) {
          mount.card.classList.remove('oc-taobao-search-category__shop-card');
          mount.card.classList.add('oc-taobao-search-category__legacy-card');
          mount.card.classList.toggle('oc-taobao-search-category__legacy-category-card', mount.legacyLayout === 'category');
          mount.card.classList.toggle('oc-taobao-search-category__legacy-search-card', mount.legacyLayout === 'search');
        } else {
          mount.card.classList.remove('oc-taobao-search-category__legacy-card');
          mount.card.classList.remove('oc-taobao-search-category__legacy-category-card');
          mount.card.classList.remove('oc-taobao-search-category__legacy-search-card');
          mount.card.classList.add('oc-taobao-search-category__shop-card');
        }
        if (root.parentElement !== mount.card || root !== mount.card.lastElementChild) mount.card.appendChild(root);
      } else {
        mount.column.classList.add('oc-taobao-search-category__column');
      }
      if (!mount.insideCard && mount.card.parentElement === mount.column && mount.card.nextElementSibling !== root) {
        mount.card.insertAdjacentElement('afterend', root);
      } else if (!mount.insideCard && root.parentElement !== mount.column) {
        mount.column.appendChild(root);
      }
      const previousItemId = root.getAttribute(markerAttr) || '';
      const itemChanged = previousItemId !== entry.itemId;
      if (itemChanged) {
        root.setAttribute(markerAttr, entry.itemId);
        root.removeAttribute(fullCategoryAttr);
        root.removeAttribute(categoryStateAttr);
      }
      ensureCategoryContent(root);
      const itemIdValue = root.querySelector('.oc-taobao-search-category__item-id');
      if (itemIdValue && itemIdValue.textContent !== entry.itemId) itemIdValue.textContent = entry.itemId;
      bindItemIdCopy(root, itemIdValue);
      const value = root.querySelector('.oc-taobao-search-category__value');
      bindCategoryTooltip(root, value);
      const currentState = root.getAttribute(categoryStateAttr) || '';
      const preserveResolved = entry.state === 'loading' && !itemChanged &&
        (currentState === 'loaded' || currentState === 'missing');
      if (!preserveResolved) {
        root.setAttribute(categoryStateAttr, entry.state);
        if (entry.fullText) root.setAttribute(fullCategoryAttr, entry.fullText);
        else root.removeAttribute(fullCategoryAttr);
        if (value && value.textContent !== entry.displayText) value.textContent = entry.displayText;
        if (value) {
          if (entry.fullText) value.setAttribute('aria-label', entry.fullText);
          else value.removeAttribute('aria-label');
          value.removeAttribute('title');
        }
      }
      const itemIdButton = bindCopyButton(root, 'item-id');
      const categoryButton = bindCopyButton(root, 'category');
      const fullCategory = root.getAttribute(fullCategoryAttr) || '';
      if (itemIdButton) itemIdButton.disabled = !entry.itemId;
      if (categoryButton) {
        categoryButton.disabled = !fullCategory || root.getAttribute(categoryStateAttr) !== 'loaded';
        if (!categoryButton.disabled && !categoryButton.hasAttribute('data-copy-state')) {
          categoryButton.setAttribute('title', '\u590D\u5236\u5B8C\u6574\u7C7B\u76EE');
        }
      }
      if (root.hasAttribute('title')) root.removeAttribute('title');
    }
    if (activeShopSurfaceRoot) {
      for (const staleRoot of Array.from(activeShopSurfaceRoot.querySelectorAll('[' + markerAttr + ']'))) {
        const belongsToActiveCard = Array.from(activeShopCards).some((card) => card.contains(staleRoot));
        if (belongsToActiveCard) continue;
        const staleParent = staleRoot.parentElement;
        staleRoot.remove();
        if (staleParent && !staleParent.querySelector('[' + markerAttr + ']')) {
          staleParent.classList.remove('oc-taobao-search-category__shop-card');
          staleParent.classList.remove('oc-taobao-search-category__legacy-card');
          staleParent.classList.remove('oc-taobao-search-category__legacy-category-card');
          staleParent.classList.remove('oc-taobao-search-category__legacy-search-card');
        }
      }
    }
    return { injected, mounted, matched: targetEntries.length, itemIds: targetEntries.map((entry) => entry.itemId) };
  })()`;
}
function buildTaobaoSearchCategoryCardRuntimeInstall() {
  const renderSource = buildTaobaoSearchCategoryCardInjection(void 0, { discoverFromDom: true });
  if (!renderSource) throw new Error("taobao search category renderer is unavailable");
  return `(function(){
    try {
      var key = ${JSON.stringify(CATEGORY_RUNTIME_KEY)};
      var previous = window[key];
      if (previous && previous.stop) previous.stop();
      var disposed = false;
      var signalPrefix = ${JSON.stringify(TAOBAO_SEARCH_CATEGORY_SIGNAL_PREFIX)};
      var lastSignalKey = '';
      var render = function(){
        if (disposed) return;
        try {
          var result = ${renderSource};
          var itemIds = result && Array.isArray(result.itemIds) ? result.itemIds : [];
          var signalKey = itemIds.join(',');
          if (signalKey && signalKey !== lastSignalKey) {
            lastSignalKey = signalKey;
            console.info(signalPrefix + JSON.stringify({ itemIds: itemIds }));
          } else if (!signalKey) {
            lastSignalKey = '';
          }
          return result;
        } catch (_) { return null; }
      };
      render();
      var timer = setInterval(render, 1000);
      window[key] = {
        stop: function(){
          disposed = true;
          clearInterval(timer);
        }
      };
      return true;
    } catch (_) {
      return false;
    }
  })()`;
}
function buildTaobaoSearchCategoryCardRuntimeStop() {
  return `(function(){
    try {
      var key = ${JSON.stringify(CATEGORY_RUNTIME_KEY)};
      var runtime = window[key];
      if (runtime && runtime.stop) runtime.stop();
      try { delete window[key]; } catch (_) { window[key] = null; }
      return true;
    } catch (_) {
      return false;
    }
  })()`;
}
async function injectTaobaoSearchCategoryCards(context, items, options = {}) {
  const source = buildTaobaoSearchCategoryCardInjection(items, options);
  if (!source) return;
  try {
    await context.eval(source, true);
  } catch {
  }
}

// packages/tx/taobao/search/collectors/blacktech-goods-category-info.ts
var import_plugins25 = require("@dabi/plugins");
var FAILED_CATEGORY_TEXT = "\u83B7\u53D6\u7C7B\u76EE\u4FE1\u606F\u5931\u8D25";
var GOODS_CATEGORY_INFO_BATCH_SIZE = 500;
var GOODS_CATEGORY_INFO_CACHE_LIMIT = 1e4;
var goodsCategoryInfoCache = /* @__PURE__ */ new Map();
var goodsCategoryInfoFetchQueue = Promise.resolve();
function asRecord7(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function clean4(value) {
  if (value == null) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}
function firstString2(record6, keys) {
  for (const key of keys) {
    const value = clean4(record6[key]);
    if (value) return value;
  }
  return "";
}
function isUsableCategoryValue(value) {
  return Boolean(value && value !== FAILED_CATEGORY_TEXT);
}
function normalizeBlackTechGoodsCategoryInfoBatch(raw) {
  const record6 = asRecord7(raw);
  const source = Array.isArray(raw) ? raw : Array.isArray(record6?.data) ? record6.data : Array.isArray(record6?.content) ? record6.content : [];
  return source.map((item) => {
    const row = asRecord7(item);
    if (!row) return null;
    const goodsId = firstString2(row, ["goodsId", "goods_id", "itemId", "item_id", "id"]);
    const lmid = firstString2(row, ["lmid", "leafCategoryId", "leaf_category_id", "categoryId", "category_id"]);
    const lmmc = firstString2(row, ["lmmc", "leafCategoryName", "leaf_category_name", "categoryName", "category_name"]);
    const qlmid = firstString2(row, ["qlmid", "categoryPathId", "category_path_id"]);
    const qlmmc = firstString2(row, ["qlmmc", "categoryPathName", "category_path_name"]);
    if (!goodsId) return null;
    if (![lmid, lmmc, qlmid, qlmmc].some(isUsableCategoryValue)) return null;
    return {
      goodsId,
      lmid: isUsableCategoryValue(lmid) ? lmid : "",
      lmmc: isUsableCategoryValue(lmmc) ? lmmc : "",
      qlmid: isUsableCategoryValue(qlmid) ? qlmid : "",
      qlmmc: isUsableCategoryValue(qlmmc) ? qlmmc : ""
    };
  }).filter((row) => Boolean(row));
}
function cleanGoodsIds(goodsIdList) {
  return Array.from(new Set(goodsIdList.map((item) => clean4(item)).filter((item) => /^\d{1,32}$/.test(item))));
}
function rememberGoodsCategory(goodsId, category) {
  goodsCategoryInfoCache.delete(goodsId);
  goodsCategoryInfoCache.set(goodsId, category);
  while (goodsCategoryInfoCache.size > GOODS_CATEGORY_INFO_CACHE_LIMIT) {
    const oldest = goodsCategoryInfoCache.keys().next().value;
    if (oldest == null) break;
    goodsCategoryInfoCache.delete(oldest);
  }
}
async function fetchBlackTechGoodsCategoryInfoBatch(goodsIdList) {
  const ids = cleanGoodsIds(goodsIdList);
  if (!ids.length) return [];
  const fetchTask = goodsCategoryInfoFetchQueue.catch(() => void 0).then(async () => {
    const missingIds = ids.filter((goodsId) => !goodsCategoryInfoCache.has(goodsId));
    for (let index = 0; index < missingIds.length; index += GOODS_CATEGORY_INFO_BATCH_SIZE) {
      const batch = missingIds.slice(index, index + GOODS_CATEGORY_INFO_BATCH_SIZE);
      const response = await (0, import_plugins25.requestAPI)({
        url: "/blacktech/goods-category-info-batch",
        method: "POST",
        body: { goodsIdList: batch }
      });
      if (!response.ok) continue;
      const categories = normalizeBlackTechGoodsCategoryInfoBatch(response.body);
      const byGoodsId = new Map(categories.map((category) => [category.goodsId, category]));
      for (const goodsId of batch) rememberGoodsCategory(goodsId, byGoodsId.get(goodsId) ?? null);
    }
  });
  goodsCategoryInfoFetchQueue = fetchTask;
  await fetchTask;
  return ids.map((goodsId) => goodsCategoryInfoCache.get(goodsId) ?? null).filter((category) => category != null);
}
function blackTechGoodsCategoryInfoCacheState(goodsId) {
  const normalizedGoodsId = clean4(goodsId);
  if (!goodsCategoryInfoCache.has(normalizedGoodsId)) return "unknown";
  return goodsCategoryInfoCache.get(normalizedGoodsId) ? "loaded" : "missing";
}

// packages/tx/taobao/search/passive-observation.ts
var TAOBAO_SEARCH_PASSIVE_OBSERVATION = {
  id: "taobao-search-results",
  mode: "network-response",
  lifecycle: "page",
  request: {
    urlIncludes: ["mtop.relationrecommend.wirelessrecommend.recommend"]
  },
  captureBody: true
};
var TAOBAO_SEARCH_CATEGORY_CARD_OBSERVATION = {
  id: "taobao-search-category-card-ui",
  mode: "dom-signal",
  lifecycle: "page",
  installScript: buildTaobaoSearchCategoryCardRuntimeInstall(),
  stopScript: buildTaobaoSearchCategoryCardRuntimeStop(),
  signalPrefix: TAOBAO_SEARCH_CATEGORY_SIGNAL_PREFIX
};
var taobaoSearchObservations = [
  TAOBAO_SEARCH_PASSIVE_OBSERVATION,
  TAOBAO_SEARCH_CATEGORY_CARD_OBSERVATION,
  { id: "taobao-search-price-ranges", mode: "poll", intervalMs: 1500, runImmediately: true }
];
var taobaoSearchPassiveByIdentity = /* @__PURE__ */ new Map();
var TAOBAO_SEARCH_PASSIVE_CACHE_LIMIT = 80;
var taobaoSearchPresentationByDocument = /* @__PURE__ */ new Map();
async function readTaobaoSearchSidePanel(context, initialExtract = false) {
  let state = await readTaobaoSearchReadiness(context);
  if (!state) return null;
  const documentId = state.documentId;
  let pendingReason;
  while (!state.data && !state.message) {
    if (!initialExtract) return null;
    if (pendingReason !== state.pendingReason) {
      pendingReason = state.pendingReason;
      console.info(`[taobao-search readiness] tab=${context.tabId ?? "-"} reason=${pendingReason}`);
    }
    await context.sleep(1e3);
    state = await readTaobaoSearchReadiness(context);
    if (!state || state.documentId !== documentId) return null;
  }
  const data = state.data ? seedTaobaoSearchObservationData(context, state.data) : null;
  const result = data ? buildTaobaoSearchViewModel({ data, association: state.association, url: context.url, title: context.title }) : buildTaobaoSearchStatusResult(context, state.message);
  const key = JSON.stringify([context.tabId, context.pageIdentity ?? context.pageIdentitySeed, context.url, state.documentId]);
  const signature = JSON.stringify(result);
  if (!initialExtract && taobaoSearchPresentationByDocument.get(key) === signature) return null;
  taobaoSearchPresentationByDocument.set(key, signature);
  while (taobaoSearchPresentationByDocument.size > TAOBAO_SEARCH_PASSIVE_CACHE_LIMIT) {
    taobaoSearchPresentationByDocument.delete(taobaoSearchPresentationByDocument.keys().next().value);
  }
  if (data) await injectTaobaoSearchCategoryCards(context, data.visibleItems);
  return result;
}
function rememberTaobaoSearchForAction(tabId, data) {
  const key = `tab:${tabId}|builtin:taobao-search|${taobaoSearchScopeKey(data)}`;
  const merged = mergeTaobaoSearchForSidePanel(data, taobaoSearchPassiveByIdentity.get(key) ?? null);
  rememberTaobaoSearchPassive(key, merged.accumulator);
  return merged.data;
}
function rememberTaobaoSearchPassive(key, accumulator) {
  taobaoSearchPassiveByIdentity.set(key, accumulator);
  while (taobaoSearchPassiveByIdentity.size > TAOBAO_SEARCH_PASSIVE_CACHE_LIMIT) {
    const oldest = taobaoSearchPassiveByIdentity.keys().next().value;
    if (oldest == null) break;
    taobaoSearchPassiveByIdentity.delete(oldest);
  }
}
function seedTaobaoSearchObservationData(context, data) {
  const key = taobaoSearchPassiveCacheKey(context, data);
  const merged = mergeTaobaoSearchForSidePanel(data, taobaoSearchPassiveByIdentity.get(key) ?? null);
  rememberTaobaoSearchPassive(key, merged.accumulator);
  return merged.data;
}
async function observeTaobaoSearch(context) {
  if (context.event.mode === "poll") {
    return readTaobaoSearchSidePanel(context);
  }
  if (context.event.mode === "dom-signal") {
    const itemIds = taobaoSearchCategoryItemIdsFromSignal(context.event.message);
    if (!itemIds.length) return null;
    const categories = await fetchBlackTechGoodsCategoryInfoBatch(itemIds);
    const byGoodsId = new Map(categories.map((category) => [category.goodsId, category]));
    await injectTaobaoSearchCategoryCards(context, itemIds.map((itemId) => {
      const category = byGoodsId.get(itemId);
      const categoryPath = category?.qlmmc || category?.lmmc || "";
      const cacheState = blackTechGoodsCategoryInfoCacheState(itemId);
      return {
        itemId,
        categoryPath,
        categoryState: categoryPath ? void 0 : cacheState === "missing" ? "missing" : "loading"
      };
    }));
    return null;
  }
  if (context.event.mode !== "network-response") return null;
  const rawPayload = extractTaobaoSearchPassiveData({
    requestUrl: context.event.request.url,
    postData: context.event.request.postData,
    responseBody: context.event.bodyText,
    base64Encoded: context.event.base64Encoded
  });
  if (!rawPayload) return null;
  const key = taobaoSearchPassiveCacheKey(context, rawPayload);
  const previous = taobaoSearchPassiveByIdentity.get(key) ?? null;
  const merged = mergeTaobaoSearchForSidePanel(rawPayload, previous);
  rememberTaobaoSearchPassive(key, merged.accumulator);
  logTaobaoSearchObservationMerge(context, key, merged.debug);
  await injectTaobaoSearchCategoryCards(context, merged.data.visibleItems);
  return readTaobaoSearchSidePanel(context);
}
function taobaoSearchCategoryItemIdsFromSignal(message) {
  if (!message.startsWith(TAOBAO_SEARCH_CATEGORY_SIGNAL_PREFIX)) return [];
  try {
    const payload = JSON.parse(message.slice(TAOBAO_SEARCH_CATEGORY_SIGNAL_PREFIX.length));
    if (!Array.isArray(payload.itemIds)) return [];
    return Array.from(new Set(payload.itemIds.map((item) => typeof item === "string" ? item.trim() : "").filter((item) => /^\d{1,32}$/.test(item))));
  } catch {
    return [];
  }
}
function taobaoSearchObservationIdentity(context) {
  return [context.tabId ?? "", "builtin:taobao-search", context.url].join("|");
}
function taobaoSearchPassiveCacheKey(context, data) {
  const tabKey = context.tabId == null ? context.pageIdentitySeed ?? context.pageIdentity ?? taobaoSearchObservationIdentity(context) : `tab:${context.tabId}`;
  return [tabKey, "builtin:taobao-search", taobaoSearchScopeKey(data)].join("|");
}
function extractTaobaoSearchPassiveData(input) {
  const context = parseSearchRequestContext(input.requestUrl, input.postData ?? "");
  if (!context) return null;
  const text12 = input.base64Encoded ? import_node_buffer.Buffer.from(input.responseBody ?? "", "base64").toString("utf8") : input.responseBody ?? "";
  const raw = parseJsonLike(text12);
  if (!raw) return null;
  const mainInfo = taobaoSearchResponseMainInfo(raw);
  const responsePage = positiveIntOrNull2(firstValue2(mainInfo?.page, mainInfo?.currentPage));
  const responsePageSize = positiveIntOrNull2(firstValue2(mainInfo?.pageSize, mainInfo?.page_size));
  const totalPages = positiveIntOrNull2(firstValue2(mainInfo?.totalPage, mainInfo?.totalPages));
  const rawItems = extractTaobaoSearchRawItems(raw);
  if (!rawItems.length) return null;
  const rows = normalizeTaobaoSearchRows(rawItems, context.keyword);
  if (!rows.length) return null;
  const visibleItems = taobaoSearchRowsToItems(rows).map((item) => ({ ...item, sourcePage: context.page })).slice(0, 120);
  const data = {
    keyword: context.keyword,
    currentPage: responsePage ?? context.page,
    ...totalPages == null ? {} : { totalPages },
    tab: context.tab || void 0,
    sort: context.sort || void 0,
    loc: context.loc || void 0,
    priceMin: context.priceMin,
    priceMax: context.priceMax,
    filterTag: context.filterTag || void 0,
    pageSize: responsePageSize ?? context.pageSize,
    visibleCount: rows.length,
    visibleItems
  };
  const priceRanges = extractPriceRanges(raw);
  if (priceRanges) data.priceRanges = priceRanges;
  return data;
}
function taobaoSearchResponseMainInfo(raw) {
  const root = asRecord8(raw);
  const data = asRecord8(root?.data);
  const result = asRecord8(data?.result);
  return asRecord8(data?.mainInfo) ?? asRecord8(result?.mainInfo);
}
function parseSearchRequestContext(requestUrl, postData) {
  if (!/mtop\.relationrecommend\.wirelessrecommend\.recommend/i.test(requestUrl)) return null;
  const data = parseRecommendData(requestUrl, postData);
  const params = asRecord8(data?.params);
  if (!params) return null;
  const keyword = decodeLoose(text5(firstValue2(params.q, params.keyword, params.query)));
  if (!keyword) return null;
  const pageSize = positiveInt(firstValue2(params.pageSize, params.n, params.page_size), 48);
  const offset = numberOrNull2(firstValue2(params.s, params.start));
  const pageFromOffset = offset != null && pageSize > 0 ? Math.floor(offset / pageSize) + 1 : null;
  return {
    keyword,
    page: positiveInt(firstValue2(params.page, params.currentPage, pageFromOffset), 1),
    tab: text5(params.tab),
    sort: text5(params.sort),
    loc: decodeLoose(text5(params.loc)),
    priceMin: numberOrNull2(firstValue2(params.start_price, params.startPrice)),
    priceMax: numberOrNull2(firstValue2(params.end_price, params.endPrice)),
    pageSize,
    filterTag: text5(params.filterTag)
  };
}
function parseRecommendData(requestUrl, postData) {
  const candidates = [];
  try {
    const u = new URL(requestUrl);
    candidates.push(u.searchParams.get("data"), u.searchParams.get("params"));
  } catch {
  }
  if (postData) {
    candidates.push(postData);
    try {
      const sp = new URLSearchParams(postData);
      candidates.push(sp.get("data"), sp.get("params"));
    } catch {
    }
  }
  for (const candidate of candidates) {
    const parsed = parseMaybeJson(candidate);
    const record6 = asRecord8(parsed);
    if (!record6) continue;
    const params = parseMaybeJson(record6.params);
    if (params) return { ...record6, params };
    if (record6.q || record6.keyword || record6.query) return { params: record6 };
  }
  return null;
}
function parseMaybeJson(value) {
  if (!value) return null;
  if (typeof value === "object") return value;
  if (typeof value !== "string") return null;
  const decoded = decodeLoose(value);
  try {
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}
function parseJsonLike(value) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const jsonp = /^[^(]+\(([\s\S]*)\)\s*;?$/.exec(trimmed);
  const candidates = [
    trimmed,
    jsonp?.[1],
    trimmed.slice(trimmed.indexOf("{"), trimmed.lastIndexOf("}") + 1)
  ].filter((item) => Boolean(item && item.trim()));
  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate);
    } catch {
    }
  }
  return null;
}
function extractPriceRanges(raw) {
  const found = [];
  let hasPriceFilter = false;
  const seenObjects = /* @__PURE__ */ new WeakSet();
  const seenKeys = /* @__PURE__ */ new Set();
  let visited = 0;
  const addRange = (range) => {
    const key = [range.label, range.startPrice ?? "", range.endPrice ?? "", range.filterTag ?? ""].join("|");
    if (!range.label || seenKeys.has(key)) return;
    seenKeys.add(key);
    found.push(range);
  };
  const collectFilter = (filter) => {
    const record6 = asRecord8(filter);
    if (!record6 || !filterLooksLikePrice(record6)) return;
    hasPriceFilter = true;
    const options = firstArray(record6.filterOption, record6.options, record6.children);
    for (const option of options) {
      const range = normalizePriceOption(option);
      if (range) addRange(range);
      if (found.length >= 12) return;
    }
  };
  const visit = (value, depth) => {
    if (!value || depth > 8 || visited > 7e3 || found.length >= 12) return;
    if (typeof value !== "object") return;
    if (seenObjects.has(value)) return;
    seenObjects.add(value);
    visited += 1;
    if (Array.isArray(value)) {
      for (const item of value.slice(0, 200)) visit(item, depth + 1);
      return;
    }
    const record6 = value;
    const filterMod = asRecord8(record6.filterModV2);
    if (Array.isArray(filterMod?.filters)) filterMod.filters.forEach(collectFilter);
    if (Array.isArray(record6.filters)) record6.filters.forEach(collectFilter);
    if (Array.isArray(record6.filterOption)) collectFilter(record6);
    for (const key of Object.keys(record6).slice(0, 80)) {
      if (/^(__react|_owner|stateNode|return|sibling|child|alternate)$/i.test(key)) continue;
      visit(record6[key], depth + 1);
    }
  };
  visit(raw, 0);
  return hasPriceFilter ? found.slice(0, 8) : void 0;
}
function filterLooksLikePrice(filter) {
  const marker = [
    filter.subType,
    filter.traceName,
    filter.type,
    filter.name,
    filter.title,
    filter.showText
  ].map(text5).join(" ");
  if (/price|价格/i.test(marker)) return true;
  return firstArray(filter.filterOption, filter.options, filter.children).some(optionLooksLikePrice);
}
function optionLooksLikePrice(value) {
  const item = asRecord8(value);
  if (!item) return false;
  if (paramValue(item, "start_price") != null || paramValue(item, "end_price") != null) return true;
  if (paramValue(item, "startPrice") != null || paramValue(item, "endPrice") != null) return true;
  return /price|价格/i.test(text5(firstValue2(paramValue(item, "filterTag"), item.filterTag)));
}
function normalizePriceOption(value) {
  const item = asRecord8(value);
  if (!item) return null;
  const label = text5(firstValue2(item.showText, item.label, item.title, item.text, item.value));
  const startPrice = numberOrNull2(firstValue2(
    paramValue(item, "start_price"),
    paramValue(item, "startPrice"),
    item.startPrice,
    item.start_price
  ));
  const endPrice = numberOrNull2(firstValue2(
    paramValue(item, "end_price"),
    paramValue(item, "endPrice"),
    item.endPrice,
    item.end_price
  ));
  const filterTag = text5(firstValue2(paramValue(item, "filterTag"), item.filterTag));
  if (!label && startPrice == null && endPrice == null && !filterTag) return null;
  const rawCount = firstValue2(item.count, item.itemCount, item.totalCount, item.total, item.countText);
  const rawCountText = text5(rawCount);
  const countText = rawCountText && !/%|选择/.test(rawCountText) ? rawCountText : void 0;
  return {
    label: label || formatPriceLabel(startPrice, endPrice),
    startPrice,
    endPrice,
    count: numberOrNull2(rawCount),
    countText,
    percent: text5(firstValue2(item.subTitle, /%|选择/.test(rawCountText) ? rawCountText : void 0)) || void 0,
    filterTag: filterTag || void 0
  };
}
function formatPriceLabel(startPrice, endPrice) {
  if (startPrice != null && endPrice != null) return `${startPrice}-${endPrice}`;
  if (startPrice != null) return `${startPrice}\u4EE5\u4E0A`;
  if (endPrice != null) return `${endPrice}\u4EE5\u4E0B`;
  return "";
}
function firstArray(...values) {
  for (const value of values) if (Array.isArray(value)) return value;
  return [];
}
function paramValue(item, key) {
  if (!Array.isArray(item.params)) return null;
  const found = item.params.find((entry) => asRecord8(entry)?.key === key);
  return asRecord8(found)?.value ?? null;
}
function asRecord8(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function firstValue2(...values) {
  for (const value of values) {
    if (value !== void 0 && value !== null && value !== "") return value;
  }
  return "";
}
function text5(value) {
  return value == null ? "" : String(value).trim();
}
function decodeLoose(value) {
  let out = value.trim();
  for (let i = 0; i < 3; i += 1) {
    try {
      const next = decodeURIComponent(out.replace(/\+/g, " "));
      if (next === out) break;
      out = next;
    } catch {
      break;
    }
  }
  return out.trim();
}
function numberOrNull2(value) {
  if (value === void 0 || value === null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}
function positiveInt(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}
function positiveIntOrNull2(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
}
function logTaobaoSearchObservationMerge(context, cacheKey, debug) {
  const previousPages = debug.previousPages.join(",") || "-";
  const nextPages = debug.nextPages.join(",") || "-";
  const overlap = debug.samePageOverlapRatio == null ? "-" : debug.samePageOverlapRatio.toFixed(2);
  const message = `[taobao-search cache] layer=plugin tab=${context.tabId ?? "-"} reset=${debug.resetReason} incomingPage=${debug.incomingPage} previousPages=${previousPages} nextPages=${nextPages} incoming=${debug.incomingCount} existingPage=${debug.existingPageCount} samePageOverlap=${overlap} previousUnique=${debug.previousUniqueCount} nextUnique=${debug.nextUniqueCount} duplicateWithOtherPages=${debug.duplicateWithOtherPagesCount} cache=${cacheKey} scope=${debug.scopeKey}`;
  console.log(message);
  void context.eval(`console.log(${JSON.stringify(message)})`, true).catch(() => void 0);
}

// packages/tx/taobao/search/automation.ts
function fail3(message, errorCode = "BAD_PAYLOAD") {
  throw Object.assign(new Error(message), { errorCode });
}
function searchAutomationPages(input) {
  if (input !== void 0 && (!input || typeof input !== "object" || Array.isArray(input))) fail3("\u641C\u7D22\u53C2\u6570\u5FC5\u987B\u662F\u5BF9\u8C61");
  const raw = input ?? {};
  if (Object.keys(raw).some((key) => !["startPage", "endPage", "pages"].includes(key))) fail3("\u641C\u7D22\u53EA\u652F\u6301 startPage\u3001endPage\u3001pages \u53C2\u6570");
  const integer = (value, fallback) => {
    if (value === void 0) return fallback;
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1) fail3("\u9875\u7801\u548C\u9875\u6570\u5FC5\u987B\u662F\u6B63\u6574\u6570");
    return value;
  };
  const start = integer(raw.startPage, 1);
  if (raw.endPage !== void 0 && raw.pages !== void 0) fail3("endPage \u548C pages \u4E0D\u80FD\u540C\u65F6\u6307\u5B9A");
  const all = raw.pages === "all";
  const count = all ? 4 : integer(raw.pages, 1);
  const requestedEnd = integer(raw.endPage, start + count - 1);
  if (!Number.isSafeInteger(requestedEnd) || requestedEnd < start) fail3("\u7ED3\u675F\u9875\u5FC5\u987B\u4E0D\u5C0F\u4E8E\u5F00\u59CB\u9875");
  const length = Math.min(8, requestedEnd - start + 1);
  return {
    pages: Array.from({ length }, (_, index) => start + index),
    message: all ? "\u4E0D\u63D0\u4F9B\u5168\u90E8\u641C\u7D22\u7ED3\u679C\uFF0C\u672C\u6B21\u6309 4 \u9875\u83B7\u53D6\u3002" : requestedEnd - start + 1 > 8 ? "\u5355\u6B21\u6700\u591A\u83B7\u53D6 8 \u9875\uFF0C\u672C\u6B21\u5DF2\u6309 8 \u9875\u5904\u7406\u3002" : void 0
  };
}
function prepare(kind, actionId) {
  return async (context) => {
    const selection = searchAutomationPages(context.input);
    const expected = searchAutomationScope(context.url);
    const expectedScope = taobaoSearchScopeKey(expected);
    let data = await waitForTaobaoAutomationData(context, {
      extract: SEARCH_AUTOMATION_SNAPSHOT_JS,
      select: (raw) => {
        const current = narrowTaobaoSearch(raw);
        return current?.keyword === expected.keyword && current.visibleItems?.length ? current : null;
      },
      errorCode: "SEARCH_NOT_READY",
      message: "\u641C\u7D22\u7ED3\u679C\u52A0\u8F7D\u8D85\u65F6\uFF0C\u672A\u80FD\u8BFB\u53D6\u5230\u5F53\u524D\u5173\u952E\u8BCD\u7684\u5546\u54C1\u5217\u8868"
    });
    const matches = taobaoSearchScopeKey(data) === expectedScope;
    if (matches) data = seedTaobaoSearchObservationData(context, data);
    else data = { ...expected, visibleItems: [], collectedPages: [] };
    const pager = matches ? await context.eval(buildTaobaoSearchPaginationProbeJs()) : null;
    const totalPages = pager?.found && pager.totalPages ? pager.totalPages : data.totalPages;
    data = { ...data, totalPages };
    const pages = selection.pages;
    const payload = taobaoSearchActionPayload(data);
    const sourceIdentity = `pages:${pages.join(",")}:${kind}`;
    const metadata = taobaoSearchActionMetadata(kind, kind === "products" ? "\u6761" : "\u5F20", "", "", sourceIdentity, pages.length, "");
    return {
      resourceId: `taobao-search:${kind}`,
      actionId,
      payload: { ...payload, automationUrl: context.url, kind, pages, maxPages: Math.max(...pages), selectionMessage: selection.message },
      cache: { resourceCache: {
        targetKey: String(payload.cacheTargetKey),
        bucketDate: workspaceDownloadDate(),
        resourceKind: String(metadata.cacheResourceKind),
        sourceIdentity
      } }
    };
  };
}
var taobaoSearchAutomationActions = {
  "taobao.search.exportProducts": prepare("products", "export-products"),
  "taobao.search.downloadMainImages": prepare("main-images", "download-main-images"),
  "taobao.search.downloadPromotedImages": prepare("promoted-images", "download-promoted-images")
};

// packages/tx/taobao/search/action-handler.ts
var import_plugins27 = require("@dabi/plugins");

// packages/tx/taobao/search/collectors/snapshot-data.ts
var TAOBAO_SEARCH_SESSION_KEY = "execute_taobaoSearchProducts";
function text6(value) {
  if (value == null) return "";
  return String(value).trim();
}
function normalizeUrl3(value) {
  const raw = text6(value);
  if (!raw) return "";
  const withHost = raw.replace(/g\.search\d*\.alicdn\.com/g, "img.alicdn.com");
  if (withHost.startsWith("//")) return `https:${withHost}`;
  if (withHost.startsWith("http://")) return `https://${withHost.slice(7)}`;
  return /^https:\/\//i.test(withHost) ? withHost : "";
}
function normalizeSales2(value) {
  if (value === void 0 || value === null || value === "") return "";
  if (typeof value === "number") return value;
  const textValue = String(value).replace(/人付款|人收货|付款|收货|已售|成交|人/g, "").replace(/\+/g, "").trim();
  if (textValue.includes("\u4E07")) {
    const n2 = Number(textValue.replace("\u4E07", ""));
    return Number.isFinite(n2) ? Math.round(n2 * 1e4) : String(value);
  }
  const n = Number(textValue.replace(/,/g, ""));
  return Number.isFinite(n) ? n : String(value);
}
function taobaoSearchSnapshotToCollectData(options, sourceUrl = "") {
  const keyword = text6(options.keyword);
  const currentPage = Number(options.currentPage);
  const page = Number.isFinite(currentPage) && currentPage > 0 ? Math.floor(currentPage) : "";
  const collectedPages = /* @__PURE__ */ new Set();
  for (const value of options.collectedPages ?? []) {
    const pageNumber2 = Number(value);
    if (Number.isFinite(pageNumber2) && pageNumber2 > 0) collectedPages.add(Math.floor(pageNumber2));
  }
  const rows = [];
  const seen = /* @__PURE__ */ new Set();
  for (const item of options.items ?? []) {
    const itemId = text6(item.itemId);
    if (!itemId || seen.has(itemId)) continue;
    seen.add(itemId);
    const mainImage = normalizeUrl3(item.mainImage);
    const sourcePage = Number(item.sourcePage);
    const rowPage = Number.isFinite(sourcePage) && sourcePage > 0 ? Math.floor(sourcePage) : page;
    if (typeof rowPage === "number" && rowPage > 0) collectedPages.add(rowPage);
    rows.push({
      keyword,
      page: rowPage,
      mainImage,
      title: text6(item.title),
      itemId,
      category: "",
      leafCategory: "",
      originPrice: "",
      price: typeof item.price === "number" && Number.isFinite(item.price) ? item.price : "",
      sales: item.sales == null ? "" : normalizeSales2(item.sales),
      shopName: text6(item.shopName) || "\u5B98\u65B9\u6682\u65E0\u6570\u636E",
      sellerType: item.sellerType === "\u5929\u732B" ? "\u5929\u732B" : "\u6DD8\u5B9D",
      nick: "-",
      address: text6(item.address) || "\u5B98\u65B9\u6682\u65E0\u6570\u636E",
      sameCount: "",
      occupyType: item.occupyType === "\u5E7F\u544A\u4F4D" ? "\u5E7F\u544A\u4F4D" : "\u81EA\u7136\u4F4D",
      itemUrl: `https://item.taobao.com/item.htm?id=${itemId}`
    });
  }
  const sortedPages = Array.from(collectedPages).sort((a, b) => a - b);
  const pageNumberValue = sortedPages[0] ?? (page === "" ? 1 : page);
  const endPageValue = sortedPages.at(-1) ?? pageNumberValue;
  return {
    keyword,
    startPage: pageNumberValue,
    endPage: endPageValue,
    pageSize: typeof options.pageSize === "number" && Number.isFinite(options.pageSize) && options.pageSize > 0 ? Math.floor(options.pageSize) : rows.length,
    sort: text6(options.sort) || "_coefp",
    loc: text6(options.loc),
    priceMin: typeof options.priceMin === "number" && Number.isFinite(options.priceMin) ? options.priceMin : null,
    priceMax: typeof options.priceMax === "number" && Number.isFinite(options.priceMax) ? options.priceMax : null,
    filterTag: text6(options.filterTag),
    rows,
    diagnostics: {
      sourceUrl,
      failedPages: [],
      pageDiagnostics: [{ source: "sidepanel-cache", rowCount: rows.length }],
      pageErrors: [],
      rawItemCount: options.items?.length ?? 0
    }
  };
}

// packages/tx/taobao/search/collectors/snapshot-schema.ts
var TAOBAO_SEARCH_COLUMNS = [
  { header: "\u641C\u7D22\u5173\u952E\u8BCD", value: (row) => row.keyword },
  { header: "\u9875\u7801", value: (row) => row.page },
  { header: "\u4E3B\u56FE\u94FE\u63A5", value: (row) => row.mainImage },
  { header: "\u5546\u54C1\u6807\u9898", value: (row) => row.title },
  { header: "\u5546\u54C1ID", value: (row) => row.itemId },
  { header: "\u7C7B\u76EE", value: (row) => row.category },
  { header: "\u53F6\u5B50\u7C7B\u76EEID", value: (row) => row.leafCategory },
  { header: "\u539F\u4EF7", value: (row) => row.originPrice },
  { header: "\u4EF7\u683C", value: (row) => row.price },
  { header: "\u9500\u91CF", value: (row) => row.sales },
  { header: "\u6240\u5C5E\u5E97\u94FA", value: (row) => row.shopName },
  { header: "\u5E97\u94FA\u7C7B\u578B", value: (row) => row.sellerType },
  { header: "\u5356\u5BB6\u65FA\u65FA", value: (row) => row.nick },
  { header: "\u6240\u5728\u5730", value: (row) => row.address },
  { header: "\u540C\u6B3E\u6570", value: (row) => row.sameCount },
  { header: "\u5E7F\u544A/\u81EA\u7136\u4F4D", value: (row) => row.occupyType },
  { header: "\u5546\u54C1\u94FE\u63A5", value: (row) => row.itemUrl }
];

// packages/tx/taobao/search/collectors/snapshot-exporter.ts
var import_plugins26 = require("@dabi/plugins");
var TAOBAO_SEARCH_IMAGE_MAX_COUNT = 240;
var TAOBAO_SEARCH_SNAPSHOT_MAX_PAGES = 4;
var TAOBAO_SEARCH_GRID_DEFAULT_COLUMNS = 8;
var TAOBAO_SEARCH_GRID_DEFAULT_CELL_SIZE = 400;
var TAOBAO_SEARCH_GRID_MAX_COLUMNS = 20;
var TAOBAO_SEARCH_GRID_MIN_CELL_SIZE = 160;
var TAOBAO_SEARCH_GRID_MAX_CELL_SIZE = 600;
var TAOBAO_SEARCH_MAIN_IMAGE_SESSION_KEY = "execute_taobaoSearchMainImages";
var TAOBAO_SEARCH_PROMOTED_IMAGE_SESSION_KEY = "execute_taobaoSearchPromotedImages";
function throwIfTaobaoSearchActionCancelled(signal) {
  if (!signal?.aborted) return;
  const error = new Error("\u52A8\u4F5C\u5DF2\u53D6\u6D88");
  error.errorCode = "ACTION_CANCELLED";
  throw error;
}
function cleanContextText(value, max = 512) {
  if (value == null) return void 0;
  const text12 = String(value).trim();
  return text12 ? text12.slice(0, max) : void 0;
}
function safeWorkspaceSegment(value, fallback) {
  const cleaned = value.trim().replace(/[\\/:*?"<>|]/g, "").replace(/[\s.]+$/g, "").replace(/^[\s.]+/g, "").slice(0, 120);
  return cleaned || fallback;
}
function workspaceStamp(date2 = /* @__PURE__ */ new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date2.getFullYear()}${pad(date2.getMonth() + 1)}${pad(date2.getDate())}-${pad(date2.getHours())}${pad(date2.getMinutes())}${pad(date2.getSeconds())}`;
}
function isTaobaoSearchSnapshotExportKind(value) {
  return value === "products" || value === "products-with-images" || value === "main-images" || value === "promoted-images";
}
function numberOrNull3(value) {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}
function positiveIntOrNull3(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
}
function boundedInt(value, fallback, min, max) {
  const n = positiveIntOrNull3(value) ?? fallback;
  return Math.min(Math.max(n, min), max);
}
function positivePageList(value) {
  const pages = Array.isArray(value) ? value.map(positiveIntOrNull3).filter((item) => item != null) : [];
  return Array.from(new Set(pages)).sort((a, b) => a - b);
}
function normalizeTaobaoSearchGridOptions(value) {
  const raw = value && typeof value === "object" ? value : {};
  return {
    columns: boundedInt(
      raw.columns,
      TAOBAO_SEARCH_GRID_DEFAULT_COLUMNS,
      1,
      TAOBAO_SEARCH_GRID_MAX_COLUMNS
    ),
    cellSize: boundedInt(
      raw.cellSize,
      TAOBAO_SEARCH_GRID_DEFAULT_CELL_SIZE,
      TAOBAO_SEARCH_GRID_MIN_CELL_SIZE,
      TAOBAO_SEARCH_GRID_MAX_CELL_SIZE
    )
  };
}
function normalizeTaobaoSearchSnapshotExportOptions(input) {
  const raw = input && typeof input === "object" ? input : {};
  const kind = isTaobaoSearchSnapshotExportKind(raw.kind) ? raw.kind : "products";
  const items = [];
  const seen = /* @__PURE__ */ new Set();
  const pages = positivePageList(raw.pages).slice(0, 8);
  const pageSet = pages.length ? new Set(pages) : null;
  const collectedPages = new Set(
    positivePageList(raw.collectedPages).filter((page) => !pageSet || pageSet.has(page))
  );
  const currentPage = positiveIntOrNull3(raw.currentPage);
  const productLimit = positiveIntOrNull3(raw.productLimit);
  const mainImageLimit = positiveIntOrNull3(raw.mainImageLimit);
  const mainImageMode = raw.mainImageMode === "grid" ? "grid" : "images";
  const totalPages = positiveIntOrNull3(raw.totalPages);
  const requestedMaxPages = positiveIntOrNull3(raw.maxPages) ?? (pages.length ? Math.max(...pages) : TAOBAO_SEARCH_SNAPSHOT_MAX_PAGES);
  for (const item of Array.isArray(raw.items) ? raw.items : []) {
    if (!item || typeof item !== "object") continue;
    const record6 = item;
    const itemId = cleanContextText(record6.itemId, 64);
    if (!itemId || seen.has(itemId)) continue;
    const sourcePage = positiveIntOrNull3(record6.sourcePage);
    const itemPage = sourcePage ?? currentPage;
    if (pageSet && (itemPage == null || !pageSet.has(itemPage))) continue;
    if (productLimit && items.length >= productLimit) continue;
    seen.add(itemId);
    if (sourcePage) collectedPages.add(sourcePage);
    items.push({
      itemId,
      title: cleanContextText(record6.title, 512) ?? "",
      sourcePage: sourcePage ?? void 0,
      mainImage: cleanContextText(record6.mainImage, 2048),
      price: typeof record6.price === "number" && Number.isFinite(record6.price) ? record6.price : null,
      sales: typeof record6.sales === "number" || typeof record6.sales === "string" ? record6.sales : null,
      shopName: cleanContextText(record6.shopName, 256),
      sellerType: record6.sellerType === "\u5929\u732B" ? "\u5929\u732B" : "\u6DD8\u5B9D",
      address: cleanContextText(record6.address, 256),
      occupyType: record6.occupyType === "\u5E7F\u544A\u4F4D" ? "\u5E7F\u544A\u4F4D" : "\u81EA\u7136\u4F4D"
    });
  }
  return {
    kind,
    cacheTargetKey: cleanContextText(raw.cacheTargetKey, 256) ?? null,
    keyword: cleanContextText(raw.keyword, 128) ?? "",
    currentPage,
    totalPages,
    collectedPages: Array.from(collectedPages).sort((a, b) => a - b),
    sort: cleanContextText(raw.sort, 128) ?? "",
    loc: cleanContextText(raw.loc, 128) ?? "",
    priceMin: numberOrNull3(raw.priceMin),
    priceMax: numberOrNull3(raw.priceMax),
    filterTag: cleanContextText(raw.filterTag, 128) ?? "",
    pageSize: positiveIntOrNull3(raw.pageSize),
    pages,
    selectionMessage: cleanContextText(raw.selectionMessage),
    maxPages: Math.max(1, Math.min(
      requestedMaxPages,
      totalPages ?? requestedMaxPages,
      pages.length ? Math.max(...pages) : TAOBAO_SEARCH_SNAPSHOT_MAX_PAGES
    )),
    productLimit,
    mainImageLimit: mainImageLimit ? Math.min(mainImageLimit, TAOBAO_SEARCH_IMAGE_MAX_COUNT) : null,
    mainImageMode,
    grid: mainImageMode === "grid" ? normalizeTaobaoSearchGridOptions(raw.grid) : null,
    preserveProductOrder: raw.preserveProductOrder === true,
    items
  };
}
function cachedTaobaoSearchSnapshotPages(options) {
  const cachedPages = new Set(options.collectedPages);
  const currentPage = positiveIntOrNull3(options.currentPage);
  const hasCurrentPageItems = currentPage != null && options.items.some((item) => {
    const sourcePage = positiveIntOrNull3(item.sourcePage);
    return sourcePage == null || sourcePage === currentPage;
  });
  if (hasCurrentPageItems && currentPage) cachedPages.add(currentPage);
  for (const item of options.items) {
    const sourcePage = positiveIntOrNull3(item.sourcePage);
    if (sourcePage) cachedPages.add(sourcePage);
  }
  return cachedPages;
}
function plannedTaobaoSearchSnapshotPages(options) {
  return options.pages.length ? options.pages.filter((page) => page <= options.maxPages) : Array.from({ length: options.maxPages }, (_value, index) => index + 1);
}
function missingTaobaoSearchTargetPages(options, fetched) {
  const cachedPages = cachedTaobaoSearchSnapshotPages(options);
  const fetchedPages = new Set(fetched.fetchedPages);
  const skippedPages = new Set(fetched.skippedPages);
  return plannedTaobaoSearchSnapshotPages(options).filter((page) => !cachedPages.has(page)).filter((page) => fetched.totalPages == null || page <= fetched.totalPages).filter((page) => !skippedPages.has(page)).filter((page) => !fetchedPages.has(page));
}
function taobaoSearchSnapshotItemPage(item, currentPage) {
  return positiveIntOrNull3(item.sourcePage) ?? positiveIntOrNull3(currentPage);
}
function applyTaobaoSearchSnapshotPolicy(options) {
  const pageSet = options.pages.length ? new Set(options.pages) : null;
  if (!pageSet && !options.productLimit) return options;
  const filteredItems = options.items.filter((item) => {
    if (!pageSet) return true;
    const itemPage = taobaoSearchSnapshotItemPage(item, options.currentPage);
    return itemPage != null && pageSet.has(itemPage);
  });
  const items = options.productLimit ? filteredItems.slice(0, options.productLimit) : filteredItems;
  const collectedPages = /* @__PURE__ */ new Set();
  if (!options.productLimit) {
    for (const page of options.collectedPages) {
      if (!pageSet || pageSet.has(page)) collectedPages.add(page);
    }
  }
  for (const item of items) {
    const page = taobaoSearchSnapshotItemPage(item, options.currentPage);
    if (page && (!pageSet || pageSet.has(page))) collectedPages.add(page);
  }
  return {
    ...options,
    items,
    collectedPages: Array.from(collectedPages).sort((a, b) => a - b)
  };
}
function taobaoSearchPageFetchFailureMessage(fetched, missingPages, maxPages) {
  const pageError = fetched.pageErrors[0];
  const errorMessage = pageError && typeof pageError === "object" && "message" in pageError ? String(pageError.message || "") : "";
  const rawReason = fetched.error || errorMessage;
  const reason = fetched.errorCode === "ACTION_CANCELLED" ? "\u52A8\u4F5C\u5DF2\u53D6\u6D88" : fetched.errorCode === "RISK_CAPTCHA" ? "\u8BF7\u5148\u5B8C\u6210\u9875\u9762\u5B89\u5168\u9A8C\u8BC1\u540E\u91CD\u8BD5" : /未登录|登录失效/.test(rawReason) ? "\u8BF7\u5148\u767B\u5F55\u6DD8\u5B9D\u540E\u91CD\u8BD5" : "\u672A\u80FD\u5B8C\u6210\u7FFB\u9875\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u5546\u54C1\u6B63\u5E38\u663E\u793A\u540E\u91CD\u8BD5";
  return missingPages.length ? `\u8865\u9F50\u524D ${maxPages} \u9875\u5931\u8D25\uFF0C\u7F3A\u5C11\u7B2C ${missingPages.join("\u3001")} \u9875\uFF1A${reason}` : `\u6DD8\u5B9D\u641C\u7D22\u9875\u9762\u81EA\u52A8\u5316\u672A\u5B8C\u6210\uFF1A${reason}`;
}
function taobaoSearchSortOutputLabel(sort) {
  return taobaoSearchSortLabel(sort);
}
function taobaoSearchOutputBaseName(options) {
  const keyword = (options.keyword ?? "").trim() || "\u6DD8\u5B9D\u641C\u7D22";
  const sortLabel = taobaoSearchSortOutputLabel(options.sort);
  return safeWorkspaceSegment(
    [keyword, sortLabel].filter(Boolean).join("_"),
    `\u6DD8\u5B9D\u641C\u7D22_${workspaceStamp()}`
  );
}
function taobaoSearchOutputGroup(options, subdir) {
  const base = taobaoSearchDownloadPath(options);
  return base && subdir ? `${base}/${subdir}` : base;
}
function taobaoSearchImageUrl(value) {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return "";
  if (raw.startsWith("//")) return `https:${raw}`;
  return /^https?:\/\//i.test(raw) ? raw : "";
}
function taobaoSearchImageSessionKey(kind) {
  return kind === "promoted-images" ? TAOBAO_SEARCH_PROMOTED_IMAGE_SESSION_KEY : TAOBAO_SEARCH_MAIN_IMAGE_SESSION_KEY;
}
function logTaobaoSearchMainConsole(message, meta2) {
  console.log(`[taobao-search host-automation] ${message}`, meta2 ?? {});
}
async function logTaobaoSearchPageConsole(message, meta2) {
  logTaobaoSearchMainConsole(message, meta2);
}
async function fetchTaobaoSearchSnapshotPages(args) {
  throwIfTaobaoSearchActionCancelled(args.signal);
  const cachedPages = cachedTaobaoSearchSnapshotPages(args.options);
  const plannedPages = plannedTaobaoSearchSnapshotPages(args.options);
  const targetPages = plannedPages.filter((page) => !cachedPages.has(page));
  const empty = {
    rows: [],
    items: [],
    fetchedPages: [],
    failedPages: [],
    pageDiagnostics: [],
    pageErrors: [],
    rawItemCount: 0,
    clickedPages: [],
    skippedPages: [],
    totalPages: args.options.totalPages,
    effectiveMaxPage: args.options.maxPages
  };
  const cachedPageList = Array.from(cachedPages).sort((a, b) => a - b);
  if (targetPages.length === 0) {
    await logTaobaoSearchPageConsole("skip", {
      reason: "front pages already cached",
      maxPages: args.options.maxPages,
      cachedPages: cachedPageList
    });
    return empty;
  }
  await logTaobaoSearchPageConsole("prepare", {
    maxPages: args.options.maxPages,
    cachedPages: cachedPageList,
    targetPages,
    keyword: args.options.keyword,
    sort: args.options.sort,
    loc: args.options.loc,
    priceMin: args.options.priceMin,
    priceMax: args.options.priceMax,
    filterTag: args.options.filterTag
  });
  const browsed = await browseTaobaoSearchSnapshotPages({
    keyword: args.options.keyword ?? "",
    sort: args.options.sort ?? "",
    loc: args.options.loc ?? "",
    priceMin: args.options.priceMin ?? null,
    priceMax: args.options.priceMax ?? null,
    filterTag: args.options.filterTag,
    maxPages: args.options.maxPages,
    cachedPages: cachedPageList,
    pages: args.options.pages.length ? plannedPages : void 0
  }, void 0, args.signal);
  const totalPages = browsed.totalPages ?? args.options.totalPages;
  const normalized = {
    ...browsed,
    totalPages,
    effectiveMaxPage: Math.min(args.options.maxPages, totalPages ?? args.options.maxPages)
  };
  await logTaobaoSearchPageConsole("normalized", {
    targetPages,
    clickedPages: normalized.clickedPages,
    skippedPages: normalized.skippedPages,
    fetchedPages: normalized.fetchedPages,
    failedPages: normalized.failedPages,
    totalPages: normalized.totalPages,
    effectiveMaxPage: normalized.effectiveMaxPage,
    rawItemCount: normalized.rawItemCount,
    rowCount: normalized.rows.length,
    error: normalized.error ?? ""
  });
  return normalized;
}
function mergeTaobaoSearchSnapshotItems(options, fetched) {
  if (fetched.items.length === 0 && fetched.fetchedPages.length === 0) return options;
  const items = [...options.items];
  const indexByItemId = new Map(items.map((item, index) => [item.itemId, index]));
  for (const item of fetched.items) {
    const index = indexByItemId.get(item.itemId);
    if (index == null) {
      indexByItemId.set(item.itemId, items.length);
      items.push(item);
      continue;
    }
    const existing = items[index];
    items[index] = {
      ...existing,
      ...item,
      title: existing.title || item.title,
      sourcePage: existing.sourcePage ?? item.sourcePage,
      mainImage: existing.mainImage || item.mainImage,
      price: existing.price ?? item.price,
      sales: existing.sales ?? item.sales,
      shopName: existing.shopName || item.shopName,
      address: existing.address || item.address
    };
  }
  const collectedPages = new Set(options.collectedPages);
  for (const page of fetched.fetchedPages) collectedPages.add(page);
  for (const item of items) {
    const page = positiveIntOrNull3(item.sourcePage);
    if (page) collectedPages.add(page);
  }
  return applyTaobaoSearchSnapshotPolicy({
    ...options,
    items,
    collectedPages: Array.from(collectedPages).sort((a, b) => a - b)
  });
}
function sortedTaobaoSearchRowsByPage(rows) {
  return rows.map((row, index) => ({ row, index })).sort((left, right) => {
    const leftPage = typeof left.row.page === "number" && Number.isFinite(left.row.page) ? left.row.page : Number.MAX_SAFE_INTEGER;
    const rightPage = typeof right.row.page === "number" && Number.isFinite(right.row.page) ? right.row.page : Number.MAX_SAFE_INTEGER;
    return leftPage - rightPage || left.index - right.index;
  }).map((entry) => entry.row);
}
function mergeFetchedRowsIntoCollectData(data, fetched, allowedItemIds) {
  const rowsByItemId = /* @__PURE__ */ new Map();
  for (const row of data.rows) {
    if (allowedItemIds && !allowedItemIds.has(row.itemId)) continue;
    rowsByItemId.set(row.itemId, row);
  }
  for (const row of fetched.rows) {
    if (allowedItemIds && !allowedItemIds.has(row.itemId)) continue;
    const existing = rowsByItemId.get(row.itemId);
    rowsByItemId.set(row.itemId, existing ? { ...existing, ...row } : row);
  }
  const rows = sortedTaobaoSearchRowsByPage(Array.from(rowsByItemId.values()));
  const pages = rows.map((row) => row.page).filter((page) => typeof page === "number" && Number.isFinite(page) && page > 0);
  return {
    ...data,
    rows,
    startPage: pages.length ? Math.min(...pages) : data.startPage,
    endPage: pages.length ? Math.max(...pages) : data.endPage,
    diagnostics: {
      ...data.diagnostics,
      failedPages: Array.from(/* @__PURE__ */ new Set([...data.diagnostics.failedPages, ...fetched.failedPages])).sort((a, b) => a - b),
      pageDiagnostics: [
        ...data.diagnostics.pageDiagnostics,
        ...fetched.pageDiagnostics,
        fetched.clickedPages.length ? {
          source: "host-automation",
          clickedPages: fetched.clickedPages,
          skippedPages: fetched.skippedPages,
          totalPages: fetched.totalPages,
          effectiveMaxPage: fetched.effectiveMaxPage,
          fetchedPages: fetched.fetchedPages,
          rowCount: fetched.rows.length,
          error: fetched.error ?? ""
        } : null
      ].filter(Boolean),
      pageErrors: [...data.diagnostics.pageErrors, ...fetched.pageErrors],
      rawItemCount: data.diagnostics.rawItemCount + fetched.rawItemCount
    }
  };
}
async function enrichTaobaoSearchRowsWithBlackTechCategories(data) {
  const ids = Array.from(new Set(data.rows.map((row) => row.itemId.trim()).filter(Boolean)));
  if (!ids.length) return data;
  const categories = await fetchBlackTechGoodsCategoryInfoBatch(ids);
  if (!categories.length) return data;
  const byGoodsId = new Map(categories.map((category) => [category.goodsId, category]));
  const rows = data.rows.map((row) => {
    const category = byGoodsId.get(row.itemId);
    if (!category) return row;
    return {
      ...row,
      category: category.qlmmc || category.lmmc || row.category,
      leafCategory: category.lmid || row.leafCategory
    };
  });
  return { ...data, rows };
}
async function publishTaobaoSearchImageOutputs(args) {
  const label = args.options.kind === "promoted-images" ? "\u63A8\u5E7F\u8F66\u56FE" : "\u5546\u54C1\u4E3B\u56FE";
  const subdir = args.options.kind === "promoted-images" ? "\u8F66\u56FE" : "\u4E3B\u56FE";
  const useGrid = args.options.kind === "main-images" && args.options.mainImageMode === "grid";
  const imageMaxCount = args.options.kind === "main-images" && args.options.mainImageLimit ? args.options.mainImageLimit : args.options.pages.length ? args.options.items.length : TAOBAO_SEARCH_IMAGE_MAX_COUNT;
  const candidates = args.options.items.filter((item) => args.options.kind !== "promoted-images" || item.occupyType === "\u5E7F\u544A\u4F4D").map((item) => ({ item, url: taobaoSearchImageUrl(item.mainImage) })).filter((entry) => entry.url).slice(0, imageMaxCount);
  const items = candidates.map((candidate, index) => ({
    url: candidate.url,
    fileName: safeWorkspaceSegment(candidate.item.itemId, `${label}_${index + 1}`),
    title: candidate.item.title,
    referer: "https://www.taobao.com/"
  }));
  const resourceCacheMetadata = {
    keyword: args.options.keyword,
    sort: args.options.sort,
    kind: args.options.kind,
    maxPages: args.options.maxPages,
    pages: args.options.pages.length ? args.options.pages.join(",") : null,
    productLimit: args.options.productLimit,
    mainImageLimit: args.options.mainImageLimit,
    mainImageMode: args.options.mainImageMode,
    gridColumns: args.options.grid?.columns ?? null,
    gridCellSize: args.options.grid?.cellSize ?? null,
    preserveProductOrder: args.options.preserveProductOrder,
    count: candidates.length,
    failed: void 0
  };
  const saved = useGrid ? await (0, import_plugins26.saveImages)({
    mode: "grid",
    path: taobaoSearchOutputGroup(args.options, subdir),
    fileName: `${taobaoSearchOutputBaseName(args.options)}_\u5546\u54C1\u4E3B\u56FE\u62FC\u56FE.jpg`,
    grid: args.options.grid ?? void 0,
    items,
    resourceCacheMetadata
  }) : await (0, import_plugins26.saveImages)({
    mode: "files",
    path: taobaoSearchOutputGroup(args.options, subdir),
    items,
    resourceCacheMetadata
  });
  return {
    outputFiles: saved.saved.map((file) => file.path),
    dataDir: saved.dataDir ?? "",
    fileIds: saved.saved.map((file) => file.fileId).filter((fileId) => Boolean(fileId)),
    count: Math.max(0, candidates.length - saved.failed.length),
    failed: saved.failed.length
  };
}
async function publishTaobaoSearchSnapshotProductOutputs(args) {
  const saved = await (0, import_plugins26.saveCSV)({
    path: taobaoSearchOutputGroup(args.options),
    tables: [csvTable(`${taobaoSearchOutputBaseName(args.options)}.csv`, TAOBAO_SEARCH_COLUMNS, args.data.rows)],
    resourceCacheMetadata: {
      keyword: args.options.keyword,
      sort: args.options.sort,
      kind: args.options.kind,
      maxPages: args.options.maxPages,
      pages: args.options.pages.length ? args.options.pages.join(",") : null,
      productLimit: args.options.productLimit,
      count: args.data.rows.length
    }
  });
  return {
    outputFiles: saved.saved.map((file) => file.path),
    dataDir: saved.dataDir ?? "",
    fileIds: saved.saved.map((file) => file.fileId)
  };
}
async function publishTaobaoSearchSnapshotProductXlsxOutputs(args) {
  const columns = [
    { key: "image", header: "\u4E3B\u56FE", width: 15 },
    { key: "keyword", header: "\u641C\u7D22\u5173\u952E\u8BCD", width: 16 },
    { key: "page", header: "\u9875\u7801", width: 8 },
    { key: "title", header: "\u5546\u54C1\u6807\u9898", width: 44 },
    { key: "itemId", header: "\u5546\u54C1ID", width: 18 },
    { key: "category", header: "\u7C7B\u76EE", width: 28 },
    { key: "leafCategory", header: "\u53F6\u5B50\u7C7B\u76EEID", width: 14 },
    { key: "originPrice", header: "\u539F\u4EF7", width: 10 },
    { key: "price", header: "\u4EF7\u683C", width: 10 },
    { key: "sales", header: "\u9500\u91CF", width: 12 },
    { key: "shopName", header: "\u6240\u5C5E\u5E97\u94FA", width: 20 },
    { key: "sellerType", header: "\u5E97\u94FA\u7C7B\u578B", width: 10 },
    { key: "nick", header: "\u5356\u5BB6\u65FA\u65FA", width: 18 },
    { key: "address", header: "\u6240\u5728\u5730", width: 14 },
    { key: "sameCount", header: "\u540C\u6B3E\u6570", width: 10 },
    { key: "occupyType", header: "\u5E7F\u544A/\u81EA\u7136\u4F4D", width: 12 },
    { key: "itemUrl", header: "\u5546\u54C1\u94FE\u63A5", width: 36 }
  ];
  const rows = args.data.rows.map((row) => ({
    image: "",
    keyword: row.keyword,
    page: row.page,
    title: row.title,
    itemId: row.itemId,
    category: row.category,
    leafCategory: row.leafCategory,
    originPrice: row.originPrice,
    price: row.price,
    sales: row.sales,
    shopName: row.shopName,
    sellerType: row.sellerType,
    nick: row.nick,
    address: row.address,
    sameCount: row.sameCount,
    occupyType: row.occupyType,
    itemUrl: row.itemUrl
  }));
  const images = args.data.rows.map((row, index) => {
    const url = taobaoSearchImageUrl(row.mainImage);
    return url ? {
      url,
      referer: "https://www.taobao.com/",
      col: 0,
      row: index + 1,
      width: 88,
      height: 88,
      pixelRatio: 2
    } : null;
  }).filter((item) => Boolean(item));
  const rowHeights = Object.fromEntries(args.data.rows.map((_row, index) => [index + 2, 72]));
  const saved = await (0, import_plugins26.saveXLSX)({
    path: taobaoSearchOutputGroup(args.options),
    workbooks: [
      {
        fileName: `${taobaoSearchOutputBaseName(args.options)}.xlsx`,
        sheets: [{
          name: "\u5546\u54C1\u4FE1\u606F",
          freezeHeader: true,
          headerBold: false,
          columns,
          rows,
          images,
          rowHeights
        }]
      }
    ],
    resourceCacheMetadata: {
      keyword: args.options.keyword,
      sort: args.options.sort,
      kind: args.options.kind,
      maxPages: args.options.maxPages,
      pages: args.options.pages.length ? args.options.pages.join(",") : null,
      productLimit: args.options.productLimit,
      count: args.data.rows.length
    }
  });
  return {
    outputFiles: saved.saved.map((file) => file.path),
    dataDir: saved.dataDir ?? "",
    fileIds: saved.saved.map((file) => file.fileId)
  };
}
async function saveTaobaoSearchSnapshotForSidePanelAction(args) {
  let options = normalizeTaobaoSearchSnapshotExportOptions(args.options);
  const runId = `taobao-search-snapshot:${Date.now()}`;
  try {
    throwIfTaobaoSearchActionCancelled(args.signal);
    await logTaobaoSearchPageConsole("action", {
      runId,
      tabId: args.tabId,
      kind: options.kind,
      itemCount: options.items.length,
      currentPage: options.currentPage,
      collectedPages: options.collectedPages,
      totalPages: options.totalPages,
      maxPages: options.maxPages
    });
    const fetched = await fetchTaobaoSearchSnapshotPages({ options, signal: args.signal });
    const missingPages = missingTaobaoSearchTargetPages(options, fetched);
    if (fetched.error || fetched.failedPages.length > 0 || fetched.pageErrors.length > 0 || missingPages.length > 0) {
      return {
        status: "error",
        runId,
        errorCode: ["ACTION_CANCELLED", "AUTH_REQUIRED", "LOGIN_REQUIRED", "RISK_CAPTCHA", "RISK_CONTROL"].includes(fetched.errorCode ?? "") ? fetched.errorCode : "TAOBAO_SEARCH_PAGE_BROWSE_FAILED",
        message: taobaoSearchPageFetchFailureMessage(fetched, missingPages, options.maxPages),
        context: {
          keyword: options.keyword,
          currentPage: options.currentPage,
          clickedPages: fetched.clickedPages,
          fetchedPages: fetched.fetchedPages,
          failedPages: fetched.failedPages,
          pageErrors: fetched.pageErrors
        }
      };
    }
    throwIfTaobaoSearchActionCancelled(args.signal);
    options = mergeTaobaoSearchSnapshotItems(options, fetched);
    if (options.items.length === 0) {
      return {
        status: "error",
        runId,
        errorCode: "TAOBAO_SEARCH_SNAPSHOT_EMPTY",
        message: fetched.error || "\u5F53\u524D\u6CA1\u6709\u53EF\u4FDD\u5B58\u7684\u641C\u7D22\u7ED3\u679C\u7F13\u5B58"
      };
    }
    if (options.kind === "products" || options.kind === "products-with-images") {
      throwIfTaobaoSearchActionCancelled(args.signal);
      const allowedItemIds = new Set(options.items.map((item) => item.itemId));
      const data = await enrichTaobaoSearchRowsWithBlackTechCategories(mergeFetchedRowsIntoCollectData(
        taobaoSearchSnapshotToCollectData({ ...options, cacheTargetKey: options.cacheTargetKey ?? void 0 }, args.url),
        fetched,
        allowedItemIds
      ));
      if (data.rows.length === 0) {
        return { status: "error", runId, errorCode: "TAOBAO_SEARCH_SNAPSHOT_EMPTY", message: "\u5F53\u524D\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u5546\u54C1\u6570\u636E" };
      }
      throwIfTaobaoSearchActionCancelled(args.signal);
      const published2 = options.kind === "products-with-images" ? await publishTaobaoSearchSnapshotProductXlsxOutputs({ data, options }) : await publishTaobaoSearchSnapshotProductOutputs({ data, options });
      throwIfTaobaoSearchActionCancelled(args.signal);
      return {
        status: "done",
        runId,
        name: "\u5546\u54C1\u4FE1\u606F",
        count: data.rows.length,
        message: options.selectionMessage,
        sessions: { [TAOBAO_SEARCH_SESSION_KEY]: data.rows },
        context: {
          keyword: data.keyword,
          currentPage: options.currentPage,
          sort: data.sort,
          loc: data.loc,
          priceMin: data.priceMin,
          priceMax: data.priceMax,
          clickedPages: fetched.clickedPages,
          skippedPages: fetched.skippedPages,
          totalPages: fetched.totalPages,
          effectiveMaxPage: fetched.effectiveMaxPage,
          fetchedPages: fetched.fetchedPages,
          diagnostics: data.diagnostics,
          source: fetched.clickedPages.length ? "sidepanel-cache+host-automation" : "sidepanel-cache"
        },
        summary: {
          sessions: { [TAOBAO_SEARCH_SESSION_KEY]: data.rows.length },
          contextKeys: ["keyword", "currentPage", "sort", "loc", "priceMin", "priceMax", "clickedPages", "skippedPages", "totalPages", "effectiveMaxPage", "fetchedPages", "diagnostics", "source"]
        },
        outputFiles: published2.outputFiles,
        dataDir: published2.dataDir,
        fileIds: published2.fileIds
      };
    }
    throwIfTaobaoSearchActionCancelled(args.signal);
    const published = await publishTaobaoSearchImageOutputs({ options });
    throwIfTaobaoSearchActionCancelled(args.signal);
    const sessionKey = taobaoSearchImageSessionKey(options.kind);
    if (published.outputFiles.length === 0) {
      return {
        status: "error",
        runId,
        errorCode: "TAOBAO_SEARCH_IMAGE_DOWNLOAD_EMPTY",
        message: "\u5F53\u524D\u6CA1\u6709\u4E0B\u8F7D\u6210\u529F\u7684\u56FE\u7247",
        context: {
          keyword: options.keyword,
          failed: published.failed,
          clickedPages: fetched.clickedPages,
          skippedPages: fetched.skippedPages,
          totalPages: fetched.totalPages,
          effectiveMaxPage: fetched.effectiveMaxPage,
          fetchedPages: fetched.fetchedPages,
          source: fetched.clickedPages.length ? "sidepanel-cache+host-automation" : "sidepanel-cache"
        }
      };
    }
    return {
      status: "done",
      runId,
      name: options.kind === "promoted-images" ? "\u63A8\u5E7F\u8F66\u56FE" : "\u5546\u54C1\u4E3B\u56FE",
      message: [options.selectionMessage, published.failed ? `${published.failed} \u5F20\u56FE\u7247\u4E0B\u8F7D\u5931\u8D25\uFF0C\u5DF2\u4FDD\u7559\u6210\u529F\u6587\u4EF6\u3002` : void 0].filter(Boolean).join(" ") || void 0,
      sessions: { [sessionKey]: published.outputFiles.map((file) => ({ file })) },
      count: published.count,
      context: {
        keyword: options.keyword,
        currentPage: options.currentPage,
        sort: options.sort,
        kind: options.kind,
        failed: published.failed,
        clickedPages: fetched.clickedPages,
        skippedPages: fetched.skippedPages,
        totalPages: fetched.totalPages,
        effectiveMaxPage: fetched.effectiveMaxPage,
        fetchedPages: fetched.fetchedPages,
        source: fetched.clickedPages.length ? "sidepanel-cache+host-automation" : "sidepanel-cache"
      },
      summary: {
        sessions: { [sessionKey]: published.count },
        contextKeys: ["keyword", "currentPage", "sort", "kind", "failed", "clickedPages", "skippedPages", "totalPages", "effectiveMaxPage", "fetchedPages", "source"]
      },
      outputFiles: published.outputFiles,
      dataDir: published.dataDir,
      fileIds: published.fileIds
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const errorCode = typeof err?.errorCode === "string" ? String(err.errorCode) : "TAOBAO_SEARCH_SNAPSHOT_SAVE_FAILED";
    return {
      status: "error",
      runId,
      errorCode,
      message: message || "\u4FDD\u5B58\u5931\u8D25"
    };
  }
}

// packages/tx/taobao/search/action-handler.ts
var TAOBAO_SEARCH_PROGRESS_MAX_PAGES = 4;
var activeTaobaoSearchActions = /* @__PURE__ */ new Map();
function snapshotKindForCapability(capability) {
  if (capability === "taobao.search.exportProducts") return "products";
  if (capability === TAOBAO_SEARCH_EXPORT_PRODUCTS_WITH_IMAGES_CAPABILITY) return "products-with-images";
  if (capability === "taobao.search.downloadMainImages") return "main-images";
  if (capability === "taobao.search.downloadPromotedImages") return "promoted-images";
  return null;
}
function normalizeTaobaoSearchSnapshotPayload(payload, kind) {
  if (!payload || typeof payload !== "object") return null;
  const raw = payload;
  if (!Array.isArray(raw.items)) return null;
  const grid = raw.grid && typeof raw.grid === "object" ? {
    columns: typeof raw.grid.columns === "number" ? raw.grid.columns : void 0,
    cellSize: typeof raw.grid.cellSize === "number" ? raw.grid.cellSize : void 0
  } : null;
  return {
    kind,
    automationUrl: typeof raw.automationUrl === "string" ? raw.automationUrl : void 0,
    cacheTargetKey: typeof raw.cacheTargetKey === "string" ? raw.cacheTargetKey : void 0,
    keyword: typeof raw.keyword === "string" ? raw.keyword : void 0,
    currentPage: typeof raw.currentPage === "number" ? raw.currentPage : null,
    totalPages: positivePageNumber(raw.totalPages),
    collectedPages: Array.isArray(raw.collectedPages) ? raw.collectedPages.filter((item) => typeof item === "number" && Number.isFinite(item)) : void 0,
    sort: typeof raw.sort === "string" ? raw.sort : void 0,
    loc: typeof raw.loc === "string" ? raw.loc : void 0,
    priceMin: typeof raw.priceMin === "number" ? raw.priceMin : null,
    priceMax: typeof raw.priceMax === "number" ? raw.priceMax : null,
    filterTag: typeof raw.filterTag === "string" ? raw.filterTag : void 0,
    pageSize: typeof raw.pageSize === "number" ? raw.pageSize : null,
    maxPages: typeof raw.maxPages === "number" ? raw.maxPages : null,
    pages: Array.isArray(raw.pages) ? raw.pages.filter((item) => typeof item === "number" && Number.isFinite(item)) : void 0,
    selectionMessage: typeof raw.selectionMessage === "string" ? raw.selectionMessage : void 0,
    productLimit: typeof raw.productLimit === "number" ? raw.productLimit : null,
    mainImageLimit: typeof raw.mainImageLimit === "number" ? raw.mainImageLimit : null,
    mainImageMode: raw.mainImageMode === "grid" ? "grid" : void 0,
    grid,
    preserveProductOrder: raw.preserveProductOrder === true,
    items: raw.items
  };
}
function snapshotKindFromPayload(payload) {
  if (!payload || typeof payload !== "object") return null;
  const kind = payload.kind;
  return kind === "products" || kind === "products-with-images" || kind === "main-images" || kind === "promoted-images" ? kind : null;
}
function positivePageNumber(value) {
  const page = Number(value);
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : null;
}
function taobaoSearchProgressMaxPages(value, totalPages) {
  const requestedPages = positivePageNumber(value) ?? TAOBAO_SEARCH_PROGRESS_MAX_PAGES;
  const availablePages = positivePageNumber(totalPages) ?? requestedPages;
  return Math.max(1, Math.min(requestedPages, availablePages, TAOBAO_SEARCH_PROGRESS_MAX_PAGES));
}
function taobaoSearchCachedFrontPageCount(options) {
  const maxPages = taobaoSearchProgressMaxPages(options.maxPages, options.totalPages);
  const pages = /* @__PURE__ */ new Set();
  for (const page of options.collectedPages ?? []) {
    const n = positivePageNumber(page);
    if (n != null && n <= maxPages) pages.add(n);
  }
  const currentPage = positivePageNumber(options.currentPage);
  const hasCurrentPageItems = currentPage != null && options.items.some((item) => {
    const sourcePage = positivePageNumber(item.sourcePage);
    return sourcePage == null || sourcePage === currentPage;
  });
  if (currentPage != null && currentPage <= maxPages && hasCurrentPageItems) pages.add(currentPage);
  for (const item of options.items) {
    const sourcePage = positivePageNumber(item.sourcePage);
    if (sourcePage != null && sourcePage <= maxPages) pages.add(sourcePage);
  }
  return pages.size;
}
function taobaoSearchEstimatedRemainingPages(options) {
  const maxPages = taobaoSearchProgressMaxPages(options.maxPages, options.totalPages);
  return Math.max(1, maxPages - taobaoSearchCachedFrontPageCount(options));
}
function taobaoSearchRunningMessage(kind, maxPages) {
  const pageScope = maxPages === 1 ? "\u7B2C 1 \u9875" : `\u524D ${maxPages} \u9875`;
  if (kind === "products") return `\u6B63\u5728\u51C6\u5907${pageScope}\u5E76\u4FDD\u5B58\u5546\u54C1\u4FE1\u606F`;
  if (kind === "products-with-images") return `\u6B63\u5728\u51C6\u5907${pageScope}\u5E76\u4FDD\u5B58\u542B\u56FE\u7247\u5546\u54C1\u4FE1\u606F`;
  if (kind === "main-images") return `\u6B63\u5728\u51C6\u5907${pageScope}\u5E76\u4E0B\u8F7D\u5546\u54C1\u4E3B\u56FE`;
  return `\u6B63\u5728\u51C6\u5907${pageScope}\u5E76\u4E0B\u8F7D\u63A8\u5E7F\u8F66\u56FE`;
}
var runTaobaoSearchSnapshotAction = async (context) => {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  if (context.capability === TAOBAO_SEARCH_ESTIMATE_PAGES_CAPABILITY) {
    const kind2 = snapshotKindFromPayload(context.payload) ?? "products";
    const options2 = normalizeTaobaoSearchSnapshotPayload(context.payload, kind2);
    if (!options2) {
      return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u5F53\u524D\u641C\u7D22\u7ED3\u679C\u7F13\u5B58" };
    }
    const maxPages2 = taobaoSearchProgressMaxPages(options2.maxPages, options2.totalPages);
    const cachedPages = taobaoSearchCachedFrontPageCount(options2);
    return {
      status: "done",
      runId,
      context: {
        estimatedPages: taobaoSearchEstimatedRemainingPages(options2),
        maxPages: maxPages2,
        cachedPages
      }
    };
  }
  if (context.capability === TAOBAO_SEARCH_CANCEL_CAPABILITY) {
    if (!context.tabId) {
      return { status: "error", runId, errorCode: "NO_TARGET", message: "\u6CA1\u6709\u627E\u5230\u6B63\u5728\u64CD\u4F5C\u7684\u6DD8\u5B9D\u641C\u7D22\u9875" };
    }
    const active2 = activeTaobaoSearchActions.get(context.tabId);
    if (!active2 || active2.resourceId !== context.resourceId) {
      return { status: "error", runId, errorCode: "ACTION_NOT_RUNNING", message: "\u5F53\u524D\u641C\u7D22\u9875\u4EFB\u52A1\u5DF2\u7ECF\u7ED3\u675F" };
    }
    active2.controller.abort();
    await active2.finished;
    return { status: "done", runId };
  }
  const kind = snapshotKindForCapability(context.capability);
  if (!kind) {
    return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u7684\u6DD8\u5B9D\u641C\u7D22\u52A8\u4F5C" };
  }
  const options = normalizeTaobaoSearchSnapshotPayload(context.payload, kind);
  if (!options) {
    return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u5F53\u524D\u641C\u7D22\u7ED3\u679C\u7F13\u5B58" };
  }
  if (!context.tabId) {
    return { status: "error", runId, errorCode: "NO_TARGET", message: "\u6CA1\u6709\u627E\u5230\u8981\u64CD\u4F5C\u7684\u6DD8\u5B9D\u641C\u7D22\u9875" };
  }
  if (activeTaobaoSearchActions.has(context.tabId)) {
    return { status: "error", runId, errorCode: "ACTION_ALREADY_RUNNING", message: "\u5F53\u524D\u641C\u7D22\u9875\u5DF2\u6709\u4E0B\u8F7D\u4EFB\u52A1\u6B63\u5728\u8FD0\u884C" };
  }
  const controller = new AbortController();
  const signal = context.signal ? AbortSignal.any([controller.signal, context.signal]) : controller.signal;
  let finishAction;
  const finished = new Promise((resolve) => {
    finishAction = resolve;
  });
  activeTaobaoSearchActions.set(context.tabId, {
    resourceId: context.resourceId,
    controller,
    finished
  });
  const maxPages = taobaoSearchProgressMaxPages(options.maxPages, options.totalPages);
  try {
    (0, import_plugins27.updateActionStatus)({
      phase: "running",
      progress: 8,
      message: options.pages?.length ? `\u6B63\u5728\u51C6\u5907\u7B2C ${options.pages.join("\u3001")} \u9875\u5E76\u4FDD\u5B58\u7ED3\u679C` : taobaoSearchRunningMessage(kind, maxPages)
    });
    if (options.automationUrl) {
      const data = rememberTaobaoSearchForAction(context.tabId, await applySearchAutomationFilters(options.automationUrl, signal));
      const pager = await (0, import_plugins27.evalPage)(buildTaobaoSearchPaginationProbeJs());
      const totalPages = pager?.found ? pager.totalPages : data.totalPages;
      const pages = options.pages.filter((page) => !totalPages || page <= totalPages);
      if (!pages.length) return { status: "error", runId, errorCode: "PAGE_OUT_OF_RANGE", message: "\u8BF7\u6C42\u9875\u7801\u8D85\u51FA\u5F53\u524D\u641C\u7D22\u7ED3\u679C\u7684\u603B\u9875\u6570" };
      const message = pages.length < options.pages.length ? `\u5F53\u524D\u4EC5\u6709 ${totalPages} \u9875\uFF0C\u672C\u6B21\u83B7\u53D6\u7B2C ${pages.join("\u3001")} \u9875\u3002` : "";
      Object.assign(options, taobaoSearchActionPayload(data), {
        kind,
        pages,
        maxPages: Math.max(...pages),
        totalPages,
        selectionMessage: [options.selectionMessage, message].filter(Boolean).join(" ") || void 0
      });
    }
    const result = await saveTaobaoSearchSnapshotForSidePanelAction({
      options,
      tabId: context.tabId,
      url: context.url,
      signal
    });
    return { name: kind === "products" || kind === "products-with-images" ? "\u5546\u54C1\u4FE1\u606F" : kind === "main-images" ? "\u5546\u54C1\u4E3B\u56FE" : "\u63A8\u5E7F\u8F66\u56FE", ...result };
  } catch (error) {
    return { status: "error", runId, errorCode: error?.errorCode || "SEARCH_FAILED", message: error instanceof Error ? error.message : String(error) };
  } finally {
    const active2 = activeTaobaoSearchActions.get(context.tabId);
    if (active2?.controller === controller) activeTaobaoSearchActions.delete(context.tabId);
    finishAction();
  }
};

// packages/tx/taobao/search/battlefield/action.ts
var import_plugins30 = require("@dabi/plugins");

// packages/tx/taobao/search/battlefield/model.ts
function battleSales(value) {
  if (value == null || value === "") return null;
  if (typeof value === "number") return Number.isFinite(value) && value >= 0 ? value : null;
  const match = value.replace(/,/g, "").trim().match(/^(\d+(?:\.\d+)?)\s*(万)?\+?\s*(?:人付款|人收货|人支付|付款|收货|已售|件)?$/);
  return match ? Number(match[1]) * (match[2] ? 1e4 : 1) : null;
}
function battleRows(items) {
  const seen = /* @__PURE__ */ new Set();
  return items.filter((item) => item.itemId && !seen.has(item.itemId) && seen.add(item.itemId)).map((item) => {
    const sales = battleSales(item.sales);
    return {
      id: item.itemId,
      title: item.title,
      price: typeof item.price === "number" && Number.isFinite(item.price) && item.price >= 0 ? item.price : null,
      sales,
      salesText: sales == null ? item.sales == null || item.sales === "" ? "\u2014" : String(item.sales) : `${sales}${sales >= 100 ? "+" : ""}`,
      shop: item.shopName || "\u672A\u77E5\u5E97\u94FA",
      shopType: item.sellerType || "",
      loc: item.address || "",
      ad: item.occupyType === "\u5E7F\u544A\u4F4D",
      img: /^https:\/\//.test(item.mainImage || "") ? item.mainImage : "",
      link: `https://item.taobao.com/item.htm?id=${encodeURIComponent(item.itemId)}`,
      brand: "\u5176\u4ED6"
    };
  });
}
function battleEdges(rows, ranges) {
  const official = [...new Set((ranges ?? []).map((r) => r.endPrice).filter((n) => n != null && Number.isFinite(n) && n > 0 && n < 999999999))].sort((a, b) => a - b);
  if (official.length) return { edges: official, rangeSource: "taobao" };
  const prices = rows.map((r) => r.price).filter((p) => p != null).sort((a, b) => a - b);
  const edges = [...new Set([0.3, 0.8, 0.95].map((p) => prices[Math.min(prices.length - 1, Math.ceil(prices.length * p))]).filter((p) => p != null && p > Math.max(0, prices[0])))];
  return { edges, rangeSource: "sample" };
}

// packages/tx/taobao/search/battlefield/page-state.ts
var BATTLE_STATE_SCRIPT = `(() => {
  const snapshot = ${TAOBAO_SEARCH_PRICE_RANGES_EXTRACT_JS};
  if (!snapshot) return null;
  const el = document.querySelector('#sortBarWrap_left');
  let fiber = el[Object.keys(el).find(k => k.startsWith('__reactFiber$'))];
  for(let depth=0; fiber && depth<4; depth++,fiber=fiber.return) {
    for(let hook=fiber.memoizedState,index=0;hook&&index<30;index++,hook=hook.next) {
      const value=hook.memoizedState;
      const store=Array.isArray(value)&&Array.isArray(value[1])?value[1][0]:null;
      if(typeof store?.getState!=='function') continue;
      const state=store.getState()?.srp;
      if(!state) continue;
      const empty = v => v == null || v === '' || v === false || (Array.isArray(v) && v.length === 0);
      return { ...snapshot, totalPages:Number(state.totalPage)||null,
        filtersClear:(state.tab === 'all' || !state.tab) &&
          ['service','prop','loc','filterTag','startPrice','endPrice','activityKey','shopTopFilter','topFilter','shop_type','rele_field','good_rate','couponFilter'].every(k=>empty(state[k])),
        href:location.href };
    }
  }
  return null;
})()`;
function battleSearchUrl(keyword) {
  const url = new URL("https://s.taobao.com/search");
  url.searchParams.set("q", keyword);
  url.searchParams.set("tab", "all");
  url.searchParams.set("page", "1");
  return url.href;
}
function saleSort(sort) {
  return sort === "_sale" || sort === "sale-desc";
}
var BATTLE_SALES_CLICK_SCRIPT = {
  id: "__inline:taobao-battlefield-sales",
  platform: "taobao",
  name: "\u5207\u6362\u9500\u91CF\u6392\u5E8F",
  steps: [
    { id: "markSalesSort", description: "\u5B9A\u4F4D\u9500\u91CF\u6392\u5E8F", action: "execute", params: {
      fn: `() => {
        const bar=document.querySelector('#sortBarWrap_left');
        const button=bar&&Array.from(bar.querySelectorAll('*')).find(e=>e.children.length===0&&e.textContent.trim()==='\u9500\u91CF');
        if(!button)throw new Error('\u6CA1\u6709\u627E\u5230\u9500\u91CF\u6392\u5E8F\uFF0C\u8BF7\u7B49\u5F85\u9875\u9762\u52A0\u8F7D\u5B8C\u6210');
        button.setAttribute('data-dabi-battle-sales','true');return true;
      }`
    } },
    {
      id: "clickSalesSort",
      description: "\u5207\u6362\u9500\u91CF\u6392\u5E8F",
      action: "click",
      target: { selector: '[data-dabi-battle-sales="true"]' },
      postWait: [1e3, 1600]
    }
  ]
};

// packages/tx/taobao/search/battlefield/popup.ts
var import_plugins28 = require("@dabi/plugins");

// packages/tx/taobao/search/battlefield/browser-sources.generated.json
var browserSource = '"use strict";\n(() => {\n  // packages/tx/taobao/search/battlefield/style.css\n  var style_default = \':root { color-scheme: light; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; font-size: 12px; line-height: 1.45; color: var(--battle-text); background: var(--battle-background); }\\n* { box-sizing: border-box; }\\n:where(dabi-battlefield-box) { unicode-bidi: isolate; }\\n:where(dabi-battlefield-box:not([hidden])) { display: block; }\\nhtml, body { width: 100%; height: 100%; margin: 0; overflow: hidden; }\\nbody, button, input { font: inherit; color: inherit; }\\nbutton { cursor: pointer; }\\nbutton:focus-visible, input:focus-visible, a:focus-visible, [tabindex="0"]:focus-visible { outline: 2px solid var(--battle-accent); outline-offset: 2px; }\\na { color: var(--battle-accent); text-decoration: none; }\\n.shop-cell a:hover, .horizontal-table td a:hover, .img-info .product-title:hover { text-decoration: underline; }\\n.battle-shell { position: relative; width: 100%; height: 100%; display: flex; flex-direction: column; background: var(--battle-background); }\\n.battle-header { height: 44px; flex: 0 0 44px; display: flex; align-items: center; gap: 9px; padding: 0 14px; border-bottom: 1px solid var(--battle-border); background: var(--battle-background); }\\n.battle-heading { min-width: 0; display: flex; align-items: baseline; gap: 9px; }\\n.battle-heading h1 { overflow: hidden; text-overflow: ellipsis; margin: 0; font-size: 13px; font-weight: 600; white-space: nowrap; }\\n.battle-heading p { margin: 0; color: var(--battle-muted); white-space: nowrap; }\\n.battle-context { min-width: 0; display: flex; align-items: center; gap: 6px; margin-left: auto; overflow: hidden; }\\n.battle-context span { flex: 0 0 auto; height: 23px; padding: 3px 8px; color: var(--battle-muted); background: var(--battle-surface-muted); border-radius: 4px; white-space: nowrap; }\\n.battle-content { min-height: 0; flex: 1; overflow: auto; padding: 0 12px 12px; scrollbar-width: thin; }\\n.summary-section { margin-top: 12px; }\\n.section { margin-bottom: 12px; padding: 12px; border: 1px solid var(--battle-border); border-radius: 8px; background: var(--battle-surface); }\\n.section-head { display: flex; align-items: center; justify-content: space-between; gap: 14px; margin-bottom: 12px; }\\n.section-head h2 { display: flex; align-items: baseline; flex-wrap: wrap; gap: 3px; margin: 0; padding-left: 9px; border-left: 4px solid var(--battle-accent); color: var(--battle-accent); font-size: 15px; font-weight: 700; line-height: 28px; }\\n.section-head h2 span { color: var(--battle-muted); font-size: 11px; font-weight: 400; }\\n.kpi-grid { display: grid; grid-template-columns: repeat(9, minmax(104px, 1fr)); gap: 10px; }\\n.kpi { min-width: 0; padding: 13px 10px; border: 1px solid transparent; border-radius: 8px; background: var(--battle-accent-soft); text-align: center; }\\n.kpi .label { margin-bottom: 5px; color: var(--battle-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\\n.kpi .value { color: var(--battle-accent); font-size: 20px; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\\n.estimate { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-top: 10px; color: var(--battle-muted); }\\n.estimate-label { color: var(--battle-text); font-weight: 600; }\\n.share-input { display: inline-flex; align-items: center; height: 27px; border: 1px solid var(--battle-border); border-radius: 5px; background: var(--battle-surface); overflow: hidden; }\\n.share-input:focus-within { border-color: var(--battle-accent); box-shadow: 0 0 0 2px var(--battle-accent-soft); }\\n.share-input input { width: 46px; height: 25px; padding: 0 2px 0 8px; border: 0; outline: 0; font-variant-numeric: tabular-nums; }\\n.share-input b { padding-right: 7px; font-weight: 400; }\\n.estimate-note { padding-left: 7px; border-left: 1px solid var(--battle-border); }\\n.charts-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: start; gap: 16px; }\\n.chart-box { min-width: 0; }\\n.chart-title { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-start; gap: 10px; min-height: 24px; margin-bottom: 8px; }\\n.chart-title h3 { display: inline-flex; align-items: center; gap: 5px; margin: 0; color: var(--battle-text); font-size: 13px; font-weight: 600; white-space: nowrap; }\\n.chart-title svg { width: 14px; height: 14px; fill: none; stroke: var(--battle-accent); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }\\n.chart-title svg.brand-icon { stroke: #36a875; }\\n.chart-title svg.region-icon { stroke: #f29b38; }\\n.chart-title span { color: var(--battle-accent); font-size: 11px; }\\n.chart-list { overflow: visible; }\\n.bar-row { width: 100%; min-height: 24px; display: flex; align-items: center; margin-bottom: 3px; cursor: pointer; }\\n.bar-row:hover .bar-label, .bar-row.is-selected .bar-label { color: var(--battle-accent); }\\n.bar-label { width: 110px; flex: 0 0 110px; padding-right: 6px; overflow: hidden; color: var(--battle-text); text-overflow: ellipsis; white-space: nowrap; text-align: right; }\\n.bar-track { position: relative; flex: 1; height: 8px; border-radius: 4px; background: var(--battle-surface-muted); overflow: hidden; }\\n.bar-fill { display: block; min-width: 2px; height: 100%; border-radius: inherit; background: var(--bar-color, var(--battle-accent)); transition: width .2s, filter .12s; }\\n.bar-count { width: 40px; flex: 0 0 40px; margin-left: 5px; color: var(--battle-muted); font-size: 10px; font-variant-numeric: tabular-nums; }\\n.section-footnote { margin: 9px 0 0; color: var(--battle-muted); font-size: 11px; }\\n.ghost-button, .primary-button { display: inline-flex; align-items: center; justify-content: center; height: 29px; padding: 0 10px; border-radius: 5px; white-space: nowrap; }\\n.ghost-button { border: 1px solid var(--battle-border); background: var(--battle-surface); }\\n.ghost-button:hover { color: var(--battle-accent); border-color: var(--battle-accent); background: var(--battle-hover); }\\n.primary-button { border: 1px solid var(--battle-accent); background: var(--battle-accent); color: var(--battle-on-accent); }\\n.primary-button:hover { border-color: var(--battle-accent-dark); background: var(--battle-accent-dark); }\\n.export-actions { display: flex; flex: 0 0 auto; align-items: center; gap: 8px; }\\n.export-actions [role="status"] { max-width: 160px; color: var(--battle-muted); font-size: 11px; }\\n.export-actions [role="status"]:empty { display: none; }\\n.export-button { height: 25px; padding: 0 8px; gap: 5px; flex: 0 0 auto; font-size: 12px; }\\n.export-button svg { width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }\\n.export-button .export-spinner { display: none; }\\n.export-button[aria-busy="true"] .export-download { display: none; }\\n.export-button[aria-busy="true"] .export-spinner { display: block; animation: battleExportSpin .8s linear infinite; }\\n@keyframes battleExportSpin { to { transform: rotate(360deg); } }\\n.export-button:disabled { cursor: wait; opacity: .7; }\\n.detail-head { margin-bottom: 10px; flex-wrap: wrap; }\\n.detail-toolbar { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 12px; margin-top: 12px; }\\n.detail-actions { display: flex; align-items: center; flex: 0 0 auto; flex-wrap: wrap; gap: 8px; max-width: 100%; margin-left: auto; }\\n.view-toggle { display: inline-flex; flex: 0 0 auto; }\\n.view-toggle button { height: 29px; padding: 0 12px; border: 1px solid var(--battle-border); border-radius: 0; background: var(--battle-surface); color: var(--battle-muted); }\\n.view-toggle button + button { margin-left: -1px; }\\n.view-toggle button:first-child { border-radius: 5px 0 0 5px; }\\n.view-toggle button:last-child { border-radius: 0 5px 5px 0; }\\n.view-toggle button:hover { color: var(--battle-accent); }\\n.view-toggle button.active { position: relative; z-index: 1; color: var(--battle-accent); border-color: var(--battle-accent); background: var(--battle-accent-soft); }\\n.band-config { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 12px; padding: 10px 11px; border: 1px solid var(--battle-border); border-radius: 7px; background: var(--battle-surface-muted); }\\n.band-control, #bandInputs, .band-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }\\n.band-actions .band-count-button { width: 29px; min-width: 29px; padding: 0; font-size: 18px; line-height: 1; }\\n.band-count-button:disabled { opacity: .4; cursor: default; }\\n.band-control label { margin-right: 4px; color: var(--battle-muted); font-weight: 600; }\\n.band-control input { width: 64px; height: 29px; padding: 0 7px; border: 1px solid var(--battle-border); border-radius: 5px; background: var(--battle-surface); text-align: center; outline: 0; font-variant-numeric: tabular-nums; }\\n.band-control input:focus { border-color: var(--battle-accent); box-shadow: 0 0 0 2px var(--battle-accent-soft); }\\n.range-symbol { color: var(--battle-placeholder); }\\n.range-edge { color: var(--battle-muted); }\\n.selection-hint { align-self: flex-start; flex: 1 1 320px; min-width: 0; margin: 0; color: var(--battle-muted); font-size: 11px; }\\n.selection-hint.has-selection b { padding: 2px 6px; border-radius: 4px; background: var(--battle-highlight); color: var(--battle-highlight-text); font-weight: 600; }\\n.table-wrap { container-type: inline-size; margin-top: 0; overflow: visible; }\\n#tableWrap thead, .band-img-header { position: sticky; top: 0; z-index: 2; }\\n#tableWrap thead { background: var(--battle-surface); }\\n#tableWrap .sticky-gap th { height: 12px; padding: 0; border: 0; background: var(--battle-surface); line-height: 0; }\\ntable { width: 100%; border-collapse: separate; border-spacing: 0; margin-bottom: 0; font-size: 11px; }\\nth, td { height: 31px; padding: 5px 8px; border-right: 1px solid var(--battle-border); border-bottom: 1px solid var(--battle-border); text-align: center; white-space: nowrap; }\\nth:first-child, td:first-child { border-left: 1px solid var(--battle-border); }\\nthead tr:has(.band-header) th:not(.band-gap) { border-top: 1px solid var(--battle-border); }\\nth { background: var(--battle-surface-muted); color: var(--battle-muted); font-weight: 500; }\\n.vertical-table tbody tr.product-hover > td, .horizontal-table td.product-hover { background: var(--battle-hover); }\\n.vertical-table tbody tr.row-hl > td, .horizontal-table tbody td.row-hl { background-color: var(--battle-highlight) !important; color: var(--battle-text); font-weight: 700; }\\n.band-header { padding: 0; background: var(--battle-band-background) !important; color: var(--battle-accent-dark) !important; }\\n.band-summary { min-height: 35px; display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 6px 14px; padding: 7px 12px; font-size: 12px; line-height: 1.45; font-weight: 400; color: var(--battle-accent-dark); white-space: normal; }\\n.band-summary strong { color: inherit; font-size: inherit; font-weight: 700; white-space: nowrap; }\\n.band-summary span { color: var(--battle-muted); font-weight: 400; white-space: nowrap; }\\n.horizontal-table { table-layout: fixed; min-width: calc(var(--band-count) * 180px + (var(--band-count) - 1) * 12px); }\\n.horizontal-table .band-header { vertical-align: top; }\\n.horizontal-table col.band-gap { width: 12px; }\\n.horizontal-table th:not(.band-gap), .horizontal-table td:not(.band-gap) { border-left: 1px solid var(--battle-border); }\\n.horizontal-table .band-gap { border: 0; padding: 0; background: transparent; }\\n.horizontal-table td { text-align: left; vertical-align: top; line-height: 1.7; }\\n.horizontal-product-line { display: flex; align-items: center; justify-content: space-between; gap: 12px; }\\n.horizontal-product-line > a, .horizontal-product-brand { min-width: 0; overflow: hidden; text-overflow: ellipsis; }\\n.horizontal-product-right { flex-shrink: 0; text-align: right; }\\n.vertical-table { table-layout: fixed; min-width: 920px; }\\n.vertical-table .col-index { width: 48px; }\\n.vertical-table .col-sales { width: calc((max(920px, 100cqw) - 48px) * .12); }\\n.vertical-table .col-price { width: calc((max(920px, 100cqw) - 48px) * .12); }\\n.vertical-table .col-shop { width: calc((max(920px, 100cqw) - 48px) * .32); }\\n.vertical-table .col-brand { width: calc((max(920px, 100cqw) - 48px) * .28); }\\n.vertical-table .col-region { width: calc((max(920px, 100cqw) - 48px) * .16); }\\n.vertical-table td { max-width: none; overflow: hidden; text-overflow: ellipsis; }\\n.index-cell { width: 48px; color: var(--battle-placeholder); }\\n.shop-cell { max-width: 220px; overflow: hidden; text-overflow: ellipsis; text-align: left; }\\n.shop-label { display: inline-flex; align-items: center; min-width: 0; max-width: 100%; vertical-align: middle; }\\n.shop-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\\n.vertical-table tbody tr.product-row { cursor: default; }\\n.vertical-table td[data-type] { cursor: pointer; }\\n.brand-cell { max-width: 160px; overflow: hidden; text-overflow: ellipsis; color: var(--battle-accent); cursor: pointer; }\\n.price-cell { font-weight: 600; font-variant-numeric: tabular-nums; }\\n.sales-high { color: var(--battle-danger); font-weight: 600; }\\n.sales-mid { color: var(--battle-warning); }\\n.cell-muted { color: var(--battle-muted); }\\n.tag-tmall, .tag-tb { display: inline-grid; place-items: center; min-width: 14px; height: 14px; margin-right: 4px; border-radius: 3px; color: #fff; font-size: 9px; font-weight: 400; line-height: 1; vertical-align: -1px; }\\n.shop-label .tag-tmall, .shop-label .tag-tb { display: inline-flex; align-items: center; justify-content: center; flex: 0 0 14px; width: 14px; height: 14px; padding: 0; line-height: 14px; vertical-align: middle; }\\n.tag-tmall { background: var(--battle-tmall); }\\n.tag-tb { background: var(--battle-taobao); }\\n.img-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(158px, 1fr)); align-content: start; gap: 12px; padding: 12px; border: 1px solid var(--battle-border); border-top: 0; }\\n.band-img-header { display: grid; padding-top: 12px; background: var(--battle-surface); color: var(--battle-accent-dark); }\\n.band-img-header .band-summary { align-content: flex-start; border: 1px solid var(--battle-border); background: var(--battle-band-background); }\\n.img-bands-vertical { display: grid; gap: 0; }\\n.img-bands-horizontal { display: grid; grid-template-columns: repeat(var(--band-count), minmax(184px, 1fr)); column-gap: 12px; row-gap: 0; }\\n.img-band { min-width: 0; overflow: clip; background: var(--battle-gallery-background); }\\n.img-bands-horizontal > .img-band { display: grid; grid-template-rows: subgrid; grid-row: span 2; row-gap: 0; align-content: start; }\\n.img-card { min-width: 0; border: 1px solid var(--battle-card-border); background: var(--battle-surface); overflow: hidden; cursor: pointer; }\\n.battle-shell:has(#hintText.has-selection) .img-card:not(.hl) { filter: grayscale(1); opacity: .25; }\\n.product-image { display: block; height: 150px; background: var(--battle-surface-muted); overflow: hidden; }\\n.product-image img, .image-empty { width: 100%; height: 100%; display: block; object-fit: contain; }\\n.image-empty { display: grid; place-items: center; color: var(--battle-muted); }\\n#shareError { color: var(--battle-danger); }\\n.share-input:has([aria-invalid="true"]) { border-color: var(--battle-danger); }\\n.img-info { padding: 9px; }\\n.card-numbers { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; white-space: nowrap; }\\n.card-numbers strong { flex-shrink: 0; color: var(--battle-warning); font-size: 14px; }\\n.card-numbers span { min-width: 0; overflow: hidden; text-overflow: ellipsis; color: var(--battle-muted); font-size: 11px; }\\n.img-info > p { height: 35px; margin: 6px 0; overflow: hidden; color: var(--battle-text); line-height: 1.45; }\\n.img-info .shop { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\\n.empty { padding: 48px; border: 1px dashed var(--battle-border); border-radius: 7px; color: var(--battle-muted); text-align: center; }\\n@media (max-width: 1180px) { .kpi-grid { grid-template-columns: repeat(3, 1fr); } }\\n@media (max-width: 900px) { .battle-context span:last-child { display: none; } .charts-row { grid-template-columns: 1fr; } }\\n@media (max-width: 680px) { .battle-heading p { display: none; } .battle-context { display: none; } .export-actions { margin-left: auto; } .kpi-grid { grid-template-columns: repeat(2, 1fr); } .detail-head { align-items: flex-start; flex-direction: column; } .detail-actions { flex-wrap: wrap; } .band-actions { justify-content: flex-start; } }\\n@media (prefers-reduced-motion: reduce) { .bar-fill { transition: none; } }\\n\';\n\n  // packages/tx/taobao/search/battlefield/loading-shell.ts\n  var battleSkeleton = `\n<style>\n#dabi-battlefield .battle-skeleton { position:absolute;inset:0;padding:14px;overflow:hidden;pointer-events:none;background:var(--battle-background); }\n#dabi-battlefield .battle-skeleton * { box-sizing:border-box; }\n#dabi-battlefield .skeleton-section { margin-bottom:12px;padding:14px;border:1px solid var(--battle-border);border-radius:8px;background:var(--battle-surface); }\n#dabi-battlefield .skeleton-heading { width:150px;height:15px;margin:4px 0 18px;border-radius:4px;background:var(--battle-border); }\n#dabi-battlefield .skeleton-kpis { display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:10px; }\n#dabi-battlefield .skeleton-kpi { height:76px;border-radius:8px;background:var(--battle-accent-soft);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px; }\n#dabi-battlefield .skeleton-kpi i { display:block;width:42%;height:9px;border-radius:3px;background:var(--battle-border); }\n#dabi-battlefield .skeleton-kpi i+i { width:60%;height:16px; }\n#dabi-battlefield .skeleton-charts { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px; }\n#dabi-battlefield .skeleton-chart-row { display:flex;align-items:center;gap:12px;height:27px; }\n#dabi-battlefield .skeleton-chart-row i { width:24%;height:9px;border-radius:3px;background:var(--battle-border); }\n#dabi-battlefield .skeleton-chart-row b { flex:1;height:8px;border-radius:3px;background:var(--battle-surface-muted);overflow:hidden; }\n#dabi-battlefield .skeleton-chart-row b:before { content:\'\';display:block;width:var(--length);height:100%;background:var(--battle-border);border-radius:3px; }\n#dabi-battlefield .skeleton-table-head { height:32px;background:var(--battle-accent-soft);border-radius:4px 4px 0 0; }\n#dabi-battlefield .skeleton-table-row { display:grid;grid-template-columns:5% 32% 18% 18% 17% 10%;height:32px;border-bottom:1px solid var(--battle-border); }\n#dabi-battlefield .skeleton-table-row i { display:block;width:55%;height:8px;margin:auto;border-radius:3px;background:var(--battle-surface-muted); }\n@media(max-width:700px){#dabi-battlefield .skeleton-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}#dabi-battlefield .skeleton-charts{gap:12px}}\n</style>\n<dabi-battlefield-box class="battle-skeleton" aria-hidden="true" inert>\n  <dabi-battlefield-box class="skeleton-section"><dabi-battlefield-box class="skeleton-heading"></dabi-battlefield-box><dabi-battlefield-box class="skeleton-kpis">${\'<dabi-battlefield-box class="skeleton-kpi"><i></i><i></i></dabi-battlefield-box>\'.repeat(9)}</dabi-battlefield-box></dabi-battlefield-box>\n  <dabi-battlefield-box class="skeleton-section"><dabi-battlefield-box class="skeleton-heading"></dabi-battlefield-box><dabi-battlefield-box class="skeleton-charts">${Array.from({ length: 3 }, () => `<dabi-battlefield-box>${[92, 79, 65, 54, 43, 34, 27, 18].map((length) => `<dabi-battlefield-box class="skeleton-chart-row"><i></i><b style="--length:${length}%"></b></dabi-battlefield-box>`).join("")}</dabi-battlefield-box>`).join("")}</dabi-battlefield-box></dabi-battlefield-box>\n  <dabi-battlefield-box class="skeleton-section"><dabi-battlefield-box class="skeleton-heading"></dabi-battlefield-box><dabi-battlefield-box class="skeleton-table-head"></dabi-battlefield-box>${`<dabi-battlefield-box class="skeleton-table-row">${"<i></i>".repeat(6)}</dabi-battlefield-box>`.repeat(10)}</dabi-battlefield-box>\n</dabi-battlefield-box>`;\n  function battleTitle(keyword) {\n    return `\\u8FBE\\u6BD4AI\\uFF1A\\u6218\\u573A\\u6C99\\u76D8${keyword ? ` \\xB7 ${keyword}` : ""}`;\n  }\n\n  // packages/tx/taobao/search/battlefield/model.ts\n  function battleStats(rows, share = 0.3) {\n    const knownSales = rows.filter((row) => row.sales != null);\n    const totalSales = rows.reduce((sum, row) => sum + (row.sales ?? 0), 0);\n    const prices = rows.map((r) => r.price).filter((p) => p != null);\n    const shops = /* @__PURE__ */ new Map();\n    for (const r of rows) shops.set(r.shop, (shops.get(r.shop) ?? 0) + (r.sales ?? 0));\n    const ratio = (values) => totalSales ? values.sort((a, b) => b - a).slice(0, 3).reduce((a, b) => a + b, 0) / totalSales * 100 : null;\n    return {\n      count: rows.length,\n      shops: shops.size,\n      totalSales: knownSales.length ? totalSales : null,\n      avgPrice: prices.length ? prices.reduce((a, b) => a + b, 0) / prices.length : null,\n      avgSales: knownSales.length ? totalSales / knownSales.length : null,\n      maxSales: knownSales.length ? knownSales.reduce((max, row) => Math.max(max, row.sales), 0) : null,\n      itemCR3: ratio(rows.map((r) => r.sales ?? 0)),\n      shopCR3: ratio([...shops.values()]),\n      estimate: rows.some((r) => r.sales != null) && share > 0 && share <= 1 ? Math.round(totalSales / share) : null,\n      unknownSales: rows.filter((r) => r.sales == null).length\n    };\n  }\n\n  // packages/tx/taobao/search/battlefield/theme.ts\n  var palettes = {\n    green: { accent: "#078848", dark: "#066e3b", soft: "#eaf8f0", hover: "#f5faf7" },\n    blue: { accent: "#2563eb", dark: "#1d4ed8", soft: "#eef4ff", hover: "#f5f8ff" },\n    orange: { accent: "#bf432b", dark: "#9b3422", soft: "#fff1ed", hover: "#fff8f5" },\n    purple: { accent: "#7c3fc5", dark: "#63329e", soft: "#f5effd", hover: "#faf7fe" }\n  };\n  function customPalette(hue) {\n    const normalized = Math.round((hue % 360 + 360) % 360 * 100) / 100;\n    const color = (lightness, chroma) => `oklch(${lightness} ${chroma} ${normalized})`;\n    return { accent: color(0.52, 0.15), dark: color(0.44, 0.13), soft: color(0.97, 0.018), hover: color(0.988, 8e-3) };\n  }\n  function battleThemeValues(theme) {\n    const palette = theme?.colorTheme === "custom" && Number.isFinite(theme.accentHue) ? customPalette(theme.accentHue) : theme?.colorTheme && Object.hasOwn(palettes, theme.colorTheme) ? palettes[theme.colorTheme] : palettes.green;\n    return {\n      accent: palette.accent,\n      "accent-dark": palette.dark,\n      "accent-soft": palette.soft,\n      hover: palette.hover,\n      text: "#1f2329",\n      muted: "#646a73",\n      placeholder: "#8f959e",\n      border: "#dee3e8",\n      "card-border": "#e9edf1",\n      background: "#f7f8fa",\n      surface: "#ffffff",\n      "surface-muted": "#f5f6f7",\n      "gallery-background": `color-mix(in srgb, ${palette.soft} 70%, #ffffff)`,\n      "on-accent": "#ffffff",\n      warning: "#a9510b",\n      "warning-soft": "#fff5ec",\n      danger: "#c93737",\n      highlight: "#fff176",\n      "highlight-soft": "#fffde7",\n      "highlight-text": "#6b5a00",\n      "band-background": `color-mix(in srgb, ${palette.soft} 96%, ${palette.accent})`,\n      tmall: "#d94a42",\n      taobao: "#ef7d22",\n      ad: "#7c5fb8",\n      shadow: "#18212b24",\n      backdrop: "#18212b40",\n      "loading-backdrop": "#ffffffdc"\n    };\n  }\n  function battleThemeStyle(theme) {\n    return Object.entries(battleThemeValues(theme)).map(([key, value]) => `--battle-${key}:${value}`).join(";");\n  }\n\n  // packages/tx/taobao/search/battlefield/close-button.ts\n  var closeButtonIcon = \'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m18 6-12 12M6 6l12 12"/></svg>\';\n  var closeButtonStyle = `\nbutton.battle-close{width:29px;height:29px;flex:0 0 29px;display:grid;place-items:center;padding:0;border:1px solid transparent;border-radius:5px;background:transparent;color:var(--battle-muted);cursor:pointer}\nbutton.battle-close:hover{color:var(--battle-accent);background:var(--battle-hover);border-color:var(--battle-border)}\nbutton.battle-close:focus-visible{outline:2px solid var(--battle-accent);outline-offset:2px}\nbutton.battle-close svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}\n`;\n\n  // packages/tx/taobao/search/battlefield/browser.ts\n  function renderBattlefield() {\n    const data = window.__DABI_BATTLE_DATA__;\n    const rows = data.rows;\n    const standalone = window.__DABI_BATTLE_STANDALONE__ === true;\n    const host = window.__DABI_BATTLE_HOST__;\n    const savedView = window.__DABI_BATTLE_VIEW__;\n    let edges = [...savedView?.edges ?? data.edges];\n    let view = savedView?.view ?? "table";\n    let direction = savedView?.direction ?? "v";\n    let selection = savedView?.selection ?? null;\n    const chartColors = ["#4f7cff", "#36a875", "#f29b38", "#df6262", "#886ee6", "#32a3b5", "#d2a033", "#d45f91", "#7fa84d", "#5c73c9", "#45a092", "#c88746", "#9b69c7", "#5297d1", "#c75d6d"];\n    const escape = (value) => String(value ?? "").replace(/[&<>"\']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", \'"\': "&quot;", "\'": "&#39;" })[character]);\n    const num = (value, decimals = 0) => value == null || !Number.isFinite(value) ? "\\u2014" : value.toLocaleString("zh-CN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });\n    const amount = (value) => value == null ? "\\u2014" : `\\xA5${num(value, 2)}`;\n    const pages = [...new Set(data.pages)].sort((a, b) => a - b);\n    const pagesText = pages.every((page, index) => page === index + 1) ? `\\u524D ${pages.length} \\u9875` : `\\u7B2C ${pages.join("\\u3001")} \\u9875`;\n    document.documentElement.style.cssText = battleThemeStyle(data.theme);\n    const style = document.createElement("style");\n    style.textContent = style_default + (standalone ? "" : closeButtonStyle);\n    document.head.append(style);\n    document.title = battleTitle(data.keyword);\n    document.body.innerHTML = `\n  <dabi-battlefield-box class="battle-shell" role="${standalone ? "main" : "dialog"}" ${standalone ? "" : \'aria-modal="true"\'} aria-label="${escape(data.keyword)}\\u6218\\u573A\\u6C99\\u76D8">\n    <header class="battle-header">\n      <dabi-battlefield-box class="battle-heading"><h1 title="${escape(battleTitle(data.keyword))}">${escape(battleTitle(data.keyword))}</h1></dabi-battlefield-box>\n      <dabi-battlefield-box class="battle-context" aria-label="\\u6570\\u636E\\u8303\\u56F4"><span>\\u9500\\u91CF\\u6392\\u5E8F</span><span>${pagesText}</span><span>${rows.length} \\u4E2A\\u5546\\u54C1</span><span>${escape(data.createdAt)}</span></dabi-battlefield-box>\n      ${standalone ? "" : \'<dabi-battlefield-box class="export-actions"><span id="exportStatus" role="status"></span><button class="primary-button export-button" id="exportBattle" type="button" title="\\u5C06\\u6574\\u4E2A\\u6C99\\u76D8\\u4FDD\\u5B58\\u4E3A HTML\\uFF0C\\u56FE\\u7247\\u901A\\u8FC7\\u539F\\u94FE\\u63A5\\u52A0\\u8F7D"><svg class="export-download" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4"/></svg><svg class="export-spinner" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" stroke-dasharray="38 13"/></svg><span>\\u5BFC\\u51FA\\u6C99\\u76D8</span></button></dabi-battlefield-box>\'}\n      ${standalone ? "" : `<button class="battle-close" type="button" aria-label="\\u5173\\u95ED\\u6218\\u573A\\u6C99\\u76D8" title="\\u5173\\u95ED">${closeButtonIcon}</button>`}\n    </header>\n    <main class="battle-content">\n      <section class="section summary-section">\n        <dabi-battlefield-box class="section-head"><h2>\\u4E00\\u3001\\u6570\\u636E\\u6C47\\u603B</h2></dabi-battlefield-box>\n        <dabi-battlefield-box class="kpi-grid" id="kpiGrid"></dabi-battlefield-box>\n        <dabi-battlefield-box class="estimate"><span class="estimate-label">\\u9884\\u4F30\\u53E3\\u5F84</span><span>\\u6837\\u672C\\u9500\\u91CF \\xF7 \\u5047\\u8BBE\\u8986\\u76D6\\u6BD4\\u4F8B</span><span class="share-input"><input id="share" type="number" value="30" min="1" max="100" step="1" aria-label="\\u5047\\u8BBE\\u8986\\u76D6\\u6BD4\\u4F8B"><b>%</b></span><span class="estimate-note">\\u4EC5\\u4F5C\\u89C4\\u6A21\\u4F30\\u7B97\\uFF0C\\u5E76\\u975E\\u5E73\\u53F0\\u5B9E\\u9645\\u603B\\u91CF</span><span id="shareError" role="status"></span></dabi-battlefield-box>\n      </section>\n      <section class="section distribution-section">\n        <dabi-battlefield-box class="section-head"><h2>\\u4E8C\\u3001\\u54C1\\u724C / \\u5E97\\u94FA / \\u533A\\u57DF\\u5206\\u5E03 <span>\\uFF08\\u70B9\\u51FB\\u4EFB\\u4E00\\u6761\\u5F62\\u53EF\\u5728\\u4E0B\\u65B9\\u8868\\u683C\\u9AD8\\u4EAE\\u540C\\u7C7B\\uFF09</span></h2></dabi-battlefield-box>\n        <dabi-battlefield-box class="charts-row">\n          <article class="chart-box"><dabi-battlefield-box class="chart-title"><h3><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6M9 10h.01M15 10h.01M12 10h.01M12 13h.01M9 13h.01M15 13h.01"/></svg>\\u5E97\\u94FA TOP 15\\uFF08\\u6309\\u9500\\u91CF\\uFF09</h3><span>\\u70B9\\u51FB\\u7B5B\\u9009</span></dabi-battlefield-box><dabi-battlefield-box class="chart-list" id="shopChart"></dabi-battlefield-box></article>\n          <article class="chart-box"><dabi-battlefield-box class="chart-title"><h3><svg class="brand-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m20.59 13.41-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.83Z"/><circle cx="7" cy="7" r="1.5"/></svg>\\u54C1\\u724C TOP 15\\uFF08\\u6309\\u51FA\\u73B0\\u6B21\\u6570\\uFF09</h3></dabi-battlefield-box><dabi-battlefield-box class="chart-list" id="brandChart"></dabi-battlefield-box></article>\n          <article class="chart-box"><dabi-battlefield-box class="chart-title"><h3><svg class="region-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z"/><circle cx="12" cy="10" r="3"/></svg>\\u533A\\u57DF TOP 15\\uFF08\\u6309\\u5546\\u54C1\\u6570\\uFF09</h3></dabi-battlefield-box><dabi-battlefield-box class="chart-list" id="locChart"></dabi-battlefield-box></article>\n        </dabi-battlefield-box>\n        <p class="section-footnote">\\u65E0\\u6CD5\\u786E\\u8BA4\\u7684\\u54C1\\u724C\\uFF0C\\u7EDF\\u4E00\\u5F52\\u4E3A\\u201C\\u5176\\u4ED6\\u201D\\u3002</p>\n      </section>\n      <section class="section detail-section">\n        <dabi-battlefield-box class="section-head detail-head"><h2>\\u4E09\\u3001\\u4EF7\\u683C\\u533A\\u95F4 \\xD7 \\u5546\\u54C1\\u660E\\u7EC6</h2></dabi-battlefield-box>\n        <dabi-battlefield-box class="band-config" title="${data.rangeSource === "taobao" ? "\\u9ED8\\u8BA4\\u4F7F\\u7528\\u6DD8\\u5B9D\\u63A8\\u8350\\u4EF7\\u683C\\u533A\\u95F4" : "\\u6DD8\\u5B9D\\u672A\\u63D0\\u4F9B\\u533A\\u95F4\\uFF0C\\u6309\\u6837\\u672C\\u4EF7\\u683C\\u5206\\u5E03\\u4EE5 30% / 50% / 15% / 5% \\u5206\\u6863\\uFF1B\\u540C\\u4EF7\\u5546\\u54C1\\u5F52\\u540C\\u6863\\uFF0C\\u5B9E\\u9645\\u5360\\u6BD4\\u53EF\\u80FD\\u4E0D\\u540C"}\\uFF1B\\u533A\\u95F4\\u5DE6\\u95ED\\u53F3\\u5F00"><dabi-battlefield-box class="band-control"><label>\\u4EF7\\u683C\\u533A\\u95F4\\uFF1A</label><span id="bandInputs"></span></dabi-battlefield-box><dabi-battlefield-box class="band-actions"><button class="ghost-button band-count-button" id="addBand" type="button" aria-label="\\u589E\\u52A0\\u4EF7\\u683C\\u5206\\u754C" title="\\u589E\\u52A0\\u4EF7\\u683C\\u5206\\u754C">\\uFF0B</button><button class="ghost-button band-count-button" id="removeBand" type="button" aria-label="\\u51CF\\u5C11\\u4EF7\\u683C\\u5206\\u754C" title="\\u79FB\\u9664\\u6700\\u540E\\u4E00\\u4E2A\\u4EF7\\u683C\\u5206\\u754C">\\uFF0D</button><button class="primary-button" id="apply" type="button">\\u5E94\\u7528</button><button class="ghost-button" id="reset" type="button">\\u6062\\u590D\\u9ED8\\u8BA4</button></dabi-battlefield-box></dabi-battlefield-box>\n        <dabi-battlefield-box class="detail-toolbar"><p class="selection-hint" id="hintText" aria-live="polite">\\u70B9\\u51FB\\u56FE\\u8868\\u6216\\u5546\\u54C1\\u884C\\u9AD8\\u4EAE\\u540C\\u7C7B\\u5546\\u54C1\\uFF0C\\u518D\\u70B9\\u5DF2\\u9AD8\\u4EAE\\u9879\\u53D6\\u6D88\\uFF1B\\u70B9\\u51FB\\u5E97\\u94FA\\u540D\\u6253\\u5F00\\u5546\\u54C1\\u9875\\u3002</p><dabi-battlefield-box class="detail-actions"><dabi-battlefield-box class="view-toggle" role="group" aria-label="\\u660E\\u7EC6\\u5C55\\u793A\\u65B9\\u5F0F"><button type="button" data-view="table" class="active" aria-pressed="true">\\u8868\\u683C</button><button type="button" data-view="img" aria-pressed="false">\\u5927\\u56FE</button></dabi-battlefield-box><dabi-battlefield-box class="view-toggle" role="group" aria-label="\\u4EF7\\u683C\\u533A\\u95F4\\u6392\\u5217\\u65B9\\u5411"><button type="button" data-direction="v" class="active" aria-pressed="true">\\u7EB5\\u5411</button><button type="button" data-direction="h" aria-pressed="false">\\u6A2A\\u5411</button></dabi-battlefield-box><button class="ghost-button" id="clear" type="button">\\u6E05\\u9664\\u9AD8\\u4EAE</button></dabi-battlefield-box></dabi-battlefield-box>\n        <dabi-battlefield-box class="table-wrap" id="tableWrap"></dabi-battlefield-box>\n      </section>\n    </main>\n  </dabi-battlefield-box>`;\n    function stats() {\n      const input = document.getElementById("share");\n      const share = Number(input.value);\n      const validShare = input.value.trim() !== "" && Number.isFinite(share) && share >= 1 && share <= 100;\n      input.setAttribute("aria-invalid", String(!validShare));\n      document.getElementById("shareError").textContent = validShare ? "" : "\\u8BF7\\u8F93\\u5165 1\\u2013100 \\u7684\\u8986\\u76D6\\u6BD4\\u4F8B";\n      const value = battleStats(rows, validShare ? share / 100 : NaN);\n      const values = [\n        ["\\u5546\\u54C1\\u6570", `${value.count} \\u4E2A`],\n        ["\\u5E97\\u94FA\\u6570", `${value.shops} \\u5BB6`],\n        ["\\u6837\\u672C\\u603B\\u9500\\u91CF", num(value.totalSales)],\n        ["\\u5E73\\u5747\\u4EF7", amount(value.avgPrice)],\n        ["\\u4EF6\\u5747\\u9500\\u91CF", num(value.avgSales)],\n        ["\\u6700\\u9AD8\\u9500\\u91CF", num(value.maxSales)],\n        ["\\u5546\\u54C1 CR3", value.itemCR3 == null ? "\\u2014" : `${num(value.itemCR3, 2)}%`],\n        ["\\u5E97\\u94FA CR3", value.shopCR3 == null ? "\\u2014" : `${num(value.shopCR3, 2)}%`],\n        ["\\u9884\\u4F30\\u5E73\\u53F0\\u603B\\u9500\\u91CF", num(value.estimate)]\n      ];\n      document.getElementById("kpiGrid").innerHTML = values.map(([label, shown]) => `<dabi-battlefield-box class="kpi"><dabi-battlefield-box class="label">${label}</dabi-battlefield-box><dabi-battlefield-box class="value">${shown}</dabi-battlefield-box></dabi-battlefield-box>`).join("");\n    }\n    function chart(type) {\n      const groups = /* @__PURE__ */ new Map();\n      for (const row of rows) {\n        if (type === "shop" && row.sales == null) continue;\n        const key = row[type] || "\\u5176\\u4ED6";\n        groups.set(key, (groups.get(key) ?? 0) + (type === "shop" ? row.sales ?? 0 : 1));\n      }\n      const values = [...groups].sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0], "zh-CN")).slice(0, 15);\n      const max = Math.max(1, ...values.map((item) => item[1]));\n      document.getElementById(`${type}Chart`).innerHTML = values.map(([key, value], index) => `<dabi-battlefield-box class="bar-row" role="button" tabindex="0" data-type="${type}" data-value="${escape(key)}"><span class="bar-label" title="${escape(key)}">${escape(key)}</span><span class="bar-track"><span class="bar-fill" style="width:${value / max * 100}%;--bar-color:${chartColors[index % chartColors.length]}"></span></span><span class="bar-count">${num(value)}${type === "shop" ? "" : type === "brand" ? "\\u6B21" : "\\u4E2A"}</span></dabi-battlefield-box>`).join("");\n    }\n    function inputs(values = edges.map(String)) {\n      document.getElementById("bandInputs").innerHTML = `<span class="range-edge">0</span><span class="range-symbol">\\u2264</span>${values.map((edge, index) => `<input type="number" min="0.01" step="any" value="${escape(edge)}" aria-label="\\u4EF7\\u683C\\u5206\\u754C ${index + 1}"><span class="range-symbol">\\u2264</span>`).join("")}<span class="range-edge">\\u4EE5\\u4E0A</span>`;\n      document.getElementById("removeBand").disabled = values.length === 0;\n    }\n    function sellerBadge(row) {\n      return row.shopType === "\\u5929\\u732B" ? \'<span class="tag-tmall" title="\\u5929\\u732B\\u5E97\\u94FA">\\u732B</span>\' : row.shopType === "\\u6DD8\\u5B9D" ? \'<span class="tag-tb" title="\\u6DD8\\u5B9D\\u5E97\\u94FA">\\u6DD8</span>\' : "";\n    }\n    function salesLabel(row) {\n      return row.sales == null && row.salesText.includes("\\u70ED\\u9500") ? "\\u70ED\\u9500" : row.salesText;\n    }\n    function groupRows() {\n      const groups = edges.map((edge, index) => ({ label: `${index ? edges[index - 1] : 0}\\u2013${edge}\\u5143`, rows: [] }));\n      groups.push({ label: `${edges.at(-1) ?? 0}\\u5143\\u4EE5\\u4E0A`, rows: [] });\n      const unknown = [];\n      for (const row of rows) {\n        if (row.price == null) {\n          unknown.push(row);\n          continue;\n        }\n        let index = edges.findIndex((edge) => row.price < edge);\n        if (index < 0) index = edges.length;\n        groups[index].rows.push(row);\n      }\n      if (unknown.length) groups.push({ label: "\\u4EF7\\u683C\\u672A\\u5C55\\u793A", rows: unknown });\n      for (const group of groups) group.rows.sort((left, right) => (right.sales ?? -1) - (left.sales ?? -1));\n      return groups;\n    }\n    function attr(row) {\n      return `data-shop="${escape(row.shop)}" data-brand="${escape(row.brand)}" data-loc="${escape(row.loc || "\\u5176\\u4ED6")}"`;\n    }\n    function shopLabel(row) {\n      return `${sellerBadge(row)}<span class="shop-name">${escape(row.shop)}</span>`;\n    }\n    function shop(row) {\n      return `<a class="shop-label" href="${escape(row.link)}" target="_blank" rel="noopener noreferrer" title="\\u6253\\u5F00\\u5546\\u54C1\\u9875\\uFF1A${escape(row.title)}">${shopLabel(row)}</a>`;\n    }\n    function bandSummary(label, grouped) {\n      const value = battleStats(grouped);\n      return `<dabi-battlefield-box class="band-summary"><strong>${label}</strong><span>${value.count} \\u4E2A\\u5546\\u54C1</span><span>${value.shops} \\u5BB6\\u5E97\\u94FA</span><span>\\u9500\\u91CF ${num(value.totalSales)}</span><span>\\u5747\\u4EF7 ${amount(value.avgPrice)}</span></dabi-battlefield-box>`;\n    }\n    function imageCard(row) {\n      return `<article class="img-card" tabindex="0" ${attr(row)} data-type="brand" data-value="${escape(row.brand)}"><dabi-battlefield-box class="product-image">${row.img ? `<img src="${escape(row.img)}" alt="${escape(row.title)}" loading="lazy">` : \'<span class="image-empty"></span>\'}</dabi-battlefield-box><dabi-battlefield-box class="img-info"><dabi-battlefield-box class="card-numbers"><strong>${amount(row.price)}</strong><span title="${escape(row.salesText)}">${escape(salesLabel(row))}</span></dabi-battlefield-box><p><a class="product-title" href="${escape(row.link)}" target="_blank" rel="noopener noreferrer" title="${escape(row.title)}">${escape(row.title)}</a></p><dabi-battlefield-box class="shop shop-label">${shopLabel(row)}</dabi-battlefield-box></dabi-battlefield-box></article>`;\n    }\n    function table() {\n      const groups = groupRows();\n      let html = "";\n      if (!rows.length) html = \'<dabi-battlefield-box class="empty">\\u6682\\u65E0\\u5546\\u54C1\\u6570\\u636E</dabi-battlefield-box>\';\n      else if (view === "img") {\n        if (direction === "h") {\n          html = `<dabi-battlefield-box class="img-bands-horizontal" style="--band-count:${groups.length}">${groups.map((group) => `<section class="img-band"><dabi-battlefield-box class="band-img-header">${bandSummary(group.label, group.rows)}</dabi-battlefield-box><dabi-battlefield-box class="img-grid">${group.rows.map(imageCard).join("")}</dabi-battlefield-box></section>`).join("")}</dabi-battlefield-box>`;\n        } else {\n          html = `<dabi-battlefield-box class="img-bands-vertical">${groups.filter((group) => group.rows.length).map((group) => `<section class="img-band"><dabi-battlefield-box class="band-img-header">${bandSummary(group.label, group.rows)}</dabi-battlefield-box><dabi-battlefield-box class="img-grid">${group.rows.map(imageCard).join("")}</dabi-battlefield-box></section>`).join("")}</dabi-battlefield-box>`;\n        }\n      } else if (direction === "h") {\n        const headerGap = \'<th class="band-gap" aria-hidden="true"></th>\';\n        const cellGap = \'<td class="band-gap" aria-hidden="true"></td>\';\n        const columns = groups.map(() => "<col>").join(\'<col class="band-gap">\');\n        html = `<table class="horizontal-table" style="--band-count:${groups.length}"><colgroup>${columns}</colgroup><thead><tr class="sticky-gap"><th colspan="${groups.length * 2 - 1}" aria-hidden="true"></th></tr><tr>${groups.map((group) => `<th class="band-header">${bandSummary(group.label, group.rows)}</th>`).join(headerGap)}</tr><tr>${groups.map(() => "<th>\\u5E97\\u94FA / \\u9500\\u91CF / \\u54C1\\u724C / \\u533A\\u57DF</th>").join(headerGap)}</tr></thead><tbody>`;\n        for (let index = 0; index < Math.max(0, ...groups.map((group) => group.rows.length)); index++) {\n          html += `<tr>${groups.map((group) => {\n            const row = group.rows[index];\n            return row ? `<td class="brand-cell" tabindex="0" ${attr(row)} data-type="brand" data-value="${escape(row.brand)}"><dabi-battlefield-box class="horizontal-product-line">${shop(row)}<span class="horizontal-product-right cell-muted">${escape(salesLabel(row))}</span></dabi-battlefield-box><dabi-battlefield-box class="horizontal-product-line cell-muted"><span class="horizontal-product-brand" title="${escape(row.brand)}">${escape(row.brand)}</span><span class="horizontal-product-right">${escape(row.loc || "\\u2014")}</span></dabi-battlefield-box></td>` : "<td></td>";\n          }).join(cellGap)}</tr>`;\n        }\n        html += "</tbody></table>";\n      } else {\n        html = groups.filter((group) => group.rows.length).map((group) => `<table class="vertical-table"><colgroup><col class="col-index"><col class="col-shop"><col class="col-sales"><col class="col-brand"><col class="col-region"><col class="col-price"></colgroup><thead><tr class="sticky-gap"><th colspan="6" aria-hidden="true"></th></tr><tr><th colspan="6" class="band-header">${bandSummary(group.label, group.rows)}</th></tr><tr><th>#</th><th>\\u5E97\\u94FA</th><th>\\u9500\\u91CF</th><th>\\u54C1\\u724C</th><th>\\u533A\\u57DF</th><th>\\u4EF7\\u683C</th></tr></thead><tbody>${group.rows.map((row, index) => `<tr class="product-row" tabindex="0" ${attr(row)}><td class="index-cell">${index + 1}</td><td class="shop-cell" tabindex="0" role="button" data-type="shop" data-value="${escape(row.shop)}">${shop(row)}</td><td class="${(row.sales ?? 0) >= 1e4 ? "sales-high" : (row.sales ?? 0) >= 3e3 ? "sales-mid" : ""}">${escape(salesLabel(row))}</td><td class="brand-cell" tabindex="0" role="button" data-type="brand" data-value="${escape(row.brand)}" title="${escape(row.brand)}">${escape(row.brand)}</td><td class="region-cell" tabindex="0" role="button" data-type="loc" data-value="${escape(row.loc || "\\u5176\\u4ED6")}" title="${escape(row.loc || "\\u2014")}">${escape(row.loc || "\\u2014")}</td><td class="price-cell">${amount(row.price)}</td></tr>`).join("")}</tbody></table>`).join("");\n      }\n      document.getElementById("tableWrap").innerHTML = html;\n      highlight();\n    }\n    function highlight() {\n      const hint = document.getElementById("hintText");\n      if (selection) {\n        hint.innerHTML = `\\u5F53\\u524D\\u9AD8\\u4EAE\\uFF1A<b>${{ shop: "\\u5E97\\u94FA", brand: "\\u54C1\\u724C", loc: "\\u533A\\u57DF" }[selection.type]}\\u300C${escape(selection.value)}\\u300D</b> \\u2014 \\u518D\\u70B9\\u5DF2\\u9AD8\\u4EAE\\u9879\\u6216\\u201C\\u6E05\\u9664\\u9AD8\\u4EAE\\u201D\\u6062\\u590D\\u3002`;\n        hint.classList.add("has-selection");\n      } else {\n        hint.textContent = view === "img" ? "\\u70B9\\u51FB\\u5361\\u7247\\u6309\\u54C1\\u724C\\u9AD8\\u4EAE\\u5546\\u54C1\\uFF0C\\u518D\\u70B9\\u5DF2\\u9AD8\\u4EAE\\u5361\\u7247\\u53D6\\u6D88\\uFF1B\\u70B9\\u51FB\\u5546\\u54C1\\u540D\\u6253\\u5F00\\u5546\\u54C1\\u9875\\u3002" : direction === "v" ? "\\u60AC\\u505C\\u6216\\u70B9\\u51FB\\u5E97\\u94FA\\u3001\\u54C1\\u724C\\u3001\\u533A\\u57DF\\u53EF\\u9AD8\\u4EAE\\u540C\\u7C7B\\u5546\\u54C1\\uFF1B\\u70B9\\u51FB\\u5DF2\\u9AD8\\u4EAE\\u884C\\u53D6\\u6D88\\uFF0C\\u70B9\\u51FB\\u5E97\\u94FA\\u540D\\u6253\\u5F00\\u5546\\u54C1\\u9875\\u3002" : "\\u70B9\\u51FB\\u56FE\\u8868\\u6216\\u5546\\u54C1\\u884C\\u9AD8\\u4EAE\\u540C\\u7C7B\\u5546\\u54C1\\uFF0C\\u518D\\u70B9\\u5DF2\\u9AD8\\u4EAE\\u9879\\u53D6\\u6D88\\uFF1B\\u70B9\\u51FB\\u5E97\\u94FA\\u540D\\u6253\\u5F00\\u5546\\u54C1\\u9875\\u3002";\n        hint.classList.remove("has-selection");\n      }\n      document.querySelectorAll("#tableWrap [data-shop]").forEach((element) => element.classList.toggle(element.classList.contains("img-card") ? "hl" : "row-hl", Boolean(selection && element.dataset[selection.type] === selection.value)));\n      document.querySelectorAll(".bar-row").forEach((element) => {\n        const selected = Boolean(selection && element.dataset.type === selection.type && element.dataset.value === selection.value);\n        element.classList.toggle("is-selected", selected);\n        element.setAttribute("aria-pressed", String(selected));\n      });\n    }\n    const hoverProductSelector = ".vertical-table tr.product-row, .horizontal-table td[data-brand]";\n    function hoverProducts(target) {\n      const product = target?.closest?.(hoverProductSelector);\n      const field = target?.closest?.("[data-type][data-value]");\n      const type = field?.dataset.type;\n      const value = field?.dataset.value;\n      document.querySelectorAll(hoverProductSelector).forEach((element) => {\n        const matches = product && (type ? element.dataset[type] === value : element === product);\n        element.classList.toggle("product-hover", Boolean(matches));\n      });\n    }\n    const tableWrap = document.getElementById("tableWrap");\n    tableWrap.addEventListener("pointerover", (event) => hoverProducts(event.target));\n    tableWrap.addEventListener("pointerout", (event) => hoverProducts(event.relatedTarget));\n    tableWrap.addEventListener("pointerleave", () => hoverProducts(null));\n    document.body.addEventListener("click", (event) => {\n      const target = event.target;\n      const link = target.closest("a");\n      if (link) {\n        if (host) {\n          event.preventDefault();\n          host.openItem(link.getAttribute("href") ?? "");\n        }\n        ;\n        return;\n      }\n      const toggle = target.closest("[data-view], [data-direction]");\n      if (toggle) {\n        if (toggle.dataset.view) view = toggle.dataset.view;\n        else direction = toggle.dataset.direction;\n        syncViewToggles();\n        table();\n        return;\n      }\n      const row = target.closest(".vertical-table tr.product-row");\n      if (row && selection && row.dataset[selection.type] === selection.value) {\n        selection = null;\n        highlight();\n        return;\n      }\n      const picked = target.closest("[data-type][data-value]");\n      if (picked) {\n        const next = { type: picked.dataset.type, value: picked.dataset.value };\n        const selected = selection && (selection.type === next.type && selection.value === next.value || picked.hasAttribute("data-shop") && picked.dataset[selection.type] === selection.value);\n        selection = selected ? null : next;\n        highlight();\n      }\n    });\n    document.querySelector(".battle-close")?.addEventListener("click", () => host?.close());\n    document.addEventListener("keydown", (event) => {\n      if (!standalone && event.key === "Escape") {\n        event.preventDefault();\n        host?.close();\n        return;\n      }\n      const target = event.target;\n      if ((event.key === "Enter" || event.key === " ") && target.matches(".bar-row, td[data-type], tr.product-row, .img-card")) {\n        event.preventDefault();\n        target.click();\n      }\n      if (event.key === "Enter" && target.matches("#bandInputs input")) document.getElementById("apply").click();\n      if (!standalone && event.key === "Tab") {\n        const elements = Array.from(document.querySelectorAll(\'button, input, a[href], [tabindex="0"]\')).filter((element) => !element.hasAttribute("disabled") && element.getClientRects().length);\n        const first = elements[0], last = elements.at(-1);\n        if (event.shiftKey && target === first) {\n          event.preventDefault();\n          last?.focus();\n        } else if (!event.shiftKey && target === last) {\n          event.preventDefault();\n          first?.focus();\n        }\n      }\n    });\n    document.addEventListener("error", (event) => {\n      const image = event.target;\n      if (image?.tagName === "IMG" && image.closest(".product-image")) {\n        const fallback = document.createElement("span");\n        fallback.className = "image-empty";\n        fallback.textContent = "\\u6682\\u65E0\\u56FE\\u7247";\n        image.replaceWith(fallback);\n      }\n    }, true);\n    document.getElementById("clear").addEventListener("click", () => {\n      selection = null;\n      highlight();\n    });\n    document.getElementById("share").addEventListener("input", stats);\n    const draftBoundaries = () => Array.from(document.querySelectorAll("#bandInputs input")).map((element) => element.value);\n    document.getElementById("addBand").addEventListener("click", () => {\n      inputs([...draftBoundaries(), ""]);\n      document.querySelector("#bandInputs input:last-of-type")?.focus();\n      highlight();\n    });\n    document.getElementById("removeBand").addEventListener("click", () => {\n      const values = draftBoundaries();\n      if (!values.length) return;\n      inputs(values.slice(0, -1));\n      highlight();\n    });\n    document.getElementById("apply").addEventListener("click", () => {\n      const values = Array.from(document.querySelectorAll("#bandInputs input")).map((element) => Number(element.value));\n      if (values.some((value, index) => !Number.isFinite(value) || value <= 0 || index > 0 && value <= values[index - 1])) {\n        document.getElementById("hintText").textContent = "\\u8BF7\\u8F93\\u5165\\u4ECE\\u5C0F\\u5230\\u5927\\u3001\\u4E92\\u4E0D\\u91CD\\u590D\\u4E14\\u5927\\u4E8E\\u96F6\\u7684\\u4EF7\\u683C\\u5206\\u754C\\u3002";\n        return;\n      }\n      edges = values;\n      table();\n    });\n    document.getElementById("reset").addEventListener("click", () => {\n      edges = [...data.edges];\n      inputs();\n      table();\n    });\n    document.getElementById("exportBattle")?.addEventListener("click", async () => {\n      const button = document.getElementById("exportBattle");\n      if (button.disabled) return;\n      const label = button.querySelector("span");\n      const status = document.getElementById("exportStatus");\n      const state = {\n        view,\n        direction,\n        edges: [...edges],\n        draftEdges: draftBoundaries(),\n        bandsHint: "",\n        share: document.getElementById("share").value,\n        selection: selection ? { ...selection } : null\n      };\n      button.disabled = true;\n      button.setAttribute("aria-busy", "true");\n      label.textContent = "\\u6B63\\u5728\\u5BFC\\u51FA";\n      status.textContent = "";\n      try {\n        await new Promise((resolve) => window.setTimeout(resolve, 1e3));\n        if (!button.isConnected) return;\n        await host.export(state);\n      } catch {\n        status.textContent = "\\u6C99\\u76D8\\u6682\\u65F6\\u672A\\u80FD\\u5BFC\\u51FA\\uFF0C\\u8BF7\\u91CD\\u8BD5";\n      } finally {\n        button.removeAttribute("aria-busy");\n        button.disabled = false;\n        label.textContent = "\\u5BFC\\u51FA\\u6C99\\u76D8";\n      }\n    });\n    if (savedView) {\n      ;\n      document.getElementById("share").value = savedView.share;\n    }\n    function syncViewToggles() {\n      document.querySelectorAll("[data-view], [data-direction]").forEach((element) => {\n        const active = element.dataset.view ? element.dataset.view === view : element.dataset.direction === direction;\n        element.classList.toggle("active", active);\n        element.setAttribute("aria-pressed", String(active));\n      });\n    }\n    syncViewToggles();\n    stats();\n    inputs(savedView?.draftEdges);\n    chart("shop");\n    chart("brand");\n    chart("loc");\n    table();\n  }\n  window.__DABI_BATTLE_RENDER__ = renderBattlefield;\n  if (window.__DABI_BATTLE_DATA__) renderBattlefield();\n})();\n';
var hostBrowserSource = '"use strict";\n(() => {\n  // packages/tx/taobao/search/battlefield/loading-shell.ts\n  var battleSkeleton = `\n<style>\n#dabi-battlefield .battle-skeleton { position:absolute;inset:0;padding:14px;overflow:hidden;pointer-events:none;background:var(--battle-background); }\n#dabi-battlefield .battle-skeleton * { box-sizing:border-box; }\n#dabi-battlefield .skeleton-section { margin-bottom:12px;padding:14px;border:1px solid var(--battle-border);border-radius:8px;background:var(--battle-surface); }\n#dabi-battlefield .skeleton-heading { width:150px;height:15px;margin:4px 0 18px;border-radius:4px;background:var(--battle-border); }\n#dabi-battlefield .skeleton-kpis { display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:10px; }\n#dabi-battlefield .skeleton-kpi { height:76px;border-radius:8px;background:var(--battle-accent-soft);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px; }\n#dabi-battlefield .skeleton-kpi i { display:block;width:42%;height:9px;border-radius:3px;background:var(--battle-border); }\n#dabi-battlefield .skeleton-kpi i+i { width:60%;height:16px; }\n#dabi-battlefield .skeleton-charts { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px; }\n#dabi-battlefield .skeleton-chart-row { display:flex;align-items:center;gap:12px;height:27px; }\n#dabi-battlefield .skeleton-chart-row i { width:24%;height:9px;border-radius:3px;background:var(--battle-border); }\n#dabi-battlefield .skeleton-chart-row b { flex:1;height:8px;border-radius:3px;background:var(--battle-surface-muted);overflow:hidden; }\n#dabi-battlefield .skeleton-chart-row b:before { content:\'\';display:block;width:var(--length);height:100%;background:var(--battle-border);border-radius:3px; }\n#dabi-battlefield .skeleton-table-head { height:32px;background:var(--battle-accent-soft);border-radius:4px 4px 0 0; }\n#dabi-battlefield .skeleton-table-row { display:grid;grid-template-columns:5% 32% 18% 18% 17% 10%;height:32px;border-bottom:1px solid var(--battle-border); }\n#dabi-battlefield .skeleton-table-row i { display:block;width:55%;height:8px;margin:auto;border-radius:3px;background:var(--battle-surface-muted); }\n@media(max-width:700px){#dabi-battlefield .skeleton-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}#dabi-battlefield .skeleton-charts{gap:12px}}\n</style>\n<dabi-battlefield-box class="battle-skeleton" aria-hidden="true" inert>\n  <dabi-battlefield-box class="skeleton-section"><dabi-battlefield-box class="skeleton-heading"></dabi-battlefield-box><dabi-battlefield-box class="skeleton-kpis">${\'<dabi-battlefield-box class="skeleton-kpi"><i></i><i></i></dabi-battlefield-box>\'.repeat(9)}</dabi-battlefield-box></dabi-battlefield-box>\n  <dabi-battlefield-box class="skeleton-section"><dabi-battlefield-box class="skeleton-heading"></dabi-battlefield-box><dabi-battlefield-box class="skeleton-charts">${Array.from({ length: 3 }, () => `<dabi-battlefield-box>${[92, 79, 65, 54, 43, 34, 27, 18].map((length) => `<dabi-battlefield-box class="skeleton-chart-row"><i></i><b style="--length:${length}%"></b></dabi-battlefield-box>`).join("")}</dabi-battlefield-box>`).join("")}</dabi-battlefield-box></dabi-battlefield-box>\n  <dabi-battlefield-box class="skeleton-section"><dabi-battlefield-box class="skeleton-heading"></dabi-battlefield-box><dabi-battlefield-box class="skeleton-table-head"></dabi-battlefield-box>${`<dabi-battlefield-box class="skeleton-table-row">${"<i></i>".repeat(6)}</dabi-battlefield-box>`.repeat(10)}</dabi-battlefield-box>\n</dabi-battlefield-box>`;\n  function battleTitle(keyword) {\n    return `\\u8FBE\\u6BD4AI\\uFF1A\\u6218\\u573A\\u6C99\\u76D8${keyword ? ` \\xB7 ${keyword}` : ""}`;\n  }\n\n  // packages/tx/taobao/search/battlefield/progress.ts\n  function createBattleProgress(bar, value, track, label) {\n    let displayed = 8;\n    let confirmed = 8;\n    let ceiling = 8;\n    let timer;\n    let hold;\n    let disposed = false;\n    let complete;\n    const stop = () => {\n      clearInterval(timer);\n      timer = void 0;\n    };\n    const paint = (duration = 950) => {\n      bar.style.transition = `width ${duration}ms linear`;\n      bar.style.width = `${displayed}%`;\n      value.textContent = `${displayed}%`;\n      track.setAttribute("aria-valuenow", String(displayed));\n    };\n    const slow = () => {\n      if (disposed || timer || displayed >= ceiling) return;\n      timer = setInterval(() => {\n        displayed = Math.min(ceiling, displayed + 1);\n        paint();\n        if (displayed >= ceiling) stop();\n      }, 1e3);\n    };\n    const catchUp = (target) => {\n      stop();\n      target = Math.max(displayed, Math.min(ceiling, target));\n      const steps = target - displayed;\n      if (!steps) {\n        slow();\n        return;\n      }\n      const interval = 1e3 / steps;\n      timer = setInterval(() => {\n        displayed = Math.min(target, displayed + 1);\n        paint(interval * 0.95);\n        if (displayed >= target) {\n          stop();\n          if (target === 100 && complete) {\n            label.textContent = "\\u52A0\\u8F7D\\u5B8C\\u6210";\n            hold = setTimeout(() => {\n              hold = void 0;\n              const done = complete;\n              complete = void 0;\n              done?.(true);\n            }, 500);\n          } else slow();\n        }\n      }, interval);\n    };\n    paint(0);\n    return {\n      update(next, limit) {\n        if (disposed || complete) return;\n        confirmed = Math.max(confirmed, Math.min(99, Math.round(next)));\n        ceiling = Math.max(displayed, confirmed, Math.min(99, Math.round(limit)));\n        catchUp(confirmed);\n      },\n      finish() {\n        if (disposed) return Promise.resolve(false);\n        return new Promise((resolve) => {\n          complete = resolve;\n          confirmed = ceiling = 100;\n          catchUp(100);\n        });\n      },\n      dispose() {\n        disposed = true;\n        stop();\n        clearTimeout(hold);\n        hold = void 0;\n        const done = complete;\n        complete = void 0;\n        done?.(false);\n      }\n    };\n  }\n\n  // packages/tx/taobao/search/battlefield/theme.ts\n  var palettes = {\n    green: { accent: "#078848", dark: "#066e3b", soft: "#eaf8f0", hover: "#f5faf7" },\n    blue: { accent: "#2563eb", dark: "#1d4ed8", soft: "#eef4ff", hover: "#f5f8ff" },\n    orange: { accent: "#bf432b", dark: "#9b3422", soft: "#fff1ed", hover: "#fff8f5" },\n    purple: { accent: "#7c3fc5", dark: "#63329e", soft: "#f5effd", hover: "#faf7fe" }\n  };\n  function customPalette(hue) {\n    const normalized = Math.round((hue % 360 + 360) % 360 * 100) / 100;\n    const color = (lightness, chroma) => `oklch(${lightness} ${chroma} ${normalized})`;\n    return { accent: color(0.52, 0.15), dark: color(0.44, 0.13), soft: color(0.97, 0.018), hover: color(0.988, 8e-3) };\n  }\n  function battleThemeValues(theme) {\n    const palette = theme?.colorTheme === "custom" && Number.isFinite(theme.accentHue) ? customPalette(theme.accentHue) : theme?.colorTheme && Object.hasOwn(palettes, theme.colorTheme) ? palettes[theme.colorTheme] : palettes.green;\n    return {\n      accent: palette.accent,\n      "accent-dark": palette.dark,\n      "accent-soft": palette.soft,\n      hover: palette.hover,\n      text: "#1f2329",\n      muted: "#646a73",\n      placeholder: "#8f959e",\n      border: "#dee3e8",\n      "card-border": "#e9edf1",\n      background: "#f7f8fa",\n      surface: "#ffffff",\n      "surface-muted": "#f5f6f7",\n      "gallery-background": `color-mix(in srgb, ${palette.soft} 70%, #ffffff)`,\n      "on-accent": "#ffffff",\n      warning: "#a9510b",\n      "warning-soft": "#fff5ec",\n      danger: "#c93737",\n      highlight: "#fff176",\n      "highlight-soft": "#fffde7",\n      "highlight-text": "#6b5a00",\n      "band-background": `color-mix(in srgb, ${palette.soft} 96%, ${palette.accent})`,\n      tmall: "#d94a42",\n      taobao: "#ef7d22",\n      ad: "#7c5fb8",\n      shadow: "#18212b24",\n      backdrop: "#18212b40",\n      "loading-backdrop": "#ffffffdc"\n    };\n  }\n  function battleThemeStyle(theme) {\n    return Object.entries(battleThemeValues(theme)).map(([key, value]) => `--battle-${key}:${value}`).join(";");\n  }\n\n  // packages/tx/taobao/search/battlefield/close-button.ts\n  var closeButtonIcon = \'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m18 6-12 12M6 6l12 12"/></svg>\';\n  var closeButtonStyle = `\nbutton.battle-close{width:29px;height:29px;flex:0 0 29px;display:grid;place-items:center;padding:0;border:1px solid transparent;border-radius:5px;background:transparent;color:var(--battle-muted);cursor:pointer}\nbutton.battle-close:hover{color:var(--battle-accent);background:var(--battle-hover);border-color:var(--battle-border)}\nbutton.battle-close:focus-visible{outline:2px solid var(--battle-accent);outline-offset:2px}\nbutton.battle-close svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}\n`;\n\n  // packages/tx/taobao/search/battlefield/host-browser.ts\n  var bridge = window.pluginDialog;\n  var pending = /* @__PURE__ */ new Map();\n  var sequence = 0;\n  var rendering = false;\n  var rendered = false;\n  var progress;\n  bridge.onData((update) => {\n    if (!update || typeof update !== "object") return;\n    if ("exportResult" in update) {\n      const waiter = pending.get(update.exportResult.id);\n      pending.delete(update.exportResult.id);\n      if (update.exportResult.ok) waiter?.resolve();\n      else waiter?.reject(new Error("\\u6C99\\u76D8\\u6682\\u65F6\\u672A\\u80FD\\u5BFC\\u51FA\\uFF0C\\u8BF7\\u91CD\\u8BD5"));\n      return;\n    }\n    if (rendered || rendering) return;\n    if (!progress) {\n      document.documentElement.style.cssText = battleThemeStyle(update.theme);\n      document.body.innerHTML = `<style>\n      html,body{height:100%;overflow:hidden;color:var(--battle-text);background:var(--battle-background)}\n      dabi-battlefield-box{display:block}#dabi-battlefield{position:absolute;inset:44px 0 0}\n      .loading-header{height:44px;box-sizing:border-box;display:flex;align-items:center;gap:9px;padding:0 14px;border-bottom:1px solid var(--battle-border);font:600 13px -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif}\n      .loading-header h1{min-width:0;max-width:70%;margin:0;font:inherit;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n      .loading-header button{margin-left:auto}\n      .loading-mask{position:absolute;inset:44px 0 0;display:grid;place-items:center;background:color-mix(in srgb,var(--battle-surface) 45%,transparent)}\n      .loading-card{width:min(310px,90%);box-sizing:border-box;padding:28px;text-align:center;border:1px solid var(--battle-border);border-radius:12px;background:var(--battle-surface)}\n      .spinner{width:29px;height:29px;margin:0 auto 16px;border:3px solid var(--battle-border);border-top-color:var(--battle-accent);border-radius:50%;animation:spin .85s linear infinite}\n      @keyframes spin{to{transform:rotate(360deg)}}#track{height:5px;margin-top:18px;background:var(--battle-border);border-radius:4px;overflow:hidden}\n      #bar{display:block;height:100%;background:var(--battle-accent)}#percent{display:block;margin:10px;color:var(--battle-accent);font-size:16px;font-weight:600}\n      button{padding:6px 20px;border:1px solid var(--battle-border);border-radius:5px;color:inherit;background:var(--battle-surface);cursor:pointer}\n      ${closeButtonStyle}\n    </style><header class="loading-header"><h1 id="loadingTitle"></h1><button class="battle-close" id="loadingClose" type="button" aria-label="\\u53D6\\u6D88\\u52A0\\u8F7D" title="\\u5173\\u95ED">${closeButtonIcon}</button></header><dabi-battlefield-box id="dabi-battlefield">${battleSkeleton}</dabi-battlefield-box>\n      <div class="loading-mask"><div class="loading-card"><div class="spinner"></div><p id="message"></p>\n      <div id="track" role="progressbar" aria-label="\\u51C6\\u5907\\u6570\\u636E\\u8FDB\\u5EA6" aria-valuemin="0" aria-valuemax="100"><span id="bar"></span></div>\n      <span id="percent">8%</span><button id="cancel">\\u53D6\\u6D88</button></div></div>`;\n      const title = document.getElementById("loadingTitle");\n      title.textContent = battleTitle(update.keyword ?? update.data?.keyword ?? "");\n      title.title = title.textContent;\n      document.getElementById("loadingClose").onclick = () => bridge.close();\n      document.getElementById("cancel").onclick = () => bridge.close();\n      progress = createBattleProgress(document.getElementById("bar"), document.getElementById("percent"), document.getElementById("track"), document.getElementById("message"));\n    }\n    document.getElementById("message").textContent = update.message;\n    if (!update.data) {\n      if (update.progress < 100) progress.update(update.progress, update.ceiling);\n      else {\n        progress.dispose();\n        document.getElementById("track").hidden = true;\n        document.getElementById("percent").hidden = true;\n        document.querySelector(".spinner").style.animation = "none";\n        document.getElementById("cancel").textContent = "\\u5173\\u95ED";\n        document.getElementById("loadingClose").setAttribute("aria-label", "\\u5173\\u95ED");\n      }\n      return;\n    }\n    rendering = true;\n    void progress.finish().then((ok) => {\n      if (!ok) return;\n      progress?.dispose();\n      window.__DABI_BATTLE_DATA__ = update.data;\n      window.__DABI_BATTLE_HOST__ = {\n        close: () => bridge.close(),\n        openItem: (url) => bridge.emit({ type: "open-item", url }),\n        export: (state) => new Promise((resolve, reject) => {\n          const id = String(++sequence);\n          pending.set(id, { resolve, reject });\n          bridge.emit({ type: "export", id, state });\n        })\n      };\n      window.__DABI_BATTLE_RENDER__();\n      rendered = true;\n      bridge.emit({ type: "ready" });\n    }).catch(() => {\n      rendering = false;\n      progress = void 0;\n      bridge.emit({ type: "render-error" });\n    });\n  });\n  window.addEventListener("pagehide", () => {\n    progress?.dispose();\n    pending.clear();\n  });\n})();\n';

// packages/tx/taobao/search/battlefield/loading-shell.ts
var battleSkeleton = `
<style>
#dabi-battlefield .battle-skeleton { position:absolute;inset:0;padding:14px;overflow:hidden;pointer-events:none;background:var(--battle-background); }
#dabi-battlefield .battle-skeleton * { box-sizing:border-box; }
#dabi-battlefield .skeleton-section { margin-bottom:12px;padding:14px;border:1px solid var(--battle-border);border-radius:8px;background:var(--battle-surface); }
#dabi-battlefield .skeleton-heading { width:150px;height:15px;margin:4px 0 18px;border-radius:4px;background:var(--battle-border); }
#dabi-battlefield .skeleton-kpis { display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:10px; }
#dabi-battlefield .skeleton-kpi { height:76px;border-radius:8px;background:var(--battle-accent-soft);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px; }
#dabi-battlefield .skeleton-kpi i { display:block;width:42%;height:9px;border-radius:3px;background:var(--battle-border); }
#dabi-battlefield .skeleton-kpi i+i { width:60%;height:16px; }
#dabi-battlefield .skeleton-charts { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px; }
#dabi-battlefield .skeleton-chart-row { display:flex;align-items:center;gap:12px;height:27px; }
#dabi-battlefield .skeleton-chart-row i { width:24%;height:9px;border-radius:3px;background:var(--battle-border); }
#dabi-battlefield .skeleton-chart-row b { flex:1;height:8px;border-radius:3px;background:var(--battle-surface-muted);overflow:hidden; }
#dabi-battlefield .skeleton-chart-row b:before { content:'';display:block;width:var(--length);height:100%;background:var(--battle-border);border-radius:3px; }
#dabi-battlefield .skeleton-table-head { height:32px;background:var(--battle-accent-soft);border-radius:4px 4px 0 0; }
#dabi-battlefield .skeleton-table-row { display:grid;grid-template-columns:5% 32% 18% 18% 17% 10%;height:32px;border-bottom:1px solid var(--battle-border); }
#dabi-battlefield .skeleton-table-row i { display:block;width:55%;height:8px;margin:auto;border-radius:3px;background:var(--battle-surface-muted); }
@media(max-width:700px){#dabi-battlefield .skeleton-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}#dabi-battlefield .skeleton-charts{gap:12px}}
</style>
<dabi-battlefield-box class="battle-skeleton" aria-hidden="true" inert>
  <dabi-battlefield-box class="skeleton-section"><dabi-battlefield-box class="skeleton-heading"></dabi-battlefield-box><dabi-battlefield-box class="skeleton-kpis">${'<dabi-battlefield-box class="skeleton-kpi"><i></i><i></i></dabi-battlefield-box>'.repeat(9)}</dabi-battlefield-box></dabi-battlefield-box>
  <dabi-battlefield-box class="skeleton-section"><dabi-battlefield-box class="skeleton-heading"></dabi-battlefield-box><dabi-battlefield-box class="skeleton-charts">${Array.from({ length: 3 }, () => `<dabi-battlefield-box>${[92, 79, 65, 54, 43, 34, 27, 18].map((length) => `<dabi-battlefield-box class="skeleton-chart-row"><i></i><b style="--length:${length}%"></b></dabi-battlefield-box>`).join("")}</dabi-battlefield-box>`).join("")}</dabi-battlefield-box></dabi-battlefield-box>
  <dabi-battlefield-box class="skeleton-section"><dabi-battlefield-box class="skeleton-heading"></dabi-battlefield-box><dabi-battlefield-box class="skeleton-table-head"></dabi-battlefield-box>${`<dabi-battlefield-box class="skeleton-table-row">${"<i></i>".repeat(6)}</dabi-battlefield-box>`.repeat(10)}</dabi-battlefield-box>
</dabi-battlefield-box>`;
function battleTitle(keyword) {
  return `\u8FBE\u6BD4AI\uFF1A\u6218\u573A\u6C99\u76D8${keyword ? ` \xB7 ${keyword}` : ""}`;
}

// packages/tx/taobao/search/battlefield/html-export.ts
function battleExportFilename(keyword) {
  const name = keyword.replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_").trim().replace(/[. ]+$/, "").slice(0, 80);
  return `${name || "\u641C\u7D22\u5546\u54C1"}-\u6218\u573A\u6C99\u76D8.html`;
}
function battleDownloadScript(html, fileName) {
  return `(() => {
    const blob = new Blob([${JSON.stringify(html)}], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = ${JSON.stringify(fileName)};
    try { link.click(); return true; }
    finally { setTimeout(() => URL.revokeObjectURL(url), 60000); }
  })()`;
}
function battleExportHtml(data, state, source) {
  if (!source.trim() || !data.rows.length) throw new Error("\u6C99\u76D8\u5185\u5BB9\u5C1A\u672A\u51C6\u5907\u597D");
  const json = (value) => JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  const title = `${data.keyword} \xB7 \u6218\u573A\u6C99\u76D8`.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>${title}</title></head><body><script>window.__DABI_BATTLE_DATA__=${json(data)};window.__DABI_BATTLE_VIEW__=${json(state)};window.__DABI_BATTLE_STANDALONE__=true;</script><script>${source.replace(/<\/script/gi, "<\\/script")}</script></body></html>`;
}

// packages/tx/taobao/search/battlefield/popup.ts
function battleViewState(value) {
  const state = value;
  if (!state || !["table", "img"].includes(state.view) || !["v", "h"].includes(state.direction) || !Array.isArray(state.edges) || state.edges.some((n, i) => !Number.isFinite(n) || n <= 0 || i > 0 && n <= state.edges[i - 1]) || !Array.isArray(state.draftEdges) || state.draftEdges.some((n) => typeof n !== "string") || typeof state.share !== "string" || state.selection !== null && (!state.selection || !["shop", "brand", "loc"].includes(state.selection.type) || typeof state.selection.value !== "string")) throw new Error("\u6C99\u76D8\u5185\u5BB9\u5C1A\u672A\u51C6\u5907\u597D");
  return {
    view: state.view,
    direction: state.direction,
    edges: [...state.edges],
    draftEdges: [...state.draftEdges],
    bandsHint: "",
    share: state.share,
    selection: state.selection ? { ...state.selection } : null
  };
}
function createBattlefieldPopup(keyword, theme, onCancel) {
  let opening, handle;
  let closed = false, ready = false, exporting = false, renderFailed = false, payload;
  let complete;
  const rendered = new Promise((resolve) => {
    complete = resolve;
  });
  const open = () => opening ??= (async () => {
    const dialog = await import_plugins28.pluginDialog.open({
      title: battleTitle(keyword),
      header: "content",
      width: 2400,
      height: 2400,
      data: JSON.parse(JSON.stringify({ keyword, message: "\u6B63\u5728\u51C6\u5907\u6570\u636E", progress: 8, ceiling: 9, theme })),
      html: [browserSource, hostBrowserSource].map((source) => `<script>${source.replace(/<\/script/gi, "<\\/script")}</script>`).join("")
    });
    handle = dialog;
    void dialog.closed.then(() => {
      closed = true;
      complete(false);
      if (!ready) onCancel();
    });
    dialog.onMessage(async (value) => {
      const message = value;
      if (closed || !message) return;
      if (message.type === "ready") {
        ready = true;
        complete(true);
      } else if (message.type === "render-error") {
        renderFailed = true;
        complete(false);
      } else if (message.type === "open-item" && payload?.rows.some((row) => row.link === message.url)) {
        await (0, import_plugins28.evalPage)(`window.open(${JSON.stringify(message.url)}, '_blank', 'noopener,noreferrer');void 0`);
      } else if (message.type === "export" && payload && ready && typeof message.id === "string" && !exporting) {
        exporting = true;
        let ok = false;
        try {
          const html = battleExportHtml(payload, battleViewState(message.state), browserSource);
          ok = await (0, import_plugins28.evalPage)(battleDownloadScript(html, battleExportFilename(keyword))) === true;
        } catch (error) {
          import_plugins28.logger.warn("\u6218\u573A\u6C99\u76D8\u5BFC\u51FA\u5931\u8D25", { error: String(error) });
        } finally {
          exporting = false;
          dialog.update({ exportResult: { id: message.id, ok } });
        }
      }
    });
    return dialog;
  })();
  return {
    async show(message, progress, data, ceiling = progress < 10 ? 9 : progress < 12 ? 11 : progress) {
      if (closed) return false;
      const dialog = await open();
      if (closed) return false;
      if (data) payload = data;
      dialog.update(JSON.parse(JSON.stringify({ keyword, message, progress, ceiling, theme, data })));
      if (!data) return true;
      let timer;
      try {
        const ok = await Promise.race([rendered, new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error("\u6218\u573A\u6C99\u76D8\u663E\u793A\u8D85\u65F6")), 8e3);
        })]);
        if (renderFailed) throw new Error("\u6218\u573A\u6C99\u76D8\u663E\u793A\u5931\u8D25");
        return ok;
      } finally {
        clearTimeout(timer);
      }
    },
    close() {
      handle?.close();
    }
  };
}

// packages/tx/taobao/search/battlefield/brands.ts
var import_plugins29 = require("@dabi/plugins");
var BATCH_SIZE = 500;
var BattleBrandError = class extends Error {
  constructor() {
    super("\u54C1\u724C\u6570\u636E\u6682\u65F6\u672A\u80FD\u83B7\u53D6\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
  }
};
function assertActive(signal) {
  if (signal.aborted) throw new Error("\u5DF2\u53D6\u6D88\u52A0\u8F7D");
}
async function waitForRequest(request, signal) {
  let cancel = () => {
  };
  const cancelled = new Promise((_resolve, reject) => {
    cancel = () => reject(new Error("\u5DF2\u53D6\u6D88\u52A0\u8F7D"));
    signal.addEventListener("abort", cancel, { once: true });
    if (signal.aborted) cancel();
  });
  try {
    return await Promise.race([request, cancelled]);
  } finally {
    signal.removeEventListener("abort", cancel);
  }
}
async function fetchBattleBrands(ids, signal, onProgress) {
  const uniqueIds = [...new Set(ids.filter((id) => id.trim() !== ""))];
  const brands = /* @__PURE__ */ new Map();
  for (let start = 0; start < uniqueIds.length; start += BATCH_SIZE) {
    assertActive(signal);
    const batch = uniqueIds.slice(start, start + BATCH_SIZE);
    const requested = new Set(batch);
    try {
      const result = await waitForRequest((0, import_plugins29.requestAPI)({
        url: "/blacktech/goods-brand-batch",
        method: "POST",
        body: { goodsIdList: batch },
        timeoutMs: 35e3
      }), signal);
      assertActive(signal);
      if (!result.ok || !Array.isArray(result.body)) throw new BattleBrandError();
      for (const entry of result.body) {
        if (!entry || typeof entry !== "object" || typeof entry.goodsId !== "string" || typeof entry.brand !== "string") {
          throw new BattleBrandError();
        }
        if (!requested.has(entry.goodsId)) continue;
        const brand = entry.brand.trim() || "\u5176\u4ED6";
        if (brands.has(entry.goodsId) && brands.get(entry.goodsId) !== brand) throw new BattleBrandError();
        brands.set(entry.goodsId, brand);
      }
    } catch {
      assertActive(signal);
      throw new BattleBrandError();
    }
    await onProgress?.(Math.min(start + BATCH_SIZE, uniqueIds.length), uniqueIds.length);
  }
  assertActive(signal);
  return brands;
}

// packages/tx/taobao/search/battlefield/action.ts
var BATTLE_OPEN = "taobao.search.openBattlefield";
var active = /* @__PURE__ */ new Set();
var pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function readBattleState() {
  const raw = await (0, import_plugins30.evalPage)(BATTLE_STATE_SCRIPT);
  const data = narrowTaobaoSearch(raw);
  return data && raw ? { ...data, filtersClear: raw.filtersClear === true, href: String(raw.href ?? "") } : null;
}
function readyState(state, keyword) {
  return !!state && state.keyword === keyword && state.filtersClear && saleSort(state.sort);
}
function mergeBattleItems(data, incoming) {
  const items = new Map((data.visibleItems ?? []).map((item) => [item.itemId, item]));
  for (const item of incoming ?? []) if (!items.has(item.itemId)) items.set(item.itemId, item);
  return [...items.values()];
}
var runBattlefield = async (context) => {
  const runId = `taobao-battlefield:${Date.now()}`;
  const error = (message, errorCode = "BATTLEFIELD_LOAD_FAILED") => ({ status: "error", runId, errorCode, message });
  if (!context.tabId || !/^https:\/\/s\.taobao\.com\/search(?:\?|$)/.test(context.url)) return error("\u8BF7\u5728\u6DD8\u5B9D\u5546\u54C1\u641C\u7D22\u9875\u6253\u5F00\u6218\u573A\u6C99\u76D8");
  if (active.has(context.tabId)) return error("\u6218\u573A\u6C99\u76D8\u6B63\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019");
  active.add(context.tabId);
  const controller = new AbortController();
  let monitor;
  let monitoring = false;
  let allowNavigation = true;
  let finished = false;
  let popup;
  let keyword = "";
  let theme;
  const cancel = () => {
    controller.abort();
    popup?.close();
  };
  context.signal?.addEventListener("abort", cancel, { once: true });
  const assertActive2 = () => {
    if (controller.signal.aborted) throw new Error("\u5DF2\u53D6\u6D88\u52A0\u8F7D");
  };
  try {
    if (context.signal?.aborted) {
      cancel();
      assertActive2();
    }
    try {
      theme = (0, import_plugins30.getTheme)();
    } catch (cause) {
      import_plugins30.logger.warn("\u6218\u573A\u6C99\u76D8\u4E3B\u9898\u8BFB\u53D6\u5931\u8D25\uFF0C\u4F7F\u7528\u9ED8\u8BA4\u914D\u8272", { error: String(cause) });
    }
    const initial = await readBattleState();
    keyword = initial?.keyword ?? "";
    if (!keyword) return error("\u641C\u7D22\u7ED3\u679C\u5C1A\u672A\u51C6\u5907\u597D\uFF0C\u8BF7\u7A0D\u540E\u6253\u5F00");
    const currentPopup = createBattlefieldPopup(keyword, theme, () => controller.abort());
    popup = currentPopup;
    if (initial?.filtersClear && !await currentPopup.show("\u6B63\u5728\u51C6\u5907\u6570\u636E", 8)) {
      controller.abort();
      assertActive2();
    }
    monitor = setInterval(() => {
      if (monitoring || finished) return;
      monitoring = true;
      void (0, import_plugins30.evalPage)(`({keyword:new URLSearchParams(location.search).get('q')})`).then((value) => {
        const result = value;
        if (!finished && !allowNavigation && result?.keyword !== keyword) controller.abort();
      }).catch(() => {
        if (!finished && !allowNavigation) controller.abort();
      }).finally(() => {
        monitoring = false;
      });
    }, 700);
    let state = initial;
    const navigationRequired = !state?.filtersClear;
    if (navigationRequired) {
      await (0, import_plugins30.evalPage)(`(() => {setTimeout(() => {location.assign(${JSON.stringify(battleSearchUrl(keyword))})}, 30);return true})()`);
      state = null;
    }
    let data = null;
    const waitReady = async (requireSales) => {
      const deadline = Date.now() + 35e3;
      while (Date.now() < deadline) {
        assertActive2();
        try {
          state = await readBattleState();
          if (state?.keyword === keyword && state.filtersClear && (!requireSales || saleSort(state.sort))) {
            const page = narrowTaobaoSearch(await (0, import_plugins30.evalPage)(TAOBAO_SEARCH_EXTRACT_JS));
            data = page && taobaoSearchScopeKey(page) === taobaoSearchScopeKey(state) && page.currentPage === state.currentPage ? applyTaobaoSearchPriceSnapshot(page, state) : null;
            if (data?.visibleItems?.length) {
              assertActive2();
              return;
            }
          }
        } catch {
        }
        await pause(500);
      }
      throw new Error("\u9500\u91CF\u6392\u5E8F\u5546\u54C1\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    };
    await waitReady(false);
    allowNavigation = false;
    assertActive2();
    if (!await currentPopup.show("\u6B63\u5728\u5207\u6362\u9500\u91CF\u6392\u5E8F", 10)) {
      controller.abort();
      assertActive2();
    }
    state = await readBattleState();
    assertActive2();
    if (!saleSort(state?.sort)) {
      await (0, import_plugins30.runAutomationScript)(BATTLE_SALES_CLICK_SCRIPT, {}, { timeoutMs: 3e4, signal: controller.signal });
      await waitReady(true);
    }
    state = await readBattleState();
    data = narrowTaobaoSearch(await (0, import_plugins30.evalPage)(TAOBAO_SEARCH_EXTRACT_JS));
    data = data && applyTaobaoSearchPriceSnapshot(data, state);
    if (!data?.visibleItems?.length || !readyState(state, keyword) || taobaoSearchScopeKey(data) !== taobaoSearchScopeKey(state) || data.currentPage !== state.currentPage) throw new Error("\u9500\u91CF\u6392\u5E8F\u5546\u54C1\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    data = { ...data, totalPages: state.totalPages };
    data = rememberTaobaoSearchForAction(context.tabId, data);
    const maximum = Math.min(4, state.totalPages ?? 4);
    const pages = new Set(data.collectedPages ?? []);
    for (const item of data.visibleItems ?? []) if (item.sourcePage) pages.add(item.sourcePage);
    let progress = 12;
    const show = async (message, next, ceiling = next) => {
      progress = Math.max(progress, next);
      if (controller.signal.aborted) throw new Error("\u5DF2\u53D6\u6D88\u52A0\u8F7D");
      if (!await currentPopup.show(message, progress, void 0, ceiling)) {
        controller.abort();
        throw new Error("\u5DF2\u53D6\u6D88\u52A0\u8F7D");
      }
    };
    const preparedCount = () => [...pages].filter((p) => p <= maximum).length;
    await show("\u6B63\u5728\u51C6\u5907\u5546\u54C1\u6570\u636E", 12 + 80 * Math.min(maximum, preparedCount()) / maximum, Math.min(92, 12 + 80 * (preparedCount() + 1) / maximum - 1));
    const fetched = await browseTaobaoSearchSnapshotPages({
      keyword,
      sort: state.sort || "_sale",
      loc: "",
      priceMin: null,
      priceMax: null,
      filterTag: "",
      maxPages: maximum,
      cachedPages: [...pages]
    }, void 0, controller.signal, async (result) => {
      for (const page of result.fetchedPages) pages.add(page);
      const total = result.effectiveMaxPage || maximum;
      await show(`\u6B63\u5728\u51C6\u5907\u6570\u636E\uFF0C\u7B2C ${result.fetchedPages.at(-1)}/${total} \u9875`, 12 + 80 * Math.min(total, [...pages].filter((p) => p <= total).length) / total, Math.min(92, 12 + 80 * ([...pages].filter((p) => p <= total).length + 1) / total - 1));
    }, async (page, total) => {
      await show(`\u6B63\u5728\u51C6\u5907\u6570\u636E\uFF0C\u7B2C ${page}/${total} \u9875`, 12 + 80 * Math.min(total, [...pages].filter((p) => p <= total).length) / total, Math.min(92, 12 + 80 * ([...pages].filter((p) => p <= total).length + 1) / total - 1));
    });
    if (fetched.error || fetched.failedPages.length) throw new Error(fetched.errorCode === "RISK_CAPTCHA" ? "\u8BF7\u5148\u5B8C\u6210\u6DD8\u5B9D\u5B89\u5168\u9A8C\u8BC1\uFF0C\u518D\u6253\u5F00\u6218\u573A\u6C99\u76D8" : controller.signal.aborted ? "\u5DF2\u53D6\u6D88\u52A0\u8F7D" : "\u90E8\u5206\u9875\u9762\u672A\u80FD\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    const finalState = await readBattleState();
    if (!readyState(finalState, keyword)) throw new Error("\u641C\u7D22\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u6218\u573A\u6C99\u76D8");
    for (const page of fetched.fetchedPages) pages.add(page);
    const limit = Math.min(maximum, fetched.totalPages ?? maximum);
    if (Array.from({ length: limit }, (_, i) => i + 1).some((page) => !pages.has(page))) throw new Error("\u5546\u54C1\u9875\u9762\u5C1A\u672A\u6536\u9F50\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    const items = mergeBattleItems(data, fetched.items) ?? [];
    for (const page of fetched.fetchedPages) rememberTaobaoSearchForAction(context.tabId, { ...data, currentPage: page, visibleItems: fetched.items.filter((item) => item.sourcePage === page), priceRanges: finalState.priceRanges });
    const rows = battleRows(items);
    await show("\u6B63\u5728\u8BFB\u53D6\u5546\u54C1\u54C1\u724C", 93, 95);
    const brands = await fetchBattleBrands(rows.map((row) => row.id), controller.signal, async (completed, total) => {
      await show(`\u5DF2\u8BFB\u53D6 ${completed} / ${total} \u4E2A\u5546\u54C1\u7684\u54C1\u724C\u7ED3\u679C`, 93 + 3 * completed / total);
    });
    for (const row of rows) row.brand = brands.get(row.id) ?? "\u5176\u4ED6";
    if (!readyState(await readBattleState(), keyword)) throw new Error("\u641C\u7D22\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u6218\u573A\u6C99\u76D8");
    const payload = { keyword, pages: [...pages].sort((a, b) => a - b), rows, ...battleEdges(rows, finalState.priceRanges), createdAt: (/* @__PURE__ */ new Date()).toLocaleString("zh-CN"), theme };
    await show("\u5546\u54C1\u5DF2\u51C6\u5907\u597D\uFF0C\u6B63\u5728\u751F\u6210\u6C99\u76D8", 96, 99);
    if (controller.signal.aborted) throw new Error("\u5DF2\u53D6\u6D88\u52A0\u8F7D");
    if (!await currentPopup.show("", 100, payload)) {
      controller.abort();
      assertActive2();
    }
    return { status: "done", runId, context: { keyword, pages: payload.pages, itemCount: rows.length } };
  } catch (cause) {
    import_plugins30.logger.warn("\u6218\u573A\u6C99\u76D8\u52A0\u8F7D\u5931\u8D25", { error: String(cause) });
    const cancelled = controller.signal.aborted;
    if (cancelled) popup?.close();
    const message = cancelled ? "\u5DF2\u53D6\u6D88\u52A0\u8F7D" : cause instanceof BattleBrandError ? cause.message : cause instanceof Error && /销量排序商品|部分页面|搜索条件|商品页面|淘宝安全验证/.test(cause.message) ? cause.message : "\u6218\u573A\u6C99\u76D8\u6682\u65F6\u672A\u80FD\u6253\u5F00\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5";
    if (popup && !cancelled) await popup.show(message, 100).catch(() => {
    });
    return error(message, cancelled ? "ACTION_CANCELLED" : "BATTLEFIELD_LOAD_FAILED");
  } finally {
    finished = true;
    context.signal?.removeEventListener("abort", cancel);
    if (monitor) clearInterval(monitor);
    active.delete(context.tabId);
  }
};

// packages/tx/taobao/search/index.ts
var taobaoSearchPage2 = {
  id: "builtin:taobao-search",
  automationActions: taobaoSearchAutomationActions,
  actions: {
    [BATTLE_OPEN]: runBattlefield,
    [ASSOCIATION_ACTION]: runAssociation,
    "taobao.search.exportProducts": runTaobaoSearchSnapshotAction,
    [TAOBAO_SEARCH_EXPORT_PRODUCTS_WITH_IMAGES_CAPABILITY]: runTaobaoSearchSnapshotAction,
    "taobao.search.downloadMainImages": runTaobaoSearchSnapshotAction,
    "taobao.search.downloadPromotedImages": runTaobaoSearchSnapshotAction,
    [TAOBAO_SEARCH_CANCEL_CAPABILITY]: runTaobaoSearchSnapshotAction,
    [TAOBAO_SEARCH_ESTIMATE_PAGES_CAPABILITY]: runTaobaoSearchSnapshotAction
  },
  match: matchTaobaoSearch,
  observations: () => taobaoSearchObservations,
  observe: observeTaobaoSearch,
  async extract(context) {
    return readTaobaoSearchSidePanel(context, true);
  }
};

// packages/tx/taobao/shop/collectors/products.ts
var import_plugins33 = require("@dabi/plugins");

// packages/tx/taobao/shop/legacy/probe.ts
var TAOBAO_SHOP_STATE_FINGERPRINT_JS2 = `(function(){
  try {
    var text = function(node){ return node ? String(node.innerText || node.textContent || '').replace(/\\s+/g, ' ').trim() : ''; };
    var warmSelected = function(node){
      try {
        var style = getComputedStyle(node);
        var color = String(style.color || '').match(/\\d+(?:\\.\\d+)?/g) || [];
        var background = String(style.backgroundColor || '').match(/\\d+(?:\\.\\d+)?/g) || [];
        var warmColor = Number(color[0] || 0) >= 180 && Number(color[0] || 0) > Number(color[1] || 0) * 1.35 && Number(color[1] || 0) < 170 && Number(color[2] || 0) < 140;
        return warmColor || Number(background[0] || 0) >= 235 && Number(background[1] || 0) >= 210 && Number(background[1] || 0) < Number(background[0] || 0) && Number(background[2] || 0) < Number(background[1] || 0);
      } catch (e) {
        return false;
      }
    };
    var warmWithin = function(node){
      var label = text(node);
      var candidates = [node];
      if (node && node.parentElement && text(node.parentElement) === label) candidates.push(node.parentElement);
      if (node && node.querySelectorAll) {
        var children = node.querySelectorAll('span,em,strong');
        for (var childIndex=0;childIndex<children.length && childIndex<12;childIndex++) {
          if (text(children[childIndex]) === label) candidates.push(children[childIndex]);
        }
      }
      for (var candidateIndex=0;candidateIndex<candidates.length;candidateIndex++) {
        if (warmSelected(candidates[candidateIndex])) return true;
      }
      return false;
    };
    var selected = '';
    var categoryRoots = [];
    var rememberCategoryRoot = function(root){
      if (root && root.querySelectorAll && categoryRoots.indexOf(root) < 0) categoryRoots.push(root);
    };
    var knownCategoryRoots = document.querySelectorAll('[role="tree"],.shop-category,[class*="shopCategory"],[class*="ShopCategory"],[class*="categoryTree"],[class*="CategoryTree"],[class*="cats-tree"],[class*="catsTree"]');
    for (var knownRootIndex=0;knownRootIndex<knownCategoryRoots.length;knownRootIndex++) rememberCategoryRoot(knownCategoryRoots[knownRootIndex]);
    var categoryHeadings = document.querySelectorAll('h1,h2,h3,h4,h5,dt,div,p,span,strong');
    for (var headingIndex=0;headingIndex<categoryHeadings.length;headingIndex++) {
      if (text(categoryHeadings[headingIndex]).replace(/\\s+/g, '') !== '\u5B9D\u8D1D\u5206\u7C7B') continue;
      var headingParent = categoryHeadings[headingIndex].parentElement;
      for (var headingDepth=0;headingParent && headingDepth<8;headingDepth++,headingParent=headingParent.parentElement) {
        if (headingParent.querySelectorAll('a,[role="treeitem"]').length < 2) continue;
        rememberCategoryRoot(headingParent);
        break;
      }
    }
    for (var categoryRootIndex=0;categoryRootIndex<categoryRoots.length && !selected;categoryRootIndex++) {
      var categoryItems = categoryRoots[categoryRootIndex].querySelectorAll('a,[role="treeitem"]');
      for (var categoryItemIndex=0;categoryItemIndex<categoryItems.length && !selected;categoryItemIndex++) {
        var categoryLabel = text(categoryItems[categoryItemIndex]);
        var compactCategoryLabel = categoryLabel.replace(/\\s+/g, '');
        if (!categoryLabel || categoryLabel.length > 40 || /^(?:\u5168\u90E8(?:\u5B9D\u8D1D|\u5546\u54C1|\u4EA7\u54C1)|\u6240\u6709(?:\u5B9D\u8D1D|\u5546\u54C1|\u4EA7\u54C1)|\u672C\u5E97\u6240\u6709\u5546\u54C1|\u67E5\u770B\u6240\u6709\u5B9D\u8D1D|\u5217\u8868(?:\u6A21\u5F0F)?|\u7F51\u683C(?:\u6A21\u5F0F)?|\u5927\u56FE|\u5C0F\u56FE)$/.test(compactCategoryLabel)) continue;
        if (warmWithin(categoryItems[categoryItemIndex])) selected = categoryLabel;
      }
    }
    var activeFilters = [];
    var activeFilterNodes = document.querySelectorAll('.shop-sort .selected,.shop-sort .current,.sort-bar .selected,.sort-bar .current,.sorts .selected,.sorts .current,.J_Sort .selected,.J_Sort .current,[class*="filter"] [class*="active"],[class*="Filter"] [class*="active"],[aria-checked="true"]');
    for (var fi=0;fi<activeFilterNodes.length && activeFilters.length<20;fi++) {
      var filterLabel = text(activeFilterNodes[fi]);
      if (filterLabel && filterLabel.length<=40 && activeFilters.indexOf(filterLabel)<0) activeFilters.push(filterLabel);
    }
    var itemLinkSelector = 'a[href*="item.taobao.com/item.htm"],a[href*="detail.tmall.com/item.htm"],a[href*="item.htm?id="]';
    var path = location.pathname.toLowerCase().replace(/\\/{2,}/g, '/');
    var legacyListPath = /\\/category(?:-\\d+)?\\.htm$/.test(path) || /\\/search\\.htm$/.test(path);
    var legacyRootSelectors = ${JSON.stringify(TAOBAO_SHOP_LEGACY_LIST_ROOT_SELECTORS)};
    var selectLegacyListRoot = ${TAOBAO_SHOP_SELECT_LEGACY_LIST_ROOT_JS};
    var inLegacyRecommendationRegion = ${TAOBAO_SHOP_IS_LEGACY_RECOMMENDATION_JS};
    var legacyRoot = legacyListPath ? selectLegacyListRoot(document, legacyRootSelectors, itemLinkSelector) : null;
    var legacyBoundary = legacyRoot && (legacyRoot.closest('#J_ShopSearchResult,#shop-search-list,.shop-hesper-bd') || legacyRoot);
    var itemIds = [];
    var itemSeen = {};
    var itemLinks = Array.prototype.slice.call((legacyRoot || document).querySelectorAll(itemLinkSelector)).filter(function(link){
      return !legacyRoot || !inLegacyRecommendationRegion(link, legacyBoundary);
    });
    for (var j=0;j<itemLinks.length && itemIds.length<60;j++) {
      var id = '';
      try { id = new URL(itemLinks[j].href || itemLinks[j].getAttribute('href'), location.href).searchParams.get('id') || ''; } catch(e) {}
      if (!id || itemSeen[id]) continue;
      itemSeen[id] = 1;
      itemIds.push(id);
    }
    return [location.href, selected, activeFilters.join('|'), itemLinks.length, itemIds.join(',')].join('::');
  } catch (e) {
    return '';
  }
})()`;
var TAOBAO_SHOP_EXTRACT_JS2 = `(function(){
  try {
    var str = function(v){ return v == null ? '' : String(v).replace(/\\s+/g, ' ').trim(); };
    var norm = function(u){
      u = str(u);
      if (!u) return '';
      if (u.indexOf('//') === 0) return 'https:' + u;
      if (u.indexOf('http://') === 0) return 'https://' + u.slice(7);
      try { return new URL(u, location.href).toString(); } catch(e) { return ''; }
    };
    var textOf = function(el){ return el ? str(el.innerText || el.textContent || el.getAttribute('title') || el.getAttribute('aria-label')) : ''; };
    var firstText = function(){
      for (var i=0;i<arguments.length;i++) { var v = str(arguments[i]); if (v) return v; }
      return '';
    };
    var maybeDecode = function(v){
      v = str(v);
      if (!/%[0-9a-f]{2}/i.test(v)) return v;
      try { return decodeURIComponent(v); } catch(e) { return v; }
    };
    var pageSearchKeyword = function(){
      var inputs = legacyListRoot
        ? document.querySelectorAll('input[name="keyword"]')
        : document.querySelectorAll('input');
      var matchedInput = null;
      var matchedScore = 0;
      for (var i=0;i<inputs.length;i++) {
        var input = inputs[i];
        var type = str(input.getAttribute('type')).toLowerCase();
        if (type && type !== 'text' && type !== 'search') continue;
        var container = input.closest && input.closest('form') || input.parentElement;
        if (!legacyListRoot) {
          if (/(?:\u641C\u7D22|\u641C\u672C\u5E97)/.test(textOf(container).slice(0, 160))) return str(input.value);
          continue;
        }
        var score = /\u5173\u952E\u8BCD/.test(textOf(container).slice(0, 160)) ? 2 : 0;
        try {
          var action = new URL(container && container.getAttribute && container.getAttribute('action') || '', location.href);
          if (action.hostname === location.hostname && /\\/search\\.htm$/.test(action.pathname)) score += 1;
        } catch(e) {}
        if (score > matchedScore) {
          matchedInput = input;
          matchedScore = score;
        }
      }
      return str(matchedInput && matchedInput.value);
    };
    var pick = function(obj, keys){
      if (!obj || typeof obj !== 'object') return '';
      for (var i=0;i<keys.length;i++) {
        var v = obj[keys[i]];
        if (v != null && v !== '') return v;
      }
      return '';
    };
    var idFromUrl = function(u){
      try { return new URL(norm(u) || u, location.href).searchParams.get('id') || ''; } catch(e) { return ''; }
    };
	    var usableItemTitle = function(value){
	      value = str(value);
	      if (!value || value.length > 512) return '';
	      var compact = value.replace(/\\s+/g, '');
	      if (/^(?:[<>\u2039\u203A\xAB\xBB\u2190\u2192]+|\u4E0A\u4E00\u9875|\u4E0B\u4E00\u9875|\u4E0A\u4E00\u4E2A|\u4E0B\u4E00\u4E2A|\u67E5\u770B\u8BE6\u60C5|\u5546\u54C1\u8BE6\u60C5)$/.test(compact)) return '';
	      return value;
	    };
	    var itemTitleFromElement = function(element){
	      if (!element) return '';
	      return usableItemTitle(element.getAttribute && element.getAttribute('title'))
	        || usableItemTitle(element.getAttribute && element.getAttribute('aria-label'))
	        || usableItemTitle(textOf(element));
	    };
	    var itemLinkSelector = 'a[href*="item.taobao.com/item.htm"],a[href*="detail.tmall.com/item.htm"],a[href*="item.htm?id="]';
	    var path = location.pathname.toLowerCase().replace(/\\/{2,}/g, '/');
	    var legacyListPath = /\\/category(?:-\\d+)?\\.htm$/.test(path) || /\\/search\\.htm$/.test(path);
	    var legacyRootSelectors = ${JSON.stringify(TAOBAO_SHOP_LEGACY_LIST_ROOT_SELECTORS)};
	    var selectLegacyListRoot = ${TAOBAO_SHOP_SELECT_LEGACY_LIST_ROOT_JS};
	    var inLegacyRecommendationRegion = ${TAOBAO_SHOP_IS_LEGACY_RECOMMENDATION_JS};
	    var legacyListRoot = legacyListPath ? selectLegacyListRoot(document, legacyRootSelectors, itemLinkSelector) : null;
	    var legacyListContainer = legacyListRoot && (legacyListRoot.closest('#J_ShopSearchResult,#shop-search-list,.shop-hesper-bd') || legacyListRoot.parentElement);
	    var priceNumber = function(v){
	      v = str(v).replace(/[,\xA5\uFFE5\\s]/g, '');
	      if (!/^\\d{1,8}(?:\\.\\d{1,2})?$/.test(v)) return null;
	      var n = Number(v);
	      return isFinite(n) ? n : null;
	    };
	    var priceFromText = function(v, allowBare){
	      v = str(v);
	      if (!v) return null;
	      var currency = v.match(/[\xA5\uFFE5]\\s*([0-9][0-9,]{0,10}(?:\\.\\d{1,2})?)/);
	      if (currency) return priceNumber(currency[1]);
	      return allowBare ? priceNumber(v) : null;
	    };
		    var legacyPriceSelector = '.c-price,.item-price,.sale-price,.J_TPrice,[data-price],[itemprop="price"],[class*="price"],[class*="Price"]';
		    var legacyCardPrice = function(card){
		      if (!card || !card.querySelectorAll) return null;
		      var candidates = card.querySelectorAll(legacyPriceSelector);
	      for (var i=0;i<candidates.length;i++) {
	        var candidate = candidates[i];
	        var values = [
	          candidate.getAttribute && candidate.getAttribute('data-price'),
	          candidate.getAttribute && candidate.getAttribute('content'),
	          candidate.getAttribute && candidate.getAttribute('value'),
	          textOf(candidate)
	        ];
	        for (var v=0;v<values.length;v++) {
	          var amount = priceFromText(values[v], true);
	          if (amount != null) return amount;
	        }
	      }
	      var cardText = textOf(card);
	      var soldPrice = cardText.match(/[\xA5\uFFE5]\\s*([0-9][0-9,]{0,10}(?:\\.\\d{1,2})?)(?=[^\xA5\uFFE5]{0,48}(?:\u5DF2\u552E|\u9500\u91CF|\u6210\u4EA4))/);
	      if (soldPrice) return priceNumber(soldPrice[1]);
	      var currencyAmounts = [];
	      var currencyPattern = /[\xA5\uFFE5]\\s*([0-9][0-9,]{0,10}(?:\\.\\d{1,2})?)/g;
	      var currencyMatch = null;
	      while ((currencyMatch = currencyPattern.exec(cardText)) !== null) {
	        var currencyAmount = priceNumber(currencyMatch[1]);
	        if (currencyAmount != null) currencyAmounts.push(currencyAmount);
	      }
	      if (currencyAmounts.length === 1) return currencyAmounts[0];
	      return null;
	    };
	    var positiveIntText = function(v){
	      v = str(v).replace(/,/g, '');
	      var m = v.match(/\\d+/);
	      if (!m) return null;
	      var n = Number(m[0]);
	      return isFinite(n) && n >= 0 ? Math.floor(n) : null;
	    };
    var findProductCard = function(link){
      var node = link;
	      var structuralCard = null;
      for (var depth=0;node && depth<9;depth++,node=node.parentElement) {
        if (!node.querySelector) continue;
	        if (!structuralCard && node.matches && node.matches('li,dl,[class~="item"],[class*="item-card"],[class*="ItemCard"]')) structuralCard = node;
	        if (node.querySelector(legacyPriceSelector)) {
	          var cardItemIds = {};
	          var cardItemLinks = node.querySelectorAll(itemLinkSelector);
	          for (var cardLinkIndex=0;cardLinkIndex<cardItemLinks.length;cardLinkIndex++) {
	            var cardItemId = idFromUrl(cardItemLinks[cardLinkIndex].href || cardItemLinks[cardLinkIndex].getAttribute('href'));
	            if (cardItemId) cardItemIds[cardItemId] = 1;
	          }
	          if (Object.keys(cardItemIds).length <= 1) return node;
        }
        if (node === legacyListRoot) break;
      }
	      return structuralCard || link.closest('li,dl,[class~="item"]') || link;
    };
	    var legacyCardTitle = function(card, itemId, link){
	      var best = itemTitleFromElement(link);
	      var candidates = card.querySelectorAll('.item-name,.item-title,[class*="itemTitle"],[class*="ItemTitle"],a[title],' + itemLinkSelector);
	      for (var candidateIndex=0;candidateIndex<candidates.length;candidateIndex++) {
	        var candidate = candidates[candidateIndex];
	        var candidateItemId = candidate.matches && candidate.matches('a')
	          ? idFromUrl(candidate.href || candidate.getAttribute('href'))
	          : '';
	        if (candidateItemId && candidateItemId !== itemId) continue;
	        var candidateTitle = itemTitleFromElement(candidate);
	        if (candidateTitle.length > best.length) best = candidateTitle;
	      }
	      if (!best) {
	        var image = card.querySelector('img[alt]');
	        best = usableItemTitle(image && image.getAttribute('alt'));
	      }
	      return best;
	    };
    var collectDomItems = function(seed, root){
      var out = seed.slice(), byId = {};
      for (var si=0;si<out.length;si++) byId[out[si].itemId] = out[si];
      var links = (root || document).querySelectorAll(itemLinkSelector);
      for (var i=0;i<links.length;i++) {
        var a = links[i];
        if (inLegacyRecommendationRegion(a, legacyListContainer || root)) continue;
        var itemId = idFromUrl(a.href);
        if (!itemId) continue;
        var card = findProductCard(a);
        var img = card.querySelector('img');
        var title = legacyCardTitle(card, itemId, a);
        var sales = textOf(card.querySelector('.sale-count,.sale-num,.item-sales,.sold-count,.deal-cnt'));
        var price = legacyCardPrice(card);
        var existing = byId[itemId];
        if (existing) {
          var existingTitle = usableItemTitle(existing.title);
	          if (!existingTitle || existingTitle === '\u5546\u54C1 ' + itemId) existing.title = title || existing.title;
          if (!existing.detailUrl) existing.detailUrl = norm(a.href);
          if (!existing.mainImage) existing.mainImage = norm((img && (img.getAttribute('data-ks-lazyload') || img.getAttribute('data-src') || img.getAttribute('src'))) || '');
          if (existing.price == null && price != null) existing.price = price;
          if ((existing.sales == null || existing.sales === '') && sales) existing.sales = sales;
          continue;
        }
        var item = {
          itemId: itemId,
          title: title || ('\u5546\u54C1 ' + itemId),
          detailUrl: norm(a.href),
          mainImage: norm((img && (img.getAttribute('data-ks-lazyload') || img.getAttribute('data-src') || img.getAttribute('src'))) || ''),
          price: price,
          sales: sales,
          rankIndex: out.length + 1
        };
        byId[itemId] = item;
        out.push(item);
      }
      return out;
    };
    var findInObject = function(root, keys, limit){
      var queue = [root], seen = [], visits = 0;
      while (queue.length && visits++ < limit) {
        var obj = queue.shift();
        if (!obj || typeof obj !== 'object') continue;
        if (seen.indexOf(obj) >= 0) continue;
        seen.push(obj);
        for (var k=0;k<keys.length;k++) {
          var v = obj[keys[k]];
          if (v != null && str(v)) return v;
        }
        var names = Object.keys(obj).slice(0, 80);
        for (var i=0;i<names.length;i++) {
          var child = obj[names[i]];
          if (child && typeof child === 'object') queue.push(child);
        }
      }
      return '';
    };
    var roots = [
      window.__ICE_APP_CONTEXT__,
      window.__INITIAL_STATE__,
      window.__STORE_DATA__,
      window.__INIT_DATA__,
      window.__PAGE_DATA__,
      window.__shopData,
      window.g_config,
      window.shop_config,
      window.Shop
    ].filter(function(v){ return v && typeof v === 'object'; });
    var shopName = '';
    var shopId = '';
    var sellerId = '';
    var logo = '';
    var avatar = '';
    var fansCount = '';
    var itemCount = '';
    for (var r=0;r<roots.length;r++) {
      shopName = shopName || str(findInObject(roots[r], ['shopName','shop_name','storeName','sellerName','nickName','nick'], 600));
      shopId = shopId || str(findInObject(roots[r], ['shopId','shop_id'], 600));
      sellerId = sellerId || str(findInObject(roots[r], ['sellerId','seller_id','userId','user_id'], 600));
    }
    var sp = new URLSearchParams(location.search);
    shopId = shopId || str(sp.get('shop_id') || sp.get('shopId'));
    sellerId = sellerId || str(sp.get('seller_id') || sp.get('sellerId') || sp.get('userId'));
    var shopNameSelectors = [
      '.shop-name',
      '.slogo-shopname',
      '[class*="shopName"]',
      '[class*="ShopName"]',
      '[class*="storeName"]',
      '[class*="StoreName"]'
    ];
    for (var sn=0;sn<shopNameSelectors.length && !shopName;sn++) shopName = textOf(document.querySelector(shopNameSelectors[sn]));
    if (!shopName) {
      var titleParts = str(document.title).split(/\\s*[-_\uFF5C|]\\s*/).map(function(part){ return str(part); }).filter(function(part){
        return part && !/^(?:\u9996\u9875|\u6240\u6709\u5B9D\u8D1D|\u5E97\u94FA\u52A8\u6001|\u6DD8\u5B9D\u7F51?|\u5929\u732B|taobao|tmall(?:\\.com)?)$/i.test(part);
      });
      shopName = titleParts[0] || str(document.title);
    }
    var logoEl = document.querySelector('.shop-logo img,header [class*="shopLogo"] img,header [class*="ShopLogo"] img,[class*="shopHeader"] [class*="shopLogo"] img,[class*="ShopHeader"] [class*="ShopLogo"] img');
    logo = logo || norm(logoEl && (logoEl.getAttribute('data-src') || logoEl.getAttribute('src')));
    avatar = avatar || logo;
    var firstShortText = function(nodes, accept, maxLen){
      var best = '';
      Array.prototype.forEach.call(nodes, function(el){
        var t = textOf(el);
        if (!t || t.length > maxLen || !accept(t)) return;
        if (!best || t.length < best.length) best = t;
      });
      return best;
    };
    if (!fansCount) {
      fansCount = firstShortText(document.querySelectorAll('span,em,div,a'), function(t){ return /\\d/.test(t) && /(?:\u7C89\u4E1D|\u5173\u6CE8)/.test(t) && !/\u8D2D\u7269\u8F66|\u5BA2\u670D|\u9996\u9875|\u5B9D\u8D1D/.test(t); }, 40);
    }
    var shopTags = [];
    var shopTagSeen = {};
    var addShopTag = function(value){
      value = str(value);
      if (!value || value.length > 40 || !/\\d/.test(value)) return;
      if (!/(?:\u4EBA\u8BC4\u4EF7|VIP\u4E0B\u5355|\u56DE\u5934\u5BA2|\u88AB\u52A0\u8D2D|\u590D\u8D2D|\u56DE\u8D2D)/.test(value)) return;
      if (/\u8D2D\u7269\u8F66|\u5546\u54C1\u8BC4\u4EF7|\u7D2F\u8BA1\u8BC4\u4EF7|\u8BE6\u60C5|\u9500\u91CF/.test(value) || shopTagSeen[value]) return;
      shopTagSeen[value] = 1;
      shopTags.push(value);
    };
    var bodyText = str(document.body && document.body.textContent).slice(0, 12000);
    var bodyTagPatterns = [
      /\\d+(?:\\.\\d+)?(?:\u4E07|\u5343)?\\+?\u4EBA\u8BC4\u4EF7(?:(?!\u8FD1(?:\u4E00\u5E74|[\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D\u5341\\d]+(?:\u5929|\u4E2A\u6708|\u6708|\u5E74)))[^\\s\uFF0C,\u3002\uFF1B;|]){0,16}/g,
      /\u8FD1(?:\u4E00\u5E74|[\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D\u5341\\d]+(?:\u5929|\u4E2A\u6708|\u6708|\u5E74))[^\\s\uFF0C,\u3002\uFF1B;|]{0,24}?(?:VIP\u4E0B\u5355|\u56DE\u5934\u5BA2|\u88AB\u52A0\u8D2D|\u590D\u8D2D|\u56DE\u8D2D)/g
    ];
    for (var bp=0;bp<bodyTagPatterns.length && shopTags.length<8;bp++) {
      var bodyMatches = bodyText.match(bodyTagPatterns[bp]) || [];
      for (var bm=0;bm<bodyMatches.length && shopTags.length<8;bm++) addShopTag(bodyMatches[bm]);
    }
    var shopTagNodes = document.querySelectorAll('span,em,p,a,li,[class*="tag"],[class*="Tag"],[class*="label"],[class*="Label"]');
    for (var st=0;st<shopTagNodes.length && st<1200 && shopTags.length<8;st++) {
      addShopTag(textOf(shopTagNodes[st]));
    }
	    var scores = [];
	    var scoreSeen = {};
	    var scoreLabels = ['\u7EFC\u5408\u4F53\u9A8C','\u5B9D\u8D1D\u8D28\u91CF','\u7269\u6D41\u901F\u5EA6','\u670D\u52A1\u4FDD\u969C','\u5B9D\u8D1D\u63CF\u8FF0','\u63CF\u8FF0\u76F8\u7B26','\u5356\u5BB6\u670D\u52A1','\u670D\u52A1\u6001\u5EA6','\u7269\u6D41\u670D\u52A1','\u53D1\u8D27\u901F\u5EA6'];
	    var addShopScore = function(title, score, level){
	      title = str(title);
	      score = str(score);
	      level = str(level);
	      if (!title || !/^[0-5](?:\\.\\d{1,2})?$/.test(score) || scoreSeen[title]) return;
	      scoreSeen[title] = 1;
	      scores.push({ title: title, score: score, level: level });
	    };
	    var collectShopScores = function(value){
	      value = str(value);
	      if (!value || value.length > 160) return;
	      for (var sl=0;sl<scoreLabels.length && scores.length<10;sl++) {
	        var label = scoreLabels[sl];
	        var labelIndex = value.indexOf(label);
	        if (labelIndex < 0) continue;
	        var tail = value.slice(labelIndex + label.length, labelIndex + label.length + 24);
	        var scoreMatch = tail.match(/(?:^|[^0-9])([0-5](?:\\.\\d{1,2})?)(?:[^0-9]|$)/);
	        if (!scoreMatch) continue;
	        var levelMatch = tail.match(/(?:\u9AD8\u4E8E|\u4F4E\u4E8E|\u6301\u5E73|\u8F83\u9AD8|\u8F83\u4F4E|\u9AD8|\u4F4E|\u2191|\u2193)/);
	        addShopScore(label, scoreMatch[1], levelMatch ? levelMatch[0] : '');
	      }
	    };
	    collectShopScores(bodyText.slice(0, 4000));
	    if (!scores.length) {
	      var compactHeaderScore = '';
	      var compactHeaderNodes = document.querySelectorAll('header,div,ul,dl');
	      for (var chs=0;chs<compactHeaderNodes.length && chs<1600;chs++) {
	        var compactText = textOf(compactHeaderNodes[chs]);
	        if (
	          compactText.length < 8 ||
	          compactText.length > 100 ||
	          !/\u5B9D\u8D1D/.test(compactText) ||
	          !/\u670D\u52A1/.test(compactText) ||
	          !/\u7269\u6D41/.test(compactText)
	        ) continue;
	        var compactScores = compactText.match(/[0-5](?:\\.\\d{1,2})/g) || [];
	        if (compactScores.length < 3) continue;
	        if (!compactHeaderScore || compactText.length < compactHeaderScore.length) compactHeaderScore = compactText;
	      }
	      if (compactHeaderScore) {
	        var headerScores = compactHeaderScore.match(/[0-5](?:\\.\\d{1,2})/g) || [];
	        var headerLevels = compactHeaderScore.match(/[\u2191\u2193]/g) || [];
	        addShopScore('\u5B9D\u8D1D', headerScores[0], headerLevels[0] || '');
	        addShopScore('\u670D\u52A1', headerScores[1], headerLevels[1] || '');
	        addShopScore('\u7269\u6D41', headerScores[2], headerLevels[2] || '');
	      }
	    }
	    var scoreNodes = document.querySelectorAll('[class*="score"],[class*="Score"],[class*="evaluate"],[class*="Evaluate"],span,em,p,li,div');
	    for (var sni=0;sni<scoreNodes.length && sni<1600 && scores.length<10;sni++) collectShopScores(textOf(scoreNodes[sni]));
	    var looksLikeSortOrPager = function(t){ return /\u7EFC\u5408\u6392\u5E8F|\u9500\u91CF|\u65B0\u54C1|\u6536\u85CF|\u4EF7\u683C|\u53E3\u7891|\u5E97\u94FAVIP\u5546\u54C1|\u5927\u56FE|\u5C0F\u56FE|\u4E0A\u4E00\u9875|\u4E0B\u4E00\u9875|<|>/.test(t); };
	    if (!itemCount) {
	      itemCount = firstShortText(document.querySelectorAll('span,em,div,a'), function(t){ return /\\d/.test(t) && /(?:\u5546\u54C1|\u5B9D\u8D1D)/.test(t) && !looksLikeSortOrPager(t) && !/\u8D2D\u7269\u8F66|\u5DF2\u4E70\u5230|\u5DF2\u5356\u51FA|\u6DD8\u5B9D\u7F51\u9996\u9875|\u5343\u725B|\u5E2E\u52A9\u4E2D\u5FC3|\u5546\u54C1\u641C\u7D22\u9875|\u672C\u5E97\u5171\u6709|\u5168\u5E97\u5546\u54C1\u5BFC\u51FA|\u88AB\u52A0\u8D2D|\u56DE\u5934\u5BA2|\u4E0B\u5355|\u8BC4\u4EF7|\u8FD1\\d/.test(t); }, 50);
    }
    var categories = [];
    var catSeen = {};
    var categoryLinkSelector = 'a[href*="category"],a[href*="catId"],a[href*="shop/search"],a[href*="search.htm"]';
    var categorySidebarRoots = [];
    var rememberCategorySidebarRoot = function(root){
      if (!root || !root.querySelectorAll || categorySidebarRoots.indexOf(root) >= 0) return;
      categorySidebarRoots.push(root);
    };
    var knownCategorySidebarRoots = document.querySelectorAll('[role="tree"],.shop-category,[class*="shopCategory"],[class*="ShopCategory"],[class*="categoryTree"],[class*="CategoryTree"],[class*="cats-tree"],[class*="catsTree"]');
    for (var knownCategoryRootIndex=0;knownCategoryRootIndex<knownCategorySidebarRoots.length;knownCategoryRootIndex++) {
      rememberCategorySidebarRoot(knownCategorySidebarRoots[knownCategoryRootIndex]);
    }
    var categoryHeadingNodes = document.querySelectorAll('h1,h2,h3,h4,h5,dt,div,p,span,strong');
    for (var categoryHeadingIndex=0;categoryHeadingIndex<categoryHeadingNodes.length;categoryHeadingIndex++) {
      if (textOf(categoryHeadingNodes[categoryHeadingIndex]).replace(/\\s+/g, '') !== '\u5B9D\u8D1D\u5206\u7C7B') continue;
      var categoryHeadingParent = categoryHeadingNodes[categoryHeadingIndex].parentElement;
      for (var categoryHeadingDepth=0;categoryHeadingParent && categoryHeadingDepth<8;categoryHeadingDepth++,categoryHeadingParent=categoryHeadingParent.parentElement) {
        if (categoryHeadingParent.querySelectorAll('a,[role="treeitem"]').length < 2) continue;
        rememberCategorySidebarRoot(categoryHeadingParent);
        break;
      }
    }
    var categorySidebarNodes = function(selector){
      var nodes = [];
      for (var categoryRootIndex=0;categoryRootIndex<categorySidebarRoots.length;categoryRootIndex++) {
        var categoryRoot = categorySidebarRoots[categoryRootIndex];
        if (categoryRoot.matches && categoryRoot.matches(selector) && nodes.indexOf(categoryRoot) < 0) nodes.push(categoryRoot);
        var matches = categoryRoot.querySelectorAll(selector);
        for (var categoryMatchIndex=0;categoryMatchIndex<matches.length;categoryMatchIndex++) {
          if (nodes.indexOf(matches[categoryMatchIndex]) < 0) nodes.push(matches[categoryMatchIndex]);
        }
      }
      return nodes;
    };
    var isCategoryNavigationLink = function(link, label){
      if (/^(?:\u4E0A\u4E00\u9875|\u4E0B\u4E00\u9875|\u9996\u9875|\u5C3E\u9875|\u786E\u5B9A|\u641C\u7D22|\u7EFC\u5408(?:\u6392\u5E8F)?|\u4EBA\u6C14|\u9500\u91CF|\u65B0\u54C1|\u4EF7\u683C|\u6536\u85CF|\u53E3\u7891|\u5217\u8868(?:\u6A21\u5F0F)?|\u7F51\u683C(?:\u6A21\u5F0F)?|\u5927\u56FE|\u5C0F\u56FE)$/.test(str(label))) return false;
      return !(link.closest && link.closest('.pagination,.ui-page,.shop-sort,.sort-bar,.sorts,.J_Sort,[class*="Pagination"],[class*="pagination"]'));
    };
    var catLinks = categorySidebarNodes(categoryLinkSelector);
    for (var c=0;c<catLinks.length;c++) {
      var ca = catLinks[c];
      var name = textOf(ca);
      if (!name || name.length > 40 || /\u767B\u5F55|\u9000\u51FA|\u53CD\u9988|\u6536\u85CF|\u5BA2\u670D|\u8D2D\u7269\u8F66|\u5DF2\u4E70\u5230|\u5DF2\u5356\u51FA|\u6DD8\u5B9D\u7F51\u9996\u9875|\u7F51\u9875\u65E0\u969C\u788D|\u5343\u725B|\u5E2E\u52A9\u4E2D\u5FC3/.test(name)) continue;
      var cu = norm(ca.href);
      var cid = '';
      try {
        var cup = new URL(cu);
        if (cup.hostname !== location.hostname) continue;
        cid = cup.searchParams.get('catId') || cup.searchParams.get('categoryId') || cup.searchParams.get('cat_id') || '';
        if (!cid) cid = (cup.pathname.match(/\\/category-(\\d+)\\.htm$/) || [])[1] || '';
      } catch(e) {}
      if (!isCategoryNavigationLink(ca, name)) continue;
      var ck = cid || name + '|' + cu;
      if (catSeen[ck] || categories.length >= 120) continue;
      catSeen[ck] = 1;
      categories.push({ categoryId: cid, name: name, url: cu, level: 0 });
    }
    var assets = [];
    var assetSeen = {};
    var imgs = document.querySelectorAll('img');
    for (var im=0;im<imgs.length && assets.length<80;im++) {
      var src = norm(imgs[im].getAttribute('data-src') || imgs[im].getAttribute('src'));
      if (!src || assetSeen[src]) continue;
      var w = imgs[im].naturalWidth || Number(imgs[im].getAttribute('width')) || 0;
      var h = imgs[im].naturalHeight || Number(imgs[im].getAttribute('height')) || 0;
      var alt = str(imgs[im].getAttribute('alt'));
      if (/logo|icon|sprite|avatar/i.test(src) && !/banner|activity|shop|\u5E97/i.test(alt)) continue;
      if (w && h && (w < 120 || h < 60)) continue;
      assetSeen[src] = 1;
      assets.push(src);
    }
    shopName = maybeDecode(shopName);
    var keyword = pageSearchKeyword();
    var categoryId = '';
    var categoryName = '';
    var isAllProductsCategory = function(value){
      return /^(?:\u5168\u90E8(?:\u5B9D\u8D1D|\u5546\u54C1|\u4EA7\u54C1)|\u6240\u6709(?:\u5B9D\u8D1D|\u5546\u54C1|\u4EA7\u54C1)|\u672C\u5E97\u6240\u6709\u5546\u54C1|\u67E5\u770B\u6240\u6709\u5B9D\u8D1D)$/.test(str(value).replace(/\\s+/g, ''));
    };
    var visuallyActive = function(node, accentOnly){
      if (!node || typeof getComputedStyle !== 'function') return false;
      var label = textOf(node);
      var candidates = [node];
      if (node.parentElement && textOf(node.parentElement) === label) candidates.push(node.parentElement);
      if (node.querySelectorAll) {
        var children = node.querySelectorAll('span,em,strong');
        for (var childIndex=0;childIndex<children.length && childIndex<12;childIndex++) {
          if (textOf(children[childIndex]) === label) candidates.push(children[childIndex]);
        }
      }
      for (var candidateIndex=0;candidateIndex<candidates.length;candidateIndex++) {
        try {
          var style = getComputedStyle(candidates[candidateIndex]);
          var rgb = str(style.color).match(/\\d+(?:\\.\\d+)?/g) || [];
          var red = Number(rgb[0] || 0), green = Number(rgb[1] || 0), blue = Number(rgb[2] || 0);
          var warmAccent = red >= 180 && red > green * 1.35 && green < 170 && blue < 140;
          var backgroundRgb = str(style.backgroundColor).match(/\\d+(?:\\.\\d+)?/g) || [];
          var backgroundRed = Number(backgroundRgb[0] || 0), backgroundGreen = Number(backgroundRgb[1] || 0), backgroundBlue = Number(backgroundRgb[2] || 0);
          var warmBackground = backgroundRed >= 235 && backgroundGreen >= 210 && backgroundGreen < backgroundRed && backgroundBlue < backgroundGreen;
          if (warmAccent || warmBackground || (!accentOnly && Number(style.fontWeight) >= 600)) return true;
        } catch(e) {}
      }
      return false;
    };
    var categorySelectionNodes = categorySidebarNodes('a,[role="treeitem"]');
    for (var categorySelectionIndex=0;categorySelectionIndex<categorySelectionNodes.length;categorySelectionIndex++) {
      var selectedCategoryName = textOf(categorySelectionNodes[categorySelectionIndex]);
      if (!selectedCategoryName || selectedCategoryName.length > 40 || isAllProductsCategory(selectedCategoryName)) continue;
      if (/^(?:\u5217\u8868(?:\u6A21\u5F0F)?|\u7F51\u683C(?:\u6A21\u5F0F)?|\u5927\u56FE|\u5C0F\u56FE)$/.test(selectedCategoryName.replace(/\\s+/g, ''))) continue;
      if (!visuallyActive(categorySelectionNodes[categorySelectionIndex], true)) continue;
      categoryName = selectedCategoryName;
      break;
    }
    var normalizeSort = function(value){
      var raw = str(value).toLowerCase();
      if (!raw) return '';
      if (/coefp|popularity|\u4EBA\u6C14/.test(raw)) return 'popularity_desc';
      if (/hotsell|uvsum365|sales|sale|sold|\u9500\u91CF/.test(raw)) return 'sales_desc';
      if (/first_new|newon|new_desc|\u65B0\u54C1/.test(raw)) return 'new_desc';
      if (/collect|\u6536\u85CF/.test(raw)) return 'collect_desc';
      if (/reputation|\u53E3\u7891/.test(raw)) return 'reputation_desc';
      if (/inshop_discount_price|price|\u4EF7\u683C/.test(raw)) {
        if (/(?:^|[_:-])asc(?:$|[_:-])|rise|\u4F4E\u5230\u9AD8/.test(raw)) return 'price_asc';
        if (/(?:^|[_:-])(?:des|desc)(?:$|[_:-])|drop|\u9AD8\u5230\u4F4E/.test(raw)) return 'price_desc';
        return 'price';
      }
      if (/popular|default|normal|\u7EFC\u5408/.test(raw)) return 'default';
      return raw;
    };
    var sort = normalizeSort([sp.get('sort') || sp.get('order') || sp.get('orderType') || '', sp.get('sortType') || ''].filter(Boolean).join(':'));
    if (!sort) {
      var sortNodes = Array.prototype.slice.call(document.querySelectorAll('.shop-sort [class*="active"],.shop-sort .selected,.shop-sort .current,.sort-bar [class*="active"],.sort-bar .selected,.sort-bar .current,.sorts [class*="active"],.sorts .selected,.sorts .current,.J_Sort .selected,.J_Sort .current,[class*="Sort"] [class*="active"],[class*="sort"] [aria-selected="true"]'));
      var styledSortNodes = document.querySelectorAll('a,button,[role="button"],div,li,p,span,em,strong');
      for (var ss=0;ss<styledSortNodes.length && ss<2600;ss++) {
        if (/^(?:\u7EFC\u5408(?:\u6392\u5E8F)?|\u4EBA\u6C14|\u9500\u91CF|\u65B0\u54C1|\u6536\u85CF|\u4EF7\u683C|\u53E3\u7891)$/.test(textOf(styledSortNodes[ss])) && visuallyActive(styledSortNodes[ss])) sortNodes.push(styledSortNodes[ss]);
      }
      var activeSortText = firstShortText(sortNodes, function(t){ return /^(?:\u7EFC\u5408(?:\u6392\u5E8F)?|\u4EBA\u6C14|\u9500\u91CF|\u65B0\u54C1|\u6536\u85CF|\u4EF7\u683C|\u53E3\u7891)$/.test(t); }, 20);
      var activeSortNode = null;
      for (var so=0;so<sortNodes.length;so++) if (textOf(sortNodes[so]) === activeSortText) { activeSortNode = sortNodes[so]; break; }
      if (/\u4EBA\u6C14/.test(activeSortText)) sort = 'popularity_desc';
      else if (/\u9500\u91CF/.test(activeSortText)) sort = 'sales_desc';
      else if (/\u65B0\u54C1/.test(activeSortText)) sort = 'new_desc';
      else if (/\u6536\u85CF/.test(activeSortText)) sort = 'collect_desc';
      else if (/\u53E3\u7891/.test(activeSortText)) sort = 'reputation_desc';
      else if (/\u4EF7\u683C/.test(activeSortText)) {
        var sortClass = str(activeSortNode && activeSortNode.className).toLowerCase();
        var sortLink = activeSortNode && (activeSortNode.href ? activeSortNode : activeSortNode.querySelector && activeSortNode.querySelector('a[href]'));
        var sortHrefValue = '';
        try {
          var sortUrl = new URL(sortLink && (sortLink.href || sortLink.getAttribute('href')) || '', location.href);
          sortHrefValue = [sortUrl.searchParams.get('sort') || sortUrl.searchParams.get('order') || sortUrl.searchParams.get('orderType') || '', sortUrl.searchParams.get('sortType') || ''].filter(Boolean).join(':');
        } catch(e) {}
        sort = normalizeSort(sortHrefValue) || (/asc|up|rise/.test(sortClass) ? 'price_asc' : /desc|down|drop/.test(sortClass) ? 'price_desc' : 'price');
      } else if (/\u7EFC\u5408/.test(activeSortText)) sort = 'default';
    }
	    var priceValue = function(names){
	      for (var pi=0;pi<names.length;pi++) {
	        var value = sp.get(names[pi]);
	        if (!value) {
	          var input = document.querySelector('input[name="' + names[pi] + '"]');
	          value = input && input.value;
	        }
	        var number = priceNumber(value);
	        if (number != null) return number;
	      }
	      return null;
	    };
	    var priceMin = priceValue(['priceMin','start_price','minPrice','lowPrice','startPrice']);
	    var priceMax = priceValue(['priceMax','end_price','maxPrice','highPrice','endPrice']);
	    var filterTags = [];
	    var filterSeen = {};
	    var addFilterTag = function(value){
	      value = str(value);
      if (!value || value.length > 80 || filterSeen[value] || /^(?:\u7EFC\u5408(?:\u6392\u5E8F)?|\u4EBA\u6C14|\u9500\u91CF|\u65B0\u54C1|\u6536\u85CF|\u4EF7\u683C|\u53E3\u7891|\u5168\u90E8|\u6240\u6709\u5206\u7C7B)$/.test(value)) return;
	      filterSeen[value] = 1;
	      filterTags.push(value);
	    };
	    var activeFilters = document.querySelectorAll('[class*="filter"] [class*="active"],[class*="Filter"] [class*="active"],[class*="selector"] [class*="selected"],[class*="crumb"] [class*="selected"],[aria-checked="true"]');
	    for (var af=0;af<activeFilters.length && filterTags.length<20;af++) addFilterTag(textOf(activeFilters[af]));
	    ['filter','filterTag','props','prop','service','loc','location','brand','isTmall','ship','discount'].forEach(function(key){
	      var value = sp.get(key);
	      if (value) addFilterTag(key + '=' + value);
	    });
	    var filterTag = filterTags.join(' | ');
	    var pageType = keyword || /\\/search\\.htm$/.test(path)
	      ? 'search'
	      : categoryId || categoryName || /\\/category(?:-\\d+)?\\.htm$/.test(path)
	        ? 'category'
	        : 'home';
	    var pageLayout = legacyListRoot ? 'legacy-pagination' : 'unknown';
	    var items = legacyListRoot ? collectDomItems([], legacyListRoot) : [];
	    var primaryList = { items: items, count: legacyListRoot ? items.length : null };
	    items = primaryList.items;
	    var legacyPage = Boolean(legacyListRoot);
	    var readLegacyPagination = ${TAOBAO_SHOP_READ_LEGACY_PAGINATION_JS};
	    var legacyPagination = legacyPage
	      ? readLegacyPagination(legacyListRoot, legacyListContainer, inLegacyRecommendationRegion, itemLinkSelector)
	      : null;
	    var paginationRoots = legacyPagination ? legacyPagination.roots : [];
	    var currentPage = legacyPage
	      ? (paginationRoots.length ? legacyPagination.currentPage || null : 1)
	      : Number(sp.get('page') || 1);
	    var pageSize = items.length || null;
	    var pageCount = legacyPagination && legacyPagination.totalPagesVerified
	      ? legacyPagination.totalPages
	      : 0;
	    var hasPaginationSignal = paginationRoots.length > 0;
	    var exhaustedText = legacyPage ? '' : firstShortText(document.querySelectorAll('span,em,div,p'), function(t){ return /^(?:\u6CA1\u6709\u66F4\u591A\u5546\u54C1|\u6CA1\u6709\u66F4\u591A\u5B9D\u8D1D|\u6CA1\u6709\u66F4\u591A\u4E86|\u6682\u65E0\u5546\u54C1|\u6682\u65E0\u5B9D\u8D1D)$/.test(t); }, 30);
	    var emptyResultText = legacyPage && items.length === 0
	      ? firstShortText(legacyListContainer && legacyListContainer.querySelectorAll('div,p,span,li,td') || [], function(t){
	          return /^(?:\u6682\u65E0\u5546\u54C1|\u6682\u65E0\u5B9D\u8D1D|\u6682\u65E0\u76F8\u5173\u5546\u54C1|\u6682\u65E0\u76F8\u5173\u5B9D\u8D1D|\u6682\u65E0\u7B26\u5408\u6761\u4EF6\u7684\u5546\u54C1|\u6682\u65E0\u7B26\u5408\u6761\u4EF6\u7684\u5B9D\u8D1D|\u6CA1\u6709\u627E\u5230\u76F8\u5173\u5546\u54C1|\u6CA1\u6709\u627E\u5230\u76F8\u5173\u5B9D\u8D1D|\u6CA1\u6709\u627E\u5230\u7B26\u5408\u6761\u4EF6\u7684\u5546\u54C1|\u6CA1\u6709\u627E\u5230\u7B26\u5408\u6761\u4EF6\u7684\u5B9D\u8D1D|\u672A\u627E\u5230\u76F8\u5173\u5546\u54C1|\u672A\u627E\u5230\u76F8\u5173\u5B9D\u8D1D)$/.test(t);
	        }, 40)
	      : '';
	    var priceSource = legacyPage ? 'legacy-dom' : '';
	    var diagnostics = (!shopId && !sellerId) ? ['\u672A\u4ECE\u9875\u9762\u72B6\u6001\u8BFB\u53D6\u5230 shopId/sellerId,\u4EC5 DOM \u515C\u5E95\u53EF\u80FD\u4E0D\u8DB3\u3002'] : [];
	    if (hasPaginationSignal && pageCount > 0) diagnostics.push('source:legacy-pagination');
	    if (hasPaginationSignal && pageCount > 0) diagnostics.push('pageCount:' + String(pageCount));
	    if (primaryList.count != null) diagnostics.push('primaryListCount:' + String(primaryList.count));
	    if (emptyResultText) diagnostics.push('empty:true');
	    if (exhaustedText) diagnostics.push('exhausted:true');
	    return {
      shopName: shopName,
      shopId: shopId,
      sellerId: sellerId,
      platform: location.hostname.indexOf('tmall.hk') >= 0 ? 'tmallhk' : location.hostname.indexOf('tmall.com') >= 0 ? 'tmall' : 'taobao',
      shopUrl: location.href,
      avatar: avatar,
      logo: logo,
      fansCount: fansCount,
	      shopTags: shopTags,
	      scores: scores,
	      itemCount: itemCount,
      categories: categories,
      pageType: pageType,
	      pageLayout: pageLayout,
      keyword: keyword,
      categoryId: categoryId,
      categoryName: categoryName,
	      sort: sort,
	      priceMin: priceMin,
	      priceMax: priceMax,
	      filterTag: filterTag,
	      currentPage: currentPage,
	      pageSize: pageSize,
	      visibleCount: items.length,
	      visibleItems: items,
	      priceSource: priceSource,
	      homepageAssets: pageType === 'home' ? assets : [],
	      diagnostics: diagnostics
	    };
  } catch (e) {
    return null;
  }
})()`;

// packages/tx/taobao/shop/page-version.ts
var PRODUCT_LINK_SELECTOR = [
  'a[href*="item.taobao.com/item.htm"]',
  'a[href*="detail.tmall.com/item.htm"]',
  'a[href*="detail.tmall.hk/item.htm"]',
  'a[href*="item.htm?id="]'
].join(",");
var TAOBAO_SHOP_PAGE_VERSION_JS = `(() => {
  const productLinkSelector = ${JSON.stringify(PRODUCT_LINK_SELECTOR)}
  const textOf = (node) => String(node?.innerText || node?.textContent || '').replace(/\\s+/g, ' ').trim()
  const rendered = (node) => {
    if (!node) return false
    const style = getComputedStyle(node)
    const rect = node.getBoundingClientRect()
    return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0
  }
  const hasReactOwner = (node) => {
    let current = node
    for (let depth = 0; current && depth < 7; depth += 1, current = current.parentElement) {
      if (Object.keys(current).some((key) => (
        key.startsWith('__reactFiber$')
        || key.startsWith('__reactContainer$')
        || key.startsWith('__reactProps$')
      ))) return true
    }
    return false
  }
  const reactItemIdIn = (value) => {
    const queue = [value]
    const seen = new Set()
    for (let visits = 0; queue.length > 0 && visits < 120; visits += 1) {
      const current = queue.shift()
      if (!current || typeof current !== 'object' || seen.has(current)) continue
      seen.add(current)
      const item = current.itemCardData && typeof current.itemCardData === 'object'
        ? current.itemCardData
        : current
      const itemId = String(item.itemId || item.item_id || item.nid || item.auctionId || '')
      if (/^\\d{5,}$/.test(itemId)) return itemId
      for (const child of [
        current.itemCardData,
        current.props,
        current.data,
        current.item,
        current.auction,
        current.children,
        current.items,
      ]) {
        if (Array.isArray(child)) queue.push(...child.slice(0, 120))
        else if (child && typeof child === 'object') queue.push(child)
      }
    }
    return ''
  }
  const reactItemIdFromNode = (node) => {
    for (const key of Object.keys(node || {})) {
      if (!key.startsWith('__reactFiber$') && !key.startsWith('__reactContainer$') && !key.startsWith('__reactProps$')) continue
      let runtime = node[key]
      if (runtime?.current) runtime = runtime.current
      for (let depth = 0; runtime && depth < 3; depth += 1, runtime = runtime.return) {
        const itemId = reactItemIdIn(runtime)
          || reactItemIdIn(runtime.memoizedProps)
          || reactItemIdIn(runtime.pendingProps)
        if (itemId) return itemId
      }
    }
    return ''
  }
  const uniqueProductCount = (root) => {
    const ids = new Set()
    for (const link of Array.from(root?.querySelectorAll?.(productLinkSelector) || [])) {
      const href = link.getAttribute?.('href') || ''
      const id = href.match(/[?&]id=(\\d+)/)?.[1] || href
      if (id) ids.add(id)
    }
    return ids.size
  }

  const path = location.pathname.toLowerCase().replace(/\\/{2,}/g, '/')
  const legacyListPath = /\\/category(?:-\\d+)?\\.htm$/.test(path) || /\\/search\\.htm$/.test(path)
  const selectLegacyListRoot = ${TAOBAO_SHOP_SELECT_LEGACY_LIST_ROOT_JS}
  const legacyListRoot = legacyListPath
    ? selectLegacyListRoot(document, ${JSON.stringify(TAOBAO_SHOP_LEGACY_LIST_ROOT_SELECTORS)}, productLinkSelector)
    : null
  if (legacyListRoot) {
    return { version: 'legacy', pageLayout: 'legacy-pagination', signal: 'legacy-main-list' }
  }

  const modernRootSelectors = [
    '[class*="shopProductShelf"]',
    '[class*="ShopProductShelf"]',
    '[class*="productShelf"]',
    '[class*="ProductShelf"]',
    '[class*="shop-product-list"]',
    '[class*="ShopProductList"]',
    '[class*="cardContainer"]',
    '[class*="CardContainer"]',
    '[data-testid*="product-list"]',
    '[data-testid*="shop-product"]'
  ].join(',')
  const explicitModernRoot = Array.from(document.querySelectorAll(modernRootSelectors))
    .find((node) => rendered(node) && (uniqueProductCount(node) > 0 || hasReactOwner(node)))
  if (explicitModernRoot) {
    return { version: 'modern', pageLayout: 'modern-scroll', signal: 'modern-product-shelf' }
  }

  // \u5DF2\u767B\u8BB0\u7684\u8001\u65FA\u94FA\u4E3B\u5217\u8868\u4ECD\u7136\u62E5\u6709\u6700\u9AD8\u4F18\u5148\u7EA7\uFF1B\u4F46\u6CDB\u5316\u7684 J_TItems \u5916\u58F3\u53EF\u80FD\u53EA\u662F
  // \u65B0\u7248\u9875\u9762\u91CC\u7684\u65E7\u88C5\u4FEE\u6216\u63A8\u8350\u6A21\u5757\uFF0C\u4E0D\u80FD\u538B\u8FC7\u5DF2\u7ECF\u660E\u786E\u8BC6\u522B\u5230\u7684\u65B0\u7248\u5546\u54C1\u8D27\u67B6\u3002
  const legacyShell = Array.from(document.querySelectorAll(
    '#J_ShopSearchResult,#shop-search-list,.shop-hesper-bd,#J_TItems,.J_TItems'
  )).find((node) => rendered(node) && !hasReactOwner(node))
  if (legacyShell) {
    return { version: 'legacy', pageLayout: 'unknown', signal: 'legacy-shop-shell' }
  }

  const reactProductNode = Array.from(document.querySelectorAll(
    '[class*="cardContainer"],[class*="CardContainer"],[data-testid*="product-card"],[data-testid*="item-card"],main *,[role="main"] *,' + productLinkSelector
  )).slice(0, 120).find((node) => rendered(node) && reactItemIdFromNode(node))
  if (reactProductNode) {
    return { version: 'modern', pageLayout: 'modern-scroll', signal: 'modern-react-item-card' }
  }

  const modernShell = Array.from(document.querySelectorAll(
    '#ice-container,#root,[class*="ShopPage"],[class*="shop-page"],main'
  )).find((node) => rendered(node) && (
    hasReactOwner(node)
    || node.matches?.('#ice-container,#root,[class*="ShopPage"],[class*="shop-page"]')
  ))
  if (modernShell && uniqueProductCount(modernShell) > 0) {
    return { version: 'modern', pageLayout: 'modern-scroll', signal: 'modern-react-shell' }
  }

  const productLinks = Array.from(document.querySelectorAll(productLinkSelector)).filter(rendered)
  const modernOwnedLinks = productLinks.filter(hasReactOwner)
  if (modernOwnedLinks.length >= 1) {
    return { version: 'modern', pageLayout: 'modern-scroll', signal: 'modern-react-products' }
  }

  // \u65B0\u7248\u5E97\u94FA\u7684\u7C7B\u540D\u4F1A\u968F\u53D1\u5E03\u53D8\u5316\uFF0C\u4F46\u5546\u54C1\u94FE\u63A5\u4ECD\u662F\u7A33\u5B9A\u4E8B\u5B9E\u3002\u8001\u65FA\u94FA\u5DF2\u5728\u524D\u9762
  // \u7528\u4E3B\u5217\u8868\u548C\u9875\u9762\u5916\u58F3\u6392\u9664\uFF1B\u5269\u4F59\u5E97\u94FA\u9875\u9762\u5373\u4F7F\u5F53\u524D\u7B5B\u9009\u7ED3\u679C\u53EA\u6709\u4E00\u4E2A\u5546\u54C1\uFF0C
  // \u4E5F\u5FC5\u987B\u7EE7\u7EED\u8D70\u65B0\u7248\u94FE\u8DEF\uFF0C\u4E0D\u80FD\u56E0\u4E3A\u6570\u91CF\u9608\u503C\u628A\u4E0B\u8F7D\u5165\u53E3\u9690\u85CF\u6389\u3002
  if (productLinks.length >= 1) {
    return { version: 'modern', pageLayout: 'modern-scroll', signal: 'modern-visible-products' }
  }

  const listCandidates = Array.from(document.querySelectorAll(
    'main,section,[role="main"],[class*="item-list"],[class*="ItemList"],[class*="product-list"],[class*="ProductList"]'
  )).filter(rendered)
  const visibleProductGrid = listCandidates.find((node) => uniqueProductCount(node) >= 1)
  if (visibleProductGrid) {
    return { version: 'modern', pageLayout: 'modern-scroll', signal: 'modern-visible-product-grid' }
  }

  const bodyText = textOf(document.body).slice(0, 120000)
  const modernEmptyState = Boolean(modernShell) && /\u6682\u65E0\u5546\u54C1|\u6682\u65E0\u5B9D\u8D1D|\u6CA1\u6709\u627E\u5230|\u6682\u65E0\u76F8\u5173/.test(bodyText)
  if (modernEmptyState) {
    return { version: 'modern', pageLayout: 'modern-scroll', signal: 'modern-empty-state' }
  }

  return { version: 'unknown', pageLayout: 'unknown', signal: 'no-stable-template-signal' }
})()`;
function narrowTaobaoShopPageVersion(value) {
  if (!value || typeof value !== "object") {
    return { version: "unknown", pageLayout: "unknown", signal: "invalid-version-result" };
  }
  const raw = value;
  if (raw.version === "modern") {
    return {
      version: "modern",
      pageLayout: "modern-scroll",
      signal: typeof raw.signal === "string" ? raw.signal : "modern"
    };
  }
  if (raw.version === "legacy") {
    return {
      version: "legacy",
      pageLayout: raw.pageLayout === "legacy-pagination" ? "legacy-pagination" : "unknown",
      signal: typeof raw.signal === "string" ? raw.signal : "legacy"
    };
  }
  return {
    version: "unknown",
    pageLayout: "unknown",
    signal: typeof raw.signal === "string" ? raw.signal : "unknown"
  };
}

// packages/tx/taobao/shop/probe.ts
var TAOBAO_SHOP_STATE_FINGERPRINT_JS3 = `(() => {
  const detected = ${TAOBAO_SHOP_PAGE_VERSION_JS}
  if (detected?.version === 'modern') return ${TAOBAO_SHOP_STATE_FINGERPRINT_JS}
  if (detected?.version === 'legacy') return ${TAOBAO_SHOP_STATE_FINGERPRINT_JS2}
  return ''
})()`;
var TAOBAO_SHOP_EXTRACT_JS3 = `(() => {
  const detected = ${TAOBAO_SHOP_PAGE_VERSION_JS}
  if (detected?.version === 'modern') {
    const data = ${TAOBAO_SHOP_EXTRACT_JS}
    return data && typeof data === 'object'
      ? { ...data, pageLayout: 'modern-scroll' }
      : data
  }
  if (detected?.version === 'legacy') {
    const data = ${TAOBAO_SHOP_EXTRACT_JS2}
    return data && typeof data === 'object'
      ? {
        ...data,
        pageLayout: detected.pageLayout === 'legacy-pagination'
          ? 'legacy-pagination'
          : (data.pageLayout || 'unknown')
      }
      : data
  }
  return null
})()`;

// packages/tx/taobao/shop/normalize.ts
function asRecord9(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function arrayOfRecords(value) {
  return Array.isArray(value) ? value.map(asRecord9).filter((item) => Boolean(item)) : [];
}
function text7(value, max = 2048) {
  if (value == null) return "";
  return String(value).replace(/\s+/g, " ").trim().slice(0, max);
}
function firstText2(...values) {
  for (const value of values) {
    const out = text7(value);
    if (out) return out;
  }
  return "";
}
function numberOrText(value) {
  const raw = text7(value);
  if (!raw) return null;
  if (!/\d/.test(raw)) return null;
  if (raw.length > 80) return null;
  const normalized = raw.replace(/,/g, "");
  const multiplier = normalized.includes("\u4E07") ? 1e4 : 1;
  const n = Number(normalized.replace(/万|人|粉丝|关注|商品|件|已售|付款|销量|收货/g, ""));
  return Number.isFinite(n) ? Math.round(n * multiplier) : raw;
}
function numberOrNull4(value) {
  if (value == null || value === "") return null;
  const normalized = String(value).replace(/[^0-9.]/g, "");
  if (!normalized) return null;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}
function exactPriceOrNull(value) {
  if (typeof value === "number") return Number.isFinite(value) && value >= 0 ? value : null;
  const raw = text7(value).replace(/,/g, "");
  if (!/^(?:[¥￥]\s*)?\d{1,8}(?:\.\d{1,2})?$/.test(raw)) return null;
  const price = Number(raw.replace(/[¥￥\s]/g, ""));
  return Number.isFinite(price) ? price : null;
}
function normalizeTaobaoShopCategoryName(value) {
  const name = text7(value, 256);
  const key = name.replace(/\s+/g, "");
  return /^(?:全部(?:宝贝|商品|产品)|所有(?:宝贝|商品|产品)|本店所有商品|查看所有宝贝)$/.test(key) ? "" : name;
}
function normalizeUrl4(value, baseUrl) {
  const raw = text7(value);
  if (!raw) return "";
  if (raw.startsWith("//")) return `https:${raw}`;
  if (raw.startsWith("http://")) return `https://${raw.slice(7)}`;
  if (/^https:\/\//i.test(raw)) return raw;
  if (baseUrl) {
    try {
      return new URL(raw, baseUrl).toString();
    } catch {
      return "";
    }
  }
  return "";
}
function normalizePlatform(value, url) {
  const raw = text7(value).toLowerCase();
  if (raw.includes("tmallhk") || raw.includes("tmall.hk") || raw.includes("\u5929\u732B\u56FD\u9645")) return "tmallhk";
  if (raw.includes("tmall") || raw.includes("\u5929\u732B")) return "tmall";
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.endsWith("tmall.hk")) return "tmallhk";
    if (host.endsWith("tmall.com")) return "tmall";
  } catch {
  }
  return "taobao";
}
function normalizeProduct(input, baseUrl, index, preservePlainPrice) {
  const itemId = firstText2(
    input.itemId,
    input.item_id,
    input.nid,
    input.auctionId,
    input.id,
    text7(input.detailUrl).match(/[?&]id=(\d+)/)?.[1],
    text7(input.url).match(/[?&]id=(\d+)/)?.[1]
  );
  if (!itemId) return null;
  const title = firstText2(input.title, input.raw_title, input.itemTitle, input.name, input.shortTitle);
  const detailUrl = normalizeUrl4(firstText2(input.detailUrl, input.itemUrl, input.item_url, input.auctionURL, input.url), baseUrl) || `https://item.taobao.com/item.htm?id=${itemId}`;
  const mainImage = normalizeUrl4(firstText2(input.mainImage, input.picUrl, input.pic_url, input.pic_path, input.img, input.image, asRecord9(input.itemPic)?.src), baseUrl);
  const sales = preservePlainPrice ? firstText2(input.sales, input.sold, input.realSales, input.view_sales, input.saleCount, input.saleNum) : firstText2(input.sales, input.sold, input.realSales, input.view_sales, input.saleCount, input.saleNum, input.vagueSold365);
  return {
    itemId,
    title: title || `\u5546\u54C1 ${itemId}`,
    detailUrl,
    mainImage: mainImage || void 0,
    price: preservePlainPrice ? exactPriceOrNull(input.price) : null,
    sales: numberOrText(sales),
    categoryId: firstText2(input.categoryId, input.catId, input.shopCatId) || void 0,
    categoryName: firstText2(input.categoryName, input.catName, input.shopCatName) || void 0,
    promotion: firstText2(input.promotion, input.promotionText, input.activity, input.tag) || void 0,
    rankIndex: index + 1,
    sourcePage: numberOrNull4(input.sourcePage) ?? void 0
  };
}
function normalizeCategory(input, baseUrl, index) {
  const name = firstText2(input.name, input.title, input.text, input.categoryName, input.catName);
  if (!name) return null;
  return {
    categoryId: firstText2(input.categoryId, input.catId, input.id, text7(input.url).match(/[?&](?:catId|categoryId|cat_id)=(\d+)/)?.[1]) || void 0,
    name,
    url: normalizeUrl4(firstText2(input.url, input.href), baseUrl) || void 0,
    count: numberOrNull4(input.count),
    level: typeof input.level === "number" && Number.isFinite(input.level) ? input.level : index
  };
}
function normalizeScore(input) {
  const title = firstText2(input.title, input.name, input.label);
  const score = firstText2(input.score, input.value, input.rate);
  if (!title || !score) return null;
  return {
    title,
    score,
    level: firstText2(input.level, input.rank) || void 0
  };
}
function dedupeBy(items, keyOf) {
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const item of items) {
    const key = keyOf(item);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}
function mergeProducts(items) {
  const out = [];
  const byId = /* @__PURE__ */ new Map();
  for (const item of items) {
    const existing = byId.get(item.itemId);
    if (!existing) {
      byId.set(item.itemId, item);
      out.push(item);
      continue;
    }
    if ((!existing.title || /^商品 \d+$/.test(existing.title)) && item.title) existing.title = item.title;
    existing.detailUrl ||= item.detailUrl;
    existing.mainImage ||= item.mainImage;
    existing.price ??= item.price;
    if (existing.sales == null || existing.sales === "") existing.sales = item.sales;
    existing.categoryId ||= item.categoryId;
    existing.categoryName ||= item.categoryName;
    existing.promotion ||= item.promotion;
  }
  return out;
}
function narrowTaobaoShop(input) {
  const raw = asRecord9(input);
  if (!raw) return null;
  const shopUrl = normalizeUrl4(firstText2(raw.shopUrl, raw.url), void 0);
  const baseUrl = shopUrl || "https://www.taobao.com/";
  const shopName = firstText2(raw.shopName, raw.name, raw.title);
  const shopId = firstText2(raw.shopId, raw.shop_id);
  const sellerId = firstText2(raw.sellerId, raw.seller_id, raw.userId, raw.user_id);
  if (!shopName || !shopId && !sellerId) return null;
  const visibleItems = mergeProducts(
    arrayOfRecords(raw.visibleItems).map((item, index) => normalizeProduct(item, baseUrl, index, raw.priceSource === "legacy-dom")).filter((item) => Boolean(item))
  );
  const categories = dedupeBy(
    arrayOfRecords(raw.categories).map((item, index) => normalizeCategory(item, baseUrl, index)).filter((item) => Boolean(item)),
    (item) => item.categoryId || item.name
  ).slice(0, 120);
  const homepageAssets = dedupeBy(
    (Array.isArray(raw.homepageAssets) ? raw.homepageAssets : []).map((item) => normalizeUrl4(item, baseUrl)).filter(Boolean).map((url) => ({ url })),
    (item) => item.url
  ).map((item) => item.url).slice(0, 120);
  const scores = arrayOfRecords(raw.scores).map(normalizeScore).filter((item) => Boolean(item)).slice(0, 12);
  const shopTags = Array.isArray(raw.shopTags) ? Array.from(new Set(raw.shopTags.map((item) => text7(item, 64)).filter(Boolean))).slice(0, 8) : [];
  const pageType = raw.pageType === "search" || raw.pageType === "category" ? raw.pageType : "home";
  const pageLayout = raw.pageLayout === "modern-scroll" || raw.pageLayout === "legacy-pagination" ? raw.pageLayout : raw.pageLayout === "unknown" ? "unknown" : void 0;
  const currentPage = Number(raw.currentPage);
  const pageSize = Number(raw.pageSize);
  return {
    shopName,
    shopId: shopId || void 0,
    sellerId: sellerId || void 0,
    platform: normalizePlatform(raw.platform, baseUrl),
    shopUrl: baseUrl,
    avatar: normalizeUrl4(raw.avatar, baseUrl) || void 0,
    logo: normalizeUrl4(raw.logo, baseUrl) || void 0,
    bannerImages: homepageAssets.length ? homepageAssets.slice(0, 12) : void 0,
    fansCount: numberOrText(raw.fansCount),
    shopTags: shopTags.length ? shopTags : void 0,
    itemCount: numberOrText(raw.itemCount),
    totalItemCount: numberOrNull4(raw.totalItemCount),
    scores: scores.length ? scores : void 0,
    categories: categories.length ? categories : void 0,
    pageType,
    pageLayout,
    keyword: firstText2(raw.keyword) || void 0,
    categoryId: firstText2(raw.categoryId) === "0" ? void 0 : firstText2(raw.categoryId) || void 0,
    categoryName: normalizeTaobaoShopCategoryName(raw.categoryName) || void 0,
    sort: firstText2(raw.sort) || void 0,
    priceMin: numberOrNull4(raw.priceMin),
    priceMax: numberOrNull4(raw.priceMax),
    filterTag: firstText2(raw.filterTag) || void 0,
    currentPage: Number.isFinite(currentPage) && currentPage > 0 ? Math.floor(currentPage) : null,
    pageSize: Number.isFinite(pageSize) && pageSize > 0 ? Math.floor(pageSize) : null,
    visibleCount: visibleItems.length || numberOrNull4(raw.visibleCount),
    visibleItems: visibleItems.length ? visibleItems : void 0,
    homepageAssets: homepageAssets.length ? homepageAssets : void 0,
    diagnostics: Array.isArray(raw.diagnostics) ? raw.diagnostics.map((item) => text7(item)).filter(Boolean).slice(0, 20) : void 0
  };
}

// packages/tx/taobao/shop/model.ts
var TAOBAO_SHOP_MODERN_DOWNLOAD_LIMITS = [100, 200, 500];
function taobaoShopDownloadOptions(data) {
  const total = data.diagnostics?.includes("exhausted:true") ? data.visibleItems?.length || taobaoShopTotalItemCount(data) : taobaoShopTotalItemCount(data);
  return [
    ...TAOBAO_SHOP_MODERN_DOWNLOAD_LIMITS.filter((limit) => total == null || limit < total).map((limit) => ({ limit, label: `\u524D${limit}\u6761` })),
    { limit: "all", label: "\u5168\u90E8" }
  ];
}
function normalizeValue(value) {
  return value == null ? "" : String(value).trim();
}
function sameShopPageRoute(left, right) {
  if (!right) return false;
  try {
    return new URL(left.shopUrl || left.url || "").pathname.toLowerCase() === new URL(right.shopUrl || right.url || "").pathname.toLowerCase();
  } catch {
    return false;
  }
}
function normalizeTaobaoShopCategoryId(value) {
  const raw = normalizeValue(value);
  if (!raw || raw === "0" || /^null$/i.test(raw) || /^undefined$/i.test(raw)) return "";
  return raw;
}
function taobaoShopTotalItemCount(data) {
  if (typeof data.totalItemCount === "number" && Number.isFinite(data.totalItemCount) && data.totalItemCount > 0) {
    return Math.floor(data.totalItemCount);
  }
  return null;
}
function taobaoShopHost(data) {
  const explicit = normalizeValue(data.host);
  if (explicit) return explicit.toLowerCase();
  const rawUrl = normalizeValue(data.shopUrl || data.url);
  if (!rawUrl) return "";
  try {
    return new URL(rawUrl).hostname.toLowerCase();
  } catch {
    return "";
  }
}
function taobaoShopSubjectId(data) {
  const host = taobaoShopHost(data);
  return data.shopId?.trim() ? `shop:${data.shopId.trim()}` : data.sellerId?.trim() ? `seller:${data.sellerId.trim()}` : host || `url:${normalizeValue(data.shopUrl || data.url || data.shopName)}`;
}
function taobaoShopDatasetKey(data) {
  return taobaoShopScopeKey(data);
}
function taobaoShopScopeKey(data) {
  const categoryId = normalizeTaobaoShopCategoryId(data.categoryId);
  return JSON.stringify({
    shopId: normalizeValue(data.shopId),
    sellerId: normalizeValue(data.sellerId),
    pageType: data.pageType || "home",
    categoryId,
    // categoryId 才是分类条件；名称可能随请求/页面探测暂时缺失，只用于无 ID 页面的兜底识别。
    categoryName: categoryId ? "" : normalizeValue(data.categoryName),
    keyword: normalizeValue(data.keyword),
    sort: normalizeValue(data.sort || "default"),
    priceMin: data.priceMin ?? "",
    priceMax: data.priceMax ?? "",
    filterTag: normalizeValue(data.filterTag)
  });
}
function taobaoShopPage(data) {
  const page = Number(data.currentPage);
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}
function nonNegativeIntegerOrNull(value) {
  const numberValue = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(numberValue) && numberValue >= 0 ? Math.floor(numberValue) : null;
}
function incomingTotalItemCount(data) {
  if (taobaoShopPage(data) === 1 && data.diagnostics?.includes("empty:true") === true) return 0;
  const explicit = nonNegativeIntegerOrNull(data.totalItemCount);
  if (explicit != null) return explicit;
  if (taobaoShopPage(data) !== 1 || data.diagnostics?.includes("exhausted:true") !== true) return null;
  const visibleCount = data.visibleItems?.length ?? data.visibleCount;
  return typeof visibleCount === "number" && Number.isFinite(visibleCount) && visibleCount >= 0 ? Math.floor(visibleCount) : null;
}
function uniqueShopItemCount(items) {
  return new Set(items.map((item) => item.itemId).filter(Boolean)).size;
}
function sortedPageKeys(pages) {
  return Array.from(pages.keys()).sort((a, b) => a - b);
}
function mergeTaobaoShopForSidePanel(incoming, previous) {
  const scopeKey = taobaoShopScopeKey(incoming);
  const page = taobaoShopPage(incoming);
  const resetReason = !previous ? "no-cache" : previous.scopeKey !== scopeKey ? "scope-change" : "none";
  const shouldReset = !previous || previous.scopeKey !== scopeKey;
  const previousPages = previous && previous.scopeKey === scopeKey ? sortedPageKeys(previous.pages) : [];
  const previousUniqueCount = previous && previous.scopeKey === scopeKey ? uniqueShopItemCount(Array.from(previous.pages.values()).flat()) : 0;
  const pages = shouldReset ? /* @__PURE__ */ new Map() : new Map(previous.pages);
  const hasIncomingPageSnapshot = Boolean(incoming.visibleItems?.length) || incoming.visibleCount === 0;
  if (hasIncomingPageSnapshot) {
    pages.set(page, (incoming.visibleItems ?? []).map((item) => ({
      ...item,
      sourcePage: item.sourcePage ?? page
    })));
  }
  const mergedItems = [];
  const seen = /* @__PURE__ */ new Set();
  const collectedPages = sortedPageKeys(pages);
  for (const [, items] of Array.from(pages.entries()).sort(([a], [b]) => a - b)) {
    for (const item of items) {
      if (seen.has(item.itemId)) continue;
      seen.add(item.itemId);
      mergedItems.push(item);
    }
  }
  const shopProfileData = previous?.lastData && taobaoShopSubjectId(previous.lastData) === taobaoShopSubjectId(incoming) ? previous.lastData : void 0;
  const lastData = shouldReset ? null : shopProfileData;
  const totalItemCount = incomingTotalItemCount(incoming) ?? nonNegativeIntegerOrNull(lastData?.totalItemCount);
  const previousPageLayout = sameShopPageRoute(incoming, shopProfileData) ? shopProfileData?.pageLayout : void 0;
  const data = {
    ...incoming,
    avatar: incoming.avatar,
    logo: incoming.logo,
    fansCount: incoming.fansCount ?? shopProfileData?.fansCount,
    shopTags: incoming.shopTags?.length ? incoming.shopTags : shopProfileData?.shopTags,
    itemCount: totalItemCount ?? incoming.itemCount ?? lastData?.itemCount,
    totalItemCount,
    pageLayout: incoming.pageLayout ?? previousPageLayout,
    diagnostics: incoming.diagnostics ?? lastData?.diagnostics,
    scores: incoming.scores ?? shopProfileData?.scores,
    categories: incoming.categories ?? shopProfileData?.categories,
    homepageAssets: incoming.homepageAssets ?? shopProfileData?.homepageAssets,
    collectedPages: collectedPages.length ? collectedPages : incoming.collectedPages,
    visibleItems: mergedItems.length ? mergedItems : incoming.visibleItems,
    visibleCount: mergedItems.length > 0 ? mergedItems.length : incoming.visibleCount ?? null
  };
  return {
    data,
    accumulator: { scopeKey, pages, lastData: data },
    debug: {
      scopeKey,
      previousScopeKey: previous?.scopeKey ?? "",
      incomingPage: page,
      previousPages,
      nextPages: sortedPageKeys(pages),
      incomingCount: incoming.visibleItems?.length ?? 0,
      previousUniqueCount,
      nextUniqueCount: uniqueShopItemCount(mergedItems),
      totalItemCount,
      resetReason
    }
  };
}
function taobaoShopProductCount(data) {
  if (typeof data.visibleCount === "number" && Number.isFinite(data.visibleCount) && data.visibleCount > 0) return data.visibleCount;
  return data.visibleItems?.length ?? 0;
}
function taobaoShopCountText(value) {
  const raw = normalizeValue(value).replace(/(?:粉丝|关注)$/g, "").trim();
  if (!raw) return "";
  if (/万$/.test(raw)) return raw;
  const numberValue = Number(raw.replace(/,/g, ""));
  if (!Number.isFinite(numberValue) || numberValue < 1e4) return raw;
  const tenThousands = Math.round(numberValue / 1e3) / 10;
  return `${tenThousands}\u4E07`;
}
function buildTaobaoShopGreeting(data) {
  const lines = [`\u6B63\u5728\u67E5\u770B\u5E97\u94FA\u300C**${data.shopName || "\u672A\u53D6\u5230\u5E97\u94FA\u540D"}**\u300D\u3002`];
  const keyword = data.pageLayout === "modern-scroll" ? data.keyword?.trim() : "";
  if (keyword) lines.push(`\u5F53\u524D\u641C\u7D22\uFF1A**${keyword}**`);
  const total = data.totalItemCount;
  const pending = data.diagnostics?.some((value) => [
    "list-loading:true",
    "main-list-missing:true",
    "source-mismatch:true",
    "scope-loading:true"
  ].includes(value));
  if (data.pageLayout === "modern-scroll" && !pending && typeof total === "number" && Number.isSafeInteger(total) && total >= 0) {
    lines.push(keyword ? `\u641C\u7D22\u5B9D\u8D1D\u6761\u6570\uFF1A**${total}**` : `\u5546\u54C1\u94FE\u63A5\u603B\u6570\uFF1A**${total}**`);
  }
  const fansCount = taobaoShopCountText(data.fansCount);
  if (fansCount) lines.push(`\u7C89\u4E1D\u6570\uFF1A**${fansCount}**`);
  if (data.shopTags?.length) lines.push(`\u5E97\u94FA\u6807\u7B7E\uFF1A${data.shopTags.slice(0, 6).join("\u3001")}`);
  const scores = taobaoShopScoresText(data);
  if (scores) lines.push(`\u5E97\u94FA\u8BC4\u5206\uFF1A${scores}`);
  const searchScope = data.pageType === "search" ? data.keyword ? `\u5E97\u5185\u641C\u7D22\u300C${data.keyword}\u300D` : "\u5E97\u5185\u641C\u7D22" : "";
  const currentScope = [data.categoryName, searchScope].filter(Boolean).join(" \xB7 ") || "\u5168\u90E8\u5B9D\u8D1D";
  lines.push(`\u5F53\u524D\u67E5\u770B\uFF1A**${currentScope}**`);
  if (data.diagnostics?.includes("empty:true")) lines.push("\u5F53\u524D\u7ED3\u679C\uFF1A**\u6682\u65E0\u5546\u54C1**");
  lines.push(`\u6392\u5E8F\u65B9\u5F0F\uFF1A**${taobaoShopSortLabel(data.sort)}**`);
  const filters = taobaoShopFilterLabels(data);
  if (filters.length) lines.push(`\u7B5B\u9009\u6761\u4EF6\uFF1A**${filters.join("\u3001")}**`);
  return lines.join("\n");
}
function taobaoShopScoresText(data) {
  return (data.scores ?? []).map((item) => {
    const level = normalizeValue(item.level);
    const readableLevel = level && !/^[-+]?\d+(?:\.\d+)?$/.test(level) ? level : "";
    return `${item.title} ${item.score}${readableLevel ? ` ${readableLevel}` : ""}`;
  }).join("\u3001");
}
function taobaoShopSortLabel(value) {
  const raw = normalizeValue(value).toLowerCase();
  if (!raw || /default|normal|综合/.test(raw)) return "\u7EFC\u5408\u6392\u5E8F";
  if (/popularity|coefp|人气/.test(raw)) return "\u4EBA\u6C14\u6392\u5E8F";
  if (/sales|sale|sold|销量/.test(raw)) return "\u9500\u91CF\u6392\u5E8F";
  if (/new|新品/.test(raw)) return "\u65B0\u54C1\u4F18\u5148";
  if (/collect|收藏/.test(raw)) return "\u6536\u85CF\u6392\u5E8F";
  if (/reputation|口碑/.test(raw)) return "\u53E3\u7891\u6392\u5E8F";
  if (/price|价格/.test(raw)) {
    if (/asc|rise|up|低到高/.test(raw)) return "\u4EF7\u683C\u4ECE\u4F4E\u5230\u9AD8";
    if (/desc|drop|down|高到低/.test(raw)) return "\u4EF7\u683C\u4ECE\u9AD8\u5230\u4F4E";
    return "\u4EF7\u683C\u6392\u5E8F";
  }
  return "\u5DF2\u5E94\u7528\u6392\u5E8F";
}
function taobaoShopFilterLabels(data) {
  const labels = [];
  const min = typeof data.priceMin === "number" && Number.isFinite(data.priceMin) ? data.priceMin : null;
  const max = typeof data.priceMax === "number" && Number.isFinite(data.priceMax) ? data.priceMax : null;
  if (min != null && max != null) labels.push(`\u4EF7\u683C \xA5${min}\u2013\xA5${max}`);
  else if (min != null) labels.push(`\u4EF7\u683C \xA5${min} \u8D77`);
  else if (max != null) labels.push(`\u4EF7\u683C \xA5${max} \u4EE5\u4E0B`);
  const filterNames = {
    filter: "\u7B5B\u9009",
    filtertag: "\u7B5B\u9009",
    props: "\u5C5E\u6027",
    prop: "\u5C5E\u6027",
    brand: "\u54C1\u724C",
    loc: "\u53D1\u8D27\u5730",
    location: "\u53D1\u8D27\u5730",
    service: "\u670D\u52A1",
    ship: "\u914D\u9001",
    discount: "\u4F18\u60E0",
    istmall: "\u5929\u732B\u5546\u54C1"
  };
  const internalFilterValues = {
    "commonactivity@chaojilijian001": "\u8D85\u7EA7\u7ACB\u51CF"
  };
  const readableFilterValue = (raw) => {
    const value = raw.trim();
    const known = internalFilterValues[value.toLowerCase()];
    if (known) return known;
    return /^[a-z][\w.-]*@[a-z0-9][\w.-]*$/i.test(value) ? "" : value;
  };
  for (const rawTag of normalizeValue(data.filterTag).split(/\s*\|\s*|、/)) {
    const tag = rawTag.trim();
    if (!tag) continue;
    const parameter = tag.match(/^([^=]+)=(.+)$/);
    if (!parameter) {
      const displayValue2 = readableFilterValue(tag);
      if (displayValue2) labels.push(displayValue2);
      continue;
    }
    const key = parameter[1].trim().toLowerCase();
    const value = readableFilterValue(parameter[2]);
    const label = filterNames[key];
    const displayValue = /^(?:y|yes|true|1)$/i.test(value) ? "\u662F" : value;
    if (label && displayValue) labels.push(`${label}\uFF1A${displayValue}`);
  }
  return Array.from(new Set(labels)).slice(0, 8);
}

// packages/tx/taobao/shop/collectors/collection-policy.ts
function finiteNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}
function modernScrollAdvanced(before, after) {
  if (!after || after.mode !== "scroll") return false;
  if (before.selector !== after.selector) return true;
  const beforeTop = finiteNumber(before.scrollTop);
  const afterTop = finiteNumber(after.scrollTop);
  if (beforeTop != null && afterTop != null && afterTop > beforeTop) return true;
  const beforeHeight = finiteNumber(before.scrollHeight);
  const afterHeight = finiteNumber(after.scrollHeight);
  if (beforeHeight != null && afterHeight != null && afterHeight !== beforeHeight) return true;
  return after.atBottom === true && before.atBottom !== true;
}
function modernScrollHasExplicitEnd(position) {
  return position?.endMarkerVisible === true;
}
function modernScrollCurrentResultIsComplete(position) {
  return modernScrollHasExplicitEnd(position);
}
function modernCollectionProgress(collectedCount, autoLoadLimit) {
  const ratio2 = Math.min(1, Math.max(0, collectedCount) / Math.max(1, autoLoadLimit));
  return 8 + Math.round(ratio2 * 84);
}
function decideModernScrollStep(input) {
  const scrollAdvanced = modernScrollAdvanced(input.before, input.after);
  const contentAdvanced = input.addedCount > 0 || input.snapshotChanged;
  if (input.after?.mode === "error") {
    return {
      kind: "error",
      message: "\u65B0\u7248\u5E97\u94FA\u6EDA\u52A8\u72B6\u6001\u8BFB\u53D6\u5931\u8D25\uFF0C\u65E0\u6CD5\u786E\u8BA4\u5B8C\u6574\u7ED3\u679C",
      scrollAdvanced
    };
  }
  if (modernScrollHasExplicitEnd(input.after)) {
    return {
      kind: "complete",
      reason: "\u9875\u9762\u660E\u786E\u63D0\u793A\u6CA1\u6709\u66F4\u591A\u5546\u54C1",
      scrollAdvanced
    };
  }
  if (contentAdvanced || scrollAdvanced) return { kind: "continue", scrollAdvanced };
  if (input.consecutiveStalls >= 2) {
    return {
      kind: "error",
      message: "\u9875\u9762\u6682\u65F6\u65E0\u6CD5\u7EE7\u7EED\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5",
      scrollAdvanced
    };
  }
  return { kind: "continue", scrollAdvanced };
}
function collectionCountNotice(expectedTotal, collectedCount) {
  if (expectedTotal == null || expectedTotal === collectedCount) return "";
  return `\u9875\u9762\u663E\u793A\u7EA6 ${expectedTotal} \u4E2A\u5546\u54C1\uFF0C\u5B9E\u9645\u8BFB\u53D6\u5E76\u5BFC\u51FA ${collectedCount} \u4E2A`;
}

// packages/tx/taobao/shop/price-renderer.ts
var import_plugins31 = require("@dabi/plugins");

// packages/tx/taobao/shop/legacy/price-renderer.ts
function buildTaobaoShopLegacyPriceRenderJs(itemIds) {
  const payload = JSON.stringify(itemIds);
  return `(async () => {
    const requestedIds = new Set(${payload})
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
    const itemLinkSelector = 'a[href*="item.taobao.com/item.htm"],a[href*="detail.tmall.com/item.htm"],a[href*="detail.tmall.hk/item.htm"],a[href*="item.htm?id="]'
    const itemIdFromUrl = (value) => {
      try { return new URL(value, location.href).searchParams.get('id') || '' } catch { return '' }
    }
    const visible = (node) => {
      if (!node || typeof getComputedStyle !== 'function') return false
      try {
        const style = getComputedStyle(node)
        const rect = node.getBoundingClientRect()
        return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity || 1) > 0 && rect.width > 0 && rect.height > 0
      } catch {
        return false
      }
    }
    const contentFor = (node) => String(node && node.textContent || '').replace(/[\xA5\uFFE5\\s]/g, '')
    const fontFor = (style) => {
      const fontSize = Number.parseFloat(style.fontSize || '')
      if (!Number.isFinite(fontSize)) return null
      return {
        fontSize,
        font: (style.fontStyle || 'normal') + ' ' + (style.fontWeight || '400') + ' ' + fontSize + 'px ' + (style.fontFamily || 'sans-serif'),
      }
    }
    const runsFor = (source) => {
      const runs = []
      const append = (content, element, rect) => {
        if (element.closest?.('del,s,[class*="origin"],[class*="original"],[class*="market"],[class*="old-price"]')) return
        content = String(content || '').split(/\u5DF2\u552E|\u9500\u91CF|\u6210\u4EA4|\u4ED8\u6B3E|\u6536\u8D27/)[0].replace(/[\xA5\uFFE5\\s]/g, '')
        if (!content || content.length > 32 || !element) return
        let style
        try { style = getComputedStyle(element) } catch { return }
        const font = fontFor(style)
        if (!font) return
        const rawBox = rect || element.getBoundingClientRect()
        const box = rawBox && {
          left: Number(rawBox.left) || 0,
          top: Number(rawBox.top) || 0,
          width: Number(rawBox.width) || 0,
          height: Number(rawBox.height) || 0,
          right: Number(rawBox.right) || (Number(rawBox.left) || 0) + (Number(rawBox.width) || 0),
          bottom: Number(rawBox.bottom) || (Number(rawBox.top) || 0) + (Number(rawBox.height) || 0),
        }
        if (!box || !(box.width > 0) || !(box.height > 0)) return
        runs.push({ content, rect: box, font: font.font, fontSize: font.fontSize })
      }
      const walk = (node) => {
        for (const child of Array.from(node && node.childNodes ? node.childNodes : [])) {
          if (child && child.nodeType === 3) {
            let rect = null
            try {
              if (document.createRange) {
                const range = document.createRange()
                range.selectNodeContents(child)
                rect = range.getBoundingClientRect()
                range.detach?.()
              }
            } catch {}
            append(child.nodeValue, node.nodeType === 1 ? node : source, rect)
          } else if (child && (child.nodeType === 1 || child.nodeType === 11)) {
            walk(child)
          }
        }
      }
      walk(source.shadowRoot || source)
      if (!runs.length) append(contentFor(source), source, null)
      return runs
    }
    const priceSelector = [
      '[data-price]',
      '[itemprop="price"]',
      '.c-price',
      '.item-price',
      '.sale-price',
      '.J_TPrice',
      '[class~="price"]',
      '[class*="price"]',
      '[class*="Price"]'
    ].join(',')
    const selectListRoot = ${TAOBAO_SHOP_SELECT_LEGACY_LIST_ROOT_JS}
    const inRecommendationRegion = ${TAOBAO_SHOP_IS_LEGACY_RECOMMENDATION_JS}
    const listRoot = selectListRoot(document, ${JSON.stringify(TAOBAO_SHOP_LEGACY_LIST_ROOT_SELECTORS)}, itemLinkSelector)
    if (!listRoot) return []
    const listBoundary = listRoot.closest('#J_ShopSearchResult,#shop-search-list,.shop-hesper-bd') || listRoot
    const cardFor = (link) => {
      let node = link
      let structural = null
      for (let depth = 0; node && depth < 10; depth += 1, node = node.parentElement) {
        if (!node.querySelectorAll) continue
        if (!structural && node.matches?.('li,dl,[class~="item"],[class*="item-card"],[class*="ItemCard"]')) structural = node
        if (node.querySelector(priceSelector)) {
          const ids = new Set(Array.from(node.querySelectorAll(itemLinkSelector)).map((candidate) => (
            itemIdFromUrl(candidate.href || candidate.getAttribute('href'))
          )).filter(Boolean))
          if (ids.size <= 1) return node
        }
        if (node === listRoot) break
      }
      return structural || link
    }
    const priceHostFor = (card) => {
      const candidates = Array.from(card.querySelectorAll(priceSelector))
      for (const container of Array.from(card.querySelectorAll('span,strong,em,b,div,p')).slice(0, 120)) {
        const containerText = String(container.textContent || '').replace(/\\s+/g, '')
        if (!/[\xA5\uFFE5]/.test(containerText) || containerText.length > 48) continue
        for (const child of [container, ...Array.from(container.querySelectorAll('span,strong,em,b'))]) {
          const childText = contentFor(child)
          if (!childText || childText.length > 20 || candidates.includes(child)) continue
          candidates.push(child)
        }
      }
      const filtered = candidates.filter((candidate) => {
        if (!visible(candidate) || candidate.closest?.('del,s')) return false
        if (inRecommendationRegion(candidate, listBoundary)) return false
        const marker = [candidate.id, candidate.className, candidate.getAttribute?.('title')].map((value) => String(value || '')).join(' ')
        return !/(?:origin|original|market|old|delete|strike)/i.test(marker)
      })
      filtered.sort((left, right) => {
        const score = (candidate) => {
          const marker = [candidate.id, candidate.className].map((value) => String(value || '')).join(' ')
          const content = contentFor(candidate)
          const semantic = /(?:^|[\\s_-])(?:c-price|item-price|sale-price|price|tprice)(?:$|[\\s_-])/i.test(marker) ? 80 : 0
          const attribute = candidate.getAttribute?.('data-price') != null || candidate.getAttribute?.('itemprop') === 'price' ? 100 : 0
          const sale = /sale|promo|discount|current|now/i.test(marker) ? 20 : 0
          const glyph = /[\\ue000-\\uf8ff]/.test(content) ? 70 : 0
          const concise = content.length <= 12 ? 15 : 0
          const noisy = /\u5DF2\u552E|\u9500\u91CF|\u6210\u4EA4|\u4EF6/.test(String(candidate.textContent || '')) ? 30 : 0
          const rect = candidate.getBoundingClientRect()
          return attribute + semantic + sale + glyph + concise - noisy - Math.min(40, Math.round((rect.width * rect.height) / 500))
        }
        return score(right) - score(left)
      })
      return filtered[0] || null
    }

    const entries = []
    const seen = new Set()
    for (const link of listRoot.querySelectorAll(itemLinkSelector)) {
      if (inRecommendationRegion(link, listBoundary)) continue
      const itemId = itemIdFromUrl(link.href || link.getAttribute('href'))
      if (!requestedIds.has(itemId) || seen.has(itemId)) continue
      const host = priceHostFor(cardFor(link))
      if (!host) continue
      seen.add(itemId)
      entries.push({ itemId, host })
    }

    const prepared = entries.map((entry) => {
      const runs = runsFor(entry.host)
      return runs.length ? { ...entry, runs } : null
    }).filter(Boolean)
    if (document.fonts && document.fonts.load) {
      await Promise.race([
        Promise.allSettled(prepared.flatMap((entry) => entry.runs.map((run) => document.fonts.load(run.font, run.content)))),
        sleep(1000),
      ])
    }
    const renderedResults = prepared.map((entry) => {
      try {
        const scale = 4
        const left = Math.min(...entry.runs.map((run) => run.rect.left))
        const top = Math.min(...entry.runs.map((run) => run.rect.top))
        const right = Math.max(...entry.runs.map((run) => run.rect.right))
        const bottom = Math.max(...entry.runs.map((run) => run.rect.bottom))
        const width = Math.max(48, Math.ceil(right - left) + 12)
        const height = Math.max(34, Math.ceil(bottom - top) + 12)
        const canvas = document.createElement('canvas')
        canvas.width = width * scale
        canvas.height = height * scale
        const context = canvas.getContext('2d')
        if (!context) return { itemId: entry.itemId }
        context.scale(scale, scale)
        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, width, height)
        context.fillStyle = '#111111'
        context.textBaseline = 'middle'
        for (const run of entry.runs) {
          context.font = run.font
          context.fillText(
            run.content,
            6 + Math.max(0, run.rect.left - left),
            6 + Math.max(run.fontSize / 2, run.rect.top - top + run.rect.height / 2),
          )
        }
        const image = canvas.toDataURL('image/png')
        return /^data:image\\/png;base64,/.test(image) ? { itemId: entry.itemId, image } : { itemId: entry.itemId }
      } catch {
        return { itemId: entry.itemId }
      }
    })
    return renderedResults
  })()`;
}

// packages/tx/taobao/shop/modern/price-renderer.ts
var MODERN_PRICE_CARD_SELECTOR = '[class*="cardContainer"],[class*="CardContainer"],.shop-item-card';
function buildTaobaoShopModernPriceRenderJs(itemIds) {
  const payload = JSON.stringify(itemIds);
  return `(async () => {
    const requestedIds = new Set(${payload})
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
    const itemIdFromUrl = (value) => {
      try { return new URL(value, location.href).searchParams.get('id') || '' } catch { return '' }
    }
    const itemIdFromCard = (card) => {
      const link = card.matches?.('a.shop-item-card') ? card : card.querySelector('a[href*="item.taobao.com/item.htm"],a[href*="detail.tmall.com/item.htm"],a[href*="detail.tmall.hk/item.htm"],a[href*="item.htm?id="]')
      const linkItemId = itemIdFromUrl(link && (link.href || link.getAttribute('href')))
      if (requestedIds.has(linkItemId)) return linkItemId

      const runtimeKeys = Object.keys(card).filter((key) => key.startsWith('__reactFiber$') || key.startsWith('__reactProps$'))
      for (const key of runtimeKeys) {
        let runtime = card[key]
        if (key.startsWith('__reactProps$')) {
          const itemId = String(runtime && runtime.itemCardData && runtime.itemCardData.itemId || '')
          if (requestedIds.has(itemId)) return itemId
          continue
        }
        for (let depth = 0; runtime && depth < 3; depth += 1, runtime = runtime.return) {
          for (const value of [runtime.memoizedProps, runtime.pendingProps]) {
            const itemId = String(value && value.itemCardData && value.itemCardData.itemId || '')
            if (requestedIds.has(itemId)) return itemId
          }
        }
      }
      return ''
    }
    const sourceFor = (host) => {
      const shadowSource = host.shadowRoot && host.shadowRoot.querySelector('[style*="secfont"],span')
      if (shadowSource && String(shadowSource.textContent || '').trim()) return shadowSource
      const style = getComputedStyle(host)
      return /secfont/i.test(style.fontFamily || '') && String(host.textContent || '').trim() ? host : null
    }

    const entries = []
    const seen = new Set()
    const mainListRoot = (${TAOBAO_SHOP_MODERN_MAIN_LIST_JS})(document).root
    if (!mainListRoot) return []
    // This shelf variant renders literal integer/fraction nodes instead of secfont.
    // Link cards and container cards use the same ID binding and visible-price checks.
    const plainResults = []
    const visiblePlainPart = (node) => {
      if (!node || node.children.length || node.shadowRoot) return false
      for (let current = node; current && current !== mainListRoot; current = current.parentElement) {
        const style = getComputedStyle(current)
        if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity || 1) === 0
          || /secfont/i.test(style.fontFamily || '') || /line-through/.test(style.textDecorationLine || '')
          || current.matches('del,s')) return false
      }
      const rect = node.getBoundingClientRect()
      return rect.width > 0 && rect.height > 0
    }
    for (const host of mainListRoot.querySelectorAll('[class^="priceBlock--"] [class^="price--"]')) {
      const card = host.closest(${JSON.stringify(MODERN_PRICE_CARD_SELECTOR)})
      if (!card) continue
      const itemId = itemIdFromCard(card)
      if (!itemId || seen.has(itemId)) continue
      const integers = host.querySelectorAll('[class^="int--"]')
      const fractions = host.querySelectorAll('[class^="float--"]')
      if (integers.length !== 1 || fractions.length > 1 || !visiblePlainPart(integers[0])) continue
      if (fractions.length && !visiblePlainPart(fractions[0])) continue
      const integer = String(integers[0].textContent || '').trim()
      const fraction = fractions.length ? String(fractions[0].textContent || '').trim() : ''
      if (!/^\\d{1,8}$/.test(integer) || (fractions.length && !/^\\.\\d{1,2}$/.test(fraction))) continue
      seen.add(itemId)
      plainResults.push({ itemId, price: Number(integer + fraction) })
    }
    for (const host of mainListRoot.querySelectorAll('.text-price,[class~="text-price"]')) {
      const card = host.closest(${JSON.stringify(MODERN_PRICE_CARD_SELECTOR)})
      if (!card) continue
      const itemId = itemIdFromCard(card)
      if (!itemId || seen.has(itemId)) continue
      seen.add(itemId)
      entries.push({ itemId, host, source: null })
    }

    const deadline = Date.now() + 1500
    while (Date.now() < deadline) {
      let pending = false
      for (const entry of entries) {
        if (entry.source) continue
        entry.source = sourceFor(entry.host)
        if (!entry.source) pending = true
      }
      if (!pending) break
      await sleep(50)
    }

    const prepared = entries.map((entry) => {
      if (!entry.source) return null
      const content = String(entry.source.textContent || '').replace(/[\xA5\uFFE5\\s]/g, '')
      const style = getComputedStyle(entry.source)
      const fontSize = Number.parseFloat(style.fontSize || '')
      if (!content || !Number.isFinite(fontSize)) return null
      return {
        ...entry,
        content,
        font: (style.fontStyle || 'normal') + ' ' + (style.fontWeight || '400') + ' ' + fontSize + 'px ' + (style.fontFamily || 'secfont1'),
      }
    }).filter(Boolean)

    if (document.fonts && document.fonts.load) {
      await Promise.race([
        Promise.allSettled(prepared.map((entry) => document.fonts.load(entry.font, entry.content))),
        sleep(1000),
      ])
    }

    return [...plainResults, ...prepared.map((entry) => {
      try {
        const scale = 2
        const rect = entry.source.getBoundingClientRect()
        const width = Math.max(48, Math.ceil(rect.width) + 8)
        const height = Math.max(34, Math.ceil(rect.height) + 8)
        const canvas = document.createElement('canvas')
        canvas.width = width * scale
        canvas.height = height * scale
        const context = canvas.getContext('2d')
        if (!context) return { itemId: entry.itemId }
        context.scale(scale, scale)
        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, width, height)
        context.fillStyle = '#111111'
        context.font = entry.font
        context.textBaseline = 'middle'
        context.fillText(entry.content, 4, height / 2)
        const image = canvas.toDataURL('image/png')
        return /^data:image\\/png;base64,/.test(image) ? { itemId: entry.itemId, image } : { itemId: entry.itemId }
      } catch {
        return { itemId: entry.itemId }
      }
    })]
  })()`;
}

// packages/tx/taobao/shop/price-renderer.ts
var PRICE_RENDER_BATCH_SIZE = 10;
var PRICE_OCR_CONFIDENCE = 70;
var PRICE_OCR_WHITELIST = "0123456789.";
function buildTaobaoShopPriceRenderJs(itemIds, layout = "modern-scroll") {
  return layout === "legacy-pagination" ? buildTaobaoShopLegacyPriceRenderJs(itemIds) : buildTaobaoShopModernPriceRenderJs(itemIds);
}
function normalizeRenderResults(value) {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return [];
    const raw = entry;
    const itemId = typeof raw.itemId === "string" ? raw.itemId : "";
    if (!itemId) return [];
    const image = typeof raw.image === "string" && /^data:image\/png;base64,/.test(raw.image) ? raw.image : void 0;
    const price = typeof raw.price === "number" && Number.isFinite(raw.price) && raw.price >= 0 ? raw.price : void 0;
    return [{ itemId, image, price }];
  });
}
async function recognizePrice(image) {
  const result = await (0, import_plugins31.recognizeText)({
    data: image,
    mimeType: "image/png",
    whitelist: PRICE_OCR_WHITELIST
  });
  if (result.confidence < PRICE_OCR_CONFIDENCE) return null;
  const text12 = result.text.replace(/\s/g, "");
  if (!/^\d{1,8}(?:\.\d{1,2})?$/.test(text12)) return null;
  const price = Number(text12);
  return Number.isFinite(price) ? price : null;
}
async function recognizeTaobaoShopPrices(products, attemptedItemIds = /* @__PURE__ */ new Set(), options = {}) {
  const eligibleItemIds = options.itemIds?.length ? new Set(options.itemIds) : null;
  const pending = Array.from(products.values()).filter((item) => item.price == null && !attemptedItemIds.has(item.itemId) && (!eligibleItemIds || eligibleItemIds.has(item.itemId)));
  const stats = { requested: pending.length, rendered: 0, recognized: 0 };
  if (!pending.length) return stats;
  for (let offset = 0; offset < pending.length; offset += PRICE_RENDER_BATCH_SIZE) {
    const batch = pending.slice(offset, offset + PRICE_RENDER_BATCH_SIZE);
    try {
      const raw = await import_plugins31.browser.eval(buildTaobaoShopPriceRenderJs(
        batch.map((item) => item.itemId),
        options.layout
      ), { timeoutMs: 75e3 });
      const results = normalizeRenderResults(raw);
      stats.rendered += results.filter((result) => result.image).length;
      const byId = new Map(results.map((result) => [result.itemId, result]));
      for (const item of batch) {
        const result = byId.get(item.itemId);
        if (result?.price != null) {
          attemptedItemIds.add(item.itemId);
          item.price = result.price;
          stats.recognized += 1;
          continue;
        }
        if (!result?.image) continue;
        attemptedItemIds.add(item.itemId);
        try {
          const price = await recognizePrice(result.image);
          if (price != null) {
            item.price = price;
            stats.recognized += 1;
          }
        } catch {
          return stats;
        }
      }
    } catch {
    }
  }
  return stats;
}

// packages/tx/taobao/shop/collectors/pacing.ts
var SHOP_COLLECT_MIN_DELAY_MS = 4e3;
var SHOP_COLLECT_MAX_DELAY_MS = 6e3;
function positiveInt2(value, fallback, max) {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(n) && n > 0 ? Math.min(max, Math.floor(n)) : fallback;
}
function normalizeTaobaoShopCollectPacing(input) {
  const raw = input && typeof input === "object" ? input : {};
  const requestedMin = positiveInt2(raw.delayMinMs, SHOP_COLLECT_MIN_DELAY_MS, SHOP_COLLECT_MAX_DELAY_MS);
  const delayMinMs = Math.max(SHOP_COLLECT_MIN_DELAY_MS, Math.min(SHOP_COLLECT_MAX_DELAY_MS, requestedMin));
  const requestedMax = positiveInt2(raw.delayMaxMs, SHOP_COLLECT_MAX_DELAY_MS, SHOP_COLLECT_MAX_DELAY_MS);
  const delayMaxMs = Math.max(delayMinMs, Math.min(SHOP_COLLECT_MAX_DELAY_MS, requestedMax));
  return { delayMinMs, delayMaxMs };
}
function remainingTaobaoShopCollectDelay(targetMs, elapsedMs) {
  return Math.max(0, targetMs - elapsedMs);
}

// packages/tx/taobao/shop/collectors/snapshot-keys.ts
var TAOBAO_SHOP_PROFILE_SESSION_KEY = "execute_taobaoShopProfile";
var TAOBAO_SHOP_PRODUCTS_SESSION_KEY = "execute_taobaoShopProducts";
var TAOBAO_SHOP_ASSETS_SESSION_KEY = "execute_taobaoShopHomepageAssets";

// packages/tx/taobao/shop/collectors/snapshot-schema.ts
var TAOBAO_SHOP_MEDIA_COLUMNS = [
  { header: "\u5A92\u4F53\u94FE\u63A5", value: (row) => row.mediaUrl },
  { header: "\u5F52\u5C5E\u7C7B\u578B", value: (row) => row.ownerType },
  { header: "\u5F52\u5C5EID", value: (row) => row.ownerId },
  { header: "\u5A92\u4F53\u6807\u9898", value: (row) => row.title },
  { header: "\u6587\u4EF6\u8DEF\u5F84", value: (row) => row.filePath },
  { header: "\u72B6\u6001", value: (row) => row.status },
  { header: "\u539F\u56E0", value: (row) => row.reason }
];
function text8(value, max = 2048) {
  if (value == null) return "";
  return String(value).replace(/\s+/g, " ").trim().slice(0, max);
}
function normalizeUrl5(value) {
  const raw = text8(value);
  if (!raw) return "";
  const withHost = raw.replace(/g\.search\d*\.alicdn\.com/g, "img.alicdn.com");
  if (withHost.startsWith("//")) return `https:${withHost}`;
  if (withHost.startsWith("http://")) return `https://${withHost.slice(7)}`;
  return /^https:\/\//i.test(withHost) ? withHost : "";
}
function numberOrBlank(value) {
  if (value == null || value === "") return "";
  const n = Number(String(value).replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : "";
}
function normalizeSales3(value) {
  const raw = text8(value);
  if (!raw) return "";
  const lowerBound = raw.replace(/,/g, "").match(/(\d+(?:\.\d+)?\s*万?)\s*\+/);
  if (lowerBound) return `${lowerBound[1].replace(/\s/g, "")}+`;
  const withoutWords = raw.replace(/人付款|人收货|付款|收货|已售|成交|销量|人|\+/g, "").trim();
  if (withoutWords.includes("\u4E07")) {
    const n2 = Number(withoutWords.replace("\u4E07", ""));
    return Number.isFinite(n2) ? Math.round(n2 * 1e4) : raw;
  }
  const n = Number(withoutWords.replace(/,/g, ""));
  return Number.isFinite(n) ? n : raw;
}
function detailUrlFor(item) {
  const fromItem = normalizeUrl5(item.detailUrl);
  return fromItem || `https://item.taobao.com/item.htm?id=${item.itemId}`;
}
function buildTaobaoShopProductRows(data) {
  const rows = [];
  const seen = /* @__PURE__ */ new Set();
  const sourcePage = Number(data.currentPage);
  const categoryNames = new Map(
    (data.categories ?? []).filter((category) => category.categoryId && category.name).map((category) => [category.categoryId, category.name])
  );
  for (const item of data.visibleItems ?? []) {
    const itemId = text8(item.itemId, 64);
    if (!itemId || seen.has(itemId)) continue;
    seen.add(itemId);
    rows.push({
      shopName: text8(data.shopName, 256),
      shopId: text8(data.shopId, 64),
      sellerId: text8(data.sellerId, 64),
      pageType: text8(data.pageType, 32),
      keyword: text8(data.keyword, 128),
      categoryId: text8(item.categoryId, 64),
      categoryName: text8(
        item.categoryName || (item.categoryId ? categoryNames.get(item.categoryId) : ""),
        256
      ),
      sort: text8(data.sort, 128),
      priceMin: numberOrBlank(data.priceMin),
      priceMax: numberOrBlank(data.priceMax),
      filterTag: text8(data.filterTag, 512),
      sourcePage: typeof item.sourcePage === "number" && Number.isFinite(item.sourcePage) && item.sourcePage > 0 ? Math.floor(item.sourcePage) : Number.isFinite(sourcePage) && sourcePage > 0 ? Math.floor(sourcePage) : "",
      rankIndex: typeof item.rankIndex === "number" && Number.isFinite(item.rankIndex) ? item.rankIndex : "",
      itemId,
      title: text8(item.title, 512),
      price: typeof item.price === "number" && Number.isFinite(item.price) ? item.price : "",
      sales: normalizeSales3(item.sales),
      promotion: text8(item.promotion, 256),
      detailUrl: detailUrlFor(item),
      mainImage: normalizeUrl5(item.mainImage)
    });
  }
  return rows;
}
function buildTaobaoShopSnapshotCollectData(data, sourceUrl = "", source = "sidepanel-cache") {
  const rows = buildTaobaoShopProductRows(data);
  const collectedPages = (data.collectedPages ?? []).filter((page) => Number.isFinite(page) && page > 0).map((page) => Math.floor(page)).sort((a, b) => a - b);
  const currentPage = data.currentPage && data.currentPage > 0 ? Math.floor(data.currentPage) : 1;
  return {
    shopName: text8(data.shopName, 256),
    shopId: text8(data.shopId, 64),
    sellerId: text8(data.sellerId, 64),
    platform: data.platform === "tmall" || data.platform === "tmallhk" ? data.platform : "taobao",
    shopUrl: normalizeUrl5(data.shopUrl) || sourceUrl,
    pageType: text8(data.pageType, 32) || "home",
    keyword: text8(data.keyword, 128),
    categoryId: text8(data.categoryId, 64),
    categoryName: text8(data.categoryName, 256),
    sort: text8(data.sort, 128),
    priceMin: numberOrBlank(data.priceMin),
    priceMax: numberOrBlank(data.priceMax),
    filterTag: text8(data.filterTag, 512),
    startPage: collectedPages[0] ?? currentPage,
    endPage: collectedPages[collectedPages.length - 1] ?? currentPage,
    pageSize: data.pageSize && data.pageSize > 0 ? Math.floor(data.pageSize) : data.visibleItems?.length ?? 0,
    rows,
    categories: data.categories ?? [],
    homepageAssets: data.homepageAssets ?? [],
    diagnostics: {
      sourceUrl,
      failedPages: [],
      pageDiagnostics: [],
      pageErrors: [],
      source
    }
  };
}

// packages/tx/taobao/shop/collectors/snapshot-exporter.ts
var import_plugins32 = require("@dabi/plugins");
var TAOBAO_SHOP_IMAGE_MAX_COUNT = 2e3;
var TAOBAO_IMAGE_REFERER = "https://www.taobao.com/";
function cleanContextText2(value, max = 512) {
  if (value == null) return void 0;
  const raw = String(value).trim();
  return raw ? raw.slice(0, max) : void 0;
}
function safeWorkspaceSegment2(value, fallback) {
  const cleaned = value.trim().replace(/[\\/:*?"<>|]/g, "").replace(/[\s.]+$/g, "").replace(/^[\s.]+/g, "").slice(0, 120);
  return cleaned || fallback;
}
function text9(value, max = 512) {
  return cleanContextText2(value, max) ?? "";
}
function normalizeUrl6(value) {
  const raw = text9(value, 2048);
  if (!raw) return "";
  if (raw.startsWith("//")) return `https:${raw}`;
  if (raw.startsWith("http://")) return `https://${raw.slice(7)}`;
  return /^https:\/\//i.test(raw) ? raw : "";
}
function taobaoXlsxImageUrl(value) {
  const raw = normalizeUrl6(value);
  if (!raw) return "";
  try {
    const url = new URL(raw);
    if (/(?:^|\.)alicdn\.com$/i.test(url.hostname) && url.pathname.startsWith("/imgextra/") && !/_(?:q\d+\.jpg_|\d+x\d+[^/]*\.(?:jpe?g|png|webp)$)|\.webp$/i.test(url.pathname)) {
      return `${raw}_q95.jpg_.webp`;
    }
  } catch {
    return raw;
  }
  return raw;
}
function normalizeProduct2(input, index) {
  if (!input || typeof input !== "object") return null;
  const raw = input;
  const itemId = text9(raw.itemId, 64);
  if (!itemId) return null;
  const detailUrl = normalizeUrl6(raw.detailUrl) || `https://item.taobao.com/item.htm?id=${itemId}`;
  return {
    itemId,
    title: text9(raw.title, 512) || `\u5546\u54C1 ${itemId}`,
    detailUrl,
    mainImage: normalizeUrl6(raw.mainImage) || void 0,
    price: typeof raw.price === "number" && Number.isFinite(raw.price) ? raw.price : null,
    sales: typeof raw.sales === "number" || typeof raw.sales === "string" ? raw.sales : null,
    categoryId: text9(raw.categoryId, 64) || void 0,
    categoryName: normalizeTaobaoShopCategoryName(raw.categoryName) || void 0,
    promotion: text9(raw.promotion, 256) || void 0,
    rankIndex: typeof raw.rankIndex === "number" && Number.isFinite(raw.rankIndex) ? raw.rankIndex : index + 1,
    sourcePage: typeof raw.sourcePage === "number" && Number.isFinite(raw.sourcePage) && raw.sourcePage > 0 ? Math.floor(raw.sourcePage) : void 0
  };
}
function normalizeTaobaoShopSnapshotOptions(input, kind) {
  if (!input || typeof input !== "object") return null;
  const raw = input;
  const items = [];
  const seen = /* @__PURE__ */ new Set();
  for (const item of Array.isArray(raw.items) ? raw.items : []) {
    const normalized = normalizeProduct2(item, items.length);
    if (!normalized || seen.has(normalized.itemId)) continue;
    seen.add(normalized.itemId);
    items.push(normalized);
  }
  const homepageAssets = Array.isArray(raw.homepageAssets) ? Array.from(new Set(raw.homepageAssets.map(normalizeUrl6).filter(Boolean))).slice(0, TAOBAO_SHOP_IMAGE_MAX_COUNT) : [];
  const currentPage = Number(raw.currentPage);
  const pageSize = Number(raw.pageSize);
  const shopName = text9(raw.shopName, 256);
  const shopId = text9(raw.shopId, 64);
  const sellerId = text9(raw.sellerId, 64);
  const shopTags = Array.isArray(raw.shopTags) ? Array.from(new Set(raw.shopTags.map((item) => text9(item, 64)).filter(Boolean))).slice(0, 8) : [];
  const scores = Array.isArray(raw.scores) ? raw.scores.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const score = item;
    const title = text9(score.title, 64);
    const value = text9(score.score, 64);
    return title && value ? [{ title, score: value, level: text9(score.level, 64) || void 0 }] : [];
  }).slice(0, 12) : [];
  if (!shopName || !shopId && !sellerId) return null;
  return {
    kind,
    productExportFormat: raw.productExportFormat === "csv" ? "csv" : "xlsx",
    data: {
      shopName,
      shopId: shopId || void 0,
      sellerId: sellerId || void 0,
      platform: raw.platform === "tmall" || raw.platform === "tmallhk" ? raw.platform : "taobao",
      shopUrl: normalizeUrl6(raw.shopUrl) || "",
      fansCount: typeof raw.fansCount === "number" && Number.isFinite(raw.fansCount) ? raw.fansCount : text9(raw.fansCount, 64) || null,
      shopTags: shopTags.length ? shopTags : void 0,
      scores: scores.length ? scores : void 0,
      pageType: raw.pageType === "search" || raw.pageType === "category" ? raw.pageType : "home",
      keyword: text9(raw.keyword, 128) || void 0,
      categoryId: text9(raw.categoryId, 64) === "0" ? void 0 : text9(raw.categoryId, 64) || void 0,
      categoryName: normalizeTaobaoShopCategoryName(raw.categoryName) || void 0,
      sort: text9(raw.sort, 128) || void 0,
      priceMin: typeof raw.priceMin === "number" && Number.isFinite(raw.priceMin) ? raw.priceMin : null,
      priceMax: typeof raw.priceMax === "number" && Number.isFinite(raw.priceMax) ? raw.priceMax : null,
      filterTag: text9(raw.filterTag, 512) || void 0,
      currentPage: Number.isFinite(currentPage) && currentPage > 0 ? Math.floor(currentPage) : null,
      collectedPages: Array.isArray(raw.collectedPages) ? Array.from(new Set(raw.collectedPages.filter((page) => Number.isFinite(page) && page > 0).map((page) => Math.floor(page)))) : void 0,
      pageSize: Number.isFinite(pageSize) && pageSize > 0 ? Math.floor(pageSize) : null,
      totalItemCount: typeof raw.totalItemCount === "number" && Number.isFinite(raw.totalItemCount) && raw.totalItemCount > 0 ? Math.floor(raw.totalItemCount) : null,
      visibleCount: items.length,
      visibleItems: items,
      categories: Array.isArray(raw.categories) ? raw.categories : void 0,
      homepageAssets
    }
  };
}
function shopSnapshotOutputGroup(data, suffix) {
  const base = taobaoShopDownloadPath(data);
  return base && suffix ? `${base}/${suffix}` : base;
}
function profilePageTypeLabel(data) {
  if (data.pageType === "category") return "\u5E97\u94FA\u5206\u7C7B\u9875";
  if (data.pageType === "search") return "\u5E97\u5185\u641C\u7D22\u9875";
  return "\u5E97\u94FA\u9996\u9875";
}
function productsReportFileName(data, extension, downloadLimit) {
  const fallback = `${safeWorkspaceSegment2(data.shopName, "\u5E97\u94FA")}_\u5546\u54C1\u4FE1\u606F`;
  const parts = [data.shopName, "\u5546\u54C1\u4FE1\u606F"];
  const categoryName = normalizeTaobaoShopCategoryName(
    data.categoryName || data.categories.find((item) => item.categoryId === data.categoryId)?.name
  );
  if (categoryName) parts.push(categoryName);
  if (data.keyword) parts.push(`\u641C\u7D22-${data.keyword}`);
  const sortLabel = taobaoShopSortLabel(data.sort);
  if (sortLabel !== "\u7EFC\u5408\u6392\u5E8F") parts.push(sortLabel);
  parts.push(...taobaoShopFilterLabels({
    priceMin: typeof data.priceMin === "number" ? data.priceMin : null,
    priceMax: typeof data.priceMax === "number" ? data.priceMax : null,
    filterTag: data.filterTag || void 0
  }));
  const range = downloadLimit == null ? "" : downloadLimit === "all" ? "_\u5168\u90E8" : `_\u524D${downloadLimit}\u6761`;
  return `${safeWorkspaceSegment2(parts.join("_"), fallback)}${range}.${extension}`;
}
function buildTaobaoShopProfileText(data) {
  let shopDomain = "";
  try {
    shopDomain = new URL(data.shopUrl || "").hostname.toLowerCase();
  } catch {
  }
  const lines = [
    `\u5E97\u94FA\u540D\u79F0\uFF1A${data.shopName}`,
    `\u5E73\u53F0\uFF1A${data.platform === "tmallhk" ? "\u5929\u732B\u56FD\u9645" : data.platform === "tmall" ? "\u5929\u732B" : "\u6DD8\u5B9D"}`
  ];
  const fansCount = text9(data.fansCount, 64);
  const shopTags = (data.shopTags ?? []).join("\u3001");
  const scores = taobaoShopScoresText(data);
  if (fansCount) lines.push(`\u7C89\u4E1D\u6570\uFF1A${fansCount}`);
  if (shopTags) lines.push(`\u5E97\u94FA\u6807\u7B7E\uFF1A${shopTags}`);
  if (scores) lines.push(`\u5E97\u94FA\u8BC4\u5206\uFF1A${scores}`);
  lines.push(
    `\u9875\u9762\u7C7B\u578B\uFF1A${profilePageTypeLabel(data)}`,
    `\u5E97\u94FA\u57DF\u540D\uFF1A${shopDomain}`,
    `\u5E97\u94FAID\uFF1A${data.shopId || ""}`,
    `\u5356\u5BB6ID\uFF1A${data.sellerId || ""}`,
    `\u5E97\u94FA\u9875\u9762\uFF1A${data.shopUrl || ""}`
  );
  if (data.categoryName) lines.push(`\u5F53\u524D\u5206\u7C7B\uFF1A${data.categoryName}`);
  if (data.keyword) lines.push(`\u5E97\u5185\u5173\u952E\u8BCD\uFF1A${data.keyword}`);
  return `${lines.join("\n")}
`;
}
function basicProfileSessionData(data) {
  let shopDomain = "";
  try {
    shopDomain = new URL(data.shopUrl || "").hostname.toLowerCase();
  } catch {
  }
  return {
    shopName: data.shopName,
    platform: data.platform === "tmallhk" ? "\u5929\u732B\u56FD\u9645" : data.platform === "tmall" ? "\u5929\u732B" : "\u6DD8\u5B9D",
    fansCount: text9(data.fansCount, 64),
    shopTags: (data.shopTags ?? []).join("\u3001"),
    scores: taobaoShopScoresText(data),
    pageType: profilePageTypeLabel(data),
    shopDomain,
    shopId: data.shopId || "",
    sellerId: data.sellerId || "",
    shopUrl: data.shopUrl || "",
    categoryName: data.categoryName || "",
    keyword: data.keyword || ""
  };
}
async function publishShopProfileText(data) {
  const saved = await (0, import_plugins32.saveText)({
    path: shopSnapshotOutputGroup(data),
    fileName: `${safeWorkspaceSegment2(data.shopName, "\u5E97\u94FA")}_\u5E97\u94FA\u4FE1\u606F.txt`,
    text: buildTaobaoShopProfileText(data),
    resourceCacheMetadata: { shopName: data.shopName, kind: "profile", count: 1 }
  });
  if (!saved.ok || !saved.saved.length) throw new Error(saved.message || "\u5E97\u94FA\u4FE1\u606F\u6587\u672C\u4FDD\u5B58\u5931\u8D25");
  return {
    outputFiles: saved.saved.map((file) => file.path),
    dataDir: saved.dataDir ?? "",
    fileIds: saved.saved.map((file) => file.fileId)
  };
}
async function publishProductsXlsx(args) {
  const rows = args.data.rows.map((row) => ({
    image: "",
    title: row.title,
    itemId: row.itemId,
    category: row.categoryName,
    price: row.price,
    sales: row.sales,
    shopName: row.shopName,
    shopType: args.data.platform === "tmallhk" ? "\u5929\u732B\u56FD\u9645" : args.data.platform === "tmall" ? "\u5929\u732B" : "\u6DD8\u5B9D",
    itemUrl: row.detailUrl
  }));
  const rowHeights = Object.fromEntries(rows.map((_, index) => [index + 2, 76]));
  const saved = await (0, import_plugins32.saveXLSX)({
    path: shopSnapshotOutputGroup(args.data),
    workbooks: [
      {
        fileName: productsReportFileName(args.data, "xlsx", args.downloadLimit),
        sheets: [{
          name: "\u5546\u54C1\u4FE1\u606F",
          freezeHeader: true,
          showGridLines: true,
          headerBold: false,
          columns: [
            { key: "image", header: "\u4E3B\u56FE", width: 15 },
            { key: "title", header: "\u5546\u54C1\u6807\u9898", width: 50 },
            { key: "itemId", header: "\u5546\u54C1ID", format: "text", width: 22 },
            { key: "category", header: "\u7C7B\u76EE", width: 20 },
            { key: "price", header: "\u4EF7\u683C", format: "currency", decimals: 2, width: 12 },
            { key: "sales", header: "\u9500\u91CF", format: "integer", width: 12 },
            { key: "shopName", header: "\u6240\u5C5E\u5E97\u94FA", width: 24 },
            { key: "shopType", header: "\u5E97\u94FA\u7C7B\u578B", width: 12 },
            { key: "itemUrl", header: "\u5546\u54C1\u94FE\u63A5", width: 45 }
          ],
          rows,
          rowHeights,
          images: args.data.rows.flatMap((row, index) => {
            const images = row.mainImage ? [{
              url: taobaoXlsxImageUrl(row.mainImage),
              referer: TAOBAO_IMAGE_REFERER,
              col: 0,
              row: index + 1,
              width: 96,
              height: 96
            }] : [];
            return images;
          })
        }]
      }
    ],
    resourceCacheMetadata: {
      shopName: args.data.shopName,
      count: args.data.rows.length,
      kind: "products",
      sort: args.data.sort || null,
      keyword: args.data.keyword || null,
      categoryId: args.data.categoryId || null,
      priceMin: args.data.priceMin === "" ? null : args.data.priceMin,
      priceMax: args.data.priceMax === "" ? null : args.data.priceMax,
      filterTag: args.data.filterTag || null
    }
  });
  if (!saved.ok || !saved.saved.length) throw new Error(saved.message || "\u5E97\u94FA\u5546\u54C1 Excel \u4FDD\u5B58\u5931\u8D25");
  return {
    outputFiles: saved.saved.map((file) => file.path),
    dataDir: saved.dataDir ?? "",
    fileIds: saved.saved.map((file) => file.fileId),
    message: saved.message
  };
}
async function publishProductsCsv(args) {
  const saved = await (0, import_plugins32.saveCSV)({
    path: shopSnapshotOutputGroup(args.data),
    tables: [
      csvTable(productsReportFileName(args.data, "csv", args.downloadLimit), [
        { header: "\u4E3B\u56FE\u94FE\u63A5", value: (row) => row.mainImage },
        { header: "\u5546\u54C1\u6807\u9898", value: (row) => row.title },
        { header: "\u5546\u54C1ID", value: (row) => row.itemId },
        { header: "\u7C7B\u76EE", value: (row) => row.categoryName },
        { header: "\u4EF7\u683C", value: (row) => row.price, format: "currency", decimals: 2 },
        { header: "\u9500\u91CF", value: (row) => row.sales, format: "integer" },
        { header: "\u6240\u5C5E\u5E97\u94FA", value: (row) => row.shopName },
        { header: "\u5E97\u94FA\u7C7B\u578B", value: () => args.data.platform === "tmallhk" ? "\u5929\u732B\u56FD\u9645" : args.data.platform === "tmall" ? "\u5929\u732B" : "\u6DD8\u5B9D" },
        { header: "\u5546\u54C1\u94FE\u63A5", value: (row) => row.detailUrl }
      ], args.data.rows)
    ],
    resourceCacheMetadata: {
      shopName: args.data.shopName,
      count: args.data.rows.length,
      kind: "products:csv",
      sort: args.data.sort || null,
      keyword: args.data.keyword || null,
      categoryId: args.data.categoryId || null,
      priceMin: args.data.priceMin === "" ? null : args.data.priceMin,
      priceMax: args.data.priceMax === "" ? null : args.data.priceMax,
      filterTag: args.data.filterTag || null
    }
  });
  if (!saved.ok || !saved.saved.length) throw new Error(saved.message || "\u5E97\u94FA\u5546\u54C1 CSV \u4FDD\u5B58\u5931\u8D25");
  return {
    outputFiles: saved.saved.map((file) => file.path),
    dataDir: saved.dataDir ?? "",
    fileIds: saved.saved.map((file) => file.fileId),
    message: saved.message
  };
}
async function enrichProductCategories(data) {
  const categories = await fetchBlackTechGoodsCategoryInfoBatch(data.rows.map((row) => row.itemId));
  const byItemId = new Map(categories.map((category) => [category.goodsId, category]));
  return {
    ...data,
    rows: data.rows.map((row) => {
      const category = byItemId.get(row.itemId);
      return {
        ...row,
        // 商品类目只有 Portal 批量接口这一条权威来源。老旺铺页面里的分类、
        // URL 和卡片文本都只是店铺导航信息，不能回填到商品类目列。
        categoryId: category?.lmid || "",
        categoryName: category?.qlmmc || category?.lmmc || ""
      };
    })
  };
}
async function downloadHomepageAssets(data) {
  const suffix = "\u9996\u9875\u7D20\u6750";
  const candidates = (data.homepageAssets ?? []).map((url, index) => ({
    url,
    ownerType: "shop-homepage",
    ownerId: data.shopId || data.sellerId || "",
    title: `\u9996\u9875\u7D20\u6750${index + 1}`
  }));
  const normalized = candidates.map((item) => ({ ...item, url: normalizeUrl6(item.url) })).filter((item) => item.url).slice(0, TAOBAO_SHOP_IMAGE_MAX_COUNT);
  const imageResult = await (0, import_plugins32.saveImages)({
    mode: "files",
    path: shopSnapshotOutputGroup(data, `${suffix}/images`),
    items: normalized.map((candidate, index) => ({
      url: candidate.url,
      fileName: safeWorkspaceSegment2(candidate.ownerId || candidate.title, `image_${index + 1}`),
      title: candidate.title,
      referer: "https://www.taobao.com/"
    })),
    resourceCacheMetadata: { shopName: data.shopName, kind: "homepage-assets", count: normalized.length }
  });
  const savedByUrl = new Map(imageResult.saved.map((file) => [file.url ?? "", file.path]));
  const failedUrls = new Set(imageResult.failed.map((file) => file.url ?? ""));
  const manifestRows = normalized.map((candidate) => {
    const filePath = savedByUrl.get(candidate.url) ?? "";
    return {
      mediaUrl: candidate.url,
      ownerType: "\u5E97\u94FA\u9996\u9875",
      ownerId: candidate.ownerId,
      title: candidate.title,
      filePath,
      status: filePath ? "\u4E0B\u8F7D\u6210\u529F" : "\u4E0B\u8F7D\u5931\u8D25",
      reason: failedUrls.has(candidate.url) ? "\u56FE\u7247\u4E0B\u8F7D\u5931\u8D25" : ""
    };
  });
  const manifestResult = await (0, import_plugins32.saveCSV)({
    path: shopSnapshotOutputGroup(data, suffix),
    tables: [
      csvTable("media_manifest.csv", TAOBAO_SHOP_MEDIA_COLUMNS, manifestRows)
    ],
    resourceCacheMetadata: { shopName: data.shopName, kind: "homepage-assets:manifest", count: manifestRows.length }
  });
  return {
    outputFiles: [...manifestResult.saved.map((file) => file.path), ...imageResult.saved.map((file) => file.path)],
    // Keep attachment selection in its original order when previewing the summary first.
    referenceOutputFiles: [...imageResult.saved.map((file) => file.path), ...manifestResult.saved.map((file) => file.path)],
    dataDir: imageResult.dataDir || manifestResult.dataDir || "",
    fileIds: [
      ...manifestResult.saved.map((file) => file.fileId),
      ...imageResult.saved.map((file) => file.fileId)
    ].filter((fileId) => Boolean(fileId)),
    failed: imageResult.failed.length
  };
}
async function saveTaobaoShopSnapshotForSidePanelAction(args) {
  const normalized = normalizeTaobaoShopSnapshotOptions(args.options, args.options.kind);
  const runId = `taobao-shop-snapshot:${Date.now()}`;
  if (!normalized) {
    return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u5E97\u94FA\u4FE1\u606F\u6216\u5F53\u524D\u9875\u7F13\u5B58" };
  }
  const source = args.options.source === "page-collector" ? "page-collector" : "sidepanel-cache";
  try {
    if (normalized.kind === "profile") {
      const profile = basicProfileSessionData(normalized.data);
      const published2 = await publishShopProfileText(normalized.data);
      return {
        status: "done",
        runId,
        sessions: { [TAOBAO_SHOP_PROFILE_SESSION_KEY]: [profile] },
        context: { shopName: normalized.data.shopName, source },
        summary: {
          sessions: { [TAOBAO_SHOP_PROFILE_SESSION_KEY]: 1 },
          contextKeys: ["shopName", "source"]
        },
        outputFiles: published2.outputFiles,
        dataDir: published2.dataDir,
        fileIds: published2.fileIds
      };
    }
    if (normalized.kind === "current-products") {
      const collectData = await enrichProductCategories(
        buildTaobaoShopSnapshotCollectData(normalized.data, args.url, source)
      );
      const allowEmptyProducts = args.resourceId === "taobao-shop:profile" || args.resourceId === "taobao-shop:categories";
      if (collectData.rows.length === 0 && !allowEmptyProducts) {
        return { status: "error", runId, errorCode: "TAOBAO_SHOP_SNAPSHOT_EMPTY", message: "\u5F53\u524D\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u5E97\u94FA\u5546\u54C1" };
      }
      const published2 = normalized.productExportFormat === "csv" ? await publishProductsCsv({ data: collectData, downloadLimit: args.options.downloadLimit }) : await publishProductsXlsx({ data: collectData, downloadLimit: args.options.downloadLimit });
      return {
        status: "done",
        runId,
        sessions: { [TAOBAO_SHOP_PRODUCTS_SESSION_KEY]: collectData.rows },
        context: { shopName: collectData.shopName, source },
        summary: {
          sessions: { [TAOBAO_SHOP_PRODUCTS_SESSION_KEY]: collectData.rows.length },
          contextKeys: ["shopName", "source"]
        },
        outputFiles: published2.outputFiles,
        dataDir: published2.dataDir,
        fileIds: published2.fileIds,
        message: published2.message
      };
    }
    const published = await downloadHomepageAssets(normalized.data);
    if (published.outputFiles.length <= 1) {
      return { status: "error", runId, errorCode: "TAOBAO_SHOP_IMAGE_DOWNLOAD_EMPTY", message: "\u5F53\u524D\u6CA1\u6709\u4E0B\u8F7D\u6210\u529F\u7684\u56FE\u7247" };
    }
    return {
      status: "done",
      runId,
      sessions: { [TAOBAO_SHOP_ASSETS_SESSION_KEY]: published.referenceOutputFiles.map((file) => ({ file })) },
      context: { shopName: normalized.data.shopName, kind: normalized.kind, failed: published.failed, source, referenceOutputFiles: published.referenceOutputFiles },
      summary: {
        sessions: { [TAOBAO_SHOP_ASSETS_SESSION_KEY]: Math.max(0, published.outputFiles.length - 1) },
        contextKeys: ["shopName", "kind", "failed", "source"]
      },
      outputFiles: published.outputFiles,
      dataDir: published.dataDir,
      fileIds: published.fileIds
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { status: "error", runId, errorCode: "TAOBAO_SHOP_SNAPSHOT_SAVE_FAILED", message: message || "\u4FDD\u5B58\u5931\u8D25" };
  }
}

// packages/tx/taobao/shop/collectors/products.ts
function toModernScrollPosition(plan) {
  if (!plan) return null;
  return {
    mode: plan.mode,
    selector: plan.selector,
    scrollTop: plan.scrollTop,
    scrollHeight: plan.scrollHeight,
    atBottom: plan.atBottom,
    endMarkerVisible: plan.endMarkerVisible
  };
}
var activeCollections = /* @__PURE__ */ new Set();
var SHOP_RESPONSE_TIMEOUT_MS = 1e4;
var SHOP_SCROLL_RESPONSE_TIMEOUT_MS = 5e3;
var SHOP_BOTTOM_RESPONSE_TIMEOUT_MS = 3e3;
var SHOP_STABLE_TIMEOUT_MS = 2e4;
var SHOP_BOTTOM_STABLE_TIMEOUT_MS = 4500;
var SHOP_BOTTOM_RETRY_DELAY_MS = 1e3;
var SHOP_AUTO_LOAD_ITEM_LIMIT = 1e3;
var SHOP_LEGACY_PAGE_SETTLED_DELAY_MIN_MS = 2e3;
var SHOP_LEGACY_PAGE_SETTLED_DELAY_MAX_MS = 3e3;
var TAOBAO_SHOP_RUNTIME_HOST_PATTERN = /(?:^|\.)(?:taobao\.com|tmall\.com|tmall\.hk|jiyoujia\.com)$/i;
function isTaobaoShopRuntimeLocation(state) {
  if (!TAOBAO_SHOP_RUNTIME_HOST_PATTERN.test(state.hostname)) return false;
  try {
    return !/\/(?:item|trade|order|login)/i.test(new URL(state.href).pathname);
  } catch {
    return false;
  }
}
var TAOBAO_SHOP_RUNTIME_STATE_JS = `(() => {
  const text = String(document.body?.innerText || '').replace(/\\s+/g, ' ').slice(0, 180000)
  const href = location.href
  const title = String(document.title || '')
  const visible = (node) => {
    if (!node) return false
    const style = getComputedStyle(node)
    const rect = node.getBoundingClientRect()
    return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0
  }
  let blockedReason = ''
  const loginPage = /login\\.(?:taobao|tmall)\\.com/i.test(location.hostname)
    || /\\/(?:member\\/)?login(?:\\.|\\/|$)/i.test(location.pathname)
  const visibleLoginForm = Array.from(document.querySelectorAll('#J_LoginBox,.login-box,[class*="loginForm"],[class*="LoginForm"]'))
    .some(visible)
  if (loginPage || visibleLoginForm) {
    blockedReason = '\u6DD8\u5B9D\u8981\u6C42\u91CD\u65B0\u767B\u5F55\uFF0C\u8BF7\u5728\u5F53\u524D\u9875\u9762\u5B8C\u6210\u767B\u5F55\u540E\u91CD\u8BD5'
  } else if (/\u9A8C\u8BC1\u7801|\u6ED1\u5757\u9A8C\u8BC1|\u62D6\u52A8\u4E0B\u65B9\u6ED1\u5757|\u5B89\u5168\u9A8C\u8BC1|\u70B9\u51FB\u5B8C\u6210\u9A8C\u8BC1/.test(title + ' ' + text)) {
    blockedReason = '\u6DD8\u5B9D\u8981\u6C42\u5B89\u5168\u9A8C\u8BC1\uFF0C\u8BF7\u5728\u5F53\u524D\u9875\u9762\u5B8C\u6210\u9A8C\u8BC1\u540E\u91CD\u8BD5'
  } else if (/\u8BBF\u95EE\u9891\u7E41|\u8BF7\u6C42\u592A\u9891\u7E41|\u64CD\u4F5C\u8FC7\u4E8E\u9891\u7E41|\u54CE\u54DF\u5582|\u88AB\u9650\u5236\u8BBF\u95EE|\u7A0D\u540E\u518D\u8BD5/.test(title + ' ' + text)) {
    blockedReason = '\u6DD8\u5B9D\u63D0\u793A\u8BBF\u95EE\u9891\u7E41\uFF0C\u91C7\u96C6\u5DF2\u505C\u6B62'
  }
  return { href, hostname: location.hostname.toLowerCase(), blockedReason }
})()`;
var TAOBAO_SHOP_MODERN_SCROLL_PLAN_JS = `(() => {
  const textOf = (node) => String(node?.innerText || node?.textContent || node?.getAttribute?.('aria-label') || node?.getAttribute?.('title') || '').replace(/\\s+/g, ' ').trim()
  const visible = (node) => {
    if (!node) return false
    const style = getComputedStyle(node)
    const rect = node.getBoundingClientRect()
    return style.display !== 'none' && style.visibility !== 'hidden' && style.pointerEvents !== 'none' && rect.width > 0 && rect.height > 0
  }
  const disabled = (node) => Boolean(node?.disabled || node?.getAttribute?.('aria-disabled') === 'true' || /disabled|load-disable/i.test(String(node?.className || '')))
  const escapeCss = (value) => globalThis.CSS?.escape ? CSS.escape(value) : String(value).replace(/[^a-zA-Z0-9_-]/g, '\\$&')
  const cssPath = (node) => {
    if (!node || node.nodeType !== 1) return ''
    if (node.id) return '#' + escapeCss(node.id)
    const parts = []
    let current = node
    for (let depth = 0; current && current !== document.documentElement && depth < 8; depth += 1) {
      let part = current.tagName.toLowerCase()
      const stableClass = Array.from(current.classList || []).find((name) => name && !/[0-9]{4,}/.test(name) && name.length < 64)
      if (stableClass) part += '.' + escapeCss(stableClass)
      const siblings = current.parentElement ? Array.from(current.parentElement.children).filter((item) => item.tagName === current.tagName) : []
      if (siblings.length > 1) part += ':nth-of-type(' + (siblings.indexOf(current) + 1) + ')'
      parts.unshift(part)
      const selector = parts.join(' > ')
      try {
        if (document.querySelectorAll(selector).length === 1) return selector
      } catch {}
      current = current.parentElement
    }
    return parts.join(' > ')
  }
  const main = (${TAOBAO_SHOP_MODERN_MAIN_LIST_JS})(document).root
  const params = new URLSearchParams(location.search)
  const currentPage = Number(params.get('pageNo') || params.get('page') || 1) || 1
  if (!main) return { mode: 'error', currentPage, reason: '\u65B0\u7248\u5E97\u94FA\u5546\u54C1\u4E3B\u5217\u8868\u5C1A\u672A\u7A33\u5B9A' }
  const documentRoot = document.scrollingElement || document.documentElement
  const scrollable = (node) => {
    if (!node || node === document.body || node === document.documentElement) return false
    const style = getComputedStyle(node)
    const rect = node.getBoundingClientRect()
    return /auto|scroll|overlay/i.test(style.overflowY || '') && rect.height >= 200 && node.scrollHeight > node.clientHeight + 40
  }
  let root = main
  while (root && root !== document.body && root !== document.documentElement && !scrollable(root)) root = root.parentElement
  if (!scrollable(root)) root = documentRoot
  const documentScroll = root === documentRoot || root === document.body || root === document.documentElement
  const viewportHeight = Math.max(1, Math.round(documentScroll ? window.innerHeight : root.clientHeight || 1))
  const scrollTop = Math.max(0, Math.round(documentScroll ? Math.max(root.scrollTop || 0, window.scrollY || 0) : root.scrollTop || 0))
  const scrollHeight = Math.max(viewportHeight, Math.round(root.scrollHeight || viewportHeight))
  const remaining = Math.max(0, scrollHeight - scrollTop - viewportHeight)
  const atBottom = remaining <= 40
  const scrollTargetSelector = documentScroll ? '' : cssPath(root)
  const loadMoreSelectors = ['[class*="LoadMore"]','[class*="loadMore"]','[class*="load-more"]','button[aria-label*="\u52A0\u8F7D\u66F4\u591A"]']
  let loadMore = null
  for (const selector of loadMoreSelectors) {
    loadMore = Array.from(main.querySelectorAll(selector)).find((node) => visible(node) && !disabled(node)) || null
    if (loadMore) break
  }
  if (!loadMore) {
    loadMore = Array.from(main.querySelectorAll('button,[role="button"],a'))
      .find((node) => /^(?:\u52A0\u8F7D\u66F4\u591A|\u67E5\u770B\u66F4\u591A\u5546\u54C1|\u66F4\u591A\u5546\u54C1)$/.test(textOf(node)) && visible(node) && !disabled(node)) || null
  }
  if (loadMore) {
    const selector = cssPath(loadMore)
    if (!selector) return { mode: 'error', currentPage, reason: '\u65B0\u7248\u5E97\u94FA\u52A0\u8F7D\u66F4\u591A\u6309\u94AE\u65E0\u6CD5\u751F\u6210\u7A33\u5B9A\u5B9A\u4F4D' }
    return {
      mode: 'click', selector, label: textOf(loadMore) || '\u52A0\u8F7D\u66F4\u591A', requestPattern: '*mtop.taobao.shop*', currentPage,
      scrollTop, scrollHeight, viewportHeight, atBottom
    }
  }
  // A rendered end marker belongs to the current shelf even after scrolling past
  // it into the site footer. Viewport intersection is not a completion condition.
  const renderedEndMarker = (node) => {
    if (!visible(node)) return false
    for (let current = node; current; current = current.parentElement) {
      const style = getComputedStyle(current)
      if (style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse') return false
    }
    return true
  }
  // An empty innerText must not fall back to hidden descendants' textContent.
  const endTextOf = (node) => String(node?.innerText ?? node?.textContent ?? '').replace(/\\s+/g, ' ').trim()
  const endTextPattern = /^(?:\u6CA1\u6709\u66F4\u591A(?:\u5546\u54C1|\u5B9D\u8D1D)?(?:\u4E86)?|\u5DF2\u7ECF\u5230\u5E95(?:\u5566)?|\u5230\u5E95\u5566|\u5168\u90E8\u52A0\u8F7D\u5B8C\u6210|\u6682\u65E0\u66F4\u591A(?:\u5546\u54C1|\u5B9D\u8D1D)?)$/
  const endMarkerSelectors = [
    '[class*="loadStatus"]', '[class*="LoadStatus"]',
    '[class*="noMore"]', '[class*="NoMore"]',
    '[class*="listEnd"]', '[class*="ListEnd"]'
  ]
  let explicitEndNode = Array.from(main.querySelectorAll(endMarkerSelectors.join(',')))
    .find((node) => endTextPattern.test(endTextOf(node)) && renderedEndMarker(node)) || null
  if (!explicitEndNode) {
    const textNodes = Array.from(main.querySelectorAll('div,span,p'))
    explicitEndNode = textNodes.slice(Math.max(0, textNodes.length - 600))
      .find((node) => endTextPattern.test(endTextOf(node)) && renderedEndMarker(node)) || null
  }
  const endMarkerVisible = Boolean(explicitEndNode)
  const bottomTriggerDelta = Math.max(600, Math.round(viewportHeight * 0.82))
  const scrollDelta = atBottom ? bottomTriggerDelta : Math.max(1, remaining)
  return {
    mode: 'scroll',
    selector: scrollTargetSelector || undefined,
    currentPage,
    scrollDelta,
    scrollTop,
    scrollHeight,
    viewportHeight,
    atBottom,
    endMarkerVisible,
    requestPattern: '*mtop.taobao.shop*',
    reason: atBottom
      ? '\u65B0\u7248\u5E97\u94FA\u5DF2\u5230\u9875\u9762\u5E95\u90E8\uFF0C\u7EE7\u7EED\u89E6\u53D1\u5E76\u786E\u8BA4\u662F\u5426\u8FD8\u6709\u6570\u636E'
      : '\u65B0\u7248\u5E97\u94FA\u6309\u6EDA\u52A8\u533A\u5269\u4F59\u8DDD\u79BB\u76F4\u63A5\u6EDA\u52A8\u5230\u5F53\u524D\u5E95\u90E8'
  }
})()`;
function scopeForCapability(capability) {
  if (capability === "taobao.shop.collectAllProducts") return "all";
  if (capability === "taobao.shop.collectCategoryProducts") return "category";
  if (capability === "taobao.shop.collectSearchProducts") return "search";
  return null;
}
function text10(value, max = 512) {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, max) : "";
}
function collectionProgressMessage(count, currentPage, totalPages) {
  const countMessage = count > 0 ? `\u5DF2\u83B7\u53D6\u5230 ${count} \u6761` : "\u6B63\u5728\u83B7\u53D6\u6570\u636E";
  return currentPage != null && totalPages != null ? `${countMessage}\uFF08\u7B2C ${currentPage}/${totalPages} \u9875\uFF09` : countMessage;
}
function legacyCollectionProgress(currentPage, totalPages, totalPagesVerified, completedSteps, maxSteps) {
  if (totalPagesVerified === true && totalPages != null && totalPages > 0) {
    const completedPages = Math.max(1, Math.min(totalPages, currentPage));
    return Math.min(82, 8 + Math.round(completedPages / totalPages * 74));
  }
  return Math.min(82, 8 + Math.round(completedSteps / maxSteps * 74));
}
function positiveInt3(value, fallback, max) {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(n) && n > 0 ? Math.min(max, Math.floor(n)) : fallback;
}
function optionalPositiveInt(value, max) {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(String(value).replace(/[^0-9.]/g, "")) : NaN;
  return Number.isFinite(n) && n > 0 ? Math.min(max, Math.floor(n)) : null;
}
function optionalNonNegativeInt(value, max) {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(String(value).replace(/[^0-9.]/g, "")) : NaN;
  return Number.isFinite(n) && n >= 0 ? Math.min(max, Math.floor(n)) : null;
}
function normalizeCollectOptions(payload, scope) {
  if (!payload || typeof payload !== "object") return null;
  const raw = payload;
  const shopName = text10(raw.shopName, 256);
  const shopId = text10(raw.shopId, 64);
  const sellerId = text10(raw.sellerId, 64);
  if (!shopName || !shopId && !sellerId) return null;
  if (raw.downloadLimit !== void 0 && raw.downloadLimit !== "all" && !TAOBAO_SHOP_MODERN_DOWNLOAD_LIMITS.some((limit) => limit === raw.downloadLimit)) return null;
  const pacing = normalizeTaobaoShopCollectPacing(raw);
  return {
    scope,
    shopName,
    shopId: shopId || void 0,
    sellerId: sellerId || void 0,
    shopUrl: text10(raw.shopUrl, 2048) || void 0,
    pageType: raw.pageType === "search" || raw.pageType === "category" ? raw.pageType : "home",
    pageLayout: raw.pageLayout === "modern-scroll" || raw.pageLayout === "legacy-pagination" ? raw.pageLayout : void 0,
    keyword: text10(raw.keyword, 128) || void 0,
    categoryId: text10(raw.categoryId, 64) === "0" ? void 0 : text10(raw.categoryId, 64) || void 0,
    categoryName: normalizeTaobaoShopCategoryName(raw.categoryName) || void 0,
    sort: text10(raw.sort, 128) || void 0,
    priceMin: typeof raw.priceMin === "number" && Number.isFinite(raw.priceMin) ? raw.priceMin : null,
    priceMax: typeof raw.priceMax === "number" && Number.isFinite(raw.priceMax) ? raw.priceMax : null,
    filterTag: text10(raw.filterTag, 512) || void 0,
    startPage: positiveInt3(raw.startPage ?? raw.currentPage, 1, 1e4),
    pageSize: positiveInt3(raw.pageSize, 24, 240),
    totalItemCount: optionalPositiveInt(raw.totalItemCount, 1e6) ?? void 0,
    autoLoadLimit: SHOP_AUTO_LOAD_ITEM_LIMIT,
    downloadLimit: raw.downloadLimit ?? 100,
    maxSteps: positiveInt3(raw.maxPages, 50, 50),
    productExportFormat: raw.productExportFormat === "csv" ? "csv" : "xlsx",
    ...pacing,
    categories: Array.isArray(raw.categories) ? raw.categories : void 0,
    homepageAssets: Array.isArray(raw.homepageAssets) ? raw.homepageAssets : void 0
  };
}
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
function randomDelay(min, max) {
  return Math.floor(min + Math.random() * (max - min + 1));
}
function collectionKey(input) {
  return input.tabId != null ? `tab:${input.tabId}` : `url:${input.url}`;
}
function blockerFromUnknown(value) {
  let raw;
  try {
    raw = typeof value === "string" ? value : JSON.stringify(value);
  } catch {
    raw = String(value || "");
  }
  if (/FAIL_SYS_SESSION_EXPIRED|SESSION_EXPIRED|请先登录|登录后继续|login required/i.test(raw)) return "\u6DD8\u5B9D\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u540E\u91CD\u8BD5";
  if (/FAIL_SYS_USER_VALIDATE|RGV587|captcha|验证码|滑块|安全验证/i.test(raw)) return "\u6DD8\u5B9D\u8981\u6C42\u5B89\u5168\u9A8C\u8BC1\uFF0C\u8BF7\u5728\u5F53\u524D\u9875\u9762\u5B8C\u6210\u9A8C\u8BC1\u540E\u91CD\u8BD5";
  if (/访问频繁|请求太频繁|操作过于频繁|被限制访问|限流|哎哟喂/i.test(raw)) return "\u6DD8\u5B9D\u63D0\u793A\u8BBF\u95EE\u9891\u7E41\uFF0C\u91C7\u96C6\u5DF2\u505C\u6B62";
  return "";
}
async function readRuntimeState() {
  try {
    const raw = await import_plugins33.browser.eval(TAOBAO_SHOP_RUNTIME_STATE_JS, { timeoutMs: 8e3 });
    if (!raw || typeof raw !== "object") return null;
    const state = raw;
    return {
      href: text10(state.href, 2048),
      hostname: text10(state.hostname, 256).toLowerCase(),
      blockedReason: text10(state.blockedReason, 512)
    };
  } catch {
    return null;
  }
}
async function readPageSnapshot(layout) {
  try {
    const source = layout === "modern-scroll" ? TAOBAO_SHOP_EXTRACT_JS : TAOBAO_SHOP_EXTRACT_JS2;
    const data = narrowTaobaoShop(await import_plugins33.browser.eval(source, { timeoutMs: 15e3 }));
    if (data?.pageLayout && data.pageLayout !== layout) return null;
    if (layout === "modern-scroll" && data?.diagnostics?.includes("scope-loading:true")) return null;
    return data ? {
      ...data,
      pageLayout: layout
    } : null;
  } catch {
    return null;
  }
}
async function readShopPageLayout() {
  try {
    return narrowTaobaoShopPageVersion(
      await import_plugins33.browser.eval(TAOBAO_SHOP_PAGE_VERSION_JS, { timeoutMs: 8e3 })
    ).pageLayout;
  } catch {
    return "unknown";
  }
}
async function readInteractionPlan(layout) {
  try {
    const source = layout === "legacy-pagination" ? TAOBAO_SHOP_LEGACY_PAGINATION_PLAN_JS : TAOBAO_SHOP_MODERN_SCROLL_PLAN_JS;
    const raw = await import_plugins33.browser.eval(source, { timeoutMs: 8e3 });
    if (!raw || typeof raw !== "object") return null;
    const plan = raw;
    if (plan.mode !== "click" && plan.mode !== "scroll" && plan.mode !== "done" && plan.mode !== "error") return null;
    return {
      layout,
      mode: plan.mode,
      selector: text10(plan.selector, 1024) || void 0,
      scrollSelector: text10(plan.scrollSelector, 1024) || void 0,
      label: text10(plan.label, 128) || void 0,
      href: text10(plan.href, 2048) || void 0,
      firstPageSelector: text10(plan.firstPageSelector, 1024) || void 0,
      firstPageScrollSelector: text10(plan.firstPageScrollSelector, 1024) || void 0,
      firstPageHref: text10(plan.firstPageHref, 2048) || void 0,
      requestPattern: text10(plan.requestPattern, 512) || void 0,
      currentPage: optionalPositiveInt(plan.currentPage, 1e4) ?? void 0,
      targetPage: optionalPositiveInt(plan.targetPage, 1e4) ?? void 0,
      totalPages: optionalPositiveInt(plan.totalPages, 1e4) ?? void 0,
      totalPagesVerified: typeof plan.totalPagesVerified === "boolean" ? plan.totalPagesVerified : void 0,
      emptyResult: typeof plan.emptyResult === "boolean" ? plan.emptyResult : void 0,
      scrollDelta: optionalPositiveInt(plan.scrollDelta, 1e8) ?? void 0,
      scrollTop: optionalNonNegativeInt(plan.scrollTop, 1e8) ?? void 0,
      scrollHeight: optionalPositiveInt(plan.scrollHeight, 1e8) ?? void 0,
      viewportHeight: optionalPositiveInt(plan.viewportHeight, 1e5) ?? void 0,
      atBottom: typeof plan.atBottom === "boolean" ? plan.atBottom : void 0,
      endMarkerVisible: typeof plan.endMarkerVisible === "boolean" ? plan.endMarkerVisible : void 0,
      completionVerified: typeof plan.completionVerified === "boolean" ? plan.completionVerified : void 0,
      reason: text10(plan.reason, 256) || void 0
    };
  } catch {
    return null;
  }
}
function snapshotSignature(data) {
  if (!data) return "";
  return [
    data.shopUrl,
    data.currentPage ?? "",
    (data.visibleItems ?? []).map((item) => item.itemId).join(",")
  ].join("|");
}
function sameShop(options, data) {
  if (options.shopId && data.shopId && options.shopId !== data.shopId) return false;
  if (options.sellerId && data.sellerId && options.sellerId !== data.sellerId) return false;
  return true;
}
function normalizedScopeText(value) {
  return typeof value === "string" ? value.trim() : "";
}
function sameCategoryScope(left, right) {
  const leftId = normalizedScopeText(left.categoryId);
  const rightId = normalizedScopeText(right.categoryId);
  const leftName = normalizedScopeText(left.categoryName);
  const rightName = normalizedScopeText(right.categoryName);
  if (leftId && rightId) return leftId === rightId;
  if (leftName && rightName) return leftName === rightName;
  return !leftId && !rightId && !leftName && !rightName;
}
function sameCollectionScope(options, data) {
  return (options.pageType || "home") === (data.pageType || "home") && normalizedScopeText(options.keyword) === normalizedScopeText(data.keyword) && sameCategoryScope(options, data) && (normalizedScopeText(options.sort) || "default") === (normalizedScopeText(data.sort) || "default") && (options.priceMin ?? null) === (data.priceMin ?? null) && (options.priceMax ?? null) === (data.priceMax ?? null) && normalizedScopeText(options.filterTag) === normalizedScopeText(data.filterTag);
}
function applyLiveScope(options, data) {
  const sameScope = sameCollectionScope(options, data);
  const categoryName = normalizeTaobaoShopCategoryName(data.categoryName) || void 0;
  const categoryId = data.categoryId || (sameCategoryScope(options, data) ? options.categoryId : void 0);
  return {
    ...options,
    scope: data.pageType === "search" || data.keyword ? "search" : categoryId || categoryName ? "category" : "all",
    shopName: data.shopName || options.shopName,
    shopUrl: data.shopUrl || options.shopUrl,
    pageType: data.pageType,
    keyword: data.keyword,
    categoryId,
    categoryName,
    sort: data.sort,
    priceMin: data.priceMin ?? null,
    priceMax: data.priceMax ?? null,
    filterTag: data.filterTag,
    startPage: positiveInt3(data.currentPage, 1, 1e4),
    pageSize: positiveInt3(data.pageSize, options.pageSize, 240),
    totalItemCount: optionalPositiveInt(data.totalItemCount, 1e6) ?? (sameScope ? options.totalItemCount : void 0),
    categories: data.categories || options.categories,
    homepageAssets: data.homepageAssets || options.homepageAssets
  };
}
function reconcileInitialLayout(options, data, layout) {
  if (!sameShop(options, data)) throw new Error("\u9875\u9762\u5DF2\u5207\u6362\u5230\u5176\u4ED6\u5E97\u94FA\uFF0C\u4E0B\u8F7D\u5DF2\u505C\u6B62");
  if (!options.pageLayout || options.pageLayout === layout) return options;
  const confirmedShop = options.shopId && options.shopId === data.shopId || options.sellerId && options.sellerId === data.sellerId;
  if (!confirmedShop) throw new Error("\u6682\u65F6\u65E0\u6CD5\u786E\u8BA4\u5F53\u524D\u5E97\u94FA\uFF0C\u8BF7\u7B49\u5F85\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5");
  return applyLiveScope({
    ...options,
    pageLayout: layout,
    categoryId: void 0,
    categoryName: void 0,
    totalItemCount: void 0,
    categories: void 0,
    homepageAssets: void 0
  }, data);
}
function expectedTotalItemCount(options, data) {
  const liveTotal = optionalPositiveInt(data.totalItemCount, 1e6);
  if (liveTotal != null) return liveTotal;
  return sameCollectionScope(options, data) ? options.totalItemCount : void 0;
}
function assertLegacyCompletionConfirmed(layout, plan) {
  if (layout !== "legacy-pagination" || plan.completionVerified === true) return;
  throw new Error("\u8001\u65FA\u94FA\u6CA1\u6709\u8BC6\u522B\u5230\u53EF\u4FE1\u7684\u5206\u9875\u7ED3\u675F\u72B6\u6001\uFF0C\u65E0\u6CD5\u786E\u8BA4\u5B8C\u6574\u7ED3\u679C");
}
async function waitForStableShopSnapshot(layout, beforeSignature, responseState, options = {}) {
  const started = Date.now();
  const timeoutMs = options.timeoutMs ?? SHOP_STABLE_TIMEOUT_MS;
  const changedMinMs = options.changedMinMs ?? 2e3;
  const unchangedMinMs = options.unchangedMinMs ?? 5e3;
  let last = null;
  let lastSignature = "";
  let stableReads = 0;
  let changed = false;
  while (Date.now() - started < timeoutMs) {
    await sleep(400);
    const runtime = await readRuntimeState();
    if (runtime?.blockedReason) throw new Error(runtime.blockedReason);
    if (responseState.blockedReason) throw new Error(responseState.blockedReason);
    const data = await readPageSnapshot(layout);
    if (!data) continue;
    const signature = snapshotSignature(data);
    changed ||= Boolean(signature && signature !== beforeSignature);
    if (signature && signature === lastSignature) stableReads += 1;
    else stableReads = 0;
    last = data;
    lastSignature = signature;
    if (changed && stableReads >= 2 && (responseState.settled || Date.now() - started >= changedMinMs)) return last;
    if (!changed && responseState.settled && stableReads >= 3 && Date.now() - started >= unchangedMinMs) return last;
  }
  return last;
}
function startResponseReceipt(plan, options, timeoutMs = SHOP_RESPONSE_TIMEOUT_MS) {
  const state = {
    settled: false,
    blockedReason: "",
    readError: ""
  };
  const defaultPattern = options.scope === "search" ? "*mtop.taobao.*search*" : "*mtop.taobao.shop*";
  const pattern = plan.requestPattern || defaultPattern;
  const task = import_plugins33.browser.interceptNext(pattern, { timeoutMs }).then((receipt) => {
    state.blockedReason = blockerFromUnknown(receipt.body);
  }).catch((error) => {
    state.readError = error instanceof Error ? error.message : String(error || "\u9875\u9762\u5546\u54C1\u52A0\u8F7D\u672A\u5B8C\u6210");
  }).finally(() => {
    state.settled = true;
  });
  return { state, task };
}
async function performInteraction(plan, pageUrl2) {
  const frame = { url: pageUrl2 };
  if (plan.mode === "click" && plan.selector) {
    if (plan.scrollSelector) {
      await scrollShopElementIntoView(plan.scrollSelector, plan.selector, pageUrl2);
    }
    await import_plugins33.browser.click({ selector: plan.selector, frame }, { humanize: true, scrollIntoView: true, timeoutMs: 12e3 });
    return;
  }
  if (plan.mode === "scroll") {
    await import_plugins33.browser.scroll({
      deltaY: plan.scrollDelta || 800,
      // Document roots can have a viewport-sized box that scrolls offscreen.
      // Let the SDK scroll the current viewport; only containers need a target.
      ...plan.selector ? { target: { selector: plan.selector, frame } } : {},
      humanize: true
    }, { timeoutMs: 12e3 });
    return;
  }
  throw new Error("\u6CA1\u6709\u627E\u5230\u53EF\u6267\u884C\u7684\u4E0B\u4E00\u9875\u6216\u6EDA\u52A8\u52A8\u4F5C");
}
function buildTaobaoShopPaginationPositionJs(selector, clickSelector) {
  return `(() => {
    const node = document.querySelector(${JSON.stringify(selector)})
    const target = document.querySelector(${JSON.stringify(clickSelector)})
    if (!node || !target || !node.contains(target)) return { marker: '__DABI_SHOP_SCROLL_TARGET__', found: false }
    const rect = target.getBoundingClientRect()
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 0
    const blockers = []
    let clickable = false
    for (const [rx, ry] of [[0.5, 0.5], [0.2, 0.2], [0.8, 0.2], [0.2, 0.8], [0.8, 0.8]]) {
      const x = rect.left + rect.width * rx
      const y = rect.top + rect.height * ry
      if (x < 0 || x >= viewportWidth || y < 0 || y >= viewportHeight) continue
      const hit = document.elementFromPoint(x, y)
      if (hit && (hit === target || target.contains(hit))) {
        clickable = true
        break
      }
      if (!hit) continue
      let blocker = hit
      for (let parent = hit; parent && parent !== document.documentElement; parent = parent.parentElement) {
        if (['fixed', 'sticky'].includes(getComputedStyle(parent).position)) {
          blocker = parent
          break
        }
      }
      blockers.push(blocker.getBoundingClientRect())
    }
    let avoidanceDelta = 0
    if (!clickable && blockers.length) {
      const margin = 24
      const halfHeight = rect.height / 2
      const center = rect.top + halfHeight
      const scrollRoot = document.scrollingElement || document.documentElement
      const scrollTop = scrollRoot.scrollTop || 0
      const maxScrollTop = Math.max(0, scrollRoot.scrollHeight - viewportHeight)
      const candidates = [
        Math.min(...blockers.map((blocker) => blocker.top)) - margin - halfHeight,
        Math.max(...blockers.map((blocker) => blocker.bottom)) + margin + halfHeight,
      ].filter((y) => y >= margin + halfHeight && y <= viewportHeight - margin - halfHeight)
        .map((y) => center - y)
        .filter((delta) => scrollTop + delta >= 0 && scrollTop + delta <= maxScrollTop)
        .sort((a, b) => Math.abs(a) - Math.abs(b))
      avoidanceDelta = candidates[0] || 0
    }
    return {
      marker: '__DABI_SHOP_SCROLL_TARGET__',
      found: true,
      top: rect.top,
      bottom: rect.bottom,
      viewportHeight,
      horizontalVisible: rect.left >= 0 && rect.right <= viewportWidth,
      clickable,
      avoidanceDelta
    }
  })()`;
}
var SHOP_PAGINATION_OBSCURED_MESSAGE = "\u7FFB\u9875\u6309\u94AE\u88AB\u6D6E\u7A97\u906E\u6321\uFF0C\u8BF7\u5173\u95ED\u906E\u6321\u7684\u6D6E\u7A97\u540E\u91CD\u8BD5";
async function scrollShopElementIntoView(selector, clickSelector, pageUrl2) {
  const positionSource = buildTaobaoShopPaginationPositionJs(selector, clickSelector);
  let previousDistance = Number.POSITIVE_INFINITY;
  let nonImprovingReads = 0;
  let avoidanceAttempts = 0;
  for (let attempt = 0; attempt < 24; attempt += 1) {
    const raw = await import_plugins33.browser.eval(positionSource, { timeoutMs: 8e3 });
    if (!raw || typeof raw !== "object") throw new Error("\u6CA1\u6709\u8BFB\u53D6\u5230\u8001\u65FA\u94FA\u5206\u9875\u5668\u4F4D\u7F6E");
    const position = raw;
    if (position.found !== true) throw new Error("\u8001\u65FA\u94FA\u5206\u9875\u5668\u5DF2\u4ECE\u5F53\u524D\u9875\u9762\u6D88\u5931");
    const top = Number(position.top);
    const bottom = Number(position.bottom);
    const viewportHeight = Number(position.viewportHeight);
    if (![top, bottom, viewportHeight].every(Number.isFinite) || viewportHeight <= 0) {
      throw new Error("\u8001\u65FA\u94FA\u5206\u9875\u5668\u4F4D\u7F6E\u4E0D\u53EF\u8BFB\u53D6");
    }
    const margin = 12;
    if (top >= margin && bottom <= viewportHeight - margin) {
      if (position.horizontalVisible === false) return;
      if (position.clickable === true) return;
      if (position.clickable !== false) throw new Error("\u8001\u65FA\u94FA\u5206\u9875\u6309\u94AE\u72B6\u6001\u6682\u65F6\u4E0D\u53EF\u8BFB\u53D6");
      const delta = Number(position.avoidanceDelta);
      if (!Number.isFinite(delta) || Math.abs(delta) < 2 || avoidanceAttempts >= 2) {
        throw new Error(SHOP_PAGINATION_OBSCURED_MESSAGE);
      }
      avoidanceAttempts += 1;
      await import_plugins33.browser.scroll({
        deltaY: Math.round(Math.sign(delta) * Math.max(48, Math.min(480, Math.abs(delta)))),
        target: { selector: "html", frame: { url: pageUrl2 } },
        humanize: true
      }, { timeoutMs: 12e3 });
      await sleep(randomDelay(220, 420));
      continue;
    }
    const remaining = top < margin ? top - margin : bottom - (viewportHeight - margin);
    const distance = Math.abs(remaining);
    if (distance >= previousDistance - 2) nonImprovingReads += 1;
    else nonImprovingReads = 0;
    if (nonImprovingReads >= 3) {
      throw new Error("\u8001\u65FA\u94FA\u5206\u9875\u5668\u6EDA\u52A8\u540E\u4F4D\u7F6E\u6CA1\u6709\u7EE7\u7EED\u63A5\u8FD1\u53EF\u89C1\u533A\u57DF");
    }
    previousDistance = distance;
    const step = Math.sign(remaining) * Math.max(48, Math.min(480, distance));
    await import_plugins33.browser.scroll({
      deltaY: Math.round(step),
      target: { selector: "html", frame: { url: pageUrl2 } },
      humanize: true
    }, { timeoutMs: 12e3 });
    await sleep(randomDelay(220, 420));
  }
  throw new Error("\u65E0\u6CD5\u628A\u8001\u65FA\u94FA\u5206\u9875\u5668\u6EDA\u52A8\u5230\u53EF\u89C1\u533A\u57DF");
}
function transientLegacyPaginationPlan(plan) {
  return Boolean(
    plan && plan.layout === "legacy-pagination" && plan.mode === "error" && /分页器(?:正在更新页码|尚未显示当前页码)|显示第\s*\d+\/\d+\s*页，但没有识别到下一页/.test(plan.reason || "")
  );
}
async function waitForLegacyInteractionPlan(expectedPage, timeoutMs = 1e4) {
  const started = Date.now();
  let lastPlan = null;
  while (Date.now() - started < timeoutMs) {
    const plan = await readInteractionPlan("legacy-pagination");
    if (plan) lastPlan = plan;
    if (plan && plan.layout === "legacy-pagination" && !transientLegacyPaginationPlan(plan) && !(expectedPage != null && plan.mode === "done" && plan.completionVerified !== true) && (expectedPage == null || plan.currentPage === expectedPage)) {
      return plan;
    }
    await sleep(300);
  }
  return lastPlan;
}
function addProducts(products, items, sourcePage, preservePlainPrice = false, limit = Infinity) {
  let added = 0;
  for (const item of items ?? []) {
    if (!item?.itemId) continue;
    const existing = products.get(item.itemId);
    if (!existing && products.size >= limit) continue;
    if (!existing) added += 1;
    const incomingTitle = text10(item.title, 512);
    const existingTitle = text10(existing?.title, 512);
    products.set(item.itemId, {
      ...existing,
      ...item,
      title: incomingTitle && !/^商品 \d+$/.test(incomingTitle) ? incomingTitle : existingTitle || incomingTitle || `\u5546\u54C1 ${item.itemId}`,
      detailUrl: text10(item.detailUrl, 2048) || existing?.detailUrl || `https://item.taobao.com/item.htm?id=${item.itemId}`,
      mainImage: text10(item.mainImage, 2048) || existing?.mainImage,
      price: existing?.price ?? (preservePlainPrice ? item.price ?? null : null),
      sales: item.sales !== "" && item.sales != null ? item.sales : existing?.sales ?? null,
      categoryId: text10(item.categoryId, 64) || existing?.categoryId,
      categoryName: text10(item.categoryName, 256) || existing?.categoryName,
      promotion: text10(item.promotion, 256) || existing?.promotion,
      sourcePage: existing?.sourcePage ?? item.sourcePage ?? sourcePage,
      rankIndex: existing?.rankIndex ?? item.rankIndex ?? products.size + (existing ? 0 : 1)
    });
  }
  return added;
}
function buildCollectedSnapshot(options, lastData, products, collectedPages) {
  return {
    kind: "current-products",
    source: "page-collector",
    shopName: lastData?.shopName || options.shopName,
    shopId: lastData?.shopId || options.shopId,
    sellerId: lastData?.sellerId || options.sellerId,
    platform: lastData?.platform,
    shopUrl: lastData?.shopUrl || options.shopUrl,
    pageType: lastData?.pageType || options.pageType,
    keyword: lastData?.keyword || options.keyword,
    categoryId: lastData?.categoryId || options.categoryId,
    categoryName: normalizeTaobaoShopCategoryName(lastData?.categoryName || options.categoryName) || void 0,
    sort: lastData?.sort || options.sort,
    priceMin: lastData?.priceMin ?? options.priceMin,
    priceMax: lastData?.priceMax ?? options.priceMax,
    filterTag: lastData?.filterTag || options.filterTag,
    currentPage: lastData?.currentPage ?? options.startPage,
    pageSize: lastData?.pageSize ?? options.pageSize,
    totalItemCount: products.size,
    items: Array.from(products.values()),
    categories: lastData?.categories || options.categories,
    homepageAssets: lastData?.homepageAssets || options.homepageAssets,
    collectedPages: Array.from(collectedPages).sort((a, b) => a - b),
    productExportFormat: options.productExportFormat
  };
}
function collectionError(error) {
  const message = error instanceof Error ? error.message : String(error || "");
  const code = error && typeof error === "object" && "errorCode" in error ? error.errorCode : void 0;
  if (typeof code === "string" && code.startsWith("FRAME_")) {
    return { errorCode: "TAOBAO_SHOP_COLLECT_FAILED", message: code === "FRAME_CHANGED" ? "\u5E97\u94FA\u9875\u9762\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u5F00\u59CB\u4E0B\u8F7D" : "\u5F53\u524D\u5E97\u94FA\u9875\u9762\u6682\u65F6\u65E0\u6CD5\u5B9A\u4F4D\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5" };
  }
  if (code === "ELEMENT_OFFSCREEN" || /Element is outside the viewport|ELEMENT_OFFSCREEN/i.test(message)) {
    return { errorCode: "TAOBAO_SHOP_COLLECT_FAILED", message: "\u5546\u54C1\u5217\u8868\u6682\u65F6\u65E0\u6CD5\u7EE7\u7EED\u52A0\u8F7D\uFF0C\u8BF7\u8C03\u6574\u9875\u9762\u4F4D\u7F6E\u540E\u91CD\u8BD5" };
  }
  if (/Element has no unobstructed click point|ELEMENT_OCCLUDED/i.test(message) || message === SHOP_PAGINATION_OBSCURED_MESSAGE) {
    return { errorCode: "TAOBAO_SHOP_COLLECT_FAILED", message: SHOP_PAGINATION_OBSCURED_MESSAGE };
  }
  if (/^browser\.(?:scroll|click) timeout$/i.test(message)) {
    return { errorCode: "TAOBAO_SHOP_COLLECT_FAILED", message: "\u9875\u9762\u64CD\u4F5C\u8D85\u65F6\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5" };
  }
  if (/登录/.test(message)) return { errorCode: "TAOBAO_SHOP_LOGIN_REQUIRED", message };
  if (/验证|captcha|滑块/.test(message)) return { errorCode: "TAOBAO_SHOP_VERIFY_REQUIRED", message };
  if (/频繁|访问受限|被限制/.test(message)) return { errorCode: "TAOBAO_SHOP_RATE_LIMITED", message };
  if (/离开|切换|其他店铺/.test(message)) return { errorCode: "TAOBAO_SHOP_PAGE_CHANGED", message };
  if (/价格节点|价格识别失败/.test(message)) return { errorCode: "TAOBAO_SHOP_PRICE_READ_FAILED", message };
  if (/第1页|第一页|页面顶部/.test(message)) return { errorCode: "TAOBAO_SHOP_START_PAGE_REQUIRED", message };
  if (/尚未稳定|暂时不可读取/.test(message)) return { errorCode: "TAOBAO_SHOP_COLLECT_FAILED", message };
  if (/模板.*(?:尚未适配|发生变化)|老旺铺只支持|商品主列表/.test(message)) return { errorCode: "TAOBAO_SHOP_LAYOUT_UNSUPPORTED", message };
  if (/完整|上限|没有识别到下一页|(?:加载|分页)接口|页面商品加载未完成|可能有更多数据|无法继续加载/.test(message)) return { errorCode: "TAOBAO_SHOP_INCOMPLETE", message };
  return { errorCode: "TAOBAO_SHOP_COLLECT_FAILED", message: message || "\u5E97\u94FA\u91C7\u96C6\u5931\u8D25" };
}
async function probeTaobaoShopProductsMetaForSidePanelAction(input) {
  const runId = `taobao-shop-products-meta:${Date.now()}`;
  let options = normalizeCollectOptions(input.payload, "all");
  if (!options) return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u5E97\u94FA\u4FE1\u606F" };
  const layout = await readShopPageLayout();
  if (layout === "unknown") {
    return {
      status: "error",
      runId,
      errorCode: "TAOBAO_SHOP_LAYOUT_UNSUPPORTED",
      message: "\u5F53\u524D\u5E97\u94FA\u9875\u9762\u7248\u672C\u5C1A\u672A\u8BC6\u522B\uFF0C\u672A\u8BFB\u53D6\u5546\u54C1\u6570\u636E"
    };
  }
  const data = await readPageSnapshot(layout);
  if (!data) {
    return { status: "error", runId, errorCode: "TAOBAO_SHOP_COLLECT_FAILED", message: "\u5F53\u524D\u5E97\u94FA\u9875\u9762\u6682\u65F6\u4E0D\u53EF\u8BFB\u53D6\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5" };
  }
  try {
    options = reconcileInitialLayout(options, data, layout);
  } catch (error) {
    return {
      status: "error",
      runId,
      errorCode: "TAOBAO_SHOP_PAGE_CHANGED",
      message: error instanceof Error ? error.message : "\u6682\u65F6\u65E0\u6CD5\u786E\u8BA4\u5F53\u524D\u5E97\u94FA\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5"
    };
  }
  const totalResults = expectedTotalItemCount(options, data) ?? null;
  const visibleCount = data?.visibleItems?.length ?? 0;
  return {
    status: "done",
    runId,
    count: totalResults ?? void 0,
    collectedCount: visibleCount || void 0,
    context: {
      totalResults,
      pageSize: data?.pageSize ?? options.pageSize,
      visibleCount,
      source: "live-page"
    }
  };
}
async function collectTaobaoShopProductsForSidePanelAction(input) {
  const runId = `taobao-shop-collect:${Date.now()}`;
  const scope = scopeForCapability(input.capability);
  if (!scope) return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u7684\u5E97\u94FA\u91C7\u96C6\u52A8\u4F5C" };
  let options = normalizeCollectOptions(input.payload, scope);
  if (!options) return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u5E97\u94FA\u4FE1\u606F" };
  const key = collectionKey(input);
  if (activeCollections.has(key)) {
    return { status: "error", runId, errorCode: "TAOBAO_SHOP_COLLECT_BUSY", message: "\u5F53\u524D\u6807\u7B7E\u9875\u5DF2\u6709\u5E97\u94FA\u91C7\u96C6\u4EFB\u52A1\u5728\u8FD0\u884C" };
  }
  activeCollections.add(key);
  try {
    (0, import_plugins33.updateActionStatus)({ phase: "running", message: collectionProgressMessage(0), progress: 8 });
    const initialLayout = await readShopPageLayout();
    if (initialLayout === "unknown") {
      throw new Error("\u5F53\u524D\u5E97\u94FA\u9875\u9762\u6A21\u677F\u5C1A\u672A\u9002\u914D\uFF0C\u672A\u6267\u884C\u6EDA\u52A8\u6216\u7FFB\u9875");
    }
    let lastData = await readPageSnapshot(initialLayout);
    if (!lastData) throw new Error("\u5F53\u524D\u5E97\u94FA\u9875\u9762\u6682\u65F6\u4E0D\u53EF\u8BFB\u53D6\uFF0C\u4E0B\u8F7D\u5DF2\u505C\u6B62");
    options = reconcileInitialLayout(options, lastData, initialLayout);
    if (initialLayout === "modern-scroll") {
      if (input.payload.downloadLimit !== void 0 && !sameCollectionScope(options, lastData)) {
        throw new Error("\u4E0B\u8F7D\u8FC7\u7A0B\u4E2D\u7B5B\u9009\u6761\u4EF6\u53D1\u751F\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u4E0B\u8F7D\u8303\u56F4");
      }
      options = {
        ...applyLiveScope(options, lastData),
        autoLoadLimit: options.downloadLimit === "all" ? Infinity : options.downloadLimit,
        maxSteps: options.downloadLimit === "all" ? Infinity : options.maxSteps
      };
    }
    const initialRuntime = await readRuntimeState();
    if (!initialRuntime) throw new Error("\u5F53\u524D\u5E97\u94FA\u9875\u9762\u6682\u65F6\u4E0D\u53EF\u8BFB\u53D6\uFF0C\u4E0B\u8F7D\u5DF2\u505C\u6B62");
    if (initialRuntime.blockedReason) throw new Error(initialRuntime.blockedReason);
    if (!isTaobaoShopRuntimeLocation(initialRuntime)) {
      throw new Error("\u9875\u9762\u5DF2\u79BB\u5F00\u5E97\u94FA\uFF0C\u4E0B\u8F7D\u5DF2\u505C\u6B62");
    }
    let initialPlan = await readInteractionPlan(initialLayout);
    if (transientLegacyPaginationPlan(initialPlan)) {
      initialPlan = await waitForLegacyInteractionPlan();
    }
    if (!initialPlan) throw new Error("\u6CA1\u6709\u8BC6\u522B\u5230\u5E97\u94FA\u5206\u9875\u6216\u6EDA\u52A8\u72B6\u6001\uFF0C\u65E0\u6CD5\u751F\u6210\u5B8C\u6574\u62A5\u8868");
    if (initialPlan.layout !== initialLayout) {
      throw new Error("\u5E97\u94FA\u9875\u9762\u6A21\u677F\u5728\u4E0B\u8F7D\u8FC7\u7A0B\u4E2D\u53D1\u751F\u53D8\u5316\uFF0C\u65E0\u6CD5\u786E\u8BA4\u5B8C\u6574\u7ED3\u679C");
    }
    if (initialLayout === "legacy-pagination" && !taobaoShopLegacyListPageType(initialRuntime.href)) {
      throw new Error("\u8001\u65FA\u94FA\u53EA\u652F\u6301\u5546\u54C1\u5206\u7C7B\u9875\u548C\u5E97\u5185\u641C\u7D22\u9875");
    }
    let initialPage;
    if (initialLayout === "legacy-pagination") {
      if (initialPlan.currentPage == null) {
        throw new Error(initialPlan.reason || "\u8001\u65FA\u94FA\u5546\u54C1\u4E3B\u5217\u8868\u5206\u9875\u5668\u5C1A\u672A\u663E\u793A\u5F53\u524D\u9875\u7801\uFF0C\u672A\u5F00\u59CB\u5BFC\u51FA");
      }
      initialPage = initialPlan.currentPage;
    } else {
      initialPage = initialPlan.currentPage ?? lastData.currentPage ?? options.startPage;
    }
    const canResetLegacyToFirstPage = initialLayout === "legacy-pagination" && initialPage > 1 && Boolean(initialPlan.firstPageSelector);
    if (initialPlan.mode === "error" && !canResetLegacyToFirstPage) {
      throw new Error(initialPlan.reason || "\u6CA1\u6709\u8BC6\u522B\u5230\u5E97\u94FA\u4E0B\u4E00\u9875\uFF0C\u65E0\u6CD5\u751F\u6210\u5B8C\u6574\u62A5\u8868");
    }
    let expectedTotal = expectedTotalItemCount(options, lastData);
    const progressTarget2 = Number.isFinite(options.autoLoadLimit) ? options.autoLoadLimit : expectedTotal ?? Infinity;
    const products = /* @__PURE__ */ new Map();
    const attemptedPriceItemIds = /* @__PURE__ */ new Set();
    if (initialLayout !== "legacy-pagination") {
      addProducts(products, lastData.visibleItems, initialPage, false, options.autoLoadLimit);
    }
    const currentResultIsComplete = initialLayout === "modern-scroll" && modernScrollCurrentResultIsComplete(toModernScrollPosition(initialPlan));
    if (initialLayout === "legacy-pagination" && initialPage > 1) {
      if (!initialPlan.firstPageSelector) {
        throw new Error("\u5F53\u524D\u5728\u7B2C " + initialPage + " \u9875\uFF0C\u4F46\u6CA1\u6709\u8BFB\u53D6\u5230\u5546\u54C1\u4E3B\u5217\u8868\u5206\u9875\u5668\u91CC\u7684\u771F\u5B9E\u7B2C\u4E00\u9875\u5165\u53E3");
      }
      const initialTotalPages = initialPlan.totalPagesVerified === true ? initialPlan.totalPages : void 0;
      (0, import_plugins33.updateActionStatus)({
        phase: "running",
        message: initialTotalPages ? `\u6B63\u5728\u8FD4\u56DE\u7B2C 1/${initialTotalPages} \u9875\uFF0C\u4EE5\u4FBF\u4E0B\u8F7D\u5B8C\u6574\u62A5\u8868` : "\u6B63\u5728\u8FD4\u56DE\u7B2C 1 \u9875\uFF0C\u4EE5\u4FBF\u4E0B\u8F7D\u5B8C\u6574\u62A5\u8868",
        progress: 8
      });
      const beforeSignature = snapshotSignature(lastData);
      const navigation = import_plugins33.browser.waitForNavigation({ timeoutMs: 3e4 });
      void navigation.catch(() => void 0);
      await sleep(120);
      await performInteraction({
        ...initialPlan,
        mode: "click",
        selector: initialPlan.firstPageSelector,
        scrollSelector: initialPlan.firstPageScrollSelector,
        href: initialPlan.firstPageHref
      }, initialRuntime.href);
      const changedResetData = await waitForStableShopSnapshot(initialLayout, beforeSignature, {
        settled: true,
        blockedReason: "",
        readError: ""
      }, { changedMinMs: 0, unchangedMinMs: 3e3 });
      if (!changedResetData) throw new Error("\u8001\u65FA\u94FA\u7B2C\u4E00\u9875\u52A0\u8F7D\u5B8C\u6210\u540E\u6CA1\u6709\u8BFB\u53D6\u5230\u5546\u54C1\u9875\u9762");
      await sleep(randomDelay(
        SHOP_LEGACY_PAGE_SETTLED_DELAY_MIN_MS,
        SHOP_LEGACY_PAGE_SETTLED_DELAY_MAX_MS
      ));
      const resetPlan = await waitForLegacyInteractionPlan(1);
      const resetData = await readPageSnapshot(initialLayout);
      const resetRuntime = await readRuntimeState();
      if (!resetRuntime || !resetData) throw new Error("\u8001\u65FA\u94FA\u7B2C\u4E00\u9875\u52A0\u8F7D\u5B8C\u6210\u540E\u6CA1\u6709\u8BFB\u53D6\u5230\u5546\u54C1\u9875\u9762");
      if (resetRuntime.blockedReason) throw new Error(resetRuntime.blockedReason);
      if (!sameShop(options, resetData)) throw new Error("\u9875\u9762\u5DF2\u5207\u6362\u5230\u5176\u4ED6\u5E97\u94FA\uFF0C\u4E0B\u8F7D\u5DF2\u505C\u6B62");
      if (!sameCollectionScope(options, resetData)) {
        throw new Error("\u8001\u65FA\u94FA\u8FD4\u56DE\u7B2C\u4E00\u9875\u540E\u7B5B\u9009\u6761\u4EF6\u53D1\u751F\u53D8\u5316\uFF0C\u4E0B\u8F7D\u5DF2\u505C\u6B62");
      }
      if (!resetPlan || resetPlan.layout !== initialLayout) {
        throw new Error("\u8001\u65FA\u94FA\u7B2C\u4E00\u9875\u52A0\u8F7D\u540E\u6CA1\u6709\u8BC6\u522B\u5230\u5546\u54C1\u4E3B\u5217\u8868");
      }
      if (resetPlan.mode === "error") throw new Error(resetPlan.reason || "\u8001\u65FA\u94FA\u7B2C\u4E00\u9875\u52A0\u8F7D\u5F02\u5E38");
      if ((resetPlan.currentPage ?? resetData.currentPage) !== 1) {
        throw new Error("\u8001\u65FA\u94FA\u70B9\u51FB\u7B2C\u4E00\u9875\u540E\u9875\u7801\u4E0D\u6B63\u786E\uFF0C\u65E0\u6CD5\u786E\u8BA4\u5B8C\u6574\u7ED3\u679C");
      }
      products.clear();
      initialPlan = resetPlan;
      lastData = resetData;
      initialPage = 1;
      expectedTotal = expectedTotalItemCount(options, resetData);
      addProducts(products, resetData.visibleItems, 1, true);
    }
    if (initialLayout === "legacy-pagination" && initialPlan.mode !== "done" && !initialPlan.selector) {
      throw new Error("\u8001\u65FA\u94FA\u6CA1\u6709\u8BFB\u53D6\u5230\u771F\u5B9E\u7684\u4E0B\u4E00\u9875\u5165\u53E3\uFF0C\u65E0\u6CD5\u751F\u6210\u5B8C\u6574\u62A5\u8868");
    }
    const collectedPages = /* @__PURE__ */ new Set();
    if (initialLayout === "legacy-pagination") {
      addProducts(products, lastData.visibleItems, initialPage, true);
    }
    collectedPages.add(initialPage);
    if (initialLayout === "modern-scroll") {
      (0, import_plugins33.updateActionStatus)({
        phase: "running",
        message: collectionProgressMessage(products.size),
        progress: modernCollectionProgress(products.size, progressTarget2)
      });
    }
    await recognizeTaobaoShopPrices(products, attemptedPriceItemIds, {
      layout: initialLayout === "legacy-pagination" ? "legacy-pagination" : "modern-scroll",
      ...initialLayout === "legacy-pagination" ? { itemIds: (lastData.visibleItems ?? []).map((item) => item.itemId) } : {}
    });
    let noNewRounds = 0;
    let completedSteps = 0;
    let stopReason = currentResultIsComplete ? "\u9875\u9762\u660E\u786E\u63D0\u793A\u6CA1\u6709\u66F4\u591A\u5546\u54C1" : products.size >= options.autoLoadLimit ? initialLayout === "modern-scroll" ? `\u5DF2\u53D6\u5F97\u524D ${options.autoLoadLimit} \u6761\u5546\u54C1` : `\u5DF2\u8FBE\u5230\u81EA\u52A8\u52A0\u8F7D\u4E0A\u9650 ${options.autoLoadLimit} \u6761` : "";
    const diagnostics = [
      initialLayout === "legacy-pagination" ? "collector:legacy-page-navigation" : "collector:cdp-ui",
      `layout:${initialLayout}`
    ];
    if (currentResultIsComplete) diagnostics.push("modern-scroll:initial-complete:explicit-marker-and-total");
    if (!currentResultIsComplete && products.size >= options.autoLoadLimit) {
      diagnostics.push(`auto-load-limit:initial:${options.autoLoadLimit}`);
    }
    if (initialLayout === "legacy-pagination") {
      const displayedTotalPages = initialPlan.totalPagesVerified === true ? initialPlan.totalPages : void 0;
      (0, import_plugins33.updateActionStatus)({
        phase: "running",
        message: collectionProgressMessage(products.size, initialPage, displayedTotalPages),
        progress: legacyCollectionProgress(
          initialPage,
          initialPlan.totalPages,
          initialPlan.totalPagesVerified,
          completedSteps,
          options.maxSteps
        )
      });
    }
    while (!stopReason && completedSteps < options.maxSteps) {
      const runtime = await readRuntimeState();
      if (!runtime) throw new Error("\u5F53\u524D\u5E97\u94FA\u9875\u9762\u6682\u65F6\u4E0D\u53EF\u8BFB\u53D6\uFF0C\u4E0B\u8F7D\u5DF2\u505C\u6B62");
      if (runtime.blockedReason) throw new Error(runtime.blockedReason);
      if (!isTaobaoShopRuntimeLocation(runtime)) {
        throw new Error("\u9875\u9762\u5DF2\u79BB\u5F00\u5E97\u94FA\uFF0C\u4E0B\u8F7D\u5DF2\u505C\u6B62");
      }
      if (initialLayout === "legacy-pagination") {
        const plan2 = initialPlan;
        if (!plan2) throw new Error("\u6CA1\u6709\u8BC6\u522B\u5230\u8001\u65FA\u94FA\u5206\u9875\u72B6\u6001");
        if (plan2.layout !== initialLayout) throw new Error("\u5E97\u94FA\u9875\u9762\u6A21\u677F\u5728\u4E0B\u8F7D\u8FC7\u7A0B\u4E2D\u53D1\u751F\u53D8\u5316\uFF0C\u65E0\u6CD5\u786E\u8BA4\u5B8C\u6574\u7ED3\u679C");
        if (plan2.mode === "error") throw new Error(plan2.reason || "\u6CA1\u6709\u8BC6\u522B\u5230\u8001\u65FA\u94FA\u4E0B\u4E00\u9875\uFF0C\u65E0\u6CD5\u751F\u6210\u5B8C\u6574\u62A5\u8868");
        if (plan2.mode === "done") {
          assertLegacyCompletionConfirmed(initialLayout, plan2);
          stopReason = plan2.reason || "\u8001\u65FA\u94FA\u5DF2\u5230\u6700\u540E\u4E00\u9875";
          break;
        }
        if (plan2.mode !== "click" || !plan2.selector) {
          throw new Error("\u8001\u65FA\u94FA\u6CA1\u6709\u8BFB\u53D6\u5230\u771F\u5B9E\u7684\u4E0B\u4E00\u9875\u5165\u53E3\uFF0C\u65E0\u6CD5\u751F\u6210\u5B8C\u6574\u62A5\u8868");
        }
        const currentPage = plan2.currentPage ?? initialPage + completedSteps;
        const targetPage = plan2.targetPage ?? currentPage + 1;
        if (targetPage !== currentPage + 1) {
          throw new Error("\u8001\u65FA\u94FA\u4E0B\u4E00\u9875\u76EE\u6807\u6CA1\u6709\u6309\u9875\u7801\u9012\u589E\uFF0C\u4E0B\u8F7D\u5DF2\u505C\u6B62");
        }
        if (plan2.totalPagesVerified === true && plan2.totalPages != null && targetPage > plan2.totalPages) {
          throw new Error("\u8001\u65FA\u94FA\u5206\u9875\u9875\u7801\u4E0E\u4E0B\u4E00\u9875\u72B6\u6001\u4E0D\u4E00\u81F4\uFF0C\u65E0\u6CD5\u786E\u8BA4\u5B8C\u6574\u7ED3\u679C");
        }
        const beforeSignature2 = snapshotSignature(lastData);
        const navigation = import_plugins33.browser.waitForNavigation({ timeoutMs: 3e4 });
        void navigation.catch(() => void 0);
        await sleep(120);
        await performInteraction(plan2, runtime.href);
        const changedNextData = await waitForStableShopSnapshot(initialLayout, beforeSignature2, {
          settled: true,
          blockedReason: "",
          readError: ""
        }, { changedMinMs: 0, unchangedMinMs: 3e3 });
        if (!changedNextData) throw new Error("\u8001\u65FA\u94FA\u4E0B\u4E00\u9875\u52A0\u8F7D\u5B8C\u6210\u540E\u6CA1\u6709\u8BFB\u53D6\u5230\u5546\u54C1\u9875\u9762");
        await sleep(randomDelay(
          SHOP_LEGACY_PAGE_SETTLED_DELAY_MIN_MS,
          SHOP_LEGACY_PAGE_SETTLED_DELAY_MAX_MS
        ));
        const nextPlan = await waitForLegacyInteractionPlan(targetPage);
        const nextData2 = await readPageSnapshot(initialLayout);
        const nextRuntime = await readRuntimeState();
        if (!nextRuntime || !nextData2) throw new Error("\u8001\u65FA\u94FA\u4E0B\u4E00\u9875\u52A0\u8F7D\u5B8C\u6210\u540E\u6CA1\u6709\u8BFB\u53D6\u5230\u5546\u54C1\u9875\u9762");
        if (nextRuntime.blockedReason) throw new Error(nextRuntime.blockedReason);
        if (!sameShop(options, nextData2)) throw new Error("\u9875\u9762\u5DF2\u5207\u6362\u5230\u5176\u4ED6\u5E97\u94FA\uFF0C\u4E0B\u8F7D\u5DF2\u505C\u6B62");
        if (!sameCollectionScope(options, nextData2)) {
          throw new Error("\u8001\u65FA\u94FA\u7FFB\u9875\u540E\u7B5B\u9009\u6761\u4EF6\u53D1\u751F\u53D8\u5316\uFF0C\u4E0B\u8F7D\u5DF2\u505C\u6B62");
        }
        if (!nextPlan || nextPlan.layout !== initialLayout) {
          throw new Error("\u8001\u65FA\u94FA\u4E0B\u4E00\u9875\u52A0\u8F7D\u540E\u6CA1\u6709\u8BC6\u522B\u5230\u5546\u54C1\u4E3B\u5217\u8868");
        }
        if (nextPlan.mode === "error") throw new Error(nextPlan.reason || "\u8001\u65FA\u94FA\u4E0B\u4E00\u9875\u52A0\u8F7D\u5F02\u5E38");
        if ((nextPlan.currentPage ?? nextData2.currentPage) !== targetPage) {
          throw new Error("\u8001\u65FA\u94FA\u4E0B\u4E00\u9875\u52A0\u8F7D\u540E\u7684\u9875\u7801\u4E0D\u6B63\u786E\uFF0C\u65E0\u6CD5\u786E\u8BA4\u5B8C\u6574\u7ED3\u679C");
        }
        const added2 = addProducts(products, nextData2.visibleItems, targetPage, true);
        if (!added2) throw new Error("\u8001\u65FA\u94FA\u4E0B\u4E00\u9875\u6CA1\u6709\u65B0\u589E\u5546\u54C1\uFF0C\u65E0\u6CD5\u786E\u8BA4\u5B8C\u6574\u7ED3\u679C");
        await recognizeTaobaoShopPrices(products, attemptedPriceItemIds, {
          layout: "legacy-pagination",
          itemIds: (nextData2.visibleItems ?? []).map((item) => item.itemId)
        });
        collectedPages.add(targetPage);
        completedSteps += 1;
        lastData = nextData2;
        initialPlan = nextPlan;
        diagnostics.push(`legacy-navigation:page=${targetPage}:items=${nextData2.visibleItems?.length ?? 0}:added=${added2}`);
        const displayedTotalPages = nextPlan.totalPagesVerified === true ? nextPlan.totalPages : void 0;
        (0, import_plugins33.updateActionStatus)({
          phase: "running",
          message: collectionProgressMessage(products.size, targetPage, displayedTotalPages),
          progress: legacyCollectionProgress(
            targetPage,
            nextPlan.totalPages,
            nextPlan.totalPagesVerified,
            completedSteps,
            options.maxSteps
          )
        });
        if (products.size >= options.autoLoadLimit) {
          stopReason = `\u5DF2\u8FBE\u5230\u81EA\u52A8\u52A0\u8F7D\u4E0A\u9650 ${options.autoLoadLimit} \u6761`;
          diagnostics.push(`auto-load-limit:after-step:${options.autoLoadLimit}`);
          break;
        }
        if (nextPlan.mode === "done") {
          assertLegacyCompletionConfirmed(initialLayout, nextPlan);
          stopReason = nextPlan.reason || "\u8001\u65FA\u94FA\u5DF2\u5230\u6700\u540E\u4E00\u9875";
          break;
        }
        continue;
      }
      const plan = await readInteractionPlan(initialLayout);
      if (!plan) throw new Error("\u6CA1\u6709\u8BC6\u522B\u5230\u5E97\u94FA\u5206\u9875\u6216\u6EDA\u52A8\u72B6\u6001");
      if (plan.mode === "error") throw new Error(plan.reason || "\u6CA1\u6709\u8BC6\u522B\u5230\u5E97\u94FA\u4E0B\u4E00\u9875\uFF0C\u65E0\u6CD5\u751F\u6210\u5B8C\u6574\u62A5\u8868");
      if (plan.layout !== initialLayout) throw new Error("\u5E97\u94FA\u9875\u9762\u6A21\u677F\u5728\u4E0B\u8F7D\u8FC7\u7A0B\u4E2D\u53D1\u751F\u53D8\u5316\uFF0C\u65E0\u6CD5\u786E\u8BA4\u5B8C\u6574\u7ED3\u679C");
      if (initialLayout === "modern-scroll" && modernScrollHasExplicitEnd(toModernScrollPosition(plan))) {
        stopReason = "\u9875\u9762\u660E\u786E\u63D0\u793A\u6CA1\u6709\u66F4\u591A\u5546\u54C1";
        diagnostics.push("modern-scroll:bottom-confirmed:explicit-marker");
        break;
      }
      if (plan.mode === "done") {
        assertLegacyCompletionConfirmed(initialLayout, plan);
        stopReason = plan.reason || "\u9875\u9762\u6CA1\u6709\u66F4\u591A\u5546\u54C1";
        break;
      }
      const beforeSignature = snapshotSignature(lastData);
      const isModernScroll = initialLayout === "modern-scroll" && plan.mode === "scroll";
      const isBottomConfirmation = isModernScroll && plan.atBottom === true;
      const responseTimeoutMs = isBottomConfirmation ? SHOP_BOTTOM_RESPONSE_TIMEOUT_MS : isModernScroll ? SHOP_SCROLL_RESPONSE_TIMEOUT_MS : SHOP_RESPONSE_TIMEOUT_MS;
      const receipt = startResponseReceipt(
        plan,
        options,
        responseTimeoutMs
      );
      const stepNumber = completedSteps + 1;
      await sleep(120);
      await performInteraction(plan, runtime.href);
      let nextData = await waitForStableShopSnapshot(
        initialLayout,
        beforeSignature,
        receipt.state,
        isBottomConfirmation ? { timeoutMs: SHOP_BOTTOM_STABLE_TIMEOUT_MS, changedMinMs: 1200, unchangedMinMs: 3e3 } : {}
      );
      await receipt.task;
      if (receipt.state.blockedReason) throw new Error(receipt.state.blockedReason);
      nextData = await readPageSnapshot(initialLayout);
      if (!nextData) throw new Error("\u9875\u9762\u5546\u54C1\u52A0\u8F7D\u672A\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
      if (nextData && !sameShop(options, nextData)) throw new Error("\u9875\u9762\u5DF2\u5207\u6362\u5230\u5176\u4ED6\u5E97\u94FA\uFF0C\u4E0B\u8F7D\u5DF2\u505C\u6B62");
      if (nextData && !sameCollectionScope(options, nextData)) {
        throw new Error("\u4E0B\u8F7D\u8FC7\u7A0B\u4E2D\u7B5B\u9009\u6761\u4EF6\u53D1\u751F\u53D8\u5316\uFF0C\u5DF2\u505C\u6B62\u5408\u5E76\u4E0D\u540C\u5546\u54C1\u7ED3\u679C");
      }
      const pageSettledAt = Date.now();
      const reportedPage = nextData?.currentPage ?? plan.currentPage;
      const usesVirtualPage = plan.mode === "scroll" || /加载|更多/.test(plan.label || "");
      const sourcePage = usesVirtualPage ? initialPage + stepNumber : plan.mode === "click" ? (plan.currentPage ?? initialPage + completedSteps) + 1 : reportedPage ?? initialPage + stepNumber;
      const added = addProducts(products, nextData?.visibleItems, sourcePage, false, options.autoLoadLimit);
      if (nextData) expectedTotal = expectedTotalItemCount(options, nextData) ?? expectedTotal;
      const changed = Boolean(snapshotSignature(nextData) && snapshotSignature(nextData) !== beforeSignature);
      const afterScrollPlan = isModernScroll ? await readInteractionPlan(initialLayout) : null;
      if (afterScrollPlan && afterScrollPlan.layout !== initialLayout) {
        throw new Error("\u5E97\u94FA\u9875\u9762\u6A21\u677F\u5728\u4E0B\u8F7D\u8FC7\u7A0B\u4E2D\u53D1\u751F\u53D8\u5316\uFF0C\u65E0\u6CD5\u786E\u8BA4\u5B8C\u6574\u7ED3\u679C");
      }
      if (receipt.state.readError && !changed && added === 0 && !isModernScroll) {
        throw new Error("\u9875\u9762\u5546\u54C1\u52A0\u8F7D\u672A\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
      }
      collectedPages.add(sourcePage);
      completedSteps += 1;
      lastData = nextData ?? lastData;
      (0, import_plugins33.updateActionStatus)({
        phase: "running",
        message: collectionProgressMessage(products.size),
        progress: modernCollectionProgress(products.size, progressTarget2)
      });
      await recognizeTaobaoShopPrices(products, attemptedPriceItemIds);
      if (products.size >= options.autoLoadLimit) {
        stopReason = initialLayout === "modern-scroll" ? `\u5DF2\u53D6\u5F97\u524D ${options.autoLoadLimit} \u6761\u5546\u54C1` : `\u5DF2\u8FBE\u5230\u81EA\u52A8\u52A0\u8F7D\u4E0A\u9650 ${options.autoLoadLimit} \u6761`;
        diagnostics.push(`auto-load-limit:after-step:${options.autoLoadLimit}`);
        break;
      }
      const modernPlan = toModernScrollPosition(plan);
      const modernDecision = isModernScroll && modernPlan ? decideModernScrollStep({
        before: modernPlan,
        after: toModernScrollPosition(afterScrollPlan),
        addedCount: added,
        snapshotChanged: changed,
        consecutiveStalls: noNewRounds + (added > 0 ? 0 : 1)
      }) : null;
      const modernScrollAdvanced2 = modernDecision?.scrollAdvanced === true;
      noNewRounds = added > 0 || changed || modernScrollAdvanced2 ? 0 : noNewRounds + 1;
      diagnostics.push(`step:${completedSteps}:${plan.mode}:page=${sourcePage}:added=${added}`);
      if (receipt.state.readError) diagnostics.push(`receipt:fallback-dom:${receipt.state.readError.slice(0, 160)}`);
      if (modernDecision?.kind === "error") throw new Error(modernDecision.message);
      if (modernDecision?.kind === "complete") {
        stopReason = modernDecision.reason;
        diagnostics.push("modern-scroll:bottom-confirmed:explicit-marker");
        break;
      }
      if (!isModernScroll && noNewRounds >= 2) {
        const finalPlan = await readInteractionPlan(initialLayout);
        if (finalPlan?.mode === "done") {
          assertLegacyCompletionConfirmed(initialLayout, finalPlan);
          stopReason = finalPlan.reason || "\u9875\u9762\u6CA1\u6709\u66F4\u591A\u5546\u54C1";
          break;
        }
        throw new Error("\u8FDE\u7EED\u4E24\u6B21\u52A0\u8F7D\u6CA1\u6709\u65B0\u589E\u5546\u54C1\uFF0C\u4F46\u9875\u9762\u4ECD\u663E\u793A\u53EF\u4EE5\u7EE7\u7EED\u52A0\u8F7D\uFF0C\u65E0\u6CD5\u786E\u8BA4\u5B8C\u6574\u7ED3\u679C");
      }
      if (completedSteps >= options.maxSteps) {
        const finalPlan = afterScrollPlan ?? await readInteractionPlan(initialLayout);
        if (!finalPlan) {
          throw new Error("\u6CA1\u6709\u8BC6\u522B\u5230\u5E97\u94FA\u5206\u9875\u6216\u6EDA\u52A8\u72B6\u6001\uFF0C\u65E0\u6CD5\u786E\u8BA4\u5B8C\u6574\u7ED3\u679C");
        }
        if (finalPlan.layout !== initialLayout) {
          throw new Error("\u5E97\u94FA\u9875\u9762\u6A21\u677F\u5728\u4E0B\u8F7D\u8FC7\u7A0B\u4E2D\u53D1\u751F\u53D8\u5316\uFF0C\u65E0\u6CD5\u786E\u8BA4\u5B8C\u6574\u7ED3\u679C");
        }
        if (finalPlan.mode === "done") {
          assertLegacyCompletionConfirmed(initialLayout, finalPlan);
          stopReason = finalPlan.reason || "\u9875\u9762\u6CA1\u6709\u66F4\u591A\u5546\u54C1";
          break;
        }
        throw new Error(`\u5DF2\u8FBE\u5230\u5355\u6B21\u52A0\u8F7D\u4E0A\u9650 ${options.maxSteps}\uFF0C\u9875\u9762\u4ECD\u53EF\u7EE7\u7EED\u52A0\u8F7D\uFF0C\u672A\u751F\u6210\u4E0D\u5B8C\u6574\u62A5\u8868`);
      }
      const delayMs = isBottomConfirmation ? SHOP_BOTTOM_RETRY_DELAY_MS : randomDelay(options.delayMinMs, options.delayMaxMs);
      const remainingDelayMs = remainingTaobaoShopCollectDelay(delayMs, Date.now() - pageSettledAt);
      if (remainingDelayMs > 0) await sleep(remainingDelayMs);
    }
    if (!stopReason && completedSteps >= options.maxSteps) {
      throw new Error(`\u5DF2\u8FBE\u5230\u5355\u6B21\u52A0\u8F7D\u4E0A\u9650 ${options.maxSteps}\uFF0C\u672A\u751F\u6210\u4E0D\u5B8C\u6574\u62A5\u8868`);
    }
    if (!products.size) {
      const explicitlyEmpty = initialPlan.emptyResult === true || lastData.diagnostics?.includes("empty:true") === true;
      if (explicitlyEmpty) {
        const message2 = "\u5F53\u524D\u5E97\u94FA\u7B5B\u9009\u6761\u4EF6\u4E0B\u6CA1\u6709\u5546\u54C1";
        (0, import_plugins33.updateActionStatus)({ phase: "error", message: message2, progress: 0 });
        return {
          status: "error",
          runId,
          errorCode: "TAOBAO_SHOP_NO_DATA",
          message: message2
        };
      }
      const message = initialLayout === "modern-scroll" && lastData.diagnostics?.includes("source-mismatch:true") ? "\u9875\u9762\u5546\u54C1\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5" : "\u9875\u9762\u5DF2\u52A0\u8F7D\uFF0C\u4F46\u6CA1\u6709\u8BFB\u53D6\u5230\u5546\u54C1\u4E3B\u5217\u8868\u6570\u636E";
      (0, import_plugins33.updateActionStatus)({ phase: "error", message, progress: 0 });
      return { status: "error", runId, errorCode: "TAOBAO_SHOP_COLLECT_EMPTY", message };
    }
    const countNotice = initialLayout === "modern-scroll" && options.downloadLimit !== "all" ? "" : collectionCountNotice(expectedTotal, products.size);
    if (countNotice) diagnostics.push(`count-mismatch:expected=${expectedTotal}:actual=${products.size}`);
    if (initialLayout === "modern-scroll") {
      await recognizeTaobaoShopPrices(products, attemptedPriceItemIds);
    }
    const missingPriceCount = Array.from(products.values()).filter((item) => item.price == null).length;
    diagnostics.push(`prices:recognized=${products.size - missingPriceCount}:missing=${missingPriceCount}`);
    if (initialLayout === "legacy-pagination" && missingPriceCount === products.size) {
      throw new Error("\u5546\u54C1\u5217\u8868\u5DF2\u8BFB\u53D6\uFF0C\u4F46\u6CA1\u6709\u4ECE\u8001\u65FA\u94FA\u9875\u9762\u4EF7\u683C\u8282\u70B9\u8BC6\u522B\u51FA\u4EF7\u683C\uFF0C\u672A\u751F\u6210\u4EF7\u683C\u4E3A\u7A7A\u7684\u62A5\u8868");
    }
    diagnostics.push(`stop:${stopReason || "completed"}`, `count:${products.size}`);
    (0, import_plugins33.updateActionStatus)({
      phase: "running",
      message: collectionProgressMessage(products.size),
      progress: 92
    });
    const snapshot = buildCollectedSnapshot(options, lastData, products, collectedPages);
    const saved = await saveTaobaoShopSnapshotForSidePanelAction({
      options: {
        ...snapshot,
        kind: "current-products",
        downloadLimit: initialLayout === "modern-scroll" ? options.downloadLimit : void 0
      },
      tabId: input.tabId,
      resourceId: input.resourceId ?? (scope === "all" ? "taobao-shop:all-products" : "taobao-shop:current-products"),
      url: input.url
    });
    if (saved.status !== "done") return saved;
    return {
      ...saved,
      message: countNotice || saved.message,
      context: {
        ...saved.context ?? {},
        collectedCount: products.size,
        expectedTotal: expectedTotal ?? null,
        countMismatch: Boolean(countNotice),
        countNotice: countNotice || null,
        completedSteps,
        stopReason: stopReason || "completed",
        source: initialLayout === "legacy-pagination" ? "legacy-page-navigation" : "cdp-ui",
        diagnostics
      }
    };
  } catch (err) {
    const failure = collectionError(err);
    (0, import_plugins33.updateActionStatus)({ phase: "error", message: failure.message, progress: 0 });
    return { status: "error", runId, ...failure };
  } finally {
    activeCollections.delete(key);
  }
}

// packages/tx/taobao/shop/category-layout.ts
var import_plugins34 = require("@dabi/plugins");
var TAOBAO_SHOP_CATEGORY_LAYOUT_RESOURCE_ID = "taobao-shop:category-layout";
var TAOBAO_SHOP_EXPORT_CATEGORY_LAYOUT_CAPABILITY = "taobao.shop.exportCategoryLayout";
var TAOBAO_SHOP_CATEGORY_LAYOUT_TITLE = "\u5E97\u94FA\u54C1\u7C7B\u5E03\u5C40";
var CATEGORY_LAYOUT_REQUEST_TIMEOUT_MS = 65e3;
function asRecord10(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function rawCell(record6, key, fallback = "") {
  const value = record6?.[key];
  if (value == null) return fallback;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}
function percentCell(record6, key) {
  const value = rawCell(record6, key);
  if (typeof value !== "string" && typeof value !== "number") return value;
  if (typeof value === "string" && (!value.trim() || value.trim().endsWith("%"))) return value;
  const number = typeof value === "number" ? value : Number(value.trim());
  return Number.isFinite(number) ? `${(number * 100).toFixed(2)}%` : value;
}
function responseContent(raw) {
  const record6 = asRecord10(raw);
  if (!record6 || typeof record6.code !== "number") return raw;
  if (record6.code !== 0) return null;
  return "data" in record6 ? record6.data : record6.content;
}
function normalizeTaobaoShopCategoryLayoutResponse(raw) {
  const content = responseContent(raw);
  if (Array.isArray(content)) return content.map(asRecord10).filter((row) => Boolean(row));
  const record6 = asRecord10(content);
  const rows = Array.isArray(record6?.shopInfoVoList) ? record6.shopInfoVoList : [];
  return rows.map(asRecord10).filter((row) => Boolean(row));
}
function categoryRecords(shop) {
  const source = Array.isArray(shop.rankedCategoryList) ? shop.rankedCategoryList : Array.isArray(shop.categoryVoList) ? shop.categoryVoList : [];
  return source.map(asRecord10).filter((row) => Boolean(row));
}
var SHOP_OVERVIEW_HEADERS = [
  "\u5E97\u94FAID",
  "\u5356\u5BB6ID",
  "\u5E97\u94FA\u540D\u79F0",
  "\u5E97\u94FA\u7C7B\u578B",
  "\u5E97\u94FA\u6240\u5728\u5730",
  "\u6570\u636E\u6708\u4EFD",
  "\u5E97\u94FA\u94FE\u63A5",
  "\u5E97\u94FA\u56FE\u7247",
  "\u4E0A\u699C\u4E00\u7EA7\u7C7B\u76EE\u6570",
  "\u4E0A\u699C\u53F6\u5B50\u7C7B\u76EE\u6570",
  "\u4E0A\u699C\u7C7B\u76EE\u9500\u552E\u989D\u5408\u8BA1"
];
var CATEGORY_DETAIL_HEADERS = [
  "\u4E0A\u699C\u5E8F\u53F7",
  "\u6570\u636E\u6708\u4EFD",
  "\u7C7B\u76EE",
  "\u7C7B\u76EE\u6392\u540D",
  "\u7C7B\u76EE\u5546\u54C1\u6570",
  "\u6240\u5728\u7C7B\u76EE\u5927\u76D8\u9500\u552E\u989D",
  "\u5E97\u94FA\u7C7B\u76EE\u5E02\u573A\u4EFD\u989D",
  "\u7C7B\u76EE\u9500\u552E\u989D",
  "\u9500\u552E\u989D\u73AF\u6BD4",
  "\u9500\u552E\u989D\u540C\u6BD4",
  "\u9884\u4F30\u9500\u552E\u989D\u533A\u95F4",
  "\u9500\u552E\u989D\u533A\u95F4",
  "\u8BBF\u5BA2\u6570",
  "\u9884\u4F30\u8BBF\u5BA2\u6570\u533A\u95F4",
  "\u8BBF\u5BA2\u6570\u533A\u95F4",
  "\u5BA2\u5355\u4EF7",
  "\u5355\u94FE\u63A5\u9500\u552E\u989D",
  "UV\u4EF7\u503C",
  "\u652F\u4ED8\u4E70\u5BB6\u6570",
  "\u652F\u4ED8\u8F6C\u5316\u7387"
];
var CATEGORY_LAYOUT_COLUMN_COUNT = Math.max(SHOP_OVERVIEW_HEADERS.length, CATEGORY_DETAIL_HEADERS.length);
function sectionRow(values) {
  return Object.fromEntries(Array.from({ length: CATEGORY_LAYOUT_COLUMN_COUNT }, (_, index) => [
    `column${index}`,
    values[index] ?? ""
  ]));
}
function buildTaobaoShopCategoryLayoutCsvTable(input) {
  const shops = normalizeTaobaoShopCategoryLayoutResponse(input.responseBody);
  const shop = shops.find((item) => text(item.shopName) === input.shopName) ?? shops[0];
  if (!shop) return null;
  const categories = categoryRecords(shop);
  const rows = [
    sectionRow(SHOP_OVERVIEW_HEADERS),
    sectionRow([
      input.shopId,
      rawCell(shop, "shopId"),
      rawCell(shop, "shopName", input.shopName),
      rawCell(shop, "shopType"),
      rawCell(shop, "shopRegion"),
      rawCell(shop, "month"),
      rawCell(shop, "shopLink"),
      rawCell(shop, "shopUrl"),
      rawCell(shop, "goodsCategoryCount"),
      rawCell(shop, "categoryLinkCount"),
      rawCell(shop, "saleAmount")
    ]),
    sectionRow([]),
    sectionRow(CATEGORY_DETAIL_HEADERS),
    ...categories.map((category, index) => sectionRow([
      index + 1,
      rawCell(shop, "month"),
      rawCell(category, "cateFullName"),
      rawCell(category, "cateRank"),
      rawCell(category, "linkCount"),
      rawCell(category, "cateGmv"),
      percentCell(category, "scfe"),
      rawCell(category, "gmv"),
      percentCell(category, "cateGmvGrow"),
      percentCell(category, "cateGmvYoYGrow"),
      rawCell(category, "gmvqj"),
      rawCell(category, "gmvqj2"),
      rawCell(category, "visitor"),
      rawCell(category, "visitorqj"),
      rawCell(category, "visitorqj2"),
      rawCell(category, "unitPrice"),
      rawCell(category, "ljxl"),
      rawCell(category, "uv"),
      rawCell(category, "zfmjs"),
      percentCell(category, "conversionRate")
    ]))
  ];
  return {
    fileName: `${input.shopName}_${TAOBAO_SHOP_CATEGORY_LAYOUT_TITLE}.csv`,
    columns: Array.from({ length: CATEGORY_LAYOUT_COLUMN_COUNT }, (_, index) => ({
      key: `column${index}`,
      header: ""
    })),
    rows
  };
}
function taobaoShopCategoryLayoutActionPayload(data) {
  const shopId = text(data.shopId);
  const shopName = text(data.shopName);
  return shopId && shopName ? { shopId, shopName } : null;
}
function normalizeActionPayload(payload) {
  const record6 = asRecord10(payload);
  const shopId = text(record6?.shopId);
  const shopName = text(record6?.shopName);
  return shopId && shopName ? { shopId, shopName } : null;
}
var runTaobaoShopCategoryLayoutAction = async (context) => {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  if (context.capability !== TAOBAO_SHOP_EXPORT_CATEGORY_LAYOUT_CAPABILITY) {
    return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u7684\u5E97\u94FA\u54C1\u7C7B\u5E03\u5C40\u52A8\u4F5C" };
  }
  const payload = normalizeActionPayload(context.payload);
  if (!payload) {
    return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u5E97\u94FA ID \u6216\u5B8C\u6574\u5E97\u94FA\u540D\u79F0" };
  }
  const response = await (0, import_plugins34.requestAPI)({
    url: "/blacktech/category-layout/shop-info",
    method: "POST",
    body: { shopName: payload.shopName },
    timeoutMs: CATEGORY_LAYOUT_REQUEST_TIMEOUT_MS
  });
  if (!response.ok) {
    const noRanking = response.status === 40401;
    return {
      status: "error",
      runId,
      errorCode: noRanking ? "NO_DATA" : "REQUEST_FAILED",
      message: noRanking ? "\u8BE5\u5E97\u94FA\u6682\u672A\u4E0A\u699C" : taobaoDataRequestFailureMessage(response, "\u5E97\u94FA\u54C1\u7C7B\u5E03\u5C40\u67E5\u8BE2\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5")
    };
  }
  const table = buildTaobaoShopCategoryLayoutCsvTable({
    ...payload,
    responseBody: response.body
  });
  if (!table) {
    return { status: "error", runId, errorCode: "NO_DATA", message: "\u6682\u672A\u83B7\u53D6\u5230\u5E97\u94FA\u54C1\u7C7B\u5E03\u5C40\u6570\u636E" };
  }
  const categoryCount = Math.max(0, table.rows.length - 4);
  const outputPath = taobaoShopDownloadPath(payload);
  if (!outputPath) {
    return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u65E0\u6CD5\u786E\u5B9A\u5E97\u94FA\u62A5\u8868\u4FDD\u5B58\u76EE\u5F55" };
  }
  const saved = await (0, import_plugins34.saveCSV)({
    path: outputPath,
    tables: [table],
    resourceCacheMetadata: {
      kind: "category-layout",
      shopId: payload.shopId,
      shopName: payload.shopName,
      count: categoryCount,
      shopCount: 1,
      categoryCount
    }
  });
  if (!saved.ok || !saved.saved.length) {
    return { status: "error", runId, errorCode: "SAVE_FAILED", message: saved.message || "\u5E97\u94FA\u54C1\u7C7B\u5E03\u5C40 CSV \u4FDD\u5B58\u5931\u8D25" };
  }
  return {
    status: "done",
    runId,
    count: categoryCount,
    collectedCount: categoryCount,
    message: `\u5DF2\u5BFC\u51FA\u5E97\u94FA\u54C1\u7C7B\u5E03\u5C40\uFF0C\u5305\u542B ${categoryCount} \u6761\u4E0A\u699C\u7C7B\u76EE\u660E\u7EC6`,
    outputFiles: saved.saved.map((file) => file.path),
    dataDir: saved.dataDir,
    fileIds: saved.saved.map((file) => file.fileId).filter(Boolean),
    context: {
      shopCategoryLayout: {
        shopId: payload.shopId,
        shopName: payload.shopName,
        rowCount: categoryCount
      }
    }
  };
};

// packages/tx/taobao/shop/action-handler.ts
function snapshotKindForCapability2(capability) {
  if (capability === "taobao.shop.exportProfile") return "profile";
  if (capability === "taobao.shop.downloadHomepageAssets") return "homepage-assets";
  return null;
}
function isCollectCapability(capability) {
  return capability === "taobao.shop.collectAllProducts" || capability === "taobao.shop.collectCategoryProducts" || capability === "taobao.shop.collectSearchProducts";
}
function normalizeSnapshotPayload(payload, kind) {
  if (!payload || typeof payload !== "object") return null;
  return { ...payload, kind };
}
var runTaobaoShopAction = async (context) => {
  const runId = `sidepanel-action:${context.capability}:${Date.now()}`;
  if (context.capability === TAOBAO_SHOP_EXPORT_CATEGORY_LAYOUT_CAPABILITY) {
    return runTaobaoShopCategoryLayoutAction(context);
  }
  const snapshotKind = snapshotKindForCapability2(context.capability);
  if (context.capability === "taobao.shop.probeProductsMeta") {
    return probeTaobaoShopProductsMetaForSidePanelAction({
      capability: context.capability,
      payload: context.payload,
      tabId: context.tabId ?? void 0,
      url: context.url
    });
  }
  if (snapshotKind) {
    const options = normalizeSnapshotPayload(context.payload, snapshotKind);
    if (!options) return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u5E97\u94FA\u9875\u7F13\u5B58" };
    return saveTaobaoShopSnapshotForSidePanelAction({
      options,
      tabId: context.tabId ?? void 0,
      resourceId: context.resourceId,
      url: context.url
    });
  }
  if (isCollectCapability(context.capability)) {
    return collectTaobaoShopProductsForSidePanelAction({
      capability: context.capability,
      payload: context.payload,
      tabId: context.tabId ?? void 0,
      resourceId: context.resourceId,
      url: context.url
    });
  }
  return { status: "error", runId, errorCode: "ACTION_NOT_SUPPORTED", message: "\u4E0D\u652F\u6301\u7684\u6DD8\u5B9D\u5E97\u94FA\u52A8\u4F5C" };
};

// packages/tx/taobao/shop/match.ts
function matchTaobaoShop(context) {
  return isTaobaoShopUrl(context.url) || context.pageProbePassed === true && isTaobaoShopFallbackCandidate(context.url);
}

// packages/tx/taobao/shop/legacy/viewmodel.ts
function inferTaobaoSite2(kind, url, platform) {
  if (kind === "taobao-search") return "taobao";
  if (platform === "tmall" || platform === "tmallhk") return "tmall";
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.endsWith("tmall.com") || host.endsWith("tmall.hk")) return "tmall";
  } catch {
    return "taobao";
  }
  return "taobao";
}
function taobaoShopActionMetadata(data, kind, resourceId, cacheLabel, productExportFormat = "xlsx") {
  const shopIdentity = taobaoShopSubjectId(data);
  const datasetKey = taobaoShopDatasetKey(data);
  const layoutIdentity = data.pageLayout || "unknown";
  const page = taobaoShopPage(data);
  const isCollectAction = kind === "search-products" || kind === "all-products";
  const isDataExport = kind !== "homepage-assets";
  const resourceKind = kind === "homepage-assets" ? "taobao-shop.homepage-assets" : kind === "category-layout" ? "taobao-shop.category-layout.csv" : resourceId === "taobao-shop:profile" ? "taobao-shop.profile" : productExportFormat === "csv" ? "taobao-shop.products.csv" : "taobao-shop.products.xlsx";
  const pageIdentity = isCollectAction ? "" : `:page=${page}`;
  const cacheSourceIdentity = kind === "profile" || kind === "category-layout" ? shopIdentity : `${shopIdentity}:${layoutIdentity}:${resourceId}:${kind}:${productExportFormat}:${datasetKey}${pageIdentity}`;
  const totalItemCount = taobaoShopTotalItemCount(data);
  const loadedItemCount = taobaoShopProductCount(data);
  const hasUnloadedProducts = isCollectAction && totalItemCount != null && totalItemCount > loadedItemCount;
  const readyTooltip = hasUnloadedProducts ? loadedItemCount >= 1e3 ? `\u8FD8\u6709\u5546\u54C1\u672A\u52A0\u8F7D\uFF0C\u5C06\u5BFC\u51FA\u5F53\u524D\u5DF2\u52A0\u8F7D\u7684${loadedItemCount}\u6761\u5546\u54C1` : "\u8FD8\u6709\u5546\u54C1\u672A\u52A0\u8F7D\uFF0C\u70B9\u51FB\u540E\u9ED8\u8BA4\u52A0\u8F7D\u5E76\u5BFC\u51FA\u524D1000\u6761\u5546\u54C1" : isDataExport ? "\u5BFC\u51FA\u6570\u636E" : `\u70B9\u51FB\u4E0B\u8F7D${cacheLabel}`;
  return {
    cacheResourceKind: resourceKind,
    cacheSourceIdentity,
    cacheLabel,
    readyTooltip,
    runningLabel: isDataExport ? "\u5BFC\u51FA\u4E2D" : "\u4E0B\u8F7D\u4E2D",
    runningMessage: isDataExport ? "\u6B63\u5728\u83B7\u53D6\u6570\u636E" : `\u6B63\u5728\u4E0B\u8F7D${cacheLabel}...`,
    doneLabel: "\u9884\u89C8",
    doneTooltip: isDataExport ? "\u9884\u89C8\u5BFC\u51FA\u6570\u636E" : `${cacheLabel}\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8\u7D20\u6750\u6E05\u5355`,
    errorLabel: "\u91CD\u8BD5",
    errorTooltip: isDataExport ? "\u91CD\u65B0\u5BFC\u51FA\u6570\u636E" : `\u91CD\u65B0\u4E0B\u8F7D${cacheLabel}`,
    initialProgress: 12,
    ...isCollectAction ? { blockInteraction: true } : {}
  };
}
function shopActionPayload(data, kind, _resourceId, productExportFormat = "xlsx") {
  const isFullProductsAction = kind === "all-products" || kind === "search-products";
  return {
    kind,
    shopName: data.shopName,
    shopId: data.shopId,
    sellerId: data.sellerId,
    platform: data.platform,
    shopUrl: data.shopUrl,
    fansCount: data.fansCount,
    shopTags: data.shopTags ?? [],
    scores: data.scores ?? [],
    pageType: data.pageType,
    pageLayout: data.pageLayout,
    keyword: data.keyword,
    categoryId: data.categoryId,
    categoryName: data.categoryName,
    sort: data.sort,
    priceMin: data.priceMin,
    priceMax: data.priceMax,
    filterTag: data.filterTag,
    currentPage: data.currentPage,
    startPage: kind === "profile" || kind === "homepage-assets" ? data.currentPage : 1,
    pageSize: data.pageSize,
    totalItemCount: data.totalItemCount,
    collectedPages: data.collectedPages ?? [],
    items: data.visibleItems ?? [],
    categories: data.categories ?? [],
    homepageAssets: data.homepageAssets ?? [],
    autoLoadLimit: isFullProductsAction ? 1e3 : void 0,
    maxPages: kind === "homepage-assets" ? 1 : 50,
    productExportFormat: isFullProductsAction ? productExportFormat : void 0
  };
}
function visibleResourceTitle3(title, count) {
  const value = typeof count === "number" ? Number.isFinite(count) ? String(count) : "" : count?.trim() ?? "";
  if (!value) return title;
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric === 1 ? title : `${title} x ${value}`;
}
function taobaoShopConversationScopeKey(data) {
  const scope = data.categoryName?.trim() ? { ...data, categoryId: void 0 } : data;
  return taobaoShopDatasetKey(scope);
}
function buildTaobaoShopBaseViewModel(input) {
  const data = input.data;
  const site = inferTaobaoSite2("taobao-shop", input.url, data.platform);
  const shopIdentity = taobaoShopSubjectId(data);
  const entityKey = `taobao:shop:${shopIdentity}`;
  const datasetKey = taobaoShopDatasetKey(data);
  const conversationKey = `${entityKey}:${stableHash(taobaoShopConversationScopeKey(data))}`;
  const host = taobaoShopHost(data);
  const assetCount = data.homepageAssets?.length ?? 0;
  const passiveTotalCount = taobaoShopTotalItemCount(data) ?? void 0;
  const hasPassiveTotalCount = passiveTotalCount != null;
  const showHomepageAssets = data.pageType === "home" && hasPassiveTotalCount && assetCount > 0;
  const legacyListPage = taobaoShopLegacyListPageType(data.shopUrl || input.url) !== null;
  const explicitlyEmpty = data.diagnostics?.includes("empty:true") === true;
  const canCollectProducts = !explicitlyEmpty && data.pageLayout === "legacy-pagination" && legacyListPage;
  const isSearchScope = Boolean(data.keyword);
  const isCategoryScope = !isSearchScope && Boolean(data.categoryId || data.categoryName);
  const productResourceId = isSearchScope ? "taobao-shop:search-products" : isCategoryScope ? "taobao-shop:category-products" : "taobao-shop:all-products";
  const productCsvResourceId = isSearchScope ? "taobao-shop:search-products-csv" : isCategoryScope ? "taobao-shop:category-products-csv" : "taobao-shop:all-products-csv";
  const productReferenceToken = "@\u5546\u54C1\u4FE1\u606F";
  const productReferenceLabel = "\u5546\u54C1\u4FE1\u606F";
  const productCollectCapability = isSearchScope ? "taobao.shop.collectSearchProducts" : isCategoryScope ? "taobao.shop.collectCategoryProducts" : "taobao.shop.collectAllProducts";
  const productCsvResourceTitle = "\u5546\u54C1\u4FE1\u606F";
  const productXlsxResourceTitle = "\u5546\u54C1\u4FE1\u606F\xB7\u542B\u56FE\u7247";
  const categoryLayoutPayload = taobaoShopCategoryLayoutActionPayload(data);
  const profileResourceTitle = visibleResourceTitle3("\u5E97\u94FA\u4FE1\u606F", 1);
  const homepageAssetsResourceTitle = visibleResourceTitle3("\u5E97\u94FA\u9996\u9875\u7D20\u6750", assetCount);
  const title = text(data.shopName);
  const platformLabel = data.platform === "tmallhk" ? "\u5929\u732B\u56FD\u9645" : data.platform === "tmall" ? "\u5929\u732B" : "\u6DD8\u5B9D";
  const shopImage = data.avatar || data.logo;
  const info = {
    shop: {
      name: title,
      image: shopImage ? { url: shopImage, alt: title } : void 0,
      meta: compact([
        meta("platform", "\u5E73\u53F0", platformLabel),
        data.shopId ? meta("shop-id", "\u5E97\u94FAID", data.shopId, true) : null
      ]),
      followers: taobaoShopCountText(data.fansCount) || void 0
    }
  };
  const cardResources = compact([
    resource("taobao-shop:profile", profileResourceTitle, "document", "@\u5E97\u94FA\u4FE1\u606F", [
      resourceAction(
        "export-profile",
        "export",
        "\u5BFC\u51FA\u6570\u636E",
        "taobao.shop.exportProfile",
        "\u5BFC\u51FA\u6570\u636E",
        shopActionPayload(data, "profile", "taobao-shop:profile"),
        taobaoShopActionMetadata(data, "profile", "taobao-shop:profile", "\u5E97\u94FA\u4FE1\u606F")
      )
    ], { cardActionId: "export-profile", doneAction: "preview" }),
    canCollectProducts ? resource(productCsvResourceId, productCsvResourceTitle, "data-table", productReferenceToken, [
      resourceAction(
        "collect-products-csv",
        "collect",
        "\u5BFC\u51FA\u6570\u636E",
        productCollectCapability,
        "\u5BFC\u51FA CSV",
        shopActionPayload(data, isSearchScope ? "search-products" : "all-products", productCsvResourceId, "csv"),
        taobaoShopActionMetadata(data, isSearchScope ? "search-products" : "all-products", productCsvResourceId, "\u5546\u54C1\u4FE1\u606F", "csv")
      )
    ], { cardActionId: "collect-products-csv", doneAction: "preview" }) : null,
    canCollectProducts ? resource(productResourceId, productXlsxResourceTitle, "data-table", "@\u5546\u54C1\u4FE1\u606F\xB7\u542B\u56FE\u7247", [
      resourceAction(
        "collect-products",
        "collect",
        "\u5BFC\u51FA\u6570\u636E",
        productCollectCapability,
        "\u5BFC\u51FA\u6570\u636E",
        shopActionPayload(data, isSearchScope ? "search-products" : "all-products", productResourceId, "xlsx"),
        taobaoShopActionMetadata(data, isSearchScope ? "search-products" : "all-products", productResourceId, productXlsxResourceTitle, "xlsx")
      )
    ], { cardActionId: "collect-products", doneAction: "preview" }) : null,
    categoryLayoutPayload ? resource(TAOBAO_SHOP_CATEGORY_LAYOUT_RESOURCE_ID, TAOBAO_SHOP_CATEGORY_LAYOUT_TITLE, "data-table", "@\u5E97\u94FA\u54C1\u7C7B\u5E03\u5C40", [
      resourceAction(
        "export-category-layout",
        "export",
        "\u5BFC\u51FA\u6570\u636E",
        TAOBAO_SHOP_EXPORT_CATEGORY_LAYOUT_CAPABILITY,
        "\u5BFC\u51FA\u6570\u636E",
        categoryLayoutPayload,
        taobaoShopActionMetadata(data, "category-layout", TAOBAO_SHOP_CATEGORY_LAYOUT_RESOURCE_ID, TAOBAO_SHOP_CATEGORY_LAYOUT_TITLE)
      )
    ], { cardActionId: "export-category-layout", doneAction: "preview" }) : null,
    showHomepageAssets ? resource("taobao-shop:homepage-assets", homepageAssetsResourceTitle, "data-table", "@\u5E97\u94FA\u9996\u9875\u7D20\u6750", [
      resourceAction(
        "download-homepage-assets",
        "download",
        "\u4E0B\u8F7D",
        "taobao.shop.downloadHomepageAssets",
        "\u70B9\u51FB\u4E0B\u8F7D\u9996\u9875\u7D20\u6750",
        shopActionPayload(data, "homepage-assets", "taobao-shop:homepage-assets"),
        taobaoShopActionMetadata(data, "homepage-assets", "taobao-shop:homepage-assets", "\u5E97\u94FA\u9996\u9875\u7D20\u6750")
      )
    ], { cardActionId: "download-homepage-assets", doneAction: "preview" }) : null
  ]);
  const sections = [{ kind: "resources", id: "resources", title: "\u8D44\u6E90/\u6570\u636E", resourceIds: cardResources.map((resource2) => resource2.id) }];
  return {
    schemaVersion: 1,
    ...title ? { metaInfo: { shopName: title } } : {},
    site,
    platform: "taobao-family",
    module: "tb_shop",
    pageType: "shop",
    identity: {
      key: entityKey,
      stableKey: conversationKey,
      displayKey: data.shopId || data.sellerId || host || data.shopName,
      sourceUrl: input.url,
      sourceTitle: input.title,
      entityType: "shop",
      entityId: data.shopId || data.sellerId || host || shopIdentity
    },
    scope: {
      entityKey,
      datasetKey,
      pageKey: data.currentPage ? `page=${taobaoShopPage(data)}` : void 0,
      cacheKey: `taobao:shop:${stableHash(shopIdentity)}`
    },
    refreshPolicy: defaultRefreshPolicy("taobao-shop"),
    resources: cardResources,
    card: { title: "\u5E97\u94FA\u4FE1\u606F", info, sections },
    suggestions: compact([
      canCollectProducts ? { id: "taobao-shop-products", label: "\u5206\u6790\u5546\u54C1\u7ED3\u6784", prompt: `\u5206\u6790\u8FD9\u4E2A\u5E97\u94FA\u7684\u5546\u54C1\u7ED3\u6784 ${productReferenceToken}`, requiredResources: [{ resourceId: productCsvResourceId }] } : null,
      canCollectProducts ? { id: "taobao-shop-price-sales", label: "\u62C6\u4EF7\u683C\u5E26\u548C\u9500\u91CF", prompt: `\u62C6\u89E3\u5F53\u524D\u5E97\u94FA\u4EF7\u683C\u5E26\u548C\u9500\u91CF\u5206\u5E03 ${productReferenceToken}`, requiredResources: [{ resourceId: productCsvResourceId }] } : null,
      showHomepageAssets ? { id: "taobao-shop-visual", label: "\u603B\u7ED3\u9996\u9875\u89C6\u89C9\u98CE\u683C", prompt: "\u603B\u7ED3\u5E97\u94FA\u9996\u9875\u89C6\u89C9\u98CE\u683C @\u5E97\u94FA\u9996\u9875\u7D20\u6750", requiredResources: [{ resourceId: "taobao-shop:homepage-assets" }] } : null
    ]),
    references: compact([
      { token: "@\u5E97\u94FA\u4FE1\u606F", label: "\u5E97\u94FA\u4FE1\u606F", resourceId: "taobao-shop:profile" },
      canCollectProducts ? { token: productReferenceToken, label: productReferenceLabel, resourceId: productCsvResourceId } : null,
      canCollectProducts ? { token: "@\u5546\u54C1\u4FE1\u606F\xB7\u542B\u56FE\u7247", label: productXlsxResourceTitle, resourceId: productResourceId } : null,
      categoryLayoutPayload ? { token: "@\u5E97\u94FA\u54C1\u7C7B\u5E03\u5C40", label: TAOBAO_SHOP_CATEGORY_LAYOUT_TITLE, resourceId: TAOBAO_SHOP_CATEGORY_LAYOUT_RESOURCE_ID } : null,
      showHomepageAssets ? { token: "@\u5E97\u94FA\u9996\u9875\u7D20\u6750", label: "\u5E97\u94FA\u9996\u9875\u7D20\u6750", resourceId: "taobao-shop:homepage-assets", aliases: ["@\u9996\u9875\u7D20\u6750"] } : null
    ]),
    message: buildTaobaoShopGreeting(data),
    diagnostics: data.diagnostics?.length ? { warnings: data.diagnostics } : void 0
  };
}
function buildTaobaoShopViewModel(input) {
  const viewModel = buildTaobaoShopBaseViewModel({
    data: input.data,
    url: input.url,
    title: input.title
  });
  return {
    data: input.data,
    viewModel
  };
}

// packages/tx/taobao/shop/modern/viewmodel.ts
function inferTaobaoSite3(kind, url, platform) {
  if (kind === "taobao-search") return "taobao";
  if (platform === "tmall" || platform === "tmallhk") return "tmall";
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.endsWith("tmall.com") || host.endsWith("tmall.hk")) return "tmall";
  } catch {
    return "taobao";
  }
  return "taobao";
}
function taobaoShopActionMetadata2(data, kind, resourceId, cacheLabel, productExportFormat = "xlsx") {
  const shopIdentity = taobaoShopSubjectId(data);
  const datasetKey = taobaoShopConversationScopeKey2(data);
  const layoutIdentity = data.pageLayout || "unknown";
  const page = taobaoShopPage(data);
  const isCollectAction = kind === "search-products" || kind === "all-products";
  const isDataExport = kind !== "homepage-assets";
  const resourceKind = kind === "homepage-assets" ? "taobao-shop.homepage-assets" : kind === "category-layout" ? "taobao-shop.category-layout.csv" : resourceId === "taobao-shop:profile" ? "taobao-shop.profile" : productExportFormat === "csv" ? "taobao-shop.products.csv" : "taobao-shop.products.xlsx";
  const pageIdentity = isCollectAction ? "" : `:page=${page}`;
  const cacheSourceIdentity = kind === "profile" || kind === "category-layout" ? shopIdentity : `${shopIdentity}:${layoutIdentity}:${resourceId}:${kind}:${productExportFormat}:${datasetKey}${pageIdentity}`;
  const readyTooltip = isCollectAction ? "\u9009\u62E9\u4E0B\u8F7D\u8303\u56F4" : isDataExport ? "\u5BFC\u51FA\u6570\u636E" : `\u70B9\u51FB\u4E0B\u8F7D${cacheLabel}`;
  return {
    cacheResourceKind: resourceKind,
    cacheSourceIdentity,
    cacheLabel,
    readyTooltip,
    runningLabel: isDataExport ? "\u5BFC\u51FA\u4E2D" : "\u4E0B\u8F7D\u4E2D",
    runningMessage: isDataExport ? "\u6B63\u5728\u83B7\u53D6\u6570\u636E" : `\u6B63\u5728\u4E0B\u8F7D${cacheLabel}...`,
    doneLabel: "\u9884\u89C8",
    doneTooltip: isDataExport ? "\u9884\u89C8\u5BFC\u51FA\u6570\u636E" : `${cacheLabel}\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8\u7D20\u6750\u6E05\u5355`,
    errorLabel: "\u91CD\u8BD5",
    errorTooltip: isDataExport ? "\u91CD\u65B0\u5BFC\u51FA\u6570\u636E" : `\u91CD\u65B0\u4E0B\u8F7D${cacheLabel}`,
    initialProgress: isCollectAction ? 8 : 12,
    ...isCollectAction ? { blockInteraction: true } : {}
  };
}
function shopActionPayload2(data, kind, _resourceId, productExportFormat = "xlsx") {
  const isFullProductsAction = kind === "all-products" || kind === "search-products";
  return {
    kind,
    shopName: data.shopName,
    shopId: data.shopId,
    sellerId: data.sellerId,
    platform: data.platform,
    shopUrl: data.shopUrl,
    fansCount: data.fansCount,
    shopTags: data.shopTags ?? [],
    scores: data.scores ?? [],
    pageType: data.pageType,
    pageLayout: data.pageLayout,
    keyword: data.keyword,
    categoryId: data.categoryId,
    categoryName: data.categoryName,
    sort: data.sort,
    priceMin: data.priceMin,
    priceMax: data.priceMax,
    filterTag: data.filterTag,
    currentPage: data.currentPage,
    startPage: kind === "profile" || kind === "homepage-assets" ? data.currentPage : 1,
    pageSize: data.pageSize,
    totalItemCount: data.totalItemCount,
    categories: data.categories ?? [],
    homepageAssets: data.homepageAssets ?? [],
    downloadLimit: isFullProductsAction ? taobaoShopDownloadOptions(data)[0].limit : void 0,
    maxPages: kind === "homepage-assets" ? 1 : 50,
    productExportFormat: isFullProductsAction ? productExportFormat : void 0
  };
}
function visibleResourceTitle4(title, count) {
  const value = typeof count === "number" ? Number.isFinite(count) ? String(count) : "" : count?.trim() ?? "";
  if (!value) return title;
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric === 1 ? title : `${title} x ${value}`;
}
function taobaoShopConversationScopeKey2(data) {
  const scope = data.categoryName?.trim() ? { ...data, categoryId: void 0 } : data;
  return taobaoShopDatasetKey(scope);
}
function buildTaobaoShopBaseViewModel2(input) {
  const data = input.data;
  const site = inferTaobaoSite3("taobao-shop", input.url, data.platform);
  const shopIdentity = taobaoShopSubjectId(data);
  const entityKey = `taobao:shop:${shopIdentity}`;
  const datasetKey = taobaoShopConversationScopeKey2(data);
  const conversationKey = `${entityKey}:${stableHash(taobaoShopConversationScopeKey2(data))}`;
  const host = taobaoShopHost(data);
  const assetCount = data.homepageAssets?.length ?? 0;
  const passiveTotalCount = taobaoShopTotalItemCount(data) ?? void 0;
  const hasPassiveTotalCount = passiveTotalCount != null;
  const showHomepageAssets = data.pageType === "home" && hasPassiveTotalCount && assetCount > 0;
  const explicitlyEmpty = data.diagnostics?.includes("empty:true") === true;
  const canCollectProducts = !explicitlyEmpty;
  const isSearchScope = data.pageType === "search";
  const isCategoryScope = !isSearchScope && Boolean(data.categoryId || data.categoryName);
  const productResourceId = isSearchScope ? "taobao-shop:search-products" : isCategoryScope ? "taobao-shop:category-products" : "taobao-shop:all-products";
  const productCsvResourceId = isSearchScope ? "taobao-shop:search-products-csv" : isCategoryScope ? "taobao-shop:category-products-csv" : "taobao-shop:all-products-csv";
  const productReferenceToken = "@\u5546\u54C1\u4FE1\u606F";
  const productCollectCapability = isSearchScope ? "taobao.shop.collectSearchProducts" : isCategoryScope ? "taobao.shop.collectCategoryProducts" : "taobao.shop.collectAllProducts";
  const productCsvResourceTitle = "\u5546\u54C1\u4FE1\u606F";
  const productXlsxResourceTitle = "\u5546\u54C1\u4FE1\u606F\xB7\u542B\u56FE\u7247";
  const categoryLayoutPayload = taobaoShopCategoryLayoutActionPayload(data);
  const profileResourceTitle = visibleResourceTitle4("\u5E97\u94FA\u4FE1\u606F", 1);
  const homepageAssetsResourceTitle = visibleResourceTitle4("\u5E97\u94FA\u9996\u9875\u7D20\u6750", assetCount);
  const title = text(data.shopName);
  const platformLabel = data.platform === "tmallhk" ? "\u5929\u732B\u56FD\u9645" : data.platform === "tmall" ? "\u5929\u732B" : "\u6DD8\u5B9D";
  const shopImage = data.avatar || data.logo;
  const info = {
    shop: {
      name: title,
      image: shopImage ? { url: shopImage, alt: title } : void 0,
      meta: compact([
        meta("platform", "\u5E73\u53F0", platformLabel),
        data.shopId ? meta("shop-id", "\u5E97\u94FAID", data.shopId, true) : null
      ]),
      followers: taobaoShopCountText(data.fansCount) || void 0
    }
  };
  const cardResources = compact([
    resource("taobao-shop:profile", profileResourceTitle, "document", "@\u5E97\u94FA\u4FE1\u606F", [
      resourceAction(
        "export-profile",
        "export",
        "\u5BFC\u51FA\u6570\u636E",
        "taobao.shop.exportProfile",
        "\u5BFC\u51FA\u6570\u636E",
        shopActionPayload2(data, "profile", "taobao-shop:profile"),
        taobaoShopActionMetadata2(data, "profile", "taobao-shop:profile", "\u5E97\u94FA\u4FE1\u606F")
      )
    ], { cardActionId: "export-profile", doneAction: "preview" }),
    canCollectProducts ? resource(productCsvResourceId, productCsvResourceTitle, "data-table", productReferenceToken, [
      resourceAction(
        "collect-products-csv",
        "collect",
        "\u5BFC\u51FA\u6570\u636E",
        productCollectCapability,
        "\u5BFC\u51FA CSV",
        shopActionPayload2(data, isSearchScope ? "search-products" : "all-products", productCsvResourceId, "csv"),
        taobaoShopActionMetadata2(data, isSearchScope ? "search-products" : "all-products", productCsvResourceId, "\u5546\u54C1\u4FE1\u606F", "csv")
      )
    ], { cardActionId: "collect-products-csv", doneAction: "preview" }) : null,
    canCollectProducts ? resource(productResourceId, productXlsxResourceTitle, "data-table", "@\u5546\u54C1\u4FE1\u606F\xB7\u542B\u56FE\u7247", [
      resourceAction(
        "collect-products",
        "collect",
        "\u5BFC\u51FA\u6570\u636E",
        productCollectCapability,
        "\u5BFC\u51FA\u6570\u636E",
        shopActionPayload2(data, isSearchScope ? "search-products" : "all-products", productResourceId, "xlsx"),
        taobaoShopActionMetadata2(data, isSearchScope ? "search-products" : "all-products", productResourceId, productXlsxResourceTitle, "xlsx")
      )
    ], { cardActionId: "collect-products", doneAction: "preview" }) : null,
    categoryLayoutPayload ? resource(TAOBAO_SHOP_CATEGORY_LAYOUT_RESOURCE_ID, TAOBAO_SHOP_CATEGORY_LAYOUT_TITLE, "data-table", "@\u5E97\u94FA\u54C1\u7C7B\u5E03\u5C40", [
      resourceAction(
        "export-category-layout",
        "export",
        "\u5BFC\u51FA\u6570\u636E",
        TAOBAO_SHOP_EXPORT_CATEGORY_LAYOUT_CAPABILITY,
        "\u5BFC\u51FA\u6570\u636E",
        categoryLayoutPayload,
        taobaoShopActionMetadata2(data, "category-layout", TAOBAO_SHOP_CATEGORY_LAYOUT_RESOURCE_ID, TAOBAO_SHOP_CATEGORY_LAYOUT_TITLE)
      )
    ], { cardActionId: "export-category-layout", doneAction: "preview" }) : null,
    showHomepageAssets ? resource("taobao-shop:homepage-assets", homepageAssetsResourceTitle, "data-table", "@\u5E97\u94FA\u9996\u9875\u7D20\u6750", [
      resourceAction(
        "download-homepage-assets",
        "download",
        "\u4E0B\u8F7D",
        "taobao.shop.downloadHomepageAssets",
        "\u70B9\u51FB\u4E0B\u8F7D\u9996\u9875\u7D20\u6750",
        shopActionPayload2(data, "homepage-assets", "taobao-shop:homepage-assets"),
        taobaoShopActionMetadata2(data, "homepage-assets", "taobao-shop:homepage-assets", "\u5E97\u94FA\u9996\u9875\u7D20\u6750")
      )
    ], { cardActionId: "download-homepage-assets", doneAction: "preview" }) : null
  ]);
  const loading = data.diagnostics?.some((value) => [
    "list-loading:true",
    "main-list-missing:true",
    "source-mismatch:true",
    "scope-loading:true"
  ].includes(value));
  const rangeResources = [];
  const productReferences = [];
  const visibleResourceIds = cardResources.map((card) => card.id);
  for (const card of cardResources) {
    if (card.id !== productCsvResourceId && card.id !== productResourceId) continue;
    const action = card.actions[0];
    const choices = taobaoShopDownloadOptions(data);
    const ranges = choices.map(({ limit, label }, index) => {
      const id = `${card.id}:limit=${limit}`;
      const referenceLabel = `${card.title}\xB7${label}`;
      const range = resource(id, index === 0 ? card.title : referenceLabel, card.type, `@${referenceLabel}`, [{
        ...action,
        payload: { ...action.payload, downloadLimit: limit },
        defaultState: loading ? "disabled" : "ready",
        metadata: {
          ...action.metadata,
          cacheSourceIdentity: `${action.metadata.cacheSourceIdentity}:limit=${limit}`,
          cacheLabel: referenceLabel,
          readyTooltip: choices.length === 1 ? "\u5BFC\u51FA\u5168\u90E8\u6570\u636E" : `\u5BFC\u51FA${label}\u6570\u636E`,
          doneLabel: "\u9884\u89C8",
          doneTooltip: "\u9884\u89C8\u5BFC\u51FA\u6570\u636E"
        }
      }], { ...card.metadata, doneAction: "preview" });
      range.previewable = true;
      if (!loading) productReferences.push({ token: `@${referenceLabel}`, label: referenceLabel, resourceId: id });
      return range;
    });
    const primary = ranges[0];
    if (!loading && ranges.length > 1) {
      primary.actions[0].metadata = { ...primary.actions[0].metadata, persistentOptions: true, readyTooltip: "\u9009\u62E9\u4E0B\u8F7D\u8303\u56F4" };
      primary.actions[0].options = ranges.map((range, index) => ({
        id: `download-${choices[index].limit}`,
        label: choices[index].label,
        resourceId: range.id,
        actionId: range.actions[0].id,
        payload: range.actions[0].payload
      }));
    }
    visibleResourceIds[visibleResourceIds.indexOf(card.id)] = primary.id;
    rangeResources.push(...ranges);
  }
  const defaultProductReference = productReferences.find((reference) => reference.resourceId.startsWith(`${productCsvResourceId}:`));
  const sections = [{ kind: "resources", id: "resources", title: "\u8D44\u6E90/\u6570\u636E", resourceIds: visibleResourceIds }];
  return {
    schemaVersion: 1,
    ...title ? { metaInfo: { shopName: title } } : {},
    site,
    platform: "taobao-family",
    module: "tb_shop",
    pageType: "shop",
    identity: {
      key: entityKey,
      stableKey: conversationKey,
      displayKey: data.shopId || data.sellerId || host || data.shopName,
      sourceUrl: input.url,
      sourceTitle: input.title,
      entityType: "shop",
      entityId: data.shopId || data.sellerId || host || shopIdentity
    },
    scope: {
      entityKey,
      datasetKey,
      pageKey: data.currentPage ? `page=${taobaoShopPage(data)}` : void 0,
      cacheKey: `taobao:shop:${stableHash(shopIdentity)}`
    },
    refreshPolicy: defaultRefreshPolicy("taobao-shop"),
    resources: [...cardResources, ...rangeResources],
    card: { title: "\u5E97\u94FA\u4FE1\u606F", info, sections },
    suggestions: compact([
      defaultProductReference ? { id: "taobao-shop-products", label: "\u5206\u6790\u5546\u54C1\u7ED3\u6784", prompt: `\u5206\u6790\u8FD9\u4E2A\u5E97\u94FA\u7684\u5546\u54C1\u7ED3\u6784 ${defaultProductReference.token}`, requiredResources: [{ resourceId: defaultProductReference.resourceId }] } : null,
      defaultProductReference ? { id: "taobao-shop-price-sales", label: "\u62C6\u4EF7\u683C\u5E26\u548C\u9500\u91CF", prompt: `\u62C6\u89E3\u5F53\u524D\u5E97\u94FA\u4EF7\u683C\u5E26\u548C\u9500\u91CF\u5206\u5E03 ${defaultProductReference.token}`, requiredResources: [{ resourceId: defaultProductReference.resourceId }] } : null,
      showHomepageAssets ? { id: "taobao-shop-visual", label: "\u603B\u7ED3\u9996\u9875\u89C6\u89C9\u98CE\u683C", prompt: "\u603B\u7ED3\u5E97\u94FA\u9996\u9875\u89C6\u89C9\u98CE\u683C @\u5E97\u94FA\u9996\u9875\u7D20\u6750", requiredResources: [{ resourceId: "taobao-shop:homepage-assets" }] } : null
    ]),
    references: compact([
      { token: "@\u5E97\u94FA\u4FE1\u606F", label: "\u5E97\u94FA\u4FE1\u606F", resourceId: "taobao-shop:profile" },
      ...productReferences,
      categoryLayoutPayload ? { token: "@\u5E97\u94FA\u54C1\u7C7B\u5E03\u5C40", label: TAOBAO_SHOP_CATEGORY_LAYOUT_TITLE, resourceId: TAOBAO_SHOP_CATEGORY_LAYOUT_RESOURCE_ID } : null,
      showHomepageAssets ? { token: "@\u5E97\u94FA\u9996\u9875\u7D20\u6750", label: "\u5E97\u94FA\u9996\u9875\u7D20\u6750", resourceId: "taobao-shop:homepage-assets", aliases: ["@\u9996\u9875\u7D20\u6750"] } : null
    ]),
    message: buildTaobaoShopGreeting(data),
    diagnostics: data.diagnostics?.length ? { warnings: data.diagnostics } : void 0
  };
}
function buildTaobaoShopViewModel2(input) {
  const viewModel = buildTaobaoShopBaseViewModel2({
    data: input.data,
    url: input.url,
    title: input.title
  });
  return {
    data: input.data,
    viewModel
  };
}

// packages/tx/taobao/shop/viewmodel.ts
function buildTaobaoShopViewModel3(input) {
  if (input.data.pageLayout === "modern-scroll") {
    return buildTaobaoShopViewModel2(input);
  }
  if (input.data.pageLayout === "legacy-pagination") {
    return buildTaobaoShopViewModel(input);
  }
  return buildTaobaoShopViewModel({
    ...input,
    data: {
      ...input.data,
      pageLayout: "unknown"
    }
  });
}

// packages/tx/taobao/shop/passive-observation.ts
var import_node_buffer2 = require("node:buffer");

// packages/tx/taobao/shop/modern/card-category-injection.ts
var CATEGORY_RUNTIME_KEY2 = "__openclawTaobaoShopModernCategoryUi";
var TAOBAO_SHOP_MODERN_CATEGORY_SIGNAL_PREFIX = "__openclaw_taobao_shop_modern_category_ui__:";
function buildTaobaoShopModernCategoryCardInjection(items, discoverFromDom = false) {
  return buildTaobaoSearchCategoryCardInjection(items, {
    discoverFromDom,
    surface: "shop-modern"
  });
}
function buildTaobaoShopModernCategoryCardRuntimeInstall() {
  const renderSource = buildTaobaoShopModernCategoryCardInjection(void 0, true);
  if (!renderSource) throw new Error("taobao shop category renderer is unavailable");
  return `(function(){
    try {
      var key = ${JSON.stringify(CATEGORY_RUNTIME_KEY2)};
      var previous = window[key];
      if (previous && previous.stop) previous.stop();
      var disposed = false;
      var signalPrefix = ${JSON.stringify(TAOBAO_SHOP_MODERN_CATEGORY_SIGNAL_PREFIX)};
      var lastSignalKey = '';
      var render = function(){
        if (disposed) return;
        try {
          var result = ${renderSource};
          var itemIds = result && Array.isArray(result.itemIds) ? result.itemIds : [];
          var signalKey = itemIds.join(',');
          if (signalKey && signalKey !== lastSignalKey) {
            lastSignalKey = signalKey;
            console.info(signalPrefix + JSON.stringify({ itemIds: itemIds }));
          } else if (!signalKey) {
            lastSignalKey = '';
          }
          return result;
        } catch (_) { return null; }
      };
      render();
      var timer = setInterval(render, 1000);
      window[key] = {
        stop: function(){
          disposed = true;
          clearInterval(timer);
        }
      };
      return true;
    } catch (_) {
      return false;
    }
  })()`;
}
function buildTaobaoShopModernCategoryCardRuntimeStop() {
  return `(function(){
    try {
      var key = ${JSON.stringify(CATEGORY_RUNTIME_KEY2)};
      var runtime = window[key];
      if (runtime && runtime.stop) runtime.stop();
      try { delete window[key]; } catch (_) { window[key] = null; }
      return true;
    } catch (_) {
      return false;
    }
  })()`;
}
async function injectTaobaoShopModernCategoryCards(context, items) {
  const source = buildTaobaoShopModernCategoryCardInjection(items);
  if (!source) return;
  try {
    await context.eval(source, true);
  } catch {
  }
}

// packages/tx/taobao/shop/legacy/card-category-injection.ts
var CATEGORY_RUNTIME_KEY3 = "__openclawTaobaoShopLegacyCategoryUi";
var TAOBAO_SHOP_LEGACY_CATEGORY_SIGNAL_PREFIX = "__openclaw_taobao_shop_legacy_category_ui__:";
function buildTaobaoShopLegacyCategoryCardInjection(items, discoverFromDom = false) {
  return buildTaobaoSearchCategoryCardInjection(items, {
    discoverFromDom,
    surface: "shop-legacy"
  });
}
function buildTaobaoShopLegacyCategoryCardRuntimeInstall() {
  const renderSource = buildTaobaoShopLegacyCategoryCardInjection(void 0, true);
  if (!renderSource) throw new Error("taobao legacy shop category renderer is unavailable");
  return `(function(){
    try {
      var key = ${JSON.stringify(CATEGORY_RUNTIME_KEY3)};
      var previous = window[key];
      if (previous && previous.stop) previous.stop();
      var disposed = false;
      var signalPrefix = ${JSON.stringify(TAOBAO_SHOP_LEGACY_CATEGORY_SIGNAL_PREFIX)};
      var lastSignalKey = '';
      var render = function(){
        if (disposed) return;
        try {
          var result = ${renderSource};
          var itemIds = result && Array.isArray(result.itemIds) ? result.itemIds : [];
          var signalKey = itemIds.join(',');
          if (signalKey && signalKey !== lastSignalKey) {
            lastSignalKey = signalKey;
            console.info(signalPrefix + JSON.stringify({ itemIds: itemIds }));
          } else if (!signalKey) {
            lastSignalKey = '';
          }
          return result;
        } catch (_) { return null; }
      };
      render();
      var timer = setInterval(render, 1000);
      window[key] = {
        stop: function(){
          disposed = true;
          clearInterval(timer);
        }
      };
      return true;
    } catch (_) {
      return false;
    }
  })()`;
}
function buildTaobaoShopLegacyCategoryCardRuntimeStop() {
  return `(function(){
    try {
      var key = ${JSON.stringify(CATEGORY_RUNTIME_KEY3)};
      var runtime = window[key];
      if (runtime && runtime.stop) runtime.stop();
      try { delete window[key]; } catch (_) { window[key] = null; }
      return true;
    } catch (_) {
      return false;
    }
  })()`;
}
async function injectTaobaoShopLegacyCategoryCards(context, items) {
  const source = buildTaobaoShopLegacyCategoryCardInjection(items);
  if (!source) return;
  try {
    await context.eval(source, true);
  } catch {
  }
}

// packages/tx/taobao/shop/passive-observation.ts
var TAOBAO_SHOP_PASSIVE_OBSERVATION = {
  id: "taobao-shop-products",
  mode: "network-response",
  lifecycle: "page",
  request: {
    urlIncludes: [
      "mtop.taobao.shop.simple.fetch",
      "mtop.taobao.shop.simple.item.fetch",
      "mtop.taobao.wsearch.appsearch"
    ]
  },
  captureBody: true
};
var TAOBAO_SHOP_STATE_OBSERVATION = {
  id: "taobao-shop-page-state",
  mode: "poll",
  lifecycle: "sidepanel",
  intervalMs: 1e3,
  runImmediately: true
};
var TAOBAO_SHOP_MODERN_CATEGORY_CARD_OBSERVATION = {
  id: "taobao-shop-modern-category-card-ui",
  mode: "dom-signal",
  lifecycle: "page",
  installScript: buildTaobaoShopModernCategoryCardRuntimeInstall(),
  stopScript: buildTaobaoShopModernCategoryCardRuntimeStop(),
  signalPrefix: TAOBAO_SHOP_MODERN_CATEGORY_SIGNAL_PREFIX
};
var TAOBAO_SHOP_LEGACY_CATEGORY_CARD_OBSERVATION = {
  id: "taobao-shop-legacy-category-card-ui",
  mode: "dom-signal",
  lifecycle: "page",
  installScript: buildTaobaoShopLegacyCategoryCardRuntimeInstall(),
  stopScript: buildTaobaoShopLegacyCategoryCardRuntimeStop(),
  signalPrefix: TAOBAO_SHOP_LEGACY_CATEGORY_SIGNAL_PREFIX
};
var taobaoShopObservations = [
  TAOBAO_SHOP_PASSIVE_OBSERVATION,
  TAOBAO_SHOP_STATE_OBSERVATION,
  TAOBAO_SHOP_MODERN_CATEGORY_CARD_OBSERVATION,
  TAOBAO_SHOP_LEGACY_CATEGORY_CARD_OBSERVATION
];
var taobaoShopPassiveByIdentity = /* @__PURE__ */ new Map();
var taobaoShopFingerprintByIdentity = /* @__PURE__ */ new Map();
var taobaoShopVersionByIdentity = /* @__PURE__ */ new Map();
var TAOBAO_SHOP_PASSIVE_CACHE_LIMIT = 80;
async function injectTaobaoShopCategoryCardItems(context, version, items) {
  if (version === "modern") {
    await injectTaobaoShopModernCategoryCards(context, items);
  } else {
    await injectTaobaoShopLegacyCategoryCards(context, items);
  }
}
async function syncTaobaoShopCategoryCards(context, version, rawItemIds, injectPendingFirst = false) {
  const itemIds = Array.from(new Set(rawItemIds.map((itemId) => String(itemId || "").trim()).filter((itemId) => /^\d{1,32}$/.test(itemId))));
  if (!itemIds.length) return;
  if (injectPendingFirst) {
    await injectTaobaoShopCategoryCardItems(
      context,
      version,
      itemIds.map((itemId) => ({ itemId, categoryState: "loading" }))
    );
  }
  const categories = await fetchBlackTechGoodsCategoryInfoBatch(itemIds).catch(() => []);
  const byGoodsId = new Map(categories.map((category) => [category.goodsId, category]));
  const categoryItems = itemIds.map((itemId) => {
    const category = byGoodsId.get(itemId);
    const categoryPath = category?.qlmmc || category?.lmmc || "";
    const cacheState = blackTechGoodsCategoryInfoCacheState(itemId);
    return {
      itemId,
      categoryPath,
      categoryState: categoryPath ? void 0 : cacheState === "missing" ? "missing" : "loading"
    };
  });
  await injectTaobaoShopCategoryCardItems(context, version, categoryItems);
}
function rememberTaobaoShopPassive(key, accumulator) {
  taobaoShopPassiveByIdentity.set(key, accumulator);
  while (taobaoShopPassiveByIdentity.size > TAOBAO_SHOP_PASSIVE_CACHE_LIMIT) {
    const oldest = taobaoShopPassiveByIdentity.keys().next().value;
    if (oldest == null) break;
    taobaoShopPassiveByIdentity.delete(oldest);
  }
}
function rememberTaobaoShopFingerprint(key, fingerprint) {
  taobaoShopFingerprintByIdentity.set(key, fingerprint);
  while (taobaoShopFingerprintByIdentity.size > TAOBAO_SHOP_PASSIVE_CACHE_LIMIT) {
    const oldest = taobaoShopFingerprintByIdentity.keys().next().value;
    if (oldest == null) break;
    taobaoShopFingerprintByIdentity.delete(oldest);
  }
}
function rememberTaobaoShopVersion(key, version) {
  taobaoShopVersionByIdentity.set(key, version);
  while (taobaoShopVersionByIdentity.size > TAOBAO_SHOP_PASSIVE_CACHE_LIMIT) {
    const oldest = taobaoShopVersionByIdentity.keys().next().value;
    if (oldest == null) break;
    taobaoShopVersionByIdentity.delete(oldest);
  }
}
function mergeObservedTaobaoShop(incoming, previous, version) {
  if (version !== "modern" || !previous) return mergeTaobaoShopForSidePanel(incoming, previous);
  const lastData = previous.lastData ? {
    ...previous.lastData,
    itemCount: null,
    totalItemCount: null,
    visibleCount: null,
    visibleItems: void 0,
    collectedPages: void 0
  } : null;
  return mergeTaobaoShopForSidePanel(incoming, { ...previous, pages: /* @__PURE__ */ new Map(), lastData });
}
function seedTaobaoShopObservationData(context, data, version) {
  const pageVersion = version ?? taobaoShopVersionFromLayout(data.pageLayout);
  if (pageVersion !== "unknown") {
    rememberTaobaoShopVersion(taobaoShopPageVersionIdentity(context), pageVersion);
  }
  const key = taobaoShopObservationCacheKey(context, pageVersion);
  const previous = taobaoShopPassiveByIdentity.get(key) ?? null;
  const incoming = pageVersion === "modern" ? preserveModernApiCategoryId(data, previous?.lastData) : data;
  const merged = mergeObservedTaobaoShop(incoming, previous, pageVersion);
  rememberTaobaoShopPassive(key, merged.accumulator);
  return merged.data;
}
async function observeTaobaoShop(context) {
  if (context.event.mode === "dom-signal") {
    const itemIds = taobaoShopCategoryItemIdsFromSignal(context.event.message);
    if (!itemIds.length) return null;
    const expectedVersion = context.observation.id === TAOBAO_SHOP_MODERN_CATEGORY_CARD_OBSERVATION.id ? "modern" : context.observation.id === TAOBAO_SHOP_LEGACY_CATEGORY_CARD_OBSERVATION.id ? "legacy" : null;
    if (!expectedVersion) return null;
    const version2 = await observeTaobaoShopPageVersion(context);
    if (version2 !== expectedVersion) return null;
    await syncTaobaoShopCategoryCards(context, expectedVersion, itemIds);
    return null;
  }
  const version = await observeTaobaoShopPageVersion(context);
  if (version === "unknown") return null;
  if (context.event.mode === "poll") return observeTaobaoShopPageState(context, version);
  if (context.event.mode !== "network-response") return null;
  if (version !== "modern") return null;
  const cacheKey = taobaoShopObservationCacheKey(context, version);
  const previous = taobaoShopPassiveByIdentity.get(cacheKey) ?? null;
  let rawPayload = extractTaobaoShopPassiveData({
    requestUrl: context.event.request.url,
    postData: context.event.request.postData,
    responseBody: context.event.bodyText,
    base64Encoded: context.event.base64Encoded,
    pageUrl: context.url,
    title: context.title ?? ""
  });
  if (!rawPayload) return null;
  rawPayload = {
    ...rawPayload,
    pageLayout: "modern-scroll"
  };
  const requestScope = taobaoShopRequestScope(rawPayload);
  const requestApi = taobaoShopDiagnosticValue(rawPayload, "api");
  if (requestScope === "unspecified" && (requestApi === "simple-item-fetch" || previous?.lastData?.categoryId || previous?.lastData?.categoryName || previous?.lastData?.keyword)) return null;
  rawPayload = await mergeModernResponseWithLivePage(context, rawPayload, previous);
  if (!rawPayload) return null;
  await syncTaobaoShopCategoryCards(
    context,
    "modern",
    (rawPayload.visibleItems ?? []).map((item) => item.itemId).filter(Boolean),
    true
  );
  const merged = mergeObservedTaobaoShop(rawPayload, previous, version);
  rememberTaobaoShopPassive(cacheKey, merged.accumulator);
  return buildTaobaoShopViewModel3({
    data: merged.data,
    url: context.url,
    title: context.title
  });
}
function taobaoShopCategoryItemIdsFromSignal(message) {
  const signalPrefix = [
    TAOBAO_SHOP_MODERN_CATEGORY_SIGNAL_PREFIX,
    TAOBAO_SHOP_LEGACY_CATEGORY_SIGNAL_PREFIX
  ].find((prefix) => message.startsWith(prefix));
  if (!signalPrefix) return [];
  try {
    const payload = JSON.parse(message.slice(signalPrefix.length));
    if (!Array.isArray(payload.itemIds)) return [];
    return Array.from(new Set(payload.itemIds.map((item) => typeof item === "string" ? item.trim() : "").filter((item) => /^\d{1,32}$/.test(item))));
  } catch {
    return [];
  }
}
async function mergeModernResponseWithLivePage(context, incoming, previous) {
  const pageData = narrowTaobaoShop(await context.eval(TAOBAO_SHOP_EXTRACT_JS).catch(() => null));
  if (!pageData) return null;
  if (pageData.diagnostics?.includes("scope-loading:true")) return pageData;
  if (incoming.shopId && pageData.shopId && incoming.shopId !== pageData.shopId) return null;
  if (incoming.sellerId && pageData.sellerId && incoming.sellerId !== pageData.sellerId) return null;
  const incomingItemIds = new Set((incoming.visibleItems ?? []).map((item) => item.itemId).filter(Boolean));
  const pageItemIds = new Set((pageData.visibleItems ?? []).map((item) => item.itemId).filter(Boolean));
  const liveScope = pageData.pageType === "search" ? "search" : pageData.categoryName?.trim() ? "category" : "all";
  const requestScope = taobaoShopRequestScope(incoming);
  if (requestScope !== "unspecified" && requestScope !== liveScope) return null;
  if (requestScope === "search" && incoming.keyword?.trim() !== pageData.keyword?.trim()) return null;
  if (incoming.categoryName?.trim() && pageData.categoryName?.trim() && incoming.categoryName.trim() !== pageData.categoryName.trim()) return null;
  if (taobaoShopDiagnosticValue(incoming, "requestSort") === "explicit" && (incoming.sort || "default") !== (pageData.sort || "default")) return null;
  if (incoming.priceMin != null && incoming.priceMin !== (pageData.priceMin ?? null)) return null;
  if (incoming.priceMax != null && incoming.priceMax !== (pageData.priceMax ?? null)) return null;
  if (incoming.filterTag?.trim() && incoming.filterTag.trim() !== pageData.filterTag?.trim()) return null;
  const responseMatchesLiveList = incomingItemIds.size > 0 && Array.from(incomingItemIds).every((itemId) => pageItemIds.has(itemId));
  const bothExplicitlyEmpty = incomingItemIds.size === 0 && pageItemIds.size === 0 && pageData.diagnostics?.includes("empty:true") === true;
  if (!responseMatchesLiveList && !bothExplicitlyEmpty) return null;
  const pageWithPreviousCategoryId = preserveModernApiCategoryId(pageData, previous?.lastData);
  const incomingCategoryId = normalizeTaobaoShopCategoryId(incoming.categoryId);
  const categoryName = pageData.categoryName?.trim() ?? "";
  const categoryId = categoryName ? incomingCategoryId || normalizeTaobaoShopCategoryId(pageWithPreviousCategoryId.categoryId) : "";
  const categories = (pageData.categories ?? []).map((category) => categoryId && category.name.trim() === categoryName ? { ...category, categoryId } : category);
  if (categoryId && categoryName && !categories.some((category) => category.categoryId === categoryId)) {
    categories.push({ categoryId, name: categoryName });
  }
  return {
    ...pageData,
    pageLayout: "modern-scroll",
    shopId: pageData.shopId || incoming.shopId,
    sellerId: pageData.sellerId || incoming.sellerId,
    categoryId: categoryId || void 0,
    categories: categories.length ? categories : void 0,
    itemCount: incoming.itemCount ?? pageData.itemCount,
    totalItemCount: pageData.totalItemCount ?? incoming.totalItemCount
  };
}
async function observeTaobaoShopPageVersion(context) {
  const identity2 = taobaoShopPageVersionIdentity(context);
  const locked = taobaoShopVersionByIdentity.get(identity2);
  if (locked && context.event.mode !== "poll") return locked;
  const detected = narrowTaobaoShopPageVersion(
    await context.eval(TAOBAO_SHOP_PAGE_VERSION_JS).catch(() => null)
  );
  const version = detected.version;
  if (locked && version !== locked) {
    if (detected.signal !== "legacy-main-list" && detected.signal !== "modern-product-shelf") return locked;
    for (const previousVersion of ["modern", "legacy"]) {
      const key = taobaoShopObservationCacheKey(context, previousVersion);
      taobaoShopFingerprintByIdentity.delete(key);
      taobaoShopPassiveByIdentity.delete(key);
    }
  }
  if (version !== "unknown") rememberTaobaoShopVersion(identity2, version);
  return version;
}
async function observeTaobaoShopPageState(context, version) {
  if (context.observation.id !== TAOBAO_SHOP_STATE_OBSERVATION.id) return null;
  const cacheKey = taobaoShopObservationCacheKey(context, version);
  const fingerprintSource = version === "modern" ? TAOBAO_SHOP_STATE_FINGERPRINT_JS : TAOBAO_SHOP_STATE_FINGERPRINT_JS2;
  const fingerprint = String(await context.eval(fingerprintSource).catch(() => "")).trim();
  if (!fingerprint) return null;
  const previousFingerprint = taobaoShopFingerprintByIdentity.get(cacheKey);
  if (previousFingerprint == null) {
    if (version !== "modern" && taobaoShopPassiveByIdentity.has(cacheKey)) {
      rememberTaobaoShopFingerprint(cacheKey, fingerprint);
      return null;
    }
  } else if (previousFingerprint === fingerprint) return null;
  const source = version === "modern" ? TAOBAO_SHOP_EXTRACT_JS : TAOBAO_SHOP_EXTRACT_JS2;
  const extracted = narrowTaobaoShop(await context.eval(source).catch(() => null));
  const incoming = extracted ? {
    ...extracted,
    pageLayout: version === "modern" ? "modern-scroll" : extracted.pageLayout
  } : null;
  if (!incoming) return null;
  rememberTaobaoShopFingerprint(cacheKey, fingerprint);
  const previous = taobaoShopPassiveByIdentity.get(cacheKey) ?? null;
  const scopedIncoming = version === "modern" ? preserveModernApiCategoryId(incoming, previous?.lastData) : incoming;
  if (previous?.lastData && taobaoShopRenderedDataKey(scopedIncoming) === taobaoShopRenderedDataKey(previous.lastData)) {
    return null;
  }
  const merged = mergeObservedTaobaoShop(
    scopedIncoming,
    previous,
    version
  );
  if (previous?.lastData && taobaoShopRenderedDataKey(merged.data) === taobaoShopRenderedDataKey(previous.lastData)) {
    return null;
  }
  rememberTaobaoShopPassive(cacheKey, merged.accumulator);
  return buildTaobaoShopViewModel3({
    data: merged.data,
    url: context.url,
    title: context.title
  });
}
function taobaoShopDiagnosticValue(data, key) {
  const prefix = `${key}:`;
  return data.diagnostics?.find((item) => item.startsWith(prefix))?.slice(prefix.length) ?? "";
}
function taobaoShopRequestScope(data) {
  const value = taobaoShopDiagnosticValue(data, "requestScope");
  return value === "all" || value === "category" || value === "search" ? value : "unspecified";
}
function sameTaobaoShopCategory(left, right) {
  const leftId = normalizeTaobaoShopCategoryId(left?.categoryId);
  const rightId = normalizeTaobaoShopCategoryId(right.categoryId);
  const leftName = left?.categoryName?.trim() ?? "";
  const rightName = right.categoryName?.trim() ?? "";
  if (leftId && rightId) return leftId === rightId;
  if (leftName && rightName) return leftName === rightName;
  return !leftId && !rightId && !leftName && !rightName;
}
function preserveModernApiCategoryId(incoming, previous) {
  if (incoming.categoryId || !incoming.categoryName?.trim() || !previous?.categoryId || taobaoShopSubjectId(incoming) !== taobaoShopSubjectId(previous) || !sameTaobaoShopCategory(previous, incoming)) return incoming;
  return { ...incoming, categoryId: previous.categoryId };
}
function taobaoShopRenderedDataKey(data) {
  return JSON.stringify({
    scope: taobaoShopScopeKey(data),
    shopName: data.shopName,
    shopId: data.shopId ?? "",
    sellerId: data.sellerId ?? "",
    platform: data.platform,
    avatar: data.avatar ?? "",
    logo: data.logo ?? "",
    fansCount: data.fansCount ?? null,
    shopTags: data.shopTags ?? [],
    scores: data.scores ?? [],
    categories: data.categories ?? [],
    pageLayout: data.pageLayout ?? "unknown",
    itemCount: data.itemCount ?? null,
    totalItemCount: data.totalItemCount ?? null,
    visibleItems: (data.visibleItems ?? []).map((item) => ({
      itemId: item.itemId,
      title: item.title,
      detailUrl: item.detailUrl,
      mainImage: item.mainImage ?? "",
      price: item.price ?? null,
      sales: item.sales ?? null,
      categoryId: item.categoryId ?? "",
      categoryName: item.categoryName ?? "",
      promotion: item.promotion ?? "",
      rankIndex: item.rankIndex ?? null
    })),
    homepageAssets: data.homepageAssets ?? [],
    scopeLoading: data.diagnostics?.includes("scope-loading:true") ?? false,
    exhausted: data.diagnostics?.includes("exhausted:true") ?? false
  });
}
function taobaoShopObservationIdentity(context) {
  return [context.tabId ?? "", "builtin:taobao-shop", context.url].join("|");
}
function taobaoShopPageVersionIdentity(context) {
  if (context.pageIdentity) return `page:${context.pageIdentity}`;
  let route = context.url;
  try {
    const url = new URL(context.url);
    route = url.origin + url.pathname;
  } catch {
  }
  return `${context.tabId == null ? "url" : `tab:${context.tabId}`}|${route}`;
}
function taobaoShopVersionFromLayout(layout) {
  if (layout === "modern-scroll") return "modern";
  if (layout === "legacy-pagination") return "legacy";
  return "unknown";
}
function taobaoShopObservationCacheKey(context, version) {
  const identity2 = context.tabId == null ? context.pageIdentity || taobaoShopObservationIdentity(context) : "tab:" + context.tabId + "|builtin:taobao-shop";
  return `${identity2}|version:${version}`;
}
function extractTaobaoShopPassiveData(input) {
  const context = parseShopRequestContext(input.requestUrl, input.postData ?? "");
  if (!context) return null;
  const textBody = input.base64Encoded ? import_node_buffer2.Buffer.from(input.responseBody ?? "", "base64").toString("utf8") : input.responseBody ?? "";
  const raw = parseJsonLike2(textBody);
  return raw ? buildTaobaoShopPassiveData(raw, context, input.pageUrl, input.title ?? "") : null;
}
function parseShopRequestContext(requestUrl, postData) {
  const api = apiForRequestUrl(requestUrl);
  if (!api) return null;
  const data = parseMtopData(requestUrl, postData);
  if (!data) return null;
  const feature = asRecord11(parseMaybeJson2(data.feature)) ?? asRecord11(data.feature);
  const keyword = decodeLoose2(text11(firstValue3(data.q, data.keyword, data.query, data.searchWord, feature?.q, feature?.keyword, feature?.searchWord)));
  const categoryValue = firstValue3(data.catId, data.categoryId, data.category_id, data.cid, feature?.catId, feature?.categoryId, feature?.cid);
  const categoryId = normalizeTaobaoShopCategoryId(categoryValue);
  const categoryName = decodeLoose2(text11(firstValue3(data.catName, data.categoryName, data.category_name, feature?.catName, feature?.categoryName)));
  const pageSize = positiveInt4(firstValue3(data.pageSize, data.page_size, data.size, data.n, feature?.pageSize), api === "simple-fetch" ? 30 : 24);
  const rawSort = text11(firstValue3(data.sort, feature?.sort));
  const orderType = text11(firstValue3(data.orderType, data.order_type, feature?.orderType, feature?.order_type));
  const sortType = text11(firstValue3(data.sortType, data.sort_type, feature?.sortType, feature?.sort_type));
  const sort = normalizeShopRequestSort(rawSort, orderType, sortType);
  const priceMin = numberOrNull5(firstValue3(data.priceMin, data.start_price, data.minPrice, data.lowPrice, data.startPrice, feature?.priceMin, feature?.startPrice));
  const priceMax = numberOrNull5(firstValue3(data.priceMax, data.end_price, data.maxPrice, data.highPrice, data.endPrice, feature?.priceMax, feature?.endPrice));
  const filterTag = text11(firstValue3(data.filterTag, data.filterType, data.props, data.prop, data.service, feature?.filterTag, feature?.filterType, feature?.props));
  return {
    api,
    scope: keyword ? "search" : categoryValue == null || categoryValue === "" ? "unspecified" : categoryId ? "category" : "all",
    sortSpecified: Boolean(rawSort || orderType || sortType),
    shopId: text11(firstValue3(data.shopId, data.shop_id, data.sid)),
    sellerId: text11(firstValue3(data.sellerId, data.seller_id, data.userId, data.user_id)),
    pageType: keyword ? "search" : categoryId ? "category" : "home",
    keyword,
    categoryId,
    categoryName,
    sort,
    priceMin,
    priceMax,
    filterTag,
    page: positiveInt4(firstValue3(data.pageNo, data.page, data.currentPage), 1),
    pageSize
  };
}
function normalizeShopRequestSort(sort, orderType, sortType) {
  const raw = [sort, orderType, sortType].filter(Boolean).join(":").toLowerCase();
  if (!raw) return "";
  if (/coefp|popularity|人气/.test(raw)) return "popularity_desc";
  if (/\bpopular\b|default|normal|综合/.test(raw)) return "default";
  if (/hotsell|uvsum365|sales|sale|sold|销量/.test(raw)) return "sales_desc";
  if (/first_new|newon|new_desc|新品/.test(raw)) return "new_desc";
  if (/collect|收藏/.test(raw)) return "collect_desc";
  if (/inshop_discount_price|price|价格/.test(raw)) {
    if (/(?:^|[_:-])asc(?:$|[_:-])|rise|低到高/.test(raw)) return "price_asc";
    if (/(?:^|[_:-])(?:des|desc)(?:$|[_:-])|drop|高到低/.test(raw)) return "price_desc";
    return "price";
  }
  return raw;
}
function apiForRequestUrl(requestUrl) {
  if (/mtop\.taobao\.shop\.simple\.item\.fetch/i.test(requestUrl)) return "simple-item-fetch";
  if (/mtop\.taobao\.shop\.simple\.fetch/i.test(requestUrl)) return "simple-fetch";
  if (/mtop\.taobao\.wsearch\.appsearch/i.test(requestUrl)) return "wsearch-appsearch";
  return null;
}
function buildTaobaoShopPassiveData(raw, context, pageUrl2, title) {
  const simpleParts = extractSimpleFetchParts(raw);
  const summaryParts = context.api === "simple-fetch" ? simpleParts : null;
  const rawItems = simpleParts?.items.length ? simpleParts.items : extractTaobaoShopRawItems(raw);
  const responseHasNext = summaryParts?.hasNext ?? booleanOrNull(findFirstField(raw, [
    "hasNext",
    "has_next",
    "hasMore",
    "has_more"
  ]));
  const responseItemCount = summaryParts?.itemCount ?? findFirstField(raw, [
    "totalCnt",
    "totalCount",
    "total_count",
    "totalResults",
    "total_results"
  ]);
  const hasUsefulResponseMeta = responseItemCount != null || responseHasNext != null || Boolean(summaryParts?.categories.length) || summaryParts?.signInfo != null;
  if (!rawItems.length && !hasUsefulResponseMeta) return null;
  const signInfo = summaryParts?.signInfo;
  const pageType = inferPageType(context, pageUrl2);
  const responsePageSize = summaryParts ? summaryParts.pageSize ?? context.pageSize : rawItems.length || context.pageSize;
  const data = narrowTaobaoShop({
    shopName: firstText3(signInfo?.shopName, signInfo?.name, findFirstField(raw, ["shopName", "shop_name", "sellerNick"]), shopNameFromTitle(title)),
    shopId: context.shopId || text11(firstValue3(signInfo?.shopId, signInfo?.shop_id, findFirstField(raw, ["shopId", "shop_id", "sid"]))),
    sellerId: context.sellerId || text11(firstValue3(signInfo?.sellerId, signInfo?.seller_id, signInfo?.userId, signInfo?.user_id, findFirstField(raw, ["sellerId", "seller_id", "userId", "user_id"]))),
    platform: platformForUrl(pageUrl2),
    shopUrl: pageUrl2,
    pageType,
    pageLayout: context.api === "simple-fetch" ? "modern-scroll" : void 0,
    keyword: context.keyword,
    categoryId: context.categoryId,
    categoryName: context.categoryName,
    sort: context.sort,
    priceMin: context.priceMin,
    priceMax: context.priceMax,
    filterTag: context.filterTag,
    currentPage: summaryParts?.page ?? context.page,
    pageSize: responsePageSize,
    itemCount: responseItemCount,
    totalItemCount: responseItemCount,
    visibleCount: rawItems.length,
    visibleItems: rawItems,
    categories: summaryParts?.categories,
    scores: summaryParts?.scores,
    diagnostics: [
      "source:passive-network",
      `api:${context.api}`,
      `requestScope:${context.scope}`,
      `requestSort:${context.sortSpecified ? "explicit" : "unspecified"}`,
      responseHasNext == null ? "" : `hasNext:${responseHasNext ? "true" : "false"}`
    ].filter(Boolean)
  });
  if (!data) return null;
  if (!data.visibleItems?.length && data.itemCount == null && !data.categories?.length && responseHasNext == null) return null;
  return data;
}
function inferPageType(context, pageUrl2) {
  if (context.keyword) return "search";
  if (context.categoryId) return "category";
  try {
    const path = new URL(pageUrl2).pathname.toLowerCase();
    if (/search/.test(path)) return "search";
    if (/category|cat|list/.test(path)) return "category";
  } catch {
  }
  return context.pageType;
}
function extractSimpleFetchParts(raw) {
  const root = asRecord11(raw);
  const data = asRecord11(root?.data);
  if (!data) return null;
  const itemInfo = asRecord11(data.itemInfoDTO);
  const signInfo = asRecord11(data.signInfoDTO);
  const categories = arrayOfRecords2(data.categoryInfoDTOList);
  if (!itemInfo && !signInfo && !categories.length) return null;
  return {
    itemCount: itemInfo?.totalCnt,
    page: itemInfo ? positiveIntOrNull4(itemInfo.page) : null,
    pageSize: itemInfo ? positiveIntOrNull4(itemInfo.pageSize) : null,
    hasNext: booleanOrNull(itemInfo?.hasNext),
    items: arrayOfRecords2(itemInfo?.data),
    categories,
    signInfo,
    scores: arrayOfRecords2(signInfo?.evaluateList)
  };
}
function extractTaobaoShopRawItems(raw) {
  const out = [];
  const seenObjects = /* @__PURE__ */ new WeakSet();
  let visited = 0;
  const walk = (value) => {
    if (!value || visited++ > 2500) return;
    if (typeof value === "string") {
      try {
        walk(JSON.parse(value));
      } catch {
      }
      return;
    }
    if (Array.isArray(value)) {
      const itemLike = value.filter((entry) => {
        const record7 = asRecord11(entry);
        if (!record7) return false;
        return Boolean(record7.itemId || record7.item_id || record7.nid || record7.auctionId || record7.id);
      });
      if (itemLike.length) out.push(...itemLike);
      for (const item of value) walk(item);
      return;
    }
    if (typeof value !== "object") return;
    if (seenObjects.has(value)) return;
    seenObjects.add(value);
    const record6 = value;
    for (const key of ["itemsArray", "items", "list", "auctionList", "itemList", "dataList", "auctions"]) {
      if (Array.isArray(record6[key])) walk(record6[key]);
    }
    for (const key of ["data", "result", "module", "mods", "itemInfoDTO", "itemInfo", "shopItemInfo"]) walk(record6[key]);
  };
  walk(raw);
  return out;
}
function parseMtopData(requestUrl, postData) {
  const candidates = [];
  try {
    const u = new URL(requestUrl);
    candidates.push(u.searchParams.get("data"), u.searchParams.get("params"));
  } catch {
  }
  if (postData) {
    candidates.push(postData);
    try {
      const sp = new URLSearchParams(postData);
      candidates.push(sp.get("data"), sp.get("params"));
    } catch {
    }
  }
  for (const candidate of candidates) {
    const parsed = parseMaybeJson2(candidate);
    const record6 = asRecord11(parsed);
    if (!record6) continue;
    const nested = asRecord11(parseMaybeJson2(record6.data)) ?? asRecord11(parseMaybeJson2(record6.params));
    if (nested) return nested;
    return record6;
  }
  return null;
}
function parseMaybeJson2(value) {
  if (!value) return null;
  if (typeof value === "object") return value;
  if (typeof value !== "string") return null;
  const decoded = decodeLoose2(value);
  try {
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}
function parseJsonLike2(value) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const jsonp = /^[^(]+\(([\s\S]*)\)\s*;?$/.exec(trimmed);
  const candidates = [
    trimmed,
    jsonp?.[1],
    trimmed.slice(trimmed.indexOf("{"), trimmed.lastIndexOf("}") + 1)
  ].filter((item) => Boolean(item && item.trim()));
  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate);
    } catch {
    }
  }
  return null;
}
function findFirstField(raw, keys) {
  const seen = /* @__PURE__ */ new WeakSet();
  let visited = 0;
  const walk = (value) => {
    if (!value || visited++ > 1200) return void 0;
    if (typeof value !== "object") return void 0;
    if (seen.has(value)) return void 0;
    seen.add(value);
    const record6 = value;
    for (const key of keys) {
      const candidate = record6[key];
      if (candidate != null && text11(candidate)) return candidate;
    }
    for (const candidate of Object.values(record6)) {
      const found = walk(candidate);
      if (found != null) return found;
    }
    return void 0;
  };
  return walk(raw);
}
function asRecord11(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function arrayOfRecords2(value) {
  return Array.isArray(value) ? value.map(asRecord11).filter((item) => Boolean(item)) : [];
}
function firstValue3(...values) {
  return values.find((value) => value != null && value !== "");
}
function firstText3(...values) {
  for (const value of values) {
    const out = text11(value);
    if (out) return out;
  }
  return "";
}
function text11(value, max = 512) {
  if (value == null) return "";
  return String(value).replace(/\s+/g, " ").trim().slice(0, max);
}
function positiveInt4(value, fallback) {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}
function positiveIntOrNull4(value) {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
}
function numberOrNull5(value) {
  if (value == null || value === "") return null;
  const n = typeof value === "number" ? value : Number(String(value).replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : null;
}
function booleanOrNull(value) {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    if (/^true$/i.test(value)) return true;
    if (/^false$/i.test(value)) return false;
  }
  return null;
}
function decodeLoose2(value) {
  if (!value) return "";
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
function platformForUrl(value) {
  try {
    const host = new URL(value).hostname.toLowerCase();
    if (host.includes("tmall.hk")) return "tmallhk";
    if (host.includes("tmall.")) return "tmall";
  } catch {
  }
  return "taobao";
}
function shopNameFromTitle(value) {
  const raw = text11(value, 256);
  const parts = raw.split(/\s*[-_｜|]\s*/).map((part) => part.trim()).filter((part) => part && !/^(?:首页|所有宝贝|店铺动态|淘宝网?|天猫|taobao|tmall(?:\.com)?)$/i.test(part));
  return parts[0] || raw;
}

// packages/tx/taobao/shop/automation.ts
var import_plugins36 = require("@dabi/plugins");

// packages/tx/taobao/shop/automation-sort.ts
var import_plugins35 = require("@dabi/plugins");
var SHOP_AUTOMATION_SORTS = ["default", "sales_desc", "new_desc", "price_asc", "price_desc"];
function isShopAutomationSort(value) {
  return SHOP_AUTOMATION_SORTS.includes(value);
}
function shopAutomationReady(data) {
  return Boolean(data?.shopName && (data.shopId || data.sellerId) && ["modern-scroll", "legacy-pagination"].includes(data.pageLayout ?? "") && !data.diagnostics?.some((value) => [
    "list-loading:true",
    "main-list-missing:true",
    "source-mismatch:true",
    "scope-loading:true"
  ].includes(value)) && (data.visibleItems?.length || data.diagnostics?.includes("empty:true")));
}
var SHOP_SORT_SNAPSHOT_JS = `(() => {
  const data = ${TAOBAO_SHOP_EXTRACT_JS3};
  if (!data || data.pageLayout !== 'modern-scroll') return data;
  const main = (${TAOBAO_SHOP_MODERN_MAIN_LIST_JS})(document);
  const state = main.shelfState, model = state?.productShelfModel, filters = model?.filterToolsState;
  if (!filters || model.shopShelf?.data !== main.itemsCardData || state.loading?.models?.productShelfModel === true) return null;
  const order = String(filters.orderType || '').toLowerCase(), direction = String(filters.sortType || '').toLowerCase();
  const sort = /popular|default/.test(order) ? 'default'
    : /sale|hotsell|uvsum365/.test(order) ? 'sales_desc'
    : /new/.test(order) ? 'new_desc'
    : /price/.test(order) ? (/asc/.test(direction) ? 'price_asc' : /desc|des/.test(direction) ? 'price_desc' : '') : '';
  return sort && sort === data.sort ? data : null;
})()`;
function buildShopSortControlJs(layout, sort) {
  const label = { default: "\u7EFC\u5408", sales_desc: "\u9500\u91CF", new_desc: "\u65B0\u54C1", price_asc: "\u4EF7\u683C", price_desc: "\u4EF7\u683C" }[sort];
  return `(() => {
    const marker = 'data-dabi-shop-sort';
    document.querySelectorAll('[' + marker + ']').forEach(node => node.removeAttribute(marker));
    const text = node => String(node.textContent || '').replace(/\\s+/g, '').replace(/\u7EFC\u5408\u6392\u5E8F/g, '\u7EFC\u5408');
    const rendered = node => {
      if (!node.getClientRects().length) return false;
      for (let current = node; current; current = current.parentElement) {
        const style = getComputedStyle(current);
        if (style.display === 'none' || style.visibility === 'hidden') return false;
      }
      return true;
    };
    let candidates = [];
    if (${JSON.stringify(layout)} === 'modern-scroll') {
      const main = (${TAOBAO_SHOP_MODERN_MAIN_LIST_JS})(document);
      const root = main.contextRoot;
      if (!main.rootFound || !root) return null;
      candidates = Array.from(root.querySelectorAll('[class*="tags--"], [class*="activeTag--"]')).filter(node => {
        if (!rendered(node) || text(node) !== ${JSON.stringify(label)}) return false;
        const siblings = Array.from(node.parentElement?.children || []).map(text);
        return ['\u7EFC\u5408','\u9500\u91CF','\u65B0\u54C1','\u4EF7\u683C'].every(label => siblings.includes(label));
      });
    } else {
      const root = (${TAOBAO_SHOP_SELECT_LEGACY_LIST_ROOT_JS})(document,
        ${JSON.stringify(TAOBAO_SHOP_LEGACY_LIST_ROOT_SELECTORS)}, 'a[href*="item.htm"]');
      const boundary = root?.closest('#J_ShopSearchResult,#shop-search-list,.shop-hesper-bd') || root;
      if (!boundary) return null;
      candidates = Array.from(boundary.querySelectorAll('a.fSort[href]')).filter(node => {
        if (!rendered(node) || text(node) !== ${JSON.stringify(label)}) return false;
        const siblings = Array.from(node.parentElement.querySelectorAll('a.fSort')).map(text);
        if (!['\u7EFC\u5408','\u9500\u91CF','\u65B0\u54C1','\u4EF7\u683C'].every(label => siblings.includes(label))) return false;
        const url = new URL(node.getAttribute('href'), location.href);
        return url.origin === location.origin && url.pathname === location.pathname;
      });
    }
    if (candidates.length !== 1) return null;
    candidates[0].setAttribute(marker, 'true');
    return '[' + marker + '="true"]';
  })()`;
}
function fail4(message, errorCode) {
  throw Object.assign(new Error(message), { errorCode });
}
async function applyShopAutomationSort(initial, sort, expectedKey, signal) {
  const assertActive2 = () => {
    if (signal?.aborted) fail4("\u5DF2\u53D6\u6D88\u5546\u54C1\u5217\u8868\u83B7\u53D6", "ACTION_CANCELLED");
  };
  const assertScope = (data) => {
    if (data.pageLayout !== initial.pageLayout || taobaoShopScopeKey({ ...data, sort }) !== expectedKey) {
      fail4("\u5E97\u94FA\u6216\u7B5B\u9009\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u83B7\u53D6\u5546\u54C1\u5217\u8868", "SHOP_SCOPE_CHANGED");
    }
  };
  assertActive2();
  assertScope(initial);
  if (initial.sort === sort) return initial;
  let current = initial;
  for (let click = 0; click < (sort.startsWith("price_") ? 2 : 1); click++) {
    assertActive2();
    const selector = await import_plugins35.browser.eval(buildShopSortControlJs(current.pageLayout, sort), { timeoutMs: 1e4 });
    if (typeof selector !== "string" || !selector) fail4("\u5F53\u524D\u9875\u9762\u6CA1\u6709\u53EF\u7528\u7684\u6240\u9009\u6392\u5E8F\uFF0C\u8BF7\u786E\u8BA4\u5546\u54C1\u5217\u8868\u7684\u6392\u5E8F\u9009\u9879", "SHOP_SORT_UNAVAILABLE");
    assertActive2();
    await import_plugins35.browser.click({ selector }, { humanize: true, scrollIntoView: true, timeoutMs: 12e3 });
    let previous = "";
    let settled = null;
    const deadline = Date.now() + 3e4;
    for (let attempt = 0; attempt < 60 && Date.now() < deadline; attempt++) {
      assertActive2();
      let data = null;
      try {
        data = narrowTaobaoShop(await import_plugins35.browser.eval(SHOP_SORT_SNAPSHOT_JS, { timeoutMs: 1e4 }));
      } catch {
      }
      assertActive2();
      if (shopAutomationReady(data)) {
        assertScope(data);
        const matches = data.sort === sort || sort.startsWith("price_") && data.sort?.startsWith("price_") && data.sort !== current.sort;
        const signature = matches ? JSON.stringify([data.sort, data.currentPage, data.visibleItems?.map((item) => item.itemId)]) : "";
        if (signature && signature === previous) {
          settled = data;
          break;
        }
        previous = signature;
      } else previous = "";
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    if (!settled) fail4("\u6240\u9009\u6392\u5E8F\u6216\u5546\u54C1\u5217\u8868\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\uFF0C\u672A\u4FDD\u5B58\u6570\u636E\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5", "SHOP_SORT_NOT_READY");
    current = settled;
    if (current.sort === sort) return current;
  }
  fail4("\u672A\u80FD\u786E\u8BA4\u6240\u9009\u4EF7\u683C\u6392\u5E8F\uFF0C\u672A\u4FDD\u5B58\u6570\u636E\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5", "SHOP_SORT_NOT_READY");
}

// packages/tx/taobao/shop/automation.ts
var TAOBAO_SHOP_EXPORT_PRODUCTS_CAPABILITY = "taobao.shop.exportProducts";
var collectionCapabilities = /* @__PURE__ */ new Set([
  "taobao.shop.collectAllProducts",
  "taobao.shop.collectCategoryProducts",
  "taobao.shop.collectSearchProducts"
]);
function fail5(message, errorCode = "BAD_PAYLOAD") {
  throw Object.assign(new Error(message), { errorCode });
}
function record5(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function readInput(value) {
  const input = value === void 0 ? {} : record5(value);
  if (!input || Object.keys(input).some((key) => !["format", "limit", "sort"].includes(key))) fail5("\u5546\u54C1\u5217\u8868\u7684\u53C2\u6570\u65E0\u6548");
  const format = input.format === void 0 ? "csv" : input.format;
  if (format !== "csv" && format !== "xlsx") fail5("\u8BF7\u9009\u62E9\u5546\u54C1\u8868\u683C\u6216\u542B\u56FE\u7247\u7684\u5546\u54C1\u8868\u683C");
  const limit = input.limit;
  if (limit !== void 0 && limit !== 100 && limit !== 200 && limit !== 500 && limit !== "all") {
    fail5("\u8BF7\u9009\u62E9\u5F53\u524D\u9875\u9762\u63D0\u4F9B\u7684\u4E0B\u8F7D\u8303\u56F4");
  }
  const sort = input.sort;
  if (sort !== void 0 && !isShopAutomationSort(sort)) fail5("\u8BF7\u9009\u62E9\u7EFC\u5408\u3001\u9500\u91CF\u3001\u65B0\u54C1\u6216\u660E\u786E\u7684\u4EF7\u683C\u6392\u5E8F");
  return { format, limit, sort };
}
var prepareTaobaoShopProducts = async (context) => {
  const input = readInput(context.input);
  const data = await waitForTaobaoAutomationData(context, {
    extract: TAOBAO_SHOP_EXTRACT_JS3,
    select: (raw) => {
      const current = narrowTaobaoShop(raw);
      return shopAutomationReady(current) ? current : null;
    },
    errorCode: "SHOP_NOT_READY",
    message: "\u5E97\u94FA\u5546\u54C1\u5217\u8868\u5C1A\u672A\u51C6\u5907\u597D\uFF0C\u8BF7\u786E\u8BA4\u5F53\u524D\u9875\u9762\u652F\u6301\u5546\u54C1\u4E0B\u8F7D"
  });
  const expected = input.sort === void 0 ? data : { ...data, sort: input.sort };
  const { viewModel } = buildTaobaoShopViewModel3({ data: expected, url: context.url, title: context.title });
  if (input.limit !== void 0 && input.limit !== "all" && data.pageLayout !== "modern-scroll") {
    return fail5("\u5F53\u524D\u9875\u9762\u4E0D\u63D0\u4F9B\u6570\u91CF\u9009\u62E9\uFF0C\u8BF7\u4F7F\u7528\u9875\u9762\u9ED8\u8BA4\u4E0B\u8F7D\u8303\u56F4", "RESOURCE_UNAVAILABLE");
  }
  const resourceLimit = data.pageLayout === "modern-scroll" ? input.limit : void 0;
  const visibleIds = new Set(viewModel.card.sections.flatMap((section) => section.kind === "resources" ? section.resourceIds : []));
  const referencedIds = new Set(viewModel.references.map((reference) => reference.resourceId));
  const resource2 = viewModel.resources.find((candidate) => {
    if (!(resourceLimit === void 0 ? visibleIds : referencedIds).has(candidate.id)) return false;
    return candidate.actions.some((action2) => collectionCapabilities.has(action2.capability ?? "") && record5(action2.payload)?.productExportFormat === input.format && (resourceLimit === void 0 || record5(action2.payload)?.downloadLimit === resourceLimit));
  });
  const action = resource2?.actions.find((candidate) => candidate.id === resource2.metadata?.cardActionId && collectionCapabilities.has(candidate.capability ?? ""));
  if (!resource2 || !action || action.defaultState === "disabled") {
    return fail5(data.diagnostics?.includes("empty:true") ? "\u5F53\u524D\u7B5B\u9009\u4E0B\u6CA1\u6709\u53EF\u91C7\u96C6\u7684\u5546\u54C1" : "\u5F53\u524D\u9875\u9762\u6CA1\u6709\u63D0\u4F9B\u6240\u9009\u4E0B\u8F7D\u8303\u56F4\uFF0C\u8BF7\u4F7F\u7528\u9875\u9762\u5DF2\u6709\u7684\u5546\u54C1\u4E0B\u8F7D\u9009\u9879", "RESOURCE_UNAVAILABLE");
  }
  const metadata = action.metadata ?? {};
  const targetKey = metadata.cacheTargetKey ?? viewModel.scope.cacheKey;
  const resourceKind = metadata.cacheResourceKind;
  const sourceIdentity = metadata.cacheSourceIdentity;
  if (typeof targetKey !== "string" || !targetKey || typeof resourceKind !== "string" || !resourceKind || typeof sourceIdentity !== "string" || !sourceIdentity) {
    return fail5("\u5E97\u94FA\u5546\u54C1\u5217\u8868\u5C1A\u672A\u51C6\u5907\u597D\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5", "SHOP_NOT_READY");
  }
  return {
    resourceId: resource2.id,
    actionId: action.id,
    payload: {
      capability: action.capability,
      payload: action.payload,
      datasetKey: viewModel.scope.datasetKey,
      pageLayout: data.pageLayout,
      ...input.sort === void 0 ? {} : { sort: input.sort, scopeKey: taobaoShopScopeKey(expected) }
    },
    cache: { resourceCache: { targetKey, bucketDate: workspaceDownloadDate(), resourceKind, sourceIdentity } }
  };
};
var runTaobaoShopProductsAutomation = async (context) => {
  const invocation = record5(context.payload);
  const capability = invocation?.capability;
  const runId = `taobao-shop-products:${Date.now()}`;
  if (typeof capability !== "string" || !collectionCapabilities.has(capability) || !record5(invocation?.payload) || typeof invocation?.datasetKey !== "string" || invocation.sort !== void 0 && (!isShopAutomationSort(invocation.sort) || typeof invocation.scopeKey !== "string")) {
    return { status: "error", runId, errorCode: "BAD_PAYLOAD", message: "\u7F3A\u5C11\u5E97\u94FA\u5546\u54C1\u4FE1\u606F\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u5546\u54C1\u5217\u8868\u540E\u91CD\u8BD5" };
  }
  if (context.signal?.aborted) return { status: "error", runId, errorCode: "ACTION_CANCELLED", message: "\u5DF2\u53D6\u6D88\u5546\u54C1\u5217\u8868\u83B7\u53D6" };
  let current;
  try {
    current = narrowTaobaoShop(await import_plugins36.browser.eval(TAOBAO_SHOP_EXTRACT_JS3, { timeoutMs: 15e3 }));
  } catch {
    return { status: "error", runId, errorCode: "SHOP_NOT_READY", message: "\u5F53\u524D\u5546\u54C1\u5217\u8868\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5" };
  }
  if (!shopAutomationReady(current) || current.pageLayout !== invocation.pageLayout) {
    return { status: "error", runId, errorCode: "SHOP_NOT_READY", message: "\u5F53\u524D\u5546\u54C1\u5217\u8868\u5C1A\u672A\u51C6\u5907\u597D\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5" };
  }
  const expected = isShopAutomationSort(invocation.sort) ? { ...current, sort: invocation.sort } : current;
  const { viewModel } = buildTaobaoShopViewModel3({ data: expected, url: context.url, title: context.title });
  if (viewModel.scope.datasetKey !== invocation.datasetKey) {
    return { status: "error", runId, errorCode: "SHOP_SCOPE_CHANGED", message: "\u5E97\u94FA\u6216\u7B5B\u9009\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u83B7\u53D6\u5546\u54C1\u5217\u8868" };
  }
  if (isShopAutomationSort(invocation.sort)) {
    (0, import_plugins36.updateActionStatus)({ phase: "running", progress: 8, message: "\u6B63\u5728\u786E\u8BA4\u5546\u54C1\u6392\u5E8F" });
    try {
      current = await applyShopAutomationSort(current, invocation.sort, invocation.scopeKey, context.signal);
    } catch (error) {
      const code = record5(error)?.errorCode;
      const safe = ["ACTION_CANCELLED", "SHOP_SCOPE_CHANGED", "SHOP_SORT_UNAVAILABLE", "SHOP_SORT_NOT_READY"].includes(String(code));
      return {
        status: "error",
        runId,
        errorCode: safe ? String(code) : "SHOP_SORT_NOT_READY",
        message: safe && error instanceof Error ? error.message : "\u6682\u65F6\u65E0\u6CD5\u786E\u8BA4\u5546\u54C1\u6392\u5E8F\uFF0C\u672A\u4FDD\u5B58\u6570\u636E\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5"
      };
    }
  }
  const actual = buildTaobaoShopViewModel3({ data: current, url: context.url, title: context.title }).viewModel;
  const action = actual.resources.find((resource2) => resource2.id === context.resourceId)?.actions.find((candidate) => candidate.id === context.actionId);
  const actualPayload = record5(action?.payload), requestedPayload = record5(invocation.payload);
  if (actual.scope.datasetKey !== invocation.datasetKey || !action || action.defaultState === "disabled" || action.capability !== capability || actualPayload?.downloadLimit !== requestedPayload.downloadLimit || actualPayload?.productExportFormat !== requestedPayload.productExportFormat) {
    return { status: "error", runId, errorCode: "SHOP_SCOPE_CHANGED", message: "\u5546\u54C1\u5217\u8868\u6216\u4E0B\u8F7D\u8303\u56F4\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u83B7\u53D6\u5546\u54C1\u5217\u8868" };
  }
  if (context.signal?.aborted) return { status: "error", runId, errorCode: "ACTION_CANCELLED", message: "\u5DF2\u53D6\u6D88\u5546\u54C1\u5217\u8868\u83B7\u53D6" };
  const result = await runTaobaoShopAction({ ...context, capability, payload: action.payload });
  const count = result.context?.collectedCount;
  const name = record5(invocation.payload)?.productExportFormat === "xlsx" ? "\u5546\u54C1\u4FE1\u606F\xB7\u542B\u56FE\u7247" : "\u5546\u54C1\u4FE1\u606F";
  return { ...result, name, ...result.status === "done" && typeof count === "number" ? { count } : {} };
};

// packages/tx/taobao/shop/index.ts
function shopScore(data) {
  if (!data) return 0;
  const itemCount = data.visibleItems?.length ?? 0;
  return (data.shopName ? 100 : 0) + (data.shopId || data.sellerId ? 100 : 0) + itemCount;
}
function shouldRetryShopExtract(data) {
  if (!data) return true;
  if (!data.shopName || !data.shopId && !data.sellerId) return true;
  return (data.visibleCount ?? 0) > 0 && (data.visibleItems?.length ?? 0) === 0;
}
async function isStillOnPage2(context) {
  try {
    return String(await context.eval("location.href")) === context.url;
  } catch {
    return false;
  }
}
function extractJsForVersion(version) {
  if (version === "modern") return TAOBAO_SHOP_EXTRACT_JS;
  if (version === "legacy") return TAOBAO_SHOP_EXTRACT_JS2;
  return null;
}
async function extractVersionedShop(context, locked) {
  const detected = locked ?? narrowTaobaoShopPageVersion(
    await context.eval(TAOBAO_SHOP_PAGE_VERSION_JS).catch(() => null)
  );
  const source = extractJsForVersion(detected.version);
  if (!source) return { data: null, version: "unknown", pageLayout: "unknown" };
  const data = narrowTaobaoShop(await context.eval(source).catch(() => null));
  if (data) {
    data.pageLayout = detected.version === "modern" ? "modern-scroll" : detected.pageLayout === "legacy-pagination" ? "legacy-pagination" : "unknown";
  }
  return { data, version: detected.version, pageLayout: detected.pageLayout };
}
var taobaoShopPage2 = {
  id: "builtin:taobao-shop",
  automationActions: {
    [TAOBAO_SHOP_EXPORT_PRODUCTS_CAPABILITY]: prepareTaobaoShopProducts
  },
  actions: {
    [TAOBAO_SHOP_EXPORT_PRODUCTS_CAPABILITY]: runTaobaoShopProductsAutomation,
    "taobao.shop.exportProfile": runTaobaoShopAction,
    [TAOBAO_SHOP_EXPORT_CATEGORY_LAYOUT_CAPABILITY]: runTaobaoShopAction,
    "taobao.shop.downloadHomepageAssets": runTaobaoShopAction,
    "taobao.shop.probeProductsMeta": runTaobaoShopAction,
    "taobao.shop.collectAllProducts": runTaobaoShopAction,
    "taobao.shop.collectCategoryProducts": runTaobaoShopAction,
    "taobao.shop.collectSearchProducts": runTaobaoShopAction
  },
  match: matchTaobaoShop,
  observations: () => taobaoShopObservations,
  observe: observeTaobaoShop,
  async extract(context) {
    let extracted = await extractVersionedShop(context);
    let data = extracted.data;
    for (const delayMs of [500, 900, 1400]) {
      if (extracted.version !== "unknown" && !shouldRetryShopExtract(data)) break;
      await context.sleep(delayMs);
      if (!await isStillOnPage2(context)) return null;
      const lockedVersion = extracted.version === "unknown" ? void 0 : { version: extracted.version, pageLayout: extracted.pageLayout };
      const next = await extractVersionedShop(context, lockedVersion);
      if (extracted.version === "unknown" || next.version === extracted.version) {
        extracted = next;
        if (shopScore(next.data) >= shopScore(data)) data = next.data;
      }
    }
    if (!data || extracted.version === "unknown") {
      return null;
    }
    data = seedTaobaoShopObservationData(context, data, extracted.version);
    return buildTaobaoShopViewModel3({
      data,
      url: context.url,
      title: context.title
    });
  }
};

// packages/tx/taobao/navigation.ts
function taobaoItemId(url) {
  try {
    return new URL(url).searchParams.get("id")?.trim() ?? "";
  } catch {
    return "";
  }
}
function resolveTaobaoSidePanelNavigation(previousUrl, url) {
  if (isTaobaoDetailUrl(url)) {
    if (!isTaobaoDetailUrl(previousUrl)) return { openable: true, action: "reload" };
    const previousItemId = taobaoItemId(previousUrl);
    const nextItemId = taobaoItemId(url);
    return {
      openable: true,
      action: previousItemId && previousItemId === nextItemId ? "keep" : "reload"
    };
  }
  if (isTaobaoSearchUrl(url)) {
    return {
      openable: true,
      action: isTaobaoSearchUrl(previousUrl) && previousUrl !== url ? "update" : "reload"
    };
  }
  if (isTaobaoShopUrl(url)) {
    if (!isTaobaoShopUrl(previousUrl)) return { openable: true, action: "reload" };
    if (previousUrl === url) return { openable: true, action: "keep" };
    const sameShop2 = taobaoShopUrlIdentityKey(previousUrl) === taobaoShopUrlIdentityKey(url);
    const previousLegacyScope = taobaoShopLegacyNavigationScopeKey(previousUrl);
    const nextLegacyScope = taobaoShopLegacyNavigationScopeKey(url);
    if (sameShop2 && previousLegacyScope && previousLegacyScope === nextLegacyScope) {
      return { openable: true, action: "keep" };
    }
    return {
      openable: true,
      action: sameShop2 ? "update" : "reload"
    };
  }
  if (isTaobaoShopFallbackCandidate(url)) return { openable: true, action: "reload" };
  return { openable: false };
}

// packages/tx/taobao/shop/open-probe.ts
var TAOBAO_SHOP_OPEN_PROBE_JS = `(() => {
  const version = ${TAOBAO_SHOP_PAGE_VERSION_JS}
  if (version.version === 'legacy') return { openable: false }
  const header = Array.from(document.querySelectorAll(
    '.shop-name,[class*="shopName"],[class*="ShopName"],[class*="storeName"],[class*="StoreName"]'
  )).find((node) => {
    const rect = node.getBoundingClientRect()
    const style = getComputedStyle(node)
    return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden'
      && String(node.textContent || '').trim()
  })
  const shelf = (${TAOBAO_SHOP_MODERN_MAIN_LIST_JS})(document)
  const roots = [window.__ICE_APP_CONTEXT__, window.__INITIAL_STATE__, window.__STORE_DATA__,
    window.__INIT_DATA__, window.__PAGE_DATA__, window.__shopData, window.g_config, window.shop_config, window.Shop]
    .filter((value) => value && typeof value === 'object')
  // Reuse the existing shop identity sources, but accept only explicit numeric shop/seller IDs.
  const seen = new Set()
  let identity = false
  for (let visits = 0; roots.length && visits < 600; visits += 1) {
    const value = roots.shift()
    if (!value || typeof value !== 'object' || seen.has(value)) continue
    seen.add(value)
    if (['shopId','shop_id','sellerId','seller_id'].some((key) => /^\\d+$/.test(String(value[key] || '')))) {
      identity = true
      break
    }
    for (const key of Object.keys(value).slice(0, 80)) {
      if (value[key] && typeof value[key] === 'object') roots.push(value[key])
    }
  }
  const openable = version.version === 'modern' && !!header && identity
    && Array.isArray(shelf.itemsCardData)
  if (openable) return { openable: true }
  // The document load event can precede React mounting. Only the host owns the bounded retry budget.
  return { openable: false, retry: true }
})()`;
function taobaoSidePanelOpenability(url) {
  if (classifyTaobaoUrl(url).matched) return { openable: true };
  if (!isTaobaoShopFallbackCandidate(url)) return { openable: false };
  return { openable: false, pageProbe: { script: TAOBAO_SHOP_OPEN_PROBE_JS } };
}

// packages/tx/taobao/search/browser-results.ts
function pageUrl(raw) {
  try {
    const url = new URL(raw);
    return ["http:", "https:"].includes(url.protocol) ? url : null;
  } catch {
    return null;
  }
}
function direct(url) {
  return url.hostname === "item.taobao.com" || url.hostname === "detail.tmall.com" || url.hostname.endsWith(".tmall.hk");
}
function identifyLink(href) {
  const url = pageUrl(href);
  if (!url) return null;
  const detail = direct(url);
  const redirect = url.hostname.endsWith(".taobao.com") && /(?:click|simba|redirect)/i.test(`${url.hostname}${url.pathname}`);
  if (!detail && !redirect) return null;
  const id = ["id", "itemId", "item_id", "auctionId"].map((key) => url.searchParams.get(key)?.trim()).find(Boolean) ?? "";
  return { id, redirect: !detail && redirect, rank: detail ? 2 : 1 };
}
var taobaoBrowserSearchResults = {
  id: "taobao",
  kind: "product",
  match(raw) {
    const url = pageUrl(raw);
    if (!url) return false;
    const host = url.hostname, path = url.pathname.toLowerCase();
    return host === "s.taobao.com" || host === "list.tmall.com" || host.endsWith(".taobao.com") && /(?:search|slist)/.test(path) || host.endsWith(".tmall.com") && /(?:search|list)/.test(path);
  },
  selectors: {
    anchor: 'a[href*="item.taobao.com/item.htm"],a[href*="detail.tmall.com/item.htm"],a[href*="item.htm?id="],a[href*="click.simba.taobao.com"]',
    card: '[class*="doubleCardWrapper"],[class*="DoubleCard"],[class*="itemCard"],[class*="ItemCard"],.tbpc-col.search-content-col',
    title: '[class*="title"],[class*="Title"]'
  },
  identifyLink,
  matchesClickTarget(canonicalHref, clickTargetHref) {
    const canonical = identifyLink(canonicalHref), target = identifyLink(clickTargetHref);
    if (!canonical || !target || !(canonical.id || canonical.redirect) || !(target.id || target.redirect)) return false;
    return !canonical.id && canonical.redirect || !target.id && target.redirect || canonical.id === target.id;
  },
  matchesDestination(expectedHref, actualUrl) {
    const expected = identifyLink(expectedHref), actual = pageUrl(actualUrl);
    if (!expected || !actual || !direct(actual)) return false;
    const identity2 = identifyLink(actual.href);
    return Boolean(identity2?.id && (!expected.id && expected.redirect || expected.id === identity2.id));
  }
};

// packages/tx/taobao/index.ts
var taobaoPlatformPackage = {
  manifest: taobaoPlatformManifest,
  searchResults: [taobaoBrowserSearchResults],
  checkPageAccess: checkTaobaoPageAccess,
  pages: [
    taobaoDetailPage,
    taobaoSearchPage2,
    taobaoShopPage2
  ],
  canOpenSidePanel({ url }) {
    return taobaoSidePanelOpenability(url);
  },
  resolveSidePanelNavigation({ previousUrl, url }) {
    return resolveTaobaoSidePanelNavigation(previousUrl, url);
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  taobaoDetailPage,
  taobaoPlatformPackage,
  taobaoSearchPage,
  taobaoShopPage
});
