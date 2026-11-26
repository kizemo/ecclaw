"use strict";
/**
 * 页面正文 → 结构化 Markdown（第九十七阶段）。
 *
 * 逆向依据（rea 静态分析达笔 asar，`C:/Temp/ecclaw-verify/asar`）：
 * - 达笔把 `node-html-markdown` 整包打进 `electron/browser/automation/markdown-runtime.js`
 *   （326 KB），导出 `htmlToMarkdown(html)` —— 即「页面 HTML → Markdown」的转换能力；
 * - 但**达笔自己只在 saveMarkdown 路径用它**（把采集到的文章 `article.contentHtml` 存成 .md）；
 *   达笔的「浏览器 → Agents」走的是**平台包策略**（`sidePanelStrategyManager` 的 observe/extract，
 *   `mode:"remote"`，产出 payload + viewModel）。
 * - ecclaw 的平台包策略面（`ecclaw_run_extract` 等 27 个 MCP 工具）已经有了，
 *   所以本阶段对齐的是**达笔的 htmlToMarkdown 能力本身**（页面正文保真），
 *   不去仿造达笔的远程策略通道（ecclaw 无云端后端）。
 *
 * 为什么不能只用 `document.body.innerText`（第九十六阶段的实现）：
 * 真机探针（`C:/Temp/ecclaw-verify/phase97-probe.cjs`）实测同一张表���页：
 *   - 表格塌成 tab 分隔的几行（表头/数据行的对应关系只能靠猜）
 *   - 列表没有 `-` / `1.` 标记 → 与普通段落无法区分
 *   - 标题没有 `#` 级别 → 层级全丢
 *   - 行内 `**加粗**` / `[链接](url)` / 代码围栏 / 引用 `>` 全部消失
 * 喂给内核的上下文因此少了结构信息 —— 这一阶段补的就是这一层。
 *
 * 分工（刻意如此，便于独立断言）：
 *   - **页面内**（`browser-page-tree.ts`）：把 DOM 摊成「可见节点树」JSON —— 只做可见性判定，
 *     不做任何渲染判断（渲染规则全在下面，纯函数、可在 node 侧直接断言）；
 *   - **主进程**（本文件）：纯函数把节点树渲染成 Markdown，并负责截断与降级。
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.markdownFromTree = markdownFromTree;
exports.normalizeMarkdown = normalizeMarkdown;
exports.buildExtractPayload = buildExtractPayload;
/** 容器型标签：内容按块递归，不自带 markdown 标记 */
const CONTAINER_TAGS = new Set([
    'body', 'html', 'div', 'section', 'article', 'main', 'header', 'footer', 'nav', 'aside',
    'figure', 'figcaption', 'details', 'summary', 'form', 'fieldset', 'address', 'center',
    'dl', 'dt', 'dd', 'label', 'caption', 'colgroup', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td'
]);
/** 折叠空白：HTML 源码里的换行缩进不是内容 */
function normalizeWs(input) {
    return input
        .replace(/ /g, ' ')
        .replace(/[ \t]+/g, ' ')
        .replace(/ *\n */g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}
/** 取出全部原文（代码块用 —— 不能折叠空白） */
function rawText(nodes) {
    let out = '';
    for (const node of nodes) {
        if (node.tag === '#text')
            out += node.text ?? '';
        else if (node.nodes)
            out += rawText(node.nodes);
    }
    return out;
}
/** 行内渲染：文本 + 强调 + 链接 + 图片 */
function inlineOf(nodes) {
    let out = '';
    for (const node of nodes) {
        switch (node.tag) {
            case '#text':
                out += node.text ?? '';
                break;
            case 'br':
                out += '\n';
                break;
            case 'strong':
            case 'b': {
                const inner = inlineOf(node.nodes ?? []);
                out += inner.trim() ? `**${inner.trim()}**` : inner;
                break;
            }
            case 'em':
            case 'i': {
                const inner = inlineOf(node.nodes ?? []);
                out += inner.trim() ? `*${inner.trim()}*` : inner;
                break;
            }
            case 'code': {
                const inner = rawText(node.nodes ?? []).trim();
                out += inner ? `\`${inner}\`` : '';
                break;
            }
            case 'a': {
                const inner = inlineOf(node.nodes ?? []);
                const href = (node.href ?? '').trim();
                out += /^https?:\/\//i.test(href) ? `[${inner}](${href})` : inner;
                break;
            }
            case 'img': {
                const src = (node.src ?? '').trim();
                const alt = (node.alt ?? '').trim();
                out += /^https?:\/\//i.test(src) ? `![${alt}](${src})` : '';
                break;
            }
            default:
                out += inlineOf(node.nodes ?? []);
        }
    }
    return normalizeWs(out);
}
/** 列表：`- ` / `1. `，嵌套列表按层级缩进两格 */
function renderList(nodes, ordered, depth) {
    const lines = [];
    let index = 0;
    for (const node of nodes) {
        if (node.tag !== 'li')
            continue;
        index += 1;
        const indent = '  '.repeat(depth);
        const marker = ordered ? `${index}. ` : '- ';
        const inlineNodes = [];
        const subLists = [];
        for (const child of node.nodes ?? []) {
            if (child.tag === 'ul' || child.tag === 'ol')
                subLists.push(child);
            else
                inlineNodes.push(child);
        }
        lines.push(`${indent}${marker}${inlineOf(inlineNodes)}`);
        for (const sub of subLists)
            lines.push(renderList(sub.nodes ?? [], sub.tag === 'ol', depth + 1));
    }
    return lines.join('\n');
}
/** 表格：GFM 管道表；表头取 thead 首行，没有 thead 时取首行（GFM 必须有表头） */
function renderTable(nodes) {
    const rows = [];
    const collect = (list, headerMode) => {
        for (const node of list) {
            if (node.tag === 'thead' || node.tag === 'tbody' || node.tag === 'tfoot') {
                collect(node.nodes ?? [], node.tag === 'thead');
            }
            else if (node.tag === 'tr') {
                const cells = (node.nodes ?? []).filter((c) => c.tag === 'th' || c.tag === 'td');
                rows.push({
                    cells: cells.map((c) => inlineOf(c.nodes ?? [])
                        .replace(/\|/g, '\\|')
                        .replace(/\n/g, ' ')
                        .trim()),
                    header: headerMode
                });
            }
        }
    };
    collect(nodes, false);
    if (rows.length === 0)
        return '';
    const headerIndex = rows.findIndex((r) => r.header);
    const header = headerIndex >= 0 ? rows[headerIndex] : rows[0];
    const body = rows.filter((_, i) => i !== (headerIndex >= 0 ? headerIndex : 0));
    const columns = Math.max(header.cells.length, ...body.map((r) => r.cells.length), 1);
    const pad = (cells) => {
        const copy = cells.slice();
        while (copy.length < columns)
            copy.push('');
        return copy;
    };
    const line = (cells) => `| ${pad(cells).join(' | ')} |`;
    const out = [line(header.cells), `| ${new Array(columns).fill('---').join(' | ')} |`];
    for (const row of body)
        out.push(line(row.cells));
    return out.join('\n');
}
/** 代码块：围栏 + 语言；内容里有 ``` 就用四个反引号 */
function renderCode(node) {
    const raw = rawText(node.nodes ?? []).replace(/\n+$/, '');
    const fence = raw.includes('```') ? '````' : '```';
    return `${fence}${node.lang ?? ''}\n${raw}\n${fence}`;
}
/** 引用块：内部按块渲染，每行加 `> ` */
function renderQuote(node) {
    const blocks = [];
    emitBlocks(node.nodes ?? [], blocks);
    const inner = blocks.join('\n\n').trim();
    if (!inner)
        return '';
    return inner
        .split('\n')
        .map((line) => `> ${line}`)
        .join('\n');
}
/** 块级渲染：把节点树摊平成 markdown 块 */
function emitBlocks(nodes, out) {
    let inlineBuffer = [];
    const flush = () => {
        const text = normalizeWs(inlineBuffer.join(' '));
        if (text)
            out.push(text);
        inlineBuffer = [];
    };
    for (const node of nodes) {
        switch (node.tag) {
            case '#text':
                inlineBuffer.push(node.text ?? '');
                break;
            case 'h1':
            case 'h2':
            case 'h3':
            case 'h4':
            case 'h5':
            case 'h6': {
                flush();
                const level = Number(node.tag.slice(1));
                const text = inlineOf(node.nodes ?? []);
                if (text)
                    out.push(`${'#'.repeat(level)} ${text}`);
                break;
            }
            case 'p': {
                flush();
                const text = inlineOf(node.nodes ?? []);
                if (text)
                    out.push(text);
                break;
            }
            case 'ul':
            case 'ol': {
                flush();
                const text = renderList(node.nodes ?? [], node.tag === 'ol', 0);
                if (text)
                    out.push(text);
                break;
            }
            case 'table': {
                flush();
                const text = renderTable(node.nodes ?? []);
                if (text)
                    out.push(text);
                break;
            }
            case 'pre': {
                flush();
                out.push(renderCode(node));
                break;
            }
            case 'blockquote': {
                flush();
                const text = renderQuote(node);
                if (text)
                    out.push(text);
                break;
            }
            case 'hr': {
                flush();
                out.push('---');
                break;
            }
            case 'br':
                inlineBuffer.push('\n');
                break;
            case 'img':
                inlineBuffer.push(inlineOf([node]));
                break;
            default: {
                if (CONTAINER_TAGS.has(node.tag)) {
                    flush();
                    emitBlocks(node.nodes ?? [], out);
                }
                else {
                    inlineBuffer.push(inlineOf([node]));
                }
            }
        }
    }
    flush();
}
/** 节点树 → Markdown（纯函数，可在 node 侧直接断言） */
function markdownFromTree(nodes) {
    const blocks = [];
    emitBlocks(nodes ?? [], blocks);
    return blocks.join('\n\n');
}
/** 折叠多余空行 + 按预算截断（尽量切在行边界，不切半行） */
function normalizeMarkdown(markdown, maxChars) {
    const text = (markdown ?? '').replace(/\n{3,}/g, '\n\n').trim();
    if (text.length <= maxChars)
        return { text, truncated: false };
    const slice = text.slice(0, maxChars);
    const cut = slice.lastIndexOf('\n');
    const keep = cut > maxChars * 0.6 ? slice.slice(0, cut) : slice;
    return { text: keep.trimEnd(), truncated: true };
}
/**
 * 组装提取结果（纯函数）。
 *
 * - 节点树能渲染出 markdown → 用 markdown（`format:'markdown'`）；
 * - 渲染不出（页面结构异常 / 脚本被页面改写 / 空页面）→ 降级到 innerText 纯文本
 *   （`format:'text'`），**不返回空串**（空上下文对内核毫无意义）。
 */
function buildExtractPayload(params) {
    const markdown = markdownFromTree(params.tree);
    if (markdown.trim()) {
        const { text, truncated } = normalizeMarkdown(markdown, params.maxChars);
        return { url: params.url, title: params.title, text, truncated, format: 'markdown' };
    }
    const { text, truncated } = normalizeMarkdown(params.fallbackText ?? '', params.maxChars);
    return { url: params.url, title: params.title, text, truncated, format: 'text' };
}
