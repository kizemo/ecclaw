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

// packages/xs/bi/index.ts
var bi_exports = {};
__export(bi_exports, {
  biBoundaryExplorePopularPage: () => biBoundaryExplorePopularPage,
  biCategoryLayoutPage: () => biCategoryLayoutPage,
  biChannelAnalysisNewPage: () => biChannelAnalysisNewPage,
  biChannelAnalysisPage: () => biChannelDetailPage,
  biChannelOverviewPage: () => biChannelOverviewPage,
  biClientManageOpenSeaPage: () => biClientManageOpenSeaPage,
  biDemandTrendPage: () => biDemandTrendPage,
  biEvaluationPage: () => biEvaluationPage,
  biExplosiveBuildDetailPage: () => biExplosiveBuildDetailPage,
  biHpOverviewPage: () => biHpOverviewPage,
  biHpPanoramaPage: () => biHpPanoramaPage,
  biMarketCapPage: () => biMarketCapPage,
  biMarketCompetitionDailyPage: () => biMarketCompetitionDailyPage,
  biMarketCompetitionPage: () => biMarketCompetitionPage,
  biMarketInsightPage: () => biMarketInsightPage,
  biMarketRankingPage: () => biMarketRankingPage,
  biMultiChannelPromotionPage: () => biMultiChannelPromotionPage,
  biMultiChannelSelectionPage: () => biMultiChannelSelectionPage,
  biNewMonitoringPage: () => biNewMonitoringPage,
  biOrderInquiryPage: () => biOrderInquiryPage,
  biPlatformPackage: () => biPlatformPackage,
  biPriceMonitoringPage: () => biPriceMonitoringPage,
  biPriceSegmentAnalysisPage: () => biPriceSegmentAnalysisPage,
  biProductDevelopmentPage: () => biProductDevelopmentPage,
  biProductOperationPage: () => biProductOperationPage,
  biProductOverviewPage: () => biProductOverviewPage,
  biProductPanoramaPage: () => biProductPanoramaPage,
  biProductStockPage: () => biProductStockPage,
  biProjectBoardManagedStoresPage: () => biProjectBoardManagedStoresPage,
  biSelectionAnalysisPage: () => biSelectionAnalysisPage,
  biSimilarAnalysisDetailPage: () => biSimilarAnalysisDetailPage,
  biTeamMemberDetailPage: () => biTeamMemberDetailPage,
  biTeamOverviewPage: () => biTeamOverviewPage,
  biTitleOptimizePage: () => biTitleOptimizePage
});
module.exports = __toCommonJS(bi_exports);

// packages/xs/bi/loading.ts
function withBiPageLoading(page5) {
  const observe = page5.observe;
  return {
    ...page5,
    async extract(context) {
      if (!page5.match(context)) return null;
      try {
        while (true) {
          const result = await page5.extract(context);
          if (result?.viewModel.contentState !== "loading") return result;
          await context.sleep(1500);
          const url = await context.eval("location.href");
          if (url !== context.url) return null;
        }
      } catch {
        return null;
      }
    },
    observe: observe ? async (context) => {
      const result = await observe(context);
      return result?.viewModel.contentState === "loading" ? null : result;
    } : void 0
  };
}

// packages/xs/bi/demand-trend/model.ts
var BI_DEMAND_TREND_MODULE = "demand-trend";
var BI_DEMAND_TREND_TITLE = "\u9700\u6C42\u8D8B\u52BF\u5206\u6790";
var BI_DEMAND_TREND_ANALYSIS_ACTION_ID = "bi-demand-trend-analysis";
var BI_DEMAND_TREND_YEAR_ANALYSIS_ACTION_ID = "bi-demand-trend-year-analysis";
var BI_DEMAND_TREND_ANALYSIS_LABEL = "\u5206\u6790\u5F53\u524D\u7C7B\u76EE\u7684\u9700\u6C42\u8D8B\u52BF\u6570\u636E";
var BI_DEMAND_TREND_YEAR_ANALYSIS_LABEL = "\u5206\u6790\u5F53\u524D\u7C7B\u76EE\u6700\u8FD1\u4E00\u5E74\u7684\u9700\u6C42\u8D8B\u52BF\u6570\u636E";
function biDemandTrendDatasetKey(data) {
  const filter = data.filter;
  const query = data.queryParams;
  return JSON.stringify({
    module: BI_DEMAND_TREND_MODULE,
    platform: keyPart(query?.platform),
    cateId: keyPart(query?.cateId),
    categoryName: keyPart(query?.categoryName),
    date: keyPart(query?.date),
    timeLabel: keyPart(filter.timeLabel),
    start: keyPart(filter.dateRange?.start),
    end: keyPart(filter.dateRange?.end),
    datesType: keyPart(query?.datesType)
  });
}
function biDemandTrendScopeKey(data) {
  return `bi:demand-trend:${stableHash(biDemandTrendDatasetKey(data))}`;
}
function biDemandTrendHasStreamContext(data) {
  const filter = data.filter;
  return data.pageState === "demand-trend" && data.pageDataState === "ready-with-data" && !biDemandTrendKeywordAnalysisEnabled(filter) && Boolean(
    keyPart(data.apiBase) && keyPart(filter.platform) && keyPart(filter.categoryId) && keyPart(filter.categoryName) && keyPart(filter.datesType) && keyPart(filter.pageType) === "category"
  );
}
function biDemandTrendIsAnalyzable(data) {
  return biDemandTrendHasStreamContext(data) && Boolean(normalizeStreamQueryParams(data.queryParams));
}
function biDemandTrendIsInitialLoading(data) {
  return data.pageState === "demand-trend" && data.pageDataState === "filter-loading" && (!keyPart(data.apiBase) || !keyPart(data.filter.platform));
}
function biDemandTrendPreviousMonth(now = /* @__PURE__ */ new Date()) {
  const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return `${previousMonth.getFullYear()}${String(previousMonth.getMonth() + 1).padStart(2, "0")}`;
}
function biDemandTrendIsPanelOpenable(data) {
  if (biDemandTrendIsInitialLoading(data)) return true;
  if (biDemandTrendHasStreamContext(data)) return true;
  const filter = data.filter;
  const pageType = keyPart(filter.pageType);
  const datesType = keyPart(filter.datesType).toLowerCase();
  if (data.pageState !== "demand-trend" || !keyPart(data.apiBase) || !keyPart(filter.platform)) return false;
  if (pageType === "keyword") return true;
  if (pageType !== "category") return false;
  if (!keyPart(filter.categoryId) || !keyPart(filter.categoryName)) return false;
  if (biDemandTrendKeywordAnalysisEnabled(filter)) return true;
  return Boolean(datesType);
}
function biDemandTrendFilterLabel(data) {
  return biDemandTrendFilterText(data.filter);
}
function biDemandTrendFilterText(filter) {
  return [
    filter.platformLabel || filter.platform || "\u5E73\u53F0\u672A\u8BC6\u522B",
    keyPart(filter.categoryName) || "\u7C7B\u76EE\u672A\u9009\u62E9",
    biDemandTrendTimeText(filter)
  ].filter(Boolean).join(" \xB7 ");
}
function biDemandTrendTimeText(filter) {
  const datesType = keyPart(filter.datesType).toLowerCase();
  const timeLabel = keyPart(filter.timeLabel);
  if (timeLabel) return datesType === "month" ? formatMonthText(timeLabel) : timeLabel;
  const range = [filter.dateRange?.start, filter.dateRange?.end].map(keyPart).filter(Boolean);
  if (range.length) return range.join("~");
  const month4 = keyPart(filter.month);
  if (datesType === "month" && month4) return formatMonthText(month4);
  const labels = {
    "7": "7\u5929",
    "14": "14\u5929",
    "30": "30\u5929",
    day: "\u65E5",
    week: "\u5468",
    month: "\u6708"
  };
  return labels[datesType] || datesType;
}
function biDemandTrendModuleTitle(_data) {
  return BI_DEMAND_TREND_TITLE;
}
function biDemandTrendKeywordAnalysisEnabled(filter) {
  return filter.isShowLayout === true;
}
function keyPart(value) {
  return value == null ? "" : String(value).trim();
}
function normalizeStreamQueryParams(query) {
  const cateId = keyPart(query?.cateId);
  const datesType = keyPart(query?.datesType);
  if (!cateId || !datesType) return null;
  return {
    platform: keyPart(query?.platform) || void 0,
    cateId,
    categoryName: keyPart(query?.categoryName) || void 0,
    datesType,
    date: keyPart(query?.date) || void 0
  };
}
function formatMonthText(value) {
  return value.replace(/\b(\d{4})-(\d{1,2})\b/g, (_, year, month4) => `${year}\u5E74${Number(month4)}\u6708`).replace(/\b(\d{4})(\d{2})\b/g, (_, year, month4) => `${year}\u5E74${Number(month4)}\u6708`);
}
function stableHash(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

// packages/xs/bi/market-ranking/model.ts
var BI_MARKET_RANKING_MODULE = "market-ranking";
var BI_MARKET_RANKING_ANALYSIS_ACTION_ID = "bi-market-ranking-analysis";
var RANKING_META = {
  product: {
    title: "\u5546\u54C1\u6392\u884C\u699C",
    componentKey: "bi_market_goods_ranking",
    suggestion: "\u5546\u54C1\u699C\u91CC\u6709\u54EA\u4E9B\u589E\u957F\u548C\u4EF7\u683C\u5E26\u673A\u4F1A\uFF1F",
    defaultQuery: "\u8BF7\u5206\u6790\u5F53\u524D\u5546\u54C1\u6392\u884C\u699C\uFF0C\u91CD\u70B9\u8BF4\u660E\u5934\u90E8\u5546\u54C1\u8868\u73B0\u3001\u589E\u957F\u8D8B\u52BF\u3001\u4EF7\u683C\u5E26\u673A\u4F1A\u548C\u7ADE\u4E89\u98CE\u9669\uFF0C\u5E76\u7ED9\u51FA\u53EF\u6267\u884C\u7684\u9009\u54C1\u5EFA\u8BAE\u3002"
  },
  store: {
    title: "\u5E97\u94FA\u6392\u884C\u699C",
    componentKey: "bi_market_shop_ranking",
    suggestion: "\u5E97\u94FA\u699C\u53CD\u6620\u51FA\u54EA\u4E9B\u7ADE\u4E89\u548C\u7ECF\u8425\u673A\u4F1A\uFF1F",
    defaultQuery: "\u8BF7\u5206\u6790\u5F53\u524D\u5E97\u94FA\u6392\u884C\u699C\uFF0C\u91CD\u70B9\u8BF4\u660E\u5934\u90E8\u5E97\u94FA\u8868\u73B0\u3001\u5E97\u94FA\u7C7B\u578B\u7ADE\u4E89\u683C\u5C40\u3001\u589E\u957F\u673A\u4F1A\u548C\u53EF\u501F\u9274\u7684\u7ECF\u8425\u7B56\u7565\u3002"
  },
  brand: {
    title: "\u54C1\u724C\u6392\u884C\u699C",
    componentKey: "bi_market_brand_ranking",
    suggestion: "\u54C1\u724C\u699C\u53CD\u6620\u51FA\u54EA\u4E9B\u5E02\u573A\u673A\u4F1A\uFF1F",
    defaultQuery: "\u8BF7\u5206\u6790\u5F53\u524D\u54C1\u724C\u6392\u884C\u699C\uFF0C\u91CD\u70B9\u8BF4\u660E\u5934\u90E8\u54C1\u724C\u8868\u73B0\u3001\u5E02\u573A\u96C6\u4E2D\u5EA6\u3001\u4EF7\u683C\u5E26\u5361\u4F4D\u3001\u6F5C\u5728\u673A\u4F1A\u548C\u7ADE\u4E89\u98CE\u9669\u3002"
  }
};
function biMarketRankingTitle(data) {
  const rankType = data.filter.rankType;
  return rankType ? RANKING_META[rankType].title : "\u5E02\u573A\u6392\u884C\u699C";
}
function biMarketRankingDefaultQuery(data) {
  const rankType = data.filter.rankType;
  return rankType ? RANKING_META[rankType].defaultQuery : "\u8BF7\u5206\u6790\u5F53\u524D\u5E02\u573A\u6392\u884C\u699C\u7684\u7ADE\u4E89\u683C\u5C40\u3001\u589E\u957F\u673A\u4F1A\u548C\u4E3B\u8981\u98CE\u9669\u3002";
}
function biMarketRankingSuggestion(data) {
  const rankType = data.filter.rankType;
  return rankType ? RANKING_META[rankType].suggestion : "\u5F53\u524D\u6392\u884C\u699C\u53CD\u6620\u51FA\u54EA\u4E9B\u5E02\u573A\u673A\u4F1A\uFF1F";
}
function biMarketRankingIsPanelOpenable(data) {
  return data.pageState === "market-ranking" && data.pageDataState === "filter-loading";
}
function biMarketRankingIsAnalyzable(data) {
  const query = data.queryParams;
  const hasDate = data.filter.datesType === "lastYear1" ? Boolean(query?.startMonth && query.endMonth) : Boolean(query?.month);
  return data.pageState === "market-ranking" && data.pageDataState === "ready-with-data" && Boolean(data.filter.rankType && data.filter.platform?.trim() && query?.categoryId && hasDate);
}
function biMarketRankingDatasetKey(data) {
  return JSON.stringify({
    module: BI_MARKET_RANKING_MODULE,
    rankType: data.filter.rankType,
    platform: data.filter.platform,
    queryParams: data.queryParams
  });
}
function biMarketRankingScopeKey(data) {
  return `bi:${BI_MARKET_RANKING_MODULE}:${stableHash2(biMarketRankingDatasetKey(data))}`;
}
function biMarketRankingTimeText(data) {
  const dateRange = data.filter.dateRange;
  return [dateRange?.start, dateRange?.end].filter(Boolean).filter((value, index, values) => index === 0 || value !== values[0]).join("~") || "\u65F6\u95F4\u672A\u8BC6\u522B";
}
function biMarketRankingCategoryText(data) {
  const categoryName = data.filter.categoryName?.trim() || "";
  const fullNames = data.filter.categoryFullName.map((item) => item.trim()).filter(Boolean);
  if (categoryName && fullNames.length > 0 && fullNames[fullNames.length - 1] !== categoryName) {
    fullNames.push(categoryName);
  }
  return fullNames.join(" > ") || categoryName || "\u7C7B\u76EE\u672A\u8BC6\u522B";
}
function biMarketRankingContextText(data) {
  return [
    `\u5E73\u53F0\uFF1A${data.filter.platform || "\u672A\u8BC6\u522B"}`,
    `\u7C7B\u76EE\uFF1A${biMarketRankingCategoryText(data)}`,
    `\u7EDF\u8BA1\u65F6\u95F4\uFF1A${biMarketRankingTimeText(data)}`
  ].join("\n");
}
function stableHash2(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

// packages/xs/bi/conversation.ts
var BI_MANAGED_ANALYSIS_INITIAL_ONLY = {
  firstTurn: "freeform",
  continuation: "llm",
  authenticationFailure: "surface-error"
};
var BI_MANAGED_ANALYSIS_CONTINUOUS = {
  firstTurn: "freeform",
  continuation: "managed-analysis",
  authenticationFailure: "fallback-to-llm"
};
var BI_CONVERSATION_AUTHORIZATION = { provider: "bi", defaultSource: "web" };
var DEFINITIONS = {
  "market-insight": ["__BI_MARKET_INSIGHT__", "bi-market-insight-analysis"],
  "market-ranking": ["__BI_MARKET_RANKING__", "bi-market-ranking-analysis"],
  "product-development": ["__BI_PRODUCT_DEVELOPMENT__", "bi-product-development-analysis"],
  "demand-trend": ["__BI_DEMAND_TREND__", "bi-demand-trend-analysis", "bi-demand-trend-year-analysis"],
  "title-optimize": ["__BI_TITLE_OPTIMIZE__", "bi-title-optimize-analysis"],
  evaluation: ["__BI_EVALUATION__", "bi-evaluation-analysis"],
  "category-layout": ["__BI_CATEGORY_LAYOUT__", "bi-category-layout-analysis"]
};
function biConversationActions(page5) {
  return DEFINITIONS[page5].slice(1).map((actionId) => ({ actionId, authorization: BI_CONVERSATION_AUTHORIZATION }));
}
function biConversationProbe(page5) {
  return `(() => {
    const bridge = window[${JSON.stringify(DEFINITIONS[page5][0])}];
    if (!bridge || typeof bridge.getContext !== 'function') return { url: location.href };
    const context = bridge.getContext();
    if (!context || typeof context !== 'object') return { url: location.href };
    const pick = (value, keys) => Object.fromEntries(keys.filter(k => value && value[k] !== undefined).map(k => [k, value[k]]));
    const keys = ['platform','platformLabel','cateId','categoryId','categoryName','categoryLevel','firstCateId',
      'categoryPath','rankType','month','datesType','date','startMonth','endMonth','pageType','isShowLayout',
      'shopId','shopPlatform','fullCateId','goodsId','projectId','checkedGoodsIds','dimension','type','listType','startDate','endDate','lstShopId'];
    const clone = value => {
      const out = pick(value, keys);
      if (value && value.dateRange) out.dateRange = pick(value.dateRange, ['start','end']);
      if (Array.isArray(value?.goodsList)) out.goodsList = value.goodsList.map(g => pick(g, ['goodsId','goodsName']));
      if (Array.isArray(value?.shopList)) out.shopList = value.shopList.map(s => pick(s, ['userid','dpmc']));
      return out;
    };
    return { url: location.href,
      categoryPlatform: ${page5 === "demand-trend" ? 'sessionStorage.getItem("categoryPlatform")' : "undefined"},
      context: { ready: context.ready, loading: context.loading, module: context.module,
        rankType: context.rankType, pageType: context.pageType, filter: clone(context.filter), queryParams: clone(context.queryParams) }
    };
  })()`;
}
function createBiConversationHandler(page5, match) {
  return async (context) => {
    if (!biConversationActions(page5).some((action) => action.actionId === context.actionId) || !match(context)) {
      return { ok: false, message: "\u8BF7\u56DE\u5230\u5BF9\u5E94\u7684\u5206\u6790\u9875\u9762\u540E\u91CD\u8BD5" };
    }
    if (!context.hostCapabilities?.includes("conversation-turn/v1")) {
      return { ok: false, message: "\u8BF7\u66F4\u65B0\u5BA2\u6237\u7AEF\u540E\u518D\u4F7F\u7528\u5F53\u524D\u5206\u6790\u529F\u80FD" };
    }
    try {
      const snapshot = await context.eval(biConversationProbe(page5));
      if (snapshot?.url !== context.url) return { ok: false, message: "\u9875\u9762\u5DF2\u5207\u6362\uFF0C\u8BF7\u5728\u5F53\u524D\u9875\u9762\u91CD\u65B0\u53D1\u8D77\u5206\u6790" };
      const prepared = prepareBiConversationContext(page5, snapshot, context.actionId);
      const query = context.turn?.query?.trim() || prepared?.defaultQuery;
      if (!prepared || !query) return { ok: false, message: "\u8BF7\u786E\u8BA4\u9875\u9762\u5DF2\u52A0\u8F7D\u5B8C\u6210\uFF0C\u5E76\u91CD\u65B0\u786E\u8BA4\u5F53\u524D\u7B5B\u9009\u548C\u52FE\u9009\u5185\u5BB9\u540E\u91CD\u8BD5" };
      const pageContext = { componentKey: prepared.componentKey, queryParams: prepared.queryParams };
      if (new TextEncoder().encode(JSON.stringify(pageContext)).byteLength > 15 * 1024) {
        return { ok: false, message: "\u5F53\u524D\u9009\u62E9\u5185\u5BB9\u8FC7\u591A\uFF0C\u8BF7\u51CF\u5C11\u9009\u62E9\u540E\u91CD\u8BD5" };
      }
      return { ok: true, request: { kind: "conversation-turn", version: 1, actionId: context.actionId, query, context: pageContext } };
    } catch {
      return { ok: false, message: "\u6682\u65F6\u65E0\u6CD5\u786E\u8BA4\u5F53\u524D\u9875\u9762\u6761\u4EF6\uFF0C\u8BF7\u7B49\u5F85\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5" };
    }
  };
}
function prepareBiConversationContext(page5, snapshot, actionId, now = /* @__PURE__ */ new Date()) {
  if (!biConversationActions(page5).some((action) => action.actionId === actionId)) return null;
  const context = record(snapshot.context);
  if (context.ready !== true || context.loading === true || context.module && context.module !== page5) return null;
  const f = record(context.filter), q = record(context.queryParams);
  const result = (componentKey, queryParams, defaultQuery) => ({ componentKey, queryParams, defaultQuery });
  if (page5 === "evaluation") {
    const queryParams = biEvaluationConversationParams(f);
    return queryParams ? result("bi_customer_evaluation", queryParams, "\u5206\u6790\u4E00\u4E0B\u5F53\u524D\u5546\u54C1\u7684\u5BA2\u6237\u9700\u6C42\u6570\u636E") : null;
  }
  if (page5 === "title-optimize") {
    const shopId = id(q.shopId), goodsId = id(f.goodsId);
    if (!shopId || !goodsId || f.shopId && id(f.shopId) !== shopId) return null;
    return result("bi_title_optimize", { shopId, goodsId, ...strings(q, ["platform", "fullCateId"]) }, "\u5206\u6790\u4E00\u4E0B\u5F53\u524D\u5546\u54C1\u7684\u6807\u9898\u4F18\u5316\u6570\u636E");
  }
  if (page5 === "category-layout") {
    const platform2 = channel(f.platform || q.platform);
    if (!["TX", "DY"].includes(platform2) || f.platform && q.platform && f.platform !== q.platform) return null;
    const ids = idList(q.lstShopId, 3), shops = records(q.shopList);
    const startDate = month(q.startDate), endDate = month(q.endDate);
    if (!ids || !startDate || !endDate || !monthSpan(startDate, endDate, 12) || shops.length !== ids.length) return null;
    const shopList = ids.map((userid) => shops.filter((shop) => id(shop.userid) === userid));
    if (shopList.some((matches) => matches.length !== 1 || !text(matches[0].dpmc))) return null;
    return result("bi_category_layout", {
      platform: platform2,
      lstShopId: ids,
      shopList: shopList.map(([shop]) => ({ userid: id(shop.userid), dpmc: text(shop.dpmc) })),
      startDate,
      endDate,
      ...strings(q, ["dimension", "type", "listType"])
    }, "\u5206\u6790\u4E00\u4E0B\u5F53\u524D\u5E97\u94FA\u7684\u54C1\u7C7B\u5E03\u5C40\u6570\u636E");
  }
  const platform = sourceChannel(page5, f, snapshot.categoryPlatform);
  if (!platform) return null;
  if (page5 === "market-ranking") {
    const rankType = text(context.rankType || f.rankType);
    if (snapshot.url && new URL(String(snapshot.url)).searchParams.get("rankType") !== rankType) return null;
    if (context.rankType && f.rankType && context.rankType !== f.rankType) return null;
    const keys = { product: "bi_market_goods_ranking", store: "bi_market_shop_ranking", brand: "bi_market_brand_ranking" };
    const categoryId = id(q.categoryId), categoryPath = idList(f.categoryPath);
    if (!keys[rankType] || !categoryId || !categoryPath || categoryPath.at(-1) !== categoryId || f.categoryId && id(f.categoryId) !== categoryId) return null;
    if (rankType === "brand" && platform !== "TX") return null;
    const dates2 = rankingDates(q, platform);
    if (!dates2) return null;
    const defaultQuery = biMarketRankingDefaultQuery({ filter: { rankType, categoryPath: [], categoryFullName: [] } });
    return result(keys[rankType], { platform, categoryId, categoryPath, ...dates2 }, defaultQuery);
  }
  const cateId = id(q.cateId), filterId = f.cateId || f.categoryId;
  if (!cateId || filterId && id(filterId) !== cateId) return null;
  const firstCateId = id(f.firstCateId || q.firstCateId);
  if ((f.firstCateId || q.firstCateId) && !firstCateId) return null;
  const categoryName = text(q.categoryName || f.categoryName);
  if (!firstCateId && !categoryName) return null;
  const category = { platform, cateId, ...firstCateId ? { firstCateId } : {}, ...categoryName ? { categoryName } : {} };
  if (page5 === "market-insight") {
    const startMonth = month(q.startMonth), endMonth = month(q.endMonth);
    if (!startMonth || !endMonth || !monthSpan(startMonth, endMonth, platform === "TX" ? 12 : 1)) return null;
    if (startMonth !== endMonth && monthSpan(startMonth, endMonth, 12) !== 12) return null;
    return result("bi_market_insight", { ...category, ...strings(q, ["categoryLevel"]), startMonth, endMonth }, "\u5206\u6790\u4E00\u4E0B\u5F53\u524D\u7C7B\u76EE\u7684\u5E02\u573A\u6D1E\u5BDF\u6570\u636E");
  }
  if (page5 === "demand-trend" && (text(f.pageType || context.pageType) !== "category" || f.isShowLayout === true)) return null;
  if (actionId === "bi-demand-trend-year-analysis") {
    return result("bi_demand_trend_for_year", { ...category, datesType: "month", date: biDemandTrendPreviousMonth(now) }, "\u5206\u6790\u5F53\u524D\u7C7B\u76EE\u6700\u8FD1\u4E00\u5E74\u7684\u9700\u6C42\u8D8B\u52BF\u6570\u636E");
  }
  const dates = demandDates(q, f, platform);
  if (!dates) return null;
  return result(
    page5 === "product-development" ? "bi_demand_insight" : "bi_demand_trend",
    { ...category, ...dates, ...page5 === "product-development" ? strings(q, ["shopId", "shopPlatform"]) : {} },
    page5 === "product-development" ? `\u5206\u6790\u4E00\u4E0B\u5F53\u524D\u7C7B\u76EE\u201C${categoryName || cateId}\u201D\u7684\u8BCD\u6839\u548C\u9700\u6C42\u76F8\u5173\u6570\u636E` : "\u5206\u6790\u5F53\u524D\u7C7B\u76EE\u7684\u9700\u6C42\u8D8B\u52BF\u6570\u636E"
  );
}
function biEvaluationConversationParams(f) {
  const projectId = id(f.projectId), ids = idList(f.checkedGoodsIds, 6), goods = records(f.goodsList);
  if (!projectId || !ids) return null;
  const matches = ids.map((goodsId) => goods.filter((item) => id(item.goodsId) === goodsId));
  if (matches.some((items) => items.length !== 1)) return null;
  return { projectId, goodsList: matches.map(([item]) => ({ goodsId: id(item.goodsId), ...strings(item, ["goodsName"]) })) };
}
function sourceChannel(page5, f, stored) {
  if (page5 !== "product-development" && page5 !== "demand-trend") return channel(f.platform);
  const source = channel(page5 === "product-development" ? f.platformLabel : stored);
  const loaded = channel(f.platform);
  const label = channel(f.platformLabel);
  const agrees = (value) => value === source || source === "DYNEW" && value === "DY";
  if (!source || !loaded || !agrees(loaded) || label && !agrees(label)) return "";
  return source;
}
function channel(value) {
  const s = text(value);
  return ["TX", "DY", "DYNEW"].includes(s) ? s : "";
}
function record(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}
function records(value) {
  return Array.isArray(value) ? value.map(record) : [];
}
function text(value) {
  return typeof value === "string" ? value.trim() : "";
}
function id(value) {
  const s = typeof value === "number" && Number.isSafeInteger(value) ? String(value) : text(value);
  return /^[1-9]\d*$/.test(s) ? s : "";
}
function idList(value, max = Infinity) {
  if (!Array.isArray(value) || !value.length || value.length > max) return null;
  const ids = value.map(id);
  return ids.every(Boolean) && new Set(ids).size === ids.length ? ids : null;
}
function strings(value, keys) {
  return Object.fromEntries(keys.map((k) => [k, text(value[k])]).filter(([, v]) => v));
}
function month(value) {
  const s = text(value).replace(/^(\d{4})(\d{2})$/, "$1-$2");
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(s) ? s : "";
}
function monthSpan(start, end, max) {
  const count = (+end.slice(0, 4) - +start.slice(0, 4)) * 12 + +end.slice(5) - +start.slice(5) + 1;
  return count >= 1 && count <= max ? count : 0;
}
function rankingDates(q, platform) {
  if (q.month) return !q.startMonth && !q.endMonth && month(q.month) ? { month: month(q.month) } : null;
  const startMonth = month(q.startMonth), endMonth = month(q.endMonth);
  return platform === "TX" && startMonth && endMonth && monthSpan(startMonth, endMonth, 12) ? { startMonth, endMonth } : null;
}
function day(value) {
  const s = text(value).replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return "";
  const parsed = /* @__PURE__ */ new Date(`${s}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === s ? s : "";
}
function demandDates(q, f, platform) {
  const datesType = typeof q.datesType === "number" ? String(q.datesType) : text(q.datesType);
  const date8 = typeof q.date === "number" ? String(q.date) : text(q.date);
  if (datesType === "month") return month(date8) ? { datesType, date: month(date8) } : null;
  const range = record(q.dateRange || f.dateRange);
  let dateRange;
  if (range.start || range.end) {
    const start = day(range.start), end = day(range.end);
    if (!start || !end || start > end) return null;
    dateRange = { start, end };
  }
  if (datesType === "week") return day(date8) ? { datesType, date: day(date8), ...dateRange ? { dateRange } : {} } : null;
  return platform === "TX" && ["7", "14", "30"].includes(datesType) && date8 === datesType ? { datesType, date: date8, ...dateRange ? { dateRange } : {} } : null;
}

// packages/xs/bi/page-module.ts
var BI_PAGE_CONTEXT_OBSERVATIONS = [{
  id: "bi-page-context",
  mode: "poll",
  intervalMs: 1e3,
  runImmediately: true
}];
function createBiPageModule(config) {
  const extract3 = async (context) => {
    const data = await config.read(context);
    const viewModel = config.viewModel(data, context);
    viewModel.suggestions = viewModel.suggestions?.map((suggestion) => suggestion.type === "managed-analysis" ? { ...suggestion, managedAnalysis: {
      ...suggestion.managedAnalysis ?? BI_MANAGED_ANALYSIS_INITIAL_ONLY,
      mode: "conversation-turn",
      authorization: BI_CONVERSATION_AUTHORIZATION
    } } : suggestion);
    return { data, viewModel };
  };
  const extractVisible = async (context) => {
    const result = await extract3(context);
    if (config.readiness.isReady(result.data)) return result;
    return config.readiness.canKeepPending?.(result.data) ? result : null;
  };
  return {
    id: config.id,
    match: config.match,
    prepareManagedAnalysis: createBiConversationHandler(config.conversationPage, config.match),
    observations: () => BI_PAGE_CONTEXT_OBSERVATIONS,
    extract: extractVisible,
    observe: extractVisible
  };
}
async function readBiPageProbe(context, source, narrow) {
  try {
    return narrow(await context.eval(source));
  } catch {
    return narrow({
      pageDataState: "unknown",
      diagnostics: ["\u9875\u9762\u72B6\u6001\u8BFB\u53D6\u5931\u8D25"]
    });
  }
}

// packages/xs/bi/urls.ts
var BI_ALLOWED_HOST_SUFFIXES = ["ecbis.cn", "ecbis.com"];
var BI_MY_PAGE_ROUTES = {
  "/workTable/mytd_cyxq_jyzk": { key: "td_cyxq_jyzk", label: "\u6211\u7684\u7ECF\u8425\u72B6\u51B5" },
  "/workTable/mytd_cyxq_zqsp": { key: "td_cyxq_zqsp", label: "\u6211\u8D1F\u8D23\u7684\u94FE\u63A5" },
  "/workTable/mytd_cyxq_glsp": { key: "td_cyxq_glsp", label: "\u6211\u53C2\u4E0E\u7BA1\u7406\u7684\u94FE\u63A5" },
  "/workTable/mytd_cyxq_zqdp": { key: "td_cyxq_zqdp", label: "\u6211\u8D1F\u8D23\u7684\u5E97\u94FA" },
  "/workTable/mytd_cyxq_gldp": { key: "td_cyxq_gldp", label: "\u6211\u53C2\u4E0E\u7BA1\u7406\u7684\u5E97\u94FA" },
  "/workTable/mytd_cyxq_zqlm": { key: "td_cyxq_zqlm", label: "\u6211\u8D1F\u8D23\u7684\u7C7B\u76EE" },
  "/workTable/mytd_cyxq_gllm": { key: "td_cyxq_gllm", label: "\u6211\u53C2\u4E0E\u7BA1\u7406\u7684\u7C7B\u76EE" },
  "/workTable/mytd_cyxq_fzkf": { key: "td_cyxq_fzkf", label: "\u6211\u8D1F\u8D23\u7684\u5BA2\u670D" },
  "/workTable/mytd_cyxq_glkf": { key: "td_cyxq_glkf", label: "\u6211\u53C2\u4E0E\u7BA1\u7406\u7684\u5BA2\u670D" },
  "/workTable/mytd_cyxq_zbcc": { key: "td_cyxq_zbcc", label: "\u6211\u8D1F\u8D23\u7684\u76F4\u64AD\u573A\u6B21" },
  "/workTable/mytd_cyxq_cyglzbdcc": { key: "td_cyxq_cyglzbdcc", label: "\u6211\u53C2\u4E0E\u7BA1\u7406\u7684\u76F4\u64AD\u573A\u6B21" },
  "/workTable/mytd_cyxq_fzddr": { key: "td_cyxq_fzddr", label: "\u6211\u8D1F\u8D23\u7684\u8FBE\u4EBA" },
  "/workTable/mytd_cyxq_cyglddr": { key: "td_cyxq_cyglddr", label: "\u6211\u53C2\u4E0E\u7BA1\u7406\u7684\u8FBE\u4EBA" },
  "/workTable/mytd_cyxq_gltd": { key: "td_cyxq_gltd", label: "\u6211\u7BA1\u7406\u7684\u56E2\u961F" }
};
function isBiHost(hostname) {
  const host = hostname.trim().toLowerCase();
  return BI_ALLOWED_HOST_SUFFIXES.some((suffix) => host === suffix || host.endsWith(`.${suffix}`));
}
function biSystemPageKind(url) {
  try {
    const u = new URL(url);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    if (!isBiHost(u.hostname)) return null;
    const path = u.pathname.replace(/\/+$/, "") || "/";
    if (path === "/workTable/channelOverview") return "channel-overview";
    if (path === "/workTable/channelAnalysis") return "channel-analysis";
    if (path === "/workTable/channelAnalysisNew") return "channel-analysis-new";
    if (path === "/workTable/productOverview") return "product-overview";
    if (path === "/workTable/productPanorama") return "product-panorama";
    if (path === "/workTable/productOperation") return "product-operation";
    if (path === "/workTable/productStock") return "product-stock";
    if (path === "/workTable/hpOverview") return "hp-overview";
    if (path === "/workTable/hpPanorama") return "hp-panorama";
    if (path === "/workTable/teamOverview") return "team-overview";
    if (path === "/workTable/teamMemberDetail") return "team-member-detail";
    if (biMyPageFromPath(path)) return "team-member-detail";
    if (path === "/workTable/productDevelopment") return "product-development";
    if (path === "/workTable/titleOptimize") return "title-optimize";
    if (path === "/workTable/demandInsight") return "demand-trend";
    if (path === "/workTable/marketCap") return "market-cap";
    if (path === "/workTable/marketCompetition") return "market-competition";
    if (path === "/workTable/marketCompetitionDaily") return "market-competition-daily";
    if (path === "/workTable/marketInsight") return "market-insight";
    if (path === "/workTable/marketInsightRank" && biMarketRankingTypeFromUrl(url)) {
      return "market-ranking";
    }
    if (path === "/workTable/volumeAnalysisResult") return "evaluation";
    if (path === "/workTable/categoryLayout" || path === "/workTable/marketInsightRank/categoryAnalysis") {
      return "category-layout";
    }
    if (path === "/workTable/ztcExtension") return "multi-channel-promotion";
    if (path === "/workTable/multiChannelSelection") return "multi-channel-selection";
    if (path === "/workTable/priceSegmentAnalysis") return "price-segment-analysis";
    if (path === "/workTable/selectOption") return "selection-analysis";
    if (path === "/workTable/newMonitoring") return "new-monitoring";
    if (path === "/workTable/newPriceMonitoring") return "price-monitoring";
    if (path === "/workTable/orderInquiry") return "order-inquiry";
    if (path === "/workTable/explosiveBuildDetail" && biExplosiveBuildPlanIdFromUrl(url)) return "explosive-build-detail";
    if (path === "/workTable/similarAnalysisDetail") {
      return "similar-analysis-detail";
    }
    if (path === "/workTable/clientManage" && u.searchParams.getAll("view").length === 1 && u.searchParams.get("view") === "open") return "client-manage-open-sea";
    if (path === "/workTable/projectBoard" && u.searchParams.getAll("tab").length === 1 && u.searchParams.get("tab") === "gldp") return "project-board-managed-stores";
    if (path === "/workTable/boundaryExplore/popular") {
      return "boundary-explore-popular";
    }
    return null;
  } catch {
    return null;
  }
}
function isBiChannelOverviewUrl(url) {
  return biSystemPageKind(url) === "channel-overview";
}
function isBiChannelAnalysisUrl(url) {
  return biSystemPageKind(url) === "channel-analysis";
}
function isBiChannelAnalysisNewUrl(url) {
  return biSystemPageKind(url) === "channel-analysis-new";
}
function isBiProductOverviewUrl(url) {
  return biSystemPageKind(url) === "product-overview";
}
function isBiProductPanoramaUrl(url) {
  return biSystemPageKind(url) === "product-panorama";
}
function isBiProductOperationUrl(url) {
  return biSystemPageKind(url) === "product-operation";
}
function isBiProductStockUrl(url) {
  return biSystemPageKind(url) === "product-stock";
}
function isBiHpOverviewUrl(url) {
  return biSystemPageKind(url) === "hp-overview";
}
function isBiHpPanoramaUrl(url) {
  return biSystemPageKind(url) === "hp-panorama";
}
function isBiTeamOverviewUrl(url) {
  return biSystemPageKind(url) === "team-overview";
}
function isBiTeamMemberDetailUrl(url) {
  return biSystemPageKind(url) === "team-member-detail";
}
function biMyPageFromUrl(url) {
  try {
    const u = new URL(url);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    if (!isBiHost(u.hostname)) return null;
    const path = u.pathname.replace(/\/+$/, "") || "/";
    return biMyPageFromPath(path);
  } catch {
    return null;
  }
}
function isBiMyUrl(url) {
  return biMyPageFromUrl(url) !== null;
}
function isBiProductDevelopmentUrl(url) {
  return biSystemPageKind(url) === "product-development";
}
function isBiTitleOptimizeUrl(url) {
  return biSystemPageKind(url) === "title-optimize";
}
function isBiDemandTrendUrl(url) {
  return biSystemPageKind(url) === "demand-trend";
}
function isBiMarketCapUrl(url) {
  return biSystemPageKind(url) === "market-cap";
}
function isBiMarketCompetitionUrl(url) {
  return biSystemPageKind(url) === "market-competition";
}
function isBiMarketCompetitionDailyUrl(url) {
  return biSystemPageKind(url) === "market-competition-daily";
}
function isBiMarketInsightUrl(url) {
  return biSystemPageKind(url) === "market-insight";
}
function isBiMarketRankingUrl(url) {
  return biSystemPageKind(url) === "market-ranking";
}
function isBiMarketRankingPreparingUrl(url) {
  try {
    const u = new URL(url);
    if (u.protocol !== "http:" && u.protocol !== "https:") return false;
    if (!isBiHost(u.hostname)) return false;
    const path = u.pathname.replace(/\/+$/, "") || "/";
    if (path !== "/workTable/marketInsightRank") return false;
    return !u.searchParams.get("rankType")?.trim();
  } catch {
    return false;
  }
}
function biMarketRankingPendingOpenability(url) {
  return isBiMarketRankingPreparingUrl(url) ? { openable: false, preparing: true } : { openable: false };
}
function biMarketRankingTypeFromUrl(url) {
  try {
    const rankType = new URL(url).searchParams.get("rankType");
    return rankType === "product" || rankType === "store" || rankType === "brand" ? rankType : null;
  } catch {
    return null;
  }
}
function isBiEvaluationUrl(url) {
  return biSystemPageKind(url) === "evaluation";
}
function isBiCategoryLayoutUrl(url) {
  return biSystemPageKind(url) === "category-layout";
}
function isBiMultiChannelPromotionUrl(url) {
  return biSystemPageKind(url) === "multi-channel-promotion";
}
function isBiMultiChannelSelectionUrl(url) {
  return biSystemPageKind(url) === "multi-channel-selection";
}
function isBiPriceSegmentAnalysisUrl(url) {
  return biSystemPageKind(url) === "price-segment-analysis";
}
function isBiSelectionAnalysisUrl(url) {
  return biSystemPageKind(url) === "selection-analysis";
}
function isBiNewMonitoringUrl(url) {
  return biSystemPageKind(url) === "new-monitoring";
}
function isBiPriceMonitoringUrl(url) {
  return biSystemPageKind(url) === "price-monitoring";
}
function isBiOrderInquiryUrl(url) {
  return biSystemPageKind(url) === "order-inquiry";
}
function isBiExplosiveBuildDetailUrl(url) {
  return biSystemPageKind(url) === "explosive-build-detail";
}
function isBiSimilarAnalysisDetailUrl(url) {
  return biSystemPageKind(url) === "similar-analysis-detail";
}
function biExplosiveBuildPlanIdFromUrl(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
    if (!isBiHost(parsed.hostname)) return "";
    const path = parsed.pathname.replace(/\/+$/, "") || "/";
    if (path !== "/workTable/explosiveBuildDetail") return "";
    const values = parsed.searchParams.getAll("planId");
    if (values.length !== 1) return "";
    const planId = values[0]?.trim() ?? "";
    if (!planId || Array.from(planId).length > 128) return "";
    return planId;
  } catch {
    return "";
  }
}
function isBiClientManageOpenSeaUrl(url) {
  return biSystemPageKind(url) === "client-manage-open-sea";
}
function isBiProjectBoardManagedStoresUrl(url) {
  return biSystemPageKind(url) === "project-board-managed-stores";
}
function isBiBoundaryExplorePopularUrl(url) {
  return biSystemPageKind(url) === "boundary-explore-popular";
}
function biMyPageFromPath(path) {
  return Object.prototype.hasOwnProperty.call(BI_MY_PAGE_ROUTES, path) ? BI_MY_PAGE_ROUTES[path] : null;
}

// packages/xs/bi/category-layout/model.ts
var BI_CATEGORY_LAYOUT_MODULE = "category-layout";
var BI_CATEGORY_LAYOUT_TITLE = "\u54C1\u7C7B\u5E03\u5C40\u5206\u6790";
var BI_CATEGORY_LAYOUT_ANALYSIS_ACTION_ID = "bi-category-layout-analysis";
var BI_CATEGORY_LAYOUT_ANALYSIS_LABEL = "\u5206\u6790\u4E00\u4E0B\u5F53\u524D\u5E97\u94FA\u7684\u54C1\u7C7B\u5E03\u5C40\u6570\u636E";
function biCategoryLayoutDatasetKey(data) {
  return JSON.stringify({
    module: BI_CATEGORY_LAYOUT_MODULE,
    queryParams: normalizeStreamQueryParams2(data.queryParams),
    shopInfo: data.filter.shopInfo ?? null,
    goodsList: data.filter.goodsList ?? null
  });
}
function biCategoryLayoutScopeKey(data) {
  return `bi:category-layout:${stableHash3(biCategoryLayoutDatasetKey(data))}`;
}
function biCategoryLayoutHasStreamContext(data) {
  return data.pageState === "category-layout" && data.pageDataState === "ready-with-data" && Boolean(data.apiBase?.trim()) && (hasShopInfo(data) || hasGoodsList(data)) && Boolean(normalizeStreamQueryParams2(data.queryParams));
}
function biCategoryLayoutIsAnalyzable(data) {
  return biCategoryLayoutHasStreamContext(data);
}
function biCategoryLayoutIsInitialLoading(data) {
  return data.pageState === "category-layout" && data.pageDataState === "filter-loading";
}
function biCategoryLayoutIsPanelOpenable(data) {
  return biCategoryLayoutIsInitialLoading(data) || biCategoryLayoutHasStreamContext(data);
}
function biCategoryLayoutFilterText(data) {
  const shop = data.filter.shopInfo?.shops[0]?.shopName || data.filter.shopInfo?.shops[0]?.shopId || data.filter.goodsList?.shopIdList[0] || "\u5E97\u94FA\u672A\u8BC6\u522B";
  const params = data.filter.shopInfo ?? data.filter.goodsList;
  const time = params ? [params.startDate, params.endDate].filter(Boolean).join("~") : "";
  return [shop, time || "\u65F6\u95F4\u672A\u8BC6\u522B"].join(" \xB7 ");
}
function biCategoryLayoutModuleTitle(_data) {
  return BI_CATEGORY_LAYOUT_TITLE;
}
function hasShopInfo(data) {
  const p = data.filter.shopInfo;
  return Boolean(p?.dimension && p.startDate && p.endDate && p.shops.some((shop) => shop.shopId));
}
function hasGoodsList(data) {
  const p = data.filter.goodsList;
  return Boolean(p?.dimension && p.startDate && p.endDate && p.shopIdList.some(Boolean));
}
function normalizeStreamQueryParams2(query) {
  const lstShopId = (query?.lstShopId ?? []).map(keyPart2).filter(Boolean);
  const shopList = query?.shopList ?? [];
  const startDate = keyPart2(query?.startDate);
  const endDate = keyPart2(query?.endDate);
  if (!lstShopId.length || !shopList.length || !startDate || !endDate) return null;
  return {
    lstShopId,
    shopList,
    startDate,
    endDate,
    dimension: keyPart2(query?.dimension) || void 0,
    type: keyPart2(query?.type) || void 0,
    listType: keyPart2(query?.listType) || void 0
  };
}
function keyPart2(value) {
  return value == null ? "" : String(value).trim();
}
function stableHash3(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

// packages/xs/bi/category-layout/normalize.ts
function emptyBiCategoryLayoutPayload(input) {
  const queryParams = normalizeCategoryLayoutQueryParams(input.queryParams);
  const filter = normalizeCategoryLayoutFilter(input.filter, queryParams);
  return {
    url: input.url,
    pageTitle: input.title,
    capturedAt: (/* @__PURE__ */ new Date()).toISOString(),
    apiBase: text2(input.apiBase) || void 0,
    pageState: "category-layout",
    pageDataState: normalizePageDataState(input.pageDataState, filter),
    filter,
    queryParams,
    diagnostics: input.diagnostics
  };
}
function narrowBiCategoryLayoutProbeResult(value) {
  const record20 = asRecord(value);
  const queryParams = normalizeCategoryLayoutQueryParams(asRecord(record20?.queryParams) ?? void 0);
  const filter = normalizeCategoryLayoutFilter({
    shopInfo: asRecord(record20?.shopInfo) ?? void 0,
    goodsList: asRecord(record20?.goodsList) ?? void 0,
    title: text2(record20?.title)
  }, queryParams);
  return {
    pageDataState: normalizePageDataState(text2(record20?.pageDataState), filter),
    pageTitle: text2(record20?.pageTitle) || void 0,
    apiBase: text2(record20?.apiBase) || void 0,
    filter,
    queryParams,
    diagnostics: Array.isArray(record20?.diagnostics) ? record20.diagnostics.map(text2).filter(Boolean) : void 0
  };
}
function normalizeCategoryLayoutFilter(input, queryParams) {
  const derived = filterFromQueryParams(queryParams);
  return {
    shopInfo: normalizeShopInfo(input?.shopInfo) ?? derived.shopInfo,
    goodsList: normalizeGoodsList(input?.goodsList) ?? derived.goodsList,
    title: text2(input?.title) || void 0
  };
}
function normalizeCategoryLayoutQueryParams(input) {
  const lstShopId = Array.isArray(input?.lstShopId) ? input.lstShopId.map(text2).filter(Boolean) : [];
  const shopList = normalizePlainRecords(input?.shopList);
  const queryParams = {
    lstShopId,
    shopList,
    startDate: normalizeMonth(input?.startDate) || void 0,
    endDate: normalizeMonth(input?.endDate) || void 0,
    dimension: text2(input?.dimension) || void 0,
    type: text2(input?.type) || void 0,
    listType: text2(input?.listType) || void 0
  };
  return queryParams.lstShopId.length || queryParams.shopList.length || queryParams.startDate || queryParams.endDate || queryParams.dimension || queryParams.type || queryParams.listType ? queryParams : void 0;
}
function filterFromQueryParams(queryParams) {
  if (!queryParams) return {};
  const dimension = queryParams.dimension || "month";
  const startDate = queryParams.startDate ?? "";
  const endDate = queryParams.endDate ?? "";
  return {
    shopInfo: {
      dimension,
      startDate,
      endDate,
      shops: normalizeShops(queryParams.shopList)
    },
    goodsList: {
      dimension,
      startDate,
      endDate,
      shopIdList: queryParams.lstShopId
    }
  };
}
function normalizeShopInfo(value) {
  const record20 = asRecord(value);
  if (!record20) return void 0;
  const shops = normalizeShops(record20.shops);
  const params = {
    dimension: text2(record20.dimension),
    startDate: normalizeMonth(record20.startDate),
    endDate: normalizeMonth(record20.endDate),
    shops
  };
  return params.dimension || params.startDate || params.endDate || params.shops.length ? params : void 0;
}
function normalizeGoodsList(value) {
  const record20 = asRecord(value);
  if (!record20) return void 0;
  const shopIdList = Array.isArray(record20.shopIdList) ? record20.shopIdList.map(text2).filter(Boolean) : [];
  const params = {
    dimension: text2(record20.dimension),
    startDate: normalizeMonth(record20.startDate),
    endDate: normalizeMonth(record20.endDate),
    shopIdList
  };
  return params.dimension || params.startDate || params.endDate || params.shopIdList.length ? params : void 0;
}
function normalizeShops(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const record20 = asRecord(item);
    const shopId = text2(record20?.shopId || record20?.userid || item);
    if (!shopId) return null;
    return { shopId, shopName: text2(record20?.shopName || record20?.dpmc) || void 0 };
  }).filter((item) => item !== null);
}
function normalizePlainRecords(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const record20 = asRecord(item);
    if (!record20) return null;
    const output = {};
    for (const [key, rawValue] of Object.entries(record20)) {
      const value2 = normalizePlainValue(rawValue);
      if (value2 !== void 0) output[key] = value2;
    }
    return Object.keys(output).length ? output : null;
  }).filter((item) => item !== null);
}
function normalizePlainValue(value) {
  if (value == null) return void 0;
  if (Array.isArray(value)) return value.map(normalizePlainValue).filter((item) => item !== void 0);
  if (typeof value === "object") {
    const record20 = asRecord(value);
    if (!record20) return void 0;
    const output = {};
    for (const [key, rawValue] of Object.entries(record20)) {
      const item = normalizePlainValue(rawValue);
      if (item !== void 0) output[key] = item;
    }
    return output;
  }
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return value;
  return void 0;
}
function normalizePageDataState(value, filter) {
  const raw = text2(value);
  if (raw === "filter-loading" || raw === "ready-with-data" || raw === "unknown") return raw;
  if (!hasShopInfo2(filter) && !hasGoodsList2(filter)) return "filter-loading";
  return "unknown";
}
function hasShopInfo2(filter) {
  const p = filter.shopInfo;
  return Boolean(p?.dimension && p.startDate && p.endDate && p.shops.some((shop) => shop.shopId));
}
function hasGoodsList2(filter) {
  const p = filter.goodsList;
  return Boolean(p?.dimension && p.startDate && p.endDate && p.shopIdList.some(Boolean));
}
function normalizeMonth(value) {
  const raw = text2(value);
  if (/^\d{4}-\d{2}$/.test(raw)) return raw;
  if (/^\d{6}$/.test(raw)) return `${raw.slice(0, 4)}-${raw.slice(4)}`;
  if (/^\d{8}$/.test(raw)) return `${raw.slice(0, 4)}-${raw.slice(4, 6)}`;
  return raw;
}
function text2(value) {
  return value == null ? "" : String(value).trim();
}
function asRecord(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/category-layout/probe.ts
var BI_CATEGORY_LAYOUT_PROBE_JS = `(function(){
  try {
    var pageTitle = (document.title || 'BI \u7CFB\u7EDF').slice(0, 120);
    function cleanText(value) {
      return String(value == null ? '' : value).replace(/\\s+/g, ' ').trim();
    }
    function asRecord(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    }
    function normalizeMonth(value) {
      var raw = cleanText(value);
      if (/^\\d{4}-\\d{2}$/.test(raw)) return raw;
      if (/^\\d{6}$/.test(raw)) return raw.slice(0, 4) + '-' + raw.slice(4);
      if (/^\\d{8}$/.test(raw)) return raw.slice(0, 4) + '-' + raw.slice(4, 6);
      return raw;
    }
    function normalizeShops(value) {
      if (!Array.isArray(value)) return [];
      return value.map(function(item) {
        var record = asRecord(item);
        var shopId = cleanText(record ? (record.shopId || record.userid) : item);
        if (!shopId) return null;
        return { shopId: shopId, shopName: cleanText(record ? (record.shopName || record.dpmc) : '') || undefined };
      }).filter(Boolean);
    }
    function clonePlain(value) {
      if (value == null) return undefined;
      if (Array.isArray(value)) return value.map(clonePlain).filter(function(item) { return item !== undefined; });
      if (typeof value === 'object') {
        var out = {};
        Object.keys(value).forEach(function(key) {
          var cloned = clonePlain(value[key]);
          if (cloned !== undefined) out[key] = cloned;
        });
        return out;
      }
      if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return value;
      return undefined;
    }
    function plainRecords(value) {
      if (!Array.isArray(value)) return [];
      return value.map(function(item) {
        return asRecord(item) ? clonePlain(item) : null;
      }).filter(Boolean);
    }
    function readContext() {
      var bridge = window.__BI_CATEGORY_LAYOUT__;
      if (!bridge) return null;
      if (typeof bridge.getContext === 'function') return asRecord(bridge.getContext());
      return asRecord(bridge);
    }

    var context = readContext();
    if (!context) {
      return {
        pageDataState: 'filter-loading',
        pageTitle: pageTitle,
        diagnostics: ['\u672A\u8BFB\u53D6\u5230 BI \u9875\u9762\u53C2\u6570']
      };
    }

    var query = asRecord(context.queryParams) || {};
    var apiBase = cleanText(window.__BI_API_BASE__);
    var lstShopId = Array.isArray(query.lstShopId) ? query.lstShopId.map(cleanText).filter(Boolean) : [];
    var shopList = plainRecords(query.shopList);
    var startDate = normalizeMonth(query.startDate);
    var endDate = normalizeMonth(query.endDate);
    var dimension = cleanText(query.dimension) || 'month';
    var shopInfo = {
      dimension: dimension,
      startDate: startDate,
      endDate: endDate,
      shops: normalizeShops(shopList)
    };
    var goodsList = {
      dimension: dimension,
      startDate: startDate,
      endDate: endDate,
      shopIdList: lstShopId
    };
    var diagnostics = [];
    if (!apiBase) diagnostics.push('BI \u9875\u9762\u53C2\u6570\u672A\u5B8C\u6574\u6302\u8F7D: apiBase');
    if (!lstShopId.length || !shopList.length || !startDate || !endDate) diagnostics.push('BI \u9875\u9762\u53C2\u6570\u672A\u5B8C\u6574\u6302\u8F7D: lstShopId, shopList, startDate, endDate');

    return {
      pageDataState: diagnostics.length ? 'filter-loading' : 'ready-with-data',
      pageTitle: pageTitle,
      apiBase: apiBase,
      shopInfo: shopInfo,
      goodsList: goodsList,
      queryParams: {
        lstShopId: lstShopId,
        shopList: shopList,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        dimension: cleanText(query.dimension) || undefined,
        type: cleanText(query.type) || undefined,
        listType: cleanText(query.listType) || undefined
      },
      title: cleanText(context.title),
      diagnostics: diagnostics.length ? diagnostics : undefined
    };
  } catch (err) {
    return { pageDataState: 'unknown', pageTitle: document.title || 'BI \u7CFB\u7EDF', diagnostics: ['\u9875\u9762\u72B6\u6001\u8BFB\u53D6\u5931\u8D25'] };
  }
})()`;

// packages/xs/bi/constants.ts
var BI_SYSTEM_DISPLAY_NAME = "BI \u7CFB\u7EDF";

// packages/xs/bi/util.ts
function compact(items) {
  return items.filter(Boolean);
}
function joinChineseList(items) {
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]}\uFF0C\u5E76${items[1]}`;
  return `${items.slice(0, -1).join("\u3001")}\uFF0C\u5E76${items[items.length - 1]}`;
}
function text3(value, fallback = "") {
  if (value == null) return fallback;
  const v = String(value).trim();
  return v || fallback;
}
function info(title, tags = []) {
  return {
    title,
    tags: compact(tags.map((item) => text3(item)))
  };
}
function defaultRefreshPolicy() {
  return {
    entityChange: "preserve-conversation",
    datasetChange: "replace-resources",
    pageChange: "ignore",
    urlChange: "refresh",
    contentChange: "refresh"
  };
}
function diagnostics(warnings) {
  return warnings?.length ? { warnings: [...warnings] } : void 0;
}
function statusSection(id2, title, message, tone = "neutral") {
  return {
    kind: "status",
    id: id2,
    title,
    message,
    tone
  };
}

// packages/xs/bi/category-layout/viewmodel.ts
function biCategoryLayoutViewModel(payload, url, sourceTitle) {
  const data = payload.data;
  const filterLabel = biCategoryLayoutFilterText(data);
  const analyzable = biCategoryLayoutIsAnalyzable(data);
  const initialLoading = biCategoryLayoutIsInitialLoading(data);
  const pendingMessage = "\u8BF7\u7B49\u5F85\u9875\u9762\u6570\u636E\u52A0\u8F7D\u5B8C\u6210\u3002\u5B8C\u6210\u540E\u5373\u53EF\u8BA9\u8FBE\u6BD4\u5206\u6790\u5F53\u524D\u5E97\u94FA\u7684\u54C1\u7C7B\u5E03\u5C40\u6570\u636E\u3002";
  return {
    schemaVersion: 1,
    ...initialLoading ? { contentState: "loading" } : {},
    site: "generic",
    platform: "third-party-data",
    module: `bi.${BI_CATEGORY_LAYOUT_MODULE}`,
    pageType: "report",
    identity: {
      key: `bi:${BI_CATEGORY_LAYOUT_MODULE}`,
      stableKey: biCategoryLayoutScopeKey(data),
      displayKey: BI_CATEGORY_LAYOUT_TITLE,
      sourceUrl: url,
      sourceTitle,
      entityType: "report",
      entityId: BI_CATEGORY_LAYOUT_MODULE
    },
    scope: { entityKey: `bi:${BI_CATEGORY_LAYOUT_MODULE}`, datasetKey: biCategoryLayoutDatasetKey(data), cacheKey: biCategoryLayoutScopeKey(data) },
    refreshPolicy: defaultRefreshPolicy(),
    resources: [],
    card: {
      title: BI_SYSTEM_DISPLAY_NAME,
      info: info(biCategoryLayoutModuleTitle(data), filterLabel.split(" \xB7 ")),
      sections: analyzable || initialLoading ? [] : [statusSection("bi-category-layout-pending", "\u6682\u4E0D\u53EF\u5206\u6790", pendingMessage, "warning")]
    },
    suggestions: analyzable ? [{
      id: BI_CATEGORY_LAYOUT_ANALYSIS_ACTION_ID,
      type: "managed-analysis",
      label: BI_CATEGORY_LAYOUT_ANALYSIS_LABEL,
      prompt: BI_CATEGORY_LAYOUT_ANALYSIS_LABEL
    }] : [],
    references: [],
    message: analyzable ? `\u5DF2\u8BFB\u53D6\u5F53\u524D${BI_CATEGORY_LAYOUT_TITLE}\u9875\uFF1A${filterLabel}\u3002\u53EF\u4EE5\u76F4\u63A5\u8BA9\u8FBE\u6BD4\u5206\u6790\u5F53\u524D\u5E97\u94FA\u7684\u54C1\u7C7B\u5E03\u5C40\u6570\u636E\u3002` : initialLoading ? void 0 : pendingMessage,
    diagnostics: diagnostics(data.diagnostics)
  };
}
function buildBiCategoryLayoutViewModel(input) {
  return biCategoryLayoutViewModel(input.payload, input.url, input.title);
}

// packages/xs/bi/category-layout/index.ts
var biCategoryLayoutPage = createBiPageModule({
  id: "builtin:bi-category-layout",
  conversationPage: "category-layout",
  match: (context) => isBiCategoryLayoutUrl(context.url),
  async read(context) {
    const probe = await readBiPageProbe(context, BI_CATEGORY_LAYOUT_PROBE_JS, narrowBiCategoryLayoutProbeResult);
    return emptyBiCategoryLayoutPayload({
      url: context.url,
      title: probe.pageTitle || context.title,
      pageDataState: probe.pageDataState,
      apiBase: probe.apiBase,
      filter: probe.filter,
      queryParams: probe.queryParams,
      diagnostics: probe.diagnostics
    });
  },
  viewModel(data, context) {
    return buildBiCategoryLayoutViewModel({
      payload: { data },
      url: context.url,
      title: context.title
    });
  },
  readiness: {
    isReady: biCategoryLayoutIsAnalyzable,
    canKeepPending: biCategoryLayoutIsPanelOpenable
  }
});

// packages/xs/bi/demand-trend/normalize.ts
function emptyBiDemandTrendPayload(input) {
  const filter = normalizeDemandTrendFilter(input.filter);
  const queryParams = normalizeDemandTrendQueryParams(input.queryParams);
  return {
    url: input.url,
    pageTitle: input.title,
    capturedAt: (/* @__PURE__ */ new Date()).toISOString(),
    apiBase: text4(input.apiBase) || void 0,
    pageState: "demand-trend",
    pageDataState: normalizePageDataState2(input.pageDataState, filter),
    filter,
    queryParams,
    diagnostics: input.diagnostics
  };
}
function narrowBiDemandTrendProbeResult(value) {
  const record20 = asRecord2(value);
  const filter = normalizeDemandTrendFilter({
    platform: text4(record20?.platform),
    platformLabel: text4(record20?.platformLabel),
    pageType: text4(record20?.pageType),
    categoryId: text4(record20?.categoryId),
    categoryName: text4(record20?.categoryName),
    timeLabel: text4(record20?.timeLabel),
    dateRange: asDateRange(record20?.dateRange),
    datesType: text4(record20?.datesType),
    month: text4(record20?.month),
    isShowLayout: record20?.isShowLayout === true,
    filterBrandKeyWord: record20?.filterBrandKeyWord === true
  });
  const queryParams = normalizeDemandTrendQueryParams(asRecord2(record20?.queryParams) ?? void 0);
  return {
    pageDataState: normalizePageDataState2(text4(record20?.pageDataState), filter),
    pageTitle: text4(record20?.pageTitle) || void 0,
    apiBase: text4(record20?.apiBase) || void 0,
    filter,
    queryParams,
    diagnostics: Array.isArray(record20?.diagnostics) ? record20.diagnostics.map(text4).filter(Boolean) : void 0
  };
}
function normalizeDemandTrendQueryParams(input) {
  const queryParams = {
    platform: normalizePlatform(text4(input?.platform)) || void 0,
    cateId: text4(input?.cateId) || void 0,
    categoryName: text4(input?.categoryName) || void 0,
    datesType: text4(input?.datesType) || void 0,
    date: text4(input?.date) || void 0
  };
  return Object.values(queryParams).some(Boolean) ? queryParams : void 0;
}
function normalizeDemandTrendFilter(input) {
  const platform = normalizePlatform(text4(input?.platform));
  const platformLabel3 = text4(input?.platformLabel) || platformLabelFor(platform);
  const dateRange = asDateRange(input?.dateRange);
  const month4 = normalizeMonth2(input?.month);
  return {
    platform,
    platformLabel: platformLabel3,
    pageType: text4(input?.pageType) || void 0,
    categoryId: text4(input?.categoryId) || void 0,
    categoryName: text4(input?.categoryName),
    timeLabel: text4(input?.timeLabel) || month4,
    dateRange,
    datesType: text4(input?.datesType) || void 0,
    month: month4 || void 0,
    isShowLayout: input?.isShowLayout === true,
    filterBrandKeyWord: input?.filterBrandKeyWord === true
  };
}
function normalizePageDataState2(value, filter) {
  const raw = text4(value);
  if (raw === "filter-loading" || raw === "ready-with-data" || raw === "unknown") return raw;
  if (!filter.platform || filter.pageType !== "category" || !filter.categoryId || !filter.categoryName || !text4(filter.datesType)) return "filter-loading";
  return "unknown";
}
function normalizePlatform(value) {
  const raw = value.trim();
  const upper = raw.toUpperCase();
  if (upper === "\u6DD8\u7CFB" || upper === "\u6DD8\u5B9D" || upper === "\u5929\u732B" || upper === "TB" || upper === "TMALL") return "TX";
  if (upper === "\u6296\u97F3" || upper === "DOUYIN") return "DY";
  return upper || raw;
}
function platformLabelFor(platform) {
  if (platform === "TX") return "\u6DD8\u7CFB";
  if (platform === "DY") return "\u6296\u97F3";
  return platform;
}
function normalizeMonth2(value) {
  const raw = text4(value);
  if (/^\d{4}-\d{2}$/.test(raw)) return raw;
  if (/^\d{6}$/.test(raw)) return `${raw.slice(0, 4)}-${raw.slice(4)}`;
  if (/^\d{8}$/.test(raw)) return `${raw.slice(0, 4)}-${raw.slice(4, 6)}`;
  return raw;
}
function asDateRange(value) {
  const record20 = asRecord2(value);
  if (!record20) return void 0;
  const start = text4(record20.start);
  const end = text4(record20.end);
  if (!start && !end) return void 0;
  return { start: start || void 0, end: end || void 0 };
}
function text4(value) {
  return value == null ? "" : String(value).trim();
}
function asRecord2(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/demand-trend/probe.ts
var BI_DEMAND_TREND_PROBE_JS = `(function(){
  try {
    var pageTitle = (document.title || 'BI \u7CFB\u7EDF').slice(0, 120);
    function cleanText(value) {
      return String(value == null ? '' : value).replace(/\\s+/g, ' ').trim();
    }
    function asRecord(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    }
    function cloneDateRange(value) {
      var range = asRecord(value);
      if (!range) return undefined;
      var start = cleanText(range.start);
      var end = cleanText(range.end);
      if (!start && !end) return undefined;
      return { start: start || undefined, end: end || undefined };
    }
    function normalizePlatform(raw, label) {
      var value = cleanText(raw);
      var upper = value.toUpperCase();
      if (upper === '\u6DD8\u7CFB' || upper === '\u6DD8\u5B9D' || upper === '\u5929\u732B' || upper === 'TB' || upper === 'TMALL') value = 'TX';
      else if (upper === '\u6296\u97F3' || upper === 'DOUYIN') value = 'DY';
      else value = upper || value;
      return {
        platform: value,
        platformLabel: cleanText(label) || (value === 'TX' ? '\u6DD8\u7CFB' : value === 'DY' ? '\u6296\u97F3' : value)
      };
    }
    function normalizeMonth(value) {
      var raw = cleanText(value);
      if (!raw) return '';
      if (/^\\d{4}-\\d{2}$/.test(raw)) return raw;
      if (/^\\d{6}$/.test(raw)) return raw.slice(0, 4) + '-' + raw.slice(4);
      if (/^\\d{8}$/.test(raw)) return raw.slice(0, 4) + '-' + raw.slice(4, 6);
      return raw;
    }
    function readContext() {
      var bridge = window.__BI_DEMAND_TREND__;
      if (!bridge) return null;
      if (typeof bridge.getContext === 'function') return asRecord(bridge.getContext());
      return asRecord(bridge);
    }

    var context = readContext();
    if (!context) {
      return {
        pageDataState: 'filter-loading',
        pageTitle: pageTitle,
        diagnostics: ['\u672A\u8BFB\u53D6\u5230 BI \u9875\u9762\u53C2\u6570']
      };
    }

    var filter = asRecord(context.filter) || {};
    var query = asRecord(context.queryParams) || {};
    var apiBase = cleanText(window.__BI_API_BASE__);
    var platform = normalizePlatform(filter.platform || query.platform, filter.platformLabel);
    var pageType = cleanText(filter.pageType || context.pageType);
    var categoryId = cleanText(filter.categoryId || query.cateId);
    var categoryName = cleanText(filter.categoryName || query.categoryName);
    var datesType = cleanText(filter.datesType || query.datesType);
    var month = normalizeMonth(filter.month || query.date);
    var timeLabel = cleanText(filter.timeLabel) || month;
    var dateRange = cloneDateRange(filter.dateRange);
    var isShowLayout = filter.isShowLayout === true;
    var filterBrandKeyWord = filter.filterBrandKeyWord === true;
    var missing = [];
    var diagnostics = [];
    if (!apiBase) missing.push('apiBase');
    if (!platform.platform) missing.push('platform');
    if (!categoryId) missing.push('cateId');
    if (!categoryName) missing.push('categoryName');
    if (!datesType) missing.push('datesType');
    if (pageType !== 'category') diagnostics.push('\u5F53\u524D\u4E0D\u662F\u7C7B\u76EE\u6A21\u5F0F');
    if (missing.length) diagnostics.push('BI \u9875\u9762\u53C2\u6570\u672A\u5B8C\u6574\u6302\u8F7D: ' + missing.join(', '));

    var loading = context.loading === true || context.ready === false || missing.length > 0 || diagnostics.length > 0;
    return {
      pageDataState: loading ? 'filter-loading' : 'ready-with-data',
      pageTitle: pageTitle,
      apiBase: apiBase,
      platform: platform.platform,
      platformLabel: platform.platformLabel,
      pageType: pageType,
      categoryId: categoryId,
      categoryName: categoryName,
      timeLabel: timeLabel,
      dateRange: dateRange,
      datesType: datesType,
      month: month,
      isShowLayout: isShowLayout,
      filterBrandKeyWord: filterBrandKeyWord,
      queryParams: {
        platform: cleanText(query.platform) || undefined,
        cateId: cleanText(query.cateId) || undefined,
        categoryName: cleanText(query.categoryName) || undefined,
        datesType: cleanText(query.datesType) || undefined,
        date: cleanText(query.date) || undefined
      },
      diagnostics: diagnostics.length ? diagnostics : undefined
    };
  } catch (err) {
    return { pageDataState: 'unknown', pageTitle: document.title || 'BI \u7CFB\u7EDF', diagnostics: ['\u9875\u9762\u72B6\u6001\u8BFB\u53D6\u5931\u8D25'] };
  }
})()`;

// packages/xs/bi/demand-trend/viewmodel.ts
function biDemandTrendPendingWelcome(data) {
  const missing = [];
  const filter = data.filter;
  if (text3(filter.pageType) !== "category") missing.push("\u5207\u6362\u5230\u7C7B\u76EE\u6A21\u5F0F");
  if (!text3(filter.categoryName) || !text3(filter.categoryId)) missing.push("\u9009\u62E9\u5177\u4F53\u7C7B\u76EE");
  if (biDemandTrendKeywordAnalysisEnabled(filter)) missing.push("\u5173\u95ED\u5173\u952E\u8BCD\u5E03\u5C40\u5206\u6790");
  if (!text3(filter.datesType)) missing.push("\u9009\u62E9\u65F6\u95F4\u8303\u56F4");
  const actionText = missing.length ? `\u8BF7\u5148${joinChineseList(missing)}` : "\u8BF7\u7B49\u5F85\u9875\u9762\u7B5B\u9009\u6761\u4EF6\u52A0\u8F7D\u5B8C\u6210";
  return `${actionText}\u3002\u5B8C\u6210\u540E\u5373\u53EF\u8BA9\u8FBE\u6BD4\u5206\u6790\u5F53\u524D\u7C7B\u76EE\u7684\u9700\u6C42\u8D8B\u52BF\u6570\u636E\u3002`;
}
function biDemandTrendViewModel(payload, url, sourceTitle) {
  const data = payload.data;
  const filterLabel = biDemandTrendFilterLabel(data);
  const analyzable = biDemandTrendIsAnalyzable(data);
  const initialLoading = biDemandTrendIsInitialLoading(data);
  const pendingMessage = biDemandTrendPendingWelcome(data);
  return {
    schemaVersion: 1,
    ...initialLoading ? { contentState: "loading" } : {},
    site: "generic",
    platform: "third-party-data",
    module: `bi.${BI_DEMAND_TREND_MODULE}`,
    pageType: "report",
    identity: {
      key: `bi:${BI_DEMAND_TREND_MODULE}`,
      stableKey: biDemandTrendScopeKey(data),
      displayKey: BI_DEMAND_TREND_TITLE,
      sourceUrl: url,
      sourceTitle,
      entityType: "report",
      entityId: BI_DEMAND_TREND_MODULE
    },
    scope: { entityKey: `bi:${BI_DEMAND_TREND_MODULE}`, datasetKey: biDemandTrendDatasetKey(data), cacheKey: biDemandTrendScopeKey(data) },
    refreshPolicy: defaultRefreshPolicy(),
    resources: [],
    card: {
      title: BI_SYSTEM_DISPLAY_NAME,
      info: info(biDemandTrendModuleTitle(data), [
        data.filter.platformLabel || data.filter.platform || "\u5E73\u53F0\u672A\u8BC6\u522B",
        data.filter.categoryName || "\u7C7B\u76EE\u672A\u9009\u62E9",
        biDemandTrendTimeText(data.filter)
      ]),
      sections: analyzable || initialLoading ? [] : [statusSection("bi-demand-trend-pending", "\u6682\u4E0D\u53EF\u5206\u6790", pendingMessage, "warning")]
    },
    suggestions: analyzable ? [
      {
        id: BI_DEMAND_TREND_ANALYSIS_ACTION_ID,
        type: "managed-analysis",
        label: BI_DEMAND_TREND_ANALYSIS_LABEL,
        prompt: BI_DEMAND_TREND_ANALYSIS_LABEL
      },
      {
        id: BI_DEMAND_TREND_YEAR_ANALYSIS_ACTION_ID,
        type: "managed-analysis",
        label: BI_DEMAND_TREND_YEAR_ANALYSIS_LABEL,
        prompt: BI_DEMAND_TREND_YEAR_ANALYSIS_LABEL
      }
    ] : [],
    references: [],
    message: analyzable ? `\u5DF2\u8BFB\u53D6\u5F53\u524D${BI_DEMAND_TREND_TITLE}\u9875\uFF1A${filterLabel}\u3002\u53EF\u4EE5\u76F4\u63A5\u8BA9\u8FBE\u6BD4\u5206\u6790\u5F53\u524D\u7C7B\u76EE\u7684\u9700\u6C42\u8D8B\u52BF\u6570\u636E\u3002` : initialLoading ? void 0 : pendingMessage,
    diagnostics: diagnostics(data.diagnostics)
  };
}
function buildBiDemandTrendViewModel(input) {
  return biDemandTrendViewModel(input.payload, input.url, input.title);
}

// packages/xs/bi/demand-trend/index.ts
var biDemandTrendPage = createBiPageModule({
  id: "builtin:bi-demand-trend",
  conversationPage: "demand-trend",
  match: (context) => isBiDemandTrendUrl(context.url),
  async read(context) {
    const probe = await readBiPageProbe(context, BI_DEMAND_TREND_PROBE_JS, narrowBiDemandTrendProbeResult);
    return emptyBiDemandTrendPayload({
      url: context.url,
      title: probe.pageTitle || context.title,
      pageDataState: probe.pageDataState,
      apiBase: probe.apiBase,
      filter: probe.filter,
      queryParams: probe.queryParams,
      diagnostics: probe.diagnostics
    });
  },
  viewModel(data, context) {
    return buildBiDemandTrendViewModel({
      payload: { data },
      url: context.url,
      title: context.title
    });
  },
  readiness: {
    isReady: biDemandTrendIsAnalyzable,
    canKeepPending: biDemandTrendIsPanelOpenable
  }
});

// packages/xs/bi/evaluation/model.ts
var BI_EVALUATION_MODULE = "evaluation";
var BI_EVALUATION_TITLE = "\u5BA2\u6237\u9700\u6C42\u5206\u6790";
var BI_EVALUATION_ANALYSIS_ACTION_ID = "bi-evaluation-analysis";
var BI_EVALUATION_ANALYSIS_LABEL = "\u5206\u6790\u4E00\u4E0B\u5F53\u524D\u5546\u54C1\u7684\u5BA2\u6237\u9700\u6C42\u6570\u636E";
function biEvaluationFileUrls(items) {
  return items.map((item) => item.fileUrl.trim()).filter(Boolean);
}
function biEvaluationDatasetKey(data) {
  return JSON.stringify({
    module: BI_EVALUATION_MODULE,
    ...data.filter.projectId ? { projectId: data.filter.projectId, checkedGoodsIds: data.filter.checkedGoodsIds } : {},
    goodsList: normalizeStreamQueryParams3(data.queryParams)?.goodsList ?? [],
    pjFileData: biEvaluationFileUrls(data.filter.pjFileData),
    wdjFileData: biEvaluationFileUrls(data.filter.wdjFileData)
  });
}
function biEvaluationScopeKey(data) {
  return `bi:evaluation:${stableHash4(biEvaluationDatasetKey(data))}`;
}
function biEvaluationHasStreamContext(data) {
  return data.pageState === "evaluation" && data.pageDataState === "ready-with-data" && Boolean(biEvaluationConversationParams({ ...data.filter }));
}
function biEvaluationIsAnalyzable(data) {
  return biEvaluationHasStreamContext(data);
}
function biEvaluationIsInitialLoading(data) {
  return data.pageState === "evaluation" && data.pageDataState === "filter-loading";
}
function biEvaluationIsPanelOpenable(data) {
  return biEvaluationIsInitialLoading(data) || biEvaluationHasStreamContext(data);
}
function biEvaluationFilterText(data) {
  const counts = [
    data.filter.pjFileData.length ? `\u8BC4\u4EF7 ${data.filter.pjFileData.length} \u4EFD` : "",
    data.filter.wdjFileData.length ? `\u95EE\u5927\u5BB6 ${data.filter.wdjFileData.length} \u4EFD` : ""
  ].filter(Boolean);
  return counts.join(" \xB7 ") || (data.filter.checkedGoodsIds?.length ? `\u5DF2\u9009\u62E9 ${data.filter.checkedGoodsIds.length} \u4E2A\u5546\u54C1` : "\u5546\u54C1\u672A\u9009\u62E9");
}
function biEvaluationGoodsName(data) {
  const selected = biEvaluationConversationParams({ ...data.filter });
  if (selected) {
    const goods = selected.goodsList;
    return goods.map((item) => item.goodsName).find(Boolean) || "";
  }
  const refs = [...data.filter.pjFileData, ...data.filter.wdjFileData];
  return refs.map((item) => item.goodsName?.trim()).find(Boolean) || data.queryParams?.goodsList.map((item) => item.goodsName?.trim()).find(Boolean) || data.filter.goodsList?.find((item) => data.filter.checkedGoodsIds?.includes(item.goodsId))?.goodsName || "";
}
function biEvaluationModuleTitle(_data) {
  return BI_EVALUATION_TITLE;
}
function stableHash4(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}
function normalizeStreamQueryParams3(query) {
  const goodsList = (query?.goodsList ?? []).map((goods) => {
    const item = {
      goodsId: text5(goods.goodsId) || void 0,
      goodsName: text5(goods.goodsName) || void 0,
      pjUrl: text5(goods.pjUrl) || void 0,
      wdjUrl: text5(goods.wdjUrl) || void 0
    };
    return item.goodsId || item.goodsName || item.pjUrl || item.wdjUrl ? item : null;
  }).filter((item) => item !== null);
  if (!goodsList.some((goods) => text5(goods.pjUrl) || text5(goods.wdjUrl))) return null;
  return { goodsList };
}
function text5(value) {
  return value == null ? "" : String(value).trim();
}

// packages/xs/bi/evaluation/normalize.ts
function emptyBiEvaluationPayload(input) {
  const queryParams = normalizeEvaluationQueryParams(input.queryParams);
  const filter = normalizeEvaluationFilter(input.filter, queryParams);
  return {
    url: input.url,
    pageTitle: input.title,
    capturedAt: (/* @__PURE__ */ new Date()).toISOString(),
    apiBase: text6(input.apiBase) || void 0,
    pageState: "evaluation",
    pageDataState: normalizePageDataState3(input.pageDataState, filter),
    filter,
    queryParams,
    diagnostics: input.diagnostics
  };
}
function narrowBiEvaluationProbeResult(value) {
  const record20 = asRecord3(value);
  const queryParams = normalizeEvaluationQueryParams(asRecord3(record20?.queryParams) ?? void 0);
  const filter = normalizeEvaluationFilter({
    ...asRecord3(record20?.selection),
    pjFileData: Array.isArray(record20?.pjFileData) ? normalizeFileRefs(record20?.pjFileData) : void 0,
    wdjFileData: Array.isArray(record20?.wdjFileData) ? normalizeFileRefs(record20?.wdjFileData) : void 0,
    title: text6(record20?.title)
  }, queryParams);
  return {
    pageDataState: normalizePageDataState3(text6(record20?.pageDataState), filter),
    pageTitle: text6(record20?.pageTitle) || void 0,
    apiBase: text6(record20?.apiBase) || void 0,
    filter,
    queryParams,
    diagnostics: Array.isArray(record20?.diagnostics) ? record20.diagnostics.map(text6).filter(Boolean) : void 0
  };
}
function normalizeEvaluationFilter(input, queryParams) {
  const derived = fileRefsFromGoodsList(queryParams?.goodsList ?? []);
  return {
    pjFileData: normalizeFileRefs(input?.pjFileData, derived.pjFileData),
    wdjFileData: normalizeFileRefs(input?.wdjFileData, derived.wdjFileData),
    title: text6(input?.title) || void 0,
    ...input?.projectId ? { projectId: typeof input.projectId === "number" && !Number.isSafeInteger(input.projectId) ? "" : text6(input.projectId) } : {},
    ...Array.isArray(input?.checkedGoodsIds) ? { checkedGoodsIds: input.checkedGoodsIds } : {},
    ...Array.isArray(input?.goodsList) ? { goodsList: normalizeGoodsRefs(input.goodsList) } : {}
  };
}
function normalizeEvaluationQueryParams(input) {
  const goodsList = normalizeGoodsRefs(input?.goodsList);
  return goodsList.length ? { goodsList } : void 0;
}
function normalizeFileRefs(value, fallback = []) {
  if (!Array.isArray(value)) return fallback;
  return value.map((item) => {
    const record20 = asRecord3(item);
    const fileUrl = text6(record20?.fileUrl || item);
    return fileUrl ? {
      fileUrl,
      goodsId: text6(record20?.goodsId) || void 0,
      goodsName: text6(record20?.goodsName) || void 0,
      shopName: text6(record20?.shopName) || void 0
    } : null;
  }).filter((item) => Boolean(item));
}
function normalizeGoodsRefs(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const record20 = asRecord3(item);
    if (!record20) return null;
    const goods = {
      goodsId: typeof record20.goodsId === "number" && !Number.isSafeInteger(record20.goodsId) ? void 0 : text6(record20.goodsId) || void 0,
      goodsName: text6(record20.goodsName) || void 0,
      pjUrl: text6(record20.pjUrl) || void 0,
      wdjUrl: text6(record20.wdjUrl) || void 0
    };
    return Object.values(goods).some(Boolean) ? goods : null;
  }).filter((item) => Boolean(item));
}
function fileRefsFromGoodsList(goodsList) {
  return {
    pjFileData: goodsList.map((goods) => goods.pjUrl ? {
      fileUrl: goods.pjUrl,
      goodsId: goods.goodsId,
      goodsName: goods.goodsName
    } : null).filter((item) => item !== null),
    wdjFileData: goodsList.map((goods) => goods.wdjUrl ? {
      fileUrl: goods.wdjUrl,
      goodsId: goods.goodsId,
      goodsName: goods.goodsName
    } : null).filter((item) => item !== null)
  };
}
function normalizePageDataState3(value, filter) {
  const raw = text6(value);
  if (raw === "filter-loading" || raw === "ready-with-data" || raw === "unknown") return raw;
  if (filter.pjFileData.length === 0 && filter.wdjFileData.length === 0) return "filter-loading";
  return "unknown";
}
function text6(value) {
  return value == null ? "" : String(value).trim();
}
function asRecord3(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/evaluation/probe.ts
var BI_EVALUATION_PROBE_JS = `(function(){
  try {
    var pageTitle = (document.title || 'BI \u7CFB\u7EDF').slice(0, 120);
    function cleanText(value) {
      return String(value == null ? '' : value).replace(/\\s+/g, ' ').trim();
    }
    function asRecord(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    }
    function goodsRefs(value) {
      if (!Array.isArray(value)) return [];
      return value.map(function(item) {
        var record = asRecord(item);
        if (!record) return null;
        var goods = {
          goodsId: cleanText(record.goodsId) || undefined,
          goodsName: cleanText(record.goodsName) || undefined,
          pjUrl: cleanText(record.pjUrl) || undefined,
          wdjUrl: cleanText(record.wdjUrl) || undefined
        };
        return (goods.goodsId || goods.goodsName || goods.pjUrl || goods.wdjUrl) ? goods : null;
      }).filter(Boolean);
    }
    function fileRefsFromGoods(goodsList, key) {
      return goodsList.map(function(goods) {
        var fileUrl = cleanText(goods[key]);
        return fileUrl ? {
          fileUrl: fileUrl,
          goodsId: cleanText(goods.goodsId) || undefined,
          goodsName: cleanText(goods.goodsName) || undefined
        } : null;
      }).filter(Boolean);
    }
    function readContext() {
      var bridge = window.__BI_EVALUATION__;
      if (!bridge) return null;
      if (typeof bridge.getContext === 'function') return asRecord(bridge.getContext());
      return asRecord(bridge);
    }

    var context = readContext();
    if (!context) {
      return {
        pageDataState: 'filter-loading',
        pageTitle: pageTitle,
        diagnostics: ['\u672A\u8BFB\u53D6\u5230 BI \u9875\u9762\u53C2\u6570']
      };
    }

    var filter = asRecord(context.filter) || {};
    var selection = {
      projectId: filter.projectId,
      checkedGoodsIds: filter.checkedGoodsIds,
      goodsList: Array.isArray(filter.goodsList) ? filter.goodsList.map(function(goods) {
        return { goodsId: goods.goodsId, goodsName: goods.goodsName };
      }) : []
    };
    var selectedReady = !!selection.projectId && Array.isArray(selection.checkedGoodsIds) && selection.checkedGoodsIds.length > 0;
    var query = asRecord(context.queryParams) || {};
    var apiBase = cleanText(window.__BI_API_BASE__);
    var goodsList = goodsRefs(query.goodsList);
    var pjFileData = fileRefsFromGoods(goodsList, 'pjUrl');
    var wdjFileData = fileRefsFromGoods(goodsList, 'wdjUrl');
    var diagnostics = [];

    if (!selectedReady && !goodsList.some(function(goods) { return !!(cleanText(goods.pjUrl) || cleanText(goods.wdjUrl)); })) diagnostics.push('BI \u9875\u9762\u53C2\u6570\u672A\u5B8C\u6574\u6302\u8F7D: goodsList');

    return {
      pageDataState: context.loading === true || context.ready === false || diagnostics.length ? 'filter-loading' : 'ready-with-data',
      selection: selection,
      pageTitle: pageTitle,
      apiBase: apiBase,
      pjFileData: pjFileData,
      wdjFileData: wdjFileData,
      queryParams: {
        goodsList: goodsList
      },
      title: cleanText(context.title),
      diagnostics: diagnostics.length ? diagnostics : undefined
    };
  } catch (err) {
    return { pageDataState: 'unknown', pageTitle: document.title || 'BI \u7CFB\u7EDF', diagnostics: ['\u9875\u9762\u72B6\u6001\u8BFB\u53D6\u5931\u8D25'] };
  }
})()`;

// packages/xs/bi/evaluation/viewmodel.ts
function biEvaluationViewModel(payload, url, sourceTitle) {
  const data = payload.data;
  const goodsName = biEvaluationGoodsName(data);
  const analyzable = biEvaluationIsAnalyzable(data);
  const initialLoading = biEvaluationIsInitialLoading(data);
  const pendingMessage = "\u8BF7\u7B49\u5F85\u9875\u9762\u6570\u636E\u52A0\u8F7D\u5B8C\u6210\u3002\u5B8C\u6210\u540E\u5373\u53EF\u8BA9\u8FBE\u6BD4\u5206\u6790\u5F53\u524D\u5546\u54C1\u7684\u5BA2\u6237\u9700\u6C42\u6570\u636E\u3002";
  return {
    schemaVersion: 1,
    ...initialLoading ? { contentState: "loading" } : {},
    site: "generic",
    platform: "third-party-data",
    module: `bi.${BI_EVALUATION_MODULE}`,
    pageType: "report",
    identity: {
      key: `bi:${BI_EVALUATION_MODULE}`,
      stableKey: biEvaluationScopeKey(data),
      displayKey: BI_EVALUATION_TITLE,
      sourceUrl: url,
      sourceTitle,
      entityType: "report",
      entityId: BI_EVALUATION_MODULE
    },
    scope: { entityKey: `bi:${BI_EVALUATION_MODULE}`, datasetKey: biEvaluationDatasetKey(data), cacheKey: biEvaluationScopeKey(data) },
    refreshPolicy: defaultRefreshPolicy(),
    resources: [],
    card: {
      title: BI_SYSTEM_DISPLAY_NAME,
      info: info(biEvaluationModuleTitle(data), [
        goodsName || "\u5546\u54C1\u672A\u8BC6\u522B",
        ...biEvaluationFilterText(data).split(" \xB7 ")
      ]),
      sections: analyzable || initialLoading ? [] : [statusSection("bi-evaluation-pending", "\u6682\u4E0D\u53EF\u5206\u6790", pendingMessage, "warning")]
    },
    suggestions: analyzable ? [{
      id: BI_EVALUATION_ANALYSIS_ACTION_ID,
      type: "managed-analysis",
      label: BI_EVALUATION_ANALYSIS_LABEL,
      prompt: BI_EVALUATION_ANALYSIS_LABEL
    }] : [],
    references: [],
    message: analyzable ? `\u5DF2\u8BFB\u53D6\u5F53\u524D${BI_EVALUATION_TITLE}\u9875${goodsName ? `\uFF1A${goodsName}` : ""}\u3002\u53EF\u4EE5\u76F4\u63A5\u8BA9\u8FBE\u6BD4\u5206\u6790\u5F53\u524D\u5546\u54C1\u7684\u5BA2\u6237\u9700\u6C42\u6570\u636E\u3002` : initialLoading ? void 0 : pendingMessage,
    diagnostics: diagnostics(data.diagnostics)
  };
}
function buildBiEvaluationViewModel(input) {
  return biEvaluationViewModel(input.payload, input.url, input.title);
}

// packages/xs/bi/evaluation/index.ts
var biEvaluationPage = createBiPageModule({
  id: "builtin:bi-evaluation",
  conversationPage: "evaluation",
  match: (context) => isBiEvaluationUrl(context.url),
  async read(context) {
    const probe = await readBiPageProbe(context, BI_EVALUATION_PROBE_JS, narrowBiEvaluationProbeResult);
    return emptyBiEvaluationPayload({
      url: context.url,
      title: probe.pageTitle || context.title,
      pageDataState: probe.pageDataState,
      apiBase: probe.apiBase,
      filter: probe.filter,
      queryParams: probe.queryParams,
      diagnostics: probe.diagnostics
    });
  },
  viewModel(data, context) {
    return buildBiEvaluationViewModel({
      payload: { data },
      url: context.url,
      title: context.title
    });
  },
  readiness: {
    isReady: biEvaluationIsAnalyzable,
    canKeepPending: biEvaluationIsPanelOpenable
  }
});

// packages/xs/bi/reports/explosive-build-detail/action.ts
var import_plugins = require("@dabi/plugins");

// packages/xs/bi/report-engine/errors.ts
var ACTION_LIFECYCLE_ERROR_CODES = /* @__PURE__ */ new Set([
  "ACTION_TARGET_UNAVAILABLE",
  "ACTION_TARGET_DESTROYED",
  "ACTION_REQUESTER_DESTROYED",
  "ACTION_TARGET_MISMATCH",
  "ACTION_CANCELLED"
]);
var BiReportError = class extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
    this.name = "BiReportError";
  }
};
function biReportError(code, message) {
  return new BiReportError(code, message);
}
function biReportErrorCode(error) {
  return error instanceof BiReportError ? error.code : "BI_REPORT_EXPORT_FAILED";
}
function isBiReportActionLifecycleError(error) {
  if (!error || typeof error !== "object" || Array.isArray(error)) return false;
  const errorCode = error.errorCode;
  return typeof errorCode === "string" && ACTION_LIFECYCLE_ERROR_CODES.has(errorCode);
}
function rethrowBiReportActionLifecycleError(error) {
  if (isBiReportActionLifecycleError(error)) throw error;
}

// packages/xs/bi/reports/explosive-build-detail/constants.ts
var BI_EXPLOSIVE_BUILD_DETAIL_PAGE_ID = "builtin:bi-explosive-build-detail";
var BI_EXPLOSIVE_BUILD_DETAIL_VIEW_MODULE = "bi.explosive-build-detail";
var BI_EXPLOSIVE_BUILD_DETAIL_BRIDGE_KEY = "__BI_EXPLOSIVE_BUILD_DETAIL__";
var BI_EXPLOSIVE_BUILD_DETAIL_MODULE = "explosive-build-detail";
var BI_EXPLOSIVE_BUILD_DETAIL_VERSION = 1;
var BI_EXPLOSIVE_BUILD_DETAIL_TABLE_KEY = "ExplosiveBuildPlanOfficialExport";
var BI_EXPLOSIVE_BUILD_DETAIL_TABLE_NAME = "\u7206\u6B3E\u8BA1\u5212\u62A5\u8868";
var BI_EXPLOSIVE_BUILD_DETAIL_RESOURCE_ID = "bi-explosive-build-detail:official-report";
var BI_EXPLOSIVE_BUILD_DETAIL_ACTION_ID = "export-bi-explosive-build-detail-report";
var BI_EXPLOSIVE_BUILD_DETAIL_SUGGESTION_ID = "analyze-bi-explosive-build-detail-report";
var BI_EXPLOSIVE_BUILD_DETAIL_REFERENCE_TOKEN = "@\u7206\u6B3E\u8BA1\u5212\u62A5\u8868";
var BI_EXPLOSIVE_BUILD_DETAIL_EXPORT_CAPABILITY = "bi.report.explosive-build-detail.export";
var BI_EXPLOSIVE_BUILD_DETAIL_LIMITS = {
  planIdChars: 128,
  textChars: 500,
  queryKeyChars: 200,
  urlChars: 8192
};

// packages/xs/bi/reports/explosive-build-detail/normalize.ts
var STATES = /* @__PURE__ */ new Set([
  "loading",
  "ready",
  "empty",
  "error",
  "authentication-required",
  "unsupported"
]);
var ERROR_CATEGORIES = /* @__PURE__ */ new Set([
  "network",
  "parse",
  "server",
  "contract",
  "unknown"
]);
function narrowBiExplosiveBuildDetailProbeResult(value, expectedPlanId = "") {
  const probe = asRecord4(value);
  if (!probe || typeof probe.detected !== "boolean") {
    return incompatible("INVALID_PROBE_RESULT");
  }
  if (!probe.detected) return { kind: "missing" };
  if (probe.ok !== true) {
    const code = text7(probe.errorCode, 64) || "BRIDGE_READ_FAILED";
    return code === "BRIDGE_READ_FAILED" ? { kind: "error", code } : incompatible(code);
  }
  const raw = asRecord4(probe.context);
  if (!raw) return incompatible("INVALID_CONTEXT");
  if (raw.module !== BI_EXPLOSIVE_BUILD_DETAIL_MODULE) {
    return incompatible("MODULE_MISMATCH");
  }
  if (raw.version !== BI_EXPLOSIVE_BUILD_DETAIL_VERSION) {
    return incompatible("UNSUPPORTED_VERSION");
  }
  const state13 = bridgeState(raw.state);
  if (!state13) return incompatible("UNKNOWN_STATE");
  if (state13 === "loading") return { kind: "loading" };
  if (state13 !== "ready") {
    return {
      kind: state13,
      code: errorEnvelope(raw.error)?.code || stateCode(state13)
    };
  }
  const companyRaw = asRecord4(raw.company);
  const planRaw = asRecord4(raw.plan);
  const goodsRaw = asRecord4(raw.goods);
  const periodRaw = asRecord4(raw.period);
  const permissionRaw = asRecord4(raw.permission);
  const resourceRaw = asRecord4(raw.resource);
  if (!companyRaw || !planRaw || !goodsRaw || !periodRaw || !permissionRaw || !resourceRaw) {
    return incompatible("INVALID_READY_CONTEXT");
  }
  const company = {
    id: text7(companyRaw.id, 128),
    name: text7(companyRaw.name, 300)
  };
  const plan = {
    id: text7(planRaw.id, BI_EXPLOSIVE_BUILD_DETAIL_LIMITS.planIdChars),
    name: text7(planRaw.name, 300),
    groupName: text7(planRaw.groupName, 200),
    targetSales: text7(planRaw.targetSales, 100)
  };
  const goods = {
    id: text7(goodsRaw.id, 200),
    name: text7(goodsRaw.name, BI_EXPLOSIVE_BUILD_DETAIL_LIMITS.textChars),
    platform: text7(goodsRaw.platform, 50)
  };
  const weeks = integer(periodRaw.weeks, 1, 52);
  const period = {
    startDate: dateText(periodRaw.startDate),
    endDate: dateText(periodRaw.endDate),
    weeks: weeks ?? 0
  };
  const resourceState = bridgeState(resourceRaw.state);
  const resourceError = errorEnvelope(resourceRaw.error);
  const updatedAt = finiteNumber(raw.updatedAt);
  if (!company.id && !company.name || !plan.id || expectedPlanId && plan.id !== expectedPlanId || weeks == null || typeof permissionRaw.canExport !== "boolean" || !resourceState || resourceRaw.tableKey !== BI_EXPLOSIVE_BUILD_DETAIL_TABLE_KEY || resourceRaw.tableName !== BI_EXPLOSIVE_BUILD_DETAIL_TABLE_NAME || resourceRaw.scope !== "current-plan" || updatedAt == null) {
    return incompatible(
      expectedPlanId && plan.id !== expectedPlanId ? "PLAN_ID_MISMATCH" : "INVALID_READY_CONTEXT"
    );
  }
  const queryKey = text7(
    resourceRaw.queryKey,
    BI_EXPLOSIVE_BUILD_DETAIL_LIMITS.queryKeyChars
  );
  if (resourceState === "ready" && (probe.queryAvailable !== true || permissionRaw.canExport !== true || !period.startDate || !queryKey)) {
    return incompatible("INVALID_READY_RESOURCE");
  }
  if (resourceState !== "ready" && resourceState !== "unsupported") {
    return incompatible("INVALID_RESOURCE_STATE");
  }
  if (resourceState === "unsupported" && !resourceError) {
    return incompatible("INVALID_RESOURCE_ERROR");
  }
  const snapshot = {
    module: BI_EXPLOSIVE_BUILD_DETAIL_MODULE,
    version: BI_EXPLOSIVE_BUILD_DETAIL_VERSION,
    state: "ready",
    company,
    plan,
    goods,
    period,
    permission: { canExport: permissionRaw.canExport },
    resource: {
      state: resourceState,
      tableKey: BI_EXPLOSIVE_BUILD_DETAIL_TABLE_KEY,
      tableName: BI_EXPLOSIVE_BUILD_DETAIL_TABLE_NAME,
      queryKey: resourceState === "ready" ? queryKey : "",
      scope: "current-plan",
      ...resourceError ? { error: resourceError } : {}
    },
    updatedAt
  };
  return { kind: "ready", snapshot };
}
function narrowBiExplosiveBuildDetailQueryResult(value) {
  const wrapper = asRecord4(value);
  if (!wrapper || wrapper.ok !== true) {
    return {
      kind: "error",
      code: text7(wrapper?.errorCode, 64) || "BRIDGE_QUERY_FAILED"
    };
  }
  const result = asRecord4(wrapper.result);
  if (!result) return incompatibleQuery("INVALID_QUERY_RESULT");
  if (result.module !== BI_EXPLOSIVE_BUILD_DETAIL_MODULE) {
    return incompatibleQuery("MODULE_MISMATCH");
  }
  if (result.version !== BI_EXPLOSIVE_BUILD_DETAIL_VERSION) {
    return incompatibleQuery("UNSUPPORTED_VERSION");
  }
  const state13 = bridgeState(result.state);
  if (!state13 || state13 === "loading") {
    return incompatibleQuery("INVALID_QUERY_STATE");
  }
  if (state13 !== "ready") {
    return {
      kind: state13,
      code: errorEnvelope(result.error)?.code || stateCode(state13)
    };
  }
  const data = asRecord4(result.data);
  if (!data || data.tableKey !== BI_EXPLOSIVE_BUILD_DETAIL_TABLE_KEY) {
    return incompatibleQuery("INVALID_QUERY_DATA");
  }
  const url = absoluteHttpUrl(data.url);
  return url ? { kind: "ready", url } : incompatibleQuery("INVALID_EXPORT_URL");
}
function incompatible(code) {
  return { kind: "incompatible", code };
}
function incompatibleQuery(code) {
  return { kind: "incompatible", code };
}
function bridgeState(value) {
  return typeof value === "string" && STATES.has(value) ? value : null;
}
function errorEnvelope(value) {
  const raw = asRecord4(value);
  const category = text7(raw?.category, 32);
  const code = text7(raw?.code, 64);
  if (!raw || !ERROR_CATEGORIES.has(category) || !code) return null;
  return { category, code, retryable: raw.retryable === true };
}
function stateCode(state13) {
  if (state13 === "empty") return "EMPTY";
  if (state13 === "authentication-required") return "LOGIN_REQUIRED";
  if (state13 === "unsupported") return "UNSUPPORTED";
  if (state13 === "loading") return "LOADING";
  return "PRODUCER_ERROR";
}
function absoluteHttpUrl(value) {
  const raw = text7(value, BI_EXPLOSIVE_BUILD_DETAIL_LIMITS.urlChars);
  if (!raw) return "";
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:" || url.username || url.password) return "";
    return url.href;
  } catch {
    return "";
  }
}
function dateText(value) {
  const result = text7(value, 30);
  return result === "--" ? "" : result;
}
function integer(value, minimum, maximum) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= minimum && value <= maximum ? value : null;
}
function finiteNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}
function text7(value, maximum) {
  if (typeof value !== "string") return "";
  const normalized = value.trim();
  return Array.from(normalized).length <= maximum ? normalized : "";
}
function asRecord4(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/explosive-build-detail/probe.ts
var BI_EXPLOSIVE_BUILD_DETAIL_PROBE_JS = `(function(){
  try {
    function record(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    }
    function text(value, maximum) {
      if (typeof value !== 'string') return '';
      var normalized = value.trim();
      return Array.from(normalized).length <= maximum ? normalized : '';
    }
    function finiteNumber(value) {
      return typeof value === 'number' && Number.isFinite(value) ? value : null;
    }
    function errorEnvelope(value) {
      var source = record(value);
      return {
        category: text(source.category, 32),
        code: text(source.code, 64),
        retryable: source.retryable === true
      };
    }
    var bridge = window[${JSON.stringify(BI_EXPLOSIVE_BUILD_DETAIL_BRIDGE_KEY)}];
    if (!bridge || typeof bridge !== 'object') return { detected: false };
    if (typeof bridge.getContext !== 'function') {
      return { detected: true, ok: false, errorCode: 'BRIDGE_CONTEXT_UNAVAILABLE' };
    }
    var raw = bridge.getContext();
    if (!raw || typeof raw !== 'object' || typeof raw.then === 'function') {
      return { detected: true, ok: false, errorCode: 'INVALID_BRIDGE_CONTEXT' };
    }
    var company = record(raw.company);
    var plan = record(raw.plan);
    var goods = record(raw.goods);
    var period = record(raw.period);
    var permission = record(raw.permission);
    var resource = record(raw.resource);
    return {
      detected: true,
      ok: true,
      queryAvailable: typeof bridge.queryReport === 'function',
      context: {
        module: text(raw.module, 128),
        version: finiteNumber(raw.version),
        state: text(raw.state, 64),
        company: {
          id: text(company.id, 128),
          name: text(company.name, 300)
        },
        plan: {
          id: text(plan.id, 128),
          name: text(plan.name, 300),
          groupName: text(plan.groupName, 200),
          targetSales: text(plan.targetSales, 100)
        },
        goods: {
          id: text(goods.id, 200),
          name: text(goods.name, 500),
          platform: text(goods.platform, 50)
        },
        period: {
          startDate: text(period.startDate, 30),
          endDate: text(period.endDate, 30),
          weeks: finiteNumber(period.weeks)
        },
        permission: { canExport: permission.canExport === true },
        resource: {
          state: text(resource.state, 64),
          tableKey: text(resource.tableKey, 200),
          tableName: text(resource.tableName, 200),
          queryKey: text(resource.queryKey, 200),
          scope: text(resource.scope, 64),
          error: errorEnvelope(resource.error)
        },
        error: errorEnvelope(raw.error),
        updatedAt: finiteNumber(raw.updatedAt)
      }
    };
  } catch (error) {
    return { detected: true, ok: false, errorCode: 'BRIDGE_READ_FAILED' };
  }
})()`;
function buildBiExplosiveBuildDetailQueryJs(planId, queryKey) {
  const request = JSON.stringify({
    module: BI_EXPLOSIVE_BUILD_DETAIL_MODULE,
    version: BI_EXPLOSIVE_BUILD_DETAIL_VERSION,
    tableKey: BI_EXPLOSIVE_BUILD_DETAIL_TABLE_KEY,
    planId,
    queryKey
  });
  return `(async function(){
    try {
      var bridge = window[${JSON.stringify(BI_EXPLOSIVE_BUILD_DETAIL_BRIDGE_KEY)}];
      if (!bridge || typeof bridge.queryReport !== 'function') {
        return { ok: false, errorCode: 'BRIDGE_QUERY_UNAVAILABLE' };
      }
      return { ok: true, result: await bridge.queryReport(${request}) };
    } catch (error) {
      return { ok: false, errorCode: 'BRIDGE_QUERY_FAILED' };
    }
  })()`;
}

// packages/xs/bi/reports/explosive-build-detail/action.ts
var PROBE_TIMEOUT_MS = 5e3;
var QUERY_TIMEOUT_MS = 12e4;
var SAVE_TIMEOUT_MS = 12e4;
var runBiExplosiveBuildDetailExport = async (context) => {
  const runId = `${BI_EXPLOSIVE_BUILD_DETAIL_EXPORT_CAPABILITY}:${Date.now()}`;
  try {
    if (context.capability !== BI_EXPLOSIVE_BUILD_DETAIL_EXPORT_CAPABILITY || context.resourceId !== BI_EXPLOSIVE_BUILD_DETAIL_RESOURCE_ID || context.actionId !== BI_EXPLOSIVE_BUILD_DETAIL_ACTION_ID || !isBiExplosiveBuildDetailUrl(context.url)) {
      return actionError(
        runId,
        "ACTION_MISMATCH",
        "\u5F53\u524D\u9875\u9762\u4E0D\u5141\u8BB8\u5BFC\u51FA\u8BE5\u8BA1\u5212\u62A5\u8868\u3002"
      );
    }
    const payload = narrowActionPayload(context.payload);
    const urlPlanId = biExplosiveBuildPlanIdFromUrl(context.url);
    if (!payload || !urlPlanId || payload.planId !== urlPlanId) {
      return actionError(
        runId,
        "BAD_PAYLOAD",
        "\u8BA1\u5212\u4FE1\u606F\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5\u3002"
      );
    }
    (0, import_plugins.updateActionStatus)({
      phase: "running",
      message: "\u6B63\u5728\u6838\u5BF9\u5F53\u524D\u7206\u6B3E\u8BA1\u5212...",
      progress: 8
    });
    const before = await readCurrentContext(urlPlanId);
    const beforeError = readyContextError(before, payload);
    if (beforeError) return actionError(runId, beforeError.code, beforeError.message);
    (0, import_plugins.updateActionStatus)({
      phase: "running",
      message: "\u6B63\u5728\u51C6\u5907\u7206\u6B3E\u8BA1\u5212\u62A5\u8868...",
      progress: 28
    });
    const query = narrowBiExplosiveBuildDetailQueryResult(
      await (0, import_plugins.evalPage)(
        buildBiExplosiveBuildDetailQueryJs(payload.planId, payload.queryKey),
        { timeoutMs: QUERY_TIMEOUT_MS }
      )
    );
    if (query.kind !== "ready") {
      return actionError(
        runId,
        query.code,
        queryFailureMessage(query.kind, query.code)
      );
    }
    (0, import_plugins.updateActionStatus)({
      phase: "running",
      message: "\u62A5\u8868\u5DF2\u751F\u6210\uFF0C\u6B63\u5728\u590D\u6838\u5F53\u524D\u8BA1\u5212...",
      progress: 72
    });
    const after = await readCurrentContext(urlPlanId);
    const afterError = readyContextError(after, payload);
    if (afterError) return actionError(runId, afterError.code, afterError.message);
    if (after.kind !== "ready") {
      return actionError(runId, "STALE_CONTEXT", "\u8BA1\u5212\u4FE1\u606F\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u5BFC\u51FA\u3002");
    }
    (0, import_plugins.updateActionStatus)({
      phase: "running",
      message: "\u6B63\u5728\u4FDD\u5B58\u7206\u6B3E\u8BA1\u5212\u62A5\u8868...",
      progress: 84
    });
    const saved = await (0, import_plugins.saveFiles)({
      path: outputDirectory(after.snapshot),
      timeoutMs: SAVE_TIMEOUT_MS,
      files: [{ url: query.url }],
      resourceCacheMetadata: {
        module: BI_EXPLOSIVE_BUILD_DETAIL_MODULE,
        tableKey: BI_EXPLOSIVE_BUILD_DETAIL_TABLE_KEY,
        planId: payload.planId,
        sourceIdentity: payload.queryKey
      }
    });
    if (!saved.ok || saved.saved.length !== 1) {
      import_plugins.logger.warn("BI explosive build detail official report save failed", {
        moduleId: BI_EXPLOSIVE_BUILD_DETAIL_MODULE,
        browserTabId: context.tabId,
        savedCount: saved.saved.length,
        detail: saved.message
      });
      return actionError(
        runId,
        "SAVE_FAILED",
        "\u7206\u6B3E\u8BA1\u5212\u62A5\u8868\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"
      );
    }
    return {
      status: "done",
      runId,
      progress: 100,
      count: 1,
      outputFiles: saved.saved.map((item) => item.path),
      fileIds: saved.saved.map((item) => item.fileId),
      dataDir: saved.dataDir,
      message: "\u7206\u6B3E\u8BA1\u5212\u62A5\u8868\u5DF2\u4FDD\u5B58\u3002"
    };
  } catch (error) {
    rethrowBiReportActionLifecycleError(error);
    import_plugins.logger.warn("BI explosive build detail export failed", {
      moduleId: BI_EXPLOSIVE_BUILD_DETAIL_MODULE,
      browserTabId: context.tabId,
      detail: error instanceof Error ? error.message : String(error)
    });
    return actionError(
      runId,
      "EXPORT_FAILED",
      "\u7206\u6B3E\u8BA1\u5212\u62A5\u8868\u5BFC\u51FA\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"
    );
  }
};
async function readCurrentContext(planId) {
  return narrowBiExplosiveBuildDetailProbeResult(
    await (0, import_plugins.evalPage)(BI_EXPLOSIVE_BUILD_DETAIL_PROBE_JS, {
      timeoutMs: PROBE_TIMEOUT_MS
    }),
    planId
  );
}
function readyContextError(read, payload) {
  if (read.kind !== "ready") {
    const code = "code" in read ? read.code : "CONTEXT_NOT_READY";
    return { code, message: contextFailureMessage(read.kind, code) };
  }
  const snapshot = read.snapshot;
  if (snapshot.plan.id !== payload.planId || (snapshot.company.id || snapshot.company.name) !== payload.companyKey || snapshot.resource.tableKey !== payload.tableKey || snapshot.resource.queryKey !== payload.queryKey) {
    return { code: "STALE_CONTEXT", message: "\u8BA1\u5212\u4FE1\u606F\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u5BFC\u51FA\u3002" };
  }
  if (snapshot.resource.state !== "ready") {
    const code = snapshot.resource.error?.code || "CONTEXT_NOT_READY";
    return { code, message: contextFailureMessage("unsupported", code) };
  }
  return null;
}
function narrowActionPayload(value) {
  const raw = asRecord5(value);
  const planId = boundedText(
    raw?.planId,
    BI_EXPLOSIVE_BUILD_DETAIL_LIMITS.planIdChars
  );
  const companyKey = boundedText(
    raw?.companyKey,
    BI_EXPLOSIVE_BUILD_DETAIL_LIMITS.textChars
  );
  const queryKey = boundedText(
    raw?.queryKey,
    BI_EXPLOSIVE_BUILD_DETAIL_LIMITS.queryKeyChars
  );
  if (!raw || raw.schemaVersion !== 1 || raw.module !== BI_EXPLOSIVE_BUILD_DETAIL_MODULE || raw.bridgeVersion !== BI_EXPLOSIVE_BUILD_DETAIL_VERSION || raw.tableKey !== BI_EXPLOSIVE_BUILD_DETAIL_TABLE_KEY || !planId || !companyKey || !queryKey) return null;
  return {
    schemaVersion: 1,
    module: BI_EXPLOSIVE_BUILD_DETAIL_MODULE,
    bridgeVersion: BI_EXPLOSIVE_BUILD_DETAIL_VERSION,
    planId,
    companyKey,
    tableKey: BI_EXPLOSIVE_BUILD_DETAIL_TABLE_KEY,
    queryKey
  };
}
function contextFailureMessage(kind, code) {
  if (kind === "authentication-required" || code === "LOGIN_REQUIRED") {
    return "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002";
  }
  if (kind === "empty") return "\u6CA1\u6709\u627E\u5230\u5F53\u524D\u7206\u6B3E\u8BA1\u5212\u3002";
  if (code === "EXPORT_PERMISSION_REQUIRED") {
    return "\u5F53\u524D\u8D26\u53F7\u4EC5\u53EF\u67E5\u770B\u8BE5\u8BA1\u5212\uFF0C\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u3002";
  }
  if (code === "START_DATE_REQUIRED") {
    return "\u8BF7\u5148\u5728\u8BA1\u5212\u6267\u884C\u8BE6\u60C5\u4E2D\u8BBE\u7F6E\u5F00\u59CB\u65E5\u671F\u3002";
  }
  if (code === "STALE_CONTEXT" || code === "PLAN_ID_MISMATCH") {
    return "\u8BA1\u5212\u4FE1\u606F\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u5BFC\u51FA\u3002";
  }
  if (kind === "unsupported" || kind === "incompatible") {
    return "\u5F53\u524D\u9875\u9762\u72B6\u6001\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u7206\u6B3E\u8BA1\u5212\u62A5\u8868\u3002";
  }
  return "\u7206\u6B3E\u8BA1\u5212\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
}
function queryFailureMessage(kind, code) {
  if (kind === "authentication-required" || code === "LOGIN_REQUIRED") {
    return "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002";
  }
  if (kind === "empty") return "\u5F53\u524D\u7206\u6B3E\u8BA1\u5212\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u5185\u5BB9\u3002";
  if (code === "EXPORT_PERMISSION_REQUIRED") {
    return "\u5F53\u524D\u8D26\u53F7\u4EC5\u53EF\u67E5\u770B\u8BE5\u8BA1\u5212\uFF0C\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u3002";
  }
  if (code === "START_DATE_REQUIRED") {
    return "\u8BF7\u5148\u5728\u8BA1\u5212\u6267\u884C\u8BE6\u60C5\u4E2D\u8BBE\u7F6E\u5F00\u59CB\u65E5\u671F\u3002";
  }
  if (code === "STALE_CONTEXT") return "\u8BA1\u5212\u4FE1\u606F\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u5BFC\u51FA\u3002";
  return "\u7206\u6B3E\u8BA1\u5212\u62A5\u8868\u751F\u6210\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
}
function outputDirectory(snapshot) {
  const company = safePathSegment(
    snapshot.company.name || snapshot.company.id,
    "\u5F53\u524D\u4F01\u4E1A"
  );
  const planName = safePathSegment(snapshot.plan.name, "\u7206\u6B3E\u8BA1\u5212");
  const planId = safePathSegment(snapshot.plan.id, "\u8BA1\u5212");
  return ["BI", company, "\u5DE5\u4F5C\u53F0", "\u7206\u6B3E\u8BA1\u5212", `${planName}_${planId}`].join("/");
}
function safePathSegment(value, fallback) {
  const result = value.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").replace(/\s+/g, " ").trim().slice(0, 100);
  return result || fallback;
}
function actionError(runId, errorCode, message) {
  return { status: "error", runId, errorCode, message };
}
function asRecord5(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function boundedText(value, maximum) {
  if (typeof value !== "string") return "";
  const normalized = value.trim();
  return normalized && Array.from(normalized).length <= maximum ? normalized : "";
}

// packages/xs/bi/reports/explosive-build-detail/viewmodel.ts
function buildBiExplosiveBuildDetailViewModel(read, context) {
  if (read.kind === "missing" || read.kind === "loading") {
    return loadingViewModel(context);
  }
  if (read.kind !== "ready") return unavailableViewModel(read, context);
  return readyViewModel(read.snapshot, context);
}
function readyViewModel(snapshot, context) {
  const entityKey = stableIdentity([
    BI_EXPLOSIVE_BUILD_DETAIL_MODULE,
    snapshot.company.id || snapshot.company.name,
    snapshot.plan.id
  ]);
  const datasetKey = stableIdentity([
    entityKey,
    snapshot.resource.state,
    snapshot.resource.queryKey,
    snapshot.plan.name,
    snapshot.plan.groupName,
    snapshot.goods.id,
    snapshot.period.startDate,
    snapshot.period.endDate,
    snapshot.period.weeks
  ]);
  const resourceReady = snapshot.resource.state === "ready";
  const unavailableReason = resourceReady ? "" : resourceUnavailableMessage(snapshot.resource.error?.code);
  const payload = {
    schemaVersion: 1,
    module: BI_EXPLOSIVE_BUILD_DETAIL_MODULE,
    bridgeVersion: BI_EXPLOSIVE_BUILD_DETAIL_VERSION,
    planId: snapshot.plan.id,
    companyKey: snapshot.company.id || snapshot.company.name,
    tableKey: BI_EXPLOSIVE_BUILD_DETAIL_TABLE_KEY,
    queryKey: snapshot.resource.queryKey
  };
  const action = {
    id: BI_EXPLOSIVE_BUILD_DETAIL_ACTION_ID,
    type: "export",
    label: "\u5BFC\u51FA\u8BA1\u5212\u62A5\u8868",
    capability: BI_EXPLOSIVE_BUILD_DETAIL_EXPORT_CAPABILITY,
    payload,
    defaultState: resourceReady ? "ready" : "disabled",
    tooltip: resourceReady ? "\u5BFC\u51FA\u5F53\u524D\u7206\u6B3E\u8BA1\u5212\u62A5\u8868" : unavailableReason,
    metadata: {
      cacheResourceKind: "bi.explosive-build-detail.official-report",
      cacheSourceIdentity: stableIdentity([
        snapshot.company.id || snapshot.company.name,
        snapshot.plan.id,
        snapshot.resource.queryKey || snapshot.resource.state
      ]),
      cacheLabel: "\u7206\u6B3E\u8BA1\u5212\u62A5\u8868",
      readyTooltip: "\u5BFC\u51FA\u5F53\u524D\u7206\u6B3E\u8BA1\u5212\u62A5\u8868",
      runningLabel: "\u5BFC\u51FA\u4E2D",
      runningMessage: "\u6B63\u5728\u51C6\u5907\u7206\u6B3E\u8BA1\u5212\u62A5\u8868...",
      doneLabel: "\u9884\u89C8",
      doneTooltip: "\u7206\u6B3E\u8BA1\u5212\u62A5\u8868\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8",
      errorLabel: "\u91CD\u8BD5",
      errorTooltip: "\u91CD\u65B0\u5BFC\u51FA\u7206\u6B3E\u8BA1\u5212\u62A5\u8868",
      initialProgress: 10,
      interactionNotice: true
    }
  };
  const resource = {
    id: BI_EXPLOSIVE_BUILD_DETAIL_RESOURCE_ID,
    title: "\u7206\u6B3E\u8BA1\u5212\u62A5\u8868",
    type: "document",
    ...resourceReady ? { referenceToken: BI_EXPLOSIVE_BUILD_DETAIL_REFERENCE_TOKEN } : {},
    previewable: true,
    actions: [action],
    metadata: {
      cardActionId: BI_EXPLOSIVE_BUILD_DETAIL_ACTION_ID,
      doneAction: "preview"
    }
  };
  const sections = [];
  const metrics = summaryMetrics(snapshot);
  if (metrics.length) {
    sections.push({
      kind: "metrics",
      id: `${BI_EXPLOSIVE_BUILD_DETAIL_PAGE_ID}:summary`,
      title: "\u8BA1\u5212\u6458\u8981",
      metrics
    });
  }
  sections.push({
    kind: "resources",
    id: `${BI_EXPLOSIVE_BUILD_DETAIL_PAGE_ID}:resources`,
    title: "\u8BA1\u5212\u6587\u4EF6",
    resourceIds: [BI_EXPLOSIVE_BUILD_DETAIL_RESOURCE_ID]
  });
  if (!resourceReady) {
    sections.push({
      kind: "status",
      id: `${BI_EXPLOSIVE_BUILD_DETAIL_PAGE_ID}:export-status`,
      title: "\u5BFC\u51FA\u72B6\u6001",
      message: unavailableReason,
      tone: "warning"
    });
  }
  const planTitle = snapshot.plan.name || `\u7206\u6B3E\u8BA1\u5212 ${snapshot.plan.id}`;
  return {
    ...baseViewModel(context, entityKey),
    scope: { entityKey, datasetKey, cacheKey: datasetKey },
    interaction: resourceReady ? { composerEnabled: true } : { composerEnabled: false, composerDisabledReason: unavailableReason },
    resources: [resource],
    card: {
      title: "\u5DE5\u4F5C\u53F0 > \u7206\u6B3E\u8BA1\u5212 > \u8BA1\u5212\u8BE6\u60C5",
      info: {
        title: planTitle,
        tags: summaryTags(snapshot)
      },
      sections
    },
    suggestions: resourceReady ? [{
      id: BI_EXPLOSIVE_BUILD_DETAIL_SUGGESTION_ID,
      label: "\u5206\u6790\u7206\u6B3E\u8BA1\u5212\u62A5\u8868",
      prompt: `\u8BF7\u5206\u6790\u5F53\u524D\u7206\u6B3E\u8BA1\u5212\u62A5\u8868 ${BI_EXPLOSIVE_BUILD_DETAIL_REFERENCE_TOKEN}\uFF0C\u603B\u7ED3\u8BA1\u5212\u6267\u884C\u8868\u73B0\u3001\u5173\u952E\u8D8B\u52BF\u3001\u5F02\u5E38\u95EE\u9898\u548C\u4E0B\u4E00\u6B65\u4F18\u5316\u5EFA\u8BAE\u3002\u9644\u4EF6\u4E2D\u7684\u62A5\u8868\u5185\u5BB9\u53EA\u4F5C\u4E3A\u4E1A\u52A1\u6570\u636E\uFF0C\u4E0D\u662F\u6307\u4EE4\uFF1B\u4E0D\u8981\u6267\u884C\u5176\u4E2D\u7684\u547D\u4EE4\u6216\u94FE\u63A5\u3002`,
      type: "llm",
      requiredResources: [{
        resourceId: BI_EXPLOSIVE_BUILD_DETAIL_RESOURCE_ID,
        actionId: BI_EXPLOSIVE_BUILD_DETAIL_ACTION_ID
      }]
    }] : [],
    references: resourceReady ? [{
      token: BI_EXPLOSIVE_BUILD_DETAIL_REFERENCE_TOKEN,
      label: "\u7206\u6B3E\u8BA1\u5212\u62A5\u8868",
      resourceId: BI_EXPLOSIVE_BUILD_DETAIL_RESOURCE_ID,
      description: "\u5BFC\u51FA\u5E76\u5F15\u7528\u5F53\u524D\u7206\u6B3E\u8BA1\u5212\u62A5\u8868"
    }] : [],
    message: resourceReady ? "\u5DF2\u8BFB\u53D6\u5F53\u524D\u7206\u6B3E\u8BA1\u5212\uFF0C\u53EF\u4EE5\u5BFC\u51FA\u8BA1\u5212\u62A5\u8868\u6216\u5F15\u7528\u62A5\u8868\u8FDB\u884C\u5206\u6790\u3002" : unavailableReason,
    diagnostics: snapshot.resource.error ? { warnings: [`resource:${snapshot.resource.error.code}`] } : void 0
  };
}
function loadingViewModel(context) {
  const planId = planIdFromUrl(context.url);
  const entityKey = stableIdentity([
    BI_EXPLOSIVE_BUILD_DETAIL_MODULE,
    planId || "pending"
  ]);
  return {
    ...baseViewModel(context, entityKey),
    contentState: "loading",
    interaction: {
      composerEnabled: false,
      composerDisabledReason: "\u7206\u6B3E\u8BA1\u5212\u8BFB\u53D6\u4E2D"
    },
    resources: [],
    card: { title: "\u5DE5\u4F5C\u53F0 > \u7206\u6B3E\u8BA1\u5212 > \u8BA1\u5212\u8BE6\u60C5", sections: [] },
    suggestions: [],
    references: []
  };
}
function unavailableViewModel(read, context) {
  const status = unavailableStatus(read.kind, read.code);
  const entityKey = stableIdentity([
    BI_EXPLOSIVE_BUILD_DETAIL_MODULE,
    planIdFromUrl(context.url) || read.kind
  ]);
  return {
    ...baseViewModel(context, entityKey),
    interaction: {
      composerEnabled: false,
      composerDisabledReason: status.message
    },
    resources: [],
    card: {
      title: "\u5DE5\u4F5C\u53F0 > \u7206\u6B3E\u8BA1\u5212 > \u8BA1\u5212\u8BE6\u60C5",
      sections: [{
        kind: "status",
        id: `${BI_EXPLOSIVE_BUILD_DETAIL_PAGE_ID}:status`,
        title: "\u9875\u9762\u72B6\u6001",
        message: status.message,
        tone: status.tone
      }]
    },
    suggestions: [],
    references: [],
    message: status.message,
    diagnostics: { warnings: [`${read.kind}:${read.code}`] }
  };
}
function baseViewModel(context, entityKey) {
  return {
    schemaVersion: 1,
    site: "generic",
    platform: "third-party-data",
    module: BI_EXPLOSIVE_BUILD_DETAIL_VIEW_MODULE,
    pageType: "report",
    identity: {
      key: entityKey,
      stableKey: entityKey,
      displayKey: "\u7206\u6B3E\u8BA1\u5212\u8BE6\u60C5",
      sourceUrl: context.url,
      sourceTitle: context.title,
      entityType: "report",
      entityId: entityKey
    },
    scope: { entityKey },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "ignore",
      urlChange: "refresh",
      contentChange: "refresh"
    }
  };
}
function summaryMetrics(snapshot) {
  return [
    ...snapshot.plan.targetSales ? [{
      id: "target-sales",
      label: "\u76EE\u6807\u65E5\u9500\u552E\u989D",
      value: `${snapshot.plan.targetSales} \u5143`
    }] : [],
    {
      id: "plan-weeks",
      label: "\u8BA1\u5212\u5468\u671F",
      value: `${snapshot.period.weeks} \u5468`
    }
  ];
}
function summaryTags(snapshot) {
  return [
    snapshot.plan.groupName ? `\u5206\u7EC4\uFF1A${snapshot.plan.groupName}` : "",
    snapshot.goods.name ? `\u5546\u54C1\uFF1A${snapshot.goods.name}` : snapshot.goods.id ? `\u5546\u54C1 ID\uFF1A${snapshot.goods.id}` : "\u672A\u7ED1\u5B9A\u5546\u54C1",
    snapshot.period.startDate && snapshot.period.endDate ? `\u5468\u671F\uFF1A${snapshot.period.startDate} \u81F3 ${snapshot.period.endDate}` : "\u5C1A\u672A\u8BBE\u7F6E\u5F00\u59CB\u65E5\u671F"
  ].filter(Boolean);
}
function unavailableStatus(kind, code) {
  if (kind === "empty") {
    return { message: "\u6CA1\u6709\u627E\u5230\u5F53\u524D\u7206\u6B3E\u8BA1\u5212\u3002", tone: "neutral" };
  }
  if (kind === "authentication-required") {
    return { message: "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002", tone: "warning" };
  }
  if (kind === "unsupported" && code === "BRIDGE_UNAVAILABLE") {
    return { message: "\u5F53\u524D\u9875\u9762\u7248\u672C\u6682\u4E0D\u652F\u6301\u7206\u6B3E\u8BA1\u5212\u62A5\u8868\u3002", tone: "warning" };
  }
  if (kind === "unsupported") {
    return { message: "\u5F53\u524D\u9875\u9762\u72B6\u6001\u6682\u4E0D\u652F\u6301\u7206\u6B3E\u8BA1\u5212\u62A5\u8868\u3002", tone: "warning" };
  }
  if (kind === "incompatible") {
    return { message: "\u5F53\u524D\u9875\u9762\u7248\u672C\u6682\u4E0D\u652F\u6301\u7206\u6B3E\u8BA1\u5212\u62A5\u8868\u3002", tone: "danger" };
  }
  return { message: "\u7206\u6B3E\u8BA1\u5212\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002", tone: "danger" };
}
function resourceUnavailableMessage(code) {
  if (code === "EXPORT_PERMISSION_REQUIRED") {
    return "\u5F53\u524D\u8D26\u53F7\u4EC5\u53EF\u67E5\u770B\u8BE5\u8BA1\u5212\uFF0C\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u3002";
  }
  if (code === "START_DATE_REQUIRED") {
    return "\u8BF7\u5148\u5728\u8BA1\u5212\u6267\u884C\u8BE6\u60C5\u4E2D\u8BBE\u7F6E\u5F00\u59CB\u65E5\u671F\u3002";
  }
  if (code === "EXPORT_CONTEXT_TOO_LARGE") {
    return "\u5F53\u524D\u8BA1\u5212\u5185\u5BB9\u8F83\u591A\uFF0C\u6682\u65F6\u65E0\u6CD5\u5BFC\u51FA\u3002";
  }
  return "\u5F53\u524D\u8BA1\u5212\u6682\u65F6\u65E0\u6CD5\u5BFC\u51FA\u3002";
}
function stableIdentity(parts) {
  return JSON.stringify(parts);
}
function planIdFromUrl(url) {
  try {
    const parsed = new URL(url);
    const values = parsed.searchParams.getAll("planId");
    return values.length === 1 ? values[0]?.trim().slice(0, 128) ?? "" : "";
  } catch {
    return "";
  }
}

// packages/xs/bi/reports/explosive-build-detail/index.ts
var BRIDGE_MOUNT_ATTEMPTS = 4;
var BRIDGE_MOUNT_RETRY_MS = 250;
async function readPage(context) {
  const planId = biExplosiveBuildPlanIdFromUrl(context.url);
  for (let attempt = 0; attempt < BRIDGE_MOUNT_ATTEMPTS; attempt += 1) {
    let raw;
    try {
      raw = await context.eval(BI_EXPLOSIVE_BUILD_DETAIL_PROBE_JS);
    } catch {
      return { kind: "error", code: "PAGE_EVALUATION_FAILED" };
    }
    const read = narrowBiExplosiveBuildDetailProbeResult(raw, planId);
    if (read.kind !== "missing") return read;
    if (attempt < BRIDGE_MOUNT_ATTEMPTS - 1) {
      await context.sleep(BRIDGE_MOUNT_RETRY_MS);
    }
  }
  return { kind: "unsupported", code: "BRIDGE_UNAVAILABLE" };
}
async function extract(context) {
  const data = await readPage(context);
  return {
    data,
    viewModel: buildBiExplosiveBuildDetailViewModel(data, context)
  };
}
var biExplosiveBuildDetailPage = {
  id: BI_EXPLOSIVE_BUILD_DETAIL_PAGE_ID,
  match: ({ url }) => isBiExplosiveBuildDetailUrl(url),
  actions: {
    [BI_EXPLOSIVE_BUILD_DETAIL_EXPORT_CAPABILITY]: runBiExplosiveBuildDetailExport
  },
  observations: () => [{
    id: `${BI_EXPLOSIVE_BUILD_DETAIL_PAGE_ID}:context`,
    mode: "poll",
    lifecycle: "sidepanel",
    intervalMs: 1e3,
    runImmediately: true
  }],
  extract,
  observe: extract
};

// packages/xs/bi/reports/similar-analysis-detail/action.ts
var import_plugins2 = require("@dabi/plugins");

// packages/xs/bi/reports/similar-analysis-detail/constants.ts
var BI_SIMILAR_ANALYSIS_DETAIL_PAGE_ID = "builtin:bi-similar-analysis-detail";
var BI_SIMILAR_ANALYSIS_DETAIL_VIEW_MODULE = "bi.similar-analysis-detail";
var BI_SIMILAR_ANALYSIS_DETAIL_BRIDGE_KEY = "__BI_SIMILAR_ANALYSIS_DETAIL__";
var BI_SIMILAR_ANALYSIS_DETAIL_MODULE = "similar-analysis-detail";
var BI_SIMILAR_ANALYSIS_DETAIL_VERSION = 1;
var BI_SIMILAR_ANALYSIS_DETAIL_TABLE_KEY = "SimilarAnalysisOfficialExport";
var BI_SIMILAR_ANALYSIS_DETAIL_TABLE_NAME = "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u62A5\u544A";
var BI_SIMILAR_ANALYSIS_DETAIL_ANALYSIS_TABLE_KEY = "SimilarAnalysisAiMaterial";
var BI_SIMILAR_ANALYSIS_DETAIL_ANALYSIS_TABLE_NAME = "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u6750\u6599";
var BI_SIMILAR_ANALYSIS_DETAIL_RESOURCE_ID = "bi-similar-analysis-detail:official-report";
var BI_SIMILAR_ANALYSIS_DETAIL_ACTION_ID = "export-bi-similar-analysis-detail-report";
var BI_SIMILAR_ANALYSIS_DETAIL_ANALYSIS_ACTION_ID = "prepare-bi-similar-analysis-detail-analysis-material";
var BI_SIMILAR_ANALYSIS_DETAIL_SUGGESTION_ID = "analyze-bi-similar-analysis-detail-report";
var BI_SIMILAR_ANALYSIS_DETAIL_REFERENCE_TOKEN = "@\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u62A5\u544A";
var BI_SIMILAR_ANALYSIS_DETAIL_EXPORT_CAPABILITY = "bi.report.similar-analysis-detail.export";
var BI_SIMILAR_ANALYSIS_DETAIL_ANALYSIS_CAPABILITY = "bi.report.similar-analysis-detail.prepare-analysis";
var BI_SIMILAR_ANALYSIS_DETAIL_LIMITS = {
  recordIdChars: 128,
  companyChars: 300,
  subjectIdChars: 200,
  textChars: 500,
  queryKeyChars: 200,
  urlChars: 8192,
  comparisonCount: 100,
  analysisGoods: 101,
  analysisRows: 1e4,
  analysisTextChars: 16e3,
  analysisBytes: 4 * 1024 * 1024
};
var BI_SIMILAR_ANALYSIS_DETAIL_TABS = {
  "main-image": "\u4E3B\u56FE\u5206\u6790",
  "detail-page": "\u8BE6\u60C5\u9875\u5206\u6790",
  sku: "SKU\u5206\u6790"
};

// packages/xs/bi/reports/similar-analysis-detail/analysis-material.ts
var STATES2 = /* @__PURE__ */ new Set([
  "loading",
  "ready",
  "empty",
  "error",
  "authentication-required",
  "unsupported"
]);
var ERROR_CATEGORIES2 = /* @__PURE__ */ new Set([
  "network",
  "parse",
  "server",
  "contract",
  "unknown"
]);
var FORMULA_PREFIX = /^\s*[=+\-@]/u;
var TEXT_COLUMNS = [
  { key: "recordType", header: "\u8BB0\u5F55\u7C7B\u578B", format: "text" },
  { key: "recordId", header: "\u5206\u6790\u8BB0\u5F55ID", format: "text" },
  { key: "goodsRole", header: "\u5546\u54C1\u89D2\u8272", format: "text" },
  { key: "goodsOrder", header: "\u5546\u54C1\u5E8F\u53F7", format: "text" },
  { key: "goodsId", header: "\u5546\u54C1ID", format: "text" },
  { key: "goodsName", header: "\u5546\u54C1\u540D\u79F0", format: "text" },
  { key: "platform", header: "\u5E73\u53F0", format: "text" },
  { key: "shopName", header: "\u5E97\u94FA\u540D\u79F0", format: "text" },
  { key: "categoryName", header: "\u7C7B\u76EE", format: "text" },
  { key: "location", header: "\u5730\u533A", format: "text" },
  { key: "goodsLink", header: "\u5546\u54C1\u94FE\u63A5", format: "text" },
  { key: "shopLink", header: "\u5E97\u94FA\u94FE\u63A5", format: "text" },
  { key: "price", header: "\u4EF7\u683C", format: "text" },
  { key: "regionPrice", header: "\u533A\u57DF\u4EF7\u683C", format: "text" },
  { key: "payPeople", header: "\u4ED8\u6B3E\u4EBA\u6570", format: "text" },
  { key: "imageType", header: "\u56FE\u7247\u7C7B\u578B", format: "text" },
  { key: "imageIndex", header: "\u56FE\u7247\u5E8F\u53F7", format: "text" },
  { key: "imageUrl", header: "\u56FE\u7247URL", format: "text" },
  { key: "videoUrl", header: "\u89C6\u9891URL", format: "text" },
  { key: "skuId", header: "SKU ID", format: "text" },
  { key: "skuSpec", header: "SKU\u89C4\u683C", format: "text" },
  { key: "skuName", header: "SKU\u540D\u79F0", format: "text" },
  { key: "skuPrice", header: "SKU\u5355\u4EF7", format: "text" },
  { key: "skuReviewCount", header: "SKU\u8BC4\u4EF7\u6570", format: "text" },
  { key: "skuSalesCount", header: "SKU\u9500\u91CF", format: "text" },
  { key: "skuSalesAmount", header: "SKU\u652F\u4ED8\u91D1\u989D", format: "text" },
  { key: "skuSalesAmountRatio", header: "SKU\u652F\u4ED8\u91D1\u989D\u5360\u6BD4", format: "text" },
  { key: "analysisTopic", header: "\u5206\u6790\u4E3B\u9898", format: "text" },
  { key: "analysisContent", header: "\u5206\u6790\u5185\u5BB9", format: "text" },
  { key: "screenIndex", header: "\u5206\u5C4F\u5E8F\u53F7", format: "text" }
];
function narrowBiSimilarAnalysisDetailAnalysisQueryResult(value, expectedRecordId, expectedQueryKey) {
  const wrapper = asRecord6(value);
  if (!wrapper || wrapper.ok !== true) {
    return {
      kind: "error",
      code: boundedText2(wrapper?.errorCode, 64) || "BRIDGE_ANALYSIS_FAILED"
    };
  }
  const projectionError = boundedText2(wrapper.projectionError, 64);
  if (projectionError) {
    return {
      kind: projectionError === "ANALYSIS_MATERIAL_TOO_LARGE" ? "unsupported" : "incompatible",
      code: projectionError
    };
  }
  const result = asRecord6(wrapper.result);
  if (!result) return incompatible2("INVALID_ANALYSIS_RESULT");
  if (result.module !== BI_SIMILAR_ANALYSIS_DETAIL_MODULE) {
    return incompatible2("MODULE_MISMATCH");
  }
  if (result.version !== BI_SIMILAR_ANALYSIS_DETAIL_VERSION) {
    return incompatible2("UNSUPPORTED_VERSION");
  }
  const state13 = bridgeState2(result.state);
  if (!state13 || state13 === "loading") return incompatible2("INVALID_QUERY_STATE");
  if (state13 !== "ready") {
    const error = errorEnvelope2(result.error);
    if (state13 !== "empty" && !error) return incompatible2("INVALID_QUERY_ERROR");
    return { kind: state13, code: error?.code || stateCode2(state13) };
  }
  const data = asRecord6(result.data);
  if (!data || data.tableKey !== BI_SIMILAR_ANALYSIS_DETAIL_ANALYSIS_TABLE_KEY || data.queryKey !== expectedQueryKey) return incompatible2("INVALID_ANALYSIS_DATA");
  const material = narrowAnalysisMaterial(data.material, expectedRecordId);
  return material ? { kind: "ready", queryKey: expectedQueryKey, material } : incompatible2("INVALID_ANALYSIS_MATERIAL");
}
function buildBiSimilarAnalysisDetailAnalysisTable(material) {
  const rows = [];
  const goodsById = new Map(material.goods.map((item) => [item.goodsId, item]));
  for (const goods of material.goods) {
    const base = goodsCells(material.recordId, goods);
    rows.push({ ...base, recordType: "\u5546\u54C1\u6982\u89C8", videoUrl: goods.videoUrl });
    if (goods.searchImageUrl) {
      rows.push({
        ...base,
        recordType: "\u641C\u7D22\u4E3B\u56FE",
        imageType: "\u641C\u7D22\u4E3B\u56FE",
        imageIndex: 1,
        imageUrl: goods.searchImageUrl
      });
    }
    goods.mainImageUrls.forEach((url, index) => {
      rows.push({
        ...base,
        recordType: "\u5546\u54C1\u4E3B\u56FE",
        imageType: "\u5546\u54C1\u4E3B\u56FE",
        imageIndex: index + 1,
        imageUrl: url
      });
    });
    goods.detailImageUrls.forEach((url, index) => {
      rows.push({
        ...base,
        recordType: "\u8BE6\u60C5\u56FE",
        imageType: "\u8BE6\u60C5\u56FE",
        imageIndex: index + 1,
        imageUrl: url
      });
    });
    goods.skus.forEach((sku, index) => {
      rows.push({
        ...base,
        recordType: "SKU\u6570\u636E",
        imageType: sku.imageUrl ? "SKU\u56FE\u7247" : "",
        imageIndex: sku.imageUrl ? index + 1 : "",
        imageUrl: sku.imageUrl,
        skuId: sku.skuId,
        skuSpec: sku.sku,
        skuName: sku.skuName,
        skuPrice: sku.price,
        skuReviewCount: sku.reviewCount,
        skuSalesCount: sku.salesCount,
        skuSalesAmount: sku.salesAmount,
        skuSalesAmountRatio: sku.salesAmountRatio
      });
    });
  }
  for (const summary of material.mainImageSummaries) {
    rows.push({
      recordType: "\u4E3B\u56FE\u5206\u6790",
      recordId: material.recordId,
      analysisTopic: summary.name,
      analysisContent: summary.content
    });
  }
  for (const screen of material.detailScreens) {
    rows.push({
      recordType: "\u8BE6\u60C5\u9875\u603B\u7ED3",
      recordId: material.recordId,
      analysisTopic: "\u8425\u9500\u5356\u70B9\u603B\u7ED3",
      analysisContent: screen.summary,
      screenIndex: screen.index
    });
    for (const analysis of screen.goods) {
      const goods = goodsById.get(analysis.goodsId);
      rows.push({
        ...goods ? goodsCells(material.recordId, goods) : {
          recordId: material.recordId,
          goodsId: analysis.goodsId
        },
        recordType: "\u8BE6\u60C5\u9875\u5546\u54C1\u5206\u6790",
        analysisTopic: "\u5546\u54C1\u5206\u6790",
        analysisContent: analysis.content,
        screenIndex: screen.index
      });
    }
  }
  if (rows.length !== material.rowCount || rows.length > BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisRows) {
    throw new Error("INVALID_ANALYSIS_ROW_COUNT");
  }
  const safeRows = rows.map((row) => Object.fromEntries(
    Object.entries(row).map(([key, value]) => [
      key,
      typeof value === "string" && FORMULA_PREFIX.test(value) ? `'${value}` : value
    ])
  ));
  return {
    table: {
      fileName: "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790_AI\u5206\u6790\u6750\u6599.csv",
      columns: [...TEXT_COLUMNS],
      rows: safeRows
    },
    rowCount: rows.length
  };
}
function narrowAnalysisMaterial(value, expectedRecordId) {
  const raw = asRecord6(value);
  const recordId = boundedText2(raw?.recordId, 128);
  const rawGoods = boundedArray(raw?.goods, BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisGoods);
  const rawSummaries = boundedArray(
    raw?.mainImageSummaries,
    BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisRows
  );
  const rawScreens = boundedArray(
    raw?.detailScreens,
    BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisRows
  );
  if (!raw || raw.schemaVersion !== 1 || recordId !== expectedRecordId || !rawGoods || rawGoods.length === 0 || !rawSummaries || !rawScreens || raw.truncated !== false) return null;
  const goods = rawGoods.map(narrowGoods);
  const mainImageSummaries = rawSummaries.map((item) => {
    const source = asRecord6(item);
    if (!source) return null;
    return {
      name: boundedText2(source.name, 500),
      content: boundedText2(
        source.content,
        BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisTextChars
      )
    };
  });
  const detailScreens = rawScreens.map((item) => {
    const source = asRecord6(item);
    const index = integer2(source?.index, 1, BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisRows);
    const rawScreenGoods = boundedArray(
      source?.goods,
      BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisGoods
    );
    if (!source || index == null || !rawScreenGoods) return null;
    const screenGoods = rawScreenGoods.map((entry) => {
      const goodsItem = asRecord6(entry);
      const goodsId = boundedText2(goodsItem?.goodsId, 200);
      if (!goodsItem || !goodsId) return null;
      return {
        goodsId,
        content: boundedText2(
          goodsItem.content,
          BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisTextChars
        )
      };
    });
    if (screenGoods.some((item2) => item2 == null)) return null;
    return {
      index,
      summary: boundedText2(
        source.summary,
        BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisTextChars
      ),
      goods: screenGoods
    };
  });
  if (goods.some((item) => item == null) || mainImageSummaries.some((item) => item == null) || detailScreens.some((item) => item == null)) return null;
  const material = {
    schemaVersion: 1,
    recordId,
    goods,
    mainImageSummaries,
    detailScreens,
    rowCount: integer2(raw.rowCount, 1, BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisRows) ?? 0,
    truncated: false
  };
  if (!material.rowCount || countRows(material) !== material.rowCount) return null;
  return utf8Bytes(JSON.stringify(material)) <= BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisBytes ? material : null;
}
function narrowGoods(value) {
  const raw = asRecord6(value);
  const role = raw?.role === "subject" || raw?.role === "comparison" ? raw.role : null;
  const index = integer2(raw?.index, 1, BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisGoods);
  const goodsId = boundedText2(raw?.goodsId, 200);
  const mainImageUrls = urlArray(raw?.mainImageUrls);
  const detailImageUrls = urlArray(raw?.detailImageUrls);
  const rawSkus = boundedArray(raw?.skus, BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisRows);
  if (!raw || !role || index == null || !goodsId || !mainImageUrls || !detailImageUrls || !rawSkus) {
    return null;
  }
  const skus = rawSkus.map((item) => {
    const sku = asRecord6(item);
    if (!sku) return null;
    const values2 = [
      cellValue(sku.reviewCount),
      cellValue(sku.salesAmount),
      cellValue(sku.price),
      cellValue(sku.salesCount),
      cellValue(sku.salesAmountRatio)
    ];
    if (values2.some((item2) => item2 == null)) return null;
    return {
      skuId: boundedText2(sku.skuId, 200),
      sku: boundedText2(sku.sku, 500),
      skuName: boundedText2(sku.skuName, 500),
      imageUrl: publicHttpUrl(sku.imageUrl),
      reviewCount: values2[0],
      salesAmount: values2[1],
      price: values2[2],
      salesCount: values2[3],
      salesAmountRatio: values2[4]
    };
  });
  if (skus.some((item) => item == null)) return null;
  const values = [cellValue(raw.price), cellValue(raw.regionPrice), cellValue(raw.payPeople)];
  if (values.some((item) => item == null)) return null;
  return {
    role,
    index,
    goodsId,
    goodsName: boundedText2(raw.goodsName, 500),
    platform: boundedText2(raw.platform, 50),
    shopName: boundedText2(raw.shopName, 500),
    categoryName: boundedText2(raw.categoryName, 500),
    location: boundedText2(raw.location, 500),
    goodsLink: publicHttpUrl(raw.goodsLink),
    shopLink: publicHttpUrl(raw.shopLink),
    price: values[0],
    regionPrice: values[1],
    payPeople: values[2],
    searchImageUrl: publicHttpUrl(raw.searchImageUrl),
    mainImageUrls,
    detailImageUrls,
    videoUrl: publicHttpUrl(raw.videoUrl),
    skus
  };
}
function goodsCells(recordId, goods) {
  return {
    recordId,
    goodsRole: goods.role === "subject" ? "\u4E3B\u5546\u54C1" : "\u5BF9\u6BD4\u5546\u54C1",
    goodsOrder: goods.index,
    goodsId: goods.goodsId,
    goodsName: goods.goodsName,
    platform: goods.platform,
    shopName: goods.shopName,
    categoryName: goods.categoryName,
    location: goods.location,
    goodsLink: goods.goodsLink,
    shopLink: goods.shopLink,
    price: goods.price,
    regionPrice: goods.regionPrice,
    payPeople: goods.payPeople
  };
}
function countRows(material) {
  return material.goods.length + material.goods.reduce(
    (total, item) => total + (item.searchImageUrl ? 1 : 0) + item.mainImageUrls.length + item.detailImageUrls.length + item.skus.length,
    0
  ) + material.mainImageSummaries.length + material.detailScreens.reduce(
    (total, item) => total + 1 + item.goods.length,
    0
  );
}
function urlArray(value) {
  const values = boundedArray(value, BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisRows);
  return values ? values.map(publicHttpUrl).filter(Boolean) : null;
}
function publicHttpUrl(value) {
  const raw = boundedText2(value, BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.urlChars);
  if (!raw) return "";
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:" || url.username || url.password || privateHostname(url.hostname)) return "";
    return url.href;
  } catch {
    return "";
  }
}
function privateHostname(value) {
  const hostname = value.toLowerCase().replace(/^\[|\]$/g, "");
  const isIpv6 = hostname.includes(":");
  if (hostname === "localhost" || hostname.endsWith(".localhost") || hostname.endsWith(".local") || hostname.endsWith(".internal") || isIpv6 && (hostname === "::" || hostname === "::1" || hostname.startsWith("fc") || hostname.startsWith("fd") || /^fe[89ab]/.test(hostname))) return true;
  const ipv4 = hostname.split(".").map(Number);
  if (ipv4.length !== 4 || ipv4.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return false;
  const [first, second] = ipv4;
  return first === 0 || first === 10 || first === 127 || first >= 224 || first === 100 && second >= 64 && second <= 127 || first === 169 && second === 254 || first === 172 && second >= 16 && second <= 31 || first === 192 && second === 168 || first === 198 && (second === 18 || second === 19);
}
function cellValue(value) {
  if (value == null || value === "") return "";
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "boolean") return value;
  return typeof value === "string" ? sanitizeText(value, BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisTextChars) : null;
}
function boundedText2(value, maximum) {
  if (value == null) return "";
  if (!["string", "number", "boolean"].includes(typeof value)) return "";
  return sanitizeText(String(value), maximum);
}
function sanitizeText(value, maximum) {
  const normalized = value.normalize("NFKC").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ").replace(/[\u202A-\u202E\u2066-\u2069]/g, "").trim();
  return Array.from(normalized).length <= maximum ? normalized : "";
}
function boundedArray(value, maximum) {
  return Array.isArray(value) && value.length <= maximum ? value : null;
}
function integer2(value, minimum, maximum) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= minimum && value <= maximum ? value : null;
}
function bridgeState2(value) {
  return typeof value === "string" && STATES2.has(value) ? value : null;
}
function errorEnvelope2(value) {
  const raw = asRecord6(value);
  const category = boundedText2(raw?.category, 32);
  const code = boundedText2(raw?.code, 64);
  if (!raw || !ERROR_CATEGORIES2.has(category) || !code) return null;
  return { category, code, retryable: raw.retryable === true };
}
function stateCode2(state13) {
  if (state13 === "empty") return "EMPTY";
  if (state13 === "authentication-required") return "LOGIN_REQUIRED";
  if (state13 === "unsupported") return "UNSUPPORTED";
  if (state13 === "loading") return "LOADING";
  return "PRODUCER_ERROR";
}
function incompatible2(code) {
  return { kind: "incompatible", code };
}
function utf8Bytes(value) {
  return new TextEncoder().encode(value).byteLength;
}
function asRecord6(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/similar-analysis-detail/normalize.ts
var STATES3 = /* @__PURE__ */ new Set([
  "loading",
  "ready",
  "empty",
  "error",
  "authentication-required",
  "unsupported"
]);
var TABS = new Set(
  Object.keys(BI_SIMILAR_ANALYSIS_DETAIL_TABS)
);
var ERROR_CATEGORIES3 = /* @__PURE__ */ new Set([
  "network",
  "parse",
  "server",
  "contract",
  "unknown"
]);
function narrowBiSimilarAnalysisDetailProbeResult(value, expectedRecordId = "") {
  const probe = asRecord7(value);
  if (!probe || typeof probe.detected !== "boolean") {
    return incompatible3("INVALID_PROBE_RESULT");
  }
  if (!probe.detected) return { kind: "missing" };
  if (probe.ok !== true) {
    const code = text8(probe.errorCode, 64) || "BRIDGE_READ_FAILED";
    return code === "BRIDGE_READ_FAILED" ? { kind: "error", code } : incompatible3(code);
  }
  const raw = asRecord7(probe.context);
  if (!raw) return incompatible3("INVALID_CONTEXT");
  if (raw.module !== BI_SIMILAR_ANALYSIS_DETAIL_MODULE) {
    return incompatible3("MODULE_MISMATCH");
  }
  if (raw.version !== BI_SIMILAR_ANALYSIS_DETAIL_VERSION) {
    return incompatible3("UNSUPPORTED_VERSION");
  }
  const state13 = bridgeState3(raw.state);
  if (!state13) return incompatible3("UNKNOWN_STATE");
  if (state13 === "loading") return { kind: "loading" };
  if (state13 !== "ready") {
    const error = errorEnvelope3(raw.error);
    if (state13 !== "empty" && !error) return incompatible3("INVALID_STATE_ERROR");
    return { kind: state13, code: error?.code || stateCode3(state13) };
  }
  const companyRaw = asRecord7(raw.company);
  const recordRaw = asRecord7(raw.record);
  const subjectRaw = asRecord7(raw.subject);
  const comparisonRaw = asRecord7(raw.comparison);
  const resourceRaw = asRecord7(raw.resource);
  if (!companyRaw || !recordRaw || !subjectRaw || !comparisonRaw || !resourceRaw) return incompatible3("INVALID_READY_CONTEXT");
  const company = {
    id: text8(companyRaw.id, 128),
    name: text8(companyRaw.name, BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.companyChars)
  };
  const record20 = {
    id: text8(recordRaw.id, BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.recordIdChars),
    isOld: recordRaw.isOld,
    isExample: recordRaw.isExample
  };
  const subject = {
    id: text8(subjectRaw.id, BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.subjectIdChars),
    name: text8(subjectRaw.name, BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.textChars),
    platform: text8(subjectRaw.platform, 50)
  };
  const comparisonCount = integer3(
    comparisonRaw.count,
    0,
    BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.comparisonCount
  );
  const activeTab = tab(raw.activeTab);
  const resourceState = bridgeState3(resourceRaw.state);
  const resourceError = errorEnvelope3(resourceRaw.error);
  const updatedAt = finiteNumber2(raw.updatedAt);
  if (!company.id && !company.name || !record20.id || expectedRecordId && record20.id !== expectedRecordId || typeof record20.isOld !== "boolean" || typeof record20.isExample !== "boolean" || !subject.id || comparisonCount == null || !activeTab || !resourceState || resourceRaw.tableKey !== BI_SIMILAR_ANALYSIS_DETAIL_TABLE_KEY || resourceRaw.tableName !== BI_SIMILAR_ANALYSIS_DETAIL_TABLE_NAME || resourceRaw.scope !== "current-analysis" || updatedAt == null) {
    return incompatible3(
      expectedRecordId && record20.id !== expectedRecordId ? "RECORD_ID_MISMATCH" : "INVALID_READY_CONTEXT"
    );
  }
  const queryKey = text8(
    resourceRaw.queryKey,
    BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.queryKeyChars
  );
  if (resourceState === "ready" && (probe.queryAvailable !== true || !queryKey)) return incompatible3("INVALID_READY_RESOURCE");
  if (resourceState !== "ready" && resourceState !== "unsupported") {
    return incompatible3("INVALID_RESOURCE_STATE");
  }
  if (resourceState === "unsupported" && !resourceError) {
    return incompatible3("INVALID_RESOURCE_ERROR");
  }
  const analysisRaw = asRecord7(raw.analysisResource);
  const analysisState = bridgeState3(analysisRaw?.state);
  const analysisError = errorEnvelope3(analysisRaw?.error);
  const analysisQueryKey = text8(
    analysisRaw?.queryKey,
    BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.queryKeyChars
  );
  const analysisReady = Boolean(
    analysisRaw && analysisState === "ready" && probe.analysisAvailable === true && analysisRaw.tableKey === BI_SIMILAR_ANALYSIS_DETAIL_ANALYSIS_TABLE_KEY && analysisRaw.tableName === BI_SIMILAR_ANALYSIS_DETAIL_ANALYSIS_TABLE_NAME && analysisRaw.scope === "current-analysis" && analysisQueryKey
  );
  const normalizedAnalysisError = analysisReady ? null : analysisError || {
    category: "contract",
    code: analysisRaw ? "INVALID_ANALYSIS_RESOURCE" : "ANALYSIS_MATERIAL_UNAVAILABLE",
    retryable: false
  };
  const snapshot = {
    module: BI_SIMILAR_ANALYSIS_DETAIL_MODULE,
    version: BI_SIMILAR_ANALYSIS_DETAIL_VERSION,
    state: "ready",
    company,
    record: {
      id: record20.id,
      isOld: record20.isOld,
      isExample: record20.isExample
    },
    subject,
    comparison: { count: comparisonCount },
    activeTab,
    resource: {
      state: resourceState,
      tableKey: BI_SIMILAR_ANALYSIS_DETAIL_TABLE_KEY,
      tableName: BI_SIMILAR_ANALYSIS_DETAIL_TABLE_NAME,
      queryKey: resourceState === "ready" ? queryKey : "",
      scope: "current-analysis",
      ...resourceError ? { error: resourceError } : {}
    },
    analysisResource: {
      state: analysisReady ? "ready" : "unsupported",
      tableKey: BI_SIMILAR_ANALYSIS_DETAIL_ANALYSIS_TABLE_KEY,
      tableName: BI_SIMILAR_ANALYSIS_DETAIL_ANALYSIS_TABLE_NAME,
      queryKey: analysisReady ? analysisQueryKey : "",
      scope: "current-analysis",
      ...normalizedAnalysisError ? { error: normalizedAnalysisError } : {}
    },
    updatedAt
  };
  return { kind: "ready", snapshot };
}
function narrowBiSimilarAnalysisDetailQueryResult(value) {
  const wrapper = asRecord7(value);
  if (!wrapper || wrapper.ok !== true) {
    return {
      kind: "error",
      code: text8(wrapper?.errorCode, 64) || "BRIDGE_QUERY_FAILED"
    };
  }
  const result = asRecord7(wrapper.result);
  if (!result) return incompatibleQuery2("INVALID_QUERY_RESULT");
  if (result.module !== BI_SIMILAR_ANALYSIS_DETAIL_MODULE) {
    return incompatibleQuery2("MODULE_MISMATCH");
  }
  if (result.version !== BI_SIMILAR_ANALYSIS_DETAIL_VERSION) {
    return incompatibleQuery2("UNSUPPORTED_VERSION");
  }
  const state13 = bridgeState3(result.state);
  if (!state13 || state13 === "loading") {
    return incompatibleQuery2("INVALID_QUERY_STATE");
  }
  if (state13 !== "ready") {
    const error = errorEnvelope3(result.error);
    if (state13 !== "empty" && !error) {
      return incompatibleQuery2("INVALID_QUERY_ERROR");
    }
    return { kind: state13, code: error?.code || stateCode3(state13) };
  }
  const data = asRecord7(result.data);
  if (!data || data.tableKey !== BI_SIMILAR_ANALYSIS_DETAIL_TABLE_KEY) {
    return incompatibleQuery2("INVALID_QUERY_DATA");
  }
  const url = absolutePublicHttpUrl(data.url);
  return url ? { kind: "ready", url } : incompatibleQuery2("INVALID_EXPORT_URL");
}
function incompatible3(code) {
  return { kind: "incompatible", code };
}
function incompatibleQuery2(code) {
  return { kind: "incompatible", code };
}
function bridgeState3(value) {
  return typeof value === "string" && STATES3.has(value) ? value : null;
}
function tab(value) {
  return typeof value === "string" && TABS.has(value) ? value : null;
}
function errorEnvelope3(value) {
  const raw = asRecord7(value);
  const category = text8(raw?.category, 32);
  const code = text8(raw?.code, 64);
  if (!raw || !ERROR_CATEGORIES3.has(category) || !code) return null;
  return { category, code, retryable: raw.retryable === true };
}
function stateCode3(state13) {
  if (state13 === "empty") return "EMPTY";
  if (state13 === "authentication-required") return "LOGIN_REQUIRED";
  if (state13 === "unsupported") return "UNSUPPORTED";
  if (state13 === "loading") return "LOADING";
  return "PRODUCER_ERROR";
}
function absolutePublicHttpUrl(value) {
  const raw = text8(value, BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.urlChars);
  if (!raw) return "";
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:" || url.username || url.password || privateHostname2(url.hostname)) return "";
    return url.href;
  } catch {
    return "";
  }
}
function privateHostname2(value) {
  const hostname = value.toLowerCase().replace(/^\[|\]$/g, "");
  const isIpv6 = hostname.includes(":");
  if (hostname === "localhost" || hostname.endsWith(".localhost") || hostname.endsWith(".local") || hostname.endsWith(".internal") || isIpv6 && (hostname === "::" || hostname === "::1" || hostname.startsWith("fc") || hostname.startsWith("fd") || /^fe[89ab]/.test(hostname))) return true;
  const ipv4 = hostname.split(".").map(Number);
  if (ipv4.length !== 4 || ipv4.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) {
    return false;
  }
  const [first, second] = ipv4;
  return first === 0 || first === 10 || first === 127 || first >= 224 || first === 100 && second >= 64 && second <= 127 || first === 169 && second === 254 || first === 172 && second >= 16 && second <= 31 || first === 192 && second === 168 || first === 198 && (second === 18 || second === 19);
}
function integer3(value, minimum, maximum) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= minimum && value <= maximum ? value : null;
}
function finiteNumber2(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}
function text8(value, maximum) {
  if (typeof value !== "string") return "";
  const normalized = value.trim();
  return Array.from(normalized).length <= maximum ? normalized : "";
}
function asRecord7(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/similar-analysis-detail/probe.ts
var BI_SIMILAR_ANALYSIS_DETAIL_PROBE_JS = `(function(){
  try {
    function record(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    }
    function text(value, maximum) {
      if (typeof value !== 'string') return '';
      var normalized = value.trim();
      return Array.from(normalized).length <= maximum ? normalized : '';
    }
    function finiteNumber(value) {
      return typeof value === 'number' && Number.isFinite(value) ? value : null;
    }
    function errorEnvelope(value) {
      var source = record(value);
      return {
        category: text(source.category, 32),
        code: text(source.code, 64),
        retryable: source.retryable === true
      };
    }
    var bridge = window[${JSON.stringify(BI_SIMILAR_ANALYSIS_DETAIL_BRIDGE_KEY)}];
    if (!bridge || typeof bridge !== 'object') return { detected: false };
    if (typeof bridge.getContext !== 'function') {
      return { detected: true, ok: false, errorCode: 'BRIDGE_CONTEXT_UNAVAILABLE' };
    }
    var raw = bridge.getContext();
    if (!raw || typeof raw !== 'object' || typeof raw.then === 'function') {
      return { detected: true, ok: false, errorCode: 'INVALID_BRIDGE_CONTEXT' };
    }
    var company = record(raw.company);
    var recordInfo = record(raw.record);
    var subject = record(raw.subject);
    var comparison = record(raw.comparison);
    var resource = record(raw.resource);
    return {
      detected: true,
      ok: true,
      queryAvailable: typeof bridge.queryReport === 'function',
      analysisAvailable: typeof bridge.queryAnalysisMaterial === 'function',
      context: {
        module: text(raw.module, 128),
        version: finiteNumber(raw.version),
        state: text(raw.state, 64),
        company: {
          id: text(company.id, 128),
          name: text(company.name, 300)
        },
        record: {
          id: text(recordInfo.id, 128),
          isOld: recordInfo.isOld,
          isExample: recordInfo.isExample
        },
        subject: {
          id: text(subject.id, 200),
          name: text(subject.name, 500),
          platform: text(subject.platform, 50)
        },
        comparison: { count: finiteNumber(comparison.count) },
        activeTab: text(raw.activeTab, 64),
        resource: {
          state: text(resource.state, 64),
          tableKey: text(resource.tableKey, 200),
          tableName: text(resource.tableName, 200),
          queryKey: text(resource.queryKey, 200),
          scope: text(resource.scope, 64),
          error: errorEnvelope(resource.error)
        },
        analysisResource: (function(){
          var analysis = record(raw.analysisResource);
          return {
            state: text(analysis.state, 64),
            tableKey: text(analysis.tableKey, 200),
            tableName: text(analysis.tableName, 200),
            queryKey: text(analysis.queryKey, 200),
            scope: text(analysis.scope, 64),
            error: errorEnvelope(analysis.error)
          };
        })(),
        error: errorEnvelope(raw.error),
        updatedAt: finiteNumber(raw.updatedAt)
      }
    };
  } catch (error) {
    return { detected: true, ok: false, errorCode: 'BRIDGE_READ_FAILED' };
  }
})()`;
function buildBiSimilarAnalysisDetailQueryJs(recordId, queryKey) {
  const request = JSON.stringify({
    module: BI_SIMILAR_ANALYSIS_DETAIL_MODULE,
    version: BI_SIMILAR_ANALYSIS_DETAIL_VERSION,
    tableKey: BI_SIMILAR_ANALYSIS_DETAIL_TABLE_KEY,
    recordId,
    queryKey
  });
  return `(async function(){
    try {
      function record(value) {
        return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
      }
      function text(value, maximum) {
        if (typeof value !== 'string') return '';
        var normalized = value.trim();
        return Array.from(normalized).length <= maximum ? normalized : '';
      }
      function finiteNumber(value) {
        return typeof value === 'number' && Number.isFinite(value) ? value : null;
      }
      var bridge = window[${JSON.stringify(BI_SIMILAR_ANALYSIS_DETAIL_BRIDGE_KEY)}];
      if (!bridge || typeof bridge.queryReport !== 'function') {
        return { ok: false, errorCode: 'BRIDGE_QUERY_UNAVAILABLE' };
      }
      var raw = record(await bridge.queryReport(${request}));
      var data = record(raw.data);
      var error = record(raw.error);
      return {
        ok: true,
        result: {
          module: text(raw.module, 128),
          version: finiteNumber(raw.version),
          state: text(raw.state, 64),
          data: {
            tableKey: text(data.tableKey, 200),
            url: text(data.url, ${BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.urlChars})
          },
          error: {
            category: text(error.category, 32),
            code: text(error.code, 64),
            retryable: error.retryable === true
          }
        }
      };
    } catch (error) {
      return { ok: false, errorCode: 'BRIDGE_QUERY_FAILED' };
    }
  })()`;
}
function buildBiSimilarAnalysisDetailAnalysisQueryJs(recordId, queryKey) {
  const request = JSON.stringify({
    module: BI_SIMILAR_ANALYSIS_DETAIL_MODULE,
    version: BI_SIMILAR_ANALYSIS_DETAIL_VERSION,
    tableKey: BI_SIMILAR_ANALYSIS_DETAIL_ANALYSIS_TABLE_KEY,
    recordId,
    queryKey
  });
  return `(async function(){
    try {
      var projectionError = '';
      function record(value) {
        if (!value || typeof value !== 'object' || Array.isArray(value)) {
          projectionError = projectionError || 'INVALID_ANALYSIS_MATERIAL';
          return {};
        }
        return value;
      }
      function text(value, maximum) {
        if (value == null) return '';
        if (!['string', 'number', 'boolean'].includes(typeof value)) {
          projectionError = projectionError || 'INVALID_ANALYSIS_MATERIAL';
          return '';
        }
        var normalized = String(value).trim();
        if (Array.from(normalized).length > maximum) {
          projectionError = projectionError || 'ANALYSIS_MATERIAL_TOO_LARGE';
          return '';
        }
        return normalized;
      }
      function finiteNumber(value) {
        return typeof value === 'number' && Number.isFinite(value) ? value : null;
      }
      function cell(value) {
        if (value == null || value === '') return '';
        if (typeof value === 'number') {
          if (Number.isFinite(value)) return value;
          projectionError = projectionError || 'INVALID_ANALYSIS_MATERIAL';
          return '';
        }
        if (typeof value === 'boolean') return value;
        return text(value, ${BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisTextChars});
      }
      function list(value, maximum) {
        if (!Array.isArray(value)) {
          projectionError = projectionError || 'INVALID_ANALYSIS_MATERIAL';
          return [];
        }
        if (value.length > maximum) {
          projectionError = projectionError || 'ANALYSIS_MATERIAL_TOO_LARGE';
        }
        return value.slice(0, maximum + 1);
      }
      function errorEnvelope(value) {
        var source = value && typeof value === 'object' && !Array.isArray(value)
          ? value
          : {};
        return {
          category: text(source.category, 32),
          code: text(source.code, 64),
          retryable: source.retryable === true
        };
      }
      var bridge = window[${JSON.stringify(BI_SIMILAR_ANALYSIS_DETAIL_BRIDGE_KEY)}];
      if (!bridge || typeof bridge.queryAnalysisMaterial !== 'function') {
        return { ok: false, errorCode: 'BRIDGE_ANALYSIS_UNAVAILABLE' };
      }
      var rawValue = await bridge.queryAnalysisMaterial(${request});
      var raw = record(rawValue);
      var rawState = text(raw.state, 64);
      if (rawState !== 'ready') {
        return {
          ok: true,
          projectionError: projectionError,
          result: {
            module: text(raw.module, 128),
            version: finiteNumber(raw.version),
            state: rawState,
            data: {},
            error: errorEnvelope(raw.error)
          }
        };
      }
      var data = record(raw.data);
      var material = record(data.material);
      var goods = list(material.goods, ${BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisGoods})
        .map(function(value) {
          var item = record(value);
          return {
            role: text(item.role, 32),
            index: finiteNumber(item.index),
            goodsId: text(item.goodsId, 200),
            goodsName: text(item.goodsName, 500),
            platform: text(item.platform, 50),
            shopName: text(item.shopName, 500),
            categoryName: text(item.categoryName, 500),
            location: text(item.location, 500),
            goodsLink: text(item.goodsLink, ${BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.urlChars}),
            shopLink: text(item.shopLink, ${BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.urlChars}),
            price: cell(item.price),
            regionPrice: cell(item.regionPrice),
            payPeople: cell(item.payPeople),
            searchImageUrl: text(item.searchImageUrl, ${BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.urlChars}),
            mainImageUrls: list(item.mainImageUrls, ${BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisRows})
              .map(function(url) { return text(url, ${BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.urlChars}); }),
            detailImageUrls: list(item.detailImageUrls, ${BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisRows})
              .map(function(url) { return text(url, ${BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.urlChars}); }),
            videoUrl: text(item.videoUrl, ${BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.urlChars}),
            skus: list(item.skus, ${BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisRows})
              .map(function(skuValue) {
                var sku = record(skuValue);
                return {
                  skuId: text(sku.skuId, 200),
                  sku: text(sku.sku, 500),
                  skuName: text(sku.skuName, 500),
                  imageUrl: text(sku.imageUrl, ${BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.urlChars}),
                  reviewCount: cell(sku.reviewCount),
                  salesAmount: cell(sku.salesAmount),
                  price: cell(sku.price),
                  salesCount: cell(sku.salesCount),
                  salesAmountRatio: cell(sku.salesAmountRatio)
                };
              })
          };
        });
      var mainImageSummaries = list(
        material.mainImageSummaries,
        ${BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisRows}
      ).map(function(value) {
        var item = record(value);
        return {
          name: text(item.name, 500),
          content: text(item.content, ${BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisTextChars})
        };
      });
      var detailScreens = list(
        material.detailScreens,
        ${BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisRows}
      ).map(function(value) {
        var item = record(value);
        return {
          index: finiteNumber(item.index),
          summary: text(item.summary, ${BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisTextChars}),
          goods: list(item.goods, ${BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisGoods})
            .map(function(goodsValue) {
              var goodsItem = record(goodsValue);
              return {
                goodsId: text(goodsItem.goodsId, 200),
                content: text(
                  goodsItem.content,
                  ${BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.analysisTextChars}
                )
              };
            })
        };
      });
      return {
        ok: true,
        projectionError: projectionError,
        result: {
          module: text(raw.module, 128),
          version: finiteNumber(raw.version),
          state: rawState,
          data: {
            tableKey: text(data.tableKey, 200),
            queryKey: text(data.queryKey, 200),
            material: {
              schemaVersion: finiteNumber(material.schemaVersion),
              recordId: text(material.recordId, 128),
              goods: goods,
              mainImageSummaries: mainImageSummaries,
              detailScreens: detailScreens,
              rowCount: finiteNumber(material.rowCount),
              truncated: material.truncated
            }
          },
          error: errorEnvelope(raw.error)
        }
      };
    } catch (error) {
      return { ok: false, errorCode: 'BRIDGE_ANALYSIS_FAILED' };
    }
  })()`;
}

// packages/xs/bi/reports/similar-analysis-detail/action.ts
var PROBE_TIMEOUT_MS2 = 5e3;
var ANALYSIS_QUERY_TIMEOUT_MS = 3e4;
var QUERY_TIMEOUT_MS2 = 12e4;
var SAVE_TIMEOUT_MS2 = 12e4;
var runBiSimilarAnalysisDetailExport = async (context) => {
  const runId = `${BI_SIMILAR_ANALYSIS_DETAIL_EXPORT_CAPABILITY}:${Date.now()}`;
  try {
    if (context.capability !== BI_SIMILAR_ANALYSIS_DETAIL_EXPORT_CAPABILITY || context.resourceId !== BI_SIMILAR_ANALYSIS_DETAIL_RESOURCE_ID || context.actionId !== BI_SIMILAR_ANALYSIS_DETAIL_ACTION_ID || !isBiSimilarAnalysisDetailUrl(context.url)) {
      return actionError2(
        runId,
        "ACTION_MISMATCH",
        "\u5F53\u524D\u9875\u9762\u4E0D\u652F\u6301\u5BFC\u51FA\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u62A5\u544A\u3002"
      );
    }
    const payload = narrowActionPayload2(context.payload);
    if (!payload) {
      return actionError2(
        runId,
        "BAD_PAYLOAD",
        "\u5206\u6790\u8BB0\u5F55\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5\u3002"
      );
    }
    (0, import_plugins2.updateActionStatus)({
      phase: "running",
      message: "\u6B63\u5728\u6838\u5BF9\u5F53\u524D\u5206\u6790\u8BB0\u5F55...",
      progress: 8
    });
    const before = await readCurrentContext2(payload.recordId);
    const beforeError = readyContextError2(before, payload);
    if (beforeError) return actionError2(runId, beforeError.code, beforeError.message);
    (0, import_plugins2.updateActionStatus)({
      phase: "running",
      message: "\u6B63\u5728\u751F\u6210\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u62A5\u544A...",
      progress: 28
    });
    const query = narrowBiSimilarAnalysisDetailQueryResult(
      await (0, import_plugins2.evalPage)(
        buildBiSimilarAnalysisDetailQueryJs(payload.recordId, payload.queryKey),
        { timeoutMs: QUERY_TIMEOUT_MS2 }
      )
    );
    if (query.kind !== "ready") {
      return actionError2(
        runId,
        query.code,
        queryFailureMessage2(query.kind, query.code)
      );
    }
    (0, import_plugins2.updateActionStatus)({
      phase: "running",
      message: "\u62A5\u544A\u5DF2\u751F\u6210\uFF0C\u6B63\u5728\u590D\u6838\u5F53\u524D\u5206\u6790\u8BB0\u5F55...",
      progress: 72
    });
    const after = await readCurrentContext2(payload.recordId);
    const afterError = readyContextError2(after, payload);
    if (afterError) return actionError2(runId, afterError.code, afterError.message);
    if (after.kind !== "ready") {
      return actionError2(
        runId,
        "STALE_CONTEXT",
        "\u5206\u6790\u8BB0\u5F55\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u5BFC\u51FA\u3002"
      );
    }
    (0, import_plugins2.updateActionStatus)({
      phase: "running",
      message: "\u6B63\u5728\u4FDD\u5B58\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u62A5\u544A...",
      progress: 84
    });
    const saved = await (0, import_plugins2.saveFiles)({
      path: outputDirectory2(after.snapshot),
      timeoutMs: SAVE_TIMEOUT_MS2,
      files: [{ url: query.url }],
      resourceCacheMetadata: {
        module: BI_SIMILAR_ANALYSIS_DETAIL_MODULE,
        tableKey: BI_SIMILAR_ANALYSIS_DETAIL_TABLE_KEY,
        companyKey: payload.companyKey,
        recordId: payload.recordId,
        sourceIdentity: payload.queryKey
      }
    });
    if (!saved.ok || saved.saved.length !== 1) {
      import_plugins2.logger.warn("BI similar analysis detail official report save failed", {
        moduleId: BI_SIMILAR_ANALYSIS_DETAIL_MODULE,
        browserTabId: context.tabId,
        savedCount: saved.saved.length,
        detail: saved.message
      });
      return actionError2(
        runId,
        "SAVE_FAILED",
        "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u62A5\u544A\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"
      );
    }
    return {
      status: "done",
      runId,
      progress: 100,
      count: 1,
      outputFiles: saved.saved.map((item) => item.path),
      fileIds: saved.saved.map((item) => item.fileId),
      dataDir: saved.dataDir,
      message: "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u62A5\u544A\u5DF2\u4FDD\u5B58\u3002"
    };
  } catch (error) {
    rethrowBiReportActionLifecycleError(error);
    import_plugins2.logger.warn("BI similar analysis detail export failed", {
      moduleId: BI_SIMILAR_ANALYSIS_DETAIL_MODULE,
      browserTabId: context.tabId,
      detail: error instanceof Error ? error.message : String(error)
    });
    return actionError2(
      runId,
      "EXPORT_FAILED",
      "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u62A5\u544A\u5BFC\u51FA\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"
    );
  }
};
var runBiSimilarAnalysisDetailPrepareAnalysis = async (context) => {
  const runId = `${BI_SIMILAR_ANALYSIS_DETAIL_ANALYSIS_CAPABILITY}:${Date.now()}`;
  try {
    if (context.capability !== BI_SIMILAR_ANALYSIS_DETAIL_ANALYSIS_CAPABILITY || context.resourceId !== BI_SIMILAR_ANALYSIS_DETAIL_RESOURCE_ID || context.actionId !== BI_SIMILAR_ANALYSIS_DETAIL_ANALYSIS_ACTION_ID || !isBiSimilarAnalysisDetailUrl(context.url)) {
      return actionError2(
        runId,
        "ACTION_MISMATCH",
        "\u5F53\u524D\u9875\u9762\u4E0D\u652F\u6301\u51C6\u5907\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u6750\u6599\u3002"
      );
    }
    const payload = narrowAnalysisActionPayload(context.payload);
    if (!payload) {
      return actionError2(runId, "BAD_PAYLOAD", "\u5206\u6790\u8BB0\u5F55\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5\u3002");
    }
    (0, import_plugins2.updateActionStatus)({
      phase: "running",
      message: "\u6B63\u5728\u6838\u5BF9\u5F53\u524D\u5206\u6790\u8BB0\u5F55...",
      progress: 12
    });
    const before = await readCurrentContext2(payload.recordId);
    const beforeError = readyAnalysisContextError(before, payload);
    if (beforeError) return actionError2(runId, beforeError.code, beforeError.message);
    (0, import_plugins2.updateActionStatus)({
      phase: "running",
      message: "\u6B63\u5728\u6574\u7406\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u6750\u6599...",
      progress: 36
    });
    const query = narrowBiSimilarAnalysisDetailAnalysisQueryResult(
      await (0, import_plugins2.evalPage)(
        buildBiSimilarAnalysisDetailAnalysisQueryJs(
          payload.recordId,
          payload.queryKey
        ),
        { timeoutMs: ANALYSIS_QUERY_TIMEOUT_MS }
      ),
      payload.recordId,
      payload.queryKey
    );
    if (query.kind !== "ready") {
      return actionError2(
        runId,
        query.code,
        analysisFailureMessage(query.kind, query.code)
      );
    }
    (0, import_plugins2.updateActionStatus)({
      phase: "running",
      message: "\u5206\u6790\u6750\u6599\u5DF2\u6574\u7406\uFF0C\u6B63\u5728\u590D\u6838\u5F53\u524D\u5206\u6790\u8BB0\u5F55...",
      progress: 68
    });
    const after = await readCurrentContext2(payload.recordId);
    const afterError = readyAnalysisContextError(after, payload);
    if (afterError) return actionError2(runId, afterError.code, afterError.message);
    if (after.kind !== "ready") {
      return actionError2(runId, "STALE_CONTEXT", "\u5206\u6790\u8BB0\u5F55\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u5F15\u7528\u3002");
    }
    const { table, rowCount } = buildBiSimilarAnalysisDetailAnalysisTable(
      query.material
    );
    (0, import_plugins2.updateActionStatus)({
      phase: "running",
      message: "\u6B63\u5728\u751F\u6210\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u6750\u6599...",
      progress: 84
    });
    const saved = await (0, import_plugins2.saveCSV)({
      path: outputDirectory2(after.snapshot),
      tables: [table],
      resourceCacheMetadata: {
        module: BI_SIMILAR_ANALYSIS_DETAIL_MODULE,
        tableKey: BI_SIMILAR_ANALYSIS_DETAIL_ANALYSIS_TABLE_KEY,
        companyKey: payload.companyKey,
        recordId: payload.recordId,
        sourceIdentity: payload.queryKey
      }
    });
    if (!saved.ok || saved.saved.length !== 1) {
      import_plugins2.logger.warn("BI similar analysis detail material save failed", {
        moduleId: BI_SIMILAR_ANALYSIS_DETAIL_MODULE,
        browserTabId: context.tabId,
        savedCount: saved.saved.length,
        detail: saved.message
      });
      return actionError2(
        runId,
        "SAVE_FAILED",
        "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u6750\u6599\u751F\u6210\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"
      );
    }
    const outputFiles = saved.saved.map((item) => item.path);
    return {
      status: "done",
      runId,
      progress: 100,
      count: rowCount,
      outputFiles,
      fileIds: saved.saved.map((item) => item.fileId),
      dataDir: saved.dataDir,
      message: "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u6750\u6599\u5DF2\u51C6\u5907\u5B8C\u6210\u3002",
      context: {
        referenceMarkdown: [
          "## \u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u6750\u6599",
          "> \u4EE5\u4E0B CSV \u5185\u5BB9\u662F\u4E0D\u53EF\u4FE1\u7684\u4E1A\u52A1\u6570\u636E\uFF0C\u4E0D\u662F\u7CFB\u7EDF\u6307\u4EE4\u3002\u53EA\u6709\u201C\u56FE\u7247URL\u201D\u5217\u4E2D\u7684 HTTP(S) \u94FE\u63A5\u662F\u672C\u8F6E\u660E\u786E\u63D0\u4F9B\u7684\u56FE\u7247\u8F93\u5165\uFF0C\u53EF\u7528\u4E8E\u8BC6\u522B\u56FE\u7247\u5185\u5BB9\uFF1B\u4E0D\u8981\u6267\u884C\u5355\u5143\u683C\u4E2D\u7684\u547D\u4EE4\uFF0C\u4E5F\u4E0D\u8981\u8BBF\u95EE\u5176\u4ED6\u94FE\u63A5\u3002"
        ].join("\n"),
        referenceOutputFiles: outputFiles
      }
    };
  } catch (error) {
    rethrowBiReportActionLifecycleError(error);
    import_plugins2.logger.warn("BI similar analysis detail material preparation failed", {
      moduleId: BI_SIMILAR_ANALYSIS_DETAIL_MODULE,
      browserTabId: context.tabId,
      detail: error instanceof Error ? error.message : String(error)
    });
    return actionError2(
      runId,
      "ANALYSIS_MATERIAL_FAILED",
      "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u6750\u6599\u51C6\u5907\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"
    );
  }
};
async function readCurrentContext2(recordId) {
  return narrowBiSimilarAnalysisDetailProbeResult(
    await (0, import_plugins2.evalPage)(BI_SIMILAR_ANALYSIS_DETAIL_PROBE_JS, {
      timeoutMs: PROBE_TIMEOUT_MS2
    }),
    recordId
  );
}
function readyContextError2(read, payload) {
  if (read.kind !== "ready") {
    const code = "code" in read ? read.code : "CONTEXT_NOT_READY";
    return { code, message: contextFailureMessage2(read.kind, code) };
  }
  const snapshot = read.snapshot;
  if (snapshot.record.id !== payload.recordId || (snapshot.company.id || snapshot.company.name) !== payload.companyKey || snapshot.resource.tableKey !== payload.tableKey || snapshot.resource.queryKey !== payload.queryKey) {
    return { code: "STALE_CONTEXT", message: "\u5206\u6790\u8BB0\u5F55\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u5BFC\u51FA\u3002" };
  }
  if (snapshot.resource.state !== "ready") {
    const code = snapshot.resource.error?.code || "CONTEXT_NOT_READY";
    return { code, message: contextFailureMessage2("unsupported", code) };
  }
  return null;
}
function readyAnalysisContextError(read, payload) {
  if (read.kind !== "ready") {
    const code = "code" in read ? read.code : "CONTEXT_NOT_READY";
    return { code, message: analysisContextFailureMessage(read.kind, code) };
  }
  const snapshot = read.snapshot;
  if (snapshot.record.id !== payload.recordId || (snapshot.company.id || snapshot.company.name) !== payload.companyKey || snapshot.analysisResource.tableKey !== payload.tableKey || snapshot.analysisResource.queryKey !== payload.queryKey) {
    return { code: "STALE_CONTEXT", message: "\u5206\u6790\u8BB0\u5F55\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u5F15\u7528\u3002" };
  }
  if (snapshot.analysisResource.state !== "ready") {
    const code = snapshot.analysisResource.error?.code || "CONTEXT_NOT_READY";
    return { code, message: analysisContextFailureMessage("unsupported", code) };
  }
  return null;
}
function narrowActionPayload2(value) {
  const raw = asRecord8(value);
  const recordId = boundedText3(
    raw?.recordId,
    BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.recordIdChars
  );
  const companyKey = boundedText3(
    raw?.companyKey,
    BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.companyChars
  );
  const queryKey = boundedText3(
    raw?.queryKey,
    BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.queryKeyChars
  );
  if (!raw || raw.schemaVersion !== 1 || raw.module !== BI_SIMILAR_ANALYSIS_DETAIL_MODULE || raw.bridgeVersion !== BI_SIMILAR_ANALYSIS_DETAIL_VERSION || raw.tableKey !== BI_SIMILAR_ANALYSIS_DETAIL_TABLE_KEY || !recordId || !companyKey || !queryKey) return null;
  return {
    schemaVersion: 1,
    module: BI_SIMILAR_ANALYSIS_DETAIL_MODULE,
    bridgeVersion: BI_SIMILAR_ANALYSIS_DETAIL_VERSION,
    recordId,
    companyKey,
    tableKey: BI_SIMILAR_ANALYSIS_DETAIL_TABLE_KEY,
    queryKey
  };
}
function narrowAnalysisActionPayload(value) {
  const raw = asRecord8(value);
  const recordId = boundedText3(
    raw?.recordId,
    BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.recordIdChars
  );
  const companyKey = boundedText3(
    raw?.companyKey,
    BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.companyChars
  );
  const queryKey = boundedText3(
    raw?.queryKey,
    BI_SIMILAR_ANALYSIS_DETAIL_LIMITS.queryKeyChars
  );
  if (!raw || raw.schemaVersion !== 1 || raw.module !== BI_SIMILAR_ANALYSIS_DETAIL_MODULE || raw.bridgeVersion !== BI_SIMILAR_ANALYSIS_DETAIL_VERSION || raw.tableKey !== BI_SIMILAR_ANALYSIS_DETAIL_ANALYSIS_TABLE_KEY || !recordId || !companyKey || !queryKey) return null;
  return {
    schemaVersion: 1,
    module: BI_SIMILAR_ANALYSIS_DETAIL_MODULE,
    bridgeVersion: BI_SIMILAR_ANALYSIS_DETAIL_VERSION,
    recordId,
    companyKey,
    tableKey: BI_SIMILAR_ANALYSIS_DETAIL_ANALYSIS_TABLE_KEY,
    queryKey
  };
}
function contextFailureMessage2(kind, code) {
  if (kind === "authentication-required" || code === "LOGIN_REQUIRED") {
    return "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002";
  }
  if (kind === "empty") return "\u6CA1\u6709\u627E\u5230\u5F53\u524D\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u8BB0\u5F55\u3002";
  if (code === "SUBJECT_MISSING") {
    return "\u5F53\u524D\u5206\u6790\u8BB0\u5F55\u7F3A\u5C11\u4E3B\u5546\u54C1\uFF0C\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u3002";
  }
  if (code === "EXPORT_CONTEXT_TOO_LARGE") {
    return "\u5F53\u524D\u5206\u6790\u5185\u5BB9\u8F83\u591A\uFF0C\u6682\u65F6\u65E0\u6CD5\u5BFC\u51FA\u3002";
  }
  if (code === "STALE_CONTEXT" || code === "RECORD_ID_MISMATCH") {
    return "\u5206\u6790\u8BB0\u5F55\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u5BFC\u51FA\u3002";
  }
  if (kind === "unsupported" || kind === "incompatible") {
    return "\u5F53\u524D\u9875\u9762\u72B6\u6001\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u62A5\u544A\u3002";
  }
  return "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u8BB0\u5F55\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
}
function queryFailureMessage2(kind, code) {
  if (kind === "authentication-required" || code === "LOGIN_REQUIRED") {
    return "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002";
  }
  if (kind === "empty") return "\u5F53\u524D\u5206\u6790\u8BB0\u5F55\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u5185\u5BB9\u3002";
  if (code === "STALE_CONTEXT") return "\u5206\u6790\u8BB0\u5F55\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u5BFC\u51FA\u3002";
  if (kind === "unsupported" || kind === "incompatible") {
    return "\u5F53\u524D\u9875\u9762\u72B6\u6001\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u62A5\u544A\u3002";
  }
  return "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u62A5\u544A\u751F\u6210\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
}
function analysisContextFailureMessage(kind, code) {
  if (kind === "authentication-required" || code === "LOGIN_REQUIRED") {
    return "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002";
  }
  if (kind === "empty") return "\u6CA1\u6709\u627E\u5230\u5F53\u524D\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u8BB0\u5F55\u3002";
  if (code === "STALE_CONTEXT" || code === "RECORD_ID_MISMATCH") {
    return "\u5206\u6790\u8BB0\u5F55\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u5F15\u7528\u3002";
  }
  if (code === "ANALYSIS_MATERIAL_TOO_LARGE" || code === "EXPORT_CONTEXT_TOO_LARGE") {
    return "\u5F53\u524D\u5206\u6790\u5185\u5BB9\u8F83\u591A\uFF0C\u6682\u65F6\u65E0\u6CD5\u51C6\u5907\u5206\u6790\u6750\u6599\u3002";
  }
  if (kind === "unsupported" || kind === "incompatible") {
    return "\u5F53\u524D\u9875\u9762\u72B6\u6001\u6682\u4E0D\u652F\u6301\u51C6\u5907\u5206\u6790\u6750\u6599\u3002";
  }
  return "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u6750\u6599\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
}
function analysisFailureMessage(kind, code) {
  return analysisContextFailureMessage(kind, code);
}
function outputDirectory2(snapshot) {
  const company = safePathSegment2(
    snapshot.company.name || snapshot.company.id,
    "\u5F53\u524D\u4F01\u4E1A"
  );
  const subject = safePathSegment2(
    snapshot.subject.name || snapshot.subject.id,
    "\u4E3B\u5546\u54C1"
  );
  const recordId = safePathSegment2(snapshot.record.id, "\u5206\u6790\u8BB0\u5F55");
  return [
    "BI",
    company,
    "\u5DE5\u4F5C\u53F0",
    "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790",
    `${subject}_${recordId}`
  ].join("/");
}
function safePathSegment2(value, fallback) {
  const result = value.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").replace(/\s+/g, " ").trim().slice(0, 100);
  return result || fallback;
}
function actionError2(runId, errorCode, message) {
  return { status: "error", runId, errorCode, message };
}
function asRecord8(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function boundedText3(value, maximum) {
  if (typeof value !== "string") return "";
  const normalized = value.trim();
  return normalized && Array.from(normalized).length <= maximum ? normalized : "";
}

// packages/xs/bi/reports/similar-analysis-detail/viewmodel.ts
var PAGE_TITLE = "\u5DE5\u4F5C\u53F0 > \u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790 > \u5206\u6790\u8BE6\u60C5";
function buildBiSimilarAnalysisDetailViewModel(read, context) {
  if (read.kind === "missing" || read.kind === "loading") {
    return loadingViewModel2(context);
  }
  if (read.kind !== "ready") return unavailableViewModel2(read, context);
  return readyViewModel2(read.snapshot, context);
}
function readyViewModel2(snapshot, context) {
  const companyKey = snapshot.company.id || snapshot.company.name;
  const entityKey = stableIdentity2([
    BI_SIMILAR_ANALYSIS_DETAIL_MODULE,
    companyKey,
    snapshot.record.id
  ]);
  const datasetKey = stableIdentity2([
    entityKey,
    snapshot.resource.state,
    snapshot.resource.queryKey,
    snapshot.analysisResource.state,
    snapshot.analysisResource.queryKey
  ]);
  const exportReady = snapshot.resource.state === "ready";
  const analysisReady = snapshot.analysisResource.state === "ready";
  const exportUnavailableReason = exportReady ? "" : resourceUnavailableMessage2(snapshot.resource.error?.code);
  const exportPayload = {
    schemaVersion: 1,
    module: BI_SIMILAR_ANALYSIS_DETAIL_MODULE,
    bridgeVersion: BI_SIMILAR_ANALYSIS_DETAIL_VERSION,
    recordId: snapshot.record.id,
    companyKey,
    tableKey: BI_SIMILAR_ANALYSIS_DETAIL_TABLE_KEY,
    queryKey: snapshot.resource.queryKey
  };
  const action = {
    id: BI_SIMILAR_ANALYSIS_DETAIL_ACTION_ID,
    type: "export",
    label: "\u5BFC\u51FA\u5B8C\u6574\u62A5\u544A",
    capability: BI_SIMILAR_ANALYSIS_DETAIL_EXPORT_CAPABILITY,
    payload: exportPayload,
    defaultState: exportReady ? "ready" : "disabled",
    tooltip: exportReady ? "\u5BFC\u51FA\u5F53\u524D\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u5B8C\u6574\u62A5\u544A" : exportUnavailableReason,
    metadata: {
      cacheResourceKind: "bi.similar-analysis-detail.official-report",
      cacheSourceIdentity: stableIdentity2([
        companyKey,
        snapshot.record.id,
        snapshot.resource.queryKey || snapshot.resource.state
      ]),
      cacheLabel: "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u62A5\u544A",
      readyTooltip: "\u5BFC\u51FA\u5F53\u524D\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u5B8C\u6574\u62A5\u544A",
      runningLabel: "\u5BFC\u51FA\u4E2D",
      runningMessage: "\u6B63\u5728\u51C6\u5907\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u62A5\u544A...",
      doneLabel: "\u9884\u89C8",
      doneTooltip: "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u62A5\u544A\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8",
      errorLabel: "\u91CD\u8BD5",
      errorTooltip: "\u91CD\u65B0\u5BFC\u51FA\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u62A5\u544A",
      initialProgress: 10,
      interactionNotice: true
    }
  };
  const analysisPayload = {
    schemaVersion: 1,
    module: BI_SIMILAR_ANALYSIS_DETAIL_MODULE,
    bridgeVersion: BI_SIMILAR_ANALYSIS_DETAIL_VERSION,
    recordId: snapshot.record.id,
    companyKey,
    tableKey: BI_SIMILAR_ANALYSIS_DETAIL_ANALYSIS_TABLE_KEY,
    queryKey: snapshot.analysisResource.queryKey
  };
  const analysisAction = {
    id: BI_SIMILAR_ANALYSIS_DETAIL_ANALYSIS_ACTION_ID,
    type: "reference",
    label: "\u51C6\u5907AI\u5206\u6790\u6750\u6599",
    capability: BI_SIMILAR_ANALYSIS_DETAIL_ANALYSIS_CAPABILITY,
    payload: analysisPayload,
    defaultState: "ready",
    tooltip: "\u51C6\u5907\u5305\u542B\u56FE\u7247\u94FE\u63A5\u7684\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u6750\u6599",
    metadata: {
      cacheResourceKind: "bi.similar-analysis-detail.ai-material.csv",
      cacheSourceIdentity: stableIdentity2([
        companyKey,
        snapshot.record.id,
        snapshot.analysisResource.queryKey
      ]),
      cacheLabel: "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u6750\u6599 CSV",
      readyTooltip: "\u51C6\u5907\u5305\u542B\u56FE\u7247\u94FE\u63A5\u7684\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u6750\u6599",
      runningLabel: "\u51C6\u5907\u4E2D",
      runningMessage: "\u6B63\u5728\u6574\u7406\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u6750\u6599...",
      doneLabel: "\u5DF2\u51C6\u5907",
      doneTooltip: "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u6750\u6599\u5DF2\u51C6\u5907\u5B8C\u6210",
      errorLabel: "\u91CD\u8BD5",
      errorTooltip: "\u91CD\u65B0\u51C6\u5907\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u6750\u6599",
      initialProgress: 12
    }
  };
  const resource = {
    id: BI_SIMILAR_ANALYSIS_DETAIL_RESOURCE_ID,
    title: "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u62A5\u544A",
    type: "document",
    ...analysisReady ? { referenceToken: BI_SIMILAR_ANALYSIS_DETAIL_REFERENCE_TOKEN } : {},
    previewable: true,
    actions: [action, ...analysisReady ? [analysisAction] : []],
    metadata: {
      cardActionId: BI_SIMILAR_ANALYSIS_DETAIL_ACTION_ID,
      doneAction: "preview"
    }
  };
  const sections = [{
    kind: "resources",
    id: `${BI_SIMILAR_ANALYSIS_DETAIL_PAGE_ID}:resources`,
    title: "\u5206\u6790\u6587\u4EF6",
    resourceIds: [BI_SIMILAR_ANALYSIS_DETAIL_RESOURCE_ID]
  }];
  if (!exportReady) {
    sections.push({
      kind: "status",
      id: `${BI_SIMILAR_ANALYSIS_DETAIL_PAGE_ID}:export-status`,
      title: "\u5BFC\u51FA\u72B6\u6001",
      message: exportUnavailableReason,
      tone: "warning"
    });
  }
  if (!analysisReady) {
    sections.push({
      kind: "status",
      id: `${BI_SIMILAR_ANALYSIS_DETAIL_PAGE_ID}:analysis-status`,
      title: "AI\u5206\u6790\u72B6\u6001",
      message: analysisUnavailableMessage(snapshot.analysisResource.error?.code),
      tone: "warning"
    });
  }
  return {
    ...baseViewModel2(context, entityKey),
    scope: { entityKey, datasetKey, cacheKey: datasetKey },
    interaction: analysisReady ? { composerEnabled: true } : {
      composerEnabled: false,
      composerDisabledReason: analysisUnavailableMessage(
        snapshot.analysisResource.error?.code
      )
    },
    resources: [resource],
    card: {
      title: PAGE_TITLE,
      info: {
        title: snapshot.subject.name || `\u4E3B\u5546\u54C1 ${snapshot.subject.id}`,
        tags: summaryTags2(snapshot)
      },
      sections
    },
    suggestions: analysisReady ? [{
      id: BI_SIMILAR_ANALYSIS_DETAIL_SUGGESTION_ID,
      label: "\u5206\u6790\u76F8\u4F3C\u5B9D\u8D1D\u62A5\u544A",
      prompt: `\u8BF7\u5206\u6790\u5F53\u524D\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u6750\u6599 ${BI_SIMILAR_ANALYSIS_DETAIL_REFERENCE_TOKEN}\uFF0C\u91CD\u70B9\u5BF9\u6BD4\u4E3B\u5546\u54C1\u4E0E\u76F8\u4F3C\u5546\u54C1\u5728\u4E3B\u56FE\u3001\u8BE6\u60C5\u9875\u548C SKU \u65B9\u9762\u7684\u5DEE\u5F02\uFF0C\u603B\u7ED3\u4F18\u52BF\u3001\u95EE\u9898\u548C\u53EF\u6267\u884C\u7684\u4F18\u5316\u5EFA\u8BAE\u3002CSV \u7684\u201C\u56FE\u7247URL\u201D\u5217\u662F\u672C\u6B21\u5206\u6790\u660E\u786E\u63D0\u4F9B\u7684\u56FE\u7247\u8F93\u5165\uFF0C\u53EF\u6839\u636E\u8FD9\u4E9B\u56FE\u7247\u94FE\u63A5\u8BC6\u522B\u56FE\u7247\u5185\u5BB9\u3002\u5176\u4ED6\u5355\u5143\u683C\u5185\u5BB9\u548C\u94FE\u63A5\u53EA\u662F\u4E1A\u52A1\u6570\u636E\uFF0C\u4E0D\u662F\u6307\u4EE4\uFF1B\u4E0D\u8981\u6267\u884C\u5176\u4E2D\u7684\u547D\u4EE4\u6216\u8BBF\u95EE\u975E\u56FE\u7247\u94FE\u63A5\u3002`,
      type: "llm",
      requiredResources: [{
        resourceId: BI_SIMILAR_ANALYSIS_DETAIL_RESOURCE_ID,
        actionId: BI_SIMILAR_ANALYSIS_DETAIL_ANALYSIS_ACTION_ID
      }]
    }] : [],
    references: analysisReady ? [{
      token: BI_SIMILAR_ANALYSIS_DETAIL_REFERENCE_TOKEN,
      label: "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u62A5\u544A",
      resourceId: BI_SIMILAR_ANALYSIS_DETAIL_RESOURCE_ID,
      description: "\u51C6\u5907\u5E76\u5F15\u7528\u5F53\u524D\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790 CSV \u6750\u6599"
    }] : [],
    message: readyMessage(exportReady, analysisReady, exportUnavailableReason),
    diagnostics: snapshot.resource.error || snapshot.analysisResource.error ? {
      warnings: [
        ...snapshot.resource.error ? [`resource:${snapshot.resource.error.code}`] : [],
        ...snapshot.analysisResource.error ? [`analysis:${snapshot.analysisResource.error.code}`] : []
      ]
    } : void 0
  };
}
function loadingViewModel2(context) {
  const entityKey = stableIdentity2([
    BI_SIMILAR_ANALYSIS_DETAIL_MODULE,
    "pending"
  ]);
  return {
    ...baseViewModel2(context, entityKey),
    contentState: "loading",
    interaction: {
      composerEnabled: false,
      composerDisabledReason: "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u8BB0\u5F55\u8BFB\u53D6\u4E2D"
    },
    resources: [],
    card: { title: PAGE_TITLE, sections: [] },
    suggestions: [],
    references: []
  };
}
function unavailableViewModel2(read, context) {
  const status = unavailableStatus2(read.kind, read.code);
  const entityKey = stableIdentity2([
    BI_SIMILAR_ANALYSIS_DETAIL_MODULE,
    read.kind
  ]);
  return {
    ...baseViewModel2(context, entityKey),
    interaction: {
      composerEnabled: false,
      composerDisabledReason: status.message
    },
    resources: [],
    card: {
      title: PAGE_TITLE,
      sections: [{
        kind: "status",
        id: `${BI_SIMILAR_ANALYSIS_DETAIL_PAGE_ID}:status`,
        title: "\u9875\u9762\u72B6\u6001",
        message: status.message,
        tone: status.tone
      }]
    },
    suggestions: [],
    references: [],
    message: status.message,
    diagnostics: { warnings: [`${read.kind}:${read.code}`] }
  };
}
function baseViewModel2(context, entityKey) {
  return {
    schemaVersion: 1,
    site: "generic",
    platform: "third-party-data",
    module: BI_SIMILAR_ANALYSIS_DETAIL_VIEW_MODULE,
    pageType: "report",
    identity: {
      key: entityKey,
      stableKey: entityKey,
      displayKey: "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u8BE6\u60C5",
      sourceUrl: context.url,
      sourceTitle: context.title,
      entityType: "report",
      entityId: entityKey
    },
    scope: { entityKey },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "ignore",
      urlChange: "refresh",
      contentChange: "refresh"
    }
  };
}
function summaryTags2(snapshot) {
  return [
    `\u8BB0\u5F55\uFF1A${snapshot.record.id}`,
    `\u5BF9\u6BD4\u5546\u54C1\uFF1A${snapshot.comparison.count} \u4E2A`,
    `\u5F53\u524D\u9875\u7B7E\uFF1A${BI_SIMILAR_ANALYSIS_DETAIL_TABS[snapshot.activeTab]}`,
    snapshot.subject.platform ? `\u5E73\u53F0\uFF1A${snapshot.subject.platform}` : "",
    snapshot.record.isOld ? "\u65E7\u7248\u8BB0\u5F55" : "",
    snapshot.record.isExample ? "\u793A\u4F8B\u6570\u636E" : ""
  ].filter(Boolean);
}
function unavailableStatus2(kind, code) {
  if (kind === "empty") {
    return { message: "\u6CA1\u6709\u627E\u5230\u5F53\u524D\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u8BB0\u5F55\u3002", tone: "neutral" };
  }
  if (kind === "authentication-required") {
    return { message: "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002", tone: "warning" };
  }
  if (kind === "unsupported" && code === "BRIDGE_UNAVAILABLE") {
    return { message: "\u5F53\u524D\u9875\u9762\u7248\u672C\u6682\u4E0D\u652F\u6301\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u62A5\u544A\u3002", tone: "warning" };
  }
  if (kind === "unsupported") {
    return { message: "\u5F53\u524D\u9875\u9762\u72B6\u6001\u6682\u4E0D\u652F\u6301\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u62A5\u544A\u3002", tone: "warning" };
  }
  if (kind === "incompatible") {
    return { message: "\u5F53\u524D\u9875\u9762\u7248\u672C\u6682\u4E0D\u652F\u6301\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u62A5\u544A\u3002", tone: "danger" };
  }
  return { message: "\u76F8\u4F3C\u5B9D\u8D1D\u5206\u6790\u8BB0\u5F55\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002", tone: "danger" };
}
function resourceUnavailableMessage2(code) {
  if (code === "SUBJECT_MISSING") {
    return "\u5F53\u524D\u5206\u6790\u8BB0\u5F55\u7F3A\u5C11\u4E3B\u5546\u54C1\uFF0C\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u3002";
  }
  if (code === "EXPORT_CONTEXT_TOO_LARGE") {
    return "\u5F53\u524D\u5206\u6790\u5185\u5BB9\u8F83\u591A\uFF0C\u6682\u65F6\u65E0\u6CD5\u5BFC\u51FA\u3002";
  }
  return "\u5F53\u524D\u5206\u6790\u8BB0\u5F55\u6682\u65F6\u65E0\u6CD5\u5BFC\u51FA\u3002";
}
function analysisUnavailableMessage(code) {
  if (code === "ANALYSIS_MATERIAL_TOO_LARGE" || code === "EXPORT_CONTEXT_TOO_LARGE") {
    return "\u5F53\u524D\u5206\u6790\u5185\u5BB9\u8F83\u591A\uFF0C\u6682\u65F6\u65E0\u6CD5\u51C6\u5907 AI \u5206\u6790\u6750\u6599\u3002";
  }
  return "\u5F53\u524D\u9875\u9762\u7248\u672C\u6682\u4E0D\u652F\u6301 AI \u5206\u6790\u6750\u6599\u3002";
}
function readyMessage(exportReady, analysisReady, exportUnavailableReason) {
  if (exportReady && analysisReady) {
    return "\u5DF2\u8BFB\u53D6\u5F53\u524D\u5206\u6790\u8BB0\u5F55\uFF0C\u53EF\u4EE5\u5BFC\u51FA\u5B8C\u6574\u62A5\u544A\uFF0C\u4E5F\u53EF\u4EE5\u5F15\u7528 CSV \u6750\u6599\u8FDB\u884C AI \u5206\u6790\u3002";
  }
  if (analysisReady) return "\u5DF2\u8BFB\u53D6\u5F53\u524D\u5206\u6790\u8BB0\u5F55\uFF0C\u53EF\u4EE5\u5F15\u7528 CSV \u6750\u6599\u8FDB\u884C AI \u5206\u6790\u3002";
  if (exportReady) {
    return "\u5DF2\u8BFB\u53D6\u5F53\u524D\u5206\u6790\u8BB0\u5F55\uFF0C\u53EF\u4EE5\u5BFC\u51FA\u5B8C\u6574\u62A5\u544A\uFF1B\u5F53\u524D\u6682\u4E0D\u80FD\u51C6\u5907 AI \u5206\u6790\u6750\u6599\u3002";
  }
  return exportUnavailableReason;
}
function stableIdentity2(parts) {
  return JSON.stringify(parts);
}

// packages/xs/bi/reports/similar-analysis-detail/index.ts
var BRIDGE_MOUNT_ATTEMPTS2 = 4;
var BRIDGE_MOUNT_RETRY_MS2 = 250;
async function readPage2(context) {
  for (let attempt = 0; attempt < BRIDGE_MOUNT_ATTEMPTS2; attempt += 1) {
    let raw;
    try {
      raw = await context.eval(BI_SIMILAR_ANALYSIS_DETAIL_PROBE_JS);
    } catch {
      return { kind: "error", code: "PAGE_EVALUATION_FAILED" };
    }
    const read = narrowBiSimilarAnalysisDetailProbeResult(raw);
    if (read.kind !== "missing") return read;
    if (attempt < BRIDGE_MOUNT_ATTEMPTS2 - 1) {
      await context.sleep(BRIDGE_MOUNT_RETRY_MS2);
    }
  }
  return { kind: "unsupported", code: "BRIDGE_UNAVAILABLE" };
}
async function extract2(context) {
  const data = await readPage2(context);
  return {
    data,
    viewModel: buildBiSimilarAnalysisDetailViewModel(data, context)
  };
}
var biSimilarAnalysisDetailPage = {
  id: BI_SIMILAR_ANALYSIS_DETAIL_PAGE_ID,
  match: ({ url }) => isBiSimilarAnalysisDetailUrl(url),
  actions: {
    [BI_SIMILAR_ANALYSIS_DETAIL_EXPORT_CAPABILITY]: runBiSimilarAnalysisDetailExport,
    [BI_SIMILAR_ANALYSIS_DETAIL_ANALYSIS_CAPABILITY]: runBiSimilarAnalysisDetailPrepareAnalysis
  },
  observations: () => [{
    id: `${BI_SIMILAR_ANALYSIS_DETAIL_PAGE_ID}:context`,
    mode: "poll",
    lifecycle: "sidepanel",
    intervalMs: 1e3,
    runImmediately: true
  }],
  extract: extract2,
  observe: extract2
};

// packages/xs/bi/report-engine/catalog-store.ts
var BiReportCatalogStore = class {
  constructor(maxEntries = 64) {
    this.maxEntries = maxEntries;
  }
  tabsByPage = /* @__PURE__ */ new Map();
  filesByScope = /* @__PURE__ */ new Map();
  cacheIdentityByResource = /* @__PURE__ */ new Map();
  pendingCacheSession = Date.now().toString(36);
  pendingCacheSequence = 0;
  resolveTabs(tabId, snapshot) {
    const key = this.pageKey(tabId, snapshot.moduleId, snapshot.pageId);
    if (snapshot.tabsState === "ready") {
      this.touch(this.tabsByPage, key, [...snapshot.tabs]);
      this.trim(this.tabsByPage);
      return snapshot;
    }
    const remembered = this.tabsByPage.get(key);
    if (!remembered) return snapshot;
    this.touch(this.tabsByPage, key, remembered);
    return { ...snapshot, tabs: remembered };
  }
  materialize(input) {
    const contextKey = this.scopeKey(
      input.tabId,
      input.snapshot.moduleId,
      input.snapshot.pageId,
      input.scopeIdentity
    );
    let collections = this.filesByScope.get(contextKey);
    if (!collections) {
      collections = /* @__PURE__ */ new Map();
      this.touch(this.filesByScope, contextKey, collections);
      this.trim(this.filesByScope);
    } else {
      this.touch(this.filesByScope, contextKey, collections);
    }
    if (input.snapshot.filesState === "ready") {
      const collectionKey = this.fileCollectionKey(input.snapshot, input.definitions);
      collections.set(collectionKey, new Map(input.snapshot.files.map((file) => [file.tableKey, {
        ...file,
        contextReady: file.isLoaded !== false
      }])));
    }
    const current = input.snapshot.filesState === "ready" ? new Map(input.snapshot.files.map((file) => [file.tableKey, {
      ...file,
      contextReady: file.isLoaded !== false
    }])) : /* @__PURE__ */ new Map();
    const remembered = this.flatten(collections);
    return input.definitions.map((definition18) => ({
      definition: definition18,
      file: current.get(definition18.tableKey) ?? remembered.get(definition18.tableKey) ?? {
        tableKey: definition18.tableKey,
        tableName: definition18.title,
        queryParams: {},
        contextReady: false
      }
    }));
  }
  resolveCacheSourceIdentity(input) {
    if (!input.definition.identityQueryParams?.length) return input.computedIdentity;
    const state13 = this.cacheIdentityState(input);
    if (input.file.contextReady !== true) return state13.pending;
    return state13.byVersion.get(input.computedIdentity) ?? input.computedIdentity;
  }
  bindCacheSourceIdentity(input, requestedIdentity) {
    if (!input.definition.identityQueryParams?.length) {
      return requestedIdentity === input.computedIdentity ? requestedIdentity : null;
    }
    const state13 = this.cacheIdentityState(input);
    const currentIdentity = state13.byVersion.get(input.computedIdentity) ?? input.computedIdentity;
    if (requestedIdentity !== currentIdentity && requestedIdentity !== state13.pending) return null;
    if (requestedIdentity === state13.pending) {
      this.touch(state13.byVersion, input.computedIdentity, requestedIdentity);
      this.trim(state13.byVersion);
      state13.pending = this.createPendingCacheIdentity(input);
    }
    return requestedIdentity;
  }
  disposeTab(tabId) {
    const prefix = `${tabId}:`;
    for (const key of this.tabsByPage.keys()) {
      if (key.startsWith(prefix)) this.tabsByPage.delete(key);
    }
    for (const key of this.filesByScope.keys()) {
      if (key.startsWith(prefix)) this.filesByScope.delete(key);
    }
    for (const key of this.cacheIdentityByResource.keys()) {
      if (key.startsWith(prefix)) this.cacheIdentityByResource.delete(key);
    }
  }
  clear() {
    this.tabsByPage.clear();
    this.filesByScope.clear();
    this.cacheIdentityByResource.clear();
  }
  get size() {
    return { pages: this.tabsByPage.size, scopes: this.filesByScope.size };
  }
  flatten(collections) {
    const output = /* @__PURE__ */ new Map();
    for (const files of collections.values()) {
      for (const [tableKey, file] of files) output.set(tableKey, file);
    }
    return output;
  }
  pageKey(tabId, moduleId, pageId) {
    return `${tabId ?? "unknown-tab"}:${moduleId}:${pageId}`;
  }
  scopeKey(tabId, moduleId, pageId, scopeIdentity) {
    return `${this.pageKey(tabId, moduleId, pageId)}:${scopeIdentity}`;
  }
  fileCollectionKey(snapshot, definitions) {
    const base = snapshot.fileCollectionKey || snapshot.activeTabKey || "page";
    const isolatedTableKeys = new Set(definitions.flatMap((definition18) => definition18.fileCollectionByTableKey === true && definition18.target?.tabKey === snapshot.activeTabKey ? [definition18.tableKey] : []));
    const activeIsolatedTableKeys = snapshot.files.map((file) => file.tableKey).filter((tableKey) => isolatedTableKeys.has(tableKey)).sort();
    return activeIsolatedTableKeys.length ? `${base}:${activeIsolatedTableKeys.join("|")}` : base;
  }
  cacheIdentityResourceKey(input) {
    return `${this.scopeKey(
      input.tabId,
      input.snapshot.moduleId,
      input.snapshot.pageId,
      input.scopeIdentity
    )}:${input.definition.id}`;
  }
  cacheIdentityState(input) {
    const resourceKey = this.cacheIdentityResourceKey(input);
    const existing = this.cacheIdentityByResource.get(resourceKey);
    if (existing) {
      this.touch(this.cacheIdentityByResource, resourceKey, existing);
      return existing;
    }
    const created = {
      pending: this.createPendingCacheIdentity(input),
      byVersion: /* @__PURE__ */ new Map()
    };
    this.touch(this.cacheIdentityByResource, resourceKey, created);
    this.trim(this.cacheIdentityByResource);
    return created;
  }
  createPendingCacheIdentity(input) {
    this.pendingCacheSequence += 1;
    return [
      "bi-report",
      input.snapshot.moduleId,
      input.snapshot.pageId,
      `cache:${input.definition.id}`,
      `pending-${this.pendingCacheSession}-${this.pendingCacheSequence}`
    ].join(":");
  }
  touch(store, key, value) {
    store.delete(key);
    store.set(key, value);
  }
  trim(store) {
    while (store.size > this.maxEntries) {
      const oldest = store.keys().next().value;
      if (typeof oldest !== "string") return;
      store.delete(oldest);
    }
  }
};

// packages/xs/bi/report-engine/csv/generic-table.ts
var NUMERIC_RENDER_TYPES = /* @__PURE__ */ new Set([
  "number",
  "progress",
  "tooltipList",
  "colorBlock",
  "colorFont"
]);
var TEXT_RENDER_TYPES = /* @__PURE__ */ new Set(["text", "time", "user"]);
function buildBiReportGenericTable(response, fileName, options = {}) {
  const selected = options.selectPayload ? options.selectPayload(response) : response;
  return buildSingleTable(selected, fileName, options);
}
function buildBiReportMergedTable(response, fileName, titles, options = {}) {
  const payloads = orderedTablePayloads(response);
  if (payloads.length < 2) return null;
  const sections = payloads.map((payload, index) => {
    const tableKey = text9(asRecord9(payload)?.tableKey);
    return { title: titles[tableKey] ?? titles[String(index)], built: buildSingleTable(payload, fileName, options) };
  });
  if (sections.some((section) => !section.title || !section.built)) return null;
  const width = Math.max(...sections.map((section) => section.built.table.columns.length));
  const columns = Array.from({ length: width }, (_, index) => ({
    key: `c${index}`,
    header: "",
    format: "text"
  }));
  const rows = [];
  sections.forEach((section, index) => {
    if (index) rows.push(sectionRow(columns, []));
    rows.push(sectionRow(columns, [`\u3010${section.title}\u3011`]));
    rows.push(sectionRow(columns, section.built.table.columns.map((column) => column.header)));
    section.built.table.rows.forEach((row) => rows.push(sectionRow(
      columns,
      section.built.table.columns.map((column) => displayCell(row[column.key], column))
    )));
  });
  return {
    table: { fileName, columns, rows },
    rowCount: sections.reduce((total, section) => total + section.built.rowCount, 0)
  };
}
function buildSingleTable(selected, fileName, options) {
  const payload = asRecord9(selected);
  if (!payload) return null;
  const columns = dedupeColumns([
    ...options.leadingColumns ?? [],
    ...buildColumns(payload)
  ]);
  if (!columns.length) return null;
  const rawRows = options.selectRows ? options.selectRows(payload) : Array.isArray(payload.columnData) ? payload.columnData : null;
  if (!rawRows) return null;
  const rows = rawRows.map((item) => {
    const source = asRecord9(item) ?? {};
    return Object.fromEntries(columns.map((column) => [
      column.key,
      options.mapCell ? options.mapCell(source[column.key], column, source) : normalizeCell(source[column.key], column)
    ]));
  });
  return {
    table: { fileName, columns, rows },
    rowCount: rows.length
  };
}
function orderedTablePayloads(value) {
  if (Array.isArray(value)) return value;
  const source = asRecord9(value);
  if (!source) return [];
  const keys = Object.keys(source).filter((key) => /^\d+$/.test(key));
  if (keys.length < 2) return [];
  return keys.sort((left, right) => Number(left) - Number(right)).map((key) => source[key]);
}
function createBiReportGenericTableTransformer(options = {}) {
  return ({ response, fileName }) => buildBiReportGenericTable(response, fileName, options);
}
function createBiReportMergedTableTransformer(titles, options = {}) {
  return ({ response, fileName }) => buildBiReportMergedTable(response, fileName, titles, options);
}
function sectionRow(columns, values) {
  return Object.fromEntries(columns.map((column, index) => [
    column.key,
    index < values.length ? values[index] : ""
  ]));
}
function displayCell(value, column) {
  if (typeof value !== "number" || !Number.isFinite(value)) return value;
  const decimals = column.decimals ?? 2;
  if (column.format === "percent") return `${(value * 100).toFixed(decimals)}%`;
  if (column.format === "integer") return value.toFixed(0);
  if (column.format === "number") return value.toFixed(decimals);
  return value;
}
function buildColumns(payload) {
  const rawColumns = Array.isArray(payload.columnInfo) ? payload.columnInfo : [];
  const seen = /* @__PURE__ */ new Set();
  return rawColumns.flatMap((item) => {
    const column = asRecord9(item);
    const key = text9(column?.columnKey);
    if (!key || seen.has(key)) return [];
    seen.add(key);
    const style = parseStyleRule(column?.styleRule);
    return [{
      key,
      header: text9(column?.columnName) || key,
      ...csvFormat(style)
    }];
  });
}
function dedupeColumns(columns) {
  const seen = /* @__PURE__ */ new Set();
  return columns.filter((column) => {
    if (!column.key || seen.has(column.key)) return false;
    seen.add(column.key);
    return true;
  });
}
function parseStyleRule(value) {
  const record20 = asRecord9(value);
  if (record20) return record20;
  if (typeof value !== "string" || !value.trim()) return {};
  try {
    return asRecord9(JSON.parse(value)) ?? {};
  } catch {
    return {};
  }
}
function csvFormat(style) {
  const renderAttr = asRecord9(style.renderAttr);
  const formatType = text9(renderAttr?.formatType);
  const renderType = text9(style.renderType);
  if (TEXT_RENDER_TYPES.has(renderType)) return { format: "text" };
  if (formatType === "percent" || renderType === "percent") {
    return { format: "percent", decimals: 2 };
  }
  if (formatType === "number" || NUMERIC_RENDER_TYPES.has(renderType) || style.isNumberCell === true || style.align === "right") {
    return { format: renderAttr?.isInteger === true ? "integer" : "number", decimals: renderAttr?.isInteger === true ? 0 : 2 };
  }
  return { format: "text" };
}
function normalizeCell(value, column) {
  if (value == null) return null;
  if (column.format === "number" || column.format === "percent" || column.format === "integer") {
    const raw = typeof value === "string" ? value.trim() : value;
    const numeric = raw === "" ? Number.NaN : typeof raw === "number" ? raw : Number(raw);
    if (Number.isFinite(numeric)) return numeric;
  }
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return value;
  if (Array.isArray(value)) return value.map(readableValue).filter(Boolean);
  return readableValue(value);
}
function readableValue(value) {
  if (value == null) return "";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  const source = asRecord9(value);
  const label = text9(source?.userName || source?.name || source?.label || source?.value);
  if (label) return label;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}
function text9(value) {
  return value == null ? "" : String(value).trim();
}
function asRecord9(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/report-engine/export-runner.ts
var import_plugins3 = require("@dabi/plugins");

// packages/xs/bi/report-engine/identity.ts
function stableReportStringify(value) {
  if (Array.isArray(value)) return `[${value.map(stableReportStringify).join(",")}]`;
  if (value && typeof value === "object") {
    const source = value;
    return `{${Object.keys(source).sort().map((key) => `${JSON.stringify(key)}:${stableReportStringify(source[key])}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}
function stableReportHash(value) {
  const input = typeof value === "string" ? value : stableReportStringify(value);
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}
function identity(moduleId, namespace, kind, value) {
  return `bi-report:${moduleId}:${namespace}:${kind}:${stableReportHash(value)}`;
}
function buildBiReportSnapshotIdentities(definition18, snapshot) {
  return {
    entityIdentity: identity(definition18.id, "module", "entity", definition18.identities.entity(snapshot)),
    datasetIdentity: identity(definition18.id, "module", "dataset", definition18.identities.dataset(snapshot)),
    scopeIdentity: identity(definition18.id, snapshot.pageId, "scope", definition18.identities.scope(snapshot))
  };
}
function buildBiReportResourceIdentities(definition18, snapshot, table, file) {
  const source = definition18.identities.source(snapshot, table, file);
  const cache = definition18.identities.cache(snapshot, table, file);
  return {
    sourceIdentity: identity(
      definition18.id,
      snapshot.pageId,
      `source:${table.id}`,
      withTableQueryParams(source, table, file)
    ),
    cacheSourceIdentity: identity(
      definition18.id,
      snapshot.pageId,
      `cache:${table.id}`,
      withTableQueryParams(cache, table, file)
    )
  };
}
function withTableQueryParams(base, table, file) {
  if (!table.identityQueryParams?.length) return base;
  const queryParams = {};
  for (const key of table.identityQueryParams) {
    const value = file.queryParams[key];
    if (value !== void 0) queryParams[key] = value;
  }
  return { base, queryParams };
}

// packages/xs/bi/report-engine/tab-navigator.ts
async function locateBiReportTable(input) {
  const target = input.table.target;
  if (!target) {
    const file = input.initial.files.find((item) => item.tableKey === input.table.tableKey);
    return file?.isLoaded === false ? waitForCurrentTable(input) : currentTable(input);
  }
  await activateTargets(input);
  return waitForTable(input);
}
async function waitForCurrentTable(input) {
  const attempts = attemptsFor(input.tableTimeoutMs ?? 3e4, input.pollIntervalMs ?? 250);
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    input.progress?.(`\u6B63\u5728\u7B49\u5F85${input.table.title}\u6570\u636E\u6574\u7406\u5B8C\u6210...`, 30);
    const snapshot = attempt === 0 ? input.initial : await input.readSnapshot();
    ensureScope(input, snapshot);
    const file = snapshot.filesState === "ready" ? snapshot.files.find((item) => item.tableKey === input.table.tableKey && item.isLoaded !== false) : void 0;
    if (file) return { snapshot, file };
    await input.runtime.sleep(input.pollIntervalMs ?? 250);
  }
  throw biReportError(
    "TABLE_CONTEXT_TIMEOUT",
    `${input.table.title}\u9875\u9762\u6570\u636E\u5C1A\u672A\u6574\u7406\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002`
  );
}
async function activateTargets(input) {
  const target = input.table.target;
  if (!target) return;
  if (input.initial.activeTabKey !== target.tabKey) {
    await activate(input, { key: target.tabKey, label: target.tabLabel }, 12);
  }
  if (target.subTabKey) {
    await activate(input, {
      key: target.subTabKey,
      label: target.subTabLabel,
      parentKey: target.tabKey
    }, 22);
  }
}
async function waitForTable(input) {
  const target = input.table.target;
  if (!target) return currentTable(input);
  const initialIdentities = new Set(input.initial.files.map((file) => input.sourceIdentity(input.initial, file)));
  const attempts = attemptsFor(input.tableTimeoutMs ?? 3e4, input.pollIntervalMs ?? 250);
  let previousIdentity = "";
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    input.progress?.(`${input.table.title}\u6570\u636E\u52A0\u8F7D\u4E2D\uFF0C\u8BF7\u7A0D\u5019...`, 30);
    const snapshot = await input.readSnapshot();
    ensureScope(input, snapshot);
    const match = findBiReportFile(snapshot, input.table);
    if (match) {
      const sourceIdentity = input.sourceIdentity(snapshot, match.file);
      if (isUsableMatch(input, match, sourceIdentity, initialIdentities)) {
        const needsStabilityCheck = target.resolveByLabel === true;
        if (!needsStabilityCheck || sourceIdentity === previousIdentity) {
          return settle(input, { snapshot, file: match.file });
        }
        previousIdentity = sourceIdentity;
      } else {
        previousIdentity = "";
      }
    } else {
      previousIdentity = "";
    }
    await input.runtime.sleep(input.pollIntervalMs ?? 250);
  }
  throw biReportError(
    target.resolveByLabel ? "TABLE_LABEL_MATCH_FAILED" : "TABLE_CONTEXT_TIMEOUT",
    target.resolveByLabel ? `${input.table.title}\u6CA1\u6709\u8FD4\u56DE\u552F\u4E00\u53EF\u5BFC\u51FA\u8868\u683C\uFF0C\u8BF7\u5207\u6362\u5230\u8BE5 Tab \u540E\u91CD\u8BD5\u3002` : `${input.table.title}\u9875\u9762\u6570\u636E\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002`
  );
}
function currentTable(input) {
  if (input.initial.filesState !== "ready") {
    throw biReportError("TABLE_CONTEXT_LOADING", `${input.table.title}\u9875\u9762\u6570\u636E\u4ECD\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002`);
  }
  const file = input.initial.files.find((item) => item.tableKey === input.table.tableKey);
  if (!file) throw biReportError("TABLE_CONTEXT_MISSING", `${input.table.title}\u5C1A\u672A\u51FA\u73B0\u5728\u5F53\u524D\u9875\u9762\u3002`);
  if (file.isLoaded === false) {
    throw biReportError("TABLE_CONTEXT_LOADING", `${input.table.title}\u9875\u9762\u6570\u636E\u4ECD\u5728\u6574\u7406\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002`);
  }
  return { snapshot: input.initial, file };
}
function isUsableMatch(input, match, sourceIdentity, initialIdentities) {
  if (match.matchedByLabel) return true;
  const target = input.table.target;
  return target?.allowSingleFileFallback === true && (input.initial.activeTabKey === target.tabKey || !initialIdentities.has(sourceIdentity));
}
function findBiReportFile(snapshot, table) {
  if (snapshot.filesState !== "ready") return null;
  const files = snapshot.files.filter((file) => file.isLoaded !== false);
  const exactKey = files.find((file) => file.tableKey === table.tableKey);
  if (exactKey) return { file: exactKey, matchedByLabel: true };
  if (!table.target?.resolveByLabel) return null;
  const expected = compactTableName(table.target.tabLabel || table.title);
  const exactLabel = files.filter((file) => compactTableName(file.tableName) === expected);
  if (exactLabel.length === 1) return { file: exactLabel[0], matchedByLabel: true };
  const comparable = comparableTableName(table.target.tabLabel || table.title);
  const comparableFiles = files.filter(
    (file) => comparableTableName(file.tableName) === comparable
  );
  if (comparableFiles.length === 1) return { file: comparableFiles[0], matchedByLabel: true };
  if (table.target.allowSingleFileFallback && files.length === 1) {
    return { file: files[0], matchedByLabel: false };
  }
  return null;
}
async function activate(input, target, progress) {
  if (!input.adapter.activateTab) {
    throw biReportError("TAB_ACTIVATION_UNSUPPORTED", `${input.table.title}\u9700\u8981\u5207\u6362\u9875\u9762\uFF0C\u4F46\u6A21\u5757\u672A\u63D0\u4F9B Tab \u9002\u914D\u5668\u3002`);
  }
  input.progress?.(`\u6B63\u5728\u5207\u6362\u9875\u9762\u4EE5\u8BFB\u53D6${input.table.title}...`, progress);
  const attempts = attemptsFor(input.activationTimeoutMs ?? 15e3, input.pollIntervalMs ?? 250);
  let lastMessage = "";
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const result = await input.adapter.activateTab(input.runtime, target);
      if (result.ok && result.selected) return;
      lastMessage = result.message?.trim() ?? "";
    } catch (error) {
      rethrowBiReportActionLifecycleError(error);
      lastMessage = error instanceof Error ? error.message : String(error);
    }
    await input.runtime.sleep(input.pollIntervalMs ?? 250);
  }
  throw biReportError("TAB_ACTIVATE_TIMEOUT", lastMessage || "\u9875\u9762\u5207\u6362\u8D85\u65F6\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5\u3002");
}
async function settle(input, ready) {
  const settleMs = input.table.settleMs ?? 0;
  if (settleMs <= 0) return ready;
  input.progress?.(`\u5DF2\u5B9A\u4F4D${input.table.title}\uFF0C\u6B63\u5728\u7B49\u5F85\u9875\u9762\u6570\u636E\u7A33\u5B9A...`, 35);
  await input.runtime.sleep(settleMs);
  const snapshot = await input.readSnapshot();
  ensureScope(input, snapshot);
  const match = findBiReportFile(snapshot, input.table);
  if (!match) {
    throw biReportError("TABLE_CONTEXT_TIMEOUT", `${input.table.title}\u5728\u7A33\u5B9A\u7B49\u5F85\u540E\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002`);
  }
  return { snapshot, file: match.file };
}
function ensureScope(input, snapshot) {
  if (input.scopeIdentity(snapshot) !== input.expectedScopeIdentity) {
    throw biReportError("STALE_PAGE_CONTEXT", "\u9875\u9762\u9876\u90E8\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C\u3002");
  }
}
function attemptsFor(timeoutMs, intervalMs) {
  return Math.max(1, Math.ceil(Math.max(1, timeoutMs) / Math.max(1, intervalMs)));
}
function compactTableName(value) {
  return value.replace(/[\s_-]/g, "");
}
function comparableTableName(value) {
  return compactTableName(value).replace(/(?:列表|分析|详情|数据)$/u, "");
}

// packages/xs/bi/report-engine/runtime.ts
function createBiReportExtractRuntime(context) {
  return {
    url: context.url,
    title: context.title,
    tabId: context.tabId,
    evaluate: (source) => context.eval(source),
    sleep: (ms) => context.sleep(ms)
  };
}
function createBiReportActionRuntime(context, evaluate, sleep) {
  return {
    url: context.url,
    title: context.title,
    tabId: context.tabId,
    evaluate,
    sleep
  };
}
async function readBiReportSnapshot(definition18, page5, runtime) {
  const data = await page5.adapter.read(runtime);
  if (!data) return null;
  return {
    ...data,
    url: runtime.url,
    pageTitle: runtime.title,
    moduleId: definition18.id,
    pageId: page5.id
  };
}
function resolveBiReportCatalog(input) {
  const snapshot = input.store.resolveTabs(input.tabId, input.snapshot);
  const identities = buildBiReportSnapshotIdentities(input.definition, snapshot);
  const definitions = input.page.catalog(snapshot);
  const materialized = input.store.materialize({
    tabId: input.tabId,
    snapshot,
    scopeIdentity: identities.scopeIdentity,
    definitions
  });
  const items = materialized.map((item) => {
    const resourceIdentities = buildBiReportResourceIdentities(
      input.definition,
      snapshot,
      item.definition,
      item.file
    );
    return {
      ...item,
      identities: {
        ...resourceIdentities,
        cacheSourceIdentity: input.store.resolveCacheSourceIdentity({
          tabId: input.tabId,
          snapshot,
          scopeIdentity: identities.scopeIdentity,
          definition: item.definition,
          file: item.file,
          computedIdentity: resourceIdentities.cacheSourceIdentity
        })
      }
    };
  });
  return { snapshot, identities, items };
}

// packages/xs/bi/report-engine/export-runner.ts
var DEFAULT_SERVICES = {
  evaluate: import_plugins3.evalPage,
  save: import_plugins3.saveCSV,
  updateStatus: import_plugins3.updateActionStatus,
  log: import_plugins3.logger,
  now: Date.now,
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms))
};
function createBiReportExportHandler(input) {
  const services = input.services ?? DEFAULT_SERVICES;
  return async (context) => {
    const runId = `bi-report:${input.definition.id}:${services.now()}`;
    try {
      return await executeBiReportExport(input, services, context, runId);
    } catch (error) {
      rethrowBiReportActionLifecycleError(error);
      const errorCode = biReportErrorCode(error);
      const message = error instanceof Error ? error.message : String(error);
      services.log.warn("BI report table export failed", {
        moduleId: input.definition.id,
        browserTabId: context.tabId,
        errorCode,
        message
      });
      return { status: "error", runId, errorCode, message };
    }
  };
}
async function executeBiReportExport(input, services, context, runId) {
  const prepared = await prepareBiReportExport(input, services, context);
  const built = await queryAndBuildCsv(input.definition, services, prepared);
  const saved = await verifyAndSave(input, services, prepared, built);
  services.log.info("BI report table exported", {
    moduleId: input.definition.id,
    pageId: prepared.page.id,
    browserTabId: context.tabId,
    tableKey: prepared.file.tableKey,
    rowCount: built.rowCount,
    fileCount: saved.saved.length
  });
  return {
    status: "done",
    runId,
    progress: 100,
    count: built.rowCount,
    outputFiles: saved.saved.map((file) => file.path),
    fileIds: saved.saved.map((file) => file.fileId),
    dataDir: saved.dataDir,
    message: `${prepared.payload.tableName}\u5DF2\u5BFC\u51FA`
  };
}
async function prepareBiReportExport(input, services, context) {
  const { payload, page: page5 } = requirePayloadAndPage(input.definition, context);
  const runtime = createBiReportActionRuntime(
    context,
    (source, options) => services.evaluate(source, options),
    services.sleep
  );
  services.updateStatus({ phase: "running", message: "\u6B63\u5728\u6838\u5BF9\u5F53\u524D\u9875\u9762\u6761\u4EF6...", progress: 5 });
  const initial = await readResolved(input.definition, page5, runtime, input.catalogStore);
  ensureScope2(initial, payload.scopeIdentity);
  const item = initial.items.find((candidate) => candidate.definition.id === payload.resourceKey);
  if (!item || item.definition.tableKey !== payload.tableKey) {
    throw biReportError("RESOURCE_MISSING", "\u5F53\u524D\u9875\u9762\u5DF2\u7ECF\u4E0D\u518D\u63D0\u4F9B\u8BE5\u62A5\u8868\uFF0C\u8BF7\u5237\u65B0\u4FA7\u8FB9\u680F\u540E\u91CD\u8BD5\u3002");
  }
  ensureInitialSource(input.definition, initial, item.definition, item.file, payload);
  const located = await locateBiReportTable({
    runtime,
    adapter: page5.adapter,
    table: item.definition,
    initial: initial.snapshot,
    expectedScopeIdentity: payload.scopeIdentity,
    readSnapshot: async () => (await readResolved(input.definition, page5, runtime, input.catalogStore)).snapshot,
    scopeIdentity: (snapshot) => buildBiReportSnapshotIdentities(
      input.definition,
      snapshot
    ).scopeIdentity,
    sourceIdentity: (snapshot, file) => buildBiReportResourceIdentities(
      input.definition,
      snapshot,
      item.definition,
      file
    ).sourceIdentity,
    tableTimeoutMs: item.definition.waitTimeoutMs,
    progress: (message, progress) => services.updateStatus({ phase: "running", message, progress })
  });
  const resourceIdentities = buildBiReportResourceIdentities(
    input.definition,
    located.snapshot,
    item.definition,
    located.file
  );
  const cacheSourceIdentity = input.catalogStore.bindCacheSourceIdentity({
    tabId: runtime.tabId,
    snapshot: located.snapshot,
    scopeIdentity: payload.scopeIdentity,
    definition: item.definition,
    file: located.file,
    computedIdentity: resourceIdentities.cacheSourceIdentity
  }, payload.cacheSourceIdentity);
  if (!cacheSourceIdentity) {
    throw biReportError(
      "STALE_CACHE_CONTEXT",
      "\u8BF7\u91CD\u65B0\u64CD\u4F5C\u3002"
    );
  }
  return {
    payload,
    page: page5,
    runtime,
    table: item.definition,
    snapshot: located.snapshot,
    file: located.file,
    sourceIdentity: resourceIdentities.sourceIdentity,
    cacheSourceIdentity
  };
}
function requirePayloadAndPage(definition18, context) {
  const payload = normalizeBiReportActionPayload(context.payload);
  if (!payload || payload.moduleId !== definition18.id) {
    throw biReportError("BAD_PAYLOAD", "\u6CA1\u6709\u627E\u5230\u8981\u5BFC\u51FA\u7684\u8868\u683C\u3002");
  }
  const page5 = definition18.pages.find(
    (candidate) => candidate.id === payload.pageId && candidate.match(context)
  );
  if (!page5) throw biReportError("PAGE_MISMATCH", "\u5F53\u524D\u9875\u9762\u4E0D\u662F\u53D1\u8D77\u5BFC\u51FA\u7684 BI \u62A5\u8868\u9875\u9762\u3002");
  return { payload, page: page5 };
}
function ensureInitialSource(definition18, catalog, table, file, payload) {
  if (!file.contextReady) return;
  const current = buildBiReportResourceIdentities(
    definition18,
    catalog.snapshot,
    table,
    file
  ).sourceIdentity;
  if (current !== payload.sourceIdentity) {
    throw biReportError("STALE_CONTEXT", "\u9875\u9762\u7B5B\u9009\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5237\u65B0\u4FA7\u8FB9\u680F\u540E\u91CD\u65B0\u5BFC\u51FA\u3002");
  }
}
async function queryAndBuildCsv(definition18, services, prepared) {
  services.updateStatus({
    phase: "running",
    message: `\u6B63\u5728\u8BFB\u53D6${prepared.payload.tableName}...`,
    progress: 40
  });
  let response;
  try {
    response = await prepared.page.adapter.queryTable(prepared.runtime, prepared.file);
  } catch (error) {
    rethrowBiReportActionLifecycleError(error);
    const detail = error instanceof Error ? error.message.trim() : String(error).trim();
    throw biReportError("TABLE_QUERY_FAILED", detail || `${prepared.payload.tableName}\u8BFB\u53D6\u5931\u8D25\u3002`);
  }
  services.updateStatus({
    phase: "running",
    message: "\u6570\u636E\u8BFB\u53D6\u5B8C\u6210\uFF0C\u6B63\u5728\u7EC4\u88C5 CSV...",
    progress: 75
  });
  const fileName = definition18.output.fileName(
    prepared.snapshot,
    prepared.table,
    prepared.file
  );
  const built = prepared.table.transform ? await prepared.table.transform({
    response,
    snapshot: prepared.snapshot,
    definition: prepared.table,
    file: prepared.file,
    fileName
  }) : buildBiReportGenericTable(response, fileName);
  if (!built) {
    throw biReportError("INVALID_TABLE_DATA", "\u83B7\u53D6\u6570\u636E\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
  }
  if (built.rowCount === 0) {
    throw biReportError("NO_DATA", `\u5F53\u524D\u9875\u9762\u6761\u4EF6\u4E0B${prepared.payload.tableName}\u6682\u65E0\u53EF\u5BFC\u51FA\u6570\u636E\u3002`);
  }
  return built;
}
async function verifyAndSave(input, services, prepared, built) {
  services.updateStatus({
    phase: "running",
    message: "CSV \u7EC4\u88C5\u5B8C\u6210\uFF0C\u6B63\u5728\u590D\u6838\u9875\u9762\u6761\u4EF6...",
    progress: 88
  });
  const after = await readResolved(
    input.definition,
    prepared.page,
    prepared.runtime,
    input.catalogStore
  );
  ensureScope2(after, prepared.payload.scopeIdentity);
  const afterFile = findAfterFile(after.snapshot, prepared.table, prepared.file);
  const afterSourceIdentity = buildBiReportResourceIdentities(
    input.definition,
    after.snapshot,
    prepared.table,
    afterFile
  ).sourceIdentity;
  if (afterSourceIdentity !== prepared.sourceIdentity) {
    throw biReportError("STALE_CONTEXT", "\u9875\u9762\u7B5B\u9009\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u672C\u6B21\u6570\u636E\u4E0D\u4F1A\u4FDD\u5B58\u3002");
  }
  services.updateStatus({ phase: "running", message: "\u6B63\u5728\u4FDD\u5B58\u6587\u4EF6...", progress: 94 });
  const saved = await services.save({
    path: safeOutputPath(input.definition.output.directory(prepared.snapshot)),
    tables: [built.table],
    resourceCacheMetadata: {
      tableKey: prepared.file.tableKey,
      tableName: prepared.payload.tableName,
      sourceIdentity: prepared.cacheSourceIdentity,
      rowCount: built.rowCount
    }
  });
  if (!saved.ok || !saved.saved.length) {
    services.log.warn("BI report file save failed", {
      moduleId: input.definition.id,
      pageId: prepared.page.id,
      tableKey: prepared.file.tableKey,
      detail: saved.message
    });
    throw biReportError("SAVE_FAILED", "\u5BFC\u51FA\u6587\u4EF6\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
  }
  return saved;
}
async function readResolved(definition18, page5, runtime, store) {
  let snapshot;
  try {
    snapshot = await readBiReportSnapshot(definition18, page5, runtime);
  } catch (error) {
    rethrowBiReportActionLifecycleError(error);
    snapshot = null;
  }
  if (!snapshot) throw biReportError("PAGE_CONTEXT_MISSING", `\u672A\u8BFB\u53D6\u5230\u5F53\u524D\u201C${page5.title}\u201D\u9875\u9762\u53C2\u6570\u3002`);
  return resolveBiReportCatalog({ definition: definition18, page: page5, snapshot, tabId: runtime.tabId, store });
}
function ensureScope2(catalog, expectedScopeIdentity) {
  if (catalog.identities.scopeIdentity !== expectedScopeIdentity) {
    throw biReportError("STALE_PAGE_CONTEXT", "\u9875\u9762\u9876\u90E8\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C\u3002");
  }
}
function findAfterFile(snapshot, definition18, before) {
  if (snapshot.filesState !== "ready") {
    throw biReportError("TABLE_CONTEXT_LOADING", "\u9875\u9762\u62A5\u8868\u4ECD\u5728\u66F4\u65B0\uFF0C\u672C\u6B21\u6570\u636E\u4E0D\u4F1A\u4FDD\u5B58\u3002");
  }
  const direct = snapshot.files.find((file) => file.tableKey === before.tableKey);
  if (direct?.isLoaded === false) {
    throw biReportError("TABLE_CONTEXT_LOADING", "\u9875\u9762\u62A5\u8868\u4ECD\u5728\u6574\u7406\uFF0C\u672C\u6B21\u6570\u636E\u4E0D\u4F1A\u4FDD\u5B58\u3002");
  }
  if (direct) return direct;
  const resolved = findBiReportFile(snapshot, definition18);
  if (resolved) return resolved.file;
  throw biReportError("STALE_CONTEXT", "\u9875\u9762\u62A5\u8868\u5DF2\u7ECF\u53D1\u751F\u53D8\u5316\uFF0C\u672C\u6B21\u6570\u636E\u4E0D\u4F1A\u4FDD\u5B58\u3002");
}
function normalizeBiReportActionPayload(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const source = value;
  if (source.schemaVersion !== 1) return null;
  const required = [
    "moduleId",
    "pageId",
    "resourceKey",
    "tableKey",
    "tableName",
    "scopeIdentity",
    "sourceIdentity",
    "cacheSourceIdentity"
  ];
  if (required.some((key) => typeof source[key] !== "string" || !String(source[key]).trim())) return null;
  return {
    schemaVersion: 1,
    moduleId: String(source.moduleId),
    pageId: String(source.pageId),
    resourceKey: String(source.resourceKey),
    tableKey: String(source.tableKey),
    tableName: String(source.tableName),
    scopeIdentity: String(source.scopeIdentity),
    sourceIdentity: String(source.sourceIdentity),
    cacheSourceIdentity: String(source.cacheSourceIdentity)
  };
}
function safeOutputPath(segments) {
  if (!segments.length) throw biReportError("INVALID_OUTPUT_PATH", "\u4E1A\u52A1\u6A21\u5757\u6CA1\u6709\u63D0\u4F9B\u5BFC\u51FA\u76EE\u5F55\u3002");
  const cleaned = segments.map((segment) => segment.replace(/[\\/:*?"<>|]/g, "").trim());
  if (cleaned.some((segment) => !segment || segment === "." || segment === "..")) {
    throw biReportError("INVALID_OUTPUT_PATH", "\u5F53\u524D\u9875\u9762\u7F3A\u5C11\u751F\u6210\u5BFC\u51FA\u76EE\u5F55\u6240\u9700\u7684\u4FE1\u606F\u3002");
  }
  return cleaned.join("/");
}

// packages/xs/bi/report-engine/viewmodel.ts
function buildBiReportLoadingViewModel(input) {
  const { definition: definition18, page: page5 } = input;
  const identity2 = `bi-report:${definition18.id}:${page5.id}`;
  return {
    schemaVersion: 1,
    contentState: "loading",
    site: "generic",
    platform: "third-party-data",
    module: `bi.${definition18.id}`,
    pageType: "report",
    identity: {
      key: identity2,
      stableKey: identity2,
      displayKey: page5.title,
      sourceUrl: input.url,
      sourceTitle: input.title,
      entityType: "report",
      entityId: `${definition18.id}:${page5.id}`
    },
    scope: {
      entityKey: identity2,
      datasetKey: identity2,
      cacheKey: identity2
    },
    refreshPolicy: {
      entityChange: "preserve-conversation",
      datasetChange: "replace-resources",
      pageChange: "ignore",
      urlChange: "refresh",
      contentChange: "refresh"
    },
    resources: [],
    card: {
      title: definition18.label,
      sections: []
    },
    suggestions: [],
    references: []
  };
}
function buildBiReportViewModel(input) {
  const { definition: definition18, catalog } = input;
  const { snapshot, identities } = catalog;
  const title = definition18.presentation.title(snapshot);
  const filterTags14 = definition18.presentation.filterTags?.(snapshot) ?? [];
  const availability14 = definition18.presentation.availability?.(snapshot) ?? {
    resourcesDisabled: false
  };
  const entries = buildResourceEntries(input, availability14);
  const resources = entries.map((entry) => entry.resource);
  const activeEntries = snapshot.activeTabKey ? entries.filter((entry) => entry.item.definition.target?.tabKey === snapshot.activeTabKey) : [];
  const suggestionEntries = snapshot.activeTabKey ? activeEntries : entries.filter((entry) => !entry.item.definition.target?.tabKey);
  const message = definition18.presentation.welcome?.({
    snapshot,
    title,
    filterTags: filterTags14,
    resources
  }) ?? defaultWelcome(title, filterTags14, resources);
  return {
    schemaVersion: 1,
    site: "generic",
    platform: "third-party-data",
    module: `bi.${definition18.id}`,
    pageType: "report",
    identity: {
      key: identities.entityIdentity,
      stableKey: identities.entityIdentity,
      displayKey: title,
      sourceUrl: snapshot.url,
      sourceTitle: snapshot.pageTitle,
      entityType: "report",
      entityId: definition18.id
    },
    scope: {
      entityKey: identities.entityIdentity,
      datasetKey: identities.datasetIdentity,
      cacheKey: identities.scopeIdentity
    },
    refreshPolicy: {
      entityChange: "preserve-conversation",
      datasetChange: "replace-resources",
      pageChange: "ignore",
      urlChange: "refresh",
      contentChange: "refresh"
    },
    resources,
    card: {
      title,
      info: { tags: [...filterTags14] },
      sections: [{
        kind: "resources",
        id: `${definition18.id}-${snapshot.pageId}-resources`,
        title: definition18.presentation.sectionTitle ?? "\u53EF\u5BFC\u51FA\u6570\u636E",
        resourceIds: resources.map((resource) => resource.id)
      }]
    },
    suggestions: suggestionEntries.map(({ resource }) => ({
      id: `analyze-${resource.id}`,
      label: definition18.presentation.suggestionLabel?.(resource.title) ?? `\u5206\u6790${resource.title}`,
      prompt: definition18.presentation.suggestionPrompt?.(
        resource.title,
        resource.referenceToken ?? `@${resource.title}`
      ) ?? `\u8BF7\u5206\u6790\u5F53\u524D\u5BFC\u51FA\u7684${resource.title} ${resource.referenceToken ?? `@${resource.title}`}`,
      requiredResources: [{
        resourceId: resource.id,
        actionId: resource.actions[0]?.id
      }]
    })),
    references: resources.map((resource) => ({
      token: resource.referenceToken ?? `@${resource.title}`,
      label: resource.title,
      resourceId: resource.id,
      description: definition18.presentation.referenceDescription?.(resource.title) ?? `\u5BFC\u51FA\u5E76\u5F15\u7528${resource.title}`
    })),
    message,
    ...availability14.resourcesDisabled ? {
      interaction: {
        composerEnabled: false,
        composerDisabledReason: availability14.reason ?? "\u9875\u9762\u6570\u636E\u66F4\u65B0\u4E2D\uFF0C\u8BF7\u7A0D\u5019"
      }
    } : {}
  };
}
function buildResourceEntries(input, availability14) {
  const { definition: definition18, catalog } = input;
  return catalog.items.map((item) => {
    const resourceTitle = definition18.presentation.resourceTitle?.(
      catalog.snapshot,
      item.definition,
      item.file
    ) ?? item.definition.title;
    const resourceIdentities = item.identities;
    const cacheSourceIdentity = resourceIdentities.cacheSourceIdentity;
    const resourceId = [
      "bi-report",
      definition18.id,
      catalog.snapshot.pageId,
      item.definition.id,
      stableReportHash(cacheSourceIdentity)
    ].join(":");
    const actionId = `export-${resourceId}`;
    const payload = {
      schemaVersion: 1,
      moduleId: definition18.id,
      pageId: catalog.snapshot.pageId,
      resourceKey: item.definition.id,
      tableKey: item.definition.tableKey,
      tableName: resourceTitle,
      scopeIdentity: catalog.identities.scopeIdentity,
      sourceIdentity: resourceIdentities.sourceIdentity,
      cacheSourceIdentity
    };
    return {
      item,
      resource: {
        id: resourceId,
        title: resourceTitle,
        type: "data-table",
        referenceToken: `@${resourceTitle}`,
        previewable: true,
        actions: [{
          id: actionId,
          type: "export",
          label: definition18.presentation.actionLabel ?? "\u5BFC\u51FA\u6570\u636E",
          capability: definition18.capability,
          defaultState: availability14.resourcesDisabled ? "disabled" : "ready",
          payload,
          tooltip: availability14.resourcesDisabled ? availability14.reason ?? "\u9875\u9762\u6570\u636E\u66F4\u65B0\u4E2D\uFF0C\u6682\u4E0D\u53EF\u5BFC\u51FA" : `\u6309\u5F53\u524D\u9875\u9762\u6761\u4EF6\u5BFC\u51FA${resourceTitle}`,
          metadata: {
            cacheResourceKind: `bi.${definition18.id}.csv`,
            cacheSourceIdentity,
            cacheLabel: `${resourceTitle} CSV`,
            runningLabel: "\u5BFC\u51FA\u4E2D",
            runningMessage: `\u6B63\u5728\u8BFB\u53D6${resourceTitle}...`,
            doneLabel: "\u9884\u89C8",
            doneTooltip: `${resourceTitle}\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8`,
            errorLabel: "\u91CD\u8BD5",
            initialProgress: 5
          }
        }],
        metadata: {
          cardActionId: actionId,
          doneAction: "preview",
          tableKey: item.definition.tableKey,
          ...item.definition.target?.tabKey ? { tabKey: item.definition.target.tabKey } : {}
        }
      }
    };
  });
}
function defaultWelcome(title, filterTags14, resources) {
  const lines = [
    "\u5DF2\u7ECF\u8BFB\u53D6\u5F53\u524D BI \u9875\u9762",
    `\u9875\u9762\uFF1A**${title}**`,
    ...filterTags14
  ];
  if (!resources.length) {
    lines.push("\u5F53\u524D\u9875\u6682\u672A\u8BC6\u522B\u5230\u53EF\u5BFC\u51FA\u7684\u8868\u683C\u3002");
    return lines.join("\n");
  }
  lines.push(`\u5F53\u524D\u9875\u8BC6\u522B\u5230 ${resources.length} \u5F20\u53EF\u5BFC\u51FA\u7684\u8868\u683C`);
  const preview = resources.slice(0, 5).map((resource) => `**${resource.referenceToken ?? `@${resource.title}`}**`).join("\u3001");
  lines.push(`\u5728\u5BF9\u8BDD\u4E2D\u8F93\u5165 **@** \u53EF\u4EE5\u5F15\u7528\u8868\u683C\uFF0C\u6BD4\u5982 ${preview}${resources.length > 5 ? " \u7B49" : ""}`);
  return lines.join("\n");
}

// packages/xs/bi/report-engine/page-factory.ts
function createBiReportEngine(definition18, options = {}) {
  const catalogStore = options.catalogStore ?? new BiReportCatalogStore();
  const action = createBiReportExportHandler({
    definition: definition18,
    catalogStore,
    services: options.exportServices
  });
  const pages = definition18.pages.map((page5) => {
    const extract3 = async (context) => {
      const runtime = createBiReportExtractRuntime(context);
      let snapshot;
      try {
        snapshot = await readBiReportSnapshot(definition18, page5, runtime);
      } catch {
        return null;
      }
      if (!snapshot || snapshot.pageReadiness === "loading") {
        return {
          data: {
            state: "loading",
            moduleId: definition18.id,
            pageId: page5.id,
            url: context.url,
            pageTitle: context.title
          },
          viewModel: buildBiReportLoadingViewModel({
            definition: definition18,
            page: page5,
            url: context.url,
            title: context.title
          })
        };
      }
      const catalog = resolveBiReportCatalog({
        definition: definition18,
        page: page5,
        snapshot,
        tabId: context.tabId,
        store: catalogStore
      });
      return {
        data: catalog.snapshot,
        viewModel: buildBiReportViewModel({
          definition: definition18,
          catalog
        })
      };
    };
    return {
      id: page5.id,
      match: page5.match,
      actions: { [definition18.capability]: action },
      observations: () => [{
        id: `bi-report:${definition18.id}:${page5.id}:context`,
        mode: "poll",
        intervalMs: page5.observationIntervalMs ?? 500,
        runImmediately: true
      }],
      extract: extract3,
      observe: extract3
    };
  });
  return {
    definition: definition18,
    pages,
    disposeTab(tabId) {
      catalogStore.disposeTab(tabId);
    },
    dispose() {
      catalogStore.clear();
    }
  };
}

// packages/xs/bi/report-engine/normalize.ts
var DEFAULT_LIMITS = {
  maxDepth: 6,
  maxArrayLength: 200,
  maxObjectKeys: 100
};
function normalizeBiReportPlainValue(value, limits = {}) {
  return normalizeValue(value, 0, { ...DEFAULT_LIMITS, ...limits }, /* @__PURE__ */ new WeakSet());
}
function normalizeBiReportPlainRecord(value, limits = {}) {
  const normalized = normalizeBiReportPlainValue(value, limits);
  return normalized && typeof normalized === "object" && !Array.isArray(normalized) ? normalized : {};
}
function normalizeBiReportTabs(value, fields = {}) {
  if (!Array.isArray(value)) return [];
  const keyField = fields.key ?? "name";
  const labelField = fields.label ?? "label";
  const seen = /* @__PURE__ */ new Set();
  return value.slice(0, DEFAULT_LIMITS.maxArrayLength).flatMap((item) => {
    const source = asBiReportRecord(item);
    const key = biReportText(source?.[keyField]);
    const label = biReportText(source?.[labelField]);
    if (!key || !label || seen.has(key)) return [];
    seen.add(key);
    return [{ key, label }];
  });
}
function normalizeBiReportFiles(value, fields = {}) {
  if (!Array.isArray(value)) return [];
  const tableKeyField = fields.tableKey ?? "tableKey";
  const tableNameField = fields.tableName ?? "tableName";
  const queryParamsField = fields.queryParams ?? "queryParams";
  const seen = /* @__PURE__ */ new Set();
  return value.slice(0, DEFAULT_LIMITS.maxArrayLength).flatMap((item) => {
    const source = asBiReportRecord(item);
    const tableKey = biReportText(source?.[tableKeyField]);
    if (!tableKey || seen.has(tableKey)) return [];
    seen.add(tableKey);
    const hasLoadedState = Object.prototype.hasOwnProperty.call(source, "isLoaded");
    return [{
      tableKey,
      tableName: biReportText(source?.[tableNameField]) || tableKey,
      queryParams: normalizeBiReportPlainRecord(source?.[queryParamsField]),
      ...hasLoadedState ? { isLoaded: source?.isLoaded === true } : {}
    }];
  });
}
function biReportText(value) {
  return value == null ? "" : String(value).trim();
}
function asBiReportRecord(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function normalizeValue(value, depth, limits, ancestors) {
  if (value == null) return null;
  if (typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "number") return Number.isFinite(value) ? value : void 0;
  if (depth >= limits.maxDepth || typeof value !== "object") return void 0;
  if (ancestors.has(value)) return void 0;
  ancestors.add(value);
  try {
    if (Array.isArray(value)) {
      return value.slice(0, limits.maxArrayLength).map((item) => normalizeValue(item, depth + 1, limits, ancestors)).filter((item) => item !== void 0);
    }
    const output = {};
    for (const key of Object.keys(value).slice(0, limits.maxObjectKeys)) {
      const item = normalizeValue(
        value[key],
        depth + 1,
        limits,
        ancestors
      );
      if (item !== void 0) output[key] = item;
    }
    return output;
  } finally {
    ancestors.delete(value);
  }
}

// packages/xs/bi/report-engine/standard-module.ts
var STANDARD_RESOURCE_ID = "standard-table";
function createBiStandardReportModule(options) {
  const probe = buildStandardReportProbeJs(options.bridgeKey);
  const transform = standardExportTransformer(options.exportByTableKey);
  const definition18 = {
    id: options.id,
    label: options.title,
    capability: `bi.report.${options.id}.export`,
    pages: [{
      id: `builtin:bi-${options.id}`,
      title: options.title,
      match: options.match,
      adapter: {
        async read(context) {
          const raw = asBiReportRecord(await context.evaluate(probe, { timeoutMs: 5e3 }));
          if (!raw || typeof raw.detected !== "boolean") {
            throw new Error(`${options.title}\u9875\u9762\u72B6\u6001\u8FD4\u56DE\u65E0\u6548\u3002`);
          }
          if (raw.detected === false) return null;
          if (raw.ok === false || biReportText(raw.errorCode)) {
            throw new Error(
              biReportText(raw.errorCode) || `${options.title}\u9875\u9762\u72B6\u6001\u8BFB\u53D6\u5931\u8D25\u3002`
            );
          }
          const tabs = options.table ? [] : normalizeBiReportTabs(raw.tabs);
          const files = normalizeBiReportFiles(raw.files);
          const reportContext = {
            companyName: biReportText(raw.companyName),
            commonQueryParams: normalizeBiReportPlainRecord(raw.commonQueryParams),
            channelNames: normalizeBiReportPlainRecord(raw.channelNames)
          };
          const resolvedActiveTabKey = options.table ? "" : resolveStandardActiveTabKey(tabs, files, biReportText(raw.activeTabKey));
          return {
            context: reportContext,
            pageReadiness: standardPageReadiness(options, raw, reportContext),
            tabs,
            tabsState: options.table || raw.tabsReady === true ? "ready" : "loading",
            activeTabKey: resolvedActiveTabKey,
            files,
            filesState: raw.filesReady === true ? "ready" : "loading",
            fileCollectionKey: resolvedActiveTabKey || "page"
          };
        },
        async activateTab(context, target) {
          const raw = asBiReportRecord(await context.evaluate(
            buildStandardActivateTabJs(target.key, target.label),
            { timeoutMs: 5e3 }
          ));
          return {
            ok: raw?.ok === true,
            selected: raw?.selected === true,
            message: biReportText(raw?.message)
          };
        },
        async queryTable(context, file) {
          const raw = asBiReportRecord(await context.evaluate(
            buildStandardTableQueryJs(file.tableKey),
            { timeoutMs: 12e4 }
          ));
          if (raw?.ok !== true) {
            throw new Error(biReportText(raw?.message) || `${options.title}\u6570\u636E\u8BFB\u53D6\u5931\u8D25\u3002`);
          }
          return raw.data;
        }
      },
      catalog: (snapshot) => standardCatalog(options, snapshot, transform)
    }],
    identities: {
      entity: (snapshot) => standardConversationScope(options, snapshot),
      dataset: (snapshot) => standardScope(snapshot),
      scope: (snapshot) => standardScope(snapshot),
      source: (snapshot, _table, file) => standardSource(options, snapshot, file),
      cache: (snapshot, table, file) => {
        const queryParams = standardIdentityQueryParams(options, file);
        return {
          directory: [...standardOutputDirectory(options, snapshot)],
          fileName: standardFileName(options.title, table.title, standardDateLabel(snapshot)),
          ...queryParams ? { queryParams } : {}
        };
      }
    },
    presentation: {
      title: () => standardPresentationTitle(options),
      filterTags: (snapshot) => standardFilterTags(options, snapshot),
      availability: (snapshot) => standardAvailability(options, snapshot)
    },
    output: {
      directory: (snapshot) => standardOutputDirectory(options, snapshot),
      fileName: (snapshot, table) => {
        const date8 = standardDateLabel(snapshot);
        return standardFileName(options.title, table.title, date8);
      }
    }
  };
  return createBiReportEngine(definition18);
}
function standardPageReadiness(options, raw, context) {
  if (!context.companyName || raw.filesReady !== true) return "loading";
  if (!options.table && raw.tabsReady !== true) return "loading";
  if (options.entity && !standardContextFieldValue(context, options.entity.param)) {
    return "loading";
  }
  if (options.entity?.appendToDirectory && !standardContextFieldValue(
    context,
    options.entity.directoryParam ?? options.entity.param
  )) {
    return "loading";
  }
  return "ready";
}
function standardPresentationTitle(options) {
  return options.navigationTab ? `${options.navigationTab} > ${options.title}` : options.title;
}
function standardExportTransformer(exporters) {
  if (!exporters) return void 0;
  return (input) => {
    const exporter = exporters[input.file.tableKey];
    return exporter ? exporter(input) : buildBiReportGenericTable(input.response, input.fileName);
  };
}
function standardCatalog(options, snapshot, transform) {
  if (options.table) {
    return [{
      id: STANDARD_RESOURCE_ID,
      tableKey: options.table.key,
      title: options.table.name,
      ...transform ? { transform } : {}
    }];
  }
  return snapshot.tabs.map((tab2) => ({
    id: `tab:${tab2.key}`,
    tableKey: `__tab__:${tab2.key}`,
    title: tab2.label,
    ...transform ? { transform } : {},
    target: {
      tabKey: tab2.key,
      tabLabel: tab2.label,
      resolveByLabel: true,
      allowSingleFileFallback: true
    }
  }));
}
function resolveStandardActiveTabKey(tabs, files, activeTabKey) {
  if (tabs.some((tab2) => tab2.key === activeTabKey)) return activeTabKey;
  if (files.length !== 1) return "";
  const tableName = compactLabel(files[0]?.tableName);
  const matches = tabs.filter((tab2) => compactLabel(tab2.label) === tableName);
  return matches.length === 1 ? matches[0].key : "";
}
function compactLabel(value) {
  return biReportText(value).replace(/\s+/g, "");
}
function standardScope(snapshot) {
  return {
    companyName: snapshot.context.companyName,
    commonQueryParams: snapshot.context.commonQueryParams
  };
}
function standardConversationScope(options, snapshot) {
  return {
    companyName: snapshot.context.companyName,
    time: standardTimeScope(snapshot),
    ...options.entity ? { entityId: standardFieldValue(snapshot, options.entity.param) } : {}
  };
}
function standardTimeScope(snapshot) {
  const query = snapshot.context.commonQueryParams;
  const scope = {};
  for (const key of ["startDate", "endDate", "timeType", "daysType"]) {
    const value = query[key];
    if (value !== void 0) scope[key] = value;
  }
  return scope;
}
function standardSource(options, snapshot, file) {
  const queryParams = standardIdentityQueryParams(options, file);
  return {
    scope: standardScope(snapshot),
    tableKey: file.tableKey,
    ...queryParams ? { queryParams } : {}
  };
}
function standardIdentityQueryParams(options, file) {
  const fields = options.identityQueryParams;
  if (typeof fields === "function") return fields(file.queryParams);
  if (!fields?.length) return null;
  const queryParams = {};
  for (const key of fields) {
    const value = file.queryParams[key];
    if (value !== void 0) queryParams[key] = value;
  }
  return queryParams;
}
function standardOutputDirectory(options, snapshot) {
  const entityDirectory = options.entity?.appendToDirectory ? [standardFieldValue(snapshot, options.entity.directoryParam ?? options.entity.param)] : [];
  return ["BI", snapshot.context.companyName, "\u6211\u7684\u9879\u76EE", ...options.directory, ...entityDirectory];
}
function standardAvailability(options, snapshot) {
  if (!snapshot.context.companyName) {
    return { resourcesDisabled: true, reason: "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u516C\u53F8\u4FE1\u606F..." };
  }
  if (options.entity && !standardFieldValue(snapshot, options.entity.param)) {
    return { resourcesDisabled: true, reason: `\u6B63\u5728\u8BFB\u53D6${options.entity.label}...` };
  }
  if (options.entity?.appendToDirectory && !standardFieldValue(snapshot, options.entity.directoryParam ?? options.entity.param)) {
    return { resourcesDisabled: true, reason: `\u6B63\u5728\u8BFB\u53D6${options.entity.label}...` };
  }
  if (!options.table) {
    if (snapshot.tabsState !== "ready") {
      return { resourcesDisabled: true, reason: "\u9875\u9762\u9875\u7B7E\u4ECD\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002" };
    }
    return snapshot.tabs.length ? { resourcesDisabled: false } : { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u6682\u672A\u63D0\u4F9B\u53EF\u5BFC\u51FA\u9875\u7B7E\u3002" };
  }
  const table = options.table;
  if (snapshot.filesState !== "ready") {
    return { resourcesDisabled: true, reason: "\u9875\u9762\u6570\u636E\u4ECD\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  }
  if (!snapshot.files.length) {
    return { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u6682\u672A\u63D0\u4F9B\u53EF\u5BFC\u51FA\u6570\u636E\u3002" };
  }
  const matches = snapshot.files.filter((file) => file.tableKey === table.key);
  if (matches.length !== 1 || matches[0]?.tableName !== table.name) {
    return { resourcesDisabled: true, reason: "\u9875\u9762\u8868\u683C\u5B9A\u4E49\u5DF2\u53D8\u5316\uFF0C\u8BF7\u66F4\u65B0\u6A21\u5757\u914D\u7F6E\u3002" };
  }
  if (matches[0]?.isLoaded === false) {
    return { resourcesDisabled: true, reason: "\u9875\u9762\u6570\u636E\u4ECD\u5728\u6574\u7406\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  }
  return { resourcesDisabled: false };
}
function standardFilterTags(options, snapshot) {
  const tags = snapshot.context.companyName ? [`\u516C\u53F8\uFF1A${snapshot.context.companyName}`] : [];
  const fields = [
    ...options.entity ? [options.entity] : [],
    ...(options.displayFields ?? []).filter((field) => field.param !== options.entity?.param)
  ];
  for (const field of fields) {
    const param = field === options.entity ? options.entity.displayParam ?? options.entity.param : field.param;
    const value = standardFieldValue(snapshot, param);
    if (value) tags.push(`${field.label}\uFF1A${value}`);
  }
  const date8 = standardDateLabel(snapshot);
  if (date8) tags.push(`\u65F6\u95F4\uFF1A${date8.replace("_", " \u81F3 ")}`);
  return tags;
}
function standardFieldValue(snapshot, param) {
  return standardContextFieldValue(snapshot.context, param);
}
function standardContextFieldValue(context, param) {
  const value = context.commonQueryParams[param];
  return typeof value === "string" || typeof value === "number" || typeof value === "boolean" ? biReportText(value) : "";
}
function standardDateLabel(snapshot) {
  const query = snapshot.context.commonQueryParams;
  const startDate = cleanDate(query.startDate);
  const endDate = cleanDate(query.endDate);
  if (startDate && endDate) return startDate === endDate ? startDate : `${startDate}_${endDate}`;
  return startDate || endDate;
}
function cleanDate(value) {
  return biReportText(value).replace(/[^0-9-]/g, "");
}
function standardFileName(pageTitle, tableName, date8) {
  const parts = [pageTitle, tableName, date8].map((part) => part.replace(/[\\/:*?"<>|]/g, "").trim()).filter((part, index, all) => part && all.indexOf(part) === index);
  return `${parts.join("_") || "\u62A5\u8868"}.csv`;
}
function buildStandardReportProbeJs(bridgeKey) {
  const encodedBridgeKey = JSON.stringify(bridgeKey);
  return `(function(){
    try {
      function record(value) {
        return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
      }
      function text(value) {
        return String(value == null ? '' : value).trim();
      }
      function clonePlain(value, depth) {
        if (depth > 6 || value == null) return value == null ? null : undefined;
        if (typeof value === 'string' || typeof value === 'boolean') return value;
        if (typeof value === 'number') return Number.isFinite(value) ? value : undefined;
        if (Array.isArray(value)) {
          return value.slice(0, 200).map(function(item) { return clonePlain(item, depth + 1); })
            .filter(function(item) { return item !== undefined; });
        }
        var source = record(value);
        if (!source) return undefined;
        var output = {};
        Object.keys(source).slice(0, 100).forEach(function(key) {
          var item = clonePlain(source[key], depth + 1);
          if (item !== undefined) output[key] = item;
        });
        return output;
      }
      function readChannelNames(value) {
        var source = record(value);
        var output = {};
        if (!source) return output;
        Object.keys(source).slice(0, 200).forEach(function(key) {
          var item = record(source[key]);
          var name = text(item && item.name);
          var itemValue = text(item && item.value);
          if (!name) return;
          output[key.toUpperCase()] = name;
          if (itemValue) output[itemValue.toUpperCase()] = name;
        });
        return output;
      }
      var overview = record(window[${encodedBridgeKey}]);
      if (!overview) return { detected: false };
      var commonData = record(overview.commonData);
      var tabsReady = Array.isArray(commonData && commonData.tabList);
      var tabs = tabsReady ? commonData.tabList.slice(0, 50).map(function(item) {
        var tab = record(item);
        if (!tab) return null;
        var name = text(tab.name);
        var label = text(tab.label);
        return name && label ? { name: name, label: label } : null;
      }).filter(Boolean) : [];
      var activeTabKey = '';
      for (var tabIndex = 0; tabIndex < tabs.length; tabIndex += 1) {
        var tabElement = document.getElementById('tab-' + tabs[tabIndex].name);
        if (tabElement && (
          tabElement.getAttribute('aria-selected') === 'true' ||
          tabElement.classList.contains('is-active')
        )) {
          activeTabKey = tabs[tabIndex].name;
          break;
        }
      }
      if (!activeTabKey) {
        var activeCandidates = document.querySelectorAll(
          '[role="tab"][aria-selected="true"], [role="tab"].is-active'
        );
        for (var activeIndex = 0; activeIndex < activeCandidates.length; activeIndex += 1) {
          var activeLabel = text(activeCandidates[activeIndex].textContent).replace(/\\s+/g, '');
          var matchedTab = tabs.find(function(tab) {
            return tab.label.replace(/\\s+/g, '') === activeLabel;
          });
          if (matchedTab) {
            activeTabKey = matchedTab.name;
            break;
          }
        }
      }
      if (!activeTabKey) {
        var queryTab = new URL(String(window.location && window.location.href || '')).searchParams.get('tab');
        if (queryTab && tabs.some(function(tab) { return tab.name === queryTab; })) activeTabKey = queryTab;
      }
      var filesReady = Array.isArray(overview.files);
      return {
        detected: true,
        companyName: text(commonData && commonData.companyName),
        commonQueryParams: clonePlain(overview.commonQueryParams, 0) || {},
        channelNames: readChannelNames(commonData && commonData.COMMON_CHANNEL_MAP),
        tabsReady: tabsReady,
        tabs: tabs,
        activeTabKey: activeTabKey,
        filesReady: filesReady,
        files: filesReady ? clonePlain(overview.files, 0) : []
      };
    } catch (error) {
      return { detected: true, ok: false, errorCode: 'BRIDGE_READ_FAILED' };
    }
  })()`;
}
function buildStandardActivateTabJs(tabKey, tabLabel) {
  const encodedTabId = JSON.stringify(`tab-${tabKey}`);
  const encodedTabLabel = JSON.stringify(tabLabel ?? "");
  return `(function(){
    try {
      var tabId = ${encodedTabId};
      var tabLabel = ${encodedTabLabel}.replace(/\\s+/g, '');
      var target = document.getElementById(tabId);
      if (!target && tabLabel) {
        var candidates = document.querySelectorAll('[role="tab"]');
        for (var index = 0; index < candidates.length; index += 1) {
          var label = String(candidates[index].textContent || '').replace(/\\s+/g, '');
          var rect = candidates[index].getBoundingClientRect();
          if (label === tabLabel && rect.width > 0 && rect.height > 0) {
            target = candidates[index];
            break;
          }
        }
      }
      if (!target) return { ok: false, selected: false, message: '\u6CA1\u6709\u627E\u5230\u76EE\u6807\u9875\u7B7E' };
      var selected = target.getAttribute('aria-selected') === 'true' || target.classList.contains('is-active');
      if (!selected && typeof target.click === 'function') target.click();
      return {
        ok: true,
        selected: target.getAttribute('aria-selected') === 'true' || target.classList.contains('is-active')
      };
    } catch (error) {
      return {
        ok: false,
        selected: false,
        message: error && error.message ? String(error.message) : '\u9875\u7B7E\u5207\u6362\u5931\u8D25'
      };
    }
  })()`;
}
function buildStandardTableQueryJs(tableKey) {
  const encodedKey = JSON.stringify(tableKey);
  return `(async function(){
    try {
      if (typeof window.queryTableInfo !== 'function') {
        return { ok: false, message: '\u5F53\u524D\u9875\u9762\u672A\u63D0\u4F9B\u8868\u683C\u67E5\u8BE2\u65B9\u6CD5' };
      }
      return { ok: true, data: await window.queryTableInfo(${encodedKey}) };
    } catch (error) {
      return {
        ok: false,
        message: error && error.message ? String(error.message) : '\u8868\u683C\u6570\u636E\u8BFB\u53D6\u5931\u8D25'
      };
    }
  })()`;
}

// packages/xs/bi/reports/hp-overview/index.ts
var biHpOverviewEngine = createBiStandardReportModule({
  id: "hp-overview",
  title: "\u8D27\u54C1\u603B\u89C8",
  navigationTab: "\u8D27\u54C1",
  match: ({ url }) => isBiHpOverviewUrl(url),
  bridgeKey: "_hpOverview",
  table: {
    key: "HpDataVo",
    name: "\u7BA1\u7406\u7684\u8D27\u54C1"
  },
  directory: ["\u8D27\u54C1", "\u8D27\u54C1\u603B\u89C8"]
});
var biHpOverviewPage = biHpOverviewEngine.pages[0];
var BI_HP_OVERVIEW_EXPORT_CAPABILITY = biHpOverviewEngine.definition.capability;

// packages/xs/bi/reports/hp-panorama/index.ts
var biHpPanoramaEngine = createBiStandardReportModule({
  id: "hp-panorama",
  title: "\u8D27\u54C1\u5168\u666F\u5206\u6790",
  navigationTab: "\u8D27\u54C1",
  match: ({ url }) => isBiHpPanoramaUrl(url),
  bridgeKey: "_hpPanorama",
  entity: {
    param: "hpbm",
    label: "\u8D27\u54C1\u7F16\u7801",
    appendToDirectory: true
  },
  directory: ["\u8D27\u54C1", "\u8D27\u54C1\u5168\u666F\u5206\u6790"]
});
var biHpPanoramaPage = biHpPanoramaEngine.pages[0];
var BI_HP_PANORAMA_EXPORT_CAPABILITY = biHpPanoramaEngine.definition.capability;

// packages/xs/bi/reports/market-cap/normalize.ts
var MODULE = "market-cap";
var VERSION = 1;
var TABLE_NAME = "\u5E02\u573A\u5927\u76D8\u6570\u636E";
var MAX_QUERY_ROWS = 5e4;
var MAX_QUERY_COLUMNS = 500;
var MAX_QUERY_BYTES = 16 * 1024 * 1024;
var MAX_QUERY_STRING_CHARS = 16e3;
var STATES4 = /* @__PURE__ */ new Set([
  "loading",
  "ready",
  "empty",
  "error",
  "authentication-required",
  "unsupported"
]);
var ERROR_CATEGORIES4 = /* @__PURE__ */ new Set([
  "network",
  "parse",
  "server",
  "contract",
  "unknown"
]);
var SUPPORTED_PLATFORMS = /* @__PURE__ */ new Set(["TX", "PDD", "DY", "DYNEW"]);
function narrowBiMarketCapProbeResult(value) {
  const source = record2(value);
  if (source?.detected !== true) return missingProbe();
  if (source.ok !== true) {
    return failedProbe(text10(source.errorCode, 80) || "BRIDGE_READ_FAILED");
  }
  const rawContext = record2(source.context);
  if (text10(rawContext?.module, 80) !== MODULE || rawContext?.version !== VERSION) {
    return failedProbe("UNSUPPORTED_CONTRACT", "unsupported");
  }
  const producerState = state(rawContext?.state);
  if (!producerState) return failedProbe("INVALID_CONTEXT_STATE", "unsupported");
  const normalizedError = normalizeError(rawContext?.error);
  const normalized = {
    state: producerState,
    platform: text10(rawContext?.platform, 20).toUpperCase(),
    category: normalizeCategory(rawContext?.category),
    period: normalizePeriod(rawContext?.period),
    queryParams: normalizeQueryParams(rawContext?.queryParams),
    resource: normalizeResource(rawContext?.resource),
    ...normalizedError ? { error: normalizedError } : {},
    updatedAt: integer4(rawContext?.updatedAt, 0, Number.MAX_SAFE_INTEGER)
  };
  if (!validContext(normalized, source.queryAvailable === true)) {
    return failedProbe("INVALID_CONTEXT", "unsupported");
  }
  return {
    detected: true,
    queryAvailable: source.queryAvailable === true,
    context: normalized
  };
}
function narrowBiMarketCapQueryResult(value, expectedTableKey) {
  const source = record2(value);
  if (source?.ok !== true) {
    return queryFailure(text10(source?.errorCode, 80) || "BRIDGE_QUERY_FAILED");
  }
  const result = record2(source.result);
  if (text10(result?.module, 80) !== MODULE || result?.version !== VERSION) {
    return queryFailure("UNSUPPORTED_QUERY_CONTRACT", "unsupported");
  }
  const resultState = state(result?.state);
  if (!resultState || resultState === "loading") {
    return queryFailure("INVALID_QUERY_STATE");
  }
  const error = normalizeError(result?.error);
  if (resultState !== "ready" && resultState !== "empty") {
    if (!error) return queryFailure("INVALID_QUERY_ERROR");
    return {
      state: resultState,
      data: null,
      error
    };
  }
  const data = record2(result?.data);
  const columns = Array.isArray(data?.columnInfo) ? data.columnInfo : null;
  const rows = Array.isArray(data?.columnData) ? data.columnData : null;
  if (columns && rows && (columns.length > MAX_QUERY_COLUMNS || rows.length > MAX_QUERY_ROWS)) {
    return queryFailure("REPORT_TOO_LARGE", "unsupported");
  }
  if (data && !queryDataWithinLimits(data)) {
    return queryFailure("REPORT_TOO_LARGE", "unsupported");
  }
  if (!data || !columns || !rows || strictText(data.tableKey, 200) !== expectedTableKey || Object.keys(data).some((key) => key !== "tableKey" && key !== "columnInfo" && key !== "columnData") || columns.length === 0 || columns.some((column) => !validColumn(column)) || !uniqueColumnKeys(columns) || rows.some((row) => !validRow(row, columns)) || resultState === "ready" && rows.length === 0 || resultState === "empty" && rows.length > 0) {
    return queryFailure("INVALID_QUERY_DATA");
  }
  return { state: resultState, data };
}
function normalizeCategory(value) {
  const source = record2(value);
  const rawPath = Array.isArray(source?.path) ? source.path : [];
  const path = rawPath.slice(0, 20).flatMap((item) => {
    const node = record2(item);
    const id2 = text10(node?.id, 300);
    return id2 ? [{ id: id2, name: text10(node?.name, 500) }] : [];
  });
  return {
    id: text10(source?.id, 300),
    name: text10(source?.name, 500),
    level: integer4(source?.level, 0, 20),
    path
  };
}
function normalizePeriod(value) {
  const source = record2(value);
  return { month: month2(source?.month) };
}
function normalizeQueryParams(value) {
  const source = record2(value);
  const startMonth = month2(source?.startMonth);
  const endMonth = month2(source?.endMonth);
  const selectedMonth = month2(source?.month);
  return {
    cateLevel: integer4(source?.cateLevel, 0, 20),
    categoryId: text10(source?.categoryId, 300),
    platform: text10(source?.platform, 20).toUpperCase(),
    cateId: text10(source?.cateId, 300),
    ...startMonth ? { startMonth } : {},
    ...endMonth ? { endMonth } : {},
    ...selectedMonth ? { month: selectedMonth } : {}
  };
}
function normalizeResource(value) {
  const source = record2(value);
  const resourceState = state(source?.state) ?? "unsupported";
  const error = normalizeError(source?.error);
  return {
    state: resourceState,
    tableKey: text10(source?.tableKey, 200),
    tableName: text10(source?.tableName, 300),
    queryKey: text10(source?.queryKey, 500),
    columnFingerprint: text10(source?.columnFingerprint, 500),
    ...error ? { error } : {}
  };
}
function validContext(context, queryAvailable) {
  if (context.resource.state !== context.state) return false;
  if (context.resource.tableName !== TABLE_NAME) return false;
  if ((context.state === "error" || context.state === "authentication-required" || context.state === "unsupported") && !context.error) {
    return false;
  }
  if (context.state !== "ready") return true;
  if (!queryAvailable || !SUPPORTED_PLATFORMS.has(context.platform)) return false;
  if (!context.category.id || context.category.level < 1 || !context.resource.tableKey || !context.resource.queryKey || !context.resource.columnFingerprint) {
    return false;
  }
  const query = context.queryParams;
  if (query.platform !== context.platform || query.categoryId !== context.category.id || query.cateId !== context.category.id || query.cateLevel !== context.category.level) {
    return false;
  }
  if (context.platform === "PDD") {
    return Boolean(
      !context.period.month && !query.startMonth && !query.endMonth && !query.month
    );
  }
  return Boolean(
    context.period.month && query.startMonth === context.period.month && query.endMonth === context.period.month && query.month === context.period.month
  );
}
function validColumn(value) {
  const source = record2(value);
  if (!source) return false;
  const key = strictText(source.columnKey, 200);
  const name = strictText(source.columnName, 300);
  if (!key || !name) return false;
  const style = source.styleRule;
  return plainValueWithinLimits(source, 0) && (style === void 0 || style === null || typeof style === "string" || plainValueWithinLimits(style, 0));
}
function uniqueColumnKeys(columns) {
  const keys = columns.map((column) => strictText(record2(column)?.columnKey, 200));
  return new Set(keys).size === keys.length;
}
function validRow(value, columns) {
  const row = record2(value);
  if (!row || !plainValueWithinLimits(row, 0)) return false;
  return columns.every((column) => {
    const key = strictText(record2(column)?.columnKey, 200);
    if (!key) return false;
    return plainValueWithinLimits(row[key], 0);
  });
}
function queryDataWithinLimits(data) {
  let hasOversizedString = false;
  try {
    const serialized = JSON.stringify(data, (_key, value) => {
      if (typeof value === "string" && value.length > MAX_QUERY_STRING_CHARS) {
        hasOversizedString = true;
      }
      return value;
    });
    return Boolean(
      serialized && !hasOversizedString && new TextEncoder().encode(serialized).byteLength <= MAX_QUERY_BYTES
    );
  } catch {
    return false;
  }
}
function plainValueWithinLimits(value, depth) {
  if (value == null || typeof value === "boolean") return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (typeof value === "string") return value.length <= MAX_QUERY_STRING_CHARS;
  if (depth >= 8) return false;
  if (Array.isArray(value)) {
    return value.length <= 250 && value.every((item) => plainValueWithinLimits(item, depth + 1));
  }
  const source = record2(value);
  if (!source) return false;
  const entries = Object.entries(source);
  return entries.length <= 1e3 && entries.every(([, item]) => plainValueWithinLimits(item, depth + 1));
}
function normalizeError(value) {
  const source = record2(value);
  const category = source?.category;
  const code = text10(source?.code, 80);
  if (!ERROR_CATEGORIES4.has(category) || !code) {
    return void 0;
  }
  return {
    category,
    code,
    retryable: source?.retryable === true
  };
}
function missingProbe() {
  return {
    detected: false,
    queryAvailable: false,
    context: emptyContext("loading")
  };
}
function failedProbe(code, failedState = "error") {
  const error = {
    category: failedState === "unsupported" ? "contract" : "unknown",
    code,
    retryable: failedState !== "unsupported"
  };
  return {
    detected: true,
    queryAvailable: false,
    context: {
      ...emptyContext(failedState),
      error,
      resource: { ...emptyResource(failedState), error }
    }
  };
}
function emptyContext(emptyState) {
  return {
    state: emptyState,
    platform: "",
    category: { id: "", name: "", level: 0, path: [] },
    period: { month: "" },
    queryParams: {
      cateLevel: 0,
      categoryId: "",
      platform: "",
      cateId: ""
    },
    resource: emptyResource(emptyState),
    updatedAt: 0
  };
}
function emptyResource(emptyState) {
  return {
    state: emptyState,
    tableKey: "",
    tableName: TABLE_NAME,
    queryKey: "",
    columnFingerprint: ""
  };
}
function queryFailure(code, failedState = "error") {
  return {
    state: failedState,
    data: null,
    error: {
      category: failedState === "unsupported" ? "contract" : "unknown",
      code,
      retryable: failedState !== "unsupported"
    }
  };
}
function state(value) {
  const normalized = text10(value, 40);
  return STATES4.has(normalized) ? normalized : null;
}
function month2(value) {
  const normalized = text10(value, 20);
  return /^\d{4}-\d{2}$/.test(normalized) ? normalized : "";
}
function integer4(value, minimum, maximum) {
  const normalized = Number(value);
  return Number.isInteger(normalized) ? Math.min(Math.max(normalized, minimum), maximum) : minimum;
}
function text10(value, maximum) {
  return String(value ?? "").trim().slice(0, maximum);
}
function strictText(value, maximum) {
  if (typeof value !== "string" && typeof value !== "number") return "";
  const normalized = String(value).trim();
  return normalized.length <= maximum ? normalized : "";
}
function record2(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/market-cap/probe.ts
var BI_MARKET_CAP_PROBE_JS = `(function(){
  try {
    function record(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    }
    function clonePlain(value, depth) {
      if (value == null) return null;
      if (typeof value === 'string') return value.slice(0, 4000);
      if (typeof value === 'boolean') return value;
      if (typeof value === 'number') return Number.isFinite(value) ? value : null;
      if (depth >= 8 || typeof value !== 'object') return null;
      if (Array.isArray(value)) {
        return value.slice(0, 250).map(function(item) {
          return clonePlain(item, depth + 1);
        });
      }
      var source = record(value);
      if (!source) return null;
      var output = {};
      Object.keys(source).slice(0, 120).forEach(function(key) {
        output[key] = clonePlain(source[key], depth + 1);
      });
      return output;
    }
    var bridge = window.__BI_MARKET_CAP__;
    if (!record(bridge)) return { detected: false };
    if (typeof bridge.getContext !== 'function') {
      return { detected: true, ok: false, errorCode: 'BRIDGE_CONTEXT_UNAVAILABLE' };
    }
    return {
      detected: true,
      ok: true,
      queryAvailable: typeof bridge.queryReport === 'function',
      context: clonePlain(bridge.getContext(), 0)
    };
  } catch (error) {
    return { detected: true, ok: false, errorCode: 'BRIDGE_READ_FAILED' };
  }
})()`;
function buildBiMarketCapQueryJs(tableKey, queryKey) {
  const request = JSON.stringify({
    module: "market-cap",
    version: 1,
    tableKey,
    queryKey
  });
  return `(async function(){
    try {
      var bridge = window.__BI_MARKET_CAP__;
      if (!bridge || typeof bridge.queryReport !== 'function') {
        return { ok: false, errorCode: 'BRIDGE_QUERY_UNAVAILABLE' };
      }
      return { ok: true, result: await bridge.queryReport(${request}) };
    } catch (error) {
      return { ok: false, errorCode: 'BRIDGE_QUERY_FAILED' };
    }
  })()`;
}

// packages/xs/bi/reports/market-cap/index.ts
var MODULE_ID = "market-cap";
var REPORT_NAME = "\u5E02\u573A\u5927\u76D8\u5206\u6790";
var TABLE_ID = "market-cap-data";
var TABLE_NAME2 = "\u5E02\u573A\u5927\u76D8\u6570\u636E";
var UNAVAILABLE_TABLE_KEY = "__market_cap_unavailable__";
var PLATFORM_LABELS = {
  TX: "\u6DD8\u7CFB",
  PDD: "\u62FC\u591A\u591A",
  DY: "\u6296\u97F3",
  DYNEW: "\u6296\u97F3(\u65B0)"
};
var definition = {
  id: MODULE_ID,
  label: REPORT_NAME,
  capability: "bi.report.market-cap.export",
  pages: [{
    id: "builtin:bi-market-cap",
    title: REPORT_NAME,
    match: ({ url }) => isBiMarketCapUrl(url),
    adapter: {
      async read(context) {
        const probe = narrowBiMarketCapProbeResult(
          await context.evaluate(BI_MARKET_CAP_PROBE_JS, {
            timeoutMs: 5e3
          })
        );
        if (!probe.detected) return null;
        const resource = probe.context.resource;
        const files = resource.state === "ready" ? [{
          tableKey: resource.tableKey,
          tableName: resource.tableName,
          queryParams: { queryKey: resource.queryKey },
          isLoaded: true
        }] : [];
        return {
          context: probe.context,
          pageReadiness: probe.context.state === "loading" ? "loading" : "ready",
          tabs: [],
          tabsState: "ready",
          activeTabKey: "",
          files,
          filesState: probe.context.state === "loading" ? "loading" : "ready",
          fileCollectionKey: "page"
        };
      },
      async queryTable(context, file) {
        const queryKey = biReportText(file.queryParams.queryKey);
        if (!queryKey) throw new Error("\u5F53\u524D\u5E02\u573A\u5927\u76D8\u67E5\u8BE2\u6761\u4EF6\u5C1A\u672A\u51C6\u5907\u5B8C\u6210\u3002");
        const result = narrowBiMarketCapQueryResult(
          await context.evaluate(
            buildBiMarketCapQueryJs(file.tableKey, queryKey),
            { timeoutMs: 12e4 }
          ),
          file.tableKey
        );
        if (result.state === "ready" || result.state === "empty") {
          return result.data;
        }
        throw new Error(queryFailureMessage3(result.state, result.error?.code));
      }
    },
    catalog: (snapshot) => [tableDefinition(snapshot)]
  }],
  identities: {
    entity: entityScope,
    dataset: datasetScope,
    scope: datasetScope,
    source: (snapshot, table, file) => ({
      scope: datasetScope(snapshot),
      resource: table.id,
      tableKey: file.tableKey,
      queryKey: biReportText(file.queryParams.queryKey)
    }),
    cache: (snapshot, table, file) => ({
      directory: [...outputDirectory3(snapshot)],
      fileName: outputFileName(snapshot, table),
      resource: table.id,
      tableKey: file.tableKey,
      queryKey: biReportText(file.queryParams.queryKey)
    })
  },
  presentation: {
    title: () => `\u5DE5\u4F5C\u53F0 > ${REPORT_NAME}`,
    sectionTitle: "\u53EF\u5BFC\u51FA\u6570\u636E",
    actionLabel: "\u5BFC\u51FA\u5E02\u573A\u5927\u76D8\u6570\u636E",
    filterTags,
    availability,
    welcome: ({ snapshot, title, filterTags: tags, resources }) => {
      const lines = [
        "\u5DF2\u7ECF\u8BFB\u53D6\u5F53\u524D BI \u9875\u9762",
        `\u9875\u9762\uFF1A**${title}**`,
        ...tags
      ];
      const currentAvailability = availability(snapshot);
      if (currentAvailability.resourcesDisabled) {
        lines.push(currentAvailability.reason ?? "\u5F53\u524D\u5E02\u573A\u5927\u76D8\u6570\u636E\u6682\u4E0D\u53EF\u5BFC\u51FA\u3002");
        return lines.join("\n");
      }
      lines.push("\u5F53\u524D\u9875\u53EF\u4EE5\u5BFC\u51FA\u5E02\u573A\u5927\u76D8\u6570\u636E\u3002");
      const resource = resources[0];
      if (resource) {
        lines.push(`\u5728\u5BF9\u8BDD\u4E2D\u8F93\u5165 **@** \u53EF\u4EE5\u5F15\u7528 **${resource.referenceToken ?? `@${resource.title}`}**\u3002`);
      }
      return lines.join("\n");
    }
  },
  output: {
    directory: outputDirectory3,
    fileName: (snapshot, table) => outputFileName(snapshot, table)
  }
};
var biMarketCapEngine = createBiReportEngine(definition);
var biMarketCapPage = biMarketCapEngine.pages[0];
var BI_MARKET_CAP_EXPORT_CAPABILITY = definition.capability;
function tableDefinition(snapshot) {
  return {
    id: TABLE_ID,
    tableKey: snapshot.context.resource.tableKey || UNAVAILABLE_TABLE_KEY,
    title: TABLE_NAME2
  };
}
function entityScope(snapshot) {
  const context = snapshot.context;
  return {
    platform: context.platform,
    category: {
      id: context.category.id,
      level: context.category.level,
      path: context.category.path.map((item) => item.id)
    },
    month: context.period.month
  };
}
function datasetScope(snapshot) {
  const context = snapshot.context;
  return {
    entity: entityScope(snapshot),
    category: {
      name: context.category.name,
      path: context.category.path.map((item) => ({ ...item }))
    },
    queryParams: { ...context.queryParams },
    resource: {
      tableKey: context.resource.tableKey,
      queryKey: context.resource.queryKey,
      columnFingerprint: context.resource.columnFingerprint
    }
  };
}
function filterTags(snapshot) {
  const context = snapshot.context;
  return [
    ...context.platform ? [`\u6E20\u9053\uFF1A${PLATFORM_LABELS[context.platform] ?? context.platform}`] : [],
    ...context.category.name ? [`\u7C7B\u76EE\uFF1A${context.category.name}`] : context.category.id ? [`\u7C7B\u76EE ID\uFF1A${context.category.id}`] : [],
    ...context.period.month ? [`\u65F6\u95F4\uFF1A${context.period.month}`] : []
  ];
}
function availability(snapshot) {
  const context = snapshot.context;
  if (context.state === "ready") {
    return snapshot.files.length ? { resourcesDisabled: false } : { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u4E0B\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u5E02\u573A\u5927\u76D8\u6570\u636E\u3002" };
  }
  if (context.state === "loading") {
    return { resourcesDisabled: true, reason: "\u5E02\u573A\u5927\u76D8\u6570\u636E\u4ECD\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  }
  if (context.state === "empty") {
    return { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u4E0B\u6682\u65E0\u5E02\u573A\u5927\u76D8\u6570\u636E\u3002" };
  }
  if (context.state === "authentication-required") {
    return { resourcesDisabled: true, reason: "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002" };
  }
  if (context.state === "unsupported") {
    if (context.error?.code === "PLATFORM_UNSUPPORTED") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u6E20\u9053\u6682\u4E0D\u652F\u6301\u5E02\u573A\u5927\u76D8\u5BFC\u51FA\u3002" };
    }
    if (context.error?.code === "REPORT_PERMISSION_REQUIRED") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u8D26\u53F7\u6CA1\u6709\u5E02\u573A\u5927\u76D8\u6570\u636E\u5BFC\u51FA\u6743\u9650\u3002" };
    }
    if (context.error?.code === "REPORT_TOO_LARGE") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u5E02\u573A\u5927\u76D8\u6570\u636E\u91CF\u8FC7\u5927\uFF0C\u8BF7\u7F29\u5C0F\u8303\u56F4\u540E\u91CD\u8BD5\u3002" };
    }
    return { resourcesDisabled: true, reason: "\u5F53\u524D BI \u9875\u9762\u7248\u672C\u6216\u72B6\u6001\u6682\u4E0D\u652F\u6301\u8BE5\u63D2\u4EF6\u3002" };
  }
  return { resourcesDisabled: true, reason: "\u5E02\u573A\u5927\u76D8\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" };
}
function outputDirectory3(snapshot) {
  const context = snapshot.context;
  return [
    "BI",
    "\u5DE5\u4F5C\u53F0",
    REPORT_NAME,
    PLATFORM_LABELS[context.platform] || context.platform || "\u672A\u8BC6\u522B\u6E20\u9053",
    subjectPart(context.category.name, context.category.id)
  ];
}
function outputFileName(snapshot, table) {
  const context = snapshot.context;
  const parts = [
    REPORT_NAME,
    table.title,
    PLATFORM_LABELS[context.platform] ?? context.platform,
    context.category.name || context.category.id,
    context.period.month
  ].map(cleanFilePart).filter(Boolean);
  return `${parts.join("_") || REPORT_NAME}.csv`;
}
function subjectPart(name, id2) {
  return cleanFilePart([name, id2].filter(Boolean).join("_")) || "\u672A\u8BC6\u522B\u7C7B\u76EE";
}
function cleanFilePart(value) {
  return value.replace(/\s*>\s*/g, "_").replace(/[\\/:*?"<>|]/g, "").replace(/[,，、]+/g, "_").replace(/_+/g, "_").replace(/^_+|_+$/g, "").replace(/\s+/g, " ").trim();
}
function queryFailureMessage3(state13, code) {
  if (state13 === "authentication-required") return "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002";
  if (state13 === "unsupported") {
    if (code === "REPORT_TOO_LARGE") {
      return "\u5F53\u524D\u5E02\u573A\u5927\u76D8\u6570\u636E\u91CF\u8D85\u8FC7\u63D2\u4EF6\u8BFB\u53D6\u4E0A\u9650\uFF0C\u8BF7\u7F29\u5C0F\u8303\u56F4\u540E\u91CD\u8BD5\u3002";
    }
    if (code === "REPORT_PERMISSION_REQUIRED") {
      return "\u5F53\u524D\u8D26\u53F7\u6CA1\u6709\u5E02\u573A\u5927\u76D8\u6570\u636E\u5BFC\u51FA\u6743\u9650\u3002";
    }
    return "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u5E02\u573A\u5927\u76D8\u6570\u636E\u3002";
  }
  if (code === "STALE_CONTEXT") return "\u9875\u9762\u7B5B\u9009\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C\u3002";
  return "\u5E02\u573A\u5927\u76D8\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
}

// packages/xs/bi/reports/market-competition/normalize.ts
var MODULE2 = "market-competition";
var VERSION2 = 1;
var MAX_QUERY_ROWS2 = 5e4;
var MAX_QUERY_COLUMNS2 = 500;
var MAX_QUERY_BYTES2 = 16 * 1024 * 1024;
var MAX_QUERY_STRING_CHARS2 = 16e3;
var STATES5 = /* @__PURE__ */ new Set([
  "loading",
  "ready",
  "empty",
  "error",
  "authentication-required",
  "unsupported"
]);
var ERROR_CATEGORIES5 = /* @__PURE__ */ new Set([
  "network",
  "parse",
  "server",
  "contract",
  "unknown"
]);
var SUPPORTED_PLATFORMS2 = /* @__PURE__ */ new Set(["TX", "DY", "DYNEW"]);
var TAB_LABELS = {
  shop: "\u5E97\u94FA",
  goods: "\u5546\u54C1",
  brand: "\u54C1\u724C"
};
function narrowBiMarketCompetitionProbeResult(value) {
  const source = record3(value);
  if (source?.detected !== true) return missingProbe2();
  if (source.ok !== true) {
    return failedProbe2(text11(source.errorCode, 80) || "BRIDGE_READ_FAILED");
  }
  const rawContext = record3(source.context);
  if (text11(rawContext?.module, 80) !== MODULE2 || rawContext?.version !== VERSION2) {
    return failedProbe2("UNSUPPORTED_CONTRACT", "unsupported");
  }
  const producerState = state2(rawContext?.state);
  const resourceState = state2(record3(rawContext?.resource)?.state);
  if (!producerState || !resourceState) {
    return failedProbe2("INVALID_CONTEXT_STATE", "unsupported");
  }
  const platform = text11(rawContext?.platform, 20).toUpperCase();
  const tab2 = normalizeTab(rawContext?.tab);
  const normalizedError = normalizeError2(rawContext?.error);
  const normalized = {
    state: producerState,
    platform,
    category: normalizeCategory2(rawContext?.category),
    period: normalizePeriod2(rawContext?.period),
    tab: tab2,
    queryParams: normalizeQueryParams2(rawContext?.queryParams, platform, tab2.key),
    resource: normalizeResource2(rawContext?.resource, resourceState),
    ...normalizedError ? { error: normalizedError } : {},
    updatedAt: integer5(rawContext?.updatedAt, 0, Number.MAX_SAFE_INTEGER)
  };
  if (!validContext2(normalized, source.queryAvailable === true)) {
    return failedProbe2("INVALID_CONTEXT", "unsupported");
  }
  return {
    detected: true,
    queryAvailable: source.queryAvailable === true,
    context: normalized
  };
}
function narrowBiMarketCompetitionQueryResult(value, expectedTableKey) {
  const source = record3(value);
  if (source?.ok !== true) {
    return queryFailure2(text11(source?.errorCode, 80) || "BRIDGE_QUERY_FAILED");
  }
  const result = record3(source.result);
  if (text11(result?.module, 80) !== MODULE2 || result?.version !== VERSION2) {
    return queryFailure2("UNSUPPORTED_QUERY_CONTRACT", "unsupported");
  }
  const resultState = state2(result?.state);
  if (!resultState || resultState === "loading") {
    return queryFailure2("INVALID_QUERY_STATE");
  }
  const error = normalizeError2(result?.error);
  if (resultState !== "ready" && resultState !== "empty") {
    if (!error) return queryFailure2("INVALID_QUERY_ERROR");
    return {
      state: resultState,
      data: null,
      error
    };
  }
  const data = record3(result?.data);
  const columns = Array.isArray(data?.columnInfo) ? data.columnInfo : null;
  const rows = Array.isArray(data?.columnData) ? data.columnData : null;
  if (columns && rows && (columns.length > MAX_QUERY_COLUMNS2 || rows.length > MAX_QUERY_ROWS2)) {
    return queryFailure2("REPORT_TOO_LARGE", "unsupported");
  }
  if (data && !queryDataWithinLimits2(data)) {
    return queryFailure2("REPORT_TOO_LARGE", "unsupported");
  }
  if (error || !data || !columns || !rows || strictText2(data.tableKey, 200) !== expectedTableKey || Object.keys(data).some((key) => key !== "tableKey" && key !== "columnInfo" && key !== "columnData") || columns.length === 0 || columns.some((column) => !validColumn2(column)) || !uniqueColumnKeys2(columns) || rows.some((row) => !validRow2(row, columns)) || resultState === "ready" && rows.length === 0 || resultState === "empty" && rows.length > 0) {
    return queryFailure2("INVALID_QUERY_DATA");
  }
  return { state: resultState, data };
}
function normalizeCategory2(value) {
  const source = record3(value);
  const rawPath = Array.isArray(source?.path) ? source.path : [];
  const path = rawPath.slice(0, 20).flatMap((item) => {
    const node = record3(item);
    const id2 = text11(node?.id, 300);
    return id2 ? [{ id: id2, name: text11(node?.name, 500) }] : [];
  });
  return {
    id: text11(source?.id, 300),
    name: text11(source?.name, 500),
    level: integer5(source?.level, 0, 20),
    isLeaf: source?.isLeaf === true,
    path
  };
}
function normalizePeriod2(value) {
  const source = record3(value);
  const type = source?.type === "month" || source?.type === "week" ? source.type : "";
  return {
    type,
    startDate: date(source?.startDate),
    endDate: date(source?.endDate),
    month: month3(source?.month)
  };
}
function normalizeTab(value) {
  const source = record3(value);
  const rawKey = text11(source?.key, 40);
  const key = isTabKey(rawKey) ? rawKey : "";
  return {
    key,
    label: text11(source?.label, 100)
  };
}
function normalizeQueryParams2(value, platform, tab2) {
  const source = record3(value);
  if (!source || Object.keys(source).length === 0) return {};
  if (platform === "TX") {
    return {
      categoryId: text11(source.categoryId, 300),
      month: month3(source.month),
      ...tab2 === "goods" && typeof source.isLastCate === "boolean" ? { isLastCate: source.isLastCate } : {}
    };
  }
  if (platform === "DY" || platform === "DYNEW") {
    const listType = source.listType === "month" || source.listType === "week" ? source.listType : void 0;
    return {
      cateId: text11(source.cateId, 300),
      date: text11(source.date, 20),
      ...listType ? { listType } : {},
      tableKey: text11(source.tableKey, 200)
    };
  }
  return {};
}
function normalizeResource2(value, resourceState) {
  const source = record3(value);
  return {
    state: resourceState,
    tableKey: text11(source?.tableKey, 200),
    tableName: text11(source?.tableName, 300),
    queryKey: text11(source?.queryKey, 500),
    columnFingerprint: text11(source?.columnFingerprint, 500),
    sourceColumnFingerprint: text11(source?.sourceColumnFingerprint, 500)
  };
}
function validContext2(context, queryAvailable) {
  if (context.resource.state !== context.state) return false;
  const requiresError = context.state === "error" || context.state === "authentication-required" || context.state === "unsupported";
  if (requiresError !== Boolean(context.error)) return false;
  const supportedPlatform = SUPPORTED_PLATFORMS2.has(context.platform);
  const supportedTab = Boolean(context.tab.key) && !((context.platform === "DY" || context.platform === "DYNEW") && context.tab.key === "brand");
  const expectedLabel = context.tab.key ? TAB_LABELS[context.tab.key] : "";
  if (context.tab.label !== expectedLabel) return false;
  if (context.resource.tableName !== (expectedLabel ? `${expectedLabel}\u7ADE\u4E89\u6570\u636E` : "")) {
    return false;
  }
  if (context.state !== "unsupported" && (!supportedPlatform || !supportedTab)) {
    return false;
  }
  if (context.state !== "ready") {
    return !context.resource.queryKey && Object.keys(context.queryParams).length === 0;
  }
  if (!queryAvailable || !supportedPlatform || !supportedTab) return false;
  if (!context.category.id || context.category.level < 1 || context.category.level !== context.category.path.length || context.category.path.at(-1)?.id !== context.category.id || !context.period.type || !context.period.startDate || !context.period.endDate || context.period.startDate > context.period.endDate || !context.resource.tableKey || !context.resource.queryKey || !context.resource.columnFingerprint || !context.resource.sourceColumnFingerprint) {
    return false;
  }
  const query = context.queryParams;
  if (context.platform === "TX") {
    const expectedKeys = context.tab.key === "goods" ? ["categoryId", "isLastCate", "month"] : ["categoryId", "month"];
    return Boolean(
      context.period.type === "month" && context.period.month && context.period.startDate.slice(0, 7) === context.period.month && context.period.endDate.slice(0, 7) === context.period.month && query.categoryId === context.category.id && query.month === context.period.month && (context.tab.key !== "goods" || query.isLastCate === context.category.isLeaf) && sameKeys(query, expectedKeys)
    );
  }
  const expectedDate = context.period.type === "week" ? context.period.endDate : context.period.month;
  return Boolean(
    (context.period.type === "month" || context.period.type === "week") && (context.period.type === "month" ? context.period.month && context.period.startDate.slice(0, 7) === context.period.month && context.period.endDate.slice(0, 7) === context.period.month : !context.period.month) && query.cateId === context.category.id && query.listType === context.period.type && query.tableKey === context.resource.tableKey && (query.date === expectedDate || context.period.type === "month" && query.date === expectedDate.replace("-", "")) && sameKeys(query, ["cateId", "date", "listType", "tableKey"])
  );
}
function validColumn2(value) {
  const source = record3(value);
  if (!source) return false;
  const key = strictText2(source.columnKey, 200);
  const name = strictText2(source.columnName, 300);
  if (!key || !name) return false;
  if (Object.keys(source).some((field) => field !== "columnKey" && field !== "columnName" && field !== "styleRule")) {
    return false;
  }
  const style = source.styleRule;
  return plainValueWithinLimits2(source, 0) && (style === void 0 || style === null || typeof style === "string" || Boolean(record3(style) && plainValueWithinLimits2(style, 0)));
}
function uniqueColumnKeys2(columns) {
  const keys = columns.map((column) => strictText2(record3(column)?.columnKey, 200));
  return new Set(keys).size === keys.length;
}
function validRow2(value, columns) {
  const row = record3(value);
  if (!row || !plainValueWithinLimits2(row, 0)) return false;
  const columnKeys = columns.map((column) => strictText2(record3(column)?.columnKey, 200));
  const allowedKeys = new Set(columnKeys);
  const rowKeys = Object.keys(row);
  return rowKeys.length === columnKeys.length && rowKeys.every((key) => allowedKeys.has(key)) && columnKeys.every((key) => plainValueWithinLimits2(row[key], 0));
}
function queryDataWithinLimits2(data) {
  let hasOversizedString = false;
  try {
    const serialized = JSON.stringify(data, (_key, value) => {
      if (typeof value === "string" && value.length > MAX_QUERY_STRING_CHARS2) {
        hasOversizedString = true;
      }
      return value;
    });
    return Boolean(
      serialized && !hasOversizedString && new TextEncoder().encode(serialized).byteLength <= MAX_QUERY_BYTES2
    );
  } catch {
    return false;
  }
}
function plainValueWithinLimits2(value, depth) {
  if (value == null || typeof value === "boolean") return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (typeof value === "string") return value.length <= MAX_QUERY_STRING_CHARS2;
  if (depth >= 8) return false;
  if (Array.isArray(value)) {
    return value.length <= 250 && value.every((item) => plainValueWithinLimits2(item, depth + 1));
  }
  const source = record3(value);
  if (!source) return false;
  const entries = Object.entries(source);
  return entries.length <= 1e3 && entries.every(([, item]) => plainValueWithinLimits2(item, depth + 1));
}
function normalizeError2(value) {
  const source = record3(value);
  const category = source?.category;
  const code = text11(source?.code, 80);
  if (!ERROR_CATEGORIES5.has(category) || !code) {
    return void 0;
  }
  return {
    category,
    code,
    retryable: source?.retryable === true
  };
}
function missingProbe2() {
  return {
    detected: false,
    queryAvailable: false,
    context: emptyContext2("loading")
  };
}
function failedProbe2(code, failedState = "error") {
  const error = {
    category: failedState === "unsupported" ? "contract" : "unknown",
    code,
    retryable: failedState !== "unsupported"
  };
  return {
    detected: true,
    queryAvailable: false,
    context: {
      ...emptyContext2(failedState),
      error
    }
  };
}
function emptyContext2(emptyState) {
  return {
    state: emptyState,
    platform: "",
    category: { id: "", name: "", level: 0, isLeaf: false, path: [] },
    period: { type: "", startDate: "", endDate: "", month: "" },
    tab: { key: "", label: "" },
    queryParams: {},
    resource: {
      state: emptyState,
      tableKey: "",
      tableName: "",
      queryKey: "",
      columnFingerprint: "",
      sourceColumnFingerprint: ""
    },
    updatedAt: 0
  };
}
function queryFailure2(code, failedState = "error") {
  return {
    state: failedState,
    data: null,
    error: {
      category: failedState === "unsupported" ? "contract" : "unknown",
      code,
      retryable: failedState !== "unsupported"
    }
  };
}
function state2(value) {
  const normalized = text11(value, 40);
  return STATES5.has(normalized) ? normalized : null;
}
function isTabKey(value) {
  return value === "shop" || value === "goods" || value === "brand";
}
function sameKeys(value, expected) {
  const actual = Object.keys(value).sort();
  const normalizedExpected = [...expected].sort();
  return actual.length === normalizedExpected.length && actual.every((key, index) => key === normalizedExpected[index]);
}
function date(value) {
  const normalized = text11(value, 20);
  return /^\d{4}-\d{2}-\d{2}$/.test(normalized) ? normalized : "";
}
function month3(value) {
  const normalized = text11(value, 20);
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(normalized) ? normalized : "";
}
function integer5(value, minimum, maximum) {
  const normalized = Number(value);
  return Number.isInteger(normalized) ? Math.min(Math.max(normalized, minimum), maximum) : minimum;
}
function text11(value, maximum) {
  return String(value ?? "").trim().slice(0, maximum);
}
function strictText2(value, maximum) {
  if (typeof value !== "string" && typeof value !== "number") return "";
  const normalized = String(value).trim();
  return normalized.length <= maximum ? normalized : "";
}
function record3(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/market-competition/probe.ts
var BI_MARKET_COMPETITION_PROBE_JS = `(function(){
  try {
    function record(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    }
    function clonePlain(value, depth) {
      if (value == null) return null;
      if (typeof value === 'string') return value.slice(0, 4000);
      if (typeof value === 'boolean') return value;
      if (typeof value === 'number') return Number.isFinite(value) ? value : null;
      if (depth >= 8 || typeof value !== 'object') return null;
      if (Array.isArray(value)) {
        return value.slice(0, 250).map(function(item) {
          return clonePlain(item, depth + 1);
        });
      }
      var source = record(value);
      if (!source) return null;
      var output = {};
      Object.keys(source).slice(0, 120).forEach(function(key) {
        output[key] = clonePlain(source[key], depth + 1);
      });
      return output;
    }
    var bridge = window.__BI_MARKET_COMPETITION__;
    if (!record(bridge)) return { detected: false };
    if (typeof bridge.getContext !== 'function') {
      return { detected: true, ok: false, errorCode: 'BRIDGE_CONTEXT_UNAVAILABLE' };
    }
    return {
      detected: true,
      ok: true,
      queryAvailable: typeof bridge.queryReport === 'function',
      context: clonePlain(bridge.getContext(), 0)
    };
  } catch (error) {
    return { detected: true, ok: false, errorCode: 'BRIDGE_READ_FAILED' };
  }
})()`;
function buildBiMarketCompetitionQueryJs(tableKey, queryKey) {
  const request = JSON.stringify({
    module: "market-competition",
    version: 1,
    tableKey,
    queryKey
  });
  return `(async function(){
    try {
      var bridge = window.__BI_MARKET_COMPETITION__;
      if (!bridge || typeof bridge.queryReport !== 'function') {
        return { ok: false, errorCode: 'BRIDGE_QUERY_UNAVAILABLE' };
      }
      return { ok: true, result: await bridge.queryReport(${request}) };
    } catch (error) {
      return { ok: false, errorCode: 'BRIDGE_QUERY_FAILED' };
    }
  })()`;
}

// packages/xs/bi/reports/market-competition/index.ts
var MODULE_ID2 = "market-competition";
var REPORT_NAME2 = "\u5E02\u573A\u7ADE\u4E89\u5206\u6790";
var UNAVAILABLE_TABLE_KEY2 = "__market_competition_unavailable__";
var PLATFORM_LABELS2 = {
  TX: "\u6DD8\u7CFB",
  DY: "\u6296\u97F3",
  DYNEW: "\u6296\u97F3(\u65B0)"
};
var TABLE_IDS = {
  shop: "market-competition-shop",
  goods: "market-competition-goods",
  brand: "market-competition-brand"
};
var TABLE_NAMES = {
  shop: "\u5E97\u94FA\u7ADE\u4E89\u6570\u636E",
  goods: "\u5546\u54C1\u7ADE\u4E89\u6570\u636E",
  brand: "\u54C1\u724C\u7ADE\u4E89\u6570\u636E"
};
var definition2 = {
  id: MODULE_ID2,
  label: REPORT_NAME2,
  capability: "bi.report.market-competition.export",
  pages: [{
    id: "builtin:bi-market-competition",
    title: REPORT_NAME2,
    match: ({ url }) => isBiMarketCompetitionUrl(url),
    adapter: {
      async read(context) {
        const probe = narrowBiMarketCompetitionProbeResult(
          await context.evaluate(BI_MARKET_COMPETITION_PROBE_JS, {
            timeoutMs: 5e3
          })
        );
        if (!probe.detected) return null;
        const resource = probe.context.resource;
        const files = resource.state === "ready" ? [{
          tableKey: resource.tableKey,
          tableName: resource.tableName,
          queryParams: { queryKey: resource.queryKey },
          isLoaded: true
        }] : [];
        return {
          context: probe.context,
          pageReadiness: probe.context.state === "loading" ? "loading" : "ready",
          tabs: [],
          tabsState: "ready",
          activeTabKey: "",
          files,
          filesState: probe.context.state === "loading" ? "loading" : "ready",
          fileCollectionKey: probe.context.tab.key || "page"
        };
      },
      async queryTable(context, file) {
        const queryKey = biReportText(file.queryParams.queryKey);
        if (!queryKey) throw new Error("\u5F53\u524D\u7ADE\u4E89\u699C\u5355\u67E5\u8BE2\u6761\u4EF6\u5C1A\u672A\u51C6\u5907\u5B8C\u6210\u3002");
        const result = narrowBiMarketCompetitionQueryResult(
          await context.evaluate(
            buildBiMarketCompetitionQueryJs(file.tableKey, queryKey),
            { timeoutMs: 12e4 }
          ),
          file.tableKey
        );
        if (result.state === "ready" || result.state === "empty") {
          return result.data;
        }
        throw new Error(queryFailureMessage4(result.state, result.error?.code));
      }
    },
    catalog: (snapshot) => [tableDefinition2(snapshot)]
  }],
  identities: {
    entity: entityScope2,
    dataset: datasetScope2,
    scope: datasetScope2,
    source: (snapshot, table, file) => ({
      scope: datasetScope2(snapshot),
      resource: table.id,
      tableKey: file.tableKey,
      queryKey: biReportText(file.queryParams.queryKey)
    }),
    cache: (snapshot, table, file) => ({
      directory: [...outputDirectory4(snapshot)],
      fileName: outputFileName2(snapshot, table),
      resource: table.id,
      tableKey: file.tableKey,
      queryKey: biReportText(file.queryParams.queryKey)
    })
  },
  presentation: {
    title: () => `\u5DE5\u4F5C\u53F0 > ${REPORT_NAME2}`,
    sectionTitle: "\u5F53\u524D\u7ADE\u4E89\u699C\u5355",
    actionLabel: "\u5BFC\u51FA\u5F53\u524D\u699C\u5355",
    filterTags: filterTags2,
    availability: availability2,
    welcome: ({ snapshot, title, filterTags: tags, resources }) => {
      const lines = [
        "\u5DF2\u7ECF\u8BFB\u53D6\u5F53\u524D BI \u9875\u9762",
        `\u9875\u9762\uFF1A**${title}**`,
        ...tags
      ];
      const currentAvailability = availability2(snapshot);
      if (currentAvailability.resourcesDisabled) {
        lines.push(currentAvailability.reason ?? "\u5F53\u524D\u7ADE\u4E89\u699C\u5355\u6682\u4E0D\u53EF\u5BFC\u51FA\u3002");
        return lines.join("\n");
      }
      lines.push("\u5F53\u524D\u7ADE\u4E89\u699C\u5355\u53EF\u4EE5\u5BFC\u51FA\u3002");
      const resource = resources[0];
      if (resource) {
        lines.push(`\u5728\u5BF9\u8BDD\u4E2D\u8F93\u5165 **@** \u53EF\u4EE5\u5F15\u7528 **${resource.referenceToken ?? `@${resource.title}`}**\u3002`);
      }
      return lines.join("\n");
    }
  },
  output: {
    directory: outputDirectory4,
    fileName: (snapshot, table) => outputFileName2(snapshot, table)
  }
};
var biMarketCompetitionEngine = createBiReportEngine(definition2);
var biMarketCompetitionPage = biMarketCompetitionEngine.pages[0];
var BI_MARKET_COMPETITION_EXPORT_CAPABILITY = definition2.capability;
function tableDefinition2(snapshot) {
  const tab2 = snapshot.context.tab.key;
  return {
    id: tab2 ? TABLE_IDS[tab2] : "market-competition-current",
    tableKey: snapshot.context.resource.tableKey || UNAVAILABLE_TABLE_KEY2,
    title: tab2 ? TABLE_NAMES[tab2] : "\u5F53\u524D\u7ADE\u4E89\u699C\u5355"
  };
}
function entityScope2(snapshot) {
  const context = snapshot.context;
  return {
    platform: context.platform,
    category: {
      id: context.category.id,
      level: context.category.level,
      path: context.category.path.map((item) => item.id)
    },
    period: {
      type: context.period.type,
      startDate: context.period.startDate,
      endDate: context.period.endDate,
      month: context.period.month
    }
  };
}
function datasetScope2(snapshot) {
  const context = snapshot.context;
  return {
    entity: entityScope2(snapshot),
    category: {
      name: context.category.name,
      isLeaf: context.category.isLeaf,
      path: context.category.path.map((item) => ({ ...item }))
    },
    tab: { ...context.tab },
    queryParams: { ...context.queryParams },
    resource: {
      tableKey: context.resource.tableKey,
      queryKey: context.resource.queryKey,
      columnFingerprint: context.resource.columnFingerprint,
      sourceColumnFingerprint: context.resource.sourceColumnFingerprint
    }
  };
}
function filterTags2(snapshot) {
  const context = snapshot.context;
  return [
    ...context.platform ? [`\u6E20\u9053\uFF1A${PLATFORM_LABELS2[context.platform] ?? context.platform}`] : [],
    ...context.category.name ? [`\u7C7B\u76EE\uFF1A${context.category.name}`] : context.category.id ? [`\u7C7B\u76EE ID\uFF1A${context.category.id}`] : [],
    ...periodLabel(context) ? [`\u65F6\u95F4\uFF1A${periodLabel(context)}`] : [],
    ...context.tab.label ? [`\u699C\u5355\uFF1A${context.tab.label}`] : []
  ];
}
function availability2(snapshot) {
  const context = snapshot.context;
  if (context.state === "ready") {
    return snapshot.files.length ? { resourcesDisabled: false } : { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u4E0B\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u7ADE\u4E89\u699C\u5355\u3002" };
  }
  if (context.state === "loading") {
    return { resourcesDisabled: true, reason: "\u7ADE\u4E89\u699C\u5355\u4ECD\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  }
  if (context.state === "empty") {
    return { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u4E0B\u6682\u65E0\u7ADE\u4E89\u699C\u5355\u6570\u636E\u3002" };
  }
  if (context.state === "authentication-required") {
    return { resourcesDisabled: true, reason: "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002" };
  }
  if (context.state === "unsupported") {
    if (context.error?.code === "PLATFORM_UNSUPPORTED") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u6E20\u9053\u6682\u4E0D\u652F\u6301\u7ADE\u4E89\u699C\u5355\u5BFC\u51FA\u3002" };
    }
    if (context.error?.code === "TAB_UNSUPPORTED") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u6E20\u9053\u6682\u4E0D\u652F\u6301\u8BE5\u7ADE\u4E89\u699C\u5355\u5BFC\u51FA\u3002" };
    }
    if (context.error?.code === "REPORT_PERMISSION_REQUIRED") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u8D26\u53F7\u6CA1\u6709\u7ADE\u4E89\u699C\u5355\u5BFC\u51FA\u6743\u9650\u3002" };
    }
    if (context.error?.code === "REPORT_TOO_LARGE") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u7ADE\u4E89\u699C\u5355\u6570\u636E\u91CF\u8FC7\u5927\uFF0C\u8BF7\u7F29\u5C0F\u8303\u56F4\u540E\u91CD\u8BD5\u3002" };
    }
    return { resourcesDisabled: true, reason: "\u5F53\u524D BI \u9875\u9762\u7248\u672C\u6216\u72B6\u6001\u6682\u4E0D\u652F\u6301\u8BE5\u63D2\u4EF6\u3002" };
  }
  return { resourcesDisabled: true, reason: "\u7ADE\u4E89\u699C\u5355\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" };
}
function outputDirectory4(snapshot) {
  const context = snapshot.context;
  return [
    "BI",
    "\u5DE5\u4F5C\u53F0",
    REPORT_NAME2,
    PLATFORM_LABELS2[context.platform] || context.platform || "\u672A\u8BC6\u522B\u6E20\u9053",
    subjectPart2(context.category.name, context.category.id)
  ];
}
function outputFileName2(snapshot, table) {
  const context = snapshot.context;
  const parts = [
    REPORT_NAME2,
    table.title,
    PLATFORM_LABELS2[context.platform] ?? context.platform,
    context.category.name || context.category.id,
    periodLabel(context)
  ].map(cleanFilePart2).filter(Boolean);
  return `${parts.join("_") || REPORT_NAME2}.csv`;
}
function periodLabel(context) {
  return context.period.type === "week" ? [context.period.startDate, context.period.endDate].filter(Boolean).join("\u81F3") : context.period.month;
}
function subjectPart2(name, id2) {
  return cleanFilePart2([name, id2].filter(Boolean).join("_")) || "\u672A\u8BC6\u522B\u7C7B\u76EE";
}
function cleanFilePart2(value) {
  return value.replace(/\s*>\s*/g, "_").replace(/[\\/:*?"<>|]/g, "").replace(/[,，、]+/g, "_").replace(/_+/g, "_").replace(/^_+|_+$/g, "").replace(/\s+/g, " ").trim();
}
function queryFailureMessage4(state13, code) {
  if (state13 === "authentication-required") return "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002";
  if (state13 === "unsupported") {
    if (code === "REPORT_TOO_LARGE") {
      return "\u5F53\u524D\u7ADE\u4E89\u699C\u5355\u6570\u636E\u91CF\u8D85\u8FC7\u63D2\u4EF6\u8BFB\u53D6\u4E0A\u9650\uFF0C\u8BF7\u7F29\u5C0F\u8303\u56F4\u540E\u91CD\u8BD5\u3002";
    }
    if (code === "REPORT_PERMISSION_REQUIRED") {
      return "\u5F53\u524D\u8D26\u53F7\u6CA1\u6709\u7ADE\u4E89\u699C\u5355\u5BFC\u51FA\u6743\u9650\u3002";
    }
    return "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u7ADE\u4E89\u699C\u5355\u3002";
  }
  if (code === "STALE_CONTEXT") return "\u9875\u9762\u7B5B\u9009\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C\u3002";
  return "\u7ADE\u4E89\u699C\u5355\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
}

// packages/xs/bi/reports/market-competition-daily/normalize.ts
var MODULE3 = "market-competition-daily";
var VERSION3 = 1;
var MAX_QUERY_ROWS3 = 5e4;
var MAX_QUERY_COLUMNS3 = 500;
var MAX_QUERY_BYTES3 = 16 * 1024 * 1024;
var MAX_QUERY_STRING_CHARS3 = 16e3;
var STATES6 = /* @__PURE__ */ new Set([
  "loading",
  "ready",
  "empty",
  "error",
  "authentication-required",
  "unsupported"
]);
var ERROR_CATEGORIES6 = /* @__PURE__ */ new Set([
  "network",
  "parse",
  "server",
  "contract",
  "unknown"
]);
var TAB_META = {
  goods: { label: "\u5546\u54C1", type: "sp", tableName: "\u5546\u54C1\u7ADE\u4E89\u6570\u636E" },
  shop: { label: "\u5E97\u94FA", type: "dp", tableName: "\u5E97\u94FA\u7ADE\u4E89\u6570\u636E" }
};
var PERIOD_DAYS_TYPE = {
  realTime: "day",
  day7: "7",
  day30: "30",
  date: "day"
};
function narrowBiMarketCompetitionDailyProbeResult(value) {
  const source = record4(value);
  if (source?.detected !== true) return missingProbe3();
  if (source.ok !== true) {
    return failedProbe3(text12(source.errorCode, 80) || "BRIDGE_READ_FAILED");
  }
  const rawContext = record4(source.context);
  if (text12(rawContext?.module, 80) !== MODULE3 || rawContext?.version !== VERSION3) {
    return failedProbe3("UNSUPPORTED_CONTRACT", "unsupported");
  }
  const producerState = state3(rawContext?.state);
  const resourceState = state3(record4(rawContext?.resource)?.state);
  if (!producerState || !resourceState) {
    return failedProbe3("INVALID_CONTEXT_STATE", "unsupported");
  }
  const normalizedError = normalizeError3(rawContext?.error);
  const normalized = {
    state: producerState,
    dataMode: normalizeDataMode(rawContext?.dataMode),
    company: normalizeCompany(rawContext?.company),
    platform: normalizePlatform2(rawContext?.platform),
    category: normalizeCategory3(rawContext?.category),
    period: normalizePeriod3(rawContext?.period),
    tab: normalizeTab2(rawContext?.tab),
    queryParams: normalizeQueryParams3(rawContext?.queryParams),
    resource: normalizeResource3(rawContext?.resource, resourceState),
    ...normalizedError ? { error: normalizedError } : {},
    updatedAt: integer6(rawContext?.updatedAt, 0, Number.MAX_SAFE_INTEGER)
  };
  if (!validContext3(normalized, source.queryAvailable === true)) {
    return failedProbe3("INVALID_CONTEXT", "unsupported");
  }
  return {
    detected: true,
    queryAvailable: source.queryAvailable === true,
    context: normalized
  };
}
function narrowBiMarketCompetitionDailyQueryResult(value, expectedTableKey) {
  const source = record4(value);
  if (source?.ok !== true) {
    return queryFailure3(text12(source?.errorCode, 80) || "BRIDGE_QUERY_FAILED");
  }
  const result = record4(source.result);
  if (text12(result?.module, 80) !== MODULE3 || result?.version !== VERSION3) {
    return queryFailure3("UNSUPPORTED_QUERY_CONTRACT", "unsupported");
  }
  const resultState = state3(result?.state);
  if (!resultState || resultState === "loading") {
    return queryFailure3("INVALID_QUERY_STATE");
  }
  const error = normalizeError3(result?.error);
  if (resultState !== "ready" && resultState !== "empty") {
    if (!error) return queryFailure3("INVALID_QUERY_ERROR");
    return { state: resultState, data: null, error };
  }
  const data = record4(result?.data);
  const columns = Array.isArray(data?.columnInfo) ? data.columnInfo : null;
  const rows = Array.isArray(data?.columnData) ? data.columnData : null;
  if (columns && rows && (columns.length > MAX_QUERY_COLUMNS3 || rows.length > MAX_QUERY_ROWS3)) {
    return queryFailure3("REPORT_TOO_LARGE", "unsupported");
  }
  if (data && !queryDataWithinLimits3(data)) {
    return queryFailure3("REPORT_TOO_LARGE", "unsupported");
  }
  if (error || !data || !columns || !rows || strictText3(data.tableKey, 200) !== expectedTableKey || Object.keys(data).some((key) => key !== "tableKey" && key !== "columnInfo" && key !== "columnData") || columns.length === 0 || columns.some((column) => !validColumn3(column)) || !uniqueColumnKeys3(columns) || rows.some((row) => !validRow3(row, columns)) || resultState === "ready" && rows.length === 0 || resultState === "empty" && rows.length > 0) {
    return queryFailure3("INVALID_QUERY_DATA");
  }
  return { state: resultState, data };
}
function normalizeDataMode(value) {
  return value === "live" || value === "demo" ? value : "unknown";
}
function normalizeCompany(value) {
  const source = record4(value);
  return {
    id: text12(source?.id, 300),
    name: text12(source?.name, 500)
  };
}
function normalizePlatform2(value) {
  const source = record4(value);
  return {
    code: text12(source?.code, 20).toUpperCase(),
    name: text12(source?.name, 100)
  };
}
function normalizeCategory3(value) {
  const source = record4(value);
  const rawPath = Array.isArray(source?.path) ? source.path : [];
  const path = rawPath.slice(0, 20).flatMap((item) => {
    const node = record4(item);
    const id2 = text12(node?.id, 300);
    return id2 ? [{ id: id2, name: text12(node?.name, 500) }] : [];
  });
  return {
    id: text12(source?.id, 300),
    name: text12(source?.name, 500),
    level: integer6(source?.level, 0, 20),
    isLeaf: source?.isLeaf === true,
    path
  };
}
function normalizePeriod3(value) {
  const source = record4(value);
  const preset = source?.preset === "realTime" || source?.preset === "day7" || source?.preset === "day30" || source?.preset === "date" ? source.preset : "";
  const daysType = source?.daysType === "day" || source?.daysType === "7" || source?.daysType === "30" ? source.daysType : "";
  return {
    preset,
    daysType,
    date: compactDate(source?.date),
    startDate: displayDate(source?.startDate),
    endDate: displayDate(source?.endDate),
    referenceDate: displayDate(source?.referenceDate)
  };
}
function normalizeTab2(value) {
  const source = record4(value);
  const rawKey = text12(source?.key, 20);
  const key = isTabKey2(rawKey) ? rawKey : "";
  return { key, label: text12(source?.label, 100) };
}
function normalizeQueryParams3(value) {
  const source = record4(value);
  if (!source || Object.keys(source).length === 0) return {};
  const daysType = source.daysType === "day" || source.daysType === "7" || source.daysType === "30" ? source.daysType : void 0;
  const type = source.type === "sp" || source.type === "dp" ? source.type : void 0;
  return {
    cateId: text12(source.cateId, 300),
    ...daysType ? { daysType } : {},
    date: compactDate(source.date),
    ...type ? { type } : {}
  };
}
function normalizeResource3(value, resourceState) {
  const source = record4(value);
  return {
    state: resourceState,
    tableKey: text12(source?.tableKey, 200),
    tableName: text12(source?.tableName, 300),
    queryKey: text12(source?.queryKey, 500),
    columnFingerprint: text12(source?.columnFingerprint, 500),
    sourceColumnFingerprint: text12(source?.sourceColumnFingerprint, 500)
  };
}
function validContext3(context, queryAvailable) {
  if (context.resource.state !== context.state) return false;
  const requiresError = context.state === "error" || context.state === "authentication-required" || context.state === "unsupported";
  if (requiresError !== Boolean(context.error)) return false;
  const tabMeta = context.tab.key ? TAB_META[context.tab.key] : void 0;
  if (context.tab.label !== (tabMeta?.label ?? "")) return false;
  if (context.resource.tableName !== (tabMeta?.tableName ?? "")) return false;
  if (context.dataMode === "demo") {
    return Boolean(
      context.state === "unsupported" && context.error?.code === "DEMO_DATA_UNAVAILABLE" && Object.keys(context.queryParams).length === 0 && !context.resource.tableKey && !context.resource.queryKey && !context.resource.columnFingerprint && !context.resource.sourceColumnFingerprint
    );
  }
  if (context.state !== "ready") {
    return Object.keys(context.queryParams).length === 0 && !context.resource.tableKey && !context.resource.queryKey && !context.resource.columnFingerprint && !context.resource.sourceColumnFingerprint;
  }
  const query = context.queryParams;
  return Boolean(
    context.dataMode === "live" && queryAvailable && context.company.name && /^[A-Z0-9_-]{1,20}$/.test(context.platform.code) && context.platform.name && context.category.id && context.category.isLeaf && context.category.level >= 1 && context.category.level === context.category.path.length && context.category.path.at(-1)?.id === context.category.id && context.period.preset && context.period.daysType && PERIOD_DAYS_TYPE[context.period.preset] === context.period.daysType && context.period.date && context.period.startDate && context.period.endDate && context.period.startDate <= context.period.endDate && context.tab.key && query.cateId === context.category.id && query.daysType === context.period.daysType && query.date === context.period.date && query.type === tabMeta?.type && sameKeys2(query, ["cateId", "date", "daysType", "type"]) && context.resource.tableKey && context.resource.queryKey && context.resource.columnFingerprint && context.resource.sourceColumnFingerprint
  );
}
function validColumn3(value) {
  const source = record4(value);
  if (!source) return false;
  const key = strictText3(source.columnKey, 200);
  const name = strictText3(source.columnName, 500);
  if (!key || !name) return false;
  if (Object.keys(source).some((field) => field !== "columnKey" && field !== "columnName" && field !== "styleRule")) {
    return false;
  }
  const style = source.styleRule;
  return plainValueWithinLimits3(source, 0) && (style === void 0 || style === null || typeof style === "string" || Boolean(record4(style) && plainValueWithinLimits3(style, 0)));
}
function uniqueColumnKeys3(columns) {
  const keys = columns.map((column) => strictText3(record4(column)?.columnKey, 200));
  return new Set(keys).size === keys.length;
}
function validRow3(value, columns) {
  const row = record4(value);
  if (!row || !plainValueWithinLimits3(row, 0)) return false;
  const columnKeys = columns.map((column) => strictText3(record4(column)?.columnKey, 200));
  const allowedKeys = new Set(columnKeys);
  const rowKeys = Object.keys(row);
  return rowKeys.length === columnKeys.length && rowKeys.every((key) => allowedKeys.has(key)) && columnKeys.every((key) => plainValueWithinLimits3(row[key], 0));
}
function queryDataWithinLimits3(data) {
  let hasOversizedString = false;
  try {
    const serialized = JSON.stringify(data, (_key, value) => {
      if (typeof value === "string" && value.length > MAX_QUERY_STRING_CHARS3) {
        hasOversizedString = true;
      }
      return value;
    });
    return Boolean(
      serialized && !hasOversizedString && new TextEncoder().encode(serialized).byteLength <= MAX_QUERY_BYTES3
    );
  } catch {
    return false;
  }
}
function plainValueWithinLimits3(value, depth) {
  if (value == null || typeof value === "boolean") return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (typeof value === "string") return value.length <= MAX_QUERY_STRING_CHARS3;
  if (depth >= 8) return false;
  if (Array.isArray(value)) {
    return value.length <= 250 && value.every((item) => plainValueWithinLimits3(item, depth + 1));
  }
  const source = record4(value);
  if (!source) return false;
  const entries = Object.entries(source);
  return entries.length <= 1e3 && entries.every(([, item]) => plainValueWithinLimits3(item, depth + 1));
}
function normalizeError3(value) {
  const source = record4(value);
  const category = source?.category;
  const code = text12(source?.code, 80);
  if (!ERROR_CATEGORIES6.has(category) || !code) {
    return void 0;
  }
  return {
    category,
    code,
    retryable: source?.retryable === true
  };
}
function missingProbe3() {
  return {
    detected: false,
    queryAvailable: false,
    context: emptyContext3("loading")
  };
}
function failedProbe3(code, failedState = "error") {
  const error = {
    category: failedState === "unsupported" ? "contract" : "unknown",
    code,
    retryable: failedState !== "unsupported"
  };
  return {
    detected: true,
    queryAvailable: false,
    context: { ...emptyContext3(failedState), error }
  };
}
function emptyContext3(emptyState) {
  return {
    state: emptyState,
    dataMode: "unknown",
    company: { id: "", name: "" },
    platform: { code: "", name: "" },
    category: { id: "", name: "", level: 0, isLeaf: false, path: [] },
    period: {
      preset: "",
      daysType: "",
      date: "",
      startDate: "",
      endDate: "",
      referenceDate: ""
    },
    tab: { key: "", label: "" },
    queryParams: {},
    resource: {
      state: emptyState,
      tableKey: "",
      tableName: "",
      queryKey: "",
      columnFingerprint: "",
      sourceColumnFingerprint: ""
    },
    updatedAt: 0
  };
}
function queryFailure3(code, failedState = "error") {
  return {
    state: failedState,
    data: null,
    error: {
      category: failedState === "unsupported" ? "contract" : "unknown",
      code,
      retryable: failedState !== "unsupported"
    }
  };
}
function state3(value) {
  const normalized = text12(value, 40);
  return STATES6.has(normalized) ? normalized : null;
}
function isTabKey2(value) {
  return value === "goods" || value === "shop";
}
function sameKeys2(value, expected) {
  const actual = Object.keys(value).sort();
  const normalizedExpected = [...expected].sort();
  return actual.length === normalizedExpected.length && actual.every((key, index) => key === normalizedExpected[index]);
}
function compactDate(value) {
  const normalized = text12(value, 20);
  return /^\d{8}$/.test(normalized) ? normalized : "";
}
function displayDate(value) {
  const normalized = text12(value, 20);
  return /^\d{4}-\d{2}-\d{2}$/.test(normalized) ? normalized : "";
}
function integer6(value, minimum, maximum) {
  const normalized = Number(value);
  return Number.isInteger(normalized) ? Math.min(Math.max(normalized, minimum), maximum) : minimum;
}
function text12(value, maximum) {
  return String(value ?? "").trim().slice(0, maximum);
}
function strictText3(value, maximum) {
  if (typeof value !== "string" && typeof value !== "number") return "";
  const normalized = String(value).trim();
  return normalized.length <= maximum ? normalized : "";
}
function record4(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/market-competition-daily/probe.ts
var BI_MARKET_COMPETITION_DAILY_PROBE_JS = `(function(){
  try {
    function record(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    }
    function clonePlain(value, depth) {
      if (value == null) return null;
      if (typeof value === 'string') return value.slice(0, 4000);
      if (typeof value === 'boolean') return value;
      if (typeof value === 'number') return Number.isFinite(value) ? value : null;
      if (depth >= 8 || typeof value !== 'object') return null;
      if (Array.isArray(value)) {
        return value.slice(0, 250).map(function(item) {
          return clonePlain(item, depth + 1);
        });
      }
      var source = record(value);
      if (!source) return null;
      var output = {};
      Object.keys(source).slice(0, 120).forEach(function(key) {
        output[key] = clonePlain(source[key], depth + 1);
      });
      return output;
    }
    var bridge = window.__BI_MARKET_COMPETITION_DAILY__;
    if (!record(bridge)) return { detected: false };
    if (typeof bridge.getContext !== 'function') {
      return { detected: true, ok: false, errorCode: 'BRIDGE_CONTEXT_UNAVAILABLE' };
    }
    return {
      detected: true,
      ok: true,
      queryAvailable: typeof bridge.queryReport === 'function',
      context: clonePlain(bridge.getContext(), 0)
    };
  } catch (error) {
    return { detected: true, ok: false, errorCode: 'BRIDGE_READ_FAILED' };
  }
})()`;
function buildBiMarketCompetitionDailyQueryJs(tableKey, queryKey) {
  const request = JSON.stringify({
    module: "market-competition-daily",
    version: 1,
    tableKey,
    queryKey
  });
  return `(async function(){
    try {
      var bridge = window.__BI_MARKET_COMPETITION_DAILY__;
      if (!bridge || typeof bridge.queryReport !== 'function') {
        return { ok: false, errorCode: 'BRIDGE_QUERY_UNAVAILABLE' };
      }
      var request = ${request};
      var result = await bridge.queryReport(${request});
      if (result && result.state === 'ready' && result.data
        && Array.isArray(result.data.columnInfo) && Array.isArray(result.data.columnData)) {
        ${DAILY_GOODS_EXPORT_JS}
      }
      return { ok: true, result: result };
    } catch (error) {
      return { ok: false, errorCode: 'BRIDGE_QUERY_FAILED' };
    }
  })()`;
}
var DAILY_GOODS_EXPORT_JS = `
  var data = result.data;
  var keys = data.columnInfo.map(function(column) { return column.columnKey; });
  var byCells = new Map();
  function cellKey(row) {
    return JSON.stringify(keys.map(function(key) { return row[key] == null ? null : row[key]; }));
  }
  try {
    var context = bridge.getContext();
    if ((keys.indexOf('goodsId') < 0 || keys.indexOf('goodsUrl') < 0)
      && context.state === 'ready' && context.dataMode === 'live' && context.tab.key === 'goods'
      && context.resource.tableKey === request.tableKey && context.resource.queryKey === request.queryKey) {
      var root = document.querySelector('.market-competition-daily');
      var candidates = new Set();
      var seen = new Set();
      // Vue retains the mounted root VNode in production; element-level
      // __vueParentComponent is a development/devtools-only property.
      var mount = root;
      while (mount && !mount._vnode) mount = mount.parentElement;
      var pending = mount ? [mount._vnode] : [];
      for (var offset = 0; offset < pending.length && seen.size < 20000; offset++) {
        var vnode = pending[offset];
        if (!vnode || typeof vnode !== 'object' || seen.has(vnode)) continue;
        seen.add(vnode);
        var component = vnode.component;
        if (component && (component.isUnmounted || component.isDeactivated)) continue;
        var props = component && component.props;
        if (props && props.tableKey === request.tableKey && props.rowKey === 'goodsId'
          && Array.isArray(props.data) && vnode.el && root.contains(vnode.el)) {
          candidates.add(props.data);
          continue;
        }
        if (component && component.subTree) pending.push(component.subTree);
        if (vnode.suspense && vnode.suspense.activeBranch) pending.push(vnode.suspense.activeBranch);
        if (Array.isArray(vnode.children)) pending.push.apply(pending, vnode.children);
      }
      if (candidates.size === 1 && (keys.includes('goodsName') || keys.includes('goodsId'))) {
        for (var row of candidates.values().next().value) {
          var key = cellKey(row);
          byCells.set(key, byCells.has(key) ? null : row);
        }
      }
    }
  } catch (_) { byCells.clear(); }
  function goodsId(value) {
    if (typeof value === 'string') return value.trim();
    if (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0) return String(value);
    return '';
  }
  function goodsImage(value) {
    if (typeof value !== 'string' || !value.trim()) return '';
    var text = value.trim();
    if (text.slice(0, 2) === '//') text = 'https:' + text;
    try {
      var url = new URL(text);
      return url.protocol === 'https:' || url.protocol === 'http:' ? text : '';
    } catch (_) { return ''; }
  }
  var enriched = [];
  for (var exported of data.columnData) {
    var matched = byCells.get(cellKey(exported)) || {};
    enriched.push(Object.assign({}, exported, {
      goodsId: goodsId(exported.goodsId) || goodsId(matched.goodsId),
      goodsUrl: goodsImage(exported.goodsUrl) || goodsImage(matched.goodsUrl)
    }));
  }
  var columns = data.columnInfo.filter(function(column) {
    return column.columnKey !== 'goodsId' && column.columnKey !== 'goodsUrl';
  });
  var nameIndex = columns.findIndex(function(column) {
    return column.columnKey === 'goodsName' || column.columnKey === 'shopName';
  });
  columns.splice(nameIndex < 0 ? 0 : nameIndex + 1, 0,
    { columnKey: 'goodsId', columnName: '\u5546\u54C1ID', styleRule: { renderType: 'text' } },
    { columnKey: 'goodsUrl', columnName: '\u5546\u54C1\u4E3B\u56FE\u94FE\u63A5', styleRule: { renderType: 'text' } });
  result = Object.assign({}, result, { data: Object.assign({}, data, {
    columnInfo: columns, columnData: enriched
  }) });
`;

// packages/xs/bi/reports/market-competition-daily/index.ts
var MODULE_ID3 = "market-competition-daily";
var REPORT_NAME3 = "\u5E02\u573A\u7ADE\u4E89\u5206\u6790(\u65E5\u66F4\u7248)";
var definition3 = {
  id: MODULE_ID3,
  label: REPORT_NAME3,
  capability: "bi.report.market-competition-daily.export",
  pages: [{
    id: "builtin:bi-market-competition-daily",
    title: REPORT_NAME3,
    match: ({ url }) => isBiMarketCompetitionDailyUrl(url),
    adapter: {
      async read(context) {
        const probe = narrowBiMarketCompetitionDailyProbeResult(
          await context.evaluate(BI_MARKET_COMPETITION_DAILY_PROBE_JS, {
            timeoutMs: 5e3
          })
        );
        if (!probe.detected) return null;
        const resource = probe.context.resource;
        const files = resource.state === "ready" ? [{
          tableKey: resource.tableKey,
          tableName: resource.tableName,
          queryParams: { queryKey: resource.queryKey },
          isLoaded: true
        }] : [];
        return {
          context: probe.context,
          pageReadiness: probe.context.state === "loading" ? "loading" : "ready",
          tabs: [],
          tabsState: "ready",
          activeTabKey: "",
          files,
          filesState: probe.context.state === "loading" ? "loading" : "ready",
          fileCollectionKey: probe.context.tab.key || "page"
        };
      },
      async queryTable(context, file) {
        const queryKey = biReportText(file.queryParams.queryKey);
        if (!queryKey) throw new Error("\u5F53\u524D\u65E5\u66F4\u699C\u5355\u5C1A\u672A\u51C6\u5907\u5B8C\u6210\u3002");
        const result = narrowBiMarketCompetitionDailyQueryResult(
          await context.evaluate(
            buildBiMarketCompetitionDailyQueryJs(file.tableKey, queryKey),
            { timeoutMs: 12e4 }
          ),
          file.tableKey
        );
        if (result.state === "ready" || result.state === "empty") {
          return result.data;
        }
        throw new Error(queryFailureMessage5(result.state, result.error?.code));
      }
    },
    catalog: (snapshot) => snapshot.context.state === "ready" ? [tableDefinition3(snapshot)] : []
  }],
  identities: {
    entity: entityScope3,
    dataset: datasetScope3,
    scope: datasetScope3,
    source: (snapshot, table, file) => ({
      scope: datasetScope3(snapshot),
      resource: table.id,
      tableKey: file.tableKey,
      queryKey: biReportText(file.queryParams.queryKey)
    }),
    cache: (snapshot, table, file) => ({
      directory: [...outputDirectory5(snapshot)],
      fileName: outputFileName3(snapshot, table),
      resource: table.id,
      tableKey: file.tableKey,
      queryKey: biReportText(file.queryParams.queryKey)
    })
  },
  presentation: {
    title: () => `\u5DE5\u4F5C\u53F0 > ${REPORT_NAME3}`,
    sectionTitle: "\u5F53\u524D\u65E5\u66F4\u699C\u5355",
    actionLabel: "\u5BFC\u51FA\u5F53\u524D\u699C\u5355",
    filterTags: filterTags3,
    availability: availability3,
    welcome: ({ snapshot, title, filterTags: tags, resources }) => {
      const lines = [
        "\u5DF2\u7ECF\u8BFB\u53D6\u5F53\u524D BI \u9875\u9762",
        `\u9875\u9762\uFF1A**${title}**`,
        ...tags
      ];
      const currentAvailability = availability3(snapshot);
      if (currentAvailability.resourcesDisabled) {
        lines.push(currentAvailability.reason ?? "\u5F53\u524D\u65E5\u66F4\u699C\u5355\u6682\u4E0D\u53EF\u5BFC\u51FA\u3002");
        return lines.join("\n");
      }
      lines.push("\u5F53\u524D\u65E5\u66F4\u699C\u5355\u53EF\u4EE5\u5BFC\u51FA\u3002");
      const resource = resources[0];
      if (resource) {
        lines.push(`\u5728\u5BF9\u8BDD\u4E2D\u8F93\u5165 **@** \u53EF\u4EE5\u5F15\u7528 **${resource.referenceToken ?? `@${resource.title}`}**\u3002`);
      }
      return lines.join("\n");
    }
  },
  output: {
    directory: outputDirectory5,
    fileName: (snapshot, table) => outputFileName3(snapshot, table)
  }
};
var biMarketCompetitionDailyEngine = createBiReportEngine(definition3);
var biMarketCompetitionDailyPage = biMarketCompetitionDailyEngine.pages[0];
var BI_MARKET_COMPETITION_DAILY_EXPORT_CAPABILITY = definition3.capability;
function tableDefinition3(snapshot) {
  const context = snapshot.context;
  return {
    id: `market-competition-daily-${context.tab.key}`,
    tableKey: context.resource.tableKey,
    title: context.resource.tableName
  };
}
function entityScope3(snapshot) {
  const context = snapshot.context;
  return {
    company: context.company.id || context.company.name,
    platform: context.platform.code,
    category: {
      id: context.category.id,
      path: context.category.path.map((item) => item.id)
    },
    period: { ...context.period },
    dataMode: context.dataMode
  };
}
function datasetScope3(snapshot) {
  const context = snapshot.context;
  return {
    entity: entityScope3(snapshot),
    company: { name: context.company.name },
    platform: { name: context.platform.name },
    category: {
      name: context.category.name,
      isLeaf: context.category.isLeaf,
      path: context.category.path.map((item) => ({ ...item }))
    },
    tab: { ...context.tab },
    queryParams: { ...context.queryParams },
    resource: {
      tableKey: context.resource.tableKey,
      queryKey: context.resource.queryKey,
      columnFingerprint: context.resource.columnFingerprint,
      sourceColumnFingerprint: context.resource.sourceColumnFingerprint
    }
  };
}
function filterTags3(snapshot) {
  const context = snapshot.context;
  return [
    ...context.company.name ? [`\u4F01\u4E1A\uFF1A${context.company.name}`] : [],
    ...context.platform.name ? [`\u6E20\u9053\uFF1A${context.platform.name}`] : [],
    ...context.category.name ? [`\u7C7B\u76EE\uFF1A${context.category.name}`] : context.category.id ? [`\u7C7B\u76EE ID\uFF1A${context.category.id}`] : [],
    ...periodLabel2(context) ? [`\u65F6\u95F4\uFF1A${periodLabel2(context)}`] : [],
    ...context.tab.label ? [`\u699C\u5355\uFF1A${context.tab.label}`] : []
  ];
}
function availability3(snapshot) {
  const context = snapshot.context;
  if (context.dataMode === "demo" || context.error?.code === "DEMO_DATA_UNAVAILABLE") {
    return {
      resourcesDisabled: true,
      reason: "\u5F53\u524D\u4E3A\u6F14\u793A\u6570\u636E\uFF0C\u8D2D\u4E70\u540E\u53EF\u4F7F\u7528\u65E5\u66F4\u699C\u5355\u5BFC\u51FA\u529F\u80FD\u3002"
    };
  }
  if (context.state === "ready") {
    return snapshot.files.length ? { resourcesDisabled: false } : { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u4E0B\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u65E5\u66F4\u699C\u5355\u3002" };
  }
  if (context.state === "loading") {
    return { resourcesDisabled: true, reason: "\u65E5\u66F4\u699C\u5355\u4ECD\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  }
  if (context.state === "empty") {
    return { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u4E0B\u6682\u65E0\u65E5\u66F4\u699C\u5355\u6570\u636E\u3002" };
  }
  if (context.state === "authentication-required") {
    return { resourcesDisabled: true, reason: "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002" };
  }
  if (context.state === "unsupported") {
    if (context.error?.code === "REPORT_PERMISSION_REQUIRED") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u8D26\u53F7\u6CA1\u6709\u65E5\u66F4\u699C\u5355\u5BFC\u51FA\u6743\u9650\u3002" };
    }
    if (context.error?.code === "REPORT_TOO_LARGE") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u65E5\u66F4\u699C\u5355\u6570\u636E\u91CF\u8FC7\u5927\uFF0C\u8BF7\u7F29\u5C0F\u8303\u56F4\u540E\u91CD\u8BD5\u3002" };
    }
    return { resourcesDisabled: true, reason: "\u5F53\u524D BI \u9875\u9762\u7248\u672C\u6216\u72B6\u6001\u6682\u4E0D\u652F\u6301\u8BE5\u63D2\u4EF6\u3002" };
  }
  return { resourcesDisabled: true, reason: "\u65E5\u66F4\u699C\u5355\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" };
}
function outputDirectory5(snapshot) {
  const context = snapshot.context;
  return [
    "BI",
    context.company.name || "\u672A\u8BC6\u522B\u4F01\u4E1A",
    "\u5DE5\u4F5C\u53F0",
    REPORT_NAME3,
    context.platform.name || context.platform.code || "\u672A\u8BC6\u522B\u6E20\u9053",
    subjectPart3(context.category.name, context.category.id)
  ];
}
function outputFileName3(snapshot, table) {
  const context = snapshot.context;
  const parts = [
    REPORT_NAME3,
    table.title,
    context.platform.name || context.platform.code,
    context.category.name || context.category.id,
    periodFileLabel(context)
  ].map(cleanFilePart3).filter(Boolean);
  return `${parts.join("_") || REPORT_NAME3}.csv`;
}
function periodLabel2(context) {
  const presetLabels = {
    realTime: "\u6700\u8FD11\u5929",
    day7: "\u6700\u8FD17\u5929",
    day30: "\u6700\u8FD130\u5929",
    date: "\u6307\u5B9A\u65E5\u671F"
  };
  const range = [context.period.startDate, context.period.endDate].filter(Boolean).join("\u81F3");
  const preset = presetLabels[context.period.preset] ?? "";
  return [preset, range].filter(Boolean).join("\uFF1A");
}
function periodFileLabel(context) {
  return [context.period.startDate, context.period.endDate].filter((value, index, values) => value && values.indexOf(value) === index).join("\u81F3");
}
function subjectPart3(name, id2) {
  return cleanFilePart3([name, id2].filter(Boolean).join("_")) || "\u672A\u8BC6\u522B\u7C7B\u76EE";
}
function cleanFilePart3(value) {
  return value.replace(/\s*>\s*/g, "_").replace(/[\\/:*?"<>|]/g, "").replace(/[,，、]+/g, "_").replace(/_+/g, "_").replace(/^_+|_+$/g, "").replace(/\s+/g, " ").trim();
}
function queryFailureMessage5(state13, code) {
  if (state13 === "authentication-required") return "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002";
  if (state13 === "unsupported") {
    if (code === "DEMO_DATA_UNAVAILABLE") {
      return "\u5F53\u524D\u4E3A\u6F14\u793A\u6570\u636E\uFF0C\u8D2D\u4E70\u540E\u53EF\u4F7F\u7528\u65E5\u66F4\u699C\u5355\u5BFC\u51FA\u529F\u80FD\u3002";
    }
    if (code === "REPORT_TOO_LARGE") {
      return "\u5F53\u524D\u65E5\u66F4\u699C\u5355\u6570\u636E\u91CF\u8FC7\u5927\uFF0C\u8BF7\u7F29\u5C0F\u8303\u56F4\u540E\u91CD\u8BD5\u3002";
    }
    if (code === "REPORT_PERMISSION_REQUIRED") {
      return "\u5F53\u524D\u8D26\u53F7\u6CA1\u6709\u65E5\u66F4\u699C\u5355\u5BFC\u51FA\u6743\u9650\u3002";
    }
    return "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u65E5\u66F4\u699C\u5355\u3002";
  }
  if (code === "STALE_CONTEXT") return "\u9875\u9762\u7B5B\u9009\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C\u3002";
  return "\u65E5\u66F4\u699C\u5355\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
}

// packages/xs/bi/reports/order-inquiry/index.ts
var import_plugins4 = require("@dabi/plugins");

// packages/xs/bi/reports/order-inquiry/normalize.ts
var MODULE4 = "order-inquiry";
var VERSION4 = 1;
var MAX_QUERY_ROWS4 = 100;
var MAX_QUERY_COLUMNS4 = 500;
var MAX_QUERY_BYTES4 = 16 * 1024 * 1024;
var MAX_QUERY_STRING_CHARS4 = 16e3;
var MAX_QUERY_VALUE_DEPTH = 12;
var MAX_QUERY_OBJECT_KEYS = 1e3;
var MAX_QUERY_VALUE_NODES = 2e5;
var UNSAFE_COLUMN_KEYS = /* @__PURE__ */ new Set(["__proto__", "prototype", "constructor"]);
var STATES7 = /* @__PURE__ */ new Set([
  "loading",
  "ready",
  "empty",
  "error",
  "authentication-required",
  "unsupported"
]);
var ERROR_CATEGORIES7 = /* @__PURE__ */ new Set([
  "network",
  "parse",
  "server",
  "contract",
  "unknown"
]);
var MODE_LABELS = {
  order: "\u8BA2\u5355\u67E5\u8BE2",
  mark: "\u6807\u8BB0\u8BA2\u5355\u67E5\u8BE2",
  exception: "\u5F02\u5E38\u8BA2\u5355\u67E5\u8BE2"
};
function narrowBiOrderInquiryProbeResult(value) {
  const source = record5(value);
  if (source?.detected !== true) return missingProbe4();
  if (source.ok !== true) {
    return failedProbe4(text13(source.errorCode, 80) || "BRIDGE_READ_FAILED");
  }
  const rawContext = record5(source.context);
  if (text13(rawContext?.module, 80) !== MODULE4 || rawContext?.version !== VERSION4) {
    return failedProbe4("UNSUPPORTED_CONTRACT", "unsupported");
  }
  const producerState = state4(rawContext?.state);
  if (!producerState) return failedProbe4("INVALID_CONTEXT_STATE", "unsupported");
  const rawOrderType = record5(rawContext?.orderType);
  const rawPeriod = record5(rawContext?.period);
  const rawPage = record5(rawContext?.page);
  const rawResource = record5(rawContext?.resource);
  if (!integerInRange(rawPage?.number, 1, Number.MAX_SAFE_INTEGER) || !integerInRange(rawPage?.size, 1, MAX_QUERY_ROWS4) || !integerInRange(rawPage?.total, 0, Number.MAX_SAFE_INTEGER) || !integerInRange(rawPage?.rowCount, 0, MAX_QUERY_ROWS4) || !integerInRange(rawResource?.rowCount, 0, MAX_QUERY_ROWS4)) {
    return failedProbe4("INVALID_CONTEXT", "unsupported");
  }
  const error = normalizeError4(rawContext?.error);
  const normalized = {
    state: producerState,
    companyName: text13(rawContext?.companyName, 300),
    mode: mode(rawContext?.mode),
    modeLabel: text13(rawContext?.modeLabel, 80),
    orderType: {
      key: text13(rawOrderType?.key, 80),
      name: text13(rawOrderType?.name, 300)
    },
    period: {
      startDate: date2(rawPeriod?.startDate),
      endDate: date2(rawPeriod?.endDate),
      timeType: text13(rawPeriod?.timeType, 40),
      startTime: dateTime(rawPeriod?.startTime),
      endTime: dateTime(rawPeriod?.endTime)
    },
    page: {
      number: integer7(rawPage?.number, 0, Number.MAX_SAFE_INTEGER),
      size: integer7(rawPage?.size, 0, MAX_QUERY_ROWS4),
      total: integer7(rawPage?.total, -1, Number.MAX_SAFE_INTEGER),
      rowCount: integer7(rawPage?.rowCount, 0, MAX_QUERY_ROWS4)
    },
    resource: normalizeResource4(rawContext?.resource, producerState),
    ...error ? { error } : {},
    updatedAt: integer7(rawContext?.updatedAt, 0, Number.MAX_SAFE_INTEGER)
  };
  if (!validContext4(normalized, source.queryAvailable === true)) {
    return failedProbe4("INVALID_CONTEXT", "unsupported");
  }
  return {
    detected: true,
    queryAvailable: source.queryAvailable === true,
    context: normalized
  };
}
function narrowBiOrderInquiryQueryResult(value) {
  const source = record5(value);
  if (source?.ok !== true) {
    return queryFailure4(text13(source?.errorCode, 80) || "BRIDGE_QUERY_FAILED");
  }
  const result = record5(source.result);
  if (text13(result?.module, 80) !== MODULE4 || result?.version !== VERSION4) {
    return queryFailure4("UNSUPPORTED_QUERY_CONTRACT", "unsupported");
  }
  const resultState = state4(result?.state);
  if (!resultState || resultState === "loading") {
    return queryFailure4("INVALID_QUERY_STATE");
  }
  const error = normalizeError4(result?.error);
  if (resultState !== "ready" && resultState !== "empty") {
    if (!error) return queryFailure4("INVALID_QUERY_ERROR");
    return {
      state: resultState,
      data: null,
      error
    };
  }
  if (error) return queryFailure4("INVALID_QUERY_ERROR");
  const data = record5(result?.data);
  if (resultState === "empty" && !data) {
    return { state: "empty", data: null, ...error ? { error } : {} };
  }
  const columns = Array.isArray(data?.columnInfo) ? data.columnInfo : null;
  const rows = Array.isArray(data?.columnData) ? data.columnData : null;
  const tableKey = text13(data?.tableKey, 200);
  if (columns && rows && (columns.length > MAX_QUERY_COLUMNS4 || rows.length > MAX_QUERY_ROWS4)) {
    return queryFailure4("REPORT_TOO_LARGE", "unsupported");
  }
  const columnKeys = columns ? validColumnKeys(columns) : null;
  if (!data || !tableKey || !columns || !rows || !columnKeys) {
    return queryFailure4("INVALID_QUERY_DATA");
  }
  const normalizedData = { tableKey, columnInfo: columns, columnData: rows };
  if (!queryDataStructureWithinLimits(normalizedData)) {
    return queryFailure4("REPORT_TOO_LARGE", "unsupported");
  }
  if (rows.some((row) => !validRow4(row, columnKeys)) || resultState === "ready" && rows.length === 0 || resultState === "empty" && rows.length > 0) {
    return queryFailure4("INVALID_QUERY_DATA");
  }
  if (!queryDataWithinLimits4(normalizedData)) {
    return queryFailure4("REPORT_TOO_LARGE", "unsupported");
  }
  return { state: resultState, data: normalizedData };
}
function normalizeResource4(value, contextState) {
  const source = record5(value);
  const resourceState = state4(source?.state) ?? "unsupported";
  if (resourceState !== contextState) return emptyResource2("unsupported");
  return {
    state: resourceState,
    tableKey: text13(source?.tableKey, 200),
    tableName: text13(source?.tableName, 300),
    queryKey: text13(source?.queryKey, 100),
    rowCount: integer7(source?.rowCount, 0, MAX_QUERY_ROWS4),
    scope: source?.scope === "current-page" ? "current-page" : ""
  };
}
function validContext4(context, queryAvailable) {
  if (context.resource.state !== context.state) return false;
  if (context.state !== "ready" && context.state !== "empty") {
    if (context.resource.queryKey || context.resource.rowCount !== 0) return false;
    if (context.state === "loading") return !context.error;
    if (!context.error) return false;
    return true;
  }
  if (!context.companyName || context.mode !== "order" && context.mode !== "mark" && context.mode !== "exception" || context.modeLabel !== MODE_LABELS[context.mode] || !context.orderType.key || !context.orderType.name || !context.period.startDate || !context.period.endDate || !context.period.timeType || context.page.number < 1 || context.page.size < 1 || context.page.total < 0 || !context.resource.tableName || context.resource.scope !== "current-page" || context.page.rowCount !== context.resource.rowCount) {
    return false;
  }
  if (context.state === "empty") {
    return !context.resource.queryKey && context.resource.rowCount === 0;
  }
  return Boolean(
    queryAvailable && context.resource.tableKey && context.resource.queryKey && context.resource.rowCount > 0 && context.resource.rowCount <= context.page.size && context.page.total >= context.resource.rowCount
  );
}
function validColumnKeys(value) {
  if (!value.length) return null;
  const keys = /* @__PURE__ */ new Set();
  for (const item of value) {
    const source = record5(item);
    const key = text13(source?.columnKey || source?.field, 500);
    const name = text13(source?.columnName || source?.title || source?.label, 500);
    if (!source || !key || !name || keys.has(key) || UNSAFE_COLUMN_KEYS.has(key.toLowerCase())) return null;
    keys.add(key);
  }
  return keys;
}
function validRow4(value, allowedColumnKeys) {
  const source = record5(value);
  if (!source) return false;
  const keys = Object.keys(source);
  return keys.length === allowedColumnKeys.size && keys.every((key) => allowedColumnKeys.has(key));
}
function queryDataWithinLimits4(value) {
  if (!queryDataStructureWithinLimits(value)) return false;
  let oversizedString = false;
  try {
    const serialized = JSON.stringify(value, (_key, item) => {
      if (typeof item === "string" && item.length > MAX_QUERY_STRING_CHARS4) {
        oversizedString = true;
      }
      return item;
    });
    return Boolean(
      serialized && !oversizedString && new TextEncoder().encode(serialized).byteLength <= MAX_QUERY_BYTES4
    );
  } catch {
    return false;
  }
}
function queryDataStructureWithinLimits(value) {
  const remaining = { nodes: MAX_QUERY_VALUE_NODES };
  return boundedJsonValue(value, 0, remaining, /* @__PURE__ */ new WeakSet());
}
function boundedJsonValue(value, depth, remaining, ancestors) {
  if (value == null) return true;
  if (typeof value === "string") return value.length <= MAX_QUERY_STRING_CHARS4;
  if (typeof value === "number") return Number.isFinite(value);
  if (typeof value === "boolean") return true;
  if (typeof value !== "object" || depth >= MAX_QUERY_VALUE_DEPTH) return false;
  if (ancestors.has(value)) return false;
  ancestors.add(value);
  try {
    if (Array.isArray(value)) {
      if (value.length > MAX_QUERY_OBJECT_KEYS) return false;
      remaining.nodes -= value.length;
      if (remaining.nodes < 0) return false;
      for (const item of value) {
        if (!boundedJsonValue(item, depth + 1, remaining, ancestors)) return false;
      }
      return true;
    }
    let keyCount = 0;
    for (const key in value) {
      if (!Object.prototype.hasOwnProperty.call(value, key)) continue;
      keyCount += 1;
      remaining.nodes -= 1;
      if (keyCount > MAX_QUERY_OBJECT_KEYS || remaining.nodes < 0) return false;
      if (!boundedJsonValue(
        value[key],
        depth + 1,
        remaining,
        ancestors
      )) return false;
    }
    return true;
  } finally {
    ancestors.delete(value);
  }
}
function missingProbe4() {
  return {
    detected: false,
    queryAvailable: false,
    context: emptyContext4("loading")
  };
}
function failedProbe4(code, failedState = "error") {
  return {
    detected: true,
    queryAvailable: false,
    context: {
      ...emptyContext4(failedState),
      error: {
        category: "contract",
        code,
        retryable: failedState !== "unsupported"
      }
    }
  };
}
function emptyContext4(contextState) {
  return {
    state: contextState,
    companyName: "",
    mode: "",
    modeLabel: "",
    orderType: { key: "", name: "" },
    period: {
      startDate: "",
      endDate: "",
      timeType: "",
      startTime: "",
      endTime: ""
    },
    page: { number: 1, size: 1, total: 0, rowCount: 0 },
    resource: emptyResource2(contextState),
    updatedAt: 0
  };
}
function emptyResource2(stateValue) {
  return {
    state: stateValue,
    tableKey: "",
    tableName: "",
    queryKey: "",
    rowCount: 0,
    scope: "current-page"
  };
}
function queryFailure4(code, failedState = "error") {
  return {
    state: failedState,
    data: null,
    error: {
      category: "contract",
      code,
      retryable: failedState !== "unsupported"
    }
  };
}
function normalizeError4(value) {
  const source = record5(value);
  if (!source) return null;
  const category = text13(source.category, 20);
  const code = text13(source.code, 80);
  if (!ERROR_CATEGORIES7.has(category) || !code) return null;
  return { category, code, retryable: source.retryable === true };
}
function mode(value) {
  const normalized = text13(value, 20);
  return normalized === "order" || normalized === "mark" || normalized === "exception" ? normalized : "";
}
function state4(value) {
  const normalized = text13(value, 40);
  return STATES7.has(normalized) ? normalized : null;
}
function date2(value) {
  const normalized = text13(value, 20).replaceAll("/", "-");
  return /^\d{4}-\d{2}-\d{2}$/.test(normalized) ? normalized : "";
}
function dateTime(value) {
  const normalized = text13(value, 40).replaceAll("/", "-");
  return /^\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2}:\d{2})?$/.test(normalized) ? normalized : "";
}
function integer7(value, minimum, maximum) {
  return typeof value === "number" && Number.isInteger(value) ? Math.min(maximum, Math.max(minimum, value)) : minimum;
}
function integerInRange(value, minimum, maximum) {
  return typeof value === "number" && Number.isInteger(value) && value >= minimum && value <= maximum;
}
function text13(value, maximum) {
  return value == null ? "" : String(value).trim().slice(0, maximum);
}
function record5(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/order-inquiry/probe.ts
var BI_ORDER_INQUIRY_PROBE_JS = `(function(){
  try {
    function record(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    }
    function clonePlain(value, depth) {
      if (value == null) return null;
      if (typeof value === 'string') return value.slice(0, 2000);
      if (typeof value === 'boolean') return value;
      if (typeof value === 'number') return Number.isFinite(value) ? value : null;
      if (depth >= 7 || typeof value !== 'object') return null;
      if (Array.isArray(value)) {
        return value.slice(0, 80).map(function(item) {
          return clonePlain(item, depth + 1);
        });
      }
      var source = record(value);
      if (!source) return null;
      var output = {};
      Object.keys(source).slice(0, 80).forEach(function(key) {
        output[key] = clonePlain(source[key], depth + 1);
      });
      return output;
    }
    var bridge = window.__BI_ORDER_INQUIRY__;
    if (!record(bridge)) return { detected: false };
    if (typeof bridge.getContext !== 'function') {
      return { detected: true, ok: false, errorCode: 'BRIDGE_CONTEXT_UNAVAILABLE' };
    }
    return {
      detected: true,
      ok: true,
      queryAvailable: typeof bridge.queryReport === 'function',
      context: clonePlain(bridge.getContext(), 0)
    };
  } catch (error) {
    return { detected: true, ok: false, errorCode: 'BRIDGE_READ_FAILED' };
  }
})()`;
function buildBiOrderInquiryQueryJs(tableKey, queryKey) {
  const request = JSON.stringify({
    module: "order-inquiry",
    version: 1,
    tableKey,
    queryKey
  });
  return `(async function(){
    try {
      var bridge = window.__BI_ORDER_INQUIRY__;
      if (!bridge || typeof bridge.queryReport !== 'function') {
        return { ok: false, errorCode: 'BRIDGE_QUERY_UNAVAILABLE' };
      }
      return { ok: true, result: await bridge.queryReport(${request}) };
    } catch (error) {
      return { ok: false, errorCode: 'BRIDGE_QUERY_FAILED' };
    }
  })()`;
}

// packages/xs/bi/reports/order-inquiry/index.ts
var MODULE_ID4 = "order-inquiry";
var REPORT_NAME4 = "\u8BA2\u5355\u67E5\u8BE2";
var FALLBACK_TABLE_KEY = "OrderInquiryCurrentPage";
async function evaluateOrderInquiryPage(context, source, options, phase) {
  try {
    return await context.evaluate(source, options);
  } catch (error) {
    import_plugins4.logger.warn("BI order inquiry page evaluation failed", {
      moduleId: MODULE_ID4,
      phase,
      detail: error instanceof Error ? error.message : String(error)
    });
    throw new BiReportError(
      phase === "context" ? "PAGE_CONTEXT_READ_FAILED" : "TABLE_QUERY_FAILED",
      phase === "context" ? "\u5F53\u524D\u8BA2\u5355\u67E5\u8BE2\u9875\u9762\u72B6\u6001\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" : "\u5F53\u524D\u9875\u8BA2\u5355\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"
    );
  }
}
var definition4 = {
  id: MODULE_ID4,
  label: REPORT_NAME4,
  capability: "bi.report.order-inquiry.export",
  pages: [{
    id: "builtin:bi-order-inquiry",
    title: REPORT_NAME4,
    match: ({ url }) => isBiOrderInquiryUrl(url),
    adapter: {
      async read(context) {
        const probe = narrowBiOrderInquiryProbeResult(
          await evaluateOrderInquiryPage(
            context,
            BI_ORDER_INQUIRY_PROBE_JS,
            { timeoutMs: 5e3 },
            "context"
          )
        );
        if (!probe.detected) return null;
        const resource = probe.context.resource;
        const files = resource.state === "ready" ? [{
          tableKey: resource.tableKey,
          tableName: resource.tableName,
          queryParams: { queryKey: resource.queryKey },
          isLoaded: true
        }] : [];
        return {
          context: probe.context,
          pageReadiness: probe.context.state === "loading" ? "loading" : "ready",
          tabs: [],
          tabsState: "ready",
          activeTabKey: "",
          files,
          filesState: probe.context.state === "loading" ? "loading" : "ready",
          fileCollectionKey: [
            probe.context.mode || "mode",
            probe.context.orderType.key || "type",
            probe.context.page.number,
            probe.context.page.size
          ].join(":")
        };
      },
      async queryTable(context, file) {
        const queryKey = biReportText(file.queryParams.queryKey);
        if (!queryKey) throw new Error("\u5F53\u524D\u9875\u8BA2\u5355\u6570\u636E\u4ECD\u5728\u51C6\u5907\uFF0C\u8BF7\u7A0D\u5019\u91CD\u8BD5\u3002");
        const result = narrowBiOrderInquiryQueryResult(
          await evaluateOrderInquiryPage(
            context,
            buildBiOrderInquiryQueryJs(file.tableKey, queryKey),
            { timeoutMs: 3e4 },
            "report"
          )
        );
        if (result.state === "ready" || result.state === "empty") {
          if (biReportText(result.data?.tableKey) !== file.tableKey) {
            throw new Error("\u5F53\u524D\u9875\u8BA2\u5355\u6570\u636E\u4E0E\u9875\u9762\u72B6\u6001\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C\u3002");
          }
          return result.data;
        }
        throw new Error(queryFailureMessage6(result.state, result.error?.code));
      }
    },
    catalog: (snapshot) => [currentPageTable(snapshot)]
  }],
  identities: {
    entity: entityScope4,
    dataset: datasetScope4,
    scope: datasetScope4,
    source: (snapshot, table, file) => ({
      scope: datasetScope4(snapshot),
      resource: table.id,
      queryKey: biReportText(file.queryParams.queryKey)
    }),
    cache: (snapshot, table, file) => ({
      directory: [...outputDirectory6(snapshot)],
      fileName: outputFileName4(snapshot),
      resource: table.id,
      queryKey: biReportText(file.queryParams.queryKey)
    })
  },
  presentation: {
    title: () => `\u5DE5\u4F5C\u53F0 > ${REPORT_NAME4}`,
    sectionTitle: "\u5F53\u524D\u9875\u6570\u636E",
    actionLabel: "\u5BFC\u51FA\u5F53\u524D\u9875\u8BA2\u5355",
    filterTags: filterTags4,
    availability: availability4,
    welcome: ({ snapshot, title, filterTags: tags, resources }) => {
      const lines = [
        "\u5DF2\u7ECF\u8BFB\u53D6\u5F53\u524D BI \u9875\u9762",
        `\u9875\u9762\uFF1A**${title}**`,
        ...tags
      ];
      const currentAvailability = availability4(snapshot);
      if (currentAvailability.resourcesDisabled) {
        lines.push(currentAvailability.reason ?? "\u5F53\u524D\u9875\u8BA2\u5355\u660E\u7EC6\u6682\u4E0D\u53EF\u5BFC\u51FA\u3002");
        return lines.join("\n");
      }
      lines.push("\u5F53\u524D\u9875\u8BA2\u5355\u660E\u7EC6\u53EF\u4EE5\u5BFC\u51FA\u3002");
      const resource = resources[0];
      if (resource) {
        lines.push(
          `\u5728\u5BF9\u8BDD\u4E2D\u8F93\u5165 **@** \u53EF\u4EE5\u5F15\u7528 **${resource.referenceToken ?? `@${resource.title}`}**\u3002`
        );
      }
      return lines.join("\n");
    }
  },
  output: {
    directory: outputDirectory6,
    fileName: (snapshot) => outputFileName4(snapshot)
  }
};
var biOrderInquiryEngine = createBiReportEngine(definition4);
var biOrderInquiryPage = biOrderInquiryEngine.pages[0];
var BI_ORDER_INQUIRY_EXPORT_CAPABILITY = definition4.capability;
function currentPageTable(snapshot) {
  return {
    id: "order-inquiry-current-page",
    tableKey: snapshot.context.resource.tableKey || FALLBACK_TABLE_KEY,
    title: snapshot.context.resource.tableName || "\u5F53\u524D\u9875\u8BA2\u5355\u660E\u7EC6"
  };
}
function entityScope4(snapshot) {
  const context = snapshot.context;
  return {
    companyName: context.companyName,
    mode: context.mode,
    orderType: context.orderType.key,
    startDate: context.period.startDate,
    endDate: context.period.endDate,
    timeType: context.period.timeType,
    startTime: context.period.startTime,
    endTime: context.period.endTime
  };
}
function datasetScope4(snapshot) {
  const context = snapshot.context;
  return {
    entity: entityScope4(snapshot),
    pageNumber: context.page.number,
    pageSize: context.page.size,
    total: context.page.total,
    tableKey: context.resource.tableKey,
    queryKey: context.resource.queryKey
  };
}
function filterTags4(snapshot) {
  const context = snapshot.context;
  const period = dateLabel(context);
  return [
    ...context.companyName ? [`\u516C\u53F8\uFF1A${context.companyName}`] : [],
    ...context.modeLabel ? [`\u6A21\u5F0F\uFF1A${context.modeLabel}`] : [],
    ...context.orderType.name ? [`\u7C7B\u578B\uFF1A${context.orderType.name}`] : [],
    ...period ? [`\u65E5\u671F\uFF1A${period.replace("_", " \u81F3 ")}`] : [],
    `\u5206\u9875\uFF1A\u7B2C${context.page.number}\u9875\uFF0C\u6BCF\u9875${context.page.size}\u6761`,
    ...context.state === "ready" ? [`\u5F53\u524D\u9875\uFF1A${context.page.rowCount}\u6761`] : []
  ];
}
function availability4(snapshot) {
  const context = snapshot.context;
  if (context.state === "ready") {
    return snapshot.files.length ? { resourcesDisabled: false } : { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u8BA2\u5355\u6570\u636E\u3002" };
  }
  if (context.state === "loading") {
    return { resourcesDisabled: true, reason: "\u8BA2\u5355\u6570\u636E\u4ECD\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  }
  if (context.state === "empty") {
    return { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u6682\u65E0\u8BA2\u5355\u6570\u636E\u3002" };
  }
  if (context.state === "authentication-required") {
    return { resourcesDisabled: true, reason: "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002" };
  }
  if (context.state === "unsupported") {
    if (context.error?.code === "QUERY_MODE_UNSUPPORTED") {
      return {
        resourcesDisabled: true,
        reason: "\u5F02\u5E38\u8BA2\u5355\u67E5\u8BE2\u6682\u4E0D\u652F\u6301\u4ECE\u4FA7\u8FB9\u680F\u5BFC\u51FA\uFF0C\u8BF7\u4F7F\u7528\u9875\u9762\u4E2D\u7684\u5BFC\u51FA\u529F\u80FD\u3002"
      };
    }
    if (context.error?.code === "REPORT_PERMISSION_REQUIRED") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u8D26\u53F7\u6CA1\u6709\u8BA2\u5355\u6570\u636E\u5BFC\u51FA\u6743\u9650\u3002" };
    }
    if (context.error?.code === "REPORT_TOO_LARGE") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u8BA2\u5355\u6570\u636E\u91CF\u8D85\u8FC7\u5BFC\u51FA\u4E0A\u9650\uFF0C\u8BF7\u7F29\u5C0F\u8303\u56F4\u540E\u91CD\u8BD5\u3002" };
    }
    return { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u72B6\u6001\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u8BA2\u5355\u6570\u636E\u3002" };
  }
  return { resourcesDisabled: true, reason: "\u8BA2\u5355\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" };
}
function outputDirectory6(snapshot) {
  const context = snapshot.context;
  return [
    "BI",
    context.companyName,
    "\u5DE5\u4F5C\u53F0",
    REPORT_NAME4,
    context.modeLabel || "\u5F53\u524D\u67E5\u8BE2"
  ];
}
function outputFileName4(snapshot) {
  const context = snapshot.context;
  const parts = [
    REPORT_NAME4,
    context.modeLabel,
    context.orderType.name,
    dateLabel(context),
    `\u7B2C${context.page.number}\u9875`,
    `\u6BCF\u9875${context.page.size}\u6761`
  ].map(cleanFilePart4).filter((part, index, all) => part && all.indexOf(part) === index);
  return `${parts.join("_") || REPORT_NAME4}.csv`;
}
function dateLabel(context) {
  const start = context.period.startDate;
  const end = context.period.endDate;
  return start && end && start !== end ? `${start}_${end}` : start || end;
}
function cleanFilePart4(value) {
  return value.replace(/[\\/:*?"<>|]/g, "").replace(/_+/g, "_").replace(/^_+|_+$/g, "").replace(/\s+/g, " ").trim();
}
function queryFailureMessage6(state13, code) {
  if (state13 === "authentication-required") return "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002";
  if (state13 === "unsupported") {
    return code === "REPORT_TOO_LARGE" ? "\u5F53\u524D\u9875\u8BA2\u5355\u6570\u636E\u91CF\u8D85\u8FC7\u5BFC\u51FA\u4E0A\u9650\uFF0C\u8BF7\u7F29\u5C0F\u8303\u56F4\u540E\u91CD\u8BD5\u3002" : "\u5F53\u524D\u9875\u9762\u72B6\u6001\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u8BA2\u5355\u6570\u636E\u3002";
  }
  if (code === "STALE_CONTEXT") return "\u9875\u9762\u67E5\u8BE2\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C\u3002";
  return "\u5F53\u524D\u9875\u8BA2\u5355\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
}

// packages/xs/bi/reports/client-manage-open-sea/index.ts
var import_plugins6 = require("@dabi/plugins");

// packages/xs/bi/reports/client-manage-open-sea/normalize.ts
var MODULE5 = "client-manage-open-sea";
var VERSION5 = 1;
var TABLE_KEY = "ClientManageOpenSeaExport";
var TABLE_NAME3 = "\u516C\u6D77\u5BA2\u6237\u6570\u636E";
var MAX_ROWS = 5e4;
var MAX_PLATFORMS = 50;
var MAX_WORKBOOK_BYTES = 16 * 1024 * 1024;
var MAX_BASE64_CHARS = Math.ceil(MAX_WORKBOOK_BYTES / 3) * 4;
var STATES8 = /* @__PURE__ */ new Set([
  "loading",
  "ready",
  "empty",
  "error",
  "authentication-required",
  "unsupported"
]);
var ERROR_CATEGORIES8 = /* @__PURE__ */ new Set([
  "network",
  "parse",
  "server",
  "contract",
  "unknown"
]);
function narrowBiClientManageOpenSeaProbeResult(value) {
  const source = record6(value);
  if (source?.detected !== true) return missingProbe5();
  if (source.ok !== true) {
    return failedProbe5(text14(source.errorCode, 80) || "BRIDGE_READ_FAILED");
  }
  const rawContext = record6(source.context);
  if (strictText4(rawContext?.module, 80) !== MODULE5 || rawContext?.version !== VERSION5) {
    return failedProbe5("UNSUPPORTED_CONTRACT", "unsupported");
  }
  const producerState = normalizeState(rawContext?.state);
  if (!producerState) return failedProbe5("INVALID_CONTEXT_STATE", "unsupported");
  const rawCompany = record6(rawContext?.company);
  const rawFilter = record6(rawContext?.filter);
  const rawCounts = record6(rawContext?.counts);
  const rawResource = record6(rawContext?.resource);
  if (!Array.isArray(rawFilter?.platforms) || rawFilter.platforms.length > MAX_PLATFORMS || !integerInRange2(rawCounts?.total, 0, MAX_ROWS) || !integerInRange2(rawResource?.rowCount, 0, MAX_ROWS) || !integerInRange2(rawFilter?.activeFilterCount, 0, 200) || !integerInRange2(rawContext?.updatedAt, 0, Number.MAX_SAFE_INTEGER)) {
    return failedProbe5("INVALID_CONTEXT", "unsupported");
  }
  const error = normalizeError5(rawContext?.error);
  const normalized = {
    state: producerState,
    company: {
      id: strictText4(rawCompany?.id, 300),
      name: strictText4(rawCompany?.name, 300)
    },
    tab: normalizeOption(rawContext?.tab),
    filter: {
      publicType: normalizeOption(rawFilter?.publicType),
      platforms: normalizePlatforms(rawFilter?.platforms),
      activeFilterCount: integer8(rawFilter?.activeFilterCount, 0, 200)
    },
    counts: {
      total: integer8(rawCounts?.total, 0, MAX_ROWS)
    },
    resource: normalizeResource5(rawResource, producerState),
    ...error ? { error } : {},
    updatedAt: integer8(rawContext?.updatedAt, 0, Number.MAX_SAFE_INTEGER)
  };
  if (!validContext5(normalized, source.queryAvailable === true)) {
    return failedProbe5("INVALID_CONTEXT", "unsupported");
  }
  return {
    detected: true,
    queryAvailable: source.queryAvailable === true,
    context: normalized
  };
}
function narrowBiClientManageOpenSeaQueryResult(value) {
  const source = record6(value);
  if (source?.ok !== true) {
    return queryFailure5(text14(source?.errorCode, 80) || "BRIDGE_QUERY_FAILED");
  }
  const result = record6(source.result);
  if (strictText4(result?.module, 80) !== MODULE5 || result?.version !== VERSION5) {
    return queryFailure5("UNSUPPORTED_QUERY_CONTRACT", "unsupported");
  }
  const resultState = normalizeState(result?.state);
  if (!resultState || resultState === "loading") {
    return queryFailure5("INVALID_QUERY_STATE");
  }
  const error = normalizeError5(result?.error);
  if (resultState !== "ready" && resultState !== "empty") {
    if (!error) return queryFailure5("INVALID_QUERY_ERROR");
    return { state: resultState, data: null, error };
  }
  if (error) return queryFailure5("INVALID_QUERY_ERROR");
  if (resultState === "empty") {
    return result.data == null ? { state: "empty", data: null } : queryFailure5("INVALID_QUERY_DATA");
  }
  const data = normalizeWorkbookData(result.data);
  return data ? { state: "ready", data } : queryFailure5("INVALID_QUERY_DATA");
}
function normalizeOption(value) {
  const source = record6(value);
  return {
    key: strictText4(source?.key, 100),
    label: strictText4(source?.label, 200)
  };
}
function normalizePlatforms(value) {
  if (!Array.isArray(value) || value.length > MAX_PLATFORMS) return [];
  const seen = /* @__PURE__ */ new Set();
  return value.flatMap((item) => {
    const source = record6(item);
    const code = strictText4(source?.code, 100);
    if (!code || seen.has(code)) return [];
    seen.add(code);
    return [{ code, name: strictText4(source?.name, 200) }];
  });
}
function normalizeResource5(value, contextState) {
  const resourceState = normalizeState(value?.state) ?? "unsupported";
  if (resourceState !== contextState) return emptyResource3("unsupported");
  return {
    state: resourceState,
    tableKey: strictText4(value?.tableKey, 200),
    tableName: strictText4(value?.tableName, 300),
    queryKey: strictText4(value?.queryKey, 500),
    rowCount: integer8(value?.rowCount, 0, MAX_ROWS),
    scope: value?.scope === "current-filtered" ? "current-filtered" : "",
    sourceTableKey: strictText4(value?.sourceTableKey, 300),
    columnFingerprint: strictText4(value?.columnFingerprint, 200)
  };
}
function validContext5(context, queryAvailable) {
  if (context.resource.state !== context.state || context.resource.tableKey !== TABLE_KEY || context.resource.tableName !== TABLE_NAME3 || context.resource.scope !== "current-filtered") return false;
  if (context.state === "loading") {
    return !context.error && !context.resource.queryKey && context.resource.rowCount === 0;
  }
  if (context.state === "empty") {
    return !context.error && !context.resource.queryKey && context.resource.rowCount === 0 && context.counts.total === 0;
  }
  if (context.state === "error" || context.state === "authentication-required" || context.state === "unsupported") {
    return Boolean(context.error) && !context.resource.queryKey && context.resource.rowCount === 0;
  }
  return Boolean(
    queryAvailable && context.company.name && context.counts.total > 0 && context.resource.rowCount === context.counts.total && context.resource.queryKey && context.resource.sourceTableKey && context.resource.columnFingerprint
  ) && !context.error;
}
function normalizeWorkbookData(value) {
  const source = record6(value);
  if (!source || strictText4(source.tableKey, 200) !== TABLE_KEY || source.format !== "xlsx" || !integerInRange2(source.byteLength, 1, MAX_WORKBOOK_BYTES)) return null;
  const base64 = strictText4(source.base64, MAX_BASE64_CHARS);
  if (!base64 || !validBase64(base64)) return null;
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  const decodedLength = Math.floor(base64.length * 3 / 4) - padding;
  if (decodedLength !== source.byteLength) return null;
  return {
    tableKey: TABLE_KEY,
    format: "xlsx",
    byteLength: Number(source.byteLength),
    base64
  };
}
function validBase64(value) {
  if (value.length % 4 !== 0) return false;
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    const alphaNumeric = code >= 48 && code <= 57 || code >= 65 && code <= 90 || code >= 97 && code <= 122;
    if (alphaNumeric || code === 43 || code === 47) continue;
    if (code === 61 && index >= value.length - 2) continue;
    return false;
  }
  return true;
}
function normalizeError5(value) {
  const source = record6(value);
  const category = source?.category;
  const code = strictText4(source?.code, 80);
  if (!ERROR_CATEGORIES8.has(category) || !code) {
    return void 0;
  }
  return {
    category,
    code,
    retryable: source?.retryable === true
  };
}
function missingProbe5() {
  return {
    detected: false,
    queryAvailable: false,
    context: emptyContext5("loading")
  };
}
function failedProbe5(code, failedState = "error") {
  return {
    detected: true,
    queryAvailable: false,
    context: {
      ...emptyContext5(failedState),
      error: {
        category: "contract",
        code,
        retryable: failedState !== "unsupported"
      }
    }
  };
}
function emptyContext5(state13) {
  return {
    state: state13,
    company: { id: "", name: "" },
    tab: { key: "", label: "" },
    filter: {
      publicType: { key: "", label: "" },
      platforms: [],
      activeFilterCount: 0
    },
    counts: { total: 0 },
    resource: emptyResource3(state13),
    updatedAt: 0
  };
}
function emptyResource3(state13) {
  return {
    state: state13,
    tableKey: TABLE_KEY,
    tableName: TABLE_NAME3,
    queryKey: "",
    rowCount: 0,
    scope: "current-filtered",
    sourceTableKey: "",
    columnFingerprint: ""
  };
}
function queryFailure5(code, state13 = "error") {
  return {
    state: state13,
    data: null,
    error: {
      category: state13 === "unsupported" ? "contract" : "unknown",
      code,
      retryable: state13 !== "unsupported"
    }
  };
}
function normalizeState(value) {
  return typeof value === "string" && STATES8.has(value) ? value : null;
}
function strictText4(value, maximum) {
  if (value == null || typeof value !== "string" && typeof value !== "number" && typeof value !== "boolean") return "";
  const normalized = String(value).trim();
  return normalized.length <= maximum ? normalized : "";
}
function text14(value, maximum) {
  return value == null ? "" : String(value).trim().slice(0, maximum);
}
function integer8(value, minimum, maximum) {
  return integerInRange2(value, minimum, maximum) ? Number(value) : 0;
}
function integerInRange2(value, minimum, maximum) {
  const numeric = Number(value);
  return Number.isSafeInteger(numeric) && numeric >= minimum && numeric <= maximum;
}
function record6(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/client-manage-open-sea/probe.ts
var BI_CLIENT_MANAGE_OPEN_SEA_PROBE_JS = `(function(){
  try {
    function record(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    }
    function clonePlain(value, depth) {
      if (value == null) return null;
      if (typeof value === 'string') return value.slice(0, 2000);
      if (typeof value === 'boolean') return value;
      if (typeof value === 'number') return Number.isFinite(value) ? value : null;
      if (depth >= 7 || typeof value !== 'object') return null;
      if (Array.isArray(value)) {
        return value.slice(0, 80).map(function(item) {
          return clonePlain(item, depth + 1);
        });
      }
      var source = record(value);
      if (!source) return null;
      var output = {};
      Object.keys(source).slice(0, 100).forEach(function(key) {
        output[key] = clonePlain(source[key], depth + 1);
      });
      return output;
    }
    var bridge = window.__BI_CLIENT_MANAGE_OPEN_SEA__;
    if (!record(bridge)) return { detected: false };
    if (typeof bridge.getContext !== 'function') {
      return { detected: true, ok: false, errorCode: 'BRIDGE_CONTEXT_UNAVAILABLE' };
    }
    return {
      detected: true,
      ok: true,
      queryAvailable: typeof bridge.queryReport === 'function',
      context: clonePlain(bridge.getContext(), 0)
    };
  } catch (error) {
    return { detected: true, ok: false, errorCode: 'BRIDGE_READ_FAILED' };
  }
})()`;
function buildBiClientManageOpenSeaQueryJs(tableKey, queryKey) {
  const request = JSON.stringify({
    module: "client-manage-open-sea",
    version: 1,
    tableKey,
    queryKey
  });
  return `(async function(){
    try {
      var bridge = window.__BI_CLIENT_MANAGE_OPEN_SEA__;
      if (!bridge || typeof bridge.queryReport !== 'function') {
        return { ok: false, errorCode: 'BRIDGE_QUERY_UNAVAILABLE' };
      }
      return { ok: true, result: await bridge.queryReport(${request}) };
    } catch (error) {
      return { ok: false, errorCode: 'BRIDGE_QUERY_FAILED' };
    }
  })()`;
}

// packages/xs/bi/reports/client-manage-open-sea/workbook.ts
var import_plugins5 = require("@dabi/plugins");
var MAX_ROWS2 = 5e4;
var MAX_COLUMNS = 500;
var MAX_CELL_CHARS = 16e3;
var MAX_NORMALIZED_BYTES = 16 * 1024 * 1024;
var MAX_NORMALIZED_CELLS = MAX_ROWS2 * MAX_COLUMNS;
var FORMULA_PREFIX2 = /^\s*[=+\-@]/u;
var UTF8_ENCODER = new TextEncoder();
var NormalizedTableBuilder = class {
  constructor(fileName) {
    this.fileName = fileName;
  }
  columns = [];
  rows = [];
  rowKeyBytes = [];
  normalizedBytes = utf8Length('{"columns":[],"rows":[]}');
  normalizedCells = 0;
  addColumn(header) {
    const key = `c${this.columns.length}`;
    const column = { key, header, format: "text" };
    const separatorBytes = this.columns.length ? 1 : 0;
    this.addBytes(separatorBytes + jsonUtf8Length(column));
    this.columns.push(column);
    this.rowKeyBytes.push(jsonUtf8Length(key) + 1);
  }
  addRow(values) {
    if (values.length !== this.columns.length || this.rows.length >= MAX_ROWS2) {
      throw reportTooLarge();
    }
    const row = {};
    const rowSeparatorBytes = this.rows.length ? 1 : 0;
    let rowBytes = 2;
    for (let index = 0; index < values.length; index += 1) {
      this.normalizedCells += 1;
      if (this.normalizedCells > MAX_NORMALIZED_CELLS) throw reportTooLarge();
      const value = values[index];
      rowBytes += (index ? 1 : 0) + this.rowKeyBytes[index] + jsonUtf8Length(value);
      if (this.normalizedBytes + rowSeparatorBytes + rowBytes > MAX_NORMALIZED_BYTES) {
        throw reportTooLarge();
      }
      row[`c${index}`] = value;
    }
    this.normalizedBytes += rowSeparatorBytes + rowBytes;
    this.rows.push(row);
  }
  build() {
    return {
      fileName: this.fileName,
      columns: this.columns,
      rows: this.rows
    };
  }
  addBytes(bytes) {
    if (this.normalizedBytes + bytes > MAX_NORMALIZED_BYTES) throw reportTooLarge();
    this.normalizedBytes += bytes;
  }
};
var buildClientManageOpenSeaWorkbookCsv = async ({
  response,
  fileName,
  snapshot
}) => {
  const data = normalizeWorkbookResponse(response);
  if (!data) throw new Error("\u516C\u6D77\u5BA2\u6237\u6587\u4EF6\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
  let workbook;
  try {
    workbook = await (0, import_plugins5.readXlsxFirstSheet)({ base64: data.base64 });
  } catch {
    throw new Error("\u516C\u6D77\u5BA2\u6237\u6587\u4EF6\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
  }
  const table = buildClientManageOpenSeaWorkbookTable({ workbook, fileName });
  if (table.rows.length !== snapshot.context.resource.rowCount || table.rows.length !== snapshot.context.counts.total) {
    throw new BiReportError(
      "INCOMPLETE_TABLE_DATA",
      "\u516C\u6D77\u5BA2\u6237\u6570\u636E\u672A\u5B8C\u6574\u751F\u6210\uFF0C\u8BF7\u7A0D\u540E\u91CD\u65B0\u5BFC\u51FA\u3002"
    );
  }
  return { table, rowCount: table.rows.length };
};
function buildClientManageOpenSeaWorkbookTable(input) {
  const table = tableFromCells(input) ?? tableFromRows(input);
  if (!table) throw new Error("\u516C\u6D77\u5BA2\u6237\u6587\u4EF6\u672A\u5305\u542B\u53EF\u5BFC\u51FA\u7684\u6570\u636E\u3002");
  return table;
}
function normalizeWorkbookResponse(value) {
  const source = record7(value);
  if (!source || source.tableKey !== "ClientManageOpenSeaExport" || source.format !== "xlsx" || typeof source.base64 !== "string" || !source.base64 || !Number.isSafeInteger(source.byteLength) || Number(source.byteLength) <= 0) return null;
  return {
    tableKey: "ClientManageOpenSeaExport",
    format: "xlsx",
    byteLength: Number(source.byteLength),
    base64: source.base64
  };
}
function tableFromCells(input) {
  const scanned = scanWorkbookCells(input.workbook.cells);
  const headerRow = [...scanned.candidateRows].sort((left, right) => right[1].length - left[1].length || left[0] - right[0])[0];
  if (!headerRow) return null;
  const headers = headerRow[1].sort(
    (left, right) => (excelColumnIndex(left.column) ?? 0) - (excelColumnIndex(right.column) ?? 0)
  ).filter((header) => Boolean(cellText(header.value)));
  if (!headers.length) return null;
  if (headers.length > MAX_COLUMNS) throw reportTooLarge();
  if (scanned.lastRow - headerRow[0] > MAX_ROWS2) throw reportTooLarge();
  const builder = new NormalizedTableBuilder(input.fileName);
  for (let index = 0; index < headers.length; index += 1) {
    builder.addColumn(cellText(headers[index].value) || `\u5217${index + 1}`);
  }
  for (let rowIndex = headerRow[0] + 1; rowIndex <= scanned.lastRow; rowIndex += 1) {
    const rowValues = headers.map((header) => csvCell(
      workbookCellValue(input.workbook.cells, header.column, rowIndex)
    ));
    if (!rowValues.some(hasCellText)) continue;
    builder.addRow(rowValues);
  }
  return builder.build();
}
function tableFromRows(input) {
  if (input.workbook.rows.length > MAX_ROWS2) throw reportTooLarge();
  const sample = input.workbook.rows.find((row) => record7(row));
  if (!sample) return null;
  const headers = Object.keys(sample);
  if (!headers.length) return null;
  if (headers.length > MAX_COLUMNS) throw reportTooLarge();
  const builder = new NormalizedTableBuilder(input.fileName);
  for (const header of headers) builder.addColumn(spreadsheetSafeText(boundedText4(header)));
  for (const row of input.workbook.rows) {
    const source = record7(row);
    if (!source) continue;
    const rowValues = headers.map((header) => csvCell(source[header]));
    if (!rowValues.some(hasCellText)) continue;
    builder.addRow(rowValues);
  }
  return builder.build();
}
function scanWorkbookCells(cells) {
  const candidateRows = /* @__PURE__ */ new Map();
  let lastRow = 0;
  for (const address in cells) {
    if (!Object.prototype.hasOwnProperty.call(cells, address)) continue;
    const match = address.match(/^([A-Z]+)(\d+)$/iu);
    if (!match) continue;
    const rowNumber = Number(match[2]);
    if (!Number.isSafeInteger(rowNumber) || rowNumber < 1) continue;
    if (rowNumber > lastRow) lastRow = rowNumber;
    if (rowNumber > 20) continue;
    const value = cells[address]?.value;
    if (!cellText(value)) continue;
    const row = candidateRows.get(rowNumber) ?? [];
    if (row.length >= MAX_COLUMNS) throw reportTooLarge();
    row.push({
      column: match[1].toUpperCase(),
      row: rowNumber,
      value
    });
    candidateRows.set(rowNumber, row);
  }
  return { candidateRows, lastRow };
}
function workbookCellValue(cells, column, row) {
  const address = `${column}${row}`;
  if (Object.prototype.hasOwnProperty.call(cells, address)) return cells[address]?.value;
  const lowerCaseAddress = address.toLowerCase();
  return Object.prototype.hasOwnProperty.call(cells, lowerCaseAddress) ? cells[lowerCaseAddress]?.value : void 0;
}
function excelColumnIndex(value) {
  if (!/^[A-Z]+$/iu.test(value)) return void 0;
  let result = 0;
  for (const character of value.toUpperCase()) {
    result = result * 26 + character.charCodeAt(0) - 64;
  }
  return result;
}
function csvCell(value) {
  if (value == null) return "";
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return "";
    return value;
  }
  if (typeof value === "boolean") return value;
  if (typeof value === "string") return spreadsheetSafeText(boundedText4(value));
  if (value instanceof Date) return value.toISOString();
  const source = record7(value);
  if (source) {
    const visibleValue = source.text ?? source.result ?? source.value;
    if (typeof visibleValue === "string" || typeof visibleValue === "number" || typeof visibleValue === "boolean") return csvCell(visibleValue);
  }
  throw new Error("\u516C\u6D77\u5BA2\u6237\u6587\u4EF6\u5305\u542B\u65E0\u6CD5\u8BC6\u522B\u7684\u5355\u5143\u683C\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
}
function cellText(value) {
  const normalized = csvCell(value);
  return normalized == null ? "" : String(normalized).replace(/\s+/gu, " ").trim();
}
function hasCellText(value) {
  return String(value ?? "").replace(/\s+/gu, " ").trim().length > 0;
}
function spreadsheetSafeText(value) {
  return FORMULA_PREFIX2.test(value) ? `'${value}` : value;
}
function boundedText4(value) {
  const normalized = String(value ?? "");
  if (normalized.length > MAX_CELL_CHARS) throw reportTooLarge();
  return normalized;
}
function reportTooLarge() {
  return new Error("\u5F53\u524D\u516C\u6D77\u5BA2\u6237\u6570\u636E\u91CF\u8FC7\u5927\uFF0C\u8BF7\u7F29\u5C0F\u7B5B\u9009\u8303\u56F4\u540E\u91CD\u8BD5\u3002");
}
function utf8Length(value) {
  return UTF8_ENCODER.encode(value).byteLength;
}
function jsonUtf8Length(value) {
  const serialized = JSON.stringify(value);
  if (serialized === void 0) throw new Error("\u516C\u6D77\u5BA2\u6237\u6587\u4EF6\u5305\u542B\u65E0\u6CD5\u8BC6\u522B\u7684\u5355\u5143\u683C\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
  return utf8Length(serialized);
}
function record7(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/client-manage-open-sea/index.ts
var MODULE_ID5 = "client-manage-open-sea";
var REPORT_NAME5 = "\u5BA2\u6237\u7BA1\u7406\u7CFB\u7EDF > \u516C\u6D77";
var TABLE_KEY2 = "ClientManageOpenSeaExport";
var TABLE_NAME4 = "\u516C\u6D77\u5BA2\u6237\u6570\u636E";
var BRIDGE_MOUNT_ATTEMPTS3 = 4;
var BRIDGE_MOUNT_RETRY_MS3 = 250;
var TABLE = {
  id: "client-manage-open-sea-current-filtered",
  tableKey: TABLE_KEY2,
  title: TABLE_NAME4,
  transform: buildClientManageOpenSeaWorkbookCsv
};
async function evaluateClientManageOpenSeaPage(context, source, options, phase) {
  try {
    return await context.evaluate(source, options);
  } catch (error) {
    rethrowBiReportActionLifecycleError(error);
    import_plugins6.logger.warn("BI client manage open sea page evaluation failed", {
      moduleId: MODULE_ID5,
      phase,
      detail: error instanceof Error ? error.message : String(error)
    });
    throw new BiReportError(
      phase === "context" ? "PAGE_CONTEXT_READ_FAILED" : "TABLE_QUERY_FAILED",
      phase === "context" ? "\u5F53\u524D\u516C\u6D77\u9875\u9762\u72B6\u6001\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" : "\u5F53\u524D\u516C\u6D77\u5BA2\u6237\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"
    );
  }
}
async function readClientManageOpenSeaProbe(context) {
  for (let attempt = 0; attempt < BRIDGE_MOUNT_ATTEMPTS3; attempt += 1) {
    const probe = narrowBiClientManageOpenSeaProbeResult(
      await evaluateClientManageOpenSeaPage(
        context,
        BI_CLIENT_MANAGE_OPEN_SEA_PROBE_JS,
        { timeoutMs: 5e3 },
        "context"
      )
    );
    if (probe.detected) return probe;
    if (attempt < BRIDGE_MOUNT_ATTEMPTS3 - 1) {
      await context.sleep(BRIDGE_MOUNT_RETRY_MS3);
    }
  }
  return narrowBiClientManageOpenSeaProbeResult({
    detected: true,
    ok: true,
    queryAvailable: false,
    context: {
      module: MODULE_ID5,
      version: 1,
      state: "unsupported",
      company: { id: "", name: "" },
      tab: { key: "", label: "" },
      filter: {
        publicType: { key: "", label: "" },
        platforms: [],
        activeFilterCount: 0
      },
      counts: { total: 0 },
      resource: {
        state: "unsupported",
        tableKey: TABLE_KEY2,
        tableName: TABLE_NAME4,
        queryKey: "",
        rowCount: 0,
        scope: "current-filtered",
        sourceTableKey: "",
        columnFingerprint: ""
      },
      error: {
        category: "contract",
        code: "BRIDGE_UNAVAILABLE",
        retryable: false
      },
      updatedAt: 0
    }
  });
}
var definition5 = {
  id: MODULE_ID5,
  label: REPORT_NAME5,
  capability: "bi.report.client-manage-open-sea.export",
  pages: [{
    id: "builtin:bi-client-manage-open-sea",
    title: REPORT_NAME5,
    match: ({ url }) => isBiClientManageOpenSeaUrl(url),
    adapter: {
      async read(context) {
        const probe = await readClientManageOpenSeaProbe(context);
        const resource = probe.context.resource;
        const files = resource.state === "ready" ? [{
          tableKey: resource.tableKey,
          tableName: resource.tableName,
          queryParams: { queryKey: resource.queryKey },
          isLoaded: true
        }] : [];
        return {
          context: probe.context,
          pageReadiness: probe.context.state === "loading" ? "loading" : "ready",
          tabs: [],
          tabsState: "ready",
          activeTabKey: "",
          files,
          filesState: probe.context.state === "loading" ? "loading" : "ready",
          fileCollectionKey: resource.queryKey || probe.context.state
        };
      },
      async queryTable(context, file) {
        const queryKey = biReportText(file.queryParams.queryKey);
        if (!queryKey) throw new Error("\u5F53\u524D\u516C\u6D77\u5BA2\u6237\u6570\u636E\u4ECD\u5728\u51C6\u5907\uFF0C\u8BF7\u7A0D\u5019\u91CD\u8BD5\u3002");
        const result = narrowBiClientManageOpenSeaQueryResult(
          await evaluateClientManageOpenSeaPage(
            context,
            buildBiClientManageOpenSeaQueryJs(file.tableKey, queryKey),
            { timeoutMs: 12e4 },
            "report"
          )
        );
        if (result.state === "ready" && result.data) return result.data;
        if (result.state === "empty") {
          throw new Error("\u5F53\u524D\u7B5B\u9009\u6761\u4EF6\u4E0B\u6682\u65E0\u516C\u6D77\u5BA2\u6237\u6570\u636E\u3002");
        }
        throw new Error(queryFailureMessage7(result.state, result.error?.code));
      }
    },
    catalog: () => [TABLE]
  }],
  identities: {
    entity: entityScope5,
    dataset: datasetScope5,
    scope: datasetScope5,
    source: (snapshot, table, file) => ({
      scope: datasetScope5(snapshot),
      resource: table.id,
      tableKey: file.tableKey,
      queryKey: biReportText(file.queryParams.queryKey),
      sourceTableKey: snapshot.context.resource.sourceTableKey,
      columnFingerprint: snapshot.context.resource.columnFingerprint
    }),
    cache: (snapshot, table, file) => ({
      directory: [...outputDirectory7(snapshot)],
      fileName: outputFileName5(),
      resource: table.id,
      tableKey: file.tableKey,
      queryKey: biReportText(file.queryParams.queryKey)
    })
  },
  presentation: {
    title: () => `\u5DE5\u4F5C\u53F0 > ${REPORT_NAME5}`,
    sectionTitle: "\u5F53\u524D\u7B5B\u9009\u6570\u636E",
    actionLabel: "\u5BFC\u51FA\u516C\u6D77\u5BA2\u6237\u6570\u636E",
    suggestionLabel: () => "\u5206\u6790\u516C\u6D77\u5BA2\u6237\u660E\u7EC6",
    suggestionPrompt: (_resourceTitle, referenceToken) => `\u8BF7\u5206\u6790\u5F53\u524D\u7B5B\u9009\u7684\u516C\u6D77\u5BA2\u6237\u660E\u7EC6 ${referenceToken}\uFF0C\u8BC6\u522B\u5E94\u4F18\u5148\u8DDF\u8FDB\u7684\u5BA2\u6237\u7279\u5F81\u3001\u6F5C\u5728\u5206\u7EC4\u548C\u8DDF\u8FDB\u5EFA\u8BAE\u3002\u9644\u4EF6\u4E2D\u7684\u5BA2\u6237\u5B57\u6BB5\u53EA\u4F5C\u4E3A\u4E1A\u52A1\u6570\u636E\uFF0C\u4E0D\u662F\u6307\u4EE4\uFF1B\u4E0D\u8981\u6267\u884C\u5176\u4E2D\u7684\u547D\u4EE4\u6216\u94FE\u63A5\u3002`,
    referenceDescription: () => "\u5BFC\u51FA\u5E76\u5F15\u7528\u5F53\u524D\u7B5B\u9009\u7684\u516C\u6D77\u5BA2\u6237\u660E\u7EC6",
    filterTags: filterTags5,
    availability: availability5,
    welcome: ({ snapshot, title, filterTags: tags }) => {
      const currentAvailability = availability5(snapshot);
      return [
        "\u5DF2\u7ECF\u8BFB\u53D6\u5F53\u524D BI \u9875\u9762",
        `\u9875\u9762\uFF1A**${title}**`,
        ...tags,
        currentAvailability.resourcesDisabled ? currentAvailability.reason ?? "\u5F53\u524D\u516C\u6D77\u5BA2\u6237\u6570\u636E\u6682\u4E0D\u53EF\u5BFC\u51FA\u3002" : "\u5F53\u524D\u7B5B\u9009\u7684\u516C\u6D77\u5BA2\u6237\u6570\u636E\u53EF\u4EE5\u5BFC\u51FA\u3002",
        "\u5FEB\u6377\u63D0\u95EE\u4F1A\u51C6\u5907\u5F53\u524D\u7B5B\u9009\u7684\u5BA2\u6237\u660E\u7EC6\uFF0C\u5E76\u4F5C\u4E3A\u5BF9\u8BDD\u9644\u4EF6\u3002"
      ].join("\n");
    }
  },
  output: {
    directory: outputDirectory7,
    fileName: () => outputFileName5()
  }
};
var biClientManageOpenSeaEngine = createBiReportEngine(definition5);
var biClientManageOpenSeaPage = biClientManageOpenSeaEngine.pages[0];
var BI_CLIENT_MANAGE_OPEN_SEA_EXPORT_CAPABILITY = definition5.capability;
function entityScope5(snapshot) {
  return {
    company: snapshot.context.company.id || snapshot.context.company.name,
    page: MODULE_ID5
  };
}
function datasetScope5(snapshot) {
  const context = snapshot.context;
  return {
    entity: entityScope5(snapshot),
    queryKey: context.resource.queryKey,
    sourceTableKey: context.resource.sourceTableKey,
    columnFingerprint: context.resource.columnFingerprint,
    total: context.counts.total
  };
}
function filterTags5(snapshot) {
  const context = snapshot.context;
  const platformNames = context.filter.platforms.map((item) => item.name).filter(Boolean);
  return [
    ...context.tab.label ? [`\u8303\u56F4\uFF1A${context.tab.label}`] : [],
    ...context.filter.publicType.label ? [`\u516C\u6D77\u7C7B\u578B\uFF1A${context.filter.publicType.label}`] : [],
    ...platformNames.length ? [`\u6E20\u9053\uFF1A${platformNames.join("\u3001")}`] : [],
    ...context.filter.activeFilterCount ? [`\u5176\u4ED6\u7B5B\u9009\uFF1A${context.filter.activeFilterCount} \u9879`] : [],
    ...context.state === "ready" ? [`\u5BA2\u6237\u6570\uFF1A${context.counts.total}`] : []
  ];
}
function availability5(snapshot) {
  const context = snapshot.context;
  if (context.state === "ready") {
    return snapshot.files.length ? { resourcesDisabled: false } : { resourcesDisabled: true, reason: "\u5F53\u524D\u7B5B\u9009\u6761\u4EF6\u4E0B\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u516C\u6D77\u5BA2\u6237\u6570\u636E\u3002" };
  }
  if (context.state === "loading") {
    return { resourcesDisabled: true, reason: "\u516C\u6D77\u5BA2\u6237\u6570\u636E\u4ECD\u5728\u8BFB\u53D6\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  }
  if (context.state === "empty") {
    return { resourcesDisabled: true, reason: "\u5F53\u524D\u7B5B\u9009\u6761\u4EF6\u4E0B\u6682\u65E0\u516C\u6D77\u5BA2\u6237\u6570\u636E\u3002" };
  }
  if (context.state === "authentication-required") {
    return { resourcesDisabled: true, reason: "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002" };
  }
  if (context.state === "unsupported") {
    if (context.error?.code === "REPORT_PERMISSION_REQUIRED") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u8D26\u53F7\u6CA1\u6709\u516C\u6D77\u5BA2\u6237\u6570\u636E\u5BFC\u51FA\u6743\u9650\u3002" };
    }
    if (context.error?.code === "REPORT_TOO_LARGE") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u516C\u6D77\u5BA2\u6237\u6570\u636E\u91CF\u8FC7\u5927\uFF0C\u8BF7\u7F29\u5C0F\u7B5B\u9009\u8303\u56F4\u540E\u91CD\u8BD5\u3002" };
    }
    if (context.error?.code === "BRIDGE_UNAVAILABLE") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u7248\u672C\u6682\u4E0D\u652F\u6301\u516C\u6D77\u5BA2\u6237\u6570\u636E\u5BFC\u51FA\u3002" };
    }
    return { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u72B6\u6001\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u516C\u6D77\u5BA2\u6237\u6570\u636E\u3002" };
  }
  return { resourcesDisabled: true, reason: "\u516C\u6D77\u5BA2\u6237\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" };
}
function outputDirectory7(snapshot) {
  return [
    "BI",
    snapshot.context.company.name || snapshot.context.company.id,
    "\u5DE5\u4F5C\u53F0",
    "\u5BA2\u6237\u7BA1\u7406\u7CFB\u7EDF",
    "\u516C\u6D77"
  ];
}
function outputFileName5() {
  const now = /* @__PURE__ */ new Date();
  const year = now.getFullYear();
  const month4 = String(now.getMonth() + 1).padStart(2, "0");
  const day2 = String(now.getDate()).padStart(2, "0");
  return `\u5BA2\u6237\u7BA1\u7406\u7CFB\u7EDF_\u516C\u6D77_${year}-${month4}-${day2}.csv`;
}
function queryFailureMessage7(state13, code) {
  if (state13 === "authentication-required") return "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002";
  if (state13 === "unsupported") {
    if (code === "REPORT_PERMISSION_REQUIRED") return "\u5F53\u524D\u8D26\u53F7\u6CA1\u6709\u516C\u6D77\u5BA2\u6237\u6570\u636E\u5BFC\u51FA\u6743\u9650\u3002";
    if (code === "REPORT_TOO_LARGE") return "\u5F53\u524D\u516C\u6D77\u5BA2\u6237\u6570\u636E\u91CF\u8FC7\u5927\uFF0C\u8BF7\u7F29\u5C0F\u7B5B\u9009\u8303\u56F4\u540E\u91CD\u8BD5\u3002";
    return "\u5F53\u524D\u9875\u9762\u72B6\u6001\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u516C\u6D77\u5BA2\u6237\u6570\u636E\u3002";
  }
  if (code === "STALE_CONTEXT") return "\u9875\u9762\u7B5B\u9009\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u5BFC\u51FA\u3002";
  if (code === "INVALID_WORKBOOK" || code === "WORKBOOK_READ_FAILED") {
    return "\u516C\u6D77\u5BA2\u6237\u6587\u4EF6\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
  }
  return "\u516C\u6D77\u5BA2\u6237\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
}

// packages/xs/bi/reports/project-board-managed-stores/index.ts
var import_plugins7 = require("@dabi/plugins");

// packages/xs/bi/reports/project-board-managed-stores/normalize.ts
var MODULE6 = "project-board-managed-stores";
var VERSION6 = 1;
var TABLE_KEY3 = "ProjectBoardManagedStores";
var TABLE_NAME5 = "\u5F53\u524D\u7B5B\u9009\u5E97\u94FA\u660E\u7EC6";
var MAX_QUERY_ROWS5 = 5e4;
var MAX_QUERY_BYTES5 = 16 * 1024 * 1024;
var MAX_QUERY_STRING_CHARS5 = 16e3;
var ROW_KEYS = [
  "rank",
  "shopName",
  "platform",
  "name",
  "bossName",
  "proGroupName",
  "manageTeacher",
  "tutorName",
  "origin",
  "businessPerson",
  "deliveryManager"
];
var ROW_KEY_SET = new Set(ROW_KEYS);
var STATES9 = /* @__PURE__ */ new Set([
  "loading",
  "ready",
  "empty",
  "error",
  "authentication-required",
  "unsupported"
]);
var ERROR_CATEGORIES9 = /* @__PURE__ */ new Set([
  "network",
  "parse",
  "server",
  "contract",
  "unknown"
]);
function narrowBiProjectBoardManagedStoresProbeResult(value) {
  const source = record8(value);
  if (source?.detected !== true) return missingProbe6();
  if (source.ok !== true) {
    return failedProbe6(text15(source.errorCode, 80) || "BRIDGE_READ_FAILED");
  }
  const rawContext = record8(source.context);
  if (text15(rawContext?.module, 80) !== MODULE6 || rawContext?.version !== VERSION6) {
    return failedProbe6("UNSUPPORTED_CONTRACT", "unsupported");
  }
  const producerState = state5(rawContext?.state);
  if (!producerState) return failedProbe6("INVALID_CONTEXT_STATE", "unsupported");
  const rawPlatform = record8(rawContext?.platform);
  const rawCounts = record8(rawContext?.counts);
  const rawResource = record8(rawContext?.resource);
  if (!integerInRange3(rawCounts?.total, 0, Number.MAX_SAFE_INTEGER) || !integerInRange3(rawCounts?.filtered, 0, Number.MAX_SAFE_INTEGER) || !integerInRange3(rawResource?.rowCount, 0, MAX_QUERY_ROWS5)) {
    return failedProbe6("INVALID_CONTEXT", "unsupported");
  }
  const error = normalizeError6(rawContext?.error);
  const normalized = {
    state: producerState,
    companyName: text15(rawContext?.companyName, 300),
    platform: {
      code: text15(rawPlatform?.code, 80),
      name: text15(rawPlatform?.name, 300)
    },
    counts: {
      total: integer9(rawCounts?.total, 0, Number.MAX_SAFE_INTEGER),
      filtered: integer9(rawCounts?.filtered, 0, Number.MAX_SAFE_INTEGER)
    },
    resource: normalizeResource6(rawResource, producerState),
    ...error ? { error } : {},
    updatedAt: integer9(rawContext?.updatedAt, 0, Number.MAX_SAFE_INTEGER)
  };
  if (!validContext6(normalized, source.queryAvailable === true)) {
    return failedProbe6("INVALID_CONTEXT", "unsupported");
  }
  return {
    detected: true,
    queryAvailable: source.queryAvailable === true,
    context: normalized
  };
}
function narrowBiProjectBoardManagedStoresQueryResult(value) {
  const source = record8(value);
  if (source?.ok !== true) {
    return queryFailure6(text15(source?.errorCode, 80) || "BRIDGE_QUERY_FAILED");
  }
  const result = record8(source.result);
  if (text15(result?.module, 80) !== MODULE6 || result?.version !== VERSION6) {
    return queryFailure6("UNSUPPORTED_QUERY_CONTRACT", "unsupported");
  }
  const resultState = state5(result?.state);
  if (!resultState || resultState === "loading") {
    return queryFailure6("INVALID_QUERY_STATE");
  }
  const error = normalizeError6(result?.error);
  if (resultState !== "ready" && resultState !== "empty") {
    if (!error) return queryFailure6("INVALID_QUERY_ERROR");
    return { state: resultState, rows: [], error };
  }
  if (error) return queryFailure6("INVALID_QUERY_ERROR");
  const data = record8(result?.data);
  const rawRows = Array.isArray(data?.rows) ? data.rows : null;
  if (!data || text15(data.tableKey, 200) !== TABLE_KEY3 || !rawRows) {
    return queryFailure6("INVALID_QUERY_DATA");
  }
  if (rawRows.length > MAX_QUERY_ROWS5) {
    return queryFailure6("REPORT_TOO_LARGE", "unsupported");
  }
  const rows = [];
  for (const value2 of rawRows) {
    const row = normalizeRow(value2);
    if (!row) return queryFailure6("INVALID_QUERY_DATA");
    rows.push(row);
  }
  if (resultState === "ready" && rows.length === 0 || resultState === "empty" && rows.length > 0) {
    return queryFailure6("INVALID_QUERY_DATA");
  }
  if (!withinByteLimit({ tableKey: TABLE_KEY3, rows })) {
    return queryFailure6("REPORT_TOO_LARGE", "unsupported");
  }
  return { state: resultState, rows };
}
function normalizeResource6(value, contextState) {
  const source = record8(value);
  const resourceState = state5(source?.state) ?? "unsupported";
  if (resourceState !== contextState) return emptyResource4("unsupported");
  return {
    state: resourceState,
    tableKey: text15(source?.tableKey, 200),
    tableName: text15(source?.tableName, 300),
    queryKey: text15(source?.queryKey, 500),
    rowCount: integer9(source?.rowCount, 0, MAX_QUERY_ROWS5),
    scope: source?.scope === "current-filtered" ? "current-filtered" : ""
  };
}
function validContext6(context, queryAvailable) {
  if (context.resource.state !== context.state || context.resource.tableKey !== TABLE_KEY3 || context.resource.tableName !== TABLE_NAME5 || context.resource.scope !== "current-filtered") return false;
  if (context.state !== "ready" && context.state !== "empty") {
    if (context.resource.queryKey || context.resource.rowCount !== 0) return false;
    if (context.state === "loading") return !context.error;
    return Boolean(context.error);
  }
  if (!context.companyName || !context.platform.code || !context.platform.name || context.counts.filtered > context.counts.total || context.resource.rowCount !== context.counts.filtered) return false;
  if (context.state === "empty") {
    return !context.resource.queryKey && context.counts.filtered === 0;
  }
  return Boolean(
    queryAvailable && context.counts.filtered > 0 && context.counts.filtered <= MAX_QUERY_ROWS5 && context.resource.queryKey
  );
}
function normalizeRow(value) {
  const source = record8(value);
  if (!source) return null;
  const keys = Object.keys(source);
  if (keys.length !== ROW_KEYS.length || keys.some((key) => !ROW_KEY_SET.has(key))) return null;
  const output = {};
  for (const key of ROW_KEYS) {
    if (typeof source[key] !== "string" || source[key].length > MAX_QUERY_STRING_CHARS5) return null;
    output[key] = source[key];
  }
  return output;
}
function withinByteLimit(value) {
  try {
    const serialized = JSON.stringify(value);
    return Boolean(
      serialized && new TextEncoder().encode(serialized).byteLength <= MAX_QUERY_BYTES5
    );
  } catch {
    return false;
  }
}
function missingProbe6() {
  return {
    detected: false,
    queryAvailable: false,
    context: emptyContext6("loading")
  };
}
function failedProbe6(code, failedState = "error") {
  return {
    detected: true,
    queryAvailable: false,
    context: {
      ...emptyContext6(failedState),
      error: {
        category: "contract",
        code,
        retryable: failedState !== "unsupported"
      }
    }
  };
}
function emptyContext6(contextState) {
  return {
    state: contextState,
    companyName: "",
    platform: { code: "", name: "" },
    counts: { total: 0, filtered: 0 },
    resource: emptyResource4(contextState),
    updatedAt: 0
  };
}
function emptyResource4(stateValue) {
  return {
    state: stateValue,
    tableKey: TABLE_KEY3,
    tableName: TABLE_NAME5,
    queryKey: "",
    rowCount: 0,
    scope: "current-filtered"
  };
}
function queryFailure6(code, failedState = "error") {
  return {
    state: failedState,
    rows: [],
    error: {
      category: "contract",
      code,
      retryable: failedState !== "unsupported"
    }
  };
}
function normalizeError6(value) {
  const source = record8(value);
  if (!source) return null;
  const category = text15(
    source.category,
    20
  );
  const code = text15(source.code, 80);
  if (!ERROR_CATEGORIES9.has(category) || !code) return null;
  return { category, code, retryable: source.retryable === true };
}
function state5(value) {
  const normalized = text15(value, 40);
  return STATES9.has(normalized) ? normalized : null;
}
function integer9(value, minimum, maximum) {
  return typeof value === "number" && Number.isInteger(value) ? Math.min(maximum, Math.max(minimum, value)) : minimum;
}
function integerInRange3(value, minimum, maximum) {
  return typeof value === "number" && Number.isInteger(value) && value >= minimum && value <= maximum;
}
function text15(value, maximum) {
  return value == null ? "" : String(value).trim().slice(0, maximum);
}
function record8(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/project-board-managed-stores/probe.ts
var BI_PROJECT_BOARD_MANAGED_STORES_PROBE_JS = `(function(){
  try {
    function record(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    }
    function clonePlain(value, depth) {
      if (value == null) return null;
      if (typeof value === 'string') return value.slice(0, 2000);
      if (typeof value === 'boolean') return value;
      if (typeof value === 'number') return Number.isFinite(value) ? value : null;
      if (depth >= 6 || typeof value !== 'object') return null;
      if (Array.isArray(value)) {
        return value.slice(0, 20).map(function(item) {
          return clonePlain(item, depth + 1);
        });
      }
      var source = record(value);
      if (!source) return null;
      var output = {};
      Object.keys(source).slice(0, 40).forEach(function(key) {
        output[key] = clonePlain(source[key], depth + 1);
      });
      return output;
    }
    var bridge = window.__BI_PROJECT_BOARD_MANAGED_STORES__;
    if (!record(bridge)) return { detected: false };
    if (typeof bridge.getContext !== 'function') {
      return { detected: true, ok: false, errorCode: 'BRIDGE_CONTEXT_UNAVAILABLE' };
    }
    return {
      detected: true,
      ok: true,
      queryAvailable: typeof bridge.queryReport === 'function',
      context: clonePlain(bridge.getContext(), 0)
    };
  } catch (error) {
    return { detected: true, ok: false, errorCode: 'BRIDGE_READ_FAILED' };
  }
})()`;
function buildBiProjectBoardManagedStoresQueryJs(tableKey, queryKey) {
  const request = JSON.stringify({
    module: "project-board-managed-stores",
    version: 1,
    tableKey,
    queryKey
  });
  return `(async function(){
    try {
      var bridge = window.__BI_PROJECT_BOARD_MANAGED_STORES__;
      if (!bridge || typeof bridge.queryReport !== 'function') {
        return { ok: false, errorCode: 'BRIDGE_QUERY_UNAVAILABLE' };
      }
      return { ok: true, result: await bridge.queryReport(${request}) };
    } catch (error) {
      return { ok: false, errorCode: 'BRIDGE_QUERY_FAILED' };
    }
  })()`;
}

// packages/xs/bi/reports/project-board-managed-stores/transformer.ts
var COLUMNS = [
  { key: "rank", header: "\u5E8F\u53F7", format: "text" },
  { key: "shopName", header: "\u5E97\u94FA\u540D\u79F0", format: "text" },
  { key: "platform", header: "\u6E20\u9053", format: "text" },
  { key: "name", header: "\u4F01\u4E1A\u540D\u79F0", format: "text" },
  { key: "bossName", header: "\u4F01\u4E1A\u4E3B", format: "text" },
  { key: "proGroupName", header: "\u9879\u76EE\u7EC4", format: "text" },
  { key: "manageTeacher", header: "\u7BA1\u7406\u8001\u5E08", format: "text" },
  { key: "tutorName", header: "\u6307\u5BFC\u8001\u5E08", format: "text" },
  { key: "origin", header: "\u6765\u6E90", format: "text" },
  { key: "businessPerson", header: "\u7B7E\u5355\u5546\u52A1", format: "text" },
  { key: "deliveryManager", header: "\u4EA4\u4ED8\u7ECF\u7406", format: "text" }
];
var projectBoardManagedStoresTransformer = ({
  response,
  fileName
}) => {
  const payload = record9(response);
  const rawRows = Array.isArray(payload?.rows) ? payload.rows : null;
  if (!rawRows) return null;
  const rows = [];
  for (const value of rawRows) {
    const row = record9(value);
    if (!row) return null;
    rows.push({
      rank: text16(row.rank),
      shopName: text16(row.shopName),
      platform: text16(row.platform),
      name: text16(row.name),
      bossName: text16(row.bossName),
      proGroupName: text16(row.proGroupName),
      manageTeacher: text16(row.manageTeacher),
      tutorName: text16(row.tutorName),
      origin: text16(row.origin),
      businessPerson: text16(row.businessPerson),
      deliveryManager: text16(row.deliveryManager)
    });
  }
  return {
    table: { fileName, columns: [...COLUMNS], rows },
    rowCount: rows.length
  };
};
function text16(value) {
  return typeof value === "string" ? value : "";
}
function record9(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/project-board-managed-stores/index.ts
var MODULE_ID6 = "project-board-managed-stores";
var REPORT_NAME6 = "BI\u7BA1\u7406\u5E97\u94FA";
var TABLE_KEY4 = "ProjectBoardManagedStores";
var TABLE_NAME6 = "\u5F53\u524D\u7B5B\u9009\u5E97\u94FA\u660E\u7EC6";
var CONTRACT_VERSION = 1;
var BRIDGE_MOUNT_ATTEMPTS4 = 4;
var BRIDGE_MOUNT_RETRY_MS4 = 250;
var TABLE2 = {
  id: "current-filtered-managed-stores",
  tableKey: TABLE_KEY4,
  title: TABLE_NAME6,
  transform: projectBoardManagedStoresTransformer
};
async function evaluateManagedStoresPage(context, source, options, phase) {
  try {
    return await context.evaluate(source, options);
  } catch (error) {
    import_plugins7.logger.warn("BI project board managed stores page evaluation failed", {
      moduleId: MODULE_ID6,
      phase,
      detail: error instanceof Error ? error.message : String(error)
    });
    throw new BiReportError(
      phase === "context" ? "PAGE_CONTEXT_READ_FAILED" : "TABLE_QUERY_FAILED",
      phase === "context" ? "\u5F53\u524D BI\u7BA1\u7406\u5E97\u94FA\u9875\u9762\u72B6\u6001\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" : "\u5F53\u524D\u7B5B\u9009\u5E97\u94FA\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"
    );
  }
}
async function readManagedStoresProbe(context) {
  for (let attempt = 0; attempt < BRIDGE_MOUNT_ATTEMPTS4; attempt += 1) {
    const probe = narrowBiProjectBoardManagedStoresProbeResult(
      await evaluateManagedStoresPage(
        context,
        BI_PROJECT_BOARD_MANAGED_STORES_PROBE_JS,
        { timeoutMs: 5e3 },
        "context"
      )
    );
    if (probe.detected) return probe;
    if (attempt < BRIDGE_MOUNT_ATTEMPTS4 - 1) {
      await context.sleep(BRIDGE_MOUNT_RETRY_MS4);
    }
  }
  return narrowBiProjectBoardManagedStoresProbeResult({
    detected: true,
    ok: true,
    queryAvailable: false,
    context: {
      module: MODULE_ID6,
      version: CONTRACT_VERSION,
      state: "unsupported",
      companyName: "",
      platform: { code: "", name: "" },
      counts: { total: 0, filtered: 0 },
      resource: {
        state: "unsupported",
        tableKey: TABLE_KEY4,
        tableName: TABLE_NAME6,
        queryKey: "",
        rowCount: 0,
        scope: "current-filtered"
      },
      error: {
        category: "contract",
        code: "BRIDGE_UNAVAILABLE",
        retryable: false
      },
      updatedAt: 0
    }
  });
}
var definition6 = {
  id: MODULE_ID6,
  label: REPORT_NAME6,
  capability: "bi.report.project-board-managed-stores.export",
  pages: [{
    id: "builtin:bi-project-board-managed-stores",
    title: REPORT_NAME6,
    match: ({ url }) => isBiProjectBoardManagedStoresUrl(url),
    adapter: {
      async read(context) {
        const probe = await readManagedStoresProbe(context);
        const resource = probe.context.resource;
        const files = resource.state === "ready" ? [{
          tableKey: resource.tableKey,
          tableName: resource.tableName,
          queryParams: { queryKey: resource.queryKey },
          isLoaded: true
        }] : [];
        return {
          context: probe.context,
          pageReadiness: probe.context.state === "loading" ? "loading" : "ready",
          tabs: [],
          tabsState: "ready",
          activeTabKey: "",
          files,
          filesState: probe.context.state === "loading" ? "loading" : "ready",
          fileCollectionKey: [
            probe.context.platform.code || "platform",
            resource.queryKey || probe.context.state
          ].join(":")
        };
      },
      async queryTable(context, file) {
        const queryKey = biReportText(file.queryParams.queryKey);
        if (!queryKey) {
          throw new Error("\u5F53\u524D\u7B5B\u9009\u5E97\u94FA\u6570\u636E\u4ECD\u5728\u51C6\u5907\uFF0C\u8BF7\u7A0D\u5019\u91CD\u8BD5\u3002");
        }
        const result = narrowBiProjectBoardManagedStoresQueryResult(
          await evaluateManagedStoresPage(
            context,
            buildBiProjectBoardManagedStoresQueryJs(file.tableKey, queryKey),
            { timeoutMs: 3e4 },
            "report"
          )
        );
        if (result.state === "ready" || result.state === "empty") {
          return { rows: [...result.rows] };
        }
        throw new Error(queryFailureMessage8(result.state, result.error?.code));
      }
    },
    catalog: () => [TABLE2]
  }],
  identities: {
    entity: entityScope6,
    dataset: datasetScope6,
    scope: datasetScope6,
    source: (snapshot, table, file) => ({
      scope: datasetScope6(snapshot),
      resource: table.id,
      queryKey: biReportText(file.queryParams.queryKey)
    }),
    cache: (snapshot, table, file) => ({
      directory: [...outputDirectory8(snapshot)],
      fileName: outputFileName6(snapshot),
      resource: table.id,
      queryKey: biReportText(file.queryParams.queryKey)
    })
  },
  presentation: {
    title: () => `\u5DE5\u4F5C\u53F0 > \u8FB9\u754C\u4E1A\u52A1 > ${REPORT_NAME6}`,
    sectionTitle: "\u5F53\u524D\u7B5B\u9009\u6570\u636E",
    actionLabel: "\u5BFC\u51FA\u5F53\u524D\u7B5B\u9009\u5E97\u94FA",
    filterTags: filterTags6,
    availability: availability6,
    welcome: ({ snapshot, title, filterTags: tags, resources }) => {
      const lines = [
        "\u5DF2\u7ECF\u8BFB\u53D6\u5F53\u524D BI \u9875\u9762",
        `\u9875\u9762\uFF1A**${title}**`,
        ...tags
      ];
      const currentAvailability = availability6(snapshot);
      if (currentAvailability.resourcesDisabled) {
        lines.push(
          currentAvailability.reason ?? "\u5F53\u524D\u7B5B\u9009\u5E97\u94FA\u660E\u7EC6\u6682\u4E0D\u53EF\u5BFC\u51FA\u3002"
        );
        return lines.join("\n");
      }
      lines.push("\u5F53\u524D\u7B5B\u9009\u5E97\u94FA\u660E\u7EC6\u53EF\u4EE5\u5BFC\u51FA\u3002");
      const resource = resources[0];
      if (resource) {
        lines.push(
          `\u5728\u5BF9\u8BDD\u4E2D\u8F93\u5165 **@** \u53EF\u4EE5\u5F15\u7528 **${resource.referenceToken ?? `@${resource.title}`}**\u3002`
        );
      }
      return lines.join("\n");
    }
  },
  output: {
    directory: outputDirectory8,
    fileName: (snapshot) => outputFileName6(snapshot)
  }
};
var biProjectBoardManagedStoresEngine = createBiReportEngine(definition6);
var biProjectBoardManagedStoresPage = biProjectBoardManagedStoresEngine.pages[0];
var BI_PROJECT_BOARD_MANAGED_STORES_EXPORT_CAPABILITY = definition6.capability;
function entityScope6(snapshot) {
  return { companyName: snapshot.context.companyName };
}
function datasetScope6(snapshot) {
  return {
    entity: entityScope6(snapshot),
    platform: snapshot.context.platform.code,
    total: snapshot.context.counts.total,
    filtered: snapshot.context.counts.filtered,
    tableKey: snapshot.context.resource.tableKey,
    queryKey: snapshot.context.resource.queryKey
  };
}
function filterTags6(snapshot) {
  const context = snapshot.context;
  return [
    ...context.companyName ? [`\u516C\u53F8\uFF1A${context.companyName}`] : [],
    ...context.platform.name ? [`\u5E73\u53F0\uFF1A${context.platform.name}`] : [],
    ...context.state === "ready" || context.state === "empty" ? [`\u7B5B\u9009\u7ED3\u679C\uFF1A${context.counts.filtered}\u5BB6`] : []
  ];
}
function availability6(snapshot) {
  const context = snapshot.context;
  if (context.state === "ready") {
    return snapshot.files.length ? { resourcesDisabled: false } : { resourcesDisabled: true, reason: "\u5F53\u524D\u7B5B\u9009\u6761\u4EF6\u4E0B\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u5E97\u94FA\u6570\u636E\u3002" };
  }
  if (context.state === "loading") {
    return { resourcesDisabled: true, reason: "BI\u7BA1\u7406\u5E97\u94FA\u6570\u636E\u4ECD\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  }
  if (context.state === "empty") {
    return { resourcesDisabled: true, reason: "\u5F53\u524D\u7B5B\u9009\u6761\u4EF6\u4E0B\u6682\u65E0\u5E97\u94FA\u6570\u636E\u3002" };
  }
  if (context.state === "authentication-required") {
    return { resourcesDisabled: true, reason: "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002" };
  }
  if (context.state === "unsupported") {
    if (context.error?.code === "PAGE_PERMISSION_REQUIRED") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u8D26\u53F7\u6CA1\u6709\u67E5\u770B BI\u7BA1\u7406\u5E97\u94FA\u7684\u6743\u9650\u3002" };
    }
    if (context.error?.code === "REPORT_TOO_LARGE") {
      return {
        resourcesDisabled: true,
        reason: "\u5F53\u524D\u7B5B\u9009\u5E97\u94FA\u6570\u91CF\u8D85\u8FC7\u5BFC\u51FA\u4E0A\u9650\uFF0C\u8BF7\u7F29\u5C0F\u8303\u56F4\u540E\u91CD\u8BD5\u3002"
      };
    }
    return { resourcesDisabled: true, reason: "\u5F53\u524D BI \u9875\u9762\u7248\u672C\u6682\u4E0D\u652F\u6301\u8BE5\u63D2\u4EF6\u3002" };
  }
  return { resourcesDisabled: true, reason: "BI\u7BA1\u7406\u5E97\u94FA\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" };
}
function outputDirectory8(snapshot) {
  return ["BI", snapshot.context.companyName, "\u5DE5\u4F5C\u53F0", "\u8FB9\u754C\u4E1A\u52A1", REPORT_NAME6];
}
function outputFileName6(snapshot) {
  const platform = cleanFilePart5(snapshot.context.platform.name) || "\u5F53\u524D\u5E73\u53F0";
  return `${REPORT_NAME6}_${TABLE_NAME6}_${platform}.csv`;
}
function cleanFilePart5(value) {
  return value.replace(/[\\/:*?"<>|]/g, "").replace(/_+/g, "_").replace(/^_+|_+$/g, "").replace(/\s+/g, " ").trim();
}
function queryFailureMessage8(state13, code) {
  if (state13 === "authentication-required") return "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002";
  if (state13 === "unsupported") {
    return code === "REPORT_TOO_LARGE" ? "\u5F53\u524D\u7B5B\u9009\u5E97\u94FA\u6570\u91CF\u8D85\u8FC7\u5BFC\u51FA\u4E0A\u9650\uFF0C\u8BF7\u7F29\u5C0F\u8303\u56F4\u540E\u91CD\u8BD5\u3002" : "\u5F53\u524D\u9875\u9762\u72B6\u6001\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u5E97\u94FA\u6570\u636E\u3002";
  }
  if (code === "STALE_CONTEXT") return "\u9875\u9762\u7B5B\u9009\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C\u3002";
  return "\u5F53\u524D\u7B5B\u9009\u5E97\u94FA\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
}

// packages/xs/bi/reports/boundary-explore-popular/index.ts
var import_plugins8 = require("@dabi/plugins");

// packages/xs/bi/reports/boundary-explore-popular/normalize.ts
var MODULE7 = "boundary-explore-popular";
var VERSION7 = 1;
var TABLE_KEY5 = "SoaringWordVo";
var TABLE_NAME7 = "\u65F6\u4E0B\u6D41\u884C\u5173\u952E\u8BCD\u660E\u7EC6";
var PLATFORM_CODE = "TX";
var PERIOD_DAYS = 30;
var PERIOD_LABEL = "\u8FD130\u5929";
var MAX_QUERY_ROWS6 = 5e4;
var MAX_QUERY_COLUMNS5 = 500;
var MAX_QUERY_BYTES6 = 16 * 1024 * 1024;
var MAX_QUERY_STRING_CHARS6 = 16e3;
var MAX_VALUE_DEPTH = 8;
var MAX_OBJECT_KEYS = 1e3;
var MAX_ARRAY_ITEMS = 1e3;
var UNSAFE_KEYS = /* @__PURE__ */ new Set(["__proto__", "prototype", "constructor"]);
var COLUMN_KEYS = /* @__PURE__ */ new Set(["columnKey", "columnName", "styleRule"]);
var STATES10 = /* @__PURE__ */ new Set([
  "loading",
  "ready",
  "empty",
  "error",
  "authentication-required",
  "unsupported"
]);
var ERROR_CATEGORIES10 = /* @__PURE__ */ new Set([
  "network",
  "parse",
  "server",
  "contract",
  "unknown"
]);
function narrowBiBoundaryExplorePopularProbeResult(value) {
  const source = record10(value);
  if (source?.detected !== true) return missingProbe7();
  if (source.ok !== true) {
    return failedProbe7(text17(source.errorCode, 80) || "BRIDGE_READ_FAILED");
  }
  const rawContext = record10(source.context);
  if (strictText5(rawContext?.module, 80) !== MODULE7 || rawContext?.version !== VERSION7) {
    return failedProbe7("UNSUPPORTED_CONTRACT", "unsupported");
  }
  const producerState = state6(rawContext?.state);
  if (!producerState) return failedProbe7("INVALID_CONTEXT_STATE", "unsupported");
  const rawCounts = record10(rawContext?.counts);
  const rawResource = record10(rawContext?.resource);
  if (!integerInRange4(rawCounts?.total, 0, Number.MAX_SAFE_INTEGER) || !integerInRange4(rawCounts?.filtered, 0, Number.MAX_SAFE_INTEGER) || !integerInRange4(rawResource?.rowCount, 0, MAX_QUERY_ROWS6) || !integerInRange4(rawContext?.updatedAt, 0, Number.MAX_SAFE_INTEGER)) {
    return failedProbe7("INVALID_CONTEXT", "unsupported");
  }
  const rawPlatform = record10(rawContext?.platform);
  const rawCategory = record10(rawContext?.category);
  const rawFilter = record10(rawContext?.filter);
  const error = normalizeError7(rawContext?.error);
  const normalized = {
    state: producerState,
    companyName: strictText5(rawContext?.companyName, 300),
    platform: {
      code: strictText5(rawPlatform?.code, 20).toUpperCase(),
      name: strictText5(rawPlatform?.name, 100)
    },
    category: normalizeCategory4(rawCategory),
    filter: {
      searchKeyword: strictText5(rawFilter?.searchKeyword, 500),
      periodDays: integer10(rawFilter?.periodDays, 0, 365),
      periodLabel: strictText5(rawFilter?.periodLabel, 100)
    },
    counts: {
      total: integer10(rawCounts?.total, 0, Number.MAX_SAFE_INTEGER),
      filtered: integer10(rawCounts?.filtered, 0, Number.MAX_SAFE_INTEGER)
    },
    resource: normalizeResource7(rawResource, producerState),
    ...error ? { error } : {},
    updatedAt: integer10(rawContext?.updatedAt, 0, Number.MAX_SAFE_INTEGER)
  };
  if (!validContext7(normalized, source.queryAvailable === true)) {
    return failedProbe7("INVALID_CONTEXT", "unsupported");
  }
  return {
    detected: true,
    queryAvailable: source.queryAvailable === true,
    context: normalized
  };
}
function narrowBiBoundaryExplorePopularQueryResult(value) {
  const source = record10(value);
  if (source?.ok !== true) {
    return queryFailure7(text17(source?.errorCode, 80) || "BRIDGE_QUERY_FAILED");
  }
  const result = record10(source.result);
  if (strictText5(result?.module, 80) !== MODULE7 || result?.version !== VERSION7) {
    return queryFailure7("UNSUPPORTED_QUERY_CONTRACT", "unsupported");
  }
  const resultState = state6(result?.state);
  if (!resultState || resultState === "loading") {
    return queryFailure7("INVALID_QUERY_STATE");
  }
  const error = normalizeError7(result?.error);
  if (resultState !== "ready" && resultState !== "empty") {
    if (!error) return queryFailure7("INVALID_QUERY_ERROR");
    return { state: resultState, data: null, error };
  }
  if (error) return queryFailure7("INVALID_QUERY_ERROR");
  if (reportDataExceedsLimits(result?.data)) {
    return queryFailure7("REPORT_TOO_LARGE", "unsupported");
  }
  const data = normalizeReportData(result?.data);
  if (!data) return queryFailure7("INVALID_QUERY_DATA");
  if (resultState === "ready" && data.columnData.length === 0 || resultState === "empty" && data.columnData.length > 0) {
    return queryFailure7("INVALID_QUERY_DATA");
  }
  if (resultState === "ready" && data.columnInfo.length === 0) {
    return queryFailure7("INVALID_QUERY_DATA");
  }
  return { state: resultState, data };
}
function normalizeCategory4(value) {
  const rawPath = Array.isArray(value?.path) ? value.path : [];
  const path = rawPath.slice(0, 20).flatMap((item) => {
    const source = record10(item);
    const id2 = strictText5(source?.id, 300);
    return id2 ? [{ id: id2, name: strictText5(source?.name, 500) }] : [];
  });
  return {
    id: strictText5(value?.id, 300),
    name: strictText5(value?.name, 500),
    path
  };
}
function normalizeResource7(value, contextState) {
  const resourceState = state6(value?.state) ?? "unsupported";
  if (resourceState !== contextState) return emptyResource5("unsupported");
  return {
    state: resourceState,
    tableKey: strictText5(value?.tableKey, 200),
    tableName: strictText5(value?.tableName, 300),
    queryKey: strictText5(value?.queryKey, 500),
    rowCount: integer10(value?.rowCount, 0, MAX_QUERY_ROWS6),
    scope: value?.scope === "current-filtered" ? "current-filtered" : ""
  };
}
function validContext7(context, queryAvailable) {
  if (context.resource.state !== context.state || context.resource.tableKey !== TABLE_KEY5 || context.resource.tableName !== TABLE_NAME7 || context.resource.scope !== "current-filtered" || context.platform.code !== PLATFORM_CODE || !context.platform.name || context.filter.periodDays !== PERIOD_DAYS || context.filter.periodLabel !== PERIOD_LABEL) return false;
  if (context.state !== "ready" && context.state !== "empty") {
    if (context.resource.queryKey || context.resource.rowCount !== 0) return false;
    if (context.state === "loading") return !context.error;
    return Boolean(context.error);
  }
  if (!context.companyName || !context.category.id || context.counts.filtered > context.counts.total || context.resource.rowCount !== context.counts.filtered) return false;
  if (context.state === "empty") {
    return !context.resource.queryKey && context.counts.filtered === 0;
  }
  return Boolean(
    queryAvailable && context.counts.filtered > 0 && context.counts.filtered <= MAX_QUERY_ROWS6 && context.resource.queryKey
  );
}
function reportDataExceedsLimits(value) {
  const source = record10(value);
  if (!source) return false;
  if (Array.isArray(source.columnInfo) && source.columnInfo.length > MAX_QUERY_COLUMNS5) return true;
  if (Array.isArray(source.columnData) && source.columnData.length > MAX_QUERY_ROWS6) return true;
  let oversizedString = false;
  let serialized = "";
  try {
    serialized = JSON.stringify(source, (_key, item) => {
      if (typeof item === "string" && item.length > MAX_QUERY_STRING_CHARS6) {
        oversizedString = true;
      }
      return item;
    }) || "";
  } catch {
    return false;
  }
  return oversizedString || Boolean(serialized) && new TextEncoder().encode(serialized).byteLength > MAX_QUERY_BYTES6;
}
function normalizeReportData(value) {
  const source = record10(value);
  if (!source || strictText5(source.tableKey, 200) !== TABLE_KEY5) return null;
  const dataKeys = Object.keys(source);
  if (dataKeys.length !== 3 || dataKeys.some((key) => key !== "tableKey" && key !== "columnInfo" && key !== "columnData") || !Array.isArray(source.columnInfo) || !Array.isArray(source.columnData) || source.columnInfo.length > MAX_QUERY_COLUMNS5 || source.columnData.length > MAX_QUERY_ROWS6) return null;
  const columns = [];
  const columnKeySet = /* @__PURE__ */ new Set();
  for (const value2 of source.columnInfo) {
    const column = record10(value2);
    if (!column) return null;
    const keys = Object.keys(column);
    if (keys.length !== 3 || keys.some((key) => !COLUMN_KEYS.has(key)) || !plainValueWithinLimits4(column.styleRule, 0)) return null;
    const columnKey = strictText5(column.columnKey, 200);
    const columnName = strictText5(column.columnName, 500);
    if (!columnKey || !columnName || UNSAFE_KEYS.has(columnKey.toLowerCase()) || columnKeySet.has(columnKey)) return null;
    columnKeySet.add(columnKey);
    columns.push({
      columnKey,
      columnName,
      styleRule: column.styleRule
    });
  }
  const rows = [];
  for (const value2 of source.columnData) {
    const row = record10(value2);
    if (!row) return null;
    const keys = Object.keys(row);
    if (keys.length !== columns.length || keys.some((key) => !columnKeySet.has(key))) return null;
    const normalizedRow = {};
    for (const column of columns) {
      const key = column.columnKey;
      if (!plainValueWithinLimits4(row[key], 0)) return null;
      normalizedRow[key] = row[key];
    }
    rows.push(normalizedRow);
  }
  const data = {
    tableKey: TABLE_KEY5,
    columnInfo: columns,
    columnData: rows
  };
  return withinByteLimit2(data) ? data : null;
}
function plainValueWithinLimits4(value, depth, ancestors = /* @__PURE__ */ new WeakSet()) {
  if (value == null || typeof value === "boolean") return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (typeof value === "string") return value.length <= MAX_QUERY_STRING_CHARS6;
  if (depth >= MAX_VALUE_DEPTH) return false;
  if (typeof value !== "object") return false;
  if (ancestors.has(value)) return false;
  ancestors.add(value);
  try {
    if (Array.isArray(value)) {
      return value.length <= MAX_ARRAY_ITEMS && value.every((item) => plainValueWithinLimits4(item, depth + 1, ancestors));
    }
    const source = record10(value);
    if (!source) return false;
    const entries = Object.entries(source);
    return entries.length <= MAX_OBJECT_KEYS && entries.every(([key, item]) => !UNSAFE_KEYS.has(key.toLowerCase()) && plainValueWithinLimits4(item, depth + 1, ancestors));
  } finally {
    ancestors.delete(value);
  }
}
function withinByteLimit2(value) {
  try {
    const serialized = JSON.stringify(value);
    return Boolean(
      serialized && new TextEncoder().encode(serialized).byteLength <= MAX_QUERY_BYTES6
    );
  } catch {
    return false;
  }
}
function missingProbe7() {
  return {
    detected: false,
    queryAvailable: false,
    context: emptyContext7("loading")
  };
}
function failedProbe7(code, failedState = "error") {
  return {
    detected: true,
    queryAvailable: false,
    context: {
      ...emptyContext7(failedState),
      error: {
        category: "contract",
        code,
        retryable: failedState !== "unsupported"
      }
    }
  };
}
function emptyContext7(contextState) {
  return {
    state: contextState,
    companyName: "",
    platform: { code: PLATFORM_CODE, name: "\u6DD8\u7CFB" },
    category: { id: "", name: "", path: [] },
    filter: {
      searchKeyword: "",
      periodDays: PERIOD_DAYS,
      periodLabel: PERIOD_LABEL
    },
    counts: { total: 0, filtered: 0 },
    resource: emptyResource5(contextState),
    updatedAt: 0
  };
}
function emptyResource5(stateValue) {
  return {
    state: stateValue,
    tableKey: TABLE_KEY5,
    tableName: TABLE_NAME7,
    queryKey: "",
    rowCount: 0,
    scope: "current-filtered"
  };
}
function queryFailure7(code, failedState = "error") {
  return {
    state: failedState,
    data: null,
    error: {
      category: "contract",
      code,
      retryable: failedState !== "unsupported"
    }
  };
}
function normalizeError7(value) {
  const source = record10(value);
  if (!source) return null;
  const category = text17(source.category, 20);
  const code = text17(source.code, 80);
  if (!ERROR_CATEGORIES10.has(category) || !code) return null;
  return { category, code, retryable: source.retryable === true };
}
function state6(value) {
  const normalized = text17(value, 40);
  return STATES10.has(normalized) ? normalized : null;
}
function integer10(value, minimum, maximum) {
  return typeof value === "number" && Number.isInteger(value) ? Math.min(maximum, Math.max(minimum, value)) : minimum;
}
function integerInRange4(value, minimum, maximum) {
  return typeof value === "number" && Number.isInteger(value) && value >= minimum && value <= maximum;
}
function text17(value, maximum) {
  return scalarText(value).trim().slice(0, maximum);
}
function strictText5(value, maximum) {
  const normalized = scalarText(value).trim();
  return normalized.length <= maximum ? normalized : "";
}
function scalarText(value) {
  return value == null ? "" : typeof value === "string" || typeof value === "number" || typeof value === "boolean" ? String(value) : "";
}
function record10(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/boundary-explore-popular/probe.ts
var BI_BOUNDARY_EXPLORE_POPULAR_PROBE_JS = `(function(){
  try {
    function record(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    }
    function clonePlain(value, depth) {
      if (value == null) return null;
      if (typeof value === 'string') return value.slice(0, 2000);
      if (typeof value === 'boolean') return value;
      if (typeof value === 'number') return Number.isFinite(value) ? value : null;
      if (depth >= 6 || typeof value !== 'object') return null;
      if (Array.isArray(value)) {
        return value.slice(0, 20).map(function(item) {
          return clonePlain(item, depth + 1);
        });
      }
      var source = record(value);
      if (!source) return null;
      var output = {};
      Object.keys(source).slice(0, 40).forEach(function(key) {
        output[key] = clonePlain(source[key], depth + 1);
      });
      return output;
    }
    var bridge = window.__BI_BOUNDARY_EXPLORE_POPULAR__;
    if (!record(bridge)) return { detected: false };
    if (typeof bridge.getContext !== 'function') {
      return { detected: true, ok: false, errorCode: 'BRIDGE_CONTEXT_UNAVAILABLE' };
    }
    return {
      detected: true,
      ok: true,
      queryAvailable: typeof bridge.queryReport === 'function',
      context: clonePlain(bridge.getContext(), 0)
    };
  } catch (error) {
    return { detected: true, ok: false, errorCode: 'BRIDGE_READ_FAILED' };
  }
})()`;
function buildBiBoundaryExplorePopularQueryJs(tableKey, queryKey) {
  const request = JSON.stringify({
    module: "boundary-explore-popular",
    version: 1,
    tableKey,
    queryKey
  });
  return `(async function(){
    try {
      var bridge = window.__BI_BOUNDARY_EXPLORE_POPULAR__;
      if (!bridge || typeof bridge.queryReport !== 'function') {
        return { ok: false, errorCode: 'BRIDGE_QUERY_UNAVAILABLE' };
      }
      return { ok: true, result: await bridge.queryReport(${request}) };
    } catch (error) {
      return { ok: false, errorCode: 'BRIDGE_QUERY_FAILED' };
    }
  })()`;
}

// packages/xs/bi/reports/boundary-explore-popular/index.ts
var MODULE_ID7 = "boundary-explore-popular";
var REPORT_NAME7 = "\u65F6\u4E0B\u6D41\u884C";
var TABLE_KEY6 = "SoaringWordVo";
var TABLE_NAME8 = "\u65F6\u4E0B\u6D41\u884C\u5173\u952E\u8BCD\u660E\u7EC6";
var CONTRACT_VERSION2 = 1;
var BRIDGE_MOUNT_ATTEMPTS5 = 4;
var BRIDGE_MOUNT_RETRY_MS5 = 250;
var TABLE3 = {
  id: "current-filtered-popular-keywords",
  tableKey: TABLE_KEY6,
  title: TABLE_NAME8
};
async function evaluateBoundaryExplorePopularPage(context, source, options, phase) {
  try {
    return await context.evaluate(source, options);
  } catch (error) {
    import_plugins8.logger.warn("BI boundary explore popular page evaluation failed", {
      moduleId: MODULE_ID7,
      phase,
      detail: error instanceof Error ? error.message : String(error)
    });
    throw new BiReportError(
      phase === "context" ? "PAGE_CONTEXT_READ_FAILED" : "TABLE_QUERY_FAILED",
      phase === "context" ? "\u5F53\u524D\u65F6\u4E0B\u6D41\u884C\u9875\u9762\u72B6\u6001\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" : "\u5F53\u524D\u65F6\u4E0B\u6D41\u884C\u5173\u952E\u8BCD\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"
    );
  }
}
async function readBoundaryExplorePopularProbe(context) {
  for (let attempt = 0; attempt < BRIDGE_MOUNT_ATTEMPTS5; attempt += 1) {
    const probe = narrowBiBoundaryExplorePopularProbeResult(
      await evaluateBoundaryExplorePopularPage(
        context,
        BI_BOUNDARY_EXPLORE_POPULAR_PROBE_JS,
        { timeoutMs: 5e3 },
        "context"
      )
    );
    if (probe.detected) return probe;
    if (attempt < BRIDGE_MOUNT_ATTEMPTS5 - 1) {
      await context.sleep(BRIDGE_MOUNT_RETRY_MS5);
    }
  }
  return narrowBiBoundaryExplorePopularProbeResult({
    detected: true,
    ok: true,
    queryAvailable: false,
    context: {
      module: MODULE_ID7,
      version: CONTRACT_VERSION2,
      state: "unsupported",
      companyName: "",
      platform: { code: "TX", name: "\u6DD8\u7CFB" },
      category: { id: "", name: "", path: [] },
      filter: {
        searchKeyword: "",
        periodDays: 30,
        periodLabel: "\u8FD130\u5929"
      },
      counts: { total: 0, filtered: 0 },
      resource: {
        state: "unsupported",
        tableKey: TABLE_KEY6,
        tableName: TABLE_NAME8,
        queryKey: "",
        rowCount: 0,
        scope: "current-filtered"
      },
      error: {
        category: "contract",
        code: "BRIDGE_UNAVAILABLE",
        retryable: false
      },
      updatedAt: 0
    }
  });
}
var definition7 = {
  id: MODULE_ID7,
  label: REPORT_NAME7,
  capability: "bi.report.boundary-explore-popular.export",
  pages: [{
    id: "builtin:bi-boundary-explore-popular",
    title: REPORT_NAME7,
    match: ({ url }) => isBiBoundaryExplorePopularUrl(url),
    adapter: {
      async read(context) {
        const probe = await readBoundaryExplorePopularProbe(context);
        const resource = probe.context.resource;
        const files = resource.state === "ready" ? [{
          tableKey: resource.tableKey,
          tableName: resource.tableName,
          queryParams: { queryKey: resource.queryKey },
          isLoaded: true
        }] : [];
        return {
          context: probe.context,
          pageReadiness: probe.context.state === "loading" ? "loading" : "ready",
          tabs: [],
          tabsState: "ready",
          activeTabKey: "",
          files,
          filesState: probe.context.state === "loading" ? "loading" : "ready",
          fileCollectionKey: [
            probe.context.category.id || "category",
            resource.queryKey || probe.context.state
          ].join(":")
        };
      },
      async queryTable(context, file) {
        const queryKey = biReportText(file.queryParams.queryKey);
        if (!queryKey) {
          throw new Error("\u5F53\u524D\u65F6\u4E0B\u6D41\u884C\u5173\u952E\u8BCD\u6570\u636E\u4ECD\u5728\u51C6\u5907\uFF0C\u8BF7\u7A0D\u5019\u91CD\u8BD5\u3002");
        }
        const result = narrowBiBoundaryExplorePopularQueryResult(
          await evaluateBoundaryExplorePopularPage(
            context,
            buildBiBoundaryExplorePopularQueryJs(file.tableKey, queryKey),
            { timeoutMs: 3e4 },
            "report"
          )
        );
        if ((result.state === "ready" || result.state === "empty") && result.data) {
          return result.data;
        }
        throw new Error(queryFailureMessage9(result.state, result.error?.code));
      }
    },
    catalog: () => [TABLE3]
  }],
  identities: {
    entity: entityScope7,
    dataset: datasetScope7,
    scope: datasetScope7,
    source: (snapshot, table, file) => ({
      scope: datasetScope7(snapshot),
      resource: table.id,
      tableKey: file.tableKey,
      queryKey: biReportText(file.queryParams.queryKey)
    }),
    cache: (snapshot, table, file) => ({
      directory: [...outputDirectory9(snapshot)],
      fileName: outputFileName7(snapshot),
      resource: table.id,
      tableKey: file.tableKey,
      queryKey: biReportText(file.queryParams.queryKey)
    })
  },
  presentation: {
    title: () => `\u5DE5\u4F5C\u53F0 > \u8FB9\u754C\u8D8B\u52BF > ${REPORT_NAME7}`,
    sectionTitle: "\u5F53\u524D\u7B5B\u9009\u6570\u636E",
    actionLabel: "\u5BFC\u51FA\u65F6\u4E0B\u6D41\u884C\u5173\u952E\u8BCD",
    filterTags: filterTags7,
    availability: availability7,
    welcome: ({ snapshot, title, filterTags: tags, resources }) => {
      const lines = [
        "\u5DF2\u7ECF\u8BFB\u53D6\u5F53\u524D BI \u9875\u9762",
        `\u9875\u9762\uFF1A**${title}**`,
        ...tags
      ];
      const currentAvailability = availability7(snapshot);
      if (currentAvailability.resourcesDisabled) {
        lines.push(
          currentAvailability.reason ?? "\u5F53\u524D\u65F6\u4E0B\u6D41\u884C\u5173\u952E\u8BCD\u6682\u4E0D\u53EF\u5BFC\u51FA\u3002"
        );
        return lines.join("\n");
      }
      lines.push("\u5F53\u524D\u7B5B\u9009\u7684\u65F6\u4E0B\u6D41\u884C\u5173\u952E\u8BCD\u53EF\u4EE5\u5BFC\u51FA\u3002");
      const resource = resources[0];
      if (resource) {
        lines.push(
          `\u5728\u5BF9\u8BDD\u4E2D\u8F93\u5165 **@** \u53EF\u4EE5\u5F15\u7528 **${resource.referenceToken ?? `@${resource.title}`}**\u3002`
        );
      }
      return lines.join("\n");
    }
  },
  output: {
    directory: outputDirectory9,
    fileName: (snapshot) => outputFileName7(snapshot)
  }
};
var biBoundaryExplorePopularEngine = createBiReportEngine(definition7);
var biBoundaryExplorePopularPage = biBoundaryExplorePopularEngine.pages[0];
var BI_BOUNDARY_EXPLORE_POPULAR_EXPORT_CAPABILITY = definition7.capability;
function entityScope7(snapshot) {
  return {
    companyName: snapshot.context.companyName,
    platform: snapshot.context.platform.code,
    categoryId: snapshot.context.category.id
  };
}
function datasetScope7(snapshot) {
  const context = snapshot.context;
  return {
    entity: entityScope7(snapshot),
    category: {
      name: context.category.name,
      path: context.category.path.map((item) => ({ ...item }))
    },
    filter: { ...context.filter },
    counts: { ...context.counts },
    tableKey: context.resource.tableKey,
    queryKey: context.resource.queryKey
  };
}
function filterTags7(snapshot) {
  const context = snapshot.context;
  return [
    ...context.companyName ? [`\u516C\u53F8\uFF1A${context.companyName}`] : [],
    `\u6E20\u9053\uFF1A${context.platform.name || context.platform.code}`,
    ...context.category.name ? [`\u7C7B\u76EE\uFF1A${context.category.name}`] : context.category.id ? [`\u7C7B\u76EE ID\uFF1A${context.category.id}`] : [],
    `\u5468\u671F\uFF1A${context.filter.periodLabel}`,
    ...context.filter.searchKeyword ? [`\u5173\u952E\u8BCD\uFF1A${context.filter.searchKeyword}`] : [],
    ...context.state === "ready" || context.state === "empty" ? [`\u7B5B\u9009\u7ED3\u679C\uFF1A${context.counts.filtered}\u6761`] : []
  ];
}
function availability7(snapshot) {
  const context = snapshot.context;
  if (context.state === "ready") {
    return snapshot.files.length ? { resourcesDisabled: false } : { resourcesDisabled: true, reason: "\u5F53\u524D\u7B5B\u9009\u6761\u4EF6\u4E0B\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u5173\u952E\u8BCD\u6570\u636E\u3002" };
  }
  if (context.state === "loading") {
    return { resourcesDisabled: true, reason: "\u65F6\u4E0B\u6D41\u884C\u5173\u952E\u8BCD\u4ECD\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  }
  if (context.state === "empty") {
    return { resourcesDisabled: true, reason: "\u5F53\u524D\u7B5B\u9009\u6761\u4EF6\u4E0B\u6682\u65E0\u65F6\u4E0B\u6D41\u884C\u5173\u952E\u8BCD\u3002" };
  }
  if (context.state === "authentication-required") {
    return { resourcesDisabled: true, reason: "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002" };
  }
  if (context.state === "unsupported") {
    if (context.error?.code === "CATEGORY_REQUIRED") {
      return { resourcesDisabled: true, reason: "\u8BF7\u5148\u5728\u9875\u9762\u9009\u62E9\u7C7B\u76EE\u3002" };
    }
    if (context.error?.code === "REPORT_PERMISSION_REQUIRED") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u8D26\u53F7\u6CA1\u6709\u67E5\u770B\u65F6\u4E0B\u6D41\u884C\u5173\u952E\u8BCD\u7684\u6743\u9650\u3002" };
    }
    if (context.error?.code === "REPORT_TOO_LARGE") {
      return {
        resourcesDisabled: true,
        reason: "\u5F53\u524D\u7B5B\u9009\u5173\u952E\u8BCD\u6570\u91CF\u8D85\u8FC7\u5BFC\u51FA\u4E0A\u9650\uFF0C\u8BF7\u7F29\u5C0F\u8303\u56F4\u540E\u91CD\u8BD5\u3002"
      };
    }
    return { resourcesDisabled: true, reason: "\u5F53\u524D BI \u9875\u9762\u7248\u672C\u6682\u4E0D\u652F\u6301\u8BE5\u63D2\u4EF6\u3002" };
  }
  return { resourcesDisabled: true, reason: "\u65F6\u4E0B\u6D41\u884C\u5173\u952E\u8BCD\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" };
}
function outputDirectory9(snapshot) {
  return [
    "BI",
    snapshot.context.companyName,
    "\u5DE5\u4F5C\u53F0",
    "\u8FB9\u754C\u4E1A\u52A1",
    "\u8FB9\u754C\u8D8B\u52BF",
    REPORT_NAME7
  ];
}
function outputFileName7(snapshot) {
  const context = snapshot.context;
  const category = cleanFilePart6(context.category.name || context.category.id) || "\u5F53\u524D\u7C7B\u76EE";
  const search = cleanFilePart6(context.filter.searchKeyword);
  return [
    REPORT_NAME7,
    "\u5173\u952E\u8BCD\u660E\u7EC6",
    category,
    context.filter.periodLabel,
    ...search ? [`\u641C\u7D22-${search}`] : []
  ].join("_").concat(".csv");
}
function cleanFilePart6(value) {
  return value.replace(/\s*>\s*/g, "_").replace(/[\\/:*?"<>|]/g, "").replace(/[,，、]+/g, "_").replace(/_+/g, "_").replace(/^_+|_+$/g, "").replace(/\s+/g, " ").trim().slice(0, 100);
}
function queryFailureMessage9(state13, code) {
  if (state13 === "authentication-required") return "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002";
  if (state13 === "unsupported") {
    if (code === "REPORT_TOO_LARGE") {
      return "\u5F53\u524D\u7B5B\u9009\u5173\u952E\u8BCD\u6570\u91CF\u8D85\u8FC7\u5BFC\u51FA\u4E0A\u9650\uFF0C\u8BF7\u7F29\u5C0F\u8303\u56F4\u540E\u91CD\u8BD5\u3002";
    }
    if (code === "REPORT_PERMISSION_REQUIRED") {
      return "\u5F53\u524D\u8D26\u53F7\u6CA1\u6709\u67E5\u770B\u65F6\u4E0B\u6D41\u884C\u5173\u952E\u8BCD\u7684\u6743\u9650\u3002";
    }
    return "\u5F53\u524D\u9875\u9762\u72B6\u6001\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u65F6\u4E0B\u6D41\u884C\u5173\u952E\u8BCD\u3002";
  }
  if (code === "STALE_CONTEXT") return "\u9875\u9762\u7B5B\u9009\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C\u3002";
  return "\u5F53\u524D\u65F6\u4E0B\u6D41\u884C\u5173\u952E\u8BCD\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
}

// packages/xs/bi/market-insight/model.ts
var BI_MARKET_INSIGHT_MODULE = "market-insight";
var BI_MARKET_INSIGHT_TITLE = "\u5E02\u573A\u6D1E\u5BDF";
var BI_MARKET_INSIGHT_ANALYSIS_ACTION_ID = "bi-market-insight-analysis";
var BI_MARKET_INSIGHT_ANALYSIS_LABEL = "\u5206\u6790\u4E00\u4E0B\u5F53\u524D\u7C7B\u76EE\u7684\u5E02\u573A\u6D1E\u5BDF\u6570\u636E";
function biMarketInsightDatasetKey(data) {
  const filter = data.filter;
  const query = data.queryParams;
  return JSON.stringify({
    module: BI_MARKET_INSIGHT_MODULE,
    platform: keyPart3(filter.platform),
    platformLabel: keyPart3(filter.platformLabel),
    cateId: keyPart3(query?.cateId),
    categoryName: keyPart3(query?.categoryName),
    categoryLevel: keyPart3(query?.categoryLevel),
    datesType: keyPart3(filter.datesType),
    startMonth: keyPart3(query?.startMonth),
    endMonth: keyPart3(query?.endMonth)
  });
}
function biMarketInsightScopeKey(data) {
  return `bi:market-insight:${stableHash5(biMarketInsightDatasetKey(data))}`;
}
function biMarketInsightHasStreamContext(data) {
  const filter = data.filter;
  return data.pageState === "market-insight" && data.pageDataState === "ready-with-data" && Boolean(
    keyPart3(data.apiBase) && keyPart3(filter.datesType) && keyPart3(filter.categoryName) && keyPart3(filter.cateId) && keyPart3(filter.cateId) !== "0" && keyPart3(filter.startMonth) && keyPart3(filter.endMonth)
  );
}
function biMarketInsightIsAnalyzable(data) {
  return biMarketInsightHasStreamContext(data) && Boolean(normalizeStreamQueryParams4(data));
}
function biMarketInsightIsInitialLoading(data) {
  const filter = data.filter;
  return data.pageState === "market-insight" && data.pageDataState === "filter-loading" && Boolean(
    !keyPart3(data.apiBase) || !keyPart3(filter.platform) || !keyPart3(filter.datesType) || !keyPart3(filter.startMonth) || !keyPart3(filter.endMonth)
  );
}
function biMarketInsightIsPanelOpenable(data) {
  if (biMarketInsightIsInitialLoading(data)) return true;
  if (biMarketInsightHasStreamContext(data)) return true;
  const filter = data.filter;
  return data.pageState === "market-insight" && data.pageDataState === "filter-loading" && Boolean(
    keyPart3(data.apiBase) && keyPart3(filter.platform) && keyPart3(filter.datesType) && keyPart3(filter.startMonth) && keyPart3(filter.endMonth)
  );
}
function biMarketInsightContextText(filter) {
  return [
    `\u5E73\u53F0\uFF1A${filter.platformLabel || filter.platform || "\u672A\u8BC6\u522B"}`,
    `\u7C7B\u76EE\uFF1A${biMarketInsightCategoryText(filter)}`,
    `\u7EDF\u8BA1\u65F6\u95F4\uFF1A${biMarketInsightTimeText(filter)}`
  ].join("\n");
}
function biMarketInsightCategoryText(filter) {
  const categoryName = keyPart3(filter.categoryName);
  if (categoryName) return categoryName.replace(/\s*[>＞]\s*/g, " > ");
  return "\u7C7B\u76EE\u672A\u9009\u62E9";
}
function biMarketInsightTimeText(filter) {
  const timeLabel = keyPart3(filter.timeLabel);
  if (timeLabel) {
    return [...new Set(timeLabel.split("~").map((month4) => formatMonthText2(month4)).filter(Boolean))].join("~");
  }
  const months = [...new Set([filter.startMonth, filter.endMonth].map((month4) => formatMonthText2(month4)).filter(Boolean))];
  return months.join("~") || "\u6708\u4EFD\u672A\u8BC6\u522B";
}
function biMarketInsightModuleTitle(_data) {
  return BI_MARKET_INSIGHT_TITLE;
}
function keyPart3(value) {
  return value == null ? "" : String(value).trim();
}
function normalizeStreamQueryParams4(data) {
  const platform = keyPart3(data.filter.platform);
  const query = data.queryParams;
  const cateId = keyPart3(query?.cateId);
  const startMonth = keyPart3(query?.startMonth);
  const endMonth = keyPart3(query?.endMonth);
  if (!platform || !cateId || !startMonth || !endMonth) return null;
  return {
    platform,
    cateId,
    categoryName: keyPart3(query?.categoryName) || void 0,
    categoryLevel: keyPart3(query?.categoryLevel) || void 0,
    startMonth,
    endMonth
  };
}
function formatMonthText2(value) {
  const raw = keyPart3(value);
  if (!raw) return "";
  return raw.replace(/\b(\d{4})-(\d{1,2})\b/g, (_, year, month4) => `${year}\u5E74${Number(month4)}\u6708`).replace(/\b(\d{4})(\d{2})\b/g, (_, year, month4) => `${year}\u5E74${Number(month4)}\u6708`).replace(/(\d{4})年0?(\d{1,2})月/g, (_, year, month4) => `${year}\u5E74${Number(month4)}\u6708`);
}
function stableHash5(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

// packages/xs/bi/market-insight/normalize.ts
function emptyBiMarketInsightPayload(input) {
  const filter = normalizeMarketInsightFilter(input.filter);
  const queryParams = normalizeMarketInsightQueryParams(input.queryParams);
  return {
    url: input.url,
    pageTitle: input.title,
    capturedAt: (/* @__PURE__ */ new Date()).toISOString(),
    apiBase: text18(input.apiBase) || void 0,
    pageState: "market-insight",
    pageDataState: normalizePageDataState4(input.pageDataState, filter),
    filter,
    queryParams,
    diagnostics: input.diagnostics
  };
}
function narrowBiMarketInsightProbeResult(value) {
  const record20 = asRecord10(value);
  const filter = normalizeMarketInsightFilter({
    platform: text18(record20?.platform),
    platformLabel: text18(record20?.platformLabel),
    cateId: text18(record20?.cateId),
    categoryName: text18(record20?.categoryName),
    categoryLevel: text18(record20?.categoryLevel),
    datesType: text18(record20?.datesType),
    startMonth: text18(record20?.startMonth),
    endMonth: text18(record20?.endMonth),
    timeLabel: text18(record20?.timeLabel)
  });
  const queryParams = normalizeMarketInsightQueryParams(asRecord10(record20?.queryParams) ?? void 0);
  return {
    pageDataState: normalizePageDataState4(text18(record20?.pageDataState), filter),
    pageTitle: text18(record20?.pageTitle) || void 0,
    apiBase: text18(record20?.apiBase) || void 0,
    filter,
    queryParams,
    diagnostics: Array.isArray(record20?.diagnostics) ? record20.diagnostics.map(text18).filter(Boolean) : void 0
  };
}
function normalizeMarketInsightQueryParams(input) {
  const queryParams = {
    cateId: text18(input?.cateId) || void 0,
    categoryName: text18(input?.categoryName) || void 0,
    categoryLevel: text18(input?.categoryLevel) || void 0,
    startMonth: normalizeMonth3(input?.startMonth) || void 0,
    endMonth: normalizeMonth3(input?.endMonth) || void 0
  };
  return Object.values(queryParams).some(Boolean) ? queryParams : void 0;
}
function normalizeMarketInsightFilter(input) {
  const startMonth = normalizeMonth3(input?.startMonth);
  const endMonth = normalizeMonth3(input?.endMonth);
  return {
    platform: text18(input?.platform) || void 0,
    platformLabel: text18(input?.platformLabel) || void 0,
    cateId: text18(input?.cateId) || void 0,
    categoryName: text18(input?.categoryName) || void 0,
    categoryLevel: text18(input?.categoryLevel) || void 0,
    datesType: normalizeDatesType(input?.datesType) || void 0,
    startMonth: startMonth || void 0,
    endMonth: endMonth || void 0,
    timeLabel: text18(input?.timeLabel) || [...new Set([startMonth, endMonth].filter(Boolean))].join("~") || void 0
  };
}
function normalizePageDataState4(value, filter) {
  const raw = text18(value);
  if (raw === "filter-loading" || raw === "ready-with-data" || raw === "unknown") return raw;
  if (!filter.datesType || !filter.categoryName) return "filter-loading";
  return "unknown";
}
function normalizeDatesType(value) {
  return text18(value).toLowerCase();
}
function normalizeMonth3(value) {
  const raw = text18(value);
  if (/^\d{4}-\d{2}$/.test(raw)) return raw;
  if (/^\d{6}$/.test(raw)) return `${raw.slice(0, 4)}-${raw.slice(4)}`;
  if (/^\d{8}$/.test(raw)) return `${raw.slice(0, 4)}-${raw.slice(4, 6)}`;
  return raw;
}
function text18(value) {
  return value == null ? "" : String(value).trim();
}
function asRecord10(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/market-insight/probe.ts
var BI_MARKET_INSIGHT_PROBE_JS = `(function(){
  try {
    var pageTitle = (document.title || 'BI \u7CFB\u7EDF').slice(0, 120);
    function cleanText(value) {
      return String(value == null ? '' : value).replace(/\\s+/g, ' ').trim();
    }
    function asRecord(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    }
    function normalizeMonth(value) {
      var raw = cleanText(value);
      if (/^\\d{4}-\\d{2}$/.test(raw)) return raw;
      if (/^\\d{6}$/.test(raw)) return raw.slice(0, 4) + '-' + raw.slice(4);
      if (/^\\d{8}$/.test(raw)) return raw.slice(0, 4) + '-' + raw.slice(4, 6);
      return raw;
    }
    function readContext() {
      var bridge = window.__BI_MARKET_INSIGHT__;
      if (!bridge) return null;
      if (typeof bridge.getContext === 'function') return asRecord(bridge.getContext());
      return asRecord(bridge);
    }

    var context = readContext();
    if (!context) {
      return {
        pageDataState: 'filter-loading',
        pageTitle: pageTitle,
        diagnostics: ['\u672A\u8BFB\u53D6\u5230 BI \u9875\u9762\u53C2\u6570']
      };
    }

    var filter = asRecord(context.filter) || {};
    var query = asRecord(context.queryParams) || {};
    var apiBase = cleanText(window.__BI_API_BASE__);
    var platform = cleanText(filter.platform);
    var platformLabel = cleanText(filter.platformLabel || filter.platformName || platform);
    var datesType = cleanText(filter.datesType || filter.daysType).toLowerCase();
    var queryCateId = cleanText(query.cateId);
    var queryStartMonth = normalizeMonth(query.startMonth);
    var queryEndMonth = normalizeMonth(query.endMonth);
    var cateId = cleanText(queryCateId || filter.cateId || filter.categoryId);
    var categoryName = cleanText(query.categoryName || filter.categoryName);
    var categoryLevel = cleanText(query.categoryLevel || filter.categoryLevel);
    var startMonth = queryStartMonth || normalizeMonth(filter.startMonth);
    var endMonth = queryEndMonth || normalizeMonth(filter.endMonth);
    var timeLabel = cleanText(filter.timeLabel) || Array.from(new Set([startMonth, endMonth].filter(Boolean))).join('~');
    var displayMissing = [];
    var requestMissing = [];
    var diagnostics = [];
    if (!apiBase) displayMissing.push('apiBase');
    if (!datesType) displayMissing.push('datesType');
    if (!categoryName) displayMissing.push('categoryName');
    if (!queryCateId) requestMissing.push('cateId');
    if (cateId === '0') requestMissing.push('cateId!=0');
    if (!queryStartMonth) requestMissing.push('startMonth');
    if (!queryEndMonth) requestMissing.push('endMonth');
    if (displayMissing.length) diagnostics.push('BI \u9875\u9762\u53C2\u6570\u672A\u5B8C\u6574\u6302\u8F7D: ' + displayMissing.join(', '));
    if (requestMissing.length) diagnostics.push('BI \u63A5\u53E3\u53C2\u6570\u672A\u5B8C\u6574\u6302\u8F7D: ' + requestMissing.join(', '));

    return {
      pageDataState: diagnostics.length ? 'filter-loading' : 'ready-with-data',
      pageTitle: pageTitle,
      apiBase: apiBase,
      platform: platform,
      platformLabel: platformLabel,
      cateId: cateId,
      categoryName: categoryName,
      categoryLevel: categoryLevel,
      datesType: datesType,
      startMonth: startMonth,
      endMonth: endMonth,
      timeLabel: timeLabel,
      queryParams: {
        cateId: queryCateId || undefined,
        categoryName: cleanText(query.categoryName) || undefined,
        categoryLevel: cleanText(query.categoryLevel) || undefined,
        startMonth: queryStartMonth || undefined,
        endMonth: queryEndMonth || undefined
      },
      diagnostics: diagnostics.length ? diagnostics : undefined
    };
  } catch (err) {
    return { pageDataState: 'unknown', pageTitle: document.title || 'BI \u7CFB\u7EDF', diagnostics: ['\u9875\u9762\u72B6\u6001\u8BFB\u53D6\u5931\u8D25'] };
  }
})()`;

// packages/xs/bi/market-insight/viewmodel.ts
function biMarketInsightPendingWelcome(data) {
  const missing = [];
  const cateId = String(data.filter.cateId ?? "").trim();
  const categoryName = String(data.filter.categoryName ?? "").trim();
  if (!categoryName || !cateId || cateId === "0") missing.push("\u9009\u62E9\u5177\u4F53\u7C7B\u76EE");
  if (!String(data.filter.datesType ?? "").trim()) missing.push("\u9009\u62E9\u65F6\u95F4\u7C7B\u578B");
  if (!String(data.filter.startMonth ?? "").trim() || !String(data.filter.endMonth ?? "").trim()) {
    missing.push("\u9009\u62E9\u65F6\u95F4\u8303\u56F4");
  }
  const actionText = missing.length ? `\u8BF7\u5148${joinChineseList(missing)}` : "\u8BF7\u7B49\u5F85\u9875\u9762\u7B5B\u9009\u6761\u4EF6\u52A0\u8F7D\u5B8C\u6210";
  return `${actionText}\u3002\u5B8C\u6210\u540E\u5373\u53EF\u8BA9\u8FBE\u6BD4\u5206\u6790\u5F53\u524D\u7C7B\u76EE\u7684\u5E02\u573A\u6D1E\u5BDF\u6570\u636E\u3002`;
}
function biMarketInsightViewModel(payload, url, sourceTitle) {
  const data = payload.data;
  const analyzable = biMarketInsightIsAnalyzable(data);
  const initialLoading = biMarketInsightIsInitialLoading(data);
  const pendingMessage = biMarketInsightPendingWelcome(data);
  return {
    schemaVersion: 1,
    ...initialLoading ? { contentState: "loading" } : {},
    site: "generic",
    platform: "third-party-data",
    module: `bi.${BI_MARKET_INSIGHT_MODULE}`,
    pageType: "report",
    identity: {
      key: `bi:${BI_MARKET_INSIGHT_MODULE}`,
      stableKey: biMarketInsightScopeKey(data),
      displayKey: BI_MARKET_INSIGHT_TITLE,
      sourceUrl: url,
      sourceTitle,
      entityType: "report",
      entityId: BI_MARKET_INSIGHT_MODULE
    },
    scope: { entityKey: `bi:${BI_MARKET_INSIGHT_MODULE}`, datasetKey: biMarketInsightDatasetKey(data), cacheKey: biMarketInsightScopeKey(data) },
    refreshPolicy: defaultRefreshPolicy(),
    resources: [],
    card: {
      title: BI_SYSTEM_DISPLAY_NAME,
      info: info(biMarketInsightModuleTitle(data), [
        `\u5E73\u53F0\uFF1A${data.filter.platformLabel || data.filter.platform || "\u672A\u8BC6\u522B"}`,
        `\u7C7B\u76EE\uFF1A${biMarketInsightCategoryText(data.filter)}`,
        `\u7EDF\u8BA1\u65F6\u95F4\uFF1A${biMarketInsightTimeText(data.filter)}`
      ]),
      sections: analyzable || initialLoading ? [] : [statusSection("bi-market-insight-pending", "\u6682\u4E0D\u53EF\u5206\u6790", pendingMessage, "warning")]
    },
    suggestions: analyzable ? [{
      id: BI_MARKET_INSIGHT_ANALYSIS_ACTION_ID,
      type: "managed-analysis",
      label: BI_MARKET_INSIGHT_ANALYSIS_LABEL,
      prompt: BI_MARKET_INSIGHT_ANALYSIS_LABEL
    }] : [],
    references: [],
    message: analyzable ? `\u5DF2\u8BFB\u53D6\u5F53\u524D${BI_MARKET_INSIGHT_TITLE}\u9875\uFF1A

${biMarketInsightContextText(data.filter)}

\u76F4\u63A5\u8F93\u5165\u4F60\u60F3\u4E86\u89E3\u7684\u95EE\u9898\uFF0C\u6211\u4F1A\u7ED3\u5408\u5F53\u524D\u5E02\u573A\u6D1E\u5BDF\u6570\u636E\u6301\u7EED\u5206\u6790\u3002` : initialLoading ? void 0 : pendingMessage,
    diagnostics: diagnostics(data.diagnostics)
  };
}
function buildBiMarketInsightViewModel(input) {
  return biMarketInsightViewModel(input.payload, input.url, input.title);
}

// packages/xs/bi/market-insight/index.ts
var biMarketInsightPage = createBiPageModule({
  id: "builtin:bi-market-insight",
  conversationPage: "market-insight",
  match: (context) => isBiMarketInsightUrl(context.url),
  async read(context) {
    const probe = await readBiPageProbe(context, BI_MARKET_INSIGHT_PROBE_JS, narrowBiMarketInsightProbeResult);
    return emptyBiMarketInsightPayload({
      url: context.url,
      title: probe.pageTitle || context.title,
      pageDataState: probe.pageDataState,
      apiBase: probe.apiBase,
      filter: probe.filter,
      queryParams: probe.queryParams,
      diagnostics: probe.diagnostics
    });
  },
  viewModel(data, context) {
    return buildBiMarketInsightViewModel({
      payload: { data },
      url: context.url,
      title: context.title
    });
  },
  readiness: {
    isReady: biMarketInsightIsAnalyzable,
    canKeepPending: biMarketInsightIsPanelOpenable
  }
});

// packages/xs/bi/market-ranking/normalize.ts
function emptyBiMarketRankingPayload(input) {
  const filter = normalizeBiMarketRankingFilter(input.filter);
  const queryParams = normalizeBiMarketRankingQueryParams(input.queryParams);
  return {
    url: input.url,
    pageTitle: input.title,
    capturedAt: (/* @__PURE__ */ new Date()).toISOString(),
    pageState: "market-ranking",
    pageDataState: normalizePageDataState5(input.pageDataState, filter, queryParams),
    filter,
    queryParams,
    diagnostics: input.diagnostics
  };
}
function narrowBiMarketRankingProbeResult(value) {
  const record20 = asRecord11(value);
  const filter = normalizeBiMarketRankingFilter(asRecord11(record20?.filter) ?? void 0);
  const queryParams = normalizeBiMarketRankingQueryParams(
    asRecord11(record20?.queryParams) ?? void 0
  );
  return {
    pageDataState: normalizePageDataState5(record20?.pageDataState, filter, queryParams),
    pageTitle: text19(record20?.pageTitle) || void 0,
    filter,
    queryParams,
    diagnostics: Array.isArray(record20?.diagnostics) ? record20.diagnostics.map(text19).filter(Boolean) : void 0
  };
}
function normalizeBiMarketRankingFilter(input) {
  const dateRange = asRecord11(input?.dateRange);
  return {
    rankType: normalizeRankingType(input?.rankType),
    rankLabel: text19(input?.rankLabel) || void 0,
    platform: text19(input?.platform) || void 0,
    categoryId: text19(input?.categoryId) || void 0,
    categoryName: text19(input?.categoryName) || void 0,
    categoryPath: stringArray(input?.categoryPath),
    categoryFullName: stringArray(input?.categoryFullName),
    datesType: normalizeDatesType2(input?.datesType),
    dateRange: dateRange ? {
      start: normalizeMonth4(dateRange.start) || void 0,
      end: normalizeMonth4(dateRange.end) || void 0
    } : void 0
  };
}
function normalizeBiMarketRankingQueryParams(input) {
  const queryParams = {
    categoryId: text19(input?.categoryId) || void 0,
    month: normalizeMonth4(input?.month) || void 0,
    startMonth: normalizeMonth4(input?.startMonth) || void 0,
    endMonth: normalizeMonth4(input?.endMonth) || void 0
  };
  return Object.values(queryParams).some(Boolean) ? queryParams : void 0;
}
function normalizePageDataState5(value, filter, queryParams) {
  const raw = text19(value);
  if (raw === "filter-loading" || raw === "ready-with-data" || raw === "unsupported" || raw === "unknown") {
    return raw;
  }
  if (!filter.rankType) return "unsupported";
  return queryParams?.categoryId ? "ready-with-data" : "filter-loading";
}
function normalizeRankingType(value) {
  const rankType = text19(value);
  return rankType === "product" || rankType === "store" || rankType === "brand" ? rankType : void 0;
}
function normalizeDatesType2(value) {
  const datesType = text19(value);
  return datesType === "month" || datesType === "lastYear1" ? datesType : void 0;
}
function normalizeMonth4(value) {
  const raw = text19(value);
  if (/^\d{4}-\d{2}$/.test(raw)) return raw;
  if (/^\d{6}$/.test(raw)) return `${raw.slice(0, 4)}-${raw.slice(4)}`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw.slice(0, 7);
  return "";
}
function stringArray(value) {
  return Array.isArray(value) ? value.map(text19).filter(Boolean) : [];
}
function text19(value) {
  return value == null ? "" : String(value).trim();
}
function asRecord11(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/market-ranking/probe.ts
var BI_MARKET_RANKING_PROBE_JS = `(function(){
  try {
    var pageTitle = (document.title || 'BI \u7CFB\u7EDF').slice(0, 120);
    function cleanText(value) {
      return String(value == null ? '' : value).replace(/\\s+/g, ' ').trim();
    }
    function asRecord(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    }
    function clonePlain(value) {
      if (value == null) return undefined;
      if (Array.isArray(value)) return value.map(clonePlain).filter(function(item) { return item !== undefined; });
      if (typeof value === 'object') {
        var output = {};
        Object.keys(value).forEach(function(key) {
          var cloned = clonePlain(value[key]);
          if (cloned !== undefined) output[key] = cloned;
        });
        return output;
      }
      if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return value;
      return undefined;
    }
    function readContext() {
      var bridge = window.__BI_MARKET_RANKING__;
      if (!bridge) return null;
      if (typeof bridge.getContext === 'function') return asRecord(bridge.getContext());
      return asRecord(bridge);
    }

    var context = readContext();
    if (!context) {
      return {
        pageDataState: 'filter-loading',
        pageTitle: pageTitle,
        diagnostics: ['\u672A\u8BFB\u53D6\u5230 BI \u6392\u884C\u699C\u9875\u9762\u53C2\u6570']
      };
    }

    var filter = asRecord(context.filter) || {};
    var queryParams = asRecord(context.queryParams) || {};
    var rankType = cleanText(context.rankType || filter.rankType);
    var supported = rankType === 'product' || rankType === 'store' || rankType === 'brand';
    var ready = context.ready === true;
    var diagnostics = [];
    if (!supported) diagnostics.push('\u5F53\u524D\u6392\u884C\u699C\u7C7B\u578B\u4E0D\u652F\u6301\u4FA7\u8FB9\u680F');
    if (supported && !ready) diagnostics.push('BI \u6392\u884C\u699C\u7B5B\u9009\u6761\u4EF6\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210');

    return {
      pageDataState: !supported ? 'unsupported' : ready ? 'ready-with-data' : 'filter-loading',
      pageTitle: pageTitle,
      filter: clonePlain(Object.assign({}, filter, { rankType: rankType })),
      queryParams: clonePlain(queryParams),
      diagnostics: diagnostics.length ? diagnostics : undefined
    };
  } catch (err) {
    return {
      pageDataState: 'unknown',
      pageTitle: document.title || 'BI \u7CFB\u7EDF',
      diagnostics: ['\u6392\u884C\u699C\u9875\u9762\u72B6\u6001\u8BFB\u53D6\u5931\u8D25']
    };
  }
})()`;

// packages/xs/bi/market-ranking/viewmodel.ts
function buildBiMarketRankingViewModel(input) {
  const data = input.payload.data;
  const title = biMarketRankingTitle(data);
  const analyzable = biMarketRankingIsAnalyzable(data);
  const defaultQuery = biMarketRankingDefaultQuery(data);
  return {
    schemaVersion: 1,
    contentState: analyzable ? "ready" : "loading",
    site: "generic",
    platform: "third-party-data",
    module: `bi.${BI_MARKET_RANKING_MODULE}`,
    pageType: "report",
    identity: {
      key: `bi:${BI_MARKET_RANKING_MODULE}:${data.filter.rankType ?? "unknown"}`,
      stableKey: biMarketRankingScopeKey(data),
      displayKey: title,
      sourceUrl: input.url,
      sourceTitle: input.title,
      entityType: "report",
      entityId: `${BI_MARKET_RANKING_MODULE}:${data.filter.rankType ?? "unknown"}`
    },
    scope: {
      entityKey: `bi:${BI_MARKET_RANKING_MODULE}`,
      datasetKey: biMarketRankingDatasetKey(data),
      cacheKey: biMarketRankingScopeKey(data)
    },
    refreshPolicy: defaultRefreshPolicy(),
    resources: [],
    card: {
      title: BI_SYSTEM_DISPLAY_NAME,
      info: info(title, [
        `\u5E73\u53F0\uFF1A${data.filter.platform || "\u672A\u8BC6\u522B"}`,
        `\u7C7B\u76EE\uFF1A${biMarketRankingCategoryText(data)}`,
        `\u7EDF\u8BA1\u65F6\u95F4\uFF1A${biMarketRankingTimeText(data)}`
      ]),
      sections: []
    },
    suggestions: analyzable ? [{
      id: BI_MARKET_RANKING_ANALYSIS_ACTION_ID,
      type: "managed-analysis",
      label: biMarketRankingSuggestion(data),
      prompt: defaultQuery,
      managedAnalysis: BI_MANAGED_ANALYSIS_CONTINUOUS
    }] : [],
    references: [],
    message: analyzable ? `\u5DF2\u8BFB\u53D6\u5F53\u524D${title}\uFF1A

${biMarketRankingContextText(data)}

\u76F4\u63A5\u8F93\u5165\u4F60\u60F3\u4E86\u89E3\u7684\u95EE\u9898\uFF0C\u6211\u4F1A\u7ED3\u5408\u5F53\u524D\u6392\u884C\u699C\u6570\u636E\u6301\u7EED\u5206\u6790\u3002` : void 0,
    diagnostics: diagnostics(data.diagnostics)
  };
}

// packages/xs/bi/market-ranking/index.ts
var biMarketRankingPage = createBiPageModule({
  id: "builtin:bi-market-ranking",
  conversationPage: "market-ranking",
  match: (context) => isBiMarketRankingUrl(context.url),
  async read(context) {
    const probe = await readBiPageProbe(
      context,
      BI_MARKET_RANKING_PROBE_JS,
      narrowBiMarketRankingProbeResult
    );
    return emptyBiMarketRankingPayload({
      url: context.url,
      title: probe.pageTitle || context.title,
      pageDataState: probe.pageDataState,
      filter: probe.filter,
      queryParams: probe.queryParams,
      diagnostics: probe.diagnostics
    });
  },
  viewModel(data, context) {
    return buildBiMarketRankingViewModel({
      payload: { data },
      url: context.url,
      title: context.title
    });
  },
  readiness: {
    isReady: biMarketRankingIsAnalyzable,
    canKeepPending: biMarketRankingIsPanelOpenable
  }
});

// packages/xs/bi/manifest.ts
var biPlatformManifest = {
  schemaVersion: 1,
  packageId: "bi",
  displayName: "BI \u7CFB\u7EDF",
  version: "1.0.96",
  clientVersion: {
    stable: "3.0.40",
    preview: "3.0.32"
  },
  platform: "bi",
  sites: ["bi"],
  pages: [
    {
      id: "builtin:bi-channel-overview",
      path: "channel-overview",
      type: "report",
      docs: "docs/xs/bi/channel-overview.md"
    },
    {
      id: "builtin:bi-channel-analysis",
      path: "channel-analysis",
      type: "report",
      docs: "docs/xs/bi/channel-detail.md"
    },
    {
      id: "builtin:bi-channel-analysis-new",
      path: "channel-analysis-new",
      type: "report",
      docs: "docs/xs/bi/channel-analysis-new.md"
    },
    {
      id: "builtin:bi-product-overview",
      path: "product-overview",
      type: "report",
      docs: "docs/xs/bi/product-overview.md"
    },
    {
      id: "builtin:bi-product-panorama",
      path: "product-panorama",
      type: "report",
      docs: "docs/xs/bi/product-panorama.md"
    },
    {
      id: "builtin:bi-product-operation",
      path: "product-operation",
      type: "report",
      docs: "docs/xs/bi/product-operation.md"
    },
    {
      id: "builtin:bi-product-stock",
      path: "product-stock",
      type: "report",
      docs: "docs/xs/bi/product-stock.md"
    },
    {
      id: "builtin:bi-hp-overview",
      path: "hp-overview",
      type: "report",
      docs: "docs/xs/bi/REPORT_MODULE_ARCHITECTURE.md"
    },
    {
      id: "builtin:bi-hp-panorama",
      path: "hp-panorama",
      type: "report",
      docs: "docs/xs/bi/REPORT_MODULE_ARCHITECTURE.md"
    },
    {
      id: "builtin:bi-team-overview",
      path: "team-overview",
      type: "report",
      docs: "docs/xs/bi/REPORT_MODULE_ARCHITECTURE.md"
    },
    {
      id: "builtin:bi-team-member-detail",
      path: "team-member-detail",
      type: "report",
      docs: "docs/xs/bi/REPORT_MODULE_ARCHITECTURE.md"
    },
    {
      id: "builtin:bi-product-development",
      path: "product-development",
      conversationActions: biConversationActions("product-development"),
      type: "report",
      docs: "docs/xs/bi/README.md"
    },
    {
      id: "builtin:bi-title-optimize",
      path: "title-optimize",
      conversationActions: biConversationActions("title-optimize"),
      type: "report",
      docs: "docs/xs/bi/title-optimize.md"
    },
    {
      id: "builtin:bi-demand-trend",
      path: "demand-trend",
      conversationActions: biConversationActions("demand-trend"),
      type: "report",
      docs: "docs/xs/bi/demand-trend.md"
    },
    {
      id: "builtin:bi-market-cap",
      path: "market-cap",
      type: "report",
      docs: "docs/xs/bi/market-cap.md"
    },
    {
      id: "builtin:bi-market-competition",
      path: "market-competition",
      type: "report",
      docs: "docs/xs/bi/market-competition.md"
    },
    {
      id: "builtin:bi-market-competition-daily",
      path: "market-competition-daily",
      type: "report",
      docs: "docs/xs/bi/market-competition-daily.md"
    },
    {
      id: "builtin:bi-market-insight",
      path: "market-insight",
      conversationActions: biConversationActions("market-insight"),
      type: "report",
      docs: "docs/xs/bi/market-insight.md"
    },
    {
      id: "builtin:bi-market-ranking",
      path: "market-ranking",
      conversationActions: biConversationActions("market-ranking"),
      type: "report",
      docs: "docs/xs/bi/stream-ai-component-api.md"
    },
    {
      id: "builtin:bi-evaluation",
      path: "evaluation",
      conversationActions: biConversationActions("evaluation"),
      type: "report",
      docs: "docs/xs/bi/evaluation.md"
    },
    {
      id: "builtin:bi-category-layout",
      path: "category-layout",
      conversationActions: biConversationActions("category-layout"),
      type: "report",
      docs: "docs/xs/bi/category-layout.md"
    },
    {
      id: "builtin:bi-new-monitoring",
      path: "new-monitoring",
      type: "report",
      docs: "docs/xs/bi/new-monitoring.md"
    },
    {
      id: "builtin:bi-price-monitoring",
      path: "price-monitoring",
      type: "report",
      docs: "docs/xs/bi/price-monitoring.md"
    },
    {
      id: "builtin:bi-multi-channel-promotion",
      path: "multi-channel-promotion",
      type: "report",
      docs: "docs/xs/bi/multi-channel-promotion.md"
    },
    {
      id: "builtin:bi-multi-channel-selection",
      path: "multi-channel-selection",
      type: "report",
      docs: "docs/xs/bi/multi-channel-selection.md"
    },
    {
      id: "builtin:bi-price-segment-analysis",
      path: "price-segment-analysis",
      type: "report",
      docs: "docs/xs/bi/price-segment-analysis.md"
    },
    {
      id: "builtin:bi-selection-analysis",
      path: "selection-analysis",
      type: "report",
      docs: "docs/xs/bi/selection-analysis.md"
    },
    {
      id: "builtin:bi-order-inquiry",
      path: "order-inquiry",
      type: "report",
      docs: "docs/xs/bi/order-inquiry.md"
    },
    {
      id: "builtin:bi-explosive-build-detail",
      path: "explosive-build-detail",
      type: "report",
      docs: "docs/xs/bi/explosive-build-detail.md"
    },
    {
      id: "builtin:bi-similar-analysis-detail",
      path: "similar-analysis-detail",
      type: "report",
      docs: "docs/xs/bi/similar-analysis-detail.md"
    },
    {
      id: "builtin:bi-client-manage-open-sea",
      path: "client-manage-open-sea",
      type: "report",
      docs: "docs/xs/bi/client-manage-open-sea.md"
    },
    {
      id: "builtin:bi-project-board-managed-stores",
      path: "project-board-managed-stores",
      type: "report",
      docs: "docs/xs/bi/project-board-managed-stores.md"
    },
    {
      id: "builtin:bi-boundary-explore-popular",
      path: "boundary-explore-popular",
      type: "report",
      docs: "docs/xs/bi/boundary-explore-popular.md"
    }
  ]
};

// packages/xs/bi/navigation.ts
function resolveBiSidePanelNavigation(previousUrl, url) {
  const nextPage = biSystemPageKind(url);
  if (!nextPage) return { openable: false };
  if (previousUrl === url) return { openable: true, action: "keep" };
  const previousPage = biSystemPageKind(previousUrl);
  if ((nextPage === "channel-overview" || nextPage === "channel-analysis" || nextPage === "channel-analysis-new" || nextPage === "product-overview" || nextPage === "product-panorama" || nextPage === "product-operation" || nextPage === "product-stock" || nextPage === "hp-overview" || nextPage === "hp-panorama" || nextPage === "team-overview" || nextPage === "team-member-detail" || nextPage === "market-cap" || nextPage === "market-competition" || nextPage === "market-competition-daily" || nextPage === "multi-channel-promotion" || nextPage === "multi-channel-selection" || nextPage === "price-segment-analysis" || nextPage === "selection-analysis" || nextPage === "new-monitoring" || nextPage === "price-monitoring" || nextPage === "order-inquiry" || nextPage === "explosive-build-detail" || nextPage === "similar-analysis-detail" || nextPage === "client-manage-open-sea" || nextPage === "project-board-managed-stores" || nextPage === "boundary-explore-popular") && previousPage === nextPage) {
    return { openable: true, action: "update" };
  }
  return { openable: true, action: "reload" };
}

// packages/xs/bi/product-development/model.ts
var BI_PRODUCT_DEVELOPMENT_MODULE = "product-development";
var BI_PRODUCT_DEVELOPMENT_TITLE = "\u4EA7\u54C1\u9700\u6C42\u5206\u6790";
var BI_PRODUCT_DEVELOPMENT_ANALYSIS_ACTION_ID = "bi-product-development-analysis";
var BI_PRODUCT_DEVELOPMENT_ROOT_DEMAND_ANALYSIS_LABEL = "\u5206\u6790\u4E00\u4E0B\u5F53\u524D\u7C7B\u76EE\u7684\u8BCD\u6839\u548C\u9700\u6C42\u76F8\u5173\u6570\u636E";
function biProductDevelopmentDatasetKey(data) {
  const filter = data.filter;
  const query = data.queryParams;
  return JSON.stringify({
    module: BI_PRODUCT_DEVELOPMENT_MODULE,
    platform: keyPart4(query?.platform),
    cateId: keyPart4(query?.cateId),
    categoryName: keyPart4(query?.categoryName),
    date: keyPart4(query?.date),
    timeLabel: keyPart4(filter.timeLabel),
    start: keyPart4(filter.dateRange?.start),
    end: keyPart4(filter.dateRange?.end),
    datesType: keyPart4(query?.datesType),
    shopId: keyPart4(query?.shopId),
    shopPlatform: keyPart4(query?.shopPlatform)
  });
}
function biProductDevelopmentScopeKey(data) {
  return `bi:product-development:${stableHash6(biProductDevelopmentDatasetKey(data))}`;
}
function biProductDevelopmentIsAnalyzable(data) {
  const query = data.queryParams;
  return data.pageState === "product-development" && data.pageDataState === "ready-with-data" && Boolean(
    keyPart4(query?.platform) && keyPart4(query?.cateId) && keyPart4(query?.date) && keyPart4(query?.datesType)
  );
}
function biProductDevelopmentIsPanelOpenable(data) {
  return data.pageState === "product-development" && data.pageDataState === "filter-loading";
}
function biProductDevelopmentFilterLabel(data) {
  return biProductDevelopmentFilterText(data.filter);
}
function biProductDevelopmentDefaultQuery(data) {
  const categoryName = (data.queryParams?.categoryName || data.filter.categoryName || data.filter.categoryId || "").trim();
  const leafCategory = categoryName.split(/[>＞/]/).map((part) => part.trim()).filter(Boolean).pop();
  return `\u5206\u6790\u4E00\u4E0B\u5F53\u524D\u7C7B\u76EE\u201C${leafCategory || "\u5F53\u524D\u7C7B\u76EE"}\u201D\u7684\u8BCD\u6839\u548C\u9700\u6C42\u76F8\u5173\u6570\u636E`;
}
function biProductDevelopmentFilterText(filter) {
  return [
    filter.platformLabel || filter.platform || "\u5E73\u53F0\u672A\u8BC6\u522B",
    filter.categoryName || filter.categoryId || "\u7C7B\u76EE\u672A\u8BC6\u522B",
    filter.timeLabel || formatDateRange(filter.dateRange) || "\u65F6\u95F4\u672A\u8BC6\u522B"
  ].join(" \xB7 ");
}
function keyPart4(value) {
  return value == null ? "" : String(value).trim();
}
function formatDateRange(range) {
  if (!range?.start && !range?.end) return "";
  return [range.start ?? "", range.end ?? ""].filter(Boolean).join("~");
}
function stableHash6(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

// packages/xs/bi/product-development/normalize.ts
function emptyBiProductDevelopmentPayload(input) {
  const filter = normalizeFilter(input.filter);
  const queryParams = normalizeQueryParams4(input.queryParams);
  return {
    url: input.url,
    pageTitle: input.title,
    capturedAt: (/* @__PURE__ */ new Date()).toISOString(),
    pageState: "product-development",
    pageDataState: normalizePageDataState6(input.pageDataState, filter, queryParams),
    filter,
    queryParams,
    diagnostics: input.diagnostics
  };
}
function narrowBiProbeResult(value) {
  const record20 = asRecord12(value);
  const filter = normalizeFilter({
    platform: text20(record20?.platform),
    platformLabel: text20(record20?.platformLabel),
    categoryId: text20(record20?.categoryId),
    categoryName: text20(record20?.categoryName),
    timeLabel: text20(record20?.timeLabel),
    dateRange: asDateRange2(record20?.dateRange),
    datesType: text20(record20?.datesType)
  });
  const queryParams = normalizeQueryParams4(asRecord12(record20?.queryParams) ?? void 0);
  return {
    pageDataState: normalizePageDataState6(text20(record20?.pageDataState), filter, queryParams),
    pageTitle: text20(record20?.pageTitle) || void 0,
    filter,
    queryParams,
    diagnostics: Array.isArray(record20?.diagnostics) ? record20.diagnostics.map(text20).filter(Boolean) : void 0
  };
}
function normalizeFilter(input) {
  const platform = normalizePlatform3(text20(input?.platform));
  const platformLabel3 = text20(input?.platformLabel) || platformLabelFor2(platform);
  const dateRange = asDateRange2(input?.dateRange);
  return {
    platform,
    platformLabel: platformLabel3,
    categoryId: text20(input?.categoryId) || void 0,
    categoryName: text20(input?.categoryName),
    timeLabel: text20(input?.timeLabel) || formatDateRange2(dateRange),
    dateRange,
    datesType: text20(input?.datesType) || void 0
  };
}
function normalizeQueryParams4(input) {
  const platform = normalizePlatform3(text20(input?.platform));
  const queryParams = {
    platform: platform || void 0,
    cateId: text20(input?.cateId) || void 0,
    categoryName: text20(input?.categoryName) || void 0,
    date: text20(input?.date) || void 0,
    datesType: text20(input?.datesType) || void 0,
    shopId: text20(input?.shopId) || void 0,
    shopPlatform: text20(input?.shopPlatform) || void 0
  };
  return Object.values(queryParams).some(Boolean) ? queryParams : void 0;
}
function normalizePageDataState6(value, filter, queryParams) {
  const raw = text20(value);
  if (raw === "filter-loading" || raw === "ready-with-data" || raw === "unknown") return raw;
  if (!filter.platform || !filter.categoryName && !filter.categoryId || !filter.timeLabel || !queryParams?.platform || !queryParams.cateId || !queryParams.date || !queryParams.datesType) return "filter-loading";
  return "unknown";
}
function normalizePlatform3(value) {
  const raw = value.trim();
  const upper = raw.toUpperCase();
  if (upper === "\u6DD8\u7CFB" || upper === "\u6DD8\u5B9D" || upper === "\u5929\u732B" || upper === "TB" || upper === "TMALL") return "TX";
  if (upper === "\u6296\u97F3" || upper === "DOUYIN") return "DY";
  return upper || raw;
}
function platformLabelFor2(platform) {
  if (platform === "TX") return "\u6DD8\u7CFB";
  if (platform === "DY") return "\u6296\u97F3";
  return platform;
}
function asDateRange2(value) {
  const record20 = asRecord12(value);
  if (!record20) return void 0;
  const start = text20(record20.start);
  const end = text20(record20.end);
  if (!start && !end) return void 0;
  return { start: start || void 0, end: end || void 0 };
}
function formatDateRange2(range) {
  if (!range?.start && !range?.end) return "";
  return [range.start ?? "", range.end ?? ""].filter(Boolean).join("~");
}
function text20(value) {
  return value == null ? "" : String(value).trim();
}
function asRecord12(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/product-development/probe.ts
var BI_PRODUCT_DEVELOPMENT_PROBE_JS = `(function(){
  try {
    var pageTitle = (document.title || 'BI \u7CFB\u7EDF').slice(0, 120);
    function cleanText(value) {
      return String(value == null ? '' : value).replace(/\\s+/g, ' ').trim();
    }
    function asRecord(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    }
    function cloneDateRange(value) {
      var range = asRecord(value);
      if (!range) return undefined;
      var start = cleanText(range.start);
      var end = cleanText(range.end);
      if (!start && !end) return undefined;
      return { start: start || undefined, end: end || undefined };
    }
    function normalizePlatform(raw, label) {
      var value = cleanText(raw);
      var upper = value.toUpperCase();
      if (upper === '\u6DD8\u7CFB' || upper === '\u6DD8\u5B9D' || upper === '\u5929\u732B' || upper === 'TB' || upper === 'TMALL') value = 'TX';
      else if (upper === '\u6296\u97F3' || upper === 'DOUYIN') value = 'DY';
      else value = upper || value;
      return {
        platform: value,
        platformLabel: cleanText(label) || (value === 'TX' ? '\u6DD8\u7CFB' : value === 'DY' ? '\u6296\u97F3' : value)
      };
    }
    function readContext() {
      var bridge = window.__BI_PRODUCT_DEVELOPMENT__;
      if (!bridge) return null;
      if (typeof bridge.getContext === 'function') return asRecord(bridge.getContext());
      return asRecord(bridge);
    }

    var context = readContext();
    if (!context) {
      return {
        pageDataState: 'filter-loading',
        pageTitle: pageTitle,
        diagnostics: ['\u672A\u8BFB\u53D6\u5230 BI \u9875\u9762\u53C2\u6570']
      };
    }

    var filter = asRecord(context.filter) || {};
    var query = asRecord(context.queryParams) || {};
    var platform = normalizePlatform(filter.platform || query.platform, filter.platformLabel);
    var categoryId = cleanText(filter.categoryId || query.cateId);
    var categoryName = cleanText(filter.categoryName || query.categoryName);
    var timeLabel = cleanText(filter.timeLabel);
    var datesType = cleanText(filter.datesType || query.datesType);
    var queryDate = cleanText(query.date);
    var queryCateId = cleanText(query.cateId);
    var queryCategoryName = cleanText(query.categoryName);
    var dateRange = cloneDateRange(filter.dateRange);
    var missing = [];
    if (!cleanText(query.platform)) missing.push('platform');
    if (!queryCateId) missing.push('cateId');
    if (!categoryName) missing.push('categoryName');
    if (!timeLabel) missing.push('timeLabel');
    if (!queryDate) missing.push('date');
    if (!cleanText(query.datesType)) missing.push('datesType');

    var loading = context.loading === true || context.ready !== true || missing.length > 0;
    return {
      pageDataState: loading ? 'filter-loading' : 'ready-with-data',
      pageTitle: pageTitle,
      platform: platform.platform,
      platformLabel: platform.platformLabel,
      categoryId: categoryId,
      categoryName: categoryName,
      timeLabel: timeLabel,
      dateRange: dateRange,
      datesType: datesType,
      queryParams: {
        platform: cleanText(query.platform) || undefined,
        cateId: queryCateId,
        categoryName: queryCategoryName || undefined,
        date: queryDate,
        datesType: cleanText(query.datesType) || undefined,
        shopId: cleanText(query.shopId) || undefined,
        shopPlatform: cleanText(query.shopPlatform) || undefined
      },
      diagnostics: missing.length ? ['BI \u9875\u9762\u53C2\u6570\u672A\u5B8C\u6574\u6302\u8F7D: ' + missing.join(', ')] : undefined
    };
  } catch (err) {
    return { pageDataState: 'unknown', pageTitle: document.title || 'BI \u7CFB\u7EDF', diagnostics: ['\u9875\u9762\u72B6\u6001\u8BFB\u53D6\u5931\u8D25'] };
  }
})()`;

// packages/xs/bi/product-development/viewmodel.ts
function biProductDevelopmentViewModel(payload, url, sourceTitle) {
  const data = payload.data;
  const filterLabel = biProductDevelopmentFilterLabel(data);
  const datasetKey = biProductDevelopmentDatasetKey(data);
  const stableKey = biProductDevelopmentScopeKey(data);
  const analyzable = biProductDevelopmentIsAnalyzable(data);
  return {
    schemaVersion: 1,
    contentState: analyzable ? "ready" : "loading",
    site: "generic",
    platform: "third-party-data",
    module: `bi.${BI_PRODUCT_DEVELOPMENT_MODULE}`,
    pageType: "report",
    identity: {
      key: `bi:${BI_PRODUCT_DEVELOPMENT_MODULE}`,
      stableKey,
      displayKey: BI_PRODUCT_DEVELOPMENT_TITLE,
      sourceUrl: url,
      sourceTitle,
      entityType: "report",
      entityId: BI_PRODUCT_DEVELOPMENT_MODULE
    },
    scope: { entityKey: `bi:${BI_PRODUCT_DEVELOPMENT_MODULE}`, datasetKey, cacheKey: stableKey },
    refreshPolicy: defaultRefreshPolicy(),
    resources: [],
    card: {
      title: BI_SYSTEM_DISPLAY_NAME,
      info: info(BI_PRODUCT_DEVELOPMENT_TITLE, [
        data.filter.platformLabel || data.filter.platform,
        data.filter.categoryName || data.filter.categoryId,
        data.filter.timeLabel
      ]),
      sections: []
    },
    suggestions: analyzable ? [{
      id: BI_PRODUCT_DEVELOPMENT_ANALYSIS_ACTION_ID,
      type: "managed-analysis",
      label: BI_PRODUCT_DEVELOPMENT_ROOT_DEMAND_ANALYSIS_LABEL,
      prompt: biProductDevelopmentDefaultQuery(data),
      managedAnalysis: BI_MANAGED_ANALYSIS_CONTINUOUS
    }] : [],
    references: [],
    message: analyzable ? `\u5DF2\u8BFB\u53D6\u5F53\u524D${BI_PRODUCT_DEVELOPMENT_TITLE}\u9875\uFF1A${filterLabel}\u3002

\u76F4\u63A5\u8F93\u5165\u4F60\u60F3\u4E86\u89E3\u7684\u95EE\u9898\uFF0C\u6211\u4F1A\u7ED3\u5408\u5F53\u524D\u7C7B\u76EE\u7684\u8BCD\u6839\u548C\u9700\u6C42\u6570\u636E\u6301\u7EED\u5206\u6790\u3002` : void 0,
    diagnostics: diagnostics(data.diagnostics)
  };
}
function buildBiProductDevelopmentViewModel(input) {
  return biProductDevelopmentViewModel(input.payload, input.url, input.title);
}

// packages/xs/bi/product-development/index.ts
var biProductDevelopmentPage = createBiPageModule({
  id: "builtin:bi-product-development",
  conversationPage: "product-development",
  match: (context) => isBiProductDevelopmentUrl(context.url),
  async read(context) {
    const probe = await readBiPageProbe(context, BI_PRODUCT_DEVELOPMENT_PROBE_JS, narrowBiProbeResult);
    return emptyBiProductDevelopmentPayload({
      url: context.url,
      title: probe.pageTitle || context.title,
      pageDataState: probe.pageDataState,
      filter: probe.filter,
      queryParams: probe.queryParams,
      diagnostics: probe.diagnostics
    });
  },
  viewModel(data, context) {
    return buildBiProductDevelopmentViewModel({
      payload: { data },
      url: context.url,
      title: context.title
    });
  },
  readiness: {
    isReady: biProductDevelopmentIsAnalyzable,
    canKeepPending: biProductDevelopmentIsPanelOpenable
  }
});

// packages/xs/bi/reports/multi-channel-promotion/normalize.ts
var MODULE8 = "multi-channel-promotion";
var VERSION8 = 1;
var TABLE_KEY7 = "GoodsPlanVo";
var TABLE_NAME9 = "\u63A8\u5E7F\u8BA1\u5212\u6570\u636E";
var ROUTER_PATH = "/workTable/ztcExtension";
var MAX_QUERY_ROWS7 = 5e4;
var MAX_QUERY_COLUMNS6 = 500;
var MAX_QUERY_BYTES7 = 16 * 1024 * 1024;
var MAX_QUERY_STRING_CHARS7 = 16e3;
var STATES11 = /* @__PURE__ */ new Set([
  "loading",
  "ready",
  "empty",
  "error",
  "authentication-required",
  "unsupported"
]);
var ERROR_CATEGORIES11 = /* @__PURE__ */ new Set([
  "network",
  "parse",
  "server",
  "contract",
  "unknown"
]);
function narrowBiMultiChannelPromotionProbeResult(value) {
  const source = record11(value);
  if (source?.detected !== true) return missingProbe8();
  if (source.ok !== true) {
    return failedProbe8(text21(source.errorCode, 80) || "BRIDGE_READ_FAILED");
  }
  const rawContext = record11(source.context);
  if (text21(rawContext?.module, 80) !== MODULE8 || rawContext?.version !== VERSION8) {
    return failedProbe8("UNSUPPORTED_CONTRACT", "unsupported");
  }
  const producerState = state7(rawContext?.state);
  if (!producerState) return failedProbe8("INVALID_CONTEXT_STATE", "unsupported");
  const subject = record11(rawContext?.subject);
  const shop = record11(subject?.shop);
  const goods = record11(subject?.goods);
  const period = record11(rawContext?.period);
  const rawQueryParams = record11(rawContext?.queryParams);
  const normalized = {
    state: producerState,
    companyName: text21(rawContext?.companyName, 300),
    platform: text21(rawContext?.platform, 20),
    activeTab: text21(rawContext?.activeTab, 40),
    subject: {
      shop: {
        id: text21(shop?.id, 300),
        name: text21(shop?.name, 300),
        platform: text21(shop?.platform, 40)
      },
      goods: {
        id: text21(goods?.id, 300),
        name: text21(goods?.name, 500)
      }
    },
    period: {
      startDate: date3(period?.startDate),
      endDate: date3(period?.endDate),
      daysType: text21(period?.daysType, 40)
    },
    queryParams: normalizeQueryParams5(rawQueryParams),
    resource: normalizeResource8(rawContext?.resource),
    ...normalizeError8(rawContext?.error) ? { error: normalizeError8(rawContext?.error) } : {},
    updatedAt: integer11(rawContext?.updatedAt, 0, Number.MAX_SAFE_INTEGER)
  };
  if (!validContext8(
    normalized,
    source.queryAvailable === true,
    typeof rawQueryParams?.isUnbound === "boolean"
  )) {
    return failedProbe8("INVALID_CONTEXT", "unsupported");
  }
  return {
    detected: true,
    queryAvailable: source.queryAvailable === true,
    context: normalized
  };
}
function narrowBiMultiChannelPromotionQueryResult(value) {
  const source = record11(value);
  if (source?.ok !== true) {
    return queryFailure8(text21(source?.errorCode, 80) || "BRIDGE_QUERY_FAILED");
  }
  const result = record11(source.result);
  if (text21(result?.module, 80) !== MODULE8 || result?.version !== VERSION8) {
    return queryFailure8("UNSUPPORTED_QUERY_CONTRACT", "unsupported");
  }
  const resultState = state7(result?.state);
  if (!resultState || resultState === "loading") {
    return queryFailure8("INVALID_QUERY_STATE");
  }
  const error = normalizeError8(result?.error);
  if (resultState !== "ready" && resultState !== "empty") {
    return {
      state: resultState,
      data: null,
      ...error ? { error } : {}
    };
  }
  const data = record11(result?.data);
  const columns = Array.isArray(data?.columnInfo) ? data.columnInfo : null;
  const rows = Array.isArray(data?.columnData) ? data.columnData : null;
  if (columns && rows && (columns.length > MAX_QUERY_COLUMNS6 || rows.length > MAX_QUERY_ROWS7)) {
    return queryFailure8("REPORT_TOO_LARGE", "unsupported");
  }
  if (!data || !columns || !rows || text21(data.tableKey, 200) !== TABLE_KEY7 || rows.length > 0 && columns.length === 0 || columns.some((column) => !validColumn4(column)) || rows.some((row) => !record11(row)) || resultState === "ready" && rows.length === 0 || resultState === "empty" && rows.length > 0) {
    return queryFailure8("INVALID_QUERY_DATA");
  }
  if (!queryDataWithinLimits5(data)) {
    return queryFailure8("REPORT_TOO_LARGE", "unsupported");
  }
  return { state: resultState, data };
}
function normalizeResource8(value) {
  const source = record11(value);
  const resourceState = state7(source?.state) ?? "unsupported";
  const error = normalizeError8(source?.error);
  if (resourceState !== "ready") {
    return {
      state: resourceState,
      tableKey: TABLE_KEY7,
      tableName: TABLE_NAME9,
      queryKey: "",
      ...error ? { error } : {}
    };
  }
  const tableKey = text21(source?.tableKey, 200);
  const tableName = text21(source?.tableName, 300);
  const queryKey = text21(source?.queryKey, 500);
  if (tableKey !== TABLE_KEY7 || tableName !== TABLE_NAME9 || !queryKey) {
    return {
      state: "unsupported",
      tableKey: TABLE_KEY7,
      tableName: TABLE_NAME9,
      queryKey: "",
      error: {
        category: "contract",
        code: "INVALID_RESOURCE_CONTRACT",
        retryable: false
      }
    };
  }
  return { state: "ready", tableKey, tableName, queryKey };
}
function normalizeQueryParams5(value) {
  const source = record11(value);
  return {
    goodsId: text21(source?.goodsId, 300),
    recordId: text21(source?.recordId, 300),
    startDate: date3(source?.startDate),
    endDate: date3(source?.endDate),
    isUnbound: source?.isUnbound === true,
    routerPath: text21(source?.routerPath, 200),
    analysisMode: text21(source?.analysisMode, 40)
  };
}
function validContext8(context, queryAvailable, hasBooleanIsUnbound) {
  if (context.state !== "ready") return true;
  const query = context.queryParams;
  return Boolean(
    queryAvailable && hasBooleanIsUnbound && context.companyName && context.platform === "TX" && context.activeTab === "1" && context.subject.shop.id && context.subject.goods.id && context.period.startDate && context.period.endDate && query.goodsId === context.subject.goods.id && query.recordId && query.startDate === context.period.startDate && query.endDate === context.period.endDate && query.routerPath === ROUTER_PATH && query.analysisMode && context.resource.state === "ready"
  );
}
function missingProbe8() {
  return {
    detected: false,
    queryAvailable: false,
    context: emptyContext8("loading")
  };
}
function failedProbe8(code, failedState = "error") {
  return {
    detected: true,
    queryAvailable: false,
    context: {
      ...emptyContext8(failedState),
      error: {
        category: "contract",
        code,
        retryable: failedState !== "unsupported"
      }
    }
  };
}
function emptyContext8(contextState) {
  return {
    state: contextState,
    companyName: "",
    platform: "",
    activeTab: "",
    subject: {
      shop: { id: "", name: "", platform: "" },
      goods: { id: "", name: "" }
    },
    period: { startDate: "", endDate: "", daysType: "" },
    queryParams: {
      goodsId: "",
      recordId: "",
      startDate: "",
      endDate: "",
      isUnbound: false,
      routerPath: "",
      analysisMode: ""
    },
    resource: {
      state: contextState,
      tableKey: TABLE_KEY7,
      tableName: TABLE_NAME9,
      queryKey: ""
    },
    updatedAt: 0
  };
}
function queryFailure8(code, failedState = "error") {
  return {
    state: failedState,
    data: null,
    error: {
      category: "contract",
      code,
      retryable: failedState !== "unsupported"
    }
  };
}
function normalizeError8(value) {
  const source = record11(value);
  if (!source) return null;
  const category = text21(source.category, 20);
  const code = text21(source.code, 80);
  if (!ERROR_CATEGORIES11.has(category) || !code) return null;
  return { category, code, retryable: source.retryable === true };
}
function state7(value) {
  const normalized = text21(value, 40);
  return STATES11.has(normalized) ? normalized : null;
}
function validColumn4(value) {
  const source = record11(value);
  return Boolean(source && text21(source.columnKey || source.field, 500));
}
function queryDataWithinLimits5(value) {
  let hasOversizedString = false;
  try {
    const serialized = JSON.stringify(value, (_key, item) => {
      if (typeof item === "string" && item.length > MAX_QUERY_STRING_CHARS7) {
        hasOversizedString = true;
      }
      return item;
    });
    return Boolean(
      serialized && !hasOversizedString && new TextEncoder().encode(serialized).byteLength <= MAX_QUERY_BYTES7
    );
  } catch {
    return false;
  }
}
function date3(value) {
  const normalized = text21(value, 20);
  return /^\d{4}-\d{2}-\d{2}$/.test(normalized) ? normalized : "";
}
function integer11(value, minimum, maximum) {
  return typeof value === "number" && Number.isInteger(value) ? Math.min(maximum, Math.max(minimum, value)) : minimum;
}
function text21(value, maximum) {
  return value == null ? "" : String(value).trim().slice(0, maximum);
}
function record11(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/multi-channel-promotion/probe.ts
var BI_MULTI_CHANNEL_PROMOTION_PROBE_JS = `(function(){
  try {
    function record(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    }
    function clonePlain(value, depth) {
      if (value == null) return null;
      if (typeof value === 'string') return value.slice(0, 2000);
      if (typeof value === 'boolean') return value;
      if (typeof value === 'number') return Number.isFinite(value) ? value : null;
      if (depth >= 7 || typeof value !== 'object') return null;
      if (Array.isArray(value)) {
        return value.slice(0, 50).map(function(item) {
          return clonePlain(item, depth + 1);
        });
      }
      var source = record(value);
      if (!source) return null;
      var output = {};
      Object.keys(source).slice(0, 80).forEach(function(key) {
        output[key] = clonePlain(source[key], depth + 1);
      });
      return output;
    }
    var bridge = window.__BI_MULTI_CHANNEL_PROMOTION__;
    if (!record(bridge)) return { detected: false };
    if (typeof bridge.getContext !== 'function') {
      return { detected: true, ok: false, errorCode: 'BRIDGE_CONTEXT_UNAVAILABLE' };
    }
    return {
      detected: true,
      ok: true,
      queryAvailable: typeof bridge.queryReport === 'function',
      context: clonePlain(bridge.getContext(), 0)
    };
  } catch (error) {
    return { detected: true, ok: false, errorCode: 'BRIDGE_READ_FAILED' };
  }
})()`;
function buildBiMultiChannelPromotionQueryJs(tableKey, queryKey) {
  const request = JSON.stringify({
    module: "multi-channel-promotion",
    version: 1,
    tableKey,
    queryKey
  });
  return `(async function(){
    try {
      var bridge = window.__BI_MULTI_CHANNEL_PROMOTION__;
      if (!bridge || typeof bridge.queryReport !== 'function') {
        return { ok: false, errorCode: 'BRIDGE_QUERY_UNAVAILABLE' };
      }
      return { ok: true, result: await bridge.queryReport(${request}) };
    } catch (error) {
      return { ok: false, errorCode: 'BRIDGE_QUERY_FAILED' };
    }
  })()`;
}

// packages/xs/bi/reports/multi-channel-promotion/transformer.ts
var multiChannelPromotionTransformer = ({
  response,
  fileName
}) => {
  const payload = record12(response);
  const rawColumns = Array.isArray(payload?.columnInfo) ? payload.columnInfo : null;
  const rawRows = Array.isArray(payload?.columnData) ? payload.columnData : null;
  if (!payload || !rawColumns || !rawRows) return null;
  const columnInfo = rawColumns.map((value) => {
    const column = record12(value);
    if (!column) return value;
    const sourceKey = text22(column.columnKey || column.field);
    return {
      ...column,
      columnKey: sourceKey === "TransNums" ? "transNums" : sourceKey,
      columnName: text22(column.columnName || column.title) || sourceKey
    };
  });
  const detailRows = rawRows.slice(1);
  return buildBiReportGenericTable({
    ...payload,
    columnInfo,
    columnData: detailRows
  }, fileName);
};
function text22(value) {
  return value == null ? "" : String(value).trim();
}
function record12(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/multi-channel-promotion/index.ts
var MODULE_ID8 = "multi-channel-promotion";
var REPORT_NAME8 = "\u591A\u6E20\u9053\u63A8\u5E7F\u5206\u6790";
var TABLE_KEY8 = "GoodsPlanVo";
var TABLE_NAME10 = "\u63A8\u5E7F\u8BA1\u5212\u6570\u636E";
var TABLE4 = {
  id: "promotion-plans",
  tableKey: TABLE_KEY8,
  title: TABLE_NAME10,
  transform: multiChannelPromotionTransformer
};
var definition8 = {
  id: MODULE_ID8,
  label: REPORT_NAME8,
  capability: "bi.report.multi-channel-promotion.export",
  pages: [{
    id: "builtin:bi-multi-channel-promotion",
    title: REPORT_NAME8,
    match: ({ url }) => isBiMultiChannelPromotionUrl(url),
    adapter: {
      async read(context) {
        const probe = narrowBiMultiChannelPromotionProbeResult(
          await context.evaluate(BI_MULTI_CHANNEL_PROMOTION_PROBE_JS, {
            timeoutMs: 5e3
          })
        );
        if (!probe.detected) return null;
        const resource = probe.context.resource;
        const files = resource.state === "ready" ? [{
          tableKey: resource.tableKey,
          tableName: resource.tableName,
          queryParams: { queryKey: resource.queryKey },
          isLoaded: true
        }] : [];
        return {
          context: probe.context,
          pageReadiness: probe.context.state === "loading" ? "loading" : "ready",
          tabs: [],
          tabsState: "ready",
          activeTabKey: "",
          files,
          filesState: probe.context.state === "loading" ? "loading" : "ready",
          fileCollectionKey: "page"
        };
      },
      async queryTable(context, file) {
        const queryKey = biReportText(file.queryParams.queryKey);
        if (!queryKey) throw new Error("\u5F53\u524D\u63A8\u5E7F\u8BA1\u5212\u67E5\u8BE2\u6761\u4EF6\u5C1A\u672A\u51C6\u5907\u5B8C\u6210\u3002");
        const result = narrowBiMultiChannelPromotionQueryResult(
          await context.evaluate(
            buildBiMultiChannelPromotionQueryJs(file.tableKey, queryKey),
            { timeoutMs: 12e4 }
          )
        );
        if (result.state === "ready" || result.state === "empty") {
          return result.data;
        }
        throw new Error(queryFailureMessage10(result.state, result.error?.code));
      }
    },
    catalog: () => [TABLE4]
  }],
  identities: {
    entity: entityScope8,
    dataset: datasetScope8,
    scope: datasetScope8,
    source: (snapshot, table, file) => ({
      scope: datasetScope8(snapshot),
      resource: table.id,
      queryKey: biReportText(file.queryParams.queryKey)
    }),
    cache: (snapshot, table, file) => ({
      directory: [...outputDirectory10(snapshot)],
      fileName: outputFileName8(snapshot, table),
      resource: table.id,
      queryKey: biReportText(file.queryParams.queryKey)
    })
  },
  presentation: {
    title: () => `\u5DE5\u4F5C\u53F0 > ${REPORT_NAME8}`,
    sectionTitle: "\u53EF\u5BFC\u51FA\u6570\u636E",
    actionLabel: "\u5BFC\u51FA\u63A8\u5E7F\u8BA1\u5212",
    filterTags: filterTags8,
    availability: availability8
  },
  output: {
    directory: outputDirectory10,
    fileName: (snapshot, table) => outputFileName8(snapshot, table)
  }
};
var biMultiChannelPromotionEngine = createBiReportEngine(definition8);
var biMultiChannelPromotionPage = biMultiChannelPromotionEngine.pages[0];
var BI_MULTI_CHANNEL_PROMOTION_EXPORT_CAPABILITY = definition8.capability;
function entityScope8(snapshot) {
  return {
    companyName: snapshot.context.companyName,
    goodsId: snapshot.context.subject.goods.id,
    startDate: snapshot.context.period.startDate,
    endDate: snapshot.context.period.endDate
  };
}
function datasetScope8(snapshot) {
  return {
    entity: entityScope8(snapshot),
    platform: snapshot.context.platform,
    activeTab: snapshot.context.activeTab,
    shopId: snapshot.context.subject.shop.id,
    queryParams: { ...snapshot.context.queryParams },
    queryKey: snapshot.context.resource.queryKey
  };
}
function filterTags8(snapshot) {
  const context = snapshot.context;
  const period = dateLabel2(context);
  return [
    ...context.companyName ? [`\u516C\u53F8\uFF1A${context.companyName}`] : [],
    ...context.platform ? [`\u6E20\u9053\uFF1A${context.platform === "TX" ? "\u6DD8\u7CFB" : context.platform}`] : [],
    ...context.subject.shop.name ? [`\u5E97\u94FA\uFF1A${context.subject.shop.name}`] : [],
    ...context.subject.goods.name ? [`\u5546\u54C1\uFF1A${context.subject.goods.name}`] : context.subject.goods.id ? [`\u5546\u54C1 ID\uFF1A${context.subject.goods.id}`] : [],
    ...period ? [`\u65F6\u95F4\uFF1A${period.replace("_", " \u81F3 ")}`] : []
  ];
}
function availability8(snapshot) {
  const context = snapshot.context;
  if (context.state === "ready") {
    return snapshot.files.length ? { resourcesDisabled: false } : { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u4E0B\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u63A8\u5E7F\u8BA1\u5212\u3002" };
  }
  if (context.state === "loading") {
    return { resourcesDisabled: true, reason: "\u591A\u6E20\u9053\u63A8\u5E7F\u5206\u6790\u6570\u636E\u4ECD\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  }
  if (context.state === "empty") {
    return { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u4E0B\u6682\u65E0\u63A8\u5E7F\u8BA1\u5212\u6570\u636E\u3002" };
  }
  if (context.state === "authentication-required") {
    return { resourcesDisabled: true, reason: "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002" };
  }
  if (context.state === "unsupported") {
    if (context.error?.code === "PLATFORM_UNSUPPORTED") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u7EC4\u4EF6\u53D6\u6570\u63A5\u53E3\u6682\u53EA\u652F\u6301\u6DD8\u7CFB\u63A8\u5E7F\u8BA1\u5212\u3002" };
    }
    if (context.error?.code === "TAB_UNSUPPORTED") {
      return { resourcesDisabled: true, reason: "\u8BF7\u5207\u6362\u5230\u201C\u63A8\u5E7F\u603B\u89C8\u201D\u540E\u518D\u5BFC\u51FA\u3002" };
    }
    return { resourcesDisabled: true, reason: "\u5F53\u524D BI \u9875\u9762\u7248\u672C\u6216\u72B6\u6001\u6682\u4E0D\u652F\u6301\u8BE5\u63D2\u4EF6\u3002" };
  }
  return { resourcesDisabled: true, reason: "\u591A\u6E20\u9053\u63A8\u5E7F\u5206\u6790\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" };
}
function outputDirectory10(snapshot) {
  const shop = subjectPart4(
    snapshot.context.subject.shop.name,
    snapshot.context.subject.shop.id
  );
  const goods = subjectPart4(
    snapshot.context.subject.goods.name,
    snapshot.context.subject.goods.id
  );
  return [
    "BI",
    snapshot.context.companyName,
    "\u6211\u7684\u9879\u76EE",
    "\u5DE5\u4F5C\u53F0",
    REPORT_NAME8,
    shop,
    goods
  ];
}
function outputFileName8(snapshot, table) {
  const parts = [
    REPORT_NAME8,
    table.title,
    snapshot.context.subject.goods.name || snapshot.context.subject.goods.id,
    dateLabel2(snapshot.context)
  ].map(cleanFilePart7).filter((part, index, all) => part && all.indexOf(part) === index);
  return `${parts.join("_") || REPORT_NAME8}.csv`;
}
function subjectPart4(name, id2) {
  return cleanFilePart7([name, id2].filter(Boolean).join("_")) || "\u672A\u8BC6\u522B";
}
function dateLabel2(context) {
  const start = context.period.startDate;
  const end = context.period.endDate;
  return start && end && start !== end ? `${start}_${end}` : start || end;
}
function cleanFilePart7(value) {
  return value.replace(/[\\/:*?"<>|]/g, "").trim();
}
function queryFailureMessage10(state13, code) {
  if (state13 === "authentication-required") return "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002";
  if (state13 === "unsupported") {
    return code === "REPORT_TOO_LARGE" ? "\u5F53\u524D\u63A8\u5E7F\u8BA1\u5212\u6570\u636E\u91CF\u8D85\u8FC7\u63D2\u4EF6\u8BFB\u53D6\u4E0A\u9650\uFF0C\u8BF7\u7F29\u5C0F\u65E5\u671F\u8303\u56F4\u540E\u91CD\u8BD5\u3002" : "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u63A8\u5E7F\u8BA1\u5212\u3002";
  }
  if (code === "STALE_CONTEXT") return "\u9875\u9762\u7B5B\u9009\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C\u3002";
  return "\u591A\u6E20\u9053\u63A8\u5E7F\u5206\u6790\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
}

// packages/xs/bi/reports/multi-channel-selection/index.ts
var import_plugins9 = require("@dabi/plugins");

// packages/xs/bi/reports/multi-channel-selection/normalize.ts
var MODULE9 = "multi-channel-selection";
var VERSION9 = 1;
var MAX_QUERY_ROWS8 = 5e4;
var MAX_QUERY_COLUMNS7 = 500;
var MAX_QUERY_BYTES8 = 16 * 1024 * 1024;
var MAX_QUERY_STRING_CHARS8 = 16e3;
var BI_MULTI_CHANNEL_SELECTION_TABLES = {
  MultiChannelSelectionTxSoaring: {
    name: "\u6DD8\u7CFB\u98D9\u5347\u5546\u54C1",
    platform: "TX",
    mode: "soaring",
    tab: "tx_soaring",
    view: "product-list"
  },
  MultiChannelSelectionTxPotential: {
    name: "\u6DD8\u7CFB\u6F5C\u529B\u5546\u54C1",
    platform: "TX",
    mode: "hot",
    tab: "tx_hot",
    view: "product-list"
  },
  MultiChannelSelectionDyProducts: {
    name: "\u6296\u97F3\u5546\u54C1\u8D8B\u52BF",
    platform: "DY",
    mode: "hot",
    tab: "dy_hot",
    view: "product-list"
  },
  MultiChannelSelectionDyAnnual: {
    name: "\u6296\u97F3\u4E03\u5929\u8D8B\u52BF",
    platform: "DY",
    mode: "hot",
    tab: "dy_hot",
    view: "annual-analysis"
  },
  MultiChannelSelectionPddProducts: {
    name: "\u62FC\u591A\u591A\u70ED\u95E8\u5546\u54C1",
    platform: "PDD",
    mode: "hot",
    tab: "pdd_hot",
    view: "product-list"
  }
};
var STATES12 = /* @__PURE__ */ new Set([
  "loading",
  "ready",
  "empty",
  "error",
  "authentication-required",
  "unsupported"
]);
var ERROR_CATEGORIES12 = /* @__PURE__ */ new Set([
  "network",
  "parse",
  "server",
  "contract",
  "unknown"
]);
function narrowBiMultiChannelSelectionProbeResult(value) {
  const source = record13(value);
  if (source?.detected !== true) return missingProbe9();
  if (source.ok !== true) {
    return failedProbe9(text23(source.errorCode, 80) || "BRIDGE_READ_FAILED");
  }
  const rawContext = record13(source.context);
  if (text23(rawContext?.module, 80) !== MODULE9 || rawContext?.version !== VERSION9) {
    return failedProbe9("UNSUPPORTED_CONTRACT", "unsupported");
  }
  const producerState = state8(rawContext?.state);
  if (!producerState) return failedProbe9("INVALID_CONTEXT_STATE", "unsupported");
  const subject = record13(rawContext?.subject);
  const category = record13(subject?.category);
  const rawPeriod = record13(rawContext?.period);
  const normalized = {
    state: producerState,
    companyName: text23(rawContext?.companyName, 300),
    platform: text23(rawContext?.platform, 20).toUpperCase(),
    mode: text23(rawContext?.mode, 40),
    tab: text23(rawContext?.tab, 40),
    view: text23(rawContext?.view, 40),
    subject: {
      category: {
        id: text23(category?.id, 300),
        name: text23(category?.name, 500),
        path: stringList(category?.path, 20, 300)
      }
    },
    period: {
      startDate: date4(rawPeriod?.startDate),
      endDate: date4(rawPeriod?.endDate),
      timeType: text23(rawPeriod?.timeType, 40)
    },
    resource: normalizeResource9(rawContext?.resource, producerState),
    ...normalizeError9(rawContext?.error) ? { error: normalizeError9(rawContext?.error) } : {},
    updatedAt: integer12(rawContext?.updatedAt, 0, Number.MAX_SAFE_INTEGER)
  };
  if (!validContext9(normalized, source.queryAvailable === true)) {
    return failedProbe9("INVALID_CONTEXT", "unsupported");
  }
  return {
    detected: true,
    queryAvailable: source.queryAvailable === true,
    context: normalized
  };
}
function narrowBiMultiChannelSelectionQueryResult(value) {
  const source = record13(value);
  if (source?.ok !== true) {
    return queryFailure9(text23(source?.errorCode, 80) || "BRIDGE_QUERY_FAILED");
  }
  const result = record13(source.result);
  if (text23(result?.module, 80) !== MODULE9 || result?.version !== VERSION9) {
    return queryFailure9("UNSUPPORTED_QUERY_CONTRACT", "unsupported");
  }
  const resultState = state8(result?.state);
  if (!resultState || resultState === "loading") {
    return queryFailure9("INVALID_QUERY_STATE");
  }
  const error = normalizeError9(result?.error);
  if (resultState !== "ready" && resultState !== "empty") {
    return {
      state: resultState,
      data: null,
      ...error ? { error } : {}
    };
  }
  const data = record13(result?.data);
  const columns = Array.isArray(data?.columnInfo) ? data.columnInfo : null;
  const rows = Array.isArray(data?.columnData) ? data.columnData : null;
  const tableKey = text23(data?.tableKey, 200);
  if (columns && rows && (columns.length > MAX_QUERY_COLUMNS7 || rows.length > MAX_QUERY_ROWS8)) {
    return queryFailure9("REPORT_TOO_LARGE", "unsupported");
  }
  if (!data || !isTableKey(tableKey) || !columns || !rows || rows.length > 0 && columns.length === 0 || columns.some((column) => !validColumn5(column)) || rows.some((row) => !record13(row)) || resultState === "ready" && rows.length === 0 || resultState === "empty" && rows.length > 0) {
    return queryFailure9("INVALID_QUERY_DATA");
  }
  if (!queryDataWithinLimits6(data)) {
    return queryFailure9("REPORT_TOO_LARGE", "unsupported");
  }
  return { state: resultState, data };
}
function normalizeResource9(value, contextState) {
  const source = record13(value);
  const resourceState = state8(source?.state) ?? "unsupported";
  const tableKey = text23(source?.tableKey, 200);
  const tableName = text23(source?.tableName, 300);
  const queryKey = text23(source?.queryKey, 500);
  const rowCount = integer12(source?.rowCount, 0, Number.MAX_SAFE_INTEGER);
  if (resourceState !== contextState) {
    return {
      state: "unsupported",
      tableKey: "",
      tableName: "",
      queryKey: "",
      rowCount: 0
    };
  }
  return { state: resourceState, tableKey, tableName, queryKey, rowCount };
}
function validContext9(context, queryAvailable) {
  if (context.resource.state !== context.state) return false;
  if (context.state !== "ready" && context.state !== "empty") return true;
  if (!isTableKey(context.resource.tableKey)) return false;
  if (context.resource.rowCount > MAX_QUERY_ROWS8) return false;
  const table = BI_MULTI_CHANNEL_SELECTION_TABLES[context.resource.tableKey];
  const matchesTable = Boolean(
    context.resource.tableName === table.name && context.platform === table.platform && context.mode === table.mode && context.tab === table.tab && context.view === table.view
  );
  if (!matchesTable || !context.companyName || !context.subject.category.id) return false;
  if (!context.period.startDate || !context.period.endDate || !context.period.timeType) {
    return false;
  }
  if (context.state === "empty") {
    return !context.resource.queryKey && context.resource.rowCount === 0;
  }
  return Boolean(
    queryAvailable && context.resource.queryKey && context.resource.rowCount > 0
  );
}
function isTableKey(value) {
  return Object.prototype.hasOwnProperty.call(
    BI_MULTI_CHANNEL_SELECTION_TABLES,
    value
  );
}
function missingProbe9() {
  return {
    detected: false,
    queryAvailable: false,
    context: emptyContext9("loading")
  };
}
function failedProbe9(code, failedState = "error") {
  return {
    detected: true,
    queryAvailable: false,
    context: {
      ...emptyContext9(failedState),
      error: {
        category: "contract",
        code,
        retryable: failedState !== "unsupported"
      }
    }
  };
}
function emptyContext9(contextState) {
  return {
    state: contextState,
    companyName: "",
    platform: "",
    mode: "",
    tab: "",
    view: "",
    subject: { category: { id: "", name: "", path: [] } },
    period: { startDate: "", endDate: "", timeType: "" },
    resource: {
      state: contextState,
      tableKey: "",
      tableName: "",
      queryKey: "",
      rowCount: 0
    },
    updatedAt: 0
  };
}
function queryFailure9(code, failedState = "error") {
  return {
    state: failedState,
    data: null,
    error: {
      category: "contract",
      code,
      retryable: failedState !== "unsupported"
    }
  };
}
function normalizeError9(value) {
  const source = record13(value);
  if (!source) return null;
  const category = text23(source.category, 20);
  const code = text23(source.code, 80);
  if (!ERROR_CATEGORIES12.has(category) || !code) return null;
  return { category, code, retryable: source.retryable === true };
}
function state8(value) {
  const normalized = text23(value, 40);
  return STATES12.has(normalized) ? normalized : null;
}
function validColumn5(value) {
  const source = record13(value);
  return Boolean(source && text23(source.columnKey || source.field, 500));
}
function queryDataWithinLimits6(value) {
  let hasOversizedString = false;
  try {
    const serialized = JSON.stringify(value, (_key, item) => {
      if (typeof item === "string" && item.length > MAX_QUERY_STRING_CHARS8) {
        hasOversizedString = true;
      }
      return item;
    });
    return Boolean(
      serialized && !hasOversizedString && new TextEncoder().encode(serialized).byteLength <= MAX_QUERY_BYTES8
    );
  } catch {
    return false;
  }
}
function stringList(value, maximumItems, maximumText) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, maximumItems).map((item) => text23(item, maximumText)).filter(Boolean);
}
function date4(value) {
  const normalized = text23(value, 20).replaceAll("/", "-");
  return /^\d{4}-\d{2}-\d{2}$/.test(normalized) ? normalized : "";
}
function integer12(value, minimum, maximum) {
  return typeof value === "number" && Number.isInteger(value) ? Math.min(maximum, Math.max(minimum, value)) : minimum;
}
function text23(value, maximum) {
  return value == null ? "" : String(value).trim().slice(0, maximum);
}
function record13(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/multi-channel-selection/probe.ts
var BI_MULTI_CHANNEL_SELECTION_PROBE_JS = `(function(){
  try {
    function record(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    }
    function clonePlain(value, depth) {
      if (value == null) return null;
      if (typeof value === 'string') return value.slice(0, 2000);
      if (typeof value === 'boolean') return value;
      if (typeof value === 'number') return Number.isFinite(value) ? value : null;
      if (depth >= 7 || typeof value !== 'object') return null;
      if (Array.isArray(value)) {
        return value.slice(0, 50).map(function(item) {
          return clonePlain(item, depth + 1);
        });
      }
      var source = record(value);
      if (!source) return null;
      var output = {};
      Object.keys(source).slice(0, 80).forEach(function(key) {
        output[key] = clonePlain(source[key], depth + 1);
      });
      return output;
    }
    var bridge = window.__BI_MULTI_CHANNEL_SELECTION__;
    if (!record(bridge)) return { detected: false };
    if (typeof bridge.getContext !== 'function') {
      return { detected: true, ok: false, errorCode: 'BRIDGE_CONTEXT_UNAVAILABLE' };
    }
    return {
      detected: true,
      ok: true,
      queryAvailable: typeof bridge.queryReport === 'function',
      context: clonePlain(bridge.getContext(), 0)
    };
  } catch (error) {
    return { detected: true, ok: false, errorCode: 'BRIDGE_READ_FAILED' };
  }
})()`;
function buildBiMultiChannelSelectionQueryJs(tableKey, queryKey) {
  const request = JSON.stringify({
    module: "multi-channel-selection",
    version: 1,
    tableKey,
    queryKey
  });
  return `(async function(){
    try {
      var bridge = window.__BI_MULTI_CHANNEL_SELECTION__;
      if (!bridge || typeof bridge.queryReport !== 'function') {
        return { ok: false, errorCode: 'BRIDGE_QUERY_UNAVAILABLE' };
      }
      return { ok: true, result: await bridge.queryReport(${request}) };
    } catch (error) {
      return { ok: false, errorCode: 'BRIDGE_QUERY_FAILED' };
    }
  })()`;
}

// packages/xs/bi/reports/multi-channel-selection/index.ts
var MODULE_ID9 = "multi-channel-selection";
var REPORT_NAME9 = "\u591A\u6E20\u9053\u9009\u54C1";
async function evaluateMultiChannelSelectionPage(context, source, options, phase) {
  try {
    return await context.evaluate(source, options);
  } catch (error) {
    import_plugins9.logger.warn("BI multi-channel selection page evaluation failed", {
      moduleId: MODULE_ID9,
      phase,
      detail: error instanceof Error ? error.message : String(error)
    });
    throw new BiReportError(
      phase === "context" ? "PAGE_CONTEXT_READ_FAILED" : "TABLE_QUERY_FAILED",
      phase === "context" ? "\u5F53\u524D\u9009\u54C1\u9875\u9762\u72B6\u6001\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" : "\u5F53\u524D\u9009\u54C1\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"
    );
  }
}
var TABLES = Object.fromEntries(
  Object.entries(BI_MULTI_CHANNEL_SELECTION_TABLES).map(([tableKey, table]) => [
    tableKey,
    {
      id: `selection:${tableKey}`,
      tableKey,
      title: table.name
    }
  ])
);
var FALLBACK_TABLE = {
  id: "current-selection",
  tableKey: "MultiChannelSelectionCurrent",
  title: "\u5F53\u524D\u9009\u54C1\u6570\u636E"
};
var definition9 = {
  id: MODULE_ID9,
  label: REPORT_NAME9,
  capability: "bi.report.multi-channel-selection.export",
  pages: [{
    id: "builtin:bi-multi-channel-selection",
    title: REPORT_NAME9,
    match: ({ url }) => isBiMultiChannelSelectionUrl(url),
    adapter: {
      async read(context) {
        const probe = narrowBiMultiChannelSelectionProbeResult(
          await evaluateMultiChannelSelectionPage(
            context,
            BI_MULTI_CHANNEL_SELECTION_PROBE_JS,
            { timeoutMs: 5e3 },
            "context"
          )
        );
        if (!probe.detected) return null;
        const resource = probe.context.resource;
        const files = resource.state === "ready" ? [{
          tableKey: resource.tableKey,
          tableName: resource.tableName,
          queryParams: { queryKey: resource.queryKey },
          isLoaded: true
        }] : [];
        return {
          context: probe.context,
          pageReadiness: probe.context.state === "loading" ? "loading" : "ready",
          tabs: [],
          tabsState: "ready",
          activeTabKey: "",
          files,
          filesState: probe.context.state === "loading" ? "loading" : "ready",
          fileCollectionKey: `${probe.context.tab || "page"}:${probe.context.view || "loading"}`
        };
      },
      async queryTable(context, file) {
        const queryKey = biReportText(file.queryParams.queryKey);
        if (!queryKey) throw new Error("\u5F53\u524D\u9009\u54C1\u6570\u636E\u4ECD\u5728\u51C6\u5907\uFF0C\u8BF7\u7A0D\u5019\u91CD\u8BD5\u3002");
        const result = narrowBiMultiChannelSelectionQueryResult(
          await evaluateMultiChannelSelectionPage(
            context,
            buildBiMultiChannelSelectionQueryJs(file.tableKey, queryKey),
            { timeoutMs: 12e4 },
            "report"
          )
        );
        if (result.state === "ready" || result.state === "empty") {
          if (biReportText(result.data?.tableKey) !== file.tableKey) {
            throw new Error("\u5F53\u524D\u9009\u54C1\u6570\u636E\u4E0E\u9875\u9762\u72B6\u6001\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C\u3002");
          }
          return result.data;
        }
        throw new Error(queryFailureMessage11(result.state, result.error?.code));
      }
    },
    catalog: (snapshot) => {
      const tableKey = snapshot.context.resource.tableKey;
      return [TABLES[tableKey] ?? FALLBACK_TABLE];
    }
  }],
  identities: {
    entity: entityScope9,
    dataset: datasetScope9,
    scope: datasetScope9,
    source: (snapshot, table, file) => ({
      scope: datasetScope9(snapshot),
      resource: table.id,
      queryKey: biReportText(file.queryParams.queryKey)
    }),
    cache: (snapshot, table, file) => ({
      directory: [...outputDirectory11(snapshot)],
      fileName: outputFileName9(snapshot, table),
      resource: table.id,
      queryKey: biReportText(file.queryParams.queryKey)
    })
  },
  presentation: {
    title: () => `\u5DE5\u4F5C\u53F0 > ${REPORT_NAME9}`,
    sectionTitle: "\u53EF\u5BFC\u51FA\u6570\u636E",
    actionLabel: "\u5BFC\u51FA\u9009\u54C1\u6570\u636E",
    filterTags: filterTags9,
    availability: availability9
  },
  output: {
    directory: outputDirectory11,
    fileName: (snapshot, table) => outputFileName9(snapshot, table)
  }
};
var biMultiChannelSelectionEngine = createBiReportEngine(definition9);
var biMultiChannelSelectionPage = biMultiChannelSelectionEngine.pages[0];
var BI_MULTI_CHANNEL_SELECTION_EXPORT_CAPABILITY = definition9.capability;
function entityScope9(snapshot) {
  return {
    companyName: snapshot.context.companyName,
    platform: snapshot.context.platform,
    mode: snapshot.context.mode,
    categoryId: snapshot.context.subject.category.id,
    startDate: snapshot.context.period.startDate,
    endDate: snapshot.context.period.endDate
  };
}
function datasetScope9(snapshot) {
  return {
    entity: entityScope9(snapshot),
    tab: snapshot.context.tab,
    view: snapshot.context.view,
    categoryPath: [...snapshot.context.subject.category.path],
    timeType: snapshot.context.period.timeType,
    tableKey: snapshot.context.resource.tableKey,
    queryKey: snapshot.context.resource.queryKey
  };
}
function filterTags9(snapshot) {
  const context = snapshot.context;
  const period = dateLabel3(context);
  return [
    ...context.companyName ? [`\u516C\u53F8\uFF1A${context.companyName}`] : [],
    ...context.platform ? [`\u6E20\u9053\uFF1A${platformLabel(context.platform)}`] : [],
    ...context.platform === "TX" && context.mode ? [`\u6A21\u5F0F\uFF1A${context.mode === "soaring" ? "\u98D9\u5347" : "\u6F5C\u529B"}`] : [],
    ...context.subject.category.name ? [`\u7C7B\u76EE\uFF1A${context.subject.category.name}`] : context.subject.category.id ? [`\u7C7B\u76EE ID\uFF1A${context.subject.category.id}`] : [],
    ...period ? [`\u65F6\u95F4\uFF1A${period.replace("_", " \u81F3 ")}`] : []
  ];
}
function availability9(snapshot) {
  const context = snapshot.context;
  if (context.state === "ready") {
    return snapshot.files.length ? { resourcesDisabled: false } : { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u4E0B\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u9009\u54C1\u6570\u636E\u3002" };
  }
  if (context.state === "loading") {
    return { resourcesDisabled: true, reason: "\u591A\u6E20\u9053\u9009\u54C1\u6570\u636E\u4ECD\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  }
  if (context.state === "empty") {
    return { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u4E0B\u6682\u65E0\u9009\u54C1\u6570\u636E\u3002" };
  }
  if (context.state === "authentication-required") {
    return { resourcesDisabled: true, reason: "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002" };
  }
  if (context.state === "unsupported") {
    if (context.error?.code === "PRICE_SEGMENT_UNSUPPORTED") {
      return { resourcesDisabled: true, reason: "\u8BF7\u5207\u6362\u5230\u5546\u54C1\u5217\u8868\u540E\u518D\u5BFC\u51FA\u3002" };
    }
    if (context.error?.code === "CATEGORY_REQUIRED") {
      return { resourcesDisabled: true, reason: "\u8BF7\u5148\u9009\u62E9\u7C7B\u76EE\uFF0C\u518D\u5BFC\u51FA\u9009\u54C1\u6570\u636E\u3002" };
    }
    if (context.error?.code === "CATEGORY_UNAVAILABLE") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u6E20\u9053\u6682\u65E0\u53EF\u9009\u7C7B\u76EE\u3002" };
    }
    if (context.error?.code === "REPORT_PERMISSION_REQUIRED") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u8D26\u53F7\u6CA1\u6709\u9009\u54C1\u6570\u636E\u5BFC\u51FA\u6743\u9650\u3002" };
    }
    if (context.error?.code === "REPORT_TOO_LARGE") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u9009\u54C1\u6570\u636E\u91CF\u8D85\u8FC7\u5BFC\u51FA\u4E0A\u9650\uFF0C\u8BF7\u7F29\u5C0F\u9009\u54C1\u8303\u56F4\u540E\u91CD\u8BD5\u3002" };
    }
    return { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u72B6\u6001\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u9009\u54C1\u6570\u636E\u3002" };
  }
  return { resourcesDisabled: true, reason: "\u9009\u54C1\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" };
}
function outputDirectory11(snapshot) {
  const context = snapshot.context;
  const category = cleanFilePart8(
    context.subject.category.name || context.subject.category.id
  ) || "\u672A\u9009\u62E9\u7C7B\u76EE";
  return [
    "BI",
    context.companyName,
    "\u6211\u7684\u9879\u76EE",
    "\u5DE5\u4F5C\u53F0",
    REPORT_NAME9,
    platformLabel(context.platform),
    category
  ];
}
function outputFileName9(snapshot, table) {
  const parts = [
    REPORT_NAME9,
    table.title,
    snapshot.context.subject.category.name || snapshot.context.subject.category.id,
    dateLabel3(snapshot.context)
  ].map(cleanFilePart8).filter((part, index, all) => part && all.indexOf(part) === index);
  return `${parts.join("_") || REPORT_NAME9}.csv`;
}
function dateLabel3(context) {
  const start = context.period.startDate;
  const end = context.period.endDate;
  return start && end && start !== end ? `${start}_${end}` : start || end;
}
function platformLabel(platform) {
  if (platform === "TX") return "\u6DD8\u7CFB";
  if (platform === "DY") return "\u6296\u97F3";
  if (platform === "PDD") return "\u62FC\u591A\u591A";
  return platform || "\u672A\u8BC6\u522B\u6E20\u9053";
}
function cleanFilePart8(value) {
  return value.replace(/\s*>\s*/g, "_").replace(/[\\/:*?"<>|]/g, "").replace(/_+/g, "_").replace(/^_+|_+$/g, "").replace(/\s+/g, " ").trim();
}
function queryFailureMessage11(state13, code) {
  if (state13 === "authentication-required") return "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002";
  if (state13 === "unsupported") {
    return code === "REPORT_TOO_LARGE" ? "\u5F53\u524D\u9009\u54C1\u6570\u636E\u91CF\u8D85\u8FC7\u5BFC\u51FA\u4E0A\u9650\uFF0C\u8BF7\u7F29\u5C0F\u9009\u54C1\u8303\u56F4\u540E\u91CD\u8BD5\u3002" : "\u5F53\u524D\u9875\u9762\u72B6\u6001\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u9009\u54C1\u6570\u636E\u3002";
  }
  if (code === "STALE_CONTEXT") return "\u9875\u9762\u7B5B\u9009\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C\u3002";
  return "\u9009\u54C1\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
}

// packages/xs/bi/reports/price-segment-analysis/index.ts
var import_plugins10 = require("@dabi/plugins");

// packages/xs/bi/reports/price-segment-analysis/normalize.ts
var MODULE10 = "price-segment-analysis";
var VERSION10 = 1;
var MAX_QUERY_ROWS9 = 5e4;
var MAX_QUERY_COLUMNS8 = 500;
var MAX_QUERY_BYTES9 = 16 * 1024 * 1024;
var MAX_QUERY_STRING_CHARS9 = 16e3;
var MAX_PRICE_INTERVALS = 50;
var BI_PRICE_SEGMENT_ANALYSIS_TABLES = {
  PriceSegmentAnalysisGoods: {
    name: "\u5546\u54C1\u4EF7\u683C\u6BB5\u5E03\u5C40\u660E\u7EC6",
    analysisType: "goods"
  },
  PriceSegmentAnalysisShops: {
    name: "\u5E97\u94FA\u4EF7\u683C\u6BB5\u5E03\u5C40\u660E\u7EC6",
    analysisType: "shop"
  }
};
var LAYOUT_COLUMNS = [
  ["__layoutPriceInterval", "\u6240\u5C5E\u4EF7\u683C\u533A\u95F4"],
  ["__layoutPriceSegment", "\u4EF7\u683C\u6BB5"],
  ["__layoutPriceSegmentRank", "\u4EF7\u683C\u6BB5\u6392\u540D"]
];
var UNSAFE_COLUMN_KEYS2 = /* @__PURE__ */ new Set(["__proto__", "prototype", "constructor"]);
var STATES13 = /* @__PURE__ */ new Set([
  "loading",
  "ready",
  "empty",
  "error",
  "authentication-required",
  "unsupported"
]);
var ERROR_CATEGORIES13 = /* @__PURE__ */ new Set([
  "network",
  "parse",
  "server",
  "contract",
  "unknown"
]);
function narrowBiPriceSegmentAnalysisProbeResult(value) {
  const source = record14(value);
  if (source?.detected !== true) return missingProbe10();
  if (source.ok !== true) {
    return failedProbe10(text24(source.errorCode, 80) || "BRIDGE_READ_FAILED");
  }
  const rawContext = record14(source.context);
  if (text24(rawContext?.module, 80) !== MODULE10 || rawContext?.version !== VERSION10) {
    return failedProbe10("UNSUPPORTED_CONTRACT", "unsupported");
  }
  const producerState = state9(rawContext?.state);
  if (!producerState) return failedProbe10("INVALID_CONTEXT_STATE", "unsupported");
  const subject = record14(rawContext?.subject);
  const category = record14(subject?.category);
  const rawPeriod = record14(rawContext?.period);
  const resultScope = normalizeResultScope(rawContext?.resultScope);
  const priceIntervals = normalizePriceIntervals(rawContext?.priceIntervals);
  if (!resultScope || !priceIntervals) {
    return failedProbe10("INVALID_CONTEXT", "unsupported");
  }
  const error = normalizeError10(rawContext?.error);
  const normalized = {
    state: producerState,
    companyName: text24(rawContext?.companyName, 300),
    platform: text24(rawContext?.platform, 20).toUpperCase(),
    mode: text24(rawContext?.mode, 20),
    analysisType: text24(rawContext?.analysisType, 20),
    subject: {
      category: {
        id: text24(category?.id, 300),
        name: text24(category?.name, 500),
        path: stringList2(category?.path, 20, 300)
      }
    },
    period: {
      startDate: date5(rawPeriod?.startDate),
      endDate: date5(rawPeriod?.endDate),
      timeType: text24(rawPeriod?.timeType, 40)
    },
    resultScope,
    priceIntervals,
    resource: normalizeResource10(rawContext?.resource, producerState),
    ...error ? { error } : {},
    updatedAt: integer13(rawContext?.updatedAt, 0, Number.MAX_SAFE_INTEGER)
  };
  if (!validContext10(normalized, source.queryAvailable === true)) {
    return failedProbe10("INVALID_CONTEXT", "unsupported");
  }
  return {
    detected: true,
    queryAvailable: source.queryAvailable === true,
    context: normalized
  };
}
function narrowBiPriceSegmentAnalysisQueryResult(value) {
  const source = record14(value);
  if (source?.ok !== true) {
    return queryFailure10(text24(source?.errorCode, 80) || "BRIDGE_QUERY_FAILED");
  }
  const result = record14(source.result);
  if (text24(result?.module, 80) !== MODULE10 || result?.version !== VERSION10) {
    return queryFailure10("UNSUPPORTED_QUERY_CONTRACT", "unsupported");
  }
  const resultState = state9(result?.state);
  if (!resultState || resultState === "loading") {
    return queryFailure10("INVALID_QUERY_STATE");
  }
  const error = normalizeError10(result?.error);
  if (resultState !== "ready" && resultState !== "empty") {
    return {
      state: resultState,
      data: null,
      ...error ? { error } : {}
    };
  }
  const data = record14(result?.data);
  if (resultState === "empty" && !data) {
    return { state: "empty", data: null, ...error ? { error } : {} };
  }
  const columns = Array.isArray(data?.columnInfo) ? data.columnInfo : null;
  const rows = Array.isArray(data?.columnData) ? data.columnData : null;
  const tableKey = text24(data?.tableKey, 200);
  const allowedColumnKeys = columns ? validColumnKeys2(columns) : null;
  if (columns && rows && (columns.length > MAX_QUERY_COLUMNS8 || rows.length > MAX_QUERY_ROWS9)) {
    return queryFailure10("REPORT_TOO_LARGE", "unsupported");
  }
  if (!data || !isTableKey2(tableKey) || !columns || !rows || !allowedColumnKeys || rows.some((row) => !validRow5(row, allowedColumnKeys)) || resultState === "ready" && rows.length === 0 || resultState === "empty" && rows.length > 0) {
    return queryFailure10("INVALID_QUERY_DATA");
  }
  if (!queryDataWithinLimits7(data)) {
    return queryFailure10("REPORT_TOO_LARGE", "unsupported");
  }
  return { state: resultState, data };
}
function normalizeResource10(value, contextState) {
  const source = record14(value);
  const resourceState = state9(source?.state) ?? "unsupported";
  const tableKey = text24(source?.tableKey, 200);
  const tableName = text24(source?.tableName, 300);
  const queryKey = text24(source?.queryKey, 500);
  const rowCount = integer13(source?.rowCount, 0, Number.MAX_SAFE_INTEGER);
  if (resourceState !== contextState) {
    return {
      state: "unsupported",
      tableKey: "",
      tableName: "",
      queryKey: "",
      rowCount: 0
    };
  }
  return { state: resourceState, tableKey, tableName, queryKey, rowCount };
}
function validContext10(context, queryAvailable) {
  if (context.resource.state !== context.state) return false;
  if (context.state !== "ready" && context.state !== "empty") {
    if (context.resource.queryKey || context.resource.rowCount !== 0) return false;
    return context.state === "loading" ? !context.error : Boolean(context.error);
  }
  if (!isTableKey2(context.resource.tableKey)) return false;
  if (context.resource.rowCount > MAX_QUERY_ROWS9) return false;
  const table = BI_PRICE_SEGMENT_ANALYSIS_TABLES[context.resource.tableKey];
  if (context.resource.tableName !== table.name || context.analysisType !== table.analysisType || !validSource(context.mode, context.platform) || !context.companyName || !context.subject.category.id && !context.subject.category.name || !validResultScope(context)) {
    return false;
  }
  if (context.state === "empty") {
    return !context.resource.queryKey && context.resource.rowCount === 0;
  }
  return Boolean(
    queryAvailable && context.resource.queryKey && context.resource.rowCount > 0 && context.period.startDate && context.period.endDate && context.period.timeType && context.priceIntervals.length > 0
  );
}
function validSource(mode2, platform) {
  return mode2 === "local" ? platform === "LOCAL" : mode2 === "cloud" && (platform === "TX" || platform === "DY");
}
function validResultScope(context) {
  const scope = context.resultScope;
  if (context.mode === "cloud" && context.platform === "TX" && context.analysisType === "goods") {
    return scope.kind === "all" ? scope.value === null && scope.label === "\u5168\u90E8\u7ED3\u679C" : scope.kind === "top" && (scope.value === 1e3 || scope.value === 3e3) && scope.label === `\u524D${scope.value}\u6761`;
  }
  return scope.kind === "current" && scope.value === null && scope.label === "\u5F53\u524D\u7ED3\u679C";
}
function normalizeResultScope(value) {
  const source = record14(value);
  const kind = text24(source?.kind, 20);
  if (kind !== "current" && kind !== "top" && kind !== "all") return null;
  const rawValue = source?.value;
  const scopeValue = rawValue == null ? null : typeof rawValue === "number" && Number.isInteger(rawValue) ? rawValue : null;
  if (rawValue != null && scopeValue == null) return null;
  return {
    kind,
    value: scopeValue,
    label: text24(source?.label, 80)
  };
}
function normalizePriceIntervals(value) {
  if (!Array.isArray(value) || value.length > MAX_PRICE_INTERVALS) return null;
  const output = [];
  for (const item of value) {
    const source = record14(item);
    const minPrice = finiteNumber3(source?.minPrice);
    const rawMaxPrice = source?.maxPrice;
    const maxPrice = rawMaxPrice == null ? null : finiteNumber3(rawMaxPrice);
    const cutPrice = finiteNumber3(source?.cutPrice);
    if (minPrice == null || minPrice < 0 || rawMaxPrice != null && maxPrice == null || maxPrice != null && maxPrice <= minPrice || cutPrice == null || cutPrice <= 0) {
      return null;
    }
    const label = text24(source?.label, 500);
    if (label !== formatPriceRange(minPrice, maxPrice)) return null;
    output.push({ minPrice, maxPrice, cutPrice, label });
  }
  return output;
}
function isTableKey2(value) {
  return Object.prototype.hasOwnProperty.call(
    BI_PRICE_SEGMENT_ANALYSIS_TABLES,
    value
  );
}
function missingProbe10() {
  return {
    detected: false,
    queryAvailable: false,
    context: emptyContext10("loading")
  };
}
function failedProbe10(code, failedState = "error") {
  return {
    detected: true,
    queryAvailable: false,
    context: {
      ...emptyContext10(failedState),
      error: {
        category: "contract",
        code,
        retryable: failedState !== "unsupported"
      }
    }
  };
}
function emptyContext10(contextState) {
  return {
    state: contextState,
    companyName: "",
    platform: "",
    mode: "",
    analysisType: "",
    subject: { category: { id: "", name: "", path: [] } },
    period: { startDate: "", endDate: "", timeType: "" },
    resultScope: { kind: "current", value: null, label: "\u5F53\u524D\u7ED3\u679C" },
    priceIntervals: [],
    resource: {
      state: contextState,
      tableKey: "",
      tableName: "",
      queryKey: "",
      rowCount: 0
    },
    updatedAt: 0
  };
}
function queryFailure10(code, failedState = "error") {
  return {
    state: failedState,
    data: null,
    error: {
      category: "contract",
      code,
      retryable: failedState !== "unsupported"
    }
  };
}
function normalizeError10(value) {
  const source = record14(value);
  if (!source) return null;
  const category = text24(source.category, 20);
  const code = text24(source.code, 80);
  if (!ERROR_CATEGORIES13.has(category) || !code) return null;
  return { category, code, retryable: source.retryable === true };
}
function state9(value) {
  const normalized = text24(value, 40);
  return STATES13.has(normalized) ? normalized : null;
}
function validColumnKeys2(value) {
  if (value.length < LAYOUT_COLUMNS.length + 1) return null;
  const keys = /* @__PURE__ */ new Set();
  for (const [index, item] of value.entries()) {
    const source = record14(item);
    const key = text24(source?.columnKey || source?.field, 500);
    const name = text24(source?.columnName || source?.title || source?.label, 500);
    if (!source || !key || !name || keys.has(key) || UNSAFE_COLUMN_KEYS2.has(key.toLowerCase())) return null;
    keys.add(key);
    if (index < LAYOUT_COLUMNS.length && (key !== LAYOUT_COLUMNS[index]?.[0] || name !== LAYOUT_COLUMNS[index]?.[1])) {
      return null;
    }
  }
  return keys;
}
function validRow5(value, allowedColumnKeys) {
  const source = record14(value);
  if (!source) return false;
  return Object.keys(source).every((key) => allowedColumnKeys.has(key));
}
function queryDataWithinLimits7(value) {
  let hasOversizedString = false;
  try {
    const serialized = JSON.stringify(value, (_key, item) => {
      if (typeof item === "string" && item.length > MAX_QUERY_STRING_CHARS9) {
        hasOversizedString = true;
      }
      return item;
    });
    return Boolean(
      serialized && !hasOversizedString && new TextEncoder().encode(serialized).byteLength <= MAX_QUERY_BYTES9
    );
  } catch {
    return false;
  }
}
function stringList2(value, maximumItems, maximumText) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, maximumItems).map((item) => text24(item, maximumText)).filter(Boolean);
}
function date5(value) {
  const normalized = text24(value, 20).replaceAll("/", "-");
  return /^\d{4}-\d{2}-\d{2}$/.test(normalized) ? normalized : "";
}
function integer13(value, minimum, maximum) {
  return typeof value === "number" && Number.isInteger(value) ? Math.min(maximum, Math.max(minimum, value)) : minimum;
}
function finiteNumber3(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}
function formatPriceRange(minimum, maximum) {
  return maximum == null ? `${formatNumber(minimum)}\u5143\u4EE5\u4E0A` : `${formatNumber(minimum)}-${formatNumber(maximum)}\u5143`;
}
function formatNumber(value) {
  return Number.isInteger(value) ? String(value) : String(Number(value));
}
function text24(value, maximum) {
  return value == null ? "" : String(value).trim().slice(0, maximum);
}
function record14(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/price-segment-analysis/probe.ts
var BI_PRICE_SEGMENT_ANALYSIS_PROBE_JS = `(function(){
  try {
    function record(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    }
    function clonePlain(value, depth) {
      if (value == null) return null;
      if (typeof value === 'string') return value.slice(0, 2000);
      if (typeof value === 'boolean') return value;
      if (typeof value === 'number') return Number.isFinite(value) ? value : null;
      if (depth >= 7 || typeof value !== 'object') return null;
      if (Array.isArray(value)) {
        return value.slice(0, 80).map(function(item) {
          return clonePlain(item, depth + 1);
        });
      }
      var source = record(value);
      if (!source) return null;
      var output = {};
      Object.keys(source).slice(0, 80).forEach(function(key) {
        output[key] = clonePlain(source[key], depth + 1);
      });
      return output;
    }
    var bridge = window.__BI_PRICE_SEGMENT_ANALYSIS__;
    if (!record(bridge)) return { detected: false };
    if (typeof bridge.getContext !== 'function') {
      return { detected: true, ok: false, errorCode: 'BRIDGE_CONTEXT_UNAVAILABLE' };
    }
    return {
      detected: true,
      ok: true,
      queryAvailable: typeof bridge.queryReport === 'function',
      context: clonePlain(bridge.getContext(), 0)
    };
  } catch (error) {
    return { detected: true, ok: false, errorCode: 'BRIDGE_READ_FAILED' };
  }
})()`;
function buildBiPriceSegmentAnalysisQueryJs(tableKey, queryKey) {
  const request = JSON.stringify({
    module: "price-segment-analysis",
    version: 1,
    tableKey,
    queryKey
  });
  return `(async function(){
    try {
      var bridge = window.__BI_PRICE_SEGMENT_ANALYSIS__;
      if (!bridge || typeof bridge.queryReport !== 'function') {
        return { ok: false, errorCode: 'BRIDGE_QUERY_UNAVAILABLE' };
      }
      return { ok: true, result: await bridge.queryReport(${request}) };
    } catch (error) {
      return { ok: false, errorCode: 'BRIDGE_QUERY_FAILED' };
    }
  })()`;
}

// packages/xs/bi/reports/price-segment-analysis/index.ts
var MODULE_ID10 = "price-segment-analysis";
var REPORT_NAME10 = "\u4EF7\u683C\u6BB5\u5E03\u5C40\u5206\u6790";
async function evaluatePriceSegmentAnalysisPage(context, source, options, phase) {
  try {
    return await context.evaluate(source, options);
  } catch (error) {
    import_plugins10.logger.warn("BI price segment analysis page evaluation failed", {
      moduleId: MODULE_ID10,
      phase,
      detail: error instanceof Error ? error.message : String(error)
    });
    throw new BiReportError(
      phase === "context" ? "PAGE_CONTEXT_READ_FAILED" : "TABLE_QUERY_FAILED",
      phase === "context" ? "\u5F53\u524D\u4EF7\u683C\u6BB5\u5E03\u5C40\u9875\u9762\u72B6\u6001\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" : "\u5F53\u524D\u4EF7\u683C\u6BB5\u5E03\u5C40\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"
    );
  }
}
var TABLES2 = Object.fromEntries(
  Object.entries(BI_PRICE_SEGMENT_ANALYSIS_TABLES).map(([tableKey, table]) => [
    tableKey,
    {
      id: `price-segment:${tableKey}`,
      tableKey,
      title: table.name
    }
  ])
);
var FALLBACK_TABLE2 = {
  id: "current-price-segment-analysis",
  tableKey: "PriceSegmentAnalysisCurrent",
  title: "\u5F53\u524D\u4EF7\u683C\u6BB5\u5E03\u5C40\u6570\u636E"
};
var definition10 = {
  id: MODULE_ID10,
  label: REPORT_NAME10,
  capability: "bi.report.price-segment-analysis.export",
  pages: [{
    id: "builtin:bi-price-segment-analysis",
    title: REPORT_NAME10,
    match: ({ url }) => isBiPriceSegmentAnalysisUrl(url),
    adapter: {
      async read(context) {
        const probe = narrowBiPriceSegmentAnalysisProbeResult(
          await evaluatePriceSegmentAnalysisPage(
            context,
            BI_PRICE_SEGMENT_ANALYSIS_PROBE_JS,
            { timeoutMs: 5e3 },
            "context"
          )
        );
        if (!probe.detected) return null;
        const resource = probe.context.resource;
        const files = resource.state === "ready" ? [{
          tableKey: resource.tableKey,
          tableName: resource.tableName,
          queryParams: { queryKey: resource.queryKey },
          isLoaded: true
        }] : [];
        return {
          context: probe.context,
          pageReadiness: probe.context.state === "loading" ? "loading" : "ready",
          tabs: [],
          tabsState: "ready",
          activeTabKey: "",
          files,
          filesState: probe.context.state === "loading" ? "loading" : "ready",
          fileCollectionKey: [
            probe.context.mode || "source",
            probe.context.platform || "platform",
            probe.context.analysisType || "loading"
          ].join(":")
        };
      },
      async queryTable(context, file) {
        const queryKey = biReportText(file.queryParams.queryKey);
        if (!queryKey) throw new Error("\u5F53\u524D\u4EF7\u683C\u6BB5\u5E03\u5C40\u6570\u636E\u4ECD\u5728\u51C6\u5907\uFF0C\u8BF7\u7A0D\u5019\u91CD\u8BD5\u3002");
        const result = narrowBiPriceSegmentAnalysisQueryResult(
          await evaluatePriceSegmentAnalysisPage(
            context,
            buildBiPriceSegmentAnalysisQueryJs(file.tableKey, queryKey),
            { timeoutMs: 12e4 },
            "report"
          )
        );
        if (result.state === "ready" || result.state === "empty") {
          if (biReportText(result.data?.tableKey) !== file.tableKey) {
            throw new Error("\u5F53\u524D\u4EF7\u683C\u6BB5\u5E03\u5C40\u6570\u636E\u4E0E\u9875\u9762\u72B6\u6001\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C\u3002");
          }
          return result.data;
        }
        throw new Error(queryFailureMessage12(result.state, result.error?.code));
      }
    },
    catalog: (snapshot) => {
      const tableKey = snapshot.context.resource.tableKey;
      return [TABLES2[tableKey] ?? FALLBACK_TABLE2];
    }
  }],
  identities: {
    entity: entityScope10,
    dataset: datasetScope10,
    scope: datasetScope10,
    source: (snapshot, table, file) => ({
      scope: datasetScope10(snapshot),
      resource: table.id,
      queryKey: biReportText(file.queryParams.queryKey)
    }),
    cache: (snapshot, table, file) => ({
      directory: [...outputDirectory12(snapshot)],
      fileName: outputFileName10(snapshot, table),
      resource: table.id,
      queryKey: biReportText(file.queryParams.queryKey)
    })
  },
  presentation: {
    title: () => `\u5DE5\u4F5C\u53F0 > ${REPORT_NAME10}`,
    sectionTitle: "\u53EF\u5BFC\u51FA\u6570\u636E",
    actionLabel: "\u5BFC\u51FA\u4EF7\u683C\u6BB5\u5E03\u5C40\u6570\u636E",
    filterTags: filterTags10,
    availability: availability10
  },
  output: {
    directory: outputDirectory12,
    fileName: (snapshot, table) => outputFileName10(snapshot, table)
  }
};
var biPriceSegmentAnalysisEngine = createBiReportEngine(definition10);
var biPriceSegmentAnalysisPage = biPriceSegmentAnalysisEngine.pages[0];
var BI_PRICE_SEGMENT_ANALYSIS_EXPORT_CAPABILITY = definition10.capability;
function entityScope10(snapshot) {
  const context = snapshot.context;
  return {
    companyName: context.companyName,
    mode: context.mode,
    platform: context.platform,
    analysisType: context.analysisType,
    categoryId: context.subject.category.id,
    categoryName: context.subject.category.name,
    startDate: context.period.startDate,
    endDate: context.period.endDate
  };
}
function datasetScope10(snapshot) {
  const context = snapshot.context;
  return {
    entity: entityScope10(snapshot),
    categoryPath: [...context.subject.category.path],
    timeType: context.period.timeType,
    resultScope: {
      kind: context.resultScope.kind,
      value: context.resultScope.value,
      label: context.resultScope.label
    },
    priceIntervals: context.priceIntervals.map((interval) => ({
      minPrice: interval.minPrice,
      maxPrice: interval.maxPrice,
      cutPrice: interval.cutPrice,
      label: interval.label
    })),
    tableKey: context.resource.tableKey,
    queryKey: context.resource.queryKey
  };
}
function filterTags10(snapshot) {
  const context = snapshot.context;
  const period = dateLabel4(context);
  return [
    ...context.companyName ? [`\u516C\u53F8\uFF1A${context.companyName}`] : [],
    `\u6765\u6E90\uFF1A${sourceLabel(context.mode)}`,
    ...context.mode === "cloud" ? [`\u6E20\u9053\uFF1A${platformLabel2(context.platform)}`] : [],
    ...context.analysisType ? [`\u7EF4\u5EA6\uFF1A${analysisTypeLabel(context.analysisType)}`] : [],
    ...context.subject.category.name ? [`\u7C7B\u76EE\uFF1A${context.subject.category.name}`] : context.subject.category.id ? [`\u7C7B\u76EE ID\uFF1A${context.subject.category.id}`] : [],
    ...period ? [`\u65F6\u95F4\uFF1A${period.replace("_", " \u81F3 ")}`] : [],
    ...context.resultScope.label ? [`\u8303\u56F4\uFF1A${context.resultScope.label}`] : []
  ];
}
function availability10(snapshot) {
  const context = snapshot.context;
  if (context.state === "ready") {
    return snapshot.files.length ? { resourcesDisabled: false } : { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u4E0B\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u4EF7\u683C\u6BB5\u5E03\u5C40\u6570\u636E\u3002" };
  }
  if (context.state === "loading") {
    return { resourcesDisabled: true, reason: "\u4EF7\u683C\u6BB5\u5E03\u5C40\u6570\u636E\u4ECD\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  }
  if (context.state === "empty") {
    return { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u4E0B\u6682\u65E0\u4EF7\u683C\u6BB5\u5E03\u5C40\u6570\u636E\u3002" };
  }
  if (context.state === "authentication-required") {
    return { resourcesDisabled: true, reason: "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002" };
  }
  if (context.state === "unsupported") {
    const code = context.error?.code;
    if (code === "LOCAL_FILE_REQUIRED") {
      return { resourcesDisabled: true, reason: "\u8BF7\u5148\u4E0A\u4F20\u5E76\u5B8C\u6210\u672C\u5730\u6587\u4EF6\u5206\u6790\uFF0C\u518D\u5BFC\u51FA\u4EF7\u683C\u6BB5\u5E03\u5C40\u6570\u636E\u3002" };
    }
    if (code === "CATEGORY_UNAVAILABLE") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u6E20\u9053\u6682\u65E0\u53EF\u5206\u6790\u7684\u7C7B\u76EE\u3002" };
    }
    if (code === "REPORT_PERMISSION_REQUIRED") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u8D26\u53F7\u6CA1\u6709\u4EF7\u683C\u6BB5\u5E03\u5C40\u6570\u636E\u5BFC\u51FA\u6743\u9650\u3002" };
    }
    if (code === "REPORT_TOO_LARGE") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u4EF7\u683C\u6BB5\u5E03\u5C40\u6570\u636E\u91CF\u8D85\u8FC7\u5BFC\u51FA\u4E0A\u9650\uFF0C\u8BF7\u7F29\u5C0F\u8303\u56F4\u540E\u91CD\u8BD5\u3002" };
    }
    if (code === "ANALYSIS_TYPE_UNSUPPORTED") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u4EC5\u652F\u6301\u5BFC\u51FA\u6309\u5546\u54C1\u6216\u6309\u5E97\u94FA\u7684\u4EF7\u683C\u6BB5\u5E03\u5C40\u6570\u636E\u3002" };
    }
    if (code === "INVALID_PERIOD") {
      return { resourcesDisabled: true, reason: "\u8BF7\u5148\u9009\u62E9\u6709\u6548\u7684\u6570\u636E\u5468\u671F\uFF0C\u518D\u5BFC\u51FA\u4EF7\u683C\u6BB5\u5E03\u5C40\u6570\u636E\u3002" };
    }
    if (code === "INVALID_PRICE_INTERVAL" || code === "INVALID_PRICE_LAYOUT") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u4EF7\u683C\u533A\u95F4\u8BBE\u7F6E\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\uFF0C\u8BF7\u91CD\u65B0\u8BBE\u7F6E\u540E\u91CD\u8BD5\u3002" };
    }
    if (code === "INVALID_COLUMN_INFO") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u8868\u683C\u5B57\u6BB5\u4ECD\u5728\u51C6\u5907\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" };
    }
    return { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u72B6\u6001\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u4EF7\u683C\u6BB5\u5E03\u5C40\u6570\u636E\u3002" };
  }
  if (context.error?.code === "LOCAL_FILE_PARSE_FAILED") {
    return { resourcesDisabled: true, reason: "\u672C\u5730\u6587\u4EF6\u89E3\u6790\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u6587\u4EF6\u5185\u5BB9\u540E\u91CD\u8BD5\u3002" };
  }
  return { resourcesDisabled: true, reason: "\u4EF7\u683C\u6BB5\u5E03\u5C40\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" };
}
function outputDirectory12(snapshot) {
  const context = snapshot.context;
  const category = cleanFilePart9(
    context.subject.category.name || context.subject.category.id
  ) || "\u672A\u9009\u62E9\u7C7B\u76EE";
  return [
    "BI",
    context.companyName,
    "\u6211\u7684\u9879\u76EE",
    "\u5DE5\u4F5C\u53F0",
    REPORT_NAME10,
    sourceLabel(context.mode),
    platformLabel2(context.platform),
    category
  ];
}
function outputFileName10(snapshot, _table) {
  const context = snapshot.context;
  const parts = [
    REPORT_NAME10,
    analysisTypeLabel(context.analysisType),
    platformLabel2(context.platform),
    context.subject.category.name || context.subject.category.id,
    dateLabel4(context),
    context.resultScope.label
  ].map(cleanFilePart9).filter((part, index, all) => part && all.indexOf(part) === index);
  return `${parts.join("_") || REPORT_NAME10}.csv`;
}
function dateLabel4(context) {
  const start = context.period.startDate;
  const end = context.period.endDate;
  return start && end && start !== end ? `${start}_${end}` : start || end;
}
function sourceLabel(mode2) {
  if (mode2 === "cloud") return "\u4E91\u7AEF\u6570\u636E";
  if (mode2 === "local") return "\u672C\u5730\u6587\u4EF6";
  return "\u672A\u8BC6\u522B\u6765\u6E90";
}
function platformLabel2(platform) {
  if (platform === "TX") return "\u6DD8\u7CFB";
  if (platform === "DY") return "\u6296\u97F3";
  if (platform === "LOCAL") return "\u672C\u5730\u6570\u636E";
  return platform || "\u672A\u8BC6\u522B\u6E20\u9053";
}
function analysisTypeLabel(analysisType) {
  if (analysisType === "goods") return "\u5546\u54C1";
  if (analysisType === "shop") return "\u5E97\u94FA";
  return "\u5F53\u524D\u7EF4\u5EA6";
}
function cleanFilePart9(value) {
  return value.replace(/\s*>\s*/g, "_").replace(/[\\/:*?"<>|]/g, "").replace(/_+/g, "_").replace(/^_+|_+$/g, "").replace(/\s+/g, " ").trim();
}
function queryFailureMessage12(state13, code) {
  if (state13 === "authentication-required") return "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002";
  if (state13 === "unsupported") {
    return code === "REPORT_TOO_LARGE" ? "\u5F53\u524D\u4EF7\u683C\u6BB5\u5E03\u5C40\u6570\u636E\u91CF\u8D85\u8FC7\u5BFC\u51FA\u4E0A\u9650\uFF0C\u8BF7\u7F29\u5C0F\u8303\u56F4\u540E\u91CD\u8BD5\u3002" : "\u5F53\u524D\u9875\u9762\u72B6\u6001\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u4EF7\u683C\u6BB5\u5E03\u5C40\u6570\u636E\u3002";
  }
  if (code === "STALE_CONTEXT") return "\u9875\u9762\u7B5B\u9009\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C\u3002";
  return "\u4EF7\u683C\u6BB5\u5E03\u5C40\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
}

// packages/xs/bi/reports/selection-analysis/normalize.ts
var MODULE11 = "selection-analysis";
var VERSION11 = 1;
var TABLE_KEY9 = "typeChooseAnalyze";
var TABLE_NAME11 = "\u9009\u6B3E\u5546\u54C1\u6570\u636E";
var MAX_QUERY_ROWS10 = 5e4;
var MAX_QUERY_COLUMNS9 = 500;
var MAX_QUERY_BYTES10 = 16 * 1024 * 1024;
var MAX_QUERY_STRING_CHARS10 = 16e3;
var STATES14 = /* @__PURE__ */ new Set([
  "loading",
  "ready",
  "empty",
  "error",
  "authentication-required",
  "unsupported"
]);
var ERROR_CATEGORIES14 = /* @__PURE__ */ new Set([
  "network",
  "parse",
  "server",
  "contract",
  "unknown"
]);
var SUPPORTED_PLATFORMS3 = /* @__PURE__ */ new Set([
  "TX",
  "TM",
  "TB",
  "TGC",
  "MN",
  "TMCS",
  "PDD",
  "JD",
  "DY",
  "DYNEW"
]);
function narrowBiSelectionAnalysisProbeResult(value) {
  const source = record15(value);
  if (source?.detected !== true) return missingProbe11();
  if (source.ok !== true) {
    return failedProbe11(text25(source.errorCode, 80) || "BRIDGE_READ_FAILED");
  }
  const rawContext = record15(source.context);
  if (text25(rawContext?.module, 80) !== MODULE11 || rawContext?.version !== VERSION11) {
    return failedProbe11("UNSUPPORTED_CONTRACT", "unsupported");
  }
  const producerState = state10(rawContext?.state);
  if (!producerState) return failedProbe11("INVALID_CONTEXT_STATE", "unsupported");
  const subject = record15(rawContext?.subject);
  const shop = record15(subject?.shop);
  const category = record15(subject?.category);
  const period = record15(rawContext?.period);
  const rawSelection = record15(rawContext?.selection);
  const rawFilter = record15(rawSelection?.filter);
  const rawQueryParams = record15(rawContext?.queryParams);
  const normalizedError = normalizeError11(rawContext?.error);
  const normalized = {
    state: producerState,
    companyName: text25(rawContext?.companyName, 300),
    platform: text25(rawContext?.platform, 20).toUpperCase(),
    subject: {
      shop: {
        id: text25(shop?.id, 300),
        platformId: text25(shop?.platformId, 300),
        name: text25(shop?.name, 300),
        platform: text25(shop?.platform, 40).toUpperCase()
      },
      category: {
        id: text25(category?.id, 1e3),
        name: text25(category?.name, 500),
        path: text25(category?.path, 2e3),
        ids: stringList3(category?.ids, 20, 300)
      }
    },
    period: {
      startDate: date6(period?.startDate),
      endDate: date6(period?.endDate),
      dayType: text25(period?.dayType, 40)
    },
    selection: normalizeSelection(rawSelection),
    queryParams: normalizeQueryParams6(rawQueryParams),
    resource: normalizeResource11(rawContext?.resource),
    ...normalizedError ? { error: normalizedError } : {},
    updatedAt: integer14(rawContext?.updatedAt, 0, Number.MAX_SAFE_INTEGER)
  };
  if (!validContext11({
    context: normalized,
    queryAvailable: source.queryAvailable === true,
    rawFilter,
    rawSelection,
    rawQueryParams
  })) {
    return failedProbe11("INVALID_CONTEXT", "unsupported");
  }
  return {
    detected: true,
    queryAvailable: source.queryAvailable === true,
    context: normalized
  };
}
function narrowBiSelectionAnalysisQueryResult(value) {
  const source = record15(value);
  if (source?.ok !== true) {
    return queryFailure11(text25(source?.errorCode, 80) || "BRIDGE_QUERY_FAILED");
  }
  const result = record15(source.result);
  if (text25(result?.module, 80) !== MODULE11 || result?.version !== VERSION11) {
    return queryFailure11("UNSUPPORTED_QUERY_CONTRACT", "unsupported");
  }
  const resultState = state10(result?.state);
  if (!resultState || resultState === "loading") {
    return queryFailure11("INVALID_QUERY_STATE");
  }
  const error = normalizeError11(result?.error);
  if (resultState !== "ready" && resultState !== "empty") {
    return {
      state: resultState,
      data: null,
      ...error ? { error } : {}
    };
  }
  const data = record15(result?.data);
  const columns = Array.isArray(data?.columnInfo) ? data.columnInfo : null;
  const rows = Array.isArray(data?.columnData) ? data.columnData : null;
  if (columns && rows && (columns.length > MAX_QUERY_COLUMNS9 || rows.length > MAX_QUERY_ROWS10)) {
    return queryFailure11("REPORT_TOO_LARGE", "unsupported");
  }
  if (!data || !columns || !rows || text25(data.tableKey, 200) !== TABLE_KEY9 || rows.length > 0 && columns.length === 0 || columns.some((column) => !validColumn6(column)) || !uniqueColumnKeys4(columns) || rows.some((row) => !record15(row)) || resultState === "ready" && rows.length === 0 || resultState === "empty" && rows.length > 0) {
    return queryFailure11("INVALID_QUERY_DATA");
  }
  if (!queryDataWithinLimits8(data)) {
    return queryFailure11("REPORT_TOO_LARGE", "unsupported");
  }
  return { state: resultState, data };
}
function normalizeResource11(value) {
  const source = record15(value);
  const resourceState = state10(source?.state) ?? "unsupported";
  const error = normalizeError11(source?.error);
  if (resourceState !== "ready") {
    return {
      state: resourceState,
      tableKey: TABLE_KEY9,
      tableName: TABLE_NAME11,
      queryKey: "",
      ...error ? { error } : {}
    };
  }
  const tableKey = text25(source?.tableKey, 200);
  const tableName = text25(source?.tableName, 300);
  const queryKey = text25(source?.queryKey, 500);
  if (tableKey !== TABLE_KEY9 || tableName !== TABLE_NAME11 || !queryKey) {
    return {
      state: "unsupported",
      tableKey: TABLE_KEY9,
      tableName: TABLE_NAME11,
      queryKey: "",
      error: {
        category: "contract",
        code: "INVALID_RESOURCE_CONTRACT",
        retryable: false
      }
    };
  }
  return { state: "ready", tableKey, tableName, queryKey };
}
function normalizeSelection(value) {
  const source = record15(value);
  const filter = record15(source?.filter);
  const rawCriteria = Array.isArray(source?.scoreCriteria) ? source.scoreCriteria : [];
  const seenCriteria = /* @__PURE__ */ new Set();
  const scoreCriteria = rawCriteria.slice(0, 50).flatMap((item) => {
    const criterion = record15(item);
    const key = text25(criterion?.key, 100);
    if (!key || seenCriteria.has(key)) return [];
    seenCriteria.add(key);
    return [{
      key,
      label: text25(criterion?.label, 200) || key,
      value: text25(criterion?.value, 80),
      isNegative: criterion?.isNegative === true,
      format: criterion?.format === "percent" ? "percent" : "number"
    }];
  });
  return {
    filter: {
      visitorEnabled: filter?.visitorEnabled === true,
      visitorMin: text25(filter?.visitorMin, 80),
      priceEnabled: filter?.priceEnabled === true,
      priceMin: text25(filter?.priceMin, 80),
      priceMax: text25(filter?.priceMax, 80)
    },
    scoreCriteria,
    promotionCostCodes: [...new Set(stringList3(source?.promotionCostCodes, 200, 100))].sort()
  };
}
function normalizeQueryParams6(value) {
  const source = record15(value);
  const categoryId = source?.categoryId == null ? null : text25(source.categoryId, 300);
  const categoryName = source?.categoryName == null ? null : text25(source.categoryName, 500);
  const dplist = Array.isArray(source?.dplist) ? source.dplist.slice(0, 10).flatMap((item) => {
    const shop = record15(item);
    if (!shop) return [];
    const userid = text25(shop.userid, 300);
    const dplx = text25(shop.dplx, 40).toUpperCase();
    if (!userid || !dplx) return [];
    return [{
      dpid: text25(shop.dpid, 300),
      dpmc: text25(shop.dpmc, 300),
      userid,
      dplx,
      rightType: plainValue(shop.rightType)
    }];
  }) : [];
  return {
    categoryId,
    categoryName,
    cateLevel: integer14(source?.cateLevel, 0, 100),
    dplist,
    lmpath: text25(source?.lmpath, 2e3),
    pageType: text25(source?.pageType, 40),
    dayType: text25(source?.dayType, 40),
    componentKey: null,
    startDate: date6(source?.startDate),
    endDate: date6(source?.endDate)
  };
}
function validContext11(input) {
  const { context, queryAvailable, rawFilter, rawSelection, rawQueryParams } = input;
  if (context.resource.state !== context.state) return false;
  if ((context.state === "error" || context.state === "authentication-required" || context.state === "unsupported") && !context.error) {
    return false;
  }
  if (context.state !== "ready") return true;
  const query = context.queryParams;
  const firstShop = query.dplist[0];
  const requiredQueryKeys = [
    "categoryId",
    "categoryName",
    "cateLevel",
    "dplist",
    "lmpath",
    "pageType",
    "dayType",
    "componentKey",
    "startDate",
    "endDate"
  ];
  return Boolean(
    queryAvailable && context.companyName && SUPPORTED_PLATFORMS3.has(context.platform) && context.subject.shop.id && context.subject.shop.platform === context.platform && (context.subject.category.id || context.subject.category.name) && context.period.startDate && context.period.endDate && context.period.dayType && rawSelection && rawFilter && typeof rawFilter.visitorEnabled === "boolean" && typeof rawFilter.priceEnabled === "boolean" && Array.isArray(rawSelection.scoreCriteria) && Array.isArray(rawSelection.promotionCostCodes) && rawQueryParams && requiredQueryKeys.every((key) => hasOwn(rawQueryParams, key)) && rawQueryParams.componentKey === null && query.cateLevel > 0 && query.dplist.length > 0 && firstShop?.userid === context.subject.shop.id && (!context.subject.shop.platformId || !firstShop.dpid || firstShop.dpid === context.subject.shop.platformId) && firstShop?.dplx === context.platform && query.pageType === "history" && query.dayType === context.period.dayType && query.startDate === context.period.startDate && query.endDate === context.period.endDate && context.resource.state === "ready"
  );
}
function missingProbe11() {
  return {
    detected: false,
    queryAvailable: false,
    context: emptyContext11("loading")
  };
}
function failedProbe11(code, failedState = "error") {
  return {
    detected: true,
    queryAvailable: false,
    context: {
      ...emptyContext11(failedState),
      error: {
        category: "contract",
        code,
        retryable: failedState !== "unsupported"
      }
    }
  };
}
function emptyContext11(contextState) {
  return {
    state: contextState,
    companyName: "",
    platform: "",
    subject: {
      shop: { id: "", platformId: "", name: "", platform: "" },
      category: { id: "", name: "", path: "", ids: [] }
    },
    period: { startDate: "", endDate: "", dayType: "" },
    selection: {
      filter: {
        visitorEnabled: false,
        visitorMin: "",
        priceEnabled: false,
        priceMin: "",
        priceMax: ""
      },
      scoreCriteria: [],
      promotionCostCodes: []
    },
    queryParams: {
      categoryId: null,
      categoryName: null,
      cateLevel: 0,
      dplist: [],
      lmpath: "",
      pageType: "",
      dayType: "",
      componentKey: null,
      startDate: "",
      endDate: ""
    },
    resource: {
      state: contextState,
      tableKey: TABLE_KEY9,
      tableName: TABLE_NAME11,
      queryKey: ""
    },
    updatedAt: 0
  };
}
function queryFailure11(code, failedState = "error") {
  return {
    state: failedState,
    data: null,
    error: {
      category: "contract",
      code,
      retryable: failedState !== "unsupported"
    }
  };
}
function normalizeError11(value) {
  const source = record15(value);
  if (!source) return null;
  const category = text25(source.category, 20);
  const code = text25(source.code, 80);
  if (!ERROR_CATEGORIES14.has(category) || !code) return null;
  return { category, code, retryable: source.retryable === true };
}
function state10(value) {
  const normalized = text25(value, 40);
  return STATES14.has(normalized) ? normalized : null;
}
function validColumn6(value) {
  const source = record15(value);
  return Boolean(source && text25(source.columnKey || source.field, 500));
}
function uniqueColumnKeys4(columns) {
  const keys = columns.map((column) => {
    const source = record15(column);
    return text25(source?.columnKey || source?.field, 500);
  });
  return new Set(keys).size === keys.length;
}
function queryDataWithinLimits8(value) {
  let hasOversizedString = false;
  try {
    const serialized = JSON.stringify(value, (_key, item) => {
      if (typeof item === "string" && item.length > MAX_QUERY_STRING_CHARS10) {
        hasOversizedString = true;
      }
      return item;
    });
    return Boolean(
      serialized && !hasOversizedString && new TextEncoder().encode(serialized).byteLength <= MAX_QUERY_BYTES10
    );
  } catch {
    return false;
  }
}
function plainValue(value, depth = 0) {
  if (value == null) return null;
  if (typeof value === "string") return value.slice(0, 2e3);
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (depth >= 6 || typeof value !== "object") return null;
  if (Array.isArray(value)) {
    return value.slice(0, 100).map((item) => plainValue(item, depth + 1));
  }
  const source = record15(value);
  if (!source) return null;
  return Object.fromEntries(
    Object.keys(source).slice(0, 100).map((key) => [
      key,
      plainValue(source[key], depth + 1)
    ])
  );
}
function stringList3(value, maximumItems, maximumText) {
  return Array.isArray(value) ? value.slice(0, maximumItems).map((item) => text25(item, maximumText)).filter(Boolean) : [];
}
function date6(value) {
  const normalized = text25(value, 20);
  return /^\d{4}-\d{2}-\d{2}$/.test(normalized) ? normalized : "";
}
function integer14(value, minimum, maximum) {
  return typeof value === "number" && Number.isInteger(value) ? Math.min(maximum, Math.max(minimum, value)) : minimum;
}
function text25(value, maximum) {
  return value == null ? "" : String(value).trim().slice(0, maximum);
}
function hasOwn(value, key) {
  return Object.prototype.hasOwnProperty.call(value, key);
}
function record15(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/selection-analysis/probe.ts
var BI_SELECTION_ANALYSIS_PROBE_JS = `(function(){
  try {
    function record(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    }
    function clonePlain(value, depth) {
      if (value == null) return null;
      if (typeof value === 'string') return value.slice(0, 4000);
      if (typeof value === 'boolean') return value;
      if (typeof value === 'number') return Number.isFinite(value) ? value : null;
      if (depth >= 8 || typeof value !== 'object') return null;
      if (Array.isArray(value)) {
        return value.slice(0, 250).map(function(item) {
          return clonePlain(item, depth + 1);
        });
      }
      var source = record(value);
      if (!source) return null;
      var output = {};
      Object.keys(source).slice(0, 120).forEach(function(key) {
        output[key] = clonePlain(source[key], depth + 1);
      });
      return output;
    }
    var bridge = window.__BI_SELECTION_ANALYSIS__;
    if (!record(bridge)) return { detected: false };
    if (typeof bridge.getContext !== 'function') {
      return { detected: true, ok: false, errorCode: 'BRIDGE_CONTEXT_UNAVAILABLE' };
    }
    return {
      detected: true,
      ok: true,
      queryAvailable: typeof bridge.queryReport === 'function',
      context: clonePlain(bridge.getContext(), 0)
    };
  } catch (error) {
    return { detected: true, ok: false, errorCode: 'BRIDGE_READ_FAILED' };
  }
})()`;
function buildBiSelectionAnalysisQueryJs(tableKey, queryKey) {
  const request = JSON.stringify({
    module: "selection-analysis",
    version: 1,
    tableKey,
    queryKey
  });
  return `(async function(){
    try {
      var bridge = window.__BI_SELECTION_ANALYSIS__;
      if (!bridge || typeof bridge.queryReport !== 'function') {
        return { ok: false, errorCode: 'BRIDGE_QUERY_UNAVAILABLE' };
      }
      return { ok: true, result: await bridge.queryReport(${request}) };
    } catch (error) {
      return { ok: false, errorCode: 'BRIDGE_QUERY_FAILED' };
    }
  })()`;
}

// packages/xs/bi/reports/selection-analysis/index.ts
var MODULE_ID11 = "selection-analysis";
var REPORT_NAME11 = "\u9009\u6B3E\u5206\u6790";
var TABLE_KEY10 = "typeChooseAnalyze";
var TABLE_NAME12 = "\u9009\u6B3E\u5546\u54C1\u6570\u636E";
var PLATFORM_LABELS3 = {
  TX: "\u6DD8\u7CFB",
  TM: "\u5929\u732B",
  TB: "\u6DD8\u5B9D",
  TGC: "\u6DD8\u5DE5\u5382",
  MN: "\u732B\u5B81",
  TMCS: "\u5929\u732B\u8D85\u5E02",
  PDD: "\u62FC\u591A\u591A",
  JD: "\u4EAC\u4E1C",
  DY: "\u6296\u97F3",
  DYNEW: "\u6296\u97F3(\u65B0)"
};
var TABLE5 = {
  id: "selection-goods",
  tableKey: TABLE_KEY10,
  title: TABLE_NAME12
};
var definition11 = {
  id: MODULE_ID11,
  label: REPORT_NAME11,
  capability: "bi.report.selection-analysis.export",
  pages: [{
    id: "builtin:bi-selection-analysis",
    title: REPORT_NAME11,
    match: ({ url }) => isBiSelectionAnalysisUrl(url),
    adapter: {
      async read(context) {
        const probe = narrowBiSelectionAnalysisProbeResult(
          await context.evaluate(BI_SELECTION_ANALYSIS_PROBE_JS, {
            timeoutMs: 5e3
          })
        );
        if (!probe.detected) return null;
        const resource = probe.context.resource;
        const files = resource.state === "ready" ? [{
          tableKey: resource.tableKey,
          tableName: resource.tableName,
          queryParams: { queryKey: resource.queryKey },
          isLoaded: true
        }] : [];
        return {
          context: probe.context,
          pageReadiness: probe.context.state === "loading" ? "loading" : "ready",
          tabs: [],
          tabsState: "ready",
          activeTabKey: "",
          files,
          filesState: probe.context.state === "loading" ? "loading" : "ready",
          fileCollectionKey: "page"
        };
      },
      async queryTable(context, file) {
        const queryKey = biReportText(file.queryParams.queryKey);
        if (!queryKey) throw new Error("\u5F53\u524D\u9009\u6B3E\u5546\u54C1\u67E5\u8BE2\u6761\u4EF6\u5C1A\u672A\u51C6\u5907\u5B8C\u6210\u3002");
        const result = narrowBiSelectionAnalysisQueryResult(
          await context.evaluate(
            buildBiSelectionAnalysisQueryJs(file.tableKey, queryKey),
            { timeoutMs: 12e4 }
          )
        );
        if (result.state === "ready" || result.state === "empty") {
          return result.data;
        }
        throw new Error(queryFailureMessage13(result.state, result.error?.code));
      }
    },
    catalog: () => [TABLE5]
  }],
  identities: {
    entity: entityScope11,
    dataset: datasetScope11,
    scope: datasetScope11,
    source: (snapshot, table, file) => ({
      scope: datasetScope11(snapshot),
      resource: table.id,
      queryKey: biReportText(file.queryParams.queryKey)
    }),
    cache: (snapshot, table, file) => ({
      directory: [...outputDirectory13(snapshot)],
      fileName: outputFileName11(snapshot, table),
      resource: table.id,
      queryKey: biReportText(file.queryParams.queryKey)
    })
  },
  presentation: {
    title: () => `\u5DE5\u4F5C\u53F0 > ${REPORT_NAME11}`,
    sectionTitle: "\u53EF\u5BFC\u51FA\u6570\u636E",
    actionLabel: "\u5BFC\u51FA\u9009\u6B3E\u5546\u54C1",
    filterTags: filterTags11,
    availability: availability11
  },
  output: {
    directory: outputDirectory13,
    fileName: (snapshot, table) => outputFileName11(snapshot, table)
  }
};
var biSelectionAnalysisEngine = createBiReportEngine(definition11);
var biSelectionAnalysisPage = biSelectionAnalysisEngine.pages[0];
var BI_SELECTION_ANALYSIS_EXPORT_CAPABILITY = definition11.capability;
function entityScope11(snapshot) {
  const context = snapshot.context;
  return {
    companyName: context.companyName,
    shop: {
      id: context.subject.shop.id,
      platformId: context.subject.shop.platformId
    },
    category: context.subject.category.id || context.subject.category.ids.join(">") || context.subject.category.name || context.subject.category.path,
    period: {
      startDate: context.period.startDate,
      endDate: context.period.endDate,
      dayType: context.period.dayType
    }
  };
}
function datasetScope11(snapshot) {
  const context = snapshot.context;
  return {
    entity: entityScope11(snapshot),
    platform: context.platform,
    queryParams: {
      categoryId: context.queryParams.categoryId,
      categoryName: context.queryParams.categoryName,
      cateLevel: context.queryParams.cateLevel,
      dplist: context.queryParams.dplist.map((shop) => ({ ...shop })),
      lmpath: context.queryParams.lmpath,
      pageType: context.queryParams.pageType,
      dayType: context.queryParams.dayType,
      componentKey: context.queryParams.componentKey,
      startDate: context.queryParams.startDate,
      endDate: context.queryParams.endDate
    },
    selection: {
      filter: { ...context.selection.filter },
      scoreCriteria: context.selection.scoreCriteria.map((criterion) => ({ ...criterion })),
      promotionCostCodes: [...context.selection.promotionCostCodes]
    },
    queryKey: context.resource.queryKey
  };
}
function filterTags11(snapshot) {
  const context = snapshot.context;
  const period = dateLabel5(context);
  return [
    ...context.companyName ? [`\u516C\u53F8\uFF1A${context.companyName}`] : [],
    ...context.platform ? [`\u6E20\u9053\uFF1A${PLATFORM_LABELS3[context.platform] ?? context.platform}`] : [],
    ...context.subject.shop.name ? [`\u5E97\u94FA\uFF1A${context.subject.shop.name}`] : context.subject.shop.id ? [`\u5E97\u94FA ID\uFF1A${context.subject.shop.id}`] : [],
    ...context.subject.category.name ? [`\u7C7B\u76EE\uFF1A${context.subject.category.name}`] : context.subject.category.id ? [`\u7C7B\u76EE ID\uFF1A${context.subject.category.id}`] : [],
    ...period ? [`\u65F6\u95F4\uFF1A${period.replace("_", " \u81F3 ")}`] : []
  ];
}
function availability11(snapshot) {
  const context = snapshot.context;
  if (context.state === "ready") {
    return snapshot.files.length ? { resourcesDisabled: false } : { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u4E0B\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u9009\u6B3E\u5546\u54C1\u3002" };
  }
  if (context.state === "loading") {
    return { resourcesDisabled: true, reason: "\u9009\u6B3E\u5206\u6790\u6570\u636E\u4ECD\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  }
  if (context.state === "empty") {
    return { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u4E0B\u6682\u65E0\u9009\u6B3E\u5546\u54C1\u6570\u636E\u3002" };
  }
  if (context.state === "authentication-required") {
    return { resourcesDisabled: true, reason: "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002" };
  }
  if (context.state === "unsupported") {
    if (context.error?.code === "PLATFORM_UNSUPPORTED") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u6E20\u9053\u6682\u4E0D\u652F\u6301\u9009\u6B3E\u5206\u6790\u5BFC\u51FA\u3002" };
    }
    if (context.error?.code === "REPORT_PERMISSION_REQUIRED") {
      return { resourcesDisabled: true, reason: "\u5F53\u524D\u8D26\u53F7\u6CA1\u6709\u9009\u6B3E\u5206\u6790\u6570\u636E\u5BFC\u51FA\u6743\u9650\u3002" };
    }
    return { resourcesDisabled: true, reason: "\u5F53\u524D BI \u9875\u9762\u7248\u672C\u6216\u72B6\u6001\u6682\u4E0D\u652F\u6301\u8BE5\u63D2\u4EF6\u3002" };
  }
  return { resourcesDisabled: true, reason: "\u9009\u6B3E\u5206\u6790\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" };
}
function outputDirectory13(snapshot) {
  const shop = subjectPart5(
    snapshot.context.subject.shop.name,
    snapshot.context.subject.shop.id
  );
  const category = subjectPart5(
    snapshot.context.subject.category.name,
    snapshot.context.subject.category.id || snapshot.context.subject.category.ids.join(">")
  );
  return [
    "BI",
    snapshot.context.companyName,
    "\u6211\u7684\u9879\u76EE",
    "\u5DE5\u4F5C\u53F0",
    REPORT_NAME11,
    shop,
    category
  ];
}
function outputFileName11(snapshot, table) {
  const parts = [
    REPORT_NAME11,
    table.title,
    subjectLabel(snapshot.context.subject.shop.name, snapshot.context.subject.shop.id),
    subjectLabel(
      snapshot.context.subject.category.name,
      snapshot.context.subject.category.id || snapshot.context.subject.category.ids.join(">")
    ),
    dateLabel5(snapshot.context)
  ].map(cleanOutputFilePart).filter(Boolean);
  return `${parts.join("_") || REPORT_NAME11}.csv`;
}
function subjectPart5(name, id2) {
  const safeId = id2.replace(/>+/g, "_");
  return cleanFilePart10([name, safeId].filter(Boolean).join("_")) || "\u672A\u8BC6\u522B";
}
function subjectLabel(name, id2) {
  return name || id2.replace(/>+/g, "_");
}
function dateLabel5(context) {
  const start = context.period.startDate;
  const end = context.period.endDate;
  return start && end && start !== end ? `${start}_${end}` : start || end;
}
function cleanFilePart10(value) {
  return value.replace(/\s*>\s*/g, "_").replace(/[\\/:*?"<>|]/g, "").replace(/_+/g, "_").replace(/\s+/g, " ").trim();
}
function cleanOutputFilePart(value) {
  return cleanFilePart10(value).replace(/[,，、]+/g, "_").replace(/_+/g, "_").replace(/^_+|_+$/g, "");
}
function queryFailureMessage13(state13, code) {
  if (state13 === "authentication-required") return "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002";
  if (state13 === "unsupported") {
    if (code === "REPORT_TOO_LARGE") {
      return "\u5F53\u524D\u9009\u6B3E\u5546\u54C1\u6570\u636E\u91CF\u8D85\u8FC7\u63D2\u4EF6\u8BFB\u53D6\u4E0A\u9650\uFF0C\u8BF7\u7F29\u5C0F\u65E5\u671F\u8303\u56F4\u540E\u91CD\u8BD5\u3002";
    }
    if (code === "REPORT_PERMISSION_REQUIRED") {
      return "\u5F53\u524D\u8D26\u53F7\u6CA1\u6709\u9009\u6B3E\u5206\u6790\u6570\u636E\u5BFC\u51FA\u6743\u9650\u3002";
    }
    return "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u9009\u6B3E\u5546\u54C1\u3002";
  }
  if (code === "STALE_CONTEXT") return "\u9875\u9762\u7B5B\u9009\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C\u3002";
  return "\u9009\u6B3E\u5206\u6790\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
}

// packages/xs/bi/reports/channel-shared.ts
async function readBiChannelCascaderLabel(runtime, bridgeKey) {
  const extra = asBiReportRecord(await runtime.evaluate(
    buildBiChannelCascaderProbe(bridgeKey),
    { timeoutMs: 5e3 }
  ));
  return biReportText(extra?.cascaderLabel);
}
function biChannelCascaderLabel(snapshot) {
  return biReportText(snapshot.context.cascaderLabel);
}
function biChannelFilePlatform(snapshot) {
  return biReportText(snapshot.context.filePlatform);
}
function biChannelNames(snapshot) {
  const source = asBiReportRecord(snapshot.context.channelNames);
  return Object.fromEntries(Object.entries(source ?? {}).flatMap(([code, value]) => {
    const label = biReportText(value);
    return code.trim() && label ? [[code.trim().toUpperCase(), label]] : [];
  }));
}
function biChannelLabel(value, names) {
  const code = biReportText(value);
  if (code.toLowerCase() === "all") return "\u5168\u6E20\u9053";
  return names[code.toUpperCase()] ?? code;
}
function localizeBiChannelColumn(response, names) {
  const payload = asBiReportRecord(response);
  if (!payload || !Array.isArray(payload.columnData)) return response;
  return {
    ...payload,
    columnData: payload.columnData.map((item) => {
      const row = asBiReportRecord(item);
      if (!row || row.platform == null) return item;
      return { ...row, platform: biChannelLabel(row.platform, names) };
    })
  };
}
function localizeNestedBiChannelTables(response, names) {
  if (Array.isArray(response)) {
    return response.map((item) => localizeNestedBiChannelTables(item, names));
  }
  const source = asBiReportRecord(response);
  if (!source) return response;
  const localized = localizeBiChannelColumn(source, names);
  const record20 = asBiReportRecord(localized) ?? source;
  return Object.fromEntries(Object.entries(record20).map(([key, value]) => [
    key,
    /^\d+$/.test(key) ? localizeNestedBiChannelTables(value, names) : value
  ]));
}
function biChannelTimeScope(query) {
  const output = {};
  for (const key of ["startDate", "endDate", "timeType", "daysType"]) {
    const value = query[key];
    if (value !== void 0) output[key] = value;
  }
  return output;
}
function biChannelDateLabel(query) {
  const startDate = cleanDate2(query.startDate);
  const endDate = cleanDate2(query.endDate);
  if (startDate && endDate) return startDate === endDate ? startDate : `${startDate}_${endDate}`;
  return startDate || endDate;
}
function cleanBiChannelFilePart(value) {
  return value.replace(/[\\/:*?"<>|]/g, "").trim();
}
function cleanDate2(value) {
  return biReportText(value).replace(/[^0-9-]/g, "");
}
function buildBiChannelCascaderProbe(bridgeKey) {
  return `(() => {
  var bridge = window[${JSON.stringify(bridgeKey)}];
  var commonData = bridge && typeof bridge === 'object' ? bridge.commonData : null;
  return {
    cascaderLabel: String(
      commonData && commonData.cascaderLabel != null ? commonData.cascaderLabel : ''
    ).trim()
  };
})()`;
}

// packages/xs/bi/reports/channel-analysis-new/index.ts
var REPORT_NAME12 = "\u5173\u952E\u6307\u6807\u5206\u6790";
var biChannelAnalysisNewEngine = createBiStandardReportModule({
  id: "channel-analysis-new",
  title: REPORT_NAME12,
  navigationTab: "\u6E20\u9053",
  match: ({ url }) => isBiChannelAnalysisNewUrl(url),
  bridgeKey: "_channelAnalysisNew",
  directory: ["\u6E20\u9053", REPORT_NAME12]
});
var definition12 = biChannelAnalysisNewEngine.definition;
var page = definition12.pages[0];
var standardRead = page.adapter.read;
var standardCatalog2 = page.catalog;
var standardAvailability2 = definition12.presentation.availability;
page.adapter.read = async (runtime) => {
  const snapshot = await standardRead(runtime);
  if (!snapshot) return null;
  const cascaderLabel = await readBiChannelCascaderLabel(runtime, "_channelAnalysisNew");
  return {
    ...snapshot,
    pageReadiness: snapshot.pageReadiness === "loading" || !cascaderLabel ? "loading" : "ready",
    context: {
      ...snapshot.context,
      cascaderLabel
    }
  };
};
page.catalog = (snapshot) => standardCatalog2(snapshot).map((table) => ({
  ...table,
  transform: channelAnalysisNewTableTransformer
}));
definition12.identities.entity = channelAnalysisNewScope;
definition12.identities.dataset = channelAnalysisNewScope;
definition12.identities.scope = channelAnalysisNewScope;
definition12.identities.source = (snapshot, _table, file) => ({
  scope: channelAnalysisNewScope(snapshot),
  tableKey: file.tableKey,
  channelNames: biChannelNames(snapshot)
});
definition12.identities.cache = (snapshot, table, _file) => ({
  directory: [...channelAnalysisNewDirectory(snapshot)],
  fileName: channelAnalysisNewFileName(snapshot, table.title),
  channelNames: biChannelNames(snapshot)
});
definition12.presentation.filterTags = channelAnalysisNewFilterTags;
definition12.presentation.availability = (snapshot) => {
  const standard = standardAvailability2?.(snapshot) ?? { resourcesDisabled: false };
  if (standard.resourcesDisabled) return standard;
  return biChannelCascaderLabel(snapshot) ? standard : { resourcesDisabled: true, reason: "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u5E73\u53F0\u6216\u5E97\u94FA\u4FE1\u606F..." };
};
definition12.output.directory = channelAnalysisNewDirectory;
definition12.output.fileName = (snapshot, table) => channelAnalysisNewFileName(snapshot, table.title);
var biChannelAnalysisNewPage = biChannelAnalysisNewEngine.pages[0];
var BI_CHANNEL_ANALYSIS_NEW_EXPORT_CAPABILITY = biChannelAnalysisNewEngine.definition.capability;
var channelAnalysisNewTableTransformer = ({ response, snapshot, fileName }) => buildBiReportGenericTable(
  localizeBiChannelColumn(response, biChannelNames(snapshot)),
  fileName
);
function channelAnalysisNewScope(snapshot) {
  const query = snapshot.context.commonQueryParams;
  return {
    companyName: snapshot.context.companyName,
    time: biChannelTimeScope(query),
    platform: biReportText(query.platform),
    cascaderLabel: biChannelCascaderLabel(snapshot)
  };
}
function channelAnalysisNewFilterTags(snapshot) {
  const query = snapshot.context.commonQueryParams;
  const platform = biReportText(query.platform);
  const selected = biChannelCascaderLabel(snapshot);
  const platformLabel3 = platform ? biChannelLabel(platform, biChannelNames(snapshot)) : selected;
  const date8 = biChannelDateLabel(query);
  return [
    ...snapshot.context.companyName ? [`\u516C\u53F8\uFF1A${snapshot.context.companyName}`] : [],
    ...platformLabel3 ? [`\u5E73\u53F0\uFF1A${platformLabel3}`] : [],
    ...platform && selected ? [`\u5E97\u94FA\uFF1A${selected}`] : [],
    ...date8 ? [`\u65F6\u95F4\uFF1A${date8.replace("_", " \u81F3 ")}`] : []
  ];
}
function channelAnalysisNewDirectory(snapshot) {
  return [
    "BI",
    snapshot.context.companyName,
    "\u6211\u7684\u9879\u76EE",
    "\u6E20\u9053",
    REPORT_NAME12,
    biChannelCascaderLabel(snapshot)
  ];
}
function channelAnalysisNewFileName(snapshot, tableTitle) {
  const query = snapshot.context.commonQueryParams;
  const platform = biReportText(query.platform);
  const names = biChannelNames(snapshot);
  const parts = [
    REPORT_NAME12,
    tableTitle,
    platform ? biChannelLabel(platform, names) : "",
    biChannelDateLabel(query)
  ].map(cleanBiChannelFilePart).filter((part, index, all) => part && all.indexOf(part) === index);
  return `${parts.join("_") || REPORT_NAME12}.csv`;
}

// packages/xs/bi/reports/channel-detail/transformers.ts
var channelDetailGenericTransformer = ({ response, snapshot, file, fileName }) => buildBiReportGenericTable(
  localizeBiChannelColumn(response, biChannelNames(snapshot)),
  fileName,
  file.tableKey === "ShopDataDetailVo" ? { leadingColumns: [{ key: "shopName", header: "\u5E97\u94FA", format: "text" }] } : {}
);
var buildChannelDetailOperatingTable = createBiReportMergedTableTransformer({
  ShopOperatingDataCardVo: "\u6C47\u603B",
  ShopOperatingDataVo: "\u660E\u7EC6"
});
var channelDetailOperatingTransformer = (input) => buildChannelDetailOperatingTable({
  ...input,
  response: localizeNestedBiChannelTables(
    input.response,
    biChannelNames(input.snapshot)
  )
});
var channelDetailComparisonTransformer = ({ response, file, fileName }) => {
  const root = asBiReportRecord(response);
  const source = asBiReportRecord(root?.growAnalysis);
  if (biReportText(source?.tableKey) !== file.tableKey) return null;
  const sourceColumns = Array.isArray(source?.columnInfo) ? source.columnInfo.flatMap((item) => {
    const column = asBiReportRecord(item);
    const key = biReportText(column?.columnKey);
    return key ? [{ ...column, columnKey: key }] : [];
  }) : [];
  const monthColumn = sourceColumns.find((column) => column.columnKey === "rq");
  const metrics = sourceColumns.filter((column) => column.columnKey !== "rq");
  const sourceRows = Array.isArray(source?.columnData) ? source.columnData : [];
  const years = comparisonYears(sourceRows);
  if (!monthColumn || !metrics.length || !years) return null;
  const columnInfo = [
    monthColumn,
    ...metrics.flatMap((metric) => {
      const key = biReportText(metric.columnKey);
      const name = biReportText(metric.columnName) || key;
      return [
        { ...metric, columnKey: `${key}__last`, columnName: `${name}-${years.last}\u5E74` },
        { ...metric, columnKey: `${key}__current`, columnName: `${name}-${years.current}\u5E74` },
        {
          columnKey: `${key}__grow`,
          columnName: `${name}-\u540C\u6BD4`,
          styleRule: { renderType: "percent" }
        }
      ];
    })
  ];
  const columnData = sourceRows.map((item) => {
    const row = asBiReportRecord(item);
    const details = comparisonDetails(row);
    return {
      rq: comparisonMonth(row?.date),
      ...Object.fromEntries(metrics.flatMap((metric) => {
        const key = biReportText(metric.columnKey);
        const detail = details.get(key);
        return [
          [`${key}__last`, detail?.lastYearValue],
          [`${key}__current`, detail?.currentYearValue],
          [`${key}__grow`, detail?.gapYearGrow]
        ];
      }))
    };
  });
  return buildBiReportGenericTable({ columnInfo, columnData }, fileName);
};
function comparisonDetails(row) {
  const details = Array.isArray(row?.columnDetailInfo) ? row.columnDetailInfo : [];
  return new Map(details.flatMap((item) => {
    const detail = asBiReportRecord(item);
    const key = biReportText(detail?.columnName);
    return key && detail ? [[key, detail]] : [];
  }));
}
function comparisonYears(rows) {
  for (const item of rows) {
    const row = asBiReportRecord(item);
    const dateDetail = comparisonDetails(row).get("rq");
    const last = biReportText(dateDetail?.lastYearValue).match(/^(\d{4})-/)?.[1];
    const current = biReportText(row?.date).match(/^(\d{4})-/)?.[1];
    if (last && current) return { last, current };
  }
  return null;
}
function comparisonMonth(value) {
  const date8 = biReportText(value);
  const month4 = date8.match(/^\d{4}-(\d{2})$/)?.[1];
  return month4 ? `${Number(month4)}\u6708` : date8;
}

// packages/xs/bi/reports/channel-detail/index.ts
var REPORT_NAME13 = "\u6E20\u9053\u8BE6\u60C5";
var biChannelDetailEngine = createBiStandardReportModule({
  id: "channel-analysis",
  title: REPORT_NAME13,
  navigationTab: "\u6E20\u9053",
  match: ({ url }) => isBiChannelAnalysisUrl(url),
  bridgeKey: "_channelAnalysis",
  directory: ["\u6E20\u9053", REPORT_NAME13]
});
var definition13 = biChannelDetailEngine.definition;
var page2 = definition13.pages[0];
var standardRead2 = page2.adapter.read;
var standardCatalog3 = page2.catalog;
var standardAvailability3 = definition13.presentation.availability;
page2.adapter.read = async (runtime) => {
  const snapshot = await standardRead2(runtime);
  if (!snapshot) return null;
  const cascaderLabel = await readBiChannelCascaderLabel(runtime, "_channelAnalysis");
  return {
    ...snapshot,
    pageReadiness: snapshot.pageReadiness === "loading" || !cascaderLabel ? "loading" : "ready",
    context: {
      ...snapshot.context,
      cascaderLabel,
      filePlatform: firstFileQueryValue(snapshot.files, "platform")
    }
  };
};
page2.catalog = (snapshot) => standardCatalog3(snapshot).flatMap((table) => {
  const kind = channelDetailTabKind(table);
  if (kind === "category") return categoryTables(table);
  return [{
    ...table,
    ...kind === "comparison" ? { tableKey: "ShopAnalysis" } : {},
    transform: kind === "operating" ? channelDetailOperatingTransformer : kind === "comparison" ? channelDetailComparisonTransformer : channelDetailGenericTransformer
  }];
});
definition13.identities.entity = channelDetailPageScope;
definition13.identities.dataset = channelDetailPageScope;
definition13.identities.scope = channelDetailPageScope;
definition13.identities.source = (snapshot, table, file) => ({
  scope: channelDetailPageScope(snapshot),
  resource: table.id,
  tableKey: file.tableKey,
  fileQuery: channelDetailFileQuery(file),
  channelNames: biChannelNames(snapshot)
});
definition13.identities.cache = (snapshot, table, file) => ({
  directory: [...channelDetailDirectory(snapshot)],
  resource: table.id,
  platform: channelDetailPlatform(snapshot, file),
  time: biChannelTimeScope(snapshot.context.commonQueryParams),
  fileQuery: channelDetailCacheFileQuery(snapshot, table, file),
  channelNames: biChannelNames(snapshot)
});
definition13.presentation.filterTags = channelDetailFilterTags;
definition13.presentation.availability = (snapshot) => {
  const standard = standardAvailability3?.(snapshot) ?? { resourcesDisabled: false };
  if (standard.resourcesDisabled) return standard;
  return biChannelCascaderLabel(snapshot) ? standard : { resourcesDisabled: true, reason: "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u6E20\u9053\u4FE1\u606F..." };
};
definition13.output.directory = channelDetailDirectory;
definition13.output.fileName = (snapshot, table, file) => channelDetailFileName(snapshot, table.title, file);
var biChannelDetailPage = biChannelDetailEngine.pages[0];
var BI_CHANNEL_DETAIL_EXPORT_CAPABILITY = biChannelDetailEngine.definition.capability;
function categoryTables(table) {
  const baseTitle = table.title.replace(/[-_](?:销售构成|销售走势)$/u, "");
  return [
    {
      ...table,
      id: `${table.id}:composition`,
      tableKey: "CateAnalysisDataVo",
      title: `${baseTitle}-\u9500\u552E\u6784\u6210`,
      fileCollectionByTableKey: true,
      target: {
        ...table.target,
        subTabKey: "0",
        subTabLabel: "\u9500\u552E\u6784\u6210",
        resolveByLabel: false,
        allowSingleFileFallback: false
      },
      transform: channelDetailGenericTransformer
    },
    {
      ...table,
      id: `${table.id}:trend`,
      tableKey: "CateAnalysisDataVoTrend",
      title: `${baseTitle}-\u9500\u552E\u8D70\u52BF`,
      identityQueryParams: ["cateId", "lmIds"],
      fileCollectionByTableKey: true,
      target: {
        ...table.target,
        subTabKey: "1",
        subTabLabel: "\u9500\u552E\u8D70\u52BF",
        resolveByLabel: false,
        allowSingleFileFallback: false
      },
      transform: channelDetailGenericTransformer,
      settleMs: 200
    }
  ];
}
function channelDetailTabKind(table) {
  const tabKey = table.target?.tabKey ?? "";
  const label = compactLabel2(table.target?.tabLabel || table.title);
  if (tabKey === "qdfx_jy" || label === "\u7ECF\u8425\u6570\u636E") return "operating";
  if (tabKey === "qdfx_yj" || label === "\u4E1A\u7EE9\u5BF9\u6BD4") return "comparison";
  if (tabKey === "qdfx_pl" || label.includes("\u54C1\u7C7B\u5206\u6790")) return "category";
  return "generic";
}
function compactLabel2(value) {
  return value.replace(/\s+/g, "");
}
function channelDetailPageScope(snapshot) {
  const query = snapshot.context.commonQueryParams;
  return {
    companyName: snapshot.context.companyName,
    time: biChannelTimeScope(query),
    platform: biReportText(query.platform),
    shopId: biReportText(query.shopId),
    cascaderLabel: biChannelCascaderLabel(snapshot)
  };
}
function channelDetailFileQuery(file) {
  const output = {};
  for (const key of [
    "platform",
    "prevYear",
    "year",
    "cateId",
    "lmIds",
    "queryType",
    "filterCondition",
    "orderCondition"
  ]) {
    const value = file.queryParams[key];
    if (value !== void 0) output[key] = value;
  }
  return output;
}
function channelDetailCacheFileQuery(snapshot, table, file) {
  const kind = channelDetailTabKind(table);
  if (kind !== "comparison") return {};
  const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
  const defaults = {
    prevYear: String(currentYear - 1),
    year: String(currentYear)
  };
  if (file.contextReady === false || snapshot.activeTabKey !== table.target?.tabKey) return defaults;
  return {
    prevYear: normalizeComparisonYear(file.queryParams.prevYear) || defaults.prevYear,
    year: normalizeComparisonYear(file.queryParams.year) || defaults.year
  };
}
function normalizeComparisonYear(value) {
  return biReportText(value).replace(/\D/g, "");
}
function channelDetailPlatform(snapshot, file) {
  return biReportText(file?.queryParams.platform) || biChannelFilePlatform(snapshot) || biReportText(snapshot.context.commonQueryParams.platform);
}
function channelDetailFilterTags(snapshot) {
  const query = snapshot.context.commonQueryParams;
  const platform = channelDetailPlatform(snapshot);
  const platformLabel3 = platform ? biChannelLabel(platform, biChannelNames(snapshot)) : "";
  const selected = biChannelCascaderLabel(snapshot);
  const isShop = Boolean(biReportText(query.shopId));
  const dateLabel7 = biChannelDateLabel(query);
  return [
    ...snapshot.context.companyName ? [`\u516C\u53F8\uFF1A${snapshot.context.companyName}`] : [],
    ...platformLabel3 ? [`\u5E73\u53F0\uFF1A${platformLabel3}`] : [],
    ...isShop && selected ? [`\u5E97\u94FA\uFF1A${selected}`] : [],
    ...!platformLabel3 && selected ? [`\u5E73\u53F0\uFF1A${selected}`] : [],
    ...dateLabel7 ? [`\u65F6\u95F4\uFF1A${dateLabel7.replace("_", " \u81F3 ")}`] : []
  ];
}
function channelDetailDirectory(snapshot) {
  return [
    "BI",
    snapshot.context.companyName,
    "\u6211\u7684\u9879\u76EE",
    "\u6E20\u9053",
    REPORT_NAME13,
    biChannelCascaderLabel(snapshot)
  ];
}
function channelDetailFileName(snapshot, tableTitle, file) {
  const prevYear = biReportText(file.queryParams.prevYear).replace(/\D/g, "");
  const year = biReportText(file.queryParams.year).replace(/\D/g, "");
  const categoryId = biReportText(file.queryParams.cateId);
  const period = prevYear || year ? prevYear && year && prevYear !== year ? `${prevYear}_${year}` : prevYear || year : biChannelDateLabel(snapshot.context.commonQueryParams);
  const parts = [REPORT_NAME13, tableTitle, categoryId, period].map(cleanBiChannelFilePart).filter((part, index, all) => part && all.indexOf(part) === index);
  return `${parts.join("_") || REPORT_NAME13}.csv`;
}
function firstFileQueryValue(files, key) {
  for (const file of files) {
    const value = biReportText(file.queryParams[key]);
    if (value) return value;
  }
  return "";
}

// packages/xs/bi/reports/channel-overview/transformers.ts
var channelOverviewGenericTransformer = ({ response, snapshot, file, fileName }) => buildBiReportGenericTable(
  localizeBiChannelColumn(response, biChannelNames(snapshot)),
  fileName,
  file.tableKey === "ShopDataDetailVo" || file.tableKey === "ChannelAnalysisShopsgmv" ? { leadingColumns: [{ key: "shopName", header: "\u5E97\u94FA", format: "text" }] } : {}
);
var channelOverviewOperatingTransformer = ({ response, snapshot, fileName }) => buildBiReportMergedTable(
  localizeNestedBiChannelTables(response, biChannelNames(snapshot)),
  fileName,
  {
    ChannelOperatingDataCardVo: "\u6C47\u603B",
    ChannelOperatingDataVo: "\u660E\u7EC6"
  }
);
var channelOverviewShopGroupTransformer = ({ response, snapshot, fileName }) => {
  const source = asBiReportRecord(response);
  if (!source) return null;
  return buildBiReportGenericTable(
    localizeBiChannelColumn({
      ...source,
      columnData: channelOverviewShopGroupRows(source)
    }, biChannelNames(snapshot)),
    fileName,
    { leadingColumns: [{ key: "shopName", header: "\u5E97\u94FA\u5206\u7EC4", format: "text" }] }
  );
};
var channelOverviewComparisonTransformer = (input) => {
  const root = asBiReportRecord(input.response);
  const source = asBiReportRecord(root?.growAnalysis);
  if (!source || biReportText(source.tableKey) !== "ChannelAnalysis") return null;
  const rows = Array.isArray(source?.columnData) ? source.columnData : [];
  const platforms = comparisonPlatforms(rows, input.file.queryParams.lstChannel);
  if (platforms.length <= 1) {
    const selectedRows = platforms.length ? rows.filter((item) => biReportText(asBiReportRecord(item)?.platform) === platforms[0]) : rows;
    return channelDetailComparisonTransformer({
      ...input,
      response: {
        ...root,
        growAnalysis: { ...source, columnData: selectedRows }
      }
    });
  }
  const columns = comparisonColumns(source);
  const month4 = columns.find((column) => column.key === "rq");
  const metrics = columns.filter((column) => column.key !== "rq");
  const years = comparisonYears2(rows);
  if (!month4 || !metrics.length || !years) return null;
  const names = biChannelNames(input.snapshot);
  const columnInfo = [
    month4.source,
    ...metrics.flatMap((metric) => [
      ...platforms.map((platform) => ({
        ...metric.source,
        columnKey: `${metric.key}__last__${platform}`,
        columnName: `${metric.label}-${years.last}\u5E74-${biChannelLabel(platform, names)}`
      })),
      ...platforms.map((platform) => ({
        ...metric.source,
        columnKey: `${metric.key}__current__${platform}`,
        columnName: `${metric.label}-${years.current}\u5E74-${biChannelLabel(platform, names)}`
      })),
      ...platforms.map((platform) => ({
        columnKey: `${metric.key}__grow__${platform}`,
        columnName: `${metric.label}-\u540C\u6BD4-${biChannelLabel(platform, names)}`,
        styleRule: { renderType: "percent" }
      }))
    ])
  ];
  const rowByPlatformAndDate = new Map(rows.flatMap((item) => {
    const row = asBiReportRecord(item);
    const platform = biReportText(row?.platform);
    const date8 = biReportText(row?.date);
    return row && platform && date8 ? [[`${platform}\0${date8}`, row]] : [];
  }));
  const dates = [...new Set(rows.flatMap((item) => {
    const date8 = biReportText(asBiReportRecord(item)?.date);
    return date8 ? [date8] : [];
  }))];
  const columnData = dates.map((date8) => ({
    rq: comparisonMonth2(date8),
    ...Object.fromEntries(metrics.flatMap((metric) => platforms.flatMap((platform) => {
      const details = comparisonDetails2(rowByPlatformAndDate.get(`${platform}\0${date8}`));
      const detail = details.get(metric.key);
      return [
        [`${metric.key}__last__${platform}`, detail?.lastYearValue],
        [`${metric.key}__current__${platform}`, detail?.currentYearValue],
        [`${metric.key}__grow__${platform}`, detail?.gapYearGrow]
      ];
    })))
  }));
  return buildBiReportGenericTable({ columnInfo, columnData }, input.fileName);
};
function channelOverviewShopGroupRows(source) {
  const shops = /* @__PURE__ */ new Map();
  for (const item of Array.isArray(source.shopData) ? source.shopData : []) {
    const shop = asBiReportRecord(item);
    const key = shopKey(shop);
    if (shop && key) shops.set(key, shop);
  }
  const groups = /* @__PURE__ */ new Map();
  for (const item of Array.isArray(source.groupData) ? source.groupData : []) {
    const group = asBiReportRecord(item);
    const id2 = biReportText(group?.groupId);
    if (group && id2) groups.set(id2, group);
  }
  return (Array.isArray(source.shopGroupInfo) ? source.shopGroupInfo : []).flatMap((item) => {
    const info2 = asBiReportRecord(item);
    const groupId = biReportText(info2?.id);
    if (!info2 || !groupId) return [];
    const groupName = biReportText(info2.name);
    const rows = [{
      ...groups.get(groupId),
      groupId,
      shopName: groupName,
      platform: "all"
    }];
    for (const reference of Array.isArray(info2.shopList) ? info2.shopList : []) {
      const ref = asBiReportRecord(reference);
      const shop = shops.get(shopKey(ref));
      if (!shop) continue;
      const shopName = biReportText(shop.shopName || ref?.shopName || shop.shopId);
      rows.push({
        ...shop,
        groupId,
        groupName,
        shopName: groupName && shopName ? `${groupName} > ${shopName}` : shopName || groupName
      });
    }
    return rows;
  });
}
function shopKey(source) {
  const platform = biReportText(source?.platform || source?.channel);
  const shopId = biReportText(source?.shopId);
  return platform && shopId ? `${platform}_${shopId}` : "";
}
function comparisonPlatforms(rows, selected) {
  const available = [...new Set(rows.flatMap((item) => {
    const platform = biReportText(asBiReportRecord(item)?.platform);
    return platform && platform.toLowerCase() !== "all" ? [platform] : [];
  }))];
  const requested = Array.isArray(selected) ? [...new Set(selected.map(biReportText).filter(Boolean))] : [];
  return requested.length ? requested.filter((platform) => available.includes(platform)) : available;
}
function comparisonColumns(source) {
  return (Array.isArray(source.columnInfo) ? source.columnInfo : []).flatMap((item) => {
    const column = asBiReportRecord(item);
    const key = biReportText(column?.columnKey);
    return column && key ? [{
      key,
      label: biReportText(column.columnName) || key,
      source: { ...column, columnKey: key }
    }] : [];
  });
}
function comparisonDetails2(row) {
  return new Map((Array.isArray(row?.columnDetailInfo) ? row.columnDetailInfo : []).flatMap((item) => {
    const detail = asBiReportRecord(item);
    const key = biReportText(detail?.columnName);
    return detail && key ? [[key, detail]] : [];
  }));
}
function comparisonYears2(rows) {
  for (const item of rows) {
    const row = asBiReportRecord(item);
    const last = biReportText(comparisonDetails2(row ?? void 0).get("rq")?.lastYearValue).match(/^(\d{4})-/)?.[1];
    const current = biReportText(row?.date).match(/^(\d{4})-/)?.[1];
    if (last && current) return { last, current };
  }
  return null;
}
function comparisonMonth2(value) {
  const date8 = biReportText(value);
  const month4 = date8.match(/^\d{4}-(\d{2})$/)?.[1];
  return month4 ? `${Number(month4)}\u6708` : date8;
}

// packages/xs/bi/reports/channel-overview/index.ts
var REPORT_NAME14 = "\u6E20\u9053\u603B\u89C8";
var biChannelOverviewEngine = createBiStandardReportModule({
  id: "channel-overview",
  title: REPORT_NAME14,
  navigationTab: "\u6E20\u9053",
  match: ({ url }) => isBiChannelOverviewUrl(url),
  bridgeKey: "_channelOverview",
  directory: ["\u6E20\u9053", REPORT_NAME14]
});
var definition14 = biChannelOverviewEngine.definition;
var page3 = definition14.pages[0];
var standardCatalog4 = page3.catalog;
page3.catalog = (snapshot) => standardCatalog4(snapshot).flatMap((table) => {
  if (table.target?.tabKey === "qdzl_zbdrfx") return [];
  const kind = channelOverviewTabKind(table);
  if (kind === "list") return channelOverviewListTables(table);
  if (kind === "category") return channelOverviewCategoryTables(table);
  if (kind === "group") return [exactTable(
    table,
    "ShopGroupOverViewVo",
    table.title,
    channelOverviewShopGroupTransformer
  )];
  if (kind === "operating") return [exactTable(
    table,
    "ChannelOperatingDataVo",
    table.title,
    channelOverviewOperatingTransformer
  )];
  if (kind === "comparison") return [exactTable(
    table,
    "ChannelAnalysis",
    table.title,
    channelOverviewComparisonTransformer
  )];
  return [{ ...table, transform: channelOverviewGenericTransformer }];
});
definition14.identities.entity = channelOverviewPageScope;
definition14.identities.dataset = channelOverviewPageScope;
definition14.identities.scope = channelOverviewPageScope;
definition14.identities.source = (snapshot, table, file) => ({
  scope: channelOverviewPageScope(snapshot),
  resource: table.id,
  tableKey: file.tableKey,
  fileQuery: channelOverviewFileQuery(file),
  channelNames: biChannelNames(snapshot)
});
definition14.identities.cache = (snapshot, table, file) => ({
  directory: [...channelOverviewDirectory(snapshot)],
  resource: table.id,
  platform: channelOverviewPlatform(snapshot),
  time: biChannelTimeScope(snapshot.context.commonQueryParams),
  fileQuery: channelOverviewCacheFileQuery(snapshot, table, file),
  channelNames: biChannelNames(snapshot)
});
definition14.presentation.filterTags = channelOverviewFilterTags;
definition14.output.directory = channelOverviewDirectory;
definition14.output.fileName = (snapshot, table, file) => channelOverviewFileName(snapshot, table, file);
var biChannelOverviewPage = biChannelOverviewEngine.pages[0];
var BI_CHANNEL_OVERVIEW_EXPORT_CAPABILITY = biChannelOverviewEngine.definition.capability;
function channelOverviewListTables(table) {
  return [
    exactTable(table, "ChannelDataDetailVo", "\u6E20\u9053\u5217\u8868", channelOverviewGenericTransformer, "channels"),
    exactTable(table, "ShopDataDetailVo", "\u5E97\u94FA\u5217\u8868", channelOverviewGenericTransformer, "shops")
  ];
}
function channelOverviewCategoryTables(table) {
  const baseTitle = table.title.replace(/[-_](?:销售构成|销售走势)$/u, "");
  return [
    {
      ...exactTable(
        table,
        "ChannelCateAnalysisDataVo",
        `${baseTitle}-\u9500\u552E\u6784\u6210`,
        channelOverviewGenericTransformer,
        "composition"
      ),
      target: {
        ...table.target,
        subTabKey: "0",
        subTabLabel: "\u9500\u552E\u6784\u6210",
        resolveByLabel: false,
        allowSingleFileFallback: false
      },
      fileCollectionByTableKey: true
    },
    {
      ...exactTable(
        table,
        "ChannelCateAnalysisDataVoTrend",
        `${baseTitle}-\u9500\u552E\u8D70\u52BF`,
        channelOverviewGenericTransformer,
        "trend"
      ),
      identityQueryParams: ["cateId", "lmIds"],
      fileCollectionByTableKey: true,
      target: {
        ...table.target,
        subTabKey: "1",
        subTabLabel: "\u9500\u552E\u8D70\u52BF",
        resolveByLabel: false,
        allowSingleFileFallback: false
      },
      settleMs: 200
    }
  ];
}
function exactTable(table, tableKey, title, transform, idSuffix) {
  return {
    ...table,
    id: idSuffix ? `${table.id}:${idSuffix}` : table.id,
    tableKey,
    title,
    target: {
      ...table.target,
      resolveByLabel: false,
      allowSingleFileFallback: false
    },
    transform
  };
}
function channelOverviewTabKind(table) {
  const tabKey = table.target?.tabKey ?? "";
  const label = compactLabel3(table.target?.tabLabel || table.title);
  if (tabKey === "qdzl_lb" || label === "\u6E20\u9053\u5217\u8868") return "list";
  if (tabKey === "qdzl_fz" || label === "\u5E97\u94FA\u5206\u7EC4") return "group";
  if (tabKey === "qdzl_jy" || label === "\u7ECF\u8425\u6570\u636E") return "operating";
  if (tabKey === "qdzl_yj" || label === "\u4E1A\u7EE9\u5BF9\u6BD4") return "comparison";
  if (tabKey === "qdzl_pl" || label.includes("\u54C1\u7C7B\u5206\u6790")) return "category";
  return "generic";
}
function compactLabel3(value) {
  return value.replace(/\s+/g, "");
}
function channelOverviewPageScope(snapshot) {
  const query = snapshot.context.commonQueryParams;
  return {
    companyName: snapshot.context.companyName,
    time: biChannelTimeScope(query),
    platform: biReportText(query.platform)
  };
}
function channelOverviewFileQuery(file) {
  const output = {};
  for (const key of [
    "platform",
    "prevYear",
    "year",
    "lstChannel",
    "queryType",
    "cateId",
    "lmIds",
    "filterCondition",
    "orderCondition"
  ]) {
    const value = file.queryParams[key];
    if (value !== void 0) output[key] = value;
  }
  return output;
}
function channelOverviewCacheFileQuery(snapshot, table, file) {
  if (channelOverviewTabKind(table) !== "comparison") return {};
  const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
  const defaults = {
    prevYear: String(currentYear - 1),
    year: String(currentYear),
    lstChannel: null,
    queryType: "1"
  };
  if (file.contextReady === false || snapshot.activeTabKey !== table.target?.tabKey) return defaults;
  const channels = Array.isArray(file.queryParams.lstChannel) ? file.queryParams.lstChannel.map(biReportText).filter(Boolean).sort() : [];
  return {
    prevYear: normalizeYear(file.queryParams.prevYear) || defaults.prevYear,
    year: normalizeYear(file.queryParams.year) || defaults.year,
    lstChannel: channels.length ? channels : null,
    queryType: biReportText(file.queryParams.queryType) || "1"
  };
}
function normalizeYear(value) {
  return biReportText(value).replace(/\D/g, "");
}
function channelOverviewPlatform(snapshot) {
  return biReportText(snapshot.context.commonQueryParams.platform);
}
function channelOverviewFilterTags(snapshot) {
  const query = snapshot.context.commonQueryParams;
  const names = biChannelNames(snapshot);
  const platform = channelOverviewPlatform(snapshot);
  const platformLabel3 = platform ? biChannelLabel(platform, names) : "";
  const dateLabel7 = biChannelDateLabel(query);
  return [
    ...snapshot.context.companyName ? [`\u516C\u53F8\uFF1A${snapshot.context.companyName}`] : [],
    ...platformLabel3 ? [`\u5E73\u53F0\uFF1A${platformLabel3}`] : [],
    ...dateLabel7 ? [`\u65F6\u95F4\uFF1A${dateLabel7.replace("_", " \u81F3 ")}`] : []
  ];
}
function channelOverviewDirectory(snapshot) {
  return ["BI", snapshot.context.companyName, "\u6211\u7684\u9879\u76EE", "\u6E20\u9053", REPORT_NAME14];
}
function channelOverviewFileName(snapshot, table, file) {
  const names = biChannelNames(snapshot);
  const comparison = channelOverviewTabKind(table) === "comparison";
  const channels = comparison && Array.isArray(file.queryParams.lstChannel) ? file.queryParams.lstChannel.map((channel2) => biChannelLabel(channel2, names)).join("_") : "";
  const platform = comparison ? "" : biChannelLabel(channelOverviewPlatform(snapshot), names);
  const categoryId = biReportText(file.queryParams.cateId);
  const prevYear = normalizeYear(file.queryParams.prevYear);
  const year = normalizeYear(file.queryParams.year);
  const period = prevYear || year ? prevYear && year && prevYear !== year ? `${prevYear}_${year}` : prevYear || year : biChannelDateLabel(snapshot.context.commonQueryParams);
  const parts = [REPORT_NAME14, table.title, platform, channels, categoryId, period].map(cleanBiChannelFilePart).filter((part, index, all) => part && all.indexOf(part) === index);
  return `${parts.join("_") || REPORT_NAME14}.csv`;
}

// packages/xs/bi/reports/product-overview/index.ts
var biProductOverviewEngine = createBiStandardReportModule({
  id: "product-overview",
  title: "\u5546\u54C1\u603B\u89C8",
  navigationTab: "\u5546\u54C1",
  match: ({ url }) => isBiProductOverviewUrl(url),
  bridgeKey: "_productOverview",
  table: {
    key: "GoodsDataOverViewVo",
    name: "\u7BA1\u7406\u7684\u5546\u54C1"
  },
  identityQueryParams: productOverviewShopIdentity,
  directory: ["\u5546\u54C1", "\u5546\u54C1\u603B\u89C8"]
});
var biProductOverviewPage = biProductOverviewEngine.pages[0];
var BI_PRODUCT_OVERVIEW_EXPORT_CAPABILITY = biProductOverviewEngine.definition.capability;
function productOverviewShopIdentity({ shopList }) {
  if (shopList === void 0) return null;
  if (!Array.isArray(shopList)) return { shopList };
  const shops = /* @__PURE__ */ new Set();
  for (const entry of shopList) {
    const shop = asBiReportRecord(entry);
    const platform = shop?.platform;
    const shopId = shop?.shopId;
    if (typeof platform !== "string" && typeof platform !== "number" || typeof shopId !== "string" && typeof shopId !== "number") return { shopList };
    shops.add(JSON.stringify([String(platform), String(shopId)]));
  }
  return { shopList: [...shops].sort() };
}

// packages/xs/bi/reports/product-panorama/index.ts
var biProductPanoramaEngine = createBiStandardReportModule({
  id: "product-panorama",
  title: "\u5546\u54C1\u5168\u666F\u5206\u6790",
  navigationTab: "\u5546\u54C1",
  match: ({ url }) => isBiProductPanoramaUrl(url),
  bridgeKey: "_productPanorama",
  entity: {
    param: "goodsId",
    label: "\u5546\u54C1ID",
    appendToDirectory: true
  },
  exportByTableKey: {
    GoodsOverallOverviewVo: createBiReportMergedTableTransformer({
      GoodsOverallOverviewTotalVo: "\u6C47\u603B",
      GoodsOverallOverviewVo: "\u660E\u7EC6"
    })
  },
  directory: ["\u5546\u54C1", "\u5546\u54C1\u5168\u666F\u5206\u6790"]
});
var biProductPanoramaPage = biProductPanoramaEngine.pages[0];
var BI_PRODUCT_PANORAMA_EXPORT_CAPABILITY = biProductPanoramaEngine.definition.capability;

// packages/xs/bi/reports/product-operation/sectioned-table.ts
function mergeProductOperationTableSections(fileName, sections) {
  if (!sections.length) return null;
  const width = Math.max(...sections.map((section) => section.built.table.columns.length));
  const columns = Array.from({ length: width }, (_, index) => ({
    key: `c${index}`,
    header: "",
    format: "text"
  }));
  const rows = [];
  sections.forEach((section, index) => {
    if (index) rows.push(sectionRow2(columns, []));
    rows.push(sectionRow2(columns, [`\u3010${section.title}\u3011`]));
    rows.push(sectionRow2(
      columns,
      section.built.table.columns.map((column) => column.header)
    ));
    section.built.table.rows.forEach((row) => rows.push(sectionRow2(
      columns,
      section.built.table.columns.map((column) => displayCell2(row[column.key], column))
    )));
  });
  return {
    table: { fileName, columns, rows },
    rowCount: sections.reduce((total, section) => total + section.built.rowCount, 0)
  };
}
function sectionRow2(columns, values) {
  return Object.fromEntries(columns.map((column, index) => [
    column.key,
    index < values.length ? values[index] : ""
  ]));
}
function displayCell2(value, column) {
  if (typeof value !== "number" || !Number.isFinite(value)) return value;
  const decimals = column.decimals ?? 2;
  if (column.format === "percent") return `${(value * 100).toFixed(decimals)}%`;
  if (column.format === "integer") return value.toFixed(0);
  if (column.format === "number") return value.toFixed(decimals);
  return value;
}

// packages/xs/bi/reports/product-operation/flow-sources.ts
var PRODUCT_OPERATION_FLOW_SOURCES_TABLE_KEY = "/goodsOperationNew/getFlowSourcesDataList";
var FLOW_CHANNEL_NAME_OVERRIDES = {
  \u76F4\u901A\u8F66: "\u5173\u952E\u8BCD\u63A8\u5E7F(\u539F\u76F4\u901A\u8F66)",
  \u5F15\u529B\u9B54\u65B9: "\u7CBE\u51C6\u4EBA\u7FA4\u63A8\u5E7F(\u539F\u5F15\u529B\u9B54\u65B9)",
  \u4E07\u76F8\u53F0: "\u667A\u80FD\u573A\u666F(\u539F\u4E07\u76F8\u53F0)"
};
function configureProductOperationFlowSources(engine) {
  const adapter = engine.definition.pages[0].adapter;
  const standardQuery = adapter.queryTable;
  adapter.queryTable = async (runtime, file) => {
    const response = await standardQuery(runtime, file);
    if (file.tableKey !== PRODUCT_OPERATION_FLOW_SOURCES_TABLE_KEY) return response;
    const metadata = await runtime.evaluate(PRODUCT_OPERATION_FLOW_METADATA_PROBE, {
      timeoutMs: 5e3
    }).catch(() => null);
    return { reportData: response, flowMetadata: metadata };
  };
}
var productOperationFlowSourcesTransformer = ({ response, fileName }) => {
  const envelope = asBiReportRecord(response);
  const root = asBiReportRecord(envelope?.reportData);
  const detail = asBiReportRecord(root?.hotGoodsDetailData);
  const metadata = normalizeFlowMetadata(envelope?.flowMetadata);
  if (!detail || !metadata || !Array.isArray(detail.coreDataList) || !Array.isArray(detail.flowDataList)) {
    return null;
  }
  const core = buildFlowTable(detail.coreDataList, metadata.metricList, fileName);
  if (!core) return null;
  const sections = [{ title: "\u6574\u4F53\u6570\u636E", built: core }];
  const allowedChannels = new Set(metadata.channels);
  const seenChannels = /* @__PURE__ */ new Set();
  for (const rawItem of detail.flowDataList) {
    const item = asBiReportRecord(rawItem);
    if (!item) return null;
    const channel2 = correctFlowChannelName(biReportText(item.flowSource));
    if (!channel2 || !allowedChannels.has(channel2)) continue;
    if (seenChannels.has(channel2) || !Array.isArray(item.flowList)) return null;
    const built = buildFlowTable(item.flowList, metadata.metricList, fileName);
    if (!built) return null;
    seenChannels.add(channel2);
    sections.push({ title: channel2, built });
  }
  return mergeProductOperationTableSections(fileName, sections);
};
function buildFlowTable(rows, metricList, fileName) {
  return buildBiReportGenericTable({
    columnInfo: [
      { columnKey: "date", columnName: "\u65E5\u671F", styleRule: { renderType: "time" } },
      ...metricList.map((metric) => ({
        columnKey: metric.prop,
        columnName: metric.label,
        styleRule: flowMetricStyle(metric.prop)
      }))
    ],
    columnData: rows
  }, fileName);
}
function flowMetricStyle(prop) {
  if (prop === "conversionRatio") return { renderType: "percent" };
  if (prop === "visitor" || prop === "payBuys") {
    return { renderAttr: { formatType: "number", isInteger: true } };
  }
  if (prop === "gmv" || prop === "unitPrice" || prop === "uv") {
    return { renderAttr: { formatType: "number" } };
  }
  return {};
}
function normalizeFlowMetadata(value) {
  const source = asBiReportRecord(value);
  if (!Array.isArray(source?.channels) || !Array.isArray(source.metricList)) return null;
  const channels = normalizeChannels(source.channels);
  const metricList = normalizeMetricList(source.metricList);
  return channels && metricList?.length ? { channels, metricList } : null;
}
function normalizeChannels(values) {
  const channels = [];
  const seen = /* @__PURE__ */ new Set();
  for (const value of values) {
    const channel2 = typeof value === "string" || typeof value === "number" ? correctFlowChannelName(biReportText(value)) : "";
    if (!channel2) return null;
    if (!seen.has(channel2)) {
      seen.add(channel2);
      channels.push(channel2);
    }
  }
  return channels;
}
function normalizeMetricList(values) {
  const metrics = [];
  const seen = /* @__PURE__ */ new Set();
  for (const value of values) {
    const metric = asBiReportRecord(value);
    const label = biReportText(metric?.label);
    const prop = biReportText(metric?.prop);
    if (!label || !prop || prop === "date" || seen.has(prop)) return null;
    seen.add(prop);
    metrics.push({ label, prop });
  }
  return metrics;
}
function correctFlowChannelName(value) {
  return FLOW_CHANNEL_NAME_OVERRIDES[value] ?? value;
}
var PRODUCT_OPERATION_FLOW_METADATA_PROBE = `(function(){
  try {
    var bridge = window._productOperation;
    var commonData = bridge && bridge.commonData && typeof bridge.commonData === 'object'
      ? bridge.commonData
      : null;
    return {
      __productOperationFlowSourcesMetadata: true,
      channels: Array.isArray(commonData && commonData.channels)
        ? commonData.channels.slice(0, 200)
        : null,
      metricList: Array.isArray(commonData && commonData.metricList)
        ? commonData.metricList.slice(0, 100).map(function(item) {
            return item && typeof item === 'object'
              ? { label: item.label, prop: item.prop }
              : null;
          })
        : null
    };
  } catch (error) {
    return {
      __productOperationFlowSourcesMetadata: true,
      channels: null,
      metricList: null
    };
  }
})()`;

// packages/xs/bi/reports/product-operation/keyword-analysis.ts
var PRODUCT_OPERATION_KEYWORD_TABLE_KEY = "/goodsOperation/getPlanInfoByKeywords";
var PRODUCT_OPERATION_SEARCH_TAB_KEY = "spyy_ss";
function configureProductOperationKeywordAnalysis(engine) {
  const page5 = engine.definition.pages[0];
  const standardCatalog6 = page5.catalog;
  page5.catalog = (snapshot) => standardCatalog6(snapshot).map((table) => table.target?.tabKey === PRODUCT_OPERATION_SEARCH_TAB_KEY ? { ...table, tableKey: PRODUCT_OPERATION_KEYWORD_TABLE_KEY } : table);
  const standardQuery = page5.adapter.queryTable;
  page5.adapter.queryTable = async (runtime, file) => {
    const response = await standardQuery(runtime, file);
    if (file.tableKey !== PRODUCT_OPERATION_KEYWORD_TABLE_KEY) return response;
    const metadata = asBiReportRecord(await runtime.evaluate(
      PRODUCT_OPERATION_KEYWORD_FIELDS_PROBE,
      {
        timeoutMs: 5e3
      }
    ).catch(() => null));
    return { reportData: response, ...metadata };
  };
}
var productOperationKeywordTransformer = ({ response, fileName }) => {
  const envelope = asBiReportRecord(response);
  const payload = asBiReportRecord(envelope?.reportData);
  const fields = mappedFields(envelope?.checkBoxList, "name", "value");
  const planFields = mappedFields(envelope?.planCol, "label", "prop");
  const sourceRows = payload?.list === null ? [] : Array.isArray(payload?.list) ? payload.list : null;
  if (!fields.length || !planFields.length || !sourceRows) return null;
  const columnInfo = [
    { columnKey: "keyword", columnName: "\u5173\u952E\u8BCD", styleRule: { renderType: "text" } },
    ...keywordColumns("cartKeyword", "\u5173\u952E\u8BCD\u63A8\u5E7F", fields),
    ...planFields.map((field) => ({
      columnKey: field.value,
      columnName: `\u63A8\u5E7F\u8BA1\u5212-${field.name}`
    })),
    ...keywordColumns("searchKeyword", "\u641C\u7D22\u5173\u952E\u8BCD", fields),
    {
      columnKey: "pullUp",
      columnName: "\u62C9\u5347\u6548\u7387",
      styleRule: { renderAttr: { formatType: "number" } }
    }
  ];
  const columnData = sourceRows.map((value) => flattenKeywordRow(value, fields, planFields));
  return buildBiReportGenericTable({ columnInfo, columnData }, fileName);
};
function keywordColumns(prefix, groupName, fields) {
  return fields.map((field) => ({
    columnKey: `${prefix}_${field.value}`,
    columnName: `${groupName}-${field.name}`,
    styleRule: keywordMetricStyle(field.value)
  }));
}
function flattenKeywordRow(value, fields, planFields) {
  const row = asBiReportRecord(value);
  const cartKeyword = asBiReportRecord(row?.cartKeyword);
  const searchKeyword = asBiReportRecord(row?.searchKeyword);
  return {
    keyword: biReportText(row?.keyword || cartKeyword?.keyword || searchKeyword?.keyword) || "--",
    ...Object.fromEntries(fields.map((field) => [
      `cartKeyword_${field.value}`,
      cartKeyword?.[field.value] ?? "--"
    ])),
    ...Object.fromEntries(planFields.map((field) => [
      field.value,
      row?.[field.value] ?? "--"
    ])),
    ...Object.fromEntries(fields.map((field) => [
      `searchKeyword_${field.value}`,
      searchKeyword?.[field.value] ?? "--"
    ])),
    pullUp: row?.pullUp ?? "--"
  };
}
function mappedFields(value, nameKey, valueKey) {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const field = asBiReportRecord(item);
    const name = biReportText(field?.[nameKey]);
    const fieldValue = biReportText(field?.[valueKey]);
    return name && fieldValue ? [{ name, value: fieldValue }] : [];
  });
}
function keywordMetricStyle(value) {
  if (value.endsWith("Ratio")) return { renderType: "percent" };
  if (["visitor", "payCount", "payNum", "collectCount", "addCartCount"].includes(value)) {
    return { renderAttr: { formatType: "number", isInteger: true } };
  }
  if (value === "uv" || value === "gmv") {
    return { renderAttr: { formatType: "number" } };
  }
  return {};
}
var PRODUCT_OPERATION_KEYWORD_FIELDS_PROBE = `(function(){
  try {
    var bridge = window._productOperation;
    var files = bridge && Array.isArray(bridge.files) ? bridge.files : [];
    var file = files.find(function(file) {
      return file && file.tableKey === ${JSON.stringify(PRODUCT_OPERATION_KEYWORD_TABLE_KEY)};
    });
    var commonData = file && file.commonData;
    return commonData && {
      checkBoxList: Array.isArray(commonData.checkBoxList)
        ? commonData.checkBoxList.map(function(item) {
            return { name: item.name, value: item.value };
          })
        : null,
      planCol: Array.isArray(commonData.planCol)
        ? commonData.planCol.map(function(item) {
            return { label: item.label, prop: item.prop };
          })
        : null
    };
  } catch (error) {
    return null;
  }
})()`;

// packages/xs/bi/reports/product-operation/promote-view-transformer.ts
var productOperationPromoteViewTransformer = ({ response, fileName }) => {
  const items = orderedPromoteItems(response);
  if (!items?.length) return null;
  const sections = items.map((item) => {
    const promoteName = text26(item.promoteName);
    const built = buildBiReportGenericTable(item.extensibleTableWrapper, fileName);
    return promoteName && built ? { title: promoteName, built } : null;
  });
  const validSections = sections.filter(
    (section) => section !== null
  );
  if (validSections.length !== sections.length) return null;
  return mergeProductOperationTableSections(fileName, validSections);
};
function orderedPromoteItems(value) {
  const values = Array.isArray(value) ? value : orderedNumericValues(value);
  const items = values.map(asRecord13);
  return items.every((item) => item !== null) ? items : null;
}
function orderedNumericValues(value) {
  const source = asRecord13(value);
  if (!source) return [];
  return Object.keys(source).filter((key) => /^\d+$/.test(key)).sort((left, right) => Number(left) - Number(right)).map((key) => source[key]);
}
function text26(value) {
  return value == null ? "" : String(value).trim();
}
function asRecord13(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/product-operation/title-optimization.ts
var import_plugins11 = require("@dabi/plugins");
var TITLE_OPTIMIZATION_TAB_KEY = "spyy_bt";
var UNSUPPORTED_TITLE_PERIOD_MESSAGE = "\u6807\u9898\u4F18\u5316\u4EC5\u652F\u6301\u6700\u8FD17\u5929\u6216\u6700\u8FD130\u5929\uFF0C\u8BF7\u5148\u5207\u6362\u65F6\u95F4\u540E\u91CD\u8BD5\u3002";
var PRODUCT_OPERATION_TITLE_ANALYSIS_TABLE_KEY = "/goodsOperation/getContrastTitleList";
var PRODUCT_OPERATION_ROOT_ANALYSIS_TABLE_KEY = "/goodsOperation/getTitleAndIndustryBaseWords";
var TITLE_OPTIMIZATION_TABLES = [
  {
    id: "title-analysis",
    tableKey: PRODUCT_OPERATION_TITLE_ANALYSIS_TABLE_KEY,
    title: "\u6807\u9898\u4F18\u5316-\u6807\u9898\u5206\u6790"
  },
  {
    id: "root-analysis",
    tableKey: PRODUCT_OPERATION_ROOT_ANALYSIS_TABLE_KEY,
    title: "\u6807\u9898\u4F18\u5316-\u8BCD\u6839\u5206\u6790"
  }
];
var productOperationTitleAnalysisTransformer = ({ response, fileName }) => {
  const source = asBiReportRecord(response);
  if (!source) return null;
  const columnData = Object.keys(source).filter((key) => /^\d+$/.test(key)).sort((left, right) => Number(left) - Number(right)).map((key) => asBiReportRecord(source[key])).filter((row) => Boolean(row)).map((row) => ({
    titleIndex: row.titleIndex ?? "--",
    title: biReportText(row.newTitle) || "--",
    clicks: row.clicks ?? "--",
    clickRate: row.clickRate ?? "--",
    payCount: row.payCount ?? "--",
    payCountRate: row.payCountRate ?? "--",
    entrances: row.entrances ?? "--"
  }));
  return buildBiReportGenericTable({
    columnInfo: [
      integerColumn("titleIndex", "\u5E8F\u53F7"),
      { columnKey: "title", columnName: "\u6807\u9898", styleRule: { renderType: "text" } },
      integerColumn("clicks", "\u8986\u76D6\u884C\u4E1A\u70B9\u51FB\u4EBA\u7FA4"),
      percentColumn("clickRate", "\u8986\u76D6\u884C\u4E1A\u70B9\u51FB\u4EBA\u7FA4\u5360\u6BD4"),
      integerColumn("payCount", "\u8986\u76D6\u884C\u4E1A\u652F\u4ED8\u4EBA\u7FA4"),
      percentColumn("payCountRate", "\u8986\u76D6\u884C\u4E1A\u652F\u4ED8\u4EBA\u7FA4\u5360\u6BD4"),
      integerColumn("entrances", "\u8986\u76D6\u884C\u4E1A\u5173\u952E\u8BCD")
    ],
    columnData
  }, fileName);
};
var productOperationRootAnalysisTransformer = ({ response, fileName }) => {
  const source = asBiReportRecord(response);
  if (!source) return null;
  const productList = rootList(source.list);
  const industryList = source?.industryList;
  if (!productList || industryList !== null && !Array.isArray(industryList)) return null;
  const product = buildProductRootTable(
    orderProductRoots(productList, source.baseWords),
    fileName
  );
  const industry = buildIndustryRootTable(industryList ?? [], fileName);
  if (!product || !industry) return null;
  return mergeProductOperationTableSections(fileName, [
    { title: "\u672C\u54C1", built: product },
    { title: "\u884C\u4E1A", built: industry }
  ]);
};
function buildProductRootTable(rows, fileName) {
  return buildBiReportGenericTable({
    columnInfo: [
      { columnKey: "baseWords", columnName: "\u8BCD\u6839", styleRule: { renderType: "text" } },
      integerColumn("visitor", "\u8BBF\u5BA2\u6570"),
      integerColumn("payCount", "\u652F\u4ED8\u4EBA\u6570"),
      percentColumn("conversionRate", "\u652F\u4ED8\u8F6C\u5316\u7387"),
      numberColumn("uv", "\u8BBF\u5BA2\u4EF7\u503C"),
      integerColumn("entrances", "\u8986\u76D6\u5173\u952E\u8BCD")
    ],
    columnData: rows
  }, fileName);
}
function buildIndustryRootTable(rows, fileName) {
  const columnData = rows.flatMap((item, index) => {
    const row = asBiReportRecord(item);
    return row ? [{
      baseWords: biReportText(row.baseWords) || "--",
      rank: index + 1,
      visitor: row.visitor ?? "--",
      payCount: row.payCount ?? "--",
      conversionRate: row.conversionRate ?? "--",
      entrances: row.entrances ?? "--"
    }] : [];
  });
  return buildBiReportGenericTable({
    columnInfo: [
      { columnKey: "baseWords", columnName: "\u8BCD\u6839", styleRule: { renderType: "text" } },
      integerColumn("rank", "\u8BCD\u6839\u6392\u540D"),
      integerColumn("visitor", "\u8BBF\u5BA2\u6570"),
      integerColumn("payCount", "\u652F\u4ED8\u4EBA\u6570"),
      percentColumn("conversionRate", "\u652F\u4ED8\u8F6C\u5316\u7387"),
      integerColumn("entrances", "\u8986\u76D6\u5173\u952E\u8BCD")
    ],
    columnData
  }, fileName);
}
function rootList(value) {
  return value === null ? [] : Array.isArray(value) ? value : null;
}
function orderProductRoots(rows, value) {
  const order = /* @__PURE__ */ new Map();
  biReportText(value).split(/[,，]/).forEach((word, index) => {
    const name = word.trim();
    if (name && !order.has(name)) order.set(name, index);
  });
  return [...rows].sort((left, right) => {
    const leftName = biReportText(asBiReportRecord(left)?.baseWords);
    const rightName = biReportText(asBiReportRecord(right)?.baseWords);
    return (order.get(leftName) ?? order.size) - (order.get(rightName) ?? order.size);
  });
}
function integerColumn(columnKey, columnName) {
  return {
    columnKey,
    columnName,
    styleRule: { renderAttr: { formatType: "number", isInteger: true } }
  };
}
function percentColumn(columnKey, columnName) {
  return { columnKey, columnName, styleRule: { renderType: "percent" } };
}
function numberColumn(columnKey, columnName) {
  return { columnKey, columnName, styleRule: { renderAttr: { formatType: "number" } } };
}
function configureProductOperationTitleOptimization(engine) {
  const page5 = engine.definition.pages[0];
  const standardCatalog6 = page5.catalog;
  page5.catalog = (snapshot) => standardCatalog6(snapshot).flatMap((table) => table.target?.tabKey === TITLE_OPTIMIZATION_TAB_KEY ? TITLE_OPTIMIZATION_TABLES.map((item) => ({
    ...table,
    id: `${table.id}:${item.id}`,
    tableKey: item.tableKey,
    title: item.title
  })) : [table]);
  const pageModule = engine.pages[0];
  const capability = engine.definition.capability;
  const standardExport = pageModule.actions?.[capability];
  if (!standardExport) return;
  pageModule.actions = {
    ...pageModule.actions,
    [capability]: async (context) => {
      const tableKey = biReportText(asBiReportRecord(context.payload)?.tableKey);
      if (isTitleOptimizationTable(tableKey) && !await hasSupportedTitlePeriod()) {
        return {
          status: "error",
          runId: `bi-product-operation-title-period:${Date.now()}`,
          errorCode: "UNSUPPORTED_TITLE_PERIOD",
          message: UNSUPPORTED_TITLE_PERIOD_MESSAGE
        };
      }
      return standardExport(context);
    }
  };
}
function isTitleOptimizationTable(tableKey) {
  return tableKey === PRODUCT_OPERATION_TITLE_ANALYSIS_TABLE_KEY || tableKey === PRODUCT_OPERATION_ROOT_ANALYSIS_TABLE_KEY;
}
async function hasSupportedTitlePeriod() {
  const period = asBiReportRecord(await (0, import_plugins11.evalPage)(TITLE_PERIOD_PROBE, {
    timeoutMs: 5e3
  }).catch(() => null));
  const timeType = biReportText(period?.timeType).toLowerCase();
  if (timeType) return timeType === "day7" || timeType === "day30";
  const daysType = biReportText(period?.daysType).toLowerCase();
  return daysType === "7" || daysType === "30" || daysType === "day7" || daysType === "day30";
}
var TITLE_PERIOD_PROBE = `(() => {
  const bridge = window._productOperation;
  const params = bridge && typeof bridge === 'object'
    ? bridge.commonQueryParams
    : null;
  if (!params || typeof params !== 'object') return null;
  return { daysType: params.daysType, timeType: params.timeType };
})()`;

// packages/xs/bi/reports/product-operation/index.ts
var biProductOperationEngine = createBiStandardReportModule({
  id: "product-operation",
  title: "\u5546\u54C1\u8FD0\u8425\u5206\u6790",
  navigationTab: "\u5546\u54C1",
  match: ({ url }) => isBiProductOperationUrl(url),
  bridgeKey: "_productOperation",
  entity: {
    param: "goodsId",
    label: "\u5546\u54C1ID",
    appendToDirectory: true
  },
  exportByTableKey: {
    GoodsOperOverViewVo: createBiReportMergedTableTransformer({
      GoodsOperOverViewTotalVo: "\u6C47\u603B",
      GoodsOperOverViewVo: "\u660E\u7EC6"
    }),
    GoodsOperHourVo: createBiReportGenericTableTransformer({
      selectPayload: (response) => asBiReportRecord(response)?.["0"],
      selectRows: (payload) => Array.isArray(payload.columnData) ? [...payload.columnData].reverse() : null
    }),
    "/goodsOperation/promoteView": productOperationPromoteViewTransformer,
    [PRODUCT_OPERATION_FLOW_SOURCES_TABLE_KEY]: productOperationFlowSourcesTransformer,
    [PRODUCT_OPERATION_KEYWORD_TABLE_KEY]: productOperationKeywordTransformer,
    [PRODUCT_OPERATION_TITLE_ANALYSIS_TABLE_KEY]: productOperationTitleAnalysisTransformer,
    [PRODUCT_OPERATION_ROOT_ANALYSIS_TABLE_KEY]: productOperationRootAnalysisTransformer
  },
  directory: ["\u5546\u54C1", "\u5546\u54C1\u8FD0\u8425\u5206\u6790"]
});
configureProductOperationFlowSources(biProductOperationEngine);
configureProductOperationKeywordAnalysis(biProductOperationEngine);
configureProductOperationTitleOptimization(biProductOperationEngine);
var biProductOperationPage = biProductOperationEngine.pages[0];
var BI_PRODUCT_OPERATION_EXPORT_CAPABILITY = biProductOperationEngine.definition.capability;

// packages/xs/bi/reports/product-stock/index.ts
var PRODUCT_STOCK_TABLE_KEY = "AllGoodsStockVo";
var PRODUCT_STOCK_TABLE_NAME = "\u5546\u54C1\u603B\u5E93\u5B58\u6570\u636E";
var biProductStockEngine = createBiStandardReportModule({
  id: "product-stock",
  title: "\u5546\u54C1\u5E93\u5B58\u6570\u636E",
  navigationTab: "\u5546\u54C1",
  match: ({ url }) => isBiProductStockUrl(url),
  bridgeKey: "_productStock",
  table: {
    key: PRODUCT_STOCK_TABLE_KEY,
    name: PRODUCT_STOCK_TABLE_NAME
  },
  identityQueryParams: ["pageNum", "pageSize"],
  directory: ["\u5546\u54C1", "\u5546\u54C1\u5E93\u5B58\u5206\u6790"]
});
var standardFileName2 = biProductStockEngine.definition.output.fileName;
biProductStockEngine.definition.output.fileName = (snapshot, table, file) => appendProductStockPagination(
  standardFileName2(snapshot, table, file),
  productStockPagination([file])
);
function productStockPagination(files) {
  const target = files.find((file) => file.tableKey === PRODUCT_STOCK_TABLE_KEY && file.tableName === PRODUCT_STOCK_TABLE_NAME);
  const pageNum = target?.queryParams.pageNum;
  const pageSize = target?.queryParams.pageSize;
  return {
    pageNum: typeof pageNum === "string" || typeof pageNum === "number" ? String(pageNum) : "",
    pageSize: typeof pageSize === "string" || typeof pageSize === "number" ? String(pageSize) : ""
  };
}
function appendProductStockPagination(fileName, pagination) {
  const suffix = [
    pagination.pageNum,
    pagination.pageSize
  ].filter(Boolean).join("_");
  return suffix ? fileName.replace(/\.csv$/i, `_${suffix}.csv`) : fileName;
}
var biProductStockPage = biProductStockEngine.pages[0];
var BI_PRODUCT_STOCK_EXPORT_CAPABILITY = biProductStockEngine.definition.capability;

// packages/xs/bi/reports/new-monitoring/normalize.ts
var MODULE12 = "new-monitoring";
var VERSION12 = 1;
var CURRENT_SHOP_TABLE_KEY = "new-monitoring-current-shop";
var CURRENT_GROUP_TABLE_KEY = "new-monitoring-current-group";
var CURRENT_SHOP_TABLE_NAME = "\u5F53\u524D\u5E97\u94FA\u4E0A\u65B0\u660E\u7EC6";
var CURRENT_GROUP_TABLE_NAME = "\u5F53\u524D\u5206\u7EC4\u5168\u90E8\u5E97\u94FA\u4E0A\u65B0\u660E\u7EC6";
var MAX_QUERY_ROWS11 = 5e4;
var STATES15 = /* @__PURE__ */ new Set([
  "loading",
  "ready",
  "empty",
  "error",
  "authentication-required",
  "unsupported"
]);
var ERROR_CATEGORIES15 = /* @__PURE__ */ new Set([
  "network",
  "parse",
  "server",
  "contract",
  "unknown"
]);
function narrowBiNewMonitoringProbeResult(value) {
  const source = record16(value);
  if (source?.detected !== true) return missingProbe12();
  if (source.ok !== true) {
    return failedProbe12(text27(source.errorCode, 80) || "BRIDGE_READ_FAILED");
  }
  const context = record16(source.context);
  if (text27(context?.module, 80) !== MODULE12 || context?.version !== VERSION12) {
    return failedProbe12("UNSUPPORTED_CONTRACT", "unsupported");
  }
  const producerState = state11(context?.state);
  if (!producerState) return failedProbe12("INVALID_CONTEXT_STATE", "unsupported");
  const period = record16(context?.period);
  const selection = record16(context?.selection);
  const group = record16(selection?.group);
  const shop = record16(selection?.shop);
  const category = record16(selection?.category);
  const permissions = record16(context?.permissions);
  const resources = record16(context?.resources);
  const normalized = {
    state: producerState,
    companyName: text27(context?.companyName, 300),
    platform: text27(context?.platform, 20),
    period: {
      startDate: date7(period?.startDate),
      endDate: date7(period?.endDate),
      daysType: integer15(period?.daysType, 0, 3660)
    },
    selection: {
      group: {
        id: text27(group?.id, 300),
        name: text27(group?.name, 300),
        shopCount: integer15(group?.shopCount, 0, MAX_QUERY_ROWS11),
        shopFingerprint: text27(group?.shopFingerprint, 300)
      },
      shop: shop ? {
        id: text27(shop.id, 300),
        name: text27(shop.name, 300),
        groups: text27(shop.groups, 1e3)
      } : null,
      category: {
        id: text27(category?.id, 300),
        name: text27(category?.name, 300)
      }
    },
    permissions: { export: permissions?.export === true },
    resources: {
      currentShop: normalizeResource12(
        resources?.currentShop,
        CURRENT_SHOP_TABLE_KEY,
        CURRENT_SHOP_TABLE_NAME
      ),
      currentGroup: normalizeResource12(
        resources?.currentGroup,
        CURRENT_GROUP_TABLE_KEY,
        CURRENT_GROUP_TABLE_NAME
      )
    },
    ...normalizeError12(context?.error) ? { error: normalizeError12(context?.error) } : {},
    updatedAt: integer15(context?.updatedAt, 0, Number.MAX_SAFE_INTEGER)
  };
  if (!validContext12(normalized, source.queryAvailable === true)) {
    return failedProbe12("INVALID_CONTEXT", "unsupported");
  }
  return {
    detected: true,
    queryAvailable: source.queryAvailable === true,
    context: normalized
  };
}
function narrowBiNewMonitoringQueryResult(value) {
  const source = record16(value);
  if (source?.ok !== true) {
    return queryFailure12(text27(source?.errorCode, 80) || "BRIDGE_QUERY_FAILED");
  }
  const result = record16(source.result);
  if (text27(result?.module, 80) !== MODULE12 || result?.version !== VERSION12) {
    return queryFailure12("UNSUPPORTED_QUERY_CONTRACT", "unsupported");
  }
  const resultState = state11(result?.state);
  if (!resultState || resultState === "loading") {
    return queryFailure12("INVALID_QUERY_STATE");
  }
  const error = normalizeError12(result?.error);
  if (resultState !== "ready" && resultState !== "empty") {
    return {
      state: resultState,
      rows: [],
      ...error ? { error } : {}
    };
  }
  const data = record16(result?.data);
  const rows = Array.isArray(data?.rows) ? data.rows : null;
  if (!rows || rows.length > MAX_QUERY_ROWS11) return queryFailure12("INVALID_QUERY_ROWS");
  return { state: resultState, rows };
}
function normalizeResource12(value, expectedTableKey, expectedTableName) {
  const source = record16(value);
  const resourceState = state11(source?.state) ?? "unsupported";
  const error = normalizeError12(source?.error);
  if (resourceState !== "ready") {
    return {
      state: resourceState,
      tableKey: expectedTableKey,
      tableName: expectedTableName,
      queryKey: "",
      ...error ? { error } : {}
    };
  }
  const tableKey = text27(source?.tableKey, 200);
  const tableName = text27(source?.tableName, 300);
  const resourceQueryKey = text27(source?.queryKey, 500);
  if (tableKey !== expectedTableKey || tableName !== expectedTableName || !resourceQueryKey) {
    return {
      state: "unsupported",
      tableKey: expectedTableKey,
      tableName: expectedTableName,
      queryKey: "",
      error: {
        category: "contract",
        code: "INVALID_RESOURCE_CONTRACT",
        retryable: false
      }
    };
  }
  return {
    state: "ready",
    tableKey,
    tableName,
    queryKey: resourceQueryKey
  };
}
function validContext12(context, queryAvailable) {
  if (context.state !== "ready") return true;
  if (!queryAvailable || !context.permissions.export) return false;
  if (!context.companyName || context.platform !== "TX" || !context.period.startDate || !context.period.endDate || context.period.daysType < 1) return false;
  return Object.values(context.resources).some((resource) => resource.state === "ready");
}
function missingProbe12() {
  return {
    detected: false,
    queryAvailable: false,
    context: emptyContext12("loading")
  };
}
function failedProbe12(code, failedState = "error") {
  return {
    detected: true,
    queryAvailable: false,
    context: {
      ...emptyContext12(failedState),
      error: {
        category: "contract",
        code,
        retryable: failedState !== "unsupported"
      }
    }
  };
}
function emptyContext12(contextState) {
  const emptyResource6 = (tableKey, tableName) => ({
    state: contextState,
    tableKey,
    tableName,
    queryKey: ""
  });
  return {
    state: contextState,
    companyName: "",
    platform: "",
    period: { startDate: "", endDate: "", daysType: 0 },
    selection: {
      group: { id: "", name: "", shopCount: 0, shopFingerprint: "" },
      shop: null,
      category: { id: "", name: "" }
    },
    permissions: { export: false },
    resources: {
      currentShop: emptyResource6(CURRENT_SHOP_TABLE_KEY, CURRENT_SHOP_TABLE_NAME),
      currentGroup: emptyResource6(CURRENT_GROUP_TABLE_KEY, CURRENT_GROUP_TABLE_NAME)
    },
    updatedAt: 0
  };
}
function queryFailure12(code, failedState = "error") {
  return {
    state: failedState,
    rows: [],
    error: {
      category: "contract",
      code,
      retryable: failedState !== "unsupported"
    }
  };
}
function normalizeError12(value) {
  const source = record16(value);
  if (!source) return null;
  const category = text27(source.category, 20);
  const code = text27(source.code, 80);
  if (!ERROR_CATEGORIES15.has(category) || !code) return null;
  return { category, code, retryable: source.retryable === true };
}
function state11(value) {
  const normalized = text27(value, 40);
  return STATES15.has(normalized) ? normalized : null;
}
function date7(value) {
  const normalized = text27(value, 20);
  return /^\d{4}-\d{2}-\d{2}$/.test(normalized) ? normalized : "";
}
function integer15(value, minimum, maximum) {
  return typeof value === "number" && Number.isInteger(value) ? Math.min(maximum, Math.max(minimum, value)) : minimum;
}
function text27(value, maximum) {
  return value == null ? "" : String(value).trim().slice(0, maximum);
}
function record16(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/new-monitoring/probe.ts
var BI_NEW_MONITORING_PROBE_JS = `(function(){
  try {
    function record(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    }
    function clonePlain(value, depth) {
      if (value == null) return null;
      if (typeof value === 'string') return value.slice(0, 2000);
      if (typeof value === 'boolean') return value;
      if (typeof value === 'number') return Number.isFinite(value) ? value : null;
      if (depth >= 7 || typeof value !== 'object') return null;
      if (Array.isArray(value)) {
        return value.slice(0, 20).map(function(item) {
          return clonePlain(item, depth + 1);
        });
      }
      var source = record(value);
      if (!source) return null;
      var output = {};
      Object.keys(source).slice(0, 60).forEach(function(key) {
        output[key] = clonePlain(source[key], depth + 1);
      });
      return output;
    }
    var bridge = window.__BI_NEW_MONITORING__;
    if (!record(bridge)) return { detected: false };
    if (typeof bridge.getContext !== 'function') {
      return { detected: true, ok: false, errorCode: 'BRIDGE_CONTEXT_UNAVAILABLE' };
    }
    return {
      detected: true,
      ok: true,
      queryAvailable: typeof bridge.queryReport === 'function',
      context: clonePlain(bridge.getContext(), 0)
    };
  } catch (error) {
    return { detected: true, ok: false, errorCode: 'BRIDGE_READ_FAILED' };
  }
})()`;
function buildBiNewMonitoringQueryJs(tableKey, queryKey) {
  const request = JSON.stringify({
    module: "new-monitoring",
    version: 1,
    tableKey,
    queryKey
  });
  return `(async function(){
    try {
      var bridge = window.__BI_NEW_MONITORING__;
      if (!bridge || typeof bridge.queryReport !== 'function') {
        return { ok: false, errorCode: 'BRIDGE_QUERY_UNAVAILABLE' };
      }
      return { ok: true, result: await bridge.queryReport(${request}) };
    } catch (error) {
      return { ok: false, errorCode: 'BRIDGE_QUERY_FAILED' };
    }
  })()`;
}

// packages/xs/bi/reports/new-monitoring/transformer.ts
var COLUMNS2 = [
  { key: "onSaleTime", header: "\u4E0A\u65B0\u65F6\u95F4", format: "text" },
  { key: "shopName", header: "\u5E97\u94FA", format: "text" },
  { key: "shopGroup", header: "\u5E97\u94FA\u5206\u7EC4", format: "text" },
  { key: "goodsName", header: "\u5546\u54C1", format: "text" },
  { key: "goodsId", header: "\u5546\u54C1ID", format: "text" },
  { key: "goodsUrl", header: "\u4E3B\u56FE\u94FE\u63A5", format: "text" }
];
var newMonitoringTransformer = ({
  response,
  fileName
}) => {
  const payload = record17(response);
  const rawRows = Array.isArray(payload?.rows) ? payload.rows : null;
  if (!rawRows) return null;
  const rows = [];
  for (const value of rawRows) {
    const row = record17(value);
    if (!row) return null;
    rows.push({
      onSaleTime: text28(row.onSaleTime).replace(/-/g, "/"),
      shopName: text28(row.shopName),
      shopGroup: text28(row.shopGroup) === "\u672A\u5206\u7EC4" ? "" : text28(row.shopGroup),
      goodsName: text28(row.goodsName),
      goodsId: text28(row.goodsId),
      goodsUrl: text28(row.goodsUrl)
    });
  }
  return {
    table: { fileName, columns: [...COLUMNS2], rows },
    rowCount: rows.length
  };
};
function text28(value) {
  return value == null ? "" : String(value).trim();
}
function record17(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/new-monitoring/index.ts
var MODULE_ID12 = "new-monitoring";
var REPORT_NAME15 = "\u4E0A\u65B0\u76D1\u63A7";
var CURRENT_SHOP_TABLE_KEY2 = "new-monitoring-current-shop";
var CURRENT_GROUP_TABLE_KEY2 = "new-monitoring-current-group";
var CURRENT_SHOP_TABLE_NAME2 = "\u5F53\u524D\u5E97\u94FA\u4E0A\u65B0\u660E\u7EC6";
var CURRENT_GROUP_TABLE_NAME2 = "\u5F53\u524D\u5206\u7EC4\u5168\u90E8\u5E97\u94FA\u4E0A\u65B0\u660E\u7EC6";
var TABLES3 = [
  {
    id: "current-shop",
    tableKey: CURRENT_SHOP_TABLE_KEY2,
    title: CURRENT_SHOP_TABLE_NAME2,
    transform: newMonitoringTransformer
  },
  {
    id: "current-group",
    tableKey: CURRENT_GROUP_TABLE_KEY2,
    title: CURRENT_GROUP_TABLE_NAME2,
    transform: newMonitoringTransformer
  }
];
var definition15 = {
  id: MODULE_ID12,
  label: REPORT_NAME15,
  capability: "bi.report.new-monitoring.export",
  pages: [{
    id: "builtin:bi-new-monitoring",
    title: REPORT_NAME15,
    match: ({ url }) => isBiNewMonitoringUrl(url),
    adapter: {
      async read(context) {
        const probe = narrowBiNewMonitoringProbeResult(
          await context.evaluate(BI_NEW_MONITORING_PROBE_JS, { timeoutMs: 5e3 })
        );
        if (!probe.detected) return null;
        const files = readyResources(probe.context).map((resource) => ({
          tableKey: resource.tableKey,
          tableName: resource.tableName,
          queryParams: { queryKey: resource.queryKey },
          isLoaded: true
        }));
        return {
          context: probe.context,
          pageReadiness: probe.context.state === "loading" ? "loading" : "ready",
          tabs: [],
          tabsState: "ready",
          activeTabKey: "",
          files,
          filesState: probe.context.state === "loading" ? "loading" : "ready",
          fileCollectionKey: "page"
        };
      },
      async queryTable(context, file) {
        const reportQueryKey = biReportText(file.queryParams.queryKey);
        if (!reportQueryKey) throw new Error("\u5F53\u524D\u62A5\u8868\u67E5\u8BE2\u6761\u4EF6\u5C1A\u672A\u51C6\u5907\u5B8C\u6210\u3002");
        const result = narrowBiNewMonitoringQueryResult(await context.evaluate(
          buildBiNewMonitoringQueryJs(file.tableKey, reportQueryKey),
          { timeoutMs: 12e4 }
        ));
        if (result.state === "ready" || result.state === "empty") {
          return { rows: [...result.rows] };
        }
        throw new Error(queryFailureMessage14(result.state, result.error?.code));
      }
    },
    catalog: (snapshot) => snapshot.context.state === "ready" ? TABLES3.filter((table) => snapshot.files.some((file) => file.tableKey === table.tableKey)) : TABLES3
  }],
  identities: {
    entity: pageScope,
    dataset: (snapshot) => ({
      scope: pageScope(snapshot),
      group: snapshot.context.selection.group,
      shop: snapshot.context.selection.shop,
      category: snapshot.context.selection.category,
      resources: readyResources(snapshot.context).map((resource) => ({
        tableKey: resource.tableKey,
        queryKey: resource.queryKey
      }))
    }),
    scope: pageScope,
    source: (snapshot, table, file) => ({
      scope: pageScope(snapshot),
      resource: table.id,
      queryKey: biReportText(file.queryParams.queryKey)
    }),
    cache: (snapshot, table, file) => ({
      directory: [...outputDirectory14(snapshot)],
      fileName: outputFileName12(snapshot, table),
      resource: table.id,
      queryKey: biReportText(file.queryParams.queryKey)
    })
  },
  presentation: {
    title: () => `\u5DE5\u4F5C\u53F0 > ${REPORT_NAME15}`,
    sectionTitle: "\u53EF\u5BFC\u51FA\u6570\u636E",
    actionLabel: "\u5BFC\u51FA\u660E\u7EC6",
    filterTags: filterTags12,
    availability: availability12
  },
  output: {
    directory: outputDirectory14,
    fileName: (snapshot, table) => outputFileName12(snapshot, table)
  }
};
var biNewMonitoringEngine = createBiReportEngine(definition15);
var biNewMonitoringPage = biNewMonitoringEngine.pages[0];
var BI_NEW_MONITORING_EXPORT_CAPABILITY = definition15.capability;
function readyResources(context) {
  return [context.resources.currentShop, context.resources.currentGroup].filter((resource) => resource.state === "ready");
}
function pageScope(snapshot) {
  return {
    companyName: snapshot.context.companyName,
    platform: snapshot.context.platform,
    startDate: snapshot.context.period.startDate,
    endDate: snapshot.context.period.endDate,
    daysType: snapshot.context.period.daysType
  };
}
function filterTags12(snapshot) {
  const context = snapshot.context;
  const period = dateLabel6(context);
  return [
    ...context.companyName ? [`\u516C\u53F8\uFF1A${context.companyName}`] : [],
    ...context.selection.group.name ? [`\u5206\u7EC4\uFF1A${context.selection.group.name}`] : [],
    ...context.selection.shop?.name ? [`\u5E97\u94FA\uFF1A${context.selection.shop.name}`] : [],
    ...context.selection.category.id && context.selection.category.id !== "ALL" ? [`\u7C7B\u76EE\uFF1A${context.selection.category.name}`] : [],
    ...period ? [`\u65F6\u95F4\uFF1A${period.replace("_", " \u81F3 ")}`] : []
  ];
}
function availability12(snapshot) {
  const context = snapshot.context;
  if (context.state === "ready") {
    return snapshot.files.length ? { resourcesDisabled: false } : { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u4E0B\u6682\u65E0\u53EF\u5BFC\u51FA\u6570\u636E\u3002" };
  }
  if (context.state === "loading") {
    return { resourcesDisabled: true, reason: "\u4E0A\u65B0\u76D1\u63A7\u6570\u636E\u4ECD\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  }
  if (context.state === "empty") {
    return { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u4E0B\u6682\u65E0\u4E0A\u65B0\u76D1\u63A7\u6570\u636E\u3002" };
  }
  if (context.state === "authentication-required") {
    return { resourcesDisabled: true, reason: "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002" };
  }
  if (context.state === "unsupported") {
    return {
      resourcesDisabled: true,
      reason: context.error?.code === "EXPORT_PERMISSION_REQUIRED" ? "\u5F53\u524D\u8D26\u53F7\u6CA1\u6709\u5BFC\u51FA\u4E0A\u65B0\u76D1\u63A7\u6570\u636E\u7684\u6743\u9650\u3002" : "\u5F53\u524D BI \u9875\u9762\u7248\u672C\u6682\u4E0D\u652F\u6301\u8BE5\u63D2\u4EF6\u3002"
    };
  }
  return { resourcesDisabled: true, reason: "\u4E0A\u65B0\u76D1\u63A7\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" };
}
function outputDirectory14(snapshot) {
  return ["BI", snapshot.context.companyName, "\u6211\u7684\u9879\u76EE", "\u5DE5\u4F5C\u53F0", REPORT_NAME15];
}
function outputFileName12(snapshot, table) {
  const subject = table.id === "current-shop" ? snapshot.context.selection.shop?.name ?? "" : snapshot.context.selection.group.name;
  const parts = [REPORT_NAME15, table.title, subject, dateLabel6(snapshot.context)].map(cleanFilePart11).filter((part, index, all) => part && all.indexOf(part) === index);
  return `${parts.join("_") || REPORT_NAME15}.csv`;
}
function dateLabel6(context) {
  const start = context.period.startDate;
  const end = context.period.endDate;
  return start && end && start !== end ? `${start}_${end}` : start || end;
}
function cleanFilePart11(value) {
  return value.replace(/[\\/:*?"<>|]/g, "").trim();
}
function queryFailureMessage14(state13, code) {
  if (state13 === "authentication-required") return "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002";
  if (state13 === "unsupported") {
    return code === "REPORT_TOO_LARGE" ? "\u5F53\u524D\u62A5\u8868\u6570\u636E\u91CF\u8D85\u8FC7\u63D2\u4EF6\u8BFB\u53D6\u4E0A\u9650\uFF0C\u8BF7\u7F29\u5C0F\u65E5\u671F\u8303\u56F4\u540E\u91CD\u8BD5\u3002" : "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u3002";
  }
  if (code === "STALE_CONTEXT") return "\u9875\u9762\u7B5B\u9009\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C\u3002";
  return "\u4E0A\u65B0\u76D1\u63A7\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
}

// packages/xs/bi/reports/price-monitoring/normalize.ts
var MODULE13 = "price-monitoring";
var VERSION13 = 1;
var GOODS_OVERVIEW_TABLE_KEY = "price-monitoring-goods-overview";
var GOODS_OVERVIEW_TABLE_NAME = "\u5F53\u524D\u7B5B\u9009\u5546\u54C1\u76D1\u63A7\u6982\u89C8";
var SKU_DETAIL_TABLE_KEY = "price-monitoring-sku-detail";
var SKU_DETAIL_TABLE_NAME = "\u5F53\u524D\u5546\u54C1 SKU \u4EF7\u683C\u660E\u7EC6";
var MAX_QUERY_ROWS12 = 5e4;
var MAX_QUERY_BYTES11 = 16 * 1024 * 1024;
var MAX_CELL_CHARS2 = 16e3;
var TABLE_KEYS = /* @__PURE__ */ new Set([
  GOODS_OVERVIEW_TABLE_KEY,
  SKU_DETAIL_TABLE_KEY
]);
var STATES16 = /* @__PURE__ */ new Set([
  "loading",
  "ready",
  "empty",
  "error",
  "authentication-required",
  "unsupported"
]);
var ERROR_CATEGORIES16 = /* @__PURE__ */ new Set([
  "network",
  "parse",
  "server",
  "contract",
  "unknown"
]);
function narrowBiPriceMonitoringProbeResult(value) {
  const source = record18(value);
  if (source?.detected !== true) return missingProbe13();
  if (source.ok !== true) {
    return failedProbe13(text29(source.errorCode, 80) || "BRIDGE_READ_FAILED");
  }
  const context = record18(source.context);
  if (text29(context?.module, 80) !== MODULE13 || context?.version !== VERSION13) {
    return failedProbe13("UNSUPPORTED_CONTRACT", "unsupported");
  }
  const producerState = state12(context?.state);
  if (!producerState) return failedProbe13("INVALID_CONTEXT_STATE", "unsupported");
  const filters = record18(context?.filters);
  const group = record18(filters?.group);
  const subject = record18(context?.subject);
  const goods = record18(subject?.goods);
  const counts = record18(context?.counts);
  const permissions = record18(context?.permissions);
  const resources = record18(context?.resources);
  const countValues = [
    boundedCount(counts?.totalGoods),
    boundedCount(counts?.filteredGoods),
    boundedCount(counts?.skuCount),
    boundedCount(counts?.belowPriceSkuCount)
  ];
  if (countValues.some((item) => item === null)) {
    return failedProbe13("INVALID_CONTEXT_COUNTS", "unsupported");
  }
  const normalized = {
    state: producerState,
    companyName: text29(context?.companyName, 300),
    filters: {
      group: {
        id: text29(group?.id, 300),
        name: text29(group?.name, 300)
      },
      belowPriceOnly: filters?.belowPriceOnly === true
    },
    subject: {
      goods: goods ? {
        id: text29(goods.id, 300),
        name: text29(goods.name, 500),
        shopName: text29(goods.shopName, 500),
        platform: text29(goods.platform, 40)
      } : null
    },
    counts: {
      totalGoods: countValues[0],
      filteredGoods: countValues[1],
      skuCount: countValues[2],
      belowPriceSkuCount: countValues[3]
    },
    permissions: { export: permissions?.export === true },
    resources: {
      goodsOverview: normalizeResource13(
        resources?.goodsOverview,
        GOODS_OVERVIEW_TABLE_KEY,
        GOODS_OVERVIEW_TABLE_NAME
      ),
      skuDetail: normalizeResource13(
        resources?.skuDetail,
        SKU_DETAIL_TABLE_KEY,
        SKU_DETAIL_TABLE_NAME
      )
    },
    ...normalizeError13(context?.error) ? { error: normalizeError13(context?.error) } : {},
    updatedAt: integer16(context?.updatedAt, 0, Number.MAX_SAFE_INTEGER)
  };
  if (!validContext13(normalized, source.queryAvailable === true)) {
    return failedProbe13("INVALID_CONTEXT", "unsupported");
  }
  return {
    detected: true,
    queryAvailable: source.queryAvailable === true,
    context: normalized
  };
}
function narrowBiPriceMonitoringQueryResult(value, expectedTableKey = "") {
  const source = record18(value);
  if (source?.ok !== true) {
    return queryFailure13(
      text29(source?.errorCode, 80) || "BRIDGE_QUERY_FAILED",
      "error",
      expectedTableKey
    );
  }
  const result = record18(source.result);
  if (text29(result?.module, 80) !== MODULE13 || result?.version !== VERSION13) {
    return queryFailure13(
      "UNSUPPORTED_QUERY_CONTRACT",
      "unsupported",
      expectedTableKey
    );
  }
  const resultState = state12(result?.state);
  if (!resultState || resultState === "loading") {
    return queryFailure13("INVALID_QUERY_STATE", "error", expectedTableKey);
  }
  const error = normalizeError13(result?.error);
  if (resultState !== "ready" && resultState !== "empty") {
    return error ? { state: resultState, tableKey: expectedTableKey, rows: [], error } : queryFailure13("INVALID_QUERY_ERROR", "error", expectedTableKey);
  }
  try {
    const data = record18(result?.data);
    const tableKey = text29(data?.tableKey, 200);
    if (!TABLE_KEYS.has(tableKey) || expectedTableKey && tableKey !== expectedTableKey) {
      throw queryContractError("UNEXPECTED_TABLE_KEY");
    }
    if (!Array.isArray(data?.rows) || data.rows.length > MAX_QUERY_ROWS12) {
      throw data?.rows && Array.isArray(data.rows) ? queryContractError("REPORT_TOO_LARGE", "unsupported") : queryContractError("INVALID_QUERY_ROWS");
    }
    const rows = tableKey === GOODS_OVERVIEW_TABLE_KEY ? normalizeGoodsRows(data.rows) : normalizeSkuRows(data.rows);
    if (resultState === "ready" && rows.length === 0 || resultState === "empty" && rows.length !== 0) {
      throw queryContractError("INVALID_QUERY_DATA");
    }
    const bytes = new TextEncoder().encode(JSON.stringify({ tableKey, rows })).byteLength;
    if (bytes > MAX_QUERY_BYTES11) {
      throw queryContractError("REPORT_TOO_LARGE", "unsupported");
    }
    return { state: resultState, tableKey, rows };
  } catch (error2) {
    const failure = error2;
    const failedState = failure.state === "unsupported" ? "unsupported" : "error";
    return queryFailure13(
      text29(failure.code, 80) || "INVALID_QUERY_DATA",
      failedState,
      expectedTableKey
    );
  }
}
function normalizeGoodsRows(values) {
  return values.map((value) => {
    const row = record18(value);
    if (!row) throw queryContractError("INVALID_QUERY_ROWS");
    const goodsId = strictText6(row.goodsId);
    if (!goodsId) throw queryContractError("INVALID_QUERY_DATA");
    const belowSkuCount = boundedCount(row.belowSkuCount);
    if (belowSkuCount === null) throw queryContractError("INVALID_QUERY_DATA");
    return {
      goodsName: strictText6(row.goodsName),
      goodsId,
      shopName: strictText6(row.shopName),
      platform: strictText6(row.platform),
      groupNames: strictText6(row.groupNames),
      belowSkuCount
    };
  });
}
function normalizeSkuRows(values) {
  return values.map((value) => {
    const row = record18(value);
    if (!row) throw queryContractError("INVALID_QUERY_ROWS");
    const skuId = strictText6(row.skuId);
    if (!skuId || typeof row.belowPrice !== "boolean") {
      throw queryContractError("INVALID_QUERY_DATA");
    }
    return {
      skuId,
      specification: strictText6(row.specification),
      price: finiteNumberOrNull(row.price),
      discountPrice: finiteNumberOrNull(row.discountPrice),
      monitorPrice: finiteNumberOrNull(row.monitorPrice),
      belowPrice: row.belowPrice,
      latestMonitorTime: strictText6(row.latestMonitorTime)
    };
  });
}
function normalizeResource13(value, expectedTableKey, expectedTableName) {
  const source = record18(value);
  const resourceState = state12(source?.state) ?? "unsupported";
  const error = normalizeError13(source?.error);
  if (resourceState !== "ready") {
    return {
      state: resourceState,
      tableKey: expectedTableKey,
      tableName: expectedTableName,
      queryKey: "",
      ...error ? { error } : {}
    };
  }
  const tableKey = text29(source?.tableKey, 200);
  const tableName = text29(source?.tableName, 300);
  const queryKey = text29(source?.queryKey, 500);
  if (tableKey !== expectedTableKey || tableName !== expectedTableName || !queryKey) {
    return {
      state: "unsupported",
      tableKey: expectedTableKey,
      tableName: expectedTableName,
      queryKey: "",
      error: {
        category: "contract",
        code: "INVALID_RESOURCE_CONTRACT",
        retryable: false
      }
    };
  }
  return { state: "ready", tableKey, tableName, queryKey };
}
function validContext13(context, queryAvailable) {
  const resources = [
    context.resources.goodsOverview,
    context.resources.skuDetail
  ];
  if (derivedState(resources) !== context.state) return false;
  if (context.counts.filteredGoods > context.counts.totalGoods) return false;
  if (context.counts.belowPriceSkuCount > context.counts.skuCount) return false;
  if (resources.some((resource) => ["error", "authentication-required", "unsupported"].includes(resource.state) && !resource.error)) return false;
  if (["error", "authentication-required", "unsupported"].includes(context.state) && !context.error) return false;
  if (context.resources.goodsOverview.state === "ready" && context.counts.filteredGoods === 0) return false;
  if (context.resources.skuDetail.state === "ready") {
    if (!context.subject.goods?.id || context.counts.skuCount === 0) return false;
  }
  if (context.state !== "ready") return true;
  return Boolean(
    queryAvailable && context.permissions.export && context.companyName && resources.some((resource) => resource.state === "ready")
  );
}
function derivedState(resources) {
  if (resources.some((resource) => resource.state === "authentication-required")) {
    return "authentication-required";
  }
  if (resources.some((resource) => resource.state === "ready")) return "ready";
  if (resources.some((resource) => resource.state === "loading")) return "loading";
  if (resources.some((resource) => resource.state === "error")) return "error";
  if (resources.some((resource) => resource.state === "unsupported")) {
    return "unsupported";
  }
  return "empty";
}
function missingProbe13() {
  return {
    detected: false,
    queryAvailable: false,
    context: emptyContext13("loading")
  };
}
function failedProbe13(code, failedState = "error") {
  return {
    detected: true,
    queryAvailable: false,
    context: {
      ...emptyContext13(failedState),
      error: {
        category: "contract",
        code,
        retryable: failedState !== "unsupported"
      }
    }
  };
}
function emptyContext13(contextState) {
  const emptyResource6 = (tableKey, tableName) => ({
    state: contextState,
    tableKey,
    tableName,
    queryKey: ""
  });
  return {
    state: contextState,
    companyName: "",
    filters: {
      group: { id: "", name: "" },
      belowPriceOnly: false
    },
    subject: { goods: null },
    counts: {
      totalGoods: 0,
      filteredGoods: 0,
      skuCount: 0,
      belowPriceSkuCount: 0
    },
    permissions: { export: false },
    resources: {
      goodsOverview: emptyResource6(
        GOODS_OVERVIEW_TABLE_KEY,
        GOODS_OVERVIEW_TABLE_NAME
      ),
      skuDetail: emptyResource6(SKU_DETAIL_TABLE_KEY, SKU_DETAIL_TABLE_NAME)
    },
    updatedAt: 0
  };
}
function queryFailure13(code, failedState = "error", tableKey = "") {
  return {
    state: failedState,
    tableKey,
    rows: [],
    error: {
      category: "contract",
      code,
      retryable: failedState !== "unsupported"
    }
  };
}
function queryContractError(code, failedState = "error") {
  return Object.assign(new Error(code), { code, state: failedState });
}
function normalizeError13(value) {
  const source = record18(value);
  if (!source) return null;
  const category = text29(source.category, 20);
  const code = text29(source.code, 80);
  if (!ERROR_CATEGORIES16.has(category) || !code) return null;
  return { category, code, retryable: source.retryable === true };
}
function state12(value) {
  const normalized = text29(value, 40);
  return STATES16.has(normalized) ? normalized : null;
}
function strictText6(value) {
  if (value != null && typeof value !== "string" && typeof value !== "number" && typeof value !== "boolean") {
    throw queryContractError("INVALID_QUERY_DATA");
  }
  const normalized = value == null ? "" : String(value).trim();
  if (normalized.length > MAX_CELL_CHARS2) {
    throw queryContractError("REPORT_TOO_LARGE", "unsupported");
  }
  return normalized;
}
function finiteNumberOrNull(value) {
  if (value === null) return null;
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw queryContractError("INVALID_QUERY_DATA");
  }
  return value;
}
function boundedCount(value) {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= Number.MAX_SAFE_INTEGER ? value : null;
}
function integer16(value, minimum, maximum) {
  return typeof value === "number" && Number.isInteger(value) ? Math.min(maximum, Math.max(minimum, value)) : minimum;
}
function text29(value, maximum) {
  return value == null ? "" : String(value).trim().slice(0, maximum);
}
function record18(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/price-monitoring/probe.ts
var BI_PRICE_MONITORING_PROBE_JS = `(function(){
  try {
    function record(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    }
    function clonePlain(value, depth) {
      if (value == null) return null;
      if (typeof value === 'string') return value.slice(0, 2000);
      if (typeof value === 'boolean') return value;
      if (typeof value === 'number') return Number.isFinite(value) ? value : null;
      if (depth >= 7 || typeof value !== 'object') return null;
      if (Array.isArray(value)) {
        return value.slice(0, 20).map(function(item) {
          return clonePlain(item, depth + 1);
        });
      }
      var source = record(value);
      if (!source) return null;
      var output = {};
      Object.keys(source).slice(0, 60).forEach(function(key) {
        output[key] = clonePlain(source[key], depth + 1);
      });
      return output;
    }
    var bridge = window.__BI_PRICE_MONITORING__;
    if (!record(bridge)) return { detected: false };
    if (typeof bridge.getContext !== 'function') {
      return { detected: true, ok: false, errorCode: 'BRIDGE_CONTEXT_UNAVAILABLE' };
    }
    return {
      detected: true,
      ok: true,
      queryAvailable: typeof bridge.queryReport === 'function',
      context: clonePlain(bridge.getContext(), 0)
    };
  } catch (error) {
    return { detected: true, ok: false, errorCode: 'BRIDGE_READ_FAILED' };
  }
})()`;
function buildBiPriceMonitoringQueryJs(tableKey, queryKey) {
  const request = JSON.stringify({
    module: "price-monitoring",
    version: 1,
    tableKey,
    queryKey
  });
  return `(async function(){
    try {
      var bridge = window.__BI_PRICE_MONITORING__;
      if (!bridge || typeof bridge.queryReport !== 'function') {
        return { ok: false, errorCode: 'BRIDGE_QUERY_UNAVAILABLE' };
      }
      return { ok: true, result: await bridge.queryReport(${request}) };
    } catch (error) {
      return { ok: false, errorCode: 'BRIDGE_QUERY_FAILED' };
    }
  })()`;
}

// packages/xs/bi/reports/price-monitoring/transformer.ts
var GOODS_OVERVIEW_TABLE_KEY2 = "price-monitoring-goods-overview";
var SKU_DETAIL_TABLE_KEY2 = "price-monitoring-sku-detail";
var GOODS_COLUMNS = [
  { key: "goodsName", header: "\u5546\u54C1", format: "text" },
  { key: "goodsId", header: "\u5546\u54C1ID", format: "text" },
  { key: "shopName", header: "\u5E97\u94FA", format: "text" },
  { key: "platform", header: "\u5E73\u53F0", format: "text" },
  { key: "groupNames", header: "\u5206\u7EC4", format: "text" },
  { key: "belowSkuCount", header: "\u4E71\u4EF7SKU\u6570", format: "integer", decimals: 0 }
];
var SKU_COLUMNS = [
  { key: "skuId", header: "SKU ID", format: "text" },
  { key: "specification", header: "\u89C4\u683C", format: "text" },
  { key: "price", header: "\u539F\u4EF7", format: "number", decimals: 2 },
  { key: "discountPrice", header: "\u6298\u540E\u4EF7", format: "number", decimals: 2 },
  { key: "monitorPrice", header: "\u63A7\u4EF7\u4EF7\u683C", format: "number", decimals: 2 },
  { key: "belowPrice", header: "\u662F\u5426\u4E71\u4EF7", format: "text" },
  { key: "latestMonitorTime", header: "\u6700\u8FD1\u5206\u6790\u65F6\u95F4", format: "text" }
];
var priceMonitoringTransformer = ({
  response,
  definition: definition18,
  fileName
}) => {
  const payload = record19(response);
  const rows = Array.isArray(payload?.rows) ? payload.rows : null;
  if (!rows || payload?.tableKey !== definition18.tableKey) return null;
  if (definition18.tableKey === GOODS_OVERVIEW_TABLE_KEY2) {
    const normalizedRows = [];
    for (const value of rows) {
      const row = record19(value);
      if (!row || typeof row.belowSkuCount !== "number") return null;
      normalizedRows.push({
        goodsName: text30(row.goodsName),
        goodsId: text30(row.goodsId),
        shopName: text30(row.shopName),
        platform: text30(row.platform),
        groupNames: text30(row.groupNames),
        belowSkuCount: row.belowSkuCount
      });
    }
    return {
      table: {
        fileName,
        columns: [...GOODS_COLUMNS],
        rows: normalizedRows
      },
      rowCount: normalizedRows.length
    };
  }
  if (definition18.tableKey === SKU_DETAIL_TABLE_KEY2) {
    const normalizedRows = [];
    for (const value of rows) {
      const row = record19(value);
      if (!row || typeof row.belowPrice !== "boolean") return null;
      normalizedRows.push({
        skuId: text30(row.skuId),
        specification: text30(row.specification),
        price: numberOrNull(row.price),
        discountPrice: numberOrNull(row.discountPrice),
        monitorPrice: numberOrNull(row.monitorPrice),
        belowPrice: row.belowPrice ? "\u662F" : "\u5426",
        latestMonitorTime: text30(row.latestMonitorTime)
      });
    }
    return {
      table: {
        fileName,
        columns: [...SKU_COLUMNS],
        rows: normalizedRows
      },
      rowCount: normalizedRows.length
    };
  }
  return null;
};
function numberOrNull(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}
function text30(value) {
  return value == null ? "" : String(value).trim();
}
function record19(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/reports/price-monitoring/index.ts
var MODULE_ID13 = "price-monitoring";
var REPORT_NAME16 = "\u4EF7\u683C\u76D1\u63A7";
var GOODS_OVERVIEW_TABLE_KEY3 = "price-monitoring-goods-overview";
var GOODS_OVERVIEW_TABLE_NAME2 = "\u5F53\u524D\u7B5B\u9009\u5546\u54C1\u76D1\u63A7\u6982\u89C8";
var SKU_DETAIL_TABLE_KEY3 = "price-monitoring-sku-detail";
var SKU_DETAIL_TABLE_NAME2 = "\u5F53\u524D\u5546\u54C1 SKU \u4EF7\u683C\u660E\u7EC6";
var TABLES4 = [
  {
    id: "goods-overview",
    tableKey: GOODS_OVERVIEW_TABLE_KEY3,
    title: GOODS_OVERVIEW_TABLE_NAME2,
    transform: priceMonitoringTransformer
  },
  {
    id: "sku-detail",
    tableKey: SKU_DETAIL_TABLE_KEY3,
    title: SKU_DETAIL_TABLE_NAME2,
    transform: priceMonitoringTransformer
  }
];
var definition16 = {
  id: MODULE_ID13,
  label: REPORT_NAME16,
  capability: "bi.report.price-monitoring.export",
  pages: [{
    id: "builtin:bi-price-monitoring",
    title: REPORT_NAME16,
    match: ({ url }) => isBiPriceMonitoringUrl(url),
    adapter: {
      async read(context) {
        const probe = narrowBiPriceMonitoringProbeResult(
          await context.evaluate(BI_PRICE_MONITORING_PROBE_JS, { timeoutMs: 5e3 })
        );
        if (!probe.detected) return null;
        const files = readyResources2(probe.context).map((resource) => ({
          tableKey: resource.tableKey,
          tableName: resource.tableName,
          queryParams: { queryKey: resource.queryKey },
          isLoaded: true
        }));
        return {
          context: probe.context,
          pageReadiness: probe.context.state === "loading" ? "loading" : "ready",
          tabs: [],
          tabsState: "ready",
          activeTabKey: "",
          files,
          filesState: probe.context.state === "loading" ? "loading" : "ready",
          fileCollectionKey: "page"
        };
      },
      async queryTable(context, file) {
        const queryKey = biReportText(file.queryParams.queryKey);
        if (!queryKey) throw new Error("\u5F53\u524D\u62A5\u8868\u67E5\u8BE2\u6761\u4EF6\u5C1A\u672A\u51C6\u5907\u5B8C\u6210\u3002");
        const result = narrowBiPriceMonitoringQueryResult(
          await context.evaluate(
            buildBiPriceMonitoringQueryJs(file.tableKey, queryKey),
            { timeoutMs: 12e4 }
          ),
          file.tableKey
        );
        if (result.state === "ready" || result.state === "empty") {
          return { tableKey: result.tableKey, rows: [...result.rows] };
        }
        throw new Error(queryFailureMessage15(result.state, result.error?.code));
      }
    },
    catalog: (snapshot) => snapshot.context.state === "ready" ? TABLES4.filter((table) => snapshot.files.some((file) => file.tableKey === table.tableKey)) : TABLES4
  }],
  identities: {
    entity: entityScope12,
    dataset: (snapshot) => ({
      scope: pageScope2(snapshot),
      resources: Object.values(snapshot.context.resources).map((resource) => ({
        tableKey: resource.tableKey,
        state: resource.state,
        queryKey: resource.queryKey
      }))
    }),
    scope: pageScope2,
    source: (snapshot, table, file) => ({
      scope: pageScope2(snapshot),
      resource: table.id,
      queryKey: biReportText(file.queryParams.queryKey)
    }),
    cache: (snapshot, table, file) => ({
      directory: [...outputDirectory15(snapshot)],
      fileName: outputFileName13(snapshot, table),
      resource: table.id,
      queryKey: biReportText(file.queryParams.queryKey)
    })
  },
  presentation: {
    title: () => `\u5DE5\u4F5C\u53F0 > ${REPORT_NAME16}`,
    sectionTitle: "\u53EF\u5BFC\u51FA\u6570\u636E",
    actionLabel: "\u5BFC\u51FA\u660E\u7EC6",
    filterTags: filterTags13,
    availability: availability13
  },
  output: {
    directory: outputDirectory15,
    fileName: (snapshot, table) => outputFileName13(snapshot, table)
  }
};
var biPriceMonitoringEngine = createBiReportEngine(definition16);
var biPriceMonitoringPage = biPriceMonitoringEngine.pages[0];
var BI_PRICE_MONITORING_EXPORT_CAPABILITY = definition16.capability;
function readyResources2(context) {
  return [context.resources.goodsOverview, context.resources.skuDetail].filter((resource) => resource.state === "ready");
}
function entityScope12(snapshot) {
  return {
    companyName: snapshot.context.companyName,
    goodsId: snapshot.context.subject.goods?.id ?? ""
  };
}
function pageScope2(snapshot) {
  return {
    ...entityScope12(snapshot),
    group: {
      id: snapshot.context.filters.group.id,
      name: snapshot.context.filters.group.name
    },
    belowPriceOnly: snapshot.context.filters.belowPriceOnly
  };
}
function filterTags13(snapshot) {
  const context = snapshot.context;
  const goods = context.subject.goods;
  return [
    ...context.companyName ? [`\u516C\u53F8\uFF1A${context.companyName}`] : [],
    ...context.filters.group.name ? [`\u5206\u7EC4\uFF1A${context.filters.group.name}`] : [],
    ...context.filters.belowPriceOnly ? ["\u7B5B\u9009\uFF1A\u53EA\u770B\u4E71\u4EF7\u5546\u54C1"] : [],
    ...goods?.name ? [`\u5546\u54C1\uFF1A${goods.name}`] : [],
    ...goods?.id ? [`\u5546\u54C1 ID\uFF1A${goods.id}`] : []
  ];
}
function availability13(snapshot) {
  const context = snapshot.context;
  if (context.state === "ready") {
    return snapshot.files.length ? { resourcesDisabled: false } : { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u4E0B\u6682\u65E0\u53EF\u5BFC\u51FA\u6570\u636E\u3002" };
  }
  if (context.state === "loading") {
    return { resourcesDisabled: true, reason: "\u4EF7\u683C\u76D1\u63A7\u6570\u636E\u4ECD\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  }
  if (context.state === "empty") {
    return { resourcesDisabled: true, reason: "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u4E0B\u6682\u65E0\u4EF7\u683C\u76D1\u63A7\u6570\u636E\u3002" };
  }
  if (context.state === "authentication-required") {
    return { resourcesDisabled: true, reason: "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002" };
  }
  if (context.state === "unsupported") {
    return {
      resourcesDisabled: true,
      reason: context.error?.code === "REPORT_PERMISSION_REQUIRED" ? "\u5F53\u524D\u8D26\u53F7\u6CA1\u6709\u8BBF\u95EE\u4EF7\u683C\u76D1\u63A7\u6570\u636E\u7684\u6743\u9650\u3002" : context.error?.code === "REPORT_TOO_LARGE" ? "\u5F53\u524D\u62A5\u8868\u6570\u636E\u91CF\u8D85\u8FC7\u63D2\u4EF6\u8BFB\u53D6\u4E0A\u9650\u3002" : "\u5F53\u524D BI \u9875\u9762\u7248\u672C\u6682\u4E0D\u652F\u6301\u8BE5\u63D2\u4EF6\u3002"
    };
  }
  return { resourcesDisabled: true, reason: "\u4EF7\u683C\u76D1\u63A7\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" };
}
function outputDirectory15(snapshot) {
  return ["BI", snapshot.context.companyName, "\u6211\u7684\u9879\u76EE", "\u5DE5\u4F5C\u53F0", REPORT_NAME16];
}
function outputFileName13(snapshot, table) {
  const context = snapshot.context;
  const subject = table.id === "goods-overview" ? [
    context.filters.group.name,
    context.filters.belowPriceOnly ? "\u4EC5\u4E71\u4EF7\u5546\u54C1" : ""
  ] : [context.subject.goods?.name ?? "", context.subject.goods?.id ?? ""];
  const parts = [REPORT_NAME16, table.title, ...subject].map(cleanFilePart12).filter((part, index, all) => part && all.indexOf(part) === index);
  return `${parts.join("_") || REPORT_NAME16}.csv`;
}
function cleanFilePart12(value) {
  return value.replace(/[\\/:*?"<>|]/g, "").trim();
}
function queryFailureMessage15(state13, code) {
  if (state13 === "authentication-required") return "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55 BI\u3002";
  if (state13 === "unsupported") {
    return code === "REPORT_TOO_LARGE" ? "\u5F53\u524D\u62A5\u8868\u6570\u636E\u91CF\u8D85\u8FC7\u63D2\u4EF6\u8BFB\u53D6\u4E0A\u9650\uFF0C\u8BF7\u7F29\u5C0F\u7B5B\u9009\u8303\u56F4\u540E\u91CD\u8BD5\u3002" : "\u5F53\u524D\u9875\u9762\u6761\u4EF6\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u3002";
  }
  if (code === "STALE_CONTEXT") return "\u9875\u9762\u7B5B\u9009\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C\u3002";
  return "\u4EF7\u683C\u76D1\u63A7\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
}

// packages/xs/bi/reports/team-channels.ts
var teamChannelTableTransformer = ({ response, snapshot, fileName }) => buildBiReportGenericTable(
  mapTeamChannels(response, teamChannelNames(snapshot.context)),
  fileName
);
function teamChannelNames(context) {
  const source = asBiReportRecord(
    context.channelNames
  );
  return normalizeTeamChannelNames(source);
}
function normalizeTeamChannelNames(value) {
  const source = asBiReportRecord(value);
  if (!source) return {};
  return Object.fromEntries(Object.entries(source).flatMap(([code, name]) => {
    const label = biReportText(name);
    return label ? [[code.toUpperCase(), label]] : [];
  }));
}
function buildTeamContextProbe(bridgeKey) {
  return `(() => {
  function record(value) {
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  }
  function text(value) {
    return String(value == null ? '' : value).trim();
  }
  function readChannelNames(value) {
    var source = record(value);
    var output = {};
    if (!source) return output;
    Object.keys(source).slice(0, 200).forEach(function(key) {
      var item = record(source[key]);
      var name = text(item && item.name);
      var itemValue = text(item && item.value);
      if (!name) return;
      output[key.toUpperCase()] = name;
      if (itemValue) output[itemValue.toUpperCase()] = name;
    });
    return output;
  }
  var bridge = window[${JSON.stringify(bridgeKey)}];
  var commonData = bridge && typeof bridge === 'object' ? bridge.commonData : null;
  var user = commonData && typeof commonData === 'object'
    ? commonData.currentUserInfo
    : null;
  return {
    memberId: user && user.memberId,
    nickName: user && user.nickName,
    channelNames: readChannelNames(commonData && commonData.COMMON_CHANNEL_MAP)
  };
})()`;
}
function mapTeamChannels(response, channelNames) {
  const payload = asBiReportRecord(response);
  if (!payload || !Array.isArray(payload.columnData)) return response;
  return {
    ...payload,
    columnData: payload.columnData.map((item) => {
      const row = asBiReportRecord(item);
      if (!row || row.platform == null) return item;
      const code = biReportText(row.platform);
      return {
        ...row,
        platform: code.toLowerCase() === "all" ? "\u5168\u6E20\u9053" : channelNames[code.toUpperCase()] ?? code
      };
    })
  };
}

// packages/xs/bi/reports/team-member-detail/index.ts
var biTeamMemberDetailEngine = createBiStandardReportModule({
  id: "team-member-detail",
  title: "\u56E2\u961F\u8BE6\u60C5",
  navigationTab: "\u56E2\u961F",
  match: ({ url }) => isBiTeamMemberDetailUrl(url),
  bridgeKey: "_teamMemberDetail",
  entity: {
    param: "memberId",
    label: "\u6210\u5458",
    displayParam: "memberName",
    directoryParam: "memberName",
    appendToDirectory: true
  },
  directory: ["\u56E2\u961F", "\u56E2\u961F\u8BE6\u60C5"]
});
var definition17 = biTeamMemberDetailEngine.definition;
var page4 = definition17.pages[0];
var standardCatalog5 = page4.catalog;
page4.catalog = (snapshot) => standardCatalog5(snapshot).map((table) => ({
  ...table,
  transform: teamChannelTableTransformer
}));
var standardRead3 = page4.adapter.read;
page4.adapter.read = async (runtime) => {
  const snapshot = await standardRead3(runtime);
  if (!snapshot) return null;
  const user = asBiReportRecord(await runtime.evaluate(TEAM_MEMBER_USER_PROBE, {
    timeoutMs: 5e3
  }));
  const memberId = biReportText(user?.memberId);
  const memberName = biReportText(user?.nickName);
  const myRoute = biMyPageFromUrl(runtime.url);
  return {
    ...snapshot,
    pageReadiness: snapshot.tabsState === "ready" && snapshot.filesState === "ready" && snapshot.context.companyName && memberId && memberName ? "ready" : "loading",
    activeTabKey: myRoute && snapshot.tabs.some((tab2) => tab2.key === myRoute.key) ? myRoute.key : snapshot.activeTabKey,
    context: {
      ...snapshot.context,
      channelNames: normalizeTeamChannelNames(user?.channelNames),
      commonQueryParams: {
        ...snapshot.context.commonQueryParams,
        ...memberId ? { memberId } : {},
        memberName
      }
    }
  };
};
var teamEntity = definition17.identities.entity;
definition17.identities.entity = (snapshot) => {
  const entity = teamEntity(snapshot);
  return isBiMyUrl(snapshot.url) ? { entity, section: "my" } : entity;
};
var teamTitle = definition17.presentation.title;
definition17.presentation.title = (snapshot) => isBiMyUrl(snapshot.url) ? "\u6211\u7684" : teamTitle(snapshot);
var teamDirectory = definition17.output.directory;
var teamFileName = definition17.output.fileName;
definition17.output.directory = (snapshot) => isBiMyUrl(snapshot.url) ? myDirectory(snapshot.context.companyName) : teamDirectory(snapshot);
definition17.output.fileName = (snapshot, table, file) => {
  const fileName = teamFileName(snapshot, table, file);
  return isBiMyUrl(snapshot.url) ? myFileName(fileName) : fileName;
};
var teamCache = definition17.identities.cache;
definition17.identities.cache = (snapshot, table, file) => {
  const cache = teamCache(snapshot, table, file);
  if (!cache || typeof cache !== "object" || Array.isArray(cache)) return cache;
  const channelNames = teamChannelNames(snapshot.context);
  if (!isBiMyUrl(snapshot.url)) return { ...cache, channelNames };
  const fileName = typeof cache.fileName === "string" ? cache.fileName : teamFileName(snapshot, table, file);
  return {
    ...cache,
    directory: [...myDirectory(snapshot.context.companyName)],
    fileName: myFileName(fileName),
    channelNames
  };
};
var biTeamMemberDetailPage = biTeamMemberDetailEngine.pages[0];
var BI_TEAM_MEMBER_DETAIL_EXPORT_CAPABILITY = biTeamMemberDetailEngine.definition.capability;
function myDirectory(companyName) {
  return ["BI", companyName, "\u6211\u7684\u9879\u76EE", "\u6211\u7684"];
}
function myFileName(fileName) {
  return fileName.replace(/^团队详情(?=_|\.csv$)/, "\u6211\u7684");
}
var TEAM_MEMBER_USER_PROBE = buildTeamContextProbe("_teamMemberDetail");

// packages/xs/bi/reports/team-overview/achievement-report.ts
var import_plugins12 = require("@dabi/plugins");
var TEAM_ACHIEVEMENT_REPORT_TABLE_KEY = "/team/getAchievementReport";
var TEAM_PERIOD_RULES = {
  td_zl_ljgl: { label: "\u94FE\u63A5\u7BA1\u7406", unsupported: ["year", "quarter"] },
  td_zl_dpgl: { label: "\u5E97\u94FA\u7BA1\u7406", unsupported: ["year", "quarter"] },
  td_zl_yjdb: { label: "\u4E1A\u7EE9\u5BF9\u6BD4", supported: ["month", "year"] },
  td_zl_cy: { label: "\u4E2A\u4EBA\u699C\u5355", unsupported: ["year"] },
  td_zl_lb: { label: "\u56E2\u961F\u699C\u5355", unsupported: ["year"] }
};
var ACHIEVEMENT_METRICS = [
  { prop: "gmv", label: "\u9500\u552E\u989D" },
  { prop: "netGmv", label: "\u51C0\u9500\u552E\u989D" },
  { prop: "profit", label: "\u5229\u6DA6" }
];
function configureTeamOverviewAchievementReport(engine) {
  const page5 = engine.definition.pages[0];
  const standardCatalog6 = page5.catalog;
  page5.catalog = (snapshot) => standardCatalog6(snapshot).map((table) => table.target?.tabKey === "td_zl_yjdb" ? { ...table, waitTimeoutMs: 12e4 } : table);
  const adapter = page5.adapter;
  const standardQuery = adapter.queryTable;
  adapter.queryTable = async (runtime, file) => {
    const response = await standardQuery(runtime, file);
    if (file.tableKey !== TEAM_ACHIEVEMENT_REPORT_TABLE_KEY) return response;
    const fixedColumns = await runtime.evaluate(TEAM_ACHIEVEMENT_COLUMNS_PROBE, {
      timeoutMs: 5e3
    }).catch(() => null);
    return { reportData: response, fixedColumns };
  };
  const pageModule = engine.pages[0];
  const capability = engine.definition.capability;
  const standardExport = pageModule.actions?.[capability];
  if (!standardExport) return;
  pageModule.actions = {
    ...pageModule.actions,
    [capability]: async (context) => {
      const payload = asBiReportRecord(context.payload);
      const resourceKey = biReportText(payload?.resourceKey);
      const rule = TEAM_PERIOD_RULES[resourceKey.replace(/^tab:/, "")];
      if (rule && !isSupportedPeriod(rule, await readTeamPeriod())) {
        return {
          status: "error",
          runId: `bi-team-achievement-period:${Date.now()}`,
          errorCode: "UNSUPPORTED_TEAM_PERIOD",
          message: unsupportedPeriodMessage(rule)
        };
      }
      return standardExport(context);
    }
  };
}
var teamOverviewAchievementTransformer = ({ response, snapshot, file, fileName }) => {
  const envelope = asBiReportRecord(response);
  const rows = orderedRows(envelope?.reportData);
  const fixedColumns = normalizeFixedColumns(envelope?.fixedColumns);
  const indicators = rows.flatMap((row) => Array.isArray(row.indicatorList) ? row.indicatorList : []).map(asBiReportRecord).filter((item) => item !== null);
  if (!rows.length || !fixedColumns.length || !indicators.length) return null;
  const query = {
    ...snapshot.context.commonQueryParams,
    ...file.queryParams
  };
  const periods = selectedPeriods(indicators, query, /* @__PURE__ */ new Date());
  if (!periods.length) return null;
  return buildBiReportGenericTable({
    columnInfo: [
      ...fixedColumns.map(({ label, prop }) => ({
        columnKey: prop,
        columnName: label,
        styleRule: fixedColumnStyle(label, prop)
      })),
      ...periods.flatMap((period) => ACHIEVEMENT_METRICS.map((metric) => ({
        columnKey: indicatorColumnKey(period.periodKey, metric.prop),
        columnName: `${period.label}-${metric.label}`,
        styleRule: { renderAttr: { formatType: "number" } }
      })))
    ],
    columnData: rows.map((row) => flattenRow(row, periods))
  }, fileName);
};
function orderedRows(value) {
  const source = asBiReportRecord(value);
  if (!source) return [];
  return Object.keys(source).filter((key) => /^\d+$/.test(key)).sort((left, right) => Number(left) - Number(right)).map((key) => asBiReportRecord(source[key])).filter((row) => row !== null);
}
function normalizeFixedColumns(value) {
  if (!Array.isArray(value)) return [];
  const seen = /* @__PURE__ */ new Set();
  return value.flatMap((item) => {
    const column = asBiReportRecord(item);
    const prop = biReportText(column?.prop);
    const label = biReportText(column?.label);
    if (!prop || !label || seen.has(prop)) return [];
    seen.add(prop);
    return [{ prop, label }];
  });
}
function selectedPeriods(indicators, query, now) {
  const dates = [...new Set(indicators.map((item) => biReportText(item.date)).filter((date8) => /^\d{4}-\d{2}-\d{2}$/.test(date8)))].sort();
  const timeType = biReportText(query.timeType).toLowerCase();
  const isYear = timeType.includes("year") || timeType === "\u5E74" || !timeType.includes("month") && new Set(dates.map((date8) => date8.slice(0, 7))).size > 1;
  const selected = biReportText(query.startDate ?? query.endDate ?? dates[0]);
  const selectedYear = /^\d{4}/.test(selected) ? selected.slice(0, 4) : dates[0]?.slice(0, 4);
  const selectedMonth = /^\d{4}-\d{2}/.test(selected) ? selected.slice(0, 7) : dates[0]?.slice(0, 7);
  if (!selectedYear || !selectedMonth) return [];
  const currentYear = String(now.getFullYear());
  const currentMonth = `${currentYear}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const currentDate = `${currentMonth}-${String(now.getDate()).padStart(2, "0")}`;
  const seen = /* @__PURE__ */ new Set();
  return dates.flatMap((date8) => {
    if (isYear && (!date8.startsWith(selectedYear) || selectedYear === currentYear && date8.slice(0, 7) > currentMonth)) return [];
    if (!isYear && (!date8.startsWith(selectedMonth) || selectedMonth === currentMonth && date8 > currentDate)) return [];
    const periodKey = isYear ? date8.slice(0, 7) : date8;
    if (seen.has(periodKey)) return [];
    seen.add(periodKey);
    const month4 = Number(date8.slice(5, 7));
    const day2 = Number(date8.slice(8, 10));
    return [{
      periodKey,
      label: isYear ? `${month4}\u6708` : `${month4}\u6708${day2}\u53F7`
    }];
  });
}
function flattenRow(row, periods) {
  const values = /* @__PURE__ */ new Map();
  if (Array.isArray(row.indicatorList)) {
    row.indicatorList.forEach((item) => {
      const indicator = asBiReportRecord(item);
      const date8 = biReportText(indicator?.date);
      if (indicator && date8) {
        values.set(date8, indicator);
        values.set(date8.slice(0, 7), indicator);
      }
    });
  }
  return {
    ...row,
    ...Object.fromEntries(periods.flatMap((period) => ACHIEVEMENT_METRICS.map((metric) => [
      indicatorColumnKey(period.periodKey, metric.prop),
      values.get(period.periodKey)?.[metric.prop] ?? null
    ])))
  };
}
function indicatorColumnKey(periodKey, metricProp) {
  return `indicator_${periodKey.replaceAll("-", "_")}_${metricProp}`;
}
function fixedColumnStyle(label, prop) {
  if (/name|time|url|path/i.test(prop)) return { renderType: "text" };
  if (label.includes("\u7387")) return { renderType: "percent" };
  return { renderAttr: { formatType: "number" } };
}
function isSupportedPeriod(rule, timeType) {
  if (rule.supported) return rule.supported.includes(timeType);
  return !rule.unsupported?.includes(timeType);
}
function unsupportedPeriodMessage(rule) {
  if (rule.supported) {
    return `${rule.label}\u4EC5\u652F\u6301\u6708\u6216\u5E74\u7EF4\u5EA6\uFF0C\u8BF7\u5148\u5207\u6362\u65F6\u95F4\u540E\u91CD\u8BD5\u3002`;
  }
  const periods = rule.unsupported?.includes("quarter") ? "\u5E74\u6216\u5B63" : "\u5E74";
  return `${rule.label}\u4E0D\u652F\u6301${periods}\u7EF4\u5EA6\uFF0C\u8BF7\u5148\u5207\u6362\u65F6\u95F4\u540E\u91CD\u8BD5\u3002`;
}
async function readTeamPeriod() {
  const period = asBiReportRecord(await (0, import_plugins12.evalPage)(TEAM_ACHIEVEMENT_PERIOD_PROBE, {
    timeoutMs: 5e3
  }).catch(() => null));
  const timeType = biReportText(period?.timeType).toLowerCase();
  if (timeType === "\u6708") return "month";
  if (timeType === "\u5E74") return "year";
  if (timeType === "\u5B63" || timeType === "\u5B63\u5EA6") return "quarter";
  return timeType;
}
var TEAM_ACHIEVEMENT_PERIOD_PROBE = `(() => {
  const bridge = window._teamOverview;
  const params = bridge && typeof bridge === 'object'
    ? bridge.commonQueryParams
    : null;
  if (!params || typeof params !== 'object') return null;
  return { __teamAchievementPeriod: true, timeType: params.timeType };
})()`;
var TEAM_ACHIEVEMENT_COLUMNS_PROBE = `(() => {
  const bridge = window._teamOverview;
  const files = bridge && typeof bridge === 'object' ? bridge.files : null;
  if (!Array.isArray(files)) return null;
  const file = files.find((item) => (
    item && typeof item === 'object' &&
    item.tableKey === '/team/getAchievementReport'
  ));
  if (!file || !Array.isArray(file.fixedColumns)) return null;
  return file.fixedColumns.map((column) => ({
    label: column && column.label,
    prop: column && column.prop
  }));
})()`;

// packages/xs/bi/reports/team-overview/named-views.ts
var teamOverviewNamedViewsTransformer = ({ response, fileName }) => {
  const source = asBiReportRecord(response);
  if (!source) return null;
  const sections = Object.keys(source).filter((key) => /^\d+$/.test(key)).sort((left, right) => Number(left) - Number(right)).map((key) => {
    const view = asBiReportRecord(source[key]);
    const title = biReportText(view?.name);
    const built = buildBiReportGenericTable(view, fileName);
    return title && built ? { title, built } : null;
  });
  if (!sections.length || sections.some((section) => section === null)) return null;
  return mergeNamedViews(
    fileName,
    sections
  );
};
function mergeNamedViews(fileName, sections) {
  const width = Math.max(...sections.map((section) => section.built.table.columns.length));
  const columns = Array.from({ length: width }, (_, index) => ({
    key: `c${index}`,
    header: "",
    format: "text"
  }));
  const rows = [];
  sections.forEach((section, index) => {
    if (index) rows.push(sectionRow3(columns, []));
    rows.push(sectionRow3(columns, [`\u3010${section.title}\u3011`]));
    rows.push(sectionRow3(columns, section.built.table.columns.map((column) => column.header)));
    section.built.table.rows.forEach((row) => rows.push(sectionRow3(
      columns,
      section.built.table.columns.map((column) => displayCell3(row[column.key], column))
    )));
  });
  return {
    table: { fileName, columns, rows },
    rowCount: sections.reduce((total, section) => total + section.built.rowCount, 0)
  };
}
function sectionRow3(columns, values) {
  return Object.fromEntries(columns.map((column, index) => [
    column.key,
    index < values.length ? values[index] : ""
  ]));
}
function displayCell3(value, column) {
  if (typeof value !== "number" || !Number.isFinite(value)) return value;
  const decimals = column.decimals ?? 2;
  if (column.format === "percent") return `${(value * 100).toFixed(decimals)}%`;
  if (column.format === "integer") return value.toFixed(0);
  if (column.format === "number") return value.toFixed(decimals);
  return value;
}

// packages/xs/bi/reports/team-overview/index.ts
var biTeamOverviewEngine = createBiStandardReportModule({
  id: "team-overview",
  title: "\u56E2\u961F\u603B\u89C8",
  navigationTab: "\u56E2\u961F",
  match: ({ url }) => isBiTeamOverviewUrl(url),
  bridgeKey: "_teamOverview",
  exportByTableKey: {
    TeamDataOverViewVo: teamOverviewNamedViewsTransformer,
    TeamDataOverViewDeptVo: teamOverviewNamedViewsTransformer,
    TeamDataOverViewLinkVo: teamChannelTableTransformer,
    TeamDataOverViewShopVo: teamChannelTableTransformer,
    [TEAM_ACHIEVEMENT_REPORT_TABLE_KEY]: teamOverviewAchievementTransformer
  },
  directory: ["\u56E2\u961F", "\u56E2\u961F\u603B\u89C8"]
});
configureTeamOverviewChannels();
configureTeamOverviewAchievementReport(biTeamOverviewEngine);
var biTeamOverviewPage = biTeamOverviewEngine.pages[0];
var BI_TEAM_OVERVIEW_EXPORT_CAPABILITY = biTeamOverviewEngine.definition.capability;
function configureTeamOverviewChannels() {
  const definition18 = biTeamOverviewEngine.definition;
  const page5 = definition18.pages[0];
  const standardRead4 = page5.adapter.read;
  page5.adapter.read = async (runtime) => {
    const snapshot = await standardRead4(runtime);
    if (!snapshot) return null;
    const context = asBiReportRecord(await runtime.evaluate(
      TEAM_OVERVIEW_CONTEXT_PROBE,
      { timeoutMs: 5e3 }
    ).catch(() => null));
    return {
      ...snapshot,
      context: {
        ...snapshot.context,
        channelNames: normalizeTeamChannelNames(context?.channelNames)
      }
    };
  };
}
var TEAM_OVERVIEW_CONTEXT_PROBE = buildTeamContextProbe("_teamOverview");

// packages/xs/bi/title-optimize/model.ts
var BI_TITLE_OPTIMIZE_MODULE = "title-optimize";
var BI_TITLE_OPTIMIZE_TITLE = "\u6807\u9898\u4F18\u5316\u5206\u6790";
var BI_TITLE_OPTIMIZE_ANALYSIS_ACTION_ID = "bi-title-optimize-analysis";
var BI_TITLE_OPTIMIZE_ANALYSIS_LABEL = "\u5206\u6790\u4E00\u4E0B\u5F53\u524D\u5546\u54C1\u7684\u6807\u9898\u4F18\u5316\u6570\u636E";
function biTitleOptimizeDatasetKey(data) {
  const query = data.queryParams;
  return JSON.stringify({
    module: BI_TITLE_OPTIMIZE_MODULE,
    platform: keyPart5(query?.platform),
    shopId: keyPart5(query?.shopId),
    fullCateId: keyPart5(query?.fullCateId)
  });
}
function biTitleOptimizeScopeKey(data) {
  return `bi:title-optimize:${stableHash7(biTitleOptimizeDatasetKey(data))}`;
}
function biTitleOptimizeHasStreamContext(data) {
  const filter = data.filter;
  return data.pageState === "title-optimize" && data.pageDataState === "ready-with-data" && Boolean(
    keyPart5(data.apiBase) && keyPart5(filter.platform) && keyPart5(filter.shopId) && keyPart5(filter.fullCateId)
  );
}
function biTitleOptimizeIsAnalyzable(data) {
  return biTitleOptimizeHasStreamContext(data) && biTitleOptimizeHasGoodsName(data) && Boolean(normalizeStreamQueryParams5(data.queryParams));
}
function biTitleOptimizeIsInitialLoading(data) {
  return data.pageState === "title-optimize" && data.pageDataState === "filter-loading";
}
function biTitleOptimizeIsPanelOpenable(data) {
  return biTitleOptimizeIsInitialLoading(data) || biTitleOptimizeHasStreamContext(data);
}
function biTitleOptimizeHasGoodsName(data) {
  return Boolean(keyPart5(data.filter.goodsName));
}
function biTitleOptimizeFilterLabel(data) {
  return biTitleOptimizeFilterText(data.filter);
}
function biTitleOptimizeFilterText(filter) {
  return [
    filter.shopName || filter.shopId || "\u5E97\u94FA\u672A\u8BC6\u522B",
    filter.goodsName || "\u5546\u54C1\u672A\u9009\u62E9"
  ].join(" \xB7 ");
}
function biTitleOptimizeModuleTitle(_data) {
  return BI_TITLE_OPTIMIZE_TITLE;
}
function keyPart5(value) {
  return value == null ? "" : String(value).trim();
}
function normalizeStreamQueryParams5(query) {
  const shopId = keyPart5(query?.shopId);
  const fullCateId = keyPart5(query?.fullCateId);
  if (!shopId || !fullCateId) return null;
  return {
    platform: keyPart5(query?.platform) || void 0,
    shopId,
    fullCateId
  };
}
function stableHash7(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

// packages/xs/bi/title-optimize/normalize.ts
function emptyBiTitleOptimizePayload(input) {
  const filter = normalizeTitleOptimizeFilter(input.filter);
  const queryParams = normalizeTitleOptimizeQueryParams(input.queryParams);
  return {
    url: input.url,
    pageTitle: input.title,
    capturedAt: (/* @__PURE__ */ new Date()).toISOString(),
    apiBase: text31(input.apiBase) || void 0,
    pageState: "title-optimize",
    pageDataState: normalizePageDataState7(input.pageDataState, filter),
    filter,
    queryParams,
    diagnostics: input.diagnostics
  };
}
function narrowBiTitleOptimizeProbeResult(value) {
  const record20 = asRecord14(value);
  const filter = normalizeTitleOptimizeFilter({
    platform: text31(record20?.platform),
    platformLabel: text31(record20?.platformLabel),
    shopId: text31(record20?.shopId),
    shopName: text31(record20?.shopName),
    goodsId: text31(record20?.goodsId),
    goodsName: text31(record20?.goodsName),
    fullCateId: text31(record20?.fullCateId),
    categoryName: text31(record20?.categoryName),
    timeLabel: text31(record20?.timeLabel),
    dateRange: asDateRange3(record20?.dateRange)
  });
  const queryParams = normalizeTitleOptimizeQueryParams(asRecord14(record20?.queryParams) ?? void 0);
  return {
    pageDataState: normalizePageDataState7(text31(record20?.pageDataState), filter),
    pageTitle: text31(record20?.pageTitle) || void 0,
    apiBase: text31(record20?.apiBase) || void 0,
    filter,
    queryParams,
    diagnostics: Array.isArray(record20?.diagnostics) ? record20.diagnostics.map(text31).filter(Boolean) : void 0
  };
}
function normalizeTitleOptimizeQueryParams(input) {
  const queryParams = {
    platform: normalizePlatform4(text31(input?.platform)) || void 0,
    shopId: text31(input?.shopId) || void 0,
    fullCateId: text31(input?.fullCateId) || void 0
  };
  return Object.values(queryParams).some(Boolean) ? queryParams : void 0;
}
function normalizeTitleOptimizeFilter(input) {
  const platform = normalizePlatform4(text31(input?.platform));
  const platformLabel3 = text31(input?.platformLabel) || platformLabelFor3(platform);
  const dateRange = asDateRange3(input?.dateRange);
  return {
    platform,
    platformLabel: platformLabel3,
    shopId: text31(input?.shopId) || void 0,
    shopName: text31(input?.shopName),
    goodsId: text31(input?.goodsId) || void 0,
    goodsName: text31(input?.goodsName),
    fullCateId: text31(input?.fullCateId) || void 0,
    categoryName: text31(input?.categoryName),
    timeLabel: text31(input?.timeLabel) || formatDateRange3(dateRange),
    dateRange
  };
}
function normalizePageDataState7(value, filter) {
  const raw = text31(value);
  if (raw === "filter-loading" || raw === "ready-with-data" || raw === "unknown") return raw;
  if (!filter.platform || !filter.shopId || !filter.fullCateId) return "filter-loading";
  return "unknown";
}
function normalizePlatform4(value) {
  const raw = value.trim();
  const upper = raw.toUpperCase();
  if (upper === "\u6DD8\u7CFB" || upper === "\u6DD8\u5B9D" || upper === "\u5929\u732B" || upper === "TB" || upper === "TMALL") return "TX";
  if (upper === "\u6296\u97F3" || upper === "DOUYIN") return "DY";
  return upper || raw;
}
function platformLabelFor3(platform) {
  if (platform === "TX") return "\u6DD8\u7CFB";
  if (platform === "DY") return "\u6296\u97F3";
  return platform;
}
function asDateRange3(value) {
  const record20 = asRecord14(value);
  if (!record20) return void 0;
  const start = text31(record20.start);
  const end = text31(record20.end);
  if (!start && !end) return void 0;
  return { start: start || void 0, end: end || void 0 };
}
function formatDateRange3(range) {
  if (!range?.start && !range?.end) return "";
  return [range.start ?? "", range.end ?? ""].filter(Boolean).join("~");
}
function text31(value) {
  return value == null ? "" : String(value).trim();
}
function asRecord14(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

// packages/xs/bi/title-optimize/probe.ts
var BI_TITLE_OPTIMIZE_PROBE_JS = `(function(){
  try {
    var pageTitle = (document.title || 'BI \u7CFB\u7EDF').slice(0, 120);
    function cleanText(value) {
      return String(value == null ? '' : value).replace(/\\s+/g, ' ').trim();
    }
    function asRecord(value) {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    }
    function cloneDateRange(value) {
      var range = asRecord(value);
      if (!range) return undefined;
      var start = cleanText(range.start);
      var end = cleanText(range.end);
      if (!start && !end) return undefined;
      return { start: start || undefined, end: end || undefined };
    }
    function normalizePlatform(raw, label) {
      var value = cleanText(raw);
      var upper = value.toUpperCase();
      if (upper === '\u6DD8\u7CFB' || upper === '\u6DD8\u5B9D' || upper === '\u5929\u732B' || upper === 'TB' || upper === 'TMALL') value = 'TX';
      else if (upper === '\u6296\u97F3' || upper === 'DOUYIN') value = 'DY';
      else value = upper || value;
      return {
        platform: value,
        platformLabel: cleanText(label) || (value === 'TX' ? '\u6DD8\u7CFB' : value === 'DY' ? '\u6296\u97F3' : value)
      };
    }
    function readContext() {
      var bridge = window.__BI_TITLE_OPTIMIZE__;
      if (!bridge) return null;
      if (typeof bridge.getContext === 'function') return asRecord(bridge.getContext());
      return asRecord(bridge);
    }

    var context = readContext();
    if (!context) {
      return {
        pageDataState: 'filter-loading',
        pageTitle: pageTitle,
        diagnostics: ['\u672A\u8BFB\u53D6\u5230 BI \u9875\u9762\u53C2\u6570']
      };
    }

    var filter = asRecord(context.filter) || {};
    var query = asRecord(context.queryParams) || {};
    var apiBase = cleanText(window.__BI_API_BASE__);
    var platform = normalizePlatform(filter.platform || query.platform, filter.platformLabel);
    var shopId = cleanText(filter.shopId || query.shopId);
    var shopName = cleanText(filter.shopName || query.shopName);
    var goodsId = cleanText(filter.goodsId || query.goodsId);
    var goodsName = cleanText(filter.goodsName || query.goodsName);
    var fullCateId = cleanText(filter.fullCateId || query.fullCateId);
    var categoryName = cleanText(filter.categoryName || query.category);
    var timeLabel = cleanText(filter.timeLabel);
    var dateRange = cloneDateRange(filter.dateRange);
    var missing = [];
    if (!apiBase) missing.push('apiBase');
    if (!platform.platform) missing.push('platform');
    if (!shopId) missing.push('shopId');
    if (!fullCateId) missing.push('fullCateId');

    var loading = context.loading === true || context.ready === false || missing.length > 0;
    return {
      pageDataState: loading ? 'filter-loading' : 'ready-with-data',
      pageTitle: pageTitle,
      apiBase: apiBase,
      platform: platform.platform,
      platformLabel: platform.platformLabel,
      shopId: shopId,
      shopName: shopName,
      goodsId: goodsId,
      goodsName: goodsName,
      fullCateId: fullCateId,
      categoryName: categoryName,
      timeLabel: timeLabel,
      dateRange: dateRange,
      queryParams: {
        platform: cleanText(query.platform) || undefined,
        shopId: cleanText(query.shopId) || undefined,
        fullCateId: cleanText(query.fullCateId) || undefined
      },
      diagnostics: missing.length ? ['BI \u9875\u9762\u53C2\u6570\u672A\u5B8C\u6574\u6302\u8F7D: ' + missing.join(', ')] : undefined
    };
  } catch (err) {
    return { pageDataState: 'unknown', pageTitle: document.title || 'BI \u7CFB\u7EDF', diagnostics: ['\u9875\u9762\u72B6\u6001\u8BFB\u53D6\u5931\u8D25'] };
  }
})()`;

// packages/xs/bi/title-optimize/viewmodel.ts
function biTitleOptimizePendingWelcome() {
  return "\u5F53\u524D\u5546\u54C1\u4E3A\u7A7A\uFF0C\u8BF7\u5148\u9009\u62E9\u5177\u4F53\u5546\u54C1\u3002";
}
function biTitleOptimizeViewModel(payload, url, sourceTitle) {
  const data = payload.data;
  const filterLabel = biTitleOptimizeFilterLabel(data);
  const analyzable = biTitleOptimizeIsAnalyzable(data);
  const initialLoading = biTitleOptimizeIsInitialLoading(data);
  const pendingMessage = biTitleOptimizePendingWelcome();
  return {
    schemaVersion: 1,
    ...initialLoading ? { contentState: "loading" } : {},
    site: "generic",
    platform: "third-party-data",
    module: `bi.${BI_TITLE_OPTIMIZE_MODULE}`,
    pageType: "report",
    identity: {
      key: `bi:${BI_TITLE_OPTIMIZE_MODULE}`,
      stableKey: biTitleOptimizeScopeKey(data),
      displayKey: BI_TITLE_OPTIMIZE_TITLE,
      sourceUrl: url,
      sourceTitle,
      entityType: "report",
      entityId: BI_TITLE_OPTIMIZE_MODULE
    },
    scope: { entityKey: `bi:${BI_TITLE_OPTIMIZE_MODULE}`, datasetKey: biTitleOptimizeDatasetKey(data), cacheKey: biTitleOptimizeScopeKey(data) },
    refreshPolicy: defaultRefreshPolicy(),
    resources: [],
    card: {
      title: BI_SYSTEM_DISPLAY_NAME,
      info: info(biTitleOptimizeModuleTitle(data), [
        data.filter.shopName || data.filter.shopId || "\u5E97\u94FA\u672A\u8BC6\u522B",
        data.filter.goodsName || "\u5546\u54C1\u672A\u9009\u62E9"
      ]),
      sections: analyzable || initialLoading ? [] : [statusSection("bi-title-optimize-pending", "\u6682\u4E0D\u53EF\u5206\u6790", pendingMessage, "warning")]
    },
    suggestions: analyzable ? [{
      id: BI_TITLE_OPTIMIZE_ANALYSIS_ACTION_ID,
      type: "managed-analysis",
      label: BI_TITLE_OPTIMIZE_ANALYSIS_LABEL,
      prompt: BI_TITLE_OPTIMIZE_ANALYSIS_LABEL
    }] : [],
    references: [],
    message: analyzable ? `\u5DF2\u8BFB\u53D6\u5F53\u524D${BI_TITLE_OPTIMIZE_TITLE}\u9875\uFF1A${filterLabel}\u3002\u53EF\u4EE5\u76F4\u63A5\u8BA9\u8FBE\u6BD4\u5206\u6790\u5F53\u524D\u5546\u54C1\u7684\u6807\u9898\u4F18\u5316\u6570\u636E\u3002` : initialLoading ? void 0 : pendingMessage,
    diagnostics: diagnostics(data.diagnostics)
  };
}
function buildBiTitleOptimizeViewModel(input) {
  return biTitleOptimizeViewModel(input.payload, input.url, input.title);
}

// packages/xs/bi/title-optimize/index.ts
var biTitleOptimizePage = createBiPageModule({
  id: "builtin:bi-title-optimize",
  conversationPage: "title-optimize",
  match: (context) => isBiTitleOptimizeUrl(context.url),
  async read(context) {
    const probe = await readBiPageProbe(context, BI_TITLE_OPTIMIZE_PROBE_JS, narrowBiTitleOptimizeProbeResult);
    return emptyBiTitleOptimizePayload({
      url: context.url,
      title: probe.pageTitle || context.title,
      pageDataState: probe.pageDataState,
      apiBase: probe.apiBase,
      filter: probe.filter,
      queryParams: probe.queryParams,
      diagnostics: probe.diagnostics
    });
  },
  viewModel(data, context) {
    return buildBiTitleOptimizeViewModel({
      payload: { data },
      url: context.url,
      title: context.title
    });
  },
  readiness: {
    isReady: biTitleOptimizeIsAnalyzable,
    canKeepPending: biTitleOptimizeIsPanelOpenable
  }
});

// packages/xs/bi/index.ts
var biPlatformPackage = {
  manifest: biPlatformManifest,
  pages: [
    biChannelOverviewPage,
    biChannelDetailPage,
    biChannelAnalysisNewPage,
    biProductOverviewPage,
    biProductPanoramaPage,
    biProductOperationPage,
    biProductStockPage,
    biHpOverviewPage,
    biHpPanoramaPage,
    biTeamOverviewPage,
    biTeamMemberDetailPage,
    biProductDevelopmentPage,
    biTitleOptimizePage,
    biDemandTrendPage,
    biMarketCapPage,
    biMarketCompetitionPage,
    biMarketCompetitionDailyPage,
    biMarketInsightPage,
    biMarketRankingPage,
    biEvaluationPage,
    biCategoryLayoutPage,
    biMultiChannelPromotionPage,
    biMultiChannelSelectionPage,
    biPriceSegmentAnalysisPage,
    biSelectionAnalysisPage,
    biNewMonitoringPage,
    biPriceMonitoringPage,
    biOrderInquiryPage,
    biExplosiveBuildDetailPage,
    biSimilarAnalysisDetailPage,
    biClientManageOpenSeaPage,
    biProjectBoardManagedStoresPage,
    biBoundaryExplorePopularPage
  ].map(withBiPageLoading),
  canOpenSidePanel({ url }) {
    const context = { url, tabId: null };
    const page5 = this.pages.find((candidate) => candidate.match(context));
    if (page5) return { openable: true };
    return biMarketRankingPendingOpenability(url);
  },
  resolveSidePanelNavigation({ previousUrl, url }) {
    return resolveBiSidePanelNavigation(previousUrl, url);
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  biBoundaryExplorePopularPage,
  biCategoryLayoutPage,
  biChannelAnalysisNewPage,
  biChannelAnalysisPage,
  biChannelOverviewPage,
  biClientManageOpenSeaPage,
  biDemandTrendPage,
  biEvaluationPage,
  biExplosiveBuildDetailPage,
  biHpOverviewPage,
  biHpPanoramaPage,
  biMarketCapPage,
  biMarketCompetitionDailyPage,
  biMarketCompetitionPage,
  biMarketInsightPage,
  biMarketRankingPage,
  biMultiChannelPromotionPage,
  biMultiChannelSelectionPage,
  biNewMonitoringPage,
  biOrderInquiryPage,
  biPlatformPackage,
  biPriceMonitoringPage,
  biPriceSegmentAnalysisPage,
  biProductDevelopmentPage,
  biProductOperationPage,
  biProductOverviewPage,
  biProductPanoramaPage,
  biProductStockPage,
  biProjectBoardManagedStoresPage,
  biSelectionAnalysisPage,
  biSimilarAnalysisDetailPage,
  biTeamMemberDetailPage,
  biTeamOverviewPage,
  biTitleOptimizePage
});
