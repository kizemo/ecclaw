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

// packages/tx/dmp/index.ts
var dmp_exports = {};
__export(dmp_exports, {
  dmpAudiencePage: () => dmpAudiencePage,
  dmpCategoryInsightPage: () => dmpCategoryInsightPage,
  dmpCompeteDetectPage: () => dmpCompeteDetectPage,
  dmpCompetePage: () => dmpCompetePage,
  dmpGrowupPathPage: () => dmpGrowupPathPage,
  dmpHomePage: () => dmpHomePage,
  dmpMarketRankPage: () => dmpMarketRankPage,
  dmpPlatformPackage: () => dmpPlatformPackage,
  dmpShopInsightPage: () => dmpShopInsightPage
});
module.exports = __toCommonJS(dmp_exports);

// packages/tx/shared/data-query-scene.ts
var SceneError = class extends Error {
  constructor(code, message) {
    super(`${code}: ${message}`);
    this.code = code;
  }
};
function accessExpression(url) {
  return `(async () => {
    if (/rgv587|punish|captcha/i.test(location.href)) throw new Error('RISK_CONTROL: \u8BF7\u5728\u5F53\u524D\u5E73\u53F0\u5B8C\u6210\u4EBA\u5DE5\u9A8C\u8BC1');
    if (location.origin !== new URL(${JSON.stringify(url)}).origin || /^\\/(?:custom\\/login\\.htm|login\\.html)$/i.test(location.pathname) || /(?:^#!?\\/|^#\\/?)login(?:\\/|$)/i.test(location.hash)) throw new Error('LOGIN_REQUIRED: \u8BF7\u5728\u5F53\u524D\u5E73\u53F0\u5B8C\u6210\u767B\u5F55');
    return true;
  })()`;
}
function loginExpression(url) {
  return `(() => {
    if (/rgv587|punish|captcha/i.test(location.href)) return 'risk';
    return location.origin === 'https://login.taobao.com' || location.origin === 'https://havanalogin.taobao.com'
      || (location.origin === 'https://sycm.taobao.com' && location.pathname === '/custom/login.htm')
      || (location.origin === new URL(${JSON.stringify(url)}).origin && /login/i.test(location.pathname + location.hash));
  })()`;
}
function pageIdentityExpression(url, read3, waitMs) {
  return `(async () => {
    const deadline = Date.now() + ${Math.max(0, waitMs)};
    const text = v => typeof v === 'string' || typeof v === 'number' ? String(v).trim() : '';
    const id = v => /^[1-9][0-9]*$/.test(text(v)) ? text(v) : '';
    const config = key => {
      try { const m = window.seajs?.require?.('magix'); return (m?.default || m)?.config?.(key); } catch { return undefined; }
    };
    do {
      await (${accessExpression(url)});
      let loginUserId = '', sellerNick = '', shopName = '', accountNick = '';
      const ready = (() => { ${read3} })();
      if (ready) return { origin: location.origin, documentId: performance.timeOrigin, loginUserId, sellerNick, shopName, accountNick };
      if (Date.now() >= deadline) break;
      await new Promise(resolve => setTimeout(resolve, 200));
    } while (true);
    throw new Error('ACCOUNT_IDENTITY_UNCONFIRMED: \u5F53\u524D\u5E73\u53F0\u8D26\u53F7\u4FE1\u606F\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u7B49\u5F85\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5');
  })()`;
}
function merchantQueryScene(url, read3, details) {
  return {
    url,
    loginUrl: url,
    loginExpression: loginExpression(url),
    async prepare(context) {
      const expression2 = (waitMs) => pageIdentityExpression(url, read3, waitMs);
      const page2 = await context.evaluate(expression2(Math.min(2e4, Math.max(0, context.timeoutMs - 1e3))));
      let actor = context.identity ?? (page2.loginUserId && page2.sellerNick ? { loginUserId: page2.loginUserId, sellerNick: page2.sellerNick } : void 0);
      if (!actor) actor = workbenchIdentity(await context.readDocument("https://myseller.taobao.com/home.htm"));
      const shop = details ? await context.evaluate(details(Math.max(1, context.timeoutMs - 1e3))) : void 0;
      const identity5 = confirmSceneIdentity({ ...page2, ...shop }, actor);
      return { identity: identity5, guardExpression: `(async () => {
        const current = await (${expression2(0)});
        if (['origin', 'documentId', 'loginUserId', 'sellerNick', 'shopName', 'accountNick'].some(key => current[key] !== ${JSON.stringify(page2)}[key])) throw new Error('TARGET_IDENTITY_CHANGED: \u5F53\u524D\u5E73\u53F0\u8D26\u53F7\u6216\u9875\u9762\u5DF2\u53D8\u5316\uFF0C\u5DF2\u505C\u6B62\u53D6\u6570');
        return true;
      })()` };
    }
  };
}
function workbenchIdentity(document2) {
  const url = new URL(document2.url);
  if (/rgv587|punish|captcha/i.test(url.href)) throw new SceneError("RISK_CONTROL", "\u8D26\u53F7\u6838\u5BF9\u9047\u5230\u98CE\u63A7\uFF0C\u8BF7\u5728\u6D4F\u89C8\u5668\u5B8C\u6210\u4EBA\u5DE5\u9A8C\u8BC1");
  if (url.origin !== "https://myseller.taobao.com" || /login/i.test(url.pathname)) throw new SceneError("LOGIN_REQUIRED", "\u8BF7\u5728\u5F53\u524D\u5E73\u53F0\u5B8C\u6210\u767B\u5F55");
  if (document2.status !== 200) throw new SceneError("ACCOUNT_IDENTITY_UNCONFIRMED", "\u8D26\u53F7\u6838\u5BF9\u9875\u9762\u8BFB\u53D6\u5931\u8D25");
  const user = /window\.QN_WORKBENCH_CFG\s*=\s*\{\s*user\s*:\s*\{([\s\S]*?)\}/.exec(document2.body)?.[1];
  const loginUserId = user && /\buserid\s*:\s*"([1-9][0-9]*)"/.exec(user)?.[1];
  const nickLiteral = user && /\bnick\s*:\s*("(?:[^"\\]|\\.)*")/.exec(user)?.[1];
  let sellerNick = "";
  try {
    sellerNick = nickLiteral ? JSON.parse(nickLiteral) : "";
  } catch {
  }
  if (!loginUserId || !sellerNick) throw new SceneError("ACCOUNT_IDENTITY_UNCONFIRMED", "\u672A\u80FD\u8BFB\u53D6\u5F53\u524D\u767B\u5F55\u7528\u6237\uFF0C\u5DF2\u505C\u6B62\u53D6\u6570");
  return { loginUserId, sellerNick };
}
function confirmSceneIdentity(page2, actor) {
  if (!page2.loginUserId && !page2.sellerNick) throw new SceneError("ACCOUNT_IDENTITY_UNCONFIRMED", "\u672A\u80FD\u786E\u8BA4\u5F53\u524D\u5E73\u53F0\u767B\u5F55\u8D26\u53F7\uFF0C\u5DF2\u505C\u6B62\u53D6\u6570");
  if (page2.loginUserId && page2.loginUserId !== actor.loginUserId || page2.sellerNick && page2.sellerNick !== actor.sellerNick) {
    throw new SceneError("ACCOUNT_MISMATCH", "\u5F53\u524D\u5E73\u53F0\u8D26\u53F7\u4E0E\u5171\u4EAB\u767B\u5F55\u73AF\u5883\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u505C\u6B62\u53D6\u6570");
  }
  return {
    origin: page2.origin,
    documentId: page2.documentId,
    loginUserId: actor.loginUserId,
    sellerNick: actor.sellerNick,
    shopName: page2.shopName || actor.shopName || ""
  };
}

// packages/tx/dmp/query-scene.ts
var queryScene = merchantQueryScene("https://dmp.taobao.com", `
  const user = (config('dmp-new.user') || config('mx.user'))?.loginUser;
  loginUserId = id(user?.operId); sellerNick = text(user?.operName); shopName = text(user?.nickname);
  return !!loginUserId && !!(sellerNick || shopName);
`);

// packages/tx/dmp/data-queries/compete-item-client.ts
function createCompeteItemClient() {
  const token = document.cookie.split(/;\s*/).find((value) => value.startsWith("_tb_token_="))?.slice("_tb_token_=".length);
  const dmpWindow = window;
  const magixModule = dmpWindow.seajs?.require?.("magix");
  const magix = magixModule?.default || magixModule || dmpWindow.Magix;
  const user = magix?.config?.("dmp-new.user") || magix?.config?.("mx.user");
  const csrfId = user?.csrfId || user?.accessInfo?.csrfId;
  if (!token || !csrfId) throw new Error("\u8BF7\u5148\u767B\u5F55\u8FBE\u6469\u76D8\uFF0C\u7B49\u5F85\u8D26\u53F7\u4FE1\u606F\u52A0\u8F7D\u5B8C\u6210\u540E\u518D\u67E5\u8BE2\u3002");
  let previousRequest;
  async function request(path, options = {}) {
    if (previousRequest !== void 0) {
      const wait4 = 800 + Math.random() * 600 - (Date.now() - previousRequest);
      if (wait4 > 0) await new Promise((resolve) => window.setTimeout(resolve, wait4));
    }
    const query = new URLSearchParams({ bizCode: "dmp", _tb_token_: token, _csrf: csrfId, csrfId, ...options.query });
    const init = { credentials: "include" };
    if (options.body) {
      init.method = "POST";
      if (options.body instanceof URLSearchParams) {
        init.body = options.body;
      } else {
        init.headers = { "content-type": "application/json" };
        init.body = JSON.stringify(options.body);
      }
    }
    previousRequest = Date.now();
    let body;
    try {
      const response = await fetch(`https://dmp.advgateway.taobao.com${path}?${query}`, init);
      if (!response.ok) throw new Error();
      body = await response.json();
    } catch {
      throw new Error("\u6682\u65F6\u65E0\u6CD5\u83B7\u53D6\u8FBE\u6469\u76D8\u6570\u636E\u3002");
    }
    if (body?.info?.ok !== true || !body.data || typeof body.data !== "object") {
      throw new Error("\u8FBE\u6469\u76D8\u672A\u8FD4\u56DE\u6709\u6548\u6570\u636E\u3002");
    }
    return body.data;
  }
  async function candidates(selfItemId) {
    const pageSize = 100;
    const { pager, list } = await request("/api/competition/monitor/list", {
      query: { competitionType: "2", entityId: selfItemId, page: "1", pageSize: String(pageSize) }
    });
    if (pager?.currentPage !== 1 || pager.pageSize !== pageSize || !Number.isSafeInteger(pager.total) || !Array.isArray(list) || list.length !== Math.min(pager.total, pageSize)) {
      throw new Error("\u5DF2\u5173\u6CE8\u7ADE\u54C1\u5217\u8868\u672A\u80FD\u5B8C\u6574\u83B7\u53D6\uFF0C\u8BF7\u7A0D\u540E\u518D\u67E5\u3002");
    }
    const candidatesById = /* @__PURE__ */ new Map();
    for (const row3 of list) {
      const id = row3?.competitorInfo?.item_id;
      const itemId2 = typeof id === "string" ? id : Number.isSafeInteger(id) ? String(id) : "";
      const title4 = [row3?.competitorInfo?.item_name, row3?.competitorName].find((value) => typeof value === "string" && value.trim())?.trim();
      if (row3?.attentionStatus !== true || !/^[1-9]\d*$/.test(itemId2) || !title4) {
        throw new Error("\u5DF2\u5173\u6CE8\u7ADE\u54C1\u5217\u8868\u5B58\u5728\u65E0\u6CD5\u8BC6\u522B\u7684\u5546\u54C1\u3002");
      }
      if (!candidatesById.has(itemId2)) candidatesById.set(itemId2, { itemId: itemId2, title: title4 });
    }
    return {
      selfItemId,
      pager: { page: 1, pageSize, total: pager.total },
      hasMore: pager.total > list.length,
      candidates: Array.from(candidatesById.values())
    };
  }
  return { request, candidates };
}

// packages/tx/dmp/data-queries/compete-item-candidates.ts
function itemId(value) {
  const id = typeof value === "string" ? value.trim() : Number.isSafeInteger(value) ? String(value) : "";
  if (!/^[1-9]\d*$/.test(id)) throw new Error("\u8BF7\u63D0\u4F9B\u6709\u6548\u7684\u5546\u54C1 ID\u3002");
  return id;
}
async function queryCompeteItemCandidates(createClient, selfItemId) {
  try {
    return { ok: true, ...await createClient().candidates(selfItemId) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "\u6682\u65F6\u65E0\u6CD5\u67E5\u8BE2\u5DF2\u5173\u6CE8\u7ADE\u54C1\u3002" };
  }
}
var competeItemCandidatesQuery = {
  scene: "dmp",
  description: "\u8FBE\u6469\u76D8\u7ADE\u4E89\u5546\u54C1\u5206\u6790\u7684\u5DF2\u5173\u6CE8\u7ADE\u54C1\uFF0C\u8FD4\u56DE\u7B2C\u4E00\u9875\u5546\u54C1 ID \u548C\u540D\u79F0\uFF08\u6BCF\u9875 100 \u6761\uFF09",
  args: { selfItemId: "\u5FC5\u586B\uFF0C\u672C\u5E97\u5546\u54C1 ID" },
  buildExpression(args) {
    let selfItemId;
    try {
      selfItemId = itemId(args.selfItemId);
    } catch {
      throw new Error("\u8BF7\u63D0\u4F9B\u6709\u6548\u7684\u672C\u5E97\u5546\u54C1 ID\u3002");
    }
    return `(${queryCompeteItemCandidates.toString()})(${createCompeteItemClient.toString()}, ${JSON.stringify(selfItemId)})`;
  }
};

// packages/tx/dmp/data-queries/compete-item-report.ts
var controlMetrics = [
  ["click", "\u70B9\u51FB\u91CF\u63A7\u6BD4", "rate"],
  ["cartCnt", "\u52A0\u8D2D\u91CF\u63A7\u6BD4", "rate"],
  ["alipayCnt", "\u6210\u4EA4\u7B14\u6570\u63A7\u6BD4", "rate"]
];
var operatingMetrics = [
  ["click", "\u6574\u4F53IPV", "count"],
  ["cartRate", "\u6574\u4F53\u52A0\u8D2D\u7387", "rate"],
  ["alipayConversion", "\u6574\u4F53\u6210\u4EA4\u8F6C\u5316\u7387", "rate"],
  ["alipayCnt", "\u6574\u4F53\u6210\u4EA4\u7B14\u6570", "count"]
];
var promotionMetrics = [
  ["click", "\u4ED8\u8D39\u70B9\u51FB\u91CF", "count"],
  ["clickCost", "\u5355\u6B21\u70B9\u51FB\u6210\u672C", "amount"],
  ["roi1d", "\u5F53\u5929\u5F15\u5BFCROI", "ratio"],
  ["alipayCnt1d", "\u5F53\u5929\u5F15\u5BFC\u6210\u4EA4\u7B14\u6570", "count"]
];
var flowMetrics = [
  ["click", "\u70B9\u51FB\u91CF", "count"],
  ["alipayCnt1d", "\u5F53\u5929\u5F15\u5BFC\u6210\u4EA4\u7B14\u6570", "count"],
  ["cartRate1d", "\u5F53\u5929\u5F15\u5BFC\u52A0\u8D2D\u7387", "rate"],
  ["alipayConversion1d", "\u5F53\u5929\u5F15\u5BFC\u6210\u4EA4\u8F6C\u5316\u7387", "rate"],
  ["clickRate", "\u5E7F\u544A\u70B9\u51FB\u7387", "rate"],
  ["roi1d", "\u5E7F\u544A\u5F53\u5929\u5F15\u5BFCROI", "ratio"]
];
var behaviorCodes = { \u6D4F\u89C8: "1", \u641C\u7D22: "5", \u6536\u85CF: "2", \u52A0\u8D2D: "3", \u8D2D\u4E70: "4" };
var reportDefinitions = { controlMetrics, operatingMetrics, promotionMetrics, flowMetrics, behaviorCodes };
async function queryCompeteItemReport(createClient, args, config) {
  try {
    let list2 = function(value) {
      if (!Array.isArray(value)) throw new Error("\u8FBE\u6469\u76D8\u672A\u8FD4\u56DE\u5B8C\u6574\u7684\u62A5\u8868\u6570\u636E\u3002");
      return value;
    }, metricRows2 = function(data, definitions, control = false) {
      return definitions.map(([metric, label, unit]) => {
        const entries = data[metric]?.competitorList;
        const byItem = new Map((Array.isArray(entries) ? entries : []).map((entry) => [String(entry.competitorId), entry]));
        const values2 = itemIds.map((id) => {
          const entry = byItem.get(id);
          return {
            itemId: id,
            value: (control ? entry?.intervalText : null) ?? entry?.base ?? null,
            comparisonValue: entry?.basePeriod ?? null,
            change: entry?.growthRate ?? null,
            ...control ? { changeLabel: entry?.compareText ?? null } : {}
          };
        });
        return { metric, label, unit, values: values2 };
      });
    };
    var list = list2, metricRows = metricRows2;
    const client = createClient();
    const { selfItemId, competitorIds } = args;
    const itemIds = [selfItemId, ...competitorIds];
    const competitors = [];
    if (competitorIds.length) {
      const page2 = await client.candidates(selfItemId);
      for (const id of competitorIds) {
        const candidate = page2.candidates.find((row3) => row3.itemId === id);
        if (!candidate) {
          return { ok: false, error: page2.hasMore ? `\u7ADE\u54C1 ${id} \u672A\u5728\u5DF2\u5173\u6CE8\u5217\u8868\u9996\u9875\u627E\u5230\u3002` : `\u7ADE\u54C1 ${id} \u672A\u5728\u5DF2\u5173\u6CE8\u5217\u8868\u4E2D\u627E\u5230\u3002` };
        }
        competitors.push(candidate);
      }
    }
    const result = { ok: true, selfItemId, competitors };
    if (args.kind === "crowd") {
      let portraitDto2 = function(options, ids, behavior, days) {
        const target = list2(options).find((entry) => String(entry.selectableTagId) === "283736");
        const selects = list2(target?.selectTagOptionSetDTO?.selects);
        const selections = [
          [303279, ids, ids],
          [303280, config.behaviorCodes[behavior], behavior],
          [303281, days, `\u6700\u8FD1${days}\u5929`]
        ];
        return { operator: 1, selectTagOptionSetDTO: [{ operator: 1, selects: selections.map(([optionGroupId, values2, names]) => {
          const group = selects.find((item) => Number(item.optionGroupId) === optionGroupId && String(item.tagId) === "283736");
          if (!group) throw new Error("\u8FBE\u6469\u76D8\u672A\u8FD4\u56DE\u5B8C\u6574\u7684\u5B9D\u8D1D\u884C\u4E3A\u4EBA\u7FA4\u8BBE\u7F6E\u3002");
          return { tagId: String(group.tagId), optionGroupId, tagName: "\u540C\u884C\u5B9D\u8D1D\u884C\u4E3A\u4EBA\u7FA4", values: values2, names };
        }) }] };
      };
      var portraitDto = portraitDto2;
      const today = () => new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10);
      const snapshotDay = today();
      const insightQuery = { moduleInstanceId: "102" };
      const appCode = "dmpInsight";
      const contextParams = { itemId: Number(selfItemId), compareItemId: competitorIds.join(",") };
      const targets = (await client.request("/api/dmp/insight/targets", { query: insightQuery, body: { appCode, contextParams } })).result;
      const dictionary = (await client.request("/api/dmp/v2/dict/module/config", { query: { ...insightQuery, appCode } })).result;
      const tags = list2(dictionary?.insightTags);
      const chosenTags = args.tagNames.length ? tags.filter((tag) => args.tagNames.includes(tag.tagName)) : tags;
      if (!chosenTags.length || args.tagNames.length && chosenTags.length !== args.tagNames.length) {
        throw new Error("\u5F53\u524D\u5BA2\u7FA4\u753B\u50CF\u4E0D\u5305\u542B\u6307\u5B9A\u6807\u7B7E\u3002");
      }
      const current = portraitDto2(targets?.targets, selfItemId, args.behavior, args.period);
      const compare = portraitDto2(targets?.compareTargets, contextParams.compareItemId, args.compareBehavior, args.comparePeriod);
      const coverage = async (dto) => {
        const data = await client.request("/api/dmp/v2/analysis/coverage", {
          query: insightQuery,
          body: new URLSearchParams({ selectTagOptionSetDTO: JSON.stringify(dto), appCode })
        });
        const covered = data.result;
        return covered?.hintDataSecurity ? covered.hintDataSecurityInfo ?? covered.coverage ?? null : covered?.coverage ?? null;
      };
      const selfCoverage = await coverage(current);
      const competitorCoverage = await coverage(compare);
      const profiles = [];
      for (const { tagId, tagName } of chosenTags) {
        const fetchChart = async (dto) => list2((await client.request("/api/dmp/insight/tag/chart", {
          query: insightQuery,
          body: { appCode, selectTagOptionSetDTO: dto, needUnknown: args.includeUnknown, tagId }
        })).result?.chartDataFull);
        const selfRows = await fetchChart(current);
        const competitorRows = await fetchChart(compare);
        const dimensions = /* @__PURE__ */ new Map();
        for (const [rows2, key] of [[selfRows, "selfRate"], [competitorRows, "competitorRate"]]) {
          for (const row3 of rows2) {
            const id = String(row3.optionValue ?? "");
            if (!id) continue;
            const dimension = dimensions.get(id) ?? { label: row3.optionName, selfRate: null, competitorRate: null };
            dimension[key] = row3.rate ?? null;
            dimensions.set(id, dimension);
          }
        }
        const rows = Array.from(dimensions.values(), (row3) => {
          const canCompare = row3.selfRate !== null && row3.competitorRate !== null && Number.isFinite(Number(row3.selfRate)) && Number.isFinite(Number(row3.competitorRate));
          return { ...row3, tgi: canCompare && Number(row3.competitorRate) > 0 ? Number((Number(row3.selfRate) / Number(row3.competitorRate) * 100).toFixed(2)) : null };
        });
        profiles.push({ tagId, tagName, rows });
      }
      if (snapshotDay !== today()) throw new Error("\u5BA2\u7FA4\u7EDF\u8BA1\u5DF2\u8DE8\u65E5\uFF0C\u8BF7\u6309\u5F53\u524D\u65E5\u671F\u91CD\u65B0\u67E5\u8BE2\u3002");
      return {
        ...result,
        snapshotDay,
        includeUnknown: args.includeUnknown,
        selfAudience: { behavior: args.behavior, period: Number(args.period), coverage: selfCoverage },
        competitorAudience: { behavior: args.compareBehavior, period: Number(args.comparePeriod), coverage: competitorCoverage },
        profiles
      };
    }
    const periods = { beginDate: args.beginDate, endDate: args.endDate, peerBeginDate: args.peerBeginDate, peerEndDate: args.peerEndDate };
    const payload = { ...periods, competitionType: "2", entityId: Number(selfItemId), competitorIds: competitorIds.map(Number) };
    const endpoint = "/api/competition/analysis";
    if (args.kind === "base") {
      const controls = await client.request(`${endpoint}/base/control/ratio`, { body: payload });
      const operations = await client.request(`${endpoint}/base/shop/indicator`, { body: payload });
      const promotion = await client.request(`${endpoint}/base/indicator`, { body: payload });
      return {
        ...result,
        periods,
        control: metricRows2(controls, config.controlMetrics, true),
        operating: metricRows2(operations, config.operatingMetrics),
        promotion: metricRows2(promotion, config.promotionMetrics)
      };
    }
    const flowStructures = [
      { kind: "paidFree", label: "\u4ED8\u514D\u6D41\u91CF\u7ED3\u6784", path: "paid_free", field: "clickRate" },
      { kind: "investment", label: "\u65E0\u754C\u6295\u8D44\u7ED3\u6784", path: "investor", field: "costRate" }
    ];
    const structures = [];
    for (const structure of flowStructures.filter((item) => args.structure === "both" || item.kind === args.structure)) {
      const channels2 = /* @__PURE__ */ new Map();
      for (const id of itemIds) {
        const data = await client.request(`${endpoint}/flow/${structure.path}/structural`, {
          body: { ...payload, competitorIds: [Number(id)] }
        });
        for (const row3 of list2(data.list)) {
          const name = row3.channelName;
          if (typeof name !== "string" || !name) continue;
          const values2 = channels2.get(name) ?? /* @__PURE__ */ new Map();
          values2.set(id, row3[structure.field] ?? null);
          channels2.set(name, values2);
        }
      }
      structures.push({ kind: structure.kind, label: structure.label, rows: Array.from(channels2, ([channelName, values2]) => ({
        channelName,
        values: itemIds.map((id) => ({ itemId: id, value: values2.get(id) ?? null }))
      })) });
    }
    const indicators = await client.request(`${endpoint}/flow/indicator`, { body: {
      ...payload,
      attributionScale: args.attribution === "all" ? "1" : "2",
      attributionMode: 1
    } });
    const channels = list2(indicators.list).map((channel) => ({
      channelName: channel.channelName,
      metrics: metricRows2(channel, config.flowMetrics),
      subChannels: (Array.isArray(channel.subChannels) ? channel.subChannels : []).map((sub) => ({
        channelName: sub.channelName,
        metrics: metricRows2(sub, config.flowMetrics)
      }))
    }));
    return { ...result, periods, attribution: args.attribution, structures, channels };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "\u6682\u65F6\u65E0\u6CD5\u83B7\u53D6\u8FBE\u6469\u76D8\u7ADE\u54C1\u5206\u6790\u3002" };
  }
}
var commonArgs = { selfItemId: "\u5FC5\u586B\uFF0C\u672C\u5E97\u5546\u54C1 ID", competitorIds: "\u5DF2\u5173\u6CE8\u7ADE\u54C1 ID \u6570\u7EC4\uFF0C\u6700\u591A 3 \u4EF6" };
var periodArgs = { beginDate: "\u5206\u6790\u5F00\u59CB\u65E5", endDate: "\u5206\u6790\u7ED3\u675F\u65E5", peerBeginDate: "\u5BF9\u6BD4\u5F00\u59CB\u65E5", peerEndDate: "\u5BF9\u6BD4\u7ED3\u675F\u65E5" };
function readSubjects(args, minCompetitors) {
  const selfItemId = itemId(args.selfItemId);
  const inputIds = args.competitorIds ?? [];
  if (!Array.isArray(inputIds)) throw new Error("\u8BF7\u7528\u6570\u7EC4\u4F20\u5165\u5DF2\u5173\u6CE8\u7ADE\u54C1 ID\u3002");
  const competitorIds = [...new Set(inputIds.map(itemId))];
  if (competitorIds.length < minCompetitors || competitorIds.length > 3 || competitorIds.includes(selfItemId)) {
    throw new Error("\u8BF7\u9009\u62E9\u7B26\u5408\u8981\u6C42\u7684\u5DF2\u5173\u6CE8\u7ADE\u54C1\uFF0C\u6700\u591A\u4E09\u4EF6\uFF0C\u4E14\u4E0D\u80FD\u4E0E\u672C\u54C1\u76F8\u540C\u3002");
  }
  if ([selfItemId, ...competitorIds].some((id) => !Number.isSafeInteger(Number(id)))) {
    throw new Error("\u5B58\u5728\u8FBE\u6469\u76D8\u65E0\u6CD5\u8BC6\u522B\u7684\u5546\u54C1 ID\u3002");
  }
  return { selfItemId, competitorIds };
}
function readPeriods(args) {
  function date2(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("\u65E5\u671F\u987B\u4F7F\u7528 YYYY-MM-DD \u683C\u5F0F\u3002");
    const iso = /* @__PURE__ */ new Date(`${value}T00:00:00Z`);
    if (!Number.isFinite(iso.valueOf()) || iso.toISOString().slice(0, 10) !== value) throw new Error("\u8BF7\u63D0\u4F9B\u6709\u6548\u7684\u65E5\u671F\u3002");
    return value;
  }
  const beginDate = date2(args.beginDate), endDate = date2(args.endDate);
  const peerBeginDate = date2(args.peerBeginDate), peerEndDate = date2(args.peerEndDate);
  if (beginDate > endDate || peerBeginDate > peerEndDate) throw new Error("\u5468\u671F\u5F00\u59CB\u65E5\u671F\u4E0D\u80FD\u665A\u4E8E\u7ED3\u675F\u65E5\u671F\u3002");
  return { beginDate, endDate, peerBeginDate, peerEndDate };
}
function expression(args) {
  return `(${queryCompeteItemReport.toString()})(${createCompeteItemClient.toString()},${JSON.stringify(args)},${JSON.stringify(reportDefinitions)})`;
}
function normalizeCompeteItemOptions(kind, args) {
  if (kind === "base") return { kind, ...readSubjects(args, 0), ...readPeriods(args) };
  if (kind === "flow") {
    const structure = args.structure ?? "both", attribution = args.attribution ?? "advertising";
    if (structure !== "both" && structure !== "paidFree" && structure !== "investment") throw new Error("\u8BF7\u9009\u62E9\u6709\u6548\u7684\u6D41\u91CF\u7ED3\u6784\u3002");
    if (attribution !== "advertising" && attribution !== "all") throw new Error("\u8BF7\u9009\u62E9\u5E7F\u544A\u57DF\u6216\u5168\u57DF\u5F52\u56E0\u3002");
    return { kind, ...readSubjects(args, 0), ...readPeriods(args), structure, attribution };
  }
  const behavior = args.behavior ?? "\u6D4F\u89C8", compareBehavior = args.compareBehavior ?? behavior;
  if (typeof behavior !== "string" || !Object.hasOwn(behaviorCodes, behavior) || typeof compareBehavior !== "string" || !Object.hasOwn(behaviorCodes, compareBehavior)) throw new Error("\u8BF7\u9009\u62E9\u6709\u6548\u7684\u4EBA\u7FA4\u884C\u4E3A\u3002");
  const period = String(args.period ?? "30"), comparePeriod = String(args.comparePeriod ?? period);
  if (![period, comparePeriod].every((days) => ["7", "15", "30", "90"].includes(days))) throw new Error("\u8BF7\u9009\u62E9\u6709\u6548\u7684\u4EBA\u7FA4\u5468\u671F\u3002");
  const tagNames = args.tagNames ?? [], includeUnknown = args.includeUnknown ?? false;
  if (!Array.isArray(tagNames) || !tagNames.every((name) => typeof name === "string" && name.trim()) || typeof includeUnknown !== "boolean") {
    throw new Error("\u8BF7\u63D0\u4F9B\u6709\u6548\u7684\u753B\u50CF\u6807\u7B7E\u6216\u672A\u77E5\u9879\u8BBE\u7F6E\u3002");
  }
  return {
    kind,
    ...readSubjects(args, 1),
    behavior,
    compareBehavior,
    period,
    comparePeriod,
    tagNames: [...new Set(tagNames.map((name) => name.trim()))].sort(),
    includeUnknown
  };
}
var competeItemBaseQuery = {
  scene: "dmp",
  description: "\u8FBE\u6469\u76D8\u7ADE\u4E89\u5546\u54C1\u57FA\u7840\u5206\u6790\uFF0C\u8FD4\u56DE\u7ADE\u4E89\u63A7\u6BD4\u3001\u7ECF\u8425\u6307\u6807\u548C\u63A8\u5E7F\u6307\u6807",
  args: { ...commonArgs, ...periodArgs },
  buildExpression: (args) => expression(normalizeCompeteItemOptions("base", args))
};
var competeItemFlowQuery = {
  scene: "dmp",
  description: "\u8FBE\u6469\u76D8\u7ADE\u4E89\u5546\u54C1\u6D41\u91CF\u5206\u6790\uFF0C\u8FD4\u56DE\u6D41\u91CF\u7ED3\u6784\u3001\u6E20\u9053\u548C\u5B50\u6E20\u9053\u6307\u6807",
  args: { ...commonArgs, ...periodArgs, structure: "both / paidFree / investment\uFF0C\u9ED8\u8BA4 both", attribution: "advertising / all\uFF0C\u9ED8\u8BA4 advertising" },
  buildExpression: (args) => expression(normalizeCompeteItemOptions("flow", args))
};
var competeItemCrowdQuery = {
  scene: "dmp",
  description: "\u8FBE\u6469\u76D8\u7ADE\u4E89\u5546\u54C1\u5BA2\u7FA4\u5206\u6790\uFF0C\u6BD4\u8F83\u672C\u54C1\u4E0E\u6240\u9009\u7ADE\u54C1\u7EC4\u5408\u7684\u884C\u4E3A\u4EBA\u7FA4\u8986\u76D6\u548C\u753B\u50CF",
  args: {
    ...commonArgs,
    behavior: "\u6D4F\u89C8 / \u641C\u7D22 / \u6536\u85CF / \u52A0\u8D2D / \u8D2D\u4E70\uFF0C\u9ED8\u8BA4\u6D4F\u89C8",
    period: "7 / 15 / 30 / 90\uFF0C\u9ED8\u8BA4 30 \u5929",
    compareBehavior: "\u7ADE\u54C1\u4FA7\u884C\u4E3A\uFF0C\u9ED8\u8BA4\u540C\u672C\u54C1",
    comparePeriod: "\u7ADE\u54C1\u4FA7\u65F6\u95F4\uFF0C\u9ED8\u8BA4\u540C\u672C\u54C1",
    tagNames: "\u53EF\u9009\uFF0C\u753B\u50CF\u6807\u7B7E\u540D\u79F0\u6570\u7EC4\uFF0C\u9ED8\u8BA4\u5168\u90E8",
    includeUnknown: "\u53EF\u9009\uFF0C\u662F\u5426\u5305\u62EC\u672A\u77E5\u6807\u7B7E\uFF0C\u9ED8\u8BA4 false"
  },
  buildExpression: (args) => expression(normalizeCompeteItemOptions("crowd", args))
};

// packages/tx/dmp/data-queries/dmp-shop-identity.ts
function readShop() {
  if (location.origin !== "https://dmp.taobao.com" || !["/", "/index_new.html"].includes(location.pathname) || document.readyState !== "complete") return null;
  let magix;
  try {
    const module2 = window.seajs?.require?.("magix");
    magix = module2?.default || module2;
  } catch {
    return null;
  }
  const user = (magix?.config?.("dmp-new.user") || magix?.config?.("mx.user"))?.loginUser;
  const id = user?.shopId;
  if (typeof id !== "string" && (typeof id !== "number" || !Number.isSafeInteger(id))) return null;
  const shopId = String(id), shopName = user?.nickname || user?.shopName;
  if (!/^[1-9]\d*$/.test(shopId) || typeof shopName !== "string" || !shopName.trim()) return null;
  return { shopId, shopName };
}
var dmpShopExpression = `(${readShop.toString()})()`;
async function identifyDmpShop(context) {
  context.signal.throwIfAborted();
  if (!context.evaluate) throw Error("\u5F53\u524D\u5BA2\u6237\u7AEF\u6682\u4E0D\u652F\u6301\u6309\u5E97\u94FA\u4FDD\u5B58\u53D6\u6570\u7ED3\u679C\uFF0C\u8BF7\u66F4\u65B0\u5BA2\u6237\u7AEF\u540E\u91CD\u8BD5\u3002");
  const shop = await context.evaluate(dmpShopExpression);
  context.signal.throwIfAborted();
  if (typeof shop?.shopId !== "string" || !/^[1-9]\d*$/.test(shop.shopId) || typeof shop.shopName !== "string" || !shop.shopName.trim()) throw Error("\u5C1A\u672A\u786E\u8BA4\u5F53\u524D\u5E97\u94FA\uFF0C\u8BF7\u7B49\u5F85\u8FBE\u6469\u76D8\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002");
  return { shopId: shop.shopId, shopName: shop.shopName };
}
async function verifyDmpShop(prepared, context) {
  const current = await identifyDmpShop(context);
  if (current.shopId !== prepared.query?.shopId || current.shopName !== prepared.query?.shopName) {
    throw Error("\u5F53\u524D\u5E97\u94FA\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u53D6\u6570\u3002");
  }
}
function guardDmpShopExpression(business, expected) {
  return `(async function(){
    const expected=${JSON.stringify(expected)};
    function check(){const current=${dmpShopExpression};if(!current||current.shopId!==expected.shopId||current.shopName!==expected.shopName)throw Error('\u5F53\u524D\u5E97\u94FA\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u53D6\u6570\u3002');}
    check();const result=await (${business});check();return result;
  })()`;
}

// packages/tx/dmp/data-queries/compete-item-reuse.ts
var record = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
var shanghaiDay = (time) => new Date(Date.parse(time) + 8 * 36e5).toISOString().slice(0, 10);
var scalar = (value) => value === null || typeof value === "string" || Number.isFinite(value);
function complete(result, args, day2) {
  if (!record(result) || result.ok !== true || result.selfItemId !== args.selfItemId || !Array.isArray(result.competitors) || result.competitors.length !== args.competitorIds.length || !result.competitors.every((row3, index) => record(row3) && row3.itemId === args.competitorIds[index] && typeof row3.title === "string" && row3.title.trim())) return false;
  if (args.kind === "crowd") {
    const self = result.selfAudience, peer = result.competitorAudience;
    const profiles = result.profiles;
    if (result.snapshotDay !== day2 || result.includeUnknown !== args.includeUnknown || !record(self) || !record(peer) || self.behavior !== args.behavior || peer.behavior !== args.compareBehavior || self.period !== Number(args.period) || peer.period !== Number(args.comparePeriod) || !scalar(self.coverage) || !scalar(peer.coverage) || !Array.isArray(profiles) || !profiles.length || !profiles.every((profile) => record(profile) && typeof profile.tagName === "string" && Array.isArray(profile.rows) && profile.rows.every((row3) => record(row3) && typeof row3.label === "string" && scalar(row3.selfRate) && scalar(row3.competitorRate) && scalar(row3.tgi)))) return false;
    const names = new Set(profiles.map((row3) => row3.tagName));
    return names.size === profiles.length && (!args.tagNames.length || names.size === args.tagNames.length && args.tagNames.every((name) => names.has(name)));
  }
  const periods = result.periods;
  if (!record(periods) || periods.beginDate !== args.beginDate || periods.endDate !== args.endDate || periods.peerBeginDate !== args.peerBeginDate || periods.peerEndDate !== args.peerEndDate) return false;
  const itemIds = [args.selfItemId, ...args.competitorIds];
  const validValues = (values2, metric) => Array.isArray(values2) && values2.length === itemIds.length && values2.every((row3, index) => record(row3) && row3.itemId === itemIds[index] && scalar(row3.value) && (!metric || scalar(row3.comparisonValue) && scalar(row3.change)));
  const validMetrics = (rows, count) => Array.isArray(rows) && rows.length === count && rows.every((row3) => record(row3) && typeof row3.metric === "string" && validValues(row3.values, true));
  if (args.kind === "base") {
    return validMetrics(result.control, 3) && validMetrics(result.operating, 4) && validMetrics(result.promotion, 4);
  }
  const types = args.structure === "both" ? ["paidFree", "investment"] : [args.structure];
  const channel = (row3) => record(row3) && typeof row3.channelName === "string" && validMetrics(row3.metrics, 6);
  return result.attribution === args.attribution && Array.isArray(result.structures) && result.structures.length === types.length && result.structures.every((part, index) => record(part) && part.kind === types[index] && Array.isArray(part.rows) && part.rows.every((row3) => record(row3) && typeof row3.channelName === "string" && validValues(row3.values, false))) && Array.isArray(result.channels) && result.channels.every((row3) => channel(row3) && Array.isArray(row3.subChannels) && row3.subChannels.every(channel));
}
function withCompeteItemReuse(kind, declaration) {
  return {
    ...declaration,
    buildExpression(input) {
      const { __dmpReuse: shop, ...args } = input;
      const business = declaration.buildExpression(args);
      return record(shop) ? guardDmpShopExpression(business, shop) : business;
    },
    reuse: {
      source_type: "tx",
      source_key: `dmp.competeItem.${kind}`,
      data_version: 1,
      async prepare(input, context) {
        const args = normalizeCompeteItemOptions(kind, input);
        const day2 = shanghaiDay(context.now);
        if (args.kind !== "crowd" && (args.endDate >= day2 || args.peerEndDate >= day2)) return { args, query: null };
        const shop = await identifyDmpShop(context);
        return { args: { ...args, __dmpReuse: shop }, query: { ...args, ...shop, ...kind === "crowd" ? { snapshotDay: day2 } : {} } };
      },
      async canReuse(cached, prepared, context) {
        if (!prepared.query || !Number.isFinite(Date.parse(cached.fetched_at))) return false;
        const args = normalizeCompeteItemOptions(kind, prepared.args);
        const day2 = shanghaiDay(context.now), savedDay = shanghaiDay(cached.fetched_at);
        if (args.kind === "crowd" ? savedDay !== day2 : args.endDate >= savedDay || args.peerEndDate >= savedDay) return false;
        if (!complete(cached.result, args, day2)) return false;
        if (args.competitorIds.length) {
          const page2 = await context.evaluate?.(competeItemCandidatesQuery.buildExpression({ selfItemId: args.selfItemId }));
          context.signal.throwIfAborted();
          if (!record(page2) || page2.ok !== true || !Array.isArray(page2.candidates)) return false;
          const candidates = new Set(page2.candidates.filter(record).map((row3) => row3.itemId));
          if (!args.competitorIds.every((id) => candidates.has(id))) return false;
        }
        await verifyDmpShop(prepared, context);
        return true;
      },
      async isComplete(result, prepared, context) {
        if (!prepared.query || !complete(result, normalizeCompeteItemOptions(kind, prepared.args), shanghaiDay(context.now))) return false;
        await verifyDmpShop(prepared, context);
        return true;
      }
    }
  };
}

// packages/tx/dmp/data-queries/shop-cate-list.ts
function createShopCateListRuntime(includeRaw = false) {
  const query = async function shopCateList(params = {}) {
    async function getAuth() {
      const startedAt = Date.now();
      while (true) {
        const token = (document.cookie.split(/\s*;\s*/).find((value) => value.startsWith("_tb_token_=")) || "").slice(11);
        let Magix = window.Magix;
        try {
          if (!Magix?.config && window.seajs?.cache) {
            for (const item of Object.values(window.seajs.cache)) {
              const candidate = item?.exports?.default || item?.exports;
              if (candidate?.config) {
                Magix = candidate;
                break;
              }
            }
          }
        } catch (_) {
        }
        const user = Magix?.config?.("dmp-new.user") || Magix?.config?.("mx.user") || {};
        const csrfId = user.csrfId || user.accessInfo?.csrfId || "";
        if (token && csrfId) {
          return { bizCode: "dmp", _tb_token_: token, _csrf: csrfId, csrfId };
        }
        if (Date.now() - startedAt >= 2e4) {
          if (!token) throw new Error("\u7F3A\u5C11 _tb_token_ Cookie\uFF0C\u8BF7\u5148\u767B\u5F55\u8FBE\u6469\u76D8");
          throw new Error("\u7B49\u5F85\u8FBE\u6469\u76D8 csrfId \u8D85\u65F6");
        }
        await new Promise((resolve) => window.setTimeout(resolve, 250));
      }
    }
    try {
      if (!params.endDate) {
        return { ok: false, error: "\u5FC5\u586B\u53C2\u6570 endDate \u7F3A\u5931\u6216\u4E3A\u7A7A\uFF08required, missing\uFF09" };
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(params.endDate || "")) {
        return { ok: false, error: "endDate \u672A\u6309 YYYY-MM-DD \u683C\u5F0F\u63D0\u4F9B" };
      }
      const period = String(params.period || "30");
      const page2 = Number(params.page || 1);
      const pageSize = Number(params.pageSize || 10);
      if (!["1", "7", "30"].includes(period)) {
        return { ok: false, error: "period \u672A\u63D0\u4F9B\u5408\u6CD5\u503C\uFF0C\u4EC5\u5141\u8BB8 1/7/30" };
      }
      if (!Number.isInteger(page2) || page2 < 1) {
        return { ok: false, error: "page \u5FC5\u586B\u4E14\u5FC5\u987B\u662F\u6B63\u6574\u6570" };
      }
      if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
        return { ok: false, error: "pageSize \u5FC5\u586B\u4E14\u8303\u56F4\u4E3A 1\u2013100" };
      }
      const queryParams = {
        ...await getAuth(),
        endDate: params.endDate,
        period,
        page: String(page2),
        pageSize: String(pageSize)
      };
      if (params.orderIndicator) queryParams.orderIndicator = params.orderIndicator;
      if (params.orderType) queryParams.orderType = params.orderType;
      const query2 = new URLSearchParams(queryParams);
      const response = await fetch(
        `https://dmp.advgateway.taobao.com/api/goods/cate/list?${query2}`,
        { credentials: "include" }
      );
      if (response.status === 429) {
        return { ok: false, error: "HTTP 429 rate limit\uFF08\u9650\u6D41\uFF09\uFF0C\u8BF7\u6309\u9000\u907F\u7B56\u7565\u7A0D\u540E\u91CD\u8BD5" };
      }
      if (!response.ok) return { ok: false, error: `HTTP ${response.status}` };
      const result = await response.json();
      if (result.info?.ok !== true) {
        return {
          ok: false,
          error: result.info?.message || result.info?.msg || "\u67E5\u8BE2\u53F6\u5B50\u7C7B\u76EE\u5931\u8D25"
        };
      }
      return {
        ok: true,
        pager: result.data?.pager || {},
        categories: result.data?.list || [],
        ...includeRaw ? { raw: result } : {}
      };
    } catch (error) {
      return { ok: false, error: error?.message || String(error) };
    }
  };
  return { query };
}
var shopCateListQuery = {
  scene: "dmp",
  description: "\u8FBE\u6469\u76D8\u5168\u5E97\u6D1E\u5BDF-\u53F6\u5B50\u7C7B\u76EE\u5217\u8868",
  args: {
    "page": 1,
    "pageSize": "\u2264100",
    "endDate": "\u5FC5\u586B YYYY-MM-DD"
  },
  buildExpression(args) {
    if (args.includeRaw !== void 0 && typeof args.includeRaw !== "boolean") throw new Error("\u65E0\u6548\u7684\u5B8C\u6574\u7ED3\u679C\u9009\u9879");
    return `(${createShopCateListRuntime.toString()})(${args.includeRaw === true}).query(${JSON.stringify(args)})`;
  }
};

// packages/tx/dmp/data-queries/shop-cate-reuse.ts
var object = (v) => !!v && typeof v === "object" && !Array.isArray(v);
var day = (now) => new Date(Date.parse(now) + 8 * 36e5).toISOString().slice(0, 10);
var date = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v + "T00:00:00Z")) && (/* @__PURE__ */ new Date(v + "T00:00:00Z")).toISOString().slice(0, 10) === v;
function complete2(result, args) {
  if (!object(result) || result.ok !== true || !object(result.pager) || !Array.isArray(result.categories)) return false;
  const pager = result.pager, rows = result.categories, total = pager.total;
  if (total === "" || total === null || total === void 0 || !["number", "string"].includes(typeof total) || !Number.isSafeInteger(Number(total)) || Number(total) < 0) return false;
  for (const name of ["page", "pageNum", "currentPage"]) {
    if (pager[name] !== void 0 && Number(pager[name]) !== args.page) return false;
  }
  if (pager.pageSize !== void 0 && Number(pager.pageSize) !== args.pageSize) return false;
  const offset = (Number(args.page) - 1) * Number(args.pageSize);
  if (!Number.isSafeInteger(offset) || rows.length !== Math.min(Number(args.pageSize), Math.max(0, Number(total) - offset))) return false;
  const ids = /* @__PURE__ */ new Set();
  for (const row3 of rows) {
    if (!object(row3)) return false;
    const id = typeof row3.cateId === "string" && row3.cateId.trim() ? `id:${row3.cateId}` : typeof row3.cateId === "number" && Number.isSafeInteger(row3.cateId) && row3.cateId > 0 ? `id:${row3.cateId}` : typeof row3.cateName === "string" && row3.cateName.trim() ? `name:${row3.cateName}` : "";
    if (!id || ids.has(id)) return false;
    ids.add(id);
  }
  if (args.includeRaw === true) {
    if (!object(result.raw) || result.raw.info?.ok !== true || !object(result.raw.data) || !Array.isArray(result.raw.data.list) || !object(result.raw.data.pager)) return false;
    return JSON.stringify(result.raw.data.list) === JSON.stringify(rows) && JSON.stringify(result.raw.data.pager) === JSON.stringify(pager);
  }
  return !Object.hasOwn(result, "raw") && rows.length > 0;
}
function withShopCateReuse(declaration) {
  return {
    ...declaration,
    buildExpression(input) {
      const { __dmpReuse: expected, ...args } = input;
      const business = declaration.buildExpression(args);
      if (!object(expected)) return business;
      return guardDmpShopExpression(business, expected);
    },
    reuse: {
      source_type: "tx",
      source_key: "dmp.shop.cateList",
      data_version: 1,
      async prepare(input, context) {
        const { __dmpReuse: _ignored, ...original5 } = input;
        const bypass = () => ({ args: original5, query: null });
        if (!date(input.endDate) || input.endDate >= day(context.now)) return bypass();
        const period = String(input.period || "30"), page2 = Number(input.page || 1), pageSize = Number(input.pageSize || 10);
        if (!["1", "7", "30"].includes(period) || !Number.isSafeInteger(page2) || page2 < 1 || !Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 100 || !Number.isSafeInteger((page2 - 1) * pageSize)) return bypass();
        if (input.includeRaw !== void 0 && typeof input.includeRaw !== "boolean") return bypass();
        const args = { endDate: input.endDate, period, page: page2, pageSize, includeRaw: input.includeRaw === true };
        for (const name of ["orderIndicator", "orderType"]) {
          if (!input[name]) continue;
          if (!["string", "number", "boolean"].includes(typeof input[name]) || typeof input[name] === "number" && !Number.isFinite(input[name])) return bypass();
          args[name] = String(input[name]);
        }
        const current = await identifyDmpShop(context);
        return { args: { ...args, __dmpReuse: current }, query: { ...args, shopId: current.shopId, shopName: current.shopName } };
      },
      async canReuse(cached, prepared, context) {
        if (!prepared.query || !Number.isFinite(Date.parse(cached.fetched_at))) return false;
        await verifyDmpShop(prepared, context);
        return date(prepared.args.endDate) && prepared.args.endDate < day(context.now) && prepared.args.endDate < day(cached.fetched_at) && complete2(cached.result, prepared.args);
      },
      async isComplete(result, prepared, context) {
        if (!prepared.query) return false;
        await verifyDmpShop(prepared, context);
        return date(prepared.args.endDate) && prepared.args.endDate < day(context.now) && complete2(result, prepared.args);
      }
    }
  };
}

// packages/tx/dmp/data-queries/index.ts
var dmpDataQueries = {
  "dmp-compete-item-candidates": competeItemCandidatesQuery,
  "dmp-compete-item-base": withCompeteItemReuse("base", competeItemBaseQuery),
  "dmp-compete-item-flow": withCompeteItemReuse("flow", competeItemFlowQuery),
  "dmp-compete-item-crowd": withCompeteItemReuse("crowd", competeItemCrowdQuery),
  "shop-cate-list": withShopCateReuse(shopCateListQuery)
};

// packages/tx/dmp/meta-info.ts
function dmpShopMetaInfo(shopId, shopName) {
  const id = typeof shopId === "string" ? shopId.trim() : "";
  const name = typeof shopName === "string" ? shopName.trim() : "";
  return { ...id && id !== "0" ? { shopId: id } : {}, ...name ? { shopName: name } : {} };
}

// packages/tx/dmp/universal-insight/actions.ts
var import_plugins = require("@dabi/plugins");

// packages/tx/dmp/universal-insight/model.ts
var canonical = (v) => JSON.stringify(v, (_k, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x);
function hash(v) {
  let h = 0xcbf29ce484222325n;
  for (const b of new TextEncoder().encode(canonical(v))) h = BigInt.asUintN(64, (h ^ BigInt(b)) * 0x100000001b3n);
  return h.toString(16);
}
function matches(url) {
  try {
    const u = new URL(url);
    return u.origin === "https://dmp.taobao.com" && u.pathname === "/index_new.html" && !u.username && !u.password && u.hash.split("?")[0] === "#!/universal-insight/index";
  } catch {
    return false;
  }
}
var conversationKey = (s) => `dmp:universal-insight:${hash([s.account, s.scope])}`;
var identity = (s, d) => ({ targetKey: `dmp:universal-insight:${hash(s.account)}`, resourceKind: `dmp.universal-insight.${d.key}`, cacheDateBucket: false, sourceIdentity: hash([s.account, d.key, d.conditions]) });
function validate(s) {
  if (!s?.ready || !s.account || !s.shopName || !s.datasets.length) throw Error("NOT_READY");
  for (const d of s.datasets) {
    if (!d.key || !d.period || !d.sections.length) throw Error("INCOMPLETE_DATASET");
    for (const t of d.sections) if (!t.columns.length || t.rows.some((r) => r.cells.length !== t.columns.length)) throw Error("INCOMPLETE_COLUMNS");
  }
}
function table(s, d) {
  validate({ ...s, datasets: [d] });
  if (d.unloaded || d.unselected || d.unreadable) throw Error("NOT_READY");
  const rows = [[`\u8FBE\u6469\u76D8 \xB7 ${s.pageTitle || "\u5168\u57DF\u6D1E\u5BDF"}`, d.title], ["\u5E97\u94FA", s.shopName], ["\u5206\u6790\u5468\u671F", d.period], ...d.notes.map((n) => ["\u8BF4\u660E", n]), ...d.sections.flatMap((t) => [[], [t.title], t.columns, ...t.rows.map((r) => r.cells)])];
  const width = Math.max(...rows.map((r) => r.length));
  return { fileName: `${d.title}_${d.period}.csv`, columns: Array.from({ length: width }, (_, i) => ({ key: String(i), header: "", format: "text" })), rows: rows.map((r) => Object.fromEntries(Array.from({ length: width }, (_, i) => [String(i), r[i] ?? ""]))) };
}
var goodsTitles = { "goods-cate": "\u8D27\u54C1\u7BA1\u7406\xB7\u7C7B\u76EE", "goods-item": "\u8D27\u54C1\u7BA1\u7406\xB7\u5B9D\u8D1D" };
var goodsScope = (s) => {
  const d = s.datasets.find((d2) => goodsTitles[d2.key]);
  return canonical([s.account, ...["bizCode", "attributionMode", "attributionScale", "benchmarkId", "benchmarkMembers", "beginDate", "endDate", "peerBeginDate", "peerEndDate", "benchmark"].map((k) => d?.conditions[k])]);
};
function goodsSlots(s, previous = []) {
  return Object.entries(goodsTitles).map(([key, title4]) => s.datasets.find((d) => d.key === key) ?? previous.find((d) => d.key === key && (key !== "goods-item" || !s.goodsDefaults?.some((def) => def.key === key && def.conditions.keyword !== d.conditions.keyword))) ?? s.goodsDefaults?.find((d) => d.key === key) ?? { key, title: title4, period: "", conditions: {}, notes: [], sections: [], unloaded: true });
}

// packages/tx/dmp/universal-insight/collector.ts
var needsInteraction = (d) => !!d.unloaded || !!d.collection && (d.collection.offset !== 0 || d.collection.total > d.collection.size);
async function collect(initial, requested, io) {
  let expected = requested.period ? canonical(identity(initial, requested)) : void 0;
  const goods = Boolean(goodsTitles[requested.key]);
  const check = (s) => {
    validate(s);
    if (s.account !== initial.account || canonical(s.scope) !== canonical(initial.scope)) throw Error("ACTION_CANCELLED");
    const d = s.datasets.find((d2) => d2.key === requested.key);
    if (goods) {
      if (goodsScope(s) !== goodsScope(initial)) throw Error("ACTION_CANCELLED");
      if (!d) return void 0;
      expected ??= canonical(identity(s, d));
    }
    const candidate = d ?? s.channelDefaults.find((d2) => d2.key === requested.key);
    if (!candidate || canonical(identity(s, candidate)) !== expected) throw Error("ACTION_CANCELLED");
    return d;
  };
  const read3 = async () => {
    if (io.cancelled()) throw Error("ACTION_CANCELLED");
    return io.read();
  };
  let current = check(await read3());
  const move = async (op, target, matches2) => {
    const fixed2 = op === "page" && requested.collection?.selectableSize === false;
    await io.wait((fixed2 ? 3e3 : 5e3) + Math.floor(Math.random() * 3001));
    check(await read3());
    if (!await io.operate(op, target)) throw Error("CONTROL_UNAVAILABLE");
    let previous = "";
    for (let n = 0; n < 90; n++) {
      const s = await read3();
      if (s.ready) {
        const d = check(s);
        if (d && matches2(d)) {
          const stamp = canonical(d);
          if (stamp === previous) {
            current = d;
            return;
          }
          ;
          previous = stamp;
        } else previous = "";
      } else previous = "";
      await io.wait(500);
    }
    throw Error("LOAD_TIMEOUT");
  };
  if (!current && goods) await move("goods-tab", requested.key, () => true);
  if (!current && requested.key.startsWith("channels-")) await move("channel", requested.key, () => true);
  if (!current || current.unselected || current.unloaded || current.unreadable) throw Error("NOT_READY");
  const first = current, p = first.collection;
  if (!p) {
    const final2 = check(await read3());
    if (!final2) throw Error("ACTION_CANCELLED");
    return final2;
  }
  if (p.total > p.size && p.maxSize > p.size) {
    if (p.selectableSize) await move("size-open", "", () => true);
    await move("size", String(p.maxSize), (d) => d.collection?.size === p.maxSize);
  }
  const size = current.collection.size, pages = Math.max(1, Math.ceil(p.total / size));
  const rows = [];
  const detail = first.sections.find((s) => s.key === "records");
  for (let index = 0; index < pages; index++) {
    const offset = index * size;
    if (current.collection?.offset !== offset) await move("page", String(index + 1), (d) => d.collection?.offset === offset);
    const actual = current.collection, part = current.sections.find((s) => s.key === "records");
    if (!actual || actual.total !== p.total || actual.size !== size || actual.offset !== offset || part.rows.length !== Math.min(size, Math.max(0, p.total - offset)) || canonical(part.columns) !== canonical(detail.columns)) throw Error("INCOMPLETE_PAGE");
    rows.push(...part.rows.map((r, i) => ({ ...r, id: String(offset + i) })));
    io.progress(12 + Math.floor(70 * (index + 1) / pages), `\u5DF2\u6574\u7406\u7B2C${index + 1}/${pages}\u9875`);
  }
  const final = check(await read3());
  if (!final || final.collection?.total !== p.total || rows.length !== p.total) throw Error("INCOMPLETE_PAGE");
  return { ...first, sections: first.sections.map((s) => s.key === "records" ? { ...s, rows } : s) };
}

// packages/tx/dmp/universal-insight/operations.ts
function operate(op, target) {
  const find = (path) => Array.from(document.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === path);
  const state = (e) => Object.values(e?.vframe || {}).find((v) => v?.updater?.get)?.updater.get();
  if (op === "goods-tab") {
    const root2 = find("dmp-new/views/pages/universal-insight/items");
    const view = Object.values(root2?.vframe || {}).find((v) => v?.updater?.get);
    const mode4 = target === "goods-cate" ? "cate" : target === "goods-item" ? "item" : "";
    if (!mode4 || view?.updater.get().bizCode !== "dmp") return false;
    if (view.updater.get().selectedTab === `dmp-new/views/pages/universal-insight/items/${mode4}-list`) return true;
    const tabs = root2?.querySelector('[mx-view^="dmp-new/gallery/mx-tabs/box"]');
    const buttons = Array.from(tabs?.querySelectorAll("[mx-click]") || []).filter((e) => e.textContent?.trim() === (mode4 === "cate" ? "\u7C7B\u76EE" : "\u5B9D\u8D1D"));
    if (buttons.length !== 1) return false;
    buttons[0].click();
    return true;
  }
  if (op === "channel") {
    const root2 = find("dmp-new/views/pages/universal-insight/channels"), s = state(root2), type = target.replace("channels-", "");
    const tab = s?.tabs?.find((t) => String(t.value) === type);
    if (!tab) return false;
    if (String(s.channelType) === type) return true;
    const buttons = Array.from(root2?.querySelectorAll("[mx-click]") || []).filter((e) => e.textContent?.trim() === tab.text);
    if (buttons.length !== 1) return false;
    buttons[0].click();
    return true;
  }
  const mode3 = state(find("dmp-new/views/pages/universal-insight/items"))?.selectedTab;
  const root = mode3 === "dmp-new/views/pages/universal-insight/items/cate-list" ? find(mode3) : mode3 === "dmp-new/views/pages/universal-insight/items/item-list" ? find("dmp-new/views/pages/items/overview-new/item-list/index") : void 0;
  if (op === "size" && mode3 === "dmp-new/views/pages/universal-insight/items/item-list") {
    const view = Object.values(root?.vframe || {}).find((v) => v?.updater?.get);
    const s = view?.updater.get();
    if (target !== "100" || s?.bizCode !== "dmp" || String(s.type) !== "5" || String(s.indicatorType) !== "5" || typeof view?.render !== "function") return false;
    view.updater.set({ page: 1, pageSize: 100 });
    void view.render();
    return true;
  }
  const pager = root?.querySelector('[mx-view^="dmp-new/gallery/mx-pagination/index"]');
  if (!pager) return false;
  if (op === "size-open" || op === "size") {
    if (state(pager)?.sizesChange === false) return false;
    const dropdown2 = pager.querySelector('[mx-view^="dmp-new/gallery/mx-dropdown/bd"]');
    if (op === "size-open") {
      const trigger = dropdown2?.querySelector(".mx-trigger");
      if (!trigger) return false;
      trigger.click();
      return true;
    }
    if (!/^[1-9]\d*$/.test(target) || !dropdown2?.id || !state(pager).sizes?.includes(Number(target))) return false;
    const popup = document.getElementById("mx_output_" + dropdown2.id);
    const buttons = Array.from(popup?.querySelectorAll("[mx-click]") || []).filter((e) => e.textContent?.trim() === `${target}\u6761/\u9875` && e.getClientRects().length);
    if (buttons.length !== 1) return false;
    buttons[0].click();
    return true;
  }
  if (!/^[1-9]\d*$/.test(target)) return false;
  let button = Array.from(pager.querySelectorAll("a[mx-click]")).find((e) => e.textContent?.trim() === target);
  if (!button) {
    const input = pager.querySelector("input");
    if (!input) return false;
    input.value = target;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    button = Array.from(pager.querySelectorAll("button")).find((e) => e.textContent?.trim() === "\u8DF3\u8F6C");
  }
  if (!button || button.getAttribute("aria-disabled") === "true") return false;
  button.click();
  return true;
}
var operationScript = (op, target) => `(${operate.toString()})(${JSON.stringify(op)},${JSON.stringify(target)})`;

// packages/tx/dmp/universal-insight/goods-configuration.ts
async function readGoodsConfiguration() {
  const find = (path) => Array.from(document.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === path);
  const view = (e) => Object.values(e?.vframe || {}).find((v) => v?.updater?.get);
  const root = view(find("dmp-new/views/pages/universal-insight/index"));
  if (root?.updater.get().bizCode !== "dmp") return;
  const active = view(find("dmp-new/views/pages/items/overview-new/item-list/index"))?.updater.get();
  if (active?.bizCode === "dmp" && String(active.type) === "5" && String(active.indicatorType) === "5" && Array.isArray(active.inds) && active.inds.length) return active.inds;
  const key = Symbol.for("dabiai.universal.goods.indicatorConfiguration");
  const memory = window[key] ??= /* @__PURE__ */ new WeakMap();
  if (!memory.has(root)) memory.set(root, (async () => {
    await new Promise((resolve) => setTimeout(resolve, 5e3 + Math.floor(Math.random() * 3001)));
    if (view(find("dmp-new/views/pages/universal-insight/index")) !== root) return;
    try {
      const [bag] = await root.fetch([{ name: "dmp-advgateway_api_goods_shop_item_indicators_get", params: { bizCode: "dmp", type: 5 } }]);
      const fields2 = bag?.get("data");
      if (!Array.isArray(fields2) || !fields2.length || fields2.some((f) => !f.key || !f.name)) return;
      return fields2.map((f) => ({ ...f, value: f.key, text: f.name, pValue: f.parentKey }));
    } catch {
      return void 0;
    }
  })());
  const fields = await memory.get(root);
  return view(find("dmp-new/views/pages/universal-insight/index")) === root ? fields : void 0;
}

// packages/tx/dmp/universal-insight/reader.ts
function readUniversalInsight(h, itemDefinitions) {
  const { root, state, find, text: text2, result } = h;
  const base2 = "dmp-new/views/pages/universal-insight/", r = root(base2 + "index");
  const overview = state(find(base2 + "overview")), channel = state(find(base2 + "channels")), customer = state(find(base2 + "customer")), items = state(find(base2 + "items"));
  if (!r || [overview, channel, customer, items].some((s) => !s || ["attributionMode", "attributionScale", "benchmarkId"].some((k) => String(s[k]) !== String(r[k])))) return;
  const nativeRoot = Object.values(find(base2 + "index")?.vframe || {}).find((v) => v?.updater?.get);
  if (nativeRoot && typeof window !== "undefined") {
    const key = Symbol.for("dabiai.universal.goods.pageInstances");
    const registry = window[key] ??= { next: 0, roots: /* @__PURE__ */ new WeakMap() };
    if (!registry.roots.has(nativeRoot)) registry.roots.set(nativeRoot, ++registry.next);
    result.pageInstance = `${performance.timeOrigin}:${registry.roots.get(nativeRoot)}`;
  }
  const benchmark = r.benchmarkShops?.find((b) => String(b.benchmarkId) === String(r.benchmarkId));
  const common = { bizCode: text2(r.bizCode), attributionMode: text2(r.attributionMode), attributionScale: text2(r.attributionScale), benchmarkId: text2(r.benchmarkId), benchmarkMembers: (benchmark?.benchmarkMemberIds || []).map(String).sort() };
  if (!common.bizCode || !benchmark || [overview, customer, items].some((s) => !s.data || typeof s.data !== "object")) return;
  const benchmarkName = r.benchmarkShops?.find((b) => String(b.benchmarkId) === String(r.benchmarkId))?.benchmarkName;
  const commonNotes = [`\u5F52\u56E0\u8303\u56F4\uFF1A${text2(r.ATTR_SCALE_LIST?.find((x) => String(x.value) === common.attributionScale)?.text)}`, `\u5F52\u56E0\u6A21\u578B\uFF1A${text2(r.ATTR_MODEL_LIST?.find((x) => String(x.value) === common.attributionMode)?.text)}`, `\u7ADE\u5E97\u8303\u56F4\uFF1A${text2(benchmarkName)}`];
  const strip = (v) => {
    const e = document.createElement("div");
    e.innerHTML = text2(v);
    return text2(e.textContent);
  };
  const fmt = (v, kind = "", code = "") => {
    if (v == null || v === "" || ["-", "--"].includes(String(v))) return "";
    if (typeof v === "string" && /[~～%万千亿]/.test(v)) return text2(v);
    const n = Number(v);
    if (!Number.isFinite(n)) throw Error("INVALID_UNIVERSAL_VALUE");
    const rate5 = kind === 2 || String(kind).startsWith("rate"), money = /gmv|amt|cost|charge|price|orderValue|roi/i.test(code);
    const rendered = rate5 ? (n * 100).toFixed(2) + "%" : n.toFixed(/clickCost/i.test(code) ? 4 : money || kind === 1 || String(kind).startsWith("float") ? 2 : 0);
    return /^-0(?:\.0+)?%?$/.test(rendered) ? rendered.slice(1) : rendered;
  };
  const dates = (s) => {
    const v = { beginDate: text2(s.beginDate), endDate: text2(s.endDate), peerBeginDate: text2(s.peerBeginDate), peerEndDate: text2(s.peerEndDate) };
    if (Object.values(v).some((x) => !/^\d{4}-\d{2}-\d{2}$/.test(x))) throw Error("INVALID_UNIVERSAL_DATE");
    return v;
  };
  const period = (s) => `${s.beginDate} \u81F3 ${s.endDate}`;
  const sec = (key, title4, columns2, rows) => ({ key, title: title4, columns: columns2, rows: rows.map((cells, i) => ({ id: String(i), cells })) });
  const tree = (s, own = "shop") => {
    const fields2 = [];
    const walk = (xs) => {
      for (const f of xs) {
        if (f.value) fields2.push(f);
        if (f.subs && f.clickable !== false) walk(f.subs);
      }
    };
    if (!Array.isArray(s.indStructure?.subs)) throw Error("INDICATORS_MISSING");
    walk(s.indStructure.subs);
    return sec("summary", "\u6307\u6807\u6982\u51B5", ["\u6307\u6807", "\u672C\u671F", "\u5BF9\u6BD4\u671F", "\u53D8\u5316", "\u5360\u6BD4", ...s.benchmark ? ["\u540C\u884C\u672C\u671F", "\u540C\u884C\u5BF9\u6BD4\u671F", "\u540C\u884C\u53D8\u5316", "\u540C\u884C\u5360\u6BD4"] : [], "\u53E3\u5F84"], fields2.map((f) => {
      const d = f.data || {};
      return [text2(f.text), fmt(d[own], f.valueType, f.value), fmt(d[own + "Period"], f.valueType, f.value), fmt(d[own + "ChangeRate"], "rate"), f.noProportion ? "" : fmt(d[own + "Proportion"], "rate"), ...s.benchmark ? [fmt(d.bench, f.valueType, f.value), fmt(d.benchPeriod, f.valueType, f.value), fmt(d.benchChangeRate, "rate"), f.noProportion ? "" : fmt(d.benchProportion, "rate")] : [], strip(f.tip)];
    }));
  };
  const make = (key, title4, s, conditions, sections, notes = []) => ({ key, title: title4, period: period(s), conditions: { ...common, ...conditions }, notes: commonNotes.concat([`\u5206\u6790\u5468\u671F\uFF1A${period(s)}`, `\u5BF9\u6BD4\u5468\u671F\uFF1A${s.peerBeginDate} \u81F3 ${s.peerEndDate}`], notes), sections });
  const od = dates(overview), cd = dates(channel), gd = dates(items);
  if (![1, 7, 30].includes(Number(customer.datePeriod)) || !/^\d{4}-\d{2}-\d{2}$/.test(customer.endDate)) return;
  const end = Date.parse(customer.endDate + "T00:00:00Z"), days = Number(customer.datePeriod), day2 = (x) => new Date(x).toISOString().slice(0, 10);
  const nd = { beginDate: day2(end - (days - 1) * 864e5), endDate: customer.endDate, peerBeginDate: day2(end - (2 * days - 1) * 864e5), peerEndDate: day2(end - days * 864e5) };
  const defs = channel.indGroups?.flatMap((g) => g.inds || []);
  if (!Array.isArray(defs) || defs.some((f) => !f) || !Array.isArray(channel.list)) return;
  const channelColumns = ["\u573A\u666F\u540D\u79F0", ...defs.flatMap((f) => {
    const label = text2(f.text);
    return ["bg", "original"].includes(f.valueType) ? [label] : [label, label + "\u5BF9\u6BD4", ...channel.benchmark && !f.hideBench ? [label + "\u540C\u884C", label + "\u540C\u884C\u5BF9\u6BD4"] : []];
  })];
  const channelRows = [];
  const metricCells = (row3, f) => {
    const d = row3[f.value], value = d && typeof d === "object" ? d.channel : d;
    const main = fmt(value, f.valueType, f.value);
    if (["bg", "original"].includes(f.valueType)) return [main];
    return [main, fmt(d?.channelChangeRate, "rate"), ...channel.benchmark && !f.hideBench ? [fmt(d?.bench, f.valueType, f.value), fmt(d?.benchChangeRate, "rate")] : []];
  };
  const visit = (rows, parent = "") => {
    for (const row3 of rows) {
      const name = row3.isTotal ? text2(channel.tabs?.find((t) => t.value === channel.channelType)?.text) + "\u603B\u8BA1" : text2(row3.channelName);
      channelRows.push([parent ? parent + "-" + name : name, ...defs.flatMap((f) => metricCells(row3, f))]);
      if (Array.isArray(row3.subChannels)) visit(row3.subChannels, parent ? parent + "-" + name : name);
    }
  };
  visit(channel.list);
  const mode3 = String(items.selectedTab).endsWith("/cate-list") ? "cate" : "item";
  const detailPath = mode3 === "cate" ? base2 + "items/cate-list" : "dmp-new/views/pages/items/overview-new/item-list/index";
  const el = find(detailPath), list = state(el);
  if (!list || !Array.isArray(list.list) || ["beginDate", "endDate", "peerBeginDate", "peerEndDate", "attributionScale", "attributionMode"].some((k) => text2(list[k]) !== text2(items[k])) || mode3 === "item" && (String(list.type) !== "5" || String(list.indicatorType) !== "5")) return;
  const fields = mode3 === "cate" ? list.indGroups?.flatMap((g) => g.inds || []) : list.indicators;
  if (!Array.isArray(fields) || fields.some((f) => !f)) return;
  const page2 = Number(list.page), size = Number(list.pageSize), total = Number(list.pager?.total);
  if (![page2, size, total].every(Number.isSafeInteger) || page2 < 1 || size < 1 || total < 0 || Number(list.pager.currentPage) !== page2 || Number(list.pager.pageSize) !== size || Number(list.pager.position) !== (page2 - 1) * size || list.list.length !== Math.min(size, Math.max(0, total - (page2 - 1) * size))) return;
  const pager = state(el?.querySelector('[mx-view^="dmp-new/gallery/mx-pagination/index"]') || void 0);
  const sizes = mode3 === "cate" && pager?.sizesChange !== false && Array.isArray(pager?.sizes) ? pager.sizes.map(Number).filter((v) => Number.isSafeInteger(v) && v > 0) : [];
  const selectedPeer = mode3 === "item" && !!list.benchmark;
  const columns = mode3 === "cate" ? ["\u7C7B\u76EEID", "\u7C7B\u76EE\u540D\u79F0", ...fields.flatMap((f) => [text2(f.text), text2(f.text) + "\xB7\u5BF9\u6BD4\u671F", text2(f.text) + "\xB7\u53D8\u5316"])] : ["\u5B9D\u8D1DID", "\u5B9D\u8D1D\u5B8C\u6574\u540D\u79F0", "\u4E0A\u67B6\u5929\u6570", "\u751F\u547D\u5468\u671F", "\u652F\u4ED8\u91D1\u989D\u7C7B\u76EE\u6392\u540D", "\u8F8330\u5929\u524D\u6392\u540D\u53D8\u5316", "\u6D1E\u5BDF\u6807\u7B7E", ...fields.flatMap((f) => [text2(f.text), text2(f.text) + "\xB7\u73AF\u6BD4", ...selectedPeer ? [text2(f.text) + "\xB7\u540C\u884C", text2(f.text) + "\xB7\u540C\u884C\u53E3\u5F84"] : []])];
  const detail = { key: "records", title: mode3 === "cate" ? "\u7C7B\u76EE\u660E\u7EC6" : "\u5B9D\u8D1D\u660E\u7EC6", columns, rows: list.list.map((row3, index) => {
    const id = mode3 === "cate" ? row3.cateId : row3.id;
    if (!id || typeof id === "number" && !Number.isSafeInteger(id)) throw Error("INVALID_ITEM_ID");
    const cells = mode3 === "cate" ? [text2(id), text2(row3.cateName), ...fields.flatMap((f) => {
      const d = row3[f.value] || {}, a = d.own, b = d.ownPeriod;
      return [fmt(a, f.valueType, f.value), fmt(b, f.valueType, f.value), a != null && b != null && Number(b) !== 0 ? fmt((Number(a) - Number(b)) / Number(b), "rate") : ""];
    })] : [text2(id), text2(row3.name), text2(row3.onlineDays), (row3.lifeCycleList || []).map((x) => text2(x.lifeCycleDesc)).join("\u3001"), text2(row3.cateRankDesc), strip(row3.cateRankComparison), (row3.itemLabelsV2 || []).map((x) => text2(x.name)).join("\u3001"), ...fields.flatMap((f) => {
      const d = row3.indicators?.find((x) => x.key === f.value), peer = selectedPeer && !f.disablePeerValue && f.value !== "alipayAmt";
      return [fmt(d?.value, f.valueType, f.value), fmt(d?.growthRate, "rate"), ...selectedPeer ? [peer ? fmt(d?.generalizedPeerValue ?? d?.peerValue, f.valueType, f.value) : "", peer ? text2(d?.comparisonName) : ""] : []];
    })];
    return { id: String((page2 - 1) * size + index), cells };
  }) };
  const filtered = mode3 === "item" ? list : {};
  const listConditions = { cateId: text2(filtered.cateId), lifeStageCodes: filtered.lifeStageCodes || [], itemLabels: filtered.itemLabels || [], potentialLevels: filtered.potentialLevels || [], priceLevels: filtered.priceLevels || [], keyword: text2(filtered.keyword), cate1Id: text2(filtered.cate1Id), cate2Id: text2(filtered.cate2Id), leafCateId: text2(filtered.leafCateId) };
  const goods = make("goods-" + mode3, mode3 === "cate" ? "\u8D27\u54C1\u7BA1\u7406\xB7\u7C7B\u76EE" : "\u8D27\u54C1\u7BA1\u7406\xB7\u5B9D\u8D1D", gd, { ...gd, benchmark: !!items.benchmark, mode: mode3, ...listConditions, itemBenchmark: selectedPeer, orderIndicator: mode3 === "cate" ? text2(list.orderIndicator ?? "alipayAmt") : text2(list.orderIndicator), orderType: mode3 === "cate" ? text2(list.orderType ?? "desc") : text2(list.orderType), fields: fields.map((f) => f.value) }, [tree(items, "own"), detail], [`\u660E\u7EC6\u8303\u56F4\uFF1A\u5F53\u524D\u7B5B\u9009\u4E0B\u7684${total}\u4E2A${mode3 === "cate" ? "\u7C7B\u76EE" : "\u5B9D\u8D1D"}\u3002`, "\u6C47\u603B\u4E0E\u660E\u7EC6\u5206\u522B\u4FDD\u5B58\uFF0C\u4E0D\u80FD\u5C06\u660E\u7EC6\u7B80\u5355\u76F8\u52A0\u66FF\u4EE3\u5168\u5E97\u6C47\u603B\u3002", ...mode3 === "item" ? ["\u5B9D\u8D1D\u540C\u884C\u4E3A\u5404\u6307\u6807\u6807\u660E\u7684\u540C\u884C\u540C\u5C42\uFF1B\u4E0E\u4E0A\u65B9\u751F\u547D\u5468\u671F\u6C47\u603B\u7684\u540C\u884C\u7EDF\u8BA1\u8303\u56F4\u4E0D\u540C\u3002"] : []]);
  goods.collection = { type: "universal-goods", mode: mode3, offset: (page2 - 1) * size, size, total, maxSize: mode3 === "item" ? 100 : sizes.length ? Math.max(...sizes) : size, selectableSize: sizes.length > 0 };
  result.scope = { ...common };
  result.filterLabels = commonNotes.concat([`\u7ECF\u8425\u603B\u89C8\uFF1A${period(od)}`, `\u6E20\u9053\uFF1A${period(cd)}\uFF1B${text2(channel.diffName) || "\u5F53\u524D\u5E97\u94FA"}`, `\u65B0\u8001\u5BA2\uFF1A${period(nd)}`, `\u8D27\u54C1\uFF1A${period(gd)}`]);
  result.datasets = [make("overview", "\u7ECF\u8425\u603B\u89C8", od, { ...od, benchmark: !!overview.benchmark }, [tree(overview)]), make("channels-" + channel.channelType, "\u6E20\u9053\u8868\u73B0\xB7" + text2(channel.tabs?.find((t) => t.value === channel.channelType)?.text), cd, { ...cd, benchmark: !!channel.benchmark, channelType: channel.channelType, diffType: channel.diffType, diffValue: channel.diffValue || "", fields: defs.map((f) => f.value) }, [sec("channels", "\u6E20\u9053\u8868\u73B0", channelColumns, channelRows)], [`\u5206\u6790\u5BF9\u8C61\uFF1A${text2(channel.diffName) || "\u5F53\u524D\u5E97\u94FA"}`]), make("customers", "\u65B0\u8001\u5BA2\u5206\u6790", nd, { ...nd, benchmark: !!customer.benchmark }, [tree(customer)], ["\u5BF9\u6BD4\u4E3A\u76F8\u90BB\u7B49\u957F\u5468\u671F\u3002"]), goods];
  const active = result.datasets[1];
  active.unselected = String(channel.diffType) === "5" && !channel.diffValue;
  active.unreadable = !active.unselected && channel.list.length === 0;
  const cache = window.seajs?.cache || {};
  const constant = Object.entries(cache).find(([k]) => /\/universal-insight\/constant(?:\.js)?$/.test(k))?.[1];
  const all = constant?.exports?.CHANNEL_IND_GROUPS?.flatMap((g) => g.inds || []);
  if (!Array.isArray(all)) return;
  result.channelDefaults = channel.tabs.map((tab) => ({ ...active, key: "channels-" + tab.value, title: "\u6E20\u9053\u8868\u73B0\xB7" + text2(tab.text), unloaded: true, unreadable: false, sections: [], conditions: { ...active.conditions, channelType: tab.value, fields: all.filter((f) => f.channelTypes?.some((v) => String(v) === String(tab.value)) && (!f.diffTypes || f.diffTypes.includes(channel.diffType)) && f.default).map((f) => f.value) } }));
  const nativeConstant = Object.entries(globalThis.window?.seajs?.cache || {}).find(([k]) => /\/universal-insight\/constant(?:\.js)?$/.test(k))?.[1];
  const cateFields = nativeConstant?.exports?.ITEM_LIST_INDICATORS?.flatMap((g) => g.inds || []).filter((f) => f.default);
  const params = new URLSearchParams(location.hash.split("?")[1] || "");
  const emptyFilters = { cateId: "", lifeStageCodes: [], itemLabels: [], potentialLevels: [], priceLevels: [], keyword: "", cate1Id: "", cate2Id: "", leafCateId: "" };
  const defaultDataset = (kind, fs) => {
    const peer = kind === "item" && !!items.benchmark;
    const defaultColumns = kind === "cate" ? ["\u7C7B\u76EEID", "\u7C7B\u76EE\u540D\u79F0", ...fs.flatMap((f) => [text2(f.text), text2(f.text) + "\xB7\u5BF9\u6BD4\u671F", text2(f.text) + "\xB7\u53D8\u5316"])] : ["\u5B9D\u8D1DID", "\u5B9D\u8D1D\u5B8C\u6574\u540D\u79F0", "\u4E0A\u67B6\u5929\u6570", "\u751F\u547D\u5468\u671F", "\u652F\u4ED8\u91D1\u989D\u7C7B\u76EE\u6392\u540D", "\u8F8330\u5929\u524D\u6392\u540D\u53D8\u5316", "\u6D1E\u5BDF\u6807\u7B7E", ...fs.flatMap((f) => [text2(f.text), text2(f.text) + "\xB7\u73AF\u6BD4", ...peer ? [text2(f.text) + "\xB7\u540C\u884C", text2(f.text) + "\xB7\u540C\u884C\u53E3\u5F84"] : []])];
    return {
      ...goods,
      key: "goods-" + kind,
      title: kind === "cate" ? "\u8D27\u54C1\u7BA1\u7406\xB7\u7C7B\u76EE" : "\u8D27\u54C1\u7BA1\u7406\xB7\u5B9D\u8D1D",
      collection: void 0,
      unloaded: true,
      conditions: { ...goods.conditions, mode: kind, ...emptyFilters, keyword: kind === "item" ? text2(params.get("keyword")) : "", itemBenchmark: peer, orderIndicator: kind === "cate" ? "alipayAmt" : "", orderType: kind === "cate" ? "desc" : "", fields: fs.map((f) => f.value) },
      notes: goods.notes.filter((n) => !n.startsWith("\u660E\u7EC6\u8303\u56F4\uFF1A")),
      sections: [{ ...goods.sections[0], rows: [] }, { key: "records", title: kind === "cate" ? "\u7C7B\u76EE\u660E\u7EC6" : "\u5B9D\u8D1D\u660E\u7EC6", columns: defaultColumns, rows: [] }]
    };
  };
  result.goodsDefaults = [
    ...Array.isArray(cateFields) && cateFields.length ? [defaultDataset("cate", cateFields)] : [],
    ...!params.get("cateId") && itemDefinitions?.some((f) => f.default) ? [defaultDataset("item", itemDefinitions.filter((f) => f.default))] : []
  ];
  result.ready = true;
}

// packages/tx/dmp/universal-insight/probe.ts
function readNavigation(header, nav) {
  const route = "/universal-insight/index";
  const menu = Array.isArray(header?.menus) ? header.menus.find((m) => m?.id === header.curMenuId && m.has !== false) : void 0;
  if (!menu || typeof header.path !== "string" || header.path.split("?")[0] !== route) return {};
  const groups = Array.isArray(nav?.subs) ? nav.subs : menu.subs;
  for (const group of Array.isArray(groups) ? groups : []) {
    if (!group || group.has === false || !Array.isArray(group.thirds)) continue;
    const leaf = group.thirds.find((t) => t.has !== false && (t.path || t.originPath)?.split("?")[0] === route);
    if (!leaf?.name) continue;
    const clean = (v) => typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "";
    const pageTitle2 = clean(leaf.name);
    if (!pageTitle2) continue;
    return { pageTitle: pageTitle2, navigation: [clean(menu.name), group.hideTitle ? "" : clean(group.name), pageTitle2].filter(Boolean) };
  }
  return {};
}
function readPage(reader, navigationReader = readNavigation) {
  const find = (path) => Array.from(document.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === path);
  const state = (e) => Object.values(e?.vframe || {}).find((v) => typeof v?.updater?.get === "function")?.updater.get();
  const text2 = (v) => v == null ? "" : String(v).replace(/[\ue000-\uf8ff]/g, "").replace(/\s+/g, " ").trim();
  const result = { ready: false, account: "", shopName: "", scope: {}, datasets: [], filterLabels: [], channelDefaults: [] };
  const root = (path) => {
    const s = state(find(path));
    result.account = text2(s?.user?.loginUser?.shopId);
    result.shopName = text2(s?.user?.loginUser?.nickname);
    return s;
  };
  if (document.readyState !== "complete") return result;
  Object.assign(result, navigationReader(state(find("dmp-new/views/partials/header")), state(find("dmp-new/views/partials/nav"))));
  try {
    reader({ find, state, text: text2, root, result });
  } catch {
    result.ready = false;
  }
  if (Array.from(document.querySelectorAll(".mx-loading-def")).some((e) => e.getClientRects().length)) result.ready = false;
  return result;
}
var probe = `(async()=>{const definitions=await (${readGoodsConfiguration.toString()})();return (${readPage.toString()})(h=>(${readUniversalInsight.toString()})(h,definitions),${readNavigation.toString()})})()`;

// packages/tx/dmp/universal-insight/actions.ts
var ACTION = "dmp.universalInsight.export";
var CANCEL = "dmp.universalInsight.cancel";
function createActions() {
  const active = /* @__PURE__ */ new Map();
  const run = async (c) => {
    const runId = `dmp-universal-${Date.now()}`;
    if (c.capability === CANCEL) {
      active.get(c.tabId)?.abort();
      return { status: "done", runId, message: "\u5BFC\u51FA\u5DF2\u505C\u6B62\u3002" };
    }
    if (active.has(c.tabId)) return { status: "error", runId, message: "\u6B63\u5728\u6574\u7406\u62A5\u8868\uFF0C\u8BF7\u7A0D\u5019\u3002" };
    const controller = new AbortController(), signal = controller.signal;
    active.set(c.tabId, controller);
    try {
      const { snapshot, dataset } = c.payload;
      if (c.capability !== ACTION || dataset.unselected) throw Error("INVALID_ACTION");
      validate(snapshot);
      (0, import_plugins.updateActionStatus)({ phase: "running", progress: 8, message: `\u6B63\u5728\u51C6\u5907${dataset.title}` });
      let id = identity(snapshot, dataset), output = dataset;
      const cached = dataset.period ? import_plugins.resourceCache.get(id) : void 0;
      let files = cached?.phase === "ready" && cached.fileId && cached.outputPath && cached.metadata?.complete === true ? [{ path: cached.outputPath, fileId: cached.fileId }] : [];
      if (!files.length) {
        const read3 = async () => {
          signal.throwIfAborted();
          if (!matches(String(await (0, import_plugins.evalPage)("location.href")))) throw Error("ACTION_CANCELLED");
          return await (0, import_plugins.evalPage)(probe);
        };
        output = await collect(snapshot, dataset, {
          read: read3,
          operate: async (op, target) => {
            signal.throwIfAborted();
            return !!await (0, import_plugins.evalPage)(operationScript(op, target));
          },
          cancelled: () => signal.aborted,
          wait: (ms) => new Promise((resolve, reject) => {
            signal.throwIfAborted();
            const cancel = () => {
              clearTimeout(timer);
              reject(Error("ACTION_CANCELLED"));
            };
            const timer = setTimeout(() => {
              signal.removeEventListener("abort", cancel);
              resolve();
            }, ms);
            signal.addEventListener("abort", cancel, { once: true });
          }),
          progress: (progress, message) => (0, import_plugins.updateActionStatus)({ phase: "running", progress, message })
        });
        if (dataset.period && canonical(identity(snapshot, output)) !== canonical(id)) throw Error("ACTION_CANCELLED");
        id = identity(snapshot, output);
        const csv = table(snapshot, output);
        signal.throwIfAborted();
        (0, import_plugins.updateActionStatus)({ phase: "running", progress: 94, message: `\u6B63\u5728\u4FDD\u5B58${dataset.title}` });
        const shop = snapshot.shopName.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_");
        const saved = await import_plugins.resourceCache.run(id, () => (0, import_plugins.saveCSV)({ path: `\u8FBE\u6469\u76D8/${shop}/\u5168\u57DF\u6D1E\u5BDF`, tables: [csv], resourceCacheMetadata: { complete: true, sections: output.sections.map((s) => ({ title: s.title, records: s.rows.length })) } }));
        if (!saved.ok || saved.saved.length !== 1 || !saved.saved[0].fileId) throw Error("SAVE_FAILED");
        files = saved.saved;
      }
      signal.throwIfAborted();
      const description = `${dataset.title}\uFF1B\u5E97\u94FA\uFF1A${snapshot.shopName}\uFF1B${output.period}\u3002${output.notes.join(" ")}`;
      return { status: "done", runId, message: `${dataset.title}\u5DF2\u4FDD\u5B58\u3002`, count: 1, outputFiles: files.map((f) => f.path), fileIds: files.map((f) => f.fileId), context: { persistReferenceResult: true, referenceOutputFiles: files.map((f) => f.path), referenceMarkdown: description, summary: description } };
    } catch (error) {
      const code = error instanceof Error ? error.message : String(error), cancelled = signal.aborted || code === "ACTION_CANCELLED";
      import_plugins.logger.debug("Dmp universal insight export failed", { code });
      return { status: "error", runId, errorCode: cancelled ? "ACTION_CANCELLED" : "DMP_UNIVERSAL_EXPORT_FAILED", message: cancelled ? "\u5BFC\u51FA\u5DF2\u505C\u6B62\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u91CD\u65B0\u64CD\u4F5C\u3002" : "\u6587\u4EF6\u6682\u672A\u5B8C\u6574\u4FDD\u5B58\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002" };
    } finally {
      active.delete(c.tabId);
    }
  };
  return { run, busy: (tab) => active.has(tab) };
}

// packages/tx/dmp/universal-insight/index.ts
function createUniversalPage() {
  const actions = createActions();
  const cache = /* @__PURE__ */ new Map();
  const goodsKnown = /* @__PURE__ */ new Map();
  const openings = /* @__PURE__ */ new Map();
  const read3 = async (c) => {
    if (!matches(c.url)) return null;
    const tab = String(c.tabId ?? c.pageIdentity), old = cache.get(tab);
    if (actions.busy(c.tabId ?? null)) return old?.result ?? null;
    const s = await c.eval(probe);
    try {
      validate(s);
    } catch {
      cache.delete(tab);
      return null;
    }
    const stamp = canonical(s);
    if (old?.stamp !== stamp) {
      cache.set(tab, { stamp });
      return null;
    }
    const active = s.datasets.find((d) => d.key.startsWith("channels-"));
    const query = canonical([s.pageInstance, goodsScope(s)]), previous = goodsKnown.get(tab);
    const goods = goodsSlots(s, previous?.query === query ? previous.datasets : []);
    goodsKnown.set(tab, { query, datasets: goods.filter((d) => d.sections.length).map((d) => ({ ...d, unloaded: true, sections: d.sections.map((section) => ({ ...section, rows: [] })) })) });
    if (goodsKnown.size > 30) goodsKnown.delete(goodsKnown.keys().next().value);
    const datasets = s.datasets.flatMap((d) => d === active ? s.channelDefaults.map((def) => def.key === d.key ? d : def) : goodsTitles[d.key] ? goods : [d]);
    const key = conversationKey(s);
    const resources = datasets.map((d) => {
      const file = d.period ? identity(s, d) : null;
      return {
        id: `dmp:universal:${d.key}:${file?.sourceIdentity ?? "pending"}`,
        title: d.title,
        type: "data-table",
        previewable: true,
        actions: [{ id: "download", type: "download", capability: ACTION, label: "\u5BFC\u51FA", defaultState: d.unselected || d.unreadable ? "disabled" : "ready", tooltip: d.unselected ? "\u8BF7\u5148\u9009\u62E9\u5206\u6790\u5BF9\u8C61" : d.unreadable ? "\u6E20\u9053\u6570\u636E\u5C1A\u672A\u786E\u8BA4\uFF0C\u8BF7\u5F85\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5" : void 0, payload: { snapshot: s, dataset: d }, metadata: {
          initialProgress: 8,
          blockInteraction: needsInteraction(d) || Boolean(goodsTitles[d.key]) && !s.datasets.some((active2) => active2.key === d.key),
          cancelOnDeactivate: true,
          cancelCapability: CANCEL,
          cancelActionId: "cancel-universal",
          silentCancelErrorCodes: "ACTION_CANCELLED",
          runningMessage: `\u6B63\u5728\u51C6\u5907${d.title}`,
          runningLabel: "\u5BFC\u51FA\u4E2D",
          doneLabel: "\u9884\u89C8",
          doneTooltip: "\u5DF2\u5BFC\u51FA\uFF0C\u70B9\u51FB\u9884\u89C8",
          errorLabel: "\u91CD\u8BD5",
          ...file ? { cacheResourceKind: file.resourceKind, cacheSourceIdentity: file.sourceIdentity, cacheDateBucket: false, cacheLabel: d.title } : {}
        } }],
        metadata: { cardActionId: "download", doneAction: "preview" }
      };
    });
    if (!openings.has(key)) openings.set(key, `${s.filterLabels.join("  \n")}

\u7528 **\`@\u7ECF\u8425\u603B\u89C8\`**\u3001**\`@${active.title}\`** \u548C **\`@\u65B0\u8001\u5BA2\u5206\u6790\`** \u5206\u6790\u7ECF\u8425\u53D8\u5316\u3001\u6E20\u9053\u8D21\u732E\u548C\u5BA2\u6237\u8868\u73B0\u3002\u5404\u6587\u4EF6\u4FDD\u7559\u81EA\u5DF1\u7684\u5206\u6790\u5468\u671F\u548C\u5BF9\u6BD4\u8303\u56F4\u3002`);
    const suggestions = [
      { key: "overview", label: "\u5E97\u94FA\u7ECF\u8425\u6709\u54EA\u4E9B\u53D8\u5316\uFF1F", task: "\u5206\u6790\u672C\u5E97\u6210\u4EA4\u4E0E\u5E7F\u544A\u8D21\u732E\u7684\u53D8\u5316\uFF0C\u4FDD\u7559\u5F53\u524D\u5F52\u56E0\u548C\u5BF9\u6BD4\u5468\u671F" },
      { key: active.key, label: "\u54EA\u4E9B\u6E20\u9053\u503C\u5F97\u5173\u6CE8\uFF1F", task: "\u6BD4\u8F83\u6E20\u9053\u6295\u5165\u3001\u6210\u4EA4\u548C\u8F6C\u5316\u8868\u73B0\uFF0C\u533A\u5206\u6C47\u603B\u3001\u5B50\u6E20\u9053\u53CA\u540C\u884C\u8303\u56F4" },
      { key: "customers", label: "\u65B0\u8001\u5BA2\u8868\u73B0\u5982\u4F55\uFF1F", task: "\u6BD4\u8F83\u65B0\u8001\u5BA2\u6210\u4EA4\u3001\u4EBA\u6570\u548C\u5BA2\u5355\u4EF7\uFF0C\u4E0D\u628A\u76F8\u5173\u53D8\u5316\u5F53\u6210\u56E0\u679C" }
    ].flatMap((q) => {
      const i = datasets.findIndex((d) => d.key === q.key && !d.unselected && !d.unreadable);
      return i < 0 ? [] : [{ id: `analyze-${q.key}`, label: q.label, prompt: `\u8BF7\u6839\u636E @${datasets[i].title}\uFF0C${q.task}\uFF1B\u7F3A\u503C\u4E0D\u5F53\u6210\u96F6\u3002`, requiredResources: [{ resourceId: resources[i].id, actionId: "download" }] }];
    });
    const result = { data: s, viewModel: {
      schemaVersion: 1,
      site: "generic",
      platform: "taobao-family",
      module: "dmp-universal-insight",
      pageType: "seller-admin",
      metaInfo: dmpShopMetaInfo(s.account, s.shopName),
      identity: { key, stableKey: key, sourceUrl: c.url, sourceTitle: `\u8FBE\u6469\u76D8 \xB7 ${s.pageTitle || "\u5168\u57DF\u6D1E\u5BDF"}`, entityType: "report", entityId: "universal-insight" },
      scope: { entityKey: key, cacheKey: identity(s, s.datasets[0]).targetKey },
      refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
      card: { title: ["\u8FBE\u6469\u76D8", ...s.navigation || ["\u8425\u9500\u51B3\u7B56", "\u5168\u57DF\u6D1E\u5BDF"]].join(" > "), info: { title: s.pageTitle || "\u5168\u57DF\u6D1E\u5BDF", tags: [s.shopName] }, sections: [{ id: "universal-exports", kind: "resources", title: "\u5BFC\u51FA\u62A5\u8868", resourceIds: resources.map((r) => r.id) }] },
      resources,
      references: resources.map((r) => ({ token: `@${r.title}`, label: r.title, resourceId: r.id, bindToResource: true, onPrepareError: "stop" })),
      suggestions,
      message: openings.get(key),
      interaction: { composerEnabled: true }
    } };
    cache.set(tab, { stamp, result });
    if (cache.size > 30) cache.delete(cache.keys().next().value);
    return result;
  };
  return {
    id: "dmp:universal-insight",
    match: (c) => matches(c.url),
    extract: async (c) => {
      for (let n = 0; n < 40; n++) {
        try {
          const result = await read3(c);
          if (result) return result;
          if (!matches(String(await c.eval("location.href")))) return null;
        } catch {
          return null;
        }
        ;
        await c.sleep(1e3);
      }
      ;
      return null;
    },
    actions: { [ACTION]: actions.run, [CANCEL]: actions.run },
    observations: (c) => matches(c.url) ? [{ id: "universal-state", mode: "poll", lifecycle: "page", intervalMs: 1500, runImmediately: true }] : [],
    observe: async (c) => c.event.mode === "poll" ? read3(c) : null
  };
}
var dmpUniversalInsightPage = createUniversalPage();

// packages/tx/dmp/item-insight/index.ts
var import_plugins5 = require("@dabi/plugins");

// packages/tx/dmp/item-assets/actions.ts
var import_plugins2 = require("@dabi/plugins");

// packages/tx/dmp/util.ts
var DMP_HOST = "dmp.taobao.com";
var DMP_SHELL_PATH = "/index_new.html";
var DMP_HOME_ROUTE = "/home-new/index";
var DMP_MARKET_RANK_ROUTE = "/compete/market-rank";
var DMP_COMPETE_ROUTE = "/compete/compete-situation";
var DMP_COMPETE_DETECT_ROUTE = "/compete/compete-detect";
var DMP_GROWUP_PATH_ROUTE = "/items/growup-path";
var DMP_SHOP_INSIGHT_ROUTE = "/items/shop-insight";
var DMP_CATEGORY_INSIGHT_ROUTE = "/items/pinxian/index";
var DMP_AUDIENCE_ROUTES = [];
function text(value) {
  return value == null ? "" : String(value).replace(/\s+/g, " ").trim();
}
function record2(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}
function array(value) {
  return Array.isArray(value) ? value : [];
}
function numberValue(value, fallback = 0) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const parsed = Number(String(value ?? "").replace(/,/g, ""));
  return Number.isFinite(parsed) ? parsed : fallback;
}
function formatNumericText(value) {
  return text(value).replace(/[+-]?\d[\d,]*(?:\.\d+)?/g, (token) => {
    const sign = /^[+-]/.test(token) ? token[0] : "";
    const unsigned = sign ? token.slice(1) : token;
    const [integerPart, decimalPart] = unsigned.replace(/,/g, "").split(".");
    const grouped6 = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${sign}${grouped6}${decimalPart == null ? "" : `.${decimalPart}`}`;
  });
}
function parseDmpUrl(value) {
  try {
    const url = new URL(value);
    if (url.hostname.toLowerCase() !== DMP_HOST || url.pathname !== DMP_SHELL_PATH) return null;
    const rawHash = url.hash.replace(/^#!/, "").replace(/^#/, "");
    const route = (rawHash.split("?")[0] || "/").replace(/\/+$/, "") || "/";
    return { route: route.startsWith("/") ? route : `/${route}`, url };
  } catch {
    return null;
  }
}
function isDmpMarketRankUrl(value) {
  return parseDmpUrl(value)?.route === DMP_MARKET_RANK_ROUTE;
}
function isDmpHomeUrl(value) {
  return parseDmpUrl(value)?.route === DMP_HOME_ROUTE;
}
function isDmpCompeteUrl(value) {
  return parseDmpUrl(value)?.route === DMP_COMPETE_ROUTE;
}
function isDmpCompeteDetectUrl(value) {
  return parseDmpUrl(value)?.route === DMP_COMPETE_DETECT_ROUTE;
}
function isDmpGrowupPathUrl(value) {
  return parseDmpUrl(value)?.route === DMP_GROWUP_PATH_ROUTE;
}
function isDmpShopInsightUrl(value) {
  return parseDmpUrl(value)?.route === DMP_SHOP_INSIGHT_ROUTE;
}
function isDmpCategoryInsightUrl(value) {
  return parseDmpUrl(value)?.route === DMP_CATEGORY_INSIGHT_ROUTE;
}
function isDmpAudienceUrl(value) {
  const parsed = parseDmpUrl(value);
  return Boolean(parsed && DMP_AUDIENCE_ROUTES.includes(parsed.route));
}
function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).filter(([, item]) => item !== void 0 && typeof item !== "function").sort(([left], [right]) => left.localeCompare(right)).map(([key, item]) => [key, stable(item)]));
}
function stableString(value) {
  try {
    return JSON.stringify(stable(value));
  } catch {
    return "";
  }
}
function safeFilePart(value, fallback) {
  let cleaned = text(value || fallback).replace(/[\\/:*?"<>|]/g, "").replace(/[\s.]+$/g, "").slice(0, 100);
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(cleaned)) cleaned = `_${cleaned}`;
  return cleaned || fallback;
}
function inferKind(route, raw) {
  if (route === DMP_HOME_ROUTE && raw.home) return "home";
  if (route === DMP_MARKET_RANK_ROUTE && raw.marketRank) return "market-rank";
  if (route === DMP_COMPETE_ROUTE && raw.compete) return "compete";
  if (route === DMP_GROWUP_PATH_ROUTE && raw.growupPath) return "growup-path";
  if (raw.audience) return "audience";
  return null;
}
function datasetSource(kind, data) {
  if (kind === "home") {
    return {
      shopName: text(data.shopName),
      beginDate: text(data.beginDate),
      endDate: text(data.endDate),
      peerBeginDate: text(data.peerBeginDate),
      peerEndDate: text(data.peerEndDate),
      attributionPeriod: text(data.attributionPeriod)
    };
  }
  if (kind === "market-rank") {
    const state = record2(data.state);
    return {
      cateId: text(state.cateId),
      periodType: text(state.periodType),
      date: text(state.date),
      subjectType: text(data.subjectType),
      priceSelected: text(state.priceSelected),
      propertyFirstSelected: text(state.propertyFirstSelected),
      propertySecondSelected: array(state.propertySecondSelected).map(text).filter(Boolean).sort(),
      selectedTagId: text(state.selectedTagId),
      selectedCrowdSubValue: text(state.selectedCrowdSubValue),
      searchKeyword: text(state.searchKeyword)
    };
  }
  if (kind === "compete") {
    const active = record2(data.active);
    return {
      mode: data.mode,
      competitionType: active.competitionType,
      entityId: active.entityId,
      competitorIds: active.competitorIds,
      beginDate: active.beginDate,
      endDate: active.endDate,
      peerBeginDate: active.peerBeginDate,
      peerEndDate: active.peerEndDate
    };
  }
  if (kind === "growup-path") {
    const comparisonStartDate = text(data.comparisonStartDate);
    const comparisonEndDate = text(data.comparisonEndDate);
    return {
      itemId: text(data.itemId) || "pending",
      competitorId: text(data.competitorId),
      startDate: text(data.startDate),
      endDate: text(data.endDate),
      ...comparisonStartDate || comparisonEndDate ? { comparisonStartDate, comparisonEndDate } : {}
    };
  }
  const config = record2(data.config);
  return {
    currentTab: data.currentTab,
    analysisObj: config.analysisObj,
    analysisObjCompare: config.analysisObjCompare,
    currentCompareType: config.currentCompareType,
    showCompare: config.showCompare
  };
}
function idFromMeta(value) {
  return text(value).match(/(?:^|\b)ID\s*[:：]?\s*([\w-]+)/i)?.[1] || "";
}
function competeObjectTags(data, active) {
  const objects = record2(data.objects);
  const primary = record2(objects.primary);
  const compare = record2(objects.compare);
  const states = [active, record2(data.base), record2(data.flow), record2(data.crowd), record2(data.control)];
  const firstValue2 = (keys) => states.flatMap((state) => keys.map((key) => state[key])).find(Boolean);
  const firstList = (key) => states.map((state) => array(state[key])).find((items) => items.length) || [];
  const isProduct = text(active.competitionType) === "2";
  const noun = isProduct ? "\u5546\u54C1" : "\u5E97\u94FA";
  const competitorIds = firstList("competitorIds").map(text).filter(Boolean);
  const comparisonIds = new Set(competitorIds);
  const all = firstList("competitorListAll").map(record2);
  const listedPrimary = all.find((item) => !comparisonIds.has(text(item.id)));
  const primaryName = text(firstValue2(["entityName", "itemName", "productName", "shopName"]) || primary.name || listedPrimary?.name);
  const statePrimaryId = text(firstValue2(["entityId", "selfId"]) || listedPrimary?.id);
  const pagePrimaryId = idFromMeta(primary.meta);
  const primaryId = isProduct ? statePrimaryId || pagePrimaryId : pagePrimaryId || statePrimaryId;
  const configured = firstList("competitorList").map(record2);
  const competitorList = configured.length ? configured : all.filter((item) => text(item.id) !== statePrimaryId);
  const pageCompareId = idFromMeta(compare.meta);
  const comparisons = competitorList.length ? competitorList.map((item, index) => ({
    name: text(item.name || (index === 0 ? compare.name : "") || item.mockName),
    id: index === 0 && pageCompareId ? pageCompareId : text(item.id)
  })) : competitorIds.map((id, index) => ({ name: index === 0 ? text(compare.name) : "", id: index === 0 ? pageCompareId || id : id }));
  if (!comparisons.length && (compare.name || compare.meta)) {
    comparisons.push({ name: text(compare.name), id: pageCompareId });
  }
  const tag = (label, name, id) => `${label}\uFF1A${name || "\u2014"}\uFF08${noun}ID\uFF1A${id || "\u2014"}\uFF09`;
  return [
    tag(`\u6211\u7684${noun}`, primaryName, primaryId),
    ...comparisons.map((item, index) => tag(comparisons.length > 1 ? `\u7ADE\u4E89${noun}${index + 1}` : `\u7ADE\u4E89${noun}`, item.name, item.id))
  ];
}
function normalizeDmpProbe(value) {
  const raw = record2(value);
  const route = text(raw.route);
  const kind = inferKind(route, raw);
  if (!kind) return null;
  const data = record2(kind === "market-rank" ? raw.marketRank : kind === "compete" ? raw.compete : kind === "growup-path" ? raw.growupPath : kind === "home" ? raw.home : raw.audience);
  const rawUser = record2(raw.user);
  const user = {
    csrfId: text(rawUser.csrfId),
    isDmp: Boolean(rawUser.isDmp),
    permissions: array(rawUser.permissions).map(text).filter(Boolean),
    shopId: typeof rawUser.shopId === "string" ? rawUser.shopId.trim() : "",
    shopName: typeof rawUser.shopName === "string" ? rawUser.shopName.trim() : ""
  };
  const state = record2(data.state);
  const config = record2(data.config);
  const active = record2(data.active);
  const competeTab = text(data.tab);
  const marketSubjectReady = ["ITEM", "SHOP"].includes(text(data.subjectType));
  const currentMarketRankType = text(state.rankType);
  const marketRankTypesReady = Boolean(currentMarketRankType) && array(state.rankTypeList).map(record2).some((item) => text(item.rankType) === currentMarketRankType && text(item.rankName));
  const competeModeReady = ["1", "2"].includes(text(active.competitionType));
  const competeEntityReady = text(active.competitionType) === "1" || Boolean(text(active.entityId));
  const homeMetricKeys = [
    "charge",
    "roi",
    "alipayInshopAmt",
    "clickCharge",
    "alipayInshopCost",
    "shopOrderAmt",
    "adAmtRate",
    "shopLevelRank",
    "shopPvUv",
    "shopAlipayUv",
    "alipayUvPvUvRate"
  ];
  const homeShop = record2(data.shop);
  const homePeer = record2(data.peer);
  const homeMetricsReady = homeMetricKeys.every((key) => Object.prototype.hasOwnProperty.call(homeShop, key) && Object.prototype.hasOwnProperty.call(homePeer, key));
  const available = kind === "home" ? Boolean(text(data.shopName) && text(data.beginDate) && text(data.endDate) && text(data.peerBeginDate) && text(data.peerEndDate) && homeMetricsReady) : kind === "market-rank" ? Boolean(text(state.cateId) && text(state.date) && marketSubjectReady && marketRankTypesReady) : kind === "compete" ? competeTab === "\u5BA2\u7FA4\u5206\u6790" ? competeModeReady : Boolean(competeModeReady && competeEntityReady && text(active.beginDate) && text(active.endDate)) : kind === "growup-path" ? true : Boolean(config.analysisObj);
  const unavailableReason = available ? void 0 : kind === "home" ? "\u9996\u9875\u5E97\u94FA\u6982\u51B5\u6B63\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002" : kind === "market-rank" && text(state.cateId) && text(state.date) && !text(data.subjectType) ? "\u672A\u8BC6\u522B\u5F53\u524D\u699C\u5355\u4E3B\u4F53\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u5E97\u94FA\u6216\u5B9D\u8D1D\u3002" : kind === "market-rank" && text(state.cateId) && text(state.date) && marketSubjectReady && !marketRankTypesReady ? "\u699C\u5355\u7C7B\u578B\u6B63\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002" : "\u9875\u9762\u4E1A\u52A1\u4E0A\u4E0B\u6587\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\u3002";
  const displayTitle = kind === "home" ? text(data.shopName) || "\u5F53\u524D\u5E97\u94FA" : kind === "market-rank" ? `\u5E02\u573A${text(data.subjectType) === "SHOP" ? "\u5E97\u94FA" : "\u5B9D\u8D1D"}\u699C\u5355` : kind === "compete" ? text(data.mode) || (text(active.competitionType) === "2" ? "\u7ADE\u4E89\u5546\u54C1\u5206\u6790" : "\u7ADE\u4E89\u5E97\u94FA\u5206\u6790") : kind === "growup-path" ? "\u5546\u54C1\u6253\u7206\u8DEF\u5F84" : "\u4EBA\u7FA4\u753B\u50CF";
  const competePeriodTags = [
    { label: "\u5206\u6790\u5468\u671F", begin: text(active.beginDate), end: text(active.endDate) },
    { label: "\u5BF9\u6BD4\u5468\u671F", begin: text(active.peerBeginDate), end: text(active.peerEndDate) }
  ].filter((item) => item.begin && item.end).map((item) => `${item.label}\uFF1A${item.begin} \u81F3 ${item.end}`);
  const competeMode = text(active.competitionType);
  const competeObjects = ["1", "2"].includes(competeMode) ? competeObjectTags(data, active) : [];
  const homePeriodTags = [
    text(data.beginDate) && text(data.endDate) ? `\u5206\u6790\u5468\u671F\uFF1A${text(data.beginDate)} \u81F3 ${text(data.endDate)}` : "",
    text(data.peerBeginDate) && text(data.peerEndDate) ? `\u5BF9\u6BD4\u5468\u671F\uFF1A${text(data.peerBeginDate)} \u81F3 ${text(data.peerEndDate)}` : ""
  ].filter(Boolean);
  const tags = kind === "home" ? homePeriodTags : kind === "market-rank" ? array(data.filterSummary).map(record2).filter((item) => {
    const label = text(item.label);
    return label !== "\u699C\u5355\u4E3B\u4F53" && label !== "\u699C\u5355\u7C7B\u578B";
  }).map((item) => {
    const label = text(item.label);
    const value2 = text(item.value);
    return label && value2 ? `${label}\uFF1A${value2}` : "";
  }).filter(Boolean) : kind === "compete" ? [...competeObjects, ...competePeriodTags] : kind === "growup-path" ? [
    text(data.itemName) || text(data.itemId) ? `\u672C\u54C1\uFF1A${text(data.itemName) || "\u2014"}${text(data.itemId) ? `\uFF08\u5546\u54C1ID\uFF1A${text(data.itemId)}\uFF09` : ""}` : "",
    text(data.competitorId) ? `\u7ADE\u54C1\uFF1A${text(record2(data.competitor).itemTitle || record2(data.competitor).itemName) || "\u2014"}\uFF08\u5546\u54C1ID\uFF1A${text(data.competitorId)}\uFF09` : "",
    text(data.startDate) && text(data.endDate) ? `\u6210\u957F\u8DEF\u5F84\u5468\u671F\uFF1A${text(data.startDate)} \u81F3 ${text(data.endDate)}` : "",
    text(data.comparisonStartDate) && text(data.comparisonEndDate) ? `\u5F53\u524D\u5BF9\u6BD4\u5468\u671F\uFF1A${text(data.comparisonStartDate)} \u81F3 ${text(data.comparisonEndDate)}` : "",
    text(data.lifecycle) ? `\u751F\u547D\u5468\u671F\uFF1A${text(data.lifecycle)}` : "",
    text(data.price) ? `\u4EF7\u683C\uFF1A${formatNumericText(data.price)}` : "",
    text(data.onShelfDays) ? `\u4E0A\u67B6\u65F6\u957F\uFF1A${formatNumericText(data.onShelfDays)}` : "",
    text(data.recentGmvRank) ? `\u8FD130\u65E5\u6210\u4EA4GMV\u53F6\u5B50\u7C7B\u76EE\u6392\u540D\uFF1A${formatNumericText(data.recentGmvRank)}` : "",
    text(data.recentAmount) ? `\u8FD130\u65E5\u6210\u4EA4\u91D1\u989D\uFF1A${formatNumericText(data.recentAmount)}` : ""
  ].filter(Boolean) : [text(data.currentCrowdName), text(data.compareCrowdName)].filter(Boolean);
  const overviewTags = kind === "home" ? homePeriodTags : kind === "market-rank" ? array(data.filterSummary).map(record2).filter((item) => {
    const label = text(item.label);
    return label === "\u5206\u6790\u7C7B\u76EE" || label === "\u5206\u6790\u5468\u671F" || label === "\u5BF9\u6BD4\u5468\u671F";
  }).map((item) => `${text(item.label)}\uFF1A${text(item.value)}`).filter((item) => !item.endsWith("\uFF1A")) : kind === "compete" ? competePeriodTags : kind === "growup-path" ? tags.filter((tag) => tag.startsWith("\u672C\u54C1\uFF1A") || tag.startsWith("\u7ADE\u54C1\uFF1A") || tag.startsWith("\u6210\u957F\u8DEF\u5F84\u5468\u671F\uFF1A") || tag.startsWith("\u5F53\u524D\u5BF9\u6BD4\u5468\u671F\uFF1A") || tag.startsWith("\u751F\u547D\u5468\u671F\uFF1A")) : tags;
  return {
    url: text(raw.url),
    title: text(raw.title) || "\u8FBE\u6469\u76D8",
    route,
    kind,
    user,
    data,
    datasetKey: stableString(datasetSource(kind, data)),
    displayTitle,
    tags,
    overviewTags,
    available,
    unavailableReason
  };
}
function formatCount(value) {
  if (value == null || value === "") return "\u2014";
  const numeric7 = numberValue(value, Number.NaN);
  return Number.isFinite(numeric7) ? numeric7.toLocaleString("zh-CN") : text(value) || "\u2014";
}
function formatPercent(value, decimals = 2) {
  const numeric7 = numberValue(value, Number.NaN);
  return Number.isFinite(numeric7) ? `${numeric7.toFixed(decimals)}%` : "\u2014";
}
function formatRate(value, decimals = 1) {
  const numeric7 = numberValue(value, Number.NaN);
  return Number.isFinite(numeric7) ? `${(numeric7 * 100).toFixed(decimals)}%` : "\u2014";
}
function formatGrowth(value) {
  const numeric7 = numberValue(value, Number.NaN);
  if (!Number.isFinite(numeric7)) return "\u2014";
  return `${numeric7 >= 0 ? "+" : ""}${(numeric7 * 100).toFixed(1)}%`;
}

// packages/tx/dmp/item-assets/model.ts
var titles = { product: "\u5546\u54C1\u4FE1\u606F\u6982\u89C8", assets: "\u8D44\u4EA7\u6570\u636E", channels: "\u6D3B\u8DC3\u89E6\u70B9", trend: "\u8D44\u4EA7\u8D8B\u52BF", overview: "\u6D41\u52A8\u6982\u51B5", inflow: "\u6D41\u5165\u5206\u6790", deepen: "\u52A0\u6DF1\u5206\u6790", outflow: "\u6D41\u51FA\u5206\u6790" };
var title = (k) => k === "product" ? titles[k] : `\u5355\u54C1\u8D44\u4EA7 \xB7 ${titles[k]}`;
var flowTypes = { inflow: "1", deepen: "3", outflow: "2" };
function match(url) {
  const p = parseDmpUrl(url);
  return p?.route === "/items/item-insight" && new URLSearchParams(p.url.hash.split("?")[1]).get("analysisTab") === "compete";
}
function valid(s) {
  return !!s && match(s.url) && !!s.shopId && !!s.itemId && !!s.benchmarkId && !!s.upperDate && !!s.flowDate && !!s.period && Array.isArray(s.assets);
}
function hash2(v) {
  const value = stableString(v);
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) h = Math.imul(h ^ value.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}
var defaultFilters = () => ({ detail: { "1": { id: "0", name: "\u8D44\u4EA7\u603B\u4F53" }, "2": { id: "0", name: "\u8D44\u4EA7\u603B\u4F53" } } });
var base = (s) => [s.shopId, s.itemId, s.benchmarkId, s.benchmarkScope];
function identity2(s, k, filters) {
  const range = k === "product" ? [s.item.updateDate] : ["assets", "channels", "trend"].includes(k) ? [s.upperDate, ...["channels", "trend"].includes(k) ? [s.statusId] : []] : [s.flowDate, s.period, ...["inflow", "outflow"].includes(k) ? [filters.detail[flowTypes[k]].id] : []];
  return { targetKey: `dmp:item-assets:${hash2(base(s))}`, resourceKind: `dmp.item-assets.${k}.csv`, sourceIdentity: stableString([...base(s), ...range]), cacheDateBucket: false, label: title(k) };
}
function conversation(s, filters) {
  return `dmp:item-assets:${hash2([...base(s), s.upperDate, s.flowDate, s.period, s.statusId, filters])}`;
}
function needsInteraction2(s, k) {
  return k === "channels" || k === "product" || k === "trend" && !s.trend || k === "overview" && !s.overview || !!flowTypes[k] && (s.flowType !== flowTypes[k] || k !== "deepen" && !s.detail?.list);
}

// packages/tx/dmp/item-assets/probe.ts
var PROBE = String.raw`(() => {
  const url = new URL(location.href), hash = url.hash.replace(/^#!/, '').replace(/^#/, '');
  if (url.hostname !== 'dmp.taobao.com' || url.pathname !== '/index_new.html' || hash.split('?')[0] !== '/items/item-insight' || new URLSearchParams(hash.split('?')[1]).get('analysisTab') !== 'compete') return null;
  const modules = Object.values(window.seajs?.cache || {}), magix = modules.find(x => x.exports?.Vframe?.all)?.exports;
  if (!magix) return null;
  const frames = Object.values(magix.Vframe.all()), prefix = 'dmp-new/views/pages/items/';
  const frame = path => frames.find(f => f.path?.split('?')[0] === prefix + path);
  const data = path => frame(path)?.$v?.updater?.$d;
  // A binding revision is transient read coordination only, never part of a file identity.
  const bindingKey = Symbol.for('dabi.dmp.item-assets.bindings');
  const tracker = window[bindingKey] || (window[bindingKey] = { seen: new WeakMap(), next: 0 });
  const binding = value => { if (!value || typeof value !== 'object') return 0; if (!tracker.seen.has(value)) tracker.seen.set(value, ++tracker.next); return tracker.seen.get(value); };
  const text = v => v == null ? '' : String(v);
  const clean = v => { const e = document.createElement('div'); e.innerHTML = text(v); return e.textContent?.trim() || ''; };
  const pick = (o, keys) => Object.fromEntries(keys.map(k => [k, o?.[k] ?? null]).filter(([,v]) => v === null || ['string','number','boolean'].includes(typeof v)));
  const item = data('insight'), analysis = data('insight/analysis'), upper = data('insight/analysis/compete/assets'), lower = data('insight/analysis/compete'), assets = data('spu/overview/asset-distribution');
  if (!item?.itemId || !item.itemInfo || !upper?.endDate || !lower?.endDate || !assets || analysis?.analysisTab !== 'compete') return null;
  const sameSubject = (d, parent) => d && text(d.subjectId ?? d.itemId) === text(item.itemId) && text(d.endDate) === text(parent.endDate) && (!parent.period || text(d.period) === text(parent.period));
  const same = (d, parent, status = false) => sameSubject(d,parent) && text(d.benchmarkId) === text(item.benchmarkId) && (!status || text(d.statusId) === text(assets.statusId));
  if (text(item.itemInfo.id) !== text(item.itemId) || !same(upper,upper) || !same(lower,lower) || !same(assets,upper) || !Array.isArray(assets.list)) return null;
  const metrics = ['statusId','statusName','uv','uvGrowthRate','arpu','cateArpu','inflowUv','inflowUvRate','outflowUv','outflowUvRate','deepenUv','deepenRate'];
  const rows = d => d.list.map(r => ({...pick(r,metrics),benchmark:pick(r.benchmark,metrics)}));
  const flow = data('spu/assets-flow/flow'), overview = data('spu/assets-flow/overview/table'), source = data('spu/assets-flow/flow/channel-source'), detail = data('spu/assets-flow/flow/detail'), table = data('spu/assets-flow/flow/detail/table');
  const counts = ['viewUv','v1Uv','v2Uv','iUv','eUv'];
  const tree = list => list.map(r => ({...pick(r,['key','channelName','name',...counts]), benchmark:pick(r.benchmark,counts), children:tree(r.subChannelList || [])}));
  const charts = frames.filter(f => f.path?.split('?')[0] === prefix+'spu/overview/channels-chart').map(f=>f.$v?.updater?.$d).filter(d=>same(d,upper,true) && !d.loading && Array.isArray(d.list) && d.list.every(r=>text(r.parentId)===text(d.channelId))).map(d=>({...pick(d,['channelId','channelLevel']),list:d.list.map(r=>pick(r,['channelId','channelName','parentId','level','uv','benchmarkUv']))}));
  const trend = data('spu/overview/trend'), growth = data('insight/info/trend'), info = data('insight/info/overview'), diagnosis=data('insight/analysis/compete/diagnose');
  const growthReady = growth && text(growth.itemId) === text(item.itemId) && text(growth.benchmarkId) === text(item.benchmarkId) && Array.isArray(growth.chartData);
  const type = growth?.types?.find(t => text(t.value) === text(growth.type));
  const login = item.user?.loginUser;
  const benchmark = item.benchmarks?.find(b=>text(b.benchmarkId)===text(item.benchmarkId));
  const benchmarkScope = JSON.stringify([benchmark?.type, benchmark?.cateId, (benchmark?.benchmarkItems || []).map(b=>text(b.id)).sort()]);
  return { url:location.href, shop:text(login?.nickname), shopId:text(login?.id || login?.userId || login?.nickname), itemId:text(item.itemId), benchmarkId:text(item.benchmarkId), benchmark:clean(benchmark?.benchmarkName), benchmarkScope,
    bindings:{growth:binding(growth?.chartData),trend:binding(trend?.list),source:binding(source?.list),detail:binding(table?.list),channel2:binding(frames.find(f=>f.path?.split('?')[0]===prefix+'spu/overview/channels-chart' && Number(f.$v?.updater?.$d?.channelLevel)===2)?.$v?.updater?.$d?.list),channel3:binding(frames.find(f=>f.path?.split('?')[0]===prefix+'spu/overview/channels-chart' && Number(f.$v?.updater?.$d?.channelLevel)===3)?.$v?.updater?.$d?.list)},
    upperDate:text(upper.endDate), flowDate:text(lower.endDate), period:text(lower.period), statusId:text(assets.statusId), statusName:clean(assets.list.find(a=>text(a.statusId)===text(assets.statusId))?.statusName), assetTab:text(assets.tabView).split('/').pop(), flowType:text(flow?.transferType), expanded:!!item.expand,
    item:pick(item.itemInfo,['id','name','detailUrl','pictUrl','updateDate','reservePrice','onlineDays','gmv30dRank','gmv30dRankIncr','gmv30d','gmv30dGrowthRate','priceLevel','attribute','cateName']), lifeStage:clean(info?.LIFE_STAGE_CODE_MAP?.[item.itemInfo.lifeStageCode]?.text), growthText:item.loadingDiagnose ? null : clean(item.diagnoseText),
    growth:growthReady ? {options:growth.types.map(t=>({type:text(t.value),label:clean(t.text)})),type:text(growth.type),label:clean(type?.text),valueType:text(type?.valueType),list:growth.chartData.map(r=>pick(r,['logdate','value','benchmarkValue','growStage','currentWaterLevelValue','nextWaterLevelValue','currentWaterLevelName','nextWaterLevelName']))} : null,
    assets:rows(assets), charts, trend:same(trend,upper,true) && Array.isArray(trend.list) ? trend.list.map(r=>pick(r,['date','uv','benchmarkUv'])) : null,
    overview:same(overview,lower) && !overview.benchmarkLoading && Array.isArray(overview.list) ? rows(overview) : null,
    diagnosis:same(diagnosis,lower) && Array.isArray(diagnosis.list) ? diagnosis.list.map(r=>({name:clean(r.name),desc:clean(r.desc)})) : null,
    source:same(source,lower) && text(source.transferType)===text(flow?.transferType) && !source.benchmarkLoading && Array.isArray(source.list) ? tree(source.list) : null,
    detail:detail && same(detail,lower) && text(detail.transferType)===text(flow?.transferType) ? {statusId:text(detail.statusId),statusName:clean(detail.FLOW_STATUS_LIST?.find(t=>text(t.value)===text(detail.statusId))?.text),tab:text(detail.selectedTab),list:sameSubject(table,lower) && text(table.statusId)===text(detail.statusId) && text(table.transferType)===text(flow?.transferType) && Array.isArray(table.list) ? table.list.map(r=>pick(r,['id','name','detailUrl','pictUrl',...counts])) : null} : null
  };
})()`;
function clickText(text2, scope = "") {
  return `(() => { const frames=Object.values(Object.values(window.seajs.cache).find(x=>x.exports?.Vframe?.all).exports.Vframe.all()); const f=frames.find(f=>f.path?.split('?')[0]===${JSON.stringify("dmp-new/views/pages/items/" + scope)}); const root=${scope ? "document.getElementById(f?.id)" : "document.body"}; if(!root)return false; const clean=e=>e.textContent.replace(/[\\uE000-\\uF8FF]/g,'').trim(); const matches=[...root.querySelectorAll('*')].filter(e=>e.getClientRects().length && clean(e)===${JSON.stringify(text2)} && ![...e.children].some(c=>clean(c)===${JSON.stringify(text2)})); if(matches.length!==1)return false; matches[0].click();return true; })()`;
}
function selectChannel(level, id) {
  return `(() => { const mod=Object.entries(window.seajs.cache).find(([k])=>k.endsWith('/items/spu/overview/store.js'))?.[1]?.exports; const store=mod?.default || mod; if(!store?.fire)return false;store.fire('changeChannel',{channelLevelUpper:${level},channelId:${JSON.stringify(id)}}); store.fire('clickChannel');return true; })()`;
}
function dropdown(scope, label) {
  return `(() => { const fs=Object.values(Object.values(window.seajs.cache).find(x=>x.exports?.Vframe?.all).exports.Vframe.all());const f=fs.find(f=>f.path?.split('?')[0]===${JSON.stringify("dmp-new/views/pages/items/" + scope)});const root=document.getElementById(f?.id);if(!root)return false;const dropdown=fs.find(c=>root.contains(document.getElementById(c.id))&&c.path?.split('?')[0]==='dmp-new/gallery/mx-dropdown/bd');if(!dropdown)return false;const menu=document.getElementById('mx_output_'+dropdown.id);${label ? `if(!menu)return false;const matches=[...menu.querySelectorAll('*')].filter(e=>e.getClientRects().length && e.textContent.trim()===${JSON.stringify(label)} && ![...e.children].some(c=>c.textContent.trim()===${JSON.stringify(label)}));if(matches.length!==1)return false;matches[0].click();return true;` : `if(!dropdown.$v.updater.$d.expand)document.getElementById('toggle_'+dropdown.id)?.click();return true;`} })()`;
}

// packages/tx/dmp/item-assets/collector.ts
var randomWait = (growth2 = false) => (growth2 ? 1e3 : 3e3) + Math.floor(Math.random() * 2001);
var channelWait = () => 1e3 + Math.floor(Math.random() * 1501);
async function collect2(initial, k, filters, io) {
  let current = initial;
  const check = (s) => {
    if (stableString(base(s)) !== stableString(base(initial)) || s.upperDate !== initial.upperDate || s.flowDate !== initial.flowDate || s.period !== initial.period || s.statusId !== initial.statusId) throw Error("ACTION_CANCELLED");
  };
  const stable2 = async (ready2) => {
    let previous = "";
    for (let i = 0; i < 60; i++) {
      const next = await io.read();
      if (valid(next)) {
        check(next);
        const signature2 = stableString(next);
        if (ready2(next) && signature2 === previous) {
          current = next;
          return;
        }
        previous = ready2(next) ? signature2 : "";
      }
      await io.wait(500);
    }
    throw Error("LOAD_TIMEOUT");
  };
  const operate2 = async (script, ready2, growth2 = false, binding, channel = false) => {
    const before = await io.read();
    if (!valid(before)) throw Error("NOT_READY");
    check(before);
    if (channel) await io.wait(channelWait());
    if (!await io.operate(script)) throw Error("CONTROL_UNAVAILABLE");
    if (!channel) await io.wait(randomWait(growth2));
    await stable2((s) => ready2(s) && (!binding || s.bindings[binding] !== before.bindings[binding]));
  };
  const openDropdown = async (scope) => {
    const before = await io.read();
    if (!valid(before)) throw Error("NOT_READY");
    check(before);
    if (!await io.operate(dropdown(scope))) throw Error("CONTROL_UNAVAILABLE");
    await io.wait(400);
  };
  await stable2(() => true);
  if (k === "product" && !current.growth) await operate2(clickText("\u5C55\u5F00\u8BE6\u60C5", "insight"), (s) => !!s.growth && s.growthText !== null);
  if (k === "trend" && current.assetTab !== "trend") await operate2(clickText("\u8D44\u4EA7\u8D8B\u52BF", "spu/overview/asset-distribution"), (s) => s.assetTab === "trend" && !!s.trend);
  if (k === "channels" && current.assetTab !== "channels") await operate2(clickText("\u6D3B\u8DC3\u89E6\u70B9", "spu/overview/asset-distribution"), (s) => s.assetTab === "channels" && s.charts.some((c) => Number(c.channelLevel) === 1));
  if (k === "overview" && !current.overview) await operate2(clickText("\u8868\u683C", "spu/assets-flow/overview"), (s) => !!s.overview);
  const target = flowTypes[k];
  if (target && current.flowType !== target) await operate2(clickText(target === "1" ? "\u6D41\u5165\u8D44\u4EA7\u5206\u6790" : target === "3" ? "\u52A0\u6DF1\u8D44\u4EA7\u5206\u6790" : "\u6D41\u51FA\u8D44\u4EA7\u5206\u6790", "spu/assets-flow/flow"), (s) => s.flowType === target && (target === "3" ? !!s.source : !!s.detail), false, target === "3" ? "source" : "detail");
  if (target && k !== "deepen" && current.detail?.tab !== "table") await operate2(clickText("\u8868\u683C", "spu/assets-flow/flow/detail"), (s) => !!s.detail?.list);
  if (target && k !== "deepen" && current.detail?.statusId !== filters.detail[target].id) {
    await openDropdown("spu/assets-flow/flow/detail");
    await operate2(dropdown("spu/assets-flow/flow/detail", filters.detail[target].name), (s) => s.detail?.statusId === filters.detail[target].id && !!s.detail.list, false, "detail");
  }
  const ready = (s) => k === "product" ? !!s.growth && s.growthText !== null : k === "assets" ? !!s.assets : k === "overview" ? !!s.overview && !!s.diagnosis : k === "trend" ? !!s.trend : k === "inflow" ? !!s.source && !!s.detail?.list : k === "deepen" ? !!s.source : k === "outflow" ? !!s.detail?.list : s.charts.some((c) => Number(c.channelLevel) === 1);
  await stable2(ready);
  const growths = [];
  if (k === "product") {
    const options = current.growth.options;
    if (options.length !== 5 || new Set(options.map((o) => o.type)).size !== 5) throw Error("GROWTH_OPTIONS_CHANGED");
    for (const option of options) {
      if (current.growth?.type !== option.type) {
        await openDropdown("insight/info/trend");
        await operate2(dropdown("insight/info/trend", option.label), (s) => s.growth?.type === option.type, true, "growth");
      }
      if (!current.growth?.list.length) throw Error("NO_DATA");
      growths.push(current.growth);
      io.progress(12 + growths.length * 15, "\u6B63\u5728\u6574\u7406\u5546\u54C1\u6210\u957F\u8D8B\u52BF");
    }
  }
  const channels = [];
  if (k === "channels") {
    const first = current.charts.find((c) => Number(c.channelLevel) === 1).list;
    for (let i = 0; i < first.length; i++) {
      const one = first[i], firstName = text(one.channelName);
      channels.push({ ...one, level: 1, first: firstName });
      if (!current.charts.some((c) => Number(c.channelLevel) === 2 && text(c.channelId) === text(one.channelId))) await operate2(selectChannel(1, text(one.channelId)), (s) => s.charts.some((c) => Number(c.channelLevel) === 2 && text(c.channelId) === text(one.channelId)), false, "channel2", true);
      const second = current.charts.find((c) => Number(c.channelLevel) === 2 && text(c.channelId) === text(one.channelId)).list;
      for (const two of second) {
        channels.push({ ...two, level: 2, first: firstName, second: text(two.channelName) });
        if (!current.charts.some((c) => Number(c.channelLevel) === 3 && text(c.channelId) === text(two.channelId))) await operate2(selectChannel(2, text(two.channelId)), (s) => s.charts.some((c) => Number(c.channelLevel) === 3 && text(c.channelId) === text(two.channelId)), false, "channel3", true);
        const third = current.charts.find((c) => Number(c.channelLevel) === 3 && text(c.channelId) === text(two.channelId)).list;
        channels.push(...third.map((three) => ({ ...three, level: 3, first: firstName, second: text(two.channelName), third: text(three.channelName) })));
      }
      io.progress(12 + Math.floor((i + 1) / first.length * 76), "\u6B63\u5728\u6574\u7406\u5404\u7EA7\u6D3B\u8DC3\u89E6\u70B9");
    }
  }
  const data = k === "assets" ? current.assets : k === "product" ? current.growth?.list : k === "trend" ? current.trend : k === "overview" ? current.overview : k === "channels" ? channels : k === "deepen" ? current.source : [...current.source ?? [], ...current.detail?.list ?? []];
  if (!data?.length) throw Error("NO_DATA");
  const latest = await io.read();
  if (!valid(latest)) throw Error("NOT_READY");
  check(latest);
  const outputState = (s) => k === "product" ? [s.item, s.growth, s.growthText] : k === "assets" ? s.assets : k === "trend" ? [s.assetTab, s.trend] : k === "channels" ? [s.assetTab, s.charts] : k === "overview" ? [s.overview, s.diagnosis] : [s.flowType, s.source, s.detail];
  if (stableString(outputState(latest)) !== stableString(outputState(current))) throw Error("ACTION_CANCELLED");
  if (stableString(identity2(latest, k, filters)) !== stableString(identity2(initial, k, filters))) throw Error("ACTION_CANCELLED");
  return { snapshot: current, channels, growths };
}

// packages/tx/dmp/item-assets/report.ts
function numeric(v, type = "num") {
  if (v == null || v === "" || !Number.isFinite(Number(v))) return "";
  const n = Number(v);
  return type === "rate" ? `${(n * 100).toFixed(2)}%` : type === "float2" ? n.toFixed(2) : String(n);
}
var counts = [["viewUv", "\u8D44\u4EA7\u603B\u4F53"], ["v1Uv", "V1\u6D45\u79CD\u8349\u8D44\u4EA7"], ["v2Uv", "V2\u6DF1\u79CD\u8349\u8D44\u4EA7"], ["iUv", "I\u9996\u8D2D\u8D44\u4EA7"], ["eUv", "E\u590D\u8D2D\u8D44\u4EA7"]];
function report(s, k, filters, channelRows = [], growths = []) {
  const sections = [];
  const add = (title4, rows, description) => sections.push({ title: title4, rows, ...description ? { description } : {} });
  if (k === "assets") {
    add("\u8D44\u4EA7\u6570\u636E", [["\u8D44\u4EA7\u7C7B\u578B", "\u8D44\u4EA7\u89C4\u6A21", "\u8F83\u524D\u4E00\u65E5\u53D8\u5316", "\u672C\u54C1\u4EBA\u5747\u6D88\u8D39", "\u5E74\u5747\u54C1\u7C7B\u6D88\u8D39", "\u6807\u6746\u8D44\u4EA7\u89C4\u6A21", "\u6807\u6746\u672C\u54C1\u4EBA\u5747\u6D88\u8D39", "\u6807\u6746\u5E74\u5747\u54C1\u7C7B\u6D88\u8D39"], ...s.assets.map((r) => [text(r.statusName), numeric(r.uv), numeric(r.uvGrowthRate, "rate"), numeric(r.arpu, "float2"), numeric(r.cateArpu, "float2"), numeric(r.benchmark.uv), numeric(r.benchmark.arpu, "float2"), numeric(r.benchmark.cateArpu, "float2")])]);
  } else if (k === "overview") {
    add("\u7EFC\u5408\u8BCA\u65AD", [["\u9879\u76EE", "\u8BF4\u660E"], ...(s.diagnosis ?? []).map((r) => [r.name, r.desc])]);
    const specs = [["inflowUv", "\u6D41\u5165\u81F3\u5F53\u524D\u72B6\u6001", "num"], ["inflowUvRate", "\u6D41\u5165\u5360\u6BD4", "rate"], ["outflowUv", "\u4ECE\u5F53\u524D\u72B6\u6001\u6D41\u51FA", "num"], ["outflowUvRate", "\u6D41\u51FA\u5360\u6BD4", "rate"], ["deepenUv", "\u52A0\u6DF1\u81F3\u5F53\u524D\u72B6\u6001", "num"], ["deepenRate", "\u52A0\u6DF1\u5360\u6BD4", "rate"]];
    add("\u6D41\u52A8\u6982\u51B5", [["\u8D44\u4EA7\u7C7B\u578B", "\u5BF9\u6BD4\u5BF9\u8C61", ...specs.map((x) => x[1])], ...(s.overview ?? []).flatMap((r) => [["\u672C\u54C1", r], ["\u6807\u6746", r.benchmark]].map(([label, data]) => [text(r.statusName), label, ...specs.map(([key, , type]) => numeric(data[key], type))]))]);
  } else if (k === "trend") {
    add("\u8D44\u4EA7\u8D8B\u52BF", [["\u65E5\u671F", "\u672C\u54C1\u8D44\u4EA7\u89C4\u6A21", "\u6807\u6746\u8D44\u4EA7\u89C4\u6A21"], ...(s.trend ?? []).map((r) => [text(r.date), numeric(r.uv), numeric(r.benchmarkUv)])]);
  } else if (k === "channels") {
    add("\u6D3B\u8DC3\u89E6\u70B9", [["\u6E20\u9053\u8DEF\u5F84", "\u672C\u54C1\u8D44\u4EA7\u89C4\u6A21", "\u6807\u6746\u8D44\u4EA7\u89C4\u6A21"], ...channelRows.map((r) => [[r.first, r.second, r.third].map(text).filter(Boolean).join(" > "), numeric(r.uv), numeric(r.benchmarkUv)])], "\u7EDF\u8BA1\u6240\u9009\u65E5\u671F\u8FD115\u5929\u7684\u6D3B\u8DC3\u89E6\u70B9\u3002\u4E0D\u540C\u6E20\u9053\u53EF\u80FD\u5B58\u5728\u91CD\u5408\uFF0C\u4E0D\u5C06\u5404\u884C\u76F8\u52A0\u4F5C\u4E3A\u8D44\u4EA7\u603B\u91CF\u3002");
  } else if (k === "product") {
    const specs = [["name", "\u5546\u54C1\u540D\u79F0"], ["id", "\u5546\u54C1ID"], ["detailUrl", "\u5546\u54C1\u94FE\u63A5"], ["pictUrl", "\u5546\u54C1\u56FE\u7247\u94FE\u63A5"], ["updateDate", "\u66F4\u65B0\u65F6\u95F4"], ["reservePrice", "\u4EF7\u683C", "float2"], ["onlineDays", "\u4E0A\u67B6\u5929\u6570", "num"], ["gmv30dRank", "\u8FD130\u65E5\u6210\u4EA4GMV\u53F6\u5B50\u7C7B\u76EE\u6392\u540D", "num"], ["gmv30dRankIncr", "\u8F83\u6628\u65E5\u6392\u540D\u4E0A\u5347", "num"], ["gmv30d", "\u8FD130\u65E5\u6210\u4EA4\u91D1\u989D", "float2"], ["gmv30dGrowthRate", "\u8FD130\u65E5\u6210\u4EA4\u91D1\u989D\u8F83\u6628\u65E5\u53D8\u5316", "rate"], ["priceLevel", "\u4EF7\u683C\u7B49\u7EA7"], ["attribute", "\u5C5E\u6027"], ["cateName", "\u7C7B\u76EE"]];
    add("\u5546\u54C1\u4FE1\u606F", [["\u9879\u76EE", "\u5185\u5BB9"], ...specs.map(([key, label, type]) => [label, type ? numeric(s.item[key], type) : text(s.item[key])]), ["\u751F\u547D\u5468\u671F", s.lifeStage]]);
    add("\u6210\u957F\u8DEF\u5F84\u8BF4\u660E", [["\u8BF4\u660E"], [s.growthText ?? ""]]);
    for (const g of growths) {
      add("\u6210\u957F\u8DEF\u5F84\u8D8B\u52BF", [["\u65E5\u671F", g?.label ?? "\u6307\u6807", "\u6807\u6746\u503C", "\u5F53\u524D\u9636\u6BB5\u95E8\u69DB\u540D\u79F0", "\u5F53\u524D\u9636\u6BB5\u95E8\u69DB\u503C", "\u4E0B\u4E00\u9636\u6BB5\u95E8\u69DB\u540D\u79F0", "\u4E0B\u4E00\u9636\u6BB5\u95E8\u69DB\u503C"], ...(g?.list ?? []).map((r) => [text(r.logdate), numeric(r.value, g?.valueType === "rate" ? "rate" : "float2"), numeric(r.benchmarkValue, g?.valueType === "rate" ? "rate" : "float2"), text(r.currentWaterLevelName), numeric(r.currentWaterLevelValue, "float2"), text(r.nextWaterLevelName), numeric(r.nextWaterLevelValue, "float2")])], `\u6210\u957F\u6307\u6807\uFF1A${g?.label ?? ""}\uFF1B\u9010\u65E5\u6570\u503C\u53D6\u81EA\u6210\u957F\u8DEF\u5F84\u66F2\u7EBF\u3002`);
    }
  } else {
    if (k !== "outflow") {
      const specs = counts.filter(([key]) => k !== "deepen" || key !== "v1Uv"), rows = [];
      const visit = (list, parent) => list.forEach((r) => {
        const path = [...parent, text(r.channelName || r.name)];
        for (const [label, data] of [["\u672C\u54C1", r], ["\u6807\u6746", r.benchmark]]) rows.push([path.join(" > "), label, ...specs.map(([key]) => numeric(data[key]))]);
        visit(r.children, path);
      });
      visit(s.source ?? [], []);
      add("\u6765\u6E90\u6E20\u9053\u5206\u6790", [["\u6E20\u9053\u8DEF\u5F84", "\u5BF9\u6BD4\u5BF9\u8C61", ...specs.map((x) => x[1])], ...rows], "\u5305\u542B\u9875\u9762\u6570\u636E\u4E2D\u7684\u5404\u7EA7\u6E20\u9053\uFF1B\u4E0D\u540C\u6E20\u9053\u53EF\u80FD\u91CD\u5408\uFF0C\u4E0D\u7D2F\u52A0\u4EE3\u66FF\u603B\u91CF\u3002");
    }
    if (k !== "deepen") add(k === "inflow" ? "\u540C\u884C\u8D44\u4EA7\u6D41\u5165\u660E\u7EC6" : "\u672C\u54C1\u8D44\u4EA7\u6D41\u51FA\u660E\u7EC6", [["\u5B9D\u8D1D\u540D\u79F0", "\u5546\u54C1ID", "\u5546\u54C1\u94FE\u63A5", "\u5546\u54C1\u56FE\u7247\u94FE\u63A5", ...counts.map((x) => x[1])], ...(s.detail?.list ?? []).map((r) => [text(r.name), text(r.id), text(r.detailUrl), text(r.pictUrl), ...counts.map(([key]) => numeric(r[key]))])], `\u8D44\u4EA7\u72B6\u6001\uFF1A${filters.detail[flowTypes[k]].name}\uFF1B\u8303\u56F4\u4E3A\u7F51\u7AD9\u5F53\u524D\u6761\u4EF6\u4E0B\u63D0\u4F9B\u7684\u5546\u54C1\u660E\u7EC6\u3002`);
  }
  const date2 = k === "product" ? text(s.item.updateDate) : ["assets", "channels", "trend"].includes(k) ? s.upperDate : s.flowDate;
  const summary = [["\u5E97\u94FA", s.shop], ["\u5546\u54C1", text(s.item.name)], ["\u5546\u54C1ID", s.itemId], ["\u6807\u6746\u5BF9\u6BD4", s.benchmark], ["\u7EDF\u8BA1\u65E5\u671F", date2]];
  if (["overview", "inflow", "deepen", "outflow"].includes(k)) summary.push(["\u7EDF\u8BA1\u5468\u671F", `\u8FD1${s.period}\u5929`]);
  if (k === "channels" || k === "trend") summary.push(["\u8D44\u4EA7\u7C7B\u578B", s.statusName]);
  const matrix = [[title(k)], ...summary, [], ...sections.flatMap((section) => [[section.title], ...section.description ? [[section.description]] : [], ...section.rows, []])];
  const columns = Array.from({ length: Math.max(...matrix.map((row3) => row3.length)) }, (_, i) => ({ key: `c${i}`, header: "", format: "text" }));
  return { fileName: `${safeFilePart(title(k), "\u5355\u54C1\u8D44\u4EA7")}_${s.itemId}_${safeFilePart(date2, "\u5F53\u524D\u65E5\u671F")}.csv`, columns, rows: matrix.map((row3) => Object.fromEntries(columns.map((c, i) => [c.key, row3[i] ?? ""]))) };
}

// packages/tx/dmp/item-assets/actions.ts
var ACTION2 = "dmp.itemAssets.export";
var CANCEL2 = "dmp.itemAssets.cancel";
function createActions2() {
  const active = /* @__PURE__ */ new Map();
  const run = async (c) => {
    const runId = `dmp-item-assets-${Date.now()}`;
    if (c.capability === CANCEL2) {
      active.get(c.tabId)?.abort();
      return { status: "done", runId, message: "\u5BFC\u51FA\u5DF2\u505C\u6B62\u3002" };
    }
    if (active.has(c.tabId)) return { status: "error", runId, message: "\u6B63\u5728\u6574\u7406\u6570\u636E\uFF0C\u8BF7\u7A0D\u5019\u3002" };
    const controller = new AbortController(), signal = controller.signal;
    active.set(c.tabId, controller);
    try {
      const { snapshot, kind, filters } = c.payload;
      if (c.capability !== ACTION2 || !titles[kind] || !valid(snapshot)) throw Error("INVALID_ACTION");
      (0, import_plugins2.updateActionStatus)({ phase: "running", progress: 8, message: `\u6B63\u5728\u51C6\u5907${title(kind)}` });
      const read3 = async () => {
        signal.throwIfAborted();
        return await (0, import_plugins2.evalPage)(PROBE);
      };
      const current = await read3();
      if (!valid(current) || stableString(identity2(current, kind, filters)) !== stableString(identity2(snapshot, kind, filters))) throw Error("ACTION_CANCELLED");
      const key = identity2(current, kind, filters), cached = import_plugins2.resourceCache.get(key);
      let files = cached.phase === "ready" && cached.fileId && cached.outputPath && cached.metadata?.complete === true ? [{ fileId: cached.fileId, path: cached.outputPath }] : [];
      if (!files.length) {
        const collected = await collect2(current, kind, filters, {
          read: read3,
          operate: async (script) => {
            signal.throwIfAborted();
            return Boolean(await (0, import_plugins2.evalPage)(script));
          },
          wait: async (ms) => {
            signal.throwIfAborted();
            await new Promise((resolve, reject) => {
              const stop = () => {
                clearTimeout(timer);
                reject(Error("ACTION_CANCELLED"));
              };
              const timer = setTimeout(() => {
                signal.removeEventListener("abort", stop);
                resolve();
              }, ms);
              signal.addEventListener("abort", stop, { once: true });
            });
            signal.throwIfAborted();
          },
          progress: (progress, message) => (0, import_plugins2.updateActionStatus)({ phase: "running", progress, message })
        });
        signal.throwIfAborted();
        (0, import_plugins2.updateActionStatus)({ phase: "running", progress: 94, message: `\u6B63\u5728\u4FDD\u5B58${title(kind)}` });
        const saved = await import_plugins2.resourceCache.run(key, () => (0, import_plugins2.saveCSV)({ path: `\u8FBE\u6469\u76D8/${safeFilePart(current.shop, "\u5F53\u524D\u5E97\u94FA")}/\u8D27\u54C1\u6D1E\u5BDF/\u5355\u54C1\u8D44\u4EA7`, tables: [report(collected.snapshot, kind, filters, collected.channels, collected.growths)], resourceCacheMetadata: { complete: true } }));
        if (!saved.ok || saved.saved.length !== 1 || !saved.saved[0].fileId) throw Error("SAVE_FAILED");
        files = saved.saved;
      }
      const description = `${title(kind)}\uFF1B\u5546\u54C1\uFF1A${current.item.name}\uFF1B\u6807\u6746\uFF1A${current.benchmark}\u3002\u4EE5\u9644\u4EF6\u4E2D\u6CE8\u660E\u7684\u65E5\u671F\u3001\u5468\u671F\u548C\u6570\u636E\u8303\u56F4\u4E3A\u51C6\u3002`;
      return { status: "done", runId, message: `${title(kind)}\u5DF2\u4FDD\u5B58\u3002`, count: 1, outputFiles: files.map((f) => f.path), fileIds: files.map((f) => f.fileId), context: { persistReferenceResult: true, referenceOutputFiles: files.map((f) => f.path), referenceMarkdown: description, summary: description } };
    } catch (error) {
      const code = error instanceof Error ? error.message : String(error), cancelled = signal.aborted || code === "ACTION_CANCELLED";
      import_plugins2.logger.debug("Dmp item assets export failed", { code });
      return { status: "error", runId, errorCode: cancelled ? "ACTION_CANCELLED" : "DMP_ITEM_ASSETS_EXPORT_FAILED", message: cancelled ? "\u9875\u9762\u6761\u4EF6\u5DF2\u53D8\u5316\u6216\u5BFC\u51FA\u5DF2\u505C\u6B62\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u91CD\u65B0\u64CD\u4F5C\u3002" : code === "NO_DATA" ? "\u5F53\u524D\u8303\u56F4\u6682\u65E0\u5B8C\u6574\u7684\u53EF\u5BFC\u51FA\u6570\u636E\u3002" : "\u6570\u636E\u5C1A\u672A\u5B8C\u6574\u8BFB\u53D6\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002" };
    } finally {
      active.delete(c.tabId);
    }
  };
  return { run, busy: (tab) => active.has(tab) };
}

// packages/tx/dmp/item-assets/index.ts
function viewModel(s, filters) {
  const key = conversation(s, filters);
  const resources = Object.keys(titles).map((kind) => {
    const cache = identity2(s, kind, filters);
    return {
      id: `dmp:item-assets:${kind}:${hash2(cache.sourceIdentity)}`,
      title: title(kind),
      type: "data-table",
      previewable: true,
      actions: [{ id: "download", type: "download", label: "\u5BFC\u51FA CSV", capability: ACTION2, payload: { snapshot: s, kind, filters }, metadata: {
        initialProgress: 8,
        blockInteraction: needsInteraction2(s, kind),
        cancelOnDeactivate: true,
        cancelCapability: CANCEL2,
        cancelActionId: "cancel-item-assets",
        silentCancelErrorCodes: "ACTION_CANCELLED",
        runningMessage: `\u6B63\u5728\u51C6\u5907${title(kind)}`,
        runningLabel: "\u5BFC\u51FA\u4E2D",
        doneLabel: "\u9884\u89C8",
        doneTooltip: "\u5DF2\u5BFC\u51FA\uFF0C\u70B9\u51FB\u9884\u89C8",
        errorLabel: "\u91CD\u8BD5",
        cacheResourceKind: cache.resourceKind,
        cacheSourceIdentity: cache.sourceIdentity,
        cacheDateBucket: false,
        cacheLabel: title(kind)
      } }],
      metadata: { cardActionId: "download", doneAction: "preview" }
    };
  });
  return {
    schemaVersion: 1,
    site: "generic",
    platform: "taobao-family",
    module: "dmp.item-assets",
    pageType: "report",
    identity: { key, stableKey: key, sourceUrl: s.url, sourceTitle: "\u8FBE\u6469\u76D8 \xB7 \u5355\u54C1\u8D44\u4EA7", entityType: "product", entityId: s.itemId },
    scope: { entityKey: key, cacheKey: identity2(s, "assets", filters).targetKey },
    refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    card: { title: "\u8FBE\u6469\u76D8 > \u5355\u54C1\u8D44\u4EA7", info: { title: String(s.item.name), tags: [s.shop, `\u6807\u6746\uFF1A${s.benchmark}`] }, sections: [{ id: "item-exports", kind: "resources", title: "\u53EF\u5BFC\u51FA\u6570\u636E", resourceIds: resources.map((r) => r.id) }] },
    resources,
    references: resources.map((r) => ({ token: `@${r.title}`, label: r.title, resourceId: r.id, bindToResource: true, onPrepareError: "stop" })),
    suggestions: resources.map((r) => ({ id: `analyze-${r.id}`, label: `\u5206\u6790${r.title}`, prompt: `\u8BF7\u6839\u636E @${r.title} \u5206\u6790\u8BE5\u5546\u54C1\u7684\u8868\u73B0\u548C\u673A\u4F1A\u3002\u5148\u8BF4\u660E\u9644\u4EF6\u4E2D\u7684\u5468\u671F\u3001\u8D44\u4EA7\u7C7B\u578B\u53CA\u6807\u6746\u8303\u56F4\uFF1B\u4E0D\u7D2F\u52A0\u91CD\u5408\u6E20\u9053\u7684\u4EBA\u6570\uFF0C\u4E0D\u5C06\u7F3A\u5931\u503C\u5F53\u4F5C0\uFF0C\u4E0D\u63A8\u7B97\u6587\u4EF6\u672A\u5305\u542B\u7684\u6570\u636E\u3002`, requiredResources: [{ resourceId: r.id, actionId: "download" }] })),
    message: `\u5546\u54C1\uFF1A${s.item.name}  
\u6807\u6746\uFF1A${s.benchmark}  
\u8D44\u4EA7\u65E5\u671F\uFF1A${s.upperDate}  
\u6D3B\u8DC3\u89E6\u70B9\u4E0E\u8D44\u4EA7\u8D8B\u52BF\uFF1A${s.statusName}  
\u6D41\u52A8\u5468\u671F\uFF1A\u8FD1${s.period}\u5929\uFF0C\u622A\u81F3${s.flowDate}

\u53EF\u5206\u522B\u5BFC\u51FA\u5546\u54C1\u4FE1\u606F\u6982\u89C8\u3001\u8D44\u4EA7\u6570\u636E\u3001\u6D3B\u8DC3\u89E6\u70B9\u3001\u8D44\u4EA7\u8D8B\u52BF\u53CA\u6D41\u52A8\u5206\u6790\u3002\u5546\u54C1\u4FE1\u606F\u6982\u89C8\u5305\u542B\u5168\u90E8\u4E94\u79CD\u6210\u957F\u8D8B\u52BF\uFF1B\u5207\u6362\u9875\u9762\u5185\u90E8\u5206\u6790\u65F6\uFF0C\u5BFC\u51FA\u6309\u94AE\u59CB\u7EC8\u4FDD\u7559\u3002`,
    interaction: { composerEnabled: true }
  };
}

// packages/tx/dmp/item-traffic/actions.ts
var import_plugins3 = require("@dabi/plugins");

// packages/tx/dmp/item-traffic/probe.ts
var TRAFFIC_PROBE = String.raw`(() => {
  const url = new URL(location.href), hash = url.hash.replace(/^#!/, '').replace(/^#/, '');
  if (url.hostname !== 'dmp.taobao.com' || url.pathname !== '/index_new.html' || hash.split('?')[0] !== '/items/item-insight' || new URLSearchParams(hash.split('?')[1]).get('analysisTab') !== 'universal-traffic') return null;
  const magix = Object.values(window.seajs?.cache || {}).find(m=>m.exports?.Vframe?.all)?.exports;
  if (!magix) return null;
  const frames = Object.values(magix.Vframe.all()), prefix = 'dmp-new/views/pages/items/';
  const get = path => frames.find(f=>f.path?.split('?')[0]===prefix+path)?.$v?.updater?.$d;
  const d = get('insight/analysis/universal-traffic'), item = get('insight'), analysis = get('insight/analysis');
  const text = value => value == null ? '' : String(value);
  const scalar = value => value == null || !['number','string','boolean'].includes(typeof value) ? null : value;
  const clean = value => { const el=document.createElement('div');el.innerHTML=text(value);return el.textContent?.trim() || ''; };
  if (!d || !item?.itemId || !d.beginDate || !d.endDate || !d.peerBeginDate || !d.peerEndDate || !Array.isArray(d.list) || !Array.isArray(d.indList) || analysis?.analysisTab !== 'universal-traffic' || text(d.itemId)!==text(item.itemId) || text(d.itemInfo?.id)!==text(item.itemId) || text(d.benchmarkId)!==text(item.benchmarkId)) return null;
  const route = new URLSearchParams(hash.split('?')[1]);
  for (const key of ['beginDate','endDate','peerBeginDate','peerEndDate']) if(route.has(key)&&route.get(key)!==text(d[key]))return null;
  const benchmark = item.benchmarks?.find(b=>text(b.benchmarkId)===text(item.benchmarkId));
  const benchmarkScope=JSON.stringify([benchmark?.type,benchmark?.cateId,(benchmark?.benchmarkItems||[]).map(b=>text(b.id)).sort()]);
  const indicators=(d.indGroups || []).flatMap(group=>group.inds || []).filter(i=>(d.indSelected || []).includes(i.value) && (!i.channelTypes || i.channelTypes.some(t=>text(t)===text(d.channelType)))).map(i=>({key:text(i.value),label:clean(i.text),type:text(i.valueType),group:clean(i.pValue),hideBench:!!i.hideBench}));
  if(!indicators.length)return null;
  const rows=list=>list.map(r=>({id:text(r.channelId),name:clean(r.channelName),total:!!r.isTotal,metrics:Object.fromEntries(indicators.map(i=>[i.key,i.type==='bg'?scalar(r[i.key]):Object.fromEntries(['channel','channelPeriod','channelChangeRate',...(d.benchmark&&!i.hideBench?['bench','benchPeriod','benchChangeRate']:[])].map(k=>[k,scalar(r[i.key]?.[k])]))])),children:rows(r.subChannels || [])}));
  const condition=[item.itemId,item.benchmarkId,benchmarkScope,d.beginDate,d.endDate,d.peerBeginDate,d.peerEndDate,d.attributionScale,d.attributionMode,!!d.benchmark];
  const marker=Symbol.for('dabi.dmp.item-traffic.bindings');
  const tracker=window[marker]||(window[marker]={seen:new WeakMap(),next:0});
  const bound=JSON.stringify([...condition,d.channelType]);
  if(!tracker.seen.has(d.list))tracker.seen.set(d.list,{id:++tracker.next,bound});
  const binding=tracker.seen.get(d.list);
  if(binding.bound!==bound)return null;
  const label=(list,value)=>clean(list?.find(x=>text(x.value)===text(value))?.text);
  return {url:location.href,shop:text(item.user?.loginUser?.nickname),shopId:text(item.user?.loginUser?.id||item.user?.loginUser?.userId||item.user?.loginUser?.nickname),itemId:text(item.itemId),itemName:clean(item.itemInfo?.name),benchmarkId:text(item.benchmarkId),benchmark:clean(benchmark?.benchmarkName),benchmarkScope,
    beginDate:text(d.beginDate),endDate:text(d.endDate),peerBeginDate:text(d.peerBeginDate),peerEndDate:text(d.peerEndDate),attributionScale:text(d.attributionScale),attributionScaleName:label(d.ATTR_SCALE_LIST,d.attributionScale),attributionMode:text(d.attributionMode),attributionModeName:label(d.ATTR_MODEL_LIST,d.attributionMode),showBenchmark:!!d.benchmark,
    channelType:text(d.channelType),available:(d.tabs||[]).map(t=>text(t.value)),indicators,rows:rows(d.list),binding:binding.id};
})()`;

// packages/tx/dmp/item-traffic/model.ts
var trafficTitles = { "3": "\u975E\u5E7F\u544A", "1": "\u6548\u679C\u5E7F\u544A", "2": "\u54C1\u724C\u53CA\u7AD9\u5916\u5E7F\u544A" };
var trafficOrder = ["3", "1", "2"];
var title2 = (channel) => `\u5168\u57DF\u6D41\u91CF \xB7 ${trafficTitles[channel]}`;
function matchTraffic(url) {
  const p = parseDmpUrl(url);
  return p?.route === "/items/item-insight" && new URLSearchParams(p.url.hash.split("?")[1]).get("analysisTab") === "universal-traffic";
}
function validTraffic(s) {
  return !!s && matchTraffic(s.url) && !!s.itemId && !!s.shopId && !!s.beginDate && !!s.endDate && !!s.peerBeginDate && !!s.peerEndDate && !!trafficTitles[s.channelType] && !!s.indicators?.length && Array.isArray(s.rows);
}
var trafficScope = (s) => stableString([s.shopId, s.itemId, s.benchmarkId, s.benchmarkScope, s.beginDate, s.endDate, s.peerBeginDate, s.peerEndDate, s.attributionScale, s.attributionMode, s.showBenchmark]);
var trafficIdentity = (s, channel, indicators = s.indicators) => ({ targetKey: `dmp:item-traffic:${hash2([s.shopId, s.itemId])}`, resourceKind: `dmp.item-traffic.${channel}.csv`, sourceIdentity: stableString([trafficScope(s), indicators.map((i) => i.key)]), cacheDateBucket: false });
function formatMetric(value, indicator, change = false) {
  if (value == null || value === "") return "";
  if (typeof value === "string" && !Number.isFinite(Number(value))) return value;
  const number2 = Number(value);
  if (!Number.isFinite(number2)) return "";
  if (change || indicator.type.startsWith("rate")) return `${(number2 * 100).toFixed(2)}%`;
  if (indicator.key === "clickCost") return number2.toFixed(4);
  if (/gmv|cost|averageOrderValue|roi/i.test(indicator.key) || indicator.type.startsWith("float")) return number2.toFixed(2);
  return String(number2);
}
function trafficTable(s) {
  const header = ["\u6E20\u9053\u8DEF\u5F84", ...s.indicators.flatMap((i) => i.type === "bg" ? [i.label] : [i.label, `${i.label}\uFF08\u5BF9\u6BD4\u5468\u671F\uFF09`, `${i.label}\uFF08\u8F83\u5BF9\u6BD4\u5468\u671F\u53D8\u5316\uFF09`, ...s.showBenchmark && !i.hideBench ? [`${i.label}\uFF08\u6807\u6746\uFF09`, `${i.label}\uFF08\u6807\u6746\u5BF9\u6BD4\u5468\u671F\uFF09`, `${i.label}\uFF08\u6807\u6746\u8F83\u5BF9\u6BD4\u5468\u671F\u53D8\u5316\uFF09`] : []])];
  const rows = [];
  const visit = (list, parent) => list.forEach((row3) => {
    const name = row3.total ? `${trafficTitles[s.channelType]}\u603B\u8BA1` : row3.name, path = [...parent, name];
    rows.push([path.join(" > "), ...s.indicators.flatMap((i) => {
      const raw = row3.metrics[i.key];
      if (i.type === "bg") return [formatMetric(raw, i)];
      const value = raw && typeof raw === "object" ? raw : {};
      return [formatMetric(value.channel, i), formatMetric(value.channelPeriod, i), formatMetric(value.channelChangeRate, i, true), ...s.showBenchmark && !i.hideBench ? [formatMetric(value.bench, i), formatMetric(value.benchPeriod, i), formatMetric(value.benchChangeRate, i, true)] : []];
    })]);
    visit(row3.children, path);
  });
  visit(s.rows, []);
  const matrix = [[title2(s.channelType)], ["\u5E97\u94FA", s.shop], ["\u5546\u54C1", s.itemName], ["\u5546\u54C1ID", s.itemId], ["\u6807\u6746\u5BF9\u6BD4", s.benchmark], ["\u5206\u6790\u5468\u671F", `${s.beginDate} \u81F3 ${s.endDate}`], ["\u5BF9\u6BD4\u5468\u671F", `${s.peerBeginDate} \u81F3 ${s.peerEndDate}`], ["\u5F52\u56E0\u8303\u56F4", s.attributionScaleName], ["\u5F52\u56E0\u6A21\u578B", s.attributionModeName], ["\u6307\u6807\u8303\u56F4", s.indicators.map((i) => i.label).join("\u3001")], ["\u8BF4\u660E", "\u6C47\u603B\u76F4\u63A5\u53D6\u81EA\u9875\u9762\u3002\u7236\u6E20\u9053\u4E0E\u5B50\u6E20\u9053\u4E0D\u53EF\u91CD\u590D\u7D2F\u52A0\uFF1B\u79CD\u8349\u548C\u8F6C\u5316\u6536\u5272\u4E3A\u6E20\u9053\u4EF7\u503C\u8BC4\u5206\u3002"], ...s.attributionScale === "1" ? [["\u5F52\u56E0\u8BF4\u660E", "\u5168\u57DF\u5F52\u56E0\u4E0B\uFF0C\u65E0\u754C\u8D27\u54C1\u5168\u7AD9\u63A8\u5E26\u6765\u7684\u6D41\u91CF\u53CA\u6210\u4EA4\u5F52\u5C5E\u4E8E\u975E\u5E7F\u544A\u573A\u666F\u3002"]] : [], [], header, ...rows];
  const columns = Array.from({ length: header.length }, (_, i) => ({ key: `c${i}`, header: "", format: "text" }));
  return { fileName: `${safeFilePart(title2(s.channelType), "\u5168\u57DF\u6D41\u91CF")}_${s.itemId}_${s.beginDate}_${s.endDate}.csv`, columns, rows: matrix.map((row3) => Object.fromEntries(columns.map((c, i) => [c.key, text(row3[i])]))) };
}

// packages/tx/dmp/item-traffic/actions.ts
var TRAFFIC_ACTION = "dmp.itemTraffic.export";
var TRAFFIC_CANCEL = "dmp.itemTraffic.cancel";
async function collectTraffic(initial, target, io) {
  if (!initial.available.includes(target)) throw Error("UNAVAILABLE_SCOPE");
  const scope = trafficScope(initial), check = (s) => {
    if (trafficScope(s) !== scope) throw Error("ACTION_CANCELLED");
  };
  let changed = false;
  if (initial.channelType !== target) {
    const before = await io.read();
    if (!validTraffic(before)) throw Error("NOT_READY");
    check(before);
    if (before.channelType !== initial.channelType) throw Error("ACTION_CANCELLED");
    if (!await io.operate(clickText(trafficTitles[target], "insight/analysis/universal-traffic"))) throw Error("CONTROL_UNAVAILABLE");
    changed = true;
    await io.wait(randomWait());
  }
  let previous = "";
  for (let i = 0; i < 60; i++) {
    const current = await io.read();
    if (validTraffic(current)) {
      check(current);
      const stamp = stableString(current);
      if (current.channelType === target && (!changed || current.binding !== initial.binding)) {
        if (stamp === previous) {
          if (!current.rows.length) throw Error("NO_DATA");
          return current;
        }
        previous = stamp;
      } else previous = "";
    }
    await io.wait(500);
  }
  throw Error("NOT_READY");
}
function createTrafficActions() {
  const active = /* @__PURE__ */ new Map();
  const run = async (c) => {
    const runId = `dmp-item-traffic-${Date.now()}`;
    if (c.capability === TRAFFIC_CANCEL) {
      active.get(c.tabId)?.abort();
      return { status: "done", runId, message: "\u5BFC\u51FA\u5DF2\u505C\u6B62\u3002" };
    }
    if (active.has(c.tabId)) return { status: "error", runId, message: "\u6B63\u5728\u6574\u7406\u6570\u636E\uFF0C\u8BF7\u7A0D\u5019\u3002" };
    const controller = new AbortController(), signal = controller.signal;
    active.set(c.tabId, controller);
    try {
      const { snapshot, channel, expected } = c.payload;
      if (c.capability !== TRAFFIC_ACTION || !validTraffic(snapshot) || !trafficTitles[channel]) throw Error("INVALID_ACTION");
      (0, import_plugins3.updateActionStatus)({ phase: "running", progress: 8, message: `\u6B63\u5728\u51C6\u5907${title2(channel)}` });
      const read3 = async () => {
        signal.throwIfAborted();
        return await (0, import_plugins3.evalPage)(TRAFFIC_PROBE);
      };
      const initial = await read3();
      if (!validTraffic(initial) || trafficScope(initial) !== trafficScope(snapshot)) throw Error("ACTION_CANCELLED");
      if (expected && initial.channelType === channel && stableString(expected.map((i) => i.key)) !== stableString(initial.indicators.map((i) => i.key))) throw Error("ACTION_CANCELLED");
      const key = expected ? trafficIdentity(initial, channel, expected) : null, cached = key ? import_plugins3.resourceCache.get(key) : null;
      let files = cached?.phase === "ready" && cached.fileId && cached.outputPath && cached.metadata?.complete ? [{ fileId: cached.fileId, path: cached.outputPath }] : [];
      if (!files.length) {
        const output = await collectTraffic(initial, channel, { read: read3, operate: async (script) => {
          signal.throwIfAborted();
          return Boolean(await (0, import_plugins3.evalPage)(script));
        }, wait: async (ms) => {
          signal.throwIfAborted();
          await new Promise((resolve, reject) => {
            const stop = () => {
              clearTimeout(timer);
              reject(Error("ACTION_CANCELLED"));
            };
            const timer = setTimeout(() => {
              signal.removeEventListener("abort", stop);
              resolve();
            }, ms);
            signal.addEventListener("abort", stop, { once: true });
          });
          signal.throwIfAborted();
        } });
        if (expected && stableString(expected.map((i) => i.key)) !== stableString(output.indicators.map((i) => i.key))) throw Error("ACTION_CANCELLED");
        const latest = await read3();
        if (!validTraffic(latest) || stableString(latest) !== stableString(output)) throw Error("ACTION_CANCELLED");
        (0, import_plugins3.updateActionStatus)({ phase: "running", progress: 94, message: `\u6B63\u5728\u4FDD\u5B58${title2(channel)}` });
        const saved = await import_plugins3.resourceCache.run(trafficIdentity(output, channel), () => (0, import_plugins3.saveCSV)({ path: `\u8FBE\u6469\u76D8/${safeFilePart(initial.shop, "\u5F53\u524D\u5E97\u94FA")}/\u8D27\u54C1\u6D1E\u5BDF/\u5168\u57DF\u6D41\u91CF`, tables: [trafficTable(output)], resourceCacheMetadata: { complete: true } }));
        if (!saved.ok || saved.saved.length !== 1 || !saved.saved[0].fileId) throw Error("SAVE_FAILED");
        files = saved.saved;
      }
      const description = `${title2(channel)}\uFF1B\u5546\u54C1\uFF1A${initial.itemName}\uFF1B\u5206\u6790\u5468\u671F\uFF1A${initial.beginDate} \u81F3 ${initial.endDate}\uFF1B\u5BF9\u6BD4\u5468\u671F\uFF1A${initial.peerBeginDate} \u81F3 ${initial.peerEndDate}\uFF1B${initial.attributionScaleName}\uFF0C${initial.attributionModeName}\u3002`;
      return { status: "done", runId, message: `${title2(channel)}\u5DF2\u4FDD\u5B58\u3002`, count: 1, outputFiles: files.map((f) => f.path), fileIds: files.map((f) => f.fileId), context: { persistReferenceResult: true, referenceOutputFiles: files.map((f) => f.path), referenceMarkdown: description, summary: description } };
    } catch (error) {
      const code = error instanceof Error ? error.message : String(error), cancelled = signal.aborted || code === "ACTION_CANCELLED";
      import_plugins3.logger.debug("Dmp item traffic export failed", { code });
      return { status: "error", runId, errorCode: cancelled ? "ACTION_CANCELLED" : "DMP_ITEM_TRAFFIC_EXPORT_FAILED", message: cancelled ? "\u9875\u9762\u6761\u4EF6\u5DF2\u53D8\u5316\u6216\u5BFC\u51FA\u5DF2\u505C\u6B62\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u91CD\u65B0\u64CD\u4F5C\u3002" : code === "UNAVAILABLE_SCOPE" ? "\u5F53\u524D\u5F52\u56E0\u8303\u56F4\u4E0D\u63D0\u4F9B\u8FD9\u7C7B\u6E20\u9053\uFF0C\u8BF7\u5148\u5728\u9875\u9762\u9009\u62E9\u5168\u57DF\u5F52\u56E0\u3002" : code === "NO_DATA" ? "\u5F53\u524D\u6761\u4EF6\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u6D41\u91CF\u6570\u636E\u3002" : "\u6570\u636E\u5C1A\u672A\u5B8C\u6574\u8BFB\u53D6\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002" };
    } finally {
      active.delete(c.tabId);
    }
  };
  return { run, busy: (tab) => active.has(tab) };
}

// packages/tx/dmp/item-traffic/index.ts
function trafficViewModel(s, known = { [s.channelType]: s.indicators }) {
  const key = `dmp:item-traffic:${hash2(trafficScope(s))}`;
  const resources = trafficOrder.map((channel) => {
    const columns = known[channel], identity5 = columns ? trafficIdentity(s, channel, columns) : null, available = s.available.includes(channel);
    return {
      id: `dmp:item-traffic:${channel}:${identity5 ? hash2(identity5.sourceIdentity) : "pending:" + hash2(trafficScope(s))}`,
      title: title2(channel),
      type: "data-table",
      previewable: true,
      actions: [{ id: "download", type: "download", label: "\u5BFC\u51FA CSV", capability: TRAFFIC_ACTION, defaultState: available ? "ready" : "disabled", tooltip: available ? "\u5BFC\u51FA\u6C47\u603B\u3001\u5404\u7EA7\u5B50\u6E20\u9053\u548C\u5F53\u524D\u52FE\u9009\u6307\u6807" : "\u5F53\u524D\u5F52\u56E0\u8303\u56F4\u4E0D\u63D0\u4F9B\u8FD9\u7C7B\u6E20\u9053\uFF0C\u8BF7\u5148\u9009\u62E9\u5168\u57DF\u5F52\u56E0", payload: { snapshot: s, channel, expected: columns }, metadata: {
        initialProgress: 8,
        blockInteraction: s.channelType !== channel,
        cancelOnDeactivate: true,
        cancelCapability: TRAFFIC_CANCEL,
        cancelActionId: "cancel-item-traffic",
        silentCancelErrorCodes: "ACTION_CANCELLED",
        runningLabel: "\u5BFC\u51FA\u4E2D",
        runningMessage: `\u6B63\u5728\u51C6\u5907${title2(channel)}`,
        doneLabel: "\u9884\u89C8",
        doneTooltip: "\u5DF2\u5BFC\u51FA\uFF0C\u70B9\u51FB\u9884\u89C8",
        errorLabel: "\u91CD\u8BD5",
        ...identity5 ? { cacheResourceKind: identity5.resourceKind, cacheSourceIdentity: identity5.sourceIdentity, cacheDateBucket: false, cacheLabel: title2(channel) } : {}
      } }],
      metadata: { cardActionId: "download", doneAction: "preview" }
    };
  });
  return {
    schemaVersion: 1,
    site: "generic",
    platform: "taobao-family",
    module: "dmp.item-traffic",
    pageType: "report",
    identity: { key, stableKey: key, sourceUrl: s.url, sourceTitle: "\u8FBE\u6469\u76D8 \xB7 \u5168\u57DF\u6D41\u91CF", entityType: "product", entityId: s.itemId },
    scope: { entityKey: key, cacheKey: trafficIdentity(s, s.channelType).targetKey },
    refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    card: { title: "\u8FBE\u6469\u76D8 > \u5168\u57DF\u6D41\u91CF\u5206\u6790", info: { title: s.itemName, tags: [s.shop, s.attributionScaleName, s.attributionModeName] }, sections: [{ id: "traffic-exports", kind: "resources", title: "\u53EF\u5BFC\u51FA\u6570\u636E", resourceIds: resources.map((r) => r.id) }] },
    resources,
    references: resources.map((r) => ({ token: `@${r.title}`, label: r.title, resourceId: r.id, bindToResource: true, onPrepareError: "stop" })),
    suggestions: resources.filter((_, i) => s.available.includes(trafficOrder[i])).map((r) => ({ id: `analyze-${r.id}`, label: `\u5206\u6790${r.title}`, prompt: `\u8BF7\u6839\u636E @${r.title} \u5206\u6790\u5404\u6E20\u9053\u6D41\u91CF\u3001\u6210\u4EA4\u8F6C\u5316\u548C\u6E20\u9053\u4EF7\u503C\u3002\u5148\u8BF4\u660E\u5206\u6790\u5468\u671F\u3001\u5BF9\u6BD4\u5468\u671F\u548C\u5F52\u56E0\u53E3\u5F84\uFF1B\u4F7F\u7528\u6587\u4EF6\u91CC\u7684\u6C47\u603B\uFF0C\u4E0D\u91CD\u590D\u7D2F\u52A0\u7236\u5B50\u6E20\u9053\uFF1B\u533A\u5206\u672C\u671F\u6307\u6807\u3001\u5BF9\u6BD4\u671F\u6307\u6807\u548C\u53D8\u5316\u7387\uFF0C\u4E0D\u628A\u8BC4\u5206\u5F53\u4EBA\u6570\u6216\u91D1\u989D\uFF0C\u4E0D\u63A8\u7B97\u7F3A\u5931\u6570\u636E\u3002`, requiredResources: [{ resourceId: r.id, actionId: "download" }] })),
    message: `\u5546\u54C1\uFF1A${s.itemName}  
\u6807\u6746\uFF1A${s.benchmark}  
\u5206\u6790\u5468\u671F\uFF1A${s.beginDate} \u81F3 ${s.endDate}  
\u5BF9\u6BD4\u5468\u671F\uFF1A${s.peerBeginDate} \u81F3 ${s.peerEndDate}  
\u5F52\u56E0\u8303\u56F4\uFF1A${s.attributionScaleName}  
\u5F52\u56E0\u6A21\u578B\uFF1A${s.attributionModeName}

\u4E09\u4E2A\u5BFC\u51FA\u6309\u94AE\u5E38\u9A7B\uFF0C\u5305\u542B\u5BF9\u5E94\u6E20\u9053\u7684\u6C47\u603B\u3001\u5404\u7EA7\u5B50\u6E20\u9053\u548C\u9875\u9762\u5F53\u524D\u52FE\u9009\u7684\u6307\u6807\u3002\u672C\u671F\u3001\u5BF9\u6BD4\u671F\u53CA\u53D8\u5316\u7387\u5206\u522B\u5217\u51FA\u3002${s.available.length < 3 ? "\u5F53\u524D\u5F52\u56E0\u8303\u56F4\u53EA\u63D0\u4F9B\u6548\u679C\u5E7F\u544A\uFF0C\u5176\u4ED6\u6309\u94AE\u6682\u4E0D\u53EF\u7528\u3002" : ""}`,
    interaction: { composerEnabled: true }
  };
}

// packages/tx/dmp/item-insight/probe.ts
var matchItemInsight = (url) => parseDmpUrl(url)?.route === "/items/item-insight";
var subjectKey = (s) => stableString([s.shopId, s.itemId, s.benchmarkId, s.benchmarkScope]);
var SUBJECT_PROBE = String.raw`(() => {
  const url=new URL(location.href), route=url.hash.replace(/^#!/,'').replace(/^#/,'').split('?')[0];
  if(url.hostname!=='dmp.taobao.com'||url.pathname!=='/index_new.html'||route!=='/items/item-insight')return null;
  const magix=Object.values(window.seajs?.cache||{}).find(m=>m.exports?.Vframe?.all)?.exports;
  if(!magix)return null;
  const frames=Object.values(magix.Vframe.all()),get=path=>frames.find(f=>f.path?.split('?')[0]==='dmp-new/views/pages/items/'+path)?.$v?.updater?.$d;
  const item=get('insight'),analysis=get('insight/analysis'),text=v=>v==null?'':String(v);
  if(!item?.itemId||text(item.itemInfo?.id)!==text(item.itemId)||!analysis)return null;
  const tab=text(analysis.analysisTab),param=new URLSearchParams(url.hash.split('?')[1]).get('analysisTab');
  if(param&&param!==tab)return null;
  const peer=item.benchmarks?.find(b=>text(b.benchmarkId)===text(item.benchmarkId));
  if(!peer)return null;
  const clean=v=>{const el=document.createElement('div');el.innerHTML=text(v);return el.textContent?.trim()||'';};
  const login=item.user?.loginUser,shopId=text(login?.id||login?.userId||login?.nickname);
  if(!shopId)return null;
  let merchantShopId='';
  try {const value=login?.shopId;merchantShopId=typeof value==='string'?value.trim():typeof value==='number'&&Number.isSafeInteger(value)&&value>0?String(value):'';} catch (_) {}
  return {url:location.href,tab,shop:text(login?.nickname),shopId,merchantShopId,itemId:text(item.itemId),itemName:clean(item.itemInfo.name),itemImage:text(item.itemInfo.pictUrl),category:clean(item.itemInfo.cateName),benchmarkId:text(item.benchmarkId),benchmark:clean(peer.benchmarkName),benchmarkScope:JSON.stringify([peer.type,peer.cateId,(peer.benchmarkItems||[]).map(b=>text(b.id)).sort()])};
})()`;

// packages/tx/dmp/item-insight/extra-probe.ts
var EXTRA_PROBE = String.raw`(() => {
  const url=new URL(location.href), route=url.hash.replace(/^#!/,'').replace(/^#/,'').split('?')[0], tab=new URLSearchParams(url.hash.split('?')[1]).get('analysisTab');
  if(url.hostname!=='dmp.taobao.com'||url.pathname!=='/index_new.html'||route!=='/items/item-insight'||!['channels','crowd-insight','keyword'].includes(tab))return null;
  const magix=Object.values(window.seajs?.cache||{}).find(m=>m.exports?.Vframe?.all)?.exports;if(!magix)return null;
  const fs=Object.values(magix.Vframe.all()),prefix='dmp-new/views/pages/',frame=p=>fs.find(f=>f.path?.split('?')[0]===prefix+p),data=p=>frame(p)?.$v?.updater?.$d;
  const text=v=>v==null?'':String(v), clean=v=>{const d=document.createElement('div');d.innerHTML=text(v);return d.textContent.trim()},pick=(o,ks)=>Object.fromEntries(ks.map(k=>[k,o?.[k]??null]).filter(([,v])=>v===null||['string','number','boolean'].includes(typeof v)));
  const busy=f=>!f||[...document.querySelectorAll('[data-loading-owner]')].some(e=>e.getAttribute('data-loading-owner')===f.id&&getComputedStyle(e).display!=='none');
  const item=data('items/insight'),analysis=data('items/insight/analysis');
  if(!item?.itemId||text(item.itemInfo?.id)!==text(item.itemId)||analysis?.analysisTab!==tab)return null;
  const id=text(item.itemId),same=d=>d&&text(d.itemId??d.subjectId??d.id)===id;
  const records={}, add=(kind,scope,conditions,sections)=>records[kind]={kind,scope,conditions,sections};
  if(tab==='keyword'){
    const p=data('items/insight/analysis/keyword'),f=frame('items/insight/analysis/keyword/overview'),d=f?.$v?.updater?.$d;
    if(!same(p)||!same(d)||text(d.benchmarkId)!==text(item.benchmarkId)||busy(f)||!p.maxDate||!d.data||!Array.isArray(d.KEYWORD_OVERVIEW_INDS))return null;
    add('keyword',[text(p.maxDate)], [['统计周期','近30天'],['更新时间',text(p.maxDate)],['成交归因周期','15天']], [{title:'关键词推广表现',headers:['指标','数值','同行对比'],rows:d.KEYWORD_OVERVIEW_INDS.map(m=>[clean(m.text),{value:d.data[m.value]??null,format:m.value==='ppc'?'cost':m.valueType==='float2'?'decimal':'number'},clean(d.KEYWORD_COMPARE_CODE?.[d.data[m.value+'ComparisonCode']]?.text)])}]);
  }
  if(tab==='channels'){
    const p=data('items/insight/analysis/channels'),f=frame('insight-new/channel-launch/self-analysis'),d=f?.$v?.updater?.$d;
    if(!same(p)||!d||text(d.diffValue)!==id||text(d.selected?.type)!=='5'||busy(f)||!p.startDate||!p.endDate||text(d.startDate)!==text(p.startDate)||text(d.endDate)!==text(p.endDate)||text(d.sceneLevel)!==text(p.sceneLevel)||!Array.isArray(d.list)||!d.subFields?.length)return null;
    const label=(list,v)=>clean(list?.find(x=>text(x.value)===text(v))?.text);
    const cols=d.subFields.map(m=>({key:text(m.value),name:clean(m.text),format:m.value==='click_cost'?'cost':m.format==='formatPer'?'ratio':m.format==='formatFloat'?'decimal':'number'}));
    add('channels',[text(p.startDate),text(p.endDate),text(p.sceneLevel),text(d.selected.model),text(d.selected.cycle),cols.map(m=>m.key)], [['营销场景',label(p.SCENE_LEVEL_LIST,p.sceneLevel)],['汇总周期',text(p.startDate)+' 至 '+text(p.endDate)],['分析维度','单品'],['转化统计方式',label(d.MODEL_LIST,d.selected.model)],['转化统计周期',label(d.CYCLE_LIST,d.selected.cycle)]],[{title:'无界渠道数据',headers:['场景名称',...cols.flatMap(m=>[m.name,m.name+'场景表现'])],rows:d.list.map(r=>[clean(r.product),...cols.flatMap(m=>[{value:r[m.key]??null,format:m.format},r[m.key+'_top']?'TOP1场景':''])])}]);
  }
  if(tab==='crowd-insight'){
    const path='items/item-analysis/cold-boot/analysis/crowd',p=data(path);if(!same(p))return null;
    const f=frame(path+'/insight'),d=f?.$v?.updater?.$d,t=frame('insight-new/perspective-tags'),td=t?.$v?.updater?.$d,c=d?.config;
    // Parent controls update before the crowd lookup finishes; chart options bind the completed criteria.
    const criteria=o=>['',...(c?.showCompare?['Compare']:[])].map(s=>[text(o?.['type'+s]),text(o?.['subject'+s]?.value),text(o?.['period'+s]),(o?.['channelBehaviorList'+s]||[]).map(x=>[text(x.channelValue),text(x.behaviorValue)]).sort()]);
    const bound=td?.options&&JSON.stringify(criteria(d))===JSON.stringify(criteria(td.options));
    if(bound&&same(d)&&p.portraitUpdateTime&&!busy(f)&&!d.coverageLoading&&!d.coverageLoadingCompare&&!d.outstandingLoading&&d.showInsight&&td?.config===c&&!busy(t)){
      const tags=c?.[td.customTagKey];
      if(Array.isArray(tags)&&tags.every(x=>!x.isLoading&&!x.errorMsg&&Array.isArray(x.chartDataFull))){
        const type=v=>clean(d.INSIGHT_CROWD_TYPES?.find(x=>text(x.value)===text(v))?.text);
        const attrs=l=>(l||[]).map(x=>clean(x.text)).join('、');
        const audience=suffix=>[type(d['type'+suffix]),clean(d['subject'+suffix]?.text),attrs(d['channelBehaviorList'+suffix]),text(d['period'+suffix])+'天',d['coverage'+suffix]??null];
        // Canonical business filters only; excludes displayed names and transient loading state.
        const selection=x=>x?{operator:x.operator,selects:(x.selects||[]).map(v=>pick(v,['tagId','optionGroupId','values'])),children:(x.selectTagOptionSet||[]).map(selection)}:null;
        add('portrait',[text(p.portraitUpdateTime),criteria(d),selection(c.analysisObj),selection(c.analysisObjCompare),!!c.noNeedUnknown,!!c.showCompare,tags.map(x=>[text(x.id),x._optionIds||[],(x._multiGroupOptions||[]).map(v=>pick(v,['optionGroupId','values','optionType']))])], [['画像更新时间',text(p.portraitUpdateTime)],['显著特征',(d.outstandingTags||[]).map(x=>clean(x.names)).join('、')],['分析人群',type(d.type)+'｜'+clean(d.subject?.text)],['分析人群属性',attrs(d.channelBehaviorList)],['分析人群行为统计周期',text(d.period)+'天'],...(c.showCompare?[['对比人群',type(d.typeCompare)+'｜'+clean(d.subjectCompare?.text)],['对比人群属性',attrs(d.channelBehaviorListCompare)],['对比人群行为统计周期',text(d.periodCompare)+'天']]:[]),['未知标签',c.noNeedUnknown?'不显示':'显示']], [
          {title:'人群条件',headers:['人群','人群类型','分析对象','人群属性','行为统计周期','覆盖规模'],rows:[['分析人群',...audience('')],...(c.showCompare?[['对比人群',...audience('Compare')]]:[])]},
          {title:'画像分布',headers:['画像维度','标签','分析人群占比',...(c.showCompare?['对比人群占比','TGI']:[])],rows:tags.flatMap(tag=>tag.chartDataFull.map(r=>[clean(tag.tagName),clean(r.optionName),{value:r.rate??null,format:'percent'},...(c.showCompare?[{value:r.rateCompare??null,format:'percent'},{value:r.tgi??null,format:'decimal'}]:[])]))}
        ]);
      }
    }
    const cf=frame(path+'/cluster-insight'),cl=cf?.$v?.updater?.$d,rf=frame(path+'/relation'),rel=rf?.$v?.updater?.$d,tf=frame(path+'/cates'),cats=tf?.$v?.updater?.$d;
    if(p.featureUpdateTime&&same(cl)&&same(rel)&&same(cats)&&!busy(cf)&&!busy(rf)&&!busy(tf)&&!cl.loading&&!cl.errorMsg&&!cats.cateLoading&&Array.isArray(cl.list)&&rel.data&&text(rel.data.itemId)===id&&Array.isArray(cats.cates)){
      const features=r=>{try{return JSON.parse('['+r.selectsInfoJson+']').map(x=>clean(x.tag_name)+'：'+clean(x.tag_option_name)).join('；')}catch{return ''}};
      add('cluster',[text(p.featureUpdateTime),text(cl.period),text(cl.deliverType)], [['聚落更新时间',text(p.featureUpdateTime)],['触达渠道',clean(cl.channelList?.find(x=>text(x.value)===text(cl.deliverType))?.name)],['统计周期',text(cl.period)+'天']], [
        {title:'人群聚落',headers:['聚落名称','覆盖人数','覆盖占比','点击率','转化率','人群特征'],rows:cl.list.map(r=>[clean(r.crowdName),r.coverage??null,{value:r.coverageRate??null,format:'ratio'},{value:r.ctr??null,format:'ratio'},{value:r.cvr??null,format:'ratio'},features(r)])},
        {title:'单品关联人群',headers:['人群','占比'],rows:[['货品老客','itemOldUv'],['货品新客且店铺老客','itemNewShopOldUv'],['店铺新客且二级类目老客','shopNewIndustryOldUv'],['二级类目新客','industryNewUv']].map(([name,key])=>[name,{value:rel.data[key]??null,format:'percent'}])},
        {title:'跨类目兴趣TOP10',headers:['二级类目','类目兴趣度'],rows:cats.cates.map(r=>[clean(r.cate2Name),{value:r.rate??null,format:'decimal'}])}
      ]);
    }
  }
  return {tab,itemId:id,benchmarkId:text(item.benchmarkId),records};
})()`;

// packages/tx/dmp/item-insight/extra-reports.ts
var import_plugins4 = require("@dabi/plugins");
var extraSpecs = {
  channels: { title: "\u65E0\u754C\u6E20\u9053 \xB7 \u6E20\u9053\u6570\u636E", tab: "channels", tabName: "\u65E0\u754C\u6E20\u9053\u5206\u6790" },
  portrait: { title: "\u5355\u54C1\u4EBA\u7FA4 \xB7 \u753B\u50CF\u5206\u5E03", tab: "crowd-insight", tabName: "\u5355\u54C1\u4EBA\u7FA4\u6D1E\u5BDF" },
  cluster: { title: "\u5355\u54C1\u4EBA\u7FA4 \xB7 \u4EBA\u7FA4\u805A\u843D\u6D1E\u5BDF", tab: "crowd-insight", tabName: "\u5355\u54C1\u4EBA\u7FA4\u6D1E\u5BDF" },
  keyword: { title: "\u5355\u54C1\u5173\u952E\u8BCD \xB7 \u63A8\u5E7F\u8868\u73B0", tab: "keyword", tabName: "\u5355\u54C1\u5173\u952E\u8BCD\u5206\u6790" }
};
var extraOrder = Object.keys(extraSpecs);
function extraIdentity(s, record3) {
  const fullIdentity = stableString([subjectKey(s), record3.scope]);
  const sourceIdentity2 = fullIdentity.length > 512 ? `scope:${hash2(fullIdentity)}` : fullIdentity;
  return { targetKey: `dmp:item-insight:${hash2(subjectKey(s))}`, resourceKind: `dmp.item-insight.${record3.kind}.csv`, sourceIdentity: sourceIdentity2, cacheDateBucket: false, label: extraSpecs[record3.kind].title };
}
function formatCell(cell3) {
  if (cell3 == null) return "";
  if (typeof cell3 !== "object") return text(cell3);
  const { value, format } = cell3;
  if (value == null || value === "") return "";
  const n = Number(value);
  if (!Number.isFinite(n)) return text(value);
  const digits = ["cost", "decimal4"].includes(format) ? 4 : 2;
  const v = format === "ratio" ? n * 100 : n;
  const formatted = Number(v.toFixed(digits)) === 0 ? 0 .toFixed(digits) : v.toFixed(digits);
  return format === "number" ? String(n) : formatted + (["ratio", "percent"].includes(format) ? "%" : "");
}
function extraTable(s, record3) {
  const matrix = [[extraSpecs[record3.kind].title], ["\u5546\u54C1", s.itemName], ["\u5546\u54C1ID", s.itemId], ["\u5E97\u94FA", s.shop], ["\u6807\u6746", s.benchmark], ...record3.conditions];
  for (const section of record3.sections) matrix.push([], [section.title], section.headers, ...section.rows);
  if (record3.kind === "cluster") matrix.push([], ["\u8BF4\u660E", "\u5173\u8054\u4EBA\u7FA4\u4E0E\u8DE8\u7C7B\u76EE\u5174\u8DA3\u4E3A\u5546\u54C1\u7EF4\u5EA6\u6570\u636E\uFF1B\u89E6\u8FBE\u6E20\u9053\u4E0E\u7EDF\u8BA1\u5468\u671F\u4EC5\u4F5C\u7528\u4E8E\u4EBA\u7FA4\u805A\u843D\u3002\u7C7B\u76EE\u5174\u8DA3\u5EA6\u4E3A\u9875\u9762\u63D0\u4F9B\u7684\u76F8\u5BF9\u5174\u8DA3\u503C\uFF0C\u4E0D\u4EE3\u8868\u4EBA\u6570\u5360\u6BD4\u3002"]);
  const columns = Array.from({ length: Math.max(...matrix.map((r) => r.length)) }, (_, i) => ({ key: `c${i}`, header: "", format: "text" }));
  const date2 = record3.conditions.find((r) => /日期|更新时间|汇总周期/.test(String(r[0])))?.[1];
  return { fileName: `${safeFilePart(extraSpecs[record3.kind].title, "\u5355\u54C1\u6D1E\u5BDF")}_${s.itemId}_${safeFilePart(text(date2), "\u6570\u636E")}.csv`, columns, rows: matrix.map((r) => Object.fromEntries(columns.map((c, i) => [c.key, formatCell(r[i])]))) };
}
function extraResource(s, kind, record3, pageCacheKey) {
  const spec = extraSpecs[kind], key = record3 ? extraIdentity(s, record3) : void 0;
  return {
    id: `dmp:item-insight:${kind}:${key ? hash2(key.sourceIdentity) : "pending:" + hash2(subjectKey(s))}`,
    title: spec.title,
    type: "data-table",
    previewable: true,
    actions: [{
      id: "download",
      type: "download",
      label: "\u5BFC\u51FA CSV",
      capability: "dmp.itemInsight.export",
      payload: { group: "extra", target: kind, subject: s, original: record3 ? { record: record3 } : void 0 },
      metadata: {
        initialProgress: 8,
        runningLabel: "\u5BFC\u51FA\u4E2D",
        runningMessage: `\u6B63\u5728\u51C6\u5907${spec.title}`,
        doneLabel: "\u9884\u89C8",
        doneTooltip: "\u5DF2\u5BFC\u51FA\uFF0C\u70B9\u51FB\u9884\u89C8",
        errorLabel: "\u91CD\u8BD5",
        blockInteraction: s.tab !== spec.tab,
        cancelOnDeactivate: true,
        cancelCapability: "dmp.itemInsight.cancel",
        cancelActionId: "cancel-item-insight",
        silentCancelErrorCodes: "ACTION_CANCELLED",
        ...key ? { ...pageCacheKey === key.targetKey ? {} : { cacheTargetKey: key.targetKey }, cacheResourceKind: key.resourceKind, cacheSourceIdentity: key.sourceIdentity, cacheDateBucket: false, cacheLabel: spec.title } : {}
      }
    }],
    metadata: { cardActionId: "download", doneAction: "preview" }
  };
}
async function saveExtra(s, record3, signal) {
  signal.throwIfAborted();
  const runId = `dmp-item-insight-${Date.now()}`, key = extraIdentity(s, record3), cached = import_plugins4.resourceCache.get(key);
  let files = cached.phase === "ready" && cached.fileId && cached.outputPath && cached.metadata?.complete === true ? [{ fileId: cached.fileId, path: cached.outputPath }] : [];
  if (!files.length) {
    if (!record3.sections.some((x) => x.rows.length)) throw Error("NO_DATA");
    (0, import_plugins4.updateActionStatus)({ phase: "running", progress: 85, message: `\u6B63\u5728\u4FDD\u5B58${key.label}` });
    const saved = await import_plugins4.resourceCache.run(key, () => (0, import_plugins4.saveCSV)({ path: `\u8FBE\u6469\u76D8/${safeFilePart(s.shop, "\u5F53\u524D\u5E97\u94FA")}/\u8D27\u54C1\u6D1E\u5BDF/\u5355\u54C1\u6D1E\u5BDF`, tables: [extraTable(s, record3)], resourceCacheMetadata: { complete: true } }));
    if (!saved.ok || saved.saved.length !== 1 || !saved.saved[0].fileId) throw Error("SAVE_FAILED");
    files = saved.saved;
  }
  return { status: "done", runId, message: `${key.label}\u5DF2\u4FDD\u5B58\u3002`, count: 1, outputFiles: files.map((f) => f.path), fileIds: files.map((f) => f.fileId), context: { referenceOutputFiles: files.map((f) => f.path), referenceMarkdown: `${key.label}\uFF1B\u5546\u54C1\uFF1A${s.itemName}\u3002\u5206\u6790\u8BF7\u4EE5\u6587\u4EF6\u4E2D\u7684\u65E5\u671F\u548C\u7B5B\u9009\u6761\u4EF6\u4E3A\u51C6\u3002` } };
}

// packages/tx/dmp/item-insight/index.ts
var EXPORT = "dmp.itemInsight.export";
var STOP = "dmp.itemInsight.cancel";
var pageTitle = "\u8FBE\u6469\u76D8 > \u8D27\u54C1\u6D1E\u5BDF > \u5355\u54C1\u6D1E\u5BDF";
function openingMessage(state) {
  const s = state.subject;
  const lines = [`\u5546\u54C1\uFF1A${s.itemName}`, `\u5E97\u94FA\uFF1A${s.shop}`, `\u6807\u6746\uFF1A${s.benchmark}`];
  return `${lines.join("  \n")}

\u53EF\u4EE5\u7ED3\u5408\u5546\u54C1\u6210\u957F\u8D8B\u52BF\u3001\u8D44\u4EA7\u89C4\u6A21\u3001\u6D3B\u8DC3\u89E6\u70B9\u53CA\u6D41\u5165\u6D41\u51FA\u60C5\u51B5\uFF0C\u5206\u6790\u4EBA\u7FA4\u79EF\u7D2F\u548C\u6D41\u5931\u7684\u539F\u56E0\uFF1B\u4E5F\u53EF\u4EE5\u6BD4\u8F83\u5168\u57DF\u6D41\u91CF\u4E2D\u5404\u7C7B\u6E20\u9053\u7684\u6210\u4EA4\u8F6C\u5316\uFF0C\u5BFB\u627E\u503C\u5F97\u52A0\u5F3A\u7684\u6E20\u9053\u3002\u8FD8\u53EF\u4EE5\u7ED3\u5408\u4EBA\u7FA4\u753B\u50CF\u3001\u805A\u843D\u5206\u5E03\u548C\u5173\u952E\u8BCD\u63A8\u5E7F\u8868\u73B0\uFF0C\u68B3\u7406\u4EBA\u7FA4\u4E0E\u6295\u653E\u7684\u4F18\u5316\u65B9\u5411\u3002

\u70B9\u51FB\u4E0B\u65B9\u5BF9\u5E94\u7684\u5206\u6790\u95EE\u9898\u5F00\u59CB\uFF0C\u4E5F\u53EF\u4EE5\u7528 @ \u9009\u62E9\u5177\u4F53\u6570\u636E\uFF0C\u63D0\u51FA\u4F60\u5173\u5FC3\u7684\u95EE\u9898\u3002\u5206\u6790\u4EE5\u6240\u9009\u6587\u4EF6\u7684\u65E5\u671F\u548C\u7B5B\u9009\u6761\u4EF6\u4E3A\u51C6\u3002`;
}
function pending(group, target, subject) {
  const label = group === "assets" ? title(target) : title2(target);
  return {
    id: `dmp:item-insight:${group}:${target}:pending:${hash2(subjectKey(subject))}`,
    title: label,
    type: "data-table",
    previewable: true,
    actions: [{ id: "download", type: "download", label: "\u5BFC\u51FA CSV", capability: EXPORT, metadata: { initialProgress: 8, runningLabel: "\u5BFC\u51FA\u4E2D", runningMessage: `\u6B63\u5728\u51C6\u5907${label}`, doneLabel: "\u9884\u89C8", errorLabel: "\u91CD\u8BD5" } }],
    metadata: { cardActionId: "download", doneAction: "preview" }
  };
}
function combinedView(state) {
  const s = state.subject;
  const assets = state.assets ? viewModel(state.assets, state.filters) : null;
  const traffic = state.traffic ? trafficViewModel(state.traffic, state.columns) : null;
  const cacheKey = s.tab === "compete" && state.assets ? identity2(state.assets, "assets", state.filters).targetKey : s.tab === "universal-traffic" && state.traffic ? trafficIdentity(state.traffic, state.traffic.channelType).targetKey : `dmp:item-insight:${hash2(subjectKey(s))}`;
  const wrap = (r, group, target) => ({ ...r, actions: r.actions?.map((a) => ({
    ...a,
    capability: EXPORT,
    payload: { group, target, subject: s, original: a.payload },
    metadata: {
      ...a.metadata,
      blockInteraction: group === "assets" ? s.tab !== "compete" || a.metadata?.blockInteraction === true : s.tab !== "universal-traffic" || a.metadata?.blockInteraction === true,
      cancelOnDeactivate: true,
      cancelCapability: STOP,
      cancelActionId: "cancel-item-insight",
      silentCancelErrorCodes: "ACTION_CANCELLED",
      ...group === "assets" && state.assets && s.tab !== "compete" ? { cacheTargetKey: identity2(state.assets, target, state.filters).targetKey } : group === "traffic" && state.traffic && s.tab !== "universal-traffic" ? { cacheTargetKey: trafficIdentity(state.traffic, target).targetKey } : {}
    }
  })) });
  const resources = [
    ...Object.keys(titles).map((k, i) => wrap(assets?.resources?.[i] ?? pending("assets", k, s), "assets", k)),
    ...trafficOrder.map((k, i) => wrap(traffic?.resources?.[i] ?? pending("traffic", k, s), "traffic", k)),
    ...extraOrder.map((k) => extraResource(s, k, state.extras[k], cacheKey))
  ];
  return {
    schemaVersion: 1,
    site: "generic",
    platform: "taobao-family",
    module: "dmp.item-insight",
    pageType: "report",
    metaInfo: dmpShopMetaInfo(state.merchantShopId, s.shop),
    identity: { key: state.key, stableKey: state.key, sourceUrl: s.url, sourceTitle: pageTitle, entityType: "product", entityId: s.itemId },
    scope: { entityKey: state.key, cacheKey },
    refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    card: { title: pageTitle, info: { goods: {
      name: s.itemName,
      image: s.itemImage ? { url: s.itemImage.startsWith("//") ? `https:${s.itemImage}` : s.itemImage, alt: s.itemName } : void 0,
      meta: [
        { id: "item-id", label: "\u5546\u54C1ID", value: s.itemId, copyable: true },
        ...s.category ? [{ id: "category", label: "\u7C7B\u76EE", value: s.category }] : [],
        { id: "shop", label: "\u5E97\u94FA", value: s.shop },
        { id: "benchmark", label: "\u6807\u6746", value: s.benchmark }
      ]
    } }, sections: [{ id: "item-exports", kind: "resources", title: "\u53EF\u5BFC\u51FA\u6570\u636E", resourceIds: resources.map((r) => r.id) }] },
    resources,
    references: resources.map((r) => ({ token: `@${r.title}`, label: r.title, resourceId: r.id, bindToResource: true, onPrepareError: "stop" })),
    suggestions: [
      {
        id: "analyze-item-crowd",
        label: "\u5546\u54C1\u6838\u5FC3\u4EBA\u7FA4\u5206\u6790",
        reports: resources.slice(12, 14),
        topic: "\u5E2E\u6211\u68B3\u7406\u8FD9\u4E2A\u5546\u54C1\u7684\u6838\u5FC3\u4EBA\u7FA4\u7279\u5F81\u3001\u6D88\u8D39\u80FD\u529B\u4E0E\u8DE8\u7C7B\u76EE\u5174\u8DA3\uFF0C\u5E76\u7ED3\u5408\u805A\u843D\u7684\u8986\u76D6\u3001\u70B9\u51FB\u7387\u548C\u8F6C\u5316\u7387\u627E\u51FA\u503C\u5F97\u91CD\u70B9\u8FD0\u8425\u7684\u4EBA\u7FA4\u3002\u5148\u6838\u5BF9\u5206\u6790\u4EBA\u7FA4\u4E0E\u5BF9\u6BD4\u4EBA\u7FA4\u5404\u81EA\u7684\u5C5E\u6027\uFF1A\u53EA\u6709\u660E\u786E\u4E3A\u6210\u4EA4\u6216\u8D2D\u4E70\u4EBA\u7FA4\u65F6\u624D\u79F0\u4E3A\u4E70\u5BB6\uFF1B\u6D4F\u89C8\u3001\u66DD\u5149\u4EBA\u7FA4\u4E0D\u80FD\u5F53\u6210\u8D2D\u4E70\u4EBA\u7FA4\u3002\u5BF9\u6BD4\u4EBA\u7FA4\u753B\u50CF\u4E0D\u7B49\u4E8E\u4E0A\u6708\u753B\u50CF\uFF1B\u53EA\u6709\u9644\u4EF6\u5305\u542B\u540C\u53E3\u5F84\u7684\u5386\u53F2\u753B\u50CF\u65F6\u624D\u5224\u65AD\u4EBA\u7FA4\u53D8\u5316\uFF0C\u5426\u5219\u8BF4\u660E\u76EE\u524D\u65E0\u6CD5\u5224\u65AD\u8F83\u4E0A\u6708\u7684\u53D8\u5316\u3002\u533A\u5206\u753B\u50CF\u5360\u6BD4\u3001TGI\u3001\u805A\u843D\u8986\u76D6\u5360\u6BD4\u4E0E\u76F8\u5BF9\u5174\u8DA3\u5EA6\uFF0C\u7ED9\u51FA\u6709\u6570\u636E\u4F9D\u636E\u7684\u4EBA\u7FA4\u5EFA\u8BAE"
      },
      {
        id: "analyze-item-keyword",
        label: "\u5173\u952E\u8BCD\u6295\u653E\u6574\u4F53\u5206\u6790",
        reports: resources.slice(14, 15),
        topic: "\u5E2E\u6211\u770B\u770B\u8FD9\u4E2A\u5546\u54C1\u5728\u6587\u4EF6\u5B9E\u9645\u7EDF\u8BA1\u5468\u671F\u5185\u7684\u5173\u952E\u8BCD\u63A8\u5E7F\u6574\u4F53\u8868\u73B0\uFF0C\u7ED3\u5408\u5728\u6295\u8BCD\u6570\u3001\u6D88\u8017\u3001\u5C55\u73B0\u3001\u70B9\u51FB\u3001\u5E73\u5747\u70B9\u51FB\u6D88\u8017\u3001\u6210\u4EA4\u91D1\u989D\u3001\u6295\u5165\u4EA7\u51FA\u6BD4\u53CA\u540C\u884C\u9AD8\u4F4E\u5BF9\u6BD4\uFF0C\u5224\u65AD\u5F53\u524D\u4E3B\u8981\u95EE\u9898\u548C\u4F18\u5316\u4F18\u5148\u7EA7\u3002\u5F53\u524D\u6587\u4EF6\u662F\u8FD130\u5929\u6C47\u603B\uFF0C\u4E0D\u662F\u6700\u8FD1\u4E00\u5468\u7684\u9010\u8BCD\u660E\u7EC6\uFF1B\u4E0D\u80FD\u636E\u6B64\u6307\u51FA\u5177\u4F53\u54EA\u4E9B\u8BCD\u8D21\u732E\u6210\u4EA4\u6216\u8F6C\u5316\u4F4E\u6548\uFF0C\u4E5F\u4E0D\u80FD\u628A\u540C\u884C\u9AD8\u4F4E\u63CF\u8FF0\u5F53\u6210\u7CBE\u786E\u540C\u884C\u6570\u503C\u3002\u9700\u8981\u5B9A\u4F4D\u5177\u4F53\u8BCD\u65F6\uFF0C\u660E\u786E\u8FD8\u9700\u8981\u540C\u5468\u671F\u9010\u8BCD\u6D88\u8017\u3001\u70B9\u51FB\u3001\u6210\u4EA4\u4E0E\u6295\u4EA7\u660E\u7EC6"
      },
      {
        id: "analyze-item-traffic",
        label: "\u4ED8\u8D39\u7ED3\u6784\u80FD\u5426\u51CF\u6301",
        reports: resources.slice(8, 11),
        topic: "\u5E2E\u6211\u770B\u770B\u8FD9\u4E2A\u5546\u54C1\u7684\u975E\u5E7F\u544A\u3001\u6548\u679C\u5E7F\u544A\u3001\u54C1\u724C\u53CA\u7AD9\u5916\u5E7F\u544A\u6210\u4EA4\u7ED3\u6784\uFF0C\u5224\u65AD\u662F\u5426\u4F9D\u8D56\u4ED8\u8D39\u6E20\u9053\uFF0C\u54EA\u4E9B\u6E20\u9053\u503C\u5F97\u4FDD\u7559\u6216\u8C28\u614E\u51CF\u6295\u3002\u4EC5\u5728\u4E09\u7C7B\u6570\u636E\u7684\u5468\u671F\u548C\u5F52\u56E0\u53E3\u5F84\u4E00\u81F4\u3001\u5B57\u6BB5\u5B8C\u6574\u4E14\u6C47\u603B\u53EF\u76F8\u52A0\u65F6\u8BA1\u7B97\u7ED3\u6784\u5360\u6BD4\uFF0C\u4F7F\u7528\u6C47\u603B\u884C\uFF0C\u4E0D\u80FD\u518D\u6B21\u7D2F\u8BA1\u5B50\u6E20\u9053\u3002\u6309\u9875\u9762\u5B9A\u4E49\u89E3\u91CA\u975E\u5E7F\u544A\u5F52\u56E0\uFF0C\u4E0D\u80FD\u5C06\u5176\u89C6\u4E3A\u5B8C\u5168\u4E0D\u53D7\u5E7F\u544A\u5F71\u54CD\u7684\u81EA\u7136\u6210\u4EA4\uFF1B\u5C06\u5F53\u5929\u5F15\u5BFC\u548C\u84C4\u6C34\u8F6C\u5316\u5206\u5F00\u5206\u6790\u3002\u5F53\u524D\u5F52\u56E0\u8303\u56F4\u7F3A\u5C11\u6E20\u9053\u6216\u5F53\u524D\u52FE\u9009\u6307\u6807\u4E0D\u8DB3\u65F6\uFF0C\u660E\u786E\u65E0\u6CD5\u5224\u65AD\u5B8C\u6574\u7ED3\u6784\u53CA\u9700\u8981\u8865\u5145\u7684\u6570\u636E\u3002\u51CF\u6295\u5F71\u54CD\u53EA\u7ED9\u51FA\u6709\u4F9D\u636E\u7684\u98CE\u9669\u5224\u65AD\u3001\u5C0F\u6B65\u9A8C\u8BC1\u65B9\u6848\u548C\u89C2\u5BDF\u6307\u6807\uFF0C\u4E0D\u628A\u5F52\u56E0\u6210\u4EA4\u5F53\u4F5C\u5E7F\u544A\u5E26\u6765\u7684\u56E0\u679C\u589E\u91CF\uFF0C\u4E0D\u9884\u6D4B\u7F3A\u4E4F\u4F9D\u636E\u7684\u51CF\u6295\u635F\u5931"
      },
      {
        id: "analyze-item-opportunity",
        label: "\u6700\u5927\u673A\u4F1A\u5728\u54EA\u91CC",
        reports: [resources[0], resources[1], resources[4], ...resources.slice(8, 13), resources[14]],
        topic: "\u7EFC\u5408\u8FD9\u4E2A\u5546\u54C1\u7684\u6210\u957F\u8D8B\u52BF\u3001\u8D44\u4EA7\u89C4\u6A21\u4E0E\u6D41\u52A8\u3001\u6D41\u91CF\u6210\u4EA4\u7ED3\u6784\u3001\u65E0\u754C\u6E20\u9053\u6548\u7387\u3001\u4EBA\u7FA4\u753B\u50CF\u548C\u5173\u952E\u8BCD\u63A8\u5E7F\u6574\u4F53\u8868\u73B0\uFF0C\u627E\u51FA\u5F53\u524D\u6700\u503C\u5F97\u4F18\u5148\u9A8C\u8BC1\u7684\u589E\u957F\u673A\u4F1A\u3002\u6309\u6570\u636E\u8BC1\u636E\u3001\u95EE\u9898\u6216\u673A\u4F1A\u3001\u5EFA\u8BAE\u52A8\u4F5C\u3001\u89C2\u5BDF\u6307\u6807\u7ED9\u51FA\u6700\u591A3\u9879\u4F18\u5148\u5EFA\u8BAE\uFF0C\u533A\u5206\u786E\u5B9A\u4E8B\u5B9E\u4E0E\u5F85\u9A8C\u8BC1\u5047\u8BBE\u3002\u8D44\u4EA7\u6D41\u5165\u6D41\u51FA\u53EF\u80FD\u91CD\u53E0\uFF0C\u4E0D\u76F4\u63A5\u76F8\u51CF\u5F53\u4F5C\u51C0\u589E\u957F\uFF1B\u4E0D\u540C\u5F52\u56E0\u6216\u4E0D\u540C\u5468\u671F\u7684\u62A5\u8868\u5206\u522B\u89E3\u91CA\uFF0C\u4E0D\u76F4\u63A5\u5408\u5E76\u6210\u4EA4\u989D\u3001\u6BD4\u8F83ROI\u6216\u8BA1\u7B97\u6574\u4F53\u6295\u4EA7\u3002\u5173\u952E\u8BCD\u53EA\u6709\u6C47\u603B\u65F6\u4E0D\u63A8\u8350\u5177\u4F53\u8BCD\uFF0C\u753B\u50CF\u4E0D\u662F\u8D2D\u4E70\u4EBA\u7FA4\u65F6\u4E0D\u636E\u6B64\u65AD\u8A00\u4E70\u5BB6\u7279\u5F81\uFF1B\u7F3A\u5C11\u6210\u672C\u6216\u8F6C\u5316\u5B57\u6BB5\u65F6\u8BF4\u660E\u9650\u5236\uFF0C\u4E0D\u51ED\u7A7A\u7ED9\u51FA\u9884\u7B97\u6BD4\u4F8B\u6216\u589E\u957F\u627F\u8BFA"
      }
    ].map((q) => ({ ...q, reports: q.reports.filter((r) => r.actions?.[0].defaultState !== "disabled") })).filter((q) => q.reports.length).map((q) => ({
      id: q.id,
      label: q.label,
      prompt: `\u8BF7\u6839\u636E ${q.reports.map((r) => `@${r.title}`).join("\u3001")}\uFF0C${q.topic}\u3002\u5148\u6838\u5BF9\u9644\u4EF6\u662F\u5426\u4E3A\u540C\u4E00\u5546\u54C1\uFF0C\u8BF4\u660E\u5404\u81EA\u65E5\u671F\u3001\u7B5B\u9009\u6761\u4EF6\u53CA\u5BF9\u6BD4\u53E3\u5F84\uFF1B\u4E0D\u91CD\u590D\u7D2F\u52A0\u7236\u5B50\u6E20\u9053\u6216\u91CD\u5408\u4EBA\u7FA4\uFF0C\u4E0D\u5C06\u7F3A\u5931\u503C\u5F53\u4F5C0\uFF0C\u4E0D\u63A8\u7B97\u6587\u4EF6\u672A\u5305\u542B\u7684\u6570\u636E\u3002`,
      requiredResources: q.reports.map((r) => ({ resourceId: r.id, actionId: "download" }))
    })),
    message: openingMessage(state),
    interaction: { composerEnabled: true }
  };
}
function createItemInsightPage() {
  const assets = createActions2(), traffic = createTrafficActions();
  const states = /* @__PURE__ */ new Map(), stamps = /* @__PURE__ */ new Map(), active = /* @__PURE__ */ new Map();
  const accept = (id, subject, asset, flow, extra, merchantShopId) => {
    const previous = states.get(id), same = previous && subjectKey(previous.subject) === subjectKey(subject);
    const state = same ? { ...previous, filters: structuredClone(previous.filters) } : { subject, key: `dmp:item-insight:${hash2(subjectKey(subject))}`, filters: defaultFilters(), columns: {}, extras: {} };
    if (asset) {
      if (state.assets && (asset.flowDate !== state.assets.flowDate || asset.period !== state.assets.period)) state.filters = defaultFilters();
      if (asset.detail && ["1", "2"].includes(asset.flowType)) state.filters.detail[asset.flowType] = { id: asset.detail.statusId, name: asset.detail.statusName };
      state.assets = asset;
    }
    if (flow) {
      state.columns = { ...state.traffic && trafficScope(state.traffic) === trafficScope(flow) ? state.columns : {}, [flow.channelType]: flow.indicators };
      state.traffic = flow;
    }
    if (extra) {
      state.extras = { ...state.extras };
      for (const k of extraOrder) {
        const record3 = extra.records[k];
        if (!record3) continue;
        state.extras[k] = record3;
      }
    }
    state.subject = subject;
    state.merchantShopId = merchantShopId;
    const result = { data: subject, viewModel: combinedView(state) };
    state.result = result;
    states.set(id, state);
    if (states.size > 30) {
      const oldest = states.keys().next().value;
      states.delete(oldest);
      stamps.delete(oldest);
    }
    return result;
  };
  const read3 = async (c) => {
    if (active.has(c.tabId)) return states.get(c.tabId)?.result ?? null;
    const current = await c.eval(SUBJECT_PROBE).catch(() => null);
    if (!current) return null;
    const { merchantShopId, ...subject } = current;
    const asset = subject.tab === "compete" ? await c.eval(PROBE).catch(() => null) : null;
    const flow = subject.tab === "universal-traffic" ? await c.eval(TRAFFIC_PROBE).catch(() => null) : null;
    if (subject.tab === "compete" && !valid(asset) || subject.tab === "universal-traffic" && !validTraffic(flow)) return null;
    if (asset && subjectKey(asset) !== subjectKey(subject) || flow && subjectKey(flow) !== subjectKey(subject)) return null;
    const extra = ["channels", "crowd-insight", "keyword"].includes(subject.tab) ? await c.eval(EXTRA_PROBE).catch(() => null) : null;
    if (["channels", "crowd-insight", "keyword"].includes(subject.tab) && (!extra || extra.itemId !== subject.itemId || extra.benchmarkId !== subject.benchmarkId || extraOrder.filter((k) => extraSpecs[k].tab === subject.tab).some((k) => !extra.records[k]))) return null;
    const stamp = stableString([subject, asset, flow, extra]), previous = stamps.get(c.tabId);
    stamps.set(c.tabId, stamp);
    if (previous !== stamp) return null;
    return accept(c.tabId, subject, asset, flow, extra, merchantShopId);
  };
  const run = async (c) => {
    const runId = `dmp-item-insight-${Date.now()}`;
    if (c.capability === STOP) {
      active.get(c.tabId)?.abort();
      await assets.run({ ...c, capability: CANCEL2 });
      await traffic.run({ ...c, capability: TRAFFIC_CANCEL });
      return { status: "done", runId, message: "\u5BFC\u51FA\u5DF2\u505C\u6B62\u3002" };
    }
    if (active.has(c.tabId)) return { status: "error", runId, message: "\u6B63\u5728\u6574\u7406\u6570\u636E\uFF0C\u8BF7\u7A0D\u5019\u3002" };
    const controller = new AbortController(), signal = controller.signal;
    active.set(c.tabId, controller);
    const wait4 = async (ms) => {
      signal.throwIfAborted();
      await new Promise((resolve, reject) => {
        const stop = () => {
          clearTimeout(timer);
          reject(Error("ACTION_CANCELLED"));
        };
        const timer = setTimeout(() => {
          signal.removeEventListener("abort", stop);
          resolve();
        }, ms);
        signal.addEventListener("abort", stop, { once: true });
      });
      signal.throwIfAborted();
    };
    try {
      const p = c.payload;
      if (c.capability !== EXPORT || !p?.subject || !(p.group === "assets" ? titles[p.target] : p.group === "traffic" ? trafficOrder.includes(p.target) : p.group === "extra" && extraOrder.includes(p.target))) throw Error("INVALID_ACTION");
      (0, import_plugins5.updateActionStatus)({ phase: "running", progress: 8, message: "\u6B63\u5728\u51C6\u5907\u5355\u54C1\u6D1E\u5BDF\u6570\u636E" });
      const check = async () => {
        signal.throwIfAborted();
        const current = await (0, import_plugins5.evalPage)(SUBJECT_PROBE);
        if (!current || subjectKey(current) !== subjectKey(p.subject)) throw Error("ACTION_CANCELLED");
        return current;
      };
      const initial = await check(), tab = p.group === "assets" ? "compete" : p.group === "traffic" ? "universal-traffic" : extraSpecs[p.target].tab;
      if (initial.tab !== tab) {
        if (!await (0, import_plugins5.evalPage)(clickText(p.group === "assets" ? "\u5355\u54C1\u8D44\u4EA7\u5206\u6790" : p.group === "traffic" ? "\u5168\u57DF\u6D41\u91CF\u5206\u6790" : extraSpecs[p.target].tabName, "insight/analysis"))) throw Error("CONTROL_UNAVAILABLE");
        await wait4(randomWait());
      }
      let prior = "";
      for (let n = 0; n < 60; n++) {
        const current = await check();
        if (current.tab !== tab) throw Error("ACTION_CANCELLED");
        if (p.group === "extra") {
          const snapshot2 = await (0, import_plugins5.evalPage)(EXTRA_PROBE), record3 = snapshot2?.records[p.target];
          if (snapshot2?.itemId === current.itemId && snapshot2.benchmarkId === current.benchmarkId && record3) {
            const expected = p.original?.record;
            if (expected && stableString(extraIdentity(current, expected)) !== stableString(extraIdentity(current, record3))) throw Error("ACTION_CANCELLED");
            const stamp = stableString(record3);
            if (prior === stamp) {
              signal.throwIfAborted();
              await check();
              return await saveExtra(current, record3, signal);
            }
            prior = stamp;
          } else prior = "";
          await wait4(500);
          continue;
        }
        const snapshot = await (0, import_plugins5.evalPage)(p.group === "assets" ? PROBE : TRAFFIC_PROBE);
        const ready = p.group === "assets" ? valid(snapshot) : validTraffic(snapshot);
        if (ready && snapshot && subjectKey(snapshot) === subjectKey(current)) {
          const stamp = stableString(snapshot);
          if (prior === stamp) {
            signal.throwIfAborted();
            if (p.group === "assets") {
              const filters = p.original?.filters ?? defaultFilters();
              if (!p.original && snapshot.detail && ["1", "2"].includes(snapshot.flowType)) {
                const s = snapshot;
                filters.detail[s.flowType] = { id: s.detail.statusId, name: s.detail.statusName };
              }
              return await assets.run({ ...c, capability: ACTION2, payload: p.original ?? { snapshot, kind: p.target, filters } });
            }
            return await traffic.run({ ...c, capability: TRAFFIC_ACTION, payload: p.original ?? { snapshot, channel: p.target } });
          }
          prior = stamp;
        } else prior = "";
        await wait4(500);
      }
      throw Error("NOT_READY");
    } catch (error) {
      const code = error instanceof Error ? error.message : String(error), cancelled = signal.aborted || code === "ACTION_CANCELLED";
      import_plugins5.logger.debug("Dmp item insight navigation failed", { code });
      return { status: "error", runId, errorCode: cancelled ? "ACTION_CANCELLED" : "DMP_ITEM_INSIGHT_EXPORT_FAILED", message: cancelled ? "\u9875\u9762\u6761\u4EF6\u5DF2\u53D8\u5316\u6216\u5BFC\u51FA\u5DF2\u505C\u6B62\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u91CD\u65B0\u64CD\u4F5C\u3002" : code === "NO_DATA" ? "\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u6570\u636E\u3002" : code === "SAVE_FAILED" ? "\u6587\u4EF6\u672A\u80FD\u4FDD\u5B58\uFF0C\u8BF7\u91CD\u8BD5\u3002" : "\u6570\u636E\u5C1A\u672A\u5B8C\u6574\u8BFB\u53D6\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002" };
    } finally {
      active.delete(c.tabId);
    }
  };
  return {
    id: "dmp:item-insight",
    match: (c) => matchItemInsight(c.url),
    actions: { [EXPORT]: run, [STOP]: run },
    extract: async (c) => {
      for (let n = 0; n < 20; n++) {
        const r = await read3(c);
        if (r) return r;
        await c.sleep(1500);
        if (!matchItemInsight(String(await c.eval("location.href")))) break;
      }
      return null;
    },
    observations: () => [{ id: "item-insight", mode: "poll", intervalMs: 1500, runImmediately: true }],
    observe: (c) => c.event.mode === "poll" ? read3(c) : Promise.resolve(null)
  };
}
var dmpItemInsightPage = createItemInsightPage();

// packages/tx/dmp/shared/observation.ts
var DMP_CONTEXT_OBSERVATIONS = [{
  id: "dmp-page-context",
  mode: "poll",
  intervalMs: 1e3,
  runImmediately: true
}];
var signatures = /* @__PURE__ */ new Map();
function dmpContextSignature(context) {
  if (context.kind === "growup-path") return stableString(context.data);
  if (context.kind === "home") return stableString({ datasetKey: context.datasetKey, data: context.data });
  if (context.kind === "compete") {
    const data = context.data;
    const active = record2(data.active);
    const flowIndicators = record2(data.flowIndicators);
    const insight = record2(data.insight);
    const perspective = record2(data.perspective);
    return stableString({
      datasetKey: context.datasetKey,
      tab: text(data.tab),
      structureType: text(active.structureType),
      attributionScale: text(flowIndicators.attributionScale),
      attributionMode: text(flowIndicators.attributionMode),
      moduleInstanceId: text(insight.moduleInstanceId || perspective.moduleInstanceId),
      selectTagOptionSetDTO: insight.selectTagOptionSetDTO || perspective.selectTagOptionSetDTO,
      selectTagOptionSetDTOCompare: insight.selectTagOptionSetDTOCompare || perspective.selectTagOptionSetDTOCompare
    });
  }
  if (context.kind !== "market-rank") return context.datasetKey;
  const state = record2(context.data.state);
  const rankTypes = array(state.rankTypeList).map(record2).map((item) => ({
    rankType: text(item.rankType),
    rankName: text(item.rankName),
    displayMetrics: array(item.displayMetrics).map(text).filter(Boolean)
  })).filter((item) => item.rankType && item.rankName);
  return stableString({ datasetKey: context.datasetKey, rankTypes });
}
function dmpContextMatches(expected, current) {
  if (current.kind !== expected.kind || current.datasetKey !== expected.datasetKey) return false;
  return !expected.contextSignature || dmpContextSignature(current) === expected.contextSignature;
}
function resultContext(result) {
  const data = result.data;
  return data && typeof data === "object" && typeof data.datasetKey === "string" ? data : null;
}
function identity3(context, result) {
  return context.pageIdentity || result.viewModel.identity.stableKey || result.viewModel.identity.key;
}
function remember(context, result) {
  const data = resultContext(result);
  const key = identity3(context, result);
  if (!data || !key) return;
  signatures.set(key, dmpContextSignature(data));
  while (signatures.size > 100) {
    const oldest = signatures.keys().next().value;
    if (oldest == null) break;
    signatures.delete(oldest);
  }
}
function trackDmpResult(context, result) {
  if (result) remember(context, result);
  return result;
}
async function observeDmpContext(context, extract2) {
  if (context.event.mode !== "poll" || context.observation.id !== "dmp-page-context") return null;
  const result = await extract2(context);
  if (!result) return null;
  const data = resultContext(result);
  const key = identity3(context, result);
  if (!data || !key) return result;
  if (signatures.get(key) === dmpContextSignature(data)) return null;
  remember(context, result);
  return result;
}

// packages/tx/dmp/shared/page-scripts.ts
var DMP_PAGE_PROBE_JS = `(function(){
  function clone(value){ try { return JSON.parse(JSON.stringify(value)); } catch (_) { return null; } }
  function text(value){ return value == null ? '' : String(value).replace(/\\s+/g, ' ').trim(); }
  function route(){ var raw = String(location.hash || '').replace(/^#!/, '').replace(/^#/, ''); return (raw.split('?')[0] || '/').replace(/\\/+$/, '') || '/'; }
  function all(){
    try {
      var cache = (window.seajs && window.seajs.cache) || {};
      var key = Object.keys(cache).find(function(item){ return /magix\\.js$/.test(item); });
      var magix = key && cache[key] && cache[key].exports;
      return magix && magix.Vframe && magix.Vframe.all ? (magix.Vframe.all() || {}) : {};
    } catch (_) { return {}; }
  }
  function data(vf){ return clone(vf && vf.$v && vf.$v.updater && vf.$v.updater.$d) || {}; }
  function byPath(items, pattern){ return Object.values(items).find(function(vf){ return pattern.test((vf && vf.path) || ''); }); }
  function lines(){ return String((document.body && document.body.innerText) || '').split(/\\n+/).map(text).filter(Boolean).slice(0, 300); }
  function objectSummary(){
    var list = lines();
    function fullName(value){ var prefix=text(value).replace(/[\u2026.]+$/, ''); var node=Array.from(document.querySelectorAll('[title]')).find(function(item){ var title=text(item.getAttribute('title')); return title && prefix && title.indexOf(prefix)===0; }); return text(node && node.getAttribute('title')) || text(value); }
    function block(label, stops){
      var at = list.indexOf(label); if (at < 0) return null;
      var out = [];
      for (var i = at + 1; i < list.length; i += 1) { if (stops.indexOf(list[i]) >= 0) break; out.push(list[i]); if (out.length >= 4) break; }
      return { label: label, name: fullName(out[0]), meta: out.slice(1).join(' / ') };
    }
    var primaryLabel = ['\u6211\u7684\u5E97\u94FA','\u6211\u7684\u5546\u54C1'].find(function(label){ return list.indexOf(label) >= 0; });
    var compareLabel = ['\u7ADE\u4E89\u5E97\u94FA','\u7ADE\u4E89\u7ADE\u54C1'].find(function(label){ return list.indexOf(label) >= 0; });
    return { primary: primaryLabel ? block(primaryLabel, ['VS', compareLabel || '']) : null, compare: compareLabel ? block(compareLabel, ['\u57FA\u7840\u5206\u6790','\u6D41\u91CF\u5206\u6790','\u5BA2\u7FA4\u5206\u6790']) : null };
  }
  function sectionDescription(title){
    var heading = Array.from(document.querySelectorAll('strong.fontsize-14')).find(function(node){ return text(node.textContent) === title; });
    var wrapper = heading && heading.closest('.clearfix');
    return text(wrapper && wrapper.querySelector('.mb15 .color-6') && wrapper.querySelector('.mb15 .color-6').textContent);
  }
  function selectedText(value, options){ var found = (Array.isArray(options) ? options : []).find(function(item){ return String(item && item.value) === String(value == null ? '' : value); }); return text(found && (found.text || found.name)); }
  function normalizeMarketSubject(value){ var raw = text(value).toUpperCase(); return raw === 'SHOP' || raw === 'ITEM' ? raw : ''; }
  function marketCategoryPath(cateId, cates){
    var flat = Array.isArray(cates) ? cates : []; var id = text(cateId); if (!id || !flat.length) return '';
    var map = new Map(flat.map(function(item){ return [String(item && item.value), item || {}]; }));
    var names = []; var current = map.get(id); var visited = new Set();
    while (current && !visited.has(current)) { visited.add(current); var name = text(current.text || current.name); if (name) names.unshift(name); current = map.get(String(current.pValue || current.parentValue || '')); }
    return names.join(' > ');
  }
  function visibleFieldValue(label){
    var list = lines(); var at = list.indexOf(label); if (at < 0) return '';
    var labels = ['\u5206\u6790\u7C7B\u76EE','\u5206\u6790\u5468\u671F','\u4EF7\u683C\u5E26','\u5C5E\u6027','\u4EBA\u7FA4','\u699C\u5355\u4E3B\u4F53','\u699C\u5355\u7C7B\u578B'];
    for (var i = at + 1; i < Math.min(list.length, at + 5); i += 1) { if (labels.indexOf(list[i]) >= 0) break; if (list[i]) return list[i]; }
    return '';
  }
  function marketFilterSummary(market, filters, subject){
    var summary = [];
    function add(label, value){ var normalized = text(value); if (normalized && normalized !== '[object Object]') summary.push({ label:label, value:normalized }); }
    var category = marketCategoryPath(market.cateId, filters.cates) || text(filters.categoryLabel || filters.cateName || market.cateName || market.categoryName) || visibleFieldValue('\u5206\u6790\u7C7B\u76EE') || text(market.cateId);
    var periodOptions = Array.isArray(market.periodTypeList) && market.periodTypeList.length ? market.periodTypeList : filters.periodTypeList;
    var periodMap = { '1':'\u8FD17\u5929', '2':'\u8FD130\u5929', '3':'\u81EA\u7136\u6708' };
    var period = selectedText(market.periodType, periodOptions) || visibleFieldValue('\u5206\u6790\u5468\u671F') || text(filters.periodLabel || market.periodLabel) || periodMap[String(market.periodType)] || text(market.periodType);
    var price = selectedText(market.priceSelected, market.priceOptions) || '\u4E0D\u9650';
    var property = (Array.isArray(market.propertyList) ? market.propertyList : []).find(function(item){ return String(item && item.propertyId) === String(market.propertyFirstSelected == null ? '' : market.propertyFirstSelected); });
    var selectedPropertyValues = (Array.isArray(market.propertySecondSelected) ? market.propertySecondSelected : []).map(String);
    var propertyNames = (property && Array.isArray(property.propertyValues) ? property.propertyValues : []).filter(function(item){ return selectedPropertyValues.indexOf(String(item && item.propertyValueId)) >= 0; }).map(function(item){ return text(item && item.propertyValueName); }).filter(Boolean);
    var propertyLabel = property ? [text(property.propertyName || property.propertyId), propertyNames.join('\u3001') || '\u4E0D\u9650'].filter(Boolean).join(' / ') : '\u4E0D\u9650';
    var crowd = (Array.isArray(market.tagList) ? market.tagList : []).find(function(item){ return String(item && item.tagId) === String(market.selectedTagId == null ? '' : market.selectedTagId); });
    var crowdOption = (crowd && Array.isArray(crowd.options) ? crowd.options : []).find(function(item){ return String(item && item.optionValue) === String(market.selectedCrowdSubValue == null ? '' : market.selectedCrowdSubValue); });
    var crowdLabel = crowd ? [text(crowd.tagName || crowd.tagId), text(crowdOption && (crowdOption.optionName || crowdOption.optionValue) || market.selectedCrowdSubValue || '\u4E0D\u9650')].filter(Boolean).join(' / ') : '\u4E0D\u9650';
    var rankName = selectedText(market.rankType, (Array.isArray(market.rankTypeList) ? market.rankTypeList : []).map(function(item){ return { value:item && item.rankType, text:item && item.rankName }; }));
    add('\u5206\u6790\u7C7B\u76EE', category); add('\u5468\u671F\u7C7B\u578B', period);
    add('\u5206\u6790\u5468\u671F', filters.dateRangeText || market.dateRangeText); add('\u5BF9\u6BD4\u5468\u671F', filters.compareRangeText || market.compareRangeText);
    add('\u4EF7\u683C\u5E26', price); add('\u5C5E\u6027', propertyLabel); add('\u4EBA\u7FA4', crowdLabel);
    add('\u699C\u5355\u4E3B\u4F53', subject === 'SHOP' ? '\u5E97\u94FA' : subject === 'ITEM' ? '\u5B9D\u8D1D' : ''); add('\u699C\u5355\u7C7B\u578B', rankName);
    add('\u540D\u79F0\u641C\u7D22', market.searchKeyword);
    return summary;
  }
  function compareCrowdName(config){
    if (config.compareCrowd && config.compareCrowd.crowdName) return text(config.compareCrowd.crowdName);
    if (config.analysisObjCompare && config.analysisObjCompare.selectTagOptionSet && config.analysisObjCompare.selectTagOptionSet[0] && config.analysisObjCompare.selectTagOptionSet[0].name) return text(config.analysisObjCompare.selectTagOptionSet[0].name);
    var type = String(config.currentCompareType == null ? '' : config.currentCompareType);
    if (type === '1') return '\u5168\u7F51'; if (type === '2') return '\u4E00\u7EA7\u7C7B\u76EE'; if (type === '-1') return '\u81EA\u5B9A\u4E49\u5BF9\u6BD4\u4EBA\u7FA4'; return '\u5BF9\u6BD4\u4EBA\u7FA4';
  }
  try {
    var items = all();
    var main = data(items.main_app);
    var config = clone(main.config) || {};
    var user = clone(main.user) || {};
    var currentRoute = route();
    var loginUser = user.loginUser && typeof user.loginUser === 'object' ? user.loginUser : {};
    var out = { ok:true, url:location.href, title:document.title, route:currentRoute, user:{ csrfId:user.csrfId || '', isDmp:!!user.isDmp, permissions:Array.isArray(user.permissions) ? user.permissions : [],
      shopId:typeof loginUser.shopId==='string' ? loginUser.shopId : typeof loginUser.shopId==='number' && Number.isSafeInteger(loginUser.shopId) ? String(loginUser.shopId) : '',
      shopName:typeof loginUser.nickname==='string' ? loginUser.nickname : '' } };
    if (/\\/compete\\/market-rank/i.test(currentRoute)) {
      var market = data(byPath(items, /compete\\/market-rank\\/index/));
      var filters = data(byPath(items, /compete\\/market-filters/));
      var subject = normalizeMarketSubject(market.subjectType);
      var filterSummary = marketFilterSummary(market, filters, subject);
      out.marketRank = {
        state: clone(market) || {}, filters: clone(filters) || {}, subjectType:subject,
        filterSummary:filterSummary,
        categoryLabel:text(filters.categoryLabel || filters.cateName || market.cateName || market.categoryName),
        periodLabel:text(filters.dateRangeText || market.dateRangeText || market.date),
        filterLabel:[selectedText(market.priceSelected, market.priceOptions), text(market.propertyLabel), text(market.crowdLabel)].filter(Boolean).join(' / ')
      };
      return out;
    }
    if (/\\/compete\\/compete-situation/i.test(currentRoute)) {
      var base = data(byPath(items, /compete-situation\\/base-analysis\\?/));
      var control = data(byPath(items, /compete-situation\\/base-analysis\\/compete-kongbi/));
      var indicators = Object.values(items).filter(function(vf){ return /compete-situation\\/base-analysis\\/core-indicators/.test((vf && vf.path) || ''); });
      var manage = data(indicators.find(function(vf){ return /shop_indicator_post/.test(String(vf && vf.$v && vf.$v.updater && vf.$v.updater.$d && vf.$v.updater.$d.api || '')); }));
      var promo = data(indicators.find(function(vf){ return /base_indicator_post/.test(String(vf && vf.$v && vf.$v.updater && vf.$v.updater.$d && vf.$v.updater.$d.api || '')); }));
      var flow = data(byPath(items, /compete-situation\\/flow-analysis\\?/));
      var flowStructure = data(byPath(items, /flow-analysis\\/channel-structure\\?/));
      var flowIndicators = data(byPath(items, /flow-analysis\\/core-indicators\\?/));
      var crowd = data(byPath(items, /compete-situation\\/crowd-analysis\\?/));
      var crowdIndicators = data(byPath(items, /crowd-analysis\\/core-indicators\\?/));
      var insight = data(byPath(items, /cross-bp\\/insight\\/index/));
      var perspective = data(byPath(items, /cross-bp\\/insight\\/perspective/));
      var tab = (insight.moduleInstanceId || perspective.selectTagOptionSetDTO || crowd.competitionType) ? '\u5BA2\u7FA4\u5206\u6790' : (flow.competitionType && flowIndicators.indicatorKey ? '\u6D41\u91CF\u5206\u6790' : '\u57FA\u7840\u5206\u6790');
      var activeData = tab === '\u5BA2\u7FA4\u5206\u6790' ? crowd : (tab === '\u6D41\u91CF\u5206\u6790' ? flow : base);
      out.compete = {
        tab:tab, mode:String(activeData.competitionType || '') === '2' ? '\u7ADE\u4E89\u5546\u54C1\u5206\u6790' : '\u7ADE\u4E89\u5E97\u94FA\u5206\u6790', active:clone(activeData) || {},
        base:base, control:control, manage:manage, promo:promo, flow:flow, flowStructure:flowStructure, flowIndicators:flowIndicators, crowd:crowd, crowdIndicators:crowdIndicators, insight:insight, perspective:perspective,
        objects:objectSummary(), descriptions:{ control:sectionDescription('\u7ADE\u4E89\u63A7\u6BD4\u5206\u6790'), manage:sectionDescription('\u7ECF\u8425\u6307\u6807\u5BF9\u6BD4'), promo:sectionDescription('\u63A8\u5E7F\u6307\u6807\u5BF9\u6BD4') }
      };
      return out;
    }
    if (config.analysisObj) {
      var tagsView = items.perspectiveTagsNew && items.perspectiveTagsNew.$v;
      var currentTab = main.currentTab;
      out.audience = {
        state:{ coverage:main.coverage, coverageCompare:main.coverageCompare }, config:config, currentTab:currentTab,
        currentTags:clone(config['customTags' + currentTab]) || [], indexTypes:clone(tagsView && tagsView.options && tagsView.options.indexTypes) || ['ctr','ppc'],
        currentCrowdName:text(config.currentCrowd && config.currentCrowd.crowdName || config.analysisObj && config.analysisObj.selectTagOptionSet && config.analysisObj.selectTagOptionSet[0] && config.analysisObj.selectTagOptionSet[0].name || '\u5206\u6790\u4EBA\u7FA4'),
        compareCrowdName:compareCrowdName(config)
      };
      return out;
    }
    return out;
  } catch (error) { return { ok:false, url:location.href, title:document.title, route:route(), error:error && error.message ? error.message : String(error) }; }
})()`;
function buildDmpCompeteTabSelectScript(tab) {
  const target = JSON.stringify(tab).replace(/</g, "\\u003c");
  return `(function(target){
    function text(value){ return value == null ? '' : String(value).replace(/\\s+/g, ' ').trim(); }
    function visible(node){ if (!node || !node.getClientRects || !node.getClientRects().length) return false; var style=getComputedStyle(node); return style.display!=='none' && style.visibility!=='hidden'; }
    var allowed=['\u57FA\u7840\u5206\u6790','\u6D41\u91CF\u5206\u6790','\u5BA2\u7FA4\u5206\u6790'];
    if (allowed.indexOf(target)<0) return {ok:false,message:'\u4E0D\u652F\u6301\u7684\u7ADE\u4E89\u5206\u6790\u7C7B\u578B'};
    var candidates=Array.from(document.querySelectorAll('a,button,[role="tab"],span,div')).filter(function(node){ return visible(node) && text(node.textContent)===target; });
    candidates.sort(function(left,right){
      function score(node){ var tag=String(node.tagName||'').toLowerCase(); return (tag==='a'||tag==='button'||node.getAttribute('role')==='tab'?0:10)+(node.children?node.children.length:0); }
      return score(left)-score(right);
    });
    var node=candidates[0];
    if (!node) return {ok:false,message:'\u9875\u9762\u4E0A\u6CA1\u6709\u627E\u5230\u201C'+target+'\u201D\u6807\u7B7E'};
    var clickable=node.closest('a,button,[role="tab"]') || node;
    if (typeof clickable.click!=='function') return {ok:false,message:'\u201C'+target+'\u201D\u6807\u7B7E\u4E0D\u53EF\u70B9\u51FB'};
    clickable.click();
    return {ok:true};
  })(${target})`;
}
function buildDmpFetchScript(input) {
  const serialized = JSON.stringify(input).replace(/</g, "\\u003c");
  return `(async function(input){
    function token(){ return String(document.cookie || '').split('; ').find(function(item){ return item.indexOf('_tb_token_=') === 0; })?.split('=').slice(1).join('=') || ''; }
    try {
      var tbToken = token();
      if (!tbToken) return { ok:false, status:401, body:{ message:'\u9875\u9762\u7F3A\u5C11 _tb_token_ cookie' } };
      if (!input.csrfId) return { ok:false, status:401, body:{ message:'\u9875\u9762\u7F3A\u5C11 csrfId' } };
      var query = new URLSearchParams(Object.assign({ bizCode:'dmp', _tb_token_:tbToken, _csrf:input.csrfId, csrfId:input.csrfId }, input.extraQuery || {}));
      var base = /^\\/api\\/(competition|goods|shop|dmp|subdivide)\\//.test(input.path) ? 'https://dmp.advgateway.taobao.com' : location.origin;
      var endpoint = new URL(input.path, base); endpoint.search = query.toString();
      var isForm = input.form && typeof input.form === 'object';
      var response = await fetch(endpoint.toString(), { method:'POST', credentials:'include', headers:{ 'content-type':isForm ? 'application/x-www-form-urlencoded; charset=UTF-8' : 'application/json' }, body:isForm ? new URLSearchParams(input.form).toString() : JSON.stringify(input.payload == null ? {} : input.payload) });
      var responseText = await response.text(); var body;
      try { body = responseText ? JSON.parse(responseText) : null; } catch (_) { body = { message:responseText }; }
      return { ok:response.ok, status:response.status, body:body };
    } catch (error) { return { ok:false, status:0, body:{ message:error && error.message ? error.message : String(error) } }; }
  })(${serialized})`;
}

// packages/tx/dmp/audience/match.ts
function matchDmpAudience(context) {
  return isDmpAudienceUrl(context.url);
}

// packages/tx/dmp/types.ts
var DMP_COMPETE_TABS = ["\u57FA\u7840\u5206\u6790", "\u6D41\u91CF\u5206\u6790", "\u5BA2\u7FA4\u5206\u6790"];

// packages/tx/dmp/market-rank/normalize.ts
function marketCategorySegment(category) {
  const levels = (Array.isArray(category) ? category : text(category).split(/\s*(?:>|＞|›)\s*/)).map((level) => safeFilePart(level, "")).filter(Boolean);
  return levels.join("\u203A") || "\u672A\u8BC6\u522B\u7C7B\u76EE";
}
function marketRankOutputPath(category, subjectType) {
  const categoryPath2 = marketCategorySegment(category);
  const subjectPath = subjectType === "SHOP" ? "\u5E97\u94FA" : "\u5546\u54C1";
  return `\u8FBE\u6469\u76D8/\u5E02\u573A/${categoryPath2}/${subjectPath}`;
}
var METRICS = {
  alipayQuantity: { text: "\u6210\u4EA4\u4EF6\u6570", value: "alipayQuantity", formatType: "formatInt", tableFormat: "" },
  alipayQuantityPop: { text: "\u6210\u4EA4\u4EF6\u6570\u73AF\u6BD4", value: "alipayQuantityPop", formatType: "formatPer", tableFormat: "per" },
  pvCnt: { text: "\u6D4F\u89C8\u91CF", value: "pvCnt", formatType: "formatInt", tableFormat: "" },
  pvCntPop: { text: "\u6D4F\u89C8\u91CF\u73AF\u6BD4", value: "pvCntPop", formatType: "formatPer", tableFormat: "per" },
  schCnt: { text: "\u641C\u7D22\u70B9\u51FB\u91CF", value: "schCnt", formatType: "formatInt", tableFormat: "" },
  schCntPop: { text: "\u641C\u7D22\u70B9\u51FB\u91CF\u73AF\u6BD4", value: "schCntPop", formatType: "formatPer", tableFormat: "per" },
  schZb: { text: "\u641C\u7D22\u70B9\u51FB\u5360\u6BD4", value: "schZb", formatType: "formatPer", tableFormat: "" },
  schZbPop: { text: "\u641C\u7D22\u70B9\u51FB\u5360\u6BD4\u73AF\u6BD4", value: "schZbPop", formatType: "formatPer", tableFormat: "per" },
  adClick: { text: "\u4ED8\u8D39\u70B9\u51FB\u91CF", value: "adClick", formatType: "formatInt", tableFormat: "" },
  adClickPop: { text: "\u4ED8\u8D39\u70B9\u51FB\u91CF\u73AF\u6BD4", value: "adClickPop", formatType: "formatPer", tableFormat: "per" },
  roi: { text: "ROI", value: "roi", formatType: "formatFloat", tableFormat: "" },
  roiPop: { text: "ROI\u73AF\u6BD4", value: "roiPop", formatType: "formatPer", tableFormat: "per" }
};
function buildMarketPayload(stateValue, rankType, subjectType = "ITEM") {
  const state = record2(stateValue);
  const payload = {
    cateId: text(state.cateId),
    periodType: text(state.periodType),
    date: state.date,
    subjectType,
    rankType,
    properties: []
  };
  const price = array(state.priceOptions).map(record2).find((item) => text(item.value) === text(state.priceSelected));
  if (price?.minPrice !== void 0) payload.minPrice = price.minPrice;
  if (price?.maxPrice !== void 0) payload.maxPrice = price.maxPrice;
  if (state.propertyFirstSelected && array(state.propertySecondSelected).length) {
    payload.properties = [{
      propertyId: Number(state.propertyFirstSelected),
      propertyValueIds: array(state.propertySecondSelected).map(Number)
    }];
  }
  if (state.selectedTagId && state.selectedCrowdSubValue) {
    payload.options = [{ tagId: Number(state.selectedTagId), optionValues: [text(state.selectedCrowdSubValue)] }];
  }
  return payload;
}
function marketRankTypes(stateValue) {
  const state = record2(stateValue);
  return array(state.rankTypeList).map(record2).map((item) => ({
    value: text(item.rankType),
    text: text(item.rankName)
  })).filter((item) => item.value && item.text);
}
function boundMarketRankRows(stateValue, rankType) {
  const state = record2(stateValue);
  if (text(state.rankType) !== rankType) return null;
  if (state.loading) throw new Error("\u5F53\u524D\u699C\u5355\u4ECD\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u91CD\u8BD5\u3002");
  if (!Array.isArray(state.filteredRankList)) throw new Error("\u9875\u9762\u672A\u63D0\u4F9B\u5F53\u524D\u699C\u5355\u7ED3\u679C\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5\u3002");
  return state.filteredRankList.map(record2);
}
function metricsForRankType(stateValue, rankType) {
  const state = record2(stateValue);
  const rank = array(state.rankTypeList).map(record2).find((item) => text(item.rankType) === rankType);
  if (!rank) throw new Error(`\u699C\u5355\u7C7B\u578B\u5B9A\u4E49\u5DF2\u5931\u6548\uFF1A${rankType}`);
  return array(rank.displayMetrics).map(text).filter(Boolean).map((value) => {
    const metric = METRICS[value];
    if (!metric) throw new Error(`\u699C\u5355\u6307\u6807\u5B9A\u4E49\u672A\u9002\u914D\uFF1A${value}`);
    return metric;
  });
}
function rankMetricKey(rankType, metric) {
  return `__${rankType.replace(/[^A-Za-z0-9_]/g, "_")}__${metric.replace(/[^A-Za-z0-9_]/g, "_")}`;
}
function mergeMarketRankResults(results, subjectType = "ITEM") {
  const rowMap = /* @__PURE__ */ new Map();
  const order = [];
  const dynamic = [];
  const qualifyHeaders = results.length > 1;
  results.forEach((result) => {
    const rankKey = rankMetricKey(result.rankType, "rank");
    const rankPopKey = rankMetricKey(result.rankType, "rankPop");
    const header = (label) => qualifyHeaders ? `${result.rankName}${label}` : label;
    dynamic.push({ key: rankKey, header: header("\u6392\u540D") }, { key: rankPopKey, header: header("\u6392\u540D\u53D8\u5316") });
    result.metrics.forEach((metric) => dynamic.push({ key: rankMetricKey(result.rankType, metric.value), header: header(metric.text), metric }));
    result.rows.forEach((row3) => {
      const key = subjectType === "SHOP" ? text(row3.shopId || row3.sellerId || row3.shopUrl || row3.detailUrl || row3.shopName) : text(row3.itemId || row3.detailUrl || row3.itemName);
      if (!key) return;
      if (!rowMap.has(key)) {
        rowMap.set(key, subjectType === "SHOP" ? {
          shopName: row3.shopName,
          shopId: row3.shopId || row3.sellerId,
          shopUrl: row3.shopUrl || row3.detailUrl
        } : {
          itemName: row3.itemName,
          itemId: row3.itemId,
          imgUrl: row3.imgUrl,
          shopName: row3.shopName,
          startsDays: row3.startsDays,
          detailUrl: row3.detailUrl
        });
        order.push(key);
      }
      const target = rowMap.get(key);
      const baseFields = subjectType === "SHOP" ? ["shopName", "shopId", "sellerId", "shopUrl", "detailUrl"] : ["itemName", "itemId", "imgUrl", "shopName", "startsDays", "detailUrl"];
      for (const field of baseFields) {
        if ((target[field] == null || target[field] === "") && row3[field] != null) target[field] = row3[field];
      }
      target[rankKey] = row3.rank;
      target[rankPopKey] = row3.rankPop;
      result.metrics.forEach((metric) => {
        target[rankMetricKey(result.rankType, metric.value)] = row3[metric.value];
      });
    });
  });
  const headers = subjectType === "SHOP" ? ["\u5E97\u94FA\u540D\u79F0", "\u5E97\u94FAID", ...dynamic.map((item) => item.header), "\u5E97\u94FA\u94FE\u63A5"] : ["\u5B9D\u8D1D\u540D\u79F0", "\u5B9D\u8D1DID", "\u4E3B\u56FE\u94FE\u63A5", "\u6240\u5C5E\u5E97\u94FA", "\u4E0A\u67B6\u5929\u6570", ...dynamic.map((item) => item.header), "\u5B9D\u8D1D\u94FE\u63A5"];
  const cells = order.map((key) => {
    const row3 = rowMap.get(key);
    const metricCells = dynamic.map((item) => item.metric ? formatMarketMetric(row3[item.key], item.metric) : item.key.endsWith("__rankPop") ? formatRankMovement(row3[item.key]) : text(row3[item.key]) || "\u2014");
    return subjectType === "SHOP" ? [
      text(row3.shopName) || "\u2014",
      text(row3.shopId || row3.sellerId) || "\u2014",
      ...metricCells,
      text(row3.shopUrl || row3.detailUrl) || "\u2014"
    ] : [
      text(row3.itemName) || "\u2014",
      text(row3.itemId) || "\u2014",
      text(row3.imgUrl) || "\u2014",
      text(row3.shopName) || "\u2014",
      row3.startsDays == null ? "\u2014" : `${text(row3.startsDays) || "\u2014"}\u5929`,
      ...metricCells,
      text(row3.detailUrl) || "\u2014"
    ];
  });
  const rows = cells.map((row3) => Object.fromEntries(headers.map((header, index) => [header, row3[index] ?? ""])));
  return { headers, rows, cells };
}
function formatRankMovement(value) {
  if (value == null || value === "") return "\u2014";
  const numeric7 = numberValue(value, Number.NaN);
  if (!Number.isFinite(numeric7)) return text(value) || "\u2014";
  if (numeric7 === 0) return "\u6301\u5E73";
  return numeric7 > 0 ? `\u4E0A\u5347${numeric7}\u540D` : `\u4E0B\u964D${Math.abs(numeric7)}\u540D`;
}
function formatMarketMetric(value, metric) {
  if (value == null || value === "") return "\u2014";
  if (typeof value === "string") return value;
  const numeric7 = numberValue(value, Number.NaN);
  if (!Number.isFinite(numeric7)) return text(value) || "\u2014";
  if (metric.tableFormat === "per" || /Pop$/.test(metric.value)) return `${numeric7 > 0 ? "+" : ""}${(numeric7 * 100).toFixed(0)}%`;
  if (metric.formatType === "formatPer") return `${(numeric7 * 100).toFixed(1)}%`;
  return formatCount(numeric7);
}
function categoryHierarchy(stateValue, filtersValue) {
  const state = record2(stateValue);
  const filters = record2(filtersValue);
  const cateId = text(state.cateId);
  const flat = array(filters.cates).map(record2);
  if (!cateId || !flat.length) return cateId ? [cateId] : [];
  const map = new Map(flat.map((item) => [text(item.value), item]));
  const names = [];
  let current = map.get(cateId);
  let guard = 0;
  while (current && guard < 8) {
    names.unshift(text(current.text));
    current = map.get(text(current.pValue));
    guard += 1;
  }
  const hierarchy = names.filter(Boolean);
  return hierarchy.length ? hierarchy : [cateId];
}
function categoryPath(stateValue, filtersValue) {
  return categoryHierarchy(stateValue, filtersValue).join(" > ");
}
function selectedLabels(stateValue) {
  const state = record2(stateValue);
  const price = array(state.priceOptions).map(record2).find((item) => text(item.value) === text(state.priceSelected));
  const property = array(state.propertyList).map(record2).find((item) => text(item.propertyId) === text(state.propertyFirstSelected));
  const propertyValues = new Set(array(state.propertySecondSelected).map(text));
  const propertyNames = array(property?.propertyValues).map(record2).filter((item) => propertyValues.has(text(item.propertyValueId))).map((item) => text(item.propertyValueName)).filter(Boolean);
  const crowd = array(state.tagList).map(record2).find((item) => text(item.tagId) === text(state.selectedTagId));
  const crowdOption = array(crowd?.options).map(record2).find((item) => text(item.optionValue) === text(state.selectedCrowdSubValue));
  return {
    price: text(price?.text || "\u4E0D\u9650"),
    property: property ? `${text(property.propertyName || property.propertyId)} / ${propertyNames.join("\u3001") || "\u4E0D\u9650"}` : "\u4E0D\u9650",
    crowd: crowd ? `${text(crowd.tagName || crowd.tagId)} / ${text(crowdOption?.optionName || state.selectedCrowdSubValue || "\u4E0D\u9650")}` : "\u4E0D\u9650"
  };
}

// packages/tx/dmp/shared/viewmodel.ts
var CAPABILITIES = {
  audience: "dmp.audience.export",
  compete: "dmp.compete.export",
  "market-rank": "dmp.marketRank.export"
};
var RESOURCE_IDS = {
  audience: "dmp:audience-report",
  compete: "dmp:compete-report",
  "market-rank": "dmp:market-rank-report"
};
function shortIdentity(value) {
  let hash3 = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash3 ^= value.charCodeAt(index);
    hash3 = Math.imul(hash3, 16777619);
  }
  return (hash3 >>> 0).toString(36);
}
function buildDmpViewModel(context) {
  if (context.kind === "growup-path" || context.kind === "home") throw new Error("\u5F53\u524D\u9875\u9762\u4F7F\u7528\u72EC\u7ACB ViewModel");
  const kind = context.kind;
  const datasetIdentity = shortIdentity(context.datasetKey || context.url);
  const filterText = context.tags.join("\uFF1B");
  const filterLines = context.tags.join("  \n");
  const marketState = record2(context.data.state);
  const marketSubject = text(context.data.subjectType) === "SHOP" ? "\u5E97\u94FA" : "\u5B9D\u8D1D";
  const resourceSpecs = context.kind === "market-rank" ? marketRankTypes(marketState).map((rankType) => ({
    key: rankType.value,
    title: `\u5E02\u573A\xB7${marketSubject}\xB7${rankType.text}`,
    payload: { kind: context.kind, datasetKey: context.datasetKey, rankType: rankType.value }
  })) : context.kind === "compete" ? DMP_COMPETE_TABS.map((tab) => ({
    key: tab,
    title: tab,
    payload: { kind: context.kind, datasetKey: context.datasetKey, tab }
  })) : [{
    key: context.kind,
    title: context.displayTitle,
    payload: { kind: context.kind, datasetKey: context.datasetKey }
  }];
  const resources = resourceSpecs.map((spec) => {
    const specIdentity = shortIdentity(spec.key);
    const resourceId = `${RESOURCE_IDS[kind]}:${datasetIdentity}:${specIdentity}`;
    const actionId = `export-${context.kind}:${datasetIdentity}:${specIdentity}`;
    const cacheMetadata = {
      cacheResourceKind: `dmp.${context.kind}.csv`,
      cacheSourceIdentity: context.kind === "audience" ? context.datasetKey || context.url : `dmp.${context.kind}:${datasetIdentity}:${specIdentity}`,
      cacheLabel: `${spec.title}\u6570\u636E`
    };
    return {
      id: resourceId,
      title: spec.title,
      type: "data-table",
      referenceToken: `@${spec.title}`,
      previewable: true,
      actions: [{
        id: actionId,
        type: "export",
        label: "\u5BFC\u51FA\u6570\u636E",
        capability: CAPABILITIES[kind],
        payload: spec.payload,
        tooltip: `\u6309\u5F53\u524D\u8FBE\u6469\u76D8\u9875\u9762\u6761\u4EF6\u5BFC\u51FA${spec.title}${filterText ? `\uFF08${filterText}\uFF09` : ""}`,
        metadata: {
          ...cacheMetadata,
          readyTooltip: `\u70B9\u51FB\u5BFC\u51FA${spec.title}`,
          runningLabel: "\u5BFC\u51FA\u4E2D",
          runningMessage: `\u6B63\u5728\u83B7\u53D6${spec.title}...`,
          doneLabel: "\u9884\u89C8",
          doneTooltip: "\u5BFC\u51FA\u5B8C\u6210\uFF0C\u70B9\u51FB\u9884\u89C8",
          errorLabel: "\u91CD\u8BD5",
          errorTooltip: "\u70B9\u51FB\u91CD\u8BD5\u5BFC\u51FA",
          initialProgress: 5
        }
      }],
      metadata: { cardActionId: actionId, doneAction: "preview", kind: context.kind }
    };
  });
  const sections = [{
    kind: "resources",
    id: "dmp-resources",
    title: "\u53EF\u5BFC\u51FA\u6570\u636E",
    resourceIds: resources.map((resource) => resource.id)
  }];
  const pageKey2 = `dmp:${context.kind}:${context.route}`;
  const conversationKey3 = `${pageKey2}:${datasetIdentity}`;
  const resourceSuggestions = resources.map((resource, index) => {
    const title4 = context.kind === "compete" ? `${context.displayTitle.replace(/分析$/, "")}${resource.title.replace(/分析$/, "\u6570\u636E")}` : resource.title;
    return {
      id: `analyze-${context.kind}-${index}`,
      label: `\u5206\u6790${title4}`,
      prompt: `\u8BF7\u5206\u6790\u5F53\u524D\u5BFC\u51FA\u7684${title4} ${resource.referenceToken}`,
      requiredResources: [{ resourceId: resource.id }]
    };
  });
  const suggestions = context.kind === "market-rank" ? [{
    id: `analyze-market-rank-${text(context.data.subjectType).toLowerCase()}`,
    label: `\u5206\u6790\u5E02\u573A${marketSubject}\u699C\u5355`,
    prompt: `\u8BF7\u7EFC\u5408\u5206\u6790\u5F53\u524D\u5BFC\u51FA\u7684\u5E02\u573A${marketSubject}\u699C\u5355 ${resources.map((resource) => resource.referenceToken).join(" ")}`,
    requiredResources: resources.map((resource) => ({ resourceId: resource.id }))
  }, ...resourceSuggestions] : resourceSuggestions;
  return {
    schemaVersion: 1,
    site: "generic",
    platform: "third-party-data",
    module: `dmp.${context.kind}`,
    pageType: "report",
    metaInfo: dmpShopMetaInfo(context.user.shopId, context.user.shopName),
    identity: {
      key: conversationKey3,
      stableKey: conversationKey3,
      displayKey: context.displayTitle,
      sourceUrl: context.url,
      sourceTitle: context.title,
      entityType: "report",
      entityId: `${context.kind}:${datasetIdentity}`
    },
    scope: { entityKey: conversationKey3, datasetKey: context.datasetKey, cacheKey: conversationKey3 },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "ignore",
      urlChange: "refresh",
      contentChange: "refresh"
    },
    resources,
    card: {
      title: "\u8FBE\u6469\u76D8",
      info: { title: context.displayTitle, tags: context.overviewTags },
      sections
    },
    suggestions,
    references: resources.map((resource) => ({
      token: resource.referenceToken || "@\u8FBE\u6469\u76D8\u6570\u636E",
      label: resource.title,
      resourceId: resource.id,
      description: `\u5BFC\u51FA\u5E76\u5F15\u7528${resource.title}`
    })),
    message: `\u5DF2\u8BC6\u522B\u5F53\u524D${context.displayTitle}\u9875\u9762\uFF0C\u53EF\u4EE5\u6309\u5B98\u65B9\u9875\u9762\u5F53\u524D\u6761\u4EF6\u5BFC\u51FA\u3002${filterLines ? `

${filterLines}` : ""}`
  };
}

// packages/tx/dmp/shared/action.ts
var import_plugins7 = require("@dabi/plugins");

// packages/tx/dmp/shared/csv-layout.ts
function sectionRows(section) {
  return [[section.title], ...section.description ? [[section.description]] : [], ...section.rows, []];
}
function dmpReportRows(report3) {
  const summary = [
    ["\u603B\u89C8"],
    [report3.title],
    ...report3.summary.map(([label, value]) => [label, value]),
    []
  ];
  return summary.concat(report3.sections.flatMap(sectionRows));
}
function buildDmpCsvTable(report3) {
  const matrix = dmpReportRows(report3);
  const width = Math.max(1, ...matrix.map((row3) => row3.length));
  const columns = Array.from({ length: width }, (_, index) => ({
    key: `c${index + 1}`,
    header: "",
    format: "text"
  }));
  const rows = matrix.map((values2) => Object.fromEntries(columns.map((column, index) => [column.key, values2[index] ?? ""])));
  return { fileName: report3.fileName, columns, rows };
}

// packages/tx/dmp/shared/runtime.ts
var import_plugins6 = require("@dabi/plugins");
async function readCurrentDmpContext() {
  const context = normalizeDmpProbe(await import_plugins6.browser.eval(DMP_PAGE_PROBE_JS, { timeoutMs: 1e4 }));
  if (!context) throw new Error("\u672A\u8BC6\u522B\u5F53\u524D\u8FBE\u6469\u76D8\u9875\u9762\u4E1A\u52A1\u4E0A\u4E0B\u6587");
  return context;
}
async function selectDmpCompeteTab(initial, targetTab) {
  if (initial.kind === "compete" && text(initial.data.tab) === targetTab && initial.available) return initial;
  const result = record2(await import_plugins6.browser.eval(buildDmpCompeteTabSelectScript(targetTab), { timeoutMs: 1e4 }));
  if (result.ok !== true) throw new Error(text(result.message) || `\u65E0\u6CD5\u5207\u6362\u5230${targetTab}`);
  const startedAt = Date.now();
  let latest = initial;
  while (Date.now() - startedAt < 1e4) {
    await delay(200);
    latest = await readCurrentDmpContext();
    if (latest.kind === "compete" && text(latest.data.tab) === targetTab && latest.available) return latest;
  }
  throw new Error(text(latest.unavailableReason) || `${targetTab}\u9875\u9762\u6570\u636E\u672A\u52A0\u8F7D\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002`);
}
async function fetchDmp(input) {
  const result = await import_plugins6.browser.eval(buildDmpFetchScript(input), { timeoutMs: 3e4 });
  if (!result || result.ok !== true) {
    const body2 = record2(result?.body);
    const message = text(body2.message || body2.msg || body2.error) || `\u8FBE\u6469\u76D8\u63A5\u53E3\u8BF7\u6C42\u5931\u8D25${result?.status ? `\uFF08HTTP ${result.status}\uFF09` : ""}`;
    throw new Error(message);
  }
  const body = record2(result.body);
  if (body.success === false) {
    const error = new Error(text(body.message || body.msg || body.error) || "\u8FBE\u6469\u76D8\u63A5\u53E3\u8FD4\u56DE\u4E1A\u52A1\u5931\u8D25");
    error.code = "DMP_API_REJECTED";
    throw error;
  }
  return result.body;
}
async function assertDmpContextUnchanged(expected) {
  const current = await readCurrentDmpContext();
  if (!dmpContextMatches(expected, current)) {
    const error = new Error("\u9875\u9762\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u672C\u6B21\u7ED3\u679C\u5DF2\u53D6\u6D88\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u5BFC\u51FA\u3002");
    error.code = "DMP_CONTEXT_CHANGED";
    throw error;
  }
}
async function delay(ms) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

// packages/tx/dmp/shared/action.ts
function errorCode(error) {
  if (error && typeof error === "object" && typeof error.code === "string") {
    return String(error.code);
  }
  return "DMP_EXPORT_FAILED";
}
async function runDmpExportAction(action, kind, collector, options = {}) {
  const runId = `dmp:${kind}:${Date.now()}`;
  try {
    (0, import_plugins7.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u8FBE\u6469\u76D8\u9875\u9762\u6761\u4EF6...", progress: 5 });
    const context = await (options.readContext || readCurrentDmpContext)();
    if (context.kind !== kind) throw new Error("\u5F53\u524D\u9875\u9762\u4E0E\u5BFC\u51FA\u8D44\u6E90\u4E0D\u5339\u914D\uFF0C\u8BF7\u5237\u65B0 SidePanel \u540E\u91CD\u8BD5\u3002");
    if (!context.available) throw new Error(context.unavailableReason || "\u5F53\u524D\u9875\u9762\u6570\u636E\u5C1A\u672A\u51C6\u5907\u597D\u3002");
    const report3 = await collector(context);
    if (report3.count === 0) {
      const error = new Error("\u5F53\u524D\u9875\u9762\u6761\u4EF6\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u6570\u636E\u3002");
      error.code = "DMP_NO_DATA";
      throw error;
    }
    (0, import_plugins7.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u6838\u5BF9\u9875\u9762\u6761\u4EF6\u5E76\u751F\u6210 CSV...", progress: 92 });
    if (options.assertContext) await options.assertContext(report3);
    else {
      await assertDmpContextUnchanged({
        kind: report3.kind,
        datasetKey: report3.datasetKey,
        contextSignature: report3.contextSignature
      });
    }
    const saved = await (0, import_plugins7.saveCSV)({
      path: report3.outputPath,
      tables: [buildDmpCsvTable(report3)],
      resourceCacheMetadata: {
        kind: report3.kind,
        datasetKey: report3.datasetKey,
        count: report3.count,
        ...report3.metadata || {}
      }
    });
    if (!saved.ok || saved.saved.length === 0) throw new Error(saved.message || "CSV \u4FDD\u5B58\u5931\u8D25");
    import_plugins7.logger.info("DMP report exported", { kind, count: report3.count, fileCount: saved.saved.length });
    await delay(500);
    return {
      status: "done",
      runId,
      progress: 100,
      count: report3.count,
      outputFiles: saved.saved.map((item) => item.path),
      fileIds: saved.saved.map((item) => item.fileId),
      dataDir: saved.dataDir,
      message: "\u8FBE\u6469\u76D8\u6570\u636E\u5DF2\u5BFC\u51FA"
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    import_plugins7.logger.warn("DMP report export failed", { kind, code: errorCode(error), message });
    (0, import_plugins7.updateActionStatus)({ phase: "error", message, progress: 0 });
    return { status: "error", runId, errorCode: errorCode(error), message };
  }
}

// packages/tx/dmp/audience/collector.ts
var import_plugins8 = require("@dabi/plugins");

// packages/tx/dmp/shared/concurrency.ts
async function mapWithConcurrency(values2, limit, worker) {
  const output = new Array(values2.length);
  let cursor = 0;
  const run = async () => {
    while (cursor < values2.length) {
      const index = cursor;
      cursor += 1;
      output[index] = await worker(values2[index], index);
    }
  };
  await Promise.all(Array.from({ length: Math.min(Math.max(1, limit), values2.length) }, run));
  return output;
}
var DMP_API_REQUEST_PACING = {
  minIntervalMs: 800,
  maxIntervalMs: 1400
};
function createDmpRequestPacer(options = {}) {
  const minIntervalMs = Math.max(0, Math.floor(options.minIntervalMs ?? DMP_API_REQUEST_PACING.minIntervalMs));
  const maxIntervalMs = Math.max(minIntervalMs, Math.floor(options.maxIntervalMs ?? DMP_API_REQUEST_PACING.maxIntervalMs));
  let queue = Promise.resolve();
  let lastStartedAt = 0;
  return {
    async run(request) {
      let release = () => void 0;
      const previous = queue;
      queue = new Promise((resolve) => {
        release = resolve;
      });
      await previous;
      try {
        if (lastStartedAt) {
          const interval = minIntervalMs + Math.floor(Math.random() * (maxIntervalMs - minIntervalMs + 1));
          const remaining = lastStartedAt + interval - Date.now();
          if (remaining > 0) await new Promise((resolve) => setTimeout(resolve, remaining));
        }
        lastStartedAt = Date.now();
      } finally {
        release();
      }
      return request();
    }
  };
}
var sharedDmpRequestPacer = createDmpRequestPacer();
function paceDmpRequest(request) {
  return sharedDmpRequestPacer.run(request);
}

// packages/tx/dmp/audience/normalize.ts
function normalizeRate(value) {
  const parsed = Number.parseFloat(String(value || "0"));
  return Number(((Number.isFinite(parsed) ? parsed : 0) * 100).toFixed(2));
}
function mergeAudienceRows(currentValue3, compareValue) {
  const current = array(currentValue3).map(record2);
  const compare = array(compareValue).map(record2);
  const compareMap = new Map(compare.map((row3) => [text(row3.optionValue), row3]));
  const source = current.length ? current : compare;
  return source.map((sourceRow) => {
    const key = text(sourceRow.optionValue);
    const left = current.length ? sourceRow : {};
    const right = current.length ? compareMap.get(key) || {} : sourceRow;
    const rate5 = normalizeRate(left.rate);
    const rateCompare = normalizeRate(right.rate);
    return {
      optionName: text(left.optionName || right.optionName || key),
      optionValue: key,
      rate: rate5,
      rateCompare,
      rateDiff: Number((rate5 - rateCompare).toFixed(2)),
      optionNum: text(current.length ? left.optionNum || "0" : right.optionNum || "0"),
      optionNumCompare: current.length ? text(right.optionNum || "0") : "",
      tgi: rateCompare === 0 ? 0 : Number((rate5 / rateCompare * 100).toFixed(2)),
      tgiCompare: current.length ? right.optionValue ? 100 : 0 : null,
      ctrIndex: text(left.ctrIndex || "0"),
      ctrIndexCompare: text(right.ctrIndex || "0"),
      ppcIndex: text(left.ppcIndex || "0-0"),
      ppcIndexCompare: text(right.ppcIndex || "0-0")
    };
  });
}
var AUDIENCE_HEADERS = [
  "\u4EBA\u7FA4\u9879",
  "\u5360\u6BD4-\u5206\u6790\u4EBA\u7FA4",
  "\u5360\u6BD4-\u5BF9\u6BD4\u4EBA\u7FA4",
  "\u5360\u6BD4-\u504F\u5DEE",
  "\u8986\u76D6\u4EBA\u6570-\u5206\u6790\u4EBA\u7FA4",
  "\u8986\u76D6\u4EBA\u6570-\u5BF9\u6BD4\u4EBA\u7FA4",
  "TGI-\u5206\u6790\u4EBA\u7FA4",
  "TGI-\u5BF9\u6BD4\u4EBA\u7FA4",
  "CTR-\u5206\u6790\u4EBA\u7FA4",
  "CTR-\u5BF9\u6BD4\u4EBA\u7FA4",
  "PPC-\u5206\u6790\u4EBA\u7FA4",
  "PPC-\u5BF9\u6BD4\u4EBA\u7FA4"
];
function audienceRowCells(row3) {
  return [
    row3.optionName,
    formatPercent(row3.rate),
    formatPercent(row3.rateCompare),
    Math.abs(row3.rateDiff) < 5e-3 ? "\u6301\u5E73" : `${row3.rateDiff > 0 ? "\u591A" : "\u5C11"}${Math.abs(row3.rateDiff).toFixed(2).replace(/\.00$/, "")}%`,
    formatCount(row3.optionNum),
    formatCount(row3.optionNumCompare),
    String(row3.tgi),
    row3.tgiCompare == null ? "\u2014" : String(row3.tgiCompare),
    row3.ctrIndex,
    row3.ctrIndexCompare,
    row3.ppcIndex,
    row3.ppcIndexCompare
  ];
}

// packages/tx/dmp/audience/collector.ts
function clone(value) {
  return JSON.parse(JSON.stringify(value));
}
function analysisPayload(analysisObject, context) {
  const data = context.data;
  const config = record2(data.config);
  const payload = {
    version: "2.0",
    selectTagOptionSet: clone(analysisObject),
    needUnknown: !config.noNeedUnknown,
    ext: {}
  };
  const selectedSets = array(analysisObject.selectTagOptionSet).map(record2);
  const first = selectedSets[0] || {};
  const second = selectedSets[1] || {};
  if (array(second.selectTagOptionSet).length) payload.extraSelectTagOptionSet = clone(second);
  if (first.id !== void 0) payload.crowdId = first.id;
  if (analysisObject.ext && typeof analysisObject.ext === "object") {
    payload.ext = clone(analysisObject.ext);
    delete payload.selectTagOptionSet;
  }
  if (context.user.isDmp && config.cateIdPpcCtr !== void 0 && config.deliverType !== void 0 && context.user.permissions.includes("DMP_FUNCTION_INSIGHT_CTR_PPC")) {
    payload.effectQuery = { indexTypes: array(data.indexTypes), cateId: config.cateIdPpcCtr, deliverType: config.deliverType };
  }
  return payload;
}
function chartRows(response) {
  const body = record2(response);
  return array(record2(body.data).chartDataFull);
}
async function collectAudienceReport(context) {
  const data = context.data;
  const config = record2(data.config);
  const state = record2(data.state);
  const analysisObject = record2(config.analysisObj);
  if (!Object.keys(analysisObject).length) throw new Error("\u672A\u627E\u5230\u5F53\u524D\u5206\u6790\u4EBA\u7FA4\u4E0A\u4E0B\u6587");
  const currentPayload = analysisPayload(analysisObject, context);
  const compareObject = record2(config.analysisObjCompare);
  const comparePayload = config.showCompare && Object.keys(compareObject).length ? analysisPayload(compareObject, context) : null;
  const tags = array(data.currentTags).map(record2).filter((tag) => text(tag.id));
  if (!tags.length) throw new Error("\u5F53\u524D\u9875\u9762\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u753B\u50CF\u6807\u7B7E");
  const sections = await mapWithConcurrency(tags, 4, async (tag, index) => {
    (0, import_plugins8.updateActionStatus)({ phase: "running", message: `\u6B63\u5728\u83B7\u53D6\u753B\u50CF\u6807\u7B7E\uFF1A${text(tag.tagName || tag.id)}`, progress: 10 + Math.round(index / tags.length * 75) });
    const current = await paceDmpRequest(() => fetchDmp({ path: `/api_2/analysis/tag/${encodeURIComponent(text(tag.id))}`, payload: currentPayload, csrfId: context.user.csrfId }));
    const compare = comparePayload ? await paceDmpRequest(() => fetchDmp({ path: `/api_2/analysis/tag/${encodeURIComponent(text(tag.id))}`, payload: comparePayload, csrfId: context.user.csrfId })) : null;
    const rows = mergeAudienceRows(chartRows(current), compare ? chartRows(compare) : []);
    return { title: text(tag.tagName || tag.id), rows: [AUDIENCE_HEADERS, ...rows.map(audienceRowCells)], dataRowCount: rows.length };
  });
  const currentName = text(data.currentCrowdName || "\u5206\u6790\u4EBA\u7FA4");
  const compareName = text(data.compareCrowdName || "\u5BF9\u6BD4\u4EBA\u7FA4");
  const effectQuery = record2(currentPayload.effectQuery);
  return {
    kind: "audience",
    title: "\u8FBE\u6469\u76D8\u4EBA\u7FA4\u5206\u6790\u5BFC\u51FA",
    fileName: `\u8FBE\u6469\u76D8\u4EBA\u7FA4\u753B\u50CF_${safeFilePart(currentName, "\u5206\u6790\u4EBA\u7FA4")}_vs_${safeFilePart(compareName, "\u5BF9\u6BD4\u4EBA\u7FA4")}.csv`,
    outputPath: `\u8FBE\u6469\u76D8/\u4EBA\u7FA4\u753B\u50CF/${safeFilePart(currentName, "\u5206\u6790\u4EBA\u7FA4")}`,
    summary: [
      ["\u5206\u6790\u4EBA\u7FA4", currentName],
      ["\u5206\u6790\u4EBA\u7FA4\u8986\u76D6\u4EBA\u6570", formatCount(state.coverage)],
      ["\u5BF9\u6BD4\u4EBA\u7FA4", compareName],
      ["\u5BF9\u6BD4\u4EBA\u7FA4\u8986\u76D6\u4EBA\u6570", formatCount(state.coverageCompare)],
      ...effectQuery.cateId !== void 0 ? [["\u4E00\u7EA7\u7C7B\u76EE", text(effectQuery.cateId)]] : [],
      ...effectQuery.deliverType !== void 0 ? [["\u6295\u653E\u7C7B\u578B", text(effectQuery.deliverType)]] : [],
      ["\u5BFC\u51FA\u65F6\u95F4", (/* @__PURE__ */ new Date()).toLocaleString("zh-CN", { hour12: false })]
    ],
    sections,
    count: sections.reduce((sum, section) => sum + (section.dataRowCount ?? Math.max(0, section.rows.length - 1)), 0),
    datasetKey: context.datasetKey
  };
}

// packages/tx/dmp/audience/action-handler.ts
function runDmpAudienceExport(context) {
  return runDmpExportAction(context, "audience", collectAudienceReport);
}

// packages/tx/dmp/audience/index.ts
async function extractAudience(context) {
  const probe2 = normalizeDmpProbe(await context.eval(DMP_PAGE_PROBE_JS));
  if (!probe2 || probe2.kind !== "audience" || !probe2.available) return null;
  return { data: probe2, viewModel: buildDmpViewModel(probe2) };
}
var dmpAudiencePage = {
  id: "dmp:audience",
  match: matchDmpAudience,
  actions: { "dmp.audience.export": runDmpAudienceExport },
  observations: () => DMP_CONTEXT_OBSERVATIONS,
  observe: (context) => observeDmpContext(context, extractAudience),
  async extract(context) {
    return trackDmpResult(context, await extractAudience(context));
  }
};

// packages/tx/dmp/category-insight/action-handler.ts
var import_plugins9 = require("@dabi/plugins");

// packages/tx/dmp/category-insight/normalize.ts
var DMP_CATEGORY_INSIGHT_VIEW = "leaf-cate";
var DMP_CATEGORY_INSIGHT_CATEGORY_PATH = "dmp-new/views/pages/items/pinxian/leaf-cate";
function finiteNumber(value) {
  if (value == null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}
function positiveInteger(value) {
  const parsed = finiteNumber(value);
  return parsed == null || parsed < 1 ? 0 : Math.floor(parsed);
}
function nonNegativeInteger(value) {
  const parsed = finiteNumber(value);
  return parsed == null || parsed < 0 ? -1 : Math.floor(parsed);
}
function boolean(value) {
  return value === true;
}
function normalizeDmpCategoryInsightProbe(value) {
  const raw = record2(value);
  if (text(raw.route) !== DMP_CATEGORY_INSIGHT_ROUTE) return null;
  const shop = record2(raw.shop);
  const parent = record2(raw.parent);
  const category = record2(raw.category);
  const pager = record2(category.pager);
  const shopId = text(shop.shopId);
  const shopName = text(shop.shopName);
  const view = text(parent.view);
  const endDate = text(category.endDate || parent.endDate);
  const period = positiveInteger(category.period || parent.period);
  const page2 = positiveInteger(category.page);
  const pageSize = positiveInteger(category.pageSize);
  const total = nonNegativeInteger(pager.total);
  const orderIndicator = text(category.orderIndicator);
  const orderType = text(category.orderType);
  const bizCode = text(category.bizCode || parent.bizCode);
  const selectedInds = array(category.selectedInds).map(text).filter(Boolean);
  const list = array(category.list).map(record2);
  const expectedRows = page2 > 0 && pageSize > 0 && total > 0 ? Math.min(pageSize, Math.max(0, total - (page2 - 1) * pageSize)) : 0;
  const conditionsMatch = endDate === text(parent.endDate) && period === positiveInteger(parent.period) && (!text(parent.bizCode) || !bizCode || bizCode === text(parent.bizCode));
  const rowsReady = list.length === expectedRows && list.every((row3) => Boolean(text(row3.cateId) || text(row3.cateName)));
  const bindingsReady = boolean(parent.found) && boolean(category.found) && text(category.path) === DMP_CATEGORY_INSIGHT_CATEGORY_PATH && boolean(category.listBound) && boolean(category.pagerBound) && /^\d{4}-\d{2}-\d{2}$/.test(endDate) && period > 0 && page2 > 0 && pageSize > 0 && total >= 0 && conditionsMatch;
  const documentReady = text(raw.documentReadyState) === "complete";
  const probeFailed = raw.ok === false;
  const state = probeFailed ? "error" : documentReady && boolean(parent.found) && view !== DMP_CATEGORY_INSIGHT_VIEW ? "inactive" : documentReady && bindingsReady && total === 0 && list.length === 0 ? "empty" : documentReady && bindingsReady && total > 0 && rowsReady ? "ready" : "loading";
  const unavailableReason = state === "error" ? "\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" : state === "inactive" ? "\u8BF7\u5207\u6362\u5230\u201C\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u201D\u540E\u4F7F\u7528\u3002" : state === "loading" ? "\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u6570\u636E\u4ECD\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002" : state === "empty" ? "\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u6570\u636E\u3002" : "";
  const datasetKey = stableString({
    route: DMP_CATEGORY_INSIGHT_ROUTE,
    shopId: shopId || "pending",
    view,
    endDate,
    period,
    pageSize,
    orderIndicator,
    orderType,
    bizCode,
    selectedInds
  });
  const dataSignature = stableString({ datasetKey, total });
  return {
    kind: "category-insight",
    url: text(raw.url),
    title: text(raw.title) || "\u8FBE\u6469\u76D8",
    route: DMP_CATEGORY_INSIGHT_ROUTE,
    state,
    unavailableReason,
    shopId,
    shopName,
    view,
    endDate,
    period,
    page: page2,
    pageSize,
    total,
    orderIndicator,
    orderType,
    bizCode,
    selectedInds,
    list,
    datasetKey,
    dataSignature
  };
}

// packages/tx/dmp/category-insight/category.ts
var DMP_CATEGORY_INSIGHT_BIND_SETTLE_MS = 1e3;
var DMP_CATEGORY_INSIGHT_INTER_PAGE_WAIT_MIN_MS = 2e3;
var DMP_CATEGORY_INSIGHT_INTER_PAGE_WAIT_MAX_MS = 4e3;
function finiteNumber2(value) {
  if (value == null || value === "") return null;
  const parsed = numberValue(value, Number.NaN);
  return Number.isFinite(parsed) ? parsed : null;
}
function dmpCategoryInsightSnapshot(context) {
  const totalPages = context.pageSize > 0 && context.total > 0 ? Math.ceil(context.total / context.pageSize) : 0;
  return {
    available: context.state === "ready",
    empty: context.state === "empty",
    shopId: context.shopId,
    shopName: context.shopName,
    view: context.view,
    endDate: context.endDate,
    period: context.period,
    page: context.page,
    pageSize: context.pageSize,
    total: context.total,
    totalPages,
    orderIndicator: context.orderIndicator,
    orderType: context.orderType,
    bizCode: context.bizCode,
    selectedInds: context.selectedInds,
    list: context.list
  };
}
function dmpCategoryInsightResourceKey(context) {
  return context.datasetKey;
}
function dmpCategoryInsightPageInput(snapshot, page2) {
  return {
    route: DMP_CATEGORY_INSIGHT_ROUTE,
    page: page2,
    visiblePage: snapshot.page,
    view: snapshot.view,
    endDate: snapshot.endDate,
    period: snapshot.period,
    pageSize: snapshot.pageSize,
    total: snapshot.total,
    orderIndicator: snapshot.orderIndicator,
    orderType: snapshot.orderType,
    bizCode: snapshot.bizCode,
    selectedInds: snapshot.selectedInds
  };
}
function buildDmpCategoryInsightPageScript(input) {
  const expected = JSON.stringify(input);
  return `(async function(){
    function errorMessage(error){if(error&&typeof error==='object'){if(error.msg)return String(error.msg);if(error.message)return String(error.message);}return error==null?'\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u5206\u9875\u8BFB\u53D6\u5931\u8D25':String(error);}
    function route(){var raw=String(location.hash||'').replace(/^#!/,'').replace(/^#/,'');return (raw.split('?')[0]||'/').replace(/\\/+$/,'')||'/';}
    function magix(){try{var cache=(window.seajs&&window.seajs.cache)||{};var key=Object.keys(cache).find(function(item){return /magix\\.js(?:\\?|$)/.test(item);});return key&&cache[key]&&cache[key].exports;}catch(_){return null;}}
    function state(vf){return (vf&&vf.$v&&vf.$v.updater&&vf.$v.updater.$d)||{};}
    function parentId(vf){return String(vf&&(vf.pId||vf.$pId||'')||'');}
    function under(frames,id,ancestor){var current=id;for(var depth=0;current&&depth<16;depth+=1){if(current===ancestor)return true;current=parentId(frames[current]);}return false;}
    function byPath(frames,pattern,ancestor){var ids=Object.keys(frames);for(var index=0;index<ids.length;index+=1){var id=ids[index];var vf=frames[id];if(pattern.test(String(vf&&vf.path||''))&&(!ancestor||under(frames,id,ancestor)))return {id:id,vf:vf};}return null;}
    function binding(){var mx=magix();var frames=mx&&mx.Vframe&&mx.Vframe.all?(mx.Vframe.all()||{}):{};var main=frames.main_app;var parent=/dmp-new\\/views\\/pages\\/items\\/pinxian\\/index(?:\\?|$)/.test(String(main&&main.path||''))?{id:'main_app',vf:main}:byPath(frames,/dmp-new\\/views\\/pages\\/items\\/pinxian\\/index(?:\\?|$)/);var leaf=byPath(frames,/dmp-new\\/views\\/pages\\/items\\/pinxian\\/leaf-cate(?:\\?|$)/,parent&&parent.id);return {magix:mx,parent:parent,leaf:leaf,parentState:state(parent&&parent.vf),current:state(leaf&&leaf.vf)};}
    function sameText(left,right){return String(left==null?'':left)===String(right==null?'':right);}
    function sameNumber(left,right){return Number(left)===Number(right);}
    function sameList(left,right){return JSON.stringify(Array.isArray(left)?left:[])===JSON.stringify(Array.isArray(right)?right:[]);}
    function expectedRows(expected){return Math.min(expected.pageSize,Math.max(0,expected.total-(expected.page-1)*expected.pageSize));}
    function rowsReady(list,expected){return Array.isArray(list)&&list.length===expectedRows(expected)&&list.every(function(row){return row&&(row.cateId||row.cateName);});}
    function conditionsMatch(bound,expected){var pager=bound.current.pager;return route()===expected.route&&!!bound.parent&&!!bound.leaf&&sameText(String(bound.leaf.vf.path||'').split('?')[0],'${DMP_CATEGORY_INSIGHT_CATEGORY_PATH}')&&sameText(bound.parentState.view,expected.view)&&sameText(bound.parentState.endDate,expected.endDate)&&sameNumber(bound.parentState.period,expected.period)&&sameText(bound.current.endDate,expected.endDate)&&sameNumber(bound.current.period,expected.period)&&sameNumber(bound.current.page,expected.visiblePage)&&sameNumber(bound.current.pageSize||bound.current.PAGE_SIZE,expected.pageSize)&&sameText(bound.current.orderIndicator,expected.orderIndicator)&&sameText(bound.current.orderType,expected.orderType)&&sameText(bound.current.bizCode,expected.bizCode)&&sameList(bound.current.selectedInds,expected.selectedInds)&&pager&&sameNumber(pager.total,expected.total);}
    function clone(value){try{return JSON.parse(JSON.stringify(value));}catch(_){return null;}}
    function pickRows(rows){var keys=['cateId','cateName','shopCateGmv','shopCateGmvGrowthRate','shopCatePortion','itemCount','itemCountGrowthRate','charge','chargeGrowthRate','chargePortion','cateVsIndustry','marketPctRank','shopPctRank','score'];return rows.map(function(row){var output={};keys.forEach(function(key){if(row&&Object.prototype.hasOwnProperty.call(row,key))output[key]=clone(row[key]);});return output;});}
    function responseData(value){if(value&&typeof value==='object'&&Array.isArray(value.list)&&value.pager&&typeof value.pager==='object')return value;var data=value&&value.data;return data&&typeof data==='object'&&Array.isArray(data.list)&&data.pager&&typeof data.pager==='object'?data:null;}
    function getDataSourceReady(view){if(!view||typeof view.getData!=='function')return false;var source=Function.prototype.toString.call(view.getData);var updaterIndex=source.indexOf('this.updater.get()');var fetchIndex=source.indexOf('this.fetch(');return source.indexOf('dmp-advgateway_api_goods_cate_list_get')>=0&&updaterIndex>=0&&fetchIndex>updaterIndex;}
    var updater=null,originalPage,originalPageSize,hasOriginal=false,restored=false,startUrl=String(location.href||'');
    try{
      var expected=${expected};var initial=binding();
      if(!conditionsMatch(initial,expected))throw new Error('\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u9875\u9762\u6761\u4EF6\u5DF2\u53D8\u5316');
      var view=initial.leaf&&initial.leaf.vf&&initial.leaf.vf.$v;updater=view&&view.updater;
      if(!updater||typeof updater.set!=='function'||!getDataSourceReady(view))throw new Error('\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u5206\u9875\u8BFB\u53D6\u529F\u80FD\u6682\u65F6\u4E0D\u53EF\u7528');
      originalPage=initial.current.page;originalPageSize=initial.current.pageSize||initial.current.PAGE_SIZE;
      if(!Number.isInteger(Number(originalPage))||Number(originalPage)<1||!Number.isInteger(Number(originalPageSize))||Number(originalPageSize)<1)throw new Error('\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u5206\u9875\u72B6\u6001\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210');
      hasOriginal=true;var originalList=initial.current.list;var originalPager=initial.current.pager;var request;
      try{updater.set({page:expected.page,pageSize:expected.pageSize});request=view.getData();}finally{updater.set({page:originalPage,pageSize:originalPageSize});var immediate=state(initial.leaf.vf);restored=sameNumber(immediate.page,originalPage)&&sameNumber(immediate.pageSize||immediate.PAGE_SIZE,originalPageSize);}
      if(!restored)throw new Error('\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u9875\u9762\u72B6\u6001\u6062\u590D\u5931\u8D25');
      var timeoutId;var timeout=new Promise(function(_,reject){timeoutId=setTimeout(function(){reject(new Error('\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u7B2C '+expected.page+' \u9875\u8BFB\u53D6\u8D85\u65F6'));},30000);});
      var response;try{response=await Promise.race([Promise.resolve(request),timeout]);}finally{clearTimeout(timeoutId);}
      var data=responseData(response);if(!data||!rowsReady(data.list,expected)||!sameNumber(data.pager.total,expected.total))throw new Error('\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u7B2C '+expected.page+' \u9875\u8FD4\u56DE\u4E0D\u5B8C\u6574');
      var latest=binding();var urlUnchanged=String(location.href||'')===startUrl;var stateRestored=restored&&urlUnchanged&&latest.leaf&&latest.leaf.vf===initial.leaf.vf&&conditionsMatch(latest,expected)&&latest.current.list===originalList&&latest.current.pager===originalPager;
      if(!stateRestored)throw new Error('\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u9875\u9762\u6761\u4EF6\u6216\u663E\u793A\u72B6\u6001\u5DF2\u53D8\u5316');
      return {ok:true,page:expected.page,total:Number(data.pager.total),rows:pickRows(data.list),stateRestored:true,urlUnchanged:true};
    }catch(error){try{if(updater&&hasOriginal)updater.set({page:originalPage,pageSize:originalPageSize});}catch(_){}return {ok:false,stateRestored:restored,urlUnchanged:String(location.href||'')===startUrl,message:errorMessage(error)};}
  })()`;
}
function grouped(value, digits) {
  const parsed = finiteNumber2(value);
  if (parsed == null) return "\u2014";
  const negative = parsed < 0;
  const [integer, decimals] = Math.abs(parsed).toFixed(digits).split(".");
  const formatted = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${negative ? "-" : ""}${formatted}${decimals == null ? "" : `.${decimals}`}`;
}
function rate(value, digits, signed) {
  const parsed = finiteNumber2(value);
  if (parsed == null) return "\u2014";
  const percentage = parsed * 100;
  return `${signed && percentage > 0 ? "+" : ""}${percentage.toFixed(digits)}%`;
}
function original(value) {
  return text(value) || "\u2014";
}
function score(value) {
  const parsed = finiteNumber2(value);
  return parsed == null ? "\u2014" : `${Number((parsed / 2).toFixed(2))}/5\u661F`;
}
var COLUMNS = [
  { key: "cateName", header: "\u53F6\u5B50\u7C7B\u76EE\u540D\u79F0", format: "text" },
  { key: "shopCateGmv", header: "\u652F\u4ED8\u91D1\u989D", format: "text" },
  { key: "shopCateGmvGrowthRate", header: "\u652F\u4ED8\u91D1\u989D\u73AF\u6BD4", format: "text" },
  { key: "shopCatePortion", header: "\u652F\u4ED8\u91D1\u989D\u5360\u6BD4", format: "text" },
  { key: "itemCount", header: "\u5546\u54C1\u6570", format: "text" },
  { key: "itemCountGrowthRate", header: "\u5546\u54C1\u6570\u73AF\u6BD4", format: "text" },
  { key: "charge", header: "\u8425\u9500\u63A8\u5E7F\u6D88\u8017", format: "text" },
  { key: "chargeGrowthRate", header: "\u8425\u9500\u63A8\u5E7F\u6D88\u8017\u73AF\u6BD4", format: "text" },
  { key: "chargePortion", header: "\u8425\u9500\u63A8\u5E7F\u6D88\u8017\u5360\u6BD4", format: "text" },
  { key: "cateVsIndustry", header: "\u5E02\u573A\u589E\u901F", format: "text" },
  { key: "marketPctRank", header: "\u5934\u90E8\u5E97\u94FA\u96C6\u4E2D\u5EA6", format: "text" },
  { key: "shopPctRank", header: "\u5E02\u573A\u5360\u6709\u7387", format: "text" },
  { key: "score", header: "\u673A\u4F1A\u6F5C\u529B", format: "text" }
];
function rowCells(row3) {
  return {
    cateName: original(row3.cateName),
    shopCateGmv: grouped(row3.shopCateGmv, 2),
    shopCateGmvGrowthRate: rate(row3.shopCateGmvGrowthRate, 0, true),
    shopCatePortion: rate(row3.shopCatePortion, 2, false),
    itemCount: grouped(row3.itemCount, 0),
    itemCountGrowthRate: rate(row3.itemCountGrowthRate, 0, true),
    charge: grouped(row3.charge, 2),
    chargeGrowthRate: rate(row3.chargeGrowthRate, 0, true),
    chargePortion: rate(row3.chargePortion, 2, false),
    cateVsIndustry: original(row3.cateVsIndustry),
    marketPctRank: original(row3.marketPctRank),
    shopPctRank: original(row3.shopPctRank),
    score: score(row3.score)
  };
}
function dmpCategoryInsightDateRange(snapshot) {
  const end = /* @__PURE__ */ new Date(`${snapshot.endDate}T00:00:00Z`);
  const day2 = 864e5;
  const format = (value) => value.toISOString().slice(0, 10);
  const begin = new Date(end.getTime() - (snapshot.period - 1) * day2);
  const peerEnd = new Date(begin.getTime() - day2);
  const peerBegin = new Date(peerEnd.getTime() - (snapshot.period - 1) * day2);
  return {
    beginDate: format(begin),
    endDate: snapshot.endDate,
    peerBeginDate: format(peerBegin),
    peerEndDate: format(peerEnd)
  };
}
function dmpCategoryInsightFileName(snapshot) {
  const range = dmpCategoryInsightDateRange(snapshot);
  return safeFilePart(
    `\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE_${range.beginDate.replace(/-/g, "")}-${range.endDate.replace(/-/g, "")}`,
    "\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE"
  );
}
function buildDmpCategoryInsightCsv(snapshot, rows) {
  const range = dmpCategoryInsightDateRange(snapshot);
  const matrix = [
    ["\u5E97\u94FA", snapshot.shopName || "\u5F53\u524D\u5E97\u94FA"],
    ["\u6570\u636E\u5468\u671F", `${range.beginDate} \u81F3 ${range.endDate}`],
    ["\u5468\u671F\u7EF4\u5EA6", `\u8FD1${snapshot.period}\u5929`],
    ["\u5BF9\u6BD4\u5468\u671F", `${range.peerBeginDate} \u81F3 ${range.peerEndDate}`],
    ["\u6570\u636E\u6761\u6570", String(rows.length)],
    [],
    COLUMNS.map((column) => column.header),
    ...rows.map((row3) => {
      const cells = rowCells(row3);
      return COLUMNS.map((column) => cells[column.key] || "");
    })
  ];
  const columns = COLUMNS.map((_, index) => ({
    key: `c${index}`,
    header: matrix[0]?.[index] || "",
    format: "text"
  }));
  return {
    fileName: dmpCategoryInsightFileName(snapshot),
    columns,
    rows: matrix.slice(1).map((line) => Object.fromEntries(
      columns.map((column, index) => [column.key, line[index] || ""])
    ))
  };
}
function dmpCategoryInsightRowIdentity(row3) {
  const cateId = text(row3.cateId);
  return cateId ? `id:${cateId}` : `name:${text(row3.cateName)}`;
}
function nextDmpCategoryInsightWaitMs(used, random = Math.random) {
  const range = DMP_CATEGORY_INSIGHT_INTER_PAGE_WAIT_MAX_MS - DMP_CATEGORY_INSIGHT_INTER_PAGE_WAIT_MIN_MS + 1;
  if (used.size >= range) throw new Error("\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u8865\u9875\u7B49\u5F85\u65F6\u957F\u5DF2\u7528\u5C3D");
  for (let attempt = 0; attempt < 16; attempt += 1) {
    const sampled = Math.min(Math.max(random(), 0), 1 - Number.EPSILON);
    const waitMs = DMP_CATEGORY_INSIGHT_INTER_PAGE_WAIT_MIN_MS + Math.floor(sampled * range);
    if (!used.has(waitMs)) {
      used.add(waitMs);
      return waitMs;
    }
  }
  for (let waitMs = DMP_CATEGORY_INSIGHT_INTER_PAGE_WAIT_MIN_MS; waitMs <= DMP_CATEGORY_INSIGHT_INTER_PAGE_WAIT_MAX_MS; waitMs += 1) {
    if (!used.has(waitMs)) {
      used.add(waitMs);
      return waitMs;
    }
  }
  throw new Error("\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u8865\u9875\u7B49\u5F85\u65F6\u957F\u5DF2\u7528\u5C3D");
}
function dmpCategoryInsightConditionKey(snapshot) {
  return stableString({
    route: DMP_CATEGORY_INSIGHT_ROUTE,
    view: DMP_CATEGORY_INSIGHT_VIEW,
    shopId: snapshot.shopId,
    endDate: snapshot.endDate,
    period: snapshot.period,
    pageSize: snapshot.pageSize,
    total: snapshot.total,
    orderIndicator: snapshot.orderIndicator,
    orderType: snapshot.orderType,
    bizCode: snapshot.bizCode,
    selectedInds: snapshot.selectedInds
  });
}

// packages/tx/dmp/category-insight/probe.ts
var DMP_CATEGORY_INSIGHT_PROBE_JS = `(function(){
  function route(){var raw=String(location.hash||'').replace(/^#!/,'').replace(/^#/,'');return (raw.split('?')[0]||'/').replace(/\\/+$/,'')||'/';}
  function clone(value){try{return JSON.parse(JSON.stringify(value));}catch(_){return null;}}
  function all(){try{var cache=(window.seajs&&window.seajs.cache)||{};var key=Object.keys(cache).find(function(item){return /magix\\.js(?:\\?|$)/.test(item);});var magix=key&&cache[key]&&cache[key].exports;return magix&&magix.Vframe&&magix.Vframe.all?(magix.Vframe.all()||{}):{};}catch(_){return {};}}
  function state(vf){return (vf&&vf.$v&&vf.$v.updater&&vf.$v.updater.$d)||{};}
  function parentId(vf){return String(vf&&(vf.pId||vf.$pId||'')||'');}
  function under(frames,id,ancestor){var current=id;for(var depth=0;current&&depth<16;depth+=1){if(current===ancestor)return true;current=parentId(frames[current]);}return false;}
  function frameByPath(frames,pattern,ancestor){var ids=Object.keys(frames);for(var index=0;index<ids.length;index+=1){var id=ids[index];var vf=frames[id];if(pattern.test(String(vf&&vf.path||''))&&(!ancestor||under(frames,id,ancestor)))return {id:id,vf:vf};}return null;}
  function has(source,key){return Boolean(source)&&Object.prototype.hasOwnProperty.call(source,key);}
  function pick(source,keys){var input=source&&typeof source==='object'?source:{};var out={};keys.forEach(function(key){if(has(input,key))out[key]=clone(input[key]);});return out;}
  try{
    var frames=all();
    var mainFrame=frames.main_app;
    var parent=/dmp-new\\/views\\/pages\\/items\\/pinxian\\/index(?:\\?|$)/.test(String(mainFrame&&mainFrame.path||''))
      ? {id:'main_app',vf:mainFrame}
      : frameByPath(frames,/dmp-new\\/views\\/pages\\/items\\/pinxian\\/index(?:\\?|$)/);
    var category=frameByPath(frames,/dmp-new\\/views\\/pages\\/items\\/pinxian\\/leaf-cate(?:\\?|$)/,parent&&parent.id);
    var parentState=state(parent&&parent.vf);
    var categoryState=state(category&&category.vf);
    var mainState=state(mainFrame);
    var user=parentState.user||mainState.user||{};
    var loginUser=user.loginUser&&typeof user.loginUser==='object'?user.loginUser:{};
    var rowKeys=[
      'cateId','cateName',
      'shopCateGmv','shopCateGmvGrowthRate','shopCatePortion',
      'itemCount','itemCountGrowthRate',
      'charge','chargeGrowthRate','chargePortion',
      'cateVsIndustry','marketPctRank','shopPctRank','score'
    ];
    var rows=Array.isArray(categoryState.list)
      ? categoryState.list.map(function(row){return pick(row,rowKeys);})
      : [];
    return {
      ok:true,
      url:location.href,
      title:document.title,
      route:route(),
      documentReadyState:String(document.readyState||''),
      shop:{shopId:loginUser.shopId||'',shopName:loginUser.nickname||loginUser.shopName||''},
      parent:{
        found:Boolean(parent),
        view:parentState.view||'',
        endDate:parentState.endDate||'',
        period:parentState.period==null?'':parentState.period,
        bizCode:parentState.bizCode||''
      },
      category:{
        found:Boolean(category),
        path:category&&category.vf?String(category.vf.path||'').split('?')[0]:'',
        listBound:has(categoryState,'list')&&Array.isArray(categoryState.list),
        pagerBound:has(categoryState,'pager')&&categoryState.pager&&typeof categoryState.pager==='object',
        endDate:categoryState.endDate||parentState.endDate||'',
        period:categoryState.period==null?parentState.period:categoryState.period,
        page:categoryState.page==null?'':categoryState.page,
        pageSize:categoryState.pageSize==null?(categoryState.PAGE_SIZE==null?'':categoryState.PAGE_SIZE):categoryState.pageSize,
        orderIndicator:categoryState.orderIndicator||'',
        orderType:categoryState.orderType||'',
        bizCode:categoryState.bizCode||parentState.bizCode||'',
        selectedInds:Array.isArray(categoryState.selectedInds)?clone(categoryState.selectedInds):[],
        list:rows,
        pager:pick(categoryState.pager,['total'])
      }
    };
  }catch(error){return {ok:false,url:location.href,title:document.title,route:route(),documentReadyState:String(document.readyState||''),error:error&&error.message?error.message:String(error)};}
})()`;

// packages/tx/dmp/category-insight/viewmodel.ts
var DMP_CATEGORY_INSIGHT_EXPORT_CAPABILITY = "dmp.categoryInsight.exportLeafCategories";
var DMP_CATEGORY_INSIGHT_RESOURCE_KIND = "dmp.category-insight.leaf-categories.csv";
function shortIdentity2(value) {
  let hash3 = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash3 ^= value.charCodeAt(index);
    hash3 = Math.imul(hash3, 16777619);
  }
  return (hash3 >>> 0).toString(36);
}
function buildDmpCategoryInsightViewModel(context) {
  const entityKey = [
    "dmp:category-insight",
    context.shopId || "page",
    context.endDate || "pending-date",
    context.period > 0 ? `period-${context.period}` : "pending-period"
  ].join(":");
  const snapshot = dmpCategoryInsightSnapshot(context);
  const ready = snapshot.available;
  const datasetIdentity = shortIdentity2(context.datasetKey);
  const resourceKey = dmpCategoryInsightResourceKey(context);
  const resourceIdentity = shortIdentity2(resourceKey);
  const resourceId = `dmp:category-insight:leaf-categories:${resourceIdentity}`;
  const actionId = `export-category-insight-leaf-categories:${resourceIdentity}`;
  const range = context.endDate && context.period > 0 ? dmpCategoryInsightDateRange(snapshot) : null;
  const resource = {
    id: resourceId,
    title: "\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE",
    type: "data-table",
    referenceToken: "@\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE",
    previewable: true,
    actions: [{
      id: actionId,
      type: "export",
      label: "\u5BFC\u51FA CSV",
      capability: DMP_CATEGORY_INSIGHT_EXPORT_CAPABILITY,
      payload: {
        kind: "category-insight",
        shopId: context.shopId,
        datasetKey: context.datasetKey
      },
      tooltip: "\u5BFC\u51FA\u5F53\u524D\u6761\u4EF6\u4E0B\u5168\u90E8\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u6570\u636E",
      metadata: {
        cacheResourceKind: DMP_CATEGORY_INSIGHT_RESOURCE_KIND,
        cacheSourceIdentity: `dmp.category-insight:${datasetIdentity}:leaf-categories:${resourceIdentity}`,
        cacheDateBucket: false,
        cacheLabel: "\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE",
        readyTooltip: "\u70B9\u51FB\u5BFC\u51FA\u5168\u90E8\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u6570\u636E",
        runningLabel: "\u5BFC\u51FA\u4E2D",
        runningMessage: "\u6B63\u5728\u83B7\u53D6\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u6570\u636E...",
        doneLabel: "\u9884\u89C8",
        doneTooltip: "\u5BFC\u51FA\u5B8C\u6210\uFF0C\u70B9\u51FB\u9884\u89C8",
        errorLabel: "\u91CD\u8BD5",
        errorTooltip: "\u70B9\u51FB\u91CD\u8BD5\u5BFC\u51FA",
        initialProgress: 0,
        blockInteraction: true
      }
    }],
    metadata: {
      cardActionId: actionId,
      doneAction: "preview",
      kind: "category-insight.leaf-categories"
    }
  };
  const resources = ready ? [resource] : [];
  const periodTag = range ? `${range.beginDate} \u81F3 ${range.endDate}` : context.period > 0 ? `\u8FD1${context.period}\u5929` : "\u6570\u636E\u52A0\u8F7D\u4E2D";
  const message = ready ? `\u5DF2\u8BFB\u53D6 ${context.shopName || "\u5F53\u524D\u5E97\u94FA"} \u7684\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u6570\u636E\u3002

\u6570\u636E\u5468\u671F\uFF1A${range.beginDate} \u81F3 ${range.endDate}` : context.unavailableReason;
  const cardTags = [periodTag];
  return {
    schemaVersion: 1,
    metaInfo: dmpShopMetaInfo(context.shopId, context.shopName),
    ...context.state === "loading" ? { contentState: "loading" } : {},
    site: "generic",
    platform: "third-party-data",
    module: "dmp.category-insight",
    pageType: "report",
    identity: {
      key: entityKey,
      stableKey: entityKey,
      displayKey: context.shopName || "\u5F53\u524D\u5E97\u94FA",
      sourceUrl: context.url,
      sourceTitle: context.title,
      entityType: "shop",
      ...context.shopId ? { entityId: context.shopId } : {}
    },
    scope: {
      entityKey,
      datasetKey: context.datasetKey,
      cacheKey: entityKey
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
      title: "\u8FBE\u6469\u76D8 > \u54C1\u7C7B\u6D1E\u5BDF",
      info: {
        title: context.shopName || "\u5F53\u524D\u5E97\u94FA",
        tags: cardTags
      },
      sections: [{
        kind: "resources",
        id: "dmp-category-insight-resources",
        title: "\u53EF\u5BFC\u51FA\u6570\u636E",
        resourceIds: resources.map((item) => item.id)
      }]
    },
    suggestions: ready ? [{
      id: "analyze-dmp-category-insight-leaf-categories",
      label: "\u5206\u6790\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE",
      prompt: "\u8BF7\u5206\u6790\u5F53\u524D\u5E97\u94FA\u5404\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u7684\u652F\u4ED8\u3001\u5546\u54C1\u3001\u63A8\u5E7F\u3001\u5E02\u573A\u8868\u73B0\u548C\u673A\u4F1A\u6F5C\u529B @\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE",
      requiredResources: [{ resourceId }]
    }] : [],
    references: ready ? [{
      token: "@\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE",
      label: "\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE",
      resourceId,
      description: "\u5BFC\u51FA\u5E76\u5F15\u7528\u5F53\u524D\u54C1\u7C7B\u6D1E\u5BDF\u9875\u9762\u7684\u5168\u90E8\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u6570\u636E"
    }] : [],
    message
  };
}

// packages/tx/dmp/category-insight/action-handler.ts
function actionError(message, code) {
  const error = new Error(message);
  error.code = code;
  return error;
}
function errorCode2(error) {
  return error && typeof error === "object" && typeof error.code === "string" ? String(error.code) : "DMP_CATEGORY_INSIGHT_EXPORT_FAILED";
}
function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}
async function readCurrentDmpCategoryInsightContext() {
  const context = normalizeDmpCategoryInsightProbe(
    await import_plugins9.browser.eval(DMP_CATEGORY_INSIGHT_PROBE_JS, { timeoutMs: 1e4 })
  );
  if (!context) {
    throw actionError("\u5F53\u524D\u9875\u9762\u4E0D\u662F\u54C1\u7C7B\u6D1E\u5BDF\u3002", "DMP_CONTEXT_CHANGED");
  }
  return context;
}
async function readDmpCategoryInsightPage(input) {
  const result = record2(await paceDmpRequest(() => import_plugins9.browser.eval(
    buildDmpCategoryInsightPageScript(input),
    { timeoutMs: 45e3 }
  )));
  return {
    ok: result.ok === true,
    ...typeof result.page === "number" ? { page: result.page } : {},
    ...typeof result.total === "number" ? { total: result.total } : {},
    ...Array.isArray(result.rows) ? { rows: result.rows.map(record2) } : {},
    stateRestored: result.stateRestored === true,
    urlUnchanged: result.urlUnchanged === true,
    message: text(result.message)
  };
}
function assertRequestedContext(payload, current) {
  if (current.state === "inactive") {
    throw actionError("\u8BF7\u5148\u5207\u6362\u5230\u201C\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u201D\u3002", "DMP_CATEGORY_INSIGHT_INACTIVE");
  }
  if (current.state === "empty") {
    throw actionError("\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u6570\u636E\u3002", "DMP_NO_DATA");
  }
  if (current.state !== "ready") {
    throw actionError(
      current.unavailableReason || "\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u6570\u636E\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u5019\u91CD\u8BD5\u3002",
      "DMP_CATEGORY_INSIGHT_NOT_READY"
    );
  }
  if (text(payload.shopId) && text(payload.shopId) !== current.shopId || text(payload.datasetKey) && text(payload.datasetKey) !== dmpCategoryInsightResourceKey(current)) {
    throw actionError("\u5E97\u94FA\u3001\u65E5\u671F\u3001\u6392\u5E8F\u6216\u6BCF\u9875\u6570\u91CF\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u91CD\u65B0\u5BFC\u51FA\u3002", "DMP_CONTEXT_CHANGED");
  }
}
function boundPage(context, expectedResourceKey, expectedConditionKey, expectedPage, expectedTotal, expectedPageSize) {
  if (context.state !== "ready" || dmpCategoryInsightResourceKey(context) !== expectedResourceKey) {
    throw actionError("\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u9875\u9762\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u91CD\u65B0\u5BFC\u51FA\u3002", "DMP_CONTEXT_CHANGED");
  }
  const snapshot = dmpCategoryInsightSnapshot(context);
  if (dmpCategoryInsightConditionKey(snapshot) !== expectedConditionKey) {
    throw actionError("\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u9875\u9762\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u91CD\u65B0\u5BFC\u51FA\u3002", "DMP_CONTEXT_CHANGED");
  }
  if (snapshot.page !== expectedPage) {
    throw actionError(
      `\u9700\u8981\u83B7\u53D6\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u7B2C ${expectedPage} \u9875\uFF0C\u4F46\u9875\u9762\u5F53\u524D\u662F\u7B2C ${snapshot.page} \u9875\u3002`,
      "DMP_CATEGORY_INSIGHT_PAGE_FAILED"
    );
  }
  if (snapshot.total !== expectedTotal || snapshot.pageSize !== expectedPageSize) {
    throw actionError("\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u603B\u6570\u6216\u6BCF\u9875\u6570\u91CF\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u91CD\u65B0\u5BFC\u51FA\u3002", "DMP_CONTEXT_CHANGED");
  }
  return snapshot;
}
async function runDmpCategoryInsightExport(action, options = {}) {
  const runId = `dmp:category-insight:leaf-categories:${Date.now()}`;
  const readContext = options.readContext || readCurrentDmpCategoryInsightContext;
  const readPage2 = options.readPage || readDmpCategoryInsightPage;
  const random = options.random || Math.random;
  const waitFor = options.wait || wait;
  const save = options.save || import_plugins9.saveCSV;
  try {
    const payload = record2(action.payload);
    const firstRead = await readContext();
    assertRequestedContext(payload, firstRead);
    const firstSnapshot = dmpCategoryInsightSnapshot(firstRead);
    const resourceKey = dmpCategoryInsightResourceKey(firstRead);
    const conditionKey = dmpCategoryInsightConditionKey(firstSnapshot);
    (0, import_plugins9.updateActionStatus)({
      phase: "running",
      message: `\u6B63\u5728\u83B7\u53D6 1/${firstSnapshot.totalPages} \u7684\u6570\u636E\u3002`,
      progress: 0
    });
    await waitFor(DMP_CATEGORY_INSIGHT_BIND_SETTLE_MS);
    const latest = await readContext();
    const snapshot = boundPage(
      latest,
      resourceKey,
      conditionKey,
      firstSnapshot.page,
      firstSnapshot.total,
      firstSnapshot.pageSize
    );
    const rowsByPage2 = /* @__PURE__ */ new Map([
      [snapshot.page, snapshot.list]
    ]);
    const missingPages = Array.from({ length: snapshot.totalPages }, (_, index) => index + 1).filter((page2) => page2 !== snapshot.page);
    const usedWaits = /* @__PURE__ */ new Set();
    const collectedCount = () => [...rowsByPage2.values()].reduce((sum, rows2) => sum + rows2.length, 0);
    const progress = () => Math.min(
      100,
      Math.round(collectedCount() / Math.max(1, snapshot.total) * 100)
    );
    (0, import_plugins9.updateActionStatus)({
      phase: "running",
      message: `\u6B63\u5728\u83B7\u53D6 1/${snapshot.totalPages} \u7684\u6570\u636E\u3002`,
      progress: progress()
    });
    const fetchMissingPage = async (page2, displayIndex) => {
      const waitMs = nextDmpCategoryInsightWaitMs(usedWaits, random);
      await waitFor(waitMs);
      (0, import_plugins9.updateActionStatus)({
        phase: "running",
        message: `\u6B63\u5728\u83B7\u53D6 ${displayIndex}/${snapshot.totalPages} \u7684\u6570\u636E\u3002`,
        progress: progress()
      });
      let result;
      try {
        result = await readPage2(dmpCategoryInsightPageInput(snapshot, page2));
      } catch (error) {
        throw actionError(
          error instanceof Error ? error.message : String(error),
          "DMP_CATEGORY_INSIGHT_PAGE_FAILED"
        );
      }
      if (!result.ok) {
        throw actionError(
          result.message || `\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u7B2C ${page2} \u9875\u8BFB\u53D6\u5931\u8D25\u3002`,
          "DMP_CATEGORY_INSIGHT_PAGE_FAILED"
        );
      }
      if (result.page !== page2 || result.total !== snapshot.total || !result.stateRestored || !result.urlUnchanged || !Array.isArray(result.rows)) {
        throw actionError(
          `\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u7B2C ${page2} \u9875\u8FD4\u56DE\u4E0D\u5B8C\u6574\u3002`,
          "DMP_CATEGORY_INSIGHT_PAGE_FAILED"
        );
      }
      await waitFor(DMP_CATEGORY_INSIGHT_BIND_SETTLE_MS);
      const current = await readContext();
      boundPage(
        current,
        resourceKey,
        conditionKey,
        snapshot.page,
        snapshot.total,
        snapshot.pageSize
      );
      return result.rows;
    };
    for (let index = 0; index < missingPages.length; index += 1) {
      const page2 = missingPages[index];
      rowsByPage2.set(page2, await fetchMissingPage(page2, index + 2));
      (0, import_plugins9.updateActionStatus)({
        phase: "running",
        message: `\u6B63\u5728\u83B7\u53D6 ${index + 2}/${snapshot.totalPages} \u7684\u6570\u636E\u3002`,
        progress: progress()
      });
    }
    const uniqueRows = /* @__PURE__ */ new Map();
    for (let page2 = 1; page2 <= snapshot.totalPages; page2 += 1) {
      for (const row3 of rowsByPage2.get(page2) || []) {
        const identity5 = dmpCategoryInsightRowIdentity(row3);
        if (identity5 === "name:") {
          throw actionError(
            `\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u7B2C ${page2} \u9875\u5B58\u5728\u65E0\u6CD5\u8BC6\u522B\u7684\u884C\u3002`,
            "DMP_CATEGORY_INSIGHT_INCOMPLETE"
          );
        }
        if (!uniqueRows.has(identity5)) uniqueRows.set(identity5, row3);
      }
    }
    const rows = [...uniqueRows.values()];
    if (rows.length !== snapshot.total) {
      throw actionError(
        `\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u5E94\u6709 ${snapshot.total} \u884C\uFF0C\u5B9E\u9645\u5B8C\u6574\u53BB\u91CD\u540E\u4E3A ${rows.length} \u884C\uFF0C\u672C\u6B21\u4E0D\u4FDD\u5B58\u3002`,
        "DMP_CATEGORY_INSIGHT_INCOMPLETE"
      );
    }
    (0, import_plugins9.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u751F\u6210 CSV...", progress: 100 });
    const finalRead = await readContext();
    boundPage(
      finalRead,
      resourceKey,
      conditionKey,
      snapshot.page,
      snapshot.total,
      snapshot.pageSize
    );
    const range = dmpCategoryInsightDateRange(snapshot);
    const saved = await save({
      path: `\u8FBE\u6469\u76D8/${safeFilePart(snapshot.shopName, "\u5F53\u524D\u5E97\u94FA")}/\u8D27\u54C1\u6D1E\u5BDF/\u54C1\u7C7B\u6D1E\u5BDF`,
      tables: [buildDmpCategoryInsightCsv(snapshot, rows)],
      resourceCacheMetadata: {
        kind: "category-insight",
        resourceKind: DMP_CATEGORY_INSIGHT_RESOURCE_KIND,
        shopId: snapshot.shopId,
        shopName: snapshot.shopName,
        datasetKey: resourceKey,
        beginDate: range.beginDate,
        endDate: range.endDate,
        peerBeginDate: range.peerBeginDate,
        peerEndDate: range.peerEndDate,
        period: snapshot.period,
        pageSize: snapshot.pageSize,
        pageCount: snapshot.totalPages,
        count: rows.length,
        orderIndicator: snapshot.orderIndicator,
        orderType: snapshot.orderType
      }
    });
    if (!saved.ok || !saved.saved.length) {
      throw actionError(saved.message || "\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE CSV \u4FDD\u5B58\u5931\u8D25\u3002", "DMP_CATEGORY_INSIGHT_SAVE_FAILED");
    }
    import_plugins9.logger.info("DMP category insight leaf categories exported", {
      count: rows.length,
      pageCount: snapshot.totalPages,
      requestedPageCount: missingPages.length,
      fileCount: saved.saved.length
    });
    return {
      status: "done",
      runId,
      progress: 100,
      count: rows.length,
      collectedCount: rows.length,
      outputFiles: saved.saved.map((item) => item.path),
      fileIds: saved.saved.map((item) => item.fileId),
      dataDir: saved.dataDir,
      message: "\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE CSV \u5DF2\u5BFC\u51FA"
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    import_plugins9.logger.warn("DMP category insight export failed", { code: errorCode2(error), message });
    return { status: "error", runId, errorCode: errorCode2(error), message };
  }
}

// packages/tx/dmp/category-insight/match.ts
function matchDmpCategoryInsight(context) {
  return parseDmpUrl(context.url)?.route === DMP_CATEGORY_INSIGHT_ROUTE;
}

// packages/tx/dmp/category-insight/index.ts
var DMP_CATEGORY_INSIGHT_OBSERVATIONS = [{
  id: "dmp-category-insight-context",
  mode: "poll",
  intervalMs: 1e3,
  runImmediately: true
}];
var DMP_CATEGORY_INSIGHT_PROBE_TIMEOUT_MS = 750;
async function extractCategoryInsight(context) {
  const raw = await Promise.race([
    context.eval(DMP_CATEGORY_INSIGHT_PROBE_JS).catch(() => null),
    context.sleep(DMP_CATEGORY_INSIGHT_PROBE_TIMEOUT_MS).then(() => null)
  ]);
  const probe2 = normalizeDmpCategoryInsightProbe(raw);
  return probe2 ? { data: probe2, viewModel: buildDmpCategoryInsightViewModel(probe2) } : null;
}
var dmpCategoryInsightPage = {
  id: "dmp:category-insight",
  match: matchDmpCategoryInsight,
  actions: {
    [DMP_CATEGORY_INSIGHT_EXPORT_CAPABILITY]: runDmpCategoryInsightExport
  },
  observations: () => DMP_CATEGORY_INSIGHT_OBSERVATIONS,
  async observe(context) {
    if (context.event.mode !== "poll" || context.observation.id !== "dmp-category-insight-context") return null;
    return extractCategoryInsight(context);
  },
  extract: extractCategoryInsight
};

// packages/tx/dmp/compete/action-handler.ts
var import_plugins11 = require("@dabi/plugins");

// packages/tx/dmp/compete/collector.ts
var import_plugins10 = require("@dabi/plugins");

// packages/tx/dmp/compete/normalize.ts
function competeOutputPath(primary) {
  return `\u8FBE\u6469\u76D8/${safeFilePart(primary, "\u5206\u6790\u5BF9\u8C61")}/\u7ADE\u4E89\u6001\u52BF`;
}
function competeFileName(stateValue, entities, tab) {
  const state = record2(stateValue);
  const subject = text(state.competitionType) === "2" ? "\u5B9D\u8D1D" : "\u5E97\u94FA";
  const competitor = entities.slice(1).map((item) => item.name || item.label).filter(Boolean).join("\u3001");
  const period = [state.beginDate, state.endDate].map((value) => text(value).replace(/\D/g, "")).filter(Boolean).join("-");
  return `${subject}_${safeFilePart(competitor, `\u7ADE\u4E89${subject}`)}_${safeFilePart(tab, "\u5206\u6790")}_${period || "\u5F53\u524D\u5468\u671F"}.csv`;
}
function values(value) {
  return Array.isArray(value) ? value : value && typeof value === "object" ? Object.values(value) : [];
}
function buildCompetePayload(stateValue) {
  const state = record2(stateValue);
  return {
    competitorIds: array(state.competitorIds),
    beginDate: state.beginDate,
    endDate: state.endDate,
    peerBeginDate: state.peerBeginDate,
    peerEndDate: state.peerEndDate,
    competitionType: text(state.competitionType),
    entityId: state.entityId
  };
}
function buildCompeteEntities(stateValue, objectsValue, fallbackIds = []) {
  const state = record2(stateValue);
  const objects = record2(objectsValue);
  const primary = record2(objects.primary);
  const selfLabel = text(state.competitionType) === "2" ? "\u672C\u54C1" : "\u672C\u5E97";
  const configuredComparisons = array(state.competitorList).map(record2);
  const configuredAll = array(state.competitorListAll).map(record2);
  const comparisonIds = new Set(array(state.competitorIds).map(text).filter(Boolean));
  const listedPrimary = configuredAll.find((item) => {
    const id = text(item.id);
    return id && (!comparisonIds.has(id) || ["\u672C\u5E97", "\u672C\u54C1"].includes(text(item.mockName)));
  });
  const fallbackPrimaryId = fallbackIds.map(text).find((id) => id && !comparisonIds.has(id));
  const primaryId = text(state.entityId || state.selfId || listedPrimary?.id || fallbackPrimaryId);
  const comparisonSource = configuredAll.length ? configuredAll.filter((item) => text(item.id) !== primaryId) : configuredComparisons;
  return [{
    id: primaryId,
    label: selfLabel,
    name: text(primary.name || selfLabel)
  }, ...comparisonSource.map((item, index) => ({
    id: text(item.id),
    label: text(item.mockName || `\u7ADE\u4E89\u5BF9\u8C61${index + 1}`),
    name: text(item.name || item.mockName || `\u7ADE\u4E89\u5BF9\u8C61${index + 1}`)
  }))].filter((item) => item.id);
}
function buildControlEntities(stateValue, objectsValue, fallbackIds = []) {
  const state = record2(stateValue);
  return values(state.competitorListAll).length || values(state.competitorList).length || fallbackIds.length ? buildCompeteEntities(state, objectsValue, fallbackIds) : [];
}
function buildCompeteCrowdStructureRows(indicatorsValue, entities) {
  const indicators = record2(indicatorsValue);
  const rows = [["\u5BA2\u7FA4\u7C7B\u578B", "\u6307\u6807", ...entities.map((entity2) => entity2.label)]];
  const crowdTypes = values(indicators.CROWD_BUY_TYPES).map(record2);
  values(indicators.resultList).map(record2).forEach((result, index) => {
    const crowdType = text(crowdTypes[index]?.text || (index === 0 ? "\u8D2D\u4E70\u65B0\u5BA2" : index === 1 ? "\u8D2D\u4E70\u8001\u5BA2" : "\u5BA2\u7FA4" + (index + 1)));
    values(indicators.CROWD_ANALYSE_INDS).map(record2).forEach((group) => {
      values(group.subs).map(record2).forEach((indicator) => {
        const metricMap = new Map(values(record2(result[text(indicator.value)]).competitorList).map(record2).map((item) => [text(item.competitorId), item]));
        rows.push([crowdType, text(indicator.text), ...entities.map((entity2) => {
          const metric = metricMap.get(entity2.id);
          return metric ? cell(metricValue(metric.base, indicator.valueType), metric.growthRate) : "\u2014";
        })]);
      });
    });
  });
  return rows;
}
function buildCompeteObjectSummary(entities, objectsValue) {
  const primary = record2(record2(objectsValue).primary);
  return entities.map((entity2, index) => index === 0 ? [text(primary.label || entity2.label), [entity2.name, text(primary.meta)].filter(Boolean).join(" / ")] : [entity2.label, entity2.name]);
}
function metricValue(value, valueType) {
  if (value == null || value === "") return "\u2014";
  if (typeof value === "string") return value;
  const numeric7 = numberValue(value, Number.NaN);
  if (!Number.isFinite(numeric7)) return text(value) || "\u2014";
  if (valueType === "rate1") return `${(numeric7 * 100).toFixed(1)}%`;
  if (valueType === "float1") return numeric7.toFixed(1);
  if (valueType === "num") return formatCount(numeric7);
  return String(value);
}
function cell(value, change, changeKind = "growth") {
  const rendered = text(value) || "\u2014";
  if (change == null || change === "") return rendered;
  const numeric7 = numberValue(change, Number.NaN);
  if (!Number.isFinite(numeric7)) return rendered;
  const suffix = changeKind === "point" ? `${numeric7 >= 0 ? "+" : ""}${(numeric7 * 100).toFixed(1)}pt` : formatGrowth(numeric7);
  return `${rendered} (${suffix})`;
}
function mergeCompeteAudienceRows(currentValue3, compareValue) {
  const current = array(currentValue3).map(record2);
  const compare = array(compareValue).map(record2);
  const currentMap = new Map(current.map((row3) => [text(row3.optionValue), row3]));
  const compareMap = new Map(compare.map((row3) => [text(row3.optionValue), row3]));
  const keys = Array.from(/* @__PURE__ */ new Set([...currentMap.keys(), ...compareMap.keys()])).filter(Boolean);
  return keys.map((key) => {
    const left = currentMap.get(key) || {};
    const right = compareMap.get(key) || {};
    const rate5 = Number((numberValue(left.rate) * 100).toFixed(2));
    const compareRate = Number((numberValue(right.rate) * 100).toFixed(2));
    const diff = Number((rate5 - compareRate).toFixed(2));
    return [
      text(left.optionName || right.optionName || key),
      formatPercent(rate5),
      formatPercent(compareRate),
      Math.abs(diff) < 5e-3 ? "\u6301\u5E73" : `${diff > 0 ? "\u591A" : "\u5C11"}${Math.abs(diff).toFixed(2).replace(/\.00$/, "")}%`,
      formatCount(left.optionNum || 0),
      formatCount(right.optionNum || 0),
      String(compareRate === 0 ? 0 : Number((rate5 / compareRate * 100).toFixed(2))),
      String(right.optionValue ? 100 : 0)
    ];
  });
}
var COMPETE_AUDIENCE_HEADERS = [
  "\u4EBA\u7FA4\u9879",
  "\u5360\u6BD4-\u5206\u6790\u5BF9\u8C61",
  "\u5360\u6BD4-\u5BF9\u6BD4\u5BF9\u8C61",
  "\u5360\u6BD4-\u504F\u5DEE",
  "\u8986\u76D6\u4EBA\u6570-\u5206\u6790\u5BF9\u8C61",
  "\u8986\u76D6\u4EBA\u6570-\u5BF9\u6BD4\u5BF9\u8C61",
  "TGI-\u5206\u6790\u5BF9\u8C61",
  "TGI-\u5BF9\u6BD4\u5BF9\u8C61"
];

// packages/tx/dmp/compete/collector.ts
function responseData(value) {
  return record2(record2(value).data);
}
function dateSummary(stateValue) {
  const state = record2(stateValue);
  return [
    ["\u5206\u6790\u5468\u671F", state.beginDate && state.endDate ? `${text(state.beginDate)} \u81F3 ${text(state.endDate)}` : "\u2014"],
    ["\u5BF9\u6BD4\u5468\u671F", state.peerBeginDate && state.peerEndDate ? `${text(state.peerBeginDate)} \u81F3 ${text(state.peerEndDate)}` : "\u2014"]
  ];
}
function reportCount(sections) {
  return sections.reduce((sum, section) => sum + (section.dataRowCount ?? Math.max(0, section.rows.length - 1)), 0);
}
function responseEntityIds(value) {
  const data = record2(value);
  for (const item of Object.values(data)) {
    const ids = values(record2(item).competitorList).map(record2).map((entry) => text(entry.competitorId)).filter(Boolean);
    if (ids.length) return ids;
  }
  return [];
}
function indicatorSection(title4, groupsValue, responseValue, entities) {
  const response = record2(responseValue);
  const strategyMap = record2(response.strategyMap);
  const rows = [["\u6307\u6807\u5206\u7EC4", "\u6307\u6807", ...entities.map((entity2) => entity2.label)]];
  values(groupsValue).map(record2).forEach((group) => {
    const diagnosis = text(record2(strategyMap[text(group.value)]).iconMessage);
    const groupLabel = [text(group.text), diagnosis].filter(Boolean).join(" ");
    values(group.subs).map(record2).forEach((sub) => {
      const metricMap = new Map(values(record2(response[text(sub.value)]).competitorList).map(record2).map((item) => [text(item.competitorId), item]));
      rows.push([groupLabel, text(sub.text), ...entities.map((entity2) => {
        const metric = metricMap.get(entity2.id);
        return metric ? cell(metricValue(metric.base, sub.valueType), metric.growthRate) : "\u2014";
      })]);
    });
  });
  return { title: title4, rows, dataRowCount: Math.max(0, rows.length - 1) };
}
async function collectBase(context) {
  const data = context.data;
  const state = record2(data.base);
  const control = record2(data.control);
  const descriptions = record2(data.descriptions);
  if (!["1", "2"].includes(text(state.competitionType)) || !text(state.beginDate) || !text(state.endDate)) {
    throw new Error("\u672A\u627E\u5230\u7ADE\u4E89\u6001\u52BF\u5206\u6790\u9875\u9762\u7684\u63A5\u53E3\u4E0A\u4E0B\u6587");
  }
  const payload = buildCompetePayload(state);
  (0, import_plugins10.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u83B7\u53D6\u7ADE\u4E89\u63A7\u6BD4\u3001\u7ECF\u8425\u548C\u63A8\u5E7F\u6307\u6807...", progress: 20 });
  const [controlResponse, manageResponse, promoResponse] = await Promise.all([
    paceDmpRequest(() => fetchDmp({ path: "/api/competition/analysis/base/control/ratio", payload, csrfId: context.user.csrfId })),
    paceDmpRequest(() => fetchDmp({ path: "/api/competition/analysis/base/shop/indicator", payload, csrfId: context.user.csrfId })),
    paceDmpRequest(() => fetchDmp({ path: "/api/competition/analysis/base/indicator", payload, csrfId: context.user.csrfId }))
  ]);
  const controlData = responseData(controlResponse);
  const fallbackIds = responseEntityIds(controlData);
  const entityState = {
    ...state,
    competitorList: control.competitorList || state.competitorList,
    competitorListAll: control.competitorListAll || state.competitorListAll
  };
  const entities = buildCompeteEntities(entityState, data.objects, fallbackIds);
  const controlEntities = buildControlEntities({ ...entityState, ...control }, data.objects, fallbackIds);
  if (!entities.length || !controlEntities.length) throw new Error("\u672A\u8BC6\u522B\u7ADE\u4E89\u6001\u52BF\u5206\u6790\u5BF9\u8C61");
  const controlRows = [];
  controlRows.push(["\u6307\u6807", "\u5206\u6790\u5468\u671F", ...new Array(Math.max(controlEntities.length - 1, 0)).fill(""), "\u5BF9\u6BD4\u5468\u671F", ...new Array(Math.max(controlEntities.length - 1, 0)).fill("")]);
  controlRows.push(["", ...controlEntities.map((entity2) => entity2.label), ...controlEntities.map((entity2) => entity2.label)]);
  values(control.INDICATORS).map(record2).forEach((indicator) => {
    const metricMap = new Map(values(record2(controlData[text(indicator.value)]).competitorList).map(record2).map((item) => [text(item.competitorId), item]));
    controlRows.push([
      text(indicator.text),
      ...controlEntities.map((entity2) => {
        const metric = metricMap.get(entity2.id);
        return metric ? cell(`${(Number(metric.base) * 100).toFixed(1)}%`, metric.growthRate, "point") : "\u2014";
      }),
      ...controlEntities.map((entity2) => {
        const metric = metricMap.get(entity2.id);
        return metric ? `${(Number(metric.basePeriod) * 100).toFixed(1)}%` : "\u2014";
      })
    ]);
  });
  return report2(context, state, entities, [
    { title: "\u7ADE\u4E89\u63A7\u6BD4\u5206\u6790", description: text(descriptions.control) || void 0, rows: controlRows, dataRowCount: Math.max(0, controlRows.length - 2) },
    { ...indicatorSection("\u7ECF\u8425\u6307\u6807\u5BF9\u6BD4", record2(data.manage).baseAnalisysInds, responseData(manageResponse), entities), description: text(descriptions.manage) || void 0 },
    { ...indicatorSection("\u63A8\u5E7F\u6307\u6807\u5BF9\u6BD4", record2(data.promo).baseAnalisysInds, responseData(promoResponse), entities), description: text(descriptions.promo) || void 0 }
  ]);
}
function structureEndpoint(activeTab) {
  const api = text(activeTab.api);
  if (api.includes("paid_free_structural")) return "/api/competition/analysis/flow/paid_free/structural";
  if (api.includes("investor_structural")) return "/api/competition/analysis/flow/investor/structural";
  throw new Error("\u672A\u8BC6\u522B\u5F53\u524D\u6D41\u91CF\u7ED3\u6784\u63A5\u53E3");
}
function flowIndicatorType(key) {
  if (["click", "alipayCnt1d"].includes(key)) return "num";
  if (["cartRate1d", "alipayConversion1d", "clickRate"].includes(key)) return "rate1";
  if (key === "roi1d") return "float1";
  return "";
}
async function collectFlow(context) {
  const data = context.data;
  const state = record2(data.flow);
  const entityState = { ...state, ...record2(data.flowStructure) };
  const indicators = record2(data.flowIndicators);
  if (!["1", "2"].includes(text(state.competitionType)) || !text(state.beginDate) || !text(state.endDate)) {
    throw new Error("\u672A\u627E\u5230\u6D41\u91CF\u5206\u6790\u9875\u9762\u7684\u63A5\u53E3\u4E0A\u4E0B\u6587");
  }
  const entities = buildCompeteEntities(entityState, data.objects);
  if (!entities.length) throw new Error("\u672A\u8BC6\u522B\u6D41\u91CF\u5206\u6790\u5BF9\u8C61");
  const structureTab = values(state.FLOW_ANALYSIS_TABS).map(record2).find((item) => item.value === state.structureType) || {};
  const endpoint = structureEndpoint(structureTab);
  const payload = buildCompetePayload(state);
  (0, import_plugins10.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u83B7\u53D6\u5404\u7ADE\u4E89\u5BF9\u8C61\u6D41\u91CF\u7ED3\u6784...", progress: 18 });
  const structures = await mapWithConcurrency(entities, 3, async (entity2) => ({
    entity: entity2,
    data: responseData(await paceDmpRequest(() => fetchDmp({
      path: endpoint,
      payload: { ...payload, competitorIds: [entity2.id] },
      csrfId: context.user.csrfId
    })))
  }));
  (0, import_plugins10.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u83B7\u53D6\u6D41\u91CF\u6307\u6807...", progress: 65 });
  const indicatorResponse = responseData(await paceDmpRequest(() => fetchDmp({
    path: "/api/competition/analysis/flow/indicator",
    payload: { ...payload, attributionScale: indicators.attributionScale, attributionMode: indicators.attributionMode },
    csrfId: context.user.csrfId
  })));
  const channelNames = [];
  structures.forEach((entry) => values(entry.data.list).map(record2).forEach((item) => {
    const name = text(item.channelName);
    if (name && !channelNames.includes(name)) channelNames.push(name);
  }));
  const structureRows = [["\u6E20\u9053", ...entities.map((entity2) => entity2.label)], ...channelNames.map((name) => [
    name,
    ...entities.map((entity2) => {
      const entry = structures.find((item) => item.entity.id === entity2.id);
      const row3 = values(entry?.data.list).map(record2).find((item) => text(item.channelName) === name);
      return metricValue(row3?.[text(state.structureType)], "rate1");
    })
  ])];
  const indicatorRows = [["\u6307\u6807\u5206\u7EC4", "\u6307\u6807", ...entities.map((entity2) => entity2.label)]];
  values(indicatorResponse.list).map(record2).forEach((channel) => {
    const entries = [{ label: text(channel.channelName), data: channel }, ...values(channel.subChannels).map(record2).map((sub) => ({ label: `${text(channel.channelName)} / ${text(sub.channelName)}`, data: sub }))];
    entries.forEach((entry) => values(indicators.FLOW_ANALYSE_INDS).map(record2).forEach((indicator) => {
      const metricData = record2(entry.data[text(indicator.value)]);
      if (!Object.prototype.hasOwnProperty.call(metricData, "competitorList") || metricData.competitorList == null) return;
      const metricMap = new Map(values(metricData.competitorList).map(record2).map((item) => [text(item.competitorId), item]));
      indicatorRows.push([entry.label, text(indicator.text), ...entities.map((entity2) => {
        const metric = metricMap.get(entity2.id);
        return metric ? cell(metricValue(metric.base, flowIndicatorType(text(indicator.value))), metric.growthRate) : "\u2014";
      })]);
    }));
  });
  return report2(context, state, entities, [
    { title: text(structureTab.text || "\u6D41\u91CF\u7ED3\u6784\u5206\u6790"), description: text(structureTab.tip) || void 0, rows: structureRows, dataRowCount: Math.max(0, structureRows.length - 1) },
    { title: "\u6D41\u91CF\u6307\u6807\u5BF9\u6BD4", rows: indicatorRows, dataRowCount: Math.max(0, indicatorRows.length - 1) }
  ]);
}
function chartRows2(response) {
  return array(record2(record2(record2(response).data).result).chartDataFull);
}
async function waitForCrowdContext(initial) {
  (0, import_plugins10.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u7B49\u5F85\u5BA2\u7FA4\u5206\u6790\u6570\u636E\u52A0\u8F7D...", progress: 12 });
  await delay(1e4);
  const current = await readCurrentDmpContext();
  if (current.kind !== "compete" || current.datasetKey !== initial.datasetKey || text(current.data.tab) !== "\u5BA2\u7FA4\u5206\u6790") {
    throw new Error("\u7B49\u5F85\u671F\u95F4\u9875\u9762\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u5BFC\u51FA\u3002");
  }
  return current;
}
async function collectCrowd(initialContext) {
  const context = await waitForCrowdContext(initialContext);
  const data = context.data;
  const state = record2(data.crowd);
  const insight = record2(data.insight);
  const perspective = record2(data.perspective);
  const crowdIndicators = record2(data.crowdIndicators);
  const moduleInstanceId = text(insight.moduleInstanceId || perspective.moduleInstanceId);
  const appCode = text(insight.appCode || perspective.appCode || "dmpInsight");
  const currentDto = insight.selectTagOptionSetDTO || perspective.selectTagOptionSetDTO;
  const compareDto = insight.selectTagOptionSetDTOCompare || perspective.selectTagOptionSetDTOCompare;
  const tags = values(insight.insightTags).length ? values(insight.insightTags) : values(perspective.insightTags);
  if (!moduleInstanceId || !currentDto || !tags.length) throw new Error("\u672A\u627E\u5230\u5BA2\u7FA4\u5206\u6790\u9875\u9762\u7684\u63A5\u53E3\u4E0A\u4E0B\u6587");
  if (!compareDto) throw new Error("\u5F53\u524D\u672A\u9009\u62E9\u5BF9\u6BD4\u5BF9\u8C61\uFF0C\u8BF7\u5148\u6DFB\u52A0\u7ADE\u4E89\u5E97\u94FA\u6216\u7ADE\u54C1\u3002");
  const entities = buildCompeteEntities({ ...state, ...crowdIndicators }, data.objects);
  if (!entities.length) throw new Error("\u672A\u8BC6\u522B\u5BA2\u7FA4\u5206\u6790\u5BF9\u8C61");
  const extraQuery = { moduleInstanceId };
  (0, import_plugins10.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u83B7\u53D6\u53CC\u65B9\u5BA2\u7FA4\u8986\u76D6\u4EBA\u6570...", progress: 15 });
  const [currentCoverage, compareCoverage] = await Promise.all([
    paceDmpRequest(() => fetchDmp({ path: "/api/dmp/v2/analysis/coverage", form: { selectTagOptionSetDTO: JSON.stringify(currentDto), appCode }, csrfId: context.user.csrfId, extraQuery })),
    paceDmpRequest(() => fetchDmp({ path: "/api/dmp/v2/analysis/coverage", form: { selectTagOptionSetDTO: JSON.stringify(compareDto), appCode }, csrfId: context.user.csrfId, extraQuery }))
  ]);
  const portraitSections = await mapWithConcurrency(tags.map(record2), 4, async (tag, index) => {
    (0, import_plugins10.updateActionStatus)({ phase: "running", message: `\u6B63\u5728\u83B7\u53D6\u5BA2\u7FA4\u6807\u7B7E\uFF1A${text(tag.tagName || tag.tagId)}`, progress: 25 + Math.round(index / tags.length * 58) });
    const common = { appCode, needUnknown: !perspective.noNeedUnknown, tagId: tag.tagId };
    const [current, compare] = await Promise.all([
      paceDmpRequest(() => fetchDmp({ path: "/api/dmp/insight/tag/chart", payload: { ...common, selectTagOptionSetDTO: currentDto }, csrfId: context.user.csrfId, extraQuery })),
      paceDmpRequest(() => fetchDmp({ path: "/api/dmp/insight/tag/chart", payload: { ...common, selectTagOptionSetDTO: compareDto }, csrfId: context.user.csrfId, extraQuery }))
    ]);
    const rows = mergeCompeteAudienceRows(chartRows2(current), chartRows2(compare));
    return { title: text(tag.tagName || tag.tagId), rows: [COMPETE_AUDIENCE_HEADERS, ...rows], dataRowCount: rows.length };
  });
  const currentCoverageValue = record2(record2(record2(currentCoverage).data).result).coverage;
  const compareCoverageValue = record2(record2(record2(compareCoverage).data).result).coverage;
  const currentEntity = entities[0];
  const compareEntities = entities.slice(1);
  const mode3 = text(context.data.mode || (text(state.competitionType) === "2" ? "\u7ADE\u4E89\u5546\u54C1\u5206\u6790" : "\u7ADE\u4E89\u5E97\u94FA\u5206\u6790"));
  const isProduct = text(state.competitionType) === "2";
  const primaryPortraitLabel = isProduct ? "\u672C\u54C1\u753B\u50CF" : "\u672C\u5E97\u753B\u50CF";
  const comparePortraitLabel = isProduct ? "\u7ADE\u54C1\u753B\u50CF" : "\u7ADE\u5E97\u753B\u50CF";
  const compareName = compareEntities.map((entity2) => entity2.name || entity2.label).filter(Boolean).join("\u3001") || compareEntities[0]?.label || (isProduct ? "\u7ADE\u54C1" : "\u7ADE\u5E97");
  const structureRows = buildCompeteCrowdStructureRows(crowdIndicators, entities);
  const sections = [
    ...structureRows.length > 1 ? [{ title: "\u65B0\u8001\u5BA2\u7ED3\u6784", rows: structureRows, dataRowCount: structureRows.length - 1 }] : [],
    ...portraitSections
  ];
  const coverageFallback = insight.coverage ?? perspective.coverage;
  const coverageCompareFallback = insight.coverageCompare ?? perspective.coverageCompare;
  return {
    kind: "compete",
    title: "\u8FBE\u6469\u76D8\u5BA2\u7FA4\u5206\u6790",
    fileName: competeFileName(state, entities, "\u5BA2\u7FA4\u5206\u6790"),
    outputPath: competeOutputPath(currentEntity?.name),
    summary: [
      [primaryPortraitLabel, currentEntity?.name || currentEntity?.label || (isProduct ? "\u672C\u54C1" : "\u672C\u5E97")],
      [`${primaryPortraitLabel}\u8986\u76D6\u4EBA\u6570`, formatCount(currentCoverageValue ?? coverageFallback)],
      [comparePortraitLabel, compareName],
      [`${comparePortraitLabel}\u8986\u76D6\u4EBA\u6570`, formatCount(compareCoverageValue ?? coverageCompareFallback)],
      ["\u5206\u6790\u6A21\u5F0F", mode3],
      ...dateSummary(state),
      ["\u5BFC\u51FA\u65F6\u95F4", (/* @__PURE__ */ new Date()).toLocaleString("zh-CN", { hour12: false })]
    ],
    sections,
    count: reportCount(sections),
    datasetKey: context.datasetKey,
    contextSignature: dmpContextSignature(context)
  };
}
function report2(context, state, entities, sections) {
  const tab = text(context.data.tab || "\u7ADE\u4E89\u5206\u6790");
  const mode3 = text(context.data.mode || (text(state.competitionType) === "2" ? "\u7ADE\u4E89\u5546\u54C1\u5206\u6790" : "\u7ADE\u4E89\u5E97\u94FA\u5206\u6790"));
  const primary = entities[0]?.name || "\u5206\u6790\u5BF9\u8C61";
  return {
    kind: "compete",
    title: tab === "\u5BA2\u7FA4\u5206\u6790" ? "\u8FBE\u6469\u76D8\u5BA2\u7FA4\u5206\u6790" : `\u8FBE\u6469\u76D8${tab}\u5BFC\u51FA`,
    fileName: competeFileName(state, entities, tab),
    outputPath: competeOutputPath(primary),
    summary: [
      ["\u5206\u6790\u6A21\u5757", tab],
      ["\u5206\u6790\u6A21\u5F0F", mode3],
      ...dateSummary(state),
      ...buildCompeteObjectSummary(entities, context.data.objects),
      ["\u5BFC\u51FA\u65F6\u95F4", (/* @__PURE__ */ new Date()).toLocaleString("zh-CN", { hour12: false })]
    ],
    sections,
    count: reportCount(sections),
    datasetKey: context.datasetKey,
    contextSignature: dmpContextSignature(context)
  };
}
async function collectCompeteReport(context, selection) {
  const tab = selection.tab;
  if (text(context.data.tab) !== tab) throw new Error(`${tab}\u9875\u9762\u4E0A\u4E0B\u6587\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210`);
  if (tab === "\u5BA2\u7FA4\u5206\u6790") return collectCrowd(context);
  if (tab === "\u6D41\u91CF\u5206\u6790") return collectFlow(context);
  return collectBase(context);
}

// packages/tx/dmp/compete/action-handler.ts
function contextChangedError() {
  const error = new Error("\u9875\u9762\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u5BFC\u51FA\u3002");
  error.code = "DMP_CONTEXT_CHANGED";
  return error;
}
function runDmpCompeteExport(context) {
  const payload = record2(context.payload);
  const targetTab = text(payload.tab);
  const requestedDatasetKey = text(payload.datasetKey);
  return runDmpExportAction(context, "compete", async (current) => {
    if (requestedDatasetKey && requestedDatasetKey !== current.datasetKey) throw contextChangedError();
    if (!DMP_COMPETE_TABS.includes(targetTab)) {
      throw new Error("\u672A\u8BC6\u522B\u8981\u5BFC\u51FA\u7684\u7ADE\u4E89\u5206\u6790\u7C7B\u578B\uFF0C\u8BF7\u5237\u65B0 SidePanel \u540E\u91CD\u8BD5\u3002");
    }
    if (text(current.data.tab) !== targetTab) {
      (0, import_plugins11.updateActionStatus)({ phase: "running", message: `\u6B63\u5728\u6253\u5F00${targetTab}...`, progress: 10 });
    }
    const selected = await selectDmpCompeteTab(current, targetTab);
    return collectCompeteReport(selected, { tab: targetTab });
  });
}

// packages/tx/dmp/compete/match.ts
function matchDmpCompete(context) {
  return isDmpCompeteUrl(context.url);
}

// packages/tx/dmp/compete/index.ts
async function extractCompete(context) {
  const probe2 = normalizeDmpProbe(await context.eval(DMP_PAGE_PROBE_JS));
  if (!probe2 || probe2.kind !== "compete" || !probe2.available) return null;
  return { data: probe2, viewModel: buildDmpViewModel(probe2) };
}
var dmpCompetePage = {
  id: "dmp:compete",
  match: matchDmpCompete,
  actions: { "dmp.compete.export": runDmpCompeteExport },
  observations: () => DMP_CONTEXT_OBSERVATIONS,
  observe: (context) => observeDmpContext(context, extractCompete),
  async extract(context) {
    return trackDmpResult(context, await extractCompete(context));
  }
};

// packages/tx/dmp/compete-detect/action-handler.ts
var import_plugins13 = require("@dabi/plugins");

// packages/tx/dmp/compete-detect/normalize.ts
var CATEGORIES = ["all", "bidding", "star", "segment", "keyword"];
var SHOP_CATEGORIES = ["all", "bidding", "star", "keyword"];
var ITEM_CATEGORIES = CATEGORIES;
var EXPORT_CATEGORIES = ["all"];
function firstDefined(...values2) {
  return values2.find((value) => value !== void 0 && value !== null && value !== "");
}
function normalizedRecallMethod(value, labels) {
  const method = text(value);
  if (CATEGORIES.includes(method)) return method;
  return labels[method] === "\u7EC6\u5206\u5E02\u573A" ? "segment" : method;
}
function row(value, labels) {
  const source = record2(value);
  const info = record2(source.competitorInfo);
  const recallMethod = normalizedRecallMethod(source.recallMethod, labels);
  return {
    competitorId: text(source.competitorId),
    shopId: text(firstDefined(info.shop_id, source.competitorId, source.id)),
    shopName: text(firstDefined(source.competitorName, info.shop_name)),
    itemId: text(info.item_id),
    itemName: text(info.item_name),
    recallMethod,
    recallMethodLabel: text(firstDefined(labels[text(source.recallMethod)], labels[recallMethod])),
    competitiveScore: source.competitiveScore
  };
}
function lists(value, labels) {
  const source = record2(value);
  return Object.fromEntries(CATEGORIES.map((category) => [category, array(source[category]).map((item) => row(item, labels))]));
}
function mode(competitionType, isItem) {
  return competitionType === "2" || isItem === true ? "item" : "shop";
}
function periodLabel(period) {
  if (/^\d+$/.test(period)) return `\u8FD1${period}\u5929`;
  return period || "\u5F53\u524D\u5468\u671F";
}
function dmpCompeteDetectFingerprint(value) {
  let hash3 = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash3 ^= value.charCodeAt(index);
    hash3 = Math.imul(hash3, 16777619);
  }
  return (hash3 >>> 0).toString(36);
}
function normalizeDmpCompeteDetectProbe(value) {
  const raw = record2(value);
  const route = text(raw.route);
  if (route !== "/compete/compete-detect") return null;
  const shopId = text(raw.shopId);
  const shopName = text(raw.shopName);
  const competitionType = text(raw.competitionType);
  const isItem = typeof raw.isItem === "boolean" ? raw.isItem : null;
  const currentMode = mode(competitionType, isItem);
  const modeCategories = currentMode === "item" ? ITEM_CATEGORIES : SHOP_CATEGORIES;
  const exportCategories = EXPORT_CATEGORIES;
  const rawRecallLabels = record2(raw.recallLabels);
  const recallLabels = Object.fromEntries(Object.entries(rawRecallLabels).map(([key, label]) => [key, text(label)]));
  const normalizedLists = lists(raw.lists, recallLabels);
  const counts2 = Object.fromEntries(CATEGORIES.map((category) => [category, normalizedLists[category].length]));
  const entityId = text(raw.entityId);
  const period = text(raw.period);
  const currentRecallMethod = text(raw.currentRecallMethod);
  const bound = record2(raw.bound);
  const allBound = exportCategories.every((category) => bound[category] === true);
  const modeReady = currentMode === "shop" && competitionType === "1" && isItem === false || currentMode === "item" && competitionType === "2" && isItem === true && Boolean(entityId);
  const exportLists = Object.fromEntries(exportCategories.map((category) => [category, normalizedLists[category]]));
  const dataSignature = stableString(exportLists);
  const datasetKey = stableString({
    route,
    shopId,
    shopName,
    competitionType,
    isItem,
    mode: currentMode,
    entityId,
    period,
    currentRecallMethod,
    recallLabels,
    counts: Object.fromEntries(exportCategories.map((category) => [category, counts2[category]])),
    dataDigest: dmpCompeteDetectFingerprint(dataSignature)
  });
  let state = "ready";
  let message = "";
  if (raw.ok !== true) {
    state = "error";
    message = "\u9875\u9762\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
  } else if (raw.runtimeReady !== true || raw.detectFrameReady !== true || raw.tableFrameReady !== true || !shopId || !shopName || !period || !modeReady || !modeCategories.includes(currentRecallMethod) || !allBound) {
    state = "loading";
    message = `${currentMode === "item" ? "\u7ADE\u4E89\u5546\u54C1" : "\u7ADE\u4E89\u5E97\u94FA"}\u6570\u636E\u6B63\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002`;
  } else if (exportCategories.every((category) => counts2[category] === 0)) {
    state = "empty";
    message = `\u5F53\u524D\u5206\u6790\u5468\u671F\u6CA1\u6709\u7ADE\u4E89${currentMode === "item" ? "\u5546\u54C1" : "\u5E97\u94FA"}\u6570\u636E\u3002`;
  }
  return {
    kind: "compete-detect",
    url: text(raw.url),
    title: text(raw.title) || "\u7ADE\u4E89\u5173\u7CFB\u63A2\u6D4B",
    route,
    state,
    message,
    mode: currentMode,
    shopId,
    shopName,
    competitionType,
    isItem,
    entityId,
    period,
    periodLabel: periodLabel(period),
    currentRecallMethod,
    recallLabels,
    lists: normalizedLists,
    counts: counts2,
    datasetKey,
    dataSignature
  };
}
function formatDmpCompeteDetectScore(value) {
  if (value == null || value === "") return "\u2014";
  const numeric7 = typeof value === "number" ? value : Number(String(value).replace(/%/g, ""));
  if (!Number.isFinite(numeric7)) return text(value) || "\u2014";
  const percent4 = Math.abs(numeric7) <= 1 ? numeric7 * 100 : numeric7;
  return `${percent4.toFixed(1)}%`;
}
function dmpCompeteDetectRecallLabel(value, labels = {}) {
  const method = text(value);
  return labels[method] || { all: "\u5168\u90E8", bidding: "\u5E7F\u544A\u7ADE\u4EF7", star: "\u884C\u4E1A\u660E\u661F", segment: "\u7EC6\u5206\u5E02\u573A", keyword: "\u5173\u952E\u8BCD" }[method] || method || "\u2014";
}

// packages/tx/dmp/compete-detect/page-scripts.ts
function buildDmpCompeteDetectModeSelectScript(mode3) {
  const target = JSON.stringify(mode3 === "item" ? "\u63A2\u6D4B\u7ADE\u4E89\u5546\u54C1" : "\u63A2\u6D4B\u7ADE\u4E89\u5E97\u94FA").replace(/</g, "\\u003c");
  return `(function(target){
    function text(value){ return value == null ? '' : String(value).replace(/\\s+/g, ' ').trim(); }
    function visible(node){ if (!node || !node.getClientRects || !node.getClientRects().length) return false; var style=getComputedStyle(node); return style.display!=='none' && style.visibility!=='hidden'; }
    function interactive(node){
      if (!node || !node.matches) return false;
      return node.matches('a,button,label,input,[role="tab"],[role="radio"],[mx-click],[mx-tap],[data-value]');
    }
    var allowed=['\u63A2\u6D4B\u7ADE\u4E89\u5E97\u94FA','\u63A2\u6D4B\u7ADE\u4E89\u5546\u54C1'];
    if (allowed.indexOf(target)<0) return {ok:false,message:'\u4E0D\u652F\u6301\u7684\u63A2\u6D4B\u5BF9\u8C61'};
    var candidates=Array.from(document.querySelectorAll('a,button,label,input,[role="tab"],[role="radio"],[mx-click],[mx-tap],[data-value],span,div')).filter(function(node){
      var label=node.tagName==='INPUT' ? (node.labels&&node.labels[0]&&node.labels[0].textContent) : node.textContent;
      return visible(node) && text(label)===target;
    });
    candidates.sort(function(left,right){
      function score(node){ return (interactive(node)?0:10)+(node.children?node.children.length:0); }
      return score(left)-score(right);
    });
    var node=candidates[0];
    if (!node) return {ok:false,message:'\u9875\u9762\u4E0A\u6CA1\u6709\u627E\u5230\u201C'+target+'\u201D'};
    var clickable=node;
    while (clickable && clickable!==document.body && !interactive(clickable)) clickable=clickable.parentElement;
    if (!clickable || clickable===document.body) clickable=node;
    var input=clickable.tagName==='LABEL' && clickable.querySelector ? clickable.querySelector('input') : null;
    if (input && visible(input) && typeof input.click==='function') clickable=input;
    if (typeof clickable.click!=='function') return {ok:false,message:'\u201C'+target+'\u201D\u4E0D\u53EF\u70B9\u51FB'};
    clickable.click();
    return {ok:true};
  })(${target})`;
}

// packages/tx/dmp/compete-detect/probe.ts
var DMP_COMPETE_DETECT_PROBE_JS = `(function(){
  function clone(value){ try { return JSON.parse(JSON.stringify(value)); } catch (_) { return null; } }
  function route(){ var raw=String(location.hash||'').replace(/^#!/,'').replace(/^#/,''); return (raw.split('?')[0]||'/').replace(/\\/+$/,'')||'/'; }
  function runtime(){
    try {
      var cache=(window.seajs&&window.seajs.cache)||{};
      var key=Object.keys(cache).find(function(item){ return /magix\\.js(?:\\?|$)/.test(item); });
      var magix=key&&cache[key]&&cache[key].exports;
      return magix&&magix.Vframe&&magix.Vframe.all ? { ready:true, frames:magix.Vframe.all()||{} } : { ready:false, frames:{} };
    } catch (_) { return { ready:false, frames:{} }; }
  }
  function state(vf){ return (vf&&vf.$v&&vf.$v.updater&&vf.$v.updater.$d)||{}; }
  function byPath(items,pattern){ return Object.values(items).find(function(vf){ return pattern.test(String(vf&&vf.path||'')); }); }
  function has(source,key){ return !!source&&typeof source==='object'&&Object.prototype.hasOwnProperty.call(source,key); }
  function pickRow(value){
    var row=value&&typeof value==='object'?value:{};
    var info=row.competitorInfo&&typeof row.competitorInfo==='object'?row.competitorInfo:{};
    var out={ competitorInfo:{} };
    ['id','competitorId','competitorName','recallMethod','competitiveScore'].forEach(function(key){ if(has(row,key)) out[key]=clone(row[key]); });
    ['shop_id','shop_name','item_id','item_name'].forEach(function(key){ if(has(info,key)) out.competitorInfo[key]=clone(info[key]); });
    return out;
  }
  function rows(value){ return Array.isArray(value)?value.map(pickRow):[]; }
  try {
    var currentRoute=route();
    var pageRuntime=runtime();
    var frames=pageRuntime.frames;
    var detectFrame=byPath(frames,/compete-detect\\/detect-result(?:\\?|$)/);
    var tableFrame=byPath(frames,/compete-detect\\/detect-result-table(?:\\?|$)/);
    var detect=state(detectFrame);
    var table=state(tableFrame);
    var main=state(frames.main_app);
    var user=main.user&&typeof main.user==='object'?main.user:{};
    var loginUser=user.loginUser&&typeof user.loginUser==='object'?user.loginUser:{};
    var source=detect.detectData&&typeof detect.detectData==='object'?detect.detectData:(detect.data&&typeof detect.data==='object'?detect.data:{});
    var recallMap=source.recallMethodMap&&typeof source.recallMethodMap==='object'?source.recallMethodMap:{};
    var tabs=Array.isArray(table.tabs)?table.tabs:[];
    var segmentTab=tabs.find(function(tab){ return tab&&String(tab.name||'')==='\u7EC6\u5206\u5E02\u573A'; });
    var segmentCode=segmentTab&&segmentTab.code?String(segmentTab.code):Object.keys(recallMap).find(function(key){ return !['all','bidding','star','keyword'].includes(key); })||'segment';
    var recallLabels={ all:'\u5168\u90E8', bidding:'\u5E7F\u544A\u7ADE\u4EF7', star:'\u884C\u4E1A\u660E\u661F', keyword:'\u5173\u952E\u8BCD' };
    tabs.forEach(function(tab){ if(tab&&has(tab,'code')&&has(tab,'name')) recallLabels[String(tab.code)]=String(tab.name); });
    recallLabels[segmentCode]=recallLabels[segmentCode]||'\u7EC6\u5206\u5E02\u573A';
    function categoryKey(value){ var key=String(value||''); return key===segmentCode?'segment':key; }
    return {
      ok:true,
      url:location.href,
      title:document.title,
      route:currentRoute,
      runtimeReady:pageRuntime.ready,
      detectFrameReady:!!detectFrame,
      tableFrameReady:!!tableFrame,
      shopId:has(loginUser,'shopId')?clone(loginUser.shopId):'',
      shopName:has(loginUser,'nickname')?clone(loginUser.nickname):'',
      competitionType:has(detect,'competitionType')?clone(detect.competitionType):'',
      isItem:has(detect,'isItem')?clone(detect.isItem):null,
      entityId:has(detect,'entityId')?clone(detect.entityId):'',
      period:has(detect,'period')?clone(detect.period):'',
      currentRecallMethod:has(table,'recallMethod')?categoryKey(table.recallMethod):'',
      recallLabels:recallLabels,
      bound:{
        all:Array.isArray(source.all),
        bidding:Array.isArray(recallMap.bidding),
        star:Array.isArray(recallMap.star),
        segment:Array.isArray(recallMap[segmentCode]),
        keyword:Array.isArray(recallMap.keyword)
      },
      lists:{
        all:rows(source.all),
        bidding:rows(recallMap.bidding),
        star:rows(recallMap.star),
        segment:rows(recallMap[segmentCode]),
        keyword:rows(recallMap.keyword)
      }
    };
  } catch(error){
    return { ok:false, url:location.href, title:document.title, route:route(), error:error&&error.message?error.message:String(error) };
  }
})()`;

// packages/tx/dmp/compete-detect/indicator.ts
var import_plugins12 = require("@dabi/plugins");
var DMP_COMPETE_DETECT_INDICATOR_SERVICE = "dmp-advgateway_api_competition_detection_indicator_get";
var DMP_COMPETE_DETECT_INDICATOR_METHOD = "GET";
var DMP_COMPETE_DETECT_INDICATOR_PATH = "/api/competition/detection/indicator";
var DMP_COMPETE_DETECT_INDICATOR_PROJECT = "dmp-advgateway";
var DMP_COMPETE_DETECT_INDICATOR_DETAIL_MODULE = "dmp-new/views/pages/compete/compete-detect/detect-result-detail";
var DMP_COMPETE_DETECT_INDICATOR_WAIT_MIN_MS = 1500;
var DMP_COMPETE_DETECT_INDICATOR_WAIT_MAX_MS = 3e3;
var DMP_COMPETE_DETECT_INDICATOR_FINGERPRINT = [
  DMP_COMPETE_DETECT_INDICATOR_SERVICE,
  DMP_COMPETE_DETECT_INDICATOR_METHOD,
  DMP_COMPETE_DETECT_INDICATOR_PATH,
  DMP_COMPETE_DETECT_INDICATOR_PROJECT,
  DMP_COMPETE_DETECT_INDICATOR_DETAIL_MODULE
].join("|");
function json(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
function buildDmpCompeteDetectIndicatorPreflightScript() {
  return `(function(serviceName,method,path,projectName,detailModule){
    function asList(value){ return Array.isArray(value)?value:(value&&Array.isArray(value.default)?value.default:[]); }
    function fail(){ return {ok:false,serviceName:'',method:'',path:'',projectName:'',detailUsesService:false,fingerprint:''}; }
    try {
      var loader=window.seajs;
      if(!loader||typeof loader.use!=='function') return Promise.resolve(fail());
      return new Promise(function(resolve){
        loader.use(['dmp-new/services/models',detailModule],function(modelsModule,detailViewModule){
          try {
            var service=asList(modelsModule).find(function(item){ return item&&String(item.name||'')===serviceName; });
            var detailView=detailViewModule&&detailViewModule.default?detailViewModule.default:detailViewModule;
            var render=detailView&&detailView.prototype&&detailView.prototype.render;
            var detailSource=typeof render==='function'?Function.prototype.toString.call(render):'';
            var actualName=service?String(service.name||''):'';
            var actualMethod=service?String(service.method||'').toUpperCase():'';
            var actualPath=service?String(service.url||''):'';
            var actualProject=service?String(service.projectName||''):'';
            var detailUsesService=detailSource.indexOf(serviceName)>=0;
            var fingerprint=[actualName,actualMethod,actualPath,actualProject,detailModule].join('|');
            resolve({
              ok:!!service&&detailUsesService&&actualName===serviceName&&actualMethod===method&&actualPath===path&&actualProject===projectName,
              serviceName:actualName,
              method:actualMethod,
              path:actualPath,
              projectName:actualProject,
              detailUsesService:detailUsesService,
              fingerprint:fingerprint
            });
          } catch (_) { resolve(fail()); }
        });
      });
    } catch (_) { return Promise.resolve(fail()); }
  })(${json(DMP_COMPETE_DETECT_INDICATOR_SERVICE)},${json(DMP_COMPETE_DETECT_INDICATOR_METHOD)},${json(DMP_COMPETE_DETECT_INDICATOR_PATH)},${json(DMP_COMPETE_DETECT_INDICATOR_PROJECT)},${json(DMP_COMPETE_DETECT_INDICATOR_DETAIL_MODULE)})`;
}
function requestExpectation(context, row3) {
  return {
    route: context.route,
    shopId: context.shopId,
    shopName: context.shopName,
    competitionType: context.competitionType,
    isItem: context.isItem,
    entityId: context.entityId,
    period: context.period,
    currentRecallMethod: context.currentRecallMethod,
    competitorId: row3.competitorId,
    competitorIds: context.lists.all.map((item) => item.competitorId)
  };
}
function buildDmpCompeteDetectIndicatorRequestScript(context, row3, expectedFingerprint) {
  return `(function(expected,expectedFingerprint,serviceName,method,path,projectName,detailModule){
    function own(source,key){ return !!source&&typeof source==='object'&&Object.prototype.hasOwnProperty.call(source,key); }
    function route(){ var raw=String(location.hash||'').replace(/^#!/,'').replace(/^#/,''); return (raw.split('?')[0]||'/').replace(/\\/+$/,'')||'/'; }
    function state(vf){ return (vf&&vf.$v&&vf.$v.updater&&vf.$v.updater.$d)||{}; }
    function byPath(items,pattern){ return Object.values(items).find(function(vf){ return pattern.test(String(vf&&vf.path||'')); }); }
    function moduleExports(cache,pattern){ var key=Object.keys(cache).find(function(item){ return pattern.test(String(item||'')); }); return key&&cache[key]&&cache[key].exports; }
    function asList(value){ return Array.isArray(value)?value:(value&&Array.isArray(value.default)?value.default:[]); }
    function failed(code){ return {ok:false,code:code||'REQUEST_FAILED'}; }
    try {
      var cache=(window.seajs&&window.seajs.cache)||{};
      var models=moduleExports(cache,/dmp-new\\/services\\/models(?:\\.js)?(?:\\?|$)/);
      var service=asList(models).find(function(item){ return item&&String(item.name||'')===serviceName; });
      var detailModuleExports=moduleExports(cache,/dmp-new\\/views\\/pages\\/compete\\/compete-detect\\/detect-result-detail(?:\\.js)?(?:\\?|$)/);
      var detailView=detailModuleExports&&detailModuleExports.default?detailModuleExports.default:detailModuleExports;
      var render=detailView&&detailView.prototype&&detailView.prototype.render;
      var actualName=service?String(service.name||''):'';
      var actualMethod=service?String(service.method||'').toUpperCase():'';
      var actualPath=service?String(service.url||''):'';
      var actualProject=service?String(service.projectName||''):'';
      var detailUsesService=typeof render==='function'&&Function.prototype.toString.call(render).indexOf(serviceName)>=0;
      var actualFingerprint=[actualName,actualMethod,actualPath,actualProject,detailModule].join('|');
      if(!service||!detailUsesService||actualFingerprint!==expectedFingerprint||actualName!==serviceName||actualMethod!==method||actualPath!==path||actualProject!==projectName) return Promise.resolve(failed('SERVICE_CHANGED'));
      var magix=moduleExports(cache,/magix\\.js(?:\\?|$)/);
      var frames=magix&&magix.Vframe&&magix.Vframe.all?magix.Vframe.all()||{}:{};
      var detectFrame=byPath(frames,/compete-detect\\/detect-result(?:\\?|$)/);
      var tableFrame=byPath(frames,/compete-detect\\/detect-result-table(?:\\?|$)/);
      var detect=state(detectFrame);
      var table=state(tableFrame);
      var main=state(frames.main_app);
      var loginUser=main.user&&main.user.loginUser&&typeof main.user.loginUser==='object'?main.user.loginUser:{};
      var source=detect.detectData&&typeof detect.detectData==='object'?detect.detectData:(detect.data&&typeof detect.data==='object'?detect.data:{});
      var rows=Array.isArray(source.all)?source.all:[];
      var tabs=Array.isArray(table.tabs)?table.tabs:[];
      var segment=tabs.find(function(tab){ return tab&&String(tab.name||'')==='\u7EC6\u5206\u5E02\u573A'; });
      var currentRecallMethod=String(table.recallMethod||'');
      if(segment&&currentRecallMethod===String(segment.code||'')) currentRecallMethod='segment';
      var actualIds=rows.map(function(item){ return item&&item.competitorId!=null?String(item.competitorId):''; });
      if(route()!==expected.route
        || String(loginUser.shopId||'')!==expected.shopId
        || String(loginUser.nickname||'')!==expected.shopName
        || String(detect.competitionType||'')!==expected.competitionType
        || Boolean(detect.isItem)!==expected.isItem
        || String(detect.entityId||'')!==expected.entityId
        || String(detect.period||'')!==expected.period
        || currentRecallMethod!==expected.currentRecallMethod
        || JSON.stringify(actualIds)!==JSON.stringify(expected.competitorIds)) return Promise.resolve(failed('CONTEXT_CHANGED'));
      var row=rows.find(function(item){ return item&&String(item.competitorId||'')===expected.competitorId; });
      var view=detectFrame&&detectFrame.$v;
      if(!row||!view||typeof view.req!=='function') return Promise.resolve(failed('CONTEXT_CHANGED'));
      var bizCode=row.bizCode!=null?row.bizCode:detect.bizCode;
      if(bizCode==null||bizCode==='') return Promise.resolve(failed('CONTEXT_CHANGED'));
      return Promise.resolve(view.req({
        api:serviceName,
        urlParams:{bizCode:bizCode},
        params:{
          entityId:row.entityId!=null?row.entityId:detect.entityId,
          competitionType:row.competitionType!=null?row.competitionType:detect.competitionType,
          competitorIds:[row.competitorId],
          period:detect.period
        }
      })).then(function(response){
        var data=response&&typeof response==='object'?response:{};
        return {
          ok:own(data,'click')&&own(data,'alipayCnt'),
          code:own(data,'click')&&own(data,'alipayCnt')?'':'RESPONSE_INCOMPLETE',
          competitorId:expected.competitorId,
          click:own(data,'click')?data.click:null,
          alipayCnt:own(data,'alipayCnt')?data.alipayCnt:null,
          hasClick:own(data,'click'),
          hasAlipayCnt:own(data,'alipayCnt'),
          serviceFingerprint:actualFingerprint
        };
      },function(){ return failed('REQUEST_FAILED'); });
    } catch (_) { return Promise.resolve(failed('REQUEST_FAILED')); }
  })(${json(requestExpectation(context, row3))},${json(expectedFingerprint)},${json(DMP_COMPETE_DETECT_INDICATOR_SERVICE)},${json(DMP_COMPETE_DETECT_INDICATOR_METHOD)},${json(DMP_COMPETE_DETECT_INDICATOR_PATH)},${json(DMP_COMPETE_DETECT_INDICATOR_PROJECT)},${json(DMP_COMPETE_DETECT_INDICATOR_DETAIL_MODULE)})`;
}
async function inspectDmpCompeteDetectIndicatorService() {
  const raw = record2(await import_plugins12.browser.eval(buildDmpCompeteDetectIndicatorPreflightScript(), { timeoutMs: 1e4 }));
  return {
    ok: raw.ok === true,
    serviceName: text(raw.serviceName),
    method: text(raw.method),
    path: text(raw.path),
    projectName: text(raw.projectName),
    detailUsesService: raw.detailUsesService === true,
    fingerprint: text(raw.fingerprint)
  };
}
async function readDmpCompeteDetectIndicator(context, row3, expectedFingerprint) {
  const raw = record2(await import_plugins12.browser.eval(
    buildDmpCompeteDetectIndicatorRequestScript(context, row3, expectedFingerprint),
    { timeoutMs: 3e4 }
  ));
  const code = text(raw.code);
  if (raw.ok !== true || raw.hasClick !== true || raw.hasAlipayCnt !== true || text(raw.competitorId) !== row3.competitorId || text(raw.serviceFingerprint) !== expectedFingerprint || raw.click == null || raw.click === "" || raw.alipayCnt == null || raw.alipayCnt === "") {
    const error = new Error("\u7ADE\u4E89\u6570\u636E\u8865\u5145\u6307\u6807\u8BFB\u53D6\u5931\u8D25\u3002");
    error.code = code || "DMP_COMPETE_DETECT_INDICATOR_FAILED";
    throw error;
  }
  return { competitorId: row3.competitorId, click: raw.click, alipayCnt: raw.alipayCnt };
}
function nextDmpCompeteDetectIndicatorDelayMs(random = Math.random, previous = null) {
  const sample = Math.min(1, Math.max(0, random()));
  let duration = DMP_COMPETE_DETECT_INDICATOR_WAIT_MIN_MS + Math.floor(sample * (DMP_COMPETE_DETECT_INDICATOR_WAIT_MAX_MS - DMP_COMPETE_DETECT_INDICATOR_WAIT_MIN_MS + 1));
  if (duration > DMP_COMPETE_DETECT_INDICATOR_WAIT_MAX_MS) duration = DMP_COMPETE_DETECT_INDICATOR_WAIT_MAX_MS;
  if (previous != null && duration === previous) {
    duration = duration === DMP_COMPETE_DETECT_INDICATOR_WAIT_MAX_MS ? DMP_COMPETE_DETECT_INDICATOR_WAIT_MIN_MS : duration + 1;
  }
  return duration;
}

// packages/tx/dmp/compete-detect/types.ts
var DMP_COMPETE_DETECT_SHOP_CATEGORIES = [
  { key: "all", title: "\u7ADE\u5E97\u6570\u636E", recallMethod: "all" }
];
var DMP_COMPETE_DETECT_ITEM_CATEGORIES = [
  { key: "all", title: "\u7ADE\u54C1\u6570\u636E", recallMethod: "all" }
];
var DMP_COMPETE_DETECT_INITIAL_PROGRESS = 8;
var DMP_COMPETE_DETECT_DATA_PROGRESS_MAX = 92;
var DMP_COMPETE_DETECT_SHOP_ROW_LIMIT = 50;
var DMP_COMPETE_DETECT_ITEM_ROW_LIMIT = 80;

// packages/tx/dmp/compete-detect/action-handler.ts
function dmpCompeteDetectOutputPath(shopName) {
  return `\u8FBE\u6469\u76D8/${safeFilePart(shopName, "\u5F53\u524D\u5E97\u94FA")}/\u7ADE\u4E89\u5173\u7CFB\u63A2\u6D4B`;
}
function actionError2(message, code) {
  const error = new Error(message);
  error.code = code;
  return error;
}
function errorCode3(error) {
  return error && typeof error === "object" && typeof error.code === "string" ? String(error.code) : "DMP_COMPETE_DETECT_EXPORT_FAILED";
}
function categorySpec(value, mode3) {
  const categories = mode3 === "item" ? DMP_COMPETE_DETECT_ITEM_CATEGORIES : DMP_COMPETE_DETECT_SHOP_CATEGORIES;
  return categories.find((category) => category.key === text(value));
}
function exportTitle(context, categoryTitle) {
  return `${categoryTitle}-${context.periodLabel}`;
}
async function readCurrentDmpCompeteDetectContext() {
  const context = normalizeDmpCompeteDetectProbe(await import_plugins13.browser.eval(DMP_COMPETE_DETECT_PROBE_JS, { timeoutMs: 1e4 }));
  if (!context) throw actionError2("\u5F53\u524D\u9875\u9762\u4E0D\u662F\u7ADE\u4E89\u5173\u7CFB\u63A2\u6D4B\u3002", "DMP_CONTEXT_CHANGED");
  return context;
}
async function selectDmpCompeteDetectMode(mode3) {
  const selected = record2(await import_plugins13.browser.eval(buildDmpCompeteDetectModeSelectScript(mode3), { timeoutMs: 1e4 }));
  if (selected.ok !== true) {
    throw actionError2(text(selected.message) || `\u65E0\u6CD5\u6253\u5F00\u7ADE\u4E89${mode3 === "item" ? "\u5546\u54C1" : "\u5E97\u94FA"}\u6570\u636E\u3002`, "DMP_COMPETE_DETECT_SWITCH_FAILED");
  }
}
function sleep(durationMs) {
  return new Promise((resolve) => setTimeout(resolve, durationMs));
}
function indicatorColumns(context) {
  const prefix = /^\d+$/.test(context.period) ? `\u8FD1${context.period}\u65E5` : context.periodLabel;
  return { click: `${prefix}\u70B9\u51FB\u91CF`, alipayCnt: `${prefix}\u6210\u4EA4\u7B14\u6570` };
}
function indicatorFor(item, indicators) {
  const indicator = indicators.get(item.competitorId);
  if (!item.competitorId || !indicator) {
    throw actionError2("\u7ADE\u4E89\u6570\u636E\u7684\u70B9\u51FB\u91CF\u6216\u6210\u4EA4\u7B14\u6570\u4E0D\u5B8C\u6574\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002", "DMP_COMPETE_DETECT_INCOMPLETE");
  }
  return indicator;
}
function hasIndicatorValue(value) {
  return value !== null && value !== void 0 && value !== "";
}
function exportRows(context, category) {
  const rows = context.lists[category];
  const limit = context.mode === "shop" ? DMP_COMPETE_DETECT_SHOP_ROW_LIMIT : DMP_COMPETE_DETECT_ITEM_ROW_LIMIT;
  return rows.slice(0, limit);
}
function indicatorProgress(completed, total) {
  return DMP_COMPETE_DETECT_INITIAL_PROGRESS + Math.floor(completed / total * (DMP_COMPETE_DETECT_DATA_PROGRESS_MAX - DMP_COMPETE_DETECT_INITIAL_PROGRESS));
}
function shopExportRow(item, context, fallbackRecallMethod, indicator) {
  return {
    shopId: item.shopId,
    shopName: item.shopName,
    recallMethod: item.recallMethodLabel || dmpCompeteDetectRecallLabel(item.recallMethod || fallbackRecallMethod, context.recallLabels),
    competitiveScore: formatDmpCompeteDetectScore(item.competitiveScore),
    click: text(indicator.click),
    alipayCnt: text(indicator.alipayCnt)
  };
}
function itemExportRow(item, context, fallbackRecallMethod, indicator) {
  return {
    itemId: item.itemId,
    itemName: item.itemName,
    recallMethod: item.recallMethodLabel || dmpCompeteDetectRecallLabel(item.recallMethod || fallbackRecallMethod, context.recallLabels),
    competitiveScore: formatDmpCompeteDetectScore(item.competitiveScore),
    click: text(indicator.click),
    alipayCnt: text(indicator.alipayCnt)
  };
}
function buildDmpCompeteDetectCsvTable(context, category, indicators) {
  const spec = categorySpec(category, context.mode);
  const subject = context.mode === "item" ? "\u5546\u54C1" : "\u5E97\u94FA";
  if (!spec) throw actionError2(`\u672A\u8BC6\u522B\u8981\u5BFC\u51FA\u7684\u7ADE\u4E89${subject}\u7C7B\u578B\u3002`, "DMP_COMPETE_DETECT_CATEGORY_INVALID");
  const source = exportRows(context, category);
  const ids = /* @__PURE__ */ new Set();
  const rows = source.map((item) => {
    const id = context.mode === "item" ? item.itemId : item.shopId;
    const name = context.mode === "item" ? item.itemName : item.shopName;
    if (!id || !name) {
      throw actionError2(`\u7ADE\u4E89${subject}\u6570\u636E\u7F3A\u5C11\u7A33\u5B9A${subject}\u8EAB\u4EFD\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002`, "DMP_COMPETE_DETECT_INCOMPLETE");
    }
    ids.add(id);
    const indicator = indicatorFor(item, indicators);
    return context.mode === "item" ? itemExportRow(item, context, spec.recallMethod, indicator) : shopExportRow(item, context, spec.recallMethod, indicator);
  });
  if (ids.size !== source.length) {
    throw actionError2(`\u7ADE\u4E89${subject}\u6570\u636E\u53BB\u91CD\u540E\u6570\u91CF\u4E0D\u5B8C\u6574\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002`, "DMP_COMPETE_DETECT_INCOMPLETE");
  }
  const period = safeFilePart(context.periodLabel, "\u5F53\u524D\u5468\u671F");
  const metricHeaders = indicatorColumns(context);
  return {
    fileName: `${spec.title}-${period}`,
    columns: context.mode === "item" ? [
      { key: "itemId", header: "\u7ADE\u4E89\u5546\u54C1ID", format: "text" },
      { key: "itemName", header: "\u7ADE\u4E89\u5546\u54C1\u540D\u79F0", format: "text" },
      { key: "recallMethod", header: "\u7ADE\u4E89\u63A2\u6D4B\u7C7B\u578B", format: "text" },
      { key: "competitiveScore", header: "\u7ADE\u4E89\u6FC0\u70C8\u5EA6", format: "text" },
      { key: "click", header: metricHeaders.click, format: "text" },
      { key: "alipayCnt", header: metricHeaders.alipayCnt, format: "text" }
    ] : [
      { key: "shopId", header: "\u7ADE\u4E89\u5E97\u94FAID", format: "text" },
      { key: "shopName", header: "\u7ADE\u4E89\u5E97\u94FA\u540D\u79F0", format: "text" },
      { key: "recallMethod", header: "\u7ADE\u4E89\u63A2\u6D4B\u7C7B\u578B", format: "text" },
      { key: "competitiveScore", header: "\u7ADE\u4E89\u6FC0\u70C8\u5EA6", format: "text" },
      { key: "click", header: metricHeaders.click, format: "text" },
      { key: "alipayCnt", header: metricHeaders.alipayCnt, format: "text" }
    ],
    rows
  };
}
function assertIndicatorService(service, expectedFingerprint) {
  if (!service.ok || !service.detailUsesService || service.fingerprint !== DMP_COMPETE_DETECT_INDICATOR_FINGERPRINT || expectedFingerprint != null && service.fingerprint !== expectedFingerprint) {
    throw actionError2("\u9875\u9762\u7684\u6570\u636E\u8BFB\u53D6\u65B9\u5F0F\u5DF2\u7ECF\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u786E\u8BA4\u540E\u518D\u5BFC\u51FA\u3002", "DMP_COMPETE_DETECT_SERVICE_CHANGED");
  }
}
function assertSameContext(expected, latest) {
  if (latest.state !== expected.state || latest.route !== expected.route || latest.shopId !== expected.shopId || latest.shopName !== expected.shopName || latest.mode !== expected.mode || latest.competitionType !== expected.competitionType || latest.isItem !== expected.isItem || latest.entityId !== expected.entityId || latest.period !== expected.period || latest.currentRecallMethod !== expected.currentRecallMethod || latest.datasetKey !== expected.datasetKey || latest.dataSignature !== expected.dataSignature) {
    throw actionError2("\u5E97\u94FA\u3001\u5206\u6790\u5468\u671F\u6216\u9875\u9762\u6570\u636E\u5DF2\u53D8\u5316\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002", "DMP_CONTEXT_CHANGED");
  }
}
function assertRequestedPage(payload, current) {
  if (current.route !== "/compete/compete-detect" || text(payload.shopId) && text(payload.shopId) !== current.shopId || text(payload.shopName) && text(payload.shopName) !== current.shopName || text(payload.period) && text(payload.period) !== current.period) {
    throw actionError2("\u5E97\u94FA\u6216\u5206\u6790\u5468\u671F\u5DF2\u7ECF\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u5BFC\u51FA\u3002", "DMP_CONTEXT_CHANGED");
  }
}
function assertRequestedTarget(payload, current) {
  assertRequestedPage(payload, current);
  if (text(payload.entityId) && text(payload.entityId) !== current.entityId || text(payload.currentRecallMethod) && text(payload.currentRecallMethod) !== current.currentRecallMethod || text(payload.targetDatasetKey) && text(payload.targetDatasetKey) !== current.datasetKey) {
    throw actionError2("\u63A2\u6D4B\u5BF9\u8C61\u3001\u7B5B\u9009\u6761\u4EF6\u6216\u9875\u9762\u6570\u636E\u5DF2\u7ECF\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u5BFC\u51FA\u3002", "DMP_CONTEXT_CHANGED");
  }
}
function isBound(context, mode3) {
  return context.mode === mode3 && (context.state === "ready" || context.state === "empty");
}
function sameBoundData(left, right) {
  return left.mode === right.mode && left.state === right.state && left.shopId === right.shopId && left.shopName === right.shopName && left.period === right.period && left.entityId === right.entityId && left.currentRecallMethod === right.currentRecallMethod && left.datasetKey === right.datasetKey && left.dataSignature === right.dataSignature;
}
async function waitForTargetContext(initial, targetMode, payload, options) {
  assertRequestedPage(payload, initial);
  const needsWait = !isBound(initial, targetMode);
  const targetPayload = initial.mode === targetMode ? payload : { ...payload, targetDatasetKey: "" };
  if (initial.mode !== targetMode) await options.selectMode(targetMode);
  if (!needsWait) {
    assertRequestedTarget(targetPayload, initial);
    return initial;
  }
  let latest = initial;
  for (let attempt = 0; attempt < options.maxPollAttempts; attempt += 1) {
    latest = await options.readContext();
    assertRequestedPage(payload, latest);
    if (latest.mode === targetMode && latest.state === "error") {
      throw actionError2(latest.message, "DMP_COMPETE_DETECT_READ_FAILED");
    }
    if (isBound(latest, targetMode)) {
      await options.sleep(options.settleMs);
      const confirmed = await options.readContext();
      assertRequestedPage(payload, confirmed);
      if (isBound(confirmed, targetMode) && sameBoundData(latest, confirmed)) {
        assertRequestedTarget(targetPayload, confirmed);
        return confirmed;
      }
      latest = confirmed;
    }
    if (attempt + 1 < options.maxPollAttempts) await options.sleep(options.pollIntervalMs);
  }
  if (targetMode === "item" && latest.mode === "item" && !latest.entityId) {
    throw actionError2("\u8BF7\u5148\u5728\u9875\u9762\u9009\u62E9\u672C\u5E97\u5546\u54C1\uFF0C\u518D\u91CD\u65B0\u4E0B\u8F7D\u7ADE\u54C1\u6570\u636E\u3002", "DMP_COMPETE_DETECT_ITEM_REQUIRED");
  }
  throw actionError2(`\u7ADE\u4E89${targetMode === "item" ? "\u5546\u54C1" : "\u5E97\u94FA"}\u6570\u636E\u4ECD\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002`, "DMP_COMPETE_DETECT_LOADING");
}
async function runDmpCompeteDetectExport(action, options = {}) {
  const runId = `dmp:compete-detect:${Date.now()}`;
  const readContext = options.readContext || readCurrentDmpCompeteDetectContext;
  const save = options.save || import_plugins13.saveCSV;
  const selectMode = options.selectMode || selectDmpCompeteDetectMode;
  const wait4 = options.sleep || sleep;
  const inspectIndicatorService = options.inspectIndicatorService || inspectDmpCompeteDetectIndicatorService;
  const readIndicator = options.readIndicator || readDmpCompeteDetectIndicator;
  const random = options.random || Math.random;
  try {
    const payload = record2(action.payload);
    const payloadMode = text(payload.mode) === "item" ? "item" : "shop";
    let spec = categorySpec(payload.category, payloadMode);
    if (!spec) throw actionError2("\u672A\u8BC6\u522B\u8981\u5BFC\u51FA\u7684\u7ADE\u4E89\u5BF9\u8C61\u7C7B\u578B\u3002", "DMP_COMPETE_DETECT_CATEGORY_INVALID");
    (0, import_plugins13.updateActionStatus)({
      phase: "running",
      message: `\u6B63\u5728\u83B7\u53D6${spec.title}\u3002`,
      progress: DMP_COMPETE_DETECT_INITIAL_PROGRESS
    });
    const initial = await readContext();
    if (initial.mode !== payloadMode) {
      (0, import_plugins13.updateActionStatus)({
        phase: "running",
        message: `\u6B63\u5728\u6253\u5F00\u7ADE\u4E89${payloadMode === "item" ? "\u5546\u54C1" : "\u5E97\u94FA"}\u6570\u636E\u3002`,
        progress: DMP_COMPETE_DETECT_INITIAL_PROGRESS
      });
    }
    const current = await waitForTargetContext(initial, payloadMode, payload, {
      readContext,
      selectMode,
      sleep: wait4,
      maxPollAttempts: options.maxPollAttempts || 60,
      pollIntervalMs: options.pollIntervalMs ?? 300,
      settleMs: options.settleMs ?? 1e3
    });
    spec = categorySpec(payload.category, current.mode);
    if (!spec) throw actionError2("\u5F53\u524D\u63A2\u6D4B\u5BF9\u8C61\u4E0D\u652F\u6301\u8FD9\u4EFD\u62A5\u8868\u3002", "DMP_COMPETE_DETECT_CATEGORY_INVALID");
    const title4 = exportTitle(current, spec.title);
    if (current.state === "empty" || current.counts[spec.key] === 0) {
      throw actionError2(`${title4}\u5F53\u524D\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u6570\u636E\u3002`, "DMP_NO_DATA");
    }
    const service = await inspectIndicatorService();
    assertIndicatorService(service);
    const indicators = /* @__PURE__ */ new Map();
    let previousDelay = null;
    const source = exportRows(current, spec.key);
    for (let index = 0; index < source.length; index += 1) {
      const row3 = source[index];
      if (!row3.competitorId || indicators.has(row3.competitorId)) {
        throw actionError2(`\u7ADE\u4E89${current.mode === "item" ? "\u5546\u54C1" : "\u5E97\u94FA"}\u6570\u636E\u7F3A\u5C11\u7A33\u5B9A\u8BF7\u6C42\u8EAB\u4EFD\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002`, "DMP_COMPETE_DETECT_INCOMPLETE");
      }
      let indicator;
      try {
        indicator = await readIndicator(current, row3, service.fingerprint);
        if (indicator.competitorId !== row3.competitorId || !hasIndicatorValue(indicator.click) || !hasIndicatorValue(indicator.alipayCnt)) {
          throw actionError2("\u7ADE\u4E89\u6570\u636E\u8865\u5145\u6307\u6807\u4E0D\u5B8C\u6574\u3002", "DMP_COMPETE_DETECT_INDICATOR_FAILED");
        }
      } catch (error) {
        const code = errorCode3(error);
        if (code === "SERVICE_CHANGED") {
          throw actionError2("\u9875\u9762\u7684\u6570\u636E\u8BFB\u53D6\u65B9\u5F0F\u5DF2\u7ECF\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u786E\u8BA4\u540E\u518D\u5BFC\u51FA\u3002", "DMP_COMPETE_DETECT_SERVICE_CHANGED");
        }
        if (code === "CONTEXT_CHANGED") {
          throw actionError2("\u5E97\u94FA\u3001\u5206\u6790\u5468\u671F\u6216\u9875\u9762\u6570\u636E\u5DF2\u53D8\u5316\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002", "DMP_CONTEXT_CHANGED");
        }
        throw actionError2(`\u7B2C ${index + 1} \u6761\u7ADE\u4E89\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002`, "DMP_COMPETE_DETECT_INDICATOR_FAILED");
      }
      indicators.set(row3.competitorId, indicator);
      (0, import_plugins13.updateActionStatus)({
        phase: "running",
        message: `\u6B63\u5728\u83B7\u53D6 ${index + 1}/${source.length} \u7684\u6570\u636E\u3002`,
        progress: indicatorProgress(index + 1, source.length)
      });
      if (index + 1 < source.length) {
        previousDelay = nextDmpCompeteDetectIndicatorDelayMs(random, previousDelay);
        await wait4(previousDelay);
      }
    }
    if (indicators.size !== source.length) {
      throw actionError2(`\u7ADE\u4E89${current.mode === "item" ? "\u5546\u54C1" : "\u5E97\u94FA"}\u8865\u5145\u6570\u636E\u6570\u91CF\u4E0D\u5B8C\u6574\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002`, "DMP_COMPETE_DETECT_INCOMPLETE");
    }
    const table2 = buildDmpCompeteDetectCsvTable(current, spec.key, indicators);
    if (table2.rows.length !== source.length) {
      throw actionError2(`\u7ADE\u4E89${current.mode === "item" ? "\u5546\u54C1" : "\u5E97\u94FA"}\u6570\u636E\u6570\u91CF\u4E0D\u5B8C\u6574\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002`, "DMP_COMPETE_DETECT_INCOMPLETE");
    }
    const latestService = await inspectIndicatorService();
    assertIndicatorService(latestService, service.fingerprint);
    const latest = await readContext();
    assertSameContext(current, latest);
    const saved = await save({
      path: dmpCompeteDetectOutputPath(current.shopName),
      tables: [table2],
      resourceCacheMetadata: {
        kind: "compete-detect",
        mode: current.mode,
        category: spec.key,
        shopId: current.shopId,
        shopName: current.shopName,
        period: current.period,
        periodLabel: current.periodLabel
      }
    });
    if (!saved.ok || !saved.saved.length) throw new Error(saved.message || "CSV \u4FDD\u5B58\u5931\u8D25");
    const outputFiles = saved.saved.map((item) => item.path);
    import_plugins13.logger.info("DMP compete detect exported", { category: spec.key, count: table2.rows.length, fileCount: saved.saved.length });
    return {
      status: "done",
      runId,
      progress: 100,
      count: table2.rows.length,
      outputFiles,
      fileIds: saved.saved.map((item) => item.fileId),
      dataDir: saved.dataDir,
      message: `${title4} CSV \u5DF2\u5BFC\u51FA`,
      context: {
        referenceOutputFiles: outputFiles,
        persistReferenceResult: true
      }
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const code = errorCode3(error);
    import_plugins13.logger.warn("DMP compete detect export failed", { code, message });
    return { status: "error", runId, errorCode: code, message };
  }
}

// packages/tx/dmp/compete-detect/followed-action-handler.ts
var import_plugins14 = require("@dabi/plugins");

// packages/tx/dmp/compete-detect/followed-csv.ts
function original2(value) {
  if (value === 0) return "0";
  return text(value) || "\u2014";
}
function budget(value) {
  if (value === 0 || value === "0") return "0";
  if (value == null || text(value) === "") return "\u2014";
  const numeric7 = Number(text(value).replace(/,/g, ""));
  const formatted = Number.isFinite(numeric7) ? Math.round(numeric7).toLocaleString("zh-CN") : formatCount(value);
  return formatted === "\u2014" ? "\u2014" : `${formatted}\u5143/\u5929`;
}
function growth(value) {
  if (value == null || text(value) === "") return "\u2014";
  const numeric7 = Number(text(value).replace(/,/g, ""));
  return Number.isFinite(numeric7) ? formatGrowth(numeric7) : original2(value);
}
function rate2(value) {
  return value == null || text(value) === "" ? "\u2014" : formatRate(value);
}
function conclusion(value) {
  if (value == null || value === "") return "\u2014";
  const numeric7 = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(numeric7)) return "\u2014";
  return numeric7 > 0.5 ? "\u76F8\u5BF9\u4F18\u52BF" : "\u76F8\u5BF9\u52A3\u52BF";
}
function rowCells2(context, row3) {
  if (!row3.metrics) throw new Error("\u5173\u6CE8\u6570\u636E\u7684\u8BE6\u7EC6\u6307\u6807\u4E0D\u5B8C\u6574\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002");
  const metrics2 = row3.metrics;
  const common = {
    ownBudget: budget(metrics2.dayCost.cost),
    ownBudgetRate: growth(metrics2.dayCost.rate),
    competitorBudgetRate: growth(metrics2.dayCost.competitorRate),
    ipvControlRatio: original2(metrics2.ipv.controlRatio),
    ipvPeriodControlRatio: original2(metrics2.ipv.periodControlRatio),
    ipvRate: growth(metrics2.ipv.rate),
    cartControlRatio: original2(metrics2.cart.controlRatio),
    cartPeriodControlRatio: original2(metrics2.cart.periodControlRatio),
    cartRate: growth(metrics2.cart.rate),
    alipayCntControlRatio: original2(metrics2.alipayCnt.controlRatio),
    alipayCntPeriodControlRatio: original2(metrics2.alipayCnt.periodControlRatio),
    alipayCntRate: growth(metrics2.alipayCnt.rate),
    intersectionClickUv: formatCount(metrics2.intersectionUv.clickUv),
    intersectionRate: rate2(metrics2.intersectionUv.rate),
    buyUvRate: rate2(metrics2.buyUv.rate),
    conclusion: conclusion(metrics2.buyUv.rate)
  };
  return context.mode === "item" ? {
    ...common,
    entityItemId: row3.entity.itemId,
    entityItemName: original2(row3.entity.itemName),
    competitorItemId: row3.competitor.itemId,
    competitorItemName: original2(row3.competitor.itemName)
  } : {
    ...common,
    competitorShopId: row3.competitor.shopId,
    competitorShopName: original2(row3.competitor.shopName)
  };
}
var METRIC_COLUMNS = [
  { key: "ownBudget", header: "\u672C\u5E97/\u672C\u54C1\u65E5\u5747\u9884\u7B97", format: "text" },
  { key: "ownBudgetRate", header: "\u672C\u5E97/\u672C\u54C1\u9884\u7B97\u53D8\u5316", format: "text" },
  { key: "competitorBudgetRate", header: "\u7ADE\u5BF9\u9884\u7B97\u53D8\u5316", format: "text" },
  { key: "ipvControlRatio", header: "\u70B9\u51FB\u91CF\u63A7\u6BD4", format: "text" },
  { key: "ipvPeriodControlRatio", header: "\u70B9\u51FB\u91CF\u5BF9\u6BD4\u671F\u63A7\u6BD4", format: "text" },
  { key: "ipvRate", header: "\u70B9\u51FB\u91CF\u53D8\u5316", format: "text" },
  { key: "cartControlRatio", header: "\u52A0\u8D2D\u6570\u63A7\u6BD4", format: "text" },
  { key: "cartPeriodControlRatio", header: "\u52A0\u8D2D\u6570\u5BF9\u6BD4\u671F\u63A7\u6BD4", format: "text" },
  { key: "cartRate", header: "\u52A0\u8D2D\u6570\u53D8\u5316", format: "text" },
  { key: "alipayCntControlRatio", header: "\u6210\u4EA4\u7B14\u6570\u63A7\u6BD4", format: "text" },
  { key: "alipayCntPeriodControlRatio", header: "\u6210\u4EA4\u7B14\u6570\u5BF9\u6BD4\u671F\u63A7\u6BD4", format: "text" },
  { key: "alipayCntRate", header: "\u6210\u4EA4\u7B14\u6570\u53D8\u5316", format: "text" },
  { key: "intersectionClickUv", header: "\u5171\u540C\u70B9\u51FB\u4EBA\u6570", format: "text" },
  { key: "intersectionRate", header: "\u5171\u540C\u70B9\u51FB\u4EBA\u6570\u5360\u6BD4", format: "text" },
  { key: "buyUvRate", header: "\u8D2D\u4E70\u4EBA\u6570\u63A7\u6BD4", format: "text" },
  { key: "conclusion", header: "\u7ADE\u4E89\u7ED3\u8BBA", format: "text" }
];
function emptyLayoutRow(columns) {
  return Object.fromEntries(columns.map((column) => [column.key, ""]));
}
function metadataLayoutRow(columns, label, value) {
  const row3 = emptyLayoutRow(columns);
  row3[columns[0].key] = label;
  row3[columns[1].key] = value;
  return row3;
}
function headerLayoutRow(columns) {
  return Object.fromEntries(columns.map((column) => [column.key, column.header]));
}
function buildDmpCompeteFollowedCsvTable(context, rows) {
  const subject = context.mode === "item" ? "\u5546\u54C1" : "\u5E97\u94FA";
  const ids = new Set(rows.map((row3) => row3.id));
  const identityMissing = rows.some((row3) => context.mode === "item" ? !row3.entity.itemId || !row3.competitor.itemId : !(row3.entity.shopId || context.shopId) || !row3.competitor.shopId);
  if (rows.some((row3) => !row3.id || !row3.metrics) || identityMissing || ids.size !== rows.length || rows.length !== context.total) {
    throw new Error(`\u5173\u6CE8${subject}\u6570\u636E\u53BB\u91CD\u540E\u6570\u91CF\u4E0D\u5B8C\u6574\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002`);
  }
  const identityColumns = context.mode === "item" ? [
    { key: "entityItemId", header: "\u672C\u54C1ID", format: "text" },
    { key: "entityItemName", header: "\u672C\u54C1\u540D\u79F0", format: "text" },
    { key: "competitorItemId", header: "\u7ADE\u54C1ID", format: "text" },
    { key: "competitorItemName", header: "\u7ADE\u54C1\u540D\u79F0", format: "text" }
  ] : [
    { key: "competitorShopId", header: "\u7ADE\u5E97ID", format: "text" },
    { key: "competitorShopName", header: "\u7ADE\u5E97\u540D\u79F0", format: "text" }
  ];
  const analysis = safeFilePart(context.analysisPeriodLabel, "\u5F53\u524D\u5468\u671F");
  const comparison = safeFilePart(context.comparisonPeriodLabel, "\u5BF9\u6BD4\u5468\u671F");
  const detailColumns = [...identityColumns, ...METRIC_COLUMNS];
  return {
    fileName: `\u5173\u6CE8${subject}_\u5206\u6790${analysis}_\u5BF9\u6BD4${comparison}`,
    columns: detailColumns.map((column) => ({ ...column, header: "" })),
    rows: [
      metadataLayoutRow(detailColumns, "\u5E97\u94FA", context.shopName),
      metadataLayoutRow(detailColumns, "\u5206\u6790\u5468\u671F", context.analysisPeriodLabel),
      metadataLayoutRow(detailColumns, "\u5BF9\u6BD4\u5468\u671F", context.comparisonPeriodLabel),
      emptyLayoutRow(detailColumns),
      headerLayoutRow(detailColumns),
      ...rows.map((row3) => rowCells2(context, row3))
    ]
  };
}

// packages/tx/dmp/compete-detect/followed-types.ts
var DMP_COMPETE_FOLLOWED_EXPECTED_INDICATORS = [
  "ipv",
  "cart",
  "alipayCnt",
  "intersectionUv",
  "buyUv"
];
var DMP_COMPETE_FOLLOWED_INITIAL_PROGRESS = 8;
var DMP_COMPETE_FOLLOWED_DATA_PROGRESS_MAX = 92;
var DMP_COMPETE_FOLLOWED_PAGE_WAIT_MIN_MS = 2e3;
var DMP_COMPETE_FOLLOWED_PAGE_WAIT_MAX_MS = 4e3;

// packages/tx/dmp/compete-detect/followed-normalize.ts
function number(value) {
  const normalized = typeof value === "number" ? value : Number(value);
  return Number.isFinite(normalized) ? normalized : -1;
}
function mode2(value, isItem) {
  return value === "2" || isItem ? "item" : "shop";
}
function entity(value) {
  const source = record2(value);
  return {
    shopId: text(source.shop_id),
    shopName: text(source.shop_name),
    itemId: text(source.item_id),
    itemName: text(source.item_name)
  };
}
function metrics(value) {
  const source = record2(value);
  const dayCost = record2(source.dayCost);
  const ipv = record2(source.ipv);
  const cart = record2(source.cart);
  const alipayCnt = record2(source.alipayCnt);
  const intersectionUv = record2(source.intersectionUv);
  const buyUv = record2(source.buyUv);
  return {
    dayCost: { cost: dayCost.cost, rate: dayCost.rate, competitorRate: dayCost.competitorRate },
    ipv: { controlRatio: ipv.controlRatio, periodControlRatio: ipv.periodControlRatio, rate: ipv.rate },
    cart: { controlRatio: cart.controlRatio, periodControlRatio: cart.periodControlRatio, rate: cart.rate },
    alipayCnt: { controlRatio: alipayCnt.controlRatio, periodControlRatio: alipayCnt.periodControlRatio, rate: alipayCnt.rate },
    intersectionUv: { clickUv: intersectionUv.clickUv, rate: intersectionUv.rate },
    buyUv: { rate: buyUv.rate }
  };
}
function row2(value) {
  const source = record2(value);
  const metricsBound = source.metricsBound === true;
  return {
    id: text(source.id),
    entity: entity(source.entityInfo),
    competitor: entity(source.competitorInfo),
    metrics: metricsBound ? metrics(source.reportData) : null,
    metricsBound
  };
}
function utcDay(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parsed = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(parsed) ? Math.floor(parsed / 864e5) : null;
}
function samePeriodLength(beginDate, endDate, peerBeginDate, peerEndDate) {
  const begin = utcDay(beginDate);
  const end = utcDay(endDate);
  const peerBegin = utcDay(peerBeginDate);
  const peerEnd = utcDay(peerEndDate);
  return begin != null && end != null && peerBegin != null && peerEnd != null && end >= begin && peerEnd >= peerBegin && end - begin === peerEnd - peerBegin;
}
function rangeLabel(beginDate, endDate) {
  return beginDate && endDate ? `${beginDate}\u81F3${endDate}` : "\u5F53\u524D\u5468\u671F";
}
function compactDate(value) {
  const match2 = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match2 ? `${match2[2]}.${match2[3]}` : value;
}
function normalizeDmpCompeteFollowedProbe(value) {
  const raw = record2(value);
  const route = text(raw.route);
  if (route !== "/compete/compete-detect" || text(raw.kind) !== "compete-followed") return null;
  const shopId = text(raw.shopId);
  const shopName = text(raw.shopName);
  const competitionType = text(raw.competitionType);
  const isItem = raw.isItem === true;
  const currentMode = mode2(competitionType, isItem);
  const beginDate = text(raw.beginDate);
  const endDate = text(raw.endDate);
  const peerBeginDate = text(raw.peerBeginDate);
  const peerEndDate = text(raw.peerEndDate);
  const page2 = number(raw.page);
  const pageSize = number(raw.pageSize);
  const total = number(raw.total);
  const indicatorCodes = array(raw.indicatorCodes).map(text).filter(Boolean);
  const rows = array(raw.rows).map(row2);
  const expectedIndicatorsBound = DMP_COMPETE_FOLLOWED_EXPECTED_INDICATORS.every((code) => indicatorCodes.includes(code));
  const periodsValid = samePeriodLength(beginDate, endDate, peerBeginDate, peerEndDate);
  const modeValid = currentMode === "shop" && competitionType === "1" && !isItem || currentMode === "item" && competitionType === "2" && isItem;
  const identityComplete = rows.every((item) => item.id && (currentMode === "item" ? item.entity.itemId && item.competitor.itemId : item.competitor.shopId));
  const metricsComplete = rows.every((item) => item.metricsBound && item.metrics);
  const totalPages = pageSize > 0 ? Math.ceil(total / pageSize) : -1;
  const expectedRows = page2 > 0 && pageSize > 0 && total >= 0 ? Math.min(pageSize, Math.max(0, total - (page2 - 1) * pageSize)) : -1;
  const pageRowsComplete = total === 0 ? rows.length === 0 : page2 <= totalPages && rows.length === expectedRows;
  const datasetKey = stableString({ route, shopId, beginDate, endDate, peerBeginDate, peerEndDate });
  const dataSignature = stableString({
    mode: currentMode,
    page: page2,
    pageSize,
    total,
    rows
  });
  let state = "ready";
  let message = "";
  if (raw.ok !== true) {
    state = "error";
    message = "\u5173\u6CE8\u6570\u636E\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
  } else if (raw.runtimeReady !== true || raw.frameReady !== true || !shopId || !shopName || !modeValid || !beginDate || !endDate || !peerBeginDate || !peerEndDate || raw.listBound !== true || raw.pagerBound !== true || page2 < 1 || pageSize < 1 || total < 0 || !expectedIndicatorsBound) {
    state = "loading";
    message = `\u5173\u6CE8${currentMode === "item" ? "\u5546\u54C1" : "\u5E97\u94FA"}\u6570\u636E\u6B63\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002`;
  } else if (!periodsValid) {
    state = "error";
    message = "\u5206\u6790\u5468\u671F\u548C\u5BF9\u6BD4\u5468\u671F\u7684\u65F6\u95F4\u8DE8\u5EA6\u4E0D\u4E00\u81F4\u3002";
  } else if (total === 0 && rows.length === 0) {
    state = "empty";
    message = `\u5F53\u524D\u5468\u671F\u6CA1\u6709\u5DF2\u5173\u6CE8\u7684\u7ADE\u4E89${currentMode === "item" ? "\u5546\u54C1" : "\u5E97\u94FA"}\u6570\u636E\u3002`;
  } else if (!pageRowsComplete || !identityComplete || !metricsComplete) {
    state = "loading";
    message = `\u5173\u6CE8${currentMode === "item" ? "\u5546\u54C1" : "\u5E97\u94FA"}\u8BE6\u7EC6\u6570\u636E\u6B63\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002`;
  }
  return {
    kind: "compete-followed",
    url: text(raw.url),
    title: text(raw.title) || "\u7ADE\u4E89\u5173\u7CFB\u63A2\u6D4B",
    route,
    state,
    message,
    mode: currentMode,
    shopId,
    shopName,
    competitionType,
    isItem,
    beginDate,
    endDate,
    peerBeginDate,
    peerEndDate,
    analysisPeriodLabel: rangeLabel(beginDate, endDate),
    comparisonPeriodLabel: rangeLabel(peerBeginDate, peerEndDate),
    compactPeriodLabel: `${compactDate(beginDate)}\u81F3${compactDate(endDate)}\uFF08\u5BF9\u6BD4${compactDate(peerBeginDate)}\u81F3${compactDate(peerEndDate)}\uFF09`,
    page: page2,
    pageSize,
    total,
    indicatorCodes,
    rows,
    datasetKey,
    dataSignature: dmpCompeteDetectFingerprint(dataSignature)
  };
}

// packages/tx/dmp/compete-detect/followed-page-scripts.ts
function dmpCompeteFollowedTabLabel(mode3) {
  return mode3 === "item" ? "\u5DF2\u5173\u6CE8\u7ADE\u4E89\u5546\u54C1" : "\u5DF2\u5173\u6CE8\u7ADE\u4E89\u5E97\u94FA";
}
function buildDmpCompeteFollowedPageSelectScript(page2, pageSize) {
  const targetPage = Math.max(1, Math.floor(page2));
  const targetPageSize = Math.max(1, Math.floor(pageSize));
  return `(function(page,pageSize){
    function runtime(){
      try {
        var cache=(window.seajs&&window.seajs.cache)||{};
        var key=Object.keys(cache).find(function(item){ return /magix\\.js(?:\\?|$)/.test(item); });
        var magix=key&&cache[key]&&cache[key].exports;
        return magix&&magix.Vframe&&magix.Vframe.all ? magix.Vframe.all()||{} : {};
      } catch (_) { return {}; }
    }
    try {
      var frame=Object.values(runtime()).find(function(vf){
        return /compete-detect\\/followed-list(?:\\?|$)/.test(String(vf&&vf.path||''));
      });
      var view=frame&&frame.$v;
      if(!view||typeof view.handleUpdate!=='function'){
        return {ok:false,message:'\u9875\u9762\u7684\u6570\u636E\u52A0\u8F7D\u5165\u53E3\u6682\u4E0D\u53EF\u7528'};
      }
      return Promise.resolve(view.handleUpdate({page:page,pageSize:pageSize})).then(function(){
        return {ok:true,page:page,pageSize:pageSize};
      },function(error){
        return {ok:false,message:error&&error.message?error.message:String(error)};
      });
    } catch(error){
      return {ok:false,message:error&&error.message?error.message:String(error)};
    }
  })(${targetPage},${targetPageSize})`;
}

// packages/tx/dmp/compete-detect/followed-probe.ts
var DMP_COMPETE_FOLLOWED_PROBE_JS = `(function(){
  function clone(value){ try { return JSON.parse(JSON.stringify(value)); } catch (_) { return null; } }
  function route(){ var raw=String(location.hash||'').replace(/^#!/,'').replace(/^#/,''); return (raw.split('?')[0]||'/').replace(/\\/+$/,'')||'/'; }
  function runtime(){
    try {
      var cache=(window.seajs&&window.seajs.cache)||{};
      var key=Object.keys(cache).find(function(item){ return /magix\\.js(?:\\?|$)/.test(item); });
      var magix=key&&cache[key]&&cache[key].exports;
      return magix&&magix.Vframe&&magix.Vframe.all ? { ready:true, frames:magix.Vframe.all()||{} } : { ready:false, frames:{} };
    } catch (_) { return { ready:false, frames:{} }; }
  }
  function state(vf){ return (vf&&vf.$v&&vf.$v.updater&&vf.$v.updater.$d)||{}; }
  function byPath(items,pattern){ return Object.values(items).find(function(vf){ return pattern.test(String(vf&&vf.path||'')); }); }
  function has(source,key){ return !!source&&typeof source==='object'&&Object.prototype.hasOwnProperty.call(source,key); }
  function entity(value){
    var source=value&&typeof value==='object'?value:{};
    var out={};
    ['shop_id','shop_name','item_id','item_name'].forEach(function(key){ if(has(source,key)) out[key]=clone(source[key]); });
    return out;
  }
  function metric(value,fields){
    var source=value&&typeof value==='object'?value:{};
    var out={};
    fields.forEach(function(key){ if(has(source,key)) out[key]=clone(source[key]); });
    return out;
  }
  function report(value){
    var source=value&&typeof value==='object'?value:{};
    var out={};
    if(has(source,'dayCost')) out.dayCost=metric(source.dayCost,['cost','rate','competitorRate']);
    ['ipv','cart','alipayCnt'].forEach(function(key){
      if(has(source,key)) out[key]=metric(source[key],['controlRatio','periodControlRatio','rate']);
    });
    if(has(source,'intersectionUv')) out.intersectionUv=metric(source.intersectionUv,['clickUv','rate']);
    if(has(source,'buyUv')) out.buyUv=metric(source.buyUv,['rate']);
    return out;
  }
  try {
    var currentRoute=route();
    var pageRuntime=runtime();
    var frames=pageRuntime.frames;
    var followedFrame=byPath(frames,/compete-detect\\/followed-list(?:\\?|$)/);
    var followed=state(followedFrame);
    var main=state(frames.main_app);
    var loginUser=main.user&&main.user.loginUser&&typeof main.user.loginUser==='object'?main.user.loginUser:{};
    var adc=followed.adcConfig&&typeof followed.adcConfig==='object'?followed.adcConfig:{};
    var conditions=followed.followed&&typeof followed.followed==='object'?followed.followed:(adc._followed&&typeof adc._followed==='object'?adc._followed:{});
    var list=Array.isArray(followed.list)?followed.list:[];
    var pager=followed.pager&&typeof followed.pager==='object'?followed.pager:{};
    var reports=followed.reportDataMap&&typeof followed.reportDataMap==='object'?followed.reportDataMap:{};
    var codes=[];
    (Array.isArray(followed.indicatorList)?followed.indicatorList:[]).forEach(function(group){
      (group&&Array.isArray(group.subComponentList)?group.subComponentList:[]).forEach(function(item){
        if(item&&item.code!=null&&!codes.includes(String(item.code))) codes.push(String(item.code));
      });
    });
    return {
      kind:'compete-followed',
      ok:true,
      url:location.href,
      title:document.title,
      route:currentRoute,
      runtimeReady:pageRuntime.ready,
      frameReady:!!followedFrame,
      shopId:has(loginUser,'shopId')?clone(loginUser.shopId):'',
      shopName:has(loginUser,'nickname')?clone(loginUser.nickname):'',
      competitionType:has(conditions,'competitionType')?clone(conditions.competitionType):'',
      isItem:has(followed,'isItem')?clone(followed.isItem):null,
      beginDate:has(conditions,'beginDate')?clone(conditions.beginDate):'',
      endDate:has(conditions,'endDate')?clone(conditions.endDate):'',
      peerBeginDate:has(conditions,'peerBeginDate')?clone(conditions.peerBeginDate):'',
      peerEndDate:has(conditions,'peerEndDate')?clone(conditions.peerEndDate):'',
      page:has(followed,'page')?clone(followed.page):null,
      pageSize:has(followed,'pageSize')?clone(followed.pageSize):null,
      total:has(pager,'total')?clone(pager.total):null,
      listBound:Array.isArray(followed.list),
      pagerBound:has(followed,'pager')&&has(pager,'total'),
      indicatorCodes:codes,
      rows:list.map(function(item){
        var source=item&&typeof item==='object'?item:{};
        var id=has(source,'id')?String(source.id):'';
        var reportValue=id&&has(reports,id)&&reports[id]&&typeof reports[id]==='object'?reports[id]:null;
        return {
          id:id,
          entityInfo:entity(source.entityInfo),
          competitorInfo:entity(source.competitorInfo),
          metricsBound:!!reportValue,
          reportData:reportValue?report(reportValue):null
        };
      })
    };
  } catch(error){
    return { kind:'compete-followed', ok:false, url:location.href, title:document.title, route:route(), error:error&&error.message?error.message:String(error) };
  }
})()`;

// packages/tx/dmp/compete-detect/followed-action-handler.ts
var DMP_COMPETE_FOLLOWED_EXPORT_CAPABILITY = "dmp.competeDetect.followed.export";
function actionError3(message, code) {
  const error = new Error(message);
  error.code = code;
  return error;
}
function errorCode4(error) {
  return error && typeof error === "object" && typeof error.code === "string" ? String(error.code) : "DMP_COMPETE_FOLLOWED_EXPORT_FAILED";
}
function sleep2(durationMs) {
  return new Promise((resolve) => setTimeout(resolve, durationMs));
}
function dmpCompeteFollowedProgress(completed, total) {
  if (total <= 0) return DMP_COMPETE_FOLLOWED_INITIAL_PROGRESS;
  const ratio = Math.min(1, Math.max(0, completed / total));
  return DMP_COMPETE_FOLLOWED_INITIAL_PROGRESS + Math.floor(ratio * (DMP_COMPETE_FOLLOWED_DATA_PROGRESS_MAX - DMP_COMPETE_FOLLOWED_INITIAL_PROGRESS));
}
function nextDmpCompeteFollowedPageWaitMs(used, random = Math.random) {
  const range = DMP_COMPETE_FOLLOWED_PAGE_WAIT_MAX_MS - DMP_COMPETE_FOLLOWED_PAGE_WAIT_MIN_MS + 1;
  if (used.size >= range) throw actionError3("\u5206\u9875\u7B49\u5F85\u65F6\u95F4\u5DF2\u7528\u5C3D\u3002", "DMP_COMPETE_FOLLOWED_WAIT_EXHAUSTED");
  for (let attempt = 0; attempt < 16; attempt += 1) {
    const sampled = Math.min(Math.max(random(), 0), 1 - Number.EPSILON);
    const duration = DMP_COMPETE_FOLLOWED_PAGE_WAIT_MIN_MS + Math.floor(sampled * range);
    if (!used.has(duration)) {
      used.add(duration);
      return duration;
    }
  }
  for (let duration = DMP_COMPETE_FOLLOWED_PAGE_WAIT_MIN_MS; duration <= DMP_COMPETE_FOLLOWED_PAGE_WAIT_MAX_MS; duration += 1) {
    if (!used.has(duration)) {
      used.add(duration);
      return duration;
    }
  }
  throw actionError3("\u5206\u9875\u7B49\u5F85\u65F6\u95F4\u5DF2\u7528\u5C3D\u3002", "DMP_COMPETE_FOLLOWED_WAIT_EXHAUSTED");
}
async function readCurrentDmpCompeteFollowedContext() {
  const context = normalizeDmpCompeteFollowedProbe(await import_plugins14.browser.eval(DMP_COMPETE_FOLLOWED_PROBE_JS, { timeoutMs: 1e4 }));
  if (!context) throw actionError3("\u5F53\u524D\u9875\u9762\u4E0D\u662F\u7ADE\u4E89\u5173\u7CFB\u63A2\u6D4B\u3002", "DMP_CONTEXT_CHANGED");
  return context;
}
async function selectDmpCompeteFollowedMode(mode3) {
  const label = dmpCompeteFollowedTabLabel(mode3);
  await import_plugins14.browser.click(
    { selector: 'a,button,[role="tab"],[mx-click]', text: label },
    { humanize: true, timeoutMs: 1e4 }
  );
}
async function selectDmpCompeteFollowedPage(page2, pageSize) {
  const result = record2(await import_plugins14.browser.eval(buildDmpCompeteFollowedPageSelectScript(page2, pageSize), { timeoutMs: 2e4 }));
  if (result.ok !== true) {
    throw actionError3(text(result.message) || `\u65E0\u6CD5\u6253\u5F00\u7B2C ${page2} \u9875\u3002`, "DMP_COMPETE_FOLLOWED_PAGE_FAILED");
  }
}
function assertRequestedContext2(payload, context) {
  if (context.route !== "/compete/compete-detect" || text(payload.shopId) && text(payload.shopId) !== context.shopId || text(payload.shopName) && text(payload.shopName) !== context.shopName || text(payload.beginDate) && text(payload.beginDate) !== context.beginDate || text(payload.endDate) && text(payload.endDate) !== context.endDate || text(payload.peerBeginDate) && text(payload.peerBeginDate) !== context.peerBeginDate || text(payload.peerEndDate) && text(payload.peerEndDate) !== context.peerEndDate || text(payload.targetDatasetKey) && text(payload.targetDatasetKey) !== context.datasetKey) {
    throw actionError3("\u5E97\u94FA\u3001\u5206\u6790\u5468\u671F\u6216\u5BF9\u6BD4\u5468\u671F\u5DF2\u7ECF\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u5BFC\u51FA\u3002", "DMP_CONTEXT_CHANGED");
  }
}
function isStableState(context) {
  return context.state === "ready" || context.state === "empty";
}
function samePageData(left, right) {
  return left.state === right.state && left.mode === right.mode && left.page === right.page && left.pageSize === right.pageSize && left.total === right.total && left.datasetKey === right.datasetKey && left.dataSignature === right.dataSignature;
}
async function waitForStableContext(payload, target, options) {
  let latest = null;
  for (let attempt = 0; attempt < options.maxPollAttempts; attempt += 1) {
    latest = await options.readContext();
    assertRequestedContext2(payload, latest);
    if (latest.mode === target.mode && latest.state === "error") {
      throw actionError3(latest.message, "DMP_COMPETE_FOLLOWED_READ_FAILED");
    }
    const matches2 = latest.mode === target.mode && (target.page == null || latest.page === target.page) && (target.pageSize == null || latest.pageSize === target.pageSize) && (target.total == null || latest.total === target.total);
    if (matches2 && isStableState(latest)) {
      await options.sleep(options.settleMs);
      const confirmed = await options.readContext();
      assertRequestedContext2(payload, confirmed);
      if (samePageData(latest, confirmed)) return confirmed;
      latest = confirmed;
    }
    if (attempt + 1 < options.maxPollAttempts) await options.sleep(options.pollIntervalMs);
  }
  const subject = target.mode === "item" ? "\u5546\u54C1" : "\u5E97\u94FA";
  throw actionError3(`\u5173\u6CE8${subject}\u6570\u636E\u4ECD\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002`, "DMP_COMPETE_FOLLOWED_LOADING");
}
function assertCompletePage(context) {
  if (context.state !== "ready") {
    throw actionError3(`\u5F53\u524D\u5468\u671F\u6CA1\u6709\u5DF2\u5173\u6CE8\u7684\u7ADE\u4E89${context.mode === "item" ? "\u5546\u54C1" : "\u5E97\u94FA"}\u6570\u636E\u3002`, "DMP_NO_DATA");
  }
  const totalPages = Math.ceil(context.total / context.pageSize);
  const expectedRows = Math.min(context.pageSize, Math.max(0, context.total - (context.page - 1) * context.pageSize));
  const ids = new Set(context.rows.map((row3) => row3.id));
  if (context.total <= 0 || context.page > totalPages || context.rows.length !== expectedRows || ids.size !== context.rows.length || context.rows.some((row3) => !row3.id || !row3.metricsBound || !row3.metrics)) {
    throw actionError3("\u5F53\u524D\u9875\u7684\u5173\u6CE8\u6570\u636E\u4E0D\u5B8C\u6574\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002", "DMP_COMPETE_FOLLOWED_INCOMPLETE");
  }
}
function assertTargetUnchanged(expected, latest) {
  if (!samePageData(expected, latest) || expected.shopId !== latest.shopId || expected.shopName !== latest.shopName || expected.beginDate !== latest.beginDate || expected.endDate !== latest.endDate || expected.peerBeginDate !== latest.peerBeginDate || expected.peerEndDate !== latest.peerEndDate) {
    throw actionError3("\u9875\u9762\u6761\u4EF6\u6216\u5173\u952E\u6570\u636E\u5DF2\u7ECF\u53D8\u5316\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002", "DMP_CONTEXT_CHANGED");
  }
}
async function restoreOriginalContext(original5, payload, options) {
  let current = await options.readContext();
  assertRequestedContext2(payload, current);
  if (current.mode !== original5.mode) {
    await options.selectMode(original5.mode);
    current = await waitForStableContext(payload, { mode: original5.mode }, options);
  }
  if (current.page !== original5.page || current.pageSize !== original5.pageSize) {
    await options.selectPage(original5.page, original5.pageSize);
    current = await waitForStableContext(payload, {
      mode: original5.mode,
      page: original5.page,
      pageSize: original5.pageSize,
      total: original5.total
    }, options);
  }
  assertTargetUnchanged(original5, current);
}
function rowsByPage(pages) {
  return [...pages.entries()].sort(([left], [right]) => left - right).flatMap(([, rows]) => rows);
}
async function runDmpCompeteFollowedExport(action, options = {}) {
  const runId = `dmp:compete-followed:${Date.now()}`;
  const readContext = options.readContext || readCurrentDmpCompeteFollowedContext;
  const save = options.save || import_plugins14.saveCSV;
  const selectMode = options.selectMode || selectDmpCompeteFollowedMode;
  const selectPage = options.selectPage || selectDmpCompeteFollowedPage;
  const wait4 = options.sleep || sleep2;
  const random = options.random || Math.random;
  const waitOptions = {
    readContext,
    sleep: wait4,
    maxPollAttempts: options.maxPollAttempts || 120,
    pollIntervalMs: options.pollIntervalMs ?? 300,
    settleMs: options.settleMs ?? 1e3
  };
  let original5 = null;
  let changedPage = false;
  let restored = false;
  let payload = {};
  try {
    payload = record2(action.payload);
    const requestedMode = text(payload.mode);
    if (requestedMode !== "shop" && requestedMode !== "item") {
      throw actionError3("\u672A\u8BC6\u522B\u8981\u5BFC\u51FA\u7684\u5173\u6CE8\u6570\u636E\u3002", "DMP_COMPETE_FOLLOWED_MODE_INVALID");
    }
    const mode3 = requestedMode;
    const subject = mode3 === "item" ? "\u5546\u54C1" : "\u5E97\u94FA";
    (0, import_plugins14.updateActionStatus)({
      phase: "running",
      message: `\u6B63\u5728\u83B7\u53D6\u5173\u6CE8${subject}\u6570\u636E\u3002`,
      progress: DMP_COMPETE_FOLLOWED_INITIAL_PROGRESS
    });
    const initial = await readContext();
    assertRequestedContext2(payload, initial);
    original5 = await waitForStableContext(payload, {
      mode: initial.mode,
      page: initial.page,
      pageSize: initial.pageSize
    }, waitOptions);
    let current = original5;
    if (current.mode !== mode3) {
      (0, import_plugins14.updateActionStatus)({
        phase: "running",
        message: `\u6B63\u5728\u6253\u5F00\u5DF2\u5173\u6CE8\u7ADE\u4E89${subject}\u3002`,
        progress: DMP_COMPETE_FOLLOWED_INITIAL_PROGRESS
      });
      changedPage = true;
      await selectMode(mode3);
      current = await waitForStableContext(payload, { mode: mode3 }, waitOptions);
    }
    if (current.state === "empty" || current.total === 0) {
      throw actionError3(`\u5F53\u524D\u5468\u671F\u6CA1\u6709\u5DF2\u5173\u6CE8\u7684\u7ADE\u4E89${subject}\u6570\u636E\u3002`, "DMP_NO_DATA");
    }
    assertCompletePage(current);
    const collectionTotal = current.total;
    const collectionPageSize = current.pageSize;
    const totalPages = Math.ceil(collectionTotal / collectionPageSize);
    const pageOrder = [current.page, ...Array.from({ length: totalPages }, (_, index) => index + 1).filter((page2) => page2 !== current.page)];
    const collectedPages = /* @__PURE__ */ new Map();
    const collectedIds = /* @__PURE__ */ new Set();
    const usedWaits = /* @__PURE__ */ new Set();
    let lastConfirmed = current;
    for (let index = 0; index < pageOrder.length; index += 1) {
      const page2 = pageOrder[index];
      if (index > 0) {
        await wait4(nextDmpCompeteFollowedPageWaitMs(usedWaits, random));
        changedPage = true;
        await selectPage(page2, collectionPageSize);
        current = await waitForStableContext(payload, {
          mode: mode3,
          page: page2,
          pageSize: collectionPageSize,
          total: collectionTotal
        }, waitOptions);
      }
      assertCompletePage(current);
      if (current.total !== collectionTotal || current.pageSize !== collectionPageSize || current.page !== page2) {
        throw actionError3("\u5206\u9875\u6761\u4EF6\u5DF2\u7ECF\u53D8\u5316\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002", "DMP_CONTEXT_CHANGED");
      }
      for (const row3 of current.rows) {
        if (collectedIds.has(row3.id)) {
          throw actionError3("\u5173\u6CE8\u6570\u636E\u5B58\u5728\u91CD\u590D\u8BB0\u5F55\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002", "DMP_COMPETE_FOLLOWED_INCOMPLETE");
        }
        collectedIds.add(row3.id);
      }
      collectedPages.set(page2, current.rows);
      lastConfirmed = current;
      (0, import_plugins14.updateActionStatus)({
        phase: "running",
        message: `\u6B63\u5728\u83B7\u53D6 ${collectedIds.size}/${collectionTotal} \u7684\u6570\u636E\u3002`,
        progress: dmpCompeteFollowedProgress(collectedIds.size, collectionTotal)
      });
    }
    const rows = rowsByPage(collectedPages);
    if (collectedPages.size !== totalPages || rows.length !== collectionTotal || collectedIds.size !== collectionTotal) {
      throw actionError3("\u5173\u6CE8\u6570\u636E\u6570\u91CF\u4E0D\u5B8C\u6574\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002", "DMP_COMPETE_FOLLOWED_INCOMPLETE");
    }
    const latestTarget = await readContext();
    assertRequestedContext2(payload, latestTarget);
    assertTargetUnchanged(lastConfirmed, latestTarget);
    const table2 = buildDmpCompeteFollowedCsvTable(lastConfirmed, rows);
    await restoreOriginalContext(original5, payload, {
      ...waitOptions,
      selectMode,
      selectPage
    });
    restored = true;
    const saved = await save({
      path: dmpCompeteDetectOutputPath(original5.shopName),
      tables: [table2],
      resourceCacheMetadata: {
        kind: "compete-followed",
        mode: mode3,
        shopId: original5.shopId,
        shopName: original5.shopName,
        beginDate: lastConfirmed.beginDate,
        endDate: lastConfirmed.endDate,
        peerBeginDate: lastConfirmed.peerBeginDate,
        peerEndDate: lastConfirmed.peerEndDate
      }
    });
    if (!saved.ok || !saved.saved.length) throw new Error(saved.message || "CSV \u4FDD\u5B58\u5931\u8D25");
    const outputFiles = saved.saved.map((item) => item.path);
    import_plugins14.logger.info("DMP followed competition exported", { mode: mode3, count: rows.length, fileCount: saved.saved.length });
    return {
      status: "done",
      runId,
      progress: 100,
      count: rows.length,
      outputFiles,
      fileIds: saved.saved.map((item) => item.fileId),
      dataDir: saved.dataDir,
      message: `\u5173\u6CE8${subject}\u6570\u636E CSV \u5DF2\u5BFC\u51FA`,
      context: {
        referenceOutputFiles: outputFiles,
        persistReferenceResult: true
      }
    };
  } catch (error) {
    let failure = error;
    if (original5 && changedPage && !restored) {
      try {
        await restoreOriginalContext(original5, payload, {
          ...waitOptions,
          selectMode,
          selectPage
        });
      } catch (restoreError) {
        failure = actionError3(
          `\u9875\u9762\u672A\u80FD\u6062\u590D\u5230\u4E0B\u8F7D\u524D\u7684\u4F4D\u7F6E\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002${restoreError instanceof Error ? ` ${restoreError.message}` : ""}`,
          "DMP_COMPETE_FOLLOWED_RESTORE_FAILED"
        );
      }
    }
    const message = failure instanceof Error ? failure.message : String(failure);
    const code = errorCode4(failure);
    import_plugins14.logger.warn("DMP followed competition export failed", { code, message });
    return { status: "error", runId, errorCode: code, message };
  }
}

// packages/tx/dmp/compete-detect/match.ts
function matchDmpCompeteDetect(context) {
  return isDmpCompeteDetectUrl(context.url);
}

// packages/tx/dmp/compete-detect/session.ts
var sessions = /* @__PURE__ */ new Map();
function pageKey(context) {
  return stableString({ route: context.route, shopId: context.shopId, shopName: context.shopName, period: context.period });
}
function copyKnowledge(session) {
  return { contexts: { ...session.contexts } };
}
function rememberDmpCompeteDetectContext(context) {
  const key = pageKey(context);
  const session = sessions.get(key) || { contexts: {} };
  session.contexts[context.mode] = context;
  sessions.set(key, session);
  while (sessions.size > 100) {
    const oldest = sessions.keys().next().value;
    if (oldest == null) break;
    sessions.delete(oldest);
  }
  return copyKnowledge(session);
}

// packages/tx/dmp/compete-detect/followed-viewmodel.ts
function title3(mode3, context) {
  return `\u5173\u6CE8${mode3 === "item" ? "\u5546\u54C1" : "\u5E97\u94FA"}-${context.compactPeriodLabel}`;
}
function sourceIdentity(mode3, context, cacheDate) {
  return [
    "dmp.compete-followed",
    context.route,
    cacheDate,
    context.shopId,
    mode3,
    context.beginDate,
    context.endDate,
    context.peerBeginDate,
    context.peerEndDate
  ].join(":");
}
function buildDmpCompeteFollowedResources(context, cacheDate) {
  if (!context) return [];
  const metaInfo = dmpShopMetaInfo(context.shopId, context.shopName);
  return ["shop", "item"].map((mode3) => {
    const resourceTitle = title3(mode3, context);
    const source = sourceIdentity(mode3, context, cacheDate);
    const identity5 = dmpCompeteDetectFingerprint(source);
    const resourceId = `dmp:compete-followed:${identity5}:${mode3}`;
    const actionId = `export-compete-followed:${identity5}:${mode3}`;
    const currentModeEmpty = context.mode === mode3 && context.state === "empty";
    const defaultState = context.state !== "error" && context.shopId && context.beginDate && context.endDate && context.peerBeginDate && context.peerEndDate && !currentModeEmpty ? "ready" : "disabled";
    return {
      id: resourceId,
      title: resourceTitle,
      type: "data-table",
      referenceToken: `@${resourceTitle}`,
      previewable: true,
      actions: [{
        id: actionId,
        type: "export",
        label: resourceTitle,
        capability: DMP_COMPETE_FOLLOWED_EXPORT_CAPABILITY,
        metaInfo: { ...metaInfo, shopId: metaInfo.shopId || "" },
        payload: {
          kind: "compete-followed",
          mode: mode3,
          shopId: context.shopId,
          shopName: context.shopName,
          beginDate: context.beginDate,
          endDate: context.endDate,
          peerBeginDate: context.peerBeginDate,
          peerEndDate: context.peerEndDate,
          targetDatasetKey: context.datasetKey
        },
        defaultState,
        tooltip: defaultState === "disabled" ? `${resourceTitle}\u5F53\u524D\u6CA1\u6709\u6570\u636E` : `\u70B9\u51FB\u540E\u83B7\u53D6\u5E76\u5BFC\u51FA${resourceTitle}`,
        metadata: {
          cacheResourceKind: `dmp.compete-followed.${mode3}.csv`,
          cacheSourceIdentity: source,
          cacheLabel: resourceTitle,
          referenceOutputFromCache: true,
          readyTooltip: `\u70B9\u51FB\u5BFC\u51FA${resourceTitle}`,
          runningLabel: "\u5BFC\u51FA\u4E2D",
          runningMessage: `\u6B63\u5728\u83B7\u53D6\u5173\u6CE8${mode3 === "item" ? "\u5546\u54C1" : "\u5E97\u94FA"}\u6570\u636E\u3002`,
          doneLabel: "\u9884\u89C8",
          doneTooltip: "\u5BFC\u51FA\u5B8C\u6210\uFF0C\u70B9\u51FB\u9884\u89C8",
          errorLabel: "\u91CD\u8BD5",
          errorTooltip: "\u70B9\u51FB\u91CD\u8BD5\u5BFC\u51FA",
          initialProgress: DMP_COMPETE_FOLLOWED_INITIAL_PROGRESS,
          blockInteraction: true
        }
      }],
      metadata: {
        cardActionId: actionId,
        doneAction: "preview",
        kind: `compete-followed.${mode3}`
      }
    };
  });
}

// packages/tx/dmp/compete-detect/viewmodel.ts
var DMP_COMPETE_DETECT_EXPORT_CAPABILITY = "dmp.competeDetect.export";
function conversationKey2(context) {
  return `dmp:compete-detect:${context.shopId || "pending"}`;
}
function fallbackKnowledge(context) {
  return { contexts: { [context.mode]: context } };
}
function resourceState(target, mode3, context) {
  if (!context.shopId || !context.period) return "disabled";
  if (target?.state === "empty") return "disabled";
  if (mode3 === "item" && target?.mode === "item" && !target.entityId) return "disabled";
  return "ready";
}
function dmpCompeteDetectCacheDate(now = /* @__PURE__ */ new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day2 = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day2}`;
}
function buildDmpCompeteDetectViewModel(context, knowledge = fallbackKnowledge(context), cacheDate = dmpCompeteDetectCacheDate()) {
  const stableKey = conversationKey2(context);
  const ready = context.state === "ready" || context.state === "empty";
  const subject = context.mode === "item" ? "\u7ADE\u4E89\u5546\u54C1" : "\u7ADE\u4E89\u5E97\u94FA";
  const detectResources = ["shop", "item"].flatMap((mode3) => {
    const categories = mode3 === "item" ? DMP_COMPETE_DETECT_ITEM_CATEGORIES : DMP_COMPETE_DETECT_SHOP_CATEGORIES;
    const target = knowledge.contexts[mode3];
    return categories.map((category) => {
      const resourceTitle = `${category.title}-${context.periodLabel}`;
      const sourceIdentity2 = [
        "dmp.compete-detect",
        context.route,
        cacheDate,
        context.shopId,
        context.period,
        mode3,
        category.key
      ].join(":");
      const resourceIdentity = dmpCompeteDetectFingerprint(sourceIdentity2);
      const resourceId = `dmp:compete-detect:${resourceIdentity}:${category.key}`;
      const actionId = `export-compete-detect:${resourceIdentity}:${category.key}`;
      const defaultState = resourceState(target, mode3, context);
      return {
        id: resourceId,
        title: resourceTitle,
        type: "data-table",
        referenceToken: `@${resourceTitle}`,
        previewable: true,
        actions: [{
          id: actionId,
          type: "export",
          label: resourceTitle,
          capability: DMP_COMPETE_DETECT_EXPORT_CAPABILITY,
          payload: {
            kind: "compete-detect",
            mode: mode3,
            category: category.key,
            shopId: context.shopId,
            shopName: context.shopName,
            period: context.period,
            targetDatasetKey: target?.state === "ready" || target?.state === "empty" ? target.datasetKey : "",
            entityId: mode3 === "item" ? target?.entityId || "" : "",
            currentRecallMethod: target?.currentRecallMethod || ""
          },
          defaultState,
          tooltip: defaultState === "disabled" ? mode3 === "item" && target && !target.entityId ? "\u8BF7\u5148\u9009\u62E9\u672C\u5E97\u5546\u54C1" : `${resourceTitle}\u5F53\u524D\u6CA1\u6709\u6570\u636E` : `\u70B9\u51FB\u540E\u83B7\u53D6\u5E76\u5BFC\u51FA${resourceTitle}`,
          metadata: {
            cacheResourceKind: `dmp.compete-detect.${mode3}.${category.key}.csv`,
            cacheSourceIdentity: sourceIdentity2,
            cacheLabel: resourceTitle,
            referenceOutputFromCache: true,
            readyTooltip: `\u70B9\u51FB\u5BFC\u51FA${resourceTitle}`,
            runningLabel: "\u5BFC\u51FA\u4E2D",
            runningMessage: `\u6B63\u5728\u83B7\u53D6${resourceTitle}\u3002`,
            doneLabel: "\u9884\u89C8",
            doneTooltip: "\u5BFC\u51FA\u5B8C\u6210\uFF0C\u70B9\u51FB\u9884\u89C8",
            errorLabel: "\u91CD\u8BD5",
            errorTooltip: "\u70B9\u51FB\u91CD\u8BD5\u5BFC\u51FA",
            initialProgress: DMP_COMPETE_DETECT_INITIAL_PROGRESS,
            blockInteraction: true
          }
        }],
        metadata: { cardActionId: actionId, doneAction: "preview", kind: `compete-detect.${mode3}.${category.key}` }
      };
    });
  });
  const resources = [
    ...detectResources,
    ...buildDmpCompeteFollowedResources(context.followed, cacheDate)
  ];
  const suggestions = [];
  const addSuggestion = (kind, id, label, prompt) => {
    const resource = resources.find((item) => item.metadata?.kind === kind);
    if (!resource) return;
    suggestions.push({
      id,
      label,
      prompt: `${prompt} ${resource.referenceToken}`,
      requiredResources: [{ resourceId: resource.id }]
    });
  };
  addSuggestion(
    "compete-detect.shop.all",
    "compare-compete-detect-shops",
    "\u54EA\u4E9B\u7ADE\u5E97\u503C\u5F97\u91CD\u70B9\u5173\u6CE8\uFF1F",
    "\u8BF7\u5BF9\u6BD4\u5F53\u524D\u5BFC\u51FA\u7684\u7ADE\u5E97\u6570\u636E\uFF0C\u7ED3\u5408\u7ADE\u4E89\u63A2\u6D4B\u7C7B\u578B\u3001\u7ADE\u4E89\u6FC0\u70C8\u5EA6\u3001\u70B9\u51FB\u91CF\u548C\u6210\u4EA4\u7B14\u6570\uFF0C\u6309\u4F18\u5148\u7EA7\u627E\u51FA\u6700\u9700\u8981\u91CD\u70B9\u5173\u6CE8\u7684\u7ADE\u5E97\uFF0C\u5E76\u8BF4\u660E\u539F\u56E0\u3002"
  );
  addSuggestion(
    "compete-detect.item.all",
    "compare-compete-detect-items",
    "\u54EA\u4E9B\u7ADE\u54C1\u503C\u5F97\u91CD\u70B9\u5173\u6CE8\uFF1F",
    "\u8BF7\u5BF9\u6BD4\u5F53\u524D\u5BFC\u51FA\u7684\u7ADE\u54C1\u6570\u636E\uFF0C\u7ED3\u5408\u7ADE\u4E89\u63A2\u6D4B\u7C7B\u578B\u3001\u7ADE\u4E89\u6FC0\u70C8\u5EA6\u3001\u70B9\u51FB\u91CF\u548C\u6210\u4EA4\u7B14\u6570\uFF0C\u6309\u4F18\u5148\u7EA7\u627E\u51FA\u6700\u9700\u8981\u91CD\u70B9\u5173\u6CE8\u7684\u7ADE\u54C1\uFF0C\u5E76\u8BF4\u660E\u539F\u56E0\u3002"
  );
  addSuggestion(
    "compete-followed.shop",
    "compare-compete-followed-shops",
    "\u5DF2\u5173\u6CE8\u7ADE\u5E97\u6709\u4F55\u53D8\u5316\uFF1F",
    "\u8BF7\u5BF9\u6BD4\u5F53\u524D\u5BFC\u51FA\u7684\u5DF2\u5173\u6CE8\u7ADE\u5E97\u6570\u636E\u53CA\u5176\u5206\u6790\u5468\u671F\u548C\u5BF9\u6BD4\u5468\u671F\uFF0C\u7ED3\u5408\u9884\u7B97\u3001\u70B9\u51FB\u3001\u52A0\u8D2D\u3001\u6210\u4EA4\u548C\u5171\u540C\u70B9\u51FB\u4EBA\u6570\u7684\u53D8\u5316\uFF0C\u627E\u51FA\u6700\u9700\u8981\u91CD\u70B9\u5173\u6CE8\u7684\u7ADE\u5E97\uFF0C\u5E76\u8BF4\u660E\u539F\u56E0\u3002"
  );
  addSuggestion(
    "compete-followed.item",
    "compare-compete-followed-items",
    "\u5DF2\u5173\u6CE8\u7ADE\u54C1\u6709\u4F55\u53D8\u5316\uFF1F",
    "\u8BF7\u5BF9\u6BD4\u5F53\u524D\u5BFC\u51FA\u7684\u5DF2\u5173\u6CE8\u7ADE\u54C1\u6570\u636E\u53CA\u5176\u5206\u6790\u5468\u671F\u548C\u5BF9\u6BD4\u5468\u671F\uFF0C\u7ED3\u5408\u9884\u7B97\u3001\u70B9\u51FB\u3001\u52A0\u8D2D\u3001\u6210\u4EA4\u548C\u5171\u540C\u70B9\u51FB\u4EBA\u6570\u7684\u53D8\u5316\uFF0C\u627E\u51FA\u6700\u9700\u8981\u91CD\u70B9\u5173\u6CE8\u7684\u7ADE\u54C1\uFF0C\u5E76\u8BF4\u660E\u539F\u56E0\u3002"
  );
  const references = resources.map((resource) => ({
    token: resource.referenceToken || `@${subject}\u6570\u636E`,
    label: resource.title,
    resourceId: resource.id,
    description: `\u5BFC\u51FA\u5E76\u5F15\u7528${resource.title}`
  }));
  const sections = resources.length > 0 ? [{
    kind: "resources",
    id: "dmp-compete-detect-resources",
    title: "\u53EF\u5BFC\u51FA\u6570\u636E",
    resourceIds: resources.map((resource) => resource.id)
  }] : [];
  const loadedMessage = context.state === "empty" ? context.message : `\u5DF2\u8BFB\u53D6 ${context.shopName} \u7684\u7ADE\u4E89\u6570\u636E\u3002`;
  return {
    schemaVersion: 1,
    metaInfo: dmpShopMetaInfo(context.shopId, context.shopName),
    ...context.state === "loading" ? { contentState: "loading" } : {},
    site: "generic",
    platform: "third-party-data",
    module: "dmp.compete-detect",
    pageType: "report",
    identity: {
      key: stableKey,
      stableKey,
      displayKey: `${context.shopName || "\u5F53\u524D\u5E97\u94FA"} \xB7 \u7ADE\u4E89\u5173\u7CFB\u63A2\u6D4B`,
      sourceUrl: context.url,
      sourceTitle: context.title,
      entityType: "report",
      entityId: `compete-detect:${context.shopId || "pending"}`
    },
    scope: { entityKey: stableKey, datasetKey: stableKey, cacheKey: stableKey },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "ignore",
      pageChange: "ignore",
      urlChange: "refresh",
      contentChange: "refresh"
    },
    resources,
    card: {
      title: "\u8FBE\u6469\u76D8",
      info: {
        title: `${context.shopName || "\u5F53\u524D\u5E97\u94FA"} \xB7 \u7ADE\u4E89\u5173\u7CFB\u63A2\u6D4B`
      },
      sections
    },
    suggestions,
    references,
    message: ready ? loadedMessage : context.message,
    ...context.state === "error" ? { diagnostics: { errors: [context.message] } } : {}
  };
}

// packages/tx/dmp/compete-detect/index.ts
var DMP_COMPETE_DETECT_OBSERVATIONS = [{
  id: "dmp-compete-detect-context",
  mode: "poll",
  intervalMs: 1e3,
  runImmediately: true
}];
var signatures2 = /* @__PURE__ */ new Map();
async function extractCompeteDetect(context) {
  const [detectRaw, followedRaw] = await Promise.all([
    context.eval(DMP_COMPETE_DETECT_PROBE_JS),
    context.eval(DMP_COMPETE_FOLLOWED_PROBE_JS)
  ]);
  const probe2 = normalizeDmpCompeteDetectProbe(detectRaw);
  if (!probe2) return null;
  const followed = normalizeDmpCompeteFollowedProbe(followedRaw);
  if (followed) probe2.followed = followed;
  const knowledge = rememberDmpCompeteDetectContext(probe2);
  return { data: probe2, viewModel: buildDmpCompeteDetectViewModel(probe2, knowledge) };
}
function resultContext2(result) {
  const data = result.data;
  return data && typeof data === "object" && data.kind === "compete-detect" ? data : null;
}
function identity4(context, result) {
  return context.pageIdentity || result.viewModel.identity.stableKey || result.viewModel.identity.key;
}
function signature(context, result) {
  const sourceIdentity2 = result.viewModel.resources.map((resource) => String(resource.actions?.[0]?.metadata?.cacheSourceIdentity || "")).join("|");
  return `${context.state}:${context.datasetKey}:${sourceIdentity2}`;
}
function remember2(context, result) {
  const data = resultContext2(result);
  if (!data) return;
  signatures2.set(identity4(context, result), signature(data, result));
  while (signatures2.size > 100) {
    const oldest = signatures2.keys().next().value;
    if (oldest == null) break;
    signatures2.delete(oldest);
  }
}
var dmpCompeteDetectPage = {
  id: "dmp:compete-detect",
  match: matchDmpCompeteDetect,
  actions: {
    [DMP_COMPETE_DETECT_EXPORT_CAPABILITY]: runDmpCompeteDetectExport,
    [DMP_COMPETE_FOLLOWED_EXPORT_CAPABILITY]: runDmpCompeteFollowedExport
  },
  observations: () => DMP_COMPETE_DETECT_OBSERVATIONS,
  async observe(context) {
    if (context.event.mode !== "poll" || context.observation.id !== "dmp-compete-detect-context") return null;
    const result = await extractCompeteDetect(context);
    if (!result) return null;
    const data = resultContext2(result);
    if (!data) return result;
    const key = identity4(context, result);
    const previous = signatures2.get(key);
    if (data.state === "loading" && previous) return null;
    if (previous === signature(data, result)) return null;
    remember2(context, result);
    return result;
  },
  async extract(context) {
    const result = await extractCompeteDetect(context);
    if (result) remember2(context, result);
    return result;
  }
};

// packages/tx/dmp/growup-path/match.ts
function matchDmpGrowupPath(context) {
  return isDmpGrowupPathUrl(context.url);
}

// packages/tx/dmp/growup-path/probe.ts
var DMP_GROWUP_PATH_PROBE_JS = `(function(){
  function clone(value){ try { return JSON.parse(JSON.stringify(value)); } catch (_) { return null; } }
  function text(value){ return value == null ? '' : String(value).replace(/\\s+/g, ' ').trim(); }
  function route(){ var raw=String(location.hash || '').replace(/^#!/, '').replace(/^#/, ''); return (raw.split('?')[0] || '/').replace(/\\/+$/, '') || '/'; }
  function params(){ var raw=String(location.hash || '').replace(/^#!/, '').replace(/^#/, ''); return new URLSearchParams(raw.indexOf('?') >= 0 ? raw.slice(raw.indexOf('?') + 1) : ''); }
  function all(){
    try {
      var cache=(typeof window !== 'undefined' && window.seajs && window.seajs.cache) || {};
      var key=Object.keys(cache).find(function(item){ return /magix\\.js$/.test(item); });
      var magix=key && cache[key] && cache[key].exports;
      return magix && magix.Vframe && magix.Vframe.all ? (magix.Vframe.all() || {}) : {};
    } catch (_) { return {}; }
  }
  function data(vf){ return clone(vf && vf.$v && vf.$v.updater && vf.$v.updater.$d) || {}; }
  function byPath(items, pattern){ return Object.values(items).find(function(vf){ return pattern.test((vf && vf.path) || ''); }); }
  function adc(source){ return source && (source.adcConfig || source.props && source.props.adcConfig) || {}; }
  function comparisonPeriod(source){
    var properties=adc(source).properties || {}; var observe=properties.observeMap || {};
    var startDate=text(observe.startDate); var endDate=text(observe.endDate);
    if(!startDate || !endDate){
      try {
        var conditions=JSON.parse(text(properties.params && properties.params.filterCondition) || '[]');
        var condition=Array.isArray(conditions) && conditions.find(function(item){
          var values=item && Array.isArray(item.values) ? item.values.map(text) : [];
          return values.length >= 2 && /^\\d{4}-\\d{2}-\\d{2}$/.test(values[0]) && /^\\d{4}-\\d{2}-\\d{2}$/.test(values[1]);
        });
        startDate=startDate || text(condition && condition.values && condition.values[0]);
        endDate=endDate || text(condition && condition.values && condition.values[1]);
      } catch (_) {}
    }
    if((!startDate || !endDate) && source && source.compData && source.compData.rangeDesc){
      var match=text(source.compData.rangeDesc).match(/(\\d{4}-\\d{2}-\\d{2}).*?(\\d{4}-\\d{2}-\\d{2})/);
      startDate=startDate || text(match && match[1]); endDate=endDate || text(match && match[2]);
    }
    return { startDate:startDate, endDate:endDate };
  }
  function lines(){ return String((document.body && document.body.innerText) || '').split(/\\n+/).map(text).filter(Boolean).slice(0, 500); }
  function nextValue(list, label){ var at=list.indexOf(label); return at >= 0 ? text(list[at + 1]) : ''; }
  function imageNear(itemId){
    if(!itemId) return '';
    var images=Array.from(document.querySelectorAll('img'));
    var matched=images.find(function(image){
      var node=image;
      for(var depth=0; node && depth<6; depth+=1, node=node.parentElement){ if(text(node.innerText).indexOf(itemId)>=0) return true; }
      return false;
    });
    return text(matched && (matched.currentSrc || matched.src || matched.getAttribute('data-src') || matched.getAttribute('src')));
  }
  try {
    var list=lines();
    var items=all();
    var shell=data(items.main_app);
    var main=data(byPath(items, /pages\\/items\\/growup-path\\?(?!.*(?:filters|path))/));
    var pathState=data(byPath(items, /growup-path\\/path\\?/));
    var success=data(byPath(items, /growup-path\\/success-cases-custom\\?/));
    var keyCard=data(byPath(items, /growup-path\\/compare-analysis\\/index-card\\?/));
    var audience=data(byPath(items, /growup-path\\/compare-analysis\\/table\\?/));
    var structure=data(byPath(items, /growthPath\\/sceneStructure\\?/));
    var activeComparison=Object.keys(structure).length ? structure : Object.keys(audience).length ? audience : keyCard;
    var period=comparisonPeriod(activeComparison);
    var itemInfo=main.itemInfo || {};
    var hashItemId=text(params().get('itemId'));
    var basicAt=list.indexOf('\u8D27\u54C1\u57FA\u7840\u4FE1\u606F');
    var basicLines=basicAt >= 0 ? list.slice(basicAt, basicAt + 30) : list.slice(0, 80);
    var visibleIdLine=basicLines.find(function(line){ return /(?:^|\\s)ID\\s*[:\uFF1A]\\s*[\\w-]+/i.test(line); }) || '';
    var itemId=text(main.itemId || itemInfo.id || itemInfo.itemId || hashItemId || (visibleIdLine.match(/(?:^|\\s)ID\\s*[:\uFF1A]\\s*([\\w-]+)/i) || [])[1]);
    var idPattern=itemId ? new RegExp('ID\\\\s*[:\uFF1A]\\\\s*'+itemId) : null;
    var idAt=idPattern ? list.findIndex(function(line){ return idPattern.test(line); }) : -1;
    var idLine=idAt >= 0 ? list[idAt] : '';
    var inlineName=idPattern ? text(idLine.replace(idPattern, '')) : '';
    var previous=idAt > 0 ? text(list[idAt - 1]) : '';
    var itemName=text(itemInfo.name || itemInfo.itemName || inlineName || (/^(\u8D27\u54C1\u57FA\u7840\u4FE1\u606F|\u6253\u7206\u8DEF\u5F84)$/.test(previous) ? '' : previous));
    var nearby=idAt >= 0 ? list.slice(Math.max(0, idAt - 2), idAt + 14) : list.slice(0, 80);
    var visiblePrice=nearby.find(function(line){ return /^[\xA5\uFFE5]\\s*[\\d,.]+/.test(line); }) || '';
    var visibleDays=nearby.find(function(line){ return /^\u4E0A\u67B6\\s*\\d+\\s*\u5929$/.test(line); }) || '';
    var selected=success.selectedItem || {};
    var competitorId=text(selected.itemId || selected.id || pathState.successItemIds);
    var user=shell.user || {};
    var loginUser=user.loginUser && typeof user.loginUser==='object' ? user.loginUser : {};
    return {
      ok:true,
      url:location.href,
      title:document.title,
      route:route(),
      user:{ csrfId:text(user.csrfId), isDmp:!!user.isDmp, permissions:Array.isArray(user.permissions) ? user.permissions : [],
        shopId:typeof loginUser.shopId==='string' ? loginUser.shopId : typeof loginUser.shopId==='number' && Number.isSafeInteger(loginUser.shopId) ? String(loginUser.shopId) : '',
        shopName:typeof loginUser.nickname==='string' ? loginUser.nickname : '' },
      growupPath:{
        itemId:itemId,
        itemName:itemName,
        imageUrl:text(itemInfo.pictUrl || itemInfo.imageUrl || imageNear(itemId)),
        price:text(visiblePrice || itemInfo.reservePrice || itemInfo.price),
        onShelfDays:text(visibleDays || itemInfo.onlineDays),
        lifecycle:text(itemInfo.lifeStageName || nextValue(list, '\u751F\u547D\u5468\u671F')),
        priceLevel:text(itemInfo.priceLevel || nextValue(list, '\u4EF7\u683C\u7B49\u7EA7')),
        attributes:text(typeof itemInfo.attribute === 'string' ? itemInfo.attribute : nextValue(list, '\u5C5E\u6027')),
        recentGmvRank:text(itemInfo.gmv30dRank || nextValue(list, '\u8FD130\u65E5\u6210\u4EA4GMV\u53F6\u5B50\u7C7B\u76EE\u6392\u540D')),
        recentAmount:text(itemInfo.amt30day || nextValue(list, '\u8FD130\u65E5\u6210\u4EA4\u91D1\u989D')),
        itemInfo:clone(itemInfo) || {},
        competitor:clone(selected) || {},
        competitorId:competitorId,
        startDate:text(success.startDate),
        endDate:text(success.endDate),
        comparisonStartDate:period.startDate,
        comparisonEndDate:period.endDate,
        intervalDays:main.intervalDays,
        targetId:main.targetId,
        stages:clone(success.stages || pathState.stages) || []
      }
    };
  } catch(error){ return { ok:false, url:location.href, title:document.title, route:route(), error:error && error.message ? error.message : String(error) }; }
})()`;

// packages/tx/dmp/growup-path/viewmodel.ts
function shortIdentity3(value) {
  let hash3 = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash3 ^= value.charCodeAt(index);
    hash3 = Math.imul(hash3, 16777619);
  }
  return (hash3 >>> 0).toString(36);
}
function buildDmpGrowupPathViewModel(context) {
  const data = record2(context.data);
  const itemId2 = text(data.itemId);
  const itemName = text(data.itemName) || (itemId2 ? `\u5546\u54C1 ${itemId2}` : "\u5F53\u524D\u5546\u54C1");
  const competitor = record2(data.competitor);
  const competitorId = text(data.competitorId || competitor.itemId || competitor.id);
  const competitorName = text(competitor.itemTitle || competitor.itemName || competitor.name) || (competitorId ? `\u5546\u54C1 ${competitorId}` : "");
  const entityKey = `dmp:growup-path:${itemId2 || "page"}`;
  const conversationKey3 = itemId2 ? `${entityKey}:${shortIdentity3(context.datasetKey)}` : entityKey;
  const subject = `\u5546\u54C1\u300C${itemName}\u300D${itemId2 ? `\uFF08\u5546\u54C1ID\uFF1A${itemId2}\uFF09` : ""}`;
  const exportReady = Boolean(itemId2 && competitorId);
  const referenceToken = "@\u672C\u54C1\u4E0E\u7ADE\u54C1\u6253\u7206\u8DEF\u5F84\u5BF9\u6BD4";
  const promptReference = exportReady ? ` ${referenceToken}` : "";
  const resourceId = exportReady ? `dmp:growup-path-report:${shortIdentity3(context.datasetKey)}` : "";
  const actionId = exportReady ? `export-growup-path:${shortIdentity3(context.datasetKey)}` : "";
  const resources = exportReady ? [{
    id: resourceId,
    title: "\u672C\u54C1\u4E0E\u7ADE\u54C1\u6253\u7206\u8DEF\u5F84\u5BF9\u6BD4",
    type: "data-table",
    referenceToken,
    previewable: true,
    actions: [{
      id: actionId,
      type: "export",
      label: "\u5BFC\u51FA\u6570\u636E",
      capability: "dmp.growupPath.export",
      payload: { kind: "growup-path", datasetKey: context.datasetKey },
      tooltip: `\u5BFC\u51FA\u672C\u54C1\u201C${itemName}\u201D\u4E0E\u7ADE\u54C1\u201C${competitorName}\u201D\u7684\u4E94\u90E8\u5206\u5BF9\u6BD4\u6570\u636E`,
      metadata: {
        cacheResourceKind: "dmp.growup-path.csv",
        cacheSourceIdentity: `dmp.growup-path:${shortIdentity3(context.datasetKey)}`,
        cacheLabel: "\u672C\u54C1\u4E0E\u7ADE\u54C1\u6253\u7206\u8DEF\u5F84\u5BF9\u6BD4\u6570\u636E",
        readyTooltip: "\u70B9\u51FB\u5BFC\u51FA",
        runningLabel: "\u5BFC\u51FA\u4E2D",
        runningMessage: "\u6B63\u5728\u7B49\u5F85\u5E76\u91C7\u96C6\u4E09\u4E2A\u5F02\u6B65\u5BF9\u6BD4\u9875\u7B7E...",
        doneLabel: "\u9884\u89C8",
        doneTooltip: "\u5BFC\u51FA\u5B8C\u6210\uFF0C\u70B9\u51FB\u9884\u89C8",
        errorLabel: "\u91CD\u8BD5",
        errorTooltip: "\u70B9\u51FB\u91CD\u8BD5\u5BFC\u51FA",
        initialProgress: 5
      }
    }],
    metadata: { cardActionId: actionId, doneAction: "preview", kind: "growup-path" }
  }] : [];
  const requiredResources = exportReady ? [{ resourceId }] : void 0;
  return {
    schemaVersion: 1,
    site: "generic",
    platform: "third-party-data",
    module: "dmp.growupPath",
    pageType: "report",
    metaInfo: dmpShopMetaInfo(context.user.shopId, context.user.shopName),
    identity: {
      key: conversationKey3,
      stableKey: conversationKey3,
      displayKey: itemName,
      sourceUrl: context.url,
      sourceTitle: context.title,
      entityType: "product",
      entityId: itemId2 || void 0
    },
    scope: { entityKey: conversationKey3, datasetKey: context.datasetKey, cacheKey: conversationKey3 },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "ignore",
      urlChange: "refresh",
      contentChange: "refresh"
    },
    resources,
    card: {
      title: "\u8FBE\u6469\u76D8",
      info: {
        title: "\u5546\u54C1\u6253\u7206\u8DEF\u5F84",
        tags: context.overviewTags
      },
      sections: exportReady ? [{
        kind: "resources",
        id: "dmp-growup-path-resources",
        title: "\u53EF\u5BFC\u51FA\u6570\u636E",
        resourceIds: [resourceId]
      }] : []
    },
    suggestions: [
      {
        id: "analyze-growup-path",
        label: "\u5206\u6790\u5F53\u524D\u5546\u54C1\u6253\u7206\u8DEF\u5F84",
        prompt: `\u8BF7\u7ED3\u5408\u5F53\u524D\u8FBE\u6469\u76D8\u6253\u7206\u8DEF\u5F84\u9875\u9762\uFF0C\u5206\u6790${subject}\u7684\u5F53\u524D\u6210\u957F\u9636\u6BB5\u3001\u4F18\u52BF\u3001\u4E0D\u8DB3\u548C\u5173\u952E\u589E\u957F\u673A\u4F1A\u3002${promptReference}`,
        requiredResources
      },
      {
        id: "summarize-growup-path",
        label: "\u603B\u7ED3\u4F18\u52BF\u4E0E\u4E0D\u8DB3",
        prompt: `\u8BF7\u7ED3\u5408\u5F53\u524D\u8FBE\u6469\u76D8\u6253\u7206\u8DEF\u5F84\u9875\u9762\uFF0C\u603B\u7ED3${subject}\u76F8\u5BF9\u6210\u529F\u5546\u54C1\u7684\u4E3B\u8981\u4F18\u52BF\u4E0E\u4E0D\u8DB3\u3002${promptReference}`,
        requiredResources
      },
      {
        id: "plan-growup-path",
        label: "\u7ED9\u51FA\u4E0B\u4E00\u9636\u6BB5\u5EFA\u8BAE",
        prompt: `\u8BF7\u7ED3\u5408\u5F53\u524D\u8FBE\u6469\u76D8\u6253\u7206\u8DEF\u5F84\u9875\u9762\uFF0C\u4E3A${subject}\u7ED9\u51FA\u4E0B\u4E00\u6210\u957F\u9636\u6BB5\u7684\u4F18\u5148\u884C\u52A8\u5EFA\u8BAE\u3002${promptReference}`,
        requiredResources
      }
    ],
    references: exportReady ? [{
      token: referenceToken,
      label: "\u672C\u54C1\u4E0E\u7ADE\u54C1\u6253\u7206\u8DEF\u5F84\u5BF9\u6BD4",
      resourceId,
      description: "\u5BFC\u51FA\u5E76\u5F15\u7528\u672C\u54C1\u3001\u7ADE\u54C1\u3001\u5173\u952E\u6307\u6807\u3001\u63A8\u5E7F\u7B56\u7565\u548C\u4EBA\u7FA4\u5BF9\u6BD4\u6570\u636E"
    }] : [],
    message: exportReady ? `\u5DF2\u8BC6\u522B\u672C\u54C1\u201C${itemName}\u201D\u4E0E\u5F53\u524D\u9009\u4E2D\u7ADE\u54C1\u201C${competitorName}\u201D\uFF0C\u53EF\u4EE5\u4E00\u6B21\u5BFC\u51FA\u4E94\u90E8\u5206\u5BF9\u6BD4\u6570\u636E\u3002

${context.tags.join("  \n")}` : `\u5DF2\u8BC6\u522B\u5F53\u524D\u5546\u54C1\u6253\u7206\u8DEF\u5F84\u9875\u9762\u3002\u8BF7\u7B49\u5F85\u5546\u54C1\u6570\u636E\u52A0\u8F7D\u5B8C\u6210\u5E76\u9009\u62E9\u7ADE\u54C1\u540E\u5BFC\u51FA\u3002

${context.tags.join("  \n")}`
  };
}

// packages/tx/dmp/growup-path/collector.ts
var import_plugins16 = require("@dabi/plugins");

// packages/tx/dmp/growup-path/normalize.ts
function withoutCompetitorPrefix(value) {
  return value.replace(/^(?:成功品|竞品)\s*[:：]\s*/, "");
}
function normalizeGrowupCell(value) {
  const normalized = withoutCompetitorPrefix(text(value));
  if (!normalized || normalized === "-" || normalized === "--" || normalized === "\u2014") return "";
  if (/^0E-\d+$/i.test(normalized)) return "0";
  return normalized;
}
function formatGrowupMetric(value, format) {
  const normalized = normalizeGrowupCell(value);
  if (!normalized) return "";
  if (/[%~<>万]/.test(normalized)) return normalized;
  const numeric7 = Number(normalized.replace(/,/g, ""));
  if (!Number.isFinite(numeric7)) return normalized;
  if (text(format) === "ROUND_OFF_1_PERCENT") return `${(numeric7 * 100).toFixed(1)}%`;
  if (text(format) === "ROUND_OFF_0") return Math.round(numeric7).toLocaleString("zh-CN");
  return normalized;
}
function growupDateRange(source) {
  const data = record2(source);
  const adcConfig = record2(data.adcConfig);
  const properties2 = record2(adcConfig.properties);
  const observeMap = record2(properties2.observeMap);
  let startDate = text(observeMap.startDate);
  let endDate = text(observeMap.endDate);
  if (!startDate || !endDate) {
    const params = record2(properties2.params);
    try {
      const conditions = array(JSON.parse(text(params.filterCondition) || "[]")).map(record2);
      const dateCondition = conditions.find((condition) => array(condition.values).length >= 2);
      startDate = startDate || text(array(dateCondition?.values)[0]);
      endDate = endDate || text(array(dateCondition?.values)[1]);
    } catch {
    }
  }
  if ((!startDate || !endDate) && text(record2(data.compData).rangeDesc)) {
    const match2 = text(record2(data.compData).rangeDesc).match(/(\d{4}-\d{2}-\d{2}).*?(\d{4}-\d{2}-\d{2})/);
    startDate = startDate || text(match2?.[1]);
    endDate = endDate || text(match2?.[2]);
  }
  return startDate && endDate ? `${startDate} \u81F3 ${endDate}` : startDate || endDate;
}
function growupFileDateRange(startValue, endValue) {
  const compactDate2 = (value) => text(value).replace(/\D/g, "");
  return [compactDate2(startValue), compactDate2(endValue)].filter(Boolean).join("-");
}
function buildGrowupIndexRows(active) {
  const source = record2(active);
  const card = record2(record2(source.compData).INDEX_CARD);
  const fields = array(card.fields).map(record2);
  const values2 = array(card.values).map(record2);
  const rows = fields.map((field, index) => {
    const value = values2[index] || {};
    return [
      text(field.name),
      formatGrowupMetric(value.value, field.format),
      formatGrowupMetric(value.c_value, field.format)
    ];
  });
  return [["\u6307\u6807", "\u672C\u54C1", "\u7ADE\u54C1"], ...rows.length ? rows : [["", "", ""]]];
}
function columnTitle(column) {
  return text(column.headerTitle || column.name || column.key);
}
function buildGrowupPairedRows(columnsValue, blocksValue) {
  const columns = array(columnsValue).map(record2);
  const first = columns[0] || { key: "name", headerTitle: "\u540D\u79F0" };
  const metrics2 = columns.slice(1);
  const headers = [columnTitle(first), ...metrics2.flatMap((metric) => [
    `${columnTitle(metric)}-\u672C\u54C1`,
    `${columnTitle(metric)}-\u7ADE\u54C1`
  ])];
  const rows = array(blocksValue).map(record2).map((block) => {
    const itemCells = record2(block.itemCells);
    const competitorCells = record2(block.succCells);
    return [
      normalizeGrowupCell(block.sceneName || block.name || block[first.key]),
      ...metrics2.flatMap((metric) => [
        normalizeGrowupCell(itemCells[text(metric.key)]),
        normalizeGrowupCell(competitorCells[text(metric.key)])
      ])
    ];
  });
  return [headers, ...rows.length ? rows : [headers.map(() => "")]];
}
function buildGrowupDistributionRows(structureValue) {
  const structure = record2(structureValue);
  const chartData = array(structure.chartData).map(record2);
  const item = chartData.find((row3) => text(row3.itemName) === "\u672C\u54C1") || {};
  const competitor = chartData.find((row3) => /成功品|竞品/.test(text(row3.itemName))) || {};
  const blocks = array(structure.sceneMergedBlocks).map(record2);
  const sceneNames = blocks.map((block) => text(block.sceneName)).filter(Boolean);
  const fallbackNames = [.../* @__PURE__ */ new Set([...Object.keys(item), ...Object.keys(competitor)])].filter((key) => key !== "itemName");
  const names = sceneNames.length ? sceneNames : fallbackNames;
  const percent4 = (value) => {
    const numeric7 = Number(value);
    return Number.isFinite(numeric7) ? `${(numeric7 * 100).toFixed(1)}%` : "";
  };
  const rows = names.map((name) => [name, percent4(item[name]), percent4(competitor[name])]);
  return [["\u4E00\u7EA7\u573A\u666F\u540D\u79F0", "\u6D88\u8017\u5360\u6BD4-\u672C\u54C1", "\u6D88\u8017\u5360\u6BD4-\u7ADE\u54C1"], ...rows.length ? rows : [["", "", ""]]];
}
function buildGrowupKeywordRows(strategyValue) {
  const strategy = record2(strategyValue);
  const columns = array(strategy.keywordTableColumns).map(record2);
  const normalizedColumns = columns.length ? columns : [
    { key: "keywordName", headerTitle: "TOP\u5173\u952E\u8BCD" },
    { key: "keywordType", headerTitle: "\u5173\u952E\u8BCD\u7C7B\u578B" },
    { key: "impression", headerTitle: "\u5C55\u73B0\u91CF" },
    { key: "click", headerTitle: "\u70B9\u51FB\u91CF" },
    { key: "ctr", headerTitle: "\u70B9\u51FB\u7387" },
    { key: "conversionRate", headerTitle: "\u6210\u4EA4\u8F6C\u5316\u7387" }
  ];
  const headers = ["\u5BF9\u8C61", ...normalizedColumns.map(columnTitle)];
  const itemRows = array(strategy.itemKeywordRows).map(record2);
  const competitorRows = array(strategy.successKeywordRows).map(record2);
  const cells = (subject, row3) => [
    subject,
    ...normalizedColumns.map((column) => normalizeGrowupCell(row3[text(column.key)]))
  ];
  return [
    headers,
    ...itemRows.length ? itemRows.map((row3) => cells("\u672C\u54C1", row3)) : [cells("\u672C\u54C1", {})],
    ...competitorRows.length ? competitorRows.map((row3) => cells("\u7ADE\u54C1", row3)) : [cells("\u7ADE\u54C1", {})]
  ];
}
function buildGrowupAudienceRows(activeValue) {
  const active = record2(activeValue);
  const table2 = record2(record2(active.compData).TABLE);
  const columns = array(table2.columns).map(record2);
  const metrics2 = columns.map((column) => record2(record2(array(column.cells)[0]).field));
  const rows = array(table2.rows).map(record2);
  const values2 = array(table2.values).map((row3) => array(row3).map(record2));
  const dimensionField = record2(record2(array(rows[0]?.cells)[0]).field);
  const dimensionTitle = text(dimensionField.name) || "\u4EBA\u7FA4\u7ED3\u6784";
  const headers = [dimensionTitle, ...metrics2.flatMap((metric) => [
    `${text(metric.name)}-\u672C\u54C1`,
    `${text(metric.name)}-\u7ADE\u54C1`
  ])];
  const result = rows.map((row3, rowIndex) => {
    const dimension = record2(array(row3.cells)[0]);
    return [
      normalizeGrowupCell(dimension.value),
      ...metrics2.flatMap((metric, metricIndex) => {
        const value = values2[rowIndex]?.[metricIndex] || {};
        return [
          formatGrowupMetric(value.value, metric.format),
          formatGrowupMetric(value.c_value, metric.format)
        ];
      })
    ];
  });
  return [headers, ...result.length ? result : [headers.map(() => "")]];
}

// packages/tx/dmp/growup-path/runtime.ts
var import_plugins15 = require("@dabi/plugins");

// packages/tx/dmp/growup-path/page-scripts.ts
var DMP_GROWUP_PATH_SNAPSHOT_JS = `(function(){
  function clone(value){ try { return JSON.parse(JSON.stringify(value)); } catch (_) { return null; } }
  function text(value){ return value == null ? '' : String(value).replace(/\\s+/g, ' ').trim(); }
  function route(){ var raw=String(location.hash || '').replace(/^#!/, '').replace(/^#/, ''); return (raw.split('?')[0] || '/').replace(/\\/+$/, '') || '/'; }
  function all(){
    try {
      var cache=(window.seajs && window.seajs.cache) || {};
      var key=Object.keys(cache).find(function(item){ return /magix\\.js$/.test(item); });
      var magix=key && cache[key] && cache[key].exports;
      return magix && magix.Vframe && magix.Vframe.all ? (magix.Vframe.all() || {}) : {};
    } catch (_) { return {}; }
  }
  function data(vf){ return (vf && vf.$v && vf.$v.updater && vf.$v.updater.$d) || {}; }
  function byPath(items, pattern){ return Object.values(items).find(function(vf){ return pattern.test((vf && vf.path) || ''); }); }
  function adc(source){ return source && (source.adcConfig || source.props && source.props.adcConfig) || {}; }
  function ready(config){ return config && config.status === 'finish' && config._ready === true; }
  try {
    var items=all();
    var main=data(byPath(items, /pages\\/items\\/growup-path\\?(?!.*(?:filters|path))/));
    var pathState=data(byPath(items, /growup-path\\/path\\?/));
    var success=data(byPath(items, /growup-path\\/success-cases-custom\\?/));
    var compare=data(byPath(items, /growup-path\\/compare-analysis\\?/));
    var keyCard=data(byPath(items, /growup-path\\/compare-analysis\\/index-card\\?/));
    var audience=data(byPath(items, /growup-path\\/compare-analysis\\/table\\?/));
    var structure=data(byPath(items, /growthPath\\/sceneStructure\\?/));
    var strategy=data(byPath(items, /growthPath\\/sceneStrategy\\?/));
    var sceneSelector=Object.values(items).map(data).find(function(item){ return item && item.adcConfig && item.adcConfig.code === 'sceneLevel1Id'; }) || {};
    var activeTab='';
    if (structure && Object.keys(structure).length) activeTab='\u63A8\u5E7F\u7B56\u7565\u5BF9\u6BD4';
    else if (audience && Object.keys(audience).length) activeTab='\u4EBA\u7FA4\u5BF9\u6BD4';
    else if (keyCard && Object.keys(keyCard).length) activeTab='\u5173\u952E\u6307\u6807\u5BF9\u6BD4';
    var error='';
    var isReady=false;
    var activeData={};
    if (activeTab === '\u5173\u952E\u6307\u6807\u5BF9\u6BD4') {
      error=text(keyCard.errorMsg);
      isReady=ready(adc(keyCard)) && keyCard.compData && keyCard.compData.status === 1;
      activeData={ adcConfig:clone(adc(keyCard)), compData:clone(keyCard.compData), errorMsg:error };
    } else if (activeTab === '\u63A8\u5E7F\u7B56\u7565\u5BF9\u6BD4') {
      error=text(structure.errorMsg || strategy.errorMsg);
      isReady=ready(adc(structure)) && ready(adc(strategy));
      activeData={
        structure:clone({ adcConfig:adc(structure), tableColumns:structure.tableColumns, metricColumns:structure.metricColumns, chartData:structure.chartData, sceneMergedBlocks:structure.sceneMergedBlocks, errorMsg:structure.errorMsg }),
        strategy:clone({ adcConfig:adc(strategy), sceneTableColumns:strategy.sceneTableColumns, metricSceneColumns:strategy.metricSceneColumns, keywordTableColumns:strategy.keywordTableColumns, sceneMergedBlocks:strategy.sceneMergedBlocks, successKeywordRows:strategy.successKeywordRows, itemKeywordRows:strategy.itemKeywordRows, showKeywordTables:strategy.showKeywordTables, errorMsg:strategy.errorMsg }),
        sceneSelector:clone({ data:sceneSelector.data, adcConfig:sceneSelector.adcConfig }),
        errorMsg:error
      };
    } else if (activeTab === '\u4EBA\u7FA4\u5BF9\u6BD4') {
      error=text(audience.errorMsg);
      isReady=ready(adc(audience)) && audience.compData && audience.compData.status === 1;
      activeData={ adcConfig:clone(adc(audience)), compData:clone(audience.compData), errorMsg:error };
    }
    return {
      ok:true,
      url:location.href,
      route:route(),
      current:clone(main.itemInfo) || {},
      itemId:text(main.itemId || main.itemInfo && (main.itemInfo.id || main.itemInfo.itemId)),
      competitor:clone(success.selectedItem) || {},
      competitorId:text(success.selectedItem && (success.selectedItem.itemId || success.selectedItem.id) || pathState.successItemIds),
      path:{ startDate:text(success.startDate), endDate:text(success.endDate), intervalDays:main.intervalDays, targetId:main.targetId, stages:clone(success.stages || pathState.stages) || [] },
      activeTab:activeTab,
      ready:!!isReady && compare.compLoading !== true,
      loading:compare.compLoading === true || !isReady,
      error:error,
      active:activeData
    };
  } catch(error){ return { ok:false, url:location.href, route:route(), error:error && error.message ? error.message : String(error) }; }
})()`;
function buildDmpGrowupPathTabSelectScript(tab) {
  const target = JSON.stringify(tab).replace(/</g, "\\u003c");
  return `(function(target){
    function text(value){ return value == null ? '' : String(value).replace(/\\s+/g, ' ').trim(); }
    function visible(node){ if (!node || !node.getClientRects || !node.getClientRects().length) return false; var style=getComputedStyle(node); return style.display!=='none' && style.visibility!=='hidden'; }
    var allowed=['\u5173\u952E\u6307\u6807\u5BF9\u6BD4','\u63A8\u5E7F\u7B56\u7565\u5BF9\u6BD4','\u4EBA\u7FA4\u5BF9\u6BD4'];
    if (allowed.indexOf(target)<0) return {ok:false,message:'\u4E0D\u652F\u6301\u7684\u6253\u7206\u8DEF\u5F84\u5BF9\u6BD4\u7C7B\u578B'};
    var candidates=Array.from(document.querySelectorAll('a,button,[role="tab"],span,div')).filter(function(node){ return visible(node) && text(node.textContent)===target; });
    candidates.sort(function(left,right){
      function score(node){ var tag=String(node.tagName||'').toLowerCase(); return (tag==='a'||tag==='button'||node.getAttribute('role')==='tab'?0:10)+(node.children?node.children.length:0); }
      return score(left)-score(right);
    });
    var node=candidates[0];
    if (!node) return {ok:false,message:'\u9875\u9762\u4E0A\u6CA1\u6709\u627E\u5230\u201C'+target+'\u201D\u6807\u7B7E'};
    var clickable=node.closest('a,button,[role="tab"]') || node;
    if (typeof clickable.click!=='function') return {ok:false,message:'\u201C'+target+'\u201D\u6807\u7B7E\u4E0D\u53EF\u70B9\u51FB'};
    clickable.click();
    return {ok:true};
  })(${target})`;
}

// packages/tx/dmp/growup-path/runtime.ts
var DMP_GROWUP_PATH_TABS = ["\u5173\u952E\u6307\u6807\u5BF9\u6BD4", "\u63A8\u5E7F\u7B56\u7565\u5BF9\u6BD4", "\u4EBA\u7FA4\u5BF9\u6BD4"];
var DMP_GROWUP_PATH_PACING = {
  betweenTabsMinMs: 1800,
  betweenTabsMaxMs: 2600,
  afterClickMinMs: 2200,
  afterClickMaxMs: 3200,
  pollMinMs: 1e3,
  pollMaxMs: 1600
};
function contextChanged() {
  const error = new Error("\u672C\u54C1\u3001\u7ADE\u54C1\u6216\u65E5\u671F\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u672C\u6B21\u5BFC\u51FA\u5DF2\u53D6\u6D88\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u5BFC\u51FA\u3002");
  error.code = "DMP_CONTEXT_CHANGED";
  return error;
}
async function delayDmpGrowupPath(minMs, maxMs) {
  const lower = Math.max(0, Math.floor(minMs));
  const upper = Math.max(lower, Math.floor(maxMs));
  const duration = lower + Math.floor(Math.random() * (upper - lower + 1));
  await delay(duration);
}
async function readCurrentDmpGrowupPathContext() {
  const context = normalizeDmpProbe(await import_plugins15.browser.eval(DMP_GROWUP_PATH_PROBE_JS, { timeoutMs: 1e4 }));
  if (!context || context.kind !== "growup-path") throw new Error("\u672A\u8BC6\u522B\u5F53\u524D\u5546\u54C1\u6253\u7206\u8DEF\u5F84\u9875\u9762");
  return context;
}
async function readDmpGrowupPathSnapshot() {
  const snapshot = record2(await import_plugins15.browser.eval(DMP_GROWUP_PATH_SNAPSHOT_JS, { timeoutMs: 1e4 }));
  if (snapshot.ok !== true) throw new Error(text(snapshot.error) || "\u8BFB\u53D6\u5546\u54C1\u6253\u7206\u8DEF\u5F84\u8FD0\u884C\u6570\u636E\u5931\u8D25");
  return snapshot;
}
function sameSelection(left, right) {
  const leftPath = record2(left.path);
  const rightPath = record2(right.path);
  return text(left.itemId) === text(right.itemId) && text(left.competitorId) === text(right.competitorId) && text(leftPath.startDate) === text(rightPath.startDate) && text(leftPath.endDate) === text(rightPath.endDate);
}
async function selectDmpGrowupPathTab(initial, targetTab) {
  if (!DMP_GROWUP_PATH_TABS.includes(targetTab)) throw new Error(`\u4E0D\u652F\u6301\u7684\u6253\u7206\u8DEF\u5F84\u9875\u7B7E\uFF1A${targetTab}`);
  if (text(initial.activeTab) !== targetTab) {
    const selected = record2(await import_plugins15.browser.eval(buildDmpGrowupPathTabSelectScript(targetTab), { timeoutMs: 1e4 }));
    if (selected.ok !== true) throw new Error(text(selected.message) || `\u65E0\u6CD5\u5207\u6362\u5230${targetTab}`);
    await delayDmpGrowupPath(DMP_GROWUP_PATH_PACING.afterClickMinMs, DMP_GROWUP_PATH_PACING.afterClickMaxMs);
  }
  const startedAt = Date.now();
  let latest = initial;
  while (Date.now() - startedAt < 18e3) {
    latest = await readDmpGrowupPathSnapshot();
    if (!sameSelection(initial, latest)) throw contextChanged();
    if (text(latest.activeTab) === targetTab) {
      if (text(latest.error)) throw new Error(`${targetTab}\u52A0\u8F7D\u5931\u8D25\uFF1A${text(latest.error)}`);
      if (latest.ready === true) return latest;
    }
    await delayDmpGrowupPath(DMP_GROWUP_PATH_PACING.pollMinMs, DMP_GROWUP_PATH_PACING.pollMaxMs);
  }
  throw new Error(text(latest.error) || `${targetTab}\u4ECD\u5728\u5F02\u6B65\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002`);
}

// packages/tx/dmp/growup-path/collector.ts
function joinedValue(value) {
  if (Array.isArray(value)) {
    return value.map((item) => {
      const row3 = record2(item);
      return text(row3.name || row3.label || row3.value || item);
    }).filter(Boolean).join("\u3001");
  }
  if (value && typeof value === "object") {
    return Object.values(record2(value)).map(text).filter((item) => item && item !== "[object Object]").join("\u3001");
  }
  return text(value);
}
function firstValue(...values2) {
  return values2.map(joinedValue).find(Boolean) || "";
}
function itemInfoRows(context, snapshot) {
  const visible = record2(context.data);
  const item = record2(snapshot.current);
  return [
    ["\u5B57\u6BB5", "\u503C"],
    ["\u5546\u54C1\u540D\u79F0", firstValue(item.name, item.itemName, visible.itemName)],
    ["\u5546\u54C1ID", firstValue(snapshot.itemId, item.id, item.itemId, visible.itemId)],
    ["\u4EF7\u683C", formatNumericText(firstValue(visible.price, item.reservePrice, item.price))],
    ["\u4E0A\u67B6\u65F6\u957F", formatNumericText(firstValue(visible.onShelfDays, item.onlineDays))],
    ["\u8FD130\u65E5\u6210\u4EA4GMV\u53F6\u5B50\u7C7B\u76EE\u6392\u540D", formatNumericText(firstValue(item.gmv30dRank, visible.recentGmvRank))],
    ["\u6392\u540D\u53D8\u5316", formatNumericText(normalizeGrowupCell(item.gmv30dRankIncr))],
    ["\u8FD130\u65E5\u6210\u4EA4\u91D1\u989D", formatNumericText(firstValue(item.amt30day, visible.recentAmount))],
    ["\u8F83\u6628\u65E5\u6210\u4EA4\u91D1\u989D\u53D8\u5316", formatNumericText(normalizeGrowupCell(item.amt30dayDiffWithBefore))],
    ["\u751F\u547D\u5468\u671F", firstValue(visible.lifecycle, item.lifeStageName, item.lifeStageCode)],
    ["\u4EF7\u683C\u7B49\u7EA7", formatNumericText(firstValue(visible.priceLevel, item.priceLevel))],
    ["\u7C7B\u76EE", firstValue(item.cateName, item.categoryName)],
    ["\u5C5E\u6027", firstValue(visible.attributes, item.attribute)],
    ["\u9996\u6B21\u4E0A\u67B6\u65F6\u95F4", firstValue(item.firstStartsTime)],
    ["\u4E3B\u56FE\u94FE\u63A5", firstValue(item.pictUrl, item.imageUrl, visible.imageUrl)],
    ["\u5546\u54C1\u94FE\u63A5", firstValue(item.detailUrl, item.itemUrl)]
  ];
}
function competitorInfoRows(context, snapshot) {
  const visible = record2(context.data);
  const competitor = { ...record2(visible.competitor), ...record2(snapshot.competitor) };
  const path = record2(snapshot.path);
  return [
    ["\u5B57\u6BB5", "\u503C"],
    ["\u5546\u54C1\u540D\u79F0", firstValue(competitor.itemTitle, competitor.itemName, competitor.name)],
    ["\u5546\u54C1ID", firstValue(snapshot.competitorId, competitor.itemId, competitor.id, visible.competitorId)],
    ["\u6807\u7B7E", firstValue(competitor.labels, competitor.label)],
    ["\u8BF4\u660E", firstValue(competitor.desc, competitor.description)],
    ["\u6210\u957F\u8DEF\u5F84\u5F00\u59CB\u65E5\u671F", firstValue(path.startDate, visible.startDate)],
    ["\u6210\u957F\u8DEF\u5F84\u622A\u6B62\u65E5\u671F", firstValue(path.endDate, visible.endDate)],
    ["\u8DEF\u5F84\u5929\u6570", firstValue(path.intervalDays, visible.intervalDays)],
    ["\u4E3B\u56FE\u94FE\u63A5", firstValue(competitor.itemPictUrl, competitor.pictUrl, competitor.imageUrl)],
    ["\u5546\u54C1\u94FE\u63A5", firstValue(competitor.detailUrl, competitor.itemUrl)]
  ];
}
function selectedSceneName(active) {
  const selector = record2(active.sceneSelector);
  const selected = text(selector.data);
  const options = array(record2(selector.adcConfig).subComponentList).map(record2);
  return text(options.find((option) => text(option.code) === selected)?.name) || selected;
}
function promotionRows(activeValue) {
  const active = record2(activeValue);
  const structure = record2(active.structure);
  const strategy = record2(active.strategy);
  const scene = selectedSceneName(active);
  return [
    ["\u5206\u6790\u5468\u671F", growupDateRange(structure)],
    [],
    ["\u573A\u666F\u6295\u8D44\u7ED3\u6784-\u6D88\u8017\u5206\u5E03"],
    ...buildGrowupDistributionRows(structure),
    [],
    ["\u4E00\u7EA7\u573A\u666F\u6307\u6807"],
    ...buildGrowupPairedRows(structure.tableColumns, structure.sceneMergedBlocks),
    [],
    [`\u573A\u666F\u6295\u653E\u7B56\u7565\u660E\u7EC6${scene ? `\uFF08${scene}\uFF09` : ""}`],
    ...buildGrowupPairedRows(strategy.sceneTableColumns, strategy.sceneMergedBlocks),
    [],
    ["TOP\u5173\u952E\u8BCD"],
    ...buildGrowupKeywordRows(strategy)
  ];
}
function dataRows(rows) {
  return rows.slice(1).filter((row3) => row3.some(Boolean)).length;
}
function reportPeriod(snapshot) {
  const path = record2(snapshot.path);
  const startDate = text(path.startDate);
  const endDate = text(path.endDate);
  return startDate && endDate ? `${startDate} \u81F3 ${endDate}` : startDate || endDate;
}
async function collectGrowupPathReport(context) {
  const initial = await readDmpGrowupPathSnapshot();
  const itemId2 = text(initial.itemId);
  const competitorId = text(initial.competitorId);
  if (!itemId2) throw new Error("\u672C\u54C1\u4FE1\u606F\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
  if (!competitorId) throw new Error("\u8BF7\u5148\u9009\u62E9\u4E00\u4E2A\u7ADE\u54C1\uFF0C\u518D\u5BFC\u51FA\u672C\u54C1\u4E0E\u7ADE\u54C1\u5BF9\u6BD4\u3002");
  const originalTab = text(initial.activeTab);
  const captured = /* @__PURE__ */ new Map();
  let cursor = initial;
  try {
    for (const [index, tab] of DMP_GROWUP_PATH_TABS.entries()) {
      (0, import_plugins16.updateActionStatus)({
        phase: "running",
        message: `\u6B63\u5728\u7B49\u5F85${tab}\u5F02\u6B65\u6570\u636E\u52A0\u8F7D...`,
        progress: 15 + index * 22
      });
      await delayDmpGrowupPath(
        DMP_GROWUP_PATH_PACING.betweenTabsMinMs,
        DMP_GROWUP_PATH_PACING.betweenTabsMaxMs
      );
      cursor = await selectDmpGrowupPathTab(cursor, tab);
      captured.set(tab, cursor);
    }
  } finally {
    if (DMP_GROWUP_PATH_TABS.includes(originalTab)) {
      try {
        const current = await readDmpGrowupPathSnapshot();
        if (text(current.activeTab) !== originalTab) {
          await delayDmpGrowupPath(
            DMP_GROWUP_PATH_PACING.betweenTabsMinMs,
            DMP_GROWUP_PATH_PACING.betweenTabsMaxMs
          );
          await selectDmpGrowupPathTab(current, originalTab);
        }
      } catch {
      }
    }
  }
  const keySnapshot = captured.get("\u5173\u952E\u6307\u6807\u5BF9\u6BD4");
  const promotionSnapshot = captured.get("\u63A8\u5E7F\u7B56\u7565\u5BF9\u6BD4");
  const audienceSnapshot = captured.get("\u4EBA\u7FA4\u5BF9\u6BD4");
  const itemRows = itemInfoRows(context, initial);
  const competitorRows = competitorInfoRows(context, initial);
  const keyActive = record2(keySnapshot.active);
  const promotionActive = record2(promotionSnapshot.active);
  const audienceActive = record2(audienceSnapshot.active);
  const keyRows = [["\u5206\u6790\u5468\u671F", growupDateRange(keyActive)], [], ...buildGrowupIndexRows(keyActive)];
  const promoRows = promotionRows(promotionActive);
  const audienceRows = [["\u5206\u6790\u5468\u671F", growupDateRange(audienceActive)], [], ...buildGrowupAudienceRows(audienceActive)];
  const itemName = firstValue(record2(initial.current).name, context.data.itemName, itemId2);
  const competitorName = firstValue(record2(initial.competitor).itemTitle, record2(context.data.competitor).itemTitle, competitorId);
  const period = reportPeriod(initial);
  const path = record2(initial.path);
  const filePeriod = growupFileDateRange(path.startDate, path.endDate);
  const filePeriodSuffix = filePeriod ? `_${filePeriod}` : "";
  const count = [itemRows, competitorRows, keyRows, promoRows, audienceRows].reduce((total, rows) => total + dataRows(rows), 0);
  (0, import_plugins16.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u5408\u5E76\u672C\u54C1\u3001\u7ADE\u54C1\u548C\u4E09\u7C7B\u5BF9\u6BD4\u6570\u636E...", progress: 86 });
  return {
    kind: "growup-path",
    title: "\u672C\u54C1\u4E0E\u7ADE\u54C1\u6253\u7206\u8DEF\u5F84\u5BF9\u6BD4",
    fileName: safeFilePart(`\u6253\u7206\u8DEF\u5F84_\u672C\u54C1${itemId2}_\u7ADE\u54C1${competitorId}${filePeriodSuffix}`, "\u6253\u7206\u8DEF\u5F84\u5BF9\u6BD4") + ".csv",
    outputPath: `\u8FBE\u6469\u76D8/\u5546\u54C1\u6253\u7206\u8DEF\u5F84/${safeFilePart(itemName, itemId2)}`,
    summary: [
      ["\u672C\u54C1", `${itemName}\uFF08\u5546\u54C1ID\uFF1A${itemId2}\uFF09`],
      ["\u7ADE\u54C1", `${competitorName}\uFF08\u5546\u54C1ID\uFF1A${competitorId}\uFF09`],
      ["\u6210\u957F\u8DEF\u5F84\u5468\u671F", period],
      ["\u5173\u952E\u6307\u6807\u5468\u671F", growupDateRange(keyActive)],
      ["\u63A8\u5E7F\u7B56\u7565\u5468\u671F", growupDateRange(record2(promotionActive.structure))],
      ["\u4EBA\u7FA4\u5BF9\u6BD4\u5468\u671F", growupDateRange(audienceActive)],
      ["\u5BFC\u51FA\u65F6\u95F4", (/* @__PURE__ */ new Date()).toLocaleString("zh-CN", { hour12: false })]
    ],
    sections: [
      { title: "\u672C\u54C1\u4FE1\u606F", rows: itemRows, dataRowCount: itemRows.length - 1 },
      { title: "\u7ADE\u54C1\u4FE1\u606F", rows: competitorRows, dataRowCount: competitorRows.length - 1 },
      { title: "\u5173\u952E\u6307\u6807\u5BF9\u6BD4", rows: keyRows, dataRowCount: dataRows(keyRows) },
      { title: "\u63A8\u5E7F\u7B56\u7565\u5BF9\u6BD4", rows: promoRows, dataRowCount: dataRows(promoRows) },
      { title: "\u4EBA\u7FA4\u5BF9\u6BD4", rows: audienceRows, dataRowCount: dataRows(audienceRows) }
    ],
    count,
    datasetKey: context.datasetKey,
    metadata: { itemId: itemId2, competitorId, period }
  };
}

// packages/tx/dmp/growup-path/collection-state.ts
var activeCollectionCount = 0;
function beginDmpGrowupPathCollection() {
  activeCollectionCount += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    activeCollectionCount = Math.max(0, activeCollectionCount - 1);
  };
}
function isDmpGrowupPathCollectionActive() {
  return activeCollectionCount > 0;
}

// packages/tx/dmp/growup-path/action-handler.ts
function contextChanged2() {
  const error = new Error("\u672C\u54C1\u3001\u7ADE\u54C1\u6216\u65E5\u671F\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u672C\u6B21\u5BFC\u51FA\u5DF2\u53D6\u6D88\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u5BFC\u51FA\u3002");
  error.code = "DMP_CONTEXT_CHANGED";
  return error;
}
function runDmpGrowupPathExport(context) {
  const requestedDatasetKey = text(record2(context.payload).datasetKey);
  const finishCollection = beginDmpGrowupPathCollection();
  return runDmpExportAction(context, "growup-path", async (current) => {
    if (requestedDatasetKey && requestedDatasetKey !== current.datasetKey) throw contextChanged2();
    return collectGrowupPathReport(current);
  }, {
    readContext: readCurrentDmpGrowupPathContext,
    async assertContext(report3) {
      const current = await readCurrentDmpGrowupPathContext();
      if (current.datasetKey !== report3.datasetKey) throw contextChanged2();
    }
  }).finally(finishCollection);
}

// packages/tx/dmp/growup-path/index.ts
async function extractGrowupPath(context) {
  const probe2 = normalizeDmpProbe(await context.eval(DMP_GROWUP_PATH_PROBE_JS));
  if (!probe2 || probe2.kind !== "growup-path" || !probe2.available) return null;
  return { data: probe2, viewModel: buildDmpGrowupPathViewModel(probe2) };
}
var dmpGrowupPathPage = {
  id: "dmp:growup-path",
  match: matchDmpGrowupPath,
  actions: { "dmp.growupPath.export": runDmpGrowupPathExport },
  observations: () => DMP_CONTEXT_OBSERVATIONS,
  observe: (context) => isDmpGrowupPathCollectionActive() ? Promise.resolve(null) : observeDmpContext(context, extractGrowupPath),
  async extract(context) {
    return trackDmpResult(context, await extractGrowupPath(context));
  }
};

// packages/tx/dmp/home/action-handler.ts
var import_plugins17 = require("@dabi/plugins");

// packages/tx/dmp/home/actions.ts
var DMP_HOME_EXPORT_CAPABILITY = "dmp.home.export";
var DMP_HOME_CONSUMER_ASSETS_EXPORT_CAPABILITY = "dmp.home.consumer-assets.export";
var DMP_HOME_CONSUMER_ASSETS_RESOURCE_KIND = "dmp.home.consumer-assets.markdown";
var DMP_HOME_LEAF_CATE_EXPORT_CAPABILITY = "dmp.home.items.leaf-cate.export";
var DMP_HOME_LEAF_CATE_RESOURCE_KIND = "dmp.home.items.leaf-cate.csv";
function dmpHomeResourceCacheKey(section) {
  return `dmp.home.${section}.markdown`;
}

// packages/tx/dmp/home/consumer-assets.ts
var DMP_HOME_CONSUMER_ASSET_SUMMARY_KEYS = [
  "totalConsumer",
  "totalConsumerTB",
  "totalConsumerRank",
  "totalConsumerRankChange",
  "potentialConsumer",
  "potentialConsumerTB",
  "potentialInTotal",
  "newConsumer",
  "newConsumerTB",
  "newInTotal",
  "accessNewConsumer",
  "accessNewConsumerTB",
  "interestNewConsumer",
  "interestNewConsumerTB",
  "oldConsumer",
  "oldConsumerTB",
  "oldInTotal",
  "firstPurchaseOld",
  "firstPurchaseOldTB",
  "rePurchaseOld",
  "rePurchaseOldTB"
];
var DMP_HOME_CONSUMER_ASSET_TREND_KEYS = [
  "totalConsumer",
  "potentialConsumer",
  "newConsumer",
  "accessNewConsumer",
  "interestNewConsumer",
  "oldConsumer",
  "firstPurchaseOld",
  "rePurchaseOld"
];
function numeric2(value) {
  if (value == null || value === "") return null;
  const parsed = numberValue(value, Number.NaN);
  return Number.isFinite(parsed) ? parsed : null;
}
function hasNumeric(source, key) {
  return Object.prototype.hasOwnProperty.call(source, key) && numeric2(source[key]) != null;
}
function grouped2(value) {
  const parsed = numeric2(value);
  if (parsed == null) return "\u2014";
  return Math.round(parsed).toLocaleString("zh-CN");
}
function signedInteger(value) {
  const parsed = numeric2(value);
  if (parsed == null) return "\u2014";
  const rounded = Math.round(parsed);
  return `${rounded > 0 ? "+" : ""}${rounded.toLocaleString("zh-CN")}`;
}
function percent(value, signed) {
  const parsed = numeric2(value);
  if (parsed == null) return "\u2014";
  const percentage = parsed * 100;
  return `${signed && percentage > 0 ? "+" : ""}${percentage.toFixed(2)}%`;
}
function escapeCell(value) {
  return value.replace(/\\/g, "\\\\").replace(/\|/g, "\\|").replace(/\r?\n/g, "<br>");
}
function tableRow(values2) {
  return `| ${values2.map(escapeCell).join(" | ")} |`;
}
function requireSnapshot(context) {
  const snapshot = dmpHomeConsumerAssetsSnapshot(context);
  if (!snapshot.available) throw new Error("\u9996\u9875\u5E97\u94FA\u6D88\u8D39\u8005\u8D44\u4EA7\u6570\u636E\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\u3002");
  return snapshot;
}
function dmpHomeConsumerAssetsSnapshot(context) {
  if (context.kind !== "home") throw new Error("\u5F53\u524D\u4E0A\u4E0B\u6587\u4E0D\u662F\u8FBE\u6469\u76D8\u9996\u9875");
  const bound = record2(context.data.consumerAssets);
  const summary = record2(bound.data);
  const rawTrends = array(bound.trends).map(record2);
  const trends = [...rawTrends].sort((left, right) => text(left.trendDate).localeCompare(text(right.trendDate)));
  const summaryReady = DMP_HOME_CONSUMER_ASSET_SUMMARY_KEYS.every((key) => hasNumeric(summary, key));
  const trendsReady = trends.length > 0 && trends.every((row3) => Boolean(text(row3.trendDate)) && DMP_HOME_CONSUMER_ASSET_TREND_KEYS.every((key) => hasNumeric(row3, key)));
  return {
    available: summaryReady && trendsReady,
    maxDate: text(bound.maxDate),
    endDate: text(bound.endDate),
    periodType: text(bound.periodType),
    summary,
    trends
  };
}
function dmpHomeConsumerAssetsDatasetKey(context) {
  const snapshot = dmpHomeConsumerAssetsSnapshot(context);
  return stableString({
    maxDate: snapshot.maxDate,
    endDate: snapshot.endDate,
    periodType: snapshot.periodType,
    data: snapshot.summary,
    trends: snapshot.trends
  });
}
function dmpHomeConsumerAssetsDateRange(context) {
  const snapshot = requireSnapshot(context);
  return {
    beginDate: text(snapshot.trends[0]?.trendDate),
    endDate: text(snapshot.trends[snapshot.trends.length - 1]?.trendDate)
  };
}
function dmpHomeConsumerAssetsFileName(context) {
  const range = dmpHomeConsumerAssetsDateRange(context);
  return safeFilePart(`\u5E97\u94FA\u6D88\u8D39\u8005\u8D44\u4EA7_${range.beginDate.replace(/-/g, "")}-${range.endDate.replace(/-/g, "")}`, "\u5E97\u94FA\u6D88\u8D39\u8005\u8D44\u4EA7");
}
function comparisonDescription(periodType) {
  if (periodType === "2") return "\u5BF9\u6BD4 7 \u5929\u524D\u7684\u6570\u636E";
  if (periodType === "1") return "\u5BF9\u6BD4 30 \u5929\u524D\u7684\u6570\u636E";
  return "\u6309\u9875\u9762\u5F53\u524D\u5BF9\u6BD4\u53E3\u5F84";
}
function buildDmpHomeConsumerAssetsMarkdown(context) {
  const snapshot = requireSnapshot(context);
  const range = dmpHomeConsumerAssetsDateRange(context);
  const updateDate = snapshot.maxDate || snapshot.endDate || range.endDate;
  const data = snapshot.summary;
  const lines = [
    "# \u5E97\u94FA\u6D88\u8D39\u8005\u8D44\u4EA7",
    "",
    `- \u5E97\u94FA\uFF1A${text(context.data.shopName) || "\u2014"}`,
    `- \u6570\u636E\u66F4\u65B0\u65E5\u671F\uFF1A${updateDate || "\u2014"}`,
    `- \u8D8B\u52BF\u65E5\u671F\uFF1A${range.beginDate} \u81F3 ${range.endDate}`,
    `- \u5BF9\u6BD4\u53E3\u5F84\uFF1A${comparisonDescription(snapshot.periodType)}`,
    "- \u767E\u5206\u6BD4\u6839\u636E\u9875\u9762\u539F\u59CB\u6570\u636E\u8BA1\u7B97\uFF0C\u4FDD\u7559\u4E24\u4F4D\u5C0F\u6570",
    "",
    "## \u5E97\u94FA\u6574\u4F53",
    "",
    "| \u6307\u6807 | \u5F53\u524D\u503C | \u73AF\u6BD4 |",
    "| --- | ---: | ---: |",
    tableRow(["\u5E97\u94FA\u603B\u6D88\u8D39\u8005", grouped2(data.totalConsumer), percent(data.totalConsumerTB, true)]),
    tableRow(["\u5E97\u94FA\u6392\u540D", grouped2(data.totalConsumerRank), signedInteger(data.totalConsumerRankChange)]),
    "",
    "### \u5E97\u94FA\u603B\u6D88\u8D39\u8005\u8D8B\u52BF",
    "",
    "| \u65E5\u671F | \u5E97\u94FA\u603B\u6D88\u8D39\u8005 |",
    "| --- | ---: |",
    ...snapshot.trends.map((row3) => tableRow([text(row3.trendDate), grouped2(row3.totalConsumer)])),
    "",
    "## \u4EBA\u7FA4\u8D44\u4EA7",
    "",
    "### \u6F5C\u5BA2",
    "",
    "| \u6307\u6807 | \u5F53\u524D\u503C | \u5360\u5E97\u94FA\u603B\u6D88\u8D39\u8005 | \u73AF\u6BD4 |",
    "| --- | ---: | ---: | ---: |",
    tableRow(["\u6F5C\u5BA2\u4EBA\u7FA4\u89C4\u6A21", grouped2(data.potentialConsumer), percent(data.potentialInTotal, false), percent(data.potentialConsumerTB, true)]),
    "",
    "#### \u6F5C\u5BA2\u8D8B\u52BF",
    "",
    "| \u65E5\u671F | \u6F5C\u5BA2\u4EBA\u7FA4\u89C4\u6A21 |",
    "| --- | ---: |",
    ...snapshot.trends.map((row3) => tableRow([text(row3.trendDate), grouped2(row3.potentialConsumer)])),
    "",
    "### \u65B0\u5BA2",
    "",
    "| \u6307\u6807 | \u5F53\u524D\u503C | \u5360\u5E97\u94FA\u603B\u6D88\u8D39\u8005 | \u73AF\u6BD4 |",
    "| --- | ---: | ---: | ---: |",
    tableRow(["\u65B0\u5BA2\u4EBA\u7FA4\u89C4\u6A21", grouped2(data.newConsumer), percent(data.newInTotal, false), percent(data.newConsumerTB, true)]),
    tableRow(["\u8BBF\u95EE\u65B0\u5BA2", grouped2(data.accessNewConsumer), "\u2014", percent(data.accessNewConsumerTB, true)]),
    tableRow(["\u5174\u8DA3\u65B0\u5BA2", grouped2(data.interestNewConsumer), "\u2014", percent(data.interestNewConsumerTB, true)]),
    "",
    "#### \u65B0\u5BA2\u8D8B\u52BF",
    "",
    "| \u65E5\u671F | \u65B0\u5BA2\u4EBA\u7FA4\u89C4\u6A21 | \u8BBF\u95EE\u65B0\u5BA2 | \u5174\u8DA3\u65B0\u5BA2 |",
    "| --- | ---: | ---: | ---: |",
    ...snapshot.trends.map((row3) => tableRow([
      text(row3.trendDate),
      grouped2(row3.newConsumer),
      grouped2(row3.accessNewConsumer),
      grouped2(row3.interestNewConsumer)
    ])),
    "",
    "### \u8001\u5BA2",
    "",
    "| \u6307\u6807 | \u5F53\u524D\u503C | \u5360\u5E97\u94FA\u603B\u6D88\u8D39\u8005 | \u73AF\u6BD4 |",
    "| --- | ---: | ---: | ---: |",
    tableRow(["\u8001\u5BA2\u4EBA\u7FA4\u89C4\u6A21", grouped2(data.oldConsumer), percent(data.oldInTotal, false), percent(data.oldConsumerTB, true)]),
    tableRow(["\u9996\u8D2D\u8001\u5BA2", grouped2(data.firstPurchaseOld), "\u2014", percent(data.firstPurchaseOldTB, true)]),
    tableRow(["\u590D\u8D2D\u8001\u5BA2", grouped2(data.rePurchaseOld), "\u2014", percent(data.rePurchaseOldTB, true)]),
    "",
    "#### \u8001\u5BA2\u8D8B\u52BF",
    "",
    "| \u65E5\u671F | \u8001\u5BA2\u4EBA\u7FA4\u89C4\u6A21 | \u9996\u8D2D\u8001\u5BA2 | \u590D\u8D2D\u8001\u5BA2 |",
    "| --- | ---: | ---: | ---: |",
    ...snapshot.trends.map((row3) => tableRow([
      text(row3.trendDate),
      grouped2(row3.oldConsumer),
      grouped2(row3.firstPurchaseOld),
      grouped2(row3.rePurchaseOld)
    ]))
  ];
  return `${lines.join("\n")}
`;
}

// packages/tx/dmp/home/normalize.ts
var DMP_HOME_METRIC_GROUPS = [{
  title: "\u8425\u9500\u6982\u51B5",
  metrics: [
    { key: "charge", label: "\u82B1\u8D39(\u5143)", format: "integer" },
    { key: "roi", label: "\u6295\u5165\u4EA7\u51FA\u6BD4", format: "decimal2" },
    { key: "alipayInshopAmt", label: "\u8425\u9500\u6210\u4EA4\u91D1\u989D", format: "integer" },
    { key: "clickCharge", label: "\u70B9\u51FB\u6210\u672C", format: "decimal2" },
    { key: "alipayInshopCost", label: "\u603B\u6210\u4EA4\u6210\u672C", format: "decimal2" }
  ]
}, {
  title: "\u751F\u610F\u603B\u89C8",
  metrics: [
    { key: "shopOrderAmt", label: "\u6210\u4EA4\u91D1\u989D(\u5143)", format: "integer" },
    { key: "adAmtRate", label: "\u8425\u9500\u5360\u6BD4", format: "percent1" },
    { key: "shopLevelRank", label: "\u5E97\u94FA\u6392\u540D", format: "rank" },
    { key: "shopPvUv", label: "\u8BBF\u95EE\u4EBA\u6570", format: "integer" },
    { key: "shopAlipayUv", label: "\u6210\u4EA4\u4EBA\u6570", format: "integer" },
    { key: "alipayUvPvUvRate", label: "\u8F6C\u5316\u7387", format: "percent1" }
  ]
}];
function numeric3(value) {
  if (value == null || value === "") return null;
  const result = numberValue(value, Number.NaN);
  return Number.isFinite(result) ? result : null;
}
function fixed(value, digits) {
  const negative = value < 0;
  const [integer, decimals] = Math.abs(value).toFixed(digits).split(".");
  const grouped6 = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${negative ? "-" : ""}${grouped6}${decimals == null ? "" : `.${decimals}`}`;
}
function formatDmpHomeValue(value, format) {
  const valueNumber = numeric3(value);
  if (valueNumber == null) return "\u2014";
  if (format === "percent1") return `${fixed(valueNumber * 100, 1)}%`;
  if (format === "decimal2") return fixed(valueNumber, 2);
  return fixed(Math.round(valueNumber), 0);
}
function formatDmpHomeComparison(current, peer, format) {
  const currentNumber = numeric3(current);
  const peerNumber = numeric3(peer);
  if (currentNumber == null || peerNumber == null) return "\u2014";
  const delta = format === "rank" ? currentNumber - peerNumber : peerNumber === 0 ? null : (currentNumber - peerNumber) / peerNumber * 100;
  if (delta == null || !Number.isFinite(delta)) return "\u2014";
  const rounded = Number(delta.toFixed(format === "rank" ? 0 : 1));
  const sign = rounded > 0 ? "+" : "";
  return `${sign}${fixed(rounded, format === "rank" ? 0 : 1)}${format === "rank" ? "" : "%"}`;
}
function currentValue(metric, shop) {
  const formatted = formatDmpHomeValue(shop[metric.key], metric.format);
  if (metric.format !== "rank" || formatted === "\u2014") return formatted;
  const level = text(shop.shopLevel);
  return level ? `${formatted}\uFF08\u7B2C${level}\u5C42\u7EA7\uFF09` : formatted;
}
function dmpHomeMetricRows(context) {
  if (context.kind !== "home") throw new Error("\u5F53\u524D\u4E0A\u4E0B\u6587\u4E0D\u662F\u8FBE\u6469\u76D8\u9996\u9875");
  const shop = record2(context.data.shop);
  const peer = record2(context.data.peer);
  return DMP_HOME_METRIC_GROUPS.flatMap((group) => group.metrics.map((metric) => ({
    group: group.title,
    key: metric.key,
    label: metric.label,
    current: currentValue(metric, shop),
    comparison: formatDmpHomeComparison(shop[metric.key], peer[metric.key], metric.format)
  })));
}

// packages/tx/dmp/home/markdown.ts
var DMP_HOME_SECTION_SPECS = [
  { key: "marketing", title: "\u8425\u9500\u6982\u51B5" },
  { key: "business", title: "\u751F\u610F\u603B\u89C8" }
];
function escapeCell2(value) {
  return value.replace(/\\/g, "\\\\").replace(/\|/g, "\\|").replace(/\r?\n/g, "<br>");
}
function dmpHomeSectionSpec(value) {
  return DMP_HOME_SECTION_SPECS.find((item) => item.key === value) || null;
}
function dmpHomeMarkdownFileName(context, section) {
  const spec = dmpHomeSectionSpec(section);
  if (!spec) throw new Error("\u4E0D\u652F\u6301\u7684\u9996\u9875\u6982\u51B5\u7C7B\u578B");
  const range = `${text(context.data.beginDate).replace(/-/g, "")}-${text(context.data.endDate).replace(/-/g, "")}`;
  return safeFilePart(`${spec.title}_${range}`, spec.title);
}
function buildDmpHomeMarkdown(context, section) {
  if (context.kind !== "home") throw new Error("\u5F53\u524D\u4E0A\u4E0B\u6587\u4E0D\u662F\u8FBE\u6469\u76D8\u9996\u9875");
  const spec = dmpHomeSectionSpec(section);
  if (!spec) throw new Error("\u4E0D\u652F\u6301\u7684\u9996\u9875\u6982\u51B5\u7C7B\u578B");
  const rows = dmpHomeMetricRows(context).filter((item) => item.group === spec.title);
  const lines = [
    `# \u8FBE\u6469\u76D8${spec.title}`,
    "",
    `- \u5206\u6790\u5468\u671F\uFF1A${text(context.data.beginDate)} \u81F3 ${text(context.data.endDate)}`,
    `- \u5BF9\u6BD4\u5468\u671F\uFF1A${text(context.data.peerBeginDate)} \u81F3 ${text(context.data.peerEndDate)}`,
    "",
    "| \u6307\u6807 | \u5F53\u524D\u503C | \u8F83\u5BF9\u6BD4\u671F |",
    "| --- | ---: | ---: |"
  ];
  for (const row3 of rows) {
    lines.push(`| ${escapeCell2(row3.label)} | ${escapeCell2(row3.current)} | ${escapeCell2(row3.comparison)} |`);
  }
  return `${lines.join("\n")}
`;
}

// packages/tx/dmp/home/leaf-cate.ts
var DMP_HOME_LEAF_CATE_VIEW = "dmp-new/views/pages/items/pinxian/leaf-cate";
var DMP_HOME_LEAF_CATE_BIND_SETTLE_MS = 1e3;
var DMP_HOME_LEAF_CATE_INTER_PAGE_WAIT_MIN_MS = 1500;
var DMP_HOME_LEAF_CATE_INTER_PAGE_WAIT_MAX_MS = 3e3;
function finiteNumber3(value) {
  if (value == null || value === "") return null;
  const parsed = numberValue(value, Number.NaN);
  return Number.isFinite(parsed) ? parsed : null;
}
function positiveInteger2(value) {
  const parsed = finiteNumber3(value);
  return parsed == null || parsed < 1 ? 0 : Math.floor(parsed);
}
function nonNegativeInteger2(value) {
  const parsed = finiteNumber3(value);
  return parsed == null || parsed < 0 ? -1 : Math.floor(parsed);
}
function validDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}
function dmpHomeLeafCateSnapshot(context) {
  if (context.kind !== "home") throw new Error("\u5F53\u524D\u4E0A\u4E0B\u6587\u4E0D\u662F\u8FBE\u6469\u76D8\u9996\u9875");
  const items = record2(context.data.items);
  const parent = record2(items.parent);
  const leafCate = record2(items.leafCate);
  const pager = record2(leafCate.pager);
  const list = array(leafCate.list).map(record2);
  const view = text(parent.view);
  const endDate = text(leafCate.endDate || parent.endDate);
  const period = positiveInteger2(leafCate.period || parent.period);
  const page2 = positiveInteger2(leafCate.page);
  const pageSize = positiveInteger2(leafCate.pageSize || leafCate.PAGE_SIZE);
  const total = nonNegativeInteger2(pager.total);
  const totalPages = pageSize > 0 && total > 0 ? Math.ceil(total / pageSize) : 0;
  const parentConditionsMatch = text(parent.endDate) === endDate && positiveInteger2(parent.period) === period;
  const rowsReady = list.length > 0 && list.every((row3) => Boolean(text(row3.cateId) || text(row3.cateName)));
  return {
    available: view === DMP_HOME_LEAF_CATE_VIEW && validDate(endDate) && period > 0 && page2 > 0 && pageSize > 0 && total > 0 && page2 <= totalPages && parentConditionsMatch && rowsReady,
    view,
    endDate,
    period,
    dateCompare: text(parent.dateCompare),
    page: page2,
    pageSize,
    total,
    totalPages,
    orderIndicator: text(leafCate.orderIndicator),
    orderType: text(leafCate.orderType),
    bizCode: text(leafCate.bizCode),
    selectedInds: array(leafCate.selectedInds).map(text).filter(Boolean),
    list
  };
}
function dmpHomeLeafCateDatasetKey(context) {
  const snapshot = dmpHomeLeafCateSnapshot(context);
  return stableString({
    homeDatasetKey: context.datasetKey,
    shopName: text(context.data.shopName),
    view: snapshot.view,
    endDate: snapshot.endDate,
    period: snapshot.period,
    dateCompare: snapshot.dateCompare,
    pageSize: snapshot.pageSize,
    total: snapshot.total,
    orderIndicator: snapshot.orderIndicator,
    orderType: snapshot.orderType,
    bizCode: snapshot.bizCode,
    selectedInds: snapshot.selectedInds
  });
}
function dmpHomeLeafCateDateRange(snapshot) {
  if (!snapshot.available) throw new Error("\u9996\u9875\u91CD\u70B9\u7C7B\u76EE\u6570\u636E\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\u3002");
  const [year, month, day2] = snapshot.endDate.split("-").map(Number);
  const end = new Date(Date.UTC(year, month - 1, day2));
  end.setUTCDate(end.getUTCDate() - (snapshot.period - 1));
  const beginDate = [
    end.getUTCFullYear(),
    String(end.getUTCMonth() + 1).padStart(2, "0"),
    String(end.getUTCDate()).padStart(2, "0")
  ].join("-");
  return { beginDate, endDate: snapshot.endDate };
}
function dmpHomeLeafCateFileName(snapshot) {
  const range = dmpHomeLeafCateDateRange(snapshot);
  return safeFilePart(`\u91CD\u70B9\u7C7B\u76EE_${range.beginDate.replace(/-/g, "")}-${range.endDate.replace(/-/g, "")}`, "\u91CD\u70B9\u7C7B\u76EE");
}
function dmpHomeLeafCateNavigateInput(snapshot, page2) {
  return {
    page: page2,
    view: snapshot.view,
    endDate: snapshot.endDate,
    period: snapshot.period,
    pageSize: snapshot.pageSize,
    orderIndicator: snapshot.orderIndicator,
    orderType: snapshot.orderType,
    bizCode: snapshot.bizCode
  };
}
function buildDmpHomeLeafCatePageNavigateScript(input) {
  const expected = JSON.stringify(input);
  return `(async function(){
    function errorMessage(error){
      if(error && typeof error==='object'){
        if(error.msg) return String(error.msg);
        if(error.message) return String(error.message);
        try { return JSON.stringify(error); } catch (_) {}
      }
      return error == null ? '\u91CD\u70B9\u7C7B\u76EE\u9875\u9762\u7FFB\u9875\u5931\u8D25' : String(error);
    }
    function magix(){
      try {
        var cache=(window.seajs && window.seajs.cache) || {};
        var key=Object.keys(cache).find(function(item){ return /magix\\.js(?:\\?|$)/.test(item); });
        return key && cache[key] && cache[key].exports;
      } catch (_) { return null; }
    }
    function binding(){
      var mx=magix();
      var items=mx && mx.Vframe && mx.Vframe.all ? (mx.Vframe.all() || {}) : {};
      var parentVf=byPath(items,/home-new\\/items(?:\\?|$)/);
      var leafVf=byPath(items,/pages\\/items\\/pinxian\\/leaf-cate(?:\\?|$)/);
      return {magix:mx,parentVf:parentVf,leafVf:leafVf,parent:state(parentVf),current:state(leafVf)};
    }
    function byPath(items,pattern){ return Object.values(items).find(function(vf){ return pattern.test(String(vf && vf.path || '')); }); }
    function state(vf){ return (vf && vf.$v && vf.$v.updater && vf.$v.updater.$d) || {}; }
    function sameText(left,right){ return String(left == null ? '' : left) === String(right == null ? '' : right); }
    function sameNumber(left,right){ return Number(left) === Number(right); }
    function conditionsMatch(bound,expected){
      return !!bound.parentVf && !!bound.leafVf
        && sameText(bound.parent.view,expected.view)
        && sameText(bound.parent.endDate,expected.endDate)
        && sameNumber(bound.parent.period,expected.period)
        && sameText(bound.current.endDate,expected.endDate)
        && sameNumber(bound.current.period,expected.period)
        && sameNumber(bound.current.pageSize,expected.pageSize)
        && sameText(bound.current.orderIndicator,expected.orderIndicator)
        && sameText(bound.current.orderType,expected.orderType)
        && sameText(bound.current.bizCode,expected.bizCode);
    }
    function pageReady(bound,expected,beforeList,beforePager){
      var list=bound.current.list;
      var pager=bound.current.pager;
      return sameNumber(bound.current.page,expected.page)
        && Array.isArray(list)
        && list.length>0
        && pager && Number(pager.total)>0
        && (list!==beforeList || pager!==beforePager);
    }
    function pause(milliseconds){ return new Promise(function(resolve){ setTimeout(resolve,milliseconds); }); }
    var navigationStarted=false;
    try {
      var expected=${expected};
      var initial=binding();
      if(!conditionsMatch(initial,expected)) throw new Error('\u91CD\u70B9\u7C7B\u76EE\u9875\u9762\u6761\u4EF6\u5DF2\u53D8\u5316');
      if(sameNumber(initial.current.page,expected.page)
        && Array.isArray(initial.current.list)
        && initial.current.list.length>0
        && initial.current.pager
        && Number(initial.current.pager.total)>0) {
        return {ok:true,page:expected.page,alreadyCurrent:true,navigationStarted:false};
      }
      if(!initial.magix || !initial.magix.Router || typeof initial.magix.Router.to!=='function') {
        throw new Error('\u91CD\u70B9\u7C7B\u76EE\u9875\u9762\u7FFB\u9875\u529F\u80FD\u6682\u65F6\u4E0D\u53EF\u7528');
      }
      var beforeList=initial.current.list;
      var beforePager=initial.current.pager;
      initial.magix.Router.to({page:expected.page,pageSize:expected.pageSize});
      navigationStarted=true;
      var deadline=Date.now()+20000;
      while(Date.now()<deadline){
        await pause(100);
        var latest=binding();
        if(!conditionsMatch(latest,expected)) throw new Error('\u91CD\u70B9\u7C7B\u76EE\u9875\u9762\u6761\u4EF6\u5DF2\u53D8\u5316');
        if(pageReady(latest,expected,beforeList,beforePager)) {
          return {ok:true,page:expected.page,alreadyCurrent:false,navigationStarted:true};
        }
      }
      throw new Error('\u91CD\u70B9\u7C7B\u76EE\u7B2C '+expected.page+' \u9875\u6570\u636E\u52A0\u8F7D\u8D85\u65F6');
    } catch(error) {
      return {ok:false,navigationStarted:navigationStarted,message:errorMessage(error)};
    }
  })()`;
}
function grouped3(value, digits) {
  const parsed = finiteNumber3(value);
  if (parsed == null) return "\u2014";
  const negative = parsed < 0;
  const [integer, decimals] = Math.abs(parsed).toFixed(digits).split(".");
  const formatted = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${negative ? "-" : ""}${formatted}${decimals == null ? "" : `.${decimals}`}`;
}
function rate3(value, digits, signed) {
  const parsed = finiteNumber3(value);
  if (parsed == null) return "\u2014";
  const percentage = parsed * 100;
  return `${signed && percentage > 0 ? "+" : ""}${percentage.toFixed(digits)}%`;
}
function original3(value) {
  return text(value) || "\u2014";
}
function score2(value) {
  const parsed = finiteNumber3(value);
  if (parsed == null) return "\u2014";
  return `${Number((parsed / 2).toFixed(2))}/5\u661F`;
}
function dmpHomeLeafCateRowCells(row3) {
  return {
    cateName: original3(row3.cateName),
    shopCateGmv: grouped3(row3.shopCateGmv, 2),
    shopCateGmvGrowthRate: rate3(row3.shopCateGmvGrowthRate, 0, true),
    shopCatePortion: rate3(row3.shopCatePortion, 2, false),
    itemCount: grouped3(row3.itemCount, 0),
    itemCountGrowthRate: rate3(row3.itemCountGrowthRate, 0, true),
    charge: grouped3(row3.charge, 2),
    chargeGrowthRate: rate3(row3.chargeGrowthRate, 0, true),
    chargePortion: rate3(row3.chargePortion, 2, false),
    cateVsIndustry: original3(row3.cateVsIndustry),
    marketPctRank: original3(row3.marketPctRank),
    shopPctRank: original3(row3.shopPctRank),
    score: score2(row3.score)
  };
}
var DMP_HOME_LEAF_CATE_COLUMNS = [
  { key: "cateName", header: "\u53F6\u5B50\u7C7B\u76EE\u540D\u79F0", format: "text" },
  { key: "shopCateGmv", header: "\u652F\u4ED8\u91D1\u989D", format: "text" },
  { key: "shopCateGmvGrowthRate", header: "\u652F\u4ED8\u91D1\u989D\u73AF\u6BD4", format: "text" },
  { key: "shopCatePortion", header: "\u652F\u4ED8\u91D1\u989D\u5360\u6BD4", format: "text" },
  { key: "itemCount", header: "\u5546\u54C1\u6570", format: "text" },
  { key: "itemCountGrowthRate", header: "\u5546\u54C1\u6570\u73AF\u6BD4", format: "text" },
  { key: "charge", header: "\u8425\u9500\u63A8\u5E7F\u6D88\u8017", format: "text" },
  { key: "chargeGrowthRate", header: "\u8425\u9500\u63A8\u5E7F\u6D88\u8017\u73AF\u6BD4", format: "text" },
  { key: "chargePortion", header: "\u8425\u9500\u63A8\u5E7F\u6D88\u8017\u5360\u6BD4", format: "text" },
  { key: "cateVsIndustry", header: "\u5E02\u573A\u589E\u901F", format: "text" },
  { key: "marketPctRank", header: "\u5934\u90E8\u5E97\u94FA\u96C6\u4E2D\u5EA6", format: "text" },
  { key: "shopPctRank", header: "\u5E02\u573A\u5360\u6709\u7387", format: "text" },
  { key: "score", header: "\u673A\u4F1A\u6F5C\u529B", format: "text" }
];
function buildDmpHomeLeafCateCsvTable(snapshot, rows, shopName) {
  const range = dmpHomeLeafCateDateRange(snapshot);
  const comparedRanges = snapshot.dateCompare.match(/\d{4}-\d{2}-\d{2}\s*至\s*\d{4}-\d{2}-\d{2}/g) || [];
  const metadataRows = [
    ["\u5E97\u94FA", text(shopName) || "\u5F53\u524D\u5E97\u94FA"],
    ["\u6570\u636E\u5468\u671F", `${range.beginDate} \u81F3 ${range.endDate}`],
    ["\u5468\u671F\u7EF4\u5EA6", `\u8FD1${snapshot.period}\u5929`],
    ["\u5BF9\u6BD4\u5468\u671F", comparedRanges[1] || "\u2014"],
    ["\u6570\u636E\u6761\u6570", String(rows.length)]
  ];
  const detailRows = rows.map((row3) => {
    const cells = dmpHomeLeafCateRowCells(row3);
    return DMP_HOME_LEAF_CATE_COLUMNS.map((column) => cells[column.key] || "");
  });
  const matrix = [
    ...metadataRows,
    [],
    DMP_HOME_LEAF_CATE_COLUMNS.map((column) => column.header),
    ...detailRows
  ];
  const columns = DMP_HOME_LEAF_CATE_COLUMNS.map((_, index) => ({
    key: `c${index}`,
    header: matrix[0]?.[index] || "",
    format: "text"
  }));
  return {
    fileName: dmpHomeLeafCateFileName(snapshot),
    columns,
    rows: matrix.slice(1).map((line) => Object.fromEntries(
      columns.map((column, index) => [column.key, line[index] || ""])
    ))
  };
}
function dmpHomeLeafCateRowIdentity(row3) {
  const cateId = text(row3.cateId);
  return cateId ? `id:${cateId}` : `name:${text(row3.cateName)}`;
}
function nextDmpHomeLeafCateWaitMs(used, random = Math.random) {
  const range = DMP_HOME_LEAF_CATE_INTER_PAGE_WAIT_MAX_MS - DMP_HOME_LEAF_CATE_INTER_PAGE_WAIT_MIN_MS + 1;
  if (used.size >= range) throw new Error("\u91CD\u70B9\u7C7B\u76EE\u8865\u9875\u7B49\u5F85\u65F6\u957F\u5DF2\u7528\u5C3D");
  for (let attempt = 0; attempt < 16; attempt += 1) {
    const sampled = Math.min(Math.max(random(), 0), 1 - Number.EPSILON);
    const waitMs = DMP_HOME_LEAF_CATE_INTER_PAGE_WAIT_MIN_MS + Math.floor(sampled * range);
    if (!used.has(waitMs)) {
      used.add(waitMs);
      return waitMs;
    }
  }
  for (let waitMs = DMP_HOME_LEAF_CATE_INTER_PAGE_WAIT_MIN_MS; waitMs <= DMP_HOME_LEAF_CATE_INTER_PAGE_WAIT_MAX_MS; waitMs += 1) {
    if (!used.has(waitMs)) {
      used.add(waitMs);
      return waitMs;
    }
  }
  throw new Error("\u91CD\u70B9\u7C7B\u76EE\u8865\u9875\u7B49\u5F85\u65F6\u957F\u5DF2\u7528\u5C3D");
}

// packages/tx/dmp/home/probe.ts
var DMP_HOME_PROBE_JS = `(function(){
  function clone(value){ try { return JSON.parse(JSON.stringify(value)); } catch (_) { return null; } }
  function route(){ var raw=String(location.hash || '').replace(/^#!/, '').replace(/^#/, ''); return (raw.split('?')[0] || '/').replace(/\\/+$/, '') || '/'; }
  function all(){
    try {
      var cache=(window.seajs && window.seajs.cache) || {};
      var key=Object.keys(cache).find(function(item){ return /magix\\.js(?:\\?|$)/.test(item); });
      var magix=key && cache[key] && cache[key].exports;
      return magix && magix.Vframe && magix.Vframe.all ? (magix.Vframe.all() || {}) : {};
    } catch (_) { return {}; }
  }
  function state(vf){ return (vf && vf.$v && vf.$v.updater && vf.$v.updater.$d) || {}; }
  function byPath(items,pattern){ return Object.values(items).find(function(vf){ return pattern.test(String(vf && vf.path || '')); }); }
  function pick(source,keys){
    var input=source && typeof source==='object' ? source : {};
    var out={};
    keys.forEach(function(key){ if(Object.prototype.hasOwnProperty.call(input,key)) out[key]=clone(input[key]); });
    return out;
  }
  try {
    var currentRoute=route();
    var frames=all();
    var overview=state(byPath(frames,/home-new\\/overview(?:\\?|$)/));
    var indicators=state(byPath(frames,/home-new\\/overview\\/inds(?:\\?|$)/));
    var consumerAssets=state(byPath(frames,/home-new\\/consumer-assets\\/shop(?:\\?|$)/));
    var homeItems=state(byPath(frames,/home-new\\/items(?:\\?|$)/));
    var leafCate=state(byPath(frames,/pages\\/items\\/pinxian\\/leaf-cate(?:\\?|$)/));
    var main=state(frames.main_app);
    var user=(main && main.user) || indicators.user || {};
    var loginUser=user.loginUser && typeof user.loginUser==='object' ? user.loginUser : {};
    var bound=indicators.data && typeof indicators.data==='object' ? indicators.data : {};
    var metricKeys=[
      'charge','roi','alipayInshopAmt','clickCharge','alipayInshopCost',
      'shopOrderAmt','adAmtRate','shopLevelRank','shopPvUv','shopAlipayUv','alipayUvPvUvRate'
    ];
    var consumerSummaryKeys=[
      'totalConsumer','totalConsumerTB','totalConsumerRank','totalConsumerRankChange',
      'potentialConsumer','potentialConsumerTB','potentialInTotal',
      'newConsumer','newConsumerTB','newInTotal',
      'accessNewConsumer','accessNewConsumerTB','interestNewConsumer','interestNewConsumerTB',
      'oldConsumer','oldConsumerTB','oldInTotal',
      'firstPurchaseOld','firstPurchaseOldTB','rePurchaseOld','rePurchaseOldTB'
    ];
    var consumerTrendKeys=[
      'trendDate','totalConsumer','potentialConsumer',
      'newConsumer','accessNewConsumer','interestNewConsumer',
      'oldConsumer','firstPurchaseOld','rePurchaseOld'
    ];
    var consumerTrends=Array.isArray(consumerAssets.trends)
      ? consumerAssets.trends.map(function(row){ return pick(row,consumerTrendKeys); })
      : [];
    var leafCateRowKeys=[
      'cateId','cateName',
      'shopCateGmv','shopCateGmvGrowthRate','shopCatePortion',
      'itemCount','itemCountGrowthRate',
      'charge','chargeGrowthRate','chargePortion',
      'cateVsIndustry','marketPctRank','shopPctRank','score'
    ];
    var leafCateRows=Array.isArray(leafCate.list)
      ? leafCate.list.map(function(row){ return pick(row,leafCateRowKeys); })
      : [];
    return {
      ok:true,
      url:location.href,
      title:document.title,
      route:currentRoute,
      user:{ csrfId:user.csrfId || '', isDmp:!!user.isDmp, permissions:Array.isArray(user.permissions) ? user.permissions : [],
        shopId:typeof loginUser.shopId==='string' ? loginUser.shopId : typeof loginUser.shopId==='number' && Number.isSafeInteger(loginUser.shopId) ? String(loginUser.shopId) : '',
        shopName:typeof loginUser.nickname==='string' ? loginUser.nickname : '' },
      home:{
        shopName:loginUser.nickname || '',
        beginDate:indicators.beginDate || overview.beginDate || '',
        endDate:indicators.endDate || overview.endDate || '',
        peerBeginDate:indicators.peerBeginDate || overview.peerBeginDate || '',
        peerEndDate:indicators.peerEndDate || overview.peerEndDate || '',
        attributionPeriod:indicators.attributionPeriod || overview.attributionPeriod || '',
        shop:pick(bound.shop,metricKeys.concat(['shopLevel'])),
        peer:pick(bound.peer,metricKeys),
        consumerAssets:{
          maxDate:consumerAssets.maxDate || '',
          endDate:consumerAssets.endDate || '',
          periodType:consumerAssets.periodType == null ? '' : consumerAssets.periodType,
          data:pick(consumerAssets.data,consumerSummaryKeys),
          trends:consumerTrends
        },
        items:{
          parent:pick(homeItems,['view','endDate','period','dateCompare']),
          leafCate:{
            page:leafCate.page == null ? '' : leafCate.page,
            pageSize:leafCate.pageSize == null ? '' : leafCate.pageSize,
            PAGE_SIZE:leafCate.PAGE_SIZE == null ? '' : leafCate.PAGE_SIZE,
            endDate:leafCate.endDate || '',
            period:leafCate.period == null ? '' : leafCate.period,
            orderIndicator:leafCate.orderIndicator || '',
            orderType:leafCate.orderType || '',
            bizCode:leafCate.bizCode || '',
            selectedInds:Array.isArray(leafCate.selectedInds) ? clone(leafCate.selectedInds) : [],
            list:leafCateRows,
            pager:pick(leafCate.pager,['total'])
          }
        }
      }
    };
  } catch(error){
    return { ok:false, url:location.href, title:document.title, route:route(), error:error && error.message ? error.message : String(error) };
  }
})()`;

// packages/tx/dmp/home/action-handler.ts
function errorCode5(error) {
  if (error && typeof error === "object" && typeof error.code === "string") {
    return String(error.code);
  }
  return "DMP_HOME_EXPORT_FAILED";
}
async function readCurrentDmpHomeContext() {
  const context = normalizeDmpProbe(await import_plugins17.browser.eval(DMP_HOME_PROBE_JS, { timeoutMs: 1e4 }));
  if (!context || context.kind !== "home") throw new Error("\u672A\u83B7\u53D6\u5230\u5F53\u524D\u8FBE\u6469\u76D8\u9996\u9875\u6570\u636E");
  return context;
}
async function navigateDmpHomeLeafCatePage(input) {
  const result = record2(await paceDmpRequest(() => import_plugins17.browser.eval(
    buildDmpHomeLeafCatePageNavigateScript(input),
    { timeoutMs: 3e4 }
  )));
  const output = {
    ok: result.ok === true,
    alreadyCurrent: result.alreadyCurrent === true,
    navigationStarted: result.navigationStarted === true,
    message: text(result.message)
  };
  if (typeof result.page === "number") output.page = result.page;
  return output;
}
function wait2(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}
function leafCateError(message, code) {
  const error = new Error(message);
  error.code = code;
  return error;
}
function boundLeafCatePage(context, expectedContextDatasetKey, expectedLeafCateDatasetKey, expectedPage, expectedTotal, expectedPageSize) {
  if (context.kind !== "home" || context.datasetKey !== expectedContextDatasetKey || dmpHomeLeafCateDatasetKey(context) !== expectedLeafCateDatasetKey) {
    throw leafCateError("\u91CD\u70B9\u7C7B\u76EE\u9875\u9762\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u91CD\u65B0\u5BFC\u51FA\u3002", "DMP_CONTEXT_CHANGED");
  }
  const snapshot = dmpHomeLeafCateSnapshot(context);
  if (!snapshot.available) {
    throw leafCateError(`\u91CD\u70B9\u7C7B\u76EE\u7B2C ${expectedPage} \u9875\u6570\u636E\u5C1A\u672A\u51C6\u5907\u597D\u3002`, "DMP_HOME_LEAF_CATE_PAGE_FAILED");
  }
  if (snapshot.page !== expectedPage) {
    throw leafCateError(
      `\u9700\u8981\u83B7\u53D6\u91CD\u70B9\u7C7B\u76EE\u7B2C ${expectedPage} \u9875\uFF0C\u4F46\u9875\u9762\u5F53\u524D\u662F\u7B2C ${snapshot.page} \u9875\u3002`,
      "DMP_HOME_LEAF_CATE_PAGE_FAILED"
    );
  }
  if (snapshot.total !== expectedTotal || snapshot.pageSize !== expectedPageSize) {
    throw leafCateError("\u91CD\u70B9\u7C7B\u76EE\u5206\u9875\u603B\u6570\u6216\u6BCF\u9875\u6570\u91CF\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u91CD\u65B0\u5BFC\u51FA\u3002", "DMP_CONTEXT_CHANGED");
  }
  return snapshot;
}
async function runDmpHomeExport(action, options = {}) {
  const runId = `dmp:home:${Date.now()}`;
  const readContext = options.readContext || readCurrentDmpHomeContext;
  const save = options.save || import_plugins17.saveMarkdown;
  try {
    const payload = record2(action.payload);
    const section = text(payload.section);
    const sectionSpec = dmpHomeSectionSpec(section);
    if (!sectionSpec) {
      const error = new Error("\u672A\u8BC6\u522B\u8981\u5BFC\u51FA\u7684\u9996\u9875\u6982\u51B5\u7C7B\u578B\u3002");
      error.code = "DMP_HOME_SECTION_INVALID";
      throw error;
    }
    (0, import_plugins17.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u83B7\u53D6\u9996\u9875\u6570\u636E...", progress: 10 });
    const current = await readContext();
    const expectedDatasetKey = text(payload.datasetKey);
    if (expectedDatasetKey && current.datasetKey !== expectedDatasetKey) {
      const error = new Error("\u9996\u9875\u65E5\u671F\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u5BFC\u51FA\u3002");
      error.code = "DMP_CONTEXT_CHANGED";
      throw error;
    }
    if (!current.available) throw new Error(current.unavailableReason || "\u9996\u9875\u5E97\u94FA\u6982\u51B5\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\u3002");
    const rows = dmpHomeMetricRows(current).filter((row3) => row3.group === sectionSpec.title);
    if (!rows.some((row3) => row3.current !== "\u2014")) {
      const error = new Error(`\u5F53\u524D\u9996\u9875\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684${sectionSpec.title}\u6570\u636E\u3002`);
      error.code = "DMP_NO_DATA";
      throw error;
    }
    const markdown = buildDmpHomeMarkdown(current, section);
    (0, import_plugins17.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u751F\u6210 Markdown...", progress: 90 });
    const latest = await readContext();
    if (!dmpContextMatches({
      kind: "home",
      datasetKey: current.datasetKey,
      contextSignature: dmpContextSignature(current)
    }, latest)) {
      const error = new Error("\u9875\u9762\u6570\u636E\u5DF2\u53D8\u5316\uFF0C\u672C\u6B21\u7ED3\u679C\u5DF2\u53D6\u6D88\uFF0C\u8BF7\u6309\u5F53\u524D\u6570\u636E\u91CD\u65B0\u5BFC\u51FA\u3002");
      error.code = "DMP_CONTEXT_CHANGED";
      throw error;
    }
    const saved = await save({
      path: `\u8FBE\u6469\u76D8/${safeFilePart(current.data.shopName, "\u5F53\u524D\u5E97\u94FA")}/\u9996\u9875`,
      fileName: dmpHomeMarkdownFileName(current, section),
      markdown,
      resourceCacheMetadata: {
        kind: "home",
        section,
        shopName: text(current.data.shopName),
        datasetKey: current.datasetKey,
        metricCount: rows.length,
        beginDate: text(current.data.beginDate),
        endDate: text(current.data.endDate),
        peerBeginDate: text(current.data.peerBeginDate),
        peerEndDate: text(current.data.peerEndDate)
      }
    });
    if (!saved.ok || !saved.saved.length) throw new Error(saved.message || "Markdown \u4FDD\u5B58\u5931\u8D25");
    import_plugins17.logger.info("DMP home overview exported", { section, metricCount: rows.length, fileCount: saved.saved.length });
    return {
      status: "done",
      runId,
      progress: 100,
      count: rows.length,
      outputFiles: saved.saved.map((item) => item.path),
      fileIds: saved.saved.map((item) => item.fileId),
      dataDir: saved.dataDir,
      message: `\u9996\u9875${sectionSpec.title} Markdown \u5DF2\u5BFC\u51FA`
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    import_plugins17.logger.warn("DMP home overview export failed", { code: errorCode5(error), message });
    return { status: "error", runId, errorCode: errorCode5(error), message };
  }
}
async function runDmpHomeConsumerAssetsExport(action, options = {}) {
  const runId = `dmp:home:consumer-assets:${Date.now()}`;
  const readContext = options.readContext || readCurrentDmpHomeContext;
  const save = options.save || import_plugins17.saveMarkdown;
  try {
    (0, import_plugins17.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u83B7\u53D6\u5E97\u94FA\u6D88\u8D39\u8005\u8D44\u4EA7\u6570\u636E...", progress: 10 });
    const current = await readContext();
    const payload = record2(action.payload);
    const expectedDatasetKey = text(payload.datasetKey);
    if (expectedDatasetKey && current.datasetKey !== expectedDatasetKey) {
      const error = new Error("\u9996\u9875\u5E97\u94FA\u6216\u65E5\u671F\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u91CD\u65B0\u5BFC\u51FA\u3002");
      error.code = "DMP_CONTEXT_CHANGED";
      throw error;
    }
    const snapshot = dmpHomeConsumerAssetsSnapshot(current);
    const consumerAssetsDatasetKey = dmpHomeConsumerAssetsDatasetKey(current);
    const expectedConsumerAssetsDatasetKey = text(payload.consumerAssetsDatasetKey);
    if (expectedConsumerAssetsDatasetKey && consumerAssetsDatasetKey !== expectedConsumerAssetsDatasetKey) {
      const error = new Error("\u5E97\u94FA\u6D88\u8D39\u8005\u8D44\u4EA7\u6570\u636E\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u91CD\u65B0\u5BFC\u51FA\u3002");
      error.code = "DMP_CONTEXT_CHANGED";
      throw error;
    }
    if (!snapshot.available) {
      const error = new Error("\u5E97\u94FA\u6D88\u8D39\u8005\u8D44\u4EA7\u6982\u89C8\u6216\u9010\u65E5\u8D8B\u52BF\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u5019\u91CD\u8BD5\u3002");
      error.code = "DMP_HOME_CONSUMER_ASSETS_NOT_READY";
      throw error;
    }
    const markdown = buildDmpHomeConsumerAssetsMarkdown(current);
    const range = dmpHomeConsumerAssetsDateRange(current);
    (0, import_plugins17.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u751F\u6210 Markdown...", progress: 90 });
    const latest = await readContext();
    if (!dmpContextMatches({
      kind: "home",
      datasetKey: current.datasetKey,
      contextSignature: dmpContextSignature(current)
    }, latest)) {
      const error = new Error("\u9875\u9762\u6570\u636E\u5DF2\u53D8\u5316\uFF0C\u672C\u6B21\u7ED3\u679C\u5DF2\u53D6\u6D88\uFF0C\u8BF7\u6309\u5F53\u524D\u6570\u636E\u91CD\u65B0\u5BFC\u51FA\u3002");
      error.code = "DMP_CONTEXT_CHANGED";
      throw error;
    }
    const saved = await save({
      path: `\u8FBE\u6469\u76D8/${safeFilePart(current.data.shopName, "\u5F53\u524D\u5E97\u94FA")}/\u9996\u9875`,
      fileName: dmpHomeConsumerAssetsFileName(current),
      markdown,
      resourceCacheMetadata: {
        kind: "home",
        section: "consumer-assets",
        shopName: text(current.data.shopName),
        datasetKey: consumerAssetsDatasetKey,
        updateDate: snapshot.maxDate || snapshot.endDate || range.endDate,
        beginDate: range.beginDate,
        endDate: range.endDate,
        metricCount: 9,
        trendRowCount: snapshot.trends.length
      }
    });
    if (!saved.ok || !saved.saved.length) throw new Error(saved.message || "Markdown \u4FDD\u5B58\u5931\u8D25");
    import_plugins17.logger.info("DMP home consumer assets exported", {
      resourceKind: DMP_HOME_CONSUMER_ASSETS_RESOURCE_KIND,
      trendRowCount: snapshot.trends.length,
      fileCount: saved.saved.length
    });
    return {
      status: "done",
      runId,
      progress: 100,
      count: snapshot.trends.length,
      collectedCount: snapshot.trends.length,
      outputFiles: saved.saved.map((item) => item.path),
      fileIds: saved.saved.map((item) => item.fileId),
      dataDir: saved.dataDir,
      message: "\u5E97\u94FA\u6D88\u8D39\u8005\u8D44\u4EA7 Markdown \u5DF2\u5BFC\u51FA"
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    import_plugins17.logger.warn("DMP home consumer assets export failed", { code: errorCode5(error), message });
    return { status: "error", runId, errorCode: errorCode5(error), message };
  }
}
async function runDmpHomeLeafCateExport(action, options = {}) {
  const runId = `dmp:home:leaf-cate:${Date.now()}`;
  const readContext = options.readContext || readCurrentDmpHomeContext;
  const navigatePage = options.navigatePage || navigateDmpHomeLeafCatePage;
  const random = options.random || Math.random;
  const waitFor = options.wait || wait2;
  const save = options.save || import_plugins17.saveCSV;
  try {
    const firstRead = await readContext();
    const payload = record2(action.payload);
    const expectedDatasetKey = text(payload.datasetKey);
    if (expectedDatasetKey && firstRead.datasetKey !== expectedDatasetKey) {
      throw leafCateError("\u9996\u9875\u5E97\u94FA\u6216\u65E5\u671F\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u91CD\u65B0\u5BFC\u51FA\u3002", "DMP_CONTEXT_CHANGED");
    }
    const firstSnapshot = dmpHomeLeafCateSnapshot(firstRead);
    const leafCateDatasetKey = dmpHomeLeafCateDatasetKey(firstRead);
    const expectedLeafCateDatasetKey = text(payload.leafCateDatasetKey);
    if (expectedLeafCateDatasetKey && leafCateDatasetKey !== expectedLeafCateDatasetKey) {
      throw leafCateError("\u91CD\u70B9\u7C7B\u76EE\u7B5B\u9009\u3001\u6392\u5E8F\u6216\u5206\u9875\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u91CD\u65B0\u5BFC\u51FA\u3002", "DMP_CONTEXT_CHANGED");
    }
    if (!firstSnapshot.available) {
      throw leafCateError("\u91CD\u70B9\u7C7B\u76EE\u5F53\u524D\u9875\u6570\u636E\u5C1A\u672A\u51C6\u5907\u597D\uFF0C\u8BF7\u505C\u7559\u5728\u201C\u91CD\u70B9\u7C7B\u76EE\u201D\u540E\u91CD\u8BD5\u3002", "DMP_HOME_LEAF_CATE_NOT_READY");
    }
    (0, import_plugins17.updateActionStatus)({
      phase: "running",
      message: `\u6B63\u5728\u83B7\u53D6 1/${firstSnapshot.totalPages} \u7684\u6570\u636E\u3002`,
      progress: 0
    });
    await waitFor(DMP_HOME_LEAF_CATE_BIND_SETTLE_MS);
    let latest = await readContext();
    const snapshot = boundLeafCatePage(
      latest,
      firstRead.datasetKey,
      leafCateDatasetKey,
      firstSnapshot.page,
      firstSnapshot.total,
      firstSnapshot.pageSize
    );
    const rowsByPage2 = /* @__PURE__ */ new Map([[snapshot.page, snapshot.list]]);
    const missingPages = Array.from({ length: snapshot.totalPages }, (_, index) => index + 1).filter((page2) => page2 !== snapshot.page);
    const usedWaits = /* @__PURE__ */ new Set();
    const collectedRowCount = () => [...rowsByPage2.values()].reduce((sum, rows2) => sum + rows2.length, 0);
    const collectionProgress = () => Math.min(
      100,
      Math.round(collectedRowCount() / Math.max(1, snapshot.total) * 100)
    );
    (0, import_plugins17.updateActionStatus)({
      phase: "running",
      message: `\u6B63\u5728\u83B7\u53D6 1/${snapshot.totalPages} \u7684\u6570\u636E\u3002`,
      progress: collectionProgress()
    });
    let pageChanged = false;
    let collectionError;
    let restoreError;
    const navigateAndReadBoundPage = async (page2, displayIndex, restoring = false) => {
      const waitMs = nextDmpHomeLeafCateWaitMs(usedWaits, random);
      if (restoring) {
        (0, import_plugins17.updateActionStatus)({
          phase: "running",
          message: "\u6B63\u5728\u6574\u7406\u5BFC\u51FA\u7ED3\u679C\u3002",
          progress: collectionProgress()
        });
      }
      await waitFor(waitMs);
      if (!restoring) {
        (0, import_plugins17.updateActionStatus)({
          phase: "running",
          message: `\u6B63\u5728\u83B7\u53D6 ${displayIndex}/${snapshot.totalPages} \u7684\u6570\u636E\u3002`,
          progress: collectionProgress()
        });
      }
      if (page2 !== snapshot.page) pageChanged = true;
      let result;
      try {
        result = await navigatePage(dmpHomeLeafCateNavigateInput(snapshot, page2));
      } catch (error) {
        throw leafCateError(
          error instanceof Error ? error.message : String(error),
          restoring ? "DMP_HOME_LEAF_CATE_RESTORE_FAILED" : "DMP_HOME_LEAF_CATE_PAGE_FAILED"
        );
      }
      if (!result.ok) {
        throw leafCateError(
          result.message || `\u91CD\u70B9\u7C7B\u76EE\u7B2C ${page2} \u9875\u52A0\u8F7D\u5931\u8D25\u3002`,
          restoring ? "DMP_HOME_LEAF_CATE_RESTORE_FAILED" : "DMP_HOME_LEAF_CATE_PAGE_FAILED"
        );
      }
      if (result.page != null && result.page !== page2) {
        throw leafCateError(
          `\u9700\u8981\u83B7\u53D6\u91CD\u70B9\u7C7B\u76EE\u7B2C ${page2} \u9875\uFF0C\u4F46\u9875\u9762\u5F53\u524D\u662F\u7B2C ${result.page} \u9875\u3002`,
          restoring ? "DMP_HOME_LEAF_CATE_RESTORE_FAILED" : "DMP_HOME_LEAF_CATE_PAGE_FAILED"
        );
      }
      await waitFor(DMP_HOME_LEAF_CATE_BIND_SETTLE_MS);
      const boundContext = await readContext();
      boundLeafCatePage(
        boundContext,
        firstRead.datasetKey,
        leafCateDatasetKey,
        page2,
        snapshot.total,
        snapshot.pageSize
      );
      return boundContext;
    };
    try {
      for (let index = 0; index < missingPages.length; index += 1) {
        const page2 = missingPages[index];
        latest = await navigateAndReadBoundPage(
          page2,
          index + 2
        );
        rowsByPage2.set(page2, dmpHomeLeafCateSnapshot(latest).list);
        (0, import_plugins17.updateActionStatus)({
          phase: "running",
          message: `\u6B63\u5728\u83B7\u53D6 ${index + 2}/${snapshot.totalPages} \u7684\u6570\u636E\u3002`,
          progress: collectionProgress()
        });
      }
    } catch (error) {
      collectionError = error;
    }
    if (pageChanged) {
      try {
        latest = await navigateAndReadBoundPage(snapshot.page, snapshot.totalPages, true);
        pageChanged = false;
      } catch (error) {
        restoreError = leafCateError(
          error instanceof Error ? error.message : String(error),
          "DMP_HOME_LEAF_CATE_RESTORE_FAILED"
        );
      }
    }
    if (collectionError) {
      const primaryMessage = collectionError instanceof Error ? collectionError.message : String(collectionError);
      if (restoreError) {
        const restoreMessage = restoreError instanceof Error ? restoreError.message : String(restoreError);
        throw leafCateError(`${primaryMessage}\uFF1B\u6062\u590D\u5BFC\u51FA\u524D\u9875\u7801\u5931\u8D25\uFF1A${restoreMessage}`, errorCode5(collectionError));
      }
      throw collectionError;
    }
    if (restoreError) throw restoreError;
    if (dmpHomeLeafCateSnapshot(latest).page !== snapshot.page) {
      throw leafCateError("\u91CD\u70B9\u7C7B\u76EE\u6CA1\u6709\u6062\u590D\u5230\u5BFC\u51FA\u524D\u9875\u7801\uFF0C\u672C\u6B21\u4E0D\u4FDD\u5B58\u3002", "DMP_HOME_LEAF_CATE_RESTORE_FAILED");
    }
    const uniqueRows = /* @__PURE__ */ new Map();
    for (let page2 = 1; page2 <= snapshot.totalPages; page2 += 1) {
      const rows2 = rowsByPage2.get(page2) || [];
      for (const row3 of rows2) {
        const identity5 = dmpHomeLeafCateRowIdentity(row3);
        if (identity5 === "name:") {
          throw leafCateError(`\u91CD\u70B9\u7C7B\u76EE\u7B2C ${page2} \u9875\u5B58\u5728\u65E0\u6CD5\u8BC6\u522B\u7684\u884C\u3002`, "DMP_HOME_LEAF_CATE_INCOMPLETE");
        }
        if (!uniqueRows.has(identity5)) uniqueRows.set(identity5, row3);
      }
    }
    const rows = [...uniqueRows.values()];
    if (rows.length !== snapshot.total) {
      throw leafCateError(
        `\u91CD\u70B9\u7C7B\u76EE\u5E94\u6709 ${snapshot.total} \u884C\uFF0C\u5B9E\u9645\u5B8C\u6574\u53BB\u91CD\u540E\u4E3A ${rows.length} \u884C\uFF0C\u672C\u6B21\u4E0D\u4FDD\u5B58\u3002`,
        "DMP_HOME_LEAF_CATE_INCOMPLETE"
      );
    }
    (0, import_plugins17.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u751F\u6210 CSV...", progress: 100 });
    if (latest.kind !== "home" || latest.datasetKey !== firstRead.datasetKey || dmpHomeLeafCateDatasetKey(latest) !== leafCateDatasetKey) {
      throw leafCateError("\u91CD\u70B9\u7C7B\u76EE\u9875\u9762\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u672C\u6B21\u7ED3\u679C\u5DF2\u53D6\u6D88\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u91CD\u65B0\u5BFC\u51FA\u3002", "DMP_CONTEXT_CHANGED");
    }
    const range = dmpHomeLeafCateDateRange(snapshot);
    const saved = await save({
      path: `\u8FBE\u6469\u76D8/${safeFilePart(firstRead.data.shopName, "\u5F53\u524D\u5E97\u94FA")}/\u9996\u9875`,
      tables: [buildDmpHomeLeafCateCsvTable(snapshot, rows, text(firstRead.data.shopName))],
      resourceCacheMetadata: {
        kind: "home",
        section: "items.leaf-cate",
        resourceKind: DMP_HOME_LEAF_CATE_RESOURCE_KIND,
        shopName: text(firstRead.data.shopName),
        datasetKey: leafCateDatasetKey,
        beginDate: range.beginDate,
        endDate: range.endDate,
        period: snapshot.period,
        pageSize: snapshot.pageSize,
        pageCount: snapshot.totalPages,
        count: rows.length,
        orderIndicator: snapshot.orderIndicator,
        orderType: snapshot.orderType
      }
    });
    if (!saved.ok || !saved.saved.length) throw new Error(saved.message || "CSV \u4FDD\u5B58\u5931\u8D25");
    import_plugins17.logger.info("DMP home leaf category exported", {
      resourceKind: DMP_HOME_LEAF_CATE_RESOURCE_KIND,
      count: rows.length,
      pageCount: snapshot.totalPages,
      requestedPageCount: missingPages.length,
      fileCount: saved.saved.length
    });
    return {
      status: "done",
      runId,
      progress: 100,
      count: rows.length,
      collectedCount: rows.length,
      outputFiles: saved.saved.map((item) => item.path),
      fileIds: saved.saved.map((item) => item.fileId),
      dataDir: saved.dataDir,
      message: `\u91CD\u70B9\u7C7B\u76EE ${rows.length} \u884C CSV \u5DF2\u5BFC\u51FA`
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    import_plugins17.logger.warn("DMP home leaf category export failed", { code: errorCode5(error), message });
    return { status: "error", runId, errorCode: errorCode5(error), message };
  }
}

// packages/tx/dmp/home/match.ts
function matchDmpHome(context) {
  return isDmpHomeUrl(context.url);
}

// packages/tx/dmp/home/viewmodel.ts
function shortIdentity4(value) {
  let hash3 = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash3 ^= value.charCodeAt(index);
    hash3 = Math.imul(hash3, 16777619);
  }
  return (hash3 >>> 0).toString(36);
}
function buildDmpHomeViewModel(context) {
  if (context.kind !== "home") throw new Error("\u5F53\u524D\u4E0A\u4E0B\u6587\u4E0D\u662F\u8FBE\u6469\u76D8\u9996\u9875");
  const datasetIdentity = shortIdentity4(context.datasetKey || context.url);
  const conversationKey3 = `dmp:home:${datasetIdentity}`;
  if (!context.available) {
    return {
      schemaVersion: 1,
      contentState: "loading",
      site: "generic",
      platform: "third-party-data",
      module: "dmp.home",
      pageType: "report",
      metaInfo: dmpShopMetaInfo(context.user.shopId, context.user.shopName),
      identity: {
        key: conversationKey3,
        stableKey: conversationKey3,
        displayKey: context.displayTitle,
        sourceUrl: context.url,
        sourceTitle: context.title,
        entityType: "report",
        entityId: "home"
      },
      scope: { entityKey: conversationKey3, datasetKey: context.datasetKey, cacheKey: conversationKey3 },
      refreshPolicy: {
        entityChange: "replace-conversation",
        datasetChange: "replace-resources",
        pageChange: "ignore",
        urlChange: "refresh",
        contentChange: "refresh"
      },
      resources: [],
      card: { title: "\u8FBE\u6469\u76D8", info: { title: context.displayTitle, tags: context.overviewTags }, sections: [] },
      suggestions: [],
      references: []
    };
  }
  const rows = dmpHomeMetricRows(context);
  const resources = DMP_HOME_SECTION_SPECS.map((spec) => {
    const resourceId = `dmp:home-${spec.key}:${datasetIdentity}`;
    const actionId = `export-home-${spec.key}:${datasetIdentity}`;
    const resourceCacheKey = dmpHomeResourceCacheKey(spec.key);
    return {
      id: resourceId,
      title: spec.title,
      type: "document",
      referenceToken: `@${spec.title}`,
      previewable: true,
      actions: [{
        id: actionId,
        type: "export",
        label: "\u5BFC\u51FA Markdown",
        capability: DMP_HOME_EXPORT_CAPABILITY,
        payload: { kind: "home", section: spec.key, datasetKey: context.datasetKey },
        tooltip: `\u628A\u5F53\u524D\u9996\u9875\u7684${spec.title}\u5BFC\u51FA\u4E3A Markdown`,
        metadata: {
          cacheResourceKind: resourceCacheKey,
          cacheSourceIdentity: `dmp.home:${datasetIdentity}:${spec.key}`,
          cacheLabel: spec.title,
          readyTooltip: `\u70B9\u51FB\u5BFC\u51FA${spec.title}`,
          runningLabel: "\u5BFC\u51FA\u4E2D",
          runningMessage: `\u6B63\u5728\u83B7\u53D6\u9996\u9875${spec.title}\u6570\u636E...`,
          doneLabel: "\u9884\u89C8",
          doneTooltip: "\u5BFC\u51FA\u5B8C\u6210\uFF0C\u70B9\u51FB\u9884\u89C8",
          errorLabel: "\u91CD\u8BD5",
          errorTooltip: "\u70B9\u51FB\u91CD\u8BD5\u5BFC\u51FA",
          initialProgress: 10
        }
      }],
      metadata: { cardActionId: actionId, doneAction: "preview", kind: `home.${spec.key}` }
    };
  });
  const consumerAssets = dmpHomeConsumerAssetsSnapshot(context);
  let consumerAssetsResource = null;
  if (consumerAssets.available) {
    const consumerAssetsDatasetKey = dmpHomeConsumerAssetsDatasetKey(context);
    const consumerAssetsIdentity = shortIdentity4(consumerAssetsDatasetKey);
    const resourceId = `dmp:home-consumer-assets:${consumerAssetsIdentity}`;
    const actionId = `export-home-consumer-assets:${consumerAssetsIdentity}`;
    consumerAssetsResource = {
      id: resourceId,
      title: "\u5E97\u94FA\u6D88\u8D39\u8005\u8D44\u4EA7",
      type: "document",
      referenceToken: "@\u5E97\u94FA\u6D88\u8D39\u8005\u8D44\u4EA7",
      previewable: true,
      actions: [{
        id: actionId,
        type: "export",
        label: "\u5BFC\u51FA Markdown",
        capability: DMP_HOME_CONSUMER_ASSETS_EXPORT_CAPABILITY,
        payload: {
          kind: "home",
          datasetKey: context.datasetKey,
          consumerAssetsDatasetKey
        },
        tooltip: "\u628A\u5F53\u524D\u9996\u9875\u7684\u5E97\u94FA\u6D88\u8D39\u8005\u8D44\u4EA7\u548C\u9010\u65E5\u8D8B\u52BF\u5BFC\u51FA\u4E3A Markdown",
        metadata: {
          cacheResourceKind: DMP_HOME_CONSUMER_ASSETS_RESOURCE_KIND,
          cacheSourceIdentity: `dmp.home:${datasetIdentity}:consumer-assets:${consumerAssetsIdentity}`,
          cacheLabel: "\u5E97\u94FA\u6D88\u8D39\u8005\u8D44\u4EA7",
          readyTooltip: "\u70B9\u51FB\u5BFC\u51FA\u5E97\u94FA\u6D88\u8D39\u8005\u8D44\u4EA7",
          runningLabel: "\u5BFC\u51FA\u4E2D",
          runningMessage: "\u6B63\u5728\u83B7\u53D6\u5E97\u94FA\u6D88\u8D39\u8005\u8D44\u4EA7\u6570\u636E...",
          doneLabel: "\u9884\u89C8",
          doneTooltip: "\u5BFC\u51FA\u5B8C\u6210\uFF0C\u70B9\u51FB\u9884\u89C8",
          errorLabel: "\u91CD\u8BD5",
          errorTooltip: "\u70B9\u51FB\u91CD\u8BD5\u5BFC\u51FA",
          initialProgress: 10
        }
      }],
      metadata: { cardActionId: actionId, doneAction: "preview", kind: "home.consumer-assets" }
    };
    resources.push(consumerAssetsResource);
  }
  const leafCate = dmpHomeLeafCateSnapshot(context);
  let leafCateResource = null;
  if (leafCate.available) {
    const leafCateDatasetKey = dmpHomeLeafCateDatasetKey(context);
    const leafCateIdentity = shortIdentity4(leafCateDatasetKey);
    const resourceId = `dmp:home-leaf-cate:${leafCateIdentity}`;
    const actionId = `export-home-leaf-cate:${leafCateIdentity}`;
    leafCateResource = {
      id: resourceId,
      title: "\u5E97\u94FA\u8D27\u54C1\u91CD\u70B9\u7C7B\u76EE",
      type: "data-table",
      referenceToken: "@\u91CD\u70B9\u7C7B\u76EE",
      previewable: true,
      actions: [{
        id: actionId,
        type: "export",
        label: "\u5BFC\u51FA CSV",
        capability: DMP_HOME_LEAF_CATE_EXPORT_CAPABILITY,
        payload: {
          kind: "home",
          datasetKey: context.datasetKey,
          leafCateDatasetKey
        },
        tooltip: `\u5BFC\u51FA\u5F53\u524D\u5E97\u94FA\u5168\u90E8 ${leafCate.total} \u884C\u91CD\u70B9\u7C7B\u76EE\u6570\u636E`,
        metadata: {
          cacheResourceKind: DMP_HOME_LEAF_CATE_RESOURCE_KIND,
          cacheSourceIdentity: `dmp.home:${datasetIdentity}:leaf-cate:${leafCateIdentity}`,
          cacheLabel: "\u5E97\u94FA\u8D27\u54C1\u91CD\u70B9\u7C7B\u76EE",
          readyTooltip: "\u70B9\u51FB\u5BFC\u51FA\u5168\u90E8\u91CD\u70B9\u7C7B\u76EE\u6570\u636E",
          runningLabel: "\u5BFC\u51FA\u4E2D",
          runningMessage: "\u6B63\u5728\u83B7\u53D6\u91CD\u70B9\u7C7B\u76EE\u6570\u636E...",
          doneLabel: "\u9884\u89C8",
          doneTooltip: "\u5BFC\u51FA\u5B8C\u6210\uFF0C\u70B9\u51FB\u9884\u89C8",
          errorLabel: "\u91CD\u8BD5",
          errorTooltip: "\u70B9\u51FB\u91CD\u8BD5\u5BFC\u51FA",
          initialProgress: 0,
          blockInteraction: true
        }
      }],
      metadata: { cardActionId: actionId, doneAction: "preview", kind: "home.items.leaf-cate" }
    };
    resources.push(leafCateResource);
  }
  const sections = [{
    kind: "resources",
    id: "dmp-home-resources",
    title: "\u53EF\u5BFC\u51FA\u6570\u636E",
    resourceIds: resources.map((resource) => resource.id)
  }, ...["\u8425\u9500\u6982\u51B5", "\u751F\u610F\u603B\u89C8"].map((group) => ({
    kind: "metrics",
    id: `dmp-home-${group === "\u8425\u9500\u6982\u51B5" ? "marketing" : "business"}`,
    title: group,
    metrics: rows.filter((row3) => row3.group === group).map((row3) => ({
      id: row3.key,
      label: row3.label,
      value: `${row3.current}\uFF08\u8F83\u5BF9\u6BD4\u671F ${row3.comparison}\uFF09`
    }))
  }))];
  const suggestions = DMP_HOME_SECTION_SPECS.map((spec, index) => ({
    id: `analyze-dmp-home-${spec.key}`,
    label: `\u5206\u6790${spec.title}`,
    prompt: `\u8BF7\u5206\u6790\u5F53\u524D\u5BFC\u51FA\u7684\u8FBE\u6469\u76D8${spec.title} @${spec.title}`,
    requiredResources: [{ resourceId: resources[index].id }]
  }));
  const references = DMP_HOME_SECTION_SPECS.map((spec, index) => ({
    token: `@${spec.title}`,
    label: spec.title,
    resourceId: resources[index].id,
    description: `\u5BFC\u51FA\u5E76\u5F15\u7528\u5F53\u524D\u9996\u9875\u7684${spec.title}`
  }));
  if (consumerAssetsResource) {
    suggestions.push({
      id: "analyze-dmp-home-consumer-assets",
      label: "\u5206\u6790\u5E97\u94FA\u6D88\u8D39\u8005\u8D44\u4EA7",
      prompt: "\u8BF7\u5206\u6790\u5F53\u524D\u5BFC\u51FA\u7684\u5E97\u94FA\u6D88\u8D39\u8005\u8D44\u4EA7\uFF0C\u5305\u62EC\u6F5C\u5BA2\u3001\u65B0\u5BA2\u3001\u8001\u5BA2\u53CA\u9010\u65E5\u8D8B\u52BF @\u5E97\u94FA\u6D88\u8D39\u8005\u8D44\u4EA7",
      requiredResources: [{ resourceId: consumerAssetsResource.id }]
    });
    references.push({
      token: "@\u5E97\u94FA\u6D88\u8D39\u8005\u8D44\u4EA7",
      label: "\u5E97\u94FA\u6D88\u8D39\u8005\u8D44\u4EA7",
      resourceId: consumerAssetsResource.id,
      description: "\u5BFC\u51FA\u5E76\u5F15\u7528\u5F53\u524D\u9996\u9875\u7684\u5E97\u94FA\u6D88\u8D39\u8005\u8D44\u4EA7\u4E0E\u9010\u65E5\u8D8B\u52BF"
    });
  }
  if (leafCateResource) {
    suggestions.push({
      id: "analyze-dmp-home-leaf-cate",
      label: "\u5206\u6790\u91CD\u70B9\u7C7B\u76EE",
      prompt: "\u8BF7\u5206\u6790\u5F53\u524D\u5E97\u94FA\u7684\u91CD\u70B9\u7C7B\u76EE\u8868\u73B0\u3001\u589E\u957F\u4E0E\u673A\u4F1A\u6F5C\u529B @\u91CD\u70B9\u7C7B\u76EE",
      requiredResources: [{ resourceId: leafCateResource.id }]
    });
    references.push({
      token: "@\u91CD\u70B9\u7C7B\u76EE",
      label: "\u91CD\u70B9\u7C7B\u76EE",
      resourceId: leafCateResource.id,
      description: "\u5BFC\u51FA\u5E76\u5F15\u7528\u5F53\u524D\u5E97\u94FA\u8D27\u54C1\u8FD0\u8425\u7684\u5168\u90E8\u91CD\u70B9\u7C7B\u76EE\u6570\u636E"
    });
  }
  return {
    schemaVersion: 1,
    site: "generic",
    platform: "third-party-data",
    module: "dmp.home",
    pageType: "report",
    metaInfo: dmpShopMetaInfo(context.user.shopId, context.user.shopName),
    identity: {
      key: conversationKey3,
      stableKey: conversationKey3,
      displayKey: context.displayTitle,
      sourceUrl: context.url,
      sourceTitle: context.title,
      entityType: "report",
      entityId: `home:${datasetIdentity}`
    },
    scope: { entityKey: conversationKey3, datasetKey: context.datasetKey, cacheKey: conversationKey3 },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "ignore",
      urlChange: "refresh",
      contentChange: "refresh"
    },
    resources,
    card: { title: "\u8FBE\u6469\u76D8", info: { title: context.displayTitle, tags: context.overviewTags }, sections },
    suggestions,
    references,
    message: `\u5DF2\u8BFB\u53D6 ${context.displayTitle} \u9996\u9875\u6982\u51B5\u3002

${context.overviewTags.join("  \n")}`
  };
}

// packages/tx/dmp/home/index.ts
async function extractHome(context) {
  const probe2 = normalizeDmpProbe(await context.eval(DMP_HOME_PROBE_JS));
  if (!probe2 || probe2.kind !== "home") return null;
  return { data: probe2, viewModel: buildDmpHomeViewModel(probe2) };
}
var dmpHomePage = {
  id: "dmp:home",
  match: matchDmpHome,
  actions: {
    [DMP_HOME_EXPORT_CAPABILITY]: runDmpHomeExport,
    [DMP_HOME_CONSUMER_ASSETS_EXPORT_CAPABILITY]: runDmpHomeConsumerAssetsExport,
    [DMP_HOME_LEAF_CATE_EXPORT_CAPABILITY]: runDmpHomeLeafCateExport
  },
  observations: () => DMP_CONTEXT_OBSERVATIONS,
  observe: (context) => observeDmpContext(context, extractHome),
  async extract(context) {
    return trackDmpResult(context, await extractHome(context));
  }
};

// packages/tx/dmp/market-rank/collector.ts
var import_plugins18 = require("@dabi/plugins");
function rankRows(response) {
  const body = record2(response);
  const data = record2(body.data);
  if (!Array.isArray(data.rankList)) throw new Error("\u5E02\u573A\u699C\u5355\u63A5\u53E3\u54CD\u5E94\u7F3A\u5C11 rankList");
  return array(data.rankList).map(record2);
}
async function collectMarketRankReport(context, selection) {
  const data = context.data;
  const state = record2(data.state);
  const subjectType = text(data.subjectType);
  if (subjectType !== "ITEM" && subjectType !== "SHOP") throw new Error("\u672A\u8BC6\u522B\u5F53\u524D\u699C\u5355\u4E3B\u4F53\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u5E97\u94FA\u6216\u5B9D\u8D1D\u3002");
  const subjectName = subjectType === "SHOP" ? "\u5E97\u94FA" : "\u5B9D\u8D1D";
  const rankTypes = marketRankTypes(state);
  if (!rankTypes.length) throw new Error("\u5F53\u524D\u9875\u9762\u6CA1\u6709\u53EF\u7528\u7684\u699C\u5355\u7C7B\u578B");
  const rankType = rankTypes.find((item) => item.value === selection.rankType);
  if (!rankType) throw new Error("\u5F53\u524D\u9875\u9762\u5DF2\u4E0D\u5305\u542B\u8BE5\u699C\u5355\u7C7B\u578B\uFF0C\u8BF7\u5237\u65B0 SidePanel \u540E\u91CD\u8BD5\u3002");
  const rankName = rankType.text;
  const metrics2 = metricsForRankType(state, rankType.value);
  const boundRows = boundMarketRankRows(state, rankType.value);
  let result;
  if (boundRows) {
    (0, import_plugins18.updateActionStatus)({ phase: "running", message: `\u6B63\u5728\u4F7F\u7528\u9875\u9762\u5DF2\u52A0\u8F7D\u7684${rankName}...`, progress: 55 });
    result = { rankType: rankType.value, rankName, metrics: metrics2, rows: boundRows };
  } else {
    (0, import_plugins18.updateActionStatus)({ phase: "running", message: `\u6B63\u5728\u52A0\u8F7D${rankName}...`, progress: 35 });
    const response = await paceDmpRequest(() => fetchDmp({
      path: "/api/subdivide/market/ranking/list",
      payload: buildMarketPayload(state, rankType.value, subjectType),
      csrfId: context.user.csrfId
    }));
    result = {
      rankType: rankType.value,
      rankName,
      metrics: metrics2,
      rows: rankRows(response)
    };
  }
  (0, import_plugins18.updateActionStatus)({ phase: "running", message: `\u6B63\u5728\u6574\u7406${rankName}${subjectName}\u699C\u5355...`, progress: 86 });
  const normalized = mergeMarketRankResults([result], subjectType);
  const labels = selectedLabels(state);
  const categoryLevels = categoryHierarchy(state, data.filters);
  const category = categoryPath(state, data.filters);
  const analysisPeriod = text(record2(data.filters).dateRangeText || state.date);
  const comparePeriod = text(record2(data.filters).compareRangeText);
  return {
    kind: "market-rank",
    title: `\u5E02\u573A\xB7${subjectName}\xB7${rankName}`,
    fileName: `\u5E02\u573A\xB7${subjectName}\xB7${safeFilePart(rankName, "\u699C\u5355")}_${marketCategorySegment(categoryLevels)}.csv`,
    outputPath: marketRankOutputPath(categoryLevels, subjectType),
    summary: [
      ["\u699C\u5355\u4E3B\u4F53", subjectName],
      ["\u699C\u5355\u7C7B\u578B", rankName],
      ["\u5206\u6790\u7C7B\u76EE", category || "\u2014"],
      ["\u5206\u6790\u5468\u671F", analysisPeriod || "\u2014"],
      ["\u5BF9\u6BD4\u5468\u671F", comparePeriod || "\u2014"],
      ["\u4EF7\u683C\u5E26", labels.price],
      ["\u5C5E\u6027", labels.property],
      ["\u4EBA\u7FA4", labels.crowd],
      [`${subjectName}\u6570\u91CF`, formatCount(normalized.rows.length)],
      ["\u5BFC\u51FA\u65F6\u95F4", (/* @__PURE__ */ new Date()).toLocaleString("zh-CN", { hour12: false })]
    ],
    sections: [{
      title: `\u5E02\u573A\xB7${subjectName}\xB7${rankName}`,
      rows: [normalized.headers, ...normalized.cells],
      dataRowCount: normalized.cells.length
    }],
    count: normalized.rows.length,
    datasetKey: context.datasetKey,
    metadata: { category: category || "", rankType: rankType.value, rankName, subjectType }
  };
}

// packages/tx/dmp/market-rank/action-handler.ts
function runDmpMarketRankExport(context) {
  const payload = record2(context.payload);
  const requestedRankType = text(payload.rankType);
  return runDmpExportAction(context, "market-rank", async (current) => {
    const rankType = marketRankTypes(record2(current.data).state).find((item) => item.value === requestedRankType);
    if (!rankType) throw new Error("\u672A\u8BC6\u522B\u8981\u5BFC\u51FA\u7684\u699C\u5355\u7C7B\u578B\uFF0C\u8BF7\u5237\u65B0 SidePanel \u540E\u91CD\u8BD5\u3002");
    return collectMarketRankReport(current, { rankType: rankType.value });
  });
}

// packages/tx/dmp/market-rank/match.ts
function matchDmpMarketRank(context) {
  return isDmpMarketRankUrl(context.url);
}

// packages/tx/dmp/market-rank/index.ts
async function extractMarketRank(context) {
  const probe2 = normalizeDmpProbe(await context.eval(DMP_PAGE_PROBE_JS));
  if (!probe2 || probe2.kind !== "market-rank" || !probe2.available) return null;
  return { data: probe2, viewModel: buildDmpViewModel(probe2) };
}
var dmpMarketRankPage = {
  id: "dmp:market-rank",
  match: matchDmpMarketRank,
  actions: { "dmp.marketRank.export": runDmpMarketRankExport },
  observations: () => DMP_CONTEXT_OBSERVATIONS,
  observe: (context) => observeDmpContext(context, extractMarketRank),
  async extract(context) {
    return trackDmpResult(context, await extractMarketRank(context));
  }
};

// packages/tx/dmp/market-opportunity/action-handler.ts
var import_plugins19 = require("@dabi/plugins");

// packages/tx/dmp/market-opportunity/growth.ts
var growthNames = { item: "\u8D27\u54C1\u589E\u957F\u673A\u4F1A", crowd: "\u4EBA\u7FA4\u589E\u957F\u673A\u4F1A" };
function normalizeGrowth(value) {
  const v = record2(value);
  if (v.kind !== "item" && v.kind !== "crowd") return null;
  const rows = Array.isArray(v.rows) ? v.rows.map(record2) : [];
  const columns = Array.isArray(v.columns) ? v.columns.map(text) : [];
  return {
    kind: v.kind,
    aligned: v.aligned === true,
    dimension: text(v.dimension),
    dimensionName: text(v.dimensionName),
    options: Array.isArray(v.options) ? v.options.map(record2).map((o) => ({ id: text(o.id), name: text(o.name) })).filter((o) => o.id && o.name) : [],
    columns,
    rows,
    tables: Array.isArray(v.tables) ? v.tables.map(record2).map((t) => ({
      name: text(t.name),
      description: text(t.description),
      rows: Array.isArray(t.rows) ? t.rows.map((r) => Array.isArray(r) ? r.map(text) : []) : []
    })) : [],
    signature: stableString({ rows, ...v.kind === "item" ? { columns } : {} })
  };
}
function responseSignature(kind, value) {
  const data = record2(value);
  return stableString({
    rows: Array.isArray(data.rows) ? data.rows : [],
    ...kind === "item" ? { columns: Array.isArray(record2(data.headers).columns) ? record2(data.headers).columns : [] } : {}
  });
}
var responses = /* @__PURE__ */ new Map();
var properties = /* @__PURE__ */ new Map();
function growthKey(tabId, documentId, datasetKey, kind, dimension) {
  return stableString([tabId, documentId, datasetKey, kind, dimension]);
}
function confirmGrowth(key, signature2) {
  responses.delete(key);
  responses.set(key, { signature: signature2, time: Date.now() });
  while (responses.size > 128) responses.delete(responses.keys().next().value);
}
function growthConfirmed(key, signature2, since) {
  const found = responses.get(key);
  return !!found && found.signature === signature2 && found.time >= since;
}
function rememberProperty(scope, data) {
  if (data?.kind === "item" && data.aligned && data.dimension && data.dimensionName) {
    properties.delete(scope);
    properties.set(scope, { id: data.dimension, name: data.dimensionName });
    while (properties.size > 64) properties.delete(properties.keys().next().value);
  }
  return properties.get(scope);
}
function finiteNumber4(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function position(value, label) {
  return !finiteNumber4(value) ? "" : value > 0 ? `\u9AD8${label}` : value < 0 ? `\u4F4E${label}` : `${label}\u5C45\u4E2D`;
}
function crowdBusinessRows(rows) {
  const prices = rows.map((row3) => row3.atv).filter(finiteNumber4);
  const entries = rows.map((row3) => {
    const scale = position(row3.alipayUv, "\u89C4\u6A21"), growth2 = position(row3.alipayUvPop, "\u589E\u901F");
    const price = row3.atv;
    const rank = finiteNumber4(price) ? `${prices.filter((value) => value === price).length > 1 ? "\u5E76\u5217" : ""}\u7B2C${1 + prices.filter((value) => value > price).length}\u540D` : "";
    return { type: scale && growth2 ? `${scale}${growth2}` : "\u6682\u65E0\u6CD5\u5206\u7C7B", name: text(row3.optionName), price, rank };
  });
  const types = ["\u9AD8\u89C4\u6A21\u9AD8\u589E\u901F", "\u4F4E\u89C4\u6A21\u9AD8\u589E\u901F", "\u9AD8\u89C4\u6A21\u4F4E\u589E\u901F", "\u4F4E\u89C4\u6A21\u4F4E\u589E\u901F"];
  for (const entry of entries) if (!types.includes(entry.type)) types.push(entry.type);
  return types.flatMap((type) => {
    const members = entries.filter((entry) => entry.type === type).sort((a, b) => {
      if (!finiteNumber4(a.price)) return finiteNumber4(b.price) ? 1 : 0;
      if (!finiteNumber4(b.price)) return -1;
      return b.price - a.price;
    });
    return members.map((entry) => [entry.name, type, entry.rank]);
  });
}
function buildGrowthCsv(kind, dateRange2, groups) {
  const matrix = [[growthNames[kind]]];
  if (kind === "item") {
    const data = groups[0];
    data.tables.forEach((table2, index) => {
      if (index) matrix.push(["\u200B"]);
      matrix.push([table2.name, table2.description], ["\u4EF7\u683C\u5E26", ...data.columns], ...table2.rows);
    });
  } else {
    groups.forEach((group, index) => {
      if (index) matrix.push(["\u200B"]);
      matrix.push([group.dimensionName], ["\u4EBA\u7FA4", "\u673A\u4F1A\u7C7B\u578B", "\u5BA2\u5355\u4EF7\u6392\u540D\uFF08\u540C\u7279\u5F81\u5185\uFF09"]);
      matrix.push(...crowdBusinessRows(group.rows));
    });
  }
  const columns = Array.from({ length: Math.max(...matrix.map((r) => r.length)) }, (_, i) => ({ key: `c${i}`, header: "", format: "text" }));
  return {
    fileName: `${growthNames[kind]}${kind === "item" ? `-${groups[0].dimensionName}` : ""}-${dateRange2}.csv`,
    columns,
    rows: matrix.map((row3) => Object.fromEntries(columns.map((col, i) => [col.key, row3[i] ?? ""])))
  };
}

// packages/tx/dmp/market-opportunity/model.ts
var matchesMarketOpportunity = (url) => parseDmpUrl(url)?.route === "/compete/market-opportunity";
var metricGroups = [
  { key: "item", title: "\u8D27\u54C1\u4F9B\u7ED9\u8868\u73B0", metrics: [
    ["saleCnt", "\u52A8\u9500\u5546\u54C1\u6570", "integer"],
    ["newCnt", "\u65B0\u54C1\u6570", "integer"],
    ["hotCnt", "\u7206\u6B3E\u6570", "integer"],
    ["qup", "\u4EF6\u5355\u4EF7", "decimal"]
  ] },
  { key: "crowd", title: "\u4EBA\u7FA4\u9700\u6C42\u8868\u73B0", metrics: [
    ["alipayUv", "\u6210\u4EA4\u4EBA\u6570", "integer"],
    ["apf", "\u4EBA\u5747\u8D2D\u4E70\u9891\u6B21", "integer"],
    ["nup", "\u6B21\u5747\u8D2D\u4E70\u5355\u4EF7", "decimal"],
    ["newCustCnt", "\u65B0\u5BA2\u6570", "integer"]
  ] },
  { key: "product", title: "\u8425\u9500\u6E20\u9053\u8868\u73B0", metrics: [
    ["alipayInshopAmt", "\u5E7F\u544A\u5F15\u5BFC\u6210\u4EA4", "integer"],
    ["clk", "\u5E7F\u544A\u5F15\u5BFC\u6D41\u91CF", "integer"],
    ["cvr", "\u652F\u4ED8\u8F6C\u5316\u7387", "percent"],
    ["roi", "\u5E7F\u544AROI", "decimal"]
  ] }
];
function overviewData(value) {
  const data = record2(value);
  const pick = (input, keys) => Object.fromEntries(
    keys.filter((key) => Object.hasOwn(record2(input), key)).map((key) => [key, record2(input)[key]])
  );
  return {
    market: pick(data.market, ["alipayAmtPop", "alipayAmtPopJudge"]),
    cate1: pick(data.cate1, ["alipayAmtPop"]),
    shop: pick(data.shop, ["alipayAmt", "alipayAmtPop", "alipayAmtPopJudge", "rank", "rankPop"]),
    ...Object.fromEntries(metricGroups.map((group) => {
      const section = record2(data[group.key]);
      return [group.key, {
        market: pick(section.market, group.metrics.map(([key]) => `${key}Pop`)),
        shop: pick(section.shop, group.metrics.flatMap(([key]) => [key, `${key}Pop`, `${key}PopJudge`]))
      }];
    })),
    dataInsight: pick(data.dataInsight, ["title", "marketOverview", "shopChance"])
  };
}
function hasFields(value, fields) {
  const source = record2(value);
  return fields.every((key) => Object.hasOwn(source, key));
}
function normalizeOverview(value) {
  const raw = record2(value);
  if (!matchesMarketOpportunity(text(raw.url))) return null;
  const data = overviewData(raw.data);
  const context = {
    url: text(raw.url),
    shopId: text(raw.shopId),
    shopName: text(raw.shopName),
    cateId: text(raw.cateId),
    periodType: text(raw.periodType),
    date: text(raw.date),
    bizCode: text(raw.bizCode),
    category: text(raw.category),
    period: text(raw.period),
    dateRange: text(raw.dateRange),
    compareRange: text(raw.compareRange)
  };
  const fieldsReady = hasFields(data.market, ["alipayAmtPop", "alipayAmtPopJudge"]) && hasFields(data.cate1, ["alipayAmtPop"]) && hasFields(data.shop, ["alipayAmt", "alipayAmtPop", "alipayAmtPopJudge", "rank", "rankPop"]) && metricGroups.every((group) => group.metrics.every(([key]) => {
    const section = record2(data[group.key]);
    return hasFields(section.market, [`${key}Pop`]) && hasFields(section.shop, [key, `${key}Pop`, `${key}PopJudge`]);
  }));
  const ready = raw.ok === true && raw.aligned === true && raw.complete === true && Object.values(context).every(Boolean) && fieldsReady && (record2(data.shop).rankPop == null || record2(data.shop).rankPop === 0 || Boolean(text(raw.rankChangeLabel)));
  const anyValue = [
    record2(data.market).alipayAmtPop,
    record2(data.shop).alipayAmt,
    record2(data.shop).rank,
    ...metricGroups.flatMap((group) => group.metrics.flatMap(([key]) => [
      record2(record2(data[group.key]).shop)[key],
      record2(record2(data[group.key]).market)[`${key}Pop`]
    ]))
  ].some((value2) => value2 != null && value2 !== "");
  const datasetKey = stableString({
    shopId: context.shopId,
    cateId: context.cateId,
    periodType: context.periodType,
    date: context.date,
    bizCode: context.bizCode,
    dateRange: context.dateRange,
    compareRange: context.compareRange
  });
  return {
    ...context,
    growth: normalizeGrowth(raw.growth),
    documentId: text(raw.documentId),
    categoryPath: text(raw.categoryPath) || context.category,
    datasetKey,
    data,
    rankChangeLabel: text(raw.rankChangeLabel),
    signature: stableString({ data, category: context.category, shopName: context.shopName, period: context.period, rankChangeLabel: text(raw.rankChangeLabel) }),
    state: raw.ok === false ? "error" : ready ? anyValue ? "ready" : "empty" : "loading"
  };
}
function numeric4(value, kind) {
  if (value == null || value === "") return "";
  if (typeof value !== "number" || !Number.isFinite(value)) return "";
  const digits = kind === "integer" || kind === "growth" ? 0 : 2;
  const scaled = kind === "percent" || kind === "growth" ? value * 100 : value;
  const rounded = kind === "integer" ? Math.round(scaled) : Number(scaled.toFixed(digits));
  const formatted = (Object.is(rounded, -0) ? 0 : rounded).toLocaleString("zh-CN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
  return `${kind === "growth" && value >= 0 ? "+" : ""}${formatted}${kind === "percent" || kind === "growth" ? "%" : ""}`;
}
function judge(value, market = false) {
  return value === 1 ? market ? "\u9AD8\u4E8E\u5927\u76D8" : "\u9AD8\u4E8E\u5E02\u573A" : value === -1 ? market ? "\u4F4E\u4E8E\u5927\u76D8" : "\u4F4E\u4E8E\u5E02\u573A" : value === 0 ? market ? "\u5927\u76D8\u6301\u5E73" : "\u5E02\u573A\u6301\u5E73" : "";
}
function buildOverviewCsv(context) {
  const { data } = context;
  const market = record2(data.market), shop = record2(data.shop);
  const matrix = [
    ["\u5E02\u573A\u6982\u51B5"],
    ["\u5E02\u573A\u6574\u4F53\u8868\u73B0"],
    ["\u6307\u6807", "\u6570\u503C", "\u73AF\u6BD4", "\u8868\u73B0"],
    ["\u5E02\u573A\u6574\u4F53\u6210\u4EA4\u91D1\u989D\u73AF\u6BD4", text(market.alipayAmtPop), "", judge(market.alipayAmtPopJudge, true)],
    ["\u6240\u5C5E\u4E00\u7EA7\u7C7B\u76EE\u6210\u4EA4\u91D1\u989D\u73AF\u6BD4", text(record2(data.cate1).alipayAmtPop)],
    ["\u672C\u5E97\u6210\u4EA4\u91D1\u989D", numeric4(shop.alipayAmt, "integer"), numeric4(shop.alipayAmtPop, "growth"), judge(shop.alipayAmtPopJudge)],
    [
      "\u672C\u5E97\u5E02\u573A\u6210\u4EA4\u6392\u540D",
      shop.rank == null ? "" : `TOP${text(shop.rank)}`,
      "",
      context.rankChangeLabel || (shop.rankPop === 0 ? "\u6301\u5E73" : "")
    ],
    ["\u200B"]
  ];
  for (const group of metricGroups) {
    const section = record2(data[group.key]), own = record2(section.shop), overall = record2(section.market);
    matrix.push([group.title], ["\u7EF4\u5EA6", "\u5E02\u573A\u6574\u4F53\u73AF\u6BD4", "\u672C\u5E97", "\u672C\u5E97\u73AF\u6BD4", "\u672C\u5E97\u8868\u73B0"]);
    for (const [key, label, kind] of group.metrics) {
      matrix.push([
        label,
        numeric4(overall[`${key}Pop`], "growth"),
        numeric4(own[key], kind),
        numeric4(own[`${key}Pop`], "growth"),
        judge(own[`${key}PopJudge`])
      ]);
    }
    if (group !== metricGroups[metricGroups.length - 1]) matrix.push(["\u200B"]);
  }
  const columns = Array.from({ length: 5 }, (_, index) => ({ key: `c${index}`, header: "", format: "text" }));
  return {
    fileName: `\u5E02\u573A\u6982\u51B5-${context.dateRange}.csv`,
    columns,
    rows: matrix.map((row3) => Object.fromEntries(columns.map((column, index) => [column.key, row3[index] || ""])))
  };
}

// packages/tx/dmp/market-opportunity/growth-probe.ts
var GROWTH_PROBE = `(() => {
  try {
  const parent = find('dmp-new/views/pages/compete/market-opportunity/growth-opportunity');
  const pd = parent && parent.$v.updater.$d || {};
  const kind = pd.activeTab;
  if (kind !== 'item' && kind !== 'crowd') return null;
  const child = find('dmp-new/views/pages/compete/market-opportunity/growth-opportunity/' + (kind === 'item' ? 'item-overall-analysis' : 'market-crowd-analysis'));
  if (!child) return null;
  const gd = child.$v.updater.$d;
  const aligned = ['cateId','periodType','date'].every(key => str(f[key]) && str(gd[key]) === str(f[key]) && str(pd[key]) === str(f[key]) && str((main.filterData || {})[key]) === str(f[key]));
  if (kind === 'item') {
    const options = (gd.propertyList || []).map(p => ({id:str(p.propertyId),name:str(p.propertyName)}));
    const dimension = str(gd.propertyId), property = options.find(p => p.id === dimension);
    const rows = gd.tableRowsRaw || [], columns = gd.tableColumns || [];
    const tables = (gd.metricTabList || []).map(metric => ({name:str(metric.text), description:str(metric.tip), rows:child.$v.buildTableRows(rows, metric.value).tableRows.map(row => [str(row.priceRangeText), ...(row.cells || []).map(cell => str(cell.displayText))])}));
    return {kind,aligned,dimension,dimensionName:property ? property.name : '',options,columns,rows,tables};
  }
  const options = (gd.tagTabList || []).map(p => ({id:str(p.value),name:str(p.text)}));
  const dimension = str(gd.selectedTagId), selected = options.find(p => p.id === dimension);
  return {kind,aligned,dimension,dimensionName:selected ? selected.name : '',options,rows:gd.chartData || []};
  } catch (_) { return null; }
})()`;
function clickGrowthTab(label) {
  return `(() => { const root=document.getElementById('main_app_growth_opportunity');
    const node=root && [...root.querySelectorAll('[mx-click]')].find(el=>el.textContent.trim()===${JSON.stringify(label)});
    if(!node) return false; node.scrollIntoView({block:'center'}); node.click(); return true; })()`;
}
function selectCrowdFeature(id, name, filters) {
  return `(async () => {
    const cache=window.seajs && window.seajs.cache || {};
    const module=cache[Object.keys(cache).find(key=>/magix\\.js$/.test(key))];
    const frames=module && module.exports && module.exports.Vframe.all() || {};
    const frame=Object.values(frames).find(frame=>(frame.path||'').split('?')[0]==='dmp-new/views/pages/compete/market-opportunity/growth-opportunity/market-crowd-analysis' && document.getElementById(frame.id));
    if(!frame || !frame.$v) return false;
    const view=frame.$v, data=view.updater.$d, expected=${JSON.stringify({ cateId: filters.cateId, periodType: filters.periodType, date: filters.date })};
    if(!['cateId','periodType','date'].every(key=>String(data[key])===String(expected[key]))) return false;
    const target=(data.tagTabList||[]).find(item=>String(item.value)===${JSON.stringify(id)} && item.text===${JSON.stringify(name)});
    if(!target || typeof view['changeTag<change>']!=='function') return false;
    document.getElementById(frame.id).scrollIntoView({block:'center'});
    view.updater.digest({selectedTagId:target.value});
    await view['changeTag<change>']();
    return true;
  })()`;
}

// packages/tx/dmp/market-opportunity/probe.ts
var MARKET_OVERVIEW_PROBE = `(() => {
  const url = location.href;
  try {
    const cache = window.seajs && window.seajs.cache || {};
    const module = cache[Object.keys(cache).find(key => /magix\\.js$/.test(key))];
    const frames = module && module.exports && module.exports.Vframe.all() || {};
    const find = path => Object.values(frames).find(frame => (frame.path || '').split('?')[0] === path && document.getElementById(frame.id) && frame.$v);
    const root = find('dmp-new/views/pages/compete/market-opportunity');
    const filter = find('dmp-new/views/pages/compete/market-filters');
    const overview = find('dmp-new/views/pages/compete/market-opportunity/overview');
    const main = root && root.$v.updater.$d || {};
    const f = filter && filter.$v.updater.$d || {};
    const d = overview && overview.$v.updater.$d || {};
    const login = main.user && main.user.loginUser || {};
    const str = value => value == null ? '' : String(value);
    const groups = ${JSON.stringify(metricGroups)};
    const pick = (input, keys) => Object.fromEntries(keys.filter(key => input && Object.prototype.hasOwnProperty.call(input, key)).map(key => [key, input[key]]));
    const data = d.data || {};
    const selected = {
      market: pick(data.market, ['alipayAmtPop','alipayAmtPopJudge']),
      cate1: pick(data.cate1, ['alipayAmtPop']),
      shop: pick(data.shop, ['alipayAmt','alipayAmtPop','alipayAmtPopJudge','rank','rankPop']),
      dataInsight: pick(data.dataInsight, ['title','marketOverview','shopChance']),
    };
    for (const group of groups) {
      const section = data[group.key] || {};
      selected[group.key] = {
        market: pick(section.market, group.metrics.map(([key]) => key + 'Pop')),
        shop: pick(section.shop, group.metrics.flatMap(([key]) => [key,key+'Pop',key+'PopJudge'])),
      };
    }
    const nodes = new Map((f.cates || []).map(item => [str(item.value), item]));
    let node = nodes.get(str(f.cateId)); const names = [], seen = new Set();
    while (node && !seen.has(node)) { seen.add(node); names.unshift(str(node.text)); node = nodes.get(str(node.pValue)); }
    const period = (f.periodOptions || []).find(item => str(item.value) === str(f.periodType));
    const aligned = ['cateId','periodType','date'].every(key => str(f[key]) && str(f[key]) === str(d[key]) && str(f[key]) === str((main.filterData || {})[key]));
    const rankNode = overview && document.getElementById(overview.id).querySelector('[mx-view*="/rank-change-icon?"]');
    return { ok:true, url, documentId:String(performance.timeOrigin), complete:document.readyState === 'complete', aligned,
      shopId:str(login.shopId), shopName:str(login.nickname), cateId:str(f.cateId), periodType:str(f.periodType),
      date:str(f.date), bizCode:str(d.bizCode), category:names.join('/'), categoryPath:names.join(' > '), period:str(period && period.text),
      dateRange:str(f.dateRangeText), compareRange:str(f.compareRangeText), data:selected, growth:${GROWTH_PROBE},
      rankChangeLabel:rankNode ? rankNode.textContent.trim() : '',
    };
  } catch (_) { return { ok:false, url }; }
})()`;

// packages/tx/dmp/market-opportunity/viewmodel.ts
var OVERVIEW_CAPABILITY = "dmp.marketOpportunity.exportOverview";
var OVERVIEW_RESOURCE_KIND = "dmp.market-opportunity.overview.csv";
function overviewViewModel(context) {
  const source = [
    context.shopId,
    context.cateId,
    context.periodType,
    context.date,
    context.bizCode,
    context.dateRange,
    context.compareRange
  ].map(encodeURIComponent).join(":");
  const key = `dmp:market-opportunity:${source}`;
  const resourceId = `dmp:market-overview:${source}`;
  const actionId = `export-market-overview:${source}`;
  const resource = {
    id: resourceId,
    title: "\u5E02\u573A\u6982\u51B5",
    type: "data-table",
    referenceToken: "@\u5E02\u573A\u6982\u51B5",
    previewable: true,
    metadata: { cardActionId: actionId, doneAction: "preview" },
    actions: [{
      id: actionId,
      type: "export",
      label: "\u5BFC\u51FA CSV",
      capability: OVERVIEW_CAPABILITY,
      payload: { datasetKey: context.datasetKey },
      metadata: {
        cacheResourceKind: OVERVIEW_RESOURCE_KIND,
        cacheSourceIdentity: source,
        cacheDateBucket: false,
        cacheLabel: "\u5E02\u573A\u6982\u51B5",
        initialProgress: 8,
        readyTooltip: "\u5BFC\u51FA\u5F53\u524D\u7C7B\u76EE\u7684\u5E02\u573A\u6982\u51B5",
        runningLabel: "\u5BFC\u51FA\u4E2D",
        runningMessage: "\u6B63\u5728\u6574\u7406\u5E02\u573A\u6982\u51B5",
        doneLabel: "\u9884\u89C8",
        doneTooltip: "\u5E02\u573A\u6982\u51B5\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8",
        errorLabel: "\u91CD\u8BD5",
        errorTooltip: "\u91CD\u65B0\u5BFC\u51FA\u5E02\u573A\u6982\u51B5"
      }
    }]
  };
  const property = rememberProperty(context.datasetKey, context.growth);
  const growthResources = ["item", "crowd"].map((kind) => {
    const title4 = growthNames[kind];
    const suffix = kind === "item" && property ? `:${encodeURIComponent(property.id)}` : "";
    const id = `dmp:market-${kind}-growth:${source}${suffix}`;
    const actionId2 = `export-market-${kind}-growth:${source}${suffix}`;
    return {
      id,
      title: title4,
      type: "data-table",
      referenceToken: `@${title4}`,
      previewable: true,
      metadata: { cardActionId: actionId2, doneAction: "preview" },
      actions: [{
        id: actionId2,
        type: "export",
        label: "\u5BFC\u51FA CSV",
        capability: `dmp.marketOpportunity.export${kind === "item" ? "Item" : "Crowd"}Growth`,
        payload: { datasetKey: context.datasetKey, ...kind === "item" && property ? { propertyId: property.id } : {} },
        metadata: {
          cacheResourceKind: `dmp.market-opportunity.${kind}-growth.csv`,
          cacheSourceIdentity: source + suffix,
          cacheDateBucket: false,
          cacheLabel: title4,
          initialProgress: 8,
          readyTooltip: `\u5BFC\u51FA${title4}`,
          runningLabel: "\u5BFC\u51FA\u4E2D",
          runningMessage: `\u6B63\u5728\u6574\u7406${title4}`,
          doneLabel: "\u9884\u89C8",
          doneTooltip: "\u62A5\u8868\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8",
          errorLabel: "\u91CD\u8BD5",
          errorTooltip: `\u91CD\u65B0\u5BFC\u51FA${title4}`
        }
      }]
    };
  });
  const resources = [resource, ...growthResources];
  const ready = context.state === "ready";
  return {
    schemaVersion: 1,
    site: "generic",
    platform: "third-party-data",
    module: "dmp.market-opportunity",
    pageType: "report",
    metaInfo: dmpShopMetaInfo(context.shopId, context.shopName),
    ...context.state === "loading" ? { contentState: "loading" } : {},
    identity: { key, stableKey: key, sourceUrl: context.url, entityType: "shop", entityId: context.shopId || "pending" },
    scope: { entityKey: key, cacheKey: key, datasetKey: context.datasetKey },
    refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "ignore", urlChange: "refresh", contentChange: "refresh" },
    resources,
    card: {
      title: "\u5E02\u573A\u673A\u4F1A\u6D1E\u5BDF",
      info: { goods: {
        name: context.shopName || "\u5F53\u524D\u5E97\u94FA",
        meta: [
          { id: "category", label: "\u7C7B\u76EE", value: context.categoryPath },
          { id: "period", label: "\u5468\u671F", value: context.dateRange }
        ]
      } },
      sections: [{ kind: "resources", id: "market-overview-resources", title: "\u53EF\u5BFC\u51FA\u6570\u636E", resourceIds: resources.map((resource2) => resource2.id) }]
    },
    suggestions: ready ? [{
      id: "analyze-market-overview",
      label: "\u5206\u6790\u5E02\u573A\u6982\u51B5",
      prompt: "\u5206\u6790\u8FD9\u4EFD\u5E02\u573A\u6982\u51B5\u62A5\u8868 @\u5E02\u573A\u6982\u51B5",
      requiredResources: [{ resourceId, actionId }]
    }] : [],
    references: resources.map((resource2) => ({ token: resource2.referenceToken, label: resource2.title, resourceId: resource2.id, description: `\u5F53\u524D\u7C7B\u76EE\u548C\u5468\u671F\u7684${resource2.title}` })),
    message: context.state === "error" ? "\u5E02\u573A\u6982\u51B5\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" : context.state === "empty" ? "\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u5E02\u573A\u6982\u51B5\u6570\u636E\u3002" : ready ? "\u5DF2\u7ECF\u8BFB\u53D6\u5F53\u524D\u5E02\u573A\u673A\u4F1A\u6D1E\u5BDF \u{1F447}\n\n\u5F53\u524D\u9875\u8BC6\u522B\u5230 3 \u4EFD\u53EF\u5BFC\u51FA\u7684\u8D44\u6599\n\n\u5728\u5BF9\u8BDD\u4E2D\u8F93\u5165 @ \u53EF\u4EE5\u5F15\u7528\u8D44\u6599\uFF0C\u6BD4\u5982 @\u5E02\u573A\u6982\u51B5\u3001@\u8D27\u54C1\u589E\u957F\u673A\u4F1A\u3001@\u4EBA\u7FA4\u589E\u957F\u673A\u4F1A" : void 0
  };
}

// packages/tx/dmp/market-opportunity/state.ts
var growthWitnesses = /* @__PURE__ */ new Map();
var witnesses = /* @__PURE__ */ new Map();
function currentOverview(raw, tabId, responseConfirmed = false) {
  const current = normalizeOverview(raw);
  if (current?.growth && tabId != null) {
    const growth2 = current.growth;
    const slot = `${tabId}:${current.documentId}:${growth2.kind}`;
    const key = growthKey(tabId, current.documentId, current.datasetKey, growth2.kind, growth2.dimension);
    const previous2 = growthWitnesses.get(slot);
    if (growth2.aligned && previous2 && previous2.key !== key && previous2.signature === growth2.signature && !growthConfirmed(key, growth2.signature, 0)) growth2.aligned = false;
    if (growth2.aligned) {
      growthWitnesses.delete(slot);
      growthWitnesses.set(slot, { key, signature: growth2.signature });
      while (growthWitnesses.size > 64) growthWitnesses.delete(growthWitnesses.keys().next().value);
    }
  }
  if (!current || tabId == null || current.state !== "ready") return current;
  const documentId = text(record2(raw).documentId);
  if (!documentId) return { ...current, state: "loading" };
  const previous = witnesses.get(tabId);
  const data = stableString(current.data);
  if (!responseConfirmed && previous?.documentId === documentId && previous.datasetKey !== current.datasetKey && previous.data === data) {
    return { ...current, state: "loading" };
  }
  witnesses.delete(tabId);
  witnesses.set(tabId, { documentId, datasetKey: current.datasetKey, data });
  while (witnesses.size > 32) witnesses.delete(witnesses.keys().next().value);
  return current;
}

// packages/tx/dmp/market-opportunity/action-handler.ts
var OverviewError = class extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
};
var exportMarketOverview = async (action) => {
  const runId = `dmp:market-overview:${Date.now()}`;
  try {
    (0, import_plugins19.updateActionStatus)({ phase: "running", progress: 8, message: "\u6B63\u5728\u8BFB\u53D6\u5E02\u573A\u6982\u51B5\u2026" });
    const current = currentOverview(await import_plugins19.browser.eval(MARKET_OVERVIEW_PROBE, { timeoutMs: 1e4 }), action.tabId);
    if (!current) throw new OverviewError("DMP_CONTEXT_CHANGED", "\u5F53\u524D\u9875\u9762\u5DF2\u53D8\u5316\uFF0C\u8BF7\u56DE\u5230\u5E02\u573A\u673A\u4F1A\u6D1E\u5BDF\u540E\u91CD\u65B0\u5BFC\u51FA\u3002");
    if (current.state !== "ready") throw new OverviewError(
      `DMP_OVERVIEW_${current.state.toUpperCase()}`,
      current.state === "empty" ? "\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u5E02\u573A\u6982\u51B5\u6570\u636E\u3002" : current.state === "error" ? "\u5E02\u573A\u6982\u51B5\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" : "\u5E02\u573A\u6982\u51B5\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u5019\u91CD\u8BD5\u3002"
    );
    if (text(record2(action.payload).datasetKey) !== current.datasetKey) {
      throw new OverviewError("DMP_CONTEXT_CHANGED", "\u5E97\u94FA\u3001\u7C7B\u76EE\u6216\u5468\u671F\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u5BFC\u51FA\u3002");
    }
    const table2 = buildOverviewCsv(current);
    (0, import_plugins19.updateActionStatus)({ phase: "running", progress: 80, message: "\u6B63\u5728\u6838\u5BF9\u5E02\u573A\u6982\u51B5\u2026" });
    const latest = currentOverview(await import_plugins19.browser.eval(MARKET_OVERVIEW_PROBE, { timeoutMs: 1e4 }), action.tabId);
    if (latest?.state !== "ready" || latest.datasetKey !== current.datasetKey || latest.signature !== current.signature) {
      throw new OverviewError("DMP_CONTEXT_CHANGED", "\u9875\u9762\u6570\u636E\u5DF2\u53D8\u5316\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\uFF0C\u8BF7\u91CD\u65B0\u5BFC\u51FA\u3002");
    }
    (0, import_plugins19.updateActionStatus)({ phase: "running", progress: 92, message: "\u6B63\u5728\u4FDD\u5B58\u5E02\u573A\u6982\u51B5\u2026" });
    const saved = await (0, import_plugins19.saveCSV)({
      path: `\u8FBE\u6469\u76D8/${safeFilePart(current.shopName, "\u5F53\u524D\u5E97\u94FA")}/\u5E02\u573A\u673A\u4F1A\u6D1E\u5BDF/${safeFilePart(current.category, "\u5F53\u524D\u7C7B\u76EE")}`,
      tables: [table2],
      resourceCacheMetadata: { kind: OVERVIEW_RESOURCE_KIND, datasetKey: current.datasetKey }
    });
    if (!saved.ok || !saved.saved.length) throw new OverviewError("DMP_OVERVIEW_SAVE_FAILED", "\u5E02\u573A\u6982\u51B5\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002");
    return {
      status: "done",
      runId,
      progress: 100,
      count: saved.saved.length,
      outputFiles: saved.saved.map((file) => file.path),
      fileIds: saved.saved.map((file) => file.fileId),
      dataDir: saved.dataDir,
      message: "\u5E02\u573A\u6982\u51B5\u5DF2\u5BFC\u51FA\u3002"
    };
  } catch (error) {
    import_plugins19.logger.warn("DMP market overview export failed", { error: error instanceof Error ? error.message : String(error) });
    return {
      status: "error",
      runId,
      errorCode: error instanceof OverviewError ? error.code : "DMP_OVERVIEW_EXPORT_FAILED",
      message: error instanceof OverviewError ? error.message : "\u5E02\u573A\u6982\u51B5\u5BFC\u51FA\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"
    };
  }
};

// packages/tx/dmp/market-opportunity/growth-action.ts
var import_plugins20 = require("@dabi/plugins");
var GrowthError = class extends Error {
};
var pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
var read = async (tabId) => currentOverview(await import_plugins20.browser.eval(MARKET_OVERVIEW_PROBE, { timeoutMs: 1e4 }), tabId);
function assertContext(value, datasetKey) {
  if (!value || value.datasetKey !== datasetKey) throw new GrowthError("\u5E97\u94FA\u3001\u7C7B\u76EE\u6216\u5468\u671F\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u5BFC\u51FA\u3002");
}
async function waitForGrowth(action, datasetKey, kind, dimension = "", allowEmpty = false) {
  const deadline = Date.now() + 25e3;
  while (Date.now() < deadline) {
    const context = await read(action.tabId);
    assertContext(context, datasetKey);
    const data = context.growth;
    if (data?.aligned && data.kind === kind && data.dimension && data.dimensionName && (!dimension || data.dimension === dimension)) {
      const populated = kind === "item" ? data.columns.length > 0 && data.tables.length > 0 && data.rows.length > 0 : data.rows.length > 0;
      if (populated || allowEmpty) return { context, data };
    }
    await pause(500);
  }
  throw new GrowthError("\u589E\u957F\u673A\u4F1A\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u5019\u91CD\u8BD5\u3002");
}
function exportGrowth(kind) {
  return async (action) => {
    const runId = `dmp:market-${kind}-growth:${Date.now()}`, title4 = growthNames[kind];
    try {
      (0, import_plugins20.updateActionStatus)({ phase: "running", progress: 8, message: `\u6B63\u5728\u8BFB\u53D6${title4}\u2026` });
      const datasetKey = text(record2(action.payload).datasetKey);
      const initial = await read(action.tabId);
      assertContext(initial, datasetKey);
      if (initial.growth?.kind !== kind && !await import_plugins20.browser.eval(clickGrowthTab(title4))) {
        throw new GrowthError("\u672A\u627E\u5230\u589E\u957F\u673A\u4F1A\uFF0C\u8BF7\u56DE\u5230\u5E02\u573A\u673A\u4F1A\u6D1E\u5BDF\u540E\u91CD\u8BD5\u3002");
      }
      let current = await waitForGrowth(action, datasetKey, kind);
      const expectedProperty = text(record2(action.payload).propertyId);
      if (kind === "item" && expectedProperty && current.data.dimension !== expectedProperty) {
        throw new GrowthError("\u5206\u6790\u5C5E\u6027\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u5C5E\u6027\u91CD\u65B0\u5BFC\u51FA\u3002");
      }
      const groups = [];
      if (kind === "item") {
        if (!current.data.rows.length || !current.data.tables.length) throw new GrowthError("\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u8D27\u54C1\u589E\u957F\u673A\u4F1A\u6570\u636E\u3002");
        groups.push(current.data);
      } else {
        const options = current.data.options;
        if (!options.length) throw new GrowthError("\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u4EBA\u7FA4\u589E\u957F\u673A\u4F1A\u6570\u636E\u3002");
        for (let i = 0; i < options.length; i++) {
          const option = options[i];
          (0, import_plugins20.updateActionStatus)({ phase: "running", progress: 12 + Math.floor(i / options.length * 65), message: `\u6B63\u5728\u6574\u7406${option.name}\u2026` });
          const before = await read(action.tabId);
          assertContext(before, datasetKey);
          if (before.growth?.kind !== kind) throw new GrowthError("\u5F53\u524D\u9875\u9762\u5DF2\u5207\u6362\uFF0C\u8BF7\u91CD\u65B0\u5BFC\u51FA\u3002");
          if (before.growth.dimension !== option.id) {
            await pause(1200);
            const changed = await import_plugins20.browser.eval(selectCrowdFeature(option.id, option.name, before), { timeoutMs: 25e3 });
            if (!changed) throw new GrowthError("\u4EBA\u7FA4\u7279\u5F81\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u5BFC\u51FA\u3002");
            const completed = normalizeOverview(await import_plugins20.browser.eval(MARKET_OVERVIEW_PROBE, { timeoutMs: 1e4 }));
            assertContext(completed, datasetKey);
            if (completed.growth?.kind === kind && completed.growth.dimension === option.id && completed.growth.rows.length) {
              confirmGrowth(growthKey(action.tabId, completed.documentId, datasetKey, kind, option.id), completed.growth.signature);
            }
            current = await waitForGrowth(action, datasetKey, kind, option.id);
          } else current = await waitForGrowth(action, datasetKey, kind, option.id);
          groups.push(current.data);
        }
        if (!groups.some((group) => group.rows.length)) throw new GrowthError("\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u4EBA\u7FA4\u589E\u957F\u673A\u4F1A\u6570\u636E\u3002");
      }
      (0, import_plugins20.updateActionStatus)({ phase: "running", progress: 85, message: `\u6B63\u5728\u6838\u5BF9${title4}\u2026` });
      const final = await read(action.tabId);
      assertContext(final, datasetKey);
      if (final.growth?.kind !== kind || !final.growth.aligned || final.growth.dimension !== current.data.dimension || final.growth.signature !== current.data.signature) throw new GrowthError("\u9875\u9762\u6570\u636E\u5DF2\u53D8\u5316\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\uFF0C\u8BF7\u91CD\u65B0\u5BFC\u51FA\u3002");
      const table2 = buildGrowthCsv(kind, final.dateRange, groups);
      table2.fileName = safeFilePart(table2.fileName, `${title4}.csv`);
      (0, import_plugins20.updateActionStatus)({ phase: "running", progress: 92, message: `\u6B63\u5728\u4FDD\u5B58${title4}\u2026` });
      const saved = await (0, import_plugins20.saveCSV)({
        path: `\u8FBE\u6469\u76D8/${safeFilePart(final.shopName, "\u5F53\u524D\u5E97\u94FA")}/\u5E02\u573A\u673A\u4F1A\u6D1E\u5BDF/${safeFilePart(final.category, "\u5F53\u524D\u7C7B\u76EE")}`,
        tables: [table2],
        resourceCacheMetadata: { kind: `dmp.market-opportunity.${kind}-growth.csv`, datasetKey }
      });
      if (!saved.ok || !saved.saved.length) throw new GrowthError(`${title4}\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002`);
      return {
        status: "done",
        runId,
        progress: 100,
        count: saved.saved.length,
        dataDir: saved.dataDir,
        outputFiles: saved.saved.map((file) => file.path),
        fileIds: saved.saved.map((file) => file.fileId),
        message: `${title4}\u5DF2\u5BFC\u51FA\u3002`
      };
    } catch (error) {
      import_plugins20.logger.warn("DMP growth export failed", { kind, error: error instanceof Error ? error.message : String(error) });
      return {
        status: "error",
        runId,
        errorCode: "DMP_GROWTH_EXPORT_FAILED",
        message: error instanceof GrowthError ? error.message : `${title4}\u5BFC\u51FA\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002`
      };
    }
  };
}

// packages/tx/dmp/market-opportunity/index.ts
var OVERVIEW_RESPONSE_PATTERN = "^https://(?:dmp\\.taobao\\.com|dmp\\.advgateway\\.taobao\\.com)/api/subdivide/market/overview(?:\\?|$)";
var GROWTH_RESPONSE_PATTERN = "^https://(?:dmp\\.taobao\\.com|dmp\\.advgateway\\.taobao\\.com)/api/subdivide/market/(item|crowd)/growth(?:\\?|$)";
var overviewObservations = [
  {
    id: "market-overview-response",
    mode: "network-response",
    lifecycle: "page",
    request: { urlRegex: OVERVIEW_RESPONSE_PATTERN, method: "POST" },
    captureBody: true
  },
  { id: "market-growth-response", mode: "network-response", lifecycle: "page", request: { urlRegex: GROWTH_RESPONSE_PATTERN, method: "POST" }, captureBody: true },
  { id: "market-overview-context", mode: "poll", lifecycle: "sidepanel", intervalMs: 1e3, runImmediately: true }
];
async function read2(context) {
  return Promise.race([
    context.eval(MARKET_OVERVIEW_PROBE),
    context.sleep(750).then(() => {
      throw new Error("Market overview probe timed out");
    })
  ]);
}
async function extract(context) {
  if (!matchesMarketOpportunity(context.url)) return null;
  let raw;
  try {
    raw = await read2(context);
  } catch {
    raw = { ok: false, url: context.url };
  }
  const model = currentOverview(raw, context.tabId);
  return model ? { data: model, viewModel: overviewViewModel(model) } : null;
}
var dmpMarketOpportunityPage = {
  id: "dmp:market-opportunity",
  match: (context) => matchesMarketOpportunity(context.url),
  actions: { [OVERVIEW_CAPABILITY]: exportMarketOverview, "dmp.marketOpportunity.exportItemGrowth": exportGrowth("item"), "dmp.marketOpportunity.exportCrowdGrowth": exportGrowth("crowd") },
  observations: () => overviewObservations,
  extract,
  async observe(context) {
    if (context.event.mode === "network-response" && context.observation.id === "market-growth-response") {
      const event2 = context.event;
      const match2 = new RegExp(GROWTH_RESPONSE_PATTERN).exec(event2.request.url);
      if (!matchesMarketOpportunity(context.url) || !match2 || event2.request.method !== "POST" || event2.response?.status !== 200 || !event2.bodyText || !event2.request.postData) return null;
      try {
        const request = record2(JSON.parse(event2.request.postData));
        const body = event2.base64Encoded ? new TextDecoder().decode(Uint8Array.from(atob(event2.bodyText), (char) => char.charCodeAt(0))) : event2.bodyText;
        const response = record2(JSON.parse(body));
        if (!Array.isArray(record2(response.data).rows)) return null;
        const raw = record2(await read2(context)), model = normalizeOverview(raw);
        if (!model || !model.documentId || !model.shopId || ["cateId", "periodType", "date"].some((key) => String(request[key] ?? "") !== model[key])) return null;
        const kind = match2[1], dimension = String(request[kind === "item" ? "propertyId" : "tagId"] ?? "");
        if (!dimension) return null;
        confirmGrowth(growthKey(context.tabId, model.documentId, model.datasetKey, kind, dimension), responseSignature(kind, response.data));
        return { data: model, viewModel: overviewViewModel(currentOverview(raw, context.tabId)) };
      } catch {
        return null;
      }
    }
    if (context.event.mode === "poll" && context.observation.id === "market-overview-context") return extract(context);
    if (context.event.mode !== "network-response" || context.observation.id !== "market-overview-response" || !matchesMarketOpportunity(context.url)) return null;
    const event = context.event;
    if (!new RegExp(OVERVIEW_RESPONSE_PATTERN).test(event.request.url) || event.request.method !== "POST" || event.response?.status !== 200 || !event.bodyText || !event.request.postData) return null;
    try {
      const body = event.base64Encoded ? new TextDecoder().decode(Uint8Array.from(atob(event.bodyText), (char) => char.charCodeAt(0))) : event.bodyText;
      const response = record2(JSON.parse(body));
      const raw = record2(await read2(context));
      const model = normalizeOverview(raw);
      if (!model || model.state !== "ready") return null;
      const requestBody = event.request.postData.trim();
      const request = requestBody.startsWith("{") ? record2(JSON.parse(requestBody)) : Object.fromEntries(new URLSearchParams(requestBody));
      if (["cateId", "periodType", "date"].some((key) => String(request[key] ?? "") !== model[key])) return null;
      const data = overviewData(response.data);
      if (stableString(data) !== stableString(model.data)) return null;
      const observed = currentOverview({ ...raw, data }, context.tabId, true);
      return { data: observed, viewModel: overviewViewModel(observed) };
    } catch {
      return null;
    }
  }
};

// packages/tx/dmp/manifest.ts
var dmpPlatformManifest = {
  schemaVersion: 1,
  packageId: "dmp",
  displayName: "\u8FBE\u6469\u76D8",
  version: "0.0.21",
  clientVersion: {
    stable: "3.0.22",
    preview: "3.0.21"
  },
  platform: "dmp",
  sites: ["dmp"],
  pages: [
    { id: "dmp:universal-insight", path: "universal-insight/index", type: "report", docs: "docs/tx/dmp/universal-insight.md" },
    { id: "dmp:item-insight", path: "items/item-insight", type: "report", docs: "docs/tx/dmp/item-assets.md" },
    { id: "dmp:market-opportunity", path: "compete/market-opportunity", type: "report", docs: "docs/tx/dmp/market-opportunity.md" },
    {
      id: "dmp:category-insight",
      path: "items/pinxian/index",
      type: "report",
      docs: "docs/tx/dmp/FUNCTION_INVENTORY.md"
    },
    {
      id: "dmp:shop-insight",
      path: "items/shop-insight",
      type: "report",
      docs: "docs/tx/dmp/FUNCTION_INVENTORY.md"
    },
    {
      id: "dmp:home",
      path: "home-new/index",
      type: "report",
      docs: "docs/tx/dmp/FUNCTION_INVENTORY.md"
    },
    {
      id: "dmp:market-rank",
      path: "compete/market-rank",
      type: "report",
      docs: "docs/tx/dmp/FUNCTION_INVENTORY.md"
    },
    {
      id: "dmp:compete",
      path: "compete/compete-situation",
      type: "report",
      docs: "docs/tx/dmp/FUNCTION_INVENTORY.md"
    },
    {
      id: "dmp:compete-detect",
      path: "compete/compete-detect",
      type: "report",
      docs: "docs/tx/dmp/FUNCTION_INVENTORY.md"
    },
    {
      id: "dmp:growup-path",
      path: "items/growup-path",
      type: "report",
      docs: "docs/tx/dmp/FUNCTION_INVENTORY.md"
    },
    {
      id: "dmp:audience",
      path: "audience",
      type: "report",
      docs: "docs/tx/dmp/FUNCTION_INVENTORY.md"
    }
  ]
};

// packages/tx/dmp/navigation.ts
function page(url) {
  if (matches(url)) return "universal-insight";
  if (matchItemInsight(url)) return "item-insight";
  if (matchesMarketOpportunity(url)) return "market-opportunity";
  if (isDmpHomeUrl(url)) return "home";
  if (isDmpMarketRankUrl(url)) return "market-rank";
  if (isDmpCompeteDetectUrl(url)) return "compete-detect";
  if (isDmpCompeteUrl(url)) return "compete";
  if (isDmpGrowupPathUrl(url)) return "growup-path";
  if (isDmpShopInsightUrl(url)) return "shop-insight";
  if (isDmpCategoryInsightUrl(url)) return "category-insight";
  if (isDmpAudienceUrl(url)) return "audience";
  return null;
}
function resolveDmpNavigation(previousUrl, url) {
  const nextPage = page(url);
  if (!nextPage) return { openable: false };
  const previousPage = page(previousUrl);
  const previousRoute = parseDmpUrl(previousUrl)?.route;
  const nextRoute = parseDmpUrl(url)?.route;
  if (previousPage !== nextPage || previousRoute !== nextRoute) return { openable: true, action: "reload" };
  return { openable: true, action: previousUrl === url ? "keep" : "update" };
}

// packages/tx/dmp/shop-insight/action-handler.ts
var import_plugins22 = require("@dabi/plugins");

// packages/tx/dmp/shop-insight/markdown.ts
function numeric5(value, fractionDigits = 0) {
  if (value === null || value === void 0 || value === "") return "\u2014";
  const number2 = typeof value === "number" ? value : Number(String(value).replace(/,/g, ""));
  if (!Number.isFinite(number2)) return String(value);
  return number2.toLocaleString("zh-CN", { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits });
}
function percent2(value, fractionDigits, sign = false) {
  if (value === null || value === void 0 || value === "") return "\u2014";
  const number2 = Number(value);
  if (!Number.isFinite(number2)) return "\u2014";
  const raw = (number2 * 100).toFixed(fractionDigits);
  const fixed2 = sign ? raw.replace(/\.0+$/, "") : raw;
  return `${sign && number2 >= 0 ? "+" : ""}${fixed2}%`;
}
function cell2(value) {
  return value.replace(/\|/g, "\\|").replace(/[\r\n]+/g, " ");
}
function currentValue2(context, spec) {
  return spec.valueType === "rate" ? percent2(context.data[spec.key], 2) : numeric5(context.data[spec.key]);
}
function peerValue(context, spec) {
  if (!context.showBenchmark || spec.hidePeer) return "\u2014";
  const generalized = spec.generalizedKey ? context.dataBenchmark[spec.generalizedKey] : void 0;
  if (generalized !== null && generalized !== void 0 && generalized !== "") return String(generalized);
  return spec.valueType === "rate" ? percent2(context.dataBenchmark[spec.key], 2) : numeric5(context.dataBenchmark[spec.key]);
}
function dmpShopInsightFileName(context) {
  const range = `${context.beginDate.replace(/-/g, "")}-${context.endDate.replace(/-/g, "")}`;
  return safeFilePart(`\u5E97\u94FA\u6982\u51B5_${range}`, "\u5E97\u94FA\u6982\u51B5");
}
function buildDmpShopInsightMarkdown(context) {
  const lines = [
    "# \u8FBE\u6469\u76D8\u5E97\u94FA\u6982\u51B5",
    "",
    `- \u5E97\u94FA\uFF1A${context.shopName || context.shopId}`,
    `- \u5206\u6790\u5468\u671F\uFF1A${context.beginDate} \u81F3 ${context.endDate}`,
    `- \u5BF9\u6BD4\u5468\u671F\uFF1A${context.peerBeginDate} \u81F3 ${context.peerEndDate}`,
    `- \u540C\u884C\u540C\u5C42\uFF1A${context.showBenchmark ? "\u5F00\u542F" : "\u5173\u95ED"}`,
    "",
    "## \u5168\u5E97\u7ECF\u8425\u8868\u73B0",
    "",
    "| \u6307\u6807 | \u5F53\u524D\u503C | \u73AF\u6BD4 | \u540C\u884C\u540C\u5C42 |",
    "| --- | ---: | ---: | ---: |",
    ...context.manageSpecs.map((spec) => `| ${cell2(spec.label)} | ${cell2(currentValue2(context, spec))} | ${percent2(context.data[`${spec.key}GrowthRate`], 0, true)} | ${cell2(peerValue(context, spec))} |`),
    "",
    "## \u8D27\u54C1\u7ED3\u6784",
    "",
    "| \u7C7B\u578B | \u6570\u91CF | GMV\u5360\u6BD4 |",
    "| --- | ---: | ---: |",
    ...context.structureSpecs.map((spec) => `| ${cell2(spec.label)} | ${numeric5(context.data[spec.key])} | ${percent2(context.data[spec.proportionKey], 2)} |`),
    "",
    "## \u9875\u9762\u7ED3\u8BBA",
    "",
    ...context.narratives.length ? context.narratives.map((item) => `- ${item}`) : ["- \u6682\u65E0\u9875\u9762\u7ED3\u8BBA"],
    ""
  ];
  return lines.join("\n");
}

// packages/tx/dmp/shop-insight/normalize.ts
var REQUIRED_MANAGE = ["itemCount", "gmv", "ipv", "paidCvr"];
var REQUIRED_STRUCTURE = ["newCount", "potentialCount", "hotCount", "tailCount"];
function finiteNumber5(value) {
  if (value == null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}
function positiveInteger3(value) {
  const parsed = finiteNumber5(value);
  return parsed == null || parsed < 1 ? 0 : Math.floor(parsed);
}
function nonNegativeInteger3(value) {
  const parsed = finiteNumber5(value);
  return parsed == null || parsed < 0 ? -1 : Math.floor(parsed);
}
function boolean2(value) {
  return value === true;
}
function stringList(value) {
  const scalar2 = (item) => {
    const source = record2(item);
    return Object.keys(source).length ? text(source.key || source.value || source.code || source.id || source.name) : text(item);
  };
  if (Array.isArray(value)) return value.map(scalar2).filter(Boolean);
  const single = scalar2(value);
  return single ? single.split(",").map(text).filter(Boolean) : [];
}
function itemListConditions(value) {
  const source = record2(value);
  return {
    bizCode: text(source.bizCode),
    type: text(source.type),
    endDate: text(source.endDate),
    period: text(source.period),
    beginDate: text(source.beginDate),
    peerBeginDate: text(source.peerBeginDate),
    peerEndDate: text(source.peerEndDate),
    benchmark: boolean2(source.benchmark),
    benchmarkId: text(source.benchmarkId),
    attributionMode: text(source.attributionMode),
    attributionScale: text(source.attributionScale),
    cate1Id: text(source.cate1Id),
    cate2Id: text(source.cate2Id),
    leafCateId: text(source.leafCateId),
    priceLevels: stringList(source.priceLevels),
    lifeStageCodes: stringList(source.lifeStageCodes),
    potentialLevels: stringList(source.potentialLevels),
    itemLabels: stringList(source.itemLabels),
    keyword: text(source.keyword),
    orderIndicator: text(source.orderIndicator),
    orderType: text(source.orderType),
    promotionFilterType: text(source.promotionFilterType),
    promotionId: text(source.promotionId),
    indicatorType: text(source.indicatorType),
    selectedInds: stringList(source.selectedInds)
  };
}
function itemListFilterLabels(value) {
  const source = record2(value);
  const label = (input) => {
    const values2 = Array.isArray(input) ? input.map(text) : [text(input)];
    return [...new Set(values2.filter(Boolean))].join("\u3001");
  };
  return {
    category: label(source.category),
    priceBand: label(source.priceBand),
    growthStage: label(source.growthStage),
    insightTag: label(source.insightTag)
  };
}
function itemIndicatorSpecs(value) {
  return array(value).map(record2).map((item) => ({
    key: text(item.key),
    name: text(item.name) || text(item.key),
    valueType: text(item.valueType),
    generalizedKey: text(item.generalizedKey),
    peerFlagBound: hasOwn(item, "peerFlagBound") ? boolean2(item.peerFlagBound) : hasOwn(item, "disablePeerValue"),
    disablePeerValue: boolean2(item.disablePeerValue)
  })).filter((item) => item.key);
}
function dateRange(dateCompare, endDate, period) {
  const match2 = dateCompare.match(/(\d{4}-\d{2}-\d{2})\s*至\s*(\d{4}-\d{2}-\d{2})\s*对比\s*(\d{4}-\d{2}-\d{2})\s*至\s*(\d{4}-\d{2}-\d{2})/);
  if (match2) return { beginDate: match2[1], endDate: match2[2], peerBeginDate: match2[3], peerEndDate: match2[4] };
  const days = Math.max(1, Number.parseInt(period, 10) || 1);
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(endDate) ? /* @__PURE__ */ new Date(`${endDate}T00:00:00Z`) : null;
  if (!parsed || Number.isNaN(parsed.getTime())) return { beginDate: "", endDate, peerBeginDate: "", peerEndDate: "" };
  const format = (offset) => new Date(parsed.getTime() + offset * 864e5).toISOString().slice(0, 10);
  return { beginDate: format(1 - days), endDate, peerBeginDate: format(1 - days * 2), peerEndDate: format(-days) };
}
function manageSpecs(value) {
  const specs = array(value).map(record2).map((item) => ({
    key: text(item.value),
    label: text(item.text),
    valueType: text(item.valueType) === "rate" ? "rate" : "num",
    generalizedKey: text(item.generalizedKey),
    hidePeer: item.hidePeer === true
  })).filter((item) => item.key && item.label);
  return specs.filter((item) => REQUIRED_MANAGE.includes(item.key));
}
function structureSpecs(value) {
  const specs = array(value).map(record2).map((item) => ({
    key: text(item.value),
    label: text(item.text),
    proportionKey: text(item.valuePropotion)
  })).filter((item) => item.key && item.label && item.proportionKey);
  return specs.filter((item) => REQUIRED_STRUCTURE.includes(item.key));
}
function hasOwn(source, key) {
  return Object.prototype.hasOwnProperty.call(source, key);
}
function normalizeDmpShopInsightProbe(value) {
  const raw = record2(value);
  if (text(raw.route) !== "/items/shop-insight") return null;
  const shop = record2(raw.shop);
  const overview = record2(raw.overview);
  const metrics2 = record2(raw.metrics);
  const strategy = record2(raw.strategy);
  const categoryRaw = record2(raw.category);
  const itemListRaw = record2(raw.itemList);
  const categoryPager = record2(categoryRaw.pager);
  const data = record2(metrics2.data);
  const dataBenchmark = record2(metrics2.dataBenchmark);
  const period = text(overview.period);
  const endDate = text(overview.endDate);
  const dateCompare = text(overview.dateCompare);
  const ranges = dateRange(dateCompare, endDate, period);
  const manage = manageSpecs(overview.manageSpecs);
  const structure = structureSpecs(overview.structureSpecs);
  const narratives = array(strategy.texts).map(text).filter(Boolean);
  const shopId = text(shop.shopId);
  const shopName = text(shop.shopName);
  const showBenchmark = boolean2(overview.showBenchmark);
  const noStrategys = boolean2(overview.noStrategys);
  const documentReady = text(raw.documentReadyState) === "complete";
  const categoryToggleState = categoryRaw.toggleState === "expanded" || categoryRaw.toggleState === "collapsed" ? categoryRaw.toggleState : "unknown";
  const category = {
    found: boolean2(categoryRaw.found),
    listBound: boolean2(categoryRaw.listBound),
    pagerBound: boolean2(categoryRaw.pagerBound),
    toggleState: categoryToggleState,
    view: text(categoryRaw.view),
    endDate: text(categoryRaw.endDate),
    period: text(categoryRaw.period),
    page: positiveInteger3(categoryRaw.page),
    pageSize: positiveInteger3(categoryRaw.pageSize),
    total: nonNegativeInteger3(categoryPager.total),
    orderIndicator: text(categoryRaw.orderIndicator),
    orderType: text(categoryRaw.orderType),
    bizCode: text(categoryRaw.bizCode),
    selectedInds: array(categoryRaw.selectedInds).map(text).filter(Boolean),
    list: array(categoryRaw.list).map(record2)
  };
  const itemConditions = itemListConditions(itemListRaw.conditions);
  const indicatorSpecs = itemIndicatorSpecs(itemListRaw.indicatorSpecs);
  const itemListView = text(itemListRaw.view);
  const itemList = {
    found: boolean2(itemListRaw.found),
    activeTabType: text(itemListRaw.activeTabType),
    view: itemListView,
    conditions: itemConditions,
    filterLabels: itemListFilterLabels(itemListRaw.filterLabels),
    indicatorSpecs
  };
  const probeFailed = raw.ok === false;
  const metricsReady = boolean2(metrics2.found) && !boolean2(metrics2.loading) && manage.length === REQUIRED_MANAGE.length && structure.length === REQUIRED_STRUCTURE.length && REQUIRED_MANAGE.every((key) => hasOwn(data, key)) && REQUIRED_STRUCTURE.every((key) => hasOwn(data, key));
  const strategyReady = noStrategys || boolean2(strategy.found) && boolean2(strategy.bound);
  const identityReady = Boolean(shopId && period && endDate);
  const state = probeFailed ? "error" : documentReady && metricsReady && strategyReady && identityReady ? "ready" : "loading";
  const unavailableReason = probeFailed ? text(raw.error) || "\u9875\u9762\u6570\u636E\u8BFB\u53D6\u5931\u8D25" : state === "loading" ? "\u5E97\u94FA\u6982\u51B5\u4ECD\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019" : "";
  const datasetKey = `dmp.shop-insight:/items/shop-insight:${shopId || "pending"}:${period || "pending"}:${endDate || "pending"}:${showBenchmark ? "benchmark" : "current"}`;
  const dataSignature = stableString({
    datasetKey,
    manageSpecs: manage,
    structureSpecs: structure,
    data,
    dataBenchmark: showBenchmark ? dataBenchmark : {},
    narratives,
    noStrategys
  });
  return {
    kind: "shop-insight",
    url: text(raw.url),
    title: text(raw.title),
    route: "/items/shop-insight",
    state,
    unavailableReason,
    shopId,
    shopName,
    period,
    ...ranges,
    dateCompare,
    showBenchmark,
    noStrategys,
    manageSpecs: manage,
    structureSpecs: structure,
    data,
    dataBenchmark,
    narratives,
    category,
    itemList,
    datasetKey,
    dataSignature
  };
}

// packages/tx/dmp/shop-insight/probe.ts
var DMP_SHOP_INSIGHT_PROBE_JS = `(function(){
  function route(){var raw=String(location.hash||'').replace(/^#!/,'').replace(/^#/,'');return (raw.split('?')[0]||'/').replace(/\\/+$/,'')||'/';}
  function hashQuery(){try{var raw=String(location.hash||'').replace(/^#!/,'').replace(/^#/,'');var query=raw.indexOf('?')>=0?raw.slice(raw.indexOf('?')+1):'';var params=new URLSearchParams(query);return {view:params.get('view')||'',type:params.get('type')||'',pageSize:params.get('pageSize')||'',orderIndicator:params.get('orderIndicator')||'',orderType:params.get('orderType')||''};}catch(_){return {};}}
  function clone(value){try{return JSON.parse(JSON.stringify(value));}catch(_){return null;}}
  function all(){try{var cache=(window.seajs&&window.seajs.cache)||{};var key=Object.keys(cache).find(function(item){return /magix\\.js(?:\\?|$)/.test(item);});var magix=key&&cache[key]&&cache[key].exports;return magix&&magix.Vframe&&magix.Vframe.all?(magix.Vframe.all()||{}):{};}catch(_){return {};}}
  function state(vf){return (vf&&vf.$v&&vf.$v.updater&&vf.$v.updater.$d)||{};}
  function merge(base,override){var out={};Object.keys(base||{}).forEach(function(key){out[key]=base[key];});Object.keys(override||{}).forEach(function(key){if(override[key]!==undefined)out[key]=override[key];});return out;}
  function parentId(vf){return String(vf&&(vf.pId||vf.$pId||'')||'');}
  function under(frames,id,ancestor){var current=id;for(var depth=0;current&&depth<16;depth+=1){if(current===ancestor)return true;current=parentId(frames[current]);}return false;}
  function frameByPath(frames,pattern,ancestor){var ids=Object.keys(frames);for(var index=0;index<ids.length;index+=1){var id=ids[index];var vf=frames[id];if(pattern.test(String(vf&&vf.path||''))&&(!ancestor||under(frames,id,ancestor)))return {id:id,vf:vf};}return null;}
  function framesByPath(frames,pattern){var out=[];Object.keys(frames).forEach(function(id){var vf=frames[id];if(pattern.test(String(vf&&vf.path||'')))out.push({id:id,vf:vf});});return out;}
  function itemServiceBound(frame){try{var view=frame&&frame.vf&&frame.vf.$v;var source=view&&typeof view.getData==='function'?Function.prototype.toString.call(view.getData):'';return source.indexOf('dmp-advgateway_api_goods_shop_item_list_get')>=0&&source.indexOf('pageSize')>=0;}catch(_){return false;}}
  function itemFrame(frames){var candidates=framesByPath(frames,/dmp-new\\/views\\/pages\\/items\\/overview-new\\/item-list\\/index(?:\\?|$)/);Object.keys(frames).forEach(function(id){var frame={id:id,vf:frames[id]};if(itemServiceBound(frame)&&!candidates.some(function(item){return item.id===id;}))candidates.push(frame);});var best=null;candidates.forEach(function(frame){var current=state(frame.vf);var score=(itemServiceBound(frame)?100:0)+(Array.isArray(current.list)?20:0)+(current.pager&&typeof current.pager==='object'?20:0);if(!best||score>best.score)best={score:score,frame:frame};});return best&&best.frame;}
  function itemParentFrame(frames,item,overview){var candidates=framesByPath(frames,/dmp-new\\/views\\/pages\\/items\\/overview-new\\/item-list(?:\\?|$)/);var best=null;candidates.forEach(function(frame){var current=state(frame.vf);var score=(item&&under(frames,item.id,frame.id)?100:0)+(overview&&under(frames,frame.id,overview.id)?50:0)+(stringList(current.selectedInds).length?10:0);if(!best||score>best.score)best={score:score,frame:frame};});return best&&best.frame;}
  function overviewFrame(frames,item){var candidates=framesByPath(frames,/dmp-new\\/views\\/pages\\/items\\/overview-new\\/index(?:\\?|$)/);var best=null;candidates.forEach(function(frame){var current=state(frame.vf);var score=(item&&under(frames,item.id,frame.id)?100:0)+(Array.isArray(current.INDS_MANAGE_DMP)?10:0)+(Array.isArray(current.INDS_ITEM_STRUCTURE)?10:0);if(!best||score>best.score)best={score:score,frame:frame};});return best&&best.frame;}
  function categoryToggleState(){try{var nodes=document.querySelectorAll('[mx-click],[mx-tap],button,a,[role="button"]');var collapsed=false;for(var index=0;index<nodes.length;index+=1){var value=String(nodes[index].innerText||nodes[index].textContent||'').replace(/\\s+/g,' ').trim();if(value==='\u6536\u8D77\u54C1\u7C7B\u8BE6\u60C5')return 'expanded';if(value==='\u5C55\u5F00\u54C1\u7C7B\u8BE6\u60C5')collapsed=true;}return collapsed?'collapsed':'unknown';}catch(_){return 'unknown';}}
  function controlLabels(node){if(!node)return [];var tags=Array.prototype.slice.call(node.querySelectorAll('.mx-trigger-tag .ellipsis')).map(function(item){return String(item.innerText||item.textContent||'').replace(/\\s+/g,' ').trim();}).filter(Boolean);if(tags.length)return tags;var label=node.querySelector('.mx-trigger-label');var value=String(label&&(label.innerText||label.textContent)||'').replace(/\\s+/g,' ').trim();return value?[value]:[];}
  function boundControl(root,value){return root&&root.querySelector('[mxv="'+value+'"]');}
  function itemFilterLabels(parent,item){var empty={category:[],priceBand:[],growthStage:[],insightTag:[]};try{var roots=[];[item,parent].forEach(function(frame){var root=frame&&document.getElementById(frame.id);if(root&&roots.indexOf(root)<0)roots.push(root);});Array.prototype.slice.call(document.querySelectorAll('[mx-view*="dmp-new/views/pages/items/overview-new/item-list/index"]')).forEach(function(root){if(roots.indexOf(root)<0)roots.push(root);});var root=roots.find(function(candidate){return boundControl(candidate,'cateId,cates')&&boundControl(candidate,'priceLevels,pricesRange')&&boundControl(candidate,'lifeStageCodes,LIFE_STAGE_CODE')&&(boundControl(candidate,'itemLabels,labelList')||boundControl(candidate,'itemLabels,ITEM_LABELS'));});if(!root)return empty;return {category:controlLabels(boundControl(root,'cateId,cates')),priceBand:controlLabels(boundControl(root,'priceLevels,pricesRange')),growthStage:controlLabels(boundControl(root,'lifeStageCodes,LIFE_STAGE_CODE')),insightTag:controlLabels(boundControl(root,'itemLabels,labelList')||boundControl(root,'itemLabels,ITEM_LABELS'))};}catch(_){return empty;}}
  function has(source,key){return Boolean(source)&&Object.prototype.hasOwnProperty.call(source,key);}
  function pick(source,keys){var out={};source=source||{};keys.forEach(function(key){var value=source[key];if(value==null||typeof value==='string'||typeof value==='number'||typeof value==='boolean')out[key]=value;});return out;}
  function scalar(value){return value==null?'':String(value).replace(/\\s+/g,' ').trim();}
  function listScalar(value){if(value&&typeof value==='object'&&!Array.isArray(value))return scalar(value.key||value.value||value.code||value.id||value.name);return scalar(value);}
  function stringList(value){if(Array.isArray(value))return value.map(listScalar).filter(Boolean);var single=listScalar(value);return single?single.split(',').map(scalar).filter(Boolean):[];}
  function mergedItemState(parent,child){var out=merge(parent,child);if(!stringList(out.selectedInds).length&&stringList(parent&&parent.selectedInds).length)out.selectedInds=parent.selectedInds;return out;}
  function specs(source){return Array.isArray(source)?source.map(function(item){item=item||{};return {text:String(item.text||''),value:String(item.value||''),valueType:String(item.valueType||''),generalizedKey:String(item.generalizedKey||''),valuePropotion:String(item.valuePropotion||''),hidePeer:item.hidePeer===true};}).filter(function(item){return item.text&&item.value;}):[];}
  function itemConditions(source,overview){source=source||{};overview=overview||{};return {
    bizCode:scalar(source.bizCode),type:scalar(source.type),endDate:scalar(source.endDate||overview.endDate),period:scalar(source.period==null?overview.period:source.period),beginDate:scalar(source.beginDate),peerBeginDate:scalar(source.peerBeginDate),peerEndDate:scalar(source.peerEndDate),
    benchmark:source.benchmark===true,benchmarkId:scalar(source.benchmarkId),attributionMode:scalar(source.attributionMode),attributionScale:scalar(source.attributionScale),
    cate1Id:scalar(source.cate1Id),cate2Id:scalar(source.cate2Id),leafCateId:scalar(source.leafCateId),priceLevels:stringList(source.priceLevels),lifeStageCodes:stringList(source.lifeStageCodes),potentialLevels:stringList(source.potentialLevels),itemLabels:stringList(source.itemLabels),keyword:scalar(source.keyword),
    orderIndicator:scalar(source.orderIndicator),orderType:scalar(source.orderType),promotionFilterType:scalar(source.promotionFilterType),promotionId:scalar(source.promotionId),indicatorType:scalar(source.indicatorType),selectedInds:stringList(source.selectedInds)
  };}
  function firstIndicatorArray(){for(var index=0;index<arguments.length;index+=1){var value=arguments[index];if(Array.isArray(value)&&value.some(function(item){return item&&typeof item==='object'&&(item.key||item.value);} ))return value;}return [];}
  function itemIndicatorSpecs(source){return Array.isArray(source)?source.map(function(item){item=item||{};return {key:scalar(item.key||item.value),name:scalar(item.name||item.text||item.key||item.value),valueType:scalar(item.valueType),generalizedKey:scalar(item.generalizedKey),peerFlagBound:has(item,'disablePeerValue'),disablePeerValue:item.disablePeerValue===true};}).filter(function(item){return item.key;}):[];}
  function strategyTexts(source){var out=[];(Array.isArray(source)?source:[]).forEach(function(item){var action=item&&item.actionData||{};var moduleValues=action.moduleValuesData||{};var data=moduleValues.data||{};(Array.isArray(data.list)?data.list:[]).forEach(function(row){var value=String(row&&row.text||'').replace(/\\s+/g,' ').trim();if(value&&out.indexOf(value)<0)out.push(value);});});return out;}
  try{
    var frames=all();
    var itemList=itemFrame(frames);
    var itemListParent=itemParentFrame(frames,itemList,null);
    var overview=overviewFrame(frames,itemListParent||itemList);
    itemListParent=itemParentFrame(frames,itemList,overview);
    var overviewState=state(overview&&overview.vf);
    var metrics=frameByPath(frames,/dmp-new\\/views\\/pages\\/items\\/overview-new\\/inds(?:\\?|$)/,overview&&overview.id);
    var metricsState=state(metrics&&metrics.vf);
    var strategy=frameByPath(frames,/dmp-new\\/views\\/common-module\\/strategy(?:\\?|$)/,overview&&overview.id);
    var output=frameByPath(frames,/strategy-center\\/views\\/pages\\/output\\/index(?:\\?|$)/,strategy&&strategy.id);
    var outputState=state(output&&output.vf);
    var category=frameByPath(frames,/dmp-new\\/views\\/pages\\/items\\/pinxian\\/leaf-cate(?:\\?|$)/);
    var categoryState=state(category&&category.vf);
    var categoryParent=frameByPath(frames,/dmp-new\\/views\\/pages\\/items\\/overview-new\\/pinlei(?:\\?|$)/,overview&&overview.id);
    var categoryConditions=category?categoryState:state(categoryParent&&categoryParent.vf);
    var itemListParentState=state(itemListParent&&itemListParent.vf);
    var itemListChildState=state(itemList&&itemList.vf);
    var itemListState=mergedItemState(itemListParentState,itemListChildState);
    var categoryQuery=hashQuery();
    var main=state(frames.main_app);var loginUser=(main&&main.user&&main.user.loginUser)||{};
    var manage=specs(overviewState.INDS_MANAGE_DMP);
    var structure=specs(overviewState.INDS_ITEM_STRUCTURE);
    var keys=[];manage.forEach(function(item){keys.push(item.value,item.value+'GrowthRate',item.generalizedKey);});structure.forEach(function(item){keys.push(item.value,item.valuePropotion);});
    var categoryRowKeys=['cateId','cateName','shopCateGmv','shopCateGmvGrowthRate','shopCatePortion','itemCount','itemCountGrowthRate','charge','chargeGrowthRate','chargePortion','cateVsIndustry','marketPctRank','shopPctRank','score'];
    var categoryRows=Array.isArray(categoryState.list)?categoryState.list.map(function(row){return pick(row,categoryRowKeys);}):[];
    var strategyBound=Boolean(output)&&Array.isArray(outputState.strategyList);
    return {
      ok:true,url:location.href,title:document.title,route:route(),documentReadyState:String(document.readyState||''),
      shop:{shopId:loginUser.shopId||'',shopName:loginUser.nickname||loginUser.shopName||''},
      overview:{found:Boolean(overview),endDate:overviewState.endDate||'',period:overviewState.period||'',dateCompare:overviewState.dateCompare||'',showBenchmark:overviewState.showBenchmark===true,noStrategys:overviewState.noStrategys===true,manageSpecs:manage,structureSpecs:structure},
      metrics:{found:Boolean(metrics),loading:metricsState.loading===true,data:pick(metricsState.data,keys),dataBenchmark:pick(metricsState.dataBenchmark,keys)},
      strategy:{found:Boolean(strategy),bound:strategyBound,texts:strategyTexts(outputState.strategyList)},
      category:{
        found:Boolean(category),
        listBound:has(categoryState,'list')&&Array.isArray(categoryState.list),
        pagerBound:has(categoryState,'pager')&&categoryState.pager&&typeof categoryState.pager==='object',
        toggleState:categoryToggleState(),
        view:category&&category.vf?String(category.vf.path||'').split('?')[0]:(categoryQuery.view==='leaf-cate'?'dmp-new/views/pages/items/pinxian/leaf-cate':''),
        endDate:categoryConditions.endDate||overviewState.endDate||'',
        period:categoryConditions.period==null?overviewState.period:categoryConditions.period,
        page:categoryState.page==null?'':categoryState.page,
        pageSize:categoryState.pageSize==null?(categoryState.PAGE_SIZE==null?categoryQuery.pageSize:categoryState.PAGE_SIZE):categoryState.pageSize,
        orderIndicator:categoryState.orderIndicator||categoryQuery.orderIndicator||'',
        orderType:categoryState.orderType||categoryQuery.orderType||'',
        bizCode:categoryConditions.bizCode||'',
        selectedInds:Array.isArray(categoryState.selectedInds)?clone(categoryState.selectedInds):[],
        list:categoryRows,
        pager:pick(categoryState.pager,['total'])
      },
      itemList:{found:Boolean(itemList),activeTabType:categoryQuery.type||'',view:itemList&&itemList.vf?String(itemList.vf.path||'').split('?')[0]:'',conditions:itemConditions(itemListState,overviewState),filterLabels:itemFilterLabels(itemListParent,itemList),indicatorSpecs:itemIndicatorSpecs(firstIndicatorArray(itemListChildState.indicators,itemListChildState.inds,itemListChildState.indicatorList,itemListChildState.indicatorSpecs,itemListParentState.indicators,itemListParentState.inds,itemListParentState.indicatorList,itemListParentState.indicatorSpecs))}
    };
  }catch(error){return {ok:false,url:location.href,title:document.title,route:route(),documentReadyState:String(document.readyState||''),error:error&&error.message?error.message:String(error)};}
})()`;

// packages/tx/dmp/shop-insight/category.ts
var DMP_SHOP_INSIGHT_CATEGORY_VIEW = "dmp-new/views/pages/items/pinxian/leaf-cate";
var DMP_SHOP_INSIGHT_CATEGORY_INTER_PAGE_WAIT_MIN_MS = 800;
var DMP_SHOP_INSIGHT_CATEGORY_INTER_PAGE_WAIT_MAX_MS = 2e3;
function finiteNumber6(value) {
  if (value == null || value === "") return null;
  const parsed = numberValue(value, Number.NaN);
  return Number.isFinite(parsed) ? parsed : null;
}
function grouped4(value, digits) {
  const parsed = finiteNumber6(value);
  if (parsed == null) return "\u2014";
  const negative = parsed < 0;
  const [integer, decimals] = Math.abs(parsed).toFixed(digits).split(".");
  const formatted = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${negative ? "-" : ""}${formatted}${decimals == null ? "" : `.${decimals}`}`;
}
function rate4(value, digits, signed) {
  const parsed = finiteNumber6(value);
  if (parsed == null) return "\u2014";
  const percentage = parsed * 100;
  return `${signed && percentage > 0 ? "+" : ""}${percentage.toFixed(digits)}%`;
}
function original4(value) {
  return text(value) || "\u2014";
}
function score3(value) {
  const parsed = finiteNumber6(value);
  return parsed == null ? "\u2014" : `${Number((parsed / 2).toFixed(2))}/5\u661F`;
}
function dmpShopInsightCategoryResourceKey(context) {
  const category = context.category;
  return stableString({
    shopDatasetKey: context.datasetKey,
    view: category.view || DMP_SHOP_INSIGHT_CATEGORY_VIEW,
    pageSize: category.pageSize || 5,
    orderIndicator: category.orderIndicator,
    orderType: category.orderType
  });
}
function dmpShopInsightCategoryRowIdentity(row3) {
  const cateId = text(row3.cateId);
  return cateId ? `id:${cateId}` : `name:${text(row3.cateName)}`;
}
function nextDmpShopInsightCategoryWaitMs(used, random = Math.random) {
  const range = DMP_SHOP_INSIGHT_CATEGORY_INTER_PAGE_WAIT_MAX_MS - DMP_SHOP_INSIGHT_CATEGORY_INTER_PAGE_WAIT_MIN_MS + 1;
  if (used.size >= range) throw new Error("\u7C7B\u76EE\u6570\u636E\u8865\u9875\u7B49\u5F85\u65F6\u957F\u5DF2\u7528\u5C3D");
  for (let attempt = 0; attempt < 16; attempt += 1) {
    const sampled = Math.min(Math.max(random(), 0), 1 - Number.EPSILON);
    const waitMs = DMP_SHOP_INSIGHT_CATEGORY_INTER_PAGE_WAIT_MIN_MS + Math.floor(sampled * range);
    if (!used.has(waitMs)) {
      used.add(waitMs);
      return waitMs;
    }
  }
  for (let waitMs = DMP_SHOP_INSIGHT_CATEGORY_INTER_PAGE_WAIT_MIN_MS; waitMs <= DMP_SHOP_INSIGHT_CATEGORY_INTER_PAGE_WAIT_MAX_MS; waitMs += 1) {
    if (!used.has(waitMs)) {
      used.add(waitMs);
      return waitMs;
    }
  }
  throw new Error("\u7C7B\u76EE\u6570\u636E\u8865\u9875\u7B49\u5F85\u65F6\u957F\u5DF2\u7528\u5C3D");
}
var CATEGORY_COLUMNS = [
  { key: "cateName", header: "\u53F6\u5B50\u7C7B\u76EE\u540D\u79F0", format: "text" },
  { key: "shopCateGmv", header: "\u652F\u4ED8\u91D1\u989D", format: "text" },
  { key: "shopCateGmvGrowthRate", header: "\u652F\u4ED8\u91D1\u989D\u73AF\u6BD4", format: "text" },
  { key: "shopCatePortion", header: "\u652F\u4ED8\u91D1\u989D\u5360\u6BD4", format: "text" },
  { key: "itemCount", header: "\u5546\u54C1\u6570", format: "text" },
  { key: "itemCountGrowthRate", header: "\u5546\u54C1\u6570\u73AF\u6BD4", format: "text" },
  { key: "charge", header: "\u8425\u9500\u63A8\u5E7F\u6D88\u8017", format: "text" },
  { key: "chargeGrowthRate", header: "\u8425\u9500\u63A8\u5E7F\u6D88\u8017\u73AF\u6BD4", format: "text" },
  { key: "chargePortion", header: "\u8425\u9500\u63A8\u5E7F\u6D88\u8017\u5360\u6BD4", format: "text" },
  { key: "cateVsIndustry", header: "\u5E02\u573A\u589E\u901F", format: "text" },
  { key: "marketPctRank", header: "\u5934\u90E8\u5E97\u94FA\u96C6\u4E2D\u5EA6", format: "text" },
  { key: "shopPctRank", header: "\u5E02\u573A\u5360\u6709\u7387", format: "text" },
  { key: "score", header: "\u673A\u4F1A\u6F5C\u529B", format: "text" }
];
function rowCells3(row3) {
  return {
    cateName: original4(row3.cateName),
    shopCateGmv: grouped4(row3.shopCateGmv, 2),
    shopCateGmvGrowthRate: rate4(row3.shopCateGmvGrowthRate, 0, true),
    shopCatePortion: rate4(row3.shopCatePortion, 2, false),
    itemCount: grouped4(row3.itemCount, 0),
    itemCountGrowthRate: rate4(row3.itemCountGrowthRate, 0, true),
    charge: grouped4(row3.charge, 2),
    chargeGrowthRate: rate4(row3.chargeGrowthRate, 0, true),
    chargePortion: rate4(row3.chargePortion, 2, false),
    cateVsIndustry: original4(row3.cateVsIndustry),
    marketPctRank: original4(row3.marketPctRank),
    shopPctRank: original4(row3.shopPctRank),
    score: score3(row3.score)
  };
}
function dmpShopInsightCategoryFileName(context) {
  const range = `${context.beginDate.replace(/-/g, "")}-${context.endDate.replace(/-/g, "")}`;
  return safeFilePart(`\u7C7B\u76EE\u6570\u636E_${range}`, "\u7C7B\u76EE\u6570\u636E");
}
function buildDmpShopInsightCategoryCsv(context, rows) {
  const metadataRows = [
    ["\u5E97\u94FA", context.shopName || "\u5F53\u524D\u5E97\u94FA"],
    ["\u6570\u636E\u5468\u671F", `${context.beginDate} \u81F3 ${context.endDate}`],
    ["\u5468\u671F\u7EF4\u5EA6", `\u8FD1${context.period}\u5929`],
    ["\u5BF9\u6BD4\u5468\u671F", context.peerBeginDate && context.peerEndDate ? `${context.peerBeginDate} \u81F3 ${context.peerEndDate}` : "\u2014"],
    ["\u6570\u636E\u6761\u6570", String(rows.length)]
  ];
  const matrix = [
    ...metadataRows,
    [],
    CATEGORY_COLUMNS.map((column) => column.header),
    ...rows.map((row3) => {
      const cells = rowCells3(record2(row3));
      return CATEGORY_COLUMNS.map((column) => cells[column.key] || "");
    })
  ];
  const columns = CATEGORY_COLUMNS.map((_, index) => ({
    key: `c${index}`,
    header: matrix[0]?.[index] || "",
    format: "text"
  }));
  return {
    fileName: dmpShopInsightCategoryFileName(context),
    columns,
    rows: matrix.slice(1).map((line) => Object.fromEntries(
      columns.map((column, index) => [column.key, line[index] || ""])
    ))
  };
}

// packages/tx/dmp/shop-insight/item-list.ts
var import_plugins21 = require("@dabi/plugins");
var DMP_SHOP_INSIGHT_ITEM_LIST_PAGE_SIZE = 100;
var DMP_SHOP_INSIGHT_ITEM_LIST_DIRECT_READ_LIMIT = 10;
var DMP_SHOP_INSIGHT_ITEM_LIST_PAGE_TIMEOUT_MS = 3e4;
var DMP_SHOP_INSIGHT_ITEM_LIST_EVAL_TIMEOUT_MS = 7e4;
var DMP_SHOP_INSIGHT_ITEM_LIST_INTER_PAGE_WAIT_MIN_MS = 8e3;
var DMP_SHOP_INSIGHT_ITEM_LIST_INTER_PAGE_WAIT_MAX_MS = 12e3;
var DMP_SHOP_INSIGHT_ITEM_LIST_RETRY_WAIT_MIN_MS = 3e3;
var DMP_SHOP_INSIGHT_ITEM_LIST_RETRY_WAIT_MAX_MS = 5e3;
var DMP_SHOP_INSIGHT_ITEM_LIST_PROGRESS_TICK_MS = 1e3;
var DMP_SHOP_INSIGHT_ITEM_LIST_PROGRESS_ROWS_PER_TICK = 10;
function scalarList(value) {
  const scalar2 = (item) => {
    const source = record2(item);
    return Object.keys(source).length ? text(source.key || source.value || source.code || source.id || source.name) : text(item);
  };
  if (Array.isArray(value)) return value.map(scalar2).filter(Boolean);
  const single = scalar2(value);
  return single ? single.split(",").map(text).filter(Boolean) : [];
}
function normalizeDmpShopInsightItemListConditions(value) {
  const source = record2(value);
  return {
    bizCode: text(source.bizCode),
    type: text(source.type),
    endDate: text(source.endDate),
    period: text(source.period),
    beginDate: text(source.beginDate),
    peerBeginDate: text(source.peerBeginDate),
    peerEndDate: text(source.peerEndDate),
    benchmark: source.benchmark === true,
    benchmarkId: text(source.benchmarkId),
    attributionMode: text(source.attributionMode),
    attributionScale: text(source.attributionScale),
    cate1Id: text(source.cate1Id),
    cate2Id: text(source.cate2Id),
    leafCateId: text(source.leafCateId),
    priceLevels: scalarList(source.priceLevels),
    lifeStageCodes: scalarList(source.lifeStageCodes),
    potentialLevels: scalarList(source.potentialLevels),
    itemLabels: scalarList(source.itemLabels),
    keyword: text(source.keyword),
    orderIndicator: text(source.orderIndicator),
    orderType: text(source.orderType),
    promotionFilterType: text(source.promotionFilterType),
    promotionId: text(source.promotionId),
    indicatorType: text(source.indicatorType),
    selectedInds: scalarList(source.selectedInds)
  };
}
function dmpShopInsightItemListConditionKey(value) {
  return stableString(normalizeDmpShopInsightItemListConditions(value));
}
var KNOWN_INDICATOR_SPECS = {
  alipayAmt: { key: "alipayAmt", name: "\u652F\u4ED8\u91D1\u989D", valueType: "1", generalizedKey: "generalizedAlipayAmt", peerFlagBound: true, disablePeerValue: true },
  ipv: { key: "ipv", name: "IPV", valueType: "0", generalizedKey: "generalizedIpv", peerFlagBound: true, disablePeerValue: false },
  charge: { key: "charge", name: "\u8425\u9500\u63A8\u5E7F\u6D88\u8017", valueType: "1", generalizedKey: "", peerFlagBound: true, disablePeerValue: true },
  roi: { key: "roi", name: "\u8425\u9500\u63A8\u5E7FROI", valueType: "1", generalizedKey: "", peerFlagBound: true, disablePeerValue: true },
  colAndCartRatio: { key: "colAndCartRatio", name: "\u6536\u52A0\u7387", valueType: "2", generalizedKey: "generalizedColAndCartRatio", peerFlagBound: true, disablePeerValue: false },
  payRatio: { key: "payRatio", name: "\u652F\u4ED8\u8F6C\u5316\u7387", valueType: "2", generalizedKey: "generalizedPayRatio", peerFlagBound: true, disablePeerValue: false },
  rebuyRate: { key: "rebuyRate", name: "\u590D\u8D2D\u7387", valueType: "2", generalizedKey: "", peerFlagBound: true, disablePeerValue: true },
  rebuyUv: { key: "rebuyUv", name: "\u590D\u8D2D\u7528\u6237\u6570", valueType: "0", generalizedKey: "", peerFlagBound: true, disablePeerValue: true }
};
function rowIndicatorSpec(rows, key) {
  for (const row3 of rows) {
    if (!Array.isArray(row3.indicators)) continue;
    const source = record2(row3.indicators.find((value) => {
      const indicator = record2(value);
      return text(indicator.key || indicator.value || indicator.indicatorKey) === key;
    }));
    if (!Object.keys(source).length) continue;
    const name = text(source.name || source.text || source.label || source.indicatorName);
    const valueType = text(source.valueType);
    const hasPeerFlag = Object.prototype.hasOwnProperty.call(source, "disablePeerValue");
    if (!name && !valueType && !hasPeerFlag) continue;
    return {
      key,
      name: name || key,
      valueType,
      generalizedKey: text(source.generalizedKey),
      peerFlagBound: hasPeerFlag,
      disablePeerValue: source.disablePeerValue === true
    };
  }
  return null;
}
function selectedIndicatorSpecs(itemList, rows = []) {
  const specs = new Map(itemList.indicatorSpecs.map((spec) => [spec.key, spec]));
  return itemList.conditions.selectedInds.map((key) => {
    const bound = specs.get(key);
    const row3 = rowIndicatorSpec(rows, key);
    const known = KNOWN_INDICATOR_SPECS[key];
    const peerAuthority = [bound, row3, known].find((spec) => spec?.peerFlagBound);
    const pageSuppressesPeer = key === "alipayAmt";
    return {
      key,
      name: (bound?.name && bound.name !== key ? bound.name : "") || (row3?.name && row3.name !== key ? row3.name : "") || known?.name || key,
      valueType: bound?.valueType || row3?.valueType || known?.valueType || "",
      generalizedKey: bound?.generalizedKey || row3?.generalizedKey || known?.generalizedKey || "",
      peerFlagBound: pageSuppressesPeer || Boolean(peerAuthority),
      disablePeerValue: pageSuppressesPeer || (peerAuthority?.disablePeerValue ?? true)
    };
  });
}
function dmpShopInsightItemListResourceKey(context) {
  const { type: _tabType, ...conditions } = normalizeDmpShopInsightItemListConditions(
    context.itemList.conditions
  );
  return stableString({
    shopId: context.shopId,
    analysisPeriod: {
      beginDate: context.beginDate,
      endDate: context.endDate,
      period: context.period
    },
    comparisonPeriod: {
      beginDate: context.peerBeginDate,
      endDate: context.peerEndDate
    },
    // The exported resource always targets “全店单品列表”. Its request `type`
    // may follow the adjacent tab state, so it must not split the host cache
    // identity before and after the automatic tab switch.
    conditions
  });
}
function dmpShopInsightItemListFileName(context) {
  const range = (context.beginDate.replace(/-/g, "") || "unknown") + "-" + (context.endDate.replace(/-/g, "") || "unknown");
  return safeFilePart("\u5546\u54C1\u5217\u8868_\u5206\u6790" + range, "\u5546\u54C1\u5217\u8868");
}
function nextDmpShopInsightItemListWaitMs(random, minMs, maxMs) {
  const sampled = Math.min(Math.max(random(), 0), 1 - Number.EPSILON);
  return minMs + Math.floor(sampled * (maxMs - minMs + 1));
}
function createDmpShopInsightItemListProgress(total, report3 = (count, progress) => {
  (0, import_plugins21.updateActionStatus)({
    phase: "running",
    message: "\u6B63\u5728\u83B7\u53D6 " + count + "/" + total + " \u6761\u5546\u54C1\u6570\u636E\u3002",
    progress
  });
}) {
  let verifiedCount = 0;
  let displayedCount = 0;
  let timer;
  let stopped = false;
  let drainResolvers = [];
  const progressValue = () => Math.min(92, 8 + Math.round(
    displayedCount / Math.max(1, total) * 84
  ));
  const resolveDrains = () => {
    if (displayedCount < verifiedCount) return;
    const pending2 = drainResolvers;
    drainResolvers = [];
    pending2.forEach((resolve) => resolve());
  };
  const stopTimer = () => {
    if (timer == null) return;
    clearInterval(timer);
    timer = void 0;
  };
  const tick = () => {
    if (stopped) return;
    if (displayedCount < verifiedCount) {
      displayedCount = Math.min(
        verifiedCount,
        displayedCount + DMP_SHOP_INSIGHT_ITEM_LIST_PROGRESS_ROWS_PER_TICK
      );
      report3(displayedCount, progressValue());
    }
    if (displayedCount >= verifiedCount) {
      stopTimer();
      resolveDrains();
    }
  };
  const startTimer = () => {
    if (stopped || timer != null || displayedCount >= verifiedCount) return;
    timer = setInterval(tick, DMP_SHOP_INSIGHT_ITEM_LIST_PROGRESS_TICK_MS);
  };
  return {
    addVerified(count) {
      if (stopped || count <= 0) return;
      verifiedCount = Math.min(total, verifiedCount + Math.floor(count));
      startTimer();
    },
    async drain() {
      if (stopped || displayedCount >= verifiedCount) return;
      startTimer();
      await new Promise((resolve) => drainResolvers.push(resolve));
    },
    stop() {
      stopped = true;
      stopTimer();
      const pending2 = drainResolvers;
      drainResolvers = [];
      pending2.forEach((resolve) => resolve());
    },
    snapshot() {
      return { verifiedCount, displayedCount, progress: progressValue() };
    }
  };
}
function buildDmpShopInsightItemListPageScript(input) {
  const expected = JSON.stringify(input);
  return [
    "(async function(){",
    "function message(error){if(error&&typeof error==='object'){if(error.msg)return String(error.msg);if(error.message)return String(error.message);}return error==null?'\u5546\u54C1\u5217\u8868\u8BFB\u53D6\u5931\u8D25':String(error);}",
    "function scalar(value){return value==null?'':String(value).replace(/\\s+/g,' ').trim();}",
    "function listScalar(value){if(value&&typeof value==='object'&&!Array.isArray(value))return scalar(value.key||value.value||value.code||value.id||value.name);return scalar(value);}",
    "function list(value){if(Array.isArray(value))return value.map(listScalar).filter(Boolean);var single=listScalar(value);return single?single.split(',').map(scalar).filter(Boolean):[];}",
    "function stable(value){if(Array.isArray(value))return value.map(stable);if(!value||typeof value!=='object')return value;var out={};Object.keys(value).sort().forEach(function(key){if(value[key]!==undefined&&typeof value[key]!=='function')out[key]=stable(value[key]);});return out;}",
    "function stableString(value){try{return JSON.stringify(stable(value));}catch(_){return '';}}",
    "function magix(){try{var cache=(window.seajs&&window.seajs.cache)||{};var key=Object.keys(cache).find(function(item){return /magix\\.js(?:\\?|$)/.test(item);});return key&&cache[key]&&cache[key].exports;}catch(_){return null;}}",
    "function state(vf){return (vf&&vf.$v&&vf.$v.updater&&vf.$v.updater.$d)||{};}",
    "function parentId(vf){return String(vf&&(vf.pId||vf.$pId||'')||'');}",
    "function under(frames,id,ancestor){var current=id;for(var depth=0;current&&depth<16;depth+=1){if(current===ancestor)return true;current=parentId(frames[current]);}return false;}",
    "function byPath(frames,pattern){var out=[];Object.keys(frames).forEach(function(id){var vf=frames[id];if(pattern.test(String(vf&&vf.path||'')))out.push({id:id,vf:vf});});return out;}",
    "function conditions(source,overview){source=source||{};overview=overview||{};return {",
    "bizCode:scalar(source.bizCode),type:scalar(source.type),endDate:scalar(source.endDate||overview.endDate),period:scalar(source.period==null?overview.period:source.period),beginDate:scalar(source.beginDate),peerBeginDate:scalar(source.peerBeginDate),peerEndDate:scalar(source.peerEndDate),",
    "benchmark:source.benchmark===true,benchmarkId:scalar(source.benchmarkId),attributionMode:scalar(source.attributionMode),attributionScale:scalar(source.attributionScale),",
    "cate1Id:scalar(source.cate1Id),cate2Id:scalar(source.cate2Id),leafCateId:scalar(source.leafCateId),priceLevels:list(source.priceLevels),lifeStageCodes:list(source.lifeStageCodes),potentialLevels:list(source.potentialLevels),itemLabels:list(source.itemLabels),keyword:scalar(source.keyword),",
    "orderIndicator:scalar(source.orderIndicator),orderType:scalar(source.orderType),promotionFilterType:scalar(source.promotionFilterType),promotionId:scalar(source.promotionId),indicatorType:scalar(source.indicatorType),selectedInds:list(source.selectedInds)};}",
    "function merge(base,override){var out={};Object.keys(base||{}).forEach(function(key){out[key]=base[key];});Object.keys(override||{}).forEach(function(key){if(override[key]!==undefined)out[key]=override[key];});return out;}",
    "function mergedItemState(parent,child){var out=merge(parent,child);if(!list(out.selectedInds).length&&list(parent&&parent.selectedInds).length)out.selectedInds=parent.selectedInds;return out;}",
    "function finite(value,fallback){var parsed=Number(value);return Number.isFinite(parsed)?parsed:fallback;}",
    "function serviceBound(frame){try{var view=frame&&frame.vf&&frame.vf.$v;var source=view&&typeof view.getData==='function'?Function.prototype.toString.call(view.getData):'';return source.indexOf('dmp-advgateway_api_goods_shop_item_list_get')>=0&&source.indexOf('pageSize')>=0;}catch(_){return false;}}",
    "function rawRowId(row){if(!row)return null;var keys=['itemId','id','auctionId','numIid','item_id'];for(var index=0;index<keys.length;index+=1)if(row[keys[index]]!==undefined&&row[keys[index]]!==null&&row[keys[index]]!=='')return row[keys[index]];return null;}",
    "function rowId(row){return scalar(rawRowId(row));}",
    "function strategyFrames(frames,ancestor){return byPath(frames,/cross-club\\/views\\/pages\\/activityCenter\\/cube\\/index(?:\\?|$)/).filter(function(frame){return !ancestor||under(frames,frame.id,ancestor);});}",
    "function strategyValues(source,ownerIds){var values={};var recognized=0;function add(id,value){id=scalar(id);value=scalar(value);if(!id||!value)return;var current=values[id]||(values[id]=[]);if(current.indexOf(value)<0)current.push(value);}function cube(value){if(typeof value==='string')try{return JSON.parse(value);}catch(_){return null;}return value&&typeof value==='object'?value:null;}(Array.isArray(source)?source:[]).forEach(function(item){(Array.isArray(item&&item.templateData)?item.templateData:[]).forEach(function(template){var parsed=cube(template&&template.cubeData);var comps=parsed&&parsed.data&&parsed.data.compList;Object.keys(comps||{}).forEach(function(key){var ext=comps[key]&&comps[key].compExt||{};if(!Object.prototype.hasOwnProperty.call(ext,'text'))return;recognized+=1;(ownerIds||[]).forEach(function(id){add(id,ext.text);});});});});return {values:values,recognized:recognized};}",
    "function mergeValues(target,source){Object.keys(source||{}).forEach(function(id){var current=target[id]||(target[id]=[]);(source[id]||[]).forEach(function(value){if(current.indexOf(value)<0)current.push(value);});});return target;}",
    "function withStrategies(rows,values){return rows.map(function(row){row.__dabiDiagnosisStrategyTexts=(values&&values[rowId(row)])||[];return row;});}",
    "function visibleStrategies(frames,ancestor,rows){var expectedIds=rows.map(rowId).filter(Boolean);var seen={};var values={};strategyFrames(frames,ancestor).forEach(function(frame){var current=state(frame.vf);var frameIds=list(current.channelParams&&current.channelParams.itemIds).map(scalar).filter(Boolean);if(!frameIds.length)return;frameIds.forEach(function(id){seen[id]=seen[id]===true||Array.isArray(current.list);});if(Array.isArray(current.list))mergeValues(values,strategyValues(current.list,frameIds).values);});for(var index=0;index<expectedIds.length;index+=1)if(!seen[expectedIds[index]])return null;return values;}",
    "function requestStrategies(binding,rows){var seen={};var items=rows.map(function(row){return {raw:rawRowId(row),id:rowId(row)};}).filter(function(item){if(item.raw===null||!item.id||seen[item.id])return false;seen[item.id]=true;return true;});if(!items.length)return Promise.resolve({});var frame=strategyFrames(binding.frames,binding.item&&binding.item.id).find(function(candidate){return candidate.vf&&candidate.vf.$v&&typeof candidate.vf.$v.fetch==='function';});if(!frame)return Promise.reject(new Error('\u5546\u54C1\u8BCA\u65AD\u7B56\u7565\u7EC4\u4EF6\u5C1A\u672A\u52A0\u8F7D'));var view=frame.vf.$v;var current=state(frame.vf);var channelKey=scalar(current.channelKey);var bizCode=scalar(current.bizCode||binding.current.bizCode);if(!/_item_qddc_danpin$/.test(channelKey)||!bizCode)return Promise.reject(new Error('\u5546\u54C1\u8BCA\u65AD\u7B56\u7565\u8BF7\u6C42\u53C2\u6570\u5C1A\u672A\u52A0\u8F7D'));var service=String(current.fromOnebp)==='false'?'api_b_side_engine_dispatch_strategy_get':'api_b_side_engine_dispatch_onebp_strategy_get';var values={};var cursor=0;var firstError=null;function requestOne(item){return new Promise(function(resolve,reject){var settled=false;var timeoutId=setTimeout(function(){if(!settled){settled=true;reject(new Error('\u5546\u54C1\u8BCA\u65AD\u7B56\u7565\u54CD\u5E94\u8D85\u65F6'));}}," + DMP_SHOP_INSIGHT_ITEM_LIST_PAGE_TIMEOUT_MS + ");function finish(error,value){if(settled)return;settled=true;clearTimeout(timeoutId);error?reject(error):resolve(value);}try{view.fetch({name:service,params:{itemIds:[item.raw],channelKey:channelKey,bizCode:bizCode}},function(error,response){if(error)return finish(new Error(message(error)));var result=response&&typeof response.get==='function'?response.get('data.result',[]):response&&response.data&&response.data.result;if(!Array.isArray(result))return finish(new Error('\u5546\u54C1\u8BCA\u65AD\u7B56\u7565\u8FD4\u56DE\u7ED3\u6784\u4E0D\u6B63\u786E'));var decoded=strategyValues(result,[item.id]);if(result.length&&decoded.recognized===0)return finish(new Error('\u5546\u54C1\u8BCA\u65AD\u7B56\u7565\u8FD4\u56DE\u7ED3\u6784\u5DF2\u7ECF\u53D8\u5316'));finish(null,decoded.values);});}catch(error){finish(error);}});}async function worker(){while(!firstError&&cursor<items.length){var item=items[cursor++];try{mergeValues(values,await requestOne(item));}catch(error){if(!firstError)firstError=error;}}}var workers=[];for(var index=0;index<Math.min(10,items.length);index+=1)workers.push(worker());return Promise.all(workers).then(function(){if(firstError)throw firstError;return values;});}",
    "function uniqueFrames(values){var seen={};return values.filter(function(frame){if(!frame||seen[frame.id])return false;seen[frame.id]=true;return true;});}",
    "function binding(){var mx=magix();var frames=mx&&mx.Vframe&&mx.Vframe.all?(mx.Vframe.all()||{}):{};var overviews=byPath(frames,/dmp-new\\/views\\/pages\\/items\\/overview-new\\/index(?:\\?|$)/);var parents=byPath(frames,/dmp-new\\/views\\/pages\\/items\\/overview-new\\/item-list(?:\\?|$)/);var children=byPath(frames,/dmp-new\\/views\\/pages\\/items\\/overview-new\\/item-list\\/index(?:\\?|$)/);var serviceFrames=Object.keys(frames).map(function(id){return {id:id,vf:frames[id]};}).filter(serviceBound);var items=uniqueFrames(children.concat(serviceFrames));if(!overviews.length)overviews=[null];if(!parents.length)parents=[null];if(!items.length)items=[null];var best=null;overviews.forEach(function(overview){parents.forEach(function(parent){items.forEach(function(item){var current=mergedItemState(state(parent&&parent.vf),state(item&&item.vf));var key=stableString(conditions(current,state(overview&&overview.vf)));var requestFrame=serviceBound(item)?item:(serviceBound(parent)?parent:null);var score=(key===expected.conditionKey?1000:0)+(requestFrame?200:0)+(item&&parent&&under(frames,item.id,parent.id)?40:0)+(parent&&overview&&under(frames,parent.id,overview.id)?20:0)+(Array.isArray(current.list)?10:0)+(current.pager&&typeof current.pager==='object'?10:0);if(!best||score>best.score)best={score:score,overview:state(overview&&overview.vf),item:requestFrame||item||parent,current:current,frames:frames};});});});return best||{overview:{},item:null,current:{},frames:frames};}",
    "function clone(value){try{return JSON.parse(JSON.stringify(value));}catch(_){return null;}}",
    "var expected=" + expected + ";var updater=null;var originalPage;var originalPageSize;var restored=false;var hasOriginal=false;",
    "try{",
    "var initial=binding();if(!initial.item||!initial.item.vf||!initial.item.vf.$v)throw new Error('\u5546\u54C1\u5217\u8868\u7EC4\u4EF6\u5C1A\u672A\u52A0\u8F7D');",
    "var view=initial.item.vf.$v;updater=view.updater;",
    "var initialKey=stableString(conditions(initial.current,initial.overview));if(initialKey!==expected.conditionKey)return {ok:false,retryable:false,message:'\u5546\u54C1\u5217\u8868\u7B5B\u9009\u6761\u4EF6\u5DF2\u7ECF\u53D8\u5316',conditionKey:initialKey};",
    "originalPage=initial.current.page;originalPageSize=initial.current.pageSize;var originalList=initial.current.list;var originalPager=initial.current.pager;var visibleRows=Array.isArray(originalList)?originalList:null;var visiblePager=originalPager&&typeof originalPager==='object'?originalPager:null;var visiblePage=visiblePager&&(visiblePager.pageNum!=null||visiblePager.page!=null)?finite(visiblePager.pageNum==null?visiblePager.page:visiblePager.pageNum,0):finite(originalPage,0);var visiblePageSize=visiblePager&&visiblePager.pageSize!=null?finite(visiblePager.pageSize,0):finite(originalPageSize,0);var visibleTotal=visiblePager&&visiblePager.total!=null?finite(visiblePager.total,-1):-1;if(expected.page===1&&visibleTotal>=0&&visibleTotal<" + DMP_SHOP_INSIGHT_ITEM_LIST_DIRECT_READ_LIMIT + "){if(!visibleRows||visiblePage!==1||visiblePageSize<=0||visibleRows.length!==visibleTotal)return {ok:false,retryable:true,message:'\u5546\u54C1\u5217\u8868\u9875\u9762\u6570\u636E\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210',conditionKey:initialKey,stateRestored:true};var visibleValues=visibleStrategies(initial.frames,initial.item.id,visibleRows);if(visibleValues==null)return {ok:false,retryable:true,message:'\u5546\u54C1\u5217\u8868\u8BCA\u65AD\u7B56\u7565\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210',conditionKey:initialKey,stateRestored:true};var visibleClone=clone(visibleRows);if(!Array.isArray(visibleClone))return {ok:false,retryable:false,message:'\u5546\u54C1\u5217\u8868\u6570\u636E\u65E0\u6CD5\u5E8F\u5217\u5316'};withStrategies(visibleClone,visibleValues);return {ok:true,retryable:false,reusedVisible:true,message:'',page:1,pageSize:visiblePageSize,total:visibleTotal,conditionKey:initialKey,stateRestored:true,rows:visibleClone};}",
    "if(!updater||typeof updater.set!=='function'||typeof view.getData!=='function')throw new Error('\u5546\u54C1\u5217\u8868\u53D6\u6570\u529F\u80FD\u6682\u65F6\u4E0D\u53EF\u7528');var source=Function.prototype.toString.call(view.getData);if(source.indexOf('dmp-advgateway_api_goods_shop_item_list_get')<0||source.indexOf('pageSize')<0)throw new Error('\u5546\u54C1\u5217\u8868\u53D6\u6570\u670D\u52A1\u5DF2\u7ECF\u53D8\u5316');",
    "if(!Number.isInteger(Number(originalPage))||Number(originalPage)<1||!Number.isInteger(Number(originalPageSize))||Number(originalPageSize)<1)throw new Error('\u5546\u54C1\u5217\u8868\u5206\u9875\u72B6\u6001\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210');hasOriginal=true;var request;",
    "try{updater.set({page:expected.page,pageSize:expected.pageSize});request=view.getData();}finally{updater.set({page:originalPage,pageSize:originalPageSize});var immediate=state(initial.item.vf);restored=Number(immediate.page)===Number(originalPage)&&Number(immediate.pageSize)===Number(originalPageSize);}",
    "var timeoutId;var timeout=new Promise(function(_,reject){timeoutId=setTimeout(function(){reject(new Error('\u5546\u54C1\u5217\u8868\u7B2C '+expected.page+' \u9875\u54CD\u5E94\u8D85\u65F6'));}," + DMP_SHOP_INSIGHT_ITEM_LIST_PAGE_TIMEOUT_MS + ");});",
    "var response;try{response=await Promise.race([Promise.resolve(request),timeout]);}finally{clearTimeout(timeoutId);}",
    "var data=response&&response.data&&typeof response.data==='object'?response.data:response;var rows=data&&Array.isArray(data.list)?data.list:null;var pager=data&&data.pager&&typeof data.pager==='object'?data.pager:null;",
    "if(!rows||!pager)return {ok:false,retryable:true,message:'\u5546\u54C1\u5217\u8868\u7B2C '+expected.page+' \u9875\u8FD4\u56DE\u4E3A\u7A7A'};",
    "var beforeStrategy=binding();var beforeStrategyKey=stableString(conditions(beforeStrategy.current,beforeStrategy.overview));if(beforeStrategyKey!==expected.conditionKey)return {ok:false,retryable:false,message:'\u5546\u54C1\u5217\u8868\u7B5B\u9009\u6761\u4EF6\u5DF2\u7ECF\u53D8\u5316',conditionKey:beforeStrategyKey};var strategyMap=await requestStrategies(beforeStrategy,rows);var latest=binding();var latestKey=stableString(conditions(latest.current,latest.overview));if(latestKey!==expected.conditionKey)return {ok:false,retryable:false,message:'\u5546\u54C1\u5217\u8868\u7B5B\u9009\u6761\u4EF6\u5DF2\u7ECF\u53D8\u5316',conditionKey:latestKey};",
    "var stateRestored=restored&&latest.item&&latest.item.vf===initial.item.vf&&Number(latest.current.page)===Number(originalPage)&&Number(latest.current.pageSize)===Number(originalPageSize)&&latest.current.list===originalList&&latest.current.pager===originalPager;",
    "var cloned=clone(rows);if(!Array.isArray(cloned))return {ok:false,retryable:false,message:'\u5546\u54C1\u5217\u8868\u6570\u636E\u65E0\u6CD5\u5E8F\u5217\u5316'};withStrategies(cloned,strategyMap);",
    "return {ok:true,retryable:false,message:'',page:pager.pageNum==null?(pager.page==null?0:finite(pager.page,0)):finite(pager.pageNum,0),pageSize:pager.pageSize==null?0:finite(pager.pageSize,0),total:finite(pager.total,-1),conditionKey:latestKey,stateRestored:stateRestored,rows:cloned};",
    "}catch(error){try{if(updater&&hasOriginal)updater.set({page:originalPage,pageSize:originalPageSize});}catch(_){}var value=message(error);return {ok:false,retryable:/\u5C1A\u672A\u52A0\u8F7D|\u7F51\u7EDC|\u7E41\u5FD9|\u8BF7\u91CD\u8BD5/.test(value)&&!/\u8D85\u65F6|\u6D4F\u89C8\u5668\u6865\u63A5/.test(value),message:value,stateRestored:restored};}",
    "})()"
  ].join("");
}
function normalizeDmpShopInsightItemListPageResult(value) {
  const source = record2(value);
  return {
    ok: source.ok === true,
    retryable: source.retryable === true,
    reusedVisible: source.reusedVisible === true,
    message: text(source.message),
    page: source.page == null || source.page === "" ? 0 : numberValue(source.page, 0),
    pageSize: source.pageSize == null || source.pageSize === "" ? 0 : numberValue(source.pageSize, 0),
    total: source.total == null || source.total === "" ? -1 : numberValue(source.total, -1),
    conditionKey: text(source.conditionKey),
    stateRestored: source.stateRestored === true,
    rows: array(source.rows).map(record2)
  };
}
function defined(value) {
  return value !== void 0 && value !== null && value !== "";
}
function firstDefined2(source, keys) {
  for (const key of keys) {
    if (defined(source[key])) return source[key];
  }
  return void 0;
}
function grouped5(value, digits) {
  const negative = value < 0;
  const parts = Math.abs(value).toFixed(digits).split(".");
  const integer = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return (negative ? "-" : "") + integer + (parts[1] == null ? "" : "." + parts[1]);
}
function numeric6(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const source = text(value);
  if (!source || /[%~～—]/.test(source)) return null;
  const parsed = Number(source.replace(/,/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
}
function percent3(value, digits, signed) {
  const original5 = text(value);
  if (original5.includes("%")) return original5;
  const parsed = numeric6(value);
  if (parsed == null) return original5 || "\u2014";
  const result = parsed * 100;
  return (signed && result > 0 ? "+" : "") + result.toFixed(digits) + "%";
}
function indicatorValue(value, spec) {
  const original5 = text(value);
  if (!defined(value)) return "\u2014";
  if (original5.includes("%") || /~|～/.test(original5)) return original5;
  const parsed = numeric6(value);
  if (parsed == null) return original5 || "\u2014";
  const valueType = spec.valueType.toLowerCase();
  if (valueType === "2" || /rate|percent|percentage/.test(valueType) || /率|占比/.test(spec.name)) {
    return percent3(parsed, 2, false);
  }
  if (valueType === "0") return grouped5(parsed, 0);
  if (valueType === "1") return grouped5(parsed, 2);
  if (/金额|消耗|roi|价格|客单价/i.test(spec.name + spec.key)) return grouped5(parsed, 2);
  if (/数|人数|uv|pv|ipv|件|量/i.test(spec.name + spec.key)) return grouped5(parsed, 0);
  return grouped5(parsed, 2);
}
function textValues(value, depth = 0) {
  if (depth > 4 || value == null) return [];
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    const result = text(value);
    return result ? [result] : [];
  }
  if (Array.isArray(value)) return value.flatMap((item) => textValues(item, depth + 1));
  const source = record2(value);
  const keys = [
    "text",
    "name",
    "label",
    "title",
    "content",
    "desc",
    "description",
    "tagName"
  ];
  for (const key of keys) {
    if (defined(source[key])) return textValues(source[key], depth + 1);
  }
  return [];
}
function joined(value) {
  const unique = [...new Set(textValues(value).map(text).filter(Boolean))];
  return unique.length ? unique.join("\uFF1B") : "\u2014";
}
function itemLabelNames(value, depth = 0) {
  if (depth > 3 || value == null) return [];
  if (Array.isArray(value)) return value.flatMap((item) => itemLabelNames(item, depth + 1));
  if (typeof value === "string") {
    const label = text(value);
    return label && !/^\d+$/.test(label) ? [label] : [];
  }
  const source = record2(value);
  return defined(source.name) ? itemLabelNames(source.name, depth + 1) : [];
}
function joinedItemLabels(row3) {
  const unique = [...new Set([
    ...itemLabelNames(row3.itemLabels),
    ...itemLabelNames(row3.itemLabelsV2)
  ].map(text).filter(Boolean))];
  return unique.length ? unique.join("\uFF1B") : "\u2014";
}
function onlineDaysValue(row3) {
  const value = firstDefined2(row3, [
    "onlineDays",
    "itemOnlineDays",
    "shelfDays",
    "onSaleDays",
    "upDays"
  ]);
  return numeric6(value) === -1 ? "\u5B9D\u8D1D\u5DF2\u4E0B\u67B6" : text(value) || "\u2014";
}
function filterLabel(value) {
  const label = text(value);
  if (!label) return "\u2014";
  return /^请选择/.test(label) ? "\u5168\u90E8" : label;
}
function itemIdentity(row3) {
  return text(firstDefined2(row3, ["itemId", "id", "auctionId", "numIid", "item_id"]));
}
function dmpShopInsightItemListRowIdentity(row3) {
  return itemIdentity(row3);
}
function matchingValue(row3, include, exclude) {
  const key = Object.keys(row3).find((item) => include.test(item) && !exclude.test(item) && defined(row3[item]));
  return key ? row3[key] : void 0;
}
function rankValue(value) {
  const original5 = text(value);
  if (!original5) return "\u2014";
  if (/[前后%]/.test(original5)) return original5;
  const parsed = numeric6(value);
  if (parsed == null) return original5;
  const percentage = Math.abs(parsed) <= 1 ? parsed * 100 : parsed;
  return "\u524D" + Number(percentage.toFixed(2)) + "%";
}
function rankChangeValue(value) {
  const original5 = text(value).replace(/<[^>]*>/g, "").trim();
  if (!original5) return "\u2014";
  if (/[升降%]/.test(original5)) return original5;
  const parsed = numeric6(value);
  return parsed == null ? original5 : percent3(parsed, 1, true);
}
function fixedItemCells(row3) {
  const rank = firstDefined2(row3, [
    "cateRankDesc",
    "pctRank",
    "pctrankNow",
    "alipayAmtCateRank",
    "payAmtCateRank",
    "gmvCateRank",
    "cateRank",
    "categoryRank",
    "payRank",
    "rank",
    "gmvRank"
  ]) ?? matchingValue(row3, /rank/i, /growth|change|diff|last|before|incr|comparison|rate/i);
  const rankChange = firstDefined2(row3, [
    "cateRankComparison",
    "rankIncr",
    "alipayAmtCateRankChange",
    "payAmtCateRankChange",
    "cateRankChange",
    "rankChange30d",
    "rankGrowthRate",
    "cateRankGrowthRate",
    "pctrankBefore"
  ]) ?? matchingValue(row3, /rank/i, /^(?!.*(?:growth|change|diff|last|before|incr|comparison|rate)).*$/i);
  return [
    itemIdentity(row3) || "\u2014",
    text(firstDefined2(row3, ["itemName", "title", "name", "itemTitle"])) || "\u2014",
    onlineDaysValue(row3),
    joinedItemLabels(row3),
    joined(row3.__dabiDiagnosisStrategyTexts),
    joined(array(row3.lifeCycleList).map((value) => record2(value).lifeCycleDesc)),
    rankValue(rank),
    rankChangeValue(rankChange)
  ];
}
function rowIndicator(row3, key) {
  const indicators = row3.indicators;
  if (Array.isArray(indicators)) {
    return record2(indicators.find((item) => {
      const source = record2(item);
      return text(source.key || source.value) === key;
    }));
  }
  return record2(record2(indicators)[key]);
}
var INDICATOR_VALUE_ALIASES = {
  alipayAmt: ["gmv"],
  preAlipayAmt: ["prepayAmt"],
  preAlipayCnt: ["prepayCnt"],
  roi: ["adRoi"],
  colAndCartRatio: ["collectCartRate"],
  payRatio: ["paidCvr"],
  "371Pv": ["p4pPv"],
  "371Clk": ["p4pClk"],
  "371Ctr": ["p4pCtr"]
};
var INDICATOR_GROWTH_ALIASES = {
  alipayAmt: ["gmvGrowthRate"],
  roi: ["adRoiGrowthRate"],
  colAndCartRatio: ["collectCartRateGrowthRate"],
  payRatio: ["paidCvrGrowthRate"],
  "371Ctr": ["p4pCtrGrowthRate"]
};
function selectedIndicatorCells(row3, spec, benchmark) {
  const indicator = rowIndicator(row3, spec.key);
  const value = firstDefined2(indicator, ["value", "data", "currentValue", "indicatorValue"]) ?? firstDefined2(row3, [spec.key, ...INDICATOR_VALUE_ALIASES[spec.key] || []]);
  const growth2 = firstDefined2(indicator, ["growthRate", "changeRate", "ringRatio", "comparisonValue"]) ?? firstDefined2(row3, [
    spec.key + "GrowthRate",
    spec.key + "ChangeRate",
    ...INDICATOR_GROWTH_ALIASES[spec.key] || []
  ]);
  const peer = firstDefined2(indicator, [
    "generalizedPeerValue",
    "generalizedValue",
    "peerValue",
    "benchmarkValue",
    "peer"
  ]) ?? firstDefined2(row3, [
    spec.key + "PeerValue",
    spec.key + "Benchmark",
    spec.key + "Peer",
    spec.generalizedKey,
    "generalized" + spec.key.charAt(0).toUpperCase() + spec.key.slice(1)
  ]);
  return [
    indicatorValue(value, spec),
    percent3(growth2, 1, true),
    ...benchmark && !spec.disablePeerValue ? [indicatorValue(peer, spec)] : []
  ];
}
function buildDmpShopInsightItemListCsv(context, rows) {
  const itemList = context.itemList;
  const conditions = itemList.conditions;
  const filterLabels = itemList.filterLabels;
  const specs = selectedIndicatorSpecs(itemList, rows);
  const metadataRows = [
    ["\u5E97\u94FA", context.shopName || "\u5F53\u524D\u5E97\u94FA"],
    ["\u5206\u6790\u5468\u671F", context.beginDate && context.endDate ? context.beginDate + " \u81F3 " + context.endDate : "\u2014"],
    ["\u5BF9\u6BD4\u5468\u671F", context.peerBeginDate && context.peerEndDate ? context.peerBeginDate + " \u81F3 " + context.peerEndDate : "\u2014"],
    ["\u7C7B\u76EE", filterLabel(filterLabels.category)],
    ["\u4EF7\u683C\u5E26", filterLabel(filterLabels.priceBand)],
    ["\u8D27\u54C1\u6210\u957F\u9636\u6BB5", filterLabel(filterLabels.growthStage)],
    ["\u6D1E\u5BDF\u6807\u7B7E", filterLabel(filterLabels.insightTag)],
    ["\u5546\u54C1\u540D\u79F0/ID\u641C\u7D22\u8BCD", conditions.keyword || "\u5168\u90E8"],
    ["\u540C\u884C\u540C\u5C42", conditions.benchmark ? "\u5F00\u542F" : "\u5173\u95ED"]
  ];
  const fixedHeaders = [
    "\u5546\u54C1ID",
    "\u5546\u54C1\u540D\u79F0",
    "\u4E0A\u67B6\u5929\u6570",
    "\u6D1E\u5BDF\u6807\u7B7E",
    "\u8BCA\u65AD\u7B56\u7565",
    "\u751F\u547D\u5468\u671F",
    "\u652F\u4ED8\u91D1\u989D\u7C7B\u76EE\u6392\u540D",
    "\u8F8330\u5929\u524D\u6392\u540D\u53D8\u5316"
  ];
  const indicatorHeaders = specs.flatMap((spec) => [
    spec.name,
    spec.name + "\u73AF\u6BD4",
    ...conditions.benchmark && !spec.disablePeerValue ? [spec.name + "\u540C\u884C\u540C\u5C42"] : []
  ]);
  const headers = [...fixedHeaders, ...indicatorHeaders];
  const matrix = [
    ...metadataRows,
    [],
    headers,
    ...rows.map((row3) => [
      ...fixedItemCells(row3),
      ...specs.flatMap((spec) => selectedIndicatorCells(row3, spec, conditions.benchmark))
    ])
  ];
  const columns = headers.map((_, index) => ({
    key: "c" + index,
    header: matrix[0]?.[index] || "",
    format: "text"
  }));
  return {
    fileName: dmpShopInsightItemListFileName(context),
    columns,
    rows: matrix.slice(1).map((line) => Object.fromEntries(
      columns.map((column, index) => [column.key, line[index] || ""])
    ))
  };
}

// packages/tx/dmp/shop-insight/viewmodel.ts
var DMP_SHOP_INSIGHT_EXPORT_CAPABILITY = "dmp.shopInsight.exportOverview";
var DMP_SHOP_INSIGHT_RESOURCE_KIND = "dmp.shop-insight.overview.markdown";
var DMP_SHOP_INSIGHT_CATEGORY_EXPORT_CAPABILITY = "dmp.shopInsight.exportCategories";
var DMP_SHOP_INSIGHT_CATEGORY_RESOURCE_KIND = "dmp.shop-insight.categories.csv";
var DMP_SHOP_INSIGHT_ITEM_LIST_EXPORT_CAPABILITY = "dmp.shopInsight.exportItems";
var DMP_SHOP_INSIGHT_ITEM_LIST_RESOURCE_KIND = "dmp.shop-insight.items.csv";
function shortIdentity5(value) {
  let hash3 = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash3 ^= value.charCodeAt(index);
    hash3 = Math.imul(hash3, 16777619);
  }
  return (hash3 >>> 0).toString(36);
}
function hostCacheSourceIdentity(source, resource) {
  return `dmp.shop-insight:${shortIdentity5(source)}:${resource}`;
}
function buildDmpShopInsightViewModel(context) {
  const entityKey = `dmp:shop-insight:${context.shopId || "page"}`;
  const datasetIdentity = shortIdentity5(context.datasetKey);
  const ready = context.state === "ready";
  const resourceId = `dmp:shop-insight-overview:${datasetIdentity}`;
  const actionId = `export-shop-insight-overview:${datasetIdentity}`;
  const categoryIdentity = shortIdentity5(dmpShopInsightCategoryResourceKey(context));
  const categoryResourceId = `dmp:shop-insight-categories:${categoryIdentity}`;
  const categoryActionId = `export-shop-insight-categories:${categoryIdentity}`;
  const itemListResourceKey = dmpShopInsightItemListResourceKey(context);
  const itemListIdentity = shortIdentity5(itemListResourceKey);
  const itemListResourceId = `dmp:shop-insight-items:${itemListIdentity}`;
  const itemListActionId = `export-shop-insight-items:${itemListIdentity}`;
  const itemListResource = {
    id: itemListResourceId,
    title: "\u5546\u54C1\u5217\u8868",
    type: "data-table",
    referenceToken: "@\u5546\u54C1\u5217\u8868",
    previewable: true,
    actions: [{
      id: itemListActionId,
      type: "export",
      label: "\u5BFC\u51FA CSV",
      capability: DMP_SHOP_INSIGHT_ITEM_LIST_EXPORT_CAPABILITY,
      payload: {
        kind: "shop-insight",
        shopId: context.shopId,
        itemListResourceKey
      },
      tooltip: "\u6309\u5F53\u524D\u7B5B\u9009\u3001\u6392\u5E8F\u548C\u6307\u6807\u5BFC\u51FA\u5168\u5E97\u5546\u54C1\u5217\u8868",
      metadata: {
        cacheResourceKind: DMP_SHOP_INSIGHT_ITEM_LIST_RESOURCE_KIND,
        cacheSourceIdentity: hostCacheSourceIdentity(itemListResourceKey, "items"),
        cacheDateBucket: false,
        cacheLabel: "\u5546\u54C1\u5217\u8868",
        readyTooltip: "\u70B9\u51FB\u5BFC\u51FA\u5F53\u524D\u6761\u4EF6\u4E0B\u7684\u5168\u90E8\u5546\u54C1\u6570\u636E",
        runningLabel: "\u5BFC\u51FA\u4E2D",
        runningMessage: "\u6B63\u5728\u83B7\u53D6\u5546\u54C1\u5217\u8868\u6570\u636E...",
        doneLabel: "\u9884\u89C8",
        doneTooltip: "\u5BFC\u51FA\u5B8C\u6210\uFF0C\u70B9\u51FB\u9884\u89C8",
        errorLabel: "\u91CD\u8BD5",
        errorTooltip: "\u70B9\u51FB\u91CD\u8BD5\u5BFC\u51FA",
        initialProgress: 8,
        blockInteraction: true
      }
    }],
    metadata: { cardActionId: itemListActionId, doneAction: "preview", kind: "shop-insight.items" }
  };
  const resources = ready ? [{
    id: resourceId,
    title: "\u5E97\u94FA\u6982\u51B5",
    type: "document",
    referenceToken: "@\u5E97\u94FA\u6982\u51B5",
    previewable: true,
    actions: [{
      id: actionId,
      type: "export",
      label: "\u5BFC\u51FA Markdown",
      capability: DMP_SHOP_INSIGHT_EXPORT_CAPABILITY,
      payload: {
        kind: "shop-insight",
        shopId: context.shopId,
        datasetKey: context.datasetKey,
        dataSignature: context.dataSignature
      },
      tooltip: "\u5BFC\u51FA\u5F53\u524D\u9875\u9762\u7684\u7ECF\u8425\u8868\u73B0\u3001\u8D27\u54C1\u7ED3\u6784\u548C\u9875\u9762\u7ED3\u8BBA",
      metadata: {
        cacheResourceKind: DMP_SHOP_INSIGHT_RESOURCE_KIND,
        cacheSourceIdentity: hostCacheSourceIdentity(context.datasetKey, "overview"),
        cacheDateBucket: false,
        cacheLabel: "\u5E97\u94FA\u6982\u51B5",
        readyTooltip: "\u70B9\u51FB\u5BFC\u51FA\u5E97\u94FA\u6982\u51B5",
        runningLabel: "\u5BFC\u51FA\u4E2D",
        runningMessage: "\u6B63\u5728\u8BFB\u53D6\u5E97\u94FA\u6982\u51B5\u6570\u636E...",
        doneLabel: "\u9884\u89C8",
        doneTooltip: "\u5BFC\u51FA\u5B8C\u6210\uFF0C\u70B9\u51FB\u9884\u89C8",
        errorLabel: "\u91CD\u8BD5",
        errorTooltip: "\u70B9\u51FB\u91CD\u8BD5\u5BFC\u51FA",
        initialProgress: 10
      }
    }],
    metadata: { cardActionId: actionId, doneAction: "preview", kind: "shop-insight.overview" }
  }, {
    id: categoryResourceId,
    title: "\u7C7B\u76EE\u6570\u636E",
    type: "data-table",
    referenceToken: "@\u7C7B\u76EE\u6570\u636E",
    previewable: true,
    actions: [{
      id: categoryActionId,
      type: "export",
      label: "\u5BFC\u51FA CSV",
      capability: DMP_SHOP_INSIGHT_CATEGORY_EXPORT_CAPABILITY,
      payload: {
        kind: "shop-insight",
        shopId: context.shopId,
        datasetKey: context.datasetKey,
        dataSignature: context.dataSignature,
        categoryResourceKey: dmpShopInsightCategoryResourceKey(context)
      },
      tooltip: "\u5BFC\u51FA\u5168\u90E8\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u6570\u636E\uFF0C\u4E0D\u5C55\u5F00\u8BE6\u60C5\u3001\u4E0D\u5207\u6362\u9875\u7801",
      metadata: {
        cacheResourceKind: DMP_SHOP_INSIGHT_CATEGORY_RESOURCE_KIND,
        cacheSourceIdentity: hostCacheSourceIdentity(dmpShopInsightCategoryResourceKey(context), "categories"),
        cacheDateBucket: false,
        cacheLabel: "\u7C7B\u76EE\u6570\u636E",
        cancelOnDeactivate: true,
        silentCancelErrorCodes: "ACTION_CANCELLED",
        readyTooltip: "\u70B9\u51FB\u5BFC\u51FA\u5168\u90E8\u7C7B\u76EE\u6570\u636E",
        runningLabel: "\u5BFC\u51FA\u4E2D",
        runningMessage: "\u6B63\u5728\u83B7\u53D6\u7C7B\u76EE\u6570\u636E...",
        doneLabel: "\u9884\u89C8",
        doneTooltip: "\u5BFC\u51FA\u5B8C\u6210\uFF0C\u70B9\u51FB\u9884\u89C8",
        errorLabel: "\u91CD\u8BD5",
        errorTooltip: "\u70B9\u51FB\u91CD\u8BD5\u5BFC\u51FA",
        initialProgress: 8,
        blockInteraction: true
      }
    }],
    metadata: { cardActionId: categoryActionId, doneAction: "preview", kind: "shop-insight.categories" }
  }, itemListResource] : [itemListResource];
  const resourceIds = [resourceId, categoryResourceId, itemListResourceId];
  const resourceSection = {
    kind: "resources",
    id: "dmp-shop-insight-resources",
    title: "\u53EF\u5BFC\u51FA\u6570\u636E",
    resourceIds: ready ? resourceIds : [itemListResourceId]
  };
  const sections = [resourceSection, ...ready ? [{
    kind: "metrics",
    id: "dmp-shop-insight-manage",
    title: "\u5168\u5E97\u7ECF\u8425\u8868\u73B0",
    metrics: context.manageSpecs.map((spec) => ({
      id: spec.key,
      label: spec.label,
      value: String(context.data[spec.key] ?? "\u2014")
    }))
  }, {
    kind: "metrics",
    id: "dmp-shop-insight-structure",
    title: "\u8D27\u54C1\u7ED3\u6784",
    metrics: context.structureSpecs.map((spec) => ({
      id: spec.key,
      label: spec.label,
      value: String(context.data[spec.key] ?? "\u2014")
    }))
  }] : []];
  return {
    schemaVersion: 1,
    metaInfo: dmpShopMetaInfo(context.shopId, context.shopName),
    ...context.state === "loading" ? { contentState: "loading" } : {},
    site: "generic",
    platform: "third-party-data",
    module: "dmp.shop-insight",
    pageType: "report",
    identity: {
      key: entityKey,
      stableKey: entityKey,
      displayKey: context.shopName || "\u5F53\u524D\u5E97\u94FA",
      sourceUrl: context.url,
      sourceTitle: context.title,
      entityType: "shop",
      ...context.shopId ? { entityId: context.shopId } : {}
    },
    scope: { entityKey, datasetKey: context.datasetKey, cacheKey: entityKey },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "ignore",
      urlChange: "refresh",
      contentChange: "refresh"
    },
    resources,
    card: {
      title: "\u8FBE\u6469\u76D8 > \u5E97\u94FA\u6982\u51B5",
      info: {
        title: context.shopName || "\u5F53\u524D\u5E97\u94FA",
        tags: [context.beginDate && context.endDate ? `${context.beginDate} \u81F3 ${context.endDate}` : "\u6570\u636E\u52A0\u8F7D\u4E2D"]
      },
      sections
    },
    suggestions: ready ? [{
      id: "analyze-dmp-shop-insight-overview",
      label: "\u5206\u6790\u5E97\u94FA\u6982\u51B5",
      prompt: "\u8BF7\u5206\u6790\u5F53\u524D\u8FBE\u6469\u76D8\u5E97\u94FA\u6982\u51B5\u4E2D\u7684\u7ECF\u8425\u8868\u73B0\u3001\u8D27\u54C1\u7ED3\u6784\u548C\u9875\u9762\u7ED3\u8BBA @\u5E97\u94FA\u6982\u51B5",
      requiredResources: [{ resourceId }]
    }, {
      id: "analyze-dmp-shop-insight-categories",
      label: "\u5206\u6790\u7C7B\u76EE\u6570\u636E",
      prompt: "\u8BF7\u5206\u6790\u5F53\u524D\u5E97\u94FA\u5404\u7C7B\u76EE\u7684\u652F\u4ED8\u3001\u5546\u54C1\u3001\u63A8\u5E7F\u3001\u5E02\u573A\u8868\u73B0\u548C\u673A\u4F1A\u6F5C\u529B @\u7C7B\u76EE\u6570\u636E",
      requiredResources: [{ resourceId: categoryResourceId }]
    }, {
      id: "analyze-dmp-shop-insight-items",
      label: "\u5206\u6790\u5546\u54C1\u5217\u8868",
      prompt: "\u8BF7\u5206\u6790\u5F53\u524D\u7B5B\u9009\u6761\u4EF6\u4E0B\u7684\u5168\u5E97\u5546\u54C1\u7ECF\u8425\u8868\u73B0\u3001\u8BCA\u65AD\u7B56\u7565\u548C\u751F\u547D\u5468\u671F @\u5546\u54C1\u5217\u8868",
      requiredResources: [{ resourceId: itemListResourceId }]
    }] : [],
    references: ready ? [{
      token: "@\u5E97\u94FA\u6982\u51B5",
      label: "\u5E97\u94FA\u6982\u51B5",
      resourceId,
      description: "\u5BFC\u51FA\u5E76\u5F15\u7528\u5F53\u524D\u5168\u5E97\u6D1E\u5BDF\u9875\u9762\u7684\u5E97\u94FA\u6982\u51B5"
    }, {
      token: "@\u7C7B\u76EE\u6570\u636E",
      label: "\u7C7B\u76EE\u6570\u636E",
      resourceId: categoryResourceId,
      description: "\u5BFC\u51FA\u5E76\u5F15\u7528\u5F53\u524D\u5168\u5E97\u6D1E\u5BDF\u9875\u9762\u7684\u5168\u90E8\u6807\u51C6\u53F6\u5B50\u7C7B\u76EE\u6570\u636E"
    }, {
      token: "@\u5546\u54C1\u5217\u8868",
      label: "\u5546\u54C1\u5217\u8868",
      resourceId: itemListResourceId,
      description: "\u5BFC\u51FA\u5E76\u5F15\u7528\u5F53\u524D\u7B5B\u9009\u3001\u6392\u5E8F\u548C\u6307\u6807\u4E0B\u7684\u5168\u5E97\u5546\u54C1\u5217\u8868"
    }] : [],
    message: ready ? `\u5DF2\u8BFB\u53D6 ${context.shopName || "\u5F53\u524D\u5E97\u94FA"} \u7684\u5168\u5E97\u6D1E\u5BDF\u6570\u636E\u3002

\u65F6\u95F4\u5468\u671F\uFF1A${context.beginDate} \u81F3 ${context.endDate}  
\u5BF9\u6BD4\u5468\u671F\uFF1A${context.peerBeginDate} \u81F3 ${context.peerEndDate}` : ""
  };
}

// packages/tx/dmp/shop-insight/action-handler.ts
function actionError4(message, code) {
  const error = new Error(message);
  error.code = code;
  return error;
}
function errorCode6(error) {
  return error && typeof error === "object" && typeof error.code === "string" ? String(error.code) : "DMP_SHOP_INSIGHT_EXPORT_FAILED";
}
async function readCurrentDmpShopInsightContext() {
  const context = normalizeDmpShopInsightProbe(await import_plugins22.browser.eval(DMP_SHOP_INSIGHT_PROBE_JS, { timeoutMs: 1e4 }));
  if (!context) throw actionError4("\u5F53\u524D\u9875\u9762\u4E0D\u662F\u5168\u5E97\u6D1E\u5BDF\u3002", "DMP_CONTEXT_CHANGED");
  return context;
}
function assertRequestedContext3(payload, current) {
  if (current.state !== "ready") {
    throw actionError4("\u5E97\u94FA\u6982\u51B5\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u5019\u91CD\u8BD5\u3002", "DMP_SHOP_INSIGHT_NOT_READY");
  }
  if (text(payload.shopId) && text(payload.shopId) !== current.shopId || text(payload.datasetKey) && text(payload.datasetKey) !== current.datasetKey || text(payload.dataSignature) && text(payload.dataSignature) !== current.dataSignature) {
    throw actionError4("\u5E97\u94FA\u3001\u65E5\u671F\u6216\u9875\u9762\u6570\u636E\u5DF2\u7ECF\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u5BFC\u51FA\u3002", "DMP_CONTEXT_CHANGED");
  }
}
async function runDmpShopInsightExport(action, options = {}) {
  const runId = `dmp:shop-insight:${Date.now()}`;
  const readContext = options.readContext || readCurrentDmpShopInsightContext;
  const save = options.save || import_plugins22.saveMarkdown;
  try {
    (0, import_plugins22.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u8BFB\u53D6\u5E97\u94FA\u6982\u51B5\u6570\u636E...", progress: 10 });
    const payload = record2(action.payload);
    const current = await readContext();
    assertRequestedContext3(payload, current);
    const markdown = buildDmpShopInsightMarkdown(current);
    (0, import_plugins22.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u751F\u6210 Markdown...", progress: 90 });
    const latest = await readContext();
    if (latest.state !== "ready" || latest.shopId !== current.shopId || latest.datasetKey !== current.datasetKey || latest.dataSignature !== current.dataSignature) {
      throw actionError4("\u9875\u9762\u6570\u636E\u5DF2\u7ECF\u53D8\u5316\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002", "DMP_CONTEXT_CHANGED");
    }
    const saved = await save({
      path: `\u8FBE\u6469\u76D8/${safeFilePart(current.shopName, "\u5F53\u524D\u5E97\u94FA")}/\u8D27\u54C1\u6D1E\u5BDF/\u5168\u5E97\u6D1E\u5BDF`,
      fileName: dmpShopInsightFileName(current),
      markdown,
      resourceCacheMetadata: {
        kind: DMP_SHOP_INSIGHT_RESOURCE_KIND,
        shopId: current.shopId,
        shopName: current.shopName,
        datasetKey: current.datasetKey,
        beginDate: current.beginDate,
        endDate: current.endDate,
        peerBeginDate: current.peerBeginDate,
        peerEndDate: current.peerEndDate,
        showBenchmark: current.showBenchmark,
        metricCount: current.manageSpecs.length + current.structureSpecs.length,
        narrativeCount: current.narratives.length
      }
    });
    if (!saved.ok || !saved.saved.length) throw actionError4(saved.message || "Markdown \u4FDD\u5B58\u5931\u8D25", "DMP_SHOP_INSIGHT_SAVE_FAILED");
    import_plugins22.logger.info("DMP shop insight overview exported", {
      metricCount: current.manageSpecs.length + current.structureSpecs.length,
      narrativeCount: current.narratives.length,
      fileCount: saved.saved.length
    });
    return {
      status: "done",
      runId,
      progress: 100,
      count: current.manageSpecs.length + current.structureSpecs.length + current.narratives.length,
      outputFiles: saved.saved.map((item) => item.path),
      fileIds: saved.saved.map((item) => item.fileId),
      dataDir: saved.dataDir,
      message: "\u5E97\u94FA\u6982\u51B5 Markdown \u5DF2\u5BFC\u51FA"
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    import_plugins22.logger.warn("DMP shop insight overview export failed", { code: errorCode6(error), message });
    return { status: "error", runId, errorCode: errorCode6(error), message };
  }
}

// packages/tx/dmp/shop-insight/item-list-action.ts
var import_plugins23 = require("@dabi/plugins");
var DMP_SHOP_INSIGHT_ITEM_LIST_FOCUS_TAB_TYPE = "2";
var DMP_SHOP_INSIGHT_ITEM_LIST_TAB_SWITCH_POLL_MS = 250;
var DMP_SHOP_INSIGHT_ITEM_LIST_TAB_SWITCH_MAX_POLLS = 60;
function actionError5(message, code) {
  const error = new Error(message);
  error.code = code;
  return error;
}
function errorCode7(error) {
  return error && typeof error === "object" && typeof error.code === "string" ? String(error.code) : "DMP_SHOP_INSIGHT_ITEM_LIST_EXPORT_FAILED";
}
function wait3(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}
async function requestDmpShopInsightItemListPage(input) {
  const raw = await paceDmpRequest(() => import_plugins23.browser.eval(
    buildDmpShopInsightItemListPageScript(input),
    { timeoutMs: DMP_SHOP_INSIGHT_ITEM_LIST_EVAL_TIMEOUT_MS }
  ));
  return normalizeDmpShopInsightItemListPageResult(raw);
}
async function switchToDmpShopInsightItemListTab() {
  await (0, import_plugins23.runAutomationScript)({
    id: "__inline:dmp-shop-insight-switch-item-list-tab",
    platform: "dmp",
    name: "\u8FBE\u6469\u76D8 \xB7 \u5207\u6362\u5230\u5168\u5E97\u5355\u54C1\u5217\u8868\uFF08\u5185\u8054\uFF09",
    steps: [{
      id: "switchToFullItemList",
      action: "click",
      description: "\u70B9\u51FB\u5168\u5E97\u5355\u54C1\u5217\u8868",
      timeout: 1e4,
      target: {
        selector: '[mx-click],[mx-tap],button,a,[role="tab"],[role="button"]',
        text: "\u5168\u5E97\u5355\u54C1\u5217\u8868"
      }
    }]
  });
}
function isFocusItemListTab(context) {
  return context.itemList.activeTabType === DMP_SHOP_INSIGHT_ITEM_LIST_FOCUS_TAB_TYPE;
}
function itemListContextReady(context) {
  const conditions = context.itemList.conditions;
  return Boolean(
    context.shopId && context.period && context.beginDate && context.endDate && context.peerBeginDate && context.peerEndDate && context.itemList.found && conditions.period === context.period && conditions.endDate === context.endDate && Object.values(context.itemList.filterLabels).every(Boolean)
  );
}
function assertSameTabSwitchScope(payload, original5, current) {
  const requestedShopId = text(payload.shopId);
  if (requestedShopId && current.shopId && requestedShopId !== current.shopId || current.shopId && original5.shopId && current.shopId !== original5.shopId || current.period && original5.period && current.period !== original5.period || current.endDate && original5.endDate && current.endDate !== original5.endDate) {
    throw actionError5(
      "\u5E97\u94FA\u6216\u5468\u671F\u5728\u5207\u6362\u5546\u54C1\u5217\u8868\u9875\u7B7E\u65F6\u5DF2\u7ECF\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u5BFC\u51FA\u3002",
      "DMP_CONTEXT_CHANGED"
    );
  }
}
async function prepareDmpShopInsightItemListContext(payload, initial, readContext, switchToItemListTab, waitFor) {
  if (!isFocusItemListTab(initial)) return initial;
  if (text(payload.shopId) && text(payload.shopId) !== initial.shopId || !initial.shopId) {
    throw actionError5("\u5E97\u94FA\u5DF2\u7ECF\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u5BFC\u51FA\u3002", "DMP_CONTEXT_CHANGED");
  }
  (0, import_plugins23.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u5207\u6362\u5230\u5168\u5E97\u5355\u54C1\u5217\u8868...", progress: 8 });
  await switchToItemListTab();
  for (let poll = 0; poll < DMP_SHOP_INSIGHT_ITEM_LIST_TAB_SWITCH_MAX_POLLS; poll += 1) {
    const current = await readContext();
    assertSameTabSwitchScope(payload, initial, current);
    if (!isFocusItemListTab(current) && itemListContextReady(current)) return current;
    if (poll + 1 < DMP_SHOP_INSIGHT_ITEM_LIST_TAB_SWITCH_MAX_POLLS) {
      await waitFor(DMP_SHOP_INSIGHT_ITEM_LIST_TAB_SWITCH_POLL_MS);
    }
  }
  throw actionError5(
    "\u5168\u5E97\u5355\u54C1\u5217\u8868\u5207\u6362\u540E\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u5019\u91CD\u8BD5\u3002",
    "DMP_SHOP_INSIGHT_ITEM_LIST_NOT_READY"
  );
}
function assertRequestedContext4(payload, current) {
  const conditions = current.itemList.conditions;
  if (!current.shopId || !current.period || !current.beginDate || !current.endDate || !current.peerBeginDate || !current.peerEndDate || !current.itemList.found || conditions.period !== current.period || conditions.endDate !== current.endDate) {
    throw actionError5("\u5546\u54C1\u5217\u8868\u7EC4\u4EF6\u6216\u5468\u671F\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u5019\u91CD\u8BD5\u3002", "DMP_SHOP_INSIGHT_ITEM_LIST_NOT_READY");
  }
  if (text(payload.shopId) && text(payload.shopId) !== current.shopId || text(payload.itemListResourceKey) && text(payload.itemListResourceKey) !== dmpShopInsightItemListResourceKey(current)) {
    throw actionError5("\u5E97\u94FA\u3001\u5468\u671F\u3001\u7B5B\u9009\u3001\u6392\u5E8F\u6216\u6307\u6807\u5DF2\u7ECF\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u5BFC\u51FA\u3002", "DMP_CONTEXT_CHANGED");
  }
  if (Object.values(current.itemList.filterLabels).some((label) => !label)) {
    throw actionError5("\u5546\u54C1\u5217\u8868\u7B5B\u9009\u6761\u4EF6\u6587\u5B57\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u5019\u91CD\u8BD5\u3002", "DMP_SHOP_INSIGHT_ITEM_FILTER_LABELS_NOT_READY");
  }
}
function assertSameCollectionContext(initial, current) {
  if (!current.itemList.found || current.shopId !== initial.shopId || dmpShopInsightItemListResourceKey(current) !== dmpShopInsightItemListResourceKey(initial) || stableString(current.itemList.filterLabels) !== stableString(initial.itemList.filterLabels)) {
    throw actionError5("\u5E97\u94FA\u3001\u5468\u671F\u3001\u7B5B\u9009\u3001\u6392\u5E8F\u6216\u6307\u6807\u5DF2\u7ECF\u53D8\u5316\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002", "DMP_CONTEXT_CHANGED");
  }
}
function pageErrorCode(result) {
  return /变化/.test(result.message) ? "DMP_CONTEXT_CHANGED" : "DMP_SHOP_INSIGHT_ITEM_LIST_PAGE_FAILED";
}
async function runDmpShopInsightItemListExport(action, options = {}) {
  const runId = "dmp:shop-insight:items:" + Date.now();
  const readContext = options.readContext || readCurrentDmpShopInsightContext;
  const requestPage = options.requestPage || requestDmpShopInsightItemListPage;
  const switchToItemListTab = options.switchToItemListTab || switchToDmpShopInsightItemListTab;
  const random = options.random || Math.random;
  const waitFor = options.wait || wait3;
  const createProgress = options.createProgress || createDmpShopInsightItemListProgress;
  const save = options.save || import_plugins23.saveCSV;
  let progress = null;
  try {
    (0, import_plugins23.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u51C6\u5907\u5546\u54C1\u5217\u8868\u6570\u636E...", progress: 8 });
    const payload = record2(action.payload);
    const current = await readContext();
    const initial = await prepareDmpShopInsightItemListContext(
      payload,
      current,
      readContext,
      switchToItemListTab,
      waitFor
    );
    assertRequestedContext4(payload, initial);
    const conditionKey = dmpShopInsightItemListConditionKey(initial.itemList.conditions);
    const rowsByPage2 = /* @__PURE__ */ new Map();
    const collectedIds = /* @__PURE__ */ new Set();
    const pageSignatures = /* @__PURE__ */ new Set();
    let total = -1;
    let totalPages = null;
    const readPage2 = async (page2) => {
      let lastFailure;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        let result;
        try {
          result = await requestPage({
            page: page2,
            pageSize: DMP_SHOP_INSIGHT_ITEM_LIST_PAGE_SIZE,
            conditionKey
          });
        } catch (error) {
          lastFailure = error;
          throw error;
        }
        if (result.ok) return result;
        lastFailure = actionError5(
          result.message || "\u5546\u54C1\u5217\u8868\u7B2C " + page2 + " \u9875\u8BFB\u53D6\u5931\u8D25\u3002",
          pageErrorCode(result)
        );
        if (!result.retryable || attempt > 0) throw lastFailure;
        await waitFor(nextDmpShopInsightItemListWaitMs(
          random,
          DMP_SHOP_INSIGHT_ITEM_LIST_RETRY_WAIT_MIN_MS,
          DMP_SHOP_INSIGHT_ITEM_LIST_RETRY_WAIT_MAX_MS
        ));
      }
      throw lastFailure || actionError5(
        "\u5546\u54C1\u5217\u8868\u7B2C " + page2 + " \u9875\u8BFB\u53D6\u5931\u8D25\u3002",
        "DMP_SHOP_INSIGHT_ITEM_LIST_PAGE_FAILED"
      );
    };
    for (let page2 = 1; totalPages == null || page2 <= totalPages; page2 += 1) {
      if (page2 > 1) {
        await waitFor(nextDmpShopInsightItemListWaitMs(
          random,
          DMP_SHOP_INSIGHT_ITEM_LIST_INTER_PAGE_WAIT_MIN_MS,
          DMP_SHOP_INSIGHT_ITEM_LIST_INTER_PAGE_WAIT_MAX_MS
        ));
      }
      const result = await readPage2(page2);
      if (!result.stateRestored) {
        throw actionError5(
          "\u5546\u54C1\u5217\u8868\u9875\u9762\u72B6\u6001\u672A\u80FD\u4FDD\u6301\u4E0D\u53D8\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002",
          "DMP_SHOP_INSIGHT_ITEM_LIST_STATE_CHANGED"
        );
      }
      if (result.conditionKey !== conditionKey) {
        throw actionError5("\u5546\u54C1\u5217\u8868\u7B5B\u9009\u6761\u4EF6\u5DF2\u7ECF\u53D8\u5316\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002", "DMP_CONTEXT_CHANGED");
      }
      const reusedVisiblePage = result.reusedVisible === true && page2 === 1 && result.page === 1 && result.pageSize > 0 && result.rows.length === result.total;
      if (result.page !== page2 || !reusedVisiblePage && result.pageSize !== DMP_SHOP_INSIGHT_ITEM_LIST_PAGE_SIZE) {
        throw actionError5(
          "\u5546\u54C1\u5217\u8868\u7B2C " + page2 + " \u9875\u8FD4\u56DE\u7684\u9875\u7801\u6216\u6BCF\u9875\u6570\u91CF\u4E0D\u6B63\u786E\u3002",
          "DMP_SHOP_INSIGHT_ITEM_LIST_INCOMPLETE"
        );
      }
      if (total < 0) {
        total = result.total;
        if (!Number.isSafeInteger(total) || total < 0) {
          throw actionError5("\u5546\u54C1\u5217\u8868\u603B\u6570\u65E0\u6548\u3002", "DMP_SHOP_INSIGHT_ITEM_LIST_INCOMPLETE");
        }
        totalPages = Math.ceil(total / DMP_SHOP_INSIGHT_ITEM_LIST_PAGE_SIZE);
        progress = createProgress(total);
      } else if (result.total !== total) {
        throw actionError5("\u5546\u54C1\u5217\u8868\u603B\u6570\u5728\u91C7\u96C6\u671F\u95F4\u53D1\u751F\u53D8\u5316\u3002", "DMP_CONTEXT_CHANGED");
      }
      const expectedRows = Math.min(
        DMP_SHOP_INSIGHT_ITEM_LIST_PAGE_SIZE,
        total - (page2 - 1) * DMP_SHOP_INSIGHT_ITEM_LIST_PAGE_SIZE
      );
      if (result.rows.length !== expectedRows) {
        throw actionError5(
          "\u5546\u54C1\u5217\u8868\u7B2C " + page2 + " \u9875\u5E94\u6709 " + expectedRows + " \u6761\uFF0C\u5B9E\u9645\u4E3A " + result.rows.length + " \u6761\u3002",
          "DMP_SHOP_INSIGHT_ITEM_LIST_INCOMPLETE"
        );
      }
      const pageIds = [];
      for (const row3 of result.rows) {
        const id = dmpShopInsightItemListRowIdentity(row3);
        if (!id) {
          throw actionError5(
            "\u5546\u54C1\u5217\u8868\u7B2C " + page2 + " \u9875\u5B58\u5728\u65E0\u6CD5\u8BC6\u522B\u7684\u5546\u54C1\u3002",
            "DMP_SHOP_INSIGHT_ITEM_LIST_INCOMPLETE"
          );
        }
        if (!Array.isArray(row3.indicators)) {
          throw actionError5(
            "\u5546\u54C1 " + id + " \u7684\u6307\u6807\u7ED3\u6784\u4E0D\u5B8C\u6574\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002",
            "DMP_SHOP_INSIGHT_ITEM_LIST_INCOMPLETE"
          );
        }
        if (collectedIds.has(id)) {
          throw actionError5(
            "\u5546\u54C1\u5217\u8868\u5B58\u5728\u91CD\u590D\u5546\u54C1 " + id + "\uFF0C\u672C\u6B21\u7ED3\u679C\u672A\u4FDD\u5B58\u3002",
            "DMP_SHOP_INSIGHT_ITEM_LIST_INCOMPLETE"
          );
        }
        collectedIds.add(id);
        pageIds.push(id);
      }
      if (total > 0) {
        const pageSignature = stableString(pageIds);
        if (pageSignatures.has(pageSignature)) {
          throw actionError5(
            "\u5546\u54C1\u5217\u8868\u7B2C " + page2 + " \u9875\u4E0E\u5DF2\u8BFB\u53D6\u9875\u9762\u91CD\u590D\u3002",
            "DMP_SHOP_INSIGHT_ITEM_LIST_INCOMPLETE"
          );
        }
        pageSignatures.add(pageSignature);
        rowsByPage2.set(page2, result.rows);
        progress.addVerified(result.rows.length);
      }
    }
    const confirmedPageCount = totalPages ?? 0;
    const rows = Array.from({ length: confirmedPageCount }, (_, index) => rowsByPage2.get(index + 1) || []).flat();
    if (rowsByPage2.size !== confirmedPageCount || rows.length !== total || collectedIds.size !== total) {
      throw actionError5(
        "\u5546\u54C1\u5217\u8868\u5E94\u6709 " + total + " \u6761\uFF0C\u5B9E\u9645\u5B8C\u6574\u53BB\u91CD\u540E\u4E3A " + collectedIds.size + " \u6761\uFF0C\u672C\u6B21\u4E0D\u4FDD\u5B58\u3002",
        "DMP_SHOP_INSIGHT_ITEM_LIST_INCOMPLETE"
      );
    }
    await progress.drain();
    const latest = await readContext();
    assertSameCollectionContext(initial, latest);
    (0, import_plugins23.updateActionStatus)({ phase: "running", message: "\u6B63\u5728\u751F\u6210\u5546\u54C1\u5217\u8868 CSV...", progress: 92 });
    const saved = await save({
      path: "\u8FBE\u6469\u76D8/" + safeFilePart(initial.shopName, "\u5F53\u524D\u5E97\u94FA") + "/\u8D27\u54C1\u6D1E\u5BDF/\u5168\u5E97\u6D1E\u5BDF",
      tables: [buildDmpShopInsightItemListCsv(initial, rows)],
      resourceCacheMetadata: {
        kind: DMP_SHOP_INSIGHT_ITEM_LIST_RESOURCE_KIND,
        shopId: initial.shopId,
        shopName: initial.shopName,
        datasetKey: initial.datasetKey,
        itemListResourceKey: dmpShopInsightItemListResourceKey(initial),
        beginDate: initial.beginDate,
        endDate: initial.endDate,
        peerBeginDate: initial.peerBeginDate,
        peerEndDate: initial.peerEndDate,
        conditions: initial.itemList.conditions,
        filterLabels: initial.itemList.filterLabels,
        selectedInds: initial.itemList.conditions.selectedInds,
        pageSize: DMP_SHOP_INSIGHT_ITEM_LIST_PAGE_SIZE,
        pageCount: confirmedPageCount,
        count: rows.length
      }
    });
    if (!saved.ok || !saved.saved.length) {
      throw actionError5(saved.message || "\u5546\u54C1\u5217\u8868 CSV \u4FDD\u5B58\u5931\u8D25\u3002", "DMP_SHOP_INSIGHT_ITEM_LIST_SAVE_FAILED");
    }
    import_plugins23.logger.info("DMP shop insight items exported", {
      count: rows.length,
      pageCount: confirmedPageCount,
      fileCount: saved.saved.length
    });
    return {
      status: "done",
      runId,
      progress: 100,
      count: rows.length,
      collectedCount: rows.length,
      outputFiles: saved.saved.map((item) => item.path),
      fileIds: saved.saved.map((item) => item.fileId),
      dataDir: saved.dataDir,
      message: "\u5546\u54C1\u5217\u8868 " + rows.length + " \u884C CSV \u5DF2\u5BFC\u51FA"
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const code = errorCode7(error);
    import_plugins23.logger.warn("DMP shop insight item list export failed", { code, message });
    return { status: "error", runId, errorCode: code, message };
  } finally {
    progress?.stop();
  }
}

// packages/tx/dmp/shop-insight/category-action.ts
var import_plugins24 = require("@dabi/plugins");
function queryConditions(context) {
  const c = context.category;
  if (c.endDate !== context.endDate || c.period !== context.period || c.bizCode !== "dmp") throw Error("CONTEXT_NOT_READY");
  const params = {
    endDate: context.endDate,
    period: context.period,
    bizCode: c.bizCode,
    pageSize: c.pageSize || 5,
    orderIndicator: c.orderIndicator,
    orderType: c.orderType
  };
  if (!Number.isInteger(params.pageSize) || params.pageSize < 1 || params.pageSize > 100) throw Error("UNSUPPORTED_CONDITIONS");
  return params;
}
async function collectDmpShopInsightCategories(initial, io) {
  const conditions = queryConditions(initial), identity5 = stableString(conditions);
  const check = async () => {
    io.signal.throwIfAborted();
    const current = await io.read();
    io.signal.throwIfAborted();
    assertRequestedContext3({ shopId: initial.shopId, datasetKey: initial.datasetKey, dataSignature: initial.dataSignature }, current);
    if (stableString(queryConditions(current)) !== identity5) throw Error("CONTEXT_CHANGED");
  };
  const rows = /* @__PURE__ */ new Map(), waits = /* @__PURE__ */ new Set();
  const pages = [];
  let total;
  for (let page2 = 1; total === void 0 || page2 <= Math.ceil(total / conditions.pageSize); page2++) {
    if (page2 > 1) await io.wait(nextDmpShopInsightCategoryWaitMs(waits, io.random));
    await check();
    const expression2 = shopCateListQuery.buildExpression({
      endDate: conditions.endDate,
      period: conditions.period,
      pageSize: conditions.pageSize,
      orderIndicator: conditions.orderIndicator,
      orderType: conditions.orderType,
      page: page2,
      includeRaw: true
    });
    const result = record2(await io.evaluate(expression2));
    io.signal.throwIfAborted();
    if (result.ok !== true) {
      import_plugins24.logger.warn("DMP category export query failed", { page: page2, error: text(result.error) });
      if (/登录|Cookie|csrfId/.test(text(result.error))) throw Error("LOGIN_REQUIRED");
      if (/验证码|安全验证|风控/.test(text(result.error))) throw Error("RISK_CAPTCHA");
      if (/权限|无权/.test(text(result.error))) throw Error("PERMISSION_DENIED");
      throw Error("QUERY_FAILED");
    }
    const returnedTotal = record2(result.pager).total, list = result.categories;
    if (returnedTotal === null || returnedTotal === void 0 || returnedTotal === "" || !Number.isSafeInteger(Number(returnedTotal)) || Number(returnedTotal) < 0) throw Error("INVALID_TOTAL");
    if (total === void 0) total = Number(returnedTotal);
    if (Number(returnedTotal) !== total || !Array.isArray(list) || list.length !== Math.min(conditions.pageSize, Math.max(0, total - (page2 - 1) * conditions.pageSize))) throw Error("INCOMPLETE_PAGE");
    for (const value of list) {
      const row3 = record2(value), id = dmpShopInsightCategoryRowIdentity(row3);
      if (id === "name:" || rows.has(id)) throw Error("INVALID_ROW");
      rows.set(id, row3);
    }
    pages.push({ page: page2, result });
    await check();
    io.onProgress?.(rows.size, total);
  }
  await check();
  if (rows.size !== total) throw Error("INCOMPLETE_RESULT");
  return { shopId: initial.shopId, shopName: initial.shopName, conditions, total, categories: [...rows.values()], pages };
}
async function runDmpShopInsightCategoryExport(action, options = {}) {
  const runId = `dmp:shop-insight:category:${Date.now()}`;
  const signal = action.signal ?? new AbortController().signal;
  const read3 = async () => {
    signal.throwIfAborted();
    return (options.readContext ?? readCurrentDmpShopInsightContext)();
  };
  const wait4 = async (ms) => {
    signal.throwIfAborted();
    if (options.wait) await options.wait(ms);
    else await new Promise((resolve, reject) => {
      const abort = () => {
        clearTimeout(timer);
        reject(signal.reason);
      };
      const timer = setTimeout(() => {
        signal.removeEventListener("abort", abort);
        resolve();
      }, ms);
      signal.addEventListener("abort", abort, { once: true });
    });
    signal.throwIfAborted();
  };
  try {
    (0, import_plugins24.updateActionStatus)({ phase: "running", progress: 8, message: "\u6B63\u5728\u51C6\u5907\u7C7B\u76EE\u6570\u636E..." });
    const payload = record2(action.payload), first = await read3();
    assertRequestedContext3(payload, first);
    const key = text(payload.categoryResourceKey);
    if (key && key !== dmpShopInsightCategoryResourceKey(first)) throw Error("CONTEXT_CHANGED");
    const batch = await collectDmpShopInsightCategories(first, {
      read: read3,
      wait: wait4,
      signal,
      random: options.random,
      evaluate: options.evaluate ?? ((js) => import_plugins24.browser.eval(js, { timeoutMs: 45e3 })),
      onProgress: (count, total) => {
        if (total > 0) (0, import_plugins24.updateActionStatus)({ phase: "running", progress: 8 + Math.floor(count / total * 84), message: `\u6B63\u5728\u83B7\u53D6\u7C7B\u76EE\u6570\u636E\uFF1A${count}/${total} \u6761` });
      }
    });
    if (!batch.total) return { status: "error", runId, errorCode: "DMP_NO_DATA", message: "\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u7C7B\u76EE\u6570\u636E\u3002" };
    const table2 = buildDmpShopInsightCategoryCsv(first, batch.categories);
    (0, import_plugins24.updateActionStatus)({ phase: "running", progress: 94, message: "\u6B63\u5728\u4FDD\u5B58\u7C7B\u76EE\u6587\u4EF6..." });
    const saved = await (options.save ?? import_plugins24.saveCSV)({
      path: `\u8FBE\u6469\u76D8/${safeFilePart(first.shopName, "\u5F53\u524D\u5E97\u94FA")}/\u8D27\u54C1\u6D1E\u5BDF/\u5168\u5E97\u6D1E\u5BDF`,
      tables: [table2],
      signal,
      resourceCacheMetadata: { kind: DMP_SHOP_INSIGHT_CATEGORY_RESOURCE_KIND, datasetKey: stableString(batch.conditions), count: batch.total }
    });
    if (!saved.ok || !saved.saved.length) throw Error("SAVE_FAILED");
    return {
      status: "done",
      runId,
      progress: 100,
      count: batch.total,
      collectedCount: batch.total,
      outputFiles: saved.saved.map((f) => f.path),
      fileIds: saved.saved.map((f) => f.fileId),
      dataDir: saved.dataDir,
      message: `\u7C7B\u76EE\u6570\u636E ${batch.total} \u884C CSV \u5DF2\u5BFC\u51FA`
    };
  } catch (error) {
    const code = error instanceof Error ? error.message : String(error);
    import_plugins24.logger.warn("DMP category export failed", { error: code });
    const messages = {
      LOGIN_REQUIRED: "\u8BF7\u5148\u786E\u8BA4\u8FBE\u6469\u76D8\u5DF2\u767B\u5F55\uFF0C\u518D\u91CD\u65B0\u5BFC\u51FA\u7C7B\u76EE\u6570\u636E\u3002",
      RISK_CAPTCHA: "\u8BF7\u5148\u5728\u8FBE\u6469\u76D8\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1\uFF0C\u518D\u91CD\u65B0\u5BFC\u51FA\u3002",
      PERMISSION_DENIED: "\u5F53\u524D\u8D26\u53F7\u6682\u65E0\u67E5\u770B\u7C7B\u76EE\u6570\u636E\u7684\u6743\u9650\uFF0C\u8BF7\u786E\u8BA4\u540E\u91CD\u8BD5\u3002"
    };
    return {
      status: "error",
      runId,
      errorCode: signal.aborted ? "ACTION_CANCELLED" : "DMP_SHOP_INSIGHT_CATEGORY_EXPORT_FAILED",
      message: signal.aborted ? "\u7C7B\u76EE\u5BFC\u51FA\u5DF2\u505C\u6B62\u3002" : messages[code] ?? "\u7C7B\u76EE\u6570\u636E\u672A\u5B8C\u6574\u4FDD\u5B58\uFF0C\u8BF7\u786E\u8BA4\u5E97\u94FA\u3001\u65E5\u671F\u548C\u7C7B\u76EE\u6570\u636E\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002"
    };
  }
}

// packages/tx/dmp/shop-insight/match.ts
function matchDmpShopInsight(context) {
  return parseDmpUrl(context.url)?.route === DMP_SHOP_INSIGHT_ROUTE;
}

// packages/tx/dmp/shop-insight/index.ts
var DMP_SHOP_INSIGHT_OBSERVATIONS = [{
  id: "dmp-shop-insight-context",
  mode: "poll",
  intervalMs: 1e3,
  runImmediately: true
}];
var DMP_SHOP_INSIGHT_PROBE_TIMEOUT_MS = 750;
async function extractShopInsight(context) {
  const raw = await Promise.race([
    context.eval(DMP_SHOP_INSIGHT_PROBE_JS).catch(() => null),
    context.sleep(DMP_SHOP_INSIGHT_PROBE_TIMEOUT_MS).then(() => null)
  ]);
  const probe2 = normalizeDmpShopInsightProbe(raw);
  return probe2 ? { data: probe2, viewModel: buildDmpShopInsightViewModel(probe2) } : null;
}
var dmpShopInsightPage = {
  id: "dmp:shop-insight",
  match: matchDmpShopInsight,
  actions: {
    [DMP_SHOP_INSIGHT_EXPORT_CAPABILITY]: runDmpShopInsightExport,
    [DMP_SHOP_INSIGHT_CATEGORY_EXPORT_CAPABILITY]: runDmpShopInsightCategoryExport,
    [DMP_SHOP_INSIGHT_ITEM_LIST_EXPORT_CAPABILITY]: runDmpShopInsightItemListExport
  },
  observations: () => DMP_SHOP_INSIGHT_OBSERVATIONS,
  async observe(context) {
    if (context.event.mode !== "poll" || context.observation.id !== "dmp-shop-insight-context") return null;
    return extractShopInsight(context);
  },
  extract: extractShopInsight
};

// packages/tx/dmp/index.ts
var dmpPlatformPackage = {
  dataQueryScenes: { dmp: queryScene },
  dataQueries: dmpDataQueries,
  manifest: dmpPlatformManifest,
  pages: [dmpUniversalInsightPage, dmpItemInsightPage, dmpHomePage, dmpMarketOpportunityPage, dmpMarketRankPage, dmpCompetePage, dmpCompeteDetectPage, dmpGrowupPathPage, dmpShopInsightPage, dmpCategoryInsightPage, dmpAudiencePage],
  canOpenSidePanel({ url }) {
    const context = { url, tabId: null };
    return { openable: this.pages.some((page2) => page2.match(context)) };
  },
  resolveSidePanelNavigation({ previousUrl, url }) {
    return resolveDmpNavigation(previousUrl, url);
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  dmpAudiencePage,
  dmpCategoryInsightPage,
  dmpCompeteDetectPage,
  dmpCompetePage,
  dmpGrowupPathPage,
  dmpHomePage,
  dmpMarketRankPage,
  dmpPlatformPackage,
  dmpShopInsightPage
});
