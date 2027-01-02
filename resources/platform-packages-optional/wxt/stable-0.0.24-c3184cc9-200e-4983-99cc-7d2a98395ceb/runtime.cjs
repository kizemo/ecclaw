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

// packages/tx/wxt/index.ts
var wxt_exports = {};
__export(wxt_exports, {
  default: () => wxt_default,
  wxtPlatformPackage: () => wxtPlatformPackage
});
module.exports = __toCommonJS(wxt_exports);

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
function pageIdentityExpression(url, read10, waitMs) {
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
      const ready = (() => { ${read10} })();
      if (ready) return { origin: location.origin, documentId: performance.timeOrigin, loginUserId, sellerNick, shopName, accountNick };
      if (Date.now() >= deadline) break;
      await new Promise(resolve => setTimeout(resolve, 200));
    } while (true);
    throw new Error('ACCOUNT_IDENTITY_UNCONFIRMED: \u5F53\u524D\u5E73\u53F0\u8D26\u53F7\u4FE1\u606F\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u7B49\u5F85\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5');
  })()`;
}
function merchantQueryScene(url, read10, details) {
  return {
    url,
    loginUrl: url,
    loginExpression: loginExpression(url),
    async prepare(context) {
      const expression = (waitMs) => pageIdentityExpression(url, read10, waitMs);
      const page = await context.evaluate(expression(Math.min(2e4, Math.max(0, context.timeoutMs - 1e3))));
      let actor = context.identity ?? (page.loginUserId && page.sellerNick ? { loginUserId: page.loginUserId, sellerNick: page.sellerNick } : void 0);
      if (!actor) actor = workbenchIdentity(await context.readDocument("https://myseller.taobao.com/home.htm"));
      const shop = details ? await context.evaluate(details(Math.max(1, context.timeoutMs - 1e3))) : void 0;
      const identity14 = confirmSceneIdentity({ ...page, ...shop }, actor);
      return { identity: identity14, guardExpression: `(async () => {
        const current = await (${expression(0)});
        if (['origin', 'documentId', 'loginUserId', 'sellerNick', 'shopName', 'accountNick'].some(key => current[key] !== ${JSON.stringify(page)}[key])) throw new Error('TARGET_IDENTITY_CHANGED: \u5F53\u524D\u5E73\u53F0\u8D26\u53F7\u6216\u9875\u9762\u5DF2\u53D8\u5316\uFF0C\u5DF2\u505C\u6B62\u53D6\u6570');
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
function confirmSceneIdentity(page, actor) {
  if (!page.loginUserId && !page.sellerNick) throw new SceneError("ACCOUNT_IDENTITY_UNCONFIRMED", "\u672A\u80FD\u786E\u8BA4\u5F53\u524D\u5E73\u53F0\u767B\u5F55\u8D26\u53F7\uFF0C\u5DF2\u505C\u6B62\u53D6\u6570");
  if (page.loginUserId && page.loginUserId !== actor.loginUserId || page.sellerNick && page.sellerNick !== actor.sellerNick) {
    throw new SceneError("ACCOUNT_MISMATCH", "\u5F53\u524D\u5E73\u53F0\u8D26\u53F7\u4E0E\u5171\u4EAB\u767B\u5F55\u73AF\u5883\u4E0D\u4E00\u81F4\uFF0C\u5DF2\u505C\u6B62\u53D6\u6570");
  }
  return {
    origin: page.origin,
    documentId: page.documentId,
    loginUserId: actor.loginUserId,
    sellerNick: actor.sellerNick,
    shopName: page.shopName || actor.shopName || ""
  };
}

// packages/tx/wxt/query-scene.ts
var queryScene = merchantQueryScene("https://one.alimama.com/index.html", `
  const user = config('onebp.user') || config('mx.user');
  if (id(user?.meta?.memberId)) sellerNick = text(user.meta.nickName);
  return !!sellerNick;
`);

// packages/tx/wxt/keyword-association/index.ts
var import_plugins = require("@dabi/plugins");

// packages/tx/wxt/report-directory.ts
function reportDirectory(shopName, reportName) {
  const shop = shopName.split(/[:：]/, 1)[0].trim().replace(/[\\/*?"<>|\u0000-\u001f]/g, "_").replace(/[. ]+$/g, "");
  if (!shop) throw Error("SHOP_NAME_NOT_READY");
  return `\u4E07\u76F8\u53F0/${shop}/${reportName}`;
}

// packages/tx/wxt/report-common/model.ts
var canonical = (v) => JSON.stringify(v, (_k, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x);
function hash(v) {
  let h = 0xcbf29ce484222325n;
  for (const b of new TextEncoder().encode(canonical(v))) h = BigInt.asUintN(64, (h ^ BigInt(b)) * 0x100000001b3n);
  return h.toString(16);
}
var period = (s) => `${s.start} \u81F3 ${s.end}`;
function validate(s) {
  if (!s?.ready || !s.account || !/^\d{4}-\d{2}-\d{2}$/.test(s.start) || !/^\d{4}-\d{2}-\d{2}$/.test(s.end) || s.start > s.end || !s.metrics.length) throw Error("REPORT_NOT_READY");
  const l = s.list;
  if (!Number.isInteger(l.offset) || l.offset < 0 || !Number.isInteger(l.size) || l.size < 1 || !Number.isInteger(l.total) || l.total < 0 || !l.columns.length || l.rows.length !== Math.min(l.size, Math.max(0, l.total - l.offset)) || l.rows.some((r) => !r.id || r.cells.length !== l.columns.length) || new Set(l.rows.map((r) => r.id)).size !== l.rows.length) throw Error("LIST_INCOMPLETE");
}
function buildReportTable(s, kind, records, title, label) {
  validate(s);
  const name = `${title}_${label}_${s.start}_${s.end}.csv`;
  if (kind === "details") {
    if (!s.list.total) throw Error("NO_DATA");
    if (records.length !== s.list.total || new Set(records.map((r) => r.id)).size !== records.length || records.some((r) => r.cells.length !== s.list.columns.length)) throw Error("LIST_INCOMPLETE");
    return { fileName: name, columns: s.list.columns.map((header, i) => ({ key: String(i), header, format: "text" })), rows: records.map((r) => Object.fromEntries(r.cells.map((v, i) => [String(i), v]))) };
  }
  if (!s.trend.rows.length) throw Error("NO_DATA");
  const rows = [[title, label], ["\u5E97\u94FA", s.shopName], ["\u6570\u636E\u5468\u671F", period(s)], ["\u7B5B\u9009\u6761\u4EF6", s.summaryLabels.join("\uFF1B")], ...s.comparison ? [["\u5BF9\u6BD4\u5468\u671F", s.comparisonDates.join(" \u81F3 ")]] : [], [], ["\u6838\u5FC3\u6570\u636E"], ["\u6307\u6807", "\u5F53\u524D\u5468\u671F\u6570\u503C", ...s.comparison ? ["\u5BF9\u6BD4\u5468\u671F\u6570\u503C", "\u53D8\u5316\u7387"] : []], ...s.metrics.map((m) => [m.name, m.value, ...s.comparison ? [m.comparison, m.change] : []]), [], ["\u65F6\u95F4\u660E\u7EC6"], s.trend.headers, ...s.trend.rows];
  const width = Math.max(...rows.map((r) => r.length));
  return { fileName: name, columns: Array.from({ length: width }, (_, i) => ({ key: String(i), header: "", format: "text" })), rows: rows.map((r) => Object.fromEntries(Array.from({ length: width }, (_, i) => [String(i), r[i] ?? ""]))) };
}

// packages/tx/wxt/keyword-association/model.ts
var columns = ["\u63A8\u8350\u5173\u952E\u8BCD", "\u63A8\u8350\u7406\u7531", "\u641C\u7D22\u6307\u6570", "\u7ADE\u4E89\u6307\u6570", "\u5E02\u573A\u70B9\u51FB\u7387", "\u5E02\u573A\u70B9\u51FB\u8F6C\u5316\u7387", "\u5E02\u573A\u5E73\u5747\u51FA\u4EF7\uFF08\u5143\uFF09"];
function matches(url) {
  try {
    const u = new URL(url), [path, query] = u.hash.split("?"), p = new URLSearchParams(query);
    if (u.origin !== "https://one.alimama.com" || u.pathname !== "/index.html" || p.get("bizCode") !== "onebpSearch") return false;
    if (path === "#!/manage/search-detail") return (!p.has("mx_bizCode") || p.get("mx_bizCode") === "onebpSearch") && /^\d+$/.test(p.get("campaignId") ?? "") && /^\d+$/.test(p.get("adgroupId") ?? "");
    return path === "#!/main/index" && p.get("promotionScene") === "promotion_scene_search_detent";
  } catch {
    return false;
  }
}
var unitIdentity = (s) => {
  const unit = s.unit ?? s.context;
  return unit ? { campaignId: unit.campaignId, adgroupId: unit.adgroupId } : void 0;
};
var conversationKey = (s) => {
  const unit = unitIdentity(s);
  return `wxt:keyword-association:${s.account}:${s.day}${unit ? `:campaign:${unit.campaignId}:adgroup:${unit.adgroupId}` : ""}`;
};
var identity = (s) => ({ targetKey: `wxt:keyword-association:${s.account}`, resourceKind: "wxt-keyword-association", sourceIdentity: hash({ word: s.word, day: s.day, ...s.context ? { context: s.context } : {} }), cacheDateBucket: false });
var fingerprint = (s) => canonical(s);
function table(s, result) {
  const number = (v, kind) => v == null ? "" : kind === "percent" ? (v * 100).toFixed(2) + "%" : v.toFixed(kind === "integer" ? 0 : 2);
  if (result.word !== s.word || result.count !== result.list.length) throw Error("INCOMPLETE_RESULT");
  const headers = s.context ? [...columns.slice(0, 2), "\u76F8\u5173\u6027", "\u9884\u4F30\u8D28\u91CF\u5206", "\u9884\u4F30\u5C55\u73B0\u91CF", ...columns.slice(2)] : columns;
  const rows = result.list.map((r) => [r.word, r.reasonTagList.map((t) => t.name).join("\uFF1B"), ...s.context ? [r.relevance ?? "", r.qualityScore ?? "", r.estimatedImpressions ?? ""] : [], number(r.searchIndex, "integer"), number(r.competitionIndex, "integer"), number(r.marketClickRate, "percent"), number(r.marketClickConversionRate, "percent"), number(r.marketAverageBid, "money")]);
  if (!s.open || !s.ready || !s.word || !s.account || !s.shopName || rows.some((r) => r.length !== headers.length)) throw Error("NOT_READY");
  if (!rows.length) throw Error("NO_DATA");
  const word = s.word.replace(/[\\/*?"<>|\u0000-\u001f]/g, "_");
  return { fileName: `\u8054\u60F3\u8BCD\u6570\u636E_${word}_${s.day}.csv`, columns: headers.map((header, i) => ({ key: String(i), header, format: "text" })), rows: rows.map((r) => Object.fromEntries(r.map((v, i) => [String(i), v]))) };
}

// packages/tx/wxt/data-require/keyword-association.ts
function createKeywordAssociationRuntime() {
  async function query(args) {
    if (typeof args?.word !== "string" || !args.word.trim()) throw Error("INVALID_WORD");
    if (location.origin !== "https://one.alimama.com") throw Error("INVALID_SITE");
    if (args.context && (!/^\d+$/.test(args.context.campaignId) || !/^\d+$/.test(args.context.adgroupId) || !Number.isSafeInteger(args.context.materialId) || args.context.materialId <= 0)) throw Error("INVALID_CONTEXT");
    const word = args.word.trim(), controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3e4);
    const post = async (path, body) => {
      const response = await fetch(path, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: controller.signal });
      if (!response.ok) throw Error("REQUEST_FAILED");
      const result = await response.json();
      if (result?.info?.ok !== true) throw Error("ACCESS_OR_QUERY_FAILED");
      return result.data;
    };
    try {
      const access = await post("/member/checkAccess.json", { bizCode: "universalBP" });
      const csrfId = access?.accessInfo?.csrfId, loginPointId = access?.loginPointId;
      if (typeof csrfId !== "string" || !csrfId || typeof loginPointId !== "string" || !loginPointId) throw Error("LOGIN_REQUIRED");
      const data = await post("/bidword/suggest/kr/list.json?csrfId=" + encodeURIComponent(csrfId) + "&bizCode=onebpSearch", { bizCode: "onebpSearch", type: "kr_byword", ...args.context ?? {}, word, csrfId, loginPointId });
      if (!Array.isArray(data?.list) || !Number.isSafeInteger(data.count) || data.count < 0 || data.list.length !== data.count) throw Error("INCOMPLETE_RESULT");
      const metric = (value) => {
        if (value == null) return null;
        if (typeof value !== "number" || !Number.isFinite(value)) throw Error("INVALID_METRIC");
        return value;
      };
      const list = data.list.map((row) => {
        if (typeof row?.word !== "string" || !row.word.trim() || row.reasonTagList != null && !Array.isArray(row.reasonTagList)) throw Error("INVALID_ROW");
        const reasonTagList = (row.reasonTagList ?? []).filter((tag) => ["HOT", "BEST"].includes(tag?.type)).map((tag) => {
          if (typeof tag.name !== "string") throw Error("INVALID_TAG");
          return { type: tag.type, name: tag.name };
        });
        let extra = {};
        if (args.context) {
          const relevanceNames = { 0: "\u5168\u90E8", 1: "\u5DEE", 2: "\u4E2D", 3: "\u597D" };
          if (row.relevanceType != null && !Object.hasOwn(relevanceNames, String(row.relevanceType))) throw Error("INVALID_RELEVANCE");
          const quality = row.qscore == null || row.qscore === "-" ? "" : String(row.qscore);
          if (quality && !/^(10|[0-9])$/.test(quality)) throw Error("INVALID_QUALITY");
          if (row.impression != null && typeof row.impression !== "string" && !(typeof row.impression === "number" && Number.isFinite(row.impression))) throw Error("INVALID_IMPRESSION");
          extra = { relevance: row.relevanceType == null ? "" : relevanceNames[String(row.relevanceType)], qualityScore: quality, estimatedImpressions: row.impression == null || row.impression === "-" ? "" : String(row.impression).trim() };
        }
        return { ...extra, word: row.word, reasonTagList, searchIndex: metric(row.searchIndex), competitionIndex: metric(row.competitionIndex), marketClickRate: metric(row.marketClickRate), marketClickConversionRate: metric(row.marketClickConversionRate), marketAverageBid: metric(row.marketAverageBid) };
      });
      return { word, count: data.count, list };
    } finally {
      clearTimeout(timer);
    }
  }
  return { query };
}
var keywordAssociationExpression = (word, context) => `(${createKeywordAssociationRuntime.toString()})().query(${JSON.stringify({ word, ...context ? { context } : {} })})`;

// packages/tx/wxt/keyword-association/probe.ts
function readAssociation() {
  const now = /* @__PURE__ */ new Date();
  const day2 = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const out = { open: false, ready: false, account: "", shopName: "", word: "", day: day2 };
  const visible = (element) => {
    if (element.getClientRects().length === 0) return false;
    for (let node = element; node; node = node.parentElement) {
      if (node.hasAttribute("hidden") || node.getAttribute("aria-hidden") === "true") return false;
      const style = typeof getComputedStyle === "function" ? getComputedStyle(node) : null;
      if (style && (style.display === "none" || style.visibility === "hidden" || style.visibility === "collapse" || style.opacity === "0")) return false;
    }
    return true;
  };
  const find = (path) => Array.from(document.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === path && visible(e));
  const view = (e) => Object.values(e?.vframe ?? {}).find((v) => typeof v?.updater?.get === "function");
  const clean = (v) => String(v ?? "").replace(/[\ue000-\uf8ff]/g, "").replace(/\s+/g, " ").trim();
  try {
    const parentElement = find("onebp/views/pages/main/bidword/word-list"), parent = view(parentElement)?.updater.get();
    const [route3, query] = location.hash.split("?"), detail = route3 === "#!/manage/search-detail", params = new URLSearchParams(query);
    if (detail && /^\d+$/.test(params.get("campaignId") ?? "") && /^\d+$/.test(params.get("adgroupId") ?? "")) out.unit = { campaignId: params.get("campaignId"), adgroupId: params.get("adgroupId") };
    const root = view(find(detail ? "onebp/views/pages/manage/search" : "onebp/views/pages/main/index"))?.updater.get();
    const meta = root?.user?.meta ?? parent?.user?.meta;
    out.account = clean(meta?.memberId);
    out.shopName = clean(meta?.nickName).split(/[:：]/, 1)[0].trim();
    if (!parent || parent.bizCode !== "onebpSearch") return out;
    out.open = true;
    if (parent.user?.meta?.memberId && clean(parent.user.meta.memberId) !== out.account) return out;
    if (detail) {
      const campaignId = clean(parent.campaignId), adgroupId = clean(parent.adgroupId), materialId = Number(parent.materialId);
      if (root?.biz?.code !== "onebpSearch" || root.params?.bizCode !== "onebpSearch" || !/^\d+$/.test(campaignId) || !/^\d+$/.test(adgroupId) || !Number.isSafeInteger(materialId) || materialId <= 0) return out;
      if (campaignId !== params.get("campaignId") || adgroupId !== params.get("adgroupId") || campaignId !== clean(root.params.campaignId) || adgroupId !== clean(root.params.adgroupId)) return out;
      out.context = { campaignId, adgroupId, materialId };
    }
    const input = Array.from(parentElement.querySelectorAll('[mx-view^="onebp/gallery-local/lg-suggest/index"] input[type="text"]')).find(visible);
    out.word = input?.value.trim() ?? "";
    if (!input || !out.word || !out.account || !out.shopName) return out;
    out.ready = true;
  } catch {
    out.ready = false;
  }
  return out;
}
var PROBE = `(${readAssociation.toString()})()`;

// packages/tx/wxt/keyword-association/index.ts
var ACTION = "wxt.keyword-association.export";
var INPUT_REQUIRED_MESSAGE = "\u8BF7\u5148\u5728\u641C\u7D22\u8BCD\u8054\u60F3\u6846\u8F93\u5165\u5173\u952E\u8BCD";
function viewModel(s, url) {
  const key = conversationKey(s), saved = identity(s), available = s.ready;
  const resource = {
    id: `wxt:keyword-association:${saved.sourceIdentity}`,
    title: "\u8054\u60F3\u8BCD\u6570\u636E",
    type: "data-table",
    previewable: true,
    actions: [{ id: "download", type: "download", capability: ACTION, label: "\u5BFC\u51FA", defaultState: "ready", tooltip: available ? "\u67E5\u8BE2\u5E76\u5BFC\u51FA\u8F93\u5165\u6846\u4E2D\u5173\u952E\u8BCD\u7684\u8054\u60F3\u8BCD\u4E0E\u5E02\u573A\u6307\u6807" : INPUT_REQUIRED_MESSAGE, payload: { snapshot: s }, metadata: {
      ...available ? { initialProgress: 8 } : {},
      runningMessage: available ? "\u6B63\u5728\u6574\u7406\u8054\u60F3\u8BCD\u6570\u636E" : INPUT_REQUIRED_MESSAGE,
      runningLabel: "\u5BFC\u51FA\u4E2D",
      doneLabel: "\u9884\u89C8",
      doneTooltip: "\u8054\u60F3\u8BCD\u6570\u636E\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8",
      errorLabel: "\u91CD\u8BD5",
      referenceOutputFromCache: true,
      ...available ? { cacheResourceKind: saved.resourceKind, cacheSourceIdentity: saved.sourceIdentity, cacheDateBucket: false } : {}
    } }],
    metadata: { cardActionId: "download", doneAction: "preview" }
  };
  return { data: s, viewModel: {
    schemaVersion: 1,
    site: "generic",
    platform: "taobao-family",
    module: "wxt-keyword-association",
    pageType: "seller-admin",
    identity: { key, stableKey: key, sourceUrl: url, sourceTitle: "\u4E07\u76F8\u53F0 \xB7 \u6DFB\u52A0\u5173\u952E\u8BCD", entityType: "report", entityId: "keyword-association" },
    scope: { entityKey: key, cacheKey: saved.targetKey, datasetKey: saved.sourceIdentity },
    refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    card: { title: "\u4E07\u76F8\u53F0 > \u8425\u9500\u63D2\u4EF6", sections: [{ id: "association-export", kind: "resources", title: "\u8054\u60F3\u8BCD", resourceIds: [resource.id] }] },
    resources: [resource],
    references: [{ token: "@\u8054\u60F3\u8BCD\u6570\u636E", label: "\u8054\u60F3\u8BCD\u6570\u636E", resourceId: resource.id, bindToResource: true, onPrepareError: "stop" }],
    suggestions: [{
      id: "association-analyze",
      label: "\u5206\u6790\u8054\u60F3\u8BCD\u6570\u636E",
      prompt: "\u5206\u6790\u8FD9\u5F20\u4E07\u76F8\u53F0\u8054\u60F3\u8BCD\u62A5\u8868 @\u8054\u60F3\u8BCD\u6570\u636E",
      requiredResources: [{ resourceId: resource.id, actionId: "download" }]
    }],
    interaction: { composerEnabled: true },
    message: [
      "\u5DF2\u7ECF\u8BFB\u53D6\u5F53\u524D\u4E07\u76F8\u53F0\u6DFB\u52A0\u5173\u952E\u8BCD\u9875\u9762 \u{1F447}",
      "\u5F53\u524D\u8BC6\u522B\u5230 1 \u5F20\u53EF\u5BFC\u51FA\u7684\u62A5\u8868",
      "\u5728\u5BF9\u8BDD\u4E2D\u8F93\u5165 @ \u53EF\u4EE5\u5F15\u7528\u5F53\u524D\u62A5\u8868"
    ].join("\n")
  } };
}
var run = async (c) => {
  const runId = `wxt-association-${Date.now()}`;
  try {
    const expected = c.payload?.snapshot;
    if (c.capability !== ACTION || !matches(String(await (0, import_plugins.evalPage)("location.href")))) throw Error("CHANGED");
    const current2 = await (0, import_plugins.evalPage)(PROBE);
    if (!current2.open || !current2.ready || !current2.word) throw Error("WORD_REQUIRED");
    if (expected?.account && current2.account !== expected.account) throw Error("CHANGED");
    if (expected && canonical(unitIdentity(expected)) !== canonical(unitIdentity(current2))) throw Error("CHANGED");
    if (expected?.context && canonical(expected.context) !== canonical(current2.context)) throw Error("CHANGED");
    const resourceIdentity = identity(current2), cache = import_plugins.resourceCache.get(resourceIdentity);
    let files = cache.phase === "ready" && cache.fileId && cache.outputPath && cache.metadata?.complete === true ? [{ fileId: cache.fileId, path: cache.outputPath }] : [];
    let count2 = files.length && typeof cache.metadata?.records === "number" ? cache.metadata.records : void 0;
    if (!files.length) {
      (0, import_plugins.updateActionStatus)({ phase: "running", progress: 8, message: "\u6B63\u5728\u6574\u7406\u8054\u60F3\u8BCD\u6570\u636E" });
      const data = await (0, import_plugins.evalPage)(keywordAssociationExpression(current2.word, current2.context), { timeoutMs: 35e3 });
      const csv = table(current2, data);
      count2 = data.count;
      (0, import_plugins.updateActionStatus)({ phase: "running", progress: 80, message: "\u6B63\u5728\u6838\u5BF9\u8054\u60F3\u8BCD\u6570\u636E" });
      const final = await (0, import_plugins.evalPage)(PROBE);
      if (!matches(String(await (0, import_plugins.evalPage)("location.href"))) || fingerprint(final) !== fingerprint(current2)) throw Error("CHANGED");
      (0, import_plugins.updateActionStatus)({ phase: "running", progress: 94, message: "\u6B63\u5728\u4FDD\u5B58\u8054\u60F3\u8BCD\u6570\u636E" });
      const saved = await import_plugins.resourceCache.run(resourceIdentity, () => (0, import_plugins.saveCSV)({ path: reportDirectory(current2.shopName, current2.context ? `\u8054\u60F3\u8BCD/\u5355\u5143${current2.context.adgroupId}` : "\u8054\u60F3\u8BCD"), tables: [csv], resourceCacheMetadata: { complete: true, records: count2 } }));
      if (!saved.ok || saved.saved.length !== 1 || !saved.saved[0].fileId) throw Error("SAVE_FAILED");
      files = saved.saved;
    } else {
      const final = await (0, import_plugins.evalPage)(PROBE);
      if (!matches(String(await (0, import_plugins.evalPage)("location.href"))) || fingerprint(final) !== fingerprint(current2)) throw Error("CHANGED");
    }
    const description = `\u8054\u60F3\u8BCD\u6570\u636E\uFF1B\u641C\u7D22\u8BCD\uFF1A${current2.word}${current2.context ? `\uFF1B\u5355\u5143ID\uFF1A${current2.context.adgroupId}` : ""}\uFF1B\u83B7\u53D6\u65E5\u671F\uFF1A${current2.day}${count2 == null ? "" : `\uFF1B\u5171${count2}\u4E2A\u5173\u952E\u8BCD`}\u3002\u5E02\u573A\u5E73\u5747\u51FA\u4EF7\u5355\u4F4D\u4E3A\u5143\u3002`;
    return { status: "done", runId, message: "\u8054\u60F3\u8BCD\u6570\u636E\u5DF2\u4FDD\u5B58\u3002", count: count2, outputFiles: files.map((f) => f.path), fileIds: files.map((f) => f.fileId), context: { persistReferenceResult: true, referenceOutputFiles: files.map((f) => f.path), referenceMarkdown: description, summary: description } };
  } catch (error) {
    const code = error instanceof Error ? error.message : String(error);
    import_plugins.logger.debug("Wxt keyword association export failed", { code });
    return { status: "error", runId, errorCode: "WXT_ASSOCIATION_EXPORT_FAILED", message: code === "WORD_REQUIRED" ? INPUT_REQUIRED_MESSAGE : code === "NO_DATA" ? "\u5F53\u524D\u641C\u7D22\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u8054\u60F3\u8BCD\u3002" : code === "CHANGED" ? "\u8F93\u5165\u7684\u5173\u952E\u8BCD\u6216\u9875\u9762\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u8F93\u5165\u91CD\u65B0\u5BFC\u51FA\u3002" : "\u8054\u60F3\u8BCD\u6570\u636E\u6682\u672A\u4FDD\u5B58\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002" };
  }
};
function createAssociationPage() {
  const seen = /* @__PURE__ */ new Map();
  const read10 = async (c) => {
    if (!matches(c.url)) return null;
    const s = await c.eval(PROBE);
    const id2 = String(c.tabId ?? c.pageIdentity);
    if (!s.account || !s.day) return null;
    const stamp = canonical(s), previous = seen.get(id2);
    seen.set(id2, stamp);
    if (seen.size > 30) seen.delete(seen.keys().next().value);
    if (s.ready && previous !== stamp) return null;
    return viewModel(s, c.url);
  };
  return { id: "wxt:keyword-association", match: (c) => matches(c.url), extract: async (c) => {
    for (let i = 0; i < 3; i++) {
      const result = await read10(c);
      if (result) return result;
      await c.sleep(500);
    }
    return null;
  }, actions: { [ACTION]: run }, observations: (c) => matches(c.url) ? [{ id: "keyword-association-state", mode: "poll", lifecycle: "page", intervalMs: 1500, runImmediately: true }] : [], observe: (c) => read10(c) };
}
var associationPage = createAssociationPage();

// packages/tx/shared/page-integrity.ts
var nonnegativeInteger = (value) => typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
function isCompleteListPage(page) {
  const { totalCount, offset, pageSize, returnedCount } = page;
  if (!nonnegativeInteger(totalCount) || !nonnegativeInteger(offset) || !nonnegativeInteger(pageSize) || pageSize === 0 || !nonnegativeInteger(returnedCount)) return false;
  return returnedCount === Math.min(pageSize, Math.max(0, totalCount - offset));
}

// packages/tx/wxt/data-queries/report-item-domains.ts
function itemReportDomains(value) {
  if (value == null) return ["promotion"];
  if (!Array.isArray(value) || !value.every((domain) => typeof domain === "string" && domain.trim().length > 0)) {
    throw Error("\u5546\u54C1\u62A5\u8868\u7684\u7EF4\u5EA6\u9009\u62E9\u65E0\u6548\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u3002");
  }
  return [.../* @__PURE__ */ new Set(["promotion", ...value])];
}

// packages/tx/wxt/data-queries/report-reuse.ts
var object = (v) => !!v && typeof v === "object" && !Array.isArray(v);
var day = (now) => new Date(Date.parse(now) + 8 * 36e5).toISOString().slice(0, 10);
var date = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v + "T00:00:00Z")) && (/* @__PURE__ */ new Date(v + "T00:00:00Z")).toISOString().slice(0, 10) === v;
var historical = (start, end, today) => date(start) && date(end) && start <= end && end < today;
function readIdentity(localDates, startDays, endDays) {
  if (location.origin !== "https://one.alimama.com") throw Error("\u5F53\u524D\u9875\u9762\u5DF2\u53D8\u5316\uFF0C\u8BF7\u8FD4\u56DE\u4E07\u76F8\u53F0\u540E\u91CD\u65B0\u53D6\u6570\u3002");
  if (document.readyState !== "complete") return null;
  const roots = Array.from(document.querySelectorAll("[mx-view]")).filter((e) => {
    const path = e.getAttribute("mx-view")?.split("?")[0] ?? "";
    return path === "onebp/views/pages/home/index" || /^onebp\/views\/pages\/report\/[^/]+$/.test(path);
  });
  const identities = roots.map((e) => {
    const view = Object.values(e.vframe ?? {}).find((v) => typeof v?.updater?.get === "function");
    const meta = view?.updater.get()?.user?.meta;
    if (!meta?.memberId || typeof meta.nickName !== "string") return null;
    return { memberId: String(meta.memberId), shopName: meta.nickName.split(/[:：]/, 1)[0].trim() };
  }).filter((v) => !!v && /^[1-9]\d*$/.test(v.memberId) && !!v.shopName);
  if (identities.some((v) => v.memberId !== identities[0].memberId || v.shopName !== identities[0].shopName)) throw Error("\u5F53\u524D\u5E97\u94FA\u4FE1\u606F\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u786E\u8BA4\u767B\u5F55\u5E97\u94FA\u540E\u91CD\u65B0\u53D6\u6570\u3002");
  if (!identities.length) return null;
  const now = /* @__PURE__ */ new Date();
  const fmt = (d) => localDates ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` : d.toISOString().slice(0, 10);
  const ago = (n) => {
    const d = new Date(now);
    d.setDate(d.getDate() - n);
    return fmt(d);
  };
  return { ...identities[0], today: fmt(now), startTime: ago(startDays), endTime: ago(endDays) };
}
function identityExpression(config) {
  return `(${readIdentity.toString()})(${config.rptType === "creative"},${config.defaults.startDaysAgo},${config.defaults.endDaysAgo})`;
}
function abortable(pending, signal) {
  signal.throwIfAborted();
  return new Promise((resolve, reject) => {
    const abort = () => {
      signal.removeEventListener("abort", abort);
      reject(signal.reason);
    };
    signal.addEventListener("abort", abort, { once: true });
    pending.then(
      (value) => {
        signal.removeEventListener("abort", abort);
        resolve(value);
      },
      (error) => {
        signal.removeEventListener("abort", abort);
        reject(error);
      }
    );
    if (signal.aborted) abort();
  });
}
async function identify(config, context, waitMs = 0) {
  context.signal.throwIfAborted();
  if (!context.evaluate) throw Error("\u5F53\u524D\u5BA2\u6237\u7AEF\u6682\u4E0D\u652F\u6301\u6309\u5E97\u94FA\u4FDD\u5B58\u53D6\u6570\u7ED3\u679C\uFF0C\u8BF7\u66F4\u65B0\u5BA2\u6237\u7AEF\u540E\u91CD\u8BD5\u3002");
  const unavailable2 = () => Error("\u5C1A\u672A\u786E\u8BA4\u5F53\u524D\u5E97\u94FA\uFF0C\u8BF7\u7B49\u5F85\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002");
  const deadline = Date.now() + waitMs;
  const timeout = new AbortController();
  const signal = waitMs ? AbortSignal.any([context.signal, timeout.signal]) : context.signal;
  const timer = waitMs ? setTimeout(() => timeout.abort(unavailable2()), waitMs) : void 0;
  const expression = identityExpression(config);
  let identity14 = null;
  try {
    for (let attempt = 0; attempt <= (waitMs ? 25 : 0); attempt++) {
      signal.throwIfAborted();
      if (attempt && Date.now() >= deadline) break;
      identity14 = await abortable(context.evaluate(expression), signal);
      signal.throwIfAborted();
      if (identity14 || Date.now() >= deadline) break;
      await new Promise((resolve, reject) => {
        const finish = () => {
          signal.removeEventListener("abort", abort);
          resolve();
        };
        const abort = () => {
          clearTimeout(pause10);
          signal.removeEventListener("abort", abort);
          reject(signal.reason);
        };
        const pause10 = setTimeout(finish, Math.min(200, deadline - Date.now()));
        signal.addEventListener("abort", abort, { once: true });
        if (signal.aborted) abort();
      });
    }
  } finally {
    clearTimeout(timer);
  }
  context.signal.throwIfAborted();
  if (!identity14 || !/^[1-9]\d*$/.test(identity14.memberId) || !identity14.shopName || !date(identity14.today)) {
    throw unavailable2();
  }
  return identity14;
}
function complete(result, args, config) {
  if (!object(result) || result.ok !== true || result.mode !== args.mode || result.rptType !== config.rptType || !object(result.data)) return false;
  const data = result.data;
  const metrics = Array.isArray(args.queryFieldIn) ? args.queryFieldIn : config.fields;
  const metricRow = (row) => object(row) && metrics.some((key) => typeof key === "string" && Object.hasOwn(row, key));
  if (!Array.isArray(data.list) || !data.list.every(metricRow) || data.loading === true || data.fromRealTime === true) return false;
  if (data.count !== void 0 && (!Number.isSafeInteger(data.count) || data.count < 0)) return false;
  if (args.mode === "list") {
    if (config.rptType === "item_promotion" && Array.isArray(args.queryDomains) && args.queryDomains.includes("campaign")) {
      const validId = (v) => typeof v === "string" ? /^[1-9]\d*$/.test(v) : Number.isSafeInteger(v) && Number(v) > 0;
      if (!data.list.every((row) => validId(row.promotionId) && validId(row.campaignId))) return false;
    }
    return isCompleteListPage({
      totalCount: data.count,
      offset: args.offset,
      pageSize: args.pageSize,
      returnedCount: data.list.length
    });
  }
  return data.list.length > 0 || metricRow(data.sum) || data.count === 0;
}
function withReportReuse(declaration, config) {
  const expression = identityExpression(config);
  return {
    ...declaration,
    buildExpression(input) {
      const { __wxtReuse: expected, ...args } = input;
      const business = declaration.buildExpression(args);
      if (!object(expected)) return business;
      return `(async function(){
        const expected=${JSON.stringify(expected)};
        function check(){const current=${expression};if(!current||current.memberId!==expected.memberId||current.shopName!==expected.shopName||current.today!==expected.today)throw Error('\u5F53\u524D\u5E97\u94FA\u6216\u65E5\u671F\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u53D6\u6570\u3002');}
        check();const result=await (${business});check();return result;
      })()`;
    },
    reuse: {
      source_type: "tx",
      source_key: `wxt.report.${config.name.slice("report-".length)}`,
      data_version: 1,
      // Default accountScoped=true: never share a shop's advertising data.
      async prepare(input, context) {
        const { __wxtReuse: _ignored, ...original } = input;
        const bypass = () => ({ args: original, query: null });
        const mode = input.mode || "list";
        if (!["list", "sum", "trend"].includes(String(mode)) || config.defaults.forceRealTime) return bypass();
        if (input.startTime && !date(input.startTime) || input.endTime && !date(input.endTime)) return bypass();
        if (input.endTime && String(input.endTime) >= day(context.now)) return bypass();
        const current2 = await identify(config, context, 5e3);
        const args = {
          mode,
          startTime: input.startTime || current2.startTime,
          endTime: input.endTime || current2.endTime,
          splitType: input.splitType || config.defaults.splitType,
          effectEqual: input.effectEqual ?? 15,
          unifyType: input.unifyType || "zhai",
          queryFieldIn: input.queryFieldIn || config.fields
        };
        if (!historical(args.startTime, args.endTime, day(context.now)) || !historical(args.startTime, args.endTime, current2.today)) return bypass();
        if (config.rptType !== "creative" || mode !== "list") {
          args.vsType = input.vsType || "week";
          args.vsTime = input.vsTime || args.endTime;
          if (!date(args.vsTime) || String(args.vsTime) >= day(context.now) || String(args.vsTime) >= current2.today) return bypass();
        }
        if (mode === "list") {
          args.pageSize = input.pageSize || 20;
          args.offset = input.offset || 0;
          args.havingList = input.havingList || [];
          if (!Number.isSafeInteger(args.pageSize) || Number(args.pageSize) <= 0 || !Number.isSafeInteger(args.offset) || Number(args.offset) < 0 || !Array.isArray(args.havingList)) return bypass();
          if (config.rptType === "item_promotion") {
            const domains = itemReportDomains(input.queryDomains);
            if (domains.length > 1) args.queryDomains = domains;
          }
        }
        if (typeof args.splitType !== "string" || typeof args.unifyType !== "string" || typeof args.effectEqual !== "number" || !Number.isFinite(args.effectEqual) || !Array.isArray(args.queryFieldIn) || !args.queryFieldIn.every((v) => typeof v === "string") || args.vsType !== void 0 && typeof args.vsType !== "string") return bypass();
        const json = JSON.stringify(args, (_key, value) => {
          if (value === void 0 || typeof value === "function" || typeof value === "symbol" || typeof value === "bigint" || typeof value === "number" && !Number.isFinite(value)) throw Error("\u67E5\u8BE2\u6761\u4EF6\u65E0\u6548\uFF0C\u8BF7\u68C0\u67E5\u540E\u91CD\u8BD5\u3002");
          return value;
        });
        const query = { ...JSON.parse(json), memberId: current2.memberId, shopName: current2.shopName };
        return { args: { ...args, __wxtReuse: current2 }, query };
      },
      async canReuse(cached, prepared, context) {
        if (!prepared.query || !Number.isFinite(Date.parse(cached.fetched_at))) return false;
        const current2 = await identify(config, context);
        if (current2.memberId !== prepared.query.memberId || current2.shopName !== prepared.query.shopName || current2.today !== prepared.args.__wxtReuse?.today) throw Error("\u5F53\u524D\u5E97\u94FA\u6216\u65E5\u671F\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u53D6\u6570\u3002");
        return historical(prepared.args.startTime, prepared.args.endTime, current2.today) && historical(prepared.args.startTime, prepared.args.endTime, day(context.now)) && complete(cached.result, prepared.args, config);
      },
      async isComplete(result, prepared, context) {
        if (!prepared.query) return false;
        const current2 = await identify(config, context);
        if (current2.memberId !== prepared.query.memberId || current2.shopName !== prepared.query.shopName || current2.today !== prepared.args.__wxtReuse?.today) throw Error("\u5F53\u524D\u5E97\u94FA\u6216\u65E5\u671F\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u53D6\u6570\u3002");
        return historical(prepared.args.startTime, prepared.args.endTime, current2.today) && historical(prepared.args.startTime, prepared.args.endTime, day(context.now)) && complete(result, prepared.args, config);
      }
    }
  };
}

// packages/tx/wxt/data-queries/report-account.ts
function createReportAccountRuntime() {
  function createReportScript(CONFIG) {
    async function queryReport(params = {}) {
      const { csrfId, loginPointId } = await checkAccess();
      const now = /* @__PURE__ */ new Date();
      const fmt = (d) => d.toISOString().split("T")[0];
      const daysAgo = (n) => {
        const d = new Date(now);
        d.setDate(d.getDate() - n);
        return fmt(d);
      };
      const mode = params.mode || "list";
      const startTime = params.startTime || daysAgo(CONFIG.defaults.startDaysAgo);
      const endTime = params.endTime || daysAgo(CONFIG.defaults.endDaysAgo);
      const splitType = params.splitType || CONFIG.defaults.splitType;
      const effectEqual = params.effectEqual ?? 15;
      const unifyType = params.unifyType || "zhai";
      const queryFieldIn = params.queryFieldIn || CONFIG.fields;
      const vsType = params.vsType || "week";
      const vsTime = params.vsTime || endTime;
      const base = Object.assign({
        rptType: CONFIG.rptType,
        source: "baseReport",
        fromRealTime: !!CONFIG.defaults.forceRealTime || endTime === fmt(now),
        startTime,
        endTime,
        splitType,
        effectEqual,
        unifyType,
        queryFieldIn,
        vsType,
        vsTime
      }, CONFIG.baseExtras, {
        bizCode: "universalBP",
        csrfId,
        loginPointId
      });
      let body;
      switch (mode) {
        case "sum":
          body = Object.assign({}, base, { queryDomains: ["account"] });
          break;
        case "trend":
          body = Object.assign({}, base, { queryDomains: ["date"], moduleSource: "foldLine" });
          break;
        case "list":
        default:
          body = Object.assign({}, base, {
            queryDomains: CONFIG.listDomains,
            byPage: true,
            totalTag: true,
            needCountAccelerate: CONFIG.needCountAccelerate !== false,
            byPageWithoutCount: false,
            pageSize: params.pageSize || 20,
            offset: params.offset || 0,
            havingList: params.havingList || []
          });
          break;
      }
      const resp = await fetchWithTimeout("/report/query.json?csrfId=" + csrfId + "&bizCode=universalBP", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const res = await resp.json();
      return {
        ok: res.info?.ok,
        data: res.data,
        mode,
        rptType: CONFIG.rptType
      };
    }
    async function checkAccess() {
      const resp = await fetchWithTimeout("/member/checkAccess.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bizCode: "universalBP" })
      });
      const res = await resp.json();
      return {
        csrfId: res.data?.accessInfo?.csrfId || "",
        loginPointId: res.data?.loginPointId || ""
      };
    }
    function fetchWithTimeout(url, opts = {}, timeoutMs = 15e3) {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), timeoutMs);
      return fetch(url, Object.assign({}, opts, { signal: ctrl.signal })).finally(() => clearTimeout(t));
    }
    return async function(...args) {
      for (let _attempt = 0; _attempt <= 2; _attempt++) {
        try {
          return await queryReport(...args);
        } catch (e) {
          if (_attempt >= 2) throw e;
          await new Promise((r) => setTimeout(r, 1e3 + Math.random() * 2e3));
        }
      }
    };
  }
  var REPORT_CONFIG = {
    "name": "report-account",
    "title": "\u8425\u9500\u573A\u666F\u62A5\u8868",
    "pageUrl": "https://one.alimama.com/index.html#!/report/account?rptType=account",
    "rptType": "account",
    "listDomains": [
      "scene"
    ],
    "needCountAccelerate": true,
    "baseExtras": {},
    "defaults": {
      "startDaysAgo": 7,
      "endDaysAgo": 1,
      "splitType": "day",
      "forceRealTime": false
    },
    "fields": [
      "newAlipayInshopUv",
      "newAlipayInshopUvRate"
    ]
  };
  const query = createReportScript(REPORT_CONFIG);
  return { query, config: REPORT_CONFIG };
}
var reportAccountQuery = withReportReuse({
  scene: "alimama",
  description: "\u4E07\u76F8\u53F0\u8425\u9500\u573A\u666F\u62A5\u8868\uFF08mode=list/sum/trend\uFF09",
  args: {
    "mode": "list",
    "startTime": "YYYY-MM-DD \u9ED8\u8BA47\u5929\u524D",
    "endTime": "\u9ED8\u8BA4\u6628\u5929"
  },
  buildExpression(args) {
    return `(${createReportAccountRuntime.toString()})().query(${JSON.stringify(args)})`;
  }
}, createReportAccountRuntime().config);

// packages/tx/wxt/data-queries/report-campaign.ts
function createReportCampaignRuntime() {
  function createReportScript(CONFIG) {
    async function queryReport(params = {}) {
      const { csrfId, loginPointId } = await checkAccess();
      const now = /* @__PURE__ */ new Date();
      const fmt = (d) => d.toISOString().split("T")[0];
      const daysAgo = (n) => {
        const d = new Date(now);
        d.setDate(d.getDate() - n);
        return fmt(d);
      };
      const mode = params.mode || "list";
      const startTime = params.startTime || daysAgo(CONFIG.defaults.startDaysAgo);
      const endTime = params.endTime || daysAgo(CONFIG.defaults.endDaysAgo);
      const splitType = params.splitType || CONFIG.defaults.splitType;
      const effectEqual = params.effectEqual ?? 15;
      const unifyType = params.unifyType || "zhai";
      const queryFieldIn = params.queryFieldIn || CONFIG.fields;
      const vsType = params.vsType || "week";
      const vsTime = params.vsTime || endTime;
      const base = Object.assign({
        rptType: CONFIG.rptType,
        source: "baseReport",
        fromRealTime: !!CONFIG.defaults.forceRealTime || endTime === fmt(now),
        startTime,
        endTime,
        splitType,
        effectEqual,
        unifyType,
        queryFieldIn,
        vsType,
        vsTime
      }, CONFIG.baseExtras, {
        bizCode: "universalBP",
        csrfId,
        loginPointId
      });
      let body;
      switch (mode) {
        case "sum":
          body = Object.assign({}, base, { queryDomains: ["account"] });
          break;
        case "trend":
          body = Object.assign({}, base, { queryDomains: ["date"], moduleSource: "foldLine" });
          break;
        case "list":
        default:
          body = Object.assign({}, base, {
            queryDomains: CONFIG.listDomains,
            byPage: true,
            totalTag: true,
            needCountAccelerate: CONFIG.needCountAccelerate !== false,
            byPageWithoutCount: false,
            pageSize: params.pageSize || 20,
            offset: params.offset || 0,
            havingList: params.havingList || []
          });
          break;
      }
      const resp = await fetchWithTimeout("/report/query.json?csrfId=" + csrfId + "&bizCode=universalBP", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const res = await resp.json();
      return {
        ok: res.info?.ok,
        data: res.data,
        mode,
        rptType: CONFIG.rptType
      };
    }
    async function checkAccess() {
      const resp = await fetchWithTimeout("/member/checkAccess.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bizCode: "universalBP" })
      });
      const res = await resp.json();
      return {
        csrfId: res.data?.accessInfo?.csrfId || "",
        loginPointId: res.data?.loginPointId || ""
      };
    }
    function fetchWithTimeout(url, opts = {}, timeoutMs = 15e3) {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), timeoutMs);
      return fetch(url, Object.assign({}, opts, { signal: ctrl.signal })).finally(() => clearTimeout(t));
    }
    return async function(...args) {
      for (let _attempt = 0; _attempt <= 2; _attempt++) {
        try {
          return await queryReport(...args);
        } catch (e) {
          if (_attempt >= 2) throw e;
          await new Promise((r) => setTimeout(r, 1e3 + Math.random() * 2e3));
        }
      }
    };
  }
  var REPORT_CONFIG = {
    "name": "report-campaign",
    "title": "\u8BA1\u5212\u62A5\u8868",
    "pageUrl": "https://one.alimama.com/index.html#!/report/campaign?rptType=campaign",
    "rptType": "campaign",
    "listDomains": [
      "campaign"
    ],
    "needCountAccelerate": true,
    "baseExtras": {
      "from": "pcBaseReport"
    },
    "defaults": {
      "startDaysAgo": 7,
      "endDaysAgo": 1,
      "splitType": "day",
      "forceRealTime": false
    },
    "fields": [
      "charge",
      "adPv",
      "cartInshopNum",
      "cartDirNum",
      "cartIndirNum",
      "cartRate",
      "itemColInshopNum",
      "shopColDirNum",
      "shopColInshopCost",
      "colCartNum",
      "colCartCost",
      "itemColCart",
      "itemColCartCost",
      "colNum",
      "itemColInshopCost",
      "itemColInshopRate",
      "itemColDirNum",
      "itemColIndirNum",
      "couponShopNum",
      "shoppingAmt",
      "shoppingNum",
      "cartCost"
    ]
  };
  const query = createReportScript(REPORT_CONFIG);
  return { query, config: REPORT_CONFIG };
}
var reportCampaignQuery = withReportReuse({
  scene: "alimama",
  description: "\u4E07\u76F8\u53F0\u8BA1\u5212\u62A5\u8868\uFF08mode=list/sum/trend\uFF09",
  args: {
    "mode": "list",
    "startTime": "YYYY-MM-DD \u9ED8\u8BA47\u5929\u524D",
    "endTime": "\u9ED8\u8BA4\u6628\u5929"
  },
  buildExpression(args) {
    return `(${createReportCampaignRuntime.toString()})().query(${JSON.stringify(args)})`;
  }
}, createReportCampaignRuntime().config);

// packages/tx/wxt/data-queries/report-adgroup.ts
function createReportAdgroupRuntime() {
  function createReportScript(CONFIG) {
    async function queryReport(params = {}) {
      const { csrfId, loginPointId } = await checkAccess();
      const now = /* @__PURE__ */ new Date();
      const fmt = (d) => d.toISOString().split("T")[0];
      const daysAgo = (n) => {
        const d = new Date(now);
        d.setDate(d.getDate() - n);
        return fmt(d);
      };
      const mode = params.mode || "list";
      const startTime = params.startTime || daysAgo(CONFIG.defaults.startDaysAgo);
      const endTime = params.endTime || daysAgo(CONFIG.defaults.endDaysAgo);
      const splitType = params.splitType || CONFIG.defaults.splitType;
      const effectEqual = params.effectEqual ?? 15;
      const unifyType = params.unifyType || "zhai";
      const queryFieldIn = params.queryFieldIn || CONFIG.fields;
      const vsType = params.vsType || "week";
      const vsTime = params.vsTime || endTime;
      const base = Object.assign({
        rptType: CONFIG.rptType,
        source: "baseReport",
        fromRealTime: !!CONFIG.defaults.forceRealTime || endTime === fmt(now),
        startTime,
        endTime,
        splitType,
        effectEqual,
        unifyType,
        queryFieldIn,
        vsType,
        vsTime
      }, CONFIG.baseExtras, {
        bizCode: "universalBP",
        csrfId,
        loginPointId
      });
      let body;
      switch (mode) {
        case "sum":
          body = Object.assign({}, base, { queryDomains: ["account"] });
          break;
        case "trend":
          body = Object.assign({}, base, { queryDomains: ["date"], moduleSource: "foldLine" });
          break;
        case "list":
        default:
          body = Object.assign({}, base, {
            queryDomains: CONFIG.listDomains,
            byPage: true,
            totalTag: true,
            needCountAccelerate: CONFIG.needCountAccelerate !== false,
            byPageWithoutCount: false,
            pageSize: params.pageSize || 20,
            offset: params.offset || 0,
            havingList: params.havingList || []
          });
          break;
      }
      const resp = await fetchWithTimeout("/report/query.json?csrfId=" + csrfId + "&bizCode=universalBP", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const res = await resp.json();
      return {
        ok: res.info?.ok,
        data: res.data,
        mode,
        rptType: CONFIG.rptType
      };
    }
    async function checkAccess() {
      const resp = await fetchWithTimeout("/member/checkAccess.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bizCode: "universalBP" })
      });
      const res = await resp.json();
      return {
        csrfId: res.data?.accessInfo?.csrfId || "",
        loginPointId: res.data?.loginPointId || ""
      };
    }
    function fetchWithTimeout(url, opts = {}, timeoutMs = 15e3) {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), timeoutMs);
      return fetch(url, Object.assign({}, opts, { signal: ctrl.signal })).finally(() => clearTimeout(t));
    }
    return async function(...args) {
      for (let _attempt = 0; _attempt <= 2; _attempt++) {
        try {
          return await queryReport(...args);
        } catch (e) {
          if (_attempt >= 2) throw e;
          await new Promise((r) => setTimeout(r, 1e3 + Math.random() * 2e3));
        }
      }
    };
  }
  var REPORT_CONFIG = {
    "name": "report-adgroup",
    "title": "\u5355\u5143\u62A5\u8868",
    "pageUrl": "https://one.alimama.com/index.html#!/report/adgroup?rptType=adgroup",
    "rptType": "adgroup",
    "listDomains": [
      "adgroup"
    ],
    "needCountAccelerate": true,
    "baseExtras": {
      "bizCodeIn": [
        "onebpSearch"
      ],
      "from": "pcBaseReport"
    },
    "defaults": {
      "startDaysAgo": 7,
      "endDaysAgo": 1,
      "splitType": "day",
      "forceRealTime": false
    },
    "fields": [
      "charge",
      "click",
      "adPv",
      "ctr",
      "ecpc",
      "alipayInshopAmt",
      "alipayInshopNum",
      "cvr",
      "cartInshopNum",
      "itemColInshopNum",
      "shopColDirNum",
      "colNum",
      "itemColInshopCost",
      "alipayIndirNum",
      "naturalPayAmt",
      "orgNaturalPv",
      "alipayDirAmt",
      "alipayDirNum",
      "alipayIndirAmt",
      "alipayInshopCost",
      "alipayInshopAmtAvg",
      "alipayInshopNumAvg",
      "alipayInshopUv",
      "ecpm",
      "prepayInshopAmt",
      "prepayInshopNum",
      "prepayDirAmt",
      "prepayDirNum",
      "prepayIndirAmt",
      "prepayIndirNum",
      "gmvInshopAmt",
      "gmvInshopNum",
      "alipayPrepayInshopRoi",
      "roi",
      "inshopPotentialUv",
      "inshopPotentialUvRate",
      "avgAccessPageNum",
      "deepInshopPv",
      "inshopPv",
      "inshopPvRate",
      "inshopUv",
      "newAlipayInshopUv",
      "newAlipayInshopUvRate",
      "newCtr",
      "newCvr",
      "newImpressionUv",
      "newItemColInshopUv",
      "newCartInshopUv",
      "clickUv",
      "cartRate",
      "cartDirNum",
      "cartIndirNum",
      "cartCost",
      "itemColDirNum",
      "itemColIndirNum",
      "itemColCart",
      "itemColCartCost",
      "itemColInshopRate",
      "colCartNum",
      "colCartCost",
      "shopColInshopCost",
      "couponShopNum",
      "shoppingAmt",
      "hyPayAmt",
      "hyPayNum",
      "hySgUv",
      "wwNum",
      "rhNum",
      "rhRate"
    ]
  };
  const query = createReportScript(REPORT_CONFIG);
  return { query, config: REPORT_CONFIG };
}
var reportAdgroupQuery = withReportReuse({
  scene: "alimama",
  description: "\u4E07\u76F8\u53F0\u5355\u5143\u62A5\u8868\uFF08mode=list/sum/trend\uFF09",
  args: {
    "mode": "list",
    "startTime": "YYYY-MM-DD \u9ED8\u8BA47\u5929\u524D",
    "endTime": "\u9ED8\u8BA4\u6628\u5929"
  },
  buildExpression(args) {
    return `(${createReportAdgroupRuntime.toString()})().query(${JSON.stringify(args)})`;
  }
}, createReportAdgroupRuntime().config);

// packages/tx/wxt/data-queries/report-bidword.ts
function createReportBidwordRuntime() {
  function createReportScript(CONFIG) {
    async function queryReport(params = {}) {
      const { csrfId, loginPointId } = await checkAccess();
      const now = /* @__PURE__ */ new Date();
      const fmt = (d) => d.toISOString().split("T")[0];
      const daysAgo = (n) => {
        const d = new Date(now);
        d.setDate(d.getDate() - n);
        return fmt(d);
      };
      const mode = params.mode || "list";
      const startTime = params.startTime || daysAgo(CONFIG.defaults.startDaysAgo);
      const endTime = params.endTime || daysAgo(CONFIG.defaults.endDaysAgo);
      const splitType = params.splitType || CONFIG.defaults.splitType;
      const effectEqual = params.effectEqual ?? 15;
      const unifyType = params.unifyType || "zhai";
      const queryFieldIn = params.queryFieldIn || CONFIG.fields;
      const vsType = params.vsType || "week";
      const vsTime = params.vsTime || endTime;
      const base = Object.assign({
        rptType: CONFIG.rptType,
        source: "baseReport",
        fromRealTime: !!CONFIG.defaults.forceRealTime || endTime === fmt(now),
        startTime,
        endTime,
        splitType,
        effectEqual,
        unifyType,
        queryFieldIn,
        vsType,
        vsTime
      }, CONFIG.baseExtras, {
        bizCode: "universalBP",
        csrfId,
        loginPointId
      });
      let body;
      switch (mode) {
        case "sum":
          body = Object.assign({}, base, { queryDomains: ["account"] });
          break;
        case "trend":
          body = Object.assign({}, base, { queryDomains: ["date"], moduleSource: "foldLine" });
          break;
        case "list":
        default:
          body = Object.assign({}, base, {
            queryDomains: CONFIG.listDomains,
            byPage: true,
            totalTag: true,
            needCountAccelerate: CONFIG.needCountAccelerate !== false,
            byPageWithoutCount: false,
            pageSize: params.pageSize || 20,
            offset: params.offset || 0,
            havingList: params.havingList || []
          });
          break;
      }
      const resp = await fetchWithTimeout("/report/query.json?csrfId=" + csrfId + "&bizCode=universalBP", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const res = await resp.json();
      return {
        ok: res.info?.ok,
        data: res.data,
        mode,
        rptType: CONFIG.rptType
      };
    }
    async function checkAccess() {
      const resp = await fetchWithTimeout("/member/checkAccess.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bizCode: "universalBP" })
      });
      const res = await resp.json();
      return {
        csrfId: res.data?.accessInfo?.csrfId || "",
        loginPointId: res.data?.loginPointId || ""
      };
    }
    function fetchWithTimeout(url, opts = {}, timeoutMs = 15e3) {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), timeoutMs);
      return fetch(url, Object.assign({}, opts, { signal: ctrl.signal })).finally(() => clearTimeout(t));
    }
    return async function(...args) {
      for (let _attempt = 0; _attempt <= 2; _attempt++) {
        try {
          return await queryReport(...args);
        } catch (e) {
          if (_attempt >= 2) throw e;
          await new Promise((r) => setTimeout(r, 1e3 + Math.random() * 2e3));
        }
      }
    };
  }
  var REPORT_CONFIG = {
    "name": "report-bidword",
    "title": "\u5173\u952E\u8BCD\u62A5\u8868",
    "pageUrl": "https://one.alimama.com/index.html#!/report/bidword?rptType=bidword",
    "rptType": "bidword",
    "listDomains": [
      "word"
    ],
    "needCountAccelerate": true,
    "baseExtras": {
      "bizCodeIn": [
        "onebpSearch",
        "onebpStarShop"
      ],
      "isKeyWordNotContainChase": "true",
      "from": "pcBaseReport"
    },
    "defaults": {
      "startDaysAgo": 7,
      "endDaysAgo": 1,
      "splitType": "day",
      "forceRealTime": false
    },
    "fields": [
      "charge",
      "adPv",
      "click",
      "ctr",
      "ecpc",
      "cartInshopNum",
      "itemColInshopNum",
      "itemColCart",
      "itemColCartCost",
      "avgRank",
      "prepayDirAmt",
      "newAlipayInshopUvRate",
      "prepayInshopAmt",
      "prepayIndirAmt",
      "prepayIndirNum",
      "prepayDirNum",
      "prepayInshopNum",
      "gmvInshopNum",
      "gmvInshopAmt",
      "alipayInshopAmt",
      "alipayInshopNum",
      "alipayInshopCost",
      "alipayInshopAmtAvg",
      "alipayInshopNumAvg",
      "alipayInshopUv",
      "alipayDirAmt",
      "alipayDirNum",
      "alipayIndirAmt",
      "alipayIndirNum",
      "alipayPrepayInshopRoi",
      "roi",
      "ecpm",
      "cvr",
      "inshopPotentialUv",
      "inshopPotentialUvRate",
      "avgAccessPageNum",
      "deepInshopPv",
      "inshopPv",
      "inshopPvRate",
      "inshopUv",
      "newAlipayInshopUv",
      "cartRate",
      "cartDirNum",
      "cartIndirNum",
      "cartCost",
      "itemColDirNum",
      "itemColIndirNum",
      "itemColInshopCost",
      "itemColInshopRate",
      "colCartNum",
      "colCartCost",
      "shopColDirNum",
      "shopColInshopCost",
      "couponShopNum",
      "shoppingAmt",
      "shoppingNum",
      "hyPayAmt",
      "hyPayNum",
      "hySgUv",
      "wwNum",
      "rhNum",
      "rhRate",
      "colNum",
      "naturalPayAmt"
    ]
  };
  const query = createReportScript(REPORT_CONFIG);
  return { query, config: REPORT_CONFIG };
}
var reportBidwordQuery = withReportReuse({
  scene: "alimama",
  description: "\u4E07\u76F8\u53F0\u5173\u952E\u8BCD\u62A5\u8868\uFF08mode=list/sum/trend\uFF09",
  args: {
    "mode": "list",
    "startTime": "YYYY-MM-DD \u9ED8\u8BA47\u5929\u524D",
    "endTime": "\u9ED8\u8BA4\u6628\u5929"
  },
  buildExpression(args) {
    return `(${createReportBidwordRuntime.toString()})().query(${JSON.stringify(args)})`;
  }
}, createReportBidwordRuntime().config);

// packages/tx/wxt/data-queries/report-crowd.ts
function createReportCrowdRuntime() {
  function createReportScript(CONFIG) {
    async function queryReport(params = {}) {
      const { csrfId, loginPointId } = await checkAccess();
      const now = /* @__PURE__ */ new Date();
      const fmt = (d) => d.toISOString().split("T")[0];
      const daysAgo = (n) => {
        const d = new Date(now);
        d.setDate(d.getDate() - n);
        return fmt(d);
      };
      const mode = params.mode || "list";
      const startTime = params.startTime || daysAgo(CONFIG.defaults.startDaysAgo);
      const endTime = params.endTime || daysAgo(CONFIG.defaults.endDaysAgo);
      const splitType = params.splitType || CONFIG.defaults.splitType;
      const effectEqual = params.effectEqual ?? 15;
      const unifyType = params.unifyType || "zhai";
      const queryFieldIn = params.queryFieldIn || CONFIG.fields;
      const vsType = params.vsType || "week";
      const vsTime = params.vsTime || endTime;
      const base = Object.assign({
        rptType: CONFIG.rptType,
        source: "baseReport",
        fromRealTime: !!CONFIG.defaults.forceRealTime || endTime === fmt(now),
        startTime,
        endTime,
        splitType,
        effectEqual,
        unifyType,
        queryFieldIn,
        vsType,
        vsTime
      }, CONFIG.baseExtras, {
        bizCode: "universalBP",
        csrfId,
        loginPointId
      });
      let body;
      switch (mode) {
        case "sum":
          body = Object.assign({}, base, { queryDomains: ["account"] });
          break;
        case "trend":
          body = Object.assign({}, base, { queryDomains: ["date"], moduleSource: "foldLine" });
          break;
        case "list":
        default:
          body = Object.assign({}, base, {
            queryDomains: CONFIG.listDomains,
            byPage: true,
            totalTag: true,
            needCountAccelerate: CONFIG.needCountAccelerate !== false,
            byPageWithoutCount: false,
            pageSize: params.pageSize || 20,
            offset: params.offset || 0,
            havingList: params.havingList || []
          });
          break;
      }
      const resp = await fetchWithTimeout("/report/query.json?csrfId=" + csrfId + "&bizCode=universalBP", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const res = await resp.json();
      return {
        ok: res.info?.ok,
        data: res.data,
        mode,
        rptType: CONFIG.rptType
      };
    }
    async function checkAccess() {
      const resp = await fetchWithTimeout("/member/checkAccess.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bizCode: "universalBP" })
      });
      const res = await resp.json();
      return {
        csrfId: res.data?.accessInfo?.csrfId || "",
        loginPointId: res.data?.loginPointId || ""
      };
    }
    function fetchWithTimeout(url, opts = {}, timeoutMs = 15e3) {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), timeoutMs);
      return fetch(url, Object.assign({}, opts, { signal: ctrl.signal })).finally(() => clearTimeout(t));
    }
    return async function(...args) {
      for (let _attempt = 0; _attempt <= 2; _attempt++) {
        try {
          return await queryReport(...args);
        } catch (e) {
          if (_attempt >= 2) throw e;
          await new Promise((r) => setTimeout(r, 1e3 + Math.random() * 2e3));
        }
      }
    };
  }
  var REPORT_CONFIG = {
    "name": "report-crowd",
    "title": "\u4EBA\u7FA4\u62A5\u8868",
    "pageUrl": "https://one.alimama.com/index.html#!/report/crowd?rptType=crowd",
    "rptType": "crowd",
    "listDomains": [
      "crowd"
    ],
    "needCountAccelerate": true,
    "baseExtras": {
      "filterAppendSubwayChannel": true,
      "filterNullCrowdSubwayTag": true,
      "from": "pcBaseReport"
    },
    "defaults": {
      "startDaysAgo": 7,
      "endDaysAgo": 1,
      "splitType": "day",
      "forceRealTime": false
    },
    "fields": [
      "cvr",
      "adPv",
      "click",
      "charge",
      "ctr",
      "ecpc",
      "ecpm",
      "prepayInshopAmt",
      "prepayInshopNum",
      "prepayDirAmt",
      "prepayDirNum",
      "prepayIndirAmt",
      "prepayIndirNum",
      "gmvInshopNum",
      "gmvInshopAmt",
      "alipayInshopAmt",
      "alipayInshopNum",
      "alipayInshopCost",
      "alipayInshopAmtAvg",
      "alipayInshopNumAvg",
      "alipayInshopUv",
      "alipayDirAmt",
      "alipayDirNum",
      "alipayIndirAmt",
      "alipayIndirNum",
      "alipayPrepayInshopRoi",
      "roi",
      "inshopPotentialUv"
    ]
  };
  const query = createReportScript(REPORT_CONFIG);
  return { query, config: REPORT_CONFIG };
}
var reportCrowdQuery = withReportReuse({
  scene: "alimama",
  description: "\u4E07\u76F8\u53F0\u4EBA\u7FA4\u62A5\u8868\uFF08mode=list/sum/trend\uFF09",
  args: {
    "mode": "list",
    "startTime": "YYYY-MM-DD \u9ED8\u8BA47\u5929\u524D",
    "endTime": "\u9ED8\u8BA4\u6628\u5929"
  },
  buildExpression(args) {
    return `(${createReportCrowdRuntime.toString()})().query(${JSON.stringify(args)})`;
  }
}, createReportCrowdRuntime().config);

// packages/tx/wxt/data-queries/report-area.ts
function createReportAreaRuntime() {
  function createReportScript(CONFIG) {
    async function queryReport(params = {}) {
      const { csrfId, loginPointId } = await checkAccess();
      const now = /* @__PURE__ */ new Date();
      const fmt = (d) => d.toISOString().split("T")[0];
      const daysAgo = (n) => {
        const d = new Date(now);
        d.setDate(d.getDate() - n);
        return fmt(d);
      };
      const mode = params.mode || "list";
      const startTime = params.startTime || daysAgo(CONFIG.defaults.startDaysAgo);
      const endTime = params.endTime || daysAgo(CONFIG.defaults.endDaysAgo);
      const splitType = params.splitType || CONFIG.defaults.splitType;
      const effectEqual = params.effectEqual ?? 15;
      const unifyType = params.unifyType || "zhai";
      const queryFieldIn = params.queryFieldIn || CONFIG.fields;
      const vsType = params.vsType || "week";
      const vsTime = params.vsTime || endTime;
      const base = Object.assign({
        rptType: CONFIG.rptType,
        source: "baseReport",
        fromRealTime: !!CONFIG.defaults.forceRealTime || endTime === fmt(now),
        startTime,
        endTime,
        splitType,
        effectEqual,
        unifyType,
        queryFieldIn,
        vsType,
        vsTime
      }, CONFIG.baseExtras, {
        bizCode: "universalBP",
        csrfId,
        loginPointId
      });
      let body;
      switch (mode) {
        case "sum":
          body = Object.assign({}, base, { queryDomains: ["account"] });
          break;
        case "trend":
          body = Object.assign({}, base, { queryDomains: ["date"], moduleSource: "foldLine" });
          break;
        case "list":
        default:
          body = Object.assign({}, base, {
            queryDomains: CONFIG.listDomains,
            byPage: true,
            totalTag: true,
            needCountAccelerate: CONFIG.needCountAccelerate !== false,
            byPageWithoutCount: false,
            pageSize: params.pageSize || 20,
            offset: params.offset || 0,
            havingList: params.havingList || []
          });
          break;
      }
      const resp = await fetchWithTimeout("/report/query.json?csrfId=" + csrfId + "&bizCode=universalBP", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const res = await resp.json();
      return {
        ok: res.info?.ok,
        data: res.data,
        mode,
        rptType: CONFIG.rptType
      };
    }
    async function checkAccess() {
      const resp = await fetchWithTimeout("/member/checkAccess.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bizCode: "universalBP" })
      });
      const res = await resp.json();
      return {
        csrfId: res.data?.accessInfo?.csrfId || "",
        loginPointId: res.data?.loginPointId || ""
      };
    }
    function fetchWithTimeout(url, opts = {}, timeoutMs = 15e3) {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), timeoutMs);
      return fetch(url, Object.assign({}, opts, { signal: ctrl.signal })).finally(() => clearTimeout(t));
    }
    return async function(...args) {
      for (let _attempt = 0; _attempt <= 2; _attempt++) {
        try {
          return await queryReport(...args);
        } catch (e) {
          if (_attempt >= 2) throw e;
          await new Promise((r) => setTimeout(r, 1e3 + Math.random() * 2e3));
        }
      }
    };
  }
  var REPORT_CONFIG = {
    "name": "report-area",
    "title": "\u5730\u57DF\u62A5\u8868",
    "pageUrl": "https://one.alimama.com/index.html#!/report/area?rptType=area",
    "rptType": "area",
    "listDomains": [
      "province"
    ],
    "needCountAccelerate": true,
    "baseExtras": {
      "from": "pcBaseReport"
    },
    "defaults": {
      "startDaysAgo": 7,
      "endDaysAgo": 1,
      "splitType": "day",
      "forceRealTime": false
    },
    "fields": [
      "adPv",
      "click",
      "charge",
      "ctr",
      "ecpc",
      "alipayInshopAmt",
      "alipayInshopNum",
      "cvr",
      "cartInshopNum",
      "itemColInshopNum",
      "shopColDirNum",
      "colNum",
      "itemColInshopCost",
      "ecpm",
      "prepayInshopAmt",
      "prepayInshopNum",
      "prepayDirAmt",
      "prepayDirNum",
      "prepayIndirAmt",
      "prepayIndirNum",
      "gmvInshopAmt",
      "gmvInshopNum",
      "alipayInshopCost",
      "alipayInshopAmtAvg",
      "alipayInshopNumAvg",
      "alipayInshopUv",
      "alipayDirAmt",
      "alipayDirNum",
      "alipayIndirAmt",
      "alipayIndirNum",
      "roi",
      "inshopPotentialUv",
      "inshopPotentialUvRate",
      "avgAccessPageNum",
      "deepInshopPv",
      "inshopPv",
      "inshopPvRate",
      "inshopUv",
      "newAlipayInshopUv",
      "newAlipayInshopUvRate",
      "cartRate",
      "cartDirNum",
      "cartIndirNum",
      "cartCost",
      "itemColDirNum",
      "itemColIndirNum",
      "itemColCart",
      "itemColCartCost",
      "itemColInshopRate",
      "colCartNum",
      "colCartCost",
      "shopColInshopCost",
      "couponShopNum",
      "shoppingAmt",
      "shoppingNum",
      "hyPayAmt",
      "hyPayNum",
      "hySgUv",
      "wwNum",
      "rhNum",
      "rhRate",
      "orgNaturalPv",
      "naturalPayAmt"
    ]
  };
  const query = createReportScript(REPORT_CONFIG);
  return { query, config: REPORT_CONFIG };
}
var reportAreaQuery = withReportReuse({
  scene: "alimama",
  description: "\u4E07\u76F8\u53F0\u5730\u57DF\u62A5\u8868\uFF08\u6309\u7701\u4EFD\uFF0Cmode=list/sum/trend\uFF09",
  args: {
    "mode": "list",
    "startTime": "YYYY-MM-DD \u9ED8\u8BA47\u5929\u524D",
    "endTime": "\u9ED8\u8BA4\u6628\u5929"
  },
  buildExpression(args) {
    return `(${createReportAreaRuntime.toString()})().query(${JSON.stringify(args)})`;
  }
}, createReportAreaRuntime().config);

// packages/tx/wxt/data-queries/report-item-promotion.ts
function createReportItemPromotionRuntime() {
  function createReportScript(CONFIG) {
    async function queryReport(params = {}) {
      const { csrfId, loginPointId } = await checkAccess();
      const now = /* @__PURE__ */ new Date();
      const fmt = (d) => d.toISOString().split("T")[0];
      const daysAgo = (n) => {
        const d = new Date(now);
        d.setDate(d.getDate() - n);
        return fmt(d);
      };
      const mode = params.mode || "list";
      const startTime = params.startTime || daysAgo(CONFIG.defaults.startDaysAgo);
      const endTime = params.endTime || daysAgo(CONFIG.defaults.endDaysAgo);
      const splitType = params.splitType || CONFIG.defaults.splitType;
      const effectEqual = params.effectEqual ?? 15;
      const unifyType = params.unifyType || "zhai";
      const queryFieldIn = params.queryFieldIn || CONFIG.fields;
      const vsType = params.vsType || "week";
      const vsTime = params.vsTime || endTime;
      const base = Object.assign({
        rptType: CONFIG.rptType,
        source: "baseReport",
        fromRealTime: !!CONFIG.defaults.forceRealTime || endTime === fmt(now),
        startTime,
        endTime,
        splitType,
        effectEqual,
        unifyType,
        queryFieldIn,
        vsType,
        vsTime
      }, CONFIG.baseExtras, {
        bizCode: "universalBP",
        csrfId,
        loginPointId
      });
      let body;
      switch (mode) {
        case "sum":
          body = Object.assign({}, base, { queryDomains: ["account"] });
          break;
        case "trend":
          body = Object.assign({}, base, { queryDomains: ["date"], moduleSource: "foldLine" });
          break;
        case "list":
        default:
          body = Object.assign({}, base, {
            queryDomains: CONFIG.listDomains,
            byPage: true,
            totalTag: true,
            needCountAccelerate: CONFIG.needCountAccelerate !== false,
            byPageWithoutCount: false,
            pageSize: params.pageSize || 20,
            offset: params.offset || 0,
            havingList: params.havingList || []
          });
          break;
      }
      const resp = await fetchWithTimeout("/report/query.json?csrfId=" + csrfId + "&bizCode=universalBP", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const res = await resp.json();
      return {
        ok: res.info?.ok,
        data: res.data,
        mode,
        rptType: CONFIG.rptType
      };
    }
    async function checkAccess() {
      const resp = await fetchWithTimeout("/member/checkAccess.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bizCode: "universalBP" })
      });
      const res = await resp.json();
      return {
        csrfId: res.data?.accessInfo?.csrfId || "",
        loginPointId: res.data?.loginPointId || ""
      };
    }
    function fetchWithTimeout(url, opts = {}, timeoutMs = 15e3) {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), timeoutMs);
      return fetch(url, Object.assign({}, opts, { signal: ctrl.signal })).finally(() => clearTimeout(t));
    }
    return async function(...args) {
      for (let _attempt = 0; _attempt <= 2; _attempt++) {
        try {
          return await queryReport(...args);
        } catch (e) {
          if (_attempt >= 2) throw e;
          await new Promise((r) => setTimeout(r, 1e3 + Math.random() * 2e3));
        }
      }
    };
  }
  var REPORT_CONFIG = {
    "name": "report-item-promotion",
    "title": "\u5546\u54C1\u62A5\u8868",
    "pageUrl": "https://one.alimama.com/index.html#!/report/item_promotion?rptType=item_promotion",
    "rptType": "item_promotion",
    "listDomains": [
      "promotion"
    ],
    "needCountAccelerate": true,
    "baseExtras": {
      "subPromotionTypes": [
        "ITEM"
      ],
      "from": "pcBaseReport"
    },
    "defaults": {
      "startDaysAgo": 7,
      "endDaysAgo": 1,
      "splitType": "day",
      "forceRealTime": false
    },
    "fields": [
      "adPv",
      "click",
      "charge",
      "ctr",
      "ecpc",
      "alipayInshopAmt",
      "alipayInshopNum",
      "cvr",
      "cartInshopNum",
      "itemColInshopNum",
      "shopColDirNum",
      "colNum",
      "itemColInshopCost",
      "roi",
      "naturalPayAmt",
      "orgNaturalPv",
      "newAlipayInshopUv",
      "newAlipayInshopUvRate",
      "cartRate",
      "clickBoost",
      "alipayInshopAmtBoost",
      "alipayDirAmtBoost"
    ]
  };
  const query = createReportScript(REPORT_CONFIG);
  return { query, config: REPORT_CONFIG };
}
var reportItemPromotionQuery = withReportReuse({
  scene: "alimama",
  description: "\u4E07\u76F8\u53F0\u5546\u54C1\u62A5\u8868\uFF08mode=list/sum/trend\uFF09",
  args: {
    "mode": "list",
    "startTime": "YYYY-MM-DD \u9ED8\u8BA47\u5929\u524D",
    "endTime": "\u9ED8\u8BA4\u6628\u5929",
    "queryDomains": ["promotion"]
  },
  buildExpression(args) {
    if (args.mode !== "sum" && args.mode !== "trend") {
      const domains = itemReportDomains(args.queryDomains);
      if (domains.length > 1) {
        return `(() => { const runtime = (${createReportItemPromotionRuntime.toString()})(); runtime.config.listDomains = ${JSON.stringify(domains)}; return runtime.query(${JSON.stringify(args)}); })()`;
      }
    }
    return `(${createReportItemPromotionRuntime.toString()})().query(${JSON.stringify(args)})`;
  }
}, createReportItemPromotionRuntime().config);

// packages/tx/wxt/data-queries/report-other-promotion.ts
function createReportOtherPromotionRuntime() {
  function createReportScript(CONFIG) {
    async function queryReport(params = {}) {
      const { csrfId, loginPointId } = await checkAccess();
      const now = /* @__PURE__ */ new Date();
      const fmt = (d) => d.toISOString().split("T")[0];
      const daysAgo = (n) => {
        const d = new Date(now);
        d.setDate(d.getDate() - n);
        return fmt(d);
      };
      const mode = params.mode || "list";
      const startTime = params.startTime || daysAgo(CONFIG.defaults.startDaysAgo);
      const endTime = params.endTime || daysAgo(CONFIG.defaults.endDaysAgo);
      const splitType = params.splitType || CONFIG.defaults.splitType;
      const effectEqual = params.effectEqual ?? 15;
      const unifyType = params.unifyType || "zhai";
      const queryFieldIn = params.queryFieldIn || CONFIG.fields;
      const vsType = params.vsType || "week";
      const vsTime = params.vsTime || endTime;
      const base = Object.assign({
        rptType: CONFIG.rptType,
        source: "baseReport",
        fromRealTime: !!CONFIG.defaults.forceRealTime || endTime === fmt(now),
        startTime,
        endTime,
        splitType,
        effectEqual,
        unifyType,
        queryFieldIn,
        vsType,
        vsTime
      }, CONFIG.baseExtras, {
        bizCode: "universalBP",
        csrfId,
        loginPointId
      });
      let body;
      switch (mode) {
        case "sum":
          body = Object.assign({}, base, { queryDomains: ["account"] });
          break;
        case "trend":
          body = Object.assign({}, base, { queryDomains: ["date"], moduleSource: "foldLine" });
          break;
        case "list":
        default:
          body = Object.assign({}, base, {
            queryDomains: CONFIG.listDomains,
            byPage: true,
            totalTag: true,
            needCountAccelerate: CONFIG.needCountAccelerate !== false,
            byPageWithoutCount: false,
            pageSize: params.pageSize || 20,
            offset: params.offset || 0,
            havingList: params.havingList || []
          });
          break;
      }
      const resp = await fetchWithTimeout("/report/query.json?csrfId=" + csrfId + "&bizCode=universalBP", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const res = await resp.json();
      return {
        ok: res.info?.ok,
        data: res.data,
        mode,
        rptType: CONFIG.rptType
      };
    }
    async function checkAccess() {
      const resp = await fetchWithTimeout("/member/checkAccess.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bizCode: "universalBP" })
      });
      const res = await resp.json();
      return {
        csrfId: res.data?.accessInfo?.csrfId || "",
        loginPointId: res.data?.loginPointId || ""
      };
    }
    function fetchWithTimeout(url, opts = {}, timeoutMs = 15e3) {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), timeoutMs);
      return fetch(url, Object.assign({}, opts, { signal: ctrl.signal })).finally(() => clearTimeout(t));
    }
    return async function(...args) {
      for (let _attempt = 0; _attempt <= 2; _attempt++) {
        try {
          return await queryReport(...args);
        } catch (e) {
          if (_attempt >= 2) throw e;
          await new Promise((r) => setTimeout(r, 1e3 + Math.random() * 2e3));
        }
      }
    };
  }
  var REPORT_CONFIG = {
    "name": "report-other-promotion",
    "title": "\u5185\u5BB9\u62A5\u8868",
    "pageUrl": "https://one.alimama.com/index.html#!/report/other_promotion?rptType=other_promotion",
    "rptType": "other_promotion",
    "listDomains": [
      "promotion"
    ],
    "needCountAccelerate": false,
    "baseExtras": {
      "strategySubPromotionTypeNotIn": [
        "11"
      ],
      "from": "pcBaseReport"
    },
    "defaults": {
      "startDaysAgo": 7,
      "endDaysAgo": 1,
      "splitType": "day",
      "forceRealTime": false
    },
    "fields": [
      "adPv",
      "click",
      "charge",
      "ctr",
      "alipayInshopNum",
      "cvr",
      "cartInshopNum",
      "itemColInshopNum",
      "shopColDirNum",
      "colNum",
      "itemColInshopCost",
      "ecpm",
      "prepayInshopAmt",
      "prepayInshopNum",
      "prepayDirAmt",
      "prepayDirNum",
      "prepayIndirAmt",
      "prepayIndirNum",
      "gmvInshopAmt",
      "gmvInshopNum",
      "alipayInshopCost",
      "alipayInshopAmtAvg",
      "alipayInshopNumAvg",
      "alipayInshopUv",
      "alipayDirAmt",
      "alipayDirNum",
      "alipayIndirAmt",
      "alipayIndirNum",
      "alipayPrepayInshopRoi",
      "roi",
      "inshopPotentialUv",
      "inshopPotentialUvRate",
      "avgAccessPageNum",
      "deepInshopPv",
      "inshopPv",
      "inshopPvRate",
      "inshopUv",
      "newAlipayInshopUv",
      "newAlipayInshopUvRate",
      "cartRate",
      "cartDirNum",
      "cartIndirNum",
      "cartCost",
      "itemColDirNum",
      "itemColIndirNum",
      "itemColCart",
      "itemColCartCost",
      "itemColInshopRate",
      "colCartNum",
      "colCartCost",
      "shopColInshopCost",
      "couponShopNum",
      "shoppingAmt",
      "shoppingNum",
      "hyPayAmt",
      "hyPayNum",
      "hySgUv",
      "wwNum",
      "rhNum",
      "rhRate",
      "orgNaturalPv"
    ]
  };
  const query = createReportScript(REPORT_CONFIG);
  return { query, config: REPORT_CONFIG };
}
var reportOtherPromotionQuery = withReportReuse({
  scene: "alimama",
  description: "\u4E07\u76F8\u53F0\u5185\u5BB9\u62A5\u8868\uFF08mode=list/sum/trend\uFF09",
  args: {
    "mode": "list",
    "startTime": "YYYY-MM-DD \u9ED8\u8BA47\u5929\u524D",
    "endTime": "\u9ED8\u8BA4\u6628\u5929"
  },
  buildExpression(args) {
    return `(${createReportOtherPromotionRuntime.toString()})().query(${JSON.stringify(args)})`;
  }
}, createReportOtherPromotionRuntime().config);

// packages/tx/wxt/data-queries/report-creative.ts
function createReportCreativeRuntime() {
  function createReportScript(CONFIG) {
    async function queryReport(params = {}) {
      const mode = params.mode || "list";
      if (!["list", "sum", "trend"].includes(mode)) throw new Error("mode \u5FC5\u987B\u662F list\u3001sum \u6216 trend");
      const { csrfId, loginPointId } = await checkAccess();
      const now = /* @__PURE__ */ new Date();
      const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const daysAgo = (n) => {
        const d = new Date(now);
        d.setDate(d.getDate() - n);
        return fmt(d);
      };
      const startTime = params.startTime || daysAgo(CONFIG.defaults.startDaysAgo);
      const endTime = params.endTime || daysAgo(CONFIG.defaults.endDaysAgo);
      const splitType = params.splitType || CONFIG.defaults.splitType;
      const effectEqual = params.effectEqual ?? 15;
      const unifyType = params.unifyType || "zhai";
      const queryFieldIn = params.queryFieldIn || CONFIG.fields;
      const vsType = params.vsType || "week";
      const vsTime = params.vsTime || endTime;
      const base = Object.assign({
        rptType: CONFIG.rptType,
        source: "baseReport",
        fromRealTime: !!CONFIG.defaults.forceRealTime || endTime === fmt(now),
        startTime,
        endTime,
        splitType,
        effectEqual,
        unifyType,
        queryFieldIn
      }, CONFIG.baseExtras, {
        bizCode: "universalBP",
        csrfId,
        loginPointId
      });
      let body;
      switch (mode) {
        case "sum":
          body = Object.assign({}, base, { queryDomains: ["account"], vsType, vsTime });
          break;
        case "trend":
          body = Object.assign({}, base, { queryDomains: ["date"], moduleSource: "foldLine", vsType, vsTime });
          break;
        case "list":
        default:
          body = Object.assign({}, base, {
            queryDomains: CONFIG.listDomains,
            byPage: true,
            totalTag: true,
            needCountAccelerate: CONFIG.needCountAccelerate !== false,
            byPageWithoutCount: false,
            pageSize: params.pageSize || 20,
            offset: params.offset || 0,
            havingList: params.havingList || []
          });
          break;
      }
      const resp = await fetchWithTimeout("/report/query.json?csrfId=" + csrfId + "&bizCode=universalBP", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        credentials: "include"
      });
      const res = await resp.json();
      if (typeof res?.info?.ok !== "boolean" || res.info.ok && !Array.isArray(res.data?.list)) {
        throw new Error("\u521B\u610F\u62A5\u8868\u54CD\u5E94\u7ED3\u6784\u5F02\u5E38");
      }
      return {
        ok: res.info?.ok,
        data: res.data,
        mode,
        rptType: CONFIG.rptType,
        ...!res.info?.ok ? { info: res.info } : {}
      };
    }
    async function checkAccess() {
      const resp = await fetchWithTimeout("/member/checkAccess.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bizCode: "universalBP" }),
        credentials: "include"
      });
      const res = await resp.json();
      if (res?.info?.ok !== true || !res.data?.accessInfo?.csrfId || !res.data?.loginPointId) {
        throw new Error(`\u672A\u80FD\u83B7\u53D6\u4E07\u76F8\u53F0\u62A5\u8868\u8BBF\u95EE\u6743\u9650\uFF1A${res?.info?.message || "\u9274\u6743\u54CD\u5E94\u7F3A\u5C11\u6709\u6548\u51ED\u636E"}`);
      }
      return {
        csrfId: res.data.accessInfo.csrfId,
        loginPointId: res.data.loginPointId
      };
    }
    function fetchWithTimeout(url, opts = {}, timeoutMs = 15e3) {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), timeoutMs);
      return fetch(url, Object.assign({}, opts, { signal: ctrl.signal })).then((resp) => {
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        return resp;
      }).finally(() => clearTimeout(t));
    }
    return async function(...args) {
      for (let _attempt = 0; _attempt <= 2; _attempt++) {
        try {
          return await queryReport(...args);
        } catch (e) {
          if (_attempt >= 2 || /mode 必须|访问权限|响应结构异常|HTTP (?:401|403)|429|风控|安全策略|限流|RISK_CONTROL|LOGIN_REQUIRED/i.test(String(e))) throw e;
          await new Promise((r) => setTimeout(r, 1e3 + Math.random() * 2e3));
        }
      }
    };
  }
  var REPORT_CONFIG = {
    "name": "report-creative",
    "title": "\u521B\u610F\u62A5\u8868",
    "pageUrl": "https://one.alimama.com/index.html#!/report/creative?rptType=creative",
    "rptType": "creative",
    "listDomains": [
      "creative",
      "promotion"
    ],
    "needCountAccelerate": true,
    "baseExtras": {
      "from": "pcBaseReport"
    },
    "defaults": {
      "startDaysAgo": 7,
      "endDaysAgo": 1,
      "splitType": "day",
      "forceRealTime": false
    },
    "fields": [
      "adPv",
      "click",
      "charge",
      "ctr",
      "ecpc",
      "alipayInshopAmt",
      "alipayInshopNum",
      "cvr",
      "cartInshopNum",
      "itemColInshopNum",
      "shopColDirNum",
      "colNum",
      "itemColInshopCost",
      "roi",
      "newAlipayInshopUvRate"
    ]
  };
  const query = createReportScript(REPORT_CONFIG);
  return { query, config: REPORT_CONFIG };
}
var reportCreativeQuery = withReportReuse({
  scene: "alimama",
  description: "\u4E07\u76F8\u53F0\u521B\u610F\u62A5\u8868\uFF08\u6309\u521B\u610F+\u4E3B\u4F53\uFF0Cmode=list/sum/trend\uFF0C\u5355\u6B21\u4E00\u9875\uFF09",
  args: {
    "mode": "list",
    "startTime": "YYYY-MM-DD \u9ED8\u8BA47\u5929\u524D",
    "endTime": "\u9ED8\u8BA4\u6628\u5929",
    "pageSize": 20,
    "offset": 0,
    "queryFieldIn": "\u53EF\u9009\uFF0C\u7701\u7565\u4F7F\u7528\u5DF2\u9A8C\u8BC1\u768415\u9879\u6307\u6807"
  },
  buildExpression(args) {
    return `(${createReportCreativeRuntime.toString()})().query(${JSON.stringify(args)})`;
  }
}, createReportCreativeRuntime().config);

// packages/tx/wxt/data-queries/report-coupon.ts
function createReportCouponRuntime() {
  function createReportScript(CONFIG) {
    async function queryReport(params = {}) {
      const { csrfId, loginPointId } = await checkAccess();
      const now = /* @__PURE__ */ new Date();
      const fmt = (d) => d.toISOString().split("T")[0];
      const daysAgo = (n) => {
        const d = new Date(now);
        d.setDate(d.getDate() - n);
        return fmt(d);
      };
      const mode = params.mode || "list";
      const startTime = params.startTime || daysAgo(CONFIG.defaults.startDaysAgo);
      const endTime = params.endTime || daysAgo(CONFIG.defaults.endDaysAgo);
      const splitType = params.splitType || CONFIG.defaults.splitType;
      const effectEqual = params.effectEqual ?? 15;
      const unifyType = params.unifyType || "zhai";
      const queryFieldIn = params.queryFieldIn || CONFIG.fields;
      const vsType = params.vsType || "week";
      const vsTime = params.vsTime || endTime;
      const base = Object.assign({
        rptType: CONFIG.rptType,
        source: "baseReport",
        fromRealTime: !!CONFIG.defaults.forceRealTime || endTime === fmt(now),
        startTime,
        endTime,
        splitType,
        effectEqual,
        unifyType,
        queryFieldIn,
        vsType,
        vsTime
      }, CONFIG.baseExtras, {
        bizCode: "universalBP",
        csrfId,
        loginPointId
      });
      let body;
      switch (mode) {
        case "sum":
          body = Object.assign({}, base, { queryDomains: ["account"] });
          break;
        case "trend":
          body = Object.assign({}, base, { queryDomains: ["date"], moduleSource: "foldLine" });
          break;
        case "list":
        default:
          body = Object.assign({}, base, {
            queryDomains: CONFIG.listDomains,
            byPage: true,
            totalTag: true,
            needCountAccelerate: CONFIG.needCountAccelerate !== false,
            byPageWithoutCount: false,
            pageSize: params.pageSize || 20,
            offset: params.offset || 0,
            havingList: params.havingList || []
          });
          break;
      }
      const resp = await fetchWithTimeout("/report/query.json?csrfId=" + csrfId + "&bizCode=universalBP", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const res = await resp.json();
      return {
        ok: res.info?.ok,
        data: res.data,
        mode,
        rptType: CONFIG.rptType
      };
    }
    async function checkAccess() {
      const resp = await fetchWithTimeout("/member/checkAccess.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bizCode: "universalBP" })
      });
      const res = await resp.json();
      return {
        csrfId: res.data?.accessInfo?.csrfId || "",
        loginPointId: res.data?.loginPointId || ""
      };
    }
    function fetchWithTimeout(url, opts = {}, timeoutMs = 15e3) {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), timeoutMs);
      return fetch(url, Object.assign({}, opts, { signal: ctrl.signal })).finally(() => clearTimeout(t));
    }
    return async function(...args) {
      for (let _attempt = 0; _attempt <= 2; _attempt++) {
        try {
          return await queryReport(...args);
        } catch (e) {
          if (_attempt >= 2) throw e;
          await new Promise((r) => setTimeout(r, 1e3 + Math.random() * 2e3));
        }
      }
    };
  }
  var REPORT_CONFIG = {
    "name": "report-coupon",
    "title": "\u6743\u76CA\u62A5\u8868",
    "pageUrl": "https://one.alimama.com/index.html#!/report/coupon?rptType=coupon",
    "rptType": "coupon",
    "listDomains": [
      "adgroup",
      "coupon"
    ],
    "needCountAccelerate": false,
    "baseExtras": {
      "bizCodeIn": [
        "onebpSearch"
      ]
    },
    "defaults": {
      "startDaysAgo": 7,
      "endDaysAgo": 1,
      "splitType": "day",
      "forceRealTime": false
    },
    "fields": [
      "newImpressionUv",
      "newItemColInshopUv",
      "adPv",
      "click",
      "charge",
      "ctr",
      "ecpc",
      "ecpm"
    ]
  };
  const query = createReportScript(REPORT_CONFIG);
  return { query, config: REPORT_CONFIG };
}
var reportCouponQuery = withReportReuse({
  scene: "alimama",
  description: "\u4E07\u76F8\u53F0\u6743\u76CA\u62A5\u8868\uFF08\u6309\u5355\u5143+\u6743\u76CA\uFF0Cmode=list/sum/trend\uFF09",
  args: {
    "mode": "list",
    "startTime": "YYYY-MM-DD \u9ED8\u8BA47\u5929\u524D",
    "endTime": "\u9ED8\u8BA4\u6628\u5929"
  },
  buildExpression(args) {
    return `(${createReportCouponRuntime.toString()})().query(${JSON.stringify(args)})`;
  }
}, createReportCouponRuntime().config);

// packages/tx/wxt/data-queries/report-real-time.ts
function createReportRealTimeRuntime() {
  function createReportScript(CONFIG) {
    async function queryReport(params = {}) {
      const { csrfId, loginPointId } = await checkAccess();
      const now = /* @__PURE__ */ new Date();
      const fmt = (d) => d.toISOString().split("T")[0];
      const daysAgo = (n) => {
        const d = new Date(now);
        d.setDate(d.getDate() - n);
        return fmt(d);
      };
      const mode = params.mode || "list";
      const startTime = params.startTime || daysAgo(CONFIG.defaults.startDaysAgo);
      const endTime = params.endTime || daysAgo(CONFIG.defaults.endDaysAgo);
      const splitType = params.splitType || CONFIG.defaults.splitType;
      const effectEqual = params.effectEqual ?? 15;
      const unifyType = params.unifyType || "zhai";
      const queryFieldIn = params.queryFieldIn || CONFIG.fields;
      const vsType = params.vsType || "week";
      const vsTime = params.vsTime || endTime;
      const base = Object.assign({
        rptType: CONFIG.rptType,
        source: "baseReport",
        fromRealTime: !!CONFIG.defaults.forceRealTime || endTime === fmt(now),
        startTime,
        endTime,
        splitType,
        effectEqual,
        unifyType,
        queryFieldIn,
        vsType,
        vsTime
      }, CONFIG.baseExtras, {
        bizCode: "universalBP",
        csrfId,
        loginPointId
      });
      let body;
      switch (mode) {
        case "sum":
          body = Object.assign({}, base, { queryDomains: ["account"] });
          break;
        case "trend":
          body = Object.assign({}, base, { queryDomains: ["date"], moduleSource: "foldLine" });
          break;
        case "list":
        default:
          body = Object.assign({}, base, {
            queryDomains: CONFIG.listDomains,
            byPage: true,
            totalTag: true,
            needCountAccelerate: CONFIG.needCountAccelerate !== false,
            byPageWithoutCount: false,
            pageSize: params.pageSize || 20,
            offset: params.offset || 0,
            havingList: params.havingList || []
          });
          break;
      }
      const resp = await fetchWithTimeout("/report/query.json?csrfId=" + csrfId + "&bizCode=universalBP", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const res = await resp.json();
      return {
        ok: res.info?.ok,
        data: res.data,
        mode,
        rptType: CONFIG.rptType
      };
    }
    async function checkAccess() {
      const resp = await fetchWithTimeout("/member/checkAccess.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bizCode: "universalBP" })
      });
      const res = await resp.json();
      return {
        csrfId: res.data?.accessInfo?.csrfId || "",
        loginPointId: res.data?.loginPointId || ""
      };
    }
    function fetchWithTimeout(url, opts = {}, timeoutMs = 15e3) {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), timeoutMs);
      return fetch(url, Object.assign({}, opts, { signal: ctrl.signal })).finally(() => clearTimeout(t));
    }
    return async function(...args) {
      for (let _attempt = 0; _attempt <= 2; _attempt++) {
        try {
          return await queryReport(...args);
        } catch (e) {
          if (_attempt >= 2) throw e;
          await new Promise((r) => setTimeout(r, 1e3 + Math.random() * 2e3));
        }
      }
    };
  }
  var REPORT_CONFIG = {
    "name": "report-real-time",
    "title": "\u5B9E\u65F6\u62A5\u8868",
    "pageUrl": "https://one.alimama.com/index.html#!/report/real_time?rptType=real_time",
    "rptType": "real_time",
    "listDomains": [
      "scene"
    ],
    "needCountAccelerate": false,
    "baseExtras": {
      "bizCodeIn": [
        "onebpSite"
      ]
    },
    "defaults": {
      "startDaysAgo": 0,
      "endDaysAgo": 0,
      "splitType": "hour",
      "forceRealTime": true
    },
    "fields": [
      "charge",
      "adPv",
      "click",
      "ctr",
      "ecpc",
      "ecpm",
      "prepayInshopAmt",
      "prepayInshopNum",
      "prepayDirAmt",
      "prepayDirNum",
      "prepayIndirAmt",
      "prepayIndirNum"
    ]
  };
  const query = createReportScript(REPORT_CONFIG);
  return { query };
}
var reportRealTimeQuery = {
  scene: "alimama",
  description: "\u4E07\u76F8\u53F0\u5B9E\u65F6\u62A5\u8868\uFF08\u9ED8\u8BA4\u4ECA\u5929\u6309\u5C0F\u65F6\uFF0Cmode=list/sum/trend\uFF09",
  args: {
    "mode": "list",
    "splitType": "hour"
  },
  buildExpression(args) {
    return `(${createReportRealTimeRuntime.toString()})().query(${JSON.stringify(args)})`;
  }
};

// packages/tx/wxt/data-queries/report-charge-sum.ts
function createReportChargeSumRuntime() {
  function createReportScript(CONFIG) {
    async function queryReport(params = {}) {
      const { csrfId, loginPointId } = await checkAccess();
      const now = /* @__PURE__ */ new Date();
      const fmt = (d) => d.toISOString().split("T")[0];
      const daysAgo = (n) => {
        const d = new Date(now);
        d.setDate(d.getDate() - n);
        return fmt(d);
      };
      const mode = params.mode || "list";
      const startTime = params.startTime || daysAgo(CONFIG.defaults.startDaysAgo);
      const endTime = params.endTime || daysAgo(CONFIG.defaults.endDaysAgo);
      const splitType = params.splitType || CONFIG.defaults.splitType;
      const effectEqual = params.effectEqual ?? 15;
      const unifyType = params.unifyType || "zhai";
      const queryFieldIn = params.queryFieldIn || CONFIG.fields;
      const vsType = params.vsType || "week";
      const vsTime = params.vsTime || endTime;
      const base = Object.assign({
        rptType: CONFIG.rptType,
        source: "baseReport",
        fromRealTime: !!CONFIG.defaults.forceRealTime || endTime === fmt(now),
        startTime,
        endTime,
        splitType,
        effectEqual,
        unifyType,
        queryFieldIn,
        vsType,
        vsTime
      }, CONFIG.baseExtras, {
        bizCode: "universalBP",
        csrfId,
        loginPointId
      });
      let body;
      switch (mode) {
        case "sum":
          body = Object.assign({}, base, { queryDomains: ["account"] });
          break;
        case "trend":
          body = Object.assign({}, base, { queryDomains: ["date"], moduleSource: "foldLine" });
          break;
        case "list":
        default:
          body = Object.assign({}, base, {
            queryDomains: CONFIG.listDomains,
            byPage: true,
            totalTag: true,
            needCountAccelerate: CONFIG.needCountAccelerate !== false,
            byPageWithoutCount: false,
            pageSize: params.pageSize || 20,
            offset: params.offset || 0,
            havingList: params.havingList || []
          });
          break;
      }
      const resp = await fetchWithTimeout("/report/query.json?csrfId=" + csrfId + "&bizCode=universalBP", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const res = await resp.json();
      return {
        ok: res.info?.ok,
        data: res.data,
        mode,
        rptType: CONFIG.rptType
      };
    }
    async function checkAccess() {
      const resp = await fetchWithTimeout("/member/checkAccess.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bizCode: "universalBP" })
      });
      const res = await resp.json();
      return {
        csrfId: res.data?.accessInfo?.csrfId || "",
        loginPointId: res.data?.loginPointId || ""
      };
    }
    function fetchWithTimeout(url, opts = {}, timeoutMs = 15e3) {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), timeoutMs);
      return fetch(url, Object.assign({}, opts, { signal: ctrl.signal })).finally(() => clearTimeout(t));
    }
    return async function(...args) {
      for (let _attempt = 0; _attempt <= 2; _attempt++) {
        try {
          return await queryReport(...args);
        } catch (e) {
          if (_attempt >= 2) throw e;
          await new Promise((r) => setTimeout(r, 1e3 + Math.random() * 2e3));
        }
      }
    };
  }
  var REPORT_CONFIG = {
    "name": "report-charge-sum",
    "title": "\u82B1\u8D39\u6C47\u603B\uFF08\u5404\u8425\u9500\u573A\u666F\u82B1\u8D39\u5206\u5E03\uFF09",
    "pageUrl": "https://one.alimama.com/index.html#!/report/account?rptType=account",
    "rptType": "account",
    "listDomains": [
      "scene"
    ],
    "needCountAccelerate": true,
    "baseExtras": {},
    "defaults": {
      "startDaysAgo": 7,
      "endDaysAgo": 1,
      "splitType": "day",
      "forceRealTime": false
    },
    "fields": [
      "charge"
    ]
  };
  const query = createReportScript(REPORT_CONFIG);
  return { query, config: REPORT_CONFIG };
}
var reportChargeSumQuery = withReportReuse({
  scene: "alimama",
  description: "\u4E07\u76F8\u53F0\u5404\u8425\u9500\u573A\u666F\u82B1\u8D39\u5206\u5E03\uFF08account \u62A5\u8868 scene \u7EF4\u5EA6 charge \u5B57\u6BB5\uFF09",
  args: {
    "startTime": "YYYY-MM-DD \u9ED8\u8BA47\u5929\u524D",
    "endTime": "\u9ED8\u8BA4\u6628\u5929"
  },
  buildExpression(args) {
    return `(${createReportChargeSumRuntime.toString()})().query(${JSON.stringify(args)})`;
  }
}, createReportChargeSumRuntime().config);

// packages/tx/wxt/data-queries/shop-item-list.ts
function readShopItemSelection() {
  const saved = window.localStorage.getItem("dmp_new_item_list_inds");
  if (!saved) return null;
  const selected = JSON.parse(saved);
  if (!Array.isArray(selected) || selected.some((code) => typeof code !== "string")) {
    throw Error("\u5168\u5E97\u5355\u54C1\u5217\u8868\u7684\u6307\u6807\u8BBE\u7F6E\u65E0\u6548");
  }
  return selected;
}
function createShopItemListSource() {
  const listModel = "dmp-advgateway_api_goods_shop_item_list_get";
  const fieldsModel = "dmp-advgateway_api_goods_shop_item_indicators_get";
  const itemId = (value) => typeof value === "string" && value.trim() || typeof value === "number" && Number.isSafeInteger(value) ? String(value).trim() : "";
  function readPage(list, pager, page, pageSize) {
    const total = Number(pager?.total);
    const offset = (page - 1) * pageSize;
    if (!pager || pager.total == null || pager.total === "" || !Array.isArray(list) || ![page, pageSize, total, offset].every(Number.isSafeInteger) || page < 1 || pageSize < 1 || total < 0 || Number(pager.currentPage ?? pager.pageNum ?? pager.page) !== page || Number(pager.pageSize) !== pageSize || (total === 0 ? page !== 1 : offset >= total) || list.length !== Math.min(pageSize, total - offset)) return null;
    const ids = list.map((row) => itemId(row?.id));
    if (ids.some((id2) => !id2) || new Set(ids).size !== ids.length) return null;
    return { page, pageSize, total, list };
  }
  function readMetric(row, code) {
    const matches10 = Array.isArray(row?.indicators) ? row.indicators.filter((metric) => metric?.key === code) : [];
    if (matches10.length !== 1) throw Error("ITEM_INDICATOR_MISSING");
    return matches10[0];
  }
  function nativeModule(name) {
    try {
      const loaded = window.seajs?.require?.(name);
      return loaded?.default ?? loaded;
    } catch {
      return void 0;
    }
  }
  function findService() {
    const service = nativeModule("dmp-new/services/service");
    const models = service?.getService?.();
    if (typeof service?.fetch === "function" && models?.meta?.(listModel)?.name === listModel && models.meta(fieldsModel)?.name === fieldsModel) return service;
  }
  async function request(service, name, params) {
    try {
      const [response] = await service.fetch([{ name, params }]);
      return response?.get?.("data");
    } catch (error) {
      const detail = String(error?.msg ?? error?.message ?? "");
      if (/rgv587|captcha|安全验证|人机验证/i.test(detail)) throw Error("RISK_CONTROL: \u8BF7\u5728\u4E07\u76F8\u53F0\u5B8C\u6210\u4EBA\u5DE5\u9A8C\u8BC1");
      if (/未登录|登录过期|session.expired/i.test(detail)) throw Error("TARGET_LOGIN_REQUIRED: \u8BF7\u5148\u767B\u5F55\u4E07\u76F8\u53F0");
      if (/无权|权限不足/.test(detail)) throw Error("PLATFORM_PERMISSION_DENIED: \u5F53\u524D\u5E97\u94FA\u6CA1\u6709\u67E5\u770B\u5168\u5E97\u5355\u54C1\u5217\u8868\u7684\u6743\u9650");
      throw Error("\u5168\u5E97\u5355\u54C1\u5217\u8868\u6682\u65F6\u65E0\u6CD5\u83B7\u53D6");
    }
  }
  function requestPage(service, conditions4) {
    return request(service, listModel, { ...conditions4, priceLevels: conditions4.priceLevels.join(",") });
  }
  async function readFields(service, selection) {
    const magix = nativeModule("magix");
    const memberId = (magix?.config?.("onebp.user") || magix?.config?.("mx.user"))?.meta?.memberId;
    const key = Symbol.for("dabiai.wxt.shopItemIndicators");
    const doc = document;
    const cached = doc[key];
    let fields = cached && memberId && cached.memberId === memberId && cached.service === service ? cached.fields : void 0;
    if (!fields) {
      const response = await request(service, fieldsModel, { bizCode: "universalBP", type: 1 });
      if (!Array.isArray(response) || !response.length || response.some((field) => typeof field?.key !== "string" || typeof field?.name !== "string")) {
        throw Error("\u5168\u5E97\u5355\u54C1\u5217\u8868\u7684\u6307\u6807\u4FE1\u606F\u4E0D\u5B8C\u6574");
      }
      fields = response;
      if (memberId) doc[key] = { service, memberId, fields };
    }
    const selected = selection ?? fields.filter((field) => field.default).map((field) => field.key);
    return selected.flatMap((code) => {
      const field = fields.find((item) => item.key === code);
      return field ? [field] : [];
    });
  }
  return { itemId, readPage, readMetric, findService, readFields, requestPage };
}

// packages/tx/wxt/data-queries/shop-item-list-args.ts
function normalizeShopItemListArgs(input) {
  const allowed = ["endDate", "period", "page", "pageSize", "keyword", "cate1Id", "cate2Id", "leafCateId", "priceLevels", "lifeStageCodes", "itemLabels"];
  const {
    endDate,
    period: period9 = 30,
    page = 1,
    pageSize = 100,
    keyword = "",
    cate1Id,
    cate2Id,
    leafCateId,
    priceLevels = [],
    lifeStageCodes,
    itemLabels
  } = input;
  const day2 = typeof endDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(endDate) ? Date.parse(endDate + "T00:00:00Z") : NaN;
  const filters = [priceLevels, lifeStageCodes, itemLabels];
  if (Object.keys(input).some((key) => !allowed.includes(key)) || !Number.isFinite(day2) || new Date(day2).toISOString().slice(0, 10) !== endDate || ![1, 7, 30].includes(Number(period9)) || typeof period9 !== "number" && typeof period9 !== "string" || typeof page !== "number" || !Number.isSafeInteger(page) || page < 1 || typeof pageSize !== "number" || !Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 100 || !Number.isSafeInteger((page - 1) * pageSize) || typeof keyword !== "string" || [cate1Id, cate2Id, leafCateId].some((id2) => id2 !== void 0 && (typeof id2 !== "string" || !/^\d+$/.test(id2))) || !Array.isArray(priceLevels) || filters.some((filter) => filter !== void 0 && (!Array.isArray(filter) || filter.some((code) => typeof code !== "string" || !code || code.includes(","))))) {
    throw Error("\u5168\u5E97\u5355\u54C1\u5217\u8868\u7684\u65E5\u671F\u3001\u7B5B\u9009\u6216\u5206\u9875\u53C2\u6570\u65E0\u6548");
  }
  return {
    endDate,
    period: Number(period9),
    page,
    pageSize,
    keyword,
    priceLevels,
    ...cate1Id !== void 0 ? { cate1Id } : {},
    ...cate2Id !== void 0 ? { cate2Id } : {},
    ...leafCateId !== void 0 ? { leafCateId } : {},
    ...lifeStageCodes !== void 0 ? { lifeStageCodes } : {},
    ...itemLabels !== void 0 ? { itemLabels } : {}
  };
}

// packages/tx/wxt/data-queries/shop-item-list-query.ts
function createShopItemListQueryRuntime(source, normalize, readSelection) {
  const { itemId, readPage, readMetric, findService, readFields, requestPage } = source;
  async function query(input) {
    const args = normalize(input);
    const { endDate, period: period9, page, pageSize } = args;
    const checkAccess = () => {
      if (/rgv587|punish|captcha/i.test(location.href)) throw Error("RISK_CONTROL: \u8BF7\u5728\u4E07\u76F8\u53F0\u5B8C\u6210\u4EBA\u5DE5\u9A8C\u8BC1");
      if (location.origin !== "https://one.alimama.com" || /login/i.test(location.pathname + location.hash)) {
        throw Error("TARGET_LOGIN_REQUIRED: \u8BF7\u5148\u767B\u5F55\u4E07\u76F8\u53F0");
      }
    };
    const deadline = Date.now() + 12e3;
    let service;
    while (true) {
      checkAccess();
      service = findService();
      if (service) break;
      if (Date.now() >= deadline) throw Error("\u5168\u5E97\u5355\u54C1\u5217\u8868\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u786E\u8BA4\u5E97\u94FA\u6709\u67E5\u770B\u6743\u9650");
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    const definitions = await readFields(service, readSelection());
    checkAccess();
    const conditions4 = {
      ...args,
      bizCode: "universalBP",
      type: "1",
      period: String(period9)
    };
    const data = await requestPage(service, conditions4);
    checkAccess();
    if (findService() !== service) throw Error("\u5168\u5E97\u5355\u54C1\u5217\u8868\u9875\u9762\u5DF2\u53D8\u5316");
    const result = readPage(data?.list, data?.pager, page, pageSize);
    if (!result) throw Error("\u5168\u5E97\u5355\u54C1\u5217\u8868\u8FD4\u56DE\u4E0D\u5B8C\u6574\u6216\u9875\u7801\u8D85\u51FA\u8303\u56F4");
    const fields = definitions.map((field) => ({
      key: field.key,
      name: field.name,
      valueType: field.valueType,
      hasPeer: field.key !== "alipayAmt" && !field.disablePeerValue
    }));
    if (!fields.length || fields.some((field) => !field.key || ![0, 1, 2].includes(Number(field.valueType))) || new Set(fields.map((field) => field.key)).size !== fields.length || result.list.some((row) => typeof row.name !== "string" || !row.name.trim())) {
      throw Error("\u5168\u5E97\u5355\u54C1\u5217\u8868\u7684\u5546\u54C1\u6216\u6307\u6807\u4FE1\u606F\u4E0D\u5B8C\u6574");
    }
    const plainText = (value) => {
      const element = document.createElement("div");
      element.innerHTML = typeof value === "string" ? value : "";
      return element.textContent?.replace(/[\ue000-\uf8ff]/g, "").trim() || null;
    };
    const items = result.list.map((row) => ({
      itemId: itemId(row.id),
      name: row.name,
      url: row.detailUrl,
      onlineDays: row.onlineDays,
      tags: row.itemLabelsV2?.map((tag) => tag.name) ?? [],
      lifecycle: row.lifeCycleList?.map((stage) => stage.lifeCycleDesc) ?? [],
      categoryRank: plainText(row.cateRankDesc),
      categoryRankChange: plainText(row.cateRankComparison),
      indicators: Object.fromEntries(fields.map((field) => {
        const metric = readMetric(row, field.key);
        return [field.key, {
          value: metric.value ?? null,
          growthRate: metric.growthRate ?? null,
          ...field.hasPeer ? { peerValue: metric.generalizedPeerValue ?? metric.peerValue ?? null } : {}
        }];
      }))
    }));
    return { ok: true, endDate, period: period9, pager: { page, pageSize, total: result.total }, fields, items };
  }
  return { query };
}
var shopItemListQuery = {
  scene: "alimama",
  description: "\u4E07\u76F8\u53F0\u5168\u5E97\u5355\u54C1\u5217\u8868\uFF0C\u542B\u5546\u54C1\u672C\u5E97\u6307\u6807\u3001\u73AF\u6BD4\u53CA\u9875\u9762\u63D0\u4F9B\u7684\u540C\u884C\u540C\u5C42\u5747\u503C\uFF0C\u5355\u9875",
  args: {
    endDate: "\u5FC5\u586B YYYY-MM-DD",
    period: "1/7/30\uFF0C\u9ED8\u8BA430",
    page: 1,
    pageSize: "1\u2013100\uFF0C\u9ED8\u8BA4100",
    keyword: "\u53EF\u9009\u5546\u54C1\u540D\u79F0\u6216ID",
    cate1Id: "\u53EF\u9009\u4E00\u7EA7\u7C7B\u76EEID",
    cate2Id: "\u53EF\u9009\u4E8C\u7EA7\u7C7B\u76EEID",
    leafCateId: "\u53EF\u9009\u53F6\u5B50\u7C7B\u76EEID",
    priceLevels: "\u53EF\u9009\u4EF7\u683C\u5E26\u7F16\u7801\u6570\u7EC4",
    lifeStageCodes: "\u53EF\u9009\u6210\u957F\u9636\u6BB5\u7F16\u7801\u6570\u7EC4",
    itemLabels: "\u53EF\u9009\u6D1E\u5BDF\u6807\u7B7E\u7F16\u7801\u6570\u7EC4"
  },
  buildExpression(args) {
    return `(${createShopItemListQueryRuntime.toString()})((${createShopItemListSource.toString()})(),(${normalizeShopItemListArgs.toString()}),(${readShopItemSelection.toString()})).query(${JSON.stringify(args)})`;
  }
};

// packages/tx/wxt/data-queries/shop-item-list-reuse.ts
var object2 = (value) => !!value && typeof value === "object" && !Array.isArray(value);
var beijingDay = (time) => new Date(Date.parse(time) + 8 * 36e5).toISOString().slice(0, 10);
function readShopIdentity(readSelection) {
  if (location.origin !== "https://one.alimama.com" || document.readyState !== "complete") return null;
  const identities = Array.from(document.querySelectorAll("[mx-view]")).flatMap((element) => {
    const path = element.getAttribute("mx-view")?.split("?")[0] ?? "";
    if (path !== "onebp/views/pages/home/index" && path !== "dmp-new/views/pages/cross-bp/item-insight/index" && !/^onebp\/views\/pages\/report\/[^/]+$/.test(path)) return [];
    const view = Object.values(element.vframe ?? {}).find((item) => typeof item?.updater?.get === "function");
    const meta = view?.updater.get()?.user?.meta;
    const id2 = meta?.memberId;
    const memberId = typeof id2 === "string" || Number.isSafeInteger(id2) ? String(id2) : "";
    const shopName = typeof meta?.nickName === "string" ? meta.nickName.split(/[:：]/, 1)[0].trim() : "";
    return /^[1-9]\d*$/.test(memberId) && shopName ? [{ memberId, shopName }] : [];
  });
  const current2 = identities[0];
  return current2 && identities.every((shop) => shop.memberId === current2.memberId && shop.shopName === current2.shopName) ? { ...current2, selectedInds: readSelection() } : null;
}
var shopExpression = `(${readShopIdentity.toString()})(${readShopItemSelection.toString()})`;
async function identify2(context) {
  context.signal.throwIfAborted();
  if (!context.evaluate) throw Error("\u5F53\u524D\u5BA2\u6237\u7AEF\u6682\u4E0D\u652F\u6301\u6309\u5E97\u94FA\u4FDD\u5B58\u53D6\u6570\u7ED3\u679C\uFF0C\u8BF7\u66F4\u65B0\u5BA2\u6237\u7AEF\u540E\u91CD\u8BD5\u3002");
  const shop = await context.evaluate(shopExpression);
  context.signal.throwIfAborted();
  if (!object2(shop) || typeof shop.memberId !== "string" || !/^[1-9]\d*$/.test(shop.memberId) || typeof shop.shopName !== "string" || !shop.shopName.trim()) throw Error("\u5C1A\u672A\u786E\u8BA4\u5F53\u524D\u4E07\u76F8\u53F0\u5E97\u94FA\uFF0C\u8BF7\u7B49\u5F85\u9875\u9762\u52A0\u8F7D\u540E\u91CD\u8BD5\u3002");
  const selected = shop.selectedInds;
  if (selected !== null && (!Array.isArray(selected) || selected.some((code) => typeof code !== "string"))) {
    throw Error("\u5168\u5E97\u5355\u54C1\u5217\u8868\u7684\u6307\u6807\u8BBE\u7F6E\u65E0\u6548");
  }
  return { memberId: shop.memberId, shopName: shop.shopName, selectedInds: selected };
}
async function verify(prepared, context) {
  const shop = await identify2(context);
  if (shop.memberId !== prepared.query?.memberId || shop.shopName !== prepared.query?.shopName) {
    throw Error("TARGET_IDENTITY_CHANGED: \u5F53\u524D\u4E07\u76F8\u53F0\u5E97\u94FA\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u53D6\u6570\u3002");
  }
  if (JSON.stringify(shop.selectedInds) !== JSON.stringify(prepared.query?.selectedInds ?? null)) {
    throw Error("\u5F53\u524D\u4E07\u76F8\u53F0\u6307\u6807\u8BBE\u7F6E\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u53D6\u6570\u3002");
  }
}
function complete2(result, args) {
  if (!object2(result) || result.ok !== true || result.endDate !== args.endDate || result.period !== args.period || !object2(result.pager) || !Array.isArray(result.items) || !Array.isArray(result.fields) || !result.fields.length) return false;
  const { page, pageSize, total } = result.pager;
  const offset = (page - 1) * pageSize;
  if (page !== args.page || pageSize !== args.pageSize || (total === 0 ? page !== 1 : offset >= total) || !isCompleteListPage({ totalCount: total, offset, pageSize, returnedCount: result.items.length })) return false;
  const keys = /* @__PURE__ */ new Set();
  for (const field of result.fields) {
    if (!object2(field) || typeof field.key !== "string" || !field.key || keys.has(field.key) || typeof field.name !== "string" || !field.name.trim() || typeof field.hasPeer !== "boolean" || ![0, 1, 2, "0", "1", "2"].includes(field.valueType)) return false;
    keys.add(field.key);
  }
  const ids = /* @__PURE__ */ new Set();
  const metricValue = (value) => value === null || typeof value === "string" || typeof value === "number" && Number.isFinite(value);
  for (const item of result.items) {
    if (!object2(item) || typeof item.itemId !== "string" || !item.itemId.trim() || ids.has(item.itemId) || typeof item.name !== "string" || !item.name.trim() || !object2(item.indicators)) return false;
    ids.add(item.itemId);
    for (const field of result.fields) {
      const metric = item.indicators[field.key];
      if (!object2(metric) || !metricValue(metric.value) || !metricValue(metric.growthRate) || (field.hasPeer ? !metricValue(metric.peerValue) : Object.hasOwn(metric, "peerValue"))) return false;
    }
  }
  return true;
}
function withShopItemListReuse(query) {
  return {
    ...query,
    buildExpression(input) {
      const { __wxtShopItemReuse: expected, ...args } = input;
      const business = query.buildExpression(args);
      if (!object2(expected)) return business;
      return `(async () => {
        const expected = ${JSON.stringify(expected)};
        const verify = () => {
          const shop = ${shopExpression};
          if (!shop || shop.memberId !== expected.memberId || shop.shopName !== expected.shopName) {
            throw Error('TARGET_IDENTITY_CHANGED: \u5F53\u524D\u4E07\u76F8\u53F0\u5E97\u94FA\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u53D6\u6570\u3002');
          }
          if (JSON.stringify(shop.selectedInds) !== JSON.stringify(expected.selectedInds)) {
            throw Error('\u5F53\u524D\u4E07\u76F8\u53F0\u6307\u6807\u8BBE\u7F6E\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u53D6\u6570\u3002');
          }
        };
        verify(); const result = await (${business}); verify(); return result;
      })()`;
    },
    reuse: {
      source_type: "tx",
      source_key: "wxt.shop.itemList",
      data_version: 1,
      async prepare(input, context) {
        const { __wxtShopItemReuse: _ignored, ...original } = input;
        const args = normalizeShopItemListArgs(original);
        if (!context.targetIdentity || args.endDate >= beijingDay(context.now)) return { args, query: null };
        const shop = await identify2(context);
        const { selectedInds, ...identity14 } = shop;
        return {
          args: { ...args, __wxtShopItemReuse: shop },
          query: { ...args, ...identity14, ...selectedInds === null ? {} : { selectedInds } }
        };
      },
      async canReuse(cached, prepared, context) {
        if (!prepared.query || !Number.isFinite(Date.parse(cached.fetched_at))) return false;
        await verify(prepared, context);
        const endDate = String(prepared.args.endDate);
        return endDate < beijingDay(context.now) && endDate < beijingDay(cached.fetched_at) && complete2(cached.result, prepared.args);
      },
      async isComplete(result, prepared, context) {
        if (!prepared.query) return false;
        await verify(prepared, context);
        return String(prepared.args.endDate) < beijingDay(context.now) && complete2(result, prepared.args);
      }
    }
  };
}

// packages/tx/wxt/data-queries/index.ts
var wxtDataQueries = {
  "report-account": reportAccountQuery,
  "report-campaign": reportCampaignQuery,
  "report-adgroup": reportAdgroupQuery,
  "report-bidword": reportBidwordQuery,
  "report-crowd": reportCrowdQuery,
  "report-area": reportAreaQuery,
  "report-item-promotion": reportItemPromotionQuery,
  "report-other-promotion": reportOtherPromotionQuery,
  "report-creative": reportCreativeQuery,
  "report-coupon": reportCouponQuery,
  "report-real-time": reportRealTimeQuery,
  "report-charge-sum": reportChargeSumQuery,
  "wxt-shop-item-list": withShopItemListReuse(shopItemListQuery)
};

// packages/tx/wxt/creative-rank/actions.ts
var import_plugins4 = require("@dabi/plugins");

// packages/tx/wxt/creative-rank/model.ts
var FRAME = { urlIncludes: ["https://agi.alimama.com/bpWidget/rank"], parent: { urlIncludes: ["https://one.alimama.com/index.html"] } };
function matches2(url) {
  try {
    const u = new URL(url);
    return u.hostname === "one.alimama.com" && u.pathname === "/index.html" && u.hash.split("?")[0] === "#!/tool/creative/rank";
  } catch {
    return false;
  }
}
function canonical2(value) {
  if (Array.isArray(value)) return JSON.stringify(value.map((v) => JSON.parse(canonical2(v))));
  if (value && typeof value === "object") return JSON.stringify(Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, JSON.parse(canonical2(v))])));
  return JSON.stringify(value ?? null);
}
function scope(s) {
  return canonical2([s.filters, s.items[0]?.logdate ?? ""]);
}
function ready(s) {
  return !s.summary.streaming && s.summary.responded && !s.summary.error && Boolean(s.summary.content.trim());
}
var limitLabel = (limit) => limit === "all" ? "\u5168\u90E8" : `\u524D${limit}`;
function validate2(s) {
  if (s?.verificationRequired) throw Error("RISK_CAPTCHA");
  if (!s || !["image", "video"].includes(String(s.filters?.creativeType))) throw Error("IMAGES_ONLY");
  if (!Number.isInteger(s.total) || s.total < 0 || !Array.isArray(s.items) || !s.filters?.bizCode || !s.filters?.ds) throw Error("NOT_READY");
  for (const item of s.items) {
    const video = s.filters.creativeType === "video";
    const u = new URL(video ? item.url : item.originUrl || item.url);
    if (u.protocol !== "https:" || !(video ? /(^|\.)(cloudvideocdn\.taobao\.com|alicdn\.com)$/ : /(^|\.)alicdn\.com$/).test(u.hostname)) throw Error("MEDIA_SOURCE_INVALID");
  }
}
function categoryName(s) {
  const label = s.labels.find((label2) => /^商品类目[:：]/.test(label2)) ?? s.labels.find((label2) => !/[:：]/.test(label2));
  return (label ?? s.items[0]?.cateName ?? "\u5F53\u524D\u7C7B\u76EE").replace(/^商品类目[:：]\s*/, "").replace(/\/全部$/, "").trim() || "\u5F53\u524D\u7C7B\u76EE";
}
function categoryDirectory(s) {
  return categoryName(s).replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").replace(/[. ]+$/g, "") || "\u5F53\u524D\u7C7B\u76EE";
}
function summaryMarkdown(s) {
  return `# ${categoryName(s)} \xB7 \u9AD8\u9891\u5171\u6027

${s.summary.content}
`;
}

// packages/tx/wxt/creative-rank/media.ts
var import_plugins2 = require("@dabi/plugins");
async function exportMaterials(items, limit, path, identity14, check, signal, report, video = true) {
  const media = video ? "\u89C6\u9891" : "\u56FE\u7247";
  const mediaPath = `${path}/${media}`;
  const outputFiles = [], fileIds = [];
  for (let i = 0; i < items.length; i++) {
    signal.throwIfAborted();
    await check();
    const item = items[i], key2 = identity14(video ? `video:${i + 1}:${item.creativeId}` : `image:${i + 1}:${item.originUrl || item.url}`), cached2 = import_plugins2.resourceCache.get(key2);
    if (cached2.phase === "ready" && cached2.outputPath) {
      outputFiles.push(cached2.outputPath);
      if (cached2.fileId) fileIds.push(cached2.fileId);
    } else {
      const name = `${String(i + 1).padStart(3, "0")}_${item.advertiserName.replace(/[\\/:*?"<>|]/g, "_") || "\u521B\u610F\u89C6\u9891"}_${item.creativeId}.mp4`;
      const result = await import_plugins2.resourceCache.run(key2, async () => {
        if (video) return (0, import_plugins2.saveVideos)({ path: mediaPath, items: [{ url: item.url, kind: "mp4", cover: item.coverUrl, title: item.advertiserName, filename: name }] });
        const url = item.originUrl || item.url;
        const ext = new URL(url).pathname.match(/\.(png|jpe?g|webp|gif)$/i)?.[1] || "jpg";
        const saved2 = await (0, import_plugins2.saveFiles)({ path: mediaPath, files: [{ url, fileName: `\u7D20\u6750_${String(i + 1).padStart(3, "0")}.${ext}` }], signal });
        if (!saved2.ok) throw Error("IMAGE_SAVE_FAILED");
        return saved2;
      });
      if (result.saved.length !== 1) throw Error("MEDIA_SAVE_FAILED");
      outputFiles.push(result.saved[0].path);
      const saved = result.saved[0];
      const id2 = saved.fileId ?? import_plugins2.resourceCache.get(key2).fileId;
      if (id2) fileIds.push(id2);
    }
    report(48 + Math.floor((i + 1) / items.length * 42), `\u6B63\u5728\u4FDD\u5B58\u521B\u610F${media}\uFF1A${i + 1}/${items.length} \u6761`);
  }
  signal.throwIfAborted();
  await check();
  report(94, `\u6B63\u5728\u751F\u6210${media}\u6570\u636E CSV`);
  const key = identity14(`${video ? "video" : "image"}-csv:${limit}`), cached = import_plugins2.resourceCache.get(key);
  if (cached.phase === "ready" && cached.outputPath && cached.fileId) {
    outputFiles.push(cached.outputPath);
    fileIds.push(cached.fileId);
  } else {
    const columns2 = [["sequence", "\u5E8F\u53F7"], ["creativeId", "\u521B\u610FID"], ["advertiserName", "\u5E97\u94FA\u540D\u79F0"], ["cateName", "\u5546\u54C1\u7C7B\u76EE"], ["itemIdList", "\u5173\u8054\u5546\u54C1ID"], ["priceRangeName", "\u4EF7\u683C\u533A\u95F4\uFF08\u5143\uFF09"], ["creativeSize", "\u7D20\u6750\u5C3A\u5BF8"], ["rankCycle", "\u699C\u5355\u5468\u671F\uFF08\u5929\uFF09"], ["ctrRank", "\u70B9\u51FB\u7387\u6392\u540D\u5206\u503C"], ["impressionRank", "\u5C55\u73B0\u91CF\u6392\u540D\u5206\u503C"], ["collectCartRank", "\u6536\u85CF\u52A0\u8D2D\u7387\u6392\u540D\u5206\u503C"], ["cvrRank", "\u8F6C\u5316\u7387\u6392\u540D\u5206\u503C"], ["materialId", "\u7D20\u6750ID"], ["rankId", "\u699C\u5355ID"], ["logdate", "\u6570\u636E\u65E5\u671F"], ["authorized", "\u6388\u6743\u72B6\u6001"], ["favorite", "\u6536\u85CF\u72B6\u6001"], [video ? "coverUrl" : "originUrl", video ? "\u5C01\u9762\u5730\u5740" : "\u56FE\u7247\u5730\u5740"], ["fileName", "\u7D20\u6750\u6587\u4EF6\u540D"], ["downloadPath", "\u4FDD\u5B58\u8DEF\u5F84"]];
    const result = await import_plugins2.resourceCache.run(key, () => (0, import_plugins2.saveCSV)({ path, tables: [{ fileName: `\u521B\u610F${media}_${limitLabel(limit)}_\u7D20\u6750\u6570\u636E`, columns: columns2.map(([key2, header]) => ({ key: key2, header, format: "text" })), rows: items.map((item, i) => ({ ...item, originUrl: video ? "" : item.originUrl || item.url, logdate: Number.isFinite(Date.parse(item.logdate)) ? new Date(Date.parse(item.logdate) + 8 * 36e5).toISOString().slice(0, 10) : item.logdate, authorized: item.empowerFlag === "1" ? "\u5DF2\u6388\u6743" : item.empowerFlag === "0" ? "\u672A\u6388\u6743" : "", favorite: item.favor ? "\u5DF2\u6536\u85CF" : "\u672A\u6536\u85CF", sequence: i + 1, fileName: outputFiles[i].split(/[\\/]/).pop() ?? "", downloadPath: outputFiles[i] })) }], resourceCacheMetadata: { count: items.length } }));
    if (!result.ok || result.saved.length !== 1) throw Error("CSV_SAVE_FAILED");
    outputFiles.push(result.saved[0].path);
    fileIds.push(result.saved[0].fileId);
  }
  signal.throwIfAborted();
  await check();
  return { key, outputFiles, fileIds, dataDir: outputFiles[outputFiles.length - 1].replace(/[\\/][^\\/]+$/, "") };
}

// packages/tx/wxt/creative-rank/probe.ts
function readAccount() {
  const e = document.querySelector('[mx-view^="onebp/views/pages/tool/creative/rank"]');
  const view = Object.values(e?.vframe ?? {}).find((v) => typeof v?.updater?.get === "function");
  const meta = view?.updater.get()?.user?.meta;
  return meta?.memberId && meta?.nickName ? { account: String(meta.memberId), shopName: String(meta.nickName).split(/[:：]/)[0].trim() } : null;
}
function readRank() {
  const verification = Array.from(document.querySelectorAll(".baxia-dialog,iframe#baxia-dialog-content")).some((element) => {
    if (!element.getClientRects().length) return false;
    for (let node = element; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.display === "none" || style.visibility === "hidden" || style.visibility === "collapse" || style.opacity === "0") return false;
    }
    return true;
  });
  if (verification) return { verificationRequired: true };
  const scroller = document.getElementById("rankVirtuosoGrid");
  if (!scroller) return null;
  const fiber = (e) => e[Object.keys(e).find((k) => /^__reactFiber|^__reactInternalInstance/.test(k)) ?? ""];
  let list = fiber(scroller);
  for (let i = 0; list && i < 35 && !Array.isArray(list.memoizedProps?.rankItems); i++) list = list.return;
  if (!Array.isArray(list?.memoizedProps?.rankItems)) return null;
  let owner = list.return, pager, filters;
  for (let i = 0; owner && i < 10; i++, owner = owner.return) {
    for (let h = owner.memoizedState, j = 0; h && j < 160 && typeof h === "object" && "memoizedState" in h; j++, h = h.next) {
      const v = h.memoizedState;
      if (v && Number.isInteger(v.pageSize) && Number.isInteger(v.currentPage) && Number.isInteger(v.total)) pager = v;
      const p = v?.current;
      if (["similarity", "blueocean"].includes(p?.module) && p.creativeType && p.bizCode && Array.isArray(p.cateIds)) filters = p;
    }
    if (pager && filters) break;
  }
  if (!pager || !filters || !owner) return null;
  let summary, activeTab;
  const walk = (f, depth) => {
    if (!f || depth > 30 || summary) return;
    const p = f.memoizedProps;
    if (p?.similarity && p?.blueocean) {
      summary = p.similarity;
      activeTab = String(p.activeTab ?? "");
      return;
    }
    for (let c = f.child; c; c = c.sibling) walk(c, depth + 1);
  };
  walk(owner, 0);
  if (!summary && filters.creativeType !== "video") return null;
  summary ??= {};
  const keys = ["bizCode", "creativeType", "cateIds", "cateLevel", "rankType", "ds", "size", "priceRangeNames", "empowerFlag", "isSameLevel", "itemTitle"];
  const applied7 = Object.fromEntries(keys.map((k) => [k, filters[k] ?? null]));
  const selectors = Array.from(document.querySelectorAll(".mux-select-selector,.mux-cascader-selector")).map((e) => (e.textContent ?? "").replace(/\s+/g, " ").trim()).filter(Boolean);
  const selected = Array.from(document.querySelectorAll('[role="tab"]')).find((e) => e.getAttribute("aria-selected") === "true")?.textContent?.trim();
  const labels2 = [...selectors, ...selected ? [`\u6392\u5E8F\uFF1A${selected}`] : [], ...filters.itemTitle ? [`\u5546\u54C1\u540D\u79F0\uFF1A${filters.itemTitle}`] : []];
  const fields = ["coverUrl", "url", "originUrl", "creativeId", "materialId", "rankId", "itemIdList", "advertiserName", "cateName", "priceRangeName", "creativeSize", "logdate", "rankCycle", "ctrRank", "impressionRank", "collectCartRank", "cvrRank", "empowerFlag"];
  return { activeTab, filters: applied7, labels: labels2, items: list.memoizedProps.rankItems.map((item) => ({ ...Object.fromEntries(fields.map((k) => [k, String(item[k] ?? "")])), favor: item.favor === true })), total: pager.total, status: String(list.memoizedProps.status), summary: { content: String(summary.content ?? ""), streaming: summary.streaming === true, responded: summary.responded === true, error: Boolean(summary.error || summary.errorCode) }, scroll: { top: scroller.scrollTop, height: scroller.clientHeight, total: scroller.scrollHeight } };
}
var ACCOUNT_PROBE = `(${readAccount.toString()})()`;
var RANK_PROBE = `(${readRank.toString()})()`;

// packages/tx/wxt/creative-rank/selection.ts
var import_plugins3 = require("@dabi/plugins");
var selections = /* @__PURE__ */ new Map();
var writes = /* @__PURE__ */ new Map();
var current = /* @__PURE__ */ new Map();
var tabKey = (account, tabId) => canonical2([account, tabId]);
function filterSignature(p) {
  const empowerFlag = String(p.empowerFlag ?? "");
  return canonical2({
    bizCode: String(p.bizCode ?? ""),
    ds: String(p.ds ?? ""),
    creativeType: String(p.creativeType ?? ""),
    cateId: String(p.cateIds?.[0] ?? p.cateId ?? ""),
    cateL2Id: String(p.cateIds?.[1] ?? p.cateL2Id ?? "0"),
    priceRangeNames: p.priceRangeNames ?? [],
    rankType: String(p.rankType ?? ""),
    size: p.size === "000" ? "" : String(p.size ?? ""),
    isSameLevel: p.isSameLevel === true || p.isSameLevel === "true",
    itemTitle: String(p.itemTitle ?? ""),
    ...empowerFlag ? { empowerFlag } : {}
  });
}
function setCurrentFilters(account, tabId, signature, timestamp = 0) {
  const key = tabKey(account, tabId), previous = current.get(key);
  if (timestamp && previous && timestamp < previous.timestamp) return;
  current.set(key, { signature, timestamp: timestamp || previous?.timestamp || 0, dataset: previous?.signature === signature ? previous.dataset : previous || timestamp ? signature : "" });
}
var selectionScope = (account, tabId) => current.get(tabKey(account, tabId))?.signature ?? "";
var datasetScope = (account, tabId) => current.get(tabKey(account, tabId))?.dataset ?? "";
var lastSelection = (account, tabId) => selections.get(canonical2([account, selectionScope(account, tabId)]));
async function rememberSelection(account, kind, identity14, limit, filters, tabId) {
  const signature = filterSignature(filters), key = canonical2([account, signature]), previous = selections.get(key) ?? {};
  setCurrentFilters(account, tabId, signature);
  selections.set(key, kind === "summary" ? { ...previous, summary: identity14 } : { ...previous, goods: { limit, identity: identity14 } });
  const entry = selections.get(key);
  const pending = (writes.get(account) ?? Promise.resolve()).catch(() => {
  }).then(async () => {
    const saved = await import_plugins3.pluginStorage.get("wxt", storageKey(account));
    const entries = saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
    await import_plugins3.pluginStorage.set("wxt", storageKey(account), { ...entries, [signature]: JSON.parse(JSON.stringify(entry)) });
  });
  writes.set(account, pending);
  try {
    await pending;
  } catch {
    import_plugins3.logger.debug("Creative selection persistence unavailable");
  } finally {
    if (writes.get(account) === pending) writes.delete(account);
  }
}
function readFilterEvent(event) {
  if (event.mode !== "network-response" || event.request.method !== "POST") return null;
  try {
    const url = new URL(event.request.url);
    if (url.hostname !== "agi.alimama.com" || url.pathname !== "/api/rank/rankingList") return null;
    const p = JSON.parse(event.request.postData ?? "{}");
    if (!p.bizCode || !p.ds || !p.creativeType || !p.cateId && !p.itemTitle || !Number.isFinite(Number(p.t))) return null;
    return { signature: filterSignature(p), timestamp: Number(p.t) };
  } catch {
    return null;
  }
}
function categoryScope(account, tabId) {
  const signature = selectionScope(account, tabId);
  if (!signature) return "";
  const filters = JSON.parse(signature);
  return canonical2([filters.cateId, filters.cateL2Id, filters.creativeType]);
}
var creativeType = (account, tabId) => {
  const signature = selectionScope(account, tabId);
  return signature ? JSON.parse(signature).creativeType : "image";
};
var hydrated = /* @__PURE__ */ new Set();
var storageKey = (account) => `dabi:wxt:creative-rank:selections:${account}`;
async function restoreSelections(account, read10) {
  if (hydrated.has(account)) return;
  try {
    const legacy = await read10(`(()=>{
      const values=[];for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key?.startsWith('dabi:wxt:creative-rank:selections:'))values.push({key,raw:localStorage.getItem(key)})}return values;
    })()`);
    if (Array.isArray(legacy)) for (const item of legacy) {
      let old;
      try {
        old = JSON.parse(item.raw);
      } catch {
        continue;
      }
      if (!old || typeof old !== "object" || Array.isArray(old)) continue;
      const current2 = await import_plugins3.pluginStorage.get("wxt", item.key);
      const merged = { ...old, ...current2 && typeof current2 === "object" && !Array.isArray(current2) ? current2 : {} };
      await import_plugins3.pluginStorage.set("wxt", item.key, JSON.parse(JSON.stringify(merged)));
      if (canonical2(await import_plugins3.pluginStorage.get("wxt", item.key)) !== canonical2(merged)) throw Error("Selection migration verification failed");
      await read10(`(()=>{const key=${JSON.stringify(item.key)};if(localStorage.getItem(key)===${JSON.stringify(item.raw)})localStorage.removeItem(key);return true})()`);
    }
    const entries = await import_plugins3.pluginStorage.get("wxt", storageKey(account));
    if (!entries || typeof entries !== "object" || Array.isArray(entries)) return;
    const validIdentity = (value, signature) => {
      if (value?.targetKey !== `wxt:creative-rank:${account}` || value.resourceKind !== "creative-rank-export" || typeof value.sourceIdentity !== "string") return false;
      try {
        const [savedScope] = JSON.parse(value.sourceIdentity);
        const [filters] = JSON.parse(savedScope);
        return filterSignature(filters) === signature;
      } catch {
        return false;
      }
    };
    for (const [signature, rawEntry] of Object.entries(entries)) {
      const entry = rawEntry, key = canonical2([account, signature]);
      if (selections.has(key)) continue;
      const restored = {};
      if (validIdentity(entry?.summary, signature)) restored.summary = entry.summary;
      if (entry?.goods && [20, 50, 100, "all"].includes(entry.goods.limit) && validIdentity(entry.goods.identity, signature)) restored.goods = entry.goods;
      if (restored.summary || restored.goods) selections.set(key, restored);
    }
    hydrated.add(account);
  } catch {
    import_plugins3.logger.debug("Creative selection restore unavailable");
  }
}

// packages/tx/wxt/creative-rank/actions.ts
var EXPORT = "wxt.creative-rank.export";
var CANCEL = "wxt.creative-rank.cancel";
var active = /* @__PURE__ */ new Map();
var isExporting = (tabId) => active.has(tabId);
var delayMs = () => 3e3 + Math.floor(Math.random() * 2001);
function pause(ms, signal) {
  signal.throwIfAborted();
  return new Promise((resolve, reject) => {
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
}
async function collect(initial, limit, io) {
  validate2(initial);
  const expected = scope(initial), target = limit === "all" ? initial.total : Math.min(limit, initial.total);
  if (!target) throw Error("NO_DATA");
  let current2 = initial;
  for (let pass = 0; pass < 1e3; pass++) {
    validate2(current2);
    if (scope(current2) !== expected || current2.total !== initial.total) throw Error("CONDITIONS_CHANGED");
    if (current2.status === "static" || current2.status === "end") {
      if (current2.items.length >= target) return current2.items.slice(0, target);
      if (current2.status === "end") throw Error("INCOMPLETE");
    }
    await io.wait(delayMs());
    current2 = await io.read();
    if (scope(current2) !== expected || current2.total !== initial.total) throw Error("CONDITIONS_CHANGED");
    if (current2.items.length >= target && ["static", "end"].includes(current2.status)) continue;
    const before = current2.items.length, top = current2.scroll.top;
    if (current2.status === "static") await io.scroll();
    let changed = false;
    for (let n = 0; n < 30; n++) {
      await io.wait(500);
      current2 = await io.read();
      validate2(current2);
      if (scope(current2) !== expected || current2.total !== initial.total) throw Error("CONDITIONS_CHANGED");
      if (["static", "end"].includes(current2.status) && (current2.items.length > before || current2.scroll.top !== top || current2.status === "end")) {
        changed = true;
        break;
      }
    }
    if (!changed) throw Error("LOAD_TIMEOUT");
    io.progress(Math.min(current2.items.length, target), target);
  }
  throw Error("LOAD_TIMEOUT");
}
async function waitSummary(initial, io) {
  let s = initial;
  const expected = scope(initial);
  for (let i = 0; i < 91; i++) {
    if (scope(s) !== expected) throw Error("CONDITIONS_CHANGED");
    if (s.activeTab && s.activeTab !== "similarity") throw Error("SUMMARY_TAB_CHANGED");
    if (s.summary.error) throw Error("SUMMARY_FAILED");
    if (ready(s)) return s;
    if (i === 90) break;
    await io.wait(1e3);
    s = await io.read();
  }
  throw Error("SUMMARY_TIMEOUT");
}
var run2 = async (c) => {
  const runId = `creative-rank-${Date.now()}`;
  if (c.capability === CANCEL) {
    active.get(c.tabId)?.abort();
    return { status: "done", runId, message: "\u5BFC\u51FA\u5DF2\u505C\u6B62\u3002" };
  }
  if (active.has(c.tabId)) return { status: "error", runId, message: "\u5DF2\u6709\u5BFC\u51FA\u6B63\u5728\u8FDB\u884C\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  const controller = new AbortController(), { signal } = controller;
  active.set(c.tabId, controller);
  let progress = 8;
  const report = (value, message) => {
    progress = Math.max(progress, value);
    (0, import_plugins4.updateActionStatus)({ phase: "running", progress, message });
  };
  try {
    report(8, "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u521B\u610F\u699C\u5355");
    const payload = c.payload, kind = payload?.kind;
    if (c.capability !== EXPORT || !["summary", "goods"].includes(kind ?? "") || payload.limit !== void 0 && ![20, 50, 100, "all"].includes(payload.limit)) throw Error("INVALID_ACTION");
    const account = await (0, import_plugins4.evalPage)(ACCOUNT_PROBE);
    if (!account?.account || !account.shopName) throw Error("NOT_READY");
    const read10 = async () => {
      signal.throwIfAborted();
      if (!matches2(String(await (0, import_plugins4.evalPage)("location.href")))) throw Error("CONDITIONS_CHANGED");
      const a = await (0, import_plugins4.evalPage)(ACCOUNT_PROBE);
      if (a?.account !== account.account) throw Error("CONDITIONS_CHANGED");
      const s = await import_plugins4.browser.eval(RANK_PROBE, { frame: FRAME });
      if (!s) throw Error("NOT_READY");
      validate2(s);
      return s;
    };
    let current2 = await read10();
    for (let i = 0; !["static", "end"].includes(current2.status) && i < 60; i++) {
      await pause(1e3, signal);
      current2 = await read10();
    }
    if (!["static", "end"].includes(current2.status)) throw Error("LOAD_TIMEOUT");
    setCurrentFilters(account.account, c.tabId, filterSignature(current2.filters));
    const limit = payload.limit ?? lastSelection(account.account, c.tabId)?.goods?.limit ?? 20;
    const initial = current2, expected = scope(initial);
    const check = async () => {
      const s = await read10();
      if (scope(s) !== expected || s.total !== initial.total) throw Error("CONDITIONS_CHANGED");
      return s;
    };
    const identity14 = (sourceIdentity) => ({ targetKey: `wxt:creative-rank:${account.account}`, resourceKind: "creative-rank-export", cacheDateBucket: false, sourceIdentity: canonical2([expected, sourceIdentity]) });
    const path = `${reportDirectory(account.shopName, "\u521B\u610F\u6392\u884C\u699C")}/${categoryDirectory(current2)}`;
    const io = { read: check, wait: (ms) => pause(ms, signal), scroll: () => import_plugins4.browser.scroll({ deltaY: Math.max(500, Math.round(current2.scroll.height * 0.85)), target: { selector: "#rankVirtuosoGrid", frame: FRAME }, humanize: true }), progress: (n, total) => report(8 + Math.floor(n / total * 40), `\u6B63\u5728\u6536\u96C6\u521B\u610F\u7D20\u6750\uFF1A${n}/${total} \u6761`) };
    if (kind === "summary") {
      if (current2.filters.creativeType === "video") throw Error("VIDEO_NO_SUMMARY");
      if (current2.activeTab && current2.activeTab !== "similarity") {
        report(8, "\u6B63\u5728\u5207\u6362\u5230\u9AD8\u9891\u5171\u6027");
        await import_plugins4.browser.click({ selector: "button", text: "\u9AD8\u9891\u5171\u6027", frame: FRAME }, { humanize: true });
        for (let i = 0; i < 20; i++) {
          await pause(250, signal);
          current2 = await check();
          if (current2.activeTab === "similarity") break;
        }
        if (current2.activeTab !== "similarity") throw Error("SUMMARY_TAB_UNAVAILABLE");
      }
      report(8, "\u6B63\u5728\u7B49\u5F85\u9AD8\u9891\u5171\u6027\u751F\u6210\u5B8C\u6210");
      current2 = await waitSummary(current2, io);
      const key = identity14("summary"), cache = import_plugins4.resourceCache.get(key);
      if (cache.phase === "ready" && cache.fileId && cache.outputPath) {
        await rememberSelection(account.account, "summary", key, limit, current2.filters, c.tabId);
        return { status: "done", runId, count: 1, outputFiles: [cache.outputPath], fileIds: [cache.fileId], message: "\u9AD8\u9891\u5171\u6027\u5DF2\u4FDD\u5B58\u3002" };
      }
      await check();
      signal.throwIfAborted();
      report(94, "\u6B63\u5728\u4FDD\u5B58\u9AD8\u9891\u5171\u6027");
      const result2 = await import_plugins4.resourceCache.run(key, () => (0, import_plugins4.saveMarkdown)({ path, fileName: "\u9AD8\u9891\u5171\u6027.md", markdown: summaryMarkdown(current2), resourceCacheMetadata: { complete: true } }));
      if (!result2.ok || result2.saved.length !== 1) throw Error("SAVE_FAILED");
      signal.throwIfAborted();
      await rememberSelection(account.account, "summary", key, limit, current2.filters, c.tabId);
      return { status: "done", runId, count: 1, outputFiles: result2.saved.map((f) => f.path), fileIds: result2.saved.map((f) => f.fileId), message: "\u9AD8\u9891\u5171\u6027\u5DF2\u4FDD\u5B58\u3002" };
    }
    const items = await collect(current2, limit, io);
    const video = current2.filters.creativeType === "video";
    const result = await exportMaterials(items, limit, path, identity14, check, signal, report, video);
    await rememberSelection(account.account, "goods", result.key, limit, current2.filters, c.tabId);
    return { status: "done", runId, count: result.outputFiles.length, collectedCount: items.length, outputFiles: [...result.outputFiles.slice(-1), ...result.outputFiles.slice(0, -1)], fileIds: [...result.fileIds.slice(-1), ...result.fileIds.slice(0, -1)], dataDir: result.dataDir, context: { referenceOutputFiles: result.outputFiles.slice(-1), referenceMarkdown: `\u672C\u6B21\u5F15\u7528\u4EC5\u5305\u542B\u521B\u610F${video ? "\u89C6\u9891" : "\u56FE\u7247"} CSV\u3002\u8BF7\u5148\u8BFB\u53D6 CSV\uFF0C\u4F9D\u636E\u7528\u6237\u7684\u95EE\u9898\u9009\u62E9\u5177\u4F53\u7D20\u6750\uFF0C\u518D\u4F7F\u7528\u8868\u4E2D\u201C\u4FDD\u5B58\u8DEF\u5F84\u201D\u8BFB\u53D6\u5BF9\u5E94\u7684\u672C\u5730${video ? "\u89C6\u9891" : "\u56FE\u7247"}\u8FDB\u884C\u5206\u6790\u3002\u6309\u9700\u8BFB\u53D6\uFF0C\u4E0D\u8981\u4E00\u6B21\u5F15\u5165\u5168\u90E8\u7D20\u6750\uFF1B\u4FDD\u7559\u5E8F\u53F7\u4E0E\u7ED3\u8BBA\u7684\u5BF9\u5E94\u5173\u7CFB\u3002\u672A\u5B9E\u9645\u8BFB\u53D6\u7684\u7D20\u6750\u4E0D\u53EF\u4EC5\u51ED\u6587\u4EF6\u540D\u6216\u6392\u540D\u63A8\u65AD\u753B\u9762\u5185\u5BB9\u3002`, persistReferenceResult: true }, message: `\u5DF2\u4FDD\u5B58 ${items.length} \u6761\u521B\u610F${video ? "\u89C6\u9891" : "\u56FE\u7247"}\u548C CSV \u6570\u636E\u62A5\u8868\u3002` };
  } catch (error) {
    const code = error instanceof Error ? error.message : String(error), cancelled = signal.aborted || code === "ACTION_CANCELLED";
    import_plugins4.logger.debug("Creative rank export failed", { code });
    return { status: "error", runId, errorCode: cancelled ? "ACTION_CANCELLED" : code === "RISK_CAPTCHA" ? "RISK_CAPTCHA" : "CREATIVE_EXPORT_FAILED", message: cancelled ? "\u5BFC\u51FA\u5DF2\u505C\u6B62\u3002" : code === "RISK_CAPTCHA" ? "\u8BF7\u5148\u5B8C\u6210\u9875\u9762\u5B89\u5168\u9A8C\u8BC1\uFF0C\u518D\u5BFC\u51FA\u3002" : code === "CONDITIONS_CHANGED" ? "\u9875\u9762\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u5BFC\u51FA\u3002" : code === "SUMMARY_TIMEOUT" ? "\u9AD8\u9891\u5171\u6027\u4ECD\u5728\u751F\u6210\uFF0C\u8BF7\u7A0D\u540E\u518D\u5BFC\u51FA\u3002" : code === "SUMMARY_FAILED" ? "\u9AD8\u9891\u5171\u6027\u751F\u6210\u5931\u8D25\uFF0C\u8BF7\u5148\u5728\u9875\u9762\u91CD\u65B0\u751F\u6210\u3002" : code === "VIDEO_NO_SUMMARY" ? "\u89C6\u9891\u699C\u5355\u6682\u4E0D\u63D0\u4F9B\u9AD8\u9891\u5171\u6027\uFF0C\u8BF7\u5BFC\u51FA\u521B\u610F\u89C6\u9891\u3002" : code === "IMAGES_ONLY" ? "\u5F53\u524D\u521B\u610F\u7C7B\u578B\u6682\u4E0D\u652F\u6301\u5BFC\u51FA\u3002" : code === "NO_DATA" ? "\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u521B\u610F\u7D20\u6750\u3002" : "\u7D20\u6750\u6682\u672A\u5B8C\u6574\u4FDD\u5B58\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002" };
  } finally {
    active.delete(c.tabId);
  }
};

// packages/tx/wxt/creative-rank/index.ts
async function extract(c) {
  if (!matches2(c.url)) return null;
  const account = await c.eval(ACCOUNT_PROBE);
  if (!account) return null;
  await restoreSelections(account.account, c.eval);
  const cacheKey = `wxt:creative-rank:${account.account}`;
  const category = categoryScope(account.account, c.tabId);
  const key = category ? `${cacheKey}:category:${category}` : cacheKey;
  const video = creativeType(account.account, c.tabId) === "video";
  const selection = lastSelection(account.account, c.tabId);
  const cacheMetadata = (kind) => {
    const identity14 = kind === "summary" ? selection?.summary : selection?.goods?.identity;
    return identity14 ? { cacheTargetKey: identity14.targetKey, cacheResourceKind: identity14.resourceKind, cacheSourceIdentity: identity14.sourceIdentity, cacheDateBucket: identity14.cacheDateBucket ?? true } : {};
  };
  const resources = (video ? ["goods"] : ["summary", "goods"]).map((kind) => ({
    id: `creative-rank:${kind}`,
    title: kind === "summary" ? "\u9AD8\u9891\u5171\u6027" : video ? "\u521B\u610F\u89C6\u9891" : "\u521B\u610F\u56FE\u7247",
    type: kind === "summary" ? "document" : "data-table",
    previewable: true,
    actions: [{
      id: "export",
      type: "download",
      capability: EXPORT,
      label: kind === "summary" ? "\u5BFC\u51FA\u9AD8\u9891\u5171\u6027" : video ? "\u5BFC\u51FA\u521B\u610F\u89C6\u9891" : "\u5BFC\u51FA\u521B\u610F\u56FE\u7247",
      payload: { kind },
      defaultState: "ready",
      ...kind === "goods" ? { options: [20, 50, 100, "all"].map((limit) => ({ id: String(limit), label: limit === "all" ? "\u5BFC\u51FA\u5168\u90E8" : `${video ? "\u4E0B\u8F7D" : "\u5BFC\u51FA"}\u524D${limit}\u6761`, payload: { kind, limit } })) } : {},
      metadata: { ...cacheMetadata(kind), ...kind === "goods" ? { referenceOutputFromCache: true } : {}, initialProgress: 8, blockInteraction: kind === "goods", cancelOnDeactivate: true, cancelCapability: CANCEL, cancelActionId: "cancel", silentCancelErrorCodes: "ACTION_CANCELLED", runningLabel: "\u5BFC\u51FA\u4E2D", runningMessage: kind === "summary" ? "\u6B63\u5728\u7B49\u5F85\u9AD8\u9891\u5171\u6027\u751F\u6210\u5B8C\u6210" : "\u6B63\u5728\u6574\u7406\u521B\u610F\u7D20\u6750", doneLabel: "\u9884\u89C8", doneStatusLabel: "\u5DF2\u5BFC\u51FA", doneTooltip: kind === "summary" ? "\u9AD8\u9891\u5171\u6027\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8" : video ? "\u521B\u610F\u89C6\u9891\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8\u6C47\u603B\u8868" : "\u521B\u610F\u56FE\u7247\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8\u6C47\u603B\u8868", errorLabel: "\u91CD\u8BD5" }
    }],
    metadata: { cardActionId: "export", doneAction: "preview" }
  }));
  return { data: account, viewModel: { schemaVersion: 1, site: "generic", platform: "taobao-family", module: "wxt-creative-rank", pageType: "seller-admin", identity: { key, stableKey: key, sourceUrl: c.url, sourceTitle: "\u4E07\u76F8\u53F0 \xB7 \u521B\u610F\u6392\u884C\u699C", entityType: "report", entityId: "creative-rank" }, scope: { entityKey: key, cacheKey, datasetKey: datasetScope(account.account, c.tabId) }, refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" }, card: { title: "\u4E07\u76F8\u53F0", info: { title: "\u521B\u610F\u6392\u884C\u699C", tags: [account.shopName] }, sections: [{ kind: "resources", id: "exports", title: "\u521B\u610F\u8D44\u6599", resourceIds: resources.map((r) => r.id) }] }, resources, references: resources.map((r) => ({ token: `@${r.title}`, label: r.title, resourceId: r.id, bindToResource: true, onPrepareError: "stop" })), suggestions: video ? [{ id: "creative-video-analysis", label: "\u5206\u6790\u521B\u610F\u89C6\u9891", prompt: "\u5206\u6790\u8FD9\u4E9B\u521B\u610F\u89C6\u9891\uFF0C\u7ED3\u5408\u5F53\u524D\u54C1\u7C7B\uFF0C\u603B\u7ED3\u5438\u5F15\u4EBA\u7684\u5F00\u5934\u3001\u5546\u54C1\u5C55\u793A\u65B9\u5F0F\u3001\u955C\u5934\u8282\u594F\u3001\u573A\u666F\u548C\u6587\u6848\u5356\u70B9\uFF0C\u6574\u7406\u53EF\u501F\u9274\u7684\u89C6\u9891\u521B\u610F\u65B9\u5411\uFF0C\u5E76\u6807\u6CE8\u5BF9\u5E94\u7D20\u6750\u5E8F\u53F7\u3002 @\u521B\u610F\u89C6\u9891", requiredResources: [{ resourceId: "creative-rank:goods", actionId: "export" }] }] : [{ id: "creative-direction", label: "\u5206\u6790\u521B\u610F\u65B9\u5411", prompt: "\u6839\u636E\u8FD9\u4E9B\u521B\u610F\u5EFA\u8BAE\uFF0C\u6574\u7406\u9002\u5408\u5F53\u524D\u54C1\u7C7B\u7684\u6784\u56FE\u3001\u80CC\u666F\u3001\u6587\u6848\u548C\u4EA7\u54C1\u5C55\u793A\u65B9\u5411\uFF0C\u7528\u4E8E\u6307\u5BFC\u540E\u7EED\u751F\u56FE\u3002 @\u9AD8\u9891\u5171\u6027", requiredResources: [{ resourceId: "creative-rank:summary", actionId: "export" }] }], interaction: { composerEnabled: true }, message: ["\u5DF2\u7ECF\u8BFB\u53D6\u5F53\u524D\u521B\u610F\u6392\u884C\u699C \u{1F447}", `\u5F53\u524D\u9875\u8BC6\u522B\u5230 ${resources.length} \u4EFD\u53EF\u5BFC\u51FA\u7684\u8D44\u6599`, `\u5728\u5BF9\u8BDD\u4E2D\u8F93\u5165 **@** \u53EF\u4EE5\u5F15\u7528\u8D44\u6599\uFF0C\u6BD4\u5982 ${resources.map((r) => `**@${r.title}**`).join("\u3001")}`].join("\n") } };
}
var creativeRankPage = { id: "wxt:creative-rank", match: (c) => matches2(c.url), extract, actions: { [EXPORT]: run2, [CANCEL]: run2 }, observations: (c) => matches2(c.url) ? [{ id: "creative-rank-filters", mode: "network-response", lifecycle: "page", request: { urlIncludes: ["/api/rank/rankingList"], method: "POST" }, captureBody: false }, { id: "creative-rank-selection", mode: "poll", lifecycle: "page", intervalMs: 1500, runImmediately: true }] : [], observe: async (c) => {
  if (c.event.mode === "network-response") {
    const change = readFilterEvent(c.event);
    if (!change) return null;
    const account = await c.eval(ACCOUNT_PROBE);
    if (!account) return null;
    setCurrentFilters(account.account, c.tabId, change.signature, change.timestamp);
  }
  return isExporting(c.tabId) ? null : extract(c);
} };

// packages/tx/wxt/hky-manage/actions.ts
var import_plugins5 = require("@dabi/plugins");

// packages/tx/wxt/hky-manage/model.ts
var LABELS = { summary: "\u6570\u636E\u6C47\u603B", campaign: "\u8BA1\u5212\u6570\u636E" };
function matches3(url) {
  try {
    const u = new URL(url), biz = new URLSearchParams(u.hash.split("?")[1]).get("bizCode");
    return u.origin === "https://one.alimama.com" && u.pathname === "/index.html" && u.hash.split("?")[0] === "#!/manage/hky" && (biz === null || biz === "onebpAdStrategyLiuZi") && !u.username && !u.password;
  } catch {
    return false;
  }
}
var canonical3 = (v) => JSON.stringify(v, (_k, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x);
function hash2(v) {
  let h = 0xcbf29ce484222325n;
  for (const b of new TextEncoder().encode(canonical3(v))) h = BigInt.asUintN(64, (h ^ BigInt(b)) * 0x100000001b3n);
  return h.toString(16);
}
var scope2 = (s) => canonical3([s.account, s.start, s.end, s.attributionKey]);
var period2 = (s) => `${s.start} \u81F3 ${s.end}`;
function listScope(l) {
  const ignored = /* @__PURE__ */ new Set(["offset", "pageSize", "orderBy", "orderField", "adgroupRequired", "adzoneRequired", "queryRuleAuto"]);
  const filters = Object.fromEntries(Object.entries(l.filters).filter(([k, v]) => !ignored.has(k) && v != null && v !== "" && v !== "_replace_none" && (!Array.isArray(v) || v.length) && (k !== "searchKey" || !!l.filters.searchValue)).map(([k, v]) => [k, Array.isArray(v) ? v.map(String).sort() : String(v)]));
  return canonical3([l.kind, filters, l.fields]);
}
function identity2(s, kind, list = s.list) {
  if (kind !== "summary" && list?.kind !== kind) throw Error("LIST_NOT_OBSERVED");
  return {
    targetKey: `wxt:hky-manage:${hash2(scope2(s))}`,
    resourceKind: `wxt.hky-manage.${kind}`,
    cacheDateBucket: false,
    sourceIdentity: hash2([scope2(s), kind, kind === "summary" ? [s.metrics.map((m) => m.code), s.comparison, s.comparisonDates] : listScope(list)])
  };
}
function validateScope(s) {
  if (s.status !== "ready" || !s.account || !/^\d{4}-\d{2}-\d{2}$/.test(s.start) || !/^\d{4}-\d{2}-\d{2}$/.test(s.end) || s.start > s.end || !s.attributionKey) throw Error("SCOPE_NOT_READY");
}
function validateList(l) {
  if (!["ready", "empty"].includes(l.status) || !Number.isInteger(l.total) || l.total < 0 || !Number.isInteger(l.offset) || l.offset < 0 || !Number.isInteger(l.size) || l.size <= 0 || l.total > 0 && !l.columns.length) throw Error("LIST_NOT_READY");
  if (l.rows.length !== Math.min(l.size, Math.max(0, l.total - l.offset)) || l.rows.some((r) => !r.id || r.cells.length !== l.columns.length)) throw Error("LIST_INCOMPLETE");
}
var cell = (x) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\|/g, "&#124;").replace(/\r?\n/g, "<br>");
function summaryMarkdown2(s) {
  validateScope(s);
  if (s.pageLoading || !["ready", "empty"].includes(s.summary.status) || !s.metrics.length) throw Error("SUMMARY_NOT_READY");
  const header = ["\u6307\u6807", "\u5F53\u524D\u503C", ...s.comparison ? [`${s.comparisonLabel}\u6570\u503C`, `${s.comparisonLabel}\u53D8\u5316\u7387`] : []];
  const row = (cells) => `| ${cells.map(cell).join(" | ")} |`;
  return [
    "# \u7EBF\u7D22\u63A8\u5E7F \xB7 \u6570\u636E\u6C47\u603B",
    "",
    `\u5E97\u94FA\uFF1A${cell(s.shopName)}`,
    "",
    `\u5468\u671F\uFF1A${period2(s)}`,
    "",
    `\u7EDF\u8BA1\u53E3\u5F84\uFF1A${cell(s.attribution)}`,
    ...s.comparison ? ["", `\u5BF9\u6BD4\u5468\u671F\uFF1A${s.comparisonDates.join("\u3001")}`] : [],
    "",
    row(header),
    row(header.map(() => "---")),
    ...s.metrics.map((m) => row([m.name, m.value, ...s.comparison ? [m.comparison, m.change] : []])),
    ""
  ].join("\n");
}
function reportTable(s, list) {
  validateScope(s);
  if (s.pageLoading) throw Error("PAGE_LOADING");
  validateList({ ...list, offset: 0, size: Math.max(list.total, 1) });
  if (!list.rows.length) throw Error("NO_DATA");
  const rows = [["\u7EBF\u7D22\u63A8\u5E7F", LABELS.campaign], ["\u5E97\u94FA", s.shopName], ["\u6570\u636E\u5468\u671F", period2(s)], ["\u7EDF\u8BA1\u53E3\u5F84", s.attribution], ["\u7B5B\u9009\u6761\u4EF6", list.filterLabels.join("\uFF1B") || "\u5168\u90E8"], ["\u8BB0\u5F55\u6570", String(list.total)], [], list.columns, ...list.rows.map((r) => r.cells)];
  const width = Math.max(...rows.map((r) => r.length));
  return { fileName: `\u7EBF\u7D22\u63A8\u5E7F_\u8BA1\u5212\u6570\u636E_${s.start}_${s.end}.csv`, columns: Array.from({ length: width }, (_, i) => ({ key: String(i), header: "", format: "text" })), rows: rows.map((r) => Object.fromEntries(Array.from({ length: width }, (_, i) => [String(i), r[i] ?? ""]))) };
}

// packages/tx/wxt/hky-manage/probe.ts
function readHky() {
  const s = { status: "unavailable", documentKey: String(performance.timeOrigin), mountKey: 0, activeTab: "", account: "", shopName: "", start: "", end: "", attribution: "", attributionKey: "", pageLoading: true, comparison: false, comparisonDates: [], comparisonLabel: "", metrics: [], summary: { status: "loading" } };
  const urlBiz = new URLSearchParams(location.hash.split("?")[1]).get("bizCode");
  if (location.origin !== "https://one.alimama.com" || location.hash.split("?")[0] !== "#!/manage/hky" || urlBiz !== null && urlBiz !== "onebpAdStrategyLiuZi") return s;
  const clean = (x) => String(x ?? "").replace(/[\ue000-\uf8ff]/g, "").replace(/\s+/g, " ").trim();
  const value = (x) => {
    const t = clean(x);
    return /^[-—–]$/.test(t) ? "" : t;
  };
  const find = (path, parent = document) => Array.from(parent.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === path);
  const state = (e) => Object.values(e?.vframe ?? {}).find((v) => v?.updater?.get)?.updater.get();
  const rootEl = find("onebp/views/pages/manage/hky"), root = state(rootEl), params = root?.params;
  if (params?.bizCode !== "onebpAdStrategyLiuZi") return s;
  if (!params?.startTime || !params.endTime || !root?.user?.meta?.memberId) {
    s.status = "loading";
    return s;
  }
  s.activeTab = String(params.tab ?? "");
  const nativeView = Object.values(rootEl?.vframe ?? {}).find((v) => v?.updater?.get);
  const mountSymbol = Symbol.for("dabi.wxt.hky.mounts"), hostState = window;
  let mounts = hostState[mountSymbol];
  if (!mounts) {
    const route3 = () => `${location.hash.split("?")[0]}:${new URLSearchParams(location.hash.split("?")[1]).get("bizCode") ?? ""}`;
    mounts = hostState[mountSymbol] = { view: null, revision: 0, route: route3() };
    window.addEventListener?.("hashchange", () => {
      const next = route3();
      if (next !== mounts.route) {
        mounts.route = next;
        mounts.revision++;
      }
    });
  }
  if (mounts.view !== nativeView) {
    mounts.view = nativeView;
    mounts.revision++;
  }
  s.mountKey = mounts.revision;
  s.account = String(root.user.meta.memberId);
  s.shopName = clean(root.user.meta.nickName).split(/[:：]/, 1)[0];
  s.start = params.startTime;
  s.end = params.endTime;
  s.attribution = [clean(root.reportFilters?.tip), params.effectEqual ? `\u5F52\u56E0\u5468\u671F\uFF1A${params.effectEqual}\u5929` : ""].filter(Boolean).join("\uFF1B");
  s.attributionKey = JSON.stringify([params.bizCode, params.effectEqual ?? null, params.unifyType ?? null, s.attribution]);
  s.status = "ready";
  s.pageLoading = Array.from(document.querySelectorAll("[data-loading-owner]")).some((e) => {
    const owner = e.getAttribute("data-loading-owner"), style = getComputedStyle(e);
    return owner && (owner === rootEl?.id || !!rootEl?.querySelector(`[id="${owner}"]`)) && style.display !== "none" && style.visibility !== "hidden" && style.opacity !== "0";
  });
  const samePeriod = (p) => p?.startTime === s.start && p?.endTime === s.end && String(p?.effectEqual ?? "") === String(params.effectEqual ?? "") && String(p?.unifyType ?? "") === String(params.unifyType ?? "");
  const fieldsEl = find("onebp/views/pages/manage/common/fields", rootEl), f = state(fieldsEl);
  const chartEl = find("cross-template/views/pages/report/number-chart", fieldsEl) ?? find("cross-template/views/pages/report/number-field", fieldsEl), c = state(chartEl);
  const fixed2 = (n, digits) => {
    const text2 = n.toFixed(digits);
    return Number(text2) === 0 ? 0 .toFixed(digits) : text2;
  };
  const format = (field, raw, displayed) => {
    const visible = value(displayed);
    if (!visible || raw == null || raw === "") return "";
    if (typeof raw === "number" && Number.isFinite(raw)) {
      if (/点击.*(?:花费|成本)|平均点击单价/.test(field?.name ?? "")) return fixed2(raw, 4);
      if (field?.properties?.formater === "formatPer") return `${fixed2(raw * 100, 2)}%`;
      if (field?.properties?.formater === "formatFloat") return fixed2(raw, 2);
      if (field?.properties?.formater === "formatInt") return String(raw);
    }
    return visible;
  };
  const percent = (x) => {
    const t = value(x);
    return /^[+-]?\d+(?:\.\d+)?%$/.test(t) ? `${t.startsWith("+") && Number(fixed2(Number(t.slice(0, -1)), 2)) > 0 ? "+" : ""}${fixed2(Number(t.slice(0, -1)), 2)}%` : t;
  };
  if (c && f && Array.isArray(f.list) && f.sum != null && samePeriod(c.params) && samePeriod(f.parentParams) && c.params.bizCode === params.bizCode) {
    s.comparison = c.vs === true;
    s.comparisonLabel = s.comparison ? clean(c.fields?.[0]?.properties?.vs) : "";
    s.comparisonDates = s.comparison ? (c.thedateList ?? []).filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && d !== s.start) : [];
    const metrics = Array.from(chartEl.querySelectorAll('[mx-view^="magix-ports/gallery/mx-number/item?"]'));
    s.metrics = metrics.map((e) => {
      const item = state(e)?.item, parts = Array.from(e.children), field = c.fields?.find((x) => x.code === item?.code);
      return { code: String(item?.code ?? ""), name: clean(item?.text || item?.name), value: format(field, field?.nums?.[0], parts[0]?.lastElementChild?.textContent), comparison: s.comparison ? format(field, field?.nums?.[1], parts[1]?.lastElementChild?.textContent) : "", change: s.comparison ? percent(parts[2]?.lastElementChild?.textContent) : "" };
    });
    const codes = (c.fields ?? []).map((x) => String(x.code));
    if (codes.length && JSON.stringify(f.curTab?.selectedFieldCodeList) === JSON.stringify(codes) && JSON.stringify(codes) === JSON.stringify(s.metrics.map((m) => m.code)) && (!s.comparison || s.comparisonLabel && s.comparisonDates.length)) {
      s.summary.status = s.metrics.some((m) => m.value !== "" || s.comparison && m.comparison !== "") ? "ready" : f.list.length || codes.some((code) => f.sum[code] != null || s.comparison && f.vsSum?.[code] != null) ? "unavailable" : "empty";
    }
  }
  const kind = params.tab === "campaign" ? "campaign" : null;
  if (!kind) return s;
  const listEl = find("onebp/views/pages/manage/hky/campaign-list", rootEl), l = state(listEl);
  if (!l || !listEl) return s;
  const ths = Array.from(listEl.querySelectorAll("thead th")).slice(1), rawList = Array.isArray(l.list) ? l.list : [];
  const dataRows = Array.from(listEl.querySelectorAll("tbody tr")).filter((tr) => tr.querySelector('input[type="checkbox"]'));
  const fields = l.selectedTdList ?? [];
  const fieldFor = (h) => fields.find((x) => x.code === h.getAttribute("mx-stickytable-drag"));
  const entityColumns = ["\u8BA1\u5212\u540D", "\u8BA1\u5212ID", "\u8BA1\u5212\u7EC4", "\u63A8\u5E7F\u6807\u7B7E"];
  const columns2 = ths.flatMap((h, i) => {
    const field = fieldFor(h);
    if (i === 0) return ["\u72B6\u6001"];
    if (i === 1) return entityColumns;
    if (field?.code === "display_id") return [];
    if (field?.code === "display_launch_time") return ["\u6295\u653E\u65E5\u671F\u8D77", "\u6295\u653E\u65E5\u671F\u6B62"];
    if (field?.code === "display_bid") return ["\u51FA\u4EF7\u65B9\u5F0F", "\u76EE\u6807\u6210\u672C", "\u6295\u653E\u9636\u6BB5"];
    if (field?.code === "display_dmc") return ["\u9884\u7B97", "\u9884\u7B97\u7C7B\u578B"];
    return [clean(field?.nameFn || field?.name || h.textContent).replace(/点击降序|点击升序/g, "").trim()];
  });
  const records = dataRows.map((tr, index) => {
    const raw = rawList[index], id2 = String(raw?.campaignId ?? "");
    const domId = tr.querySelector('input[type="checkbox"]')?.value;
    const st = state(find("magix-ports/gallery/mx-status/index", tr));
    const status = clean(st?.info?.text || st?.cur?.text || st?.list?.find((x) => x.value === st.selected)?.text);
    const tag = value(find("onebp/views/pages/manage/common/tag", tr)?.innerText);
    const entities = [value(raw?.campaignName), id2, value(raw?.campaignGroupName), tag];
    const cells = Array.from(tr.cells).slice(1).flatMap((td, i) => {
      if (i === 0) return [status];
      if (i === 1) return entities;
      const field = fieldFor(ths[i]), code = field?.code;
      if (code === "display_id") return [];
      if (code === "display_launch_time") return [value(raw?.startTimeFn), value(raw?.endTimeFn)];
      if (code === "display_dmc") return [value(raw?.dmcTypeValueFn), value(raw?.dmcTypeNameFn)];
      if (code === "display_bid") return [value(td.firstElementChild?.textContent), value(find("onebp/views/pages/manage/campaign/constraintValue", td)?.innerText), value(find("onebp/views/pages/manage/campaign/stage-tag", td)?.innerText)];
      if (field?.properties?.tdType === "report") return [format(field, raw?.reportInfo?.[code], td.innerText)];
      let text2 = td.innerText;
      td.querySelectorAll('button,input,[mx-view^="magix-ports/gallery/mx-alink/"]').forEach((e) => {
        const action = e.innerText;
        if (action) text2 = text2.replace(action, "");
      });
      return [value(text2)];
    });
    return { id: id2 === domId ? id2 : "", cells };
  });
  const { offset, pageSize, ...filters } = l.params ?? {};
  const filterLabels = Object.keys(l.filterNames ?? {}).flatMap((k) => {
    if (["queryRuleAuto", "adgroupRequired", "adzoneRequired"].includes(k)) return [];
    const v = filters[k];
    if (v == null || v === "_replace_none" || v === "" || Array.isArray(v) && !v.length) return [];
    const names = (Array.isArray(v) ? v : String(v).split(",")).map((x) => l.filterCodeNames?.[k]?.[String(x)]).filter(Boolean);
    return names.length ? [`${clean(l.filterNames[k])}\uFF1A${names.join("\u3001")}`] : [];
  });
  if (filters.searchValue) filterLabels.push(`${clean(l.searchList?.find((x) => x.code === filters.searchKey)?.name || "\u641C\u7D22")}\uFF1A${clean(filters.searchValue)}`);
  const sortLabel = fields.find((x) => x.code === filters.orderField)?.name;
  if (sortLabel) filterLabels.push(`\u6392\u5E8F\uFF1A${clean(sortLabel)}${filters.orderBy === "asc" ? "\u5347\u5E8F" : "\u964D\u5E8F"}`);
  const pagination = state(Array.from(listEl.querySelectorAll('[mx-view^="magix-ports/gallery/mx-pagination/index"]')).find((e) => e.vframe?.pId === listEl.id));
  const condition = l.submitParams?.rptQuery?.conditionList?.[0];
  const rowConditions = rawList.every((r) => (r.reportInfoList ?? []).every((x) => samePeriod(x.condition)) && (!r.reportInfo?.condition || samePeriod(r.reportInfo.condition)));
  const cacheKey = Symbol.for("dabi.wxt.hky.readiness");
  const host = window;
  const observed = host[cacheKey] ?? (host[cacheKey] = /* @__PURE__ */ new WeakMap());
  const previous = observed.get(listEl);
  const rowToken = l.modelData?.list;
  const completion = l.entityList;
  const extension = root.tabMap?.[kind]?.subComponentList?.find((x) => x.code === "entityExtData")?.properties;
  const extensionReady = !extension?.bizCode || !extension?.cubeModuleId || l.entityExtDataMap != null;
  let pending = previous?.pending ?? false;
  if (previous && (previous.rows !== rowToken || previous.period !== `${s.start}/${s.end}`)) pending = previous.completion === completion;
  if (previous && previous.completion !== completion) pending = false;
  observed.set(listEl, { rows: rowToken, period: `${s.start}/${s.end}`, completion, pending, loading: s.pageLoading });
  const extrasReady = !rawList.length || !pending && extensionReady && Object.hasOwn(l, "entityExtDataMap") && Array.isArray(l.entityList) && l.entityList.length === rawList.length && l.entityList.every((r, i) => String(r.campaignId) === String(rawList[i].campaignId)) && l.faultDataMap != null;
  const ready2 = !s.pageLoading && extrasReady && Array.isArray(l.modelData?.list) && l.modelData.count === l.count && samePeriod(l.parentParams) && l.parentParams.tab === kind && (samePeriod(condition) && l.submitParams.offset === offset && l.submitParams.pageSize === pageSize) && (l.count === 0 || pagination?.size === pageSize && (pagination.page - 1) * pageSize === offset && pagination.total === l.count) && rawList.length === records.length && records.every((r) => r.id && r.cells.length === columns2.length && r.cells[0] && r.cells[1]) && rowConditions;
  s.list = { kind, status: ready2 ? l.count === 0 ? "empty" : "ready" : "loading", offset, size: pageSize, total: l.count, filters, filterLabels, fields: fields.map((x) => x.code), columns: columns2, rows: records, sizes: l.pageSizes ?? [] };
  return s;
}
var PROBE2 = `(${readHky.toString()})()`;
function operateHky(operation, target) {
  const els = (root, selector) => Array.from(root.querySelectorAll(selector));
  let element;
  if (operation === "tab") element = els(document, "a[id]").find((e) => e.id.endsWith("_campaign") && /^计划/.test(e.textContent?.trim() ?? ""));
  else if (operation === "size") element = els(document, "[mx-click]").find((e) => e.textContent?.trim() === `${target}\u6761/\u9875` && e.getClientRects().length > 0);
  else {
    const root = document.querySelector('[mx-view^="onebp/views/pages/manage/hky/campaign-list"]');
    const p = root && els(root, '[mx-view^="magix-ports/gallery/mx-pagination/index"]').find((e) => e.vframe?.pId === root.id);
    if (!p) return false;
    if (operation === "size-open") element = p.querySelector(".mx-trigger");
    else {
      element = els(p, "a[mx-click]").find((e) => e.textContent?.trim() === target);
      if (!element) {
        const input = p.querySelector("input");
        if (!input) return false;
        input.value = target;
        input.dispatchEvent(new Event("change", { bubbles: true }));
        element = els(p, "button").find((e) => e.textContent?.trim() === "\u8DF3\u8F6C");
      }
    }
  }
  if (!element || element.getAttribute("aria-disabled") === "true") return false;
  element.click();
  return true;
}
var operationScript = (op, target = "") => `(${operateHky.toString()})(${JSON.stringify(op)},${JSON.stringify(target)})`;

// packages/tx/wxt/hky-manage/actions.ts
var ACTION2 = "wxt.hky-manage.export";
var CANCEL2 = "wxt.hky-manage.cancel";
var INITIAL_PROGRESS = 8;
var active2 = /* @__PURE__ */ new Map();
var busy = (tab) => active2.has(tab);
var randomWait = () => 5e3 + Math.floor(Math.random() * 3001);
var pause2 = (ms, signal) => new Promise((resolve, reject) => {
  signal.throwIfAborted();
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
function assertScope(initial, current2) {
  validateScope(current2);
  if (scope2(current2) !== scope2(initial) || current2.documentKey !== initial.documentKey || current2.mountKey !== initial.mountKey) throw Error("ACTION_CANCELLED");
}
var applied = (l) => canonical3([listScope(l), l.filters.orderField, l.filters.orderBy, l.columns]);
async function prepareList(initial, kind, io, expected) {
  const read10 = async () => {
    const s = await io.read();
    assertScope(initial, s);
    return s;
  };
  let current2 = await read10();
  if (current2.list?.kind !== kind) {
    await io.wait(randomWait());
    await read10();
    if (!await io.operate("tab", kind)) throw Error("CONTROL_UNAVAILABLE");
  }
  let previous = "";
  for (let n = 0; n < 60; n++) {
    current2 = await read10();
    const l = current2.list;
    if (!current2.pageLoading && l?.kind === kind && ["ready", "empty"].includes(l.status)) {
      validateList(l);
      if (expected && listScope(expected) !== listScope(l)) throw Error("CONDITIONS_CHANGED");
      const key = canonical3(l);
      if (key === previous) return current2;
      previous = key;
    } else previous = "";
    await io.wait(500);
  }
  throw Error("LIST_LOAD_TIMEOUT");
}
async function collectList(initial, kind, io) {
  let current2 = initial;
  if (current2.pageLoading || current2.list?.kind !== kind) throw Error("LIST_NOT_READY");
  validateList(current2.list);
  const baseline = current2.list;
  if (!baseline.total) throw Error("NO_DATA");
  const read10 = async () => {
    const s = await io.read();
    assertScope(initial, s);
    if (!s.list || s.list.kind !== kind || applied(s.list) !== applied(baseline) || s.list.total !== baseline.total) throw Error("ACTION_CANCELLED");
    return s;
  };
  const ready2 = async (offset, size2) => {
    let previous = "";
    for (let n = 0; n < 60; n++) {
      await io.wait(500);
      const s = await read10(), l = s.list;
      if (!s.pageLoading && l.offset === offset && l.size === size2 && l.status === "ready") {
        validateList(l);
        const key = canonical3(l);
        if (key === previous) {
          current2 = s;
          return;
        }
        previous = key;
      } else previous = "";
    }
    throw Error("LIST_LOAD_TIMEOUT");
  };
  const navigate = async (op, target = "") => {
    if (!await io.operate(op, target)) throw Error("CONTROL_UNAVAILABLE");
  };
  const maximum = Math.max(baseline.size, ...baseline.sizes.filter((n) => Number.isInteger(n) && n > 0));
  if (baseline.total > baseline.size && baseline.size !== maximum) {
    await io.wait(randomWait());
    const before = await read10();
    if (before.pageLoading) throw Error("PAGE_LOADING");
    await navigate("size-open");
    await io.wait(400);
    await read10();
    await navigate("size", String(maximum));
    await ready2(0, maximum);
  }
  const size = current2.list.size, all = [], visitedOffsets = /* @__PURE__ */ new Set(), pages = Math.ceil(baseline.total / size);
  for (let page = 1; page <= pages; page++) {
    const offset = (page - 1) * size;
    if (current2.list.offset !== offset) {
      await io.wait(randomWait());
      const before = await read10();
      if (before.pageLoading) throw Error("PAGE_LOADING");
      await navigate("page", String(page));
      await ready2(offset, size);
    }
    current2 = await read10();
    const l = current2.list;
    if (current2.pageLoading) throw Error("PAGE_LOADING");
    validateList(l);
    if (l.offset !== offset || l.size !== size || visitedOffsets.has(offset)) throw Error("LIST_PAGE_CHANGED");
    visitedOffsets.add(offset);
    all.push(...l.rows);
    (0, import_plugins5.updateActionStatus)({ phase: "running", progress: INITIAL_PROGRESS + Math.floor(page / pages * (88 - INITIAL_PROGRESS)), message: `\u6B63\u5728\u6574\u7406${LABELS[kind]}\uFF1A\u7B2C ${page}/${pages} \u9875\uFF0C\u5171 ${all.length}/${baseline.total} \u6761` });
  }
  if (all.length !== baseline.total) throw Error("LIST_INCOMPLETE");
  return { snapshot: current2, list: { ...baseline, offset: 0, size: Math.max(all.length, 1), rows: all, status: "ready" } };
}
var runAction = async (context) => {
  const runId = `wxt-hky-manage-${Date.now()}`;
  if (context.capability === CANCEL2) {
    active2.get(context.tabId)?.abort();
    return { status: "done", runId, message: "\u5BFC\u51FA\u5DF2\u505C\u6B62\u3002" };
  }
  if (active2.has(context.tabId)) return { status: "error", runId, message: "\u6B63\u5728\u6574\u7406\u62A5\u8868\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  const controller = new AbortController();
  active2.set(context.tabId, controller);
  const { signal } = controller;
  try {
    const { kind, snapshot, expected } = context.payload;
    if (!Object.hasOwn(LABELS, kind) || context.capability !== ACTION2) throw Error("INVALID_ACTION");
    (0, import_plugins5.updateActionStatus)({ phase: "running", progress: INITIAL_PROGRESS, message: `\u6B63\u5728\u51C6\u5907${LABELS[kind]}` });
    validateScope(snapshot);
    const io = { read: async () => {
      signal.throwIfAborted();
      return await (0, import_plugins5.evalPage)(PROBE2);
    }, operate: async (op, value) => {
      signal.throwIfAborted();
      return await import_plugins5.browser.eval(operationScript(op, value)) === true;
    }, wait: (ms) => pause2(ms, signal) };
    let current2 = await io.read();
    assertScope(snapshot, current2);
    if (current2.pageLoading) throw Error("PAGE_LOADING");
    if (kind === "summary") {
      if (canonical3(identity2(current2, kind)) !== canonical3(identity2(snapshot, kind))) throw Error("CONDITIONS_CHANGED");
      summaryMarkdown2(current2);
    } else current2 = await prepareList(snapshot, kind, io, expected);
    let list = kind === "summary" ? void 0 : current2.list;
    const key = identity2(current2, kind, list), cached = import_plugins5.resourceCache.get(key);
    let files = cached.phase === "ready" && cached.fileId && cached.outputPath && cached.metadata?.complete === true ? [{ path: cached.outputPath, fileId: cached.fileId }] : [];
    if (!files.length) {
      if (kind !== "summary") {
        const result = await collectList(current2, kind, io);
        current2 = result.snapshot;
        list = result.list;
      }
      const latest = await io.read();
      assertScope(snapshot, latest);
      if (latest.pageLoading || canonical3(identity2(latest, kind)) !== canonical3(key)) throw Error("ACTION_CANCELLED");
      if (kind !== "summary" && (latest.list?.status !== "ready" || applied(latest.list) !== applied(current2.list) || canonical3(latest.list.rows) !== canonical3(current2.list.rows))) throw Error("REPORT_CHANGED");
      if (kind === "summary" && canonical3([latest.metrics, latest.summary]) !== canonical3([current2.metrics, current2.summary])) throw Error("REPORT_CHANGED");
      signal.throwIfAborted();
      (0, import_plugins5.updateActionStatus)({ phase: "running", progress: 94, message: `\u6B63\u5728\u4FDD\u5B58${LABELS[kind]}` });
      const path = reportDirectory(current2.shopName, "\u7EBF\u7D22\u63A8\u5E7F");
      const saved = await import_plugins5.resourceCache.run(key, () => kind === "summary" ? (0, import_plugins5.saveMarkdown)({ path, fileName: `\u7EBF\u7D22\u63A8\u5E7F_\u6570\u636E\u6C47\u603B_${current2.start}_${current2.end}.md`, markdown: summaryMarkdown2(current2), resourceCacheMetadata: { complete: true } }) : (0, import_plugins5.saveCSV)({ path, tables: [reportTable(current2, list)], resourceCacheMetadata: { complete: true, records: list.rows.length } }));
      if (!saved.ok || saved.saved.length !== 1 || !saved.saved[0].fileId) throw Error("SAVE_FAILED");
      files = saved.saved;
    }
    signal.throwIfAborted();
    return { status: "done", runId, message: `${LABELS[kind]}\u5DF2\u4FDD\u5B58\u3002`, count: 1, collectedCount: kind === "summary" ? current2.metrics.length : list.total, outputFiles: files.map((f) => f.path), fileIds: files.map((f) => f.fileId), context: { summary: `${LABELS[kind]}\uFF1B${current2.start} \u81F3 ${current2.end}\uFF1B${kind === "summary" ? "\u6838\u5FC3\u6307\u6807\u6C47\u603B" : list.filterLabels.join("\uFF1B") || "\u5168\u90E8\u8BB0\u5F55"}\u3002` } };
  } catch (error) {
    const code = error instanceof Error ? error.message : String(error), cancelled = signal.aborted || code === "ACTION_CANCELLED";
    import_plugins5.logger.debug("Hky management export failed", { code });
    return { status: "error", runId, errorCode: cancelled ? "ACTION_CANCELLED" : "WXT_HKY_EXPORT_FAILED", message: cancelled ? "\u5BFC\u51FA\u5DF2\u505C\u6B62\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u6761\u4EF6\u91CD\u65B0\u64CD\u4F5C\u3002" : code === "NO_DATA" ? "\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u6570\u636E\u3002" : code === "CONDITIONS_CHANGED" ? "\u9875\u9762\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u786E\u8BA4\u5F53\u524D\u7B5B\u9009\u540E\u91CD\u65B0\u5BFC\u51FA\u3002" : "\u62A5\u8868\u6682\u672A\u5B8C\u6574\u4FDD\u5B58\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u6570\u636E\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002" };
  } finally {
    active2.delete(context.tabId);
  }
};

// packages/tx/wxt/hky-manage/defaults.ts
async function readDefaults(account, documentKey, kind) {
  const element = Array.from(document.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === "onebp/views/pages/manage/hky");
  const view = Object.values(element?.vframe ?? {}).find((v) => v?.updater?.get);
  const root = view?.updater.get();
  const same = () => root.params?.bizCode === "onebpAdStrategyLiuZi" && location.hash.split("?")[0] === "#!/manage/hky" && String(performance.timeOrigin) === documentKey && String(view?.updater.get().user?.meta?.memberId ?? "") === account;
  if (!root || !same()) return null;
  if (new URLSearchParams(location.hash.split("?")[1] ?? "").has("tds") && root.params.tab !== kind) return null;
  const cache = window.seajs?.cache;
  const module2 = (suffix) => {
    const m = Object.values(cache ?? {}).find((x) => x.uri?.endsWith(suffix));
    return m?.exports?.default ?? m?.exports;
  };
  const helpers = module2("/manage/common/list.js");
  const config = root.tabMap?.[kind];
  const nativePath = `/manage/hky/${kind}-list.js`;
  let native = module2(nativePath);
  if (!helpers?.prepareReportInfo || !helpers.prepareConditionInfo || !helpers.prepareDefInfo || !config) return null;
  if (!native?.prototype?.prepareSelfInfo) {
    const pending = Object.values(cache ?? {}).find((x) => x.uri?.endsWith(nativePath));
    if (!window.seajs?.use) return null;
    const moduleId = pending?.uri ?? `onebp/views/pages${nativePath.slice(0, -3)}`;
    const loaded = await new Promise((resolve) => {
      const timeout = setTimeout(() => resolve(null), 15e3);
      try {
        window.seajs.use(moduleId, (exports2) => {
          clearTimeout(timeout);
          resolve(exports2?.default ?? exports2);
        });
      } catch {
        clearTimeout(timeout);
        resolve(null);
      }
    });
    native = loaded;
    if (!native?.prototype?.prepareSelfInfo || !same()) return null;
  }
  let failed = false;
  let timer;
  let rejectRead = () => {
  };
  const fail2 = new Promise((_, reject) => {
    rejectRead = (error) => {
      failed = true;
      reject(error);
    };
    timer = setTimeout(() => rejectRead(Error("CONFIG_TIMEOUT")), 15e3);
  });
  const data = { all: root.all, bPermissionsMap: root.bPermissionsMap };
  const facade = {
    constant: native.prototype.constant,
    updater: { get: (key) => key ? data[key] : data },
    // The native condition parser accepts a callback. Reject errors before it can turn them into empty defaults.
    fetch: (requests, callback) => {
      const safe = requests.map((request) => {
        if (request.name !== "horizontaltool_getFilterCondition_post") throw Error("UNEXPECTED_CONFIG_REQUEST");
        const { filterMap: _ignored, ...params } = request.params;
        return { ...request, params };
      });
      view.fetch(safe).then((bags) => callback(null, ...bags), rejectRead);
    },
    onebpnb: async ({ configTypeAlias }) => {
      const configType = root.all.configTypeMap?.[configTypeAlias];
      if (configType === void 0) {
        rejectRead(Error("CONFIG_TYPE_MISSING"));
        return null;
      }
      try {
        const [bag] = await view.fetch([{ name: "member_getMemberConfig_post", params: { bizCode: root.all.bizCode, configType } }]);
        const records = bag.get("data.memberConfig");
        if (!Array.isArray(records)) throw Error("CONFIG_INCOMPLETE");
        return records.find((x) => String(x.configType) === String(configType))?.configValue ?? null;
      } catch (e) {
        rejectRead(e);
        return null;
      }
    }
  };
  const options = { biz: root.biz, parentParams: { ...root.params, tab: kind }, adcConfig: config, infoList: config.infoList, fieldList: config.fieldList };
  try {
    return await Promise.race([fail2, (async () => {
      Object.assign(data, await helpers.prepareReportInfo.call(facade, options));
      if (failed || !same()) return null;
      Object.assign(data, await helpers.prepareConditionInfo.call(facade, options));
      if (failed || !same()) return null;
      Object.assign(data, await native.prototype.prepareSelfInfo.call(facade, options));
      Object.assign(data, await helpers.prepareDefInfo.call(facade, options));
      if (!same() || !Array.isArray(data.selectedTdCodeList) || !data.selectedTdCodeList.length) return null;
      const filters = Object.fromEntries(Object.entries(data.defaultParams).filter(([k]) => !["offset", "pageSize"].includes(k)).map(([k, v]) => [k, v?.mxv ?? v]));
      return { kind, filters, fields: data.selectedTdCodeList };
    })()]);
  } catch {
    return null;
  } finally {
    if (timer !== void 0) clearTimeout(timer);
  }
}
var defaultsScript = (account, documentKey, kind) => `(${readDefaults.toString()})(${JSON.stringify(account)},${JSON.stringify(documentKey)},${JSON.stringify(kind)})`;

// packages/tx/wxt/hky-manage/index.ts
var views = /* @__PURE__ */ new Map();
var defaults = /* @__PURE__ */ new Map();
var prompts = {
  summary: { label: "\u5206\u6790\u7EBF\u7D22\u63A8\u5E7F\u6548\u679C", text: "\u5206\u6790\u8FD9\u4EFD\u7EBF\u7D22\u63A8\u5E7F\u6548\u679C\u6C47\u603B" },
  campaign: { label: "\u5206\u6790\u7EBF\u7D22\u63A8\u5E7F\u8BA1\u5212", text: "\u5206\u6790\u8FD9\u4E9B\u7EBF\u7D22\u63A8\u5E7F\u8BA1\u5212\uFF0C\u627E\u51FA\u9700\u8981\u8C03\u6574\u7684\u8BA1\u5212" }
};
function buildResult(c, s, old, recovered) {
  const same = old && scope2(old.snapshot) === scope2(s);
  const sameMount = same && old.snapshot.mountKey === s.mountKey;
  const lists = sameMount ? { ...old.lists } : {}, scopes = sameMount ? { ...old.scopes } : {};
  if (recovered && !scopes.campaign) scopes.campaign = recovered;
  if (s.list && ["ready", "empty"].includes(s.list.status)) {
    lists[s.list.kind] = s.list;
    scopes[s.list.kind] = s.list;
  }
  const kinds = Object.keys(LABELS), key = `wxt:hky-manage:${hash2(scope2(s))}`;
  const resources = kinds.map((kind) => {
    const expected = kind === "summary" ? void 0 : scopes[kind], list = kind === "summary" ? void 0 : lists[kind];
    const cache = kind === "summary" || expected ? identity2(s, kind, expected) : null;
    const unavailable2 = kind === "summary" && !["ready", "empty"].includes(s.summary.status);
    const block = kind !== "summary" && (s.list?.kind !== kind || !list || list.total > list.size || list.offset > 0);
    return {
      id: `${key}:${kind}:${cache?.sourceIdentity ?? "pending"}`,
      title: LABELS[kind],
      type: kind === "summary" ? "document" : "data-table",
      previewable: true,
      actions: [{ id: "download", type: "download", capability: ACTION2, label: "\u5BFC\u51FA", defaultState: unavailable2 ? "disabled" : "ready", tooltip: unavailable2 ? "\u6C47\u603B\u6682\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u67E5\u770B" : `\u70B9\u51FB\u5BFC\u51FA${LABELS[kind]}`, payload: { kind, snapshot: s, expected }, metadata: {
        initialProgress: INITIAL_PROGRESS,
        blockInteraction: block,
        cancelOnDeactivate: true,
        cancelCapability: CANCEL2,
        cancelActionId: "cancel-hky-export",
        silentCancelErrorCodes: "ACTION_CANCELLED",
        runningMessage: `\u6B63\u5728\u51C6\u5907${LABELS[kind]}`,
        runningLabel: "\u5BFC\u51FA\u4E2D",
        doneLabel: "\u9884\u89C8",
        doneTooltip: "\u5DF2\u5BFC\u51FA\uFF0C\u70B9\u51FB\u9884\u89C8",
        errorLabel: "\u91CD\u8BD5",
        ...cache ? { cacheResourceKind: cache.resourceKind, cacheSourceIdentity: cache.sourceIdentity, cacheDateBucket: false, cacheLabel: LABELS[kind] } : {}
      } }],
      metadata: { cardActionId: "download", doneAction: "preview" }
    };
  });
  const opening = same ? old.opening : [
    `**\u7EBF\u7D22\u63A8\u5E7F**

\u5E97\u94FA\uFF1A**${s.shopName}**

\u5468\u671F\uFF1A${period2(s)}`,
    s.summary.status === "empty" ? "\u5F53\u524D\u5468\u671F\u6682\u65E0\u6C47\u603B\u6570\u636E\uFF0C@\u6570\u636E\u6C47\u603B \u4ECD\u53EF\u4E0B\u8F7D\uFF0C\u4FDD\u7559\u6307\u6807\u540D\u79F0\u3001\u6570\u503C\u7559\u7A7A\u3002\u7528 @\u8BA1\u5212\u6570\u636E \u67E5\u770B\u73B0\u6709\u8BA1\u5212\u3001\u9884\u7B97\u548C\u6295\u653E\u8BBE\u7F6E\u3002" : "\u7528 @\u6570\u636E\u6C47\u603B \u67E5\u770B\u82B1\u8D39\u3001\u54A8\u8BE2\u4E0E\u7EBF\u7D22\u8868\u73B0\uFF0C\u7528 @\u8BA1\u5212\u6570\u636E \u6BD4\u8F83\u5404\u8BA1\u5212\u7684\u6295\u653E\u60C5\u51B5\u3002"
  ].filter(Boolean).join("\n\n");
  const suggestions = ["summary", "campaign"].filter((kind) => kind !== "summary" || ["ready", "empty"].includes(s.summary.status)).map((kind) => {
    const r = resources[kinds.indexOf(kind)], question3 = prompts[kind];
    return { id: `analyze-${kind}`, label: question3.label, prompt: `${question3.text} @${r.title}`, requiredResources: [{ resourceId: r.id, actionId: "download" }] };
  });
  const result = { data: s, viewModel: {
    schemaVersion: 1,
    site: "generic",
    platform: "taobao-family",
    module: "wxt-hky-manage",
    pageType: "seller-admin",
    identity: { key, stableKey: key, sourceUrl: c.url, sourceTitle: "\u4E07\u76F8\u53F0 \xB7 \u7EBF\u7D22\u63A8\u5E7F", entityType: "report", entityId: "hky-manage" },
    scope: { entityKey: key, cacheKey: key },
    refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    card: { title: "\u4E07\u76F8\u53F0 > \u8425\u9500\u63D2\u4EF6", info: { title: "\u7EBF\u7D22\u63A8\u5E7F", tags: [s.shopName, period2(s)].filter(Boolean) }, sections: [{ kind: "resources", id: "hky-exports", title: "\u5BFC\u51FA\u62A5\u8868", resourceIds: resources.map((r) => r.id) }] },
    resources,
    references: resources.map((r) => ({ token: `@${r.title}`, label: r.title, resourceId: r.id, bindToResource: true, onPrepareError: "stop" })),
    suggestions,
    interaction: { composerEnabled: true },
    message: opening
  } };
  return { snapshot: s, lists, scopes, opening, result };
}
async function read(c) {
  if (!matches3(c.url)) return null;
  const s = await c.eval(PROBE2);
  try {
    validateScope(s);
  } catch {
    return null;
  }
  const tab = String(c.tabId ?? c.pageIdentity), old = views.get(tab);
  if (busy(c.tabId ?? null) && old && scope2(old.snapshot) === scope2(s)) return old.result;
  const complete3 = (value) => !value.pageLoading && value.summary.status !== "loading" && value.metrics.length > 0 && (value.activeTab !== "campaign" || !!value.list && ["ready", "empty"].includes(value.list.status));
  if (!complete3(s)) return null;
  const defaultKey = canonical3([s.documentKey, s.mountKey, scope2(s)]);
  if (!defaults.has(defaultKey)) defaults.set(defaultKey, c.eval(defaultsScript(s.account, s.documentKey, "campaign")).catch(() => null));
  const recovered = await defaults.get(defaultKey);
  const latest = await c.eval(PROBE2);
  if (latest.documentKey !== s.documentKey || latest.mountKey !== s.mountKey || scope2(latest) !== scope2(s) || !complete3(latest)) return null;
  const result = buildResult(c, latest, old?.snapshot.documentKey === latest.documentKey ? old : void 0, recovered);
  if (defaults.size > 60) defaults.delete(defaults.keys().next().value);
  views.set(tab, result);
  if (views.size > 30) views.delete(views.keys().next().value);
  return result.result;
}
async function extract2(c) {
  try {
    while (matches3(c.url)) {
      const result = await read(c);
      if (result) return result;
      await c.sleep(1500);
      if (!matches3(String(await c.eval("location.href")))) return null;
    }
  } catch {
    return null;
  }
  return null;
}
var hkyManagePage = { id: "wxt:hky-manage", match: (c) => matches3(c.url), extract: extract2, actions: { [ACTION2]: runAction, [CANCEL2]: runAction }, observations: (c) => matches3(c.url) ? [{ id: "hky-state", mode: "poll", lifecycle: "page", intervalMs: 1500, runImmediately: true }] : [], observe: (c) => c.event.mode === "poll" ? read(c) : Promise.resolve(null) };

// packages/tx/wxt/shortvideo-manage/actions.ts
var import_plugins6 = require("@dabi/plugins");

// packages/tx/wxt/shortvideo-manage/model.ts
var SUMMARY_LABELS = { all: "\u5168\u90E8\u6C47\u603B", spjs: "\u89C6\u9891\u52A0\u901F\u6C47\u603B", nrlx: "\u5185\u5BB9\u62C9\u65B0\u6C47\u603B", ztyt: "\u5236\u6295\u4E00\u4F53\u6C47\u603B", spllk: "\u89C6\u9891\u6D41\u91CF\u5361\u6C47\u603B" };
var LABELS2 = { ...SUMMARY_LABELS, campaign: "\u8BA1\u5212\u6570\u636E", material: "\u77ED\u89C6\u9891\u805A\u5408" };
var isSummary = (kind) => Object.hasOwn(SUMMARY_LABELS, kind);
function matches4(url) {
  try {
    const u = new URL(url);
    return u.origin === "https://one.alimama.com" && u.pathname === "/index.html" && u.hash.split("?")[0] === "#!/manage/content" && new URLSearchParams(u.hash.split("?")[1]).get("bizCode") === "onebpShortVideo" && !u.username && !u.password;
  } catch {
    return false;
  }
}
var canonical4 = (v) => JSON.stringify(v, (_k, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x);
function hash3(v) {
  let h = 0xcbf29ce484222325n;
  for (const b of new TextEncoder().encode(canonical4(v))) h = BigInt.asUintN(64, (h ^ BigInt(b)) * 0x100000001b3n);
  return h.toString(16);
}
var scope3 = (s) => canonical4([s.account, s.start, s.end, s.attributionKey]);
var period3 = (s) => `${s.start} \u81F3 ${s.end}`;
function listScope2(l) {
  const ignored = /* @__PURE__ */ new Set(["offset", "pageSize", "orderBy", "orderField", "adgroupRequired", "adzoneRequired", "queryRuleAuto"]);
  const filters = Object.fromEntries(Object.entries(l.filters).filter(([k, v]) => !ignored.has(k) && v != null && v !== "" && v !== "_replace_none" && (!Array.isArray(v) || v.length) && (k !== "searchKey" || !!l.filters.searchValue)).map(([k, v]) => [k, Array.isArray(v) ? v.map(String).sort() : String(v)]));
  return canonical4([l.kind, filters, l.fields]);
}
var summaryScope = (s) => canonical4([s.kind, s.fields, s.filters, s.comparison, s.comparisonDates]);
function identity3(s, kind, expected = isSummary(kind) ? s.summary : s.list) {
  if (expected?.kind !== kind) throw Error("FILE_NOT_OBSERVED");
  return {
    targetKey: `wxt:shortvideo-manage:${hash3(scope3(s))}`,
    resourceKind: `wxt.shortvideo-manage.${kind}`,
    cacheDateBucket: false,
    sourceIdentity: hash3([scope3(s), kind, isSummary(kind) ? summaryScope(expected) : listScope2(expected)])
  };
}
function validateScope2(s) {
  if (s.status !== "ready" || !s.account || !/^\d{4}-\d{2}-\d{2}$/.test(s.start) || !/^\d{4}-\d{2}-\d{2}$/.test(s.end) || s.start > s.end || !s.attributionKey) throw Error("SCOPE_NOT_READY");
}
function validateList2(l) {
  if (!["ready", "empty"].includes(l.status) || !Number.isInteger(l.total) || l.total < 0 || !Number.isInteger(l.offset) || l.offset < 0 || !Number.isInteger(l.size) || l.size <= 0 || !l.columns.length) throw Error("LIST_NOT_READY");
  if (l.rows.length !== Math.min(l.size, Math.max(0, l.total - l.offset)) || l.rows.some((r) => !r.id || r.cells.length !== l.columns.length)) throw Error("LIST_INCOMPLETE");
}
var cell2 = (x) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\|/g, "&#124;").replace(/\r?\n/g, "<br>");
function summaryMarkdown3(s) {
  validateScope2(s);
  if (s.pageLoading || s.summary.status !== "ready" || !s.metrics.length) throw Error(s.summary.status === "empty" ? "NO_DATA" : "SUMMARY_NOT_READY");
  const header = ["\u6307\u6807", "\u5F53\u524D\u503C", ...s.comparison ? [`${s.comparisonLabel}\u6570\u503C`, `${s.comparisonLabel}\u53D8\u5316\u7387`] : []];
  const row = (cells) => `| ${cells.map(cell2).join(" | ")} |`;
  return [
    `# \u5185\u5BB9\u8425\u9500 > \u8D85\u7EA7\u77ED\u89C6\u9891 \xB7 ${LABELS2[s.summary.kind]}`,
    "",
    `\u5E97\u94FA\uFF1A${cell2(s.shopName)}`,
    "",
    `\u5468\u671F\uFF1A${period3(s)}`,
    "",
    `\u7EDF\u8BA1\u53E3\u5F84\uFF1A${cell2(s.attribution)}`,
    ...s.comparison ? ["", `\u5BF9\u6BD4\u5468\u671F\uFF1A${s.comparisonDates.join("\u3001")}`] : [],
    "",
    row(header),
    row(header.map(() => "---")),
    ...s.metrics.map((m) => row([m.name, m.value, ...s.comparison ? [m.comparison, m.change] : []])),
    ""
  ].join("\n");
}
function reportTable2(s, list) {
  validateScope2(s);
  if (s.pageLoading) throw Error("PAGE_LOADING");
  validateList2({ ...list, offset: 0, size: Math.max(list.total, 1) });
  if (!list.rows.length) throw Error("NO_DATA");
  const rows = [["\u5185\u5BB9\u8425\u9500 > \u8D85\u7EA7\u77ED\u89C6\u9891", LABELS2[list.kind]], ["\u5E97\u94FA", s.shopName], ["\u6570\u636E\u5468\u671F", period3(s)], ["\u7EDF\u8BA1\u53E3\u5F84", s.attribution], ["\u7B5B\u9009\u6761\u4EF6", list.filterLabels.join("\uFF1B") || "\u5168\u90E8"], ["\u8BB0\u5F55\u6570", String(list.total)], [], list.columns, ...list.rows.map((r) => r.cells)];
  const width = Math.max(...rows.map((r) => r.length));
  return { fileName: `\u8D85\u7EA7\u77ED\u89C6\u9891_${LABELS2[list.kind]}_${s.start}_${s.end}.csv`, columns: Array.from({ length: width }, (_, i) => ({ key: String(i), header: "", format: "text" })), rows: rows.map((r) => Object.fromEntries(Array.from({ length: width }, (_, i) => [String(i), r[i] ?? ""]))) };
}

// packages/tx/wxt/shortvideo-manage/probe.ts
function readShortvideo() {
  const s = { status: "unavailable", documentKey: String(performance.timeOrigin), mountKey: 0, account: "", shopName: "", start: "", end: "", attribution: "", attributionKey: "", pageLoading: true, comparison: false, comparisonDates: [], comparisonLabel: "", metrics: [], summary: { status: "loading", kind: "all", fields: [], filters: {}, comparison: false, comparisonDates: [] } };
  if (location.origin !== "https://one.alimama.com" || location.hash.split("?")[0] !== "#!/manage/content" || new URLSearchParams(location.hash.split("?")[1]).get("bizCode") !== "onebpShortVideo") return s;
  const clean = (x) => String(x ?? "").replace(/[\ue000-\uf8ff]/g, "").replace(/\s+/g, " ").trim();
  const value = (x) => {
    const t = clean(x);
    return /^[-—–]$/.test(t) ? "" : t;
  };
  const find = (path, parent = document) => Array.from(parent.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === path);
  const state = (e) => Object.values(e?.vframe ?? {}).find((v) => v?.updater?.get)?.updater.get();
  const rootEl = find("onebp/views/pages/manage/content"), root = state(rootEl), params = root?.params;
  if (params?.bizCode !== "onebpShortVideo") return s;
  if (!params?.startTime || !params.endTime || !root?.user?.meta?.memberId) {
    s.status = "loading";
    return s;
  }
  const nativeView = Object.values(rootEl?.vframe ?? {}).find((v) => v?.updater?.get);
  const mountKey = Symbol.for("dabi.wxt.shortvideo.mounts"), hostState = window;
  let mounts = hostState[mountKey];
  if (!mounts) {
    mounts = hostState[mountKey] = { view: null, revision: 0, business: "onebpShortVideo" };
    window.addEventListener?.("hashchange", () => {
      const business = new URLSearchParams(location.hash.split("?")[1]).get("bizCode") ?? "";
      if (business !== mounts.business) {
        mounts.business = business;
        mounts.revision++;
      }
    });
  }
  if (mounts.view !== nativeView) {
    mounts.view = nativeView;
    mounts.revision++;
  }
  s.mountKey = mounts.revision;
  s.account = String(root.user.meta.memberId);
  s.shopName = clean(root.user.meta.nickName).split(/[:：]/, 1)[0];
  s.start = params.startTime;
  s.end = params.endTime;
  s.attribution = clean(root.reportFilters?.tip);
  s.attributionKey = JSON.stringify([params.bizCode, params.effectEqual ?? null, params.unifyType ?? null, s.attribution]);
  s.status = "ready";
  s.pageLoading = Array.from(document.querySelectorAll("[data-loading-owner]")).some((e) => {
    const owner = e.getAttribute("data-loading-owner"), style = getComputedStyle(e);
    return owner && (owner === rootEl?.id || !!rootEl?.querySelector(`[id="${owner}"]`)) && style.display !== "none" && style.visibility !== "hidden" && style.opacity !== "0";
  });
  const samePeriod = (p) => p?.startTime === s.start && p?.endTime === s.end;
  const fieldsEl = find("onebp/views/pages/manage/common/fields", rootEl), f = state(fieldsEl);
  const chartEl = find("cross-template/views/pages/report/number-chart", fieldsEl) ?? find("cross-template/views/pages/report/number-field", fieldsEl), c = state(chartEl);
  const fixed2 = (n, digits) => {
    const text2 = n.toFixed(digits);
    return Number(text2) === 0 ? 0 .toFixed(digits) : text2;
  };
  const format = (field, raw, displayed) => {
    const visible = value(displayed);
    if (!visible || raw == null || raw === "") return "";
    if (typeof raw === "number" && Number.isFinite(raw)) {
      if (/点击.*(?:花费|成本)|平均点击单价/.test(field?.name ?? "")) return fixed2(raw, 4);
      if (field?.properties?.formater === "formatPer") return `${fixed2(raw * 100, 2)}%`;
      if (field?.properties?.formater === "formatFloat") return fixed2(raw, 2);
      if (field?.properties?.formater === "formatInt") return String(raw);
    }
    return visible;
  };
  const percent = (x) => {
    const t = value(x);
    return /^[+-]?\d+(?:\.\d+)?%$/.test(t) ? `${t.startsWith("+") && Number(fixed2(Number(t.slice(0, -1)), 2)) > 0 ? "+" : ""}${fixed2(Number(t.slice(0, -1)), 2)}%` : t;
  };
  if (c && f && Array.isArray(f.list) && f.sum != null && samePeriod(c.params) && samePeriod(f.parentParams) && c.params.bizCode === params.bizCode) {
    s.comparison = c.vs === true;
    s.comparisonLabel = s.comparison ? clean(c.fields?.[0]?.properties?.vs) : "";
    s.comparisonDates = s.comparison ? (c.thedateList ?? []).filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && d !== s.start) : [];
    const ignored = /* @__PURE__ */ new Set(["bizCode", "mx_bizCode", "startTime", "endTime", "unifyType", "effectEqual", "tab", "tds", "orderBy", "orderField", "offset", "pageSize", "thedateList", "queryFieldIn", "sourceList"]);
    const filters2 = Object.fromEntries(Object.entries({ ...f.curTab?.params, ...f.curTab?.properties?.params }).filter(([k, v]) => !ignored.has(k) && v != null && v !== ""));
    if (["all", "spjs", "nrlx", "ztyt", "spllk"].includes(f.curTab?.code)) s.summary = { ...s.summary, kind: f.curTab.code, filters: filters2, fields: (c.fields ?? []).map((x) => String(x.code)), comparison: s.comparison, comparisonDates: s.comparisonDates };
    const metrics = Array.from(chartEl.querySelectorAll('[mx-view^="magix-ports/gallery/mx-number/item?"]'));
    s.metrics = metrics.map((e) => {
      const item = state(e)?.item, parts = Array.from(e.children), field = c.fields?.find((x) => x.code === item?.code);
      return { code: String(item?.code ?? ""), name: clean(item?.text || item?.name), value: format(field, field?.nums?.[0], parts[0]?.lastElementChild?.textContent), comparison: s.comparison ? format(field, field?.nums?.[1], parts[1]?.lastElementChild?.textContent) : "", change: s.comparison ? percent(parts[2]?.lastElementChild?.textContent) : "" };
    });
    const codes = (c.fields ?? []).map((x) => String(x.code));
    if (codes.length && JSON.stringify(f.curTab?.selectedFieldCodeList) === JSON.stringify(codes) && JSON.stringify(codes) === JSON.stringify(s.metrics.map((m) => m.code)) && (!s.comparison || s.comparisonLabel && s.comparisonDates.length)) {
      s.summary.status = s.metrics.some((m) => m.value !== "") ? "ready" : f.list.length ? "unavailable" : "empty";
    }
  }
  const kind = params.tab === "campaign" || params.tab === "material" ? params.tab : null;
  if (!kind) return s;
  const listEl = find(`onebp/views/pages/manage/video/${kind}-list`, rootEl), l = state(listEl);
  if (!l || !listEl) return s;
  const ths = Array.from(listEl.querySelectorAll("thead th")).slice(kind === "campaign" ? 1 : 0), rawList = Array.isArray(l.list) ? l.list : [];
  const dataRows = Array.from(listEl.querySelectorAll("tbody tr")).filter((tr) => kind === "campaign" ? tr.querySelector('input[type="checkbox"]') : !tr.hasAttribute("mx-stickytable-operation") && /视频ID[：:]/.test(tr.textContent ?? ""));
  const fields = l.selectedTdList ?? [];
  const fieldFor = (h) => fields.find((x) => x.code === h.getAttribute("mx-stickytable-drag"));
  const entityColumns = ["\u8BA1\u5212\u540D", "\u8BA1\u5212ID", "\u8BA1\u5212\u7EC4", "\u63A8\u5E7F\u6807\u7B7E"];
  const columns2 = ths.flatMap((h, i) => {
    const field = fieldFor(h);
    if (kind === "material" && i === 0) return ["\u89C6\u9891\u540D\u79F0", "\u89C6\u9891ID", "\u89C6\u9891\u94FE\u63A5"];
    if (kind === "campaign" && i === 0) return ["\u72B6\u6001"];
    if (kind === "campaign" && i === 1) return entityColumns;
    if (field?.code === "display_id") return [];
    if (field?.code === "display_launch_time") return ["\u6295\u653E\u65E5\u671F\u8D77", "\u6295\u653E\u65E5\u671F\u6B62"];
    if (field?.code === "display_dmc") return ["\u57FA\u7840\u9884\u7B97", "\u8C03\u63A7\u9884\u7B97", "\u9884\u7B97\u7C7B\u578B"];
    return [clean(field?.nameFn || field?.name || h.textContent).replace(/点击降序|点击升序/g, "").trim()];
  });
  const records = dataRows.map((tr, index) => {
    const raw = rawList[index], id2 = String((kind === "campaign" ? raw?.campaignId : raw?.materialId) ?? "");
    const domId = kind === "campaign" ? tr.querySelector('input[type="checkbox"]')?.value : tr.cells[0]?.textContent?.match(/视频ID[：:]\s*(\d+)/)?.[1];
    const st = state(find("magix-ports/gallery/mx-status/index", tr));
    const status = clean(st?.info?.text || st?.cur?.text || st?.list?.find((x) => x.value === st.selected)?.text);
    const tag = value(find("onebp/views/pages/manage/common/tag", tr)?.innerText);
    const group = value(tr.cells[2]?.innerText?.match(/计划组[：:]([^\n]+)/)?.[1]);
    const entities = [value(raw?.campaignName), id2, group, tag];
    const cells = Array.from(tr.cells).slice(kind === "campaign" ? 1 : 0).flatMap((td, i) => {
      if (kind === "material" && i === 0) {
        const anchor = td.querySelector("a[href]"), link = String(raw?.linkUrl ?? "");
        const validLink = /^https?:\/\//.test(link) && anchor?.href === link;
        return [value(raw?.title), id2, validLink ? link : ""];
      }
      if (kind === "campaign" && i === 0) return [status];
      if (kind === "campaign" && i === 1) return entities;
      const field = fieldFor(ths[i]), code = field?.code;
      if (code === "display_id") return [];
      if (code === "display_launch_time") return [value(raw?.startTimeFn), value(raw?.endTimeFn)];
      if (code === "display_dmc") return [value(raw?.dmcTypeValueFn), value(td.innerText.match(/调控[：:]\s*([^\n]+)/)?.[1]), value(raw?.dmcTypeNameFn)];
      if (field?.properties?.tdType === "report") return [format(field, raw?.reportInfo?.[code], td.innerText)];
      let text2 = td.innerText;
      td.querySelectorAll('button,input,[mx-view^="magix-ports/gallery/mx-alink/"]').forEach((e) => {
        const action = e.innerText;
        if (action) text2 = text2.replace(action, "");
      });
      return [value(text2)];
    });
    return { id: id2 === domId ? id2 : "", cells };
  });
  const { offset, pageSize, ...filters } = l.params ?? {};
  const filterLabels = Object.keys(l.filterNames ?? {}).flatMap((k) => {
    if (["queryRuleAuto", "adgroupRequired", "adzoneRequired"].includes(k)) return [];
    const v = filters[k];
    if (v == null || v === "_replace_none" || v === "" || Array.isArray(v) && !v.length) return [];
    const names = (Array.isArray(v) ? v : String(v).split(",")).map((x) => l.filterCodeNames?.[k]?.[String(x)]).filter(Boolean);
    return names.length ? [`${clean(l.filterNames[k])}\uFF1A${names.join("\u3001")}`] : [];
  });
  if (filters.searchValue) filterLabels.push(`${clean(l.searchList?.find((x) => x.code === filters.searchKey)?.name || "\u641C\u7D22")}\uFF1A${clean(filters.searchValue)}`);
  const sortLabel = fields.find((x) => x.code === filters.orderField)?.name;
  if (sortLabel) filterLabels.push(`\u6392\u5E8F\uFF1A${clean(sortLabel)}${filters.orderBy === "asc" ? "\u5347\u5E8F" : "\u964D\u5E8F"}`);
  const pagination = state(Array.from(listEl.querySelectorAll('[mx-view^="magix-ports/gallery/mx-pagination/index"]')).find((e) => e.vframe?.pId === listEl.id));
  const condition = l.submitParams?.rptQuery?.conditionList?.[0];
  const rowConditions = rawList.every((r) => (r.reportInfoList ?? []).every((x) => samePeriod(x.condition)) && (!r.reportInfo?.condition || samePeriod(r.reportInfo.condition)));
  const cacheKey = Symbol.for("dabi.wxt.union.readiness");
  const host = window;
  const observed = host[cacheKey] ?? (host[cacheKey] = /* @__PURE__ */ new WeakMap());
  const previous = observed.get(listEl);
  const rowToken = l.modelData?.list;
  const completion = kind === "campaign" ? l.entityList : l.reportSumData;
  const extension = root.tabMap?.[kind]?.subComponentList?.find((x) => x.code === "entityExtData")?.properties;
  const extensionReady = !extension?.bizCode || !extension?.cubeModuleId || l.entityExtDataMap != null;
  let pending = previous?.pending ?? false;
  if (previous && (previous.rows !== rowToken || previous.period !== `${s.start}/${s.end}`)) pending = previous.completion === completion;
  if (previous && previous.completion !== completion) pending = false;
  observed.set(listEl, { rows: rowToken, period: `${s.start}/${s.end}`, completion, pending, loading: s.pageLoading });
  const extrasReady = !pending && (kind === "material" ? l.reportSumData != null && rawList.every((r) => Array.isArray(r.zclList)) : !rawList.length || extensionReady && Object.hasOwn(l, "entityExtDataMap") && Array.isArray(l.entityList) && l.entityList.length === rawList.length && l.entityList.every((r, i) => String(r.campaignId) === String(rawList[i].campaignId)) && l.faultDataMap != null);
  const ready2 = !s.pageLoading && extrasReady && Array.isArray(l.modelData?.list) && l.modelData.count === l.count && samePeriod(l.parentParams) && l.parentParams.tab === kind && (kind === "material" ? rawList.every((r) => samePeriod(r.reportInfo?.condition) && r.reportInfo.condition.unifyType === params.unifyType) : samePeriod(condition) && l.submitParams.offset === offset && l.submitParams.pageSize === pageSize) && pagination?.size === pageSize && (pagination.page - 1) * pageSize === offset && pagination.total === l.count && rawList.length === records.length && records.every((r) => r.id && r.cells.length === columns2.length && (kind === "material" || r.cells[0] && r.cells[1])) && rowConditions;
  s.list = { kind, status: ready2 ? l.count === 0 ? "empty" : "ready" : "loading", offset, size: pageSize, total: l.count, filters, filterLabels, fields: fields.map((x) => x.code), columns: columns2, rows: records, sizes: l.pageSizes ?? [] };
  return s;
}
var PROBE3 = `(${readShortvideo.toString()})()`;
function operateShortvideo(operation, target) {
  const els = (root, selector) => Array.from(root.querySelectorAll(selector));
  let element;
  if (operation === "tab") element = els(document, '[mx-view^="onebp/views/pages/manage/content"] a[id]').find((e) => e.id.endsWith(`_${target}`));
  else if (operation === "summary") {
    const labels2 = { all: "\u5168\u90E8", spjs: "\u89C6\u9891\u52A0\u901F", nrlx: "\u5185\u5BB9\u62C9\u65B0", ztyt: "\u5236\u6295\u4E00\u4F53", spllk: "\u89C6\u9891\u6D41\u91CF\u5361" };
    const fields = document.querySelector('[mx-view^="onebp/views/pages/manage/common/fields"]');
    element = fields && els(fields, '[mx-view^="magix-ports/gallery/mx-tabs/box"] [mx-click]').find((e) => e.textContent?.trim() === labels2[target]);
  } else if (operation === "size") element = els(document, "[mx-click]").find((e) => e.textContent?.trim() === `${target}\u6761/\u9875` && e.getClientRects().length > 0);
  else {
    const kind = new URLSearchParams(location.hash.split("?")[1]).get("tab") ?? "campaign";
    if (kind !== "campaign" && kind !== "material") return false;
    const root = document.querySelector(`[mx-view^="onebp/views/pages/manage/video/${kind}-list"]`);
    const p = root && els(root, '[mx-view^="magix-ports/gallery/mx-pagination/index"]').find((e) => e.vframe?.pId === root.id);
    if (!p) return false;
    if (operation === "size-open") element = p.querySelector(".mx-trigger");
    else {
      element = els(p, "a[mx-click]").find((e) => e.textContent?.trim() === target);
      if (!element) {
        const input = p.querySelector("input");
        if (!input) return false;
        input.value = target;
        input.dispatchEvent(new Event("change", { bubbles: true }));
        element = els(p, "button").find((e) => e.textContent?.trim() === "\u8DF3\u8F6C");
      }
    }
  }
  if (!element || element.getAttribute("aria-disabled") === "true") return false;
  element.click();
  return true;
}
var operationScript2 = (op, target = "") => `(${operateShortvideo.toString()})(${JSON.stringify(op)},${JSON.stringify(target)})`;

// packages/tx/wxt/shortvideo-manage/actions.ts
var ACTION3 = "wxt.shortvideo-manage.export";
var CANCEL3 = "wxt.shortvideo-manage.cancel";
var INITIAL_PROGRESS2 = 8;
var active3 = /* @__PURE__ */ new Map();
var busy2 = (tab) => active3.has(tab);
var randomWait2 = () => 5e3 + Math.floor(Math.random() * 3001);
var pause3 = (ms, signal) => new Promise((resolve, reject) => {
  signal.throwIfAborted();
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
function assertScope2(initial, current2) {
  validateScope2(current2);
  if (scope3(current2) !== scope3(initial) || current2.documentKey !== initial.documentKey || current2.mountKey !== initial.mountKey) throw Error("ACTION_CANCELLED");
}
var applied2 = (l) => canonical4([listScope2(l), l.filters.orderField, l.filters.orderBy, l.columns]);
async function prepareList2(initial, kind, io, expected) {
  const read10 = async () => {
    const s = await io.read();
    assertScope2(initial, s);
    return s;
  };
  let current2 = await read10();
  if (current2.list?.kind !== kind) {
    await io.wait(randomWait2());
    await read10();
    if (!await io.operate("tab", kind)) throw Error("CONTROL_UNAVAILABLE");
  }
  let previous = "";
  for (let n = 0; n < 60; n++) {
    current2 = await read10();
    const l = current2.list;
    if (!current2.pageLoading && l?.kind === kind && ["ready", "empty"].includes(l.status)) {
      validateList2(l);
      if (expected && listScope2(expected) !== listScope2(l)) throw Error("CONDITIONS_CHANGED");
      const key = canonical4(l);
      if (key === previous) return current2;
      previous = key;
    } else previous = "";
    await io.wait(500);
  }
  throw Error("LIST_LOAD_TIMEOUT");
}
async function prepareSummary(initial, kind, io, expected) {
  const read10 = async () => {
    const s = await io.read();
    assertScope2(initial, s);
    return s;
  };
  let current2 = await read10();
  if (current2.summary.kind !== kind) {
    await io.wait(randomWait2());
    await read10();
    if (!await io.operate("summary", kind)) throw Error("CONTROL_UNAVAILABLE");
  }
  let previous = "";
  for (let n = 0; n < 60; n++) {
    current2 = await read10();
    if (!current2.pageLoading && current2.summary.kind === kind && ["ready", "empty"].includes(current2.summary.status)) {
      if (expected && summaryScope(expected) !== summaryScope(current2.summary)) throw Error("CONDITIONS_CHANGED");
      const key = canonical4([current2.summary, current2.metrics]);
      if (key === previous) {
        summaryMarkdown3(current2);
        return current2;
      }
      previous = key;
    } else previous = "";
    await io.wait(500);
  }
  throw Error("SUMMARY_LOAD_TIMEOUT");
}
async function collectList2(initial, kind, io) {
  let current2 = initial;
  if (current2.pageLoading || current2.list?.kind !== kind) throw Error("LIST_NOT_READY");
  validateList2(current2.list);
  const baseline = current2.list;
  if (!baseline.total) throw Error("NO_DATA");
  const read10 = async () => {
    const s = await io.read();
    assertScope2(initial, s);
    if (!s.list || s.list.kind !== kind || applied2(s.list) !== applied2(baseline) || s.list.total !== baseline.total) throw Error("ACTION_CANCELLED");
    return s;
  };
  const ready2 = async (offset, size2) => {
    let previous = "";
    for (let n = 0; n < 60; n++) {
      await io.wait(500);
      const s = await read10(), l = s.list;
      if (!s.pageLoading && l.offset === offset && l.size === size2 && l.status === "ready") {
        validateList2(l);
        const key = canonical4(l);
        if (key === previous) {
          current2 = s;
          return;
        }
        previous = key;
      } else previous = "";
    }
    throw Error("LIST_LOAD_TIMEOUT");
  };
  const navigate = async (op, target = "") => {
    if (!await io.operate(op, target)) throw Error("CONTROL_UNAVAILABLE");
  };
  const maximum = Math.max(baseline.size, ...baseline.sizes.filter((n) => Number.isInteger(n) && n > 0));
  if (baseline.total > baseline.size && baseline.size !== maximum) {
    await io.wait(randomWait2());
    const before = await read10();
    if (before.pageLoading) throw Error("PAGE_LOADING");
    await navigate("size-open");
    await io.wait(400);
    await read10();
    await navigate("size", String(maximum));
    await ready2(0, maximum);
  }
  const size = current2.list.size, all = [], visitedOffsets = /* @__PURE__ */ new Set(), pages = Math.ceil(baseline.total / size);
  for (let page = 1; page <= pages; page++) {
    const offset = (page - 1) * size;
    if (current2.list.offset !== offset) {
      await io.wait(randomWait2());
      const before = await read10();
      if (before.pageLoading) throw Error("PAGE_LOADING");
      await navigate("page", String(page));
      await ready2(offset, size);
    }
    current2 = await read10();
    const l = current2.list;
    if (current2.pageLoading) throw Error("PAGE_LOADING");
    validateList2(l);
    if (l.offset !== offset || l.size !== size || visitedOffsets.has(offset)) throw Error("LIST_PAGE_CHANGED");
    visitedOffsets.add(offset);
    all.push(...l.rows);
    (0, import_plugins6.updateActionStatus)({ phase: "running", progress: INITIAL_PROGRESS2 + Math.floor(page / pages * (88 - INITIAL_PROGRESS2)), message: `\u6B63\u5728\u6574\u7406${LABELS2[kind]}\uFF1A\u7B2C ${page}/${pages} \u9875\uFF0C\u5171 ${all.length}/${baseline.total} \u6761` });
  }
  if (all.length !== baseline.total) throw Error("LIST_INCOMPLETE");
  return { snapshot: current2, list: { ...baseline, offset: 0, size: Math.max(all.length, 1), rows: all, status: "ready" } };
}
var runAction2 = async (context) => {
  const runId = `wxt-shortvideo-manage-${Date.now()}`;
  if (context.capability === CANCEL3) {
    active3.get(context.tabId)?.abort();
    return { status: "done", runId, message: "\u5BFC\u51FA\u5DF2\u505C\u6B62\u3002" };
  }
  if (active3.has(context.tabId)) return { status: "error", runId, message: "\u6B63\u5728\u6574\u7406\u62A5\u8868\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  const controller = new AbortController();
  active3.set(context.tabId, controller);
  const { signal } = controller;
  try {
    const { kind, snapshot, expected } = context.payload;
    if (!Object.hasOwn(LABELS2, kind) || context.capability !== ACTION3) throw Error("INVALID_ACTION");
    (0, import_plugins6.updateActionStatus)({ phase: "running", progress: INITIAL_PROGRESS2, message: `\u6B63\u5728\u51C6\u5907${LABELS2[kind]}` });
    validateScope2(snapshot);
    const io = { read: async () => {
      signal.throwIfAborted();
      return await (0, import_plugins6.evalPage)(PROBE3);
    }, operate: async (op, value) => {
      signal.throwIfAborted();
      return await import_plugins6.browser.eval(operationScript2(op, value)) === true;
    }, wait: (ms) => pause3(ms, signal) };
    let current2 = await io.read();
    assertScope2(snapshot, current2);
    if (current2.pageLoading) throw Error("PAGE_LOADING");
    const priorKey = expected ? identity3(current2, kind, expected) : void 0;
    const cached = priorKey ? import_plugins6.resourceCache.get(priorKey) : void 0;
    let files = cached?.phase === "ready" && cached.fileId && cached.outputPath && cached.metadata?.complete === true ? [{ path: cached.outputPath, fileId: cached.fileId }] : [];
    const fromCache = files.length > 0;
    if (!files.length) current2 = isSummary(kind) ? await prepareSummary(snapshot, kind, io, expected) : await prepareList2(snapshot, kind, io, expected);
    let list = isSummary(kind) ? void 0 : current2.list;
    const key = files.length ? priorKey : identity3(current2, kind);
    if (!files.length) {
      if (!isSummary(kind)) {
        const result = await collectList2(current2, kind, io);
        current2 = result.snapshot;
        list = result.list;
      }
      const latest = await io.read();
      assertScope2(snapshot, latest);
      if (latest.pageLoading || canonical4(identity3(latest, kind)) !== canonical4(key)) throw Error("ACTION_CANCELLED");
      if (!isSummary(kind) && (latest.list?.status !== "ready" || applied2(latest.list) !== applied2(current2.list) || canonical4(latest.list.rows) !== canonical4(current2.list.rows))) throw Error("REPORT_CHANGED");
      if (isSummary(kind) && canonical4([latest.metrics, latest.summary]) !== canonical4([current2.metrics, current2.summary])) throw Error("REPORT_CHANGED");
      signal.throwIfAborted();
      (0, import_plugins6.updateActionStatus)({ phase: "running", progress: 94, message: `\u6B63\u5728\u4FDD\u5B58${LABELS2[kind]}` });
      const path = reportDirectory(current2.shopName, "\u8D85\u7EA7\u77ED\u89C6\u9891");
      const saved = await import_plugins6.resourceCache.run(key, () => isSummary(kind) ? (0, import_plugins6.saveMarkdown)({ path, fileName: `\u8D85\u7EA7\u77ED\u89C6\u9891_${LABELS2[kind]}_${current2.start}_${current2.end}.md`, markdown: summaryMarkdown3(current2), resourceCacheMetadata: { complete: true } }) : (0, import_plugins6.saveCSV)({ path, tables: [reportTable2(current2, list)], resourceCacheMetadata: { complete: true, records: list.rows.length } }));
      if (!saved.ok || saved.saved.length !== 1 || !saved.saved[0].fileId) throw Error("SAVE_FAILED");
      files = saved.saved;
    }
    signal.throwIfAborted();
    return { status: "done", runId, message: `${LABELS2[kind]}\u5DF2\u4FDD\u5B58\u3002`, count: 1, collectedCount: fromCache ? typeof cached?.metadata?.records === "number" ? cached.metadata.records : void 0 : isSummary(kind) ? current2.metrics.length : list?.total, outputFiles: files.map((f) => f.path), fileIds: files.map((f) => f.fileId), context: { summary: `${LABELS2[kind]}\uFF1B${current2.start} \u81F3 ${current2.end}\uFF1B${isSummary(kind) ? "\u6838\u5FC3\u6307\u6807\u6C47\u603B" : fromCache ? "\u5DF2\u4FDD\u5B58\u7684\u7B5B\u9009\u7ED3\u679C" : list?.filterLabels.join("\uFF1B") || "\u5168\u90E8\u8BB0\u5F55"}\u3002` } };
  } catch (error) {
    const code = error instanceof Error ? error.message : String(error), cancelled = signal.aborted || code === "ACTION_CANCELLED";
    import_plugins6.logger.debug("Shortvideo management export failed", { code });
    return { status: "error", runId, errorCode: cancelled ? "ACTION_CANCELLED" : "WXT_SHORTVIDEO_EXPORT_FAILED", message: cancelled ? "\u5BFC\u51FA\u5DF2\u505C\u6B62\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u6761\u4EF6\u91CD\u65B0\u64CD\u4F5C\u3002" : code === "NO_DATA" ? "\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u6570\u636E\u3002" : code === "CONDITIONS_CHANGED" ? "\u9875\u9762\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u786E\u8BA4\u5F53\u524D\u7B5B\u9009\u540E\u91CD\u65B0\u5BFC\u51FA\u3002" : "\u62A5\u8868\u6682\u672A\u5B8C\u6574\u4FDD\u5B58\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u6570\u636E\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002" };
  } finally {
    active3.delete(context.tabId);
  }
};

// packages/tx/wxt/shortvideo-manage/defaults.ts
async function readDefaults2(account, documentKey, kind) {
  const element = Array.from(document.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === "onebp/views/pages/manage/content");
  const view = Object.values(element?.vframe ?? {}).find((v) => v?.updater?.get);
  const root = view?.updater.get();
  const same = () => root.params?.bizCode === "onebpShortVideo" && location.hash.split("?")[0] === "#!/manage/content" && String(performance.timeOrigin) === documentKey && String(view?.updater.get().user?.meta?.memberId ?? "") === account;
  if (!root || !same()) return null;
  if (new URLSearchParams(location.hash.split("?")[1] ?? "").has("tds") && root.params.tab !== kind) return null;
  const cache = window.seajs?.cache;
  const module2 = (suffix) => {
    const m = Object.values(cache ?? {}).find((x) => x.uri?.endsWith(suffix));
    return m?.exports?.default ?? m?.exports;
  };
  const helpers = module2("/manage/common/list.js");
  const config = root.tabMap?.[kind];
  const nativePath = `/manage/video/${kind}-list.js`;
  let native = module2(nativePath);
  if (!helpers?.prepareReportInfo || !helpers.prepareConditionInfo || !helpers.prepareDefInfo || !config) return null;
  if (!native?.prototype?.prepareSelfInfo) {
    const pending = Object.values(cache ?? {}).find((x) => x.uri?.endsWith(nativePath));
    if (!window.seajs?.use) return null;
    const moduleId = pending?.uri ?? `onebp/views/pages${nativePath.slice(0, -3)}`;
    const loaded = await new Promise((resolve) => {
      const timeout = setTimeout(() => resolve(null), 15e3);
      try {
        window.seajs.use(moduleId, (exports2) => {
          clearTimeout(timeout);
          resolve(exports2?.default ?? exports2);
        });
      } catch {
        clearTimeout(timeout);
        resolve(null);
      }
    });
    native = loaded;
    if (!native?.prototype?.prepareSelfInfo || !same()) return null;
  }
  let failed = false;
  let timer;
  let rejectRead = () => {
  };
  const fail2 = new Promise((_, reject) => {
    rejectRead = (error) => {
      failed = true;
      reject(error);
    };
    timer = setTimeout(() => rejectRead(Error("CONFIG_TIMEOUT")), 15e3);
  });
  const data = { all: root.all, bPermissionsMap: root.bPermissionsMap };
  const facade = {
    constant: native.prototype.constant,
    updater: { get: (key) => key ? data[key] : data },
    // The native condition parser accepts a callback. Reject errors before it can turn them into empty defaults.
    fetch: (requests, callback) => {
      const safe = requests.map((request) => {
        if (request.name !== "horizontaltool_getFilterCondition_post") throw Error("UNEXPECTED_CONFIG_REQUEST");
        const { filterMap: _ignored, ...params } = request.params;
        return { ...request, params };
      });
      view.fetch(safe).then((bags) => callback(null, ...bags), rejectRead);
    },
    onebpnb: async ({ configTypeAlias }) => {
      const configType = root.all.configTypeMap?.[configTypeAlias];
      if (configType === void 0) {
        rejectRead(Error("CONFIG_TYPE_MISSING"));
        return null;
      }
      try {
        const [bag] = await view.fetch([{ name: "member_getMemberConfig_post", params: { bizCode: root.all.bizCode, configType } }]);
        const records = bag.get("data.memberConfig");
        if (!Array.isArray(records)) throw Error("CONFIG_INCOMPLETE");
        return records.find((x) => String(x.configType) === String(configType))?.configValue ?? null;
      } catch (e) {
        rejectRead(e);
        return null;
      }
    }
  };
  const options = { biz: root.biz, parentParams: { ...root.params, tab: kind }, adcConfig: config, infoList: config.infoList, fieldList: config.fieldList };
  try {
    return await Promise.race([fail2, (async () => {
      Object.assign(data, await helpers.prepareReportInfo.call(facade, options));
      if (failed || !same()) return null;
      Object.assign(data, await helpers.prepareConditionInfo.call(facade, options));
      if (failed || !same()) return null;
      Object.assign(data, await native.prototype.prepareSelfInfo.call(facade, options));
      Object.assign(data, await helpers.prepareDefInfo.call(facade, options));
      if (!same() || !Array.isArray(data.selectedTdCodeList) || !data.selectedTdCodeList.length) return null;
      const filters = Object.fromEntries(Object.entries(data.defaultParams).filter(([k]) => !["offset", "pageSize"].includes(k)).map(([k, v]) => [k, v?.mxv ?? v]));
      return { kind, filters, fields: data.selectedTdCodeList };
    })()]);
  } catch {
    return null;
  } finally {
    if (timer !== void 0) clearTimeout(timer);
  }
}
var defaultsScript2 = (account, documentKey, kind) => `(${readDefaults2.toString()})(${JSON.stringify(account)},${JSON.stringify(documentKey)},${JSON.stringify(kind)})`;
async function readSummaryDefaults(account, documentKey) {
  const find = (path) => Array.from(document.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === path);
  const view = (e) => Object.values(e?.vframe ?? {}).find((v) => v?.updater?.get);
  const rootView = view(find("onebp/views/pages/manage/content")), fieldsView = view(find("onebp/views/pages/manage/common/fields"));
  const root = rootView?.updater.get(), data = fieldsView?.updater.get();
  const same = () => String(performance.timeOrigin) === documentKey && rootView?.updater.get().params?.bizCode === "onebpShortVideo" && String(rootView?.updater.get().user?.meta?.memberId) === account;
  if (!same() || !data?.tabs?.length || data.fixedFieldList?.length || data.tabs.some((t) => t.fixedFieldList?.length || t.filterComp?.subComponentList?.length)) return [];
  const tabs = data.tabs.filter((t) => ["all", "spjs", "nrlx", "ztyt", "spllk"].includes(t.code));
  const requests = tabs.map((t) => ({ name: "report_getReportConfig_post", params: { bizCode: root.all.bizCode, configType: root.all.reportConfigTypeMap?.[t.properties?.configTypeAlias ?? t.configTypeAlias] } }));
  if (requests.some((r) => r.params.configType === void 0)) return [];
  let timer;
  try {
    const bags = await Promise.race([fieldsView.fetch(requests), new Promise((_, reject) => {
      timer = setTimeout(() => reject(Error("CONFIG_TIMEOUT")), 15e3);
    })]);
    if (!same()) return [];
    return tabs.flatMap((t, i) => {
      const saved = bags[i]?.get("data.reportFields", []);
      if (!Array.isArray(saved) || !Array.isArray(t.subComponentList)) return [];
      const required = t.subComponentList.filter((f) => String(f.properties?.required) === "true");
      const optional = t.subComponentList.filter((f) => !required.includes(f));
      const fields = [...required.map((f) => f.code), ...(saved.length ? saved : optional.filter((f) => f.defaultFn).map((f) => f.code)).filter((code) => optional.some((f) => f.code === code))];
      if (!fields.length || new Set(fields).size !== fields.length) return [];
      const ignored = /* @__PURE__ */ new Set(["bizCode", "mx_bizCode", "startTime", "endTime", "unifyType", "effectEqual", "tab", "tds", "orderBy", "orderField", "offset", "pageSize", "thedateList", "queryFieldIn", "sourceList"]);
      const filters = Object.fromEntries(Object.entries({ ...t.params, ...data.parentParams, ...t.properties?.params }).filter(([k, v]) => !ignored.has(k) && v != null && v !== ""));
      const comparison = data.parentParams.startTime === data.today && data.parentParams.endTime === data.today;
      return [{ kind: t.code, fields, filters, comparison, comparisonDates: comparison ? [data.yesterday] : [] }];
    });
  } catch {
    return [];
  } finally {
    if (timer !== void 0) clearTimeout(timer);
  }
}
var summaryDefaultsScript = (account, documentKey) => `(${readSummaryDefaults.toString()})(${JSON.stringify(account)},${JSON.stringify(documentKey)})`;

// packages/tx/wxt/shortvideo-manage/index.ts
var views2 = /* @__PURE__ */ new Map();
var defaults2 = /* @__PURE__ */ new Map();
function buildResult2(c, s, old, recovered = []) {
  const same = old && scope3(old.snapshot) === scope3(s);
  const sameMount = same && old.snapshot.mountKey === s.mountKey;
  const lists = sameMount ? { ...old.lists } : {}, scopes = sameMount ? { ...old.scopes } : {};
  recovered.forEach((value) => {
    if (!scopes[value.kind]) scopes[value.kind] = value;
  });
  if (s.list && ["ready", "empty"].includes(s.list.status)) {
    lists[s.list.kind] = s.list;
    scopes[s.list.kind] = s.list;
  }
  if (["ready", "empty"].includes(s.summary.status)) scopes[s.summary.kind] = s.summary;
  const kinds = Object.keys(LABELS2), key = `wxt:shortvideo-manage:${hash3(scope3(s))}`;
  const resources = kinds.map((kind) => {
    const expected = scopes[kind], list = isSummary(kind) ? void 0 : lists[kind];
    const cache = expected ? identity3(s, kind, expected) : null;
    const unavailable2 = isSummary(kind) && s.summary.kind === kind && s.summary.status !== "ready";
    const block = isSummary(kind) ? s.summary.kind !== kind : s.list?.kind !== kind || !list || list.total > list.size || list.offset > 0;
    return {
      id: `${key}:${kind}:${cache?.sourceIdentity ?? "pending"}`,
      title: LABELS2[kind],
      type: isSummary(kind) ? "document" : "data-table",
      previewable: true,
      actions: [{ id: "download", type: "download", capability: ACTION3, label: "\u5BFC\u51FA", defaultState: "ready", tooltip: unavailable2 ? s.summary.status === "empty" ? "\u5F53\u524D\u5206\u7C7B\u6682\u65E0\u6570\u636E\uFF0C\u53EF\u9009\u62E9\u5176\u4ED6\u5206\u7C7B" : "\u6C47\u603B\u6682\u4E0D\u53EF\u7528\uFF0C\u53EF\u9009\u62E9\u5176\u4ED6\u5206\u7C7B" : `\u70B9\u51FB\u5BFC\u51FA${LABELS2[kind]}`, payload: { kind, snapshot: s, expected }, metadata: {
        persistentOptions: isSummary(kind),
        initialProgress: INITIAL_PROGRESS2,
        blockInteraction: block,
        cancelOnDeactivate: true,
        cancelCapability: CANCEL3,
        cancelActionId: "cancel-shortvideo-export",
        silentCancelErrorCodes: "ACTION_CANCELLED",
        runningMessage: `\u6B63\u5728\u51C6\u5907${LABELS2[kind]}`,
        runningLabel: "\u5BFC\u51FA\u4E2D",
        doneLabel: "\u9884\u89C8",
        doneTooltip: "\u5DF2\u5BFC\u51FA\uFF0C\u70B9\u51FB\u9884\u89C8",
        errorLabel: "\u91CD\u8BD5",
        ...cache ? { cacheResourceKind: cache.resourceKind, cacheSourceIdentity: cache.sourceIdentity, cacheDateBucket: false, cacheLabel: LABELS2[kind] } : {}
      } }],
      metadata: { cardActionId: "download", doneAction: "preview" }
    };
  });
  const current2 = resources[kinds.indexOf(s.summary.kind)];
  current2.actions[0].options = Object.keys(SUMMARY_LABELS).map((kind) => {
    const r = resources[kinds.indexOf(kind)];
    return { id: kind, label: SUMMARY_LABELS[kind].replace(/汇总$/, ""), resourceId: r.id, actionId: "download" };
  });
  current2.title = "\u6982\u89C8\u6570\u636E";
  const opening = same ? old.opening : `**\u5185\u5BB9\u8425\u9500 > \u8D85\u7EA7\u77ED\u89C6\u9891**

\u5E97\u94FA\uFF1A**${s.shopName}**

\u5468\u671F\uFF1A${period3(s)}

\u7528 @\u5168\u90E8\u6C47\u603B \u67E5\u770B\u6574\u4F53\u8868\u73B0\uFF0C\u7528 @\u8BA1\u5212\u6570\u636E \u6BD4\u8F83\u6295\u653E\u8BA1\u5212\u3002\u4E94\u7C7B\u6C47\u603B\u53EF\u5206\u522B\u5F15\u7528\uFF0C@\u77ED\u89C6\u9891\u805A\u5408 \u53EF\u67E5\u770B\u5404\u89C6\u9891\u7684\u8868\u73B0\u548C\u89C6\u9891\u94FE\u63A5\u3002`;
  const questions = [
    { kind: "all", label: "\u5206\u6790\u77ED\u89C6\u9891\u63A8\u5E7F\u6548\u679C", text: "\u5206\u6790\u6574\u4F53\u82B1\u8D39\u3001\u89C2\u770B\u3001\u4E92\u52A8\u548C\u6210\u4EA4\u8868\u73B0\u3002\u6709\u5BF9\u6BD4\u6570\u636E\u65F6\u518D\u8BF4\u660E\u53D8\u5316\uFF0C\u4E0D\u628A\u7F3A\u503C\u5F53\u6210\u96F6\u3002" },
    { kind: "campaign", label: "\u54EA\u4E9B\u8BA1\u5212\u9700\u8981\u8C03\u6574", text: "\u6BD4\u8F83\u5F53\u524D\u7B5B\u9009\u4E0B\u5404\u8BA1\u5212\u7684\u5B9E\u9645\u8868\u73B0\uFF0C\u627E\u51FA\u503C\u5F97\u7EE7\u7EED\u6295\u5165\u548C\u9700\u8981\u68C0\u67E5\u7684\u8BA1\u5212\uFF0C\u5E76\u8BF4\u660E\u4F9D\u636E\u3002" }
  ];
  const suggestions = questions.map((q) => {
    const r = resources[kinds.indexOf(q.kind)];
    return { id: `analyze-${q.kind}`, label: q.label, prompt: `@${LABELS2[q.kind]} \u6570\u636E\u5468\u671F\uFF1A${period3(s)}\u3002${q.text}\u4EC5\u4F9D\u636E\u6587\u4EF6\u4E2D\u5DF2\u6709\u6570\u636E\uFF1B\u4E0D\u8DB3\u65F6\u8BF4\u660E\u9650\u5236\uFF0C\u4E0D\u7F16\u9020\u539F\u56E0\u3002\u53EA\u7ED9\u5EFA\u8BAE\uFF0C\u4E0D\u6267\u884C\u6295\u653E\u4FEE\u6539\u3002`, requiredResources: [{ resourceId: r.id, actionId: "download" }] };
  });
  const result = { data: s, viewModel: {
    schemaVersion: 1,
    site: "generic",
    platform: "taobao-family",
    module: "wxt-shortvideo-manage",
    pageType: "seller-admin",
    identity: { key, stableKey: key, sourceUrl: c.url, sourceTitle: "\u4E07\u76F8\u53F0 \xB7 \u8D85\u7EA7\u77ED\u89C6\u9891", entityType: "report", entityId: "shortvideo-manage" },
    scope: { entityKey: key, cacheKey: key },
    refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    card: { title: "\u4E07\u76F8\u53F0 > \u8425\u9500\u63D2\u4EF6", info: { title: "\u5185\u5BB9\u8425\u9500 > \u8D85\u7EA7\u77ED\u89C6\u9891", tags: [s.shopName, period3(s)].filter(Boolean) }, sections: [{ kind: "resources", id: "shortvideo-exports", title: "\u5BFC\u51FA\u62A5\u8868", resourceIds: [current2.id, ...resources.filter((r) => r.type === "data-table").map((r) => r.id)] }] },
    resources,
    references: resources.map((r, i) => ({ token: `@${LABELS2[kinds[i]]}`, label: LABELS2[kinds[i]], resourceId: r.id, bindToResource: true, onPrepareError: "stop" })),
    suggestions,
    interaction: { composerEnabled: true },
    message: opening
  } };
  return { snapshot: s, lists, scopes, opening, result };
}
async function read2(c) {
  if (!matches4(c.url)) return null;
  const s = await c.eval(PROBE3);
  try {
    validateScope2(s);
  } catch {
    return null;
  }
  const tab = String(c.tabId ?? c.pageIdentity), old = views2.get(tab);
  if (busy2(c.tabId ?? null) && old && scope3(old.snapshot) === scope3(s)) return old.result;
  if (s.pageLoading || s.summary.status === "loading" || !s.metrics.length || !s.list || !["ready", "empty"].includes(s.list.status)) return null;
  const id2 = canonical4([s.documentKey, s.mountKey, scope3(s)]);
  if (!defaults2.has(id2)) defaults2.set(id2, (async () => {
    const result2 = await c.eval(summaryDefaultsScript(s.account, s.documentKey)).catch(() => []);
    for (const kind of ["campaign", "material"]) {
      const value = await c.eval(defaultsScript2(s.account, s.documentKey, kind)).catch(() => null);
      if (value) result2.push(value);
    }
    return result2;
  })());
  const recovered = await defaults2.get(id2);
  const latest = await c.eval(PROBE3);
  if (latest.documentKey !== s.documentKey || latest.mountKey !== s.mountKey || scope3(latest) !== scope3(s) || latest.pageLoading || latest.summary.status === "loading" || !latest.list || !["ready", "empty"].includes(latest.list.status)) return null;
  const result = buildResult2(c, latest, old?.snapshot.documentKey === latest.documentKey ? old : void 0, recovered);
  views2.set(tab, result);
  if (views2.size > 30) views2.delete(views2.keys().next().value);
  if (defaults2.size > 60) defaults2.delete(defaults2.keys().next().value);
  return result.result;
}
async function extract3(c) {
  try {
    while (matches4(c.url)) {
      const result = await read2(c);
      if (result) return result;
      await c.sleep(1500);
      if (!matches4(String(await c.eval("location.href")))) return null;
    }
  } catch {
    return null;
  }
  return null;
}
var shortvideoManagePage = { id: "wxt:shortvideo-manage", match: (c) => matches4(c.url), extract: extract3, actions: { [ACTION3]: runAction2, [CANCEL3]: runAction2 }, observations: (c) => matches4(c.url) ? [{ id: "shortvideo-state", mode: "poll", lifecycle: "page", intervalMs: 1500, runImmediately: true }] : [], observe: (c) => c.event.mode === "poll" ? read2(c) : Promise.resolve(null) };

// packages/tx/wxt/union-manage/actions.ts
var import_plugins7 = require("@dabi/plugins");

// packages/tx/wxt/union-manage/model.ts
var LABELS3 = { summary: "\u6570\u636E\u6C47\u603B", campaign: "\u8BA1\u5212\u6570\u636E" };
function matches5(url) {
  try {
    const u = new URL(url);
    return u.origin === "https://one.alimama.com" && u.pathname === "/index.html" && u.hash.split("?")[0] === "#!/manage/content" && [null, "onebpUnion"].includes(new URLSearchParams(u.hash.split("?")[1]).get("bizCode")) && !u.username && !u.password;
  } catch {
    return false;
  }
}
function requiresPageProbe(url) {
  return matches5(url) && !new URLSearchParams(new URL(url).hash.split("?")[1]).has("bizCode");
}
var canonical5 = (v) => JSON.stringify(v, (_k, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x);
function hash4(v) {
  let h = 0xcbf29ce484222325n;
  for (const b of new TextEncoder().encode(canonical5(v))) h = BigInt.asUintN(64, (h ^ BigInt(b)) * 0x100000001b3n);
  return h.toString(16);
}
var scope4 = (s) => canonical5([s.account, s.start, s.end, s.attributionKey]);
var period4 = (s) => `${s.start} \u81F3 ${s.end}`;
function listScope3(l) {
  const ignored = /* @__PURE__ */ new Set(["offset", "pageSize", "orderBy", "orderField", "adgroupRequired", "adzoneRequired", "queryRuleAuto"]);
  const filters = Object.fromEntries(Object.entries(l.filters).filter(([k, v]) => !ignored.has(k) && v != null && v !== "" && v !== "_replace_none" && (!Array.isArray(v) || v.length) && (k !== "searchKey" || !!l.filters.searchValue)).map(([k, v]) => [k, Array.isArray(v) ? v.map(String).sort() : String(v)]));
  return canonical5([l.kind, filters, l.fields]);
}
function identity4(s, kind, list = s.list) {
  if (kind !== "summary" && list?.kind !== kind) throw Error("LIST_NOT_OBSERVED");
  return {
    targetKey: `wxt:union-manage:${hash4(scope4(s))}`,
    resourceKind: `wxt.union-manage.${kind}`,
    cacheDateBucket: false,
    sourceIdentity: hash4([scope4(s), kind, kind === "summary" ? [s.metrics.map((m) => m.code), s.comparison, s.comparisonDates] : listScope3(list)])
  };
}
function validateScope3(s) {
  if (s.status !== "ready" || !s.account || !/^\d{4}-\d{2}-\d{2}$/.test(s.start) || !/^\d{4}-\d{2}-\d{2}$/.test(s.end) || s.start > s.end || !s.attributionKey) throw Error("SCOPE_NOT_READY");
}
function validateList3(l) {
  if (!["ready", "empty"].includes(l.status) || !Number.isInteger(l.total) || l.total < 0 || !Number.isInteger(l.offset) || l.offset < 0 || !Number.isInteger(l.size) || l.size <= 0 || !l.columns.length) throw Error("LIST_NOT_READY");
  if (l.rows.length !== Math.min(l.size, Math.max(0, l.total - l.offset)) || l.rows.some((r) => !r.id || r.cells.length !== l.columns.length)) throw Error("LIST_INCOMPLETE");
}
var cell3 = (x) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\|/g, "&#124;").replace(/\r?\n/g, "<br>");
function summaryMarkdown4(s) {
  validateScope3(s);
  if (s.pageLoading || s.summary.status !== "ready" || !s.metrics.length) throw Error(s.summary.status === "empty" ? "NO_DATA" : "SUMMARY_NOT_READY");
  const header = ["\u6307\u6807", "\u5F53\u524D\u503C", ...s.comparison ? [`${s.comparisonLabel}\u6570\u503C`, `${s.comparisonLabel}\u53D8\u5316\u7387`] : []];
  const row = (cells) => `| ${cells.map(cell3).join(" | ")} |`;
  return [
    "# \u5185\u5BB9\u8425\u9500 > \u77ED\u76F4\u8054\u52A8 \xB7 \u6570\u636E\u6C47\u603B",
    "",
    `\u5E97\u94FA\uFF1A${cell3(s.shopName)}`,
    "",
    `\u5468\u671F\uFF1A${period4(s)}`,
    "",
    `\u7EDF\u8BA1\u53E3\u5F84\uFF1A${cell3(s.attribution)}`,
    ...s.comparison ? ["", `\u5BF9\u6BD4\u5468\u671F\uFF1A${s.comparisonDates.join("\u3001")}`] : [],
    "",
    row(header),
    row(header.map(() => "---")),
    ...s.metrics.map((m) => row([m.name, m.value, ...s.comparison ? [m.comparison, m.change] : []])),
    ""
  ].join("\n");
}
function reportTable3(s, list) {
  validateScope3(s);
  if (s.pageLoading) throw Error("PAGE_LOADING");
  validateList3({ ...list, offset: 0, size: Math.max(list.total, 1) });
  if (!list.rows.length) throw Error("NO_DATA");
  const rows = [["\u5185\u5BB9\u8425\u9500 > \u77ED\u76F4\u8054\u52A8", LABELS3.campaign], ["\u5E97\u94FA", s.shopName], ["\u6570\u636E\u5468\u671F", period4(s)], ["\u7EDF\u8BA1\u53E3\u5F84", s.attribution], ["\u7B5B\u9009\u6761\u4EF6", list.filterLabels.join("\uFF1B") || "\u5168\u90E8"], ["\u8BB0\u5F55\u6570", String(list.total)], [], list.columns, ...list.rows.map((r) => r.cells)];
  const width = Math.max(...rows.map((r) => r.length));
  return { fileName: `\u77ED\u76F4\u8054\u52A8_\u8BA1\u5212\u6570\u636E_${s.start}_${s.end}.csv`, columns: Array.from({ length: width }, (_, i) => ({ key: String(i), header: "", format: "text" })), rows: rows.map((r) => Object.fromEntries(Array.from({ length: width }, (_, i) => [String(i), r[i] ?? ""]))) };
}

// packages/tx/wxt/union-manage/probe.ts
function readUnion() {
  const s = { status: "unavailable", documentKey: String(performance.timeOrigin), account: "", shopName: "", start: "", end: "", attribution: "", attributionKey: "", pageLoading: true, comparison: false, comparisonDates: [], comparisonLabel: "", metrics: [], summary: { status: "loading" } };
  if (location.origin !== "https://one.alimama.com" || location.hash.split("?")[0] !== "#!/manage/content" || ![null, "onebpUnion"].includes(new URLSearchParams(location.hash.split("?")[1]).get("bizCode"))) return s;
  const clean = (x) => String(x ?? "").replace(/[\ue000-\uf8ff]/g, "").replace(/\s+/g, " ").trim();
  const value = (x) => {
    const t = clean(x);
    return /^[-—–]$/.test(t) ? "" : t;
  };
  const find = (path, parent = document) => Array.from(parent.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === path);
  const state = (e) => Object.values(e?.vframe ?? {}).find((v) => v?.updater?.get)?.updater.get();
  const rootEl = find("onebp/views/pages/manage/content"), root = state(rootEl), params = root?.params;
  if (params?.bizCode !== "onebpUnion") return s;
  if (!params?.startTime || !params.endTime || !root?.user?.meta?.memberId) {
    s.status = "loading";
    return s;
  }
  s.account = String(root.user.meta.memberId);
  s.shopName = clean(root.user.meta.nickName).split(/[:：]/, 1)[0];
  s.start = params.startTime;
  s.end = params.endTime;
  s.attribution = clean(root.reportFilters?.tip);
  s.attributionKey = JSON.stringify([params.bizCode, params.effectEqual ?? null, params.unifyType ?? null, s.attribution]);
  s.status = "ready";
  s.pageLoading = Array.from(document.querySelectorAll("[data-loading-owner]")).some((e) => {
    const owner = e.getAttribute("data-loading-owner"), style = getComputedStyle(e);
    return owner && (owner === rootEl?.id || !!rootEl?.querySelector(`[id="${owner}"]`)) && style.display !== "none" && style.visibility !== "hidden" && style.opacity !== "0";
  });
  const samePeriod = (p) => p?.startTime === s.start && p?.endTime === s.end;
  const fieldsEl = find("onebp/views/pages/manage/common/fields", rootEl), f = state(fieldsEl);
  const chartEl = find("cross-template/views/pages/report/number-chart", fieldsEl) ?? find("cross-template/views/pages/report/number-field", fieldsEl), c = state(chartEl);
  const fixed2 = (n, digits) => {
    const text2 = n.toFixed(digits);
    return Number(text2) === 0 ? 0 .toFixed(digits) : text2;
  };
  const format = (field, raw, displayed) => {
    const visible = value(displayed);
    if (!visible || raw == null || raw === "") return "";
    if (typeof raw === "number" && Number.isFinite(raw)) {
      if (/点击.*(?:花费|成本)|平均点击单价/.test(field?.name ?? "")) return fixed2(raw, 4);
      if (field?.properties?.formater === "formatPer") return `${fixed2(raw * 100, 2)}%`;
      if (field?.properties?.formater === "formatFloat") return fixed2(raw, 2);
      if (field?.properties?.formater === "formatInt") return String(raw);
    }
    return visible;
  };
  const percent = (x) => {
    const t = value(x);
    return /^[+-]?\d+(?:\.\d+)?%$/.test(t) ? `${t.startsWith("+") && Number(fixed2(Number(t.slice(0, -1)), 2)) > 0 ? "+" : ""}${fixed2(Number(t.slice(0, -1)), 2)}%` : t;
  };
  if (c && f && Array.isArray(f.list) && f.sum != null && samePeriod(c.params) && samePeriod(f.parentParams) && c.params.bizCode === params.bizCode) {
    s.comparison = c.vs === true;
    s.comparisonLabel = s.comparison ? clean(c.fields?.[0]?.properties?.vs) : "";
    s.comparisonDates = s.comparison ? (c.thedateList ?? []).filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && d !== s.start) : [];
    const metrics = Array.from(chartEl.querySelectorAll('[mx-view^="magix-ports/gallery/mx-number/item?"]'));
    s.metrics = metrics.map((e) => {
      const item = state(e)?.item, parts = Array.from(e.children), field = c.fields?.find((x) => x.code === item?.code);
      return { code: String(item?.code ?? ""), name: clean(item?.text || item?.name), value: format(field, field?.nums?.[0], parts[0]?.lastElementChild?.textContent), comparison: s.comparison ? format(field, field?.nums?.[1], parts[1]?.lastElementChild?.textContent) : "", change: s.comparison ? percent(parts[2]?.lastElementChild?.textContent) : "" };
    });
    const codes = (c.fields ?? []).map((x) => String(x.code));
    if (codes.length && JSON.stringify(codes) === JSON.stringify(s.metrics.map((m) => m.code)) && (!s.comparison || s.comparisonLabel && s.comparisonDates.length)) {
      s.summary.status = s.metrics.some((m) => m.value !== "") ? "ready" : f.list.length ? "unavailable" : "empty";
    }
  }
  const kind = params.tab === "campaign" ? "campaign" : null;
  if (!kind) return s;
  const listEl = find("onebp/views/pages/manage/union/campaign-list", rootEl), l = state(listEl);
  if (!l || !listEl) return s;
  const ths = Array.from(listEl.querySelectorAll("thead th")).slice(1), rawList = Array.isArray(l.list) ? l.list : [];
  const dataRows = Array.from(listEl.querySelectorAll("tbody tr")).filter((tr) => tr.querySelector('input[type="checkbox"]'));
  const fields = l.selectedTdList ?? [];
  const fieldFor = (h) => fields.find((x) => x.code === h.getAttribute("mx-stickytable-drag"));
  const entityColumns = ["\u8BA1\u5212\u540D", "\u8BA1\u5212ID", "\u63A8\u5E7F\u6807\u7B7E"];
  const columns2 = ths.flatMap((h, i) => {
    const field = fieldFor(h);
    if (i === 0) return ["\u72B6\u6001"];
    if (i === 1) return entityColumns;
    if (field?.code === "display_id") return [];
    if (field?.code === "display_launch_time") return ["\u6295\u653E\u65E5\u671F\u8D77", "\u6295\u653E\u65E5\u671F\u6B62"];
    if (field?.code === "display_dmc") return ["\u9884\u7B97", "\u9884\u7B97\u7C7B\u578B"];
    return [clean(field?.nameFn || field?.name || h.textContent).replace(/点击降序|点击升序/g, "").trim()];
  });
  const records = dataRows.map((tr, index) => {
    const raw = rawList[index], id2 = String(raw?.campaignId ?? "");
    const domId = tr.querySelector('input[type="checkbox"]')?.value;
    const st = state(find("magix-ports/gallery/mx-status/index", tr));
    const status = clean(st?.info?.text || st?.cur?.text || st?.list?.find((x) => x.value === st.selected)?.text);
    const tag = value(find("onebp/views/pages/manage/common/tag", tr)?.innerText);
    const entities = [value(raw?.campaignName), id2, tag];
    const cells = Array.from(tr.cells).slice(1).flatMap((td, i) => {
      if (i === 0) return [status];
      if (i === 1) return entities;
      const field = fieldFor(ths[i]), code = field?.code;
      if (code === "display_id") return [];
      if (code === "display_launch_time") return [value(raw?.startTimeFn), value(raw?.endTimeFn)];
      if (code === "display_dmc") return [value(raw?.dmcTypeValueFn), value(raw?.dmcTypeNameFn)];
      if (code && !code.startsWith("display_")) return [format(field, raw?.reportInfo?.[code], td.innerText)];
      let text2 = td.innerText;
      td.querySelectorAll('button,input,[mx-view^="magix-ports/gallery/mx-alink/"]').forEach((e) => {
        const action = e.innerText;
        if (action) text2 = text2.replace(action, "");
      });
      return [value(text2)];
    });
    return { id: id2 === domId ? id2 : "", cells };
  });
  const { offset, pageSize, ...filters } = l.params ?? {};
  const filterLabels = Object.keys(l.filterNames ?? {}).flatMap((k) => {
    if (["queryRuleAuto", "adgroupRequired", "adzoneRequired"].includes(k)) return [];
    const v = filters[k];
    if (v == null || v === "_replace_none" || v === "" || Array.isArray(v) && !v.length) return [];
    const names = (Array.isArray(v) ? v : String(v).split(",")).map((x) => l.filterCodeNames?.[k]?.[String(x)]).filter(Boolean);
    return names.length ? [`${clean(l.filterNames[k])}\uFF1A${names.join("\u3001")}`] : [];
  });
  if (filters.searchValue) filterLabels.push(`${clean(l.searchList?.find((x) => x.code === filters.searchKey)?.name || "\u641C\u7D22")}\uFF1A${clean(filters.searchValue)}`);
  const sortLabel = fields.find((x) => x.code === filters.orderField)?.name;
  if (sortLabel) filterLabels.push(`\u6392\u5E8F\uFF1A${clean(sortLabel)}${filters.orderBy === "asc" ? "\u5347\u5E8F" : "\u964D\u5E8F"}`);
  const pagination = state(Array.from(listEl.querySelectorAll('[mx-view^="magix-ports/gallery/mx-pagination/index"]')).find((e) => e.vframe?.pId === listEl.id));
  const condition = l.submitParams?.rptQuery?.conditionList?.[0];
  const rowConditions = rawList.every((r) => (r.reportInfoList ?? []).every((x) => samePeriod(x.condition)) && (!r.reportInfo?.condition || samePeriod(r.reportInfo.condition)));
  const cacheKey = Symbol.for("dabi.wxt.union.readiness");
  const host = window;
  const observed = host[cacheKey] ?? (host[cacheKey] = /* @__PURE__ */ new WeakMap());
  const previous = observed.get(listEl);
  const rowToken = l.modelData?.list;
  const completion = l.entityList;
  const extension = root.tabMap?.[kind]?.subComponentList?.find((x) => x.code === "entityExtData")?.properties;
  const extensionReady = !extension?.bizCode || !extension?.cubeModuleId || l.entityExtDataMap != null;
  let pending = previous?.pending ?? false;
  if (previous && (previous.rows !== rowToken || previous.period !== `${s.start}/${s.end}`)) pending = previous.completion === completion;
  if (previous && previous.completion !== completion) pending = false;
  observed.set(listEl, { rows: rowToken, period: `${s.start}/${s.end}`, completion, pending, loading: s.pageLoading });
  const extrasReady = !rawList.length || !pending && extensionReady && Object.hasOwn(l, "entityExtDataMap") && Array.isArray(l.entityList) && l.entityList.length === rawList.length && l.entityList.every((r, i) => String(r.campaignId) === String(rawList[i].campaignId)) && l.faultDataMap != null;
  const ready2 = !s.pageLoading && extrasReady && Array.isArray(l.modelData?.list) && l.modelData.count === l.count && samePeriod(l.parentParams) && l.parentParams.tab === kind && (samePeriod(condition) && l.submitParams.offset === offset && l.submitParams.pageSize === pageSize) && pagination?.size === pageSize && (pagination.page - 1) * pageSize === offset && pagination.total === l.count && rawList.length === records.length && records.every((r) => r.id && r.cells.length === columns2.length && r.cells[0] && r.cells[1]) && rowConditions;
  s.list = { kind, status: ready2 ? l.count === 0 ? "empty" : "ready" : "loading", offset, size: pageSize, total: l.count, filters, filterLabels, fields: fields.map((x) => x.code), columns: columns2, rows: records, sizes: l.pageSizes ?? [] };
  return s;
}
var PROBE4 = `(${readUnion.toString()})()`;
function operateUnion(operation, target) {
  const els = (root, selector) => Array.from(root.querySelectorAll(selector));
  let element;
  if (operation === "size") element = els(document, "[mx-click]").find((e) => e.textContent?.trim() === `${target}\u6761/\u9875` && e.getClientRects().length > 0);
  else {
    const root = document.querySelector('[mx-view^="onebp/views/pages/manage/union/campaign-list"]');
    const p = root && els(root, '[mx-view^="magix-ports/gallery/mx-pagination/index"]').find((e) => e.vframe?.pId === root.id);
    if (!p) return false;
    if (operation === "size-open") element = p.querySelector(".mx-trigger");
    else {
      element = els(p, "a[mx-click]").find((e) => e.textContent?.trim() === target);
      if (!element) {
        const input = p.querySelector("input");
        if (!input) return false;
        input.value = target;
        input.dispatchEvent(new Event("change", { bubbles: true }));
        element = els(p, "button").find((e) => e.textContent?.trim() === "\u8DF3\u8F6C");
      }
    }
  }
  if (!element || element.getAttribute("aria-disabled") === "true") return false;
  element.click();
  return true;
}
var operationScript3 = (op, target = "") => `(${operateUnion.toString()})(${JSON.stringify(op)},${JSON.stringify(target)})`;
function readUnionOpening() {
  if (location.origin !== "https://one.alimama.com" || location.pathname !== "/index.html" || location.hash.split("?")[0] !== "#!/manage/content") return { openable: false };
  const biz = new URLSearchParams(location.hash.split("?")[1]).get("bizCode");
  if (biz !== null && biz !== "onebpUnion") return { openable: false };
  const element = Array.from(document.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === "onebp/views/pages/manage/content");
  const root = Object.values(element?.vframe ?? {}).find((v) => v?.updater?.get)?.updater.get();
  const actual = root?.params?.bizCode;
  return actual == null ? { openable: false, retry: true } : { openable: actual === "onebpUnion" };
}
var OPENING_PROBE = `(${readUnionOpening.toString()})()`;

// packages/tx/wxt/union-manage/actions.ts
var ACTION4 = "wxt.union-manage.export";
var CANCEL4 = "wxt.union-manage.cancel";
var INITIAL_PROGRESS3 = 8;
var active4 = /* @__PURE__ */ new Map();
var busy3 = (tab) => active4.has(tab);
var randomWait3 = () => 5e3 + Math.floor(Math.random() * 3001);
var pause4 = (ms, signal) => new Promise((resolve, reject) => {
  signal.throwIfAborted();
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
function assertScope3(initial, current2) {
  validateScope3(current2);
  if (scope4(current2) !== scope4(initial) || current2.documentKey !== initial.documentKey) throw Error("ACTION_CANCELLED");
}
var applied3 = (l) => canonical5([listScope3(l), l.filters.orderField, l.filters.orderBy, l.columns]);
async function prepareList3(initial, kind, io, expected) {
  const read10 = async () => {
    const s = await io.read();
    assertScope3(initial, s);
    return s;
  };
  let current2 = await read10();
  if (current2.list?.kind !== kind) throw Error("LIST_NOT_READY");
  let previous = "";
  for (let n = 0; n < 60; n++) {
    current2 = await read10();
    const l = current2.list;
    if (!current2.pageLoading && l?.kind === kind && ["ready", "empty"].includes(l.status)) {
      validateList3(l);
      if (expected && listScope3(expected) !== listScope3(l)) throw Error("CONDITIONS_CHANGED");
      const key = canonical5(l);
      if (key === previous) return current2;
      previous = key;
    } else previous = "";
    await io.wait(500);
  }
  throw Error("LIST_LOAD_TIMEOUT");
}
async function collectList3(initial, kind, io) {
  let current2 = initial;
  if (current2.pageLoading || current2.list?.kind !== kind) throw Error("LIST_NOT_READY");
  validateList3(current2.list);
  const baseline = current2.list;
  if (!baseline.total) throw Error("NO_DATA");
  const read10 = async () => {
    const s = await io.read();
    assertScope3(initial, s);
    if (!s.list || s.list.kind !== kind || applied3(s.list) !== applied3(baseline) || s.list.total !== baseline.total) throw Error("ACTION_CANCELLED");
    return s;
  };
  const ready2 = async (offset, size2) => {
    let previous = "";
    for (let n = 0; n < 60; n++) {
      await io.wait(500);
      const s = await read10(), l = s.list;
      if (!s.pageLoading && l.offset === offset && l.size === size2 && l.status === "ready") {
        validateList3(l);
        const key = canonical5(l);
        if (key === previous) {
          current2 = s;
          return;
        }
        previous = key;
      } else previous = "";
    }
    throw Error("LIST_LOAD_TIMEOUT");
  };
  const navigate = async (op, target = "") => {
    if (!await io.operate(op, target)) throw Error("CONTROL_UNAVAILABLE");
  };
  const maximum = Math.max(baseline.size, ...baseline.sizes.filter((n) => Number.isInteger(n) && n > 0));
  if (baseline.total > baseline.size && baseline.size !== maximum) {
    await io.wait(randomWait3());
    const before = await read10();
    if (before.pageLoading) throw Error("PAGE_LOADING");
    await navigate("size-open");
    await io.wait(400);
    await read10();
    await navigate("size", String(maximum));
    await ready2(0, maximum);
  }
  const size = current2.list.size, all = [], visitedOffsets = /* @__PURE__ */ new Set(), pages = Math.ceil(baseline.total / size);
  for (let page = 1; page <= pages; page++) {
    const offset = (page - 1) * size;
    if (current2.list.offset !== offset) {
      await io.wait(randomWait3());
      const before = await read10();
      if (before.pageLoading) throw Error("PAGE_LOADING");
      await navigate("page", String(page));
      await ready2(offset, size);
    }
    current2 = await read10();
    const l = current2.list;
    if (current2.pageLoading) throw Error("PAGE_LOADING");
    validateList3(l);
    if (l.offset !== offset || l.size !== size || visitedOffsets.has(offset)) throw Error("LIST_PAGE_CHANGED");
    visitedOffsets.add(offset);
    all.push(...l.rows);
    (0, import_plugins7.updateActionStatus)({ phase: "running", progress: INITIAL_PROGRESS3 + Math.floor(page / pages * (88 - INITIAL_PROGRESS3)), message: `\u6B63\u5728\u6574\u7406${LABELS3[kind]}\uFF1A\u7B2C ${page}/${pages} \u9875\uFF0C\u5171 ${all.length}/${baseline.total} \u6761` });
  }
  if (all.length !== baseline.total) throw Error("LIST_INCOMPLETE");
  return { snapshot: current2, list: { ...baseline, offset: 0, size: Math.max(all.length, 1), rows: all, status: "ready" } };
}
var runAction3 = async (context) => {
  const runId = `wxt-union-manage-${Date.now()}`;
  if (context.capability === CANCEL4) {
    active4.get(context.tabId)?.abort();
    return { status: "done", runId, message: "\u5BFC\u51FA\u5DF2\u505C\u6B62\u3002" };
  }
  if (active4.has(context.tabId)) return { status: "error", runId, message: "\u6B63\u5728\u6574\u7406\u62A5\u8868\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  const controller = new AbortController();
  active4.set(context.tabId, controller);
  const { signal } = controller;
  try {
    const { kind, snapshot, expected } = context.payload;
    if (!Object.hasOwn(LABELS3, kind) || context.capability !== ACTION4) throw Error("INVALID_ACTION");
    (0, import_plugins7.updateActionStatus)({ phase: "running", progress: INITIAL_PROGRESS3, message: `\u6B63\u5728\u51C6\u5907${LABELS3[kind]}` });
    validateScope3(snapshot);
    const io = { read: async () => {
      signal.throwIfAborted();
      return await (0, import_plugins7.evalPage)(PROBE4);
    }, operate: async (op, value) => {
      signal.throwIfAborted();
      return await import_plugins7.browser.eval(operationScript3(op, value)) === true;
    }, wait: (ms) => pause4(ms, signal) };
    let current2 = await io.read();
    assertScope3(snapshot, current2);
    if (current2.pageLoading) throw Error("PAGE_LOADING");
    if (kind === "summary") {
      if (canonical5(identity4(current2, kind)) !== canonical5(identity4(snapshot, kind))) throw Error("CONDITIONS_CHANGED");
      summaryMarkdown4(current2);
    } else current2 = await prepareList3(snapshot, kind, io, expected);
    let list = kind === "summary" ? void 0 : current2.list;
    const key = identity4(current2, kind, list), cached = import_plugins7.resourceCache.get(key);
    let files = cached.phase === "ready" && cached.fileId && cached.outputPath && cached.metadata?.complete === true ? [{ path: cached.outputPath, fileId: cached.fileId }] : [];
    if (!files.length) {
      if (kind !== "summary") {
        const result = await collectList3(current2, kind, io);
        current2 = result.snapshot;
        list = result.list;
      }
      const latest = await io.read();
      assertScope3(snapshot, latest);
      if (latest.pageLoading || canonical5(identity4(latest, kind)) !== canonical5(key)) throw Error("ACTION_CANCELLED");
      if (kind !== "summary" && (latest.list?.status !== "ready" || applied3(latest.list) !== applied3(current2.list) || canonical5(latest.list.rows) !== canonical5(current2.list.rows))) throw Error("REPORT_CHANGED");
      if (kind === "summary" && canonical5([latest.metrics, latest.summary]) !== canonical5([current2.metrics, current2.summary])) throw Error("REPORT_CHANGED");
      signal.throwIfAborted();
      (0, import_plugins7.updateActionStatus)({ phase: "running", progress: 94, message: `\u6B63\u5728\u4FDD\u5B58${LABELS3[kind]}` });
      const path = reportDirectory(current2.shopName, "\u77ED\u76F4\u8054\u52A8");
      const saved = await import_plugins7.resourceCache.run(key, () => kind === "summary" ? (0, import_plugins7.saveMarkdown)({ path, fileName: `\u77ED\u76F4\u8054\u52A8_\u6570\u636E\u6C47\u603B_${current2.start}_${current2.end}.md`, markdown: summaryMarkdown4(current2), resourceCacheMetadata: { complete: true } }) : (0, import_plugins7.saveCSV)({ path, tables: [reportTable3(current2, list)], resourceCacheMetadata: { complete: true, records: list.rows.length } }));
      if (!saved.ok || saved.saved.length !== 1 || !saved.saved[0].fileId) throw Error("SAVE_FAILED");
      files = saved.saved;
    }
    signal.throwIfAborted();
    return { status: "done", runId, message: `${LABELS3[kind]}\u5DF2\u4FDD\u5B58\u3002`, count: 1, collectedCount: kind === "summary" ? current2.metrics.length : list.total, outputFiles: files.map((f) => f.path), fileIds: files.map((f) => f.fileId), context: { summary: `${LABELS3[kind]}\uFF1B${current2.start} \u81F3 ${current2.end}\uFF1B${kind === "summary" ? "\u6838\u5FC3\u6307\u6807\u6C47\u603B" : list.filterLabels.join("\uFF1B") || "\u5168\u90E8\u8BB0\u5F55"}\u3002` } };
  } catch (error) {
    const code = error instanceof Error ? error.message : String(error), cancelled = signal.aborted || code === "ACTION_CANCELLED";
    import_plugins7.logger.debug("Union management export failed", { code });
    return { status: "error", runId, errorCode: cancelled ? "ACTION_CANCELLED" : "WXT_UNION_EXPORT_FAILED", message: cancelled ? "\u5BFC\u51FA\u5DF2\u505C\u6B62\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u6761\u4EF6\u91CD\u65B0\u64CD\u4F5C\u3002" : code === "NO_DATA" ? "\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u6570\u636E\u3002" : code === "CONDITIONS_CHANGED" ? "\u9875\u9762\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u786E\u8BA4\u5F53\u524D\u7B5B\u9009\u540E\u91CD\u65B0\u5BFC\u51FA\u3002" : "\u62A5\u8868\u6682\u672A\u5B8C\u6574\u4FDD\u5B58\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u6570\u636E\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002" };
  } finally {
    active4.delete(context.tabId);
  }
};

// packages/tx/wxt/union-manage/index.ts
var views3 = /* @__PURE__ */ new Map();
var prompts2 = {
  summary: { label: "\u5206\u6790\u77ED\u76F4\u8054\u52A8\u6548\u679C", text: "\u5206\u6790\u8FD9\u4EFD\u77ED\u76F4\u8054\u52A8\u6548\u679C\u6C47\u603B" },
  campaign: { label: "\u5206\u6790\u77ED\u76F4\u8054\u52A8\u8BA1\u5212", text: "\u5206\u6790\u8FD9\u4EFD\u77ED\u76F4\u8054\u52A8\u8BA1\u5212\u6570\u636E" }
};
function buildResult3(c, s, old) {
  const same = old && scope4(old.snapshot) === scope4(s);
  const lists = same ? { ...old.lists } : {}, scopes = same ? { ...old.scopes } : {};
  if (s.list && ["ready", "empty"].includes(s.list.status)) {
    lists[s.list.kind] = s.list;
    scopes[s.list.kind] = s.list;
  }
  const kinds = Object.keys(LABELS3), key = `wxt:union-manage:${hash4(scope4(s))}`;
  const resources = kinds.map((kind) => {
    const expected = kind === "summary" ? void 0 : scopes[kind], list = kind === "summary" ? void 0 : lists[kind];
    const cache = kind === "summary" || expected ? identity4(s, kind, expected) : null;
    const unavailable2 = kind === "summary" && s.summary.status !== "ready";
    const block = kind !== "summary" && (s.list?.kind !== kind || !list || list.total > list.size || list.offset > 0);
    return {
      id: `${key}:${kind}:${cache?.sourceIdentity ?? "pending"}`,
      title: LABELS3[kind],
      type: kind === "summary" ? "document" : "data-table",
      previewable: true,
      actions: [{ id: "download", type: "download", capability: ACTION4, label: "\u5BFC\u51FA", defaultState: unavailable2 ? "disabled" : "ready", tooltip: unavailable2 ? s.summary.status === "empty" ? "\u5F53\u524D\u5468\u671F\u6682\u65E0\u6C47\u603B\u6570\u636E" : "\u6C47\u603B\u6682\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u67E5\u770B" : `\u70B9\u51FB\u5BFC\u51FA${LABELS3[kind]}`, payload: { kind, snapshot: s, expected }, metadata: {
        initialProgress: INITIAL_PROGRESS3,
        blockInteraction: block,
        cancelOnDeactivate: true,
        cancelCapability: CANCEL4,
        cancelActionId: "cancel-union-export",
        silentCancelErrorCodes: "ACTION_CANCELLED",
        runningMessage: `\u6B63\u5728\u51C6\u5907${LABELS3[kind]}`,
        runningLabel: "\u5BFC\u51FA\u4E2D",
        doneLabel: "\u9884\u89C8",
        doneTooltip: "\u5DF2\u5BFC\u51FA\uFF0C\u70B9\u51FB\u9884\u89C8",
        errorLabel: "\u91CD\u8BD5",
        ...cache ? { cacheResourceKind: cache.resourceKind, cacheSourceIdentity: cache.sourceIdentity, cacheDateBucket: false, cacheLabel: LABELS3[kind] } : {}
      } }],
      metadata: { cardActionId: "download", doneAction: "preview" }
    };
  });
  const opening = same ? old.opening : [
    `**\u5185\u5BB9\u8425\u9500 > \u77ED\u76F4\u8054\u52A8**

\u5E97\u94FA\uFF1A**${s.shopName}**

\u5468\u671F\uFF1A${period4(s)}`,
    "\u7528 @\u6570\u636E\u6C47\u603B \u67E5\u770B\u6838\u5FC3\u6307\u6807\u548C\u5B9E\u9645\u5BF9\u6BD4\uFF0C\u7528 @\u8BA1\u5212\u6570\u636E \u6BD4\u8F83\u8BA1\u5212\u8868\u73B0\uFF0C\u627E\u5230\u9700\u8981\u5173\u6CE8\u7684\u6295\u653E\u95EE\u9898\u3002"
  ].filter(Boolean).join("\n\n");
  const suggestions = ["summary", "campaign"].map((kind) => {
    const r = resources[kinds.indexOf(kind)];
    return { id: `analyze-${kind}`, label: prompts2[kind].label, prompt: `${prompts2[kind].text} @${r.title}`, requiredResources: [{ resourceId: r.id, actionId: "download" }] };
  });
  const result = { data: s, viewModel: {
    schemaVersion: 1,
    site: "generic",
    platform: "taobao-family",
    module: "wxt-union-manage",
    pageType: "seller-admin",
    identity: { key, stableKey: key, sourceUrl: c.url, sourceTitle: "\u4E07\u76F8\u53F0 \xB7 \u77ED\u76F4\u8054\u52A8", entityType: "report", entityId: "union-manage" },
    scope: { entityKey: key, cacheKey: key },
    refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    card: { title: "\u4E07\u76F8\u53F0 > \u8425\u9500\u63D2\u4EF6", info: { title: "\u5185\u5BB9\u8425\u9500 > \u77ED\u76F4\u8054\u52A8", tags: [s.shopName, period4(s)].filter(Boolean) }, sections: [{ kind: "resources", id: "union-exports", title: "\u5BFC\u51FA\u62A5\u8868", resourceIds: resources.map((r) => r.id) }] },
    resources,
    references: resources.map((r) => ({ token: `@${r.title}`, label: r.title, resourceId: r.id, bindToResource: true, onPrepareError: "stop" })),
    suggestions,
    interaction: { composerEnabled: true },
    message: opening
  } };
  return { snapshot: s, lists, scopes, opening, result };
}
async function read3(c) {
  if (!matches5(c.url)) return null;
  const s = await c.eval(PROBE4);
  try {
    validateScope3(s);
  } catch {
    return null;
  }
  const tab = String(c.tabId ?? c.pageIdentity), old = views3.get(tab);
  if (busy3(c.tabId ?? null) && old && scope4(old.snapshot) === scope4(s)) return old.result;
  if (s.pageLoading || s.summary.status === "loading" || !s.metrics.length || !s.list || !["ready", "empty"].includes(s.list.status)) return null;
  const latest = await c.eval(PROBE4);
  if (latest.documentKey !== s.documentKey || scope4(latest) !== scope4(s) || latest.pageLoading || latest.summary.status === "loading" || !latest.list || !["ready", "empty"].includes(latest.list.status)) return null;
  const result = buildResult3(c, latest, old?.snapshot.documentKey === latest.documentKey ? old : void 0);
  views3.set(tab, result);
  if (views3.size > 30) views3.delete(views3.keys().next().value);
  return result.result;
}
async function extract4(c) {
  try {
    while (matches5(c.url)) {
      const result = await read3(c);
      if (result) return result;
      await c.sleep(1500);
      if (!matches5(String(await c.eval("location.href")))) return null;
    }
  } catch {
    return null;
  }
  return null;
}
var unionManagePage = { id: "wxt:union-manage", match: (c) => matches5(c.url) && (!requiresPageProbe(c.url) || c.pageProbePassed === true), extract: extract4, actions: { [ACTION4]: runAction3, [CANCEL4]: runAction3 }, observations: (c) => matches5(c.url) ? [{ id: "union-state", mode: "poll", lifecycle: "page", intervalMs: 1500, runImmediately: true }] : [], observe: (c) => c.event.mode === "poll" ? read3(c) : Promise.resolve(null) };

// packages/tx/wxt/shop-manage/actions.ts
var import_plugins8 = require("@dabi/plugins");

// packages/tx/wxt/shop-manage/model.ts
var LABELS4 = { trend: "\u5E97\u94FA\u76F4\u8FBE\u6C47\u603B\u6570\u636E", campaign: "\u8BA1\u5212\u6570\u636E", creative: "\u521B\u610F\u6570\u636E" };
function matches6(url) {
  try {
    const u = new URL(url);
    return u.origin === "https://one.alimama.com" && u.pathname === "/index.html" && u.hash.split("?")[0] === "#!/manage/shop" && !u.username && !u.password;
  } catch {
    return false;
  }
}
var canonical6 = (v) => JSON.stringify(v, (_k, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x);
function hash5(v) {
  let h = 0xcbf29ce484222325n;
  for (const b of new TextEncoder().encode(canonical6(v))) h = BigInt.asUintN(64, (h ^ BigInt(b)) * 0x100000001b3n);
  return h.toString(16);
}
var scope5 = (s) => canonical6([s.account, s.start, s.end, s.attributionKey]);
var period5 = (s) => `${s.start} \u81F3 ${s.end}`;
function listScope4(l) {
  const ignored = /* @__PURE__ */ new Set(["offset", "pageSize", "orderBy", "orderField", "adgroupRequired", "adzoneRequired", "queryRuleAuto"]);
  const filters = Object.fromEntries(Object.entries(l.filters).filter(([k, v]) => !ignored.has(k) && v != null && v !== "" && v !== "_replace_none" && (!Array.isArray(v) || v.length) && (k !== "searchKey" || !!l.filters.searchValue)).map(([k, v]) => [k, Array.isArray(v) ? v.map(String).sort() : String(v)]));
  return canonical6([l.kind, filters, l.fields]);
}
function identity5(s, kind, list = s.list) {
  if (kind !== "trend" && list?.kind !== kind) throw Error("LIST_NOT_OBSERVED");
  return {
    targetKey: `wxt:shop-manage:${hash5(scope5(s))}`,
    resourceKind: `wxt.shop-manage.${kind}`,
    cacheDateBucket: false,
    sourceIdentity: hash5([scope5(s), kind, kind === "trend" ? [s.metrics.map((m) => m.code), s.comparison, s.comparisonDates] : listScope4(list)])
  };
}
function validateScope4(s) {
  if (s.status !== "ready" || !s.account || !/^\d{4}-\d{2}-\d{2}$/.test(s.start) || !/^\d{4}-\d{2}-\d{2}$/.test(s.end) || s.start > s.end || !s.attributionKey) throw Error("SCOPE_NOT_READY");
}
function validateList4(l) {
  if (!["ready", "empty"].includes(l.status) || !Number.isInteger(l.total) || l.total < 0 || !Number.isInteger(l.offset) || l.offset < 0 || !Number.isInteger(l.size) || l.size <= 0 || !l.columns.length) throw Error("LIST_NOT_READY");
  if (l.rows.length !== Math.min(l.size, Math.max(0, l.total - l.offset)) || l.rows.some((r) => !r.id || r.cells.length !== l.columns.length)) throw Error("LIST_INCOMPLETE");
}
function reportTable4(s, kind, list) {
  validateScope4(s);
  if (s.pageLoading) throw Error("PAGE_LOADING");
  const rows = [["\u5E97\u94FA\u76F4\u8FBE", LABELS4[kind]], ["\u5E97\u94FA", s.shopName], ["\u6570\u636E\u5468\u671F", period5(s)], ["\u7EDF\u8BA1\u53E3\u5F84", s.attribution]];
  if (kind === "trend") {
    if (s.trend.status === "empty") throw Error("NO_DATA");
    if (s.trend.status !== "ready" || !s.metrics.length || !s.trend.rows.length) throw Error("TREND_NOT_READY");
    if (s.comparison) rows.push(["\u5BF9\u6BD4\u5468\u671F", s.comparisonDates.join("\u3001")]);
    rows.push([], ["\u6C47\u603B\u6570\u636E"], ["\u6307\u6807", "\u5F53\u524D\u5468\u671F\u6570\u503C", ...s.comparison ? [`${s.comparisonLabel}\u6570\u503C`, `${s.comparisonLabel}\u53D8\u5316\u7387`] : []]);
    rows.push(...s.metrics.map((m) => [m.name, m.value, ...s.comparison ? [m.comparison, m.change] : []]));
    rows.push([], ["\u8D8B\u52BF\u660E\u7EC6"], s.trend.headers, ...s.trend.rows);
  } else {
    if (!list || list.kind !== kind) throw Error("LIST_NOT_READY");
    validateList4({ ...list, offset: 0, size: Math.max(list.total, 1) });
    if (!list.rows.length) throw Error("NO_DATA");
    rows.push(["\u7B5B\u9009\u6761\u4EF6", list.filterLabels.join("\uFF1B") || "\u5168\u90E8"], ["\u8BB0\u5F55\u6570", String(list.total)], [], list.columns, ...list.rows.map((r) => r.cells));
  }
  const width = Math.max(...rows.map((r) => r.length));
  return { fileName: `\u5E97\u94FA\u76F4\u8FBE_${LABELS4[kind]}_${s.start}_${s.end}.csv`, columns: Array.from({ length: width }, (_, i) => ({ key: String(i), header: "", format: "text" })), rows: rows.map((r) => Object.fromEntries(Array.from({ length: width }, (_, i) => [String(i), r[i] ?? ""]))) };
}

// packages/tx/wxt/shop-manage/probe.ts
function readShop() {
  const s = { status: "unavailable", documentKey: String(performance.timeOrigin), account: "", shopName: "", start: "", end: "", attribution: "", attributionKey: "", pageLoading: true, comparison: false, comparisonDates: [], comparisonLabel: "", metrics: [], trend: { status: "loading", headers: [], rows: [] } };
  if (location.origin !== "https://one.alimama.com" || location.hash.split("?")[0] !== "#!/manage/shop") return s;
  const clean = (x) => String(x ?? "").replace(/[\ue000-\uf8ff]/g, "").replace(/\s+/g, " ").trim();
  const value = (x) => {
    const t = clean(x);
    return /^[-—–]$/.test(t) ? "" : t;
  };
  const find = (path, parent = document) => Array.from(parent.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === path);
  const state = (e) => Object.values(e?.vframe ?? {}).find((v) => v?.updater?.get)?.updater.get();
  const rootEl = find("onebp/views/pages/manage/shop"), root = state(rootEl), params = root?.params;
  if (!params?.startTime || !params.endTime || !root?.user?.meta?.memberId) {
    s.status = "loading";
    return s;
  }
  s.account = String(root.user.meta.memberId);
  s.shopName = clean(root.user.meta.nickName).split(/[:：]/, 1)[0];
  s.start = params.startTime;
  s.end = params.endTime;
  s.attribution = clean(root.reportFilters?.tip);
  s.attributionKey = JSON.stringify([params.bizCode, params.effectEqual ?? null, params.unifyType ?? null, s.attribution]);
  s.status = "ready";
  s.pageLoading = Array.from(document.querySelectorAll("[data-loading-owner]")).some((e) => {
    const owner = e.getAttribute("data-loading-owner"), style = getComputedStyle(e);
    return owner && (owner === rootEl?.id || !!rootEl?.querySelector(`[id="${owner}"]`)) && style.display !== "none" && style.visibility !== "hidden" && style.opacity !== "0";
  });
  const samePeriod = (p) => p?.startTime === s.start && p?.endTime === s.end;
  const fieldsEl = find("onebp/views/pages/manage/common/fields", rootEl), f = state(fieldsEl);
  const chartEl = find("cross-template/views/pages/report/number-chart", fieldsEl) ?? find("cross-template/views/pages/report/number-field", fieldsEl), c = state(chartEl);
  const fixed2 = (n, digits) => {
    const text2 = n.toFixed(digits);
    return Number(text2) === 0 ? 0 .toFixed(digits) : text2;
  };
  const format = (field, raw, displayed) => {
    const visible = value(displayed);
    if (!visible || raw == null || raw === "") return "";
    if (typeof raw === "number" && Number.isFinite(raw)) {
      if (/点击.*(?:花费|成本)|平均点击单价/.test(field?.name ?? "")) return fixed2(raw, 4);
      if (field?.properties?.formater === "formatPer") return `${fixed2(raw * 100, 2)}%`;
      if (field?.properties?.formater === "formatFloat") return fixed2(raw, 2);
      if (field?.properties?.formater === "formatInt") return String(raw);
    }
    return visible;
  };
  const percent = (x) => {
    const t = value(x);
    return /^[+-]?\d+(?:\.\d+)?%$/.test(t) ? `${t.startsWith("+") && Number(fixed2(Number(t.slice(0, -1)), 2)) > 0 ? "+" : ""}${fixed2(Number(t.slice(0, -1)), 2)}%` : t;
  };
  const changeRate = (current2, previous2, displayed) => {
    const visible = percent(displayed);
    if (!visible || typeof current2 !== "number" || typeof previous2 !== "number" || !previous2) return visible;
    const rate = (current2 - previous2) / previous2 * 100;
    if (!Number.isFinite(rate)) return visible;
    const text2 = fixed2(rate, 2);
    return `${Number(text2) > 0 ? "+" : ""}${text2}%`;
  };
  if (c && f && Array.isArray(f.list) && f.sum != null && samePeriod(c.params) && samePeriod(f.parentParams) && c.params.bizCode === params.bizCode) {
    s.comparison = c.vs === true;
    s.comparisonLabel = s.comparison ? clean(c.fields?.[0]?.properties?.vs) : "";
    s.comparisonDates = s.comparison ? (c.thedateList ?? []).filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && d !== s.start) : [];
    const metrics = Array.from(chartEl.querySelectorAll('[mx-view^="magix-ports/gallery/mx-number/item?"]'));
    s.metrics = metrics.map((e) => {
      const item = state(e)?.item, parts = Array.from(e.children), field = c.fields?.find((x) => x.code === item?.code);
      return { code: String(item?.code ?? ""), name: clean(item?.text || item?.name), value: format(field, field?.nums?.[0], parts[0]?.lastElementChild?.textContent), comparison: s.comparison ? format(field, field?.nums?.[1], parts[1]?.lastElementChild?.textContent) : "", change: s.comparison ? changeRate(field?.nums?.[0], field?.nums?.[1], parts[2]?.lastElementChild?.textContent) : "" };
    });
    const table3 = chartEl.querySelector('table[id$="_copy_table"]') ?? chartEl.querySelector("table"), headers = Array.from(table3?.querySelectorAll("thead th") ?? []).map((e) => clean(e.textContent));
    const rows = Array.from(table3?.querySelectorAll("tbody tr") ?? []);
    const codes = (c.fields ?? []).map((x) => String(x.code));
    const valid = codes.length && JSON.stringify(codes) === JSON.stringify(s.metrics.map((m) => m.code)) && headers.length === codes.length + 1 && headers.slice(1).every((h, i) => h === s.metrics[i].name);
    const nativeAxis = c.listPrefix?.list?.map((x) => String(x.name)) ?? rows.map((r) => clean(r.cells[0]?.textContent));
    const hourly = s.start === s.end && nativeAxis.length > 0 && nativeAxis.every((x) => /^\d{2}:\d{2}$/.test(x));
    const dateFor = (axis, base) => /^\d{2}:\d{2}$/.test(axis) && hourly ? `${base} ${axis}` : axis;
    if (valid && rows.length && rows.every((r) => r.cells.length === headers.length)) {
      s.trend.headers = [hourly ? "\u65E5\u671F\u65F6\u95F4" : "\u65E5\u671F", ...s.comparison && s.comparisonDates.length === 1 ? ["\u5BF9\u6BD4\u65E5\u671F\u65F6\u95F4"] : [], ...s.metrics.flatMap((m) => s.comparison ? [`${m.name}\uFF08\u5F53\u524D\u503C\uFF09`, `${m.name}\uFF08${s.comparisonLabel}\uFF09`, `${m.name}\uFF08${s.comparisonLabel}\u53D8\u5316\u7387\uFF09`] : [m.name])];
      s.trend.rows = rows.map((r) => {
        const axis = clean(r.cells[0].textContent), key = /^\d{2}:\d{2}$/.test(axis) ? String(Number(axis.slice(0, 2))) : axis;
        return [dateFor(axis, s.start), ...s.comparison && s.comparisonDates.length === 1 ? [dateFor(axis, s.comparisonDates[0])] : [], ...Array.from(r.cells).slice(1).flatMap((td, i) => {
          const current2 = td.children[0], comparison = td.children[1], field = c.fields[i];
          const text2 = current2 ? Array.from(current2.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join("") : td.textContent;
          const rawAt = (list) => list?.find((x) => hourly ? String(x.hourId) === key : x.thedate === key)?.[field.code];
          const number = format(field, rawAt(f.list), text2);
          const compared = format(field, rawAt(f.vsList), comparison?.textContent);
          return s.comparison ? [number, compared, number && compared ? changeRate(rawAt(f.list), rawAt(f.vsList), current2?.querySelector("span")?.textContent) : ""] : [number];
        })];
      });
      const axes = s.trend.rows.map((r) => r[0]), expected = hourly ? 24 : Math.round((Date.parse(s.end) - Date.parse(s.start)) / 864e5) + 1;
      s.trend.status = axes.length === expected && new Set(axes).size === expected && axes.every((x) => x.slice(0, 10) >= s.start && x.slice(0, 10) <= s.end) ? "ready" : "loading";
    } else if (!table3 && Array.isArray(c.listPrefix?.list) && codes.length && JSON.stringify(codes) === JSON.stringify(s.metrics.map((m) => m.code))) {
      s.trend.headers = [hourly ? "\u65E5\u671F\u65F6\u95F4" : "\u65E5\u671F", ...s.comparison && s.comparisonDates.length === 1 ? ["\u5BF9\u6BD4\u65E5\u671F\u65F6\u95F4"] : [], ...s.metrics.flatMap((m) => s.comparison ? [`${m.name}\uFF08\u5F53\u524D\u503C\uFF09`, `${m.name}\uFF08${s.comparisonLabel}\uFF09`, `${m.name}\uFF08${s.comparisonLabel}\u53D8\u5316\u7387\uFF09`] : [m.name])];
      s.trend.rows = c.listPrefix.list.map((axis) => [dateFor(axis.name, s.start), ...s.comparison && s.comparisonDates.length === 1 ? [dateFor(axis.name, s.comparisonDates[0])] : [], ...c.fields.flatMap((field) => {
        const at = (list) => list?.find((x) => hourly ? String(x.hourId) === String(axis.code) : x.thedate === axis.code)?.[field.code];
        const formatter = c.FormatFn?.[field.properties?.formater];
        if (typeof formatter !== "function") throw Error("FORMAT_NOT_READY");
        const currentText = formatter(c.listMap?.[axis.code]?.[field.code]), previousText = formatter(c.vsListMap?.[axis.code]?.[field.code]);
        const current2 = format(field, at(f.list), currentText), previous2 = format(field, at(f.vsList), previousText);
        const change = current2 && previous2 && typeof c.vsFn === "function" ? changeRate(at(f.list), at(f.vsList), String(c.vsFn(currentText, previousText) ?? "").replace(/<[^>]*>/g, "")) : "";
        return s.comparison ? [current2, previous2, change] : [current2];
      })]);
      const axes = s.trend.rows.map((r) => r[0]), expected = hourly ? 24 : Math.round((Date.parse(s.end) - Date.parse(s.start)) / 864e5) + 1;
      s.trend.status = axes.length === expected && new Set(axes).size === expected && axes.every((x) => x.slice(0, 10) >= s.start && x.slice(0, 10) <= s.end) ? "ready" : "loading";
    }
  }
  if (!s.pageLoading && s.trend.status === "ready" && !s.metrics.some((m) => m.value !== "")) {
    s.trend.status = f.list.length ? "unavailable" : "empty";
  }
  const kind = params.tab === "campaign" ? "campaign" : params.tab === "creative" ? "creative" : null;
  if (!kind) return s;
  const listEl = find(`onebp/views/pages/manage/star/${kind === "creative" ? "creativeV1" : kind}-list`, rootEl), l = state(listEl);
  if (!l || !listEl) return s;
  const ths = Array.from(listEl.querySelectorAll("thead th")).slice(1), rawList = Array.isArray(l.list) ? l.list : [];
  const dataRows = Array.from(listEl.querySelectorAll("tbody tr")).filter((tr) => tr.querySelector('input[type="checkbox"]'));
  const fields = l.selectedTdList ?? [];
  const fieldFor = (h) => fields.find((x) => x.code === h.getAttribute("mx-stickytable-drag"));
  const entityColumns = kind === "campaign" ? ["\u8BA1\u5212\u540D", "\u8BA1\u5212ID", "\u6240\u5728\u8BA1\u5212\u7EC4", "\u63A8\u5E7F\u6807\u7B7E"] : ["\u521B\u610F\u540D\u79F0", "\u521B\u610FID", "\u5355\u5143ID", "\u521B\u610F\u7C7B\u578B", "\u521B\u610F\u5F62\u5F0F", "\u8BA1\u5212\u540D", "\u8BA1\u5212ID", "\u63A8\u5E7F\u6807\u7B7E"];
  const columns2 = ths.flatMap((h, i) => {
    const field = fieldFor(h);
    if (i === 0) return ["\u72B6\u6001"];
    if (i === 1) return entityColumns;
    if (field?.code === "display_id") return [];
    if (field?.code === "display_creative_time") return ["\u521B\u610F\u6709\u6548\u671F\u8D77", "\u521B\u610F\u6709\u6548\u671F\u6B62"];
    return [clean(field?.nameFn || field?.name || h.textContent).replace(/点击降序|点击升序/g, "").trim()];
  });
  const records = dataRows.map((tr, index) => {
    const raw = rawList[index], id2 = kind === "creative" ? `${raw?.creativeId ?? ""}-${raw?.adgroupId ?? ""}` : String(raw?.campaignId ?? "");
    const domId = tr.querySelector('input[type="checkbox"]')?.value;
    const st = state(find("magix-ports/gallery/mx-status/index", tr));
    const status = kind === "creative" ? value(tr.cells[1]?.innerText) : clean(st?.info?.text || st?.cur?.text || st?.list?.find((x) => x.value === st.selected)?.text);
    const tag = kind === "creative" ? (raw?.showTagList ?? []).map((t) => clean(t.name)).join("\uFF1B") : value(find("onebp/views/pages/manage/common/tag", tr)?.innerText);
    const entities = kind === "campaign" ? [value(raw?.campaignName), id2, value(raw?.campaignGroupName), tag] : [value(raw?.creativeName), value(raw?.creativeId), value(raw?.adgroupId), value(raw?.typeName), value(raw?.tabTypeName), value(raw?.campaignName), value(raw?.campaignId), tag];
    const cells = Array.from(tr.cells).slice(1).flatMap((td, i) => {
      if (i === 0) return [status];
      if (i === 1) return entities;
      const field = fieldFor(ths[i]), code = field?.code;
      if (code === "display_id") return [];
      if (code === "display_creative_time") return [value(raw?.startTime), value(raw?.endTime)];
      if (code && !code.startsWith("display_")) return [format(field, raw?.reportInfo?.[code], td.innerText)];
      if (code === "display_creative_title") return [value(raw?.title)];
      let text2 = td.innerText;
      td.querySelectorAll('button,input,[mx-view^="magix-ports/gallery/mx-alink/"]').forEach((e) => {
        const action = e.innerText;
        if (action) text2 = text2.replace(action, "");
      });
      return [value(text2)];
    });
    return { id: id2 === domId ? id2 : "", cells };
  });
  const { offset, pageSize, ...filters } = l.params ?? {};
  const filterLabels = Object.keys(l.filterNames ?? {}).flatMap((k) => {
    if (["queryRuleAuto", "adgroupRequired", "adzoneRequired"].includes(k)) return [];
    const v = filters[k];
    if (v == null || v === "_replace_none" || v === "" || Array.isArray(v) && !v.length) return [];
    const names = (Array.isArray(v) ? v : String(v).split(",")).map((x) => l.filterCodeNames?.[k]?.[String(x)]).filter(Boolean);
    return names.length ? [`${clean(l.filterNames[k])}\uFF1A${names.join("\u3001")}`] : [];
  });
  if (filters.searchValue) filterLabels.push(`${clean(l.searchList?.find((x) => x.code === filters.searchKey)?.name || "\u641C\u7D22")}\uFF1A${clean(filters.searchValue)}`);
  const sortLabel = fields.find((x) => x.code === filters.orderField)?.name;
  if (sortLabel) filterLabels.push(`\u6392\u5E8F\uFF1A${clean(sortLabel)}${filters.orderBy === "asc" ? "\u5347\u5E8F" : "\u964D\u5E8F"}`);
  const pagination = state(Array.from(listEl.querySelectorAll('[mx-view^="magix-ports/gallery/mx-pagination/index"]')).find((e) => e.vframe?.pId === listEl.id));
  const condition = l.submitParams?.rptQuery?.conditionList?.[0];
  const rowConditions = rawList.every((r) => (r.reportInfoList ?? []).every((x) => samePeriod(x.condition)) && (!r.reportInfo?.condition || samePeriod(r.reportInfo.condition)));
  const cacheKey = Symbol.for("dabi.wxt.shop.readiness");
  const host = window;
  const observed = host[cacheKey] ?? (host[cacheKey] = /* @__PURE__ */ new WeakMap());
  const previous = observed.get(listEl);
  const rowToken = l.modelData?.list;
  const completion = kind === "creative" ? l.asyncRules : l.entityList;
  const extension = root.tabMap?.[kind]?.subComponentList?.find((x) => x.code === "entityExtData")?.properties;
  const extensionReady = !extension?.bizCode || !extension?.cubeModuleId || l.entityExtDataMap != null;
  let pending = previous?.pending ?? false;
  if (previous && (previous.rows !== rowToken || previous.period !== `${s.start}/${s.end}`)) pending = previous.completion === completion;
  if (previous && previous.completion !== completion) pending = false;
  observed.set(listEl, { rows: rowToken, period: `${s.start}/${s.end}`, completion, pending, loading: s.pageLoading });
  const extrasReady = !rawList.length || !pending && extensionReady && Object.hasOwn(l, "entityExtDataMap") && (kind === "campaign" ? Array.isArray(l.entityList) && l.entityList.length === rawList.length && l.entityList.every((r, i) => String(r.campaignId) === String(rawList[i].campaignId)) && l.faultDataMap != null : rawList.every((r) => Array.isArray(r.zclList)) && typeof l.asyncRules === "function");
  const ready2 = !s.pageLoading && extrasReady && Array.isArray(l.modelData?.list) && l.modelData.count === l.count && samePeriod(l.parentParams) && l.parentParams.tab === kind && (samePeriod(condition) && l.submitParams.offset === offset && l.submitParams.pageSize === pageSize) && pagination?.size === pageSize && (pagination.page - 1) * pageSize === offset && pagination.total === l.count && rawList.length === records.length && records.every((r) => r.id && r.cells.length === columns2.length && r.cells[0] && r.cells[1]) && rowConditions;
  s.list = { kind, status: ready2 ? l.count === 0 ? "empty" : "ready" : "loading", offset, size: pageSize, total: l.count, filters, filterLabels, fields: fields.map((x) => x.code), columns: columns2, rows: records, sizes: l.pageSizes ?? [] };
  return s;
}
var PROBE5 = `(${readShop.toString()})()`;
function operateShop(operation, target) {
  const els = (root, selector) => Array.from(root.querySelectorAll(selector));
  let element;
  if (operation === "tab") element = els(document.querySelector('[mx-view="onebp/views/pages/manage/shop"]') ?? document, "a[mx-click]").find((e) => e.id.endsWith(`_${target}`) && ["campaign", "creative"].includes(target));
  else if (operation === "size") element = els(document, "[mx-click]").find((e) => e.textContent?.trim() === `${target}\u6761/\u9875` && e.getClientRects().length > 0);
  else {
    const root = document.querySelector('[mx-view^="onebp/views/pages/manage/star/campaign-list"], [mx-view^="onebp/views/pages/manage/star/creativeV1-list"]');
    const p = root && els(root, '[mx-view^="magix-ports/gallery/mx-pagination/index"]').find((e) => e.vframe?.pId === root.id);
    if (!p) return false;
    if (operation === "size-open") element = p.querySelector(".mx-trigger");
    else {
      element = els(p, "a[mx-click]").find((e) => e.textContent?.trim() === target);
      if (!element) {
        const input = p.querySelector("input");
        if (!input) return false;
        input.value = target;
        input.dispatchEvent(new Event("change", { bubbles: true }));
        element = els(p, "button").find((e) => e.textContent?.trim() === "\u8DF3\u8F6C");
      }
    }
  }
  if (!element || element.getAttribute("aria-disabled") === "true") return false;
  element.click();
  return true;
}
var operationScript4 = (op, target = "") => `(${operateShop.toString()})(${JSON.stringify(op)},${JSON.stringify(target)})`;

// packages/tx/wxt/shop-manage/actions.ts
var ACTION5 = "wxt.shop-manage.export";
var CANCEL5 = "wxt.shop-manage.cancel";
var INITIAL_PROGRESS4 = 8;
var active5 = /* @__PURE__ */ new Map();
var busy4 = (tab) => active5.has(tab);
var randomWait4 = () => 5e3 + Math.floor(Math.random() * 3001);
var pause5 = (ms, signal) => new Promise((resolve, reject) => {
  signal.throwIfAborted();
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
function assertScope4(initial, current2) {
  validateScope4(current2);
  if (scope5(current2) !== scope5(initial) || current2.documentKey !== initial.documentKey) throw Error("ACTION_CANCELLED");
}
var applied4 = (l) => canonical6([listScope4(l), l.filters.orderField, l.filters.orderBy, l.columns]);
async function prepareList4(initial, kind, io, expected) {
  const read10 = async () => {
    const s = await io.read();
    assertScope4(initial, s);
    return s;
  };
  let current2 = await read10();
  if (current2.list?.kind !== kind) {
    await io.wait(randomWait4());
    current2 = await read10();
    if (current2.pageLoading) throw Error("PAGE_LOADING");
    if (!await io.operate("tab", kind)) throw Error("CONTROL_UNAVAILABLE");
  }
  let previous = "";
  for (let n = 0; n < 60; n++) {
    current2 = await read10();
    const l = current2.list;
    if (!current2.pageLoading && l?.kind === kind && ["ready", "empty"].includes(l.status)) {
      validateList4(l);
      if (expected && listScope4(expected) !== listScope4(l)) throw Error("CONDITIONS_CHANGED");
      const key = canonical6(l);
      if (key === previous) return current2;
      previous = key;
    } else previous = "";
    await io.wait(500);
  }
  throw Error("LIST_LOAD_TIMEOUT");
}
async function collectList4(initial, kind, io) {
  let current2 = initial;
  if (current2.pageLoading || current2.list?.kind !== kind) throw Error("LIST_NOT_READY");
  validateList4(current2.list);
  const baseline = current2.list;
  if (!baseline.total) throw Error("NO_DATA");
  const read10 = async () => {
    const s = await io.read();
    assertScope4(initial, s);
    if (!s.list || s.list.kind !== kind || applied4(s.list) !== applied4(baseline) || s.list.total !== baseline.total) throw Error("ACTION_CANCELLED");
    return s;
  };
  const ready2 = async (offset, size2) => {
    let previous = "";
    for (let n = 0; n < 60; n++) {
      await io.wait(500);
      const s = await read10(), l = s.list;
      if (!s.pageLoading && l.offset === offset && l.size === size2 && l.status === "ready") {
        validateList4(l);
        const key = canonical6(l);
        if (key === previous) {
          current2 = s;
          return;
        }
        previous = key;
      } else previous = "";
    }
    throw Error("LIST_LOAD_TIMEOUT");
  };
  const navigate = async (op, target = "") => {
    if (!await io.operate(op, target)) throw Error("CONTROL_UNAVAILABLE");
  };
  if (baseline.total > baseline.size && baseline.size !== 100 && baseline.sizes.includes(100)) {
    await io.wait(randomWait4());
    const before = await read10();
    if (before.pageLoading) throw Error("PAGE_LOADING");
    await navigate("size-open");
    await io.wait(400);
    await read10();
    await navigate("size", "100");
    await ready2(0, 100);
  }
  const size = current2.list.size, all = [], visitedOffsets = /* @__PURE__ */ new Set(), pages = Math.ceil(baseline.total / size);
  for (let page = 1; page <= pages; page++) {
    const offset = (page - 1) * size;
    if (current2.list.offset !== offset) {
      await io.wait(randomWait4());
      const before = await read10();
      if (before.pageLoading) throw Error("PAGE_LOADING");
      await navigate("page", String(page));
      await ready2(offset, size);
    }
    current2 = await read10();
    const l = current2.list;
    if (current2.pageLoading) throw Error("PAGE_LOADING");
    validateList4(l);
    if (l.offset !== offset || l.size !== size || visitedOffsets.has(offset)) throw Error("LIST_PAGE_CHANGED");
    visitedOffsets.add(offset);
    all.push(...l.rows);
    (0, import_plugins8.updateActionStatus)({ phase: "running", progress: INITIAL_PROGRESS4 + Math.floor(page / pages * (88 - INITIAL_PROGRESS4)), message: `\u6B63\u5728\u6574\u7406${LABELS4[kind]}\uFF1A\u7B2C ${page}/${pages} \u9875\uFF0C\u5171 ${all.length}/${baseline.total} \u6761` });
  }
  if (all.length !== baseline.total) throw Error("LIST_INCOMPLETE");
  return { snapshot: current2, list: { ...baseline, offset: 0, size: Math.max(all.length, 1), rows: all, status: "ready" } };
}
var runAction4 = async (context) => {
  const runId = `wxt-shop-manage-${Date.now()}`;
  if (context.capability === CANCEL5) {
    active5.get(context.tabId)?.abort();
    return { status: "done", runId, message: "\u5BFC\u51FA\u5DF2\u505C\u6B62\u3002" };
  }
  if (active5.has(context.tabId)) return { status: "error", runId, message: "\u6B63\u5728\u6574\u7406\u62A5\u8868\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  const controller = new AbortController();
  active5.set(context.tabId, controller);
  const { signal } = controller;
  try {
    const { kind, snapshot, expected } = context.payload;
    if (!Object.hasOwn(LABELS4, kind) || context.capability !== ACTION5) throw Error("INVALID_ACTION");
    (0, import_plugins8.updateActionStatus)({ phase: "running", progress: INITIAL_PROGRESS4, message: `\u6B63\u5728\u51C6\u5907${LABELS4[kind]}` });
    validateScope4(snapshot);
    const io = { read: async () => {
      signal.throwIfAborted();
      return await (0, import_plugins8.evalPage)(PROBE5);
    }, operate: async (op, value) => {
      signal.throwIfAborted();
      return await import_plugins8.browser.eval(operationScript4(op, value)) === true;
    }, wait: (ms) => pause5(ms, signal) };
    let current2 = await io.read();
    assertScope4(snapshot, current2);
    if (current2.pageLoading) throw Error("PAGE_LOADING");
    if (kind === "trend") {
      if (canonical6(identity5(current2, kind)) !== canonical6(identity5(snapshot, kind))) throw Error("CONDITIONS_CHANGED");
      reportTable4(current2, kind);
    } else current2 = await prepareList4(snapshot, kind, io, expected);
    let list = kind === "trend" ? void 0 : current2.list;
    const key = identity5(current2, kind, list), cached = import_plugins8.resourceCache.get(key);
    let files = cached.phase === "ready" && cached.fileId && cached.outputPath && cached.metadata?.complete === true ? [{ path: cached.outputPath, fileId: cached.fileId }] : [];
    if (!files.length) {
      if (kind !== "trend") {
        const result = await collectList4(current2, kind, io);
        current2 = result.snapshot;
        list = result.list;
      }
      const latest = await io.read();
      assertScope4(snapshot, latest);
      if (latest.pageLoading || canonical6(identity5(latest, kind)) !== canonical6(key)) throw Error("ACTION_CANCELLED");
      if (kind !== "trend" && (latest.list?.status !== "ready" || applied4(latest.list) !== applied4(current2.list) || canonical6(latest.list.rows) !== canonical6(current2.list.rows))) throw Error("REPORT_CHANGED");
      if (kind === "trend" && canonical6([latest.metrics, latest.trend]) !== canonical6([current2.metrics, current2.trend])) throw Error("REPORT_CHANGED");
      signal.throwIfAborted();
      const table3 = reportTable4(current2, kind, list);
      (0, import_plugins8.updateActionStatus)({ phase: "running", progress: 94, message: `\u6B63\u5728\u4FDD\u5B58${LABELS4[kind]}` });
      const saved = await import_plugins8.resourceCache.run(key, () => (0, import_plugins8.saveCSV)({ path: reportDirectory(current2.shopName, "\u5E97\u94FA\u76F4\u8FBE"), tables: [table3], resourceCacheMetadata: { complete: true, records: kind === "trend" ? current2.trend.rows.length : list.rows.length } }));
      if (!saved.ok || saved.saved.length !== 1 || !saved.saved[0].fileId) throw Error("SAVE_FAILED");
      files = saved.saved;
    }
    signal.throwIfAborted();
    return { status: "done", runId, message: `${LABELS4[kind]}\u5DF2\u4FDD\u5B58\u3002`, count: 1, collectedCount: kind === "trend" ? current2.trend.rows.length : list.total, outputFiles: files.map((f) => f.path), fileIds: files.map((f) => f.fileId), context: { summary: `${LABELS4[kind]}\uFF1B${current2.start} \u81F3 ${current2.end}\uFF1B${kind === "trend" ? "\u6838\u5FC3\u6C47\u603B\u4E0E\u65F6\u95F4\u8D8B\u52BF" : list.filterLabels.join("\uFF1B") || "\u5168\u90E8\u8BB0\u5F55"}\u3002` } };
  } catch (error) {
    const code = error instanceof Error ? error.message : String(error), cancelled = signal.aborted || code === "ACTION_CANCELLED";
    import_plugins8.logger.debug("Shop management export failed", { code });
    return { status: "error", runId, errorCode: cancelled ? "ACTION_CANCELLED" : "WXT_SHOP_EXPORT_FAILED", message: cancelled ? "\u5BFC\u51FA\u5DF2\u505C\u6B62\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u6761\u4EF6\u91CD\u65B0\u64CD\u4F5C\u3002" : code === "NO_DATA" ? "\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u6570\u636E\u3002" : code === "CONDITIONS_CHANGED" ? "\u9875\u9762\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u786E\u8BA4\u5F53\u524D\u7B5B\u9009\u540E\u91CD\u65B0\u5BFC\u51FA\u3002" : "\u62A5\u8868\u6682\u672A\u5B8C\u6574\u4FDD\u5B58\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u6570\u636E\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002" };
  } finally {
    active5.delete(context.tabId);
  }
};

// packages/tx/wxt/shop-manage/defaults.ts
async function readDefaults3(account, documentKey, kind) {
  const element = Array.from(document.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === "onebp/views/pages/manage/shop");
  const view = Object.values(element?.vframe ?? {}).find((v) => v?.updater?.get);
  const root = view?.updater.get();
  const same = () => location.hash.split("?")[0] === "#!/manage/shop" && String(performance.timeOrigin) === documentKey && String(view?.updater.get().user?.meta?.memberId ?? "") === account;
  if (!root || !same()) return null;
  if (new URLSearchParams(location.hash.split("?")[1] ?? "").has("tds") && root.params.tab !== kind) return null;
  const cache = window.seajs?.cache;
  const module2 = (suffix) => {
    const m = Object.values(cache ?? {}).find((x) => x.uri?.endsWith(suffix));
    return m?.exports?.default ?? m?.exports;
  };
  const helpers = module2("/manage/common/list.js");
  const config = root.tabMap?.[kind];
  if (kind === "creative" && config?.properties?.creativeV2) return null;
  const nativePath = `/manage/star/${kind === "creative" ? "creativeV1" : kind}-list.js`;
  let native = module2(nativePath);
  if (!helpers?.prepareReportInfo || !helpers.prepareConditionInfo || !helpers.prepareDefInfo || !config) return null;
  if (!native?.prototype?.prepareSelfInfo) {
    const pending = Object.values(cache ?? {}).find((x) => x.uri?.endsWith(nativePath));
    if (!window.seajs?.use) return null;
    const moduleId = pending?.uri ?? `onebp/views/pages${nativePath.slice(0, -3)}`;
    const loaded = await new Promise((resolve) => {
      const timeout = setTimeout(() => resolve(null), 15e3);
      try {
        window.seajs.use(moduleId, (exports2) => {
          clearTimeout(timeout);
          resolve(exports2?.default ?? exports2);
        });
      } catch {
        clearTimeout(timeout);
        resolve(null);
      }
    });
    native = loaded;
    if (!native?.prototype?.prepareSelfInfo || !same()) return null;
  }
  let failed = false;
  let timer;
  let rejectRead = () => {
  };
  const fail2 = new Promise((_, reject) => {
    rejectRead = (error) => {
      failed = true;
      reject(error);
    };
    timer = setTimeout(() => rejectRead(Error("CONFIG_TIMEOUT")), 15e3);
  });
  const data = { all: root.all, bPermissionsMap: root.bPermissionsMap };
  const facade = {
    constant: native.prototype.constant,
    updater: { get: (key) => key ? data[key] : data },
    // The native condition parser accepts a callback. Reject errors before it can turn them into empty defaults.
    fetch: (requests, callback) => {
      const safe = requests.map((request) => {
        if (request.name !== "horizontaltool_getFilterCondition_post") throw Error("UNEXPECTED_CONFIG_REQUEST");
        const { filterMap: _ignored, ...params } = request.params;
        return { ...request, params };
      });
      view.fetch(safe).then((bags) => callback(null, ...bags), rejectRead);
    },
    onebpnb: async ({ configTypeAlias }) => {
      const configType = root.all.configTypeMap?.[configTypeAlias];
      if (configType === void 0) {
        rejectRead(Error("CONFIG_TYPE_MISSING"));
        return null;
      }
      try {
        const [bag] = await view.fetch([{ name: "member_getMemberConfig_post", params: { bizCode: root.all.bizCode, configType } }]);
        const records = bag.get("data.memberConfig");
        if (!Array.isArray(records)) throw Error("CONFIG_INCOMPLETE");
        return records.find((x) => String(x.configType) === String(configType))?.configValue ?? null;
      } catch (e) {
        rejectRead(e);
        return null;
      }
    }
  };
  const options = { biz: root.biz, parentParams: { ...root.params, tab: kind }, adcConfig: config, infoList: config.infoList, fieldList: config.fieldList };
  try {
    return await Promise.race([fail2, (async () => {
      Object.assign(data, await helpers.prepareReportInfo.call(facade, options));
      if (failed || !same()) return null;
      Object.assign(data, await helpers.prepareConditionInfo.call(facade, options));
      if (failed || !same()) return null;
      Object.assign(data, await native.prototype.prepareSelfInfo.call(facade, options));
      Object.assign(data, await helpers.prepareDefInfo.call(facade, options));
      if (!same() || !Array.isArray(data.selectedTdCodeList) || !data.selectedTdCodeList.length) return null;
      const filters = Object.fromEntries(Object.entries(data.defaultParams).filter(([k]) => !["offset", "pageSize"].includes(k)).map(([k, v]) => [k, v?.mxv ?? v]));
      return { kind, filters, fields: data.selectedTdCodeList };
    })()]);
  } catch {
    return null;
  } finally {
    if (timer !== void 0) clearTimeout(timer);
  }
}
var defaultsScript3 = (account, documentKey, kind) => `(${readDefaults3.toString()})(${JSON.stringify(account)},${JSON.stringify(documentKey)},${JSON.stringify(kind)})`;

// packages/tx/wxt/shop-manage/index.ts
var views4 = /* @__PURE__ */ new Map();
var defaults3 = /* @__PURE__ */ new Map();
var prompts3 = {
  trend: { label: "\u5206\u6790\u63A8\u5E7F\u8D8B\u52BF", text: "\u5206\u6790\u6838\u5FC3\u6C47\u603B\u548C\u65F6\u95F4\u8D8B\u52BF\uFF0C\u627E\u51FA\u660E\u663E\u53D8\u5316\u4E0E\u9700\u8981\u5173\u6CE8\u7684\u65F6\u6BB5\u3002\u6709\u5BF9\u6BD4\u6570\u636E\u65F6\u518D\u8BF4\u660E\u53D8\u5316\uFF0C\u4E0D\u628A\u7F3A\u503C\u5F53\u6210\u96F6\u3002" },
  campaign: { label: "\u54EA\u4E9B\u8BA1\u5212\u9700\u8981\u8C03\u6574", text: "\u6BD4\u8F83\u5F53\u524D\u7B5B\u9009\u4E0B\u5404\u8BA1\u5212\u7684\u82B1\u8D39\u3001\u6210\u4EA4\u3001\u6295\u4EA7\u7B49\u5B9E\u9645\u6307\u6807\uFF0C\u627E\u51FA\u503C\u5F97\u7EE7\u7EED\u6295\u5165\u548C\u9700\u8981\u68C0\u67E5\u7684\u8BA1\u5212\uFF0C\u5E76\u8BF4\u660E\u4F9D\u636E\u3002" }
};
function buildResult4(c, s, old, defaultScopes = {}) {
  const same = old && scope5(old.snapshot) === scope5(s);
  const lists = same ? { ...old.lists } : {}, scopes = same ? { ...old.scopes } : { ...defaultScopes };
  for (const kind of ["campaign", "creative"]) if (!scopes[kind] && defaultScopes[kind]) scopes[kind] = defaultScopes[kind];
  if (s.list && ["ready", "empty"].includes(s.list.status)) {
    lists[s.list.kind] = s.list;
    scopes[s.list.kind] = s.list;
  }
  const kinds = Object.keys(LABELS4), key = `wxt:shop-manage:${hash5(scope5(s))}`;
  const resources = kinds.map((kind) => {
    const expected = kind === "trend" ? void 0 : scopes[kind], list = kind === "trend" ? void 0 : lists[kind];
    const cache = kind === "trend" || expected ? identity5(s, kind, expected) : null;
    const unavailable2 = kind === "trend" && s.trend.status !== "ready";
    const block = kind !== "trend" && (s.list?.kind !== kind || !list || list.total > list.size || list.offset > 0);
    return {
      id: `${key}:${kind}:${cache?.sourceIdentity ?? "pending"}`,
      title: LABELS4[kind],
      type: "data-table",
      previewable: true,
      actions: [{ id: "download", type: "download", capability: ACTION5, label: "\u5BFC\u51FA", defaultState: unavailable2 ? "disabled" : "ready", tooltip: unavailable2 ? s.trend.status === "empty" ? "\u5F53\u524D\u5468\u671F\u6682\u65E0\u6C47\u603B\u6570\u636E" : "\u6C47\u603B\u6682\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u67E5\u770B" : `\u70B9\u51FB\u5BFC\u51FA${LABELS4[kind]}`, payload: { kind, snapshot: s, expected }, metadata: {
        initialProgress: INITIAL_PROGRESS4,
        blockInteraction: block,
        cancelOnDeactivate: true,
        cancelCapability: CANCEL5,
        cancelActionId: "cancel-shop-export",
        silentCancelErrorCodes: "ACTION_CANCELLED",
        runningMessage: `\u6B63\u5728\u51C6\u5907${LABELS4[kind]}`,
        runningLabel: "\u5BFC\u51FA\u4E2D",
        doneLabel: "\u9884\u89C8",
        doneTooltip: "\u5DF2\u5BFC\u51FA\uFF0C\u70B9\u51FB\u9884\u89C8",
        errorLabel: "\u91CD\u8BD5",
        ...cache ? { cacheResourceKind: cache.resourceKind, cacheSourceIdentity: cache.sourceIdentity, cacheDateBucket: false, cacheLabel: LABELS4[kind] } : {}
      } }],
      metadata: { cardActionId: "download", doneAction: "preview" }
    };
  });
  const opening = same ? old.opening : [
    `**\u5E97\u94FA\u76F4\u8FBE**

\u5E97\u94FA\uFF1A**${s.shopName}**

\u5468\u671F\uFF1A${period5(s)}`,
    "\u7528 @\u5E97\u94FA\u76F4\u8FBE\u6C47\u603B\u6570\u636E \u67E5\u770B\u6C47\u603B\u548C\u65F6\u95F4\u53D8\u5316\uFF0C\u7528 @\u8BA1\u5212\u6570\u636E \u6BD4\u8F83\u8BA1\u5212\u8868\u73B0\uFF0C\u627E\u5230\u9700\u8981\u5173\u6CE8\u7684\u6295\u653E\u95EE\u9898\u3002"
  ].filter(Boolean).join("\n\n");
  const suggestions = ["trend", "campaign"].filter((kind) => kind === "trend" ? s.trend.status === "ready" : lists.campaign?.status !== "empty").map((kind) => {
    const r = resources[kinds.indexOf(kind)];
    return { id: `analyze-${kind}`, label: prompts3[kind].label, prompt: `@${r.title} \u6570\u636E\u5468\u671F\uFF1A${period5(s)}\u3002${prompts3[kind].text}\u4EC5\u4F9D\u636E\u6587\u4EF6\u4E2D\u5DF2\u6709\u6570\u636E\uFF1B\u4E0D\u8DB3\u65F6\u8BF4\u660E\u9650\u5236\uFF0C\u4E0D\u7F16\u9020\u539F\u56E0\u3002\u53EA\u7ED9\u5EFA\u8BAE\uFF0C\u4E0D\u6267\u884C\u6295\u653E\u4FEE\u6539\u3002`, requiredResources: [{ resourceId: r.id, actionId: "download" }] };
  });
  const result = { data: s, viewModel: {
    schemaVersion: 1,
    site: "generic",
    platform: "taobao-family",
    module: "wxt-shop-manage",
    pageType: "seller-admin",
    identity: { key, stableKey: key, sourceUrl: c.url, sourceTitle: "\u4E07\u76F8\u53F0 \xB7 \u5E97\u94FA\u76F4\u8FBE", entityType: "report", entityId: "shop-manage" },
    scope: { entityKey: key, cacheKey: key },
    refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    card: { title: "\u4E07\u76F8\u53F0 > \u8425\u9500\u63D2\u4EF6", info: { title: "\u5E97\u94FA\u76F4\u8FBE", tags: [s.shopName, period5(s)].filter(Boolean) }, sections: [{ kind: "resources", id: "shop-exports", title: "\u5BFC\u51FA\u62A5\u8868", resourceIds: resources.map((r) => r.id) }] },
    resources,
    references: resources.map((r) => ({ token: `@${r.title}`, label: r.title, resourceId: r.id, bindToResource: true, onPrepareError: "stop" })),
    suggestions,
    interaction: { composerEnabled: true },
    message: opening
  } };
  return { snapshot: s, lists, scopes, opening, result };
}
async function read4(c) {
  if (!matches6(c.url)) return null;
  const s = await c.eval(PROBE5);
  try {
    validateScope4(s);
  } catch {
    return null;
  }
  const tab = String(c.tabId ?? c.pageIdentity), old = views4.get(tab);
  if (busy4(c.tabId ?? null) && old && scope5(old.snapshot) === scope5(s)) return old.result;
  if (s.pageLoading || s.trend.status === "loading" || !s.metrics.length || !s.list || !["ready", "empty"].includes(s.list.status)) return null;
  const recovered = {};
  for (const kind of ["campaign", "creative"]) {
    if (s.list.kind === kind || old?.snapshot.documentKey === s.documentKey && scope5(old.snapshot) === scope5(s) && old.scopes[kind]) continue;
    const id2 = canonical6([s.documentKey, s.account, kind]);
    if (!defaults3.has(id2)) {
      const entry = { value: null };
      defaults3.set(id2, entry);
      void Promise.resolve().then(() => c.eval(defaultsScript3(s.account, s.documentKey, kind))).then((value2) => {
        entry.value = value2;
      }, () => {
      });
    }
    const value = defaults3.get(id2)?.value;
    if (value) recovered[kind] = value;
  }
  const latest = await c.eval(PROBE5);
  if (latest.documentKey !== s.documentKey || scope5(latest) !== scope5(s) || latest.pageLoading || latest.trend.status === "loading" || !latest.list || !["ready", "empty"].includes(latest.list.status)) return null;
  const result = buildResult4(c, latest, old?.snapshot.documentKey === latest.documentKey ? old : void 0, recovered);
  views4.set(tab, result);
  if (views4.size > 30) views4.delete(views4.keys().next().value);
  if (defaults3.size > 60) defaults3.delete(defaults3.keys().next().value);
  return result.result;
}
async function extract5(c) {
  try {
    while (matches6(c.url)) {
      const result = await read4(c);
      if (result) return result;
      await c.sleep(1500);
      if (!matches6(String(await c.eval("location.href")))) return null;
    }
  } catch {
    return null;
  }
  return null;
}
var shopManagePage = { id: "wxt:shop-manage", match: (c) => matches6(c.url), extract: extract5, actions: { [ACTION5]: runAction4, [CANCEL5]: runAction4 }, observations: (c) => matches6(c.url) ? [{ id: "shop-state", mode: "poll", lifecycle: "page", intervalMs: 1500, runImmediately: true }] : [], observe: (c) => c.event.mode === "poll" ? read4(c) : Promise.resolve(null) };

// packages/tx/wxt/display-manage/actions.ts
var import_plugins9 = require("@dabi/plugins");

// packages/tx/wxt/display-manage/model.ts
var LABELS5 = { trend: "\u4EBA\u7FA4\u63A8\u5E7F\u6C47\u603B\u6570\u636E", campaign: "\u8BA1\u5212\u6570\u636E", adgroup: "\u5546\u54C1\u6570\u636E", creative: "\u521B\u610F\u6570\u636E" };
function matches7(url) {
  try {
    const u = new URL(url);
    return u.origin === "https://one.alimama.com" && u.pathname === "/index.html" && u.hash.split("?")[0] === "#!/manage/display" && !u.username && !u.password;
  } catch {
    return false;
  }
}
var canonical7 = (v) => JSON.stringify(v, (_k, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x);
function hash6(v) {
  let h = 0xcbf29ce484222325n;
  for (const b of new TextEncoder().encode(canonical7(v))) h = BigInt.asUintN(64, (h ^ BigInt(b)) * 0x100000001b3n);
  return h.toString(16);
}
var scope6 = (s) => canonical7([s.account, s.start, s.end, s.attributionKey]);
var period6 = (s) => `${s.start} \u81F3 ${s.end}`;
function listScope5(l) {
  const ignored = /* @__PURE__ */ new Set(["offset", "pageSize", "orderBy", "orderField", "adgroupRequired", "adzoneRequired", "queryRuleAuto"]);
  const filters = Object.fromEntries(Object.entries(l.filters).filter(([k, v]) => !ignored.has(k) && v != null && v !== "" && v !== "_replace_none" && (!Array.isArray(v) || v.length) && (k !== "searchKey" || !!l.filters.searchValue)).map(([k, v]) => [k, Array.isArray(v) ? v.map(String).sort() : String(v)]));
  return canonical7([l.kind, filters, l.fields]);
}
function identity6(s, kind, list = s.list) {
  if (kind !== "trend" && list?.kind !== kind) throw Error("LIST_NOT_OBSERVED");
  return {
    targetKey: `wxt:display-manage:${hash6(scope6(s))}`,
    resourceKind: `wxt.display-manage.${kind}`,
    cacheDateBucket: false,
    sourceIdentity: hash6([scope6(s), kind, kind === "trend" ? [s.metrics.map((m) => m.code), s.comparison, s.comparisonDates] : listScope5(list)])
  };
}
function validateScope5(s) {
  if (s.status !== "ready" || !s.account || !/^\d{4}-\d{2}-\d{2}$/.test(s.start) || !/^\d{4}-\d{2}-\d{2}$/.test(s.end) || s.start > s.end || !s.attributionKey) throw Error("SCOPE_NOT_READY");
}
function validateList5(l) {
  if (!["ready", "empty"].includes(l.status) || !Number.isInteger(l.total) || l.total < 0 || !Number.isInteger(l.offset) || l.offset < 0 || !Number.isInteger(l.size) || l.size <= 0 || !l.columns.length) throw Error("LIST_NOT_READY");
  if (l.rows.length !== Math.min(l.size, Math.max(0, l.total - l.offset)) || l.rows.some((r) => !r.id || r.cells.length !== l.columns.length)) throw Error("LIST_INCOMPLETE");
}
function reportTable5(s, kind, list) {
  validateScope5(s);
  if (s.pageLoading) throw Error("PAGE_LOADING");
  const rows = [["\u4EBA\u7FA4\u63A8\u5E7F", LABELS5[kind]], ["\u5E97\u94FA", s.shopName], ["\u6570\u636E\u5468\u671F", period6(s)], ["\u7EDF\u8BA1\u53E3\u5F84", s.attribution]];
  if (kind === "trend") {
    if (s.trend.status !== "ready" || !s.metrics.length || !s.trend.rows.length) throw Error("TREND_NOT_READY");
    if (s.comparison) rows.push(["\u5BF9\u6BD4\u5468\u671F", s.comparisonDates.join("\u3001")]);
    rows.push([], ["\u6C47\u603B\u6570\u636E"], ["\u6307\u6807", "\u5F53\u524D\u5468\u671F\u6570\u503C", ...s.comparison ? [`${s.comparisonLabel}\u6570\u503C`, `${s.comparisonLabel}\u53D8\u5316\u7387`] : []]);
    rows.push(...s.metrics.map((m) => [m.name, m.value, ...s.comparison ? [m.comparison, m.change] : []]));
    rows.push([], ["\u8D8B\u52BF\u660E\u7EC6"], s.trend.headers, ...s.trend.rows);
  } else {
    if (!list || list.kind !== kind) throw Error("LIST_NOT_READY");
    validateList5({ ...list, offset: 0, size: Math.max(list.total, 1) });
    if (!list.rows.length) throw Error("NO_DATA");
    rows.push(["\u7B5B\u9009\u6761\u4EF6", list.filterLabels.join("\uFF1B") || "\u5168\u90E8"], ["\u8BB0\u5F55\u6570", String(list.total)], [], list.columns, ...list.rows.map((r) => r.cells));
  }
  const width = Math.max(...rows.map((r) => r.length));
  return { fileName: `\u4EBA\u7FA4\u63A8\u5E7F_${LABELS5[kind]}_${s.start}_${s.end}.csv`, columns: Array.from({ length: width }, (_, i) => ({ key: String(i), header: "", format: "text" })), rows: rows.map((r) => Object.fromEntries(Array.from({ length: width }, (_, i) => [String(i), r[i] ?? ""]))) };
}

// packages/tx/wxt/display-manage/probe.ts
function readDisplay() {
  const s = { status: "unavailable", documentKey: String(performance.timeOrigin), account: "", shopName: "", start: "", end: "", attribution: "", attributionKey: "", pageLoading: true, comparison: false, comparisonDates: [], comparisonLabel: "", metrics: [], trend: { status: "loading", headers: [], rows: [] } };
  if (location.origin !== "https://one.alimama.com" || location.hash.split("?")[0] !== "#!/manage/display") return s;
  const clean = (x) => String(x ?? "").replace(/[\ue000-\uf8ff]/g, "").replace(/\s+/g, " ").trim();
  const value = (x) => {
    const t = clean(x);
    return /^[-—–]$/.test(t) ? "" : t;
  };
  const find = (path, parent = document) => Array.from(parent.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === path);
  const state = (e) => Object.values(e?.vframe ?? {}).find((v) => v?.updater?.get)?.updater.get();
  const rootEl = find("onebp/views/pages/manage/display"), root = state(rootEl), params = root?.params;
  if (!params?.startTime || !params.endTime || !root?.user?.meta?.memberId) {
    s.status = "loading";
    return s;
  }
  s.account = String(root.user.meta.memberId);
  s.shopName = clean(root.user.meta.nickName).split(/[:：]/, 1)[0];
  s.start = params.startTime;
  s.end = params.endTime;
  s.attribution = clean(root.reportFilters?.tip);
  s.attributionKey = JSON.stringify([params.bizCode, params.effectEqual ?? null, params.unifyType ?? null, s.attribution]);
  s.status = "ready";
  s.pageLoading = Array.from(document.querySelectorAll("[data-loading-owner]")).some((e) => {
    const owner = e.getAttribute("data-loading-owner"), style = getComputedStyle(e);
    return owner && (owner === rootEl?.id || !!rootEl?.querySelector(`[id="${owner}"]`)) && style.display !== "none" && style.visibility !== "hidden" && style.opacity !== "0";
  });
  const samePeriod = (p) => p?.startTime === s.start && p?.endTime === s.end;
  const fieldsEl = find("onebp/views/pages/manage/common/fields", rootEl), f = state(fieldsEl);
  const chartEl = find("cross-template/views/pages/report/number-chart", fieldsEl) ?? find("cross-template/views/pages/report/number-field", fieldsEl), c = state(chartEl);
  const fixed2 = (n, digits) => {
    const text2 = n.toFixed(digits);
    return Number(text2) === 0 ? 0 .toFixed(digits) : text2;
  };
  const format = (field, raw, displayed) => {
    const visible = value(displayed);
    if (!visible || raw == null || raw === "") return "";
    if (typeof raw === "number" && Number.isFinite(raw)) {
      if (/点击.*(?:花费|成本)|平均点击单价/.test(field?.name ?? "")) return fixed2(raw, 4);
      if (field?.properties?.formater === "formatPer") return `${fixed2(raw * 100, 2)}%`;
      if (field?.properties?.formater === "formatFloat") return fixed2(raw, 2);
      if (field?.properties?.formater === "formatInt") return String(raw);
    }
    return visible;
  };
  const percent = (x) => {
    const t = value(x);
    return /^[+-]?\d+(?:\.\d+)?%$/.test(t) ? `${t.startsWith("+") && Number(fixed2(Number(t.slice(0, -1)), 2)) > 0 ? "+" : ""}${fixed2(Number(t.slice(0, -1)), 2)}%` : t;
  };
  const changeRate = (current2, previous2, displayed) => {
    const visible = percent(displayed);
    if (!visible || typeof current2 !== "number" || typeof previous2 !== "number" || !previous2) return visible;
    const rate = (current2 - previous2) / previous2 * 100;
    if (!Number.isFinite(rate)) return visible;
    const text2 = fixed2(rate, 2);
    return `${Number(text2) > 0 ? "+" : ""}${text2}%`;
  };
  if (c && f && Array.isArray(f.list) && f.sum != null && samePeriod(c.params) && samePeriod(f.parentParams) && c.params.bizCode === params.bizCode) {
    s.comparison = c.vs === true;
    s.comparisonLabel = s.comparison ? clean(c.fields?.[0]?.properties?.vs) : "";
    s.comparisonDates = s.comparison ? (c.thedateList ?? []).filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && d !== s.start) : [];
    const metrics = Array.from(chartEl.querySelectorAll('[mx-view^="magix-ports/gallery/mx-number/item?"]'));
    s.metrics = metrics.map((e) => {
      const item = state(e)?.item, parts = Array.from(e.children), field = c.fields?.find((x) => x.code === item?.code);
      return { code: String(item?.code ?? ""), name: clean(item?.text || item?.name), value: format(field, field?.nums?.[0], parts[0]?.lastElementChild?.textContent), comparison: s.comparison ? format(field, field?.nums?.[1], parts[1]?.lastElementChild?.textContent) : "", change: s.comparison ? changeRate(field?.nums?.[0], field?.nums?.[1], parts[2]?.lastElementChild?.textContent) : "" };
    });
    const table3 = chartEl.querySelector('table[id$="_copy_table"]') ?? chartEl.querySelector("table"), headers = Array.from(table3?.querySelectorAll("thead th") ?? []).map((e) => clean(e.textContent));
    const rows = Array.from(table3?.querySelectorAll("tbody tr") ?? []);
    const codes = (c.fields ?? []).map((x) => String(x.code));
    const valid = codes.length && JSON.stringify(codes) === JSON.stringify(s.metrics.map((m) => m.code)) && headers.length === codes.length + 1 && headers.slice(1).every((h, i) => h === s.metrics[i].name);
    const dateFor = (axis, base) => /^\d{2}:\d{2}$/.test(axis) && s.start === s.end ? `${base} ${axis}` : axis;
    if (valid && rows.length && rows.every((r) => r.cells.length === headers.length)) {
      s.trend.headers = [s.start === s.end ? "\u65E5\u671F\u65F6\u95F4" : "\u65E5\u671F", ...s.comparison && s.comparisonDates.length === 1 ? ["\u5BF9\u6BD4\u65E5\u671F\u65F6\u95F4"] : [], ...s.metrics.flatMap((m) => s.comparison ? [`${m.name}\uFF08\u5F53\u524D\u503C\uFF09`, `${m.name}\uFF08${s.comparisonLabel}\uFF09`, `${m.name}\uFF08${s.comparisonLabel}\u53D8\u5316\u7387\uFF09`] : [m.name])];
      s.trend.rows = rows.map((r) => {
        const axis = clean(r.cells[0].textContent), key = /^\d{2}:\d{2}$/.test(axis) ? String(Number(axis.slice(0, 2))) : axis;
        return [dateFor(axis, s.start), ...s.comparison && s.comparisonDates.length === 1 ? [dateFor(axis, s.comparisonDates[0])] : [], ...Array.from(r.cells).slice(1).flatMap((td, i) => {
          const current2 = td.children[0], comparison = td.children[1], field = c.fields[i];
          const text2 = current2 ? Array.from(current2.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join("") : td.textContent;
          const rawAt = (list) => list?.find((x) => s.start === s.end ? String(x.hourId) === key : x.thedate === key)?.[field.code];
          const number = format(field, rawAt(f.list), text2);
          const compared = format(field, rawAt(f.vsList), comparison?.textContent);
          return s.comparison ? [number, compared, number && compared ? changeRate(rawAt(f.list), rawAt(f.vsList), current2?.querySelector("span")?.textContent) : ""] : [number];
        })];
      });
      const axes = s.trend.rows.map((r) => r[0]), expected = s.start === s.end ? 24 : Math.round((Date.parse(s.end) - Date.parse(s.start)) / 864e5) + 1;
      s.trend.status = axes.length === expected && new Set(axes).size === expected && axes.every((x) => x.slice(0, 10) >= s.start && x.slice(0, 10) <= s.end) ? "ready" : "loading";
    } else if (!table3 && Array.isArray(c.listPrefix?.list) && codes.length && JSON.stringify(codes) === JSON.stringify(s.metrics.map((m) => m.code))) {
      s.trend.headers = [s.start === s.end ? "\u65E5\u671F\u65F6\u95F4" : "\u65E5\u671F", ...s.comparison && s.comparisonDates.length === 1 ? ["\u5BF9\u6BD4\u65E5\u671F\u65F6\u95F4"] : [], ...s.metrics.flatMap((m) => s.comparison ? [`${m.name}\uFF08\u5F53\u524D\u503C\uFF09`, `${m.name}\uFF08${s.comparisonLabel}\uFF09`, `${m.name}\uFF08${s.comparisonLabel}\u53D8\u5316\u7387\uFF09`] : [m.name])];
      s.trend.rows = c.listPrefix.list.map((axis) => [dateFor(axis.name, s.start), ...s.comparison && s.comparisonDates.length === 1 ? [dateFor(axis.name, s.comparisonDates[0])] : [], ...c.fields.flatMap((field) => {
        const at = (list) => list?.find((x) => s.start === s.end ? String(x.hourId) === String(axis.code) : x.thedate === axis.code)?.[field.code];
        const formatter = c.FormatFn?.[field.properties?.formater];
        if (typeof formatter !== "function") throw Error("FORMAT_NOT_READY");
        const currentText = formatter(c.listMap?.[axis.code]?.[field.code]), previousText = formatter(c.vsListMap?.[axis.code]?.[field.code]);
        const current2 = format(field, at(f.list), currentText), previous2 = format(field, at(f.vsList), previousText);
        const change = current2 && previous2 && typeof c.vsFn === "function" ? changeRate(at(f.list), at(f.vsList), String(c.vsFn(currentText, previousText) ?? "").replace(/<[^>]*>/g, "")) : "";
        return s.comparison ? [current2, previous2, change] : [current2];
      })]);
      const axes = s.trend.rows.map((r) => r[0]), expected = s.start === s.end ? 24 : Math.round((Date.parse(s.end) - Date.parse(s.start)) / 864e5) + 1;
      s.trend.status = axes.length === expected && new Set(axes).size === expected && axes.every((x) => x.slice(0, 10) >= s.start && x.slice(0, 10) <= s.end) ? "ready" : "loading";
    }
  }
  const kind = params.tab === "adgroup" ? "adgroup" : params.tab === "campaign" ? "campaign" : params.tab === "creative" ? "creative" : null;
  if (!kind) return s;
  const listEl = find(`onebp/views/pages/manage/display/${kind === "creative" ? "creativeV2" : kind}-list`, rootEl), l = state(listEl);
  if (!l || !listEl) return s;
  const ths = Array.from(listEl.querySelectorAll("thead th")).slice(1), rawList = Array.isArray(l.list) ? l.list : [];
  const dataRows = Array.from(listEl.querySelectorAll("tbody tr")).filter((tr) => tr.querySelector('input[type="checkbox"]'));
  const fields = l.selectedTdList ?? [];
  const fieldFor = (h) => fields.find((x) => x.code === h.getAttribute("mx-stickytable-drag"));
  const entityColumns = kind === "campaign" ? ["\u8BA1\u5212\u540D", "\u8BA1\u5212ID", "\u6240\u5728\u8BA1\u5212\u7EC4", "\u63A8\u5E7F\u6807\u7B7E"] : kind === "adgroup" ? ["\u5546\u54C1\u540D\u79F0", "\u5546\u54C1ID", "\u5355\u5143ID", "\u5546\u54C1\u7C7B\u578B", "\u8BA1\u5212\u540D", "\u8BA1\u5212ID", "\u63A8\u5E7F\u6807\u7B7E"] : ["\u521B\u610F\u540D\u79F0", "\u521B\u610FID", "\u5355\u5143ID", "\u521B\u610F\u7C7B\u578B", "\u521B\u610F\u5F62\u5F0F", "\u8BA1\u5212\u540D", "\u8BA1\u5212ID", "\u63A8\u5E7F\u6807\u7B7E"];
  const columns2 = ths.flatMap((h, i) => i === 0 ? ["\u72B6\u6001"] : i === 1 ? entityColumns : [clean(fieldFor(h)?.nameFn || fieldFor(h)?.name || h.textContent).replace(/点击降序|点击升序/g, "").trim()]);
  const records = dataRows.map((tr, index) => {
    const raw = rawList[index], id2 = kind === "creative" ? `${raw?.creativeId ?? ""}-${raw?.adgroupId ?? ""}` : String(raw?.[kind === "campaign" ? "campaignId" : "adgroupId"] ?? "");
    const domId = tr.querySelector('input[type="checkbox"]')?.value;
    const st = state(find("magix-ports/gallery/mx-status/index", tr));
    const status = kind === "creative" ? value(tr.cells[1]?.innerText) : clean(st?.info?.text || st?.cur?.text || st?.list?.find((x) => x.value === st.selected)?.text);
    const tag = kind === "creative" ? (raw?.showTagList ?? []).map((t) => clean(t.name)).join("\uFF1B") : value(find("onebp/views/pages/manage/common/tag", tr)?.innerText);
    const entityText = clean(Array.from(tr.cells[2]?.querySelectorAll("div,span") ?? []).find((e) => e.children.length === 0 && /类型[：:]/.test(e.textContent ?? ""))?.textContent);
    const type = kind === "adgroup" ? /类型[：:]\s*([^\s]+)/.exec(entityText)?.[1] ?? "" : "";
    const entities = kind === "campaign" ? [value(raw?.campaignName), id2, value(raw?.campaignGroupName), tag] : kind === "adgroup" ? [value(raw?.adgroupName || raw?.material?.title), value(raw?.material?.materialId), id2, type, value(raw?.campaignName), value(raw?.campaignId), tag] : [value(raw?.creativeName), value(raw?.creativeId), value(raw?.adgroupId), value(raw?.typeName), value(raw?.tabTypeName), value(raw?.campaignName), value(raw?.campaignId), tag];
    const cells = Array.from(tr.cells).slice(1).flatMap((td, i) => {
      if (i === 0) return [status];
      if (i === 1) return entities;
      const field = fieldFor(ths[i]), code = field?.code;
      if (code && !code.startsWith("display_")) return [format(field, raw?.reportInfo?.[code], td.innerText)];
      if (code === "display_creative_title") return [value(raw?.title)];
      let text2 = td.innerText;
      td.querySelectorAll('button,input,[mx-view^="magix-ports/gallery/mx-alink/"]').forEach((e) => {
        const action = e.innerText;
        if (action) text2 = text2.replace(action, "");
      });
      return [value(text2).replace(/查看投放权益|\+?设置礼金/g, "").trim()];
    });
    return { id: id2 === domId ? id2 : "", cells };
  });
  const { offset, pageSize, ...filters } = l.params ?? {};
  const filterLabels = Object.keys(l.filterNames ?? {}).flatMap((k) => {
    if (["queryRuleAuto", "adgroupRequired", "adzoneRequired"].includes(k)) return [];
    const v = filters[k];
    if (v == null || v === "_replace_none" || v === "" || Array.isArray(v) && !v.length) return [];
    const names = (Array.isArray(v) ? v : String(v).split(",")).map((x) => l.filterCodeNames?.[k]?.[String(x)]).filter(Boolean);
    return names.length ? [`${clean(l.filterNames[k])}\uFF1A${names.join("\u3001")}`] : [];
  });
  if (filters.searchValue) filterLabels.push(`${clean(l.searchList?.find((x) => x.code === filters.searchKey)?.name || "\u641C\u7D22")}\uFF1A${clean(filters.searchValue)}`);
  const sortLabel = fields.find((x) => x.code === filters.orderField)?.name;
  if (sortLabel) filterLabels.push(`\u6392\u5E8F\uFF1A${clean(sortLabel)}${filters.orderBy === "asc" ? "\u5347\u5E8F" : "\u964D\u5E8F"}`);
  const pagination = state(Array.from(listEl.querySelectorAll('[mx-view^="magix-ports/gallery/mx-pagination/index"]')).find((e) => e.vframe?.pId === listEl.id));
  const condition = l.submitParams?.rptQuery?.conditionList?.[0];
  const rowConditions = rawList.every((r) => (r.reportInfoList ?? []).every((x) => samePeriod(x.condition)) && (!r.reportInfo?.condition || samePeriod(r.reportInfo.condition)));
  const cacheKey = Symbol.for("dabi.wxt.display.readiness");
  const host = window;
  const observed = host[cacheKey] ?? (host[cacheKey] = /* @__PURE__ */ new WeakMap());
  const previous = observed.get(listEl);
  const rowToken = l.modelData?.list;
  const completion = kind === "creative" ? l.asyncRules : kind === "campaign" ? l.entityList : l.faultDataMap;
  const extension = root.tabMap?.[kind]?.subComponentList?.find((x) => x.code === "entityExtData")?.properties;
  const extensionReady = !extension?.bizCode || !extension?.cubeModuleId || l.entityExtDataMap != null;
  let pending = previous?.pending ?? false;
  if (previous && (previous.rows !== rowToken || previous.period !== `${s.start}/${s.end}`)) pending = previous.completion === completion;
  if (previous && previous.completion !== completion) pending = false;
  observed.set(listEl, { rows: rowToken, period: `${s.start}/${s.end}`, completion, pending, loading: s.pageLoading });
  const extrasReady = !rawList.length || !pending && extensionReady && Object.hasOwn(l, "entityExtDataMap") && (kind === "campaign" ? Array.isArray(l.entityList) && l.entityList.length === rawList.length && l.entityList.every((r, i) => String(r.campaignId) === String(rawList[i].campaignId)) && l.faultDataMap != null : rawList.every((r) => Array.isArray(r.zclList)) && (kind === "adgroup" ? l.faultDataMap != null && rawList.every((r) => Array.isArray(r.rightList)) : typeof l.asyncRules === "function"));
  const ready2 = !s.pageLoading && extrasReady && Array.isArray(l.modelData?.list) && l.modelData.count === l.count && samePeriod(l.parentParams) && l.parentParams.tab === kind && (kind === "adgroup" || samePeriod(condition) && l.submitParams.offset === offset && l.submitParams.pageSize === pageSize) && pagination?.size === pageSize && (pagination.page - 1) * pageSize === offset && pagination.total === l.count && rawList.length === records.length && records.every((r) => r.id && r.cells.length === columns2.length && r.cells[0] && r.cells[1]) && rowConditions;
  s.list = { kind, status: ready2 ? l.count === 0 ? "empty" : "ready" : "loading", offset, size: pageSize, total: l.count, filters, filterLabels, fields: fields.map((x) => x.code), columns: columns2, rows: records, sizes: l.pageSizes ?? [] };
  return s;
}
var PROBE6 = `(${readDisplay.toString()})()`;
function operateDisplay(operation, target) {
  const els = (root, selector) => Array.from(root.querySelectorAll(selector));
  let element;
  if (operation === "tab") element = els(document.querySelector('[mx-view="onebp/views/pages/manage/display"]') ?? document, "a[mx-click]").find((e) => e.id.endsWith(`_${target}`) && ["campaign", "adgroup", "creative"].includes(target));
  else if (operation === "size") element = els(document, "[mx-click]").find((e) => e.textContent?.trim() === `${target}\u6761/\u9875` && e.getClientRects().length > 0);
  else {
    const root = document.querySelector('[mx-view^="onebp/views/pages/manage/display/campaign-list"], [mx-view^="onebp/views/pages/manage/display/adgroup-list"], [mx-view^="onebp/views/pages/manage/display/creativeV2-list"]');
    const p = root && els(root, '[mx-view^="magix-ports/gallery/mx-pagination/index"]').find((e) => e.vframe?.pId === root.id);
    if (!p) return false;
    if (operation === "size-open") element = p.querySelector(".mx-trigger");
    else {
      element = els(p, "a[mx-click]").find((e) => e.textContent?.trim() === target);
      if (!element) {
        const input = p.querySelector("input");
        if (!input) return false;
        input.value = target;
        input.dispatchEvent(new Event("change", { bubbles: true }));
        element = els(p, "button").find((e) => e.textContent?.trim() === "\u8DF3\u8F6C");
      }
    }
  }
  if (!element || element.getAttribute("aria-disabled") === "true") return false;
  element.click();
  return true;
}
var operationScript5 = (op, target = "") => `(${operateDisplay.toString()})(${JSON.stringify(op)},${JSON.stringify(target)})`;

// packages/tx/wxt/display-manage/actions.ts
var ACTION6 = "wxt.display-manage.export";
var CANCEL6 = "wxt.display-manage.cancel";
var INITIAL_PROGRESS5 = 8;
var active6 = /* @__PURE__ */ new Map();
var busy5 = (tab) => active6.has(tab);
var randomWait5 = () => 5e3 + Math.floor(Math.random() * 3001);
var pause6 = (ms, signal) => new Promise((resolve, reject) => {
  signal.throwIfAborted();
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
function assertScope5(initial, current2) {
  validateScope5(current2);
  if (scope6(current2) !== scope6(initial) || current2.documentKey !== initial.documentKey) throw Error("ACTION_CANCELLED");
}
var applied5 = (l) => canonical7([listScope5(l), l.filters.orderField, l.filters.orderBy, l.columns]);
async function prepareList5(initial, kind, io, expected) {
  const read10 = async () => {
    const s = await io.read();
    assertScope5(initial, s);
    return s;
  };
  let current2 = await read10();
  if (current2.list?.kind !== kind) {
    await io.wait(randomWait5());
    current2 = await read10();
    if (current2.pageLoading) throw Error("PAGE_LOADING");
    if (!await io.operate("tab", kind)) throw Error("CONTROL_UNAVAILABLE");
  }
  let previous = "";
  for (let n = 0; n < 60; n++) {
    current2 = await read10();
    const l = current2.list;
    if (!current2.pageLoading && l?.kind === kind && ["ready", "empty"].includes(l.status)) {
      validateList5(l);
      if (expected && listScope5(expected) !== listScope5(l)) throw Error("CONDITIONS_CHANGED");
      const key = canonical7(l);
      if (key === previous) return current2;
      previous = key;
    } else previous = "";
    await io.wait(500);
  }
  throw Error("LIST_LOAD_TIMEOUT");
}
async function collectList5(initial, kind, io) {
  let current2 = initial;
  if (current2.pageLoading || current2.list?.kind !== kind) throw Error("LIST_NOT_READY");
  validateList5(current2.list);
  const baseline = current2.list;
  if (!baseline.total) throw Error("NO_DATA");
  const read10 = async () => {
    const s = await io.read();
    assertScope5(initial, s);
    if (!s.list || s.list.kind !== kind || applied5(s.list) !== applied5(baseline) || s.list.total !== baseline.total) throw Error("ACTION_CANCELLED");
    return s;
  };
  const ready2 = async (offset, size2) => {
    let previous = "";
    for (let n = 0; n < 60; n++) {
      await io.wait(500);
      const s = await read10(), l = s.list;
      if (!s.pageLoading && l.offset === offset && l.size === size2 && l.status === "ready") {
        validateList5(l);
        const key = canonical7(l);
        if (key === previous) {
          current2 = s;
          return;
        }
        previous = key;
      } else previous = "";
    }
    throw Error("LIST_LOAD_TIMEOUT");
  };
  const navigate = async (op, target = "") => {
    if (!await io.operate(op, target)) throw Error("CONTROL_UNAVAILABLE");
  };
  if (baseline.total > baseline.size && baseline.size !== 100 && baseline.sizes.includes(100)) {
    await io.wait(randomWait5());
    const before = await read10();
    if (before.pageLoading) throw Error("PAGE_LOADING");
    await navigate("size-open");
    await io.wait(400);
    await read10();
    await navigate("size", "100");
    await ready2(0, 100);
  }
  const size = current2.list.size, all = [], visitedOffsets = /* @__PURE__ */ new Set(), pages = Math.ceil(baseline.total / size);
  for (let page = 1; page <= pages; page++) {
    const offset = (page - 1) * size;
    if (current2.list.offset !== offset) {
      await io.wait(randomWait5());
      const before = await read10();
      if (before.pageLoading) throw Error("PAGE_LOADING");
      await navigate("page", String(page));
      await ready2(offset, size);
    }
    current2 = await read10();
    const l = current2.list;
    if (current2.pageLoading) throw Error("PAGE_LOADING");
    validateList5(l);
    if (l.offset !== offset || l.size !== size || visitedOffsets.has(offset)) throw Error("LIST_PAGE_CHANGED");
    visitedOffsets.add(offset);
    all.push(...l.rows);
    (0, import_plugins9.updateActionStatus)({ phase: "running", progress: INITIAL_PROGRESS5 + Math.floor(page / pages * (88 - INITIAL_PROGRESS5)), message: `\u6B63\u5728\u6574\u7406${LABELS5[kind]}\uFF1A\u7B2C ${page}/${pages} \u9875\uFF0C\u5171 ${all.length}/${baseline.total} \u6761` });
  }
  if (all.length !== baseline.total) throw Error("LIST_INCOMPLETE");
  return { snapshot: current2, list: { ...baseline, offset: 0, size: Math.max(all.length, 1), rows: all, status: "ready" } };
}
var runAction5 = async (context) => {
  const runId = `wxt-display-manage-${Date.now()}`;
  if (context.capability === CANCEL6) {
    active6.get(context.tabId)?.abort();
    return { status: "done", runId, message: "\u5BFC\u51FA\u5DF2\u505C\u6B62\u3002" };
  }
  if (active6.has(context.tabId)) return { status: "error", runId, message: "\u6B63\u5728\u6574\u7406\u62A5\u8868\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  const controller = new AbortController();
  active6.set(context.tabId, controller);
  const { signal } = controller;
  try {
    const { kind, snapshot, expected } = context.payload;
    if (!Object.hasOwn(LABELS5, kind) || context.capability !== ACTION6) throw Error("INVALID_ACTION");
    (0, import_plugins9.updateActionStatus)({ phase: "running", progress: INITIAL_PROGRESS5, message: `\u6B63\u5728\u51C6\u5907${LABELS5[kind]}` });
    validateScope5(snapshot);
    const io = { read: async () => {
      signal.throwIfAborted();
      return await (0, import_plugins9.evalPage)(PROBE6);
    }, operate: async (op, value) => {
      signal.throwIfAborted();
      return await import_plugins9.browser.eval(operationScript5(op, value)) === true;
    }, wait: (ms) => pause6(ms, signal) };
    let current2 = await io.read();
    assertScope5(snapshot, current2);
    if (current2.pageLoading) throw Error("PAGE_LOADING");
    if (kind === "trend") {
      if (canonical7(identity6(current2, kind)) !== canonical7(identity6(snapshot, kind))) throw Error("CONDITIONS_CHANGED");
      reportTable5(current2, kind);
    } else current2 = await prepareList5(snapshot, kind, io, expected);
    let list = kind === "trend" ? void 0 : current2.list;
    const key = identity6(current2, kind, list), cached = import_plugins9.resourceCache.get(key);
    let files = cached.phase === "ready" && cached.fileId && cached.outputPath && cached.metadata?.complete === true ? [{ path: cached.outputPath, fileId: cached.fileId }] : [];
    if (!files.length) {
      if (kind !== "trend") {
        const result = await collectList5(current2, kind, io);
        current2 = result.snapshot;
        list = result.list;
      }
      const latest = await io.read();
      assertScope5(snapshot, latest);
      if (latest.pageLoading || canonical7(identity6(latest, kind)) !== canonical7(key)) throw Error("ACTION_CANCELLED");
      if (kind !== "trend" && (latest.list?.status !== "ready" || applied5(latest.list) !== applied5(current2.list) || canonical7(latest.list.rows) !== canonical7(current2.list.rows))) throw Error("REPORT_CHANGED");
      if (kind === "trend" && canonical7([latest.metrics, latest.trend]) !== canonical7([current2.metrics, current2.trend])) throw Error("REPORT_CHANGED");
      signal.throwIfAborted();
      const table3 = reportTable5(current2, kind, list);
      (0, import_plugins9.updateActionStatus)({ phase: "running", progress: 94, message: `\u6B63\u5728\u4FDD\u5B58${LABELS5[kind]}` });
      const saved = await import_plugins9.resourceCache.run(key, () => (0, import_plugins9.saveCSV)({ path: reportDirectory(current2.shopName, "\u4EBA\u7FA4\u63A8\u5E7F"), tables: [table3], resourceCacheMetadata: { complete: true, records: kind === "trend" ? current2.trend.rows.length : list.rows.length } }));
      if (!saved.ok || saved.saved.length !== 1 || !saved.saved[0].fileId) throw Error("SAVE_FAILED");
      files = saved.saved;
    }
    signal.throwIfAborted();
    return { status: "done", runId, message: `${LABELS5[kind]}\u5DF2\u4FDD\u5B58\u3002`, count: 1, collectedCount: kind === "trend" ? current2.trend.rows.length : list.total, outputFiles: files.map((f) => f.path), fileIds: files.map((f) => f.fileId), context: { summary: `${LABELS5[kind]}\uFF1B${current2.start} \u81F3 ${current2.end}\uFF1B${kind === "trend" ? "\u6838\u5FC3\u6C47\u603B\u4E0E\u65F6\u95F4\u8D8B\u52BF" : list.filterLabels.join("\uFF1B") || "\u5168\u90E8\u8BB0\u5F55"}\u3002` } };
  } catch (error) {
    const code = error instanceof Error ? error.message : String(error), cancelled = signal.aborted || code === "ACTION_CANCELLED";
    import_plugins9.logger.debug("Display management export failed", { code });
    return { status: "error", runId, errorCode: cancelled ? "ACTION_CANCELLED" : "WXT_DISPLAY_EXPORT_FAILED", message: cancelled ? "\u5BFC\u51FA\u5DF2\u505C\u6B62\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u6761\u4EF6\u91CD\u65B0\u64CD\u4F5C\u3002" : code === "NO_DATA" ? "\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u6570\u636E\u3002" : code === "CONDITIONS_CHANGED" ? "\u9875\u9762\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u786E\u8BA4\u5F53\u524D\u7B5B\u9009\u540E\u91CD\u65B0\u5BFC\u51FA\u3002" : "\u62A5\u8868\u6682\u672A\u5B8C\u6574\u4FDD\u5B58\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u6570\u636E\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002" };
  } finally {
    active6.delete(context.tabId);
  }
};

// packages/tx/wxt/display-manage/defaults.ts
async function readDefaults4(account, documentKey, kind) {
  const element = Array.from(document.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === "onebp/views/pages/manage/display");
  const view = Object.values(element?.vframe ?? {}).find((v) => v?.updater?.get);
  const root = view?.updater.get();
  const same = () => location.hash.split("?")[0] === "#!/manage/display" && String(performance.timeOrigin) === documentKey && String(view?.updater.get().user?.meta?.memberId ?? "") === account;
  if (!root || !same()) return null;
  if (new URLSearchParams(location.hash.split("?")[1] ?? "").has("tds") && root.params.tab !== kind) return null;
  const cache = window.seajs?.cache;
  const module2 = (suffix) => {
    const m = Object.values(cache ?? {}).find((x) => x.uri?.endsWith(suffix));
    return m?.exports?.default ?? m?.exports;
  };
  const helpers = module2("/manage/common/list.js");
  const config = root.tabMap?.[kind];
  if (kind === "creative" && !config?.properties?.creativeV2) return null;
  const nativePath = `/manage/display/${kind === "creative" ? "creativeV2" : kind}-list.js`;
  let native = module2(nativePath);
  if (!helpers?.prepareReportInfo || !helpers.prepareConditionInfo || !helpers.prepareDefInfo || !config) return null;
  if (!native?.prototype?.prepareSelfInfo) {
    const pending = Object.values(cache ?? {}).find((x) => x.uri?.endsWith(nativePath));
    if (!window.seajs?.use) return null;
    const moduleId = pending?.uri ?? `onebp/views/pages${nativePath.slice(0, -3)}`;
    const loaded = await new Promise((resolve) => {
      const timeout = setTimeout(() => resolve(null), 15e3);
      try {
        window.seajs.use(moduleId, (exports2) => {
          clearTimeout(timeout);
          resolve(exports2?.default ?? exports2);
        });
      } catch {
        clearTimeout(timeout);
        resolve(null);
      }
    });
    native = loaded;
    if (!native?.prototype?.prepareSelfInfo || !same()) return null;
  }
  let failed = false;
  let timer;
  let rejectRead = () => {
  };
  const fail2 = new Promise((_, reject) => {
    rejectRead = (error) => {
      failed = true;
      reject(error);
    };
    timer = setTimeout(() => rejectRead(Error("CONFIG_TIMEOUT")), 15e3);
  });
  const data = { all: root.all, bPermissionsMap: root.bPermissionsMap };
  const facade = {
    constant: native.prototype.constant,
    updater: { get: (key) => key ? data[key] : data },
    // The native condition parser accepts a callback. Reject errors before it can turn them into empty defaults.
    fetch: (requests, callback) => {
      const safe = requests.map((request) => {
        if (request.name !== "horizontaltool_getFilterCondition_post") throw Error("UNEXPECTED_CONFIG_REQUEST");
        const { filterMap: _ignored, ...params } = request.params;
        return { ...request, params };
      });
      view.fetch(safe).then((bags) => callback(null, ...bags), rejectRead);
    },
    onebpnb: async ({ configTypeAlias }) => {
      const configType = root.all.configTypeMap?.[configTypeAlias];
      if (configType === void 0) {
        rejectRead(Error("CONFIG_TYPE_MISSING"));
        return null;
      }
      try {
        const [bag] = await view.fetch([{ name: "member_getMemberConfig_post", params: { bizCode: root.all.bizCode, configType } }]);
        const records = bag.get("data.memberConfig");
        if (!Array.isArray(records)) throw Error("CONFIG_INCOMPLETE");
        return records.find((x) => String(x.configType) === String(configType))?.configValue ?? null;
      } catch (e) {
        rejectRead(e);
        return null;
      }
    }
  };
  const options = { biz: root.biz, parentParams: { ...root.params, tab: kind }, adcConfig: config, infoList: config.infoList, fieldList: config.fieldList };
  try {
    return await Promise.race([fail2, (async () => {
      Object.assign(data, await helpers.prepareReportInfo.call(facade, options));
      if (failed || !same()) return null;
      Object.assign(data, await helpers.prepareConditionInfo.call(facade, options));
      if (failed || !same()) return null;
      Object.assign(data, await native.prototype.prepareSelfInfo.call(facade, options));
      Object.assign(data, await helpers.prepareDefInfo.call(facade, options));
      if (!same() || !Array.isArray(data.selectedTdCodeList) || !data.selectedTdCodeList.length) return null;
      const filters = Object.fromEntries(Object.entries(data.defaultParams).filter(([k]) => !["offset", "pageSize"].includes(k)).map(([k, v]) => [k, v?.mxv ?? v]));
      return { kind, filters, fields: data.selectedTdCodeList };
    })()]);
  } catch {
    return null;
  } finally {
    if (timer !== void 0) clearTimeout(timer);
  }
}
var defaultsScript4 = (account, documentKey, kind) => `(${readDefaults4.toString()})(${JSON.stringify(account)},${JSON.stringify(documentKey)},${JSON.stringify(kind)})`;

// packages/tx/wxt/display-manage/index.ts
var views5 = /* @__PURE__ */ new Map();
var defaults4 = /* @__PURE__ */ new Map();
var prompts4 = {
  trend: { label: "\u5206\u6790\u63A8\u5E7F\u8D8B\u52BF", text: "\u5206\u6790\u6838\u5FC3\u6C47\u603B\u548C\u65F6\u95F4\u8D8B\u52BF\uFF0C\u627E\u51FA\u660E\u663E\u53D8\u5316\u4E0E\u9700\u8981\u5173\u6CE8\u7684\u65F6\u6BB5\u3002\u6709\u5BF9\u6BD4\u6570\u636E\u65F6\u518D\u8BF4\u660E\u53D8\u5316\uFF0C\u4E0D\u628A\u7F3A\u503C\u5F53\u6210\u96F6\u3002" },
  campaign: { label: "\u54EA\u4E9B\u8BA1\u5212\u9700\u8981\u8C03\u6574", text: "\u6BD4\u8F83\u5F53\u524D\u7B5B\u9009\u4E0B\u5404\u8BA1\u5212\u7684\u82B1\u8D39\u3001\u6210\u4EA4\u3001\u6295\u4EA7\u7B49\u5B9E\u9645\u6307\u6807\uFF0C\u627E\u51FA\u503C\u5F97\u7EE7\u7EED\u6295\u5165\u548C\u9700\u8981\u68C0\u67E5\u7684\u8BA1\u5212\uFF0C\u5E76\u8BF4\u660E\u4F9D\u636E\u3002" }
};
function buildResult5(c, s, old, defaultScopes = {}) {
  const same = old && scope6(old.snapshot) === scope6(s);
  const lists = same ? { ...old.lists } : {}, scopes = same ? { ...old.scopes } : { ...defaultScopes };
  for (const kind of ["campaign", "adgroup", "creative"]) if (!scopes[kind] && defaultScopes[kind]) scopes[kind] = defaultScopes[kind];
  if (s.list && ["ready", "empty"].includes(s.list.status)) {
    lists[s.list.kind] = s.list;
    scopes[s.list.kind] = s.list;
  }
  const kinds = Object.keys(LABELS5), key = `wxt:display-manage:${hash6(scope6(s))}`;
  const resources = kinds.map((kind) => {
    const expected = kind === "trend" ? void 0 : scopes[kind], list = kind === "trend" ? void 0 : lists[kind];
    const cache = kind === "trend" || expected ? identity6(s, kind, expected) : null;
    const block = kind !== "trend" && (s.list?.kind !== kind || !list || list.total > list.size || list.offset > 0);
    return {
      id: `${key}:${kind}:${cache?.sourceIdentity ?? "pending"}`,
      title: LABELS5[kind],
      type: "data-table",
      previewable: true,
      actions: [{ id: "download", type: "download", capability: ACTION6, label: "\u5BFC\u51FA", defaultState: "ready", tooltip: `\u70B9\u51FB\u5BFC\u51FA${LABELS5[kind]}`, payload: { kind, snapshot: s, expected }, metadata: {
        initialProgress: INITIAL_PROGRESS5,
        blockInteraction: block,
        cancelOnDeactivate: true,
        cancelCapability: CANCEL6,
        cancelActionId: "cancel-display-export",
        silentCancelErrorCodes: "ACTION_CANCELLED",
        runningMessage: `\u6B63\u5728\u51C6\u5907${LABELS5[kind]}`,
        runningLabel: "\u5BFC\u51FA\u4E2D",
        doneLabel: "\u9884\u89C8",
        doneTooltip: "\u5DF2\u5BFC\u51FA\uFF0C\u70B9\u51FB\u9884\u89C8",
        errorLabel: "\u91CD\u8BD5",
        ...cache ? { cacheResourceKind: cache.resourceKind, cacheSourceIdentity: cache.sourceIdentity, cacheDateBucket: false, cacheLabel: LABELS5[kind] } : {}
      } }],
      metadata: { cardActionId: "download", doneAction: "preview" }
    };
  });
  const opening = same ? old.opening : [
    `**\u4EBA\u7FA4\u63A8\u5E7F**

\u5E97\u94FA\uFF1A**${s.shopName}**

\u5468\u671F\uFF1A${period6(s)}`,
    "\u7528 @\u4EBA\u7FA4\u63A8\u5E7F\u6C47\u603B\u6570\u636E \u67E5\u770B\u6C47\u603B\u548C\u65F6\u95F4\u53D8\u5316\uFF0C\u7528 @\u8BA1\u5212\u6570\u636E \u6BD4\u8F83\u8BA1\u5212\u8868\u73B0\uFF0C\u627E\u5230\u9700\u8981\u5173\u6CE8\u7684\u6295\u653E\u95EE\u9898\u3002"
  ].filter(Boolean).join("\n\n");
  const suggestions = ["trend", "campaign"].filter((kind) => kind === "trend" || lists.campaign?.status !== "empty").map((kind) => {
    const r = resources[kinds.indexOf(kind)];
    return { id: `analyze-${kind}`, label: prompts4[kind].label, prompt: `@${r.title} \u6570\u636E\u5468\u671F\uFF1A${period6(s)}\u3002${prompts4[kind].text}\u4EC5\u4F9D\u636E\u6587\u4EF6\u4E2D\u5DF2\u6709\u6570\u636E\uFF1B\u4E0D\u8DB3\u65F6\u8BF4\u660E\u9650\u5236\uFF0C\u4E0D\u7F16\u9020\u539F\u56E0\u3002\u53EA\u7ED9\u5EFA\u8BAE\uFF0C\u4E0D\u6267\u884C\u6295\u653E\u4FEE\u6539\u3002`, requiredResources: [{ resourceId: r.id, actionId: "download" }] };
  });
  const result = { data: s, viewModel: {
    schemaVersion: 1,
    site: "generic",
    platform: "taobao-family",
    module: "wxt-display-manage",
    pageType: "seller-admin",
    identity: { key, stableKey: key, sourceUrl: c.url, sourceTitle: "\u4E07\u76F8\u53F0 \xB7 \u4EBA\u7FA4\u63A8\u5E7F", entityType: "report", entityId: "display-manage" },
    scope: { entityKey: key, cacheKey: key },
    refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    card: { title: "\u4E07\u76F8\u53F0 > \u8425\u9500\u63D2\u4EF6", info: { title: "\u4EBA\u7FA4\u63A8\u5E7F", tags: [s.shopName, period6(s)].filter(Boolean) }, sections: [{ kind: "resources", id: "display-exports", title: "\u5BFC\u51FA\u62A5\u8868", resourceIds: resources.map((r) => r.id) }] },
    resources,
    references: resources.map((r) => ({ token: `@${r.title}`, label: r.title, resourceId: r.id, bindToResource: true, onPrepareError: "stop" })),
    suggestions,
    interaction: { composerEnabled: true },
    message: opening
  } };
  return { snapshot: s, lists, scopes, opening, result };
}
async function read5(c) {
  if (!matches7(c.url)) return null;
  const s = await c.eval(PROBE6);
  try {
    validateScope5(s);
  } catch {
    return null;
  }
  const tab = String(c.tabId ?? c.pageIdentity), old = views5.get(tab);
  if (busy5(c.tabId ?? null) && old && scope6(old.snapshot) === scope6(s)) return old.result;
  if (s.pageLoading || s.trend.status !== "ready" || !s.metrics.length || !s.list || !["ready", "empty"].includes(s.list.status)) return null;
  const recovered = {};
  for (const kind of ["campaign", "adgroup", "creative"]) {
    if (s.list.kind === kind || old?.snapshot.documentKey === s.documentKey && scope6(old.snapshot) === scope6(s) && old.scopes[kind]) continue;
    const id2 = canonical7([s.documentKey, s.account, kind]);
    if (!defaults4.has(id2)) {
      const entry = { value: null };
      defaults4.set(id2, entry);
      void Promise.resolve().then(() => c.eval(defaultsScript4(s.account, s.documentKey, kind))).then((value2) => {
        entry.value = value2;
      }, () => {
      });
    }
    const value = defaults4.get(id2)?.value;
    if (value) recovered[kind] = value;
  }
  const latest = await c.eval(PROBE6);
  if (latest.documentKey !== s.documentKey || scope6(latest) !== scope6(s) || latest.pageLoading || latest.trend.status !== "ready" || !latest.list || !["ready", "empty"].includes(latest.list.status)) return null;
  const result = buildResult5(c, latest, old?.snapshot.documentKey === latest.documentKey ? old : void 0, recovered);
  views5.set(tab, result);
  if (views5.size > 30) views5.delete(views5.keys().next().value);
  if (defaults4.size > 60) defaults4.delete(defaults4.keys().next().value);
  return result.result;
}
async function extract6(c) {
  try {
    while (matches7(c.url)) {
      const result = await read5(c);
      if (result) return result;
      await c.sleep(1500);
      if (!matches7(String(await c.eval("location.href")))) return null;
    }
  } catch {
    return null;
  }
  return null;
}
var displayManagePage = { id: "wxt:display-manage", match: (c) => matches7(c.url), extract: extract6, actions: { [ACTION6]: runAction5, [CANCEL6]: runAction5 }, observations: (c) => matches7(c.url) ? [{ id: "display-state", mode: "poll", lifecycle: "page", intervalMs: 1500, runImmediately: true }] : [], observe: (c) => c.event.mode === "poll" ? read5(c) : Promise.resolve(null) };

// packages/tx/wxt/search-manage/index.ts
var import_plugins11 = require("@dabi/plugins");

// packages/tx/wxt/search-manage/actions.ts
var import_plugins10 = require("@dabi/plugins");

// packages/tx/wxt/search-manage/model.ts
var LABELS6 = { trend: "\u63A8\u5E7F\u8D8B\u52BF", campaign: "\u8BA1\u5212\u6570\u636E", adgroup: "\u5355\u5143\u6570\u636E" };
function matches8(url) {
  try {
    const u = new URL(url);
    return u.origin === "https://one.alimama.com" && u.pathname === "/index.html" && u.hash.split("?")[0] === "#!/manage/search" && !u.username && !u.password;
  } catch {
    return false;
  }
}
var canonical8 = (v) => JSON.stringify(v, (_k, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x);
function hash7(v) {
  let h = 0xcbf29ce484222325n;
  for (const b of new TextEncoder().encode(canonical8(v))) h = BigInt.asUintN(64, (h ^ BigInt(b)) * 0x100000001b3n);
  return h.toString(16);
}
var scope7 = (s) => canonical8([s.account, s.start, s.end, s.attributionKey]);
var period7 = (s) => `${s.start} \u81F3 ${s.end}`;
function listScope6(l) {
  const ignored = /* @__PURE__ */ new Set(["offset", "pageSize", "orderBy", "orderField", "adgroupRequired", "adzoneRequired", "queryRuleAuto"]);
  const filters = Object.fromEntries(Object.entries(l.filters).filter(([k, v]) => !ignored.has(k) && v != null && v !== "" && v !== "_replace_none" && (!Array.isArray(v) || v.length) && (k !== "searchKey" || !!l.filters.searchValue)).map(([k, v]) => [k, Array.isArray(v) ? v.map(String).sort() : String(v)]));
  return canonical8([l.kind, filters, l.fields]);
}
function identity7(s, kind, list = s.list) {
  if (kind !== "trend" && list?.kind !== kind) throw Error("LIST_NOT_OBSERVED");
  return {
    targetKey: `wxt:search-manage:${hash7(scope7(s))}`,
    resourceKind: `wxt.search-manage.${kind}`,
    cacheDateBucket: false,
    sourceIdentity: hash7([scope7(s), kind, kind === "trend" ? [s.metrics.map((m) => m.code), s.comparison, s.comparisonDates] : listScope6(list)])
  };
}
function validateScope6(s) {
  if (s.status !== "ready" || !s.account || !/^\d{4}-\d{2}-\d{2}$/.test(s.start) || !/^\d{4}-\d{2}-\d{2}$/.test(s.end) || s.start > s.end || !s.attributionKey) throw Error("SCOPE_NOT_READY");
}
function validateList6(l) {
  if (!["ready", "empty"].includes(l.status) || !Number.isInteger(l.total) || l.total < 0 || !Number.isInteger(l.offset) || l.offset < 0 || !Number.isInteger(l.size) || l.size <= 0 || !l.columns.length) throw Error("LIST_NOT_READY");
  if (l.rows.length !== Math.min(l.size, Math.max(0, l.total - l.offset)) || l.rows.some((r) => !r.id || r.cells.length !== l.columns.length)) throw Error("LIST_INCOMPLETE");
}
function reportTable6(s, kind, list) {
  validateScope6(s);
  if (s.pageLoading) throw Error("PAGE_LOADING");
  const rows = [["\u5173\u952E\u8BCD\u63A8\u5E7F", LABELS6[kind]], ["\u5E97\u94FA", s.shopName], ["\u6570\u636E\u5468\u671F", period7(s)], ["\u7EDF\u8BA1\u53E3\u5F84", s.attribution]];
  if (kind === "trend") {
    if (s.trend.status !== "ready" || !s.metrics.length || !s.trend.rows.length) throw Error("TREND_NOT_READY");
    if (s.comparison) rows.push(["\u5BF9\u6BD4\u5468\u671F", s.comparisonDates.join("\u3001")]);
    rows.push([], ["\u6838\u5FC3\u6570\u636E"], ["\u6307\u6807", "\u5F53\u524D\u5468\u671F\u6570\u503C", ...s.comparison ? ["\u5BF9\u6BD4\u5468\u671F\u6570\u503C", "\u6DA8\u8DCC\u5E45"] : []]);
    rows.push(...s.metrics.map((m) => [m.name, m.value, ...s.comparison ? [m.comparison, m.change] : []]));
    rows.push([], ["\u8D8B\u52BF\u660E\u7EC6"], s.trend.headers, ...s.trend.rows);
  } else {
    if (!list || list.kind !== kind) throw Error("LIST_NOT_READY");
    validateList6({ ...list, offset: 0, size: Math.max(list.total, 1) });
    if (!list.rows.length) throw Error("NO_DATA");
    rows.push(["\u7B5B\u9009\u6761\u4EF6", list.filterLabels.join("\uFF1B") || "\u5168\u90E8"], ["\u8BB0\u5F55\u6570", String(list.total)], [], list.columns, ...list.rows.map((r) => r.cells));
  }
  const width = Math.max(...rows.map((r) => r.length));
  return { fileName: `\u5173\u952E\u8BCD\u63A8\u5E7F_${LABELS6[kind]}_${s.start}_${s.end}.csv`, columns: Array.from({ length: width }, (_, i) => ({ key: String(i), header: "", format: "text" })), rows: rows.map((r) => Object.fromEntries(Array.from({ length: width }, (_, i) => [String(i), r[i] ?? ""]))) };
}

// packages/tx/wxt/search-manage/probe.ts
function readSearch() {
  const s = { status: "unavailable", documentKey: String(performance.timeOrigin), account: "", shopName: "", start: "", end: "", attribution: "", attributionKey: "", pageLoading: true, comparison: false, comparisonDates: [], metrics: [], trend: { status: "loading", headers: [], rows: [] } };
  if (location.origin !== "https://one.alimama.com" || location.hash.split("?")[0] !== "#!/manage/search") return s;
  const clean = (x) => String(x ?? "").replace(/[\ue000-\uf8ff]/g, "").replace(/\s+/g, " ").trim();
  const value = (x) => {
    const t = clean(x);
    return /^[-—–]$/.test(t) ? "" : t;
  };
  const find = (path, parent = document) => Array.from(parent.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === path);
  const state = (e) => Object.values(e?.vframe ?? {}).find((v) => v?.updater?.get)?.updater.get();
  const rootEl = find("onebp/views/pages/manage/search"), root = state(rootEl), params = root?.params;
  if (!params?.startTime || !params.endTime || !root?.user?.meta?.memberId) {
    s.status = "loading";
    return s;
  }
  s.account = String(root.user.meta.memberId);
  s.shopName = clean(root.user.meta.nickName).split(/[:：]/, 1)[0];
  s.start = params.startTime;
  s.end = params.endTime;
  s.attribution = clean(root.reportFilters?.tip);
  s.attributionKey = JSON.stringify([params.bizCode, params.effectEqual ?? null, params.unifyType ?? null, s.attribution]);
  s.status = "ready";
  s.pageLoading = Array.from(document.querySelectorAll("[data-loading-owner]")).some((e) => {
    const owner = e.getAttribute("data-loading-owner"), style = getComputedStyle(e);
    return owner && (owner === rootEl?.id || !!rootEl?.querySelector(`[id="${owner}"]`)) && style.display !== "none" && style.visibility !== "hidden" && style.opacity !== "0";
  });
  const samePeriod = (p) => p?.startTime === s.start && p?.endTime === s.end;
  const fieldsEl = find("onebp/views/pages/manage/common/fields", rootEl), f = state(fieldsEl);
  const chartEl = find("cross-template/views/pages/report/number-chart", fieldsEl) ?? find("cross-template/views/pages/report/number-field", fieldsEl), c = state(chartEl);
  const format = (field, raw, displayed) => {
    const visible = value(displayed);
    if (!visible) return "";
    if (typeof raw === "number" && Number.isFinite(raw)) {
      if (/点击.*(?:花费|成本)|平均点击单价/.test(field.name ?? "")) return raw.toFixed(4);
      if (field.properties?.formater === "formatPer") return `${(raw * 100).toFixed(2)}%`;
    }
    return visible;
  };
  const percent = (x) => {
    const t = value(x);
    return /^[+-]?\d+(?:\.\d+)?%$/.test(t) ? `${t.startsWith("+") ? "+" : ""}${Number(t.slice(0, -1)).toFixed(2)}%` : t;
  };
  if (c && f && samePeriod(c.params) && samePeriod(f.parentParams) && c.params.bizCode === params.bizCode) {
    s.comparison = c.vs === true;
    s.comparisonDates = s.comparison ? (c.thedateList ?? []).filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && d !== s.start) : [];
    const metrics = Array.from(chartEl.querySelectorAll('[mx-view^="magix-ports/gallery/mx-number/item?"]'));
    s.metrics = metrics.map((e) => {
      const item = state(e)?.item, parts = Array.from(e.children), field = c.fields?.find((x) => x.code === item?.code);
      return { code: String(item?.code ?? ""), name: clean(item?.text || item?.name), value: format(field, field?.nums?.[0], parts[0]?.lastElementChild?.textContent), comparison: s.comparison ? format(field, field?.nums?.[1], parts[1]?.lastElementChild?.textContent) : "", change: s.comparison ? percent(parts[2]?.lastElementChild?.textContent) : "" };
    });
    const table3 = chartEl.querySelector("table"), headers = Array.from(table3?.querySelectorAll("thead th") ?? []).map((e) => clean(e.textContent));
    const rows = Array.from(table3?.querySelectorAll("tbody tr") ?? []);
    const codes = (c.fields ?? []).map((x) => String(x.code));
    const valid = codes.length && JSON.stringify(codes) === JSON.stringify(s.metrics.map((m) => m.code)) && headers.length === codes.length + 1 && headers.slice(1).every((h, i) => h === s.metrics[i].name);
    const dateFor = (axis, base) => /^\d{2}:\d{2}$/.test(axis) && s.start === s.end ? `${base} ${axis}` : axis;
    if (valid && rows.length && rows.every((r) => r.cells.length === headers.length)) {
      s.trend.headers = [s.start === s.end ? "\u65E5\u671F\u65F6\u95F4" : "\u65E5\u671F", ...s.comparison && s.comparisonDates.length === 1 ? ["\u5BF9\u6BD4\u65E5\u671F\u65F6\u95F4"] : [], ...s.metrics.flatMap((m) => s.comparison ? [`${m.name}\uFF08\u672C\u671F\uFF09`, `${m.name}\uFF08\u5BF9\u6BD4\u671F\uFF09`, `${m.name}\uFF08\u6DA8\u8DCC\u5E45\uFF09`] : [m.name])];
      s.trend.rows = rows.map((r) => {
        const axis = clean(r.cells[0].textContent), key = /^\d{2}:\d{2}$/.test(axis) ? String(Number(axis.slice(0, 2))) : axis;
        return [dateFor(axis, s.start), ...s.comparison && s.comparisonDates.length === 1 ? [dateFor(axis, s.comparisonDates[0])] : [], ...Array.from(r.cells).slice(1).flatMap((td, i) => {
          const current2 = td.children[0], comparison = td.children[1], field = c.fields[i];
          const text2 = current2 ? Array.from(current2.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join("") : td.textContent;
          const number = format(field, c.listMap?.[key]?.[field.code], text2);
          return s.comparison ? [number, format(field, c.vsListMap?.[key]?.[field.code], comparison?.textContent), percent(current2?.querySelector("span")?.textContent)] : [number];
        })];
      });
      const axes = s.trend.rows.map((r) => r[0]), expected = s.start === s.end ? 24 : Math.round((Date.parse(s.end) - Date.parse(s.start)) / 864e5) + 1;
      s.trend.status = axes.length === expected && new Set(axes).size === expected && axes.every((x) => x.slice(0, 10) >= s.start && x.slice(0, 10) <= s.end) ? "ready" : "loading";
    }
    if (!table3 && chartEl?.getAttribute("mx-view")?.split("?")[0] === "cross-template/views/pages/report/number-field") {
      const points = c.chartData, hourly = s.start === s.end;
      const expected = hourly ? 24 : Math.round((Date.parse(s.end) - Date.parse(s.start)) / 864e5) + 1;
      const equalValue = (a, b) => a == null ? b == null : typeof a === "number" && typeof b === "number" ? Math.abs(a - b) < 1e-7 : a === b;
      const key = (r) => hourly ? String(r.hourId) : String(r.thedate);
      const aligned = (list, compare) => {
        if (new Set(list.map(key)).size !== list.length) return false;
        return list.every((r) => {
          const date2 = String(r.thedate).slice(0, 10), point = points.find((p) => key(p) === key(r));
          return (compare ? date2 === s.comparisonDates[0] : date2 >= s.start && date2 <= s.end) && point && codes.every((code) => {
            const shown = point[(compare ? "vs_" : "") + code], raw = r[code];
            return raw == null && shown === 0 || equalValue(shown, raw);
          });
        });
      };
      const ready3 = codes.length && JSON.stringify(codes) === JSON.stringify(s.metrics.map((m) => m.code)) && JSON.stringify(codes) === JSON.stringify(f.curTab?.selectedFieldCodeList) && Array.isArray(points) && points.length === expected && new Set(points.map((p) => p.time)).size === expected && points.every((p, i) => hourly ? p.time === `${String(i).padStart(2, "0")}:00` && p.hourId === i : p.time === new Date(Date.parse(s.start) + i * 864e5).toISOString().slice(0, 10)) && Array.isArray(f.list) && f.sum != null && (!s.comparison || hourly && s.comparisonDates.length === 1 && Array.isArray(f.vsList) && f.vsSum != null) && c.fields.every((field) => equalValue(field.nums?.[0], f.sum[field.code]) && (!s.comparison || equalValue(field.nums?.[1], f.vsSum[field.code]))) && aligned(f.list, false) && (!s.comparison || aligned(f.vsList, true)) && c.fields.every((field) => typeof c.FormatFn?.[field.properties?.formater] === "function") && (!s.comparison || typeof c.vsFn === "function");
      if (ready3) {
        const native = (raw, field) => raw == null || raw === "" ? "" : value(c.FormatFn[field.properties.formater](raw));
        const stripHtml = (html) => {
          const template = document.createElement("template");
          template.innerHTML = String(html ?? "");
          return value(Array.from(template.content.childNodes).map((n) => n.textContent ?? "").join(""));
        };
        s.trend.headers = [hourly ? "\u65E5\u671F\u65F6\u95F4" : "\u65E5\u671F", ...s.comparison ? ["\u5BF9\u6BD4\u65E5\u671F\u65F6\u95F4"] : [], ...s.metrics.flatMap((m) => s.comparison ? [`${m.name}\uFF08\u672C\u671F\uFF09`, `${m.name}\uFF08\u5BF9\u6BD4\u671F\uFF09`, `${m.name}\uFF08\u6DA8\u8DCC\u5E45\uFF09`] : [m.name])];
        s.trend.rows = points.map((point) => [dateFor(point.time, s.start), ...s.comparison ? [dateFor(point.time, s.comparisonDates[0])] : [], ...c.fields.flatMap((field) => {
          const raw = point[field.code], other = point["vs_" + field.code], ownText = native(raw, field), otherText = native(other, field);
          return [format(field, raw, ownText), ...s.comparison ? [format(field, other, otherText), ownText && otherText ? percent(stripHtml(c.vsFn(ownText, otherText))) : ""] : []];
        })]);
        s.trend.status = "ready";
      }
    }
  }
  const kind = params.tab === "adgroup" ? "adgroup" : params.tab === "campaign" ? "campaign" : null;
  if (!kind) return s;
  const listEl = find(`onebp/views/pages/manage/search/${kind}-list`, rootEl), l = state(listEl);
  if (!l || !listEl) return s;
  const ths = Array.from(listEl.querySelectorAll("thead th")).slice(1), rawList = Array.isArray(l.list) ? l.list : [];
  const dataRows = Array.from(listEl.querySelectorAll("tbody tr")).filter((tr) => tr.querySelector('input[type="checkbox"]'));
  const fields = l.selectedTdList ?? [];
  const fieldFor = (h) => fields.find((x) => x.code === h.getAttribute("mx-stickytable-drag"));
  const entityColumns = kind === "campaign" ? ["\u8BA1\u5212\u540D", "\u8BA1\u5212ID", "\u6240\u5728\u8BA1\u5212\u7EC4", "\u63A8\u5E7F\u6807\u7B7E"] : ["\u5355\u5143\u540D\u79F0", "\u5355\u5143ID", "\u5355\u5143\u7C7B\u578B", "\u8BA1\u5212\u540D", "\u8BA1\u5212ID", "\u63A8\u5E7F\u6807\u7B7E"];
  const columns2 = ths.flatMap((h, i) => i === 0 ? ["\u72B6\u6001"] : i === 1 ? entityColumns : [clean(fieldFor(h)?.nameFn || fieldFor(h)?.name || h.textContent).replace(/点击降序|点击升序/g, "").trim()]);
  const records = dataRows.map((tr, index) => {
    const raw = rawList[index], id2 = String(raw?.[kind === "campaign" ? "campaignId" : "adgroupId"] ?? "");
    const domId = tr.querySelector('input[type="checkbox"]')?.value;
    const st = state(find("magix-ports/gallery/mx-status/index", tr));
    const status = clean(st?.info?.text || st?.cur?.text || st?.list?.find((x) => x.value === st.selected)?.text);
    const tag = value(find("onebp/views/pages/manage/common/tag", tr)?.innerText);
    const entityText = clean(Array.from(tr.cells[2]?.querySelectorAll("div,span") ?? []).find((e) => e.children.length === 0 && /类型[：:]/.test(e.textContent ?? ""))?.textContent);
    const type = kind === "adgroup" ? /类型[：:]\s*([^\s]+)/.exec(entityText)?.[1] ?? "" : "";
    const entities = kind === "campaign" ? [value(raw?.campaignName), id2, value(raw?.campaignGroupName), tag] : [value(raw?.adgroupName), id2, type, value(raw?.campaignName), value(raw?.campaignId), tag];
    const cells = Array.from(tr.cells).slice(1).flatMap((td, i) => {
      if (i === 0) return [status];
      if (i === 1) return entities;
      const field = fieldFor(ths[i]), code = field?.code;
      if (code && !code.startsWith("display_")) return [format(field, raw?.reportInfo?.[code], td.innerText)];
      const clone = td.cloneNode(true);
      clone.querySelectorAll('button,input,[mx-view^="magix-ports/gallery/mx-alink/"]').forEach((e) => e.remove());
      return [value(clone.textContent)];
    });
    return { id: id2 === domId ? id2 : "", cells };
  });
  const { offset, pageSize, ...filters } = l.params ?? {};
  const filterLabels = Object.keys(l.filterNames ?? {}).flatMap((k) => {
    if (["queryRuleAuto", "adgroupRequired", "adzoneRequired"].includes(k)) return [];
    const v = filters[k];
    if (v == null || v === "_replace_none" || v === "" || Array.isArray(v) && !v.length) return [];
    const names = (Array.isArray(v) ? v : String(v).split(",")).map((x) => l.filterCodeNames?.[k]?.[String(x)]).filter(Boolean);
    return names.length ? [`${clean(l.filterNames[k])}\uFF1A${names.join("\u3001")}`] : [];
  });
  if (filters.searchValue) filterLabels.push(`${clean(l.searchList?.find((x) => x.code === filters.searchKey)?.name || "\u641C\u7D22")}\uFF1A${clean(filters.searchValue)}`);
  const sortLabel = fields.find((x) => x.code === filters.orderField)?.name;
  if (sortLabel) filterLabels.push(`\u6392\u5E8F\uFF1A${clean(sortLabel)}${filters.orderBy === "asc" ? "\u5347\u5E8F" : "\u964D\u5E8F"}`);
  const pagination = state(Array.from(listEl.querySelectorAll('[mx-view^="magix-ports/gallery/mx-pagination/index"]')).find((e) => e.vframe?.pId === listEl.id));
  const condition = l.submitParams?.rptQuery?.conditionList?.[0];
  const metricFields = ths.slice(2).map(fieldFor).filter((field) => field?.code && !field.code.startsWith("display_"));
  const rowConditions = rawList.every((r, index) => {
    const emptyReport = (report) => metricFields.every((field) => report?.[field.code] == null || report[field.code] === "");
    const blankCells = ths.slice(2).every((h, i) => {
      const field = fieldFor(h);
      return !field?.code || field.code.startsWith("display_") || !value(dataRows[index]?.cells[i + 3]?.textContent);
    });
    const noPeriodData = kind === "adgroup" && metricFields.length > 0 && emptyReport(r.reportInfo) && blankCells;
    const validReport = (report) => samePeriod(report?.condition) || noPeriodData && report?.condition == null && emptyReport(report);
    return (r.reportInfoList ?? []).every(validReport) && (r.reportInfo?.condition == null ? kind !== "adgroup" || validReport(r.reportInfo) : samePeriod(r.reportInfo.condition));
  });
  const extrasReady = kind !== "campaign" || !rawList.length || Array.isArray(l.entityList) && l.entityList.length === rawList.length && l.entityList.every((r, i) => String(r.campaignId) === String(rawList[i].campaignId)) && l.faultDataMap != null;
  const pageReady = l.count === 0 && rawList.length === 0 && l.modelData?.list?.length === 0 && offset === 0 || !!pagination && pagination.size === pageSize && (pagination.page - 1) * pageSize === offset && pagination.total === l.count;
  const ready2 = !s.pageLoading && extrasReady && Array.isArray(l.modelData?.list) && l.modelData.count === l.count && samePeriod(l.parentParams) && l.parentParams.tab === kind && (kind !== "campaign" || samePeriod(condition) && l.submitParams.offset === offset && l.submitParams.pageSize === pageSize) && pageReady && rawList.length === records.length && records.every((r) => r.id && r.cells.length === columns2.length && r.cells[0] && r.cells[1]) && rowConditions;
  s.list = { kind, status: ready2 ? l.count === 0 ? "empty" : "ready" : "loading", offset, size: pageSize, total: l.count, filters, filterLabels, fields: fields.map((x) => x.code), columns: columns2, rows: records, sizes: l.pageSizes ?? [] };
  return s;
}
var PROBE7 = `(${readSearch.toString()})()`;
function operateSearch(operation, target) {
  const els = (root, selector) => Array.from(root.querySelectorAll(selector));
  let element;
  if (operation === "tab") element = els(document, "a[mx-click]").find((e) => e.id.endsWith(`_${target}`) && ["campaign", "adgroup"].includes(target));
  else if (operation === "size") element = els(document, "[mx-click]").find((e) => e.textContent?.trim() === `${target}\u6761/\u9875` && e.getClientRects().length > 0);
  else {
    const root = document.querySelector('[mx-view^="onebp/views/pages/manage/search/campaign-list"], [mx-view^="onebp/views/pages/manage/search/adgroup-list"]');
    const p = root && els(root, '[mx-view^="magix-ports/gallery/mx-pagination/index"]').find((e) => e.vframe?.pId === root.id);
    if (!p) return false;
    if (operation === "size-open") element = p.querySelector(".mx-trigger");
    else {
      element = els(p, "a[mx-click]").find((e) => e.textContent?.trim() === target);
      if (!element) {
        const input = p.querySelector("input");
        if (!input) return false;
        input.value = target;
        input.dispatchEvent(new Event("change", { bubbles: true }));
        element = els(p, "button").find((e) => e.textContent?.trim() === "\u8DF3\u8F6C");
      }
    }
  }
  if (!element || element.getAttribute("aria-disabled") === "true") return false;
  element.click();
  return true;
}
var operationScript6 = (op, target = "") => `(${operateSearch.toString()})(${JSON.stringify(op)},${JSON.stringify(target)})`;

// packages/tx/wxt/search-manage/actions.ts
var ACTION7 = "wxt.search-manage.export";
var CANCEL7 = "wxt.search-manage.cancel";
var INITIAL_PROGRESS6 = 8;
var active7 = /* @__PURE__ */ new Map();
var busy6 = (tab) => active7.has(tab);
var randomWait6 = () => 5e3 + Math.floor(Math.random() * 3001);
var pause7 = (ms, signal) => new Promise((resolve, reject) => {
  signal.throwIfAborted();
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
function assertScope6(initial, current2) {
  validateScope6(current2);
  if (scope7(current2) !== scope7(initial) || current2.documentKey !== initial.documentKey) throw Error("ACTION_CANCELLED");
}
var applied6 = (l) => canonical8([listScope6(l), l.filters.orderField, l.filters.orderBy, l.columns]);
async function prepareList6(initial, kind, io, expected) {
  const read10 = async () => {
    const s = await io.read();
    assertScope6(initial, s);
    return s;
  };
  let current2 = await read10();
  if (current2.list?.kind !== kind) {
    await io.wait(randomWait6());
    current2 = await read10();
    if (current2.pageLoading) throw Error("PAGE_LOADING");
    if (!await io.operate("tab", kind)) throw Error("CONTROL_UNAVAILABLE");
  }
  let previous = "";
  for (let n = 0; n < 60; n++) {
    current2 = await read10();
    const l = current2.list;
    if (!current2.pageLoading && l?.kind === kind && ["ready", "empty"].includes(l.status)) {
      validateList6(l);
      if (expected && listScope6(expected) !== listScope6(l)) throw Error("CONDITIONS_CHANGED");
      const key = canonical8(l);
      if (key === previous) return current2;
      previous = key;
    } else previous = "";
    await io.wait(500);
  }
  throw Error("LIST_LOAD_TIMEOUT");
}
async function collectList6(initial, kind, io) {
  let current2 = initial;
  if (current2.pageLoading || current2.list?.kind !== kind) throw Error("LIST_NOT_READY");
  validateList6(current2.list);
  const baseline = current2.list;
  if (!baseline.total) throw Error("NO_DATA");
  const read10 = async () => {
    const s = await io.read();
    assertScope6(initial, s);
    if (!s.list || s.list.kind !== kind || applied6(s.list) !== applied6(baseline) || s.list.total !== baseline.total) throw Error("ACTION_CANCELLED");
    return s;
  };
  const ready2 = async (offset, size2) => {
    let previous = "";
    for (let n = 0; n < 60; n++) {
      await io.wait(500);
      const s = await read10(), l = s.list;
      if (!s.pageLoading && l.offset === offset && l.size === size2 && l.status === "ready") {
        validateList6(l);
        const key = canonical8(l);
        if (key === previous) {
          current2 = s;
          return;
        }
        previous = key;
      } else previous = "";
    }
    throw Error("LIST_LOAD_TIMEOUT");
  };
  const navigate = async (op, target = "") => {
    if (!await io.operate(op, target)) throw Error("CONTROL_UNAVAILABLE");
  };
  if (baseline.total > baseline.size && baseline.size !== 100 && baseline.sizes.includes(100)) {
    await io.wait(randomWait6());
    const before = await read10();
    if (before.pageLoading) throw Error("PAGE_LOADING");
    await navigate("size-open");
    await io.wait(400);
    await read10();
    await navigate("size", "100");
    await ready2(0, 100);
  }
  const size = current2.list.size, all = [], visitedOffsets = /* @__PURE__ */ new Set(), pages = Math.ceil(baseline.total / size);
  for (let page = 1; page <= pages; page++) {
    const offset = (page - 1) * size;
    if (current2.list.offset !== offset) {
      await io.wait(randomWait6());
      const before = await read10();
      if (before.pageLoading) throw Error("PAGE_LOADING");
      await navigate("page", String(page));
      await ready2(offset, size);
    }
    current2 = await read10();
    const l = current2.list;
    if (current2.pageLoading) throw Error("PAGE_LOADING");
    validateList6(l);
    if (l.offset !== offset || l.size !== size || visitedOffsets.has(offset)) throw Error("LIST_PAGE_CHANGED");
    visitedOffsets.add(offset);
    all.push(...l.rows);
    (0, import_plugins10.updateActionStatus)({ phase: "running", progress: INITIAL_PROGRESS6 + Math.floor(page / pages * (88 - INITIAL_PROGRESS6)), message: `\u6B63\u5728\u6574\u7406${LABELS6[kind]}\uFF1A\u7B2C ${page}/${pages} \u9875\uFF0C\u5171 ${all.length}/${baseline.total} \u6761` });
  }
  if (all.length !== baseline.total) throw Error("LIST_INCOMPLETE");
  return { snapshot: current2, list: { ...baseline, offset: 0, size: Math.max(all.length, 1), rows: all, status: "ready" } };
}
var runAction6 = async (context) => {
  const runId = `wxt-search-manage-${Date.now()}`;
  if (context.capability === CANCEL7) {
    active7.get(context.tabId)?.abort();
    return { status: "done", runId, message: "\u5BFC\u51FA\u5DF2\u505C\u6B62\u3002" };
  }
  if (active7.has(context.tabId)) return { status: "error", runId, message: "\u6B63\u5728\u6574\u7406\u62A5\u8868\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  const controller = new AbortController();
  active7.set(context.tabId, controller);
  const { signal } = controller;
  try {
    const { kind, snapshot, expected } = context.payload;
    if (!Object.hasOwn(LABELS6, kind) || context.capability !== ACTION7) throw Error("INVALID_ACTION");
    (0, import_plugins10.updateActionStatus)({ phase: "running", progress: INITIAL_PROGRESS6, message: `\u6B63\u5728\u51C6\u5907${LABELS6[kind]}` });
    validateScope6(snapshot);
    const io = { read: async () => {
      signal.throwIfAborted();
      return await (0, import_plugins10.evalPage)(PROBE7);
    }, operate: async (op, value) => {
      signal.throwIfAborted();
      return await import_plugins10.browser.eval(operationScript6(op, value)) === true;
    }, wait: (ms) => pause7(ms, signal) };
    let current2 = await io.read();
    assertScope6(snapshot, current2);
    if (current2.pageLoading) throw Error("PAGE_LOADING");
    if (kind === "trend") {
      if (canonical8(identity7(current2, kind)) !== canonical8(identity7(snapshot, kind))) throw Error("CONDITIONS_CHANGED");
      reportTable6(current2, kind);
    } else current2 = await prepareList6(snapshot, kind, io, expected);
    let list = kind === "trend" ? void 0 : current2.list;
    const key = identity7(current2, kind, list), cached = import_plugins10.resourceCache.get(key);
    let files = cached.phase === "ready" && cached.fileId && cached.outputPath && cached.metadata?.complete === true ? [{ path: cached.outputPath, fileId: cached.fileId }] : [];
    if (!files.length) {
      if (kind !== "trend") {
        const result = await collectList6(current2, kind, io);
        current2 = result.snapshot;
        list = result.list;
      }
      const latest = await io.read();
      assertScope6(snapshot, latest);
      if (latest.pageLoading || canonical8(identity7(latest, kind)) !== canonical8(key)) throw Error("ACTION_CANCELLED");
      if (kind !== "trend" && (latest.list?.status !== "ready" || applied6(latest.list) !== applied6(current2.list) || canonical8(latest.list.rows) !== canonical8(current2.list.rows))) throw Error("REPORT_CHANGED");
      if (kind === "trend" && canonical8([latest.metrics, latest.trend]) !== canonical8([current2.metrics, current2.trend])) throw Error("REPORT_CHANGED");
      signal.throwIfAborted();
      const table3 = reportTable6(current2, kind, list);
      (0, import_plugins10.updateActionStatus)({ phase: "running", progress: 94, message: `\u6B63\u5728\u4FDD\u5B58${LABELS6[kind]}` });
      const saved = await import_plugins10.resourceCache.run(key, () => (0, import_plugins10.saveCSV)({ path: reportDirectory(current2.shopName, "\u5173\u952E\u8BCD\u63A8\u5E7F"), tables: [table3], resourceCacheMetadata: { complete: true, records: kind === "trend" ? current2.trend.rows.length : list.rows.length } }));
      if (!saved.ok || saved.saved.length !== 1 || !saved.saved[0].fileId) throw Error("SAVE_FAILED");
      files = saved.saved;
    }
    signal.throwIfAborted();
    return { status: "done", runId, message: `${LABELS6[kind]}\u5DF2\u4FDD\u5B58\u3002`, count: 1, collectedCount: kind === "trend" ? current2.trend.rows.length : list.total, outputFiles: files.map((f) => f.path), fileIds: files.map((f) => f.fileId), context: { summary: `${LABELS6[kind]}\uFF1B${current2.start} \u81F3 ${current2.end}\uFF1B${kind === "trend" ? "\u6838\u5FC3\u6C47\u603B\u4E0E\u65F6\u95F4\u8D8B\u52BF" : list.filterLabels.join("\uFF1B") || "\u5168\u90E8\u8BB0\u5F55"}\u3002` } };
  } catch (error) {
    const code = error instanceof Error ? error.message : String(error), cancelled = signal.aborted || code === "ACTION_CANCELLED";
    import_plugins10.logger.debug("Search management export failed", { code });
    return { status: "error", runId, errorCode: cancelled ? "ACTION_CANCELLED" : "WXT_SEARCH_EXPORT_FAILED", message: cancelled ? "\u5BFC\u51FA\u5DF2\u505C\u6B62\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u6761\u4EF6\u91CD\u65B0\u64CD\u4F5C\u3002" : code === "NO_DATA" ? "\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u6570\u636E\u3002" : code === "CONDITIONS_CHANGED" ? "\u9875\u9762\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u786E\u8BA4\u5F53\u524D\u7B5B\u9009\u540E\u91CD\u65B0\u5BFC\u51FA\u3002" : "\u62A5\u8868\u6682\u672A\u5B8C\u6574\u4FDD\u5B58\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u6570\u636E\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002" };
  } finally {
    active7.delete(context.tabId);
  }
};

// packages/tx/wxt/search-manage/defaults.ts
async function readDefaults5(account, documentKey, kind) {
  const element = Array.from(document.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === "onebp/views/pages/manage/search");
  const view = Object.values(element?.vframe ?? {}).find((v) => v?.updater?.get);
  const root = view?.updater.get();
  const same = () => location.hash.split("?")[0] === "#!/manage/search" && String(performance.timeOrigin) === documentKey && String(view?.updater.get().user?.meta?.memberId ?? "") === account;
  if (!root || !same()) return null;
  const cache = window.seajs?.cache;
  const module2 = (suffix) => {
    const m = Object.values(cache ?? {}).find((x) => x.uri?.endsWith(suffix));
    return m?.exports?.default ?? m?.exports;
  };
  const helpers = module2("/manage/common/list.js");
  let native = module2(`/manage/search/${kind}-list.js`);
  const config = root.tabMap?.[kind];
  if (!helpers?.prepareReportInfo || !helpers.prepareConditionInfo || !helpers.prepareDefInfo || !config) return null;
  if (!native?.prototype?.prepareSelfInfo) {
    const pending = Object.values(cache ?? {}).find((x) => x.uri?.endsWith(`/manage/search/${kind}-list.js`));
    if (!pending?.uri || !window.seajs?.use) return null;
    const loaded = await new Promise((resolve) => {
      const timeout = setTimeout(() => resolve(null), 15e3);
      try {
        window.seajs.use(pending.uri, (exports2) => {
          clearTimeout(timeout);
          resolve(exports2?.default ?? exports2);
        });
      } catch {
        clearTimeout(timeout);
        resolve(null);
      }
    });
    native = loaded;
    if (!native?.prototype?.prepareSelfInfo || !same()) return null;
  }
  let failed = false;
  let timer;
  let rejectRead = () => {
  };
  const fail2 = new Promise((_, reject) => {
    rejectRead = (error) => {
      failed = true;
      reject(error);
    };
    timer = setTimeout(() => rejectRead(Error("CONFIG_TIMEOUT")), 15e3);
  });
  const data = { all: root.all, bPermissionsMap: root.bPermissionsMap };
  const facade = {
    constant: native.prototype.constant,
    updater: { get: (key) => key ? data[key] : data },
    // The native condition parser accepts a callback. Reject errors before it can turn them into empty defaults.
    fetch: (requests, callback) => {
      const safe = requests.map((request) => {
        if (request.name !== "horizontaltool_getFilterCondition_post") throw Error("UNEXPECTED_CONFIG_REQUEST");
        const { filterMap: _ignored, ...params } = request.params;
        return { ...request, params };
      });
      view.fetch(safe).then((bags) => callback(null, ...bags), rejectRead);
    },
    onebpnb: async ({ configTypeAlias }) => {
      const configType = root.all.configTypeMap?.[configTypeAlias];
      if (configType === void 0) {
        rejectRead(Error("CONFIG_TYPE_MISSING"));
        return null;
      }
      try {
        const [bag] = await view.fetch([{ name: "member_getMemberConfig_post", params: { bizCode: root.all.bizCode, configType } }]);
        const records = bag.get("data.memberConfig");
        if (!Array.isArray(records)) throw Error("CONFIG_INCOMPLETE");
        return records.find((x) => String(x.configType) === String(configType))?.configValue ?? null;
      } catch (e) {
        rejectRead(e);
        return null;
      }
    }
  };
  const options = { biz: root.biz, parentParams: { ...root.params, tab: kind }, adcConfig: config, infoList: config.infoList, fieldList: config.fieldList };
  try {
    return await Promise.race([fail2, (async () => {
      Object.assign(data, await helpers.prepareReportInfo.call(facade, options));
      if (failed || !same()) return null;
      Object.assign(data, await helpers.prepareConditionInfo.call(facade, options));
      if (failed || !same()) return null;
      Object.assign(data, await native.prototype.prepareSelfInfo.call(facade, options));
      Object.assign(data, await helpers.prepareDefInfo.call(facade, options));
      if (!same() || !Array.isArray(data.selectedTdCodeList) || !data.selectedTdCodeList.length) return null;
      const filters = Object.fromEntries(Object.entries(data.defaultParams).filter(([k]) => !["offset", "pageSize"].includes(k)).map(([k, v]) => [k, v?.mxv ?? v]));
      return { kind, filters, fields: data.selectedTdCodeList };
    })()]);
  } catch {
    return null;
  } finally {
    if (timer !== void 0) clearTimeout(timer);
  }
}
var defaultsScript5 = (account, documentKey, kind) => `(${readDefaults5.toString()})(${JSON.stringify(account)},${JSON.stringify(documentKey)},${JSON.stringify(kind)})`;

// packages/tx/wxt/search-manage/index.ts
var views6 = /* @__PURE__ */ new Map();
var defaults5 = /* @__PURE__ */ new Map();
var prompts5 = {
  trend: { label: "\u5206\u6790\u63A8\u5E7F\u8D8B\u52BF", text: "\u5206\u6790\u6838\u5FC3\u6C47\u603B\u548C\u65F6\u95F4\u8D8B\u52BF\uFF0C\u627E\u51FA\u660E\u663E\u53D8\u5316\u4E0E\u9700\u8981\u5173\u6CE8\u7684\u65F6\u6BB5\u3002\u6709\u5BF9\u6BD4\u6570\u636E\u65F6\u518D\u8BF4\u660E\u53D8\u5316\uFF0C\u4E0D\u628A\u7F3A\u503C\u5F53\u6210\u96F6\u3002" },
  campaign: { label: "\u54EA\u4E9B\u8BA1\u5212\u9700\u8981\u8C03\u6574", text: "\u6BD4\u8F83\u5F53\u524D\u7B5B\u9009\u4E0B\u5404\u8BA1\u5212\u7684\u82B1\u8D39\u3001\u6210\u4EA4\u3001\u6295\u4EA7\u7B49\u5B9E\u9645\u6307\u6807\uFF0C\u627E\u51FA\u503C\u5F97\u7EE7\u7EED\u6295\u5165\u548C\u9700\u8981\u68C0\u67E5\u7684\u8BA1\u5212\uFF0C\u5E76\u8BF4\u660E\u4F9D\u636E\u3002" }
};
function buildResult6(c, s, old, defaultScopes = {}) {
  const same = old && scope7(old.snapshot) === scope7(s);
  const lists = same ? { ...old.lists } : {}, scopes = same ? { ...old.scopes } : { ...defaultScopes };
  for (const kind of ["campaign", "adgroup"]) if (!scopes[kind] && defaultScopes[kind]) scopes[kind] = defaultScopes[kind];
  if (s.list && ["ready", "empty"].includes(s.list.status)) {
    lists[s.list.kind] = s.list;
    scopes[s.list.kind] = s.list;
  }
  const kinds = Object.keys(LABELS6), key = `wxt:search-manage:${hash7(scope7(s))}`;
  const resources = kinds.map((kind) => {
    const expected = kind === "trend" ? void 0 : scopes[kind], list = kind === "trend" ? void 0 : lists[kind];
    const cache = kind === "trend" || expected ? identity7(s, kind, expected) : null;
    const block = kind !== "trend" && (s.list?.kind !== kind || !list || list.total > list.size || list.offset > 0);
    return {
      id: `${key}:${kind}:${cache?.sourceIdentity ?? "pending"}`,
      title: LABELS6[kind],
      type: "data-table",
      previewable: true,
      actions: [{ id: "download", type: "download", capability: ACTION7, label: "\u5BFC\u51FA", defaultState: "ready", tooltip: `\u70B9\u51FB\u5BFC\u51FA${LABELS6[kind]}`, payload: { kind, snapshot: s, expected }, metadata: {
        initialProgress: INITIAL_PROGRESS6,
        blockInteraction: block,
        cancelOnDeactivate: true,
        cancelCapability: CANCEL7,
        cancelActionId: "cancel-search-export",
        silentCancelErrorCodes: "ACTION_CANCELLED",
        runningMessage: `\u6B63\u5728\u51C6\u5907${LABELS6[kind]}`,
        runningLabel: "\u5BFC\u51FA\u4E2D",
        doneLabel: "\u9884\u89C8",
        doneTooltip: "\u5DF2\u5BFC\u51FA\uFF0C\u70B9\u51FB\u9884\u89C8",
        errorLabel: "\u91CD\u8BD5",
        ...cache ? { cacheResourceKind: cache.resourceKind, cacheSourceIdentity: cache.sourceIdentity, cacheDateBucket: false, cacheLabel: LABELS6[kind] } : {}
      } }],
      metadata: { cardActionId: "download", doneAction: "preview" }
    };
  });
  const opening = same ? old.opening : [
    `**\u5173\u952E\u8BCD\u63A8\u5E7F**

\u5E97\u94FA\uFF1A**${s.shopName}**

\u5468\u671F\uFF1A${period7(s)}`,
    s.metrics.filter((m) => ["charge", "roi", "alipayInshopNum"].includes(m.code)).map((m) => `${m.name}\uFF1A${m.value || "\u2014"}`).join("\u3000"),
    "\u7528 @\u63A8\u5E7F\u8D8B\u52BF \u67E5\u770B\u6C47\u603B\u548C\u65F6\u95F4\u53D8\u5316\uFF0C\u7528 @\u8BA1\u5212\u6570\u636E \u6BD4\u8F83\u8BA1\u5212\u8868\u73B0\uFF0C\u627E\u5230\u9700\u8981\u5173\u6CE8\u7684\u6295\u653E\u95EE\u9898\u3002"
  ].filter(Boolean).join("\n\n");
  const suggestions = ["trend", "campaign"].filter((kind) => kind === "trend" || lists.campaign?.status !== "empty").map((kind) => {
    const r = resources[kinds.indexOf(kind)];
    return { id: `analyze-${kind}`, label: prompts5[kind].label, prompt: `@${r.title} \u6570\u636E\u5468\u671F\uFF1A${period7(s)}\u3002${prompts5[kind].text}\u4EC5\u4F9D\u636E\u6587\u4EF6\u4E2D\u5DF2\u6709\u6570\u636E\uFF1B\u4E0D\u8DB3\u65F6\u8BF4\u660E\u9650\u5236\uFF0C\u4E0D\u7F16\u9020\u539F\u56E0\u3002\u53EA\u7ED9\u5EFA\u8BAE\uFF0C\u4E0D\u6267\u884C\u6295\u653E\u4FEE\u6539\u3002`, requiredResources: [{ resourceId: r.id, actionId: "download" }] };
  });
  const result = { data: s, viewModel: {
    schemaVersion: 1,
    site: "generic",
    platform: "taobao-family",
    module: "wxt-search-manage",
    pageType: "seller-admin",
    identity: { key, stableKey: key, sourceUrl: c.url, sourceTitle: "\u4E07\u76F8\u53F0 \xB7 \u5173\u952E\u8BCD\u63A8\u5E7F", entityType: "report", entityId: "search-manage" },
    scope: { entityKey: key, cacheKey: key },
    refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    card: { title: "\u4E07\u76F8\u53F0 > \u8425\u9500\u63D2\u4EF6", info: { title: "\u5173\u952E\u8BCD\u63A8\u5E7F", tags: [s.shopName, period7(s)].filter(Boolean) }, sections: [{ kind: "resources", id: "search-exports", title: "\u5BFC\u51FA\u62A5\u8868", resourceIds: resources.map((r) => r.id) }] },
    resources,
    references: resources.map((r) => ({ token: `@${r.title}`, label: r.title, resourceId: r.id, bindToResource: true, onPrepareError: "stop" })),
    suggestions,
    interaction: { composerEnabled: true },
    message: opening
  } };
  return { snapshot: s, lists, scopes, opening, result };
}
async function read6(c) {
  if (!matches8(c.url)) return null;
  const s = await c.eval(PROBE7);
  try {
    validateScope6(s);
  } catch {
    return null;
  }
  const tab = String(c.tabId ?? c.pageIdentity), old = views6.get(tab);
  if (busy6(c.tabId ?? null) && old && scope7(old.snapshot) === scope7(s)) return old.result;
  if (s.pageLoading || s.trend.status !== "ready" || !s.metrics.length || !s.list || !["ready", "empty"].includes(s.list.status)) return null;
  const recovered = {};
  for (const kind of ["campaign", "adgroup"]) {
    if (s.list.kind === kind || old?.snapshot.documentKey === s.documentKey && scope7(old.snapshot) === scope7(s) && old.scopes[kind]) continue;
    const id2 = canonical8([s.documentKey, s.account, kind]);
    if (!defaults5.has(id2)) {
      const entry = { value: null };
      defaults5.set(id2, entry);
      void Promise.resolve().then(() => c.eval(defaultsScript5(s.account, s.documentKey, kind))).then((value2) => {
        entry.value = value2;
      }, () => {
      });
    }
    const value = defaults5.get(id2)?.value;
    if (value) recovered[kind] = value;
  }
  const latest = await c.eval(PROBE7);
  if (latest.documentKey !== s.documentKey || scope7(latest) !== scope7(s) || latest.pageLoading || latest.trend.status !== "ready" || !latest.list || !["ready", "empty"].includes(latest.list.status)) return null;
  const result = buildResult6(c, latest, old?.snapshot.documentKey === latest.documentKey ? old : void 0, recovered);
  views6.set(tab, result);
  if (views6.size > 30) views6.delete(views6.keys().next().value);
  if (defaults5.size > 60) defaults5.delete(defaults5.keys().next().value);
  return result.result;
}
async function extract7(c) {
  let reported = false;
  try {
    while (matches8(c.url)) {
      try {
        const result = await read6(c);
        if (result) return result;
      } catch (error) {
        if (!reported) {
          import_plugins11.logger.debug("Search management initial sample failed", { code: error instanceof Error ? error.message : String(error) });
          reported = true;
        }
      }
      await c.sleep(1500);
      if (!matches8(String(await c.eval("location.href")))) return null;
    }
  } catch (error) {
    import_plugins11.logger.debug("Search management page no longer readable", { code: error instanceof Error ? error.message : String(error) });
  }
  return null;
}
var searchManagePage = { id: "wxt:search-manage", match: (c) => matches8(c.url), extract: extract7, actions: { [ACTION7]: runAction6, [CANCEL7]: runAction6 }, observations: (c) => matches8(c.url) ? [{ id: "search-state", mode: "poll", lifecycle: "page", intervalMs: 1500, runImmediately: true }] : [], observe: (c) => c.event.mode === "poll" ? read6(c) : Promise.resolve(null) };

// packages/tx/wxt/home/index.ts
var import_plugins14 = require("@dabi/plugins");

// packages/tx/wxt/home/actions.ts
var import_plugins13 = require("@dabi/plugins");

// packages/tx/wxt/report-common/collector.ts
var import_plugins12 = require("@dabi/plugins");
var scope8 = (s) => canonical([s.account, s.start, s.end]);
var randomWait7 = () => 5e3 + Math.floor(Math.random() * 3001);
var pause8 = (ms, signal) => new Promise((resolve, reject) => {
  signal.throwIfAborted();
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
async function collectReport(initial, io, contract) {
  validate(initial);
  const key = canonical(contract.identity(initial)), total = initial.list.total;
  if (!total) throw Error("NO_DATA");
  const check = (s) => {
    if (!s?.account || !s.start || !s.end) return;
    if (scope8(s) !== scope8(initial) || canonical(contract.conditions(s)) !== canonical(contract.conditions(initial))) throw Error("ACTION_CANCELLED");
    if (s.ready && (canonical(contract.identity(s)) !== key || s.list.total !== total)) throw Error("ACTION_CANCELLED");
  };
  const ready2 = async (offset, size2, prior) => {
    let last = "";
    for (let i = 0; i < 60; i++) {
      const s = await io.read();
      check(s);
      if (s.ready) {
        validate(s);
        const fingerprint2 = canonical(s.list.rows);
        if ((offset == null || s.list.offset === offset) && (size2 == null || s.list.size === size2) && fingerprint2 !== prior) {
          if (last === fingerprint2) return s;
          last = fingerprint2;
        } else last = "";
      }
      await io.wait(500);
    }
    throw Error("REPORT_LOAD_TIMEOUT");
  };
  let current2 = await ready2();
  const operate = async (op, target = "") => {
    if (!await io.operate(op, target)) throw Error("CONTROL_UNAVAILABLE");
  };
  const before = async () => {
    await io.wait(randomWait7());
    const s = await io.read();
    check(s);
    validate(s);
  };
  if (total > current2.list.size && current2.list.size !== 100 && current2.list.sizes.includes(100)) {
    const previous = canonical(current2.list.rows);
    await before();
    await operate("size-open");
    await io.wait(randomWait7());
    check(await io.read());
    await operate("size", "100");
    current2 = await ready2(0, 100, previous);
  }
  const size = current2.list.size, pages = Math.ceil(total / size), rows = [], seen = /* @__PURE__ */ new Set();
  for (let page = 1; page <= pages; page++) {
    const offset = (page - 1) * size;
    if (current2.list.offset !== offset) {
      const previous = canonical(current2.list.rows);
      await before();
      await operate("page", String(page));
      current2 = await ready2(offset, size, previous);
    }
    current2 = await io.read();
    check(current2);
    validate(current2);
    if (current2.list.offset !== offset || current2.list.size !== size) throw Error("PAGE_CHANGED");
    for (const row of current2.list.rows) {
      if (seen.has(row.id)) throw Error("DUPLICATE_RECORD");
      seen.add(row.id);
      rows.push(row);
    }
    (0, import_plugins12.updateActionStatus)({ phase: "running", progress: 8 + Math.floor(page / pages * 80), message: `\u6B63\u5728\u6574\u7406${contract.label}\uFF1A\u7B2C ${page}/${pages} \u9875\uFF0C\u5171 ${rows.length}/${total} \u6761` });
  }
  if (rows.length !== total) throw Error("LIST_INCOMPLETE");
  return { snapshot: current2, rows };
}

// packages/tx/wxt/home/model.ts
var titles = {
  universalBP: "\u8D26\u6237\u6574\u4F53",
  onebpSite: "\u8D27\u54C1\u5168\u7AD9\u63A8\u5E7F",
  onebpSearch: "\u5173\u952E\u8BCD\u63A8\u5E7F",
  onebpDisplay: "\u4EBA\u7FA4\u63A8\u5E7F",
  onebpStarShop: "\u5E97\u94FA\u76F4\u8FBE",
  onebpLive: "\u5185\u5BB9\u8425\u9500\xB7\u8D85\u7EA7\u76F4\u64AD",
  onebpShortVideo: "\u5185\u5BB9\u8425\u9500\xB7\u8D85\u7EA7\u77ED\u89C6\u9891",
  onebpUnion: "\u5185\u5BB9\u8425\u9500\xB7\u77ED\u76F4\u8054\u52A8",
  onebpAdStrategyLiuZi: "\u7EBF\u7D22\u63A8\u5E7F",
  "rank-items": "\u8D27\u54C1\u98CE\u5411\u699C",
  "rank-words": "\u5173\u952E\u8BCD\u673A\u4F1A\u699C",
  "rank-crowds": "\u540C\u884C\u5728\u7528\u4EBA\u7FA4\u699C"
};
function matches9(url) {
  try {
    const u = new URL(url);
    return u.origin === "https://one.alimama.com" && u.pathname === "/index.html" && (!u.hash || u.hash.split("?")[0] === "#!/home/index") && !u.username && !u.password;
  } catch {
    return false;
  }
}
var conversationKey2 = (s) => `wxt:home:${hash(s.account)}`;
var identity8 = (s, d) => ({
  targetKey: conversationKey2(s),
  resourceKind: `wxt.home.${d.key}`,
  sourceIdentity: hash([s.account, d.key, d.scope]),
  cacheDateBucket: false
});
function validate3(s) {
  if (!s?.ready || !s.account || !s.shopName || !titles[s.active] || !s.scopes[s.active]) throw Error("NOT_READY");
  for (const d of s.datasets) {
    if (!titles[d.key] || !d.period || !d.sections.length) throw Error("INCOMPLETE");
    for (const section of d.sections) {
      if (!section.columns.length || section.rows.some((r) => r.length !== section.columns.length) || new Set(section.rows.map((r) => r[0])).size !== section.rows.length) throw Error("INCOMPLETE_ROWS");
    }
  }
}
function table2(s, d) {
  validate3({ ...s, datasets: [d] });
  if (d.empty || !d.sections.some((x) => x.rows.length)) throw Error("NO_DATA");
  const rows = [[titles[d.key]], ["\u5E97\u94FA", s.shopName], ["\u65E5\u671F", d.period], ...d.labels.map((x) => [x]), ...d.sections.flatMap((x) => [[], [x.title], x.columns, ...x.rows])];
  const width = Math.max(...rows.map((r) => r.length));
  return {
    fileName: `${titles[d.key]}_${d.period.replace(/[\\/:*?"<>|]/g, "-")}.csv`,
    columns: Array.from({ length: width }, (_, i) => ({ key: String(i), header: "", format: "text" })),
    rows: rows.map((row) => Object.fromEntries(Array.from({ length: width }, (_, i) => [String(i), row[i] ?? ""])))
  };
}

// packages/tx/wxt/home/probe.ts
function readHome() {
  const out = { ready: false, account: "", shopName: "", active: "", scopes: {}, datasets: [] };
  const find = (path, root = document) => Array.from(root.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === path);
  const state = (e) => Object.values(e?.vframe ?? {}).find((v) => typeof v?.updater?.get === "function")?.updater.get();
  const clean = (x) => String(x ?? "").replace(/[\ue000-\uf8ff]/g, "").replace(/\s+/g, " ").trim();
  const text2 = (x) => {
    const el = document.createElement("template");
    el.innerHTML = String(x ?? "");
    return clean(Array.from(el.content.childNodes).map((n) => n.textContent ?? "").join(""));
  };
  const cell5 = (x) => {
    const v = text2(x);
    return ["-", "--", "\u2014"].includes(v) ? "" : v;
  };
  const same = (a, b) => a == null ? b == null : typeof a === "number" && typeof b === "number" ? Math.abs(a - b) < 1e-7 : a === b;
  const timeValueMatches = (displayed, raw) => raw == null && displayed === 0 || same(displayed, raw);
  const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  try {
    if (document.readyState !== "complete") return out;
    const root = state(find("onebp/views/pages/home/index"));
    out.account = clean(root?.user?.meta?.memberId);
    out.shopName = clean(root?.user?.meta?.nickName).split(/[:：]/, 1)[0].trim();
    const el = find("onebp/views/pages/home/biz-report"), s = state(el);
    const chartEl = find("cross-template/views/pages/report/number-chart", el), c = state(chartEl);
    if (!s || !c || !out.account || !out.shopName) return out;
    out.documentKey = String(performance.timeOrigin);
    out.active = s.selectedBiz;
    for (const [biz, config2] of Object.entries(s.manageFiltersMap ?? {})) {
      const a = config2.selected, start = a?.date1?.startTime, end = a?.date1?.endTime;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end) || !a.selectedFieldCodeList?.length) continue;
      const extra = Object.fromEntries((config2.reportFilters?.dds ?? []).filter((x) => a[x.code]).map((x) => [x.code, String(a[x.code])]));
      out.scopes[biz] = { start, end, compare: start === end ? clean(a.date2?.date) : "", fields: [...a.selectedFieldCodeList], extra };
    }
    const scope15 = out.scopes[out.active], fields = c.fields;
    if (!scope15 || s.biz?.code !== out.active || !Array.isArray(fields) || !equal(scope15.fields, fields.map((f) => f.code))) return out;
    const hourly = scope15.start === scope15.end, vs = c.vs === true;
    if (vs !== Boolean(scope15.compare) || hourly && !equal(c.thedateList, [scope15.start, ...vs ? [scope15.compare] : []])) return out;
    if (!Array.isArray(s.list) || !Array.isArray(c.chartData) || !s.sum || vs && (!Array.isArray(s.vsList) || !s.vsSum)) return out;
    if (fields.some((f) => !same(f.nums?.[0], s.sum[f.code]) || vs && !same(f.nums?.[1], s.vsSum[f.code]))) return out;
    const points = c.chartData;
    const key = (r) => hourly ? String(r.hourId) : String(r.thedate);
    const raw = new Map(s.list.map((r) => [key(r), r])), other = new Map((vs ? s.vsList : []).map((r) => [key(r), r]));
    if (raw.size !== s.list.length || vs && other.size !== s.vsList.length) return out;
    if (new Set(points.map((r) => r.time)).size !== points.length) return out;
    for (const row of s.list) {
      if (String(row.thedate).slice(0, 10) < scope15.start || String(row.thedate).slice(0, 10) > scope15.end) return out;
      const p = points.find((r) => key(r) === key(row));
      if (!p || fields.some((f) => !timeValueMatches(p[f.code], row[f.code]))) return out;
    }
    for (const row of vs ? s.vsList : []) {
      if (String(row.thedate).slice(0, 10) !== scope15.compare) return out;
      const p = points.find((r) => key(r) === key(row));
      if (!p || fields.some((f) => !timeValueMatches(p["vs_" + f.code], row[f.code]))) return out;
    }
    if (!hourly) {
      const days = Math.round((Date.parse(scope15.end) - Date.parse(scope15.start)) / 864e5) + 1;
      if (points.length !== days || points[0]?.time !== scope15.start || points.at(-1)?.time !== scope15.end) return out;
    } else if (points.length !== 24 || points.some((r, i) => r.time !== `${String(i).padStart(2, "0")}:00`)) return out;
    const numberEls = Array.from(chartEl.querySelectorAll("[mx-view]")).filter((e) => e.getAttribute("mx-view")?.split("?")[0] === "magix-ports/gallery/mx-number/item");
    const numbers = numberEls.map((e) => state(e));
    if (numbers.length !== fields.length || !equal(numbers.map((n) => n?.item?.code), scope15.fields)) return out;
    const name = (f) => text2(f.nameFn || f.name);
    const metricColumns = fields.flatMap((f) => vs ? [name(f), `${name(f)}\uFF08\u5BF9\u6BD4\u671F\uFF09`, `${name(f)}\uFF08\u8F83\u5BF9\u6BD4\u671F\u53D8\u5316\u7387\uFF09`] : [name(f)]);
    const summary = numbers.flatMap((n) => {
      const item = n.item;
      if (typeof n.reportFormater !== "function" || typeof n.vsFormater !== "function") throw Error("FORMAT_MISSING");
      return [cell5(n.reportFormater({ num: item.nums[0], formater: item.formater })), ...vs ? [cell5(n.reportFormater({ num: item.nums[1], formater: item.formater })), cell5(n.vsFormater(item))] : []];
    });
    const fmt = (value, f) => {
      if (value == null || value === "") return "";
      const format = c.FormatFn?.[f.properties?.formater];
      if (typeof format !== "function") throw Error("FORMAT_MISSING");
      return cell5(format(value));
    };
    const detailRows = points.map((r) => [clean(r.time), ...fields.flatMap((f) => {
      const own = fmt(r[f.code], f), other2 = fmt(r["vs_" + f.code], f);
      return [own, ...vs ? [other2, own && other2 ? cell5(c.vsFn(own, other2)) : ""] : []];
    })]);
    const trs = Array.from(chartEl.querySelectorAll("tbody tr"));
    if (trs.length && trs.length !== points.length) return out;
    for (let i = 0; i < trs.length; i++) {
      const tds = Array.from(trs[i].querySelectorAll("td"));
      if (tds.length !== fields.length + 1 || clean(tds[0].textContent) !== points[i].time) return out;
      for (let j = 0; j < fields.length; j++) {
        const td = tds[j + 1], divs = Array.from(td.children), own = divs[0]?.cloneNode(true);
        const change = own?.querySelector("span");
        const changeText = cell5(change?.textContent);
        change?.remove();
        const offset = 1 + j * (vs ? 3 : 1);
        if (cell5(own?.textContent ?? td.textContent) !== detailRows[i][offset] || vs && (cell5(divs[1]?.textContent) !== detailRows[i][offset + 1] || changeText !== detailRows[i][offset + 2])) return out;
      }
    }
    const labels2 = [vs ? `\u5BF9\u6BD4\u65E5\u671F\uFF1A${scope15.compare}` : "\u672A\u5F00\u542F\u65E5\u671F\u5BF9\u6BD4"];
    const config = s.manageFiltersMap[out.active];
    for (const option of config.reportFilters?.dds ?? []) {
      const choice = option.subComponentList?.find((x) => String(x.code) === scope15.extra[option.code]);
      if (choice) labels2.push(`${text2(option.name)}\uFF1A${text2(choice.name)}`);
    }
    const tip = text2(s.biz.properties?.tips);
    if (tip) labels2.push(tip);
    const period9 = hourly ? scope15.start : `${scope15.start} \u81F3 ${scope15.end}`;
    const dataset = {
      key: out.active,
      scope: scope15,
      period: period9,
      labels: labels2,
      empty: !s.list.length && (!vs || !s.vsList.length) && fields.every((f) => f.nums.every((n) => n == null || n === "")),
      sections: [
        { title: "\u6570\u636E\u6C47\u603B", columns: ["\u65E5\u671F", ...metricColumns], rows: [[period9, ...summary]] },
        { title: hourly ? "\u5206\u65F6\u660E\u7EC6" : "\u5206\u65E5\u660E\u7EC6", columns: [hourly ? "\u65F6\u95F4" : "\u65E5\u671F", ...metricColumns], rows: detailRows }
      ]
    };
    out.datasets.push(dataset);
    const rankRoot = find("onebp/views/pages/home/home-rank"), rankState = state(rankRoot);
    const ranks = Array.from(rankRoot?.querySelectorAll("[mx-view]") ?? []).filter((e) => e.getAttribute("mx-view")?.split("?")[0] === "magix-ports/gallery/mx-rank/index");
    const names = { "\u8D27\u54C1\u98CE\u5411\u699C": "rank-items", "\u5173\u952E\u8BCD\u673A\u4F1A\u699C": "rank-words", "\u540C\u884C\u5728\u7528\u4EBA\u7FA4\u699C": "rank-crowds" };
    const now = /* @__PURE__ */ new Date(), day2 = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    if (ranks.length !== 3 || !Array.isArray(rankState?.compExtList)) return out;
    for (const e of ranks) {
      const r = state(e), title = text2(r.title), id2 = names[title], list = r.list;
      const parent = rankState.compExtList.find((x) => text2(x.title) === title);
      if (!id2 || !Array.isArray(list) || parent?.list?.length !== list.length || e.querySelectorAll("tbody tr").length !== list.length) return out;
      const metrics = [], rows = [];
      for (let i = 0; i < list.length; i++) {
        const item = list[i], tips = (item.tips ?? []).map(text2), tags = (item.tags ?? []).map((x) => text2(x.text));
        if (!item.title || text2(parent.list[i].item?.title) !== text2(item.title)) return out;
        const values = {};
        const capture = (label, value) => {
          if (value == null) return;
          if (!metrics.includes(label)) metrics.push(label);
          values[label] = value;
        };
        for (const tip2 of tips) {
          const m = tip2.match(/^(搜索指数|趋势指数|蓝海指数|竞争指数|行业收藏加购率|行业点击率|人群规模)\s*([\d,.]+%?)/);
          if (m) capture(m[1], m[2]);
          capture("\u8FD1\u4E00\u5468\u641C\u7D22\u91CF\u73AF\u6BD4\u589E\u957F", tip2.match(/近一周搜索量环比增长\s*([+-]?[\d,.]+%)/)?.[1]);
          capture("\u8FD1\u4E00\u5468\u5168\u7F51\u6210\u4EA4\u4EBA\u6570", tip2.match(/近一周全网\s*([\d,]+\+?)人有成交/)?.[1]);
          capture("\u5168\u7F51\u641C\u7D22\u8BA2\u5355\u88AB\u62A2\u593A\u6BD4\u4F8B", tip2.match(/全网\s*([\d,.]+)%的搜索订单被抢夺/)?.[1]?.concat("%"));
          capture("\u540C\u884C\u5728\u6295\u6BD4\u4F8B", tip2.match(/([\d,.]+%)同行在投/)?.[1]);
        }
        for (const tag of tags) capture("\u6628\u65E5\u5728\u6295\u540C\u884C\u6570", tag.match(/^([\d,]+)位同行昨日在投$/)?.[1]);
        rows.push({ base: [String(i + 1), text2(item.title), text2(item.titleTag?.text), tips.join("\uFF1B"), tags.join("\uFF1B")], values });
      }
      out.datasets.push({
        key: id2,
        scope: { day: day2 },
        period: day2,
        labels: [text2(r.tip)].filter(Boolean),
        empty: !list.length,
        sections: [{ title, columns: ["\u6392\u540D", id2 === "rank-items" ? "\u8D27\u54C1\u540D\u79F0" : id2 === "rank-words" ? "\u5173\u952E\u8BCD" : "\u4EBA\u7FA4\u540D\u79F0", "\u6807\u7B7E", "\u9875\u9762\u5EFA\u8BAE\u4E0E\u8868\u73B0", "\u8868\u73B0\u6807\u7B7E", ...metrics], rows: rows.map((row) => [...row.base, ...metrics.map((m) => row.values[m] ?? "")]) }]
      });
    }
    if (Array.from(document.querySelectorAll(".mx-loading-def")).some((e) => e.getClientRects().length > 0)) return out;
    out.ready = true;
  } catch {
  }
  return out;
}
var probe = `(${readHome.toString()})()`;
function operateHome(target) {
  const root = Array.from(document.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === "onebp/views/pages/home/biz-report");
  if (!root) return false;
  const el = Array.from(root.querySelectorAll("[mx-click]")).find((e) => e.textContent?.trim() === target);
  if (!el) return false;
  el.click();
  return true;
}
var switchScript = (target) => `(${operateHome.toString()})(${JSON.stringify(target)})`;

// packages/tx/wxt/home/actions.ts
var ACTION8 = "wxt.home.export";
var CANCEL8 = "wxt.home.cancel";
function createHomeActions() {
  const active11 = /* @__PURE__ */ new Map();
  const run3 = async (c) => {
    const runId = `wxt-home-${Date.now()}`;
    if (c.capability === CANCEL8) {
      active11.get(c.tabId)?.abort();
      return { status: "done", runId, message: "\u5BFC\u51FA\u5DF2\u505C\u6B62\u3002" };
    }
    if (active11.has(c.tabId)) return { status: "error", runId, message: "\u6B63\u5728\u6574\u7406\u9996\u9875\u6570\u636E\uFF0C\u8BF7\u7A0D\u5019\u3002" };
    const controller = new AbortController(), signal = controller.signal;
    active11.set(c.tabId, controller);
    try {
      const { snapshot, key, expected } = c.payload;
      if (c.capability !== ACTION8 || !titles[key]) throw Error("INVALID_ACTION");
      validate3(snapshot);
      (0, import_plugins13.updateActionStatus)({ phase: "running", progress: 8, message: `\u6B63\u5728\u51C6\u5907${titles[key]}` });
      const read10 = async () => {
        signal.throwIfAborted();
        if (!matches9(String(await (0, import_plugins13.evalPage)("location.href")))) throw Error("ACTION_CANCELLED");
        const next = await (0, import_plugins13.evalPage)(probe);
        if (next.account && next.account !== snapshot.account) throw Error("ACTION_CANCELLED");
        return next;
      };
      const stable = async (wanted) => {
        let stamp = "";
        for (let attempt = 0; attempt < 60; attempt++) {
          const next = await read10();
          if (next.ready && (!wanted || next.active === wanted)) {
            validate3(next);
            const value = canonical(next);
            if (stamp === value) return next;
            stamp = value;
          } else stamp = "";
          await pause8(500, signal);
        }
        throw Error("NOT_READY");
      };
      let current2 = await stable();
      const rank = key.startsWith("rank-");
      if (expected && !rank && current2.scopes[key] && canonical(current2.scopes[key]) !== canonical(expected.scope)) throw Error("ACTION_CANCELLED");
      if (!rank && current2.active !== key) {
        if (current2.active === snapshot.active && canonical(current2.scopes[current2.active]) !== canonical(snapshot.scopes[snapshot.active])) throw Error("ACTION_CANCELLED");
        const switchTo = async (name, wanted) => {
          const origin = { active: current2.active, scope: current2.scopes[current2.active] };
          await pause8(1e3 + Math.floor(Math.random() * 2001), signal);
          const before = await read10();
          validate3(before);
          if (before.active !== origin.active || canonical(before.scopes[before.active]) !== canonical(origin.scope)) throw Error("ACTION_CANCELLED");
          signal.throwIfAborted();
          if (!await import_plugins13.browser.eval(switchScript(name))) throw Error("CONTROL_UNAVAILABLE");
          current2 = await stable(wanted);
        };
        if (["onebpLive", "onebpShortVideo", "onebpUnion"].includes(key)) {
          if (!["onebpLive", "onebpShortVideo", "onebpUnion"].includes(current2.active)) await switchTo("\u5185\u5BB9\u8425\u9500", "onebpLive");
          if (current2.active !== key) await switchTo(titles[key].split("\xB7")[1], key);
        } else await switchTo(titles[key], key);
      }
      const d = current2.datasets.find((x) => x.key === key);
      if (!d) throw Error("NOT_READY");
      if (expected && canonical(identity8(current2, d)) !== canonical(identity8(snapshot, expected))) throw Error("ACTION_CANCELLED");
      if (d.empty) throw Error("NO_DATA");
      const resourceIdentity = identity8(current2, d), cache = import_plugins13.resourceCache.get(resourceIdentity);
      let files = cache.phase === "ready" && cache.fileId && cache.outputPath && cache.metadata?.complete === true ? [{ fileId: cache.fileId, path: cache.outputPath }] : [];
      if (!files.length) {
        const csv = table2(current2, d);
        (0, import_plugins13.updateActionStatus)({ phase: "running", progress: 80, message: `\u6B63\u5728\u6574\u7406${titles[key]}` });
        const final = await read10();
        validate3(final);
        const check = final.datasets.find((x) => x.key === key);
        if (!check || canonical(identity8(final, check)) !== canonical(resourceIdentity) || canonical(check.sections) !== canonical(d.sections)) throw Error("ACTION_CANCELLED");
        signal.throwIfAborted();
        (0, import_plugins13.updateActionStatus)({ phase: "running", progress: 94, message: `\u6B63\u5728\u4FDD\u5B58${titles[key]}` });
        const saved = await import_plugins13.resourceCache.run(resourceIdentity, () => (0, import_plugins13.saveCSV)({ path: reportDirectory(current2.shopName, "\u9996\u9875"), tables: [csv], resourceCacheMetadata: { complete: true, sections: d.sections.map((x) => ({ title: x.title, rows: x.rows.length })) } }));
        if (!saved.ok || saved.saved.length !== 1 || !saved.saved[0].fileId) throw Error("SAVE_FAILED");
        files = saved.saved;
      }
      const description = `${titles[key]}\uFF1B\u5E97\u94FA\uFF1A${current2.shopName}\uFF1B\u65E5\u671F\uFF1A${d.period}\u3002${d.labels.join("\uFF1B")}`;
      return { status: "done", runId, message: `${titles[key]}\u5DF2\u4FDD\u5B58\u3002`, count: 1, outputFiles: files.map((f) => f.path), fileIds: files.map((f) => f.fileId), context: { persistReferenceResult: true, referenceOutputFiles: files.map((f) => f.path), referenceMarkdown: description, summary: description } };
    } catch (error) {
      const code = error instanceof Error ? error.message : String(error), cancelled = signal.aborted || code === "ACTION_CANCELLED";
      import_plugins13.logger.debug("Wxt home export failed", { code });
      return { status: "error", runId, errorCode: cancelled ? "ACTION_CANCELLED" : "WXT_HOME_EXPORT_FAILED", message: cancelled ? "\u9875\u9762\u6761\u4EF6\u5DF2\u53D8\u5316\u6216\u5BFC\u51FA\u5DF2\u505C\u6B62\uFF0C\u8BF7\u6309\u5F53\u524D\u6761\u4EF6\u91CD\u65B0\u64CD\u4F5C\u3002" : code === "NO_DATA" ? "\u5F53\u524D\u6761\u4EF6\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u6570\u636E\u3002" : "\u672A\u80FD\u5B8C\u6574\u8BFB\u53D6\u6216\u4FDD\u5B58\u9996\u9875\u6570\u636E\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002" };
    } finally {
      active11.delete(c.tabId);
    }
  };
  return { run: run3, busy: (id2) => active11.has(id2) };
}

// packages/tx/wxt/home/defaults.ts
async function readDefaultScopes(account, documentKey, keys) {
  const result = { account, documentKey, scopes: {}, failed: [] };
  const findView = () => {
    const el = Array.from(document.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === "onebp/views/pages/home/biz-report");
    return Object.values(el?.vframe ?? {}).find((v) => typeof v?.updater?.get === "function");
  };
  const view = findView(), state = view?.updater.get();
  const samePage = () => String(performance.timeOrigin) === documentKey && findView() === view && String(view?.updater.get()?.user?.meta?.memberId ?? "") === account;
  if (!samePage() || !/^\d{4}-\d{2}-\d{2}$/.test(state?.today) || !/^\d{4}-\d{2}-\d{2}$/.test(state?.yesterday)) return result;
  const businesses = (state.orderList ?? []).flatMap((g) => g.subComponentList ?? []);
  for (let i = 0; i < keys.length; i++) {
    if (i) await new Promise((resolve) => setTimeout(resolve, 1e3 + Math.random() * 2e3));
    if (!samePage()) break;
    const key = keys[i];
    if (view.updater.get().manageFiltersMap?.[key]) continue;
    const business = businesses.find((b) => b.code === key);
    const isAccount = key === state.all?.bizCode;
    const configType = state.all?.reportConfigTypeMap?.[isAccount ? "home_overview" : `home_overview_${key}`];
    if (!business || configType === void 0 || !isAccount && !business.properties?.componentId) {
      result.failed.push(key);
      continue;
    }
    let timeout;
    try {
      const requests = [
        ...!isAccount ? [{ name: "component_findList_post", params: { componentIds: [business.properties.componentId], bizCode: key, treeRootCode: key, filterMap: { bizCode: key } } }] : [],
        { name: "report_getReportConfig_post", params: { bizCode: state.all.bizCode, configType } }
      ];
      const bags = await Promise.race([view.fetch(requests), new Promise((_, reject) => {
        timeout = setTimeout(() => reject(Error("CONFIG_TIMEOUT")), 12e3);
      })]);
      if (!samePage()) break;
      const component = isAccount ? business : bags[0]?.get("data.list.0");
      const savedBag = bags[isAccount ? 0 : 1];
      if (!component?.subComponentList || !savedBag?.get) throw Error("CONFIG_INCOMPLETE");
      const parts = component.subComponentList;
      let fields = parts.find((p) => p.code === "fields")?.subComponentList;
      if (!fields?.length) fields = parts.find((p) => p.code === "field_groups")?.subComponentList?.[0]?.subComponentList;
      const saved = savedBag.get("data.reportFields", []);
      if (!Array.isArray(fields) || !fields.length || !Array.isArray(saved)) throw Error("CONFIG_INCOMPLETE");
      const selected = (saved.length ? saved : fields.filter((f) => String(f.properties?.default) === "true").map((f) => f.code)).filter((code) => typeof code === "string" && fields.some((f) => f.code === code));
      if (!selected.length || new Set(selected).size !== selected.length) throw Error("CONFIG_FIELDS_MISSING");
      const filters = parts.find((p) => p.code === "filters")?.subComponentList ?? [];
      const extra = {};
      for (const code of ["effectEqual", "unifyType", "effect"]) {
        const options = filters.find((f) => f.code === code)?.subComponentList;
        if (options?.length) {
          const value = (isAccount ? state.accountDefs?.[code] : void 0) || options[0].code;
          if (value) extra[code] = String(value);
        }
      }
      result.scopes[key] = { start: state.today, end: state.today, compare: state.yesterday, fields: selected, extra };
    } catch {
      result.failed.push(key);
      break;
    } finally {
      if (timeout !== void 0) clearTimeout(timeout);
    }
  }
  return result;
}
var defaultsScript6 = (account, documentKey, keys) => `(${readDefaultScopes.toString()})(${JSON.stringify(account)},${JSON.stringify(documentKey)},${JSON.stringify(keys)})`;

// packages/tx/wxt/home/index.ts
function question(key) {
  const focus = {
    universalBP: "\u5206\u6790\u8D26\u6237\u6574\u4F53\u7684\u82B1\u8D39\u3001\u6210\u4EA4\u3001\u6295\u4EA7\u4E0E\u6536\u52A0\u8868\u73B0\uFF0C\u8BC6\u522B\u503C\u5F97\u5173\u6CE8\u7684\u65E5\u671F\u6216\u65F6\u6BB5",
    onebpSite: "\u6BD4\u8F83\u5B9E\u9645\u6295\u4EA7\u6BD4\u3001\u51C0\u6210\u4EA4\u548C\u76F4\u63A5\u6210\u4EA4\u8D21\u732E\uFF0C\u627E\u51FA\u8D27\u54C1\u5168\u7AD9\u63A8\u5E7F\u7684\u53D8\u5316",
    onebpSearch: "\u5206\u6790\u5173\u952E\u8BCD\u63A8\u5E7F\u7684\u5C55\u73B0\u3001\u70B9\u51FB\u3001\u6210\u672C\u3001\u6210\u4EA4\u4E0E\u6536\u52A0\u8868\u73B0",
    onebpDisplay: "\u5206\u6790\u4EBA\u7FA4\u63A8\u5E7F\u7684\u89E6\u8FBE\u3001\u70B9\u51FB\u3001\u8F6C\u5316\u548C\u6295\u4EA7\u6548\u7387",
    onebpStarShop: "\u5206\u6790\u5E97\u94FA\u76F4\u8FBE\u4ECE\u89E6\u8FBE\u3001\u70B9\u51FB\u3001\u6536\u52A0\u5230\u6210\u4EA4\u7684\u8868\u73B0",
    onebpLive: "\u5206\u6790\u8D85\u7EA7\u76F4\u64AD\u7684\u89C2\u770B\u3001\u6709\u6548\u89C2\u770B\u6210\u672C\u548C\u6210\u4EA4\u8868\u73B0",
    onebpShortVideo: "\u5206\u6790\u8D85\u7EA7\u77ED\u89C6\u9891\u7684\u89C2\u770B\u3001\u4E92\u52A8\u3001\u6536\u52A0\u4E0E\u6210\u4EA4\u8868\u73B0",
    onebpUnion: "\u5206\u6790\u77ED\u76F4\u8054\u52A8\u7684\u6709\u6548\u89C2\u770B\u3001\u76F4\u64AD\u5F15\u6D41\u548C\u6210\u4EA4\u8868\u73B0",
    onebpAdStrategyLiuZi: "\u5206\u6790\u7EBF\u7D22\u63A8\u5E7F\u7684\u82B1\u8D39\u3001\u54A8\u8BE2\u3001\u7EBF\u7D22\u53CA\u5BF9\u5E94\u6210\u672C",
    "rank-items": "\u7ED3\u5408\u8D27\u54C1\u6392\u540D\u3001\u53EF\u89C1\u8868\u73B0\u6807\u7B7E\u548C\u9875\u9762\u5EFA\u8BAE\uFF0C\u627E\u51FA\u503C\u5F97\u5173\u6CE8\u7684\u8D27\u54C1",
    "rank-words": "\u533A\u5206\u641C\u7D22\u3001\u8D8B\u52BF\u3001\u84DD\u6D77\u3001\u7ADE\u4E89\u548C\u589E\u957F\u53E3\u5F84\uFF0C\u6574\u7406\u5173\u952E\u8BCD\u673A\u4F1A",
    "rank-crowds": "\u7ED3\u5408\u53EF\u89C1\u4EBA\u7FA4\u89C4\u6A21\u3001\u884C\u4E1A\u6307\u6807\u548C\u540C\u884C\u5728\u6295\u4EBA\u6570\uFF0C\u6BD4\u8F83\u4EBA\u7FA4\u673A\u4F1A"
  };
  return { label: `\u5206\u6790${titles[key]}`, prompt: `\u8BF7\u6839\u636E @${titles[key]}\uFF0C${focus[key]}\u3002\u5148\u8BF4\u660E\u6587\u4EF6\u7684\u65E5\u671F\u4E0E\u4E1A\u52A1\u53E3\u5F84\uFF0C\u4EC5\u5206\u6790\u6587\u4EF6\u5B9E\u9645\u5305\u542B\u7684\u6307\u6807\uFF1B\u6709\u5BF9\u6BD4\u6570\u636E\u65F6\u518D\u5224\u65AD\u53D8\u5316\uFF0C\u7F3A\u503C\u4E0D\u5F53\u6210\u96F6\u3002${key.startsWith("rank-") ? "\u8FD9\u662F\u9996\u9875\u699C\u5355\uFF0C\u4E0D\u4EE3\u8868\u5168\u5E97\u6295\u653E\u7ED3\u679C\u3002" : "\u533A\u5206\u6C47\u603B\u4E0E\u65F6\u95F4\u660E\u7EC6\uFF0C\u4E0D\u7D2F\u52A0\u65F6\u70B9\u3001\u6BD4\u7387\u6216\u6210\u672C\u66FF\u4EE3\u6C47\u603B\uFF0C\u4E0D\u628A\u4E0D\u540C\u5F52\u56E0\u7684\u6587\u4EF6\u6DF7\u52A0\u3002"}\u76F8\u5173\u53D8\u5316\u4E0D\u76F4\u63A5\u5F53\u6210\u56E0\u679C\uFF0C\u4E0D\u81EA\u52A8\u4FEE\u6539\u6295\u653E\u3002` };
}
function viewModel2(s, datasets, url) {
  const key = conversationKey2(s);
  const resources = datasets.map((d) => {
    const known = "scope" in d ? d : void 0, saved = known ? identity8(s, known) : void 0;
    return {
      id: `wxt:home:${d.key}:${saved ? saved.sourceIdentity : hash(s.account) + ":pending"}`,
      title: titles[d.key],
      type: "data-table",
      previewable: true,
      actions: [{ id: "download", type: "download", capability: ACTION8, label: "\u5BFC\u51FA", defaultState: known?.empty ? "disabled" : "ready", tooltip: known?.empty ? "\u5F53\u524D\u6761\u4EF6\u6682\u65E0\u6570\u636E" : `\u70B9\u51FB\u5BFC\u51FA${titles[d.key]}\u6570\u636E`, payload: { snapshot: s, key: d.key, ...known ? { expected: known } : {} }, metadata: {
        initialProgress: 8,
        blockInteraction: !d.key.startsWith("rank-") && d.key !== s.active,
        cancelOnDeactivate: true,
        cancelCapability: CANCEL8,
        cancelActionId: "cancel-home",
        silentCancelErrorCodes: "ACTION_CANCELLED",
        runningMessage: `\u6B63\u5728\u51C6\u5907${titles[d.key]}`,
        runningLabel: "\u5BFC\u51FA\u4E2D",
        doneLabel: "\u9884\u89C8",
        doneTooltip: "\u5DF2\u5BFC\u51FA\uFF0C\u70B9\u51FB\u9884\u89C8",
        errorLabel: "\u91CD\u8BD5",
        referenceOutputFromCache: true,
        ...saved ? { cacheResourceKind: saved.resourceKind, cacheSourceIdentity: saved.sourceIdentity, cacheDateBucket: false, cacheLabel: titles[d.key] } : {}
      } }],
      metadata: { cardActionId: "download", doneAction: "preview" }
    };
  });
  const available = (key2) => !datasets.some((d) => d.key === key2 && "empty" in d && d.empty);
  const required = (keys) => keys.map((key2) => ({ resourceId: resources.find((r) => r.title === titles[key2]).id, actionId: "download" }));
  const opportunityKeys = ["rank-items", "rank-words"].filter(available);
  const suggestions = [
    ...available("universalBP") ? [{ id: "analyze-overall", ...question("universalBP"), label: "\u5206\u6790\u8D26\u6237\u6574\u4F53\u8868\u73B0", requiredResources: required(["universalBP"]) }] : [],
    ...opportunityKeys.length ? [{ id: "analyze-opportunities", label: "\u53D1\u73B0\u8D27\u54C1\u4E0E\u5173\u952E\u8BCD\u673A\u4F1A", prompt: `\u8BF7\u6839\u636E ${opportunityKeys.map((key2) => "@" + titles[key2]).join(" \u548C ")}\uFF0C\u5206\u522B\u6574\u7406\u503C\u5F97\u5173\u6CE8\u7684\u8D27\u54C1\u4E0E\u5173\u952E\u8BCD\u673A\u4F1A\u3002\u4FDD\u7559\u5404\u699C\u5355\u7684\u6392\u540D\u3001\u6807\u7B7E\u3001\u53EF\u89C1\u6307\u6807\u548C\u5EFA\u8BAE\u53E3\u5F84\uFF0C\u4E0D\u628A\u699C\u5355\u5F53\u6210\u5168\u5E97\u6295\u653E\u7ED3\u679C\uFF0C\u4E0D\u63A8\u7B97\u9690\u85CF\u6570\u636E\uFF0C\u4E0D\u81EA\u52A8\u4FEE\u6539\u6295\u653E\u3002`, requiredResources: required(opportunityKeys) }] : [],
    ...available("rank-crowds") ? [{ id: "analyze-crowds", ...question("rank-crowds"), label: "\u5206\u6790\u4EBA\u7FA4\u673A\u4F1A", requiredResources: required(["rank-crowds"]) }] : []
  ];
  return { data: s, viewModel: {
    schemaVersion: 1,
    site: "generic",
    platform: "taobao-family",
    module: "wxt-home",
    pageType: "seller-admin",
    identity: { key, stableKey: key, sourceUrl: url, sourceTitle: "\u4E07\u76F8\u53F0 \xB7 \u9996\u9875", entityType: "report", entityId: "home" },
    scope: { entityKey: key, cacheKey: key },
    refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    card: { title: "\u4E07\u76F8\u53F0 > \u9996\u9875", info: { title: "\u9996\u9875", tags: [s.shopName] }, sections: [
      { id: "home-effect", kind: "resources", title: "\u63A8\u5E7F\u6548\u679C\u4E0E\u9996\u9875\u699C\u5355", resourceIds: resources.map((r) => r.id) }
    ] },
    resources,
    references: resources.map((r) => ({ token: `@${r.title}`, label: r.title, resourceId: r.id, bindToResource: true, onPrepareError: "stop" })),
    suggestions,
    message: `**\u5E97\u94FA\uFF1A${s.shopName}**

\u7528 **\`@\u8D26\u6237\u6574\u4F53\`** \u67E5\u770B\u63A8\u5E7F\u6295\u5165\u4E0E\u6210\u4EA4\u8868\u73B0\uFF0C\u4E5F\u53EF\u5F15\u7528\u5404\u63A8\u5E7F\u62A5\u8868\u5206\u6790\u53D8\u5316\u3002

\u7ED3\u5408 **\`@\u8D27\u54C1\u98CE\u5411\u699C\`**\u3001**\`@\u5173\u952E\u8BCD\u673A\u4F1A\u699C\`** \u548C **\`@\u540C\u884C\u5728\u7528\u4EBA\u7FA4\u699C\`**\uFF0C\u53D1\u73B0\u8D27\u54C1\u3001\u5173\u952E\u8BCD\u4E0E\u4EBA\u7FA4\u673A\u4F1A\u3002`,
    interaction: { composerEnabled: true }
  } };
}
function createHomePage() {
  const actions = createHomeActions();
  const cache = /* @__PURE__ */ new Map();
  const defaults6 = /* @__PURE__ */ new Map();
  const read10 = async (c) => {
    if (!matches9(c.url)) return null;
    const id2 = String(c.tabId ?? c.pageIdentity), old = cache.get(id2);
    if (actions.busy(c.tabId ?? null)) return old?.result ?? null;
    const s = await c.eval(probe);
    try {
      validate3(s);
    } catch {
      return null;
    }
    let initial = defaults6.get(id2);
    if (s.documentKey && (initial?.account !== s.account || initial.documentKey !== s.documentKey)) {
      initial = { account: s.account, documentKey: s.documentKey, scopes: {} };
      defaults6.set(id2, initial);
      const pending = initial;
      const missing = Object.keys(titles).filter((k) => !k.startsWith("rank-") && !s.scopes[k]);
      if (missing.length) void c.eval(defaultsScript6(s.account, s.documentKey, missing)).then((value) => {
        if (defaults6.get(id2) === pending && value?.account === pending.account && value.documentKey === pending.documentKey) {
          pending.scopes = value.scopes;
          if (value.failed.length) import_plugins14.logger.debug("Wxt home default conditions unavailable", { keys: value.failed });
        }
      }).catch(() => {
        import_plugins14.logger.debug("Wxt home default conditions read failed");
      });
      if (defaults6.size > 30) defaults6.delete(defaults6.keys().next().value);
    }
    s.scopes = { ...initial?.scopes ?? {}, ...s.scopes };
    const known = old?.account === s.account && old.documentKey === s.documentKey ? { ...old.known } : {};
    for (const [k, d] of Object.entries(known)) if (!k.startsWith("rank-") && s.scopes[k] && canonical(s.scopes[k]) !== canonical(d.scope)) delete known[k];
    for (const d of s.datasets) known[d.key] = d;
    const stamp = canonical(s);
    if (old?.stamp !== stamp) {
      cache.set(id2, { stamp, account: s.account, documentKey: s.documentKey, known, result: old?.account === s.account ? old.result : void 0 });
      return null;
    }
    const slots = Object.keys(titles).map((k) => known[k] ?? (s.scopes[k] ? {
      key: k,
      scope: s.scopes[k],
      period: s.scopes[k].start === s.scopes[k].end ? s.scopes[k].start : `${s.scopes[k].start} \u81F3 ${s.scopes[k].end}`,
      labels: s.scopes[k].compare ? [`\u5BF9\u6BD4\u65E5\u671F\uFF1A${s.scopes[k].compare}`] : ["\u672A\u5F00\u542F\u65E5\u671F\u5BF9\u6BD4"],
      sections: [],
      empty: false
    } : { key: k }));
    const result = viewModel2(s, slots, c.url);
    cache.set(id2, { stamp, account: s.account, documentKey: s.documentKey, known, result });
    if (cache.size > 30) cache.delete(cache.keys().next().value);
    return result;
  };
  return {
    id: "wxt:home",
    match: (c) => matches9(c.url),
    extract: async (c) => {
      try {
        while (matches9(c.url)) {
          const result = await read10(c);
          if (result) return result;
          await c.sleep(1500);
          if (!matches9(String(await c.eval("location.href")))) break;
        }
      } catch {
      }
      return null;
    },
    observations: (c) => matches9(c.url) ? [{ id: "home-state", mode: "poll", lifecycle: "page", intervalMs: 1500, runImmediately: true }] : [],
    observe: async (c) => c.event.mode === "poll" ? read10(c) : null,
    actions: { [ACTION8]: actions.run, [CANCEL8]: actions.run }
  };
}
var homePage = createHomePage();

// packages/tx/wxt/manifest.ts
var wxtManifest = {
  schemaVersion: 1,
  packageId: "wxt",
  displayName: "\u4E07\u76F8\u53F0",
  version: "0.0.24",
  clientVersion: { stable: "3.0.31", preview: "3.0.31" },
  platform: "taobao-family",
  sites: ["generic"],
  pages: [
    { id: "wxt:keyword-association", path: "main/index", type: "report", docs: "docs/tx/wxt/keyword-association.md" },
    { id: "wxt:hky-manage", path: "manage/hky", type: "report", docs: "docs/tx/wxt/hky-manage.md" },
    { id: "wxt:shortvideo-manage", path: "manage/content", type: "report", docs: "docs/tx/wxt/shortvideo-manage.md" },
    { id: "wxt:union-manage", path: "manage/content", type: "report", docs: "docs/tx/wxt/union-manage.md" },
    { id: "wxt:display-manage", path: "manage/display", type: "report", docs: "docs/tx/wxt/display-manage.md" },
    { id: "wxt:shop-manage", path: "manage/shop", type: "report", docs: "docs/tx/wxt/shop-manage.md" },
    { id: "wxt:search-manage", path: "manage/search", type: "report", docs: "docs/tx/wxt/search-manage.md" },
    { id: "wxt:home", path: "index.html", type: "report", docs: "docs/tx/wxt/home.md" },
    { id: "wxt:creative-rank", path: "tool/creative/rank", type: "report", docs: "docs/tx/wxt/creative-rank.md" },
    { id: "wxt:scene-shop-insight", path: "dmp/item-insight", type: "report", docs: "docs/tx/wxt/shop-insight.md" },
    { id: "wxt:scene-universal-insight", path: "universal-insight/index", type: "report", docs: "docs/tx/wxt/insight-pages.md" },
    { id: "wxt:scene-grass-effect", path: "cross-bp/grass-planting-effect/index", type: "report", docs: "docs/tx/wxt/insight-pages.md" },
    { id: "wxt:scene-channel-insight", path: "insight-new/channel-launch/index", type: "report", docs: "docs/tx/wxt/insight-pages.md" },
    { id: "wxt:scene-item-insight", path: "cross-bp/item-insight/detail", type: "report", docs: "docs/tx/wxt/insight-pages.md" },
    { id: "wxt:scene-crowd-management", path: "dmp/crowds", type: "report", docs: "docs/tx/wxt/insight-pages.md" },
    { id: "wxt:scene-crowd-insight", path: "cross-bp/crowd-insight/insight", type: "report", docs: "docs/tx/wxt/insight-pages.md" },
    { id: "wxt:scene-traffic-analysis", path: "insight/search/traffic-analysis/index", type: "report", docs: "docs/tx/wxt/traffic-analysis.md" },
    { id: "wxt:scene-market-competition", path: "insight/search/compete-analysis/index", type: "report", docs: "docs/tx/wxt/market-competition.md" },
    { id: "wxt:scene-industry-flow", path: "insight/search/industry-analysis/index", type: "report", docs: "docs/tx/wxt/industry-analysis.md" },
    { id: "wxt:scene-industry-opportunity", path: "insight/search/industry-analysis/index", type: "report", docs: "docs/tx/wxt/industry-analysis.md" },
    { id: "wxt:scene-union-daily", path: "report/union_daily", type: "report", docs: "docs/tx/wxt/scene-research-plan.md" },
    { id: "wxt:scene-best", path: "report/bidword/index", type: "report", docs: "docs/tx/wxt/scene-research-plan.md" },
    { id: "wxt:scene-intention", path: "report/bidword/index", type: "report", docs: "docs/tx/wxt/scene-research-plan.md" },
    { id: "wxt:scene-potential", path: "report/bidword/index", type: "report", docs: "docs/tx/wxt/scene-research-plan.md" },
    { id: "wxt:scene-cpse", path: "report/cpse/index", type: "report", docs: "docs/tx/wxt/scene-research-plan.md" },
    { id: "wxt:scene-competition", path: "report/hangxian", type: "report", docs: "docs/tx/wxt/scene-research-plan.md" },
    { id: "wxt:scene-competition-item", path: "report/hangxian", type: "report", docs: "docs/tx/wxt/scene-research-plan.md" },
    { id: "wxt:scene-starshop", path: "report/star-shop/index", type: "report", docs: "docs/tx/wxt/scene-research-plan.md" },
    { id: "wxt:scene-video-value", path: "report/brix_container", type: "report", docs: "docs/tx/wxt/scene-research-plan.md" },
    { id: "wxt:scene-content-theme", path: "report/content_theme/index", type: "report", docs: "docs/tx/wxt/scene-research-plan.md" },
    { id: "alimama:acquisition-report", path: "report/shop_crowd", type: "report", docs: "docs/tx/wxt/scene-research-plan.md" },
    { id: "alimama:custom-promotion-report", path: "report/shop_crowd", type: "report", docs: "docs/tx/wxt/scene-research-plan.md" },
    { id: "alimama:shortvideo-report", path: "report/short_video_migrate", type: "report", docs: "docs/tx/wxt/scene-research-plan.md" },
    { id: "alimama:union-report", path: "report/union_migrate", type: "report", docs: "docs/tx/wxt/scene-research-plan.md" },
    { id: "wxt:site-growth", path: "report/brix/b_brix_report_all_scene", type: "report", docs: "docs/tx/wxt/fullsite-reports.md" },
    { id: "alimama:site-report", path: "report/site", type: "report", docs: "docs/tx/wxt/fullsite-reports.md" },
    { id: "alimama:onesite", path: "manage/onesite", type: "report", docs: "docs/tx/wxt/onesite.md" },
    { id: "alimama:campaign-report", path: "report/campaign", type: "report", docs: "docs/tx/wxt/campaign-report.md" },
    { id: "alimama:crowd-report", path: "report/crowd", type: "report", docs: "docs/tx/wxt/crowd-report.md" },
    { id: "alimama:item-report", path: "report/item_promotion", type: "report", docs: "docs/tx/wxt/promotion-reports.md" },
    { id: "alimama:content-report", path: "report/other_promotion", type: "report", docs: "docs/tx/wxt/promotion-reports.md" },
    { id: "alimama:keyword-report", path: "report/bidword", type: "report", docs: "docs/tx/wxt/expanded-reports.md" },
    { id: "alimama:adgroup-report", path: "report/adgroup", type: "report", docs: "docs/tx/wxt/expanded-reports.md" },
    { id: "alimama:realtime-report", path: "report/real_time", type: "report", docs: "docs/tx/wxt/expanded-reports.md" },
    { id: "alimama:area-report", path: "report/area", type: "report", docs: "docs/tx/wxt/expanded-reports.md" },
    { id: "alimama:creative-report", path: "report/creative", type: "report", docs: "docs/tx/wxt/expanded-reports.md" },
    { id: "alimama:account-report", path: "report/account", type: "report", docs: "docs/tx/wxt/account-report.md" }
  ]
};

// packages/tx/wxt/onesite/index.ts
var import_plugins16 = require("@dabi/plugins");

// packages/tx/wxt/onesite/actions.ts
var import_plugins15 = require("@dabi/plugins");

// packages/tx/wxt/onesite/model.ts
var LABELS7 = { trend: "\u63A8\u5E7F\u8D8B\u52BF", goods: "\u5546\u54C1\u8BA1\u5212\u6570\u636E", shop: "\u5168\u5E97\u8BA1\u5212\u6570\u636E" };
function isOnesite(url) {
  try {
    const u = new URL(url);
    return u.origin === "https://one.alimama.com" && u.pathname === "/index.html" && u.hash.split("?")[0] === "#!/manage/onesite" && !u.username && !u.password;
  } catch {
    return false;
  }
}
var canonical9 = (v) => JSON.stringify(v, (_k, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x);
function hash8(v) {
  let h = 0xcbf29ce484222325n;
  for (const b of new TextEncoder().encode(canonical9(v))) h = BigInt.asUintN(64, (h ^ BigInt(b)) * 0x100000001b3n);
  return h.toString(16);
}
var scope9 = (s) => canonical9(s.mode === "fee" ? [s.account, s.start, s.end, "fee"] : [s.account, s.start, s.end]);
var period8 = (s) => `${s.start} \u81F3 ${s.end}`;
function identity9(s, kind, list = s.list) {
  if (kind !== "trend" && list?.kind !== kind) throw Error("LIST_NOT_OBSERVED");
  return {
    targetKey: `alimama:onesite:${hash8(scope9(s))}`,
    resourceKind: `alimama.onesite.${kind}`,
    cacheDateBucket: false,
    sourceIdentity: hash8([scope9(s), s.attributionKey, kind, kind === "trend" ? [s.dimension, s.metrics.map((m) => [m.code, m.name]), s.comparison, s.comparisonDates] : [list.filters, list.columnKeys, list.columns]])
  };
}
function validateScope7(s) {
  if (s.status !== "ready" || !s.account || !/^\d{4}-\d{2}-\d{2}$/.test(s.start) || !/^\d{4}-\d{2}-\d{2}$/.test(s.end) || s.start > s.end) throw Error("SCOPE_NOT_READY");
}
function validateList7(l) {
  if (!["ready", "empty"].includes(l.status) || !Number.isInteger(l.total) || l.total < 0 || !Number.isInteger(l.offset) || l.offset < 0 || !Number.isInteger(l.size) || l.size <= 0 || !l.columns.length) throw Error("LIST_NOT_READY");
  if (l.rows.length !== Math.min(l.size, Math.max(0, l.total - l.offset)) || l.rows.some((r) => !r.id || r.cells.length !== l.columns.length) || new Set(l.rows.map((r) => r.id)).size !== l.rows.length) throw Error("LIST_INCOMPLETE");
}
function reportTable7(s, kind, list) {
  validateScope7(s);
  const rows = [["\u8D27\u54C1\u5168\u7AD9\u63A8\u5E7F", LABELS7[kind]], ["\u5E97\u94FA", s.shopName], ["\u6570\u636E\u5468\u671F", period8(s)], ["\u7EDF\u8BA1\u53E3\u5F84", s.attribution], ...s.modeLabel ? [["\u63A8\u5E7F\u6A21\u5F0F", s.modeLabel]] : []];
  if (kind === "trend") {
    if (s.trend.status === "empty") throw Error("NO_DATA");
    if (s.trend.status !== "ready" || !s.metrics.length || !s.trend.rows.length) throw Error("TREND_NOT_READY");
    rows.push(["\u63A8\u5E7F\u7EF4\u5EA6", s.dimensionLabel]);
    if (s.comparison) rows.push(["\u5BF9\u6BD4\u5468\u671F", s.comparisonDates.join("\u3001") || "\u6309\u9875\u9762\u663E\u793A\u7684\u5BF9\u6BD4\u53E3\u5F84"]);
    rows.push([], ["\u6838\u5FC3\u6570\u636E"], ["\u6307\u6807", "\u5F53\u524D\u5468\u671F\u6570\u503C", ...s.comparison ? ["\u5BF9\u6BD4\u5468\u671F\u6570\u503C", "\u6DA8\u8DCC\u5E45"] : []]);
    rows.push(...s.metrics.map((m) => [m.name, m.value, ...s.comparison ? [m.comparison, m.change] : []]));
    rows.push([], ["\u8D8B\u52BF\u660E\u7EC6"], ...s.start === s.end ? [["\u65F6\u95F4\u53E3\u5F84", "\u6309\u9875\u9762\u5C0F\u65F6\u7D2F\u8BA1\u503C\u4FDD\u7559\uFF0C\u4E0D\u4F5C\u9010\u5C0F\u65F6\u589E\u91CF\u6362\u7B97"]] : [], s.trend.headers, ...s.trend.rows);
  } else {
    if (!list || list.kind !== kind) throw Error("LIST_NOT_READY");
    validateList7({ ...list, offset: 0, size: Math.max(list.total, 1) });
    if (!list.rows.length) throw Error("NO_DATA");
    const entityIndex = list.columns.indexOf(kind === "goods" ? "\u5B9D\u8D1D\u4FE1\u606F" : "\u8BA1\u5212\u4FE1\u606F");
    const fields = kind === "goods" ? [["productName", "\u5546\u54C1\u540D"], ["productId", "\u5546\u54C1ID"], ["planName", "\u8BA1\u5212\u540D"], ["planGroup", "\u6240\u5728\u8BA1\u5212\u7EC4"], ["planId", "\u8BA1\u5212ID"], ["tags", "\u63A8\u5E7F\u6807\u7B7E"]] : [["planName", "\u8BA1\u5212\u540D"], ["planId", "\u8BA1\u5212ID"], ["tags", "\u63A8\u5E7F\u6807\u7B7E"]];
    const expand = (cells, values) => entityIndex < 0 ? cells : [...cells.slice(0, entityIndex), ...values, ...cells.slice(entityIndex + 1)];
    const columns2 = expand(list.columns, fields.map(([, name2]) => name2));
    const records = list.rows.map((r) => {
      if (entityIndex < 0) return r.cells;
      const e = r.entity;
      if (!e || e.planId !== r.id || !e.planName) throw Error("ENTITY_NOT_READY");
      return expand(r.cells, fields.map(([key]) => e[key]));
    });
    rows.push(["\u7B5B\u9009\u6761\u4EF6", list.filterLabels.join("\uFF1B") || "\u9875\u9762\u5F53\u524D\u7B5B\u9009"], ["\u8BB0\u5F55\u6570", String(list.total)], [], columns2, ...records);
  }
  const width = Math.max(...rows.map((r) => r.length));
  const name = `\u8D27\u54C1\u5168\u7AD9\u63A8\u5E7F_${LABELS7[kind]}_${kind === "trend" ? s.dimensionLabel + "_" : ""}${s.start}_${s.end}.csv`;
  return { fileName: name.replace(/[\\/:*?"<>|\x00-\x1f]/g, "-"), columns: Array.from({ length: width }, (_, i) => ({ key: String(i), header: "", format: "text" })), rows: rows.map((r) => Object.fromEntries(Array.from({ length: width }, (_, i) => [String(i), r[i] ?? ""]))) };
}

// packages/tx/wxt/onesite/probe.ts
function readOnesite() {
  const find = (path, within = document) => within.querySelector(`[mx-view^="${path}"]`);
  const state = (el) => {
    const frame = el?.vframe;
    const view = frame && Object.values(frame).find((v) => typeof v?.updater?.get === "function");
    return view?.updater.get();
  };
  const clean = (v) => String(v ?? "").replace(/[\ue000-\uf8ff]/g, "").replace(/\s+/g, " ").trim();
  const value = (v) => {
    const s2 = clean(v);
    return s2 === "-" ? "" : s2;
  };
  const rootEl = find("onebp/views/pages/manage/brix_onesite?") || find("onebp/views/pages/manage/onesite?");
  const root = state(rootEl), fieldsEl = find("onebp/views/pages/manage/common/fields?"), fields = state(fieldsEl);
  const listEl = find("onebp/views/pages/manage/onesite/campaign-list?"), l = state(listEl);
  const source = fields?.parentParams || root?.params;
  const params = source && { ...source, tab: l?.parentParams?.tab || source.tab };
  const user = fields?.user || root?.user;
  const s = { status: "unavailable", account: "", shopName: "", start: "", end: "", attribution: "", attributionKey: "", dimension: "", dimensionLabel: "", comparison: false, comparisonDates: [], metrics: [], trend: { status: "unavailable", headers: [], rows: [] } };
  if (document.readyState !== "complete" || !params || !user?.meta?.memberId) return s;
  s.account = String(user.meta.memberId);
  s.shopName = clean(user.meta.nickName).split(/[:：]/, 1)[0].trim();
  s.start = params.startTime;
  s.end = params.endTime;
  s.attributionKey = JSON.stringify([params.effectEqual, params.unifyType]);
  s.attribution = clean(Array.from(document.querySelectorAll("div,span")).find((e) => e.children.length === 0 && e.textContent?.includes("\u7EDF\u8BA1\u53E3\u5F84\u4E3A"))?.textContent);
  s.status = "ready";
  s.pageLoading = Array.from(rootEl?.querySelectorAll(".mx-loading-def") ?? []).some((e) => e.getClientRects().length > 0);
  const chartEl = find("cross-template/views/pages/report/number-chart?", fieldsEl ?? document), chart = state(chartEl);
  const samePeriod = (p) => p?.startTime === s.start && p?.endTime === s.end && (!params.unifyType || (p.unifyType || p.effectType) === params.unifyType) && (params.effectEqual == null || String(p.effectEqual) === String(params.effectEqual));
  const fee = params.unifyType === "real_whole_site" && params.promotionSceneList?.includes("promotion_scene_cost_ratio");
  s.mode = fee ? "fee" : "standard";
  s.modeLabel = fee ? "\u5168\u7AD9\u8D39\u6BD4\u6A21\u5F0F" : "\u5168\u7AD9\u6807\u51C6\u6A21\u5F0F";
  const tabs = Array.from(document.querySelectorAll('[mx-view^="magix-ports/gallery/mx-tabs/index"]')).map(state).find((t) => t?.selected === params.tab && t.list?.some((v) => v.code === "campaign"));
  if (tabs) s.availableLists = tabs.list.filter((v) => ["campaign", "campaignShopGroup"].includes(v.code)).map((v) => v.code === "campaignShopGroup" ? "shop" : "goods");
  const dim = fields?.curTab?.brixSpaceData?.itemSelectedMode ?? fields?.curTab?.params?.itemSelectedMode ?? (fee ? "" : void 0);
  s.dimension = dim ?? "";
  s.dimensionLabel = { all: "\u5168\u90E8\u63A8\u5E7F\u6A21\u5F0F", user_define: "\u5546\u54C1", "shop,group": "\u5168\u5E97" }[s.dimension] ?? "";
  if (fee) s.dimensionLabel = "\u5168\u7AD9\u8D39\u6BD4\u6A21\u5F0F";
  if (chart && fields && samePeriod(fields.parentParams) && samePeriod(chart.params) && (chart.params.itemSelectedMode ?? "") === (dim ?? "") && s.dimensionLabel) {
    s.comparison = chart.vs === true;
    s.comparisonDates = s.comparison && Array.isArray(chart.thedateList) ? chart.thedateList.filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && d !== s.start) : [];
    const metricEls = Array.from(chartEl.querySelectorAll('[mx-view^="magix-ports/gallery/mx-number/item?"]'));
    s.metrics = metricEls.map((e) => {
      const item = state(e)?.item, parts = Array.from(e.children);
      return { code: String(item?.code ?? ""), name: clean(item?.text || item?.name), value: value(parts[0]?.lastElementChild?.textContent), comparison: s.comparison ? value(parts[1]?.lastElementChild?.textContent) : "", change: s.comparison ? clean(parts[2]?.lastElementChild?.textContent) : "" };
    });
    const table3 = chartEl.querySelector("table"), headers = Array.from(table3?.querySelectorAll("thead th") ?? []).map((e) => clean(e.textContent));
    const rows = Array.from(table3?.querySelectorAll("tbody tr") ?? []);
    const codes = Array.isArray(chart.fields) ? chart.fields.map((f) => String(f.code)) : [];
    const valid = codes.length > 0 && JSON.stringify(codes) === JSON.stringify(s.metrics.map((m) => m.code)) && headers.length === codes.length + 1 && headers.slice(1).every((h, i) => h === s.metrics[i].name);
    const dateFor = (axis, base) => /^\d{2}:\d{2}$/.test(axis) && s.start === s.end ? `${base} ${axis}` : axis;
    if (valid && rows.length && rows.every((r) => r.cells.length === headers.length)) {
      s.trend.headers = [s.start === s.end ? "\u65E5\u671F\u65F6\u95F4" : "\u65E5\u671F", ...s.comparison && s.comparisonDates.length === 1 ? ["\u5BF9\u6BD4\u65E5\u671F\u65F6\u95F4"] : [], ...s.metrics.flatMap((m) => s.comparison ? [`${m.name}\uFF08\u672C\u671F\uFF09`, `${m.name}\uFF08\u5BF9\u6BD4\u671F\uFF09`, `${m.name}\uFF08\u6DA8\u8DCC\u5E45\uFF09`] : [m.name])];
      s.trend.rows = rows.map((r) => {
        const axis = clean(r.cells[0].textContent);
        return [dateFor(axis, s.start), ...s.comparison && s.comparisonDates.length === 1 ? [dateFor(axis, s.comparisonDates[0])] : [], ...Array.from(r.cells).slice(1).flatMap((td) => {
          const current2 = td.children[0], comparison = td.children[1];
          const number = value(current2 ? Array.from(current2.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join("") : td.textContent);
          return s.comparison ? [number, value(comparison?.textContent), clean(current2?.querySelector("span")?.textContent)] : [number];
        })];
      });
      const axes = s.trend.rows.map((r) => r[0]);
      const expected = s.start === s.end ? 24 : Math.round((Date.parse(s.end) - Date.parse(s.start)) / 864e5) + 1;
      s.trend.status = axes.length === expected && new Set(axes).size === expected && axes.every((x) => x.slice(0, 10) >= s.start && x.slice(0, 10) <= s.end) ? "ready" : "loading";
    } else s.trend.status = "loading";
  } else s.trend.status = "loading";
  if (l && listEl) {
    const kind = params.tab === "campaignShopGroup" ? "shop" : "goods";
    const ths = Array.from(listEl.querySelectorAll("thead th"));
    const columns2 = ths.slice(1).map((h, i) => i === 0 ? "\u72B6\u6001" : i === 1 ? kind === "shop" ? "\u8BA1\u5212\u4FE1\u606F" : "\u5B9D\u8D1D\u4FE1\u606F" : clean(l.selectedTdList?.find((f) => f.code === h.getAttribute("mx-stickytable-drag"))?.name || h.textContent).replace(/点击降序|点击升序/g, "").trim());
    const columnKeys = ths.slice(1).map((h, i) => h.getAttribute("mx-stickytable-drag") || ["status", "entity"][i] || String(i));
    const dataRows = Array.from(listEl.querySelectorAll("tbody tr")).filter((tr) => tr.querySelector('input[type="checkbox"]'));
    const rawList = Array.isArray(l.list) ? l.list : [];
    const rowMap = new Map(rawList.map((r) => [String(r.campaignId), r]));
    const collected = dataRows.map((tr) => {
      const id2 = tr.querySelector('input[type="checkbox"]')?.value ?? "";
      const cells = Array.from(tr.cells).slice(1).map((td) => value(td.innerText));
      const st = state(find("magix-ports/gallery/mx-status/index?", tr));
      if (cells.length) cells[0] = clean(st?.info?.text || st?.cur?.text || st?.list?.find((i) => i.value === st.selected)?.text);
      const raw = rowMap.get(id2);
      const material = raw?.adgroupList?.[0]?.material;
      const entity = {
        productName: kind === "goods" ? value(material?.materialName) : "",
        productId: kind === "goods" ? value(material?.materialId) : "",
        planName: value(raw?.campaignName),
        planGroup: kind === "goods" ? value(raw?.campaignGroupName) : "",
        planId: id2,
        tags: value(find("onebp/views/pages/manage/common/tag?", tr)?.innerText)
      };
      const productIdLabel = kind === "goods" ? Array.from(tr.cells[2]?.querySelectorAll("span") ?? []).map((e) => clean(e.textContent)).find((t) => /^宝贝ID[：:]\s*(?:\d+|-)$/.test(t)) : void 0;
      const entityReady = kind === "shop" || productIdLabel != null && value(productIdLabel.replace(/^宝贝ID[：:]\s*/, "")) === entity.productId;
      return { id: id2, cells, entity: entityReady ? entity : void 0 };
    });
    const { offset, pageSize, ...filters } = l.params ?? {};
    const condition = l.submitParams?.rptQuery?.conditionList?.[0];
    const filterLabels = Object.keys(l.filterNames ?? {}).flatMap((k) => {
      const v = filters[k];
      if (v == null || v === "_replace_none" || v === "" || Array.isArray(v) && !v.length) return [];
      const options = l[k];
      const names = Array.isArray(options) ? options.filter((o) => (Array.isArray(v) ? v.map(String) : String(v).split(",")).includes(String(o.code))).map((o) => clean(o.name)) : [];
      return names.length ? [`${clean(l.filterNames[k])}\uFF1A${names.join("\u3001")}`] : [];
    });
    if (filters.searchValue) filterLabels.push(`\u641C\u7D22\uFF1A${clean(filters.searchValue)}`);
    if (filters.orderField) {
      const title = l.selectedTdList?.find((f) => f.code === filters.orderField)?.name;
      if (title) filterLabels.push(`\u6392\u5E8F\uFF1A${clean(title)}${/asc/i.test(filters.orderBy) ? "\u5347\u5E8F" : "\u964D\u5E8F"}`);
    }
    const ready2 = samePeriod(l.parentParams) && l.parentParams.tab === params.tab && samePeriod(condition) && l.submitParams.offset === offset && l.submitParams.pageSize === pageSize && rawList.length === collected.length && collected.every((r) => rowMap.has(r.id) && r.cells.length === columns2.length && r.cells[0] && r.entity?.planName) && rawList.every((r) => !r.reportInfoList?.length || r.reportInfoList.every((p) => samePeriod(p.condition)));
    s.list = { kind, status: ready2 ? l.count === 0 ? "empty" : "ready" : "loading", offset, size: pageSize, total: l.count, filters, filterLabels, columns: columns2, columnKeys, rows: collected, sizes: l.pageSizes ?? [] };
  }
  const standardMiniCharts = !fee && !chartEl && fieldsEl && s.dimensionLabel && fields?.curTab?.params?.itemSelectedMode === dim && find("cross-template/views/pages/report/number-field", fieldsEl);
  if ((fee || standardMiniCharts) && !s.pageLoading && samePeriod(fields?.curTab?.params)) {
    const definitions = fields.curTab.selectedFieldList || [];
    const numbers = Array.from(fieldsEl?.querySelectorAll('[mx-view^="magix-ports/gallery/mx-number/item?"]') || []);
    const metrics = numbers.map((e) => {
      const item = state(e)?.item;
      return { code: String(item?.code || ""), name: clean(item?.text || item?.name), value: value(e.children[0]?.lastElementChild?.textContent), comparison: "", change: "" };
    });
    if (definitions.length && JSON.stringify(metrics.map((m) => m.code)) === JSON.stringify(definitions.map((f) => f.code)) && Array.isArray(fields.list) && fields.sum && typeof fields.sum === "object") {
      const empty = !fields.list.length && !Object.keys(fields.sum).length;
      if (standardMiniCharts) {
        const comparisonEmpty = Array.isArray(fields.vsList) && !fields.vsList.length && fields.vsSum && typeof fields.vsSum === "object" && !Object.keys(fields.vsSum).length;
        const hasOnlyPlaceholders = numbers.every((e) => {
          const current2 = clean(e.children[0]?.lastElementChild?.textContent);
          const comparison = e.children[1]?.lastElementChild;
          return current2 === "-" && (!comparison || clean(comparison.textContent) === "-");
        });
        if (!empty || !comparisonEmpty || !hasOnlyPlaceholders) return s;
      }
      s.metrics = metrics;
      s.comparison = false;
      s.comparisonDates = [];
      if (empty) s.trend.status = "empty";
      else {
        const hourly = s.start === s.end;
        const axes = hourly ? Array.from({ length: 24 }, (_, i) => String(i)) : Array.from({ length: Math.round((Date.parse(s.end) - Date.parse(s.start)) / 864e5) + 1 }, (_, i) => new Date(Date.parse(s.start) + i * 864e5).toISOString().slice(0, 10));
        const key = (row) => hourly ? String(row.hourId) : String(row.thedate).slice(0, 10);
        const raw = fields.list, map = new Map(raw.map((row) => [key(row), row]));
        if (map.size === raw.length && raw.every((row) => axes.includes(key(row)) && (!row.thedate || String(row.thedate).slice(0, 10) >= s.start && String(row.thedate).slice(0, 10) <= s.end))) {
          const format = (v, f) => v == null || v === "" || v === "-" ? "" : value(String((f.formatFn || fields.FormatFn?.[f.properties?.formater || "formatFloat"] || String)(v)).replace(/<[^>]*>/g, ""));
          s.trend.headers = [hourly ? "\u65E5\u671F\u65F6\u95F4" : "\u65E5\u671F", ...metrics.map((m) => m.name)];
          s.trend.rows = axes.map((axis) => [hourly ? `${s.start} ${axis.padStart(2, "0")}:00` : axis, ...definitions.map((f) => format(map.get(axis)?.[f.code], f))]);
          s.trend.status = "ready";
        }
      }
    }
  }
  return s;
}
var ONESITE_PROBE = `(${readOnesite.toString()})()`;
function operateOnesite(operation, target) {
  const els = (root, selector) => Array.from(root.querySelectorAll(selector));
  let element;
  if (operation === "tab") element = els(document, "a[mx-click]").find((e) => e.id.endsWith(target === "shop" ? "_campaignShopGroup" : "_campaign"));
  else if (operation === "size") element = els(document, "[mx-click]").find((e) => e.textContent?.trim() === `${target}\u6761/\u9875` && e.getClientRects().length > 0);
  else {
    const p = document.querySelector('[mx-view^="onebp/views/pages/manage/onesite/campaign-list?"] [mx-view^="magix-ports/gallery/mx-pagination/index"]');
    if (!p) return false;
    if (operation === "size-open") element = p.querySelector(".mx-trigger");
    else {
      element = els(p, "a[mx-click]").find((e) => e.textContent?.trim() === target);
      if (!element) {
        const input = p.querySelector("input");
        if (!input) return false;
        input.value = target;
        input.dispatchEvent(new Event("change", { bubbles: true }));
        element = els(p, "button").find((e) => e.textContent?.trim() === "\u8DF3\u8F6C");
      }
    }
  }
  if (!element || element.getAttribute("aria-disabled") === "true") return false;
  element.click();
  return true;
}
var operationScript7 = (operation, target = "") => `(${operateOnesite.toString()})(${JSON.stringify(operation)},${JSON.stringify(target)})`;

// packages/tx/wxt/onesite/actions.ts
var ACTION9 = "alimama.onesite.export";
var CANCEL9 = "alimama.onesite.cancel";
var INITIAL_PROGRESS7 = 8;
var active8 = /* @__PURE__ */ new Map();
var busy7 = (tab) => active8.has(tab);
var randomWait8 = () => 5e3 + Math.floor(Math.random() * 3001);
var pause9 = (ms, signal) => new Promise((resolve, reject) => {
  signal.throwIfAborted();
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
var listScope7 = (l) => canonical9([l.kind, l.filters, l.columnKeys, l.columns]);
async function collectList7(initial, kind, io, expected) {
  const read10 = async () => {
    const s = await io.read();
    validateScope7(s);
    if (scope9(s) !== scope9(initial) || s.attributionKey !== initial.attributionKey) throw Error("ACTION_CANCELLED");
    return s;
  };
  let current2 = await read10();
  const waitReady = async (offset, size, previousRows) => {
    let previous = "";
    for (let n = 0; n < 60; n++) {
      await io.wait(500);
      const s = await read10(), l = s.list;
      if (l?.kind === kind && (offset == null || l.offset === offset) && (size == null || l.size === size) && ["ready", "empty"].includes(l.status) && (previousRows == null || canonical9(l.rows.map((r) => r.id)) !== previousRows)) {
        validateList7(l);
        const key = canonical9(l);
        if (key === previous) {
          current2 = s;
          return;
        }
        previous = key;
      } else previous = "";
    }
    throw Error("LIST_LOAD_TIMEOUT");
  };
  const operate = async (op, value = "") => {
    if (!await io.operate(op, value)) throw Error("CONTROL_UNAVAILABLE");
  };
  if (current2.list?.kind !== kind) {
    await io.wait(randomWait8());
    await read10();
    await operate("tab", kind);
    await waitReady();
  } else await waitReady();
  let baseline = current2.list;
  if (expected && listScope7(expected) !== listScope7(baseline)) throw Error("ACTION_CANCELLED");
  if (baseline.total === 0) throw Error("NO_DATA");
  const check = async () => {
    const s = await read10(), l = s.list;
    if (!l || listScope7(l) !== listScope7(baseline) || l.total !== baseline.total) throw Error("ACTION_CANCELLED");
    return s;
  };
  if (baseline.total > baseline.size && baseline.size !== 100 && baseline.sizes.includes(100)) {
    await io.wait(randomWait8());
    await check();
    await operate("size-open");
    await io.wait(400);
    await operate("size", "100");
    await waitReady(0, 100, canonical9(current2.list.rows.map((r) => r.id)));
    if (listScope7(current2.list) !== listScope7(baseline) || current2.list.total !== baseline.total) throw Error("ACTION_CANCELLED");
  }
  baseline = { ...baseline, size: current2.list.size };
  const all = [], ids = /* @__PURE__ */ new Set(), pages = Math.ceil(baseline.total / baseline.size);
  for (let page = 1; page <= pages; page++) {
    const offset = (page - 1) * baseline.size;
    if (current2.list.offset !== offset) {
      await io.wait(randomWait8());
      await check();
      await operate("page", String(page));
      await waitReady(offset, baseline.size, canonical9(current2.list.rows.map((r) => r.id)));
    }
    current2 = await check();
    const l = current2.list;
    validateList7(l);
    if (l.offset !== offset || l.size !== baseline.size) throw Error("LIST_PAGE_CHANGED");
    for (const r of l.rows) {
      if (ids.has(r.id)) throw Error("LIST_DUPLICATE");
      ids.add(r.id);
      all.push(r);
    }
    (0, import_plugins15.updateActionStatus)({ phase: "running", progress: INITIAL_PROGRESS7 + Math.floor(page / pages * (88 - INITIAL_PROGRESS7)), message: `\u6B63\u5728\u6574\u7406${LABELS7[kind]}\uFF1A\u7B2C ${page}/${pages} \u9875\uFF0C\u5171 ${all.length}/${baseline.total} \u6761` });
  }
  if (all.length !== baseline.total) throw Error("LIST_INCOMPLETE");
  return { snapshot: current2, list: { ...baseline, offset: 0, size: Math.max(all.length, 1), rows: all, status: "ready" } };
}
var runAction7 = async (context) => {
  const runId = `alimama-onesite-${Date.now()}`;
  if (context.capability === CANCEL9) {
    active8.get(context.tabId)?.abort();
    return { status: "done", runId, message: "\u5BFC\u51FA\u5DF2\u505C\u6B62\u3002" };
  }
  if (active8.has(context.tabId)) return { status: "error", runId, message: "\u6B63\u5728\u6574\u7406\u62A5\u8868\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  const controller = new AbortController();
  active8.set(context.tabId, controller);
  const { signal } = controller;
  try {
    const { kind, snapshot, list: expected } = context.payload;
    if (!Object.hasOwn(LABELS7, kind) || context.capability !== ACTION9) throw Error("INVALID_ACTION");
    validateScope7(snapshot);
    (0, import_plugins15.updateActionStatus)({ phase: "running", progress: INITIAL_PROGRESS7, message: `\u6B63\u5728\u51C6\u5907${LABELS7[kind]}` });
    const io = {
      read: async () => {
        signal.throwIfAborted();
        return await (0, import_plugins15.evalPage)(ONESITE_PROBE);
      },
      operate: async (op, target) => {
        signal.throwIfAborted();
        return await import_plugins15.browser.eval(operationScript7(op, target)) === true;
      },
      wait: (ms) => pause9(ms, signal)
    };
    let current2 = await io.read();
    validateScope7(current2);
    if (kind !== "trend" && current2.availableLists && !current2.availableLists.includes(kind)) throw Error("LIST_NOT_AVAILABLE");
    if (scope9(current2) !== scope9(snapshot) || current2.attributionKey !== snapshot.attributionKey) throw Error("ACTION_CANCELLED");
    let list;
    if (kind !== "trend") {
      if (current2.list?.kind !== kind) {
        await io.wait(randomWait8());
        const before = await io.read();
        if (scope9(before) !== scope9(snapshot)) throw Error("ACTION_CANCELLED");
        if (!await io.operate("tab", kind)) throw Error("CONTROL_UNAVAILABLE");
        let stable = "";
        for (let i = 0; i < 60; i++) {
          await io.wait(500);
          current2 = await io.read();
          if (scope9(current2) !== scope9(snapshot)) throw Error("ACTION_CANCELLED");
          if (current2.list?.kind === kind && ["ready", "empty"].includes(current2.list.status)) {
            const next = canonical9(current2.list);
            if (next === stable) break;
            stable = next;
          }
        }
      }
      if (!current2.list || current2.list.kind !== kind) throw Error("LIST_NOT_READY");
      validateList7(current2.list);
      if (expected && listScope7(expected) !== listScope7(current2.list)) throw Error("ACTION_CANCELLED");
      list = current2.list;
    } else {
      if (canonical9(identity9(current2, kind)) !== canonical9(identity9(snapshot, kind))) throw Error("ACTION_CANCELLED");
      reportTable7(current2, kind);
    }
    const key = identity9(current2, kind, list), cached = import_plugins15.resourceCache.get(key);
    let files = cached.phase === "ready" && cached.fileId && cached.outputPath && cached.metadata?.complete === true ? [{ path: cached.outputPath, fileId: cached.fileId }] : [];
    if (!files.length) {
      if (kind !== "trend") {
        const result = await collectList7(current2, kind, io, list);
        current2 = result.snapshot;
        list = result.list;
      }
      const latest = await io.read();
      if (scope9(latest) !== scope9(current2) || canonical9(identity9(latest, kind)) !== canonical9(key)) throw Error("ACTION_CANCELLED");
      if (kind === "trend" && canonical9([latest.metrics, latest.trend]) !== canonical9([current2.metrics, current2.trend])) throw Error("REPORT_CHANGED");
      signal.throwIfAborted();
      const table3 = reportTable7(current2, kind, list);
      (0, import_plugins15.updateActionStatus)({ phase: "running", progress: 94, message: `\u6B63\u5728\u4FDD\u5B58${LABELS7[kind]}` });
      const saved = await import_plugins15.resourceCache.run(key, () => (0, import_plugins15.saveCSV)({ path: reportDirectory(current2.shopName, "\u8D27\u54C1\u5168\u7AD9\u63A8\u5E7F"), tables: [table3], resourceCacheMetadata: { complete: true, records: kind === "trend" ? current2.trend.rows.length : list.rows.length } }));
      if (!saved.ok || saved.saved.length !== 1 || !saved.saved[0].fileId) throw Error("SAVE_FAILED");
      files = saved.saved;
    }
    signal.throwIfAborted();
    return { status: "done", runId, message: `${LABELS7[kind]}\u5DF2\u4FDD\u5B58\u3002`, count: 1, collectedCount: kind === "trend" ? current2.trend.rows.length : list.total, outputFiles: files.map((f) => f.path), fileIds: files.map((f) => f.fileId), context: { summary: `${LABELS7[kind]}\uFF1B${current2.start} \u81F3 ${current2.end}${kind === "trend" ? `\uFF1B${current2.dimensionLabel}` : "\uFF1B\u5F53\u524D\u7B5B\u9009\u4E0B\u7684\u5168\u90E8\u8BB0\u5F55"}\u3002` } };
  } catch (error) {
    const code = error instanceof Error ? error.message : String(error), cancelled = signal.aborted || code === "ACTION_CANCELLED";
    import_plugins15.logger.debug("Alimama onesite export failed", { code });
    return { status: "error", runId, errorCode: cancelled ? "ACTION_CANCELLED" : "ALIMAMA_EXPORT_FAILED", message: cancelled ? "\u5BFC\u51FA\u5DF2\u505C\u6B62\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u6761\u4EF6\u91CD\u65B0\u64CD\u4F5C\u3002" : code === "LIST_NOT_AVAILABLE" ? "\u5F53\u524D\u8D26\u53F7\u9875\u9762\u672A\u63D0\u4F9B\u8FD9\u7C7B\u8BA1\u5212\u5165\u53E3\uFF0C\u8BF7\u6838\u5BF9\u5F53\u524D\u63A8\u5E7F\u6A21\u5F0F\u3002" : code === "NO_DATA" ? "\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u6570\u636E\u3002" : "\u62A5\u8868\u6682\u672A\u5B8C\u6574\u4FDD\u5B58\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u6570\u636E\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002" };
  } finally {
    active8.delete(context.tabId);
  }
};

// packages/tx/wxt/onesite/index.ts
var views7 = /* @__PURE__ */ new Map();
var prompts6 = {
  trend: { label: "\u5206\u6790\u63A8\u5E7F\u8D8B\u52BF", text: "\u5206\u6790\u5F53\u524D\u63A8\u5E7F\u7EF4\u5EA6\u7684\u6838\u5FC3\u6C47\u603B\u548C\u65F6\u95F4\u8D8B\u52BF\uFF0C\u6307\u51FA\u660E\u663E\u53D8\u5316\u548C\u9700\u8981\u5173\u6CE8\u7684\u65F6\u95F4\u6BB5\u3002\u62A5\u8868\u6709\u5BF9\u6BD4\u6570\u636E\u65F6\u518D\u8BF4\u660E\u6DA8\u8DCC\uFF1B\u5C0F\u65F6\u6570\u636E\u6309\u9875\u9762\u7D2F\u8BA1\u53E3\u5F84\u7406\u89E3\uFF0C\u4E0D\u76F8\u52A0\u3002" },
  goods: { label: "\u54EA\u4E9B\u5546\u54C1\u9700\u8981\u8C03\u6574", text: "\u5206\u6790\u5F53\u524D\u7B5B\u9009\u4E0B\u7684\u5546\u54C1\u63A8\u5E7F\u8BB0\u5F55\uFF0C\u7ED3\u5408\u62A5\u8868\u5B9E\u9645\u63D0\u4F9B\u7684\u82B1\u8D39\u3001\u6210\u4EA4\u3001\u6295\u4EA7\u7B49\u6307\u6807\uFF0C\u627E\u51FA\u503C\u5F97\u7EE7\u7EED\u6295\u5165\u548C\u9700\u8981\u68C0\u67E5\u7684\u5546\u54C1\u6216\u8BA1\u5212\uFF0C\u5E76\u8BF4\u660E\u4F9D\u636E\u3002" },
  shop: { label: "\u6BD4\u8F83\u5168\u5E97\u8BA1\u5212", text: "\u6BD4\u8F83\u5F53\u524D\u7B5B\u9009\u4E0B\u5404\u5168\u5E97\u63A8\u5E7F\u8BA1\u5212\u7684\u8868\u73B0\uFF0C\u7ED3\u5408\u62A5\u8868\u5B9E\u9645\u63D0\u4F9B\u7684\u9884\u7B97\u3001\u82B1\u8D39\u3001\u6210\u4EA4\u548C\u6295\u4EA7\u7B49\u6307\u6807\u8BF4\u660E\u5DEE\u5F02\uFF0C\u5E76\u7ED9\u51FA\u5EFA\u8BAE\u3002" }
};
function unavailable(s, url) {
  const key = `alimama:onesite:${hash8(scope9(s))}`;
  return { data: s, viewModel: {
    schemaVersion: 1,
    site: "generic",
    platform: "taobao-family",
    module: "alimama-onesite",
    pageType: "seller-admin",
    identity: { key, stableKey: key, sourceUrl: url, sourceTitle: "\u4E07\u76F8\u53F0 \xB7 \u8D27\u54C1\u5168\u7AD9\u63A8\u5E7F", entityType: "report", entityId: "onesite" },
    scope: { entityKey: key, cacheKey: key },
    refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    card: { title: "\u4E07\u76F8\u53F0 > \u8425\u9500\u63D2\u4EF6", info: { title: "\u8D27\u54C1\u5168\u7AD9\u63A8\u5E7F", tags: [s.shopName, period8(s)].filter(Boolean) }, sections: [] },
    resources: [],
    references: [],
    suggestions: [],
    interaction: { composerEnabled: false },
    message: "\u5F53\u524D\u62A5\u8868\u6682\u672A\u5B8C\u6574\u8BFB\u53D6\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5\u3002"
  } };
}
async function read7(c) {
  if (!isOnesite(c.url)) return null;
  const s = await c.eval(ONESITE_PROBE);
  const tab = String(c.tabId ?? c.pageIdentity), old = views7.get(tab);
  try {
    if (!s) throw Error("SCOPE_NOT_READY");
    validateScope7(s);
  } catch {
    return null;
  }
  if (s.readError) return unavailable(s, c.url);
  if (busy7(c.tabId ?? null) && old && scope9(old.snapshot) === scope9(s)) return old.result;
  if (s.pageLoading || !["ready", "empty"].includes(s.trend.status) || !s.metrics.length || !s.list || !["ready", "empty"].includes(s.list.status)) {
    return null;
  }
  const lists = old && scope9(old.snapshot) === scope9(s) ? { ...old.lists } : {};
  if (s.list && ["ready", "empty"].includes(s.list.status)) lists[s.list.kind] = s.list;
  const ready2 = s.status === "ready", kinds = ["trend", "goods", "shop"].filter((kind) => kind === "trend" || !s.availableLists || s.availableLists.includes(kind));
  const resources = ready2 ? kinds.map((kind) => {
    const available = kind === "trend" || !s.availableLists || s.availableLists.includes(kind);
    const list = lists[kind], key2 = kind === "trend" || list ? identity9(s, kind, list) : null;
    const metadata = { initialProgress: INITIAL_PROGRESS7, blockInteraction: kind !== "trend" && (s.list?.kind !== kind || !list || list.total > list.size || list.offset > 0), cancelOnDeactivate: true, cancelCapability: CANCEL9, cancelActionId: "cancel-onesite-export", silentCancelErrorCodes: "ACTION_CANCELLED" };
    return { id: `alimama:onesite:${hash8(scope9(s))}:${kind}:${key2?.sourceIdentity ?? "pending"}`, title: LABELS7[kind], type: "data-table", previewable: true, actions: [
      { id: "download", type: "download", capability: ACTION9, label: "\u5BFC\u51FA", payload: { kind, snapshot: s, list }, defaultState: !available || (kind === "trend" ? s.trend.status === "empty" : list?.status === "empty") ? "disabled" : "ready", tooltip: !available ? `\u5F53\u524D\u8D26\u53F7\u9875\u9762\u672A\u63D0\u4F9B${LABELS7[kind]}\u5165\u53E3` : (kind === "trend" ? s.trend.status === "empty" : list?.status === "empty") ? "\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u6570\u636E" : `\u5BFC\u51FA${LABELS7[kind]}`, metadata: { ...metadata, runningMessage: `\u6B63\u5728\u51C6\u5907${LABELS7[kind]}`, runningLabel: "\u5BFC\u51FA\u4E2D", doneLabel: "\u9884\u89C8", doneTooltip: "\u5DF2\u5BFC\u51FA\uFF0C\u70B9\u51FB\u9884\u89C8", errorLabel: "\u91CD\u8BD5", ...key2 ? { cacheResourceKind: key2.resourceKind, cacheSourceIdentity: key2.sourceIdentity, cacheDateBucket: false, cacheLabel: LABELS7[kind] } : {} } }
    ], metadata: { cardActionId: "download", doneAction: "preview" } };
  }) : [];
  const key = `alimama:onesite:${hash8(scope9(s))}`;
  const message = ready2 ? [
    "\u8D27\u54C1\u5168\u7AD9\u63A8\u5E7F",
    `\u5468\u671F\uFF1A${period8(s)}`,
    ...s.shopName ? [`\u5E97\u94FA\uFF1A${s.shopName}`] : [],
    ...s.modeLabel ? [`\u63A8\u5E7F\u6A21\u5F0F\uFF1A${s.modeLabel}`] : [],
    ...s.trend.status === "empty" ? ["\u63A8\u5E7F\u8D8B\u52BF\uFF1A\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u6570\u636E\u3002"] : [],
    ...s.mode === "fee" ? [] : [`\u63A8\u5E7F\u8D8B\u52BF\u7EF4\u5EA6\uFF1A${s.dimensionLabel || "\u6B63\u5728\u8BFB\u53D6"}`],
    ...s.trend.status !== "ready" ? [] : s.metrics.filter((m) => ["charge", "roi", "alipayInshopNum"].includes(m.code)).map((m) => `${m.name}\uFF1A${m.value || "\u2014"}`),
    ...s.list?.status === "empty" ? [`${LABELS7[s.list.kind]}\uFF1A\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u6570\u636E\u3002`] : [],
    `\u5728\u5BF9\u8BDD\u4E2D\u53EF\u4EE5\u901A\u8FC7 **\`@\`** \u6765\u5F15\u7528\u9875\u9762\u4E0A\u7684\u6570\u636E\uFF0C\u6BD4\u5982 **\`@${LABELS7.trend}\`** \u53EF\u4EE5\u5206\u6790\u63A8\u5E7F\u8D8B\u52BF\uFF0C**\`@${LABELS7.goods}\`** \u53EF\u4EE5\u5206\u6790\u5546\u54C1\u8BA1\u5212${s.availableLists && !s.availableLists.includes("shop") ? "\u3002" : `\uFF0C**\`@${LABELS7.shop}\`** \u53EF\u4EE5\u5BF9\u6BD4\u5168\u5E97\u8BA1\u5212\u3002`}`
  ].join("\n\n") : "\u5F53\u524D\u9875\u9762\u6570\u636E\u5C1A\u672A\u8BFB\u53D6\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u5019\u3002";
  const result = { data: s, viewModel: {
    schemaVersion: 1,
    site: "generic",
    platform: "taobao-family",
    module: "alimama-onesite",
    pageType: "seller-admin",
    identity: { key, stableKey: key, sourceUrl: c.url, sourceTitle: "\u4E07\u76F8\u53F0 \xB7 \u8D27\u54C1\u5168\u7AD9\u63A8\u5E7F", entityType: "report", entityId: "onesite" },
    scope: { entityKey: key, cacheKey: identity9(s, "trend").targetKey },
    refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    card: { title: "\u4E07\u76F8\u53F0 > \u8425\u9500\u63D2\u4EF6", info: { title: "\u8D27\u54C1\u5168\u7AD9\u63A8\u5E7F", tags: ready2 ? [s.shopName, period8(s)].filter(Boolean) : [] }, sections: resources.length ? [{ kind: "resources", id: "onesite-exports", title: "\u5BFC\u51FA\u62A5\u8868", resourceIds: resources.map((r) => r.id) }] : [] },
    resources,
    references: resources.filter((_r, i) => kinds[i] === "trend" || !s.availableLists || s.availableLists.includes(kinds[i])).map((r) => ({ token: `@${r.title}`, label: r.title, resourceId: r.id, bindToResource: true, onPrepareError: "stop" })),
    suggestions: resources.map((r, i) => ({ id: `analyze-${kinds[i]}`, label: prompts6[kinds[i]].label, prompt: `@${r.title} \u6570\u636E\u5468\u671F\uFF1A${period8(s)}\u3002${kinds[i] === "trend" ? `\u63A8\u5E7F\u7EF4\u5EA6\uFF1A${s.dimensionLabel}\u3002` : ""}${prompts6[kinds[i]].text}\u4EC5\u4F9D\u636E\u62A5\u8868\u5DF2\u6709\u6570\u636E\uFF0C\u4E0D\u628A\u7F3A\u5931\u5F53\u96F6\uFF0C\u4E0D\u7F16\u9020\u539F\u56E0\uFF1B\u6837\u672C\u6216\u6307\u6807\u4E0D\u8DB3\u65F6\u8BF4\u660E\u9650\u5236\u3002\u53EA\u7ED9\u5EFA\u8BAE\uFF0C\u4E0D\u6267\u884C\u6295\u653E\u4FEE\u6539\u3002`, requiredResources: [{ resourceId: r.id, actionId: "download" }] })),
    interaction: { composerEnabled: ready2 },
    message
  } };
  views7.set(tab, { snapshot: s, lists, result });
  if (views7.size > 30) views7.delete(views7.keys().next().value);
  return result;
}
async function extract8(c) {
  if (!isOnesite(c.url)) return null;
  try {
    let attempts = 0;
    while (true) {
      const result = await read7(c);
      if (result) return result;
      if (++attempts >= 20) {
        const snapshot = await c.eval(ONESITE_PROBE);
        if (snapshot?.status === "ready") return unavailable(snapshot, c.url);
      }
      await c.sleep(1500);
      if (!isOnesite(String(await c.eval("location.href")))) return null;
    }
  } catch (error) {
    import_plugins16.logger.debug("Onesite extraction failed", { reason: String(error) });
    return null;
  }
}
var onesitePage = { id: "alimama:onesite", match: (c) => isOnesite(c.url), extract: extract8, actions: { [ACTION9]: runAction7, [CANCEL9]: runAction7 }, observations: (c) => isOnesite(c.url) ? [{ id: "onesite-state", mode: "poll", lifecycle: "page", intervalMs: 1500, runImmediately: true }] : [], observe: (c) => c.event.mode === "poll" ? read7(c) : Promise.resolve(null) };

// packages/tx/wxt/campaign-report/actions.ts
var import_plugins17 = require("@dabi/plugins");

// packages/tx/wxt/campaign-report/model.ts
var LABELS8 = { summary: "\u6570\u636E\u6C47\u603B", plans: "\u8BA1\u5212\u6570\u636E\u660E\u7EC6" };
function isCampaignReport(url) {
  try {
    const u = new URL(url);
    return u.origin === "https://one.alimama.com" && u.pathname === "/index.html" && u.hash.split("?")[0] === "#!/report/campaign" && !u.username && !u.password;
  } catch {
    return false;
  }
}
var scope10 = (s) => canonical([s.account, s.start, s.end]);
function conditions(s, kind) {
  const excluded = /* @__PURE__ */ new Set(["offset", "pageSize", "from", "tab", "curTemplateId", ...kind === "summary" ? ["queryDomains", "searchKey", "searchValue", "orderField", "orderBy", "havingList"] : ["vsType", "vsTime"]]);
  return Object.fromEntries(Object.entries(s.params).filter(([k, v]) => !excluded.has(k) && v !== void 0 && v !== null && v !== "" && !(Array.isArray(v) && !v.length)));
}
function identity10(s, kind) {
  return {
    targetKey: `alimama:campaign-report:${hash(scope10(s))}`,
    resourceKind: `alimama.campaign-report.${kind}`,
    cacheDateBucket: false,
    sourceIdentity: hash([scope10(s), conditions(s, kind), kind === "summary" ? [s.metrics.map((m) => [m.code, m.name]), s.comparison, s.comparisonDates] : [s.list.columnKeys, s.list.columns]])
  };
}
function reportTable8(s, kind, records = s.list.rows) {
  return buildReportTable(s, kind === "plans" ? "details" : "summary", records, "\u8BA1\u5212\u62A5\u8868", LABELS8[kind]);
}

// packages/tx/wxt/report-common/probe.ts
function readReport(report = "campaign", chargeReader) {
  const find = (path, root2 = document) => Array.from(root2.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === path);
  const state = (e) => Object.values(e?.vframe || {}).find((v) => typeof v?.updater?.get === "function")?.updater.get();
  const clean = (v) => String(v ?? "").replace(/[\ue000-\uf8ff]/g, "").replace(/\s+/g, " ").trim();
  const value = (v) => {
    const x = clean(v);
    return x === "-" ? "" : x;
  };
  const sceneReport = ["shop_crowd", "shop_item", "short_video_migrate", "union_migrate"].includes(report);
  const rootEl = find(`onebp/views/pages/report/${report === "shop_item" ? "shop_crowd" : report}`), root = state(rootEl);
  const container = report !== "campaign" ? rootEl : document;
  if (!container) return { ready: false };
  const filterEl = find("onebp/views/pages/report/filter-card", container);
  const filter = state(filterEl), sum = state(find("onebp/views/pages/report/sum-card", container));
  const listEl = find("onebp/views/pages/report/list-card", container), list = state(listEl);
  const chartEl = find("cross-template/views/pages/report/horizontal-number-chart", container), chart = state(chartEl);
  const scoped = sceneReport || ["bidword", "adgroup", "real_time", "area", "creative", "account", "site"].includes(report);
  const filterView = Object.values(filterEl?.vframe || {}).find((v) => typeof v?.updater?.get === "function");
  const store = filterView?.ReportStore;
  if ((report === "shop_crowd" || report === "shop_item") && [store?.aiParams?.list?.rptType, store?.aiParams?.sum?.rptType].some((type) => type !== report)) return { ready: false };
  if (report === "union_migrate" && ["sum", "list"].some((k) => store?.aiParams?.[k]?.rptType !== report || store?.aiParams?.[k]?.bizCode !== "onebpUnion")) return { ready: false };
  const region = (params, scope15) => Object.fromEntries((store?.defaultParamList || []).filter((d) => ["common", "commonMore", scope15].includes(d.paramsScope)).map((d) => [d.key, params?.[d.key] ?? params?.["_" + scope15]?.[d.key]]));
  const p = scoped ? region(list?.params, "list") : list?.params || {}, sp = scoped ? region(sum?.params, "sum") : p, data = list?.listData, sd = sum?.sumData;
  const s = { ready: false, account: String(root?.user?.meta?.memberId ?? ""), shopName: clean(root?.user?.meta?.nickName).split(/[:：]/, 1)[0].trim(), start: p.startTime ?? "", end: p.endTime ?? "", params: JSON.parse(JSON.stringify(p)), labels: [], summaryLabels: [], comparison: false, comparisonDates: [], metrics: [], trend: { headers: [], rows: [] }, list: { offset: p.offset, size: p.pageSize, total: data?.count, sizes: [], columns: [], columnKeys: [], rows: [] } };
  if (scoped) s.summaryParams = JSON.parse(JSON.stringify(sp));
  if (report === "bidword") {
    s.detailTab = p.queryDomains?.includes("brandWordPkg") ? "store" : "keyword";
    s.commonParams = JSON.parse(JSON.stringify(region(list?.params, "")));
    const tabs = Array.from(rootEl?.querySelectorAll("[mx-view]") || []).find((e) => e.getAttribute("mx-view")?.split("?")[0] === "magix-ports/gallery/mx-tabs/index" && e.textContent?.includes("\u5E97\u94FA\u76F4\u8FBE\u6570\u636E\u660E\u7EC6"));
    if (tabs && Number(state(tabs)?.selected) !== (s.detailTab === "store" ? 1 : 0)) return s;
  }
  if (report === "real_time") {
    const values = (r) => (p.queryFieldIn || []).map((k) => r?.[k] ?? null);
    s.dataRevision = { summary: JSON.stringify([values(sd?.sum), (sd?.list || []).map((r) => [r.thedate, ...values(r)])]), details: JSON.stringify([values(sd?.sum), data?.count]) };
  }
  if (!rootEl || !listEl || !chartEl || !s.account || document.readyState !== "complete" || !data || data.loading || !sd || Array.from(rootEl.querySelectorAll(".mx-loading-def")).some((e) => e.getClientRects().length > 0)) return s;
  if (report !== "campaign") {
    const view = Object.values(filterEl?.vframe || {}).find((v) => typeof v?.updater?.get === "function");
    const store2 = view?.ReportStore;
    if (!store2 || store2.loading?.list !== false || store2.loading?.sum !== false || store2._pendingFetch?.list || store2._pendingFetch?.sum || store2._blockedFetch?.list || store2._blockedFetch?.sum || store2._paramsReady === false) return s;
  }
  if (scoped) {
    if (!store?.defaultParamList?.length || ["list", "sum"].some((scope15) => JSON.stringify(region(filter?.params, scope15)) !== JSON.stringify(scope15 === "list" ? p : sp) || JSON.stringify(region(store.params, scope15)) !== JSON.stringify(scope15 === "list" ? p : sp))) return s;
    const dispatched = (params, request, scope15) => request && Object.entries(params).every(([key, value2]) => {
      if (value2 == null || key === "searchKey" || key === "vsType" || key === "vsTime" || scope15 === "sum" && key === "queryDomains") return true;
      if (key === "offset" && value2 === 0 && request[key] == null) return true;
      if (key === "searchValue") return !value2 || request[params.searchKey] === value2;
      if (key === "queryFieldIn") return Array.isArray(request[key]) && value2.every((x) => request[key].includes(x));
      return JSON.stringify(request[key]) === JSON.stringify(value2);
    });
    if (!dispatched(p, store.aiParams?.list, "list") || !dispatched(sp, store.aiParams?.sum, "sum")) return s;
  } else if (JSON.stringify(filter?.params) !== JSON.stringify(p) || JSON.stringify(sum?.params) !== JSON.stringify(p)) return s;
  if (sd.dateRange?.startTime !== s.start || sd.dateRange?.endTime !== s.end) return s;
  const labels2 = (nodes, out, params = p) => {
    for (const n of nodes || []) {
      const v = params[n.code];
      if (n.properties?.hide && !(scoped && report !== "union_migrate" && n.code === "bizCodeIn") || v == null || v === "" || Array.isArray(v) && !v.length) continue;
      const selected = Array.isArray(v) ? v.map(String) : [String(v)];
      const names2 = [];
      const walk = (arr) => {
        for (const x of arr || []) {
          if (selected.includes(String(x.code))) names2.push(clean(x.name));
          walk(x.subComponentList);
        }
      };
      walk(n.subComponentList);
      if (names2.length) out.push(`${n.code === "bizCodeIn" ? "\u8425\u9500\u573A\u666F" : clean(n.name)}\uFF1A${names2.join("\u3001")}`);
    }
  };
  labels2(filter?.adcFilterList?.subComponentList, s.summaryLabels, sp);
  if (report !== "campaign") s.summaryLabels = s.summaryLabels.filter((label) => !label.startsWith("\u7EF4\u5EA6\uFF1A"));
  s.labels = scoped ? [] : [...s.summaryLabels];
  if (scoped) labels2(filter?.adcFilterList?.subComponentList, s.labels, p);
  labels2(list?.adcFilterList?.subComponentList, s.labels);
  if (scoped) {
    const tags = (items, params, out) => {
      for (const tag of items || []) {
        if (params[tag.value] == null) continue;
        const names2 = (tag.subs || []).map((x) => clean(x.text)).filter(Boolean);
        if (names2.length) {
          const label = `${clean(tag.title)}\uFF1A${names2.join("\u3001")}`;
          if (!out.includes(label)) out.push(label);
        }
      }
    };
    tags(filter?.tagList, sp, s.summaryLabels);
    tags(filter?.tagList, p, s.labels);
    tags(list?.tagList, p, s.labels);
  }
  if (report === "site") {
    const activity = filter?.adcFilterList?.subComponentList?.find((n) => n.code === "report_date")?.properties?.activityList?.find((a) => String(a.id) === String(p.daterangeActivityId));
    const label = p.activityType === "customActivity" ? "\u67E5\u8BE2\u65B9\u5F0F\uFF1A\u81EA\u5B9A\u4E49\u67E5\u8BE2" : activity ? `\u67E5\u8BE2\u65B9\u5F0F\uFF1A\u5B98\u65B9\u6D3B\u52A8\uFF08${clean(activity.name)}\uFF09` : "\u67E5\u8BE2\u65B9\u5F0F\uFF1A\u5B98\u65B9\u6D3B\u52A8";
    s.labels.unshift(label);
    s.summaryLabels.unshift(label);
  }
  if (p.searchValue) s.labels.push(`\u641C\u7D22\uFF1A${clean(p.searchValue)}`);
  if (report !== "campaign") {
    const dimensions = { creative: "\u521B\u610F", province: "\u7701\u4EFD", city: "\u57CE\u5E02", scene: "\u8425\u9500\u573A\u666F", original_scene: "\u539F\u4E8C\u7EA7\u573A\u666F", word: "\u5173\u952E\u8BCD/\u8BCD\u5305", crowd: "\u4EBA\u7FA4", date: "\u65F6\u95F4", promotion: report === "item_promotion" ? "\u5546\u54C1" : report === "other_promotion" ? "\u5185\u5BB9" : "\u4E3B\u4F53", campaign: "\u8BA1\u5212", adgroup: "\u5355\u5143" };
    const dimensionLabel = `\u7EF4\u5EA6\uFF1A${(p.queryDomains || []).map((d) => dimensions[d] || "").filter(Boolean).join("\u3001")}`;
    if (!s.labels.some((x) => x.startsWith("\u7EF4\u5EA6\uFF1A"))) s.labels.push(dimensionLabel);
  }
  const pagination = state(find("magix-ports/gallery/mx-pagination/index", listEl));
  s.list.sizes = Array.isArray(pagination?.sizes) ? pagination.sizes.map(Number) : [];
  if (pagination && (pagination.size !== p.pageSize || (pagination.page - 1) * pagination.size !== p.offset || pagination.total !== data.count)) return s;
  s.comparison = chart?.vs === true;
  s.comparisonDates = s.comparison ? [sd.vsDateRange?.startTime, sd.vsDateRange?.endTime].filter(Boolean) : [];
  s.metrics = Array.from(chartEl.querySelectorAll('[mx-view^="magix-ports/gallery/mx-number/item?"]')).map((e) => {
    const item = state(e)?.item, parts = Array.from(e.children);
    return { code: String(item?.code ?? ""), name: clean(item?.text || item?.name), value: value(parts[0]?.lastElementChild?.textContent), comparison: s.comparison ? value(parts[1]?.lastElementChild?.textContent) : "", change: s.comparison ? value(parts[2]?.lastElementChild?.textContent) : "" };
  });
  const agrees = (raw2, display) => {
    if (!display) return raw2 == null || raw2 === 0;
    const match = display.replace(/,/g, "").match(/^(-?\d+(?:\.\d+)?)(万|亿)?(%|元|次|人|笔|个)?$/);
    if (!match || raw2 == null || !Number.isFinite(Number(raw2))) return false;
    const scale = match[2] === "\u4E07" ? 1e4 : match[2] === "\u4EBF" ? 1e8 : 1;
    const factor = match[3] === "%" ? 100 : 1;
    const decimals = (match[1].split(".")[1] || "").length;
    return Math.abs(Number(raw2) * factor / scale - Number(match[1])) <= 0.500001 * Math.pow(10, -decimals);
  };
  if (report !== "campaign" && (s.metrics.some((m) => !agrees(sd.sum?.[m.code], m.value) || s.comparison && !agrees(sd.vsSum?.[m.code], m.comparison)) || s.comparison !== (sp.vsType != null && sp.vsType !== "" && sp.vsType !== "none" && sp.vsType !== "off"))) return s;
  const allCodes = (sum?.fields || []).map((f) => f.code);
  const infoCodes = ["union_migrate", "short_video_migrate"].includes(report) ? (sum?.fields || []).filter((f) => String(f.properties?.is_report_field) === "false").map((f) => f.code) : [];
  const allowedInfo = report === "short_video_migrate" ? ["shortVideoPromotionScene", "shortVideoOptimizeTarget", "shortVideoBidType"] : ["UnionGmtCreate", "UnionLaunchTime"];
  if (infoCodes.some((k) => !allowedInfo.includes(k))) return s;
  const codes = allCodes.filter((k) => !infoCodes.includes(k));
  if (!codes.length || JSON.stringify(codes) !== JSON.stringify(s.metrics.map((m) => m.code)) || JSON.stringify(allCodes) !== JSON.stringify(p.queryFieldIn)) return s;
  const table3 = chartEl.querySelector("table"), headers = Array.from(table3?.querySelectorAll("thead th") || []).map((e) => clean(e.textContent)), trs = Array.from(table3?.querySelectorAll("tbody tr") || []);
  if (headers.length !== codes.length + 1 || headers.slice(1).some((h, i) => h !== s.metrics[i].name)) return s;
  const chartRows = chart.chartData || [];
  if (trs.length !== chartRows.length || trs.some((r) => r.cells.length !== headers.length) || s.comparison && s.comparisonDates.length !== 2) return s;
  const trendDateKey = (date2) => {
    const text2 = String(date2 ?? "");
    const interval = report !== "campaign" && text2.match(/^(\d{4}-\d{2}-\d{2})\s*至\s*(\d{4}-\d{2}-\d{2})$/);
    return interval ? `${interval[1]}\u81F3${interval[2]}` : text2;
  };
  const rowDateKey = (row) => trendDateKey(row?.thedate || row?.startTime || row?.time || "");
  if (report !== "campaign") {
    const current2 = new Map((sd.list || []).map((r) => [rowDateKey(r), r]));
    const comparison = new Map((sd.vsList || []).map((r) => [rowDateKey(r), r]));
    if (trs.some((row, i) => {
      const r = chartRows[i], axis = clean(row.cells[0].textContent);
      if (axis !== clean(r.time ?? r.thedate ?? r.startTime) && axis !== clean(r.thedate ?? r.startTime)) return true;
      return codes.some((k, j) => {
        const td = row.cells[j + 1], own = td.children[0];
        const shown = value(own ? Array.from(own.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join("") : td.textContent);
        return !agrees(r[k], shown) || s.comparison && !agrees(r["vs_" + k], value(td.children[1]?.textContent));
      });
    })) return s;
    if (current2.size !== chartRows.length || chartRows.some((r) => {
      const own = current2.get(rowDateKey(r)), vs = comparison.get(trendDateKey(r.vs_thedate || ""));
      const matches10 = (shown, source) => source == null ? shown == null || shown === 0 : shown === source;
      return !own || codes.some((k) => !matches10(r[k], own[k])) || s.comparison && (!vs || codes.some((k) => !matches10(r["vs_" + k], vs[k])));
    })) return s;
  }
  s.trend.headers = ["\u65F6\u95F4", ...s.comparison ? ["\u5BF9\u6BD4\u65F6\u95F4"] : [], ...s.metrics.flatMap((m) => s.comparison ? [`${m.name}\uFF08\u672C\u671F\uFF09`, `${m.name}\uFF08\u5BF9\u6BD4\u671F\uFF09`, `${m.name}\uFF08\u53D8\u5316\u7387\uFF09`] : [m.name])];
  const time = (row, axis) => /^\d{2}:\d{2}$/.test(axis) ? `${String(row?.thedate || row?.startTime || s.start).slice(0, 10)} ${axis}` : axis;
  s.trend.rows = trs.map((r, i) => {
    const axis = clean(r.cells[0].textContent), chartRow = chartRows[i];
    const own = sd.list?.find((x) => rowDateKey(x) === rowDateKey(chartRow));
    const vs = report !== "campaign" ? sd.vsList?.find((x) => trendDateKey(x.thedate || x.startTime) === trendDateKey(chartRow.vs_thedate)) : sd.vsList?.[i];
    return [time(chartRow, axis), ...s.comparison ? [time(vs, /^\d{2}:\d{2}$/.test(axis) ? axis : clean(vs?.thedate || vs?.startTime || ""))] : [], ...Array.from(r.cells).slice(1).flatMap((td, j) => {
      const current2 = td.children[0], comparison = td.children[1];
      const missing = report !== "campaign" && own?.[codes[j]] == null, vsMissing = report !== "campaign" && vs?.[codes[j]] == null;
      const val = missing ? "" : value(current2 ? Array.from(current2.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join("") : td.textContent);
      return s.comparison ? [val, vsMissing ? "" : value(comparison?.textContent), missing || vsMissing ? "" : value(current2?.querySelector("span")?.textContent)] : [val];
    })];
  });
  const copyTable = Array.from(listEl.querySelectorAll("table")).find((t) => t.querySelector("thead") && t.querySelector("tbody") && !t.querySelector("[mx-stickytable-drag]"));
  const head = Array.from(listEl.querySelectorAll("th[mx-stickytable-drag]")), keys = head.map((h) => h.getAttribute("mx-stickytable-drag") || "");
  const rows = Array.from(copyTable?.querySelectorAll("tbody tr") || []);
  const last = rows.at(-1);
  if (last && clean(last.cells[0]?.textContent) === "\u5408\u8BA1\u6570\u636E" && last.cells[0]?.hasAttribute("colspan")) rows.pop();
  const raw = data.list || [], rawFields = (list.fields || []).map((f) => f.code);
  if (JSON.stringify(rawFields) !== JSON.stringify(allCodes) || !keys.includes(sceneReport ? keys.find((k) => !allCodes.includes(k)) || "" : report === "campaign" ? "campaignName" : report === "crowd" ? "crowdName" : report === "bidword" ? s.detailTab === "store" ? "brandWordPkg" : "word" : report === "creative" ? "creativeName" : report === "area" ? "provinceName" : report === "real_time" || report === "account" ? keys.includes("scene") ? "scene" : keys.includes("campaignName") ? "campaignName" : keys.includes("originalScene") ? "originalScene" : "thedate" : "promotion") || rows.length !== raw.length || rows.some((r) => r.cells.length !== keys.length)) return s;
  const hasTime = p.queryDomains?.includes("date") === true;
  if (keys.includes("thedate") !== hasTime || keys.filter((k) => codes.includes(k)).length !== codes.length) return s;
  const names = head.map((h) => clean(h.textContent).replace(/点击降序|点击升序/g, "").trim());
  let valid = true;
  if (report === "union_migrate") {
    const domains = p.queryDomains || [];
    if (!domains.length || domains.some((d) => !["campaign", "date", "crowd"].includes(d)) || infoCodes.some((k) => !keys.includes(k))) return s;
    const base = [];
    if (hasTime) base.push(["thedate", "\u65F6\u95F4"]);
    if (domains.includes("campaign")) base.push(["campaignName", "\u8BA1\u5212\u540D\u79F0"], ["campaignId", "\u8BA1\u5212ID"]);
    if (domains.includes("crowd")) base.push(["crowdName", "\u4EBA\u7FA4\u540D\u79F0"], ["bpCrowdId", "\u4EBA\u7FA4ID"]);
    if (infoCodes.includes("UnionGmtCreate")) base.push(["UnionGmtCreate", "\u8BA1\u5212\u521B\u5EFA\u65E5\u671F"]);
    if (infoCodes.includes("UnionLaunchTime")) base.push(["launchStart", "\u6295\u653E\u5F00\u59CB\u65E5\u671F"], ["launchEnd", "\u6295\u653E\u7ED3\u675F\u65E5\u671F"]);
    s.list.columnKeys = [...base.map(([k]) => k), ...codes];
    s.list.columns = [...base.map(([, name]) => name), ...codes.map((k) => names[keys.indexOf(k)])];
    const safeId = (id2) => id2 != null && id2 !== "" && (typeof id2 === "string" || typeof id2 === "number" && Number.isSafeInteger(id2));
    s.list.rows = rows.map((row, i) => {
      const r = raw[i], entity = { ...r }, cell5 = (k) => value(row.cells[keys.indexOf(k)]?.textContent);
      for (const [domain, idKey, nameKey] of [["campaign", "campaignId", "campaignName"], ["crowd", "bpCrowdId", "crowdName"]]) {
        if (domains.includes(domain) && (!safeId(r[idKey]) || !r[nameKey] || !cell5(nameKey).includes(clean(r[nameKey])))) valid = false;
      }
      if (domains.includes("campaign") && !cell5("campaignName").includes(String(r.campaignId))) valid = false;
      if (domains.includes("crowd") && !safeId(r.crowdType)) valid = false;
      if (hasTime && (!r.thedate || cell5("thedate") !== value(r.thedate))) valid = false;
      for (const k of infoCodes) if (cell5(k) !== value(r[k])) valid = false;
      if (infoCodes.includes("UnionLaunchTime")) {
        const dates = value(r.UnionLaunchTime).match(/^起[：:]\s*(\d{4}-\d{2}-\d{2})\s*止[：:]\s*(\d{4}-\d{2}-\d{2})$/);
        if (value(r.UnionLaunchTime) && !dates) valid = false;
        entity.launchStart = dates?.[1] ?? "";
        entity.launchEnd = dates?.[2] ?? "";
      }
      for (const k of codes) if (!agrees(r[k], cell5(k))) valid = false;
      return { id: JSON.stringify([r.sceneId ?? r.bizCode, ...domains.includes("campaign") ? [r.campaignId] : [], ...domains.includes("crowd") ? [r.crowdType, r.bpCrowdId] : [], ...hasTime ? [r.thedate, r.startTime, r.endTime] : []]), cells: [...base.map(([k]) => value(entity[k])), ...codes.map((k) => r[k] == null ? "" : cell5(k))] };
    });
  } else if (sceneReport) {
    const domains = p.queryDomains || [];
    if (!domains.length || domains.some((d) => !["date", "account", "campaign", "promotion", "crowd", "creative"].includes(d))) return s;
    const base = [];
    if (hasTime) base.push(["thedate", "\u65F6\u95F4"]);
    if (domains.includes("account")) base.push(["memberId", "\u8D26\u6237ID"]);
    for (const [domain, name, idKey] of [["campaign", "\u8BA1\u5212", "campaignId"], ["promotion", "\u4E3B\u4F53", "promotionId"], ["crowd", "\u4EBA\u7FA4", "bpCrowdId"], ["creative", "\u521B\u610F", "creativeId"]]) {
      if (domains.includes(domain)) base.push([domain + "Name", name + "\u540D\u79F0"], [idKey, name + "ID"]);
    }
    if (domains.includes("promotion")) base.push(["subPromotionTypeName", "\u4E3B\u4F53\u7C7B\u578B"]);
    if (infoCodes.some((k) => !keys.includes(k))) return s;
    const detailCodes = allCodes;
    s.list.columnKeys = [...base.map(([k]) => k), ...detailCodes];
    s.list.columns = [...base.map(([, n]) => n), ...detailCodes.map((k) => names[keys.indexOf(k)])];
    s.list.rows = rows.map((row, i) => {
      const r = raw[i], entity = { ...r, ...domains.includes("promotion") && !r.promotionId ? r.promotions?.[0] : {} }, text2 = clean(row.textContent);
      for (const [key] of base) {
        const v = entity[key];
        if (key.endsWith("Id") && (v == null || v === "" || typeof v === "number" && !Number.isSafeInteger(v))) valid = false;
        if (key.endsWith("Name") && v && !text2.includes(clean(v))) valid = false;
      }
      if (hasTime && (!r.thedate || value(row.cells[keys.indexOf("thedate")]?.textContent) !== value(r.thedate))) valid = false;
      for (const code of codes) if (!agrees(r[code], value(row.cells[keys.indexOf(code)]?.textContent))) valid = false;
      for (const code of infoCodes) if (value(r[code]) !== value(row.cells[keys.indexOf(code)]?.textContent)) valid = false;
      return { id: JSON.stringify([r.sceneId ?? r.bizCode, r.crowdType, ...base.filter(([k]) => k.endsWith("Id") || k === "thedate").map(([k]) => entity[k]), ...hasTime ? [r.startTime, r.endTime] : []]), cells: [...base.map(([k]) => value(entity[k])), ...detailCodes.map((k) => r[k] == null ? "" : value(row.cells[keys.indexOf(k)]?.textContent))] };
    });
  } else if (report === "campaign") {
    s.list.columnKeys = keys.flatMap((k) => k === "campaignName" ? ["campaignName", "campaignId"] : [k]);
    s.list.columns = names.flatMap((n, i) => keys[i] === "campaignName" ? ["\u8BA1\u5212\u540D\u79F0", "\u8BA1\u5212ID"] : [n]);
    s.list.rows = rows.map((row, i) => {
      const r = raw[i], id2 = String(r.campaignId ?? ""), planCell = row.cells[keys.indexOf("campaignName")];
      if (!id2 || !r.campaignName || !clean(planCell.textContent).includes(`\u8BA1\u5212id\uFF1A${id2}`)) valid = false;
      if (hasTime && clean(row.cells[keys.indexOf("thedate")].textContent) !== clean(r.thedate)) valid = false;
      return { id: JSON.stringify([r.sceneId ?? r.bizCode, id2, ...hasTime ? [r.thedate, r.startTime, r.endTime] : []]), cells: keys.flatMap((k, j) => k === "campaignName" ? [clean(r.campaignName), id2] : [value(row.cells[j].textContent)]) };
    });
  } else if (report === "crowd") {
    const domains = p.queryDomains || [];
    if (!domains.includes("crowd") || domains.some((d) => !["crowd", "date", "promotion", "campaign", "adgroup"].includes(d)) || keys.includes("promotion") !== domains.includes("promotion")) return s;
    const base = [];
    if (hasTime) base.push(["thedate", "\u65F6\u95F4"]);
    base.push(["crowdName", "\u4EBA\u7FA4\u540D\u79F0"], ["bpCrowdId", "\u4EBA\u7FA4ID"]);
    if (domains.includes("promotion")) base.push(["subPromotionTypeName", "\u4E3B\u4F53\u7C7B\u578B"], ["promotionName", "\u4E3B\u4F53\u540D\u79F0"], ["promotionId", "\u4E3B\u4F53ID"]);
    if (domains.includes("campaign")) base.push(["campaignName", "\u8BA1\u5212\u540D\u79F0"], ["campaignId", "\u8BA1\u5212ID"]);
    if (domains.includes("adgroup")) base.push(["adgroupName", "\u5355\u5143\u540D\u79F0"], ["adgroupId", "\u5355\u5143ID"]);
    s.list.columnKeys = [...base.map(([k]) => k), ...codes];
    s.list.columns = [...base.map(([, n]) => n), ...codes.map((k) => names[keys.indexOf(k)])];
    s.list.rows = rows.map((row, i) => {
      const r = raw[i], entity = { ...r, ...domains.includes("promotion") && !r.promotionId ? r.promotions?.[0] : {} };
      const crowdText = clean(row.cells[keys.indexOf("crowdName")]?.textContent);
      if (!r.bpCrowdId || typeof r.bpCrowdId === "number" && !Number.isSafeInteger(r.bpCrowdId) || !r.crowdName || !crowdText.includes(clean(r.crowdName))) valid = false;
      for (const [domain, prefix] of [["campaign", "campaign"], ["adgroup", "adgroup"]]) {
        if (domains.includes(domain) && (!r[prefix + "Id"] || !r[prefix + "Name"] || !crowdText.includes(clean(r[prefix + "Name"])))) valid = false;
      }
      if (hasTime && (!r.thedate || clean(row.cells[keys.indexOf("thedate")].textContent) !== clean(r.thedate))) valid = false;
      if (domains.includes("promotion")) {
        const text2 = clean(row.cells[keys.indexOf("promotion")].textContent);
        if (entity.promotionId && (!entity.promotionName || !text2.includes(clean(entity.promotionName)) || !text2.includes(String(entity.promotionId)))) valid = false;
        if (!entity.promotionId && text2 && text2 !== "-") valid = false;
      }
      for (const code of codes) if (!agrees(r[code], value(row.cells[keys.indexOf(code)].textContent))) valid = false;
      const id2 = [r.crowdType, String(r.bpCrowdId), ...hasTime ? [r.thedate, r.startTime, r.endTime] : [], ...domains.includes("promotion") ? [entity.subPromotionTypeId, String(entity.promotionId ?? "")] : [], ...domains.includes("campaign") ? [String(r.campaignId)] : [], ...domains.includes("adgroup") ? [String(r.adgroupId)] : []];
      return { id: JSON.stringify(id2), cells: [...base.map(([k]) => value(entity[k])), ...codes.map((k) => value(row.cells[keys.indexOf(k)].textContent))] };
    });
  } else if (report === "creative") {
    const domains = p.queryDomains || [];
    if (!domains.includes("creative") || domains.some((d) => !["creative", "promotion", "date", "campaign"].includes(d))) return s;
    const base = [...hasTime ? [["thedate", "\u65F6\u95F4"]] : [], ["creativeName", "\u521B\u610F\u540D\u79F0"], ["creativeId", "\u521B\u610FID"]];
    if (domains.includes("promotion")) base.push(["promotionName", "\u4E3B\u4F53\u540D\u79F0"], ["promotionId", "\u4E3B\u4F53ID"]);
    if (domains.includes("campaign")) base.push(["campaignName", "\u8BA1\u5212\u540D\u79F0"], ["campaignId", "\u8BA1\u5212ID"]);
    s.list.columnKeys = [...base.map(([k]) => k), ...codes];
    s.list.columns = [...base.map(([, n]) => n), ...codes.map((k) => names[keys.indexOf(k)])];
    const safeId = (id2) => id2 != null && id2 !== "" && (typeof id2 === "string" || typeof id2 === "number" && Number.isSafeInteger(id2));
    s.list.rows = rows.map((row, i) => {
      const r = raw[i], text2 = clean(row.cells[keys.indexOf("creativeName")].textContent);
      if (!safeId(r.creativeId) || !r.creativeName || !text2.includes(clean(r.creativeName)) || !text2.includes(String(r.creativeId))) valid = false;
      if (domains.includes("promotion")) {
        const shown = clean(row.cells[keys.indexOf("promotion")]?.textContent);
        if (!safeId(r.promotionId) || !shown.includes(String(r.promotionId)) || r.promotionName && !shown.includes(clean(r.promotionName))) valid = false;
      }
      if (domains.includes("campaign") && (!safeId(r.campaignId) || !r.campaignName || !clean(row.cells[keys.indexOf("campaignName")]?.textContent).includes(String(r.campaignId)))) valid = false;
      if (hasTime && (!r.thedate || clean(row.cells[keys.indexOf("thedate")]?.textContent) !== clean(r.thedate))) valid = false;
      for (const code of codes) if (!agrees(r[code], value(row.cells[keys.indexOf(code)].textContent))) valid = false;
      return { id: JSON.stringify([r.bizCode, r.sceneId, r.creativeId, ...domains.includes("promotion") ? [r.subPromotionTypeId, r.promotionId] : [], ...domains.includes("campaign") ? [r.campaignId] : [], ...hasTime ? [r.thedate, r.startTime, r.endTime] : []]), cells: [...base.map(([k]) => value(r[k])), ...codes.map((k) => value(row.cells[keys.indexOf(k)].textContent))] };
    });
  } else if (report === "area") {
    const domains = p.queryDomains || [];
    if (!domains.length || domains.some((d) => !["province", "city", "date", "campaign"].includes(d))) return s;
    const base = [...hasTime ? [["thedate", "\u65F6\u95F4"]] : [], ["provinceName", "\u7701\u4EFD"], ["provinceId", "\u7701\u4EFDID"]];
    if (domains.includes("city")) base.push(["cityName", "\u57CE\u5E02"], ["cityId", "\u57CE\u5E02ID"]);
    if (domains.includes("campaign")) base.push(["campaignName", "\u8BA1\u5212\u540D\u79F0"], ["campaignId", "\u8BA1\u5212ID"]);
    s.list.columnKeys = [...base.map(([k]) => k), ...codes];
    s.list.columns = [...base.map(([, n]) => n), ...codes.map((k) => names[keys.indexOf(k)])];
    s.list.rows = rows.map((row, i) => {
      const r = raw[i];
      for (const prefix of ["province", ...domains.includes("city") ? ["city"] : []]) if (!r[prefix + "Name"] || r[prefix + "Id"] == null || value(row.cells[keys.indexOf(prefix + "Name")]?.textContent) !== value(r[prefix + "Name"])) valid = false;
      if (domains.includes("campaign") && (!r.campaignId || typeof r.campaignId === "number" && !Number.isSafeInteger(r.campaignId) || !r.campaignName || !clean(row.cells[keys.indexOf("campaignName")]?.textContent).includes(String(r.campaignId)))) valid = false;
      if (hasTime && (!r.thedate || clean(row.cells[keys.indexOf("thedate")]?.textContent) !== clean(r.thedate))) valid = false;
      for (const code of codes) if (!agrees(r[code], value(row.cells[keys.indexOf(code)].textContent))) valid = false;
      return { id: JSON.stringify([r.provinceId, ...domains.includes("city") ? [r.cityId] : [], ...domains.includes("campaign") ? [r.bizCode, r.sceneId, r.campaignId] : [], ...hasTime ? [r.thedate, r.startTime, r.endTime] : []]), cells: [...base.map(([k]) => value(r[k])), ...codes.map((k) => value(row.cells[keys.indexOf(k)].textContent))] };
    });
  } else if (report === "real_time" || report === "account") {
    const domains = p.queryDomains || [];
    if (!domains.length || domains.some((d) => !(report === "account" ? ["scene", "date"] : ["scene", "original_scene", "date", "campaign"]).includes(d))) return s;
    const base = [];
    if (hasTime) base.push(["thedate", "\u65F6\u95F4"]);
    if (domains.includes("campaign")) base.push(["campaignName", "\u8BA1\u5212\u540D\u79F0"], ["campaignId", "\u8BA1\u5212ID"]);
    if (domains.includes("scene")) base.push(["sceneName", "\u8425\u9500\u573A\u666F"]);
    if (domains.includes("original_scene")) base.push(["originalSceneName", "\u539F\u4E8C\u7EA7\u573A\u666F"]);
    s.list.columnKeys = [...base.map(([k]) => k), ...codes];
    s.list.columns = [...base.map(([, n]) => n), ...codes.map((k) => names[keys.indexOf(k)])];
    s.list.rows = rows.map((row, i) => {
      const r = raw[i], scene = clean([r.scene1Name, r.scene2Name].filter(Boolean).join(" -")), entity = { ...r, sceneName: scene };
      if (domains.includes("scene") && (!scene || clean(row.cells[keys.indexOf("scene")]?.textContent) !== scene)) valid = false;
      if (domains.includes("original_scene") && value(row.cells[keys.indexOf("originalScene")]?.textContent) !== value(r.originalSceneName)) valid = false;
      if (domains.includes("campaign") && (!r.campaignId || typeof r.campaignId === "number" && !Number.isSafeInteger(r.campaignId) || !r.campaignName || !clean(row.cells[keys.indexOf("campaignName")]?.textContent).includes(String(r.campaignId)))) valid = false;
      if (hasTime && (!r.thedate || clean(row.cells[keys.indexOf("thedate")]?.textContent) !== clean(r.thedate))) valid = false;
      for (const code of codes) if (!agrees(r[code], value(row.cells[keys.indexOf(code)].textContent))) valid = false;
      return { id: JSON.stringify([...domains.includes("scene") ? [r.bizCode, r.sceneId, r.scene1Name, r.scene2Name] : [], ...domains.includes("original_scene") ? [r.originalBizCode, r.originalSceneId, r.originalSceneName] : [], ...domains.includes("campaign") ? [r.campaignId] : [], ...hasTime ? [r.thedate, r.hourId, ...report === "account" ? [r.startTime, r.endTime] : []] : []]), cells: [...base.map(([k]) => value(entity[k])), ...codes.map((k) => r[k] == null ? "" : value(row.cells[keys.indexOf(k)].textContent))] };
    });
  } else if (report === "adgroup") {
    const domains = p.queryDomains || [];
    if (!domains.includes("adgroup") || domains.some((d) => !["adgroup", "date", "campaign"].includes(d))) return s;
    const base = [...hasTime ? [["thedate", "\u65F6\u95F4"]] : [], ["adgroupName", "\u5355\u5143\u540D\u79F0"], ["adgroupId", "\u5355\u5143ID"], ["campaignName", "\u8BA1\u5212\u540D\u79F0"], ["campaignId", "\u8BA1\u5212ID"], ["promotionName", "\u4E3B\u4F53\u540D\u79F0"], ["promotionId", "\u4E3B\u4F53ID"]];
    s.list.columnKeys = [...base.map(([k]) => k), ...codes];
    s.list.columns = [...base.map(([, n]) => n), ...codes.map((k) => names[keys.indexOf(k)])];
    const safeId = (id2) => id2 != null && id2 !== "" && (typeof id2 === "string" || typeof id2 === "number" && Number.isSafeInteger(id2));
    s.list.rows = rows.map((row, i) => {
      const r = raw[i], subject = r.promotionId ? r : r.promotions?.[0] || r, text2 = clean(row.cells[keys.indexOf("promotion")].textContent), entity = { ...r, promotionName: subject.promotionName, promotionId: subject.promotionId };
      for (const prefix of ["adgroup", "campaign"]) if (!safeId(r[prefix + "Id"]) || !r[prefix + "Name"] || !text2.includes(clean(r[prefix + "Name"]))) valid = false;
      if (subject.promotionId && (!safeId(subject.promotionId) || !text2.includes(String(subject.promotionId)))) valid = false;
      if (subject.promotionName && !text2.includes(clean(subject.promotionName))) valid = false;
      if (hasTime && (!r.thedate || clean(row.cells[keys.indexOf("thedate")].textContent) !== clean(r.thedate))) valid = false;
      for (const code of codes) if (!agrees(r[code], value(row.cells[keys.indexOf(code)].textContent))) valid = false;
      return { id: JSON.stringify([r.bizCode, r.sceneId, r.campaignId, r.adgroupId, ...hasTime ? [r.thedate, r.startTime, r.endTime] : []]), cells: [...base.map(([k]) => value(entity[k])), ...codes.map((k) => value(row.cells[keys.indexOf(k)].textContent))] };
    });
  } else if (report === "bidword" && s.detailTab === "store") {
    const domains = p.queryDomains || [];
    if (!domains.includes("brandWordPkg") || domains.some((d) => !["brandWordPkg", "date", "campaign"].includes(d)) || JSON.stringify(p.bizCodeIn) !== JSON.stringify(["onebpStarShop"])) return s;
    const base = [...hasTime ? [["thedate", "\u65F6\u95F4"]] : [], ["brandWordPkgName", "\u8BCD\u5305\u540D\u79F0"], ["brandWordPkgId", "\u8BCD\u5305ID"], ...domains.includes("campaign") ? [["campaignName", "\u8BA1\u5212\u540D\u79F0"], ["campaignId", "\u8BA1\u5212ID"]] : []];
    s.list.columnKeys = [...base.map(([k]) => k), ...codes];
    s.list.columns = [...base.map(([, n]) => n), ...codes.map((k) => names[keys.indexOf(k)])];
    const visibleTable = Array.from(listEl.querySelectorAll("table")).find((t) => t !== copyTable && t.querySelector("tbody") && !t.querySelector("thead"));
    const visibleRows = Array.from(visibleTable?.querySelectorAll("tbody tr") || []).filter((r) => !r.hasAttribute("mx-stickytable-operation") && r.children.length === keys.length && clean(r.children[0]?.textContent) !== "\u5408\u8BA1\u6570\u636E");
    if (visibleRows.length !== raw.length) return s;
    const safeId = (id2) => id2 != null && id2 !== "" && (typeof id2 === "string" || typeof id2 === "number" && Number.isSafeInteger(id2));
    s.list.rows = rows.map((row, i) => {
      const r = raw[i], text2 = clean(row.cells[keys.indexOf("brandWordPkg")]?.textContent), visible = clean(visibleRows[i].cells[keys.indexOf("brandWordPkg")]?.textContent);
      if (!safeId(r.brandWordPkgId) || !r.brandWordPkgName || !text2.includes(clean(r.brandWordPkgName)) || !text2.includes(String(r.brandWordPkgId))) valid = false;
      if (domains.includes("campaign") && (!safeId(r.campaignId) || !r.campaignName || !visible.includes(clean(r.campaignName)))) valid = false;
      if (hasTime && (!r.thedate || clean(row.cells[keys.indexOf("thedate")]?.textContent) !== clean(r.thedate))) valid = false;
      for (const code of codes) if (!agrees(r[code], value(row.cells[keys.indexOf(code)].textContent))) valid = false;
      return { id: JSON.stringify([r.bizCode, r.sceneId, r.brandWordPkgId, ...domains.includes("campaign") ? [r.campaignId] : [], ...hasTime ? [r.thedate, r.startTime, r.endTime] : []]), cells: [...base.map(([k]) => value(r[k])), ...codes.map((k) => value(row.cells[keys.indexOf(k)].textContent))] };
    });
  } else if (report === "bidword") {
    const domains = p.queryDomains || [];
    if (!domains.includes("word") || domains.some((d) => !["word", "date", "campaign", "adgroup"].includes(d))) return s;
    const base = [...hasTime ? [["thedate", "\u65F6\u95F4"]] : [], ["wordType", "\u7C7B\u578B"], ["wordName", "\u5173\u952E\u8BCD/\u8BCD\u5305\u540D\u79F0"], ["bidwordId", "\u5173\u952E\u8BCDID"], ["bidwordPkgId", "\u8BCD\u5305ID"]];
    if (domains.includes("campaign")) base.push(["campaignName", "\u8BA1\u5212\u540D\u79F0"], ["campaignId", "\u8BA1\u5212ID"]);
    if (domains.includes("adgroup")) base.push(["adgroupName", "\u5355\u5143\u540D\u79F0"], ["adgroupId", "\u5355\u5143ID"]);
    s.list.columnKeys = [...base.map(([k]) => k), ...codes];
    s.list.columns = [...base.map(([, n]) => n), ...codes.map((k) => names[keys.indexOf(k)])];
    const safeId = (id2) => id2 != null && id2 !== "" && (typeof id2 === "string" || typeof id2 === "number" && Number.isSafeInteger(id2));
    s.list.rows = rows.map((row, i) => {
      const r = raw[i], word = r.bidWordType === "word", name = word ? r.originalWord : r.bidwordPkgName, text2 = clean(row.cells[keys.indexOf("word")].textContent);
      if (!["word", "wordPkg"].includes(r.bidWordType) || !name || !text2.includes(clean(name)) || !safeId(word ? r.bidwordId : r.bidwordPkgId)) valid = false;
      for (const domain of ["campaign", "adgroup"]) if (domains.includes(domain) && (!safeId(r[domain + "Id"]) || !r[domain + "Name"] || !text2.includes(clean(r[domain + "Name"])))) valid = false;
      if (hasTime && (!r.thedate || clean(row.cells[keys.indexOf("thedate")].textContent) !== clean(r.thedate))) valid = false;
      for (const code of codes) if (!agrees(r[code], value(row.cells[keys.indexOf(code)].textContent))) valid = false;
      const entity = { ...r, wordType: word ? "\u5173\u952E\u8BCD" : "\u5173\u952E\u8BCD\u5305", wordName: name, bidwordId: word ? r.bidwordId : "", bidwordPkgId: word ? "" : r.bidwordPkgId };
      return { id: JSON.stringify([r.bizCode, r.sceneId, r.bidWordType, r.bidwordId, r.bidwordPkgId, ...word ? [] : [r.isAutomatch], ...domains.includes("campaign") ? [r.campaignId] : [], ...domains.includes("adgroup") ? [r.adgroupId] : [], ...hasTime ? [r.thedate, r.startTime, r.endTime] : []]), cells: [...base.map(([k]) => value(entity[k])), ...codes.map((k) => value(row.cells[keys.indexOf(k)].textContent))] };
    });
  } else {
    const domains = p.queryDomains || [], content = report === "other_promotion";
    if (!domains.includes("promotion") || domains.some((d) => !["promotion", "date", "campaign"].includes(d)) || keys.includes("promotionType") !== content) return s;
    const base = [...hasTime ? [["thedate", "\u65F6\u95F4"]] : [], ["promotionName", content ? "\u5185\u5BB9\u540D\u79F0" : "\u5546\u54C1\u540D\u79F0"], ["promotionId", content ? "\u5185\u5BB9ID" : "\u5546\u54C1ID"], ...content ? [["subPromotionTypeName", "\u5185\u5BB9\u7C7B\u578B"]] : [], ...domains.includes("campaign") ? [["campaignName", "\u8BA1\u5212\u540D\u79F0"], ["campaignId", "\u8BA1\u5212ID"]] : []];
    s.list.columnKeys = [...base.map(([k]) => k), ...codes];
    s.list.columns = [...base.map(([, n]) => n), ...codes.map((k) => names[keys.indexOf(k)])];
    const visibleTable = Array.from(listEl.querySelectorAll("table")).find((t) => t !== copyTable && t.querySelector("tbody") && !t.querySelector("thead"));
    const shownRows = Array.from(visibleTable?.querySelectorAll("tbody tr") || []).filter((r) => r.cells.length === keys.length && !r.hasAttribute("mx-stickytable-operation") && clean(r.cells[0]?.textContent) !== "\u5408\u8BA1\u6570\u636E");
    if (content && shownRows.length !== raw.length) return s;
    const safeId = (id2) => id2 != null && id2 !== "" && (typeof id2 === "string" || typeof id2 === "number" && Number.isSafeInteger(id2));
    s.list.rows = rows.map((row, i) => {
      const r = raw[i], text2 = clean(row.cells[keys.indexOf("promotion")].textContent);
      if (!safeId(r.promotionId) || !r.promotionName || r.subPromotionTypeId == null || !text2.includes(clean(r.promotionName)) || !text2.includes(String(r.promotionId))) valid = false;
      if (report === "item_promotion" && r.subPromotionTypeStr !== "ITEM" && r.subPromotionTypeStr !== "ITEM_PRIVATE_MINI") valid = false;
      if (domains.includes("campaign") && (!safeId(r.campaignId) || !r.campaignName || !text2.includes(clean(r.campaignName)))) valid = false;
      if (hasTime && (!r.thedate || clean(row.cells[keys.indexOf("thedate")].textContent) !== clean(r.thedate))) valid = false;
      if (content && clean(shownRows[i]?.cells[keys.indexOf("promotionType")]?.textContent) !== clean(r.subPromotionTypeName)) valid = false;
      for (const code of codes) if (!agrees(r[code], value(row.cells[keys.indexOf(code)].textContent))) valid = false;
      const id2 = [r.subPromotionTypeId, String(r.promotionId), ...domains.includes("campaign") ? [r.sceneId ?? r.bizCode, String(r.campaignId)] : [], ...hasTime ? [r.thedate, r.startTime, r.endTime] : []];
      return { id: JSON.stringify(id2), cells: [...base.map(([k]) => value(r[k])), ...codes.map((k) => report === "site" && r[k] == null ? "" : value(row.cells[keys.indexOf(k)].textContent))] };
    });
  }
  s.ready = valid && raw.length === Math.min(p.pageSize, Math.max(0, data.count - p.offset)) && (s.trend.rows.length > 0 || Object.keys(sd.sum || {}).length === 0);
  if (report === "account") {
    s.charge = chargeReader?.();
    s.ready = s.ready && s.charge?.ready === true;
  }
  return s;
}
function operateReport(op, target) {
  if (op === "tab") {
    const root = Array.from(document.querySelectorAll("[mx-view]")).find((e2) => e2.getAttribute("mx-view")?.split("?")[0] === "onebp/views/pages/report/bidword");
    const tabs = Array.from(root?.querySelectorAll("[mx-view]") || []).find((e2) => e2.getAttribute("mx-view")?.split("?")[0] === "magix-ports/gallery/mx-tabs/index" && e2.textContent?.includes("\u5E97\u94FA\u76F4\u8FBE\u6570\u636E\u660E\u7EC6"));
    const title = target === "store" ? "\u5E97\u94FA\u76F4\u8FBE\u6570\u636E\u660E\u7EC6" : target === "keyword" ? "\u5173\u952E\u8BCD\u6570\u636E\u660E\u7EC6" : "";
    const tab = Array.from(tabs?.querySelectorAll("a") || []).find((e2) => e2.textContent?.trim() === title);
    if (!tab) return false;
    tab.click();
    return true;
  }
  const els = (root, selector) => Array.from(root.querySelectorAll(selector));
  const list = document.querySelector('[mx-view^="onebp/views/pages/report/list-card"]'), pager = list?.querySelector('[mx-view^="magix-ports/gallery/mx-pagination/index"]');
  if (!pager) return false;
  let e;
  if (op === "size-open") e = pager.querySelector(".mx-trigger");
  else if (op === "size") e = els(document, "[mx-click]").find((x) => x.textContent?.trim() === `${target}\u6761/\u9875` && x.getClientRects().length > 0);
  else {
    e = els(pager, "a[mx-click]").find((x) => x.textContent?.trim() === target);
    if (!e) {
      const input = pager.querySelector("input");
      if (!input) return false;
      input.value = target;
      input.dispatchEvent(new Event("change", { bubbles: true }));
      e = els(pager, "button").find((x) => x.textContent?.trim() === "\u8DF3\u8F6C");
    }
  }
  if (!e || e.getAttribute("aria-disabled") === "true") return false;
  e.click();
  return true;
}
var operationScript8 = (op, target = "") => `(${operateReport.toString()})(${JSON.stringify(op)},${JSON.stringify(target)})`;

// packages/tx/wxt/campaign-report/probe.ts
var CAMPAIGN_PROBE = `(${readReport.toString()})('campaign')`;

// packages/tx/wxt/campaign-report/actions.ts
var ACTION10 = "alimama.campaign-report.export";
var CANCEL10 = "alimama.campaign-report.cancel";
var active9 = /* @__PURE__ */ new Map();
var busy8 = (tab) => active9.has(tab);
var collectPlans = (initial, io) => collectReport(initial, io, {
  identity: (s) => identity10(s, "plans"),
  conditions: (s) => conditions(s, "plans"),
  label: LABELS8.plans
});
var runAction8 = async (c) => {
  const runId = `alimama-campaign-report-${Date.now()}`;
  if (c.capability === CANCEL10) {
    active9.get(c.tabId)?.abort();
    return { status: "done", runId, message: "\u5BFC\u51FA\u5DF2\u505C\u6B62\u3002" };
  }
  if (active9.has(c.tabId)) return { status: "error", runId, message: "\u6B63\u5728\u6574\u7406\u62A5\u8868\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  const controller = new AbortController(), signal = controller.signal;
  active9.set(c.tabId, controller);
  try {
    const { kind, snapshot } = c.payload;
    if (c.capability !== ACTION10 || !Object.hasOwn(LABELS8, kind)) throw Error("INVALID_ACTION");
    validate(snapshot);
    (0, import_plugins17.updateActionStatus)({ phase: "running", progress: 8, message: `\u6B63\u5728\u51C6\u5907${LABELS8[kind]}` });
    const io = { read: async () => {
      signal.throwIfAborted();
      return await (0, import_plugins17.evalPage)(CAMPAIGN_PROBE);
    }, operate: async (op, target) => {
      signal.throwIfAborted();
      return await import_plugins17.browser.eval(operationScript8(op, target)) === true;
    }, wait: (ms) => pause8(ms, signal) };
    let current2 = await io.read();
    validate(current2);
    const key = identity10(current2, kind);
    if (canonical(key) !== canonical(identity10(snapshot, kind))) throw Error("ACTION_CANCELLED");
    const cached = import_plugins17.resourceCache.get(key);
    let files = cached.phase === "ready" && cached.fileId && cached.outputPath && cached.metadata?.complete === true ? [{ path: cached.outputPath, fileId: cached.fileId }] : [];
    let rows = current2.list.rows;
    if (!files.length) {
      if (kind === "plans") {
        const result = await collectPlans(current2, io);
        current2 = result.snapshot;
        rows = result.rows;
      }
      const latest = await io.read();
      validate(latest);
      if (canonical(identity10(latest, kind)) !== canonical(key)) throw Error("ACTION_CANCELLED");
      if (kind === "summary" && canonical([latest.metrics, latest.trend]) !== canonical([current2.metrics, current2.trend])) throw Error("REPORT_CHANGED");
      signal.throwIfAborted();
      const table3 = reportTable8(current2, kind, rows);
      (0, import_plugins17.updateActionStatus)({ phase: "running", progress: 94, message: `\u6B63\u5728\u4FDD\u5B58${LABELS8[kind]}` });
      const saved = await import_plugins17.resourceCache.run(key, () => (0, import_plugins17.saveCSV)({ path: reportDirectory(current2.shopName, "\u8BA1\u5212\u62A5\u8868"), tables: [table3], resourceCacheMetadata: { complete: true, records: kind === "plans" ? rows.length : current2.trend.rows.length } }));
      if (!saved.ok || saved.saved.length !== 1 || !saved.saved[0].fileId) throw Error("SAVE_FAILED");
      files = saved.saved;
    }
    signal.throwIfAborted();
    return { status: "done", runId, message: `${LABELS8[kind]}\u5DF2\u4FDD\u5B58\u3002`, count: 1, collectedCount: kind === "plans" ? current2.list.total : current2.trend.rows.length, outputFiles: files.map((f) => f.path), fileIds: files.map((f) => f.fileId), context: { summary: `\u8BA1\u5212\u62A5\u8868 \xB7 ${LABELS8[kind]}\uFF1B${current2.start} \u81F3 ${current2.end}\uFF1B${(kind === "plans" ? current2.labels : current2.summaryLabels).join("\uFF1B")}\u3002` } };
  } catch (error) {
    const code = error instanceof Error ? error.message : String(error), cancelled = signal.aborted || code === "ACTION_CANCELLED";
    import_plugins17.logger.debug("Alimama campaign report export failed", { code });
    return { status: "error", runId, errorCode: cancelled ? "ACTION_CANCELLED" : "ALIMAMA_REPORT_EXPORT_FAILED", message: cancelled ? "\u5BFC\u51FA\u5DF2\u505C\u6B62\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u6761\u4EF6\u91CD\u65B0\u64CD\u4F5C\u3002" : code === "NO_DATA" ? "\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u6570\u636E\u3002" : "\u62A5\u8868\u6682\u672A\u5B8C\u6574\u4FDD\u5B58\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u6570\u636E\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002" };
  } finally {
    active9.delete(c.tabId);
  }
};

// packages/tx/wxt/campaign-report/index.ts
var views8 = /* @__PURE__ */ new Map();
var prompts7 = { summary: { label: "\u5206\u6790\u6570\u636E\u6C47\u603B", text: "\u5206\u6790\u6838\u5FC3\u6307\u6807\u548C\u65F6\u95F4\u660E\u7EC6\uFF0C\u6307\u51FA\u8868\u73B0\u53D8\u5316\u53CA\u503C\u5F97\u5173\u6CE8\u7684\u65F6\u95F4\u6BB5\u3002\u6709\u5BF9\u6BD4\u6570\u636E\u65F6\u8BF4\u660E\u672C\u671F\u4E0E\u5BF9\u6BD4\u671F\u5DEE\u5F02\u3002" }, plans: { label: "\u5206\u6790\u8BA1\u5212\u8868\u73B0", text: "\u6BD4\u8F83\u5F53\u524D\u7B5B\u9009\u4E0B\u5404\u8BA1\u5212\u7684\u8868\u73B0\uFF0C\u7ED3\u5408\u5DF2\u6709\u82B1\u8D39\u3001\u6210\u4EA4\u3001\u6295\u5165\u4EA7\u51FA\u7B49\u6307\u6807\u8BF4\u660E\u4F9D\u636E\u5E76\u7ED9\u51FA\u5EFA\u8BAE\u3002\u5B58\u5728\u65F6\u95F4\u5217\u65F6\u5206\u6790\u540C\u4E00\u8BA1\u5212\u5728\u4E0D\u540C\u65F6\u95F4\u7684\u53D8\u5316\uFF1B\u6CA1\u6709\u65F6\u95F4\u5217\u65F6\u6309\u5468\u671F\u6C47\u603B\u7406\u89E3\u3002" } };
async function read8(c) {
  if (!isCampaignReport(c.url)) return null;
  const s = await c.eval(CAMPAIGN_PROBE), tab = String(c.tabId ?? c.pageIdentity), old = views8.get(tab);
  if (busy8(c.tabId ?? null) && old && s?.account === old.snapshot.account && s.start === old.snapshot.start && s.end === old.snapshot.end) return old.result;
  try {
    validate(s);
  } catch {
    return null;
  }
  const kinds = Object.keys(LABELS8);
  const resources = kinds.map((kind) => {
    const key2 = identity10(s, kind), metadata = { initialProgress: 8, blockInteraction: kind === "plans" && (s.list.total > s.list.size || s.list.offset > 0), cancelOnDeactivate: true, cancelCapability: CANCEL10, cancelActionId: "cancel-campaign-report", silentCancelErrorCodes: "ACTION_CANCELLED" };
    return { id: `alimama:campaign-report:${hash(scope10(s))}:${kind}:${key2.sourceIdentity}`, title: LABELS8[kind], type: "data-table", previewable: true, actions: [
      // 引用直接复用卡片下载动作，宿主按 resourceId + actionId 同步进度、取消和缓存。
      { id: "download", type: "download", capability: ACTION10, label: "\u5BFC\u51FA", payload: { kind, snapshot: s }, defaultState: "ready", metadata: { ...metadata, runningMessage: `\u6B63\u5728\u51C6\u5907${LABELS8[kind]}`, runningLabel: "\u5BFC\u51FA\u4E2D", doneLabel: "\u9884\u89C8", doneTooltip: "\u5DF2\u5BFC\u51FA\uFF0C\u70B9\u51FB\u9884\u89C8", errorLabel: "\u91CD\u8BD5", cacheResourceKind: key2.resourceKind, cacheSourceIdentity: key2.sourceIdentity, cacheDateBucket: false, cacheLabel: LABELS8[kind] } }
    ], metadata: { cardActionId: "download", doneAction: "preview" } };
  });
  const key = identity10(s, "summary").targetKey;
  const result = { data: s, viewModel: {
    schemaVersion: 1,
    site: "generic",
    platform: "taobao-family",
    module: "alimama-campaign-report",
    pageType: "seller-admin",
    identity: { key, stableKey: key, sourceUrl: c.url, sourceTitle: "\u4E07\u76F8\u53F0 \xB7 \u8BA1\u5212\u62A5\u8868", entityType: "report", entityId: "campaign-report" },
    scope: { entityKey: key, cacheKey: key },
    refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    card: { title: "\u4E07\u76F8\u53F0 > \u57FA\u7840\u62A5\u8868", info: { title: "\u8BA1\u5212\u62A5\u8868", tags: [period(s), s.params.queryDomains?.includes("date") ? "\u8BA1\u5212\uFF0B\u65F6\u95F4" : "\u8BA1\u5212"] }, sections: [{ kind: "resources", id: "campaign-report-exports", title: "\u5BFC\u51FA\u62A5\u8868", resourceIds: resources.map((r) => r.id) }] },
    resources,
    references: resources.map((r) => ({ token: `@${r.title}`, label: r.title, resourceId: r.id, bindToResource: true, onPrepareError: "stop" })),
    suggestions: resources.map((r, i) => ({ id: `analyze-${kinds[i]}`, label: prompts7[kinds[i]].label, prompt: `@${r.title} \u6570\u636E\u5468\u671F\uFF1A${period(s)}\u3002${(kinds[i] === "summary" ? s.summaryLabels : s.labels).join("\uFF1B")}\u3002${prompts7[kinds[i]].text}\u53EA\u4F9D\u636E\u62A5\u8868\u4E2D\u7684\u6570\u636E\uFF0C\u4E0D\u628A\u7F3A\u5931\u5F53\u96F6\uFF0C\u4E0D\u7F16\u9020\u539F\u56E0\uFF1B\u6570\u636E\u4E0D\u8DB3\u65F6\u8BF4\u660E\u9650\u5236\u3002\u53EA\u7ED9\u5EFA\u8BAE\uFF0C\u4E0D\u6267\u884C\u6295\u653E\u4FEE\u6539\u3002`, requiredResources: [{ resourceId: r.id, actionId: "download" }] })),
    interaction: { composerEnabled: true },
    message: ["\u8BA1\u5212\u62A5\u8868", `\u5468\u671F\uFF1A${period(s)}`, `\u5E97\u94FA\uFF1A${s.shopName}`, ...s.labels, ...s.metrics.filter((m) => ["click", "charge", "roi", "alipayInshopAmt"].includes(m.code)).map((m) => `${m.name}\uFF1A${m.value || "\u2014"}`), ...s.list.total === 0 ? ["\u5F53\u524D\u7B5B\u9009\u4E0B\u6682\u65E0\u8BA1\u5212\u660E\u7EC6\u3002"] : [], "\u5728\u5BF9\u8BDD\u4E2D\u53EF\u4EE5\u901A\u8FC7 **`@`** \u6765\u5F15\u7528\u9875\u9762\u4E0A\u7684\u6570\u636E\uFF0C\u6BD4\u5982 **`@\u6570\u636E\u6C47\u603B`** \u53EF\u4EE5\u5206\u6790\u6574\u4F53\u8868\u73B0\u548C\u65F6\u95F4\u53D8\u5316\uFF0C**`@\u8BA1\u5212\u6570\u636E\u660E\u7EC6`** \u53EF\u4EE5\u6BD4\u8F83\u8BA1\u5212\u8868\u73B0\u3002"].join("\n\n")
  } };
  views8.set(tab, { snapshot: s, result });
  if (views8.size > 30) views8.delete(views8.keys().next().value);
  return result;
}
async function extract9(c) {
  if (!isCampaignReport(c.url)) return null;
  try {
    while (true) {
      const result = await read8(c);
      if (result) return result;
      await c.sleep(1500);
      if (!isCampaignReport(String(await c.eval("location.href")))) return null;
    }
  } catch {
    return null;
  }
}
var campaignReportPage = { id: "alimama:campaign-report", match: (c) => isCampaignReport(c.url), extract: extract9, actions: { [ACTION10]: runAction8, [CANCEL10]: runAction8 }, observations: (c) => isCampaignReport(c.url) ? [{ id: "campaign-report-state", mode: "poll", lifecycle: "page", intervalMs: 1500, runImmediately: true }] : [], observe: (c) => c.event.mode === "poll" ? read8(c) : Promise.resolve(null) };

// packages/tx/wxt/crowd-report/actions.ts
var import_plugins18 = require("@dabi/plugins");

// packages/tx/wxt/crowd-report/model.ts
var LABELS9 = { summary: "\u6570\u636E\u6C47\u603B", crowds: "\u4EBA\u7FA4\u6570\u636E\u660E\u7EC6" };
function isCrowdReport(url) {
  try {
    const u = new URL(url);
    return u.origin === "https://one.alimama.com" && u.pathname === "/index.html" && u.hash.split("?")[0] === "#!/report/crowd" && !u.username && !u.password;
  } catch {
    return false;
  }
}
var scope12 = (s) => canonical([s.account, s.start, s.end]);
function conditions2(s, kind) {
  const excluded = /* @__PURE__ */ new Set(["offset", "pageSize", "from", "tab", "curTemplateId", ...kind === "summary" ? ["queryDomains", "searchKey", "searchValue", "orderField", "orderBy", "havingList", "bidWordTypeIn"] : ["vsType", "vsTime"]]);
  return Object.fromEntries(Object.entries(s.params).filter(([k, v]) => !excluded.has(k) && v != null && v !== "" && !(Array.isArray(v) && !v.length)));
}
function identity11(s, kind) {
  return { targetKey: `alimama:crowd-report:${hash(scope12(s))}`, resourceKind: `alimama.crowd-report.${kind}`, cacheDateBucket: false, sourceIdentity: hash([scope12(s), conditions2(s, kind), kind === "summary" ? [s.metrics.map((m) => [m.code, m.name]), s.comparison, s.comparisonDates] : [s.list.columnKeys, s.list.columns]]) };
}
var conversationKey3 = (s) => `alimama:crowd-report:${hash([scope12(s), conditions2(s, "summary"), conditions2(s, "crowds")])}`;
var reportTable9 = (s, kind, records = s.list.rows) => buildReportTable(s, kind === "crowds" ? "details" : "summary", records, "\u4EBA\u7FA4\u62A5\u8868", LABELS9[kind]);

// packages/tx/wxt/crowd-report/probe.ts
var CROWD_PROBE = `(${readReport.toString()})('crowd')`;

// packages/tx/wxt/crowd-report/actions.ts
var ACTION11 = "alimama.crowd-report.export";
var CANCEL11 = "alimama.crowd-report.cancel";
var active10 = /* @__PURE__ */ new Map();
var busy9 = (tab) => active10.has(tab);
var collectCrowds = (initial, io) => collectReport(initial, io, {
  identity: (s) => identity11(s, "crowds"),
  conditions: (s) => conditions2(s, "crowds"),
  label: LABELS9.crowds
});
var runAction9 = async (c) => {
  const runId = `alimama-crowd-report-${Date.now()}`;
  if (c.capability === CANCEL11) {
    active10.get(c.tabId)?.abort();
    return { status: "done", runId, message: "\u5BFC\u51FA\u5DF2\u505C\u6B62\u3002" };
  }
  if (active10.has(c.tabId)) return { status: "error", runId, message: "\u6B63\u5728\u6574\u7406\u62A5\u8868\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  const controller = new AbortController(), signal = controller.signal;
  active10.set(c.tabId, controller);
  try {
    const { kind, snapshot } = c.payload;
    if (c.capability !== ACTION11 || !Object.hasOwn(LABELS9, kind)) throw Error("INVALID_ACTION");
    validate(snapshot);
    (0, import_plugins18.updateActionStatus)({ phase: "running", progress: 8, message: `\u6B63\u5728\u51C6\u5907${LABELS9[kind]}` });
    const io = { read: async () => {
      signal.throwIfAborted();
      return await (0, import_plugins18.evalPage)(CROWD_PROBE);
    }, operate: async (op, target) => {
      signal.throwIfAborted();
      return await import_plugins18.browser.eval(operationScript8(op, target)) === true;
    }, wait: (ms) => pause8(ms, signal) };
    let current2 = await io.read();
    validate(current2);
    const key = identity11(current2, kind);
    if (canonical(key) !== canonical(identity11(snapshot, kind))) throw Error("ACTION_CANCELLED");
    const cached = import_plugins18.resourceCache.get(key);
    let files = cached.phase === "ready" && cached.fileId && cached.outputPath && cached.metadata?.complete === true ? [{ path: cached.outputPath, fileId: cached.fileId }] : [];
    let rows = current2.list.rows;
    if (!files.length) {
      if (kind === "crowds") {
        const result = await collectCrowds(current2, io);
        current2 = result.snapshot;
        rows = result.rows;
      }
      const latest = await io.read();
      validate(latest);
      if (canonical(identity11(latest, kind)) !== canonical(key)) throw Error("ACTION_CANCELLED");
      if (kind === "crowds" && latest.list.total !== current2.list.total) throw Error("REPORT_CHANGED");
      if (kind === "summary" && canonical([latest.metrics, latest.trend]) !== canonical([current2.metrics, current2.trend])) throw Error("REPORT_CHANGED");
      signal.throwIfAborted();
      const table3 = reportTable9(current2, kind, rows);
      (0, import_plugins18.updateActionStatus)({ phase: "running", progress: 94, message: `\u6B63\u5728\u4FDD\u5B58${LABELS9[kind]}` });
      const saved = await import_plugins18.resourceCache.run(key, () => (0, import_plugins18.saveCSV)({ path: reportDirectory(current2.shopName, "\u4EBA\u7FA4\u62A5\u8868"), tables: [table3], resourceCacheMetadata: { complete: true, records: kind === "crowds" ? rows.length : current2.trend.rows.length } }));
      if (!saved.ok || saved.saved.length !== 1 || !saved.saved[0].fileId) throw Error("SAVE_FAILED");
      files = saved.saved;
    }
    signal.throwIfAborted();
    return { status: "done", runId, message: `${LABELS9[kind]}\u5DF2\u4FDD\u5B58\u3002`, count: 1, collectedCount: kind === "crowds" ? current2.list.total : current2.trend.rows.length, outputFiles: files.map((f) => f.path), fileIds: files.map((f) => f.fileId), context: { persistReferenceResult: true, referenceOutputFiles: files.map((f) => f.path), referenceMarkdown: `\u4EBA\u7FA4\u62A5\u8868 \xB7 ${LABELS9[kind]}\uFF1B\u5E97\u94FA\uFF1A${current2.shopName}\uFF1B${current2.start} \u81F3 ${current2.end}\uFF1B${(kind === "crowds" ? current2.labels : current2.summaryLabels).join("\uFF1B")}\u3002`, summary: `\u4EBA\u7FA4\u62A5\u8868 \xB7 ${LABELS9[kind]}\uFF1B${current2.start} \u81F3 ${current2.end}\uFF1B${(kind === "crowds" ? current2.labels : current2.summaryLabels).join("\uFF1B")}\u3002` } };
  } catch (error) {
    const code = error instanceof Error ? error.message : String(error), cancelled = signal.aborted || code === "ACTION_CANCELLED";
    import_plugins18.logger.debug("Alimama crowd report export failed", { code });
    return { status: "error", runId, errorCode: cancelled ? "ACTION_CANCELLED" : "ALIMAMA_REPORT_EXPORT_FAILED", message: cancelled ? "\u5BFC\u51FA\u5DF2\u505C\u6B62\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u6761\u4EF6\u91CD\u65B0\u64CD\u4F5C\u3002" : code === "NO_DATA" ? "\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u6570\u636E\u3002" : "\u62A5\u8868\u6682\u672A\u5B8C\u6574\u4FDD\u5B58\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u6570\u636E\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002" };
  } finally {
    active10.delete(c.tabId);
  }
};

// packages/tx/wxt/crowd-report/prompts.ts
var baseColumns = /* @__PURE__ */ new Set(["thedate", "crowdName", "bpCrowdId", "subPromotionTypeName", "promotionName", "promotionId", "campaignName", "campaignId", "adgroupName", "adgroupId"]);
function metricFocus(s, kind) {
  const fields = new Map(kind === "summary" ? s.metrics.map((m) => [m.code, m.name]) : s.list.columnKeys.flatMap((key, i) => baseColumns.has(key) ? [] : [[key, s.list.columns[i]]]));
  const names = (...codes) => codes.filter((code) => fields.has(code)).map((code) => fields.get(code)).join("\u3001");
  const focus = [];
  const volume = names("click", "charge", "alipayInshopAmt", "alipayInshopNum");
  const efficiency = names("ctr", "ecpc", "roi", "cvr");
  if (volume) focus.push(`${kind === "summary" ? "\u8BF4\u660E" : "\u6BD4\u8F83\u5404\u4EBA\u7FA4\u7684"}${volume}\u8868\u73B0`);
  if (efficiency) focus.push(`\u7ED3\u5408${efficiency}\u5224\u65AD${kind === "summary" ? "\u6574\u4F53" : "\u5404\u4EBA\u7FA4\u7684"}\u6295\u653E\u6548\u7387`);
  if (fields.has("charge") && fields.has("alipayInshopAmt")) focus.push(kind === "summary" ? "\u7ED3\u5408\u82B1\u8D39\u548C\u603B\u6210\u4EA4\u91D1\u989D\u8BF4\u660E\u6295\u5165\u4E0E\u6210\u4EA4\u7684\u5173\u7CFB" : "\u627E\u51FA\u82B1\u8D39\u8F83\u591A\u4F46\u6210\u4EA4\u76F8\u5BF9\u4E0D\u8DB3\u3001\u4EE5\u53CA\u6210\u4EA4\u8868\u73B0\u503C\u5F97\u5173\u6CE8\u7684\u4EBA\u7FA4\uFF0C\u5E76\u5217\u51FA\u4F9D\u636E");
  if (fields.has("cartInshopNum")) focus.push("\u7528\u603B\u8D2D\u7269\u8F66\u6570\u8865\u5145\u89C2\u5BDF\u52A0\u8D2D\u8868\u73B0\uFF0C\u4E0D\u5C06\u52A0\u8D2D\u5F53\u4F5C\u6210\u4EA4");
  const composition = names("inshopPotentialUvRate", "newAlipayInshopUvRate");
  if (composition) focus.push(`\u7528${composition}\u89C2\u5BDF\u4EBA\u7FA4\u6784\u6210\uFF1B\u5360\u6BD4\u4E0D\u80FD\u4EE3\u8868\u4EBA\u6570\u6216\u65B0\u589E\u8D21\u732E\uFF0C\u4E0D\u636E\u6B64\u63A8\u7B97\u65B0\u5BA2\u4EBA\u6570`);
  if (!focus.length) focus.push(`\u56F4\u7ED5\u5DF2\u9009\u7684${[...fields.values()].join("\u3001")}\u8BF4\u660E\u4EBA\u7FA4\u6295\u653E\u8868\u73B0`);
  return focus.join("\uFF1B") + "\u3002";
}
function analysisQuestion(s, kind) {
  const summary = kind === "summary";
  const labels2 = summary ? s.summaryLabels : s.labels;
  const parts = [
    `@${LABELS9[kind]} \u8BF7\u5E2E\u6211\u590D\u76D8\u4E07\u76F8\u53F0\u7684\u4EBA\u7FA4\u6295\u653E\u8868\u73B0\u3002\u5E97\u94FA\uFF1A${s.shopName}\uFF1B\u6570\u636E\u5468\u671F\uFF1A${period(s)}\u3002`,
    ...labels2.length ? [`\u672C\u62A5\u8868\u751F\u6548\u53E3\u5F84\uFF1A${labels2.join("\uFF1B")}\u3002`] : [],
    metricFocus(s, kind)
  ];
  if (summary) {
    if (s.trend.rows.length > 1) parts.push("\u6309\u6587\u4EF6\u5B9E\u9645\u65F6\u95F4\u7C92\u5EA6\uFF0C\u627E\u51FA\u4E3B\u8981\u53D8\u5316\u53D1\u751F\u7684\u65F6\u95F4\u6BB5\uFF0C\u533A\u5206\u6570\u636E\u73B0\u8C61\u4E0E\u5F85\u9A8C\u8BC1\u7684\u539F\u56E0\u3002");
    if (s.comparison) parts.push(`\u5BF9\u7167\u6587\u4EF6\u4E2D\u7684\u672C\u671F\u4E0E\u5BF9\u6BD4\u671F\uFF08${s.comparisonDates.join(" \u81F3 ")}\uFF09\u53CA\u5DF2\u6709\u53D8\u5316\u7387\uFF0C\u8BF4\u660E\u54EA\u4E9B\u6307\u6807\u53D1\u751F\u4E86\u53D8\u5316\u3002`);
    parts.push("\u6574\u4F53\u7ED3\u8BBA\u4EE5\u6838\u5FC3\u6C47\u603B\u4E3A\u51C6\uFF0C\u4E0D\u5C06\u65F6\u95F4\u660E\u7EC6\u4E2D\u7684\u6BD4\u7387\u6216\u4EBA\u6570\u76F4\u63A5\u76F8\u52A0\u3002\u8FD9\u91CC\u662F\u4E0A\u65B9\u6C47\u603B\u8303\u56F4\uFF0C\u4E0B\u65B9\u4EBA\u7FA4\u641C\u7D22\u3001\u660E\u7EC6\u7B5B\u9009\u548C\u7EF4\u5EA6\u4E0D\u6539\u53D8\u8FD9\u4EFD\u6C47\u603B\uFF1B\u4E0D\u636E\u6B64\u8BC4\u4EF7\u5177\u4F53\u4EBA\u7FA4\u3002");
  } else {
    const groups = [["promotionId", "\u4E3B\u4F53"], ["campaignId", "\u8BA1\u5212"], ["adgroupId", "\u5355\u5143"]].filter(([key]) => s.list.columnKeys.includes(key)).map(([, name]) => name);
    if (groups.length) parts.push(`\u5148\u6309${groups.join("\u3001")}\u533A\u5206\u6295\u653E\u5BF9\u8C61\uFF0C\u4F18\u5148\u6BD4\u8F83\u76F8\u540C\u6295\u653E\u5BF9\u8C61\u4E0B\u7684\u4EBA\u7FA4\uFF1B\u8DE8\u5BF9\u8C61\u7684\u5DEE\u5F02\u4E0D\u80FD\u76F4\u63A5\u5F52\u56E0\u4E8E\u4EBA\u7FA4\u3002`);
    parts.push(s.list.columnKeys.includes("thedate") ? "\u6587\u4EF6\u5E26\u65F6\u95F4\u5217\uFF0C\u6309\u5B9E\u9645\u65F6\u95F4\u7C92\u5EA6\u89C2\u5BDF\u540C\u4E00\u6295\u653E\u5BF9\u8C61\u4E0B\u4EBA\u7FA4\u8868\u73B0\u662F\u5426\u6301\u7EED\uFF0C\u4FDD\u7559\u4E0D\u540C\u65F6\u95F4\u7684\u8BB0\u5F55\u3002" : "\u6587\u4EF6\u6CA1\u6709\u65F6\u95F4\u5217\uFF0C\u6309\u6574\u4E2A\u6240\u9009\u5468\u671F\u6BD4\u8F83\uFF0C\u4E0D\u63A8\u65AD\u6BCF\u65E5\u53D8\u5316\u3002");
    parts.push("\u4FDD\u7559\u72EC\u7ACB\u8BB0\u5F55\uFF0C\u4E0D\u80FD\u4EC5\u51ED\u76F8\u540C\u4EBA\u7FA4\u540D\u79F0\u6216ID\u5408\u5E76\u3002\u7ED3\u8BBA\u53EA\u8986\u76D6\u8FD9\u4EFD\u660E\u7EC6\u7684\u5DF2\u7B5B\u9009\u8303\u56F4\uFF0C\u4E0D\u628A\u5B83\u5F53\u4F5C\u5168\u5E97\u8868\u73B0\u3002");
    const volumes = [["click", "\u70B9\u51FB\u91CF"], ["alipayInshopNum", "\u6210\u4EA4\u7B14\u6570"]].filter(([key]) => s.list.columnKeys.includes(key)).map(([, name]) => name);
    if (volumes.length) parts.push(`\u7ED3\u5408${volumes.join("\u3001")}\u5224\u65AD\u6570\u636E\u91CF\u662F\u5426\u8DB3\u591F\uFF0C\u4E0D\u56E0\u5C11\u91CF\u6570\u636E\u5C31\u65AD\u5B9A\u4EBA\u7FA4\u4F18\u52A3\u3002`);
  }
  parts.push("\u5148\u7ED9\u51FA\u6709\u6570\u5B57\u4F9D\u636E\u7684\u7ED3\u8BBA\uFF0C\u518D\u5217\u51FA\u503C\u5F97\u5173\u6CE8\u7684\u95EE\u9898\u548C\u4E0B\u4E00\u6B65\u6838\u67E5\u5EFA\u8BAE\u3002\u53EA\u5206\u6790\u6587\u4EF6\u5B9E\u9645\u63D0\u4F9B\u7684\u6307\u6807\uFF1B\u7F3A\u5931\u4E0D\u5F53\u96F6\uFF0C\u6570\u636E\u4E0D\u8DB3\u65F6\u8BF4\u660E\u9650\u5236\uFF0C\u4E0D\u7F16\u9020\u539F\u56E0\u3002\u53EA\u7ED9\u5EFA\u8BAE\uFF0C\u4E0D\u6267\u884C\u6295\u653E\u4FEE\u6539\u3002");
  return { label: summary ? "\u8FD9\u6BB5\u65F6\u95F4\u4EBA\u7FA4\u6295\u653E\u6548\u679C\u5982\u4F55\uFF1F" : "\u54EA\u4E9B\u4EBA\u7FA4\u503C\u5F97\u91CD\u70B9\u5173\u6CE8\uFF1F", prompt: parts.join("\n\n") };
}
function openingMessage(s) {
  return [
    "\u4EBA\u7FA4\u62A5\u8868",
    `\u5468\u671F\uFF1A${period(s)}`,
    `\u5E97\u94FA\uFF1A${s.shopName}`,
    "\u8FD9\u91CC\u53EF\u4EE5\u590D\u76D8\u4EBA\u7FA4\u6295\u653E\u6548\u679C\uFF0C\u67E5\u770B\u6574\u4F53\u8868\u73B0\uFF0C\u4EE5\u53CA\u5F53\u524D\u7EF4\u5EA6\u4E0B\u4E0D\u540C\u4EBA\u7FA4\u7684\u8868\u73B0\u3002",
    ...s.summaryLabels.length ? [`\u6C47\u603B\u53E3\u5F84\uFF1A${s.summaryLabels.join("\uFF1B")}`] : [],
    ...s.metrics.filter((m) => ["click", "charge", "roi", "alipayInshopAmt"].includes(m.code)).map((m) => `${m.name}\uFF1A${m.value || "\u2014"}`),
    ...s.labels.length ? [`\u660E\u7EC6\u8303\u56F4\uFF1A${s.labels.join("\uFF1B")}`] : [],
    s.list.total === 0 ? "\u5F53\u524D\u7B5B\u9009\u4E0B\u6682\u65E0\u4EBA\u7FA4\u660E\u7EC6\u3002\u53EF\u4EE5\u901A\u8FC7 **`@\u6570\u636E\u6C47\u603B`** \u5206\u6790\u4E0A\u65B9\u6574\u4F53\u8868\u73B0\uFF1B\u660E\u7EC6\u641C\u7D22\u548C\u7B5B\u9009\u4E0D\u4EE3\u8868\u6C47\u603B\u4E5F\u4E3A\u7A7A\u3002" : `\u5728\u5BF9\u8BDD\u4E2D\u7528 **\`@\u6570\u636E\u6C47\u603B\`** \u590D\u76D8\u6574\u4F53\u8868\u73B0${s.trend.rows.length > 1 ? "\u548C\u65F6\u95F4\u53D8\u5316" : ""}\uFF0C\u7528 **\`@\u4EBA\u7FA4\u6570\u636E\u660E\u7EC6\`** \u6BD4\u8F83\u4EBA\u7FA4\u3001\u627E\u51FA\u503C\u5F97\u5173\u6CE8\u7684\u8BB0\u5F55\u3002\u5206\u6790\u4F1A\u4F9D\u636E\u5F53\u524D\u5DF2\u9009\u6307\u6807\u548C\u7EF4\u5EA6\u3002`
  ].join("\n\n");
}

// packages/tx/wxt/crowd-report/index.ts
var views9 = /* @__PURE__ */ new Map();
async function read9(c) {
  if (!isCrowdReport(c.url)) return null;
  const s = await c.eval(CROWD_PROBE), tab = String(c.tabId ?? c.pageIdentity), old = views9.get(tab);
  if (busy9(c.tabId ?? null) && old && s?.account === old.snapshot.account && s.start === old.snapshot.start && s.end === old.snapshot.end && canonical(conditions2(s, "crowds")) === canonical(conditions2(old.snapshot, "crowds")) && canonical(conditions2(s, "summary")) === canonical(conditions2(old.snapshot, "summary"))) return old.result;
  try {
    validate(s);
  } catch {
    return null;
  }
  const kinds = Object.keys(LABELS9);
  const resources = kinds.map((kind) => {
    const key2 = identity11(s, kind), metadata = { initialProgress: 8, blockInteraction: kind === "crowds" && (s.list.total > s.list.size || s.list.offset > 0), cancelOnDeactivate: true, cancelCapability: CANCEL11, cancelActionId: "cancel-crowd-report", silentCancelErrorCodes: "ACTION_CANCELLED" };
    return { id: `alimama:crowd-report:${hash(scope12(s))}:${kind}:${key2.sourceIdentity}`, title: LABELS9[kind], type: "data-table", previewable: true, actions: [
      // 引用直接复用卡片下载动作，宿主按 resourceId + actionId 同步进度、取消和缓存。
      { id: "download", type: "download", capability: ACTION11, label: "\u5BFC\u51FA", payload: { kind, snapshot: s }, defaultState: "ready", metadata: { ...metadata, runningMessage: `\u6B63\u5728\u51C6\u5907${LABELS9[kind]}`, runningLabel: "\u5BFC\u51FA\u4E2D", doneLabel: "\u9884\u89C8", doneTooltip: "\u5DF2\u5BFC\u51FA\uFF0C\u70B9\u51FB\u9884\u89C8", errorLabel: "\u91CD\u8BD5", cacheResourceKind: key2.resourceKind, cacheSourceIdentity: key2.sourceIdentity, cacheDateBucket: false, referenceOutputFromCache: true, cacheLabel: LABELS9[kind] } }
    ], metadata: { cardActionId: "download", doneAction: "preview" } };
  });
  const cacheKey = identity11(s, "summary").targetKey, key = conversationKey3(s);
  const result = { data: s, viewModel: {
    schemaVersion: 1,
    site: "generic",
    platform: "taobao-family",
    module: "alimama-crowd-report",
    pageType: "seller-admin",
    identity: { key, stableKey: key, sourceUrl: c.url, sourceTitle: "\u4E07\u76F8\u53F0 \xB7 \u4EBA\u7FA4\u62A5\u8868", entityType: "report", entityId: "crowd-report" },
    scope: { entityKey: key, cacheKey },
    refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    card: { title: "\u4E07\u76F8\u53F0 > \u57FA\u7840\u62A5\u8868", info: { title: "\u4EBA\u7FA4\u62A5\u8868", tags: [period(s), (s.params.queryDomains || []).map((d) => ({ crowd: "\u4EBA\u7FA4", date: "\u65F6\u95F4", promotion: "\u4E3B\u4F53", campaign: "\u8BA1\u5212", adgroup: "\u5355\u5143" })[d] || "").filter(Boolean).join("\uFF0B")] }, sections: [{ kind: "resources", id: "crowd-report-exports", title: "\u5BFC\u51FA\u62A5\u8868", resourceIds: resources.map((r) => r.id) }] },
    resources,
    references: resources.map((r) => ({ token: `@${r.title}`, label: r.title, resourceId: r.id, bindToResource: true, onPrepareError: "stop" })),
    suggestions: resources.flatMap((r, i) => kinds[i] === "crowds" && s.list.total === 0 ? [] : [{ id: `analyze-${kinds[i]}`, ...analysisQuestion(s, kinds[i]), requiredResources: [{ resourceId: r.id, actionId: "download" }] }]),
    interaction: { composerEnabled: true },
    message: openingMessage(s)
  } };
  views9.set(tab, { snapshot: s, result });
  if (views9.size > 30) views9.delete(views9.keys().next().value);
  return result;
}
async function extract10(c) {
  if (!isCrowdReport(c.url)) return null;
  try {
    while (true) {
      const result = await read9(c);
      if (result) return result;
      await c.sleep(1500);
      if (!isCrowdReport(String(await c.eval("location.href")))) return null;
    }
  } catch {
    return null;
  }
}
var crowdReportPage = { id: "alimama:crowd-report", match: (c) => isCrowdReport(c.url), extract: extract10, actions: { [ACTION11]: runAction9, [CANCEL11]: runAction9 }, observations: (c) => isCrowdReport(c.url) ? [{ id: "crowd-report-state", mode: "poll", lifecycle: "page", intervalMs: 1500, runImmediately: true }] : [], observe: (c) => c.event.mode === "poll" ? read9(c) : Promise.resolve(null) };

// packages/tx/wxt/account-report/charge.ts
var import_plugins19 = require("@dabi/plugins");

// packages/tx/wxt/account-report/charge-probe.ts
function readAccountCharge() {
  const state = (el2) => Object.values(el2?.vframe || {}).find((v) => v?.updater?.get)?.updater.get();
  const find = (path) => Array.from(document.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === path);
  const clean = (x) => String(x ?? "").replace(/[\ue000-\uf8ff]/g, "").replace(/\s+/g, " ").trim();
  const el = find("onebp/views/pages/report/charge-card"), s = state(el);
  const result = { ready: false, total: "", included: [], rows: [], description: "", notice: "" };
  if (!el || !s?.newLayout || !s.fieldList?.length || !s.chargeData || !Number.isFinite(s.chargeData.totalCharge)) return result;
  const data = s.chargeData, fmt = s.FormatFn;
  const amounts = Array.from(el.querySelectorAll(".font-number"));
  const cards = amounts.slice(1).map((e) => e.parentElement?.parentElement);
  if (cards.length !== s.fieldList.length) return result;
  result.total = clean(amounts[0]?.textContent);
  if (result.total !== clean(fmt.formatFloat(data.totalCharge || 0))) return result;
  result.description = clean(s.adcData?.description);
  const notice = Array.from(el.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === "magix-ports/gallery/mx-effects/notice");
  result.notice = clean(notice?.textContent);
  if (!result.description || !result.notice) return result;
  const totalBox = amounts[0]?.parentElement;
  const included = totalBox?.querySelector(".detail");
  const label = clean(included?.firstElementChild?.textContent), amount = clean(included?.querySelector("span")?.textContent);
  if (!label || amount !== clean(fmt.formatFloat(data.newGuaranteePackPremium || 0))) return result;
  result.included.push({ name: label, value: amount });
  if (data.refundCharge > 0) {
    for (const [name, code] of [["\u56DE\u5410\u91D1\u989D", "refundCharge"], ["\u51C0\u6D88\u8017", "realTotalCharge"]]) {
      const row = Array.from(totalBox?.children || []).find((e) => clean(e.firstElementChild?.textContent) === name);
      const shown = clean(row?.querySelector("span")?.textContent);
      if (!row || shown !== clean(fmt.formatFloat(data[code] || 0))) return result;
      result.included.push({ name, value: shown });
    }
  }
  let valid = true;
  result.rows = s.fieldList.map((field, i) => {
    const card2 = cards[i], children2 = Array.from(card2?.children || []).filter((e) => e.tagName === "DIV");
    const name = clean(children2[0]?.textContent), amount2 = clean(amounts[i + 1]?.textContent);
    const percent = clean(children2[2]?.querySelector("span")?.textContent);
    const expectedPercent = data[field.code] / data.totalCharge || 0;
    if (name !== clean(field.name) || amount2 !== clean(field.formatFn(data[field.code] || 0)) || field.percent !== expectedPercent || percent !== clean(fmt.formatPer(field.percent))) valid = false;
    const pop = card2?.querySelector('[mx-view^="magix-ports/gallery/mx-popover/index?"]');
    const content = pop ? new URLSearchParams(pop.getAttribute("mx-view").split("?").slice(1).join("?")).get("content") : "";
    const box = document.createElement("div");
    box.innerHTML = content || "";
    const note = clean(box.textContent);
    return { code: field.code, name, amount: amount2, percent, note };
  });
  result.ready = valid;
  return result;
}

// packages/tx/wxt/promotion-report/model.ts
var detailTab = (s) => s.detailTab ?? "keyword";
var tabScope = (s) => canonical([scope14(s), s.commonParams ?? {}]);
var REPORTS = {
  union_migrate: { id: "union-report", title: "\u77ED\u76F4\u8054\u52A8\u62A5\u8868", entity: "\u6295\u653E\u5BF9\u8C61", details: "\u77ED\u76F4\u8054\u52A8\u6570\u636E\u660E\u7EC6" },
  shop_crowd: { id: "acquisition-report", title: "\u9AD8\u6548\u62C9\u65B0", entity: "\u6295\u653E\u5BF9\u8C61", details: "\u62C9\u65B0\u6570\u636E\u660E\u7EC6" },
  shop_item: { id: "custom-promotion-report", title: "\u81EA\u5B9A\u4E49\u63A8\u5E7F", entity: "\u6295\u653E\u5BF9\u8C61", details: "\u63A8\u5E7F\u6570\u636E\u660E\u7EC6" },
  short_video_migrate: { id: "shortvideo-report", title: "\u77ED\u89C6\u9891\u63A8\u5E7F\u6548\u679C", entity: "\u6295\u653E\u5BF9\u8C61", details: "\u77ED\u89C6\u9891\u6570\u636E\u660E\u7EC6" },
  site: { id: "site-report", title: "\u5168\u7AD9\u63A8\u5E7F\u6A21\u5F0F", entity: "\u5546\u54C1", details: "\u5546\u54C1\u6570\u636E\u660E\u7EC6" },
  account: { id: "account-report", title: "\u8425\u9500\u573A\u666F\u62A5\u8868", entity: "\u8425\u9500\u573A\u666F", details: "\u8425\u9500\u573A\u666F\u6570\u636E\u660E\u7EC6" },
  creative: { id: "creative-report", title: "\u521B\u610F\u62A5\u8868", entity: "\u521B\u610F", details: "\u521B\u610F\u6570\u636E\u660E\u7EC6" },
  area: { id: "area-report", title: "\u5730\u57DF\u62A5\u8868", entity: "\u5730\u57DF", details: "\u5730\u57DF\u6570\u636E\u660E\u7EC6" },
  real_time: { id: "realtime-report", title: "\u5B9E\u65F6\u62A5\u8868", entity: "\u5B9E\u65F6\u6295\u653E", details: "\u5B9E\u65F6\u6570\u636E\u660E\u7EC6" },
  adgroup: { id: "adgroup-report", title: "\u5355\u5143\u62A5\u8868", entity: "\u5355\u5143", details: "\u5355\u5143\u6570\u636E\u660E\u7EC6" },
  bidword: { id: "keyword-report", title: "\u5173\u952E\u8BCD\u62A5\u8868", entity: "\u5173\u952E\u8BCD/\u8BCD\u5305", details: "\u5173\u952E\u8BCD\u6570\u636E\u660E\u7EC6" },
  item_promotion: { id: "item-report", title: "\u5546\u54C1\u62A5\u8868", entity: "\u5546\u54C1", details: "\u5546\u54C1\u6570\u636E\u660E\u7EC6" },
  other_promotion: { id: "content-report", title: "\u5185\u5BB9\u62A5\u8868", entity: "\u5185\u5BB9", details: "\u5185\u5BB9\u6570\u636E\u660E\u7EC6" }
};
var labels = (report, tab) => ({ summary: "\u6570\u636E\u6C47\u603B", details: report === "bidword" && tab === "store" ? "\u5E97\u94FA\u76F4\u8FBE\u6570\u636E\u660E\u7EC6" : REPORTS[report].details });
var isSceneReport = (report) => ["shop_crowd", "shop_item", "short_video_migrate", "union_migrate"].includes(report);
var sceneReportTitle = (report) => report === "union_migrate" ? "\u5185\u5BB9\u8425\u9500 > \u77ED\u76F4\u8054\u52A8 > \u77ED\u76F4\u8054\u52A8\u62A5\u8868" : report === "short_video_migrate" ? "\u5185\u5BB9\u8425\u9500 > \u77ED\u89C6\u9891 > \u63A8\u5E7F\u6548\u679C\u6570\u636E" : `\u4EBA\u7FA4\u63A8\u5E7F > \u63A8\u5E7F\u6548\u679C > ${REPORTS[report].title}`;
function route(url) {
  try {
    const u = new URL(url), path = u.hash.split("?")[0], report = path.slice("#!/report/".length), p = new URLSearchParams(u.hash.split("?")[1] || "");
    if (u.origin !== "https://one.alimama.com" || u.pathname !== "/index.html" || !path.startsWith("#!/report/") || u.username || u.password) return null;
    if (report === "shop_crowd") return p.get("bizCode") === "onebpDisplay" && ["shop_crowd", "shop_item"].includes(p.get("rptType") || "") ? p.get("rptType") : null;
    if (report === "shop_item") return null;
    if (report === "short_video_migrate" && p.get("bizCode") !== "onebpShortVideo") return null;
    if (report === "union_migrate" && (p.get("bizCode") !== "onebpUnion" || p.has("rptType") && p.get("rptType") !== "union_migrate")) return null;
    return Object.hasOwn(REPORTS, report) ? report : null;
  } catch {
    return null;
  }
}
var probe2 = (report) => `(${readReport.toString()})(${JSON.stringify(report)}${report === "account" ? `,(${readAccountCharge.toString()})` : ""})`;
var scope14 = (s) => canonical([s.account, s.start, s.end]);
function conditions3(s, kind) {
  const excluded = /* @__PURE__ */ new Set(["offset", "pageSize", "from", "tab", "curTemplateId", ...kind === "summary" ? ["queryDomains", "searchKey", "searchValue", "orderField", "orderBy", "havingList", "bidWordTypeIn"] : ["vsType", "vsTime"]]);
  return Object.fromEntries(Object.entries(kind === "summary" ? s.summaryParams ?? s.params : s.params).filter(([k, v]) => !excluded.has(k) && v != null && v !== "" && !(Array.isArray(v) && !v.length)));
}
function reportConditions(report, s, kind) {
  const result = conditions3(s, kind);
  if (report === "site" && kind === "details" && !s.params.searchValue) result.searchKey = "strategyCampaignIdOrName";
  return result;
}
function identity12(report, s, kind) {
  return { targetKey: `alimama:${REPORTS[report].id}:${hash(scope14(s))}`, resourceKind: `alimama.${REPORTS[report].id}.${kind}`, cacheDateBucket: false, sourceIdentity: hash([scope14(s), reportConditions(report, s, kind), ...report === "real_time" ? [s.dataRevision?.[kind]] : [], kind === "summary" ? [s.metrics.map((m) => [m.code, m.name]), s.comparison, s.comparisonDates] : [s.list.columnKeys, s.list.columns]]) };
}
var conversationKey4 = (report, s) => `alimama:${REPORTS[report].id}:${hash(report === "bidword" ? [scope14(s), s.commonParams ?? {}] : [scope14(s), reportConditions(report, s, "summary"), reportConditions(report, s, "details")])}`;
var reportTable10 = (report, s, kind, rows = s.list.rows) => buildReportTable(s, kind, rows, REPORTS[report].title, labels(report, detailTab(s))[kind]);

// packages/tx/wxt/account-report/charge.ts
var CHARGE_TITLE = "\u82B1\u8D39\u6570\u636E\u6C47\u603B";
var chargeScope = (s) => s.summaryLabels.find((x) => x.startsWith("\u8425\u9500\u573A\u666F\uFF1A")) || "\u8425\u9500\u573A\u666F\uFF1A\u5168\u90E8\u8425\u9500\u573A\u666F";
function chargeIdentity(s) {
  return {
    targetKey: `alimama:account-report:${hash(scope14(s))}`,
    resourceKind: "wxt.account-report.charge",
    cacheDateBucket: false,
    sourceIdentity: hash([scope14(s), s.summaryParams?.bizCodeIn || [], s.charge?.rows.map((r) => [r.code, r.name]), s.charge?.included.map((r) => r.name)])
  };
}
var cell4 = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
function chargeMarkdown(s) {
  validate(s);
  const c = s.charge;
  if (!c?.ready) throw Error("CHARGE_NOT_READY");
  return [
    "# \u8425\u9500\u573A\u666F\u62A5\u8868 \xB7 \u82B1\u8D39\u6570\u636E\u6C47\u603B",
    "",
    `\u5E97\u94FA\uFF1A${cell4(s.shopName)}`,
    "",
    `\u6570\u636E\u5468\u671F\uFF1A${period(s)}`,
    "",
    chargeScope(s),
    "",
    `**\u8D26\u6237\u603B\u82B1\u8D39\uFF1A${c.total} \u5143**`,
    "",
    ...c.included.flatMap((r) => [`${cell4(r.name)}\uFF1A${r.value} \u5143`, ""]),
    "## \u573A\u666F\u6D88\u8017\u5360\u6BD4",
    "",
    "| \u8425\u9500\u573A\u666F | \u82B1\u8D39\uFF08\u5143\uFF09 | \u5360\u6BD4 | \u8BF4\u660E |",
    "| --- | ---: | ---: | --- |",
    ...c.rows.map((r) => `| ${cell4(r.name)} | ${r.amount} | ${r.percent} | ${cell4(r.note)} |`),
    "",
    "## \u7EDF\u8BA1\u8BF4\u660E",
    "",
    cell4(c.description),
    "",
    cell4(c.notice),
    "",
    "\u91D1\u989D\u548C\u5360\u6BD4\u4FDD\u7559\u9875\u9762\u663E\u793A\u503C\uFF1B\u5404\u9879\u56DB\u820D\u4E94\u5165\u540E\u53EF\u80FD\u5B58\u5728\u5C3E\u5DEE\u3002\u82B1\u8D39\u4E0D\u7B49\u4E8E\u6700\u7EC8\u6263\u8D39\uFF0C\u4E0D\u80FD\u636E\u6B64\u5224\u65AD\u76C8\u5229\u3002",
    ""
  ].join("\n");
}
function chargeQuestion(s) {
  return { label: "\u82B1\u8D39\u4E3B\u8981\u96C6\u4E2D\u5728\u54EA\u4E9B\u573A\u666F\uFF1F", prompt: `@${CHARGE_TITLE} \u8BF7\u5206\u6790${s.shopName}\u5728${period(s)}\u7684\u573A\u666F\u82B1\u8D39\u5206\u5E03\u3002${chargeScope(s)}\u3002

\u6309\u6587\u4EF6\u5B9E\u9645\u91D1\u989D\u548C\u5360\u6BD4\u8BF4\u660E\u82B1\u8D39\u96C6\u4E2D\u5728\u54EA\u4E9B\u573A\u666F\uFF0C\u5217\u51FA\u6570\u5B57\u4F9D\u636E\uFF0C\u4FDD\u7559\u6587\u4EF6\u4E2D\u5305\u542B\u548C\u4E0D\u5305\u542B\u7684\u8D39\u7528\u8BF4\u660E\u3002\u8FD9\u4EFD\u6570\u636E\u662F\u70B9\u51FB\u6D88\u8017\uFF0C\u4E0D\u662F\u6700\u7EC8\u6263\u8D39\uFF1B\u4E0D\u6309\u6301\u7EED\u63A8\u5E7F\u6216\u5957\u9910\u5305\u62C6\u5206\u3002\u6587\u4EF6\u6CA1\u6709\u5386\u53F2\u8D8B\u52BF\u3001\u6210\u4EA4\u6216\u5229\u6DA6\u6570\u636E\uFF0C\u4E0D\u636E\u6B64\u5224\u65AD\u6295\u653E\u6548\u679C\u3001\u76C8\u5229\u6216\u8BE5\u589E\u51CF\u9884\u7B97\u3002\u53EA\u7ED9\u4E0B\u4E00\u6B65\u6838\u67E5\u5EFA\u8BAE\uFF0C\u4E0D\u4FEE\u6539\u6295\u653E\u3002` };
}
function createChargeActions(active11) {
  const ACTION14 = "wxt.account-report.charge.export", CANCEL14 = "wxt.account-report.charge.cancel";
  const resource = (s) => {
    const key = chargeIdentity(s);
    return {
      id: `wxt:account-report:${hash(scope14(s))}:charge:${key.sourceIdentity}`,
      title: CHARGE_TITLE,
      type: "document",
      previewable: true,
      actions: [{ id: "download", type: "download", capability: ACTION14, label: "\u5BFC\u51FA", defaultState: "ready", payload: { snapshot: s }, metadata: {
        initialProgress: 8,
        blockInteraction: false,
        cancelOnDeactivate: true,
        cancelCapability: CANCEL14,
        cancelActionId: "cancel-account-charge",
        silentCancelErrorCodes: "ACTION_CANCELLED",
        runningMessage: `\u6B63\u5728\u51C6\u5907${CHARGE_TITLE}`,
        runningLabel: "\u5BFC\u51FA\u4E2D",
        doneLabel: "\u9884\u89C8",
        doneTooltip: "\u5DF2\u5BFC\u51FA\uFF0C\u70B9\u51FB\u9884\u89C8",
        errorLabel: "\u91CD\u8BD5",
        referenceOutputFromCache: true,
        cacheResourceKind: key.resourceKind,
        cacheSourceIdentity: key.sourceIdentity,
        cacheDateBucket: false,
        cacheLabel: CHARGE_TITLE
      } }],
      metadata: { cardActionId: "download", doneAction: "preview" }
    };
  };
  const run3 = async (c) => {
    const runId = `wxt-account-charge-${Date.now()}`;
    if (c.capability === CANCEL14) {
      active11.get(c.tabId)?.abort();
      return { status: "done", runId, message: "\u5BFC\u51FA\u5DF2\u505C\u6B62\u3002" };
    }
    if (active11.has(c.tabId)) return { status: "error", runId, message: "\u6B63\u5728\u6574\u7406\u62A5\u8868\uFF0C\u8BF7\u7A0D\u5019\u3002" };
    const controller = new AbortController();
    active11.set(c.tabId, controller);
    try {
      const s = c.payload.snapshot;
      validate(s);
      (0, import_plugins19.updateActionStatus)({ phase: "running", progress: 8, message: `\u6B63\u5728\u51C6\u5907${CHARGE_TITLE}` });
      const current2 = await (0, import_plugins19.evalPage)(probe2("account"));
      validate(current2);
      controller.signal.throwIfAborted();
      const key = chargeIdentity(current2);
      if (canonical(key) !== canonical(chargeIdentity(s)) || !current2.charge?.ready) throw Error("ACTION_CANCELLED");
      const cached = import_plugins19.resourceCache.get(key);
      let files = cached.phase === "ready" && cached.fileId && cached.outputPath && cached.metadata?.complete === true ? [{ path: cached.outputPath, fileId: cached.fileId }] : [];
      if (!files.length) {
        const latest = await (0, import_plugins19.evalPage)(probe2("account"));
        validate(latest);
        controller.signal.throwIfAborted();
        if (canonical(chargeIdentity(latest)) !== canonical(key) || canonical(latest.charge) !== canonical(current2.charge)) throw Error("ACTION_CANCELLED");
        (0, import_plugins19.updateActionStatus)({ phase: "running", progress: 94, message: `\u6B63\u5728\u4FDD\u5B58${CHARGE_TITLE}` });
        const saved = await import_plugins19.resourceCache.run(key, () => (0, import_plugins19.saveMarkdown)({
          path: reportDirectory(current2.shopName, "\u8425\u9500\u573A\u666F\u62A5\u8868"),
          fileName: `\u8425\u9500\u573A\u666F\u62A5\u8868_\u82B1\u8D39\u6570\u636E\u6C47\u603B_${current2.start}_${current2.end}.md`,
          markdown: chargeMarkdown(current2),
          resourceCacheMetadata: { complete: true }
        }));
        if (!saved.ok || saved.saved.length !== 1 || !saved.saved[0].fileId) throw Error("SAVE_FAILED");
        files = saved.saved;
      }
      controller.signal.throwIfAborted();
      return {
        status: "done",
        runId,
        message: "\u82B1\u8D39\u6570\u636E\u6C47\u603B\u5DF2\u4FDD\u5B58\u3002",
        count: 1,
        outputFiles: files.map((f) => f.path),
        fileIds: files.map((f) => f.fileId),
        context: { persistReferenceResult: true, referenceOutputFiles: files.map((f) => f.path), referenceMarkdown: `\u8425\u9500\u573A\u666F\u62A5\u8868 \xB7 \u82B1\u8D39\u6570\u636E\u6C47\u603B\uFF1B\u5E97\u94FA\uFF1A${current2.shopName}\uFF1B${period(current2)}\uFF1B${chargeScope(current2)}\u3002\u70B9\u51FB\u6D88\u8017\u975E\u6700\u7EC8\u6263\u8D39\uFF0C\u63A8\u5E7F\u6A21\u5F0F\u7B5B\u9009\u4E0D\u4F5C\u7528\u4E8E\u6B64\u6587\u4EF6\u3002` }
      };
    } catch (error) {
      const code = error instanceof Error ? error.message : String(error), cancelled = controller.signal.aborted || code === "ACTION_CANCELLED";
      import_plugins19.logger.debug("Wxt account charge export failed", { code });
      return { status: "error", runId, errorCode: cancelled ? "ACTION_CANCELLED" : "WXT_ACCOUNT_CHARGE_FAILED", message: cancelled ? "\u5BFC\u51FA\u5DF2\u505C\u6B62\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u6761\u4EF6\u91CD\u65B0\u64CD\u4F5C\u3002" : "\u82B1\u8D39\u6570\u636E\u6682\u672A\u5B8C\u6574\u4FDD\u5B58\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u6570\u636E\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002" };
    } finally {
      active11.delete(c.tabId);
    }
  };
  return { ACTION: ACTION14, CANCEL: CANCEL14, resource, run: run3 };
}

// packages/tx/wxt/promotion-report/actions.ts
var import_plugins20 = require("@dabi/plugins");
function createActions(report, targetTab = "keyword", active11 = /* @__PURE__ */ new Map()) {
  const config = REPORTS[report], LABELS10 = labels(report, targetTab), REPORT_PROBE = probe2(report);
  const suffix = report === "bidword" && targetTab === "store" ? ".store" : "";
  const ACTION14 = `alimama.${config.id}${suffix}.export`, CANCEL14 = `alimama.${config.id}${suffix}.cancel`;
  const identity14 = (s, kind) => identity12(report, s, kind);
  const reportTable11 = (s, kind, rows = s.list.rows) => reportTable10(report, s, kind, rows);
  const busy10 = (tab) => active11.has(tab);
  const collectDetails = (initial, io) => collectReport(initial, io, {
    identity: (s) => identity14(s, "details"),
    conditions: (s) => conditions3(s, "details"),
    label: LABELS10.details
  });
  const runAction10 = async (c) => {
    const runId = `alimama-${config.id}-${Date.now()}`;
    if (c.capability === CANCEL14) {
      active11.get(c.tabId)?.abort();
      return { status: "done", runId, message: "\u5BFC\u51FA\u5DF2\u505C\u6B62\u3002" };
    }
    if (active11.has(c.tabId)) return { status: "error", runId, message: "\u6B63\u5728\u6574\u7406\u62A5\u8868\uFF0C\u8BF7\u7A0D\u5019\u3002" };
    const controller = new AbortController(), signal = controller.signal;
    active11.set(c.tabId, controller);
    try {
      const { kind, snapshot, listSnapshot } = c.payload;
      if (c.capability !== ACTION14 || !Object.hasOwn(LABELS10, kind)) throw Error("INVALID_ACTION");
      validate(snapshot);
      (0, import_plugins20.updateActionStatus)({ phase: "running", progress: 8, message: `\u6B63\u5728\u51C6\u5907${LABELS10[kind]}` });
      const io = { read: async () => {
        signal.throwIfAborted();
        return await (0, import_plugins20.evalPage)(REPORT_PROBE);
      }, operate: async (op, target) => {
        signal.throwIfAborted();
        return await import_plugins20.browser.eval(operationScript8(op, target)) === true;
      }, wait: (ms) => pause8(ms, signal) };
      let current2 = await io.read();
      validate(current2);
      if (report === "bidword" && kind === "details") {
        if (tabScope(current2) !== tabScope(snapshot)) throw Error("ACTION_CANCELLED");
        if (detailTab(current2) !== targetTab) {
          await io.wait(5e3 + Math.floor(Math.random() * 3001));
          const before = await io.read();
          validate(before);
          if (tabScope(before) !== tabScope(snapshot)) throw Error("ACTION_CANCELLED");
          if (!await import_plugins20.browser.eval(operationScript8("tab", targetTab))) throw Error("CONTROL_UNAVAILABLE");
          let previous = "", matched = false;
          for (let n = 0; n < 60; n++) {
            signal.throwIfAborted();
            const next = await io.read();
            if (next.ready) {
              validate(next);
              if (tabScope(next) !== tabScope(snapshot)) throw Error("ACTION_CANCELLED");
              if (detailTab(next) === targetTab) {
                const fingerprint2 = canonical([next.params, next.list]);
                if (fingerprint2 === previous) {
                  current2 = next;
                  matched = true;
                  break;
                }
                previous = fingerprint2;
              }
            }
            await io.wait(500);
          }
          if (!matched) throw Error("REPORT_LOAD_TIMEOUT");
        }
        const expected = listSnapshot ?? (detailTab(snapshot) === targetTab ? snapshot : void 0);
        if (expected && canonical(identity14(current2, kind)) !== canonical(identity14(expected, kind))) throw Error("ACTION_CANCELLED");
      } else if (canonical(identity14(current2, kind)) !== canonical(identity14(snapshot, kind))) throw Error("ACTION_CANCELLED");
      const key = identity14(current2, kind);
      const cached = import_plugins20.resourceCache.get(key);
      let files = cached.phase === "ready" && cached.fileId && cached.outputPath && cached.metadata?.complete === true ? [{ path: cached.outputPath, fileId: cached.fileId }] : [];
      let rows = current2.list.rows;
      if (!files.length) {
        if (kind === "details") {
          const result = await collectDetails(current2, io);
          current2 = result.snapshot;
          rows = result.rows;
        }
        const latest = await io.read();
        validate(latest);
        if (canonical(identity14(latest, kind)) !== canonical(key)) throw Error("ACTION_CANCELLED");
        if (kind === "details" && latest.list.total !== current2.list.total) throw Error("REPORT_CHANGED");
        if (kind === "summary" && canonical([latest.metrics, latest.trend]) !== canonical([current2.metrics, current2.trend])) throw Error("REPORT_CHANGED");
        signal.throwIfAborted();
        const table3 = reportTable11(current2, kind, rows);
        (0, import_plugins20.updateActionStatus)({ phase: "running", progress: 94, message: `\u6B63\u5728\u4FDD\u5B58${LABELS10[kind]}` });
        const saved = await import_plugins20.resourceCache.run(key, () => (0, import_plugins20.saveCSV)({ path: reportDirectory(current2.shopName, config.title), tables: [table3], resourceCacheMetadata: { complete: true, records: kind === "details" ? rows.length : current2.trend.rows.length } }));
        if (!saved.ok || saved.saved.length !== 1 || !saved.saved[0].fileId) throw Error("SAVE_FAILED");
        files = saved.saved;
      }
      signal.throwIfAborted();
      return { status: "done", runId, message: `${LABELS10[kind]}\u5DF2\u4FDD\u5B58\u3002`, count: 1, collectedCount: kind === "details" ? current2.list.total : current2.trend.rows.length, outputFiles: files.map((f) => f.path), fileIds: files.map((f) => f.fileId), context: { persistReferenceResult: true, referenceOutputFiles: files.map((f) => f.path), referenceMarkdown: `${config.title} \xB7 ${LABELS10[kind]}\uFF1B\u5E97\u94FA\uFF1A${current2.shopName}\uFF1B${current2.start} \u81F3 ${current2.end}\uFF1B${(kind === "details" ? current2.labels : current2.summaryLabels).join("\uFF1B")}\u3002`, summary: `${config.title} \xB7 ${LABELS10[kind]}\uFF1B${current2.start} \u81F3 ${current2.end}\uFF1B${(kind === "details" ? current2.labels : current2.summaryLabels).join("\uFF1B")}\u3002` } };
    } catch (error) {
      const code = error instanceof Error ? error.message : String(error), cancelled = signal.aborted || code === "ACTION_CANCELLED";
      import_plugins20.logger.debug("Alimama promotion report export failed", { code });
      return { status: "error", runId, errorCode: cancelled ? "ACTION_CANCELLED" : "ALIMAMA_REPORT_EXPORT_FAILED", message: cancelled ? "\u5BFC\u51FA\u5DF2\u505C\u6B62\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u6761\u4EF6\u91CD\u65B0\u64CD\u4F5C\u3002" : code === "NO_DATA" ? "\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u6570\u636E\u3002" : "\u62A5\u8868\u6682\u672A\u5B8C\u6574\u4FDD\u5B58\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u6570\u636E\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002" };
    } finally {
      active11.delete(c.tabId);
    }
  };
  return { ACTION: ACTION14, CANCEL: CANCEL14, busy: busy10, collectDetails, runAction: runAction10 };
}

// packages/tx/wxt/account-report/prompts.ts
function accountQuestion(s, kind) {
  const summary = kind === "summary", title = summary ? "\u6570\u636E\u6C47\u603B" : "\u8425\u9500\u573A\u666F\u6570\u636E\u660E\u7EC6";
  return { label: summary ? "\u8FD9\u6BB5\u65F6\u95F4\u6574\u4F53\u6295\u653E\u6548\u679C\u5982\u4F55\uFF1F" : "\u54EA\u4E9B\u8425\u9500\u573A\u666F\u503C\u5F97\u91CD\u70B9\u5173\u6CE8\uFF1F", prompt: [
    `@${title} \u8BF7\u590D\u76D8${s.shopName}\u5728${period(s)}\u7684\u4E07\u76F8\u53F0\u6295\u653E\u6548\u679C\u3002`,
    `\u751F\u6548\u8303\u56F4\uFF1A${(summary ? s.summaryLabels : s.labels).join("\uFF1B")}\u3002\u5B9E\u9645\u5B57\u6BB5\uFF1A${(summary ? s.metrics.map((m) => m.name) : s.list.columns).join("\u3001")}\u3002`,
    summary ? "\u7528\u8D26\u6237\u6838\u5FC3\u6C47\u603B\u5224\u65AD\u6574\u4F53\u8868\u73B0\uFF0C\u7ED3\u5408\u5B9E\u9645\u65F6\u95F4\u660E\u7EC6\u548C\u6587\u4EF6\u63D0\u4F9B\u7684\u5BF9\u6BD4\u65E5\u671F\u3001\u53D8\u5316\u7387\u5206\u6790\u53D8\u5316\u3002\u4EBA\u6570\u3001\u70B9\u51FB\u7387\u3001\u6295\u5165\u4EA7\u51FA\u6BD4\u4E0D\u80FD\u6309\u65E5\u6216\u6309\u573A\u666F\u76F8\u52A0\uFF1B\u672A\u63D0\u4F9B\u5BF9\u6BD4\u65F6\u4E0D\u7F16\u9020\u6DA8\u8DCC\u3002" : "\u6309\u6587\u4EF6\u5B9E\u9645\u8425\u9500\u573A\u666F\u6BD4\u8F83\u5DF2\u9009\u7684\u70B9\u51FB\u3001\u82B1\u8D39\u3001\u6210\u4EA4\u3001\u6295\u5165\u4EA7\u51FA\u548C\u6536\u85CF\u52A0\u8D2D\u6307\u6807\uFF0C\u5217\u51FA\u5177\u4F53\u6570\u503C\u548C\u9700\u8981\u5173\u6CE8\u7684\u573A\u666F\u3002\u4E0D\u540C\u573A\u666F\u4EBA\u6570\u53EF\u80FD\u91CD\u53E0\uFF0C\u4E0D\u80FD\u76F8\u52A0\u5F53\u8D26\u6237\u603B\u4EBA\u6570\uFF1B\u8868\u5C3E\u5408\u8BA1\u4E0D\u4F5C\u4E3A\u72EC\u7ACB\u573A\u666F\u3002",
    !summary && s.list.columnKeys.includes("thedate") ? "\u4FDD\u7559\u540C\u4E00\u573A\u666F\u4E0D\u540C\u65F6\u95F4\u7684\u8BB0\u5F55\uFF0C\u5224\u65AD\u8868\u73B0\u662F\u5426\u6301\u7EED\u3002" : !summary ? "\u5F53\u524D\u6587\u4EF6\u6CA1\u6709\u65F6\u95F4\u5217\uFF0C\u53EA\u6BD4\u8F83\u6240\u9009\u5468\u671F\uFF0C\u4E0D\u63A8\u65AD\u9010\u65E5\u8868\u73B0\u3002" : "",
    "\u9875\u9762\u6548\u679C\u6570\u636E\u4E0D\u5305\u62EC\u8D85\u64AD\u5238\u3001\u8D85\u64AD\u5168\u7AD9\u63A8\u3002\u4E0D\u540C\u8425\u9500\u573A\u666F\u7684\u6295\u653E\u76EE\u6807\u548C\u5F52\u56E0\u53E3\u5F84\u53EF\u80FD\u4E0D\u540C\uFF0C\u6548\u679C\u5DEE\u5F02\u4E0D\u7B49\u4E8E\u573A\u666F\u672C\u8EAB\u9020\u6210\uFF1B\u7F3A\u5C11\u76EE\u6807\u3001\u5229\u6DA6\u548C\u9884\u7B97\u6570\u636E\u65F6\uFF0C\u4E0D\u7F16\u9020\u539F\u56E0\u6216\u76F4\u63A5\u7ED9\u51FA\u9884\u7B97\u8C03\u6574\u6BD4\u4F8B\u3002\u533A\u5206\u7F3A\u503C\u548C0\uFF0C\u8003\u8651\u6837\u672C\u91CF\uFF0C\u53EA\u7ED9\u6838\u67E5\u5EFA\u8BAE\uFF0C\u4E0D\u4FEE\u6539\u6295\u653E\u3002"
  ].filter(Boolean).join("\n\n") };
}
function accountOpening(s) {
  return [
    "\u8425\u9500\u573A\u666F\u62A5\u8868",
    `\u5E97\u94FA\uFF1A${s.shopName}`,
    `\u5468\u671F\uFF1A${period(s)}`,
    "\u8FD9\u91CC\u67E5\u770B\u4E07\u76F8\u53F0\u5404\u8425\u9500\u573A\u666F\u7684\u82B1\u8D39\u5206\u5E03\u548C\u6295\u653E\u6548\u679C\uFF0C\u5E2E\u52A9\u5224\u65AD\u82B1\u8D39\u96C6\u4E2D\u5728\u54EA\u4E9B\u573A\u666F\u3001\u54EA\u4E9B\u8868\u73B0\u503C\u5F97\u8FDB\u4E00\u6B65\u6838\u67E5\u3002",
    `\u82B1\u8D39\u8303\u56F4\uFF1A${chargeScope(s)}\uFF1B\u8D26\u6237\u603B\u82B1\u8D39\uFF1A${s.charge?.total} \u5143\u3002\u82B1\u8D39\u533A\u4E0D\u652F\u6301\u6301\u7EED\u63A8\u5E7F\u3001\u5957\u9910\u5305\u7B5B\u9009\uFF0C\u70B9\u51FB\u6D88\u8017\u4E0D\u7B49\u4E8E\u6700\u7EC8\u6263\u8D39\u3002`,
    `\u6548\u679C\u53E3\u5F84\uFF1A${s.summaryLabels.join("\uFF1B")}\u3002\u4E0D\u5305\u62EC\u8D85\u64AD\u5238\u3001\u8D85\u64AD\u5168\u7AD9\u63A8\u3002`,
    ...s.metrics.filter((m) => ["click", "alipayInshopAmt", "roi"].includes(m.code)).map((m) => `${m.name}\uFF1A${m.value || "\u2014"}`),
    `\u660E\u7EC6\u8303\u56F4\uFF1A${s.labels.join("\uFF1B")}`,
    "\u7528 **`@\u82B1\u8D39\u6570\u636E\u6C47\u603B`** \u770B\u573A\u666F\u6D88\u8017\u5206\u5E03\uFF0C\u7528 **`@\u6570\u636E\u6C47\u603B`** \u770B\u6574\u4F53\u6548\u679C\u548C\u65F6\u95F4\u53D8\u5316\uFF0C\u7528 **`@\u8425\u9500\u573A\u666F\u6570\u636E\u660E\u7EC6`** \u5BF9\u7167\u5404\u573A\u666F\u8868\u73B0\u3002\u82B1\u8D39\u4E0E\u6548\u679C\u6309\u5404\u81EA\u751F\u6548\u8303\u56F4\u5206\u6790\u3002"
  ].join("\n\n");
}

// packages/tx/wxt/expanded-report/prompts.ts
function expandedQuestion(report, s, kind, tab) {
  if (report === "bidword" && kind === "details" && tab === "store") return { label: "\u54EA\u4E9B\u5E97\u94FA\u76F4\u8FBE\u8BCD\u5305\u503C\u5F97\u5173\u6CE8\uFF1F", prompt: [`@\u5E97\u94FA\u76F4\u8FBE\u6570\u636E\u660E\u7EC6 \u8BF7\u590D\u76D8${s.shopName}\u5728${period(s)}\u7684\u5E97\u94FA\u76F4\u8FBE\u6295\u653E\u6548\u679C\u3002`, s.detailTab === "store" ? `\u751F\u6548\u8303\u56F4\uFF1A${s.labels.join("\uFF1B")}\u3002\u5B9E\u9645\u5B57\u6BB5\uFF1A${s.list.columns.join("\u3001")}\u3002` : "\u4EE5\u6587\u4EF6\u4E2D\u5B9E\u9645\u751F\u6548\u7684\u7B5B\u9009\u3001\u7EF4\u5EA6\u548C\u6307\u6807\u4E3A\u51C6\u3002", "\u6309\u8BCD\u5305ID\u53CA\u5DF2\u9009\u8BA1\u5212\u3001\u65F6\u95F4\u533A\u5206\u8BB0\u5F55\uFF0C\u540C\u4E00\u8BCD\u5305\u5728\u4E0D\u540C\u8BA1\u5212\u6216\u65E5\u671F\u4E0D\u80FD\u5408\u5E76\u3002\u6BD4\u8F83\u66DD\u5149\u3001\u70B9\u51FB\u3001\u82B1\u8D39\u3001\u6210\u4EA4\u548C\u6536\u85CF\u52A0\u8D2D\u4E2D\u7684\u5DF2\u9009\u6307\u6807\uFF0C\u5217\u51FA\u5177\u4F53\u4F9D\u636E\uFF1B\u672A\u9009\u6307\u6807\u4E0D\u5206\u6790\u3002", "\u8FD9\u662F\u5E97\u94FA\u76F4\u8FBE\u8BCD\u5305\u7684\u6295\u653E\u6570\u636E\uFF0C\u4E0D\u662F\u5168\u5E97\u81EA\u7136\u641C\u7D22\u3001\u5B9E\u9645\u641C\u7D22\u8BCD\u6216\u5546\u54C1\u603B\u9500\u91CF\u3002\u6CA1\u6709\u8BA1\u5212\u6216\u65F6\u95F4\u5217\u5C31\u4E0D\u63A8\u65AD\u76F8\u5E94\u5DEE\u5F02\uFF1B\u4E0D\u7F16\u9020\u51FA\u4EF7\u3001\u5229\u6DA6\u6216\u539F\u56E0\u3002\u533A\u5206\u7F3A\u503C\u548C0\uFF0C\u8003\u8651\u6837\u672C\u91CF\uFF0C\u53EA\u7ED9\u6838\u67E5\u5EFA\u8BAE\uFF0C\u4E0D\u81EA\u52A8\u4FEE\u6539\u6295\u653E\u3002"].join("\n\n") };
  if (report === "bidword" && kind === "details" && tab === "keyword" && s.detailTab === "store") return { label: "\u54EA\u4E9B\u5173\u952E\u8BCD\u6216\u8BCD\u5305\u503C\u5F97\u5173\u6CE8\uFF1F", prompt: `@\u5173\u952E\u8BCD\u6570\u636E\u660E\u7EC6 \u8BF7\u590D\u76D8${s.shopName}\u5728${period(s)}\u7684\u5173\u952E\u8BCD\u63A8\u5E7F\u6548\u679C\u3002\u4EE5\u6587\u4EF6\u5B9E\u9645\u7B5B\u9009\u3001\u6307\u6807\u53CA\u5DF2\u9009\u7EF4\u5EA6\u4E3A\u51C6\uFF0C\u533A\u5206\u5173\u952E\u8BCD\u548C\u4E0D\u540C\u7C7B\u522B\u8BCD\u5305\uFF0C\u4FDD\u7559\u6240\u5C5E\u8BA1\u5212\u3001\u5355\u5143\u53CA\u65E5\u671F\u7684\u5DEE\u5F02\u3002\u5217\u51FA\u6709\u6570\u5B57\u4F9D\u636E\u7684\u5173\u6CE8\u8BB0\u5F55\uFF0C\u7F3A\u503C\u4E0D\u5F530\uFF1B\u8FD9\u4E0D\u662F\u7528\u6237\u5B9E\u9645\u641C\u7D22\u8BCD\u62A5\u544A\uFF0C\u4E0D\u7F16\u9020\u539F\u56E0\uFF0C\u4E0D\u81EA\u52A8\u4FEE\u6539\u6295\u653E\u3002` };
  if (report === "creative") return creativeQuestion(s, kind);
  if (report === "area") return areaQuestion(s, kind);
  if (report === "real_time") return realtimeQuestion(s, kind);
  if (report === "adgroup") return adgroupQuestion(s, kind);
  const summary = kind === "summary", fields = new Map(summary ? s.metrics.map((m) => [m.code, m.name]) : s.list.columnKeys.map((k, i) => [k, s.list.columns[i]]));
  const names = (keys) => keys.filter((k) => fields.has(k)).map((k) => fields.get(k)).join("\u3001");
  const parts = [`@${labels(report)[kind]} \u8BF7\u590D\u76D8${s.shopName}\u5728${period(s)}\u7684${summary ? "\u5173\u952E\u8BCD\u62A5\u8868\u6574\u4F53\u6295\u653E" : "\u5173\u952E\u8BCD\u63A8\u5E7F"}\u8868\u73B0\u3002`, `\u751F\u6548\u8303\u56F4\uFF1A${(summary ? s.summaryLabels : s.labels).join("\uFF1B")}\u3002`, ...[
    [names(["adPv", "click", "ctr"]), "\u89C2\u5BDF\u66DD\u5149\u5230\u70B9\u51FB\u7684\u8868\u73B0"],
    [names(["charge", "ecpc"]), "\u5206\u6790\u82B1\u8D39\u548C\u70B9\u51FB\u6210\u672C"],
    [names(["alipayInshopAmt", "alipayInshopNum", "cvr", "roi"]), "\u5206\u6790\u6210\u4EA4\u4E0E\u6295\u5165\u4EA7\u51FA"],
    [names(["avgRank"]), "\u8F85\u52A9\u89C2\u5BDF\u5C55\u73B0\u4F4D\u7F6E\uFF0C\u4E0D\u80FD\u4EC5\u51ED\u6392\u540D\u8BA4\u5B9A\u5173\u952E\u8BCD\u4F18\u52A3"]
  ].filter(([n]) => n).map(([n, t]) => `\u7ED3\u5408${n}${t}\u3002`)];
  if (summary) parts.push("\u7528\u6838\u5FC3\u6C47\u603B\u5224\u65AD\u6574\u4F53\u6548\u679C\uFF0C\u4E0D\u628A\u6BCF\u65E5\u6BD4\u7387\u6216\u4EBA\u6570\u76F8\u52A0\uFF1B\u6C47\u603B\u4E0E\u4E0B\u65B9\u660E\u7EC6\u7684\u8425\u9500\u573A\u666F\u53EF\u80FD\u4E0D\u540C\uFF0C\u4E0D\u628A\u4E24\u8005\u5F3A\u884C\u5BF9\u9F50\u3002", s.comparison ? `\u7ED3\u5408\u5B9E\u9645\u65F6\u95F4\u660E\u7EC6\u548C\u5BF9\u6BD4\u671F\uFF08${s.comparisonDates.join(" \u81F3 ")}\uFF09\u53CA\u9875\u9762\u53D8\u5316\u7387\u5206\u6790\u6CE2\u52A8\u3002` : "\u6309\u6587\u4EF6\u5B9E\u9645\u65F6\u95F4\u7C92\u5EA6\u5206\u6790\u53D8\u5316\uFF0C\u4E0D\u7F16\u9020\u5BF9\u6BD4\u671F\u3002");
  else parts.push("\u533A\u5206\u5173\u952E\u8BCD\u548C\u5173\u952E\u8BCD\u5305\uFF0C\u6309\u5B9E\u9645ID\u53CA\u5DF2\u9009\u8BA1\u5212\u3001\u5355\u5143\u533A\u5206\u6295\u653E\u8BB0\u5F55\uFF0C\u4E0D\u5408\u5E76\u540C\u540D\u8BCD\u3002\u6BD4\u8F83\u503C\u5F97\u5173\u6CE8\u7684\u8BCD\u548C\u82B1\u8D39\u6548\u679C\uFF0C\u5217\u51FA\u5177\u4F53\u8BB0\u5F55\u4E0E\u6570\u503C\u3002", fields.has("campaignId") ? `\u5148\u5728\u76F8\u540C\u8BA1\u5212${fields.has("adgroupId") ? "\u3001\u5355\u5143" : ""}\u8303\u56F4\u6BD4\u8F83\uFF0C\u518D\u8BF4\u660E\u8DE8\u8BA1\u5212\u5DEE\u5F02\uFF1B\u4E0D\u540C\u6295\u653E\u73AF\u5883\u4E0B\u7684\u7ED3\u679C\u4E0D\u80FD\u53EA\u5F52\u56E0\u4E8E\u8BCD\u672C\u8EAB\u3002` : "\u53EA\u6BD4\u8F83\u5F53\u524D\u805A\u5408\u8303\u56F4\uFF1B\u7F3A\u5C11\u8BA1\u5212\u6216\u5355\u5143\u5217\u65F6\uFF0C\u4E0D\u63A8\u65AD\u5B83\u4EEC\u7684\u5DEE\u5F02\u3002", fields.has("thedate") ? "\u4FDD\u7559\u4E0D\u540C\u65F6\u95F4\u7684\u8BB0\u5F55\uFF0C\u89C2\u5BDF\u8868\u73B0\u662F\u5426\u6301\u7EED\u3002" : "\u6587\u4EF6\u6CA1\u6709\u65F6\u95F4\u5217\uFF0C\u4E0D\u63A8\u65AD\u6BCF\u65E5\u8868\u73B0\u3002");
  parts.push("\u8FD9\u91CC\u662F\u6295\u653E\u5173\u952E\u8BCD/\u8BCD\u5305\u62A5\u8868\uFF0C\u4E0D\u662F\u7528\u6237\u5B9E\u9645\u641C\u7D22\u8BCD\u62A5\u544A\uFF1B\u6CA1\u6709\u641C\u7D22\u8BCD\u3001\u5339\u914D\u65B9\u5F0F\u6216\u51FA\u4EF7\u8BC1\u636E\u65F6\uFF0C\u4E0D\u7F16\u9020\u8FD9\u4E9B\u539F\u56E0\u3002\u53EA\u7528\u5DF2\u9009\u6307\u6807\uFF0C\u533A\u5206\u7F3A\u503C\u548C0\uFF0C\u8003\u8651\u6837\u672C\u91CF\u3002\u7ED9\u51FA\u4E0B\u4E00\u6B65\u6838\u67E5\u5EFA\u8BAE\uFF0C\u4E0D\u81EA\u52A8\u8C03\u6574\u6295\u653E\u3002");
  return { label: summary ? "\u5173\u952E\u8BCD\u62A5\u8868\u6574\u4F53\u8868\u73B0\u5982\u4F55\uFF1F" : "\u54EA\u4E9B\u5173\u952E\u8BCD\u6216\u8BCD\u5305\u503C\u5F97\u5173\u6CE8\uFF1F", prompt: parts.join("\n\n") };
}
function expandedOpening(report, s) {
  const c = REPORTS[report];
  return [c.title, `\u5E97\u94FA\uFF1A${s.shopName}`, `\u5468\u671F\uFF1A${period(s)}`, report === "creative" ? "\u8FD9\u91CC\u590D\u76D8\u5E7F\u544A\u521B\u610F\u7684\u6295\u653E\u8868\u73B0\uFF0C\u7ED3\u5408\u63A8\u5E7F\u4E3B\u4F53\u3001\u6240\u5C5E\u8BA1\u5212\u548C\u5DF2\u9009\u65F6\u95F4\u5B9A\u4F4D\u5DEE\u5F02\u3002" : report === "area" ? "\u8FD9\u91CC\u6309\u5730\u57DF\u590D\u76D8\u5E7F\u544A\u6295\u653E\u6548\u679C\uFF0C\u6BD4\u8F83\u5B9E\u9645\u7701\u4EFD\u3001\u57CE\u5E02\u53CA\u5DF2\u9009\u8BA1\u5212\u548C\u65F6\u95F4\u3002" : report === "real_time" ? "\u8FD9\u91CC\u67E5\u770B\u5F53\u524D\u5B9E\u65F6\u6295\u653E\u5FEB\u7167\uFF0C\u6570\u636E\u53EF\u80FD\u5EF6\u8FDF1\uFF5E2\u5C0F\u65F6\uFF1B\u9875\u9762\u8BF4\u660E\u4E0D\u5305\u542B\u8D27\u54C1\u5168\u7AD9\u63A8\u5E7F\u3001\u8D85\u64AD\u5238\u548C\u8D85\u64AD\u5168\u7AD9\u63A8\u3002" : report === "adgroup" ? "\u8FD9\u91CC\u7528\u4E8E\u590D\u76D8\u63A8\u5E7F\u5355\u5143\u7684\u6295\u653E\u8868\u73B0\uFF0C\u7ED3\u5408\u6240\u5C5E\u8BA1\u5212\u548C\u63A8\u5E7F\u4E3B\u4F53\u5B9A\u4F4D\u5DEE\u5F02\u3002" : `\u8FD9\u91CC\u5206\u522B\u590D\u76D8\u5173\u952E\u8BCD\u63A8\u5E7F\u548C\u5E97\u94FA\u76F4\u8FBE\u3002\u5F53\u524D\u660E\u7EC6\uFF1A${labels("bidword", s.detailTab).details}\uFF1B\u4E0D\u540C\u573A\u666F\u7684\u8BCD\u5305\u4E0D\u80FD\u6DF7\u4F5C\u540C\u4E00\u4EFD\u660E\u7EC6\u3002`, `\u6C47\u603B\u53E3\u5F84\uFF1A${s.summaryLabels.join("\uFF1B")}`, ...s.metrics.filter((m) => ["click", "charge", "alipayInshopAmt", "roi"].includes(m.code)).map((m) => `${m.name}\uFF1A${m.value || "\u2014"}`), `\u660E\u7EC6\u8303\u56F4\uFF1A${s.labels.join("\uFF1B")}`, report === "bidword" ? "\u7528 **`@\u6570\u636E\u6C47\u603B`** \u770B\u4E0A\u65B9\u6574\u4F53\u548C\u65F6\u95F4\u53D8\u5316\uFF0C\u7528 **`@\u5173\u952E\u8BCD\u6570\u636E\u660E\u7EC6`** \u5206\u6790\u5173\u952E\u8BCD\u63A8\u5E7F\uFF0C\u7528 **`@\u5E97\u94FA\u76F4\u8FBE\u6570\u636E\u660E\u7EC6`** \u5206\u6790\u5E97\u94FA\u76F4\u8FBE\uFF1B\u4E24\u4EFD\u660E\u7EC6\u5404\u81EA\u6309\u5B9E\u9645\u751F\u6548\u6761\u4EF6\u5BFC\u51FA\u3002" : s.list.total ? `\u7528 **\`@\u6570\u636E\u6C47\u603B\`** \u770B\u6574\u4F53\u548C\u65F6\u95F4\u53D8\u5316\uFF0C\u7528 **\`@${c.details}\`** \u6BD4\u8F83\u5F53\u524D\u7B5B\u9009\u4E0B\u7684\u6295\u653E\u8BB0\u5F55\u3002` : `\u5F53\u524D\u7B5B\u9009\u6CA1\u6709\u660E\u7EC6\uFF0C\u53EF\u7528 **\`@\u6570\u636E\u6C47\u603B\`** \u5206\u6790\u4E0A\u65B9\u8303\u56F4\u3002`].join("\n\n");
}
function adgroupQuestion(s, kind) {
  const summary = kind === "summary", fields = summary ? s.metrics.map((m) => m.name) : s.list.columns;
  return { label: summary ? "\u5355\u5143\u6295\u653E\u6574\u4F53\u6548\u679C\u5982\u4F55\uFF1F" : "\u54EA\u4E9B\u5355\u5143\u9700\u8981\u91CD\u70B9\u5173\u6CE8\uFF1F", prompt: [`@${labels("adgroup")[kind]} \u8BF7\u590D\u76D8${s.shopName}\u5728${period(s)}\u7684\u5355\u5143\u6295\u653E\u6548\u679C\u3002`, `\u751F\u6548\u8303\u56F4\uFF1A${(summary ? s.summaryLabels : s.labels).join("\uFF1B")}\u3002\u5B9E\u9645\u5B57\u6BB5\uFF1A${fields.join("\u3001")}\u3002`, summary ? "\u4EE5\u6743\u5A01\u6838\u5FC3\u6C47\u603B\u5224\u65AD\u6574\u4F53\u6548\u679C\uFF0C\u6309\u5B9E\u9645\u65F6\u95F4\u5E8F\u5217\u548C\u5B58\u5728\u7684\u5BF9\u6BD4\u671F\u627E\u51FA\u53D8\u5316\uFF1B\u4E0D\u76F8\u52A0\u6BD4\u7387\u4EE3\u66FF\u6C47\u603B\u3002" : "\u533A\u5206\u6240\u5C5E\u8BA1\u5212\u3001\u5355\u5143ID\u548C\u63A8\u5E7F\u4E3B\u4F53\uFF0C\u5148\u6BD4\u8F83\u540C\u8BA1\u5212\u4E2D\u7684\u5355\u5143\u8868\u73B0\uFF0C\u518D\u8BF4\u660E\u8DE8\u8BA1\u5212\u5DEE\u5F02\u3002\u6309\u5DF2\u9009\u70B9\u51FB\u3001\u6210\u672C\u3001\u6210\u4EA4\u3001\u6536\u85CF\u52A0\u8D2D\u6307\u6807\u5217\u51FA\u503C\u5F97\u5173\u6CE8\u7684\u5355\u5143\u53CA\u6570\u503C\uFF1B\u672A\u9009\u6307\u6807\u4E0D\u5206\u6790\u3002", summary ? "\u6C47\u603B\u8303\u56F4\u4E0E\u660E\u7EC6\u8303\u56F4\u5206\u522B\u7406\u89E3\u3002" : s.list.columnKeys.includes("thedate") ? "\u89C2\u5BDF\u540C\u4E00\u5355\u5143\u5728\u4E0D\u540C\u65E5\u671F\u7684\u8868\u73B0\uFF0C\u4E0D\u5408\u5E76\u8DE8\u65E5\u8BB0\u5F55\u3002" : "\u6CA1\u6709\u660E\u7EC6\u65F6\u95F4\u5217\uFF0C\u4E0D\u63A8\u65AD\u5355\u5143\u6BCF\u65E5\u8868\u73B0\u3002", "\u8BE5\u9875\u53CD\u6620\u6295\u653E\u5355\u5143\uFF0C\u4E0D\u662F\u5546\u54C1\u603B\u9500\u91CF\u6216\u5173\u952E\u8BCD\u660E\u7EC6\uFF1B\u6CA1\u6709\u51FA\u4EF7\u3001\u5B9A\u5411\u3001\u5E93\u5B58\u6216\u5229\u6DA6\u6570\u636E\u65F6\u4E0D\u7F16\u9020\u539F\u56E0\u3002\u8003\u8651\u6837\u672C\u91CF\uFF0C\u533A\u5206\u7F3A\u503C\u4E0E0\uFF0C\u53EA\u7ED9\u6838\u67E5\u5EFA\u8BAE\uFF0C\u4E0D\u81EA\u52A8\u6539\u6295\u653E\u3002"].join("\n\n") };
}
function realtimeQuestion(s, kind) {
  const summary = kind === "summary", names = summary ? s.metrics.map((m) => m.name) : s.list.columns;
  return { label: summary ? "\u4ECA\u5929\u5B9E\u65F6\u6295\u653E\u8D70\u52BF\u600E\u6837\uFF1F" : "\u5B9E\u65F6\u660E\u7EC6\u6709\u54EA\u4E9B\u53D8\u5316\u503C\u5F97\u5173\u6CE8\uFF1F", prompt: [`@${labels("real_time")[kind]} \u8BF7\u5206\u6790${s.shopName}\u5728${period(s)}\u7684\u5B9E\u65F6\u6295\u653E\u5FEB\u7167\u3002`, `\u751F\u6548\u8303\u56F4\uFF1A${(summary ? s.summaryLabels : s.labels).join("\uFF1B")}\u3002\u5B9E\u9645\u5B57\u6BB5\uFF1A${names.join("\u3001")}\u3002`, "\u9875\u9762\u63D0\u793A\u6570\u636E\u53EF\u80FD\u5EF6\u8FDF1\uFF5E2\u5C0F\u65F6\uFF0C\u4E0D\u5305\u542B\u8D27\u54C1\u5168\u7AD9\u63A8\u5E7F\u3001\u8D85\u64AD\u5238\u548C\u8D85\u64AD\u5168\u7AD9\u63A8\uFF1B\u4E0D\u80FD\u5F53\u6210\u5168\u5E97\u5B8C\u6574\u7ECF\u8425\u6570\u636E\u6216\u4ECA\u65E5\u6700\u7EC8\u7ED3\u679C\u3002", summary ? "\u4EE5\u6838\u5FC3\u6C47\u603B\u4E3A\u51C6\uFF0C\u6309\u5DF2\u6709\u5C0F\u65F6\u6570\u636E\u5206\u6790\u8D70\u52BF\uFF1B\u5C1A\u672A\u6709\u6570\u636E\u7684\u65F6\u6BB5\u7559\u7A7A\uFF0C\u4E0D\u5F53\u4F5C\u6295\u653E\u5F52\u96F6\u3002\u5BF9\u6BD4\u6309\u6587\u4EF6\u771F\u5B9E\u65E5\u671F\u548C\u5DF2\u6709\u53D8\u5316\u7387\uFF0C\u4E0D\u80FD\u62FF\u672A\u7ED3\u675F\u7684\u4ECA\u5929\u4E0E\u5B8C\u6574\u6628\u65E5\u76F4\u63A5\u5224\u65AD\u6DA8\u8DCC\u3002" : "\u6309\u6587\u4EF6\u5B9E\u9645\u8425\u9500\u573A\u666F\u3001\u8BA1\u5212\u548C\u65F6\u95F4\u7EF4\u5EA6\u6BD4\u8F83\u6295\u653E\u8868\u73B0\uFF0C\u4E0D\u7F16\u9020\u672A\u542F\u7528\u7684\u7EF4\u5EA6\u3002\u5217\u51FA\u6709\u6570\u5B57\u4F9D\u636E\u7684\u5F02\u5E38\u548C\u9700\u8981\u7EE7\u7EED\u89C2\u5BDF\u7684\u8BB0\u5F55\uFF0C\u8BF4\u660E\u5C0F\u6837\u672C\u548C\u5F52\u56E0\u5EF6\u8FDF\u7684\u5F71\u54CD\u3002", "\u53EA\u4F7F\u7528\u5DF2\u9009\u6307\u6807\uFF0C\u533A\u52060\u4E0E\u7F3A\u503C\uFF0C\u4E0D\u63A8\u7B97\u5168\u5929\u7ED3\u679C\uFF0C\u4E0D\u81EA\u52A8\u8C03\u6574\u9884\u7B97\u6216\u6295\u653E\u3002"].join("\n\n") };
}
function areaQuestion(s, kind) {
  const summary = kind === "summary", names = summary ? s.metrics.map((m) => m.name) : s.list.columns;
  return { label: summary ? "\u5F53\u524D\u5730\u57DF\u8303\u56F4\u6574\u4F53\u6548\u679C\u5982\u4F55\uFF1F" : "\u54EA\u4E9B\u5730\u57DF\u7684\u6295\u653E\u8868\u73B0\u503C\u5F97\u5173\u6CE8\uFF1F", prompt: [`@${labels("area")[kind]} \u8BF7\u5206\u6790${s.shopName}\u5728${period(s)}\u7684\u5730\u57DF\u6295\u653E\u8868\u73B0\u3002`, `\u751F\u6548\u8303\u56F4\uFF1A${(summary ? s.summaryLabels : s.labels).join("\uFF1B")}\u3002\u5B9E\u9645\u5B57\u6BB5\uFF1A${names.join("\u3001")}\u3002`, summary ? "\u6574\u4F53\u7ED3\u8BBA\u4EE5\u6743\u5A01\u6C47\u603B\u4E3A\u51C6\uFF0C\u7ED3\u5408\u5B9E\u9645\u65F6\u95F4\u660E\u7EC6\u548C\u5B58\u5728\u7684\u5BF9\u6BD4\u671F\u89E3\u91CA\u53D8\u5316\uFF0C\u4E0D\u76F8\u52A0\u6BD4\u7387\u6216\u4EBA\u6570\u3002" : "\u6309\u6587\u4EF6\u5B9E\u9645\u7701\u4EFD\u3001\u57CE\u5E02\u53CA\u5DF2\u9009\u8BA1\u5212\u3001\u65F6\u95F4\u533A\u5206\u8BB0\u5F55\uFF0C\u6BD4\u8F83\u66DD\u5149\u70B9\u51FB\u3001\u82B1\u8D39\u3001\u6210\u4EA4\u4E0E\u6536\u85CF\u52A0\u8D2D\u4E2D\u7684\u5DF2\u9009\u6307\u6807\uFF0C\u5217\u51FA\u503C\u5F97\u5173\u6CE8\u7684\u5730\u533A\u53CA\u5177\u4F53\u6570\u503C\uFF1B\u6CA1\u6709\u57CE\u5E02\u6216\u65F6\u95F4\u5217\u5C31\u4E0D\u63A8\u65AD\u8BE5\u5C42\u7EA7\u3002", "\u8003\u8651\u70B9\u51FB\u548C\u6210\u4EA4\u6837\u672C\u91CF\u53CA\u4E0D\u540C\u8BA1\u5212\u7684\u6295\u653E\u5DEE\u5F02\uFF0C\u5730\u57DF\u76F8\u5173\u6027\u4E0D\u80FD\u5F53\u4F5C\u56E0\u679C\uFF1B\u8FD9\u662F\u5E7F\u544A\u62A5\u8868\uFF0C\u4E0D\u662F\u5730\u533A\u5168\u90E8\u6D88\u8D39\u9700\u6C42\u3001\u6536\u8D27\u5730\u5740\u6216\u7269\u6D41\u8868\u73B0\u3002\u7F3A\u503C\u4E0D\u5F53\u96F6\uFF0C\u53EA\u7ED9\u6838\u67E5\u548C\u4F18\u5316\u5EFA\u8BAE\uFF0C\u4E0D\u81EA\u52A8\u589E\u51CF\u5730\u533A\u6295\u653E\u3002"].join("\n\n") };
}
function creativeQuestion(s, kind) {
  const summary = kind === "summary", names = summary ? s.metrics.map((m) => m.name) : s.list.columns;
  return { label: summary ? "\u521B\u610F\u6295\u653E\u6574\u4F53\u6548\u679C\u5982\u4F55\uFF1F" : "\u54EA\u4E9B\u521B\u610F\u503C\u5F97\u8FDB\u4E00\u6B65\u5BF9\u7167\uFF1F", prompt: [`@${labels("creative")[kind]} \u8BF7\u590D\u76D8${s.shopName}\u5728${period(s)}\u7684\u521B\u610F\u6295\u653E\u6548\u679C\u3002`, `\u751F\u6548\u8303\u56F4\uFF1A${(summary ? s.summaryLabels : s.labels).join("\uFF1B")}\u3002\u5B9E\u9645\u5B57\u6BB5\uFF1A${names.join("\u3001")}\u3002`, summary ? "\u4EE5\u6838\u5FC3\u6C47\u603B\u4E3A\u51C6\uFF0C\u7ED3\u5408\u5B9E\u9645\u65F6\u95F4\u5E8F\u5217\u548C\u5B58\u5728\u7684\u5BF9\u6BD4\u671F\u89C2\u5BDF\u53D8\u5316\uFF0C\u4E0D\u76F8\u52A0\u6BD4\u7387\u6216\u4EBA\u6570\u4EE3\u66FF\u6C47\u603B\u3002" : "\u6309\u521B\u610FID\u533A\u5206\u540C\u540D\u521B\u610F\uFF0C\u7ED3\u5408\u5DF2\u9009\u4E3B\u4F53\u3001\u8BA1\u5212\u548C\u65F6\u95F4\u6BD4\u8F83\u8868\u73B0\uFF0C\u4F18\u5148\u6BD4\u8F83\u76F8\u540C\u6295\u653E\u73AF\u5883\u4E2D\u7684\u521B\u610F\u3002\u4EC5\u5206\u6790\u5DF2\u9009\u66DD\u5149\u3001\u70B9\u51FB\u3001\u82B1\u8D39\u3001\u6210\u4EA4\u548C\u6536\u85CF\u52A0\u8D2D\u6307\u6807\uFF0C\u5217\u51FA\u5173\u6CE8\u8BB0\u5F55\u4E0E\u5177\u4F53\u6570\u503C\u3002", "\u8FD9\u4EFD\u6587\u4EF6\u662F\u521B\u610F\u6295\u653E\u6570\u636E\uFF0C\u5C55\u5F00\u7684\u7D20\u6750\u8BE6\u60C5\u4E0D\u4F5C\u4E3A\u989D\u5916\u521B\u610F\u91CD\u590D\u8BA1\u6570\u3002\u6CA1\u6709\u56FE\u7247\u3001\u89C6\u9891\u3001\u6587\u6848\u6216\u64AD\u653E\u5B8C\u64AD\u8BC1\u636E\u65F6\uFF0C\u4E0D\u8BC4\u4EF7\u753B\u9762\u3001\u811A\u672C\u3001\u7D20\u6750\u8D28\u91CF\u6216\u7F16\u9020\u539F\u56E0\uFF1B\u8868\u73B0\u5DEE\u5F02\u4E0D\u7B49\u4E8E\u7D20\u6750\u672C\u8EAB\u9020\u6210\u3002\u8003\u8651\u6837\u672C\u91CF\u548C\u5F52\u56E0\u53E3\u5F84\uFF0C\u7F3A\u503C\u4E0D\u5F53\u96F6\uFF0C\u7ED9\u51FA\u9700\u8FDB\u4E00\u6B65\u6838\u67E5\u7684\u5EFA\u8BAE\uFF0C\u4E0D\u81EA\u52A8\u6539\u521B\u610F\u6216\u6295\u653E\u3002"].join("\n\n") };
}

// packages/tx/wxt/promotion-report/prompts.ts
function analysisQuestion2(report, s, kind, tab) {
  if (isSceneReport(report)) return sceneQuestion(report, s, kind);
  if (report === "account") return accountQuestion(s, kind);
  if (report === "bidword" || report === "adgroup" || report === "real_time" || report === "area" || report === "creative") return expandedQuestion(report, s, kind, tab);
  const c = REPORTS[report], summary = kind === "summary", content = report === "other_promotion";
  const fields = new Map(summary ? s.metrics.map((m) => [m.code, m.name]) : s.list.columnKeys.map((key, i) => [key, s.list.columns[i]]));
  const names = (codes) => codes.filter((k) => fields.has(k)).map((k) => fields.get(k)).join("\u3001");
  const traffic = names(["adPv", "click", "ctr"]), cost = names(["charge", "ecpc"]), trade = names(["alipayInshopAmt", "alipayInshopNum", "cvr", "roi"]), interest = names(["cartInshopNum", "cartRate", "cartCost", "itemColInshopNum", "shopColDirNum", "colNum", "itemColInshopCost"]);
  const focus = [traffic && `\u7528${traffic}\u89C2\u5BDF\u6D41\u91CF\u8868\u73B0`, cost && `\u7528${cost}\u5206\u6790\u6295\u653E\u82B1\u8D39`, trade && `\u7528${trade}\u5206\u6790\u6210\u4EA4\u8868\u73B0`, interest && `\u7528${interest}\u8865\u5145\u89C2\u5BDF${content ? "\u52A0\u8D2D" : "\u6536\u85CF\u52A0\u8D2D"}\u8868\u73B0\uFF0C\u4E0D\u5C06\u8FD9\u4E9B\u884C\u4E3A\u5F53\u4F5C\u6210\u4EA4`].filter(Boolean);
  const parts = [`@${labels(report)[kind]} \u8BF7\u5E2E\u6211\u590D\u76D8\u4E07\u76F8\u53F0\u7684${report === "site" ? "\u8D27\u54C1\u5168\u7AD9\u63A8\u5E7F" : c.entity + "\u63A8\u5E7F"}\u6548\u679C\u3002\u5E97\u94FA\uFF1A${s.shopName}\uFF1B\u6570\u636E\u5468\u671F\uFF1A${period(s)}\u3002`];
  const selected = summary ? s.summaryLabels : s.labels;
  if (selected.length) parts.push(`\u672C\u62A5\u8868\u751F\u6548\u53E3\u5F84\uFF1A${selected.join("\uFF1B")}\u3002`);
  if (focus.length) parts.push(focus.join("\uFF1B") + "\u3002");
  if (summary) {
    parts.push("\u6574\u4F53\u7ED3\u8BBA\u4EE5\u6587\u4EF6\u6838\u5FC3\u6C47\u603B\u4E3A\u51C6\uFF0C\u4E0D\u76F8\u52A0\u6BCF\u65E5\u6BD4\u7387\u6216\u4EBA\u6570\u4EE3\u66FF\u6C47\u603B\uFF1B\u4E0B\u9762\u7684\u540D\u79F0/ID\u641C\u7D22\u3001\u660E\u7EC6\u7B5B\u9009\u548C\u7EF4\u5EA6\u4E0D\u6539\u53D8\u8FD9\u4EFD\u6C47\u603B\u3002");
    if (s.trend.rows.length > 1) parts.push("\u6309\u6587\u4EF6\u5B9E\u9645\u65F6\u95F4\u7C92\u5EA6\u627E\u51FA\u53D8\u5316\u660E\u663E\u7684\u65F6\u95F4\u6BB5\uFF0C\u5217\u51FA\u5177\u4F53\u6307\u6807\u548C\u6570\u503C\u3002");
    if (s.comparison) parts.push(`\u5BF9\u7167\u672C\u671F\u3001\u5BF9\u6BD4\u671F\uFF08${s.comparisonDates.join(" \u81F3 ")}\uFF09\u53CA\u5DF2\u6709\u53D8\u5316\u7387\uFF0C\u8BF4\u660E\u4E3B\u8981\u53D8\u5316\u3002`);
  } else {
    parts.push(`\u6BD4\u8F83\u5F53\u524D\u8303\u56F4\u5185\u4E0D\u540C${c.entity}\u7684\u63A8\u5E7F\u8868\u73B0\uFF0C\u5217\u51FA\u503C\u5F97\u91CD\u70B9\u5173\u6CE8\u7684${c.entity}\u53CA\u6570\u5B57\u4F9D\u636E\u3002`);
    if (fields.has("charge") && fields.has("alipayInshopAmt")) parts.push(`\u67E5\u627E\u82B1\u8D39\u8F83\u591A\u4F46\u6210\u4EA4\u76F8\u5BF9\u4E0D\u8DB3\u3001\u4EE5\u53CA\u6210\u4EA4\u8868\u73B0\u503C\u5F97\u5173\u6CE8\u7684${c.entity}\uFF0C\u7ED3\u5408\u6295\u5165\u4EA7\u51FA\u8BF4\u660E\u5DEE\u5F02\u3002`);
    if (content) parts.push("\u5148\u533A\u5206\u6587\u4EF6\u4E2D\u7684\u5B9E\u9645\u5185\u5BB9\u7C7B\u578B\uFF0C\u4E0D\u5047\u5B9A\u5168\u90E8\u5185\u5BB9\u90FD\u662F\u77ED\u89C6\u9891\u3002");
    if (fields.has("campaignId")) parts.push(`\u533A\u5206\u8BA1\u5212\uFF0C\u4F18\u5148\u6BD4\u8F83\u540C\u8BA1\u5212\u4E0B\u7684${c.entity}\uFF1B\u8DE8\u8BA1\u5212\u5DEE\u5F02\u4E0D\u76F4\u63A5\u5F52\u56E0\u4E8E${c.entity}\u672C\u8EAB\u3002`);
    parts.push(fields.has("thedate") ? "\u6587\u4EF6\u5E26\u65F6\u95F4\u5217\uFF0C\u6309\u5B9E\u9645\u7C92\u5EA6\u89C2\u5BDF\u540C\u4E00\u6295\u653E\u5BF9\u8C61\u7684\u8868\u73B0\u662F\u5426\u6301\u7EED\uFF0C\u4FDD\u7559\u4E0D\u540C\u65E5\u671F\u8BB0\u5F55\u3002" : "\u6587\u4EF6\u6CA1\u6709\u65F6\u95F4\u5217\uFF0C\u6309\u6574\u4E2A\u6240\u9009\u5468\u671F\u6BD4\u8F83\uFF0C\u4E0D\u63A8\u65AD\u6BCF\u65E5\u53D8\u5316\u3002");
    parts.push(`\u7528${c.entity}ID${content ? "\u3001\u5185\u5BB9\u7C7B\u578B" : ""}${fields.has("campaignId") ? "\u3001\u8BA1\u5212ID" : ""}\u533A\u5206\u8BB0\u5F55\uFF0C\u4E0D\u6309\u540D\u79F0\u5408\u5E76\u3002\u7ED3\u8BBA\u53EA\u8986\u76D6\u5F53\u524D\u660E\u7EC6\u8303\u56F4\u3002`);
    const volume = names(["click", "alipayInshopNum"]);
    if (volume) parts.push(`\u7ED3\u5408${volume}\u5224\u65AD\u6570\u636E\u91CF\u662F\u5426\u8DB3\u591F\uFF0C\u4E0D\u51ED\u5C11\u91CF\u6570\u636E\u8BA4\u5B9A\u4F18\u52A3\u3002`);
  }
  if (report === "site") parts.push("\u8FD9\u662F\u5168\u7AD9\u63A8\u5E7F\u6A21\u5F0F\u7684\u5F52\u56E0\u6548\u679C\u62A5\u8868\uFF0C\u6309\u6587\u4EF6\u4E2D\u7684\u8F6C\u5316\u7EDF\u8BA1\u65B9\u5F0F\u3001\u7EDF\u8BA1\u5468\u671F\u548C\u63A8\u5E7F\u6A21\u5F0F\u89E3\u8BFB\uFF0C\u4E0D\u80FD\u4E0E\u5168\u7AD9\u589E\u957F\u4E2D\u7684\u5E97\u94FA\u5168\u7AD9\u6210\u4EA4\u76F4\u63A5\u6DF7\u7528\u3002");
  parts.push(content ? "\u672C\u62A5\u8868\u53CD\u6620\u63A8\u5E7F\u6295\u653E\u6548\u679C\uFF1B\u6CA1\u6709\u64AD\u653E\u3001\u5B8C\u64AD\u6216\u4F5C\u54C1\u5185\u5BB9\u8BC1\u636E\u65F6\uFF0C\u4E0D\u8BC4\u4EF7\u89C6\u9891\u5185\u5BB9\u8D28\u91CF\u6216\u7F16\u9020\u521B\u610F\u539F\u56E0\u3002" : "\u672C\u62A5\u8868\u53CD\u6620\u5546\u54C1\u63A8\u5E7F\u6548\u679C\uFF0C\u4E0D\u4EE3\u8868\u5546\u54C1\u5168\u90E8\u9500\u91CF\uFF1B\u6CA1\u6709\u5229\u6DA6\u3001\u5E93\u5B58\u7B49\u6570\u636E\u65F6\uFF0C\u4E0D\u4E0B\u76C8\u5229\u6216\u8865\u8D27\u7ED3\u8BBA\u3002");
  parts.push("\u5148\u7ED9\u6709\u6570\u636E\u4F9D\u636E\u7684\u7ED3\u8BBA\uFF0C\u518D\u7ED9\u4E0B\u4E00\u6B65\u6838\u67E5\u5EFA\u8BAE\u3002\u53EA\u4F7F\u7528\u6587\u4EF6\u5B9E\u9645\u6307\u6807\uFF0C\u7F3A\u5931\u4E0D\u5F53\u96F6\uFF0C\u4E0D\u7F16\u9020\u539F\u56E0\u6216\u884C\u4E1A\u9608\u503C\uFF1B\u53EA\u7ED9\u5EFA\u8BAE\uFF0C\u4E0D\u6267\u884C\u6295\u653E\u4FEE\u6539\u3002");
  return { label: summary ? `\u8FD9\u6BB5\u65F6\u95F4${c.entity}\u63A8\u5E7F\u6548\u679C\u5982\u4F55\uFF1F` : `\u54EA\u4E9B${c.entity}\u503C\u5F97\u91CD\u70B9\u5173\u6CE8\uFF1F`, prompt: parts.join("\n\n") };
}
function openingMessage2(report, s) {
  if (isSceneReport(report) || report === "site") {
    const summary = [...new Set(s.summaryLabels)];
    const detailOnly = [...new Set(s.labels)].filter((label) => !summary.includes(label));
    const conditions4 = [`\u65E5\u671F\uFF1A${period(s)}`, ...summary, ...detailOnly.map((label) => `\u660E\u7EC6${label}`), ...s.comparison ? [`\u5BF9\u6BD4\u671F\uFF1A${s.comparisonDates.join(" \u81F3 ")}`] : []].join("  \n");
    return conditions4 + `

\u7528 **\`@\u6570\u636E\u6C47\u603B\`** \u5206\u6790\u6574\u4F53\u6548\u679C\uFF0C\u7528 **\`@${labels(report).details}\`** \u6BD4\u8F83\u6295\u653E\u5BF9\u8C61\u3002${s.list.total === 0 ? "\u5F53\u524D\u6761\u4EF6\u4E0B\u6682\u65E0\u660E\u7EC6\u3002" : ""}`;
  }
  if (report === "account") return accountOpening(s);
  if (report === "bidword" || report === "adgroup" || report === "real_time" || report === "area" || report === "creative") return expandedOpening(report, s);
  const c = REPORTS[report];
  return [c.title, `\u5468\u671F\uFF1A${period(s)}`, `\u5E97\u94FA\uFF1A${s.shopName}`, report === "item_promotion" ? "\u8FD9\u91CC\u7528\u4E8E\u590D\u76D8\u5546\u54C1\u63A8\u5E7F\u6548\u679C\uFF0C\u67E5\u770B\u6574\u4F53\u8868\u73B0\u53CA\u4E0D\u540C\u5546\u54C1\u7684\u6295\u653E\u8868\u73B0\u3002" : "\u8FD9\u91CC\u7528\u4E8E\u590D\u76D8\u5185\u5BB9\u63A8\u5E7F\u6548\u679C\uFF0C\u6309\u5B9E\u9645\u5185\u5BB9\u7C7B\u578B\u67E5\u770B\u6295\u653E\u8868\u73B0\u3002", ...s.summaryLabels.length ? [`\u6C47\u603B\u53E3\u5F84\uFF1A${s.summaryLabels.join("\uFF1B")}`] : [], ...s.metrics.filter((m) => ["click", "charge", "alipayInshopAmt", "roi"].includes(m.code)).map((m) => `${m.name}\uFF1A${m.value || "\u2014"}`), ...s.labels.length ? [`\u660E\u7EC6\u8303\u56F4\uFF1A${s.labels.join("\uFF1B")}`] : [], s.list.total === 0 ? `\u5F53\u524D\u7B5B\u9009\u4E0B\u6682\u65E0${c.entity}\u660E\u7EC6\uFF1B\u4ECD\u53EF\u7528 **\`@\u6570\u636E\u6C47\u603B\`** \u5206\u6790\u4E0A\u65B9\u6C47\u603B\u8303\u56F4\u3002` : `\u7528 **\`@\u6570\u636E\u6C47\u603B\`** \u590D\u76D8\u6574\u4F53\u8868\u73B0${s.trend.rows.length > 1 ? "\u548C\u65F6\u95F4\u53D8\u5316" : ""}\uFF0C\u7528 **\`@${c.details}\`** \u6BD4\u8F83${c.entity}\u3001\u627E\u51FA\u503C\u5F97\u5173\u6CE8\u7684\u8BB0\u5F55\u3002\u5206\u6790\u8DDF\u968F\u5F53\u524D\u5DF2\u9009\u6307\u6807\u548C\u7EF4\u5EA6\u3002`].join("\n\n");
}
function sceneQuestion(report, s, kind) {
  const title = labels(report)[kind], summary = kind === "summary", fields = summary ? s.metrics.map((m) => m.name) : s.list.columns;
  if (report === "union_migrate") return { label: summary ? "\u77ED\u76F4\u8054\u52A8\u7684\u89C2\u770B\u3001\u5F15\u6D41\u548C\u6210\u4EA4\u8868\u73B0\u5982\u4F55\uFF1F" : "\u54EA\u4E9B\u8BA1\u5212\u6216\u4EBA\u7FA4\u503C\u5F97\u8FDB\u4E00\u6B65\u67E5\u770B\uFF1F", prompt: [`@${title} \u8BF7\u590D\u76D8\u77ED\u76F4\u8054\u52A8\u7684\u6295\u653E\u6548\u679C\u3002\u5E97\u94FA\uFF1A${s.shopName}\uFF1B\u5468\u671F\uFF1A${period(s)}\u3002`, `\u5DF2\u751F\u6548\u53E3\u5F84\uFF1A${(summary ? s.summaryLabels : s.labels).join("\uFF1B")}\u3002`, `\u6587\u4EF6\u5B9E\u9645\u5B57\u6BB5\uFF1A${fields.join("\u3001")}\u3002`, summary ? "\u4EE5\u6838\u5FC3\u6C47\u603B\u4E3A\u51C6\uFF0C\u7ED3\u5408\u5B9E\u9645\u65F6\u95F4\u5E8F\u5217\u89C2\u5BDF\u82B1\u8D39\u3001\u6709\u6548\u89C2\u770B\u3001\u76F4\u64AD\u5F15\u6D41\u548C\u6210\u4EA4\u7684\u53D8\u5316\uFF0C\u4E0D\u76F8\u52A0\u6BCF\u65E5\u6BD4\u7387\u6216\u6210\u672C\u4EE3\u66FF\u6C47\u603B\u3002" : "\u6309\u5DF2\u9009\u8BA1\u5212\u3001\u4EBA\u7FA4\u3001\u65F6\u95F4\u7EF4\u5EA6\u6BD4\u8F83\uFF1B\u7528\u8BA1\u5212ID\u3001\u4EBA\u7FA4ID\u3001\u5B8C\u6574\u4EBA\u7FA4\u540D\u79F0\u548C\u65E5\u671F\u533A\u5206\u8BB0\u5F55\uFF0C\u4E0D\u628A\u540C\u4E00\u4EBA\u7FA4ID\u4E0B\u4E0D\u540C\u4EBA\u7FA4\u5408\u5E76\u3002\u6709\u65F6\u95F4\u5217\u624D\u5224\u65AD\u8868\u73B0\u662F\u5426\u6301\u7EED\u3002", "\u53EA\u5206\u6790\u6587\u4EF6\u5305\u542B\u7684\u6307\u6807\uFF1A\u5185\u5BB9\u5C55\u73B0\u6B21\u6570\u3001\u6709\u6548\u89C2\u770B\u6B21\u6570\u548C\u76F4\u64AD\u89C2\u770B\u6B21\u6570\u662F\u4E0D\u540C\u53E3\u5F84\uFF1B\u89C6\u9891\u5F15\u6D41\u76F4\u64AD\u89C2\u770B\u6B21\u6570\u5C5E\u4E8E\u76F4\u64AD\u603B\u89C2\u770B\u6B21\u6570\u7684\u4E00\u90E8\u5206\uFF0C\u4E0D\u80FD\u91CD\u590D\u76F8\u52A0\u3002\u603B\u6210\u4EA4\u5305\u542B\u76F4\u63A5\u4E0E\u95F4\u63A5\u6210\u4EA4\uFF0C\u4E0D\u80FD\u518D\u53E0\u52A0\u76F4\u63A5\u6210\u4EA4\u3002", s.comparison && summary ? `\u5BF9\u6BD4\u671F\u4E3A${s.comparisonDates.join(" \u81F3 ")}\uFF0C\u6309\u5DF2\u6709\u53D8\u5316\u7387\u8BF4\u660E\u53D8\u5316\u3002` : "\u4E0D\u63A8\u6D4B\u6587\u4EF6\u6CA1\u6709\u63D0\u4F9B\u7684\u5BF9\u6BD4\u3002", "\u5173\u6CE8\u82B1\u8D39\u4E0E\u89C2\u770B\u3001\u5F15\u6D41\u3001\u6210\u4EA4\u662F\u5426\u5339\u914D\uFF0C\u5217\u51FA\u5177\u4F53\u6570\u5B57\u548C\u9700\u8FDB\u4E00\u6B65\u6838\u67E5\u7684\u8BA1\u5212\u6216\u4EBA\u7FA4\uFF1B\u4E0D\u51ED\u89C2\u770B\u6B21\u6570\u63A8\u65AD\u89C6\u9891\u5185\u5BB9\u8D28\u91CF\u3001\u589E\u91CF\u5F52\u56E0\u6216\u5229\u6DA6\u3002\u7F3A\u5931\u4E0D\u5F53\u96F6\uFF0C\u4E0D\u7F16\u9020\u539F\u56E0\u6216\u884C\u4E1A\u9608\u503C\uFF0C\u53EA\u7ED9\u5EFA\u8BAE\uFF0C\u4E0D\u4FEE\u6539\u6295\u653E\u3002"].join("\n\n") };
  return { label: summary ? "\u8FD9\u6BB5\u65F6\u95F4\u7684\u63A8\u5E7F\u6548\u679C\u5982\u4F55\uFF1F" : "\u54EA\u4E9B\u6295\u653E\u5BF9\u8C61\u503C\u5F97\u8FDB\u4E00\u6B65\u67E5\u770B\uFF1F", prompt: [`@${title} \u8BF7\u590D\u76D8${REPORTS[report].title}\u3002\u5E97\u94FA\uFF1A${s.shopName}\uFF1B\u5468\u671F\uFF1A${period(s)}\u3002`, `\u5DF2\u751F\u6548\u53E3\u5F84\uFF1A${(summary ? s.summaryLabels : s.labels).join("\uFF1B")}\u3002`, `\u6587\u4EF6\u5B9E\u9645\u5B57\u6BB5\uFF1A${fields.join("\u3001")}\u3002`, summary ? "\u4EE5\u6743\u5A01\u6C47\u603B\u4E3A\u51C6\uFF0C\u89C2\u5BDF\u6587\u4EF6\u4E2D\u7684\u65F6\u95F4\u53D8\u5316\u3002\u4E0D\u80FD\u76F8\u52A0\u6BCF\u65E5\u4EBA\u6570\u3001\u6BD4\u7387\u6216\u5E73\u5747\u65F6\u957F\u66FF\u4EE3\u6C47\u603B\u3002" : "\u6309\u6587\u4EF6\u5B9E\u9645\u7EF4\u5EA6\u4E0EID\u533A\u5206\u8BB0\u5F55\uFF0C\u6BD4\u8F83\u6295\u653E\u5BF9\u8C61\u53CA\u6570\u503C\uFF0C\u4E0D\u6309\u540D\u79F0\u5408\u5E76\uFF1B\u6709\u65F6\u95F4\u5217\u624D\u8BA8\u8BBA\u6301\u7EED\u53D8\u5316\u3002", report === "short_video_migrate" ? "\u533A\u5206\u672C\u5E97\u8FFD\u6295ROI\u4E0E\u603B\u6210\u4EA4ROI\uFF1B\u53EA\u5728\u6587\u4EF6\u5305\u542B\u89C2\u770B\u6307\u6807\u65F6\u5206\u6790\u89C2\u770B\u6548\u7387\uFF0C\u4E0D\u51ED\u8FD9\u4E9B\u6307\u6807\u63A8\u6D4B\u89C6\u9891\u5185\u5BB9\u3002" : "\u5148\u5206\u6790\u5B9E\u9645\u6D88\u8017\u3001\u89E6\u8FBE\u3001\u6536\u85CF\u52A0\u8D2D\u548C\u6210\u4EA4\u5B57\u6BB5\uFF1B\u6CA1\u6709\u65B0\u5BA2\u6307\u6807\u65F6\uFF0C\u4E0D\u628A\u5168\u90E8\u6210\u4EA4\u79F0\u4E3A\u62C9\u65B0\u6210\u4EA4\u3002", s.comparison && summary ? `\u5BF9\u6BD4\u671F\u4E3A${s.comparisonDates.join(" \u81F3 ")}\uFF0C\u6309\u5DF2\u6709\u6570\u636E\u8BF4\u660E\u53D8\u5316\u3002` : "\u53EA\u4F7F\u7528\u5B9E\u9645\u5B58\u5728\u7684\u5BF9\u6BD4\u4FE1\u606F\u3002", "\u7F3A\u5931\u4E0D\u5F53\u96F6\uFF0C\u4E0D\u7F16\u9020\u539F\u56E0\u3001\u5229\u6DA6\u6216\u884C\u4E1A\u9608\u503C\uFF0C\u53EA\u7ED9\u6838\u67E5\u5EFA\u8BAE\uFF0C\u4E0D\u4FEE\u6539\u6295\u653E\u3002"].join("\n\n") };
}

// packages/tx/wxt/promotion-report/index.ts
function createPromotionReportPage(report) {
  const config = REPORTS[report], REPORT_PROBE = probe2(report);
  const active11 = /* @__PURE__ */ new Map();
  const primary = createActions(report, "keyword", active11), store = report === "bidword" ? createActions(report, "store", active11) : null;
  const charge = report === "account" ? createChargeActions(active11) : null;
  const busy10 = (tab) => primary.busy(tab) || !!store?.busy(tab);
  const identity14 = (s, kind) => identity12(report, s, kind);
  const conversationKey7 = (s) => conversationKey4(report, s);
  const matchesReport = (url) => route(url) === report;
  const views10 = /* @__PURE__ */ new Map();
  async function read10(c) {
    if (!matchesReport(c.url)) return null;
    const s = await c.eval(REPORT_PROBE), tab = String(c.tabId ?? c.pageIdentity), old = views10.get(tab);
    if (busy10(c.tabId ?? null) && old && s && (report === "bidword" ? tabScope(s) === tabScope(old.snapshot) : s?.account === old.snapshot.account && s.start === old.snapshot.start && s.end === old.snapshot.end && canonical(conditions3(s, "details")) === canonical(conditions3(old.snapshot, "details")) && canonical(conditions3(s, "summary")) === canonical(conditions3(old.snapshot, "summary")))) return old.result;
    try {
      validate(s);
    } catch {
      return null;
    }
    const details = report === "bidword" && old && tabScope(s) === tabScope(old.snapshot) ? { ...old.details } : {};
    if (report === "bidword") details[detailTab(s)] = s;
    const entries = [{ kind: "summary", snapshot: s }, { kind: "details", tab: report === "bidword" ? "keyword" : void 0, snapshot: report === "bidword" ? details.keyword : s }, ...store ? [{ kind: "details", tab: "store", snapshot: details.store }] : []];
    const resources = entries.map((entry) => {
      const { kind, tab: tab2, snapshot: known } = entry, actions = tab2 === "store" ? store : primary, title = labels(report, tab2)[kind], key2 = known ? identity14(known, kind) : null;
      const metadata = { initialProgress: 8, blockInteraction: kind === "details" && (!known || report === "bidword" && detailTab(s) !== tab2 || known.list.total > known.list.size || known.list.offset > 0), cancelOnDeactivate: true, cancelCapability: actions.CANCEL, cancelActionId: `cancel-${config.id}${tab2 === "store" ? "-store" : ""}`, silentCancelErrorCodes: "ACTION_CANCELLED" };
      return { id: `alimama:${config.id}:${hash(scope14(s))}:${kind}:${key2?.sourceIdentity ?? `${tab2}-pending`}`, title, type: "data-table", previewable: true, actions: [
        // 下载与引用共用动作；尚未访问的 Tab 不猜缓存身份，切换并核实后再查询。
        { id: "download", type: "download", capability: actions.ACTION, label: "\u5BFC\u51FA", payload: { kind, snapshot: s, ...report === "bidword" && kind === "details" && known ? { listSnapshot: known } : {} }, defaultState: "ready", metadata: { ...metadata, runningMessage: `\u6B63\u5728\u51C6\u5907${title}`, runningLabel: "\u5BFC\u51FA\u4E2D", doneLabel: "\u9884\u89C8", doneTooltip: "\u5DF2\u5BFC\u51FA\uFF0C\u70B9\u51FB\u9884\u89C8", errorLabel: "\u91CD\u8BD5", referenceOutputFromCache: true, ...key2 ? { cacheResourceKind: key2.resourceKind, cacheSourceIdentity: key2.sourceIdentity, cacheDateBucket: false, cacheLabel: title } : {} } }
      ], metadata: { cardActionId: "download", doneAction: "preview" } };
    });
    const suggestions = resources.flatMap((r, i) => {
      const entry = entries[i];
      return entry.kind === "details" && entry.snapshot?.list.total === 0 ? [] : [{ id: `analyze-${entry.tab ?? entry.kind}`, ...analysisQuestion2(report, entry.snapshot ?? s, entry.kind, entry.tab), requiredResources: [{ resourceId: r.id, actionId: "download" }] }];
    });
    if (charge) {
      const resource = charge.resource(s);
      resources.unshift(resource);
      suggestions.unshift({ id: "analyze-charge", ...chargeQuestion(s), requiredResources: [{ resourceId: resource.id, actionId: "download" }] });
    }
    const cacheKey = identity14(s, "summary").targetKey, key = conversationKey7(s);
    const result = { data: s, viewModel: {
      schemaVersion: 1,
      site: "generic",
      platform: "taobao-family",
      module: `alimama-${config.id}`,
      pageType: "seller-admin",
      identity: { key, stableKey: key, sourceUrl: c.url, sourceTitle: `\u4E07\u76F8\u53F0 \xB7 ${config.title}`, entityType: "report", entityId: config.id },
      scope: { entityKey: key, cacheKey },
      refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
      card: { title: report === "site" || isSceneReport(report) ? "\u4E07\u76F8\u53F0 > \u573A\u666F\u7ED3\u6848" : "\u4E07\u76F8\u53F0 > \u57FA\u7840\u62A5\u8868", info: { title: isSceneReport(report) ? sceneReportTitle(report) : report === "site" ? `\u8D27\u54C1\u5168\u7AD9\u63A8\u5E7F > ${config.title}` : config.title, tags: isSceneReport(report) || report === "site" ? [s.shopName, period(s)] : [period(s), (s.params.queryDomains || []).map((d) => ({ creative: "\u521B\u610F", province: "\u7701\u4EFD", city: "\u57CE\u5E02", scene: "\u8425\u9500\u573A\u666F", original_scene: "\u539F\u4E8C\u7EA7\u573A\u666F", word: "\u5173\u952E\u8BCD/\u8BCD\u5305", brandWordPkg: "\u8BCD\u5305", adgroup: "\u5355\u5143", date: "\u65F6\u95F4", promotion: report === "creative" ? "\u4E3B\u4F53" : config.entity, campaign: "\u8BA1\u5212" })[d] || "").filter(Boolean).join("\uFF0B")] }, sections: [{ kind: "resources", id: `${config.id}-exports`, title: "\u5BFC\u51FA\u62A5\u8868", resourceIds: resources.map((r) => r.id) }] },
      resources,
      references: resources.map((r) => ({ token: `@${r.title}`, label: r.title, resourceId: r.id, bindToResource: true, onPrepareError: "stop" })),
      suggestions,
      interaction: { composerEnabled: true },
      message: openingMessage2(report, s)
    } };
    views10.set(tab, { snapshot: s, details, result });
    if (views10.size > 30) views10.delete(views10.keys().next().value);
    return result;
  }
  async function extract11(c) {
    if (!matchesReport(c.url)) return null;
    try {
      while (true) {
        const result = await read10(c);
        if (result) return result;
        await c.sleep(1500);
        if (!matchesReport(String(await c.eval("location.href")))) return null;
      }
    } catch {
      return null;
    }
  }
  return { id: `alimama:${config.id}`, match: (c) => matchesReport(c.url), extract: extract11, actions: { [primary.ACTION]: primary.runAction, [primary.CANCEL]: primary.runAction, ...charge ? { [charge.ACTION]: charge.run, [charge.CANCEL]: charge.run } : {}, ...store ? { [store.ACTION]: store.runAction, [store.CANCEL]: store.runAction } : {} }, observations: (c) => matchesReport(c.url) ? [{ id: `${config.id}-state`, mode: "poll", lifecycle: "page", intervalMs: 1500, runImmediately: true }] : [], observe: (c) => c.event.mode === "poll" ? read10(c) : Promise.resolve(null) };
}
var itemReportPage = createPromotionReportPage("item_promotion");
var contentReportPage = createPromotionReportPage("other_promotion");
var siteReportPage = createPromotionReportPage("site");
var acquisitionReportPage = createPromotionReportPage("shop_crowd");
var customPromotionReportPage = createPromotionReportPage("shop_item");
var shortvideoReportPage = createPromotionReportPage("short_video_migrate");
var unionReportPage = createPromotionReportPage("union_migrate");

// packages/tx/wxt/expanded-report/index.ts
var keywordReportPage = createPromotionReportPage("bidword");
var adgroupReportPage = createPromotionReportPage("adgroup");
var realtimeReportPage = createPromotionReportPage("real_time");
var areaReportPage = createPromotionReportPage("area");
var creativeReportPage = createPromotionReportPage("creative");

// packages/tx/wxt/account-report/index.ts
var accountReportPage = createPromotionReportPage("account");

// packages/tx/wxt/site-growth/actions.ts
var import_plugins21 = require("@dabi/plugins");

// packages/tx/wxt/site-growth/model.ts
var titles2 = { item: "\u5546\u54C1\u6210\u4EA4\u589E\u957F", shop: "\u5168\u5E97\u6210\u4EA4\u589E\u957F" };
function isGrowth(url) {
  try {
    const u = new URL(url);
    return u.origin === "https://one.alimama.com" && !u.username && !u.password && u.pathname === "/index.html" && u.hash.split("?")[0] === "#!/report/brix/b_brix_report_all_scene";
  } catch {
    return false;
  }
}
var conversationKey5 = (s) => `wxt:site-growth:${hash(s.account)}`;
function identity13(s) {
  return { targetKey: `wxt:site-growth:${hash([s.account, s.tab, s.tab === "item" ? s.selectedItem.id : ""])}`, resourceKind: "wxt.site-growth.growth", sourceIdentity: hash([s.start, s.end, s.fields.map((f) => f.code)]), cacheDateBucket: false };
}
function validate4(s) {
  if (!s?.ready || !s.account || !s.shopName || !["item", "shop"].includes(s.tab) || !/^\d{4}-\d{2}-\d{2}$/.test(s.start) || !/^\d{4}-\d{2}-\d{2}$/.test(s.end) || s.start > s.end || s.tab === "item" && !s.selectedItem.id) throw Error("NOT_READY");
  if (!s.fields.length || s.empty !== !s.rows.length || new Set(s.rows.map((r) => r.date)).size !== s.rows.length || s.rows.some((r) => r.date < s.start || r.date > s.end || r.values.length !== s.fields.length)) throw Error("INCOMPLETE");
}
function growthTable(s) {
  validate4(s);
  if (s.empty) throw Error("NO_DATA");
  const rows = [["\u5168\u7AD9\u589E\u957F", titles2[s.tab]], ["\u5E97\u94FA", s.shopName], ["\u6570\u636E\u5468\u671F", `${s.start} \u81F3 ${s.end}`], ...s.info, [], ["\u6210\u4EA4\u589E\u957F"], ["\u65E5\u671F", ...s.fields.map((f) => `${f.name}\uFF08\u5143\uFF09`), "\u6295\u653E\u72B6\u6001", "\u8BA1\u5212\u64CD\u4F5C", "\u7F51\u7AD9\u6570\u636E\u89E3\u8BFB\uFF08\u4EC5\u4F9B\u53C2\u8003\uFF09"], ...s.rows.map((r) => [r.date, ...r.values, r.status, r.operation, r.interpretation])];
  const width = Math.max(...rows.map((r) => r.length));
  return { fileName: `${titles2[s.tab]}${s.tab === "item" ? `_${s.selectedItem.id}` : ""}_${s.start}_${s.end}.csv`, columns: Array.from({ length: width }, (_, i) => ({ key: String(i), header: "", format: "text" })), rows: rows.map((r) => Object.fromEntries(Array.from({ length: width }, (_, i) => [String(i), r[i] ?? ""]))) };
}
function question2(tab, s) {
  const subject = tab === "item" ? "\u8FD9\u4E2A\u5546\u54C1" : "\u5168\u5E97";
  return { label: `${subject}\u7684\u6210\u4EA4\u4E0E\u63A8\u5E7F\u6D88\u8017\u5982\u4F55\u53D8\u5316\uFF1F`, prompt: [`@${titles2[tab]} \u8BF7\u5206\u6790${subject}\u7684\u5168\u7AD9\u6210\u4EA4\u589E\u957F\u3002`, s ? `\u5E97\u94FA\uFF1A${s.shopName}\uFF1B\u5468\u671F\uFF1A${s.start} \u81F3 ${s.end}\u3002${tab === "item" ? `\u5546\u54C1\uFF1A${s.selectedItem.title}\uFF08${s.selectedItem.id}\uFF09\u3002` : ""}` : "\u4EE5\u9644\u4EF6\u4E2D\u7684\u5E97\u94FA\u3001\u5BF9\u8C61\u548C\u5B9E\u9645\u5468\u671F\u4E3A\u51C6\u3002", "\u7ED3\u5408\u5168\u7AD9\u51C0\u6210\u4EA4\u91D1\u989D\u3001\u5168\u7AD9\u6210\u4EA4\u91D1\u989D\u3001\u8D27\u54C1\u5168\u7AD9\u63A8\u5E7F\u6D88\u8017\u4EE5\u53CA\u5B9E\u9645\u6295\u653E/\u505C\u6295\u65E5\u671F\uFF0C\u627E\u51FA\u53D8\u5316\u660E\u663E\u7684\u65F6\u6BB5\uFF0C\u5217\u51FA\u65E5\u671F\u548C\u6570\u503C\u3002", ...tab === "item" ? ["\u82E5\u6709\u65E0\u754C\u5176\u4ED6\u573A\u666F\u6D88\u8017\uFF0C\u533A\u5206\u5404\u573A\u666F\u7684\u82B1\u8D39\u3002"] : [], "\u5168\u7AD9\u6210\u4EA4\u5305\u542B\u5176\u4ED6\u5165\u53E3\u6210\u4EA4\uFF0C\u4E0D\u7B49\u4E8E\u5E7F\u544A\u5F52\u56E0\u6210\u4EA4\uFF1B\u4E0D\u80FD\u636E\u6B64\u8BA4\u5B9A\u5E7F\u544A\u5E26\u6765\u7684\u589E\u91CF\u6216\u8BA1\u7B97\u5E7F\u544AROI\u3002\u8BA1\u5212\u64CD\u4F5C\u548C\u7F51\u7AD9\u89E3\u8BFB\u4EC5\u4F5C\u7EBF\u7D22\uFF0C\u4E0D\u5F53\u6210\u5DF2\u8BC1\u5B9E\u539F\u56E0\u3002\u7F3A\u5931\u4E0D\u5F53\u96F6\uFF0C\u4E0D\u63A8\u65AD\u5229\u6DA6\u6216\u5E93\u5B58\uFF0C\u4E0D\u7F16\u9020\u884C\u4E1A\u9608\u503C\uFF1B\u53EA\u7ED9\u6838\u67E5\u5EFA\u8BAE\uFF0C\u4E0D\u4FEE\u6539\u6295\u653E\u3002"].join("\n\n") };
}

// packages/tx/wxt/site-growth/probe.ts
function readGrowth() {
  const find = (path, root2 = document) => Array.from(root2.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === path);
  const state = (e) => Object.values(e?.vframe || {}).find((v) => typeof v?.updater?.get === "function")?.updater.get();
  const clean = (v) => String(v ?? "").replace(/[\ue000-\uf8ff]/g, "").replace(/\s+/g, " ").trim();
  const rootEl = find("onebp/views/pages/report/brix/b_brix_report_all_scene"), root = state(rootEl);
  const cardEl = rootEl && find("onebp/views/pages/report/one-site-growth-card", rootEl), card2 = state(cardEl);
  const tab = card2?.tab, selectedItem = { id: String(card2?.currentItem?.itemId ?? ""), title: clean(card2?.currentItem?.title) };
  const s = { ready: false, account: String(root?.user?.meta?.memberId ?? ""), shopName: clean(root?.user?.meta?.nickName).split(/[:：]/, 1)[0].trim(), tab, selectedItem, start: "", end: "", info: [], fields: [], rows: [], empty: false };
  if (!rootEl || !cardEl || !s.account || !["item", "shop"].includes(tab) || document.readyState !== "complete") return s;
  const tabs = state(find("magix-ports/gallery/mx-tabs/box", cardEl));
  const growthEl = find(`onebp/views/pages/report/one-site-growth-${tab}`, rootEl), growth = state(growthEl);
  if (tabs?.selected !== tab || !growthEl || growth?.loading !== false || Array.from(rootEl.querySelectorAll(".mx-loading-def")).some((e) => e.getClientRects().length > 0)) return s;
  s.start = growth.startTime;
  s.end = growth.endTime;
  s.fields = (growth.legendList || []).filter((f) => f.field).map((f) => ({ code: f.field, name: clean(f.text) }));
  if (tab === "item") {
    if (!selectedItem.id || !selectedItem.title || String(growth.currentItem?.itemId) !== selectedItem.id || !cardEl.textContent?.includes(selectedItem.id)) return s;
    s.info = [["\u5546\u54C1\u540D\u79F0", selectedItem.title], ["\u5546\u54C1ID", selectedItem.id]];
    for (const label of ["\u5F53\u524D\u751F\u547D\u5468\u671F", "\u53D1\u5E03\u65E5\u671F", "\u5B9D\u8D1D\u7C7B\u76EE"]) {
      const e = Array.from(cardEl.querySelectorAll("[mx-view]")).find((e2) => e2.getAttribute("mx-view")?.split("?")[0] === "cross-site/views/pages/cube/component/common/text-lines" && clean(e2.textContent).startsWith(label));
      if (!e) return s;
      const text2 = clean(e.innerText).slice(label.length).trim();
      s.info.push([label, text2 === "-" ? "" : text2]);
    }
  } else {
    const components = (card2.compMap?.info?.compExt?.columns || []).flatMap((c) => c.compList || []);
    const bound2 = components.filter((c) => c.viewPath === "cross-site/views/pages/cube/component/common/text-lines").flatMap((c) => (c.compExt?.list || []).flatMap((l) => (l.items || []).map((i) => clean(i.itemConfig?.text)))).join(" ");
    const count2 = bound2.match(/全店模式(\d+)个推广中商品/), date2 = bound2.match(/更新时间[：:]\s*(\d{4})-?(\d{2})-?(\d{2})/);
    if (!count2 || !date2 || !clean(cardEl.innerText).includes(bound2)) return s;
    s.info = [["\u63A8\u5E7F\u4E2D\u5546\u54C1\u6570", count2[1]], ["\u4FE1\u606F\u66F4\u65B0\u65F6\u95F4", `${date2[1]}-${date2[2]}-${date2[3]}`]];
  }
  const group = growth.cubeCompMap?.chart?.compExt?.chartGroup?.[0];
  if (growth.hasData === false) {
    if (!/暂无|无数据/.test(growthEl.innerText)) return s;
    s.empty = true;
    s.ready = true;
    return s;
  }
  const selection = state(find("cross-site/views/pages/cube/component/chart/chart-selection", growthEl));
  const chartEl = find("cross-site/chartpark/chart-view/index", growthEl);
  const chartView = Object.values(chartEl?.vframe || {}).find((v) => typeof v?.updater?.get === "function");
  const rendered = state(chartEl), bound = chartView?.extra;
  const parse = (v) => typeof v === "string" ? JSON.parse(v) : v;
  let raw, shown, variables, boundData;
  try {
    raw = group?.data;
    boundData = parse(bound?.data);
    shown = rendered?.oldData == null ? void 0 : parse(rendered.oldData);
    variables = parse(bound?.variables);
  } catch {
    return s;
  }
  if (growth.hasData !== true || !Array.isArray(raw) || !raw.length || !Array.isArray(boundData) || !s.fields.length) return s;
  const projection = (rows) => JSON.stringify(rows.map((r) => [r.thedate, tab === "item" ? String(r.itemId) : "", ...s.fields.map((f) => r[f.code] ?? null), r.qzt_delivered, r.is_operation_qzt, r.tip ?? "", r.dataInterpretation ?? ""]));
  if (!Array.isArray(selection?.chartGroup?.[0]?.data) || projection(raw) !== projection(selection.chartGroup[0].data) || projection(raw) !== projection(boundData) || shown && projection(raw) !== projection(shown) || JSON.stringify((variables?.graphs || []).map((g) => g.field)) !== JSON.stringify(s.fields.map((f) => f.code))) return s;
  const safeId = typeof card2.currentItem?.itemId !== "number" || Number.isSafeInteger(card2.currentItem.itemId);
  if (tab === "item" && (!safeId || raw.some((r) => String(r.itemId) !== selectedItem.id))) return s;
  if (raw.some((r) => !/^\d{4}-\d{2}-\d{2}$/.test(r.thedate) || r.thedate < s.start || r.thedate > s.end) || raw[0].thedate !== s.start || raw.at(-1).thedate !== s.end) return s;
  const format = growth.FormatFn?.formatFloat;
  if (typeof format !== "function") return s;
  s.rows = raw.map((r) => ({ date: r.thedate, values: s.fields.map((f) => r[f.code] == null || r[f.code] === "" ? "" : clean(format(r[f.code]))), status: r.qzt_delivered === 1 ? "\u6295\u653E\u671F" : r.qzt_delivered === 0 ? "\u505C\u6295\u671F" : "", operation: clean(r.tip), interpretation: clean(r.dataInterpretation) }));
  s.ready = true;
  return s;
}
var probe3 = `(${readGrowth.toString()})()`;
function switchTab(tab) {
  const card2 = document.querySelector('[mx-view^="onebp/views/pages/report/one-site-growth-card"]');
  const tabs = card2?.querySelector('[mx-view^="magix-ports/gallery/mx-tabs/box"]');
  const el = tabs?.querySelector(`[data-index="${tab === "item" ? 0 : 1}"]`);
  if (!el) return false;
  el.click();
  return true;
}
var tabScript = (tab) => `(${switchTab.toString()})(${JSON.stringify(tab)})`;

// packages/tx/wxt/site-growth/actions.ts
var ACTION12 = "wxt.site-growth.export";
var CANCEL12 = "wxt.site-growth.cancel";
function createGrowthActions() {
  const active11 = /* @__PURE__ */ new Map();
  const run3 = async (c) => {
    const runId = `wxt-site-growth-${Date.now()}`;
    if (c.capability === CANCEL12) {
      active11.get(c.tabId)?.abort();
      return { status: "done", runId, message: "\u5BFC\u51FA\u5DF2\u505C\u6B62\u3002" };
    }
    if (active11.has(c.tabId)) return { status: "error", runId, message: "\u6B63\u5728\u6574\u7406\u62A5\u8868\uFF0C\u8BF7\u7A0D\u5019\u3002" };
    const controller = new AbortController(), signal = controller.signal;
    active11.set(c.tabId, controller);
    try {
      const { tab, snapshot, known } = c.payload;
      if (c.capability !== ACTION12 || !Object.hasOwn(titles2, tab)) throw Error("INVALID_ACTION");
      validate4(snapshot);
      (0, import_plugins21.updateActionStatus)({ phase: "running", progress: 8, message: `\u6B63\u5728\u51C6\u5907${titles2[tab]}` });
      const read10 = async () => {
        signal.throwIfAborted();
        if (!isGrowth(String(await (0, import_plugins21.evalPage)("location.href")))) throw Error("ACTION_CANCELLED");
        return await (0, import_plugins21.evalPage)(probe3);
      };
      const sameAccount = (s) => {
        if (s.account !== snapshot.account || tab === "item" && snapshot.selectedItem.id && s.selectedItem.id !== snapshot.selectedItem.id) throw Error("ACTION_CANCELLED");
      };
      let current2 = await read10();
      validate4(current2);
      sameAccount(current2);
      if (current2.tab !== tab) {
        await pause8(5e3 + Math.floor(Math.random() * 3001), signal);
        current2 = await read10();
        validate4(current2);
        sameAccount(current2);
        if (!await import_plugins21.browser.eval(tabScript(tab))) throw Error("CONTROL_UNAVAILABLE");
        let previous = "", matched = false;
        for (let n = 0; n < 60; n++) {
          const next = await read10();
          if (next.ready) {
            validate4(next);
            sameAccount(next);
            if (next.tab === tab) {
              const stamp = canonical(next);
              if (stamp === previous) {
                current2 = next;
                matched = true;
                break;
              }
              previous = stamp;
            }
          }
          await pause8(500, signal);
        }
        if (!matched) throw Error("LOAD_TIMEOUT");
      }
      const expected = known ?? (snapshot.tab === tab ? snapshot : void 0);
      if (expected && canonical(identity13(expected)) !== canonical(identity13(current2))) throw Error("ACTION_CANCELLED");
      const key = identity13(current2), cached = import_plugins21.resourceCache.get(key);
      let files = cached.phase === "ready" && cached.fileId && cached.outputPath && cached.metadata?.complete === true ? [{ path: cached.outputPath, fileId: cached.fileId }] : [];
      if (!files.length) {
        const latest = await read10();
        validate4(latest);
        sameAccount(latest);
        if (latest.tab !== tab || canonical(latest) !== canonical(current2)) throw Error("ACTION_CANCELLED");
        const table3 = growthTable(current2);
        signal.throwIfAborted();
        (0, import_plugins21.updateActionStatus)({ phase: "running", progress: 94, message: `\u6B63\u5728\u4FDD\u5B58${titles2[tab]}` });
        const saved = await import_plugins21.resourceCache.run(key, () => (0, import_plugins21.saveCSV)({ path: reportDirectory(current2.shopName, "\u5168\u7AD9\u589E\u957F"), tables: [table3], resourceCacheMetadata: { complete: true, records: current2.rows.length } }));
        if (!saved.ok || saved.saved.length !== 1 || !saved.saved[0].fileId) throw Error("SAVE_FAILED");
        files = saved.saved;
      }
      signal.throwIfAborted();
      const description = `${titles2[tab]}\uFF1B\u5E97\u94FA\uFF1A${current2.shopName}\uFF1B${current2.start} \u81F3 ${current2.end}${tab === "item" ? `\uFF1B\u5546\u54C1\uFF1A${current2.selectedItem.title}\uFF08${current2.selectedItem.id}\uFF09` : ""}\u3002\u5168\u7AD9\u6210\u4EA4\u4E0D\u7B49\u4E8E\u5E7F\u544A\u5F52\u56E0\u6210\u4EA4\u3002`;
      return { status: "done", runId, message: `${titles2[tab]}\u5DF2\u4FDD\u5B58\u3002`, count: 1, collectedCount: current2.rows.length, outputFiles: files.map((f) => f.path), fileIds: files.map((f) => f.fileId), context: { persistReferenceResult: true, referenceOutputFiles: files.map((f) => f.path), referenceMarkdown: description, summary: description } };
    } catch (error) {
      const code = error instanceof Error ? error.message : String(error), cancelled = signal.aborted || code === "ACTION_CANCELLED";
      import_plugins21.logger.debug("Wxt growth export failed", { code });
      return { status: "error", runId, errorCode: cancelled ? "ACTION_CANCELLED" : "WXT_GROWTH_EXPORT_FAILED", message: cancelled ? "\u5BFC\u51FA\u5DF2\u505C\u6B62\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u91CD\u65B0\u64CD\u4F5C\u3002" : code === "NO_DATA" ? "\u5F53\u524D\u8303\u56F4\u6682\u65E0\u6210\u4EA4\u589E\u957F\u6570\u636E\u3002" : "\u6587\u4EF6\u6682\u672A\u5B8C\u6574\u4FDD\u5B58\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002" };
    } finally {
      active11.delete(c.tabId);
    }
  };
  return { run: run3, busy: (tab) => active11.has(tab) };
}

// packages/tx/wxt/site-growth/index.ts
function createGrowthPage() {
  const actions = createGrowthActions();
  const views10 = /* @__PURE__ */ new Map();
  const read10 = async (c) => {
    if (!isGrowth(c.url)) return null;
    const s = await c.eval(probe3), id2 = String(c.tabId ?? c.pageIdentity), old = views10.get(id2);
    if (actions.busy(c.tabId ?? null) && old && s.account === old.current.account) return old.result;
    try {
      validate4(s);
    } catch {
      return null;
    }
    const known = old && old.current.account === s.account ? { ...old.known } : {};
    if (known.item?.selectedItem.id !== s.selectedItem.id) delete known.item;
    if (known[s.tab] && (known[s.tab].start !== s.start || known[s.tab].end !== s.end)) delete known[s.tab === "item" ? "shop" : "item"];
    known[s.tab] = s;
    const key = conversationKey5(s);
    const resources = ["item", "shop"].map((tab) => {
      const snapshot = known[tab], cache = snapshot ? identity13(snapshot) : null, title = titles2[tab];
      return { id: `wxt:site-growth:${hash([s.account, tab, tab === "item" ? s.selectedItem.id : ""])}:${cache?.sourceIdentity ?? "pending"}`, title, type: "data-table", previewable: true, actions: [{ id: "download", type: "download", capability: ACTION12, label: "\u5BFC\u51FA", payload: { tab, snapshot: s, ...snapshot ? { known: snapshot } : {} }, defaultState: "ready", metadata: { initialProgress: 8, blockInteraction: s.tab !== tab, cancelOnDeactivate: true, cancelCapability: CANCEL12, cancelActionId: "cancel-growth", silentCancelErrorCodes: "ACTION_CANCELLED", runningMessage: `\u6B63\u5728\u51C6\u5907${title}`, runningLabel: "\u5BFC\u51FA\u4E2D", doneLabel: "\u9884\u89C8", doneTooltip: "\u5DF2\u5BFC\u51FA\uFF0C\u70B9\u51FB\u9884\u89C8", errorLabel: "\u91CD\u8BD5", referenceOutputFromCache: true, ...cache ? { ...tab !== s.tab ? { cacheTargetKey: cache.targetKey } : {}, cacheResourceKind: cache.resourceKind, cacheSourceIdentity: cache.sourceIdentity, cacheDateBucket: false, cacheLabel: title } : {} } }], metadata: { cardActionId: "download", doneAction: "preview" } };
    });
    const message = [...["item", "shop"].map((tab) => known[tab] ? `${titles2[tab]}\uFF1A${known[tab].start} \u81F3 ${known[tab].end}${known[tab].empty ? "\uFF0C\u5F53\u524D\u6682\u65E0\u6570\u636E" : ""}` : `${titles2[tab]}\uFF1A\u5BFC\u51FA\u65F6\u8BFB\u53D6\u5B9E\u9645\u5468\u671F`), s.selectedItem.id ? `\u5F53\u524D\u5546\u54C1\uFF1A${s.selectedItem.title}\uFF08${s.selectedItem.id}\uFF09` : ""].filter(Boolean).join("  \n") + "\n\n\u7528 **`@\u5546\u54C1\u6210\u4EA4\u589E\u957F`** \u770B\u5546\u54C1\u53D8\u5316\uFF0C\u7528 **`@\u5168\u5E97\u6210\u4EA4\u589E\u957F`** \u770B\u5168\u5E97\u53D8\u5316\u3002\u5168\u7AD9\u6210\u4EA4\u4E0D\u7B49\u4E8E\u5E7F\u544A\u5F52\u56E0\u6210\u4EA4\u3002";
    const result = { data: s, viewModel: { schemaVersion: 1, site: "generic", platform: "taobao-family", module: "wxt-site-growth", pageType: "seller-admin", identity: { key, stableKey: key, sourceUrl: c.url, sourceTitle: "\u4E07\u76F8\u53F0 \xB7 \u5168\u7AD9\u589E\u957F", entityType: "report", entityId: "site-growth" }, scope: { entityKey: key, cacheKey: identity13(s).targetKey }, refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" }, card: { title: "\u4E07\u76F8\u53F0 > \u573A\u666F\u7ED3\u6848", info: { title: "\u8D27\u54C1\u5168\u7AD9\u63A8\u5E7F > \u5168\u7AD9\u589E\u957F", tags: [s.shopName] }, sections: [{ id: "growth-exports", kind: "resources", title: "\u5BFC\u51FA\u62A5\u8868", resourceIds: resources.map((r) => r.id) }] }, resources, references: resources.map((r) => ({ token: `@${r.title}`, label: r.title, resourceId: r.id, bindToResource: true, onPrepareError: "stop" })), suggestions: ["item", "shop"].flatMap((tab, i) => known[tab]?.empty ? [] : [{ id: `analyze-${tab}`, ...question2(tab, known[tab]), requiredResources: [{ resourceId: resources[i].id, actionId: "download" }] }]), message, interaction: { composerEnabled: true } } };
    views10.set(id2, { current: s, known, result });
    if (views10.size > 30) views10.delete(views10.keys().next().value);
    return result;
  };
  return { id: "wxt:site-growth", match: (c) => isGrowth(c.url), extract: async (c) => {
    if (!isGrowth(c.url)) return null;
    try {
      while (true) {
        const result = await read10(c);
        if (result) return result;
        await c.sleep(1500);
        if (!isGrowth(String(await c.eval("location.href")))) return null;
      }
    } catch {
      return null;
    }
  }, actions: { [ACTION12]: actions.run, [CANCEL12]: actions.run }, observations: (c) => isGrowth(c.url) ? [{ id: "growth-state", mode: "poll", lifecycle: "page", intervalMs: 1500, runImmediately: true }] : [], observe: (c) => c.event.mode === "poll" ? read10(c) : Promise.resolve(null) };
}
var growthPage = createGrowthPage();

// packages/tx/wxt/scene-reports/model.ts
var titles3 = {
  "shop-insight": "\u8D27\u54C1\u6D1E\u5BDF > \u5168\u5E97\u6D1E\u5BDF",
  "universal-insight": "\u5168\u57DF\u6D1E\u5BDF > \u5168\u57DF\u6D1E\u5BDF",
  "grass-effect": "\u573A\u666F\u6D1E\u5BDF > \u79CD\u8349\u6548\u5E94",
  "channel-insight": "\u573A\u666F\u6D1E\u5BDF > \u573A\u666F\u6D1E\u5BDF",
  "item-insight": "\u8D27\u54C1\u6D1E\u5BDF > \u5355\u54C1\u6D1E\u5BDF",
  "crowd-insight": "\u4EBA\u7FA4\u6D1E\u5BDF > \u4EBA\u7FA4\u6D1E\u5BDF",
  "crowd-management": "\u4EBA\u7FA4\u6D1E\u5BDF > \u4EBA\u7FA4\u7BA1\u7406",
  "traffic-analysis": "\u5173\u952E\u8BCD\u6D1E\u5BDF > \u6D41\u91CF\u89E3\u6790",
  "market-competition": "\u5173\u952E\u8BCD\u6D1E\u5BDF > \u7ADE\u4E89\u89E3\u6790 > \u5E02\u573A\u7ADE\u4E89",
  "industry-opportunity": "\u5173\u952E\u8BCD\u6D1E\u5BDF > \u884C\u4E1A\u89E3\u6790 > \u884C\u4E1A\u65B0\u5546\u673A",
  "industry-flow": "\u5173\u952E\u8BCD\u6D1E\u5BDF > \u884C\u4E1A\u89E3\u6790 > \u884C\u4E1A\u6D41\u91CF\u9884\u6D4B",
  "union-daily": "\u5185\u5BB9\u8425\u9500 > \u77ED\u76F4\u8054\u52A8 > \u65E5\u5E38\u63A8\u5E7F\u7ED3\u6848",
  "competition-item": "\u4EBA\u7FA4\u63A8\u5E7F > \u7ADE\u4E89\u822A\u7EBF > \u5B9D\u8D1D\u7EF4\u5EA6\u7ADE\u4E89",
  cpse: "\u4EBA\u7FA4\u63A8\u5E7F > \u79CD\u8349\u6548\u679C\u8FFD\u8E2A",
  competition: "\u4EBA\u7FA4\u63A8\u5E7F > \u7ADE\u4E89\u822A\u7EBF > \u5E97\u94FA\u7EF4\u5EA6\u7ADE\u4E89",
  potential: "\u5173\u952E\u8BCD\u63A8\u5E7F > \u6295\u653E\u673A\u4F1A\u5206\u6790",
  best: "\u5173\u952E\u8BCD\u63A8\u5E7F > BEST\u65B9\u6CD5\u8BBA\u7ED3\u6848",
  intention: "\u5173\u952E\u8BCD\u63A8\u5E7F > \u610F\u56FE\u8FFD\u6295\u7ED3\u6848",
  starshop: "\u5E97\u94FA\u76F4\u8FBE",
  "video-value": "\u5185\u5BB9\u8425\u9500 > \u77ED\u89C6\u9891 > \u79CD\u8349\u6F5C\u5728\u6536\u76CA",
  "content-theme": "\u5185\u5BB9\u8425\u9500 > \u77ED\u89C6\u9891 > \u5185\u5BB9\u62C9\u65B0\u7ED3\u6848"
};
var sceneTitle = (s) => s.marketTab === "item" ? "\u5173\u952E\u8BCD\u6D1E\u5BDF > \u7ADE\u4E89\u89E3\u6790 > \u7ADE\u4E89\u5546\u54C1\u8DDF\u6295" : titles3[s.page];
function sceneRoute(url) {
  try {
    const u = new URL(url), [path, search = ""] = u.hash.split("?"), p = new URLSearchParams(search);
    if (u.origin !== "https://one.alimama.com" || u.pathname !== "/index.html" || u.username || u.password) return null;
    if (path === "#!/universal-insight/index" && p.get("bizCode") === "universalBP") return "universal-insight";
    if (path === "#!/cross-bp/grass-planting-effect/index" && p.get("bizCode") === "universalBP") return "grass-effect";
    if (path === "#!/insight-new/channel-launch/index" && p.get("bizCode") === "universalBP") return "channel-insight";
    if (path === "#!/cross-bp/item-insight/detail" && p.get("bizCode") === "universalBP") return "item-insight";
    if (path === "#!/dmp/item-insight") return "shop-insight";
    if (path === "#!/dmp/crowds") return "crowd-management";
    if (path === "#!/cross-bp/crowd-insight/insight" && p.get("bizCode") === "universalBP") return "crowd-insight";
    if (path === "#!/insight/search/traffic-analysis/index") return "traffic-analysis";
    if (path === "#!/insight/search/compete-analysis/index") return "market-competition";
    if (path === "#!/insight/search/industry-analysis/index" && p.get("tabView") === "new-business-opportunity") return "industry-opportunity";
    if (path === "#!/insight/search/industry-analysis/index" && (!p.has("tabView") || p.get("tabView") === "flow-forecast")) return "industry-flow";
    if (path === "#!/report/union_daily" && p.get("rptType") === "union_daily" && p.get("bizCode") === "onebpUnion") return "union-daily";
    if (path === "#!/report/cpse/index" && p.get("bizCode") === "onebpDisplay") return "cpse";
    if (path === "#!/report/hangxian" && (!p.has("reportTab") || p.get("reportTab") === "shop")) return "competition";
    if (path === "#!/report/hangxian" && p.get("reportTab") === "scene_value") return "competition-item";
    if (path === "#!/report/bidword/index" && p.get("mainTab") === "potential") return "potential";
    if (path === "#!/report/bidword/index" && p.get("mainTab") === "crowd") return "intention";
    if (path === "#!/report/bidword/index" && (!p.has("mainTab") || p.get("mainTab") === "best")) return "best";
    if (path === "#!/report/star-shop/index") return "starshop";
    if (path === "#!/report/brix_container" && p.get("rootCode") === "b_brix_report_short_video_zc" && p.get("bizCode") === "onebpShortVideo") return "video-value";
    if (path === "#!/report/content_theme/index" && p.get("bizCode") === "onebpShortVideo") return "content-theme";
    return null;
  } catch {
    return null;
  }
}
function validateScene(s) {
  if (!s?.ready || !s.account || !s.shopName || !s.datasets.length) throw Error("SCENE_NOT_READY");
  for (const d of s.datasets) {
    if (!d.key || !d.title || !d.period || !d.sections.length) throw Error("DATASET_INCOMPLETE");
    for (const section of d.sections) if (!section.columns.length || section.rows.some((r) => !r.id || r.cells.length !== section.columns.length) || new Set(section.rows.map((r) => r.id)).size !== section.rows.length) throw Error("SECTION_INCOMPLETE");
  }
}
var datasetIdentity = (s, d) => {
  const sections = s.page === "best" && d.key.startsWith("word-") ? d.sections.filter((x) => x.key !== "opportunities") : d.sections;
  const conditions4 = s.page === "best" ? { ...d.conditions, category: d.conditions.categoryId ? `\u7C7B\u76EEID ${d.conditions.categoryId}` : "\u5168\u90E8\u7C7B\u76EE" } : d.conditions;
  const sectionIdentity = s.page === "channel-insight" && d.key === "efficiency" ? [["combinations", ["\u7EC4\u5408", "\u7EC4\u5408\u6807\u7B7E", "\u6307\u6807", "\u672C\u5E97", "\u540C\u884C"]]] : s.page === "universal-insight" && /^channels-[123]$/.test(d.key) ? [["channels", ["\u4E0A\u7EA7\u6E20\u9053", "\u573A\u666F\u540D\u79F0", "\u884C\u7C7B\u578B", "\u6307\u6807", "\u672C\u671F", "\u5BF9\u6BD4\u671F", "\u53D8\u5316", ...d.conditions.benchmark ? ["\u540C\u884C\u672C\u671F", "\u540C\u884C\u5BF9\u6BD4\u671F", "\u540C\u884C\u53D8\u5316"] : []]]] : s.page === "crowd-insight" && d.key === "crowd-assets" ? sections.map((x) => [x.key, x.key === "assets" ? ["\u4EBA\u7FA4", "\u6307\u6807", "\u672C\u5E97", "\u524D\u65E5", "\u73AF\u6BD4", ...d.conditions.showPeer ? ["\u540C\u884C\u540C\u5C42\u7EA7\u5747\u503C"] : []] : x.columns]) : sections.map((x) => [x.key, x.columns]);
  return { targetKey: `wxt:scene:${s.page}:${hash(s.account)}`, resourceKind: `wxt.scene.${s.page}.${d.key}`, cacheDateBucket: false, sourceIdentity: hash([s.account, conditions4, s.page === "shop-insight" || s.page === "traffic-analysis" || s.marketTab === "item" ? d.key : s.page === "market-competition" ? d.key === "overview" ? "market-and-four-word-types" : d.key === "keywords" ? "selected-keyword-summary-ranking" : "selected-keyword-selected-item-comparison" : d.collection?.type === "stages" ? "three-stages" : sectionIdentity]) };
};
var conversationKey6 = (s) => {
  const { word: _word, itemId: _itemId, compareItemId: _compareItemId, ...marketScope } = s.scope;
  return `wxt:scene:${s.page}:${hash([s.account, s.page === "universal-insight" ? { attributionMode: s.scope.attributionMode, attributionScale: s.scope.attributionScale, benchmarkId: s.scope.benchmarkId } : s.page === "market-competition" ? marketScope : s.page === "traffic-analysis" ? { scope: s.scope, conditions: s.datasets[0].conditions } : s.scope])}`;
};
function datasetTable(s, d) {
  validateScene({ ...s, datasets: [d] });
  if (d.datePending) throw Error("DATE_NOT_READY");
  if (d.unavailable === "analyzing") throw Error("DATA_ANALYZING");
  if (d.unavailable === "empty") throw Error("NO_DATA");
  if (d.unavailable === "unselected") throw Error("WORD_NOT_SELECTED");
  if (!d.sections.some((x) => x.rows.length)) throw Error("NO_DATA");
  const rows = [[sceneTitle(s), d.title], ["\u5E97\u94FA", s.shopName], ["\u6570\u636E\u8303\u56F4", d.period], ...d.notes.map((n) => ["\u8BF4\u660E", n]), ...d.sections.flatMap((x) => [[], [x.title], x.columns, ...x.rows.length ? x.rows.map((r) => r.cells) : [["\u5F53\u524D\u8303\u56F4\u6682\u65E0\u6570\u636E"]]])];
  const width = Math.max(...rows.map((r) => r.length)), safe = d.period.replace(/[\\/:*?"<>|]/g, "-");
  return { fileName: `${d.title}_${s.marketTab === "item" ? ["item-flows", "item-pair"].includes(d.key) ? String(d.conditions.itemId) + "_" + (d.key === "item-pair" ? String(d.conditions.compareItemId) + "_" : "") : "" : s.page === "market-competition" && d.key !== "overview" ? String(d.conditions.word).replace(/[\\/:*?"<>|]/g, "-") + "_" + (d.key === "comparison" ? String(d.conditions.itemId) + "_" : "") : ""}${safe}.csv`, columns: Array.from({ length: width }, (_, i) => ({ key: String(i), header: "", format: "text" })), rows: rows.map((row) => Object.fromEntries(Array.from({ length: width }, (_, i) => [String(i), row[i] ?? ""]))) };
}

// packages/tx/wxt/scene-reports/shop-items.ts
var shopItemTitles = { "shop-items": "\u5168\u5E97\u5355\u54C1\u5217\u8868", "focused-items": "\u91CD\u70B9\u5173\u6CE8" };
var shopItemScope = (s) => canonical([s.account, s.datasets[1].conditions]);
function readShopItems(h, source = createShopItemListSource()) {
  const { find, state, text: text2, result } = h;
  result.ready = false;
  const path = "dmp-new/views/pages/items/overview-new/item-list";
  const nav = state(find(path)), el = find(path + "/index"), s = state(el);
  const common = result.datasets[1].conditions;
  if (!nav || !s || !["1", "2"].includes(String(s.type)) || String(nav.type) !== String(s.type)) return;
  if (![nav, s].every((x) => x.bizCode === "universalBP" && text2(x.endDate) === common.end && Number(x.period) === common.period)) return;
  const focus = String(s.type) === "2", key = focus ? "focused-items" : "shop-items", title = focus ? "\u91CD\u70B9\u5173\u6CE8" : "\u5168\u5E97\u5355\u54C1\u5217\u8868";
  if (!Array.isArray(s.list) || !Array.isArray(s.indicators) || !s.indicators.length || !Array.isArray(s.selectedInds) || JSON.stringify(s.indicators.map((f) => f.value)) !== JSON.stringify(s.selectedInds) || typeof s.benchmark !== "boolean") return;
  const page = Number(s.page), size = Number(s.pageSize), total = Number(s.pager?.total);
  if (Number(s.pager?.currentPage) !== page || !source.readPage(s.list, s.pager, page, size)) return;
  const values = (v) => (Array.isArray(v) ? v : v == null || v === "" ? [] : String(v).split(",")).map(text2).sort();
  const filters = { cateId: text2(s.cateId), keyword: text2(s.keyword), ...focus ? {} : { priceLevels: values(s.priceLevels), lifeStageCodes: values(s.lifeStageCodes), itemLabels: values(s.itemLabels) } };
  const order = JSON.stringify([text2(s.orderIndicator), text2(s.orderType)]);
  const query = JSON.stringify([result.account, common, String(s.type), filters, page, size, order]);
  const doc = document;
  const witnesses = doc.__wxtShopItemResults ??= /* @__PURE__ */ new WeakMap(), old = witnesses.get(el);
  if (old && old.query !== query && old.list === s.list) return;
  witnesses.set(el, { query, list: s.list });
  const clean = (v) => {
    const e = document.createElement("div");
    e.innerHTML = v == null ? "" : String(v);
    const t = text2(e.textContent);
    return ["-", "--", "\u2014"].includes(t) ? "" : t;
  };
  const fmt = (v, kind) => {
    if (v == null || v === "" || ["-", "--", "\u2014"].includes(String(v))) return "";
    const n = Number(v);
    if (!Number.isFinite(n)) throw Error("INVALID_ITEM_VALUE");
    if (kind === 2) return (Number((n * 100).toFixed(2)) === 0 ? "0.00" : (n * 100).toFixed(2)) + "%";
    if (kind === 1) return n.toFixed(2);
    if (kind !== 0) throw Error("INVALID_ITEM_UNIT");
    return String(n);
  };
  const growth = text2(s.growthRateText);
  if (growth !== "\u73AF\u6BD4") return;
  const fields = s.indicators.map((f) => ({ code: text2(f.value), name: text2(f.text), kind: Number(f.valueType), peer: s.benchmark && f.value !== "alipayAmt" && !f.disablePeerValue }));
  const labels2 = [];
  if (filters.cateId) {
    let id2 = filters.cateId;
    const names = [], seen = /* @__PURE__ */ new Set();
    while (id2 && !seen.has(id2)) {
      seen.add(id2);
      const c = s.cates?.find((c2) => text2(c2.value) === id2);
      if (!c) throw Error("CATEGORY_MISSING");
      names.unshift(text2(c.text));
      id2 = text2(c.pValue);
    }
    labels2.push(`\u7C7B\u76EE\uFF1A${names.join("-")}`);
  }
  if (filters.keyword) labels2.push(`\u641C\u7D22\uFF1A${filters.keyword}`);
  if (!focus) for (const [name, selected, source2, valueKey, textKey] of [
    ["\u4EF7\u683C\u5E26", values(s.priceLevels), s.pricesRange, "priceLevel", "priceRange"],
    ["\u6210\u957F\u9636\u6BB5", values(s.lifeStageCodes), s.LIFE_STAGE_CODE, "value", "text"],
    ["\u6D1E\u5BDF\u6807\u7B7E", values(s.itemLabels), s.labelList, "id", "name"]
  ]) {
    if (selected.length) labels2.push(`${name}\uFF1A${selected.map((id2) => {
      const option = source2?.find((o) => text2(o[valueKey]) === id2);
      if (!option) throw Error("FILTER_LABEL_MISSING");
      return text2(option[textKey]);
    }).join("\u3001")}`);
  }
  if (s.benchmark) labels2.push("\u67E5\u770B\u540C\u884C\u540C\u5C42\u5747\u503C");
  const strategyByItem = /* @__PURE__ */ new Map();
  for (const tr of Array.from(el.querySelectorAll('[mx-stickytable-wrapper="body"] tbody > tr'))) {
    if (tr.hasAttribute("mx-stickytable-operation")) continue;
    const item = state(find("dmp-new/views/common-module/item-info", tr))?.item;
    const cube = find("cross-club/views/pages/activityCenter/cube/index", tr), data = state(cube);
    if (!item || !cube || !data || !Array.isArray(data.channelParams?.itemIds) || data.channelParams.itemIds.length !== 1 || text2(data.channelParams.itemIds[0]) !== text2(item.id)) continue;
    const confirmed = [];
    let unresolved = false;
    for (const entry of Array.isArray(data.list) ? data.list : []) {
      const content = entry.properties?.data;
      if (!Array.isArray(content?.pageAttribute?.slotIndex)) {
        unresolved = true;
        continue;
      }
      for (const slot of content.pageAttribute.slotIndex) {
        const component = content.compList?.[slot], ext = component?.compExt;
        if (!ext || String(ext.isShow) === "0" || !clean(ext.text)) continue;
        const value = clean(ext.text), ids = values(ext.actionData?.itemIdList);
        if (ids.length === 1 && ids[0] === text2(item.id) && text2(cube.innerText).includes(value)) confirmed.push(value);
        else unresolved = true;
      }
    }
    strategyByItem.set(text2(item.id), { value: [...new Set(confirmed)].join("\uFF1B"), status: confirmed.length ? unresolved ? "\u90E8\u5206\u5DF2\u786E\u8BA4" : "\u5DF2\u786E\u8BA4" : "\u672A\u786E\u8BA4" });
  }
  const columns2 = ["\u5546\u54C1ID", "\u5546\u54C1\u540D\u79F0", "\u5546\u54C1\u94FE\u63A5", "\u4E0A\u67B6\u5929\u6570", "\u6D1E\u5BDF\u6807\u7B7E", "\u8BCA\u65AD\u7B56\u7565", "\u8BCA\u65AD\u7B56\u7565\u6838\u5BF9\u72B6\u6001", "\u751F\u547D\u5468\u671F", "\u652F\u4ED8\u91D1\u989D\u7C7B\u76EE\u6392\u540D", "\u652F\u4ED8\u91D1\u989D\u7C7B\u76EE\u6392\u540D\u8F8330\u5929\u524D", ...fields.flatMap((f) => [f.name, `${f.name}${growth}`, ...f.peer ? [`${f.name}\u540C\u884C\u540C\u5C42\u5747\u503C`] : []])];
  const rows = s.list.map((row) => {
    if (!text2(row.id) || typeof row.id === "number" && !Number.isSafeInteger(row.id) || !text2(row.name) || !Array.isArray(row.indicators)) throw Error("INVALID_ITEM");
    const strategy = strategyByItem.get(text2(row.id)) ?? { value: "", status: "\u672A\u786E\u8BA4" };
    return { id: text2(row.id), cells: [text2(row.id), text2(row.name), text2(row.detailUrl), fmt(row.onlineDays, 0), (row.itemLabelsV2 ?? []).map((l) => text2(l.name)).join("\u3001"), strategy.value, strategy.status, (row.lifeCycleList ?? []).map((l) => text2(l.lifeCycleDesc)).join("\u3001"), clean(row.cateRankDesc), clean(row.cateRankComparison), ...fields.flatMap((f) => {
      const i = source.readMetric(row, f.code);
      return [fmt(i.value, f.kind), fmt(i.growthRate, 2), ...f.peer ? [i.generalizedPeerValue != null ? text2(i.generalizedPeerValue) : fmt(i.peerValue, f.kind)] : []];
    })] };
  });
  result.shopItems = { key, filters };
  result.filterLabels.push(...labels2.map((label) => `${title}\uFF1A${label}`));
  result.datasets.push({
    key,
    title,
    period: result.datasets[0].period,
    conditions: { ...common, ...filters, benchmark: s.benchmark, indicators: fields.map((f) => f.code) },
    notes: [result.datasets[0].notes[0], ...labels2, "\u8BCA\u65AD\u7B56\u7565\u4EC5\u4FDD\u7559\u5DF2\u786E\u8BA4\u5C5E\u4E8E\u5F53\u524D\u5546\u54C1\u7684\u5EFA\u8BAE\uFF1B\u672A\u786E\u8BA4\u4E0D\u4EE3\u8868\u6CA1\u6709\u7B56\u7565\uFF0C\u5EFA\u8BAE\u4E2D\u7684\u5468\u671F\u4EE5\u539F\u6587\u4E3A\u51C6\u3002", ...!focus ? ["\u5546\u54C1\u8303\u56F4\uFF1A\u672C\u5E97\u6240\u6709\u65B0\u54C1\u53CA\u8FD130\u5929\u6709\u6210\u4EA4\u7684\u5546\u54C1\u3002"] : [], "\u751F\u547D\u5468\u671F\u4E0E\u652F\u4ED8\u91D1\u989D\u7C7B\u76EE\u6392\u540D\u4F7F\u7528\u8FD130\u5929\uFF1B\u6392\u540D\u53D8\u5316\u4E3A\u8F8330\u5929\u524D\u3002", ...fields.some((f) => f.code === "roi") ? ["\u8425\u9500\u63A8\u5E7FROI\u7684\u5F52\u56E0\u5468\u671F\u4E3A15\u5929\u3002"] : [], ...fields.some((f) => f.code === "rebuyRate" || f.code === "rebuyUv") ? ["\u590D\u8D2D\u6307\u6807\u4F7F\u7528\u6700\u8FD1180\u5929\u3002"] : []],
    sections: [{ key: "items", title, columns: columns2, rows }],
    ...total === 0 ? { unavailable: "empty" } : {},
    collection: { type: "shop-items", offset: (page - 1) * size, size, total, order }
  });
  result.ready = true;
}

// packages/tx/wxt/scene-reports/actions.ts
var import_plugins22 = require("@dabi/plugins");

// packages/tx/wxt/scene-reports/probe.ts
function readScene(page, reader) {
  const find = (path, root2 = document) => Array.from(root2.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === path);
  const state = (e) => Object.values(e?.vframe || {}).find((v) => typeof v?.updater?.get === "function")?.updater.get();
  const text2 = (x) => x == null ? "" : String(x).replace(/[\ue000-\uf8ff]/g, "").replace(/\s+/g, " ").trim();
  const list = (o) => Array.isArray(o) ? o : o && typeof o === "object" ? Reflect.ownKeys(o).filter((k) => typeof k === "string" && /^\d+$/.test(k)).map((k) => o[k]) : [];
  const copy = (o) => o == null || typeof o !== "object" ? typeof o === "function" ? void 0 : o : Array.isArray(o) ? o.map(copy) : Object.fromEntries(Reflect.ownKeys(o).filter((k) => typeof k === "string" && !/^(__|\$)/.test(k)).map((k) => [k, copy(o[k])]));
  const format = (x, f = "") => {
    if (x == null || x === "" || ["-", "--", "\u2014", "\u2013"].includes(String(x))) return "";
    if (typeof x === "number" && !Number.isFinite(x)) throw Error("INVALID_VALUE");
    if (f === "formatPer" && !String(x).includes("%")) {
      if (!Number.isFinite(Number(x))) throw Error("INVALID_VALUE");
      return (Number(x) * 100).toFixed(2) + "%";
    }
    if (f === "formatFloat" || f === "formatMoney") {
      if (!Number.isFinite(Number(x))) throw Error("INVALID_VALUE");
      return Number(x).toFixed(2);
    }
    return text2(x);
  };
  const result = { ready: false, page, account: "", shopName: "", scope: {}, datasets: [] };
  const root = (path) => {
    const s = state(find(path));
    if (!s) return null;
    result.account = text2(s.user?.meta?.memberId);
    result.shopName = text2(s.user?.meta?.nickName).split(/[:：]/, 1)[0].trim();
    return s;
  };
  const section = (key, title, fields, rows, id2) => ({ key, title, columns: fields.map((f) => f.name), rows: rows.map((r) => {
    const identity14 = id2(r), parts = Array.isArray(identity14) ? identity14 : [identity14];
    if (parts.some((x) => x == null || x === "" || typeof x === "number" && !Number.isSafeInteger(x))) throw Error("MISSING_RECORD_ID");
    return { id: JSON.stringify(identity14), cells: fields.map((f) => format(r[f.code], f.formater)) };
  }) });
  if (document.readyState !== "complete") return result;
  try {
    reader({ find, state, list, copy, text: text2, format, section, root, result });
  } catch {
    return { ...result, ready: false };
  }
  if (Array.from(document.querySelectorAll(".mx-loading-def")).some((e) => e.getClientRects().length > 0)) result.ready = false;
  return result;
}
var createProbe = (page, reader) => `(${readScene.toString()})(${JSON.stringify(page)},(${reader.toString()}))`;

// packages/tx/wxt/scene-reports/competition-follow.ts
function readCompetitionFollow(h, conversion) {
  const { root, find, state, text: text2, result } = h;
  const base = "onebp/views/pages/insight/search/compete-analysis/";
  const r = root(base + "index");
  if (!r || r.tab !== "item") return;
  result.marketTab = "item";
  const p = state(find(base + "tab-item")), s = state(find(base + "tab-item/item-compete"));
  const c = state(find(base + "item-compete-chart/index"));
  if (!p || !s?.params || s.loading || !Array.isArray(s.itemList) || !Array.isArray(s.excellentList)) return;
  for (const key of ["catelv2Id", "startTime", "endTime", "priceRange", "cmpCustLevel"]) if (text2(p[key]) !== text2(s.params[key])) return;
  const date2 = (v) => /^\d{4}-\d{2}-\d{2}$/.test(text2(v));
  if (!date2(p.startTime) || !date2(p.endTime) || !date2(p.max) || p.startTime > p.endTime || !text2(p.categoryText)) return;
  const fail2 = () => {
    throw Error("INCOMPLETE_FOLLOW_SOURCE");
  };
  const arr = (v) => Array.isArray(v) ? v : fail2();
  const clean = (v) => v == null || ["-", "--", "\u2014"].includes(String(v)) || /##.*##/.test(String(v)) ? "" : text2(v).replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ");
  const number = (v, places, scale = 1) => {
    if (!clean(v)) return "";
    if (!["string", "number"].includes(typeof v) || !Number.isFinite(Number(v))) return fail2();
    const n = Number(v) * scale, out = places == null ? String(n) : n.toFixed(places);
    return /^-0\.0+$/.test(out) ? out.slice(1) : out;
  };
  const pct2 = (v, scale = 100) => {
    const value = number(v, 2, scale);
    return value ? value + "%" : "";
  };
  const id2 = (v) => {
    const value = text2(v);
    if (!/^\d+$/.test(value) || typeof v === "number" && !Number.isSafeInteger(v)) return fail2();
    return value;
  };
  const rows = (v) => {
    const a = arr(v), ids = a.map((x) => id2(x.itemIds));
    if (new Set(ids).size !== ids.length || a.some((x) => !clean(x.itemName))) return fail2();
    return a;
  };
  const selected = clean(s.itemId), rival = clean(s.compareItemId);
  const own = rows(s.itemList), excellent = rows(s.excellentList);
  const item = own.find((x) => text2(x.itemIds) === selected);
  if (own.length && !item) return;
  if (item) {
    if (!c?.params || c.loading) return;
    for (const key of ["catelv2Id", "startTime", "endTime", "priceRange", "cmpCustLevel"]) if (text2(c.params[key]) !== text2(p[key])) return;
    if (text2(c.params.itemId) !== selected || text2(c.params.compareItemId) !== rival) return;
    if (text2(c.selectedItem?.[0]?.item?.itemIds) !== selected) return;
  }
  const flow = item ? s.compareListMap : { cmpOut: [], cmpIn: [] };
  if (!flow || !Array.isArray(flow.cmpOut) || !Array.isArray(flow.cmpIn)) return;
  const outgoing = rows(flow.cmpOut), incoming = rows(flow.cmpIn);
  if (item && JSON.stringify(arr(s.itemCompareList).map((x) => text2(x.itemIds))) !== JSON.stringify(arr(flow[s.cmpId]).map((x) => text2(x.itemIds)))) return;
  const peer = s.compareItem?.[0]?.item;
  if (rival && (!peer || text2(peer.itemIds) !== rival || text2(c?.compareItem?.[0]?.item?.itemIds) !== rival || !clean(peer.itemName))) return;
  const price = clean(p.priceRange), tier = clean(p.cmpCustLevel);
  const priceName = price ? clean(arr(p.priceRangeList).find((x) => text2(x.value) === price)?.text) : "";
  const tierName = tier ? clean(arr(p.cmpCustLevelList).find((x) => text2(x.value) === tier)?.text) : "";
  if (price && !priceName || tier && !tierName) return;
  const common = { tab: "item", categoryId: id2(p.catelv2Id), start: text2(p.startTime), end: text2(p.endTime), priceRange: price, tier };
  const period9 = `${common.start} \u81F3 ${common.end}`;
  const labels2 = [`\u7C7B\u76EE\uFF1A${clean(p.categoryText)}`, ...priceName ? [`\u4EF7\u683C\u533A\u95F4\uFF1A${priceName}`] : [], ...tierName ? [`\u7ADE\u54C1\u5546\u5BB6\u5C42\u7EA7\uFF1A${tierName}`] : []];
  result.scope = { ...common, itemId: selected, compareItemId: rival };
  result.filterLabels = [...labels2, `\u6C47\u603B\u5468\u671F\uFF1A${period9}`, `\u4F18\u79C0\u5B9D\u8D1D\u9875\u9762\u7EDF\u8BA1\u65E5\uFF1A${p.max}\uFF08\u699C\u5355\u540C\u65F6\u6309\u6C47\u603B\u5468\u671F\u7B5B\u9009\uFF09`, "\u7ADE\u54C1\u6D41\u5931\u4E0E\u6D41\u5165\uFF1A\u5F53\u524D\u9009\u4E2D\u7684\u672C\u5E97\u5B9D\u8D1D", "\u7ADE\u54C1\u5BF9\u6BD4\uFF1A\u5F53\u524D\u672C\u5E97\u5B9D\u8D1D\u4E0E\u7ADE\u54C1"];
  const sections = (key, title, columns2, data) => ({ key, title, columns: columns2, rows: data });
  const ranked = (a, fields, format) => sections("ranking", "\u5B9D\u8D1D\u6392\u884C\u699C", ["\u6392\u540D", "\u5B9D\u8D1DID", "\u5B9D\u8D1D\u5B8C\u6574\u540D\u79F0", ...fields], a.map((x, i) => ({ id: id2(x.itemIds), cells: [String(i + 1), id2(x.itemIds), clean(x.itemName), ...format(x)] })));
  const notes = ["\u4FDD\u7559\u7F51\u7AD9\u63D0\u4F9B\u7684\u5B8C\u6574\u699C\u5355\uFF0C\u4E0D\u4EE3\u8868\u5168\u90E8\u5E02\u573A\u5546\u54C1\u3002\u7F3A\u503C\u7559\u7A7A\u30010\u4FDD\u7559\uFF1B\u7F51\u7AD9\u63D0\u4F9B\u7684\u533A\u95F4\u4FDD\u6301\u539F\u6837\u3002", "\u6587\u4EF6\u4E3A\u5F53\u524D\u6761\u4EF6\u7684\u4FDD\u5B58\u5FEB\u7167\uFF1B\u5207\u56DE\u76F8\u540C\u6761\u4EF6\u6062\u590D\u539F\u6587\u4EF6\uFF0C\u9700\u8981\u66F4\u65B0\u65F6\u5220\u9664\u5BF9\u5E94\u6587\u4EF6\u540E\u91CD\u65B0\u4E0B\u8F7D\u3002"];
  const make = (key, title, conditions4, filePeriod, content, extra, empty) => ({ key, title, period: filePeriod, conditions: conditions4, sections: content, notes: [...labels2, `\u7EDF\u8BA1\u5468\u671F\uFF1A${filePeriod}`, ...extra, ...notes], ...empty ? { unavailable: "empty" } : {} });
  const ownDataset = make("own-items", "\u6211\u7684\u5B9D\u8D1D\u6392\u884C", common, period9, [ranked(own, ["\u5173\u952E\u8BCD\u63A8\u5E7F\u82B1\u8D39\uFF08\u5143\uFF09", "\u5C55\u73B0\u91CF", "\u603B\u6210\u4EA4\u91CF", "\u7ADE\u54C1\u6D41\u5931\u5EA6", "\u7ADE\u54C1\u6D41\u5165\u5EA6"], (x) => [number(x.charge, 2), number(x.impression), number(x.alipayInshopNum), number(x.competeFlowoutCnt), number(x.competeFlowinCnt)])], ["\u4EC5\u5C55\u793A\u5173\u952E\u8BCD\u63A8\u5E7F\u4E0B\u7684\u5B9D\u8D1D\u6295\u653E\u60C5\u51B5\u3002\u7ADE\u54C1\u6D41\u5931\u3001\u6D41\u5165\u4E3A\u7AD9\u5185\u6210\u4EA4\uFF08\u542B\u81EA\u7136\u548C\u4ED8\u8D39\uFF09\u7684\u6307\u6570\u5316\u8BBF\u5BA2\u6307\u6807\u3002"], !own.length);
  const flowSections = [["cmpOut", "\u6D41\u5931\u7ADE\u54C1\u699C\u5355", outgoing, "\u6D41\u5931\u5EA6"], ["cmpIn", "\u6D41\u5165\u7ADE\u54C1\u699C\u5355", incoming, "\u6D41\u5165\u5EA6"]];
  const flowDataset = make(
    "item-flows",
    "\u7ADE\u54C1\u6D41\u5931\u4E0E\u6D41\u5165",
    { tab: "item", categoryId: common.categoryId, start: common.start, end: common.end, itemId: selected },
    period9,
    flowSections.map(([key, title, a, metric]) => sections(key, title, ["\u6392\u540D", "\u7ADE\u54C1ID", "\u7ADE\u54C1\u5B8C\u6574\u540D\u79F0", metric], a.map((x, i) => ({ id: id2(x.itemIds), cells: [String(i + 1), id2(x.itemIds), clean(x.itemName), number(x.flowCnt)] })))),
    [`\u672C\u5E97\u5B9D\u8D1DID\uFF1A${selected}`, `\u672C\u5E97\u5B9D\u8D1D\u5B8C\u6574\u540D\u79F0\uFF1A${clean(item?.itemName)}`, "\u5408\u5E76\u5F53\u524D\u9009\u4E2D\u672C\u5E97\u5B9D\u8D1D\u7684\u6D41\u5931\u3001\u6D41\u5165\u699C\u5355\uFF0C\u4E0D\u904D\u5386\u5176\u4ED6\u672C\u5E97\u5B9D\u8D1D\u3002\u6D41\u5931\u5EA6\u4E0E\u6D41\u5165\u5EA6\u4E3A\u6307\u6570\u5316\u6570\u636E\uFF0C\u4E0D\u7B49\u540C\u6210\u4EA4\u91CF\u3002"],
    !outgoing.length && !incoming.length
  );
  const excellentDataset = make("excellent-items", "\u7C7B\u76EE\u4F18\u79C0\u5B9D\u8D1D", { ...common, date: text2(p.max) }, `${p.max}\uFF08\u9875\u9762\u7EDF\u8BA1\u65E5\uFF09\uFF0C\u7B5B\u9009\u5468\u671F${period9}`, [
    ranked(excellent, ["\u63A8\u8350\u7406\u7531", "\u6D41\u91CF\u589E\u901F\uFF08\u5468\u73AF\u6BD4\uFF09", "\u4EA4\u6613\u589E\u901F\uFF08\u5468\u73AF\u6BD4\uFF09", "\u65E5\u5747\u9500\u91CF"], (x) => [clean(x.recInfo), clean(x.impressionWowGrade), clean(x.alipayCntWowGrade), clean(x.alipayInshopNumRateForMatter)])
  ], ["\u9875\u9762\u6807\u6CE8\u7EDF\u8BA1\u65E5\u4E3A\u524D\u5929\uFF0C\u4F46\u5B9E\u9645\u699C\u5355\u540C\u65F6\u53D7\u4E0A\u65B9\u6C47\u603B\u5468\u671F\u7B5B\u9009\uFF1B\u4E24\u8005\u5206\u522B\u4FDD\u7559\u3002\u6D41\u91CF\u53CA\u4EA4\u6613\u589E\u901F\u5305\u542B\u81EA\u7136\u548C\u4ED8\u8D39\u3002"], !excellent.length);
  const pairSections = [];
  const add = (key, title, columns2) => {
    const section = sections(key, title, columns2, []);
    pairSections.push(section);
    return (identity14, cells) => section.rows.push({ id: JSON.stringify(identity14), cells });
  };
  const core = add("core", "\u7ADE\u54C1\u5BF9\u6BD4\u6838\u5FC3\u6307\u6807", ["\u6307\u6807", "\u6211\u7684\u5B9D\u8D1D", "\u76F8\u5BF9\u7ADE\u54C1\u589E\u51CF", "\u7F51\u7AD9\u8BC4\u4EF7"]);
  const metrics = add("diagnosis", "\u6D41\u91CF\u4E0E\u70B9\u51FB\u8BCA\u65AD", ["\u533A\u57DF", "\u6307\u6807", "\u6570\u503C", "\u6307\u6807\u8BF4\u660E"]);
  const interpretation = add("interpretation", "\u7F51\u7AD9\u5BF9\u6BD4\u89E3\u8BFB", ["\u533A\u57DF", "\u89E3\u8BFB"]);
  const quality = add("creative", "\u521B\u610F\u8D28\u91CF", ["\u76F8\u5BF9\u7ADE\u54C1\u70B9\u51FB\u7387", "\u521B\u610F\u6570\u91CF"]);
  const crowds = add("crowd", "\u6838\u5FC3\u4EBA\u7FA4\u6210\u4EA4\u91CF\u5360\u6BD4", ["\u4EBA\u7FA4\u7EF4\u5EA6", "\u4EBA\u7FA4\u5206\u7EC4", "\u6211\u7684\u5B9D\u8D1D", "\u7ADE\u54C1\u5B9D\u8D1D"]);
  const coverage = add("coverage", "\u533A\u57DF\u8986\u76D6\u60C5\u51B5", ["\u533A\u57DF", "\u72B6\u6001"]);
  if (item && rival) {
    const tab = c.compareTab?.properties?.data?.compList?.["7264524"]?.compExt;
    if (!tab || !Array.isArray(tab.fiedList) || !tab.list || typeof tab.list !== "object") return;
    if (JSON.stringify(tab.list) !== JSON.stringify(c.competeList)) return;
    for (const [key, title, rate2] of [["alipayInshopNum", "\u603B\u6210\u4EA4\u91CF", false], ["impression", "\u5C55\u73B0\u91CF", false], ["ctr", "\u70B9\u51FB\u7387", true], ["cvr", "\u70B9\u51FB\u8F6C\u5316\u7387", true]]) {
      const f = tab.fiedList.find((x) => x.title === title);
      if (!f) return;
      const compare = arr(f.compareArray).map((x) => clean(x.compareText).replace(/^对比竞品\s*/, "").trim()).filter(Boolean).join("\uFF1B");
      const formattedCompare = /^[-+]?\d+(\.\d+)?%$/.test(compare) ? pct2(compare.slice(0, -1), 1) : compare === "-" ? "" : compare;
      core(key, [title, rate2 ? pct2(tab.list[key]) : number(tab.list[key]), formattedCompare, arr(f.iconArray).filter((x) => String(x.isContent) === "1").map((x) => clean(x.iconContent)).join("\u3001")]);
    }
    const areas = { scaleImpressionsText: "\u8986\u76D6\u6D41\u91CF\u89C4\u6A21", chanceImpressionsText: "\u5C55\u73B0\u6982\u7387", scaleClickText: "\u5C55\u73B0\u6392\u540D", qualityClickText: "\u521B\u610F\u8D28\u91CF" };
    for (const [key, area] of Object.entries(areas)) {
      const block = c.cartparkTextMap?.[key];
      if (!block?.compExt?.columns) return;
      const components = arr(block.compExt.columns).flatMap((x) => arr(x.compList));
      let count2 = 0;
      for (const component of components) {
        const ext = component.compExt;
        if (!ext || String(ext.isShow) === "0") continue;
        if (component.viewPath?.endsWith("/summary-card")) {
          if (!ext.data || !Array.isArray(ext.fieldList)) return;
          for (const f of ext.fieldList) {
            if (String(f.isShow) === "0" || f.hideNum) continue;
            if (ext.data.startTime && text2(ext.data.startTime) !== common.start || ext.data.endTime && text2(ext.data.endTime) !== common.end) return;
            const value = f.formater === "formatPer" ? pct2(ext.data[f.code]) : number(ext.data[f.code], /点击花费|点击成本/.test(f.name) ? 4 : f.formater === "formatFloat" ? 2 : void 0);
            metrics([key, f.code], [area, clean(f.name), value, clean(f.description)]);
            count2++;
          }
        }
        if (component.viewPath?.endsWith("/text-lines")) {
          const parts = arr(ext.list).filter((x) => String(x.isShow) !== "0").flatMap((x) => arr(x.items)).filter((x) => String(x.isShow) !== "0" && x.itemConfig?.type === "text").map((x) => clean(x.itemConfig.text)).filter(Boolean);
          if (parts.length) interpretation([key, component.compKey], [area, parts.join(" ")]);
        }
      }
      coverage(key, [area, count2 ? "\u5DF2\u91C7\u96C6\uFF1B\u65E0\u6CD5\u5BF9\u6BD4\u65F6\u4E0D\u63A8\u7B97\u7ADE\u54C1\u6570\u503C" : "\u5F53\u524D\u672A\u63D0\u4F9B\u6570\u636E"]);
    }
    const creative = c.cartparkColumn?.qualityClickChart?.compExt?.chartGroup?.find((x) => String(x.chartId) === "37");
    if (!creative) return;
    for (const row of arr(creative.data)) quality(clean(row.field), [clean(row.field), number(row.value)]);
    const rate = conversion ?? c.cartparkRate;
    for (const [key, title] of [["gender", "\u6027\u522B"], ["age", "\u5E74\u9F84"], ["level", "\u8D2D\u4E70\u529B"], ["price", "\u7B14\u5355\u4EF7"]]) {
      const block = rate?.[key];
      if (!block?.compExt?.columns) return;
      const children2 = arr(block.compExt.columns).flatMap((x) => arr(x.compList));
      let supplied = false;
      if (key === "gender") {
        const gender = children2.find((x) => x.viewPath?.endsWith("/gender"))?.compExt;
        if (!gender) return;
        for (const [index, name] of ["\u7537", "\u5973"].entries()) {
          const values = ["\u6211\u7684\u5B9D\u8D1D", "\u7ADE\u54C1\u5B9D\u8D1D"].map((role) => {
            const group = arr(gender.progressList).find((x) => x.name === role);
            return group ? pct2(arr(group.ratioList)[index]?.ratio, 1) : "";
          });
          if (values.some(Boolean)) {
            crowds([key, name], [title, name, ...values]);
            supplied = true;
          }
        }
      } else {
        const chart = children2.find((x) => x.compExt?.chartGroup)?.compExt?.chartGroup?.find((x) => String(x.chartId) === "44");
        if (!chart) return;
        for (const row of arr(chart.data)) {
          if (!clean(row.field)) continue;
          if (!("my" in row) && !("compare" in row)) return;
          const values = [pct2(row.my), pct2(row.compare)];
          crowds([key, clean(row.field)], [title, clean(row.field), ...values]);
          supplied ||= values.some(Boolean);
        }
      }
      coverage(key, [title + "\u6210\u4EA4\u91CF\u5360\u6BD4", supplied ? "\u5DF2\u91C7\u96C6\uFF0C\u672A\u63D0\u4F9B\u5B57\u6BB5\u7559\u7A7A" : "\u5F53\u524D\u672A\u63D0\u4F9B\u6570\u636E"]);
    }
  }
  const pairDataset = make(
    "item-pair",
    "\u7ADE\u54C1\u5BF9\u6BD4\u5206\u6790",
    { ...common, itemId: selected, compareItemId: rival },
    period9,
    pairSections,
    [`\u672C\u5E97\u5B9D\u8D1D\uFF1A${clean(item?.itemName)}\uFF08${selected}\uFF09`, `\u7ADE\u54C1\u5B9D\u8D1D\uFF1A${clean(peer?.itemName)}\uFF08${rival}\uFF09`, "\u4EC5\u5F53\u524D\u9009\u4E2D\u7684\u672C\u5E97\u5B9D\u8D1D\u4E0E\u7ADE\u54C1\uFF0C\u5305\u542B\u6838\u5FC3\u6307\u6807\u3001\u6D41\u91CF\u4E0E\u70B9\u51FB\u8BCA\u65AD\u3001\u521B\u610F\u8D28\u91CF\u53CA\u4EBA\u7FA4\u5BF9\u6BD4\u3002", "\u5BF9\u6BD4\u6838\u5FC3\u6307\u6807\u4E3A\u76F8\u5BF9\u7ADE\u54C1\u589E\u51CF\uFF0C\u4EBA\u7FA4\u4E3A\u6210\u4EA4\u91CF\u5360\u6BD4\u3002\u4E0D\u540C\u533A\u57DF\u4F7F\u7528\u5404\u81EA\u7684\u6307\u6807\uFF0C\u4E0D\u7528\u699C\u5355\u6570\u503C\u4EE3\u66FF\u8BCA\u65AD\uFF1B\u7F51\u7AD9\u65E0\u6CD5\u5BF9\u6BD4\u65F6\u4E0D\u63A8\u7B97\u7ADE\u54C1\u6570\u503C\u3002"],
    !item || !rival
  );
  result.datasets = [ownDataset, flowDataset, excellentDataset, pairDataset];
  result.ready = true;
}
async function requestFollowConversion(expected, read10) {
  const check = () => {
    const current2 = read10();
    if (!current2.ready || current2.marketTab !== "item" || current2.account !== expected.account || JSON.stringify(current2.scope) !== JSON.stringify(expected.scope)) throw Error("ACTION_CANCELLED");
    return current2;
  };
  check();
  const e = Array.from(document.querySelectorAll("[mx-view]")).find((e2) => e2.getAttribute("mx-view")?.split("?")[0] === "onebp/views/pages/insight/search/compete-analysis/item-compete-chart/index");
  const view = Object.values(e?.vframe ?? {}).find((v) => typeof v?.updater?.get === "function");
  const c = view?.updater.get(), p = c?.params;
  if (!p?.itemId || !p.compareItemId || !c.competeList) throw Error("NO_DATA");
  if (String(c.competeIndex) === "3") return check();
  const { cubeData } = await view.onebpmV({ moduleId: 6445, moduleCode: "compMap", params: {
    myItemId: p.itemId,
    compareItemId: p.compareItemId,
    catelv2Id: p.catelv2Id,
    priceRange: p.priceRange,
    cmpCustLevel: p.cmpCustLevel,
    startTime: p.startTime,
    endTime: p.endTime,
    alipayInshopNum: c.competeList.alipayInshopNum,
    compareAlipayInshopNum: c.competeList.compareAlipayInshopNum
  } });
  check();
  if (!cubeData || !["gender", "age", "level", "price"].every((k) => cubeData[k])) throw Error("INCOMPLETE_FOLLOW_SOURCE");
  return read10(cubeData);
}
var followConversionScript = (s) => `(${requestFollowConversion.toString()})(${JSON.stringify({ account: s.account, scope: s.scope })},(conversion)=>(${readScene.toString()})('market-competition',(h)=>(${readCompetitionFollow.toString()})(h,conversion)))`;

// packages/tx/wxt/scene-reports/market-collection.ts
var wordTypes = { B: "\u5E97\u94FA\u4E13\u6709\u8BCD", E: "\u7C7B\u76EE\u7CBE\u51C6\u8BCD", S: "\u884C\u4E1A\u70ED\u95E8\u8BCD", T: "\u8D8B\u52BF\u673A\u4F1A\u8BCD" };
var fail = () => {
  throw Error("INCOMPLETE_SOURCE");
};
var array = (v) => Array.isArray(v) ? v : fail();
var object3 = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : fail();
var text = (v) => v == null || /^##.*##$/.test(String(v)) || ["-", "--", "\u2014"].includes(String(v)) ? "" : String(v).trim();
var num = (v) => {
  const t = text(v);
  if (!t) return null;
  if (!["number", "string"].includes(typeof v) || !Number.isFinite(Number(t))) return fail();
  return Number(t);
};
var fixed = (v, places = 2, multiplier = 1) => {
  const n = num(v);
  if (n === null) return "";
  const s = (n * multiplier).toFixed(places);
  return /^-0\.0+$/.test(s) ? s.slice(1) : s;
};
var pct = (v, scale = 100) => {
  const s = fixed(v, 2, scale);
  return s ? s + "%" : "";
};
var count = (v) => {
  const n = num(v);
  return n === null ? "" : String(n);
};
var plain = (v) => text(v).replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
var id = (v) => {
  const s = text(v);
  if (!/^\d+$/.test(s) || typeof v === "number" && !Number.isSafeInteger(v)) return fail();
  return s;
};
var unique = (rows, key) => {
  const ids = rows.map(key);
  if (ids.some((k) => !k) || new Set(ids).size !== ids.length) fail();
  return rows;
};
var graph = (v, chartId) => {
  const charts = array(object3(v).chartGroup), g = charts.find((g2) => String(g2.chartId) === chartId);
  if (!g) return fail();
  return array(g.data);
};
var children = (v) => v == null ? [] : array(object3(v.compExt).columns).flatMap((c) => array(c.compList));
var card = (v) => {
  if (v == null) return {};
  const cards = children(v).filter((c) => c.viewPath?.endsWith("/summary-card"));
  if (cards.length !== 1) return fail();
  return object3(cards[0].compExt.data);
};
var dateRows = (rows, scope15) => unique(array(rows), (r) => {
  const d = text(r.thedate);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d < scope15.start || d > scope15.end) return fail();
  return d;
}).slice().sort((a, b) => text(a.thedate).localeCompare(text(b.thedate)));
var median = (rows, field) => {
  const values = rows.map((r) => num(r[field]) ?? fail()).sort((a, b) => a - b), n = values.length;
  return n ? (values[Math.floor((n - 1) / 2)] + values[Math.floor(n / 2)]) / 2 : 0;
};
function marketWords(chart, type) {
  if (String(chart?.chartId) !== "42") return fail();
  return unique(array(chart.data), (r) => {
    if (r.wordType !== type || !text(r.displayWord)) return fail();
    return text(r.displayWord);
  });
}
function marketItems(result) {
  return unique(array(result?.list), (r) => {
    if (!text(r.itemName)) return fail();
    return id(r.itemIds);
  });
}
function marketDataset(s, evidence, datasetKey) {
  const sections = [];
  const section = (key, title, columns2) => {
    const out = { key, title, columns: columns2, rows: [] };
    sections.push(out);
    return (identity14, cells) => out.rows.push({ id: JSON.stringify(identity14), cells });
  };
  const total = object3(evidence.summary.total);
  const summary = object3(evidence.summary.summary);
  const overview = section("total", "\u5E02\u573A\u6E17\u900F\u7387\u6982\u51B5", ["\u5E02\u573A\u6E17\u900F\u7387", "\u5E02\u573A\u6392\u540D\uFF08\u524D\uFF09"]);
  if (Object.keys(total).length) overview("total", [text(total.marketShareGrade), pct(total.rank)]);
  const types = section("types", "\u56DB\u7C7B\u8BCD\u6982\u51B5", ["\u8BCD\u7C7B\u578B", "\u672C\u5E97\u5E02\u573A\u6E17\u900F\u7387", "\u6807\u6746\u5E02\u573A\u6E17\u900F\u7387", "\u672C\u5E97\u5F15\u5BFCGMV\u5360\u6BD4", "\u6807\u6746\u5F15\u5BFCGMV\u5360\u6BD4"]);
  const shops = unique(array(summary.shop), (r) => text(r.md_word_type)), compares = unique(array(summary.compare), (r) => text(r.md_word_type));
  for (const r of [...shops, ...compares]) if (!wordTypes[r.md_word_type] || id(r.cate_level2_id) !== s.scope.categoryId) fail();
  for (const [type, name] of datasetKey === "overview" ? Object.entries(wordTypes) : []) {
    const a = shops.find((r) => r.md_word_type === type) ?? {}, b = compares.find((r) => r.md_word_type === type) ?? {};
    types(type, [name, text(a.marketShareGrade), text(b.marketShareGrade), pct(a.leadAdGmvRate), pct(b.leadAdGmvRate)]);
    const chart = evidence.types[type].chart, rows = marketWords(chart, type), x = median(rows, "sePvCnt"), y = median(rows, "adgroupCnt");
    const variables = !rows.length ? { axiosName: {} } : typeof chart.variables === "string" ? JSON.parse(chart.variables) : object3(chart.variables);
    const names = object3(variables.axiosName);
    const add = section(`words-${type}`, `${name}\u660E\u7EC6`, ["\u5173\u952E\u8BCD", "\u5E02\u573A\u641C\u7D22\u6307\u6570", "\u7ADE\u4E89\u6307\u6570", "\u672C\u5E97\u5E02\u573A\u6E17\u900F\u7387", "\u6807\u6746\u5E02\u573A\u6E17\u900F\u7387", "\u6E17\u900F\u7387\u5BF9\u6BD4", "\u9875\u9762\u8C61\u9650", "\u641C\u7D22\u6307\u6570\u5206\u754C", "\u7ADE\u4E89\u6307\u6570\u5206\u754C"]);
    for (const r of rows) {
      const xx = num(r.sePvCnt), yy = num(r.adgroupCnt);
      const quadrant = xx === x || yy === y ? "\u5206\u754C\u7EBF\u4E0A" : text(names[(xx > x ? "right" : "left") + (yy > y ? "Top" : "Bottom")]);
      if (!quadrant) fail();
      add(r.displayWord, [text(r.displayWord), count(r.sePvCnt), count(r.adgroupCnt), text(r.marketShareGrade), text(r.targetMarketShareGrade), r.compareTarget === true ? "\u9AD8\u4E8E\u6807\u6746" : r.compareTarget === false ? "\u4F4E\u4E8E\u6807\u6746" : "", quadrant, count(x), count(y)]);
    }
  }
  const coverage = section("coverage", "\u7EC6\u5206\u5173\u952E\u8BCD\u8986\u76D6\u60C5\u51B5", ["\u5173\u952E\u8BCD", "\u5B9D\u8D1D\u6570\u91CF", "\u91C7\u96C6\u8303\u56F4"]);
  const ws = section("word-summary", "\u8BCD\u4E0B\u5E97\u94FA\u6982\u51B5", ["\u5173\u952E\u8BCD", "\u4E3B\u4F53", "\u8BCD\u5E02\u573A\u6E17\u900F\u7387", "\u8BCD\u5E02\u573A\u6E17\u900F\u7387\u6392\u540D\uFF08\u524D\uFF09", "\u5173\u952E\u8BCD\u5C55\u73B0\u91CF", "\u5173\u952E\u8BCD\u70B9\u51FB\u7387", "\u5173\u952E\u8BCD\u8F6C\u5316\u7387"]);
  const wt = section("word-trend", "\u8BCD\u4E0B\u5E97\u94FA\u9010\u65E5\u8D8B\u52BF", ["\u5173\u952E\u8BCD", "\u65E5\u671F", "\u4E3B\u4F53", "\u8BCD\u5E02\u573A\u6E17\u900F\u7387", "\u8BCD\u5E02\u573A\u6E17\u900F\u7387\u6392\u540D\uFF08\u524D\uFF09", "\u5173\u952E\u8BCD\u5C55\u73B0\u91CF", "\u5173\u952E\u8BCD\u70B9\u51FB\u7387", "\u5173\u952E\u8BCD\u8F6C\u5316\u7387"]);
  const wr = section("ranking", "\u8BCD\u4E0B\u5B9D\u8D1D\u6392\u884C\u699C\uFF08\u81EA\u9009\u8BCD1\u65E5\u5F52\u56E0\uFF0C\u4E0D\u542B\u6D41\u91CF\u667A\u9009\uFF09", ["\u5173\u952E\u8BCD", "\u6392\u540D", "\u5B9D\u8D1DID", "\u5B9D\u8D1D\u5B8C\u6574\u540D\u79F0", "\u5173\u952E\u8BCD\u603B\u6210\u4EA4\u91CF", "\u5173\u952E\u8BCD\u63A8\u5E7F\u82B1\u8D39\uFF08\u5143\uFF09", "\u5173\u952E\u8BCD\u5C55\u73B0\u91CF", "\u5173\u952E\u8BCD\u70B9\u51FB\u7387", "\u5173\u952E\u8BCD\u8F6C\u5316\u7387"]);
  const core = section("core", "\u8BCD\u4E0B\u5B9D\u8D1D\u540C\u884C\u5BF9\u6BD4", ["\u5173\u952E\u8BCD", "\u5B9D\u8D1DID", "\u5B9D\u8D1D\u5B8C\u6574\u540D\u79F0", "\u6307\u6807", "\u6211\u7684\u5B9D\u8D1D", "\u76F8\u5BF9\u76F8\u4F3C\u5B9D\u8D1D\u589E\u51CF", "\u76F8\u5BF9\u5934\u90E8\u5B9D\u8D1D\u589E\u51CF", "\u7F51\u7AD9\u8BC4\u4EF7"]);
  const diagnosis = section("diagnosis", "\u8BCD\u4E0B\u5B9D\u8D1D\u6D41\u91CF\u4E0E\u70B9\u51FB\u8BCA\u65AD", ["\u5173\u952E\u8BCD", "\u5B9D\u8D1DID", "\u5B9D\u8D1D\u5B8C\u6574\u540D\u79F0", "\u533A\u57DF", "\u6307\u6807", "\u6211\u7684\u5B9D\u8D1D", "\u76F8\u4F3C\u5B9D\u8D1D", "\u5934\u90E8\u5B9D\u8D1D", "\u7F51\u7AD9\u8BC4\u4EF7"]);
  const daily = section("auction-trend", "\u8BCD\u4E0B\u5B9D\u8D1D\u7ADE\u4EF7\u6B21\u6570\u9010\u65E5\u8D8B\u52BF", ["\u5173\u952E\u8BCD", "\u5B9D\u8D1DID", "\u5B9D\u8D1D\u5B8C\u6574\u540D\u79F0", "\u65E5\u671F", "\u6211\u7684\u5B9D\u8D1D", "\u76F8\u4F3C\u5B9D\u8D1D", "\u5934\u90E8\u5B9D\u8D1D"]);
  const quality = section("creative", "\u8BCD\u4E0B\u5B9D\u8D1D\u521B\u610F\u8D28\u91CF\u5206\u7EC4", ["\u5173\u952E\u8BCD", "\u5B9D\u8D1DID", "\u5B9D\u8D1D\u5B8C\u6574\u540D\u79F0", "\u76F8\u5BF9\u76F8\u4F3C\u5B9D\u8D1D\u70B9\u51FB\u7387", "\u521B\u610F\u6570\u91CF"]);
  const crowd = section("crowd", "\u8BCD\u4E0B\u5B9D\u8D1D\u6838\u5FC3\u4EBA\u7FA4\uFF08\u6210\u4EA4\u91CF\u5360\u6BD4\uFF09", ["\u5173\u952E\u8BCD", "\u5B9D\u8D1DID", "\u5B9D\u8D1D\u5B8C\u6574\u540D\u79F0", "\u4EBA\u7FA4\u7EF4\u5EA6", "\u4EBA\u7FA4\u5206\u7EC4", "\u6211\u7684\u5B9D\u8D1D", "\u76F8\u4F3C\u5B9D\u8D1D", "\u5934\u90E8\u5B9D\u8D1D"]);
  const itemCoverage = section("item-coverage", "\u8BCD\u4E0B\u5B9D\u8D1D\u533A\u57DF\u8986\u76D6\u60C5\u51B5", ["\u5173\u952E\u8BCD", "\u5B9D\u8D1DID", "\u5B9D\u8D1D\u5B8C\u6574\u540D\u79F0", "\u533A\u57DF", "\u72B6\u6001"]);
  const values = (r) => [text(r.marketShareGrade), pct(r.rank), count(r.impression), pct(r.ctr), pct(r.cvr)];
  if (datasetKey !== "overview" && (evidence.words.length !== 1 || evidence.words[0].word !== s.scope.word)) fail();
  let itemCount = 0;
  for (const w of datasetKey !== "overview" ? evidence.words : []) {
    const rank = marketItems(w.rank);
    if (datasetKey === "keywords") {
      coverage(w.word, [w.word, String(rank.length), "\u5E97\u94FA\u6982\u51B5\u3001\u8D8B\u52BF\u4E0E\u5B8C\u6574\u5B9D\u8D1D\u6392\u884C"]);
      if (!rank.length) continue;
      const word = object3(w.detail);
      for (const [key, role] of [["sum", "\u672C\u5E97"], ["vsSum", "\u6807\u6746"]]) {
        const rows = array(word[key]);
        if (rows.length > 1) fail();
        if (rows.length) ws([w.word, role], [w.word, role, ...values(rows[0])]);
      }
      for (const [key, role] of [["list", "\u672C\u5E97"], ["vsList", "\u6807\u6746"]]) for (const r of dateRows(word[key], s.scope)) wt([w.word, r.thedate, role], [w.word, r.thedate, role, ...values(r)]);
      for (const [i, r] of rank.entries()) wr([w.word, id(r.itemIds)], [w.word, String(i + 1), id(r.itemIds), text(r.itemName), count(r.alipayInshopNum), fixed(r.charge), count(r.impression), pct(r.ctr), pct(r.cvr)]);
      continue;
    }
    if (w.items.length !== 1 || id(w.items[0].row.itemIds) !== s.scope.itemId) fail();
    for (const item of w.items) {
      const r = rank.find((r2) => id(r2.itemIds) === id(item.row.itemIds)) ?? fail();
      const p = [w.word, id(r.itemIds), text(r.itemName)], d = item.data, raw = d.tab?.list === "##result##" ? {} : object3(d.tab?.list), fields = array(d.tab?.fiedList);
      for (const [key, title, same, top, rate] of [
        ["alipayInshopNum", "\u5173\u952E\u8BCD\u603B\u6210\u4EA4\u91CF", "sameAlipayInshopNum", "topAlipayInshopNum", false],
        ["impression", "\u5173\u952E\u8BCD\u5C55\u73B0\u91CF", "sameImpressionRate", "topImpressionRate", false],
        ["ctr", "\u5173\u952E\u8BCD\u70B9\u51FB\u7387", "sameCtr", "topCtr", true],
        ["cvr", "\u5173\u952E\u8BCD\u8F6C\u5316\u7387", "sameCvr", "topCvr", true]
      ]) {
        const field = fields.find((f) => f.title === title);
        if (!field) return fail();
        const label2 = array(field.iconArray).filter((f) => String(f.isContent) === "1").map((f) => plain(f.iconContent)).join("\u3001");
        core([...p.slice(0, 2), key], [...p, title, rate ? pct(raw[key]) : count(raw[key]), pct(raw[same]), pct(raw[top]), label2]);
      }
      const labels2 = object3(d.labels), cards = object3(d.cards), column = object3(d.column);
      const label = (key) => labels2[key] ? array(labels2[key].compExt?.list).flatMap((a) => array(a.items)).filter((a) => String(a.isShow) === "1" && a.itemConfig?.type === "icon").map((a) => plain(a.itemConfig.iconContent)).join("\u3001") : "";
      const diag = (area, metric, vals, status = "") => diagnosis([...p.slice(0, 2), area, metric], [...p, area, metric, ...vals, status]);
      const scale = card(cards.scaleImpressionsText), creative = card(cards.qualityClickText);
      diag("\u8986\u76D6\u6D41\u91CF", "\u53C2\u4E0E\u7ADE\u4EF7\u603B\u6B21\u6570", ["myTotal", "sameTotal", "topTotal"].map((k) => count(scale[k])), label("scale"));
      const probability = unique(graph(column.chanceImpressionsChart?.compExt, "52"), (r2) => text(r2.field));
      for (const r2 of probability) {
        const isCost = r2.field === "\u5E73\u5747\u70B9\u51FB\u82B1\u8D39";
        if (!isCost && r2.field !== "\u5C55\u73B0\u6982\u7387") fail();
        diag("\u5C55\u73B0\u6982\u7387", isCost ? "\u5E73\u5747\u70B9\u51FB\u82B1\u8D39\uFF08\u5143\uFF09" : r2.field, ["my", "same", "top"].map((k) => isCost ? fixed(r2[k + "Ccp"], 4) : pct(r2[k + "ItemRate"])), label("chance"));
      }
      for (const r2 of unique(graph(column.scaleClickChart?.compExt, "45"), (r3) => text(r3.field))) {
        const isRank = r2.field === "\u5E73\u5747\u5C55\u73B0\u6392\u540D";
        if (!isRank && !["\u9996\u6761\u5C55\u73B0\u7387", "\u524D\u4E09\u5751\u5C55\u73B0\u7387"].includes(r2.field)) fail();
        diag("\u5C55\u73B0\u6392\u540D", r2.field, ["my", "same", "top"].map((k) => isRank ? fixed(r2[k + "Left"]) : pct(r2[k + "Right"])), label("rank"));
      }
      diag("\u521B\u610F\u8D28\u91CF", "\u521B\u610F\u70B9\u51FB\u7387", [pct(creative.clickRate), pct(creative.sameClickRate), ""], label("quality"));
      diag("\u521B\u610F\u8D28\u91CF", "\u70B9\u51FB\u7387\u4F4E\u4E8E\u76F8\u4F3C\u5B9D\u8D1D\u7684\u521B\u610F\u6570\u91CF", [count(creative.low), "", ""]);
      for (const r2 of dateRows(graph(d.link, "53"), s.scope)) daily([...p.slice(0, 2), r2.thedate], [...p, r2.thedate, ...["myPrecRankNum", "samePrecRankNum", "topPrecRankNum"].map((k) => count(r2[k]))]);
      for (const r2 of unique(graph(column.qualityClickChart?.compExt, "37"), (r3) => text(r3.field))) quality([...p.slice(0, 2), r2.field], [...p, text(r2.field), count(r2.value)]);
      const rateData = object3(d.rate);
      for (const [key, title] of [["gender", "\u6027\u522B"], ["age", "\u5E74\u9F84"], ["level", "\u8D2D\u4E70\u529B"], ["price", "\u7B14\u5355\u4EF7"]]) {
        const comps = children(rateData[key]);
        let supplied = false;
        if (key === "gender") {
          const gender = comps.find((c) => c.viewPath?.endsWith("/gender"));
          if (gender) {
            const groups = unique(array(gender.compExt?.progressList), (g) => text(g.name));
            for (const [j, sex] of ["\u7537", "\u5973"].entries()) {
              const vals = ["\u6211\u7684\u5B9D\u8D1D", "\u76F8\u4F3C\u5B9D\u8D1D", "\u5934\u90E8\u5B9D\u8D1D"].map((name) => {
                const g = groups.find((g2) => g2.name === name);
                if (!g) return "";
                if (array(g.ratioList).length !== 2) fail();
                return pct(g.ratioList[j].ratio, 1);
              });
              supplied ||= vals.some(Boolean);
              crowd([...p.slice(0, 2), key, sex], [...p, title, sex, ...vals]);
            }
          }
        } else {
          const chart = comps.find((c) => c.compExt?.chartGroup);
          if (chart) for (const r2 of unique(graph(chart.compExt, "48").filter((r3) => text(r3.field)), (r3) => text(r3.field))) {
            const vals = ["my", "same", "top"].map((k) => pct(r2[k]));
            supplied ||= vals.some(Boolean);
            crowd([...p.slice(0, 2), key, r2.field], [...p, title, text(r2.field), ...vals]);
          }
        }
        itemCoverage([...p.slice(0, 2), key], [...p, `${title}\u6210\u4EA4\u91CF\u5360\u6BD4`, supplied ? "\u5DF2\u91C7\u96C6\uFF0C\u672A\u63D0\u4F9B\u5B57\u6BB5\u7559\u7A7A" : "\u5F53\u524D\u672A\u63D0\u4F9B\u6570\u636E"]);
      }
      itemCoverage([...p.slice(0, 2), "core"], [...p, "\u540C\u884C\u6838\u5FC3\u6307\u6807", Object.keys(raw).length ? "\u5DF2\u91C7\u96C6" : "\u5F53\u524D\u672A\u63D0\u4F9B\u6570\u636E"]);
      itemCoverage([...p.slice(0, 2), "scale"], [...p, "\u53C2\u4E0E\u7ADE\u4EF7\u6C47\u603B", Object.keys(scale).length ? "\u5DF2\u91C7\u96C6" : "\u5F53\u524D\u672A\u63D0\u4F9B\u6570\u636E"]);
      itemCount++;
    }
  }
  const source = s.datasets.find((d) => d.key === datasetKey) ?? fail();
  const selected = sections.filter((section2) => {
    const overview2 = ["total", "types"].includes(section2.key) || section2.key.startsWith("words-");
    const keyword = ["coverage", "word-summary", "word-trend", "ranking"].includes(section2.key);
    return datasetKey === "overview" ? overview2 : datasetKey === "keywords" ? keyword : !overview2 && !keyword;
  });
  const dataset = { ...source, sections: selected, notes: [
    ...source.notes,
    ...datasetKey === "comparison" ? [`\u672C\u6B21\u4EC5\u91C7\u96C6\u6240\u9009\u5173\u952E\u8BCD\u201C${s.scope.word}\u201D\u4E0B\u5F53\u524D\u9009\u4E2D\u7684${itemCount}\u4E2A\u5B9D\u8D1D\uFF1B\u672A\u63D0\u4F9B\u5B57\u6BB5\u7559\u7A7A\u3002`] : [],
    "\u5E02\u573A\u6E17\u900F\u7387\u4FDD\u7559\u7F51\u7AD9\u533A\u95F4\uFF1B\u540C\u884C\u5BF9\u6BD4\u6838\u5FC3\u6307\u6807\u7684\u6BD4\u8F83\u5217\u662F\u76F8\u5BF9\u589E\u51CF\uFF0C\u4E0D\u662F\u5BF9\u65B9\u7EDD\u5BF9\u503C\uFF1B\u4EBA\u7FA4\u4E3A\u6210\u4EA4\u91CF\u5360\u6BD4\uFF0C\u4E0D\u662F\u8F6C\u5316\u7387\u3002",
    "\u5B9D\u8D1D\u6392\u884C\u4E0E\u540C\u884C\u8C03\u4F18\u5404\u81EA\u53D6\u672C\u533A\u57DF\u6570\u636E\uFF0C\u6392\u884C\u7F3A\u5931\u4E0D\u4F1A\u7528\u5176\u4ED6\u533A\u57DF\u76840\u8865\u9F50\u3002\u6982\u7387\u4E0E\u6210\u672C\u3001\u521B\u610F\u70B9\u51FB\u7387\u4E0E\u5173\u952E\u8BCD\u70B9\u51FB\u7387\u4E0D\u80FD\u6DF7\u7528\u3002"
  ] };
  validateScene({ ...s, datasets: [dataset] });
  return dataset;
}
async function collectMarket(s, datasetKey, io) {
  validateScene(s);
  const source = s.datasets.find((d) => d.key === datasetKey) ?? fail();
  if (source.unavailable === "empty") throw Error("NO_DATA");
  if (datasetKey !== "overview" && (source.unavailable === "unselected" || !s.scope.word)) throw Error("WORD_NOT_SELECTED");
  const identity14 = canonical(datasetIdentity(s, source));
  const check = async () => {
    if (io.cancelled()) throw Error("ACTION_CANCELLED");
    const now = await io.read();
    const dataset = now.datasets.find((d) => d.key === datasetKey);
    if (!now.ready || now.marketTab !== "shop" || !dataset || canonical(datasetIdentity(now, dataset)) !== identity14) throw Error("ACTION_CANCELLED");
  };
  let queries = 0;
  const query = async (task) => {
    await check();
    if (queries++) {
      await io.wait(5e3 + Math.floor(Math.random() * 3001));
      await check();
    }
    const result = await io.query(task);
    await check();
    return result;
  };
  const evidence = { summary: { summary: { shop: [], compare: [] }, total: {} }, types: {}, words: [] };
  if (datasetKey === "overview") {
    evidence.summary = await query({ kind: "summary" });
    io.progress(10, "\u6B63\u5728\u6574\u7406\u56DB\u7C7B\u8BCD\u6982\u51B5");
    for (const type of Object.keys(wordTypes)) {
      const result = await query({ kind: "type", wordType: type });
      marketWords(result.chart, type);
      evidence.types[type] = result;
      io.progress(10 + Object.keys(evidence.types).length * 19, "\u6B63\u5728\u6574\u7406\u56DB\u7C7B\u8BCD\u660E\u7EC6");
    }
    await check();
    return marketDataset(s, evidence, datasetKey);
  }
  const word = String(s.scope.word);
  if (datasetKey === "keywords") {
    const loaded = await query({ kind: "keyword", word });
    if (!marketItems(loaded.rank).length) throw Error("NO_DATA");
    evidence.words.push({ word, types: [], rank: loaded.rank, detail: loaded.detail, items: [] });
    io.progress(90, "\u6B63\u5728\u6574\u7406\u8BCD\u4E0B\u6982\u51B5\u3001\u8D8B\u52BF\u4E0E\u5B9D\u8D1D\u6392\u884C");
  } else {
    const itemId = id(s.scope.itemId);
    const row = { itemIds: itemId, itemName: s.marketItemName ?? "" };
    if (!row.itemName) fail();
    const data = await query({ kind: "item", word, itemId });
    evidence.words.push({ word, types: [], rank: { list: [row] }, items: [{ row, data }] });
    io.progress(90, "\u6B63\u5728\u6574\u7406\u5F53\u524D\u5B9D\u8D1D\u7684\u540C\u884C\u5BF9\u6BD4");
  }
  await check();
  return marketDataset(s, evidence, datasetKey);
}

// packages/tx/wxt/scene-reports/market-competition.ts
function readMarketCompetition(h) {
  const { root, find, state, text: text2, result } = h;
  const base = "onebp/views/pages/insight/search/compete-analysis/";
  const r = root(base + "index");
  if (!r) return;
  result.marketTab = r.tab === "item" ? "item" : "shop";
  if (r.tab !== "shop") return;
  const p = state(find(base + "tab-shop")), s = state(find(base + "market-penetration/index"));
  const benchmark = state(find(base + "industry-benchmark/select"))?.selected;
  if (!p || !s?.params || !benchmark || s.loading) return;
  const members = (v) => {
    if (v == null) return [];
    if (!Array.isArray(v) || v.some((x) => !/^\d+$/.test(text2(x)))) throw Error("INVALID_BENCHMARK");
    const ids2 = v.map(text2).sort();
    if (new Set(ids2).size !== ids2.length) throw Error("DUPLICATE_BENCHMARK");
    return ids2;
  };
  const ids = members(p.memberIdList);
  for (const k of ["catelv2Id", "startTime", "endTime", "dataType"]) if (text2(s.params[k]) !== text2(p[k])) return;
  if (JSON.stringify(members(s.params.memberIdList)) !== JSON.stringify(ids)) return;
  if (!/^\d+$/.test(text2(p.catelv2Id)) || !/^\d{4}-\d{2}-\d{2}$/.test(p.startTime) || !/^\d{4}-\d{2}-\d{2}$/.test(p.endTime) || p.startTime > p.endTime) return;
  const category = p.categoryList?.find((c) => text2(c.value) === text2(p.catelv2Id));
  if (!category || !text2(category.text) || !text2(p.categoryText)) return;
  const custom = Number(benchmark.value) === -1;
  if (custom ? p.dataType != null || !ids.length || JSON.stringify(members(benchmark.config?.list?.map((x) => x.memberID))) !== JSON.stringify(ids) : ![1, 2].includes(Number(p.dataType)) || text2(benchmark.value) !== text2(p.dataType) || ids.length) return;
  const benchmarkName = text2(benchmark.text);
  if (!benchmarkName) return;
  const names = custom ? benchmark.config.list.map((x) => text2(x.memberName)) : [];
  if (names.some((n) => !n)) return;
  const scope15 = { categoryId: text2(p.catelv2Id), start: p.startTime, end: p.endTime, benchmark: custom ? "custom" : text2(p.dataType), members: ids };
  const lower = state(find(base + "market-penetration-chart/index"));
  if (!lower?.params || lower.loading) return;
  for (const k of ["catelv2Id", "startTime", "endTime", "dataType"]) if (text2(lower.params[k]) !== text2(p[k])) return;
  if (JSON.stringify(members(lower.params.memberIdList)) !== JSON.stringify(ids)) return;
  const word = text2(lower.displayWord);
  const ranks = lower.cubeLeaderboard?.properties?.data?.compList?.["16949612"]?.compExt?.list;
  if (word && (!Array.isArray(ranks) || !Array.isArray(lower.list) || JSON.stringify(ranks.map((r2) => text2(r2.itemIds))) !== JSON.stringify(lower.list.map((r2) => text2(r2.itemIds))))) return;
  const unavailable2 = !word ? "unselected" : !ranks.length ? "empty" : void 0;
  const itemId = unavailable2 ? "" : text2(lower.itemId);
  const item = itemId ? ranks.find((r2) => text2(r2.itemIds) === itemId) : null;
  if (!unavailable2 && (!/^\d+$/.test(itemId) || !item || !text2(item.itemName))) return;
  result.scope = { ...scope15, word, itemId };
  result.marketItemName = text2(item?.itemName);
  result.filterLabels = [`\u7C7B\u76EE\uFF1A${text2(p.categoryText)}`, `\u6C47\u603B\u5468\u671F\uFF1A${p.startTime} \u81F3 ${p.endTime}`, `\u6807\u6746\uFF1A${benchmarkName}${names.length ? `\uFF08${names.join("\u3001")}\uFF09` : ""}`, "\u6982\u51B5\uFF1A\u56DB\u7C7B\u8BCD\u6982\u51B5\u4E0E\u660E\u7EC6", "\u7EC6\u5206\u5E02\u573A\uFF1A\u6240\u9009\u8BCD\u7684\u5E97\u94FA\u6982\u51B5\u3001\u8D8B\u52BF\u4E0E\u5B9D\u8D1D\u6392\u884C", "\u5B9D\u8D1D\u5BF9\u6BD4\uFF1A\u4EC5\u6240\u9009\u5B9D\u8D1D\uFF0C\u5BF9\u6BD4\u76F8\u4F3C\u5B9D\u8D1D\u4E0E\u5934\u90E8\u5B9D\u8D1D", "\u5B9D\u8D1D\u6392\u884C\uFF1A\u81EA\u9009\u8BCD\uFF0C1\u65E5\u5F52\u56E0\uFF08\u4E0D\u542B\u6D41\u91CF\u667A\u9009\uFF09"];
  result.datasets = [
    { key: "overview", title: "\u5E02\u573A\u6E17\u900F\u7387\u6982\u51B5", range: "\u603B\u89C8\u3001\u56DB\u7C7B\u8BCD\u6982\u51B5\u53CA\u5B8C\u6574\u660E\u7EC6" },
    { key: "keywords", title: "\u7EC6\u5206\u5173\u952E\u8BCD\u5E02\u573A", range: "\u6240\u9009\u5173\u952E\u8BCD\u7684\u5E97\u94FA\u6982\u51B5\u3001\u9010\u65E5\u8D8B\u52BF\u4E0E\u5B8C\u6574\u5B9D\u8D1D\u6392\u884C" },
    { key: "comparison", title: "\u5B9D\u8D1D\u540C\u884C\u5BF9\u6BD4", range: "\u6240\u9009\u5173\u952E\u8BCD\u4E0B\u5F53\u524D\u5B9D\u8D1D\u7684\u6838\u5FC3\u6307\u6807\u3001\u6D41\u91CF\u4E0E\u70B9\u51FB\u8BCA\u65AD\u3001\u7ADE\u4EF7\u8D8B\u52BF\u3001\u521B\u610F\u8D28\u91CF\u53CA\u4EBA\u7FA4\u5BF9\u6BD4" }
  ].map(({ key, title, range }) => ({ key, title, period: `${p.startTime} \u81F3 ${p.endTime}`, conditions: key === "overview" ? scope15 : key === "keywords" ? { ...scope15, word } : { categoryId: scope15.categoryId, start: scope15.start, end: scope15.end, word, itemId }, ...key !== "overview" && unavailable2 ? { unavailable: unavailable2 } : {}, notes: [
    ...result.filterLabels.slice(0, key === "comparison" ? 2 : 3),
    ...key !== "overview" ? [`\u5173\u952E\u8BCD\uFF1A${word}`] : [],
    ...key === "keywords" ? ["\u5B9D\u8D1D\u6392\u884C\uFF1A\u81EA\u9009\u8BCD\uFF0C1\u65E5\u5F52\u56E0\uFF08\u4E0D\u542B\u6D41\u91CF\u667A\u9009\uFF09"] : key === "comparison" ? [`\u5B9D\u8D1D\uFF1A${text2(item?.itemName)}\uFF08${itemId}\uFF09`, "\u5BF9\u6BD4\uFF1A\u76F8\u4F3C\u5B9D\u8D1D\u3001\u5934\u90E8\u5B9D\u8D1D"] : [],
    `\u672C\u6587\u4EF6\u8303\u56F4\uFF1A${range}\u3002`,
    key === "overview" ? "\u4FDD\u7559\u7F51\u7AD9\u63D0\u4F9B\u7684\u56DB\u7C7B\u8BCD\u5B8C\u6574\u660E\u7EC6\uFF0C\u4E0D\u4EE3\u8868\u5E02\u573A\u4E0A\u6240\u6709\u5173\u952E\u8BCD\u3002" : key === "keywords" ? "\u4EC5\u91C7\u96C6\u6240\u9009\u5173\u952E\u8BCD\u7684\u5E97\u94FA\u6570\u636E\u548C\u5B8C\u6574\u5B9D\u8D1D\u6392\u884C\uFF1B\u5B9D\u8D1D\u540C\u884C\u8C03\u4F18\u5355\u72EC\u4E0B\u8F7D\u3002" : "\u4EC5\u91C7\u96C6\u5F53\u524D\u5173\u952E\u8BCD\u4E0B\u9009\u4E2D\u7684\u5B9D\u8D1D\uFF1B\u4E0D\u904D\u5386\u5176\u4ED6\u5173\u952E\u8BCD\u6216\u5B9D\u8D1D\u3002",
    "\u5404\u533A\u57DF\u4FDD\u7559\u81EA\u5DF1\u7684\u539F\u503C\uFF0C\u7F3A\u503C\u7559\u7A7A\u30010\u4FDD\u7559\uFF1B\u5E02\u573A\u6E17\u900F\u7387\u4FDD\u7559\u7F51\u7AD9\u533A\u95F4\uFF0C\u6C47\u603B\u4E0D\u7531\u660E\u7EC6\u6C42\u548C\u66FF\u4EE3\u3002",
    "\u6587\u4EF6\u4E3A\u5F53\u524D\u6761\u4EF6\u7684\u4FDD\u5B58\u5FEB\u7167\uFF1B\u5207\u56DE\u76F8\u540C\u6761\u4EF6\u6062\u590D\u539F\u6587\u4EF6\uFF0C\u9700\u8981\u66F4\u65B0\u65F6\u5220\u9664\u5BF9\u5E94\u6587\u4EF6\u540E\u91CD\u65B0\u4E0B\u8F7D\u3002"
  ], sections: [{ key: "scope", title: "\u91C7\u96C6\u8303\u56F4", columns: ["\u5185\u5BB9"], rows: [{ id: "scope", cells: [range] }] }] }));
  result.ready = true;
}
async function requestMarket(expected, task, read10) {
  const check = () => {
    const s = read10();
    const signature = (p) => JSON.stringify([p.categoryId, p.start, p.end, ...task.kind === "item" ? [] : [p.benchmark, p.members]]);
    if ((task.kind === "keyword" || task.kind === "item") && (!task.word || task.word !== expected.scope.word || s.scope.word !== expected.scope.word)) throw Error("ACTION_CANCELLED");
    if (task.kind === "item" && (task.itemId !== expected.scope.itemId || s.scope.itemId !== expected.scope.itemId)) throw Error("ACTION_CANCELLED");
    if (!s.ready || s.marketTab !== "shop" || s.account !== expected.account || signature(s.scope) !== signature(expected.scope)) throw Error("ACTION_CANCELLED");
  };
  check();
  const el = Array.from(document.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === "onebp/views/pages/insight/search/compete-analysis/market-penetration/index");
  const v = Object.values(el?.vframe ?? {}).find((x) => typeof x?.updater?.get === "function");
  if (typeof v?.onebpmV !== "function") throw Error("SOURCE_UNAVAILABLE");
  const { categoryId, start, end, benchmark, members } = expected.scope;
  const common = { catelv2Id: categoryId, startTime: start, endTime: end };
  const bench = benchmark === "custom" ? { memberIdList: members } : { dataType: benchmark };
  const query = (moduleId, params, moduleCode) => v.onebpmV({ moduleId, params, ...moduleCode ? { moduleCode } : {} });
  const component = (r, id2) => {
    const c = r?.cubeAction?.properties?.data?.compList?.[id2]?.compExt;
    if (!c || typeof c !== "object") throw Error("INCOMPLETE_SOURCE");
    return c;
  };
  const mapped = (r) => {
    if (!r?.cubeData || !Object.keys(r.cubeData).length) throw Error("INCOMPLETE_SOURCE");
    return r.cubeData;
  };
  let output;
  if (task.kind === "summary") {
    const [table3, total] = await Promise.all([query(5589, { ...common, ...bench, wordType: v.updater.get().wordType }, "compMap"), query(5760, common, "compMap")]);
    const summary = mapped(table3).list?.compExt?.resultList, totals = mapped(total).result?.compExt?.resultList;
    if (!Array.isArray(summary?.shop) || !Array.isArray(summary?.compare) || !Array.isArray(totals) || totals.length > 1) throw Error("INCOMPLETE_SOURCE");
    output = { summary, total: totals[0] ?? {} };
  } else if (task.kind === "type") {
    if (!["B", "E", "S", "T"].includes(task.wordType)) throw Error("INVALID_WORD_TYPE");
    const r = await query(5686, { ...common, ...bench, wordType: task.wordType }, "chartMap");
    const a = r?.cubeAction?.properties?.data, id2 = a?.pageAttribute?.slotIndex?.[0];
    output = { chart: component(r, id2).chartGroup?.[0] };
    if (!Array.isArray(output.chart?.data)) throw Error("INCOMPLETE_SOURCE");
  } else if (task.kind === "keyword") {
    if (!task.word) throw Error("MISSING_WORD");
    const lowerEl = Array.from(document.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === "onebp/views/pages/insight/search/compete-analysis/market-penetration-chart/index");
    const lower = Object.values(lowerEl?.vframe ?? {}).find((x) => typeof x?.updater?.get === "function");
    const loaded = lower?.updater.get();
    output = { rank: component({ cubeAction: loaded?.cubeLeaderboard }, "16949612"), detail: component({ cubeAction: loaded?.cubeCompare }, "63631083") };
    if (loaded?.loading || loaded?.displayWord !== task.word || !Array.isArray(output.rank.list) || !["sum", "vsSum", "list", "vsList"].every((k) => Array.isArray(output.detail[k]))) throw Error("INCOMPLETE_SOURCE");
  } else if (task.kind === "item") {
    if (!task.word || !/^\d+$/.test(task.itemId)) throw Error("MISSING_ITEM");
    const p = { ...common, displayWord: task.word, itemId: task.itemId };
    const [tab, column, link, cards, labels2] = await Promise.all([
      query(5779, p),
      query(5781, p, "compMap"),
      query(6394, { ...p, queryType: "day" }),
      query(5782, p, "compMap"),
      query(6029, p, "compMap")
    ]);
    const t = component(tab, "98385287"), l = t.list;
    if (!l || !Array.isArray(t.fiedList)) throw Error("INCOMPLETE_SOURCE");
    const rate = await query(6036, { ...p, samePayNum: l.samePayNum, topPayNum: l.topPayNum, alipayInshopNum: l.alipayInshopNum }, "compMap");
    output = { tab: t, column: mapped(column), link: component(link, "43215772"), cards: mapped(cards), labels: mapped(labels2), rate: mapped(rate) };
  } else throw Error("INVALID_MARKET_TASK");
  check();
  return JSON.parse(JSON.stringify(output));
}
var marketRequestScript = (s, task, probe4) => `(${requestMarket.toString()})(${JSON.stringify({ account: s.account, scope: s.scope })},${JSON.stringify(task)},()=>(${probe4}))`;

// packages/tx/wxt/scene-reports/collector.ts
var needsInteraction = (d) => d.collection?.type === "shop-items" ? d.collection.offset !== 0 || d.collection.total > d.collection.size : d.collection?.type === "leaf-categories" ? !d.collection.expanded || d.collection.offset !== 0 || d.collection.total > d.collection.size : d.collection?.type === "grass-cycle" ? !d.collection.full : d.collection?.type === "crowds" || d.collection?.type === "item-plans" || d.collection?.type === "universal-goods" ? d.collection.offset !== 0 || d.collection.total > d.collection.size : d.collection?.type === "traffic-profile" ? true : d.collection?.type === "videos" ? d.collection.ids.length > 1 : d.collection?.type === "theme" ? d.collection.offset !== 0 || d.collection.total > d.collection.size : d.collection?.type === "word-tabs" ? d.collection.selected !== d.collection.target : d.collection?.type === "stages";
async function collectScene(initial, key, io) {
  validateScene(initial);
  const first = initial.datasets.find((d) => d.key === key);
  if (!first) throw Error("DATASET_MISSING");
  const identity14 = (s, d) => {
    if (first.collection?.type !== "stages") return canonical(datasetIdentity(s, d));
    const { related: _related, aimType: _aimType, filterType: _filterType, assistIndex: _assistIndex, ...conditions4 } = d.conditions;
    return canonical(datasetIdentity(s, { ...d, conditions: conditions4 }));
  };
  const expected = identity14(initial, first);
  let current2 = first;
  const checked = async () => {
    if (io.cancelled()) throw Error("ACTION_CANCELLED");
    const s = await io.read();
    validateScene(s);
    const d = s.datasets.find((d2) => d2.key === key);
    if (!d || s.page !== initial.page || identity14(s, d) !== expected) throw Error("ACTION_CANCELLED");
    return d;
  };
  const move = async (op, target, matches10) => {
    const videoSwitch = op === "video-prev" || op === "video-next";
    if (op !== "shop-expand") await io.wait((op === "crowds-page" || op === "item-plans-page" || op === "universal-page") && (first.collection?.type === "crowds" || first.collection?.type === "item-plans" || first.collection?.type === "universal-goods") && !first.collection.selectableSize ? 3e3 + Math.floor(Math.random() * 3001) : videoSwitch ? 2e3 + Math.floor(Math.random() * 1001) : 5e3 + Math.floor(Math.random() * 3001));
    await checked();
    if (!await io.operate(op, target)) throw Error("CONTROL_UNAVAILABLE");
    let previous = "";
    for (let n = 0; n < 60; n++) {
      if (io.cancelled()) throw Error("ACTION_CANCELLED");
      const s = await io.read();
      if (s.ready) {
        validateScene(s);
        const d = s.datasets.find((x) => x.key === key);
        if (!d || s.account !== initial.account || identity14(s, d) !== expected) throw Error("ACTION_CANCELLED");
        if (matches10(d)) {
          const stamp = canonical(d);
          if (stamp === previous) {
            current2 = d;
            return;
          }
          previous = stamp;
        }
      }
      await io.wait(500);
    }
    throw Error("LOAD_TIMEOUT");
  };
  current2 = await checked();
  if (first.collection?.type === "traffic-profile") {
    const target = first.collection.selected === "impression" ? "cvr" : "impression";
    await move("traffic-profile", target, (d) => d.collection?.type === "traffic-profile" && d.collection.selected === target);
    const combined = new Map(first.sections.map((s) => [s.key, s]));
    for (const section of current2.sections) if (!combined.has(section.key)) combined.set(section.key, section);
    await checked();
    io.progress(88, "\u4EBA\u7FA4\u6570\u636E\u5DF2\u6574\u7406");
    return { ...first, sections: [...combined.values()] };
  }
  const sections = /* @__PURE__ */ new Map();
  const append = (d) => {
    for (const s of d.sections) {
      const previous = sections.get(s.key);
      if (!previous) {
        sections.set(s.key, { ...s, rows: [...s.rows] });
        continue;
      }
      if (canonical(previous.columns) !== canonical(s.columns)) throw Error("COLUMNS_CHANGED");
      const ids = new Set(previous.rows.map((r) => r.id));
      if (s.key === "summary" && (first.collection?.type === "item-plans" || first.collection?.type === "universal-goods") && canonical(previous.rows) === canonical(s.rows)) continue;
      if (s.key === "item" && first.collection?.type === "stages" && canonical(previous.rows) === canonical(s.rows)) continue;
      if (s.rows.some((r) => ids.has(r.id))) throw Error("DUPLICATE_RECORD");
      previous.rows.push(...s.rows);
    }
  };
  if (current2.collection?.type === "leaf-categories" && !current2.collection.expanded) {
    await move("shop-expand", "", (d) => d.collection?.type === "leaf-categories" && d.collection.expanded);
  }
  const collection = first.collection?.type === "leaf-categories" ? current2.collection : first.collection;
  let failure;
  let restoreVideo;
  try {
    if (collection?.type === "shop-items") {
      const page = (d) => d.collection?.type === "shop-items" ? d.collection : null;
      if (collection.total === 0) throw Error("NO_DATA");
      const size = collection.total > collection.size ? 100 : collection.size;
      if (collection.size !== size) await move("shop-items-size", String(size), (d) => page(d)?.size === size && page(d)?.offset === 0);
      const pages = Math.ceil(collection.total / size);
      for (let index = 0; index < pages; index++) {
        const offset = index * size;
        if (page(current2)?.offset !== offset) await move("shop-items-page", String(index + 1), (d) => page(d)?.offset === offset);
        const p = page(current2);
        if (!p || p.total !== collection.total || p.size !== size || p.order !== collection.order || current2.sections[0]?.rows.length !== Math.min(size, collection.total - offset)) throw Error("INCOMPLETE_PAGE");
        append(current2);
        io.progress(12 + Math.floor(68 * (index + 1) / pages), `\u5DF2\u6574\u7406\u7B2C${index + 1}/${pages}\u9875`);
      }
      if (sections.get("items")?.rows.length !== collection.total) throw Error("INCOMPLETE_PAGE");
    } else if (collection?.type === "grass-cycle") {
      if (!collection.full) await move("grass-chart", "", (d) => d.collection?.type === "grass-cycle" && d.collection.full);
      append(current2);
      io.progress(80, "\u5168\u5468\u671F\u6570\u636E\u5DF2\u6574\u7406");
    } else if (collection?.type === "leaf-categories" || collection?.type === "crowds" || collection?.type === "item-plans" || collection?.type === "universal-goods") {
      const page = (d) => d.collection?.type === "leaf-categories" || d.collection?.type === "crowds" || d.collection?.type === "item-plans" || d.collection?.type === "universal-goods" ? d.collection : null;
      if (collection.total > collection.size && collection.maxSize > collection.size) {
        if (collection.type === "leaf-categories") {
          await move("shop-category-size", String(collection.maxSize), (d) => page(d)?.size === collection.maxSize && page(d)?.offset === 0);
        } else {
          if (collection.type !== "universal-goods" || collection.mode !== "item") await move(collection.type === "universal-goods" ? "universal-size-open" : "crowds-size-open", "", () => true);
          await move(collection.type === "universal-goods" ? "universal-size" : "crowds-size", String(collection.maxSize), (d) => page(d)?.size === collection.maxSize);
        }
      }
      const size = page(current2).size, pages = Math.max(1, Math.ceil(collection.total / size));
      for (let index = 0; index < pages; index++) {
        const offset = index * size;
        if (page(current2)?.offset !== offset) await move(collection.type === "leaf-categories" ? "shop-category-page" : collection.type === "universal-goods" ? "universal-page" : collection.type === "item-plans" ? "item-plans-page" : "crowds-page", String(index + 1), (d) => page(d)?.offset === offset);
        const p = page(current2);
        if (!p || p.total !== collection.total || p.size !== size || current2.sections.find((s) => s.key === (collection.type === "leaf-categories" ? "categories" : collection.type === "universal-goods" ? "records" : collection.type === "item-plans" ? "plans" : "crowds"))?.rows.length !== Math.min(size, collection.total - offset)) throw Error("INCOMPLETE_PAGE");
        if (collection.type === "leaf-categories" && (p.type !== "leaf-categories" || !p.expanded || p.order !== collection.order)) throw Error("CONDITIONS_CHANGED");
        append(current2);
        io.progress(12 + Math.floor(68 * (index + 1) / pages), `\u5DF2\u6574\u7406\u7B2C${index + 1}/${pages}\u9875`);
      }
    } else if (collection?.type === "theme") {
      if (!Number.isSafeInteger(collection.total) || collection.total < 0 || !Number.isSafeInteger(collection.size) || collection.size <= 0) throw Error("INVALID_PAGINATION");
      const page = (d) => d.collection?.type === "theme" ? d.collection : null;
      const pages = Math.max(1, Math.ceil(collection.total / collection.size));
      for (let index = 0; index < pages; index++) {
        const offset = index * collection.size;
        if (page(current2)?.offset !== offset) await move("theme-page", String(index + 1), (d) => page(d)?.offset === offset);
        const p = page(current2);
        if (!p || p.total !== collection.total || p.size !== collection.size || current2.sections.find((s) => s.key === "topics")?.rows.length !== Math.min(collection.size, collection.total - offset)) throw Error("INCOMPLETE_PAGE");
        append(current2);
        io.progress(12 + Math.floor(68 * (index + 1) / pages), `\u5DF2\u6574\u7406\u7B2C${index + 1}/${pages}\u9875`);
      }
    } else if (collection?.type === "videos") {
      const ids = collection.ids;
      if (new Set(ids).size !== ids.length || ids.some((id2) => !id2)) throw Error("INVALID_VIDEO_LIST");
      const selected = (d) => d.collection?.type === "videos" ? d.collection.selected : "";
      const seek = async (id2) => {
        let index = ids.indexOf(selected(current2)), target = ids.indexOf(id2);
        if (index < 0 || target < 0) throw Error("VIDEO_NOT_FOUND");
        for (let steps = 0; index !== target && steps < ids.length; steps++) {
          const forward = (target - index + ids.length) % ids.length, back = (index - target + ids.length) % ids.length;
          const direction = forward <= back ? 1 : -1;
          index = (index + direction + ids.length) % ids.length;
          await move(direction === 1 ? "video-next" : "video-prev", "", (d) => selected(d) === ids[index]);
        }
        if (selected(current2) !== id2) throw Error("VIDEO_NOT_FOUND");
      };
      restoreVideo = async () => {
        if (collection.selected && selected(current2) !== collection.selected) await seek(collection.selected);
      };
      for (const [index, id2] of ids.slice(0, 20).entries()) {
        if (selected(current2) !== id2) await seek(id2);
        const c = current2.collection;
        if (c?.type !== "videos" || canonical(c.ids) !== canonical(ids)) throw Error("VIDEO_LIST_CHANGED");
        if ((current2.sections.find((s) => s.key === "products")?.rows.length ?? 0) > 15) throw Error("VIDEO_LIMIT_CHANGED");
        append(current2);
        io.progress(12 + Math.floor(68 * (index + 1) / Math.min(20, ids.length)), `\u5DF2\u6574\u7406${index + 1}/${Math.min(20, ids.length)}\u4E2A\u89C6\u9891`);
      }
      if (!ids.length) append(current2);
    } else if (collection?.type === "stages") {
      const selected = (d) => d.collection?.type === "stages" ? d.collection.selected : "";
      const configure = async () => {
        if (selected(current2) === "search-show" && current2.conditions.related !== first.conditions.related) await move("guide-related", String(first.conditions.related), (d) => d.conditions.related === first.conditions.related);
        if (selected(current2) === "click-coll-cart") {
          if (current2.conditions.aimType !== first.conditions.aimType) await move("guide-aim", String(first.conditions.aimType), (d) => d.conditions.aimType === first.conditions.aimType);
          if (current2.conditions.filterType !== first.conditions.filterType) {
            await move("guide-filter-open", "", () => true);
            await move("guide-filter", String(first.conditions.filterType), (d) => d.conditions.filterType === first.conditions.filterType);
          }
          if (current2.conditions.assistIndex !== first.conditions.assistIndex) await move("guide-word", String(first.conditions.assistIndex), (d) => d.conditions.assistIndex === first.conditions.assistIndex);
        }
      };
      const stages = [collection.selected, ...["search-show", "show-click", "click-coll-cart"].filter((x) => x !== collection.selected)];
      for (const [index, stage] of stages.entries()) {
        if (selected(current2) !== stage) await move("stage", stage, (d) => selected(d) === stage);
        await configure();
        append(current2);
        io.progress(12 + Math.floor(68 * (index + 1) / stages.length), `\u5DF2\u6574\u7406${index + 1}/3\u4E2A\u5206\u6790\u73AF\u8282`);
      }
    } else if (collection?.type === "word-tabs") {
      if (new Set(collection.tabs).size !== collection.tabs.length || !collection.tabs.includes(collection.selected) || !collection.tabs.includes(collection.target)) throw Error("INVALID_WORD_TABS");
      const selected = (d) => d.collection?.type === "word-tabs" ? d.collection.selected : "";
      if (selected(current2) !== collection.target) await move("best-tab", collection.target, (d) => selected(d) === collection.target);
      if (current2.collection?.type !== "word-tabs" || !current2.collection.loaded) throw Error("INCOMPLETE_TAB");
      append(current2);
      io.progress(80, `\u5DF2\u6574\u7406${current2.title}`);
    } else append(current2);
  } catch (error) {
    failure = error;
  }
  if (!io.cancelled() && (restoreVideo || collection?.type === "theme")) {
    try {
      current2 = await checked();
    } catch (error) {
      throw failure ?? error;
    }
  }
  if (!io.cancelled() && restoreVideo) {
    try {
      await restoreVideo();
    } catch (error) {
      failure ??= error;
    }
  }
  if (!io.cancelled() && collection?.type === "theme" && current2.collection?.type === "theme" && current2.collection.offset !== collection.offset) {
    try {
      await move("theme-page", String(Math.floor(collection.offset / collection.size) + 1), (d) => d.collection?.type === "theme" && d.collection.offset === collection.offset);
    } catch (error) {
      failure ??= error;
    }
  }
  if (failure) throw failure;
  const final = await checked();
  if (collection?.type === "shop-items") {
    const last = final.collection;
    if (last?.type !== "shop-items" || last.total !== collection.total || last.size !== (collection.total > collection.size ? 100 : collection.size) || last.order !== collection.order) throw Error("INCOMPLETE_PAGE");
  }
  if (collection?.type === "leaf-categories") {
    const last = final.collection;
    if (last?.type !== "leaf-categories" || !last.expanded || last.total !== collection.total || last.size !== (collection.total > collection.size ? Math.max(collection.size, collection.maxSize) : collection.size) || last.order !== collection.order || sections.get("categories")?.rows.length !== collection.total) throw Error("INCOMPLETE_PAGE");
  }
  if (collection?.type === "universal-goods") {
    const last = final.collection;
    if (last?.type !== "universal-goods" || last.total !== collection.total || sections.get("records")?.rows.length !== collection.total) throw Error("INCOMPLETE_PAGE");
  }
  const output = { ...first, sections: [...sections.values()] };
  if (collection?.type === "stages") {
    const order = ["item", "search", "exposure", "click-words", "conversion", "assists", "assisted"];
    output.sections.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
  }
  if (collection?.type === "videos") output.notes = [...output.notes, `\u5B9E\u9645\u91C7\u96C6${output.sections.find((s) => s.key === "videos")?.rows.length ?? 0}\u4E2A\u89C6\u9891\u3001${output.sections.find((s) => s.key === "products")?.rows.length ?? 0}\u6761\u5F15\u6D41\u5546\u54C1\u5173\u8054\u3002`];
  validateScene({ ...initial, datasets: [output] });
  return output;
}

// packages/tx/wxt/scene-reports/traffic-analysis.ts
var trafficTitles = { trend: "\u5E02\u573A\u8D8B\u52BF\u6570\u636E", word: "\u76F8\u5173\u8BCD", profile: "\u4EBA\u7FA4\u753B\u50CF\u5206\u6790", competitive: "\u7ADE\u4E89\u6D41\u91CF\u900F\u89C6" };
function trafficDateScript(event) {
  if (event.mode !== "network-response" || event.response?.status !== 200) return null;
  try {
    const form = JSON.parse(event.request.postData ?? "{}"), moduleId = Number(form.moduleId);
    if (![1467, 1468].includes(moduleId)) return null;
    const p = typeof form.params === "string" ? JSON.parse(form.params) : form.params;
    if (!p || !/^\d{4}-\d{2}-\d{2}$/.test(p.startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(p.endDate) || p.startDate > p.endDate) return null;
    const record = { moduleId, word: String(p.originalWord), categoryId: String(p.categoryId), wordList: String(p.wordList), days: Number(p.dateType || 7), start: p.startDate, end: p.endDate };
    return `(()=>{const k='__dabiWxtTrafficDates';const r=${JSON.stringify(record)};const el=[...document.querySelectorAll('[mx-view]')].find(e=>e.getAttribute('mx-view').split('?')[0]==='onebp/views/pages/insight/search/traffic-analysis-v2/index');const v=Object.values(el?.vframe||{}).find(v=>v?.updater?.get);r.account=String(v?.updater.get().user?.meta?.memberId??'');const m=globalThis[k]??=[];m.push(r);if(m.length>30)m.shift()})()`;
  } catch {
    return null;
  }
}
function readTrafficAnalysis(h) {
  const { find, state, root, result, list, text: text2, copy } = h;
  const base = "onebp/views/pages/insight/search/traffic-analysis-v2/", component = "cross-site/views/pages/cube/component/";
  const top = root(base + "index"), navEl = find(base + "tabs-nav"), nav = state(navEl);
  if (!top || !navEl || !nav) return;
  const components = (path, within) => Array.from(within.querySelectorAll("[mx-view]")).filter((e) => e.getAttribute("mx-view")?.split("?")[0] === component + path).map((e) => state(e));
  const numeric = (value, digits, scale = 1) => {
    if (value == null || value === "" || ["-", "--"].includes(value)) return "";
    if (!["number", "string"].includes(typeof value) || !Number.isFinite(Number(value))) throw Error("INVALID_METRIC");
    const n = Number(value) * scale;
    return digits == null ? String(n) : (Number(n.toFixed(digits)) === 0 ? 0 : n).toFixed(digits);
  };
  const percent = (v, scale = 100) => v == null || v === "" ? "" : numeric(v, 2, scale) + "%";
  const id2 = (...parts) => {
    if (parts.some((p) => !text2(p))) throw Error("MISSING_ID");
    return JSON.stringify(parts.map(text2));
  };
  const date2 = (value) => {
    const s2 = text2(value).replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s2) || !Number.isFinite(Date.parse(s2)) || new Date(s2).toISOString().slice(0, 10) !== s2) throw Error("INVALID_DATE");
    return s2;
  };
  const charts = (within) => components("chart/chart-selection", within).flatMap((c) => {
    if (!Array.isArray(c?.chartGroup)) throw Error("CHART_LOADING");
    return c.chartGroup.map((g) => {
      if (!Array.isArray(g.data) || typeof g.variables !== "object") throw Error("CHART_LOADING");
      return { ...g, moduleId: c._moduleId };
    });
  });
  const verifySource = (within, actions, profile) => {
    const nodes = [];
    const walk = (items) => {
      if (!Array.isArray(items)) throw Error("SOURCE_LOADING");
      for (const node of items) {
        nodes.push(node);
        for (const column of node.compExt?.columns ?? []) if (column.compList) walk(column.compList);
      }
    };
    if (profile) for (const entries of Object.values(profile)) walk(entries);
    else for (const action of actions) {
      if (!action) throw Error("SOURCE_LOADING");
      const cubeEl = Array.from(within.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === "cross-site/views/pages/cube/index" && JSON.stringify(copy(state(e)?.cubeAction)) === JSON.stringify(copy(action)));
      if (!cubeEl) throw Error("STALE_SOURCE");
      walk(state(cubeEl).componentList);
    }
    for (const chart of components("chart/chart-selection", within)) for (const group of chart.chartGroup ?? []) {
      if (!nodes.some((n) => n.viewPath === component + "chart/chart-selection" && n.compExt?.chartGroup?.some((g) => JSON.stringify(copy(g.data)) === JSON.stringify(copy(group.data)) && JSON.stringify(copy(g.variables)) === JSON.stringify(copy(group.variables))))) throw Error("STALE_CHART");
    }
  };
  const section = (key, title, columns2, rows) => ({ key, title, columns: columns2, rows });
  const notes = ["\u4FDD\u7559\u7F51\u7AD9\u5F53\u524D\u6761\u4EF6\u4E0B\u7684\u5B8C\u6574\u5DF2\u52A0\u8F7D\u8BB0\u5F55\uFF1B\u7F3A\u503C\u7559\u7A7A\uFF0C0\u4FDD\u7559\u3002\u4E0D\u5C06\u6307\u6570\u5F53\u4F5C\u5B9E\u9645\u4EBA\u6570\u6216\u6B21\u6570\uFF0C\u4E0D\u7D2F\u52A0\u6BD4\u7387\u4EE3\u66FF\u6C47\u603B\u3002", "\u6587\u4EF6\u4E3A\u5F53\u524D\u6761\u4EF6\u7684\u4FDD\u5B58\u5FEB\u7167\uFF1B\u5207\u56DE\u76F8\u540C\u6761\u4EF6\u6062\u590D\u539F\u6587\u4EF6\uFF0C\u9700\u8981\u66F4\u65B0\u65F6\u5220\u9664\u5BF9\u5E94\u6587\u4EF6\u540E\u91CD\u65B0\u4E0B\u8F7D\u3002"];
  const ready2 = () => {
    for (const d of result.datasets) if (!d.sections.some((s2) => s2.rows.length)) d.unavailable = "empty";
    result.ready = true;
  };
  if (nav.type === "suggest") {
    if (nav.tab !== "rank") return;
    const el2 = find(base + "suggest/rank"), s2 = state(el2);
    if (!el2 || !s2?.rankCubeAction || !s2.cateLevel2Id || !s2.cateLevel2Name) return;
    const cube = state(find("cross-site/views/pages/cube/index", el2));
    if (Number(cube?.moduleId) !== 1463 || JSON.stringify(copy(cube.cubeAction)) !== JSON.stringify(copy(s2.rankCubeAction))) return;
    verifySource(el2, [s2.rankCubeAction]);
    const ranks = components("gallery/rank/index", el2), groups2 = charts(el2);
    if (ranks.length !== 2 || groups2.length !== 2 || ranks.some((r) => !Array.isArray(r.tabs) || r.tabs.length !== 4)) return;
    const category = `${text2(s2.cateLevel1Name)}/${text2(s2.cateLevel2Name)}`, period10 = "\u8FC7\u53BB7\u5929\uFF08\u65E5\u5747\uFF0C\u7F51\u7AD9\u672A\u63D0\u4F9B\u8D77\u6B62\u65E5\u671F\uFF09";
    result.scope = { mode: "rank", categoryId: text2(s2.cateLevel2Id) };
    result.filterLabels = [`\u7C7B\u76EE\uFF1A${category}`, `\u7EDF\u8BA1\u5468\u671F\uFF1A${period10}`];
    result.datasets = ranks.map((r, index) => {
      const group = groups2[index], tagNames = index ? { B: "\u5E97\u94FA\u4E13\u6709\u8BCD", E: "\u7C7B\u76EE\u7CBE\u51C6\u8BCD", S: "\u884C\u4E1A\u70ED\u95E8\u8BCD", T: "\u8D8B\u52BF\u673A\u4F1A\u8BCD" } : { ACCELERATION: "\u8282\u4FC3\u70ED\u641C\u8BCD", TRENDS: "\u6D41\u91CF\u9ED1\u9A6C\u8BCD", COMPETITION: "\u7ADE\u5BF9\u70ED\u4E70\u8BCD", LOWLAND: "\u6D3C\u5730\u673A\u4F1A\u8BCD" };
      if (String(group.chartId) !== "15" || group.variables.nameKey !== "keyword") throw Error("UNKNOWN_CHART");
      return {
        key: index ? "shop-rank" : "category-rank",
        title: index ? "\u5E97\u94FA\u673A\u4F1A\u699C\u5355" : "\u7C7B\u76EE\u699C\u5355",
        period: period10,
        conditions: { categoryId: text2(s2.cateLevel2Id), days: 7 },
        notes: [`\u7C7B\u76EE\uFF1A${category}`, "\u7F51\u7AD9\u4EC5\u63D0\u4F9B\u8FC7\u53BB7\u5929\u65E5\u5747\u53E3\u5F84\uFF0C\u672A\u63D0\u4F9B\u7EDF\u8BA1\u8D77\u6B62\u65E5\u671F\uFF0C\u4E0D\u6309\u4E0B\u8F7D\u65E5\u671F\u5012\u63A8\u3002\u6C14\u6CE1\u5927\u5C0F\u3001\u4F4D\u7F6E\u4EC5\u7528\u4E8E\u5206\u5E03\u5C55\u793A\uFF0C\u4E0D\u4F5C\u4E3A\u641C\u7D22\u6307\u6570\u6216\u589E\u957F\u7387\u5BFC\u51FA\u3002", ...notes],
        sections: [
          ...r.tabs.map((tab) => section(text2(tab.value), text2(tab.text), ["\u6392\u540D", "\u5173\u952E\u8BCD", "\u4E0A\u699C\u7406\u7531"], list(tab.list).map((row, n) => ({ id: id2(tab.value, row.keyword), cells: [String(n + 1), text2(row.keyword), text2(row.text ?? row.flowAnalysisRecReason)] })))),
          section("bubbles", "\u5173\u952E\u8BCD\u5206\u5E03", ["\u5173\u952E\u8BCD", "\u8BCD\u7C7B\u578B"], group.data.map((row) => {
            if (!tagNames[row.tags]) throw Error("UNKNOWN_WORD_TYPE");
            return { id: id2(row.tags, row.keyword), cells: [text2(row.keyword), tagNames[row.tags]] };
          }))
        ]
      };
    });
    ready2();
    return;
  }
  const mode = text2(nav.tab), titles4 = { trend: "\u5E02\u573A\u8D8B\u52BF\u6570\u636E", word: "\u76F8\u5173\u8BCD", profile: "\u4EBA\u7FA4\u753B\u50CF\u5206\u6790", competitive: "\u7ADE\u4E89\u6D41\u91CF\u900F\u89C6" };
  if (nav.type !== "analysis" || !titles4[mode]) return;
  const el = find(base + "analysis/" + mode), s = state(el), params = nav.params;
  if (!el || !s || !Array.isArray(s.wordCategoryList) || JSON.stringify(copy(s.wordCategoryList)) !== JSON.stringify(copy(params?.wordCategoryList))) return;
  const words = s.wordCategoryList.map((w) => ({ word: text2(w.word), categoryId: text2(w.cateId), category: text2(w.cateList?.find((c) => String(c.cateId) === String(w.cateId))?.cateName) }));
  if (!words.length || words.some((w) => !w.word || !w.category)) return;
  const selected = words.find((w) => w.word === text2(s.originalWord)) ?? (mode === "trend" ? words[0] : null);
  if (!selected) return;
  const comparison = { compareType: text2(s.compareType), campaignId: text2(s.campaignId), adgroupId: text2(s.adgroupId) };
  result.scope = { mode: "analysis", words: words.map((w) => [w.word, w.categoryId]), ...comparison };
  result.traffic = { mode, profileMode: mode === "profile" ? text2(s.tab) : void 0 };
  verifySource(el, mode === "trend" ? [s.chartCubeAction] : mode === "word" ? [s.meanwhileWordList, s.againWordList, s.wordCategoryAction] : mode === "competitive" ? [s.cubeAction] : [], mode === "profile" ? s.compMap : void 0);
  const groups = charts(el), tables = components("list/table/index", el);
  const conditions4 = mode === "trend" ? { words: result.scope.words, ...comparison } : { word: selected.word, categoryId: selected.categoryId, ...mode === "profile" ? { words: result.scope.words } : {} };
  let period9 = "", sections = [], datePending = false;
  const detailNotes = [];
  if (mode === "trend") {
    const start = date2(s.startTime), end = date2(s.endTime);
    if (start > end || groups.length !== 6 || groups.some((g) => Number(g.moduleId) !== 1541)) return;
    conditions4.start = start;
    conditions4.end = end;
    period9 = `${start} \u81F3 ${end}`;
    const records = /* @__PURE__ */ new Map(), compared = /* @__PURE__ */ new Map();
    const metrics = ["impressionIndex", "clickIndex", "ctr", "cvr", "competitionIndex", "avgPrice"], metricNames = ["\u5C55\u73B0\u6307\u6570", "\u70B9\u51FB\u6307\u6570", "\u70B9\u51FB\u7387", "\u70B9\u51FB\u8F6C\u5316\u7387", "\u7ADE\u4E89\u6307\u6570", "\u5E02\u573A\u5747\u4EF7"];
    const compareFields = ["vsadPv", "vsclick", "vsctr", "vscvr", "vscompetitionIndex", "vsecpc"];
    for (const g of groups) {
      const metric = g.variables.yKey ? metrics.indexOf(g.variables.yKey) : metricNames.indexOf(g.variables.title);
      if (metric < 0) throw Error("UNKNOWN_METRIC");
      const fields = g.variables.fieldsConfig ? Object.entries(g.variables.fieldsConfig) : text2(g.variables.yKeyPrefix).split(",").filter(Boolean).map((name) => [name + g.variables.yKey, { name }]);
      if (!fields.length) throw Error("MISSING_SERIES");
      for (const row of g.data) for (const [field, config] of fields) {
        const day2 = date2(row.theDate), name = text2(config.name), isCompared = field === compareFields[metric] && Boolean(s.compareType);
        if (day2 < start || day2 > end || !name) throw Error("STALE_DATE");
        const key = id2(day2, name), map = isCompared ? compared : records, record = map.get(key) ?? { id: key, cells: [day2, name, ...metrics.map(() => "")] };
        const value = row[field];
        record.cells[metric + 2] = metric === 2 || metric === 3 ? percent(value) : numeric(value, metric === 5 ? isCompared ? 4 : 2 : 0);
        map.set(key, record);
      }
    }
    sections = [section("trend", "\u5E02\u573A\u8D8B\u52BF", ["\u65E5\u671F", "\u5206\u6790\u5BF9\u8C61", "\u5C55\u73B0\u6307\u6570", "\u70B9\u51FB\u6307\u6570", "\u70B9\u51FB\u7387", "\u70B9\u51FB\u8F6C\u5316\u7387", "\u7ADE\u4E89\u6307\u6570", "\u5E02\u573A\u5747\u4EF7\uFF08\u5143\uFF09"], [...records.values()])];
    if (compared.size) sections.push(section("comparison", "\u5E97\u94FA\u6216\u5355\u5143\u5BF9\u6BD4", ["\u65E5\u671F", "\u5BF9\u6BD4\u5BF9\u8C61", "\u5C55\u73B0\u91CF", "\u70B9\u51FB\u91CF", "\u70B9\u51FB\u7387", "\u70B9\u51FB\u8F6C\u5316\u7387", "\u7ADE\u4E89\u6307\u6570", "\u5E73\u5747\u70B9\u51FB\u6210\u672C\uFF08\u5143\uFF09"], [...compared.values()]));
    detailNotes.push("\u4FDD\u7559\u5168\u90E8\u65E5\u671F\u548C\u516D\u9879\u6307\u6807\uFF1B\u6D41\u91CF\u8303\u56F4\u4E3A\u4ED8\u8D39\u641C\u7D22\u3002\u7ADE\u4E89\u6307\u6570\u8861\u91CF\u8BCD\u4E0B\u7ADE\u54C1\u6570\u91CF\uFF0C\u5E97\u94FA\u7EF4\u5EA6\u6CA1\u6709\u8BE5\u6307\u6807\u3002");
  } else if (mode === "word") {
    const ranks = components("gallery/rank/index", el), cascade = components("list/cascade-table/index", el);
    if (ranks.length !== 2 || cascade.length !== 1 || groups.length !== 2 || ranks.some((r) => !Array.isArray(r.list)) || !Array.isArray(cascade[0].list)) return;
    const dates = [...new Set(ranks.flatMap((r) => r.list.map((v) => date2(v.theDate))))].sort();
    if (dates.length > 1) throw Error("MIXED_DATE");
    period9 = dates[0] ?? "\u524D\u5929\uFF08\u7F51\u7AD9\u672A\u8FD4\u56DE\u6570\u636E\u65E5\u671F\uFF09";
    conditions4.date = period9;
    sections = [1513, 1515].map((moduleId, index) => {
      const rank = ranks.find((r) => Number(r._moduleId) === moduleId), g = groups.find((g2) => Number(g2.moduleId) === moduleId);
      if (!rank || !g || String(g.chartId) !== "18") throw Error("RELATED_NOT_READY");
      const title = index ? "\u8FD8\u4F1A\u641C\u7D22\u8BCD" : "\u7EC4\u5408\u641C\u7D22\u8BCD";
      return section(index ? "again" : "combination", title, ["\u8BB0\u5F55\u7C7B\u578B", "\u5173\u952E\u8BCD", "\u5C55\u73B0\u6307\u6570", "\u5E02\u573A\u70B9\u51FB\u7387", "\u5E02\u573A\u5E73\u5747\u51FA\u4EF7\uFF08\u5143\uFF09"], [
        ...g.data.map((r) => ({ id: id2("\u63CF\u8FF0\u8BCD", r.word), cells: ["\u6C14\u6CE1\u63CF\u8FF0\u8BCD", text2(r.word), "", "", ""] })),
        ...rank.list.map((r) => ({ id: id2("\u5173\u952E\u8BCD", r.categoryId, r.normalWord), cells: ["\u5173\u952E\u8BCD\u660E\u7EC6", text2(r.word?.content ?? r.originalWord), numeric(r.impressionIndex, 0), percent(r.ctr), numeric(r.avgPrice, 2)] }))
      ]);
    });
    sections.push(section("recommendations", "\u76F8\u5173\u8BCD\u63A8\u8350", ["\u884C\u4E1A\u7C7B\u76EE", "\u5173\u952E\u8BCD", "\u5C55\u73B0\u6307\u6570", "\u70B9\u51FB\u6307\u6570", "\u70B9\u51FB\u7387", "\u70B9\u51FB\u8F6C\u5316\u7387", "\u7ADE\u4E89\u6307\u6570", "\u5E02\u573A\u5747\u4EF7\uFF08\u5143\uFF09"], cascade[0].list.flatMap((c) => {
      if (!Array.isArray(c.suggestBidWordList)) throw Error("RECOMMENDATIONS_LOADING");
      return c.suggestBidWordList.map((r) => ({ id: id2(c.cateId, r.word), cells: [text2(c.cateName), text2(r.word), numeric(r.impressionIndex, 0), numeric(r.clickIndex, 0), percent(r.ctr), percent(r.cvr), numeric(r.competitionIndex, 0), numeric(r.avgPrice, 2)] }));
    })));
    detailNotes.push("\u7EC4\u5408\u641C\u7D22\u8BCD\u3001\u8FD8\u4F1A\u641C\u7D22\u8BCD\u4FDD\u7559\u63CF\u8FF0\u8BCD\u53CA\u5B8C\u6574\u8BCD\u8868\uFF1B\u76F8\u5173\u8BCD\u63A8\u8350\u4FDD\u7559\u7F51\u7AD9\u8FD4\u56DE\u7684\u5404\u884C\u4E1A\u7C7B\u76EE\uFF0C\u4E0D\u5C06\u4E0D\u540C\u7C7B\u76EE\u91CD\u590D\u8BCD\u5408\u5E76\u3002\u6C14\u6CE1\u5927\u5C0F\u4E0D\u4F5C\u4E3A\u641C\u7D22\u91CF\u3002");
  } else {
    const days = mode === "competitive" ? Number(s.dateType) : 7, moduleId = mode === "profile" ? 1467 : 1468;
    if (!Number.isSafeInteger(days) || days < 1) return;
    const dates = globalThis.__dabiWxtTrafficDates ?? [];
    const query = [...dates].reverse().find((q) => q.account === result.account && q.moduleId === moduleId && q.word === selected.word && q.categoryId === selected.categoryId && q.wordList === words.map((w) => w.word).join(",") && q.days === days);
    datePending = !query;
    period9 = query ? `${date2(query.start)} \u81F3 ${date2(query.end)}` : `\u8FC7\u53BB${days}\u5929\uFF08\u65E5\u671F\u5F85\u8BFB\u53D6\uFF09`;
    Object.assign(conditions4, { days, start: query?.start ?? "", end: query?.end ?? "" });
    detailNotes.push(mode === "profile" ? "\u7F51\u7AD9\u53E3\u5F84\uFF1A\u8FC7\u53BB7\u5929\uFF1B\u6570\u636E\u8303\u56F4\u4FDD\u7559\u7F51\u7AD9\u5B9E\u9645\u67E5\u8BE2\u8D77\u6B62\u65E5\u671F\uFF0C\u4E0D\u628A\u7ED3\u675F\u8FB9\u754C\u989D\u5916\u7B97\u6210\u4E00\u5929\u3002" : `\u7F51\u7AD9\u53E3\u5F84\uFF1A\u8FC7\u53BB${days}\u5929\uFF08\u65E5\u5747\uFF09\uFF1B\u6570\u636E\u8303\u56F4\u4FDD\u7559\u5B9E\u9645\u67E5\u8BE2\u65E5\u671F\u3002`);
    if (mode === "competitive") {
      const prices = groups.find((g) => String(g.chartId) === "16"), hours = groups.find((g) => String(g.chartId) === "28");
      const province = tables.find((t) => t.fieldList?.some((f) => f.code === "provinceName")), traffic = tables.find((t) => t.fieldList?.some((f) => f.code === "pvName"));
      if (!prices || !hours || !Array.isArray(province?.list) || !Array.isArray(traffic?.list)) return;
      sections = [
        section("prices", "\u7ADE\u4E89\u900F\u89C6", ["\u51FA\u4EF7\u6863\u4F4D", "\u7ADE\u4E89\u6307\u6570", "\u5C55\u73B0\u6307\u6570"], prices.data.map((r) => ({ id: id2(r.priceInterval), cells: [text2(r.priceInterval), numeric(r.competition, 0), numeric(r.impressionIndex, 0)] }))),
        section("hours", "\u641C\u7D22\u65F6\u6BB5\u5206\u5E03", ["\u65F6\u6BB5", "\u5C55\u73B0\u6307\u6570", "\u70B9\u51FB\u7387"], hours.data.map((r) => ({ id: id2(r.time), cells: [`${r.time}:00-${Number(r.time) + 1}:00`, numeric(r.visitorNum, 0), percent(r.ctr)] }))),
        section("provinces", "\u5730\u57DF\u5206\u5E03", ["\u7701\u4EFD", "\u5C55\u73B0\u6307\u6570", "\u70B9\u51FB\u6307\u6570", "\u70B9\u51FB\u7387", "\u70B9\u51FB\u8F6C\u5316\u7387", "\u5E73\u5747\u70B9\u51FB\u5355\u4EF7\uFF08\u5143\uFF09", "\u7ADE\u4E89\u6307\u6570"], province.list.map((r) => ({ id: id2(r.provinceId), cells: [text2(r.provinceName), numeric(r.impressionIndex, 0), numeric(r.clickIndex, 0), percent(r.ctrIndex), percent(r.cvrIndex), numeric(r.cpcIndex, 4), numeric(r.competition, 0)] }))),
        section("sources", "\u6D41\u91CF\u900F\u89C6", ["\u6838\u5FC3\u6D41\u91CF\u6765\u6E90", "\u5C55\u73B0\u6307\u6570", "\u70B9\u51FB\u6307\u6570", "\u70B9\u51FB\u7387", "\u70B9\u51FB\u8F6C\u5316\u7387", "\u5E02\u573A\u5747\u4EF7\uFF08\u5143\uFF09", "\u7ADE\u4E89\u6307\u6570"], traffic.list.map((r) => ({ id: id2(r.pvtypeId), cells: [text2(r.pvName), numeric(r.impressionIndex, 0), numeric(r.clickIndex, 0), percent(r.ctrIndex), percent(r.cvrIndex), numeric(r.avgPrice, 2), numeric(r.competition, 0)] })))
      ];
    } else {
      const gender = components("traffic-analysis/gender", el);
      if (!["impression", "cvr"].includes(s.tab) || gender.length !== 1 || !Array.isArray(gender[0].progressList)) return;
      const label = s.tab === "impression" ? "\u6570\u91CF\u5360\u6BD4" : "\u8F6C\u5316\u7387";
      sections.push(section("gender-" + s.tab, `\u6027\u522B${label}`, ["\u5206\u6790\u5BF9\u8C61", "\u6027\u522B", label], gender[0].progressList.filter((p) => p.isShow).flatMap((p) => {
        if (!Array.isArray(p.ratioList) || p.ratioList.length !== (s.tab === "impression" ? 1 : 2)) throw Error("GENDER_LOADING");
        const male = p.ratioList[0].ratio, female = s.tab === "impression" ? male == null || male === "" ? "" : 100 - Number(male) : p.ratioList[1].ratio;
        return [["\u7537", male], ["\u5973", female]].map(([name, value]) => ({ id: id2(p.name, name), cells: [text2(p.name), name, percent(value, 1)] }));
      })));
      for (const g of groups.filter((g2) => String(g2.chartId) === "16")) {
        const sets = Array.isArray(g.dataList) && g.dataList.length ? g.dataList : [{ data: g.data, variables: g.variables }];
        const rows = [];
        for (const set of sets) {
          const variables = set.variables ?? g.variables, data = set.data;
          if (!Array.isArray(data) || !variables.fieldsConfig) throw Error("PROFILE_LOADING");
          for (const r of data) for (const [field, config] of Object.entries(variables.fieldsConfig)) rows.push({ id: id2(r.tagId, r.tagValue, config.name), cells: [text2(config.name), text2(r.tagName), text2(r.tagValueName), percent(r[field])] });
        }
        const tag = g.data[0]?.tagId ?? g.variables.xField;
        sections.push(section("attribute-" + tag + "-" + s.tab, `${text2(g.data[0]?.tagName) || "\u57FA\u7840\u5C5E\u6027"}${label}`, ["\u5206\u6790\u5BF9\u8C61", "\u5C5E\u6027", "\u5206\u7EC4", label], rows));
      }
      tables.forEach((t, index) => {
        if (!Array.isArray(t.list)) throw Error("CROWD_LOADING");
        sections.push(section("crowds-" + index, ["\u9AD8\u70B9\u51FB\u4EBA\u7FA4", "\u9AD8\u8F6C\u5316\u7387\u4EBA\u7FA4", "\u9AD8\u8986\u76D6\u7387\u4EBA\u7FA4"][index] ?? "\u4F18\u8D28\u4EBA\u7FA4\u7EC4\u5408", ["\u4EBA\u7FA4\u7EC4\u5408", "\u884C\u4E1A\u70B9\u51FB\u7387", "\u884C\u4E1A\u8F6C\u5316\u7387", "\u5C55\u73B0\u6307\u6570"], t.list.map((r) => {
          const p = r.label?.crowdPrepertiesMap;
          return { id: id2(p?.crowdName), cells: [text2(p.crowdName), percent(p.ctr), percent(p.cvr), numeric(p.imp, 0)] };
        })));
      });
      const cloud = groups.find((g) => String(g.chartId) === "15");
      if (cloud) sections.push(section("categories", "\u5173\u8054\u8D2D\u4E70\u7C7B\u76EE", ["\u5F53\u524D\u7C7B\u76EE", "\u5173\u8054\u7C7B\u76EE", "\u5F53\u524D\u7C7B\u76EE\u91CF\u7EA7\u6307\u6570", "\u5173\u8054\u7C7B\u76EE\u91CF\u7EA7\u6307\u6570", "\u5173\u8054\u5EA6\u5206\u7EC4"], cloud.data.map((r) => ({ id: id2(r.obsCateId, r.refCateId), cells: [text2(r.obsCateName), text2(r.refCateName), numeric(r.obsCateVolumnIndex, 2), numeric(r.refCateVolumnIndex, 2), { 1: "\u4F4E", 2: "\u4E2D", 3: "\u9AD8" }[r.tgi] ?? ""] }))));
      detailNotes.push("\u5408\u5E76\u6570\u91CF\u5360\u6BD4\u4E0E\u8F6C\u5316\u6548\u679C\uFF1B\u6027\u522B\u5360\u6BD4\u6CBF\u7528\u7F51\u7AD9\u7537\u5973\u4E92\u8865\u89C4\u5219\uFF0C\u5176\u4F59\u5360\u6BD4\u76F4\u63A5\u53D6\u7F51\u7AD9\u8BA1\u7B97\u7ED3\u679C\u3002\u5173\u8054\u5EA6\u9AD8\u3001\u4E2D\u3001\u4F4E\u662F\u7F51\u7AD9\u5206\u7EC4\uFF0C\u4E0D\u662F\u539F\u59CBTGI\u6570\u503C\u3002");
    }
  }
  result.filterLabels = [...(mode === "trend" ? words : [selected]).map((w) => `\u5173\u952E\u8BCD\uFF1A${w.word}\uFF1B\u7C7B\u76EE\uFF1A${w.category}`), `\u7EDF\u8BA1\u5468\u671F\uFF1A${period9}`, ...mode === "trend" && s.compareType ? [`\u5BF9\u6BD4\uFF1A${s.compareType === "shop" ? "\u5E97\u94FA" : text2(s.adgroupName) || text2(s.campaignName)}`] : []];
  result.datasets = [{ key: mode, title: titles4[mode], period: period9, conditions: conditions4, notes: [...result.filterLabels, ...detailNotes, ...notes], sections, ...datePending ? { datePending: true } : {}, ...mode === "profile" ? { collection: { type: "traffic-profile", selected: text2(s.tab) } } : {} }];
  ready2();
}

// packages/tx/wxt/scene-reports/universal-insight.ts
var universalChannelTitles = {
  "channels-1": "\u6E20\u9053\u8868\u73B0\xB7\u6548\u679C\u5E7F\u544A",
  "channels-2": "\u6E20\u9053\u8868\u73B0\xB7\u54C1\u724C\u53CA\u7AD9\u5916\u5E7F\u544A",
  "channels-3": "\u6E20\u9053\u8868\u73B0\xB7\u975E\u5E7F\u544A"
};
var universalChannelScope = (s) => canonical([s.account, s.scope.attributionMode, s.scope.attributionScale, s.scope.benchmarkId, s.scope.channel]);
function readUniversalInsight(h, itemDefinitions) {
  const { root, state, find, text: text2, result } = h;
  const base = "dmp-new/views/pages/universal-insight/", r = root(base + "index");
  const overview = state(find(base + "overview")), channel = state(find(base + "channels")), customer = state(find(base + "customer")), items = state(find(base + "items"));
  if (!r || [overview, channel, customer, items].some((s) => !s || ["attributionMode", "attributionScale", "benchmarkId"].some((k) => String(s[k]) !== String(r[k])))) return;
  const nativeRoot = Object.values(find(base + "index")?.vframe || {}).find((v) => v?.updater?.get);
  if (nativeRoot && typeof window !== "undefined") {
    const key = Symbol.for("dabiai.universal.goods.pageInstances");
    const registry = window[key] ??= { next: 0, roots: /* @__PURE__ */ new WeakMap() };
    if (!registry.roots.has(nativeRoot)) registry.roots.set(nativeRoot, ++registry.next);
    result.pageInstance = `${performance.timeOrigin}:${registry.roots.get(nativeRoot)}`;
  }
  const common = { attributionMode: text2(r.attributionMode), attributionScale: text2(r.attributionScale), benchmarkId: text2(r.benchmarkId) };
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
    const rate = kind === 2 || String(kind).startsWith("rate"), money = /gmv|amt|cost|charge|price|orderValue|roi/i.test(code);
    return rate ? (n * 100).toFixed(2) + "%" : n.toFixed(/clickCost/i.test(code) ? 4 : money || kind === 1 || String(kind).startsWith("float") ? 2 : 0);
  };
  const dates = (s) => {
    const v = { beginDate: text2(s.beginDate), endDate: text2(s.endDate), peerBeginDate: text2(s.peerBeginDate), peerEndDate: text2(s.peerEndDate) };
    if (Object.values(v).some((x) => !/^\d{4}-\d{2}-\d{2}$/.test(x))) throw Error("INVALID_UNIVERSAL_DATE");
    return v;
  };
  const period9 = (s) => `${s.beginDate} \u81F3 ${s.endDate}`;
  const sec = (key, title, columns3, rows) => ({ key, title, columns: columns3, rows: rows.map((cells, i) => ({ id: String(i), cells })) });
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
  const make = (key, title, s, conditions4, sections, notes = []) => ({ key, title, period: period9(s), conditions: { ...common, ...conditions4 }, notes: commonNotes.concat([`\u5206\u6790\u5468\u671F\uFF1A${period9(s)}`, `\u5BF9\u6BD4\u5468\u671F\uFF1A${s.peerBeginDate} \u81F3 ${s.peerEndDate}`], notes), sections, ...!sections.some((x) => x.rows.length) ? { unavailable: "empty" } : {} });
  const od = dates(overview), cd = dates(channel), gd = dates(items);
  if (![1, 7, 30].includes(Number(customer.datePeriod)) || !/^\d{4}-\d{2}-\d{2}$/.test(customer.endDate)) return;
  const end = Date.parse(customer.endDate + "T00:00:00Z"), days = Number(customer.datePeriod), day2 = (x) => new Date(x).toISOString().slice(0, 10);
  const nd = { beginDate: day2(end - (days - 1) * 864e5), endDate: customer.endDate, peerBeginDate: day2(end - (2 * days - 1) * 864e5), peerEndDate: day2(end - days * 864e5) };
  const defs = channel.indSelected?.map((key) => channel.indList?.find((f) => f.value === key));
  if (!Array.isArray(defs) || defs.some((f) => !f) || !Array.isArray(channel.list)) return;
  const channelColumns = ["\u573A\u666F\u540D\u79F0", ...defs.flatMap((f) => {
    const label = text2(f.text);
    return ["bg", "original"].includes(f.valueType) ? [label] : [label, label + "\u5BF9\u6BD4", ...channel.benchmark && !f.hideBench ? [label + "\u540C\u884C", label + "\u540C\u884C\u5BF9\u6BD4"] : []];
  })];
  const channelRows = [];
  const metricCells = (row, f) => {
    const d = row[f.value], value = d && typeof d === "object" ? d.channel : d;
    const main = fmt(value, f.valueType, f.value);
    if (["bg", "original"].includes(f.valueType)) return [main];
    return [main, fmt(d?.channelChangeRate, "rate"), ...channel.benchmark && !f.hideBench ? [fmt(d?.bench, f.valueType, f.value), fmt(d?.benchChangeRate, "rate")] : []];
  };
  const visit = (rows, parent = "") => {
    for (const row of rows) {
      const name = row.isTotal ? text2(channel.tabs?.find((t) => t.value === channel.channelType)?.text) + "\u603B\u8BA1" : text2(row.channelName);
      channelRows.push([parent ? parent + "-" + name : name, ...defs.flatMap((f) => metricCells(row, f))]);
      if (Array.isArray(row.subChannels)) visit(row.subChannels, parent ? parent + "-" + name : name);
    }
  };
  visit(channel.list);
  const mode = String(items.selectedTab).endsWith("/cate-list") ? "cate" : "item";
  const detailPath = mode === "cate" ? base + "items/cate-list" : "dmp-new/views/pages/items/overview-new/item-list/index";
  const el = find(detailPath), list = state(el);
  if (!list || !Array.isArray(list.list) || ["beginDate", "endDate", "peerBeginDate", "peerEndDate", "attributionScale", "attributionMode"].some((k) => text2(list[k]) !== text2(items[k])) || mode === "item" && (String(list.type) !== "5" || String(list.indicatorType) !== "5")) return;
  const fields = mode === "cate" ? list.indSelected?.map((key) => list.indList.find((f) => f.value === key)) : list.indicators;
  if (!Array.isArray(fields) || fields.some((f) => !f)) return;
  const page = Number(list.page), size = Number(list.pageSize), total = Number(list.pager?.total);
  if (![page, size, total].every(Number.isSafeInteger) || page < 1 || size < 1 || total < 0 || Number(list.pager.currentPage) !== page || Number(list.pager.pageSize) !== size || Number(list.pager.position) !== (page - 1) * size || list.list.length !== Math.min(size, Math.max(0, total - (page - 1) * size))) return;
  const pager = state(el?.querySelector('[mx-view^="magix-ports/gallery/mx-pagination/index"]') || void 0);
  const sizes = mode === "cate" && pager?.sizesChange !== false && Array.isArray(pager?.sizes) ? pager.sizes.map(Number).filter((v) => Number.isSafeInteger(v) && v > 0) : [];
  const selectedPeer = mode === "item" && !!list.benchmark;
  const columns2 = mode === "cate" ? ["\u7C7B\u76EEID", "\u7C7B\u76EE\u540D\u79F0", ...fields.flatMap((f) => [text2(f.text), text2(f.text) + "\xB7\u5BF9\u6BD4\u671F", text2(f.text) + "\xB7\u53D8\u5316"])] : ["\u5B9D\u8D1DID", "\u5B9D\u8D1D\u5B8C\u6574\u540D\u79F0", "\u4E0A\u67B6\u5929\u6570", "\u751F\u547D\u5468\u671F", "\u652F\u4ED8\u91D1\u989D\u7C7B\u76EE\u6392\u540D", "\u8F8330\u5929\u524D\u6392\u540D\u53D8\u5316", "\u6D1E\u5BDF\u6807\u7B7E", ...fields.flatMap((f) => [text2(f.text), text2(f.text) + "\xB7\u73AF\u6BD4", ...selectedPeer ? [text2(f.text) + "\xB7\u540C\u884C", text2(f.text) + "\xB7\u540C\u884C\u53E3\u5F84"] : []])];
  const detail = { key: "records", title: mode === "cate" ? "\u7C7B\u76EE\u660E\u7EC6" : "\u5B9D\u8D1D\u660E\u7EC6", columns: columns2, rows: list.list.map((row, index) => {
    const id2 = mode === "cate" ? row.cateId : row.id;
    if (!id2 || typeof id2 === "number" && !Number.isSafeInteger(id2)) throw Error("INVALID_ITEM_ID");
    const cells = mode === "cate" ? [text2(id2), text2(row.cateName), ...fields.flatMap((f) => {
      const d = row[f.value] || {}, a = d.own, b = d.ownPeriod;
      return [fmt(a, f.valueType, f.value), fmt(b, f.valueType, f.value), a != null && b != null && Number(b) !== 0 ? fmt((Number(a) - Number(b)) / Number(b), "rate") : ""];
    })] : [text2(id2), text2(row.name), text2(row.onlineDays), (row.lifeCycleList || []).map((x) => text2(x.lifeCycleDesc)).join("\u3001"), text2(row.cateRankDesc), strip(row.cateRankComparison), (row.itemLabelsV2 || []).map((x) => text2(x.name)).join("\u3001"), ...fields.flatMap((f) => {
      const d = row.indicators?.find((x) => x.key === f.value), peer = selectedPeer && !f.disablePeerValue && f.value !== "alipayAmt";
      return [fmt(d?.value, f.valueType, f.value), fmt(d?.growthRate, "rate"), ...selectedPeer ? [peer ? fmt(d?.generalizedPeerValue ?? d?.peerValue, f.valueType, f.value) : "", peer ? text2(d?.comparisonName) : ""] : []];
    })];
    return { id: String((page - 1) * size + index), cells };
  }) };
  const filtered = mode === "item" ? list : {};
  const listConditions = { cateId: text2(filtered.cateId), lifeStageCodes: filtered.lifeStageCodes || [], itemLabels: filtered.itemLabels || [], potentialLevels: filtered.potentialLevels || [], priceLevels: filtered.priceLevels || [], keyword: text2(filtered.keyword) };
  const goods = make("goods-" + mode, mode === "cate" ? "\u8D27\u54C1\u7BA1\u7406\xB7\u7C7B\u76EE" : "\u8D27\u54C1\u7BA1\u7406\xB7\u5B9D\u8D1D", gd, { ...gd, benchmark: !!items.benchmark, mode, ...listConditions, fields: fields.map((f) => f.value) }, [tree(items, "own"), detail], [`\u660E\u7EC6\u8303\u56F4\uFF1A\u5F53\u524D\u7B5B\u9009\u4E0B\u7684${total}\u4E2A${mode === "cate" ? "\u7C7B\u76EE" : "\u5B9D\u8D1D"}\u3002`, "\u6C47\u603B\u4E0E\u660E\u7EC6\u5206\u522B\u4FDD\u5B58\uFF0C\u4E0D\u80FD\u5C06\u660E\u7EC6\u7B80\u5355\u76F8\u52A0\u66FF\u4EE3\u5168\u5E97\u6C47\u603B\u3002", ...mode === "item" ? ["\u5B9D\u8D1D\u540C\u884C\u4E3A\u5404\u6307\u6807\u6807\u660E\u7684\u540C\u884C\u540C\u5C42\uFF1B\u4E0E\u4E0A\u65B9\u751F\u547D\u5468\u671F\u6C47\u603B\u7684\u540C\u884C\u7EDF\u8BA1\u8303\u56F4\u4E0D\u540C\u3002"] : []]);
  goods.collection = { type: "universal-goods", mode, offset: (page - 1) * size, size, total, maxSize: mode === "item" ? 100 : sizes.length ? Math.max(...sizes) : size, selectableSize: sizes.length > 0 };
  result.scope = { ...common, overview: { ...od, benchmark: !!overview.benchmark }, channel: { ...cd, benchmark: !!channel.benchmark, diffType: channel.diffType, diffValue: channel.diffValue || "" }, customer: { ...nd, benchmark: !!customer.benchmark }, goods: { ...gd, benchmark: !!items.benchmark, ...listConditions } };
  result.filterLabels = commonNotes.concat([`\u7ECF\u8425\u603B\u89C8\uFF1A${period9(od)}`, `\u6E20\u9053\uFF1A${period9(cd)}\uFF1B${text2(channel.diffName) || "\u5F53\u524D\u5E97\u94FA"}`, `\u65B0\u8001\u5BA2\uFF1A${period9(nd)}`, `\u8D27\u54C1\uFF1A${period9(gd)}`]);
  result.datasets = [make("overview", "\u7ECF\u8425\u603B\u89C8", od, { ...od, benchmark: !!overview.benchmark }, [tree(overview)]), make("channels-" + channel.channelType, "\u6E20\u9053\u8868\u73B0\xB7" + text2(channel.tabs?.find((t) => t.value === channel.channelType)?.text), cd, { ...cd, benchmark: !!channel.benchmark, channelType: channel.channelType, diffType: channel.diffType, diffValue: channel.diffValue || "", fields: channel.indSelected }, [sec("channels", "\u6E20\u9053\u8868\u73B0", channelColumns, channelRows)], [`\u5206\u6790\u5BF9\u8C61\uFF1A${text2(channel.diffName) || "\u5F53\u524D\u5E97\u94FA"}`]), make("customers", "\u65B0\u8001\u5BA2\u5206\u6790", nd, { ...nd, benchmark: !!customer.benchmark }, [tree(customer)], ["\u5BF9\u6BD4\u4E3A\u76F8\u90BB\u7B49\u957F\u5468\u671F\u3002"]), goods];
  const nativeConstant = Object.entries(globalThis.window?.seajs?.cache || {}).find(([k]) => /\/universal-insight\/constant(?:\.js)?$/.test(k))?.[1];
  const cateFields = nativeConstant?.exports?.ITEM_LIST_INDICATORS?.flatMap((g) => g.inds || []).filter((f) => f.default);
  const params = new URLSearchParams(location.hash.split("?")[1] || "");
  const emptyFilters = { cateId: "", lifeStageCodes: [], itemLabels: [], potentialLevels: [], priceLevels: [], keyword: "" };
  const defaultDataset = (kind, fs) => {
    const peer = kind === "item" && !!items.benchmark;
    const defaultColumns = kind === "cate" ? ["\u7C7B\u76EEID", "\u7C7B\u76EE\u540D\u79F0", ...fs.flatMap((f) => [text2(f.text), text2(f.text) + "\xB7\u5BF9\u6BD4\u671F", text2(f.text) + "\xB7\u53D8\u5316"])] : ["\u5B9D\u8D1DID", "\u5B9D\u8D1D\u5B8C\u6574\u540D\u79F0", "\u4E0A\u67B6\u5929\u6570", "\u751F\u547D\u5468\u671F", "\u652F\u4ED8\u91D1\u989D\u7C7B\u76EE\u6392\u540D", "\u8F8330\u5929\u524D\u6392\u540D\u53D8\u5316", "\u6D1E\u5BDF\u6807\u7B7E", ...fs.flatMap((f) => [text2(f.text), text2(f.text) + "\xB7\u73AF\u6BD4", ...peer ? [text2(f.text) + "\xB7\u540C\u884C", text2(f.text) + "\xB7\u540C\u884C\u53E3\u5F84"] : []])];
    return {
      ...goods,
      key: "goods-" + kind,
      title: kind === "cate" ? "\u8D27\u54C1\u7BA1\u7406\xB7\u7C7B\u76EE" : "\u8D27\u54C1\u7BA1\u7406\xB7\u5B9D\u8D1D",
      collection: void 0,
      conditions: { ...goods.conditions, mode: kind, ...emptyFilters, keyword: kind === "item" ? text2(params.get("keyword")) : "", fields: fs.map((f) => f.value) },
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
var goodsTitles = { "goods-cate": "\u8D27\u54C1\u7BA1\u7406\xB7\u7C7B\u76EE", "goods-item": "\u8D27\u54C1\u7BA1\u7406\xB7\u5B9D\u8D1D" };
var goodsScope = (s) => {
  const d = s.datasets.find((d2) => goodsTitles[d2.key]);
  return canonical([s.account, ...["bizCode", "attributionMode", "attributionScale", "benchmarkId", "benchmarkMembers", "beginDate", "endDate", "peerBeginDate", "peerEndDate", "benchmark"].map((k) => d?.conditions[k])]);
};
function goodsSlots(s, previous = []) {
  return Object.entries(goodsTitles).map(([key, title]) => s.datasets.find((d) => d.key === key) ?? previous.find((d) => d.key === key && (key !== "goods-item" || !s.goodsDefaults?.some((def) => def.key === key && def.conditions.keyword !== d.conditions.keyword))) ?? s.goodsDefaults?.find((d) => d.key === key) ?? { key, title, period: "", conditions: {}, notes: [], sections: [] });
}

// packages/tx/wxt/scene-reports/shop-insight.ts
function readShopInsight(h) {
  const { root, state, find, text: text2, result } = h;
  const r = root("dmp-new/views/pages/cross-bp/item-insight/index");
  const base = "dmp-new/views/pages/items/overview-new/";
  const parent = state(find(base + "index")), metrics = state(find(base + "inds")), categories = state(find(base + "pinlei"));
  if (!r || !parent || !metrics || !categories || r.bizCode !== "universalBP") return;
  const end = text2(r.endDate), days = Number(r.period);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(end) || ![1, 7, 30].includes(days)) return;
  const at = Date.parse(end + "T00:00:00Z");
  if (!Number.isFinite(at) || new Date(at).toISOString().slice(0, 10) !== end) return;
  const date2 = (offset) => new Date(at - offset * 864e5).toISOString().slice(0, 10);
  const start = date2(days - 1), period9 = `${start} \u81F3 ${end}`, comparison = `${date2(days * 2 - 1)} \u81F3 ${date2(days)}`;
  if (text2(r.dateCompare) !== `${period9} \u5BF9\u6BD4 ${comparison}`) return;
  const same = (s) => s && s.bizCode === r.bizCode && text2(s.endDate) === end && Number(s.period) === days;
  if (![parent, metrics, categories].every(same) || metrics.loading || typeof parent.showBenchmark !== "boolean" || metrics.showBenchmark !== parent.showBenchmark) return;
  const data = metrics.data, peer = metrics.dataBenchmark, fields = metrics.indsManage, structure = metrics.indsStructure;
  if (!data || !Array.isArray(fields) || !Array.isArray(structure) || !fields.length || !structure.length) return;
  if (![...fields, ...structure].every((f) => Object.hasOwn(data, f.value))) return;
  const doc = document;
  const witnesses = doc.__wxtShopResults ??= /* @__PURE__ */ new WeakMap();
  const el = find(base + "inds"), query = JSON.stringify([result.account, start, end]);
  const previous = witnesses.get(el);
  if (previous && previous.query !== query && (previous.data === data || metrics.showBenchmark && previous.peer === peer)) return;
  witnesses.set(el, { query, data, peer });
  const showPeer = metrics.showBenchmark;
  if (showPeer && (!peer || !fields.filter((f) => !f.hidePeer).every((f) => Object.hasOwn(peer, f.value) || f.generalizedKey && Object.hasOwn(peer, f.generalizedKey)))) return;
  const fmt = (value, type = "", code = "") => {
    if (value == null || value === "" || ["-", "--", "\u2014"].includes(String(value))) return "";
    if (type === "original") return text2(value);
    const n = Number(value);
    if (!Number.isFinite(n)) throw Error("INVALID_SHOP_VALUE");
    if (type === "score") return String(n / 2);
    if (type.startsWith("rate")) {
      const x = (n * 100).toFixed(2);
      return (Number(x) === 0 ? "0.00" : x) + "%";
    }
    return type.startsWith("float") || code === "gmv" ? n.toFixed(2) : String(n);
  };
  const columns2 = [], cells = [];
  for (const f of fields) {
    columns2.push(text2(f.text), `${text2(f.text)}\u73AF\u6BD4`);
    cells.push(fmt(data[f.value], f.valueType, f.value), fmt(data[f.value + "GrowthRate"], "rate"));
    if (showPeer && !f.hidePeer) {
      columns2.push(`${text2(f.text)}\u540C\u884C\u540C\u5C42\u5747\u503C`);
      cells.push(f.generalizedKey && peer[f.generalizedKey] != null ? text2(peer[f.generalizedKey]) : fmt(peer[f.value], f.valueType, f.value));
    }
  }
  const common = { start, end, period: days }, notes = [`\u73AF\u6BD4\u5468\u671F\uFF1A${comparison}`];
  result.scope = common;
  result.filterLabels = [`\u7EDF\u8BA1\u5468\u671F\uFF1A\u8FD1${days}\u5929\uFF08${period9}\uFF09`, `\u73AF\u6BD4\u5468\u671F\uFF1A${comparison}`, ...showPeer ? ["\u5E97\u94FA\u6982\u51B5\uFF1A\u67E5\u770B\u540C\u884C\u540C\u5C42\u5747\u503C"] : []];
  result.datasets = [{
    key: "overview",
    title: "\u5E97\u94FA\u6982\u51B5",
    period: period9,
    conditions: { ...common, showPeer },
    notes,
    sections: [
      { key: "summary", title: "\u5168\u5E97\u7ECF\u8425\u8868\u73B0", columns: columns2, rows: [{ id: "shop", cells }] },
      { key: "structure", title: "\u8D27\u54C1\u7ED3\u6784", columns: ["\u6307\u6807", "\u6570\u91CF", "GMV\u5360\u6BD4"], rows: structure.map((f) => ({ id: text2(f.value), cells: [text2(f.text), fmt(data[f.value], f.valueType), fmt(data[f.valuePropotion], "rate")] })) }
    ]
  }];
  const leaf = state(find("dmp-new/views/pages/items/pinxian/leaf-cate"));
  let section = { key: "categories", title: "\u53F6\u5B50\u7C7B\u76EE\u6982\u51B5", columns: ["\u53F6\u5B50\u7C7B\u76EE\u540D\u79F0"], rows: [] };
  let page = 1, size = 5, total = 0, order = "";
  if (categories.show) {
    if (!same(leaf) || !leaf.isSimple || !Array.isArray(leaf.list) || !Array.isArray(leaf.selectedInds) || !Array.isArray(leaf.CATE_INDS)) return;
    const selected = leaf.selectedInds.map((key) => leaf.CATE_INDS.find((f) => f.value === key));
    if (!selected.length || selected.some((f) => !f)) return;
    page = Number(leaf.page);
    size = Number(leaf.pageSize);
    total = Number(leaf.pager?.total);
    if (![page, size, total].every(Number.isSafeInteger) || page < 1 || size < 1 || total < 0 || Number(leaf.pager.currentPage) !== page || Number(leaf.pager.pageSize) !== size || leaf.list.length !== Math.min(size, Math.max(0, total - (page - 1) * size)) || total > 0 && (page - 1) * size >= total) return;
    order = JSON.stringify([text2(leaf.orderIndicator), text2(leaf.orderType)]);
    section = {
      key: "categories",
      title: "\u53F6\u5B50\u7C7B\u76EE\u6982\u51B5",
      columns: ["\u53F6\u5B50\u7C7B\u76EE\u540D\u79F0", ...selected.flatMap((f) => [text2(f.text) + (f.valueType === "score" ? "\uFF08\u661F\uFF09" : ""), ...f.hasChain ? [`${text2(f.text)}\u73AF\u6BD4`] : []])],
      rows: leaf.list.map((row) => {
        if (row.cateId == null || text2(row.cateId) === "" || typeof row.cateId === "number" && !Number.isSafeInteger(row.cateId) || !text2(row.cateName)) throw Error("INVALID_CATEGORY");
        return { id: text2(row.cateId), cells: [text2(row.cateName), ...selected.flatMap((f) => [fmt(row[f.value], f.valueType), ...f.hasChain ? [fmt(row[f.value + "GrowthRate"], "rate")] : []])] };
      })
    };
  }
  result.datasets.push({
    key: "categories",
    title: "\u53F6\u5B50\u7C7B\u76EE\u6982\u51B5",
    period: period9,
    conditions: common,
    notes: [...notes, "\u5E02\u573A\u589E\u901F\u3001\u5934\u90E8\u5E97\u94FA\u96C6\u4E2D\u5EA6\u3001\u5E02\u573A\u5360\u6709\u7387\u56FA\u5B9A\u4F7F\u7528\u6700\u8FD130\u5929\u6570\u636E\uFF1B\u673A\u4F1A\u6F5C\u529B\u7531\u8FD9\u4E09\u9879\u7EFC\u5408\u8BC4\u4F30\u3002"],
    sections: [section],
    ...categories.show && total === 0 ? { unavailable: "empty" } : {},
    collection: { type: "leaf-categories", expanded: Boolean(categories.show), offset: (page - 1) * size, size, total, maxSize: Math.max(size, 40), selectableSize: false, order }
  });
  result.ready = true;
}

// packages/tx/wxt/scene-reports/goods-configuration.ts
async function readGoodsConfiguration() {
  const find = (path) => Array.from(document.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === path);
  const view = (e) => Object.values(e?.vframe || {}).find((v) => v?.updater?.get);
  const root = view(find("dmp-new/views/pages/universal-insight/index"));
  if (root?.updater.get().bizCode !== "universalBP") return;
  const active11 = view(find("dmp-new/views/pages/items/overview-new/item-list/index"))?.updater.get();
  if (active11?.bizCode === "universalBP" && String(active11.type) === "5" && String(active11.indicatorType) === "5" && Array.isArray(active11.inds) && active11.inds.length) return active11.inds;
  const key = Symbol.for("dabiai.universal.goods.indicatorConfiguration");
  const memory = window[key] ??= /* @__PURE__ */ new WeakMap();
  if (!memory.has(root)) memory.set(root, (async () => {
    await new Promise((resolve) => setTimeout(resolve, 5e3 + Math.floor(Math.random() * 3001)));
    if (view(find("dmp-new/views/pages/universal-insight/index")) !== root) return;
    try {
      const [bag] = await root.fetch([{ name: "dmp-advgateway_api_goods_shop_item_indicators_get", params: { bizCode: "universalBP", type: 5 } }]);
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

// packages/tx/wxt/scene-reports/grass-effect.ts
function readGrassEffect(h) {
  const { root, state, find, text: text2, result } = h;
  const base = "dmp-new/views/pages/cross-bp/grass-planting-effect/", r = root(base + "index");
  const cycle = state(find(base + "cycle")), scene = state(find(base + "scene"));
  if (!r || !cycle || !scene || ![7, 15, 30].includes(Number(r.effDays))) return;
  if ([cycle, scene].some((s) => ["beginDate", "endDate", "effDays"].some((k) => String(s[k]) !== String(r[k])) || !Array.isArray(s.list) || !Array.isArray(s.SUB_FIELDS))) return;
  if (![r.beginDate, r.endDate].every((v) => /^\d{4}-\d{2}-\d{2}$/.test(v))) return;
  const params = new URLSearchParams(location.hash.split("?")[1] || "");
  if (Number(scene.sceneType) !== Number(params.get("sceneType") || 1) || Number(scene.timeSwitch) !== Number(params.get("timeSwitch") || 1)) return;
  const fmt = (value, kind) => {
    if (value == null || value === "" || value === "-") return "";
    const n = Number(value);
    if (!Number.isFinite(n)) throw Error("INVALID_EFFECT_VALUE");
    return kind?.startsWith("rate") ? (n * 100).toFixed(2) + "%" : kind?.startsWith("float") ? n.toFixed(2) : n.toFixed(0);
  };
  const scope15 = { beginDate: r.beginDate, endDate: r.endDate, effDays: Number(r.effDays) };
  const period9 = `${r.beginDate} \u81F3 ${r.endDate}`;
  const strip = (v) => {
    const e = document.createElement("div");
    e.innerHTML = text2(v);
    return text2(e.textContent);
  };
  const make = (key, s) => {
    const dateMode = key === "cycle", fields = s.SUB_FIELDS;
    const rows = s.list.map((row) => {
      const id2 = text2(dateMode ? row.logdate : row.sceneId);
      if (!id2 || dateMode && (!/^\d{4}-\d{2}-\d{2}$/.test(id2) || id2 < r.beginDate || id2 > r.endDate)) throw Error("INVALID_EFFECT_RECORD");
      return { id: id2, cells: [text2(dateMode ? row.logdate : row.sceneName), text2(s.TEXT_ICON?.[row.label]?.text), ...fields.map((f) => fmt(row[f.diffValue]?.[f.value], f.format))] };
    });
    const sections = [{ key: "effects", title: dateMode ? "\u5206\u65E5\u79CD\u8349\u6548\u5E94" : "\u5206\u573A\u666F\u79CD\u8349\u6548\u5E94", columns: [dateMode ? "\u6295\u653E\u65E5\u671F" : "\u573A\u666F", "\u7F51\u7AD9\u6548\u5E94\u5224\u65AD", ...fields.map((f) => `${{ last: "\u672B\u6B21\u5F52\u56E0", mta: "MTA\u5F52\u56E0", ratio: "\u53D8\u52A8\u6BD4\u4F8B" }[f.diffValue]}\xB7${text2(f.text)}`)], rows }];
    if (s.dataAnaly) sections.push({ key: "analysis", title: "\u7F51\u7AD9\u5206\u6790\u8BF4\u660E", columns: ["\u8BF4\u660E"], rows: [{ id: "analysis", cells: [strip(s.dataAnaly)] }] });
    return { key, title: dateMode ? "\u5468\u671F\u5F71\u54CD\u5206\u6790" : "\u573A\u666F\u5F71\u54CD\u5206\u6790", period: period9, conditions: dateMode ? scope15 : { ...scope15, sceneType: Number(s.sceneType), timeSwitch: Number(s.timeSwitch) }, notes: [`\u5F52\u56E0\u5468\u671F\uFF1A${r.effDays}\u5929\u7D2F\u8BA1\u6570\u636E\u3002`, ...dateMode ? ["\u5B8C\u6574\u5DF2\u8FD4\u56DE\u65E5\u671F\uFF1B\u7F3A\u5931\u65E5\u671F\u4E0D\u8865\u96F6\u3002"] : [`\u8425\u9500\u573A\u666F\uFF1A${Number(s.sceneType) === 1 ? "\u4E00\u7EA7\u573A\u666F" : "\u4E8C\u7EA7\u573A\u666F"}\uFF1B${Number(s.timeSwitch) === 1 ? "\u5DF2\u5254\u9664" : "\u672A\u5254\u9664"}\u65F6\u95F4\u5F71\u54CD\u3002`, ...Number(s.timeSwitch) === 1 ? [`\u65F6\u95F4\u5F71\u54CD\u6BD4\u4F8B\uFF1A${fmt(s.timeAffectRatio, "rate")}`] : []], "\u53D8\u52A8\u6BD4\u4F8B\u6309\u7F51\u7AD9\u539F\u503C\u4FDD\u5B58\uFF0C\u4E0D\u7528\u820D\u5165\u540E\u7684\u6570\u503C\u91CD\u65B0\u8BA1\u7B97\u3002"], sections, ...dateMode ? { collection: { type: "grass-cycle", full: Number(s.showType) === 1 } } : {}, ...!rows.length ? { unavailable: "empty" } : {} };
  };
  result.scope = { ...scope15, sceneType: Number(scene.sceneType), timeSwitch: Number(scene.timeSwitch) };
  result.filterLabels = [`\u6C47\u603B\u5468\u671F\uFF1A${period9}`, `\u5F52\u56E0\u5468\u671F\uFF1A${r.effDays}\u5929\u7D2F\u8BA1\u6570\u636E`, `\u8425\u9500\u573A\u666F\uFF1A${Number(scene.sceneType) === 1 ? "\u4E00\u7EA7\u573A\u666F" : "\u4E8C\u7EA7\u573A\u666F"}`, `${Number(scene.timeSwitch) === 1 ? "\u5DF2\u5254\u9664" : "\u672A\u5254\u9664"}\u65F6\u95F4\u5F71\u54CD`];
  result.datasets = [make("cycle", cycle), make("scene", scene)];
  result.ready = true;
}

// packages/tx/wxt/scene-reports/channel-insight.ts
function readChannelInsight(h) {
  const { root, state, find, text: text2, result } = h;
  const base = "dmp-new/views/pages/insight-new/channel-launch/", r = root(base + "index");
  const diff = state(find(base + "difference-analysis")), structure = state(find(base + "analysis-structure")), efficiency = state(find(base + "analysis-efficiency/index"));
  if (!r?.data || !diff || !structure || !efficiency || efficiency.loading) return;
  const c = r.data, p = efficiency.params;
  const keys = ["startDate", "endDate", "sceneId", "brandId", "benchmarkId", "levelId"];
  if (!p || [diff, structure, efficiency].some((s) => keys.some((k) => text2(s.data?.[k]) !== text2(c[k])))) return;
  if (["startDate", "endDate", "sceneId", "benchmarkId"].some((k) => text2(p[k]) !== text2(c[k])) || text2(p.sceneLevel) !== text2(c.levelId) || Number(c.sceneId) !== 1 && text2(p.brandId) !== text2(c.brandId)) return;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(c.startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(c.endDate)) return;
  if (!Array.isArray(r.normList) || !Array.isArray(diff.diffList) || !Array.isArray(diff.subFields) || !Array.isArray(efficiency.dataSource) || !Array.isArray(efficiency.fields)) return;
  const plain2 = (v) => v == null || ["-", "--"].includes(String(v)) ? "" : text2(v);
  const percent = (v) => {
    if (plain2(v) === "") return "";
    const n = Number(v);
    return Number.isFinite(n) ? (n * 100).toFixed(2) + "%" : text2(v);
  };
  const formatted = (v, digits) => {
    if (plain2(v) === "") return "";
    const n = Number(String(v).replace(/,/g, ""));
    return Number.isFinite(n) ? n.toFixed(digits) : text2(v);
  };
  const strip = (v) => {
    const e = document.createElement("div");
    e.innerHTML = text2(v);
    return text2(e.textContent);
  };
  const sec = (key, title, columns2, rows) => ({ key, title, columns: columns2, rows: rows.map((cells, i) => ({ id: String(i), cells })) });
  const period9 = `${c.startDate} \u81F3 ${c.endDate}`;
  const scope15 = { start: c.startDate, end: c.endDate, sceneId: c.sceneId, brandId: c.brandId, benchmarkId: c.benchmarkId, levelId: c.levelId };
  const benchmark = r.dataList?.benchmarkList?.find((x) => String(x.id) === String(c.benchmarkId))?.name;
  const level = r.dataList?.levelList?.find((x) => String(x.level) === String(c.levelId))?.levelName;
  const cate = diff.cateList?.find((x) => String(x.cate_id) === String(diff.selected?.cate))?.cate_name;
  const codes = text2(p.sceneLevelCode).split(",").filter(Boolean).sort();
  const names = codes.map((code) => efficiency.channelList?.find((x) => String(x.sceneCode) === code)?.sceneName).filter(Boolean);
  const labels2 = [`\u5468\u671F\uFF1A${period9}`, `\u6807\u6746\uFF1A${text2(benchmark)}`, `\u8425\u9500\u9636\u6BB5\uFF1A${{ 1: "\u7206\u53D1", 2: "\u9884\u552E", 3: "\u84C4\u6C34" }[String(c.sceneId)] || text2(r.TITLES?.[c.sceneId])}`, `\u573A\u666F\u5C42\u7EA7\uFF1A${text2(level)}`];
  const make = (key, title, conditions4, sections, notes = []) => ({ key, title, period: period9, conditions: conditions4, notes: labels2.concat(notes), sections, ...!sections.some((s) => s.rows.length) ? { unavailable: "empty" } : {} });
  const diffColumns = ["\u573A\u666F", ...diff.subFields.flatMap((f) => [text2(f.text), `${text2(f.text)}\u699C\u9996\u6807\u8BB0`])];
  const diffRows = diff.diffList.map((row) => [text2(row.product), ...diff.subFields.flatMap((f) => [f.plainFormat ? f.format === "formatPer" ? percent(row[f.value]) : formatted(row[f.value], f.format === "formatInt" ? 0 : 2) : percent(row[f.value]), row[f.value + "_top"] ? "TOP1" : ""])]);
  const structureRows = [["\u672C\u5E97", structure.topChartData], ["\u6807\u6746", structure.bottomChartData]].flatMap(([label, data]) => Object.keys(data || {}).filter((k) => k !== "name").map((k) => [label, k, percent(data[k])]));
  const metricTag = (field) => ["deepen_uv", "dl"].includes(field) ? ["high_cover", "\u9AD8\u8986\u76D6"] : ["deepen_rate", "dl_rate"].includes(field) ? ["high_efficiency", "\u9AD8\u6548\u7387"] : ["deepen_cost", "dl_cost"].includes(field) ? ["low_cost", "\u4F4E\u6210\u672C"] : null;
  const hasPeer = (f) => !f.hidePeer && f.value1 !== "product_num";
  const efficiencyColumns = ["\u7EC4\u5408\u540D\u79F0", "\u7EC4\u5408\u6807\u7B7E", ...efficiency.fields.flatMap((f) => [text2(f.text), ...hasPeer(f) ? [text2(f.text) + "\xB7\u540C\u884C"] : [], ...metricTag(f.value) ? [text2(f.text) + "\xB7\u6807\u7B7E"] : []])];
  const efficiencyRows = efficiency.dataSource.map((row) => [
    text2(row.product_name),
    row.benchmark === 1 ? "\u6D88\u8017\u6700\u9AD8\u7EC4\u5408" : row.comp_marketing === 1 ? "\u672A\u6295\u653E" : "",
    ...efficiency.fields.flatMap((f) => {
      const raw = row[f.value], number = /(?:uv|clk|^dl$|product_num)/.test(f.value) && !/cost|rate/.test(f.value);
      const value = String(raw ?? "").endsWith("%") ? formatted(String(raw).slice(0, -1), 2) + "%" : formatted(raw, number ? 0 : 2);
      const tag = metricTag(f.value);
      return [value, ...hasPeer(f) ? [percent(row[f.value1])] : [], ...tag ? [row[tag[0]] && [0, 1].includes(row.show_comp) ? (row.show_comp === 1 ? "\u540C\u884C\xB7" : "\u672C\u5E97\xB7") + tag[1] : ""] : []];
    })
  ]);
  result.scope = { ...scope15, cate: diff.selected?.cate, industryLevel: diff.selected?.level, codes, uvFilter: p.uvFilter, useComp: p.useComp };
  result.filterLabels = labels2.concat([`\u4EF7\u503C\u5DEE\u5F02\u7C7B\u76EE\uFF1A${text2(cate)}`, `\u67E5\u8BE2\u7EC4\u5408\uFF1A${names.join("\u3001")}`, `\u70B9\u51FB\u4EBA\u6570\u95E8\u69DB\uFF1A${text2(p.uvFilter)}`]);
  result.datasets = [
    make("strategy", "\u573A\u666F\u7B56\u7565\u6982\u51B5", { ...scope15, codes, uvFilter: p.uvFilter, useComp: p.useComp }, [sec("metrics", "\u7B56\u7565\u6307\u6807", ["\u6307\u6807", "\u672C\u5E97", "\u8F83\u6807\u6746", "\u53E3\u5F84"], r.normList.map((v) => [text2(Number(c.sceneId) === 1 ? v.value1 : v.value), plain2(v.num), v.hidePeer ? "" : percent(v.proportion), strip(v.tip)])), sec("advice", "\u8425\u9500\u7B56\u7565\u5EFA\u8BAE", ["\u8BF4\u660E"], [r.marketDesc, ...r.docList || []].filter(Boolean).map((v) => [strip(v)]))]),
    make("differences", "\u573A\u666F\u4EF7\u503C\u5DEE\u5F02", { start: c.startDate, end: c.endDate, levelId: c.levelId, cate: diff.selected?.cate, industryLevel: diff.selected?.level }, [sec("scenes", "\u573A\u666F\u4EF7\u503C\u5DEE\u5F02", diffColumns, diffRows)], [`\u7C7B\u76EE\uFF1A${text2(cate)}\uFF1B\u540C\u884C\u5C42\u7EA7\u6309\u5F53\u524D\u9875\u9762\u7B5B\u9009\u3002`, "\u533A\u95F4\u4FDD\u7559\u7F51\u7AD9\u539F\u503C\uFF0C\u4E0D\u6362\u7B97\u6210\u533A\u95F4\u4E2D\u70B9\u3002"]),
    make("structure", "\u573A\u666F\u6295\u653E\u7ED3\u6784", scope15, [sec("structure", "\u573A\u666F\u6295\u653E\u5360\u6BD4", ["\u5BF9\u8C61", "\u573A\u666F", "\u5360\u6BD4"], structureRows)], ["\u53EA\u63D0\u4F9B\u5360\u6BD4\uFF0C\u4E0D\u7531\u5360\u6BD4\u63A8\u7B97\u6295\u653E\u91D1\u989D\u3002"]),
    make("efficiency", "\u573A\u666F\u7EC4\u5408\u6548\u7387", { ...scope15, codes, uvFilter: p.uvFilter, useComp: p.useComp }, [sec("combinations", "\u5168\u90E8\u5DF2\u67E5\u8BE2\u7EC4\u5408", efficiencyColumns, efficiencyRows)], [`\u67E5\u8BE2\u573A\u666F\uFF1A${names.join("\u3001")}\uFF1B\u70B9\u51FB\u4EBA\u6570\u95E8\u69DB\uFF1A${text2(p.uvFilter)}\u3002`, "\u540C\u884C\u5B57\u6BB5\u6CBF\u7528\u7F51\u7AD9\u663E\u793A\u533A\u95F4\uFF1B\u672A\u5C55\u793A\u7684\u540C\u884C\u82B1\u8D39\u548C\u6210\u4EA4\u91D1\u989D\u4E0D\u5BFC\u51FA\uFF1B\u6307\u6807\u6807\u7B7E\u533A\u5206\u672C\u5E97\u4E0E\u540C\u884C\u3002"])
  ];
  result.ready = true;
}

// packages/tx/wxt/scene-reports/item-insight.ts
function readItemInsight(h) {
  const { root, state, find, text: text2, result } = h;
  const base = "dmp-new/views/pages/cross-bp/item-insight/detail";
  const r = root(base), info = r?.itemInfo;
  if (!r || r.loadingDiagnose || !info?.id || String(info.id) !== String(r.itemId)) return;
  const date2 = (v) => text2(v).replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
  const updated = date2(info.updateDate);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(updated)) return;
  const benchmark = r.benchmarks?.find((b) => String(b.benchmarkId) === String(r.benchmarkId));
  const overview = state(find("dmp-new/views/pages/items/insight/info/overview"));
  const trend = state(find("dmp-new/views/pages/items/insight/info/trend"));
  const strategy = state(find(base + "/strategys")), diagnosis = state(find(strategy?.selectedTab || ""));
  const summary = state(find(base + "/overview-effects")), planEl = find(base + "/plan"), plans = state(planEl);
  const planView = Object.values(planEl?.vframe || {}).find((v) => v?.updater?.get);
  if (!overview || !trend || !strategy || !summary?.data || !plans || String(planView?.options?.itemId) !== String(r.itemId)) return;
  if ([trend, strategy, diagnosis, summary].some((s) => !s || String(s.itemId) !== String(r.itemId))) return;
  if ([trend, strategy, diagnosis].some((s) => String(s.benchmarkId) !== String(r.benchmarkId))) return;
  if (!diagnosis.data || String(diagnosis.period) !== String(strategy.period) || diagnosis.data.logDate !== strategy.logDate || !Array.isArray(plans.list)) return;
  const strip = (s) => {
    const e = document.createElement("div");
    e.innerHTML = text2(s);
    return text2(e.textContent);
  };
  const fmt = (v, kind = "", code = "") => {
    if (v == null || v === "" || ["-", "--"].includes(String(v))) return "";
    if (kind === "original") return text2(v);
    const n = Number(v);
    if (!Number.isFinite(n)) throw Error("INVALID_ITEM_VALUE");
    const rate = kind.startsWith("rate"), money = /gmv|amt|price|cost|cac|arpu|charge|roi/i.test(code);
    if (!rate && !money && !kind.startsWith("float")) return String(n);
    const x = (rate ? n * 100 : n).toFixed(code === "clickCost" ? 4 : 2);
    return (Number(x) === 0 ? code === "clickCost" ? "0.0000" : "0.00" : x) + (rate ? "%" : "");
  };
  const section = (key, title, columns2, rows) => ({ key, title, columns: columns2, rows: rows.map((cells, i) => ({ id: String(i), cells })) });
  const common = { itemId: text2(info.id) }, itemNotes = [`\u5546\u54C1\uFF1A${text2(info.name)}\uFF08ID\uFF1A${text2(info.id)}\uFF09`, `\u6807\u6746\uFF1A${text2(benchmark?.benchmarkName)}`];
  const fields = overview.ITEM_INFO_INDS;
  if (!Array.isArray(fields) || !Array.isArray(trend.trendData?.list) || !Array.isArray(summary.data.list)) return;
  const information = section("item", "\u5355\u54C1\u4FE1\u606F", ["\u5B57\u6BB5", "\u5185\u5BB9"], [["\u5546\u54C1ID", text2(info.id)], ["\u5546\u54C1\u540D\u79F0", text2(info.name)], ["\u7C7B\u76EE", text2(info.cateName)], ["\u4EF7\u683C\uFF08\u5143\uFF09", fmt(info.reservePrice, "float2")], ["\u4E0A\u67B6\u5929\u6570", fmt(info.onlineDays)], ["\u751F\u547D\u5468\u671F", text2(overview.LIFE_STAGE_CODE_MAP?.[info.lifeStageCode]?.text)], ["\u4EF7\u683C\u7B49\u7EA7", text2(info.priceLevel)], ["\u5C5E\u6027", text2(info.attribute)]]);
  const metrics = section("item-metrics", "\u5355\u54C1\u6210\u4EA4\u4E0E\u6392\u540D", ["\u6307\u6807", "\u672C\u671F", "\u8F83\u6628\u65E5\u53D8\u5316"], fields.map((f) => [text2(f.text), fmt(info[f.value], f.valueType, f.value), fmt(info[f.valueDiff], f.valueTypeDiff, f.valueDiff)]));
  const trendType = trend.types?.find((t) => t.value === trend.type);
  if (!trendType) return;
  const trendRows = trend.trendData.list.map((t) => [date2(t.logdate), fmt(t.value, trendType.valueType, trend.type === "1" ? "gmv" : ""), ...!trendType.noBenchmark ? [fmt(t.benchmarkValue, trendType.valueType)] : []]);
  if (trendRows.some((a) => !/^\d{4}-\d{2}-\d{2}$/.test(a[0]))) return;
  const trendPeriod = trendRows.length ? `${trendRows[0][0]} \u81F3 ${trendRows.at(-1)[0]}` : updated;
  const diagFields = [], walk = (items) => {
    for (const f of items) {
      if (!diagFields.some((x) => x.value === f.value)) diagFields.push(f);
      if (Array.isArray(f.subs)) walk(f.subs);
    }
  };
  if (!Array.isArray(diagnosis.indsFormula)) return;
  walk(diagnosis.indsFormula);
  const diagMode = String(strategy.selectedTab).split("/").at(-1);
  if (!["visit", "view"].includes(diagMode || "")) return;
  const diagDate = date2(diagnosis.data.logDate), days = Number(strategy.period);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(diagDate) || ![1, 7, 30].includes(days)) return;
  const start = new Date(Date.parse(diagDate + "T00:00:00Z") - (days - 1) * 864e5).toISOString().slice(0, 10);
  const diagRows = diagFields.map((f) => [text2(f.text), fmt(diagnosis.data[f.value]?.value, f.valueType, f.value), fmt(diagnosis.data[f.value]?.compareRate, "rate"), strip(f.tip)]);
  const effectDate = date2(summary.data.logDate), selected = plans.selectedIndKeys?.map((k) => plans.inds.find((f) => f.value === k));
  if (!Array.isArray(selected) || selected.some((f) => !f) || !/^\d{4}-\d{2}-\d{2}$/.test(effectDate)) return;
  const page = Number(plans.page), size = Number(plans.pageSize), total = Number(plans.pager?.total);
  if (![page, size, total].every(Number.isSafeInteger) || page < 1 || size < 1 || total < 0 || Number(plans.pager.currentPage) !== page || Number(plans.pager.pageSize) !== size || plans.list.length !== Math.min(size, Math.max(0, total - (page - 1) * size))) return;
  const effect = section("summary", "\u8BA1\u5212\u6548\u679C\u6C47\u603B\uFF08\u8FD130\u5929\uFF09", ["\u8BA1\u5212\u8303\u56F4", "\u6307\u6807", "\u6570\u503C", "\u73AF\u6BD4", "\u53E3\u5F84"], summary.data.list.flatMap((row) => summary.inds.map((f) => [text2(row.name), text2(f.text), fmt(row[f.value], f.valueType, f.value), fmt(row[f.compareValue], f.compareValueType), strip(f.tip)])));
  const planSection = { key: "plans", title: "\u5173\u8054\u8BA1\u5212\u660E\u7EC6\uFF08\u7F51\u7AD9\u672A\u6807\u660E\u7EDF\u8BA1\u8D77\u6B62\u65E5\u671F\uFF09", columns: ["\u8BA1\u5212ID", "\u8BA1\u5212\u540D\u79F0", "\u72B6\u6001", "\u8425\u9500\u573A\u666F", ...selected.map((f) => text2(f.text))], rows: plans.list.map((row) => {
    if (!row.id || typeof row.id === "number" && !Number.isSafeInteger(row.id)) throw Error("INVALID_PLAN_ID");
    return { id: text2(row.id), cells: [text2(row.id), text2(row.name), text2(row.statusDesc), text2(row.marketSceneDesc), ...selected.map((f) => fmt(row[f.value], f.valueType, f.value))] };
  }) };
  result.scope = { ...common, benchmarkId: text2(r.benchmarkId), period: days };
  result.filterLabels = [`\u5546\u54C1\uFF1A${text2(info.name)}`, `\u6807\u6746\uFF1A${text2(benchmark?.benchmarkName)}`, `\u8BCA\u65AD\u5468\u671F\uFF1A${start} \u81F3 ${diagDate}`, `\u6210\u957F\u6307\u6807\uFF1A${text2(trendType.text)}`];
  result.datasets = [
    { key: "item", title: "\u5355\u54C1\u4FE1\u606F", period: updated, conditions: { ...common, updated, benchmarkId: r.benchmarkId }, notes: itemNotes, sections: [information, metrics, section("diagnosis", "\u6210\u957F\u8BCA\u65AD", ["\u8BF4\u660E"], [[strip(r.diagnoseText)]])] },
    { key: "growth", title: "\u5355\u54C1\u6210\u957F\u8D8B\u52BF", period: trendPeriod, conditions: { ...common, benchmarkId: r.benchmarkId, type: trend.type, start: trendRows[0]?.[0] || "", end: trendRows.at(-1)?.[0] || "" }, notes: itemNotes.concat([`\u5F53\u524D\u6307\u6807\uFF1A${text2(trendType.text)}\uFF1B\u6BCF\u4E2A\u65E5\u671F\u4E3A\u8BE5\u65E5\u5BF9\u5E94\u7684\u8FD130\u5929\u65E5\u5747\u503C\uFF0C\u4E0D\u662F\u5355\u65E5\u589E\u91CF\u3002`]), sections: [section("trend", text2(trendType.text), ["\u65E5\u671F", "\u672C\u54C1", ...!trendType.noBenchmark ? ["\u6807\u6746"] : []], trendRows), section("lifecycle", "\u751F\u547D\u5468\u671F", ["\u65E5\u671F", "\u9636\u6BB5"], (trend.trendData.lifePeriod || []).map((p) => [date2(p.date), text2(p.periodName)]))], ...!trendRows.length ? { unavailable: "empty" } : {} },
    { key: `diagnosis-${diagMode}`, title: diagMode === "visit" ? "\u5355\u54C1\u6D41\u91CF\u8BCA\u65AD" : "\u5355\u54C1VIEW\u8D44\u4EA7\u8BCA\u65AD", period: `${start} \u81F3 ${diagDate}`, conditions: { ...common, benchmarkId: r.benchmarkId, mode: diagMode, start, end: diagDate }, notes: itemNotes.concat(["\u76F8\u5BF9\u6807\u6746\u53D8\u5316\u6309\u7F51\u7AD9\u6570\u636E\u4FDD\u7559\uFF1B\u7F3A\u5931\u5BF9\u6BD4\u7559\u7A7A\uFF0C\u4E0D\u53CD\u63A8\u6807\u6746\u6570\u503C\u3002"]), sections: [section("metrics", "\u8BCA\u65AD\u6307\u6807", ["\u6307\u6807", "\u672C\u54C1", "\u76F8\u5BF9\u6807\u6746\u53D8\u5316", "\u53E3\u5F84"], diagRows)] },
    { key: "plans", title: "\u5355\u54C1\u5173\u8054\u8BA1\u5212", period: `\u6C47\u603B\u66F4\u65B0${effectDate}`, conditions: { ...common, updated: effectDate, type: plans.type, marketScene: plans.marketScene, keyword: text2(plans.keyword), orderIndicator: plans.orderIndicator, orderType: plans.orderType, fields: plans.selectedIndKeys }, notes: itemNotes.slice(0, 1).concat([`\u6C47\u603B\u66F4\u65B0\u65F6\u95F4\uFF1A${effectDate}\uFF1B\u6C47\u603B\u4E3A\u8FD130\u5929\u3002`, `\u660E\u7EC6\u573A\u666F\uFF1A${text2(plans.sceneList?.find((x) => x.value === plans.marketScene)?.text)}\uFF1B${plans.type === "1" ? "\u53EA\u770B\u7B56\u7565\u5173\u8054\u8BA1\u5212" : "\u5168\u90E8\u5173\u8054\u8BA1\u5212"}\u3002`, ...plans.keyword ? [`\u660E\u7EC6\u641C\u7D22\uFF1A${text2(plans.keyword)}`] : [], "\u8BA1\u5212\u660E\u7EC6\u4E3A\u7F51\u7AD9\u5F53\u524D\u7ED3\u679C\uFF0C\u672A\u6807\u660E\u7EDF\u8BA1\u8D77\u6B62\u65E5\u671F\uFF1B\u4E0D\u5957\u7528\u4E0A\u65B9\u8BCA\u65AD\u5468\u671F\u3002"]), sections: [effect, planSection], collection: { type: "item-plans", offset: (page - 1) * size, size, total, maxSize: size, selectableSize: false } }
  ];
  result.ready = true;
}

// packages/tx/wxt/scene-reports/crowd-management.ts
function readCrowdManagement(h) {
  const { root, state, find, text: text2, result } = h;
  if (!root("onebp/views/pages/dmp/crowds")) return;
  const path = "dmp-new/views/pages/cross-bp/crowds/list", el = find(path), s = state(el);
  if (!s || !Array.isArray(s.list) || !s.pager || s.bizCode !== "universalBP") return;
  const page = Number(s.currentPage), size = Number(s.pageSize), total = Number(s.pager.total);
  if (![page, size, total].every(Number.isSafeInteger) || page < 1 || size < 1 || total < 0 || Number(s.pager.currentPage) !== page || Number(s.pager.pageSize) !== size) return;
  const params = new URLSearchParams(location.hash.split("?")[1] || "");
  const conditions4 = { crowdName: text2(s.crowdName), providerNames: text2(s.providerNames), extra: text2(s.strExtraCrowdQueryConditions), consume7Days: !!s.consume7Days };
  if (params.get("crowdName") !== (conditions4.crowdName || null) || params.get("providerNames") !== (conditions4.providerNames || null) || params.get("strExtraCrowdQueryConditions") !== (conditions4.extra || null) || Number(params.get("currentPage") || 1) !== page || Number(params.get("pageSize") || 10) !== size) return;
  const pager = state(el?.querySelector('[mx-view^="magix-ports/gallery/mx-pagination/index"]') || void 0);
  const sizes = Array.isArray(pager?.sizes) ? pager.sizes.map(Number).filter((n) => Number.isSafeInteger(n) && n > 0) : [];
  const offset = (page - 1) * size;
  if (s.list.length !== Math.min(size, Math.max(0, total - offset))) return;
  const columns2 = ["\u4EBA\u7FA4ID", "\u4EBA\u7FA4\u540D\u79F0", "\u6709\u6548\u5F00\u59CB\u65E5\u671F", "\u6709\u6548\u7ED3\u675F\u65E5\u671F", "\u63D0\u4F9B\u65B9", "\u4EBA\u7FA4\u89C4\u6A21", "\u72B6\u6001", ...s.consume7Days ? ["\u8FD17\u65E5\u6D88\u8017\uFF08\u5143\uFF09"] : []];
  const rows = s.list.map((r) => {
    if (!r.crowdId || typeof r.crowdId === "number" && !Number.isSafeInteger(r.crowdId)) throw Error("INVALID_CROWD_ID");
    const coverage = r.hintDataSecurity ? text2(r.hintDataSecurityInfo) : r.coverage == null ? "" : text2(r.coverage);
    const charge = r.charge == null ? "" : Number(r.charge).toFixed(2);
    if (s.consume7Days && charge === "NaN") throw Error("INVALID_CHARGE");
    return { id: text2(r.crowdId), cells: [text2(r.crowdId), text2(r.crowdName), text2(r.createtime), text2(r.validDate), text2(r.providerName), coverage, r.extra?.expired ? "\u5DF2\u8FC7\u671F" : "", ...s.consume7Days ? [charge] : []] };
  });
  result.scope = conditions4;
  result.filterLabels = [conditions4.crowdName ? `\u641C\u7D22\u4EBA\u7FA4\uFF1A${conditions4.crowdName}` : "\u5168\u90E8\u4EBA\u7FA4", ...conditions4.providerNames ? [`\u63D0\u4F9B\u65B9\uFF1A${conditions4.providerNames}`] : [], ...conditions4.extra ? ["\u5DF2\u5E94\u7528\u9875\u9762\u4EBA\u7FA4\u7B5B\u9009"] : [], `\u7B26\u5408\u6761\u4EF6\uFF1A${total}\u4E2A\u4EBA\u7FA4`];
  result.datasets = [{ key: "crowds", title: "\u4EBA\u7FA4\u7BA1\u7406\u6E05\u5355", period: "\u5F53\u524D\u7B5B\u9009", conditions: conditions4, notes: result.filterLabels.concat(["\u6709\u6548\u65E5\u671F\u4E0E\u4EBA\u7FA4\u89C4\u6A21\u6309\u7F51\u7AD9\u663E\u793A\u4FDD\u5B58\uFF1B\u53EA\u8BFB\u53D6\u6E05\u5355\uFF0C\u4E0D\u6267\u884C\u4EBA\u7FA4\u4FEE\u6539\u6216\u6295\u653E\u3002"]), sections: [{ key: "crowds", title: "\u4EBA\u7FA4\u6E05\u5355", columns: columns2, rows }], collection: { type: "crowds", offset, size, total, maxSize: sizes.length ? Math.max(...sizes) : size, selectableSize: sizes.length > 0 }, ...!total ? { unavailable: "empty" } : {} }];
  result.ready = true;
}

// packages/tx/wxt/scene-reports/crowd-insight.ts
function readCrowdInsight(h) {
  const { root, state, find, list, text: text2, result } = h;
  const base = "dmp-new/views/pages/cross-bp/crowd-insight/insight";
  const r = root(base), asset = state(find(base + "/deeplink")), diagnosis = state(find(base + "/deeplink-diagnose"));
  if (!r || !asset || !diagnosis?.data || !/^\d{4}-\d{2}-\d{2}$/.test(r.queryDate) || asset.queryDate !== r.queryDate) return;
  const date2 = String(r.queryDate), fields = list(asset.CROWD_LEVEL_INDS), levels = list(asset.levels);
  if (!Array.isArray(asset.list) || !fields.length || !levels.length) return;
  const value = (v, kind = "num") => {
    if (v == null || v === "" || ["-", "--"].includes(String(v))) return "";
    const n = Number(v);
    if (!Number.isFinite(n)) throw Error("INVALID_CROWD_VALUE");
    if (kind === "num") return String(n);
    const rounded = (kind === "rate" ? n * 100 : n).toFixed(2);
    return (Number(rounded) === 0 ? "0.00" : rounded) + (kind === "rate" ? "%" : "");
  };
  const section = (key, title, columns3, rows) => ({ key, title, columns: columns3, rows });
  const peer = asset.showPeer === true;
  const columns2 = ["\u4EBA\u7FA4", ...fields.flatMap((f) => [text2(f.text), text2(f.text) + "\u73AF\u6BD4", ...peer ? [text2(f.text) + "\u540C\u884C"] : []])];
  const assetRows = [], definitions = [];
  const previousDates = /* @__PURE__ */ new Set();
  for (const level of levels) {
    const name = text2(asset.CROWD_DISTRIBUTE_LEVELS_MAP?.[level.custType]?.text);
    if (!name) throw Error("CROWD_NAME_MISSING");
    const data2 = level.data;
    definitions.push({ id: `level-${level.custType}`, cells: [name, text2(asset.CROWD_DISTRIBUTE_LEVELS_MAP[level.custType].tips)] });
    if (!data2?.shop) continue;
    if (String(data2.shop.ds) !== date2.replace(/-/g, "") || String(data2.shop.memberId) !== result.account) return;
    if (peer && data2.peer && String(data2.peer.ds) !== String(data2.shop.ds)) return;
    if (data2.shopYesterday?.ds) previousDates.add(String(data2.shopYesterday.ds));
    const cells = [name];
    for (const f of fields) {
      const current2 = data2.shop[f.value], old = data2.shopYesterday?.[f.value];
      const change = old == null || Number(old) === 0 ? "" : value(data2.shop[f.value + "ChainRatio"], "rate");
      cells.push(value(current2, f.valueType), change, ...peer ? [value(data2.peer?.[f.value], f.valueType)] : []);
    }
    assetRows.push({ id: String(level.custType), cells });
  }
  for (const f of fields) definitions.push({ id: `metric-${f.value}`, cells: [text2(f.text), text2(f.tips)] });
  const expectedPrevious = new Date(Date.parse(date2 + "T00:00:00Z") - 864e5).toISOString().slice(0, 10).replace(/-/g, "");
  if (previousDates.size > 1 || [...previousDates].some((d) => d !== expectedPrevious)) return;
  const previous = [...previousDates][0]?.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
  const data = diagnosis.data, shop = data.shop, other = data.peer;
  if (!shop || !Array.isArray(diagnosis.list) || !Array.isArray(diagnosis.scoreRadar)) return;
  const timestamp = Number(data.dataUpdateTimeStamp);
  if (!Number.isFinite(timestamp) || timestamp <= 0) return;
  const diagnosticDate = new Date(timestamp + 8 * 36e5).toISOString().slice(0, 10);
  const diagSections = [section("scores", "\u7ECF\u8425\u529B\u5F97\u5206", ["\u7EF4\u5EA6", "\u672C\u5E97\u5F97\u5206", "\u540C\u884C\u5F97\u5206"], [
    { id: "total", cells: ["\u603B\u5206", value(shop.totalScore), value(other?.totalScore)] },
    ...diagnosis.scoreRadar.map((x, i) => ({ id: `dimension-${i}`, cells: [text2(x.name).replace(/\s/g, ""), value(x.self), value(x.peer)] }))
  ])];
  const summaries = [];
  const metric = (code, label, kind = "num", includePeer = true) => ({ id: code, cells: [label, value(shop[code], kind), includePeer ? value(other?.[code], kind) : ""] });
  for (const tab of diagnosis.list) {
    const name = text2(tab.originText || tab.text).replace(/评估$/, "");
    summaries.push({ id: String(tab.value), cells: [name, value(tab.stars, "float2"), tab.disabled ? "\u5F53\u524D\u4E0D\u53EF\u67E5\u770B" : text2(tab.diagnosis)] });
    if (tab.disabled) continue;
    let rows = [], comparison = "\u540C\u884C", diagnosisKeys = [];
    if (tab.view === "crowd-scale") {
      rows = [metric("opportunityCrowdSize", "\u673A\u4F1A\u4EBA\u7FA4\u89C4\u6A21"), metric("penetratedCrowdSize", "\u672C\u5E97\u6E17\u900F\u4EBA\u7FA4\u89C4\u6A21", "num", false), metric("penetratedCrowdRatio", "\u673A\u4F1A\u4EBA\u7FA4\u6E17\u900F\u6BD4\u4F8B", "rate")];
      comparison = "\u540C\u884C\u540C\u5C42\u7EA7";
      diagnosisKeys = ["opportunityCrowdSizeDiagnosis", "penetratedCrowdRatioDiagnosis"];
    } else if (tab.view === "crowd-flow") {
      rows = [["QianKe", "\u6F5C\u5BA2"], ["FangWen", "\u8BBF\u95EE"], ["XingQu", "\u5174\u8DA3"], ["ShouGou", "\u9996\u8D2D"]].map(([key, label]) => metric("assertDeepenRatio" + key, label + "\u4EBA\u7FA4\u52A0\u6DF1\u7387", "rate"));
      diagnosisKeys = ["consumerAssertDeepenDiagnosis"];
    } else if (tab.view === "crowd-price") {
      rows = [metric("unitPriceShouGou", "\u9996\u8D2D\u4EBA\u7FA4\u7B14\u5355\u4EF7\uFF08\u5143\uFF09", "float2"), metric("unitPriceFuGou", "\u590D\u8D2D\u4EBA\u7FA4\u7B14\u5355\u4EF7\uFF08\u5143\uFF09", "float2"), metric("purchaseFrequencyFuGou", "\u590D\u8D2D\u4EBA\u7FA4\u8D2D\u4E70\u9891\u6B21", "float2")];
      comparison = "\u4F18\u79C0\u540C\u884C";
      diagnosisKeys = ["unitPriceDiagnosis", "purchaseFrequencyDiagnosis"];
    } else if (tab.view === "crowd-compete") {
      rows = [metric("consumerAssertXingQuCompeteSize", "\u5174\u8DA3\u4EBA\u7FA4\u7ADE\u5BF9\u4EA4\u96C6\u89C4\u6A21", "num", false), metric("consumerAssertXingQuCompeteAliPaySize", "\u4EA4\u96C6\u4EBA\u7FA4\u7ADE\u5BF9\u6210\u4EA4\u89C4\u6A21", "num", false), metric("consumerAssertXingQuShopAliPaySize", "\u4EA4\u96C6\u4EBA\u7FA4\u672C\u5E97\u6210\u4EA4\u89C4\u6A21", "num", false)];
      diagSections.push(section("flows", "\u9996\u8D2D\u4E0E\u590D\u8D2D\u4EBA\u7FA4\u6D41\u5411", ["\u4EBA\u7FA4", "\u6D41\u51FA\u6BD4\u4F8B", "\u6D41\u5165\u6BD4\u4F8B"], [["ShouGou", "\u9996\u8D2D\u4EBA\u7FA4"], ["FuGou", "\u590D\u8D2D\u4EBA\u7FA4"]].map(([code, name2]) => ({ id: code, cells: [name2, value(shop["consumerAssertOutCompeteRatio" + code], "rate"), value(shop["consumerAssertInShopRatio" + code], "rate")] }))));
      diagnosisKeys = ["consumerAssertXingQuAliPaySizeDiagnosis", "consumerAssertInOutDiagnosis"];
    } else throw Error("UNKNOWN_DIAGNOSIS_DIMENSION");
    diagSections.push(section(String(tab.view), name, ["\u6307\u6807", "\u672C\u5E97", comparison], rows));
    diagSections.push(section(String(tab.view) + "-diagnosis", name + "\u8BCA\u65AD", ["\u8BCA\u65AD\u8BC4\u4F30", "\u8BF4\u660E"], diagnosisKeys.filter((k) => shop[k]).map((k) => ({ id: k, cells: [text2(shop[k].summary), text2(shop[k].descDetail)] }))));
  }
  diagSections.splice(1, 0, section("ratings", "\u7EF4\u5EA6\u8BC4\u4EF7", ["\u7EF4\u5EA6", "\u661F\u7EA7", "\u8BC4\u4EF7"], summaries));
  result.scope = { queryDate: date2, showPeer: peer };
  result.filterLabels = [`\u8D44\u4EA7\u65E5\u671F\uFF1A${date2}`, ...previous ? [`\u8D44\u4EA7\u5BF9\u6BD4\u65E5\u671F\uFF1A${previous}`] : [], `\u8D44\u4EA7\u540C\u884C\u5BF9\u6BD4\uFF1A${peer ? "\u540C\u884C\u540C\u5C42\u7EA7\u5747\u503C" : "\u5173\u95ED"}`, `\u7ECF\u8425\u529B\u8BCA\u65AD\u66F4\u65B0\u65E5\u671F\uFF1A${diagnosticDate}`];
  result.datasets = [
    { key: "crowd-assets", title: "\u4EBA\u7FA4\u8D44\u4EA7\u4EF7\u503C", period: date2, conditions: { queryDate: date2, showPeer: peer, previousDate: previous || "" }, notes: ["\u4EBA\u7FA4\u8D44\u4EA7\u6309\u7F51\u7AD9\u4E94\u5C42\u5B9A\u4E49\uFF1B\u5404\u9879\u6307\u6807\u7684\u89C2\u5BDF\u7A97\u53E3\u4E0D\u540C\uFF0C\u8BE6\u89C1\u6307\u6807\u53E3\u5F84\u3002", ...previous ? [`\u524D\u65E5\u5BF9\u6BD4\uFF1A${previous}\u3002`] : [], "\u957F\u5468\u671F\u6210\u4EA4\u4EF7\u503C\u5305\u542B\u6F5C\u5728\u4EF7\u503C\uFF0C\u4E0D\u7B49\u540C\u4E8E\u6240\u9009\u65E5\u671F\u7684\u5B9E\u4ED8\u6210\u4EA4\u3002\u524D\u65E5\u4E3A\u96F6\u6216\u7F3A\u5931\u65F6\u73AF\u6BD4\u7559\u7A7A\u3002"], sections: [section("assets", "\u4E94\u5C42\u4EBA\u7FA4\u8D44\u4EA7", columns2, assetRows), section("definitions", "\u4EBA\u7FA4\u4E0E\u6307\u6807\u53E3\u5F84", ["\u540D\u79F0", "\u53E3\u5F84"], definitions)], ...!assetRows.length ? { unavailable: "empty" } : {} },
    { key: "crowd-diagnosis", title: "\u4EBA\u7FA4\u7ECF\u8425\u529B\u8BCA\u65AD", period: diagnosticDate, conditions: { dataUpdateTimeStamp: timestamp }, notes: ["\u7ECF\u8425\u529B\u8BCA\u65AD\u4E3A\u72EC\u7ACB\u6700\u65B0\u6570\u636E\uFF0C\u4E0D\u8DDF\u968F\u9876\u90E8\u8D44\u4EA7\u65E5\u671F\u7B5B\u9009\u3002", "\u56DB\u4E2A\u8BCA\u65AD\u7EF4\u5EA6\u5408\u5E76\uFF1B\u6D41\u5165\u4E0E\u6D41\u51FA\u4E3A\u672C\u5E97\u4E24\u4E2A\u65B9\u5411\uFF0C\u4E0D\u662F\u672C\u5E97\u4E0E\u540C\u884C\u5BF9\u6BD4\u3002", "\u7B14\u5355\u4EF7\u53E3\u5F84\u4E3A\u6700\u8FD130\u5929\uFF0C\u8D2D\u4E70\u9891\u6B21\u53E3\u5F84\u4E3A\u6700\u8FD1365\u5929\uFF1B\u8BCA\u65AD\u5EFA\u8BAE\u4E3A\u7F51\u7AD9\u539F\u6709\u8BF4\u660E\uFF0C\u4E0D\u4EE3\u8868\u5DF2\u6267\u884C\u64CD\u4F5C\u3002"], sections: diagSections }
  ];
  result.ready = true;
}

// packages/tx/wxt/scene-reports/cpse.ts
function readCpse(h) {
  const { root, state, find, list, copy, text: text2, section, result } = h, s = root("onebp/views/pages/report/cpse/index"), p = s?.params;
  if (!p || !["alipay", "cart"].includes(p.tab) || !/^\d{4}-\d{2}-\d{2}$/.test(p.bizDate)) return;
  const base = "cross-site/views/pages/cube/component/", summary = state(find(base + "report/summary-card")), chart = state(find(base + "chart/chart-selection"));
  const plan = state(find(base + "list/table/multi-type-table")), crowd = state(find(base + "list/table/index"));
  const before = p.tab === "alipay", areas = [summary, chart, plan, ...before ? [] : [crowd]];
  if (areas.some((x) => !x || x.date !== p.bizDate || x.tab !== p.tab || x.loading === true || JSON.stringify(list(x.campaignIdList).map(String)) !== JSON.stringify(list(p.strategyCampaignIdIn).map(String)))) return;
  const conditions4 = { bizCode: p.bizCode, tab: p.tab, bizDate: p.bizDate, plans: copy(p.strategyCampaignIdIn || []) };
  const summaryFields = list(summary.fieldList).filter((f) => f.isShow !== "0"), planFields = list(plan.fieldList).filter((f) => f.isShow !== "0" && f.name !== "\u64CD\u4F5C");
  if (!summary.data || !summaryFields.length || !Array.isArray(plan.list) || !chart.chartGroup?.[0]) return;
  const sections = [{ key: "summary", title: "\u6570\u636E\u6C47\u603B", columns: ["\u6307\u6807", "\u6570\u503C"], rows: summaryFields.map((f) => ({ id: text2(f.code), cells: [text2(f.name), text2(summary.data[f.code])] })) }];
  if (!sections[0].rows.some((r) => r.cells[1] !== "" && r.cells[1] !== "-")) sections[0].rows = [];
  const g = chart.chartGroup[0];
  if (before) sections.push(section("trend", "\u6210\u4EA4\u524D\u6536\u85CF\u52A0\u8D2D\u8D8B\u52BF", [{ code: "thedate", name: "\u8DDD\u6210\u4EA4\u65E5" }, { code: "\u6536\u85CF\u52A0\u8D2D\u91CF", name: "\u6536\u85CF\u52A0\u8D2D\u91CF" }], list(g.data), (r) => r.thedate));
  else {
    const fields = list(crowd.fieldList).filter((f) => f.isShow !== "0" && f.name !== "\u64CD\u4F5C");
    if (!fields.length || !Array.isArray(crowd.list)) return;
    if (String(g.chartId) !== "55") return;
    sections.push(section("scenes", "\u52A0\u8D2D\u540E\u6210\u4EA4\u573A\u666F\u699C\u5355", [{ code: "bizCode", name: "\u8425\u9500\u573A\u666F" }, { code: "data", name: "\u573A\u666F\u5360\u6BD4\uFF08%\uFF09" }], list(g.data), (r) => r.bizCode));
    sections.push(section("crowds", "\u4EBA\u7FA4\u699C\u5355", [{ code: "crowdId", name: "\u4EBA\u7FA4ID" }, ...fields], crowd.list, (r) => r.crowdId));
  }
  sections.push(section("plans", before ? "\u6210\u4EA4\u524D\u79CD\u8349\u52A0\u8D2D\u8BA1\u5212\u699C\u5355" : "\u6536\u52A0\u540E\u6210\u4EA4\u8BA1\u5212\u660E\u7EC6", [{ code: "campaignId", name: "\u8BA1\u5212ID" }, ...planFields], plan.list, (r) => r.campaignId));
  result.cpse = { mode: p.tab, switchDates: { alipay: s.Dayjs().subtract(1, "day").format("YYYY-MM-DD"), cart: s.Dayjs().subtract(15, "day").format("YYYY-MM-DD") } };
  result.scope = {};
  result.datasets = [{ key: p.tab, title: before ? "\u6210\u4EA4\u524D\u6536\u52A0\u8FFD\u8E2A" : "\u6536\u52A0\u540E\u6210\u4EA4\u8FFD\u8E2A", period: `${before ? "\u6210\u4EA4\u65E5\u671F" : "\u6536\u52A0\u65E5\u671F"} ${p.bizDate}`, conditions: conditions4, notes: [before ? "\u6309\u6210\u4EA4\u524D15\u65E5\u5185\u7684\u6536\u85CF\u52A0\u8D2D\u884C\u4E3A\u89C2\u5BDF\uFF1B\u8D8B\u52BF\u4FDD\u7559\u7F51\u7AD9\u76F8\u5BF9\u5929\u6570\u3002" : "\u6309\u6240\u9009\u6536\u52A0\u65E5\u53CA\u5176\u540E15\u5929\u89C2\u5BDF\u6210\u4EA4\uFF1B\u4E0D\u540C\u573A\u666F\u4E0D\u6DF7\u4F5C\u5355\u4E00\u573A\u666F\u3002", `\u4FDD\u7559\u7F51\u7AD9\u63D0\u4F9B\u7684\u8BA1\u5212\u699C\u5355${plan.list.length}\u6761${before ? "" : `\u3001\u4EBA\u7FA4\u699C\u5355${crowd.list.length}\u6761`}\uFF0C\u4E0D\u4EE3\u8868\u5E97\u94FA\u5168\u90E8\u8BA1\u5212\u6216\u5168\u90E8\u4EBA\u7FA4\u3002`, "\u6536\u52A0\u6210\u4EA4\u6570\u636E\u4E0D\u53EF\u4E0E\u5176\u4ED6\u6210\u4EA4\u53E3\u5F84\u76F4\u63A5\u76F8\u52A0\u3002"], sections }];
  result.ready = true;
}

// packages/tx/wxt/scene-reports/starshop.ts
function readStarshop(h) {
  const { root, list, text: text2, format, section, result } = h, s = root("onebp/views/pages/report/star-shop/index");
  if (!s) return;
  const conditions4 = { ...Object.fromEntries(["unifyType", "effCycleEqual", "thedateEqual", "dataTypeEqual"].map((k) => [k, s[k]])), dateCycleEqual: Number(s.dateCycleEqual) };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s.thedateEqual) || ![7, 15, 30].includes(Number(s.dateCycleEqual))) return;
  const summary = s.cubeCompMap?.summary?.compExt, table3 = s.cubeCompMap?.table?.compExt, levels = list(summary?.levelList), daily = list(table3?.list), fields = list(table3?.fieldList);
  if (!summary?.data || !levels.length || !fields.length || !table3?.list || daily.length && daily.at(-1).thedate !== s.thedateEqual) return;
  const rows = levels.flatMap((level) => [level, ...list(level.fieldList)].map((f) => ({ id: text2(f.code), cells: [text2(f.title || f.name), format(summary.data[f.code], f.formater), ...String(s.dataTypeEqual) !== "0" ? [format(summary.data[f.compareCode], f.formater)] : []] })));
  const benchmark = String(s.dataTypeEqual) === "1" ? "\u884C\u4E1ATop3" : String(s.dataTypeEqual) === "2" ? "\u76F8\u4F3C\u5E97\u94FA" : "";
  const notes = [`\u5F52\u56E0\uFF1A${s.unifyType === "zhai" ? "\u70B9\u51FB\u6548\u679C\u53E3\u5F84" : "\u5C55\u73B0\u6548\u679C\u53E3\u5F84"}\uFF1B${s.effCycleEqual}\u5929\u7D2F\u8BA1\u6570\u636E\uFF1B\u7EDF\u8BA1\u8FC7\u53BB${s.dateCycleEqual}\u5929\u3002`, "\u4EBA\u6570\u3001\u6BD4\u7387\u548C\u6210\u672C\u91C7\u7528\u9875\u9762\u6C47\u603B\uFF0C\u4E0D\u7D2F\u52A0\u65E5\u8868\u3002", ...benchmark ? [`\u5BF9\u6BD4\u5BF9\u8C61\u4E3A${benchmark}\uFF1B\u7A7A\u503C\u8868\u793A\u5F53\u524D\u6CA1\u6709\u8BE5\u9879\u5BF9\u6BD4\u6570\u636E\uFF0C\u4E0D\u662F0\u3002`] : []];
  result.scope = {};
  result.datasets = [{ key: "effect", title: "\u5E97\u94FA\u76F4\u8FBE\u6548\u679C", period: daily.length ? `${daily[0].thedate} \u81F3 ${s.thedateEqual}` : `\u622A\u6B62 ${s.thedateEqual} \xB7 \u8FC7\u53BB${s.dateCycleEqual}\u5929`, conditions: conditions4, notes, sections: [{ key: "summary", title: "\u5E97\u94FA\u4EBA\u7FA4\u6D41\u8F6C\u4E0E\u6548\u679C\u6C47\u603B", columns: ["\u6307\u6807", "\u5F53\u524D\u5468\u671F", ...benchmark ? [benchmark] : []], rows: rows.some((r) => r.cells[1] !== "") ? rows : [] }, section("daily", "\u6BCF\u65E5\u6548\u679C", fields, daily, (r) => r.thedate)] }];
  result.ready = true;
}

// packages/tx/wxt/scene-reports/competition.ts
function readCompetition(h) {
  const { root, state, find, list, copy, text: text2, format, section, result } = h;
  const s = root("onebp/views/pages/report/brix/hangxian");
  const summary = state(find("onebp/views/pages/report/hangxian/report"));
  const detail = state(find("onebp/views/pages/comps/reportHangxianShop"));
  if (!s || !summary || !detail || detail.mergedParams?.rankType !== "compShop") return;
  const cards = list(summary.list), rows = list(detail.listData), p = detail.mergedParams;
  if (!cards.length || !summary.startTime || !summary.endTime || !p.bizDate || !detail.listData) return;
  const fields = list(detail.fields).filter((f) => !f.notCompShop);
  if (!fields.length) return;
  const comparison = (card2) => {
    const value = list(card2.subComponentList)[0]?.num;
    const previous = card2.nums?.[1];
    return typeof value === "number" && !Number.isFinite(value) && previous != null && previous !== "" && Number(previous) === 0 ? "" : format(value, "formatPer");
  };
  result.scope = { dimension: "shop" };
  result.datasets = [
    {
      key: "penetration",
      title: "\u7ADE\u4E89\u6E17\u900F\u6C47\u603B",
      period: `${summary.startTime} \u81F3 ${summary.endTime}`,
      conditions: { ...copy(summary.commonParams), start: summary.startTime, end: summary.endTime },
      notes: ["\u9875\u9762\u6807\u6CE8\u8FD17\u65E5\uFF1B\u6587\u4EF6\u6309\u5B9E\u9645\u53D6\u6570\u8D77\u6B62\u65E5\u671F\u8BB0\u5F55\u3002\u5BF9\u6BD4\u5217\u4E3A\u7F51\u7AD9\u63D0\u4F9B\u7684\u4E0A\u5468\u6570\u636E\u3002", "\u6E17\u900F\u4EBA\u6570\u3001\u6BD4\u7387\u548C\u6210\u672C\u5747\u4FDD\u7559\u6743\u5A01\u6C47\u603B\uFF0C\u4E0D\u7D2F\u52A0\u6216\u91CD\u7B97\u3002"],
      sections: [{ key: "summary", title: "\u7ADE\u4E89\u4EBA\u7FA4\u6E17\u900F\u6570\u636E", columns: ["\u6307\u6807", "\u5F53\u524D\u5468\u671F", "\u4E0A\u5468", "\u5BF9\u6BD4\u4E0A\u5468"], rows: cards.map((f) => ({
        id: text2(f.code),
        cells: [text2(f.name), format(f.nums?.[0], f.properties?.formater), format(f.nums?.[1], f.properties?.formater), comparison(f)]
      })) }]
    },
    {
      key: "shops",
      title: "\u7ADE\u4E89\u5E97\u94FA\u660E\u7EC6",
      period: `\u57FA\u51C6\u65E5\u671F ${p.bizDate} \xB7 \u8FC7\u53BB30\u5929`,
      conditions: copy(p),
      notes: ["\u7F51\u7AD9\u63D0\u4F9B\u8FD130\u5929\u7ADE\u4E89\u5E97\u94FA\u8FFD\u8E2A\u60C5\u62A5\uFF1B\u4E0E\u7ADE\u4E89\u6E17\u900F\u6C47\u603B\u7684\u5468\u671F\u72EC\u7ACB\u3002", "\u4FDD\u7559\u7F51\u7AD9\u63D0\u4F9B\u7684\u7ADE\u4E89\u5E97\u94FA\u540D\u5355\uFF0C\u672A\u52FE\u9009\u7684\u5E97\u94FA\u4E5F\u7EB3\u5165\u3002"],
      sections: [section("shops", "\u7ADE\u4E89\u5E97\u94FA\u8FFD\u8E2A\u60C5\u62A5", [
        { code: "peerShopId", name: "\u7ADE\u4E89\u5E97\u94FAID" },
        { code: "peerMemberId", name: "\u7ADE\u4E89\u8D26\u6237ID" },
        { code: "peerShopName", name: "\u7ADE\u4E89\u5E97\u94FA" },
        ...fields.map((f) => ({ code: f.code, name: f.name, formater: f.isMoney ? "formatFloat" : "" }))
      ], rows.map((r) => ({ ...r, ...copy(r.properties) })), (r) => [r.peerShopId, r.peerMemberId])]
    }
  ];
  result.ready = true;
}

// packages/tx/wxt/scene-reports/competition-item.ts
function readCompetitionItem(h) {
  const { root, state, find, list, copy, text: text2, format, section, result } = h;
  const page = root("onebp/views/pages/report/brix/hangxian");
  const card2 = state(find("onebp/views/pages/comps/reportSelectedItemCard"));
  const parent = state(find("onebp/views/pages/comps/reportHangItemInsight"));
  const insightNode = find("onebp/views/pages/manage/display/competition/item-insight");
  const detailNode = find("onebp/views/pages/comps/reportHangxianItem");
  const s = state(insightNode), detail = state(detailNode);
  if (!page || !card2 || !parent || !s || !detail || card2.reportTab !== "scene_value" || s.loading !== false || card2.errMsg || card2.mx_brix_exception || parent.mx_brix_exception || detail.mx_brix_exception) return;
  if ([insightNode, detailNode].some((e) => e && Array.from(e.querySelectorAll("[mx-view]")).some((n) => /pagination/.test(n.getAttribute("mx-view") ?? "")))) return;
  const id2 = (value) => {
    if (value == null || text2(value) === "" || typeof value === "number" && !Number.isSafeInteger(value)) throw Error("MISSING_RECORD_ID");
    return text2(value);
  };
  const itemId = id2(card2.data?.itemId), items = list(card2.list), item = items[0];
  if (items.length !== 1 || id2(item.itemId) !== itemId || !text2(item.title) || id2(parent.materialId) !== itemId || id2(s.materialId) !== itemId) return;
  const date2 = (value) => {
    const raw = text2(value).replace(/-/g, "");
    if (!/^\d{8}$/.test(raw)) throw Error("INVALID_DATE");
    const iso = `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6)}`;
    const parsed = /* @__PURE__ */ new Date(iso + "T00:00:00Z");
    if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== iso) throw Error("INVALID_DATE");
    return iso;
  };
  const number = (value, f = "") => {
    if (value != null && text2(value) !== "" && !["-", "--", "\u2014", "\u2013"].includes(text2(value)) && !Number.isFinite(Number(value))) throw Error("INVALID_VALUE");
    return format(value, f);
  };
  const same = (a, b) => JSON.stringify(copy(a)) === JSON.stringify(copy(b));
  const flow = list(s.cubeData?.dataFlow?.compExt?.result);
  const entry = (key) => {
    const matches10 = flow.filter((x) => x.key === key);
    if (matches10.length !== 1) throw Error("MISSING_SOURCE");
    return matches10[0].data;
  };
  const sourceList = (value, key) => {
    if (Array.isArray(value)) return value;
    if (value === `##${key}##`) return [];
    throw Error("INVALID_SOURCE");
  };
  const chart = sourceList(s.cubeData?.compChart?.compExt?.chartGroup?.[0]?.data, "curveList");
  if (!Array.isArray(s.chartData) || !same(chart, s.chartData)) return;
  const curve = entry("itemCurve"), dated = chart.map((r) => ({ ...r, date: date2(r.theDate) }));
  if (dated.some((r, i) => i > 0 && r.date <= dated[i - 1].date)) return;
  const evaluationDate = dated.at(-1)?.date ?? "";
  if (chart.length) {
    const total = number(curve?.jzrq_total_s), point = number(chart.at(-1).jzrq_total_s);
    if (total === "" || point === "" || Number(total) !== Number(point) && Number(Number(total).toFixed(0)) !== Number(point)) return;
    if (!curve || typeof curve !== "object" || id2(curve.item_id) !== itemId || id2(curve.member_id) !== result.account || date2(curve.thedate) !== evaluationDate || date2(curve.ds) !== evaluationDate || text2(s.jzrq_total_s) !== Number(curve.jzrq_total_s).toFixed(0)) return;
  } else if (curve !== "##itemCurve##") return;
  const keys = ["transRank", "custAcqRank", "promoteCompRank"];
  const sources = Object.fromEntries(keys.map((k) => [k, sourceList(entry(k), k)]));
  for (const key of keys) {
    const raw = sources[key], rendered = s[key];
    if (!Array.isArray(rendered) || raw.length !== rendered.length) return;
    if (key === "transRank") {
      const project = (r) => [r.item_id, r.item_name, r.item_rank, r.rank_change, r.isSelfItem];
      if (!same(raw.map(project), rendered.map(project))) return;
    } else {
      const project = (g) => [
        g.avgPrice,
        g.priceChange,
        g.avgPennetration,
        g.pennetrationChange,
        list(g.items).map((r) => [r.item_id, r.item_name, r.isSelfItem])
      ];
      if (!same(raw.map(project), rendered.map(project))) return;
      if (raw.length && raw.length !== 3) return;
      if (raw.some((g) => !Array.isArray(g.items))) return;
      if (raw.length && (list(raw[1].items).length !== 1 || id2(raw[1].items[0].item_id) !== itemId)) return;
    }
  }
  if (!chart.length && keys.some((k) => sources[k].length)) return;
  if (detail.listData == null || typeof detail.listData !== "object" || !detail.mergedParams?.bizDate || detail.mergedParams.bizCode !== "onebpDisplay") return;
  const trackingDate = date2(detail.mergedParams.bizDate), tracking = list(detail.listData);
  const fields = list(detail.fields);
  if (!fields.length || fields.some((f) => !f.code || !f.name)) return;
  const trendPeriod = dated.length ? `${dated[0].date} \u81F3 ${evaluationDate}` : "\u7ADE\u4E89\u529B\u6570\u636E\u6B63\u5728\u5206\u6790\u4E2D";
  const sections = [
    section("item", "\u6240\u9009\u5B9D\u8D1D\u4FE1\u606F", [
      { code: "itemId", name: "\u5B9D\u8D1DID" },
      { code: "title", name: "\u5B9D\u8D1D\u540D\u79F0" },
      { code: "release", name: "\u53D1\u5E03\u65E5\u671F" },
      { code: "category", name: "\u5B9D\u8D1D\u7C7B\u76EE" },
      { code: "lifecycle", name: "\u751F\u547D\u5468\u671F" }
    ], [{
      itemId,
      title: text2(item.title),
      release: item.firstStartsTime ? date2(text2(item.firstStartsTime).slice(0, 10)) : "",
      category: list(card2.categoryNameList).map(text2).join(" > "),
      lifecycle: list(card2.lifeCycleList).map((x) => text2(x.lifeCycleDesc)).join(" \u2192 ")
    }], (r) => r.itemId),
    section("trend", `\u7ADE\u4E89\u529B\u8D8B\u52BF\uFF08${trendPeriod}\uFF09`, [
      { code: "date", name: "\u6570\u636E\u65E5\u671F" },
      { code: "own", name: "\u672C\u5E97\u5B9D\u8D1D\u7ADE\u4E89\u529B\uFF08\u5206\uFF09" },
      { code: "peer", name: "\u540C\u884C\u540C\u5C42\u7EA7\u5B9D\u8D1D\u7ADE\u4E89\u529B\u5747\u503C\uFF08\u5206\uFF09" }
    ], dated.map((r) => ({ date: r.date, own: number(r.jzrq_total_s), peer: number(r.peer_jzrq_total_s) })), (r) => r.date),
    section("scores", "\u6700\u65B0\u7ADE\u4E89\u529B\u8BC4\u5206", [
      { code: "date", name: "\u8BC4\u4EF7\u65E5\u671F" },
      { code: "metric", name: "\u6307\u6807" },
      { code: "value", name: "\u5206\u6570" }
    ], chart.length ? [
      ["jzrq_total_s", "\u603B\u5206"],
      ["jzrq_pay_rate_s", "\u7ADE\u5E97\u6210\u4EA4\u6BD4\u4F8B"],
      ["jzrq_price_s", "\u7ADE\u5E97\u83B7\u5BA2\u6210\u672C"],
      ["jzrq_st_rate_s", "\u63A8\u5E7F\u7ADE\u4E89\u80FD\u529B"]
    ].map(([key, metric]) => ({ date: evaluationDate, metric, value: number(curve[key]) })) : [], (r) => r.metric)
  ];
  const changeRank = (value) => {
    const valueText = number(value);
    return valueText === "" ? "" : Number(value) === 0 ? "\u6301\u5E73" : `${Number(value) < 0 ? "\u4E0A\u6DA8" : "\u4E0B\u964D"}${Math.abs(Number(value))}\u540D`;
  };
  sections.push(section("transactions", "\u7ADE\u5E97\u6210\u4EA4\u6BD4\u4F8B\u6392\u540D", [
    { code: "date", name: "\u8BC4\u4EF7\u65E5\u671F" },
    { code: "role", name: "\u5B9D\u8D1D\u5F52\u5C5E" },
    { code: "itemId", name: "\u5B9D\u8D1DID" },
    { code: "name", name: "\u5B9D\u8D1D\u540D\u79F0" },
    { code: "rank", name: "\u6392\u540D" },
    { code: "change", name: "\u8F83\u4E0A\u5468" }
  ], sources.transRank.map((r) => ({
    date: evaluationDate,
    role: String(r.isSelfItem) === "1" ? "\u672C\u5E97" : "\u7ADE\u4E89\u5B9D\u8D1D",
    itemId: id2(r.item_id),
    name: text2(r.item_name),
    rank: number(r.item_rank),
    change: changeRank(r.rank_change)
  })), (r) => r.itemId));
  for (const key of ["custAcqRank", "promoteCompRank"]) {
    const cost = key === "custAcqRank", name = cost ? "\u7ADE\u5E97\u83B7\u5BA2\u6210\u672C" : "\u63A8\u5E7F\u7ADE\u4E89\u80FD\u529B";
    const groups = cost ? ["\u8F83\u4F4E\u83B7\u5BA2\u6210\u672C\u7ADE\u54C1", "\u672C\u5E97\u5B9D\u8D1D", "\u8F83\u9AD8\u83B7\u5BA2\u6210\u672C\u7ADE\u54C1"] : ["\u8F83\u9AD8\u63A8\u5E7F\u7ADE\u4E89\u80FD\u529B\u7ADE\u54C1", "\u672C\u5E97\u5B9D\u8D1D", "\u8F83\u4F4E\u63A8\u5E7F\u7ADE\u4E89\u80FD\u529B\u7ADE\u54C1"];
    sections.push(section(key, `${name}\u5206\u7EC4\u6570\u636E`, [
      { code: "date", name: "\u8BC4\u4EF7\u65E5\u671F" },
      { code: "group", name: "\u5B9D\u8D1D\u7EC4" },
      { code: "value", name: cost ? "\u5546\u54C1\u5E73\u5747\u70B9\u51FB\u82B1\u8D39\uFF08\u5143\uFF09" : "\u7ADE\u4E89\u4EBA\u7FA4\u6E17\u900F\u4EBA\u6570\uFF08\u4EBA\uFF09" },
      { code: "change", name: "\u8F83\u4E0A\u5468" }
    ], sources[key].map((g, i) => ({
      date: evaluationDate,
      group: groups[i],
      value: number(g[cost ? "avgPrice" : "avgPennetration"], cost ? "formatFloat" : ""),
      change: number(g[cost ? "priceChange" : "pennetrationChange"], "formatPer")
    })), (r) => r.group));
    sections.push(section(`${key}-items`, `${name}\u5B9D\u8D1D\u540D\u5355`, [
      { code: "date", name: "\u8BC4\u4EF7\u65E5\u671F" },
      { code: "group", name: "\u5B9D\u8D1D\u7EC4" },
      { code: "itemId", name: "\u5B9D\u8D1DID" },
      { code: "name", name: "\u5B9D\u8D1D\u540D\u79F0" }
    ], sources[key].flatMap((g, i) => list(g.items).map((r) => ({ date: evaluationDate, group: groups[i], itemId: id2(r.item_id), name: text2(r.item_name) }))), (r) => [r.group, r.itemId]));
  }
  sections.push(section("tracking", `\u7ADE\u4E89\u5B9D\u8D1D\u8FFD\u8E2A\u60C5\u62A5\uFF08\u57FA\u51C6\u65E5\u671F ${trackingDate} \xB7 \u8FC7\u53BB30\u5929\uFF09`, [
    { code: "peerItemId", name: "\u7ADE\u4E89\u5B9D\u8D1DID" },
    { code: "peerItemName", name: "\u7ADE\u4E89\u5B9D\u8D1D\u4EBA\u7FA4\u540D\u79F0" },
    { code: "peerShopName", name: "\u6240\u5C5E\u5E97\u94FA" },
    ...fields.map((f) => ({ code: f.code, name: f.name + (f.isMoney ? "\uFF08\u5143\uFF09" : ""), formater: f.isMoney ? "formatFloat" : "" }))
  ], tracking.map((r) => ({
    peerItemId: id2(r.peerItemId),
    peerItemName: text2(r.peerItemName),
    peerShopName: text2(r.peerShopName),
    ...Object.fromEntries(fields.map((f) => [f.code, number(r.properties?.[f.code])]))
  })), (r) => r.peerItemId));
  result.scope = { dimension: "item", itemId };
  result.filterLabels = [
    `\u5B9D\u8D1D ${text2(item.title)}`,
    `\u5B9D\u8D1DID ${itemId}`,
    `\u7ADE\u4E89\u529B\u8D8B\u52BF ${trendPeriod}`,
    ...evaluationDate ? [`\u6700\u65B0\u8BC4\u4EF7\u65E5\u671F ${evaluationDate} \xB7 \u4E09\u4E2A\u7EF4\u5EA6`] : [],
    `\u8FFD\u8E2A\u60C5\u62A5\uFF1A\u57FA\u51C6\u65E5\u671F ${trackingDate} \xB7 \u8FC7\u53BB30\u5929`
  ];
  result.datasets = [{
    key: "item-competition",
    title: "\u5B9D\u8D1D\u7ADE\u4E89\u5206\u6790",
    period: `\u5B9D\u8D1D${itemId} \xB7 ${trendPeriod} \xB7 \u60C5\u62A5\u622A\u81F3${trackingDate}`,
    conditions: { itemId, bizCode: "onebpDisplay", trendDates: dated.map((r) => r.date), evaluationDate, trackingDate, trackingDays: 30 },
    ...chart.length || tracking.length ? {} : { unavailable: "analyzing" },
    notes: [
      "\u7ADE\u4E89\u529B\u6309\u7F51\u7AD9\u8FD17\u65E5\u8BC4\u4EF7\u53E3\u5F84\u3001T+2\u66F4\u65B0\uFF1B\u66F2\u7EBF\u4FDD\u7559\u5168\u90E8\u5B9E\u9645\u65E5\u671F\u70B9\uFF0C\u4E09\u4E2A\u7EF4\u5EA6\u8868\u5BF9\u5E94\u6700\u65B0\u8BC4\u4EF7\u65E5\u671F\u3002\u603B\u5206\u4E3A\u7F51\u7AD9\u63D0\u4F9B\u503C\uFF0C\u4E0D\u5C06\u7EF4\u5EA6\u5206\u6570\u76F8\u52A0\u66FF\u4EE3\u3002",
      "\u6700\u65B0\u8BC4\u5206\u4FDD\u7559\u539F\u59CB\u7CBE\u5EA6\uFF1B\u7F51\u7AD9\u603B\u5206\u6807\u7B7E\u53D6\u6574\uFF0C\u66F2\u7EBF\u4E5F\u53EF\u80FD\u63D0\u4F9B\u53D6\u6574\u503C\uFF0C\u56E0\u6B64\u5C0F\u6570\u7CBE\u5EA6\u53EF\u80FD\u4E0D\u540C\u3002",
      "\u83B7\u5BA2\u6210\u672C\u4E0E\u63A8\u5E7F\u7ADE\u4E89\u80FD\u529B\u7684\u5206\u7EC4\u6307\u6807\u4EC5\u5C5E\u4E8E\u8BE5\u7EC4\uFF0C\u5B9D\u8D1D\u540D\u5355\u5355\u72EC\u5217\u51FA\uFF1B\u4E0D\u628A\u7EC4\u6307\u6807\u590D\u5236\u6210\u6BCF\u4EF6\u5B9D\u8D1D\u7684\u8868\u73B0\u3002\u540D\u5355\u5305\u542B\u7F51\u7AD9\u63D0\u4F9B\u7684\u5168\u90E8\u7EC4\u5185\u5B9D\u8D1D\uFF0C\u4E0D\u6309\u7F29\u7565\u56FE\u6216\u63A8\u8350\u6DFB\u52A0\u6570\u91CF\u622A\u65AD\u3002",
      "\u7ADE\u4E89\u5B9D\u8D1D\u8FFD\u8E2A\u60C5\u62A5\u4E3A\u4EBA\u7FA4\u63A8\u5E7F\u5168\u90E8\u8BA1\u5212\u7684\u8FD130\u5929\u8FFD\u8E2A\u7ED3\u679C\uFF0C\u4E0D\u662F\u4E0A\u65B9\u6240\u9009\u5B9D\u8D1D\u7684\u6210\u6548\uFF1B\u4E0E\u7ADE\u4E89\u529B\u8BC4\u4EF7\u5468\u671F\u72EC\u7ACB\u3002\u7A7A\u8868\u660E\u786E\u6807\u6CE8\uFF0C\u7F3A\u503C\u4E0D\u88650\u3002",
      ...!chart.length ? ["\u6240\u9009\u5B9D\u8D1D\u7684\u7ADE\u4E89\u529B\u6570\u636E\u6B63\u5728\u5206\u6790\u4E2D\uFF0C\u6682\u65E0\u8D8B\u52BF\u548C\u7EF4\u5EA6\u7ED3\u679C\u3002"] : []
    ],
    sections
  }];
  result.ready = true;
}

// packages/tx/wxt/scene-reports/content-theme.ts
function readContentTheme(h) {
  const { root, state, find, list, copy, text: text2, section, result } = h;
  if (!root("onebp/views/pages/report/content_theme/index")) return;
  const s = state(find("onebp/views/pages/report/item-dialog/contentThemeReport")), p = s?.params;
  if (!p?.startTime || !p.endTime || !s.listData || !Number.isSafeInteger(s.count) || s.count < 0) return;
  const rows = list(s.listData), fields = list(s.listFieldList);
  if (!fields.length || rows.some((r) => typeof r.contentChanceTopicId !== "string" || !r.contentChanceTopicId)) return;
  const conditions4 = copy(p);
  delete conditions4.offset;
  delete conditions4.pageSize;
  const associations = rows.flatMap((row) => list(row.videoList).map((v) => ({
    topicId: row.contentChanceTopicId,
    topic: row.contentChanceTopicName,
    videoId: v.id,
    title: v.title,
    url: v.linkUrl,
    publishTime: v.publishTime,
    itemIds: list(v.promotionItemIdList).map(text2).join("\uFF1B"),
    itemNames: list(v.promotionItemList).map((i) => text2(i.title)).join("\uFF1B")
  })));
  result.scope = {};
  result.datasets = [{
    key: "topics",
    title: "\u5185\u5BB9\u4E3B\u9898\u6548\u679C",
    period: `${p.startTime} \u81F3 ${p.endTime}`,
    conditions: conditions4,
    notes: ["\u5C55\u73B0\u6548\u679C\u53E3\u5F84\uFF0C15\u5929\u7D2F\u8BA1\u6570\u636E\uFF1B\u5185\u5BB9\u62C9\u65B0\u8BA1\u5212\u3002", "\u4EC5\u652F\u63012025-11-12\u540E\u65B0\u5EFA\u6216\u4FEE\u6539\u5185\u5BB9\u673A\u4F1A\u4E3B\u9898\u7684\u5185\u5BB9\u62C9\u65B0\u8BA1\u5212\u3002", "\u4E3B\u9898\u4E1A\u7EE9\u4E0E\u89C6\u9891\u5173\u8054\u6E05\u5355\u5206\u522B\u5217\u51FA\uFF0C\u4E0D\u80FD\u628A\u4E3B\u9898\u4E1A\u7EE9\u5F53\u6210\u6BCF\u6761\u89C6\u9891\u7684\u4E1A\u7EE9\u3002"],
    collection: { type: "theme", offset: Number(p.offset), size: Number(p.pageSize), total: s.count },
    sections: [section("topics", "\u5185\u5BB9\u4E3B\u9898\u6548\u679C", [
      { code: "contentChanceTopicId", name: "\u5185\u5BB9\u673A\u4F1A\u4E3B\u9898ID" },
      { code: "contentChanceTopicName", name: "\u5185\u5BB9\u673A\u4F1A\u4E3B\u9898" },
      ...fields.map((f) => ({ code: f.code, name: f.name, formater: f.properties?.formater }))
    ], rows, (r) => r.contentChanceTopicId), section("videos", "\u4E3B\u9898\u5173\u8054\u89C6\u9891", [
      { code: "topicId", name: "\u5185\u5BB9\u673A\u4F1A\u4E3B\u9898ID" },
      { code: "topic", name: "\u5185\u5BB9\u673A\u4F1A\u4E3B\u9898" },
      { code: "videoId", name: "\u89C6\u9891ID" },
      { code: "title", name: "\u89C6\u9891\u540D\u79F0" },
      { code: "url", name: "\u89C6\u9891\u9875\u9762" },
      { code: "publishTime", name: "\u53D1\u5E03\u65F6\u95F4" },
      { code: "itemIds", name: "\u6302\u8F7D\u5546\u54C1ID" },
      { code: "itemNames", name: "\u6302\u8F7D\u5546\u54C1\u540D\u79F0" }
    ], associations, (r) => [r.topicId, r.videoId])]
  }];
  result.ready = true;
}

// packages/tx/wxt/scene-reports/video-value.ts
function readVideoValue(h) {
  const { root, state, find, list, copy, text: text2, format, section, result } = h;
  if (!root("onebp/views/pages/report/brix_container")) return;
  const prefix = "onebp/views/pages/comps/";
  const flow = state(find(prefix + "reportShopFlow")), spill = state(find(prefix + "reportSceneLinkage")), customer = state(find(prefix + "reportNewCustomerGuidance"));
  const p = flow?.mergedParams;
  if (!p?.startTime || !p.endTime || !spill?.sceneLink || !customer?.customerGuide || !flow.videoList || !flow.itemList) return;
  const conditions4 = copy(p), period9 = `${p.startTime} \u81F3 ${p.endTime}`;
  const goalIds = list(p.strategyOptimizeTargetIn).map(text2);
  const goalControl = state(find("magix-ports/gallery/mx-cascade/index")), goalNames = /* @__PURE__ */ new Map();
  const readGoals = (items2) => {
    for (const item of items2) {
      if (goalIds.includes(text2(item[goalControl?.valueKey]))) goalNames.set(text2(item[goalControl.valueKey]), text2(item[goalControl.textKey]));
      readGoals(list(item[goalControl?.childKey]));
    }
  };
  readGoals(list(goalControl?.list));
  result.filterLabels = [`\u4F18\u5316\u76EE\u6807\uFF1A${!goalIds.length ? "\u4E0D\u9650" : goalIds.every((id2) => goalNames.get(id2)) ? [...new Set(goalIds.map((id2) => goalNames.get(id2)))].join("\u3001") : `\u5DF2\u9009${goalIds.length}\u4E2A`}`];
  const valueRows = [];
  const visit = (groups, data, parent) => {
    for (const group of groups) {
      const name = [parent, text2(group.name)].filter(Boolean).join(" / ");
      for (const field of list(group.properties?.fieldList)) {
        if (!field.key || !field.name || field.name === "\u8FDB\u5EA6") continue;
        const id2 = `${name}:${field.key}`, value = format(data[field.key], field.formater);
        const existing = valueRows.find((row) => row.id === id2);
        if (existing) {
          if (existing.cells[2] !== value) throw Error("CONFLICTING_METRIC");
          continue;
        }
        valueRows.push({ id: id2, cells: [name, text2(field.name), value] });
      }
      visit(list(group.subComponentList), data, name);
    }
  };
  visit(list(spill.adcList), spill.sceneLink, "\u79CD\u8349\u6EA2\u51FA\u4EF7\u503C");
  visit(list(customer.adcList), customer.customerGuide, "\u65B0\u5BA2\u5F15\u5BFC\u4EF7\u503C");
  if (!valueRows.length) return;
  const videos = list(flow.videoList), selected = text2(flow.material?.materialId), items = list(flow.itemList);
  if (videos.length && (!selected || !videos.some((v) => text2(v.materialId) === selected)) || items.length > 15) return;
  const attached = list(flow.material?.outItemDTOList);
  const videoRows = selected ? [{ videoId: selected, title: text2(flow.material.title), itemIds: attached.map((i) => text2(i.id ?? i.itemId)).join("\uFF1B"), itemNames: attached.map((i) => text2(i.title)).join("\uFF1B"), count: items.length }] : [];
  const notes = [`${p.unifyType === "zhai" ? "\u70B9\u51FB\u6548\u679C\u53E3\u5F84" : "\u5C55\u73B0\u6548\u679C\u53E3\u5F84"}\uFF1B${p.effectEqual}\u5929\u7D2F\u8BA1\u6570\u636E\u3002`];
  result.scope = {};
  result.datasets = [{
    key: "value",
    title: "\u79CD\u8349\u4EF7\u503C\u6C47\u603B",
    period: period9,
    conditions: conditions4,
    notes,
    sections: [{ key: "value", title: "\u79CD\u8349\u6EA2\u51FA\u3001\u65B0\u5BA2\u4E0E\u5206\u573A\u57DF\u4EF7\u503C", columns: ["\u533A\u57DF", "\u6307\u6807", "\u6570\u503C"], rows: valueRows }]
  }, {
    key: "video-products",
    title: "\u89C6\u9891\u5F15\u6D41\u5546\u54C1",
    period: period9,
    conditions: { ...conditions4, videos: videos.slice(0, 20).map((v) => text2(v.materialId)) },
    notes: [...notes, "\u6309\u7F51\u7AD9\u987A\u5E8F\u6700\u591A\u53D620\u4E2A\u89C6\u9891\uFF0C\u6BCF\u4E2A\u89C6\u9891\u4EC5\u4FDD\u7559\u7F51\u7AD9\u63D0\u4F9B\u7684\u5F15\u5BFC\u6210\u4EA4\u91D1\u989D\u6392\u540D\u524D15\u4E2A\u5F15\u6D41\u5546\u54C1\uFF1B\u4E0D\u4EE3\u8868\u5168\u5E97\u5168\u90E8\u89C6\u9891\u6216\u5168\u90E8\u5546\u54C1\u3002"],
    collection: { type: "videos", ids: videos.map((v) => text2(v.materialId)), selected },
    sections: [section("videos", "\u91C7\u96C6\u89C6\u9891\u4E0E\u6302\u8F7D\u5546\u54C1", [
      { code: "videoId", name: "\u89C6\u9891ID" },
      { code: "title", name: "\u89C6\u9891\u540D\u79F0" },
      { code: "itemIds", name: "\u6302\u8F7D\u5546\u54C1ID" },
      { code: "itemNames", name: "\u6302\u8F7D\u5546\u54C1\u540D\u79F0" },
      { code: "count", name: "\u672C\u89C6\u9891\u5F15\u6D41\u5546\u54C1\u6570" }
    ], videoRows, (r) => r.videoId), section("products", "\u89C6\u9891\u5F15\u6D41\u5546\u54C1", [
      { code: "videoId", name: "\u89C6\u9891ID" },
      { code: "itemId", name: "\u6548\u679C\u5546\u54C1ID" },
      { code: "title", name: "\u6548\u679C\u5546\u54C1\u540D\u79F0" },
      { code: "cartNum", name: "\u79CD\u8349\u5F15\u5BFC\u6536\u52A0\u6B21\u6570" },
      { code: "alipayNum", name: "\u79CD\u8349\u5F15\u5BFC\u6210\u4EA4\u7B14\u6570" },
      { code: "alipayAmt", name: "\u79CD\u8349\u5F15\u5BFC\u6210\u4EA4\u91D1\u989D", formater: "formatFloat" }
    ], items.map((r) => ({ videoId: selected, itemId: r.item?.id, title: r.item?.title, ...copy(r.report) })), (r) => [r.videoId, r.itemId])]
  }];
  result.ready = true;
}

// packages/tx/wxt/scene-reports/potential.ts
function readPotential(h) {
  const { root, state, find, list, text: text2, section, result } = h;
  const base = "onebp/views/pages/report/bidword/";
  const rootState = root(base + "index"), guide = state(find(base + "word-path/index")), words = state(find(base + "smart/potential/bidword-list"));
  if (rootState?.tab !== "potential" || !guide || !words || !Array.isArray(words.list)) return;
  const stage = state(find(base + "word-path/" + guide.step));
  if (!stage || !Array.isArray(stage.chartData) || text2(stage.itemId) !== text2(guide.itemId) || stage.thedate !== guide.bizDate || text2(stage.dateType) !== text2(guide.dateType)) return;
  if (!guide.item?.itemInfo || text2(guide.item.itemId) !== text2(guide.itemId)) return;
  const convert = guide.step === "click-coll-cart", assists = convert ? state(find(base + "word-path/assists-word")) : null;
  if (convert && (!assists || !Array.isArray(assists.leftList) || !Array.isArray(assists.rightList) || assists.aimType !== stage.aimType || assists.filterType !== stage.filterType)) return;
  const conditions4 = { itemId: text2(guide.itemId), bizDate: guide.bizDate, dateType: text2(guide.dateType), related: guide.step === "search-show" && Boolean(stage.isFiltered), aimType: convert ? stage.aimType : "gmv", filterType: convert ? stage.filterType : "atItemIdEqual", assistIndex: convert ? Number(assists.selectedIndex || 0) : 0 };
  const info = guide.item.itemInfo;
  const sections = [section("item", "\u5546\u54C1\u4FE1\u606F", [{ code: "id", name: "\u5546\u54C1ID" }, { code: "title", name: "\u5546\u54C1\u540D\u79F0" }, { code: "category", name: "\u5B9D\u8D1D\u7C7B\u76EE" }, { code: "price", name: "\u5B9D\u8D1D\u4EF7\u683C\uFF08\u5143\uFF09" }], [{ id: guide.itemId, title: info.title, category: list(guide.item.categoryNameList).map(text2).join(" > "), price: info.price == null ? "" : guide.FormatFn.formatCash(info.price) }], (r) => r.id)];
  if (guide.step === "search-show") {
    sections.push(section("search", "\u641C\u7D22\u672A\u5C55\u73B0\u8BCD", [{ code: "word", name: "\u641C\u7D22\u8BCD" }, { code: "type", name: "\u8BCD\u5206\u7C7B" }, { code: "searchNum", name: "\u5E73\u5747\u641C\u7D22\u6B21\u6570" }, { code: "visitorNum", name: "\u8BBF\u5BA2\u6570" }, { code: "related", name: "\u662F\u5426\u5B9D\u8D1D\u76F8\u5173\u8BCD" }], stage.chartData.map((r) => ({ ...r, type: list(stage.types).find((t) => Number(t.value) === Number(r.wordStatus))?.text ?? "", related: r.isRelevant == null ? "" : Number(r.isRelevant) ? "\u662F" : "\u5426" })), (r) => r.word));
  } else if (guide.step === "show-click") {
    if (!Array.isArray(stage.list)) return;
    sections.push(section("exposure", "\u5C55\u73B0\u6B21\u6570\u4E0E\u70B9\u51FB\u5206\u5E03", [{ code: "pv", name: "\u5C55\u73B0\u6B21\u6570" }, { code: "click", name: "\u70B9\u51FB\u8BBF\u5BA2\u6570" }, { code: "noclick", name: "\u672A\u70B9\u51FB\u8BBF\u5BA2\u6570" }], stage.chartData, (r) => r.pv));
    sections.push(section("click-words", "\u70B9\u51FB\u5173\u952E\u8BCD\u6392\u540D", [{ code: "keyword", name: "\u5173\u952E\u8BCD" }, { code: "clkRank", name: "\u70B9\u51FB\u6392\u540D" }, { code: "clkUV", name: "\u70B9\u51FB\u8BBF\u5BA2\u6570" }, { code: "delivery", name: "\u662F\u5426\u6295\u653E" }], stage.list.map((r) => ({ ...r, delivery: r.inp4p == null ? "" : Number(r.inp4p) ? "\u662F" : "\u5426" })), (r) => r.keyword));
  } else if (convert) {
    sections.push(section("conversion", "\u70B9\u51FB\u6B21\u6570\u4E0E\u6210\u4EA4\u8F6C\u5316", [{ code: "click", name: "\u641C\u7D22\u70B9\u51FB\u6B21\u6570" }, { code: "visitorNum", name: "\u8BBF\u5BA2\u6570" }, { code: "cvr", name: "\u8BBF\u5BA2\u6210\u4EA4\u8F6C\u5316\u7387\uFF08%\uFF09" }], stage.chartData, (r) => r.click));
    const leftFields = list(assists.leftFieldList).filter((f) => f.field !== "action").map((f) => ({ code: f.field, name: f.name, formater: f.format }));
    const rightFields = list(assists.rightFieldList).filter((f) => f.field !== "action").map((f) => ({ code: f.field, name: f.name, formater: f.format }));
    const selectedWord = assists.leftList[conditions4.assistIndex]?.word;
    sections.push(section("assists", "\u52A9\u653B\u8BCD\u699C\u5355", leftFields, assists.leftList, (r) => r.word));
    sections.push(section("assisted", "\u5F53\u524D\u52A9\u653B\u8BCD\u5BF9\u5E94\u7684\u88AB\u52A9\u653B\u8BCD", [{ code: "selectedWord", name: "\u6240\u9009\u52A9\u653B\u8BCD" }, ...rightFields], assists.rightList.map((r) => ({ ...r, selectedWord })), (r) => [selectedWord, r.mainOriginalWord, r.mainAdgroupTitle]));
  } else return;
  const wordFields = list(words.fieldList).map((f) => ({ code: f.field, name: f.name, formater: f.format }));
  if (!wordFields.length || !words.startTime || !words.endTime) return;
  const campaign = list(words.campaignList).find((r) => text2(r.campaignId) === text2(words.campaignId)), adgroup = list(words.adgroupList).find((r) => text2(r.adgroupId) === text2(words.adgroupId));
  result.scope = {};
  result.datasets = [{
    key: "guide",
    title: "\u89C2\u8BCD\u6307\u5357",
    period: `\u57FA\u51C6\u65E5\u671F ${guide.bizDate} \xB7 \u8FC7\u53BB${guide.dateType}\u5929`,
    conditions: conditions4,
    collection: { type: "stages", selected: guide.step },
    notes: ["\u5546\u54C1\u4FE1\u606F\u4E0E\u641C\u7D22\u3001\u5C55\u73B0\u3001\u70B9\u51FB\u8F6C\u5316\u4E09\u4E2A\u73AF\u8282\u5206\u8282\u5217\u51FA\uFF1B\u5206\u5E03\u6863\u4F4D\u6CBF\u7528\u7F51\u7AD9\u539F\u6807\u7B7E\u3002", `\u641C\u7D22\u8BCD\u8303\u56F4\uFF1A${conditions4.related ? "\u53EA\u770B\u5B9D\u8D1D\u76F8\u5173\u641C\u7D22\u8BCD" : "\u7F51\u7AD9\u63D0\u4F9B\u7684\u5168\u90E8\u641C\u7D22\u8BCD"}\u3002`, `\u52A9\u653B\u8BCD\u91C7\u7528MTA\u53E3\u5F84\uFF0C${conditions4.aimType === "cart" ? "\u6536\u85CF\u52A0\u8D2D\u52A9\u653B" : "\u6210\u4EA4\u52A9\u653B"}\uFF1B\u7F51\u7AD9\u699C\u5355\u6700\u591A50\u6761\uFF0C\u88AB\u52A9\u653B\u8BCD\u4EC5\u5BF9\u5E94\u5F53\u524D\u9009\u4E2D\u52A9\u653B\u8BCD\uFF0C\u4E0D\u4EE3\u8868\u5168\u90E8\u8BCD\u7684\u5173\u8054\u3002`, "\u6F5C\u529B\u8BCD\u53D1\u73B0\u6709\u72EC\u7ACB\u7684\u8BA1\u5212\u3001\u5355\u5143\u548C\u65E5\u671F\uFF0C\u4E0D\u80FD\u6DF7\u7528\u4E0A\u65B9\u5546\u54C1\u6761\u4EF6\u3002"],
    sections
  }, {
    key: "words",
    title: "\u6F5C\u529B\u8BCD\u660E\u7EC6",
    period: `${words.startTime} \u81F3 ${words.endTime}`,
    conditions: { campaignId: text2(words.campaignId), adgroupId: text2(words.adgroupId), start: words.startTime, end: words.endTime, fields: wordFields.map((f) => f.code) },
    notes: [`\u8BA1\u5212\uFF1A${text2(campaign?.campaignName)}\uFF08${text2(words.campaignId)}\uFF09\uFF1B\u5355\u5143\uFF1A${text2(adgroup?.adgroupTitle ?? adgroup?.adgroupName)}\uFF08${text2(words.adgroupId)}\uFF09\u3002`, "\u4FDD\u7559\u7F51\u7AD9\u63D0\u4F9B\u7684\u5019\u9009\u5173\u952E\u8BCD\u53CA\u771F\u5B9E\u8BCD\u5305\u8EAB\u4EFD\uFF1B\u6F5C\u529B\u6307\u6570\u4E0D\u662F\u6210\u4EA4\u4FDD\u8BC1\u3002"],
    sections: [section("words", "\u6F5C\u529B\u8BCD\u660E\u7EC6", [{ code: "campaignId", name: "\u8BA1\u5212ID" }, { code: "adgroupId", name: "\u5355\u5143ID" }, { code: "bidwordId", name: "\u5173\u952E\u8BCDID" }, { code: "originalWord", name: "\u5173\u952E\u8BCD" }, { code: "bidwordPkgName", name: "\u8BCD\u5305" }, ...wordFields], words.list.map((r) => ({ ...r, campaignId: words.campaignId })), (r) => [words.campaignId, r.adgroupId, r.originalWord, ...r.bidwordPkgName ? [r.bidwordPkgName] : []])]
  }];
  result.ready = true;
}

// packages/tx/wxt/scene-reports/best.ts
function readBest(h) {
  const { root, state, find, list, text: text2, format, section, result } = h;
  const base = "onebp/views/pages/report/bidword/";
  const page = root(base + "index"), bestElement = find(base + "best/index"), best = state(bestElement);
  const suggestionElement = find(base + "best/suggestion"), suggestion = state(suggestionElement);
  if (page?.tab !== "best" || !bestElement || !best || !suggestionElement || !suggestion) return;
  const codes = ["B", "E", "S", "T"], names = { B: "\u5E97\u94FA\u4E13\u6709\u8BCD", E: "\u7C7B\u76EE\u7CBE\u51C6\u8BCD", S: "\u884C\u4E1A\u70ED\u95E8\u8BCD", T: "\u8D8B\u52BF\u673A\u4F1A\u8BCD" };
  const selected = text2(suggestion.mdWordType);
  if (!codes.includes(selected)) return;
  const moduleMap = { B: [826, 823, 742], E: [832, 831, 743], S: [829, 828, 744], T: [821, 820, 745] };
  const overviewFields = ["mdWordTypeName", "marketShareGrade", "cpMarketShareGrade", "adGmv", "cpAdGmv", "fClick", "cpFClick", "roi", "cpRoi", "fCharge", "cpFCharge", "ctr", "cpCtr", "ccr", "cpCcr"];
  const overviewComp = best.cube_list, overview = overviewComp?.compExt?.list;
  if (Number(overviewComp?.moduleId) !== 772 || overviewComp?.compExt?.key !== "list" || !Array.isArray(overview) || overview.length !== 4 || overview.some((row) => overviewFields.some((field) => !Object.prototype.hasOwnProperty.call(row, field))) || new Set(overview.map((row) => text2(row.mdWordTypeName))).size !== 4) return;
  const chartFields = {
    B: ["firstSlotImpression", "cpFirstSlotImpression", "\u9996\u5751\u5C55\u73B0\u7387"],
    E: ["marketShareGradeAv", "cpMarketShareGradeAv", "\u5E02\u573A\u6E17\u900F\u7387"],
    S: ["leadNewUvRate", "cpLeadNewUvRate", "\u65E5\u5747\u6210\u4EA4\u65B0\u5BA2\u5360\u6BD4"],
    T: ["avgPvclkCost", "cpAvgPvclkCost", "\u5E73\u5747\u89E6\u8FBE\u6210\u672C"]
  };
  const [metric, peerMetric, metricName] = chartFields[selected];
  const chartCube = suggestion.cube_chart, chartGroups = chartCube?.compExt?.chartGroup, chart = Array.isArray(chartGroups) && chartGroups.length === 1 ? chartGroups[0] : null;
  const chartRows = chart?.data, chartVariables = chart?.variables;
  if (Number(chartCube?.moduleId) !== moduleMap[selected][0] || chartCube?.compExt?.key !== "chart" || !Array.isArray(chartRows) || !chartRows.length || text2(chartVariables?.field) !== metric || text2(chartVariables?.levelField) !== peerMetric || chartRows.some((row) => !row.theDate || !Object.prototype.hasOwnProperty.call(row, metric) || !Object.prototype.hasOwnProperty.call(row, peerMetric))) return;
  const keywordCodesFor = (code) => code === "B" ? ["originalWord", "firstSlotImpressionRate", "marketPenetrationRateGrade", "click", "cvr", "roi", "adPv"] : ["originalWord", "marketPenetrationRateGrade", "click", "cvr", "roi", "adPv"];
  const opportunityCodesFor = (code) => code === "T" ? ["originalWord", "hotTag", "trendIndex", "searchIndex", "competitionIndex", "marketAverageBid"] : code === "S" ? ["originalWord", "hotTag", "searchIndex", "marketClickRate", "marketClickConversionRate", "marketAverageBid"] : ["originalWord", "hotTag", "marketClickRate", "marketClickConversionRate", "marketAverageBid"];
  const keywordCodes = keywordCodesFor(selected);
  const tableViews = Array.from(suggestionElement.querySelectorAll("[mx-view]")).filter((e) => e.getAttribute("mx-view")?.split("?")[0] === base + "best/suggestion-table").map((e) => state(e)).filter(Boolean);
  const tableView = tableViews.find((value) => value.title === "\u5173\u952E\u8BCD\u4F18\u5316\u5206\u6790" && text2(value.mdWordType) === selected);
  const tableCube = suggestion.cube_table_bought, tableComp = tableCube?.compExt, keywordRows = tableComp?.list, fieldConfigs = list(tableComp?.fieldList);
  const fetchParams = tableView?.cubeParams?.fetchParams || {};
  const availableFields = fieldConfigs.filter((field) => field.type === "data").map((field) => text2(field.code));
  if (Number(tableCube?.moduleId) !== moduleMap[selected][1] || tableComp?.key !== "table_bought" || tableView?.cubeData !== tableCube || !Array.isArray(keywordRows) || !keywordCodes.every((code) => availableFields.includes(code)) || text2(fetchParams.wordType) !== selected || keywordRows.some((row) => keywordCodes.some((code) => !Object.prototype.hasOwnProperty.call(row, code)))) return;
  const opportunityCodes = opportunityCodesFor(selected);
  const opportunityView = tableViews.find((value) => value.title === "\u76F8\u5173\u8BCD\u673A\u4F1A\u53D1\u73B0" && text2(value.mdWordType) === selected);
  const opportunityCube = suggestion.cube_table_un_bought, opportunityComp = opportunityCube?.compExt, opportunityRows = opportunityComp?.list, opportunityFieldConfigs = list(opportunityComp?.fieldList);
  const opportunityFetchParams = opportunityView?.cubeParams?.fetchParams || {};
  const opportunityAvailableFields = opportunityFieldConfigs.filter((field) => field.type === "data" || field.type === "view" && text2(field.code) === "hotTag").map((field) => text2(field.code));
  if (Number(opportunityCube?.moduleId) !== moduleMap[selected][2] || opportunityComp?.key !== "table_un_bought" || opportunityView?.cubeData !== opportunityCube || !Array.isArray(opportunityRows) || !opportunityCodes.every((code) => opportunityAvailableFields.includes(code)) || text2(opportunityFetchParams.wordType) !== selected || opportunityRows.some((row) => opportunityCodes.some((code) => !Object.prototype.hasOwnProperty.call(row, code)))) return;
  if (text2(opportunityFetchParams.startTime) !== text2(fetchParams.startTime) || text2(opportunityFetchParams.endTime) !== text2(fetchParams.endTime) || text2(opportunityFetchParams.categoryId) !== text2(fetchParams.categoryId)) return;
  if (suggestionElement.querySelector('[mx-view^="magix-ports/gallery/mx-pagination/index"]')) return;
  const start = text2(fetchParams.startTime ?? best.startTime ?? suggestion.startTime);
  const end = text2(fetchParams.endTime ?? best.endTime ?? suggestion.endTime);
  const baseTime = text2(best.baseTime ?? suggestion.baseTime ?? fetchParams.baseTime ?? end);
  const dateType = text2(fetchParams.dateType ?? best.dateType ?? suggestion.dateType);
  const categoryId = text2(fetchParams.categoryId ?? best.categoryId ?? suggestion.categoryId);
  if (!start || !end || !baseTime || !dateType) return;
  const selectedCategory = list(best.categoryList).find((item) => text2(item?.value) === categoryId);
  const category = categoryId ? [text2(selectedCategory?.pText), text2(selectedCategory?.text)].filter(Boolean).join("/") : "\u5168\u90E8\u7C7B\u76EE";
  if (categoryId && !category) return;
  const keywordDefinitions = {
    originalWord: ["\u5173\u952E\u8BCD", ""],
    firstSlotImpressionRate: ["\u9996\u5751\u5C55\u73B0\u7387", "formatPer"],
    marketPenetrationRateGrade: ["\u5E02\u573A\u6E17\u900F\u7387", ""],
    click: ["\u70B9\u51FB\u91CF", ""],
    cvr: ["\u70B9\u51FB\u8F6C\u5316\u7387", "formatPer"],
    roi: ["\u6295\u5165\u4EA7\u51FA\u6BD4", "formatFloat"],
    adPv: ["\u5C55\u73B0\u91CF", ""]
  };
  const keywordFieldsFor = (code) => keywordCodesFor(code).map((field) => ({ code: field, name: keywordDefinitions[field][0], formater: keywordDefinitions[field][1] }));
  const keywordFields = keywordFieldsFor(selected);
  const opportunityDefinitions = {
    originalWord: ["\u5173\u952E\u8BCD", ""],
    recommendReason: ["\u63A8\u8350\u7406\u7531", ""],
    trendIndex: ["\u98D9\u5347\u5EA6", "formatPer"],
    searchIndexDisplay: ["\u641C\u7D22\u6307\u6570", ""],
    competitionIndexDisplay: ["\u7ADE\u4E89\u6307\u6570", ""],
    marketClickRate: ["\u5E02\u573A\u70B9\u51FB\u7387", "formatPer"],
    marketClickConversionRate: ["\u5E02\u573A\u70B9\u51FB\u8F6C\u5316\u7387", "formatPer"],
    marketAverageBid: ["\u5E02\u573A\u5E73\u5747\u51FA\u4EF7", "formatMoney"]
  };
  const opportunityFieldsFor = (code) => opportunityCodesFor(code).map((field) => {
    const outputCode = field === "hotTag" ? "recommendReason" : field === "searchIndex" ? "searchIndexDisplay" : field === "competitionIndex" ? "competitionIndexDisplay" : field;
    return { code: outputCode, name: opportunityDefinitions[outputCode][0], formater: opportunityDefinitions[outputCode][1] };
  });
  const reasonNames = { "\u8282\u4FC3": "\u8282\u4FC3\u70ED\u641C", "\u5347\u8231": "\u5347\u8231\u8BCD", "\u8D8B\u52BF": "\u884C\u4E1A\u8D8B\u52BF" };
  const integerText = (value) => {
    if (value == null || value === "") return "";
    const number = Number(value);
    return Number.isFinite(number) ? String(Math.round(number)) : text2(value);
  };
  const opportunityOutputRows = opportunityRows.map((row) => ({ ...row, recommendReason: reasonNames[text2(row.hotTag)] ?? text2(row.hotTag), searchIndexDisplay: integerText(row.searchIndex), competitionIndexDisplay: integerText(row.competitionIndex) }));
  const chartConfigs = chartVariables?.fieldsConfig || {};
  const chartFormat = (code) => text2(chartConfigs[code]?.format ?? chartConfigs[code]?.formater);
  const precise = (value, pattern) => {
    if (value == null || value === "" || ["-", "--", "\u2014", "\u2013"].includes(String(value))) return "";
    const number = Number(value);
    if (!Number.isFinite(number)) return text2(value);
    if (!pattern) return text2(value);
    const unit = pattern.includes("\u2030") ? "\u2030" : pattern.includes("%") || pattern === "formatPer" ? "%" : "";
    if (pattern === "formatMoney" || pattern === "formatFloat") return format(value, pattern);
    const decimals = pattern.match(/0\.(0+)/)?.[1].length ?? (unit ? 2 : 0);
    const scale = unit === "%" ? 100 : unit === "\u2030" ? 1e3 : 1;
    return (number * scale).toFixed(decimals) + unit;
  };
  const trendRows = chartRows.map((row) => ({ thedate: row.theDate, current: precise(row[metric], chartFormat(metric)), peer: precise(row[peerMetric], chartFormat(peerMetric) || chartFormat(metric)) }));
  if (new Set(trendRows.map((row) => text2(row.thedate))).size !== trendRows.length) return;
  if (keywordRows.some((row) => !text2(row.originalWord)) || new Set(keywordRows.map((row) => text2(row.originalWord))).size !== keywordRows.length) return;
  if (opportunityRows.some((row) => !text2(row.originalWord)) || new Set(opportunityRows.map((row) => text2(row.originalWord))).size !== opportunityRows.length) return;
  const commonFields = [
    { code: "mdWordTypeName", name: "\u8BCD\u7C7B\u578B" },
    { code: "marketShareGrade", name: "\u5E02\u573A\u6E17\u900F\u7387\uFF08\u672C\u5E97\uFF09" },
    { code: "cpMarketShareGrade", name: "\u5E02\u573A\u6E17\u900F\u7387\uFF08\u540C\u884C\u540C\u5C42\u524D10\uFF09" },
    { code: "adGmv", name: "\u5F15\u5BFCGMV\u5360\u6BD4\uFF08\u672C\u5E97\uFF09", formater: "formatPer" },
    { code: "cpAdGmv", name: "\u5F15\u5BFCGMV\u5360\u6BD4\uFF08\u540C\u884C\u540C\u5C42\u524D10\uFF09", formater: "formatPer" },
    { code: "fClick", name: "\u70B9\u51FB\u91CF\uFF08\u672C\u5E97\uFF09" },
    { code: "cpFClick", name: "\u70B9\u51FB\u91CF\uFF08\u540C\u884C\u540C\u5C42\u524D10\uFF09" },
    { code: "roi", name: "\u6295\u5165\u4EA7\u51FA\u6BD4\uFF08\u672C\u5E97\uFF09", formater: "formatFloat" },
    { code: "cpRoi", name: "\u6295\u5165\u4EA7\u51FA\u6BD4\uFF08\u540C\u884C\u540C\u5C42\u524D10\uFF09", formater: "formatFloat" },
    { code: "fCharge", name: "\u82B1\u8D39\uFF08\u672C\u5E97\uFF09", formater: "formatMoney" },
    { code: "cpFCharge", name: "\u82B1\u8D39\uFF08\u540C\u884C\u540C\u5C42\u524D10\uFF09", formater: "formatMoney" },
    { code: "ctr", name: "\u70B9\u51FB\u7387\uFF08\u672C\u5E97\uFF09", formater: "formatPer" },
    { code: "cpCtr", name: "\u70B9\u51FB\u7387\uFF08\u540C\u884C\u540C\u5C42\u524D10\uFF09", formater: "formatPer" },
    { code: "ccr", name: "\u70B9\u51FB\u8F6C\u5316\u7387\uFF08\u672C\u5E97\uFF09", formater: "formatPer" },
    { code: "cpCcr", name: "\u70B9\u51FB\u8F6C\u5316\u7387\uFF08\u540C\u884C\u540C\u5C42\u524D10\uFF09", formater: "formatPer" }
  ];
  const conditions4 = { categoryId, category, start, end, baseTime, dateType };
  const period9 = `${start} \u81F3 ${end}`;
  const trendColumnsFor = (code) => [{ code: "thedate", name: "\u65E5\u671F" }, { code: "current", name: `${chartFields[code][2]}\uFF08\u672C\u5E97\uFF09` }, { code: "peer", name: `${chartFields[code][2]}\uFF08\u540C\u884C\u540C\u5C42\u524D10\uFF09` }];
  result.scope = { categoryId, baseTime, dateType };
  result.datasets = [{
    key: "overview",
    title: "BEST\u8BCD\u7C7B\u6548\u679C\u603B\u89C8",
    period: period9,
    conditions: conditions4,
    notes: [`\u7C7B\u76EE\uFF1A${category}\uFF1B\u57FA\u51C6\u65E5\u671F ${baseTime}\uFF1B\u7EDF\u8BA1\u5468\u671F\u8FC7\u53BB${dateType}\u5929\u3002`, "\u6BCF\u9879\u6307\u6807\u5206\u522B\u4FDD\u7559\u672C\u5E97\u503C\u4E0E\u540C\u884C\u540C\u5C42\u524D10\u503C\u3002"],
    sections: [section("overview", "BEST\u8BCD\u7C7B\u6548\u679C\u603B\u89C8", commonFields, overview, (row) => row.mdWordTypeName)]
  }, ...codes.map((code) => ({
    key: `word-${code}`,
    title: names[code],
    period: period9,
    conditions: { ...conditions4, wordType: code },
    notes: [`\u7C7B\u76EE\uFF1A${category}\uFF1B\u57FA\u51C6\u65E5\u671F ${baseTime}\uFF1B\u7EDF\u8BA1\u5468\u671F\u8FC7\u53BB${dateType}\u5929\u3002`, "\u8D8B\u52BF\u4FDD\u7559\u672C\u5E97\u4E0E\u540C\u884C\u540C\u5C42\u524D10\u5E8F\u5217\uFF1B\u5173\u952E\u8BCD\u4F18\u5316\u5206\u6790\u548C\u76F8\u5173\u8BCD\u673A\u4F1A\u53D1\u73B0\u5747\u4E3A\u7F51\u7AD9\u5F53\u524D\u63D0\u4F9B\u7684\u5217\u8868\u3002"],
    collection: { type: "word-tabs", tabs: codes, selected, target: code, loaded: code === selected },
    sections: code === selected ? [section("trend", "\u8D8B\u52BF\u6570\u636E", trendColumnsFor(code), trendRows, (row) => row.thedate), section("keywords", "\u5173\u952E\u8BCD\u4F18\u5316\u5206\u6790", keywordFields, keywordRows, (row) => row.originalWord), section("opportunities", "\u76F8\u5173\u8BCD\u673A\u4F1A\u53D1\u73B0", opportunityFieldsFor(code), opportunityOutputRows, (row) => row.originalWord)] : [section("trend", "\u8D8B\u52BF\u6570\u636E", trendColumnsFor(code), [], (row) => row.thedate), section("keywords", "\u5173\u952E\u8BCD\u4F18\u5316\u5206\u6790", keywordFieldsFor(code), [], (row) => row.originalWord), section("opportunities", "\u76F8\u5173\u8BCD\u673A\u4F1A\u53D1\u73B0", opportunityFieldsFor(code), [], (row) => row.originalWord)]
  }))];
  result.ready = true;
}

// packages/tx/wxt/scene-reports/intention.ts
function readIntention(h) {
  const { root, state, find, list, text: text2, format, section, result } = h;
  const base = "onebp/views/pages/report/bidword/";
  const page = root(base + "index");
  const trackingElement = find(base + "crowd-tracking/index");
  const tracking = state(trackingElement);
  if (page?.tab !== "crowd" || !trackingElement || !tracking || !["on", "off"].includes(text2(tracking.tab))) return;
  const selected = text2(tracking.tab) === "on" ? "effect" : "opportunities";
  result.scope = { trackingTab: text2(tracking.tab) };
  result.tracking = { selected };
  if (selected === "opportunities") {
    const campaignElement = find(base + "crowd-tracking/campaign-list", trackingElement);
    const campaign2 = state(campaignElement);
    if (!campaignElement || !campaign2 || !Array.isArray(campaign2.list) || !Array.isArray(campaign2.fieldList)) return;
    if (campaignElement.querySelector('[mx-view^="magix-ports/gallery/mx-pagination/index"]')) return;
    const required = ["jzrd", "pvChangeRatio", "clickChangeRatio", "ppcChangeRatio"];
    const available = campaign2.fieldList.map((field) => text2(field.field));
    if (!required.every((code) => available.includes(code)) || campaign2.list.some((row) => !row.campaignId || !text2(row.campaignName) || required.some((code) => !Object.prototype.hasOwnProperty.call(row, code)))) return;
    if (new Set(campaign2.list.map((row) => text2(row.campaignId))).size !== campaign2.list.length) return;
    const rows = campaign2.list.map((row) => ({ ...row, heat: row.jzrd == null ? "" : text2(row.jzrd) }));
    result.datasets = [{
      key: "opportunities",
      title: "\u8FFD\u6295\u8BA1\u5212\u53D1\u73B0",
      period: "\u5F53\u524D\u5E97\u94FA\u63A8\u8350",
      conditions: { tab: "off" },
      notes: ["\u7F51\u7AD9\u5F53\u524D\u63A8\u8350\u7684\u8FFD\u6295\u673A\u4F1A\u8BA1\u5212\uFF1B\u9884\u4F30\u6DA8\u5E45\u662F\u673A\u4F1A\u5224\u65AD\uFF0C\u4E0D\u662F\u5B9E\u9645\u6295\u653E\u7ED3\u679C\u3002", "\u641C\u7D22\u6D41\u7ADE\u4E89\u70ED\u5EA6\u4FDD\u7559\u7F51\u7AD9\u63D0\u4F9B\u76841\u81F35\u7EA7\u6570\u503C\u3002"],
      sections: [section("campaigns", "\u8FFD\u6295\u8BA1\u5212\u53D1\u73B0", [
        { code: "campaignId", name: "\u8BA1\u5212ID" },
        { code: "campaignName", name: "\u8BA1\u5212\u540D\u79F0" },
        { code: "heat", name: "\u641C\u7D22\u6D41\u7ADE\u4E89\u70ED\u5EA6\uFF081-5\u7EA7\uFF09" },
        { code: "pvChangeRatio", name: "\u9884\u4F30\u5C55\u73B0\u91CF\u589E\u957F\u5E45\u5EA6" },
        { code: "clickChangeRatio", name: "\u9884\u4F30\u70B9\u51FB\u91CF\u589E\u957F\u5E45\u5EA6" },
        { code: "ppcChangeRatio", name: "\u9884\u4F30\u5E73\u5747\u70B9\u51FB\u82B1\u8D39\u964D\u5E45" }
      ], rows, (row) => row.campaignId)]
    }];
    result.ready = true;
    return;
  }
  const filterState = state(find(base + "crowd-tracking/filter", trackingElement));
  const reportState = state(find(base + "crowd-tracking/report", trackingElement));
  const flowState = state(find(base + "crowd-tracking/crowd-flow", trackingElement));
  const wordElement = find(base + "crowd-tracking/good-bidword", trackingElement);
  const wordState = state(wordElement);
  const itemElement = find(base + "crowd-tracking/good-items", trackingElement);
  const itemState = state(itemElement);
  if (!filterState || !reportState || !flowState || !wordElement || !wordState || !itemElement || !itemState) return;
  if (wordElement.querySelector('[mx-view^="magix-ports/gallery/mx-pagination/index"]') || itemElement.querySelector('[mx-view^="magix-ports/gallery/mx-pagination/index"]')) return;
  const campaignId = text2(filterState.campaignId);
  const campaign = list(filterState.campaignList).find((item) => text2(item.campaignId) === campaignId);
  const adgroupId = text2(filterState.adgroupId);
  const adgroup = adgroupId ? list(filterState.adgroupList).find((item) => text2(item.adgroupId ?? item.id) === adgroupId) : null;
  const start = text2(filterState.startTime), end = text2(filterState.endTime), dateType = text2(filterState.dateType), channelType = text2(filterState.channelType);
  if (!campaignId || !text2(campaign?.campaignName) || !start || !end || !dateType || !channelType || adgroupId && !adgroup) return;
  const components = (action) => Object.values(action?.properties?.data?.compList || {});
  const reportCube = components(reportState.cubeAction).find((component) => Number(component.moduleId) === 15 && component.viewPath === "cross-site/views/pages/cube/component/report/field");
  const report = reportCube?.compExt;
  const metricCodes = ["adPv", "charge", "colCartNum", "click", "ecpc", "roi"];
  const metricFields = list(report?.fields).filter((field) => metricCodes.includes(text2(field.code)));
  const currentDaily = report?.list, comparisonDaily = report?.vsList, currentTotal = report?.sum, comparisonTotal = report?.vsSum;
  if (!report || metricFields.length !== metricCodes.length || !Array.isArray(currentDaily) || !Array.isArray(comparisonDaily) || !Array.isArray(currentTotal) || currentTotal.length !== 1 || !Array.isArray(comparisonTotal) || comparisonTotal.length !== 1) return;
  if (metricCodes.some((code) => !metricFields.some((field) => text2(field.code) === code)) || [...currentDaily, ...comparisonDaily, currentTotal[0], comparisonTotal[0]].some((row) => metricCodes.some((code) => !Object.prototype.hasOwnProperty.call(row, code)))) return;
  if (text2(reportState.campaignId) !== campaignId || text2(reportState.adgroupId) !== adgroupId || text2(reportState.startTime) !== start || text2(reportState.endTime) !== end || text2(reportState.dateType) !== dateType || text2(reportState.channelType) !== channelType) return;
  const currentDates = currentDaily.map((row) => text2(row.thedate)), comparisonDates = comparisonDaily.map((row) => text2(row.thedate));
  if (currentDates.some((date2) => !date2) || comparisonDates.some((date2) => !date2) || new Set(currentDates).size !== currentDates.length || new Set(comparisonDates).size !== comparisonDates.length) return;
  const reportFormat = (field) => text2(field?.properties?.formater);
  const metricName = (field) => `${text2(field.name)}${text2(field?.properties?.unit) ? `\uFF08${text2(field.properties.unit)}\uFF09` : ""}`;
  const compare = (current2, baseValue) => {
    if (current2 == null || current2 === "" || baseValue == null || baseValue === "" || Number(baseValue) === 0) return "";
    const value = (Number(current2) / Number(baseValue) - 1) * 100;
    if (!Number.isFinite(value)) return "";
    const output = Math.trunc(value);
    return `${output > 0 ? "+" : ""}${output}%`;
  };
  const summaryRows = metricFields.map((field) => {
    const code = text2(field.code), fieldFormat = reportFormat(field);
    return { code, metric: metricName(field), current: format(currentTotal[0][code], fieldFormat), comparison: format(comparisonTotal[0][code], fieldFormat), change: compare(currentTotal[0][code], comparisonTotal[0][code]) };
  });
  const byDate = (rows) => new Map(rows.map((row) => [text2(row.thedate), row]));
  const currentByDate = byDate(currentDaily), comparisonByDate = byDate(comparisonDaily);
  const dates = [.../* @__PURE__ */ new Set([...currentDates, ...comparisonDates])].sort();
  const trendFields = [{ code: "date", name: "\u65E5\u671F" }];
  for (const field of metricFields) {
    trendFields.push({ code: `current_${text2(field.code)}`, name: `${metricName(field)}\uFF08\u8FFD\u6295\uFF09` });
    trendFields.push({ code: `comparison_${text2(field.code)}`, name: `${metricName(field)}\uFF08\u975E\u8FFD\u6295\uFF09` });
  }
  const trendRows = dates.map((date2) => {
    const row = { date: date2 };
    for (const field of metricFields) {
      const code = text2(field.code), fieldFormat = reportFormat(field);
      row[`current_${code}`] = format(currentByDate.get(date2)?.[code], fieldFormat);
      row[`comparison_${code}`] = format(comparisonByDate.get(date2)?.[code], fieldFormat);
    }
    return row;
  });
  const flows = flowState.flows;
  const flowCube = components(flowState.flowAction).find((component) => component.viewPath === "cross-site/views/pages/cube/component/crowd/flow/index")?.compExt;
  const detailCube = components(flowState.stageAction).find((component) => component.viewPath === "cross-site/views/pages/cube/component/crowd/flow/detail")?.compExt;
  if (!Array.isArray(flows) || !Array.isArray(flowCube?.flows) || !Array.isArray(detailCube?.list) || JSON.stringify(flows) !== JSON.stringify(flowCube.flows)) return;
  if (text2(flowState.campaignId) !== campaignId || text2(flowState.adgroupId) !== adgroupId || text2(flowState.startTime) !== start || text2(flowState.endTime) !== end || text2(flowState.dateType) !== dateType || text2(flowState.channelType) !== channelType) return;
  const stripMarkup = (value) => text2(String(value ?? "").replace(/<[^>]*>/g, ""));
  const flowRows = flows.map((row, index) => ({ order: index + 1, name: row.name, title: row.title, value: row.num, description: stripMarkup(row.desc?.content) }));
  const detailRows = detailCube.list.map((row) => ({ name: row.name, value: stripMarkup(row.desc) }));
  if (!Array.isArray(wordState.list) || !Array.isArray(wordState.fieldList) || !Array.isArray(itemState.list) || !Array.isArray(itemState.fieldList)) return;
  if ([wordState, itemState].some((value) => text2(value.campaignId) !== campaignId || text2(value.adgroupId) !== adgroupId || text2(value.startTime) !== start || text2(value.endTime) !== end || text2(value.dateType) !== dateType || text2(value.channelType) !== channelType)) return;
  const wordFields = list(wordState.fieldList).map((field) => ({ code: text2(field.field), name: text2(field.name), formater: text2(field.format) }));
  const itemFields = list(itemState.fieldList).map((field) => ({ code: text2(field.field), name: text2(field.name), formater: text2(field.format) }));
  const requiredWordFields = ["adPv", "click", "alipayInshopNum", "ecpc"], requiredItemFields = ["jzrd", "pvChangeRatio", "clickChangeRatio", "ppcChangeRatio"];
  if (!requiredWordFields.every((code) => wordFields.some((field) => field.code === code)) || !requiredItemFields.every((code) => itemFields.some((field) => field.code === code))) return;
  if (wordState.list.some((row) => !text2(row.originalWord) || requiredWordFields.some((code) => !Object.prototype.hasOwnProperty.call(row, code))) || new Set(wordState.list.map((row) => text2(row.originalWord))).size !== wordState.list.length) return;
  if (itemState.list.some((row) => !row.itemId || !text2(row.title) || requiredItemFields.some((code) => !Object.prototype.hasOwnProperty.call(row, code))) || new Set(itemState.list.map((row) => text2(row.itemId))).size !== itemState.list.length) return;
  const itemRows = itemState.list.map((row) => ({ ...row, heat: row.jzrd == null ? "" : text2(row.jzrd) }));
  const detail = tracking.detail;
  if (![detail?.totalCount, detail?.enableCount, detail?.enableRatio].every((value) => value != null && Number.isFinite(Number(value)))) return;
  const campaignName = text2(campaign.campaignName), adgroupName = adgroupId ? text2(adgroup?.adgroupName ?? adgroup?.adgroupTitle ?? adgroup?.name) : "\u5168\u90E8\u5355\u5143";
  const conditions4 = { tab: "on", start, end, dateType, channelType, campaignId, campaignName, adgroupId, adgroupName };
  const commonNotes = [`\u57FA\u51C6\u65E5\u671F ${end}\uFF1B\u7EDF\u8BA1\u5468\u671F\u8FC7\u53BB${dateType}\u5929\u3002`, `\u8BA1\u5212\uFF1A${campaignName}\uFF08${campaignId}\uFF09\uFF1B\u5355\u5143\uFF1A${adgroupName}${adgroupId ? `\uFF08${adgroupId}\uFF09` : ""}\u3002`];
  result.datasets = [{
    key: "effect",
    title: "\u8FFD\u6295\u6548\u679C\u5206\u6790",
    period: `${start} \u81F3 ${end}`,
    conditions: conditions4,
    notes: [...commonNotes, "\u6548\u679C\u900F\u89C6\u540C\u65F6\u4FDD\u7559\u8FFD\u6295\u4E0E\u975E\u8FFD\u6295\u7684\u6743\u5A01\u6C47\u603B\u548C\u9010\u65E5\u6570\u636E\u3002"],
    sections: [
      section("enablement", "\u8FFD\u6295\u5F00\u542F\u6982\u51B5", [{ code: "total", name: "\u5728\u6295\u8BA1\u5212\u6570" }, { code: "enabled", name: "\u5DF2\u5F00\u542F\u8FFD\u6295\u8BA1\u5212\u6570" }, { code: "ratio", name: "\u8FFD\u6295\u5F00\u542F\u7387" }], [{ id: "all", total: detail.totalCount, enabled: detail.enableCount, ratio: format(detail.enableRatio, "formatPer") }], (row) => row.id),
      section("summary", "\u6548\u679C\u900F\u89C6\u6C47\u603B", [{ code: "metric", name: "\u6307\u6807" }, { code: "current", name: "\u8FFD\u6295" }, { code: "comparison", name: "\u975E\u8FFD\u6295" }, { code: "change", name: "\u5BF9\u6BD4\u975E\u8FFD\u6295" }], summaryRows, (row) => row.code),
      section("trend", "\u6548\u679C\u900F\u89C6\u8D8B\u52BF", trendFields, trendRows, (row) => row.date),
      section("flow", "\u4EBA\u7FA4\u6D41\u8F6C\u8BE6\u60C5", [{ code: "order", name: "\u9636\u6BB5" }, { code: "name", name: "\u4EBA\u7FA4" }, { code: "title", name: "\u6307\u6807" }, { code: "value", name: "\u4EBA\u6570" }, { code: "description", name: "\u8865\u5145\u8BF4\u660E" }], flowRows, (row) => row.order),
      section("characteristics", "\u6F5C\u5728\u8F6C\u5316\u4EBA\u7FA4\u7279\u5F81", [{ code: "name", name: "\u6307\u6807" }, { code: "value", name: "\u6570\u503C" }], detailRows, (row) => row.name)
    ]
  }, {
    key: "good-words",
    title: "\u597D\u8BCD\u53D1\u73B0",
    period: `${start} \u81F3 ${end}`,
    conditions: conditions4,
    notes: [...commonNotes, "\u8DE8\u6295\u653E\u6548\u679C\u8F83\u597D\u7684\u5173\u952E\u8BCD\u63A8\u8350\uFF1B\u9875\u9762\u64CD\u4F5C\u4E0D\u5C5E\u4E8E\u5BFC\u51FA\u6570\u636E\u3002"],
    sections: [section("words", "\u597D\u8BCD\u53D1\u73B0", [{ code: "originalWord", name: "\u5173\u952E\u8BCD" }, ...wordFields], wordState.list, (row) => row.originalWord)]
  }, {
    key: "good-items",
    title: "\u597D\u8D27\u53D1\u73B0",
    period: `${start} \u81F3 ${end}`,
    conditions: conditions4,
    notes: [...commonNotes, "\u9884\u4F30\u63A8\u8350\u4E0D\u7B49\u540C\u4E8E\u5B9E\u9645\u6295\u653E\u7ED3\u679C\uFF1B\u9875\u9762\u64CD\u4F5C\u4E0D\u5C5E\u4E8E\u5BFC\u51FA\u6570\u636E\u3002", "\u641C\u7D22\u6D41\u7ADE\u4E89\u70ED\u5EA6\u4FDD\u7559\u7F51\u7AD9\u63D0\u4F9B\u76841\u81F35\u7EA7\u6570\u503C\u3002"],
    sections: [section("items", "\u597D\u8D27\u53D1\u73B0", [{ code: "itemId", name: "\u5B9D\u8D1DID" }, { code: "title", name: "\u5B9D\u8D1D\u540D\u79F0" }, { code: "heat", name: "\u641C\u7D22\u6D41\u7ADE\u4E89\u70ED\u5EA6\uFF081-5\u7EA7\uFF09" }, ...itemFields.filter((field) => field.code !== "jzrd")], itemRows, (row) => row.itemId)]
  }];
  result.ready = true;
}

// packages/tx/wxt/scene-reports/industry-opportunity.ts
function readIndustryOpportunity(h) {
  const { find, state, root, result, text: text2, copy } = h;
  const base = "onebp/views/pages/insight/search/industry-analysis/";
  if (!root(base + "index")) return;
  const parentEl = find(base + "index-new"), parent = state(parentEl);
  const el = find(base + "new-business-opportunity"), s = state(el), p = s?.params;
  if (!parentEl || !el || parent?.selectedTab !== "new-business-opportunity" || !p) return;
  const keys = ["cateLevel1Id", "cateLevel2Id", "dateType"];
  if (keys.some((k) => !text2(p[k]) || text2(p[k]) !== text2(parent.componentParams?.[k]))) return;
  if (text2(p.cateLevel1Id) !== text2(parent.selected1Id) || text2(p.cateLevel2Id) !== text2(parent.selected2Id) || text2(p.dateType) !== text2(parent.selectedTimeTab)) return;
  const days = Number(p.dateType);
  if (![7, 15, 30].includes(days)) return;
  const dropdowns = Array.from(parentEl.querySelectorAll("[mx-view]")).filter((e) => e.getAttribute("mx-view")?.split("?")[0] === "cross-site/views/pages/cube/component/gallery/dropdown/index").map((e) => state(e));
  const name = (level) => {
    const key = `cateLevel${level}Id`, label = `cateLevel${level}Name`;
    const matches10 = dropdowns.filter((d) => d?.valueKey === key);
    if (matches10.length !== 1 || text2(matches10[0].selected) !== text2(p[key])) throw Error("FILTER_NOT_READY");
    const value = text2(matches10[0].list?.find((r) => text2(r[key]) === text2(p[key]))?.[label]);
    if (!value || value !== text2(p[label])) throw Error("CATEGORY_NAME_MISSING");
    return value;
  };
  const firstName = name(1), secondName = name(2);
  const cube = state(find("cross-site/views/pages/cube/index", el));
  if (Number(cube?.moduleId) !== 1528 || JSON.stringify(copy(cube.cubeAction)) !== JSON.stringify(copy(s.cubeAction))) return;
  const sourceGroups = [];
  const walk = (nodes) => {
    if (!Array.isArray(nodes)) throw Error("LAYOUT_NOT_READY");
    for (const node of nodes) {
      if (node.viewPath === "cross-site/views/pages/cube/component/chart/chart-selection") {
        for (const g of node.compExt?.chartGroup ?? []) if (Array.isArray(g.data) && typeof g.variables === "object") sourceGroups.push(g);
      }
      for (const c of node.compExt?.columns ?? []) if (c.compList) walk(c.compList);
    }
  };
  walk(cube.componentList);
  const charts = Array.from(el.querySelectorAll("[mx-view]")).filter((e) => e.getAttribute("mx-view")?.split("?")[0] === "cross-site/views/pages/cube/component/chart/chart-selection");
  if (!charts.length) return;
  const groups = charts.flatMap((chartEl) => {
    const chart = state(chartEl), gs = chart?.chartGroup;
    if (Number(chart?._moduleId) !== 1528 || !Array.isArray(gs) || gs.length !== 1) throw Error("CHART_NOT_READY");
    const g = gs[0];
    if (!Array.isArray(g.data) || !sourceGroups.some((x) => JSON.stringify(copy(x)) === JSON.stringify(copy(g)))) throw Error("STALE_CHART");
    const viewEl = find("cross-site/chartpark/chart-view/index", chartEl);
    const v = Object.values(viewEl?.vframe ?? {}).find((x) => typeof x?.updater?.get === "function");
    if (!v || JSON.stringify(copy(v.extra?.data)) !== JSON.stringify(copy(g.data)) || JSON.stringify(copy(v.extra?.variables)) !== JSON.stringify(copy(g.variables))) throw Error("UNBOUND_CHART");
    return [g];
  });
  if (groups.length !== sourceGroups.length) return;
  const finite = (v, optional = false) => {
    if (v == null || v === "") {
      if (optional) return "";
      throw Error("MISSING_METRIC");
    }
    if (!["number", "string"].includes(typeof v) || !Number.isFinite(Number(v))) throw Error("INVALID_METRIC");
    return String(v);
  };
  const fixed2 = (v, digits) => {
    if (v == null || v === "") return "";
    const formatted = Number(finite(v)).toFixed(digits);
    return Number(formatted) === 0 ? 0 .toFixed(digits) : formatted;
  };
  const pct2 = (v, scale = 100) => v == null || v === "" ? "" : `${fixed2(Number(finite(v)) * scale, 2)}%`;
  const rowId = (...v) => {
    if (v.some((x) => !text2(x))) throw Error("MISSING_ID");
    return JSON.stringify(v.map(text2));
  };
  const common = { categoryId: text2(p.cateLevel1Id), days };
  const detail = { ...common, subcategoryId: text2(p.cateLevel2Id) };
  const period9 = `\u8FD1${days}\u5929\uFF08\u7F51\u7AD9\u672A\u63D0\u4F9B\u8D77\u6B62\u65E5\u671F\uFF09`;
  result.scope = detail;
  result.filterLabels = [`\u4E00\u7EA7\u7C7B\u76EE\uFF1A${firstName}`, `\u4E8C\u7EA7\u7C7B\u76EE\uFF1A${secondName}`, `\u7EDF\u8BA1\u5468\u671F\uFF1A${days}\u5929\uFF08\u7F51\u7AD9\u672A\u63D0\u4F9B\u8D77\u6B62\u65E5\u671F\uFF09`, "\u54C1\u7C7B\u8D8B\u52BF\u6309\u4E00\u7EA7\u7C7B\u76EE\uFF1B\u5176\u4F59\u6570\u636E\u6309\u4E8C\u7EA7\u7C7B\u76EE\u3002"];
  const notes = [`\u7EDF\u8BA1\u5468\u671F\uFF1A${days}\u5929\uFF1B\u7F51\u7AD9\u672A\u63D0\u4F9B\u7EDF\u8BA1\u8D77\u6B62\u65E5\u671F\u6216\u66F4\u65B0\u65F6\u95F4\uFF0C\u4E0D\u6309\u4E0B\u8F7D\u65E5\u671F\u5012\u63A8\u3002`, "\u6587\u4EF6\u4E3A\u5F53\u524D\u5DF2\u52A0\u8F7D\u6570\u636E\u7684\u4FDD\u5B58\u5FEB\u7167\uFF1B\u540C\u6761\u4EF6\u6062\u590D\u539F\u6587\u4EF6\uFF0C\u9700\u8981\u66F4\u65B0\u65F6\u5220\u9664\u5BF9\u5E94\u6587\u4EF6\u540E\u91CD\u65B0\u4E0B\u8F7D\u3002", "\u4FDD\u7559\u5B8C\u6574\u540D\u79F0\u548C\u5DF2\u8FD4\u56DE\u8BB0\u5F55\uFF0C\u7F3A\u503C\u7559\u7A7A\uFF0C0\u4FDD\u7559\uFF1B\u4E0D\u63A8\u7B97\u603B\u8BA1\uFF0C\u4E0D\u628A\u7C7B\u76EE\u6570\u636E\u5F53\u6210\u672C\u5E97\u6295\u653E\u6548\u679C\u3002"];
  const sectionLists = { category: [], consumer: [], tracks: [], attributes: [] };
  const titles4 = { category: "\u54C1\u7C7B\u8D8B\u52BF", consumer: "\u6D88\u8D39\u8005\u8D8B\u52BF", tracks: "\u8D8B\u52BF\u8D5B\u9053", attributes: "\u884C\u4E1A\u65B0\u89C6\u89D2" };
  const seen = /* @__PURE__ */ new Set(), consumerData = /* @__PURE__ */ new Map();
  for (const g of groups) {
    const v = g.variables, rows = g.data, chartId = String(g.chartId);
    if (chartId === "23") {
      const title2 = text2(v.title);
      if (!["\u6027\u522B", "\u8D2D\u4E70\u529B", "\u5E74\u9F84", "\u57CE\u5E02\u7EA7\u522B"].includes(title2) || v.field !== "tagValue" || consumerData.has(title2)) throw Error("UNKNOWN_CONSUMER");
      consumerData.set(title2, rows);
      sectionLists.consumer.push({ key: title2, title: title2, columns: ["\u4EBA\u7FA4\u7EF4\u5EA6", "\u4EBA\u7FA4\u5206\u7EC4", "\u4EBA\u6570\u5360\u6BD4", "\u6210\u4EA4\u4EBA\u6570", "\u6210\u4EA4\u91D1\u989D", "\u7C7B\u76EE\u5BA2\u5355\u4EF7\uFF08\u5143\uFF09", "GMV\u5360\u6BD4"], rows: rows.map((r) => ({ id: rowId(r.tagId, r.tagName), cells: [title2, text2(r.tagName), pct2(r.tagValue, 1), finite(r.tbAlipayUv, true), fixed2(r.tbAlipayAmt, 2), fixed2(r.custUnitPrice, 2), pct2(r.gmvPercent, 1)] })) });
      continue;
    }
    if (chartId === "24") continue;
    if (chartId !== "22") throw Error("UNKNOWN_CHART");
    const title = text2(v.tipTitle?.text);
    if (!title || seen.has(title) || !v.axiosName) throw Error("DUPLICATE_CHART");
    seen.add(title);
    let key, fields;
    if (title === "\u54C1\u7C7B\u8D8B\u52BF") {
      key = "category";
      fields = [["cateLevel2Id", "\u4E8C\u7EA7\u7C7B\u76EEID"], ["word", "\u4E8C\u7EA7\u7C7B\u76EE"], ["fChargeYoy", "\u63A8\u5E7F\u82B1\u8D39\u540C\u6BD4\u589E\u901F", true], ["tbAlipayAmtYoy", "\u6210\u4EA4\u91D1\u989D\u540C\u6BD4\u589E\u901F", true], ["cpc", "\u70B9\u51FB\u6210\u672C"], ["cpcMean", "\u70B9\u51FB\u6210\u672C\u5747\u503C"]];
      if (rows.some((r) => text2(r.cateLevel1Id) !== common.categoryId)) throw Error("STALE_CATEGORY");
    } else if (title === "\u79CD\u8349\u77E9\u9635" || title === "\u4F9B\u9700\u77E9\u9635") {
      key = "tracks";
      fields = [["word", "\u8D8B\u52BF\u8BCD"], ["tbTradeRatio", "\u7AD9\u5185\u6210\u4EA4\u73AF\u6BD4", true], ...title === "\u79CD\u8349\u77E9\u9635" ? [["offSiteHotRatio", "\u7AD9\u5916\u70ED\u5EA6\u73AF\u6BD4", true]] : [["tbSupplyRatio", "\u7AD9\u5185\u5546\u54C1\u4F9B\u9700\u6BD4"]]];
      if (rows.some((r) => text2(r.cateLevel2Id) !== detail.subcategoryId || Number(r.dateType) !== days)) throw Error("STALE_TREND");
    } else if (/^.+(规模与增长|营销机会)$/.test(title)) {
      key = "attributes";
      fields = [["word", "\u5C5E\u6027\u8BCD"], ["attributeClass", "\u5C5E\u6027\u7C7B\u578B"], ["tbAlipayAmtPct", "GMV\u5360\u6BD4", true], ["tbAlipayAmtYoy", "GMV\u540C\u6BD4\u589E\u901F", true], ["fChargeYoy", "\u5E7F\u544A\u6295\u8D44\u540C\u6BD4\u589E\u901F", true], ["tbUnitPrice", "\u5BA2\u5355\u4EF7\uFF08\u5143\uFF09"]];
      if (rows.some((r) => !text2(r.attributeClass) || !title.startsWith(text2(r.attributeClass)))) throw Error("STALE_ATTRIBUTE");
    } else throw Error("UNKNOWN_MATRIX");
    const xMid = Number(finite(v.tendencyBaseScore)), yMid = Number(finite(v.tendencyBaseScoreY));
    sectionLists[key].push({ key: title, title, columns: [...fields.map((f) => f[1]), "\u9875\u9762\u8C61\u9650", "\u70B9\u51FB\u6210\u672C\u5206\u7EC4"], rows: rows.map((r) => {
      const x = Number(finite(r.x)), y = Number(finite(r.y)), flag = Number(finite(r.flag));
      const quadrant = x === xMid || y === yMid ? "\u5206\u754C\u7EBF\u4E0A" : text2(v.axiosName[(x < xMid ? "left" : "right") + (y < yMid ? "Bottom" : "Top")]);
      if (!quadrant) throw Error("MISSING_QUADRANT");
      return { id: key === "category" ? rowId(r.cateLevel2Id) : rowId(title, r.word), cells: [...fields.map(([code, , ratio]) => ["word", "attributeClass"].includes(code) ? text2(r[code]) : ratio ? pct2(r[code]) : ["cpc", "cpcMean"].includes(code) ? fixed2(r[code], 4) : ["tbUnitPrice", "tbSupplyRatio"].includes(code) ? fixed2(r[code], 2) : finite(r[code], true)), quadrant, flag > 0 ? "\u9AD8\u4E8E\u5747\u503C" : "\u4F4E\u4E8E\u5747\u503C"] };
    }) });
  }
  for (const g of groups.filter((g2) => String(g2.chartId) === "24")) {
    if (!["gmvPercent"].includes(g.variables?.lfield) || ![...consumerData.values()].some((rows) => JSON.stringify(copy(rows)) === JSON.stringify(copy(g.data)))) throw Error("UNMATCHED_CONSUMER");
  }
  if (!seen.has("\u54C1\u7C7B\u8D8B\u52BF")) return;
  const industryNotes = [];
  for (const column of parent.strategyAnalysis?.compExt?.columns ?? []) {
    for (const node of column.compList ?? []) {
      const content = node.viewPath === "cross-site/views/pages/cube/component/tip/index" ? text2(node.compExt?.content) : "";
      if (content) industryNotes.push(`${text2(parent.industryName)}\uFF1A${content}`);
    }
  }
  result.datasets = Object.keys(titles4).filter((key) => sectionLists[key].length).map((key) => ({ key, title: titles4[key], period: period9, conditions: key === "category" ? common : detail, notes: [
    ...key === "category" ? industryNotes : [],
    `\u4E00\u7EA7\u7C7B\u76EE\uFF1A${firstName}\u3002${key === "category" ? "\u54C1\u7C7B\u8D8B\u52BF\u4E0D\u53D7\u4E8C\u7EA7\u7C7B\u76EE\u7B5B\u9009\u5F71\u54CD\u3002" : `\u4E8C\u7EA7\u7C7B\u76EE\uFF1A${secondName}\u3002`}`,
    ...notes,
    ...key === "consumer" ? ["\u4EBA\u6570\u5360\u6BD4\u4E0EGMV\u5360\u6BD4\u4FDD\u7559\u7F51\u7AD9\u539F\u503C\uFF0C\u4E0D\u81EA\u884C\u7528\u660E\u7EC6\u6C42\u548C\u8865\u8DB3100%\uFF1B\u5E74\u9F84\u548C\u57CE\u5E02\u7EA7\u522B\u7684\u4E24\u79CD\u56FE\u5F62\u5408\u5E76\u4E3A\u540C\u4E00\u7EC4\u660E\u7EC6\u3002"] : ["\u9875\u9762\u8C61\u9650\u6309\u7F51\u7AD9\u5F53\u524D\u5206\u754C\u7EBF\u548C\u8C61\u9650\u540D\u79F0\u8BFB\u53D6\uFF1B\u70B9\u51FB\u6210\u672C\u5206\u7EC4\u6CBF\u7528\u56FE\u4E2D\u989C\u8272\u5206\u7C7B\u3002\u6C14\u6CE1\u5927\u5C0F\u7684\u5355\u4F4D/\u53E3\u5F84\u4E0D\u660E\u786E\uFF0C\u4E0D\u5F53\u4F5C\u6210\u4EA4\u91D1\u989D\u6216\u6210\u4EA4\u5360\u6BD4\u5BFC\u51FA\u3002"]
  ], sections: sectionLists[key] }));
  result.ready = true;
}

// packages/tx/wxt/scene-reports/industry-flow.ts
function readIndustryFlow(h) {
  const { find, state, root, result, list, text: text2, copy } = h;
  const base = "onebp/views/pages/insight/search/industry-analysis/";
  if (!root(base + "index")) return;
  const parent = state(find(base + "index-new")), el = find(base + "flow-forecast"), s = state(el);
  if (!el || !s || parent?.selected !== "flow-forecast") return;
  const hourly = s.selected === "\u4ECA\u65E5\u6D41\u91CF";
  if (!hourly && s.selected !== "\u884C\u4E1A\u6D41\u91CF\u8D8B\u52BF") return;
  const category = state(find("cross-site/views/pages/cube/component/gallery/dropdown/index", el));
  const categoryId = text2(s.cateLevel1Id);
  if (!categoryId || text2(s.selected1Id) !== categoryId || text2(category?.selected) !== categoryId) return;
  const categoryName2 = text2(list(category.list).find((x) => text2(x.cateLevel1Id) === categoryId)?.cateLevel1Name);
  if (!categoryName2) return;
  const date2 = (x) => {
    const value = text2(x);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0, 10) !== value) throw Error("INVALID_DATE");
    return value;
  };
  const start = date2(s.startDay), end = date2(s.endDay), vsStart = date2(s.startVs), vsEnd = hourly ? vsStart : date2(s.endVs);
  if (start > end || vsStart > vsEnd || hourly && start !== end) return;
  const calendar = state(find(`magix-ports/gallery/mx-calendar/${hourly ? "datepicker" : "rangepicker"}`, el));
  if (hourly ? calendar?.contentInfo?.selected !== vsStart : calendar?.contentInfo?.dates?.startStr !== start || calendar?.contentInfo?.dates?.endStr !== end) return;
  const moduleId = hourly ? 1781 : 1782;
  const config = s.cubeActionDataChart?.properties?.data;
  if (Number(config?.moduleId) !== moduleId) return;
  const source = list(Object.values(config.compList ?? {})).filter((x) => x.viewPath === "cross-site/views/pages/cube/component/chart/chart-selection");
  if (source.length !== 1 || Number(source[0].moduleId) !== moduleId) return;
  const chartEl = find("cross-site/views/pages/cube/component/chart/chart-selection", el), chart = state(chartEl);
  if (!chartEl || Number(chart?._moduleId) !== moduleId || text2(chart?._compKey) !== text2(source[0].compKey)) return;
  const groups = chart.chartGroup, sourceGroups = source[0].compExt?.chartGroup;
  if (!Array.isArray(groups) || groups.length !== 1 || JSON.stringify(copy(groups)) !== JSON.stringify(copy(sourceGroups))) return;
  const raw = groups[0].data;
  if (!Array.isArray(raw) || String(groups[0].chartId) !== "31") return;
  const viewEl = find("cross-site/chartpark/chart-view/index", chartEl);
  const view = Object.values(viewEl?.vframe ?? {}).find((v) => typeof v?.updater?.get === "function");
  if (raw.length && (!view || JSON.stringify(copy(view.extra?.data)) !== JSON.stringify(copy(raw)))) return;
  const old = view?.updater.get().oldData;
  if (old && JSON.stringify(JSON.parse(old)) !== JSON.stringify(copy(raw))) return;
  const fields = ["pv", "ppc", "ppd"];
  const words = { pv: "\u5F53\u524D", ppc: "\u9884\u4F30", ppd: "\u5386\u53F2" };
  const ownDates = [], otherDates = [];
  const rows = raw.map((row) => {
    const parsed = fields.map((key) => {
      const label = text2(row[key + "Text"]);
      if (!label) {
        const value2 = row[key];
        const join = key === "pv" && text2(row.ppcText) && value2 === row.ppc;
        if (value2 !== null && value2 !== void 0 && value2 !== "" && !join) throw Error("MISSING_SERIES_LABEL");
        return null;
      }
      const pattern = hourly ? /^(\d{4}-\d{2}-\d{2}) (\d{2}:00~\d{2}:00) 类目(当前|预估|历史)展现指数$/ : /^(\d{8}) 类目(当前|预估|历史)展现指数$/;
      const match = label.match(pattern);
      if (!match || match[hourly ? 3 : 2] !== words[key]) throw Error("INVALID_SERIES_LABEL");
      const day2 = date2(hourly ? match[1] : match[1].replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3"));
      const low = key === "ppd" ? vsStart : start, high = key === "ppd" ? vsEnd : end;
      if (day2 < low || day2 > high) throw Error("STALE_SERIES_DATE");
      const slot = hourly ? Number(row.time) : 0;
      const interval = hourly ? `${String(slot - 1).padStart(2, "0")}:00~${String(slot).padStart(2, "0")}:00` : "";
      if (hourly ? !Number.isInteger(slot) || slot < 1 || slot > 24 || match[2] !== interval : day2.slice(5).replace("-", "") !== String(row.time)) throw Error("INVALID_TIME_ID");
      const value = row[key];
      if (value !== null && value !== void 0 && value !== "" && (typeof value !== "number" && typeof value !== "string" || !Number.isFinite(Number(value)) || Number(value) < 0)) throw Error("INVALID_INDEX");
      return { day: day2, interval, value: value == null || value === "" ? "" : String(value) };
    });
    const [current2, forecast, history] = parsed, own = current2 ?? forecast;
    if (!own || current2 && forecast && current2.day !== forecast.day) throw Error("MISSING_CURRENT_DATE");
    ownDates.push(own.day);
    if (history) otherDates.push(history.day);
    return { id: JSON.stringify([own.day, own.interval]), cells: [own.day, ...hourly ? [own.interval] : [], current2?.value ?? "", forecast?.value ?? "", history?.day ?? "", history?.value ?? ""] };
  });
  if (hourly && rows.length && (rows.length !== 24 || new Set(rows.map((r) => r.id)).size !== 24)) return;
  const uniqueDates = [...new Set(ownDates)].sort(), uniqueOther = [...new Set(otherDates)].sort();
  const range = (a) => a.length ? a[0] === a.at(-1) ? a[0] : `${a[0]} \u81F3 ${a.at(-1)}` : "\u6682\u65E0\u6570\u636E";
  const period9 = start === end ? start : `${start} \u81F3 ${end}`;
  const compare = vsStart === vsEnd ? vsStart : `${vsStart} \u81F3 ${vsEnd}`;
  const mode = hourly ? "hour" : "day", title = hourly ? "\u4ECA\u65E5\u6D41\u91CF" : "\u5206\u5929\u8D8B\u52BF";
  const conditions4 = { mode, categoryId, start, end, vsStart, vsEnd, dataStart: uniqueDates[0] ?? "", dataEnd: uniqueDates.at(-1) ?? "", historyStart: uniqueOther[0] ?? "", historyEnd: uniqueOther.at(-1) ?? "" };
  result.scope = { mode, categoryId, start, end, vsStart, vsEnd };
  result.filterLabels = [`\u7C7B\u76EE\uFF1A${categoryName2}`, `\u65F6\u95F4\u89C6\u89D2\uFF1A${title}`, `\u67E5\u8BE2\u65E5\u671F\uFF1A${period9}`, `\u5BF9\u6BD4\u65E5\u671F\uFF1A${compare}`, `\u5B9E\u9645\u6570\u636E\u65E5\u671F\uFF1A${range(uniqueDates)}`];
  result.datasets = [{ key: mode, title, period: period9, conditions: conditions4, notes: [
    `\u7C7B\u76EE\uFF1A${categoryName2}\uFF1B\u67E5\u8BE2\u65E5\u671F\uFF1A${period9}\uFF1B\u5BF9\u6BD4\u65E5\u671F\uFF1A${compare}\u3002`,
    `\u5B9E\u9645\u672C\u671F\u6570\u636E\u65E5\u671F\uFF1A${range(uniqueDates)}\uFF1B\u5B9E\u9645\u5386\u53F2\u6570\u636E\u65E5\u671F\uFF1A${range(uniqueOther)}\u3002`,
    "\u5C55\u73B0\u6307\u6570\u53CD\u6620\u7C7B\u76EE\u6D41\u91CF\uFF0C\u4E0D\u662F\u672C\u5E97\u5C55\u73B0\u6B21\u6570\u3002\u5F53\u524D\u3001\u9884\u4F30\u3001\u5386\u53F2\u6570\u636E\u5206\u522B\u4FDD\u7559\uFF1B\u7F3A\u503C\u7559\u7A7A\uFF0C\u4E0D\u7B49\u4E8E0\u3002",
    "\u6570\u503C\u4FDD\u7559\u6765\u6E90\u7CBE\u5EA6\uFF0C\u7F51\u7AD9\u56FE\u8868\u63D0\u793A\u6309\u6574\u6570\u663E\u793A\u3002\u9884\u6D4B\u8FDE\u63A5\u70B9\u4E0D\u91CD\u590D\u8BA1\u5165\u5F53\u524D\u503C\uFF1B\u4E0D\u989D\u5916\u8BA1\u7B97\u6C47\u603B\u3002\u6587\u4EF6\u4E3A\u5DF2\u52A0\u8F7D\u6570\u636E\u7684\u4FDD\u5B58\u5FEB\u7167\u3002"
  ], sections: [{ key: "traffic", title: hourly ? "\u5C0F\u65F6\u6D41\u91CF\u5BF9\u6BD4" : "\u6BCF\u65E5\u6D41\u91CF\u5BF9\u6BD4", columns: ["\u672C\u671F\u65E5\u671F", ...hourly ? ["\u65F6\u6BB5"] : [], "\u7C7B\u76EE\u5F53\u524D\u5C55\u73B0\u6307\u6570", "\u7C7B\u76EE\u9884\u4F30\u5C55\u73B0\u6307\u6570", "\u5386\u53F2\u65E5\u671F", "\u7C7B\u76EE\u5386\u53F2\u5C55\u73B0\u6307\u6570"], rows }] }];
  result.ready = true;
}

// packages/tx/wxt/scene-reports/union-daily.ts
function readUnionDaily(h) {
  const { root, find, state, list, copy, text: text2, format, section, result } = h;
  if (!root("onebp/views/pages/report/union_daily")) return;
  const filterEl = find("onebp/views/pages/report/filter-card"), filter = state(filterEl);
  const view = Object.values(filterEl?.vframe || {}).find((v) => typeof v?.updater?.get === "function");
  const store = view?.ReportStore, p = store?.params;
  const sum = state(find("onebp/views/pages/report/sum-card")), chart = state(find("cross-template/views/pages/report/chart"));
  const trans = state(find("onebp/views/pages/report/union-card/transCard"));
  const rankEl = find("onebp/views/pages/report/union-card/rank-card"), rank = state(rankEl);
  const sd = sum?.sumData;
  if (!p?.startTime || !p.endTime || !sd?.sum || !chart || !trans?.sumData || !Array.isArray(trans.chartData) || !Array.isArray(rank?.list)) return;
  if (store.loading?.sum !== false || store._pendingFetch?.sum || store._blockedFetch?.sum || store._paramsReady === false) return;
  const canonical10 = (v) => JSON.stringify(v && typeof v === "object" ? Array.isArray(v) ? v.map((x) => JSON.parse(canonical10(x))) : Object.fromEntries(Object.keys(v).sort().filter((k) => v[k] !== void 0).map((k) => [k, JSON.parse(canonical10(v[k]))])) : v ?? null);
  const excluded = ["offset", "pageSize", "curTemplateId", "from", "tab"];
  const conditions4 = (v, ignore = []) => Object.fromEntries(Object.entries(copy(v) || {}).filter(([k]) => !excluded.includes(k) && !ignore.includes(k) && !k.startsWith("_")));
  const common = conditions4(p);
  for (const card2 of [filter, sum, trans, rank]) if (Object.entries(common).some(([k, v]) => canonical10(card2?.params?.[k]) !== canonical10(v))) return;
  const request = store.aiParams?.sum;
  if (request?.rptType !== "union_daily" || request.bizCode !== "onebpUnion" || Object.entries(common).some(([k, v]) => !["havingList", "vsType", "vsTime"].includes(k) && v != null && canonical10(request[k]) !== canonical10(v))) return;
  if (sd.dateRange?.startTime !== p.startTime || sd.dateRange?.endTime !== p.endTime) return;
  const fields = list(sum.fields), codes = fields.map((f) => f.code), vs = chart.vs === true;
  if (!fields.length || canonical10(codes) !== canonical10(p.queryFieldIn) || canonical10(codes) !== canonical10(list(chart.fields).map((f) => f.code))) return;
  if (vs !== !!(p.vsType && !["off", "none"].includes(p.vsType))) return;
  const date2 = (v) => text2(v).replace(/\s*至\s*/g, "\u81F3");
  const same = (a, b) => a == null ? b == null || b === 0 : typeof a === "number" && typeof b === "number" ? Math.abs(a - b) < 1e-7 : a === b;
  if (codes.some((k) => !same(sd.sum[k], chart.sum?.[k]) || vs && !same(sd.vsSum?.[k], chart.vsSum?.[k]))) return;
  if (vs && (!sd.vsDateRange?.startTime || !sd.vsDateRange?.endTime)) return;
  const source = list(sd.list), comparison = list(sd.vsList), rendered = list(chart.chartData);
  const byDate = new Map(source.map((r) => [date2(r.thedate), r])), vsByDate = new Map(comparison.map((r) => [date2(r.thedate), r]));
  if (byDate.size !== source.length || rendered.length !== source.length) return;
  for (const r of rendered) {
    const own = byDate.get(date2(r.thedate)), other = vsByDate.get(date2(r.vs_thedate));
    if (!own || codes.some((k) => !same(own[k], r[k])) || vs && (!other || codes.some((k) => !same(other[k], r["vs_" + k])))) return;
  }
  const labels2 = [`\u65E5\u671F\uFF1A${p.startTime} \u81F3 ${p.endTime}`];
  for (const n of list(filter.adcFilterList?.subComponentList)) {
    if (n.code === "bizCodeIn" || n.code === "report_date") continue;
    const val = p[n.code];
    if (val == null || val === "" || Array.isArray(val) && !val.length) continue;
    const selected = (Array.isArray(val) ? val : [val]).map(String), names = [];
    const walk = (nodes) => {
      for (const x of nodes) {
        if (selected.includes(String(x.code))) names.push(text2(x.name));
        walk(list(x.subComponentList));
      }
    };
    walk(list(n.subComponentList));
    if (names.length) labels2.push(`${text2(n.name)}\uFF1A${names.join("\u3001")}`);
  }
  for (const tag of list(filter.tagList)) {
    const names = list(tag.subs).map((x) => text2(x.text)).filter(Boolean);
    if (p[tag.value] != null && names.length) labels2.push(`${text2(tag.title)}\uFF1A${names.join("\u3001")}`);
  }
  if (vs) labels2.push(`\u5BF9\u6BD4\u671F\uFF1A${sd.vsDateRange.startTime} \u81F3 ${sd.vsDateRange.endTime}`);
  const period9 = `${p.startTime} \u81F3 ${p.endTime}`;
  const fmt = (v, f) => format(v, f.properties?.formater || f.formater);
  const name = (f) => text2(f.nameFn || f.name);
  const change = (a, b) => {
    if (a == null || b == null) return "";
    if (typeof chart.vsFn !== "function") throw Error("MISSING_FORMATTER");
    const e = document.createElement("span");
    e.innerHTML = chart.vsFn(a, b) || "";
    return text2(e.textContent);
  };
  const metrics = { key: "metrics", title: "\u6570\u636E\u6C47\u603B", columns: ["\u6307\u6807", "\u672C\u671F", ...vs ? ["\u5BF9\u6BD4\u671F", "\u53D8\u5316\u7387"] : []], rows: fields.map((f) => ({ id: f.code, cells: [name(f), fmt(sd.sum[f.code], f), ...vs ? [fmt(sd.vsSum[f.code], f), change(sd.sum[f.code], sd.vsSum[f.code])] : []] })) };
  const trend = { key: "trend", title: "\u65F6\u95F4\u8D8B\u52BF", columns: ["\u65F6\u95F4", ...vs ? ["\u5BF9\u6BD4\u65F6\u95F4"] : [], ...fields.flatMap((f) => vs ? [`${name(f)}\uFF08\u672C\u671F\uFF09`, `${name(f)}\uFF08\u5BF9\u6BD4\u671F\uFF09`, `${name(f)}\uFF08\u53D8\u5316\u7387\uFF09`] : [name(f)])], rows: rendered.map((r) => {
    const own = byDate.get(date2(r.thedate)), other = vsByDate.get(date2(r.vs_thedate));
    return { id: date2(r.thedate), cells: [date2(r.thedate), ...vs ? [date2(r.vs_thedate)] : [], ...fields.flatMap((f) => vs ? [fmt(own[f.code], f), fmt(other[f.code], f), change(own[f.code], other[f.code])] : [fmt(own[f.code], f)])] };
  }) };
  const transFields = list(trans.fieldList), transRows = list(trans.chartData);
  if (!transFields.length || transRows.length !== source.length || transRows.some((r) => !byDate.has(date2(r.thedate)))) return;
  const channels = [["video_to_item", "\u77ED\u89C6\u9891\u5F15\u6D41\u5546\u54C1"], ["video_to_liveroom", "\u77ED\u89C6\u9891\u5F15\u6D41\u76F4\u64AD\u95F4"], ["liveroom", "\u76F4\u64AD\u95F4"]];
  for (const f of transFields) if (codes.includes(f.code) && !same(sd.sum[f.code], trans.sumData[f.code])) return;
  const convert = (key, title, rows2, aggregate = false) => ({ key, title, columns: ["\u65F6\u95F4", "\u8F6C\u5316\u6E20\u9053", "\u6307\u6807", "\u6570\u503C", "\u603B\u8D21\u732E\u5360\u6BD4"], rows: rows2.flatMap((r) => channels.flatMap(([channel, label]) => transFields.map((f) => ({ id: JSON.stringify([aggregate ? "summary" : r.thedate, channel, f.code]), cells: [aggregate ? period9 : date2(r.thedate), label, name(f), fmt(r[`${f.code}_${channel}`], f), format(r[`${f.code}_${channel}_rate`], "formatPer")] })))) });
  const rankFields = list(rank.fields).filter((f) => f.value !== "item"), videos = list(rank.list);
  if (rank.rptType !== "union_daily" || rank.bizCode !== "onebpUnion" || !rankFields.length || rank.adcData?.properties?.orderField !== "alipayInshopAmt") return;
  const rows = Array.from(rankEl?.querySelectorAll("tbody tr") || []).filter((r) => r.textContent?.includes("ID\uFF1A"));
  if (rows.length !== videos.length || videos.length > 10) return;
  if (videos.some((r, i) => !r.item?.title || String(r.item.tips?.[0]) !== `ID\uFF1A${r.promotionId}` || !rows[i].textContent?.includes(String(r.promotionId)))) return;
  const videoSection = section("videos", "\u6210\u4EA4\u91D1\u989DTop10\u77ED\u89C6\u9891", [{ code: "order", name: "\u6392\u540D" }, { code: "title", name: "\u77ED\u89C6\u9891\u540D\u79F0" }, { code: "id", name: "\u89C6\u9891ID" }, ...rankFields.map((f) => ({ code: f.value, name: text2(f.text), formater: f.formater }))], videos.map((r, i) => ({ ...r, order: i + 1, title: r.item.title, id: r.promotionId })), (r) => [r.subPromotionTypeId, r.id]);
  const sharedNotes = labels2.filter((x) => !x.startsWith("\u5BF9\u6BD4\u671F\uFF1A"));
  result.filterLabels = labels2;
  result.scope = common;
  result.datasets = [
    { key: "daily-summary", title: "\u6570\u636E\u6C47\u603B", period: period9, conditions: common, notes: labels2, sections: [metrics, trend] },
    { key: "daily-conversion", title: "\u8F6C\u5316\u8BE6\u60C5", period: period9, conditions: conditions4(p, ["queryFieldIn", "vsType", "vsTime"]), notes: [...sharedNotes, "\u5305\u542B\u8F6C\u5316\u8BE6\u60C5\u5168\u90E8\u53EF\u9009\u6307\u6807\uFF1B\u603B\u8D21\u732E\u5360\u6BD4\u53D6\u7F51\u7AD9\u6C47\u603B\uFF0C\u7A7A\u767D\u4E0E0\u5206\u522B\u4FDD\u7559\u3002"], sections: [convert("contribution", "\u603B\u8D21\u732E", [trans.sumData], true), convert("conversion-trend", "\u8F6C\u5316\u8D8B\u52BF", transRows)] },
    { key: "daily-videos", title: "\u77ED\u89C6\u9891\u660E\u7EC6", period: period9, conditions: conditions4(p, ["queryFieldIn", "vsType", "vsTime"]), notes: [...sharedNotes, "\u7F51\u7AD9\u6210\u4EA4\u91D1\u989DTop10\u77ED\u89C6\u9891\uFF0C\u4E0D\u662F\u5E97\u94FA\u5168\u90E8\u89C6\u9891\uFF1B\u4E0D\u628A\u699C\u5355\u76F8\u52A0\u66FF\u4EE3\u5168\u91CF\u6C47\u603B\u3002"], sections: [videoSection] }
  ];
  result.ready = true;
}

// packages/tx/wxt/scene-reports/readers.ts
var probes = {
  "shop-insight": `(${readScene.toString()})('shop-insight',h=>{(${readShopInsight.toString()})(h);if(h.result.ready)(${readShopItems.toString()})(h,(${createShopItemListSource.toString()})())})`,
  "universal-insight": `(async()=>{const definitions=await (${readGoodsConfiguration.toString()})();return (${readScene.toString()})('universal-insight',h=>(${readUniversalInsight.toString()})(h,definitions))})()`,
  "grass-effect": createProbe("grass-effect", readGrassEffect),
  "channel-insight": createProbe("channel-insight", readChannelInsight),
  "item-insight": createProbe("item-insight", readItemInsight),
  "crowd-management": createProbe("crowd-management", readCrowdManagement),
  "crowd-insight": createProbe("crowd-insight", readCrowdInsight),
  "traffic-analysis": createProbe("traffic-analysis", readTrafficAnalysis),
  "market-competition": `(()=>{const s=${createProbe("market-competition", readMarketCompetition)};return s.marketTab==='item'?${createProbe("market-competition", readCompetitionFollow)}:s})()`,
  "industry-opportunity": createProbe("industry-opportunity", readIndustryOpportunity),
  "industry-flow": createProbe("industry-flow", readIndustryFlow),
  "union-daily": createProbe("union-daily", readUnionDaily),
  "competition-item": createProbe("competition-item", readCompetitionItem),
  cpse: createProbe("cpse", readCpse),
  starshop: createProbe("starshop", readStarshop),
  competition: createProbe("competition", readCompetition),
  "content-theme": createProbe("content-theme", readContentTheme),
  "video-value": createProbe("video-value", readVideoValue),
  potential: createProbe("potential", readPotential),
  best: createProbe("best", readBest),
  intention: createProbe("intention", readIntention)
};

// packages/tx/wxt/scene-reports/operations.ts
function operateScene(op, target) {
  const find = (path) => Array.from(document.querySelectorAll("[mx-view]")).find((e) => e.getAttribute("mx-view")?.split("?")[0] === path);
  if (op === "universal-goods-tab") {
    const root2 = find("dmp-new/views/pages/universal-insight/items");
    const view = Object.values(root2?.vframe || {}).find((v) => v?.updater?.get);
    const mode = target === "goods-cate" ? "cate" : target === "goods-item" ? "item" : "";
    if (!mode || view?.updater.get().bizCode !== "universalBP") return false;
    if (view.updater.get().selectedTab === `dmp-new/views/pages/universal-insight/items/${mode}-list`) return true;
    const tabs = root2?.querySelector('[mx-view^="magix-ports/gallery/mx-tabs/box"]');
    const buttons = Array.from(tabs?.querySelectorAll("[mx-click]") || []).filter((e) => e.textContent?.trim() === (mode === "cate" ? "\u7C7B\u76EE" : "\u5B9D\u8D1D"));
    if (buttons.length !== 1) return false;
    buttons[0].click();
    return true;
  }
  if (op === "shop-items-tab") {
    const root2 = find("dmp-new/views/pages/items/overview-new/item-list");
    const type = target === "shop-items" ? "1" : target === "focused-items" ? "2" : "";
    const view = Object.values(root2?.vframe || {}).find((v) => v?.updater?.get);
    if (!type || !view) return false;
    if (String(view.updater.get().type) === type) return true;
    const label = type === "1" ? "\u5168\u5E97\u5355\u54C1\u5217\u8868" : "\u91CD\u70B9\u5173\u6CE8";
    const tabs = root2?.querySelector('[mx-view^="magix-ports/gallery/mx-tabs/index"]');
    const buttons = Array.from(tabs?.querySelectorAll("a[mx-click]") || []).filter((e) => e.textContent?.replace(/[\ue000-\uf8ff]/g, "").trim() === label);
    if (buttons.length !== 1) return false;
    buttons[0].click();
    return true;
  }
  if (op === "shop-items-size") {
    const root2 = find("dmp-new/views/pages/items/overview-new/item-list/index");
    const view = Object.values(root2?.vframe || {}).find((v) => v?.updater?.get);
    if (target !== "100" || !["1", "2"].includes(String(view?.updater.get().type)) || typeof view?.render !== "function") return false;
    view.updater.set({ page: 1, pageSize: 100 });
    void view.render();
    return true;
  }
  if (op === "shop-category-size") {
    const root2 = find("dmp-new/views/pages/items/pinxian/leaf-cate");
    const view = Object.values(root2?.vframe || {}).find((v) => v?.updater?.get);
    const change = view?.["changePagechange"] ?? view?.["changePage<change>"];
    if (target !== "40" || view?.updater.get().isSimple !== true || typeof view?.updater.set !== "function" || typeof change !== "function") return false;
    view.updater.set({ page: 1, pageSize: 40 });
    change.call(view, {});
    return true;
  }
  if (op === "shop-expand") {
    const root2 = find("dmp-new/views/pages/items/overview-new/pinlei");
    const view = Object.values(root2?.vframe || {}).find((v) => v?.updater?.get);
    if (view?.updater.get().show === true) return true;
    const buttons = Array.from(root2?.querySelectorAll("[mx-click]") || []).filter((e) => e.textContent?.trim().startsWith("\u5C55\u5F00\u54C1\u7C7B\u8BE6\u60C5"));
    if (buttons.length !== 1) return false;
    buttons[0].click();
    return true;
  }
  if (op === "universal-channel") {
    const root2 = find("dmp-new/views/pages/universal-insight/channels");
    const view = Object.values(root2?.vframe || {}).find((v) => v?.updater?.get);
    const state = view?.updater.get(), type = target.replace(/^channels-/, "");
    const tab = state?.tabs?.find((tab2) => String(tab2.value) === type);
    if (!["1", "2", "3"].includes(type) || !tab) return false;
    if (String(state.channelType) === type) return true;
    const buttons = Array.from(root2?.querySelectorAll("[mx-click]") || []).filter((e) => e.textContent?.trim() === tab.text);
    if (buttons.length !== 1) return false;
    buttons[0].click();
    return true;
  }
  if (op === "grass-chart") {
    const root2 = find("dmp-new/views/pages/cross-bp/grass-planting-effect/cycle");
    const buttons = Array.from(root2?.querySelectorAll("[mx-click]") || []).filter((e) => e.textContent?.trim() === "\u56FE\u8868");
    if (buttons.length !== 1) return false;
    buttons[0].click();
    return true;
  }
  if (op === "traffic-tab" || op === "traffic-profile" || op === "traffic-reload") {
    const base = "onebp/views/pages/insight/search/traffic-analysis-v2/";
    const navEl = find(base + "tabs-nav"), nav = Object.values(navEl?.vframe ?? {}).find((v) => v?.updater?.get);
    if (nav?.updater.get().type !== "analysis") return false;
    if (op === "traffic-reload") {
      const el2 = find(base + "analysis/" + target), v = Object.values(el2?.vframe ?? {}).find((v2) => v2?.updater?.get);
      if (!["profile", "competitive"].includes(target) || typeof v?.fetchCubeData !== "function") return false;
      void v.fetchCubeData();
      return true;
    }
    const names2 = op === "traffic-tab" ? { trend: "\u5E02\u573A\u6570\u636E\u8D8B\u52BF", word: "\u76F8\u5173\u8BCD\u63A8\u8350", profile: "\u4EBA\u7FA4\u753B\u50CF\u5206\u6790", competitive: "\u7ADE\u4E89\u6D41\u91CF\u900F\u89C6" } : { impression: "\u6570\u91CF\u5360\u6BD4", cvr: "\u8F6C\u5316\u6548\u679C" };
    const el = op === "traffic-tab" ? navEl : find(base + "analysis/profile");
    const buttons = Array.from(el?.querySelectorAll("[mx-click]") ?? []).filter((e) => e.textContent?.trim() === names2[target]);
    if (!names2[target] || buttons.length !== 1) return false;
    buttons[0].click();
    return true;
  }
  if (op === "industry-mode") {
    const name = target === "hour" ? "\u4ECA\u65E5\u6D41\u91CF" : target === "day" ? "\u5206\u5929\u8D8B\u52BF" : "";
    const root2 = find("onebp/views/pages/insight/search/industry-analysis/flow-forecast");
    const buttons = Array.from(root2?.querySelectorAll("[mx-click]") || []).filter((e) => e.textContent?.trim() === name);
    if (!name || buttons.length !== 1) return false;
    buttons[0].click();
    return true;
  }
  if (op === "cpse-mode") {
    const name = target === "alipay" ? "\u6210\u4EA4\u524D\u4EBA\u7FA4\u6536\u52A0\u8D8B\u52BF" : target === "cart" ? "\u4EBA\u7FA4\u6536\u52A0\u540E\u6210\u4EA4\u8FFD\u8E2A" : "";
    const root2 = find("onebp/views/pages/report/cpse/index")?.querySelector(".tracking-tabs");
    const button2 = Array.from(root2?.querySelectorAll("[mx-click]") || []).find((e) => e.textContent?.trim() === name);
    if (!name || !button2) return false;
    button2.click();
    return true;
  }
  if (op === "best-tab") {
    const names2 = { B: "\u5E97\u94FA\u4E13\u6709\u8BCD", E: "\u7C7B\u76EE\u7CBE\u51C6\u8BCD", S: "\u884C\u4E1A\u70ED\u95E8\u8BCD", T: "\u8D8B\u52BF\u673A\u4F1A\u8BCD" };
    const root2 = find("onebp/views/pages/report/bidword/best/suggestion");
    const button2 = Array.from(root2?.querySelectorAll("[mx-click]") || []).find((e) => e.textContent?.replace(/\s+/g, "").trim() === names2[target]);
    if (!names2[target] || !button2) return false;
    button2.click();
    return true;
  }
  if (op.startsWith("guide-")) {
    const root2 = find("onebp/views/pages/report/bidword/word-path/click-coll-cart");
    let button2;
    if (op === "guide-related") {
      const checkbox = find("onebp/views/pages/report/bidword/word-path/search-show")?.querySelector('input[type="checkbox"]');
      if (!checkbox) return false;
      if (checkbox.checked !== (target === "true")) checkbox.click();
      return true;
    }
    if (op === "guide-aim") button2 = Array.from(root2?.querySelectorAll("[mx-click]") || []).find((e) => e.textContent?.trim() === (target === "cart" ? "\u6536\u85CF\u52A0\u8D2D\u52A9\u653B" : "\u6210\u4EA4\u52A9\u653B"));
    if (op === "guide-filter-open") button2 = root2?.querySelector('[mxv="filterTypeList,filterType"] .mx-trigger');
    if (op === "guide-filter") button2 = Array.from(document.querySelectorAll("[mx-click]")).find((e) => e.getClientRects().length > 0 && e.textContent?.trim() === (target === "mainItemIdEqual" ? "\u5F53\u524D\u5B9D\u8D1D\u5728\u6295\u653E\u7684\u88AB\u52A9\u653B\u8BCD" : "\u5F53\u524D\u5B9D\u8D1D\u5728\u6295\u653E\u7684\u52A9\u653B\u8BCD"));
    if (op === "guide-word") {
      if (!/^\d+$/.test(target)) return false;
      button2 = Array.from(find("onebp/views/pages/report/bidword/word-path/assists-word")?.querySelectorAll("tr[mx-click]") || []).find((e) => e.getAttribute("mx-click")?.includes(`selectWord({index:${target}})`));
    }
    if (!button2) return false;
    button2.click();
    return true;
  }
  if (op === "video-prev" || op === "video-next") {
    const root2 = find("onebp/views/pages/comps/reportShopFlow"), direction = op === "video-prev" ? "prev" : "next";
    const button2 = Array.from(root2?.querySelectorAll("[mx-click]") || []).find((e) => e.getAttribute("mx-click")?.includes(`changeVideo({type: '${direction}'})`));
    if (!button2 || button2.getAttribute("aria-disabled") === "true") return false;
    button2.click();
    return true;
  }
  const universalList = () => {
    const items = find("dmp-new/views/pages/universal-insight/items");
    const view = Object.values(items?.vframe || {}).find((v) => v?.updater?.get);
    const mode = view?.updater.get().selectedTab;
    return mode === "dmp-new/views/pages/universal-insight/items/cate-list" ? find(mode) : mode === "dmp-new/views/pages/universal-insight/items/item-list" ? find("dmp-new/views/pages/items/overview-new/item-list/index") : void 0;
  };
  if (op === "universal-size" && universalList()?.getAttribute("mx-view")?.split("?")[0] === "dmp-new/views/pages/items/overview-new/item-list/index") {
    const view = Object.values(universalList()?.vframe || {}).find((v) => v?.updater?.get);
    const s = view?.updater.get();
    if (target !== "100" || s?.bizCode !== "universalBP" || String(s.type) !== "5" || String(s.indicatorType) !== "5" || typeof view?.render !== "function") return false;
    view.updater.set({ page: 1, pageSize: 100 });
    void view.render();
    return true;
  }
  if (op === "crowds-size-open" || op === "crowds-size" || op === "universal-size-open" || op === "universal-size") {
    const root2 = op.startsWith("universal-") ? universalList() : find("dmp-new/views/pages/cross-bp/crowds/list");
    const pager = root2?.querySelector('[mx-view^="magix-ports/gallery/mx-pagination/index"]');
    if (!pager) return false;
    const dropdown = pager.querySelector('[mx-view^="magix-ports/gallery/mx-dropdown/bd"]');
    if (op === "crowds-size-open" || op === "universal-size-open") {
      const trigger = dropdown?.querySelector(".mx-trigger");
      if (!trigger) return false;
      trigger.click();
      return true;
    }
    if (!/^[1-9]\d*$/.test(target) || !dropdown?.id) return false;
    const popup = document.getElementById("mx_output_" + dropdown.id);
    const buttons = Array.from(popup?.querySelectorAll("[mx-click]") || []).filter((e) => e.textContent?.trim() === `${target}\u6761/\u9875` && e.getClientRects().length);
    if (buttons.length !== 1) return false;
    buttons[0].click();
    return true;
  }
  if (op === "shop-items-page" || op === "shop-category-page" || op === "theme-page" || op === "crowds-page" || op === "item-plans-page" || op === "universal-page") {
    if (!/^[1-9]\d*$/.test(target)) return false;
    const root2 = op === "shop-items-page" ? find("dmp-new/views/pages/items/overview-new/item-list/index") : op === "shop-category-page" ? find("dmp-new/views/pages/items/pinxian/leaf-cate") : op === "universal-page" ? universalList() : find(op === "item-plans-page" ? "dmp-new/views/pages/cross-bp/item-insight/detail/plan" : op === "crowds-page" ? "dmp-new/views/pages/cross-bp/crowds/list" : "onebp/views/pages/report/item-dialog/contentThemeReport"), pager = root2?.querySelector('[mx-view^="magix-ports/gallery/mx-pagination/index"]');
    if (!pager) return false;
    let button2 = Array.from(pager.querySelectorAll("a[mx-click]")).find((e) => e.textContent?.trim() === target);
    if (!button2) {
      const input = pager.querySelector("input");
      if (!input) return false;
      input.value = target;
      input.dispatchEvent(new Event("change", { bubbles: true }));
      button2 = Array.from(pager.querySelectorAll("button")).find((e) => e.textContent?.trim() === "\u8DF3\u8F6C");
    }
    if (!button2 || button2.getAttribute("aria-disabled") === "true") return false;
    button2.click();
    return true;
  }
  const names = { "search-show": "\u641C\u7D22 -> \u5C55\u73B0", "show-click": "\u5C55\u73B0 -> \u70B9\u51FB", "click-coll-cart": "\u70B9\u51FB -> \u6536\u85CF\u52A0\u8D2D/\u6210\u4EA4" };
  const root = find("onebp/views/pages/report/bidword/word-path/index");
  const button = Array.from(root?.querySelectorAll("[mx-click]") || []).find((e) => e.getAttribute("mx-click")?.includes("changeStep(") && e.textContent?.trim() === names[target]);
  if (!button) return false;
  button.click();
  return true;
}
var operationScript9 = (op, target = "") => `(${operateScene.toString()})(${JSON.stringify(op)},${JSON.stringify(target)})`;

// packages/tx/wxt/scene-reports/actions.ts
var ACTION13 = "wxt.scene.export";
var CANCEL13 = "wxt.scene.cancel";
function createSceneActions() {
  const active11 = /* @__PURE__ */ new Map();
  const run3 = async (c) => {
    const runId = `wxt-scene-${Date.now()}`;
    if (c.capability === CANCEL13) {
      active11.get(c.tabId)?.abort();
      return { status: "done", runId, message: "\u5BFC\u51FA\u5DF2\u505C\u6B62\u3002" };
    }
    if (active11.has(c.tabId)) return { status: "error", runId, message: "\u6B63\u5728\u6574\u7406\u62A5\u8868\uFF0C\u8BF7\u7A0D\u5019\u3002" };
    const controller = new AbortController(), signal = controller.signal;
    active11.set(c.tabId, controller);
    try {
      const { snapshot, datasetKey, expected } = c.payload;
      if (c.capability !== ACTION13) throw Error("INVALID_ACTION");
      validateScene(snapshot);
      const requested = snapshot.datasets.find((d) => d.key === datasetKey) ?? expected, probe4 = probes[snapshot.page];
      const cpse = snapshot.page === "cpse" && ["alipay", "cart"].includes(datasetKey);
      const industry = snapshot.page === "industry-flow" && ["hour", "day"].includes(datasetKey);
      const traffic = snapshot.page === "traffic-analysis" && Boolean(trafficTitles[datasetKey]);
      const shopItems = snapshot.page === "shop-insight" && Boolean(shopItemTitles[datasetKey]);
      const universalGoods = snapshot.page === "universal-insight" && Boolean(goodsTitles[datasetKey]);
      const universalChannel = snapshot.page === "universal-insight" && Boolean(universalChannelTitles[datasetKey]);
      if (!requested && !cpse && !industry && !traffic && !universalChannel && !universalGoods && !shopItems || !probe4) throw Error("INVALID_RESOURCE");
      const title = requested?.title ?? (universalGoods ? goodsTitles[datasetKey] : void 0) ?? (shopItems ? shopItemTitles[datasetKey] : void 0) ?? (universalChannel ? universalChannelTitles[datasetKey] : void 0) ?? trafficTitles[datasetKey] ?? (industry ? datasetKey === "hour" ? "\u4ECA\u65E5\u6D41\u91CF" : "\u5206\u5929\u8D8B\u52BF" : datasetKey === "alipay" ? "\u6210\u4EA4\u524D\u6536\u52A0\u8FFD\u8E2A" : "\u6536\u52A0\u540E\u6210\u4EA4\u8FFD\u8E2A");
      (0, import_plugins22.updateActionStatus)({ phase: "running", progress: 8, message: `\u6B63\u5728\u51C6\u5907${title}` });
      const read10 = async () => {
        signal.throwIfAborted();
        if (sceneRoute(String(await (0, import_plugins22.evalPage)("location.href"))) !== snapshot.page) throw Error("ACTION_CANCELLED");
        return await (0, import_plugins22.evalPage)(probe4);
      };
      let current2 = await read10();
      validateScene(current2);
      if (shopItems) {
        const checkScope = (s) => {
          validateScene(s);
          if (shopItemScope(s) !== shopItemScope(snapshot)) throw Error("ACTION_CANCELLED");
        };
        checkScope(current2);
        if (current2.shopItems?.key !== datasetKey) {
          await pause8(5e3 + Math.floor(Math.random() * 3001), signal);
          const before = await read10();
          checkScope(before);
          const from = before.datasets.find((d) => d.key === before.shopItems?.key);
          const original = snapshot.datasets.find((d) => d.key === snapshot.shopItems?.key);
          if (!from || !original || canonical(datasetIdentity(before, from)) !== canonical(datasetIdentity(snapshot, original))) throw Error("ACTION_CANCELLED");
          if (!await import_plugins22.browser.eval(operationScript9("shop-items-tab", datasetKey))) throw Error("CONTROL_UNAVAILABLE");
          let previous = "", matched = false;
          for (let n = 0; n < 90; n++) {
            const next = await read10();
            if (next.ready) {
              checkScope(next);
              if (next.shopItems?.key === datasetKey) {
                const stamp = canonical(next);
                if (stamp === previous) {
                  current2 = next;
                  matched = true;
                  break;
                }
                previous = stamp;
              }
            }
            await pause8(500, signal);
          }
          if (!matched) throw Error("LOAD_TIMEOUT");
        }
      }
      if (universalGoods && requested?.period) {
        if (goodsScope(current2) !== goodsScope(snapshot)) throw Error("ACTION_CANCELLED");
        const cached2 = import_plugins22.resourceCache.get(datasetIdentity(snapshot, requested));
        if (cached2.phase === "ready" && cached2.fileId && cached2.outputPath && cached2.metadata?.complete === true) {
          const description2 = `${requested.title}\uFF1B\u5E97\u94FA\uFF1A${snapshot.shopName}\uFF1B${requested.period}\u3002${requested.notes.join(" ")}`;
          return { status: "done", runId, message: `${requested.title}\u5DF2\u4FDD\u5B58\u3002`, count: 1, outputFiles: [cached2.outputPath], fileIds: [cached2.fileId], context: { persistReferenceResult: true, referenceOutputFiles: [cached2.outputPath], referenceMarkdown: description2, summary: description2 } };
        }
      }
      if (universalChannel || universalGoods) {
        const checkScope = (s) => {
          validateScene(s);
          if ((universalGoods ? goodsScope(s) : universalChannelScope(s)) !== (universalGoods ? goodsScope(snapshot) : universalChannelScope(snapshot))) throw Error("ACTION_CANCELLED");
        };
        checkScope(current2);
        if (!current2.datasets.some((d) => d.key === datasetKey)) {
          await pause8(5e3 + Math.floor(Math.random() * 3001), signal);
          checkScope(await read10());
          if (!await import_plugins22.browser.eval(operationScript9(universalGoods ? "universal-goods-tab" : "universal-channel", datasetKey))) throw Error("CONTROL_UNAVAILABLE");
          let previous = "", matched = false;
          for (let n = 0; n < 90; n++) {
            const next = await read10();
            if (next.ready) {
              checkScope(next);
              if (next.datasets.some((d) => d.key === datasetKey)) {
                const stamp = canonical(next);
                if (stamp === previous) {
                  current2 = next;
                  matched = true;
                  break;
                }
                previous = stamp;
              }
            }
            await pause8(500, signal);
          }
          if (!matched) throw Error("LOAD_TIMEOUT");
        }
      }
      if (traffic && (current2.datasets[0].key !== datasetKey || current2.datasets[0].datePending)) {
        const checkScope = (s) => {
          validateScene(s);
          if (s.account !== snapshot.account || canonical(s.scope) !== canonical(snapshot.scope)) throw Error("ACTION_CANCELLED");
        };
        checkScope(current2);
        await pause8(5e3 + Math.floor(Math.random() * 3001), signal);
        checkScope(await read10());
        if (!await import_plugins22.browser.eval(operationScript9(current2.datasets[0].key === datasetKey ? "traffic-reload" : "traffic-tab", datasetKey))) throw Error("CONTROL_UNAVAILABLE");
        let previous = "", matched = false;
        for (let n = 0; n < 90; n++) {
          const next = await read10();
          if (next.ready) {
            checkScope(next);
            if (next.datasets[0].key === datasetKey && !next.datasets[0].datePending) {
              const stamp = canonical(next);
              if (stamp === previous) {
                current2 = next;
                matched = true;
                break;
              }
              previous = stamp;
            }
          }
          await pause8(500, signal);
        }
        if (!matched) throw Error("LOAD_TIMEOUT");
      }
      if (industry && current2.datasets[0].key !== datasetKey) {
        const origin = canonical(datasetIdentity(snapshot, snapshot.datasets[0]));
        const checkOrigin = (s) => {
          validateScene(s);
          if (canonical(datasetIdentity(s, s.datasets[0])) !== origin) throw Error("ACTION_CANCELLED");
        };
        checkOrigin(current2);
        await pause8(5e3 + Math.floor(Math.random() * 3001), signal);
        checkOrigin(await read10());
        if (!await import_plugins22.browser.eval(operationScript9("industry-mode", datasetKey))) throw Error("CONTROL_UNAVAILABLE");
        let previous = "", matched = false;
        for (let n = 0; n < 60; n++) {
          const next = await read10();
          if (next.ready) {
            validateScene(next);
            if (next.account !== snapshot.account || next.scope.categoryId !== snapshot.scope.categoryId) throw Error("ACTION_CANCELLED");
            if (next.datasets[0].key === datasetKey) {
              const stamp = canonical(next);
              if (stamp === previous) {
                current2 = next;
                matched = true;
                break;
              }
              previous = stamp;
            }
          }
          await pause8(500, signal);
        }
        if (!matched) throw Error("LOAD_TIMEOUT");
      }
      if (cpse) {
        const origin = canonical(datasetIdentity(snapshot, snapshot.datasets[0]));
        const checkOrigin = (s) => {
          validateScene(s);
          if (canonical(datasetIdentity(s, s.datasets[0])) !== origin) throw Error("ACTION_CANCELLED");
        };
        checkOrigin(current2);
        if (current2.cpse?.mode !== datasetKey) {
          await pause8(5e3 + Math.floor(Math.random() * 3001), signal);
          checkOrigin(await read10());
          if (!await import_plugins22.browser.eval(operationScript9("cpse-mode", datasetKey))) throw Error("CONTROL_UNAVAILABLE");
          let previous = "", matched = false;
          for (let n = 0; n < 60; n++) {
            const next = await read10();
            if (next.ready) {
              validateScene(next);
              if (next.account !== snapshot.account || canonical(next.datasets[0].conditions.plans) !== canonical(snapshot.datasets[0].conditions.plans)) throw Error("ACTION_CANCELLED");
              if (next.cpse?.mode === datasetKey) {
                const stamp = canonical(next);
                if (stamp === previous) {
                  current2 = next;
                  matched = true;
                  break;
                }
                previous = stamp;
              }
            }
            await pause8(500, signal);
          }
          if (!matched) throw Error("LOAD_TIMEOUT");
        }
      }
      const dataset = current2.datasets.find((d) => d.key === datasetKey);
      if (!dataset) throw Error("ACTION_CANCELLED");
      const datasetSnapshot = current2;
      const identity14 = datasetIdentity(current2, dataset);
      if (requested?.period && !requested.datePending && canonical(identity14) !== canonical(datasetIdentity(snapshot, requested))) throw Error("ACTION_CANCELLED");
      const cached = import_plugins22.resourceCache.get(identity14);
      let files = cached.phase === "ready" && cached.fileId && cached.outputPath && cached.metadata?.complete === true ? [{ path: cached.outputPath, fileId: cached.fileId }] : [];
      let output = dataset;
      if (!files.length) {
        if (current2.marketTab === "item" && datasetKey === "item-pair") {
          const complete3 = await (0, import_plugins22.evalPage)(followConversionScript(current2), { timeoutMs: 6e4 });
          validateScene(complete3);
          const pair = complete3.datasets.find((d) => d.key === datasetKey);
          if (!pair || canonical(datasetIdentity(complete3, pair)) !== canonical(identity14)) throw Error("ACTION_CANCELLED");
          output = pair;
        } else output = current2.page === "market-competition" && current2.marketTab !== "item" ? await collectMarket(current2, datasetKey, {
          read: read10,
          query: (task) => (0, import_plugins22.evalPage)(marketRequestScript(current2, task, probe4), { timeoutMs: 6e4 }),
          wait: (ms) => pause8(ms, signal),
          cancelled: () => signal.aborted,
          progress: (progress, message) => (0, import_plugins22.updateActionStatus)({ phase: "running", progress, message })
        }) : await collectScene(current2, datasetKey, {
          read: read10,
          operate: async (op, target) => {
            signal.throwIfAborted();
            return Boolean(await import_plugins22.browser.eval(operationScript9(op, target)));
          },
          wait: (ms) => pause8(ms, signal),
          cancelled: () => signal.aborted,
          progress: (progress, message) => (0, import_plugins22.updateActionStatus)({ phase: "running", progress, message })
        });
        const table3 = datasetTable(datasetSnapshot, output);
        signal.throwIfAborted();
        (0, import_plugins22.updateActionStatus)({ phase: "running", progress: 94, message: `\u6B63\u5728\u4FDD\u5B58${output.title}` });
        const saved = await import_plugins22.resourceCache.run(identity14, () => (0, import_plugins22.saveCSV)({
          path: reportDirectory(datasetSnapshot.shopName, sceneTitle(datasetSnapshot).split(" > ").at(-1)),
          tables: [table3],
          resourceCacheMetadata: { complete: true, sections: output.sections.map((s) => ({ title: s.title, records: s.rows.length })) }
        }));
        if (!saved.ok || saved.saved.length !== 1 || !saved.saved[0].fileId) throw Error("SAVE_FAILED");
        files = saved.saved;
      }
      signal.throwIfAborted();
      const description = `${output.title}\uFF1B\u5E97\u94FA\uFF1A${datasetSnapshot.shopName}\uFF1B${output.period}\u3002${output.notes.join(" ")}`;
      return { status: "done", runId, message: `${output.title}\u5DF2\u4FDD\u5B58\u3002`, count: 1, outputFiles: files.map((f) => f.path), fileIds: files.map((f) => f.fileId), context: { persistReferenceResult: true, referenceOutputFiles: files.map((f) => f.path), referenceMarkdown: description, summary: description } };
    } catch (error) {
      const code = error instanceof Error ? error.message : String(error), cancelled = signal.aborted || code === "ACTION_CANCELLED";
      import_plugins22.logger.debug("Wxt scene export failed", { code });
      return { status: "error", runId, errorCode: cancelled ? "ACTION_CANCELLED" : "WXT_SCENE_EXPORT_FAILED", message: cancelled ? "\u5BFC\u51FA\u5DF2\u505C\u6B62\uFF0C\u8BF7\u6309\u5F53\u524D\u9875\u9762\u91CD\u65B0\u64CD\u4F5C\u3002" : code === "DATA_ANALYZING" ? "\u6240\u9009\u5B9D\u8D1D\u7684\u7ADE\u4E89\u529B\u6570\u636E\u6B63\u5728\u5206\u6790\u4E2D\uFF0C\u5F53\u524D\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u7ADE\u4E89\u6570\u636E\u3002" : code === "WORD_NOT_SELECTED" ? "\u8BF7\u5148\u5728\u9875\u9762\u9009\u62E9\u5173\u952E\u8BCD\uFF0C\u518D\u4E0B\u8F7D\u7EC6\u5206\u5173\u952E\u8BCD\u5E02\u573A\u3002" : code === "NO_DATA" ? "\u5F53\u524D\u8303\u56F4\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u6570\u636E\u3002" : "\u6587\u4EF6\u6682\u672A\u5B8C\u6574\u4FDD\u5B58\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5\u3002" };
    } finally {
      active11.delete(c.tabId);
    }
  };
  return { run: run3, busy: (tab) => active11.has(tab) };
}

// packages/tx/wxt/scene-reports/index.ts
function sceneQuestion2(page, d) {
  if (page === "shop-insight" && shopItemTitles[d.key]) return { label: d.key === "shop-items" ? "\u54EA\u4E9B\u5546\u54C1\u503C\u5F97\u4F18\u5316\uFF1F" : "\u91CD\u70B9\u5173\u6CE8\u5546\u54C1\u8868\u73B0\u5982\u4F55\uFF1F", prompt: `\u8BF7\u6839\u636E @${d.title}\uFF0C\u6BD4\u8F83\u5546\u54C1\u6210\u4EA4\u3001\u6D41\u91CF\u3001\u63A8\u5E7F\u6295\u5165\u4E0E\u8F6C\u5316\u8868\u73B0\u53CA\u73AF\u6BD4\uFF0C\u7ED3\u5408\u751F\u547D\u5468\u671F\u3001\u7C7B\u76EE\u6392\u540D\u548C\u6D1E\u5BDF\u6807\u7B7E\u8BC6\u522B\u503C\u5F97\u5173\u6CE8\u7684\u5546\u54C1\uFF1B\u4EC5\u5728\u6587\u4EF6\u5305\u542B\u540C\u884C\u6570\u636E\u65F6\u6BD4\u8F83\u540C\u884C\u3002\u533A\u5206\u7C7B\u76EE\u6392\u540D\u8FD130\u5929\u3001ROI\u5F52\u56E015\u5929\u548C\u590D\u8D2D\u8FD1180\u5929\u53E3\u5F84\uFF0C\u7F3A\u503C\u4E0D\u5F53\u6210\u96F6\uFF0C\u4E0D\u628A\u76F8\u5173\u53D8\u5316\u5F53\u6210\u56E0\u679C\u3002` };
  if (page === "shop-insight") return { label: d.key === "overview" ? "\u5E97\u94FA\u7ECF\u8425\u6709\u54EA\u4E9B\u53D8\u5316\uFF1F" : "\u54EA\u4E9B\u53F6\u5B50\u7C7B\u76EE\u503C\u5F97\u5173\u6CE8\uFF1F", prompt: `\u8BF7\u6839\u636E @${d.title}\uFF0C${d.key === "overview" ? "\u7ED3\u5408\u5546\u54C1\u6570\u3001\u652F\u4ED8\u91D1\u989D\u3001IPV\u548C\u652F\u4ED8\u8F6C\u5316\u7387\u7684\u73AF\u6BD4\uFF0C\u5206\u6790\u5E97\u94FA\u7ECF\u8425\u53D8\u5316\u53CA\u8D27\u54C1\u7ED3\u6784\uFF1B\u6709\u540C\u884C\u6570\u636E\u65F6\u518D\u6BD4\u8F83\u540C\u884C" : "\u6BD4\u8F83\u5404\u53F6\u5B50\u7C7B\u76EE\u7684\u652F\u4ED8\u91D1\u989D\u3001\u5546\u54C1\u6570\u548C\u8425\u9500\u63A8\u5E7F\u6D88\u8017\u53CA\u5176\u73AF\u6BD4\u3001\u5360\u6BD4\uFF0C\u7ED3\u5408\u5E02\u573A\u589E\u901F\u3001\u96C6\u4E2D\u5EA6\u3001\u5E02\u573A\u5360\u6709\u7387\u548C\u673A\u4F1A\u6F5C\u529B\u8BC6\u522B\u503C\u5F97\u5173\u6CE8\u7684\u7C7B\u76EE\uFF1B\u533A\u5206\u6240\u9009\u5468\u671F\u4E0E\u56FA\u5B9A\u6700\u8FD130\u5929\u7684\u5E02\u573A\u6307\u6807"}\uFF0C\u7F3A\u503C\u4E0D\u5F53\u6210\u96F6\uFF0C\u76F8\u5173\u53D8\u5316\u4E0D\u5F53\u6210\u56E0\u679C\u3002` };
  if (page === "universal-insight") return { label: `\u5206\u6790${d.title}`, prompt: `\u8BF7\u6839\u636E @${d.title}\uFF0C\u5206\u6790\u7ECF\u8425\u8868\u73B0\u4E0E\u6539\u5584\u673A\u4F1A\uFF0C\u533A\u5206\u6A21\u5757\u5468\u671F\u3001\u5F52\u56E0\u548C\u540C\u884C\u8303\u56F4\uFF0C\u4E0D\u6DF7\u52A0\u6C47\u603B\u4E0E\u660E\u7EC6\u3002` };
  if (page === "grass-effect") return { label: `\u5206\u6790${d.title}`, prompt: `\u8BF7\u6839\u636E @${d.title}\uFF0C\u6BD4\u8F83\u672B\u6B21\u5F52\u56E0\u4E0EMTA\u5F52\u56E0\u7684\u79CD\u8349\u6548\u5E94\uFF0C\u4FDD\u7559\u5F52\u56E0\u5468\u671F\u4E0E\u65F6\u95F4\u5F71\u54CD\u53E3\u5F84\u3002` };
  if (page === "channel-insight") return { label: `\u5206\u6790${d.title}`, prompt: `\u8BF7\u6839\u636E @${d.title}\uFF0C\u5206\u6790\u573A\u666F\u6295\u5165\u7ED3\u6784\u4E0E\u7EC4\u5408\u6548\u7387\uFF0C\u533A\u5206\u672C\u5E97\u3001\u540C\u884C\u548C\u533A\u95F4\u53E3\u5F84\uFF0C\u7F3A\u5931\u6570\u636E\u4E0D\u63A8\u7B97\u3002` };
  if (page === "item-insight") return { label: `\u5206\u6790${d.title}`, prompt: `\u8BF7\u6839\u636E @${d.title}\uFF0C\u5206\u6790\u5F53\u524D\u5546\u54C1\u7684\u8868\u73B0\u53CA\u53EF\u6539\u8FDB\u4E4B\u5904\uFF0C\u533A\u5206\u7EDF\u8BA1\u5468\u671F\uFF0C\u7F3A\u5931\u6570\u636E\u4E0D\u63A8\u7B97\u3002` };
  if (page === "crowd-management") return { label: "\u5206\u6790\u4EBA\u7FA4\u6E05\u5355", prompt: `\u8BF7\u6839\u636E @${d.title}\uFF0C\u6574\u7406\u4EBA\u7FA4\u89C4\u6A21\u3001\u6709\u6548\u65E5\u671F\u548C\u5230\u671F\u60C5\u51B5\uFF0C\u7ED9\u51FA\u503C\u5F97\u5173\u6CE8\u7684\u4EBA\u7FA4\u3002` };
  if (page === "crowd-insight") return { label: `\u5206\u6790${d.title}`, prompt: `\u8BF7\u6839\u636E @${d.title}\uFF0C${d.key === "crowd-assets" ? "\u6BD4\u8F83\u4E94\u5C42\u4EBA\u7FA4\u7684\u89C4\u6A21\u3001\u4EF7\u503C\u53CA\u540C\u884C\u8868\u73B0" : "\u5206\u6790\u4EBA\u7FA4\u89C4\u6A21\u3001\u6D41\u8F6C\u3001\u4EF7\u503C\u4E0E\u7ADE\u4E89\u7684\u4F18\u52BF\u548C\u4E0D\u8DB3"}\uFF0C\u533A\u5206\u6570\u636E\u65E5\u671F\u4E0E\u6307\u6807\u89C2\u5BDF\u7A97\u53E3\uFF0C\u7F3A\u6570\u636E\u65F6\u4E0D\u63A8\u7B97\u3002` };
  if (page === "traffic-analysis") return { label: `\u5206\u6790${d.title}`, prompt: `\u8BF7\u6839\u636E @${d.title}\uFF0C\u5206\u6790\u5F53\u524D\u5173\u952E\u8BCD\u6216\u7C7B\u76EE\u7684\u8868\u73B0\u4E0E\u673A\u4F1A\uFF0C\u4FDD\u7559\u65E5\u671F\u3001\u5BF9\u6BD4\u5BF9\u8C61\u548C\u6307\u6807\u53E3\u5F84\uFF0C\u7F3A\u6570\u636E\u65F6\u4E0D\u63A8\u7B97\u3002` };
  if (page === "market-competition" && d.conditions.tab === "item") return {
    label: `\u5206\u6790${d.title}`,
    prompt: `\u8BF7\u6839\u636E @${d.title}\uFF0C${d.key === "item-flows" ? "\u5206\u6790\u5F53\u524D\u672C\u5E97\u5B9D\u8D1D\u7684\u7ADE\u54C1\u6D41\u5931\u4E0E\u6D41\u5165" : d.key === "item-pair" ? "\u6BD4\u8F83\u5F53\u524D\u672C\u5E97\u5B9D\u8D1D\u4E0E\u6240\u9009\u7ADE\u54C1\u7684\u8868\u73B0\u53CA\u4F18\u5316\u65B9\u5411" : d.key === "excellent-items" ? "\u5206\u6790\u7C7B\u76EE\u4F18\u79C0\u5B9D\u8D1D\u7684\u673A\u4F1A\uFF0C\u4FDD\u7559\u7EDF\u8BA1\u5468\u671F\u53CA\u533A\u95F4\u53E3\u5F84" : "\u5206\u6790\u672C\u5E97\u5B9D\u8D1D\u7684\u6295\u653E\u8868\u73B0\u4E0E\u7ADE\u4E89\u60C5\u51B5"}\uFF0C\u7F3A\u6570\u636E\u65F6\u4E0D\u63A8\u7B97\u3002`
  };
  if (page === "market-competition") return {
    label: d.key === "overview" ? "\u5206\u6790\u5E02\u573A\u7ADE\u4E89" : d.key === "keywords" ? "\u5206\u6790\u5F53\u524D\u5173\u952E\u8BCD" : "\u5206\u6790\u5B9D\u8D1D\u5BF9\u6BD4",
    prompt: d.key === "overview" ? `\u8BF7\u6839\u636E @${d.title}\uFF0C\u6BD4\u8F83\u56DB\u7C7B\u8BCD\u7684\u5E02\u573A\u6E17\u900F\u7387\u548C\u6807\u6746\u8868\u73B0\uFF0C\u627E\u51FA\u503C\u5F97\u5173\u6CE8\u7684\u7ADE\u4E89\u673A\u4F1A\u3002` : d.key === "keywords" ? `\u8BF7\u6839\u636E @${d.title}\uFF0C\u5206\u6790\u5F53\u524D\u5173\u952E\u8BCD\u7684\u8D8B\u52BF\u548C\u5B9D\u8D1D\u6392\u884C\uFF0C\u627E\u51FA\u503C\u5F97\u5173\u6CE8\u7684\u8868\u73B0\u3002` : `\u8BF7\u6839\u636E @${d.title}\uFF0C\u5206\u6790\u5F53\u524D\u5B9D\u8D1D\u4E0E\u76F8\u4F3C\u3001\u5934\u90E8\u5B9D\u8D1D\u7684\u5DEE\u8DDD\uFF0C\u7ED9\u51FA\u4F18\u5316\u5EFA\u8BAE\u3002`
  };
  const purpose = {
    "industry-opportunity": "\u4F9D\u636E\u6587\u4EF6\u4E2D\u7684\u54C1\u7C7B\u3001\u4EBA\u7FA4\u3001\u8D8B\u52BF\u8BCD\u6216\u5C5E\u6027\u8BCD\uFF0C\u5206\u6790\u884C\u4E1A\u673A\u4F1A\u548C\u9875\u9762\u8C61\u9650\uFF1B\u533A\u5206\u540C\u6BD4\u4E0E\u73AF\u6BD4\u3001\u4EBA\u6570\u5360\u6BD4\u4E0EGMV\u5360\u6BD4\uFF0C\u4E0D\u628A\u884C\u4E1A\u6570\u636E\u5F53\u6210\u672C\u5E97\u6295\u653E\u7ED3\u679C\uFF0C\u4E0D\u7531\u6C14\u6CE1\u5927\u5C0F\u63A8\u7B97\u91D1\u989D\u6216\u5360\u6BD4",
    "industry-flow": "\u5206\u6790\u7C7B\u76EE\u5C55\u73B0\u6307\u6570\u7684\u65F6\u6BB5\u6216\u65E5\u671F\u53D8\u5316\uFF0C\u5BF9\u7167\u5B9E\u9645\u5386\u53F2\u65E5\u671F\u8BC6\u522B\u6D41\u91CF\u9AD8\u5CF0\uFF0C\u4E25\u683C\u533A\u5206\u5F53\u524D\u503C\u4E0E\u9884\u6D4B\u503C\uFF1B\u4E0D\u628A\u7C7B\u76EE\u6307\u6570\u5F53\u6210\u5E97\u94FA\u6D41\u91CF\u6216\u6210\u4EA4\uFF0C\u4E0D\u7F16\u9020\u70B9\u51FB\u7387",
    "union-daily": d.key === "daily-summary" ? "\u7ED3\u5408\u6C47\u603B\u3001\u5BF9\u6BD4\u4E0E\u8D8B\u52BF\u5206\u6790\u65E5\u5E38\u63A8\u5E7F\u7684\u89C2\u770B\u3001\u82B1\u8D39\u3001\u6210\u4EA4\u548C\u65B0\u5BA2\u8868\u73B0" : d.key === "daily-conversion" ? "\u6BD4\u8F83\u77ED\u89C6\u9891\u5F15\u6D41\u5546\u54C1\u3001\u77ED\u89C6\u9891\u5F15\u6D41\u76F4\u64AD\u95F4\u548C\u76F4\u64AD\u95F4\u7684\u8F6C\u5316\u8D21\u732E\u53CA\u65F6\u95F4\u53D8\u5316\uFF0C\u533A\u5206\u5404\u6307\u6807\u53E3\u5F84" : "\u6BD4\u8F83\u6210\u4EA4\u91D1\u989DTop10\u89C6\u9891\u7684\u89C2\u770B\u3001\u5F15\u6D41\u3001\u6210\u4EA4\u548C\u8D2D\u7269\u8F66\u8868\u73B0\uFF1B\u699C\u5355\u4E0D\u662F\u5168\u90E8\u89C6\u9891",
    "competition-item": "\u5206\u6790\u5B9D\u8D1D\u7ADE\u4E89\u529B\u7684\u5386\u53F2\u53D8\u5316\u3001\u4E09\u4E2A\u7EF4\u5EA6\u7684\u7ADE\u54C1\u6BD4\u8F83\u548C\u7ADE\u4E89\u5B9D\u8D1D\u8FFD\u8E2A\u60C5\u62A5\uFF1B\u4E25\u683C\u533A\u5206\u7EC4\u6307\u6807\u4E0E\u5B9D\u8D1D\u540D\u5355\uFF0C\u4E0D\u628A\u8BC4\u4EF7\u5206\u6570\u5F53\u6210\u6295\u653E\u6548\u679C",
    cpse: "\u5206\u6790\u6536\u85CF\u52A0\u8D2D\u5230\u6210\u4EA4\u7684\u8F6C\u5316\u6548\u7387\u53CA\u4E0D\u540C\u8BA1\u5212\u7684\u8868\u73B0",
    competition: "\u5206\u6790\u7ADE\u4E89\u4EBA\u7FA4\u6E17\u900F\u6548\u7387\u548C\u7ADE\u4E89\u5E97\u94FA\u8868\u73B0",
    starshop: "\u5206\u6790\u89E6\u8FBE\u3001\u8FDB\u5E97\u3001\u884C\u52A8\u5230\u6210\u4EA4\u7684\u5404\u73AF\u8282\u6548\u7387",
    potential: "\u5206\u6790\u641C\u7D22\u89E6\u8FBE\u3001\u70B9\u51FB\u4E0E\u8F6C\u5316\u73AF\u8282\uFF0C\u627E\u51FA\u503C\u5F97\u8FDB\u4E00\u6B65\u6838\u67E5\u7684\u5019\u9009\u5173\u952E\u8BCD",
    best: "\u6BD4\u8F83\u56DB\u7C7B\u5173\u952E\u8BCD\u7684\u6548\u679C\uFF0C\u5E76\u7ED3\u5408\u8D8B\u52BF\u3001\u5173\u952E\u8BCD\u660E\u7EC6\u548C\u76F8\u5173\u8BCD\u673A\u4F1A\u5B9A\u4F4D\u4F18\u5316\u65B9\u5411",
    intention: "\u6BD4\u8F83\u8FFD\u6295\u4E0E\u975E\u8FFD\u6295\u6548\u679C\uFF0C\u5206\u6790\u4EBA\u7FA4\u6D41\u8F6C\u3001\u597D\u8BCD\u597D\u8D27\u548C\u5F85\u5F00\u542F\u8FFD\u6295\u7684\u673A\u4F1A\u8BA1\u5212",
    "video-value": "\u5206\u6790\u79CD\u8349\u6EA2\u51FA\u3001\u65B0\u5BA2\u8D21\u732E\u6216\u89C6\u9891\u5F15\u6D41\u5546\u54C1\u8868\u73B0",
    "content-theme": "\u6BD4\u8F83\u5185\u5BB9\u673A\u4F1A\u4E3B\u9898\u7684\u6548\u679C\uFF0C\u533A\u5206\u79CD\u8349\u5F15\u5BFC\u4E0E\u76F4\u63A5\u5F15\u5BFC\u6210\u4EA4"
  };
  const focus = d.key === "overview" ? "\u6BD4\u8F83\u56DB\u7C7B\u8BCD\u7684\u672C\u5E97\u503C\u548C\u540C\u884C\u540C\u5C42\u524D10\u503C" : d.key.startsWith("word-") ? "\u5206\u6790\u8BE5\u8BCD\u7C7B\u76847\u65E5\u8D8B\u52BF\u3001\u5173\u952E\u8BCD\u4F18\u5316\u5206\u6790\u548C\u76F8\u5173\u8BCD\u673A\u4F1A" : page === "intention" && d.key === "effect" ? "\u6BD4\u8F83\u8FFD\u6295\u4E0E\u975E\u8FFD\u6295\u7684\u6C47\u603B\u548C\u8D8B\u52BF\uFF0C\u5E76\u4E32\u8054\u4EBA\u7FA4\u6D41\u8F6C\u4E0E\u6F5C\u5728\u8F6C\u5316\u7279\u5F81" : d.key === "good-words" ? "\u5206\u6790\u8DE8\u6295\u653E\u6548\u679C\u8F83\u597D\u7684\u5173\u952E\u8BCD\u8868\u73B0" : d.key === "good-items" ? "\u5206\u6790\u63A8\u8350\u5B9D\u8D1D\u7684\u7ADE\u4E89\u70ED\u5EA6\u548C\u9884\u4F30\u589E\u957F\u5E45\u5EA6" : d.key === "opportunities" ? "\u6BD4\u8F83\u7F51\u7AD9\u63A8\u8350\u7684\u8FFD\u6295\u673A\u4F1A\u8BA1\u5212\u53CA\u5176\u9884\u4F30\u589E\u957F\u5E45\u5EA6" : d.key === "penetration" ? "\u5206\u6790\u7ADE\u4E89\u4EBA\u7FA4\u6E17\u900F\u6307\u6807\u53CA\u5176\u4E0A\u5468\u5BF9\u6BD4" : d.key === "shops" ? "\u6BD4\u8F83\u7ADE\u4E89\u5E97\u94FA\u7684\u6210\u4EA4\u3001\u82B1\u8D39\u548C\u6536\u52A0\u8868\u73B0" : d.key === "video-products" ? "\u6BD4\u8F83\u5DF2\u91C7\u96C6\u89C6\u9891\u7684\u5F15\u6D41\u5546\u54C1\u53CA\u5176\u6536\u52A0\u3001\u6210\u4EA4\u8D21\u732E\uFF0C\u660E\u786E\u524D20\u4E2A\u89C6\u9891\u548C\u6BCF\u89C6\u9891\u524D15\u5546\u54C1\u7684\u8303\u56F4\u9650\u5236" : d.key === "value" ? "\u5206\u6790\u79CD\u8349\u6EA2\u51FA\u3001\u65B0\u5BA2\u8D21\u732E\u53CA\u5206\u573A\u57DF\u8868\u73B0" : d.key === "guide" ? "\u5206\u6790\u5546\u54C1\u4ECE\u641C\u7D22\u5230\u5C55\u73B0\u3001\u70B9\u51FB\u548C\u8F6C\u5316\u7684\u73AF\u8282\u8868\u73B0" : d.key === "words" ? "\u6BD4\u8F83\u5F53\u524D\u8BA1\u5212\u548C\u5355\u5143\u7684\u5019\u9009\u5173\u952E\u8BCD\u8868\u73B0" : purpose[page];
  return {
    label: `${d.title}\u6709\u54EA\u4E9B\u503C\u5F97\u5173\u6CE8\u7684\u8868\u73B0\uFF1F`,
    prompt: `\u8BF7\u6839\u636E @${d.title}\uFF0C${focus}\u3002\u5148\u8BF4\u660E\u6587\u4EF6\u5B9E\u9645\u4E3B\u4F53\u3001\u5468\u671F\u3001\u5F52\u56E0\u53CA\u91C7\u96C6\u8303\u56F4\uFF0C\u518D\u4F9D\u636E\u5DF2\u6709\u5B57\u6BB5\u7ED9\u51FA\u5224\u65AD\u548C\u9700\u8981\u8FDB\u4E00\u6B65\u6838\u67E5\u7684\u95EE\u9898\u3002${d.notes.join(" ")} \u53EA\u5206\u6790\u5F53\u524D\u9644\u4EF6\u5B9E\u9645\u5305\u542B\u7684\u533A\u57DF\u548C\u5B57\u6BB5\uFF1B\u6CA1\u6709\u53EF\u6BD4\u6570\u636E\u65F6\u4E0D\u4F5C\u53D8\u5316\u5224\u65AD\u3002\u4E0D\u7D2F\u52A0\u6BD4\u7387\u3001\u4EBA\u6570\u6216\u6210\u672C\u4EE3\u66FF\u6743\u5A01\u6C47\u603B\uFF1B\u4E0D\u540C\u7C92\u5EA6\u3001\u5468\u671F\u548C\u5F52\u56E0\u4E0D\u53EF\u6DF7\u7528\uFF1B\u7F3A\u503C\u4E0D\u5F53\u62100\u3002\u76F8\u5173\u5173\u7CFB\u4E0D\u5F53\u6210\u56E0\u679C\uFF0C\u4E0D\u7F16\u9020\u539F\u56E0\uFF0C\u4E0D\u81EA\u52A8\u4FEE\u6539\u6295\u653E\u3002`
  };
}
function sceneConditions(s) {
  if (s.page === "shop-insight" || s.page === "universal-insight" || s.page === "grass-effect" || s.page === "channel-insight" || s.page === "item-insight" || s.page === "crowd-management" || s.page === "crowd-insight" || s.page === "traffic-analysis" || s.page === "market-competition" || s.page === "union-daily" || s.page === "industry-flow" || s.page === "industry-opportunity") return (s.filterLabels ?? []).join("\n");
  const d = s.datasets[0], p = d.conditions;
  const plans = (value, all = "\u5168\u90E8\u8BA1\u5212") => Array.isArray(value) && value.length ? `\u5DF2\u9009${value.length}\u4E2A\u8BA1\u5212` : all;
  const attribution = (value) => value === "zhai" ? "\u70B9\u51FB\u6548\u679C\u53E3\u5F84" : "\u5C55\u73B0\u6548\u679C\u53E3\u5F84";
  if (s.page === "starshop") return `${attribution(p.unifyType)} \xB7 ${p.effCycleEqual}\u5929\u7D2F\u8BA1\u6570\u636E \xB7 \u622A\u6B62 ${p.thedateEqual} \xB7 \u8FC7\u53BB${p.dateCycleEqual}\u5929${String(p.dataTypeEqual) === "1" ? " \xB7 \u5BF9\u6BD4\u884C\u4E1ATop3" : String(p.dataTypeEqual) === "2" ? " \xB7 \u5BF9\u6BD4\u76F8\u4F3C\u5E97\u94FA" : ""}`;
  if (s.page === "video-value") return [`${d.period} \xB7 ${attribution(p.unifyType)} \xB7 ${p.effectEqual}\u5929\u7D2F\u8BA1\u6570\u636E`, [...s.filterLabels ?? [], plans(p.strategyCampaignIdIn)].join(" \xB7 ")].join("\n");
  if (s.page === "content-theme") return `${d.period} \xB7 ${plans(p.strategyCampaignIdIn, "\u5168\u90E8\u5185\u5BB9\u62C9\u65B0\u8BA1\u5212")}`;
  if (s.page === "cpse") return `${d.period} \xB7 ${plans(p.plans)} \xB7 ${d.key === "alipay" ? "\u6210\u4EA4\u524D15\u5929" : "\u6536\u52A0\u540E15\u5929"}`;
  if (s.page === "competition") return s.datasets.map((x) => `${x.title}\uFF1A${x.period}`).join("\n");
  if (s.page === "competition-item") return (s.filterLabels ?? []).join("\n");
  if (s.page === "best") {
    const categoryId = String(d.conditions.categoryId ?? "").trim();
    const category = categoryId ? String(d.conditions.category ?? "").trim() : "";
    return [category, `\u57FA\u51C6\u65E5\u671F ${d.conditions.baseTime}`, `\u7EDF\u8BA1\u5468\u671F \u8FC7\u53BB${d.conditions.dateType}\u5929`].filter(Boolean).join(" \xB7 ") + `
${d.period}`;
  }
  if (s.page === "intention") {
    const effect = s.datasets.find((dataset) => dataset.key === "effect" && dataset.period);
    if (!effect) return "\u5F53\u524D\u5E97\u94FA\u8FFD\u6295\u8BA1\u5212\u53D1\u73B0";
    const p2 = effect.conditions;
    return [`\u57FA\u51C6\u65E5\u671F ${p2.end}`, `\u7EDF\u8BA1\u5468\u671F \u8FC7\u53BB${p2.dateType}\u5929\uFF08${effect.period}\uFF09`, `\u8BA1\u5212 ${p2.campaignName}`, `\u5355\u5143 ${p2.adgroupName}`, "\u5BF9\u6BD4\u7EF4\u5EA6 \u8FFD\u6295\u4E0E\u975E\u8FFD\u6295"].join("\n");
  }
  return s.datasets.map((x) => x.key === "guide" ? `\u89C2\u8BCD\u6307\u5357\uFF1A${x.period} \xB7 \u5546\u54C1ID ${x.conditions.itemId}${x.conditions.related ? " \xB7 \u53EA\u770B\u5B9D\u8D1D\u76F8\u5173\u8BCD" : ""}` : `\u6F5C\u529B\u8BCD\uFF1A${x.period} \xB7 ${x.notes[0] ?? ""}`).join("\n");
}
function createScenePage(page) {
  const actions = createSceneActions(), cache = /* @__PURE__ */ new Map();
  const cpseKnown = /* @__PURE__ */ new Map();
  const goodsKnown = /* @__PURE__ */ new Map();
  const universalOpenings = /* @__PURE__ */ new Map();
  const universalKnown = /* @__PURE__ */ new Map();
  const shopKnown = /* @__PURE__ */ new Map();
  const trafficKnown = /* @__PURE__ */ new Map();
  const read10 = async (c) => {
    if (sceneRoute(c.url) !== page || !probes[page]) return null;
    const id2 = String(c.tabId ?? c.pageIdentity), old = cache.get(id2);
    if (actions.busy(c.tabId ?? null) && old?.result) return old.result;
    const s = await c.eval(probes[page]);
    try {
      validateScene(s);
    } catch {
      cache.delete(id2);
      return null;
    }
    const stamp = canonical(s);
    if (old?.stamp !== stamp) {
      cache.set(id2, { stamp });
      return null;
    }
    let datasets = s.datasets;
    if (page === "cpse" && s.cpse) {
      const previous = cpseKnown.get(id2), active11 = s.datasets[0], mode = s.cpse.mode;
      const known = previous?.account === s.account ? previous.datasets.filter((d) => d.key !== mode && canonical(d.conditions.plans) === canonical(active11.conditions.plans) && d.conditions.bizDate === s.cpse.switchDates[d.key]) : [];
      known.push(active11);
      cpseKnown.set(id2, { account: s.account, datasets: known });
      if (cpseKnown.size > 30) cpseKnown.delete(cpseKnown.keys().next().value);
      datasets = ["alipay", "cart"].map((mode2) => known.find((d) => d.key === mode2) ?? {
        key: mode2,
        title: mode2 === "alipay" ? "\u6210\u4EA4\u524D\u6536\u52A0\u8FFD\u8E2A" : "\u6536\u52A0\u540E\u6210\u4EA4\u8FFD\u8E2A",
        period: "",
        conditions: {},
        notes: [],
        sections: []
      });
    }
    if (page === "industry-flow") {
      datasets = ["hour", "day"].map((mode) => s.datasets.find((d) => d.key === mode) ?? {
        key: mode,
        title: mode === "hour" ? "\u4ECA\u65E5\u6D41\u91CF" : "\u5206\u5929\u8D8B\u52BF",
        period: "",
        conditions: {},
        notes: [],
        sections: []
      });
    }
    if (page === "traffic-analysis" && s.traffic) {
      const query = canonical([s.account, s.scope]), previous = trafficKnown.get(id2);
      const known = previous?.query === query ? previous.datasets.filter((d) => !s.datasets.some((active11) => active11.key === d.key)) : [];
      known.push(...s.datasets);
      trafficKnown.set(id2, { query, datasets: known });
      if (trafficKnown.size > 30) trafficKnown.delete(trafficKnown.keys().next().value);
      datasets = Object.entries(trafficTitles).map(([key2, title]) => known.find((d) => d.key === key2) ?? { key: key2, title, period: "", conditions: {}, notes: [], sections: [] });
    } else if (page === "traffic-analysis") {
      trafficKnown.delete(id2);
    }
    if (page === "universal-insight") {
      const query = universalChannelScope(s), previous = universalKnown.get(id2);
      const active11 = s.datasets.filter((d) => Boolean(universalChannelTitles[d.key]));
      const known = previous?.query === query ? previous.datasets.filter((d) => !active11.some((a) => a.key === d.key)) : [];
      known.push(...active11);
      universalKnown.set(id2, { query, datasets: known });
      if (universalKnown.size > 30) universalKnown.delete(universalKnown.keys().next().value);
      const channels = Object.entries(universalChannelTitles).map(([key2, title]) => known.find((d) => d.key === key2) ?? { key: key2, title, period: "", conditions: {}, notes: [], sections: [] });
      const goodsQuery = canonical([s.pageInstance, goodsScope(s)]), priorGoods = goodsKnown.get(id2);
      const goods = goodsSlots(s, priorGoods?.query === goodsQuery ? priorGoods.datasets : []);
      goodsKnown.set(id2, { query: goodsQuery, datasets: goods.filter((d) => d.sections.length).map((d) => ({ ...d, sections: d.sections.map((section) => ({ ...section, rows: [] })) })) });
      if (goodsKnown.size > 30) goodsKnown.delete(goodsKnown.keys().next().value);
      datasets = s.datasets.flatMap((d) => universalChannelTitles[d.key] ? channels : goodsTitles[d.key] ? goods : [d]);
    }
    if (page === "shop-insight" && s.shopItems) {
      const query = shopItemScope(s), previous = shopKnown.get(id2);
      const active11 = s.datasets.find((d) => d.key === s.shopItems.key);
      const known = previous?.query === query ? previous.datasets.filter((d) => d.key !== active11.key) : [];
      const filters = previous?.query === query ? { ...previous.filters } : {};
      const actual = Object.fromEntries(Object.entries(s.shopItems.filters).filter(([, v]) => Array.isArray(v) ? v.length : v !== "" && v != null));
      if (Object.keys(actual).length) filters[active11.key] = actual;
      else delete filters[active11.key];
      known.push({ ...active11, sections: active11.sections.map((section) => ({ ...section, rows: [] })) });
      shopKnown.set(id2, { query, datasets: known, filters });
      if (shopKnown.size > 30) shopKnown.delete(shopKnown.keys().next().value);
      if (Object.keys(filters).length) s.scope = { ...s.scope, itemFilters: filters };
      datasets = [...s.datasets.filter((d) => !shopItemTitles[d.key]), ...Object.entries(shopItemTitles).map(([key2, title]) => s.datasets.find((d) => d.key === key2) ?? known.find((d) => d.key === key2) ?? { key: key2, title, period: "", conditions: {}, notes: [], sections: [] })];
    }
    const key = conversationKey6(s);
    const resources = datasets.map((d) => {
      const identity14 = d.sections.length && !d.datePending ? datasetIdentity(s, d) : null;
      return {
        id: `wxt:scene:${page}:${d.key}:${identity14 ? hash([s.account, identity14.sourceIdentity]) : hash(page === "industry-flow" ? [s.account, s.scope.categoryId] : s.account) + ":pending"}`,
        title: d.title,
        type: "data-table",
        previewable: true,
        actions: [{ id: "download", type: "download", capability: ACTION13, label: "\u5BFC\u51FA", defaultState: d.unavailable === "unselected" || d.unavailable === "empty" ? "disabled" : "ready", tooltip: d.unavailable === "unselected" ? "\u8BF7\u5148\u9009\u62E9\u5173\u952E\u8BCD" : d.unavailable === "empty" ? s.marketTab === "item" ? "\u5F53\u524D\u8303\u56F4\u6682\u65E0\u6570\u636E" : page === "traffic-analysis" || (["shop-insight", "item-insight", "channel-insight", "grass-effect", "universal-insight"].includes(page) || page.startsWith("crowd-")) ? "\u5F53\u524D\u8303\u56F4\u6682\u65E0\u6570\u636E" : "\u5F53\u524D\u5173\u952E\u8BCD\u6682\u65E0\u6570\u636E" : void 0, payload: { snapshot: s, datasetKey: d.key, ...identity14 ? { expected: d } : {} }, metadata: {
          initialProgress: 8,
          blockInteraction: needsInteraction(d) || page === "shop-insight" && Boolean(shopItemTitles[d.key]) && s.shopItems?.key !== d.key || Boolean(d.datePending) || page === "universal-insight" && Boolean(universalChannelTitles[d.key] || goodsTitles[d.key]) && !s.datasets.some((active11) => active11.key === d.key) || page === "traffic-analysis" && s.datasets[0].key !== d.key || page === "cpse" && s.cpse?.mode !== d.key || page === "industry-flow" && s.datasets[0].key !== d.key,
          cancelOnDeactivate: true,
          cancelCapability: CANCEL13,
          cancelActionId: "cancel-scene",
          silentCancelErrorCodes: "ACTION_CANCELLED",
          runningMessage: `\u6B63\u5728\u51C6\u5907${d.title}`,
          runningLabel: "\u5BFC\u51FA\u4E2D",
          doneLabel: "\u9884\u89C8",
          doneTooltip: "\u5DF2\u5BFC\u51FA\uFF0C\u70B9\u51FB\u9884\u89C8",
          errorLabel: "\u91CD\u8BD5",
          referenceOutputFromCache: true,
          ...identity14 ? { cacheResourceKind: identity14.resourceKind, cacheSourceIdentity: identity14.sourceIdentity, cacheDateBucket: false, cacheLabel: d.title } : {}
        } }],
        metadata: { cardActionId: "download", doneAction: "preview" }
      };
    });
    const conditionLine = sceneConditions(s).split(page === "traffic-analysis" ? / · |\n|；(?=类目：)/ : / · |\n/).join("  \n");
    const result = { data: s, viewModel: {
      schemaVersion: 1,
      site: "generic",
      platform: "taobao-family",
      module: `wxt-scene-${page}`,
      pageType: "seller-admin",
      identity: { key, stableKey: key, sourceUrl: c.url, sourceTitle: `\u4E07\u76F8\u53F0 \xB7 ${sceneTitle(s)}`, entityType: "report", entityId: page },
      scope: { entityKey: key, cacheKey: datasetIdentity(s, s.datasets[0]).targetKey },
      refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
      card: { title: ["shop-insight", "item-insight", "channel-insight", "grass-effect", "universal-insight"].includes(page) || page.startsWith("crowd-") || page === "traffic-analysis" || page.startsWith("industry-") || page === "market-competition" ? "\u4E07\u76F8\u53F0 > \u6D1E\u5BDF" : "\u4E07\u76F8\u53F0 > \u573A\u666F\u7ED3\u6848", info: { title: sceneTitle(s), tags: [s.shopName, ...page === "shop-insight" ? [`\u7EDF\u8BA1\u65E5\u671F\uFF1A${s.datasets[0].period}`] : page === "competition" ? ["\u7ADE\u4E89\u6E17\u900F\uFF1A\u8FD17\u65E5"] : page === "item-insight" ? (s.filterLabels ?? []).filter((label) => label.startsWith("\u6807\u6746\uFF1A") && label.slice(3).trim()) : []] }, sections: [{ id: "scene-exports", kind: "resources", title: "\u5BFC\u51FA\u62A5\u8868", resourceIds: resources.map((r) => r.id) }] },
      resources,
      references: resources.map((r) => ({ token: `@${r.title}`, label: r.title, resourceId: r.id, bindToResource: true, onPrepareError: "stop" })),
      suggestions: datasets.flatMap((d, i) => d.unavailable || page === "universal-insight" && !["overview", s.datasets.find((d2) => universalChannelTitles[d2.key])?.key, "customers"].includes(d.key) ? [] : [{ id: `analyze-${d.key}`, ...sceneQuestion2(page, d), requiredResources: [{ resourceId: resources[i].id, actionId: "download" }] }]),
      message: (conditionLine ? conditionLine + "\n\n" : "") + (page === "industry-flow" ? "\u53E6\u4E00\u65F6\u95F4\u89C6\u89D2\u7684\u65E5\u671F\u5728\u5207\u6362\u8BFB\u53D6\u540E\u786E\u8BA4\u3002\n\n" : "") + (page === "market-competition" && s.marketTab !== "item" && datasets.some((d) => d.unavailable === "unselected") ? "\u8BF7\u5148\u5728\u9875\u9762\u9009\u62E9\u5173\u952E\u8BCD\uFF0C\u518D\u4E0B\u8F7D\u7EC6\u5206\u5E02\u573A\u4E0E\u5B9D\u8D1D\u5BF9\u6BD4\u3002\n\n" : page === "market-competition" && s.marketTab !== "item" && datasets.some((d) => d.unavailable === "empty") ? "\u5F53\u524D\u5173\u952E\u8BCD\u6682\u65E0\u6570\u636E\uFF0C\u7EC6\u5206\u5E02\u573A\u4E0E\u5B9D\u8D1D\u5BF9\u6BD4\u4E0D\u53EF\u4E0B\u8F7D\u3002\n\n" : "") + (datasets.every((d) => d.unavailable) ? ["shop-insight", "item-insight", "channel-insight", "grass-effect", "universal-insight"].includes(page) || page.startsWith("crowd-") ? "\u5F53\u524D\u8303\u56F4\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u6570\u636E\u3002" : "\u5F53\u524D\u6682\u65E0\u53EF\u5BFC\u51FA\u7684\u7ADE\u4E89\u6570\u636E\uFF0C\u53EF\u5F85\u7F51\u7AD9\u6570\u636E\u5C31\u7EEA\u540E\u518D\u4E0B\u8F7D\u3002" : `\u7528 ${datasets.filter((d) => !d.unavailable).map((d) => `**\`@${d.title}\`**`).join(" \u6216 ")} \u5206\u6790${page === "cpse" ? "\u79CD\u8349\u6548\u679C" : page === "intention" ? "\u610F\u56FE\u8FFD\u6295\u6548\u679C\u4E0E\u673A\u4F1A" : page === "crowd-insight" ? "\u4EBA\u7FA4\u8D44\u4EA7\u4E0E\u7ECF\u8425\u529B" : page === "crowd-management" ? "\u4EBA\u7FA4\u89C4\u6A21\u4E0E\u6709\u6548\u671F" : page === "shop-insight" ? "\u5E97\u94FA\u7ECF\u8425\u53D8\u5316\u3001\u8D27\u54C1\u7ED3\u6784\u3001\u7C7B\u76EE\u673A\u4F1A\u4E0E\u5546\u54C1\u8868\u73B0" : page === "item-insight" ? "\u5F53\u524D\u5546\u54C1\u7684\u6210\u957F\u3001\u6D41\u91CF\u4E0E\u8BA1\u5212\u8868\u73B0" : page === "channel-insight" ? "\u573A\u666F\u6295\u5165\u3001\u4EF7\u503C\u4E0E\u7EC4\u5408\u6548\u7387" : page === "grass-effect" ? "\u79CD\u8349\u7684\u5468\u671F\u4E0E\u573A\u666F\u5F71\u54CD" : page === "universal-insight" ? "\u7ECF\u8425\u8868\u73B0\u3001\u6E20\u9053\u8D21\u732E\u3001\u65B0\u8001\u5BA2\u4E0E\u8D27\u54C1\u8868\u73B0" : "\u5F53\u524D\u9875\u9762\u6570\u636E"}\u3002`),
      interaction: { composerEnabled: true }
    } };
    if (page === "universal-insight") {
      if (!universalOpenings.has(key)) universalOpenings.set(key, result.viewModel.message);
      result.viewModel.message = universalOpenings.get(key);
    }
    cache.set(id2, { stamp, result });
    if (cache.size > 30) cache.delete(cache.keys().next().value);
    return result;
  };
  return {
    id: `wxt:scene-${page}`,
    match: (c) => sceneRoute(c.url) === page,
    extract: async (c) => {
      try {
        while (sceneRoute(c.url) === page) {
          const result = await read10(c);
          if (result) return result;
          await c.sleep(1500);
          if (sceneRoute(String(await c.eval("location.href"))) !== page) break;
        }
      } catch {
      }
      return null;
    },
    actions: { [ACTION13]: actions.run, [CANCEL13]: actions.run },
    observations: (c) => sceneRoute(c.url) === page ? [...page === "traffic-analysis" ? [{ id: "traffic-dates", mode: "network-response", lifecycle: "page", request: { urlIncludes: ["/cube/triggerDynamicModule"] } }] : [], { id: "scene-state", mode: "poll", lifecycle: "page", intervalMs: 1500, runImmediately: true }] : [],
    observe: async (c) => {
      if (page === "traffic-analysis" && c.event.mode === "network-response") {
        const script = trafficDateScript(c.event);
        if (script) await c.eval(script);
        return null;
      }
      return c.event.mode === "poll" ? read10(c) : null;
    }
  };
}
var scenePages = Object.keys(probes).map(createScenePage);

// packages/tx/wxt/index.ts
var route2 = (url) => {
  const scene = sceneRoute(url);
  return matches(url) ? "keyword-association" : matches3(url) ? "hky-manage" : matches4(url) ? "shortvideo-manage" : matches5(url) ? "union-manage" : matches6(url) ? "shop-manage" : matches7(url) ? "display-manage" : matches8(url) ? "search-manage" : matches9(url) ? "home" : matches2(url) ? "creative-rank" : scene && probes[scene] ? scene : isGrowth(url) ? "site-growth" : isOnesite(url) ? "onesite" : isCampaignReport(url) ? "campaign-report" : isCrowdReport(url) ? "crowd-report" : route(url);
};
var navigationScope = (url) => {
  const page = route2(url);
  if (page !== "intention") return page;
  const params = new URLSearchParams(new URL(url).hash.split("?")[1] ?? "");
  return `${page}:${params.get("tab") === "off" ? "off" : "on"}`;
};
var wxtPlatformPackage = {
  dataQueryScenes: { alimama: queryScene },
  dataQueries: wxtDataQueries,
  manifest: wxtManifest,
  pages: [associationPage, hkyManagePage, shortvideoManagePage, unionManagePage, shopManagePage, displayManagePage, searchManagePage, homePage, creativeRankPage, ...scenePages, unionReportPage, acquisitionReportPage, customPromotionReportPage, shortvideoReportPage, growthPage, siteReportPage, accountReportPage, onesitePage, campaignReportPage, crowdReportPage, itemReportPage, contentReportPage, keywordReportPage, adgroupReportPage, realtimeReportPage, areaReportPage, creativeReportPage],
  canOpenSidePanel: ({ url }) => requiresPageProbe(url) ? { openable: false, pageProbe: { script: OPENING_PROBE } } : { openable: route2(url) !== null },
  resolveSidePanelNavigation: ({ previousUrl, url }) => !route2(url) ? { openable: false } : { openable: true, action: navigationScope(previousUrl) !== navigationScope(url) ? "reload" : previousUrl === url ? "keep" : "update" }
};
var wxt_default = wxtPlatformPackage;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  wxtPlatformPackage
});
