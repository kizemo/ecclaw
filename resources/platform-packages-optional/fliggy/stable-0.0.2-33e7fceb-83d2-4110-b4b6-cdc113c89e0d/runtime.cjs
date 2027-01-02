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

// packages/tx/fliggy/index.ts
var fliggy_exports = {};
__export(fliggy_exports, {
  default: () => fliggy_default
});
module.exports = __toCommonJS(fliggy_exports);

// packages/tx/fliggy/manifest.ts
var fliggyPlatformManifest = {
  schemaVersion: 1,
  packageId: "fliggy",
  displayName: "\u98DE\u732A",
  version: "0.0.2",
  clientVersion: { stable: "3.0.27", preview: "3.0.26" },
  platform: "taobao-family",
  sites: ["fliggy"],
  pages: [{ id: "builtin:fliggy-shop", path: "shop", type: "shop", docs: "docs/tx/fliggy/README.md" }]
};

// packages/tx/fliggy/shop/index.ts
var import_plugins = require("@dabi/plugins");

// packages/tx/fliggy/shop/probe.ts
function readShopPage(renderPrices) {
  const clean = (value) => (value ?? "").replace(/\s+/g, " ").trim();
  if (document.readyState === "loading") return null;
  const url = new URL(location.href);
  const shopConfig = window.shop_config;
  const shopId = String(shopConfig?.shopId ?? "");
  const rawName = typeof shopConfig?.user_nick === "string" ? clean(shopConfig.user_nick) : "";
  let shopName = rawName;
  if (/%[0-9a-f]{2}/i.test(rawName)) {
    try {
      shopName = clean(decodeURIComponent(rawName));
    } catch {
      shopName = "";
    }
  }
  const root = document.querySelector(".J_TItems");
  const pager = root?.querySelector(":scope > .pagination");
  const pageControl = root?.parentElement?.querySelector('input[name="pageNo"]');
  const page = Number(pageControl?.defaultValue);
  if (!root || !pager || !/^\d+$/.test(shopId) || !Number.isSafeInteger(page) || page < 1) return null;
  const sort = clean(root.parentElement?.querySelector(".fSort-cur")?.textContent);
  const activePage = pager.querySelector(".page-cur");
  if (activePage && clean(activePage.textContent) !== String(page)) return null;
  const normalizeConditions = (target) => {
    target.searchParams.delete("spm");
    target.searchParams.delete("pageNo");
    if (target.pathname === "/search.htm" && target.searchParams.get("tsearch") === "y") {
      target.searchParams.delete("tsearch");
    }
    target.searchParams.sort();
  };
  normalizeConditions(url);
  const paginationTarget = (link, target) => {
    if (!link?.hasAttribute("href")) return null;
    const destination = new URL(link.href);
    const href = destination.href;
    const number = destination.searchParams.get("pageNo")?.trim();
    normalizeConditions(destination);
    return number === String(target) && destination.origin === url.origin && destination.pathname === url.pathname && destination.search === url.search ? href : null;
  };
  const links = Array.from(pager.querySelectorAll("a"));
  const first = links.find((link) => link.classList.contains("J_SearchAsync") && clean(link.textContent) === "1");
  const next = links.find((link) => clean(link.textContent) === "\u4E0B\u4E00\u9875");
  const nextUrl = paginationTarget(next, page + 1);
  const isLastPage = !!next?.classList.contains("disable") && !next.hasAttribute("href");
  const readPrice = (host) => {
    if (!host || !host.getClientRects().length) return {};
    const text = clean(host.textContent);
    if (/^\d{1,8}(?:\.\d{1,2})?$/.test(text)) return { price: Number(text) };
    if (!renderPrices || !text || text.length > 16) return {};
    const style = getComputedStyle(host);
    const font = `${style.fontStyle} ${style.fontWeight} 48px ${style.fontFamily}`;
    if (!document.fonts.check(font, text)) return {};
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return {};
    ctx.font = font;
    canvas.width = Math.ceil(ctx.measureText(text).width) + 24;
    canvas.height = 74;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = font;
    ctx.fillStyle = "#000";
    ctx.fillText(text, 12, 55);
    return { priceImage: canvas.toDataURL("image/png") };
  };
  const products = [];
  const seen = /* @__PURE__ */ new Set();
  for (const group of Array.from(root.children)) {
    if (group === pager) break;
    for (const card of Array.from(group.querySelectorAll(":scope > dl.item[data-id]"))) {
      const id = card.dataset.id ?? "";
      const anchor = card.querySelector("a.item-name[href]");
      if (!anchor || !/^\d+$/.test(id) || seen.has(id) || !card.getClientRects().length) continue;
      const link = new URL(anchor.href);
      const title2 = clean(anchor.textContent);
      if (!title2 || !["https:", "http:"].includes(link.protocol) || link.pathname !== "/item.htm" || !["detail.tmall.com", "item.taobao.com", "detail.tmall.hk"].includes(link.hostname) || link.searchParams.get("id") !== id) continue;
      const sales = clean(card.innerText).match(/总销量[：:]\s*([\d,]+\+?)/)?.[1] ?? "";
      products.push({
        id,
        title: title2,
        sales,
        link: `https://${link.hostname}/item.htm?id=${id}`,
        ...readPrice(card.querySelector(".c-price"))
      });
      seen.add(id);
    }
  }
  return {
    origin: url.origin,
    path: url.pathname,
    query: url.search,
    sort,
    shopId,
    shopName,
    page,
    firstUrl: paginationTarget(first, 1),
    nextUrl,
    isLastPage,
    products
  };
}
function shopProbe(renderPrices = false) {
  return `(${readShopPage.toString()})(${renderPrices})`;
}

// packages/tx/fliggy/shop/index.ts
var capability = "fliggy.shop.exportProducts";
var cancelCapability = "fliggy.shop.cancelProducts";
var resourceId = "fliggy-shop:products";
var actionId = "export-products";
var title = "\u5546\u54C1\u6E05\u5355";
function shopUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && /^[\w-]+\.fliggy\.com$/.test(url.hostname) && /^\/(?:category(?:-\d+)?|search)\.htm$/.test(url.pathname) ? url : null;
  } catch {
    return null;
  }
}
function datasetKey(shop) {
  return JSON.stringify([shop.origin, shop.path, shop.shopId, shop.query, shop.sort]);
}
function selection(shop) {
  return JSON.stringify([datasetKey(shop), shop.page, shop.products.map((item) => item.id)]);
}
async function priceFor(item, recognized) {
  if (item.price !== void 0 || !item.priceImage) return item.price;
  if (!recognized.has(item.priceImage)) {
    const result = await (0, import_plugins.recognizeText)({ data: item.priceImage, mimeType: "image/png", whitelist: "0123456789." });
    const value = result.text.replace(/\s/g, "");
    recognized.set(item.priceImage, result.confidence >= 70 && /^\d{1,8}\.\d{2}$/.test(value) ? Number(value) : void 0);
  }
  return recognized.get(item.priceImage);
}
var activeTabs = /* @__PURE__ */ new Map();
function sleep(ms, signal) {
  if (signal?.aborted) return Promise.reject(signal.reason);
  return new Promise((resolve, reject) => {
    const cancel = () => {
      clearTimeout(timer);
      reject(signal?.reason);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", cancel);
      resolve();
    }, ms);
    signal?.addEventListener("abort", cancel, { once: true });
  });
}
async function readPage(renderPrices = false) {
  return await (0, import_plugins.evalPage)(shopProbe(renderPrices));
}
var pagerSelector = ".J_TItems > .pagination a.J_SearchAsync[href]";
async function turnPage(previous, pageNumber, signal) {
  signal.throwIfAborted();
  const current = await readPage();
  if (!current || selection(current) !== selection(previous)) throw new Error("FLIGGY_SHOP_SCOPE_CHANGED");
  const first = pageNumber === 1;
  if (!(first ? current.firstUrl : current.nextUrl)) throw new Error("FLIGGY_SHOP_PAGINATION_UNKNOWN");
  signal.throwIfAborted();
  await import_plugins.browser.click({ selector: pagerSelector, text: first ? "1" : "\u4E0B\u4E00\u9875" }, { humanize: true, timeoutMs: 12e3 });
  const deadline = Date.now() + 2e4;
  const previousIds = previous.products.map((item) => item.id).join(",");
  while (Date.now() < deadline) {
    signal.throwIfAborted();
    const next = await readPage(true).catch(() => null);
    if (next && datasetKey(next) !== datasetKey(previous)) throw new Error("FLIGGY_SHOP_SCOPE_CHANGED");
    if (next?.page === pageNumber && next.products.length && next.products.map((item) => item.id).join(",") !== previousIds) return next;
    await sleep(350, signal);
  }
  throw new Error("FLIGGY_SHOP_PAGE_NOT_READY");
}
var cancelProducts = async ({ tabId, resourceId: targetResource }) => {
  const runId = `fliggy:shop:cancel:${Date.now()}`;
  const task = tabId === null ? void 0 : activeTabs.get(tabId);
  if (targetResource !== resourceId || !task) {
    return { status: "error", runId, errorCode: "ACTION_NOT_RUNNING", message: "\u5F53\u524D\u6CA1\u6709\u53EF\u505C\u6B62\u7684\u5BFC\u51FA" };
  }
  task.controller.abort();
  await task.done;
  return { status: "done", runId, message: "\u5DF2\u505C\u6B62\u5BFC\u51FA" };
};
var exportProducts = async (context) => {
  const runId = `fliggy:shop:${Date.now()}`;
  const fail = (errorCode, message) => ({ status: "error", runId, errorCode, message });
  const payload = context.payload;
  if (!context.tabId || !shopUrl(context.url) || context.resourceId !== resourceId || context.actionId !== actionId || typeof payload?.selection !== "string") {
    return fail("FLIGGY_SHOP_TARGET", "\u8BF7\u6253\u5F00\u98DE\u732A\u5E97\u94FA\u5546\u54C1\u9875\u540E\u91CD\u65B0\u5BFC\u51FA");
  }
  const tabId = context.tabId;
  if (activeTabs.has(tabId)) return fail("FLIGGY_SHOP_BUSY", "\u5F53\u524D\u5DF2\u6709\u5546\u54C1\u6E05\u5355\u6B63\u5728\u5BFC\u51FA");
  const controller = new AbortController();
  const signal = context.signal ? AbortSignal.any([context.signal, controller.signal]) : controller.signal;
  let finish;
  const done = new Promise((resolve) => {
    finish = resolve;
  });
  activeTabs.set(tabId, { controller, done });
  let pages = 0;
  try {
    (0, import_plugins.updateActionStatus)({ phase: "running", progress: 8, message: "\u6B63\u5728\u6574\u7406\u5546\u54C1\u6E05\u5355" });
    signal.throwIfAborted();
    const initial = await readPage();
    if (!initial || selection(initial) !== payload.selection) {
      return fail("FLIGGY_SHOP_CHANGED", "\u5546\u54C1\u5217\u8868\u5DF2\u53D1\u751F\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u5BFC\u51FA");
    }
    if (!initial.products.length) return fail("FLIGGY_SHOP_EMPTY", "\u5F53\u524D\u6761\u4EF6\u4E0B\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u5546\u54C1");
    const recognized = /* @__PURE__ */ new Map();
    const rows = /* @__PURE__ */ new Map();
    let recognizeAvailable = true;
    const appendProducts = async (snapshot) => {
      for (const item of snapshot.products) {
        signal.throwIfAborted();
        const existing = rows.get(item.id);
        if (existing?.price !== void 0) continue;
        let price = item.price;
        if (price === void 0 && recognizeAvailable) {
          try {
            price = await priceFor(item, recognized);
          } catch (error) {
            recognizeAvailable = false;
            import_plugins.logger.warn("fliggy.shop.price.failed", { error: String(error) });
          }
        }
        if (existing) existing.price = price;
        else rows.set(item.id, { id: item.id, title: item.title, price, sales: item.sales, link: item.link });
      }
      pages += 1;
      (0, import_plugins.updateActionStatus)({
        phase: "running",
        progress: Math.min(85, 8 + pages * 12),
        message: `\u5DF2\u6574\u7406 ${pages} \u9875\u3001${rows.size} \u4EF6\u5546\u54C1`
      });
    };
    let page = initial.page === 1 ? await readPage(true) : await turnPage(initial, 1, signal);
    if (!page || initial.page === 1 && selection(page) !== selection(initial)) {
      throw new Error("FLIGGY_SHOP_SCOPE_CHANGED");
    }
    await appendProducts(page);
    while (!page.isLastPage) {
      if (!page.nextUrl) throw new Error("FLIGGY_SHOP_NEXT_PAGE_UNKNOWN");
      await sleep(2e3 + Math.floor(Math.random() * 1001), signal);
      page = await turnPage(page, page.page + 1, signal);
      await appendProducts(page);
    }
    const current = await readPage();
    if (!current || selection(current) !== selection(page) || !current.isLastPage) {
      throw new Error("FLIGGY_SHOP_SCOPE_CHANGED");
    }
    signal.throwIfAborted();
    (0, import_plugins.updateActionStatus)({ phase: "running", progress: 90, message: "\u6B63\u5728\u4FDD\u5B58\u5546\u54C1\u6E05\u5355" });
    const saved = await (0, import_plugins.saveCSV)({
      path: `\u98DE\u732A/\u5E97\u94FA\u5546\u54C1/${initial.shopId}`,
      tables: [{
        fileName: "\u5546\u54C1\u6E05\u5355.csv",
        columns: [
          { key: "id", header: "\u5546\u54C1 ID" },
          { key: "title", header: "\u5546\u54C1\u540D\u79F0" },
          { key: "price", header: "\u5C55\u793A\u4EF7\uFF08\u5143\uFF09", format: "number", decimals: 2 },
          { key: "sales", header: "\u603B\u9500\u91CF" },
          { key: "link", header: "\u5546\u54C1\u94FE\u63A5" }
        ],
        rows: [...rows.values()]
      }],
      signal
    });
    if (!saved.ok || saved.saved.length !== 1) return fail("FLIGGY_SHOP_SAVE_FAILED", "\u5546\u54C1\u6E05\u5355\u672A\u80FD\u4FDD\u5B58\uFF0C\u8BF7\u91CD\u8BD5");
    return {
      status: "done",
      runId,
      progress: 100,
      count: rows.size,
      outputFiles: saved.saved.map((file) => file.path),
      fileIds: saved.saved.map((file) => file.fileId),
      message: `\u5DF2\u5BFC\u51FA ${pages} \u9875\u3001${rows.size} \u4EF6\u5546\u54C1`
    };
  } catch (error) {
    if (signal.aborted) return fail("ACTION_CANCELLED", "\u5DF2\u505C\u6B62\u5BFC\u51FA");
    import_plugins.logger.error("fliggy.shop.export.failed", { error: String(error) });
    return fail("FLIGGY_SHOP_EXPORT_FAILED", pages > 0 ? `\u5DF2\u8BFB\u53D6 ${pages} \u9875\uFF0C\u4F46\u672A\u80FD\u5B8C\u6210\u5546\u54C1\u6E05\u5355\u5BFC\u51FA\uFF0C\u8BF7\u68C0\u67E5\u9875\u9762\u540E\u91CD\u8BD5` : "\u6682\u65F6\u672A\u80FD\u5BFC\u51FA\u5546\u54C1\u6E05\u5355\uFF0C\u8BF7\u68C0\u67E5\u9875\u9762\u540E\u91CD\u8BD5");
  } finally {
    activeTabs.delete(tabId);
    finish();
  }
};
var fliggyShopPage = {
  id: "builtin:fliggy-shop",
  match: (context) => shopUrl(context.url) !== null,
  actions: { [capability]: exportProducts, [cancelCapability]: cancelProducts },
  async extract(context) {
    const url = shopUrl(context.url);
    if (!url) return null;
    const extract = () => context.eval(shopProbe()).catch(() => null);
    let snapshot = await extract();
    for (const delayMs of [500, 900, 1400]) {
      if (snapshot?.products.length) break;
      await context.sleep(delayMs);
      snapshot = await extract();
    }
    const shop = snapshot;
    const key = shop ? `fliggy:shop:${shop.shopId}` : url.origin;
    const dataset = shop ? datasetKey(shop) : void 0;
    const ready = !!shop?.products.length;
    const needsPaging = !!shop && (shop.page !== 1 || !!shop.nextUrl);
    const message = ready ? [
      "\u5DF2\u7ECF\u8BFB\u53D6\u5F53\u524D\u98DE\u732A\u5E97\u94FA\u5546\u54C1\u5206\u7C7B\u9875 \u{1F447}",
      "\u5F53\u524D\u9875\u8BC6\u522B\u5230 1 \u5F20\u53EF\u5BFC\u51FA\u7684\u62A5\u8868",
      "\u5728\u5BF9\u8BDD\u4E2D\u8F93\u5165 **@** \u53EF\u4EE5\u5F15\u7528\u62A5\u8868\uFF0C\u6BD4\u5982 **@\u5546\u54C1\u6E05\u5355**"
    ].join("\n") : "\u5F53\u524D\u672A\u80FD\u8BFB\u53D6\u5546\u54C1\u6E05\u5355\uFF0C\u8BF7\u786E\u8BA4\u5E97\u94FA\u5546\u54C1\u5217\u8868\u5DF2\u52A0\u8F7D\u3002";
    const resources = ready ? [{
      id: resourceId,
      title,
      type: "data-table",
      referenceToken: "@\u5546\u54C1\u6E05\u5355",
      previewable: true,
      metadata: { cardActionId: actionId, doneAction: "preview" },
      actions: [{
        id: actionId,
        capability,
        label: "\u5BFC\u51FA\u5168\u90E8\u5546\u54C1",
        type: "export",
        defaultState: "ready",
        tooltip: "\u5BFC\u51FA\u5546\u54C1\u6E05\u5355",
        payload: { selection: selection(shop) },
        metadata: {
          initialProgress: 8,
          runningLabel: "\u5BFC\u51FA\u4E2D",
          doneLabel: "\u9884\u89C8",
          ...needsPaging ? {
            blockInteraction: true,
            cancelCapability,
            cancelActionId: "cancel",
            cancelOnDeactivate: true,
            silentCancelErrorCodes: "ACTION_CANCELLED"
          } : {},
          cacheResourceKind: "fliggy-shop-products",
          cacheSourceIdentity: "all"
        }
      }]
    }] : [];
    return {
      data: shop,
      viewModel: {
        schemaVersion: 1,
        platform: "taobao-family",
        site: "fliggy",
        module: "fliggy.shop",
        pageType: "shop",
        identity: { key, stableKey: key, entityType: "shop", entityId: shop?.shopId, sourceUrl: context.url },
        scope: { entityKey: key, datasetKey: dataset, cacheKey: dataset, pageKey: shop ? String(shop.page) : void 0 },
        refreshPolicy: { entityChange: "replace-conversation", datasetChange: "replace-resources", pageChange: "replace-resources", urlChange: "refresh" },
        interaction: { composerEnabled: ready },
        resources,
        references: ready ? [{ token: "@\u5546\u54C1\u6E05\u5355", label: title, resourceId }] : [],
        suggestions: ready ? [{
          id: "fliggy-analyze-shop-products",
          label: "\u5206\u6790\u5E97\u94FA\u5546\u54C1",
          prompt: "\u6839\u636E @\u5546\u54C1\u6E05\u5355 \u5206\u6790\u5F53\u524D\u5546\u54C1\u7684\u4EF7\u683C\u5206\u5E03\u548C\u70ED\u9500\u5546\u54C1\u3002",
          requiredResources: [{ resourceId, actionId }]
        }] : [],
        message,
        card: {
          title: shop?.shopName || "\u98DE\u732A\u5E97\u94FA\u5546\u54C1",
          sections: ready ? [{ kind: "resources", id: "products", title, resourceIds: [resourceId] }] : [{ kind: "status", id: "unavailable", title: "\u5546\u54C1\u6E05\u5355\u5C1A\u672A\u5C31\u7EEA", tone: "warning", message }]
        }
      }
    };
  }
};

// packages/tx/fliggy/index.ts
var fliggy_default = {
  manifest: fliggyPlatformManifest,
  pages: [fliggyShopPage],
  canOpenSidePanel: (context) => ({ openable: fliggyShopPage.match({ ...context, tabId: null }) }),
  resolveSidePanelNavigation({ previousUrl, url }) {
    const current = shopUrl(url);
    if (!current) return { openable: false };
    const previous = shopUrl(previousUrl);
    return { openable: true, action: previous?.origin === current.origin ? "update" : "reload" };
  }
};
