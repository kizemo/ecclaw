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

// packages/tx/databank/index.ts
var databank_exports = {};
__export(databank_exports, {
  databankPlatformPackage: () => databankPlatformPackage,
  default: () => databank_default
});
module.exports = __toCommonJS(databank_exports);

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

// packages/tx/databank/query-scene.ts
var queryScene = merchantQueryScene("https://databank.tmall.com", `
  if (location.pathname === '/errorPage/noGroupAuth') throw new Error('PLATFORM_PERMISSION_DENIED: \u5F53\u524D\u8D26\u53F7\u672A\u5F00\u901A\u6570\u636E\u94F6\u884C\u6216\u6CA1\u6709\u6570\u636E\u94F6\u884C\u6743\u9650');
  sellerNick = text(window.baseConfig?.nick);
  return !!sellerNick;
`);

// packages/tx/databank/manifest.ts
var databankPlatformManifest = {
  schemaVersion: 1,
  packageId: "databank",
  displayName: "\u5929\u732B\u6570\u636E\u94F6\u884C",
  version: "0.0.5",
  clientVersion: { stable: "3.0.22", preview: "3.0.21" },
  platform: "taobao-family",
  sites: ["tmall"],
  pages: []
};

// packages/tx/databank/data-queries/config.json
var config_default = {
  endpoint: "https://databank.tmall.com/api/paasapi",
  scene: "https://databank.tmall.com/#/inflowOutflow",
  timeoutMs: 3e4,
  defaultPageSize: 50,
  maxPageSize: 200,
  batchSize: 50,
  maxRetry: 1,
  backoffMs: 1e3,
  rateLimit: {
    maxQps: 2,
    retryAfterMs: 6e4
  },
  dataTypeDefault: "include_self",
  paths: {
    datareadyRange: "/api/v1/dataready/range",
    listLeafCategory: "/api/dimension/listLeafCategory",
    inflowOutflowList: "/api/v1/competition/inflowOutflow/list"
  }
};

// packages/tx/databank/data-queries/list-leaf-category.ts
function createListLeafCategoryRuntime(serializedConfig) {
  const require2 = (name) => {
    if (name === "../config.json") return serializedConfig;
    throw new Error("\u672A\u6CE8\u518C\u7684 require: " + name);
  };
  const query = async function listLeafCategory(params = {}) {
    const p = params || {};
    const CONFIG = tryRequireConfig() || {};
    const endpoint = CONFIG.endpoint;
    if (!endpoint) {
      return { ok: false, error: "CONFIG_MISSING", message: "config.json \u672A\u52A0\u8F7D\u6216\u7F3A\u5C11 endpoint \u5B57\u6BB5" };
    }
    const timeoutMs = Number(p.timeoutMs || CONFIG.timeoutMs || 3e4);
    const query2 = {
      path: CONFIG.paths && CONFIG.paths.listLeafCategory || "/api/dimension/listLeafCategory",
      isOrderByMainCate: "true",
      type: "AUTH_BRAND_LEAF_CATE",
      _: Date.now()
    };
    const qs = Object.keys(query2).map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(query2[k])}`).join("&");
    const url = `${endpoint}?${qs}`;
    const csrf = document.querySelector("meta[name=_csrf]") && document.querySelector("meta[name=_csrf]").getAttribute("token") || "";
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    let resp;
    try {
      resp = await fetch(url, {
        method: "GET",
        credentials: "include",
        headers: Object.assign({ accept: "*/*" }, csrf ? { "x-csrf-token": csrf } : {}),
        signal: ctrl ? ctrl.signal : void 0
      });
    } catch (e) {
      if (timer) clearTimeout(timer);
      const isAbort = e && (e.name === "AbortError" || /abort/i.test(String(e.message || e)));
      return { ok: false, error: isAbort ? "TIMEOUT" : "NETWORK_ERROR", message: String(e && e.message || e) };
    }
    if (timer) clearTimeout(timer);
    if (!resp.ok) return { ok: false, error: "HTTP_" + resp.status, message: `HTTP ${resp.status}` };
    let body;
    try {
      body = await resp.json();
    } catch (e) {
      return { ok: false, error: "PARSE_ERROR", message: "\u54CD\u5E94\u975E JSON" };
    }
    if (!body || typeof body !== "object") {
      return { ok: false, error: "INVALID_RESPONSE", message: "\u54CD\u5E94\u7F3A\u5C11\u7C7B\u76EE\u6570\u636E\uFF0C\u4E0D\u80FD\u5F53\u4F5C\u7A7A\u5217\u8868" };
    }
    if (body.errCode !== 0 && body.errCode != null) {
      return { ok: false, error: "BIZ_ERROR", errCode: body.errCode, message: body.errMsg || "\u4E1A\u52A1\u5931\u8D25" };
    }
    if (!Array.isArray(body.data)) {
      return { ok: false, error: "INVALID_RESPONSE", message: "\u54CD\u5E94\u7F3A\u5C11\u7C7B\u76EE\u5217\u8868\uFF0C\u8BF7\u786E\u8BA4\u8D26\u53F7\u6743\u9650\u548C\u63A5\u53E3\u8FD4\u56DE" };
    }
    const leaves = [];
    const walk = (nodes) => {
      (nodes || []).forEach((n) => {
        if (!n) return;
        if (n.leaf && n.cateId) {
          leaves.push({
            cateId: n.cateId,
            cateName: n.cateName,
            cateFullName: n.cateFullName,
            cateLevel: n.cateLevel
          });
        }
        if (n.children) walk(n.children);
      });
    };
    walk(body.data);
    let categories = leaves;
    if (p.keyword) {
      const kw = String(p.keyword);
      categories = leaves.filter(
        (c) => c.cateFullName && c.cateFullName.includes(kw) || c.cateName && c.cateName.includes(kw)
      );
    }
    if (Number(p.limit) > 0) categories = categories.slice(0, Number(p.limit));
    return { ok: true, total: categories.length, categories };
  };
  function tryRequireConfig() {
    try {
      return require2("../config.json");
    } catch (_) {
      return null;
    }
  }
  return { query };
}
var listLeafCategoryQuery = {
  scene: "databank",
  description: "\u6570\u636E\u94F6\u884C-\u6388\u6743\u53F6\u5B50\u7C7B\u76EE\u5217\u8868",
  args: {
    "keyword": "\u9009\u586B",
    "limit": "\u9009\u586B"
  },
  buildExpression(args) {
    return `(${createListLeafCategoryRuntime.toString()})(${JSON.stringify(config_default)}).query(${JSON.stringify(args)})`;
  }
};

// packages/tx/databank/data-queries/index.ts
var databankDataQueries = {
  "list-leaf-category": listLeafCategoryQuery
};

// packages/tx/databank/index.ts
var databankPlatformPackage = {
  manifest: databankPlatformManifest,
  pages: [],
  dataQueryScenes: { databank: queryScene },
  dataQueries: databankDataQueries,
  canOpenSidePanel: () => ({ openable: false })
};
var databank_default = databankPlatformPackage;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  databankPlatformPackage
});
