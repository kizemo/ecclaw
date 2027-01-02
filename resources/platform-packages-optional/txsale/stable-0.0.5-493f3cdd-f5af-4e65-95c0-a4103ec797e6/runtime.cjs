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

// packages/tx/txsale/index.ts
var txsale_exports = {};
__export(txsale_exports, {
  default: () => txsale_default,
  txsalePlatformPackage: () => txsalePlatformPackage
});
module.exports = __toCommonJS(txsale_exports);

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
function pageIdentityExpression(url, read, waitMs) {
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
      const ready = (() => { ${read} })();
      if (ready) return { origin: location.origin, documentId: performance.timeOrigin, loginUserId, sellerNick, shopName, accountNick };
      if (Date.now() >= deadline) break;
      await new Promise(resolve => setTimeout(resolve, 200));
    } while (true);
    throw new Error('ACCOUNT_IDENTITY_UNCONFIRMED: \u5F53\u524D\u5E73\u53F0\u8D26\u53F7\u4FE1\u606F\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u7B49\u5F85\u9875\u9762\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5');
  })()`;
}
function merchantQueryScene(url, read, details) {
  return {
    url,
    loginUrl: url,
    loginExpression: loginExpression(url),
    async prepare(context) {
      const expression = (waitMs) => pageIdentityExpression(url, read, waitMs);
      const page = await context.evaluate(expression(Math.min(2e4, Math.max(0, context.timeoutMs - 1e3))));
      let actor = context.identity ?? (page.loginUserId && page.sellerNick ? { loginUserId: page.loginUserId, sellerNick: page.sellerNick } : void 0);
      if (!actor) actor = workbenchIdentity(await context.readDocument("https://myseller.taobao.com/home.htm"));
      const shop = details ? await context.evaluate(details(Math.max(1, context.timeoutMs - 1e3))) : void 0;
      const identity = confirmSceneIdentity({ ...page, ...shop }, actor);
      return { identity, guardExpression: `(async () => {
        const current = await (${expression(0)});
        if (['origin', 'documentId', 'loginUserId', 'sellerNick', 'shopName', 'accountNick'].some(key => current[key] !== ${JSON.stringify(page)}[key])) throw new Error('TARGET_IDENTITY_CHANGED: \u5F53\u524D\u5E73\u53F0\u8D26\u53F7\u6216\u9875\u9762\u5DF2\u53D8\u5316\uFF0C\u5DF2\u505C\u6B62\u53D6\u6570');
        return true;
      })()` };
    }
  };
}
function saleShopIdentityExpression(timeoutMs) {
  return `(async () => {
    const deadline = Date.now() + ${Math.max(1, timeoutMs)};
    const fail = () => { throw new Error('ACCOUNT_IDENTITY_UNCONFIRMED: \u672A\u80FD\u8BFB\u53D6\u8425\u9500\u4E2D\u5FC3\u7684\u771F\u5B9E\u5E97\u94FA\u8D44\u6599\uFF0C\u5DF2\u505C\u6B62\u53D6\u6570'); };
    while (typeof window.lib?.mtop?.request !== 'function' && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 200));
    if (location.origin !== 'https://sale.taobao.com') throw new Error('LOGIN_REQUIRED: \u8BF7\u5728\u8425\u9500\u4E2D\u5FC3\u5B8C\u6210\u767B\u5F55');
    if (typeof window.lib?.mtop?.request !== 'function' || Date.now() >= deadline) fail();
    let response;
    try {
      response = await window.lib.mtop.request({ api: 'mtop.taobao.jdy.resource.shop.info.get', v: '1.0', data: {}, type: 'get', dataType: 'jsonp', timeout: Math.max(1, deadline - Date.now()) });
    } catch (error) { response = error; }
    const ret = Array.isArray(response?.ret) ? response.ret.filter(value => typeof value === 'string') : [];
    if (ret.some(value => /FAIL_SYS_SESSION_EXPIRED|FAIL_SYS_LOGIN/.test(value))) throw new Error('LOGIN_REQUIRED: \u8BF7\u5728\u8425\u9500\u4E2D\u5FC3\u5B8C\u6210\u767B\u5F55');
    if (ret.some(value => /RGV587|USER_VALIDATE|TRAFFIC_LIMIT|CAPTCHA/i.test(value))) throw new Error('RISK_CONTROL: \u8BF7\u5728\u8425\u9500\u4E2D\u5FC3\u5B8C\u6210\u4EBA\u5DE5\u9A8C\u8BC1');
    if (!ret.some(value => value.startsWith('SUCCESS::'))) fail();
    const shop = response?.data?.result;
    const shopName = typeof shop?.shopName === 'string' ? shop.shopName.trim() : '';
    const sellerNick = typeof shop?.nick === 'string' ? shop.nick.trim() : '';
    if (!shopName || !sellerNick) fail();
    return { shopName, sellerNick };
  })()`;
}
function workbenchIdentity(document) {
  const url = new URL(document.url);
  if (/rgv587|punish|captcha/i.test(url.href)) throw new SceneError("RISK_CONTROL", "\u8D26\u53F7\u6838\u5BF9\u9047\u5230\u98CE\u63A7\uFF0C\u8BF7\u5728\u6D4F\u89C8\u5668\u5B8C\u6210\u4EBA\u5DE5\u9A8C\u8BC1");
  if (url.origin !== "https://myseller.taobao.com" || /login/i.test(url.pathname)) throw new SceneError("LOGIN_REQUIRED", "\u8BF7\u5728\u5F53\u524D\u5E73\u53F0\u5B8C\u6210\u767B\u5F55");
  if (document.status !== 200) throw new SceneError("ACCOUNT_IDENTITY_UNCONFIRMED", "\u8D26\u53F7\u6838\u5BF9\u9875\u9762\u8BFB\u53D6\u5931\u8D25");
  const user = /window\.QN_WORKBENCH_CFG\s*=\s*\{\s*user\s*:\s*\{([\s\S]*?)\}/.exec(document.body)?.[1];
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

// packages/tx/txsale/query-scene.ts
var queryScene = merchantQueryScene("https://sale.taobao.com", `
  accountNick = text(window.userInfo?.userNick);
  return !!accountNick;
`, saleShopIdentityExpression);

// packages/tx/txsale/manifest.ts
var txsalePlatformManifest = {
  schemaVersion: 1,
  packageId: "txsale",
  displayName: "\u6DD8\u5B9D\u8425\u9500",
  version: "0.0.5",
  clientVersion: { stable: "3.0.22", preview: "3.0.21" },
  platform: "taobao-family",
  sites: ["taobao"],
  pages: []
};

// packages/tx/txsale/data-queries/get-ltao-signed-status-counts.ts
function createGetLtaoSignedStatusCountsRuntime() {
  function getCookie(name) {
    const parts = (globalThis.document?.cookie || "").split(";");
    for (const part of parts) {
      const index = part.indexOf("=");
      if (index < 0) continue;
      const key = part.slice(0, index).trim();
      if (key === name) return decodeURIComponent(part.slice(index + 1));
    }
    return "";
  }
  function readEnv(key) {
    try {
      if (typeof process !== "undefined" && process.env && process.env[key]) return process.env[key];
    } catch (_) {
    }
    try {
      if (globalThis.__env__ && globalThis.__env__[key]) return globalThis.__env__[key];
    } catch (_) {
    }
    return "";
  }
  function resolveOrigin(options) {
    return options?.origin || readEnv("TAOBAO_SALE_BASE_URL") || readEnv("SALE_API_ORIGIN") || "https://sale.taobao.com";
  }
  function appendParams(url, params) {
    for (const [key, value] of Object.entries(params || {})) {
      if (value === void 0 || value === null || value === "") continue;
      url.searchParams.set(key, typeof value === "object" ? JSON.stringify(value) : String(value));
    }
  }
  function pickNumber(obj, keys) {
    for (const key of keys) {
      const value = obj?.[key];
      if (value !== void 0 && value !== null && value !== "") return Number(value);
    }
    return void 0;
  }
  async function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  async function requestJsonOnce(url, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.timeout || 2e4);
    try {
      const resp = await fetch(url.toString(), {
        method: options.method || "GET",
        credentials: "include",
        headers: options.headers || { Accept: "application/json,text/plain,*/*" },
        body: options.body,
        signal: controller.signal
      });
      const text = await resp.text();
      let json;
      try {
        json = text ? JSON.parse(text) : null;
      } catch (error) {
        return { ok: false, httpStatus: resp.status, error: "JSON_PARSE_FAILED: " + error.message, text };
      }
      if (!resp.ok) return { ok: false, httpStatus: resp.status, error: "HTTP_" + resp.status, raw: json };
      const businessOk = json?.success !== false;
      return {
        ok: businessOk,
        httpStatus: resp.status,
        error: businessOk ? null : json?.message || json?.errorMessage || json?.errorCode || "BUSINESS_FAILED",
        data: json?.data?.data ?? json?.data ?? json,
        raw: json
      };
    } catch (error) {
      return { ok: false, error: error.name === "AbortError" ? "REQUEST_TIMEOUT" : error.message };
    } finally {
      clearTimeout(timer);
    }
  }
  async function requestJson(url, options = {}) {
    const backoff = options.backoff || [500, 1500, 3e3];
    const maxRetries = options.retries ?? 2;
    let attempt = 0;
    while (true) {
      const result = await requestJsonOnce(url, options);
      const status = result.httpStatus;
      const transient = result.error === "REQUEST_TIMEOUT" || status === 429 || typeof status === "number" && status >= 500 && status < 600;
      if (result.ok || !transient || attempt >= maxRetries) return result;
      const wait = backoff[Math.min(attempt, backoff.length - 1)];
      await sleep(wait);
      attempt += 1;
    }
  }
  async function saleRequest(path, requestParams = {}, options = {}) {
    const token = getCookie("_tb_token_") || globalThis._tb_token_ || "";
    const url = new URL(path, resolveOrigin(options));
    const finalParams = { ...requestParams };
    if (token) finalParams._tb_token_ = token;
    finalParams.__sm_request__ = true;
    appendParams(url, finalParams);
    return requestJson(url, { timeout: options.timeout });
  }
  function normalizeCounts(data) {
    return {
      signedCount: pickNumber(data, ["signedCount", "signCount", "allCount", "totalCount"]),
      riskCount: pickNumber(data, ["riskCount", "riskItemCount", "needProcessCount"]),
      auditFailCount: pickNumber(data, ["auditFailCount", "auditFailedCount"]),
      auditingCount: pickNumber(data, ["auditingCount", "auditCount"]),
      onsellCount: pickNumber(data, ["onsellCount", "onlineCount"]),
      activityCancelCount: pickNumber(data, ["activityCancelCount", "cancelCount"]),
      endCount: pickNumber(data, ["endCount", "finishCount"])
    };
  }
  const query = async function getLtaoSignedStatusCounts(params = {}) {
    const result = await saleRequest(
      "/extend/api/gpMyItemInfoQueryHttp.json",
      {},
      { timeout: params.timeout, origin: params.origin }
    );
    if (!result.ok) return result;
    const data = result.data || {};
    return {
      ok: true,
      counts: normalizeCounts(data),
      riskList: data.riskList || data.riskItems || [],
      data,
      raw: result.raw
    };
  };
  return { query };
}
var getLtaoSignedStatusCountsQuery = {
  scene: "sale",
  description: "\u6DD8\u5B9D\u79D2\u6740-\u6E05\u9000/\u98CE\u9669\u5546\u54C1\u8BA1\u6570",
  args: {},
  buildExpression(args) {
    return `(${createGetLtaoSignedStatusCountsRuntime.toString()})().query(${JSON.stringify(args)})`;
  }
};

// packages/tx/txsale/data-queries/index.ts
var txsaleDataQueries = {
  "get-ltao-signed-status-counts": getLtaoSignedStatusCountsQuery
};

// packages/tx/txsale/index.ts
var txsalePlatformPackage = {
  manifest: txsalePlatformManifest,
  pages: [],
  dataQueryScenes: { sale: queryScene, taobao: queryScene },
  dataQueries: txsaleDataQueries,
  canOpenSidePanel: () => ({ openable: false })
};
var txsale_default = txsalePlatformPackage;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  txsalePlatformPackage
});
