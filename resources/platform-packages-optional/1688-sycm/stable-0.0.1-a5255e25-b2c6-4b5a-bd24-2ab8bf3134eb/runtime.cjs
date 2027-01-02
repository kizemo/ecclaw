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
    for (let key2 of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key2) && key2 !== except)
        __defProp(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// packages/tx/1688-sycm/index.ts
var sycm_exports = {};
__export(sycm_exports, {
  alibaba1688SycmPlatformPackage: () => alibaba1688SycmPlatformPackage,
  default: () => sycm_default
});
module.exports = __toCommonJS(sycm_exports);

// packages/tx/1688-sycm/market-industry-groups/index.ts
var import_plugins2 = require("@dabi/plugins");

// packages/tx/1688-sycm/market-industry-groups/collection.ts
var import_plugins = require("@dabi/plugins");
var import_promises = require("node:timers/promises");

// packages/tx/1688-sycm/market-industry-groups/model.ts
var import_node_crypto = require("node:crypto");
var groupDimensions = [
  { key: "byr", section: "\u884C\u4E1A\u4E70\u5BB6", title: "\u65B0\u8001\u4E70\u5BB6\u5360\u6BD4", buyerOnly: true },
  { key: "sex", section: "\u8EAB\u4EFD\u4FE1\u606F", title: "\u6027\u522B" },
  { key: "provice", section: "\u8EAB\u4EFD\u4FE1\u606F", title: "\u5730\u57DF\u5206\u5E03\uFF08\u7701\u4EFD\uFF09" },
  { key: "city", section: "\u8EAB\u4EFD\u4FE1\u606F", title: "\u5730\u57DF\u5206\u5E03\uFF08\u57CE\u5E02\uFF09" },
  { key: "class_type", section: "\u8EAB\u4EFD\u4FE1\u606F", title: "\u4E70\u5BB6\u8EAB\u4EFD" },
  { key: "plus", section: "\u91C7\u8D2D\u5B9E\u529B", title: "\u662F\u5426PLUS\u4F1A\u5458" },
  { key: "cgdj", section: "\u91C7\u8D2D\u5B9E\u529B", title: "\u91C7\u8D2D\u7B49\u7EA7" },
  { key: "cgpc", section: "\u91C7\u8D2D\u5B9E\u529B", title: "\u7C7B\u76EE\u91C7\u8D2D\u9891\u7387\uFF08\u6B21\uFF09" },
  { key: "cgjgd", section: "\u91C7\u8D2D\u5B9E\u529B", title: "\u7C7B\u76EE\u91C7\u8D2D\u4EF7\u683C\u6BB5\uFF08\u5143\uFF09" },
  { key: "fgl", section: "\u91C7\u8D2D\u5B9E\u529B", title: "\u4E70\u5BB6\u56DE\u5934\u7387" },
  { key: "fwph", section: "\u4E70\u5BB6\u504F\u597D", title: "\u670D\u52A1\u504F\u597D" },
  { key: "keyworld", section: "\u4E70\u5BB6\u504F\u597D", title: "\u7C7B\u76EE\u641C\u7D22\u8BCD\u504F\u597D" },
  { key: "scence_uv", section: "\u4E70\u5BB6\u504F\u597D", title: "\u573A\u666F\u504F\u597D\uFF0D\u6309\u5F15\u5BFC\u8BBF\u95EE", splitDevice: true },
  { key: "scence_trd", section: "\u4E70\u5BB6\u504F\u597D", title: "\u573A\u666F\u504F\u597D\uFF0D\u6309\u5F15\u5BFC\u6210\u4EA4", splitDevice: true },
  { key: "device", section: "\u4E70\u5BB6\u504F\u597D", title: "\u5206\u7AEF\u504F\u597D" }
];
function groupPlan() {
  return ["visitor", "byr"].flatMap((customerType) => groupDimensions.flatMap((d) => "buyerOnly" in d && customerType !== "byr" ? [] : ("splitDevice" in d ? ["1", "2"] : ["0"]).map((device) => ({ customerType, scenceName: d.key, device }))));
}
var groupKey = (q) => JSON.stringify([q.customerType, q.scenceName, q.device]);
function groupsScope(s) {
  const c = s.conditions;
  return (0, import_node_crypto.createHash)("sha256").update(JSON.stringify([s.homepageUrl, c.cateId, c.cateLevel, c.dateType, c.dateRange])).digest("hex");
}
function matchGroups(url) {
  try {
    const u = new URL(url);
    return u.origin === "https://sycm.1688.com" && u.pathname === "/ms/rival/industryGroups";
  } catch {
    return false;
  }
}

// packages/tx/1688-sycm/market-industry-groups/query.ts
function createGroupProtocol() {
  const scenes = ["byr", "sex", "provice", "city", "class_type", "plus", "cgdj", "cgpc", "cgjgd", "fgl", "fwph", "keyworld", "scence_uv", "scence_trd", "device"];
  const split = ["scence_uv", "scence_trd"];
  function parameters(p) {
    const { cateId, cateLevel, dateType, dateRange, customerType, scenceName, device } = p;
    if (!/^[1-9]\d*$/.test(String(cateId)) || ![1, 2, 3].includes(Number(cateLevel)) || !["recent7", "recent30", "day", "week", "month"].includes(dateType) || typeof dateRange !== "string" || !/^\d{4}-\d{2}-\d{2}\|\d{4}-\d{2}-\d{2}$/.test(dateRange) || !["visitor", "byr"].includes(customerType) || !scenes.includes(scenceName) || scenceName === "byr" && customerType !== "byr" || !(split.includes(scenceName) ? ["1", "2"] : ["0"]).includes(String(device))) throw Error("\u5F53\u524D\u753B\u50CF\u67E5\u8BE2\u6761\u4EF6\u4E0D\u53D7\u652F\u6301\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u7C7B\u76EE\u548C\u65E5\u671F");
    return {
      cateId: String(cateId),
      cateLevel: Number(cateLevel),
      dateType: String(dateType),
      dateRange,
      customerType,
      scenceName: String(scenceName),
      device: String(device)
    };
  }
  function rows(value, input) {
    if (!Array.isArray(value)) throw Error("\u753B\u50CF\u5185\u5BB9\u5C1A\u672A\u5B8C\u6574\u53D6\u5F97\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    return value.map((r) => {
      const scene = input.device === "1" && split.includes(input.scenceName) ? [input.scenceName, `${input.scenceName}_pc`] : [input.scenceName];
      if (!r || String(r.cateId) !== input.cateId || Number(r.cateLevel) !== input.cateLevel || !scene.includes(r.scenceName) || r.scoreRate != null && (typeof r.scoreRate !== "number" || !Number.isFinite(r.scoreRate)) || r.scenceValue != null && !["string", "number"].includes(typeof r.scenceValue)) throw Error("\u753B\u50CF\u5185\u5BB9\u4E0E\u5F53\u524D\u6761\u4EF6\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D\u540E\u91CD\u8BD5");
      return { label: r.scenceValue == null ? "" : String(r.scenceValue), ratio: r.scoreRate == null ? null : r.scoreRate };
    });
  }
  function normalize(raw, p) {
    const body = raw;
    if (body?.code !== 0) throw Error("\u6682\u65F6\u672A\u80FD\u83B7\u53D6\u90E8\u5206\u753B\u50CF\uFF0C\u8BF7\u5728\u9875\u9762\u786E\u8BA4\u5F53\u524D\u8D26\u53F7\u53EF\u4EE5\u67E5\u770B\u540E\u91CD\u8BD5");
    return { customerType: p.customerType, scenceName: p.scenceName, device: p.device, rows: rows(body.data == null ? [] : body.data, p) };
  }
  async function query(value) {
    const p = parameters(value);
    if (location.origin !== "https://sycm.1688.com") throw Error("\u8BF7\u5148\u767B\u5F551688\u751F\u610F\u53C2\u8C0B");
    const url = new URL("/ms/compete/category/shopBuyerAnalysis.json", location.origin);
    Object.entries(p).forEach(([k, v]) => url.searchParams.set(k, String(v)));
    const response = await fetch(url.href, { credentials: "include", signal: AbortSignal.timeout(15e3) });
    if (!response.ok) throw Error("\u6682\u65F6\u672A\u80FD\u83B7\u53D6\u753B\u50CF\uFF0C\u8BF7\u5728\u9875\u9762\u786E\u8BA4\u767B\u5F55\u72B6\u6001\u6216\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1\u540E\u91CD\u8BD5");
    let body;
    try {
      body = await response.json();
    } catch {
      throw Error("\u672A\u80FD\u8BFB\u53D6\u753B\u50CF\uFF0C\u8BF7\u5728\u9875\u9762\u786E\u8BA4\u662F\u5426\u9700\u8981\u767B\u5F55\u6216\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1");
    }
    return normalize(body, p);
  }
  return { parameters, rows, normalize, query };
}
var groupProtocol = createGroupProtocol();
var groupProtocolSource = `(${createGroupProtocol.toString()})()`;

// packages/tx/shared/alibaba1688-security.ts
var ALIBABA_1688_SECURITY_NODE_SELECTOR = [
  "#nocaptcha",
  ".nc-container .nc_scale",
  'iframe[src*="_____tmd_____"]',
  'iframe[src*="/punish"]'
].join(",");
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

// packages/tx/1688-sycm/market-industry-groups/probe.ts
function readIndustryGroups() {
  if (location.origin !== "https://sycm.1688.com" || location.pathname !== "/ms/rival/industryGroups") return null;
  const root = document.getElementById("\u5E02\u573A-\u884C\u4E1A\u5BA2\u7FA4");
  if (!root) return null;
  const key2 = Object.keys(root).find((k) => k.startsWith("__reactInternalInstance$"));
  let n = key2 ? root[key2] : void 0, p;
  const seen = /* @__PURE__ */ new Set();
  while (n && !seen.has(n)) {
    seen.add(n);
    const props = n._instance?.props;
    if (props?.namespace === "RivalIndustryGroups" && props.information && props.filter) {
      p = props;
      break;
    }
    n = n._currentElement?._owner;
  }
  if (!p?.filter?.isReady || !["visitor", "byr"].includes(p.customerType)) return null;
  const runAs = p.information.user?.runAs;
  if (typeof runAs?.companyName !== "string" || !runAs.companyName.trim()) return null;
  let homepageUrl;
  try {
    const u = new URL(runAs.homepageUrl);
    if (u.protocol !== "https:" || !u.hostname.endsWith(".1688.com")) return null;
    homepageUrl = u.href;
  } catch {
    return null;
  }
  const conditions = { cateId: String(p.cateId), cateLevel: Number(p.cateLevel), dateType: String(p.filter.dateType), dateRange: String(p.filter.dateRange) };
  if (!/^[1-9]\d*$/.test(conditions.cateId) || ![1, 2, 3].includes(conditions.cateLevel) || !["recent7", "recent30", "day", "week", "month"].includes(conditions.dateType) || !/^\d{4}-\d{2}-\d{2}\|\d{4}-\d{2}-\d{2}$/.test(conditions.dateRange)) return null;
  const findName = (list) => {
    for (const r of list || []) {
      if (String(r.value) === conditions.cateId && typeof r.text === "string") return r.text;
      const child = Array.isArray(r.children) ? findName(r.children) : "";
      if (child) return child;
    }
    return "";
  };
  const result = {
    companyName: runAs.companyName.trim(),
    homepageUrl,
    documentId: performance.timeOrigin,
    categoryName: findName(p.CategorySelect?.categoryList?.data) || `\u7C7B\u76EE${conditions.cateId}`,
    conditions,
    loaded: []
  };
  const same = (q) => Object.entries(conditions).every(([k, v]) => String(q[k]) === String(v)) && q.customerType === p.customerType;
  const ids = ["sex", "provice", "city", "class_type"], power = ["plus", "cgdj", "cgpc", "cgjgd", "fgl"];
  const bucket = (s) => s === "byr" ? "static" : ids.includes(s) ? "identity" : power.includes(s) ? "power" : "preference";
  const latest = /* @__PURE__ */ new Map();
  for (const e of performance.getEntriesByType("resource")) {
    try {
      const u = new URL(e.name);
      if (u.origin !== location.origin || u.pathname !== "/ms/compete/category/shopBuyerAnalysis.json") continue;
      const params = Object.fromEntries(u.searchParams), b = bucket(params.scenceName);
      if (!latest.has(b) || e.startTime >= latest.get(b).time) latest.set(b, { params, time: e.startTime });
    } catch {
    }
  }
  const anchor = latest.get("static");
  if (!anchor || !same(anchor.params)) return result;
  for (const el of [root, ...Array.from(root.querySelectorAll("div,table"))]) {
    const k = Object.keys(el).find((k2) => k2.startsWith("__reactInternalInstance$"));
    let node = k ? el[k] : void 0;
    const owners = /* @__PURE__ */ new Set();
    while (node && !owners.has(node)) {
      owners.add(node);
      const o = node._instance, param = o?.props?.param, state = o?.state;
      if (param && state?.myShopDataForISN && same(param)) {
        const fields = [["myShopDataForSSN", "stationarySceneceName"], ["myShopDataForISN", "IDScenceName"], ["myShopDataForSLSN", "SLScenceName"], ["myShopDataForPSN", "PHScenceName"]];
        for (const [field, selected] of fields) {
          const scenceName = state[selected];
          if (scenceName === "byr" && p.customerType !== "byr") continue;
          const device = ["scence_uv", "scence_trd"].includes(scenceName) ? String(state.cstDevice) : String(state.device);
          const proof = latest.get(bucket(scenceName)), rows = state[field];
          if (!proof || proof.time < anchor.time || !same(proof.params) || proof.params.scenceName !== scenceName || String(proof.params.device) !== device || !Array.isArray(rows)) continue;
          if (!rows.every((r) => r && String(r.cateId) === conditions.cateId && Number(r.cateLevel) === conditions.cateLevel && (r.scenceName === scenceName || device === "1" && r.scenceName === `${scenceName}_pc`) && (r.scoreRate == null || typeof r.scoreRate === "number" && Number.isFinite(r.scoreRate)))) continue;
          result.loaded.push({
            customerType: p.customerType,
            scenceName,
            device,
            rows: rows.map((r) => ({ label: r.scenceValue == null ? "" : String(r.scenceValue), ratio: r.scoreRate ?? null }))
          });
        }
        return result;
      }
      node = node._currentElement?._owner;
    }
  }
  return result;
}
var groupsAccessSource = buildAlibaba1688SecurityGuardSource({ normalContentSelector: '[id="\u5E02\u573A-\u884C\u4E1A\u5BA2\u7FA4"]' });
var groupsSnapshotSource = `(() => { ${groupsAccessSource}; if (alibaba1688SecurityBlocked()) return null; return (${readIndustryGroups.toString()})(); })()`;

// packages/tx/1688-sycm/market-industry-groups/collection.ts
var caches = /* @__PURE__ */ new Map();
var active = /* @__PURE__ */ new Map();
var key = (tabId, s) => `${tabId}:${groupsScope(s)}`;
function cancelGroupCollection(tabId) {
  active.get(tabId)?.controller.abort();
}
var groupWaitMs = (random = Math.random) => 1e3 + Math.floor(Math.max(0, Math.min(1, random())) * 2e3);
function rememberGroups(tabId, s) {
  const k = key(tabId, s);
  let c = caches.get(k);
  if (!c || c.documentId !== s.documentId) {
    c = { documentId: s.documentId, datasets: /* @__PURE__ */ new Map() };
    caches.set(k, c);
  }
  for (const d of s.loaded) if (!c.datasets.has(groupKey(d))) c.datasets.set(groupKey(d), d);
  while (caches.size > 40) caches.delete(caches.keys().next().value);
  const task = active.get(tabId);
  if (task && (task.scope !== groupsScope(s) || task.documentId !== s.documentId)) task.controller.abort();
  return c;
}
function rememberGroupResponse(tabId, s, url, raw) {
  const u = new URL(url), input = groupProtocol.parameters(Object.fromEntries(u.searchParams));
  if (!Object.entries(s.conditions).every(([k, v]) => String(input[k]) === String(v))) return;
  const d = groupProtocol.normalize(raw, input);
  rememberGroups(tabId, s).datasets.set(groupKey(d), d);
}
async function readGroups(evaluate = import_plugins.evalPage) {
  return await evaluate(groupsSnapshotSource);
}
function groupGuardSource(s) {
  return `(() => { const now = ${groupsSnapshotSource}; if (!now || now.documentId !== ${JSON.stringify(s.documentId)}
    || now.homepageUrl !== ${JSON.stringify(s.homepageUrl)} || !Object.entries(${JSON.stringify(s.conditions)}).every(([k,v]) => String(now.conditions[k]) === String(v)))
    throw new Error('\u5F53\u524D\u7C7B\u76EE\u3001\u65E5\u671F\u6216\u9875\u9762\u5DF2\u53D8\u5316\uFF0C\u5DF2\u505C\u6B62\u83B7\u53D6\u753B\u50CF'); return true; })()`;
}
async function collectGroups(tabId, s, signal, dependencies = {}) {
  const evaluate = dependencies.evaluate ?? import_plugins.evalPage, wait = dependencies.wait ?? ((ms, signal2) => (0, import_promises.setTimeout)(ms, void 0, { signal: signal2 }));
  const c = rememberGroups(tabId, s), plan = groupPlan(), completed = () => plan.filter((q) => c.datasets.has(groupKey(q))).length;
  const progress = () => (0, import_plugins.updateActionStatus)({ phase: "running", progress: 8 + Math.floor(76 * completed() / plan.length), message: `\u6B63\u5728\u83B7\u53D6\u5BA2\u7FA4\u753B\u50CF\uFF08${completed()}/${plan.length}\uFF09` });
  progress();
  for (const combination of plan) {
    signal.throwIfAborted();
    if (c.datasets.has(groupKey(combination))) continue;
    await wait(groupWaitMs(dependencies.random), signal);
    signal.throwIfAborted();
    await evaluate(groupGuardSource(s));
    const input = { ...s.conditions, ...combination };
    const d = await evaluate(`(async () => { ${groupsAccessSource}; if (alibaba1688SecurityBlocked()) throw new Error('\u8BF7\u5148\u5728\u9875\u9762\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1');
      const q = ${groupProtocolSource}; return q.query(${JSON.stringify(input)}); })()`);
    signal.throwIfAborted();
    await evaluate(groupGuardSource(s));
    if (groupKey(d) !== groupKey(combination) || !Array.isArray(d.rows)) throw Error("\u90E8\u5206\u753B\u50CF\u672A\u80FD\u5B8C\u6574\u53D6\u5F97\uFF0C\u5DF2\u505C\u6B62\u751F\u6210\u6587\u4EF6");
    c.datasets.set(groupKey(d), d);
    progress();
  }
  if (completed() !== plan.length) throw Error("\u90E8\u5206\u753B\u50CF\u5C1A\u672A\u5B8C\u6574\u53D6\u5F97\uFF0C\u5DF2\u505C\u6B62\u751F\u6210\u6587\u4EF6");
  return plan.map((q) => c.datasets.get(groupKey(q)));
}
async function withGroupTask(tabId, s, external, run) {
  if (active.has(tabId)) throw Error("\u5BA2\u7FA4\u753B\u50CF\u6B63\u5728\u83B7\u53D6\uFF0C\u8BF7\u7B49\u5F85\u5F53\u524D\u4EFB\u52A1\u5B8C\u6210");
  const controller = new AbortController(), abort = () => controller.abort();
  if (external?.aborted) controller.abort();
  else external?.addEventListener("abort", abort, { once: true });
  active.set(tabId, { controller, scope: groupsScope(s), documentId: s.documentId });
  try {
    return await run(controller.signal);
  } finally {
    external?.removeEventListener("abort", abort);
    active.delete(tabId);
  }
}

// packages/tx/1688-sycm/market-industry-groups/report.ts
var groupColumns = [
  { key: "section", header: "\u4FE1\u606F\u7C7B\u522B" },
  { key: "dimension", header: "\u753B\u50CF\u7EF4\u5EA6" },
  { key: "device", header: "\u7EC8\u7AEF" },
  { key: "label", header: "\u5206\u7C7B\u9879" },
  { key: "visitor", header: "\u8BBF\u5BA2\u5360\u6BD4", format: "text" },
  { key: "buyer", header: "\u4E70\u5BB6\u5360\u6BD4", format: "text" }
];
function groupReportRows(datasets) {
  const byKey = new Map(datasets.map((d) => [groupKey(d), d]));
  const rows = [], percentage = (n) => n == null ? "" : `${(n * 100).toFixed(2)}%`;
  for (const d of groupDimensions) for (const device of "splitDevice" in d ? ["1", "2"] : ["0"]) {
    const visitor = byKey.get(groupKey({ customerType: "visitor", scenceName: d.key, device }))?.rows || [];
    const buyer = byKey.get(groupKey({ customerType: "byr", scenceName: d.key, device }))?.rows || [];
    const merged = /* @__PURE__ */ new Map();
    for (const [profile, list] of [["visitor", visitor], ["buyer", buyer]]) {
      const occurrences = /* @__PURE__ */ new Map();
      for (const value of list) {
        const i = occurrences.get(value.label) || 0;
        occurrences.set(value.label, i + 1);
        const k = JSON.stringify([value.label, i]), row = merged.get(k) || { label: value.label };
        row[profile] = value.ratio;
        merged.set(k, row);
      }
    }
    for (const row of merged.values()) rows.push({
      section: d.section,
      dimension: d.title,
      device: device === "0" ? "\u5168\u90E8\u7EC8\u7AEF" : device === "1" ? "PC" : "\u65E0\u7EBF",
      label: row.label,
      visitor: percentage(row.visitor),
      buyer: percentage(row.buyer)
    });
  }
  return rows;
}
var segment = (s) => s.replace(/[\\/:*?"<>|\x00-\x1f]/g, "").replace(/[.\s]+$/g, "").slice(0, 100) || "\u884C\u4E1A\u5BA2\u7FA4";
function groupOutput(s) {
  const type = { recent7: "\u8FD17\u5929", recent30: "\u8FD130\u5929", day: "\u65E5", week: "\u5468", month: "\u6708" }[s.conditions.dateType];
  return {
    path: `1688/\u751F\u610F\u53C2\u8C0B/\u5E02\u573A/\u884C\u4E1A\u5BA2\u7FA4/${segment(s.companyName)}/${segment(s.categoryName)}-${s.conditions.cateId}`,
    fileName: [s.categoryName, type, s.conditions.dateRange.replace("|", "\u81F3"), "\u5BA2\u7FA4\u753B\u50CF"].map(segment).join("_") + ".csv"
  };
}

// packages/tx/1688-sycm/market-industry-groups/index.ts
var GROUPS_EXPORT = "1688.market-industry-groups.csv";
var GROUPS_CANCEL = "1688.market-industry-groups.cancel";
function groupsView(s, url) {
  const scope = groupsScope(s), id = "1688-market-industry-groups:csv", actionId = "download-groups";
  return { data: s, viewModel: {
    schemaVersion: 1,
    site: "1688",
    platform: "1688",
    module: "alibaba1688.market-industry-groups",
    pageType: "search",
    identity: { key: `1688-market-industry-groups:${scope}`, stableKey: `1688-market-industry-groups:${scope}`, displayKey: s.categoryName, sourceUrl: url, entityType: "search" },
    scope: { entityKey: s.homepageUrl, datasetKey: scope, cacheKey: scope },
    refreshPolicy: { entityChange: "preserve-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    interaction: { composerEnabled: true },
    resources: [{
      id,
      title: "\u5BA2\u7FA4\u753B\u50CF",
      type: "data-table",
      referenceToken: "@\u5BA2\u7FA4\u753B\u50CF",
      previewable: true,
      actions: [{
        id: actionId,
        type: "export",
        label: "\u4E0B\u8F7D",
        capability: GROUPS_EXPORT,
        payload: { scope },
        defaultState: "ready",
        metadata: {
          initialProgress: 8,
          cacheResourceKind: "1688-market-industry-groups.csv",
          cacheSourceIdentity: scope,
          cacheLabel: "\u5BA2\u7FA4\u753B\u50CF",
          runningLabel: "\u4E0B\u8F7D\u4E2D",
          runningMessage: "\u6B63\u5728\u83B7\u53D6\u5BA2\u7FA4\u753B\u50CF",
          doneLabel: "\u9884\u89C8",
          doneTooltip: "\u6587\u4EF6\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8",
          errorLabel: "\u91CD\u8BD5",
          cancelCapability: GROUPS_CANCEL,
          cancelActionId: "cancel-groups",
          silentCancelErrorCodes: "ACTION_CANCELLED"
        }
      }],
      metadata: { cardActionId: actionId, doneAction: "preview" }
    }],
    card: { title: "\u884C\u4E1A\u5BA2\u7FA4", sections: [{ id: "1688-groups-resources", kind: "resources", title: "\u8D44\u6E90/\u6570\u636E", resourceIds: [id] }] },
    references: [{ token: "@\u5BA2\u7FA4\u753B\u50CF", label: "\u5BA2\u7FA4\u753B\u50CF", resourceId: id }],
    suggestions: [{ id: "1688-groups-analysis", label: "\u5206\u6790\u5BA2\u7FA4\u7279\u5F81", prompt: "\u8BF7\u5BF9\u6BD4\u8BBF\u5BA2\u4E0E\u4E70\u5BB6\u5728\u8EAB\u4EFD\u3001\u91C7\u8D2D\u5B9E\u529B\u3001\u670D\u52A1\u3001\u641C\u7D22\u8BCD\u548C\u573A\u666F\u504F\u597D\u4E0A\u7684\u5DEE\u5F02\uFF0C\u5206\u6790\u503C\u5F97\u5173\u6CE8\u7684\u5BA2\u7FA4\u4E0E\u7ECF\u8425\u673A\u4F1A\u3002 @\u5BA2\u7FA4\u753B\u50CF", requiredResources: [{ resourceId: id, actionId }] }],
    message: ["\u5DF2\u7ECF\u8BFB\u53D6\u5F53\u524D\u884C\u4E1A\u5BA2\u7FA4 \u{1F447}", "\u5F53\u524D\u9875\u9762\u8BC6\u522B\u5230 1 \u4EFD\u53EF\u5BFC\u51FA\u7684\u5BA2\u7FA4\u753B\u50CF", "\u5728\u5BF9\u8BDD\u4E2D\u8F93\u5165 **@** \u53EF\u4EE5\u5F15\u7528\u5F53\u524D\u6570\u636E\uFF0C\u6BD4\u5982 **@\u5BA2\u7FA4\u753B\u50CF**"].join("\n")
  } };
}
var runGroupsExport = async (context) => {
  const runId = `1688-groups-${Date.now()}`;
  if (context.capability === GROUPS_CANCEL) {
    cancelGroupCollection(context.tabId);
    return { status: "done", runId, message: "\u5DF2\u505C\u6B62\u83B7\u53D6\u5BA2\u7FA4\u753B\u50CF" };
  }
  (0, import_plugins2.updateActionStatus)({ phase: "running", progress: 8, message: "\u6B63\u5728\u83B7\u53D6\u5BA2\u7FA4\u753B\u50CF" });
  try {
    if (context.capability !== GROUPS_EXPORT || !matchGroups(context.url)) throw Error("\u8BF7\u8FDB\u5165\u884C\u4E1A\u5BA2\u7FA4\u9875\u9762\u540E\u91CD\u8BD5");
    const s = await readGroups(), scope = context.payload?.scope;
    if (!s || !scope || groupsScope(s) !== scope) throw Error("\u5F53\u524D\u7C7B\u76EE\u6216\u65E5\u671F\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u5BA2\u7FA4\u753B\u50CF");
    return await withGroupTask(context.tabId, s, context.signal, async (signal) => {
      const datasets = await collectGroups(context.tabId, s, signal), rows = groupReportRows(datasets);
      if (!rows.length) throw Error("\u5F53\u524D\u7C7B\u76EE\u548C\u65E5\u671F\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u5BA2\u7FA4\u753B\u50CF");
      signal.throwIfAborted();
      await (0, import_plugins2.evalPage)(groupGuardSource(s));
      const out = groupOutput(s);
      (0, import_plugins2.updateActionStatus)({ phase: "running", progress: 90, message: "\u6B63\u5728\u4FDD\u5B58\u5BA2\u7FA4\u753B\u50CF\u8868\u683C" });
      const saved = await (0, import_plugins2.saveCSV)({ path: out.path, signal, tables: [{ fileName: out.fileName, columns: groupColumns, rows }] });
      signal.throwIfAborted();
      await (0, import_plugins2.evalPage)(groupGuardSource(s));
      if (!saved.ok || saved.saved.length !== 1) throw Error("\u5BA2\u7FA4\u6587\u4EF6\u672A\u80FD\u4FDD\u5B58\uFF0C\u8BF7\u91CD\u8BD5");
      const empty = datasets.filter((d) => d.rows.length === 0).length;
      return {
        status: "done",
        runId,
        name: "\u5BA2\u7FA4\u753B\u50CF",
        progress: 100,
        count: rows.length,
        outputFiles: saved.saved.map((f) => f.path),
        fileIds: saved.saved.map((f) => f.fileId),
        dataDir: saved.dataDir,
        message: `\u5DF2\u4FDD\u5B58${rows.length}\u6761\u5BA2\u7FA4\u753B\u50CF${empty ? `\uFF0C\u5176\u4E2D${empty}\u9879\u753B\u50CF\u6682\u65E0\u6570\u636E` : ""}`
      };
    });
  } catch (error) {
    const diagnostic = error instanceof Error ? error.message : String(error);
    import_plugins2.logger.warn("1688 industry groups failed", { diagnostic });
    const cancelled = context.signal?.aborted || error instanceof Error && error.name === "AbortError";
    return {
      status: "error",
      runId,
      errorCode: cancelled ? "ACTION_CANCELLED" : "1688_GROUPS_EXPORT_FAILED",
      message: cancelled ? "\u5DF2\u505C\u6B62\u83B7\u53D6\u5BA2\u7FA4\u753B\u50CF" : /^(当前|客群|画像|部分|请|暂时|未能)/.test(diagnostic) ? diagnostic : "\u672A\u80FD\u5B8C\u6210\u4E0B\u8F7D\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u53EF\u4EE5\u6B63\u5E38\u67E5\u770B\u540E\u91CD\u8BD5"
    };
  }
};
var extract = async (context) => {
  try {
    const s = await readGroups((source) => context.eval(source));
    if (!s) return null;
    rememberGroups(context.tabId, s);
    return groupsView(s, context.url);
  } catch (error) {
    cancelGroupCollection(context.tabId);
    import_plugins2.logger.warn("1688 industry groups unavailable", { diagnostic: error instanceof Error ? error.message : String(error) });
    return null;
  }
};
var alibaba1688IndustryGroupsPage = {
  id: "builtin:1688-market-industry-groups",
  match: ({ url }) => matchGroups(url),
  extract,
  actions: { [GROUPS_EXPORT]: runGroupsExport, [GROUPS_CANCEL]: runGroupsExport },
  observations: () => [
    { id: "1688-groups-poll", mode: "poll", intervalMs: 1500, runImmediately: true },
    {
      id: "1688-groups-response",
      mode: "network-response",
      lifecycle: "page",
      captureBody: true,
      request: { urlRegex: "^https://sycm\\.1688\\.com/ms/compete/category/shopBuyerAnalysis\\.json(?:\\?|$)", method: "GET" }
    }
  ],
  async observe(context) {
    const s = await readGroups((source) => context.eval(source));
    if (!s) return null;
    const e = context.event;
    if (e.mode === "network-response" && e.response?.status === 200 && e.bodyText) {
      try {
        rememberGroupResponse(context.tabId, s, e.request.url, JSON.parse(e.base64Encoded ? Buffer.from(e.bodyText, "base64").toString("utf8") : e.bodyText));
      } catch (error) {
        import_plugins2.logger.debug("1688 group response ignored", { diagnostic: error instanceof Error ? error.message : String(error) });
      }
    }
    rememberGroups(context.tabId, s);
    return groupsView(s, context.url);
  }
};

// packages/tx/1688-sycm/market-industry/index.ts
var import_plugins3 = require("@dabi/plugins");

// packages/tx/1688-sycm/market-industry/probe.ts
function read1688IndustryPage() {
  if (location.origin !== "https://sycm.1688.com" || location.pathname !== "/ms/rival/industryMarket") return null;
  const root = document.getElementById("\u5E02\u573A-\u884C\u4E1A\u5927\u76D8");
  if (!root) return null;
  const key2 = Object.keys(root).find((k) => k.startsWith("__reactInternalInstance$"));
  let owner = key2 ? root[key2] : void 0;
  let p;
  const seen = /* @__PURE__ */ new Set();
  while (owner && !seen.has(owner)) {
    seen.add(owner);
    const props = owner._instance?.props;
    if (props?.namespace === "rivalIndustryMarket" && props.industryTrend && props.category && props.information) {
      p = props;
      break;
    }
    owner = owner._currentElement?._owner;
  }
  if (!p?.filter?.isReady || !p.identity1) return null;
  const runAs = p.information.user?.runAs;
  if (typeof runAs?.companyName !== "string" || typeof runAs.homepageUrl !== "string") return null;
  const conditions = {
    cateId: String(p.category.value),
    cateLevel: Number(p.category.cateLevel),
    dateType: String(p.filter.dateType),
    dateRange: String(p.filter.dateRange),
    device: Number(p.device || p.location?.query?.curtDevice || 0),
    buyerIdentity: String(p.identity1.value)
  };
  const ready = (data2) => data2?.isLoading === false && !data2.hasError && Object.entries(conditions).every(([k, v]) => String(data2.params?.[k]) === String(v));
  const t = p.industryTrend;
  if (!ready(t.trendIndex) || !ready(t.trendData) || t.formatTrendData?.isLoading !== false || t.formatTrendData.hasError) return null;
  const allowed = ["ipvUvIndex", "industrySeSpvIndex", "seSpvChangeRate", "searchClickRate", "slrCnt", "effectItmCnt", "payOrdAmtIndex"];
  if (!Array.isArray(t.trendIndex.data)) return null;
  let trendRange = t.selectedDateRange;
  if (!trendRange) {
    const chart = root.querySelector(".oui-multi-yaxis-trend-chart");
    const chartKey = Object.keys(chart || {}).find((k) => k.startsWith("__reactInternalInstance$"));
    let node = chart && chartKey ? chart[chartKey] : void 0;
    const owners = /* @__PURE__ */ new Set();
    while (node && !owners.has(node)) {
      owners.add(node);
      const props = node._instance?.props;
      if (props?.data && Array.isArray(props.indexList) && Array.isArray(props.dateRange) && props.dateRange.length === 2 && props.dateRange.every((d) => typeof d === "string" && d)) {
        trendRange = props.dateRange.join("|");
        break;
      }
      node = node._currentElement?._owner;
    }
  }
  if (!trendRange) return null;
  const number = (v) => typeof v === "number" && Number.isFinite(v) ? v : null;
  const metrics = t.trendIndex.data.filter((m) => allowed.includes(m.name)).map((m) => ({ key: m.name, value: number(m.data?.value), change: number(m.data?.cycleCrc) }));
  const compareToSelf = !["week", "month"].includes(conditions.dateType) && (typeof t.compareToSelf === "boolean" ? t.compareToSelf : p.location?.query?.compareToSelf === "1");
  const trendKeys = metrics.map((m) => m.key);
  if (compareToSelf) {
    if (trendKeys.includes("ipvUvIndex")) trendKeys.push("shopIpvUvIndex");
    if (trendKeys.includes("payOrdAmtIndex")) trendKeys.push("shopPayOrdAmtIndex");
  }
  const data = t.formatTrendData.data;
  if (!Array.isArray(data?.statDate) || trendKeys.some((k) => !Array.isArray(data[k]) || data[k].length !== data.statDate.length)) return null;
  const date = (v) => typeof v === "number" && Number.isFinite(v) ? new Date(v + 8 * 36e5).toISOString().slice(0, 10) : "";
  const trend = data.statDate.map((v, i) => ({
    date: date(v),
    ...Object.fromEntries(trendKeys.map((k) => [k, number(data[k][i])]))
  }));
  const table = p.RivalIndustryMarketChildIndustryTable;
  const childKeys = [
    "seSpvIndex",
    "seSpvChangeRate",
    "searchClickRate",
    "ipvUvIndex",
    "slrCnt",
    "payOrdAmtIndex",
    "effectItmCnt",
    ...conditions.cateLevel === 1 ? [] : ["payOrdAmtProportion"],
    "parentCateUvRate"
  ];
  let children = [];
  if (p.category.children) {
    if (!ready(table?.tableData) || !Array.isArray(table.tableData.data)) return null;
    children = table.tableData.data.map((row) => ({
      cateId: String(row.cateId?.value ?? ""),
      cateName: String(row.cateName?.value ?? ""),
      ...Object.fromEntries(childKeys.map((k) => [k, number(row[k]?.value)]))
    }));
  }
  return {
    companyName: runAs.companyName,
    homepageUrl: new URL(runAs.homepageUrl).href,
    documentId: performance.timeOrigin,
    categoryName: String(p.category.text),
    conditions,
    buyerName: String(p.identity1.text),
    trendRange,
    compareToSelf,
    metrics,
    trendKeys,
    trend,
    childKeys,
    children
  };
}
var industrySnapshotSource = `(() => {
  ${buildAlibaba1688SecurityGuardSource({ normalContentSelector: ".op1688-pages-rival-industry-market" })}
  if (alibaba1688SecurityBlocked()) return null;
  return (${read1688IndustryPage.toString()})();
})()`;

// packages/tx/1688-sycm/market-industry/report.ts
var import_node_crypto2 = require("node:crypto");
var industryLabels = {
  ipvUvIndex: "\u6D41\u91CF\u6307\u6570",
  industrySeSpvIndex: "\u641C\u7D22\u6307\u6570",
  seSpvIndex: "\u641C\u7D22\u6307\u6570",
  seSpvChangeRate: "\u641C\u7D22\u589E\u957F\u5E45\u5EA6",
  searchClickRate: "\u641C\u7D22\u70B9\u51FB\u7387",
  slrCnt: "\u4F9B\u5E94\u5546\u6307\u6570",
  effectItmCnt: "\u5546\u54C1\u6307\u6570",
  payOrdAmtIndex: "\u4EA4\u6613\u6307\u6570",
  payOrdAmtProportion: "\u652F\u4ED8\u91D1\u989D\u7236\u7C7B\u76EE\u5360\u6BD4",
  parentCateUvRate: "\u8BBF\u5BA2\u6570\u7236\u7C7B\u76EE\u5360\u6BD4",
  shopIpvUvIndex: "\u672C\u5E97\u6D41\u91CF\u6307\u6570",
  shopPayOrdAmtIndex: "\u672C\u5E97\u4EA4\u6613\u6307\u6570"
};
var percentages = /* @__PURE__ */ new Set(["seSpvChangeRate", "searchClickRate", "payOrdAmtProportion", "parentCateUvRate"]);
function industryCell(key2, value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return value == null ? "" : String(value);
  return percentages.has(key2) ? `${(value * 100).toFixed(2)}%` : String(Math.round(value));
}
function industryScope(s, kind) {
  return (0, import_node_crypto2.createHash)("sha256").update(JSON.stringify([
    s.homepageUrl,
    s.conditions.cateId,
    s.conditions.cateLevel,
    s.conditions.dateType,
    s.conditions.dateRange,
    s.conditions.device,
    s.conditions.buyerIdentity,
    ...kind === "industry" ? [s.trendRange, s.compareToSelf] : []
  ])).digest("hex");
}
function matchIndustry(url) {
  try {
    const u = new URL(url);
    return u.origin === "https://sycm.1688.com" && u.pathname === "/ms/rival/industryMarket";
  } catch {
    return false;
  }
}
function industryTable(s, fileName) {
  const lines = [
    [`\u884C\u4E1A\u6982\u51B5\uFF08${s.conditions.dateRange.replace("|", " \u81F3 ")}\uFF09`],
    s.metrics.map((m) => industryLabels[m.key]),
    s.metrics.map((m) => {
      const value = industryCell(m.key, m.value);
      if (!value || m.change === null) return value;
      const comparison = m.change === 0 ? "\u6301\u5E73" : `${m.change > 0 ? "\u4E0A\u6DA8" : "\u4E0B\u964D"}${(Math.abs(m.change) * 100).toFixed(2)}%`;
      return `${value}\uFF08\u8F83\u4E0A\u4E00\u5468\u671F${comparison}\uFF09`;
    }),
    ["\u200B"],
    [`\u884C\u4E1A\u8D8B\u52BF\uFF08${s.trendRange.replace("|", " \u81F3 ")}\uFF09`],
    ["\u65E5\u671F", ...s.trendKeys.map((k) => industryLabels[k])],
    ...s.trend.map((row) => [String(row.date), ...s.trendKeys.map((k) => industryCell(k, row[k]))])
  ];
  const width = Math.max(...lines.map((row) => row.length));
  return {
    fileName,
    columns: Array.from({ length: width }, (_, i) => ({ key: `c${i}`, header: i === 0 ? "\u884C\u4E1A\u6570\u636E" : "", format: "text" })),
    rows: lines.map((row) => Object.fromEntries(Array.from({ length: width }, (_, i) => [`c${i}`, row[i] ?? ""])))
  };
}
function industryChildrenTable(s, fileName) {
  return {
    fileName,
    columns: [
      { key: "cateId", header: "\u7C7B\u76EEID", format: "text" },
      { key: "cateName", header: "\u7C7B\u76EE\u540D\u79F0" },
      ...s.childKeys.map((key2) => ({ key: key2, header: industryLabels[key2], format: "text" }))
    ],
    rows: s.children.map((row) => ({
      cateId: row.cateId,
      cateName: row.cateName,
      ...Object.fromEntries(s.childKeys.map((k) => [k, industryCell(k, row[k])]))
    }))
  };
}
var segment2 = (v) => v.replace(/[\\/:*?"<>|\x00-\x1f]/g, "").replace(/[.\s]+$/g, "").slice(0, 100) || "\u884C\u4E1A\u5927\u76D8";
function industryOutput(s, kind) {
  const devices = ["\u5168\u90E8\u7EC8\u7AEF", "PC", "\u65E0\u7EBF"];
  const name = [
    s.categoryName,
    devices[s.conditions.device] || "\u5168\u90E8\u7EC8\u7AEF",
    s.buyerName,
    s.conditions.dateRange.replace("|", "\u81F3"),
    ...kind === "industry" ? [`\u8D8B\u52BF${s.trendRange.replace("|", "\u81F3")}`, ...s.compareToSelf ? ["\u5BF9\u6BD4\u672C\u5E97"] : []] : [],
    kind === "industry" ? "\u884C\u4E1A\u6570\u636E" : "\u5B50\u884C\u4E1A\u6570\u636E"
  ].map(segment2).join("_");
  return { path: `1688/\u751F\u610F\u53C2\u8C0B/\u5E02\u573A/\u884C\u4E1A\u5927\u76D8/${segment2(s.companyName)}/${segment2(s.categoryName)}-${s.conditions.cateId}`, fileName: `${name}.csv` };
}

// packages/tx/1688-sycm/market-industry/index.ts
var INDUSTRY_EXPORT = "1688.market-industry.export";
var titles = { industry: "\u884C\u4E1A\u6570\u636E", children: "\u5B50\u884C\u4E1A\u6570\u636E" };
function resources(s) {
  return ["industry", "children"].filter((kind) => kind === "industry" ? s.metrics.length > 0 && s.trend.length > 0 : s.children.length > 0).map((kind) => ({
    id: `1688-market-industry:${kind}`,
    title: titles[kind],
    type: "data-table",
    referenceToken: `@${titles[kind]}`,
    previewable: true,
    actions: [{
      id: `download-${kind}`,
      type: "export",
      label: "\u4E0B\u8F7D",
      capability: INDUSTRY_EXPORT,
      defaultState: "ready",
      payload: { kind, scope: industryScope(s, kind) },
      metadata: {
        initialProgress: 8,
        cacheResourceKind: `1688-market-industry.${kind}.csv`,
        cacheSourceIdentity: industryScope(s, kind),
        cacheLabel: titles[kind],
        doneLabel: "\u9884\u89C8",
        doneTooltip: "\u6587\u4EF6\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8",
        runningLabel: "\u4E0B\u8F7D\u4E2D",
        runningMessage: "\u6B63\u5728\u751F\u6210\u884C\u4E1A\u8868\u683C",
        errorLabel: "\u91CD\u8BD5"
      }
    }],
    metadata: { cardActionId: `download-${kind}`, doneAction: "preview" }
  }));
}
function industryView(s, url) {
  const list = resources(s), scope = industryScope(s, "industry");
  return { data: s, viewModel: {
    schemaVersion: 1,
    site: "1688",
    platform: "1688",
    module: "alibaba1688.market-industry",
    pageType: "search",
    identity: { key: `1688-market-industry:${scope}`, stableKey: `1688-market-industry:${scope}`, displayKey: s.categoryName, sourceUrl: url, entityType: "search" },
    scope: { entityKey: s.homepageUrl, datasetKey: scope, cacheKey: scope },
    refreshPolicy: { entityChange: "preserve-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    interaction: { composerEnabled: true },
    resources: list,
    card: { title: "\u884C\u4E1A\u5927\u76D8", sections: [{ id: "1688-industry-resources", kind: "resources", title: "\u8D44\u6E90/\u6570\u636E", resourceIds: list.map((r) => r.id) }] },
    references: list.map((r) => ({ token: r.referenceToken, label: r.title, resourceId: r.id })),
    suggestions: list.length ? [{
      id: "1688-industry-analysis",
      label: "\u5206\u6790\u884C\u4E1A\u673A\u4F1A",
      prompt: `\u8BF7\u7ED3\u5408\u884C\u4E1A\u6982\u51B5\u548C\u8D8B\u52BF\uFF0C\u5206\u6790\u9700\u6C42\u53D8\u5316\u3001\u4F9B\u9700\u7ADE\u4E89\u53CA\u503C\u5F97\u5173\u6CE8\u7684\u5B50\u884C\u4E1A\uFF0C\u6307\u51FA\u9700\u8981\u8FDB\u4E00\u6B65\u6838\u5B9E\u7684\u673A\u4F1A\u3002 ${list.map((r) => r.referenceToken).join(" ")}`,
      requiredResources: list.map((r) => ({ resourceId: r.id }))
    }] : [],
    message: [
      "\u5DF2\u7ECF\u8BFB\u53D6\u5F53\u524D\u884C\u4E1A\u5927\u76D8 \u{1F447}",
      `\u5F53\u524D\u9875\u9762\u8BC6\u522B\u5230 ${list.length} \u4EFD\u53EF\u5BFC\u51FA\u7684\u884C\u4E1A\u6570\u636E`,
      "\u5728\u5BF9\u8BDD\u4E2D\u8F93\u5165 **@** \u53EF\u4EE5\u5F15\u7528\u5F53\u524D\u6570\u636E\uFF0C\u6BD4\u5982 **@\u884C\u4E1A\u6570\u636E**"
    ].join("\n")
  } };
}
async function read(evaluate = import_plugins3.evalPage) {
  return await evaluate(industrySnapshotSource);
}
var runIndustryExport = async (context) => {
  const runId = `1688-market-industry-${Date.now()}`;
  (0, import_plugins3.updateActionStatus)({ phase: "running", progress: 8, message: "\u6B63\u5728\u751F\u6210\u884C\u4E1A\u8868\u683C" });
  try {
    const payload = context.payload;
    if (context.capability !== INDUSTRY_EXPORT || !matchIndustry(context.url) || !payload || !["industry", "children"].includes(payload.kind || "")) throw Error("\u5F53\u524D\u9875\u9762\u65E0\u6CD5\u5BFC\u51FA\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u884C\u4E1A\u6570\u636E");
    context.signal?.throwIfAborted();
    const snapshot = await read(), kind = payload.kind;
    if (!snapshot || industryScope(snapshot, kind) !== payload.scope) throw Error("\u5F53\u524D\u6570\u636E\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\u6216\u7B5B\u9009\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u884C\u4E1A\u6570\u636E");
    const count = kind === "industry" ? snapshot.trend.length : snapshot.children.length;
    if (!count || kind === "industry" && !snapshot.metrics.length) throw Error("\u5F53\u524D\u6761\u4EF6\u4E0B\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u6570\u636E");
    const out = industryOutput(snapshot, kind);
    const table = kind === "industry" ? industryTable(snapshot, out.fileName) : industryChildrenTable(snapshot, out.fileName);
    const current = await read();
    if (!current || current.documentId !== snapshot.documentId || industryScope(current, kind) !== payload.scope) throw Error("\u5F53\u524D\u9875\u9762\u6216\u7B5B\u9009\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u884C\u4E1A\u6570\u636E");
    context.signal?.throwIfAborted();
    (0, import_plugins3.updateActionStatus)({ phase: "running", progress: 88, message: "\u6B63\u5728\u4FDD\u5B58\u884C\u4E1A\u8868\u683C" });
    const saved = await (0, import_plugins3.saveCSV)({ path: out.path, signal: context.signal, tables: [table] });
    context.signal?.throwIfAborted();
    const after = await read();
    if (!after || after.documentId !== snapshot.documentId || industryScope(after, kind) !== payload.scope) throw Error("\u5F53\u524D\u9875\u9762\u6216\u7B5B\u9009\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u884C\u4E1A\u6570\u636E");
    if (!saved.ok || saved.saved.length !== 1) throw Error("\u6587\u4EF6\u672A\u80FD\u4FDD\u5B58\uFF0C\u8BF7\u91CD\u8BD5");
    return {
      status: "done",
      runId,
      name: titles[kind],
      progress: 100,
      count,
      outputFiles: saved.saved.map((f) => f.path),
      fileIds: saved.saved.map((f) => f.fileId),
      dataDir: saved.dataDir,
      message: `\u5DF2\u4FDD\u5B58${titles[kind]}`
    };
  } catch (error) {
    import_plugins3.logger.warn("1688 industry export failed", { diagnostic: error instanceof Error ? error.message : String(error) });
    const cancelled = context.signal?.aborted || error instanceof Error && error.name === "AbortError";
    const message = error instanceof Error ? error.message : "";
    return {
      status: "error",
      runId,
      errorCode: cancelled ? "ACTION_CANCELLED" : "1688_INDUSTRY_EXPORT_FAILED",
      message: cancelled ? "\u5DF2\u505C\u6B62\u751F\u6210\u884C\u4E1A\u6570\u636E" : /^(当前|文件未能)/.test(message) ? message : "\u672A\u80FD\u5B8C\u6210\u4E0B\u8F7D\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u53EF\u4EE5\u6B63\u5E38\u67E5\u770B\u540E\u91CD\u8BD5"
    };
  }
};
var extract2 = async (context) => {
  try {
    const s = await read((source) => context.eval(source));
    return s ? industryView(s, context.url) : null;
  } catch (error) {
    import_plugins3.logger.warn("1688 industry page unavailable", { diagnostic: error instanceof Error ? error.message : String(error) });
    return null;
  }
};
var alibaba1688IndustryPage = {
  id: "builtin:1688-market-industry",
  match: ({ url }) => matchIndustry(url),
  extract: extract2,
  actions: { [INDUSTRY_EXPORT]: runIndustryExport },
  observations: () => [{ id: "1688-industry-poll", mode: "poll", intervalMs: 1500, runImmediately: true }],
  observe: extract2
};

// packages/tx/1688-sycm/market-search-query/index.ts
var import_plugins4 = require("@dabi/plugins");

// packages/tx/1688-sycm/market-search-query/probe.ts
function read1688SearchQuery() {
  if (location.origin !== "https://sycm.1688.com" || location.pathname !== "/ms/rival/searchTermQuery") return null;
  const root = document.getElementById("\u5E02\u573A-\u641C\u7D22\u8BCD\u67E5\u8BE2");
  if (!root) return null;
  const key2 = Object.keys(root).find((k) => k.startsWith("__reactInternalInstance$"));
  let node = key2 ? root[key2] : void 0, p;
  const seen = /* @__PURE__ */ new Set();
  while (node && !seen.has(node)) {
    seen.add(node);
    const props = node._instance?.props;
    if (props?.namespace === "SearchTermQuery" && props.information && props.filter && typeof props.keyWords === "string") {
      p = props;
      break;
    }
    node = node._currentElement?._owner;
  }
  if (!p?.filter?.isReady || typeof p.keyWords !== "string") return null;
  const runAs = p.information.user?.runAs;
  if (typeof runAs?.companyName !== "string" || !runAs.companyName.trim() || typeof runAs.homepageUrl !== "string") return null;
  let homepageUrl;
  try {
    const u = new URL(runAs.homepageUrl);
    if (u.protocol !== "https:" || !u.hostname.endsWith(".1688.com")) return null;
    homepageUrl = u.href;
  } catch {
    return null;
  }
  const conditions = { word: p.keyWords, device: String(p.device), dateType: String(p.filter.dateType), dateRange: String(p.filter.dateRange) };
  if (!conditions.word.trim()) return {
    companyName: runAs.companyName.trim(),
    homepageUrl,
    documentId: performance.timeOrigin,
    conditions,
    summary: null,
    trend: null,
    related: null,
    products: null,
    loading: false,
    relatedSort: { order: "desc", orderBy: "seSpvIndex" },
    productSort: { order: "desc", orderBy: "clkPopularity" }
  };
  const metricKeys2 = ["seSpvIndex", "clkRate", "seMaxRescnt", "supplyAndDemandIndex", "payRate", "seSpvChangeRate"];
  const number = (v) => typeof v === "number" && Number.isFinite(v) ? v : null;
  const text = (v) => typeof v === "string" ? v : typeof v === "number" && Number.isFinite(v) ? String(v) : null;
  const ready = (d, explicitWord = false) => d?.isLoading === false && !d.hasError && d.params && d.params.dateType === conditions.dateType && d.params.dateRange === conditions.dateRange && (!explicitWord || d.params.searchWord === conditions.word && String(d.params.device) === conditions.device);
  const pending = (d, explicitWord = false) => d?.isLoading === true || !d?.hasError && !ready(d, explicitWord);
  const core = p.itemOverviewCoreIndex || {}, coreData = core.indexesData, trendData = core.trendData;
  let summary = null, trend = null;
  if (ready(coreData) && coreData.data?.seKeyword?.value === conditions.word) {
    summary = Object.fromEntries(metricKeys2.map((k) => [k, { value: number(coreData.data[k]?.value), change: number(coreData.data[k]?.cycleCrc) }]));
  }
  const td = trendData?.data;
  if (ready(trendData) && Array.isArray(td?.statDate) && Array.isArray(td.seKeyword) && td.seKeyword.length === td.statDate.length && td.seKeyword.every((w) => w === conditions.word || w === 0) && td.statDate.every((d) => typeof d === "number" && Number.isFinite(d)) && metricKeys2.every((k) => !Array.isArray(td[k]) || td[k].length === td.statDate.length)) {
    trend = td.statDate.map((d, i) => ({
      date: new Date(d + 8 * 36e5).toISOString().slice(0, 10),
      ...Object.fromEntries(metricKeys2.map((k) => [k, number(td[k]?.[i])]))
    }));
  }
  const relatedData = p.SearchTable?.tableData;
  let related = null;
  if (ready(relatedData, true) && Array.isArray(relatedData.data) && relatedData.data.every((r) => typeof r.searchWord === "string" && r.searchWord.trim())) {
    related = relatedData.data.map((r) => ({
      word: r.searchWord,
      referencePrice: number(r.referencePrice?.value),
      ...Object.fromEntries(metricKeys2.map((k) => [k, number(r[k]?.value)]))
    }));
  }
  const hot = p.propsTableData, hotData = hot?.data;
  let products = null;
  const id = (v) => typeof v === "string" && /^[1-9]\d*$/.test(v) ? v : typeof v === "number" && Number.isSafeInteger(v) && v > 0 ? String(v) : "";
  const url = (v, image = false) => {
    if (typeof v !== "string" || !v) return "";
    try {
      const u = new URL(v.startsWith("//") ? `https:${v}` : v, image ? "https://cbu01.alicdn.com/" : void 0);
      if (!["http:", "https:"].includes(u.protocol) || u.username || u.password || !(image ? /(^|\.)alicdn\.com$/.test(u.hostname) : u.hostname.endsWith(".1688.com"))) return "";
      u.protocol = "https:";
      return u.href;
    } catch {
      return "";
    }
  };
  if (ready(hot, true) && Array.isArray(hotData?.data) && hotData.data.every((r) => id(r.item?.offerId) && (r.itemId == null || id(r.itemId) === id(r.item.offerId)) && typeof r.item.offerTitle === "string" && typeof r.shop?.shopName === "string")) {
    products = { rows: hotData.data.map((r, i) => ({
      rank: i + 1,
      productId: id(r.item.offerId),
      productName: r.item.offerTitle,
      price: text(r.item.basePrice),
      shopName: r.shop.shopName,
      clkPopularity: number(r.clkPopularity?.value),
      sellCnt30: typeof r.sellCnt30?.value === "number" ? number(r.sellCnt30.value) : text(r.sellCnt30?.value),
      productUrl: url(r.item.detailUrl),
      shopUrl: url(r.shop.shopUrl),
      imageUrl: url(r.item.offerImageUrl, true)
    })) };
  }
  return {
    companyName: runAs.companyName.trim(),
    homepageUrl,
    documentId: performance.timeOrigin,
    conditions,
    summary,
    trend,
    related,
    products,
    relatedSort: { order: p.SearchTable?.order || "desc", orderBy: p.SearchTable?.orderBy || "seSpvIndex" },
    productSort: { order: p.order || p.SupplierRankShop?.order || "desc", orderBy: p.orderBy || p.SupplierRankShop?.orderBy || "clkPopularity" },
    loading: pending(coreData) || pending(trendData) || pending(relatedData, true) || pending(hot, true)
  };
}
var searchQuerySnapshotSource = `(() => {
  ${buildAlibaba1688SecurityGuardSource({ normalContentSelector: '[id="\u5E02\u573A-\u641C\u7D22\u8BCD\u67E5\u8BE2"]' })}
  if (alibaba1688SecurityBlocked()) return null;
  return (${read1688SearchQuery.toString()})();
})()`;

// packages/tx/1688-sycm/market-search-query/report.ts
var import_node_crypto3 = require("node:crypto");
var searchQueryTitles = { keyword: "\u5173\u952E\u8BCD\u6570\u636E", related: "\u76F8\u5173\u641C\u7D22\u8BCD", products: "\u70ED\u95E8\u5546\u54C1", images: "\u70ED\u95E8\u5546\u54C1\xB7\u542B\u56FE\u7247" };
var metricKeys = ["seSpvIndex", "clkRate", "seMaxRescnt", "supplyAndDemandIndex", "payRate", "seSpvChangeRate"];
var labels = { seSpvIndex: "\u641C\u7D22\u6307\u6570", clkRate: "\u70B9\u51FB\u7387", seMaxRescnt: "\u5546\u54C1\u6307\u6570", supplyAndDemandIndex: "\u4F9B\u9700\u6307\u6570", payRate: "\u652F\u4ED8\u8F6C\u5316\u7387", seSpvChangeRate: "\u641C\u7D22\u589E\u957F\u5E45\u5EA6" };
var percentKeys = /* @__PURE__ */ new Set(["clkRate", "payRate", "seSpvChangeRate"]);
function cell(key2, v) {
  return v == null ? "" : percentKeys.has(key2) ? `${(v * 100).toFixed(2)}%` : String(Math.round(v));
}
function searchQueryScope(s, kind) {
  const c = s.conditions;
  return (0, import_node_crypto3.createHash)("sha256").update(JSON.stringify([
    s.homepageUrl,
    c.word,
    c.device,
    c.dateType,
    c.dateRange,
    ...kind === "related" ? [s.relatedSort.order, s.relatedSort.orderBy] : kind === "products" || kind === "images" ? [s.productSort.order, s.productSort.orderBy] : []
  ])).digest("hex");
}
function matchSearchQuery(url) {
  try {
    const u = new URL(url);
    return u.origin === "https://sycm.1688.com" && u.pathname === "/ms/rival/searchTermQuery";
  } catch {
    return false;
  }
}
function matrix(fileName, title, lines) {
  const width = Math.max(1, ...lines.map((row) => row.length));
  return {
    fileName,
    columns: Array.from({ length: width }, (_, i) => ({ key: `c${i}`, header: i === 0 ? title : "", format: "text" })),
    rows: lines.map((row) => Object.fromEntries(Array.from({ length: width }, (_, i) => [`c${i}`, row[i] ?? ""])))
  };
}
var keywordProductColumns = [
  { key: "rank", header: "\u6392\u540D", format: "integer" },
  { key: "productId", header: "\u5546\u54C1ID", format: "text" },
  { key: "productName", header: "\u5546\u54C1\u540D\u79F0" },
  { key: "price", header: "\u6279\u53D1\u4EF7\uFF08\u5143\uFF09", format: "text" },
  { key: "shopName", header: "\u6240\u5C5E\u5E97\u94FA" },
  { key: "clkPopularity", header: "\u5546\u54C1\u70B9\u51FB\u4EBA\u6C14", format: "integer" },
  { key: "sellCnt30", header: "\u5546\u54C1\u8FD130\u5929\u9500\u552E\u4EF6\u6570", format: "text" },
  { key: "productUrl", header: "\u5546\u54C1\u94FE\u63A5", format: "text" },
  { key: "shopUrl", header: "\u5E97\u94FA\u94FE\u63A5", format: "text" },
  { key: "imageUrl", header: "\u5546\u54C1\u56FE\u7247", format: "text" }
];
function searchQueryTable(s, kind, fileName) {
  if (kind === "keyword") {
    const period = s.conditions.dateType === "week" ? "\u5468" : s.conditions.dateType === "month" ? "\u6708" : "";
    return matrix(fileName, "\u5173\u952E\u8BCD\u6570\u636E", [
      [`\u6838\u5FC3\u6307\u6807\uFF08${s.conditions.dateRange.replace("|", " \u81F3 ")}\uFF09`],
      metricKeys.map((k) => labels[k]),
      metricKeys.map((k) => {
        const m = s.summary?.[k], value = cell(k, m?.value);
        if (!value || m?.change == null) return value;
        return `${value}\uFF08\u8F83\u4E0A\u4E00\u5468\u671F${m.change === 0 ? "\u6301\u5E73" : `${m.change > 0 ? "\u4E0A\u6DA8" : "\u4E0B\u964D"}${(Math.abs(m.change) * 100).toFixed(2)}%`}\uFF09`;
      }),
      ["\u200B"],
      [`${period}\u8D8B\u52BF\uFF08${s.trend?.[0]?.date || ""} \u81F3 ${s.trend?.at(-1)?.date || ""}\uFF09`],
      [period ? `${period}\u7ED3\u675F\u65E5\u671F` : "\u65E5\u671F", ...metricKeys.map((k) => labels[k])],
      ...(s.trend || []).map((row) => [row.date, ...metricKeys.map((k) => cell(k, row[k]))])
    ]);
  }
  if (kind === "related") {
    const keys = ["seSpvIndex", "seSpvChangeRate", "clkRate", "seMaxRescnt", "supplyAndDemandIndex", "payRate"];
    return {
      fileName,
      columns: [{ key: "word", header: "\u641C\u7D22\u8BCD" }, ...keys.map((key2) => ({ key: key2, header: labels[key2], format: "text" })), { key: "referencePrice", header: "\u5305\u6708\u63A8\u5E7F\u4EF7", format: "text" }],
      rows: (s.related || []).map((row) => ({ word: row.word, ...Object.fromEntries(keys.map((k) => [k, cell(k, row[k])])), referencePrice: row.referencePrice == null ? "" : String(row.referencePrice) }))
    };
  }
  return { fileName, columns: keywordProductColumns, rows: s.products.rows };
}
function searchQueryProductSheets(s) {
  const p = s.products;
  return [{
    name: "\u70ED\u95E8\u5546\u54C1",
    freezeHeader: true,
    columns: keywordProductColumns.map((c) => ({
      ...c,
      width: c.key === "imageUrl" ? 14 : c.key === "productName" ? 48 : /Url$/.test(c.key) ? 42 : 20,
      ...c.format === "integer" ? { numFmt: "#,##0" } : {}
    })),
    rows: p.rows.map((row) => ({ ...row, imageUrl: "" })),
    images: p.rows.flatMap((r, i) => r.imageUrl ? [{ url: r.imageUrl, referer: "https://sycm.1688.com/", col: 9, row: i + 1, width: 72, height: 72 }] : []),
    rowHeights: Object.fromEntries(p.rows.map((_, i) => [i + 2, 58]))
  }];
}
var segment3 = (v) => v.replace(/[\\/:*?"<>|\x00-\x1f]/g, "").replace(/[.\s]+$/g, "").slice(0, 100) || "\u641C\u7D22\u8BCD\u67E5\u8BE2";
function searchQueryOutput(s, kind) {
  const c = s.conditions, device = { "0": "\u5168\u90E8\u7EC8\u7AEF", "1": "PC", "2": "\u65E0\u7EBF" }[c.device] || "\u6240\u9009\u7EC8\u7AEF";
  return {
    path: `1688/\u751F\u610F\u53C2\u8C0B/\u5E02\u573A/\u641C\u7D22\u8BCD\u67E5\u8BE2/${segment3(s.companyName)}/${segment3(c.word)}`,
    fileName: [
      c.word,
      device,
      c.dateRange.replace("|", "\u81F3"),
      ...kind === "keyword" && s.trend?.length ? [`\u8D8B\u52BF${s.trend[0].date}\u81F3${s.trend.at(-1).date}`] : [],
      searchQueryTitles[kind]
    ].map(segment3).join("_") + (kind === "images" ? ".xlsx" : ".csv")
  };
}

// packages/tx/1688-sycm/market-search-query/index.ts
var SEARCH_QUERY_EXPORT = "1688.market-search-query.export";
var kinds = ["keyword", "related", "products", "images"];
function searchQueryAvailable(s, kind) {
  if (!s.conditions.word.trim()) return false;
  if (kind === "keyword") return s.summary !== null && s.trend !== null;
  if (kind === "related") return !!s.related?.length;
  if (kind === "images") return !!s.products?.rows.some((r) => r.imageUrl);
  return !!s.products?.rows.length;
}
function searchQueryView(s, url) {
  const scope = searchQueryScope(s, "keyword"), waiting = !s.conditions.word.trim();
  const resources2 = kinds.filter((kind) => searchQueryAvailable(s, kind)).map((kind) => {
    const id = `1688-market-search-query:${kind}`, actionId = `download-keyword-${kind}`, title = kind === "keyword" ? s.conditions.word : searchQueryTitles[kind];
    return {
      id,
      title,
      type: "data-table",
      referenceToken: `@${title}`,
      previewable: true,
      actions: [{
        id: actionId,
        type: "export",
        label: "\u4E0B\u8F7D",
        capability: SEARCH_QUERY_EXPORT,
        defaultState: "ready",
        payload: { kind, scope: searchQueryScope(s, kind) },
        metadata: {
          initialProgress: 8,
          cacheResourceKind: `1688-market-search-query.${kind}.${kind === "images" ? "xlsx" : "csv"}`,
          cacheSourceIdentity: searchQueryScope(s, kind),
          cacheLabel: title,
          doneLabel: "\u9884\u89C8",
          doneTooltip: "\u6587\u4EF6\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8",
          runningLabel: "\u4E0B\u8F7D\u4E2D",
          runningMessage: "\u6B63\u5728\u751F\u6210\u6570\u636E\u8868\u683C",
          errorLabel: "\u91CD\u8BD5"
        }
      }],
      metadata: { cardActionId: actionId, doneAction: "preview" }
    };
  });
  const analysis = resources2.filter((r) => r.id !== "1688-market-search-query:images");
  return { data: s, viewModel: {
    schemaVersion: 1,
    site: "1688",
    platform: "1688",
    module: "alibaba1688.market-search-query",
    pageType: "search",
    identity: { key: `1688-market-search-query:${scope}`, stableKey: `1688-market-search-query:${scope}`, displayKey: s.conditions.word, sourceUrl: url, entityType: "search" },
    scope: { entityKey: s.homepageUrl, datasetKey: scope, cacheKey: scope },
    refreshPolicy: { entityChange: "preserve-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    contentState: waiting ? "ready" : s.loading ? "loading" : "ready",
    interaction: waiting ? { composerEnabled: false, composerDisabledReason: "\u8BF7\u5148\u5728\u9875\u9762\u8F93\u5165\u641C\u7D22\u8BCD\u5E76\u70B9\u51FB\u201C\u641C\u7D22\u201D" } : { composerEnabled: true },
    resources: resources2,
    card: { title: "\u641C\u7D22\u8BCD\u67E5\u8BE2", sections: waiting ? [{ id: "1688-search-query-waiting", kind: "status", title: "\u7B49\u5F85\u641C\u7D22", message: "\u8BF7\u5728\u9875\u9762\u8F93\u5165\u641C\u7D22\u8BCD\u5E76\u70B9\u51FB\u201C\u641C\u7D22\u201D\uFF0C\u641C\u7D22\u5B8C\u6210\u540E\u5373\u53EF\u4E0B\u8F7D\u6570\u636E\u6216\u8FDB\u884C\u5206\u6790\u3002", tone: "neutral" }] : [{ id: "1688-search-query-resources", kind: "resources", title: "\u8D44\u6E90/\u6570\u636E", resourceIds: resources2.map((r) => r.id) }] },
    references: resources2.map((r) => ({ token: r.referenceToken, label: r.title, resourceId: r.id })),
    suggestions: analysis.length ? [{
      id: "1688-keyword-opportunities",
      label: "\u5206\u6790\u5173\u952E\u8BCD\u673A\u4F1A",
      prompt: `\u8BF7\u7ED3\u5408\u5173\u952E\u8BCD\u6307\u6807\u4E0E\u8D8B\u52BF\u3001\u76F8\u5173\u641C\u7D22\u8BCD\u548C\u70ED\u95E8\u5546\u54C1\uFF0C\u5206\u6790\u9700\u6C42\u53D8\u5316\u3001\u7ADE\u4E89\u7A0B\u5EA6\u3001\u4EF7\u683C\u5206\u5E03\u53CA\u503C\u5F97\u5173\u6CE8\u7684\u673A\u4F1A\u3002 ${analysis.map((r) => r.referenceToken).join(" ")}`,
      requiredResources: analysis.map((r) => ({ resourceId: r.id }))
    }] : [],
    // The host seeds the welcome message once; never seed a transitional count.
    message: waiting ? "\u8BF7\u5148\u5728\u9875\u9762\u8F93\u5165\u641C\u7D22\u8BCD\u5E76\u70B9\u51FB\u201C\u641C\u7D22\u201D\uFF0C\u641C\u7D22\u5B8C\u6210\u540E\u5373\u53EF\u4E0B\u8F7D\u6570\u636E\u6216\u8FDB\u884C\u5206\u6790\u3002" : s.loading ? void 0 : resources2.length ? [
      "\u5DF2\u7ECF\u8BFB\u53D6\u5F53\u524D\u641C\u7D22\u8BCD\u6570\u636E \u{1F447}",
      `\u5F53\u524D\u9875\u9762\u8BC6\u522B\u5230 ${resources2.length} \u4EFD\u53EF\u5BFC\u51FA\u7684\u6570\u636E`,
      `\u5728\u5BF9\u8BDD\u4E2D\u8F93\u5165 **@** \u53EF\u4EE5\u5F15\u7528\u5F53\u524D\u6570\u636E\uFF0C\u6BD4\u5982 **${resources2[0].referenceToken}**`
    ].join("\n") : "\u5F53\u524D\u6761\u4EF6\u4E0B\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u6570\u636E"
  } };
}
async function read2(evaluate = import_plugins4.evalPage) {
  return await evaluate(searchQuerySnapshotSource);
}
var runSearchQueryExport = async (context) => {
  const runId = `1688-market-search-query-${Date.now()}`;
  (0, import_plugins4.updateActionStatus)({ phase: "running", progress: 8, message: "\u6B63\u5728\u751F\u6210\u6570\u636E\u8868\u683C" });
  try {
    const payload = context.payload;
    if (context.capability !== SEARCH_QUERY_EXPORT || !matchSearchQuery(context.url) || !payload?.kind || !kinds.includes(payload.kind)) throw Error("\u8BF7\u8FDB\u5165\u641C\u7D22\u8BCD\u67E5\u8BE2\u9875\u9762\u540E\u91CD\u8BD5");
    const kind = payload.kind;
    context.signal?.throwIfAborted();
    const s = await read2();
    if (!s || searchQueryScope(s, kind) !== payload.scope) throw Error("\u5F53\u524D\u5173\u952E\u8BCD\u6216\u7B5B\u9009\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u6570\u636E");
    if (!searchQueryAvailable(s, kind)) throw Error("\u5F53\u524D\u6570\u636E\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\u6216\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u5185\u5BB9");
    const guard = async () => {
      context.signal?.throwIfAborted();
      const now = await read2();
      if (!now || now.documentId !== s.documentId || searchQueryScope(now, kind) !== payload.scope || !searchQueryAvailable(now, kind)) throw Error("\u5F53\u524D\u9875\u9762\u3001\u5173\u952E\u8BCD\u6216\u7B5B\u9009\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u6570\u636E");
    };
    await guard();
    const out = searchQueryOutput(s, kind);
    (0, import_plugins4.updateActionStatus)({ phase: "running", progress: 88, message: kind === "images" ? "\u6B63\u5728\u751F\u6210\u542B\u56FE\u7247\u7684\u5546\u54C1\u8868\u683C" : "\u6B63\u5728\u4FDD\u5B58\u6570\u636E\u8868\u683C" });
    const saved = kind === "images" ? await (0, import_plugins4.saveXLSX)({ path: out.path, emptyText: "", workbooks: [{ fileName: out.fileName, sheets: searchQueryProductSheets(s) }] }) : await (0, import_plugins4.saveCSV)({ path: out.path, signal: context.signal, tables: [searchQueryTable(s, kind, out.fileName)] });
    await guard();
    if (!saved.ok || saved.saved.length !== 1) throw Error("\u6587\u4EF6\u672A\u80FD\u4FDD\u5B58\uFF0C\u8BF7\u91CD\u8BD5");
    const count = kind === "keyword" ? s.trend.length || 1 : kind === "related" ? s.related.length : s.products.rows.length;
    return {
      status: "done",
      runId,
      name: kind === "keyword" ? s.conditions.word : searchQueryTitles[kind],
      progress: 100,
      count,
      outputFiles: saved.saved.map((f) => f.path),
      fileIds: saved.saved.map((f) => f.fileId),
      dataDir: saved.dataDir,
      message: `\u5DF2\u4FDD\u5B58${searchQueryTitles[kind]}`
    };
  } catch (error) {
    const diagnostic = error instanceof Error ? error.message : String(error);
    import_plugins4.logger.warn("1688 keyword query export failed", { diagnostic });
    const cancelled = context.signal?.aborted || error instanceof Error && error.name === "AbortError";
    return {
      status: "error",
      runId,
      errorCode: cancelled ? "ACTION_CANCELLED" : "1688_SEARCH_QUERY_EXPORT_FAILED",
      message: cancelled ? "\u5DF2\u505C\u6B62\u751F\u6210\u6570\u636E\u6587\u4EF6" : /^(当前|请|文件未能)/.test(diagnostic) ? diagnostic : "\u672A\u80FD\u5B8C\u6210\u4E0B\u8F7D\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u53EF\u4EE5\u6B63\u5E38\u67E5\u770B\u540E\u91CD\u8BD5"
    };
  }
};
var extract3 = async (context) => {
  try {
    let s = await read2((source) => context.eval(source));
    while (s?.loading) {
      await context.sleep(1500);
      if (!matchSearchQuery(await context.eval("location.href"))) return null;
      s = await read2((source) => context.eval(source));
    }
    return s ? searchQueryView(s, context.url) : null;
  } catch (error) {
    import_plugins4.logger.warn("1688 keyword query unavailable", { diagnostic: error instanceof Error ? error.message : String(error) });
    return null;
  }
};
var observe = async (context) => {
  try {
    const s = await read2((source) => context.eval(source));
    return s && !s.loading ? searchQueryView(s, context.url) : null;
  } catch (error) {
    import_plugins4.logger.warn("1688 keyword query observation unavailable", { diagnostic: error instanceof Error ? error.message : String(error) });
    return null;
  }
};
var alibaba1688SearchQueryPage = {
  id: "builtin:1688-market-search-query",
  match: ({ url }) => matchSearchQuery(url),
  extract: extract3,
  actions: { [SEARCH_QUERY_EXPORT]: runSearchQueryExport },
  observations: () => [{ id: "1688-search-query-poll", mode: "poll", intervalMs: 1500, runImmediately: true }],
  observe
};

// packages/tx/1688-sycm/market-search-rank/index.ts
var import_plugins5 = require("@dabi/plugins");

// packages/tx/1688-sycm/market-search-rank/probe.ts
function read1688SearchRank() {
  if (location.origin !== "https://sycm.1688.com" || location.pathname !== "/ms/rival/searchTermRank") return null;
  const root = document.getElementById("\u5E02\u573A-\u70ED\u641C\u8BCD\u6392\u884C");
  if (!root) return null;
  const key2 = Object.keys(root).find((k) => k.startsWith("__reactInternalInstance$"));
  let node = key2 ? root[key2] : void 0, p;
  const seen = /* @__PURE__ */ new Set();
  while (node && !seen.has(node)) {
    seen.add(node);
    const props = node._instance?.props;
    if (props?.namespace === "SearchTermRank" && props.information && props["search-term-rank"]?.tableData) {
      p = props;
      break;
    }
    node = node._currentElement?._owner;
  }
  if (!p?.filter?.isReady || !["hotWord", "soaringWord", "hlcWord"].includes(p.searchWordType)) return null;
  const store = p["search-term-rank"], loaded = store.tableData, params = loaded.params;
  const expected = {
    cateId: p.cateId,
    cateLevel: p.cateLevel,
    device: p.device,
    buyerIdentity: p.buyerIdentity,
    searchWordType: p.searchWordType,
    dateType: p.filter.dateType,
    dateRange: p.filter.dateRange
  };
  if (loaded.isLoading !== false || loaded.hasError || !Array.isArray(loaded.data) || !params || Object.entries(expected).some(([k, v]) => v == null || String(params[k]) !== String(v))) return null;
  const runAs = p.information.user?.runAs;
  if (typeof runAs?.companyName !== "string" || !runAs.companyName.trim() || typeof runAs.homepageUrl !== "string") return null;
  let homepageUrl;
  try {
    const u = new URL(runAs.homepageUrl);
    if (u.protocol !== "https:" || !u.hostname.endsWith(".1688.com")) return null;
    homepageUrl = u.href;
  } catch {
    return null;
  }
  const category = (list, id) => {
    for (const item of list || []) {
      if (String(item.value) === id) return String(item.text);
      const label = category(item.children, id);
      if (label) return label;
    }
    return null;
  };
  const categoryName = category(p.CategorySelect?.categoryList?.data, String(p.cateId));
  const buyer = p.BuyerIdenatitySelect?.buyersIdentityData?.data?.find((b) => String(b.identityId?.value) === String(p.buyerIdentity));
  if (!categoryName || typeof buyer?.identityName?.value !== "string") return null;
  const metric = (row, name) => {
    const field = Object.hasOwn(row, `rank_${name}`) ? row[`rank_${name}`] : row[name];
    return typeof field?.value === "number" && Number.isFinite(field.value) ? field.value : null;
  };
  if (loaded.data.some((r) => typeof r.searchWord !== "string" || !r.searchWord.trim() || !Number.isSafeInteger(r.rank?.value) || r.rank.value < 1)) return null;
  const rows = loaded.data.map((r) => ({
    rank: r.rank.value,
    word: r.searchWord,
    seSpvIndex: metric(r, "seSpvIndex"),
    seSpvChangeRate: metric(r, "seSpvChangeRate"),
    clkRate: metric(r, "clkRate"),
    seMaxRescnt: metric(r, "seMaxRescnt"),
    supplyAndDemandIndex: metric(r, "supplyAndDemandIndex"),
    referencePrice: metric(r, "referencePrice")
  }));
  return {
    companyName: runAs.companyName.trim(),
    homepageUrl,
    documentId: performance.timeOrigin,
    categoryName,
    buyerName: buyer.identityName.value,
    conditions: {
      cateId: String(p.cateId),
      cateLevel: Number(p.cateLevel),
      dateType: String(p.filter.dateType),
      dateRange: String(p.filter.dateRange),
      device: String(p.device),
      buyerIdentity: String(p.buyerIdentity),
      searchWordType: p.searchWordType,
      order: store.order || params.order,
      orderBy: store.orderBy || params.orderBy
    },
    rows
  };
}
var searchRankSnapshotSource = `(() => {
  ${buildAlibaba1688SecurityGuardSource({ normalContentSelector: '[id="\u5E02\u573A-\u70ED\u641C\u8BCD\u6392\u884C"] table' })}
  if (alibaba1688SecurityBlocked()) return null;
  return (${read1688SearchRank.toString()})();
})()`;

// packages/tx/1688-sycm/market-search-rank/report.ts
var import_node_crypto4 = require("node:crypto");
var searchRankLabels = { hotWord: "\u70ED\u641C\u8BCD", soaringWord: "\u98D9\u5347\u8BCD", hlcWord: "\u9AD8\u70ED\u5EA6\u4F4E\u7ADE\u4E89\u8BCD" };
var searchRankColumns = [
  { key: "rank", header: "\u6392\u540D", format: "integer" },
  { key: "word", header: "\u641C\u7D22\u8BCD" },
  { key: "seSpvIndex", header: "\u641C\u7D22\u6307\u6570", format: "integer" },
  { key: "seSpvChangeRate", header: "\u641C\u7D22\u589E\u957F\u5E45\u5EA6", format: "text" },
  { key: "clkRate", header: "\u70B9\u51FB\u7387", format: "text" },
  { key: "seMaxRescnt", header: "\u5546\u54C1\u6307\u6570", format: "integer" },
  { key: "supplyAndDemandIndex", header: "\u4F9B\u9700\u6307\u6570", format: "integer" },
  { key: "referencePrice", header: "\u5305\u6708\u63A8\u5E7F\u4EF7", format: "text" }
];
function searchRankScope(s) {
  const c = s.conditions;
  return (0, import_node_crypto4.createHash)("sha256").update(JSON.stringify([s.homepageUrl, c.cateId, c.cateLevel, c.dateType, c.dateRange, c.device, c.buyerIdentity, c.searchWordType, c.order, c.orderBy])).digest("hex");
}
function matchSearchRank(url) {
  try {
    const u = new URL(url);
    return u.origin === "https://sycm.1688.com" && u.pathname === "/ms/rival/searchTermRank";
  } catch {
    return false;
  }
}
function searchRankTable(s, fileName) {
  const percent = (v) => v === null ? "" : `${(v * 100).toFixed(2)}%`;
  return { fileName, columns: searchRankColumns, rows: s.rows.map((r) => ({
    ...r,
    seSpvChangeRate: percent(r.seSpvChangeRate),
    clkRate: percent(r.clkRate),
    referencePrice: r.referencePrice === null ? "" : String(r.referencePrice)
  })) };
}
var segment4 = (s) => s.replace(/[\\/:*?"<>|\x00-\x1f]/g, "").replace(/[.\s]+$/g, "").slice(0, 100) || "\u641C\u7D22\u8BCD\u6392\u884C";
function searchRankOutput(s) {
  const c = s.conditions, device = { "0": "\u5168\u90E8\u7EC8\u7AEF", "1": "PC", "2": "\u65E0\u7EBF" }[c.device] || "\u6240\u9009\u7EC8\u7AEF";
  const orderLabel = searchRankColumns.find((col) => col.key === c.orderBy)?.header;
  return {
    path: `1688/\u751F\u610F\u53C2\u8C0B/\u5E02\u573A/\u641C\u7D22\u8BCD\u6392\u884C/${segment4(s.companyName)}/${segment4(s.categoryName)}-${c.cateId}`,
    fileName: [
      s.categoryName,
      searchRankLabels[c.searchWordType],
      device,
      s.buyerName,
      c.dateRange.replace("|", "\u81F3"),
      ...orderLabel ? [`${orderLabel}${c.order === "asc" ? "\u5347\u5E8F" : "\u964D\u5E8F"}`] : [],
      "\u641C\u7D22\u8BCD\u6570\u636E"
    ].map(segment4).join("_") + ".csv"
  };
}

// packages/tx/1688-sycm/market-search-rank/index.ts
var SEARCH_RANK_EXPORT = "1688.market-search-rank.csv";
function searchRankView(s, url) {
  const scope = searchRankScope(s), id = "1688-market-search-rank:csv";
  const resources2 = s.rows.length ? [{
    id,
    title: "\u641C\u7D22\u8BCD\u6570\u636E",
    type: "data-table",
    referenceToken: "@\u641C\u7D22\u8BCD\u6570\u636E",
    previewable: true,
    actions: [{
      id: "download-search-rank",
      type: "export",
      label: "\u4E0B\u8F7D",
      capability: SEARCH_RANK_EXPORT,
      defaultState: "ready",
      payload: { scope },
      metadata: {
        initialProgress: 8,
        cacheResourceKind: "1688-market-search-rank.csv",
        cacheSourceIdentity: scope,
        cacheLabel: "\u641C\u7D22\u8BCD\u6570\u636E",
        doneLabel: "\u9884\u89C8",
        doneTooltip: "\u641C\u7D22\u8BCD\u6587\u4EF6\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8",
        runningLabel: "\u4E0B\u8F7D\u4E2D",
        runningMessage: "\u6B63\u5728\u751F\u6210\u641C\u7D22\u8BCD\u8868\u683C",
        errorLabel: "\u91CD\u8BD5"
      }
    }],
    metadata: { cardActionId: "download-search-rank", doneAction: "preview" }
  }] : [];
  return { data: s, viewModel: {
    schemaVersion: 1,
    site: "1688",
    platform: "1688",
    module: "alibaba1688.market-search-rank",
    pageType: "search",
    identity: { key: `1688-market-search-rank:${scope}`, stableKey: `1688-market-search-rank:${scope}`, displayKey: s.categoryName, sourceUrl: url, entityType: "search" },
    scope: { entityKey: s.homepageUrl, datasetKey: scope, cacheKey: scope },
    refreshPolicy: { entityChange: "preserve-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    interaction: { composerEnabled: true },
    resources: resources2,
    card: { title: "\u641C\u7D22\u8BCD\u6392\u884C", sections: [{ id: "1688-search-rank-resources", kind: "resources", title: "\u8D44\u6E90/\u6570\u636E", resourceIds: resources2.map((r) => r.id) }] },
    references: resources2.map((r) => ({ token: r.referenceToken, label: r.title, resourceId: r.id })),
    suggestions: resources2.length ? [{
      id: "1688-search-rank-analysis",
      label: "\u5206\u6790\u641C\u7D22\u8BCD\u673A\u4F1A",
      prompt: "\u8BF7\u6839\u636E\u5F53\u524D\u641C\u7D22\u8BCD\u699C\u5355\u6BD4\u8F83\u641C\u7D22\u70ED\u5EA6\u3001\u589E\u957F\u3001\u70B9\u51FB\u7387\u3001\u4F9B\u9700\u548C\u5305\u6708\u63A8\u5E7F\u4EF7\uFF0C\u5206\u6790\u503C\u5F97\u5173\u6CE8\u7684\u5173\u952E\u8BCD\u53CA\u9700\u8981\u8FDB\u4E00\u6B65\u6838\u5B9E\u7684\u673A\u4F1A\u3002 @\u641C\u7D22\u8BCD\u6570\u636E",
      requiredResources: [{ resourceId: id }]
    }] : [],
    message: [
      "\u5DF2\u7ECF\u8BFB\u53D6\u5F53\u524D\u641C\u7D22\u8BCD\u6392\u884C \u{1F447}",
      `\u5F53\u524D\u9875\u9762\u8BC6\u522B\u5230 ${resources2.length} \u4EFD\u53EF\u5BFC\u51FA\u7684\u641C\u7D22\u8BCD\u6570\u636E`,
      "\u5728\u5BF9\u8BDD\u4E2D\u8F93\u5165 **@** \u53EF\u4EE5\u5F15\u7528\u5F53\u524D\u6570\u636E\uFF0C\u6BD4\u5982 **@\u641C\u7D22\u8BCD\u6570\u636E**"
    ].join("\n")
  } };
}
async function read3(evaluate = import_plugins5.evalPage) {
  return await evaluate(searchRankSnapshotSource);
}
var runSearchRankExport = async (context) => {
  const runId = `1688-market-search-rank-${Date.now()}`;
  (0, import_plugins5.updateActionStatus)({ phase: "running", progress: 8, message: "\u6B63\u5728\u751F\u6210\u641C\u7D22\u8BCD\u8868\u683C" });
  try {
    const scope = context.payload?.scope;
    if (context.capability !== SEARCH_RANK_EXPORT || !matchSearchRank(context.url)) throw Error("\u8BF7\u8FDB\u5165\u641C\u7D22\u8BCD\u6392\u884C\u9875\u9762\u540E\u91CD\u8BD5");
    context.signal?.throwIfAborted();
    const s = await read3();
    if (!s || !scope || searchRankScope(s) !== scope) throw Error("\u5F53\u524D\u699C\u5355\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\u6216\u7B5B\u9009\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u641C\u7D22\u8BCD\u6570\u636E");
    if (!s.rows.length) throw Error("\u5F53\u524D\u6761\u4EF6\u4E0B\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u641C\u7D22\u8BCD");
    const out = searchRankOutput(s), table = searchRankTable(s, out.fileName);
    const guard = async () => {
      context.signal?.throwIfAborted();
      const now = await read3();
      if (!now || now.documentId !== s.documentId || searchRankScope(now) !== scope) throw Error("\u5F53\u524D\u9875\u9762\u6216\u7B5B\u9009\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u641C\u7D22\u8BCD\u6570\u636E");
    };
    await guard();
    (0, import_plugins5.updateActionStatus)({ phase: "running", progress: 88, message: "\u6B63\u5728\u4FDD\u5B58\u641C\u7D22\u8BCD\u8868\u683C" });
    const saved = await (0, import_plugins5.saveCSV)({ path: out.path, signal: context.signal, tables: [table] });
    await guard();
    if (!saved.ok || saved.saved.length !== 1) throw Error("\u641C\u7D22\u8BCD\u6587\u4EF6\u672A\u80FD\u4FDD\u5B58\uFF0C\u8BF7\u91CD\u8BD5");
    return {
      status: "done",
      runId,
      name: "\u641C\u7D22\u8BCD\u6570\u636E",
      count: s.rows.length,
      progress: 100,
      outputFiles: saved.saved.map((f) => f.path),
      fileIds: saved.saved.map((f) => f.fileId),
      dataDir: saved.dataDir,
      message: `\u5DF2\u4FDD\u5B58${s.rows.length}\u6761\u641C\u7D22\u8BCD\u6570\u636E`
    };
  } catch (error) {
    const diagnostic = error instanceof Error ? error.message : String(error);
    import_plugins5.logger.warn("1688 search rank export failed", { diagnostic });
    const cancelled = context.signal?.aborted || error instanceof Error && error.name === "AbortError";
    return {
      status: "error",
      runId,
      errorCode: cancelled ? "ACTION_CANCELLED" : "1688_SEARCH_RANK_EXPORT_FAILED",
      message: cancelled ? "\u5DF2\u505C\u6B62\u751F\u6210\u641C\u7D22\u8BCD\u6570\u636E" : /^(请|当前|搜索词文件)/.test(diagnostic) ? diagnostic : "\u672A\u80FD\u5B8C\u6210\u641C\u7D22\u8BCD\u4E0B\u8F7D\uFF0C\u8BF7\u786E\u8BA4\u9875\u9762\u53EF\u4EE5\u6B63\u5E38\u67E5\u770B\u540E\u91CD\u8BD5"
    };
  }
};
var extract4 = async (context) => {
  try {
    const s = await read3((source) => context.eval(source));
    return s ? searchRankView(s, context.url) : null;
  } catch (error) {
    import_plugins5.logger.warn("1688 search rank unavailable", { diagnostic: error instanceof Error ? error.message : String(error) });
    return null;
  }
};
var alibaba1688SearchRankPage = {
  id: "builtin:1688-market-search-rank",
  match: ({ url }) => matchSearchRank(url),
  extract: extract4,
  actions: { [SEARCH_RANK_EXPORT]: runSearchRankExport },
  observations: () => [{ id: "1688-search-rank-poll", mode: "poll", intervalMs: 1500, runImmediately: true }],
  observe: extract4
};

// packages/tx/1688-sycm/market-shop-rank/index.ts
var import_plugins8 = require("@dabi/plugins");

// packages/tx/1688-sycm/market-shop-rank/collection.ts
var import_plugins6 = require("@dabi/plugins");
var import_promises2 = require("node:timers/promises");

// packages/tx/1688-sycm/data-queries/market-shop-rank.ts
function create1688ShopRankQuery() {
  const metrics = ["payOrdAmtIndex", "byrCntIndex", "ipvUvIndex", "seUvIndex", "seSpvChangeRate", "activeInquiryUserIndex"];
  const tabs = metrics.filter((k) => k !== "byrCntIndex");
  const object = (v) => v !== null && typeof v === "object" && !Array.isArray(v) ? v : null;
  const fail = (message) => {
    throw Error(message);
  };
  const text = (v) => typeof v === "string" ? v.trim() : "";
  const integer = (v) => (typeof v === "number" || typeof v === "string" && /^\d+$/.test(v)) && Number.isSafeInteger(Number(v)) ? Number(v) : NaN;
  function parameters(value) {
    const p = object(value);
    const allowed = ["dateRange", "dateType", "cateId", "cateLevel", "tabFlag", "device", "page", "pageSize", "order", "orderBy", "addressLevel", "addressName", "indexCode", "buyerIdentity"];
    if (!p || Object.keys(p).some((k) => !allowed.includes(k))) return fail("\u8BF7\u4F7F\u7528\u5E97\u94FA\u6392\u884C\u652F\u6301\u7684\u67E5\u8BE2\u6761\u4EF6");
    const range = text(p.dateRange).split("|"), days = p.dateType === "recent7" ? 7 : p.dateType === "recent30" ? 30 : 0;
    const day = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s ? Date.parse(s) : NaN;
    if (!days || range.length !== 2 || range.some((v) => !Number.isFinite(day(v))) || (day(range[1]) - day(range[0])) / 864e5 !== days - 1) return fail("\u8BF7\u9009\u62E9\u5B8C\u6574\u7684\u8FD17\u5929\u6216\u8FD130\u5929\u7EDF\u8BA1\u5468\u671F");
    const cateId = typeof p.cateId === "number" && Number.isSafeInteger(p.cateId) ? String(p.cateId) : text(p.cateId);
    const device = typeof p.device === "number" || typeof p.device === "string" ? String(p.device) : "";
    const addressLevel = typeof p.addressLevel === "number" || typeof p.addressLevel === "string" ? String(p.addressLevel) : "";
    const cateLevel = integer(p.cateLevel), page = integer(p.page), indexCode = text(p.indexCode);
    const indexes = indexCode.split(",");
    if (!/^[1-9]\d*$/.test(cateId) || ![1, 2, 3].includes(cateLevel) || !["0", "1", "2"].includes(device) || !tabs.includes(p.tabFlag) || !metrics.includes(p.orderBy) || !["asc", "desc"].includes(p.order) || !Number.isSafeInteger(page) || page < 1 || integer(p.pageSize) !== 10 || !/^\d$/.test(addressLevel) || !text(p.addressName) || !text(p.buyerIdentity) || indexes.length !== metrics.length || new Set(indexes).size !== metrics.length || indexes.some((k) => !metrics.includes(k))) return fail("\u5E97\u94FA\u6392\u884C\u67E5\u8BE2\u6761\u4EF6\u4E0D\u53D7\u652F\u6301");
    return {
      dateRange: range.join("|"),
      dateType: p.dateType,
      cateId,
      cateLevel,
      device,
      tabFlag: text(p.tabFlag),
      buyerIdentity: text(p.buyerIdentity),
      page,
      pageSize: 10,
      order: text(p.order),
      orderBy: text(p.orderBy),
      addressLevel,
      addressName: text(p.addressName),
      indexCode
    };
  }
  function rows(value) {
    if (!Array.isArray(value)) return fail("\u5E97\u94FA\u6392\u884C\u6570\u636E\u4E0D\u5B8C\u6574\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D\u699C\u5355");
    return value.map((v) => {
      const r = object(v), shop = object(r?.shop), rank = r?.rank?.value;
      const memberId = text(shop?.memberId);
      if (!r || !shop || !memberId || !text(shop.shopName) || !Number.isSafeInteger(rank) || rank < 1 || r.memberId?.value != null && String(r.memberId.value) !== memberId) return fail("\u5E97\u94FA\u6392\u884C\u6570\u636E\u4E0D\u5B8C\u6574\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D\u699C\u5355");
      const values = Object.fromEntries(metrics.map((key2) => {
        const m = object(r[key2]);
        if (!m || m.value != null && (typeof m.value !== "number" || !Number.isFinite(m.value))) return fail("\u5E97\u94FA\u6392\u884C\u6307\u6807\u4E0D\u5B8C\u6574\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D\u699C\u5355");
        return [key2, m.value == null ? null : m.value];
      }));
      let shopUrl = "";
      try {
        const u = new URL(shop.shopUrl);
        if (["http:", "https:"].includes(u.protocol) && u.hostname.endsWith(".1688.com") && !u.username && !u.password) {
          u.protocol = "https:";
          shopUrl = u.href;
        }
      } catch {
      }
      return { rank: Number(rank), memberId, shopName: text(shop.shopName), shopUrl, ...values };
    });
  }
  function normalize(value, input) {
    const body = object(value), data = object(body?.data);
    if (body?.code !== 0) return fail("\u6682\u65F6\u672A\u80FD\u83B7\u53D6\u5E97\u94FA\u6392\u884C\uFF0C\u8BF7\u786E\u8BA4\u5F53\u524D\u8D26\u53F7\u53EF\u4EE5\u67E5\u770B\u8BE5\u699C\u5355");
    if (!data || !Number.isSafeInteger(data.recordCount) || data.recordCount < 0) return fail("\u5C1A\u672A\u53D6\u5F97\u5B8C\u6574\u699C\u5355\u4FE1\u606F\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D\u699C\u5355");
    const total = Number(data.recordCount), list = rows(data.data);
    if (list.length !== Math.min(10, Math.max(0, total - (input.page - 1) * 10))) return fail("\u5E97\u94FA\u6392\u884C\u8BB0\u5F55\u4E0D\u5B8C\u6574\uFF0C\u5DF2\u505C\u6B62\u83B7\u53D6");
    if (new Set(list.map((r) => r.memberId)).size !== list.length) return fail("\u5E97\u94FA\u6392\u884C\u8BB0\u5F55\u91CD\u590D\uFF0C\u5DF2\u505C\u6B62\u83B7\u53D6");
    return { conditions: input, page: input.page, pageSize: 10, total, hasMore: input.page * 10 < total, rows: list };
  }
  async function query(value) {
    const input = parameters(value);
    if (location.origin !== "https://sycm.1688.com") return fail("\u8BF7\u5148\u767B\u5F551688\u751F\u610F\u53C2\u8C0B");
    const url = new URL("/ms/compete/slrRank/getShopRank.json", location.origin);
    for (const [k, v] of Object.entries(input)) url.searchParams.set(k, String(v));
    const response = await fetch(url.href, { credentials: "include", signal: AbortSignal.timeout(15e3) });
    if (/login\./i.test(new URL(response.url || url.href).hostname) || response.status === 401) return fail("\u8BF7\u5148\u767B\u5F551688\u751F\u610F\u53C2\u8C0B");
    if (response.status === 403) return fail("\u5F53\u524D\u8D26\u53F7\u6682\u65F6\u65E0\u6CD5\u67E5\u770B\u8BE5\u699C\u5355\uFF0C\u8BF7\u5728\u9875\u9762\u786E\u8BA4\u8BBF\u95EE\u6743\u9650\u6216\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1");
    if (!response.ok) return fail("\u6682\u65F6\u672A\u80FD\u83B7\u53D6\u5E97\u94FA\u6392\u884C\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    let raw;
    try {
      raw = await response.json();
    } catch {
      return fail("\u672A\u80FD\u8BFB\u53D6\u5E97\u94FA\u6392\u884C\uFF0C\u8BF7\u5728\u9875\u9762\u786E\u8BA4\u662F\u5426\u9700\u8981\u767B\u5F55\u6216\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1");
    }
    return normalize(raw, input);
  }
  return { parameters, rows, normalize, query };
}
var shopRankQuerySource = `(${create1688ShopRankQuery.toString()})()`;

// packages/tx/1688-sycm/market-shop-rank/identity.ts
var import_node_crypto5 = require("node:crypto");
var shopRankLabels = { payOrdAmtIndex: "\u70ED\u9500\u699C", ipvUvIndex: "\u70ED\u8BBF\u699C", seUvIndex: "\u70ED\u641C\u699C", seSpvChangeRate: "\u98D9\u5347\u699C", activeInquiryUserIndex: "\u8BE2\u76D8\u699C" };
function shopRankConditionKey(p) {
  const { page: _page, pageSize: _size, indexCode: _indexes, ...rest } = p;
  const conditions = { ...rest, cateId: String(rest.cateId), cateLevel: Number(rest.cateLevel), device: String(rest.device), addressLevel: String(rest.addressLevel) };
  return JSON.stringify(Object.fromEntries(Object.entries(conditions).sort(([a], [b]) => a.localeCompare(b))));
}
function shopRankScope(s) {
  return (0, import_node_crypto5.createHash)("sha256").update(JSON.stringify([s.identity.homepageUrl, shopRankConditionKey(s.params)])).digest("hex");
}
function matchShopRank(url) {
  try {
    const u = new URL(url);
    return u.origin === "https://sycm.1688.com" && u.pathname === "/ms/rival/supplierRank";
  } catch {
    return false;
  }
}

// packages/tx/1688-sycm/market-shop-rank/probe.ts
function createShopRankPageReader() {
  function bindings() {
    if (location.origin !== "https://sycm.1688.com" || location.pathname !== "/ms/rival/supplierRank") return null;
    const table = document.querySelector("table");
    if (!table) return null;
    const key2 = Object.keys(table).find((k) => k.startsWith("__reactInternalInstance$"));
    let node = key2 ? table[key2] : void 0;
    const seen = /* @__PURE__ */ new Set();
    while (node && !seen.has(node)) {
      seen.add(node);
      const p = node._instance?.props;
      if (p?.namespace === "SupplierRankTable" && p.information && p.category && p.filter && p.SupplierRankTable?.SupplierRankShop) return p;
      node = node._currentElement?._owner;
    }
    return null;
  }
  function session() {
    const p = bindings(), r = p?.information?.user?.runAs;
    if (typeof r?.companyName !== "string" || !r.companyName.trim() || typeof r.homepageUrl !== "string") return null;
    try {
      const u = new URL(r.homepageUrl);
      if (u.protocol !== "https:" || !u.hostname.endsWith(".1688.com")) return null;
      return { companyName: r.companyName.trim(), homepageUrl: u.href, documentId: performance.timeOrigin };
    } catch {
      return null;
    }
  }
  function read4() {
    const page = bindings(), identity = session();
    if (!page?.filter?.isReady || !identity) return null;
    const rank = page.SupplierRankTable, d = rank.SupplierRankShop.tableData, p = d?.params;
    if (d?.isLoading !== false || d.hasError || !p || !Array.isArray(d.data) || !Number.isSafeInteger(rank.totalPage) || rank.totalPage < 1) return null;
    const expected = {
      cateId: page.category.value,
      cateLevel: page.category.cateLevel,
      dateRange: page.filter.dateRange,
      dateType: page.filter.dateType,
      device: page.device,
      buyerIdentity: page.buyerIdentity,
      tabFlag: page.tabFlag,
      page: page.currentPage,
      order: page.order,
      orderBy: page.orderBy
    };
    if (Object.entries(expected).some(([k, v]) => String(p[k]) !== String(v))) return null;
    return JSON.parse(JSON.stringify({ identity, params: p, rows: d.data, totalPages: rank.totalPage, categoryName: page.category.text }));
  }
  return { read: read4, session };
}
var shopRankReaderSource = `(${createShopRankPageReader.toString()})()`;
var shopRankAccessSource = `(() => {
  ${buildAlibaba1688SecurityGuardSource({ normalContentSelector: "table" })}
  if (alibaba1688SecurityBlocked()) throw new Error('\u8BF7\u5148\u5728\u9875\u9762\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1');
  return true;
})()`;
function shopRankSnapshotExpression() {
  return `(() => { ${shopRankAccessSource}; const s = ${shopRankReaderSource}.read(); if (!s) return null;
    const q = ${shopRankQuerySource}; return { ...s, params: q.parameters(s.params), rows: q.rows(s.rows) }; })()`;
}

// packages/tx/1688-sycm/market-shop-rank/collection.ts
function sameShopRankPage(left, right) {
  return left.length === right.length && left.every((row, i) => {
    const other = right[i];
    const keys = Object.keys(row);
    return keys.length === Object.keys(other).length && keys.every((key2) => Object.hasOwn(other, key2) && row[key2] === other[key2]);
  });
}
var ShopRankCollectionError = class extends Error {
  constructor(code, message, diagnostic) {
    super(message);
    this.code = code;
    this.diagnostic = diagnostic;
  }
};
function shopRankCollectionDiagnostic(pages, total, totalPages) {
  const pageCounts = Array.from({ length: totalPages }, (_, i) => ({ page: i + 1, rows: pages.get(i + 1)?.length ?? 0 }));
  const missingPages = pageCounts.filter((p) => !pages.has(p.page)).map((p) => p.page);
  const products = /* @__PURE__ */ new Map();
  for (const { page } of pageCounts) for (const [i, row] of (pages.get(page) ?? []).entries()) {
    const product = products.get(row.memberId) ?? { memberId: row.memberId, shopName: row.shopName, positions: [] };
    product.positions.push({ page, row: i + 1, rank: row.rank });
    products.set(row.memberId, product);
  }
  const duplicates = [...products.values()].filter((p) => p.positions.length > 1);
  return {
    expectedTotal: total,
    totalPages,
    pageCounts,
    missingPages,
    actualRows: pageCounts.reduce((n, p) => n + p.rows, 0),
    duplicateShopCount: duplicates.length,
    duplicates: duplicates.slice(0, 20)
  };
}
function completeShopRankRows(pages, total, totalPages) {
  const diagnostic = shopRankCollectionDiagnostic(pages, total, totalPages);
  if (diagnostic.missingPages.length) throw new ShopRankCollectionError(
    "1688_SHOP_RANK_MISSING_PAGES",
    `\u5E97\u94FA\u699C\u5355\u7B2C${diagnostic.missingPages.slice(0, 10).join("\u3001")}\u9875\u5C1A\u672A\u5B8C\u6574\u53D6\u5F97\uFF0C\u5DF2\u505C\u6B62\u751F\u6210\u6587\u4EF6`,
    diagnostic
  );
  if (total === null) throw new ShopRankCollectionError("1688_SHOP_RANK_TOTAL_UNCONFIRMED", "\u5C1A\u672A\u786E\u8BA4\u699C\u5355\u603B\u6761\u6570\uFF0C\u5DF2\u505C\u6B62\u751F\u6210\u6587\u4EF6\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D\u540E\u91CD\u8BD5", diagnostic);
  const short = diagnostic.pageCounts.find((p) => p.rows !== Math.min(10, Math.max(0, total - (p.page - 1) * 10)));
  if (short || total !== diagnostic.actualRows) throw new ShopRankCollectionError(
    "1688_SHOP_RANK_RECORD_COUNT_MISMATCH",
    `\u5E97\u94FA\u699C\u5355\u5E94\u6709${total}\u6761\uFF0C\u5B9E\u9645\u53D6\u5F97${diagnostic.actualRows}\u6761\uFF0C\u5DF2\u505C\u6B62\u751F\u6210\u6587\u4EF6`,
    diagnostic
  );
  if (diagnostic.duplicateShopCount) {
    const product = diagnostic.duplicates[0];
    const pageLabels = [...new Set(product.positions.map((p) => p.page))].join("\u3001");
    throw new ShopRankCollectionError(
      "1688_SHOP_RANK_DUPLICATE_SHOPS",
      `\u5E97\u94FA${product.memberId}\u5728\u699C\u5355\u7B2C${pageLabels}\u9875\u51FA\u73B0\u91CD\u590D\u8BB0\u5F55\uFF0C\u5DF2\u505C\u6B62\u751F\u6210\u6587\u4EF6`,
      diagnostic
    );
  }
  return Array.from({ length: totalPages }, (_, i) => pages.get(i + 1) ?? []).flat();
}
var collections = /* @__PURE__ */ new Map();
var active2 = /* @__PURE__ */ new Map();
var cacheKey = (tabId, s) => `${tabId}:${shopRankScope(s)}`;
function cancelShopRank(tabId) {
  active2.get(tabId)?.controller.abort();
}
function observeShopRankSnapshot(tabId, s) {
  const key2 = cacheKey(tabId, s);
  let c = collections.get(key2);
  if (!c || c.documentId !== s.identity.documentId || c.totalPages !== s.totalPages) {
    c = { documentId: s.identity.documentId, revision: 0, pages: /* @__PURE__ */ new Map(), total: null, totalPages: s.totalPages };
  }
  if (s.params.page <= s.totalPages && (s.rows.length === 10 || s.params.page === s.totalPages && s.rows.length < 10)) {
    const previous = c.pages.get(s.params.page);
    if (previous && !sameShopRankPage(previous, s.rows)) {
      c.pages.clear();
      c.total = null;
      c.revision++;
    }
    c.pages.set(s.params.page, s.rows);
    if (s.params.page === s.totalPages) c.total = (s.totalPages - 1) * 10 + s.rows.length;
  }
  collections.delete(key2);
  collections.set(key2, c);
  while (collections.size > 40) collections.delete(collections.keys().next().value);
  const task = active2.get(tabId);
  if (task && (task.scope !== shopRankScope(s) || task.documentId !== s.identity.documentId)) task.controller.abort();
  return c;
}
function rememberShopRankResponse(tabId, snapshot, result) {
  if (shopRankConditionKey(result.conditions) !== shopRankConditionKey(snapshot.params)) return;
  const c = observeShopRankSnapshot(tabId, snapshot);
  if (Math.max(1, Math.ceil(result.total / 10)) !== c.totalPages || c.total !== null && c.total !== result.total) {
    collections.delete(cacheKey(tabId, snapshot));
    throw new ShopRankCollectionError("1688_SHOP_RANK_TOTAL_CHANGED", "\u699C\u5355\u6570\u636E\u5DF2\u66F4\u65B0\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D\u540E\u4E0B\u8F7D", {
      ...shopRankCollectionDiagnostic(c.pages, c.total, c.totalPages),
      returnedTotal: result.total,
      returnedPage: result.page
    });
  }
  c.pages.set(result.page, result.rows);
  c.total = result.total;
}
async function readShopRankSnapshot(evaluate = import_plugins6.evalPage) {
  return await evaluate(shopRankSnapshotExpression());
}
function shopRankGuardExpression(snapshot) {
  return `(() => {
    ${shopRankAccessSource};
    const value = ${shopRankReaderSource}.read();
    const expected = ${JSON.stringify(snapshot.identity)};
    if (!value || value.identity.companyName !== expected.companyName || value.identity.homepageUrl !== expected.homepageUrl
      || value.identity.documentId !== expected.documentId
      || (${shopRankConditionKey.toString()})(value.params) !== ${JSON.stringify(shopRankConditionKey(snapshot.params))}) throw new Error('\u5F53\u524D\u699C\u5355\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u5DF2\u505C\u6B62\u83B7\u53D6');
    return true;
  })()`;
}
async function collectShopRank(tabId, initial, signal) {
  const collection = observeShopRankSnapshot(tabId, initial);
  const revision = collection.revision;
  const assertCollectionCurrent = () => {
    if (collections.get(cacheKey(tabId, initial)) !== collection || collection.revision !== revision) {
      throw new ShopRankCollectionError(
        "1688_SHOP_RANK_CONTENT_CHANGED",
        "\u699C\u5355\u5185\u5BB9\u5DF2\u53D8\u5316\uFF0C\u5DF2\u505C\u6B62\u83B7\u53D6\uFF0C\u8BF7\u91CD\u65B0\u4E0B\u8F7D",
        shopRankCollectionDiagnostic(collection.pages, collection.total, initial.totalPages)
      );
    }
  };
  const guard = async () => {
    signal.throwIfAborted();
    assertCollectionCurrent();
    await (0, import_plugins6.evalPage)(shopRankGuardExpression(initial));
    signal.throwIfAborted();
    assertCollectionCurrent();
  };
  for (let page = 1; page <= initial.totalPages; page++) {
    await guard();
    if (!collection.pages.has(page)) {
      await (0, import_promises2.setTimeout)(3e3 + Math.floor(Math.random() * 2001), void 0, { signal });
      await guard();
      const params = { ...initial.params, page };
      const result = await (0, import_plugins6.evalPage)(`(async () => {
        const guard = () => (${shopRankGuardExpression(initial)});
        guard();
        const result = await ${shopRankQuerySource}.query(${JSON.stringify(params)});
        guard();
        return result;
      })()`, { timeoutMs: 2e4 });
      signal.throwIfAborted();
      assertCollectionCurrent();
      if (!result || result.page !== page || shopRankConditionKey(result.conditions) !== shopRankConditionKey(initial.params)) throw Error("\u5E97\u94FA\u6392\u884C\u8BB0\u5F55\u4E0D\u5B8C\u6574\uFF0C\u5DF2\u505C\u6B62\u83B7\u53D6");
      rememberShopRankResponse(tabId, initial, result);
    }
    (0, import_plugins6.updateActionStatus)({ phase: "running", progress: 8 + Math.floor(page / initial.totalPages * 72), message: `\u6B63\u5728\u83B7\u53D6\u7B2C ${page}/${initial.totalPages} \u9875\u5E97\u94FA\u6570\u636E` });
  }
  await guard();
  return completeShopRankRows(collection.pages, collection.total, initial.totalPages);
}
async function withShopRankTask(tabId, snapshot, external, run) {
  if (active2.has(tabId)) throw Error("\u5E97\u94FA\u6570\u636E\u6B63\u5728\u83B7\u53D6\uFF0C\u8BF7\u7B49\u5F85\u5F53\u524D\u4EFB\u52A1\u5B8C\u6210");
  const controller = new AbortController();
  const signal = external ? AbortSignal.any([external, controller.signal]) : controller.signal;
  const task = { controller, scope: shopRankScope(snapshot), documentId: snapshot.identity.documentId };
  active2.set(tabId, task);
  try {
    return await run(signal);
  } finally {
    if (active2.get(tabId) === task) active2.delete(tabId);
  }
}
function parseObservedShopRank(value, params) {
  const q = create1688ShopRankQuery();
  return q.normalize(value, q.parameters(params));
}

// packages/tx/1688-sycm/market-shop-rank/export.ts
var import_plugins7 = require("@dabi/plugins");
var SHOP_RANK_EXPORT = "1688.market-shop-rank.csv";
var SHOP_RANK_CANCEL = "1688.market-shop-rank.cancel";
var shopRankColumns = [
  { key: "rank", header: "\u6392\u540D", format: "integer" },
  { key: "shopName", header: "\u5E97\u94FA\u540D\u79F0" },
  { key: "payOrdAmtIndex", header: "\u4EA4\u6613\u6307\u6570", format: "integer" },
  { key: "byrCntIndex", header: "\u4E70\u5BB6\u6307\u6570", format: "integer" },
  { key: "ipvUvIndex", header: "\u6D41\u91CF\u6307\u6570", format: "integer" },
  { key: "seUvIndex", header: "\u641C\u7D22\u6307\u6570", format: "integer" },
  { key: "seSpvChangeRate", header: "\u641C\u7D22\u589E\u957F\u5E45\u5EA6", format: "text" },
  { key: "activeInquiryUserIndex", header: "\u6709\u6548\u8BE2\u76D8\u7528\u6237\u6307\u6570", format: "integer" },
  { key: "shopUrl", header: "\u5E97\u94FA\u94FE\u63A5", format: "text" }
];
var segment5 = (s) => s.replace(/[\\/:*?"<>|\x00-\x1f]/g, "").replace(/[.\s]+$/g, "").slice(0, 100) || "\u5E97\u94FA\u6392\u884C";
var runShopRankExport = async (context) => {
  const runId = `1688-market-shop-rank-${Date.now()}`;
  if (context.capability === SHOP_RANK_CANCEL) {
    cancelShopRank(context.tabId);
    return { status: "done", runId, message: "\u5DF2\u505C\u6B62\u83B7\u53D6\u5E97\u94FA\u6570\u636E" };
  }
  if (context.capability !== SHOP_RANK_EXPORT || !matchShopRank(context.url)) return { status: "error", runId, message: "\u8BF7\u8FDB\u51651688\u751F\u610F\u53C2\u8C0B\u5E97\u94FA\u6392\u884C\u9875\u9762" };
  (0, import_plugins7.updateActionStatus)({ phase: "running", progress: 8, message: "\u6B63\u5728\u83B7\u53D6\u5E97\u94FA\u6570\u636E" });
  try {
    const s = await readShopRankSnapshot(), expected = context.payload?.scope;
    if (!s || !expected || shopRankScope(s) !== expected) throw Error("\u5F53\u524D\u699C\u5355\u6761\u4EF6\u5DF2\u53D8\u5316\u6216\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u5E97\u94FA\u6570\u636E");
    return await withShopRankTask(context.tabId, s, context.signal, async (signal) => {
      const rows = await collectShopRank(context.tabId, s, signal);
      if (!rows.length) throw Error("\u5F53\u524D\u6761\u4EF6\u4E0B\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u5E97\u94FA");
      signal.throwIfAborted();
      await (0, import_plugins7.evalPage)(shopRankGuardExpression(s));
      const p = s.params, device = { "0": "\u5168\u90E8\u7EC8\u7AEF", "1": "PC", "2": "\u65E0\u7EBF" }[p.device];
      const fileName = [
        s.categoryName,
        shopRankLabels[p.tabFlag],
        p.orderBy === p.tabFlag && p.order === "desc" ? "" : `${shopRankColumns.find((c) => c.key === p.orderBy)?.header || "\u6307\u6807"}${p.order === "asc" ? "\u5347\u5E8F" : "\u964D\u5E8F"}`,
        device,
        p.buyerIdentity === "total" ? "\u5168\u90E8\u4E70\u5BB6" : p.buyerIdentity,
        p.addressName,
        p.dateRange.replace("|", "\u81F3"),
        "\u5E97\u94FA\u6570\u636E"
      ].filter(Boolean).map(segment5).join("_") + ".csv";
      (0, import_plugins7.updateActionStatus)({ phase: "running", progress: 88, message: "\u6B63\u5728\u751F\u6210\u5E97\u94FA\u8868\u683C" });
      const saved = await (0, import_plugins7.saveCSV)({
        signal,
        path: `1688/\u751F\u610F\u53C2\u8C0B/\u5E02\u573A/\u5E97\u94FA\u6392\u884C/${segment5(s.identity.companyName)}/${segment5(s.categoryName)}-${p.cateId}`,
        tables: [{ fileName, columns: shopRankColumns, rows: rows.map((row) => ({ ...row, seSpvChangeRate: row.seSpvChangeRate === null ? "" : `${(row.seSpvChangeRate * 100).toFixed(2)}%` })) }]
      });
      signal.throwIfAborted();
      await (0, import_plugins7.evalPage)(shopRankGuardExpression(s));
      if (!saved.ok || saved.saved.length !== 1) throw Error("\u5E97\u94FA\u6587\u4EF6\u672A\u80FD\u4FDD\u5B58\uFF0C\u8BF7\u91CD\u8BD5");
      return {
        status: "done",
        runId,
        name: "\u5E97\u94FA\u6570\u636E",
        progress: 100,
        count: rows.length,
        outputFiles: saved.saved.map((f) => f.path),
        fileIds: saved.saved.map((f) => f.fileId),
        dataDir: saved.dataDir,
        message: `\u5DF2\u4FDD\u5B58${rows.length}\u6761\u5E97\u94FA\u6570\u636E`
      };
    });
  } catch (error) {
    const diagnostic = error instanceof Error ? error.message : String(error);
    import_plugins7.logger.warn("1688 shop rank export failed", { diagnostic, ...error instanceof ShopRankCollectionError ? { code: error.code, collection: error.diagnostic } : {} });
    const cancelled = context.signal?.aborted || error instanceof Error && error.name === "AbortError";
    return {
      status: "error",
      runId,
      errorCode: cancelled ? "ACTION_CANCELLED" : error instanceof ShopRankCollectionError ? error.code : "1688_SHOP_RANK_EXPORT_FAILED",
      message: cancelled ? "\u5DF2\u505C\u6B62\u83B7\u53D6\u5E97\u94FA\u6570\u636E" : /^(当前|店铺|请|榜单|尚未|暂时|未能|未获取)/.test(diagnostic) ? diagnostic : "\u672A\u80FD\u5B8C\u6210\u5E97\u94FA\u6570\u636E\u4E0B\u8F7D\uFF0C\u8BF7\u786E\u8BA4\u699C\u5355\u53EF\u4EE5\u6B63\u5E38\u67E5\u770B\u540E\u91CD\u8BD5"
    };
  }
};

// packages/tx/1688-sycm/market-shop-rank/index.ts
function shopRankView(s, url) {
  const scope = shopRankScope(s), id = "1688-market-shop-rank:csv";
  return { data: s, viewModel: {
    schemaVersion: 1,
    site: "1688",
    platform: "1688",
    module: "alibaba1688.market-shop-rank",
    pageType: "search",
    identity: { key: `1688-market-shop-rank:${scope}`, stableKey: `1688-market-shop-rank:${scope}`, displayKey: s.categoryName, sourceUrl: url, entityType: "search" },
    scope: { entityKey: s.identity.homepageUrl, datasetKey: scope, cacheKey: scope },
    refreshPolicy: { entityChange: "preserve-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    interaction: { composerEnabled: true },
    resources: [{
      id,
      title: "\u5E97\u94FA\u6570\u636E",
      type: "data-table",
      referenceToken: "@\u5E97\u94FA\u6570\u636E",
      previewable: true,
      actions: [{
        id: "download-shop-rank",
        type: "export",
        label: "\u4E0B\u8F7D",
        capability: SHOP_RANK_EXPORT,
        defaultState: "ready",
        payload: { scope },
        metadata: {
          initialProgress: 8,
          cacheResourceKind: "1688-market-shop-rank.csv",
          cacheSourceIdentity: scope,
          cacheLabel: "\u5E97\u94FA\u6570\u636E",
          doneLabel: "\u9884\u89C8",
          doneTooltip: "\u5E97\u94FA\u6587\u4EF6\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8",
          runningLabel: "\u4E0B\u8F7D\u4E2D",
          runningMessage: "\u6B63\u5728\u83B7\u53D6\u5E97\u94FA\u6570\u636E",
          errorLabel: "\u91CD\u8BD5",
          interactionNotice: true,
          cancelCapability: SHOP_RANK_CANCEL,
          cancelActionId: "cancel-shop-rank",
          silentCancelErrorCodes: "ACTION_CANCELLED"
        }
      }],
      metadata: { cardActionId: "download-shop-rank", doneAction: "preview" }
    }],
    card: { title: "\u5E97\u94FA\u6392\u884C", sections: [{ id: "1688-shop-rank-resources", kind: "resources", title: "\u8D44\u6E90/\u6570\u636E", resourceIds: [id] }] },
    references: [{ token: "@\u5E97\u94FA\u6570\u636E", label: "\u5E97\u94FA\u6570\u636E", resourceId: id }],
    suggestions: [{
      id: "1688-shop-rank-analysis",
      label: "\u5206\u6790\u5E97\u94FA\u7ADE\u4E89",
      prompt: "\u8BF7\u6839\u636E\u5F53\u524D\u5E97\u94FA\u699C\u5355\u6BD4\u8F83\u4EA4\u6613\u3001\u4E70\u5BB6\u3001\u6D41\u91CF\u3001\u641C\u7D22\u589E\u957F\u548C\u6709\u6548\u8BE2\u76D8\u8868\u73B0\uFF0C\u5206\u6790\u4E3B\u8981\u7ADE\u4E89\u5E97\u94FA\u53CA\u503C\u5F97\u5173\u6CE8\u7684\u673A\u4F1A\u3002 @\u5E97\u94FA\u6570\u636E",
      requiredResources: [{ resourceId: id }]
    }],
    message: ["\u5DF2\u7ECF\u8BFB\u53D6\u5F53\u524D\u5E97\u94FA\u6392\u884C \u{1F447}", "\u5F53\u524D\u9875\u9762\u8BC6\u522B\u5230 1 \u4EFD\u53EF\u5BFC\u51FA\u7684\u5E97\u94FA\u6570\u636E", "\u5728\u5BF9\u8BDD\u4E2D\u8F93\u5165 **@** \u53EF\u4EE5\u5F15\u7528\u5F53\u524D\u6570\u636E\uFF0C\u6BD4\u5982 **@\u5E97\u94FA\u6570\u636E**"].join("\n")
  } };
}
var extract5 = async (context) => {
  try {
    const s = await readShopRankSnapshot((source) => context.eval(source));
    if (!s) return null;
    observeShopRankSnapshot(context.tabId, s);
    return shopRankView(s, context.url);
  } catch (error) {
    cancelShopRank(context.tabId);
    import_plugins8.logger.warn("1688 shop rank unavailable", { diagnostic: error instanceof Error ? error.message : String(error) });
    return null;
  }
};
var alibaba1688ShopRankPage = {
  id: "builtin:1688-market-shop-rank",
  match: ({ url }) => matchShopRank(url),
  extract: extract5,
  actions: { [SHOP_RANK_EXPORT]: runShopRankExport, [SHOP_RANK_CANCEL]: runShopRankExport },
  observations: () => [
    { id: "1688-shop-rank-poll", mode: "poll", intervalMs: 1500, runImmediately: true },
    {
      id: "1688-shop-rank-response",
      mode: "network-response",
      lifecycle: "page",
      captureBody: true,
      request: { urlRegex: "^https://sycm\\.1688\\.com/ms/compete/slrRank/getShopRank\\.json(?:\\?|$)", method: "GET" }
    }
  ],
  async observe(context) {
    const event = context.event;
    if (event.mode === "network-response" && event.response?.status === 200 && event.bodyText) {
      try {
        const params = Object.fromEntries(new URL(event.request.url).searchParams);
        delete params._;
        const result = parseObservedShopRank(JSON.parse(event.base64Encoded ? Buffer.from(event.bodyText, "base64").toString("utf8") : event.bodyText), params);
        const s = await readShopRankSnapshot((source) => context.eval(source));
        if (s) rememberShopRankResponse(context.tabId, s, result);
      } catch {
      }
    }
    return extract5(context);
  }
};

// packages/tx/1688-sycm/market-shop-rank/mcp.ts
var shopRankScene = {
  url: "https://sycm.1688.com/ms/rival/supplierRank",
  loginUrl: "https://sycm.1688.com/ms/rival/supplierRank",
  loginExpression: `(() => /punish|captcha|rgv587/i.test(location.pathname) ? 'risk' : /login.(?:1688|taobao).com$/.test(location.hostname))()`,
  async prepare(context) {
    const current = await context.evaluate(`(async () => {
      const end = Date.now() + ${Math.min(2e4, Math.max(0, context.timeoutMs - 1e3))};
      do { ${shopRankAccessSource}; const current = ${shopRankReaderSource}.session(); if (current) return current;
        if (Date.now() >= end) break; await new Promise(r => setTimeout(r, 250)); } while (true);
      throw new Error('\u8BF7\u7B49\u5F851688\u751F\u610F\u53C2\u8C0B\u5E97\u94FA\u6392\u884C\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5');
    })()`);
    context.signal.throwIfAborted();
    if (!current || typeof current !== "object") throw Error("\u672A\u80FD\u786E\u8BA4\u5F53\u524D1688\u5E97\u94FA");
    return { guardExpression: `(() => { ${shopRankAccessSource}; const expected = ${JSON.stringify(current)}, value = ${shopRankReaderSource}.session();
      if (!value || value.companyName !== expected.companyName || value.homepageUrl !== expected.homepageUrl || value.documentId !== expected.documentId)
        throw new Error('\u5F53\u524D\u5E97\u94FA\u6216\u9875\u9762\u5DF2\u53D8\u5316\uFF0C\u5DF2\u505C\u6B62\u83B7\u53D6'); return true; })()` };
  }
};
var shopRankMcpQuery = {
  scene: "1688-market-shop-rank",
  description: "1688\u751F\u610F\u53C2\u8C0B\u5E02\u573A\u5E97\u94FA\u6392\u884C\uFF0C\u6309\u660E\u786E\u65E5\u671F\u3001\u7C7B\u76EE\u3001\u699C\u5355\u548C\u7EC8\u7AEF\u8FD4\u56DE\u4E00\u9875\u5E97\u94FA\u6570\u636E\uFF0C\u6BCF\u987510\u6761\u3002\u5B8C\u6574\u699C\u5355\u7531\u8C03\u7528\u65B9\u4E32\u884C\u53D6\u5B8C\uFF0C\u9875\u95F4\u968F\u673A\u7B49\u5F853\u20135\u79D2\u3002\u4E0D\u5305\u542BTOP\u5546\u54C1\u3002",
  args: {
    dateRange: "\u5FC5\u586B\uFF0CYYYY-MM-DD|YYYY-MM-DD\u3002",
    dateType: "\u5FC5\u586Brecent7\u6216recent30\uFF0C\u4E0E\u65E5\u671F\u8303\u56F4\u4E00\u81F4\u3002",
    cateId: "\u5FC5\u586B\u7C7B\u76EEID\u3002",
    cateLevel: "\u5FC5\u586B\u7C7B\u76EE\u5C42\u7EA71\u30012\u62163\u3002",
    tabFlag: "\u699C\u5355\uFF0C\u9ED8\u8BA4payOrdAmtIndex\u70ED\u9500\uFF1BipvUvIndex\u70ED\u8BBF\u3001seUvIndex\u70ED\u641C\u3001seSpvChangeRate\u98D9\u5347\u3001activeInquiryUserIndex\u8BE2\u76D8\u3002",
    device: "\u7EC8\u7AEF\uFF0C\u9ED8\u8BA40\u5168\u90E8\uFF1B1 PC\uFF1B2\u65E0\u7EBF\u3002",
    buyerIdentity: "\u4E70\u5BB6\u6761\u4EF6\uFF0C\u9ED8\u8BA4total\u5168\u90E8\u3002",
    page: "\u9875\u7801\u4ECE1\u5F00\u59CB\uFF0C\u9ED8\u8BA41\uFF1B\u6BCF\u9875\u56FA\u5B9A10\u6761\u3002",
    order: "\u6392\u5E8F\u65B9\u5411\uFF0C\u9ED8\u8BA4desc\uFF1B\u53EF\u4F20asc\u3002",
    orderBy: "\u6392\u5E8F\u6307\u6807\uFF0C\u9ED8\u8BA4\u4E0EtabFlag\u76F8\u540C\uFF0C\u652F\u6301\u8FD4\u56DE\u7684\u516D\u9879\u6307\u6807\u3002",
    addressLevel: "\u5730\u533A\u5C42\u7EA7\uFF0C\u9ED8\u8BA40\u5168\u56FD\u3002",
    addressName: "\u5730\u533A\u540D\u79F0\uFF0C\u9ED8\u8BA4\u5168\u56FD\u3002"
  },
  buildExpression(args) {
    const allowed = ["dateRange", "dateType", "cateId", "cateLevel", "tabFlag", "device", "buyerIdentity", "page", "order", "orderBy", "addressLevel", "addressName"];
    if (Object.keys(args).some((k) => !allowed.includes(k))) throw Error("\u8BF7\u4F7F\u75281688\u5E97\u94FA\u6392\u884C\u652F\u6301\u7684\u53C2\u6570");
    const tabFlag = args.tabFlag ?? "payOrdAmtIndex";
    const input = create1688ShopRankQuery().parameters({
      ...args,
      tabFlag,
      device: args.device ?? "0",
      buyerIdentity: args.buyerIdentity ?? "total",
      page: args.page ?? 1,
      pageSize: 10,
      order: args.order ?? "desc",
      orderBy: args.orderBy ?? tabFlag,
      addressLevel: args.addressLevel ?? "0",
      addressName: args.addressName ?? "\u5168\u56FD",
      indexCode: "payOrdAmtIndex,byrCntIndex,ipvUvIndex,seUvIndex,seSpvChangeRate,activeInquiryUserIndex"
    });
    return `(async () => { ${shopRankAccessSource}; return ${shopRankQuerySource}.query(${JSON.stringify(input)}); })()`;
  }
};

// packages/tx/1688-sycm/market-product-rank/index.ts
var import_plugins11 = require("@dabi/plugins");

// packages/tx/1688-sycm/data-queries/market-product-rank.ts
function create1688MarketRankQuery() {
  const metrics = ["payOrdAmtIndex", "ipvUvIndex", "seUvIndex", "seSpvChangeRate", "activeInquiryUserIndex"];
  const record = (v) => v !== null && typeof v === "object" && !Array.isArray(v) ? v : null;
  const fail = (code, message) => {
    throw Object.assign(new Error(message), { code });
  };
  const id = (v) => typeof v === "string" && /^[1-9]\d*$/.test(v) ? v : typeof v === "number" && Number.isSafeInteger(v) && v > 0 ? String(v) : fail("INVALID_RANK_DATA", "\u5546\u54C1\u6392\u884C\u6570\u636E\u4E0D\u5B8C\u6574\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D\u699C\u5355\u540E\u91CD\u8BD5");
  const text = (v) => typeof v === "string" ? v.trim() : "";
  function parameters(value) {
    const p = record(value);
    const allowed = ["dateRange", "dateType", "cateId", "cateLevel", "tabFlag", "flag", "device", "page", "pageSize", "order", "orderBy", "addressLevel", "addressName", "indexCode", "buyerIdentity"];
    if (!p || Object.keys(p).some((k) => !allowed.includes(k))) fail("INVALID_RANK_PARAMS", "\u8BF7\u4F7F\u7528\u5546\u54C1\u6392\u884C\u652F\u6301\u7684\u67E5\u8BE2\u6761\u4EF6");
    const input = p;
    const range = text(input.dateRange).split("|");
    const stamp = (s) => {
      const n = Date.parse(s);
      return /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(n) && new Date(n).toISOString().slice(0, 10) === s ? n : NaN;
    };
    const span = input.dateType === "recent7" ? 7 : input.dateType === "recent30" ? 30 : 0;
    if (!span || range.length !== 2 || !range.every((s) => Number.isFinite(stamp(s))) || (stamp(range[1]) - stamp(range[0])) / 864e5 !== span - 1) {
      fail("INVALID_RANK_PARAMS", "\u8BF7\u9009\u62E9\u5B8C\u6574\u7684\u8FD17\u5929\u6216\u8FD130\u5929\u7EDF\u8BA1\u5468\u671F");
    }
    const tabFlag = text(input.tabFlag);
    const flag = text(input.flag);
    const integer = (v) => (typeof v === "number" || typeof v === "string" && /^\d+$/.test(v)) && Number.isSafeInteger(Number(v)) ? Number(v) : NaN;
    const scalar = (v) => typeof v === "number" || typeof v === "string" ? String(v) : "";
    const page = integer(input.page);
    const device = scalar(input.device);
    const cateLevel = integer(input.cateLevel);
    if (!metrics.includes(tabFlag) || !["all", "spl", "potential"].includes(flag) || !["0", "1", "2"].includes(device) || !Number.isSafeInteger(page) || page < 1 || integer(input.pageSize) !== 10 || ![1, 2, 3].includes(cateLevel) || input.order !== "desc" || input.orderBy !== tabFlag) fail("INVALID_RANK_PARAMS", "\u5546\u54C1\u6392\u884C\u67E5\u8BE2\u6761\u4EF6\u4E0D\u53D7\u652F\u6301");
    const indexCode = text(input.indexCode);
    const indexes = indexCode.split(",");
    if (indexes.length !== metrics.length || new Set(indexes).size !== metrics.length || indexes.some((k) => !metrics.includes(k))) {
      fail("INVALID_RANK_PARAMS", "\u5546\u54C1\u6392\u884C\u6307\u6807\u4E0D\u5B8C\u6574\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D\u699C\u5355");
    }
    const addressLevel = scalar(input.addressLevel);
    const addressName = text(input.addressName);
    if (!/^\d$/.test(addressLevel) || !addressName || addressName.length > 100 || input.buyerIdentity !== void 0 && (typeof input.buyerIdentity !== "string" || !input.buyerIdentity.trim() || input.buyerIdentity.length > 100)) {
      fail("INVALID_RANK_PARAMS", "\u5546\u54C1\u6392\u884C\u7B5B\u9009\u6761\u4EF6\u4E0D\u53D7\u652F\u6301");
    }
    return {
      dateRange: range.join("|"),
      dateType: input.dateType,
      cateId: id(input.cateId),
      cateLevel,
      tabFlag,
      flag,
      device,
      page,
      pageSize: 10,
      order: "desc",
      orderBy: tabFlag,
      addressLevel,
      addressName,
      indexCode,
      ...input.buyerIdentity === void 0 ? {} : { buyerIdentity: input.buyerIdentity }
    };
  }
  function rows(value) {
    if (!Array.isArray(value)) fail("INVALID_RANK_DATA", "\u5546\u54C1\u6392\u884C\u6570\u636E\u4E0D\u5B8C\u6574\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D\u699C\u5355\u540E\u91CD\u8BD5");
    return value.map((v) => {
      const r = record(v), item = record(r?.item), shop = record(r?.shop);
      const rank = record(r?.rank)?.value;
      if (!r || !item || !shop || !Number.isSafeInteger(rank) || Number(rank) < 1 || !text(item.offerTitle) || !text(shop.shopName)) {
        fail("INVALID_RANK_DATA", "\u5546\u54C1\u6392\u884C\u6570\u636E\u4E0D\u5B8C\u6574\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D\u699C\u5355\u540E\u91CD\u8BD5");
      }
      const row = r, product = item, seller = shop;
      const productId = id(product.offerId);
      if (record(row.itemId)?.value != null && id(record(row.itemId).value) !== productId) fail("INVALID_RANK_DATA", "\u5546\u54C1\u5F52\u5C5E\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D\u699C\u5355");
      const url = (v2, host) => {
        const s = text(v2);
        if (!s) return "";
        try {
          const u = new URL(s.startsWith("//") ? `https:${s}` : s, host === "image" ? "https://cbu01.alicdn.com/" : void 0);
          if (!["http:", "https:"].includes(u.protocol) || u.username || u.password) return "";
          if (host === "image" ? !/(^|\.)alicdn\.com$/.test(u.hostname) : !(u.hostname === "1688.com" || u.hostname.endsWith(".1688.com"))) return "";
          u.protocol = "https:";
          if (host === "product" && (u.hostname !== "detail.1688.com" || u.pathname !== `/offer/${productId}.html`)) return "";
          return u.href;
        } catch {
          return "";
        }
      };
      const metricValues = Object.fromEntries(metrics.map((k) => {
        const metric = record(row[k]);
        if (!metric) fail("INVALID_RANK_DATA", "\u5546\u54C1\u6392\u884C\u6307\u6807\u4E0D\u5B8C\u6574\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D\u699C\u5355");
        const v2 = metric.value;
        if (v2 !== void 0 && v2 !== null && (typeof v2 !== "number" || !Number.isFinite(v2))) fail("INVALID_RANK_DATA", "\u5546\u54C1\u6392\u884C\u6307\u6807\u4E0D\u5B8C\u6574\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D\u699C\u5355");
        return [k, v2 == null ? null : v2];
      }));
      const basePrice = typeof product.basePrice === "number" ? String(product.basePrice) : text(product.basePrice);
      if (basePrice && !/^\d+(?:\.\d+)?$/.test(basePrice)) fail("INVALID_RANK_DATA", "\u5546\u54C1\u4EF7\u683C\u4E0D\u5B8C\u6574\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D\u699C\u5355");
      return {
        rank: Number(rank),
        productId,
        productName: text(product.offerTitle),
        price: basePrice || null,
        shopName: text(seller.shopName),
        productUrl: url(product.detailUrl, "product"),
        shopUrl: url(seller.shopUrl, "shop"),
        imageUrl: url(product.offerImageUrl, "image"),
        ...metricValues
      };
    });
  }
  function normalize(value, input) {
    const b = record(value);
    if (!b || b.code !== 0) fail("RANK_QUERY_FAILED", "\u6682\u65F6\u672A\u80FD\u83B7\u53D6\u5546\u54C1\u6392\u884C\uFF0C\u8BF7\u786E\u8BA4\u5F53\u524D\u8D26\u53F7\u53EF\u4EE5\u67E5\u770B\u8BE5\u699C\u5355");
    const d = record(b.data);
    if (!d || !Number.isSafeInteger(d.recordCount) || Number(d.recordCount) < 0) fail("INVALID_RANK_DATA", "\u672A\u83B7\u53D6\u5230\u5B8C\u6574\u7684\u699C\u5355\u5206\u9875\u4FE1\u606F\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D\u699C\u5355\u540E\u91CD\u8BD5");
    const total = Number(d.recordCount);
    const expected = Math.min(10, Math.max(0, total - (input.page - 1) * 10));
    const list = rows(d.data);
    if (list.length !== expected) fail("INCOMPLETE_RANK_PAGE", "\u5546\u54C1\u6392\u884C\u8BB0\u5F55\u4E0D\u5B8C\u6574\uFF0C\u5DF2\u505C\u6B62\u83B7\u53D6");
    if (new Set(list.map((r) => r.productId)).size !== list.length) fail("INVALID_RANK_DATA", "\u5546\u54C1\u6392\u884C\u8BB0\u5F55\u91CD\u590D\uFF0C\u5DF2\u505C\u6B62\u83B7\u53D6");
    return { conditions: input, page: input.page, pageSize: 10, total, hasMore: input.page * 10 < total, rows: list };
  }
  async function query(value) {
    const input = parameters(value);
    if (location.origin !== "https://sycm.1688.com") fail("LOGIN_REQUIRED", "\u8BF7\u5148\u767B\u5F551688\u751F\u610F\u53C2\u8C0B");
    const path = input.flag === "all" ? "/ms/compete/slrRank/getItmRank.json" : "/ms/compete/slrRank/getItmSpecRank.json";
    const url = new URL(path, location.origin);
    for (const [k, v] of Object.entries(input)) if (v !== void 0) url.searchParams.set(k, String(v));
    const response = await fetch(url.href, { credentials: "include", signal: AbortSignal.timeout(15e3) });
    if (/login\./i.test(new URL(response.url || url.href).hostname) || response.status === 401) fail("LOGIN_REQUIRED", "\u8BF7\u5148\u767B\u5F551688\u751F\u610F\u53C2\u8C0B");
    if (response.status === 403) fail("PLATFORM_PERMISSION_DENIED", "\u5F53\u524D\u8D26\u53F7\u6682\u65F6\u65E0\u6CD5\u67E5\u770B\u8BE5\u699C\u5355\uFF0C\u8BF7\u5728\u9875\u9762\u786E\u8BA4\u8BBF\u95EE\u6743\u9650\u6216\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1");
    if (!response.ok) fail("RANK_QUERY_FAILED", "\u6682\u65F6\u672A\u80FD\u83B7\u53D6\u5546\u54C1\u6392\u884C\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5");
    let raw;
    try {
      raw = await response.json();
    } catch {
      fail("INVALID_RANK_DATA", "\u672A\u80FD\u8BFB\u53D6\u5546\u54C1\u6392\u884C\uFF0C\u8BF7\u5728\u9875\u9762\u786E\u8BA4\u662F\u5426\u9700\u8981\u767B\u5F55\u6216\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1");
    }
    return normalize(raw, input);
  }
  return { parameters, rows, normalize, query };
}
var marketRankQuerySource = `(${create1688MarketRankQuery.toString()})()`;

// packages/tx/1688-sycm/market-product-rank/collection.ts
var import_plugins9 = require("@dabi/plugins");
var import_promises3 = require("node:timers/promises");

// packages/tx/1688-sycm/market-product-rank/identity.ts
var import_node_crypto6 = require("node:crypto");
var rankLabels = { payOrdAmtIndex: "\u70ED\u9500\u699C", ipvUvIndex: "\u70ED\u8BBF\u699C", seUvIndex: "\u70ED\u641C\u699C", seSpvChangeRate: "\u98D9\u5347\u699C", activeInquiryUserIndex: "\u8BE2\u76D8\u699C" };
var flagLabels = { all: "\u5168\u90E8\u5546\u54C1", spl: "\u91D1\u51A0\u54C1", potential: "\u6F5C\u529B\u54C1" };
var deviceLabels = { "0": "\u5168\u90E8\u7EC8\u7AEF", "1": "PC", "2": "\u65E0\u7EBF" };
function rankConditionKey(params) {
  const { page: _page, pageSize: _size, indexCode: _indexes, ...rest } = params;
  const conditions = {
    ...rest,
    cateId: String(rest.cateId),
    cateLevel: Number(rest.cateLevel),
    device: String(rest.device),
    addressLevel: String(rest.addressLevel)
  };
  return JSON.stringify(Object.fromEntries(Object.entries(conditions).sort(([a], [b]) => a.localeCompare(b))));
}
function rankScope(snapshot) {
  return (0, import_node_crypto6.createHash)("sha256").update(JSON.stringify([snapshot.identity.homepageUrl, rankConditionKey(snapshot.params)])).digest("hex");
}
function match1688MarketRank(url) {
  try {
    const u = new URL(url);
    return u.origin === "https://sycm.1688.com" && u.pathname === "/ms/rival/productRank";
  } catch {
    return false;
  }
}

// packages/tx/1688-sycm/market-product-rank/probe.ts
function create1688RankPageReader() {
  function bindings() {
    if (location.origin !== "https://sycm.1688.com" || location.pathname !== "/ms/rival/productRank") throw Error("\u8BF7\u8FDB\u51651688\u751F\u610F\u53C2\u8C0B\u5546\u54C1\u6392\u884C\u9875\u9762");
    const table = document.querySelector(".op1688-pages-product-rank table");
    if (!table) return null;
    const key2 = Object.keys(table).find((k) => k.startsWith("__reactInternalInstance$"));
    let owner = key2 ? table[key2]?._currentElement?._owner : void 0;
    let tableProps, page;
    const seen = /* @__PURE__ */ new Set();
    while (owner && !seen.has(owner)) {
      seen.add(owner);
      const p = owner._instance?.props;
      if (p?.tableData?.params && Array.isArray(p.tableData.data)) tableProps ??= p;
      if (p?.namespace === "ProductRank" && p?.category && p?.filter) page ??= p;
      owner = owner._currentElement?._owner;
    }
    if (!page || !tableProps) return null;
    return { page, table: tableProps };
  }
  function session() {
    const p = bindings()?.page;
    const runAs = p?.information?.user?.runAs;
    if (!runAs || typeof runAs.companyName !== "string" || !runAs.companyName.trim() || typeof runAs.homepageUrl !== "string") return null;
    let u;
    try {
      u = new URL(runAs.homepageUrl);
    } catch {
      return null;
    }
    if (u.protocol !== "https:" || !u.hostname.endsWith(".1688.com")) return null;
    return { companyName: runAs.companyName.trim(), homepageUrl: u.href, documentId: performance.timeOrigin };
  }
  function read4() {
    const b = bindings(), identity = session();
    if (!b || !identity) return null;
    const { page, table } = b;
    const d = table.tableData, p = d.params;
    if (d.isLoading !== false || d.hasError || !Array.isArray(d.data) || !Number.isSafeInteger(page.totalPage) || page.totalPage < 1) return null;
    if (String(p.cateId) !== String(page.category.value) || Number(p.cateLevel) !== Number(page.category.cateLevel) || p.dateRange !== page.filter.dateRange || p.dateType !== page.filter.dateType || p.tabFlag !== page.tabFlag || p.flag !== page.flag || String(p.device) !== String(page.device) || Number(p.page) !== Number(page.currentPage) || p.orderBy !== page.orderBy || p.order !== page.order) return null;
    const expectedPath = p.flag === "all" ? "/ms/compete/slrRank/getItmRank.json" : "/ms/compete/slrRank/getItmSpecRank.json";
    const u = new URL(table.urls?.main || "", location.origin);
    if (u.origin !== location.origin || u.pathname !== expectedPath) return null;
    return JSON.parse(JSON.stringify({
      identity,
      params: p,
      rows: d.data,
      totalPages: page.totalPage,
      categoryName: page.category.text,
      latestDay: page.commDate?.updateDay,
      clientTimestamp: d.clientTimestamp ?? null
    }));
  }
  return { read: read4, session };
}
var rankPageReaderSource = `(${create1688RankPageReader.toString()})()`;
var rankAccessSource = `(() => {
  ${buildAlibaba1688SecurityGuardSource({ normalContentSelector: ".op1688-pages-product-rank table" })}
  if (alibaba1688SecurityBlocked()) throw new Error('\u8BF7\u5148\u5728\u9875\u9762\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1');
  return true;
})()`;
var rankPageSource = `(() => { ${rankAccessSource}; return ${rankPageReaderSource}.read(); })()`;
function rankSnapshotExpression() {
  return `(() => {
    const value = ${rankPageSource};
    if (!value) return null;
    const query = ${marketRankQuerySource};
    return { ...value, params: query.parameters(value.params), rows: query.rows(value.rows) };
  })()`;
}

// packages/tx/1688-sycm/market-product-rank/collection.ts
function sameRankPage(left, right) {
  return left.length === right.length && left.every((row, i) => {
    const other = right[i];
    const keys = Object.keys(row);
    return keys.length === Object.keys(other).length && keys.every((key2) => Object.hasOwn(other, key2) && row[key2] === other[key2]);
  });
}
var RankCollectionError = class extends Error {
  constructor(code, message, diagnostic) {
    super(message);
    this.code = code;
    this.diagnostic = diagnostic;
  }
};
function rankCollectionDiagnostic(pages, total, totalPages) {
  const pageCounts = Array.from({ length: totalPages }, (_, i) => ({ page: i + 1, rows: pages.get(i + 1)?.length ?? 0 }));
  const missingPages = pageCounts.filter((p) => !pages.has(p.page)).map((p) => p.page);
  const products = /* @__PURE__ */ new Map();
  for (const { page } of pageCounts) for (const [i, row] of (pages.get(page) ?? []).entries()) {
    const product = products.get(row.productId) ?? { productId: row.productId, productName: row.productName, positions: [] };
    product.positions.push({ page, row: i + 1, rank: row.rank });
    products.set(row.productId, product);
  }
  const duplicates = [...products.values()].filter((p) => p.positions.length > 1);
  return {
    expectedTotal: total,
    totalPages,
    pageCounts,
    missingPages,
    actualRows: pageCounts.reduce((n, p) => n + p.rows, 0),
    duplicateProductCount: duplicates.length,
    duplicates: duplicates.slice(0, 20)
  };
}
function completeRankRows(pages, total, totalPages) {
  const diagnostic = rankCollectionDiagnostic(pages, total, totalPages);
  if (diagnostic.missingPages.length) throw new RankCollectionError(
    "1688_RANK_MISSING_PAGES",
    `\u5546\u54C1\u699C\u5355\u7B2C${diagnostic.missingPages.slice(0, 10).join("\u3001")}\u9875\u5C1A\u672A\u5B8C\u6574\u53D6\u5F97\uFF0C\u5DF2\u505C\u6B62\u751F\u6210\u6587\u4EF6`,
    diagnostic
  );
  if (total === null) throw new RankCollectionError("1688_RANK_TOTAL_UNCONFIRMED", "\u5C1A\u672A\u786E\u8BA4\u699C\u5355\u603B\u6761\u6570\uFF0C\u5DF2\u505C\u6B62\u751F\u6210\u6587\u4EF6\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D\u540E\u91CD\u8BD5", diagnostic);
  const short = diagnostic.pageCounts.find((p) => p.rows !== Math.min(10, Math.max(0, total - (p.page - 1) * 10)));
  if (short || total !== diagnostic.actualRows) throw new RankCollectionError(
    "1688_RANK_RECORD_COUNT_MISMATCH",
    `\u5546\u54C1\u699C\u5355\u5E94\u6709${total}\u6761\uFF0C\u5B9E\u9645\u53D6\u5F97${diagnostic.actualRows}\u6761\uFF0C\u5DF2\u505C\u6B62\u751F\u6210\u6587\u4EF6`,
    diagnostic
  );
  if (diagnostic.duplicateProductCount) {
    const product = diagnostic.duplicates[0];
    const pageLabels = [...new Set(product.positions.map((p) => p.page))].join("\u3001");
    throw new RankCollectionError(
      "1688_RANK_DUPLICATE_PRODUCTS",
      `\u5546\u54C1${product.productId}\u5728\u699C\u5355\u7B2C${pageLabels}\u9875\u51FA\u73B0\u91CD\u590D\u8BB0\u5F55\uFF0C\u5DF2\u505C\u6B62\u751F\u6210\u6587\u4EF6`,
      diagnostic
    );
  }
  return Array.from({ length: totalPages }, (_, i) => pages.get(i + 1) ?? []).flat();
}
var collections2 = /* @__PURE__ */ new Map();
var active3 = /* @__PURE__ */ new Map();
var cacheKey2 = (tabId, s) => `${tabId}:${rankScope(s)}`;
function cancelRank(tabId) {
  active3.get(tabId)?.controller.abort();
}
function observeRankSnapshot(tabId, s) {
  const key2 = cacheKey2(tabId, s);
  let c = collections2.get(key2);
  if (!c || c.documentId !== s.identity.documentId || c.totalPages !== s.totalPages) {
    c = { documentId: s.identity.documentId, revision: 0, pages: /* @__PURE__ */ new Map(), total: null, totalPages: s.totalPages };
  }
  if (s.params.page <= s.totalPages && (s.rows.length === 10 || s.params.page === s.totalPages && s.rows.length < 10)) {
    const previous = c.pages.get(s.params.page);
    if (previous && !sameRankPage(previous, s.rows)) {
      c.pages.clear();
      c.total = null;
      c.revision++;
    }
    c.pages.set(s.params.page, s.rows);
    if (s.params.page === s.totalPages) c.total = (s.totalPages - 1) * 10 + s.rows.length;
  }
  collections2.delete(key2);
  collections2.set(key2, c);
  while (collections2.size > 40) collections2.delete(collections2.keys().next().value);
  const task = active3.get(tabId);
  if (task && (task.scope !== rankScope(s) || task.documentId !== s.identity.documentId)) task.controller.abort();
  return c;
}
function rememberRankResponse(tabId, snapshot, result) {
  if (rankConditionKey(result.conditions) !== rankConditionKey(snapshot.params)) return;
  const c = observeRankSnapshot(tabId, snapshot);
  if (Math.max(1, Math.ceil(result.total / 10)) !== c.totalPages || c.total !== null && c.total !== result.total) {
    collections2.delete(cacheKey2(tabId, snapshot));
    throw new RankCollectionError("1688_RANK_TOTAL_CHANGED", "\u699C\u5355\u6570\u636E\u5DF2\u66F4\u65B0\uFF0C\u8BF7\u91CD\u65B0\u52A0\u8F7D\u540E\u4E0B\u8F7D", {
      ...rankCollectionDiagnostic(c.pages, c.total, c.totalPages),
      returnedTotal: result.total,
      returnedPage: result.page
    });
  }
  c.pages.set(result.page, result.rows);
  c.total = result.total;
}
async function readRankSnapshot(evaluate = import_plugins9.evalPage) {
  return await evaluate(rankSnapshotExpression());
}
function rankGuardExpression(snapshot) {
  return `(() => {
    ${rankAccessSource};
    const value = ${rankPageReaderSource}.read();
    const expected = ${JSON.stringify(snapshot.identity)};
    if (!value || value.identity.companyName !== expected.companyName || value.identity.homepageUrl !== expected.homepageUrl
      || value.identity.documentId !== expected.documentId
      || (${rankConditionKey.toString()})(value.params) !== ${JSON.stringify(rankConditionKey(snapshot.params))}) throw new Error('\u5F53\u524D\u699C\u5355\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u5DF2\u505C\u6B62\u83B7\u53D6');
    return true;
  })()`;
}
async function collectRank(tabId, initial, signal) {
  const collection = observeRankSnapshot(tabId, initial);
  const revision = collection.revision;
  const assertCollectionCurrent = () => {
    if (collections2.get(cacheKey2(tabId, initial)) !== collection || collection.revision !== revision) {
      throw new RankCollectionError(
        "1688_RANK_CONTENT_CHANGED",
        "\u699C\u5355\u5185\u5BB9\u5DF2\u53D8\u5316\uFF0C\u5DF2\u505C\u6B62\u83B7\u53D6\uFF0C\u8BF7\u91CD\u65B0\u4E0B\u8F7D",
        rankCollectionDiagnostic(collection.pages, collection.total, initial.totalPages)
      );
    }
  };
  const guard = async () => {
    signal.throwIfAborted();
    assertCollectionCurrent();
    await (0, import_plugins9.evalPage)(rankGuardExpression(initial));
    signal.throwIfAborted();
    assertCollectionCurrent();
  };
  for (let page = 1; page <= initial.totalPages; page++) {
    await guard();
    if (!collection.pages.has(page)) {
      await (0, import_promises3.setTimeout)(3e3 + Math.floor(Math.random() * 2001), void 0, { signal });
      await guard();
      const params = { ...initial.params, page };
      const result = await (0, import_plugins9.evalPage)(`(async () => {
        const guard = () => (${rankGuardExpression(initial)});
        guard();
        const result = await ${marketRankQuerySource}.query(${JSON.stringify(params)});
        guard();
        return result;
      })()`, { timeoutMs: 2e4 });
      signal.throwIfAborted();
      assertCollectionCurrent();
      if (!result || result.page !== page || rankConditionKey(result.conditions) !== rankConditionKey(initial.params)) throw Error("\u5546\u54C1\u6392\u884C\u8BB0\u5F55\u4E0D\u5B8C\u6574\uFF0C\u5DF2\u505C\u6B62\u83B7\u53D6");
      rememberRankResponse(tabId, initial, result);
    }
    (0, import_plugins9.updateActionStatus)({ phase: "running", progress: 8 + Math.floor(page / initial.totalPages * 72), message: `\u6B63\u5728\u83B7\u53D6\u7B2C ${page}/${initial.totalPages} \u9875\u5546\u54C1\u6570\u636E` });
  }
  await guard();
  return completeRankRows(collection.pages, collection.total, initial.totalPages);
}
async function withRankTask(tabId, snapshot, external, run) {
  if (active3.has(tabId)) throw Error("\u5546\u54C1\u6570\u636E\u6B63\u5728\u83B7\u53D6\uFF0C\u8BF7\u7B49\u5F85\u5F53\u524D\u4EFB\u52A1\u5B8C\u6210");
  const controller = new AbortController();
  const signal = external ? AbortSignal.any([external, controller.signal]) : controller.signal;
  const task = { controller, scope: rankScope(snapshot), documentId: snapshot.identity.documentId };
  active3.set(tabId, task);
  try {
    return await run(signal);
  } finally {
    if (active3.get(tabId) === task) active3.delete(tabId);
  }
}
function parseObservedRank(value, params) {
  const q = create1688MarketRankQuery();
  return q.normalize(value, q.parameters(params));
}

// packages/tx/1688-sycm/market-product-rank/export.ts
var import_plugins10 = require("@dabi/plugins");
var RANK_CSV = "1688.market-product-rank.csv";
var RANK_IMAGES = "1688.market-product-rank.images";
var RANK_CANCEL = "1688.market-product-rank.cancel";
var rankColumns = [
  { key: "rank", header: "\u6392\u540D", format: "integer" },
  { key: "productId", header: "\u5546\u54C1ID", format: "text" },
  { key: "productName", header: "\u5546\u54C1\u540D\u79F0" },
  { key: "price", header: "\u6279\u53D1\u4EF7\uFF08\u5143\uFF09", format: "text" },
  { key: "shopName", header: "\u6240\u5C5E\u5E97\u94FA" },
  { key: "payOrdAmtIndex", header: "\u4EA4\u6613\u6307\u6570", format: "integer" },
  { key: "ipvUvIndex", header: "\u6D41\u91CF\u6307\u6570", format: "integer" },
  { key: "seUvIndex", header: "\u641C\u7D22\u6307\u6570", format: "integer" },
  { key: "seSpvChangeRate", header: "\u641C\u7D22\u589E\u957F\u5E45\u5EA6", format: "text" },
  { key: "activeInquiryUserIndex", header: "\u6709\u6548\u8BE2\u76D8\u7528\u6237\u6307\u6570", format: "integer" },
  { key: "productUrl", header: "\u5546\u54C1\u94FE\u63A5", format: "text" },
  { key: "shopUrl", header: "\u5E97\u94FA\u94FE\u63A5", format: "text" },
  { key: "imageUrl", header: "\u5546\u54C1\u56FE\u7247", format: "text" }
];
function rankReportRows(rows) {
  return rows.map((r) => ({ ...r, seSpvChangeRate: r.seSpvChangeRate === null ? "" : `${(r.seSpvChangeRate * 100).toFixed(2)}%` }));
}
var segment6 = (s) => s.replace(/[\\/:*?"<>|\x00-\x1f]/g, "").replace(/[.\s]+$/g, "").slice(0, 100) || "\u5546\u54C1\u6392\u884C";
function output(snapshot) {
  const p = snapshot.params;
  const names = [snapshot.categoryName, rankLabels[p.tabFlag], flagLabels[p.flag], deviceLabels[p.device], p.addressName, p.dateRange.replace("|", "\u81F3")];
  return {
    path: `1688/\u751F\u610F\u53C2\u8C0B/\u5E02\u573A/\u5546\u54C1\u6392\u884C/${segment6(snapshot.identity.companyName)}/${segment6(snapshot.categoryName)}-${p.cateId}`,
    name: names.map(segment6).join("_")
  };
}
var runRankExport = async (context) => {
  const runId = `1688-market-product-rank-${Date.now()}`;
  if (context.capability === RANK_CANCEL) {
    cancelRank(context.tabId);
    return { status: "done", runId, message: "\u5DF2\u505C\u6B62\u83B7\u53D6\u5546\u54C1\u6570\u636E" };
  }
  if (![RANK_CSV, RANK_IMAGES].includes(context.capability) || !match1688MarketRank(context.url)) return { status: "error", runId, errorCode: "RANK_PAGE_REQUIRED", message: "\u8BF7\u8FDB\u51651688\u751F\u610F\u53C2\u8C0B\u5546\u54C1\u6392\u884C\u9875\u9762" };
  (0, import_plugins10.updateActionStatus)({ phase: "running", progress: 8, message: "\u6B63\u5728\u83B7\u53D6\u5546\u54C1\u6570\u636E" });
  try {
    const snapshot = await readRankSnapshot();
    const expected = context.payload?.scope;
    if (!snapshot || !expected || rankScope(snapshot) !== expected) throw Error("\u5F53\u524D\u699C\u5355\u6761\u4EF6\u5DF2\u53D8\u5316\u6216\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9\u5546\u54C1\u6570\u636E\u540E\u91CD\u8BD5");
    return await withRankTask(context.tabId, snapshot, context.signal, async (signal) => {
      const rows = await collectRank(context.tabId, snapshot, signal);
      if (!rows.length) throw Error("\u5F53\u524D\u6761\u4EF6\u4E0B\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u5546\u54C1");
      const { path, name } = output(snapshot);
      const images = context.capability === RANK_IMAGES;
      const displayed = rankReportRows(rows);
      signal.throwIfAborted();
      await (0, import_plugins10.evalPage)(rankGuardExpression(snapshot));
      (0, import_plugins10.updateActionStatus)({ phase: "running", progress: 88, message: images ? "\u6B63\u5728\u751F\u6210\u542B\u56FE\u7247\u7684\u5546\u54C1\u8868\u683C" : "\u6B63\u5728\u751F\u6210\u5546\u54C1\u8868\u683C" });
      const saved = images ? await (0, import_plugins10.saveXLSX)({
        path,
        emptyText: "",
        workbooks: [{ fileName: `${name}_\u5546\u54C1\u6570\u636E_\u542B\u56FE\u7247.xlsx`, sheets: [{
          name: "\u5546\u54C1\u6570\u636E",
          freezeHeader: true,
          columns: rankColumns.map((c) => ({
            ...c,
            width: c.key === "imageUrl" ? 14 : c.key === "productName" ? 48 : /Url$/.test(c.key) ? 42 : 20,
            ...c.format === "integer" ? { numFmt: "#,##0" } : {}
          })),
          rows: displayed.map((row) => ({ ...row, imageUrl: "" })),
          images: rows.flatMap((r, i) => r.imageUrl ? [{ url: r.imageUrl, referer: "https://sycm.1688.com/", col: 12, row: i + 1, width: 72, height: 72 }] : []),
          rowHeights: Object.fromEntries(rows.map((_, i) => [i + 2, 58]))
        }] }]
      }) : await (0, import_plugins10.saveCSV)({ path, signal, tables: [{ fileName: `${name}_\u5546\u54C1\u6570\u636E.csv`, columns: rankColumns, rows: displayed }] });
      signal.throwIfAborted();
      await (0, import_plugins10.evalPage)(rankGuardExpression(snapshot));
      if (!saved.ok || saved.saved.length !== 1) throw Error("\u5546\u54C1\u6587\u4EF6\u672A\u80FD\u4FDD\u5B58\uFF0C\u8BF7\u91CD\u8BD5");
      return {
        status: "done",
        runId,
        name: images ? "\u5546\u54C1\u6570\u636E\xB7\u542B\u56FE\u7247" : "\u5546\u54C1\u6570\u636E",
        progress: 100,
        count: rows.length,
        outputFiles: saved.saved.map((f) => f.path),
        fileIds: saved.saved.map((f) => f.fileId),
        dataDir: saved.dataDir,
        message: `\u5DF2\u4FDD\u5B58${rows.length}\u6761\u5546\u54C1\u6570\u636E`
      };
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const cancelled = error instanceof Error && (error.name === "AbortError" || /aborted/i.test(message));
    import_plugins10.logger.warn("1688 market product rank export failed", {
      diagnostic: message,
      ...error instanceof RankCollectionError ? { errorCode: error.code, collection: error.diagnostic } : {}
    });
    const business = error instanceof RankCollectionError || /^(?:当前|请|榜单|商品排行|商品数据|商品价格|商品归属|商品文件|未获取到完整|未能读取商品|暂时未能获取)/u.test(message);
    return {
      status: "error",
      runId,
      errorCode: cancelled ? "ACTION_CANCELLED" : error instanceof RankCollectionError ? error.code : "1688_RANK_EXPORT_FAILED",
      message: cancelled ? "\u5DF2\u505C\u6B62\u83B7\u53D6\u5546\u54C1\u6570\u636E" : business ? message : "\u672A\u80FD\u5B8C\u6210\u5546\u54C1\u6570\u636E\u4E0B\u8F7D\uFF0C\u8BF7\u786E\u8BA4\u699C\u5355\u53EF\u4EE5\u6B63\u5E38\u67E5\u770B\u540E\u91CD\u8BD5"
    };
  }
};

// packages/tx/1688-sycm/market-product-rank/index.ts
function rankView(snapshot, url) {
  const p = snapshot.params, scope = rankScope(snapshot);
  const condition = `${snapshot.categoryName} \xB7 ${rankLabels[p.tabFlag]} \xB7 ${flagLabels[p.flag]} \xB7 ${deviceLabels[p.device]} \xB7 ${p.addressName}`;
  const resources2 = [false, true].map((images) => {
    const label = images ? "\u5546\u54C1\u6570\u636E\xB7\u542B\u56FE\u7247" : "\u5546\u54C1\u6570\u636E";
    const id = images ? "1688-market-product-rank:images" : "1688-market-product-rank:csv";
    const action = {
      id: images ? "download-rank-images" : "download-rank",
      type: "export",
      label: "\u4E0B\u8F7D",
      capability: images ? RANK_IMAGES : RANK_CSV,
      defaultState: "ready",
      payload: { scope },
      metadata: {
        initialProgress: 8,
        cacheResourceKind: images ? "1688-market-product-rank.xlsx" : "1688-market-product-rank.csv",
        cacheSourceIdentity: scope,
        cacheLabel: label,
        doneLabel: "\u9884\u89C8",
        doneTooltip: "\u5546\u54C1\u6587\u4EF6\u5DF2\u4FDD\u5B58\uFF0C\u70B9\u51FB\u9884\u89C8",
        runningLabel: "\u4E0B\u8F7D\u4E2D",
        runningMessage: "\u6B63\u5728\u83B7\u53D6\u5546\u54C1\u6570\u636E",
        errorLabel: "\u91CD\u8BD5",
        interactionNotice: true,
        cancelCapability: RANK_CANCEL,
        cancelActionId: "cancel-rank",
        silentCancelErrorCodes: "ACTION_CANCELLED"
      }
    };
    return {
      id,
      title: label,
      type: "data-table",
      referenceToken: `@${label}`,
      previewable: true,
      actions: [action],
      metadata: { cardActionId: action.id, doneAction: "preview" }
    };
  });
  return { data: snapshot, viewModel: {
    schemaVersion: 1,
    site: "1688",
    platform: "1688",
    module: "alibaba1688.market-product-rank",
    pageType: "search",
    identity: { key: `1688-market-product-rank:${scope}`, stableKey: `1688-market-product-rank:${scope}`, displayKey: condition, sourceUrl: url, entityType: "search" },
    scope: { entityKey: snapshot.identity.homepageUrl, datasetKey: scope, cacheKey: scope },
    refreshPolicy: { entityChange: "preserve-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh", contentChange: "refresh" },
    interaction: { composerEnabled: true },
    resources: resources2,
    card: {
      title: "\u5546\u54C1\u6392\u884C",
      sections: [{ id: "1688-rank-resources", kind: "resources", title: "\u8D44\u6E90/\u6570\u636E", resourceIds: resources2.map((r) => r.id) }]
    },
    references: resources2.map((r) => ({ token: r.referenceToken, label: r.title, resourceId: r.id })),
    suggestions: [{
      id: "1688-market-rank-analysis",
      label: "\u5206\u6790\u5546\u54C1\u673A\u4F1A",
      prompt: "\u8BF7\u6839\u636E\u5F53\u524D\u699C\u5355\u5206\u6790\u5546\u54C1\u673A\u4F1A\uFF0C\u6BD4\u8F83\u4EA4\u6613\u3001\u6D41\u91CF\u3001\u641C\u7D22\u589E\u957F\u548C\u6709\u6548\u8BE2\u76D8\u6307\u6570\uFF0C\u6307\u51FA\u503C\u5F97\u5173\u6CE8\u7684\u5546\u54C1\u4E0E\u9700\u8981\u6838\u5B9E\u7684\u4E8B\u9879\u3002 @\u5546\u54C1\u6570\u636E",
      requiredResources: [{ resourceId: resources2[0].id }]
    }],
    message: [
      "\u5DF2\u7ECF\u8BFB\u53D6\u5F53\u524D1688\u5546\u54C1\u6392\u884C \u{1F447}",
      `\u5F53\u524D\u9875\u9762\u8BC6\u522B\u5230 ${resources2.length} \u4EFD\u53EF\u5BFC\u51FA\u7684\u5546\u54C1\u6570\u636E`,
      "\u5728\u5BF9\u8BDD\u4E2D\u8F93\u5165 **@** \u53EF\u4EE5\u5F15\u7528\u5F53\u524D\u6570\u636E\uFF0C\u6BD4\u5982 **@\u5546\u54C1\u6570\u636E**"
    ].join("\n")
  } };
}
async function extract6(context) {
  try {
    const snapshot = await readRankSnapshot((expression) => context.eval(expression));
    if (!snapshot) return null;
    observeRankSnapshot(context.tabId, snapshot);
    return rankView(snapshot, context.url);
  } catch (error) {
    cancelRank(context.tabId);
    import_plugins11.logger.warn("1688 market rank page unavailable", { diagnostic: error instanceof Error ? error.message : String(error) });
    return null;
  }
}
var alibaba1688MarketRankPage = {
  id: "builtin:1688-market-product-rank",
  match: ({ url }) => match1688MarketRank(url),
  extract: extract6,
  actions: { [RANK_CSV]: runRankExport, [RANK_IMAGES]: runRankExport, [RANK_CANCEL]: runRankExport },
  observations: () => [
    { id: "1688-market-rank-poll", mode: "poll", intervalMs: 1500, runImmediately: true },
    {
      id: "1688-market-rank-response",
      mode: "network-response",
      lifecycle: "page",
      captureBody: true,
      request: { urlRegex: "^https://sycm\\.1688\\.com/ms/compete/slrRank/getItm(?:Spec)?Rank\\.json(?:\\?|$)", method: "GET" }
    }
  ],
  async observe(context) {
    if (context.event.mode === "network-response") {
      const event = context.event;
      if (event.response?.status === 200 && event.bodyText) {
        try {
          const u = new URL(event.request.url);
          const params = Object.fromEntries(u.searchParams);
          delete params._;
          const query = create1688MarketRankQuery().parameters(params);
          if (u.pathname !== (query.flag === "all" ? "/ms/compete/slrRank/getItmRank.json" : "/ms/compete/slrRank/getItmSpecRank.json")) return null;
          const result = parseObservedRank(JSON.parse(event.base64Encoded ? Buffer.from(event.bodyText, "base64").toString("utf8") : event.bodyText), query);
          const snapshot = await readRankSnapshot((expression) => context.eval(expression));
          if (snapshot) rememberRankResponse(context.tabId, snapshot, result);
        } catch {
        }
      }
    }
    return extract6(context);
  }
};

// packages/tx/1688-sycm/market-product-rank/mcp.ts
var rankSceneUrl = "https://sycm.1688.com/ms/rival/productRank";
var rankScene = {
  url: rankSceneUrl,
  loginUrl: rankSceneUrl,
  loginExpression: `(() => /punish|captcha|rgv587/i.test(location.pathname) ? 'risk' : /login.(?:1688|taobao).com$/.test(location.hostname))()`,
  async prepare(context) {
    const current = await context.evaluate(`(async () => {
      const end = Date.now() + ${Math.min(2e4, Math.max(0, context.timeoutMs - 1e3))};
      do {
        ${rankAccessSource};
        const current = ${rankPageReaderSource}.session();
        if (current) return current;
        if (Date.now() >= end) break;
        await new Promise(r => setTimeout(r, 250));
      } while (true);
      throw new Error('\u8BF7\u7B49\u5F851688\u751F\u610F\u53C2\u8C0B\u5546\u54C1\u6392\u884C\u52A0\u8F7D\u5B8C\u6210\u540E\u91CD\u8BD5');
    })()`);
    context.signal.throwIfAborted();
    if (!current || typeof current !== "object") throw Error("\u672A\u80FD\u786E\u8BA4\u5F53\u524D1688\u5E97\u94FA");
    return { guardExpression: `(() => {
      ${rankAccessSource};
      const expected = ${JSON.stringify(current)};
      const value = ${rankPageReaderSource}.session();
      if (!value || value.companyName !== expected.companyName || value.homepageUrl !== expected.homepageUrl
        || value.documentId !== expected.documentId) throw new Error('\u5F53\u524D\u5E97\u94FA\u6216\u9875\u9762\u5DF2\u53D8\u5316\uFF0C\u5DF2\u505C\u6B62\u83B7\u53D6');
      return true;
    })()` };
  }
};
var rankMcpQuery = {
  scene: "1688-market-product-rank",
  description: "1688\u751F\u610F\u53C2\u8C0B\u5E02\u573A\u5546\u54C1\u6392\u884C\uFF0C\u6309\u660E\u786E\u65E5\u671F\u3001\u7C7B\u76EE\u3001\u699C\u5355\u3001\u5546\u54C1\u8303\u56F4\u548C\u7EC8\u7AEF\u8FD4\u56DE\u4E00\u9875\uFF0C\u6BCF\u987510\u6761\u3002\u5B8C\u6574\u699C\u5355\u7531\u8C03\u7528\u65B9\u4E32\u884C\u53D6\u5B8C\uFF0C\u9875\u95F4\u968F\u673A\u7B49\u5F853\u20135\u79D2\u3002\u6307\u6570\u4E0D\u7B49\u4E8E\u5B9E\u9645\u91D1\u989D\u6216\u4EBA\u6570\u3002",
  args: {
    dateRange: "\u5FC5\u586B\uFF0C\u8D77\u6B62\u65E5\u671F YYYY-MM-DD|YYYY-MM-DD\u3002",
    dateType: "\u5FC5\u586B recent7 \u6216 recent30\uFF0C\u4E0E\u65E5\u671F\u8303\u56F4\u4E00\u81F4\u3002",
    cateId: "\u5FC5\u586B\uFF0C1688\u7C7B\u76EEID\u5B57\u7B26\u4E32\u3002",
    cateLevel: "\u5FC5\u586B\uFF0C\u7C7B\u76EE\u5C42\u7EA71\u30012\u62163\u3002",
    tabFlag: "\u699C\u5355\uFF0C\u9ED8\u8BA4 payOrdAmtIndex \u70ED\u9500\uFF1BipvUvIndex \u70ED\u8BBF\u3001seUvIndex \u70ED\u641C\u3001seSpvChangeRate \u98D9\u5347\u3001activeInquiryUserIndex \u8BE2\u76D8\u3002",
    flag: "\u5546\u54C1\u8303\u56F4\uFF0C\u9ED8\u8BA4all\u5168\u90E8\u5546\u54C1\uFF1Bspl\u91D1\u51A0\u54C1\uFF0Cpotential\u6F5C\u529B\u54C1\u3002",
    device: "\u7EC8\u7AEF\uFF0C\u9ED8\u8BA40\u5168\u90E8\uFF1B1 PC\uFF1B2\u65E0\u7EBF\u3002",
    page: "\u9875\u7801\uFF0C\u4ECE1\u5F00\u59CB\uFF0C\u9ED8\u8BA41\u3002\u6BCF\u9875\u56FA\u5B9A10\u6761\u3002",
    addressLevel: "\u5730\u533A\u5C42\u7EA7\uFF0C\u9ED8\u8BA40\u5168\u56FD\u3002",
    addressName: "\u5730\u533A\u540D\u79F0\uFF0C\u9ED8\u8BA4\u5168\u56FD\u3002",
    buyerIdentity: "\u53EF\u9009\uFF0C\u4E0E1688\u9875\u9762\u5DF2\u786E\u8BA4\u7684\u4E70\u5BB6\u7B5B\u9009\u503C\u4E00\u81F4\uFF0C\u4E0D\u6307\u5B9A\u5219\u4E0D\u4F20\u3002"
  },
  buildExpression(args) {
    const allowed = ["dateRange", "dateType", "cateId", "cateLevel", "tabFlag", "flag", "device", "page", "addressLevel", "addressName", "buyerIdentity"];
    if (Object.keys(args).some((k) => !allowed.includes(k))) throw Error("\u8BF7\u4F7F\u75281688\u5546\u54C1\u6392\u884C\u652F\u6301\u7684\u53C2\u6570");
    const tabFlag = args.tabFlag ?? "payOrdAmtIndex";
    const input = create1688MarketRankQuery().parameters({
      ...args,
      tabFlag,
      flag: args.flag ?? "all",
      device: args.device ?? "0",
      page: args.page ?? 1,
      pageSize: 10,
      order: "desc",
      orderBy: tabFlag,
      addressLevel: args.addressLevel ?? "0",
      addressName: args.addressName ?? "\u5168\u56FD",
      indexCode: "payOrdAmtIndex,ipvUvIndex,seUvIndex,seSpvChangeRate,activeInquiryUserIndex"
    });
    return `(async () => { ${rankAccessSource}; return ${marketRankQuerySource}.query(${JSON.stringify(input)}); })()`;
  }
};

// packages/tx/1688-sycm/manifest.ts
var alibaba1688SycmPlatformManifest = {
  schemaVersion: 1,
  packageId: "1688-sycm",
  displayName: "1688\u751F\u610F\u53C2\u8C0B",
  version: "0.0.1",
  clientVersion: { stable: "3.0.24", preview: "3.0.22" },
  platform: "1688",
  sites: ["1688"],
  // Module and resource identifiers predate the package split and remain stable.
  pages: [
    { id: "builtin:1688-market-industry-groups", path: "market-industry-groups", type: "search", docs: "docs/tx/1688-sycm/market-industry-groups.md" },
    { id: "builtin:1688-market-search-query", path: "market-search-query", type: "search", docs: "docs/tx/1688-sycm/market-search-query.md" },
    { id: "builtin:1688-market-search-rank", path: "market-search-rank", type: "search", docs: "docs/tx/1688-sycm/market-search-rank.md" },
    { id: "builtin:1688-market-shop-rank", path: "market-shop-rank", type: "search", docs: "docs/tx/1688-sycm/market-shop-rank.md" },
    { id: "builtin:1688-market-industry", path: "market-industry", type: "search", docs: "docs/tx/1688-sycm/market-industry.md" },
    { id: "builtin:1688-market-product-rank", path: "market-product-rank", type: "search", docs: "docs/tx/1688-sycm/market-product-rank.md" }
  ]
};

// packages/tx/1688-sycm/navigation.ts
function resolveAlibaba1688SycmNavigation(previousUrl, url) {
  for (const match of [matchGroups, matchSearchQuery, matchSearchRank, matchShopRank, matchIndustry, match1688MarketRank]) {
    if (match(url)) return { openable: true, action: match(previousUrl) ? "update" : "reload" };
  }
  return { openable: false };
}

// packages/tx/1688-sycm/index.ts
var alibaba1688SycmPlatformPackage = {
  manifest: alibaba1688SycmPlatformManifest,
  dataQueries: { "1688-market-product-rank": rankMcpQuery, "1688-market-shop-rank": shopRankMcpQuery },
  dataQueryScenes: { "1688-market-product-rank": rankScene, "1688-market-shop-rank": shopRankScene },
  pages: [
    alibaba1688IndustryGroupsPage,
    alibaba1688SearchQueryPage,
    alibaba1688SearchRankPage,
    alibaba1688ShopRankPage,
    alibaba1688IndustryPage,
    alibaba1688MarketRankPage
  ],
  canOpenSidePanel(context) {
    return { openable: this.pages.some((page) => page.match({ ...context, tabId: null })) };
  },
  resolveSidePanelNavigation({ previousUrl, url }) {
    return resolveAlibaba1688SycmNavigation(previousUrl, url);
  }
};
var sycm_default = alibaba1688SycmPlatformPackage;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  alibaba1688SycmPlatformPackage
});
