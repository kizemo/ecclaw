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

/** 页面节点树（页面内脚本产出的最小结构） */
export interface MdNode {
  /** 元素小写标签名；文本节点固定为 `'#text'` */
  tag: string
  /** 文本节点的原文 */
  text?: string
  /** `<a href>` */
  href?: string
  /** `<img src>` */
  src?: string
  /** `<img alt>` */
  alt?: string
  /** 代码块语言（`language-xxx` / `lang-xxx` / `highlight-xxx`） */
  lang?: string
  /** 子节点 */
  nodes?: MdNode[]
}

/** 容器型标签：内容按块递归，不自带 markdown 标记 */
const CONTAINER_TAGS = new Set([
  'body', 'html', 'div', 'section', 'article', 'main', 'header', 'footer', 'nav', 'aside',
  'figure', 'figcaption', 'details', 'summary', 'form', 'fieldset', 'address', 'center',
  'dl', 'dt', 'dd', 'label', 'caption', 'colgroup', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td'
])

/** 折叠空白：HTML 源码里的换行缩进不是内容 */
function normalizeWs(input: string): string {
  return input
    .replace(/ /g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** 取出全部原文（代码块用 —— 不能折叠空白） */
function rawText(nodes: MdNode[]): string {
  let out = ''
  for (const node of nodes) {
    if (node.tag === '#text') out += node.text ?? ''
    else if (node.nodes) out += rawText(node.nodes)
  }
  return out
}

/** 行内渲染：文本 + 强调 + 链接 + 图片 */
function inlineOf(nodes: MdNode[]): string {
  let out = ''
  for (const node of nodes) {
    switch (node.tag) {
      case '#text':
        out += node.text ?? ''
        break
      case 'br':
        out += '\n'
        break
      case 'strong':
      case 'b': {
        const inner = inlineOf(node.nodes ?? [])
        out += inner.trim() ? `**${inner.trim()}**` : inner
        break
      }
      case 'em':
      case 'i': {
        const inner = inlineOf(node.nodes ?? [])
        out += inner.trim() ? `*${inner.trim()}*` : inner
        break
      }
      case 'code': {
        const inner = rawText(node.nodes ?? []).trim()
        out += inner ? `\`${inner}\`` : ''
        break
      }
      case 'a': {
        const inner = inlineOf(node.nodes ?? [])
        const href = (node.href ?? '').trim()
        out += /^https?:\/\//i.test(href) ? `[${inner}](${href})` : inner
        break
      }
      case 'img': {
        const src = (node.src ?? '').trim()
        const alt = (node.alt ?? '').trim()
        out += /^https?:\/\//i.test(src) ? `![${alt}](${src})` : ''
        break
      }
      default:
        out += inlineOf(node.nodes ?? [])
    }
  }
  return normalizeWs(out)
}

/** 列表：`- ` / `1. `，嵌套列表按层级缩进两格 */
function renderList(nodes: MdNode[], ordered: boolean, depth: number): string {
  const lines: string[] = []
  let index = 0
  for (const node of nodes) {
    if (node.tag !== 'li') continue
    index += 1
    const indent = '  '.repeat(depth)
    const marker = ordered ? `${index}. ` : '- '
    const inlineNodes: MdNode[] = []
    const subLists: MdNode[] = []
    for (const child of node.nodes ?? []) {
      if (child.tag === 'ul' || child.tag === 'ol') subLists.push(child)
      else inlineNodes.push(child)
    }
    lines.push(`${indent}${marker}${inlineOf(inlineNodes)}`)
    for (const sub of subLists) lines.push(renderList(sub.nodes ?? [], sub.tag === 'ol', depth + 1))
  }
  return lines.join('\n')
}

/** 表格：GFM 管道表；表头取 thead 首行，没有 thead 时取首行（GFM 必须有表头） */
function renderTable(nodes: MdNode[]): string {
  const rows: { cells: string[]; header: boolean }[] = []
  const collect = (list: MdNode[], headerMode: boolean): void => {
    for (const node of list) {
      if (node.tag === 'thead' || node.tag === 'tbody' || node.tag === 'tfoot') {
        collect(node.nodes ?? [], node.tag === 'thead')
      } else if (node.tag === 'tr') {
        const cells = (node.nodes ?? []).filter((c) => c.tag === 'th' || c.tag === 'td')
        rows.push({
          cells: cells.map((c) =>
            inlineOf(c.nodes ?? [])
              .replace(/\|/g, '\\|')
              .replace(/\n/g, ' ')
              .trim()
          ),
          header: headerMode
        })
      }
    }
  }
  collect(nodes, false)
  if (rows.length === 0) return ''
  const headerIndex = rows.findIndex((r) => r.header)
  const header = headerIndex >= 0 ? rows[headerIndex] : rows[0]
  const body = rows.filter((_, i) => i !== (headerIndex >= 0 ? headerIndex : 0))
  const columns = Math.max(header.cells.length, ...body.map((r) => r.cells.length), 1)
  const pad = (cells: string[]): string[] => {
    const copy = cells.slice()
    while (copy.length < columns) copy.push('')
    return copy
  }
  const line = (cells: string[]): string => `| ${pad(cells).join(' | ')} |`
  const out = [line(header.cells), `| ${new Array(columns).fill('---').join(' | ')} |`]
  for (const row of body) out.push(line(row.cells))
  return out.join('\n')
}

/** 代码块：围栏 + 语言；内容里有 ``` 就用四个反引号 */
function renderCode(node: MdNode): string {
  const raw = rawText(node.nodes ?? []).replace(/\n+$/, '')
  const fence = raw.includes('```') ? '````' : '```'
  return `${fence}${node.lang ?? ''}\n${raw}\n${fence}`
}

/** 引用块：内部按块渲染，每行加 `> ` */
function renderQuote(node: MdNode): string {
  const blocks: string[] = []
  emitBlocks(node.nodes ?? [], blocks)
  const inner = blocks.join('\n\n').trim()
  if (!inner) return ''
  return inner
    .split('\n')
    .map((line) => `> ${line}`)
    .join('\n')
}

/** 块级渲染：把节点树摊平成 markdown 块 */
function emitBlocks(nodes: MdNode[], out: string[]): void {
  let inlineBuffer: string[] = []
  const flush = (): void => {
    const text = normalizeWs(inlineBuffer.join(' '))
    if (text) out.push(text)
    inlineBuffer = []
  }
  for (const node of nodes) {
    switch (node.tag) {
      case '#text':
        inlineBuffer.push(node.text ?? '')
        break
      case 'h1':
      case 'h2':
      case 'h3':
      case 'h4':
      case 'h5':
      case 'h6': {
        flush()
        const level = Number(node.tag.slice(1))
        const text = inlineOf(node.nodes ?? [])
        if (text) out.push(`${'#'.repeat(level)} ${text}`)
        break
      }
      case 'p': {
        flush()
        const text = inlineOf(node.nodes ?? [])
        if (text) out.push(text)
        break
      }
      case 'ul':
      case 'ol': {
        flush()
        const text = renderList(node.nodes ?? [], node.tag === 'ol', 0)
        if (text) out.push(text)
        break
      }
      case 'table': {
        flush()
        const text = renderTable(node.nodes ?? [])
        if (text) out.push(text)
        break
      }
      case 'pre': {
        flush()
        out.push(renderCode(node))
        break
      }
      case 'blockquote': {
        flush()
        const text = renderQuote(node)
        if (text) out.push(text)
        break
      }
      case 'hr': {
        flush()
        out.push('---')
        break
      }
      case 'br':
        inlineBuffer.push('\n')
        break
      case 'img':
        inlineBuffer.push(inlineOf([node]))
        break
      default: {
        if (CONTAINER_TAGS.has(node.tag)) {
          flush()
          emitBlocks(node.nodes ?? [], out)
        } else {
          inlineBuffer.push(inlineOf([node]))
        }
      }
    }
  }
  flush()
}

/** 节点树 → Markdown（纯函数，可在 node 侧直接断言） */
export function markdownFromTree(nodes: MdNode[] | null | undefined): string {
  const blocks: string[] = []
  emitBlocks(nodes ?? [], blocks)
  return blocks.join('\n\n')
}

/** 折叠多余空行 + 按预算截断（尽量切在行边界，不切半行） */
export function normalizeMarkdown(markdown: string, maxChars: number): { text: string; truncated: boolean } {
  const text = (markdown ?? '').replace(/\n{3,}/g, '\n\n').trim()
  if (text.length <= maxChars) return { text, truncated: false }
  const slice = text.slice(0, maxChars)
  const cut = slice.lastIndexOf('\n')
  const keep = cut > maxChars * 0.6 ? slice.slice(0, cut) : slice
  return { text: keep.trimEnd(), truncated: true }
}

/**
 * 组装提取结果（纯函数）。
 *
 * - 节点树能渲染出 markdown → 用 markdown（`format:'markdown'`）；
 * - 渲染不出（页面结构异常 / 脚本被页面改写 / 空页面）→ 降级到 innerText 纯文本
 *   （`format:'text'`），**不返回空串**（空上下文对内核毫无意义）。
 */
export function buildExtractPayload(params: {
  tree: MdNode[] | null | undefined
  fallbackText: string
  url: string
  title: string
  maxChars: number
}): { url: string; title: string; text: string; truncated: boolean; format: 'markdown' | 'text' } {
  const markdown = markdownFromTree(params.tree)
  if (markdown.trim()) {
    const { text, truncated } = normalizeMarkdown(markdown, params.maxChars)
    return { url: params.url, title: params.title, text, truncated, format: 'markdown' }
  }
  const { text, truncated } = normalizeMarkdown(params.fallbackText ?? '', params.maxChars)
  return { url: params.url, title: params.title, text, truncated, format: 'text' }
}

/**
 * 达笔式 saveMarkdown 的文件名净化（第九十八阶段，纯函数）。
 *
 * 逆向依据（达笔 asar `browser/private-browser-bridge.js`）：
 * ```js
 * function markdownFileName(value){
 *   return `${(typeof value=="string"?value:"").trim()
 *     .replace(/[\\/:*?"<>|]/g,"")   // 去非法文件名字符
 *     .replace(/\s+/g," ")           // 空白折叠
 *     .replace(/\.md$/i,"")          // 去重名后缀
 *     .trim() || "document"}.md`
 * }
 * ```
 * 返回**不含 `.md` 的基名**：拼后缀 + 重名去重交给落盘方（`library.ts`）。
 */
export function markdownBaseName(value: string): string {
  const base = (typeof value === 'string' ? value : '')
    .trim()
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\.md$/i, '')
    .trim()
  return base || 'document'
}

/**
 * 达笔式落盘文档 = 标题 + 元信息行 + 分隔线 + 正文（第九十八阶段，纯函数）。
 *
 * 达笔的原形状（`saveMarkdown` 动作）：
 * ```js
 * let metaLines=[`# ${article.title||"无标题"}`];
 * article.author&&metaLines.push("",`**作者**：${article.author}`);
 * article.publishTime&&metaLines.push(`**发布时间**：${article.publishTime}`);
 * metaLines.push("","---","",bodyMd);
 * ```
 * ecclaw 的页面没有作者/发布时间，取的是页面自己的**来源**与**保存时间**，
 * 形状保持一致（标题 → 元信息 → `---` → 正文）。
 */
export function buildSavedMarkdown(params: {
  title: string
  url: string
  body: string
  savedAt: string
}): string {
  const title = (params.title ?? '').trim() || '无标题'
  const lines: string[] = [`# ${title}`]
  const url = (params.url ?? '').trim()
  if (url) lines.push('', `**来源**：${url}`)
  const savedAt = (params.savedAt ?? '').trim()
  if (savedAt) lines.push(`**保存时间**：${savedAt}`)
  lines.push('', '---', '', params.body ?? '')
  return lines.join('\n')
}
