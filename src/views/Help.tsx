import { useEffect, useMemo, useState, type JSX } from 'react'
import {
  HELP_SECTIONS,
  blockSlug,
  blockText,
  searchHelp,
  type HelpBlock
} from '../help/content'

/**
 * 帮助中心（C46 · 第一百八十九阶段）
 *
 * 零新增依赖、零网络请求、零远程资源：内容全部来自 src/help/content.ts 的编译期字面量。
 * 样式内联在本文件（.help-*），只用 CSS 变量，渲染侧零裸 hex；
 * 不改 src/styles.css —— 该文件不在本环写集内。
 */
const HELP_CSS = `
.help { display: flex; flex-direction: column; height: 100%; min-height: 0; }
.help-head { flex: 0 0 auto; padding: 14px 22px 8px; border-bottom: 1px solid var(--line); }
.help-title { margin: 0 0 8px; font-size: var(--fs-19); font-weight: 600; color: var(--text-strong); }
.help-search-input {
  width: 360px; max-width: 100%; padding: 6px 10px; font-size: var(--fs-13);
  color: var(--text); background: var(--input-bg); border: 1px solid var(--input-border);
  border-radius: 4px; outline: none;
}
.help-results { margin-top: 8px; max-height: 190px; overflow: auto; }
.help-results-empty { font-size: var(--fs-12); color: var(--faint); padding: 4px 2px; }
.help-result {
  display: block; width: 100%; text-align: left; padding: 6px 10px; margin-bottom: 4px;
  border: 1px solid var(--line); border-radius: 4px; background: var(--panel);
  color: var(--text); font-size: var(--fs-12); cursor: pointer;
}
.help-result:hover { background: var(--hover); }
.help-result-label { color: var(--text-strong); }
.help-result-snip { color: var(--muted); margin-left: 8px; }
.help-grid { flex: 1; min-height: 0; display: grid; grid-template-columns: 220px 1fr; }
.help-toc { border-right: 1px solid var(--line); overflow: auto; padding: 10px 8px; }
.help-toc-item {
  display: block; width: 100%; text-align: left; padding: 6px 10px; margin-bottom: 2px;
  border: 0; border-radius: 4px; background: transparent; color: var(--text);
  font-size: var(--fs-13); cursor: pointer;
}
.help-toc-item:hover { background: var(--hover); }
.help-toc-item.active { background: var(--accent-soft); color: var(--on-accent-soft); }
.help-body { overflow: auto; padding: 16px 26px 40px; min-width: 0; }
.help-sec { margin-bottom: 26px; }
.help-sec-title { margin: 0 0 4px; font-size: var(--fs-19); font-weight: 600; color: var(--text-strong); }
.help-sec-sum { margin: 0 0 12px; font-size: var(--fs-12); color: var(--muted); }
.help-block { margin-bottom: 14px; scroll-margin-top: 8px; }
.help-block.hit { outline: 1px solid var(--accent); border-radius: 4px; padding: 4px 6px; margin-left: -6px; }
.help-block-title { margin: 0 0 6px; font-size: var(--fs-15); font-weight: 600; color: var(--text-strong); }
.help-p { margin: 0; font-size: var(--fs-13); color: var(--text); line-height: var(--dens-line); }
.help-ul, .help-ol { margin: 0; padding-left: 20px; font-size: var(--fs-13); color: var(--text); line-height: var(--dens-line); }
.help-ul li, .help-ol li { margin-bottom: 4px; }
.help-table { border-collapse: collapse; width: 100%; font-size: var(--fs-12); }
.help-table th, .help-table td { border: 1px solid var(--line); padding: 5px 8px; text-align: left; color: var(--text); }
.help-table th { background: var(--panel); color: var(--text-strong); }
.help-key { font-family: var(--font-mono); white-space: nowrap; }
.help-faq-item { border: 1px solid var(--line); border-radius: 6px; padding: 8px 12px; margin-bottom: 8px; background: var(--panel); }
.help-faq-item summary { cursor: pointer; font-size: var(--fs-13); color: var(--text-strong); }
.help-faq-item p { margin: 8px 0 0; font-size: var(--fs-12); color: var(--text); line-height: var(--dens-line); }
.help-body mark, .help-results mark { background: var(--accent-soft); color: var(--accent-sub); }
`

/** 把命中的关键词包成 <mark>（与设置页已有的 <mark> 口径一致） */
function markText(text: string, q: string): (JSX.Element | string)[] {
  if (!q) return [text]
  const lower = text.toLowerCase()
  const needle = q.toLowerCase()
  const out: (JSX.Element | string)[] = []
  let i = 0
  let n = 0
  for (;;) {
    const at = lower.indexOf(needle, i)
    if (at < 0) {
      if (i < text.length) out.push(text.slice(i))
      break
    }
    if (at > i) out.push(text.slice(i, at))
    out.push(<mark key={`m${n++}`}>{text.slice(at, at + needle.length)}</mark>)
    i = at + needle.length
  }
  return out
}

export default function Help(): JSX.Element {
  /** 搜索关键词 */
  const [query, setQuery] = useState('')
  /** 当前锚点（章节 id 或 章节 id + 块序号） */
  const [anchor, setAnchor] = useState<string>('')
  /** 锚点是章节还是块 */
  const [anchorIsBlock, setAnchorIsBlock] = useState(false)
  /** 高亮关键词（点搜索结果时带上） */
  const [flash, setFlash] = useState('')
  /** 当前选中的章节（目录高亮） */
  const [active, setActive] = useState<string>(HELP_SECTIONS[0].id)

  const hits = useMemo(() => searchHelp(query), [query])

  /** FAQ 折叠项的全局序号（保证 help-faq-<i> 全文档唯一） */
  const faqBase = useMemo(() => {
    const map = new Map<string, number>()
    let n = 0
    for (const s of HELP_SECTIONS) {
      s.blocks.forEach((b, i) => {
        // 基址按「本块条数」累加：每个 FAQ 块有多条折叠项，块间不能只 +1，否则 testid 重复
        if (b.kind === 'faq') {
          map.set(`${s.id}-${i}`, n)
          n += b.items.length
        }
      })
    }
    return map
  }, [])

  // 锚点跳转：切视图后滚到目标块
  useEffect(() => {
    if (!anchor) return
    const sel = `[data-testid="help-${anchorIsBlock ? 'anchor' : 'section'}-${anchor}"]`
    const el = document.querySelector(sel)
    if (el) el.scrollIntoView({ block: 'start' })
  }, [anchor, anchorIsBlock])

  /** 点目录：跳到章节 */
  const gotoSection = (id: string): void => {
    setActive(id)
    setAnchorIsBlock(false)
    setAnchor(id)
    setFlash('')
  }

  /** 点搜索结果：跳到章节或块，并把关键词带过去做高亮 */
  const gotoHit = (hit: { sectionId: string; blockIndex: number; slug: string }): void => {
    setActive(hit.sectionId)
    setAnchorIsBlock(hit.blockIndex >= 0)
    setAnchor(hit.blockIndex >= 0 ? hit.slug : hit.sectionId)
    setFlash(query.trim())
  }

  /** 渲染一个内容块 */
  const renderBlock = (
    block: HelpBlock,
    sectionId: string,
    index: number
  ): JSX.Element => {
    const slug = blockSlug(sectionId, index)
    const isTarget = anchorIsBlock && anchor === slug
    const q = isTarget ? flash : ''
    const cls = isTarget ? 'help-block hit' : 'help-block'
    const body = (): JSX.Element => {
      switch (block.kind) {
        case 'para':
          return <p className="help-p">{markText(block.text, q)}</p>
        case 'list':
          return (
            <ul className="help-ul">
              {block.items.map((it, i) => (
                <li key={i}>{markText(it, q)}</li>
              ))}
            </ul>
          )
        case 'steps':
          return (
            <ol className="help-ol">
              {block.items.map((it, i) => (
                <li key={i}>{markText(it, q)}</li>
              ))}
            </ol>
          )
        case 'table':
          return (
            <table className="help-table">
              <thead>
                <tr>
                  {block.head.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((r, ri) => (
                  <tr key={ri}>
                    {r.map((c, ci) => (
                      <td key={ci}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )
        case 'keys':
          return (
            <table className="help-table" data-testid="help-keys">
              <thead>
                <tr>
                  <th>按键</th>
                  <th>作用域</th>
                  <th>行为</th>
                </tr>
              </thead>
              <tbody>
                {block.rows.map((r, ri) => (
                  <tr key={ri}>
                    <td className="help-key">{r.keys}</td>
                    <td>{r.where}</td>
                    <td>{r.what}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        case 'faq': {
          const base = faqBase.get(`${sectionId}-${index}`) ?? 0
          return (
            <div className="help-faq">
              {block.items.map((it, i) => (
                <details
                  key={i}
                  className="help-faq-item"
                  data-testid={`help-faq-${base + i}`}
                >
                  <summary>{markText(it.q, q)}</summary>
                  <p>{markText(it.a, q)}</p>
                </details>
              ))}
            </div>
          )
        }
      }
    }
    return (
      <div className={cls} data-testid={`help-anchor-${slug}`}>
        {block.title ? <p className="help-block-title">{block.title}</p> : null}
        {body()}
      </div>
    )
  }

  return (
    <div className="help" data-testid="help-root">
      <style>{HELP_CSS}</style>
      <div className="help-head">
        <p className="help-title">帮助</p>
        <input
          className="help-search-input"
          data-testid="help-search"
          placeholder="搜索帮助内容…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="help-results" data-testid="help-results">
          {query.trim() && hits.length === 0 ? (
            <p className="help-results-empty">没有匹配的帮助内容</p>
          ) : null}
          {hits.map((hit, i) => (
            <button
              key={`${hit.sectionId}-${hit.blockIndex}-${i}`}
              className="help-result"
              data-testid={`help-result-${i}`}
              onClick={() => gotoHit(hit)}
            >
              <span className="help-result-label">{hit.label}</span>
              <span className="help-result-snip">{hit.snippet}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="help-grid">
        <nav className="help-toc" data-testid="help-toc">
          {HELP_SECTIONS.map((s) => (
            <button
              key={s.id}
              className={active === s.id ? 'help-toc-item active' : 'help-toc-item'}
              data-testid={`help-toc-${s.id}`}
              onClick={() => gotoSection(s.id)}
            >
              {s.title}
            </button>
          ))}
        </nav>
        <div className="help-body" data-testid="help-body">
          {HELP_SECTIONS.map((s) => (
            <section
              key={s.id}
              className="help-sec"
              data-testid={`help-section-${s.id}`}
            >
              <p className="help-sec-title">{s.title}</p>
              <p className="help-sec-sum">{s.summary}</p>
              {s.blocks.map((b, i) => renderBlock(b, s.id, i))}
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

/** 供测试与调试核对：某个块的纯文本 */
export function helpBlockPlainText(sectionId: string, index: number): string {
  const section = HELP_SECTIONS.find((s) => s.id === sectionId)
  if (!section) return ''
  return blockText(section.blocks[index])
}
