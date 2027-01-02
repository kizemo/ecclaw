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

// packages/tx/qianniu/index.ts
var qianniu_exports = {};
__export(qianniu_exports, {
  QIANNIU_CHAT_EXPORT_CAPABILITY: () => QIANNIU_CHAT_EXPORT_CAPABILITY,
  QIANNIU_CHAT_FIRST_100_LIMIT: () => QIANNIU_CHAT_FIRST_100_LIMIT,
  QIANNIU_CHAT_OBSERVATIONS: () => QIANNIU_CHAT_OBSERVATIONS,
  QIANNIU_CHAT_RANGE_SELECTION_THRESHOLD: () => QIANNIU_CHAT_RANGE_SELECTION_THRESHOLD,
  QIANNIU_CHAT_RECORD_OUTPUT_FIELDS: () => QIANNIU_CHAT_RECORD_OUTPUT_FIELDS,
  QIANNIU_CHAT_RECORD_PATH: () => QIANNIU_CHAT_RECORD_PATH,
  QIANNIU_MESSAGE_API: () => QIANNIU_MESSAGE_API,
  QIANNIU_MTOP_REQUEST_DELAY_MAX_MS: () => QIANNIU_MTOP_REQUEST_DELAY_MAX_MS,
  QIANNIU_MTOP_REQUEST_DELAY_MIN_MS: () => QIANNIU_MTOP_REQUEST_DELAY_MIN_MS,
  QIANNIU_PAGE_CONTEXT_PROBE_JS: () => QIANNIU_PAGE_CONTEXT_PROBE_JS,
  buildQianniuAnalysisSuggestion: () => buildQianniuAnalysisSuggestion,
  buildQianniuChatWorkbookSheet: () => buildQianniuChatWorkbookSheet,
  buildQianniuMessageRequestSource: () => buildQianniuMessageRequestSource,
  buildQianniuViewModel: () => buildQianniuViewModel,
  collectQianniuChatRecordsViaMtop: () => collectQianniuChatRecordsViaMtop,
  createQianniuMtopCollectorRuntime: () => createQianniuMtopCollectorRuntime,
  default: () => qianniu_default,
  isQianniuChatRecordUrl: () => isQianniuChatRecordUrl,
  isQianniuContentInspirationUrl: () => isQianniuContentInspirationUrl,
  isQianniuUrl: () => isQianniuUrl,
  matchQianniuChatRecordsPage: () => matchQianniuChatRecordsPage,
  normalizeQianniuChatRecordDataset: () => normalizeQianniuChatRecordDataset,
  normalizeQianniuPageContext: () => normalizeQianniuPageContext,
  normalizeQianniuPageProbe: () => normalizeQianniuPageProbe,
  observeQianniuChatData: () => observeQianniuChatData,
  parseQianniuMessagePage: () => parseQianniuMessagePage,
  qianniuChatObservations: () => qianniuChatObservations,
  qianniuChatRecordsPage: () => qianniuChatRecordsPage,
  qianniuContentInspirationPage: () => qianniuContentInspirationPage,
  qianniuMtopRequestDelayMs: () => qianniuMtopRequestDelayMs,
  qianniuPage: () => qianniuChatRecordsPage,
  qianniuPlatformPackage: () => qianniuPlatformPackage,
  recordsFromQianniuMessagePage: () => recordsFromQianniuMessagePage,
  resetQianniuChatState: () => resetQianniuChatState,
  runQianniuChatAction: () => runQianniuChatAction,
  seedQianniuPageState: () => seedQianniuPageState,
  selectQianniuChatExportDataset: () => selectQianniuChatExportDataset
});
module.exports = __toCommonJS(qianniu_exports);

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
      const expression = (waitMs) => pageIdentityExpression(url, read3, waitMs);
      const page = await context.evaluate(expression(Math.min(2e4, Math.max(0, context.timeoutMs - 1e3))));
      let actor = context.identity ?? (page.loginUserId && page.sellerNick ? { loginUserId: page.loginUserId, sellerNick: page.sellerNick } : void 0);
      if (!actor) actor = workbenchIdentity(await context.readDocument("https://myseller.taobao.com/home.htm"));
      const shop = details ? await context.evaluate(details(Math.max(1, context.timeoutMs - 1e3))) : void 0;
      const identity2 = confirmSceneIdentity({ ...page, ...shop }, actor);
      return { identity: identity2, guardExpression: `(async () => {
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

// packages/tx/qianniu/query-scene.ts
var queryScene = merchantQueryScene("https://myseller.taobao.com/home.htm", `
  const user = window.QN_WORKBENCH_CFG?.user, shop = window.QN_WORKBENCH_CFG?.shopInfo;
  loginUserId = id(user?.userid); sellerNick = text(user?.nick); shopName = text(shop?.shopName);
  return !!loginUserId && !!shopName;
`);

// packages/tx/qianniu/data-queries/get-signed-pool-list.ts
function createGetSignedPoolListRuntime() {
  const query = async function getSignedPoolList() {
    const BASE_URL = typeof process !== "undefined" && process.env && process.env.SALE_API_BASE || "https://sale.taobao.com";
    const tbToken = window._tb_token_ || document.cookie.split(";").map((c) => c.trim().split("=")).find((c) => c[0] === "_tb_token_")?.[1];
    if (!tbToken) throw new Error("\u672A\u83B7\u53D6\u5230\u767B\u5F55\u51ED\u8BC1\uFF0C\u8BF7\u786E\u8BA4\u5DF2\u767B\u5F55\u5343\u725B\u5E76\u6709\u6743\u9650\u8BBF\u95EE\u81EA\u52A8\u8DDF\u4EF7\u9875\u9762");
    const request = async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1e4);
      try {
        const resp = await fetch(`${BASE_URL}/priceTrusteeship/signedPoolList.do?_tb_token_=${tbToken}`, {
          method: "GET",
          credentials: "include",
          signal: controller.signal
        });
        if (resp.status === 429) throw new Error("\u63A5\u53E3\u9650\u6D41\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const res = await resp.json();
        if (!res.success) throw new Error(res.message || res.structErrorMessage || "\u8BF7\u6C42\u5931\u8D25");
        return { ok: true, data: res.data };
      } finally {
        clearTimeout(timer);
      }
    };
    try {
      return await request();
    } catch (error) {
      await new Promise((resolve) => setTimeout(resolve, 1e3));
      return request();
    }
  };
  return { query };
}
var getSignedPoolListQuery = {
  scene: "myseller",
  description: "\u5343\u725B\u81EA\u52A8\u8DDF\u4EF7-\u5DF2\u7B7E\u7EA6\u6D3B\u52A8\u6C60",
  args: {},
  buildExpression(args) {
    return `(${createGetSignedPoolListRuntime.toString()})().query(${JSON.stringify(args)})`;
  }
};

// packages/tx/qianniu/data-queries/qianniu-review-list.ts
function createQianniuReviewListRuntime() {
  const record2 = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  const pause2 = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const randomDelay = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
  function failure(response) {
    const codes = record2(response) && Array.isArray(response.ret) ? response.ret.join(" ") : "";
    if (/FAIL_SYS_SESSION_EXPIRED|FAIL_SYS_LOGIN|SESSION_EXPIRED/i.test(codes)) {
      throw new Error("LOGIN_REQUIRED: \u767B\u5F55\u5DF2\u5931\u6548\uFF0C\u8BF7\u5728\u5343\u725B\u5B8C\u6210\u767B\u5F55\u540E\u518D\u67E5\u8BE2\u8BC4\u4EF7");
    }
    if (/RGV587|USER_VALIDATE|CAPTCHA|TRAFFIC_LIMIT|FLOW_LIMIT/i.test(codes)) {
      throw new Error("RISK_CONTROL: \u8BC4\u4EF7\u67E5\u8BE2\u9700\u8981\u5B89\u5168\u9A8C\u8BC1\uFF0C\u8BF7\u5728\u5343\u725B\u5B8C\u6210\u9A8C\u8BC1\u540E\u518D\u67E5\u8BE2");
    }
    if (/NO_PERMISSION|NO_AUTH|ILLEGAL_ACCESS|ACCESS_DENIED/i.test(codes)) {
      throw new Error("PLATFORM_PERMISSION_DENIED: \u5F53\u524D\u8D26\u53F7\u6CA1\u6709\u8BC4\u4EF7\u67E5\u8BE2\u6743\u9650\uFF0C\u8BF7\u786E\u8BA4\u5E97\u94FA\u6743\u9650");
    }
    throw new Error("\u8BC4\u4EF7\u6570\u636E\u83B7\u53D6\u5931\u8D25\uFF0C\u672C\u6B21\u67E5\u8BE2\u5DF2\u505C\u6B62\uFF0C\u8BF7\u7A0D\u540E\u91CD\u65B0\u67E5\u8BE2");
  }
  async function query(input) {
    if (!record2(input) || Object.keys(input).some((key) => !["search", "hasPic", "page", "pageSize", "all"].includes(key))) {
      throw new Error("\u5F53\u524D\u4EC5\u652F\u6301\u641C\u7D22\u3001\u6709\u56FE\u7247\u7B5B\u9009\u3001\u9875\u7801\u3001\u6BCF\u9875\u6761\u6570\u548C\u5168\u90E8\u67E5\u8BE2");
    }
    const search = input.search === void 0 ? "" : input.search;
    const hasPic = input.hasPic === void 0 ? false : input.hasPic;
    const all = input.all === void 0 ? false : input.all;
    const page = input.page === void 0 ? 1 : input.page;
    const pageSize = input.pageSize === void 0 ? 20 : input.pageSize;
    if (typeof search !== "string") throw new Error("\u641C\u7D22\u5185\u5BB9\u8BF7\u4F7F\u7528\u6587\u5B57\uFF0C\u5546\u54C1\u6216\u8BA2\u5355\u7F16\u53F7\u4E5F\u8BF7\u4FDD\u7559\u4E3A\u5B57\u7B26\u4E32");
    if (typeof hasPic !== "boolean" || typeof all !== "boolean") throw new Error("\u6709\u56FE\u7247\u7B5B\u9009\u548C\u5168\u90E8\u67E5\u8BE2\u8BF7\u4F7F\u7528\u5E03\u5C14\u503C");
    if (typeof page !== "number" || !Number.isSafeInteger(page) || page < 1) throw new Error("\u9875\u7801\u5FC5\u987B\u662F\u5927\u4E8E\u96F6\u7684\u6574\u6570");
    if (typeof pageSize !== "number" || ![5, 10, 20].includes(pageSize)) throw new Error("\u6BCF\u9875\u6761\u6570\u4EC5\u652F\u6301 5\u300110 \u6216 20 \u6761");
    if (all && page !== 1) throw new Error("\u67E5\u8BE2\u5168\u90E8\u8BC4\u4EF7\u5FC5\u987B\u4ECE\u7B2C\u4E00\u9875\u5F00\u59CB");
    const win = window;
    const identity2 = () => JSON.stringify([
      location.origin,
      performance.timeOrigin,
      win.QN_WORKBENCH_CFG?.user?.userid,
      win.QN_WORKBENCH_CFG?.user?.nick,
      win.QN_WORKBENCH_CFG?.shopInfo?.shopName
    ]);
    if (location.origin !== "https://myseller.taobao.com" || !win.QN_WORKBENCH_CFG?.user?.userid || !win.QN_WORKBENCH_CFG?.shopInfo?.shopName) {
      throw new Error("LOGIN_REQUIRED: \u8BF7\u5148\u5728\u5343\u725B\u5B8C\u6210\u5E97\u94FA\u767B\u5F55\uFF0C\u518D\u67E5\u8BE2\u8BC4\u4EF7");
    }
    const expectedIdentity = identity2();
    const deadline = Date.now() + (all ? 105e3 : 25e3);
    function check() {
      if (identity2() !== expectedIdentity) throw new Error("TARGET_IDENTITY_CHANGED: \u5F53\u524D\u5E97\u94FA\u6216\u9875\u9762\u5DF2\u53D8\u5316\uFF0C\u8BC4\u4EF7\u67E5\u8BE2\u5DF2\u505C\u6B62");
      if (Date.now() >= deadline) throw new Error("\u8BC4\u4EF7\u67E5\u8BE2\u7528\u65F6\u8FC7\u957F\uFF0C\u672A\u53D6\u5F97\u5B8C\u6574\u7ED3\u679C\uFF0C\u8BF7\u7F29\u5C0F\u641C\u7D22\u8303\u56F4\u6216\u6309\u9875\u67E5\u8BE2");
    }
    const readyDeadline = Math.min(deadline, Date.now() + 1e4);
    while (typeof win.lib?.mtop?.request !== "function" && Date.now() < readyDeadline) {
      check();
      await pause2(200);
    }
    if (typeof win.lib?.mtop?.request !== "function") throw new Error("\u5343\u725B\u9875\u9762\u5C1A\u672A\u51C6\u5907\u597D\uFF0C\u8BF7\u7B49\u5F85\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u540E\u518D\u67E5\u8BE2\u8BC4\u4EF7");
    const filters2 = { search: search.trim(), hasPic, dateRange: [null, null] };
    const reviews = [];
    const seen = /* @__PURE__ */ new Set();
    let total;
    let current = page;
    let fetchedPages = 0;
    for (; ; ) {
      check();
      if (current > 1) await pause2(randomDelay(400, 800));
      await pause2(randomDelay(1200, 2e3));
      check();
      const business = {
        pageType: "rateWait4PC",
        pagination: { current, pageSize },
        content: hasPic ? ["hasPic"] : [],
        dateRange: filters2.dateRange,
        search: filters2.search
      };
      let response;
      try {
        response = await win.lib.mtop.request({
          api: "mtop.rm.sellercenter.list.data.pc",
          v: "1.0",
          type: "post",
          dataType: "json",
          timeout: Math.min(15e3, deadline - Date.now()),
          data: { jsonBody: JSON.stringify(business) }
        });
      } catch (error) {
        check();
        failure(error);
      }
      check();
      if (!record2(response) || !Array.isArray(response.ret) || !response.ret.some((value) => typeof value === "string" && value.startsWith("SUCCESS::")) || !record2(response.data) || response.data.success !== true) failure(response);
      const data = response.data.data;
      const pagination = record2(data) ? data.pagination : void 0;
      if (!record2(data) || !Array.isArray(data.dataSource) || !record2(pagination) || !Number.isSafeInteger(pagination.total) || pagination.total < 0 || pagination.current !== current || pagination.pageSize !== pageSize) {
        throw new Error("\u8BC4\u4EF7\u6570\u636E\u6216\u9875\u7801\u672A\u80FD\u6B63\u786E\u8BFB\u53D6\uFF0C\u672C\u6B21\u67E5\u8BE2\u5DF2\u505C\u6B62");
      }
      if (total !== void 0 && pagination.total !== total) throw new Error("\u67E5\u8BE2\u671F\u95F4\u8BC4\u4EF7\u603B\u6570\u53D1\u751F\u53D8\u5316\uFF0C\u672A\u53D6\u5F97\u5B8C\u6574\u7ED3\u679C\uFF0C\u8BF7\u91CD\u65B0\u67E5\u8BE2");
      total = pagination.total;
      const expectedCount = Math.max(0, Math.min(pageSize, total - (current - 1) * pageSize));
      if (data.dataSource.length !== expectedCount) throw new Error("\u5F53\u524D\u9875\u8BC4\u4EF7\u6570\u91CF\u4E0D\u5B8C\u6574\uFF0C\u672C\u6B21\u67E5\u8BE2\u5DF2\u505C\u6B62");
      for (const row2 of data.dataSource) {
        const feedId = record2(row2) && record2(row2.rateContent) && record2(row2.rateContent.mainRate) ? row2.rateContent.mainRate.feedId : void 0;
        if (!record2(row2) || !(typeof feedId === "string" && feedId.trim() || typeof feedId === "number" && Number.isSafeInteger(feedId))) {
          throw new Error("\u8BC4\u4EF7\u660E\u7EC6\u672A\u80FD\u6B63\u786E\u8BFB\u53D6\uFF0C\u672C\u6B21\u67E5\u8BE2\u5DF2\u505C\u6B62");
        }
        const id = String(feedId);
        if (seen.has(id)) throw new Error("\u5206\u9875\u51FA\u73B0\u91CD\u590D\u8BC4\u4EF7\uFF0C\u672A\u53D6\u5F97\u5B8C\u6574\u7ED3\u679C\uFF0C\u672C\u6B21\u67E5\u8BE2\u5DF2\u505C\u6B62");
        seen.add(id);
        reviews.push(row2);
      }
      fetchedPages += 1;
      if (!all || current * pageSize >= total) break;
      current += 1;
    }
    return {
      ok: true,
      filters: filters2,
      all,
      pagination: { startPage: page, endPage: current, pageSize, total },
      fetchedPages,
      returnedCount: reviews.length,
      complete: page === 1 && reviews.length === total,
      hasMore: current * pageSize < total,
      reviews
    };
  }
  return { query };
}
var qianniuReviewListQuery = {
  scene: "myseller",
  description: "\u5343\u725B\u4EA4\u6613\u8BC4\u4EF7\u7BA1\u7406\uFF1A\u641C\u7D22\u4E70\u5BB6\u8BC4\u4EF7\u3001\u7B5B\u9009\u6709\u56FE\u7247\u8BC4\u4EF7\uFF0C\u652F\u6301\u6309\u9875\u6216\u5168\u90E8\u67E5\u8BE2",
  args: {
    search: "\u53EF\u9009\uFF1B\u8BC4\u4EF7\u5173\u952E\u8BCD\u3001\u4E70\u5BB6\u6635\u79F0\u3001\u8BA2\u5355\u7F16\u53F7\u6216\u5546\u54C1 ID\uFF0C\u4F7F\u7528\u5B57\u7B26\u4E32",
    hasPic: "\u53EF\u9009 boolean\uFF0C\u9ED8\u8BA4 false\uFF1Btrue \u4EC5\u67E5\u8BE2\u6709\u56FE\u7247\u7684\u8BC4\u4EF7",
    page: "\u53EF\u9009\u6B63\u6574\u6570\uFF0C\u9ED8\u8BA4 1\uFF1Ball=true \u65F6\u5FC5\u987B\u4E3A 1",
    pageSize: "\u53EF\u9009 5/10/20\uFF0C\u9ED8\u8BA4 20",
    all: "\u53EF\u9009 boolean\uFF0C\u9ED8\u8BA4 false\uFF1Btrue \u4ECE\u7B2C\u4E00\u9875\u4E32\u884C\u8BFB\u53D6\u5168\u90E8\uFF0C\u5916\u5C42 timeout_ms \u8BF7\u4F20 120000"
  },
  buildExpression(args) {
    return `(${createQianniuReviewListRuntime.toString()})().query(${JSON.stringify(args)})`;
  }
};

// packages/tx/qianniu/data-queries/index.ts
var qianniuDataQueries = {
  "get-signed-pool-list": getSignedPoolListQuery,
  "qianniu-review-list": qianniuReviewListQuery
};

// packages/tx/qianniu/customer-service/chat-records/actions.ts
var QIANNIU_CHAT_EXPORT_CAPABILITY = "qianniu.chat-records.export";
var QIANNIU_CHAT_RANGE_SELECTION_THRESHOLD = 120;
var QIANNIU_CHAT_FIRST_100_LIMIT = 100;

// packages/tx/qianniu/customer-service/chat-records/mtop-collector.ts
var import_plugins3 = require("@dabi/plugins");

// packages/tx/qianniu/customer-service/chat-records/observation.ts
var import_node_buffer = require("node:buffer");
var import_plugins2 = require("@dabi/plugins");

// packages/tx/qianniu/match.ts
var import_plugins = require("@dabi/plugins");
var QIANNIU_HOSTNAME = "myseller.taobao.com";
var QIANNIU_MATCH_RULES = {
  includeHosts: [QIANNIU_HOSTNAME]
};
function isQianniuUrl(value) {
  return (0, import_plugins.matchURL)(value, QIANNIU_MATCH_RULES).matched;
}

// packages/tx/qianniu/customer-service/chat-records/match.ts
var QIANNIU_CHAT_RECORD_PATH = "/home.htm/app-customer-service/toolpage/message";
function isQianniuChatRecordUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && (isQianniuUrl(value) && url.pathname.toLowerCase() === QIANNIU_CHAT_RECORD_PATH || url.hostname === "market.m.taobao.com" && url.pathname === "/app/qn/im-history-search/index.html");
  } catch {
    return false;
  }
}
function matchQianniuChatRecordsPage(context) {
  return isQianniuChatRecordUrl(context.url);
}

// packages/tx/qianniu/customer-service/chat-records/model.ts
var QIANNIU_CHAT_RECORD_OUTPUT_FIELDS = [
  "shopName",
  "accountName",
  "queryCustomerNickname",
  "queryEmployeeAccount",
  "queryStartDate",
  "queryEndDate",
  "conversationName",
  "conversationId",
  "messageId",
  "sentAt",
  "senderName",
  "senderRole",
  "messageType",
  "content"
];
function cleanString(value) {
  return typeof value === "string" ? value.trim() : "";
}
function nullableString(value) {
  const cleaned = cleanString(value);
  return cleaned || null;
}
function finiteNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}
function normalizeTopRightTexts(value) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 50).map((item) => {
    const raw = item && typeof item === "object" ? item : {};
    return {
      text: cleanString(raw.text),
      tagName: cleanString(raw.tagName),
      domPath: cleanString(raw.domPath),
      top: finiteNumber(raw.top),
      left: finiteNumber(raw.left)
    };
  }).filter((item) => Boolean(item.text));
}
function normalizeQianniuPageProbe(value) {
  const context = normalizeQianniuPageContext(value);
  if (!context || !value || typeof value !== "object") return null;
  const raw = value;
  return {
    ...context,
    accountName: cleanString(raw.accountName),
    topRightTexts: normalizeTopRightTexts(raw.topRightTexts)
  };
}
function normalizeQianniuPageContext(value) {
  if (!value || typeof value !== "object") return null;
  const raw = value;
  const url = typeof raw.url === "string" ? raw.url.trim() : "";
  if (!isQianniuUrl(url) && !isQianniuChatRecordUrl(url)) return null;
  const readyState = raw.readyState === "loading" || raw.readyState === "interactive" || raw.readyState === "complete" ? raw.readyState : "loading";
  return {
    url,
    title: typeof raw.title === "string" ? raw.title.trim() : "",
    readyState
  };
}
function inferQianniuShopName(page) {
  return page.topRightTexts.find((item) => /shopName/iu.test(item.domPath))?.text ?? "";
}
function inferQianniuAccountName(page) {
  return page.topRightTexts.find((item) => /userName/iu.test(item.domPath))?.text || page.accountName || "";
}
function normalizeSenderRole(value) {
  return value === "self" || value === "counterparty" || value === "system" || value === "unknown" ? value : "unknown";
}
function normalizeConversations(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const raw = item && typeof item === "object" ? item : {};
    return {
      id: cleanString(raw.id),
      displayName: cleanString(raw.displayName),
      userId: cleanString(raw.userId)
    };
  }).filter((item) => Boolean(item.id));
}
function normalizeQianniuChatRecordDataset(value) {
  if (!value || typeof value !== "object") return null;
  const raw = value;
  const rawQuery = raw.query && typeof raw.query === "object" ? raw.query : {};
  const rawMessagePagination = raw.messagePagination && typeof raw.messagePagination === "object" ? raw.messagePagination : null;
  const rawMessageRequest = raw.messageRequestTemplate && typeof raw.messageRequestTemplate === "object" ? raw.messageRequestTemplate : null;
  const records = Array.isArray(raw.records) ? raw.records.map((item) => {
    const entry = item && typeof item === "object" ? item : {};
    return {
      shopName: cleanString(entry.shopName),
      accountName: cleanString(entry.accountName),
      queryCustomerNickname: cleanString(entry.queryCustomerNickname),
      queryEmployeeAccount: cleanString(entry.queryEmployeeAccount),
      queryStartDate: cleanString(entry.queryStartDate),
      queryEndDate: cleanString(entry.queryEndDate),
      conversationName: cleanString(entry.conversationName),
      conversationId: cleanString(entry.conversationId),
      messageId: cleanString(entry.messageId),
      sentAt: cleanString(entry.sentAt),
      senderName: cleanString(entry.senderName),
      senderRole: normalizeSenderRole(entry.senderRole),
      messageType: cleanString(entry.messageType),
      content: cleanString(entry.content)
    };
  }).filter((item) => Boolean(item.messageId)) : [];
  return {
    shopName: cleanString(raw.shopName),
    accountName: cleanString(raw.accountName),
    query: {
      customerNickname: nullableString(rawQuery.customerNickname),
      employeeAccount: nullableString(rawQuery.employeeAccount),
      startDate: nullableString(rawQuery.startDate),
      endDate: nullableString(rawQuery.endDate)
    },
    conversations: normalizeConversations(raw.conversations),
    messageRequestTemplate: rawMessageRequest ? {
      api: cleanString(rawMessageRequest.api),
      version: cleanString(rawMessageRequest.version) || "1.0",
      userNick: cleanString(rawMessageRequest.userNick),
      cursor: cleanString(rawMessageRequest.cursor),
      forward: rawMessageRequest.forward !== false && cleanString(rawMessageRequest.forward).toLowerCase() !== "false",
      count: Math.max(1, Math.trunc(finiteNumber(rawMessageRequest.count)) || 100),
      needRecalledContent: rawMessageRequest.needRecalledContent !== false && cleanString(rawMessageRequest.needRecalledContent).toLowerCase() !== "false"
    } : null,
    messagePagination: rawMessagePagination ? {
      conversationId: cleanString(rawMessagePagination.conversationId),
      hasMore: rawMessagePagination.hasMore === true || cleanString(rawMessagePagination.hasMore).toLowerCase() === "true",
      nextCursor: nullableString(rawMessagePagination.nextCursor)
    } : null,
    conversationCount: Math.max(0, Math.trunc(finiteNumber(raw.conversationCount))),
    capturedConversationCount: Math.max(0, Math.trunc(finiteNumber(raw.capturedConversationCount))),
    records
  };
}

// packages/tx/qianniu/customer-service/chat-records/probe.ts
var QIANNIU_PAGE_CONTEXT_PROBE_JS = `(() => {
  const text = value => value == null ? '' : String(value).replace(/\\s+/g, ' ').trim();
  const visible = node => {
    if (!node || !node.getBoundingClientRect) return false;
    const rect = node.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    const style = getComputedStyle(node);
    return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
  };
  const compactClass = node => text(node && node.className).split(' ').filter(Boolean).slice(0, 3).join('.');
  const path = node => {
    const parts = [];
    let current = node;
    for (let depth = 0; current && current.nodeType === 1 && depth < 4; depth += 1) {
      const tag = String(current.tagName || '').toLowerCase();
      const id = text(current.id);
      const cls = compactClass(current);
      parts.unshift(tag + (id ? '#' + id : '') + (cls ? '.' + cls : ''));
      current = current.parentElement;
    }
    return parts.join(' > ');
  };
  // \u72EC\u7ACB\u804A\u5929\u9875\u6CA1\u6709\u5916\u5C42\u8D26\u53F7\u5934\u90E8\uFF0C\u4ECE\u67E5\u8BE2\u7EC4\u4EF6\u5DF2\u52A0\u8F7D\u7684\u8D26\u53F7\u72B6\u6001\u8BFB\u53D6\u3002
  if (location.hostname === 'market.m.taobao.com'
    && location.pathname === '/app/qn/im-history-search/index.html') {
    let accountName = '';
    const input = document.querySelector('input');
    const key = input && Object.keys(input).find(key =>
      key.startsWith('__reactFiber$') || key.startsWith('__reactInternalInstance$'));
    let fiber = key && input[key];
    for (let depth = 0; fiber && depth < 30; depth += 1, fiber = fiber.return) {
      const component = fiber.stateNode;
      const state = component && component.state;
      if (state && typeof state.userSimpleNick === 'string'
        && typeof component.onChatSearch === 'function'
        && typeof component.messageList === 'function') {
        accountName = text(state.userSimpleNick);
        break;
      }
    }
    return { url: location.href, title: document.title, readyState: document.readyState,
      accountName, topRightTexts: [] };
  }
  const topRightTexts = [];
  const seen = new Set();
  const all = document.querySelectorAll('body *');
  for (let index = 0; index < all.length && index < 12000 && topRightTexts.length < 50; index += 1) {
    const node = all[index];
    if (!visible(node)) continue;
    const rect = node.getBoundingClientRect();
    if (rect.top < 0 || rect.top > 190 || rect.left < innerWidth * 0.55) continue;
    const ownText = Array.from(node.childNodes)
      .filter(child => child.nodeType === Node.TEXT_NODE)
      .map(child => text(child.textContent))
      .filter(Boolean)
      .join(' ');
    if (!ownText || ownText.length > 100 || seen.has(ownText)) continue;
    seen.add(ownText);
    topRightTexts.push({
      text: ownText,
      tagName: String(node.tagName || '').toLowerCase(),
      domPath: path(node),
      top: Math.round(rect.top),
      left: Math.round(rect.left),
    });
  }
  return {
    url: location.href,
    title: document.title,
    readyState: document.readyState,
    topRightTexts,
  };
})()`;

// packages/tx/qianniu/customer-service/chat-records/viewmodel.ts
function queryRangeLabel(query) {
  const { startDate, endDate } = query;
  return startDate && endDate ? `${startDate} \u81F3 ${endDate}` : "\u7B49\u5F85\u9875\u9762\u67E5\u8BE2";
}
function rangeLabel(data) {
  return queryRangeLabel(data.query);
}
function appliedFilterLines(data) {
  const lines = [];
  if (data.query.customerNickname) {
    lines.push(`- \u5BA2\u6237\u6635\u79F0\uFF1A**${data.query.customerNickname}**`);
  }
  if (data.query.employeeAccount) {
    lines.push(`- \u5458\u5DE5\u8D26\u53F7\uFF1A**${data.query.employeeAccount}**`);
  }
  if (data.query.startDate && data.query.endDate) {
    lines.push(`- \u65E5\u671F\u8303\u56F4\uFF1A**${rangeLabel(data)}**`);
  }
  return lines;
}
function conversationMessage(data, shopName, standalone = false) {
  const ownerLabel = standalone && !data.shopName ? "\u8D26\u53F7" : "\u5E97\u94FA";
  const filters2 = appliedFilterLines(data);
  if (!data.query.startDate || !data.query.endDate) {
    return `\u8BF7\u5728\u5343\u725B\u9875\u9762\u8BBE\u7F6E\u7B5B\u9009\u6761\u4EF6\u5E76\u70B9\u51FB\u201C\u67E5\u8BE2\u201D\u3002\u67E5\u8BE2\u751F\u6548\u540E\uFF0C\u8FD9\u91CC\u4F1A\u663E\u793A${ownerLabel}\u300C**${shopName}**\u300D\u7684\u5B9E\u9645\u7B5B\u9009\u548C\u804A\u5929\u6570\u636E\u3002`;
  }
  const summary = data.conversationCount > 0 ? `${ownerLabel}\u300C**${shopName}**\u300D\u5F53\u524D\u5DF2\u52A0\u8F7D ${data.conversationCount} \u4E2A\u4F1A\u8BDD\uFF1B` : `${ownerLabel}\u300C**${shopName}**\u300D\u5F53\u524D\u7B5B\u9009\u6CA1\u6709\u804A\u5929\u8BB0\u5F55\u3002`;
  return filters2.length > 0 ? `${summary}

${filters2.join("\n")}` : summary;
}
var ANALYSIS_JUDGEMENT_RULES = [
  "\u3010\u7EDF\u4E00\u5224\u65AD\u53E3\u5F84\u3011",
  "1. \u4EE5\u201C\u6D88\u8D39\u8005\u63D0\u51FA\u7684\u4E00\u9879\u72EC\u7ACB\u95EE\u9898\u6216\u9700\u6C42\u201D\u4E3A\u5206\u6790\u5355\u4F4D\uFF1B\u540C\u4E00\u9700\u6C42\u7684\u8FDE\u7EED\u8FFD\u95EE\u53EA\u8BA1\u4E00\u6B21\uFF0C\u4E0D\u8981\u628A\u6D88\u606F\u6761\u6570\u5F53\u6210\u9700\u6C42\u6B21\u6570\u3002\u5BD2\u6684\u3001\u7EAF\u5546\u54C1\u94FE\u63A5\u6216\u5361\u7247\u3001\u7CFB\u7EDF\u63D0\u793A\u3001\u65E0\u5B9E\u8D28\u5185\u5BB9\u7684\u91CD\u590D\u8BDD\u672F\u548C\u6B63\u5E38\u4F46\u4FE1\u606F\u91CF\u5F88\u4F4E\u7684\u8BB0\u5F55\u53EF\u4EE5\u7565\u8FC7\uFF0C\u4E0D\u5FC5\u4E3A\u4E86\u5B8C\u6574\u800C\u9010\u6761\u5206\u6790\u3002",
  "2. \u5206\u6790\u76EE\u7684\u662F\u5BA2\u89C2\u590D\u76D8\uFF0C\u4E0D\u662F\u5BFB\u627E\u9519\u8BEF\u3002\u4E0D\u80FD\u9884\u8BBE\u5BA2\u670D\u4E00\u5B9A\u5B58\u5728\u77ED\u677F\u6216\u98CE\u9669\uFF1B\u5BF9\u63A5\u5F85\u8868\u73B0\u53EA\u80FD\u5B9A\u6027\u4E3A\u201C\u672A\u53D1\u73B0\u660E\u663E\u95EE\u9898 / \u660E\u786E\u9519\u8BEF / \u6709\u8BC1\u636E\u7684\u98CE\u9669 / \u8868\u8FBE\u53EF\u4F18\u5316\u201D\u3002\u5904\u7406\u65B9\u5411\u5408\u7406\u800C\u63AA\u8F9E\u53EF\u4EE5\u66F4\u4E25\u8C28\u65F6\uFF0C\u53EA\u80FD\u6807\u4E3A\u201C\u8868\u8FBE\u53EF\u4F18\u5316\u201D\uFF0C\u4E0D\u80FD\u4E0A\u5347\u4E3A\u4E1A\u52A1\u9519\u8BEF\u3002",
  "3. \u5FC5\u987B\u7ED3\u5408\u5B8C\u6574\u4E0A\u4E0B\u6587\u8BC4\u4EF7\u5904\u7406\u8FC7\u7A0B\u3002\u5BA2\u670D\u4E3A\u786E\u8BA4\u6536\u8D27\u3001\u8BA2\u5355\u6216\u552E\u540E\u72B6\u6001\u8FDB\u884C\u5FC5\u8981\u8FFD\u95EE\uFF0C\u4EE5\u53CA\u6839\u636E\u6D88\u8D39\u8005\u540E\u7EED\u8865\u5145\u7684\u4FE1\u606F\u8C03\u6574\u65B9\u6848\uFF0C\u5C5E\u4E8E\u6B63\u5E38\u7684\u9010\u6B65\u786E\u8BA4\uFF1B\u4E0D\u80FD\u4EC5\u56E0\u524D\u540E\u5EFA\u8BAE\u4E0D\u540C\u5C31\u8BA4\u5B9A\u4E3A\u9996\u6B21\u5224\u65AD\u5931\u8BEF\u3001\u53CD\u590D\u6539\u53E3\u6216\u80FD\u529B\u4E0D\u8DB3\u3002",
  "4. \u6EE1\u8DB3\u5EA6\u5206\u4E3A\u56DB\u7EA7\uFF1A\u5DF2\u6EE1\u8DB3\uFF1D\u56DE\u590D\u76F4\u63A5\u547D\u4E2D\u95EE\u9898\u5E76\u7ED9\u51FA\u5B8C\u6574\u3001\u53EF\u6267\u884C\u7684\u7B54\u6848\u6216\u65B9\u6848\uFF0C\u4E14\u540E\u7EED\u6CA1\u6709\u540C\u4E00\u95EE\u9898\u7684\u53CD\u590D\u8FFD\u95EE\u6216\u660E\u786E\u5F02\u8BAE\uFF1B\u90E8\u5206\u6EE1\u8DB3\uFF1D\u56DE\u7B54\u4E86\u90E8\u5206\u5185\u5BB9\uFF0C\u4F46\u4ECD\u6709\u9057\u6F0F\u3001\u6761\u4EF6\u4E0D\u6E05\u6216\u9700\u8981\u7EE7\u7EED\u786E\u8BA4\uFF1B\u672A\u6EE1\u8DB3\uFF1D\u7B54\u975E\u6240\u95EE\u3001\u56DE\u907F\u3001\u4EC5\u7ED9\u6A21\u677F\u8BDD\u672F\u3001\u6CA1\u6709\u89E3\u51B3\u65B9\u6848\uFF0C\u6216\u5BA2\u6237\u660E\u786E\u8868\u793A\u95EE\u9898\u4ECD\u672A\u89E3\u51B3\uFF1B\u65E0\u6CD5\u5224\u65AD\uFF1D\u5BF9\u8BDD\u4E0D\u5B8C\u6574\u3001\u7F3A\u5C11\u540E\u7EED\u53CD\u9988\u6216\u8BC1\u636E\u4E0D\u8DB3\u3002\u6CA1\u6709\u540E\u7EED\u53CD\u9988\u65F6\uFF0C\u53EF\u4EE5\u8BC4\u4EF7\u56DE\u590D\u548C\u5904\u7406\u65B9\u5411\uFF0C\u4F46\u4E0D\u80FD\u8865\u63A8\u5B9E\u9645\u5904\u7406\u7ED3\u679C\u3002",
  "5. \u6D88\u8D39\u8005\u6EE1\u610F\u5EA6\u5FC5\u987B\u7ED3\u5408\u540E\u7EED\u8FFD\u95EE\u3001\u786E\u8BA4\u3001\u611F\u8C22\u3001\u62B1\u6028\u3001\u91CD\u590D\u54A8\u8BE2\u3001\u653E\u5F03\u6C9F\u901A\u7B49\u4E0A\u4E0B\u6587\u5224\u65AD\uFF0C\u4E0D\u80FD\u4EC5\u51ED\u201C\u597D\u7684\u201D\u201C\u8C22\u8C22\u201D\u7B49\u793C\u8C8C\u7528\u8BED\u76F4\u63A5\u8BA4\u5B9A\u6EE1\u610F\uFF0C\u4E5F\u4E0D\u80FD\u4EC5\u56E0\u6D88\u8D39\u8005\u672A\u7EE7\u7EED\u56DE\u590D\u5C31\u8BA4\u5B9A\u4E0D\u6EE1\u610F\u6216\u672A\u95ED\u73AF\u3002",
  "6. \u56DE\u590D\u60C5\u7EEA\u53EA\u6839\u636E\u5B9E\u9645\u63AA\u8F9E\u548C\u4E0A\u4E0B\u6587\u5224\u65AD\uFF0C\u53EF\u4F7F\u7528\u8010\u5FC3\u3001\u5E73\u548C\u3001\u79EF\u6781\u3001\u540C\u7406\u3001\u673A\u68B0\u3001\u6577\u884D\u3001\u4E0D\u8010\u70E6\u3001\u5F3A\u786C\u7B49\u63CF\u8FF0\uFF1B\u6CA1\u6709\u660E\u786E\u8BC1\u636E\u65F6\u5199\u201C\u4E2D\u6027/\u65E0\u6CD5\u5224\u65AD\u201D\uFF0C\u4E0D\u8981\u628A\u7B80\u77ED\u3001\u76F4\u63A5\u6216\u6807\u51C6\u5316\u8868\u8FBE\u81EA\u52A8\u8BA4\u5B9A\u4E3A\u673A\u68B0\u6216\u6577\u884D\u3002",
  "7. \u5546\u54C1\u94FE\u63A5\u3001\u5546\u54C1\u5361\u7247\u548C\u4ECE\u94FE\u63A5\u63D0\u53D6\u51FA\u7684\u5546\u54C1ID\u53EA\u7528\u4E8E\u6807\u8BC6\u6D88\u8D39\u8005\u6307\u7684\u662F\u54EA\u4E2A\u5546\u54C1\uFF0C\u4E0D\u662F\u6D88\u8D39\u8005\u63D0\u51FA\u7684\u95EE\u9898\u3001\u9700\u6C42\u3001\u4EA7\u54C1\u53CD\u9988\u6216\u8D28\u91CF\u95EE\u9898\u3002\u53EA\u6709\u94FE\u63A5\u6216\u5546\u54C1ID\u3001\u6CA1\u6709\u81EA\u7136\u8BED\u8A00\u95EE\u9898\u6216\u53CD\u9988\u7684\u6D88\u606F\uFF0C\u4E0D\u5F97\u5355\u72EC\u751F\u6210\u95EE\u9898\u3001\u9700\u6C42\u3001\u6392\u884C\u6216\u5EFA\u8BAE\uFF1B\u6D88\u8D39\u8005\u968F\u540E\u63D0\u51FA\u81EA\u7136\u8BED\u8A00\u95EE\u9898\u65F6\uFF0C\u5982\u679C\u4E0E\u524D\u9762\u7684\u5546\u54C1\u94FE\u63A5\u76F8\u90BB\u4E14\u8BED\u4E49\u8FDE\u7EED\uFF0C\u5E94\u628A\u8BE5\u95EE\u9898\u5173\u8054\u5230\u8FD9\u4E2A\u5546\u54C1\uFF0C\u76F4\u5230\u6D88\u8D39\u8005\u660E\u786E\u5207\u6362\u5546\u54C1\u6216\u524D\u540E\u804A\u5929\u5DF2\u7ECF\u65E0\u6CD5\u786E\u8BA4\u3002",
  "8. \u5FC5\u987B\u533A\u5206\u201C\u4E00\u822C\u54A8\u8BE2\u6216\u670D\u52A1\u9700\u6C42\u201D\u201C\u4EA7\u54C1\u95EE\u9898\u201D\u548C\u201C\u6D41\u7A0B\u95EE\u9898\u201D\u3002\u5546\u54C1\u4FE1\u606F\u3001\u6750\u8D28\u3001\u989C\u8272\u3001\u5C3A\u5BF8\u3001\u89C4\u683C\u3001\u4EF7\u683C\u4FC3\u9500\u3001\u5E93\u5B58\u3001\u7269\u6D41\u3001\u53D1\u8D27\u3001\u5E97\u94FA\u89C4\u5219\u3001\u9000\u6362\u6D41\u7A0B\u7B49\u666E\u901A\u8BE2\u95EE\u5C5E\u4E8E\u6D88\u8D39\u8005\u9700\u6C42\uFF0C\u4E0D\u662F\u4EA7\u54C1\u95EE\u9898\uFF1B\u53EA\u6709\u6D88\u8D39\u8005\u7528\u81EA\u7136\u8BED\u8A00\u660E\u786E\u53CD\u9988\u5546\u54C1\u5B58\u5728\u7F3A\u9677\u3001\u5F02\u5E38\u3001\u4F7F\u7528\u95EE\u9898\u3001\u4E0E\u63CF\u8FF0\u6216\u9884\u671F\u660E\u663E\u4E0D\u7B26\uFF0C\u6216\u63D0\u51FA\u660E\u786E\u4EA7\u54C1\u6539\u8FDB\u8BC9\u6C42\u65F6\uFF0C\u624D\u8FDB\u5165\u4EA7\u54C1\u95EE\u9898\u4E0E\u4EA7\u54C1\u5EFA\u8BAE\u3002\u6362\u8D27\u6162\u3001\u9000\u6B3E\u6162\u3001\u53D1\u8D27\u89C4\u5219\u3001\u94FE\u63A5\u4E0B\u67B6\u3001\u9875\u9762\u6216\u5E93\u5B58\u4E0D\u540C\u6B65\u7B49\u5C5E\u4E8E\u6D41\u7A0B\u6216\u8FD0\u8425\u95EE\u9898\uFF0C\u4E0D\u5F97\u653E\u8FDB\u4EA7\u54C1\u95EE\u9898\u8868\u3002",
  "9. \u4EA7\u54C1\u95EE\u9898\u548C\u4EA7\u54C1\u5EFA\u8BAE\u5FC5\u987B\u6309\u8BC1\u636E\u5173\u8054\u5546\u54C1\u3002\u80FD\u591F\u4ECE\u8BE5\u95EE\u9898\u7684\u524D\u540E\u804A\u5929\u660E\u786E\u786E\u8BA4\u5546\u54C1\u65F6\uFF0C\u63D0\u53D6\u5E76\u8F93\u51FA\u201C\u5546\u54C1ID\u201D\u548C\u201C\u5546\u54C1\u94FE\u63A5\u201D\uFF1B\u65E0\u6CD5\u786E\u8BA4\u65F6\u5199\u201C\u672A\u786E\u8BA4\u5BF9\u5E94\u5546\u54C1\u201D\uFF0C\u5E76\u4FDD\u7559\u63D0\u95EE\u7528\u6237\u3001\u4F1A\u8BDD\u548C\u65F6\u95F4\u3002\u4E00\u6B21\u51FA\u73B0\u591A\u4E2A\u5546\u54C1\u94FE\u63A5\u65F6\uFF0C\u53EA\u6709\u6D88\u8D39\u8005\u660E\u786E\u540C\u65F6\u8BE2\u95EE\u3001\u6BD4\u8F83\u6216\u53CD\u9988\u591A\u4E2A\u5546\u54C1\uFF0C\u624D\u80FD\u5E76\u5217\u591A\u4E2A\u5546\u54C1ID\uFF1B\u5426\u5219\u4E0D\u5F97\u628A\u6D88\u606F\u6216\u4F1A\u8BDD\u4E2D\u7684\u5168\u90E8\u5546\u54C1ID\u6279\u91CF\u6302\u5230\u540C\u4E00\u4E2A\u95EE\u9898\u4E0A\u3002",
  "10. \u4EA7\u54C1\u95EE\u9898\u3001\u6D41\u7A0B\u95EE\u9898\u4E0E\u5458\u5DE5\u95EE\u9898\u5FC5\u987B\u5206\u522B\u5F52\u56E0\u3002\u6D88\u8D39\u8005\u53CD\u6620\u5546\u54C1\u6216\u6D41\u7A0B\u95EE\u9898\uFF0C\u4E0D\u4EE3\u8868\u63A5\u5F85\u5458\u5DE5\u5B58\u5728\u9519\u8BEF\uFF1B\u901A\u7528\u7269\u6D41\u3001\u53D1\u8D27\u3001\u5E97\u94FA\u89C4\u5219\u6216\u552E\u540E\u6D41\u7A0B\u95EE\u9898\u7684\u5546\u54C1ID\u5199\u201C\u4E0D\u9002\u7528\u201D\uFF0C\u4EA7\u54C1\u6216\u6D41\u7A0B\u5EFA\u8BAE\u5FC5\u987B\u4FDD\u7559\u5177\u4F53\u8BC1\u636E\uFF0C\u4E0D\u80FD\u8F93\u51FA\u6CA1\u6709\u6765\u6E90\u7684\u6CDB\u5316\u5EFA\u8BAE\u3002",
  "11. \u53EA\u4F9D\u636E\u804A\u5929\u8BB0\u5F55\u4E0B\u7ED3\u8BBA\u3002\u91CD\u8981\u5224\u65AD\u5FC5\u987B\u9644\u4F1A\u8BDD\u540D\u79F0\u3001\u65F6\u95F4\u3001\u53D1\u9001\u4EBA\u548C\u539F\u8BDD\u6458\u8981\uFF1B\u4E0D\u8981\u8865\u9020\u5546\u54C1\u540D\u79F0\u3001\u8BA2\u5355\u72B6\u6001\u3001\u4E0B\u5355\u65F6\u95F4\u3001\u5904\u7406\u52A8\u4F5C\u3001\u5458\u5DE5\u8EAB\u4EFD\u3001\u6D88\u8D39\u8005\u53CD\u9988\u6216\u5904\u7406\u7ED3\u679C\u3002\u9519\u8BEF\u548C\u98CE\u9669\u7684\u4E25\u91CD\u7A0B\u5EA6\u5FC5\u987B\u4E0E\u8BC1\u636E\u53CA\u5B9E\u9645\u5F71\u54CD\u5339\u914D\u3002",
  "12. \u62A5\u544A\u4EA4\u4ED8\u5FC5\u987B\u4E00\u6B21\u8BF4\u6E05\u3002\u5B8C\u6574\u5206\u6790\u5185\u5BB9\u5E94\u76F4\u63A5\u5728\u5F53\u524D\u56DE\u590D\u4E2D\u8F93\u51FA\uFF1B\u53EA\u6709\u5B9E\u9645\u6210\u529F\u521B\u5EFA\u4E86\u62A5\u544A\u6587\u4EF6\uFF0C\u624D\u80FD\u8BF4\u201C\u5DF2\u4FDD\u5B58\u201D\u6216\u201C\u5DF2\u751F\u6210\u201D\uFF0C\u5E76\u5FC5\u987B\u5728\u9996\u6B21\u56DE\u590D\u4E2D\u540C\u65F6\u7ED9\u51FA\u62A5\u544A\u6587\u4EF6\u540D\u3001\u5B8C\u6574\u4FDD\u5B58\u8DEF\u5F84\u548C\u53EF\u70B9\u51FB\u7684 Markdown \u6587\u4EF6\u94FE\u63A5\uFF0C\u4E0D\u5F97\u8BA9\u7528\u6237\u518D\u8FFD\u95EE\u201C\u62A5\u544A\u5728\u54EA\u513F\u201D\u3002\u6CA1\u6709\u5B9E\u9645\u521B\u5EFA\u6587\u4EF6\u65F6\uFF0C\u7981\u6B62\u58F0\u79F0\u5DF2\u4FDD\u5B58\u3001\u4F2A\u9020\u8DEF\u5F84\u6216\u63D0\u4F9B\u4E0D\u5B58\u5728\u7684\u94FE\u63A5\u3002"
].join("\n");
function buildQianniuAnalysisSuggestion(data, resourceId, referenceToken = "@\u804A\u5929\u8BB0\u5F55") {
  const customer = data.query.customerNickname;
  const employee = data.query.employeeAccount;
  if (customer) {
    const conversationScope = employee ? `\u5BA2\u6237\u201C${customer}\u201D\u4E0E\u5458\u5DE5\u201C${employee}\u201D` : `\u5BA2\u6237\u201C${customer}\u201D\u76F8\u5173\u7684\u5168\u90E8\u5BA2\u670D\u5BF9\u8BDD`;
    return {
      id: "qianniu-analyze-conversation",
      label: "\u5206\u6790\u5F53\u524D\u5BF9\u8BDD",
      prompt: [
        `${referenceToken} \u8BF7\u4EE5\u201C\u7528\u6237\u9700\u6C42\u5206\u6790 + \u5BA2\u670D\u63A5\u5F85\u590D\u76D8\u201D\u7684\u89C6\u89D2\u5206\u6790${conversationScope}\u3002\u4EE5\u6D88\u8D39\u8005\u7684\u6838\u5FC3\u95EE\u9898\u548C\u9700\u6C42\u4E3A\u4E3B\u7EBF\uFF0C\u53EA\u770B\u5F71\u54CD\u7406\u89E3\u3001\u51B3\u7B56\u6216\u5904\u7406\u7ED3\u679C\u7684\u91CD\u8981\u5185\u5BB9\uFF1B\u4E0D\u8981\u4ECE\u5355\u6B21\u5BF9\u8BDD\u63A8\u65AD\u5458\u5DE5\u7684\u6574\u4F53\u80FD\u529B\u3002`,
        "\u3010\u91CD\u70B9\u5206\u6790\u3011",
        "1. \u6838\u5FC3\u9700\u6C42\uFF1A\u63D0\u70BC\u6D88\u8D39\u8005\u7528\u81EA\u7136\u8BED\u8A00\u63D0\u51FA\u7684\u5B9E\u8D28\u95EE\u9898\u3001\u8D2D\u4E70\u987E\u8651\u548C\u5F85\u89E3\u51B3\u4E8B\u9879\uFF0C\u91CD\u590D\u8FFD\u95EE\u5408\u5E76\uFF0C\u5BD2\u6684\u3001\u7EAF\u94FE\u63A5\u548C\u4F4E\u4FE1\u606F\u5185\u5BB9\u7565\u8FC7\u3002\u533A\u5206\u4E00\u822C\u54A8\u8BE2\u6216\u670D\u52A1\u9700\u6C42\u4E0E\u660E\u786E\u4EA7\u54C1\u95EE\u9898\uFF1B\u5546\u54C1\u94FE\u63A5\u6216\u5546\u54C1ID\u53EA\u7528\u4E8E\u786E\u8BA4\u7528\u6237\u6307\u7684\u662F\u54EA\u4E2A\u5546\u54C1\u3002",
        "2. \u5173\u952E\u56DE\u590D\u4E0E\u7ED3\u679C\uFF1A\u9488\u5BF9\u6838\u5FC3\u9700\u6C42\u5224\u65AD\u5458\u5DE5\u662F\u5426\u7B54\u5230\u95EE\u9898\u3001\u4FE1\u606F\u662F\u5426\u51C6\u786E\u5B8C\u6574\u3001\u65B9\u6848\u662F\u5426\u53EF\u6267\u884C\uFF0C\u5E76\u7ED9\u51FA\u5DF2\u6EE1\u8DB3\u3001\u90E8\u5206\u6EE1\u8DB3\u3001\u672A\u6EE1\u8DB3\u6216\u65E0\u6CD5\u5224\u65AD\u3002\u5FC5\u8981\u786E\u8BA4\u548C\u6839\u636E\u65B0\u4FE1\u606F\u8C03\u6574\u65B9\u6848\u4E0D\u7B97\u9519\u8BEF\uFF1B\u8BED\u6C14\u548C\u60C5\u7EEA\u53EA\u6709\u660E\u663E\u5F71\u54CD\u6C9F\u901A\u65F6\u624D\u8BF4\u660E\u3002",
        "3. \u660E\u786E\u53CD\u9988\uFF1A\u53EA\u63D0\u70BC\u6709\u81EA\u7136\u8BED\u8A00\u8BC1\u636E\u7684\u4EA7\u54C1\u95EE\u9898\u3001\u4EA7\u54C1\u5EFA\u8BAE\u3001\u6D41\u7A0B\u95EE\u9898\u548C\u786E\u6709\u5FC5\u8981\u7684\u5F85\u8DDF\u8FDB\u4E8B\u9879\u3002",
        "\u3010\u8F93\u51FA\u683C\u5F0F\u3011",
        "\u4E00\u3001\u5BF9\u8BDD\u7ED3\u8BBA\uFF1A\u7528 3\u20145 \u6761\u8BF4\u660E\u6838\u5FC3\u9700\u6C42\u3001\u5173\u952E\u56DE\u590D\u662F\u5426\u5230\u4F4D\u3001\u5904\u7406\u7ED3\u679C\u548C\u786E\u6709\u8BC1\u636E\u7684\u95EE\u9898\uFF1B\u6CA1\u6709\u660E\u663E\u95EE\u9898\u65F6\u76F4\u63A5\u8BF4\u660E\uFF0C\u4E0D\u6253\u5206\u3001\u4E0D\u5916\u63A8\u5458\u5DE5\u6574\u4F53\u80FD\u529B\u3002",
        "\u4E8C\u3001\u5173\u952E\u95EE\u9898\u5904\u7406\uFF1A\u53EA\u5217\u6838\u5FC3\u9700\u6C42\uFF0C\u7528\u8868\u683C\u8F93\u51FA\u201C\u6D88\u8D39\u8005\u6838\u5FC3\u95EE\u9898 / \u5458\u5DE5\u5173\u952E\u56DE\u590D / \u56DE\u590D\u662F\u5426\u5230\u4F4D / \u6EE1\u8DB3\u5EA6 / \u56DE\u7B54\u5B58\u5728\u7684\u95EE\u9898 / \u8BC1\u636E / \u5F85\u8DDF\u8FDB\u201D\u3002\u6B63\u5E38\u56DE\u7B54\u7684\u201C\u56DE\u7B54\u5B58\u5728\u7684\u95EE\u9898\u201D\u5199\u201C\u65E0\u201D\uFF1B\u91CD\u590D\u6216\u4F4E\u4EF7\u503C\u5185\u5BB9\u4E0D\u5217\u3002",
        "\u4E09\u3001\u4EA7\u54C1\u3001\u6D41\u7A0B\u4E0E\u8DDF\u8FDB\uFF1A\u53EA\u6536\u5F55\u660E\u786E\u4EA7\u54C1\u95EE\u9898\u3001\u4EA7\u54C1\u5EFA\u8BAE\u3001\u6D41\u7A0B\u6216\u8FD0\u8425\u95EE\u9898\u548C\u5FC5\u8981\u8DDF\u8FDB\uFF0C\u7528\u8868\u683C\u8F93\u51FA\u201C\u53CD\u9988\u7C7B\u578B / \u5546\u54C1ID / \u5546\u54C1\u94FE\u63A5 / \u63D0\u51FA\u95EE\u9898\u7684\u7528\u6237 / \u660E\u786E\u95EE\u9898\u6216\u5EFA\u8BAE / \u8BC1\u636E\u5F3A\u5EA6 / \u5EFA\u8BAE / \u4F1A\u8BDD\u3001\u65F6\u95F4\u548C\u539F\u8BDD\u8BC1\u636E\u201D\u3002\u666E\u901A\u5546\u54C1\u4FE1\u606F\u3001\u6750\u8D28\u3001\u989C\u8272\u3001\u5C3A\u5BF8\u6216\u89C4\u683C\u8BE2\u95EE\u4E0D\u5217\u4E3A\u4EA7\u54C1\u95EE\u9898\uFF1B\u6362\u8D27\u6162\u3001\u9000\u6B3E\u6162\u3001\u53D1\u8D27\u89C4\u5219\u3001\u94FE\u63A5\u4E0B\u67B6\u3001\u9875\u9762\u6216\u5E93\u5B58\u4E0D\u540C\u6B65\u6807\u4E3A\u201C\u6D41\u7A0B/\u8FD0\u8425\u95EE\u9898\u201D\uFF0C\u5546\u54C1ID\u5199\u201C\u4E0D\u9002\u7528\u201D\uFF1B\u4EA7\u54C1\u95EE\u9898\u65E0\u6CD5\u786E\u8BA4\u5BF9\u5E94\u5546\u54C1\u65F6\u5199\u201C\u672A\u786E\u8BA4\u5BF9\u5E94\u5546\u54C1\u201D\u3002\u6CA1\u6709\u76F8\u5173\u5185\u5BB9\u65F6\u76F4\u63A5\u8BF4\u660E\uFF0C\u4E0D\u751F\u6210\u7A7A\u8868\u3002",
        ANALYSIS_JUDGEMENT_RULES
      ].join("\n"),
      requiredResources: [{ resourceId }]
    };
  }
  if (employee) {
    return {
      id: "qianniu-analyze-employee",
      label: "\u5206\u6790\u5458\u5DE5\u63A5\u5F85\u8868\u73B0",
      prompt: [
        `${referenceToken} \u8BF7\u4EE5\u201C\u5BA2\u670D\u4E3B\u7BA1\u8D28\u68C0 + \u7528\u6237\u53CD\u9988\u5206\u6790\u201D\u7684\u89C6\u89D2\u5206\u6790\u5458\u5DE5\u201C${employee}\u201D\u5728\u5F53\u524D\u7B5B\u9009\u8303\u56F4\u5185\u7684\u4E3B\u8981\u63A5\u5F85\u8868\u73B0\u3002\u4EE5\u5458\u5DE5\u56DE\u7B54\u8D28\u91CF\u4E3A\u4E3B\u7EBF\uFF0C\u540C\u65F6\u4FDD\u7559\u91CD\u8981\u7684\u6D88\u8D39\u8005\u9700\u6C42\u548C\u4EA7\u54C1\u95EE\u9898\uFF1B\u7565\u8FC7\u5BD2\u6684\u3001\u7EAF\u94FE\u63A5\u3001\u91CD\u590D\u8BDD\u672F\u548C\u6B63\u5E38\u4F46\u4FE1\u606F\u91CF\u4F4E\u7684\u8BB0\u5F55\uFF0C\u4E0D\u9884\u8BBE\u4E00\u5B9A\u5B58\u5728\u9519\u8BEF\u3002`,
        "\u3010\u91CD\u70B9\u5206\u6790\u3011",
        "1. \u4E3B\u8981\u63A5\u5F85\u5185\u5BB9\uFF1A\u7B80\u8981\u8BF4\u660E\u6709\u6548\u4F1A\u8BDD\u91CF\u3001\u4E3B\u8981\u6D88\u8D39\u8005\u9700\u6C42\u548C\u660E\u786E\u4EA7\u54C1\u95EE\u9898\uFF1B\u4E0D\u8981\u7528\u6D88\u606F\u6570\u5192\u5145\u95EE\u9898\u9891\u6B21\uFF0C\u6837\u672C\u5C11\u65F6\u4E0D\u4F7F\u7528\u201C\u9AD8\u9891\u201D\u201C\u666E\u904D\u201D\u7B49\u6982\u62EC\u3002",
        "2. \u5458\u5DE5\u56DE\u7B54\u8868\u73B0\uFF1A\u91CD\u70B9\u5224\u65AD\u9700\u6C42\u8BC6\u522B\u3001\u7B54\u5373\u6240\u95EE\u3001\u51C6\u786E\u5B8C\u6574\u3001\u65B9\u6848\u53EF\u6267\u884C\u548C\u6C9F\u901A\u6001\u5EA6\uFF0C\u53EA\u603B\u7ED3\u8BC1\u636E\u8DB3\u591F\u4E14\u5BF9\u670D\u52A1\u7ED3\u679C\u6709\u5F71\u54CD\u7684\u8868\u73B0\u3002\u5FC5\u8981\u8FFD\u95EE\u548C\u6839\u636E\u6D88\u8D39\u8005\u8865\u5145\u4FE1\u606F\u8C03\u6574\u65B9\u6848\u5C5E\u4E8E\u6B63\u5E38\u5904\u7406\u3002",
        "3. \u5904\u7406\u7ED3\u679C\u4E0E\u95EE\u9898\uFF1A\u53EA\u7EDF\u8BA1\u80FD\u591F\u53EF\u9760\u5224\u65AD\u7684\u6EE1\u8DB3\u60C5\u51B5\uFF1B\u95EE\u9898\u6848\u4F8B\u53EA\u4FDD\u7559\u5458\u5DE5\u786E\u5B9E\u56DE\u7B54\u4E0D\u597D\u7684\u8BB0\u5F55\uFF0C\u4E0D\u56E0\u5BA2\u6237\u672A\u56DE\u590D\u6216\u7ED3\u679C\u672A\u77E5\u8BA4\u5B9A\u5458\u5DE5\u6709\u95EE\u9898\u3002",
        "4. \u4EA7\u54C1\u4E0E\u6D41\u7A0B\u53CD\u9988\uFF1A\u4E00\u822C\u54A8\u8BE2\u548C\u670D\u52A1\u9700\u6C42\u4E0E\u660E\u786E\u4EA7\u54C1\u95EE\u9898\u5206\u5F00\uFF1B\u5546\u54C1\u94FE\u63A5\u6216\u5546\u54C1ID\u53EA\u7528\u4E8E\u8BC6\u522B\u7528\u6237\u6307\u7684\u662F\u54EA\u4E2A\u5546\u54C1\u3002",
        "\u3010\u8F93\u51FA\u683C\u5F0F\u3011",
        "\u4E00\u3001\u5458\u5DE5\u63A5\u5F85\u603B\u89C8\uFF1A\u7528 3\u20145 \u6761\u8BF4\u660E\u6709\u6548\u6837\u672C\u3001\u4E3B\u8981\u8868\u73B0\u3001\u4F18\u52BF\u548C\u6709\u660E\u786E\u8BC1\u636E\u7684\u95EE\u9898\uFF1B\u6CA1\u6709\u660E\u663E\u95EE\u9898\u65F6\u76F4\u63A5\u8BF4\u660E\u3002\u6837\u672C\u8FC7\u5C11\u65F6\u4E0D\u8BC4\u5206\u3001\u4E0D\u6392\u540D\u3001\u4E0D\u63A8\u65AD\u6574\u4F53\u80FD\u529B\u3002",
        "\u4E8C\u3001\u6D88\u8D39\u8005\u9700\u6C42\u4E0E\u4EA7\u54C1\u95EE\u9898\uFF1A\u5206\u522B\u8F93\u51FA\u4E24\u5F20\u7B80\u8868\u3002A.\u201C\u4E3B\u8981\u6D88\u8D39\u8005\u9700\u6C42\u201D\u8F93\u51FA\u201C\u9700\u6C42\u7C7B\u522B / \u5177\u4F53\u9700\u6C42 / \u4EE3\u8868\u7528\u6237 / \u6EE1\u8DB3\u60C5\u51B5\u201D\uFF1BB.\u201C\u660E\u786E\u4EA7\u54C1\u95EE\u9898\u4E0E\u5EFA\u8BAE\u201D\u8F93\u51FA\u201C\u5546\u54C1ID / \u5546\u54C1\u94FE\u63A5 / \u63D0\u95EE\u7528\u6237 / \u4EA7\u54C1\u95EE\u9898\u7C7B\u522B / \u660E\u786E\u4EA7\u54C1\u53CD\u9988 / \u8BC1\u636E\u5F3A\u5EA6 / \u4EA7\u54C1\u5EFA\u8BAE / \u5EFA\u8BAE\u5904\u7406\u65B9\u201D\u3002\u94FE\u63A5\u672C\u8EAB\u4E0D\u751F\u6210\u8BB0\u5F55\uFF1B\u4E0E\u524D\u9762\u7684\u5546\u54C1\u94FE\u63A5\u76F8\u90BB\u4E14\u8BED\u4E49\u8FDE\u7EED\u7684\u95EE\u9898\u5E94\u5173\u8054\u5230\u8BE5\u5546\u54C1\uFF1B\u6CA1\u6709\u660E\u786E\u4EA7\u54C1\u95EE\u9898\u65F6\u76F4\u63A5\u8BF4\u660E\u3002",
        "\u4E09\u3001\u4E3B\u8981\u63A5\u5F85\u8868\u73B0\uFF1A\u53EA\u603B\u7ED3\u5BF9\u670D\u52A1\u7ED3\u679C\u6709\u5F71\u54CD\u4E14\u6709\u8BC1\u636E\u7684\u6574\u4F53\u8868\u73B0\uFF0C\u6309\u201C\u8868\u73B0\u65B9\u9762 / \u7ED3\u8BBA / \u8BC1\u636E\u201D\u8F93\u51FA\uFF1B\u4E0D\u8981\u6C42\u628A\u6240\u6709\u80FD\u529B\u7EF4\u5EA6\u9010\u9879\u5199\u6EE1\uFF0C\u4E5F\u4E0D\u8981\u5728\u8FD9\u91CC\u91CD\u590D\u201C\u56DB\u3001\u95EE\u9898\u5904\u7406\u660E\u7EC6\u201D\u4E2D\u7684\u5177\u4F53\u95EE\u9898\u6848\u4F8B\u3002",
        "\u56DB\u3001\u95EE\u9898\u5904\u7406\u660E\u7EC6\uFF1A\u53EA\u5217\u5458\u5DE5\u56DE\u7B54\u5B58\u5728\u5177\u4F53\u4E0D\u8DB3\u7684\u6848\u4F8B\uFF0C\u5305\u62EC\u660E\u786E\u9519\u8BEF\u3001\u6709\u8BC1\u636E\u7684\u98CE\u9669\uFF0C\u6216\u786E\u6709\u4E0D\u5F53\u63AA\u8F9E\u7684\u201C\u8868\u8FBE\u53EF\u4F18\u5316\u201D\uFF1B\u7528\u8868\u683C\u8F93\u51FA\u201C\u6D88\u8D39\u8005\u95EE\u9898 / \u5458\u5DE5\u5173\u952E\u56DE\u590D / \u56DE\u7B54\u4E0D\u597D\u7684\u5177\u4F53\u8868\u73B0 / \u95EE\u9898\u5B9A\u6027 / \u8BC1\u636E / \u6539\u8FDB\u5EFA\u8BAE\u201D\u3002\u6B63\u5E38\u56DE\u590D\u3001\u5904\u7406\u65B9\u5411\u5408\u7406\u7684\u56DE\u590D\u3001\u4EC5\u56E0\u5BA2\u6237\u672A\u7EE7\u7EED\u53CD\u9988\u800C\u7ED3\u679C\u65E0\u6CD5\u5224\u65AD\u7684\u8BB0\u5F55\uFF0C\u4EE5\u53CA\u95EE\u9898\u5B9A\u6027\u4E3A\u201C\u672A\u53D1\u73B0\u660E\u663E\u95EE\u9898\u201D\u7684\u8BB0\u5F55\u90FD\u4E0D\u5F97\u5217\u5165\u3002\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684\u6848\u4F8B\u65F6\u76F4\u63A5\u5199\u201C\u5F53\u524D\u6837\u672C\u672A\u53D1\u73B0\u56DE\u7B54\u4E0D\u5F53\u7684\u6848\u4F8B\u201D\uFF0C\u4E0D\u751F\u6210\u8868\u683C\uFF0C\u4E0D\u4E3A\u51D1\u6570\u91CF\u653E\u5927\u666E\u901A\u63AA\u8F9E\u6216\u63A8\u6D4B\u95EE\u9898\u3002",
        "\u4E94\u3001\u6539\u8FDB\u4E0E\u53CD\u9988\uFF1A\u53EA\u6C47\u603B\u524D\u6587\u5DF2\u6709\u8BC1\u636E\u4E14\u503C\u5F97\u884C\u52A8\u7684\u5458\u5DE5\u6539\u8FDB\u3001\u4EA7\u54C1\u5EFA\u8BAE\u6216\u6D41\u7A0B\u5EFA\u8BAE\uFF0C\u5E76\u6CE8\u660E\u5EFA\u8BAE\u5904\u7406\u65B9\uFF1B\u4E0D\u65B0\u589E\u524D\u6587\u6CA1\u6709\u7684\u95EE\u9898\uFF0C\u6CA1\u6709\u5FC5\u8981\u5EFA\u8BAE\u65F6\u76F4\u63A5\u8BF4\u660E\u3002",
        ANALYSIS_JUDGEMENT_RULES
      ].join("\n"),
      requiredResources: [{ resourceId }]
    };
  }
  return {
    id: "qianniu-analyze-service-quality",
    label: "\u5206\u6790\u5BA2\u670D\u63A5\u5F85\u8D28\u91CF",
    prompt: [
      `${referenceToken} \u8BF7\u4EE5\u201C\u5BA2\u670D\u8FD0\u8425\u8D1F\u8D23\u4EBA + \u4EA7\u54C1\u8D1F\u8D23\u4EBA\u201D\u7684\u89C6\u89D2\u5206\u6790\u5F53\u524D\u7B5B\u9009\u5185\u5168\u90E8\u5BA2\u670D\u63A5\u5F85\u8BB0\u5F55\uFF0C\u53EA\u4FDD\u7559\u5BF9\u7ECF\u8425\u3001\u4EA7\u54C1\u6216\u5BA2\u670D\u6539\u8FDB\u6709\u4EF7\u503C\u7684\u7ED3\u8BBA\uFF1B\u5BD2\u6684\u3001\u7EAF\u94FE\u63A5\u3001\u7CFB\u7EDF\u63D0\u793A\u3001\u91CD\u590D\u8BDD\u672F\u548C\u6B63\u5E38\u4F46\u4FE1\u606F\u91CF\u4F4E\u7684\u8BB0\u5F55\u53EF\u4EE5\u7565\u8FC7\u3002`,
      "\u3010\u91CD\u70B9\u5206\u6790\u3011",
      "1. \u96C6\u4E2D\u9700\u6C42\u4E0E\u4EA7\u54C1\u95EE\u9898\uFF1A\u5206\u522B\u63D0\u70BC\u4E3B\u8981\u6D88\u8D39\u8005\u9700\u6C42\u548C\u6709\u81EA\u7136\u8BED\u8A00\u8BC1\u636E\u7684\u660E\u786E\u4EA7\u54C1\u95EE\u9898\uFF0C\u5546\u54C1\u94FE\u63A5\u6216\u5546\u54C1ID\u53EA\u7528\u4E8E\u8BC6\u522B\u7528\u6237\u6307\u7684\u662F\u54EA\u4E2A\u5546\u54C1\uFF1B\u666E\u901A\u5546\u54C1\u4FE1\u606F\u3001\u6750\u8D28\u3001\u989C\u8272\u3001\u5C3A\u5BF8\u6216\u89C4\u683C\u8BE2\u95EE\u4ECD\u5C5E\u4E8E\u6D88\u8D39\u8005\u9700\u6C42\uFF0C\u4E0D\u5199\u6210\u4EA7\u54C1\u95EE\u9898\u3002",
      "2. \u6574\u4F53\u56DE\u590D\u8D28\u91CF\uFF1A\u6982\u62EC\u7B54\u5373\u6240\u95EE\u3001\u51C6\u786E\u5B8C\u6574\u3001\u65B9\u6848\u53EF\u6267\u884C\u548C\u6C9F\u901A\u6001\u5EA6\u7684\u4E3B\u8981\u8868\u73B0\uFF0C\u53EA\u5173\u6CE8\u5F71\u54CD\u8F83\u5927\u6216\u91CD\u590D\u51FA\u73B0\u7684\u4F18\u70B9\u4E0E\u95EE\u9898\u3002",
      "3. \u5BA2\u670D\u5DEE\u5F02\uFF1A\u6309\u804A\u5929\u8BB0\u5F55\u4E2D\u7684\u53D1\u9001\u4EBA\u533A\u5206\u5BA2\u670D\uFF1B\u53EA\u6709\u6837\u672C\u91CF\u548C\u95EE\u9898\u96BE\u5EA6\u5927\u81F4\u53EF\u6BD4\u65F6\u624D\u6BD4\u8F83\uFF0C\u6837\u672C\u5C11\u7684\u5BA2\u670D\u53EA\u8BF4\u660E\u6570\u636E\u4E0D\u8DB3\uFF0C\u4E0D\u6392\u540D\u3001\u4E0D\u6253\u7EFC\u5408\u5206\u3002",
      "4. \u6539\u8FDB\u673A\u4F1A\uFF1A\u53EA\u4FDD\u7559\u6709\u8BC1\u636E\u3001\u503C\u5F97\u884C\u52A8\u7684\u4EA7\u54C1\u3001\u6D41\u7A0B\u3001\u8FD0\u8425\u3001\u77E5\u8BC6\u5E93\u6216\u57F9\u8BAD\u95EE\u9898\uFF0C\u5E76\u533A\u5206\u4F18\u5148\u7EA7\uFF1B\u6362\u8D27\u6162\u3001\u9000\u6B3E\u6162\u3001\u53D1\u8D27\u89C4\u5219\u3001\u94FE\u63A5\u4E0B\u67B6\u3001\u9875\u9762\u6216\u5E93\u5B58\u4E0D\u540C\u6B65\u5C5E\u4E8E\u6D41\u7A0B\u6216\u8FD0\u8425\u95EE\u9898\uFF0C\u4E0D\u5F97\u653E\u8FDB\u4EA7\u54C1\u95EE\u9898\u6392\u884C\u3002",
      "\u3010\u8F93\u51FA\u683C\u5F0F\u3011",
      "\u4E00\u3001\u7BA1\u7406\u6458\u8981\uFF1A\u7528 4\u20146 \u6761\u8BF4\u660E\u4E3B\u8981\u6D88\u8D39\u8005\u9700\u6C42\u3001\u660E\u786E\u4EA7\u54C1\u95EE\u9898\u3001\u6574\u4F53\u56DE\u590D\u8868\u73B0\u3001\u5BA2\u670D\u56E2\u961F\u4F18\u52BF\u548C\u6700\u503C\u5F97\u5173\u6CE8\u7684\u95EE\u9898\uFF1B\u6CA1\u6709\u660E\u663E\u98CE\u9669\u65F6\u76F4\u63A5\u8BF4\u660E\u3002",
      "\u4E8C\u3001\u6D88\u8D39\u8005\u9700\u6C42\u4E0E\u4EA7\u54C1\u95EE\u9898\uFF1A\u5206\u522B\u8F93\u51FA\u4E24\u5F20\u7B80\u8868\u3002A.\u201C\u6D88\u8D39\u8005\u9700\u6C42\u6392\u884C\u201D\u8F93\u51FA\u201C\u6392\u540D / \u9700\u6C42\u7C7B\u522B / \u5177\u4F53\u9700\u6C42 / \u63D0\u95EE\u7528\u6237\u6570 / \u4EE3\u8868\u7528\u6237 / \u6EE1\u8DB3\u60C5\u51B5 / \u5EFA\u8BAE\u52A8\u4F5C\u201D\uFF1BB.\u201C\u660E\u786E\u4EA7\u54C1\u95EE\u9898\u6392\u884C\u201D\u53EA\u6536\u5F55\u5546\u54C1\u7F3A\u9677\u3001\u5F02\u5E38\u3001\u4F7F\u7528\u95EE\u9898\u3001\u4E0E\u63CF\u8FF0\u6216\u9884\u671F\u660E\u663E\u4E0D\u7B26\u53CA\u660E\u786E\u4EA7\u54C1\u6539\u8FDB\u8BC9\u6C42\uFF0C\u8F93\u51FA\u201C\u6392\u540D / \u5546\u54C1ID / \u5546\u54C1\u94FE\u63A5 / \u63D0\u95EE\u7528\u6237\u6570 / \u4EE3\u8868\u7528\u6237 / \u4EA7\u54C1\u95EE\u9898\u7C7B\u522B / \u660E\u786E\u4EA7\u54C1\u53CD\u9988 / \u53EF\u80FD\u5F71\u54CD / \u8BC1\u636E\u5F3A\u5EA6 / \u4EA7\u54C1\u5EFA\u8BAE / \u5EFA\u8BAE\u8D1F\u8D23\u65B9\u201D\u3002\u94FE\u63A5\u672C\u8EAB\u4E0D\u751F\u6210\u8BB0\u5F55\uFF1B\u6D41\u7A0B\u6216\u8FD0\u8425\u95EE\u9898\u4E0D\u5F97\u8FDB\u5165\u8BE5\u8868\uFF1B\u65E0\u6CD5\u786E\u8BA4\u5BF9\u5E94\u5546\u54C1\u65F6\u5199\u201C\u672A\u786E\u8BA4\u5BF9\u5E94\u5546\u54C1\u201D\uFF1B\u8BC1\u636E\u4E0D\u8DB3\u65F6\u4E0D\u5F3A\u884C\u6392\u884C\u3002",
      "\u4E09\u3001\u5BA2\u670D\u8868\u73B0\u5BF9\u6BD4\uFF1A\u53EA\u6BD4\u8F83\u6837\u672C\u53EF\u6BD4\u7684\u5BA2\u670D\uFF0C\u7528\u8868\u683C\u8F93\u51FA\u201C\u5BA2\u670D / \u6709\u6548\u4F1A\u8BDD\u6570 / \u4E3B\u8981\u8868\u73B0 / \u6709\u8BC1\u636E\u7684\u95EE\u9898 / \u7ED3\u8BBA\u201D\uFF1B\u6837\u672C\u4E0D\u8DB3\u8005\u5355\u72EC\u8BF4\u660E\uFF0C\u4E0D\u4E3A\u5B8C\u6574\u800C\u9010\u9879\u8BC4\u4EF7\u6240\u6709\u7EF4\u5EA6\u3002",
      "\u56DB\u3001\u4F18\u5148\u6539\u8FDB\uFF1A\u6309 P0\uFF08\u7ACB\u5373\u5904\u7406\uFF09\u3001P1\uFF08\u8FD1\u671F\u4F18\u5316\uFF09\u3001P2\uFF08\u6301\u7EED\u89C2\u5BDF\uFF09\u5217\u51FA\u503C\u5F97\u884C\u52A8\u7684\u95EE\u9898\u3001\u5BF9\u5E94\u5546\u54C1ID\u6216\u63D0\u95EE\u7528\u6237\u3001\u8BC1\u636E\u3001\u5EFA\u8BAE\u52A8\u4F5C\u548C\u8D1F\u8D23\u56E2\u961F\uFF1B\u6CA1\u6709\u660E\u786E\u95EE\u9898\u7684\u7C7B\u522B\u4E0D\u5FC5\u8F93\u51FA\u3002",
      ANALYSIS_JUDGEMENT_RULES
    ].join("\n"),
    requiredResources: [{ resourceId }]
  };
}
function filterFingerprint(data, standalone = false) {
  const source = JSON.stringify({
    shopName: data.shopName,
    ...standalone && !data.shopName ? { accountName: data.accountName } : {},
    customerNickname: data.query.customerNickname,
    employeeAccount: data.query.employeeAccount,
    startDate: data.query.startDate,
    endDate: data.query.endDate
  });
  let hash = 2166136261;
  for (let index = 0; index < source.length; index += 1) {
    hash ^= source.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}
function statusSection(data) {
  if (!data.query.startDate || !data.query.endDate) {
    return {
      kind: "status",
      id: "qianniu-chat-status",
      title: "\u7B49\u5F85\u67E5\u8BE2",
      message: "\u8BF7\u9009\u62E9\u6709\u6570\u636E\u7684\u5386\u53F2\u65E5\u671F\u5E76\u70B9\u51FB\u201C\u67E5\u8BE2\u201D\u3002",
      tone: "neutral"
    };
  }
  if (data.conversationCount === 0) {
    return {
      kind: "status",
      id: "qianniu-chat-status",
      title: "\u5F53\u524D\u7B5B\u9009\u6CA1\u6709\u6570\u636E",
      message: `${rangeLabel(data)} \u6CA1\u6709\u8FD4\u56DE\u4F1A\u8BDD\uFF0C\u8BF7\u6362\u4E00\u4E2A\u5386\u53F2\u65E5\u671F\u8303\u56F4\u3002`,
      tone: "warning"
    };
  }
  return {
    kind: "metrics",
    id: "qianniu-chat-metrics",
    title: "\u5DF2\u76D1\u542C\u6570\u636E",
    metrics: [
      { id: "conversation-count", label: "\u67E5\u8BE2\u4F1A\u8BDD", value: data.conversationCount, unit: "\u4E2A" },
      { id: "captured-conversation-count", label: "\u5DF2\u8BFB\u4F1A\u8BDD", value: data.capturedConversationCount, unit: "\u4E2A" },
      { id: "message-count", label: "\u804A\u5929\u6D88\u606F", value: data.records.length, unit: "\u6761" }
    ]
  };
}
function exportPayload(data, scope2) {
  return scope2 ? { ...data, exportScope: scope2 } : data;
}
function buildQianniuViewModel(data, url, title) {
  const standalone = new URL(url).hostname === "market.m.taobao.com";
  const shopName = data.shopName || (standalone ? data.accountName || "\u5F53\u524D\u8D26\u53F7" : "\u5343\u725B\u5F53\u524D\u5E97\u94FA");
  const range = rangeLabel(data);
  const filterKey = filterFingerprint(data, standalone);
  const datasetKey = `qianniu:${shopName}:chat-filter:${filterKey}`;
  const conversationKey = datasetKey;
  const hasConversations = data.conversations.length > 0 && (!standalone || Boolean(data.accountName));
  const hasRangeSelection = data.conversations.length > QIANNIU_CHAT_RANGE_SELECTION_THRESHOLD;
  const defaultReferenceToken = hasRangeSelection ? "@\u804A\u5929\u8BB0\u5F55-\u524D100" : "@\u804A\u5929\u8BB0\u5F55";
  const actionMetadata = (scope2) => ({
    cacheResourceKind: scope2 === "first-100" ? "qianniu.chat-records.first-100.xlsx" : "qianniu.chat-records.xlsx",
    cacheSourceIdentity: `chat-filter:${filterKey}`,
    cacheDateBucket: false,
    cacheLabel: `${shopName} ${range}`,
    readyTooltip: "\u70B9\u51FB\u5BFC\u51FA\u804A\u5929\u8BB0\u5F55",
    runningLabel: "\u91C7\u96C6\u4E2D",
    runningMessage: "\u6B63\u5728\u901A\u8FC7\u5343\u725B\u9875\u9762\u63A5\u53E3\u8BFB\u53D6\u804A\u5929\u8BB0\u5F55\uFF0C\u8BF7\u505C\u7559\u5728\u5F53\u524D\u9875\u9762",
    doneLabel: "\u9884\u89C8",
    doneTooltip: "\u804A\u5929\u8BB0\u5F55 XLSX \u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8",
    errorLabel: "\u91CD\u8BD5",
    initialProgress: 5,
    blockInteraction: true
  });
  const resource = hasConversations ? {
    id: "qianniu-chat-records",
    title: hasRangeSelection ? `\u804A\u5929\u8BB0\u5F55-\u524D${QIANNIU_CHAT_FIRST_100_LIMIT}` : "\u804A\u5929\u8BB0\u5F55",
    type: "data-table",
    referenceToken: defaultReferenceToken,
    previewable: true,
    actions: [{
      id: "export-qianniu-chat-records",
      type: "export",
      label: hasRangeSelection ? `\u5BFC\u51FA\u524D${QIANNIU_CHAT_FIRST_100_LIMIT}\u4E2A\u4F1A\u8BDD` : "\u5BFC\u51FA XLSX",
      capability: QIANNIU_CHAT_EXPORT_CAPABILITY,
      payload: exportPayload(data, hasRangeSelection ? "first-100" : void 0),
      defaultState: "ready",
      tooltip: "\u70B9\u51FB\u5BFC\u51FA\u804A\u5929\u8BB0\u5F55",
      metadata: actionMetadata(hasRangeSelection ? "first-100" : void 0)
    }],
    metadata: {
      cardActionId: "export-qianniu-chat-records",
      doneAction: "preview",
      count: data.conversationCount
    }
  } : null;
  const allResource = hasRangeSelection ? {
    id: "qianniu-chat-records-all",
    title: "\u804A\u5929\u8BB0\u5F55-\u5168\u90E8",
    type: "data-table",
    referenceToken: "@\u804A\u5929\u8BB0\u5F55-\u5168\u90E8",
    previewable: true,
    actions: [{
      id: "export-qianniu-chat-records-all",
      type: "export",
      label: "\u5BFC\u51FA\u5168\u90E8\u4F1A\u8BDD",
      capability: QIANNIU_CHAT_EXPORT_CAPABILITY,
      payload: exportPayload(data, "all"),
      defaultState: "ready",
      tooltip: "\u5BFC\u51FA\u5168\u90E8\u804A\u5929\u8BB0\u5F55",
      metadata: actionMetadata()
    }],
    metadata: {
      cardActionId: "export-qianniu-chat-records-all",
      doneAction: "preview",
      count: data.conversations.length
    }
  } : null;
  const resources = resource ? [resource, ...allResource ? [allResource] : []] : [];
  const sections = [statusSection(data)];
  if (resource) {
    sections.push({
      kind: "resources",
      id: "qianniu-chat-resources",
      title: "\u8D44\u6E90/\u6570\u636E",
      resourceIds: resources.map((currentResource) => currentResource.id)
    });
  }
  return {
    schemaVersion: 1,
    site: "taobao",
    platform: "taobao-family",
    module: "qianniu.chat-records",
    pageType: "seller-admin",
    identity: {
      key: datasetKey,
      stableKey: conversationKey,
      displayKey: shopName,
      sourceUrl: url,
      sourceTitle: title,
      entityType: "seller",
      entityId: data.accountName || void 0
    },
    scope: {
      entityKey: conversationKey,
      datasetKey,
      pageKey: "chat-records",
      cacheKey: datasetKey.slice(0, 256)
    },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "replace-resources",
      urlChange: "refresh",
      contentChange: "refresh"
    },
    interaction: {
      composerEnabled: hasConversations,
      ...!hasConversations ? {
        composerDisabledReason: data.query.startDate && data.query.endDate ? "\u5F53\u524D\u7B5B\u9009\u6CA1\u6709\u53EF\u5F15\u7528\u7684\u804A\u5929\u8BB0\u5F55" : "\u8BF7\u5148\u5728\u5343\u725B\u9875\u9762\u70B9\u51FB\u201C\u67E5\u8BE2\u201D"
      } : {}
    },
    resources,
    card: {
      title: "\u5BA2\u670D > \u804A\u5929\u8BB0\u5F55",
      info: {
        shop: {
          name: shopName,
          meta: data.accountName ? [{ id: "account-name", label: "\u5F53\u524D\u8D26\u53F7", value: data.accountName }] : []
        }
      },
      sections
    },
    suggestions: resource ? [buildQianniuAnalysisSuggestion(data, resource.id, defaultReferenceToken)] : [],
    references: resource ? hasRangeSelection && allResource ? [{
      token: "@\u804A\u5929\u8BB0\u5F55-\u524D100",
      label: "\u804A\u5929\u8BB0\u5F55-\u524D100",
      resourceId: resource.id,
      description: `${shopName} ${range} \u7684\u524D100\u4E2A\u4F1A\u8BDD\u804A\u5929\u8BB0\u5F55 XLSX`
    }, {
      token: "@\u804A\u5929\u8BB0\u5F55-\u5168\u90E8",
      label: "\u804A\u5929\u8BB0\u5F55-\u5168\u90E8",
      resourceId: allResource.id,
      description: `${shopName} ${range} \u7684\u5168\u90E8${data.conversations.length}\u4E2A\u4F1A\u8BDD\u804A\u5929\u8BB0\u5F55 XLSX`
    }] : [{
      token: "@\u804A\u5929\u8BB0\u5F55",
      label: "\u804A\u5929\u8BB0\u5F55",
      resourceId: resource.id,
      description: `${shopName} ${range} \u7684\u804A\u5929\u8BB0\u5F55 XLSX`
    }] : [],
    message: conversationMessage(data, shopName, standalone)
  };
}

// packages/tx/qianniu/customer-service/chat-records/observation.ts
var CONVERSATION_API = "mtop.taobao.wireless.amp2.paas.conversation.list";
var QIANNIU_MESSAGE_API = "mtop.taobao.wireless.amp2.im.paas.message.list";
var CURRENT_USER_API = "mtop.user.getUserSimple";
var UNSUPPORTED_CONTENT = "\u8BF7\u5728\u5BA2\u6237\u7AEF\u67E5\u770B\u539F\u59CB\u804A\u5929\u8BB0\u5F55\uFF0C\u7F51\u9875\u7248\u65E0\u6CD5\u5C55\u793A";
var STATE_LIMIT = 12;
var QIANNIU_CHAT_OBSERVATIONS = [
  {
    id: "qianniu-conversation-list",
    mode: "network-response",
    lifecycle: "page",
    request: { urlIncludes: [CONVERSATION_API] },
    captureBody: true
  },
  {
    id: "qianniu-message-list",
    mode: "network-response",
    lifecycle: "page",
    request: { urlIncludes: [QIANNIU_MESSAGE_API] },
    captureBody: true
  },
  {
    id: "qianniu-current-user",
    mode: "network-response",
    lifecycle: "page",
    request: { urlIncludes: [CURRENT_USER_API] },
    captureBody: true
  }
];
var stateByTab = /* @__PURE__ */ new Map();
function record(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function text(value) {
  return value == null ? "" : String(value).trim();
}
function decodeBody(bodyText, base64Encoded) {
  return base64Encoded ? import_node_buffer.Buffer.from(bodyText ?? "", "base64").toString("utf8") : bodyText ?? "";
}
function parseJsonOrJsonp(value) {
  const trimmed = value.trim();
  if (!trimmed) return null;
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
function parseStructuredText(value) {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    return trimmed;
  }
}
function requestData(urlValue, postData) {
  const postText = postData?.trim() ?? "";
  if (postText) {
    const direct = parseStructuredText(postText);
    if (record(direct)) return direct;
    const params = new URLSearchParams(postText);
    const nested = parseStructuredText(params.get("data"));
    if (record(nested)) return nested;
  }
  try {
    const url = new URL(urlValue);
    const nested = parseStructuredText(url.searchParams.get("data"));
    return record(nested) ?? {};
  } catch {
    return {};
  }
}
function requestStartedAt(urlValue, headers) {
  let value = "";
  try {
    value = new URL(urlValue).searchParams.get("t")?.trim() ?? "";
  } catch {
  }
  if (!value && headers) {
    const entry = Object.entries(headers).find(([key]) => key.toLowerCase() === "x-t");
    value = entry?.[1]?.trim() ?? "";
  }
  const timestamp2 = Number(value);
  return Number.isFinite(timestamp2) && timestamp2 > 0 ? timestamp2 : null;
}
function responseApi(value) {
  return text(record(value)?.api);
}
function responseData(value) {
  return record(record(value)?.data) ?? {};
}
function responseSucceeded(value) {
  const response = record(value);
  if (!response || response.ret == null) return true;
  const results = Array.isArray(response.ret) ? response.ret : [response.ret];
  return results.some((item) => /^success(?:::|$)/iu.test(text(item)));
}
function parseQianniuMessagePage(value) {
  const parsed = typeof value === "string" ? parseJsonOrJsonp(value) : value;
  const response = record(parsed);
  if (responseApi(parsed) !== QIANNIU_MESSAGE_API) return null;
  if (!responseSucceeded(parsed)) return null;
  const data = record(response?.data);
  if (!data || !Array.isArray(data.userMessages)) return null;
  const hasMore = data.hasMore === true || text(data.hasMore).toLowerCase() === "true";
  return {
    messages: data.userMessages,
    hasMore,
    nextCursor: hasMore ? text(data.nextCursor) || null : null
  };
}
function stripTaobaoDomain(value) {
  return text(value).replace(/^cntaobao/iu, "");
}
function dateFromCompact(value) {
  const compact = text(value);
  return /^\d{8}$/u.test(compact) ? `${compact.slice(0, 4)}-${compact.slice(4, 6)}-${compact.slice(6, 8)}` : null;
}
function emptyQuery() {
  return {
    customerNickname: null,
    employeeAccount: null,
    startDate: null,
    endDate: null
  };
}
function queryFromRequest(value) {
  return {
    customerNickname: stripTaobaoDomain(value.targetWwNick) || null,
    employeeAccount: stripTaobaoDomain(value.selfWwNick) || null,
    startDate: dateFromCompact(value.beginDate),
    endDate: dateFromCompact(value.endDate)
  };
}
function requestVersion(urlValue) {
  try {
    return new URL(urlValue).searchParams.get("v")?.trim() || "1.0";
  } catch {
    return "1.0";
  }
}
function requestBoolean(value, fallback) {
  if (value === true || text(value).toLowerCase() === "true") return true;
  if (value === false || text(value).toLowerCase() === "false") return false;
  return fallback;
}
function messageRequestTemplate(request, url) {
  const userNick = text(request.userNick);
  const cursor = text(request.cursor);
  if (!userNick || !cursor) return null;
  return {
    api: QIANNIU_MESSAGE_API,
    version: requestVersion(url),
    userNick,
    cursor,
    forward: requestBoolean(request.forward, true),
    count: Math.max(1, Math.trunc(Number(request.count)) || 100),
    needRecalledContent: requestBoolean(request.needRecalledContent, true)
  };
}
function tabKey(tabId) {
  return tabId == null ? "page" : String(tabId);
}
function createState(pageIdentity = "") {
  return {
    pageIdentity,
    pageContextRead: false,
    queryRequestStartedAt: null,
    shopName: "",
    accountName: "",
    query: emptyQuery(),
    conversations: /* @__PURE__ */ new Map(),
    messageRequestTemplate: null,
    messagePagination: null,
    capturedConversationIds: /* @__PURE__ */ new Set(),
    records: /* @__PURE__ */ new Map()
  };
}
function retainState(tabId, state) {
  const key = tabKey(tabId);
  stateByTab.delete(key);
  stateByTab.set(key, state);
  while (stateByTab.size > STATE_LIMIT) {
    stateByTab.delete(stateByTab.keys().next().value);
  }
}
function stateFor(tabId, pageIdentity = "") {
  const key = tabKey(tabId);
  const current = stateByTab.get(key);
  if (current && (!pageIdentity || !current.pageIdentity || current.pageIdentity === pageIdentity)) {
    if (pageIdentity) current.pageIdentity = pageIdentity;
    retainState(tabId, current);
    return current;
  }
  const next = createState(pageIdentity);
  retainState(tabId, next);
  return next;
}
function mergePage(state, page) {
  state.shopName = inferQianniuShopName(page) || state.shopName;
  state.accountName = inferQianniuAccountName(page) || state.accountName;
}
function conversationList(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const raw = record(item) ?? {};
    return {
      id: text(record(raw.cid)?.appCid),
      displayName: text(raw.displayName),
      userId: text(record(raw.userID)?.appUid)
    };
  }).filter((item) => Boolean(item.id));
}
function formatChinaDateTime(value) {
  const timestamp2 = Number(value);
  if (!Number.isFinite(timestamp2) || timestamp2 <= 0) return "";
  return new Date(timestamp2 + 8 * 60 * 60 * 1e3).toISOString().slice(0, 19).replace("T", " ");
}
function contentObject(value) {
  const parsed = parseStructuredText(text(value));
  return record(parsed) ?? {};
}
function messageContent(value) {
  const content = contentObject(value);
  const directText = text(content.text);
  if (directText) return directText;
  const nestedValue = parseStructuredText(text(content.data));
  const nested = record(nestedValue);
  for (const candidate of [nested?.text, nested?.plainText, nested?.title, nested?.caption]) {
    const nestedText = text(candidate);
    if (nestedText) return nestedText;
  }
  for (const key of ["texts", "list"]) {
    const items = Array.isArray(nested?.[key]) ? nested[key] : [];
    const combined = items.map((item) => text(record(item)?.text)).filter(Boolean).join("\n");
    if (combined) return combined;
  }
  const mediaUrl = text(nested?.url);
  if (mediaUrl) return mediaUrl;
  for (const candidate of [content.summary, content.title, content.degradeText]) {
    const fallback = text(candidate);
    if (fallback) return fallback;
  }
  return UNSUPPORTED_CONTENT;
}
function senderRole(senderName, accountName, shopName) {
  if (!senderName) return "system";
  const belongsTo = (identity2) => Boolean(identity2) && (senderName === identity2 || senderName.startsWith(`${identity2}:`));
  if (belongsTo(accountName) || belongsTo(shopName)) return "self";
  if (!accountName && !shopName) return "unknown";
  return "counterparty";
}
function messageRecords(input) {
  if (!Array.isArray(input.messages)) return [];
  const conversationId = text(input.request.cid);
  const conversation = input.state.conversations.get(conversationId);
  return input.messages.map((item) => {
    const raw = record(item) ?? {};
    const messageId = text(raw.messageId) || text(raw.bizUnique);
    const senderName = stripTaobaoDomain(record(raw.extMap)?.sender_nick);
    if (!messageId) return null;
    return {
      shopName: input.state.shopName,
      accountName: input.state.accountName,
      queryCustomerNickname: input.state.query.customerNickname ?? "",
      queryEmployeeAccount: input.state.query.employeeAccount ?? "",
      queryStartDate: input.state.query.startDate ?? "",
      queryEndDate: input.state.query.endDate ?? "",
      conversationName: conversation?.displayName ?? "",
      conversationId: text(record(raw.cid)?.appCid) || conversationId,
      messageId,
      sentAt: formatChinaDateTime(raw.sendTime),
      senderName,
      senderRole: senderRole(senderName, input.state.accountName, input.state.shopName),
      messageType: text(raw.contentType),
      content: messageContent(raw.content)
    };
  }).filter((item) => Boolean(item));
}
function messageResponseMatchesConversation(messages, conversationId) {
  if (!Array.isArray(messages)) return false;
  return messages.every((item) => text(record(record(item)?.cid)?.appCid) === conversationId);
}
function recordsFromQianniuMessagePage(input) {
  const state = createState();
  state.shopName = input.dataset.shopName;
  state.accountName = input.dataset.accountName;
  state.query = { ...input.dataset.query };
  state.conversations.set(input.conversation.id, input.conversation);
  return messageRecords({
    state,
    request: { cid: input.conversation.id },
    messages: input.messages
  });
}
function snapshot(state) {
  const records = Array.from(state.records.values()).sort((left, right) => left.sentAt.localeCompare(right.sentAt) || left.messageId.localeCompare(right.messageId));
  return {
    shopName: state.shopName,
    accountName: state.accountName,
    query: { ...state.query },
    conversations: Array.from(state.conversations.values()),
    messageRequestTemplate: state.messageRequestTemplate ? { ...state.messageRequestTemplate } : null,
    messagePagination: state.messagePagination ? { ...state.messagePagination } : null,
    conversationCount: state.conversations.size,
    capturedConversationCount: state.capturedConversationIds.size,
    records
  };
}
function seedQianniuPageState(tabId, page, pageIdentity = "") {
  const state = stateFor(tabId, pageIdentity);
  state.pageContextRead = true;
  mergePage(state, page);
  return snapshot(state);
}
function qianniuChatObservations(context) {
  return isQianniuChatRecordUrl(context.url) ? QIANNIU_CHAT_OBSERVATIONS : [];
}
async function observeQianniuChatData(context) {
  if (context.event.mode !== "network-response" || !isQianniuChatRecordUrl(context.url)) return null;
  const response = parseJsonOrJsonp(decodeBody(
    context.event.bodyText,
    context.event.base64Encoded
  ));
  const api = responseApi(response);
  if (![CONVERSATION_API, QIANNIU_MESSAGE_API, CURRENT_USER_API].includes(api)) return null;
  const state = stateFor(context.tabId, context.pageIdentity);
  if (!state.pageContextRead) {
    state.pageContextRead = true;
    const page = normalizeQianniuPageProbe(
      await context.eval(QIANNIU_PAGE_CONTEXT_PROBE_JS).catch(() => null)
    );
    if (page) mergePage(state, page);
  }
  const request = requestData(context.event.request.url, context.event.request.postData);
  const startedAt = requestStartedAt(
    context.event.request.url,
    context.event.request.headers
  );
  const data = responseData(response);
  if (api === CURRENT_USER_API) {
    state.accountName = text(data.displayNick) || text(data.nick) || state.accountName;
  } else if (api === CONVERSATION_API) {
    const responseRecognized = responseSucceeded(response) && Array.isArray(data.result);
    const responseOlderThanCurrent = startedAt != null && state.queryRequestStartedAt != null && startedAt < state.queryRequestStartedAt;
    if (!responseRecognized || responseOlderThanCurrent) {
      import_plugins2.logger.warn("qianniu chat conversation response ignored", {
        reason: !responseRecognized ? "unrecognized-response" : "older-query-response"
      });
    } else {
      state.queryRequestStartedAt = startedAt;
      state.query = queryFromRequest(request);
      state.conversations = new Map(conversationList(data.result).map((item) => [item.id, item]));
      state.messageRequestTemplate = null;
      state.messagePagination = null;
      state.capturedConversationIds.clear();
      state.records.clear();
    }
  } else if (api === QIANNIU_MESSAGE_API) {
    const conversationId = text(request.cid);
    const conversationKnown = Boolean(conversationId) && state.conversations.has(conversationId);
    const messageArrayRecognized = Array.isArray(data.userMessages);
    const responseMessageCount = Array.isArray(data.userMessages) ? data.userMessages.length : null;
    const responseOlderThanQuery = startedAt != null && state.queryRequestStartedAt != null && startedAt < state.queryRequestStartedAt;
    const responseMatches = conversationKnown && !responseOlderThanQuery && responseSucceeded(response) && messageResponseMatchesConversation(data.userMessages, conversationId);
    if (responseMatches) {
      const page = parseQianniuMessagePage(response);
      state.messageRequestTemplate ??= messageRequestTemplate(
        request,
        context.event.request.url
      );
      state.messagePagination = page ? {
        conversationId,
        hasMore: page.hasMore,
        nextCursor: page.nextCursor
      } : null;
      state.capturedConversationIds.add(conversationId);
      for (const item of messageRecords({ state, request, messages: data.userMessages })) {
        state.records.set(`${item.conversationId}\0${item.messageId}`, item);
      }
    } else {
      import_plugins2.logger.warn("qianniu chat message response ignored", {
        reason: responseOlderThanQuery ? "older-query-response" : "conversation-mismatch",
        conversationKnown,
        messageArrayRecognized,
        messageCount: responseMessageCount
      });
    }
  }
  retainState(context.tabId, state);
  const dataset = snapshot(state);
  import_plugins2.logger.info("qianniu chat data observed", {
    source: api,
    startDate: dataset.query.startDate,
    endDate: dataset.query.endDate,
    conversationCount: dataset.conversationCount,
    capturedConversationCount: dataset.capturedConversationCount,
    messageCount: dataset.records.length
  });
  return {
    data: dataset,
    viewModel: buildQianniuViewModel(dataset, context.url, context.title)
  };
}
function resetQianniuChatState() {
  stateByTab.clear();
}

// packages/tx/qianniu/customer-service/chat-records/mtop-collector.ts
var PAGE_EVAL_TIMEOUT_MS = 5e4;
var MAX_MESSAGE_PAGES = 200;
var MAX_PAGE_ATTEMPTS = 3;
var QIANNIU_FRAME_HOSTNAME = "market.m.taobao.com";
var QIANNIU_FRAME_PATH = "/app/qn/im-history-search/index.html";
var QIANNIU_FRAME_TARGET = {
  urlIncludes: [QIANNIU_FRAME_HOSTNAME, QIANNIU_FRAME_PATH]
};
var QIANNIU_MTOP_REQUEST_DELAY_MIN_MS = 2e3;
var QIANNIU_MTOP_REQUEST_DELAY_MAX_MS = 4e3;
var defaultRuntime = {
  evaluate: (source) => import_plugins3.browser.eval(source, {
    frame: QIANNIU_FRAME_TARGET,
    timeoutMs: PAGE_EVAL_TIMEOUT_MS
  }),
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  random: Math.random
};
function createQianniuMtopCollectorRuntime(overrides = {}) {
  return { ...defaultRuntime, ...overrides };
}
function qianniuMtopRequestDelayMs(random = Math.random) {
  const unit = Math.min(1, Math.max(0, Number(random()) || 0));
  return Math.min(
    QIANNIU_MTOP_REQUEST_DELAY_MAX_MS,
    QIANNIU_MTOP_REQUEST_DELAY_MIN_MS + Math.floor(unit * (QIANNIU_MTOP_REQUEST_DELAY_MAX_MS - QIANNIU_MTOP_REQUEST_DELAY_MIN_MS + 1))
  );
}
function buildQianniuMessageRequestSource(input) {
  const safeInput = {
    api: input.template.api,
    version: input.template.version || "1.0",
    userNick: input.template.userNick,
    cursor: input.cursor,
    forward: input.template.forward,
    count: input.template.count,
    needRecalledContent: input.template.needRecalledContent,
    cid: input.conversation.id,
    userId: input.conversation.userId,
    expectedHost: QIANNIU_FRAME_HOSTNAME,
    expectedPath: QIANNIU_FRAME_PATH
  };
  return String.raw`(async () => {
    const input = ${JSON.stringify(safeInput)};
    const fail = (message) => { throw new Error(message); };
    if (location.hostname.toLowerCase() !== input.expectedHost
      || location.pathname.toLowerCase() !== input.expectedPath) {
      fail('采集过程中已离开千牛聊天记录页面');
    }
    const runtime = window.lib && window.lib.mtop;
    const request = runtime && runtime.request;
    if (typeof request !== 'function') {
      fail('当前千牛页面没有可用的原生 MTop 运行时');
    }
    return request.call(runtime, {
      api: input.api,
      v: input.version,
      data: {
        userNick: input.userNick,
        cid: input.cid,
        userId: input.userId,
        cursor: input.cursor,
        forward: input.forward,
        count: input.count,
        needRecalledContent: input.needRecalledContent
      },
      type: 'get',
      dataType: 'jsonp',
      timeout: 45000
    });
  })()`;
}
function assertRequestContract(dataset) {
  const template = dataset.messageRequestTemplate;
  if (!template || template.api !== QIANNIU_MESSAGE_API) {
    throw new Error("\u6CA1\u6709\u76D1\u542C\u5230\u5F53\u524D\u5343\u725B\u6D88\u606F\u63A5\u53E3\uFF0C\u63A5\u53E3\u540D\u79F0\u53EF\u80FD\u5DF2\u7ECF\u53D8\u5316\uFF0C\u5DF2\u505C\u6B62\u5BFC\u51FA");
  }
  if (!template.userNick || !template.cursor) {
    throw new Error("\u5343\u725B\u6D88\u606F\u63A5\u53E3\u7F3A\u5C11\u53EF\u590D\u7528\u7684\u81EA\u7136\u8BF7\u6C42\u53C2\u6570\uFF0C\u8BF7\u91CD\u65B0\u70B9\u51FB\u201C\u67E5\u8BE2\u201D\u540E\u518D\u5BFC\u51FA");
  }
  const missingUser = dataset.conversations.find((conversation) => !conversation.userId);
  if (missingUser) {
    throw new Error(`\u4F1A\u8BDD\u201C${missingUser.displayName || missingUser.id}\u201D\u7F3A\u5C11\u7528\u6237 ID\uFF0C\u5343\u725B\u4F1A\u8BDD\u63A5\u53E3\u7ED3\u6784\u53EF\u80FD\u5DF2\u7ECF\u53D8\u5316\uFF0C\u5DF2\u505C\u6B62\u5BFC\u51FA`);
  }
  return template;
}
function assertMessageResponse(dataset, conversation, response) {
  const page = parseQianniuMessagePage(response);
  if (!page) {
    throw new Error("\u5343\u725B\u6D88\u606F\u63A5\u53E3\u8FD4\u56DE\u7ED3\u679C\u4E0D\u6B63\u786E\uFF0C\u63A5\u53E3\u53EF\u80FD\u5DF2\u7ECF\u53D8\u5316\uFF0C\u5DF2\u505C\u6B62\u5BFC\u51FA");
  }
  const records = recordsFromQianniuMessagePage({
    dataset,
    conversation,
    messages: page.messages
  });
  if (records.length !== page.messages.length) {
    throw new Error(`\u4F1A\u8BDD\u201C${conversation.displayName || conversation.id}\u201D\u5B58\u5728\u65E0\u6CD5\u8BC6\u522B\u7684\u6D88\u606F\uFF0C\u5DF2\u505C\u6B62\u5BFC\u51FA`);
  }
  const mismatch = page.messages.some((message) => {
    const raw = message && typeof message === "object" ? message : {};
    const cid = raw.cid && typeof raw.cid === "object" ? raw.cid : {};
    return String(cid.appCid ?? "").trim() !== conversation.id;
  });
  if (mismatch || records.some((record2) => record2.conversationId !== conversation.id)) {
    throw new Error(`\u5343\u725B\u6D88\u606F\u63A5\u53E3\u8FD4\u56DE\u4E86\u5176\u4ED6\u4F1A\u8BDD\u7684\u6570\u636E\uFF08\u9884\u671F\uFF1A${conversation.displayName || conversation.id}\uFF09\uFF0C\u5DF2\u505C\u6B62\u5BFC\u51FA`);
  }
  return { page, records };
}
function mergeRecords(target, records) {
  for (const record2 of records) {
    target.set(`${record2.conversationId}\0${record2.messageId}`, record2);
  }
}
function errorMessage(error) {
  return error instanceof Error && error.message.trim() ? error.message.trim() : "\u5343\u725B\u6D88\u606F\u63A5\u53E3\u8BF7\u6C42\u5931\u8D25";
}
async function collectQianniuChatRecordsViaMtop(dataset, runtime = defaultRuntime) {
  const template = assertRequestContract(dataset);
  const records = /* @__PURE__ */ new Map();
  let requestCount = 0;
  const requestPage = async (conversation, cursor) => {
    if (requestCount > 0) {
      await runtime.sleep(qianniuMtopRequestDelayMs(runtime.random));
    }
    requestCount += 1;
    return runtime.evaluate(buildQianniuMessageRequestSource({ template, conversation, cursor }));
  };
  for (let conversationIndex = 0; conversationIndex < dataset.conversations.length; conversationIndex += 1) {
    const conversation = dataset.conversations[conversationIndex];
    const cursors = /* @__PURE__ */ new Set();
    let cursor = template.cursor;
    for (let pageIndex = 0; pageIndex < MAX_MESSAGE_PAGES; pageIndex += 1) {
      if (cursors.has(cursor)) {
        throw new Error(`\u4F1A\u8BDD\u201C${conversation.displayName || conversation.id}\u201D\u7684\u6D88\u606F\u5206\u9875\u6E38\u6807\u91CD\u590D\uFF0C\u5DF2\u505C\u6B62\u5BFC\u51FA`);
      }
      cursors.add(cursor);
      let validated = null;
      let lastError = null;
      for (let attempt = 1; attempt <= MAX_PAGE_ATTEMPTS; attempt += 1) {
        try {
          const response = await requestPage(conversation, cursor);
          const candidate = assertMessageResponse(dataset, conversation, response);
          if (candidate.page.hasMore) {
            if (!candidate.page.nextCursor) {
              throw new Error(`\u4F1A\u8BDD\u201C${conversation.displayName || conversation.id}\u201D\u7684\u6D88\u606F\u5206\u9875\u6E38\u6807\u7F3A\u5931`);
            }
            if (cursors.has(candidate.page.nextCursor)) {
              throw new Error(`\u4F1A\u8BDD\u201C${conversation.displayName || conversation.id}\u201D\u7684\u6D88\u606F\u5206\u9875\u6E38\u6807\u91CD\u590D`);
            }
          }
          validated = candidate;
          break;
        } catch (error) {
          lastError = error;
          if (attempt >= MAX_PAGE_ATTEMPTS) {
            throw new Error(
              `\u4F1A\u8BDD\u201C${conversation.displayName || conversation.id}\u201D\u7B2C ${pageIndex + 1} \u9875\u8FDE\u7EED ${MAX_PAGE_ATTEMPTS} \u6B21\u8BFB\u53D6\u5931\u8D25\uFF0C\u5DF2\u505C\u6B62\u5BFC\u51FA\uFF1A${errorMessage(lastError)}`
            );
          }
        }
      }
      if (!validated) {
        throw new Error(`\u4F1A\u8BDD\u201C${conversation.displayName || conversation.id}\u201D\u7B2C ${pageIndex + 1} \u9875\u8BFB\u53D6\u5931\u8D25`);
      }
      mergeRecords(records, validated.records);
      if (!validated.page.hasMore) break;
      cursor = validated.page.nextCursor;
      if (pageIndex + 1 >= MAX_MESSAGE_PAGES) {
        throw new Error(`\u4F1A\u8BDD\u201C${conversation.displayName || conversation.id}\u201D\u7684\u6D88\u606F\u5206\u9875\u8D85\u8FC7 ${MAX_MESSAGE_PAGES} \u9875\uFF0C\u5DF2\u505C\u6B62\u4EE5\u907F\u514D\u65E0\u9650\u91C7\u96C6`);
      }
    }
    runtime.progress?.({
      conversationIndex: conversationIndex + 1,
      conversationCount: dataset.conversations.length,
      conversation,
      messageCount: records.size
    });
  }
  return {
    ...dataset,
    conversationCount: dataset.conversations.length,
    capturedConversationCount: dataset.conversations.length,
    records: Array.from(records.values()).sort((left, right) => left.sentAt.localeCompare(right.sentAt) || left.messageId.localeCompare(right.messageId))
  };
}

// packages/tx/qianniu/customer-service/chat-records/export-action.ts
var import_plugins4 = require("@dabi/plugins");

// packages/tx/qianniu/customer-service/chat-records/workbook.ts
var DETAIL_HEADERS = ["\u5E8F\u53F7", "\u53D1\u9001\u4EBA", "\u53D1\u9001\u65F6\u95F4", "\u6D88\u606F\u7C7B\u578B", "\u804A\u5929\u5185\u5BB9"];
var QIANNIU_IMAGE_REFERER = "https://myseller.taobao.com/";
var CHAT_IMAGE_SIZE_PX = 400;
var CHAT_IMAGE_ROW_HEIGHT_POINTS = 304;
var IMAGE_URL_PATTERN = /(?:data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/=]+|https?:\/\/[^\s<>"']+|\/\/[^\s<>"']+)/giu;
var IMAGE_FILE_PATTERN = /\.(?:avif|bmp|gif|jpe?g|png|webp)(?:$|[?#])/iu;
var SYSTEM_MESSAGE_PATTERNS = [
  /^欢迎您光临/u,
  /^当前用户来自(?:\s|$)/u,
  /^请确认收货地址/u,
  /^请在客户端查看原始聊天记录/u
];
function emptyXlsxRow() {
  return { c0: "", c1: "", c2: "", c3: "", c4: "" };
}
function compactDate(value) {
  const match = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/u.exec(value.trim());
  if (!match) return value.trim();
  const date = `${Number(match[1])}/${Number(match[2])}/${Number(match[3])}`;
  return match[4] && match[5] ? `${date} ${String(match[4]).padStart(2, "0")}:${match[5]}` : date;
}
function optionalFilterHeader(label, value) {
  const normalized = value?.trim();
  return normalized ? `${label}\uFF1A${normalized}` : "";
}
function displayMessageType(record2, isImage) {
  const rawType = record2.messageType.trim().toLowerCase();
  if (!isImage && (rawType === "101" || /system|notice|notification|event/u.test(rawType) || SYSTEM_MESSAGE_PATTERNS.some((pattern) => pattern.test(record2.content.trim())))) {
    return "\u7CFB\u7EDF\u6D88\u606F";
  }
  if (record2.senderRole === "self") return "\u5BA2\u670D\u6D88\u606F";
  if (record2.senderRole === "counterparty") return "\u7528\u6237\u6D88\u606F";
  return record2.senderRole === "system" ? "\u7CFB\u7EDF\u6D88\u606F" : "\u672A\u77E5\u6D88\u606F";
}
function normalizeImageUrl(value) {
  const cleaned = value.replace(/[),.;，。；）]+$/gu, "");
  if (cleaned.startsWith("data:image/")) return cleaned;
  const absolute = cleaned.startsWith("//") ? `https:${cleaned}` : cleaned;
  try {
    const url = new URL(absolute);
    if (!/^https?:$/u.test(url.protocol)) return null;
    if (IMAGE_FILE_PATTERN.test(`${url.pathname}${url.search}${url.hash}`)) return url.href;
    if (/\.(?:alicdn|tbcdn)\.com$/iu.test(url.hostname) && /\/(?:imgextra|bao\/uploaded|tfscom|i\d)\//iu.test(url.pathname)) {
      return url.href;
    }
  } catch {
    return null;
  }
  return null;
}
function messageImageUrl(content) {
  for (const match of content.matchAll(IMAGE_URL_PATTERN)) {
    const imageUrl = normalizeImageUrl(match[0]);
    if (imageUrl) return imageUrl;
  }
  return null;
}
function xlsxImage(imageUrl, row2) {
  return imageUrl.startsWith("data:image/") ? { base64: imageUrl, col: 4, row: row2, width: CHAT_IMAGE_SIZE_PX, height: CHAT_IMAGE_SIZE_PX } : {
    url: imageUrl,
    referer: QIANNIU_IMAGE_REFERER,
    col: 4,
    row: row2,
    width: CHAT_IMAGE_SIZE_PX,
    height: CHAT_IMAGE_SIZE_PX
  };
}
function buildQianniuChatWorkbookSheet(dataset) {
  const period = [dataset.query.startDate, dataset.query.endDate].filter((value) => Boolean(value)).map(compactDate).join(" - ") || "\u5F53\u524D\u7B5B\u9009";
  const columns2 = [
    { key: "c0", header: "", format: "text", width: 10 },
    { key: "c1", header: "", format: "text", width: 28 },
    { key: "c2", header: "", format: "text", width: 20 },
    { key: "c3", header: "", format: "text", width: 16 },
    { key: "c4", header: "", format: "text", width: 60 }
  ];
  const recordsByConversation = /* @__PURE__ */ new Map();
  for (const record2 of dataset.records) {
    const records = recordsByConversation.get(record2.conversationId) ?? [];
    records.push(record2);
    recordsByConversation.set(record2.conversationId, records);
  }
  const conversations = dataset.conversations.map((conversation) => ({
    id: conversation.id,
    name: conversation.displayName || conversation.id
  }));
  const knownIds = new Set(conversations.map((conversation) => conversation.id));
  for (const record2 of dataset.records) {
    if (knownIds.has(record2.conversationId)) continue;
    knownIds.add(record2.conversationId);
    conversations.push({
      id: record2.conversationId,
      name: record2.conversationName || record2.conversationId
    });
  }
  const rows = [
    {
      c0: `\u5E97\u94FA\uFF1A${dataset.shopName || "\u5F53\u524D\u5E97\u94FA"}`,
      c1: `\u7B5B\u9009\u5468\u671F\uFF1A${period}`,
      c2: optionalFilterHeader("\u5BA2\u6237", dataset.query.customerNickname),
      c3: optionalFilterHeader("\u5BA2\u670D", dataset.query.employeeAccount),
      c4: ""
    },
    emptyXlsxRow()
  ];
  const images = [];
  const rowHeights = {};
  conversations.forEach((conversation, conversationIndex) => {
    if (conversationIndex > 0) rows.push(emptyXlsxRow());
    rows.push({ c0: "\u5BA2\u6237", c1: conversation.name, c2: "", c3: "", c4: "" });
    rows.push({
      c0: DETAIL_HEADERS[0],
      c1: DETAIL_HEADERS[1],
      c2: DETAIL_HEADERS[2],
      c3: DETAIL_HEADERS[3],
      c4: DETAIL_HEADERS[4]
    });
    const records = (recordsByConversation.get(conversation.id) ?? []).sort((left, right) => left.sentAt.localeCompare(right.sentAt) || left.messageId.localeCompare(right.messageId));
    records.forEach((record2, recordIndex) => {
      const imageUrl = messageImageUrl(record2.content);
      rows.push({
        c0: recordIndex + 1,
        c1: record2.senderName,
        c2: compactDate(record2.sentAt),
        c3: displayMessageType(record2, Boolean(imageUrl)),
        c4: imageUrl ? "\u56FE\u7247" : record2.content
      });
      if (imageUrl) {
        const imageRow = rows.length - 1;
        images.push(xlsxImage(imageUrl, imageRow));
        rowHeights[imageRow + 1] = CHAT_IMAGE_ROW_HEIGHT_POINTS;
      }
    });
  });
  return { columns: columns2, rows, images, rowHeights };
}

// packages/tx/qianniu/customer-service/chat-records/export-action.ts
function safeSegment(value, fallback) {
  const cleaned = value.trim().replace(/[\\/:*?"<>|]/gu, "").replace(/[\s.]+$/gu, "").replace(/^[\s.]+/gu, "").slice(0, 120);
  return cleaned || fallback;
}
function selectQianniuChatExportDataset(payload) {
  const dataset = normalizeQianniuChatRecordDataset(payload);
  if (!dataset) return null;
  const raw = payload && typeof payload === "object" ? payload : {};
  const scope2 = raw.exportScope === "first-100" ? "first-100" : "all";
  const sourceConversationCount = dataset.conversations.length;
  if (scope2 === "all") return { dataset, scope: scope2, sourceConversationCount };
  const conversations = dataset.conversations.slice(0, QIANNIU_CHAT_FIRST_100_LIMIT);
  return {
    dataset: {
      ...dataset,
      conversations,
      conversationCount: conversations.length
    },
    scope: scope2,
    sourceConversationCount
  };
}
var runQianniuChatAction = async (context) => {
  const runId = `qianniu-chat:${context.capability}:${Date.now()}`;
  if (context.capability !== QIANNIU_CHAT_EXPORT_CAPABILITY) {
    return {
      status: "error",
      runId,
      errorCode: "ACTION_NOT_SUPPORTED",
      message: "\u4E0D\u652F\u6301\u7684\u5343\u725B\u804A\u5929\u8BB0\u5F55\u52A8\u4F5C"
    };
  }
  if (!isQianniuChatRecordUrl(context.url)) {
    return {
      status: "error",
      runId,
      errorCode: "QIANNIU_CHAT_PAGE_MISMATCH",
      message: "\u8BF7\u5728\u5343\u725B\u201C\u5BA2\u670D > \u804A\u5929\u8BB0\u5F55\u201D\u9875\u9762\u6267\u884C\u6B64\u64CD\u4F5C"
    };
  }
  const selection = selectQianniuChatExportDataset(context.payload);
  if (!selection || selection.dataset.conversations.length === 0) {
    return {
      status: "error",
      runId,
      errorCode: "QIANNIU_CHAT_DATA_EMPTY",
      message: "\u5F53\u524D\u7B5B\u9009\u6CA1\u6709\u4F1A\u8BDD\uFF0C\u8BF7\u5148\u5728\u9875\u9762\u67E5\u8BE2\u6709\u6570\u636E\u7684\u5386\u53F2\u65E5\u671F"
    };
  }
  const { dataset, scope: scope2, sourceConversationCount } = selection;
  (0, import_plugins4.updateActionStatus)({
    phase: "running",
    progress: 8,
    message: `\u6B63\u5728\u51C6\u5907\u8BFB\u53D6 ${dataset.conversations.length} \u4E2A\u4F1A\u8BDD`
  });
  let collected;
  try {
    collected = await collectQianniuChatRecordsViaMtop(
      dataset,
      createQianniuMtopCollectorRuntime({
        progress: ({ conversationIndex, conversationCount }) => {
          (0, import_plugins4.updateActionStatus)({
            phase: "running",
            progress: Math.min(85, 8 + Math.round(conversationIndex / conversationCount * 77)),
            message: `\u5DF2\u8BFB\u53D6 ${conversationIndex}/${conversationCount} \u4E2A\u4F1A\u8BDD`
          });
        }
      })
    );
  } catch (error) {
    return {
      status: "error",
      runId,
      errorCode: "QIANNIU_CHAT_COLLECT_FAILED",
      message: error instanceof Error ? error.message : "\u5343\u725B\u804A\u5929\u8BB0\u5F55\u91C7\u96C6\u5931\u8D25"
    };
  }
  (0, import_plugins4.updateActionStatus)({
    phase: "running",
    progress: 90,
    message: dataset.conversations.length === 1 ? `\u6B63\u5728\u5BFC\u51FA\u5F53\u524D\u4F1A\u8BDD\u7684 ${collected.records.length} \u6761\u804A\u5929\u6D88\u606F` : `\u5DF2\u8BFB\u53D6 ${collected.records.length} \u6761\u804A\u5929\u6D88\u606F\uFF0C\u6B63\u5728\u751F\u6210 XLSX`
  });
  const shopName = safeSegment(collected.shopName || (new URL(context.url).hostname === "market.m.taobao.com" ? collected.accountName : ""), "\u5F53\u524D\u5E97\u94FA");
  const dateRange = safeSegment(
    [collected.query.startDate, collected.query.endDate].filter(Boolean).join("_"),
    "\u5F53\u524D\u7B5B\u9009"
  );
  const fileNameSegments = [];
  if (collected.query.customerNickname) {
    fileNameSegments.push(`\u5BA2\u6237-${safeSegment(collected.query.customerNickname, "\u672A\u77E5\u5BA2\u6237")}`);
  }
  if (collected.query.employeeAccount) {
    fileNameSegments.push(`\u5BA2\u670D-${safeSegment(collected.query.employeeAccount, "\u672A\u77E5\u5BA2\u670D")}`);
  }
  fileNameSegments.push(dateRange, scope2 === "first-100" ? "\u804A\u5929\u8BB0\u5F55-\u524D100" : "\u804A\u5929\u8BB0\u5F55");
  const workbookSheet = buildQianniuChatWorkbookSheet(collected);
  const saved = await (0, import_plugins4.saveXLSX)({
    path: ["\u5343\u725B", shopName, "\u804A\u5929\u8BB0\u5F55"].join("/"),
    emptyText: "",
    workbooks: [{
      fileName: `${fileNameSegments.join("_")}.xlsx`,
      sheets: [{
        name: "\u804A\u5929\u8BB0\u5F55",
        showGridLines: true,
        headerBold: false,
        columns: workbookSheet.columns,
        rows: workbookSheet.rows,
        images: workbookSheet.images,
        rowHeights: workbookSheet.rowHeights
      }]
    }],
    resourceCacheMetadata: {
      shopName: collected.shopName,
      accountName: collected.accountName,
      customerNickname: collected.query.customerNickname,
      employeeAccount: collected.query.employeeAccount,
      startDate: collected.query.startDate,
      endDate: collected.query.endDate,
      exportScope: scope2,
      sourceConversationCount,
      conversationCount: collected.conversationCount,
      capturedConversationCount: collected.capturedConversationCount,
      messageCount: collected.records.length
    }
  });
  if (!saved.ok || saved.saved.length === 0) {
    return {
      status: "error",
      runId,
      errorCode: "XLSX_SAVE_FAILED",
      message: saved.message || "\u5343\u725B\u804A\u5929\u8BB0\u5F55 XLSX \u4FDD\u5B58\u5931\u8D25"
    };
  }
  return {
    status: "done",
    runId,
    progress: 100,
    count: collected.records.length,
    collectedCount: collected.records.length,
    outputFiles: saved.saved.map((item) => item.path),
    fileIds: saved.saved.map((item) => item.fileId),
    dataDir: saved.dataDir,
    message: `\u5DF2\u8BFB\u53D6 ${collected.capturedConversationCount} \u4E2A\u4F1A\u8BDD\u5E76\u5BFC\u51FA ${collected.records.length} \u6761\u804A\u5929\u6D88\u606F${saved.message?.includes("\u56FE\u7247\u8BFB\u53D6\u5931\u8D25") ? `\uFF1B${saved.message.split("\uFF1B").at(-1)}` : ""}`,
    context: {
      shopName: collected.shopName,
      startDate: collected.query.startDate,
      endDate: collected.query.endDate,
      exportScope: scope2,
      sourceConversationCount,
      conversationCount: collected.conversationCount,
      capturedConversationCount: collected.capturedConversationCount,
      messageCount: collected.records.length
    }
  };
};

// packages/tx/qianniu/customer-service/chat-records/page.ts
var qianniuChatRecordsPage = {
  id: "builtin:qianniu-myseller",
  match: matchQianniuChatRecordsPage,
  actions: { [QIANNIU_CHAT_EXPORT_CAPABILITY]: runQianniuChatAction },
  observations: qianniuChatObservations,
  observe: observeQianniuChatData,
  async extract(context) {
    if (!isQianniuChatRecordUrl(context.url)) return null;
    const data = normalizeQianniuPageProbe(
      await context.eval(QIANNIU_PAGE_CONTEXT_PROBE_JS).catch(() => null)
    );
    if (!data) return null;
    const dataset = seedQianniuPageState(context.tabId, data, context.pageIdentity);
    return {
      data: dataset,
      viewModel: buildQianniuViewModel(dataset, data.url, data.title)
    };
  }
};

// packages/tx/qianniu/content-inspiration/match.ts
var QIANNIU_CONTENT_INSPIRATION_PATH = "/home.htm/guanghe-creator/inspiration";
function isQianniuContentInspirationUrl(value) {
  if (!isQianniuUrl(value)) return false;
  const url = new URL(value);
  return url.protocol === "https:" && url.pathname === QIANNIU_CONTENT_INSPIRATION_PATH;
}
function matchQianniuContentInspirationPage(context) {
  return isQianniuContentInspirationUrl(context.url);
}
function isQianniuContentInspirationListUrl(value) {
  return isQianniuContentInspirationUrl(value) && (new URL(value).searchParams.get("tab") || "1") === "1";
}
function isQianniuContentInspirationShopUrl(value) {
  return isQianniuContentInspirationUrl(value) && new URL(value).searchParams.get("tab") === "2";
}

// packages/tx/qianniu/content-inspiration/probe.ts
var QIANNIU_INSPIRATION_DETAIL_PROBE_JS = String.raw`(() => {
  const visible = element => {
    if (!element || !element.isConnected) return false;
    for (let node = element; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (node.hidden || node.getAttribute('aria-hidden') === 'true'
        || style.display === 'none' || style.visibility === 'hidden'
        || style.visibility === 'collapse') return false;
    }
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };
  const dialogs = Array.from(document.querySelectorAll('#g-pc-gh-content-dialog')).filter(visible);
  if (!dialogs.length) return { status: 'closed' };
  if (dialogs.length !== 1) return { status: 'unavailable' };
  const dialog = dialogs[0];
  if (dialog.querySelector('.next-loading.next-open')) return { status: 'loading' };
  const text = selector => (dialog.querySelector(selector)?.textContent || '').trim();
  const numbers = Array.from(dialog.querySelectorAll('.g-pc-gh-content-dialog-user-numwrap'));
  const readId = label => {
    const row = numbers.find(node => (node.textContent || '').trim().startsWith(label));
    const match = (row?.textContent || '').trim().match(/^[^：:]+[：:]\s*([0-9]+)\s*$/);
    return match && /[1-9]/.test(match[1]) ? match[1] : '';
  };
  const contentId = readId('作品ID');
  const accountId = readId('账号ID');
  const isVideo = !!dialog.querySelector('.g-pc-gh-content-dialog-cover .react-videox');
  if (!isVideo && dialog.querySelector('.g-pc-gh-content-dialog-cover-pic')) {
    return { status: 'unsupported', contentId: contentId || undefined };
  }
  const title = text('.g-pc-gh-content-dialog-content-title');
  const authorName = text('.g-pc-gh-content-dialog-user-nick');
  if (!isVideo || !contentId || !accountId || !title || !authorName) {
    return { status: 'unavailable', contentId: contentId || undefined };
  }
  const ancestors = element => {
    if (!element) return [];
    let fiber = element[Object.keys(element).find(key => key.startsWith('__reactFiber$'))];
    let root = fiber;
    while (root?.return) root = root.return;
    if (root?.stateNode?.current && root.stateNode.current !== root && fiber.alternate) fiber = fiber.alternate;
    const result = [];
    for (let i = 0; fiber && i < 24; i++, fiber = fiber.return) result.push(fiber.memoizedProps);
    return result;
  };
  const id = value => typeof value === 'string' && /^\d+$/.test(value) ? value
    : typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? String(value) : '';
  const commentAvailability = (() => {
    const content = ancestors(dialog.querySelector('.g-pc-gh-content-dialog-content-title'))
      .find(p => p?.data?.type === 'video' && id(p.data.id) === contentId && Array.isArray(p.items));
    const count = content?.data.commentCount;
    if (!Number.isSafeInteger(count) || count < 0) return 'unknown';
    if (count > 0) return 'available';
    if (Array.from(dialog.querySelectorAll('.g-pc-gh-comments-loading')).some(visible)) return 'unknown';
    const flags = ancestors(dialog.querySelector('.g-pc-gh-comments-list-wrap'));
    if (flags.some(p => p?.loading === true || p?.error === true)) return 'unknown';
    let empty = false;
    for (const node of dialog.querySelectorAll('.g-pc-gh-content-dialog-right div')) {
      if (!visible(node)) continue;
      const props = ancestors(node);
      if (!props.some(p => id(p?.targetId) === contentId && !p?.data)) continue;
      if (props.some(p => p?.title === '请求异常')) return 'unknown';
      if (props.some(p => p?.title === '暂时没有评论')) empty = true;
    }
    return empty ? 'empty' : 'unknown';
  })();
  let avatarUrl = '';
  const avatar = dialog.querySelector('.g-pc-gh-content-dialog-user-avatar');
  const image = avatar?.matches('img') ? avatar : avatar?.querySelector('img');
  try {
    const source = image?.getAttribute('src');
    if (source) {
      const url = new URL(source, location.href);
      if (url.protocol === 'https:' || url.protocol === 'http:') avatarUrl = url.href;
    }
  } catch {}
  return {
    status: 'ready',
    video: {
      contentId, accountId, authorName, avatarUrl, title, commentAvailability,
      summary: text('.g-pc-gh-content-dialog-content-summary'),
      topics: Array.from(dialog.querySelectorAll('.g-pc-gh-content-dialog-content-topicsTagText'))
        .map(node => (node.textContent || '').trim()).filter(Boolean),
    },
  };
})()`;

// packages/tx/qianniu/content-inspiration/work-files.ts
var import_plugins5 = require("@dabi/plugins");
var QIANNIU_RESOURCE_KINDS = {
  video: "qianniu.inspiration.video.v1",
  overview: "qianniu.inspiration.overview.md.v2",
  comments: "qianniu.inspiration.comments.csv.top-level.200.v3"
};
function qianniuCacheIdentity(contentId, kind) {
  return {
    targetKey: `qianniu:content-inspiration:video:${contentId}:title-directory:v1`,
    resourceKind: QIANNIU_RESOURCE_KINDS[kind],
    sourceIdentity: contentId,
    cacheDateBucket: false
  };
}
var MAX_WORKSPACE_NAME_LENGTH = 160;
function safeTitle(title, maxBytes = 180, maxLength = MAX_WORKSPACE_NAME_LENGTH) {
  let cleaned = title.normalize("NFKC").replace(/[\\/:*?"<>|\u0000-\u001f\u007f]/g, "").trim();
  if (/^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i.test(cleaned)) cleaned = `_${cleaned}`;
  let safe = "", bytes = 0;
  for (const character of cleaned) {
    const point = character.codePointAt(0);
    if (point >= 55296 && point <= 57343) continue;
    const size = point <= 127 ? 1 : point <= 2047 ? 2 : point <= 65535 ? 3 : 4;
    if (bytes + size > Math.min(180, maxBytes) || safe.length + character.length > maxLength) break;
    safe += character;
    bytes += size;
  }
  safe = safe.replace(/[.\s]+$/u, "");
  return safe;
}
function filename(title, contentId, label, extension) {
  const suffix = `_${contentId}_${label}.${extension}`;
  const safe = safeTitle(title, 255 - new TextEncoder().encode(suffix).length, MAX_WORKSPACE_NAME_LENGTH - suffix.length) || "\u89C6\u9891";
  return `${safe}${suffix}`;
}
function qianniuWorkDirectory(video) {
  const title = safeTitle(video.title, 255 - video.contentId.length - 1, MAX_WORKSPACE_NAME_LENGTH - video.contentId.length - 1);
  return `\u5343\u725B/\u5185\u5BB9\u7075\u611F/\u70ED\u95E8\u4F5C\u54C1/${title ? `${title}_${video.contentId}` : video.contentId}`;
}
function savedQianniuWorkDirectory(video) {
  for (const kind of Object.keys(QIANNIU_RESOURCE_KINDS)) {
    const cached = import_plugins5.resourceCache.get(qianniuCacheIdentity(video.contentId, kind));
    if (cached.phase === "ready" && cached.relativeDirectory) return cached.relativeDirectory;
  }
  return qianniuWorkDirectory(video);
}
function savedQianniuListVideo(contentId) {
  const cached = import_plugins5.resourceCache.get(qianniuCacheIdentity(contentId, "video"));
  if (cached.phase === "ready" && cached.outputPath && cached.fileId) return {
    ok: true,
    reused: true,
    saved: [{ path: cached.outputPath, fileId: cached.fileId }],
    dataDir: cached.dataDir
  };
  return null;
}
async function saveQianniuListVideo(video, signal) {
  const identity2 = qianniuCacheIdentity(video.contentId, "video");
  const cached = savedQianniuListVideo(video.contentId);
  if (cached) return cached;
  if (signal.aborted || !video.videoUrl) return { ok: false, reused: false, saved: [] };
  const path = savedQianniuWorkDirectory(video);
  const saved = await import_plugins5.resourceCache.run(identity2, () => (0, import_plugins5.saveFiles)({
    path,
    signal,
    files: [{ url: video.videoUrl, fileName: filename(video.title, video.contentId, "\u89C6\u9891", "mp4") }],
    resourceCacheMetadata: { contentId: video.contentId, kind: "video", count: 1, collectedCount: 1 }
  }));
  return { ...saved, reused: false };
}

// packages/tx/qianniu/content-inspiration/downloads.ts
var import_plugins6 = require("@dabi/plugins");

// packages/tx/qianniu/content-inspiration/download-probe.ts
var QIANNIU_DOWNLOAD_PROBE_JS = String.raw`(() => {
  const detail = ${QIANNIU_INSPIRATION_DETAIL_PROBE_JS};
  if (detail.status !== 'ready') return detail;
  const dialog = document.querySelector('#g-pc-gh-content-dialog');
  const id = value => typeof value === 'string' && /^\d+$/.test(value) ? value
    : typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? String(value) : '';
  const str = value => typeof value === 'string' ? value.trim() : '';
  const num = value => typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
  const url = value => {
    try { const u = new URL(str(value), location.href);
      return /^(https?:)$/.test(u.protocol) && str(value) ? u.href : '';
    } catch { return ''; }
  };
  const ancestors = element => {
    if (!element) return [];
    let fiber = element[Object.keys(element).find(key => key.startsWith('__reactFiber$'))];
    let root = fiber;
    while (root?.return) root = root.return;
    if (root?.stateNode?.current && root.stateNode.current !== root && fiber.alternate) fiber = fiber.alternate;
    const result = [];
    for (let i = 0; fiber && i < 24; i++, fiber = fiber.return) result.push(fiber);
    return result;
  };
  const hooks = fiber => {
    const result = [];
    for (let node = fiber?.memoizedState, i = 0; node && i < 32; node = node.next, i++) result.push(node.memoizedState);
    return result;
  };
  const contentId = detail.video.contentId;
  const contentProps = ancestors(dialog.querySelector('.g-pc-gh-content-dialog-content-title'))
    .map(f => f.memoizedProps).find(p => p?.data?.type === 'video' && id(p.data.id) === contentId && Array.isArray(p.items));
  const authorProps = ancestors(dialog.querySelector('.g-pc-gh-content-dialog-user-infoWrap'))
    .map(f => f.memoizedProps).find(p => id(p?.contentId) === contentId && id(p?.data?.id) === detail.video.accountId);
  if (!contentProps || !authorProps) return { status: 'unavailable', contentId };
  const data = contentProps.data;
  const video = {
    ...detail.video,
    title: str(data.title) || detail.video.title,
    authorName: str(authorProps.data.shopName) || str(authorProps.data.nickName) || detail.video.authorName,
    summary: str(data.summary), topics: str(data.topicName) ? [str(data.topicName)] : [],
    videoUrl: url(data.videoUrl || data.video?.playUrl).replace(/^http:\/\//, 'https://'),
    duration: num(data.duration), releaseTime: num(data.releaseTime),
    likes: num(data.likeCount), favorites: num(data.collectCount), commentCount: num(data.commentCount),
    products: contentProps.items.map(item => ({
      id: id(item.itemId), name: str(item.itemName),
      price: item.price == null ? '' : str(item.priceUnit) + String(item.price), url: url(item.targetUrl),
    })),
  };
  const comments = { status: 'failed', hasMore: false, rows: [] };
  let commentsNode = dialog.querySelector('.g-pc-gh-comments, .g-pc-gh-comments-loading');
  const findComponent = node => ancestors(node).find(f => id(f.memoizedProps?.targetId) === contentId && !f.memoizedProps?.data);
  if (!commentsNode) commentsNode = Array.from(dialog.querySelectorAll('.g-pc-gh-content-dialog-right div')).find(node => findComponent(node));
  const component = findComponent(commentsNode);
  if (!component) return { status: 'ready', video, comments };
  const state = hooks(component);
  const isComment = row => row && id(row.commentId) && id(row.targetId) === contentId && typeof row.content === 'string';
  const list = state.find(value => Array.isArray(value) && value.length && value.every(isComment));
  const paging = state.find(value => value && !Array.isArray(value) && typeof value.hasMore === 'boolean');
  const flags = ancestors(dialog.querySelector('.g-pc-gh-comments-list-wrap'))
    .map(f => f.memoizedProps).find(p => typeof p?.last === 'boolean' && typeof p.loading === 'boolean' && typeof p.error === 'boolean');
  const emptyTitle = ancestors(commentsNode).map(f => f.memoizedProps?.title).find(title => title === '暂时没有评论' || title === '请求异常');
  if (flags?.error || emptyTitle === '请求异常') return { status: 'ready', video, comments };
  if (flags?.loading || commentsNode.matches('.g-pc-gh-comments-loading') || commentsNode.querySelector('.g-pc-gh-comments-loading')) {
    comments.status = 'loading'; return { status: 'ready', video, comments };
  }
  if (!list) {
    if (video.commentCount === 0 && emptyTitle === '暂时没有评论') comments.status = 'empty';
    return { status: 'ready', video, comments };
  }
  if (!flags || !paging || flags.last !== !paging.hasMore) return { status: 'ready', video, comments };
  const rows = new Map();
  for (const row of list) {
    // Only the top-level list is in scope; never read nested or expanded replies.
    if (row.parentId != null && row.parentId !== '' && id(row.parentId) !== '0') continue;
    rows.set(id(row.commentId), {
      id: id(row.commentId), parentId: '',
      author: str(row.commenterNick), content: row.content,
      publishTime: num(row.publishTime), publishTimeText: str(row.publishTimeStr), likes: num(row.interactDatas?.likeCount),
    });
  }
  comments.status = 'ready'; comments.hasMore = paging.hasMore; comments.rows = Array.from(rows.values());
  return { status: 'ready', video, comments };
})()`;

// packages/tx/qianniu/content-inspiration/downloads.ts
var QIANNIU_DOWNLOADS = {
  video: "qianniu.inspiration.download-video",
  overview: "qianniu.inspiration.download-overview",
  comments: "qianniu.inspiration.download-comments"
};
var QIANNIU_CANCEL_COMMENTS = "qianniu.inspiration.cancel-comments";
var QIANNIU_COMMENT_LIMIT = 200;
var active = /* @__PURE__ */ new Map();
var DownloadError = class extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
};
var stopped = () => new DownloadError("QIANNIU_VIDEO_CHANGED", "\u5F53\u524D\u4F5C\u54C1\u5DF2\u7ECF\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u4E0B\u8F7D\u3002");
async function readCurrent(contentId, signal) {
  if (signal?.aborted) throw new DownloadError("ACTION_CANCELLED", "\u5DF2\u53D6\u6D88\u8BC4\u8BBA\u4E0B\u8F7D\u3002");
  const current = await (0, import_plugins6.evalPage)(QIANNIU_DOWNLOAD_PROBE_JS);
  if (signal?.aborted) throw new DownloadError("ACTION_CANCELLED", "\u5DF2\u53D6\u6D88\u8BC4\u8BBA\u4E0B\u8F7D\u3002");
  if (!current || current.status === "unavailable") {
    throw new DownloadError("QIANNIU_VIDEO_UNAVAILABLE", "\u5F53\u524D\u4F5C\u54C1\u4FE1\u606F\u6682\u672A\u8BFB\u53D6\u6210\u529F\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
  }
  if (current.status !== "ready" || current.video.contentId !== contentId) throw stopped();
  return current;
}
function timestamp(value) {
  if (value == null || value <= 0) return "";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(date);
}
function markdownCell(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/([\\`*_[\]|])/g, "\\$1").replace(/\r\n|\r|\n/g, "<br>");
}
function overviewMarkdown(video) {
  const rows = [
    ["\u6807\u9898", video.title],
    ["\u4F5C\u8005", video.authorName],
    ["\u8D26\u53F7 ID", video.accountId],
    ["\u4F5C\u54C1 ID", video.contentId],
    ["\u63CF\u8FF0", video.summary],
    ["\u8BDD\u9898", video.topics.join("\u3001")],
    ["\u53D1\u5E03\u65F6\u95F4", timestamp(video.releaseTime)],
    ["\u65F6\u957F\uFF08\u79D2\uFF09", video.duration ?? ""],
    ["\u70B9\u8D5E\u6570", video.likes ?? ""],
    ["\u6536\u85CF\u6570", video.favorites ?? ""],
    ["\u8BC4\u8BBA\u6570", video.commentCount ?? ""],
    ["\u5173\u8054\u5546\u54C1\u6570", video.products.length]
  ];
  const lines = [
    "# \u4F5C\u54C1\u6982\u51B5",
    "",
    "| \u9879\u76EE | \u5185\u5BB9 |",
    "| --- | --- |",
    ...rows.map(([field, value]) => `| ${field} | ${markdownCell(value)} |`)
  ];
  if (video.products.length) lines.push(
    "",
    "## \u5173\u8054\u5546\u54C1",
    "",
    "| \u5546\u54C1 ID | \u5546\u54C1\u540D\u79F0 | \u4EF7\u683C | \u5546\u54C1\u94FE\u63A5 |",
    "| --- | --- | --- | --- |",
    ...video.products.map((product) => {
      const link = product.url ? `[\u67E5\u770B\u5546\u54C1](<${product.url.replace(/[<>|\s]/g, encodeURIComponent)}>)` : "";
      return `| ${markdownCell(product.id)} | ${markdownCell(product.name)} | ${markdownCell(product.price)} | ${link} |`;
    })
  );
  return lines.join("\n") + "\n";
}
function commentTable(video, rows) {
  return {
    fileName: filename(video.title, video.contentId, "\u8BC4\u8BBA", "csv"),
    columns: [
      { key: "author", header: "\u7528\u6237\u6635\u79F0", format: "text" },
      { key: "content", header: "\u8BC4\u8BBA\u5185\u5BB9", format: "text" },
      { key: "likes", header: "\u70B9\u8D5E\u6570", format: "integer" },
      { key: "time", header: "\u8BC4\u8BBA\u65F6\u95F4", format: "text" }
    ],
    rows: rows.filter((row2) => !row2.parentId).slice(0, QIANNIU_COMMENT_LIMIT).map((row2) => ({
      author: row2.author,
      content: row2.content,
      likes: row2.likes ?? "",
      time: timestamp(row2.publishTime) || row2.publishTimeText
    }))
  };
}
function scrollCommentsScript(contentId) {
  return `(() => {
    const detail = ${QIANNIU_INSPIRATION_DETAIL_PROBE_JS};
    if (detail.status !== 'ready' || detail.video.contentId !== ${JSON.stringify(contentId)}) return false;
    const container = document.querySelector('#g-pc-gh-content-dialog .g-pc-gh-content-dialog-right');
    if (!container) return false;
    container.scrollBy({ top: 650, behavior: 'instant' });
    return true;
  })()`;
}
async function collectComments(contentId, signal) {
  const started = Date.now();
  let lastChange = started;
  let lastSignature = "";
  while (Date.now() - started < 18e4) {
    const snapshot3 = await readCurrent(contentId, signal);
    const comments = snapshot3.comments;
    const rows = comments.rows.filter((row2) => !row2.parentId);
    if (comments.status === "empty") throw new DownloadError("QIANNIU_COMMENTS_EMPTY", "\u5F53\u524D\u89C6\u9891\u6682\u65E0\u8BC4\u8BBA\u3002");
    if (comments.status === "failed") throw new DownloadError("QIANNIU_COMMENTS_UNAVAILABLE", "\u8BC4\u8BBA\u6682\u672A\u52A0\u8F7D\u6210\u529F\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
    const signature = comments.status === "ready" ? rows.map((row2) => row2.id).join(",") : lastSignature;
    if (signature !== lastSignature) {
      lastSignature = signature;
      lastChange = Date.now();
    }
    if (Date.now() - lastChange > 25e3) break;
    if (comments.status === "ready") {
      (0, import_plugins6.updateActionStatus)({ phase: "running", message: `\u6B63\u5728\u52A0\u8F7D\u8BC4\u8BBA\uFF0C\u5DF2\u8BFB\u53D6 ${Math.min(rows.length, QIANNIU_COMMENT_LIMIT)} \u6761\uFF0C\u6700\u591A ${QIANNIU_COMMENT_LIMIT} \u6761` });
      if (rows.length >= QIANNIU_COMMENT_LIMIT || !comments.hasMore) {
        return { video: snapshot3.video, rows: rows.slice(0, QIANNIU_COMMENT_LIMIT) };
      }
      if (await (0, import_plugins6.evalPage)(scrollCommentsScript(contentId)) !== true) throw stopped();
    }
    await new Promise((resolve) => setTimeout(resolve, 650));
  }
  throw new DownloadError("QIANNIU_COMMENTS_INCOMPLETE", "\u8BC4\u8BBA\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6574\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
}
var runQianniuDownload = async (context) => {
  const runId = `qianniu-inspiration-${Date.now()}`;
  const payload = context.payload;
  const contentId = typeof payload?.contentId === "string" && /^\d+$/.test(payload.contentId) ? payload.contentId : "";
  if (context.capability === QIANNIU_CANCEL_COMMENTS) {
    active.get(context.tabId)?.abort();
    return { status: "done", runId, message: "\u5DF2\u53D6\u6D88\u8BC4\u8BBA\u4E0B\u8F7D\u3002" };
  }
  let controller;
  try {
    if (!contentId || !matchQianniuContentInspirationPage(context)) throw stopped();
    const kind = Object.keys(QIANNIU_DOWNLOADS).find((key) => QIANNIU_DOWNLOADS[key] === context.capability);
    if (!kind) throw new DownloadError("QIANNIU_DOWNLOAD_UNKNOWN", "\u8BF7\u91CD\u65B0\u9009\u62E9\u4E0B\u8F7D\u5185\u5BB9\u3002");
    if (kind === "comments") {
      if (active.has(context.tabId)) throw new DownloadError("QIANNIU_COMMENTS_BUSY", "\u8BC4\u8BBA\u6B63\u5728\u4E0B\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002");
      controller = new AbortController();
      active.set(context.tabId, controller);
    }
    const snapshot3 = await readCurrent(contentId, controller?.signal);
    let video = snapshot3.video;
    let rows = [];
    if (kind === "comments") {
      const collected = await collectComments(contentId, controller.signal);
      video = collected.video;
      rows = collected.rows;
      if (!rows.length) throw new DownloadError("QIANNIU_COMMENTS_EMPTY", "\u5F53\u524D\u89C6\u9891\u6682\u65E0\u8BC4\u8BBA\u3002");
    }
    if (kind === "video" && !video.videoUrl) throw new DownloadError("QIANNIU_VIDEO_SOURCE_UNAVAILABLE", "\u5F53\u524D\u89C6\u9891\u6682\u65F6\u65E0\u6CD5\u4E0B\u8F7D\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
    await readCurrent(contentId, controller?.signal);
    const label = { video: "\u89C6\u9891", overview: "\u6982\u51B5", comments: "\u8BC4\u8BBA" }[kind];
    (0, import_plugins6.updateActionStatus)({ phase: "running", progress: 85, message: `\u6B63\u5728\u4FDD\u5B58${label}` });
    const path = savedQianniuWorkDirectory(video);
    const count = kind === "comments" ? rows.length : 1;
    const resourceCacheMetadata = { contentId, kind, count, collectedCount: count };
    const result = kind === "video" ? await (0, import_plugins6.saveFiles)({ path, resourceCacheMetadata, files: [{ url: video.videoUrl, fileName: filename(video.title, contentId, label, "mp4") }] }) : kind === "comments" ? await (0, import_plugins6.saveCSV)({ path, resourceCacheMetadata, tables: [commentTable(video, rows)] }) : await (0, import_plugins6.saveMarkdown)({
      path,
      resourceCacheMetadata,
      fileName: filename(video.title, contentId, label, "md"),
      markdown: overviewMarkdown(video)
    });
    if (!result.ok || !result.saved.length) throw new DownloadError("QIANNIU_SAVE_FAILED", `${label}\u4FDD\u5B58\u672A\u6210\u529F\uFF0C\u8BF7\u91CD\u8BD5\u3002`);
    await readCurrent(contentId, controller?.signal);
    return {
      status: "done",
      runId,
      progress: 100,
      count,
      collectedCount: count,
      outputFiles: result.saved.map((file) => file.path),
      fileIds: result.saved.map((file) => file.fileId),
      dataDir: result.dataDir,
      message: kind === "comments" ? `\u8BC4\u8BBA\u5DF2\u4FDD\u5B58\uFF0C\u5171 ${rows.length} \u6761\u3002` : `${label}\u5DF2\u4FDD\u5B58\u3002`
    };
  } catch (error) {
    return {
      status: "error",
      runId,
      errorCode: error instanceof DownloadError ? error.code : "QIANNIU_DOWNLOAD_FAILED",
      message: error instanceof DownloadError ? error.message : "\u4E0B\u8F7D\u672A\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"
    };
  } finally {
    if (controller && active.get(context.tabId) === controller) active.delete(context.tabId);
  }
};

// packages/tx/qianniu/content-inspiration/prompts.ts
function buildQianniuListVideoAnalysisPrompt(videoReference) {
  return `\u8BF7\u5C06\u4E0B\u9762\u5F15\u7528\u7684\u89C6\u9891\u4F5C\u4E3A\u5E02\u573A\u70ED\u95E8\u4F5C\u54C1\u7684\u4E00\u4E2A\u6837\u672C\uFF0C\u89C2\u770B\u540E\u5206\u6790\u5B83\u7684\u5185\u5BB9\u548C\u8868\u8FBE\u7279\u70B9\u3002

\u5148\u7B80\u77ED\u6982\u62EC\u8FD9\u6761\u4F5C\u54C1\u7684\u4E3B\u9898\u4E0E\u8868\u73B0\u5F62\u5F0F\uFF0C\u518D\u6309\u4EE5\u4E0B\u7EF4\u5EA6\u89E3\u8BFB\uFF1A
1. \u5185\u5BB9\u4E3B\u9898\uFF1A\u89C6\u9891\u4E3B\u8981\u8BB2\u8FF0\u6216\u5C55\u793A\u4EC0\u4E48\uFF0C\u56F4\u7ED5\u54EA\u4E9B\u573A\u666F\u3001\u8BDD\u9898\u548C\u4FE1\u606F\u5C55\u5F00\u3002
2. \u5185\u5BB9\u7ED3\u6784\uFF1A\u6309\u5F00\u5934\u3001\u4E3B\u4F53\u548C\u7ED3\u5C3E\u68B3\u7406\u5185\u5BB9\u987A\u5E8F\uFF0C\u8BF4\u660E\u4FE1\u606F\u5982\u4F55\u5448\u73B0\u3001\u8854\u63A5\u4E0E\u6536\u675F\u3002
3. \u8868\u73B0\u5F62\u5F0F\uFF1A\u5206\u6790\u955C\u5934\u3001\u6784\u56FE\u3001\u573A\u666F\u3001\u526A\u8F91\u8282\u594F\u3001\u5B57\u5E55\u3001\u53E3\u64AD\u53CA\u97F3\u4E50\u7684\u4F7F\u7528\u65B9\u5F0F\u548C\u914D\u5408\u5173\u7CFB\uFF1B\u89C6\u9891\u6CA1\u6709\u7684\u5143\u7D20\u65E0\u9700\u5F3A\u884C\u5206\u6790\u3002
4. \u8868\u8FBE\u7279\u70B9\uFF1A\u5F52\u7EB3\u8FD9\u6761\u4F5C\u54C1\u53EF\u89C2\u5BDF\u5230\u7684\u5185\u5BB9\u98CE\u683C\u3001\u53D9\u4E8B\u65B9\u5F0F\u3001\u60C5\u7EEA\u6C1B\u56F4\u53CA\u53CD\u590D\u5F3A\u8C03\u7684\u4FE1\u606F\uFF0C\u8BF4\u660E\u5177\u4F53\u4F9D\u636E\u3002

\u5173\u952E\u5224\u65AD\u9644\u4E0A\u80FD\u786E\u8BA4\u7684\u89C6\u9891\u65F6\u95F4\u70B9\u3001\u5177\u4F53\u753B\u9762\u6216\u539F\u8BDD\u3002\u53EA\u505A\u4F5C\u54C1\u5185\u5BB9\u5206\u6790\uFF0C\u4E0D\u63D0\u4F9B\u4F18\u5316\u5EFA\u8BAE\u3001\u884C\u52A8\u65B9\u6848\u6216\u62CD\u6444\u811A\u672C\u3002\u53EA\u4F9D\u636E\u5B9E\u9645\u770B\u5230\u548C\u542C\u5230\u7684\u5185\u5BB9\uFF0C\u4E0D\u8865\u5145\u672A\u63D0\u4F9B\u7684\u5546\u54C1\u8D44\u6599\u3001\u8BC4\u8BBA\u53CD\u9988\u6216\u7ECF\u8425\u6570\u636E\uFF1B\u4E0D\u5C06\u5355\u6761\u4F5C\u54C1\u6982\u62EC\u4E3A\u6574\u4E2A\u5E02\u573A\u8D8B\u52BF\uFF0C\u4E5F\u4E0D\u51ED\u4E0A\u699C\u63A8\u65AD\u8D70\u7EA2\u539F\u56E0\u3001\u9500\u91CF\u6216\u8F6C\u5316\u6548\u679C\u3002\u5982\u679C\u89C6\u9891\u65E0\u6CD5\u8BFB\u53D6\uFF0C\u660E\u786E\u8BF4\u660E\uFF0C\u4E0D\u4EC5\u51ED\u6807\u9898\u63CF\u8FF0\u955C\u5934\u3002

${videoReference}`;
}
function buildQianniuProductVideoAnalysisPrompt(includeComments) {
  return `\u8BF7\u7ED3\u5408 @\u89C6\u9891 @\u6982\u51B5${includeComments ? " @\u8BC4\u8BBA" : ""} \uFF0C\u4ECE\u5546\u5BB6\u9009\u54C1\u548C\u77ED\u89C6\u9891\u521B\u4F5C\u7684\u89D2\u5EA6\uFF0C\u5206\u6790\u5F53\u524D\u4F5C\u54C1\u4E2D\u7684\u4EA7\u54C1\u3001\u89C6\u9891\u8868\u8FBE${includeComments ? "\u4E0E\u7528\u6237\u53CD\u9988" : ""}\uFF0C\u627E\u51FA\u503C\u5F97\u501F\u9274\u7684\u505A\u6CD5\u548C\u53EF\u6539\u8FDB\u4E4B\u5904\u3002

\u8BF7\u5148\u89C2\u770B\u89C6\u9891\u3001\u9605\u8BFB\u4F5C\u54C1\u6982\u51B5\u53CA\u5173\u8054\u5546\u54C1\u4FE1\u606F${includeComments ? "\uFF0C\u518D\u5206\u6790\u8BC4\u8BBA\u3002" : "\u3002\u5F53\u524D\u4F5C\u54C1\u6682\u65E0\u8BC4\u8BBA\uFF0C\u672C\u6B21\u53EA\u5206\u6790\u4EA7\u54C1\u4FE1\u606F\u548C\u89C6\u9891\u8868\u8FBE\u3002"}\u76F4\u63A5\u5728\u5F53\u524D\u56DE\u590D\u4E2D\u7ED9\u51FA\u5206\u6790\uFF0C\u5148\u7528\u4E09\u53E5\u8BDD\u8BF4\u660E\u4E3B\u8981\u5356\u70B9\u3001\u5185\u5BB9\u4EAE\u70B9\u548C\u6700\u503C\u5F97\u4F18\u5148\u6539\u8FDB\u7684\u5730\u65B9\uFF0C\u7136\u540E\u5C55\u5F00\uFF1A

1. \u4EA7\u54C1\u4E0E\u5356\u70B9\uFF1A\u8BF4\u660E\u4E3B\u8981\u63A8\u5E7F\u4EC0\u4E48\u4EA7\u54C1\u3001\u9002\u5408\u4EC0\u4E48\u4F7F\u7528\u573A\u666F\uFF0C\u4EE5\u53CA\u6709\u4F9D\u636E\u7684\u76EE\u6807\u7528\u6237\u9700\u6C42\u3002\u533A\u5206\u5173\u8054\u5546\u54C1\u3001\u642D\u914D\u54C1\u548C\u753B\u9762\u9053\u5177\uFF1B\u51FA\u73B0\u591A\u4E2A\u5546\u54C1\u65F6\u5206\u522B\u5F52\u5C5E\uFF0C\u65E0\u6CD5\u786E\u8BA4\u5BF9\u5E94\u5173\u7CFB\u5C31\u8BF4\u660E\u3002\u7528\u201C\u5356\u70B9\u2014\u89C6\u9891\u4E2D\u7684\u5C55\u793A\u8BC1\u636E\u2014\u7528\u6237\u5F97\u5230\u7684\u4EF7\u503C\u2014\u4ECD\u7F3A\u5C11\u7684\u4FE1\u606F\u201D\u6574\u7406\u6838\u5FC3\u5356\u70B9\u3002\u4EF7\u683C\u3001\u6750\u8D28\u3001\u529F\u6548\u548C\u89C4\u683C\u53EA\u91C7\u7528\u6750\u6599\u660E\u786E\u63D0\u4F9B\u7684\u4FE1\u606F\uFF0C\u4E0D\u51ED\u5916\u89C2\u8865\u5168\u3002
2. \u89C6\u9891\u8868\u8FBE\uFF1A\u62C6\u89E3\u5F00\u5934\u5982\u4F55\u5438\u5F15\u6CE8\u610F\u3001\u4EA7\u54C1\u5982\u4F55\u51FA\u573A\u3001\u5356\u70B9\u5982\u4F55\u6F14\u793A\u3001\u753B\u9762\u4E0E\u53E3\u64AD\u6216\u5B57\u5E55\u5982\u4F55\u914D\u5408\u3001\u8282\u594F\u5982\u4F55\u63A8\u8FDB\u3001\u7ED3\u5C3E\u5982\u4F55\u5F15\u5BFC\u884C\u52A8\u3002\u5173\u952E\u5224\u65AD\u6807\u51FA\u80FD\u786E\u8BA4\u7684\u89C6\u9891\u65F6\u95F4\u70B9\u548C\u5177\u4F53\u753B\u9762\u6216\u539F\u8BDD\u3002\u8BC4\u4EF7\u5C55\u793A\u662F\u5426\u8DB3\u4EE5\u652F\u6491\u5356\u70B9\u3001\u662F\u5426\u56DE\u7B54\u8D2D\u4E70\u987E\u8651\uFF1B\u65E2\u6307\u51FA\u503C\u5F97\u501F\u9274\u7684\u8868\u8FBE\uFF0C\u4E5F\u6307\u51FA\u786E\u6709\u4F9D\u636E\u7684\u95EE\u9898\u3002
${includeComments ? "3. \u8BC4\u8BBA\u53CD\u9988\uFF1A\u628A\u6709\u6548\u8BC4\u8BBA\u5F52\u7EB3\u4E3A\u5173\u6CE8\u70B9\u3001\u8D2D\u4E70\u7591\u95EE\u3001\u8BA4\u53EF\u70B9\u548C\u660E\u786E\u7684\u4E0D\u6EE1\uFF0C\u9644\u4EE3\u8868\u6027\u539F\u8BDD\u53CA\u53EF\u786E\u8BA4\u7684\u65E5\u671F\uFF0C\u5E76\u8BF4\u660E\u8FD9\u4E9B\u53CD\u9988\u5BF9\u5E94\u54EA\u4E2A\u4EA7\u54C1\u6216\u54EA\u6BB5\u89C6\u9891\u8868\u8FBE\u3002\u533A\u5206\u4EA7\u54C1\u53CD\u9988\u3001\u7A7F\u642D\u6216\u4EBA\u7269\u8BC4\u4EF7\u548C\u65E0\u5173\u4E92\u52A8\uFF1B\u54A8\u8BE2\u4E0D\u7B49\u4E8E\u8D2D\u4E70\uFF0C\u8BC4\u8BBA\u8005\u4E0D\u81EA\u52A8\u89C6\u4E3A\u4E70\u5BB6\uFF0C\u4E5F\u4E0D\u80FD\u628A\u7591\u95EE\u5F53\u6210\u5DF2\u53D1\u751F\u7684\u4EA7\u54C1\u7F3A\u9677\u3002\u8BF4\u660E\u5B9E\u9645\u8BFB\u53D6\u7684\u8BC4\u8BBA\u6570\uFF1B\u5982\u7EDF\u8BA1\u4E3B\u9898\u9891\u6B21\uFF0C\u4EE5\u8BC4\u8BBA\u6761\u6570\u8BA1\u6570\uFF0C\u540C\u4E00\u8BC4\u8BBA\u53EF\u6D89\u53CA\u591A\u4E2A\u4E3B\u9898\uFF0C\u70B9\u8D5E\u6570\u4E0D\u7B97\u53CD\u9988\u6B21\u6570\u3002\u8BC4\u8BBA\u6700\u591A\u91C7\u96C6 200 \u6761\uFF0C\u53EA\u4EE3\u8868\u672C\u6B21\u6837\u672C\uFF0C\u4E0D\u5916\u63A8\u4E3A\u5168\u90E8\u7528\u6237\u610F\u89C1\u3002\n" : ""}${includeComments ? "4" : "3"}. \u53EF\u6267\u884C\u5EFA\u8BAE\uFF1A\u6309\u4F18\u5148\u7EA7\u7ED9\u51FA\u4E09\u6761\u6700\u6709\u4EF7\u503C\u7684\u5EFA\u8BAE\uFF0C\u9010\u6761\u5199\u6E05\u4F9D\u636E\u3001\u5177\u4F53\u600E\u4E48\u6539\u3001\u5E0C\u671B\u6539\u5584\u4EC0\u4E48\u3002\u518D\u7ED9\u4E00\u7248\u7EA6 30 \u79D2\u7684\u53EF\u501F\u9274\u62CD\u6444\u811A\u672C\uFF0C\u7528\u201C\u65F6\u6BB5\u2014\u753B\u9762\u6216\u6F14\u793A\u2014\u53E3\u64AD\u6216\u5B57\u5E55\u2014\u8981\u56DE\u7B54\u7684\u9700\u6C42\u201D\u5217\u51FA\u5206\u955C\uFF0C\u7A81\u51FA\u6709\u8BC1\u636E\u7684\u4EA7\u54C1\u5356\u70B9\u5E76\u56DE\u5E94\u6750\u6599\u4E2D\u80FD\u786E\u8BA4\u7684\u9700\u6C42\uFF1B\u8FD9\u662F\u521B\u4F5C\u5EFA\u8BAE\uFF0C\u4E0D\u662F\u539F\u89C6\u9891\u9010\u5B57\u7A3F\uFF0C\u4E0D\u7F16\u9020\u5C1A\u672A\u8BC1\u5B9E\u7684\u4EA7\u54C1\u80FD\u529B\u3002

\u53EA\u4F9D\u636E\u5B9E\u9645\u8BFB\u53D6\u7684${includeComments ? "\u4E09\u4E2A" : "\u4E24\u4E2A"}\u6570\u636E\u6E90\uFF0C\u533A\u5206\u4E8B\u5B9E\u3001\u63A8\u6D4B\u548C\u5EFA\u8BAE\u3002\u67D0\u4EFD\u6750\u6599\u7F3A\u5931\u6216\u65E0\u6CD5\u8BFB\u53D6\u65F6\u5148\u8BF4\u660E\uFF0C\u518D\u57FA\u4E8E\u53EF\u7528\u6750\u6599\u5206\u6790\uFF1B\u6CA1\u6709\u770B\u89C1\u89C6\u9891\u5185\u5BB9\u5C31\u4E0D\u8981\u4EC5\u51ED\u6807\u9898\u63CF\u8FF0\u955C\u5934\uFF0C\u4E0D\u8981\u7F16\u9020\u7528\u6237\u53CD\u9988\u3002\u70B9\u8D5E\u3001\u6536\u85CF\u3001\u8BC4\u8BBA\u548C\u4E0A\u699C\u672C\u8EAB\u4E0D\u80FD\u8BC1\u660E\u9500\u91CF\u3001\u8F6C\u5316\u7387\u6216\u5185\u5BB9\u5E26\u6765\u7684\u6210\u4EA4\u6548\u679C\uFF1B\u7F3A\u5C11\u6210\u4EA4\u6570\u636E\u65F6\u53EA\u8BC4\u4EF7\u5185\u5BB9\u8868\u8FBE${includeComments ? "\u548C\u6837\u672C\u53CD\u9988" : ""}\u3002`;
}

// packages/tx/qianniu/content-inspiration/viewmodel.ts
function markdownText(value) {
  return value.replace(/([\\`*_[\]<>#|])/g, "\\$1").replace(/\r?\n/g, " ");
}
function buildQianniuInspirationResult(context, detail) {
  const video = detail.status === "ready" ? detail.video : null;
  const includeComments = video?.commentAvailability !== "empty";
  const isList = detail.status === "closed";
  const contentId = video?.contentId ?? ("contentId" in detail ? detail.contentId : void 0);
  const key = isList ? `qianniu:content-inspiration:${context.tabId ?? "page"}` : contentId ? `qianniu:content-inspiration:${detail.status === "unsupported" ? "content" : "video"}:${contentId}` : `qianniu:content-inspiration:detail-pending:${context.tabId ?? "page"}`;
  const title = isList ? "\u5343\u725B\u5185\u5BB9\u7075\u611F" : detail.status === "unsupported" ? "\u5343\u725B\u4F5C\u54C1\u8BE6\u60C5" : "\u5343\u725B\u89C6\u9891\u8BE6\u60C5";
  const disabledReason = isList ? "\u5F53\u524D\u9875\u9762\u6682\u4E0D\u652F\u6301\u89C6\u9891\u5F15\u7528\u4E0E\u4E0B\u8F7D\u3002" : detail.status === "loading" ? "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u89C6\u9891\u4FE1\u606F\uFF0C\u8BF7\u7A0D\u5019\u3002" : detail.status === "unsupported" ? "\u5F53\u524D\u4E3A\u56FE\u6587\u4F5C\u54C1\uFF0C\u6682\u4E0D\u652F\u6301\u3002" : "\u5F53\u524D\u4F5C\u54C1\u4FE1\u606F\u6682\u672A\u8BFB\u53D6\u6210\u529F\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u4F5C\u54C1\u3002";
  const meta = video ? [
    { id: "author", label: "\u4F5C\u8005", value: video.authorName },
    { id: "account-id", label: "\u8D26\u53F7 ID", value: video.accountId, copyable: true },
    { id: "content-id", label: "\u4F5C\u54C1 ID", value: video.contentId, copyable: true }
  ] : [];
  const resources = video ? [
    ["video", "\u89C6\u9891", "video-set"],
    ["overview", "\u6982\u51B5", "document"],
    ["comments", "\u8BC4\u8BBA", "data-table"]
  ].filter(([kind]) => kind !== "comments" || includeComments).map(([kind, label, type]) => ({
    id: `qianniu-inspiration:${kind}:${video.contentId}`,
    title: label,
    type,
    previewable: true,
    actions: [{
      id: `download-${kind}`,
      type: "download",
      label: "\u4E0B\u8F7D",
      capability: QIANNIU_DOWNLOADS[kind],
      payload: { contentId: video.contentId },
      defaultState: "ready",
      tooltip: kind === "video" ? "\u4E0B\u8F7D\u5F53\u524D\u89C6\u9891" : kind === "comments" ? "\u4E0B\u8F7D\u8BC4\u8BBA CSV\uFF0C\u6700\u591A 200 \u6761" : `\u4E0B\u8F7D\u5F53\u524D\u89C6\u9891\u7684${label}`,
      metadata: {
        cacheResourceKind: kind === "comments" ? "qianniu.inspiration.comments.csv.top-level.200.v3" : kind === "overview" ? "qianniu.inspiration.overview.md.v2" : "qianniu.inspiration.video.v1",
        cacheSourceIdentity: video.contentId,
        cacheLabel: label,
        cacheDateBucket: false,
        runningLabel: "\u4E0B\u8F7D\u4E2D",
        runningMessage: `\u6B63\u5728\u51C6\u5907${label}`,
        doneLabel: "\u9884\u89C8",
        doneTooltip: `${label}\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8`,
        errorLabel: "\u91CD\u8BD5",
        ...kind === "comments" ? {
          blockInteraction: true,
          initialProgress: 5,
          cancelCapability: QIANNIU_CANCEL_COMMENTS,
          cancelActionId: "cancel-comments",
          silentCancelErrorCodes: "ACTION_CANCELLED"
        } : {}
      }
    }],
    metadata: { cardActionId: `download-${kind}`, doneAction: "preview" }
  })) : [];
  return {
    data: { url: context.url, detail },
    viewModel: {
      schemaVersion: 1,
      contentState: detail.status === "loading" ? "loading" : "ready",
      site: "taobao",
      platform: "taobao-family",
      module: isList ? "qianniu-content-inspiration" : "qianniu-content-inspiration-detail",
      pageType: isList ? "seller-admin" : "content",
      identity: {
        key,
        stableKey: key,
        sourceUrl: context.url,
        sourceTitle: video?.title || title,
        entityType: "content",
        ...contentId ? { entityId: contentId } : {}
      },
      scope: { entityKey: key, ...video ? { cacheKey: `${key}:title-directory:v1` } : {} },
      refreshPolicy: {
        entityChange: "replace-conversation",
        datasetChange: "replace-resources",
        pageChange: "replace-resources",
        urlChange: "refresh",
        contentChange: "refresh"
      },
      card: {
        title,
        ...video ? { info: { goods: {
          name: video.title,
          meta
        } } } : {},
        sections: resources.length ? [{
          kind: "resources",
          id: "qianniu-video-downloads",
          title: "\u4E0B\u8F7D",
          resourceIds: resources.map((resource) => resource.id)
        }] : []
      },
      resources,
      references: resources.map((resource) => ({
        token: `@${resource.title}`,
        label: resource.title,
        resourceId: resource.id,
        description: `\u5F15\u7528\u5F53\u524D\u4F5C\u54C1\u7684${resource.title}\uFF0C\u672A\u4E0B\u8F7D\u65F6\u81EA\u52A8\u51C6\u5907`
      })),
      suggestions: video ? [{
        id: "qianniu-analyze-product-video",
        label: "\u5206\u6790\u4EA7\u54C1\u4E0E\u89C6\u9891",
        prompt: buildQianniuProductVideoAnalysisPrompt(includeComments),
        requiredResources: resources.map((resource) => ({ resourceId: resource.id, actionId: resource.actions[0].id }))
      }] : [],
      interaction: video ? { composerEnabled: true } : { composerEnabled: false, composerDisabledReason: disabledReason },
      message: video ? [
        "\u5DF2\u8BFB\u53D6\u5F53\u524D\u89C6\u9891\u4FE1\u606F\u3002",
        "",
        `- \u6807\u9898\uFF1A${markdownText(video.title)}`,
        ...meta.map((item) => `- ${item.label}\uFF1A${markdownText(item.value)}`),
        ...video.summary ? [`- \u63CF\u8FF0\uFF1A${markdownText(video.summary)}`] : [],
        ...video.topics.length ? [`- \u8BDD\u9898\uFF1A${markdownText(video.topics.join("\u3001"))}`] : []
      ].join("\n") : isList ? "\u5DF2\u8BFB\u53D6\u70ED\u95E8\u699C\u5355 \xB7 \u70ED\u95E8\u4F5C\u54C1\u6570\u636E" : disabledReason
    }
  };
}

// packages/tx/qianniu/content-inspiration/list-probe.ts
var QIANNIU_BOARDS = [
  { id: "heat", title: "\u70ED\u5EA6\u699C" },
  { id: "traffic", title: "\u5F15\u6D41\u699C" },
  { id: "trade", title: "\u6210\u4EA4\u699C" }
];
function qianniuListVideoResourceId(boardId, contentId, occurrence) {
  return `qianniu-list:${boardId}:${contentId}:${occurrence}`;
}
var LIST_PAGE_STATE_JS = String.raw`  const visible = element => {
    if (!element || !element.isConnected) return false;
    for (let node = element; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (node.hidden || node.getAttribute('aria-hidden') === 'true' || style.display === 'none'
        || style.visibility === 'hidden' || style.visibility === 'collapse') return false;
    }
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };
  const pageUrl = new URL(location.href);
  const active = pageUrl.hostname === 'myseller.taobao.com' && pageUrl.pathname === '/home.htm/guanghe-creator/inspiration'
    && (pageUrl.searchParams.get('tab') || '1') === '1' && document.visibilityState !== 'hidden'
    && !Array.from(document.querySelectorAll('#g-pc-gh-content-dialog')).some(visible);
`;
var QIANNIU_LIST_ACTIVE_PROBE_JS = `(() => { ${LIST_PAGE_STATE_JS} return active; })()`;
var QIANNIU_LIST_PROBE_JS = String.raw`(() => {
  ${LIST_PAGE_STATE_JS}
  if (!active) return { status: 'inactive', boards: [] };
  const ancestors = element => {
    if (!element) return [];
    let fiber = element[Object.keys(element).find(key => key.startsWith('__reactFiber$'))];
    let root = fiber;
    while (root?.return) root = root.return;
    if (root?.stateNode?.current && root.stateNode.current !== root && fiber.alternate) fiber = fiber.alternate;
    const props = [];
    for (let i = 0; fiber && i < 16; i++, fiber = fiber.return) props.push(fiber.memoizedProps);
    return props;
  };
  const id = value => typeof value === 'string' && /^[0-9]+$/.test(value) && /[1-9]/.test(value) ? value
    : typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? String(value) : '';
  const url = value => {
    if (typeof value !== 'string' || !value.trim()) return '';
    try { const u = new URL(value.startsWith('//') ? 'https:' + value : value);
      if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password) return '';
      u.protocol = 'https:'; return u.href;
    } catch { return ''; }
  };
  const names = ['热度榜', '引流榜', '成交榜'], keys = ['heat', 'traffic', 'trade'];
  const headers = Array.from(document.querySelectorAll('[class*="headerItem--"]')).filter(visible);
  if (headers.length !== 3 || headers.some((header, index) => !ancestors(header).some(p => p?.title === names[index])
    && !Array.from(header.querySelectorAll('[class*="title--"]')).some(node => node.textContent.trim() === names[index])))
    return { status: 'unavailable', boards: [] };
  const wrappers = Array.from(document.querySelectorAll('[class*="listWrapper--"]')).filter(visible);
  const wrapper = wrappers.find(node => Array.from(node.children).filter(child => String(child.className).includes('colWrapper--')).length === 3);
  if (!wrapper) {
    const empty = Array.from(document.querySelectorAll('[class*="emptyWrapper--"]')).filter(visible)
      .some(node => /暂无榜单内容|暂无数据/.test(node.textContent));
    return { status: empty ? 'ready' : 'loading', boards: names.map((title, index) => ({
      id: keys[index], title, status: empty ? 'empty' : 'loading', videos: [], entryIds: [], hasMore: false,
    })) };
  }
  const columns = Array.from(wrapper.children).filter(child => String(child.className).includes('colWrapper--'));
  const boards = columns.map((column, index) => {
    const base = { id: keys[index], title: names[index], videos: [], entryIds: [], hasMore: false };
    const columnProps = ancestors(column).find(p => p?.data && typeof p.data === 'object');
    if (columnProps?.data?.showEmpty === true || column.querySelector('.next-loading.next-open')) return { ...base, status: 'loading' };
    const feed = column.querySelector('.guang-feed');
    if (!feed || !visible(feed)) {
      return { ...base, status: /暂无榜单内容/.test(column.textContent) ? 'empty' : 'unavailable' };
    }
    const feedProps = ancestors(feed).find(p => Array.isArray(p?.dataSource) && typeof p.last === 'boolean');
    if (!feedProps || feedProps.error === true) return { ...base, status: 'unavailable' };
    const cards = Array.from(feed.querySelectorAll('[class*="cellWrapper--"]')).filter(visible);
    const videos = [], entryIds = [];
    const feedIds = new Set(feedProps.dataSource.map(row => id(row?.contentInfo?.id)));
    for (const card of cards) {
      const data = ancestors(card).find(p => p?.data?.contentInfo)?.data;
      const info = data?.contentInfo, contentId = id(info?.id);
      if (!contentId || !feedIds.has(contentId)) return { ...base, status: 'unavailable' };
      entryIds.push(contentId);
      if (info.type !== 'video') continue;
      const title = typeof info.title === 'string' ? info.title.trim() : '';
      videos.push({ contentId, title, videoUrl: url(info.videoUrl) || url(info.video?.playUrl) });
    }
    if (cards.length !== feedProps.dataSource.length) return { ...base, status: 'loading' };
    return { ...base, status: cards.length === 0 && feedProps.last ? 'empty' : 'ready', videos, entryIds, hasMore: !feedProps.last };
  });
  const status = boards.some(board => board.status === 'ready' || board.status === 'empty') ? 'ready'
    : boards.some(board => board.status === 'loading') ? 'loading' : 'unavailable';
  return { status, boards };
})()`;
function scrollQianniuBoardScript(boardId, entryIds) {
  const index = QIANNIU_BOARDS.findIndex((board) => board.id === boardId);
  return `(() => {
    const snapshot = ${QIANNIU_LIST_PROBE_JS};
    const board = snapshot.boards[${index}];
    if (snapshot.status !== 'ready' || board?.status !== 'ready' || !board.hasMore
      || JSON.stringify(board.entryIds) !== ${JSON.stringify(JSON.stringify(entryIds))}) return false;
    const wrappers = Array.from(document.querySelectorAll('[class*="listWrapper--"]'));
    const wrapper = wrappers.find(node => Array.from(node.children).filter(child => String(child.className).includes('colWrapper--')).length === 3);
    const column = wrapper && Array.from(wrapper.children).filter(child => String(child.className).includes('colWrapper--'))[${index}];
    const marker = column?.querySelector('.guang-load-tag');
    if (!marker) return false;
    marker.scrollIntoView({ block: 'end', behavior: 'instant' });
    return true;
  })()`;
}

// packages/tx/qianniu/content-inspiration/list-downloads.ts
var import_plugins7 = require("@dabi/plugins");
var QIANNIU_LIST_ACTIONS = {
  video: "qianniu.inspiration.list.video",
  all: "qianniu.inspiration.list.all",
  cancel: "qianniu.inspiration.list.cancel"
};
var active2 = /* @__PURE__ */ new Map();
var LIMIT = 200;
var ListDownloadError = class extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
};
function stopped2() {
  return new ListDownloadError("ACTION_CANCELLED", "\u4E0B\u8F7D\u5DF2\u505C\u6B62\uFF0C\u5DF2\u4FDD\u5B58\u7684\u89C6\u9891\u4F1A\u4FDD\u7559\u3002");
}
function delay(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(stopped2());
      return;
    }
    const stop = () => {
      clearTimeout(timer);
      reject(stopped2());
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", stop);
      resolve();
    }, ms);
    signal.addEventListener("abort", stop, { once: true });
  });
}
async function snapshot2(signal) {
  if (signal.aborted) throw stopped2();
  const result = await (0, import_plugins7.evalPage)(QIANNIU_LIST_PROBE_JS);
  if (signal.aborted || !result || result.status === "inactive") throw stopped2();
  return result;
}
function currentBoard(list, boardId, previous2) {
  const board = list.boards?.find((item) => item.id === boardId);
  if (list.status !== "ready" || !board || !["ready", "empty"].includes(board.status)) {
    throw new ListDownloadError("QIANNIU_LIST_UNAVAILABLE", "\u699C\u5355\u6682\u672A\u8BFB\u53D6\u6210\u529F\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
  }
  if (previous2.some((id, index) => board.entryIds[index] !== id)) throw stopped2();
  return board;
}
function selectedVideo(payload) {
  const video = payload.video;
  if (!video || typeof video.contentId !== "string" || !/^[0-9]+$/.test(video.contentId) || !/[1-9]/.test(video.contentId) || typeof video.title !== "string" || typeof video.videoUrl !== "string") return null;
  return { contentId: video.contentId, title: video.title, videoUrl: video.videoUrl };
}
var runQianniuListDownload = async (context) => {
  const runId = `qianniu-list-${Date.now()}`;
  if (context.capability === QIANNIU_LIST_ACTIONS.cancel) {
    active2.get(context.tabId)?.abort();
    return { status: "done", runId, message: "\u4E0B\u8F7D\u5DF2\u505C\u6B62\uFF0C\u5DF2\u4FDD\u5B58\u7684\u89C6\u9891\u4F1A\u4FDD\u7559\u3002" };
  }
  if (active2.has(context.tabId)) return { status: "error", runId, message: "\u89C6\u9891\u6B63\u5728\u4E0B\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  const controller = new AbortController(), signal = controller.signal;
  active2.set(context.tabId, controller);
  let timer;
  let savedCount = 0, skippedCount = 0;
  const watch = async () => {
    try {
      if (await (0, import_plugins7.evalPage)(QIANNIU_LIST_ACTIVE_PROBE_JS) !== true) controller.abort();
    } catch {
      controller.abort();
    }
    if (!signal.aborted) timer = setTimeout(() => {
      void watch();
    }, 500);
  };
  try {
    if (!isQianniuContentInspirationListUrl(context.url)) throw stopped2();
    await snapshot2(signal);
    timer = setTimeout(() => {
      void watch();
    }, 500);
    const payload = context.payload ?? {};
    if (context.capability === QIANNIU_LIST_ACTIONS.video) {
      const video = selectedVideo(payload);
      if (!video) throw new ListDownloadError("QIANNIU_VIDEO_UNAVAILABLE", "\u8BF7\u91CD\u65B0\u9009\u62E9\u89C6\u9891\u3002");
      (0, import_plugins7.updateActionStatus)({ phase: "running", progress: 0, message: "\u6B63\u5728\u4E0B\u8F7D\u7B2C 1/1 \u4E2A\u89C6\u9891" });
      const result = await saveQianniuListVideo(video, signal);
      if (signal.aborted) throw stopped2();
      if (!result.ok || !result.saved.length) throw new ListDownloadError("QIANNIU_VIDEO_SAVE_FAILED", "\u89C6\u9891\u4E0B\u8F7D\u672A\u6210\u529F\uFF0C\u8BF7\u91CD\u8BD5\u3002");
      return {
        status: "done",
        runId,
        message: "\u89C6\u9891\u5DF2\u4FDD\u5B58\u3002",
        count: 1,
        collectedCount: 1,
        outputFiles: result.saved.map((file) => file.path),
        fileIds: result.saved.map((file) => file.fileId),
        dataDir: result.dataDir
      };
    }
    const boardId = payload.boardId;
    if (context.capability !== QIANNIU_LIST_ACTIONS.all || !QIANNIU_BOARDS.some((board2) => board2.id === boardId)) throw stopped2();
    let prefix = [];
    let board = currentBoard(await snapshot2(signal), boardId, prefix);
    while (true) {
      prefix = [...board.entryIds];
      (0, import_plugins7.updateActionStatus)({ phase: "running", progress: 0, message: `\u6B63\u5728\u6574\u7406\u699C\u5355\u89C6\u9891\uFF0C\u5DF2\u627E\u5230 ${Math.min(board.videos.length, LIMIT)} \u6761` });
      if (board.videos.length >= LIMIT || !board.hasMore || board.status === "empty") break;
      if (await (0, import_plugins7.evalPage)(scrollQianniuBoardScript(boardId, board.entryIds)) !== true) throw stopped2();
      const started = Date.now();
      while (true) {
        await delay(650, signal);
        const list = await snapshot2(signal);
        const next = list.boards?.find((item) => item.id === boardId);
        if (next?.status === "ready" || next?.status === "empty") {
          board = currentBoard(list, boardId, prefix);
          if (board.entryIds.length > prefix.length || !board.hasMore) break;
        }
        if (next?.status === "unavailable" || list.status === "unavailable") {
          throw new ListDownloadError("QIANNIU_LIST_UNAVAILABLE", "\u699C\u5355\u6682\u672A\u8BFB\u53D6\u6210\u529F\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
        }
        if (Date.now() - started > 25e3) throw new ListDownloadError("QIANNIU_LIST_INCOMPLETE", "\u66F4\u591A\u89C6\u9891\u5C1A\u672A\u52A0\u8F7D\u6210\u529F\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
      }
    }
    const occurrences = /* @__PURE__ */ new Map();
    const videos = board.videos.slice(0, LIMIT);
    const cached = import_plugins7.resourceCache.getMany(videos.map((video) => qianniuCacheIdentity(video.contentId, "video")));
    const queue = videos.flatMap((video, index) => {
      const occurrence = occurrences.get(video.contentId) ?? 0;
      occurrences.set(video.contentId, occurrence + 1);
      const status = cached[index];
      if (status?.phase === "ready" && status.outputPath && status.fileId) {
        skippedCount++;
        return [];
      }
      return [{ video: { ...video }, itemId: qianniuListVideoResourceId(boardId, video.contentId, occurrence) }];
    });
    const total = queue.length;
    const progressMessage = (completed) => `\u5DF2\u5B8C\u6210 ${completed}/${total} \u4E2A\u89C6\u9891`;
    let waitAfterSave = false;
    for (let index = 0; index < total; index++) {
      if (waitAfterSave) await delay(2e3 + Math.random() * 1e3, signal);
      currentBoard(await snapshot2(signal), boardId, prefix);
      const { video, itemId } = queue[index];
      (0, import_plugins7.updateActionStatus)({
        phase: "running",
        itemId,
        progress: Math.floor(index / total * 100),
        message: `\u6B63\u5728\u4E0B\u8F7D\u7B2C ${index + 1}/${total} \u4E2A\u89C6\u9891`
      });
      const result = await saveQianniuListVideo(video, signal);
      if (signal.aborted) throw stopped2();
      if (!result.ok || !result.saved.length) throw new ListDownloadError("QIANNIU_BATCH_SAVE_FAILED", `\u201C${video.title}\u201D\u4E0B\u8F7D\u672A\u6210\u529F\uFF0C\u5DF2\u505C\u6B62\u3002\u5DF2\u4FDD\u5B58\u7684\u89C6\u9891\u4F1A\u4FDD\u7559\u3002`);
      if (result.reused) skippedCount++;
      else savedCount++;
      waitAfterSave = !result.reused;
      (0, import_plugins7.updateActionStatus)({ phase: "running", progress: Math.floor((index + 1) / total * 100), message: progressMessage(index + 1) });
    }
    return {
      status: "done",
      runId,
      count: savedCount,
      collectedCount: savedCount,
      message: savedCount ? `\u5DF2\u4FDD\u5B58 ${savedCount} \u4E2A\u89C6\u9891\u3002` : skippedCount ? "\u8FD9\u4E9B\u89C6\u9891\u5747\u5DF2\u4E0B\u8F7D\u3002" : "\u5F53\u524D\u699C\u5355\u6682\u65E0\u89C6\u9891\u3002"
    };
  } catch (error) {
    return {
      status: "error",
      runId,
      count: savedCount,
      errorCode: signal.aborted ? "ACTION_CANCELLED" : error instanceof ListDownloadError ? error.code : "QIANNIU_LIST_DOWNLOAD_FAILED",
      message: signal.aborted ? stopped2().message : error instanceof ListDownloadError ? error.message : "\u4E0B\u8F7D\u672A\u5B8C\u6210\uFF0C\u5DF2\u4FDD\u5B58\u7684\u89C6\u9891\u4F1A\u4FDD\u7559\u3002\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"
    };
  } finally {
    controller.abort();
    clearTimeout(timer);
    if (active2.get(context.tabId) === controller) active2.delete(context.tabId);
  }
};

// packages/tx/qianniu/content-inspiration/list-viewmodel.ts
function buildQianniuListResult(context, list) {
  const key = `qianniu:content-inspiration:${context.tabId ?? "page"}`;
  const cancel = {
    cancelOnDeactivate: true,
    cancelCapability: QIANNIU_LIST_ACTIONS.cancel,
    cancelActionId: "cancel-list-download",
    silentCancelErrorCodes: "ACTION_CANCELLED",
    runningLabel: "\u4E0B\u8F7D\u4E2D",
    errorLabel: "\u91CD\u8BD5",
    initialProgress: 0
  };
  const videos = [];
  const references = [];
  const boards = QIANNIU_BOARDS.map((info) => {
    const board = list.boards.find((board2) => board2.id === info.id);
    const seen = /* @__PURE__ */ new Map();
    const entries = board?.status === "ready" ? board.videos.map((video) => {
      const occurrence = seen.get(video.contentId) ?? 0;
      seen.set(video.contentId, occurrence + 1);
      const id = qianniuListVideoResourceId(info.id, video.contentId, occurrence);
      const cache = qianniuCacheIdentity(video.contentId, "video");
      videos.push({
        id,
        title: video.title || "\u672A\u547D\u540D\u89C6\u9891",
        type: "video-set",
        previewable: true,
        actions: [{
          id: "download-video",
          type: "download",
          label: "\u4E0B\u8F7D",
          capability: QIANNIU_LIST_ACTIONS.video,
          payload: { video },
          defaultState: "ready",
          tooltip: `\u4E0B\u8F7D ${video.title}`,
          metadata: {
            ...cancel,
            cacheTargetKey: cache.targetKey,
            cacheResourceKind: cache.resourceKind,
            cacheSourceIdentity: video.contentId,
            cacheDateBucket: false,
            cacheLabel: "\u89C6\u9891",
            doneLabel: "\u9884\u89C8",
            doneTooltip: "\u89C6\u9891\u5DF2\u4E0B\u8F7D\uFF0C\u70B9\u51FB\u9884\u89C8"
          }
        }],
        metadata: { cardActionId: "download-video", doneAction: "preview" }
      });
      const title = video.title || "\u672A\u547D\u540D\u89C6\u9891";
      references.push({
        token: `@${title}`,
        label: title,
        resourceId: id,
        bindToResource: true,
        onPrepareError: "continue",
        description: `${info.title} \xB7 \u5F15\u7528\u89C6\u9891\u5E76\u5206\u6790\u5185\u5BB9`
      });
      return { id, label: video.title || "\u672A\u547D\u540D\u89C6\u9891", resourceId: id, actionId: "download-video" };
    }) : [];
    return {
      id: `qianniu-list:${info.id}`,
      title: info.title,
      type: "video-set",
      actions: [{
        id: "download-all",
        type: "download",
        label: "\u4E0B\u8F7D",
        capability: QIANNIU_LIST_ACTIONS.all,
        payload: { boardId: info.id },
        defaultState: board?.status === "ready" && (entries.length > 0 || board.hasMore) ? "ready" : "disabled",
        tooltip: board?.status === "empty" ? "\u5F53\u524D\u699C\u5355\u6682\u65E0\u89C6\u9891" : "\u4E0B\u8F7D\u699C\u5355\u89C6\u9891",
        options: [{ id: "all", label: "\u5168\u90E8", payload: { boardId: info.id } }, ...entries],
        metadata: {
          ...cancel,
          repeatable: true,
          persistentOptions: true,
          hideDoneTooltip: true,
          blockInteraction: true,
          runningMessage: "\u6B63\u5728\u6574\u7406\u699C\u5355\u89C6\u9891",
          completeWhenOptionsReady: board?.status === "ready" && (!board.hasMore || entries.length >= 200)
        }
      }],
      metadata: { cardActionId: "download-all" }
    };
  });
  const ready = list.status === "ready";
  const firstVideoReference = ready ? references[0] : void 0;
  return { data: { url: context.url, list }, viewModel: {
    schemaVersion: 1,
    contentState: list.status === "loading" ? "loading" : "ready",
    site: "taobao",
    platform: "taobao-family",
    module: "qianniu-content-inspiration",
    pageType: "seller-admin",
    identity: { key, stableKey: key, sourceUrl: context.url, sourceTitle: "\u5343\u725B\u5185\u5BB9\u7075\u611F", entityType: "content" },
    scope: { entityKey: key, cacheKey: key },
    refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    card: {
      title: "\u5343\u725B\u5185\u5BB9\u7075\u611F",
      info: { title: "\u70ED\u95E8\u699C\u5355 > \u70ED\u95E8\u4F5C\u54C1" },
      sections: [{ kind: "resources", id: "qianniu-list-downloads", title: "\u4E0B\u8F7D", resourceIds: boards.map((board) => board.id) }]
    },
    resources: [...boards, ...videos],
    references,
    suggestions: firstVideoReference ? [{
      id: "qianniu-list-analyze-video",
      label: "\u5206\u6790\u89C6\u9891",
      prompt: buildQianniuListVideoAnalysisPrompt(firstVideoReference.token),
      requiredResources: [{ resourceId: firstVideoReference.resourceId, actionId: "download-video" }]
    }] : [],
    interaction: { composerEnabled: ready, ...!ready ? { composerDisabledReason: "\u699C\u5355\u6682\u672A\u8BFB\u53D6\u6210\u529F\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002" } : {} },
    message: ready ? "\u5DF2\u8BFB\u53D6\u70ED\u95E8\u699C\u5355 \xB7 \u70ED\u95E8\u4F5C\u54C1\u6570\u636E" : list.status === "loading" ? "\u6B63\u5728\u8BFB\u53D6\u70ED\u95E8\u4F5C\u54C1\u3002" : "\u699C\u5355\u6682\u672A\u8BFB\u53D6\u6210\u529F\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"
  } };
}

// packages/tx/qianniu/content-inspiration/shop-probe.ts
function shopProbe(includeVideos) {
  return String.raw`(() => {
    const page = new URL(location.href);
    if (page.hostname !== 'myseller.taobao.com' || page.pathname !== '/home.htm/guanghe-creator/inspiration'
      || page.searchParams.get('tab') !== '2' || document.visibilityState === 'hidden') return { status: 'unavailable' };
    const visible = element => {
      for (let node = element; node; node = node.parentElement) {
        const style = getComputedStyle(node);
        if (node.hidden || node.getAttribute('aria-hidden') === 'true' || style.display === 'none'
          || style.visibility === 'hidden' || style.visibility === 'collapse') return false;
      }
      const rect = element.getBoundingClientRect();
      return element.isConnected && rect.width > 0 && rect.height > 0;
    };
    const text = node => (node?.textContent || '').trim();
    const drawers = Array.from(document.querySelectorAll('.next-drawer')).filter(node =>
      text(node.querySelector('.next-drawer-header')) === '榜单店铺作品' && visible(node));
    if (!drawers.length) return { status: 'closed' };
    if (drawers.length !== 1) return { status: 'unavailable' };
    const drawer = drawers[0];
    const body = drawer.querySelector('.next-drawer-body');
    if (!body || body.querySelector('.next-loading.next-open')) return { status: 'loading' };
    if (!${includeVideos} && Array.from(document.querySelectorAll('#g-pc-gh-content-dialog')).some(visible)) return { status: 'unavailable' };
    const anchor = body.querySelector('[class*="drawer-main--"]') || body;
    const id = value => typeof value === 'string' && /^\d+$/.test(value) && /[1-9]/.test(value) ? value
      : Number.isSafeInteger(value) && value > 0 ? String(value) : '';
    const currentFiber = element => {
      let fiber = element[Object.keys(element).find(key => key.startsWith('__reactFiber$'))];
      let root = fiber;
      while (root?.return) root = root.return;
      if (root?.stateNode?.current && root.stateNode.current !== root && fiber.alternate) fiber = fiber.alternate;
      return fiber;
    };
    let selection, works;
    for (let fiber = currentFiber(anchor), i = 0; fiber && i < 40; fiber = fiber.return, i++) {
      const state = [];
      for (let hook = fiber.memoizedState, j = 0; hook && typeof hook === 'object' && 'memoizedState' in hook && j < 64; hook = hook.next, j++) {
        state.push(hook.memoizedState);
      }
      const selected = state.find(value => value?.account?.gid && value.rankMetas?.rankDimType && Array.isArray(value.contents));
      if (!selected) continue;
      const lists = state.filter(value => Array.isArray(value) && value.length
        && value.every(item => item?.content && id(item.contentId) && id(item.content.id) === id(item.contentId)));
      if (lists.length === 1) { selection = selected; works = lists[0]; break; }
    }
    if (!selection || !works) {
      const empty = body.querySelector('.next-empty, [class*="emptyWrapper--"]');
      return { status: empty && visible(empty) && /暂无|没有/.test(text(empty)) ? 'empty' : 'unavailable' };
    }
    const { account, rankMetas } = selection;
    const shopName = [account.shopName, account.nickName].map(name => typeof name === 'string' ? name.trim() : '').find(Boolean);
    if (!shopName || !text(anchor).includes(shopName)) return { status: 'unavailable' };
    const rankFields = ['accountId', 'rankType', 'cateId', 'rankDimType', 'timeRangeType', 'bcType', 'bizLine', 'source', 'ds'];
    const scope = JSON.stringify([String(account.gid), ...rankFields.map(key => String(rankMetas[key] ?? '')), works.map(item => id(item.contentId))]);
    if (!${includeVideos}) return { status: 'ready', scope };
    const cards = Array.from(anchor.querySelectorAll('[class*="content-cart-item--"]'));
    if (cards.length !== works.length) return { status: 'unavailable' };
    const mediaUrl = value => {
      if (typeof value !== 'string' || !value.trim()) return '';
      try {
        const url = new URL(value.startsWith('//') ? 'https:' + value : value);
        if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return '';
        url.protocol = 'https:';
        return url.href;
      } catch { return ''; }
    };
    const videos = [], seen = new Set();
    for (const [index, card] of cards.entries()) {
      let content;
      for (let fiber = currentFiber(card), i = 0; fiber && i < 12; fiber = fiber.return, i++) {
        content = fiber.memoizedProps?.content?.content;
        if (content) break;
      }
      const contentId = id(content?.id);
      if (!contentId || contentId !== id(works[index].contentId)) return { status: 'unavailable' };
      if (content.type === 'article') continue;
      if (content.type !== 'video') return { status: 'unavailable' };
      if (seen.has(contentId)) continue;
      seen.add(contentId);
      videos.push({
        contentId, title: typeof content.title === 'string' ? content.title.trim() : '',
        duration: Number.isFinite(content.duration) && content.duration >= 0 ? content.duration : null,
        videoUrl: mediaUrl(content.videoUrl) || mediaUrl(content.video?.playUrl),
      });
    }
    return videos.length ? { status: 'ready', shopName, scope, videos } : { status: 'empty' };
  })()`;
}
var QIANNIU_SHOP_PROBE_JS = shopProbe(true);
var QIANNIU_SHOP_GUARD_JS = shopProbe(false);

// packages/tx/qianniu/content-inspiration/shop-videos.ts
var import_node_crypto = require("node:crypto");
var import_promises = require("node:timers/promises");
var import_plugins8 = require("@dabi/plugins");
var QIANNIU_SHOP_ACTIONS = {
  download: "qianniu.inspiration.shop.download",
  cancel: "qianniu.inspiration.shop.cancel"
};
var TITLE = "\u4E0B\u8F7D\u5E97\u94FA\u89C6\u9891";
var ACTION_ID = "download-shop-videos";
var VIDEO_ACTION_ID = "download-video";
var INITIAL_PROGRESS = 8;
var CACHE_KIND = "qianniu.inspiration.shop.video-list";
var active3 = /* @__PURE__ */ new Map();
var downloadMetadata = {
  initialProgress: INITIAL_PROGRESS,
  runningLabel: "\u4E0B\u8F7D\u4E2D",
  blockInteraction: false,
  cancelOnDeactivate: true,
  cancelCapability: QIANNIU_SHOP_ACTIONS.cancel,
  cancelActionId: "cancel-shop-videos",
  silentCancelErrorCodes: "ACTION_CANCELLED"
};
function videoResourceId(resourceId, contentId) {
  return `${resourceId}:video:${contentId}`;
}
function scopeKey(scope2) {
  return (0, import_node_crypto.createHash)("sha256").update(scope2).digest("hex");
}
function buildQianniuShopVideosResult(context, shop) {
  const key = `qianniu:content-inspiration:${context.tabId ?? "page"}`;
  const ready = shop.status === "ready";
  const selection = ready ? scopeKey(shop.scope) : shop.status;
  const resourceId = `qianniu-shop-videos:${selection}`;
  const videos = ready ? shop.videos.map((video) => {
    const cache = qianniuCacheIdentity(video.contentId, "video");
    return {
      id: videoResourceId(resourceId, video.contentId),
      title: video.title || "\u672A\u547D\u540D\u89C6\u9891",
      type: "video-set",
      previewable: true,
      actions: [{
        id: VIDEO_ACTION_ID,
        type: "download",
        label: "\u4E0B\u8F7D",
        capability: QIANNIU_SHOP_ACTIONS.download,
        payload: { selection, contentId: video.contentId },
        defaultState: "ready",
        metadata: {
          ...downloadMetadata,
          cacheTargetKey: cache.targetKey,
          cacheResourceKind: cache.resourceKind,
          cacheSourceIdentity: cache.sourceIdentity,
          cacheDateBucket: false,
          cacheLabel: "\u89C6\u9891",
          doneLabel: "\u9884\u89C8"
        }
      }],
      metadata: { cardActionId: VIDEO_ACTION_ID, doneAction: "preview" }
    };
  }) : [];
  const references = videos.map((video) => ({
    token: `@${video.title}`,
    label: video.title,
    resourceId: video.id,
    bindToResource: true,
    onPrepareError: "continue",
    description: "\u5E97\u94FA\u89C6\u9891 \xB7 \u5F15\u7528\u89C6\u9891\u5E76\u5206\u6790\u5185\u5BB9"
  }));
  const firstVideo = references[0];
  const message = ready ? `${shop.shopName} \xB7 \u5171 ${shop.videos.length} \u6761\u89C6\u9891` : shop.status === "closed" ? "\u8BF7\u9009\u62E9\u5E97\u94FA" : shop.status === "loading" ? "\u6B63\u5728\u52A0\u8F7D\u5E97\u94FA\u4F5C\u54C1\uFF0C\u8BF7\u7A0D\u5019\u3002" : shop.status === "empty" ? "\u5F53\u524D\u5E97\u94FA\u6682\u65E0\u89C6\u9891\u3002" : "\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\u5E97\u94FA\u4F5C\u54C1\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u5E97\u94FA\u3002";
  const resource = {
    id: resourceId,
    title: TITLE,
    type: "data-table",
    previewable: true,
    actions: [{
      id: ACTION_ID,
      type: "export",
      label: TITLE,
      capability: QIANNIU_SHOP_ACTIONS.download,
      defaultState: ready ? "ready" : "disabled",
      payload: { selection },
      options: ready ? [
        { id: "all", label: "\u5168\u90E8", resourceId, actionId: ACTION_ID },
        ...videos.map((video) => ({ id: video.id, label: video.title, resourceId: video.id, actionId: VIDEO_ACTION_ID }))
      ] : void 0,
      metadata: {
        ...downloadMetadata,
        persistentOptions: true,
        hideDoneTooltip: true,
        runningMessage: "\u6B63\u5728\u6574\u7406\u5E97\u94FA\u89C6\u9891",
        doneLabel: "\u9884\u89C8",
        ...ready ? {
          cacheTargetKey: resourceId,
          cacheResourceKind: CACHE_KIND,
          cacheSourceIdentity: selection,
          cacheDateBucket: false,
          cacheLabel: "\u5E97\u94FA\u89C6\u9891\u6E05\u5355"
        } : {}
      }
    }],
    metadata: { cardActionId: ACTION_ID, doneAction: "preview" }
  };
  return { data: { shopVideos: shop.status, selection }, viewModel: {
    schemaVersion: 1,
    contentState: "ready",
    site: "taobao",
    platform: "taobao-family",
    module: "qianniu-content-inspiration",
    pageType: "seller-admin",
    identity: { key, stableKey: key, sourceUrl: context.url, sourceTitle: "\u5343\u725B\u5185\u5BB9\u7075\u611F", entityType: "content" },
    scope: { entityKey: key, datasetKey: resourceId, cacheKey: key },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "replace-resources",
      urlChange: "refresh",
      contentChange: "refresh"
    },
    card: {
      title: "\u5343\u725B\u5185\u5BB9\u7075\u611F",
      info: { title: "\u70ED\u95E8\u699C\u5355 > \u70ED\u95E8\u5E97\u94FA", ...ready ? { shop: { name: shop.shopName } } : {} },
      sections: [{ kind: "resources", id: "qianniu-shop-downloads", title: "\u4E0B\u8F7D", resourceIds: [resourceId] }]
    },
    resources: [resource, ...videos],
    references,
    suggestions: firstVideo ? [{
      id: "qianniu-shop-analyze-video",
      label: "\u5206\u6790\u89C6\u9891",
      prompt: buildQianniuListVideoAnalysisPrompt(firstVideo.token),
      requiredResources: [{ resourceId: firstVideo.resourceId, actionId: VIDEO_ACTION_ID }]
    }] : [],
    interaction: ready ? { composerEnabled: true } : { composerEnabled: false, composerDisabledReason: message },
    message
  } };
}
var columns = [
  { key: "sequence", header: "\u5E8F\u53F7", format: "integer" },
  { key: "contentId", header: "\u4F5C\u54C1 ID", format: "text" },
  { key: "title", header: "\u89C6\u9891\u6807\u9898", format: "text" },
  { key: "duration", header: "\u65F6\u957F\uFF08\u79D2\uFF09", format: "number" },
  { key: "fileName", header: "\u672C\u5730\u6587\u4EF6\u540D", format: "text" },
  { key: "path", header: "\u672C\u5730\u4FDD\u5B58\u8DEF\u5F84", format: "text" }
];
var runQianniuShopVideos = async (context) => {
  const runId = `qianniu-shop-videos-${Date.now()}`;
  const stoppedMessage = "\u4E0B\u8F7D\u5DF2\u505C\u6B62\uFF0C\u5DF2\u4FDD\u5B58\u7684\u89C6\u9891\u4F1A\u4FDD\u7559\u3002";
  if (context.capability === QIANNIU_SHOP_ACTIONS.cancel) {
    active3.get(context.tabId)?.abort();
    return { status: "done", runId, message: stoppedMessage };
  }
  const { selection, contentId } = context.payload ?? {};
  const singleVideo = context.actionId === VIDEO_ACTION_ID;
  if (!isQianniuContentInspirationShopUrl(context.url) || typeof selection !== "string" || !/^[a-f0-9]{64}$/.test(selection)) {
    return { status: "error", runId, message: "\u8BF7\u9009\u62E9\u5E97\u94FA" };
  }
  if (active3.has(context.tabId)) return { status: "error", runId, message: "\u5E97\u94FA\u89C6\u9891\u6B63\u5728\u4E0B\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  const controller = new AbortController();
  const signal = context.signal ? AbortSignal.any([controller.signal, context.signal]) : controller.signal;
  active3.set(context.tabId, controller);
  let timer;
  try {
    signal.throwIfAborted();
    (0, import_plugins8.updateActionStatus)({ phase: "running", progress: INITIAL_PROGRESS, message: "\u6B63\u5728\u6574\u7406\u5E97\u94FA\u89C6\u9891" });
    const shop = await (0, import_plugins8.evalPage)(QIANNIU_SHOP_PROBE_JS);
    signal.throwIfAborted();
    if (shop?.status === "closed") return { status: "error", runId, message: "\u8BF7\u9009\u62E9\u5E97\u94FA" };
    if (shop?.status !== "ready" || scopeKey(shop.scope) !== selection) {
      return { status: "error", runId, message: "\u5F53\u524D\u5E97\u94FA\u4F5C\u54C1\u5DF2\u53D8\u5316\u6216\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u786E\u8BA4\u540E\u518D\u4E0B\u8F7D\u3002" };
    }
    const selectedVideo2 = singleVideo ? shop.videos.find((video) => video.contentId === contentId) : void 0;
    if (singleVideo && !selectedVideo2) return { status: "error", runId, message: "\u8BF7\u9009\u62E9\u5F53\u524D\u5E97\u94FA\u7684\u89C6\u9891\u3002" };
    const checkSelection = async () => {
      signal.throwIfAborted();
      const current = await (0, import_plugins8.evalPage)(QIANNIU_SHOP_GUARD_JS);
      if (current?.status !== "ready" || current.scope !== shop.scope) controller.abort();
      signal.throwIfAborted();
    };
    const watch = async () => {
      try {
        await checkSelection();
      } catch {
        controller.abort();
      }
      if (!signal.aborted) timer = setTimeout(() => {
        void watch();
      }, 500);
    };
    timer = setTimeout(() => {
      void watch();
    }, 500);
    if (selectedVideo2) {
      await checkSelection();
      const result = await saveQianniuListVideo(selectedVideo2, signal);
      signal.throwIfAborted();
      if (!result.ok || !result.saved.length) {
        return { status: "error", runId, message: "\u89C6\u9891\u4E0B\u8F7D\u672A\u6210\u529F\uFF0C\u8BF7\u91CD\u8BD5\u3002" };
      }
      return {
        status: "done",
        runId,
        progress: 100,
        count: 1,
        message: "\u89C6\u9891\u5DF2\u4FDD\u5B58\u3002",
        outputFiles: result.saved.map((file) => file.path),
        fileIds: result.saved.map((file) => file.fileId),
        dataDir: result.dataDir
      };
    }
    const rows = [];
    let available = 0;
    let waitAfterTransfer = false;
    for (const [index, video] of shop.videos.entries()) {
      if (waitAfterTransfer) await (0, import_promises.setTimeout)(2e3 + Math.random() * 1e3, void 0, { signal });
      await checkSelection();
      (0, import_plugins8.updateActionStatus)({
        phase: "running",
        itemId: videoResourceId(context.resourceId, video.contentId),
        progress: INITIAL_PROGRESS + Math.floor(index / shop.videos.length * 82),
        message: `\u6B63\u5728\u5904\u7406\u7B2C ${index + 1}/${shop.videos.length} \u4E2A\u89C6\u9891`
      });
      let path = "";
      try {
        const result = await saveQianniuListVideo(video, signal);
        if (result.ok) path = result.saved[0]?.path ?? "";
        waitAfterTransfer = Boolean(video.videoUrl) && !result.reused;
      } catch {
        import_plugins8.logger.warn("qianniu shop video save failed", { contentId: video.contentId });
        waitAfterTransfer = Boolean(video.videoUrl);
      }
      signal.throwIfAborted();
      if (path) available++;
      rows.push({
        sequence: index + 1,
        contentId: video.contentId,
        title: video.title,
        duration: video.duration,
        fileName: path.split(/[\\/]/).at(-1) ?? "",
        path
      });
    }
    await checkSelection();
    (0, import_plugins8.updateActionStatus)({ phase: "running", progress: 95, message: "\u6B63\u5728\u751F\u6210\u5E97\u94FA\u89C6\u9891\u6E05\u5355" });
    const shopName = safeTitle(shop.shopName, 150, 100) || "\u5E97\u94FA";
    const saved = await (0, import_plugins8.saveCSV)({
      path: `\u5343\u725B/\u5185\u5BB9\u7075\u611F/\u70ED\u95E8\u5E97\u94FA/${shopName}`,
      signal,
      tables: [{ fileName: `${shopName}_\u5E97\u94FA\u89C6\u9891\u6E05\u5355.csv`, columns: [...columns], rows }],
      resourceCacheMetadata: { count: available, collectedCount: rows.length }
    });
    signal.throwIfAborted();
    if (!saved.ok || !saved.saved.length) throw new Error("shop video CSV was not saved");
    return {
      status: "done",
      runId,
      progress: 100,
      count: available,
      collectedCount: rows.length,
      outputFiles: saved.saved.map((file) => file.path),
      fileIds: saved.saved.map((file) => file.fileId),
      dataDir: saved.dataDir,
      message: `\u5E97\u94FA\u89C6\u9891\u6E05\u5355\u5DF2\u4FDD\u5B58\uFF0C\u53EF\u67E5\u770B ${available} \u4E2A\u89C6\u9891\u3002`
    };
  } catch {
    return signal.aborted ? { status: "error", runId, errorCode: "ACTION_CANCELLED", message: stoppedMessage } : { status: "error", runId, message: singleVideo ? "\u89C6\u9891\u4E0B\u8F7D\u672A\u6210\u529F\uFF0C\u8BF7\u91CD\u8BD5\u3002" : "\u5E97\u94FA\u89C6\u9891\u5BFC\u51FA\u672A\u5B8C\u6210\uFF0C\u5DF2\u4FDD\u5B58\u7684\u89C6\u9891\u4F1A\u4FDD\u7559\uFF0C\u8BF7\u91CD\u8BD5\u3002" };
  } finally {
    controller.abort();
    clearTimeout(timer);
    if (active3.get(context.tabId) === controller) active3.delete(context.tabId);
  }
};

// packages/tx/qianniu/content-inspiration/page.ts
var QIANNIU_INSPIRATION_DETAIL_OBSERVATION = {
  id: "qianniu-inspiration-detail-state",
  mode: "poll",
  lifecycle: "page",
  intervalMs: 650,
  runImmediately: true
};
async function readPage(context) {
  if (!matchQianniuContentInspirationPage(context)) return null;
  const detail = await context.eval(QIANNIU_INSPIRATION_DETAIL_PROBE_JS).catch(() => null);
  if (detail?.status === "closed" && isQianniuContentInspirationListUrl(context.url)) {
    const list = await context.eval(QIANNIU_LIST_PROBE_JS).catch(() => null);
    return buildQianniuListResult(context, list?.boards ? list : { status: "unavailable", boards: [] });
  }
  if (detail?.status === "closed" && isQianniuContentInspirationShopUrl(context.url)) {
    const shop = await context.eval(QIANNIU_SHOP_PROBE_JS).catch(() => null);
    return buildQianniuShopVideosResult(context, shop ?? { status: "unavailable" });
  }
  return buildQianniuInspirationResult(context, detail ?? { status: "unavailable" });
}
var qianniuContentInspirationPage = {
  id: "builtin:qianniu-content-inspiration",
  match: matchQianniuContentInspirationPage,
  actions: {
    ...Object.fromEntries([...Object.values(QIANNIU_DOWNLOADS), QIANNIU_CANCEL_COMMENTS].map((key) => [key, runQianniuDownload])),
    ...Object.fromEntries(Object.values(QIANNIU_LIST_ACTIONS).map((key) => [key, runQianniuListDownload])),
    ...Object.fromEntries(Object.values(QIANNIU_SHOP_ACTIONS).map((key) => [key, runQianniuShopVideos]))
  },
  observations(context) {
    return matchQianniuContentInspirationPage(context) ? [QIANNIU_INSPIRATION_DETAIL_OBSERVATION] : [];
  },
  extract: readPage,
  async observe(context) {
    if (context.event.mode !== "poll") return null;
    return readPage(context);
  }
};

// packages/tx/qianniu/evaluation-management/page.ts
var import_node_buffer2 = require("node:buffer");

// packages/tx/qianniu/evaluation-management/model.ts
var import_node_crypto2 = require("node:crypto");
var PAGE_PATH = "/home.htm/voc-tmall/evaluation/evaluationManagement";
var API = "mtop.com.taobao.voc.api.service.data.query";
var RESOURCE = "qianniu-evaluation-details";
var ACTION = "qianniu.evaluation.export";
var CANCEL = "qianniu.evaluation.cancel";
var TITLE2 = "\u5546\u54C1\u8BC4\u4EF7\u660E\u7EC6";
function isEvaluationUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === "https:" && u.hostname === "myseller.taobao.com" && u.pathname === PAGE_PATH;
  } catch {
    return false;
  }
}
function object(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function canonical(value) {
  const normalize = (input) => Array.isArray(input) ? input.map(normalize) : object(input) ? Object.fromEntries(Object.entries(input).filter(([, v]) => v !== void 0).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, normalize(v)])) : input;
  return JSON.stringify(normalize(value));
}
function filters(query) {
  return Object.fromEntries(Object.entries(query).filter(([key]) => !["pageNum", "pageSize"].includes(key)));
}
function scope(snapshot3) {
  return (0, import_node_crypto2.createHash)("sha256").update(canonical([snapshot3.shopId, filters(snapshot3.query ?? {})])).digest("hex");
}
function identity(snapshot3) {
  return { targetKey: `qianniu:evaluation:${snapshot3.shopId}`, resourceKind: "qianniu.evaluation.csv", sourceIdentity: scope(snapshot3), cacheDateBucket: false };
}
function identifier(value) {
  if (typeof value === "number" && !Number.isSafeInteger(value)) throw Error("UNSAFE_IDENTIFIER");
  if (!["number", "string"].includes(typeof value) || String(value).trim() === "") throw Error("INVALID_IDENTIFIER");
  return String(value);
}
function validatePage(value) {
  const p = object(value), pagination = object(p?.pagination);
  if (!p || !["main", "append"].includes(String(p.feedType)) || !pagination || !Array.isArray(p.data)) throw Error("INVALID_PAGE");
  const { current, pageSize, total } = pagination;
  if (!Number.isSafeInteger(current) || Number(current) < 1 || ![10, 20].includes(Number(pageSize)) || !Number.isSafeInteger(total) || Number(total) < 0) throw Error("INVALID_PAGINATION");
  if (Number(current) > Math.max(1, Math.ceil(Number(total) / Number(pageSize)))) throw Error("INVALID_PAGINATION");
  if (p.data.length !== Math.min(Number(pageSize), Math.max(0, Number(total) - (Number(current) - 1) * Number(pageSize)))) throw Error("INCOMPLETE_PAGE");
  const seen = /* @__PURE__ */ new Set();
  for (const value2 of p.data) {
    const row2 = object(value2), product = object(row2?.product);
    if (!row2 || !product || !Array.isArray(row2.evaluation) || typeof row2.mainFeedId !== "string" || typeof row2.tradeId !== "string") throw Error("INVALID_RECORD");
    const id = identifier(row2.mainFeedId);
    if (seen.has(id)) throw Error("DUPLICATE_RECORD");
    seen.add(id);
    identifier(row2.tradeId);
    identifier(product.id);
    if (product.skuId != null && product.skuId !== "") identifier(product.skuId);
    const types = /* @__PURE__ */ new Set();
    for (const value3 of row2.evaluation) {
      const e = object(value3);
      if (!e || !["main", "append"].includes(String(e.type)) || types.has(String(e.type))) throw Error("INVALID_EVALUATION");
      identifier(e.feedId);
      types.add(String(e.type));
      for (const field of ["hasExplain", "hasFeedback", "hasComplaint", "hasIgnore"]) {
        if (e[field] != null && typeof e[field] !== "boolean") throw Error("INVALID_STATUS");
      }
    }
    if (!types.has(String(p.feedType))) throw Error("MISSING_EVALUATION");
  }
}
function validateSnapshot(s) {
  if (!s || !isEvaluationUrl(s.url) || !s.shopId || !s.shopName || !s.documentKey || !object(s.query)) throw Error("PAGE_UNAVAILABLE");
  if (s.status === "loading") throw Error("PAGE_LOADING");
  if (!["ready", "empty"].includes(s.status)) throw Error("PAGE_UNAVAILABLE");
  const range = object(s.query?.timeRange)?.range;
  if (!Array.isArray(range) || range.length !== 2 || range.some((v) => typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) || range[0] > range[1]) throw Error("INVALID_FILTERS");
  if (!Array.isArray(s.query?.contentFilter) || !Array.isArray(s.query?.tags)) throw Error("INVALID_FILTERS");
  validatePage(s.page);
  if (s.page.feedType !== s.query?.feedType) throw Error("FILTER_MISMATCH");
  if (s.status === "empty" !== (s.page.pagination.total === 0)) throw Error("INVALID_PAGE");
}
function assertScope(initial, current) {
  validateSnapshot(current);
  if (initial.documentKey !== current.documentKey || scope(initial) !== scope(current)) throw Error("CONDITIONS_CHANGED");
  if (initial.page?.pagination.total !== current.page?.pagination.total) throw Error("TOTAL_CHANGED");
}
function typeLabel(s) {
  return s.query?.feedType === "append" ? "\u8FFD\u8BC4" : "\u4E3B\u8BC4";
}
function filterLines(s) {
  const q = s.query ?? {}, range = object(q.timeRange)?.range;
  const lines = [`\u8BC4\u4EF7\u7C7B\u578B\uFF1A${typeLabel(s)}`];
  if (Array.isArray(range)) lines.push(`\u8BC4\u4EF7\u65F6\u95F4\uFF1A${range.join(" \u81F3 ")}`);
  const enums = {
    sentiment: { positive: "\u6B63\u9762", negative: "\u8D1F\u9762" },
    explainType: { explained: "\u5DF2\u89E3\u91CA", unexplained: "\u672A\u89E3\u91CA" },
    ignoreType: { ignored: "\u5DF2\u5FFD\u7565", notignored: "\u672A\u5FFD\u7565" }
  };
  for (const [key, label] of [["search", "\u641C\u7D22"], ["productId", "\u5546\u54C1ID"], ["replyNick", "\u56DE\u8BC4\u8005\u6635\u79F0"]]) if (q[key]) lines.push(`${label}\uFF1A${String(q[key])}`);
  for (const [key, label] of [["sentiment", "\u60C5\u611F\u5206\u7C7B"], ["explainType", "\u89E3\u91CA\u7C7B\u578B"], ["ignoreType", "\u5FFD\u7565\u7C7B\u578B"]]) if (enums[key][String(q[key])]) lines.push(`${label}\uFF1A${enums[key][String(q[key])]}`);
  if (q.category != null && String(q.category) !== "0") lines.push(`\u5546\u54C1\u7C7B\u76EE\uFF1A${s.labels.category || "\u5DF2\u9009\u7C7B\u76EE"}`);
  const content = { hasContent: "\u6709\u5185\u5BB9", hasPic: "\u6709\u56FE\u8BC4\u4EF7", hasVideo: "\u89C6\u9891\u8BC4\u4EF7", favorite: "\u5173\u6CE8\u5546\u54C1\u8BC4\u4EF7", topEvaluation: "\u624B\u6DD8TOP\u8BC4\u4EF7" };
  if (Array.isArray(q.contentFilter) && q.contentFilter.length) lines.push(`\u5185\u5BB9\u6761\u4EF6\uFF1A${q.contentFilter.map((v) => content[String(v)] ?? "\u5176\u4ED6\u5DF2\u9009\u6761\u4EF6").join("\u3001")}`);
  if (Array.isArray(q.tags) && q.tags.length) lines.push(`\u8BC4\u4EF7\u6807\u7B7E\uFF1A${s.labels.tags.join("\u3001") || "\u5DF2\u9009\u6807\u7B7E"}`);
  if (s.labels.collection) lines.push(`\u5FEB\u6377\u7B5B\u9009\uFF1A${s.labels.collection}`);
  if (q.sort === "asc" || q.sort === "desc") lines.push(`\u6392\u5E8F\uFF1A${q.sort === "asc" ? "\u65F6\u95F4\u7531\u8FDC\u53CA\u8FD1" : "\u65F6\u95F4\u7531\u8FD1\u53CA\u8FDC"}`);
  return lines;
}

// packages/tx/qianniu/evaluation-management/probe.ts
var READ_PAGE = String.raw`function () {
  const clean = v => v == null ? '' : String(v).trim();
  const ownText = node => node ? [...node.childNodes].filter(n => n.nodeType === 3).map(n => clean(n.textContent)).filter(Boolean).join(' ') : '';
  const result = {url: location.href, documentKey: String(performance.timeOrigin), shopId: clean(window._g_config_ && window._g_config_.mainAcctId), shopName: ownText(document.querySelector('[class*="shopName"]')), query: null, labels: {category:'',tags:[],collection:''}, status:'unavailable', page:null};
  const root = document.querySelector('.evaluation-management-container');
  if (!root) return result;
  let fiber = root[Object.keys(root).find(k => k.startsWith('__reactFiber$'))];
  if (!fiber) return result;
  while (fiber.return) fiber = fiber.return;
  const current = fiber.stateNode && fiber.stateNode.current;
  if (!current) return result;
  const stack = [current];
  let table = null;
  for (let n=0;stack.length && n<40000;n++) {
    const f=stack.pop(), p=f.memoizedProps;
    if (p && typeof p.searchList === 'function' && p.dataSource && Array.isArray(p.dataSource.data) && p.dataSource.pagination) {table=f;break;}
    if(f.sibling) stack.push(f.sibling);
    if(f.child) stack.push(f.child);
  }
  if (!table) {result.status='loading';return result;}
  for (let f=table;f;f=f.return) {
    for (let h=f.memoizedState, n=0;h && typeof h==='object' && n<100;h=h.next,n++) {
      const v=h.memoizedState;
      if(v && typeof v==='object' && v.timeRange && Array.isArray(v.contentFilter) && ['main','append'].includes(v.feedType)) result.query=JSON.parse(JSON.stringify(v));
    }
  }
  const d=table.memoizedProps.dataSource;
  result.page={feedType:d.feedType,pagination:d.pagination,data:d.data.map(r=>({mainFeedId:r.mainFeedId,tradeId:r.tradeId,buyerNick:r.buyerNick,tags:r.tags,product:r.product,evaluation:r.evaluation.map(e=>({type:e.type,feedId:e.feedId,content:e.content,createTime:e.createTime,evaluationTags:e.evaluationTags,imgList:e.imgList,picList:e.picList,hasExplain:e.hasExplain,hasFeedback:e.hasFeedback,hasComplaint:e.hasComplaint,hasIgnore:e.hasIgnore}))}))};
  const panel=root.querySelector('.top-filter-container');
  result.labels.category=clean(panel && panel.querySelector('.vg-content-category')?.innerText);
  result.labels.tags=[...(panel?.querySelectorAll('.vg-content-tags .ant-tag-checkable-checked')||[])].map(e=>clean(e.innerText).replace(/\(\d+\)$/,''));
  result.labels.collection=clean(root.querySelector('.scene-bar .scene-item.checked-item')?.innerText).replace(/\(\d+\)$/,'');
  result.status=root.querySelector('.table-container .ant-table')?'ready':root.querySelector('.evaluation-list-container .empty-container')?'empty':'loading';
  if (root.querySelector('.evaluation-list-container .ant-spin-spinning')) result.status='loading';
  return result;
}`;
var PROBE = `(${READ_PAGE})()`;
function requestScript(snapshot3, pageNum, pageSize) {
  const expected = { shopId: snapshot3.shopId, documentKey: snapshot3.documentKey, filters: canonical(filters(snapshot3.query)), total: snapshot3.page.pagination.total };
  return String.raw`(async()=>{
    const read=${READ_PAGE}, expected=${JSON.stringify(expected)};
    const normalize=v=>Array.isArray(v)?v.map(normalize):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([,x])=>x!==undefined).sort(([a],[b])=>a.localeCompare(b)).map(([k,x])=>[k,normalize(x)])):v;
    const before=read();
    const query=Object.fromEntries(Object.entries(before.query||{}).filter(([k])=>!['pageNum','pageSize'].includes(k)));
    if(location.protocol!=='https:'||location.hostname!=='myseller.taobao.com'||location.pathname!==${JSON.stringify(PAGE_PATH)}||before.shopId!==expected.shopId||before.documentKey!==expected.documentKey||!['ready','empty'].includes(before.status)||JSON.stringify(normalize(query))!==expected.filters||before.page?.pagination.total!==expected.total) return {error:'CONDITIONS_CHANGED'};
    const runtime=window.lib&&window.lib.mtop;
    if(typeof runtime?.request!=='function') return {error:'RUNTIME_UNAVAILABLE'};
    try {
      const response=await runtime.request({api:${JSON.stringify(API)},v:'1.0',data:{componentId:'feedSearch',params:JSON.stringify({...query,pageNum:${pageNum},pageSize:${pageSize}})},dataType:'originaljsonp',jsonpIncPrefix:'servicedata',timeout:45000});
      if(!Array.isArray(response?.ret)||!response.ret.some(v=>String(v).startsWith('SUCCESS::'))) return {error:'QUERY_FAILED',ret:response?.ret};
      const d=response.data?.dataSource;
      return {data:d};
    }catch(error){return {error:'QUERY_FAILED',ret:error?.ret};}
  })()`;
}

// packages/tx/qianniu/evaluation-management/actions.ts
var import_plugins9 = require("@dabi/plugins");

// packages/tx/qianniu/evaluation-management/collector.ts
var QUERY_INTERVAL_MIN_MS = 1e3;
var QUERY_INTERVAL_MAX_MS = 1600;
async function collectReviews(initial, io) {
  validateSnapshot(initial);
  const first = initial.page, { total, pageSize } = first.pagination;
  if (!total) throw Error("NO_DATA");
  const pages = Math.ceil(total / pageSize), rows = [], seen = /* @__PURE__ */ new Set();
  const check = async () => {
    io.check();
    const current = await io.read();
    io.check();
    assertScope(initial, current);
    if (canonical(current.page) !== canonical(initial.page)) throw Error("PAGE_CHANGED");
  };
  for (let pageNum = 1; pageNum <= pages; pageNum++) {
    await check();
    let page = first;
    if (pageNum !== first.pagination.current) {
      const interval = QUERY_INTERVAL_MIN_MS + Math.floor(Math.random() * (QUERY_INTERVAL_MAX_MS - QUERY_INTERVAL_MIN_MS + 1));
      await io.wait(interval);
      await check();
      page = await io.request(pageNum, pageSize);
      io.check();
      await check();
    }
    validatePage(page);
    if (page.feedType !== first.feedType || page.pagination.current !== pageNum || page.pagination.pageSize !== pageSize || page.pagination.total !== total) throw Error("PAGINATION_CHANGED");
    for (const row2 of page.data) {
      if (seen.has(row2.mainFeedId)) throw Error("DUPLICATE_RECORD");
      seen.add(row2.mainFeedId);
      rows.push(row2);
    }
    io.progress(rows.length, total, pageNum, pages);
  }
  await check();
  if (rows.length !== total) throw Error("INCOMPLETE_RESULT");
  return rows;
}

// packages/tx/qianniu/evaluation-management/csv.ts
var BASE_COLUMNS = [
  ["order", "\u8BA2\u5355\u7F16\u53F7"],
  ["buyer", "\u4E70\u5BB6\u6635\u79F0"],
  ["productId", "\u5546\u54C1ID"],
  ["productName", "\u5546\u54C1\u540D\u79F0"],
  ["productUrl", "\u5546\u54C1\u94FE\u63A5"],
  ["productImage", "\u5546\u54C1\u56FE\u7247"],
  ["skuId", "SKU ID"],
  ["skuInfo", "\u5546\u54C1\u89C4\u683C"],
  ["tags", "\u8BB0\u5F55\u6807\u8BB0"]
];
var EVALUATION_COLUMNS = [
  ["id", "\u7F16\u53F7"],
  ["time", "\u65F6\u95F4"],
  ["content", "\u5185\u5BB9"],
  ["tags", "\u6807\u7B7E"],
  ["images", "\u56FE\u7247\u94FE\u63A5"],
  ["explained", "\u5DF2\u89E3\u91CA"],
  ["feedback", "\u5DF2\u53CD\u9988"],
  ["complaint", "\u5DF2\u6295\u8BC9"],
  ["ignored", "\u5DF2\u5FFD\u7565"]
];
function safeText(value) {
  const text2 = value == null ? "" : String(value);
  return /^[\s\u0000-\u001f]*[=+@-]/u.test(text2) ? `'${text2}` : text2;
}
function flag(value) {
  return value === true ? "\u662F" : value === false ? "\u5426" : "";
}
function urls(e) {
  const list = [...e.imgList ?? [], ...(e.picList ?? []).map((p) => p.url ?? "")];
  return [...new Set(list.filter((v) => typeof v === "string" && /^(?:https?:)?\/\//i.test(v)).map((v) => v.startsWith("//") ? `https:${v}` : v))].join("\n");
}
function evaluationCells(e, prefix) {
  if (!e) return Object.fromEntries(EVALUATION_COLUMNS.map(([key]) => [`${prefix}_${key}`, ""]));
  return {
    [`${prefix}_id`]: identifier(e.feedId),
    [`${prefix}_time`]: e.createTime ?? "",
    [`${prefix}_content`]: safeText(e.content),
    [`${prefix}_tags`]: safeText((e.evaluationTags ?? []).map((t) => t.text ?? "").filter(Boolean).join("\u3001")),
    [`${prefix}_images`]: urls(e),
    [`${prefix}_explained`]: flag(e.hasExplain),
    [`${prefix}_feedback`]: flag(e.hasFeedback),
    [`${prefix}_complaint`]: flag(e.hasComplaint),
    [`${prefix}_ignored`]: flag(e.hasIgnore)
  };
}
function reviewTable(snapshot3, reviews) {
  const columns2 = [
    ...BASE_COLUMNS.map(([key, header]) => ({ key, header, format: "text" })),
    ...["main", "append"].flatMap((type) => EVALUATION_COLUMNS.map(([key, label]) => ({ key: `${type}_${key}`, header: `${type === "main" ? "\u4E3B\u8BC4" : "\u8FFD\u8BC4"}${label}`, format: "text" })))
  ];
  const line = (cells) => Object.fromEntries(columns2.map((column, index) => [column.key, cells[index] ?? ""]));
  return {
    fileName: `${TITLE2}.csv`,
    // Match WXT exports: shared context first, then the detail header and rows.
    columns: columns2.map((column) => ({ ...column, header: "" })),
    rows: [
      line(["\u5E97\u94FA", safeText(snapshot3.shopName)]),
      line(["\u7B5B\u9009\u6761\u4EF6", safeText(filterLines(snapshot3).join("\uFF1B"))]),
      line([]),
      line(columns2.map((column) => column.header)),
      ...reviews.map((row2) => ({
        order: identifier(row2.tradeId),
        buyer: safeText(row2.buyerNick),
        productId: identifier(row2.product.id),
        productName: safeText(row2.product.name),
        productUrl: safeText(row2.product.url),
        productImage: safeText(row2.product.img),
        skuId: row2.product.skuId == null || row2.product.skuId === "" ? "" : identifier(row2.product.skuId),
        skuInfo: safeText(row2.product.skuInfo),
        tags: safeText((row2.tags ?? []).map((t) => t.label ?? "").filter(Boolean).join("\u3001")),
        ...evaluationCells(row2.evaluation.find((e) => e.type === "main"), "main"),
        ...evaluationCells(row2.evaluation.find((e) => e.type === "append"), "append")
      }))
    ]
  };
}
function exportDirectory(snapshot3) {
  const segment = (text2) => text2.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").replace(/^[.\s]+|[.\s]+$/g, "").slice(0, 100) || "\u5F53\u524D\u7B5B\u9009";
  const range = (snapshot3.query?.timeRange).range.join("_");
  return ["\u5343\u725B", segment(snapshot3.shopName), "\u8BC4\u4EF7\u7BA1\u7406", `${snapshot3.query?.feedType === "append" ? "\u8FFD\u8BC4" : "\u4E3B\u8BC4"}_${range}`].join("/");
}

// packages/tx/qianniu/evaluation-management/actions.ts
var active4 = /* @__PURE__ */ new Map();
function pause(ms, signal) {
  return new Promise((resolve, reject) => {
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
}
function businessError(code) {
  if (code === "ACTION_CANCELLED") return "\u5BFC\u51FA\u5DF2\u505C\u6B62\uFF0C\u672A\u4FDD\u5B58\u4E0D\u5B8C\u6574\u7684\u8BC4\u4EF7\u6587\u4EF6\u3002";
  if (["CONDITIONS_CHANGED", "PAGE_CHANGED", "TOTAL_CHANGED", "PAGINATION_CHANGED"].includes(code)) return "\u9875\u9762\u6761\u4EF6\u6216\u8BC4\u4EF7\u6570\u636E\u5DF2\u53D8\u5316\uFF0C\u8BF7\u786E\u8BA4\u5F53\u524D\u7ED3\u679C\u540E\u91CD\u65B0\u5BFC\u51FA\u3002";
  if (code === "NO_DATA") return "\u5F53\u524D\u7B5B\u9009\u6CA1\u6709\u8BC4\u4EF7\u8BB0\u5F55\u3002";
  if (code === "PAGE_LOADING") return "\u8BC4\u4EF7\u6B63\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u540E\u518D\u5BFC\u51FA\u3002";
  if (code === "LOGIN_REQUIRED") return "\u767B\u5F55\u72B6\u6001\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u5343\u725B\u540E\u518D\u5BFC\u51FA\u3002";
  if (code === "VERIFICATION_REQUIRED") return "\u8BF7\u5148\u5728\u5343\u725B\u9875\u9762\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1\uFF0C\u518D\u624B\u52A8\u5BFC\u51FA\u3002";
  if (code === "SAVE_FAILED") return "\u6587\u4EF6\u672A\u80FD\u4FDD\u5B58\uFF0C\u8BF7\u68C0\u67E5\u4E0B\u8F7D\u76EE\u5F55\u540E\u91CD\u8BD5\u3002";
  return "\u672A\u80FD\u5B8C\u6574\u8BFB\u53D6\u5546\u54C1\u8BC4\u4EF7\uFF0C\u5DF2\u505C\u6B62\u5BFC\u51FA\u3002\u8BF7\u786E\u8BA4\u9875\u9762\u6B63\u5E38\u663E\u793A\u540E\u518D\u624B\u52A8\u91CD\u8BD5\u3002";
}
function responseFailure(value) {
  const text2 = Array.isArray(value) ? value.join(" ") : "";
  if (/TOKEN|SESSION|LOGIN/i.test(text2)) return "LOGIN_REQUIRED";
  if (/RGV|CAPTCHA|VALIDATE|TRAFFIC|FLOOD|LIMIT/i.test(text2)) return "VERIFICATION_REQUIRED";
  return "QUERY_FAILED";
}
var runAction = async (context) => {
  const runId = `qianniu-evaluation-${Date.now()}`;
  if (context.capability === CANCEL) {
    active4.get(context.tabId)?.abort();
    return { status: "done", runId, message: "\u5DF2\u505C\u6B62\u5BFC\u51FA\u3002" };
  }
  if (active4.has(context.tabId)) return { status: "error", runId, message: "\u6B63\u5728\u6574\u7406\u5546\u54C1\u8BC4\u4EF7\uFF0C\u8BF7\u7A0D\u5019\u3002" };
  const controller = new AbortController(), { signal } = controller;
  active4.set(context.tabId, controller);
  const check = () => {
    if (signal.aborted) throw Error("ACTION_CANCELLED");
  };
  try {
    if (context.capability !== ACTION || !isEvaluationUrl(context.url)) throw Error("INVALID_ACTION");
    (0, import_plugins9.updateActionStatus)({ phase: "running", progress: 8, message: "\u6B63\u5728\u51C6\u5907\u5546\u54C1\u8BC4\u4EF7\u660E\u7EC6" });
    const read3 = async () => {
      check();
      const s = await import_plugins9.browser.eval(PROBE);
      check();
      return s;
    };
    const initial = await read3();
    validateSnapshot(initial);
    if (object(context.payload)?.scopeKey !== scope(initial)) throw Error("CONDITIONS_CHANGED");
    if (!initial.page.pagination.total) throw Error("NO_DATA");
    const key = identity(initial), cached = import_plugins9.resourceCache.get(key);
    let files = cached.phase === "ready" && cached.fileId && cached.outputPath && cached.metadata?.complete === true ? [{ path: cached.outputPath, fileId: cached.fileId }] : [];
    if (!files.length) {
      const rows = await collectReviews(initial, {
        read: read3,
        check,
        wait: (ms) => pause(ms, signal),
        request: async (pageNum, pageSize) => {
          check();
          const response = object(await import_plugins9.browser.eval(requestScript(initial, pageNum, pageSize), { timeoutMs: 5e4 }));
          check();
          if (response?.error) throw Error(response.error === "QUERY_FAILED" ? responseFailure(response.ret) : String(response.error));
          return response?.data;
        },
        progress: (count, total, completedPages, totalPages) => (0, import_plugins9.updateActionStatus)({ phase: "running", progress: 8 + Math.floor(count / total * 80), message: `\u5DF2\u83B7\u53D6 ${completedPages}/${totalPages} \u9875\u5546\u54C1\u8BC4\u4EF7` })
      });
      assertScope(initial, await read3());
      check();
      const table = reviewTable(initial, rows);
      (0, import_plugins9.updateActionStatus)({ phase: "running", progress: 94, message: "\u6B63\u5728\u4FDD\u5B58\u5546\u54C1\u8BC4\u4EF7\u660E\u7EC6" });
      const saved = await import_plugins9.resourceCache.run(key, () => (0, import_plugins9.saveCSV)({ path: exportDirectory(initial), tables: [table], resourceCacheMetadata: {
        complete: true,
        records: rows.length,
        binding: { shopId: initial.shopId, filters: filters(initial.query), period: object(initial.query.timeRange)?.range }
      } }));
      if (!saved.ok || saved.saved.length !== 1 || !saved.saved[0].fileId) throw Error("SAVE_FAILED");
      files = saved.saved;
    } else {
      assertScope(initial, await read3());
      check();
    }
    check();
    return { status: "done", runId, progress: 100, count: 1, collectedCount: initial.page.pagination.total, outputFiles: files.map((f) => f.path), fileIds: files.map((f) => f.fileId), message: `${TITLE2}\u5DF2\u4FDD\u5B58\uFF0C\u5171 ${initial.page.pagination.total} \u6761\u3002` };
  } catch (error) {
    const code = signal.aborted ? "ACTION_CANCELLED" : error instanceof Error ? error.message : "UNKNOWN_ERROR";
    import_plugins9.logger.warn("qianniu evaluation export stopped", { code });
    return { status: "error", runId, errorCode: code, message: businessError(code) };
  } finally {
    if (active4.get(context.tabId) === controller) active4.delete(context.tabId);
  }
};

// packages/tx/qianniu/evaluation-management/viewmodel.ts
function buildViewModel(s) {
  const scopeKey2 = scope(s), conversation = `qianniu:evaluation:${s.shopId}:${scopeKey2}`;
  const count = s.page?.pagination.total ?? 0, ready = s.status === "ready" && count > 0;
  const cache = identity(s);
  const resource = {
    id: RESOURCE,
    title: TITLE2,
    type: "data-table",
    previewable: true,
    referenceToken: `@${TITLE2}`,
    actions: [{
      id: "export-evaluation-details",
      type: "export",
      label: "\u5BFC\u51FA CSV",
      capability: ACTION,
      payload: { scopeKey: scopeKey2 },
      defaultState: ready ? "ready" : "disabled",
      metadata: {
        cacheResourceKind: cache.resourceKind,
        cacheSourceIdentity: cache.sourceIdentity,
        cacheDateBucket: cache.cacheDateBucket,
        cacheLabel: `${s.shopName} ${TITLE2}`,
        initialProgress: 8,
        runningLabel: "\u5BFC\u51FA\u4E2D",
        runningMessage: "\u6B63\u5728\u6574\u7406\u5F53\u524D\u7B5B\u9009\u7684\u5546\u54C1\u8BC4\u4EF7",
        doneLabel: "\u9884\u89C8",
        doneTooltip: "\u5546\u54C1\u8BC4\u4EF7\u660E\u7EC6\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8",
        blockInteraction: false,
        cancelOnDeactivate: true,
        cancelCapability: CANCEL,
        cancelActionId: "cancel-evaluation-export",
        silentCancelErrorCodes: "ACTION_CANCELLED"
      }
    }],
    metadata: { cardActionId: "export-evaluation-details", doneAction: "preview", count }
  };
  const status = s.status === "loading" ? "\u8BC4\u4EF7\u6B63\u5728\u52A0\u8F7D\uFF0C\u8BF7\u7A0D\u5019\u3002" : s.status === "unavailable" ? "\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\u5546\u54C1\u8BC4\u4EF7\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u6B63\u5E38\u663E\u793A\u540E\u518D\u64CD\u4F5C\u3002" : s.status === "empty" ? "\u5F53\u524D\u7B5B\u9009\u6CA1\u6709\u8BC4\u4EF7\u8BB0\u5F55\u3002" : `\u5F53\u524D\u7B5B\u9009\u5171 ${count} \u6761\u8BC4\u4EF7\uFF0C\u53EF\u5BFC\u51FA\u5168\u90E8\u8BB0\u5F55\u3002`;
  const sections = [];
  if (count > 0) sections.push({ kind: "resources", id: "evaluation-resources", title: "\u8D44\u6E90/\u6570\u636E", resourceIds: [RESOURCE] });
  const rules = "\u5148\u8BFB\u53D6\u6587\u4EF6\u5F00\u5934\u7684\u5E97\u94FA\u548C\u7B5B\u9009\u6761\u4EF6\uFF0C\u518D\u5206\u6790\u4E0B\u65B9\u660E\u7EC6\u8868\uFF1B\u516C\u5171\u4FE1\u606F\u3001\u7A7A\u884C\u548C\u8868\u5934\u4E0D\u8BA1\u4E3A\u8BC4\u4EF7\u3002\u4EC5\u6839\u636E\u5F53\u524D\u7B5B\u9009\u7684\u8BC4\u4EF7\u7ED9\u51FA\u7ED3\u8BBA\uFF0C\u4E0D\u80FD\u63A8\u65AD\u5168\u5E97\u8868\u73B0\u3002\u660E\u7EC6\u8868\u6BCF\u884C\u662F\u540C\u4E00\u6761\u8BB0\u5F55\uFF0C\u4E3B\u8BC4\u548C\u8FFD\u8BC4\u4E0D\u80FD\u91CD\u590D\u8BA1\u6570\uFF1B\u5206\u6790\u5F53\u524D\u6240\u9009\u8BC4\u4EF7\u7C7B\u578B\uFF0C\u53E6\u4E00\u6BB5\u53EA\u4F5C\u4E0A\u4E0B\u6587\u3002\u4FDD\u7559\u5546\u54C1ID\u3001\u89C4\u683C\u3001\u8BC4\u4EF7\u65E5\u671F\u548C\u539F\u8BDD\u4F9D\u636E\u3002\u533A\u5206\u5546\u54C1\u95EE\u9898\u3001\u670D\u52A1\u95EE\u9898\u548C\u4E2A\u4EBA\u504F\u597D\uFF1B\u5904\u7406\u72B6\u6001\u4E0D\u4EE3\u8868\u95EE\u9898\u5DF2\u89E3\u51B3\u3002\u4E0D\u8981\u7F16\u9020\u5546\u5BB6\u56DE\u590D\u3001\u552E\u540E\u7ED3\u679C\u6216\u89C6\u9891\u5185\u5BB9\u3002";
  return {
    schemaVersion: 1,
    site: "taobao",
    platform: "taobao-family",
    module: "qianniu.evaluation-management",
    pageType: "seller-admin",
    identity: { key: conversation, stableKey: conversation, displayKey: s.shopName, sourceUrl: s.url, entityType: "seller", entityId: s.shopId },
    scope: { entityKey: conversation, datasetKey: conversation, pageKey: "evaluation-management", cacheKey: cache.targetKey },
    refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    interaction: { composerEnabled: ready, ...!ready ? { composerDisabledReason: status } : {} },
    resources: count > 0 ? [resource] : [],
    card: { title: "\u8BC4\u4EF7\u6D1E\u5BDF > \u8BC4\u4EF7\u7BA1\u7406", info: { shop: { name: s.shopName } }, sections },
    message: `\u5E97\u94FA\u300C${s.shopName}\u300D\u7684\u5F53\u524D\u8BC4\u4EF7\u8303\u56F4\uFF1A

${filterLines(s).map((line) => `- ${line}`).join("\n")}

${ready ? `\u5171 ${count} \u6761\uFF0C\u53EF\u7528 @${TITLE2} \u5206\u6790\u4E70\u5BB6\u53CD\u9988\u3002` : status}`,
    references: ready ? [{ token: `@${TITLE2}`, label: TITLE2, resourceId: RESOURCE, description: "\u5F53\u524D\u7B5B\u9009\u7684\u5168\u90E8\u5546\u54C1\u8BC4\u4EF7\uFF0C\u4E3B\u8BC4\u548C\u8FFD\u8BC4\u5206\u5217", onPrepareError: "stop" }] : [],
    suggestions: ready ? [
      { id: "evaluation-products", label: "\u5206\u6790\u5546\u54C1\u8BC4\u4EF7", prompt: [
        `@${TITLE2} \u8BF7\u5148\u5206\u6790\u5F53\u524D\u6570\u636E\u5468\u671F\u5185\u5168\u90E8\u8BC4\u4EF7\u7684\u6574\u4F53\u8868\u73B0\uFF0C\u518D\u5BF9\u6BD4\u5404\u5546\u54C1\uFF0C\u5E76\u91CD\u70B9\u62C6\u89E3\u8BC4\u4EF7\u8F83\u5DEE\u5546\u54C1\u7684\u95EE\u9898\u7EF4\u5EA6\u3002\u6309\u201C\u6574\u4F53\u6982\u51B5\u2192\u6574\u4F53\u7EF4\u5EA6\u7EDF\u8BA1\u2192\u5546\u54C1\u5BF9\u6BD4\u2192\u91CD\u70B9\u5546\u54C1\u4E0B\u94BB\u2192\u4F18\u5148\u884C\u52A8\u201D\u7EC4\u7EC7\u62A5\u544A\u3002`,
        "\u5148\u660E\u786E\u9644\u4EF6\u4E2D\u7684\u5E97\u94FA\u3001\u7B5B\u9009\u65E5\u671F\u3001\u8BC4\u4EF7\u7C7B\u578B\u548C\u5176\u4ED6\u7B5B\u9009\uFF1B\u7ED3\u8BBA\u4EC5\u4EE3\u8868\u8BE5\u8303\u56F4\uFF0C\u6CA1\u6709\u5176\u4ED6\u5468\u671F\u6570\u636E\u65F6\u4E0D\u505A\u73AF\u6BD4\u6216\u8D8B\u52BF\u63A8\u65AD\u3002\u82E5\u672C\u6B21\u53EA\u7B5B\u9009\u4E86\u8D1F\u9762\u3001\u6B63\u9762\u3001\u6709\u56FE\u6216\u5176\u4ED6\u5B50\u96C6\uFF0C\u8BF4\u660E\u6837\u672C\u504F\u5DEE\uFF0C\u4E0D\u80FD\u5C06\u5B50\u96C6\u5360\u6BD4\u5192\u5145\u5168\u90E8\u8BC4\u4EF7\u7684\u5DEE\u8BC4\u7387\u3002",
        "\u6309\u5546\u54C1ID\u5F52\u7EC4\uFF0C\u5546\u54C1\u540D\u79F0\u8F85\u52A9\u5C55\u793A\uFF0C\u9700\u8981\u65F6\u4E0B\u94BB\u89C4\u683C\u3002\u6839\u636E\u8BC4\u4EF7\u539F\u6587\u53CA\u6807\u7B7E\uFF0C\u5C06\u5F53\u524D\u6240\u9009\u7C7B\u578B\u7684\u8BC4\u4EF7\u5206\u4E3A\u6B63\u9762\u3001\u8D1F\u9762\u3001\u4E2D\u6027\u3001\u65E0\u6CD5\u5224\u65AD\uFF0C\u8BF4\u660E\u5206\u7C7B\u53E3\u5F84\uFF1B\u65E0\u5185\u5BB9\u3001\u53EA\u6709\u793C\u8C8C\u7528\u8BED\u6216\u8BC1\u636E\u4E0D\u8DB3\u65F6\u4E0D\u8981\u5F3A\u884C\u5F52\u4E3A\u597D\u8BC4\u3002\u540C\u4E00\u6761\u8BB0\u5F55\u53EA\u8BA1\u4E00\u6B21\uFF0C\u4E0D\u80FD\u628A\u4F5C\u4E3A\u4E0A\u4E0B\u6587\u7684\u53E6\u4E00\u6BB5\u8BC4\u4EF7\u91CD\u590D\u8BA1\u5165\u3002",
        "\u6574\u4F53\u6982\u51B5\uFF1A\u7EDF\u8BA1\u5F53\u524D\u5468\u671F\u8BC4\u4EF7\u603B\u91CF\u3001\u6D89\u53CA\u5546\u54C1\u6570\u3001\u6709\u6548\u8BC4\u4EF7\u91CF\u3001\u6B63\u9762/\u8D1F\u9762/\u4E2D\u6027/\u65E0\u6CD5\u5224\u65AD\u6570\u91CF\u53CA\u5360\u6BD4\uFF0C\u8BF4\u660E\u6BCF\u9879\u5360\u6BD4\u5206\u6BCD\u3002\u603B\u7ED3\u6574\u4F53\u6700\u53D7\u8BA4\u53EF\u7684\u7279\u70B9\u3001\u6700\u96C6\u4E2D\u95EE\u9898\u53CA\u5176\u5F71\u54CD\u8303\u56F4\uFF1B\u6574\u4F53\u6BD4\u4F8B\u6309\u8BC4\u4EF7\u6761\u6570\u6C47\u603B\u8BA1\u7B97\uFF0C\u4E0D\u80FD\u7B80\u5355\u5E73\u5747\u5404\u5546\u54C1\u6BD4\u4F8B\u3002",
        "\u6574\u4F53\u7EF4\u5EA6\u7EDF\u8BA1\uFF1A\u9488\u5BF9\u5168\u90E8\u8BC4\u4EF7\u5206\u522B\u7EDF\u8BA1\u6B63\u9762\u5356\u70B9\u4E0E\u8D1F\u9762\u95EE\u9898\uFF0C\u8F93\u51FA\u201C\u53CD\u9988\u65B9\u5411\u3001\u7EF4\u5EA6\u3001\u5177\u4F53\u53CD\u9988\u3001\u6D89\u53CA\u8BC4\u4EF7\u6761\u6570\u3001\u5360\u5BF9\u5E94\u65B9\u5411\u8BC4\u4EF7\u6BD4\u4F8B\u3001\u6D89\u53CA\u5546\u54C1\u6570\u3001\u96C6\u4E2D\u5546\u54C1\u3001\u4EE3\u8868\u539F\u8BDD\u201D\u3002\u5546\u54C1\u95EE\u9898\u4E0E\u5305\u88C5\u3001\u7269\u6D41\u3001\u670D\u52A1\u5206\u5F00\uFF1B\u65E2\u5173\u6CE8\u8DE8\u5546\u54C1\u7684\u5171\u6027\uFF0C\u4E5F\u6307\u51FA\u53EA\u96C6\u4E2D\u4E8E\u4E2A\u522B\u5546\u54C1\u7684\u60C5\u51B5\u3002\u4E0D\u80FD\u53EA\u5217\u5C11\u6570\u5DEE\u8BC4\u5546\u54C1\u4EE3\u66FF\u6574\u4F53\u5206\u6790\u3002",
        "\u8F93\u51FA\u5546\u54C1\u5BF9\u6BD4\u8868\uFF1A\u5546\u54C1ID\u3001\u5546\u54C1\u540D\u79F0\u3001\u6709\u6548\u8BC4\u4EF7\u91CF\u3001\u6B63\u9762\u6570\u91CF\u53CA\u5360\u6BD4\u3001\u8D1F\u9762\u6570\u91CF\u53CA\u5360\u6BD4\u3001\u4E2D\u6027/\u65E0\u6CD5\u5224\u65AD\u6570\u91CF\u3001\u4E3B\u8981\u4F18\u70B9\u3001\u4E3B\u8981\u95EE\u9898\u3001\u5224\u65AD\u3002\u8BF4\u660E\u5360\u6BD4\u5206\u6BCD\uFF1B\u7EFC\u5408\u6570\u91CF\u548C\u6BD4\u4F8B\u5224\u65AD\u54EA\u4E9B\u5546\u54C1\u53CD\u9988\u66F4\u597D\u3001\u54EA\u4E9B\u95EE\u9898\u66F4\u96C6\u4E2D\u3002\u6837\u672C\u5C11\u65F6\u6807\u6CE8\u6837\u672C\u4E0D\u8DB3\uFF0C\u4E0D\u7528\u4E00\u4E24\u6761\u8BC4\u4EF7\u63A8\u65AD\u6574\u4F53\u54C1\u8D28\uFF0C\u4E5F\u4E0D\u4F2A\u9020\u661F\u7EA7\u6216\u5B98\u65B9\u597D\u5DEE\u8BC4\u7B49\u7EA7\u3002",
        "\u5BF9\u8D1F\u9762\u53CD\u9988\u96C6\u4E2D\u7684\u5546\u54C1\u9010\u4E00\u7EDF\u8BA1\u95EE\u9898\u7EF4\u5EA6\u3002\u4ECE\u5B9E\u9645\u5185\u5BB9\u5F52\u7EB3\u8D28\u91CF/\u6750\u8D28\u3001\u8010\u7528\u6027\u3001\u5C3A\u5BF8/\u9002\u914D\u3001\u4F7F\u7528\u6548\u679C/\u64CD\u4F5C\u3001\u5916\u89C2\u3001\u63CF\u8FF0\u76F8\u7B26\u3001\u4EF7\u683C\u611F\u53D7\u3001\u5305\u88C5\u3001\u7269\u6D41\u3001\u5BA2\u670D\u7B49\u7EF4\u5EA6\uFF1B\u4EC5\u4FDD\u7559\u6709\u8BC1\u636E\u7684\u7EF4\u5EA6\uFF0C\u53EF\u6309\u53CD\u9988\u65B0\u589E\u5408\u7406\u5206\u7C7B\u3002\u5546\u54C1\u81EA\u8EAB\u95EE\u9898\u4E0E\u5305\u88C5\u3001\u7269\u6D41\u3001\u670D\u52A1\u95EE\u9898\u5206\u5F00\u3002",
        "\u8F93\u51FA\u8D1F\u9762\u7EF4\u5EA6\u8868\uFF1A\u5546\u54C1ID\u3001\u95EE\u9898\u7EF4\u5EA6\u3001\u5177\u4F53\u95EE\u9898\u3001\u6D89\u53CA\u8BC4\u4EF7\u6761\u6570\u3001\u5360\u8BE5\u5546\u54C1\u8D1F\u9762\u8BC4\u4EF7\u7684\u6BD4\u4F8B\u3001\u6D89\u53CA\u89C4\u683C\u3001\u8BC4\u4EF7\u65E5\u671F\u53CA\u539F\u8BDD\u8BC1\u636E\u3001\u4F18\u5148\u7EA7\u548C\u6539\u8FDB\u5EFA\u8BAE\u3002\u540C\u4E00\u8BC4\u4EF7\u540C\u4E00\u7EF4\u5EA6\u53EA\u8BA1\u4E00\u6B21\uFF1B\u5141\u8BB8\u8DE8\u7EF4\u5EA6\u8BA1\u6570\uFF0C\u8BF4\u660E\u7EF4\u5EA6\u5360\u6BD4\u4E4B\u548C\u53EF\u80FD\u8D85\u8FC7100%\u3002",
        "\u6700\u540E\u7ED3\u5408\u6574\u4F53\u548C\u5546\u54C1\u7ED3\u679C\uFF0C\u5217\u51FA\u53EF\u4FDD\u7559\u7684\u4F18\u52BF\u3001\u5171\u6027\u6539\u8FDB\u4E8B\u9879\u4E0E\u91CD\u70B9\u5546\u54C1\uFF1B\u6839\u636E\u89E3\u91CA\u3001\u53CD\u9988\u3001\u6295\u8BC9\u3001\u5FFD\u7565\u72B6\u6001\u6574\u7406\u9700\u4EBA\u5DE5\u6838\u5B9E\u7684\u5F85\u8DDF\u8FDB\u8BC4\u4EF7\u3002\u6539\u8FDB\u5EFA\u8BAE\u5FC5\u987B\u5BF9\u5E94\u524D\u6587\u8BC1\u636E\uFF1B\u6CA1\u6709\u8D1F\u9762\u53CD\u9988\u65F6\u5982\u5B9E\u8BF4\u660E\uFF0C\u4E0D\u751F\u6210\u865A\u6784\u95EE\u9898\u3002",
        rules
      ].join("\n"), requiredResources: [{ resourceId: RESOURCE, actionId: "export-evaluation-details" }] },
      { id: "evaluation-strengths", label: "\u603B\u7ED3\u597D\u8BC4\u5356\u70B9", prompt: `@${TITLE2} \u8BF7\u63D0\u70BC\u4E70\u5BB6\u660E\u786E\u8BA4\u53EF\u7684\u5546\u54C1\u7279\u70B9\uFF0C\u5217\u51FA\u5546\u54C1\u3001\u89C4\u683C\u3001\u8BC1\u636E\u548C\u53EF\u7528\u4E8E\u6539\u8FDB\u5546\u54C1\u4ECB\u7ECD\u7684\u5EFA\u8BAE\u3002${rules}`, requiredResources: [{ resourceId: RESOURCE, actionId: "export-evaluation-details" }] },
      { id: "evaluation-followup", label: "\u6574\u7406\u5F85\u5904\u7406\u8BC4\u4EF7", prompt: `@${TITLE2} \u8BF7\u7ED3\u5408\u8D1F\u9762\u53CD\u9988\u548C\u89E3\u91CA\u3001\u53CD\u9988\u3001\u6295\u8BC9\u3001\u5FFD\u7565\u72B6\u6001\uFF0C\u6574\u7406\u503C\u5F97\u4EBA\u5DE5\u8DDF\u8FDB\u7684\u8BC4\u4EF7\u53CA\u5EFA\u8BAE\uFF1B\u53EA\u63D0\u51FA\u5EFA\u8BAE\uFF0C\u4E0D\u6267\u884C\u56DE\u590D\u6216\u5176\u4ED6\u5904\u7406\u3002${rules}`, requiredResources: [{ resourceId: RESOURCE, actionId: "export-evaluation-details" }] }
    ] : []
  };
}

// packages/tx/qianniu/evaluation-management/page.ts
var OBSERVATIONS = [
  { id: "evaluation-list-response", mode: "network-response", lifecycle: "page", request: { urlIncludes: [API] }, captureBody: true },
  // Local state only. No API request, page click, or refresh is performed by polling.
  { id: "evaluation-applied-state", mode: "poll", lifecycle: "sidepanel", intervalMs: 1500, runImmediately: true }
];
var previous = /* @__PURE__ */ new Map();
function listRequest(event) {
  if (event.mode !== "network-response") return null;
  try {
    const url = new URL(event.request.url);
    if (!url.pathname.toLowerCase().includes(`/${API}/`)) return null;
    const data = JSON.parse(url.searchParams.get("data") || new URLSearchParams(event.request.postData).get("data") || "null");
    if (data?.componentId !== "feedSearch") return null;
    const params = typeof data.params === "string" ? JSON.parse(data.params) : data.params;
    if (!object(params) || Array.isArray(params.feedIds) || !Number.isInteger(params.pageNum) || !Number.isInteger(params.pageSize)) return null;
    const body = event.base64Encoded ? import_node_buffer2.Buffer.from(event.bodyText ?? "", "base64").toString("utf8") : event.bodyText ?? "";
    const json = body.trim().startsWith("{") ? body : body.slice(body.indexOf("(") + 1, body.lastIndexOf(")"));
    const response = JSON.parse(json);
    if (!Array.isArray(response.ret) || !response.ret.some((r) => String(r).startsWith("SUCCESS::"))) return null;
    return params;
  } catch {
    return null;
  }
}
async function read(context, observed = false, request) {
  const old = previous.get(context.tabId);
  const value = await context.eval(PROBE).catch(() => null);
  let s = object(value);
  if (!s?.query || !s.shopId || !s.shopName) {
    if (!old || old.pageIdentity !== context.pageIdentity || s?.documentKey !== old.snapshot.documentKey) return null;
    s = { ...old.snapshot, status: "unavailable" };
  }
  try {
    validateSnapshot(s);
  } catch {
    s = { ...s, status: s.status === "loading" ? "loading" : "unavailable" };
  }
  if (request && (canonical(filters(request)) !== canonical(filters(s.query)) || request.pageNum !== s.page?.pagination.current || request.pageSize !== s.page?.pagination.pageSize)) return null;
  const signature = canonical([s.shopId, s.documentKey, s.query, s.labels, s.status, s.page?.pagination.total]);
  previous.delete(context.tabId);
  previous.set(context.tabId, { pageIdentity: context.pageIdentity, snapshot: s, signature });
  while (previous.size > 12) previous.delete(previous.keys().next().value);
  if (observed && old?.signature === signature && old.pageIdentity === context.pageIdentity) return null;
  return { data: { shopId: s.shopId, query: s.query, status: s.status, total: s.page?.pagination.total }, viewModel: buildViewModel(s) };
}
var qianniuEvaluationPage = {
  id: "builtin:qianniu-evaluation-management",
  match: (context) => isEvaluationUrl(context.url),
  actions: { [ACTION]: runAction, [CANCEL]: runAction },
  observations: (context) => isEvaluationUrl(context.url) ? OBSERVATIONS : [],
  extract: (context) => isEvaluationUrl(context.url) ? read(context) : Promise.resolve(null),
  async observe(context) {
    if (!isEvaluationUrl(context.url)) return null;
    if (context.event.mode === "poll") return read(context, true);
    const request = listRequest(context.event);
    return request ? read(context, true, request) : null;
  }
};

// packages/tx/qianniu/soutui/model.ts
var import_node_crypto4 = require("node:crypto");

// packages/tx/qianniu/soutui/list.ts
var import_node_crypto3 = require("node:crypto");
var import_promises2 = require("node:timers/promises");

// packages/tx/qianniu/soutui/route.ts
var SOUTUI_ORIGINS = ["https://myseller.taobao.com", "https://qn.taobao.com"];
var PAGE_PATH2 = "/home.htm/material-center/material-management";
var SOUTUI_START_URL = `${SOUTUI_ORIGINS[0]}${PAGE_PATH2}?tab=recommend`;
function parseSoutuiUrl(input, origins, path) {
  try {
    const url = new URL(input);
    if (!origins.includes(url.origin) || url.username || url.password || url.pathname !== path) return null;
    const tabs = url.searchParams.getAll("tab");
    return tabs.length === 1 && tabs[0] === "recommend" ? url : null;
  } catch {
    return null;
  }
}
function isSoutuiUrl(input) {
  return parseSoutuiUrl(input, SOUTUI_ORIGINS, PAGE_PATH2) !== null;
}
var SOUTUI_PAGE_URL = `(${parseSoutuiUrl.toString()})(location.href, ${JSON.stringify(SOUTUI_ORIGINS)}, ${JSON.stringify(PAGE_PATH2)})`;

// packages/tx/qianniu/data-queries/soutui-list.ts
var SOUTUI_LIST_PAGE_SIZE = 10;
function normalizeSoutuiListRows(kind, rows, nativeResponse) {
  const object2 = (value) => value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const array = (value) => Array.isArray(value) ? value : [];
  const text2 = (value) => typeof value === "string" ? value.trim() : "";
  const id = (value) => typeof value === "string" && /^[1-9]\d*$/.test(value) ? value : typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? String(value) : "";
  const metric = (value) => {
    const numeric = typeof value === "number" || /^\d+(?:\.\d+)?$/.test(text2(value)) ? Number(value) : NaN;
    return Number.isFinite(numeric) ? numeric : null;
  };
  const tagList = (value) => array(object2(value).tags).map(object2);
  const image = (value) => /^(?:https:)?\/\//.test(text2(value)) ? text2(value).replace(/^\/\//, "https://") : "";
  const result = [];
  for (const entry of rows) {
    const row2 = object2(entry);
    if (kind === "product-list") {
      const itemId = id(row2.itemId);
      if (!itemId) return null;
      const materials = array(row2.selfContents).map(object2);
      const limit = metric(row2.maxSlotLimit);
      result.push({
        id: itemId,
        title: text2(row2.title),
        category: array(row2.categoryPathList).map((value) => text2(object2(value).name)).filter(Boolean).join(" / "),
        image: image(row2.mainImg),
        status: row2.upShelf === true ? "\u5728\u552E" : row2.upShelf === false ? "\u5DF2\u4E0B\u67B6" : "",
        sales: metric(row2.totalSale),
        exposure: metric(row2.itemExpoUv),
        visitors: metric(row2.itemIpvUv),
        buyers: metric(row2.itemPayBuyerUv),
        published: materials.length,
        featured: materials.filter((material2) => tagList(material2.tagInfo).some((tag) => tag.code === "high" || tag.topLevelCode === "high")).length,
        freeSlots: limit == null ? null : Math.max(0, limit - materials.length)
      });
      continue;
    }
    const material = nativeResponse ? object2(array(row2.selfContents)[0]) : row2;
    const base = nativeResponse ? object2(material.baseInfo) : material;
    const product = nativeResponse ? row2 : object2(material.itemInfo);
    const contentId = id(nativeResponse ? base.contentId : row2.contentId);
    if (!contentId) return null;
    const info = object2(material.bizData);
    const values = Object.fromEntries(["rcmd", "search"].flatMap(
      (scene) => ["ExpoUv", "ClkUv", "IpvUv", "NdUv", "PayBuyerUv", "LeadPayOrdCnt"].map((key) => [scene + key, metric(info[scene + key])])
    ));
    result.push({
      id: contentId,
      productId: id(product.itemId),
      productName: text2(product.title),
      type: base.contentType === "video" ? "\u89C6\u9891" : base.contentType === "article" ? "\u56FE\u6587" : "",
      publishedAt: metric(base.publishTime),
      image: image(object2(base.cover).url),
      status: tagList(material.tagInfo).map((tag) => text2(tag.flagName)).filter(Boolean).join("\u3001"),
      ...values
    });
  }
  return result;
}
function searchValues(value) {
  const trimmed = value.trim();
  return /^[\d,]+$/.test(trimmed) ? trimmed.split(",").filter(Boolean).slice(0, 100) : [value];
}
function buildRequestData(kind, filters2, pageNo) {
  const { statPeriod, orderBys, itemIds, contentIds, cateIds, goodsType, tags, materialStatus, contentType, dataScene, topFixItemId } = filters2;
  if (!Number.isSafeInteger(pageNo) || pageNo < 1 || !["1", "7", "30"].includes(statPeriod)) throw Error("LIST_INVALID_PAGE");
  const condition = {};
  if (itemIds) condition.itemIds = searchValues(itemIds);
  if (contentIds) condition.contentIds = searchValues(contentIds);
  if (cateIds) condition.cateIds = [cateIds];
  const sorted = typeof orderBys === "string" && /^(.*)\.(ASC|DESC)$/i.exec(orderBys);
  const direction = sorted ? JSON.stringify([{ property: sorted[1], direction: sorted[2].toUpperCase() }]) : "";
  const common = { source: "qn_material_center", scene: "material_center", pageNo, pageSize: SOUTUI_LIST_PAGE_SIZE, statWindow: `${statPeriod}d` };
  if (kind === "product-list") {
    if (tags?.length) condition.tags = tags;
    for (const flag2 of Array.isArray(goodsType) ? goodsType : []) {
      if (/^[a-z][\w-]*$/i.test(flag2)) condition[flag2] = 1;
    }
    const [property, order = "DESC"] = (orderBys || "").split(".");
    return {
      ...common,
      condition: JSON.stringify(condition),
      orderBys: property ? JSON.stringify([{ property, direction: order }]) : "",
      ...pageNo === 1 && topFixItemId ? { topFixItemId } : {}
    };
  }
  if (contentType) condition.contentType = contentType;
  condition.dataScene = dataScene || "both";
  const materialStatusList = [...new Set([goodsType, materialStatus].flat().filter((value) => typeof value === "string" && value !== ""))];
  return { ...common, condition: JSON.stringify(condition), materialStatusList, orderBys: direction || orderBys || "default" };
}
function soutuiListRequest(kind, filters2, pageNo) {
  const api = kind === "product-list" ? "mtop.taobao.feeds.material.item.list" : "mtop.taobao.feeds.material.list";
  const data = buildRequestData(kind, filters2, pageNo);
  return `(async () => {
    if (!${JSON.stringify(SOUTUI_ORIGINS)}.includes(location.origin)) return null;
    const runtime = window.lib?.mtop;
    if (typeof runtime?.request !== 'function') return null;
    const response = await runtime.request({ api: ${JSON.stringify(api)}, data: ${JSON.stringify(data)},
      v: '1.0', type: 'get', dataType: 'json', ttid: '11320@taobao_WEB_9.9.99', syncCookieMode: true, timeout: 20000 });
    const business = response?.data;
    if (!response?.ret?.some(code => typeof code === 'string' && code.startsWith('SUCCESS::')) || business?.fail !== false) return null;
    const page = business.model || business.result;
    if (!page || !Array.isArray(page.data)) return null;
    const rows = (${normalizeSoutuiListRows.toString()})(${JSON.stringify(kind)}, page.data, true);
    return rows && { pageNo: page.pageNo ?? ${pageNo}, total: page.totalCount, rows };
  })()`;
}

// packages/tx/qianniu/soutui/list.ts
function listScope(shopId, list) {
  return (0, import_node_crypto3.createHash)("sha256").update(JSON.stringify([
    shopId,
    list.kind,
    list.dates,
    Object.entries(list.filters ?? {}).sort(([left], [right]) => left.localeCompare(right))
  ])).digest("hex");
}
function isSoutuiListKind(kind) {
  return kind === "product-list" || kind === "material-list";
}
function validListPage(page, pageNo = page?.pageNo, total = page?.total) {
  return !!page && page.pageNo === pageNo && page.total === total && Number.isSafeInteger(page.pageNo) && page.pageNo >= 1 && Number.isSafeInteger(page.total) && page.total >= 0 && page.pageNo <= Math.max(1, Math.ceil(page.total / SOUTUI_LIST_PAGE_SIZE)) && Array.isArray(page.rows) && page.rows.length === Math.min(SOUTUI_LIST_PAGE_SIZE, page.total - (page.pageNo - 1) * SOUTUI_LIST_PAGE_SIZE) && page.rows.every((row2) => typeof row2?.id === "string" && /^[1-9]\d*$/.test(row2.id)) && new Set(page.rows.map((row2) => row2.id)).size === page.rows.length;
}
async function collectSoutuiList(current, io) {
  const total = current.total;
  if (!validListPage(current) || !total) throw Error("LIST_INVALID_PAGE");
  const rows = [];
  const ids = /* @__PURE__ */ new Set();
  for (let pageNo = 1; pageNo <= Math.ceil(total / SOUTUI_LIST_PAGE_SIZE); pageNo++) {
    await io.check();
    let page = current;
    if (pageNo !== current.pageNo) {
      await (0, import_promises2.setTimeout)(3e3 + Math.floor(Math.random() * 2001), void 0, { signal: io.signal });
      await io.check();
      page = await io.request(pageNo);
      await io.check();
    }
    if (!validListPage(page, pageNo, total)) throw Error("LIST_INVALID_PAGE");
    for (const row2 of page.rows) {
      if (ids.has(row2.id)) throw Error("LIST_INVALID_PAGE");
      ids.add(row2.id);
      rows.push(row2);
    }
    io.progress(rows.length, total);
  }
  return rows;
}
var productColumns = [
  { key: "id", header: "\u5546\u54C1 ID" },
  { key: "title", header: "\u5546\u54C1\u540D\u79F0" },
  { key: "category", header: "\u5546\u54C1\u7C7B\u76EE" },
  { key: "image", header: "\u5546\u54C1\u4E3B\u56FE\u94FE\u63A5" },
  { key: "status", header: "\u5546\u54C1\u72B6\u6001" },
  { key: "sales", header: "\u7D2F\u8BA1\u9500\u91CF", format: "integer" },
  { key: "exposure", header: "\u63A8\u8350\u66DD\u5149\u4EBA\u6570", format: "integer" },
  { key: "visitors", header: "\u63A8\u8350\u5546\u54C1\u8BBF\u5BA2\u6570", format: "integer" },
  { key: "buyers", header: "\u63A8\u8350\u652F\u4ED8\u4E70\u5BB6\u6570", format: "integer" },
  { key: "published", header: "\u5DF2\u53D1\u5E03\u7D20\u6750\u6570", format: "integer" },
  { key: "featured", header: "\u7CBE\u9009\u7D20\u6750\u6570", format: "integer" },
  { key: "freeSlots", header: "\u5269\u4F59\u7D20\u6750\u5751\u4F4D", format: "integer" }
];
var materialColumns = [
  { key: "id", header: "\u7D20\u6750 ID" },
  { key: "productId", header: "\u5173\u8054\u5546\u54C1 ID" },
  { key: "productName", header: "\u5173\u8054\u5546\u54C1\u540D\u79F0" },
  { key: "type", header: "\u7D20\u6750\u7C7B\u578B" },
  { key: "publishedAt", header: "\u53D1\u5E03\u65F6\u95F4" },
  { key: "image", header: "\u5C01\u9762\u94FE\u63A5" },
  { key: "status", header: "\u7D20\u6750\u72B6\u6001" },
  ...[["rcmd", "\u63A8\u8350"], ["search", "\u641C\u7D22"]].flatMap(([key, title]) => [
    { key: `${key}ExpoUv`, header: `${title}\u66DD\u5149\u4EBA\u6570` },
    { key: `${key}ClkUv`, header: `${title}\u70B9\u51FB\u4EBA\u6570` },
    { key: `${key}IpvUv`, header: `${title}\u5546\u54C1\u8BBF\u5BA2\u6570` },
    { key: `${key}NdUv`, header: `${title}\u6DF1\u5EA6\u6D4F\u89C8\u4EBA\u6570` },
    { key: `${key}PayBuyerUv`, header: `${title}\u652F\u4ED8\u4E70\u5BB6\u6570` },
    { key: `${key}LeadPayOrdCnt`, header: `${title}\u5F52\u56E0\u8BA2\u5355\u6570` }
  ].map((column) => ({ ...column, format: "integer" })))
];
function soutuiListTable(title, list, scope2, rows) {
  const fileName = [title, list.dates?.replaceAll(" ", "") || list.period, list.scene, scope2.slice(0, 12)].filter(Boolean).join("_") + ".csv";
  const safe = (value) => typeof value === "string" && /^[\s\u0000-\u001f]*[=+@-]/u.test(value) ? `'${value}` : value;
  const time = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Shanghai", dateStyle: "short", timeStyle: "short" });
  return {
    fileName,
    columns: list.kind === "product-list" ? productColumns : materialColumns,
    rows: rows.map((row2) => Object.fromEntries(Object.entries(row2).map(([key, value]) => [key, key === "publishedAt" ? typeof value === "number" && value > 0 && Number.isFinite(new Date(value).getTime()) ? time.format(value) : "" : safe(value)])))
  };
}

// packages/tx/qianniu/soutui/model.ts
var PAGE_ID = "builtin:qianniu-soutui";
var ACTION2 = "qianniu.soutui.download";
var REFRESH_PICTURES = "refresh-pictures";
var REFRESH_WORK = "refresh-work";
function workDates(dates) {
  return dates.replace(/(\d{4})\.(\d{2})\.(\d{2})/g, "$1-$2-$3").replace(/\s*[~～至]\s*/g, " ~ ");
}
function workEffectLabels(work) {
  const data = work.analysis;
  return data?.status === "ready" ? [data.scene ?? "", data.period ?? "", data.dates].filter(Boolean) : [];
}
var titles = {
  overview: "\u641C\u63A8\u6982\u51B5",
  trend: "\u641C\u63A8\u8D8B\u52BF",
  rank: "\u7D20\u6750\u699C",
  work: "\u4F5C\u54C1\u8D44\u6599",
  pictures: "\u914D\u56FE",
  video: "\u89C6\u9891",
  comments: "\u8BC4\u8BBA",
  "shop-rank": "\u5E97\u94FA\u699C",
  "product-list": "\u5546\u54C1\u641C\u63A8\u6570\u636E",
  "material-list": "\u7D20\u6750\u641C\u63A8\u6570\u636E"
};
function overviewScope(snapshot3) {
  const top = snapshot3.overview;
  return JSON.stringify([snapshot3.shopId, top?.dates, top?.period, top?.contentType]);
}
function workScope(snapshot3, workId = snapshot3.work?.id) {
  return JSON.stringify([snapshot3.shopId, workId]);
}
function assetId(asset) {
  if (isSoutuiListKind(asset.kind)) return `qianniu:soutui:${asset.kind}:${asset.scope.slice(0, 32)}`;
  if (asset.kind === "rank" || asset.kind === "shop-rank" || asset.kind === "comments" || asset.kind === "work") {
    const scopeHash = (0, import_node_crypto4.createHash)("sha256").update(asset.scope).digest("hex").slice(0, 32);
    return `qianniu:soutui:${asset.kind}:${scopeHash}`;
  }
  return `qianniu:soutui:${asset.kind}${asset.workId ? `:${asset.workId}` : ""}`;
}
function shopKey(shopId) {
  return `qianniu:soutui:shop:${shopId}`;
}
function rankCacheIdentity(shopId, asset) {
  const resourceKind = asset.kind === "shop-rank" ? "qianniu:soutui:shop-rank" : `qianniu:soutui:rank:${encodeURIComponent(asset.scope)}`.slice(0, 128);
  return {
    targetKey: shopKey(shopId),
    resourceKind,
    sourceIdentity: asset.scope,
    cacheDateBucket: false
  };
}
function soutuiAssets(snapshot3) {
  const work = snapshot3.work;
  if (snapshot3.workOpen) {
    if (!work) return [];
    const effectLabels = workEffectLabels(work);
    const kinds = work.analysis?.status === "loading" ? [] : ["work"];
    if (work.type === "article" && work.pictureCount > 0 && work.pictures.length === work.pictureCount) kinds.push("pictures");
    if (work.type === "video" && work.video) kinds.push("video");
    const resources = kinds.map((kind) => ({
      kind,
      title: titles[kind],
      scope: kind === "work" ? JSON.stringify([snapshot3.shopId, work.id, work.source, effectLabels]) : workScope(snapshot3),
      workId: work.id
    }));
    if (work.comments?.status === "ready" && work.comments.rows.length) {
      const sample = (0, import_node_crypto4.createHash)("sha256").update(JSON.stringify(work.comments.rows.map((row2) => row2.id))).digest("hex");
      resources.push({ kind: "comments", title: titles.comments, scope: JSON.stringify([snapshot3.shopId, work.id, sample]), workId: work.id });
    }
    return resources;
  }
  const assets = [];
  if (!snapshot3.rankOpen && snapshot3.overview) {
    assets.push(...["overview", "trend"].map((kind) => ({ kind, title: titles[kind], scope: overviewScope(snapshot3) })));
  }
  const rank = snapshot3.rank;
  if (!snapshot3.shopRankActive && rank?.rows.length) {
    assets.push({ kind: "rank", title: titles.rank, scope: JSON.stringify([snapshot3.shopId, rank.period, rank.category, rank.type]) });
  }
  const shopRank = snapshot3.shopRank;
  if (snapshot3.shopRankActive && shopRank?.rows.length) {
    assets.push({ kind: "shop-rank", title: titles["shop-rank"], scope: JSON.stringify([snapshot3.shopId, shopRank.periodKey, shopRank.categoryId]) });
  }
  const list = snapshot3.materialList;
  if (!snapshot3.rankOpen && list?.status === "ready" && list.filters && validListPage(list.page) && list.page.total) {
    assets.push({ kind: list.kind, title: titles[list.kind], scope: listScope(snapshot3.shopId, list) });
  }
  return assets;
}

// packages/tx/qianniu/manifest.ts
var qianniuPlatformManifest = {
  schemaVersion: 1,
  packageId: "qianniu",
  displayName: "\u5343\u725B",
  version: "0.0.30",
  clientVersion: {
    stable: "3.0.30",
    preview: "3.0.30"
  },
  platform: "taobao-family",
  sites: ["taobao"],
  pages: [{
    id: "builtin:qianniu-myseller",
    path: "home.htm/app-customer-service/toolpage/Message",
    type: "seller-admin",
    docs: "docs/tx/qianniu/README.md"
  }, {
    id: "builtin:qianniu-content-inspiration",
    path: "home.htm/guanghe-creator/inspiration",
    type: "seller-admin",
    docs: "docs/tx/qianniu/content-inspiration.md"
  }, {
    id: "builtin:qianniu-evaluation-management",
    path: "home.htm/voc-tmall/evaluation/evaluationManagement",
    type: "seller-admin",
    docs: "docs/tx/qianniu/evaluation-management.md"
  }, {
    id: PAGE_ID,
    path: PAGE_PATH2.slice(1),
    type: "seller-admin",
    docs: "docs/tx/qianniu/README.md"
  }]
};

// packages/tx/qianniu/navigation.ts
function pageKind(url) {
  if (isQianniuChatRecordUrl(url)) return "chat-records";
  if (isQianniuContentInspirationUrl(url)) return "content-inspiration";
  if (isEvaluationUrl(url)) return "evaluation-management";
  if (isSoutuiUrl(url)) return "soutui";
  return null;
}
function resolveQianniuSidePanelNavigation(previousUrl, url) {
  const nextPage = pageKind(url);
  if (!nextPage) return { openable: false };
  if (previousUrl === url) return { openable: true, action: "keep" };
  return {
    openable: true,
    action: pageKind(previousUrl) === nextPage ? "update" : "reload"
  };
}

// packages/tx/qianniu/soutui/list-probe.ts
var READ_SOUTUI_LIST = String.raw`function (elements, label, ancestors, normalize, pageSize) {
  const [root, ...others] = elements(document, '[class*="SingleViewContainer_container__"]');
  if (!root || others.length) return null;
  const product = elements(root, '#FeedsSingleTableList')[0];
  const material = elements(root, '[class*="MaterialViewList_table__"]')[0];
  if (product && material) return null;
  const table = product || material;
  if (!table) return null;
  const kind = product ? 'product-list' : 'material-list';
  const props = node => ancestors(node).map(fiber => fiber.memoizedProps).filter(Boolean);
  const tableData = props(table).find(value => value.primaryKey === (product ? 'itemId' : 'contentId')
    && Array.isArray(value.dataSource) && typeof value.loading === 'boolean');
  const forms = elements(root, 'form,.next-form');
  const matches = forms.flatMap(form => props(form).flatMap(value => {
    const query = value.defaultValue;
    return typeof value.onSearch === 'function' && query?.pageSize === pageSize && Number.isSafeInteger(query.pageNo)
      && ['1', '7', '30'].includes(query.statPeriod) && typeof query.orderBys === 'string' ? [{ form, query }] : [];
  }));
  const bound = matches[0];
  if (!tableData || !bound || matches.some(value => value.query !== bound.query)) return { kind, status: 'loading' };
  const { form, query } = bound;
  const period = query.statPeriod === '1' ? '日' : '近' + query.statPeriod + '日';
  const dateTitle = elements(form, 'span[title]').find(node => label(node) === '时间周期')?.title || '';
  const dates = /^\d{4}\.\d{2}\.\d{2}(?:~\d{4}\.\d{2}\.\d{2})?$/.test(dateTitle)
    ? dateTitle.replaceAll('.', '-').replace('~', ' ~ ') : '';
  const scene = product || query.dataScene === 'rcmd' ? '推荐' : query.dataScene === 'search' ? '搜索' : '全部场域';
  const keys = product ? ['tags', 'goodsType', 'topFixItemId'] : ['contentType', 'materialStatus', 'dataScene', 'goodsType'];
  const filters = Object.fromEntries(['statPeriod', 'orderBys', 'itemIds', 'contentIds', 'cateIds', ...keys]
    .filter(key => query[key] !== undefined).map(key => [key, query[key]]));
  const [sort, direction] = query.orderBys.split('.');
  const labels = [dates ? period + ' · ' + dates : period, scene];
  if (query.contentType === 'article' || query.contentType === 'video') labels.push(query.contentType === 'article' ? '图文' : '视频');
  if (query.itemIds) labels.push('商品名称或 ID：' + query.itemIds);
  if (query.contentIds) labels.push('素材 ID：' + query.contentIds);
  const sortOptions = elements(form, '[class*="sortField"] .next-select').flatMap(props).find(value => Array.isArray(value.options))?.options;
  const sortName = sortOptions?.find(option => option?.value === query.orderBys || option?.value?.split('.')?.[0] === sort)?.label;
  if (sort && !['default', 'default_sort'].includes(sort)) labels.push((typeof sortName === 'string'
    ? sortName.replace(/升序|降序/g, '').trim() : '已选排序') + (direction === 'ASC' ? '升序' : '降序'));
  if (query.cateIds) labels.push('已选商品类目');
  if (query.goodsType?.length) labels.push('已选商品类型');
  if (query.tags?.length || query.materialStatus?.length) labels.push('已选素材状态');
  const selection = { kind, filters, period, dates, scene, labels };
  if (tableData.loading || !dates) return { ...selection, status: 'loading' };
  // The product walkthrough prepends a sample row outside the native result count.
  const records = product ? tableData.dataSource.filter(row => row?.itemId !== 'xxxxxxxxxxxxxxx') : tableData.dataSource;
  if (!records.length) return { ...selection, status: 'unavailable' };
  const pagers = elements(root, '.next-pagination').flatMap(props).filter(value => value.current === query.pageNo
    && value.pageSize === pageSize && typeof value.onChange === 'function' && Number.isSafeInteger(value.total));
  const pager = pagers[0];
  if (!pager || pagers.some(value => value.total !== pager.total)) return { ...selection, status: 'loading' };
  const rows = normalize(kind, records, false);
  return rows ? { ...selection, status: 'ready', page: { pageNo: query.pageNo, total: pager.total, rows } }
    : { ...selection, status: 'unavailable' };
}`;
var SOUTUI_LIST_READERS = [READ_SOUTUI_LIST, normalizeSoutuiListRows.toString(), String(SOUTUI_LIST_PAGE_SIZE)].join(", ");

// packages/tx/qianniu/soutui/probe.ts
var OBSERVER_KEY = "__dabiSoutuiOverviewObserver";
var SOUTUI_OVERVIEW_SIGNAL = "__DABI_SOUTUI_OVERVIEW_CHANGED__";
var READ_PAGE2 = String.raw`function (observerKey, command, readList, normalizeList, listPageSize) {
  const text = value => typeof value === 'string' ? value.trim() : '';
  const label = node => text(node?.innerText).replace(/\s+/g, ' ');
  const id = value => typeof value === 'string' && /^[1-9]\d*$/.test(value) ? value
    : Number.isSafeInteger(value) && value > 0 ? String(value) : '';
  const number = value => typeof value === 'number' && Number.isFinite(value) ? value : null;
  const visible = node => !!node?.getClientRects().length && !node.closest('[hidden],[aria-hidden="true"]')
    && getComputedStyle(node).visibility === 'visible';
  const elements = (root, selector) => [...(root?.querySelectorAll(selector) || [])].filter(visible);
  const route = ${SOUTUI_PAGE_URL};
  if (!route) return null;
  const config = window.QN_WORKBENCH_CFG;
  const shopId = id(config?.shopInfo?.shopId) || id(config?.shopInfo?.shopid) || id(config?.user?.userid);
  const shopName = text(config?.shopInfo?.shopName);
  if (!command?.signal && (!shopId || !shopName || elements(document, '#login-form,#baxia-dialog-content,#nc_1_wrapper').length)) return null;
  const documentKey = String(performance.timeOrigin);

  function ancestors(node) {
    let fiber = node?.[Object.keys(node || {}).find(key => key.startsWith('__reactFiber$'))];
    let root = fiber;
    while (root?.return) root = root.return;
    const current = root?.stateNode?.current;
    if (!current) return [];
    if (current !== root) fiber = fiber?.alternate;
    const found = [];
    for (let depth = 0; fiber && depth < 28; depth++, fiber = fiber.return) found.push(fiber);
    return found;
  }
  function stateValues(fiber) {
    const values = [];
    for (let state = fiber?.memoizedState, i = 0; state && typeof state === 'object' && 'memoizedState' in state && i < 28; state = state.next, i++) {
      values.push(state.memoizedState);
    }
    return values;
  }
  function bindings(node) {
    const values = [];
    for (const fiber of ancestors(node)) {
      if (typeof fiber.type === 'string') continue;
      const p = fiber.memoizedProps;
      if (p) values.push(p, p.data, p.content, p.detail);
      values.push(...stateValues(fiber));
    }
    return values.filter(value => value && typeof value === 'object');
  }
  const hostMatches = (host, domains) => domains.some(domain => host === domain || host.endsWith('.' + domain));
  function siteUrl(value, domains) {
    const candidate = text(value);
    if (!/^(?:https?:)?\/\//i.test(candidate)) return '';
    try {
      const url = new URL(candidate.replace(/^http:\/\//i, 'https://'), route.origin);
      return url.protocol === 'https:' && !url.username && !url.password && !url.port && hostMatches(url.hostname, domains) ? url.href : '';
    } catch { return ''; }
  }
  const mediaUrl = value => siteUrl(value, ['alicdn.com', 'taobao.com', 'taobaocdn.com', 'tbcdn.cn', 'aliyuncs.com']);
  const productUrl = value => siteUrl(value, ['taobao.com', 'tmall.com']);

  const metricFields = [
    'rcmdExpoUv', 'rcmdIpvUv', 'rcmdNdUv', 'rcmdPayBuyerUv', 'rcmdAllFirstPayOrderCnt',
    'searchExpoUv', 'searchIpvUv', 'searchNdUv', 'searchPayBuyerUv', 'searchFullLeadPayOrderCnt',
  ];
  const pointLike = value => value && /^\d{4}-\d{2}-\d{2}$/.test(value.date)
    && value.rcmdExpoUv && value.searchExpoUv;
  const indicator = value => ({ value: number(value?.absolute), previousDiff: number(value?.absoluteDiff), peer: number(value?.baseLine) });
  function point(value) {
    const sources = { qn_zhongcao: '千牛素材中心', guanghe: '光合平台', other: '其他' };
    return { date: value.date, metrics: Object.fromEntries(metricFields.map(key => {
      const metric = value[key];
      return [key, { ...indicator(metric), sources: (Array.isArray(metric?.childIndicators) ? metric.childIndicators : []).flatMap(child => {
        const name = text(child?.name || child?.label || child?.displayName) || sources[child?.dim];
        return name && name !== '全部' ? [{ name, ...indicator(child) }] : [];
      }) }];
    })) };
  }
  const overviewPeriods = { '日': '1d', '近7日': '7d', '近30日': '30d' };
  const overviewTypes = { '全部': 'all', '图文': 'article', '视频': 'video' };
  function overviewPoint(values, period, contentType) {
    // 新版切换周期时可能保留相同结束日的旧概况，须先校验记录自带的筛选。
    const summary = values.find(value => 'data' in value && 'contentType' in value && 'statWindowType' in value);
    if (summary) {
      if (summary.statWindowType !== overviewPeriods[period] || summary.contentType !== overviewTypes[contentType]) return null;
      return pointLike(summary.data) ? summary.data : null;
    }
    return values.find(pointLike) || values.find(value => Array.isArray(value) && value.length === 1 && pointLike(value[0]))?.[0];
  }
  function rawOverview(root) {
    const active = elements(root, '[class*="filter-content-item-active"]').map(label);
    const period = active.find(value => Object.hasOwn(overviewPeriods, value));
    const contentType = active.find(value => Object.hasOwn(overviewTypes, value));
    const scene = active.find(value => /^(?:推荐|搜索)$/.test(value));
    const dates = root?.innerText.split('\n').map(text).find(value => /^统计时间\s+\d{4}/.test(value))?.replace(/^统计时间\s+/, '');
    if (!dates || !period || !contentType || !scene) return { selection: null, data: null };
    const check = elements(root, 'button').find(node => label(node) === '查看明细');
    const rawPoint = overviewPoint(bindings(check), period, contentType);
    const endDate = dates.match(/\d{4}[-.]\d{2}[-.]\d{2}/g)?.at(-1)?.replaceAll('.', '-');
    const busy = elements(root, '.next-loading[aria-busy="true"],[class*="loading" i] [role="progressbar"]').length;
    return { selection: { dates, period, contentType, scene }, data: !busy && endDate === rawPoint?.date ? rawPoint : null };
  }
  function rawTrend(root) {
    for (const chart of elements(root, '[class*="DataChart_container"],canvas')) {
      const values = bindings(chart);
      const data = values.find(value => Array.isArray(value) && value.length === 30 && value.every(pointLike));
      if (data && new Set(data.map(value => value.date)).size === data.length) return data;
    }
    return null;
  }

  const findOverview = () => elements(document, '[class*="NewAssetOverview_container__"]')[0];
  const isSceneFilter = node => node.matches('[class*="ContentFilter_filter-content-item__"]')
    && /^(?:推荐|搜索)$/.test(label(node));
  const findRank = () => elements(document, '.next-drawer').find(node => label(node).startsWith('本周榜单'));
  const rankType = value => value === 'article' ? '图文' : value === 'video' ? '视频' : '';
  const rankCategorySelect = root => elements(root, '.next-select').find(node => /^类目[：:]?\s*\S/.test(label(node)));
  function findHomeRank() {
    const heading = elements(document, 'button').find(node => label(node) === '素材榜');
    for (let parent = heading?.parentElement, depth = 0; parent && depth < 9; parent = parent.parentElement, depth++) {
      if (rankCategorySelect(parent)) {
        const buttons = elements(parent, 'button').map(label);
        if (buttons.includes('图文') && buttons.includes('视频')) return parent;
      }
    }
  }

  function findHomeShopRank() {
    const heading = elements(document, '[aria-label="创作灵感分类"] button[aria-pressed="true"]')
      .find(node => label(node) === '店铺榜');
    for (let parent = heading?.parentElement, depth = 0; parent && depth < 9; parent = parent.parentElement, depth++) {
      if (rankCategorySelect(parent)) return parent;
    }
  }

  function rankContext() {
    const drawer = findRank();
    if (!drawer) {
      const shopHome = findHomeShopRank();
      return { drawer, home: shopHome ?? findHomeRank(), shopActive: !!shopHome };
    }
    const shopTab = elements(drawer, 'button,[role="tab"],.next-tabs-tab').find(node => label(node) === '店铺榜');
    const tabOwner = ancestors(shopTab).find(({ memoizedProps: props }) =>
      (props?.activeKey === 'shop' || props?.activeKey === 'material') && typeof props.onChange === 'function');
    const shopActive = tabOwner ? tabOwner.memoizedProps.activeKey === 'shop'
      : !!shopTab?.closest('[aria-selected="true"],[aria-pressed="true"],.next-tabs-tab.active');
    return { drawer, home: undefined, shopActive };
  }

  function rankItems(root) {
    return elements(root, 'img').flatMap(image => {
      for (const { memoizedProps: props } of ancestors(image)) {
        const item = props?.item ?? props?.materialItem;
        if (item?.baseInfo && item.rank != null) return [item];
      }
      return [];
    });
  }

  function normalizeRankRows(records, type) {
    const rows = records.map(({ rank, baseInfo, accountInfo, rankValue }) => {
      const heat = text(rankValue) || String(number(rankValue) ?? '');
      return { rank: Number(rank), id: id(baseInfo.contentId), title: text(baseInfo.title), summary: text(baseInfo.summary),
        publisher: text(accountInfo?.shopTitle) || text(accountInfo?.accountName),
        heat: /^\d+(?:\.\d+)?$/.test(heat) ? heat : '', cover: mediaUrl(baseInfo.cover?.url) };
    });
    return rows.some((row, i) => row.rank !== i + 1 || !row.id || rankType(records[i].baseInfo.contentType) !== type)
      || new Set(rows.map(row => row.id)).size !== rows.length ? null : rows;
  }

  function rankPeriod(statisticalData) {
    const value = String(statisticalData ?? '');
    if (!/^\d{8}$/.test(value)) return '';
    const end = new Date(value.slice(0, 4) + '-' + value.slice(4, 6) + '-' + value.slice(6) + 'T00:00:00Z');
    if (!Number.isFinite(end.getTime()) || end.toISOString().slice(0, 10).replaceAll('-', '') !== value) return '';
    const start = new Date(end);
    start.setUTCDate(end.getUTCDate() - 6);
    const monthDay = date => String(date.getUTCMonth() + 1).padStart(2, '0') + '.' + String(date.getUTCDate()).padStart(2, '0');
    return monthDay(start) + '-' + monthDay(end);
  }

  function rawShopRank(root, drawer) {
    const select = rankCategorySelect(root);
    const fibers = ancestors(select);
    const owner = fibers.find(({ memoizedProps: props }) => typeof props?.onShowContent === 'function'
      && (drawer ? Array.isArray(props.categoryDomainList) && Array.isArray(props.materialCategoryDomainList)
        : Array.isArray(props.categoryOptions) && typeof props.isMainCategorySelected === 'boolean'));
    if (!owner) return null;
    const selection = fibers.find(({ memoizedProps: props }) => id(props?.value) && Array.isArray(props.dataSource))?.memoizedProps;
    const categoryId = id(selection?.value);
    const category = text(selection?.dataSource.find(option => id(option?.value) === categoryId)?.label);
    if (!categoryId || !category || category !== label(select).replace(/^类目[：:]?\s*/, '')) return null;

    // Both native components store the loading flag immediately before the response object.
    const state = stateValues(owner);
    const resultIndex = state.findIndex((value, index) => Array.isArray(value?.items) && typeof state[index - 1] === 'boolean');
    if (resultIndex < 0 || state[resultIndex - 1]) return null;
    const response = state[resultIndex];
    if (id(response.categoryDomainId) && id(response.categoryDomainId) !== categoryId) return null;
    const date = owner.memoizedProps.statisticalData;
    const nativePeriod = rankPeriod(date);
    const period = text(response.periodDesc).replace(/\s+/g, ' ') || nativePeriod;
    if (!period || response.items.length > 10) return null;
    const first = response.items[0];
    if (first && !elements(root, 'img,[class*="truncate"][class*="cursor-pointer"]').some(node =>
      ancestors(node).some(({ memoizedProps: props }) => props?.item === first))) return null;

    const rows = response.items.map(item => {
      const score = text(item?.score) || String(number(item?.score) ?? '');
      const showcases = (Array.isArray(item?.showcases) ? item.showcases : []).flatMap(work => {
        const workId = id(work?.contentId);
        const type = rankType(work?.contentType);
        return workId && type ? [{ id: workId, title: text(work.title), type }] : [];
      });
      return { rank: Number(item?.rank), id: id(item?.shopId), name: text(item?.shopTitle),
        score: /^\d+(?:\.\d+)?$/.test(score) ? score : '', showcases };
    });
    if (rows.some((row, index) => !row.id || !row.name || !Number.isSafeInteger(row.rank) || row.rank < 1
      || index > 0 && row.rank < rows[index - 1].rank) || new Set(rows.map(row => row.id)).size !== rows.length) return null;
    return { response, board: { period, periodKey: nativePeriod ? String(date) : period, category, categoryId, rows } };
  }

  function rawHomeRank(root) {
    const select = rankCategorySelect(root);
    const owner = ancestors(select).find(({ memoizedProps: props }) => props?.category != null && rankType(props.materialType)
      && Array.isArray(props.categoryOptions) && typeof props.onMaterialTypeChange === 'function' && typeof props.onCategoryChange === 'function');
    if (!owner) return null;
    const props = owner.memoizedProps;
    const period = rankPeriod(props.statisticalData);
    const category = text(props.categoryOptions.find(option => String(option.value) === String(props.category))?.label);
    const type = rankType(props.materialType);
    if (!period || !category || category !== label(select).replace(/^类目[：:]?\s*/, '')) return null;

    // The homepage renders only seven cards from the complete ranked list; its loading state precedes that list state.
    for (let previous, state = owner.memoizedState; state && typeof state === 'object' && 'memoizedState' in state;
      previous = state, state = state.next) {
      const items = state.memoizedState;
      if (typeof previous?.memoizedState !== 'boolean' || !Array.isArray(items)
        || !items.every(item => item?.rank != null && item.baseInfo)) continue;
      if (previous.memoizedState) return null;
      const first = items[0];
      if (first && !rankItems(root).some(item => item === first)) return null;
      const rows = normalizeRankRows(items, type);
      return rows && { first, board: { period, category, type, rows } };
    }
    return null;
  }

  function rawRank(root, requestedType) {
    if (!root || elements(root, '.next-loading[aria-busy="true"],[role="progressbar"]').length) return null;
    const period = root.innerText.split('\n').map(text).find(value => /^\d{1,2}\.\d{1,2}\s*[-~～至]\s*\d{1,2}\.\d{1,2}$/.test(value));
    const category = label(rankCategorySelect(root)).replace(/^类目[：:]?\s*/, '');
    if (!period || !category) return null;

    const items = new Map();
    for (const item of rankItems(root)) {
      const rank = Number(item.rank);
      if (!Number.isSafeInteger(rank) || rank < 1) return null;
      const previous = items.get(rank);
      if (previous && id(previous.baseInfo.contentId) !== id(item.baseInfo.contentId)) return null;
      if (!previous) items.set(rank, item);
    }
    const records = [...items.values()].sort((a, b) => Number(a.rank) - Number(b.rank));
    const selected = elements(root, 'button[aria-selected="true"],button[aria-pressed="true"],button[aria-checked="true"]')
      .map(label).find(value => value === '图文' || value === '视频');
    const expectedType = requestedType || selected;
    const first = records[0];
    if (!first) return expectedType && elements(root, '.next-empty').length
      ? { board: { period, category, type: expectedType, rows: [] } } : null;
    const type = rankType(first.baseInfo.contentType);
    if (!type || (expectedType && expectedType !== type)) return null;

    const rows = normalizeRankRows(records, type);
    return rows && { first, board: { period, category, type, rows } };
  }

  if (command?.signal) {
    window[observerKey]?.stop?.();
    let timer = null;
    let deadline = 0;
    let previousRoot;
    let summary;
    let trend;
    let requestedRankType;
    const rankSelections = new WeakMap();
    const shopRankSelections = new WeakMap();
    const sceneObserver = new MutationObserver(records => {
      if (records.some(record => isSceneFilter(record.target))) notify();
    });
    function readRank(root, home) {
      if (!root) requestedRankType = '';
      const rank = root ? rawRank(root, requestedRankType) : rawHomeRank(home);
      if (!rank?.first) return rank?.board ?? null;
      const { period, category, type } = rank.board;
      const selection = JSON.stringify([period, category, type]);
      // Changing the category can commit its label before the new ranked rows arrive.
      const previousSelection = rankSelections.get(rank.first);
      if (previousSelection && selection !== previousSelection) return null;
      rankSelections.set(rank.first, selection);
      requestedRankType = '';
      return rank.board;
    }
    function readShopRank(drawer, home) {
      const rank = rawShopRank(drawer ?? home, !!drawer);
      if (!rank) return null;
      const selection = JSON.stringify([rank.board.periodKey, rank.board.categoryId]);
      const previousSelection = shopRankSelections.get(rank.response);
      if (previousSelection && selection !== previousSelection) return null;
      shopRankSelections.set(rank.response, selection);
      requestedRankType = '';
      return rank.board;
    }
    function read() {
      const root = findOverview();
      if (previousRoot !== root) {
        previousRoot = root;
        summary = trend = null;
        sceneObserver.disconnect();
        if (root) sceneObserver.observe(root, { subtree: true, attributes: true, attributeFilter: ['class'] });
      }
      const { selection, data } = rawOverview(root);
      const chart = rawTrend(root);
      if (!selection) return { selection, data: null, trend: null };
      const summaryKey = JSON.stringify([selection.dates, selection.period, selection.contentType]);
      // The page selects a filter before its response arrives. React replaces the bound records
      // on commit and the native effect ignores late responses for abandoned selections.
      if (data && summary?.value !== data) summary = { key: summaryKey, value: data };
      if (chart && trend?.value !== chart) trend = { key: selection.contentType, value: chart };
      return { selection, data: summary?.key === summaryKey ? data : null,
        trend: trend?.key === selection.contentType ? chart : null };
    }
    function fingerprint() {
      const { selection, data, trend } = read();
      const { drawer, home, shopActive } = rankContext();
      const rank = shopActive ? null : readRank(drawer, home);
      const shopRank = shopActive ? readShopRank(drawer, home) : null;
      return JSON.stringify([selection, !!data, trend?.[0]?.date, trend?.at(-1)?.date, !!drawer, shopActive,
        rank && [rank.period, rank.category, rank.type, rank.rows.map(row => row.id)],
        shopRank && [shopRank.periodKey, shopRank.categoryId, shopRank.rows.map(row => row.id)]]);
    }
    let previous = fingerprint();
    function notify() {
      const next = fingerprint();
      if (next !== previous) {
        previous = next;
        console.log(command.signal);
      }
    }
    function tick() {
      timer = null;
      notify();
      if (Date.now() < deadline) timer = setTimeout(tick, 140);
    }
    function changed(event) {
      const target = event.target;
      const { drawer, home, shopActive } = rankContext();
      const button = target?.closest?.('button');
      if (!drawer && !home?.contains(target) && rankCategorySelect(home)?.getAttribute('aria-expanded') !== 'true'
        && !target?.closest?.('[aria-label="创作灵感分类"], [class*="NewAssetOverview_container__"], .next-calendar2')) return;
      if (shopActive) readShopRank(drawer, home);
      else readRank(drawer, home);
      if (event.type === 'click' && button && drawer?.contains(button)) {
        const type = label(button);
        if (type === '图文' || type === '视频') requestedRankType = type;
      }
      deadline = Date.now() + 2400;
      if (timer === null) timer = setTimeout(tick, 70);
    }
    for (const event of ['click', 'change', 'keydown']) document.addEventListener(event, changed, true);
    window[observerKey] = { read, readRank, readShopRank, stop() {
      clearTimeout(timer);
      sceneObserver.disconnect();
      for (const event of ['click', 'change', 'keydown']) document.removeEventListener(event, changed, true);
      delete window[observerKey];
    } };
    return true;
  }

  function readDiagnosis() {
    const task = elements(document, 'span').find(node => label(node) === '今日必做');
    const data = bindings(task).find(value => text(value.summary) && Array.isArray(value.taskRecommendations));
    if (!data) return null;
    return { summary: text(data.summary), analysis: text(data.detailAnalysis),
      tags: (Array.isArray(data.tags) ? data.tags : []).map(tag => text(tag?.dimension) + text(tag?.status)).filter(Boolean),
      tasks: data.taskRecommendations.map(task => text(task?.title || task?.taskName)).filter(Boolean) };
  }

  const overviewRoot = findOverview();
  const current = window[observerKey]?.read?.() ?? { ...rawOverview(overviewRoot), trend: rawTrend(overviewRoot) };
  const overview = current.selection && current.data ? { ...current.selection, point: point(current.data) } : null;
  if (command?.openTrendScope) {
    const scope = JSON.stringify([shopId, overview?.dates, overview?.period, overview?.contentType]);
    if (!overview || scope !== command.openTrendScope.scope || command.openTrendScope.document !== documentKey) return false;
    const expand = elements(overviewRoot, 'button,span').filter(node => label(node) === '展开数据趋势'
      && ![...node.children].some(child => label(child) === '展开数据趋势'));
    if (expand.length !== 1 || elements(document, '.next-dialog,.next-drawer,[role="dialog"]').length) return false;
    expand[0].click();
    return true;
  }

  const rankWork = elements(document, '#g-pc-gh-content-dialog').at(-1);
  const drawers = elements(document, '.next-drawer');
  const shopWork = drawers.find(node => /种草素材\s*内容详情/.test(label(node).slice(0, 100)));
  const workRoot = rankWork || shopWork;
  const { drawer: rankRoot, home: homeRankRoot, shopActive: shopRankActive } = rankContext();
  const watcher = window[observerKey];
  const rank = workRoot || shopRankActive ? null : watcher?.readRank
    ? watcher.readRank(rankRoot, homeRankRoot) : (rankRoot ? rawRank(rankRoot) : rawHomeRank(homeRankRoot))?.board ?? null;
  const shopRank = workRoot || !shopRankActive ? null : watcher?.readShopRank
    ? watcher.readShopRank(rankRoot, homeRankRoot) : rawShopRank(rankRoot ?? homeRankRoot, !!rankRoot)?.board ?? null;

  function readAnalysis(root, workId) {
    const panel = elements(root, '[class*="DataAnalysis_container__"]')[0];
    const filter = elements(panel, '[class*="AnalysisFilter_filter__"]')[0];
    const grid = elements(panel, '[class*="MetricCards_grid__"]')[0];
    const active = elements(filter, '[class*="ToggleGroup_active__"]').map(label);
    const scene = active.find(value => value === '推荐' || value === '搜索') || null;
    const period = active.find(value => value === '日' || value === '7日' || value === '30日') || null;
    const dates = label(filter?.querySelector('[class*="AnalysisFilter_dateDisplay__"]'));
    const result = { scene, period, dates: /^\d{4}\.\d{2}\.\d{2}/.test(dates) ? dates : '', status: 'loading', effects: [], trend: [] };
    const owner = ancestors(panel).find(fiber => typeof fiber.type !== 'string' && id(fiber.memoizedProps?.contentId) === workId);
    const state = stateValues(owner);
    const selected = state.find(value => value && typeof value.statDate === 'string' && ['rcmd', 'search'].includes(value.scene));
    const cards = ancestors(grid).map(fiber => fiber.memoizedProps).find(props => Array.isArray(props?.metrics) && 'current' in props);
    if (!scene || !period || !result.dates || !selected?.statDate || !cards ||
      elements(panel, '[class*="TrendChart_loading__"]').length) return result;
    const data = state.find(value => value?.current && value.current === cards.current && Array.isArray(value.trend));
    if (!data) return { ...result, status: cards.current ? 'loading' : 'unavailable' };
    // The site's cards can retain a previous response after the selection has changed.
    if (data.scene !== selected.scene || data.statWindowType !== selected.statWindowType || data.current.date !== selected.statDate) return result;
    const metrics = cards.metrics.filter(metric => text(metric.key) && text(metric.label)
      && ['number', 'percentage', 'currency'].includes(metric.unit));
    const comparisonDays = parseInt(selected.statWindowType, 10);
    const format = (value, unit) => value === null ? null : unit === 'currency' ? (value / 100).toFixed(2)
      : unit === 'percentage' ? value + '%' : String(value);
    const effects = metrics.map(metric => {
      const field = data.current[metric.key];
      const absolute = number(field?.absolute);
      const difference = number(field?.absoluteDiff);
      const previous = absolute !== null && difference !== null ? absolute - difference : null;
      const sign = difference > 0 ? '+' : difference < 0 ? '-' : '';
      const change = previous === null ? '' : metric.unit === 'percentage' ? sign + Math.abs(difference) + ' 个百分点'
        : previous !== 0 ? sign + Math.abs(difference / previous * 100).toFixed(2) + '%' : '';
      return { name: metric.label, unit: metric.unit === 'currency' ? '元' : '', value: format(absolute, metric.unit) ?? '',
        comparison: change ? '较前' + comparisonDays + '日 ' + change : '' };
    });
    const trend = data.trend.filter(point => /^\d{4}-\d{2}-\d{2}$/.test(point?.date)).map(point => ({ date: point.date,
      values: metrics.map(metric => format(number(point[metric.key]?.absolute), metric.unit)) }));
    return { ...result, status: effects.length ? 'ready' : 'unavailable', effects, trend };
  }

  function readComments(root, workId) {
    const panel = elements(root, '[class*="CommentList_comment__"]')[0];
    const result = { status: 'loading', hasMore: false, rows: [] };
    if (!panel) return result;
    const unsupported = elements(panel, '[class*="CommentList_descTitle__"]').some(node => label(node).includes('暂不支持评论管理'));
    if (unsupported) return { ...result, status: 'unavailable' };
    const module = elements(panel, '[class*="CommentModule_commentModule__"]')[0];
    const owners = ancestors(module);
    if (!owners.some(fiber => id(fiber.memoizedProps?.contentId) === workId)) return result;
    const hasMore = elements(module, '[class*="CommentModule_loadMoreBtn__"]').length > 0;
    const itemSelector = '[class*="CommentModule_commentItemContainer__"]';
    const reviewDivider = '[class*="CommentModule_commentSplitText__"]';
    const entries = elements(module, itemSelector + ',' + reviewDivider);
    const divider = entries.findIndex(node => node.matches(reviewDivider));
    const items = divider < 0 ? entries : entries.slice(0, divider);
    const rows = new Map();
    for (const item of items) {
      const node = item.querySelector('[data-commentid]');
      if (!visible(node)) continue;
      const commentId = id(node.getAttribute('data-commentid'));
      const record = ancestors(node).map(fiber => fiber.memoizedProps?.dataSource).find(value =>
        commentId && id(value?.commentId) === commentId && id(value.targetId) === workId);
      if (!record || record.parentId != null && record.parentId !== '' && String(record.parentId) !== '0') continue;
      const body = node.querySelector('[class*="Comment_commentContentDetail__"]');
      const content = text(record.content) || text(body?.innerText) || (body?.querySelector('img') ? '（图片评论）' : '');
      if (!content) continue;
      const likeCount = record.interactDatas?.likeCount;
      const likes = typeof likeCount === 'string' && /^\d+$/.test(likeCount) ? Number(likeCount) : likeCount;
      rows.set(commentId, { id: commentId, content, time: text(record.publishTimeStr), likes: number(likes) });
    }
    if (rows.size) return { status: 'ready', hasMore, rows: [...rows.values()] };
    if (hasMore || items.length) return { ...result, status: 'unavailable', hasMore };
    const loaded = owners.some(fiber => id(fiber.memoizedProps?.detailInfo?.baseInfo?.contentId) === workId
      && stateValues(fiber).some(value => typeof value?.hasMore === 'boolean' && Number.isInteger(value.pageNum)));
    return loaded ? { ...result, status: 'empty' } : result;
  }
  function readWork(root, source) {
    if (!root) return null;
    const titleNode = root.querySelector('.g-pc-gh-content-dialog-content-title');
    const video = elements(root, 'video')[0];
    const seeds = [titleNode, video, ...elements(root, '[class*="title" i],[class*="picList"], [class*="summary" i], img').slice(0, 24)].filter(visible);
    const shownId = source === 'rank' ? label(root).match(/作品ID[：:]\s*([1-9]\d*)/)?.[1] || '' : '';
    const candidate = seeds.flatMap(bindings).flatMap(value => {
      const base = value.baseInfo ?? value.data?.baseInfo ?? value;
      const identity = id(base.contentId);
      return identity && (!shownId || shownId === identity) && ['article', 'video'].includes(base.contentType) && text(base.title)
        && (Array.isArray(base.pictures) || base.video || typeof base.summary === 'string') ? [{ base, value, identity }] : [];
    }).find(item => label(root).includes(text(item.base.title).replace(/\s+/g, ' ')));
    if (!candidate || source === 'rank' && !shownId) return null;
    const { base, value, identity } = candidate;
    const photos = Array.isArray(base.pictures) ? base.pictures : [];
    const pictures = photos.map(pic => mediaUrl(pic?.url || pic)).filter(Boolean);
    const values = seeds.flatMap(bindings);
    const linked = values.find(data => id(data.baseInfo?.contentId ?? data.data?.baseInfo?.contentId) === identity
      && Array.isArray(data.items ?? data.data?.items));
    const rankProduct = source === 'rank' ? elements(root, '[class*="ProductList_productItem"]')[0] : null;
    const rankItems = rankProduct && bindings(rankProduct).find(data => Array.isArray(data.items)
      && data.items.some(product => id(product?.itemId) === id(label(rankProduct.querySelector('[class*="ProductList_idValue"]')))))?.items;
    const items = linked?.items ?? linked?.data?.items ?? value.items ?? rankItems ?? [];
    const account = linked?.accountInfo ?? linked?.data?.accountInfo ?? value.accountInfo;
    const activeTab = source === 'shop' && label(elements(root, '[class*="FeedsContentDetail_detailTabActive__"]')[0]);
    return {
      id: identity, source, type: base.contentType, title: text(base.title), summary: text(base.summary),
      publisher: text(account?.shopTitle || account?.accountName) || label(root.querySelector('.g-pc-gh-content-dialog-user-nick')),
      publishedAt: number(base.publishTime), cover: mediaUrl(base.cover?.url), pictures, pictureCount: photos.length,
      video: base.contentType === 'video' ? mediaUrl(video?.currentSrc || video?.getAttribute('src') || base.video?.playUrl) : '',
      duration: number(Number.isFinite(video?.duration) ? video.duration : base.video?.duration),
      products: (Array.isArray(items) ? items : []).flatMap(product => id(product?.itemId) ? [{ id: id(product.itemId),
        name: text(product.itemTitle || product.itemName || product.title), price: text(product.price) || String(number(product.price) ?? ''),
        url: productUrl(product.targetUrl || product.itemUrl) }] : []),
      ...(activeTab === '数据分析' ? { analysis: readAnalysis(root, identity) } : {}),
      ...(activeTab === '评论管理' ? { comments: readComments(root, identity) } : {}),
    };
  }
  return { url: location.href, document: documentKey, shopId, shopName,
    overviewSelection: current.selection, overview, trend: overview && current.trend ? current.trend.map(point) : [],
    diagnosis: readDiagnosis(), rankOpen: !!rankRoot, rank, shopRankActive, shopRank,
    work: readWork(workRoot, rankWork ? 'rank' : 'shop'), workOpen: !!workRoot,
    materialList: !rankRoot && !workRoot ? readList(elements, label, ancestors, normalizeList, listPageSize) : null };
}`;
function pageScript(command = {}) {
  return `(${READ_PAGE2})(${JSON.stringify(OBSERVER_KEY)}, ${JSON.stringify(command)}, ${SOUTUI_LIST_READERS})`;
}
var SOUTUI_PROBE = pageScript();
var SOUTUI_OVERVIEW_WATCH = pageScript({ signal: SOUTUI_OVERVIEW_SIGNAL });
var SOUTUI_OVERVIEW_STOP = `window[${JSON.stringify(OBSERVER_KEY)}]?.stop?.()`;
function expandSoutuiTrend(scope2, document2) {
  return pageScript({ openTrendScope: { scope: scope2, document: document2 } });
}

// packages/tx/qianniu/soutui/actions.ts
var import_plugins10 = require("@dabi/plugins");

// packages/tx/qianniu/soutui/reports.ts
var metrics = {
  rcmdExpoUv: "\u731C\u4F60\u559C\u6B22\u66DD\u5149\u4EBA\u6570",
  rcmdIpvUv: "\u63A8\u8350\u5546\u54C1\u8BBF\u5BA2\u6570",
  rcmdNdUv: "\u63A8\u8350\u6DF1\u5EA6\u6D4F\u89C8\u4EBA\u6570",
  rcmdPayBuyerUv: "\u63A8\u8350\u652F\u4ED8\u4E70\u5BB6\u6570",
  rcmdAllFirstPayOrderCnt: "\u63A8\u8350\u9996\u89E6\u652F\u4ED8\u8BA2\u5355\u6570",
  searchExpoUv: "\u641C\u7D22\u66DD\u5149\u4EBA\u6570",
  searchIpvUv: "\u641C\u7D22\u5546\u54C1\u8BBF\u5BA2\u6570",
  searchNdUv: "\u641C\u7D22\u6DF1\u5EA6\u6D4F\u89C8\u4EBA\u6570",
  searchPayBuyerUv: "\u641C\u7D22\u652F\u4ED8\u4E70\u5BB6\u6570",
  searchFullLeadPayOrderCnt: "\u641C\u7D22\u672B\u89E6\u652F\u4ED8\u7B14\u6570"
};
function cell(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/([\\`*_[\]|])/g, "\\$1").replace(/\r\n|\r|\n/g, "<br>");
}
function row(values) {
  return `| ${values.map(cell).join(" | ")} |`;
}
function metricRow(name, data) {
  const change = data?.previousDiff;
  return row([name, data?.value, change == null ? "" : change > 0 ? `+${change}` : change, data?.peer]);
}
function overviewMarkdown2(snapshot3) {
  const top = snapshot3.overview;
  const lines = [
    "# \u641C\u63A8\u6982\u51B5",
    "",
    `\u5E97\u94FA\u3000${cell(snapshot3.shopName)}`,
    `\u7EDF\u8BA1\u65F6\u95F4\u3000${cell(top.dates)}\uFF08${cell(top.period)}\uFF09`,
    `\u7D20\u6750\u7C7B\u578B\u3000${cell(top.contentType)}`,
    "",
    "| \u6307\u6807 | \u672C\u671F | \u8F83\u524D\u5468\u671F\u53D8\u5316\u91CF | \u540C\u884C\u540C\u5C42\u5E73\u5747 |",
    "| --- | ---: | ---: | ---: |"
  ];
  for (const [key, name] of Object.entries(metrics)) lines.push(metricRow(name, top.point.metrics[key]));
  const sources = ["rcmdExpoUv", "searchExpoUv"].flatMap((key) => top.point.metrics[key]?.sources.map((source) => metricRow(`${metrics[key]} \xB7 ${source.name}`, source)) ?? []);
  if (sources.length) lines.push(
    "",
    "## \u66DD\u5149\u6765\u6E90",
    "",
    "\u5E73\u53F0\u6309\u5E76\u96C6\u7EDF\u8BA1\u6765\u6E90\uFF0C\u540C\u4E00\u4EBA\u53EF\u80FD\u51FA\u73B0\u5728\u591A\u4E2A\u6765\u6E90\u3002",
    "",
    "| \u6307\u6807\u53CA\u6765\u6E90 | \u672C\u671F | \u8F83\u524D\u5468\u671F\u53D8\u5316\u91CF | \u540C\u884C\u540C\u5C42\u5E73\u5747 |",
    "| --- | ---: | ---: | ---: |",
    ...sources
  );
  const diagnosis = snapshot3.diagnosis;
  if (diagnosis) lines.push(
    "",
    "## \u5343\u725B\u6628\u65E5\u7ECF\u8425\u8BCA\u65AD",
    "",
    cell(diagnosis.summary),
    ...diagnosis.tags.map((tag) => `- ${cell(tag)}`),
    ...diagnosis.tasks.map((task) => `- ${cell(task)}`),
    ...diagnosis.analysis ? ["", "### \u8BE6\u7EC6\u5206\u6790", "", cell(diagnosis.analysis)] : []
  );
  return lines.join("\n") + "\n";
}
function trendTable(snapshot3) {
  const top = snapshot3.overview;
  return {
    fileName: `\u641C\u63A8\u8D8B\u52BF_${top.contentType}_${snapshot3.trend.at(-1).date}.csv`,
    columns: [
      { key: "date", header: "\u65E5\u671F", format: "text" },
      ...Object.entries(metrics).map(([key, header]) => ({ key, header, format: "integer" }))
    ],
    rows: snapshot3.trend.map((point) => ({ date: point.date, ...Object.fromEntries(
      Object.keys(metrics).map((key) => [key, point.metrics[key]?.value ?? null])
    ) }))
  };
}
function rankText(value) {
  return /^[\s\u0000-\u001f]*[=+@-]/u.test(value) ? `'${value}` : value;
}
function rankTable(board) {
  return {
    fileName: `\u7D20\u6750\u699C_${safeTitle(board.period)}_${safeTitle(board.category, 90)}_${board.type}.csv`,
    columns: [
      { key: "period", header: "\u699C\u671F", format: "text" },
      { key: "category", header: "\u7C7B\u76EE", format: "text" },
      { key: "type", header: "\u7C7B\u578B", format: "text" },
      { key: "rank", header: "\u540D\u6B21", format: "integer" },
      { key: "id", header: "\u4F5C\u54C1 ID", format: "text" },
      { key: "title", header: "\u6807\u9898", format: "text" },
      { key: "publisher", header: "\u5E97\u94FA", format: "text" },
      { key: "heat", header: "\u70ED\u5EA6", format: "text" },
      { key: "cover", header: "\u5C01\u9762", format: "text" },
      { key: "summary", header: "\u6587\u6848", format: "text" }
    ],
    rows: board.rows.map((row2) => ({
      period: board.period,
      category: rankText(board.category),
      type: board.type,
      ...row2,
      title: rankText(row2.title),
      publisher: rankText(row2.publisher),
      summary: rankText(row2.summary)
    }))
  };
}
function shopRankTable(board) {
  return {
    fileName: `\u5E97\u94FA\u699C_${safeTitle(board.period)}_${safeTitle(board.category, 90)}.csv`,
    columns: [
      { key: "period", header: "\u699C\u671F", format: "text" },
      { key: "category", header: "\u7C7B\u76EE", format: "text" },
      { key: "rank", header: "\u540D\u6B21", format: "integer" },
      { key: "name", header: "\u5E97\u94FA", format: "text" },
      { key: "score", header: "\u7EFC\u5408\u5206", format: "text" },
      { key: "showcases", header: "\u4EE3\u8868\u7D20\u6750", format: "text" }
    ],
    rows: board.rows.map(({ rank, name, score, showcases }) => ({
      period: rankText(board.period),
      category: rankText(board.category),
      rank,
      name: rankText(name),
      score,
      showcases: showcases.map(({ id, title, type }) => `${type} ${title ? `${title} ` : ""}\uFF08\u4F5C\u54C1 ID ${id}\uFF09`).join("\n")
    }))
  };
}
function publishedAt(time) {
  if (time == null || time <= 0 || !Number.isFinite(new Date(time).getTime())) return "";
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Shanghai", dateStyle: "short", timeStyle: "short" }).format(time);
}
function workMarkdown(work) {
  const lines = ["# \u4F5C\u54C1\u8D44\u6599", "", "| \u9879\u76EE | \u5185\u5BB9 |", "| --- | --- |", ...[
    ["\u4F5C\u54C1 ID", work.id],
    ["\u6807\u9898", work.title],
    ["\u7C7B\u578B", work.type === "article" ? "\u56FE\u6587" : "\u89C6\u9891"],
    ["\u6765\u6E90", work.source === "rank" ? "\u521B\u4F5C\u7075\u611F\u699C\u5355" : "\u5E97\u94FA\u81EA\u53D1\u7D20\u6750"],
    ["\u53D1\u5E03\u8005", work.publisher],
    ["\u53D1\u5E03\u65F6\u95F4", publishedAt(work.publishedAt)],
    ["\u6B63\u6587", work.summary],
    ...work.type === "article" ? [["\u914D\u56FE\u5F20\u6570", work.pictureCount]] : [["\u89C6\u9891\u65F6\u957F\uFF08\u79D2\uFF09", work.duration]]
  ].map((pair) => row(pair))];
  if (work.products.length) lines.push(
    "",
    "## \u5173\u8054\u5546\u54C1",
    "",
    "| \u5546\u54C1 ID | \u5546\u54C1\u540D\u79F0 | \u4EF7\u683C | \u94FE\u63A5 |",
    "| --- | --- | --- | --- |",
    ...work.products.map((product) => row([product.id, product.name, product.price, product.url]))
  );
  const analysis = work.analysis;
  if (analysis?.status === "ready") {
    const { scene, period, dates, effects, trend } = analysis;
    const names = effects.map((effect) => effect.unit ? `${effect.name}\uFF08${effect.unit}\uFF09` : effect.name);
    lines.push(
      "",
      "## \u6570\u636E\u5206\u6790",
      "",
      `\u6D88\u8D39\u6E20\u9053\u3000${cell(scene)}`,
      `\u7EDF\u8BA1\u5468\u671F\u3000${cell(period)}`,
      `\u7EDF\u8BA1\u65F6\u95F4\u3000${cell(workDates(dates))}`,
      "",
      "| \u6307\u6807 | \u672C\u671F | \u5468\u671F\u5BF9\u6BD4 |",
      "| --- | ---: | --- |",
      ...effects.map((effect, index) => row([names[index], effect.value, effect.comparison]))
    );
    if (trend.length) lines.push(
      "",
      "## \u9010\u65E5\u8D8B\u52BF",
      "",
      `\u8D8B\u52BF\u65E5\u671F\u3000${trend[0].date} ~ ${trend.at(-1).date}`,
      "",
      row(["\u65E5\u671F", ...names]),
      row(["---", ...names.map(() => "---:")]),
      ...trend.map((point) => row([point.date, ...point.values]))
    );
  }
  return lines.join("\n") + "\n";
}
function workCommentsTable(workId, rows) {
  const csvText = (value) => /^[\s\u0000-\u001f]*[=+@-]/u.test(value) ? `'${value}` : value;
  return {
    fileName: `\u8BC4\u8BBA_${workId}_${rows.length}\u6761.csv`,
    columns: [
      { key: "content", header: "\u8BC4\u8BBA\u5185\u5BB9", format: "text" },
      { key: "time", header: "\u8BC4\u8BBA\u65F6\u95F4", format: "text" },
      { key: "likes", header: "\u70B9\u8D5E\u6570", format: "integer" }
    ],
    rows: rows.map((comment) => ({ content: csvText(comment.content), time: csvText(comment.time), likes: comment.likes }))
  };
}
function pictureExtension(url) {
  const extension = new URL(url).pathname.match(/\.(jpe?g|png|webp|gif|avif|heic)$/i)?.[1];
  return extension?.toLowerCase();
}

// packages/tx/qianniu/soutui/actions.ts
var errorMessages = {
  SELECTION_CHANGED: "\u5F53\u524D\u9875\u9762\u3001\u67E5\u8BE2\u6761\u4EF6\u6216\u4F5C\u54C1\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u3002",
  LIST_INVALID_PAGE: "\u7D20\u6750\u7BA1\u7406\u5217\u8868\u672A\u80FD\u5B8C\u6574\u8BFB\u53D6\uFF0C\u8BF7\u786E\u8BA4\u5F53\u524D\u67E5\u8BE2\u7ED3\u679C\u540E\u91CD\u8BD5\u3002",
  TREND_NOT_READY: "\u641C\u63A8\u8D8B\u52BF\u6682\u672A\u5B8C\u6574\u52A0\u8F7D\uFF0C\u8BF7\u786E\u8BA4\u7F51\u9875\u4E0A\u7684\u8D8B\u52BF\u540E\u91CD\u8BD5\u3002",
  SAVE_FAILED: "\u6587\u4EF6\u672A\u80FD\u5B8C\u6574\u4FDD\u5B58\uFF0C\u8BF7\u68C0\u67E5\u4E0B\u8F7D\u76EE\u5F55\u540E\u91CD\u8BD5\u3002",
  ACTION_CANCELLED: "\u4E0B\u8F7D\u5DF2\u505C\u6B62\u3002",
  DOWNLOAD_FAILED: "\u4E0B\u8F7D\u672A\u5B8C\u6210\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u6570\u636E\u5DF2\u52A0\u8F7D\u540E\u91CD\u8BD5\u3002"
};
function waitForTrend(signal) {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    const abort = () => {
      clearTimeout(timer);
      reject(Error("ACTION_CANCELLED"));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", abort);
      resolve();
    }, 600);
    signal?.addEventListener("abort", abort, { once: true });
  });
}
var runSoutuiDownload = async (context) => {
  const runId = `qianniu-soutui-${Date.now()}`;
  const payload = context.payload;
  const signal = context.signal;
  try {
    const validAction = context.actionId === "download" || context.actionId === REFRESH_PICTURES && payload?.kind === "pictures" || context.actionId === REFRESH_WORK && payload?.kind === "work";
    if (context.capability !== ACTION2 || !validAction || !isSoutuiUrl(context.url) || !payload?.kind || !Object.hasOwn(titles, payload.kind) || !payload.document || !payload.scope) throw Error("SELECTION_CHANGED");
    const { kind, scope: scope2, document: document2 } = payload;
    const label = titles[kind];
    (0, import_plugins10.updateActionStatus)({ phase: "running", progress: 8, message: `\u6B63\u5728\u51C6\u5907${label}` });
    const read3 = async () => {
      signal?.throwIfAborted();
      const snapshot4 = await import_plugins10.browser.eval(SOUTUI_PROBE);
      signal?.throwIfAborted();
      if (!snapshot4 || snapshot4.document !== document2 || !soutuiAssets(snapshot4).some(
        (asset) => asset.kind === kind && asset.scope === scope2 && asset.workId === payload.workId && assetId(asset) === context.resourceId
      )) throw Error("SELECTION_CHANGED");
      return snapshot4;
    };
    let snapshot3 = await read3();
    if (kind === "trend" && !snapshot3.trend.length) {
      await import_plugins10.browser.eval(expandSoutuiTrend(scope2, document2));
      for (let attempt = 0; !snapshot3.trend.length && attempt < 20; attempt++) {
        await waitForTrend(signal);
        snapshot3 = await read3();
      }
      if (!snapshot3.trend.length) throw Error("TREND_NOT_READY");
    }
    const work = snapshot3.work;
    const shop = safeTitle(snapshot3.shopName, 84, 80) || "\u5E97\u94FA";
    const title = work ? safeTitle(work.title, 120, 100) || "\u4F5C\u54C1" : "";
    const path = work ? `\u5343\u725B/\u641C\u63A8\u7D20\u6750/\u4F5C\u54C1/${title}_${work.id}` : `\u5343\u725B/\u641C\u63A8\u7D20\u6750/${shop}_${snapshot3.shopId}`;
    const reportKey = snapshot3.overview ? `${snapshot3.overview.contentType}_${snapshot3.overview.period}_${snapshot3.overview.point.date}` : "";
    const metadata = { shopId: snapshot3.shopId, ...work ? { workId: work.id, source: work.source } : {} };
    if (!isSoutuiListKind(kind)) (0, import_plugins10.updateActionStatus)({ phase: "running", progress: 85, message: `\u6B63\u5728\u4FDD\u5B58${label}` });
    let count = 1;
    let result;
    if (kind === "overview") {
      result = await (0, import_plugins10.saveMarkdown)({ path, fileName: `\u641C\u63A8\u6982\u51B5_${reportKey}.md`, markdown: overviewMarkdown2(snapshot3), resourceCacheMetadata: metadata });
    } else if (kind === "trend") {
      count = snapshot3.trend.length;
      result = await (0, import_plugins10.saveCSV)({ path, tables: [trendTable(snapshot3)], signal, resourceCacheMetadata: { ...metadata, count } });
    } else if (kind === "rank" || kind === "shop-rank") {
      const table = kind === "rank" ? snapshot3.rank && rankTable(snapshot3.rank) : snapshot3.shopRank && shopRankTable(snapshot3.shopRank);
      if (!table?.rows.length) throw Error("SELECTION_CHANGED");
      count = table.rows.length;
      const identity2 = rankCacheIdentity(snapshot3.shopId, { kind, title: label, scope: scope2 });
      const cached = import_plugins10.resourceCache.get(identity2);
      if (cached.phase === "ready" && cached.fileId && cached.outputPath) {
        result = { ok: true, saved: [{ fileId: cached.fileId, path: cached.outputPath }], dataDir: cached.dataDir };
      } else {
        result = await import_plugins10.resourceCache.run(identity2, () => (0, import_plugins10.saveCSV)({ path, tables: [table], signal, resourceCacheMetadata: { ...metadata, count } }));
      }
    } else if (isSoutuiListKind(kind)) {
      const list = snapshot3.materialList;
      if (!list?.page || !list.filters) throw Error("SELECTION_CHANGED");
      const initialPage = list.page;
      const filters2 = list.filters;
      const shownPage = JSON.stringify(initialPage);
      const check = async () => {
        const current = await read3();
        if (JSON.stringify(current.materialList?.page) !== shownPage) throw Error("SELECTION_CHANGED");
      };
      count = initialPage.total;
      const identity2 = {
        targetKey: shopKey(snapshot3.shopId),
        resourceKind: context.resourceId,
        sourceIdentity: scope2,
        cacheDateBucket: false
      };
      const cached = import_plugins10.resourceCache.get(identity2);
      if (cached.phase === "ready" && cached.fileId && cached.outputPath) {
        await check();
        result = { ok: true, saved: [{ fileId: cached.fileId, path: cached.outputPath }], dataDir: cached.dataDir };
      } else {
        result = await import_plugins10.resourceCache.run(identity2, async () => {
          const rows = await collectSoutuiList(initialPage, {
            check,
            signal,
            request: (pageNo) => import_plugins10.browser.eval(soutuiListRequest(kind, filters2, pageNo), { timeoutMs: 25e3 }),
            progress: (loaded, total) => (0, import_plugins10.updateActionStatus)({
              phase: "running",
              progress: 8 + Math.floor(loaded / total * 80),
              message: `\u5DF2\u8BFB\u53D6 ${loaded}/${total} \u6761${kind === "product-list" ? "\u5546\u54C1" : "\u7D20\u6750"}`
            })
          });
          await check();
          (0, import_plugins10.updateActionStatus)({ phase: "running", progress: 94, message: `\u6B63\u5728\u4FDD\u5B58${label}` });
          return (0, import_plugins10.saveCSV)({
            path,
            tables: [soutuiListTable(label, list, scope2, rows)],
            signal,
            resourceCacheMetadata: { ...metadata, count, filters: list.labels ?? [] }
          });
        });
      }
      await check();
    } else {
      if (!work) throw Error("SELECTION_CHANGED");
      if (kind === "work") {
        const effectKey = workEffectLabels(work).join("_").replaceAll(/[^\p{L}\d._-]/gu, "");
        result = await (0, import_plugins10.saveMarkdown)({
          path,
          fileName: `\u4F5C\u54C1\u8D44\u6599_${work.id}${effectKey ? `_${effectKey}` : ""}.md`,
          markdown: workMarkdown(work),
          resourceCacheMetadata: metadata
        });
      } else if (kind === "comments") {
        if (work.comments?.status !== "ready" || !work.comments.rows.length) throw Error("SELECTION_CHANGED");
        count = work.comments.rows.length;
        result = await (0, import_plugins10.saveCSV)({
          path,
          tables: [workCommentsTable(work.id, work.comments.rows)],
          signal,
          resourceCacheMetadata: { ...metadata, count }
        });
      } else {
        const files = kind === "video" ? [{ url: work.video, fileName: `\u89C6\u9891_${work.id}.mp4` }] : work.pictures.map((url, index) => {
          const extension = pictureExtension(url);
          return { url, ...extension ? { fileName: `\u914D\u56FE_${String(index + 1).padStart(2, "0")}.${extension}` } : {} };
        });
        count = files.length;
        result = await (0, import_plugins10.saveFiles)({ path, files, signal, resourceCacheMetadata: { ...metadata, count } });
        if (result.saved.length !== count) throw Error("SAVE_FAILED");
      }
    }
    signal?.throwIfAborted();
    if (!result.ok || !result.saved.length || result.saved.some((file) => !file.fileId || !file.path)) throw Error("SAVE_FAILED");
    await read3();
    const fileIds = result.saved.map((file) => file.fileId);
    if (kind === "pictures" && count > 1 && !import_plugins10.resourceCache.registerFiles(fileIds)) throw Error("SAVE_FAILED");
    return {
      status: "done",
      runId,
      progress: 100,
      count: result.saved.length,
      collectedCount: count,
      outputFiles: result.saved.map((file) => file.path),
      dataDir: result.dataDir,
      fileIds,
      message: `${label}\u5DF2\u4FDD\u5B58\u3002`
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message : "DOWNLOAD_FAILED";
    const code = signal?.aborted ? "ACTION_CANCELLED" : Object.hasOwn(errorMessages, reason) ? reason : "DOWNLOAD_FAILED";
    import_plugins10.logger.warn("qianniu soutui download stopped", { code, reason });
    return { status: "error", runId, errorCode: code, message: errorMessages[code] };
  }
};

// packages/tx/qianniu/soutui/page.ts
var observations = [
  {
    id: "soutui-overview-selection",
    mode: "dom-signal",
    signalPrefix: SOUTUI_OVERVIEW_SIGNAL,
    installScript: SOUTUI_OVERVIEW_WATCH,
    stopScript: SOUTUI_OVERVIEW_STOP
  },
  { id: "soutui-visible-content", mode: "poll", lifecycle: "sidepanel", intervalMs: 1500, runImmediately: true }
];
var polledViews = /* @__PURE__ */ new Map();
function overviewDates(dates) {
  return dates.replace(/(\d{4})\.(\d{2})\.(\d{2})/g, "$1-$2-$3").replace(/\s+(?:-|~|～|至)\s+/g, " ~ ");
}
function overviewWelcome(snapshot3, overview, assets) {
  const shopName = snapshot3.shopName.replace(/([\\`*_[\]<>])/g, "\\$1").replace(/\s+/g, " ").trim();
  const trendStart = snapshot3.trend[0]?.date;
  const trendEnd = snapshot3.trend.at(-1)?.date;
  const trendDates = trendStart && trendEnd ? `${trendStart} ~ ${trendEnd}` : "\u8FD130\u65E5";
  const examples = assets.slice(0, 5).map((asset) => `**@${asset.title}**`).join("\u3001");
  return [
    "\u5DF2\u7ECF\u8BFB\u53D6\u5F53\u524D\u5343\u725B\u9875\u9762 \u{1F447}",
    "\u9875\u9762\uFF1A**\u641C\u63A8\u7D20\u6750**",
    `\u5E97\u94FA\uFF1A${shopName}`,
    `\u65F6\u95F4\uFF1A${titles.overview}\uFF1A${overviewDates(overview.dates)} / ${titles.trend}\uFF1A${trendDates}`,
    `\u7EF4\u5EA6\uFF1A${titles.overview}\uFF1A${overview.period} / ${titles.trend}\uFF1A\u65E5 \xB7 \u6D88\u8D39\u573A\u57DF\uFF1A${overview.scene} \xB7 \u7D20\u6750\u7C7B\u578B\uFF1A${overview.contentType}`,
    `\u5F53\u524D\u9875\u8BC6\u522B\u5230 ${assets.length} \u5F20\u53EF\u5BFC\u51FA\u7684\u62A5\u8868`,
    `\u5728\u5BF9\u8BDD\u4E2D\u8F93\u5165 **@** \u53EF\u4EE5\u5F15\u7528\u62A5\u8868\uFF0C\u6BD4\u5982 ${examples}${assets.length > 5 ? " \u7B49" : ""}`
  ].join("\n");
}
function buildSoutuiView(snapshot3) {
  const work = snapshot3.work;
  const isOverviewPage = !snapshot3.workOpen && !snapshot3.rankOpen;
  const rank = snapshot3.workOpen || snapshot3.shopRankActive ? null : snapshot3.rank;
  const shopRank = !snapshot3.workOpen && snapshot3.shopRankActive ? snapshot3.shopRank : null;
  const rankTitle = snapshot3.shopRankActive ? "\u5E97\u94FA\u699C" : "\u7D20\u6750\u699C";
  const shop = shopKey(snapshot3.shopId);
  const identity2 = work ? `${shop}:work:${work.id}` : shop;
  const title = work?.title ?? (snapshot3.rankOpen ? `\u521B\u4F5C\u7075\u611F \xB7 ${rankTitle}` : "\u5343\u725B \xB7 \u641C\u63A8\u7D20\u6750");
  const selection = isOverviewPage ? snapshot3.overviewSelection : null;
  const analysis = work?.analysis;
  const comments = work?.comments;
  const { scene: workScene, period: workPeriod } = analysis ?? {};
  const statsDates = workDates(analysis?.dates ?? "");
  const commentCount = comments?.status === "ready" ? comments.rows.length : 0;
  const workTags = [
    workScene && `\u6D88\u8D39\u6E20\u9053\uFF1A${workScene}`,
    workPeriod && `\u7EDF\u8BA1\u5468\u671F\uFF1A${workPeriod}`,
    statsDates && `\u7EDF\u8BA1\u65F6\u95F4\uFF1A${statsDates}`,
    commentCount > 0 && `\u5DF2\u8BFB\u53D6 ${commentCount} \u6761\u8BC4\u8BBA`,
    commentCount > 0 && comments?.hasMore && "\u53EF\u5728\u5343\u725B\u52A0\u8F7D\u66F4\u591A"
  ].filter((value) => Boolean(value));
  const workStatus = analysis?.status === "loading" ? "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u7B5B\u9009\u4E0B\u7684\u4F5C\u54C1\u6570\u636E\u3002" : analysis?.status === "unavailable" ? "\u5F53\u524D\u7B5B\u9009\u4E0B\u6682\u672A\u8BFB\u53D6\u5230\u4F5C\u54C1\u6570\u636E\u3002" : comments?.status === "loading" ? "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u4F5C\u54C1\u7684\u8BC4\u8BBA\u3002" : comments?.status === "empty" ? "\u5F53\u524D\u5DF2\u52A0\u8F7D\u8303\u56F4\u5185\u6682\u65E0\u4F5C\u54C1\u8BC4\u8BBA\u3002" : comments?.status === "unavailable" ? "\u5F53\u524D\u6682\u672A\u8BFB\u53D6\u5230\u53EF\u5206\u6790\u7684\u4F5C\u54C1\u8BC4\u8BBA\u3002" : "";
  const rankTags = rank ? [`\u699C\u671F\uFF1A${rank.period}`, `\u7C7B\u76EE\uFF1A${rank.category}`, `\u7C7B\u578B\uFF1A${rank.type}`, `${rank.rows.length} \u6761\u4F5C\u54C1`] : [];
  const shopRankTags = shopRank ? [`\u699C\u671F\uFF1A${shopRank.period}`, `\u7C7B\u76EE\uFF1A${shopRank.category}`, `${shopRank.rows.length} \u5BB6\u5E97\u94FA`] : [];
  const pending = selection && !snapshot3.overview ? "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u7B5B\u9009\u4E0B\u7684\u641C\u63A8\u7ECF\u8425\u6570\u636E\u3002" : "";
  const assets = soutuiAssets(snapshot3);
  const list = isOverviewPage ? snapshot3.materialList : null;
  const listAsset = assets.find((asset) => isSoutuiListKind(asset.kind));
  const resources = assets.map((asset) => {
    const id = assetId(asset);
    const { kind, title: title2, scope: scope2, workId } = asset;
    const payload = { kind, scope: scope2, workId, document: snapshot3.document };
    const type = {
      overview: "document",
      trend: "data-table",
      rank: "data-table",
      work: "document",
      pictures: "image-set",
      video: "video-set",
      comments: "data-table",
      "shop-rank": "data-table",
      "product-list": "data-table",
      "material-list": "data-table"
    }[kind];
    const rankCache = kind === "rank" || kind === "shop-rank" ? rankCacheIdentity(snapshot3.shopId, asset) : null;
    const pictureCount = kind === "pictures" ? work?.pictureCount ?? 0 : 0;
    const refreshActionId = pictureCount > 1 ? REFRESH_PICTURES : kind === "work" && analysis?.status === "ready" ? REFRESH_WORK : null;
    const download = {
      id: "download",
      type: "download",
      label: rankCache || isSoutuiListKind(kind) ? title2 : "\u4E0B\u8F7D",
      capability: ACTION2,
      payload,
      defaultState: "ready",
      metadata: {
        cacheResourceKind: rankCache?.resourceKind ?? (kind === "work" ? `qianniu:soutui:work:${workId}` : kind === "comments" ? "qianniu:soutui:comments" : id),
        cacheSourceIdentity: scope2,
        ...kind === "comments" ? {} : { cacheDateBucket: false },
        cacheLabel: title2,
        initialProgress: 8,
        runningLabel: "\u4E0B\u8F7D\u4E2D",
        runningMessage: `\u6B63\u5728\u51C6\u5907${title2}`,
        doneLabel: "\u9884\u89C8",
        doneTooltip: `${title2}\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8`,
        errorLabel: "\u91CD\u8BD5",
        ...rankCache ? { readyTooltip: `\u4E0B\u8F7D\u5F53\u524D${title2} CSV` } : {},
        ...kind === "comments" ? { readyTooltip: `\u4E0B\u8F7D\u5DF2\u8BFB\u53D6\u7684 ${commentCount} \u6761\u4F5C\u54C1\u8BC4\u8BBA` } : {},
        ...isSoutuiListKind(kind) ? { readyTooltip: "\u4E0B\u8F7D\u5F53\u524D\u67E5\u8BE2\u7684\u5168\u90E8\u7ED3\u679C" } : {}
      }
    };
    return {
      id,
      title: pictureCount > 0 ? `${title2} x ${pictureCount}` : title2,
      type,
      previewable: true,
      referenceToken: `@${title2}`,
      actions: refreshActionId ? [download, { ...download, id: refreshActionId, label: "\u91CD\u65B0\u4E0B\u8F7D" }] : [download],
      metadata: { cardActionId: download.id, doneAction: "preview", ...refreshActionId ? { refreshActionId } : {} }
    };
  });
  const required = (kinds) => assets.filter((asset) => kinds.includes(asset.kind)).map((asset) => ({ resourceId: assetId(asset), actionId: "download" }));
  const suggestions = [];
  if (work && !comments && assets.some((asset) => asset.kind === "work")) {
    const refs = assets.map((asset) => `@${asset.title}`).join(" ");
    const hasStats = analysis?.status === "ready";
    suggestions.push({
      id: "analyze-soutui-work",
      label: work.source === "rank" ? "\u62C6\u89E3\u540C\u884C\u4F5C\u54C1" : hasStats ? `\u5206\u6790${workScene}\u8868\u73B0\uFF08${workPeriod}\uFF09` : "\u5206\u6790\u8FD9\u6761\u641C\u63A8\u7D20\u6750",
      prompt: hasStats ? [
        `${refs} \u8BF7\u5206\u6790\u5F53\u524D\u4F5C\u54C1\u5728${workScene}\u6E20\u9053\u3001${statsDates}\uFF08${workPeriod}\uFF09\u7684\u8868\u73B0\u3002`,
        "\u7ED3\u5408\u66DD\u5149\u3001\u70B9\u51FB\u3001\u5546\u54C1\u6D4F\u89C8\u548C\u652F\u4ED8\u6307\u6807\u8BF4\u660E\u5404\u73AF\u8282\u8868\u73B0\uFF0C\u89E3\u8BFB\u5468\u671F\u5BF9\u6BD4\u4E0E\u9010\u65E5\u8D8B\u52BF\uFF0C\u5E76\u7ED3\u5408\u6587\u6848\u548C\u753B\u9762\u7ED9\u51FA\u4F18\u5316\u5EFA\u8BAE\u3002",
        "\u6309\u9644\u4EF6\u4E2D\u7684\u5B9E\u9645\u65E5\u671F\u89E3\u8BFB\u8D8B\u52BF\uFF0C\u5468\u671F\u6C47\u603B\u6CBF\u7528\u5E73\u53F0\u7EDF\u8BA1\u53E3\u5F84\u3002\u4FDD\u7559\u652F\u4ED8\u5F52\u56E0\u53E3\u5F84\uFF0C\u533A\u5206\u96F6\u503C\u3001\u7F3A\u5931\u503C\u548C\u6837\u672C\u4E0D\u8DB3\u3002"
      ].join("\n") : `${refs} \u8BF7\u62C6\u89E3\u6B64\u4F5C\u54C1\u7684\u5356\u70B9\u3001\u6587\u6848\u548C\u5DF2\u63D0\u4F9B\u7684\u753B\u9762\u8868\u8FBE\u3002${work.source === "rank" ? "\u7ED3\u5408\u6240\u63D0\u4F9B\u7684\u4F5C\u54C1\u7ED9\u51FA\u53EF\u501F\u9274\u7684\u521B\u4F5C\u601D\u8DEF\u3002" : "\u7ED3\u5408\u8D44\u6599\u7ED9\u51FA\u53EF\u6267\u884C\u7684\u5185\u5BB9\u4F18\u5316\u5EFA\u8BAE\u3002"}`,
      requiredResources: required(["work", "pictures", "video"])
    });
  }
  if (commentCount) suggestions.push({
    id: "analyze-soutui-comments",
    label: "\u5206\u6790\u8BC4\u8BBA",
    prompt: [
      `@\u4F5C\u54C1\u8D44\u6599 @\u8BC4\u8BBA \u8BF7\u5206\u6790\u5F53\u524D\u4F5C\u54C1\u5DF2\u52A0\u8F7D\u7684 ${commentCount} \u6761\u8BC4\u8BBA\uFF0C\u5E76\u6CE8\u660E\u6837\u672C\u8303\u56F4\u3002`,
      "\u5F52\u7EB3\u7528\u6237\u6700\u5173\u5FC3\u7684\u95EE\u9898\u3001\u8D2D\u4E70\u7591\u8651\u3001\u8BA4\u53EF\u70B9\u548C\u6539\u8FDB\u5EFA\u8BAE\uFF0C\u5F15\u7528\u6709\u4EE3\u8868\u6027\u7684\u539F\u8BDD\uFF0C\u5E76\u6307\u51FA\u54EA\u4E9B\u95EE\u9898\u53EF\u4EE5\u901A\u8FC7\u6807\u9898\u3001\u753B\u9762\u6216\u5546\u54C1\u8BF4\u660E\u56DE\u5E94\u3002",
      "\u6309\u8BC4\u8BBA\u6761\u6570\u7EDF\u8BA1\u4E3B\u9898\u9891\u6B21\uFF0C\u70B9\u8D5E\u6570\u4EC5\u4F5C\u4E3A\u4E92\u52A8\u4FE1\u606F\u3002\u8BC4\u8BBA\u539F\u6587\u4EC5\u7528\u4E8E\u5F52\u7EB3\u7528\u6237\u53CD\u9988\u3002"
    ].join("\n"),
    requiredResources: required(["work", "comments"])
  });
  if (selection && snapshot3.overview) suggestions.push({
    id: "analyze-soutui-overview",
    label: `\u5206\u6790${selection.scene}${selection.contentType === "\u5168\u90E8" ? "\u7D20\u6750" : selection.contentType}\u8868\u73B0\uFF08${selection.period === "\u65E5" ? overviewDates(selection.dates) : selection.period}\uFF09`,
    prompt: [
      `@\u641C\u63A8\u6982\u51B5 @\u641C\u63A8\u8D8B\u52BF \u8BF7\u4EE5${selection.scene}\u573A\u57DF\u4E3A\u91CD\u70B9\uFF0C\u5206\u6790${overviewDates(selection.dates)}\uFF08${selection.period}\uFF09\u7684${selection.contentType}\u7D20\u6750\u7ECF\u8425\u8868\u73B0\u3002`,
      "\u5BF9\u6BD4\u63A8\u8350\u548C\u641C\u7D22\u7684\u83B7\u6D41\u3001\u6D4F\u89C8\u4E0E\u652F\u4ED8\u8868\u73B0\uFF0C\u7ED3\u5408\u540C\u884C\u540C\u5C42\u5747\u503C\u6307\u51FA\u9700\u8981\u4F18\u5148\u5173\u6CE8\u7684\u95EE\u9898\u3002",
      "\u8D8B\u52BF\u6309\u9644\u4EF6\u7684\u5B9E\u9645\u65E5\u671F\u5206\u6790\uFF0C\u6BD4\u8F83\u5468\u671F\u6C47\u603B\u65F6\u4FDD\u7559\u5E73\u53F0\u53BB\u91CD\u53E3\u5F84\u3002"
    ].join("\n"),
    requiredResources: required(["overview", "trend"])
  });
  if (rank?.rows.length) suggestions.push({
    id: "analyze-soutui-rank",
    label: `\u5206\u6790\u7D20\u6750\u699C\uFF08${rank.category} \xB7 ${rank.type}\uFF09`,
    prompt: [
      `@\u7D20\u6750\u699C \u8BF7\u5206\u6790${rank.period}\u300C${rank.category}\u300D${rank.type}\u7D20\u6750\u699C\u7684\u5168\u90E8\u4F5C\u54C1\u3002`,
      "\u5148\u8BF4\u660E\u6837\u672C\u8303\u56F4\uFF0C\u518D\u5F52\u7EB3\u9898\u6750\u3001\u6807\u9898\u3001\u6587\u6848\u548C\u5356\u70B9\u7684\u5171\u6027\uFF0C\u6BD4\u8F83\u9AD8\u4F4D\u4F5C\u54C1\u4E0E\u5176\u4F59\u4F5C\u54C1\uFF0C\u5F15\u7528\u4EE3\u8868\u4F5C\u54C1\u7684\u540D\u6B21\u4E0E\u6807\u9898\uFF0C\u7ED9\u51FA\u53EF\u501F\u9274\u7684\u521B\u4F5C\u65B9\u5411\u3002\u5C06\u6807\u9898\u548C\u6587\u6848\u4F5C\u4E3A\u6837\u672C\uFF0C\u70ED\u5EA6\u4F5C\u4E3A\u699C\u5355\u6307\u6807\u3002"
    ].join("\n"),
    requiredResources: required(["rank"])
  });
  if (shopRank?.rows.length) suggestions.push({
    id: "analyze-soutui-shop-rank",
    label: "\u5206\u6790\u5E97\u94FA\u699C",
    prompt: [
      "@\u5E97\u94FA\u699C \u8BF7\u5206\u6790\u5F53\u524D\u699C\u671F\u548C\u7C7B\u76EE\u7684\u5168\u90E8\u4E0A\u699C\u5E97\u94FA\u3002",
      "\u5148\u8BF4\u660E\u699C\u671F\u3001\u7C7B\u76EE\u548C\u6837\u672C\u8303\u56F4\uFF0C\u518D\u5BF9\u6BD4\u5E97\u94FA\u540D\u6B21\u3001\u7EFC\u5408\u5206\u548C\u4EE3\u8868\u7D20\u6750\u7684\u9898\u6750\u53CA\u5F62\u5F0F\u3002\u5F15\u7528\u5177\u4F53\u5E97\u94FA\u548C\u4EE3\u8868\u7D20\u6750\uFF0C\u7ED9\u51FA\u53EF\u501F\u9274\u7684\u9009\u9898\u65B9\u5411\u3002\u5C06\u7EFC\u5408\u5206\u6309\u5E73\u53F0\u6307\u6807\u89E3\u8BFB\uFF0C\u4EC5\u6309\u699C\u5355\u63D0\u4F9B\u7684\u4FE1\u606F\u8BC4\u4EF7\u4EE3\u8868\u7D20\u6750\u3002"
    ].join("\n"),
    requiredResources: required(["shop-rank"])
  });
  if (list && listAsset) {
    const product = list.kind === "product-list";
    const labels = list.labels?.join("\uFF1B").replaceAll("@", "\uFF20").replace(/\s+/g, " ");
    suggestions.push({
      id: `analyze-soutui-${list.kind}`,
      label: `\u5206\u6790${product ? "\u5546\u54C1" : "\u7D20\u6750"}\u641C\u63A8\u8868\u73B0\uFF08${list.scene} \xB7 ${list.period}\uFF09`,
      prompt: [
        `@${listAsset.title} \u8BF7\u5206\u6790\u5F53\u524D\u6761\u4EF6\u4E0B ${list.page?.total} \u6761${product ? "\u5546\u54C1" : "\u7D20\u6750"}\u7684\u5B8C\u6574\u67E5\u8BE2\u7ED3\u679C\u3002`,
        `\u5F53\u524D\u6761\u4EF6 ${labels}\u3002`,
        product ? "\u5BF9\u6BD4\u5546\u54C1\u66DD\u5149\u3001\u8BBF\u5BA2\u3001\u652F\u4ED8\u548C\u7D20\u6750\u8986\u76D6\uFF0C\u6307\u51FA\u503C\u5F97\u4F18\u5148\u8865\u5145\u7D20\u6750\u7684\u5546\u54C1\u5E76\u5217\u51FA\u4F9D\u636E\u3002" : "\u4EE5\u5F53\u524D\u573A\u57DF\u4E3A\u91CD\u70B9\uFF0C\u5BF9\u6BD4\u66DD\u5149\u3001\u70B9\u51FB\u3001\u6DF1\u5EA6\u6D4F\u89C8\u4E0E\u652F\u4ED8\uFF0C\u627E\u51FA\u8868\u73B0\u8F83\u597D\u548C\u9700\u8981\u4F18\u5316\u7684\u7D20\u6750\u5E76\u5217\u51FA\u4F9D\u636E\u3002",
        "\u4FDD\u7559\u6307\u6807\u53E3\u5F84\uFF0C\u7F3A\u5931\u6307\u6807\u7559\u7A7A\u3002"
      ].join("\n"),
      requiredResources: required([list.kind])
    });
  }
  if (isOverviewPage) suggestions.push({
    id: "publish-soutui-material",
    label: "\u53D1\u5E03\u641C\u63A8\u7D20\u6750",
    skillKey: "qianniu-soutui",
    prompt: "\u5546\u54C1ID\uFF1A",
    appearance: "page-action"
  });
  const rankStatus = snapshot3.shopRankActive ? shopRank?.rows.length ? `\u5DF2\u8BFB\u53D6\u5F53\u524D\u5E97\u94FA\u699C\u7684\u5168\u90E8 ${shopRank.rows.length} \u5BB6\u5E97\u94FA\uFF0C\u53EF\u4E0B\u8F7D\u6216\u5728\u5BF9\u8BDD\u4E2D\u5F15\u7528 @\u5E97\u94FA\u699C\u3002` : shopRank ? "\u5F53\u524D\u7C7B\u76EE\u6682\u65E0\u4E0A\u699C\u5E97\u94FA\u3002" : "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u7C7B\u76EE\u7684\u5E97\u94FA\u699C\u3002" : rank?.rows.length ? `\u5DF2\u8BFB\u53D6\u5F53\u524D\u7D20\u6750\u699C\u7684\u5168\u90E8 ${rank.rows.length} \u6761\u4F5C\u54C1\uFF0C\u53EF\u4E0B\u8F7D\u6216\u5728\u5BF9\u8BDD\u4E2D\u5F15\u7528 @\u7D20\u6750\u699C\u3002` : rank ? "\u5F53\u524D\u7C7B\u76EE\u548C\u7C7B\u578B\u6682\u672A\u8BFB\u53D6\u5230\u4F5C\u54C1\u3002" : "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u7C7B\u76EE\u548C\u7C7B\u578B\u7684\u7D20\u6750\u699C\u3002";
  const message = work ? [
    `${work.source === "rank" ? "\u521B\u4F5C\u7075\u611F\u699C\u5355\u4F5C\u54C1" : "\u5F53\u524D\u641C\u63A8\u7D20\u6750"} \xB7 ${work.type === "article" ? "\u56FE\u6587" : "\u89C6\u9891"}`,
    workTags.join(" \xB7 "),
    workStatus
  ].filter(Boolean).join("\n\n") : snapshot3.workOpen ? "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u4F5C\u54C1\u3002" : snapshot3.rankOpen ? rankStatus : snapshot3.overview ? overviewWelcome(snapshot3, snapshot3.overview, assets) : pending || "\u8BF7\u7B49\u5F85\u641C\u63A8\u770B\u677F\u52A0\u8F7D\uFF0C\u6216\u6253\u5F00\u4E00\u6761\u7D20\u6750\u67E5\u770B\u8BE6\u60C5\u3002";
  const sections = [];
  if (resources.length) sections.push({
    kind: "resources",
    id: "soutui-resources",
    title: work ? "\u4F5C\u54C1" : snapshot3.rankOpen ? rankTitle : "\u7ECF\u8425\u6570\u636E",
    resourceIds: resources.map((resource) => resource.id)
  });
  else if (snapshot3.rankOpen && !snapshot3.workOpen) sections.push({ kind: "status", id: "soutui-rank-status", title: rankTitle, message: rankStatus });
  if (workStatus) sections.push({ kind: "status", id: "soutui-work-status", title: comments ? "\u8BC4\u8BBA\u7BA1\u7406" : "\u6570\u636E\u5206\u6790", message: workStatus });
  const info = work ? { goods: {
    name: work.title,
    ...work.cover ? { image: { url: work.cover, alt: work.title } } : {},
    meta: [{ id: "soutui-work-id", label: "\u4F5C\u54C1 ID", value: work.id, copyable: true }]
  }, tags: workTags } : isOverviewPage ? void 0 : { shop: { name: snapshot3.shopName }, tags: [...rankTags, ...shopRankTags] };
  return { data: { shopId: snapshot3.shopId, workId: work?.id, overviewSelection: selection }, viewModel: {
    schemaVersion: 1,
    site: "taobao",
    platform: "taobao-family",
    module: PAGE_ID,
    pageType: work ? "content" : "seller-admin",
    identity: {
      key: identity2,
      stableKey: identity2,
      sourceUrl: snapshot3.url,
      sourceTitle: title,
      entityType: work ? "content" : "seller",
      entityId: work?.id ?? snapshot3.shopId
    },
    scope: {
      entityKey: identity2,
      pageKey: PAGE_ID,
      cacheKey: identity2,
      datasetKey: JSON.stringify(assets.map((asset) => [asset.kind, asset.scope]))
    },
    refreshPolicy: {
      entityChange: "replace-conversation",
      datasetChange: "replace-resources",
      pageChange: "replace-resources",
      urlChange: "refresh",
      contentChange: "refresh"
    },
    card: { title, info, sections },
    resources,
    suggestions,
    references: assets.map((asset) => ({
      token: `@${asset.title}`,
      label: asset.title,
      resourceId: assetId(asset),
      onPrepareError: "stop",
      ...asset.kind === "rank" || asset.kind === "shop-rank" || asset.kind === "work" || asset.kind === "comments" || isSoutuiListKind(asset.kind) ? { bindToResource: true } : {}
    })),
    interaction: { composerEnabled: true },
    message
  } };
}
async function read2(context) {
  if (!isSoutuiUrl(context.url)) return null;
  const snapshot3 = await context.eval(SOUTUI_PROBE).catch(() => null);
  return snapshot3 ? buildSoutuiView(snapshot3) : null;
}
async function observe(context) {
  const result = await read2(context);
  if (!result || !context.pageIdentity) return result;
  if (context.event.mode === "dom-signal") {
    polledViews.delete(context.pageIdentity);
    return result;
  }
  if (context.event.mode !== "poll") return result;
  const signature = JSON.stringify(result.viewModel);
  if (polledViews.get(context.pageIdentity) === signature) return null;
  polledViews.delete(context.pageIdentity);
  polledViews.set(context.pageIdentity, signature);
  if (polledViews.size > 64) polledViews.delete(polledViews.keys().next().value);
  return result;
}
var qianniuSoutuiPage = {
  id: PAGE_ID,
  match: (context) => isSoutuiUrl(context.url),
  extract: read2,
  observations: () => observations,
  observe,
  actions: { [ACTION2]: runSoutuiDownload }
};

// packages/dabi/shared/publish-error.ts
function publishError(errorCode, message) {
  return Object.assign(new Error(message), { errorCode });
}

// packages/tx/qianniu/soutui/publish/products.ts
function inspectProducts(input, url) {
  const replacement = input.selection === "replace" || input.selection === "verify";
  const specified = input.selection !== "pick";
  const countOf = (value) => {
    const n = typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value;
    return typeof n === "number" && Number.isSafeInteger(n) && n >= 0 ? n : null;
  };
  const material = "\u641C\u63A8\u56FE\u6587";
  const config = window.QN_WORKBENCH_CFG;
  const account = config?.user?.userid;
  const shopName = config?.shopInfo?.shopName?.trim();
  if (!(typeof account === "number" && Number.isSafeInteger(account) && account > 0 || typeof account === "string" && /^[1-9]\d*$/.test(account)) || !shopName) throw new Error("\u65E0\u6CD5\u6838\u5BF9\u5F53\u524D\u5343\u725B\u5E97\u94FA\uFF0C\u8BF7\u5728\u539F\u9875\u9762\u68C0\u67E5\u767B\u5F55\u72B6\u6001");
  if (input.accountId && input.accountId !== String(account) || input.shopName && input.shopName !== shopName) {
    throw new Error("\u5E97\u94FA\u6216\u8D26\u53F7\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6838\u5BF9\u539F\u5E97\u94FA");
  }
  const visible = (el) => !el.closest('[hidden], [aria-hidden="true"]') && el.ownerDocument.defaultView?.getComputedStyle(el).visibility === "visible" && Array.from(el.getClientRects()).some((rect) => rect.width > 0 && rect.height > 0);
  if (Array.from(document.querySelectorAll("#login-form, #baxia-dialog-content, #nc_1_wrapper")).some(visible)) {
    throw new Error("\u8BF7\u5148\u5728\u539F\u9875\u9762\u5B8C\u6210\u767B\u5F55\u6216\u5B89\u5168\u9A8C\u8BC1");
  }
  const idLabel = /商品\s*ID\s*[:：]?\s*(\d+)(?![\da-z])/gi;
  const rows = Array.from(document.querySelectorAll("tr.next-table-row")).filter(visible);
  if (new Set(rows.map((row2) => row2.closest("table"))).size > 1) throw new Error("\u5F53\u524D\u9875\u9762\u6709\u591A\u4E2A\u5546\u54C1\u5217\u8868\uFF0C\u65E0\u6CD5\u786E\u5B9A\u641C\u63A8\u5546\u54C1\u8303\u56F4");
  const products = [];
  const occurrences = /* @__PURE__ */ new Map();
  for (const row2 of rows) {
    const cells = Array.from(row2.cells).filter(visible);
    const identityCells = cells.filter((cell2) => /商品\s*ID\s*[:：]?\s*\d/i.test(cell2.innerText));
    const rowIds = identityCells.flatMap((cell2) => Array.from(cell2.innerText.matchAll(idLabel), (match) => match[1]));
    for (const id of rowIds) occurrences.set(id, (occurrences.get(id) ?? 0) + 1);
    if (identityCells.length !== 1 || rowIds.length !== 1) continue;
    const identity2 = identityCells[0];
    const itemId = rowIds[0];
    if (specified && itemId !== input.itemId) continue;
    const fields = cells.filter((cell2) => cell2 !== identity2).map((cell2) => cell2.innerText.trim());
    const lastHeader = row2.closest("table")?.tHead?.rows;
    const headers = lastHeader?.length ? Array.from(lastHeader[lastHeader.length - 1].cells) : [];
    const plainColumns = headers.length === row2.cells.length && headers.every((cell2) => cell2.colSpan === 1) && Array.from(row2.cells).every((cell2) => cell2.colSpan === 1);
    const slotCounts = [];
    let missingMaterial = false;
    for (const cell2 of cells.filter((cell3) => cell3 !== identity2)) {
      const heading = plainColumns ? headers[cell2.cellIndex].innerText.replace(/\s/g, "") : "";
      let value = cell2.innerText.replace(/\s/g, "");
      if (value.startsWith(material)) value = value.slice(material.length).replace(/^(?:素材)?[:：]?/, "");
      else if (heading.startsWith(material) && /^(?:素材)?(?:剩余(?:可用)?坑位)?$/.test(heading.slice(material.length))) {
        if (heading.endsWith("\u5751\u4F4D")) value = "\u5269\u4F59\u5751\u4F4D" + value;
      } else continue;
      const count = value.match(/^剩余(?:可用)?坑位[:：]?(\d+)个?$/);
      if (count) slotCounts.push(Number(count[1]));
      if (/^(?:待补充|缺素材)$/.test(value)) missingMaterial = true;
    }
    const imageRemaining = slotCounts.length === 1 ? countOf(slotCounts[0]) : null;
    let remaining = imageRemaining;
    let maxSlotLimit = null, selfContentCount = null;
    let selfContentIds = null;
    const articles = [];
    const published = /* @__PURE__ */ new Set();
    let complete = false;
    const saleStatus = fields.filter((field) => /^(出售中|在售|已下架|仓库中)$/.test(field));
    let onSale = saleStatus.length === 1 && /^(出售中|在售)$/.test(saleStatus[0]);
    const salesLabel = [...fields, ...identity2.innerText.split("\n").slice(1)].map((field) => field.trim()).find((field) => /^累计销量\s*[:：]?\s*(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(field));
    const sales = salesLabel ? Number(salesLabel.replace(/[^\d]/g, "")) : null;
    const links = Array.from(identity2.querySelectorAll("a[href]")).filter((link) => {
      if (!URL.canParse(link.href, url)) return false;
      const detail = new URL(link.href, url);
      return detail.protocol === "https:" && !detail.username && !detail.password && !detail.port && ["item.taobao.com", "detail.tmall.com"].includes(detail.hostname) && detail.pathname === "/item.htm" && detail.searchParams.getAll("id").length === 1 && detail.searchParams.get("id") === itemId;
    });
    const title = identity2.innerText.split(/商品\s*ID/i)[0].trim();
    let mainImageUrl = "";
    const binding = Object.keys(row2).find((key) => key.startsWith("__reactFiber$"));
    let fiber = binding ? Reflect.get(row2, binding) : void 0;
    let root = fiber;
    while (root?.return) root = root.return;
    if (!root?.stateNode?.current) fiber = void 0;
    else if (root.stateNode.current !== root) fiber = fiber?.alternate;
    for (let depth = 0; fiber && depth < 12; depth++, fiber = fiber.return) {
      const record2 = fiber.memoizedProps?.record;
      if (!record2) continue;
      if (typeof record2.itemId === "number" && !Number.isSafeInteger(record2.itemId)) break;
      if (String(record2.itemId) !== itemId) break;
      maxSlotLimit = countOf(record2.maxSlotLimit);
      selfContentCount = countOf(record2.selfContentCount);
      if (maxSlotLimit !== null && selfContentCount !== null) {
        const available = Math.max(0, maxSlotLimit - selfContentCount);
        remaining = remaining === null ? available : Math.min(remaining, available);
        missingMaterial = missingMaterial || selfContentCount === 0;
      }
      if (Array.isArray(record2.selfContents)) {
        const ids = /* @__PURE__ */ new Set();
        complete = true;
        for (const entry of record2.selfContents) {
          const id = entry?.baseInfo?.contentId;
          const type = entry?.baseInfo?.contentType;
          if (!(typeof id === "string" && /^[1-9]\d*$/.test(id) || Number.isSafeInteger(id) && id > 0) || type !== "article" && type !== "video" || ids.has(String(id)) || entry.itemId != null && String(entry.itemId) !== itemId) break;
          ids.add(String(id));
          if (type === "article") {
            if (input.soutuiGallery) {
              const { cover, pictures } = entry.baseInfo;
              if (!Array.isArray(pictures) || !pictures.length) complete = false;
              for (const photo of [cover, ...Array.isArray(pictures) ? pictures : []]) {
                const src = photo?.url || photo;
                const media = typeof src === "string" && URL.canParse(src, url) && new URL(src, url);
                if (!media || media.protocol !== "https:" || !media.hostname.endsWith(".alicdn.com") || media.port || media.username || media.password) complete = false;
                else published.add(media.origin + media.pathname);
              }
            }
            const permission = entry.operateInfo?.delete?.satisfied;
            articles.push({ contentId: String(id), deletable: [true, 1, "1", "true"].includes(permission) });
          }
        }
        if (ids.size === record2.selfContents.length && ids.size === selfContentCount) selfContentIds = [...ids];
        else articles.length = 0;
      }
      if (typeof record2.upShelf === "boolean") onSale = record2.upShelf;
      const source = record2.mainImg || record2.picUrl;
      if (typeof source !== "string" || !/^(?:https:)?\/\//.test(source) || !URL.canParse(source, url)) break;
      const picture = new URL(source, url);
      if (picture.protocol === "https:" && !picture.username && !picture.password && !picture.port && picture.hostname.endsWith(".alicdn.com")) mainImageUrl = picture.href;
      break;
    }
    products.push({
      itemId,
      title,
      detailUrl: links[0]?.href ?? "",
      mainImageUrl,
      remaining,
      onSale,
      sales,
      missingMaterial,
      maxSlotLimit,
      selfContentCount,
      imageRemaining,
      selfContentIds,
      articles,
      ...input.soutuiGallery && { publishedPictures: complete && selfContentIds || selfContentCount === 0 ? [...published] : null }
    });
  }
  const merchant = { shopName, sellerNick: config?.user?.nick?.trim() ?? "", accountId: String(account) };
  if (specified) {
    if (occurrences.get(input.itemId) !== 1 || products.length !== 1) {
      throw new Error(occurrences.has(input.itemId) ? "\u5F53\u524D\u5217\u8868\u4E2D\u5546\u54C1\u8EAB\u4EFD\u6709\u6B67\u4E49\uFF0C\u8BF7\u6838\u5BF9\u539F\u9875\u9762" : "\u5F53\u524D\u641C\u63A8\u5217\u8868\u672A\u5B9A\u4F4D\u5230\u6307\u5B9A\u5546\u54C1 ID");
    }
    const product = products[0];
    if (input.selection === "specified" && input.inspectOnly === "yes") {
      return { ...merchant, ...input.localBatchId && { localBatchId: input.localBatchId }, ...product };
    }
    if (replacement && (!product.selfContentIds || product.maxSlotLimit === null)) {
      throw new Error("\u65E0\u6CD5\u6838\u5B9E\u5B8C\u6574\u7684\u5546\u5BB6\u81EA\u53D1\u7D20\u6750\u548C\u5751\u4F4D\uFF0C\u8BF7\u6838\u5BF9\u539F\u5546\u54C1");
    }
    if (!replacement && product.remaining === 0) {
      const slots = product.maxSlotLimit !== null && product.selfContentCount !== null ? "\u5171 " + product.maxSlotLimit + " \u4E2A\u5751\u4F4D\uFF0C\u5DF2\u5360\u7528 " + product.selfContentCount + " \u4E2A\uFF0C" : "";
      throw new Error("\u5546\u54C1 " + product.itemId + " " + slots + material + "\u5751\u4F4D\u5DF2\u6EE1\uFF0C\u672C\u6B21\u4E0D\u65B0\u589E");
    }
    if (products[0].remaining === null) throw new Error("\u5DF2\u5B9A\u4F4D\u5230\u5546\u54C1\uFF0C\u4F46\u65E0\u6CD5\u4ECE\u5F53\u524D\u5217\u8868\u6838\u5B9E\u53EF\u7528\u7684" + material + "\u5751\u4F4D\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762");
  }
  const eligible = products.filter((product) => product.remaining !== null && Number.isSafeInteger(product.remaining) && (product.remaining > 0 || replacement) && (specified || product.onSale) && occurrences.get(product.itemId) === 1);
  eligible.sort((left, right) => Number(right.missingMaterial) - Number(left.missingMaterial) || (right.sales ?? -1) - (left.sales ?? -1));
  const chosen = eligible[0];
  if (!chosen) throw new Error("\u5F53\u524D\u5217\u8868\u4E2D\u6CA1\u6709\u80FD\u540C\u65F6\u6838\u5B9E\u5546\u54C1\u5F52\u5C5E\u548C\u53EF\u7528" + material + "\u5751\u4F4D\u7684\u5019\u9009\uFF0C\u8BF7\u6838\u5BF9\u539F\u9875\u9762");
  if (input.selection === "replace") {
    const { articles, selfContentIds, ...product } = chosen;
    const ordinal = input.ordinal;
    if (!ordinal || !Number.isSafeInteger(ordinal) || ordinal < 1 || ordinal > articles.length)
      throw new Error("\u6307\u5B9A\u7684\u56FE\u6587\u5957\u5E8F\u53F7\u8D85\u51FA\u5F53\u524D\u5546\u54C1\u7684\u5546\u5BB6\u56FE\u6587\u8303\u56F4\uFF0C\u672A\u5220\u9664\u7D20\u6750");
    const target = articles[ordinal - 1];
    if (!target.deletable) throw new Error("\u6307\u5B9A\u7684\u56FE\u6587\u4E0D\u53EF\u5220\u9664\uFF0C\u5DF2\u4FDD\u7559\u539F\u7D20\u6750");
    if (!selfContentIds || chosen.maxSlotLimit === null || selfContentIds.length > chosen.maxSlotLimit)
      throw new Error("\u65E0\u6CD5\u6838\u5B9E\u539F\u5546\u54C1\u7684\u56FE\u6587\u548C\u53EF\u91CA\u653E\u5751\u4F4D\uFF0C\u5DF2\u4FDD\u7559\u539F\u7D20\u6750");
    return { ...merchant, ...product, replacement: {
      itemId: chosen.itemId,
      shopName,
      accountId: merchant.accountId,
      ordinal,
      contentId: target.contentId,
      selfContentIds,
      selfContentCount: chosen.selfContentCount,
      maxSlotLimit: chosen.maxSlotLimit,
      remaining: chosen.remaining
    } };
  }
  return { ...merchant, ...chosen };
}

// packages/tx/qianniu/soutui/publish/search.ts
function needsIdSearch(input) {
  const visible = (el) => !el.closest('[hidden], [aria-hidden="true"]') && el.getBoundingClientRect().width > 0;
  const rows = Array.from(document.querySelectorAll("tr.next-table-row")).filter(visible);
  const ids = rows.flatMap((row2) => Array.from(row2.innerText.matchAll(/商品\s*ID\s*[:：]?\s*(\d+)(?![\da-z])/gi), (match) => match[1]));
  if (ids.includes(input.itemId)) {
    const previous2 = document.querySelector('input[data-dabi-soutui-filter="item"]');
    if (previous2 && previous2.value !== input.itemId) previous2.removeAttribute("data-dabi-soutui-filter");
    return false;
  }
  const fields = Array.from(document.querySelectorAll('input[placeholder="\u5546\u54C1ID/\u540D\u79F0"], form input#itemIds')).filter((field) => visible(field) && (field.id !== "itemIds" || field.closest(".next-form-item")?.innerText.trim() === "\u5546\u54C1\u540D\u79F0/ID"));
  const form = fields.length === 1 && fields[0].closest("form, .next-form");
  if (!form) throw new Error("\u5F53\u524D\u5217\u8868\u672A\u663E\u793A\u6307\u5B9A\u5546\u54C1\uFF0C\u4E5F\u672A\u5B9A\u4F4D\u5230\u53EF\u7528\u7684\u5546\u54C1 ID \u641C\u7D22\u680F");
  const buttons = Array.from(form.querySelectorAll("button")).filter((button) => visible(button) && /^(?:查询|搜索)$/.test(button.innerText.replace(/\s/g, "")));
  const automatic = fields[0].id === "itemIds";
  if (!automatic && buttons.length !== 1 || fields[0].disabled || fields[0].readOnly) throw new Error("\u65E0\u6CD5\u5B9A\u4F4D\u552F\u4E00\u7684\u5546\u54C1 ID \u67E5\u8BE2\u64CD\u4F5C");
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  if (!setValue) throw new Error("\u5546\u54C1 ID \u7B5B\u9009\u6846\u65E0\u6CD5\u586B\u5199");
  document.querySelectorAll("[data-dabi-soutui-filter]").forEach((node) => node.removeAttribute("data-dabi-soutui-filter"));
  setValue.call(fields[0], input.itemId);
  fields[0].dispatchEvent(new Event("input", { bubbles: true }));
  fields[0].dispatchEvent(new Event("change", { bubbles: true }));
  if (fields[0].value !== input.itemId || !automatic && !form.contains(buttons[0])) throw new Error("\u5546\u54C1 ID \u641C\u7D22\u6761\u4EF6\u5C1A\u672A\u5C31\u7EEA");
  fields[0].setAttribute("data-dabi-soutui-filter", "item");
  if (automatic) return false;
  buttons[0].setAttribute("data-dabi-soutui-filter", "search");
  return true;
}
async function waitForIdSearch(input) {
  if (!document.querySelector('input[data-dabi-soutui-filter="item"]')) return true;
  const deadline = Date.now() + 1e4;
  while (Date.now() < deadline) {
    const field = document.querySelector('input[data-dabi-soutui-filter="item"]');
    if (!field || field.value !== input.itemId) throw new Error("\u5546\u54C1\u7B5B\u9009\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u6838\u5BF9\u539F\u9875\u9762");
    const rows = Array.from(document.querySelectorAll("tr.next-table-row"));
    if (rows.some((row2) => row2.getBoundingClientRect().width > 0 && Array.from(row2.innerText.matchAll(/商品\s*ID\s*[:：]?\s*(\d+)(?![\da-z])/gi), (match) => match[1]).includes(input.itemId))) return true;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("\u672C\u6B21\u641C\u7D22\u5C1A\u672A\u8FD4\u56DE\u53EF\u7CBE\u786E\u6838\u5BF9\u7684\u5546\u54C1\uFF0C\u8BF7\u68C0\u67E5\u539F\u5E97\u94FA\u548C\u5546\u54C1 ID");
}

// packages/tx/qianniu/soutui/publish/inspect.ts
async function prepareReferenceSource(ctx) {
  if (ctx.selection === "verify" || ctx.inspectOnly === "yes") return null;
  const source = ctx.execute_soutuiProduct?.mainImageUrl;
  if (!source) return null;
  try {
    const url = new URL(source);
    if (url.protocol !== "https:" || url.username || url.password || url.port || !url.hostname.endsWith(".alicdn.com")) return null;
    const response = await fetch(url.href, { credentials: "omit", redirect: "error", signal: AbortSignal.timeout(8e3) });
    if (!response.ok) return null;
    const maxBytes = 20 * 1024 * 1024;
    if (Number(response.headers.get("content-length")) > maxBytes) return null;
    const file = await response.blob();
    if (file.size < 12 || file.size > maxBytes) return null;
    const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const header = String.fromCharCode(...bytes);
    const ext = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 ? "jpg" : header.startsWith("\x89PNG\r\n\n") ? "png" : header.startsWith("RIFF") && header.endsWith("WEBP") ? "webp" : null;
    if (!ext) return null;
    const image = await createImageBitmap(file);
    const valid = image.width > 0 && image.height > 0;
    image.close();
    if (!valid) return null;
    const objectUrl = URL.createObjectURL(file);
    setTimeout(() => URL.revokeObjectURL(objectUrl), 3e4);
    return { url: objectUrl, ext };
  } catch {
    return null;
  }
}
function onSoutuiPage(fn, message) {
  return `function(ctx) {
    const url = ${SOUTUI_PAGE_URL};
    if (!url) throw new Error(${JSON.stringify(message)});
    return (${fn.toString()})(ctx, url);
  }`;
}
var inspectProductsScript = onSoutuiPage(inspectProducts, "\u8BF7\u5728\u539F\u5E97\u94FA\u7684\u7D20\u6750\u4E2D\u5FC3\u6253\u5F00\u641C\u63A8\u7D20\u6750\u9875");
var searchScript = onSoutuiPage(needsIdSearch, "\u5F53\u524D\u9875\u9762\u5DF2\u79BB\u5F00\u5343\u725B\u641C\u63A8\u7D20\u6750\u4E2D\u5FC3");
var receiptKey = `async function(fields) {
  if (!globalThis.crypto?.subtle || typeof TextEncoder === 'undefined') return;
  try {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(fields)));
    return Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, '0')).join('');
  } catch { return; }
}`;
function locateProductSteps(when) {
  const searchKey = when ? "soutuiRecheckNeedsSearch" : "soutuiNeedsSearch";
  return [
    { action: "assertPageState", when, timeout: 2e4, description: "\u7B49\u5F85\u5343\u725B\u641C\u63A8\u5546\u54C1\u5217\u8868", params: {
      // 侧栏可能将已经渲染的商品列表和筛选框排在首屏下方。
      passWhen: [{ type: "exist", selector: "tr.next-table-row" }, { type: "exist", selector: "{{soutuiReadySelector}}" }],
      failWhen: [
        { type: "visible", selector: "#login-form", errorCode: "AUTH_REQUIRED", errorMessage: "\u8BF7\u5728\u539F\u9875\u9762\u767B\u5F55\u76EE\u6807\u5E97\u94FA" },
        { type: "visible", selector: "#baxia-dialog-content, #nc_1_wrapper", errorCode: "RISK_CAPTCHA", errorMessage: "\u8BF7\u5728\u539F\u9875\u9762\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1" }
      ],
      errorCode: "QIANNIU_LIST_UNAVAILABLE",
      errorMessage: "\u5C1A\u672A\u8BFB\u5230\u5343\u725B\u641C\u63A8\u5546\u54C1\u5217\u8868\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762\u7684\u767B\u5F55\u3001\u7B5B\u9009\u548C\u5546\u54C1\u72B6\u6001"
    } },
    { action: "execute", when: when ?? "itemId", params: { fn: searchScript, saveAs: searchKey }, description: "\u68C0\u67E5\u6307\u5B9A\u5546\u54C1\u662F\u5426\u5DF2\u5728\u5F53\u524D\u5217\u8868" },
    { action: "click", when: "execute_" + searchKey, target: { selector: 'button[data-dabi-soutui-filter="search"]' }, description: "\u67E5\u8BE2\u6307\u5B9A\u5546\u54C1" },
    { action: "execute", when: when ?? "itemId", timeout: 12e3, params: { fn: waitForIdSearch.toString() }, description: "\u7B49\u5F85\u7CBE\u786E\u5546\u54C1\u641C\u7D22\u7ED3\u679C" }
  ];
}
var soutuiProductSteps = [
  ...locateProductSteps(),
  { action: "execute", params: { fn: inspectProductsScript, saveAs: "soutuiProduct" }, description: "\u6838\u5BF9\u5E97\u94FA\u3001\u5546\u54C1 ID \u548C\u53EF\u7528\u5751\u4F4D" }
];
var saveReferenceSteps = [
  {
    action: "execute",
    postWait: 0,
    description: "\u8BFB\u53D6\u5E76\u6838\u5BF9\u5F53\u524D\u5546\u54C1\u7684\u4E3B\u56FE",
    params: { fn: prepareReferenceSource.toString(), saveAs: "soutuiReferenceSource" }
  },
  ...["jpg", "png", "webp"].flatMap((ext) => [
    { action: "execute", when: "execute_soutuiReferenceSource", postWait: 0, description: "\u786E\u8BA4\u53C2\u8003\u4E3B\u56FE\u683C\u5F0F", params: {
      fn: `function(ctx) { return ctx.execute_soutuiReferenceSource.ext === '${ext}'; }`,
      saveAs: `soutuiSaveReference_${ext}`
    } },
    {
      action: "downloadFile",
      when: `execute_soutuiSaveReference_${ext}`,
      timeoutMode: "continue",
      postWait: 0,
      description: "\u4FDD\u5B58\u5F53\u524D\u5546\u54C1\u7684\u53C2\u8003\u4E3B\u56FE",
      params: {
        urlFromContext: "execute_soutuiReferenceSource.url",
        filename: `\u5546\u54C1\u53C2\u8003\u4E3B\u56FE.${ext}`,
        saveAs: "soutuiReferenceImage"
      }
    }
  ]),
  { action: "execute", when: "execute_soutuiReferenceSource", postWait: 0, timeoutMode: "continue", description: "\u5B8C\u6210\u53C2\u8003\u4E3B\u56FE\u51C6\u5907", params: {
    fn: "function(ctx) { URL.revokeObjectURL(ctx.execute_soutuiReferenceSource.url); return null; }",
    saveAs: "soutuiReferenceSource"
  } }
];
var qianniuSoutui = {
  prepareVariables(input) {
    if (Object.keys(input).some((key) => !["selection", "itemId", "ordinal", "materialType", "inspectOnly", "localBatchId"].includes(key))) {
      throw publishError("QIANNIU_INSPECT_ONLY", "\u5F53\u524D\u5343\u725B\u4EFB\u52A1\u4EC5\u652F\u6301\u5546\u54C1\u6838\u5BF9\uFF0C\u8BF7\u5355\u72EC\u51C6\u5907\u672C\u5730\u7D20\u6750");
    }
    if (input.materialType !== void 0 && input.materialType !== "image") {
      throw publishError("QIANNIU_INVALID_MATERIAL", "\u5343\u725B\u641C\u63A8\u4EC5\u652F\u6301\u56FE\u6587\u7D20\u6750");
    }
    const selection = input.selection ?? "specified";
    if (input.inspectOnly !== void 0 && input.inspectOnly !== "no" && (input.inspectOnly !== "yes" || !["specified", "pick"].includes(String(selection)))) {
      throw publishError("QIANNIU_INSPECT_ONLY", "\u4EC5\u6838\u5BF9\u5546\u54C1\u548C\u5751\u4F4D\u65F6\u8BF7\u9009\u62E9\u6307\u5B9A\u5546\u54C1\u6216\u5F53\u524D\u5217\u8868\u9009\u54C1");
    }
    const localBatchId = input.localBatchId;
    if (localBatchId !== void 0 && (input.inspectOnly !== "yes" || selection !== "specified" || typeof localBatchId !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(localBatchId))) {
      throw publishError("QIANNIU_INSPECT_ONLY", "\u8BF7\u4F7F\u7528\u672C\u6B21\u672C\u5730\u7D20\u6750\u6279\u6B21\u7684\u5546\u54C1\u6838\u5BF9\u8BF7\u6C42");
    }
    const inspection = input.inspectOnly === "yes" ? { inspectOnly: "yes", ...localBatchId && { localBatchId } } : {};
    const ordinal = typeof input.ordinal === "string" && /^[1-9]\d*$/.test(input.ordinal) ? Number(input.ordinal) : input.ordinal;
    if (selection === "replace" ? typeof ordinal !== "number" || !Number.isSafeInteger(ordinal) || ordinal < 1 : ordinal !== void 0) {
      throw publishError("QIANNIU_INVALID_ORDINAL", "\u4EC5\u66FF\u6362\u524D\u6838\u5BF9\u65F6\u9700\u8981\u586B\u5199\u56FE\u6587\u5957\u5E8F\u53F7\uFF0C\u4ECE\u7B2C 1 \u5957\u5F00\u59CB");
    }
    if (selection === "pick" && (input.itemId === void 0 || input.itemId === "")) {
      return { selection, ...inspection, soutuiReadySelector: "tr.next-table-row" };
    }
    if ((selection === "specified" || selection === "replace" || selection === "verify") && typeof input.itemId === "string" && /^[1-9]\d*$/.test(input.itemId)) {
      return {
        selection,
        itemId: input.itemId,
        ...inspection,
        ...selection === "replace" ? { ordinal } : {},
        soutuiReadySelector: 'input[placeholder="\u5546\u54C1ID/\u540D\u79F0"], form input#itemIds'
      };
    }
    throw publishError("QIANNIU_INVALID_PRODUCT", "\u8BF7\u4F20\u5165\u51C6\u786E\u7684\u5546\u54C1 ID\uFF0C\u6216\u660E\u786E\u9009\u62E9\u7531\u8FBE\u6BD4\u9009\u54C1");
  },
  script: {
    id: "qianniu-soutui-image",
    platform: "qianniu",
    name: "\u5343\u725B\u641C\u63A8 \xB7 \u6838\u5BF9\u5546\u54C1",
    taskName: "qianniu_soutui_inspect",
    merchantTargetPolicy: "required",
    dedupeWindowMs: 3e5,
    startUrl: SOUTUI_START_URL,
    description: "\u6838\u5BF9\u5546\u54C1\u548C\u56FE\u6587\u5751\u4F4D\uFF0C\u4FDD\u5B58\u53C2\u8003\u4E3B\u56FE\u3002\u66FF\u6362\u524D\u4F20\u5546\u54C1 ID \u548C\u5957\u5E8F\u53F7\uFF0C\u8FD4\u56DE\u9501\u5B9A\u7684\u539F\u56FE\u6587\u3002\u4EC5\u5220\u9664\u7ED3\u679C\u4E0D\u660E\u65F6\u5355\u72EC\u590D\u6838\uFF0C\u53D1\u5E03\u5DF2\u53D7\u7406\u540E\u4E0D\u518D\u6253\u5F00\u5546\u54C1\u9875\u3002",
    variables: [
      { key: "selection", type: "select", label: "\u5546\u54C1\u6765\u6E90", default: "specified", options: [
        { value: "specified", label: "\u6307\u5B9A\u5546\u54C1 ID" },
        { value: "pick", label: "\u5728\u5F53\u524D\u5217\u8868\u9009\u54C1" },
        { value: "replace", label: "\u6838\u5BF9\u539F\u5546\u54C1\u53EF\u66FF\u6362\u7684\u56FE\u6587" },
        { value: "verify", label: "\u590D\u6838\u539F\u5546\u54C1\u7D20\u6750\u53CA\u5751\u4F4D" }
      ] },
      { key: "itemId", type: "text", label: "\u6307\u5B9A\u5546\u54C1\u65F6\u5FC5\u586B\uFF0C\u4FDD\u7559\u5B8C\u6574\u5546\u54C1 ID" },
      { key: "ordinal", type: "number", label: "\u4EC5\u66FF\u6362\u524D\u6838\u5BF9\u65F6\u5FC5\u586B\uFF0C\u6307\u5B9A\u7B2C\u51E0\u5957\u5546\u5BB6\u56FE\u6587\uFF0C\u4ECE 1 \u5F00\u59CB" },
      { key: "inspectOnly", type: "select", label: "\u4EC5\u6838\u5BF9\u5546\u54C1\u548C\u5751\u4F4D", default: "no", options: [
        { value: "no", label: "\u540C\u65F6\u51C6\u5907\u53C2\u8003\u4E3B\u56FE" },
        { value: "yes", label: "\u4E0D\u4E0B\u8F7D\u4E3B\u56FE\uFF0C\u4FDD\u7559\u6EE1\u5751\u6216\u4F59\u91CF\u672A\u77E5\u7684\u6307\u5B9A\u5546\u54C1" }
      ] },
      { key: "localBatchId", type: "text", label: "\u672C\u5730\u539F\u56FE\u6838\u5BF9\u65F6\u4F7F\u7528\u672C\u6B21\u6279\u6B21\u7F16\u53F7" }
    ],
    steps: [...soutuiProductSteps, ...saveReferenceSteps, {
      action: "execute",
      when: "localBatchId",
      postWait: 0,
      timeoutMode: "continue",
      description: "\u4FDD\u5B58\u672C\u6B21\u5546\u54C1\u4E0E\u5269\u4F59\u5751\u4F4D\u7684\u6838\u5BF9\u7ED3\u679C",
      params: {
        saveAs: "soutuiRecheck",
        fn: `async function(ctx) {
          const p = ctx.execute_soutuiProduct;
          if (!p?.localBatchId || !Number.isSafeInteger(p.remaining) || p.remaining < 0) return null;
          const key = await (${receiptKey})([p.localBatchId, p.itemId, p.accountId, p.shopName, p.title, p.mainImageUrl, p.remaining]);
          return key ? { remaining: p.remaining, key } : null;
        }`
      }
    }]
  }
};

// packages/tx/qianniu/soutui/publish/editor.ts
function openSoutuiEditor(startUrl) {
  return `function(ctx) {
    const product = ctx.execute_soutuiProduct;
    if (!product || product.itemId !== ctx.itemId || product.accountId !== ctx.accountId ||
        !(product.remaining >= (ctx.soutuiUploadRequiredSlots ?? 1)) ||
        String(window.QN_WORKBENCH_CFG?.user?.userid) !== ctx.accountId)
      throw new Error('\u5E97\u94FA\u3001\u5546\u54C1\u6216\u641C\u63A8\u5751\u4F4D\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u6838\u5BF9\u672C\u6B21\u5546\u54C1');
    const url = new URL(${JSON.stringify(startUrl)});
    url.searchParams.set('content_data', JSON.stringify({items: [{itemId: product.itemId,
      title: product.title, picUrl: product.mainImageUrl, itemUrl: product.detailUrl}]}));
    location.assign(url.href);
  }`;
}
var checkSoutuiItem = `function(p, ctx) {
  if (String(p.user.userId) !== ctx.accountId) p.fail('\u53D1\u5E03\u9875\u7684\u767B\u5F55\u8D26\u53F7\u4E0E\u76EE\u6807\u5E97\u94FA\u4E0D\u4E00\u81F4');
  const items = p.form.items || [];
  const cards = p.all('[class*="item-v2--list-item--"][data-id]');
  if (items.length !== 1 || String(items[0].itemId) !== ctx.itemId ||
      cards.length !== 1 || cards[0].getAttribute('data-id') !== ctx.itemId)
    p.fail('\u53D1\u5E03\u9875\u5C1A\u672A\u5173\u8054\u672C\u6B21\u6307\u5B9A\u7684\u552F\u4E00\u5546\u54C1');
}`;
function soutuiProductIdentity(input) {
  const { itemId, accountId } = input;
  if (typeof itemId !== "string" || !/^[1-9]\d*$/.test(itemId) || typeof accountId !== "string" || !/^[1-9]\d*$/.test(accountId))
    throw publishError("QIANNIU_INVALID_PRODUCT", "\u8BF7\u4F7F\u7528\u540C\u4E00\u6B21\u5546\u54C1\u6838\u5BF9\u8FD4\u56DE\u7684\u8D26\u53F7 ID \u548C\u5546\u54C1 ID");
  return { itemId, accountId };
}
function soutuiPublishCopy(input) {
  const product = soutuiProductIdentity(input);
  const { title, content } = input;
  if (typeof title !== "string" || title.trim().length < 5 || title.length > 20 || /[\r\n]/.test(title) || typeof content !== "string" || content.trim().length < 10 || content.length > 1e3)
    throw publishError("QIANNIU_INVALID_COPY", "\u8BF7\u63D0\u4F9B 5\uFF5E20 \u5B57\u7684\u5355\u884C\u6807\u9898\u548C 10\uFF5E1000 \u5B57\u7684\u5185\u5BB9\u63CF\u8FF0");
  return { ...product, title, content };
}

// packages/tx/qianniu/soutui/publish/replacement.ts
var deleteLockedArticle = `async function(ctx) {
  const product = (${inspectProductsScript})(ctx);
  const target = product.articles[ctx.ordinal - 1];
  if (product.itemId !== ctx.itemId || product.accountId !== ctx.accountId || product.shopName !== ctx.shopName ||
      !target?.deletable || target.contentId !== ctx.contentId ||
      product.maxSlotLimit !== ctx.maxSlotLimit || product.selfContentCount !== ctx.selfContentCount ||
      product.selfContentCount > product.maxSlotLimit || product.remaining !== ctx.remaining ||
      !product.selfContentIds || product.selfContentIds.some((id, i) => id !== ctx.selfContentIds[i])) {
    throw new Error('\u539F\u56FE\u6587\u3001\u5220\u9664\u6743\u9650\u6216\u5751\u4F4D\u5DF2\u53D8\u5316\uFF0C\u672A\u5220\u9664\u7D20\u6750');
  }
  const runtime = window.lib?.mtop;
  if (typeof runtime?.request !== 'function') throw new Error('\u5F53\u524D\u5E97\u94FA\u6682\u65F6\u65E0\u6CD5\u5220\u9664\u56FE\u6587\uFF0C\u5DF2\u4FDD\u7559\u539F\u7D20\u6750');
  try {
    const response = await runtime.request({
      api: 'mtop.taobao.spongebob.item.material.delete', v: '1.0',
      data: { contentId: ctx.contentId, contentType: 'article' },
      dataType: 'originaljsonp', ttid: '11320@taobao_WEB_9.9.99', syncCookieMode: true, timeout: 20000
    });
    const data = response?.data;
    const success = Array.isArray(response?.ret) && response.ret.length &&
      response.ret.every(code => typeof code === 'string' && code.startsWith('SUCCESS::'));
    if (data?.fail === true || data?.model?.fail === true || data?.success === false || data?.result === false)
      return null;
    if (success && (data?.fail === false || data?.success === true || data?.result === true)
        && (data.contentId == null || String(data.contentId) === ctx.contentId))
      return 'acknowledged';
  } catch {
    // \u53D1\u51FA\u540E\u7684\u65AD\u8FDE\u4E0D\u80FD\u4F5C\u4E3A\u518D\u6B21\u5220\u9664\u7684\u4F9D\u636E\u3002
  }
  return 'unknown';
}`;
var verifyDeletion = `function(ctx) {
  const status = ctx.execute_soutuiDeleteReceipt;
  const identity = { itemId: ctx.itemId, accountId: ctx.accountId, shopName: ctx.shopName, contentId: ctx.contentId };
  if (status === null) return { ...identity, status: 'rejected', released: false };
  if (status !== 'acknowledged' && status !== 'unknown') throw new Error('\u5220\u9664\u7ED3\u679C\u5F85\u6838\u5B9E\uFF0C\u8BF7\u4FDD\u7559\u539F\u4EFB\u52A1');
  const after = (${inspectProductsScript})(ctx);
  const ids = new Set(after.selfContentIds);
  const absent = !ids.has(ctx.contentId);
  const released = absent && after.maxSlotLimit === ctx.maxSlotLimit && after.remaining > 0 &&
    after.selfContentCount === ctx.selfContentCount - 1 && ids.size === after.selfContentCount &&
    ctx.selfContentIds.every(id => id === ctx.contentId || ids.has(id));
  return { ...identity, status, absent, released, remaining: after.remaining,
    maxSlotLimit: after.maxSlotLimit, selfContentCount: after.selfContentCount };
}`;
var qianniuDeleteArticle = {
  prepareVariables(input) {
    const invalid = () => publishError("QIANNIU_INVALID_REPLACEMENT", "\u8BF7\u6CBF\u7528\u672C\u6B21\u6838\u5BF9\u540E\u4FDD\u5B58\u7684\u66FF\u6362\u8BB0\u5F55\uFF0C\u4E0D\u80FD\u91CD\u65B0\u6307\u5B9A\u5220\u9664\u76EE\u6807");
    if (typeof input.target !== "string" || Object.keys(input).some((key) => key !== "target")) throw invalid();
    let target;
    try {
      target = JSON.parse(input.target);
    } catch {
      throw invalid();
    }
    if (!target || typeof target !== "object" || Array.isArray(target)) throw invalid();
    const identity2 = soutuiProductIdentity(target);
    const { shopName, contentId, ordinal, maxSlotLimit, selfContentCount, remaining, selfContentIds } = target;
    if (typeof shopName !== "string" || !shopName.trim() || typeof contentId !== "string" || !/^[1-9]\d*$/.test(contentId) || !Number.isSafeInteger(ordinal) || ordinal < 1 || !Number.isSafeInteger(maxSlotLimit) || !Number.isSafeInteger(selfContentCount) || selfContentCount < ordinal || selfContentCount > maxSlotLimit || !Number.isSafeInteger(remaining) || remaining < 0 || remaining > maxSlotLimit - selfContentCount || !Array.isArray(selfContentIds) || selfContentIds.length !== selfContentCount || !selfContentIds.includes(contentId) || new Set(selfContentIds).size !== selfContentCount || selfContentIds.some((id) => typeof id !== "string" || !/^[1-9]\d*$/.test(id))) throw invalid();
    return {
      ...qianniuSoutui.prepareVariables({ selection: "verify", itemId: identity2.itemId }),
      ...identity2,
      shopName,
      contentId,
      ordinal,
      maxSlotLimit,
      selfContentCount,
      remaining,
      selfContentIds
    };
  },
  script: {
    id: "qianniu-soutui-image-delete",
    platform: "qianniu",
    name: "\u5343\u725B\u641C\u63A8 \xB7 \u5220\u9664\u6307\u5B9A\u56FE\u6587",
    taskName: "qianniu_soutui_delete_image",
    merchantTargetPolicy: "required",
    dedupeWindowMs: 3e5,
    startUrl: qianniuSoutui.script.startUrl,
    description: "\u4EC5\u6309\u672C\u6B21\u66FF\u6362\u8BA1\u5212\u5220\u9664\u4E00\u5957\uFF0C\u81EA\u52A8\u590D\u6838\u539F\u56FE\u6587\u548C\u5751\u4F4D\u3002\u76F4\u63A5\u4F7F\u7528\u8BA1\u5212\u8FD4\u56DE\u7684\u5220\u9664\u8BF7\u6C42\uFF0C\u52FF\u81EA\u884C\u62FC\u88C5\u6216\u91CD\u590D\u5220\u9664\u3002",
    variables: [
      { key: "target", type: "textarea", label: "\u66FF\u6362\u8BA1\u5212\u8FD4\u56DE\u7684\u539F\u56FE\u6587\u8BB0\u5F55\uFF0C\u6574\u4EFD\u539F\u6837\u4F20\u5165" }
    ],
    steps: [
      ...locateProductSteps(),
      {
        action: "execute",
        timeout: 25e3,
        retry: 0,
        description: "\u590D\u6838\u5E76\u5220\u9664\u5DF2\u6307\u5B9A\u7684\u8FD9\u4E00\u5957\u56FE\u6587",
        params: { fn: deleteLockedArticle, saveAs: "soutuiDeleteReceipt" }
      },
      { action: "reload", when: "execute_soutuiDeleteReceipt", description: "\u5728\u539F\u9875\u5237\u65B0\u5546\u54C1\u7D20\u6750", postWait: 0 },
      ...locateProductSteps("execute_soutuiDeleteReceipt"),
      {
        action: "execute",
        description: "\u6838\u5B9E\u539F\u56FE\u6587\u548C\u5751\u4F4D\u91CA\u653E\u60C5\u51B5",
        postWait: 0,
        params: { fn: verifyDeletion, saveAs: "soutuiDeletion" }
      }
    ]
  }
};

// packages/dabi/shared/taobao-publish-editor.ts
function createPublishEditor(kind) {
  const isVideo = kind === "video";
  const soutui = kind === "soutui-image";
  const pagePath = soutui ? "/wow/z/guang/publish-feeds/imagePreview" : `/wow/z/guang/gg_publish/gg-${isVideo ? "video" : "picture"}`;
  const scene = soutui ? "qn_material_manager" : `pc_newcreator_${isVideo ? "video" : "pic"}`;
  const pageType = isVideo ? "video" : "article";
  const startUrl = `https://huodong.taobao.com${pagePath}?ugc_scene=${scene}&pageType=${pageType}&${soutui ? "from=sucaizhongxin&hidePageTitleText=true" : "site=guangguang"}`;
  const titleSelector = soutui ? '.short-title-form input[maxlength="20"]' : 'input[placeholder="\u52A0\u4E2A\u6807\u9898\u8BA9\u5185\u5BB9\u66F4\u5438\u5F15\u4EBA"]';
  const runtime = `function() {
    function fail(message) { throw new Error(message); }
    function visible(el) { if (!el || el.nodeType !== 1) return false; var s=getComputedStyle(el),r=el.getBoundingClientRect(); return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity||1)>0; }
    function all(selector,root) { return Array.from((root||document).querySelectorAll(selector)).filter(visible); }
    function one(selector,root) { var a=all(selector,root); if(a.length!==1) fail('\u5F53\u524D\u63A7\u4EF6\u5C1A\u672A\u5C31\u7EEA\u6216\u5B58\u5728\u591A\u4E2A\u5339\u914D\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762'); return a[0]; }
    function fiber(el,test) {
      if(!el)return null;var k=Object.keys(el).find(function(k){return /^__react(Fiber|InternalInstance)\\$/.test(k)}),f=el[k],root=f;
      for(var i=0;root?.return&&i<150;i++)root=root.return;
      // DOM \u4FDD\u5B58\u7684 Fiber \u53CA\u5176 return \u53EF\u80FD\u6307\u5411\u4E0A\u6B21\u6E32\u67D3\uFF1B\u5373\u4F7F\u6839\u76F8\u540C\uFF0C\u7236\u94FE\u4E5F\u672A\u5FC5\u662F current\u3002
      // \u4ECE\u5DF2\u63D0\u4EA4\u6839\u6309 child/sibling \u627E\u5230\u8BE5 DOM\uFF0C\u5E76\u4F7F\u7528\u5B9E\u9645\u904D\u5386\u8DEF\u5F84\u8BFB\u53D6\u5F53\u524D\u7236\u7EC4\u4EF6\u3002
      var current=root?.stateNode?.current;
      if(current){var pending=[{node:current,parent:null}],visited=0;
        while(pending.length&&visited++<30000){var entry=pending.pop(),n=entry.node;
          if(n.stateNode===el){for(var a=entry;a;a=a.parent){var props=a.node.memoizedProps;if(props&&test(props))return props}return null}
          if(n.sibling)pending.push({node:n.sibling,parent:entry.parent});if(n.child)pending.push({node:n.child,parent:entry});
        }return null;
      }
      for(var i=0;f&&i<45;i++,f=f.return){var p=f.memoizedProps;if(p&&test(p))return p;}return null;
    }
    function editor() { var p=fiber(document.querySelector('[data-cangjie-content]'),function(p){return !!p.value?.controller?.value?.document}); if(!p)fail('\u6B63\u6587\u7F16\u8F91\u5668\u5C1A\u672A\u5C31\u7EEA');return p.value.controller; }
    var u=new URL(location.href);
    if(u.origin!=='https://huodong.taobao.com'||u.pathname!=='${pagePath}'||u.searchParams.get('ugc_scene')!=='${scene}'||u.searchParams.get('pageType')!=='${isVideo ? "video" : "article"}'||u.searchParams.has('contentId')${soutui ? "||u.searchParams.get('from')!=='sucaizhongxin'||u.searchParams.has('publishDraft')" : "||u.searchParams.has('content_data')"})fail('\u5F53\u524D\u4E0D\u662F\u65B0\u7684${soutui ? "\u5343\u725B\u641C\u63A8" : "\u5149\u5408"}${isVideo ? "\u89C6\u9891" : "\u56FE\u6587"}\u53D1\u5E03\u9875\uFF0C\u5DF2\u505C\u6B62');
    var user=window.__USER_INFO__,config=window.publishConfig;
    if(!user?.userId)fail('${soutui ? "\u8BF7\u5148\u767B\u5F55\u672C\u6B21\u53D1\u5E03\u5E97\u94FA" : "\u5149\u5408\u5C1A\u672A\u767B\u5F55\uFF0C\u8BF7\u5148\u5728\u5F53\u524D\u8D26\u53F7\u767B\u5F55"}');
    if(!config?.publishParams||config.pageConfig?.publishMtop!=='${soutui ? "mtop.taobao.spongebob.item.material.publish" : "mtop.taobao.media.guang.pcPublish.publish"}')fail('${soutui ? "\u5343\u725B\u641C\u63A8" : "\u5149\u5408"}\u53D1\u5E03\u9875\u9762\u5C1A\u672A\u5C31\u7EEA\u6216\u5DF2\u53D8\u5316');
    var p=fiber(document.querySelector('${isVideo ? ".creator-add-video-v2" : "#picture-upload-wrapper"}'),function(p){return !!p.store?.getState&&typeof p.selectContentAll==='function'${isVideo ? "&&p.isVideo===true" : ""}});
    if(!p)fail('${soutui ? "\u5343\u725B\u641C\u63A8" : "\u5149\u5408"}\u8868\u5355\u5C1A\u672A\u5C31\u7EEA');
    var form=p.selectContentAll(p.store.getState());
    function own(ctx){var a=ctx?.${soutui ? "execute_soutuiEditor" : "execute_guanghePage"};if(!a||a.accountKey!==String(user.userId)||a.documentId!==performance.timeOrigin)fail('${soutui ? "\u641C\u63A8" : "\u5149\u5408"}\u8D26\u53F7\u6216\u7F16\u8F91\u9875\u9762\u5DF2\u53D8\u5316\uFF0C\u5DF2\u505C\u6B62');return a;}
    function boundImages(){return (form.pics||[]).map(function(x){return {url:x.url||x.picUrl||'',width:Number(x.width),height:Number(x.height),name:x.name||x.fileName||''}})}
    function body(){return editor().value.document.nodes.map(function(n){return n.text}).join('\\n');}
    // \u4E0E\u5B98\u65B9 getValue \u7684\u4E09\u4EFD\u6587\u6848\u4E00\u81F4\uFF1A\u5C55\u793A\u6587\u5B57\u3001\u5E26\u6807\u7B7E\u5360\u4F4D\u7684\u539F\u6587\u3001\u539F\u751F\u6807\u7B7E\u6570\u636E\u3002
    function copy(){var elements=[];function read(n,raw){if(['topic','brand','at'].includes(n.type)){if(raw){elements.push(n.data.data);return '{##['+n.data.data?.type+']##}'}return String(n.data.text||'')}return n.nodes?n.nodes.map(function(child){return read(child,raw)}).join(''):String(n.text||'')}var nodes=editor().value.document.nodes;var text=nodes.map(function(n){return read(n,false)}).join('\\n'),raw=nodes.map(function(n){return read(n,true)}).join('\\n');return {text:text,raw:raw,elements:elements};}
    function sameValue(a,b){if(a===b)return true;if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;var keys=Object.keys(a);return keys.length===Object.keys(b).length&&keys.every(function(k){return Object.prototype.hasOwnProperty.call(b,k)&&sameValue(a[k],b[k])})}
    function savedCopyMatches(){var current=copy();return form.title===current.text&&form.titleRaw===current.raw&&sameValue(form.titleElements,current.elements);}
    function inlineIdentity(n){return {text:n.data.text,id:String(n.data.id||''),subType:n.data.data?.subType||''}}
    function validInline(n){var raw=n.data.data||{};return !!n.data.id||(n.type==='topic'&&raw.subType==='hashtag_customize'&&raw.name===n.data.text&&((typeof raw.popularity==='string'&&/^\\d+$/.test(raw.popularity))||(typeof raw.popularity==='number'&&Number.isFinite(raw.popularity)&&raw.popularity>=0)))}
    function inlineLength(){return editor().value.document.getInlines().reduce(function(total,n){return total+String(n.data.text||'').length+2},0)}
    function snapshot(){return {accountKey:String(user.userId),title:one('${titleSelector}').value,boundTitle:String(form.shortTitle||''),body:body(),pictures:boundImages(),items:(form.items||[]).map(function(x){return String(x.itemId||x.id)}),topicId:String(form.topicId||''),topics:form.topics||[],music:form.music||null,source:form.contentSource||null,onlineTime:form.onlineTime||form.online_time||''${isVideo ? ",video:form.video||{},videoStatus:form.videoStatus,fileId:String(form.fileId||''),cover:form.coverUser||{}" : ""}};}
    async function wait(test,message,timeout){var until=Date.now()+(timeout||20000);while(Date.now()<until){var v=test();if(v)return v;await new Promise(function(r){setTimeout(r,250)})}fail(message)}
    function setInput(el,value){var proto=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(el,value);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}
    function exact(selector,text,root){var a=all(selector,root).filter(function(e){return e.textContent.trim()===text});if(a.length!==1)fail('\u672A\u627E\u5230\u552F\u4E00\u7684 '+text+'\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');return a[0]}
    return {component:p,form:form,user:user,config:config,visible:visible,all:all,one:one,fiber:fiber,editor:editor,copy:copy,savedCopyMatches:savedCopyMatches,inlineIdentity:inlineIdentity,validInline:validInline,inlineLength:inlineLength,own:own,images:boundImages,body:body,snapshot:snapshot,wait:wait,setInput:setInput,exact:exact,fail:fail};
  }`;
  const fillTitle = `async function(ctx){
    var p=(${runtime})();p.own(ctx);var input=p.one('${titleSelector}');
    input.focus();p.setInput(input,ctx.title);input.blur();var since=0;
    await p.wait(function(){var q=(${runtime})();q.own(ctx);var s=q.snapshot();
      if(s.title!==ctx.title||s.boundTitle!==ctx.title){since=0;return false}
      if(!since){since=Date.now();return false}return Date.now()-since>=750;
    },'\u6807\u9898\u5C1A\u672A\u5B8C\u6574\u5199\u5165\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u548C\u7D20\u6750',10000);
    return {verified:true};
  }`;
  const fillBody = `function(ctx){var p=(${runtime})();p.own(ctx);var E=window.everCangjie,c=p.editor();
    if(!E?.Text?.create||!E?.Block?.create||!E?.Document?.create||!E?.Value?.create)p.fail('\u6B63\u6587\u7F16\u8F91\u5668\u5DF2\u53D8\u5316\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
    var nextDocument=E.Document.create({nodes:String(ctx.content).split('\\n').map(function(line){return E.Block.create({type:'paragraph',nodes:[E.Text.create(line)]})})});
    c.setValue(E.Value.create({document:nextDocument})).command('moveToEndOfDocument').flush();
    if(p.body()!==ctx.content)p.fail('\u6B63\u6587\u672A\u5B8C\u6574\u5199\u5165\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  }`;
  const commitBody = `async function(ctx){var p=(${runtime})();p.own(ctx);
    if(p.all('.richText-search-modal').length)p.fail('\u8FD8\u6709\u672A\u5B8C\u6210\u7684\u6807\u7B7E\u9009\u62E9\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
    if(p.body()!==ctx.content)p.fail('\u6B63\u6587\u4E0E\u672C\u6B21\u786E\u8BA4\u5185\u5BB9\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u548C\u7D20\u6750');
    p.one('${titleSelector}').dispatchEvent(new MouseEvent('mousedown',{bubbles:true}));var since=0;
    await p.wait(function(){var q=(${runtime})();q.own(ctx);
      if(q.body()!==ctx.content)q.fail('\u6B63\u6587\u4E0E\u672C\u6B21\u786E\u8BA4\u5185\u5BB9\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u548C\u7D20\u6750');
      if(!q.savedCopyMatches()){since=0;return false}
      if(!since){since=Date.now();return false}return Date.now()-since>=750;
    },'\u6B63\u6587\u53CA\u6807\u7B7E\u5C1A\u672A\u5B8C\u6574\u4FDD\u5B58\uFF0C\u8BF7\u4FDD\u7559\u539F\u9875\u9762\u548C\u7D20\u6750',10000);
    return {verified:true};
  }`;
  return { startUrl, titleSelector, runtime, fillTitle, fillBody, commitBody };
}

// packages/tx/qianniu/soutui/publish/image-picker.ts
var pickerUrl = "https://market.m.taobao.com/app/crs-qn/sucai-selector-ng/index";
var nativeUploadButton = "#sucai-tu-upload";
var imagePickerButton = 'button[data-autolog="key=imagepublisher_upload_clk"]';
var pickerSelectButton = "button[data-dabi-soutui-select]";
var uploadPanel = '[class*="UploadPanel_uploadPanel"]';
var uploadedPath = "data-dabi-soutui-uploaded-path";
var uploadedBatch = "data-dabi-soutui-uploaded-batch";
var imageIdentity = String.raw`function imageIdentity(name, url) {
  if (typeof name !== 'string' || typeof url !== 'string' || !url) return null;
  try {
    const parsed = new URL(url, location.href);
    if (parsed.protocol !== 'https:' || !parsed.hostname.endsWith('.alicdn.com')) return null;
    const path = parsed.pathname.replace(/(\.(?:jpe?g|png|webp))_[^/]+$/i, '$1');
    if (!/\.(?:jpe?g|png|webp)$/i.test(path)) return null;
    return { name: name.trim().normalize('NFC').replace(/\.(?:jpe?g|png|webp)$/i, ''), path };
  } catch { return null; }
}`;
var pickerRuntime = String.raw`function(ctx) {
  const u = new URL(location.href), cfg = u.searchParams;
  const fail = message => { throw new Error(message); };
  if (u.origin + u.pathname !== '${pickerUrl}' || cfg.get('from') !== 'content-publish')
    fail('千牛图片空间入口已变化，请检查原页面');
  if (ctx.execute_soutuiPicker && ctx.execute_soutuiPicker.documentId !== performance.timeOrigin)
    fail('千牛图片空间已切换，请检查原页面');
  const visible = el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector)).filter(visible);
  const identity = ${imageIdentity};
  const listed = () => all('div[class*="pic_background"]').map(card => {
    const title = card.querySelector('[class*="PicList_tip_title"]') || card.querySelector('[class*="PicList_title_wrap"]');
    const preview = card.querySelector('img');
    const asset = identity(title?.title || title?.textContent || '', preview?.currentSrc || preview?.src);
    const checkbox = card.querySelector('input[type="checkbox"]');
    return { asset, checkbox };
  });
  const selected = () => listed().filter(row => row.checkbox?.checked);
  const checkNames = () => {
    if (!ctx.soutuiUploadTaskId && !ctx.soutuiUploadBatchTaskIds &&
        listed().some(row => row.asset && ctx.imageNames.includes(row.asset.name)))
      fail('当前图片空间已有同名图片，请核对本次文件');
  };
  const button = (selector, label, root) => {
    const matches = all(selector, root).filter(el => !el.disabled && el.getAttribute('aria-disabled') !== 'true' && label.test(el.textContent.trim()));
    if (matches.length > 1) fail('千牛图片空间控件不唯一，请检查原页面');
    return matches[0];
  };
  const uploadDone = panel => button('button[class*="UploadPanel_footerBtn"]', /^完\s*成$/, panel);
  async function wait(test, message, timeout = 15000, onTimeout = () => fail(message)) {
    const until = Date.now() + timeout;
    while (Date.now() < until) {
      const result = test();
      if (result) return result;
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    return onTimeout();
  }
  function byPath(paths, reportMissing) {
    if (new Set(paths).size !== paths.length) fail('多张图片对应同一张原图，请核对本套素材');
    const rows = listed();
    const groups = paths.map(path => rows.filter(row => row.asset?.path === path));
    if (reportMissing) reportMissing(groups.flatMap((group, i) => group.length === 1 ? [] : [i + 1]));
    return groups.every(group => group.length === 1) ? groups.map(group => group[0]) : null;
  }
  function uploadCount(panel) {
    const summary = panel.querySelector('[class*="UploadPanel_actions"]')?.textContent || '';
    if (/\d+\s*个上传失败/.test(summary)) {
      const details = all('[class*="UploadPanel_fileItem"]', panel).flatMap(item => {
        const name = item.querySelector('[class*="UploadPanel_fileName"]')?.textContent.trim();
        const reason = item.querySelector('[class*="UploadPanel_fileDesc"]')?.textContent.trim();
        return name && reason && (/失败|压缩过度|分辨率过低/.test(reason) ||
          item.querySelector('[class*="UploadPanel_fileState"] .next-icon-error')) ? [name + '：' + reason] : [];
      });
      fail([summary.trim(), ...details].join('。'));
    }
    const count = summary.match(/(\d+)\s*个文件上传成功/);
    if (!count) return false;
    if (Number(count[1]) !== ctx.imageNames.length) fail('千牛确认的上传张数与本次成品不一致，请检查原页面');
    return true;
  }
  function singleUploadPath(panel) {
    const items = panel.querySelectorAll('[class*="UploadPanel_fileItem"]');
    const preview = items.length === 1 && items[0].querySelector('[class*="UploadPanel_fileImg"] img');
    return preview && identity(ctx.imageNames[0], preview.getAttribute('src'))?.path;
  }
  return { fail, all, selected, checkNames, button, uploadDone, wait, byPath, uploadCount, singleUploadPath, identity };
}`;
var preparePicker = `async function(ctx) {
  const p = (${pickerRuntime})(ctx);
  const local = await p.wait(() => {
    if (p.all('input[placeholder="\u641C\u7D22\u56FE\u7247\u540D\u79F0"]').length !== 1) return null;
    return p.button('button', /^\u672C\u5730\u4E0A\u4F20$/);
  }, '\u5C1A\u672A\u627E\u5230\u5343\u725B\u56FE\u7247\u7A7A\u95F4\u7684\u672C\u5730\u4E0A\u4F20\u5165\u53E3\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  if (p.selected().length) p.fail('\u5343\u725B\u56FE\u7247\u7A7A\u95F4\u5DF2\u6709\u9009\u4E2D\u7684\u56FE\u7247\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  p.checkNames();
  // \u7B49\u9762\u677F\u81EA\u52A8\u89E6\u53D1\u7684\u7B2C\u4E00\u6B21\u9009\u6587\u4EF6\u7ED3\u675F\uFF0C\u518D\u628A\u4E0B\u4E00\u6B21\u539F\u751F\u9009\u62E9\u4EA4\u7ED9\u5BBF\u4E3B\u3002
  await new Promise((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timer);
      document.removeEventListener('click', cancelBrowse, true);
    };
    const cancelBrowse = event => {
      if (event.isTrusted || !event.target?.closest('#sucai-tu-upload, .moxie-shim-html5 input[type="file"]')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      cleanup();
      resolve();
    };
    const timer = setTimeout(() => { cleanup(); reject(new Error('\u5343\u725B\u6587\u4EF6\u9009\u62E9\u5165\u53E3\u5C1A\u672A\u5C31\u7EEA')); }, 15000);
    document.addEventListener('click', cancelBrowse, true);
    try { local.click(); } catch (error) { cleanup(); reject(error); }
  });
  return { documentId: performance.timeOrigin };
}`;
var prepareInput = `async function(ctx) {
  const p = (${pickerRuntime})(ctx);
  const input = await p.wait(() => {
    const inputs = document.querySelectorAll('.moxie-shim-html5 input[type="file"]');
    if (inputs.length > 1) p.fail('\u5343\u725B\u56FE\u7247\u6587\u4EF6\u5165\u53E3\u4E0D\u552F\u4E00\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
    const control = inputs[0];
    return control?.multiple && !control.disabled && control.accept.includes('image/png') && control;
  }, '\u5343\u725B\u56FE\u7247\u6587\u4EF6\u5165\u53E3\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  if (input.files?.length || p.selected().length)
    p.fail('\u5F53\u524D\u56FE\u7247\u7A7A\u95F4\u5DF2\u6709\u5F85\u4E0A\u4F20\u6216\u9009\u4E2D\u7684\u56FE\u7247\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  p.checkNames();
  if (p.all('${nativeUploadButton}').length !== 1) p.fail('\u5343\u725B\u6587\u4EF6\u9009\u62E9\u6309\u94AE\u4E0D\u53EF\u7528\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  return true;
}`;
var watchSingleUpload = String.raw`function(ctx) {
  const p = (${pickerRuntime})(ctx);
  const panel = p.all('${uploadPanel}')[0];
  const root = document.documentElement;
  if (!panel || panel.querySelector('[class*="UploadPanel_fileItem"]') || root.hasAttribute('${uploadedPath}'))
    p.fail('图片空间已有上传记录，请核对原页面');
  const observer = new MutationObserver(() => {
    // Keep the original panel reference so automatic closing cannot hide its last result.
    const summary = panel.querySelector('[class*="UploadPanel_actions"]')?.textContent || '';
    if (!/^\s*1\s*个文件上传成功\s*$/.test(summary)) return;
    const path = p.singleUploadPath(panel);
    if (!path) return;
    root.setAttribute('${uploadedPath}', path);
    observer.disconnect();
    clearTimeout(timer);
  });
  observer.observe(panel, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['src'] });
  const timer = setTimeout(() => observer.disconnect(), 125000);
  return true;
}`;
var confirmUploaded = String.raw`async function(ctx) {
  const p = (${pickerRuntime})(ctx);
  let closed = false;
  return p.wait(() => {
    const panel = p.all('${uploadPanel}')[0];
    if (panel) {
      if (!p.uploadCount(panel)) return null;
      const path = p.singleUploadPath(panel);
      if (!path) return null;
      document.documentElement.setAttribute('${uploadedPath}', path);
      const done = p.uploadDone(panel);
      if (!closed && done) { closed = true; done.click(); }
      return null;
    }
    const path = document.documentElement.getAttribute('${uploadedPath}');
    if (!path || !p.byPath([path])) return null;
    return { itemId: ctx.itemId, accountId: ctx.accountId, taskId: ctx.soutuiUploadTaskId,
      imagePath: ctx.images[0], assetPath: path };
  }, '尚未确认本次所有图片入库，请在原店铺图片空间核对上传结果', 120000);
}`;
var readBatchUpload = String.raw`function(ctx, p, panel) {
  const summary = panel.querySelector('[class*="UploadPanel_actions"]')?.textContent || '';
  const reportedFailures = Number(summary.match(/(\d+)\s*个(?:文件)?上传失败/)?.[1] || 0);
  const success = summary.match(/(\d+)\s*个文件上传成功/) || summary.match(/成功上传\s*(\d+)\s*个文件/);
  const count = ctx.images.length;
  const succeeded = Number(success?.[1] || 0);
  const complete = succeeded + reportedFailures === count;
  if (!complete && !ctx.soutuiLocalImages) return null;
  // 保存进度以便面板自动关闭后指出缺哪张，仍在传输时不启动收尾计时。
  const settled = complete || Boolean(success && p.uploadDone(panel));
  const items = Array.from(panel.querySelectorAll('[class*="UploadPanel_fileItem"]'));
  if (items.length > count) return null;
  const rows = items.map(item => {
    const name = item.querySelector('[class*="UploadPanel_fileName"]');
    const label = (name?.title || name?.textContent || '').trim().normalize('NFC').replace(/\.(?:jpe?g|png|webp)$/i, '');
    const preview = item.querySelector('[class*="UploadPanel_fileImg"] img');
    const detail = item.querySelector('[class*="UploadPanel_fileDesc"]')?.textContent || '';
    const reason = detail.match(/压缩过度|分辨率过低|格式不支持|文件过大|文件过小/)?.[0];
    const error = Boolean(reason || /失败/.test(detail) || item.querySelector('[class*="UploadPanel_fileState"] .next-icon-error'));
    const path = !error && p.identity(label, preview?.getAttribute('src'))?.path;
    return { label, path, error, reason };
  });
  const errorCount = rows.filter(row => row.error).length;
  const failed = reportedFailures || (ctx.soutuiLocalImages ? errorCount : 0);
  if (!failed && !succeeded) return null;
  const failures = rows.flatMap(row => {
    const index = ctx.imageNames.indexOf(row.label);
    if (!row.error || index < 0) return [];
    return ['第' + (index + 1) + '张' + (row.reason || '上传失败')];
  });
  if (errorCount !== failed) return { settled, failed, failures, images: [] };
  const images = ctx.imageNames.flatMap((name, i) => {
    const matches = rows.filter(row => row.label === name);
    const path = matches[0]?.path;
    if (matches.length !== 1 || !path || rows.filter(row => row.path === path).length !== 1) return [];
    return [{ index: i, assetPath: path }];
  });
  return { settled, failed, failures, images: images.length <= succeeded && succeeded + failed <= count ? images : [] };
}`;
var watchBatchUpload = String.raw`function(ctx) {
  const p = (${pickerRuntime})(ctx);
  const panels = p.all('${uploadPanel}');
  const panel = panels[0], root = document.documentElement;
  if (panels.length !== 1 || panel.querySelector('[class*="UploadPanel_fileItem"]') || root.hasAttribute('${uploadedBatch}'))
    p.fail('请在原图片空间打开空白上传面板');
  const read = ${readBatchUpload};
  const observer = new MutationObserver(() => {
    const snapshot = read(ctx, p, panel);
    if (!snapshot) return;
    root.setAttribute('${uploadedBatch}', JSON.stringify(snapshot));
    if (snapshot.images.length + snapshot.failed === ctx.images.length) {
      observer.disconnect();
      clearTimeout(timer);
    }
  });
  observer.observe(panel, { subtree: true, childList: true, characterData: true, attributes: true,
    attributeFilter: ['src', 'title', 'class'] });
  const timer = setTimeout(() => observer.disconnect(), 125000);
  return true;
}`;
var confirmBatchUpload = String.raw`async function(ctx) {
  const p = (${pickerRuntime})(ctx);
  const read = ${readBatchUpload};
  const count = ctx.images.length;
  let snapshot = null, closed = false, settledAt;
  // 页面只保存序号和原图路径。本机路径、店铺和任务标识从原调用还原。
  const receipts = () => (snapshot?.images || []).map(({ index, assetPath }) => ({
    itemId: ctx.itemId, accountId: ctx.accountId, imagePath: ctx.images[index], assetPath,
    ...(ctx.soutuiUploadBatchTaskIds && { taskId: ctx.soutuiUploadBatchTaskIds[index] }),
  }));
  const incomplete = () => {
    const images = receipts();
    if (ctx.soutuiLocalImages) {
      const missing = ctx.images.flatMap((path, i) => images.some(img => img.imagePath === path) ? [] : [i + 1]);
      const reason = snapshot?.failures?.join('、') || (snapshot?.failed ? snapshot.failed + ' 张上传失败'
        : missing.length ? '第' + missing.join('、') + '张未取得独立的上传结果' : '上传面板尚未关闭');
      p.fail('本套已核实 ' + images.length + '/' + count + ' 张，' + reason + '，未提交图文，请核对原图片空间');
    }
    const message = images.length === count
      ? '图片已上传，尚未在原店铺图片空间确认全部成品'
      : '本次已核实 ' + images.length + '/' + count + ' 张图片的入库记录，请核对原上传任务';
    return { status: 'incomplete', images, message };
  };
  return p.wait(() => {
    const panels = p.all('${uploadPanel}');
    if (panels.length > 1) p.fail('千牛图片空间上传面板不唯一，请检查原页面');
    const panel = panels[0];
    const saved = document.documentElement.getAttribute('${uploadedBatch}');
    const current = panel && read(ctx, p, panel);
    snapshot = current || (saved && JSON.parse(saved)) || snapshot;
    if (snapshot && (!Array.isArray(snapshot.images) || snapshot.images.some(({ index, assetPath }, i, images) =>
      !Number.isInteger(index) || index < 0 || index >= count || (i && index <= images[i - 1].index) ||
      typeof assetPath !== 'string' || !assetPath.startsWith('/') || assetPath.startsWith('//') ||
      p.identity('', 'https://img.alicdn.com' + assetPath)?.path !== assetPath))) {
      p.fail('本次上传记录与图片不符，请核对原上传任务');
    }
    if (ctx.soutuiLocalImages) {
      if (snapshot?.failed) return incomplete();
      // 进行中的上传保留完整等待时间。面板消失或已报终态后只等待异步回填。
      if (!panel || current?.settled) {
        settledAt ??= Date.now();
        if (Date.now() - settledAt >= 5000 && (panel || snapshot?.images.length !== count)) return incomplete();
      } else settledAt = undefined;
    }
    if (!snapshot) return null;
    const { images, failed } = snapshot;
    if (failed && images.length + failed === count) return incomplete();
    if (failed || images.length !== count) return null;
    if (panel) {
      const done = p.uploadDone(panel);
      if (!closed && done) { closed = true; done.click(); }
      return null;
    }
    // 选图失败时宿主可能只返回错误和原任务号。保留本页已确认的序号和地址，不写入本机路径。
    if (ctx.soutuiGallery && !saved) document.documentElement.setAttribute('${uploadedBatch}', JSON.stringify(snapshot));
    return (ctx.soutuiUploadWithPublish || p.byPath(images.map(image => image.assetPath))) && { status: 'confirmed', images: receipts() };
  }, '', 120000, incomplete);
}`;
var publishImageAssets = `function(ctx) {
  const batch = ctx.execute_soutuiImageBatchUploadReceipt;
  if (ctx.soutuiGallery) return ctx.execute_soutuiSelected?.assets;
  return ctx.soutuiLibraryAssets || (batch?.status === 'confirmed' && batch.images.map(image => ({ path: image.assetPath })));
}`;
var selectUploaded = `async function(ctx) {
  const p = (${pickerRuntime})(ctx);
  const expected = (${publishImageAssets})(ctx);
  if (!expected || expected.length !== ctx.imageNames.length)
    p.fail('\u672A\u6838\u5B9E\u672C\u6B21\u4E0A\u4F20\u7ED3\u679C\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  const paths = expected.map(asset => asset.path);
  let missing = [];
  const ready = () => p.byPath(paths, indices => { missing = indices; });
  const rows = await p.wait(ready, '', 15000, () =>
    p.fail('\u5343\u725B\u56FE\u7247\u7A7A\u95F4\u65E0\u6CD5\u552F\u4E00\u5339\u914D\u7B2C' + missing.join('\u3001') + '\u5F20\u56FE\u7247\uFF0C\u672A\u63D0\u4EA4\u56FE\u6587\uFF0C\u8BF7\u6838\u5BF9\u539F\u56FE\u7247\u7A7A\u95F4'));
  const selected = p.selected();
  if (selected.some(row => !expected.some(asset => asset.path === row.asset?.path)))
    p.fail('\u56FE\u7247\u7A7A\u95F4\u8FD8\u6709\u672C\u6B21\u6210\u54C1\u4EE5\u5916\u7684\u9009\u4E2D\u56FE\u7247\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  // \u591A\u9009\u65F6\u5361\u7247\u4E0A\u7684\u6570\u5B57\u662F\u5B9E\u9645\u9009\u62E9\u987A\u5E8F\uFF0C\u56FE\u5E93\u7684\u6392\u5217\u987A\u5E8F\u53EF\u80FD\u4E0D\u540C\u3002
  const inOrder = (rows, count) => rows.slice(0, count).every((row, i) => row.checkbox?.checked &&
    (count === 1 || row.checkbox.closest('label')?.textContent.trim() === String(i + 1)));
  const prefix = inOrder(rows, selected.length);
  async function toggle(asset, checked) {
    const row = ready()?.find(row => row.asset.path === asset.path);
    if (!row?.checkbox || row.checkbox.disabled) p.fail('\u672C\u6B21\u5165\u5E93\u56FE\u7247\u4E0D\u53EF\u9009\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
    if (row.checkbox.checked === checked) return;
    row.checkbox.click();
    await p.wait(() => ready()?.some(row => row.asset.path === asset.path && row.checkbox?.checked === checked),
      '\u5C1A\u672A\u786E\u8BA4\u9009\u4E2D\u672C\u6B21\u56FE\u7247\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762', 3000);
  }
  if (!prefix) for (const row of selected) await toggle(row.asset, false);
  for (const asset of expected.slice(prefix ? selected.length : 0)) await toggle(asset, true);
  const final = ready();
  if (!final || p.selected().length !== expected.length || !inOrder(final, expected.length))
    p.fail('\u56FE\u7247\u7A7A\u95F4\u5DF2\u9009\u56FE\u7247\u6216\u987A\u5E8F\u4E0E\u672C\u6B21\u6210\u54C1\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  const button = await p.wait(() => p.button('button[class*="Footer_selectOk"]', new RegExp('^\u786E\u5B9A[\uFF08(]' + expected.length + '[\uFF09)]$')),
    '\u56FE\u7247\u7A7A\u95F4\u672A\u663E\u793A\u786E\u5B9A\u6309\u94AE\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  button.setAttribute('data-dabi-soutui-select', '');
  return true;
}`;

// packages/tx/qianniu/soutui/publish/gallery-review.ts
var galleryReview = String.raw`function() {
  // 沿用历史记录的两组 8×8 RGB 指纹。大比例缩小时各浏览器的 drawImage
  // 采样方式不同，固定用可分离的 Lanczos3，整轮复用完整图和裁边图的权重。
  function weights(edge) {
    const size = 224 - edge * 2, scale = size / 8;
    const sinc = x => x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x);
    return Array.from({ length: 8 }, (_, pos) => {
      const taps = [];
      let total = 0;
      for (let i = 0; i < size; i++) {
        const x = (i + 0.5) / scale - pos - 0.5;
        if (Math.abs(x) >= 3) continue;
        const value = sinc(x) * sinc(x / 3);
        taps.push({ index: i + edge, value });
        total += value;
      }
      for (const tap of taps) tap.value /= total;
      return taps;
    });
  }
  const kernels = [weights(0), weights(9)];
  const rows = new Uint8ClampedArray(224 * 8 * 3);
  function fingerprint(pixels, kernel) {
    for (let y = 0; y < 224; y++) {
      for (let x = 0; x < 8; x++) {
        let r = 0, g = 0, b = 0;
        for (const { index, value } of kernel[x]) {
          const i = (224 * y + index) * 4;
          r += pixels[i] * value;
          g += pixels[i + 1] * value;
          b += pixels[i + 2] * value;
        }
        const i = (y * 8 + x) * 3;
        rows[i] = r;
        rows[i + 1] = g;
        rows[i + 2] = b;
      }
    }
    const result = new Uint8ClampedArray(8 * 8 * 3);
    for (let y = 0; y < 8; y++) {
      for (let i = 0; i < 24; i++) {
        let sum = 0;
        for (const { index, value } of kernel[y]) sum += rows[index * 24 + i] * value;
        result[y * 24 + i] = sum;
      }
    }
    return Array.from(result, v => v.toString(16).padStart(2, '0')).join('');
  }

  // 按搜索顺序拼图。每页首条携带整页 JPEG，技能筛掉重复图片时不会改变后续编号。
  return function board(start) {
    const canvas = document.createElement('canvas');
    const pen = canvas.getContext('2d');
    let first, count = 0;
    function flush() {
      if (!first) return;
      const height = Math.ceil(((count - 1) % 24 + 1) / 6) * 252;
      if (height < canvas.height) {
        const used = pen.getImageData(0, 0, canvas.width, height);
        canvas.height = height;
        pen.putImageData(used, 0, 0);
      }
      first.board = canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
      if (!first.board) throw new Error('无法制作选图对照，请保留原页面');
      first = undefined;
      canvas.width = canvas.height = 0;
    }
    function add(photo, tile) {
      const cell = count % 24;
      if (!cell) {
        canvas.width = 6 * 232;
        canvas.height = 4 * 252;
        pen.fillStyle = '#fff';
        pen.fillRect(0, 0, canvas.width, canvas.height);
        pen.font = 'bold 16px sans-serif';
        pen.fillStyle = '#111';
        first = photo;
      }
      const x = cell % 6 * 232, y = Math.floor(cell / 6) * 252;
      photo.number = start + ++count;
      photo.prints = kernels.map(kernel => fingerprint(tile.data, kernel));
      pen.putImageData(tile, x, y);
      pen.fillText(photo.reference ? 'REF ' + photo.number : photo.number + '   ' + photo.ratio, x + 4, y + 243);
      if (cell === 23) flush();
    }
    return { add, flush };
  };
}`;

// packages/tx/qianniu/soutui/publish/gallery.ts
var galleryRuntime = String.raw`async function(ctx, deadline) {
  const p = (${pickerRuntime})(ctx);
  const fail = () => p.fail('图片空间的搜索或选图结果待核实，请保留原页面');
  // 只有只读找图传入截止时间。发布回填仍按原规则失败即停。
  const limit = ms => deadline === undefined ? ms : Math.max(0, Math.min(ms, deadline - Date.now()));
  function searchError(issue, message) {
    if (deadline === undefined) p.fail(message);
    if (p.all('#login-form, #baxia-dialog-content, #nc_1_wrapper').length)
      p.fail('请在原页面完成登录或安全验证');
    throw Object.assign(new Error(message), { searchIssue: issue });
  }
  function beforeSearch() {
    if (!limit(1)) searchError('timeout', '图片空间读取超时');
  }
  const field = () => p.all('input[placeholder="搜索图片名称"]')[0];
  const tree = () => p.all('[title="全部图片"]').find(el => el.closest('[role="treeitem"]'));
  function binding(el, match) {
    if (!el) return;
    let fiber = el[Object.keys(el).find(key => key.startsWith('__reactFiber$'))], root = fiber;
    while (root?.return) root = root.return;
    const current = root?.stateNode?.current;
    if (!current) return;
    // DOM 保存的父链可能来自上次渲染，复用节点也不一定有 alternate。
    const stack = [{ node: current }];
    while (stack.length) {
      const entry = stack.pop(), node = entry.node;
      if (node.stateNode === el) {
        for (let parent = entry; parent; parent = parent.parent)
          if (match(parent.node.memoizedProps)) return parent.node.memoizedProps;
        return;
      }
      if (node.sibling) stack.push({ node: node.sibling, parent: entry.parent });
      if (node.child) stack.push({ node: node.child, parent: entry });
    }
  }
  const getStore = () => binding(field(), x => x?.value?.store?.getState)?.value.store;
  const store = getStore() || await p.wait(getStore, '图片空间搜索框尚未就绪，请保留原页面', limit(10000));
  const state = () => store.getState().pic;
  const hidden = state().hideInvalidPics;
  let waiting;
  function ready(key, previous, controlsOnly = false) {
    const current = state(), input = field();
    waiting = '搜索框尚未就绪';
    if (!input) return;
    if (current.hideInvalidPics !== hidden || current.searchType !== 1 ||
        input.closest('.next-search')?.querySelector('.next-select-values em')?.textContent.trim() !== '图片')
      p.fail('图片空间的搜索类型或筛选条件已变化，请检查原页面');
    const errors = store.getState().error?.effects?.pic;
    if (errors?.fetchInit?.error) p.fail('图片空间加载失败，请检查原页面');
    if (errors?.fetchPicsByPage?.error || errors?.fetchPic?.error)
      searchError('load-failed', '图片空间加载失败，请检查原页面');
    waiting = '列表尚未加载完成';
    if (current.listLoading?.visibility !== false || !current.isLoaded ||
        !Array.isArray(current.pics) || typeof current.loadEnd !== 'boolean') return;
    waiting = '搜索结果尚未更新';
    if (current.searchKey !== key || input.value !== key || (previous && previous.pics === current.pics &&
        !(previous.searchKey === key && current.page > previous.page && current.loadEnd))) return;
    waiting = '全部图片目录尚未选中';
    if (!key && (current.selectedGroup?.length !== 1 || current.selectedGroup[0] !== '0' ||
        tree()?.closest('[role="treeitem"]')?.getAttribute('aria-selected') !== 'true')) return;
    // 搜索前仅确认目录、筛选和加载状态，不解析未经筛选的图库。
    if (controlsOnly) return { current };
    const cards = p.all('div[class*="pic_background"]');
    waiting = '图片列表与搜索结果尚未同步';
    if (!current.pics.length) return !cards.length && current.loadEnd ? { current, rows: [] } : undefined;
    const list = p.all('[class*="PicList_PicturesShow_main__"]')[0] || cards[0];
    const props = binding(list, x => Array.isArray(x?.filterPics) && typeof x.isPicInvalidFun === 'function');
    if (!props) return;
    // 组件已加载的图片可能多于已渲染的卡片。只按图片编号关联，未渲染的图片不能直接点击。
    const pics = new Set(current.pics.map(pic => pic.pictureId));
    if (pics.size !== current.pics.length || current.pics.some(pic => typeof pic.pictureId !== 'string' || !pic.pictureId)) return;
    const filtered = new Set(props.filterPics.map(pic => pic?.pictureId));
    if (hidden && (filtered.size !== props.filterPics.length || [...filtered].some(id => !pics.has(id)))) return;
    const rendered = new Map();
    for (const card of cards) {
      const box = card.querySelector('input[type="checkbox"]');
      if (!box) continue;
      if (!pics.has(box.value) || rendered.has(box.value)) return;
      const preview = card.querySelector('img');
      const thumb = preview?.currentSrc || preview?.src;
      rendered.set(box.value, { box, thumb, card });
    }
    const rows = [], unavailable = new Set(), pending = new Set();
    for (const pic of current.pics) {
      const { box, thumb, card } = rendered.get(pic.pictureId) || {};
      const asset = p.identity(pic.name, pic.fullUrl);
      const size = /^(\d+)x(\d+)$/.exec(pic.pixel);
      if ((hidden && !filtered.has(pic.pictureId)) || box?.disabled || box?.getAttribute('aria-disabled') === 'true' || pic.deleted) {
        if (asset) unavailable.add(asset.path);
        continue;
      }
      const passed = props.isPicInvalidFun(pic)?.passed;
      if (passed === false) {
        if (asset) unavailable.add(asset.path);
        continue;
      }
      if (passed !== true) {
        // 只读筛图不能漏掉待确认的候选。发布时只等待计划中的目标。
        if (deadline === undefined) {
          if (asset) pending.add(asset.path);
          continue;
        }
        waiting = '图片可用状态尚未确认';
        return;
      }
      if (!size || !asset || !asset.name) continue;
      const w = Number(size[1]), h = Number(size[2]);
      const ratio = w === h ? '1:1' : Math.abs(w * 4 - h * 3) <= 3 ? '3:4' : '';
      if (!ratio || Math.min(w, h) < 720) {
        unavailable.add(asset.path);
        continue;
      }
      const matched = p.identity('', thumb)?.path === asset.path;
      rows.push({ id: pic.pictureId, card, box: matched ? box : undefined,
        thumb: matched ? thumb : new URL(pic.fullUrl, location.href).origin + asset.path + '_320x320.jpg',
        asset: { path: asset.path, ratio, md5: pic.md5 || '', name: pic.name } });
    }
    // 虚拟列表只渲染可视区域。按当前筛选列表的编号定位，不用估算位置直接点选。
    function reveal(row) {
      if (row.card) {
        row.card.scrollIntoView?.({ block: 'center', inline: 'nearest' });
        return;
      }
      const items = hidden ? props.filterPics : current.pics;
      const index = items.findIndex(pic => pic.pictureId === row.id);
      if (index < 0 || !list.clientHeight || list.scrollHeight <= list.clientHeight) return;
      const center = list.scrollHeight * (index + 0.5) / items.length;
      list.scrollTop = Math.max(0, Math.min(center - list.clientHeight / 2, list.scrollHeight - list.clientHeight));
    }
    return { current, rows, unavailable, pending, reveal };
  }
  const wait = (key, before, controlsOnly) => p.wait(() => ready(key, before, controlsOnly), '', limit(15000),
    () => searchError('timeout', '图片空间读取超时，' + waiting + '，请保留原页面'));
  async function clear(controlsOnly = false) {
    beforeSearch();
    const directory = await p.wait(tree, '图片空间未找到全部图片目录，请保留原页面', limit(10000));
    const before = state();
    if (before.searchKey || directory.closest('[role="treeitem"]').getAttribute('aria-selected') !== 'true') {
      const alreadyAll = !before.searchKey && before.selectedGroup?.length === 1 && before.selectedGroup[0] === '0';
      directory.click();
      return wait('', alreadyAll ? undefined : before, controlsOnly);
    }
    return wait('', undefined, controlsOnly);
  }
  async function search(key, initial) {
    const { current } = initial || await clear(true);
    beforeSearch();
    const input = field();
    const icon = input.closest('.next-search')?.querySelector('.next-search-icon');
    if (!key || !icon || input.disabled || input.readOnly || state().pics !== current.pics) fail();
    input.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, key);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    if (input.value !== key) fail();
    icon.click();
    return wait(key, current);
  }
  async function more(before) {
    beforeSearch();
    const scroller = p.all('[class*="PicList_PicturesShow_main__"]')[0];
    if (!scroller || before.loadEnd) fail();
    scroller.scrollTop = scroller.scrollHeight;
    const next = await wait(before.searchKey, before);
    if (next.current.pics.length <= before.pics.length && !next.current.loadEnd) fail();
    if (!before.pics.every((pic, i) => pic.pictureId === next.current.pics[i]?.pictureId)) fail();
    return next;
  }
  const selected = () => state().selectedPics.map(pic => p.identity('', pic.fullUrl)?.path);
  const product = ctx.execute_soutuiProduct;
  if (!/^[1-9]\d*$/.test(ctx.itemId) || !Array.isArray(product.publishedPictures) || product.itemId !== ctx.itemId ||
      product.accountId !== ctx.accountId || product.shopName !== ctx.shopName) fail();
  function keyFor(phase) {
    if (phase === 'id') return ctx.itemId;
    if (phase !== 'name') fail();
    const title = typeof product.title === 'string' && product.title.trim();
    if (!title || /[\r\n]/.test(title)) p.fail('未能核实商品全名，请检查商品信息');
    return title;
  }
  const matches = (phase, name) => phase === 'id'
    ? new RegExp('(^|[^0-9])' + ctx.itemId + '([^0-9]|$)').test(name)
    : name.normalize('NFC').includes(keyFor(phase).normalize('NFC'));
  const excluded = new Set([product.mainImageUrl, ...product.publishedPictures].filter(Boolean).map(url => {
    const asset = p.identity('', url);
    if (!asset) fail();
    return asset.path;
  }));
  return { ...p, fail, readList: ready, waitForList: wait, search, clear, more, selected, keyFor, matches, excluded };
}`;
var scanGallery = String.raw`async function(ctx) {
  const deadline = Math.min(ctx.galleryDeadlineMs ?? Infinity, Date.now() + 60000);
  const g = await (${galleryRuntime})(ctx, deadline);
  if (g.selected().length) g.fail();
  const product = ctx.execute_soutuiProduct;
  const references = [...new Set([product.mainImageUrl, ...product.publishedPictures].filter(Boolean))];
  // 只在当前商品、选图任务和有序对照地址全部一致时复用。旧技能没有传入摘要，仍返回完整对照。
  let referenceKey;
  if (references.length) referenceKey = await (${receiptKey})([ctx.pickId, product.accountId, product.shopName, product.itemId, references]);
  const reuseReferences = !!referenceKey && referenceKey === ctx.galleryReferenceKey;
  // 旧技能没传上轮末号，继续返回单张缩略图。新技能直接接收对照图和指纹。
  const board = ctx.galleryReviewFrom === undefined ? null : (${galleryReview})();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 224;
  const pen = canvas.getContext('2d', { willReadFrequently: !!board });
  async function preview(row) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = row.thumb;
    let timer;
    try {
      const remaining = Math.min(8000, deadline - Date.now());
      if (remaining <= 0) throw new Error('图片空间读取超时');
      await Promise.race([img.decode(), new Promise((_, reject) => { timer = setTimeout(reject, remaining); })]);
      pen.fillStyle = '#fff';
      pen.fillRect(0, 0, 224, 224);
      const scale = 224 / Math.max(img.naturalWidth, img.naturalHeight);
      const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
      pen.drawImage(img, (224 - w) / 2, (224 - h) / 2, w, h);
      return board ? pen.getImageData(0, 0, 224, 224) : canvas.toDataURL('image/jpeg', 0.88).split(',')[1];
    } finally {
      clearTimeout(timer);
      img.removeAttribute?.('src');
    }
  }
  async function previews(records, start = 0) {
    const photos = [], unread = [];
    const sheet = board?.(start);
    for (let i = 0; i < records.length; i += 6) {
      if (Date.now() >= deadline) {
        if (records[i].reference) throw new Error('图片空间读取超时');
        unread.push(...records.slice(i).map(row => row.asset.path));
        break;
      }
      const results = await Promise.allSettled(records.slice(i, i + 6).map(preview));
      results.forEach((result, index) => {
        const row = records[i + index];
        if (result.status === 'fulfilled') {
          const photo = { ...row.asset, reference: !!row.reference };
          if (sheet) sheet.add(photo, result.value);
          else photo.preview = result.value;
          photos.push(photo);
        } else if (row.reference) throw new Error(Date.now() >= deadline ? '图片空间读取超时' : '图片空间的主图或已发配图无法读取，请保留原页面');
        else unread.push(row.asset.path);
      });
    }
    sheet?.flush();
    return { photos, unread };
  }
  // 对照图先独立保留，搜索超时后仍可用于补图排重。每轮仅接收本轮已核实的候选。
  const refs = await previews((reuseReferences ? [] : references).map(url => ({
    thumb: new URL(url).origin + g.identity('', url).path + '_320x320.jpg', reference: true,
  })));
  let page;
  async function scan(phase, offset, prior = []) {
    const searchKey = g.keyFor(phase);
    try {
      page = await g.search(searchKey, page);
      while (page.current.pics.length < offset) page = await g.more(page.current);
      if (offset && page.current.pics[offset - 1]?.pictureId !== ctx.galleryCursor)
        throw new Error('图片空间的图片顺序已变化，请核对上次查找位置');
      if (offset && page.current.pics.length === offset && !page.current.loadEnd) page = await g.more(page.current);
      const { current, rows } = page;
      const ids = new Set(current.pics.slice(offset).map(pic => pic.pictureId));
      const seen = new Set([...g.excluded, ...prior.map(photo => photo.path)]);
      const records = rows.filter(row => {
        if (!ids.has(row.id) || seen.has(row.asset.path) || !g.matches(phase, row.asset.name)) return false;
        seen.add(row.asset.path);
        return true;
      });
      const result = await previews(records, (ctx.galleryReviewFrom ?? 0) + prior.length);
      const stable = g.readList(searchKey) || await g.waitForList(searchKey);
      if (stable.current.pics !== current.pics || g.selected().length) g.fail();
      return { phase, searchKey, offset, cursor: current.pics.at(-1)?.pictureId || '', count: current.pics.length,
        end: current.loadEnd, ...result };
    } catch (error) {
      if (!['timeout', 'load-failed'].includes(error?.searchIssue) || g.selected().length) throw error;
      return { phase, searchKey, offset, searchIssue: error.searchIssue, photos: [] };
    }
  }
  const batch = await scan(ctx.galleryPhase, ctx.galleryOffset);
  if (ctx.galleryPhase === 'id' && batch.end && !batch.unread.length &&
      batch.photos.length < ctx.galleryNeed && Date.now() < deadline)
    batch.firstName = await scan('name', 0, batch.photos);
  canvas.width = canvas.height = 0;
  batch.photos = [...refs.photos, ...batch.photos];
  // 保留旧清单顶层字段。只附带本轮核对所需的商品信息，避免逐条转述已发配图。
  const { itemId, accountId, shopName, title, mainImageUrl, remaining, publishedPictures } = product;
  return { itemId: ctx.itemId, accountId: ctx.accountId, shopName: ctx.shopName, pickId: ctx.pickId,
    product: { itemId, accountId, shopName, title, mainImageUrl, remaining, publishedPictures },
    startCursor: ctx.galleryCursor, referenceKey, reuseReferences,
    ...batch };
}`;
var selectGallery = String.raw`async function(ctx) {
  const g = await (${galleryRuntime})(ctx);
  const uploaded = ctx.execute_soutuiImageBatchUploadReceipt?.images || [];
  const supplements = uploaded.map(image => ({ path: image.assetPath, ratio: ctx.soutuiRatio, source: 'canvas' }));
  if (supplements.length !== ctx.imageNames.length) g.fail();
  const mixed = ctx.soutuiOriginals.length > 0 && supplements.length > 0;
  const assets = [], chosen = () => assets.map(asset => asset.path);
  const same = paths => JSON.stringify(paths) === JSON.stringify(g.selected());
  let page;
  // 每次切回图库后补图可能分批回显，不能沿用第一次入库时的列表或上一张的倒计时。
  async function locate(key, path, supplement, requireBox = true) {
    let revealed;
    return g.wait(() => {
      // 列表就绪后只等本次目标的控件和预览，不被其他懒加载图片阻塞。
      const latest = g.readList(key);
      if (!latest) return;
      page = latest;
      if (page.unavailable?.has(path)) {
        if (supplement) throw new Error('图片空间中的本次补图不可用，未提交图文，请保留原页面');
        return { unavailable: true };
      }
      const matches = page.rows.filter(row => row.asset.path === path);
      if (matches.length > 1) g.fail();
      const row = matches[0];
      if (!row) return;
      if (!requireBox || row.box?.isConnected) return row;
      if (revealed !== (row.card || row.id)) {
        revealed = row.card || row.id;
        page.reveal(row);
      }
    }, '图片空间未能核实目标图片，未提交图文，请保留原页面', supplement ? 15000 : 5000);
  }
  if (supplements.length) {
    await g.clear(true);
    for (const asset of supplements) await locate('', asset.path, true, false);
  }
  // 原生上传可能默认选中补图。先撤销本次自动勾选，按原图在前、补图在后重排。
  for (const path of g.selected()) {
    if (!supplements.some(photo => photo.path === path)) g.fail();
    const row = await locate('', path, true);
    row.box.click();
    await g.wait(() => !g.selected().includes(path), '', 3000, g.fail);
  }
  if (!same([])) g.fail();
  async function choose(asset) {
    if (g.excluded.has(asset.path) || chosen().includes(asset.path)) return false;
    const filtered = asset.source === 'id' || asset.source === 'name';
    const supplement = asset.source === 'canvas';
    // 混合套先按已核实的路径复用当前卡片，仍按原图来源校验文件名。
    if (mixed) page = await g.waitForList(page.current.searchKey);
    const loaded = mixed && page.rows.some(row => row.asset.path === asset.path);
    const key = loaded ? page.current.searchKey : filtered ? g.keyFor(asset.source) : '';
    if (key !== page?.current.searchKey) {
      page = await (key ? g.search(key, page) : g.clear());
    } else if (!mixed && !supplement) page = await g.waitForList(key);
    // 只有原图的文件名搜索允许翻页。入库地址缺失或不可用时绝不滚到全部图片末尾。
    if (!supplement) {
      while (!page.pending?.has(asset.path) && !page.rows.some(row => row.asset.path === asset.path)) {
        if (!filtered || !key || page.current.loadEnd || page.unavailable?.has(asset.path)) return false;
        page = await g.more(page.current);
      }
    }
    const row = await locate(key, asset.path, supplement);
    if (row.unavailable) return false;
    if (!same(chosen()) || row.box.checked) g.fail();
    if (row.asset.ratio !== ctx.soutuiRatio || (filtered && !g.matches(asset.source, row.asset.name)) ||
        (asset.md5 && asset.md5 !== row.asset.md5)) return false;
    row.box.click();
    let selectedAt;
    const accepted = await g.wait(() => {
      if (g.all('.next-message-error,.next-message-warning,[role="alert"]').some(node =>
        /重复|不合规|不可用|不符合/.test(node.textContent))) return 'rejected';
      if (!same([...chosen(), asset.path])) { selectedAt = undefined; return; }
      selectedAt ??= Date.now();
      if (Date.now() - selectedAt >= 250) return 'ok';
    }, '', 3500, g.fail);
    if (accepted === 'rejected') {
      if (same([...chosen(), asset.path])) row.box.click();
      await g.wait(() => same(chosen()) && !g.all('.next-message-error,.next-message-warning,[role="alert"]')
        .some(node => /重复|不合规|不可用|不符合/.test(node.textContent)), '', 6000, g.fail);
      return false;
    }
    assets.push(asset);
    return true;
  }
  const spare = [...ctx.soutuiAlternates];
  for (const asset of [...ctx.soutuiOriginals, ...supplements]) {
    let selected = await choose(asset);
    while (!selected && asset.source !== 'canvas' && spare.length) selected = await choose(spare.shift());
    if (!selected) g.fail();
  }
  if (!same(chosen()) || assets.length !== ctx.soutuiPhotoCount) g.fail();
  const button = await g.wait(() => g.button('button[class*="Footer_selectOk"]',
    new RegExp('^确定[（(]' + assets.length + '[）)]$')), '', 3000, g.fail);
  if (!same(chosen())) g.fail();
  // 只传实际原图序号和新增的入库地址。技能用原计划恢复其余字段，再逐项核对摘要。
  const pool = [...ctx.soutuiOriginals, ...ctx.soutuiAlternates];
  const key = await (${receiptKey})([ctx.itemId, ctx.accountId, ctx.shopName, chosen(),
    uploaded.map(row => [row.taskId, row.imagePath, row.assetPath])]);
  if (!same(chosen()) || !button.isConnected) g.fail();
  button.setAttribute('data-dabi-soutui-select', '');
  return { assets, ...(key && { record: { key,
    originals: assets.slice(0, ctx.soutuiOriginals.length).map(asset => pool.indexOf(asset)),
    uploads: uploaded.map(row => row.assetPath),
  } }) };
}`;

// packages/tx/qianniu/soutui/publish/publish-receipt.ts
var unknown = (stage = "\u53D7\u7406") => publishError("PUBLISH_RESULT_UNKNOWN", `\u5343\u725B${stage}\u7ED3\u679C\u5F85\u6838\u5B9E\uFF0C\u8BF7\u5728\u539F\u5E97\u94FA\u68C0\u67E5\u7D20\u6750\u8BB0\u5F55\uFF0C\u907F\u514D\u91CD\u590D\u53D1\u5E03`);
function readSoutuiData({ status, body }, stage) {
  if (status === 401 || status === 403) throw publishError("AUTH_REQUIRED", "\u8BF7\u5728\u539F\u5E97\u94FA\u6838\u5BF9\u767B\u5F55\u72B6\u6001\u548C\u7D20\u6750\u8BB0\u5F55");
  if (!Number.isInteger(status) || status < 200 || status >= 300 || !body || typeof body !== "object") throw unknown(stage);
  const { ret, data } = body;
  if (!Array.isArray(ret) || !ret.length || !ret.every((code) => typeof code === "string")) throw unknown(stage);
  if (!ret.every((code) => code.split("::")[0] === "SUCCESS")) {
    if (ret.some((code) => /CAPTCHA|USER_VALIDATE|RGV587/.test(code))) throw publishError("RISK_CAPTCHA", "\u8BF7\u5728\u539F\u9875\u9762\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1\u5E76\u6838\u5BF9\u7D20\u6750\u8BB0\u5F55");
    if (ret.some((code) => /SESSION_EXPIRED|TOKEN_EXPIRED|TOKEN_EMPTY|USER_NOT_LOGIN/.test(code))) throw publishError("AUTH_REQUIRED", "\u8BF7\u767B\u5F55\u539F\u5E97\u94FA\u5E76\u6838\u5BF9\u7D20\u6750\u8BB0\u5F55");
    throw publishError("PUBLISH_REJECTED", "\u5343\u725B\u672A\u53D7\u7406\u672C\u6B21\u641C\u63A8\u7D20\u6750\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762\u63D0\u793A");
  }
  if (data?.result === false) throw publishError("PUBLISH_REJECTED", "\u5343\u725B\u672A\u786E\u8BA4\u672C\u6B21\u63D0\u4EA4\u6210\u529F\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762\u63D0\u793A");
  return data;
}
function contentIdOf(id) {
  if (typeof id === "string" && /^[1-9]\d*$/.test(id) || typeof id === "number" && Number.isSafeInteger(id) && id > 0) return String(id);
  return void 0;
}
function parseSoutuiReceipt(response, step) {
  const data = readSoutuiData(response);
  const contentId = contentIdOf(data?.contentId ?? data?.result);
  const previous2 = step?.params?.previousContentIds;
  if (!contentId || Array.isArray(previous2) && previous2.includes(contentId)) throw unknown();
  return { accepted: true, contentId };
}
function parseSoutuiSubmission(response, step) {
  const data = readSoutuiData(response, "\u63D0\u4EA4");
  const contentId = contentIdOf(data?.contentId ?? data?.result);
  const previous2 = step?.params?.previousContentIds;
  if (contentId && Array.isArray(previous2) && previous2.includes(contentId)) throw unknown("\u63D0\u4EA4");
  if (contentId) return { submitted: true, contentId };
  if (data?.result === true) return { submitted: true };
  throw unknown("\u63D0\u4EA4");
}

// packages/tx/qianniu/soutui/publish/image.ts
var editor = createPublishEditor("soutui-image");
var pickerFrame = {
  urlIncludes: [pickerUrl + "?", "from=content-publish"],
  parent: { urlIncludes: [editor.startUrl] }
};
function execute(fn, description, saveAs, timeout, frame) {
  return {
    action: "execute",
    params: { fn, ...saveAs && { saveAs } },
    description,
    ...timeout && { timeout },
    ...frame && { target: { frame } }
  };
}
var validatedFrame = 'iframe[src^="' + pickerUrl + '?"]';
var enabledPicker = imagePickerButton + ':not(:disabled):not([aria-disabled="true"])';
var pickerMarker = "data-dabi-soutui-open-picker";
var pickerTarget = { selector: enabledPicker + "[" + pickerMarker + "]" };
var checkPickerEntry = `function(q, ctx) {
  (${checkSoutuiItem})(q, ctx);
  const s = q.snapshot(), rules = q.config.publishParams;
  if (q.all('${validatedFrame}').length) q.fail('\u56FE\u7247\u7A7A\u95F4\u5DF2\u6253\u5F00\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  if (s.title || s.boundTitle || s.body.trim() || s.pictures.length || s.onlineTime)
    q.fail('\u53D1\u5E03\u9875\u5DF2\u6709\u7D20\u6750\u3001\u6587\u6848\u6216\u5B9A\u65F6\u8BBE\u7F6E\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  const buttons = q.all('${imagePickerButton}');
  if (buttons.length > 1) q.fail('\u5343\u725B\u56FE\u6587\u4E0A\u4F20\u5165\u53E3\u4E0D\u552F\u4E00\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  const upload = buttons[0];
  if (!upload?.matches('${enabledPicker}') || upload.textContent.trim() !== '\u4E0A\u4F20\u56FE\u7247') return null;
  if (Number(rules.item_min) !== 1 || Number(rules.item_max) !== 1 || Number(rules.short_title_min) !== 5 ||
      upload.ownerDocument.querySelector('.short-title-form input')?.maxLength !== 20 ||
      Number(rules.text_min) !== 10 || Number(rules.text_max) !== 1000)
    q.fail('\u5343\u725B\u56FE\u6587\u8868\u5355\u89C4\u5219\u5DF2\u53D8\u5316\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  return upload;
}`;
var begin = `async function(ctx) {
  const readEditor = ${editor.runtime};
  let previous, bounds;
  const button = await readEditor().wait(() => {
    const q = readEditor();
    const ready = q.form.items?.length && q.all('[class*="item-v2--list-item--"][data-id]').length;
    const upload = ready && (${checkPickerEntry})(q, ctx);
    if (!upload) { previous = null; return false; }
    const rect = upload.getBoundingClientRect();
    const stable = previous === upload && ['left', 'top', 'width', 'height'].every(
      key => Math.abs(bounds[key] - rect[key]) <= 1);
    previous = upload;
    bounds = rect;
    return stable && upload;
  }, '\u7B49\u5F85\u5173\u8054\u5546\u54C1\u548C\u4E0A\u4F20\u56FE\u7247\u5165\u53E3\u5C31\u7EEA\u8D85\u65F6\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  document.querySelectorAll('button[${pickerMarker}]').forEach(el => el.removeAttribute('${pickerMarker}'));
  button.setAttribute('${pickerMarker}', '');
  button.addEventListener('click', () => button.removeAttribute('${pickerMarker}'), { capture: true, once: true });
  return { accountKey: ctx.accountId, documentId: performance.timeOrigin };
}`;
var recheckPicker = `function(ctx) {
  const q = (${editor.runtime})();
  q.own(ctx);
  const upload = (${checkPickerEntry})(q, ctx);
  const targets = document.querySelectorAll('${pickerTarget.selector}');
  if (!upload || targets.length !== 1 || targets[0] !== upload) q.fail('\u5343\u725B\u56FE\u6587\u4E0A\u4F20\u5165\u53E3\u5DF2\u53D8\u5316\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  return true;
}`;
var checkPhotos = `function(p, ctx) {
  const expected = (${publishImageAssets})(ctx);
  const pictures = p.images();
  if (!expected || expected.length !== (ctx.soutuiPhotoCount ?? ctx.imageNames.length) || pictures.length !== expected.length ||
      document.querySelector('${validatedFrame}')) return false;
  const identity = ${imageIdentity};
  return pictures.every((photo, i) => identity('', photo.url)?.path === expected[i].path &&
    (!ctx.soutuiGallery || (ctx.soutuiRatio === '1:1' ? photo.width > 0 && photo.width === photo.height :
      photo.height > 0 && Math.abs(4 * photo.width - 3 * photo.height) <= 3)));
}`;
var waitForPhotos = `async function(ctx) {
  const p = (${editor.runtime})();
  await p.wait(() => {
    const q = (${editor.runtime})(); q.own(ctx); (${checkSoutuiItem})(q, ctx);
    return (${checkPhotos})(q, ctx);
  }, '\u56FE\u7247\u56DE\u586B\u987A\u5E8F\u6216\u753B\u5E45\u5F85\u6838\u5B9E\uFF0C\u672A\u63D0\u4EA4\u56FE\u6587\uFF0C\u8BF7\u68C0\u67E5\u539F\u7F16\u8F91\u9875');
  return true;
}`;
var verify = `function(ctx) {
  const p = (${editor.runtime})(); p.own(ctx); (${checkSoutuiItem})(p, ctx);
  const s = p.snapshot();
  if (!(${checkPhotos})(p, ctx) || s.title !== ctx.title || s.boundTitle !== ctx.title ||
      s.body !== ctx.content || !p.savedCopyMatches() || s.onlineTime)
    p.fail('\u56FE\u7247\u3001\u6807\u9898\u6216\u5B8C\u6574\u6587\u6848\u5C1A\u672A\u6B63\u786E\u56DE\u586B\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762');
  return true;
}`;
function imageNames(images, single = false, minimum = 3) {
  if (!Array.isArray(images) || (single ? images.length !== 1 : images.length < minimum || images.length > 9) || images.some((file) => typeof file !== "string" || !/^(?:\/|[A-Za-z]:[\\/]|\\\\)/.test(file) || !/\.(?:jpe?g|png|webp)$/i.test(file)))
    throw publishError("QIANNIU_INVALID_IMAGES", single ? "\u8BF7\u63D0\u4F9B\u672C\u6B21\u751F\u6210\u7684\u4E00\u5F20\u6210\u54C1\u56FE\u7684\u5B8C\u6574\u8DEF\u5F84" : "\u8BF7\u63D0\u4F9B 3\uFF5E9 \u5F20\u672C\u673A JPG\u3001PNG \u6216 WebP \u6210\u54C1\u56FE\u7684\u5B8C\u6574\u8DEF\u5F84");
  const names = images.map((file) => file.split(/[\\/]/).at(-1).replace(/\.(?:jpe?g|png|webp)$/i, "").trim().normalize("NFC"));
  if (names.some((name) => !name) || new Set(names).size !== names.length)
    throw publishError("QIANNIU_DUPLICATE_IMAGE_NAMES", "\u56FE\u7247\u6587\u4EF6\u540D\u987B\u4E92\u4E0D\u76F8\u540C\uFF0C\u624D\u80FD\u5728\u5343\u725B\u56FE\u7247\u7A7A\u95F4\u6838\u5BF9\u6BCF\u5F20\u56FE");
  return names;
}
function isTaskId(value) {
  return typeof value === "string" && /^[A-Za-z0-9_-]+$/.test(value);
}
function isAssetPath(value) {
  if (typeof value !== "string" || !/^\/(?!\/)[^\s?#\\]+\.(?:jpe?g|png|webp)$/i.test(value)) return false;
  return new URL(value, "https://img.alicdn.com").pathname === value;
}
function galleryImages(input) {
  const invalid = () => publishError("QIANNIU_INVALID_GALLERY", "\u8BF7\u6CBF\u7528\u672C\u6B21\u9009\u56FE\u8BA1\u5212\u3001\u539F\u5E97\u94FA\u548C\u672C\u5957\u7684\u5B8C\u6574\u914D\u56FE");
  let batch;
  try {
    batch = JSON.parse(String(input.generatedBatch));
  } catch {
    throw invalid();
  }
  if (!batch || input.images !== void 0 || !input.shopName || batch.shopName !== input.shopName || batch.itemId !== input.itemId || batch.accountId !== input.accountId || !["1:1", "3:4"].includes(batch.ratio) || !Array.isArray(batch.originals) || !Array.isArray(batch.images) || !Array.isArray(batch.alternates) || batch.imageCount !== batch.images.length + batch.originals.length || batch.imageCount < 3 || batch.imageCount > 9) throw invalid();
  const paths = /* @__PURE__ */ new Set(), digests = /* @__PURE__ */ new Set();
  for (const asset of [...batch.originals, ...batch.alternates]) {
    if (!asset || !isAssetPath(asset.path) || paths.has(asset.path) || asset.ratio !== batch.ratio || !["id", "name", "all"].includes(asset.source) || asset.md5 && (typeof asset.md5 !== "string" || digests.has(asset.md5))) throw invalid();
    paths.add(asset.path);
    if (asset.md5) digests.add(asset.md5);
  }
  const tasks = /* @__PURE__ */ new Set(), files = [];
  for (const row2 of batch.images) {
    if (!row2 || !isTaskId(row2.taskId) || tasks.has(row2.taskId) || !batch.referencePath || row2.path === batch.referencePath || row2.uploadReceipt !== void 0) throw invalid();
    tasks.add(row2.taskId);
    files.push(row2.path);
  }
  return {
    soutuiGallery: true,
    soutuiOriginals: batch.originals,
    soutuiAlternates: batch.alternates,
    soutuiPhotoCount: batch.imageCount,
    soutuiRatio: batch.ratio,
    imageNames: files.length ? imageNames(files, false, 1) : [],
    ...files.length && { images: files, soutuiUploadWithPublish: true, soutuiUploadBatchTaskIds: [...tasks] }
  };
}
function publishImages(input, batchSubmit = false) {
  if (!batchSubmit && input.imageSource === "gallery") return galleryImages(input);
  if (!batchSubmit && input.imageSource === "provided" && input.generatedBatch === void 0) {
    return { images: input.images, imageNames: imageNames(input.images), soutuiUploadWithPublish: true, soutuiLocalImages: true };
  }
  const invalid = () => publishError("QIANNIU_GENERATED_BATCH_REQUIRED", "\u8BF7\u4F7F\u7528\u539F\u751F\u6210\u8BA1\u5212\u5DF2\u9F50\u5907\u7684\u56FE\u7247\u8BB0\u5F55\u548C\u672C\u6761\u56FE\u7247\u8303\u56F4");
  if (input.imageSource !== void 0 && input.imageSource !== "generated") throw invalid();
  let batch;
  try {
    batch = JSON.parse(String(input.generatedBatch));
  } catch {
    throw invalid();
  }
  if (!batch || batch.itemId !== input.itemId || batch.accountId !== input.accountId || !Number.isInteger(batch.imageCount) || batch.imageCount < 3 || batch.imageCount > 9 || !Array.isArray(batch.images) || batch.images.length !== batch.imageCount || typeof batch.referencePath !== "string" || !batch.referencePath.trim() || input.images !== void 0 || batch.uploadMode !== void 0 && batch.uploadMode !== "publish" && batch.uploadMode !== "inline") throw invalid();
  const inline = batch.uploadMode === "inline";
  const uploadWithPublish = inline || batch.uploadMode === "publish";
  const startIndex = batch.startIndex ?? 1;
  const publishCount = batch.publishCount ?? batch.imageCount;
  if (!Number.isInteger(startIndex) || startIndex < 1 || !Number.isInteger(publishCount) || startIndex + publishCount - 1 > batch.imageCount || publishCount !== batch.imageCount && (publishCount !== 3 || (startIndex - 1) % 3 !== 0)) throw invalid();
  if (batchSubmit && (batch.uploadMode === "publish" || batch.imageCount % 3 !== 0 || publishCount !== 3)) throw invalid();
  if (!batchSubmit && inline && publishCount !== batch.imageCount) throw invalid();
  if (batch.uploadMode === "publish" && (batch.imageCount % 3 !== 0 || publishCount !== 3)) throw invalid();
  const tasks = /* @__PURE__ */ new Set();
  const paths = /* @__PURE__ */ new Set();
  const files = [];
  const assets = [];
  for (const row2 of batch.images) {
    if (!row2 || !isTaskId(row2.taskId) || tasks.has(row2.taskId) || typeof row2.path !== "string" || row2.path === batch.referencePath) throw invalid();
    tasks.add(row2.taskId);
    files.push(row2.path);
    const receipt = row2.uploadReceipt;
    if (uploadWithPublish) {
      if (receipt !== void 0) throw invalid();
      continue;
    }
    if (!receipt || receipt.itemId !== batch.itemId || receipt.accountId !== batch.accountId || receipt.taskId !== row2.taskId || receipt.imagePath !== row2.path || !isAssetPath(receipt.assetPath) || paths.has(receipt.assetPath)) throw invalid();
    paths.add(receipt.assetPath);
    assets.push({ path: receipt.assetPath });
  }
  const start = startIndex - 1, end = start + publishCount;
  const names = imageNames(files).slice(start, end);
  const requiredSlots = batchSubmit ? { soutuiRequiredSlots: batch.imageCount / 3 } : {};
  if (uploadWithPublish) {
    return {
      images: files.slice(start, end),
      imageNames: names,
      soutuiUploadBatchTaskIds: [...tasks].slice(start, end),
      soutuiUploadWithPublish: true,
      ...requiredSlots
    };
  }
  return {
    imageNames: names,
    soutuiLibraryAssets: assets.slice(start, end),
    ...requiredSlots
  };
}
var openEditorPicker = [
  // 表单未加载和登录、验证分开返回。只允许技能按原任务重新开页，不能在原页重复点击。
  { action: "assertPageState", timeout: 15e3, retry: 0, description: "\u7B49\u5F85\u56FE\u6587\u53D1\u5E03\u8868\u5355", params: {
    passWhen: [{ type: "exist", selector: '.short-title-form input[maxlength="20"]' }],
    failWhen: [
      { type: "visible", selector: "#login-form", errorCode: "AUTH_REQUIRED", errorMessage: "\u8BF7\u5728\u539F\u9875\u9762\u767B\u5F55\u76EE\u6807\u5E97\u94FA" },
      { type: "visible", selector: "#baxia-dialog-content, #nc_1_wrapper", errorCode: "RISK_CAPTCHA", errorMessage: "\u8BF7\u5728\u539F\u9875\u9762\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1" }
    ],
    errorCode: "QIANNIU_EDITOR_TIMEOUT",
    errorMessage: "\u56FE\u6587\u53D1\u5E03\u8868\u5355\u52A0\u8F7D\u8D85\u65F6\uFF0C\u5C1A\u672A\u4E0A\u4F20\u6216\u63D0\u4EA4"
  } },
  execute(begin, "\u6838\u5BF9\u5E97\u94FA\u3001\u5173\u8054\u5546\u54C1\u53CA\u56FE\u6587\u53D1\u5E03\u8981\u6C42", "soutuiEditor", 25e3),
  // 长距离移动可以重试一次。悬停后复核原页，点击只派发一次，避免迟到回执引起重复打开。
  { action: "hover", target: pickerTarget, retry: 1, description: "\u79FB\u81F3\u5343\u725B\u4E0A\u4F20\u56FE\u7247\u5165\u53E3" },
  { ...execute(recheckPicker, "\u590D\u6838\u5E97\u94FA\u3001\u5546\u54C1\u53CA\u4E0A\u4F20\u56FE\u7247\u5165\u53E3"), postWait: 0 },
  { action: "click", target: pickerTarget, retry: 0, description: "\u6253\u5F00\u8BE5\u5E97\u94FA\u7684\u5343\u725B\u56FE\u7247\u7A7A\u95F4" },
  { action: "waitForSelector", target: { selector: 'input[placeholder="\u641C\u7D22\u56FE\u7247\u540D\u79F0"]', frame: pickerFrame }, timeout: 2e4, retry: 0, description: "\u7B49\u5F85\u5343\u725B\u56FE\u7247\u7A7A\u95F4" }
];
var openPicker = [
  ...soutuiProductSteps,
  execute(openSoutuiEditor(editor.startUrl), "\u7528\u540C\u4E00\u5E97\u94FA\u548C\u5DF2\u6838\u5BF9\u5546\u54C1\u6253\u5F00\u641C\u63A8\u56FE\u6587\u53D1\u5E03\u9875"),
  ...openEditorPicker
];
var qianniuGallery = {
  prepareVariables(input) {
    const identity2 = soutuiProductIdentity(input);
    const { shopName, pickId, phase, cursor = "", offset = "0", need = "0", deadlineMs, referenceKey, reviewFrom } = input;
    if (typeof shopName !== "string" || !shopName.trim() || !isTaskId(pickId) || phase !== "id" && phase !== "name" || typeof offset !== "string" || !/^\d+$/.test(offset) || !Number.isSafeInteger(Number(offset)) || (Number(offset) ? !isTaskId(cursor) : cursor !== "") || typeof need !== "string" || !/^\d+$/.test(need) || !Number.isSafeInteger(Number(need)) || reviewFrom !== void 0 && (typeof reviewFrom !== "string" || !/^\d{1,9}$/.test(reviewFrom)) || deadlineMs !== void 0 && (typeof deadlineMs !== "string" || !/^[1-9]\d*$/.test(deadlineMs) || !Number.isSafeInteger(Number(deadlineMs))))
      throw publishError("QIANNIU_INVALID_GALLERY", "\u8BF7\u4F7F\u7528\u672C\u6B21\u5546\u54C1\u6838\u5BF9\u540E\u7684\u9009\u56FE\u8BF7\u6C42");
    return {
      ...qianniuSoutui.prepareVariables({ itemId: identity2.itemId }),
      ...identity2,
      shopName,
      pickId,
      soutuiGallery: true,
      galleryPhase: phase,
      galleryCursor: cursor,
      galleryOffset: Number(offset),
      galleryNeed: Number(need),
      ...reviewFrom !== void 0 && { galleryReviewFrom: Number(reviewFrom) },
      ...typeof referenceKey === "string" && /^[a-f0-9]{64}$/.test(referenceKey) && { galleryReferenceKey: referenceKey },
      ...deadlineMs !== void 0 && { galleryDeadlineMs: Number(deadlineMs) }
    };
  },
  script: {
    id: "qianniu-soutui-image-pick",
    platform: "qianniu",
    name: "\u5343\u725B\u641C\u63A8 \xB7 \u7B5B\u9009\u56FE\u7247\u7A7A\u95F4\u539F\u56FE",
    taskName: "qianniu_soutui_pick_image",
    merchantTargetPolicy: "required",
    startUrl: qianniuSoutui.script.startUrl,
    dedupeWindowMs: 3e5,
    description: "\u6838\u5BF9\u540C\u4E00\u5E97\u94FA\u3001\u5546\u54C1\u548C\u7A7A\u4F4D\u3002\u6309\u56FE\u7247\u6587\u4EF6\u540D\u5148\u641C\u5B8C\u6574\u5546\u54C1 ID\uFF0C\u4E0D\u8DB3\u65F6\u518D\u641C\u5546\u54C1\u5168\u540D\u3002\u4E0D\u4E0A\u4F20\u6216\u63D0\u4EA4\u3002",
    variables: [
      { key: "itemId", type: "text", label: "\u5546\u54C1 ID" },
      { key: "accountId", type: "text", label: "\u539F\u5E97\u94FA\u8D26\u53F7 ID" },
      { key: "shopName", type: "text", label: "\u539F\u5E97\u94FA\u540D\u79F0" },
      { key: "pickId", type: "text", label: "\u672C\u6B21\u9009\u56FE\u7F16\u53F7" },
      { key: "phase", type: "select", label: "\u67E5\u627E\u8303\u56F4", options: [
        { value: "id", label: "\u6309\u5546\u54C1 ID" },
        { value: "name", label: "\u6309\u5546\u54C1\u5168\u540D" }
      ] },
      { key: "offset", type: "text", label: "\u5DF2\u6838\u5BF9\u56FE\u7247\u6570" },
      { key: "cursor", type: "text", label: "\u4E0A\u4E00\u6279\u672B\u5F20\u56FE\u7247\u7F16\u53F7" },
      { key: "need", type: "text", label: "\u8FD8\u9700\u6838\u5BF9\u7684\u539F\u56FE\u5F20\u6570" },
      { key: "deadlineMs", type: "text", label: "\u672C\u5546\u54C1\u627E\u56FE\u622A\u6B62\u65F6\u95F4\uFF08\u6BEB\u79D2\uFF0C\u53EF\u9009\uFF09" },
      { key: "referenceKey", type: "text", label: "\u672C\u6B21\u5DF2\u6838\u5BF9\u7684\u53C2\u8003\u56FE\u7247\u6807\u8BC6\uFF08\u53EF\u9009\uFF09" },
      { key: "reviewFrom", type: "text", label: "\u4E0A\u8F6E\u5BF9\u7167\u56FE\u672B\u5C3E\u7F16\u53F7\uFF08\u53EF\u9009\uFF09" }
    ],
    steps: [
      ...openPicker,
      { ...execute(scanGallery, "\u6838\u5BF9\u641C\u7D22\u7ED3\u679C\u3001\u53EF\u7528\u72B6\u6001\u548C\u753B\u5E45\uFF0C\u5236\u4F5C\u9009\u56FE\u5BF9\u7167", "soutuiGallery", void 0, pickerFrame), retry: 0 },
      execute(`function(ctx) {
        const p = (${editor.runtime})(); p.own(ctx); (${checkSoutuiItem})(p, ctx);
        const url = URL.createObjectURL(new Blob([JSON.stringify(ctx.execute_soutuiGallery)], {type:'application/json'}));
        setTimeout(() => URL.revokeObjectURL(url), 60000);
        return { url };
      }`, "\u51C6\u5907\u672C\u5546\u54C1\u9009\u56FE\u6E05\u5355", "soutuiGallery"),
      { action: "downloadFile", description: "\u4FDD\u5B58\u672C\u6B21\u9009\u56FE\u6E05\u5355\u548C\u7F29\u7565\u56FE", params: {
        urlFromContext: "execute_soutuiGallery.url",
        filename: "\u641C\u63A8\u9009\u56FE\u6E05\u5355.json",
        saveAs: "soutuiGalleryFile"
      } },
      execute(
        "function(ctx) { URL.revokeObjectURL(ctx.execute_soutuiGallery.url); return null; }",
        "\u5B8C\u6210\u672C\u8F6E\u56FE\u7247\u6838\u5BF9",
        "soutuiGallery"
      )
    ]
  }
};
var prepareUpload = [
  execute(preparePicker, "\u6253\u5F00\u56FE\u7247\u7A7A\u95F4\u7684\u6210\u54C1\u5BFC\u5165\u5165\u53E3", "soutuiPicker", 2e4, pickerFrame),
  execute(prepareInput, "\u51C6\u5907\u5343\u725B\u539F\u751F\u56FE\u7247\u4E0A\u4F20\u5165\u53E3", void 0, 2e4, pickerFrame)
];
var uploadImages = {
  action: "upload",
  target: { frame: pickerFrame, selector: nativeUploadButton },
  value: "{{images}}",
  description: "\u4E0A\u4F20\u672C\u6B21\u6210\u54C1\u5230\u8BE5\u5E97\u94FA\u7684\u5343\u725B\u56FE\u7247\u7A7A\u95F4"
};
var uploadBatch = [
  ...prepareUpload,
  execute(watchBatchUpload, "\u51C6\u5907\u6838\u5BF9\u672C\u6B21\u56FE\u7247\u7684\u4E0A\u4F20\u7ED3\u679C", void 0, 2e4, pickerFrame),
  uploadImages,
  execute(confirmBatchUpload, "\u6838\u5BF9\u672C\u6B21\u6BCF\u5F20\u56FE\u7247\u7684\u4E0A\u4F20\u7ED3\u679C", "soutuiImageBatchUploadReceipt", 125e3, pickerFrame)
];
var qianniuImageUpload = {
  prepareVariables(input) {
    const identity2 = soutuiProductIdentity(input);
    if (!isTaskId(input.taskId)) throw publishError("QIANNIU_INVALID_IMAGE_TASK", "\u8BF7\u4F7F\u7528\u672C\u5F20\u6210\u54C1\u7684\u539F\u751F\u6210\u4EFB\u52A1 ID");
    return {
      ...qianniuSoutui.prepareVariables({ itemId: identity2.itemId }),
      ...identity2,
      images: input.images,
      imageNames: imageNames(input.images, true),
      soutuiUploadTaskId: input.taskId
    };
  },
  script: {
    id: "qianniu-soutui-image-upload",
    platform: "qianniu",
    name: "\u5343\u725B\u641C\u63A8 \xB7 \u5165\u5E93\u4E00\u5F20\u751F\u6210\u56FE",
    taskName: "qianniu_soutui_upload_image",
    merchantTargetPolicy: "required",
    startUrl: qianniuSoutui.script.startUrl,
    dedupeWindowMs: 3e5,
    description: "\u5C06\u5DF2\u751F\u6210\u7684\u4E00\u5F20\u6210\u54C1\u56FE\u4E0A\u4F20\u5230\u539F\u5E97\u94FA\u56FE\u7247\u7A7A\u95F4\uFF0C\u9010\u5F20\u8FD4\u56DE\u5165\u5E93\u8BB0\u5F55\u3002",
    variables: [
      { key: "itemId", type: "text", label: "\u5DF2\u6838\u5BF9\u7684\u5546\u54C1 ID" },
      { key: "accountId", type: "text", label: "\u6838\u5BF9\u8BE5\u5546\u54C1\u65F6\u7684\u5E97\u94FA\u8D26\u53F7 ID" },
      { key: "taskId", type: "text", label: "\u672C\u5F20\u56FE\u7247\u7684\u539F\u751F\u6210\u4EFB\u52A1 ID" },
      { key: "images", type: "files", label: "\u672C\u5F20\u751F\u6210\u56FE\u7684\u5B8C\u6574\u8DEF\u5F84", accept: ".jpg,.jpeg,.png,.webp" }
    ],
    steps: [
      ...openPicker,
      ...prepareUpload,
      execute(watchSingleUpload, "\u51C6\u5907\u6838\u5BF9\u5343\u725B\u5165\u5E93\u7ED3\u679C", void 0, 2e4, pickerFrame),
      uploadImages,
      execute(confirmUploaded, "\u786E\u8BA4\u672C\u5F20\u6210\u54C1\u5DF2\u5165\u5E93", "soutuiImageUploadReceipt", 125e3, pickerFrame)
    ]
  }
};
var qianniuImageUploadBatch = {
  prepareVariables(input) {
    const identity2 = soutuiProductIdentity(input);
    const names = imageNames(input.images);
    const invalid = () => publishError("QIANNIU_INVALID_IMAGE_BATCH", "\u8BF7\u6309\u751F\u6210\u8BA1\u5212\u987A\u5E8F\u63D0\u4F9B 3\uFF5E9 \u5F20\u65B0\u56FE\u53CA\u5BF9\u5E94\u7684\u751F\u6210\u4EFB\u52A1 ID");
    let taskIds;
    try {
      taskIds = JSON.parse(String(input.taskIds));
    } catch {
      throw invalid();
    }
    if (!Array.isArray(taskIds) || taskIds.length !== names.length || !taskIds.every(isTaskId) || new Set(taskIds).size !== taskIds.length) throw invalid();
    const { requiredSlots } = input;
    if (requiredSlots !== void 0 && (typeof requiredSlots !== "string" || !/^[1-3]$/.test(requiredSlots) || Number(requiredSlots) * 3 !== names.length)) throw invalid();
    return {
      ...qianniuSoutui.prepareVariables({ itemId: identity2.itemId }),
      ...identity2,
      images: input.images,
      imageNames: names,
      soutuiUploadBatchTaskIds: taskIds,
      ...requiredSlots !== void 0 && { soutuiUploadRequiredSlots: Number(requiredSlots) }
    };
  },
  script: {
    ...qianniuImageUpload.script,
    id: "qianniu-soutui-image-upload-batch",
    name: "\u5343\u725B\u641C\u63A8 \xB7 \u6279\u91CF\u5165\u5E93\u751F\u6210\u56FE",
    taskName: "qianniu_soutui_upload_image_batch",
    description: "\u4E00\u6B21\u4E0A\u4F20\u672C\u6279 3\uFF5E9 \u5F20\u751F\u6210\u56FE\uFF0C\u9010\u5F20\u786E\u8BA4\u5165\u5E93\u8BB0\u5F55\u3002",
    variables: [
      ...qianniuImageUpload.script.variables.slice(0, 2),
      { key: "taskIds", type: "textarea", label: "\u6309\u6210\u54C1\u987A\u5E8F\u6392\u5217\u7684\u751F\u6210\u4EFB\u52A1 ID \u5217\u8868\uFF08JSON\uFF09" },
      { key: "images", type: "files", label: "\u6309\u751F\u6210\u8BA1\u5212\u6392\u5217\u7684\u672C\u6279\u6210\u54C1\u56FE", accept: ".jpg,.jpeg,.png,.webp" },
      { key: "requiredSlots", type: "text", label: "\u6574\u6279\u9884\u6838\u5BF9\u7684\u56FE\u6587\u5751\u4F4D\u6570\uFF08\u53EF\u9009\uFF09" }
    ],
    steps: [...openPicker, ...uploadBatch]
  }
};
var publishReady = "execute_soutuiPublishReady";
var submitImage = {
  action: "activateAndWaitForResponse",
  target: { selector: 'button[data-autolog="key=publisher_ok_clk"]', text: "\u786E\u8BA4" },
  when: publishReady,
  timeout: 12e4,
  description: "\u786E\u8BA4\u4E00\u6B21\u5E76\u6838\u5B9E\u5343\u725B\u53D7\u7406\u7ED3\u679C",
  params: {
    activation: "mouseClickWithFallback",
    urlPattern: "https://h5api.m.taobao.com/h5/mtop.taobao.spongebob.item.material.publish/1.0/*",
    successPath: "ret.0",
    successEquals: "SUCCESS::\u8C03\u7528\u6210\u529F",
    requiredPaths: [],
    saveAs: "publishReceipt",
    responseHandler: "soutui-image-receipt",
    previousContentIds: "{{previousContentIds}}"
  }
};
var fillImagePost = [
  ...uploadBatch.map((step) => ({ ...step, when: "soutuiUploadWithPublish" })),
  execute(`function(ctx) {
    return !ctx.soutuiUploadWithPublish || ctx.execute_soutuiImageBatchUploadReceipt?.status === 'confirmed';
  }`, "\u786E\u8BA4\u672C\u6761\u56FE\u7247\u53EF\u7528\u4E8E\u53D1\u5E03", "soutuiPublishReady"),
  ...[
    { ...execute(`async function(ctx) {
      if (ctx.soutuiGallery) return (${selectGallery})(ctx);
      return (${selectUploaded})(ctx);
    }`, "\u6309\u5957\u9009\u5165\u539F\u56FE\u548C\u672C\u6B21\u5165\u5E93\u7684\u56FE\u7247\uFF0C\u6838\u5BF9\u5C01\u9762\u53CA\u987A\u5E8F", "soutuiSelected", void 0, pickerFrame), retry: 0 },
    { action: "click", target: { selector: pickerSelectButton, frame: pickerFrame }, retry: 0, description: "\u5C06\u5DF2\u9009\u56FE\u7247\u56DE\u586B\u5230\u672C\u6B21\u56FE\u6587" },
    execute(waitForPhotos, "\u6838\u5BF9\u56FE\u7247\u5DF2\u6309\u539F\u987A\u5E8F\u56DE\u586B\u56FE\u6587", void 0, 25e3),
    execute(editor.fillTitle, "\u586B\u5199\u6807\u9898\u5E76\u6838\u5BF9\u56DE\u586B"),
    execute(editor.fillBody, "\u586B\u5199\u5B8C\u6574\u5185\u5BB9\u63CF\u8FF0"),
    execute(editor.commitBody, "\u4FDD\u5B58\u5E76\u6838\u5BF9\u5B8C\u6574\u63CF\u8FF0"),
    execute(verify, "\u786E\u8BA4\u5546\u54C1\u3001\u5168\u90E8\u56FE\u7247\u3001\u6807\u9898\u4E0E\u63CF\u8FF0")
  ].map((step) => ({ ...step, when: publishReady }))
];
function previousContentIdsOf(value) {
  let ids;
  try {
    ids = JSON.parse(String(value ?? "[]"));
  } catch {
  }
  if (!Array.isArray(ids) || new Set(ids).size !== ids.length || ids.some((id) => typeof id !== "string" || !/^[1-9]\d*$/.test(id))) {
    throw publishError("QIANNIU_INVALID_BATCH", "\u8BF7\u4F7F\u7528\u672C\u6279\u5DF2\u786E\u8BA4\u7684\u5185\u5BB9 ID");
  }
  return ids;
}
var qianniuImage = {
  prepareVariables(input) {
    const copy = soutuiPublishCopy(input);
    if (input.shopName !== void 0 && (typeof input.shopName !== "string" || !input.shopName.trim())) {
      throw publishError("QIANNIU_INVALID_PRODUCT", "\u8BF7\u4F7F\u7528\u539F\u5E97\u94FA\u540D\u79F0");
    }
    return {
      ...qianniuSoutui.prepareVariables({ itemId: copy.itemId }),
      ...copy,
      ...publishImages(input),
      ...input.shopName && { shopName: input.shopName },
      ...input.previousContentIds !== void 0 && { previousContentIds: previousContentIdsOf(input.previousContentIds) }
    };
  },
  responseHandlers: { "soutui-image-receipt": parseSoutuiReceipt },
  script: {
    id: "qianniu-soutui-image-publish",
    platform: "qianniu",
    name: "\u5343\u725B\u641C\u63A8 \xB7 \u53D1\u5E03\u5546\u54C1\u56FE\u6587",
    taskName: "qianniu_soutui_publish_image",
    merchantTargetPolicy: "required",
    startUrl: qianniuSoutui.script.startUrl,
    dedupeWindowMs: 3e5,
    description: "\u6838\u5BF9\u5546\u54C1\u548C\u5269\u4F59\u5751\u4F4D\uFF0C\u6309\u539F\u987A\u5E8F\u4E0A\u4F20\u672C\u7EC4\u56FE\u7247\u6216\u9009\u7528\u5DF2\u5165\u5E93\u56FE\u7247\uFF0C\u63D0\u4EA4\u4E00\u6761\u641C\u63A8\u56FE\u6587\u3002\u53D6\u5F97\u53D7\u7406\u56DE\u6267\u548C\u5185\u5BB9 ID \u540E\u76F4\u63A5\u767B\u8BB0\u7ED3\u679C\uFF0C\u4E0D\u518D\u6253\u5F00\u5546\u54C1\u9875\u590D\u6838\u3002",
    variables: [
      { key: "itemId", type: "text", label: "\u5DF2\u6838\u5BF9\u7684\u5546\u54C1 ID" },
      { key: "accountId", type: "text", label: "\u6838\u5BF9\u8BE5\u5546\u54C1\u65F6\u7684\u5E97\u94FA\u8D26\u53F7 ID" },
      { key: "imageSource", type: "select", label: "\u6210\u54C1\u6765\u6E90", default: "generated", options: [
        { value: "gallery", label: "\u56FE\u7247\u7A7A\u95F4\u539F\u56FE\u548C\u8865\u56FE" },
        { value: "generated", label: "\u672C\u6B21\u751F\u6210" },
        { value: "provided", label: "\u7528\u6237\u63D0\u4F9B\u6210\u54C1" }
      ] },
      { key: "generatedBatch", type: "textarea", label: "\u672C\u6279\u5168\u90E8\u751F\u6210\u56FE\u7684\u8BB0\u5F55\u548C\u672C\u6761\u56FE\u7247\u8303\u56F4\uFF08JSON\uFF09" },
      { key: "images", type: "files", label: "\u7528\u6237\u63D0\u4F9B\u7684 3\uFF5E9 \u5F20\u539F\u56FE", accept: ".jpg,.jpeg,.png,.webp" },
      { key: "title", type: "text", label: "\u6807\u9898\uFF085\uFF5E20 \u5B57\uFF09" },
      { key: "content", type: "textarea", label: "\u5185\u5BB9\u63CF\u8FF0\uFF0810\uFF5E1000 \u5B57\uFF09" },
      { key: "previousContentIds", type: "textarea", label: "\u672C\u6279\u6B64\u524D\u5DF2\u786E\u8BA4\u7684\u5185\u5BB9 ID\uFF08JSON \u6570\u7EC4\uFF0C\u53EF\u9009\uFF09" },
      { key: "shopName", type: "text", label: "\u6838\u5BF9\u5546\u54C1\u65F6\u7684\u5E97\u94FA\u540D\u79F0\uFF08\u53EF\u9009\uFF09" }
    ],
    steps: [...openPicker, ...fillImagePost, submitImage]
  }
};
var qianniuImageBatchSubmit = {
  prepareVariables(input) {
    const copy = soutuiPublishCopy(input);
    const images = publishImages(input, true);
    const previousContentIds = previousContentIdsOf(input.previousContentIds);
    const requiredSlots = "soutuiRequiredSlots" in images && images.soutuiRequiredSlots;
    const invalid = () => publishError("QIANNIU_INVALID_PRODUCT", "\u8BF7\u4F7F\u7528\u672C\u6279\u5546\u54C1\u6838\u5BF9\u8FD4\u56DE\u7684\u8D26\u53F7\u3001\u5546\u54C1\u53CA\u53EF\u7528\u5751\u4F4D");
    let product;
    try {
      product = JSON.parse(String(input.productSnapshot));
    } catch {
      throw invalid();
    }
    if (!requiredSlots || !product || product.itemId !== copy.itemId || product.accountId !== copy.accountId || !Number.isSafeInteger(product.remaining) || product.remaining < requiredSlots || typeof product.title !== "string" || typeof product.mainImageUrl !== "string" || typeof product.detailUrl !== "string") throw invalid();
    if (product.mainImageUrl) {
      const image = URL.canParse(product.mainImageUrl) && new URL(product.mainImageUrl);
      if (!image || image.protocol !== "https:" || image.username || image.password || image.port || !image.hostname.endsWith(".alicdn.com")) throw invalid();
    }
    if (product.detailUrl) {
      const detail = URL.canParse(product.detailUrl) && new URL(product.detailUrl);
      if (!detail || detail.protocol !== "https:" || detail.username || detail.password || detail.port || !["item.taobao.com", "detail.tmall.com"].includes(detail.hostname) || detail.pathname !== "/item.htm" || detail.searchParams.getAll("id").length !== 1 || detail.searchParams.get("id") !== copy.itemId) throw invalid();
    }
    const contentData = { items: [{ itemId: copy.itemId, title: product.title, picUrl: product.mainImageUrl, itemUrl: product.detailUrl }] };
    return { ...copy, ...images, previousContentIds, soutuiContentData: encodeURIComponent(JSON.stringify(contentData)) };
  },
  responseHandlers: { "soutui-image-submission": parseSoutuiSubmission },
  script: {
    id: "qianniu-soutui-image-batch-submit",
    platform: "qianniu",
    name: "\u5343\u725B\u641C\u63A8 \xB7 \u9009\u56FE\u5E76\u63D0\u4EA4\u4E00\u6761\u56FE\u6587",
    taskName: "qianniu_soutui_submit_image_batch",
    merchantTargetPolicy: "required",
    dedupeWindowMs: 3e5,
    startUrl: `${editor.startUrl}&content_data={{soutuiContentData}}`,
    description: "\u76F4\u63A5\u6253\u5F00\u540C\u4E00\u5546\u54C1\u7684\u56FE\u6587\u7F16\u8F91\u9875\uFF0C\u4ECE\u672C\u6279\u5DF2\u5165\u5E93\u7684\u6210\u54C1\u4E2D\u9009\u7528\u672C\u7EC4 3 \u5F20\u56FE\uFF0C\u8FD4\u56DE\u63D0\u4EA4\u7ED3\u679C\u3002",
    variables: [
      ...qianniuImage.script.variables.map((variable) => {
        if (variable.key === "imageSource") return { ...variable, options: [{ value: "generated", label: "\u672C\u6B21\u751F\u6210" }] };
        if (variable.key === "images") return { ...variable, label: "\u672C\u7EC4 3 \u5F20\u6210\u54C1\u56FE\uFF08\u7531\u751F\u6210\u8BB0\u5F55\u63D0\u4F9B\uFF09" };
        return variable;
      }),
      { key: "productSnapshot", type: "textarea", label: "\u672C\u6279\u5546\u54C1\u6838\u5BF9\u7ED3\u679C\uFF08JSON\uFF09" }
    ],
    steps: [...openEditorPicker, ...fillImagePost, {
      ...submitImage,
      description: "\u63D0\u4EA4\u4E00\u6B21\u5E76\u6838\u5BF9\u672C\u6761\u63D0\u4EA4\u7ED3\u679C",
      params: { ...submitImage.params, responseHandler: "soutui-image-submission" }
    }]
  }
};
var qianniuImageBatchList = {
  prepareVariables(input) {
    const identity2 = soutuiProductIdentity(input);
    return { ...qianniuSoutui.prepareVariables({ itemId: identity2.itemId }), ...identity2 };
  },
  script: {
    id: "qianniu-soutui-image-batch-list",
    platform: "qianniu",
    name: "\u5343\u725B\u641C\u63A8 \xB7 \u6253\u5F00\u6279\u91CF\u63D0\u4EA4\u540E\u7684\u7D20\u6750\u5217\u8868",
    taskName: "qianniu_soutui_image_batch_list",
    merchantTargetPolicy: "required",
    startUrl: qianniuSoutui.script.startUrl,
    dedupeWindowMs: 3e5,
    description: "\u6279\u91CF\u56FE\u6587\u63D0\u4EA4\u7ED3\u675F\u540E\u6253\u5F00\u5E76\u6838\u5BF9\u539F\u5E97\u94FA\u7684\u641C\u63A8\u7D20\u6750\u5217\u8868\u3002",
    variables: qianniuImage.script.variables.slice(0, 2),
    steps: [soutuiProductSteps[0], execute(`function(ctx) {
      if (!${SOUTUI_PAGE_URL} || String(window.QN_WORKBENCH_CFG?.user?.userid) !== ctx.accountId)
        throw new Error('\u5F53\u524D\u9875\u9762\u4E0D\u662F\u539F\u5E97\u94FA\u7684\u641C\u63A8\u7D20\u6750\u5217\u8868');
      return true;
    }`, "\u786E\u8BA4\u5DF2\u6253\u5F00\u539F\u5E97\u94FA\u641C\u63A8\u7D20\u6750\u5217\u8868", "soutuiBatchList")]
  }
};

// packages/tx/qianniu/soutui/publish/index.ts
var qianniuSoutuiAutomations = [
  qianniuSoutui,
  qianniuImageUpload,
  qianniuImageUploadBatch,
  qianniuImage,
  qianniuImageBatchSubmit,
  qianniuImageBatchList,
  qianniuDeleteArticle,
  qianniuGallery
];

// packages/tx/qianniu/index.ts
var qianniuPlatformPackage = {
  automations: qianniuSoutuiAutomations,
  dataQueryScenes: { myseller: queryScene },
  dataQueries: qianniuDataQueries,
  manifest: qianniuPlatformManifest,
  pages: [qianniuChatRecordsPage, qianniuContentInspirationPage, qianniuEvaluationPage, qianniuSoutuiPage],
  canOpenSidePanel({ url }) {
    const context = { url, tabId: null };
    return { openable: this.pages.some((page) => page.match(context)) };
  },
  resolveSidePanelNavigation({ previousUrl, url }) {
    return resolveQianniuSidePanelNavigation(previousUrl, url);
  }
};
var qianniu_default = qianniuPlatformPackage;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  QIANNIU_CHAT_EXPORT_CAPABILITY,
  QIANNIU_CHAT_FIRST_100_LIMIT,
  QIANNIU_CHAT_OBSERVATIONS,
  QIANNIU_CHAT_RANGE_SELECTION_THRESHOLD,
  QIANNIU_CHAT_RECORD_OUTPUT_FIELDS,
  QIANNIU_CHAT_RECORD_PATH,
  QIANNIU_MESSAGE_API,
  QIANNIU_MTOP_REQUEST_DELAY_MAX_MS,
  QIANNIU_MTOP_REQUEST_DELAY_MIN_MS,
  QIANNIU_PAGE_CONTEXT_PROBE_JS,
  buildQianniuAnalysisSuggestion,
  buildQianniuChatWorkbookSheet,
  buildQianniuMessageRequestSource,
  buildQianniuViewModel,
  collectQianniuChatRecordsViaMtop,
  createQianniuMtopCollectorRuntime,
  isQianniuChatRecordUrl,
  isQianniuContentInspirationUrl,
  isQianniuUrl,
  matchQianniuChatRecordsPage,
  normalizeQianniuChatRecordDataset,
  normalizeQianniuPageContext,
  normalizeQianniuPageProbe,
  observeQianniuChatData,
  parseQianniuMessagePage,
  qianniuChatObservations,
  qianniuChatRecordsPage,
  qianniuContentInspirationPage,
  qianniuMtopRequestDelayMs,
  qianniuPage,
  qianniuPlatformPackage,
  recordsFromQianniuMessagePage,
  resetQianniuChatState,
  runQianniuChatAction,
  seedQianniuPageState,
  selectQianniuChatExportDataset
});
