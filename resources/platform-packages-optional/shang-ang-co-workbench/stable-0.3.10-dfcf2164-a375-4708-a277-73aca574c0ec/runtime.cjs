"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// browser-page-source:D:\xishui\oc-code\client-plugins\shang-ang\co-workbench\src\page.cjs
var require_page = __commonJS({
  "browser-page-source:D:\\xishui\\oc-code\\client-plugins\\shang-ang\\co-workbench\\src\\page.cjs"(exports2, module2) {
    module2.exports = `'use strict'\r
// Expected page conditions must survive the host's redaction of script errors.\r
class PageIssue extends Error {}\r
// \u4E0A\u6602\u6307\u5B9A\u7684\u9884\u5BA1\u8BB0\u5F55\u53EA\u51B3\u5B9A\u9009\u54EA\u6761\u5907\u6848\uFF0C\u4E0D\u66FF\u6362\u5B9E\u9645\u8D27\u63CF\u6216\u5224\u5B9A\u539F\u4EA7\u8D44\u683C\u3002\r
const designatedApproval = (hs) => (hs === '950691' ? '25K3206A4289/00003' : undefined)\r
function chooseProduct(line, products) {\r
  const eligible = products.filter((p) => p.hs === line.hs && !p.inactive)\r
  const applicationNo = designatedApproval(line.hs)\r
  if (!applicationNo) return eligible[0] ?? null\r
  const matched = eligible.filter((p) => p.applicationNo === applicationNo)\r
  return matched.length === 1 ? matched[0] : null\r
}\r
module.exports = async function inspect(input, context) {\r
  try {\r
    const page = inspectPage(input, context)\r
    const action = input.activate\r
    if (!action) return page\r
    // Resolve the action again before handing it to the desktop mouse.\r
    const next =\r
      input.op === 'search' && page.query && page.edits?.length === 0\r
        ? { kind: 'query', selector: page.query, label: '\u67E5\u8BE2' }\r
        : (page.calendar?.next ?? page.next)\r
    if (\r
      !next ||\r
      next.kind !== action.kind ||\r
      next.selector !== action.selector ||\r
      next.label !== action.label\r
    )\r
      throw new PageIssue('\u9875\u9762\u5DF2\u53D8\u5316\uFF0C\u672A\u70B9\u51FB\u539F\u63A7\u4EF6')\r
    context.assertActive()\r
    return { located: next.kind }\r
  } catch (error) {\r
    if (error instanceof PageIssue) return { pageIssue: error.message }\r
    throw error\r
  }\r
}\r
function inspectPage(input, context) {\r
  context.assertActive()\r
  const { op, invoice, fields, line, select } = input\r
  const stop = (message) => {\r
    throw new PageIssue(message)\r
  }\r
  const norm = (x) =>\r
    String(x ?? '')\r
      .replace(/\\s+/g, ' ')\r
      .trim()\r
      .toUpperCase()\r
  const key = (x) =>\r
    norm(x)\r
      .replace(/[\\s*:\uFF1A]/g, '')\r
      .replaceAll('\uFF08', '(')\r
      .replaceAll('\uFF09', ')')\r
  const visible = (el) => {\r
    if (!el.isConnected || !el.getClientRects().length) return false\r
    for (let node = el; node; node = node.parentElement) {\r
      const style = getComputedStyle(node)\r
      if (node.hidden || style.display === 'none' || ['hidden', 'collapse'].includes(style.visibility))\r
        return false\r
    }\r
    return true\r
  }\r
  const all = (parent, css) => Array.from(parent.querySelectorAll(css)).filter(visible)\r
  const one = (arr, name) => (arr.length === 1 ? arr[0] : stop('\u65E0\u6CD5\u552F\u4E00\u8BC6\u522B' + name + '\uFF0C\u8BF7\u68C0\u67E5\u5F53\u524D\u9875\u9762'))\r
  const text = (el) => norm(el.innerText ?? el.textContent)\r
  const cells = (tr) => Array.from(tr.cells).map(text)\r
  const controls = (el) => all(el, 'input:not([type=hidden]),textarea')\r
  const content = (el) =>\r
    [text(el), ...controls(el).map((e) => norm(e.value)), ...all(el, 'span:not(:has(*))').map(text)].join(' ')\r
  const { form, siteForms, currency } = input\r
  const { list } = form\r
  const preferential = form.family === 'fx'\r
  const titleKey = (v) =>\r
    key(v)\r
      .replace(/[\u2014\u2013-]/g, '')\r
      .replace('\u81EA\u8D38\u534F\u8BAE', '\u81EA\u8D38\u534F\u5B9A')\r
      .replace('\u4E2D\u56FD\u4E1C\u76DF\u8D38\u6613\u534F\u5B9A', '\u4E2D\u56FD\u4E1C\u76DF\u81EA\u8D38\u534F\u5B9A')\r
      .replace(/^\u975E\u4F18\u60E0\u539F\u4EA7\u5730\u8BC1$/, '\u975E\u4F18\u60E0\u539F\u4EA7\u5730\u8BC1\u4E66')\r
  const identify = (label) => {\r
    const value = titleKey(label)\r
    const hits = siteForms.filter(\r
      (f) =>\r
        value.startsWith(titleKey(f.name)) &&\r
        /^(?:[A-Z0-9/()]*|\u539F\u4EA7\u5730\u8BC1\u4E66)$/.test(value.slice(titleKey(f.name).length)),\r
    )\r
    return hits.length === 1 ? hits[0].code : null\r
  }\r
  const [path, query] = location.hash.slice(1).split('?')\r
  const { steps = [], continuous = false, confirming = false } = input\r
  const filling = ['invoice', 'route', 'goods'].includes(op)\r
  const creating = op === 'invoice' && path === list\r
  const entering = op === 'invoice' && (steps.includes('new') || input.awaitingEditor)\r
  if (location.origin !== 'https://declare.ecoccpit.net' || location.pathname !== '/')\r
    stop('\u5F53\u524D\u9875\u9762\u4E0D\u5728\u8D38\u4FC3\u4F1A\u5236\u8BC1\u7CFB\u7EDF\uFF0C\u5DF2\u505C\u6B62\u64CD\u4F5C')\r
  const preparing = op === 'search' && input.prepare && !input.queried && !select\r
  if (path === '/login' || all(document, 'input[type=password]').length) {\r
    if (preparing) return { gate: 'login' }\r
    stop('\u5F53\u524D\u9700\u8981\u767B\u5F55\uFF0C\u64CD\u4F5C\u7ED3\u679C\u672A\u786E\u8BA4\uFF0C\u8BF7\u4FDD\u7559\u539F\u4EFB\u52A1\u5E76\u6838\u5B9E\u73B0\u573A')\r
  }\r
  // Element Plus teleports its calendar beside the invoice/route modal. It\r
  // keeps role=dialog during the transition even after focus moves on.\r
  const dialogSelector = '.el-dialog,[role=dialog]:not(.el-picker__popper)'\r
  const dialogs = all(document, dialogSelector).filter((el) => !all(el, dialogSelector).length)\r
  const dialogTitle = (d) => text(d.querySelector('.el-dialog__title,h2,h3,[role=heading]') || d)\r
  const selectionTitle = (d) => /^(\u521B\u5EFA\u539F\u4EA7\u5730\u8BC1\u4E66?|\u9009\u62E9\u8BC1\u4E66\u7C7B\u578B|\u9009\u62E9\u81EA\u8D38\u534F\u5B9A\u7C7B\u578B)$/.test(dialogTitle(d))\r
  const onPicker = path === list && preferential && dialogs.length === 1 && selectionTitle(dialogs[0])\r
  const confirmation = all(document, '.el-message-box,.el-overlay-message-box,[role=alertdialog]').length\r
  const loading = all(document, '.el-loading-mask').length\r
  if (preparing) {\r
    if ((dialogs.length && !onPicker) || confirmation)\r
      return { gate: 'blocked', message: '\u539F\u9875\u9762\u6709\u5F39\u7A97\uFF0C\u8BF7\u5148\u5728\u539F\u9875\u9762\u6838\u5B9E\uFF0C\u672A\u5207\u6362\u9875\u9762\u6216\u67E5\u8BE2' }\r
    if (!path || path === '/' || loading) return { gate: 'loading' }\r
    if (path !== list) {\r
      if (path !== '/home' && !input.listPaths.includes(path))\r
        return { gate: 'blocked', message: '\u5F53\u524D\u662F\u7F16\u8F91\u9875\u6216\u5176\u4ED6\u9875\u9762\uFF0C\u5DF2\u4FDD\u7559\u73B0\u573A\uFF0C\u672A\u5207\u6362\u9875\u9762\u6216\u67E5\u8BE2' }\r
      if (input.navigateFrom !== path) return { gate: 'redirect', from: path }\r
      if (!input.listPaths.includes(list)) stop('\u65E0\u6CD5\u8BC6\u522B\u76EE\u6807\u8BC1\u4E66\u5217\u8868')\r
      const name = { fx: '\u4F18\u60E0\u539F\u4EA7\u5730\u8BC1\u4E66', co: '\u975E\u4F18\u60E0\u539F\u4EA7\u5730\u8BC1\u4E66', pa: '\u52A0\u5DE5\u88C5\u914D\u8BC1\u4E66', tr: '\u8F6C\u53E3\u8BC1\u4E66' }[\r
        form.family\r
      ]\r
      const links = all(document, '.el-menu-item').filter(\r
        (el) => key(text(el)).replace(/\\(\\d+\\)$/, '') === name,\r
      )\r
      if (links.length === 1) return { gate: 'navigated', menu: css(links[0]) }\r
      const group = all(document, '.el-sub-menu__title').filter((el) => key(text(el)) === '\u539F\u4EA7\u5730\u8BC1\u4E66\u7BA1\u7406')\r
      if (\r
        !links.length &&\r
        group.length === 1 &&\r
        group[0].parentElement.getAttribute('aria-expanded') !== 'true'\r
      )\r
        return { gate: 'opening', menu: css(group[0]) }\r
      return { gate: 'loading' }\r
    }\r
  }\r
  if (![list, list + '-add'].includes(path)) stop('\u5F53\u524D\u9875\u9762\u4E0E\u672C\u7968\u8BC1\u4E66\u9875\u9762\u4E0D\u7B26\uFF0C\u8BF7\u6838\u5B9E ' + form.name)\r
  if (confirmation) stop('\u539F\u9875\u9762\u5B58\u5728\u786E\u8BA4\u5F39\u7A97\uFF0C\u8BF7\u5148\u6838\u5B9E')\r
  if (op === 'search' && input.queried && path === list && loading && !dialogs.length)\r
    return { waiting: true }\r
  if (loading && filling && !select) return { waiting: true }\r
  if (loading) stop('\u9875\u9762\u52A0\u8F7D\u4E2D\uFF0C\u8BF7\u4FDD\u7559\u73B0\u573A\u5E76\u6838\u5B9E\u7ED3\u679C')\r
  const amount = (v) => Number(/^\\d{1,3}(,\\d{3})+(\\.\\d+)?$/.test(v) ? v.replaceAll(',', '') : v)\r
  const matchesValue = (actual, expected, numeric) =>\r
    numeric ? actual.trim() !== '' && amount(actual) === Number(expected) : actual.trim() === expected\r
  // An intermediate value is not a completed field (notably HS, headers and\r
  // decimals). Keep the same focused control without rerunning the picker.\r
  if (select?.mode) {\r
    const box = document.querySelector(select.selector)\r
    if (!box || !visible(box))\r
      stop(select.field + '\u8F93\u5165\u6846\u5DF2\u5207\u6362\uFF0C\u4FDD\u7559\u5F53\u524D\u5185\u5BB9')\r
    const value = box.value\r
    const numeric = fields.some((f) => f.field === select.field && f.numeric)\r
    // Use the same normalization as the completed form. A control may blur\r
    // on completion, but never resume typing or replace text after blur.\r
    if (select.mode === 'read' || select.mode === 'replace') {\r
      const matched = input.headerFocus\r
        ? key(value) === key(select.target)\r
        : op === 'search'\r
          ? norm(value) === invoice\r
          : matchesValue(value, select.target, numeric)\r
      if (matched) return { entry: { value, matched } }\r
    }\r
    if (box.disabled || box.readOnly || document.activeElement !== box)\r
      stop(select.field + '\u8F93\u5165\u6846\u5DF2\u5207\u6362\uFF0C\u4FDD\u7559\u5F53\u524D\u5185\u5BB9')\r
    if (select.mode === 'read') return { entry: { value, matched: false } }\r
    if (select.mode === 'replace') {\r
      if (value !== select.previous) stop(select.field + '\u5185\u5BB9\u5DF2\u53D8\u5316\uFF0C\u672A\u91CD\u65B0\u8F93\u5165')\r
      context.assertActive()\r
      if (value) box.select()\r
      return { entry: { value } }\r
    }\r
    // Chromium does not expose a text selection range for input[type=number].\r
    if (box.type === 'number' || box.selectionStart == null)\r
      return { entry: { value, nativeNumber: true } }\r
    const prefix = select.previous\r
    let end = value.length\r
    if (numeric) {\r
      // A live currency mask may add grouping commas or pad 1690.6 to\r
      // 1,690.60. Select only the generated suffix for the next keystroke.\r
      const plain = value.replaceAll(',', '')\r
      if (!plain.startsWith(prefix) || !/^(?:\\.0*|0*)$/.test(plain.slice(prefix.length)))\r
        return { entry: { value, interrupted: true } }\r
      end -= plain.length - prefix.length\r
    } else if (input.headerFocus ? key(value) !== key(prefix) : value !== prefix)\r
      return { entry: { value, interrupted: true } }\r
    const shifted = box.selectionStart !== end || box.selectionEnd !== value.length\r
    context.assertActive()\r
    if (shifted) box.setSelectionRange(end, value.length)\r
    return { entry: { value, shifted } }\r
  }\r
  const rows = (el) => all(el, 'tr').filter((tr) => tr.querySelector('td'))\r
  const matches = (el) => rows(el).filter((tr) => cells(tr).includes(invoice))\r
  // Match the whole ASIN, including descriptions followed by the carton total.\r
  const sameProduct = (values, item) =>\r
    values.some((v) => key(v) === key('PO:' + item.po)) &&\r
    values.some(\r
      (v) => key(v).endsWith(key('ASIN:' + item.asin)) || key(v).includes(key('ASIN:' + item.asin) + 'TOTAL'),\r
    )\r
  function css(el, scopedInvoice = false) {\r
    const parts = []\r
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) {\r
      const idx = Array.from(n.parentElement.children).indexOf(n) + 1\r
      // Bind the invoice-only action to its modal and form even if Vue removes\r
      // the overlay before the host performs the click.\r
      let scope = ''\r
      if (scopedInvoice) {\r
        if (n.matches('.el-dialog')) scope = '.el-dialog'\r
        if (n.matches('form.el-form')) scope = '.el-form'\r
        if (n === el) scope = '.el-button--primary'\r
      }\r
      parts.unshift(n.localName + scope + ':nth-child(' + idx + ')')\r
    }\r
    const selector = 'html>' + parts.join('>')\r
    if (document.querySelector(selector) !== el) stop('\u8868\u5355\u4F4D\u7F6E\u5DF2\u53D8\u5316')\r
    return selector\r
  }\r
  const selectInput = (edits) => {\r
    if (select) {\r
      const next = edits[0]\r
      if (\r
        !next ||\r
        next.field !== select.field ||\r
        next.selector !== select.selector ||\r
        next.previous !== select.previous\r
      )\r
        stop('\u8868\u5355\u4F4D\u7F6E\u6216\u539F\u503C\u5DF2\u53D8\u5316\uFF0C\u4FDD\u7559\u5F53\u524D\u5185\u5BB9')\r
      context.assertActive()\r
      const box = document.querySelector(next.selector)\r
      box.focus()\r
      if (\r
        !box.isConnected ||\r
        document.activeElement !== box ||\r
        box.disabled ||\r
        box.readOnly ||\r
        box.value !== next.previous\r
      )\r
        stop('\u8F93\u5165\u6846\u5DF2\u53D8\u5316\uFF0C\u672A\u8F93\u5165')\r
      context.assertActive()\r
      if (box.value) box.select()\r
    }\r
  }\r
  const enabled = (el) =>\r
    !el.disabled && el.getAttribute('aria-disabled') !== 'true' && !el.closest('.is-disabled,.is-loading')\r
  const buttons = (root, label) =>\r
    all(root, 'button,a,[role=button],.el-link').filter((el) => text(el) === label && enabled(el))\r
  const step = (kind, el, label) => ({ next: { kind, selector: css(el), label } })\r
  const held = (message) => ({ state: 'needs-input', message })\r
  // The site closes and unmounts the picker before the async router finishes.\r
  // Its header/close button can outlive all cards. Never resolve a choice twice.\r
  if (entering && (steps.includes('certificate') || input.awaitingEditor) && creating)\r
    return { waiting: true, message: '\u5DF2\u70B9\u9009\u8BC1\u578B\uFF0C\u5C1A\u672A\u770B\u5230\u5BF9\u5E94\u7684\u65B0\u8BC1\u8868\u5355\uFF0C\u672A\u91CD\u590D\u70B9\u9009' }\r
  if (entering && !creating && dialogs.some(selectionTitle))\r
    return { waiting: true, message: '\u5DF2\u8FDB\u5165\u65B0\u8BC1\u9875\uFF0C\u6B63\u5728\u7B49\u5F85\u9009\u8BC1\u7A97\u53E3\u9000\u51FA' }\r
  if (creating && dialogs.length) {\r
    if (input.resumePicker && !steps.includes('new')) {\r
      // A previous session can end between opening the card list and selecting\r
      // a certificate. Reuse only that empty picker over this exact invoice.\r
      if (!onPicker || !inspectPage({ ...input, op: 'lookup' }, context).resumePicker)\r
        return held('\u9009\u8BC1\u7A97\u53E3\u4E0B\u7684\u672C\u7968\u67E5\u8BE2\u7ED3\u679C\u5DF2\u53D8\u5316\uFF0C\u672A\u9009\u62E9\u8BC1\u578B')\r
    } else if (!steps.includes('new') || dialogs.length !== 1 || !preferential)\r
      stop('\u5DF2\u6709\u5F39\u7A97\uFF0C\u4FDD\u7559\u73B0\u573A\uFF0C\u672A\u65B0\u5EFA')\r
    const dialog = dialogs[0]\r
    if (!selectionTitle(dialog)) stop('\u5F39\u7A97\u4E0E\u65B0\u5EFA\u8BC1\u4E66\u65E0\u5173\uFF0C\u5DF2\u4FDD\u7559\u73B0\u573A')\r
    const tiles = all(dialog, '.sub-doc-type-item')\r
    const cards = (\r
      tiles.length ? tiles : all(dialog, 'button:not(.el-dialog__headerbtn),[role=option]')\r
    ).filter(enabled)\r
    const options = cards.filter((el) => {\r
      const label = text(el.querySelector('.label') || el)\r
      return (\r
        titleKey(label) === titleKey(form.name) ||\r
        key(label) === key(form.subtype) ||\r
        key(label) === key(form.code)\r
      )\r
    })\r
    if (!cards.length) return { waiting: true, message: '\u672A\u7B49\u5230\u53EF\u9009\u8BC1\u578B\u52A0\u8F7D\u5B8C\u6210\uFF0C\u672A\u9009\u62E9\u8BC1\u578B' }\r
    if (options.length !== 1) {\r
      const message = options.length\r
        ? '\u9009\u8BC1\u5217\u8868\u4E2D\u6709 ' + options.length + ' \u9879\u5339\u914D ' + form.name + '\uFF0C\u672A\u70B9\u9009'\r
        : '\u9009\u8BC1\u5217\u8868\u4E2D\u672A\u627E\u5230 ' + form.name + '\uFF0C\u672A\u70B9\u9009'\r
      if (!input.confirmPicker) return { waiting: true, message }\r
      return { ...held(message), matchedCount: options.length, page: 'certificate-picker' }\r
    }\r
    return step('certificate', options[0])\r
  }\r
  if (op === 'lookup' || op === 'search' || creating) {\r
    if (path !== list || (dialogs.length && !onPicker)) stop('\u8BF7\u56DE\u5230\u5BF9\u5E94\u8BC1\u4E66\u5217\u8868\u67E5\u91CD')\r
    const found = matches(document)\r
    const filter = all(document, 'input[placeholder="\u8BF7\u8F93\u5165\u53D1\u7968\u53F7\u7801"]')\r
    const filtered = filter.length === 1 && norm(filter[0].value) === invoice\r
    if (op === 'search' && !input.queried && !onPicker) {\r
      if (preparing && !filter.length) return { gate: 'loading' }\r
      const box = one(filter, '\u53D1\u7968\u53F7\u7801\u7B5B\u9009\u6846')\r
      if (preparing && (box.disabled || box.readOnly)) return { gate: 'loading' }\r
      if (box.disabled || box.readOnly || !['text', 'search'].includes(box.type)) stop('\u5F53\u524D\u53D1\u7968\u7B5B\u9009\u6846\u4E0D\u53EF\u7528')\r
      const edits = filtered ? [] : [{ field: '\u53D1\u7968\u53F7\u7801', selector: css(box), previous: box.value }]\r
      selectInput(edits)\r
      const scope = box.closest('.el-tab-pane,main,.el-main') || document\r
      const buttons = all(scope, 'button').filter(\r
        (btn) => text(btn) === '\u67E5\u8BE2' && !btn.disabled && btn.getAttribute('aria-disabled') !== 'true',\r
      )\r
      if (preparing && !buttons.length) return { gate: 'loading' }\r
      const query = one(buttons, '\u67E5\u8BE2\u6309\u94AE')\r
      const history =\r
        input.inferred && input.importerName\r
          ? rows(document)\r
              .filter(\r
                (tr) =>\r
                  cells(tr).some((v) => key(v) === key(input.importerName)) && cells(tr).includes('\u5BA1\u6838\u901A\u8FC7'),\r
              )\r
              .flatMap((tr) => cells(tr).map(identify).filter(Boolean))\r
          : []\r
      return { edits, query: css(query), historyConflict: history.some((code) => code !== form.code) }\r
    }\r
    const states = [\r
      '\u5BA1\u6838\u901A\u8FC7',\r
      '\u5F85\u53D1\u9001',\r
      '\u5DF2\u53D1\u9001',\r
      '\u5BA1\u6838\u4E2D',\r
      '\u5BA1\u6838\u4E0D\u901A\u8FC7',\r
      '\u5DF2\u9000\u56DE',\r
      '\u8349\u7A3F',\r
      '\u5DF2\u4F5C\u5E9F',\r
      '\u672A\u53D1\u9001',\r
      '\u6682\u5B58',\r
    ]\r
    const records = [],\r
      otherForms = []\r
    for (const row of found) {\r
      const values = cells(row)\r
      const types = values.map(identify).filter(Boolean)\r
      const code = preferential ? (types.length === 1 ? types[0] : null) : form.code\r
      const record = {\r
        status: values.find((s) => states.includes(s)) || '\u5F85\u6838\u5B9E',\r
        agreement: siteForms.find((f) => f.code === code)?.name || '\u5F85\u6838\u5B9E',\r
        amount: values.find((s) => s.includes(currency)) || '\u5F85\u6838\u5B9E',\r
      }\r
      // A row with unknown type might already be the requested certificate.\r
      if (code && code !== form.code) otherForms.push(record)\r
      else records.push(record)\r
    }\r
    const table = filter[0]?.closest('.el-tab-pane,main,.el-main') || document\r
    const filters = filter[0]?.closest('form,.el-form')\r
    const restricted =\r
      filters &&\r
      (controls(filters).some(\r
        (el) => el !== filter[0] && !['checkbox', 'radio'].includes(el.type) && norm(el.value),\r
      ) ||\r
        all(filters, '.el-select__selected-item:not(.is-transparent)').some(\r
          (el) => text(el) && !text(el).startsWith('\u8BF7\u9009\u62E9'),\r
        ))\r
    const total = text(table === document ? document.body : table).match(/\u5171\\s*(\\d+)\\s*\u6761/)\r
    const onlyOther = otherForms.length && !records.length && total && Number(total[1]) === otherForms.length\r
    const empty =\r
      filtered &&\r
      !restricted &&\r
      (onlyOther ||\r
        ((!total || Number(total[1]) === 0) &&\r
          all(table, '.el-table__empty-text,.el-empty__description').filter((el) =>\r
            /\u6682\u65E0\u6570\u636E|\u6682\u65E0\u8BB0\u5F55/.test(text(el)),\r
          ).length === 1 &&\r
          !rows(table).some((row) => cells(row).length > 2)))\r
    if (onPicker) {\r
      if (empty && !records.length && !otherForms.length && Number(total?.[1]) === 0)\r
        return { records, otherForms, filtered, state: 'filtered-empty', resumePicker: true }\r
      return {\r
        records,\r
        otherForms,\r
        filtered,\r
        state: 'check-page',\r
        message: '\u5F53\u524D\u9009\u8BC1\u7A97\u53E3\u4E0B\u6CA1\u6709\u672C\u7968\u7684\u660E\u786E\u7A7A\u7ED3\u679C\uFF0C\u5DF2\u4FDD\u7559\u73B0\u573A',\r
      }\r
    }\r
    if (creating) {\r
      if (steps.includes('new')) return { waiting: true }\r
      if (input.newAttempted) return held('\u672C\u4EFB\u52A1\u5DF2\u53D1\u8D77\u65B0\u5EFA\uFF0C\u4FDD\u7559\u539F\u9875\u9762\uFF0C\u4E0D\u80FD\u91CD\u590D\u65B0\u5EFA')\r
      if (\r
        !empty ||\r
        records.length ||\r
        all(document, 'input[type=checkbox]:checked,.el-checkbox.is-checked').length\r
      )\r
        return held('\u53D1\u7968\u7B5B\u9009\u6216\u67E5\u91CD\u7ED3\u679C\u5DF2\u53D8\u5316\uFF0C\u672A\u65B0\u5EFA\uFF0C\u8BF7\u5148\u6838\u5B9E\u672C\u7968\u5217\u8868')\r
      if (input.inferred && (otherForms.length || input.historyConflict))\r
        return held('\u672C\u7968\u5019\u9009\u8BC1\u578B\u4E0E\u5386\u53F2\u8BB0\u5F55\u5B58\u5728\u6B67\u4E49\uFF0C\u8BF7\u6838\u5B9E\u5E94\u529E\u8BC1\u578B')\r
      const create = buttons(table, '\u65B0\u5EFA')\r
      if (create.length !== 1) return held('\u672A\u627E\u5230\u552F\u4E00\u53EF\u7528\u7684\u65B0\u5EFA\u6309\u94AE\uFF0C\u5DF2\u4FDD\u7559\u539F\u5217\u8868')\r
      return step('new', create[0], '\u65B0\u5EFA')\r
    }\r
    return {\r
      records,\r
      otherForms,\r
      filtered,\r
      state: records.length ? 'existing' : empty ? 'filtered-empty' : 'check-list',\r
    }\r
  }\r
  const editor = path === list + '-add'\r
  const params = new URLSearchParams(query)\r
  const verifyForm = (root) => {\r
    const subtype = params.get('subDocType')\r
    const visibleLabels = all(root, 'h1,h2,h3,h4,div,span,strong,label,p,td,b')\r
      .filter(\r
        (el) =>\r
          !el.closest('nav,aside,[role=menu],[role=tablist],.el-menu,.el-breadcrumb,.el-select-dropdown') &&\r
          (!editor || !el.closest('.el-dialog,[role=dialog]')) &&\r
          !el.childElementCount,\r
      )\r
      .map((el) => titleKey(text(el)))\r
      .filter(Boolean)\r
    const shown = siteForms.filter((f) =>\r
      visibleLabels.some((v) =>\r
        [\r
          titleKey(f.name),\r
          titleKey(f.name) + '\u539F\u4EA7\u5730\u8BC1\u4E66',\r
          ...(f.code === 'RCEP' ? ['RCEP', 'RCEP\u539F\u4EA7\u5730\u8BC1\u4E66', '\u533A\u57DF\u5168\u9762\u7ECF\u6D4E\u4F19\u4F34\u5173\u7CFB\u534F\u5B9A(RCEP)'] : []),\r
        ].includes(v),\r
      ),\r
    )\r
    // The read-only details dialog omits the agreement. The list underneath\r
    // shows it next to the certificate number. Split invoices share a prefix.\r
    if (op === 'review' && !editor && preferential && !shown.length) {\r
      const listed = matches(document).filter((tr) => !root.contains(tr))\r
      if (listed.length !== 1) return false\r
      const codes = cells(listed[0]).map(identify).filter(Boolean)\r
      return codes.length === 1 && codes[0] === form.code\r
    }\r
    if (preferential && (shown.length !== 1 || shown[0].code !== form.code)) return false\r
    if (\r
      !preferential &&\r
      (shown.some((f) => f.code !== form.code) || (editor && !shown.length && subtype !== form.code))\r
    )\r
      return false\r
    if (editor && subtype && subtype !== form.code && subtype !== form.subtype) return false\r
    if (\r
      editor &&\r
      (params.getAll('subDocType').length > 1 || params.getAll('editOriginCertificate').length > 1)\r
    )\r
      return false\r
    if (editor && preferential && !subtype) return false\r
    return !editor || !subtype || !siteForms.some((f) => key(f.code) === key(subtype) && f.code !== form.code)\r
  }\r
  const terms = /^(?:EXW|FCA|CPT|CIP|DAP|DPU|DDP|FAS|FOB|CFR|CIF|DAT)$/\r
  const invoiceRows = (el) =>\r
    rows(el).filter(\r
      (tr) =>\r
        cells(tr).some((v) => /^\\d{4}-\\d\\d-\\d\\d$/.test(v)) &&\r
        cells(tr).some((v) => v === invoice || terms.test(v) || v.includes(currency)),\r
    )\r
  const invoiceRow = (el) => {\r
    const row = one(invoiceRows(el), '\u672C\u7968\u53D1\u7968\u680F')\r
    const values = cells(row)\r
    const term = one(\r
      values.filter((v) => terms.test(v)),\r
      '\u53D1\u7968\u4EF7\u683C\u6761\u6B3E',\r
    )\r
    if (\r
      !values.includes(invoice) ||\r
      !values.includes(input.date) ||\r
      !values.some((v) => v === currency || v.endsWith('(' + currency + ')')) ||\r
      !values.some((v) => amount(v) === input.amount) ||\r
      (input.term && term !== input.term)\r
    )\r
      stop('\u53D1\u7968\u65E5\u671F\u3001\u5E01\u79CD\u3001\u91D1\u989D\u6216\u4EF7\u683C\u6761\u6B3E\u4E0E\u6838\u5BF9\u6570\u636E\u4E0D\u7B26')\r
    return term\r
  }\r
  const hsError = (item, actual) => {\r
    const shown = /^\\d{1,16}$/.test(actual) ? actual : actual ? '\u65E0\u6CD5\u552F\u4E00\u8BC6\u522B' : '\u672A\u9009\u62E9'\r
    return (\r
      '\u7B2C ' +\r
      item.seq +\r
      ' \u9879 ' +\r
      item.sku +\r
      ' \u7684 HS \u4E0D\u4E00\u81F4\uFF0CCO \u660E\u7EC6 ' +\r
      item.cell +\r
      ' \u4E3A ' +\r
      item.hs +\r
      '\uFF0C\u7F51\u7AD9\u4E3A' +\r
      shown +\r
      (preferential ? '\u3002\u8BF7\u5728\u201C\u8BF7\u9009\u62E9\u9884\u5BA1\u4EA7\u54C1\u201D\u4E2D\u6838\u5B9E\u5F53\u524D\u5546\u54C1' : '\u3002\u8BF7\u6838\u5B9E\u5F53\u524D\u5546\u54C1\u7A0E\u5219\u53F7')\r
    )\r
  }\r
  // Element Plus can render the column headings in a separate table.\r
  // Do not infer an HS value from its neighbours if the heading is missing.\r
  const byHeading = (tr, values, pattern) => {\r
    const table = tr.closest('.el-table') || tr.closest('table')\r
    const heads = table ? all(table, 'thead th') : []\r
    const match = heads.filter((th) => pattern.test(key(text(th)).replaceAll('.', '')))\r
    if (\r
      match.length !== 1 ||\r
      Array.from(match[0].parentElement.cells).filter((th) => !th.matches('.gutter')).length !== values.length\r
    )\r
      return ''\r
    return values[match[0].cellIndex] || ''\r
  }\r
  if (op === 'review') {\r
    if (editor && dialogs.length) stop('\u8BF7\u5148\u6838\u5B9E\u5E76\u5173\u95ED\u5B50\u8868\u5355')\r
    const root = editor ? document.body : one(dialogs, '\u539F\u4EA7\u5730\u8BC1\u4E66\u8BE6\u60C5')\r
    if (!verifyForm(root) || (!editor && !text(root).includes('\u539F\u4EA7\u5730\u8BC1\u4E66\u8BE6\u60C5')))\r
      stop('\u5F53\u524D\u9875\u9762\u4E0E\u672C\u7968\u8BC1\u578B\u4E0D\u7B26\uFF0C\u8BF7\u6838\u5B9E ' + form.name)\r
    invoiceRow(root)\r
    const issues = [],\r
      issueLines = []\r
    function flag(x, message) {\r
      issues.push(message)\r
      issueLines.push(x.seq)\r
    }\r
    const allRows = rows(root)\r
    const goods = allRows.filter((tr) => cells(tr).some((v) => /ASIN\\s*[:\uFF1A]/.test(v)))\r
    const observed = goods.map((tr, i) => {\r
      const values = cells(tr)\r
      const seq = byHeading(tr, values, /^(?:\u5E8F\u53F7|\u9879\u53F7|\u9879\u6B21|\u5546\u54C1\u5E8F\u53F7|\u5546\u54C1\u9879\u53F7|NO$|ITEMNO)/)\r
      return { tr, values, seq, i, flat: key(values.join(' ')) }\r
    })\r
    const matched = new Set()\r
    let lastPosition = -1\r
    for (const x of input.lines) {\r
      // Skipping an original CI item can renumber every following web row.\r
      // Identify goods by their business keys first, then check their order.\r
      const hits = observed.filter(({ values }) => sameProduct(values, x))\r
      if (hits.length !== 1) {\r
        flag(\r
          x,\r
          '\u539F\u7B2C ' +\r
            x.seq +\r
            ' \u9879 ' +\r
            x.sku +\r
            (hits.length ? ' \u5728\u9875\u9762\u91CD\u590D' : ' \u672A\u5728\u9875\u9762\u627E\u5230') +\r
            '\uFF0C\u8BF7\u6838\u5BF9 PO ' +\r
            x.po +\r
            ' \u548C ASIN ' +\r
            x.asin,\r
        )\r
        continue\r
      }\r
      const { tr, values, flat, seq, i } = hits[0]\r
      matched.add(i)\r
      const inOrder = i > lastPosition && (seq === String(x.seq) || seq === String(i + 1))\r
      lastPosition = i\r
      const criterion = byHeading(tr, values, /^(?:\u4F18\u60E0\u7C7B\u578B|\u539F\u4EA7\u5730\u6807\u51C6|ORIGINCRITERI)/)\r
      const actualHS = tr ? byHeading(tr, values, /^(?:\u5546\u54C1HS|HS|\u6D77\u5173\u7F16\u7801|\u5546\u54C1\u7F16\u7801|\u7A0E\u5219\u53F7|\u534F\u8C03\u5236\u5EA6\u7F16\u7801)/) : ''\r
      if (tr && !actualHS)\r
        flag(x, '\u7B2C ' + x.seq + ' \u9879\u65E0\u6CD5\u552F\u4E00\u8BFB\u53D6\u7F51\u7AD9 HS \u5217\uFF0C\u8BF7\u6838\u5BF9 CO ' + x.cell + ' \u7684 ' + x.hs)\r
      else if (tr && actualHS !== x.hs) flag(x, hsError(x, actualHS))\r
      if (\r
        !inOrder ||\r
        !flat.includes(key(x.marks)) ||\r
        !flat.includes(key(x.description)) ||\r
        (preferential && x.criterion && key(criterion) !== key(x.criterion)) ||\r
        !values.some((v) => new RegExp('^' + x.qty + '(?:\\\\.0+)?\\\\s*PIECES?\\\\b').test(v))\r
      ) {\r
        flag(x, '\u7B2C ' + x.seq + ' \u9879\u8BF7\u590D\u6838\u884C\u5E8F\u3001\u4EF6\u6570\u3001\u551B\u5934\u3001\u8D27\u63CF\u548C\u9002\u7528\u7684\u539F\u4EA7\u5730\u6807\u51C6')\r
      }\r
    }\r
    for (const { i, seq } of observed)\r
      if (!matched.has(i)) issues.push('\u7F51\u7AD9\u7B2C ' + (seq || i + 1) + ' \u9879\u6CA1\u6709\u552F\u4E00\u5339\u914D\u7684\u6B63\u5E38\u660E\u7EC6\uFF0C\u8BF7\u6838\u5BF9')\r
    const page = key(content(root))\r
    for (const [name, value] of Object.entries(input.header)) {\r
      if (!page.includes(key(value))) issues.push(name + '\u5F85\u4EBA\u5DE5\u6838\u5BF9')\r
    }\r
    const evidence = {}\r
    for (const kind of ['\u53D1\u7968', '\u88C5\u7BB1\u5355', '\u63D0\u5355']) {\r
      evidence[kind] = allRows.filter(\r
        (tr) =>\r
          cells(tr).some(\r
            (t) =>\r
              t === kind ||\r
              t === kind + '\u9644\u4EF6' ||\r
              (kind !== '\u63D0\u5355' && ['\u7BB1\u5355\u53D1\u7968\u5408\u540C', '\u53D1\u7968\u88C5\u7BB1\u5355', '\u88C5\u7BB1\u5355\u53D1\u7968'].includes(t)),\r
          ) && /\\.(PDF|XLSX?|JPE?G|PNG)\\b/.test(text(tr)),\r
      ).length\r
      if (!evidence[kind]) issues.push(kind + '\u4F50\u8BC1\u672A\u8BC6\u522B')\r
    }\r
    return {\r
      state: issues.length ? 'needs-check' : 'awaiting-salesperson',\r
      items: goods.length,\r
      issues,\r
      issueLines,\r
      evidence,\r
      manual: [\r
        '\u5907\u6848\u3001\u751F\u4EA7\u5546\u53CA\u539F\u4EA7\u5730\u4F9D\u636E',\r
        '\u5404\u9879\u51C0\u91CD\u3001\u5355\u4EF7\u53CA\u91D1\u989D',\r
        '\u4F50\u8BC1\u5F52\u5C5E\u3001\u4EFD\u6570\u4E0E\u5185\u5BB9',\r
        '\u672C\u7968\u8303\u56F4\u53CA\u6700\u7EC8\u53D1\u9001',\r
      ],\r
      submitted: false,\r
    }\r
  }\r
  // Reuse the current sub-form's identity while its menu obscures the heading.\r
  const openedHere = continuous && input.owned && steps.includes('open')\r
  const matchingForm = editor && (openedHere && params.get('subDocType') === form.code || verifyForm(document.body))\r
  if (editor && entering && !matchingForm && !dialogs.length)\r
    return { waiting: true, message: '\u5DF2\u8FDB\u5165\u65B0\u8BC1\u9875\uFF0C\u5C1A\u672A\u6838\u5B9E ' + form.name + ' \u8868\u5355\u6807\u9898\u548C\u8BC1\u578B' }\r
  if (!matchingForm) stop('\u5F53\u524D\u9875\u9762\u4E0E\u672C\u7968\u65B0\u8BC1\u6A21\u677F\u4E0D\u7B26\uFF0C\u8BF7\u6838\u5B9E\u8BC1\u578B ' + form.name)\r
  const record = params.get('editOriginCertificate')\r
  // A real blank form uses no record (CO/PA/TR) or the literal null (FX).\r
  // A copy, reissue or existing record must never be treated as a blank editor.\r
  const fresh = [...params.keys()].every((k) =>\r
    ['editOriginCertificate', 'subDocType', 'enterpriseEnable'].includes(k),\r
  )\r
  let blank = record === null || record === 'null'\r
  if (!blank) {\r
    try {\r
      const data = JSON.parse(record)\r
      blank = data?.id === null && Object.keys(data).every((k) => data[k] == null)\r
    } catch {\r
      blank = false\r
    }\r
  }\r
  if (!fresh || !blank || !params.get('subDocType')) stop('\u4EC5\u534F\u52A9\u65B0\u5EFA\u8BC1\u4E66\uFF0C\u4E0D\u80FD\u4FEE\u6539\u5DF2\u6709\u8BC1\u4E66')\r
  const title = { invoice: '\u6DFB\u52A0\u53D1\u7968', route: '\u9009\u62E9\u8FD0\u8F93\u8DEF\u7EBF', goods: '\u8865\u5145\u5546\u54C1\u4FE1\u606F' }[op]\r
  if (continuous && !input.owned && !entering) return held('\u8BF7\u6838\u5B9E\u539F\u4EFB\u52A1\u7684\u65B0\u8BC1\u9875\u9762\uFF0C\u4E0D\u63A5\u7BA1\u5176\u4ED6\u8868\u5355')\r
  if (input.afterConfirm) {\r
    if (dialogs.length) return { waiting: true }\r
    if (op === 'invoice') {\r
      if (!invoiceRows(document).length) return { waiting: true }\r
      invoiceRow(document)\r
    }\r
    if (op === 'goods' && rows(document).filter((tr) => sameProduct(cells(tr), line)).length !== 1)\r
      return { waiting: true }\r
    if (op === 'route' && !key(content(document.body)).includes(key(input.port))) return { waiting: true }\r
    const reissue =\r
      op === 'route' &&\r
      all(document, '.el-message,.el-notification,[role=alert]').some((el) => text(el).includes('\u8865\u53D1\u8BC1\u4E66'))\r
    return {\r
      state: 'added-to-form',\r
      ...(reissue ? { pendingFields: ['\u7F51\u7AD9\u63D0\u793A\u672C\u7968\u4E3A\u8865\u53D1\u8BC1\u4E66\uFF0C\u8BF7\u4E1A\u52A1\u5458\u6838\u5B9E'] } : {}),\r
    }\r
  }\r
  if (\r
    !dialogs.length &&\r
    input.rejectItem &&\r
    (steps.includes('close-tariff') ||\r
      steps.includes('close-empty') ||\r
      steps.includes('close-decision') ||\r
      steps.includes('close-products'))\r
  )\r
    return {\r
      itemIssue: designatedApproval(line.hs)\r
        ? '\u672A\u627E\u5230\u552F\u4E00\u6709\u6548\u7684\u6307\u5B9A\u9884\u5BA1\u7533\u8BF7\u53F7 ' + designatedApproval(line.hs) + '\uFF08HS ' + line.hs + '\uFF09\uFF0C\u8BE5\u9879\u5F85\u5BA1'\r
        : '\u7F51\u7AD9\u672A\u627E\u5230 HS ' + line.hs + ' \u7684\u6709\u6548\u9884\u5BA1\u4EA7\u54C1\uFF0C\u8BE5\u9879\u5F85\u5BA1',\r
      safeToContinue: true,\r
    }\r
  if (!dialogs.length && steps.includes('open')) {\r
    const warning = all(document, '.el-message,.el-notification')\r
      .map(text)\r
      .find((s) => /\u51FA\u53E3\u53D1\u7968\u4E0D\u80FD\u4E3A\u7A7A|\u8BF7\u5148\u9009\u62E9\u8FD0\u8F93\u8DEF\u7EBF/.test(s))\r
    return warning ? held('\u7F51\u7AD9\u63D0\u793A\u201C' + warning + '\u201D\uFF0C\u5DF2\u4FDD\u7559\u5F53\u524D\u65B0\u8BC1') : { waiting: true }\r
  }\r
  if (!dialogs.length && (!select || input.headerFocus) && !confirming) {\r
    if (op === 'invoice' && invoiceRows(document).length) stop('\u5DF2\u6709\u53D1\u7968\uFF0C\u8BF7\u6838\u5B9E\u672C\u7968')\r
    const invoiceTerm = op === 'invoice' ? undefined : invoiceRow(document)\r
    if (op === 'goods' && rows(document).some((tr) => sameProduct(cells(tr), line)))\r
      return { itemIssue: '\u672C\u7968\u5DF2\u6709\u540C PO\u3001ASIN \u7684\u5546\u54C1\uFF0C\u8BF7\u6838\u5BF9\u539F\u9879', safeToContinue: true }\r
    const label = op === 'goods' ? '\u6DFB\u52A0\u5546\u54C1' : title\r
    const found = buttons(document, label)\r
    if (op === 'invoice' && continuous && found.length === 1) {\r
      const pendingFields = []\r
      const combined = controls(document).some((el) =>\r
        ['\u8BF7\u9009\u62E9\u8FDB\u53E3\u5546', '\u8BF7\u8F93\u5165\u8FDB\u53E3\u5546'].includes(el.placeholder),\r
      )\r
      for (const f of input.headerFields) {\r
        if (f.field.startsWith('\u8FDB\u53E3\u5546') && combined !== (f.field === '\u8FDB\u53E3\u5546')) continue\r
        const nodes = controls(document).filter(\r
          (el) =>\r
            el.placeholder === f.field ||\r
            (f.field === '\u5236\u9020\u5546' && el.placeholder === '\u8BF7\u586B\u5199\u5236\u9020\u5546\u7684\u540D\u79F0\u548C\u5730\u5740') ||\r
            (f.field === '\u8FDB\u53E3\u5546' && ['\u8BF7\u9009\u62E9\u8FDB\u53E3\u5546', '\u8BF7\u8F93\u5165\u8FDB\u53E3\u5546'].includes(el.placeholder)),\r
        )\r
        if (f.field === '\u5236\u9020\u5546' && !nodes.length) continue\r
        if (nodes.length !== 1) {\r
          pendingFields.push(f.field)\r
          continue\r
        }\r
        const el = nodes[0]\r
        if (key(el.value) === key(f.value)) continue\r
        // A new form can repeat the disabled exporter name in the address box.\r
        // Only replace that exact default on our own fresh page, never a real address.\r
        const exporter = input.headerFields.find((x) => x.field === '\u51FA\u53E3\u5546\u540D\u79F0')?.value\r
        const copiedName =\r
          f.field === '\u51FA\u53E3\u5546\u5730\u5740' &&\r
          entering &&\r
          key(el.value) === key(exporter) &&\r
          controls(document).some(\r
            (e) => e.placeholder === '\u51FA\u53E3\u5546\u540D\u79F0' && e.disabled && key(e.value) === key(exporter),\r
          )\r
        if (\r
          (el.value.trim() && !copiedName) ||\r
          el.disabled ||\r
          el.readOnly ||\r
          !['text', 'textarea'].includes(el.type) ||\r
          (el.maxLength > 0 && el.maxLength < f.value.length)\r
        ) {\r
          pendingFields.push(f.field)\r
          continue\r
        }\r
        const headerEdit = { field: f.field, selector: css(el), previous: el.value }\r
        selectInput([headerEdit])\r
        return { headerEdit }\r
      }\r
      return { ...step('open', found[0], label), pendingFields }\r
    }\r
    if (found.length === 1) return { ...step('open', found[0], label), invoiceTerm }\r
    if (entering && !found.length) return { waiting: true, message: '\u5DF2\u8BC6\u522B\u65B0\u8BC1\uFF0C\u672A\u7B49\u5230\u6DFB\u52A0\u53D1\u7968\u5165\u53E3' }\r
    return held('\u8BF7\u5728\u5F53\u524D\u65B0\u8BC1\u9875\u6838\u5B9E\u201C' + label + '\u201D\u5165\u53E3')\r
  }\r
  // Only use the picker belonging to the currently opened, unsaved item.\r
  // Choosing a product never creates a new product or edits the product catalogue.\r
  const picker = (name) => dialogs.filter((d) => dialogTitle(d) === name)\r
  const productDialog = picker('\u9009\u62E9\u5546\u54C1')\r
  const tariff = [...picker('\u7A0E\u5219\u53F7\u9009\u62E9'), ...picker('\u9884\u5BA1\u4EA7\u54C1\u9009\u62E9')]\r
  const initialGoods =\r
    op === 'goods' &&\r
    continuous &&\r
    steps.includes('open') &&\r
    (!select || select.field === '\u9884\u5BA1HS\u7B5B\u9009') &&\r
    !confirming\r
  const evaluating = steps.includes('evaluate-product') || steps.includes('next-product')\r
  if (initialGoods && evaluating) {\r
    const questions = picker('\u539F\u4EA7\u5224\u5B9A')\r
    const results = picker('\u667A\u80FD\u5224\u5B9A\u7ED3\u679C')\r
    if (questions.length + results.length === 1) {\r
      const panel = questions[0] || results[0]\r
      const defer = (reason) => {\r
        const close = all(panel, 'button.el-dialog__headerbtn[aria-label="\u5173\u95ED\u6B64\u5BF9\u8BDD\u6846"]').filter(enabled)\r
        return close.length === 1 && !input.mayHaveInput\r
          ? { ...step('close-decision', close[0], '\u5173\u95ED\u6B64\u5BF9\u8BDD\u6846'), rejectItem: true, rejection: reason }\r
          : held(reason)\r
      }\r
      if (questions.length)\r
        return defer(\r
          '\u7F51\u7AD9\u8981\u6C42\u4E1A\u52A1\u5458\u786E\u8BA4\u539F\u4EA7\u5224\u5B9A\u95EE\u9898\uFF0C\u672A\u4EE3\u7B54\u3002' +\r
            text(panel.querySelector('.el-dialog__body') || panel).slice(0, 110),\r
        )\r
      if (steps.includes('choose-decision')) return { waiting: true }\r
      if (!rows(panel).length && !text(panel).includes('\u6682\u65E0\u6570\u636E')) return { waiting: true }\r
      const eligible = rows(panel).filter((tr) => {\r
        const values = cells(tr)\r
        const area = byHeading(tr, values, /^\u4F18\u60E0\u533A\u57DF$/)\r
        const type = key(byHeading(tr, values, /^\u4F18\u60E0\u7C7B\u578B$/))\r
        return (\r
          identify(area) === form.code &&\r
          !!type &&\r
          type !== '-' &&\r
          (!line.criterion || type === key(line.criterion) || type.endsWith('(' + key(line.criterion) + ')'))\r
        )\r
      })\r
      const options = eligible.length === 1 ? buttons(eligible[0], '\u9009\u62E9') : []\r
      if (options.length !== 1 || all(panel, 'input[type=checkbox],input[type=radio]').length)\r
        return defer('\u7F51\u7AD9\u667A\u80FD\u5224\u5B9A\u7ED3\u679C\u672A\u552F\u4E00\u5339\u914D\u672C\u7968\u8BC1\u578B\u548C\u4F18\u60E0\u7C7B\u578B\uFF0C\u8BF7\u6838\u5B9E\u539F\u4EA7\u4F9D\u636E')\r
      return step('choose-decision', options[0], '\u9009\u62E9')\r
    }\r
  }\r
  if (initialGoods && (tariff.length || productDialog.length)) {\r
    const cancel = (dialog, kind) => {\r
      if (steps.includes(kind)) return { waiting: true }\r
      if (input.mayHaveInput) return held('\u5F53\u524D\u5546\u54C1\u5DF2\u6709\u8F93\u5165\uFF0C\u4FDD\u7559\u73B0\u573A')\r
      // Some catalogue dialogs expose only the header X. Dismiss just this\r
      // invocation's picker, then wait for the parent before closing it.\r
      const cancelButtons = buttons(dialog, '\u53D6\u6D88')\r
      if (cancelButtons.length === 1)\r
        return { ...step(kind, cancelButtons[0], '\u53D6\u6D88'), rejectItem: true }\r
      const close = all(dialog, 'button.el-dialog__headerbtn[aria-label="\u5173\u95ED\u6B64\u5BF9\u8BDD\u6846"]').filter(enabled)\r
      return close.length === 1\r
        ? { ...step(kind, close[0], '\u5173\u95ED\u6B64\u5BF9\u8BDD\u6846'), rejectItem: true }\r
        : held('\u672A\u627E\u5230\u5F53\u524D\u201C' + dialogTitle(dialog) + '\u201D\u7684\u5173\u95ED\u6309\u94AE\uFF0C\u5DF2\u4FDD\u7559\u73B0\u573A')\r
    }\r
    if (productDialog.length === 1 && steps.includes('products')) {\r
      const panel = productDialog[0]\r
      if (steps.includes('pick-product')) return { waiting: true, message: '\u7B49\u5F85\u5546\u54C1\u5217\u8868\u6536\u8D77' }\r
      if (input.rejectItem) return cancel(panel, 'close-products')\r
      const hsBox = all(\r
        panel,\r
        'input[placeholder="\u8BF7\u8F93\u5165HS\u7F16\u7801"],input[placeholder="\u8BF7\u8F93\u5165\u5546\u54C1\u7F16\u7801"]',\r
      ).filter(enabled)\r
      if (hsBox.length === 1) {\r
        const box = hsBox[0]\r
        if (!box.value && !steps.includes('hs-filter')) {\r
          const filter = { field: '\u9884\u5BA1HS\u7B5B\u9009', selector: css(box), previous: '' }\r
          selectInput([filter])\r
          return { filterEdit: filter }\r
        }\r
        if (box.value !== line.hs) return held('\u9884\u5BA1\u7B5B\u9009\u5DF2\u53D8\u5316\uFF0C\u672A\u9009\u62E9\u5546\u54C1')\r
        if (!steps.includes('find-product')) {\r
          const query = buttons(panel, '\u67E5\u8BE2')\r
          if (query.length === 1) return step('find-product', query[0], '\u67E5\u8BE2')\r
        }\r
      }\r
      const data = rows(panel).filter((tr) => cells(tr).length >= 2)\r
      const total = text(panel).match(/\u5171\\s*(\\d+)\\s*\u6761/)\r
      if (\r
        steps.includes('find-product') &&\r
        !input.confirmPicker &&\r
        (!data.length || data.some((tr) => !cells(tr).includes(line.hs)))\r
      )\r
        return { waiting: true }\r
      if (!data.length && !total && !/\u6682\u65E0\u6570\u636E|\u6682\u65E0\u8BB0\u5F55/.test(text(panel))) return { waiting: true }\r
      const products = data.map((tr) => {\r
        const values = cells(tr)\r
        const status = byHeading(tr, values, /^(?:\u72B6\u6001|\u5BA1\u6838\u72B6\u6001)$/)\r
        return {\r
          tr,\r
          applicationNo: byHeading(tr, values, /^(?:\u4EA7\u54C1\u9884\u5BA1\u7533\u8BF7\u53F7|\u9884\u5BA1\u7533\u8BF7\u53F7)$/).replace(/\\s/g, ''),\r
          hs: byHeading(tr, values, /^(?:\u5546\u54C1HS\u7F16\u7801|HS\u7F16\u7801|HS|\u5546\u54C1\u7F16\u7801|\u5546\u54C1\u7A0E\u5219\u53F7)$/),\r
          name: byHeading(tr, values, /^(?:\u5546\u54C1\u540D\u79F0\\(\u82F1(?:\u6587)?\\)|\u82F1\u6587\u54C1\u540D|\u5546\u54C1\u82F1\u6587\u540D\u79F0|\u51FA\u53E3\u5546\u54C1\u82F1\u6587\u540D\u79F0)$/),\r
          inactive:\r
            !enabled(tr) ||\r
            (status && !/^(?:\u5BA1\u6838\u901A\u8FC7|\u5DF2\u901A\u8FC7|\u6709\u6548)$/.test(status)) ||\r
            /\u8FC7\u671F|\u5931\u6548|\u4F5C\u5E9F|\u505C\u7528|\u672A\u901A\u8FC7|\u5BA1\u6838\u4E2D|\u5BA1\u6838\u4E0D\u901A\u8FC7/.test(text(tr)),\r
        }\r
      })\r
      const product = chooseProduct(line, products)\r
      if (!product) return cancel(panel, 'close-products')\r
      const pick = step('pick-product', product.tr)\r
      // Pagination and duplicate product names do not change site display order.\r
      if (!designatedApproval(line.hs) && (products.length > 1 || Number(total?.[1]) > 1)) {\r
        const chosen = [product.applicationNo, product.name].filter(Boolean).join(' ')\r
        return {\r
          ...pick,\r
          pendingFields: ['\u7B2C ' + line.seq + ' \u9879 HS ' + line.hs + ' \u6309\u7F51\u7AD9\u987A\u5E8F\u9009\u9996\u6761\u6709\u6548\u9884\u5BA1\u4EA7\u54C1 ' + chosen],\r
        }\r
      }\r
      return pick\r
    }\r
    if (\r
      tariff.length !== 1 ||\r
      dialogs.some((d) => !['\u7A0E\u5219\u53F7\u9009\u62E9', '\u9884\u5BA1\u4EA7\u54C1\u9009\u62E9', '\u8865\u5145\u5546\u54C1\u4FE1\u606F'].includes(dialogTitle(d)))\r
    )\r
      return held('\u8BF7\u6838\u5B9E\u9884\u5BA1\u9009\u62E9\u5F39\u7A97')\r
    const panel = tariff[0]\r
    if (input.rejectItem) return cancel(panel, 'close-tariff')\r
    if (steps.includes('close-products')) return cancel(panel, 'close-tariff')\r
    if (evaluating) {\r
      if (all(document, '.el-message,[role=alert]').some((el) => text(el).includes('\u4E0D\u7B26\u5408\u4E2D\u56FD\u539F\u4EA7\u5224\u5B9A')))\r
        return {\r
          ...cancel(panel, 'close-tariff'),\r
          rejection: '\u7F51\u7AD9\u63D0\u793A\u5F53\u524D\u5546\u54C1\u4E0D\u7B26\u5408\u4E2D\u56FD\u539F\u4EA7\u5224\u5B9A\uFF0C\u672A\u52A0\u5165\u672C\u8BC1',\r
        }\r
      return { waiting: true, message: '\u7B49\u5F85\u7F51\u7AD9\u8FD4\u56DE\u539F\u4EA7\u5224\u5B9A\u7ED3\u679C' }\r
    }\r
    if (!steps.includes('pick-product')) {\r
      const group = all(panel, '.el-form-item').find((g) => text(g).includes('\u8BF7\u9009\u62E9\u9884\u5BA1\u4EA7\u54C1'))\r
      const find = buttons(group?.closest('.el-row') || panel, '\u9009\u62E9')\r
      if (find.length !== 1) return held('\u8BF7\u9009\u62E9\u672C\u9879\u9884\u5BA1\u4EA7\u54C1\uFF0C\u4FDD\u7559\u7A0E\u5219\u53F7\u9009\u62E9\u7A97\u53E3')\r
      return step('products', find[0], '\u9009\u62E9')\r
    }\r
    // The selected row already supplied HS and approval number. This dialog\r
    // displays a translated label, not a stable second copy of the row.\r
    const next = dialogTitle(panel) === '\u9884\u5BA1\u4EA7\u54C1\u9009\u62E9'\r
    const label = next ? '\u4E0B\u4E00\u6B65' : '\u63D0\u4EA4'\r
    const target = buttons(panel, label)\r
    return target.length === 1\r
      ? step(next ? 'next-product' : 'evaluate-product', target[0], label)\r
      : { waiting: true, message: '\u7B49\u5F85\u201C' + dialogTitle(panel) + '\u201D\u4E2D\u7684\u201C' + label + '\u201D\u6309\u94AE\u53EF\u7528' }\r
  }\r
  const dlg = one(dialogs, '\u5F53\u524D\u5236\u8BC1\u5F39\u7A97')\r
  if (!title || !text(dlg).includes(title)) stop('\u8BF7\u6253\u5F00' + title + '\u5F39\u7A97')\r
  if (continuous && !steps.includes('open')) return held('\u5DF2\u5B58\u5728\u672A\u5B8C\u6210\u7684\u5B50\u8868\uFF0C\u8BF7\u6838\u5B9E\u5F53\u524D\u8868\u5355\uFF0C\u4E0D\u8986\u76D6\u539F\u5185\u5BB9')\r
  const items = all(dlg, '.el-form-item')\r
  const field = (name, optional = false) => {\r
    const label = (el) => key(text(el.querySelector('.el-form-item__label') || { textContent: '' }))\r
    const exact = items.filter((el) => label(el) === key(name))\r
    const hits = exact.length ? exact : items.filter((el) => label(el).startsWith(key(name)))\r
    return !hits.length && optional ? null : one(hits, name)\r
  }\r
  const contains = (name, pattern) => {\r
    if (!pattern.test(content(field(name)))) stop('\u8BF7\u5148\u6838\u5BF9' + name + '\u53CA\u76F8\u5173\u5355\u4F4D\u6216\u9009\u9879')\r
  }\r
  let verifiedHS, term\r
  const pendingFields = []\r
  const combos = (group) =>\r
    all(group, '.el-select,[role=combobox]').filter(\r
      (el) => !el.parentElement.closest('.el-select,[role=combobox]'),\r
    )\r
  const choice = (box) =>\r
    norm(\r
      all(box, '.el-select__selected-item:not(.is-transparent),.el-select__tags-text')\r
        .map(text)\r
        .filter(Boolean)[0] || (box.matches('input') ? box.value : controls(box)[0]?.value),\r
    )\r
  const pickOption = (box, kind, accept) => {\r
    if (!box || !enabled(box) || select || confirming || steps.includes('choose-' + kind)) return null\r
    if (accept(choice(box))) return null\r
    if (!steps.includes('expand-' + kind))\r
      return step('expand-' + kind, box.querySelector('.el-select__wrapper,.el-input__wrapper') || box)\r
    const trigger = box.querySelector('[aria-controls]') || box\r
    const id = trigger.getAttribute('aria-controls')\r
    const root = id ? document.getElementById(id) : null\r
    const menus = root\r
      ? [root]\r
      : all(document, '.el-select-dropdown,[role=listbox]').filter(\r
          (el) => !el.querySelector('[role=listbox]'),\r
        )\r
    if (menus.length !== 1) return { waiting: true }\r
    const options = all(menus[0], '.el-select-dropdown__item,[role=option]').filter(\r
      (el) => enabled(el) && accept(text(el)),\r
    )\r
    if (!options.length && !input.confirmPicker) return { waiting: true }\r
    if (options.length !== 1) return held('\u672A\u552F\u4E00\u5339\u914D\u9009\u9879\uFF0C\u8BF7\u6838\u5B9E' + kind)\r
    return step('choose-' + kind, options[0])\r
  }\r
  const edits = [],\r
    verifiedFields = []\r
  if (op === 'invoice') {\r
    if (invoiceRows(document).some((tr) => !dlg.contains(tr))) stop('\u5DF2\u6709\u53D1\u7968\uFF0C\u8BF7\u4EBA\u5DE5\u6838\u5BF9')\r
    const currencyPattern = new RegExp('\\\\b' + currency + '\\\\b')\r
    const money = field('\u53D1\u7968\u5E01\u79CD')\r
    if (!steps.includes('choose-\u53D1\u7968\u5E01\u79CD') && !currencyPattern.test(content(money))) {\r
      const action = pickOption(combos(money)[0], '\u53D1\u7968\u5E01\u79CD', (v) => currencyPattern.test(v))\r
      if (action) return action\r
      stop('\u8BF7\u6838\u5B9E\u672C\u7968\u53D1\u7968\u5E01\u79CD')\r
    }\r
    const termGroup = field('\u4EF7\u683C\u6761\u6B3E', true)\r
    const selected = (termGroup ? content(termGroup) : '').split(/[^A-Z]+/).filter((v) => terms.test(v))\r
    if (selected.length) term = one([...new Set(selected)], '\u4EF7\u683C\u6761\u6B3E')\r
    if (steps.includes('choose-\u4EF7\u683C\u6761\u6B3E')) term = input.term\r
    if (input.term && term !== input.term && termGroup) {\r
      const action = pickOption(combos(termGroup)[0], '\u4EF7\u683C\u6761\u6B3E', (v) => v === input.term)\r
      if (action) return action\r
      if (term) stop('\u8BF7\u6838\u5B9E\u672C\u7968\u4EF7\u683C\u6761\u6B3E')\r
    }\r
    if (!term) pendingFields.push('\u4EF7\u683C\u6761\u6B3E')\r
  } else {\r
    term = input.invoiceTerm || invoiceRow(document)\r
    if (op === 'goods') {\r
      // Only dismiss an untouched empty dialog opened by this invocation.\r
      // Never discard a user's draft or a partially typed line.\r
      const rejectEmpty = (reason) => {\r
        if (initialGoods && !input.mayHaveInput && dialogTitle(dlg) === '\u8865\u5145\u5546\u54C1\u4FE1\u606F' && !input.rejectItem) {\r
          const cancel = buttons(dlg, '\u53D6\u6D88')\r
          const populated = controls(dlg).some(\r
            (el) =>\r
              !el.disabled &&\r
              !el.readOnly &&\r
              !el.closest('.el-select') &&\r
              !['radio', 'checkbox'].includes(el.type) &&\r
              el.value.trim(),\r
          )\r
          if (cancel.length === 1 && !populated)\r
            return { ...step('close-empty', cancel[0], '\u53D6\u6D88'), rejectItem: true, rejection: reason }\r
        }\r
        return { itemIssue: reason }\r
      }\r
      if (!openedHere && rows(document).some((tr) => !dlg.contains(tr) && sameProduct(cells(tr), line)))\r
        return { itemIssue: '\u672C\u7968\u5DF2\u6709\u540C PO\u3001ASIN \u7684\u5546\u54C1\uFF0C\u8BF7\u6838\u5BF9\u539F\u9879' }\r
      try {\r
        // Only a direct-entry form needs the HS field. After selection the\r
        // website owns the display value. Review the resulting goods grid once.\r
        if (!steps.includes('pick-product')) {\r
          const preapproved = field('\u8BF7\u9009\u62E9\u9884\u5BA1\u4EA7\u54C1', true)\r
          const product = preapproved || (!preferential && (field('\u5546\u54C1\u7A0E\u5219\u53F7', true) || field('\u7A0E\u5219\u53F7', true)))\r
          if (!product) return rejectEmpty('\u672A\u8BC6\u522B\u9884\u5BA1\u4EA7\u54C1\u6216\u5546\u54C1\u7A0E\u5219\u53F7\uFF0C\u8BF7\u6838\u5B9E\u672C\u9879 HS')\r
          const inputs = controls(product).filter((el) => !['radio', 'checkbox'].includes(el.type))\r
          verifiedHS = inputs.length === 1 ? inputs[0].value.trim() : '\u65E0\u6CD5\u552F\u4E00\u8BC6\u522B'\r
          if (initialGoods && preapproved && !verifiedHS && !input.rejectItem) {\r
            const choose = buttons(preapproved, '\u9009\u62E9')\r
            if (choose.length === 1) return step('products', choose[0], '\u9009\u62E9')\r
          }\r
          if (initialGoods && input.rejectItem && !verifiedHS && steps.includes('close-products')) {\r
            const close = buttons(dlg, '\u53D6\u6D88')\r
            if (\r
              close.length === 1 &&\r
              !controls(dlg).some(\r
                (e) => !e.disabled && !e.readOnly && !e.closest('.el-select') && e.value.trim(),\r
              )\r
            )\r
              return step('close-empty', close[0], '\u53D6\u6D88')\r
            return held('\u5F53\u524D\u5546\u54C1\u8868\u6709\u5F85\u6838\u5185\u5BB9\uFF0C\u4FDD\u7559\u73B0\u573A')\r
          }\r
          if (\r
            !preapproved &&\r
            verifiedHS === '' &&\r
            !inputs[0].disabled &&\r
            !inputs[0].readOnly &&\r
            ['text', 'textarea', 'tel'].includes(inputs[0].type) &&\r
            !inputs[0].closest('.el-select') &&\r
            (inputs[0].maxLength <= 0 || inputs[0].maxLength >= 6)\r
          ) {\r
            edits.push({ field: '\u5546\u54C1\u7A0E\u5219\u53F7', selector: css(inputs[0]), previous: inputs[0].value })\r
          } else if (verifiedHS !== line.hs) return rejectEmpty(hsError(line, verifiedHS))\r
        }\r
        if (preferential && !steps.includes('choose-decision') && !steps.includes('choose-\u4F18\u60E0\u7C7B\u578B')) {\r
          const group = field('\u4F18\u60E0\u7C7B\u578B', true) || field('\u539F\u4EA7\u5730\u6807\u51C6', true)\r
          const criterion = line.criterion\r
          if (group || criterion) {\r
            if (!group) return rejectEmpty('\u672A\u8BC6\u522B\u539F\u4EA7\u5730\u6807\u51C6\uFF0C\u8BF7\u6838\u5B9E\u672C\u9879')\r
            const values = [\r
              ...controls(group).map((e) => norm(e.value)),\r
              ...all(group, 'span:not(:has(*))').map(text),\r
            ].filter((v) => v && !v.startsWith('\u8BF7\u9009\u62E9') && !['\u4F18\u60E0\u7C7B\u578B', '\u539F\u4EA7\u5730\u6807\u51C6'].includes(v))\r
            if (!values.length && criterion) {\r
              const action = pickOption(combos(group)[0], '\u4F18\u60E0\u7C7B\u578B', (v) => v === criterion)\r
              if (action) return action\r
            }\r
            if (!values.length && !criterion) pendingFields.push('\u4F18\u60E0\u7C7B\u578B')\r
            if (criterion && !values.some((v) => v === criterion))\r
              return rejectEmpty('\u8BF7\u6838\u5B9E\u4F18\u60E0\u7C7B\u578B\u6216\u539F\u4EA7\u5730\u6807\u51C6' + (criterion ? ' ' + criterion : ''))\r
          }\r
        }\r
        for (const [name, kind, expected, pattern] of [\r
          ['\u8D27\u7269\u6570\u91CF/\u91CD\u91CF\u53CA\u5355\u4F4D', '\u6570\u91CF\u5355\u4F4D', 'PIECE(\u4E2A)', /\\bPIECES?\\b/],\r
          ['\u5305\u88C5\u4EF6\u6570\u53CA\u5355\u4F4D', '\u5305\u88C5\u5355\u4F4D', 'CARTON(\u7EB8\u7BB1)', /\\bCARTONS?\\b/],\r
          ['\u7B2C\u4E00\u6CD5\u5B9A\u6570\u91CF\u53CA\u5355\u4F4D', '\u7B2C\u4E00\u6CD5\u5B9A\u5355\u4F4D', '\u5343\u514B(035)', /\u5343\u514B|\\bKGS?\\b/],\r
          ['\u51C0\u91CD\u53CA\u5355\u4F4D', '\u51C0\u91CD\u5355\u4F4D', '\u5343\u514B(035)', /\u5343\u514B|\\bKGS?\\b/],\r
          ['\u6BDB\u91CD\u53CA\u5355\u4F4D', '\u6BDB\u91CD\u5355\u4F4D', '\u5343\u514B(035)', /\u5343\u514B|\\bKGS?\\b/],\r
        ]) {\r
          if (steps.includes('choose-' + kind) || !fields.some((f) => f.field === name)) continue\r
          const group = field(name, true)\r
          if (!group) continue\r
          const unit = combos(group).find(\r
            (el) => enabled(el) && !el.querySelector('.el-select__wrapper.is-disabled'),\r
          )\r
          if (initialGoods && unit && !pattern.test(choice(unit))) {\r
            const action = pickOption(unit, kind, (v) => key(v) === key(expected))\r
            if (action) return action\r
          }\r
          contains(name, pattern)\r
        }\r
      } catch (error) {\r
        return rejectEmpty(error.message)\r
      }\r
    } else {\r
      // CCPIT renders empty selectors first, then populates default ports.\r
      if (continuous && !select && !confirming && !input.confirmPicker) {\r
        const origin = field('\u8D77\u8FD0\u5730/\u8D77\u8FD0\u6E2F', true)\r
        const initial = origin && combos(origin)[0]\r
        if (initial && (!choice(initial) || choice(initial).startsWith('\u8BF7\u9009\u62E9'))) return { waiting: true }\r
      }\r
      const portMatch = (expected) => (v) => norm(v).split(/[\uFF08(]/)[0].trim() === norm(expected)\r
      for (const [label, country, port] of [\r
        ['\u8D77\u8FD0\u5730/\u8D77\u8FD0\u6E2F', 'CHINA', input.from],\r
        ['\u76EE\u7684\u5730/\u76EE\u7684\u6E2F', input.country, input.port],\r
      ]) {\r
        const group = field(label, true)\r
        if (!group) continue\r
        const selectors = combos(group)\r
        if (selectors.length !== 2) continue\r
        for (const [idx, want] of [\r
          [0, country],\r
          [1, port],\r
        ]) {\r
          if (!want) continue\r
          const action = pickOption(selectors[idx], label.split('/')[idx], portMatch(want))\r
          if (action) return action\r
        }\r
      }\r
      if (input.route && !steps.includes('choose-\u8FD0\u8F93\u65B9\u5F0F')) {\r
        const mode = field('\u8FD0\u8F93\u65B9\u5F0F')\r
        const action = pickOption(combos(mode)[0], '\u8FD0\u8F93\u65B9\u5F0F', (v) => v === 'BY SEA')\r
        if (action) return action\r
        contains('\u8FD0\u8F93\u65B9\u5F0F', /BY SEA/)\r
      }\r
      const routeValue = norm(one(controls(field('\u8FD0\u8F93\u8DEF\u7EBF')), '\u8FD0\u8F93\u8DEF\u7EBF').value)\r
      const parts = routeValue.split(/\\s+TO\\s+/)\r
      const hasPort = (text, port) => (' ' + text.replace(/[,()]/g, ' ') + ' ').includes(' ' + port + ' ')\r
      if (!routeValue && !select && !confirming) return { waiting: true }\r
      if (parts.length !== 2 || !hasPort(parts[0], input.from) || !hasPort(parts[1], input.port)) {\r
        if (continuous && !select && !confirming && !input.confirmPicker) return { waiting: true }\r
        stop('\u8BF7\u5148\u5728\u7F51\u7AD9\u9009\u62E9\u6B63\u786E\u7684\u8D77\u8FD0\u6E2F\u548C\u76EE\u7684\u6E2F')\r
      }\r
    }\r
  }\r
  // Use only the date picker owned by the current field. CCPIT also renders\r
  // neighbouring months, other form calendars and hidden footer actions.\r
  const dateAction = (box, f) => {\r
    const id = box.getAttribute('aria-controls')\r
    const panel = id && document.getElementById(id)\r
    const expanded = box.getAttribute('aria-expanded') === 'true'\r
    const opened = panel && panel.matches('.el-picker__popper') && visible(panel)\r
    const value = box.value.trim()\r
    if (value === f.value && !expanded && !opened) return\r
    const waitFor = (message) => ({ field: f.field, message })\r
    const clickOn = (kind, el) => ({ field: f.field, ...step('calendar-' + kind, el) })\r
    if (steps.includes('calendar-day'))\r
      return waitFor(f.field + '\u5E94\u4E3A ' + f.value + '\uFF0C\u9875\u9762\u4E3A' + (value || '\u7A7A') + '\uFF0C\u8BF7\u6838\u5B9E\u65E5\u5386\u662F\u5426\u5DF2\u786E\u8BA4')\r
    if (!opened) {\r
      if (expanded || steps.includes('calendar-open')) return waitFor('\u7B49\u5F85' + f.field + '\u65E5\u5386\u5C55\u5F00')\r
      // Hover reveals the clear button. In a narrow pane that can shrink the\r
      // text input to zero between mouse move and mouse down. The icon stays put.\r
      const wrapper = box.closest('.el-input__wrapper')\r
      const icon = wrapper && all(wrapper, '.el-input__prefix .el-input__icon')[0]\r
      return clickOn('open', icon || wrapper || box.closest('.el-date-editor--date'))\r
    }\r
    const labels = all(panel, '.el-date-picker__header-label').map(text)\r
    const y = labels.find((v) => /^\\d{4}\\s*\u5E74$/.test(v))\r
    const m = labels.find((v) => /^\\d{1,2}\\s*\u6708$/.test(v))\r
    if (!y || !m) return waitFor('\u672A\u8BC6\u522B' + f.field + '\u65E5\u5386\u7684\u5E74\u6708')\r
    const year = parseInt(y, 10),\r
      month = parseInt(m, 10)\r
    const [toYear, toMonth, toDay] = f.value.split('-').map(Number)\r
    const difference = (toYear - year) * 12 + toMonth - month\r
    if (difference) {\r
      const arrow =\r
        Math.abs(difference) >= 12\r
          ? difference < 0\r
            ? '\u524D\u4E00\u5E74'\r
            : '\u540E\u4E00\u5E74'\r
          : difference < 0\r
            ? '\u4E0A\u4E2A\u6708'\r
            : '\u4E0B\u4E2A\u6708'\r
      const buttons = all(panel, 'button[aria-label="' + arrow + '"]').filter(enabled)\r
      if (buttons.length !== 1) return waitFor('\u65E0\u6CD5\u5207\u6362' + f.field + '\u7684\u65E5\u5386\u6708\u4EFD')\r
      return clickOn('move-' + year + '-' + month, buttons[0])\r
    }\r
    const days = all(\r
      panel,\r
      'table.el-date-table td.available:not(.disabled):not(.prev-month):not(.next-month)',\r
    ).filter((td) => enabled(td) && text(td) === String(toDay))\r
    if (days.length !== 1) return waitFor(f.field + ' ' + f.value + ' \u5728\u5F53\u524D\u65E5\u5386\u4E2D\u4E0D\u53EF\u9009')\r
    return clickOn('day', days[0].querySelector('.el-date-table-cell__text') || days[0])\r
  }\r
  let calendar\r
  for (const f of fields) {\r
    if (f.field === '\u5546\u54C1\u7A0E\u5219\u53F7') {\r
      if (verifiedHS === line.hs) verifiedFields.push(f.field)\r
      continue\r
    }\r
    if (f.fobOnly && term !== 'FOB') continue\r
    let box\r
    try {\r
      const group = field(f.field, f.optional)\r
      if (!group) continue\r
      box = one(\r
        controls(group).filter(\r
          (el) => !el.closest('.el-select') && !['radio', 'checkbox', 'hidden'].includes(el.type),\r
        ),\r
        f.field + '\u8F93\u5165\u6846',\r
      )\r
    } catch (error) {\r
      if (op === 'goods') return { itemIssue: error.message }\r
      throw error\r
    }\r
    const datePicker =\r
      (f.field === '\u53D1\u7968\u65E5\u671F' || f.field === '\u63D0\u5355/\u8FD0\u8F93\u65E5\u671F') && box.closest('.el-date-editor--date')\r
    if (datePicker && !edits.length && !confirming && !box.disabled) calendar = dateAction(box, f)\r
    if (matchesValue(box.value, f.value, f.numeric)) {\r
      verifiedFields.push(f.field)\r
      continue\r
    }\r
    if (\r
      (box.readOnly && !datePicker) ||\r
      box.disabled ||\r
      !['text', 'textarea', 'search', 'tel', 'number'].includes(box.type) ||\r
      (box.maxLength > 0 && box.maxLength < f.value.length) ||\r
      (/[\\r\\n]/.test(f.value) && box.localName !== 'textarea')\r
    ) {\r
      if (op === 'goods') return { itemIssue: f.field + ' \u4E0D\u53EF\u81EA\u52A8\u586B\u5199\uFF0C\u8BF7\u6838\u5BF9\u8BE5\u9879' }\r
      stop(f.field + '\u4E0D\u53EF\u81EA\u52A8\u586B\u5199\uFF0C\u8BF7\u5148\u624B\u5DE5\u6838\u5BF9')\r
    }\r
    edits.push({ field: f.field, selector: css(box), previous: box.value })\r
  }\r
  if (calendar && !select) return { edits, verifiedFields, term, pendingFields, calendar }\r
  selectInput(edits)\r
  if (confirming && continuous && !edits.length && !pendingFields.length && steps.includes('open')) {\r
    const ok = buttons(dlg, '\u786E\u5B9A')\r
    if (dialogTitle(dlg) !== title || all(dlg, '.is-error,.el-form-item__error').length)\r
      return held('\u8BF7\u6838\u5B9E\u5F53\u524D\u5B50\u8868\u7684\u5FC5\u586B\u9879')\r
    if (op === 'invoice' && !ok.length && dlg.matches('.el-dialog')) {\r
      const save = buttons(dlg, '\u4FDD\u5B58')\r
      const formEl = save[0]?.closest('form.el-form')\r
      if (\r
        save.length === 1 &&\r
        save[0].matches('button.el-button--primary') &&\r
        formEl &&\r
        dlg.contains(formEl) &&\r
        buttons(formEl, '\u53D6\u6D88').length === 1 &&\r
        ['\u53D1\u7968\u53F7', '\u53D1\u7968\u65E5\u671F', '\u53D1\u7968\u91D1\u989D'].every(\r
          (name) => verifiedFields.includes(name) && formEl.contains(field(name)),\r
        )\r
      ) {\r
        return { next: { kind: 'confirm-invoice', selector: css(save[0], true), label: '\u4FDD\u5B58' } }\r
      }\r
    }\r
    if (ok.length !== 1) return held('\u672A\u8BC6\u522B\u5F53\u524D\u5B50\u8868\u7684\u786E\u8BA4\u6309\u94AE\uFF0C\u4FDD\u7559\u5DF2\u586B\u5185\u5BB9')\r
    return { ...step('confirm-child', ok[0], '\u786E\u5B9A'), verifiedHS }\r
  }\r
  return { edits, verifiedFields, term, pendingFields, ...(verifiedHS ? { verifiedHS } : {}) }\r
}\r
`;
  }
});

// shang-ang/co-workbench/src/index.ts
var index_exports = {};
__export(index_exports, {
  default: () => index_default
});
module.exports = __toCommonJS(index_exports);
var import_plugins = require("@dabi/plugins");

// shang-ang/co-workbench/src/manifest.ts
var manifest = {
  schemaVersion: 1,
  packageId: "shang-ang-co-workbench",
  displayName: "\u4E0A\u6602\u539F\u4EA7\u5730\u8BC1",
  version: "0.3.10",
  platform: "shang-ang",
  sites: ["declare.ecoccpit.net"],
  pages: [{ id: "shang-ang-co-workbench", path: "src/index.ts", type: "generic", docs: "README.md" }]
};

// shang-ang/co-workbench/src/contracts.mjs
var import_node_crypto = require("node:crypto");

// shang-ang/co-workbench/core/text.mjs
function check(condition, message) {
  if (!condition) throw new Error(message);
}
function monetary(amount, currency) {
  return !currency || currency === "USD" ? { usd: amount } : { amount, currency };
}
var totalAmount = (summary) => summary.usd ?? summary.amount ?? null;
var validTerm = (term) => /^(?:EXW|FCA|CPT|CIP|DAP|DPU|DDP|FAS|FOB|CFR|CIF|DAT)$/.test(term);
function subtotal(lines, currency) {
  const total = (k, scale = 1) => lines.reduce((n, x) => n + Math.round(x[k] * scale), 0) / scale;
  return {
    items: lines.length,
    qty: total("qty"),
    boxes: total("boxes"),
    net: total("net", 1e4),
    gross: total("gross", 1e4),
    ...monetary(total("amount", 100), currency)
  };
}
var small = "ZERO ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT NINE TEN ELEVEN TWELVE THIRTEEN FOURTEEN FIFTEEN SIXTEEN SEVENTEEN EIGHTEEN NINETEEN".split(
  " "
);
var tens = "- - TWENTY THIRTY FORTY FIFTY SIXTY SEVENTY EIGHTY NINETY".split(" ");
function words(n) {
  check(Number.isSafeInteger(n) && n >= 1 && n < 1e6, "\u603B\u7BB1\u6570\u9700\u5728 1 \u81F3 999999 \u4E4B\u95F4");
  if (n < 20) return small[n];
  if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? "-" + small[n % 10] : "");
  const unit = n < 1e3 ? 100 : 1e3, rem = n % unit;
  return words(Math.floor(n / unit)) + (unit === 100 ? " HUNDRED" : " THOUSAND") + (rem ? (rem < 100 ? " AND " : " ") + words(rem) : "");
}
var count = (n, label2) => n + label2 + (n === 1 ? "" : "S");
function describe(c, p, d, last, total) {
  const description = [
    count(c.qty, "PIECE") + "," + count(p.boxes, "CARTON"),
    d.longName,
    "SKU:" + c.sku,
    "ASIN:" + c.asin
  ];
  if (last)
    description.push("TOTAL\uFF1A" + words(total) + "(" + total + ")CARTON" + (total === 1 ? "" : "S") + " ONLY");
  return description.join("\n");
}

// shang-ang/co-workbench/core/agreements.mjs
var paths = {
  fx: "/origin-certificate/fx-origin-certificate",
  co: "/origin-certificate/co-origin-certificate",
  pa: "/origin-certificate/pa-origin-certificate",
  tr: "/origin-certificate/tr-origin-certificate"
};
var listPaths = Object.values(paths);
var forms = /* @__PURE__ */ new Map();
var key = (v) => String(v ?? "").normalize("NFKC").toUpperCase().replace(/[\s—–-]+/g, "");
function register(code, name, aliases = [], family = "fx", extra = {}) {
  const form = { code, name, family, list: paths[family], ...extra };
  for (const v of [code, name, ...aliases]) forms.set(key(v), form);
  return form;
}
var chafta = register(
  "CAU",
  "\u4E2D\u56FD-\u6FB3\u5927\u5229\u4E9A\u81EA\u8D38\u534F\u5B9A",
  ["ChAFTA", "\u4E2D\u6FB3", "\u4E2D\u6FB3\u81EA\u8D38\u534F\u5B9A", "\u4E2D\u56FD-\u6FB3\u5927\u5229\u4E9A\u81EA\u8D38\u534F\u8BAE"],
  "fx",
  { maxItems: 20 }
);
register(
  "CO",
  "\u975E\u4F18\u60E0\u539F\u4EA7\u5730\u8BC1\u4E66",
  [
    "\u4E00\u822C\u539F\u4EA7\u5730\u8BC1",
    "\u4E00\u822C\u539F\u4EA7\u5730\u8BC1\u4E66",
    "\u666E\u901A\u539F\u4EA7\u5730\u8BC1",
    "\u666E\u901A\u539F\u4EA7\u5730\u8BC1\u4E66",
    "\u975E\u4F18\u60E0\u539F\u4EA7\u5730\u8BC1",
    "\u975E\u4F18\u60E0",
    "\u4E00\u822CCO",
    "\u666E\u901ACO",
    "NON-PREFERENTIAL CO"
  ],
  "co"
);
register("PA", "\u52A0\u5DE5\u88C5\u914D\u8BC1\u4E66", ["\u52A0\u5DE5\u88C5\u914D", "\u52A0\u5DE5\u88C5\u914D\u8BC1"], "pa");
register("TR", "\u8F6C\u53E3\u8BC1\u4E66", ["\u8F6C\u53E3", "\u8F6C\u53E3\u8BC1"], "tr");
register("RCEP", "\u533A\u57DF\u5168\u9762\u7ECF\u6D4E\u4F19\u4F34\u5173\u7CFB\u534F\u5B9A", ["RCEP\u539F\u4EA7\u5730\u8BC1\u4E66", "RCEP\u539F\u4EA7\u5730\u8BC1"]);
register("FORM E", "\u4E2D\u56FD-\u4E1C\u76DF\u81EA\u8D38\u534F\u5B9A", ["\u4E1C\u76DF", "\u4E2D\u56FD\u4E1C\u76DF", "\u4E1C\u76DFFORM E", "ACFTA"]);
register("APTA", "\u4E9A\u592A\u8D38\u6613\u534F\u5B9A");
register("ECFA", "\u6D77\u5CE1\u4E24\u5CB8\u7ECF\u6D4E\u5408\u4F5C\u6846\u67B6\u534F\u8BAE");
register("CADEPA", "\u4E2D\u56FD-\u521A\u679C\u5171\u548C\u56FDCADEPA\u539F\u4EA7\u5730\u8BC1\u4E66");
register("\u80CC\u5BF9\u80CC\u8BC1\u660E", "\u80CC\u5BF9\u80CC\u8BC1\u660E", ["RCEP\u80CC\u5BF9\u80CC\u8BC1\u660E"]);
for (const [country, short] of [
  ["\u5DF4\u57FA\u65AF\u5766", "\u4E2D\u5DF4"],
  ["\u65B0\u52A0\u5761", "\u4E2D\u56FD\u65B0\u52A0\u5761"],
  ["\u97E9\u56FD", "\u4E2D\u97E9"],
  ["\u67EC\u57D4\u5BE8", "\u4E2D\u67EC"],
  ["\u745E\u58EB", "\u4E2D\u745E"],
  ["\u51B0\u5C9B", "\u4E2D\u51B0"],
  ["\u683C\u9C81\u5409\u4E9A", "\u4E2D\u683C"],
  ["\u79D8\u9C81", "\u4E2D\u79D8"],
  ["\u54E5\u65AF\u8FBE\u9ECE\u52A0", "\u4E2D\u56FD\u54E5\u65AF\u8FBE\u9ECE\u52A0"],
  ["\u667A\u5229", "\u4E2D\u667A"],
  ["\u65B0\u897F\u5170", "\u4E2D\u56FD\u65B0\u897F\u5170"],
  ["\u6BDB\u91CC\u6C42\u65AF", "\u4E2D\u56FD\u6BDB\u91CC\u6C42\u65AF"],
  ["\u5C3C\u52A0\u62C9\u74DC", "\u4E2D\u56FD\u5C3C\u52A0\u62C9\u74DC"],
  ["\u5384\u74DC\u591A\u5C14", "\u4E2D\u5384"],
  ["\u585E\u5C14\u7EF4\u4E9A", "\u4E2D\u585E"],
  ["\u9A6C\u5C14\u4EE3\u592B", "\u4E2D\u56FD\u9A6C\u5C14\u4EE3\u592B"],
  ["\u6D2A\u90FD\u62C9\u65AF", "\u4E2D\u6D2A"]
]) {
  const name = "\u4E2D\u56FD-" + country + "\u81EA\u8D38\u534F\u5B9A";
  register(name, name, [short, short + "\u81EA\u8D38\u534F\u5B9A", "\u4E2D\u56FD" + country, "\u4E2D\u56FD" + country + "\u81EA\u7531\u8D38\u6613\u534F\u5B9A"]);
}
var subtypes = {
  "FORM E": "CAS",
  TR: "TRANSIT",
  \u80CC\u5BF9\u80CC\u8BC1\u660E: "BTOB",
  CADEPA: "CCG",
  \u5DF4\u57FA\u65AF\u5766: "CPK",
  \u65B0\u52A0\u5761: "CSG",
  \u97E9\u56FD: "CKR",
  \u67EC\u57D4\u5BE8: "CKH",
  \u745E\u58EB: "CCH",
  \u51B0\u5C9B: "CIS",
  \u683C\u9C81\u5409\u4E9A: "CGE",
  \u79D8\u9C81: "CPE",
  \u54E5\u65AF\u8FBE\u9ECE\u52A0: "CCR",
  \u667A\u5229: "CCL",
  \u65B0\u897F\u5170: "CNZ",
  \u6BDB\u91CC\u6C42\u65AF: "CMU",
  \u5C3C\u52A0\u62C9\u74DC: "CNI",
  \u5384\u74DC\u591A\u5C14: "CEC",
  \u585E\u5C14\u7EF4\u4E9A: "CSE",
  \u9A6C\u5C14\u4EE3\u592B: "CMA",
  \u6D2A\u90FD\u62C9\u65AF: "CHO"
};
for (const form of new Set(forms.values())) {
  form.subtype = subtypes[form.code.replace(/^中国-(.*)自贸协定$/, "$1")] ?? form.code;
  forms.set(key(form.subtype), form);
}
var lookupForm = (value) => forms.get(key(value));
var siteForms = [...new Set(forms.values())].map(({ code, name }) => ({ code, name }));
var australianPorts = /* @__PURE__ */ new Set([
  "SYDNEY",
  "MELBOURNE",
  "BRISBANE",
  "FREMANTLE",
  "ADELAIDE",
  "DARWIN",
  "PERTH"
]);
var portName = (to) => to?.split(",")[0].trim();
var isAustralianImporter = (importer) => /\bAUSTRALIA\b/i.test(importer);
function candidateForm(importer, destinations, requested) {
  const form = requested === void 0 ? chafta : lookupForm(requested);
  if (form !== chafta) return form ?? null;
  return isAustralianImporter(importer) && destinations.length && destinations.every(
    (to) => australianPorts.has(portName(to)) || portName(to) && /,\s*AUSTRALIA$/.test(to)
  ) ? chafta : null;
}
var checkOnlyReason = "\u8BC1\u578B\u6216\u76EE\u7684\u5730\u672A\u80FD\u786E\u8BA4\uFF0C\u4FDD\u7559\u4E09\u8868\u7ED3\u679C\uFF0C\u8BF7\u6838\u5B9E\u672C\u7968\u5236\u8BC1\u6A21\u677F";
function routeFor(form, r) {
  const port = portName(r.to);
  return {
    ...r,
    port,
    ...form === chafta ? { text: "FROM " + r.from + " CHINA TO " + port + " AUSTRALIA BY SEA" } : {}
  };
}

// shang-ang/co-workbench/src/contracts.mjs
var operations = ["lookup", "search", "invoice", "route", "goods", "review"];
var valid = (value, precision = 0) => Number.isSafeInteger(Math.round(value * 10 ** precision)) && Number.isFinite(value) && value > 0 && Math.abs(value * 10 ** precision - Math.round(value * 10 ** precision)) < 1e-6;
var label = (v) => typeof v === "string" && v.trim() && v.length <= 500 && !/[\x00-\x1f\x7f]/.test(v);
var date = (v) => /^\d{4}-\d\d-\d\d$/.test(v) && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().startsWith(v);
function certificateDigest(certificate) {
  return (0, import_node_crypto.createHash)("sha256").update(JSON.stringify(certificate)).digest("hex");
}
function parse(op, input) {
  check(
    operations.includes(op) && input && (input.interaction === void 0 || input.interaction === "native") && Object.keys(input).every(
      (k) => ["draft", "line", "digest", "certificate", "continuous", "interaction"].includes(k)
    ),
    "\u64CD\u4F5C\u6216\u53C2\u6570\u65E0\u6548"
  );
  const { certificate: c, digest, draft, line } = input;
  check(c && digest === certificateDigest(c), "\u6838\u5BF9\u6570\u636E\u7248\u672C\u4E0D\u7B26");
  check(draft === ["invoice", "route", "goods"].includes(op), "\u672A\u6388\u6743\u8349\u7A3F\u586B\u5199");
  check(input.continuous === void 0 || input.continuous === true && draft, "\u8FDE\u7EED\u5236\u8BC1\u9700\u8981\u8349\u7A3F\u6388\u6743");
  check(
    typeof c.invoice === "string" && /^[A-Z0-9][A-Z0-9._/-]{1,79}$/.test(c.invoice) && date(c.date),
    "\u53D1\u7968\u53F7\u6216\u65E5\u671F\u5F02\u5E38"
  );
  const { lines, summary: s, route: r } = c;
  const legacy = c.profile === "ChAFTA / USD / FOB / BY SEA / PIECES" && !!r;
  const form = legacy ? chafta : lookupForm(c.profile);
  check(
    form && (legacy || form.code === c.profile) && (form !== chafta || isAustralianImporter(c.importer)),
    checkOnlyReason
  );
  const currency = c.currency ?? "USD";
  check(
    Intl.supportedValuesOf("currency").includes(currency) && (currency === "USD" ? s.currency === void 0 && s.amount === void 0 : s.currency === currency && s.usd === void 0) && (c.term == null || validTerm(c.term)),
    "\u672C\u7968\u91D1\u989D\u5E01\u79CD\u6216\u4EF7\u683C\u6761\u6B3E\u5F02\u5E38"
  );
  const amount = totalAmount(s);
  if (c.importerName || c.importerAddress)
    check(
      label(c.importerName) && label(c.importerAddress) && c.importerName + " " + c.importerAddress === c.importer,
      "\u8FDB\u53E3\u5546\u540D\u79F0\u4E0E\u5730\u5740\u4E0D\u4E00\u81F4"
    );
  check(
    [c.exporter, c.importer, c.address].every(label) && (r === null || [r.from, r.to, r.port, r.vessel].every(label) && date(r.etd) && r.date === c.date && candidateForm(c.importer, [r.to], form.code) === form && portName(r.to) === r.port && r.text === routeFor(form, r).text),
    "\u62AC\u5934\u6216\u8FD0\u8F93\u4FE1\u606F\u4E0D\u5B8C\u6574"
  );
  const { problems, readySummary } = c;
  check(
    Array.isArray(lines) && lines.length >= 1 && valid(s.items) && (!form.maxItems || s.items <= form.maxItems) && Array.isArray(problems) && readySummary,
    "\u9879\u6570\u5F02\u5E38"
  );
  check(
    op === "goods" ? valid(line) && lines.some((x) => x.seq === line) : line === 0,
    "\u5546\u54C1\u9879\u6B21\u65E0\u6548\u6216\u8BE5\u9879\u5F85\u590D\u6838"
  );
  const gaps = problems.filter((x) => x.line);
  const numbers = [...lines.map((x) => x.seq), ...gaps.map((x) => x.line)].sort((a, b) => a - b);
  check(numbers.length === s.items && numbers.every((n, i) => n === i + 1), "\u539F\u53D1\u7968\u9879\u6B21\u7F3A\u6F0F\u6216\u91CD\u590D");
  check(r || problems.length, "\u7F3A\u5C11\u8FD0\u8F93\u4FE1\u606F");
  if (op === "route") check(r, "\u822A\u7EBF\u5F85\u6838\u5B9E");
  if (draft || op === "review") check(valid(amount, 2), "\u7F3A\u5C11\u6574\u7968\u53D1\u7968\u91D1\u989D");
  if (op === "invoice") check(c.invoiceVerified === true, "\u6574\u7968\u53D1\u7968\u91D1\u989D\u5C1A\u672A\u6838\u5B9E");
  if (!c.invoiceVerified) check(problems.length, "\u7F3A\u5C11\u53D1\u7968\u91D1\u989D\u5F02\u5E38\u8BF4\u660E");
  const totals = subtotal(lines, currency);
  check(
    Object.keys(totals).every((k) => totals[k] === readySummary[k]),
    "\u53EF\u5904\u7406\u5546\u54C1\u5C0F\u8BA1\u5F02\u5E38"
  );
  if (!problems.length)
    check(
      Object.keys(totals).every((k) => totals[k] === s[k]),
      "\u5236\u8BC1\u5408\u8BA1\u5F02\u5E38"
    );
  if (c.invoiceVerified) {
    const pendingCents = gaps.reduce((v, x) => v + (valid(x.amount, 2) ? Math.round(x.amount * 100) : NaN), 0);
    check(
      Math.round(totalAmount(totals) * 100) + pendingCents === Math.round(amount * 100),
      "\u6574\u7968\u53D1\u7968\u91D1\u989D\u4E0E\u660E\u7EC6\u4E0D\u7B26"
    );
  }
  const seen = /* @__PURE__ */ new Set();
  for (const [i, x] of lines.entries()) {
    const key2 = JSON.stringify([x.po, x.asin]);
    check(
      !seen.has(key2) && (!i || x.seq > lines[i - 1].seq) && [x.sku, x.asin, x.po, x.shortName, x.longName].every(label) && (x.criterion == null || label(x.criterion)) && typeof x.hs === "string" && /^\d{6}$/.test(x.hs) && valid(x.source?.co) && typeof x.source.hsCell === "string" && /^[A-Z]{1,3}[1-9]\d*$/.test(x.source.hsCell) && Number(x.source.hsCell.replace(/^[A-Z]+/, "")) === x.source.co,
      "\u5546\u54C1\u91CD\u590D\u6216\u6807\u8BC6\u5F02\u5E38"
    );
    seen.add(key2);
    check(
      valid(x.qty) && valid(x.boxes) && valid(x.net, 4) && valid(x.gross, 4) && x.net <= x.gross && valid(x.price, 4) && valid(x.amount, 2) && Number.isSafeInteger(x.qty * Math.round(x.price * 1e4)) && Math.round(x.qty * Math.round(x.price * 1e4) / 100) === Math.round(x.amount * 100),
      "\u6570\u91CF\u6216\u4EF7\u683C\u5F02\u5E38"
    );
    check(
      x.description === describe(x, x, x, !problems.length && x.seq === s.items, s.boxes) && x.marks === "PO:" + x.po,
      "\u551B\u5934\u6216\u8D27\u63CF\u6709\u8BEF"
    );
  }
  return {
    line,
    certificate: c,
    digest,
    draft,
    ...input.continuous ? { continuous: true } : {}
  };
}
function targets(op, c, line) {
  const string = (field, value) => ({ field, value: String(value) });
  const number = (field, value) => ({ ...string(field, value), numeric: true });
  if (op === "search") return [string("\u53D1\u7968\u53F7\u7801", c.invoice)];
  if (op === "header")
    return [
      string("\u51FA\u53E3\u5546\u540D\u79F0", c.exporter),
      string("\u51FA\u53E3\u5546\u5730\u5740", c.address),
      string(
        "\u5236\u9020\u5546",
        "NANTONG XINXIN SPORTS PRODUCTS CO.,LTD. GROUP 7,HONGQIAO VILLAGE,XINDIAN TOWN,RUDONG COUNTY,CHINA"
      ),
      string("\u8FDB\u53E3\u5546", c.importer),
      ...c.importerName ? [string("\u8FDB\u53E3\u5546\u540D\u79F0", c.importerName), string("\u8FDB\u53E3\u5546\u5730\u5740", c.importerAddress)] : []
    ];
  if (op === "invoice")
    return [
      string("\u53D1\u7968\u53F7", c.invoice),
      string("\u53D1\u7968\u65E5\u671F", c.date),
      number("\u53D1\u7968\u91D1\u989D", totalAmount(c.summary))
    ];
  if (op === "route")
    return [string("\u8FD0\u8F93\u5DE5\u5177\u7F16\u53F7\uFF08\u4E00\u7A0B\uFF09", c.route.vessel), string("\u63D0\u5355/\u8FD0\u8F93\u65E5\u671F", c.route.etd)];
  if (op !== "goods") return [];
  const x = c.lines.find((x2) => x2.seq === line);
  check(x, "\u8BE5\u5546\u54C1\u5F85\u590D\u6838\uFF0C\u4E0D\u53EF\u586B\u5165");
  const family = lookupForm(c.profile)?.family ?? "fx";
  const optional = (target) => ({ ...target, optional: true });
  return [
    ...family === "fx" ? [] : [string("\u5546\u54C1\u7A0E\u5219\u53F7", x.hs)],
    ...family === "fx" ? [string("\u51FA\u53E3\u5546\u54C1\u82F1\u6587\u540D\u79F0", x.shortName)] : [optional(string("\u51FA\u53E3\u5546\u54C1\u82F1\u6587\u540D\u79F0", x.shortName))],
    number("\u8D27\u7269\u6570\u91CF/\u91CD\u91CF\u53CA\u5355\u4F4D", x.qty),
    number("\u5305\u88C5\u4EF6\u6570\u53CA\u5355\u4F4D", x.boxes),
    ...family === "fx" ? [optional(number("\u7B2C\u4E00\u6CD5\u5B9A\u6570\u91CF\u53CA\u5355\u4F4D", x.net))] : [optional(number("\u51C0\u91CD\u53CA\u5355\u4F4D", x.net)), optional(number("\u6BDB\u91CD\u53CA\u5355\u4F4D", x.gross))],
    number("\u5546\u54C1\u5355\u4EF7", x.price),
    number("\u5546\u54C1\u53D1\u7968\u91D1\u989D", x.amount),
    ...(!c.term || c.term === "FOB") && (!c.currency || c.currency === "USD") ? [{ ...optional(number("\u5546\u54C1FOB\u91D1\u989D", x.amount)), fobOnly: true }] : [],
    string("\u6587\u5B57\u551B\u5934", x.marks),
    string("\u8D27\u7269\u63CF\u8FF0", x.description)
  ];
}

// shang-ang/co-workbench/src/workflow.ts
var import_node_crypto2 = require("node:crypto");
var import_promises = require("node:timers/promises");
var inspectionTimeout = 12e3;
function inspectionScript(source2, input) {
  const expires = Date.now() + inspectionTimeout;
  return `(() => {
    const module = { exports: {} }
    ${source2}
    return module.exports(${JSON.stringify(input)}, { assertActive() {
      if (Date.now() >= ${expires}) throw Error('\u5236\u8BC1\u9875\u9762\u68C0\u67E5\u8D85\u65F6')
    } })
  })()`;
}
var receiptSource = `module.exports = (_, context) => {
  context.assertActive()
  return location.origin === 'https://declare.ecoccpit.net' && location.pathname === '/'
}`;
var ItemProblem = class extends Error {
};
function requireValue(ok, msg) {
  if (!ok) throw Error(msg);
}
async function prepareSearch(probe, signal) {
  const started = Date.now();
  let readyBy = started + 12e3;
  let loginBy;
  let navigated = false;
  const pause = (state, message) => ({
    state,
    message,
    records: [],
    filtered: false
  });
  let page2 = await probe();
  while (page2.gate) {
    const now = Date.now();
    if (page2.gate === "blocked") return pause("check-page", page2.message || "\u8BF7\u6838\u5B9E\u539F\u9875\u9762");
    if (page2.gate === "login") {
      if (loginBy === void 0) {
        navigated = false;
        loginBy = Math.min(started + 7e4, now + 6e4);
      }
      if (now >= loginBy)
        return pause(
          "login-required",
          "\u8BF7\u5728\u8FBE\u6BD4\u5F53\u524D\u5236\u8BC1\u6807\u7B7E\u5B8C\u6210\u767B\u5F55\uFF0C\u767B\u5F55\u540E\u7528\u539F\u4EFB\u52A1\u7EE7\u7EED\u67E5\u91CD\uFF0C\u65E0\u9700\u624B\u52A8\u8FDB\u5165\u5217\u8868"
        );
      readyBy = now + 12e3;
    } else if (now >= Math.min(started + 82e3, readyBy)) {
      return pause("list-not-ready", "\u672A\u7B49\u5230\u672C\u7968\u5217\u8868\u548C\u53D1\u7968\u67E5\u8BE2\u63A7\u4EF6\u5C31\u7EEA\uFF0C\u672A\u6267\u884C\u67E5\u8BE2\uFF0C\u8BF7\u6838\u5B9E\u9875\u9762\u6216\u6743\u9650");
    } else if (page2.gate === "redirect") {
      if (navigated || !page2.from || !(page2.from === "/home" || listPaths.includes(page2.from)))
        return pause("check-page", "\u7F51\u7AD9\u672A\u505C\u7559\u5728\u672C\u7968\u8BC1\u4E66\u5217\u8868\uFF0C\u5DF2\u505C\u6B62\u5207\u6362\uFF0C\u8BF7\u6838\u5B9E\u767B\u5F55\u548C\u5236\u8BC1\u6743\u9650");
      page2 = await probe(page2.from);
      if (page2.gate === "navigated") {
        navigated = true;
        readyBy = now + 12e3;
      } else if (page2.gate === "redirect") {
        return pause("check-page", "\u9875\u9762\u5DF2\u5207\u6362\uFF0C\u672A\u6267\u884C\u67E5\u8BE2\uFF0C\u8BF7\u6838\u5B9E\u539F\u6807\u7B7E");
      }
      continue;
    }
    await (0, import_promises.setTimeout)(page2.gate === "login" ? 800 : 350, void 0, { signal });
    page2 = await probe();
  }
  return page2;
}
function createHandler(ports) {
  const sessions = /* @__PURE__ */ new Map();
  function bind(digest) {
    const { id, signal } = ports.task.current();
    signal.throwIfAborted();
    let session = sessions.get(id);
    if (!session) {
      session = { signal, digest, busy: false, allowDraft: false, itemProblems: /* @__PURE__ */ new Map(), filled: /* @__PURE__ */ new Set() };
      sessions.set(id, session);
      signal.addEventListener("abort", () => sessions.delete(id), { once: true });
    }
    requireValue(session.signal === signal && session.digest === digest, "\u672C\u4EFB\u52A1\u4E0D\u80FD\u6539\u7968\u6216\u5207\u6362\u6838\u5BF9\u7248\u672C");
    requireValue(!session.busy, "\u4E0A\u4E2A\u52A8\u4F5C\u5C1A\u672A\u7ED3\u675F\uFF0C\u8BF7\u67E5\u8BE2\u539F\u4EFB\u52A1");
    session.busy = true;
    return session;
  }
  return function handler2(op) {
    return async (context) => {
      const runId = (0, import_node_crypto2.randomUUID)();
      let acquired;
      try {
        const { certificate: c, line, digest, draft, continuous } = parse(op, context.payload);
        const session = acquired = bind(digest);
        const signal = AbortSignal.any([session.signal, ...context.signal ? [context.signal] : []]);
        const { invoice, date: date2, summary, route } = c;
        const form = lookupForm(c.profile) ?? chafta;
        const fields = targets(op, c, line);
        const headerFields = targets("header", c, 0);
        const resume = op === "goods" && continuous && session.goodsPicker?.line === line;
        const steps = new Set(resume ? session.goodsPicker?.steps : void 0);
        session.goodsPicker = void 0;
        let invoiceTerm;
        let rejection;
        let confirming = false, afterConfirm = false, rejectItem = false, safeToContinue = false;
        const goods = c.lines.find((x) => x.seq === line);
        const ready = c.lines.filter((x) => !session.itemProblems.has(x.seq));
        const nextLine = () => c.lines.find(
          (x) => x.seq > line && !session.filled.has(x.seq) && !session.itemProblems.has(x.seq)
        )?.seq ?? null;
        const reference = {
          invoice,
          form: form.code,
          digest,
          phase: op,
          line,
          saved: false,
          submitted: false
        };
        const progress = () => ({
          webProblems: [...session.itemProblems.values()].sort((a, b) => a.line - b.line),
          filledLines: [...session.filled].sort((a, b) => a - b),
          reviewRequired: !!(c.problems.length || session.itemProblems.size || session.pendingFields?.length),
          ...session.pendingFields?.length ? { pendingFields: session.pendingFields } : {},
          ...op === "goods" ? { nextLine: nextLine() } : {}
        });
        let mayHaveInput = false;
        const withoutTotal = (v) => v.replace(/\nTOTAL：[^\n]+$/, "");
        if (op === "goods" && session.itemProblems.size && [...session.itemProblems.keys()].some((n) => n !== line)) {
          const description = fields.find((x) => x.field === "\u8D27\u7269\u63CF\u8FF0");
          if (description) description.value = withoutTotal(description.value);
        }
        const identities = c.lines.map((x) => ({
          seq: x.seq,
          sku: x.sku,
          hs: x.hs,
          po: x.po,
          asin: x.asin,
          shortName: x.shortName,
          longName: x.longName,
          cell: x.source.hsCell,
          criterion: x.criterion ?? (!c.currency && form === chafta ? "WP" : void 0)
        }));
        const identity = (seq) => identities.find((x) => x.seq === seq);
        if (op === "lookup" || op === "search") session.allowDraft = false;
        if (draft) requireValue(session.allowDraft, "\u5148\u6309\u5B8C\u6574\u53D1\u7968\u53F7\u67E5\u8BE2\uFF0C\u53D1\u73B0\u5DF2\u6709\u8BB0\u5F55\u6216\u67E5\u91CD\u672A\u660E\u786E\u65F6\u7981\u6B62\u586B\u5199");
        let queried = false, idle = 0;
        let actionName = op === "search" ? "\u5B9A\u4F4D\u53D1\u7968\u67E5\u8BE2\u6846" : "\u8BFB\u53D6\u5F53\u524D\u9875\u9762";
        let menuOpened = false;
        const interactive = draft || op === "search";
        const readTask = async (source2, input) => {
          signal.throwIfAborted();
          const reply = await ports.task.execute({
            source: source2,
            input,
            operation: "co-" + op,
            timeoutMs: inspectionTimeout,
            readOnly: true
          });
          signal.throwIfAborted();
          requireValue(
            reply.taskId && (!session.wire || reply.taskId === session.wire),
            "\u6D4F\u89C8\u5668\u4EFB\u52A1\u8EAB\u4EFD\u53D1\u751F\u53D8\u5316"
          );
          session.wire = reply.taskId;
          return reply.result?.value;
        };
        const inspect = async (select, prepare = false, navigateFrom, activate, retryMove = false) => {
          signal.throwIfAborted();
          const input = {
            op,
            invoice,
            date: date2,
            amount: totalAmount(summary),
            currency: c.currency ?? "USD",
            term: c.term ?? (c.currency ? null : "FOB"),
            form,
            siteForms,
            inferred: c.formSource === "\u76EE\u7684\u5730\u5019\u9009",
            importerName: c.importerName,
            historyConflict: session.historyConflict,
            ...draft ? {
              steps: [...steps],
              invoiceTerm,
              newAttempted: session.newAttempted,
              resumePicker: session.resumePicker,
              awaitingEditor: session.awaitingEditor,
              confirmPicker: idle >= 3,
              owned: session.owned,
              continuous,
              confirming,
              afterConfirm,
              rejectItem,
              mayHaveInput,
              headerFields,
              headerFocus: select && headerFields.some((x) => x.field === select.field)
            } : {},
            ...prepare ? { prepare, listPaths, navigateFrom } : {},
            fields,
            select,
            activate,
            queried,
            route: route?.text,
            from: route?.from,
            port: route?.port,
            country: form.code === "CAU" ? "AUSTRALIA" : void 0,
            ...op === "goods" ? { line: identity(line) } : {},
            ...op === "review" ? {
              lines: ready.map((x) => ({
                ...identity(x.seq),
                qty: x.qty,
                marks: x.marks,
                description: session.itemProblems.size ? withoutTotal(x.description) : x.description
              })),
              header: {
                \u51FA\u53E3\u5546: c.exporter,
                \u5730\u5740: c.address,
                \u8FDB\u53E3\u5546: c.importer,
                ...route ? {
                  ...!session.verifiedRoute ? { \u822A\u6B21: route.vessel, \u8FD0\u8F93\u65E5\u671F: route.etd } : {},
                  ...route.text ? { \u8FD0\u8F93\u8DEF\u7EBF: route.text } : { \u8D77\u8FD0\u6E2F: route.from, \u76EE\u7684\u6E2F: route.port }
                } : {}
              }
            } : {}
          };
          const value = interactive ? await ports.evalPage(inspectionScript(ports.source, input), { timeoutMs: inspectionTimeout }) : await readTask(ports.source, input);
          signal.throwIfAborted();
          requireValue(
            value && typeof value === "object" && !Array.isArray(value),
            "\u672A\u53D6\u5F97\u9875\u9762\u56DE\u6267\uFF0C\u8BF7\u68C0\u67E5\u9875\u9762"
          );
          if ("pageIssue" in value && typeof value.pageIssue === "string") throw Error(value.pageIssue);
          const click = async (selector, result) => {
            signal.throwIfAborted();
            try {
              await ports.controls.click({ selector }, { humanize: false, timeoutMs: 12e3 });
              return result;
            } catch (error) {
              const beforePress = error instanceof Error && (/Mouse move was not acknowledged within \d+ms/i.test(error.message) || "errorCode" in error && error.errorCode === "MOUSE_MOVE_TIMEOUT");
              if (!beforePress || retryMove) throw error;
              await (0, import_promises.setTimeout)(300, void 0, { signal });
              return inspect(void 0, prepare, navigateFrom, activate, true);
            }
          };
          if ("gate" in value && value.gate === "login") menuOpened = false;
          if ("gate" in value && (value.gate === "opening" || value.gate === "navigated")) {
            requireValue(
              prepare && navigateFrom && "menu" in value && typeof value.menu === "string" && /^html(>[a-z][a-z0-9-]*:nth-child\(\d+\))+$/.test(value.menu),
              "\u672A\u627E\u5230\u8BC1\u4E66\u7BA1\u7406\u83DC\u5355"
            );
            if (value.gate === "opening" && menuOpened) return { gate: "loading" };
            const moved = await click(value.menu, { gate: value.gate });
            if (moved.gate === "opening") menuOpened = true;
            return moved;
          }
          if (activate) {
            requireValue("located" in value && value.located === activate.kind, "\u672A\u80FD\u5B9A\u4F4D\u64CD\u4F5C\u63A7\u4EF6");
            return click(activate.selector, {});
          }
          if ("historyConflict" in value && value.historyConflict === true) session.historyConflict = true;
          if ("safeToContinue" in value && value.safeToContinue === true) safeToContinue = true;
          if (op === "goods" && "itemIssue" in value && typeof value.itemIssue === "string")
            throw new ItemProblem(safeToContinue && rejection ? rejection : value.itemIssue);
          if ("hsError" in value && typeof value.hsError === "string") throw new ItemProblem(value.hsError);
          return value;
        };
        const enter = async (edit, target) => {
          const checked = await inspect(edit);
          const current = checked.headerEdit ?? checked.filterEdit ?? checked.edits?.[0];
          requireValue(current?.selector === edit.selector, "\u8F93\u5165\u6846\u72B6\u6001\u5DF2\u53D8\u5316\uFF0C\u8BF7\u68C0\u67E5\u539F\u9875\u9762");
          const probe = async (mode, previous = "") => {
            const { entry } = await inspect({ ...edit, mode, previous, target });
            requireValue(entry, edit.field + "\u8F93\u5165\u6846\u5DF2\u53D8\u5316\uFF0C\u672A\u7EE7\u7EED\u8F93\u5165");
            return entry;
          };
          const type = async (part) => {
            signal.throwIfAborted();
            await ports.controls.type({ selector: edit.selector }, part, {
              noClick: true,
              typingSpeed: "fast",
              mistakeRate: 0,
              timeoutMs: Math.max(12e3, part.length * 120 + 3e3)
            });
          };
          const precise = fields.some((f) => f.field === edit.field && "numeric" in f && f.numeric) || ["\u53D1\u7968\u53F7", "\u53D1\u7968\u53F7\u7801", "\u9884\u5BA1HS\u7B5B\u9009", "\u5546\u54C1\u7A0E\u5219\u53F7"].includes(edit.field);
          const write = async (repair) => {
            let byChar = precise || repair;
            let prefix = "";
            for (const ch of target) {
              if (prefix) {
                const cursor = await probe("append", prefix);
                if (cursor.interrupted) break;
                if (cursor.shifted) byChar = true;
                if (cursor.nativeNumber || !byChar) {
                  await type(target.slice(prefix.length));
                  break;
                }
              }
              await type(ch);
              prefix += ch;
            }
            let read2 = await probe("read");
            for (const ms of [100, 250, 500]) {
              if (read2.matched) break;
              await (0, import_promises.setTimeout)(ms, void 0, { signal });
              const next = await probe("read");
              if (!next.matched && next.value !== read2.value)
                throw Error(edit.field + "\u5185\u5BB9\u5DF2\u53D8\u5316\uFF0C\u672A\u91CD\u65B0\u8F93\u5165");
              read2 = next;
            }
            return read2;
          };
          let read = await write(false);
          if (!read.matched) {
            const before = await probe("replace", read.value);
            if (before.matched) return;
            read = await write(true);
          }
          if (!read.matched) {
            const details = precise ? "\uFF0C\u5355\u636E\u4E3A " + target + "\uFF0C\u9875\u9762\u4E3A" + (read.value.slice(0, 80) || "\u7A7A") : "";
            const message = edit.field + "\u56DE\u8BFB\u4E0D\u4E00\u81F4" + details + "\uFF0C\u5DF2\u5C1D\u8BD5\u7EA0\u6B63\u4E00\u6B21\uFF0C\u8BF7\u6838\u5B9E\u5F53\u524D\u5B57\u6BB5";
            if (op === "goods") throw new ItemProblem(message);
            throw Error(message);
          }
        };
        let checkingReceipt = false;
        const confirmTask = async () => {
          if (!interactive) return;
          checkingReceipt = true;
          requireValue(await readTask(receiptSource) === true, "\u672A\u80FD\u786E\u8BA4\u539F\u5236\u8BC1\u9875\u9762\uFF0C\u5DF2\u505C\u6B62\u64CD\u4F5C");
        };
        try {
          let result = op === "search" ? await prepareSearch((from) => inspect(void 0, true, from), signal) : await inspect();
          const remember = (pending) => {
            if (pending?.length)
              session.pendingFields = [.../* @__PURE__ */ new Set([...session.pendingFields ?? [], ...pending])];
          };
          const clickStep = async (next) => {
            const { kind, selector, label: label2 } = next;
            const invoiceButton = kind === "confirm-invoice";
            const path = invoiceButton ? selector.replace(".el-dialog:", ":").replace("form.el-form:", "form:").replace("button.el-button--primary:", "button:") : selector;
            requireValue(
              !steps.has(kind) && /^html(>[a-z][a-z0-9-]*:nth-child\(\d+\))+$/.test(path),
              "\u5F53\u524D\u6B65\u9AA4\u4E0D\u53EF\u91CD\u653E"
            );
            const allowed = {
              new: "\u65B0\u5EFA",
              certificate: void 0,
              open: op === "goods" ? "\u6DFB\u52A0\u5546\u54C1" : op === "invoice" ? "\u6DFB\u52A0\u53D1\u7968" : "\u9009\u62E9\u8FD0\u8F93\u8DEF\u7EBF",
              products: "\u9009\u62E9",
              "find-product": "\u67E5\u8BE2",
              "pick-product": void 0,
              "evaluate-product": "\u63D0\u4EA4",
              "next-product": "\u4E0B\u4E00\u6B65",
              "choose-decision": "\u9009\u62E9",
              "close-decision": "\u5173\u95ED\u6B64\u5BF9\u8BDD\u6846",
              "close-empty": "\u53D6\u6D88",
              "confirm-child": "\u786E\u5B9A",
              "confirm-invoice": "\u4FDD\u5B58"
            };
            requireValue(
              Object.hasOwn(allowed, kind) && label2 === allowed[kind] || op === "goods" && continuous && steps.has("products") && !mayHaveInput && (kind === "close-products" || kind === "close-tariff") && (label2 === "\u53D6\u6D88" || label2 === "\u5173\u95ED\u6B64\u5BF9\u8BDD\u6846") || !label2 && (op === "invoice" || op === "route") && /^calendar-(open|move-\d{4}-\d{1,2}|day)$/.test(kind) || !label2 && /^(expand|choose)-(发票币种|价格条款|起运地|起运港|目的地|目的港|运输方式|优惠类型|数量单位|包装单位|第一法定单位|净重单位|毛重单位)$/.test(
                kind
              ),
              "\u672A\u8BC6\u522B\u7684\u9875\u9762\u64CD\u4F5C"
            );
            if (kind === "new" || kind === "certificate")
              requireValue(op === "invoice" && session.allowDraft, "\u672C\u7968\u672A\u5B8C\u6210\u67E5\u91CD");
            if (kind === "confirm-child" || invoiceButton)
              requireValue(confirming && continuous && steps.has("open"), "\u5F53\u524D\u5B50\u8868\u672A\u6838\u5B9E");
            if (invoiceButton)
              requireValue(
                op === "invoice" && session.owned && session.allowDraft && /\.el-dialog:nth-child\(\d+\).*?>form\.el-form:nth-child\(\d+\).*?>button\.el-button--primary:nth-child\(\d+\)$/.test(
                  selector
                ),
                "\u65E0\u6CD5\u786E\u8BA4\u6DFB\u52A0\u53D1\u7968\u5B50\u8868\uFF0C\u672A\u70B9\u51FB\u4FDD\u5B58"
              );
            if (kind === "choose-decision" || kind === "close-decision")
              requireValue(steps.has("evaluate-product") || steps.has("next-product"), "\u5546\u54C1\u5C1A\u672A\u5224\u5B9A");
            if (["evaluate-product", "next-product", "choose-decision", "close-decision"].includes(kind))
              requireValue(
                op === "goods" && continuous && steps.has("pick-product") && steps.has("products"),
                "\u5546\u54C1\u9009\u62E9\u672A\u6838\u5B9E"
              );
            signal.throwIfAborted();
            if (kind === "new") requireValue(!session.newAttempted, "\u5DF2\u7ECF\u53D1\u8D77\u8FC7\u65B0\u5EFA");
            actionName = kind === "certificate" ? "\u9009\u62E9" + form.name : kind === "confirm-invoice" ? "\u53D1\u7968\u5B50\u8868\u786E\u8BA4" : kind.startsWith("calendar-") ? op === "invoice" ? "\u9009\u62E9\u53D1\u7968\u65E5\u671F" : "\u9009\u62E9\u8FD0\u8F93\u65E5\u671F" : label2 || kind;
            try {
              await inspect(void 0, false, void 0, next);
            } catch (error) {
              signal.throwIfAborted();
              if (!["new", "certificate", "open"].includes(kind) || error instanceof Error && /MOUSE_MOVE_TIMEOUT/i.test(error.message) || !(error instanceof Error && /timed out|timeout|超时/i.test(error.message)))
                throw error;
            } finally {
              if (kind === "new") session.newAttempted = true;
            }
            steps.add(kind);
            actionName = "\u7B49\u5F85" + actionName + "\u540E\u7684\u9875\u9762";
            if (kind === "certificate") session.resumePicker = false;
            if (kind === "certificate" || kind === "new" && form.family !== "fx")
              session.awaitingEditor = true;
          };
          if (draft) {
            while (result.next || result.waiting || result.headerEdit || result.filterEdit) {
              signal.throwIfAborted();
              const aux = result.headerEdit ?? result.filterEdit;
              if (result.waiting || result.next && steps.has(result.next.kind)) {
                if (++idle >= 30) {
                  if (op === "goods" && steps.has("pick-product") && !mayHaveInput && !rejectItem) {
                    session.goodsPicker = { line, steps: [...steps] };
                    result = {
                      state: resume ? "needs-input" : "continue",
                      nextStep: "goods-" + line,
                      message: result.message || "\u5DF2\u9009\u9884\u5BA1\u4EA7\u54C1\uFF0C\u7B49\u5F85\u7F51\u7AD9\u5207\u6362\u5546\u54C1\u7A97\u53E3"
                    };
                    break;
                  }
                  result = {
                    state: "needs-input",
                    message: result.message || "\u7B49\u5F85\u9875\u9762\u53D8\u5316\u8D85\u65F6\uFF0C\u8BF7\u6838\u5B9E\u539F\u9875\u9762\u3002\u5DF2\u4FDD\u7559\u73B0\u573A\uFF0C\u52FF\u91CD\u590D\u64CD\u4F5C"
                  };
                  break;
                }
                await (0, import_promises.setTimeout)(300, void 0, { signal });
              } else if (aux) {
                const kind = result.filterEdit ? "hs-filter" : "head-" + aux.field;
                const target = result.filterEdit ? identity(line)?.hs : headerFields.find((x) => x.field === aux.field)?.value;
                requireValue(
                  !steps.has(kind) && target && (aux.previous === "" || aux.field === "\u51FA\u53E3\u5546\u5730\u5740" && session.awaitingEditor && aux.previous.replace(/\s/g, "").toUpperCase() === c.exporter.replace(/\s/g, "").toUpperCase()) && /^html(>[a-z][a-z0-9-]*:nth-child\(\d+\))*>(input|textarea):nth-child\(\d+\)$/.test(
                    aux.selector
                  ),
                  "\u5B57\u6BB5\u5DF2\u53D1\u751F\u53D8\u5316\uFF0C\u4FDD\u7559\u73B0\u573A"
                );
                actionName = "\u586B\u5199" + aux.field;
                if (result.headerEdit) mayHaveInput = true;
                await enter(aux, target);
                steps.add(kind);
              } else if (result.next) {
                const next = result.next;
                await clickStep(next);
                idle = 0;
                if (next.kind === "open") invoiceTerm = result.invoiceTerm;
                remember(result.pendingFields);
                if (result.rejectItem) {
                  rejectItem = true;
                  rejection ??= result.rejection;
                }
                if (next.kind === "open" && (steps.has("new") || session.awaitingEditor)) {
                  session.owned = true;
                  session.awaitingEditor = false;
                }
                await (0, import_promises.setTimeout)(next.kind === "find-product" ? 700 : 250, void 0, { signal });
              }
              result = await inspect();
            }
          }
          if (draft && !result.state || op === "search" && !result.records) {
            if (op === "invoice") session.awaitingEditor = false;
            const done = /* @__PURE__ */ new Set();
            let calendarWait = 0;
            for (; ; ) {
              requireValue(Array.isArray(result.edits), "\u672A\u80FD\u56DE\u8BFB\u8868\u5355");
              if (result.calendar) {
                const { next, field, message } = result.calendar;
                actionName = "\u9009\u62E9" + field;
                if (next && !steps.has(next.kind)) {
                  requireValue(next.kind.startsWith("calendar-"), "\u672A\u8BC6\u522B\u65E5\u671F\u63A7\u4EF6");
                  calendarWait = 0;
                  if (next.kind === "calendar-day") {
                    mayHaveInput = true;
                    done.add(field);
                  }
                  await clickStep(next);
                } else {
                  requireValue(++calendarWait <= 20, message || field + "\u65E5\u5386\u672A\u5207\u6362\uFF0C\u4FDD\u7559\u5F53\u524D\u5B50\u8868");
                }
                await (0, import_promises.setTimeout)(200, void 0, { signal });
                result = await inspect();
                continue;
              }
              const edit = result.edits[0];
              if (!edit) break;
              const target = fields.find((f) => f.field === edit.field);
              requireValue(
                target && !done.has(edit.field) && /^html(>[a-z][a-z0-9-]*:nth-child\(\d+\))*>(input|textarea):nth-child\(\d+\)$/.test(
                  edit.selector
                ),
                "\u5B57\u6BB5\u5B9A\u4F4D\u6216\u56DE\u8BFB\u5931\u8D25\uFF0C\u8BF7\u4EBA\u5DE5\u6838\u5BF9 " + edit.field
              );
              done.add(edit.field);
              signal.throwIfAborted();
              actionName = "\u586B\u5199" + edit.field;
              mayHaveInput = true;
              await enter(edit, target.value);
              result = await inspect();
              for (const ms of [100, 250, 500]) {
                if (!result.waiting) break;
                await (0, import_promises.setTimeout)(ms, void 0, { signal });
                result = await inspect();
              }
              if (op === "search" && result.records?.length) break;
              if (op === "goods" && result.edits?.some((e) => e.field === edit.field))
                throw new ItemProblem(edit.field + " \u56DE\u8BFB\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u590D\u6838\u8BE5\u9879");
              requireValue(
                result.edits && !result.edits.some((e) => e.field === edit.field),
                edit.field + " \u56DE\u8BFB\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u6838\u67E5\uFF0C\u52FF\u91CD\u590D\u586B\u5199"
              );
            }
            if (draft) {
              requireValue(
                [...done].every((name) => result.verifiedFields?.includes(name)),
                "\u90E8\u5206\u5B57\u6BB5\u672A\u80FD\u56DE\u8BFB\uFF0C\u8BF7\u5728\u539F\u5F39\u7A97\u6838\u5B9E"
              );
              const { verifiedFields, term, pendingFields } = result;
              remember(pendingFields);
              result = { state: "filled-not-saved", verifiedFields, term };
              if (pendingFields?.length) result.message = "\u5DF2\u586B\u53EF\u786E\u5B9A\u5B57\u6BB5\uFF0C\u5F85\u6838\u5B9E" + pendingFields.join("\u3001");
              if (continuous && !pendingFields?.length && steps.has("open")) {
                confirming = true;
                const ready2 = await inspect();
                if (ready2.next?.kind === "confirm-child" || op === "invoice" && ready2.next?.kind === "confirm-invoice") {
                  await clickStep(ready2.next);
                  confirming = false;
                  afterConfirm = true;
                  for (let i = 0; i < 24; i++) {
                    await (0, import_promises.setTimeout)(250, void 0, { signal });
                    const page2 = await inspect();
                    if (page2.state === "added-to-form") {
                      remember(page2.pendingFields);
                      if (op === "route") session.verifiedRoute = true;
                      result.state = page2.state;
                      break;
                    }
                    if (!page2.waiting) break;
                  }
                  if (result.state !== "added-to-form")
                    result.message = "\u5B50\u8868\u672A\u786E\u8BA4\u52A0\u5165\u5F53\u524D\u65B0\u8BC1\uFF0C\u4FDD\u7559\u73B0\u573A\uFF0C\u4E0D\u91CD\u590D\u64CD\u4F5C";
                } else result.message = ready2.message || "\u5B50\u8868\u5185\u5BB9\u53D8\u5316\uFF0C\u4FDD\u7559\u73B0\u573A\uFF0C\u672A\u70B9\u51FB\u786E\u8BA4";
              }
            }
          }
          if (op === "search" && !result.records) {
            requireValue(result.query && />button:nth-child\(\d+\)$/.test(result.query), "\u672A\u80FD\u5B9A\u4F4D\u67E5\u8BE2\u6309\u94AE");
            signal.throwIfAborted();
            actionName = "\u67E5\u8BE2\u53D1\u7968\u53F7\u7801";
            await inspect(void 0, false, void 0, {
              kind: "query",
              selector: result.query,
              label: "\u67E5\u8BE2"
            });
            queried = true;
            let refreshed = false;
            for (let i = 0; i < 25; i++) {
              result = await inspect();
              if (result.waiting) refreshed = true;
              if (!result.waiting && (refreshed || result.records?.length || i >= 5)) break;
              await (0, import_promises.setTimeout)(250, void 0, { signal });
            }
            if (!refreshed && result.state === "filtered-empty") result.state = "check-list";
          }
          await confirmTask();
          if (op === "lookup" || op === "search") {
            requireValue(Array.isArray(result.records) && result.state, "\u65E0\u6CD5\u8BC6\u522B\u8BC1\u4E66\u5217\u8868");
            session.resumePicker = result.resumePicker === true;
            if (session.resumePicker) session.newAttempted = true;
            session.allowDraft = result.state === "filtered-empty" && result.filtered === true && !result.records.length;
          } else if (op === "review") {
            requireValue(result.state && Array.isArray(result.issues), "\u672A\u53D6\u5F97\u5B8C\u6574\u6838\u5BF9\u7ED3\u679C");
          }
          if (op === "goods" && result.verifiedFields && (!continuous || result.state === "added-to-form")) {
            session.itemProblems.delete(line);
            session.filled.add(line);
          }
          if (op === "review" && (c.problems.length || session.itemProblems.size))
            result.state = "needs-check";
          return {
            status: "done",
            runId,
            context: {
              receipt: {
                ...result,
                ...reference,
                ...progress(),
                ...["lookup", "search"].includes(op) ? { supportsMake: true, supportsEditorTransition: true } : {},
                ...op === "search" && !session.allowDraft && !result.records?.length ? { reviewRequired: true } : {},
                ...result.state === "needs-input" || result.message ? { reviewRequired: true, mayHaveInput } : {},
                ...op === "review" ? { reviewRequired: progress().reviewRequired || !!result.issues?.length } : {},
                ok: true,
                taskId: session.wire,
                ...draft ? { verifiedFields: result.verifiedFields ?? [] } : {},
                ...op === "goods" && result.verifiedFields ? {
                  ...steps.has("pick-product") ? { selectedHS: identity(line).hs } : { verifiedHS: identity(line).hs },
                  sourceCell: identity(line).cell
                } : {}
              }
            }
          };
        } catch (error) {
          signal.throwIfAborted();
          if (checkingReceipt) throw error;
          if (continuous || error instanceof ItemProblem) await confirmTask();
          if (continuous && !(error instanceof ItemProblem)) {
            return {
              status: "done",
              runId,
              context: {
                receipt: {
                  ...reference,
                  ...progress(),
                  ok: true,
                  taskId: session.wire,
                  state: "check-page",
                  reviewRequired: true,
                  mayHaveInput,
                  actionName,
                  message: actionName + "\u65F6\u672A\u5B8C\u6210\u3002" + (error instanceof Error ? error.message : "\u672A\u53D6\u5F97\u9875\u9762\u7ED3\u679C")
                }
              }
            };
          }
          if (op !== "goods" || !(error instanceof ItemProblem) || !session.wire) throw error;
          mayHaveInput = mayHaveInput || session.itemProblems.get(line)?.mayHaveInput === true || session.filled.has(line);
          session.filled.delete(line);
          session.itemProblems.set(line, {
            ...identity(line),
            line,
            message: error.message,
            source: goods.source,
            mayHaveInput
          });
          return {
            status: "done",
            runId,
            context: {
              receipt: {
                ...reference,
                ...progress(),
                taskId: session.wire,
                ok: true,
                state: "skipped",
                safeToContinue: safeToContinue && !mayHaveInput,
                message: error.message,
                verifiedFields: [],
                mayHaveInput
              }
            }
          };
        }
      } catch (error) {
        const message = error && typeof error === "object" && "message" in error && typeof error.message === "string" ? error.message : "\u8BF7\u68C0\u67E5\u53D7\u7BA1\u9875\u9762";
        return {
          status: "error",
          runId,
          errorCode: "CO_STOPPED",
          message,
          context: { receipt: { ok: false, phase: op, message, submitted: false } }
        };
      } finally {
        if (acquired) acquired.busy = false;
      }
    };
  };
}

// shang-ang/co-workbench/src/index.ts
var import_page = __toESM(require_page(), 1);
var handler = createHandler({ task: import_plugins.browserTask, controls: import_plugins.browser, evalPage: import_plugins.evalPage, source: import_page.default });
var capability = (op) => "shang-ang.co." + op;
var page = {
  id: manifest.packageId,
  match: (ctx) => {
    try {
      return new URL(ctx.url).origin === "https://declare.ecoccpit.net";
    } catch {
      return false;
    }
  },
  extract: async () => null,
  actions: Object.fromEntries(operations.map((op) => [capability(op), handler(op)])),
  automationActions: Object.fromEntries(
    operations.map((op) => [
      capability(op),
      async (ctx) => {
        const payload = parse(op, ctx.input);
        return { resourceId: "co-" + payload.digest.slice(0, 24), actionId: op, payload };
      }
    ])
  )
};
var index_default = {
  manifest,
  pages: [page],
  canOpenSidePanel: () => ({ openable: false })
};
