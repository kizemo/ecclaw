import { useCallback, useEffect, useMemo, useRef, useState, type JSX } from 'react'
import { api, type HostDownloadItem } from '../api'
import { formatHistoryTime, hostOfUrl, splitHighlight } from '../lib/history-view'
import {
  downloadPercent,
  downloadStatusText,
  groupDownloadsByDay,
  type DownloadRow
} from '../lib/downloads-view'

/**
 * 下载内容面板（第一百二十二阶段 · 对齐达笔 browser-downloads 页）。
 *
 * 达笔铁证（`browser-downloads-*.js`）：
 *   - 顶栏：标题「下载内容」+ 搜索「搜索下载内容」+「全部清除」
 *   - 行：文件名（title 提示落盘路径）+ 状态文案 + 「来自 <域名>」+ 时间
 *     + 动作（打开 / 在文件夹中显示 / 从记录中移除）
 *   - 实时：主进程推 `browser-download-event` → 渲染侧按 id upsert 合并
 *   - 分组：今天 / 昨天 + `YYYY年M月D日`（与历史页同族）
 *
 * 本轮砍掉（README §5.126）：左栏「下载设置」组（无后端键，不造假控件）、
 * 暂停/继续/取消/重试、字节/秒速率、完成自动弹窗。
 */

export interface DownloadsPanelProps {
  /** 关闭面板 */
  onClose: () => void
}

/** 搜索防抖（HistoryPanel 同款 220ms） */
const SEARCH_DEBOUNCE_MS = 220

export default function DownloadsPanel({ onClose }: DownloadsPanelProps): JSX.Element {
  const [query, setQuery] = useState('')
  const [rows, setRows] = useState<DownloadRow[]>([])
  const [loading, setLoading] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [error, setError] = useState('')
  /** 请求序号：只认最后一次的结果，避免旧请求覆盖新搜索 */
  const seqRef = useRef(0)
  /** 当前查询词（事件合并时判断过滤命中，避免闭包过期） */
  const queryRef = useRef('')
  queryRef.current = query

  /** 拉列表（只读本地存储，零网络） */
  const load = useCallback(async (q: string): Promise<void> => {
    seqRef.current += 1
    const seq = seqRef.current
    setLoading(true)
    try {
      const items = await api.host.downloadsList(q)
      if (seq !== seqRef.current) return
      setRows(items as HostDownloadItem[])
      setError('')
    } catch (e) {
      if (seq !== seqRef.current) return
      setError(`读取下载记录失败：${(e as Error).message}`)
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

  /** 实时合并：主进程推 upsert → 按 id 并入 rows，保持 startedAt 倒序 */
  useEffect(() => {
    const off = api.host.onDownloadUpdate((ev) => {
      if (ev.kind !== 'upsert' || !ev.item) return
      const item = ev.item
      const q = queryRef.current.trim().toLowerCase()
      setRows((prev) => {
        const hit =
          !q ||
          item.filename.toLowerCase().includes(q) ||
          (item.sourcePageDomain ?? '').toLowerCase().includes(q) ||
          (item.url ?? '').toLowerCase().includes(q)
        const idx = prev.findIndex((r) => r.id === item.id)
        let next: DownloadRow[]
        if (idx >= 0) {
          next = prev.slice()
          next[idx] = item
        } else {
          if (!hit) return prev
          next = [item, ...prev]
        }
        next.sort((a, b) => (b.startedAt - a.startedAt) || (b.id - a.id))
        return next
      })
    })
    return off
  }, [])

  /** Esc：先关确认弹窗，再关面板（HistoryPanel 同款） */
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

  const groups = useMemo(() => groupDownloadsByDay(rows), [rows])

  /** 点文件名（completed）→ 系统默认程序打开 */
  const openFile = useCallback(async (row: DownloadRow): Promise<void> => {
    if (row.state !== 'completed') return
    try {
      await api.host.downloadsOpen(row.id)
    } catch {
      /* 打开失败不打断面板 */
    }
  }, [])

  /** 在文件夹中显示 */
  const reveal = useCallback(async (row: DownloadRow): Promise<void> => {
    try {
      await api.host.downloadsReveal(row.id)
    } catch {
      /* 资源管理器拉起失败不打断面板 */
    }
  }, [])

  /** 移除一行（不删文件） */
  const removeOne = useCallback(
    async (row: DownloadRow): Promise<void> => {
      try {
        await api.host.downloadsRemove([row.id])
        setRows((prev) => prev.filter((r) => r.id !== row.id))
      } catch (e) {
        setError(`移除失败：${(e as Error).message}`)
      }
    },
    []
  )

  /** 全部清除（确认弹窗之后；只清记录，不删文件） */
  const clearAll = useCallback(async (): Promise<void> => {
    const ids = rows.map((r) => r.id)
    if (ids.length === 0) return
    try {
      await api.host.downloadsRemove(ids)
      setConfirmOpen(false)
      setRows([])
    } catch (e) {
      setError(`清除失败：${(e as Error).message}`)
    }
  }, [rows])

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
    <div className="wb-dl" data-testid="wb-dl">
      <div className="wb-dl-top">
        <h1 className="wb-dl-title">下载内容</h1>
        <label className="wb-dl-search">
          <input
            type="text"
            className="wb-dl-search-input"
            data-testid="wb-dl-search"
            placeholder="搜索下载内容"
            spellCheck={false}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="wb-dl-top-spacer" />
        {rows.length > 0 ? (
          <button
            type="button"
            className="wb-dl-clear-btn"
            data-testid="wb-dl-clear-all"
            onClick={() => setConfirmOpen(true)}
          >
            全部清除
          </button>
        ) : null}
        <button
          type="button"
          className="wb-dl-close"
          data-testid="wb-dl-close"
          title="关闭"
          onClick={onClose}
        >
          关闭
        </button>
      </div>

      <div className="wb-dl-main">
        {error ? (
          <div className="wb-dl-error" data-testid="wb-dl-error" role="alert">
            {error}
          </div>
        ) : null}
        {groups.length === 0 && !loading ? (
          <div className="wb-dl-empty" data-testid="wb-dl-empty">
            {query ? '没有匹配的下载内容' : '暂无下载内容'}
          </div>
        ) : null}
        {groups.map((g) => (
          <div className="wb-dl-card" key={g.key} data-testid="wb-dl-group">
            <div className="wb-dl-card-title">
              {g.prefix ? <span className="wb-dl-card-prefix">{g.prefix}</span> : null}
              {g.date}
            </div>
            {g.items.map((row) => {
              const pct = downloadPercent(row)
              const openable = row.state === 'completed'
              return (
                <div
                  key={row.id}
                  className="wb-dl-row"
                  data-testid="wb-dl-row"
                  data-dl-id={row.id}
                  data-dl-state={row.state}
                >
                  <div className="wb-dl-row-main">
                    <span
                      className={`wb-dl-name${openable ? ' is-openable' : ''}`}
                      data-testid="wb-dl-name"
                      title={row.savePath || row.filename}
                      onClick={() => void openFile(row)}
                    >
                      {/* 行内「打开」= 点文件名（不加钮），openable 时给 e2e 留锚点 */}
                      {openable ? (
                        <span data-testid="wb-dl-open">{renderHighlight(row.filename)}</span>
                      ) : (
                        renderHighlight(row.filename)
                      )}
                    </span>
                    <span className="wb-dl-status" data-testid="wb-dl-status">
                      {downloadStatusText(row)}
                    </span>
                    {row.sourcePageDomain ? (
                      <span className="wb-dl-domain" data-testid="wb-dl-domain">
                        来自 {renderHighlight(row.sourcePageDomain)}
                      </span>
                    ) : null}
                  </div>
                  {row.state === 'progressing' ? (
                    <div className="wb-dl-progress" data-testid="wb-dl-progress">
                      <div
                        className={`wb-dl-progress-bar${pct === null ? ' is-indeterminate' : ''}`}
                        style={pct !== null ? { width: `${pct}%` } : undefined}
                      />
                    </div>
                  ) : null}
                  <span className="wb-dl-time" data-testid="wb-dl-time">
                    {formatHistoryTime(row.startedAt)}
                  </span>
                  {openable ? (
                    <button
                      type="button"
                      className="wb-dl-reveal"
                      title="在文件夹中显示"
                      data-testid="wb-dl-reveal"
                      onClick={() => void reveal(row)}
                    >
                      在文件夹中显示
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="wb-dl-remove"
                    aria-label="从下载记录中移除"
                    title="从下载记录中移除"
                    data-testid="wb-dl-remove"
                    onClick={() => void removeOne(row)}
                  >
                    ✕
                  </button>
                </div>
              )
            })}
          </div>
        ))}
        {loading ? <div className="wb-dl-loading">加载中…</div> : null}
      </div>

      {confirmOpen ? (
        <div className="wb-dl-overlay" data-testid="wb-dl-confirm">
          <div className="wb-dl-dialog">
            <h3 className="wb-dl-dialog-title">清除下载记录</h3>
            <p className="wb-dl-dialog-desc">
              确定要清除全部 {rows.length} 条下载记录吗？此操作不会删除已下载的文件。
            </p>
            <div className="wb-dl-dialog-actions">
              <button
                type="button"
                className="wb-dl-btn"
                data-testid="wb-dl-confirm-cancel"
                onClick={() => setConfirmOpen(false)}
              >
                取消
              </button>
              <button
                type="button"
                className="wb-dl-btn wb-dl-btn-danger"
                data-testid="wb-dl-confirm-ok"
                onClick={() => void clearAll()}
              >
                清除
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
