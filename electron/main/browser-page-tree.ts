/**
 * 页面内脚本：DOM → 可见节点树（第九十七阶段）。
 *
 * 单独成文件的理由：**这段代码要跑在页面上下文里**（`executeJavaScript`），
 * 不能被 TS 编译器改写，所以它是一段**字符串**而不是模块代码；
 * 渲染规则（节点树 → Markdown）在 `browser-markdown.ts` 里，是纯函数、可在 node 侧断言。
 *
 * 这里只做三件事：
 *   ① 判定「这个节点渲不渲染得出来」（display:none / visibility:hidden / aria-hidden / hidden）
 *      —— 与 `innerText` 的可见性口径一致（隐藏内容不进正文）；
 *   ② 跳过噪声标签（script / style / svg / 表单控件 / 媒体 …）；
 *   ③ 把剩下的 DOM 摊成有序的节点树（**文本与元素混排**，顺序不丢）。
 *
 * 注意：脚本里**不能出现反引号和 `${`**（外层是 TS 模板字符串）。
 */

/** 页面内脚本：返回可见节点树 JSON（`MdNode[]`），失败返回 null */
export const PAGE_TREE_SCRIPT = `(() => {
  const SKIP = new Set([
    'script', 'style', 'noscript', 'template', 'svg', 'canvas', 'iframe', 'object', 'embed',
    'link', 'meta', 'base', 'head', 'param', 'source', 'track', 'area', 'map',
    'audio', 'video', 'input', 'textarea', 'select', 'option', 'optgroup'
  ])
  let budget = 4000
  function isVisible(el) {
    if (!el || el.nodeType !== 1) return false
    if (el.hidden) return false
    if (el.getAttribute && el.getAttribute('aria-hidden') === 'true') return false
    let cs = null
    try { cs = window.getComputedStyle(el) } catch (e) { cs = null }
    if (cs) {
      if (cs.display === 'none') return false
      if (cs.visibility === 'hidden' || cs.visibility === 'collapse') return false
    }
    return true
  }
  function langOf(el) {
    let node = el
    for (let i = 0; node && i < 3; i++) {
      const cls = (node.getAttribute && node.getAttribute('class')) || ''
      const m = cls.match(/(?:language|lang|highlight)[-_]([A-Za-z0-9+#]+)/)
      if (m) return m[1]
      node = node.parentElement
    }
    return ''
  }
  function convert(el, keepWs) {
    if (!el || el.nodeType !== 1) return null
    const tag = el.tagName ? el.tagName.toLowerCase() : ''
    if (SKIP.has(tag)) return null
    if (budget-- <= 0) return null
    if (!isVisible(el)) return null
    const node = { tag: tag }
    if (tag === 'a') {
      const href = el.getAttribute('href')
      if (href) node.href = href
    }
    if (tag === 'img') {
      node.src = el.getAttribute('src') || ''
      node.alt = el.getAttribute('alt') || ''
    }
    if (tag === 'pre' || tag === 'code') {
      const lang = langOf(el)
      if (lang) node.lang = lang
    }
    const raw = keepWs || tag === 'pre' || tag === 'code'
    const kids = []
    for (const child of el.childNodes) {
      if (child.nodeType === 3) {
        const text = child.nodeValue || ''
        if (raw || text.trim()) kids.push({ tag: '#text', text: text })
      } else if (child.nodeType === 1) {
        const converted = convert(child, raw)
        if (converted) kids.push(converted)
      }
    }
    node.nodes = kids
    return node
  }
  const body = document.body
  if (!body) return null
  const root = convert(body, false)
  return root && root.nodes ? root.nodes : []
})()`

/** 页面内脚本：降级路径 —— 取渲染出来的纯文本 + url + title（第九十六阶段的口径保留） */
export const PAGE_TEXT_SCRIPT = `(() => {
  const raw = (document.body && (document.body.innerText || '')) || ''
  const text = raw.replace(/[ \\t]+\\n/g, '\\n').replace(/\\n{3,}/g, '\\n\\n').trim()
  return { url: location.href, title: document.title || '', text: text }
})()`
