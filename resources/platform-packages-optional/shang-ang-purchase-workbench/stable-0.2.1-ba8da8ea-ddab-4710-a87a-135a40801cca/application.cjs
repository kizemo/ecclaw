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

// shang-ang/purchase-workbench/src/application.ts
var application_exports = {};
__export(application_exports, {
  methods: () => methods
});
module.exports = __toCommonJS(application_exports);

// shang-ang/purchase-workbench/core/values.mjs
var clean = (v) => String(v ?? "").trim();
var key = (v) => clean(v).normalize("NFKC").toUpperCase();
var ref = (supplier, sku) => JSON.stringify([key(supplier), key(sku)]);
function dateText(v) {
  if (v instanceof Date && Number.isFinite(v.getTime())) return v.toISOString().slice(0, 10);
  if (Number.isInteger(v) && v > 3e4 && v < 9e4)
    return new Date((v - 25569) * 864e5).toISOString().slice(0, 10);
  const m = /^(\d{4})[-./年](\d{1,2})[-./月](\d{1,2})日?$/.exec(clean(v));
  if (!m) return "";
  const iso = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).toISOString().slice(0, 10);
  return iso.split("-").map(Number).every((v2, i) => v2 === +m[i + 1]) ? iso : "";
}
function shift(day, n) {
  if (!dateText(day)) throw Error("\u8BF7\u68C0\u67E5\u4EA4\u671F\u548C\u7B7E\u8BA2\u65E5\u671F");
  const d = /* @__PURE__ */ new Date(dateText(day) + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// shang-ang/purchase-workbench/core/draft.mjs
function cents(price, count) {
  if (!clean(price)) return count === 0 ? 0 : null;
  const m = /^(\d{1,8})(?:\.(\d{1,15}))?$/.exec(clean(price));
  if (!m || !(Number(price) > 0)) throw Error("\u91C7\u8D2D\u5355\u4EF7\u5E94\u5927\u4E8E 0\uFF0C\u6574\u6570\u6700\u591A 8 \u4F4D\u3001\u5C0F\u6570\u6700\u591A 15 \u4F4D");
  const scale = 10n ** BigInt(m[2]?.length || 0);
  const amount = (BigInt(m[1] + (m[2] || "")) * BigInt(count) * 100n + scale / 2n) / scale;
  if (amount > 999999999999999n) throw Error("\u91D1\u989D\u8FC7\u5927\uFF0C\u8BF7\u6838\u5BF9\u6570\u91CF\u548C\u4EF7\u683C");
  return Number(amount);
}
function spec(row) {
  const text2 = row.description || "";
  const m = /(\d+(?:\.\d+)?(?:\s*[+,]\s*\d+(?:\.\d+)?)*)\s*(lbs?|kg|inch|inches|in|cm|mm|oz)\b/i.exec(text2);
  if (!m) return null;
  const weights = m[1].split(/[+,]/).map(Number);
  const family = key(text2.slice(0, m.index).replace(/[\s-]+$/, "")) + "/" + key(m[2]).replace(/^LBS$/, "LB") + (weights.length > 1 ? "/SET" : "");
  return { family, weight: weights.reduce((a, b) => a + b, 0), set: weights.length > 1 };
}
function sortSpecs(rows) {
  const groups = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const size = spec(row);
    const family = size?.family || row.id;
    if (!groups.has(family)) groups.set(family, []);
    groups.get(family).push({ row, weight: size?.weight || 0 });
  }
  return [...groups.values()].flatMap(
    (group) => group.sort((a, b) => a.weight - b.weight).map(({ row }) => row)
  );
}
function makeDraft(group, catalog, extras, settings) {
  const { supplier } = group;
  const number = clean(settings.number), sign = dateText(settings.sign), days = Number(settings.days);
  if (!number || number.length > 60 || /[\\/:*?"<>|\u0000-\u001f]/.test(number))
    throw Error("\u8BF7\u586B\u5199\u6709\u6548\u5408\u540C\u7F16\u53F7\uFF0C\u6700\u591A 60 \u4E2A\u5B57\u7B26");
  if (!sign || !clean(settings.sign).match(/^\d{4}-\d\d-\d\d$/)) throw Error("\u8BF7\u9009\u62E9\u7B7E\u8BA2\u65E5\u671F");
  if (!clean(settings.days) || !Number.isInteger(days) || days < 0 || days > 365)
    throw Error("\u4EA4\u671F\u63D0\u524D\u5929\u6570\u5E94\u4E3A 0 \u5230 365 \u4E4B\u95F4\u7684\u6574\u6570");
  const source = group.rows.filter((row) => !settings.skipZero || row.count > 0);
  if (!source.length) throw Error(supplier + " \u5DF2\u65E0\u53EF\u5BFC\u51FA\u7684\u4E0B\u5355\u884C");
  const positions = group.cols.map((col, i) => ({ ...col, idx: i, delivery: shift(col.date, -days) }));
  const first = positions[0]?.delivery || "";
  const template = settings.template;
  const format = "\u539F\u5408\u540C\u6A21\u677F";
  const priced = template?.priced ?? (template?.form ? !!template.form.fields.price : true);
  const notes = [];
  if (positions.some((c) => c.delivery < first)) notes.push("\u540E\u7EED\u5217\u6709\u66F4\u65E9\u4EA4\u671F\uFF0C\u8BF7\u786E\u8BA4\u539F\u8868\u5217\u5E8F");
  if (!first) notes.push("\u7F3A\u5C11\u6709\u6548\u5206\u6279\u4EA4\u671F\uFF0C\u9700\u786E\u8BA4\u4EA4\u8D27\u65E5\u671F");
  else if (first < sign) notes.push("\u9996\u6279\u4EA4\u671F\u65E9\u4E8E\u7B7E\u8BA2\u65E5\u671F\uFF0C\u8BF7\u6838\u5BF9\u6279\u6B21\u6216\u65E5\u671F");
  if (settings.skipZero && source.length < group.rows.length)
    notes.push("\u5DF2\u6392\u9664 " + (group.rows.length - source.length) + " \u6761\u96F6\u4E0B\u5355\u884C");
  const rows = source.map((row) => {
    const sku = key(row.sku), base = catalog.get(sku), id = ref(supplier, sku);
    const extra = extras.get(id) || {}, issues = [];
    if (extra.priceBarcode && row.barcode && key(extra.priceBarcode) !== key(row.barcode))
      issues.push("\u4EF7\u683C\u8868\u6761\u7801\u4E0D\u540C\uFF0C\u8BF7\u590D\u6838\u5355\u4EF7");
    if (extra.productWarning) issues.push(extra.productWarning);
    if (extra.priceWarning && !extra.price) issues.push(extra.priceWarning);
    if (!base) issues.push("\u5546\u54C1\u5E93\u672A\u5339\u914D");
    if (base?.barcode && row.barcode && key(row.barcode) !== key(base.barcode))
      issues.push("\u6761\u7801\u4E0E\u5546\u54C1\u5E93\u4E0D\u540C");
    if (base?.preferred_suppliers?.length && !base.preferred_suppliers.some((v) => key(v) === key(supplier)))
      issues.push("\u5E38\u7528\u4F9B\u5E94\u5546\u4E0D\u540C");
    const barcode = row.barcode || clean(base?.barcode);
    const description = row.description || clean(base?.description);
    if (!row.barcode) issues.push(barcode ? "\u6761\u7801\u53D6\u81EA\u5546\u54C1\u5E93" : "\u7F3A\u6761\u7801");
    if (!row.description) issues.push(description ? "\u54C1\u540D\u53D6\u81EA\u5546\u54C1\u5E93" : "\u7F3A\u54C1\u540D");
    let unit = clean(base?.unit_zh);
    if (!unit || unit === "\u4E2A") {
      if (spec({ description })?.set || /\bset\b/i.test(description)) unit = "\u5957";
      else if (/\bpair(s)?\b/i.test(description)) unit = "\u5BF9";
      else if (/\d\s*(lbs?|kg)\b/i.test(description)) unit = "\u53EA";
    }
    if (extra.unit) unit = extra.unit;
    if (!unit) issues.push("\u7F3A\u5408\u540C\u5355\u4F4D");
    if (row.count === 0) issues.push("\u96F6\u4E0B\u5355");
    if (row.count !== row.total)
      issues.push("\u4E0B\u5355\u4E0E\u6C47\u603B\u76F8\u5DEE " + (row.count > row.total ? "+" : "") + (row.count - row.total));
    if (row.note) issues.push("\u6709\u8BA2\u5355\u5907\u6CE8");
    if (row.count > 0 && !row.total) issues.push("\u7F3A\u5C11\u5206\u6279\u5B89\u6392");
    const amount = priced ? cents(extra.price, row.count) : null;
    if (priced && amount === null) issues.push("\u7F3A\u91C7\u8D2D\u4EF7");
    if (!extra.image) issues.push("\u7F3A\u4EA7\u54C1\u56FE");
    if (!extra.color) issues.push("\u7F3A\u989C\u8272\u6216\u8272\u53F7");
    if (!extra.logo) issues.push("\u7F3A LOGO \u8981\u6C42");
    if (!extra.packing) issues.push("\u7F3A\u5305\u88C5\u8981\u6C42");
    return {
      ...row,
      ...extra,
      id,
      barcode,
      unit,
      description,
      issues,
      amount,
      baseBarcode: clean(base?.barcode),
      name: clean(base?.notes_zh) || clean(base?.customs_name_zh),
      batches: positions.map((c) => row.batches[c.idx])
    };
  });
  const missing = priced ? rows.filter((r) => r.amount === null).length : 0;
  const precision = Math.max(2, ...rows.map((r) => clean(r.price).split(".")[1]?.length || 0));
  const scale = 10n ** BigInt(precision);
  const exact = rows.reduce((v, r) => {
    const [int, frac = ""] = (clean(r.price) || "0").split(".");
    const product = BigInt(int + frac.padEnd(precision, "0")) * BigInt(r.count);
    r.rawAmount = r.amount == null ? null : Number(product) / Number(scale);
    return v + product;
  }, 0n);
  const total = !priced || missing ? null : Number((exact * 100n + scale / 2n) / scale);
  if (total > 999999999999999) throw Error("\u5408\u540C\u91D1\u989D\u8D85\u51FA\u53EF\u7CBE\u786E\u663E\u793A\u8303\u56F4");
  return {
    supplier,
    number,
    sign,
    days,
    first,
    cols: positions,
    rows: sortSpecs(rows),
    rawTotal: !priced || missing ? null : Number(exact) / Number(scale),
    pricedRows: priced ? rows.filter((r) => r.count > 0 && r.amount !== null).length : 0,
    template,
    format,
    notes,
    missing,
    total,
    differences: rows.filter((r) => r.count !== r.total).length
  };
}

// shang-ang/purchase-workbench/src/manifest.ts
var manifest = {
  schemaVersion: 1,
  packageId: "shang-ang-purchase-workbench",
  displayName: "\u4E0A\u6602\u91C7\u8D2D\u5408\u540C\u5DE5\u4F5C\u53F0",
  version: "0.2.1",
  platform: "shang-ang",
  sites: [],
  pages: []
};

// shang-ang/purchase-workbench/src/runtime.mjs
var quantity = (n) => Number.isSafeInteger(n) && n >= 0;
var text = (value) => typeof value === "string" && !!clean(value);
function check(valid, message) {
  if (!valid) throw Object.assign(new Error(message), { code: "INVALID_ORDER" });
}
function processRequest(input, context, compute) {
  context.assertActive();
  check(input?.schema === 1, "\u8BF7\u66F4\u65B0\u91C7\u8D2D\u5408\u540C\u6280\u80FD\u548C\u63D2\u4EF6");
  const result = compute();
  context.assertActive();
  return { ok: true, schema: 1, version: manifest.version, ...result };
}
async function inspectOrder(input, context) {
  return processRequest(input, context, () => {
    check(Array.isArray(input.groups) && input.groups.length, "\u7F3A\u5C11\u4F9B\u5E94\u5546\u5206\u8868");
    const names = /* @__PURE__ */ new Set();
    const suppliers = input.groups.map(({ supplier, counts, pi }) => {
      check(text(supplier) && !names.has(key(supplier)), "\u4F9B\u5E94\u5546\u540D\u79F0\u65E0\u6548\u6216\u91CD\u590D");
      names.add(key(supplier));
      check(quantity(pi) && pi && Array.isArray(counts) && counts.length, "\u7F3A\u5C11 PI \u6216\u8BA2\u5355\u660E\u7EC6");
      let different = 0, zero = 0;
      for (const [count, total] of counts) {
        check(quantity(count) && quantity(total), "\u8BF7\u68C0\u67E5\u4E0B\u5355\u91CF\u4E0E\u6C47\u603B\u91CF");
        if (count !== total) different++;
        if (count === 0) zero++;
      }
      return { supplier, rows: counts.length, pi, different, zero };
    });
    return { suppliers };
  });
}
async function planContract(input, context) {
  return processRequest(input, context, () => {
    const { supplier, cols, lines, settings } = input;
    check(settings?.template?.supplier === supplier, "\u8BF7\u63D0\u4F9B\u8BE5\u4F9B\u5E94\u5546\u7684\u5408\u540C\u6A21\u677F");
    check(text(supplier) && Array.isArray(lines) && lines.length && settings, "\u7F3A\u5C11\u4F9B\u5E94\u5546\u3001\u660E\u7EC6\u6216\u5236\u5355\u53C2\u6570");
    check(
      Array.isArray(cols) && cols.length && cols.every((c) => text(c.pi) && text(c.date) && c.date === dateText(c.date)),
      "\u8BF7\u6838\u5BF9 PI \u53CA\u539F\u4EA4\u671F"
    );
    const catalog = /* @__PURE__ */ new Map(), extras = /* @__PURE__ */ new Map();
    const rows = lines.map(({ row, base, extra }) => {
      const id = ref(supplier, row?.sku);
      check(text(row?.sku) && !extras.has(id), "\u8BF7\u6838\u5BF9\u91CD\u590D\u6216\u7F3A\u5C11\u7684 SKU");
      check(
        quantity(row.count) && quantity(row.total) && Array.isArray(row.batches) && row.batches.length === cols.length && row.batches.every(quantity) && row.batches.reduce((a, b) => a + b, 0) === row.total,
        "\u8BF7\u6838\u5BF9\u4E0B\u5355\u91CF\u3001\u6C47\u603B\u91CF\u548C\u5206\u6279\u6570\u91CF"
      );
      if (base) catalog.set(key(row.sku), base);
      extras.set(id, extra);
      return row;
    });
    const draft = makeDraft({ supplier, cols, rows }, catalog, extras, settings);
    draft.rows = draft.rows.map(
      ({ id, barcode, unit, description, issues, amount, rawAmount, baseBarcode, name }) => ({
        id,
        barcode,
        unit,
        description,
        issues,
        amount,
        rawAmount,
        baseBarcode,
        name
      })
    );
    return { draft };
  });
}

// shang-ang/purchase-workbench/src/application.ts
var methods = {
  "purchase.inspect": inspectOrder,
  "purchase.draft": planContract
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  methods
});
