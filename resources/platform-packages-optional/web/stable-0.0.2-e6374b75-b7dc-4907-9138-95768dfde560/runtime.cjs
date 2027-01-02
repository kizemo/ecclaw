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

// packages/dabi/web/index.ts
var web_exports = {};
__export(web_exports, {
  default: () => web_default
});
module.exports = __toCommonJS(web_exports);

// packages/dabi/web/manifest.ts
var manifest = {
  schemaVersion: 1,
  packageId: "web",
  displayName: "\u901A\u7528\u7F51\u9875",
  version: "0.0.2",
  clientVersion: { stable: "3.0.30", preview: "3.0.30" },
  platform: "dabi",
  sites: ["generic"],
  pages: [{ id: "web:page", path: "page", type: "unknown", docs: "docs/dabi/web/README.md" }]
};

// packages/dabi/web/page/index.ts
function parseWebUrl(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") return parsed;
  } catch {
    return void 0;
  }
}
var webPage = {
  id: "web:page",
  match({ url }) {
    return Boolean(parseWebUrl(url));
  },
  async extract({ url, title }) {
    const parsed = parseWebUrl(url);
    if (!parsed) return null;
    const name = title?.trim() || parsed.hostname;
    const key = `web:page:${parsed.href}`;
    return {
      data: { url, title: name },
      viewModel: {
        schemaVersion: 1,
        site: "generic",
        platform: "generic",
        pageType: "unknown",
        identity: { key, stableKey: key, sourceUrl: url, sourceTitle: name, entityType: "unknown" },
        scope: { entityKey: key },
        refreshPolicy: { entityChange: "replace-conversation", datasetChange: "ignore", pageChange: "ignore" },
        card: {
          title: name,
          info: { title: name, tags: ["\u53EF\u4EE5\u76F4\u63A5\u5411\u8FBE\u6BD4\u63D0\u95EE\uFF0C\u8FBE\u6BD4\u4F1A\u6309\u9700\u8BFB\u53D6\u672C\u9875\u5185\u5BB9"] },
          sections: []
        },
        resources: [],
        references: [],
        suggestions: [],
        message: `\u5F53\u524D\u9875\u9762\u662F\u300C${name}\u300D
\u53EF\u4EE5\u76F4\u63A5\u95EE\u6211\u8FD9\u4E2A\u9875\u9762\u4E0A\u7684\u5185\u5BB9\uFF0C\u6BD4\u5982\u603B\u7ED3\u8981\u70B9\u3001\u67E5\u627E\u4FE1\u606F\u6216\u6574\u7406\u9875\u9762\u91CC\u7684\u8868\u683C\u3002`
      }
    };
  }
};

// packages/dabi/web/reader/snapshot.ts
var ignored = /* @__PURE__ */ new Set(["head", "script", "style", "template", "noscript", "option"]);
var blocks = /* @__PURE__ */ new Set([
  "address",
  "article",
  "aside",
  "blockquote",
  "button",
  "caption",
  "dd",
  "details",
  "div",
  "dl",
  "dt",
  "figcaption",
  "figure",
  "footer",
  "form",
  "header",
  "main",
  "nav",
  "ol",
  "p",
  "pre",
  "section",
  "summary",
  "table",
  "ul"
]);
function address(href, base) {
  if (!href?.trim()) return;
  try {
    const url = new URL(href, base);
    if (url.protocol === "http:" || url.protocol === "https:") return url.href;
  } catch {
  }
}
function normalize(text) {
  return text.replace(/[\t\n\f\r ]+/g, " ").trim();
}
function label(node) {
  return (node.attrs?.["aria-label"] || node.attrs?.title || "").trim();
}
function controlState(node) {
  const attrs = node.attrs ?? {};
  const checked = node.checked ?? attrs["aria-checked"];
  if (checked === true || checked === "true") return "\uFF08\u5DF2\u52FE\u9009\uFF09";
  if (checked === false || checked === "false") return "\uFF08\u672A\u52FE\u9009\uFF09";
  if (checked === "mixed") return "\uFF08\u90E8\u5206\u52FE\u9009\uFF09";
  if (attrs["aria-selected"] === "true") return "\uFF08\u5DF2\u9009\u4E2D\uFF09";
  if (attrs["aria-current"] && attrs["aria-current"] !== "false") return "\uFF08\u5F53\u524D\uFF09";
  if (attrs["aria-expanded"] === "true") return "\uFF08\u5DF2\u5C55\u5F00\uFF09";
  if (attrs["aria-expanded"] === "false") return "\uFF08\u5DF2\u6298\u53E0\uFF09";
  return "";
}
function selectedOptions(node, signal) {
  const selected = [];
  const pending = [...node.children ?? []].reverse();
  while (pending.length) {
    signal.throwIfAborted();
    const child = pending.pop();
    if (child.tag === "optgroup") {
      const children = child.children ?? [];
      for (let i = children.length - 1; i >= 0; i--) pending.push(children[i]);
    } else if (child.tag === "option" && (child.selected ?? child.attrs?.selected !== void 0)) {
      const text = normalize(child.attrs?.label ?? child.children?.map((item) => item.text ?? "").join("") ?? child.text ?? "");
      if (text) selected.push(text);
    }
  }
  return selected;
}
function snapshotText(page, signal) {
  const output = [];
  const line = [];
  const stack = [{ node: page.root, base: page.url }];
  let prefix = "";
  function lineBreak(inline) {
    if (inline) {
      line.push(" ");
      return;
    }
    const text = normalize(line.join(""));
    if (text) {
      output.push(prefix + text);
      prefix = "";
    }
    line.length = 0;
  }
  while (stack.length) {
    signal.throwIfAborted();
    const visit = stack.pop();
    if ("leave" in visit) {
      visit.leave();
      continue;
    }
    const { node } = visit;
    const { tag = "", attrs = {} } = node;
    let { base, inline, row } = visit;
    const type = tag === "input" ? attrs.type?.toLowerCase() : void 0;
    if (node.hidden || ignored.has(tag) || type === "hidden") continue;
    if (node.text !== void 0) line.push(node.text);
    const role = attrs.role;
    const level = /^h([1-6])$/.exec(tag)?.[1] ?? (role === "heading" ? attrs["aria-level"] || "2" : "");
    const item = tag === "li" || role === "listitem";
    const isRow = tag === "tr" || role === "row";
    const nestedDocument = tag === "#document" && node !== page.root;
    if (tag === "#document") base = attrs.baseUrl ?? address(attrs.url, base) ?? base;
    const input = tag === "input" || tag === "textarea" || tag === "select";
    const block = blocks.has(tag) || Boolean(level) || item || isRow || nestedDocument || input;
    if (block) {
      const inLine = inline;
      lineBreak(inLine);
      if (!inLine && (level || item)) {
        prefix = level ? "#".repeat(/^[1-6]$/.test(level) ? Number(level) : 2) + " " : "- ";
      }
      stack.push({ leave: () => {
        lineBreak(inLine);
        if (!inLine && (level || item)) prefix = "";
        if (nestedDocument) {
          line.push("\u3010\u5185\u5D4C\u9875\u9762\u7ED3\u675F\u3011");
          lineBreak(inLine);
        }
      } });
    }
    if (nestedDocument) {
      line.push(attrs.url ? `\u3010\u5185\u5D4C\u9875\u9762 ${attrs.url}\u3011` : "\u3010\u5185\u5D4C\u9875\u9762\u3011");
      lineBreak(inline);
      row = void 0;
    } else if (tag === "br" || tag === "hr") {
      lineBreak(inline);
    } else if (isRow) {
      row = { cells: 0 };
    } else if (row && (tag === "td" || tag === "th" || role === "cell" || role === "gridcell" || role === "columnheader" || role === "rowheader")) {
      if (row.cells++ > 0) line.push(" \uFF5C ");
      inline = true;
    } else if (tag === "img" || role === "img") {
      const alt = normalize(attrs.alt ?? label(node));
      if (alt) line.push(` ![${alt}] `);
    } else if (input) {
      const name = label(node) || attrs.placeholder || (type === "submit" || type === "button" ? attrs.value : "");
      if (name) line.push(name);
      if (tag === "select") {
        const selected = selectedOptions(node, signal);
        if (selected.length) line.push((name ? " " : "") + selected.join("\u3001"));
      }
      line.push(controlState(node));
      continue;
    }
    const url = tag === "a" ? address(attrs.href, base) : void 0;
    const control = tag === "button" || role === "button" || role === "tab" || role === "link" || role === "switch" || role === "checkbox" || role === "radio" || tag === "summary";
    if (url || control) {
      const start = line.length;
      stack.push({ leave: () => {
        const raw = line.splice(start).join("");
        const name = normalize(raw) || label(node);
        const state = controlState(node);
        const content = url ? name ? `[${name}](<${url}>)` : `<${url}>` : name;
        if (!content && !state) return;
        line.push(/^\s/.test(raw) ? " " : "", content, state, /\s$/.test(raw) ? " " : "");
      } });
      inline = true;
    }
    const children = node.children ?? [];
    for (let i = children.length - 1; i >= 0; i--) stack.push({ node: children[i], base, inline, row });
  }
  lineBreak();
  return output.join("\n");
}

// packages/dabi/web/reader/index.ts
var outputBytes = 15 * 1024;
function utf8Length(text) {
  let bytes = 0;
  for (const character of text) {
    const code = character.codePointAt(0);
    bytes += code < 128 ? 1 : code < 2048 ? 2 : code < 65536 ? 3 : 4;
  }
  return bytes;
}
function beforePair(text, offset) {
  const first = text.charCodeAt(offset - 1);
  const second = text.charCodeAt(offset);
  return first >= 55296 && first <= 56319 && second >= 56320 && second <= 57343 ? offset - 1 : offset;
}
function clip(text, max) {
  return text.length <= max ? text : text.slice(0, beforePair(text, max - 1)) + "\u2026";
}
function metadata(page) {
  return {
    url: clip(page.url, 2e3),
    title: clip(page.title, 300),
    ...page.truncated && { snapshotTruncated: true }
  };
}
function read(page, content, offset, limit) {
  const start = beforePair(content, Math.min(offset, content.length));
  const meta = metadata(page);
  const end = beforePair(content, Math.min(start + limit, content.length));
  let left = start;
  let right = Math.min(Math.max(end, start + 1), start + outputBytes, content.length);
  if (beforePair(content, right) !== right && right === start + 1) right++;
  let result = JSON.stringify({ ...meta, content: "", ...start < content.length && { nextOffset: start } });
  while (left <= right) {
    const candidate = Math.floor((left + right) / 2);
    const stop = beforePair(content, candidate);
    const json = JSON.stringify({
      ...meta,
      content: content.slice(start, stop),
      ...stop < content.length && { nextOffset: stop }
    });
    if (utf8Length(json) <= outputBytes) {
      result = json;
      left = candidate + 1;
    } else {
      right = candidate - 1;
    }
  }
  return result;
}
function search(page, content, keyword, signal) {
  const matches = [];
  const meta = metadata(page);
  const pattern = new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "giu");
  let result = JSON.stringify({ ...meta, matches });
  for (const match of content.matchAll(pattern)) {
    signal.throwIfAborted();
    const offset = match.index;
    const start = beforePair(content, Math.max(0, offset - 32));
    const end = beforePair(content, Math.min(content.length, offset + match[0].length + 32));
    matches.push({ offset, text: content.slice(start, end) });
    const json = JSON.stringify({ ...meta, matches });
    if (utf8Length(json) > outputBytes) break;
    result = json;
    if (matches.length === 20) break;
  }
  return result;
}
var pageReader = {
  read({ tool, args, page, signal }) {
    signal.throwIfAborted();
    if (tool === "search") {
      const keyword = typeof args.keyword === "string" ? args.keyword.trim() : "";
      if (!keyword || keyword.length > 120) return { text: "\u8BF7\u63D0\u4F9B 1 \u5230 120 \u4E2A\u5B57\u7B26\u7684\u9875\u5185\u641C\u7D22\u8BCD\u3002" };
      return { text: search(page, snapshotText(page, signal), keyword, signal) };
    }
    const { offset = 0, limit = outputBytes } = args;
    if (typeof offset !== "number" || !Number.isSafeInteger(offset) || offset < 0 || typeof limit !== "number" || !Number.isSafeInteger(limit) || limit <= 0) {
      return { text: "\u8BF7\u7528 page_read \u7EED\u8BFB\uFF0Coffset \u4ECE 0 \u5F00\u59CB\uFF0Climit \u4E3A\u6B63\u6574\u6570\u3002" };
    }
    return { text: read(page, snapshotText(page, signal), offset, limit) };
  }
};

// packages/dabi/web/index.ts
var webPackage = {
  manifest,
  pages: [webPage],
  canOpenSidePanel({ url }) {
    return { openable: Boolean(parseWebUrl(url)) };
  },
  pageReader
};
var web_default = webPackage;
