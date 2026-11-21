import { useCallback, useEffect, useMemo, useRef, useState, type JSX } from 'react'
import {
  api,
  type ChatMessage,
  type GatewayStatus,
  type HostContentExtract,
  type HostTabInfo
} from '../api'
import { normalizeUrl } from './Workbench'
import { buildChatPayload, buildErrorMessage } from './chat-payload'

/**
 * 对话视图（第九十六阶段：右侧栏浏览器 + 页面内容喂 Agents）。
 *
 * 逆向依据（rea 静态分析达笔 asar）：
 * - 达笔的 Agents 对话窗右侧带一栏浏览器（`browser:toggle-agent-panel`），
 *   并且有「把当前页发给对话」的通道（`browser-newtab:send-to-chat` / `browser:site-payload`）；
 * - 达笔侧栏浏览器用**独立 partition**（`persist:browser-agent-dabi`）。
 *
 * ecclaw 的做法（有意简化，如实说明）：
 * - 侧栏与工作台**共用同一套标签页**（同一个内嵌浏览器），不是两套浏览器 ——
 *   好处是账号保活状态一致，代价是侧栏里看到的就是工作台的标签页；
 * - 页面内容通过 `extractContent()` 取活动页正文（`document.body.innerText`），
 *   以「[浏览器页面上下文]」文本块拼在用户消息**前面**一起发给内核
 *   （不改 chat 协议：消息仍是纯文本）。
 */

export default function Chat({
  gateway,
  onOpenCanvas
}: {
  gateway: GatewayStatus | null
  /** 「在画布中新建」：把这条消息的文案变成一份画布文档 */
  onOpenCanvas?: (documentId: string) => void
}): JSX.Element {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [note, setNote] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  /* ---------- 右侧栏浏览器（第九十六阶段） ---------- */
  const [sideOpen, setSideOpen] = useState(false)
  const [sideTabs, setSideTabs] = useState<HostTabInfo[]>([])
  const [sideUrl, setSideUrl] = useState('')
  const [sideHint, setSideHint] = useState('')
  /** 已附加到对话的页面正文（null = 没附加） */
  const [attach, setAttach] = useState<HostContentExtract | null>(null)
  /** 页面占位盒（主进程按它的位置摆内嵌浏览器） */
  const sideBoxRef = useRef<HTMLDivElement | null>(null)
  /** 地址栏是否有焦点（有焦点就别用后台事件覆盖用户正在输入的内容） */
  const sideUrlFocusRef = useRef(false)

  useEffect(() => {
    void api.chat.history().then(setMessages)
  }, [])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  /* ---------- 标签页订阅（侧栏与工作台共用同一套标签页） ---------- */
  useEffect(() => {
    let off = (): void => undefined
    void api.host.tabs().then(setSideTabs)
    off = api.host.onTabUpdate(setSideTabs)
    return () => {
      off()
    }
  }, [])

  const sideActive = useMemo(() => sideTabs.find((t) => t.active) ?? null, [sideTabs])

  useEffect(() => {
    if (sideActive && !sideUrlFocusRef.current) setSideUrl(sideActive.url)
  }, [sideActive])

  /* ---------- 可见内嵌浏览器：占位盒位置 → 主进程 ---------- */
  useEffect(() => {
    if (!sideOpen) {
      void api.host.setViewport(null)
      return
    }
    const sync = (): void => {
      const el = sideBoxRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      if (rect.width < 10 || rect.height < 10) return
      void api.host.setViewport({
        x: rect.left,
        y: rect.top,
        width: rect.width,
        height: rect.height
      })
    }
    const raf = (): void => {
      void requestAnimationFrame(sync)
    }
    sync()
    window.addEventListener('resize', raf)
    window.addEventListener('scroll', raf, true)
    const ro = new ResizeObserver(sync)
    if (sideBoxRef.current) ro.observe(sideBoxRef.current)
    return () => {
      window.removeEventListener('resize', raf)
      window.removeEventListener('scroll', raf, true)
      ro.disconnect()
      void api.host.setViewport(null)
    }
  }, [sideOpen])

  const send = async (): Promise<void> => {
    const text = input.trim()
    if (!text || sending) return
    setInput('')
    setSending(true)
    // 附加的页面正文拼在消息前面 —— 消息仍是纯文本（不改 chat 协议）
    const payload = buildChatPayload(text, attach)
    setMessages((prev) => [
      ...prev,
      { role: 'user', content: text, ts: Date.now(), sessionId: 'default' }
    ])
    try {
      const reply = await api.chat.send(payload)
      setMessages((prev) => [...prev, reply])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: buildErrorMessage(err),
          ts: Date.now(),
          sessionId: 'default'
        }
      ])
    } finally {
      setSending(false)
    }
  }

  /** 第八十八阶段：会话 → 画布（对标达笔「先在会话里写文案 → 再拉起画布做图」） */
  const toCanvas = async (text: string): Promise<void> => {
    try {
      const snap = await api.canvas.createFromText(text)
      setNote('')
      onOpenCanvas?.(snap.document.documentId)
    } catch (err) {
      setNote(`新建画布失败：${(err as Error).message}`)
    }
  }

  /* ---------- 侧栏动作 ---------- */

  /** 侧栏地址栏导航（没有活动页就新开标签页） */
  const sideGo = useCallback((): void => {
    const url = normalizeUrl(sideUrl)
    if (!url) {
      setSideHint('请输入网址（含 . 或 http://）')
      return
    }
    setSideHint('')
    if (sideActive) {
      void api.host.navigate(url).then(setSideTabs)
    } else {
      void api.host.openTab(url).then(setSideTabs)
    }
  }, [sideUrl, sideActive])

  /** 提取当前活动页正文 → 附加到对话 */
  const extract = useCallback(async (): Promise<void> => {
    try {
      const info = await api.host.extractContent()
      setAttach(info)
      const kind = info.format === 'markdown' ? 'Markdown' : '纯文本'
      setSideHint(info.truncated ? `正文过长，已截断后附加（${kind}）` : `已附加当前页（${kind}）`)
    } catch (err) {
      setSideHint(`提取失败：${(err as Error).message}`)
    }
  }, [])

  /** 第九十八阶段：达笔式 saveMarkdown —— 当前页正文存成 .md 落文件库 */
  const saveMd = useCallback(async (): Promise<void> => {
    try {
      const res = await api.host.saveMarkdown()
      setSideHint(`已保存到文件库：${res.file.name}`)
    } catch (err) {
      setSideHint(`保存失败：${(err as Error).message}`)
    }
  }, [])

  return (
    <section className="view chat">
      <div className="view-head">
        <h1>对话</h1>
        <div className="actions">
          <span className="tag">{gateway?.running ? `内核 ${gateway.baseUrl}` : '内核未启动'}</span>
          <button
            type="button"
            className="chat-side-btn"
            data-testid="chat-side-toggle"
            title="在右侧打开内嵌浏览器"
            onClick={() => setSideOpen((v) => !v)}
          >
            {sideOpen ? '收起浏览器' : '浏览器'}
          </button>
        </div>
      </div>
      <div className="chat-split">
        <div className="chat-main">
          <div className="messages">
            {messages.length === 0 ? (
              <p className="empty">还没有对话。先在「大模型」页配置一个 Provider，再启动内核。</p>
            ) : null}
            {messages.map((msg, index) => (
              <div key={index} className={msg.role === 'user' ? 'msg user' : 'msg bot'}>
                <div className="msg-body">{msg.content}</div>
                <div className="msg-actions">
                  <button
                    className="link"
                    data-testid={`chat-to-canvas-${index}`}
                    title="用这条文案新建一份画布"
                    onClick={() => void toCanvas(msg.content)}
                  >
                    在画布中新建
                  </button>
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>
          {note ? <p className="empty">{note}</p> : null}
          {attach ? (
            <div className="chat-attach" data-testid="chat-attach">
              <span className="chat-attach-chip" data-testid="chat-attach-chip">
                <span>已附加：</span>
                {attach.title || attach.url}
                <span className="chat-attach-kind">
                  {attach.format === 'markdown' ? 'Markdown' : '纯文本'}
                </span>
              </span>
              <button
                type="button"
                className="chat-side-btn"
                data-testid="chat-attach-clear"
                onClick={() => setAttach(null)}
              >
                移除
              </button>
            </div>
          ) : null}
          <div className="composer">
            <textarea
              rows={3}
              value={input}
              placeholder="输入消息，Ctrl+Enter 发送"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                  e.preventDefault()
                  void send()
                }
              }}
            />
            <button className="primary" disabled={sending || !input.trim()} onClick={() => void send()}>
              {sending ? '发送中…' : '发送'}
            </button>
          </div>
        </div>

        {sideOpen ? (
          <aside className="chat-side" data-testid="chat-side">
            <div className="chat-side-bar">
              <input
                className="chat-side-url"
                data-testid="chat-side-url"
                placeholder="输入网址"
                spellCheck={false}
                value={sideUrl}
                onFocus={() => {
                  sideUrlFocusRef.current = true
                }}
                onBlur={() => {
                  sideUrlFocusRef.current = false
                }}
                onChange={(e) => setSideUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') sideGo()
                }}
              />
              <button
                type="button"
                className="chat-side-btn"
                data-testid="chat-side-new"
                title="新开标签页"
                onClick={() => void api.host.openTab('about:blank').then(setSideTabs)}
              >
                新标签
              </button>
              <button
                type="button"
                className="chat-side-btn"
                data-testid="chat-side-reload"
                title="刷新当前页"
                onClick={() => void api.host.reload().then(setSideTabs)}
              >
                刷新
              </button>
              <button
                type="button"
                className="chat-side-btn"
                data-testid="chat-side-extract"
                title="把当前页正文附加到对话"
                onClick={() => void extract()}
              >
                附加到对话
              </button>
              <button
                type="button"
                className="chat-side-btn"
                data-testid="chat-side-save-md"
                title="把当前页正文存成 .md 落文件库"
                onClick={() => void saveMd()}
              >
                存为 Markdown
              </button>
            </div>
            <div className="chat-side-page">
              {sideActive ? (
                <div className="chat-side-viewport" data-testid="chat-side-viewport" ref={sideBoxRef} />
              ) : (
                <div className="chat-side-empty" data-testid="chat-side-empty">
                  还没有打开的页面
                </div>
              )}
            </div>
            <div className="chat-side-tabs" data-testid="chat-side-tabs">
              {sideTabs.map((t) => (
                <button
                  key={t.tabId}
                  type="button"
                  className={t.active ? 'chat-side-tab active' : 'chat-side-tab'}
                  data-testid={`chat-side-tab-${t.tabId}`}
                  title={t.url || t.title || '新标签页'}
                  onClick={() => void api.host.switchTab(t.tabId).then(setSideTabs)}
                >
                  {t.title || t.url || '新标签页'}
                </button>
              ))}
            </div>
            {sideHint ? (
              <div className="chat-side-empty" data-testid="chat-side-hint">
                {sideHint}
              </div>
            ) : null}
          </aside>
        ) : null}
      </div>
    </section>
  )
}
