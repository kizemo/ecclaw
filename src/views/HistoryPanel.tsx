import { useCallback, useEffect, useMemo, useRef, useState, type JSX } from 'react'
import { api, type HostHistoryListItem } from '../api'
import {
  formatHistoryTime,
  groupHistoryByDay,
  hostOfUrl,
  selectRange,
  splitHighlight,
  toggleSelected,
  type HistoryRow
} from '../lib/history-view'

/**
 * 历史记录面板（第一百二十一阶段 · 对齐达笔 browser-history 页）。
 *
 * 达笔铁证（`dist/renderer/assets/browser-history-*.js`）：
 *   - 顶栏：标题「历史记录」+ 搜索框（placeholder「搜索历史记录」，220ms 防抖）+「删除（N）」
 *   - 左栏：「历史记录」（当前页）+「删除浏览数据」（打开清理弹窗）
 *   - 主体：按天分组（今天/昨天 + `YYYY年M月D日星期X`），每行 = 勾选框 + 时间 + 标题 + 域名
 *     + 「AI」标记（由 AI 助手访问）+ 行删除按钮
 *   - 多选：点行切换勾选，Shift+点选区间；批量删除前有确认弹窗（此操作无法撤销）
 *   - 空态：「您没有历史记录」/「没有匹配的历史记录」
 *
 * 口径差异（README §5.125 有写）：ecclaw 的历史按 **URL 聚合**（达笔按每次访问一条）
 * → 每 URL 一行，删除即删该 URL 的整条记录。
 */

export interface HistoryPanelProps {
  /** 关闭面板 */
  onClose: () => void
  /** 点标题 → 在当前标签页打开该地址（达笔 window.__navigate） */
  onOpenUrl: (url: string) => void
  /** 左栏「删除浏览数据」→ 打开已有的清理弹窗 */
  onOpenClearData: () => void
}

/** 搜索防抖（达笔同款 220ms） */
const SEARCH_DEBOUNCE_MS = 220

export default function HistoryPanel({
  onClose,
  onOpenUrl,
  onOpenClearData
}: HistoryPanelProps): JSX.Element {
  const [query, setQuery] = useState('')
  const [rows, setRows] = useState<HistoryRow[]>([])
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [error, setError] = useState('')
  /** 上一次点选的行下标（Shift 区间选用的锚点） */
  const anchorRef = useRef<number | null>(null)
  /** 请求序号：只认最后一次的结果，避免旧请求覆盖新搜索 */
  const seqRef = useRef(0)

  /** 拉列表（只读本地存储，零网络） */
  const load = useCallback(async (q: string): Promise<void> => {
    seqRef.current += 1
    const seq = seqRef.current
    setLoading(true)
    try {
      const items = await api.host.historyList(q)
      if (seq !== seqRef.current) return
      const list: HistoryRow[] = (items as HostHistoryListItem[]).map((it) => ({
        url: it.url,
        title: it.title,
        visitCount: it.visitCount,
        lastVisited: it.lastVisited,
        hasUserVisit: it.hasUserVisit,
        hasAgentVisit: it.hasAgentVisit
      }))
      setRows(list)
      // 换查询词 / 重新拉取后清空选择（达笔同款：重新查询后选中集重置）
      setSelected(new Set())
      anchorRef.current = null
      setError('')
    } catch (e) {
      if (seq !== seqRef.current) return
      setError(`读取历史记录失败：${(e as Error).message}`)
    } finally {
      if (seq === seqRef.current) setLoading(false)
    }
  }, [])

  /** 搜索词变化 → 220ms 防抖后重查 */
  useEffect(() => {
    const t = window.setTimeout(() => {
      void load(query)
    }, SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(t)
  }, [load, query])

  /** Esc 关闭面板 */
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.preventDefault()
        if (confirmOpen) setConfirmOpen(false)
        else onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [confirmOpen, onClose])

  const groups = useMemo(() => groupHistoryByDay(rows), [rows])

  /** 点行：切换勾选；Shift+点 → 选区间（达笔同款） */
  const toggleRow = useCallback(
    (index: number, shift: boolean): void => {
      const row = rows[index]
      if (!row) return
      setSelected((prev) => {
        if (shift && anchorRef.current !== null) {
          return selectRange(prev, rows, anchorRef.current, index)
        }
        anchorRef.current = index
        return toggleSelected(prev, row.url)
      })
    },
    [rows]
  )

  /** 删一行（行尾垃圾桶） */
  const removeOne = useCallback(
    async (url: string): Promise<void> => {
      try {
        await api.host.historyRemove([url])
        await load(query)
      } catch (e) {
        setError(`删除失败：${(e as Error).message}`)
      }
    },
    [load, query]
  )

  /** 批量删除（确认弹窗之后） */
  const removeSelected = useCallback(async (): Promise<void> => {
    const urls = [...selected]
    if (urls.length === 0) return
    try {
      await api.host.historyRemove(urls)
      setConfirmOpen(false)
      await load(query)
    } catch (e) {
      setError(`删除失败：${(e as Error).message}`)
    }
  }, [load, query, selected])

  const renderHighlight = (text: string): JSX.Element => {
    const parts = splitHighlight(text, query)
    return (
      <>
        {parts.map((p, i) =>
          p.hit ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>
        )}
      </>
    )
  }

  return (
    <div className="wb-history" data-testid="wb-history">
      <div className="wb-history-top">
        <h1 className="wb-history-title">历史记录</h1>
        <label className="wb-history-search">
          <input
            type="text"
            className="wb-history-search-input"
            data-testid="wb-history-search"
            placeholder="搜索历史记录"
            spellCheck={false}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="wb-history-top-spacer" />
        {selected.size > 0 ? (
          <button
            type="button"
            className="wb-history-del-btn"
            data-testid="wb-history-del-selected"
            onClick={() => setConfirmOpen(true)}
          >
            删除（{selected.size}）
          </button>
        ) : null}
        <button
          type="button"
          className="wb-history-close"
          data-testid="wb-history-close"
          title="关闭"
          onClick={onClose}
        >
          关闭
        </button>
      </div>

      <div className="wb-history-body">
        <nav className="wb-history-rail">
          <div className="wb-history-rail-item is-active" data-testid="wb-history-rail-history">
            历史记录
          </div>
          <div
            className="wb-history-rail-item"
            data-testid="wb-history-rail-clear"
            onClick={onOpenClearData}
          >
            删除浏览数据
          </div>
        </nav>

        <div className="wb-history-main">
          {error ? (
            <div className="wb-history-error" data-testid="wb-history-error" role="alert">
              {error}
            </div>
          ) : null}
          {groups.length === 0 && !loading ? (
            <div className="wb-history-empty" data-testid="wb-history-empty">
              {query ? '没有匹配的历史记录' : '您没有历史记录'}
            </div>
          ) : null}
          {groups.map((g) => (
            <div className="wb-history-card" key={g.key} data-testid="wb-history-group">
              <div className="wb-history-card-title">
                {g.prefix ? <span className="wb-history-card-prefix">{g.prefix}</span> : null}
                {g.date}
              </div>
              {g.items.map((row) => {
                const index = rows.indexOf(row)
                const on = selected.has(row.url)
                return (
                  <div
                    key={row.url}
                    className={`wb-history-row${on ? ' is-selected' : ''}`}
                    data-testid="wb-history-row"
                    data-url={row.url}
                    onClick={(e) => toggleRow(index, e.shiftKey)}
                  >
                    <span
                      role="checkbox"
                      aria-checked={on}
                      aria-label="选择"
                      className={`wb-history-check${on ? ' is-on' : ''}`}
                      data-testid="wb-history-check"
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleRow(index, e.shiftKey)
                      }}
                    />
                    <span className="wb-history-time" data-testid="wb-history-time">
                      {formatHistoryTime(row.lastVisited)}
                    </span>
                    <div className="wb-history-row-text">
                      <span
                        className="wb-history-row-title"
                        data-testid="wb-history-title"
                        title={row.title || row.url}
                        onClick={(e) => {
                          e.stopPropagation()
                          onOpenUrl(row.url)
                        }}
                      >
                        {renderHighlight(row.title || row.url)}
                      </span>
                      <span className="wb-history-row-domain" data-testid="wb-history-domain">
                        {renderHighlight(hostOfUrl(row.url))}
                      </span>
                    </div>
                    {row.hasAgentVisit ? (
                      <span
                        className="wb-history-ai"
                        data-testid="wb-history-ai"
                        title="由 AI 助手访问"
                      >
                        AI
                      </span>
                    ) : null}
                    <button
                      type="button"
                      className="wb-history-del-row"
                      aria-label="从历史记录中删除"
                      title="从历史记录中删除"
                      data-testid="wb-history-del-row"
                      onClick={(e) => {
                        e.stopPropagation()
                        void removeOne(row.url)
                      }}
                    >
                      ✕
                    </button>
                  </div>
                )
              })}
            </div>
          ))}
          {loading ? <div className="wb-history-loading">加载中…</div> : null}
        </div>
      </div>

      {confirmOpen ? (
        <div className="wb-history-overlay" data-testid="wb-history-confirm">
          <div className="wb-history-dialog">
            <h3 className="wb-history-dialog-title">删除历史记录</h3>
            <p className="wb-history-dialog-desc">
              确定要删除选中的 {selected.size} 条历史记录吗？此操作无法撤销。
            </p>
            <div className="wb-history-dialog-actions">
              <button
                type="button"
                className="wb-history-btn"
                data-testid="wb-history-confirm-cancel"
                onClick={() => setConfirmOpen(false)}
              >
                取消
              </button>
              <button
                type="button"
                className="wb-history-btn wb-history-btn-danger"
                data-testid="wb-history-confirm-ok"
                onClick={() => void removeSelected()}
              >
                删除
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
