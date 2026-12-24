import { useCallback, useEffect, useMemo, useRef, useState, type JSX } from 'react'
import {
  api,
  type AutomationRunHistoryEntry,
  type AutomationRunOutcome,
  type AutomationScriptInfo,
  type AutomationScriptList
} from '../api'
import AutomationScriptEditor, {
  actionLabel,
  type AutomationEditorMode
} from './AutomationScriptEditor'

/**
 * 自动化脚本界面（C64）—— 界面侧的 C62 引擎前端。
 *
 * 用户在这里看到「有哪些脚本」→ 按脚本声明的变量填表单 → 点「运行脚本」→
 * 看每一步的执行结果与产物（如 saveMarkdown 存下的文件路径）。
 *
 * 运行入口是用户自己在界面点的：主进程按 source='ui' 处理，写操作直接执行、
 * 不弹写确认卡（确认卡只留给 agent 触发的写操作）。
 */

/** 编辑器状态（新建 / 编辑 / 复制内置脚本到本地） */
interface EditorState {
  mode: AutomationEditorMode
  origin: 'local' | 'bundled'
  scriptId: string
  suggestedId: string
  initialScript: Record<string, unknown> | null
  sourceFile: string
}

/** 生成一个没被占用的副本 id（复制内置脚本到本地时用） */
function freeCopyId(base: string, existing: string[]): string {
  const taken = new Set(existing)
  let candidate = `${base}-copy`
  let n = 2
  while (taken.has(candidate)) {
    candidate = `${base}-copy-${n}`
    n += 1
  }
  return candidate
}

/** 脚本默认变量值 */
function defaultsOf(script: AutomationScriptInfo): Record<string, string> {
  const out: Record<string, string> = {}
  for (const v of script.variables) out[v.key] = v.defaultValue ?? ''
  return out
}

/** 只取文件名（目录路径太长，列表里用文件名即可） */
function baseName(file: string): string {
  const parts = file.split(/[\\/]/)
  return parts[parts.length - 1] || file
}

/** C67：文件是否在某个目录下（统一分隔符与大小写，仅用于界面判断是否本地脚本） */
function isInsideDir(file: string, dir: string): boolean {
  if (!file || !dir) return false
  const f = file.replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase()
  const d = dir.replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase()
  if (!d) return false
  return f.startsWith(d + '/')
}

/** 产物摘要（一行短描述） */
function summarize(value: unknown): string {
  if (value === null || value === undefined) return '—'
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (Array.isArray(value)) return `数组（${value.length} 项）`
  if (typeof value === 'object') {
    const parts: string[] = []
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (k === 'file') continue
      const text = typeof v === 'string' ? v : JSON.stringify(v)
      parts.push(`${k}: ${text ?? '—'}`)
    }
    return parts.length > 0 ? parts.join(' · ') : '（空对象）'
  }
  return JSON.stringify(value) ?? '—'
}

/** 产物里的文件路径（常见形态：{ file: { name, path } }） */
function filePathOf(value: unknown): string | null {
  if (!value || typeof value !== 'object') return null
  const file = (value as Record<string, unknown>).file
  if (!file || typeof file !== 'object') return null
  const path = (file as Record<string, unknown>).path
  return typeof path === 'string' ? path : null
}

/** 步骤结果里的值摘要 */
function stepValueText(value: unknown): string | null {
  if (value === undefined || value === null) return null
  if (typeof value === 'string') return value
  return summarize(value)
}

export default function AutomationScripts(): JSX.Element {
  const [list, setList] = useState<AutomationScriptList | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selectedIdRef = useRef<string | null>(null)
  const [values, setValues] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [running, setRunning] = useState(false)
  const [outcome, setOutcome] = useState<AutomationRunOutcome | null>(null)
  const [editor, setEditor] = useState<EditorState | null>(null)
  const [editorError, setEditorError] = useState('')
  const [history, setHistory] = useState<AutomationRunHistoryEntry[]>([])
  const [confirmDeleteFile, setConfirmDeleteFile] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [deleteNotice, setDeleteNotice] = useState('')
  const [historyBusy, setHistoryBusy] = useState(false)
  const [confirmDeleteRunId, setConfirmDeleteRunId] = useState('')
  const [confirmClearHistory, setConfirmClearHistory] = useState(false)
  const [historyError, setHistoryError] = useState('')
  const [historyNotice, setHistoryNotice] = useState('')

  /** C66：拉运行历史（读不到不打断主流程） */
  const loadHistory = useCallback(async (): Promise<void> => {
    try {
      setHistory(await api.automation.runs())
    } catch {
      /* 历史读不到只是少一块回看，不影响脚本清单与运行 */
    }
  }, [])

  /** 拉清单（刷新按钮 / 首次进入都用它） */
  const load = useCallback(async (): Promise<void> => {
    setLoading(true)
    try {
      const next = await api.automation.list()
      setList(next)
      setLoadError('')
      const picked =
        next.scripts.find((s) => s.id === selectedIdRef.current) ?? next.scripts[0] ?? null
      selectedIdRef.current = picked ? picked.id : null
      setSelectedId(picked ? picked.id : null)
      setValues(picked ? defaultsOf(picked) : {})
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
    void loadHistory()
  }, [load, loadHistory])

  const scripts = list?.scripts ?? []
  const issues = list?.issues ?? []
  const selected = useMemo(
    () => scripts.find((s) => s.id === selectedId) ?? null,
    [scripts, selectedId]
  )

  /** 选中脚本：变量按默认值重置，之前的结果清掉 */
  const select = (script: AutomationScriptInfo): void => {
    selectedIdRef.current = script.id
    setSelectedId(script.id)
    setValues(defaultsOf(script))
    setFormError('')
    setOutcome(null)
    setConfirmDeleteFile('')
    setDeleteError('')
    setDeleteNotice('')
    setConfirmDeleteRunId('')
    setConfirmClearHistory(false)
    setHistoryError('')
    setHistoryNotice('')
  }

  /** C67：确认后删除本地脚本文件（只允许本地目录里的 .json，界面先弹确认条） */
  const confirmDelete = async (): Promise<void> => {
    const target = confirmDeleteFile
    if (!target || deleting) return
    setDeleting(true)
    setDeleteError('')
    try {
      const res = await api.automation.delete(target)
      if (!res.ok) {
        setDeleteError(res.errors.join('；') || '删除失败')
        return
      }
      setDeleteNotice(`已删除：${baseName(target)}`)
      setConfirmDeleteFile('')
      if (selected && selected.source === target) setOutcome(null)
      await load()
      void loadHistory()
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : String(err))
    } finally {
      setDeleting(false)
    }
  }

  /** C68：确认后删除一条运行记录（只动 automation-runs.json，不动脚本与产物文件） */
  const confirmDeleteRun = async (id: string): Promise<void> => {
    if (!id || historyBusy) return
    setHistoryBusy(true)
    setHistoryError('')
    setHistoryNotice('')
    try {
      const res = await api.automation.deleteRun(id)
      if (!res.ok) {
        setHistoryError(res.errors.join('；') || '删除运行记录失败')
        return
      }
      setHistoryNotice(`已删除 1 条运行记录（剩余 ${res.remaining ?? 0} 条）`)
      setConfirmDeleteRunId('')
      await loadHistory()
    } catch (err) {
      setHistoryError(err instanceof Error ? err.message : String(err))
    } finally {
      setHistoryBusy(false)
    }
  }

  /** C68：确认后清空全部运行历史（所有脚本的本机运行记录） */
  const confirmClearRuns = async (): Promise<void> => {
    if (historyBusy) return
    setHistoryBusy(true)
    setHistoryError('')
    setHistoryNotice('')
    try {
      const res = await api.automation.clearRuns()
      if (!res.ok) {
        setHistoryError(res.errors.join('；') || '清空运行历史失败')
        return
      }
      setHistoryNotice(`已清空全部运行记录（共 ${res.removed ?? 0} 条）`)
      setConfirmClearHistory(false)
      setConfirmDeleteRunId('')
      await loadHistory()
    } catch (err) {
      setHistoryError(err instanceof Error ? err.message : String(err))
    } finally {
      setHistoryBusy(false)
    }
  }

  /** 新建脚本（模板起步） */
  const openNew = (): void => {
    setEditorError('')
    setEditor({
      mode: 'new',
      origin: 'local',
      scriptId: '',
      suggestedId: '',
      initialScript: null,
      sourceFile: ''
    })
  }

  /** 编辑脚本（内置脚本只读 ⇒ 走「复制到本地并编辑」） */
  const openEditor = async (script: AutomationScriptInfo): Promise<void> => {
    setEditorError('')
    try {
      const res = await api.automation.read(script.id)
      const local = res.origin === 'local'
      setEditor({
        mode: local ? 'edit' : 'copy',
        origin: res.origin,
        scriptId: res.id,
        suggestedId: local ? res.id : freeCopyId(res.id, scripts.map((s) => s.id)),
        initialScript: res.script,
        sourceFile: res.file
      })
    } catch (err) {
      setEditorError(err instanceof Error ? err.message : String(err))
    }
  }

  /** 保存成功后：关编辑器、刷新清单、选中新脚本 */
  const handleSaved = async (scriptId: string): Promise<void> => {
    setEditor(null)
    selectedIdRef.current = scriptId
    setSelectedId(scriptId)
    await load()
  }

  /** 运行脚本 */
  const run = async (): Promise<void> => {
    if (!selected) return
    const missing = selected.variables
      .filter((v) => v.required && !(values[v.key] ?? '').trim())
      .map((v) => v.label || v.key)
    if (missing.length > 0) {
      setFormError(`还有必填变量没填：${missing.join('、')}`)
      setOutcome(null)
      return
    }
    setFormError('')
    setRunning(true)
    setOutcome(null)
    try {
      const payload: Record<string, string> = {}
      for (const v of selected.variables) payload[v.key] = values[v.key] ?? ''
      const res = await api.automation.run(selected.id, payload)
      setOutcome(res)
    } catch (err) {
      setOutcome({
        ok: false,
        error: err instanceof Error ? err.message : String(err),
        durationMs: 0
      })
    } finally {
      setRunning(false)
      void loadHistory()
    }
  }

  const outputs = outcome?.result ? Object.entries(outcome.result.outputs) : []
  const totalMs = outcome?.result?.durationMs ?? outcome?.durationMs ?? 0
  const historyOfSelected = selected
    ? history.filter((entry) => entry.scriptId === selected.id)
    : []

  return (
    <section className="view auto-view" data-testid="auto-view">
      <div className="view-head auto-head">
        <h1>自动化脚本</h1>
        <div className="actions">
          <button data-testid="auto-new" onClick={openNew}>
            新建脚本
          </button>
          <button data-testid="auto-refresh" disabled={loading} onClick={() => void load()}>
            {loading ? '加载中…' : '刷新脚本'}
          </button>
          <button
            data-testid="auto-reveal-dir"
            onClick={() => void api.automation.revealLocalDir()}
          >
            打开本地脚本目录
          </button>
        </div>
      </div>

      <div className="auto-dirs">
        <div className="auto-dir">
          <span className="auto-dir-label">本地目录</span>
          <code className="auto-path" title={list?.localDir ?? ''}>
            {list?.localDir ?? '—'}
          </code>
        </div>
        <div className="auto-dir">
          <span className="auto-dir-label">内置目录</span>
          <code className="auto-path" title={list?.bundledDir ?? ''}>
            {list?.bundledDir ?? '—'}
          </code>
        </div>
        <p className="hint">往本地目录里放 .json 就是新增脚本；同名时本地覆盖内置。</p>
      </div>

      {deleteNotice ? (
        <p className="auto-notice" data-testid="auto-delete-done">
          {deleteNotice}
        </p>
      ) : null}

      {loadError ? <p className="auto-error" data-testid="auto-error">{loadError}</p> : null}

      {issues.length > 0 ? (
        <div className="auto-issues" data-testid="auto-issues">
          <strong className="auto-issues-title">{issues.length} 个脚本有问题</strong>
          {issues.map((issue) => {
            const deletable = isInsideDir(issue.file, list?.localDir ?? '')
            const confirmingIssue = confirmDeleteFile === issue.file
            return (
              <div className="auto-issue" key={issue.file} data-testid="auto-issue">
                <code className="auto-issue-file" title={issue.file}>
                  {baseName(issue.file)}
                </code>
                <span className="auto-issue-error">{issue.error}</span>
                {deletable ? (
                  confirmingIssue ? (
                    <span className="auto-issue-actions">
                      <button
                        className="auto-btn is-danger"
                        data-testid="auto-issue-delete-confirm"
                        disabled={deleting}
                        onClick={() => void confirmDelete()}
                      >
                        {deleting ? '删除中…' : '确认删除'}
                      </button>
                      <button
                        className="auto-btn"
                        data-testid="auto-issue-delete-cancel"
                        disabled={deleting}
                        onClick={() => {
                          setConfirmDeleteFile('')
                          setDeleteError('')
                        }}
                      >
                        取消
                      </button>
                    </span>
                  ) : (
                    <button
                      className="auto-btn"
                      data-testid="auto-issue-delete"
                      onClick={() => {
                        setDeleteError('')
                        setConfirmDeleteFile(issue.file)
                      }}
                    >
                      删除文件
                    </button>
                  )
                ) : null}
                {confirmingIssue && deleteError ? (
                  <p className="auto-error" data-testid="auto-delete-error">
                    {deleteError}
                  </p>
                ) : null}
              </div>
            )
          })}
        </div>
      ) : null}

      {scripts.length === 0 ? (
        <div className="auto-empty">
          <p className="empty">还没有自动化脚本</p>
          <p className="hint">
            把 .json 脚本文件放进本地目录（<code className="auto-path">{list?.localDir ?? '—'}</code>
            ），再点「刷新脚本」。
          </p>
        </div>
      ) : (
        <div className="auto-wrap">
          <div className="auto-list">
            {scripts.map((script) => (
              <button
                key={script.id}
                className={script.id === selectedId ? 'auto-item is-active' : 'auto-item'}
                data-testid="auto-script-item"
                data-script-id={script.id}
                onClick={() => select(script)}
              >
                <span className="auto-item-top">
                  <span className="auto-item-name">{script.name}</span>
                  <span
                    className={
                      script.origin === 'local' ? 'auto-badge is-local' : 'auto-badge is-bundled'
                    }
                  >
                    {script.origin === 'local' ? '本地' : '内置'}
                  </span>
                </span>
                <span className="auto-item-meta">
                  {script.steps} 步 · {script.platform}
                </span>
                <span className="auto-item-desc">{script.description}</span>
              </button>
            ))}
          </div>

          <div className="auto-detail">
            {selected ? (
              <>
                <h2 className="auto-detail-title">{selected.name}</h2>
                <p className="hint auto-detail-desc">{selected.description}</p>

                <dl className="auto-meta">
                  <div className="auto-meta-row">
                    <dt>平台</dt>
                    <dd>{selected.platform}</dd>
                  </div>
                  {selected.startUrl ? (
                    <div className="auto-meta-row">
                      <dt>起始地址</dt>
                      <dd>
                        <code className="auto-path">{selected.startUrl}</code>
                      </dd>
                    </div>
                  ) : null}
                </dl>

                <h3 className="auto-section">变量</h3>
                {formError ? (
                  <p className="auto-error" data-testid="auto-error">
                    {formError}
                  </p>
                ) : null}
                <div className="auto-form">
                  {selected.variables.length === 0 ? (
                    <p className="hint">这个脚本不需要填变量。</p>
                  ) : (
                    selected.variables.map((v) => (
                      <label className="auto-var" key={v.key}>
                        <span className="auto-var-label">
                          {v.label || v.key}
                          {v.required ? <em className="auto-req">必填</em> : null}
                        </span>
                        <input
                          type="text"
                          data-testid={`auto-var-${v.key}`}
                          placeholder={v.placeholder ?? ''}
                          value={values[v.key] ?? ''}
                          onChange={(e) =>
                            setValues((prev) => ({ ...prev, [v.key]: e.target.value }))
                          }
                        />
                      </label>
                    ))
                  )}
                </div>

                <h3 className="auto-section">步骤预览</h3>
                <ol className="auto-steps is-preview">
                  {selected.stepList.map((step, i) => (
                    <li className="auto-step" key={`${i}-${step.action}`} data-testid="auto-preview-step">
                      <span className="auto-step-index">{i + 1}</span>
                      <span className="auto-step-action">{actionLabel(step.action)}</span>
                      <span className="auto-step-desc">{step.description}</span>
                    </li>
                  ))}
                </ol>

                <div className="auto-run-row">
                  <button
                    className="primary auto-btn"
                    data-testid="auto-run"
                    disabled={running}
                    onClick={() => void run()}
                  >
                    {running ? '运行中…' : '运行脚本'}
                  </button>
                  {running ? (
                    <span className="auto-running" data-testid="auto-running">
                      运行中…
                    </span>
                  ) : null}
                  <button
                    className="auto-btn"
                    data-testid="auto-edit"
                    onClick={() => void openEditor(selected)}
                  >
                    {selected.origin === 'local' ? '编辑脚本' : '复制到本地并编辑'}
                  </button>
                  {selected.origin === 'local' ? (
                    <button
                      className="auto-btn is-danger"
                      data-testid="auto-delete"
                      disabled={deleting}
                      onClick={() => {
                        setDeleteError('')
                        setConfirmDeleteFile(selected.source)
                      }}
                    >
                      删除脚本
                    </button>
                  ) : null}
                </div>

                {selected.origin === 'local' && confirmDeleteFile === selected.source ? (
                  <div className="auto-confirm" data-testid="auto-delete-confirm-box">
                    <p className="auto-confirm-text">
                      确定删除本地脚本「{selected.name}」？文件会被永久删除，无法恢复。
                    </p>
                    <div className="auto-confirm-actions">
                      <button
                        className="auto-btn is-danger"
                        data-testid="auto-delete-confirm"
                        disabled={deleting}
                        onClick={() => void confirmDelete()}
                      >
                        {deleting ? '删除中…' : '确认删除'}
                      </button>
                      <button
                        className="auto-btn"
                        data-testid="auto-delete-cancel"
                        disabled={deleting}
                        onClick={() => {
                          setConfirmDeleteFile('')
                          setDeleteError('')
                        }}
                      >
                        取消
                      </button>
                    </div>
                    {deleteError ? (
                      <p className="auto-error" data-testid="auto-delete-error">
                        {deleteError}
                      </p>
                    ) : null}
                  </div>
                ) : null}

                {outcome ? (
                  <div
                    className="auto-result"
                    data-testid="auto-result"
                    data-ok={outcome.ok ? 'true' : 'false'}
                  >
                    <div className={outcome.ok ? 'auto-banner is-ok' : 'auto-banner is-fail'}>
                      {outcome.ok ? '运行成功' : '运行失败'}
                    </div>
                    {!outcome.ok && outcome.error ? (
                      <p className="auto-error" data-testid="auto-error">
                        {outcome.error}
                      </p>
                    ) : null}

                    {outcome.result ? (
                      <>
                        <ol className="auto-steps">
                          {outcome.result.steps.map((step) => {
                            const valueText = stepValueText(step.value)
                            return (
                              <li
                                className="auto-step"
                                key={`${step.index}-${step.action}`}
                                data-testid="auto-step"
                                data-action={step.action}
                              >
                                <span className="auto-step-index">{step.index}</span>
                                <span className="auto-step-action">{actionLabel(step.action)}</span>
                                <span className="auto-step-desc">{step.description ?? ''}</span>
                                {valueText ? (
                                  <span className="auto-step-value">{valueText}</span>
                                ) : null}
                                <span className="auto-step-ms">{step.durationMs} ms</span>
                              </li>
                            )
                          })}
                        </ol>

                        {outputs.length > 0 ? (
                          <div className="auto-outputs">
                            {outputs.map(([key, value]) => {
                              const path = filePathOf(value)
                              return (
                                <div
                                  className="auto-output"
                                  key={key}
                                  data-testid="auto-output"
                                  data-output-key={key}
                                >
                                  <span className="auto-output-key">{key}</span>
                                  <span className="auto-output-value">{summarize(value)}</span>
                                  {path ? (
                                    <code className="auto-output-path">{path}</code>
                                  ) : null}
                                </div>
                              )
                            })}
                          </div>
                        ) : null}

                        <p className="hint auto-total">总耗时 {totalMs} ms</p>
                      </>
                    ) : null}
                  </div>
                ) : null}

                <div className="auto-history-bar">
                  <h3 className="auto-section">最近运行记录</h3>
                  {historyOfSelected.length > 0 ? (
                    <button
                      className="auto-btn auto-history-clear-btn"
                      data-testid="auto-history-clear"
                      disabled={historyBusy}
                      onClick={() => {
                        setHistoryError('')
                        setHistoryNotice('')
                        setConfirmDeleteRunId('')
                        setConfirmClearHistory(true)
                      }}
                    >
                      清空全部
                    </button>
                  ) : null}
                </div>
                {historyNotice ? (
                  <p className="auto-notice" data-testid="auto-history-notice">
                    {historyNotice}
                  </p>
                ) : null}
                {historyError ? (
                  <p className="auto-error" data-testid="auto-history-error">
                    {historyError}
                  </p>
                ) : null}
                {confirmClearHistory ? (
                  <div className="auto-confirm" data-testid="auto-history-clear-box">
                    <p className="auto-confirm-text">
                      确定清空全部运行历史？所有脚本的本机运行记录都会被删除，无法恢复（脚本文件与已保存的产物不受影响）。
                    </p>
                    <div className="auto-confirm-actions">
                      <button
                        className="auto-btn is-danger"
                        data-testid="auto-history-clear-confirm"
                        disabled={historyBusy}
                        onClick={() => void confirmClearRuns()}
                      >
                        {historyBusy ? '清空中…' : '确认清空'}
                      </button>
                      <button
                        className="auto-btn"
                        data-testid="auto-history-clear-cancel"
                        disabled={historyBusy}
                        onClick={() => {
                          setConfirmClearHistory(false)
                          setHistoryError('')
                        }}
                      >
                        取消
                      </button>
                    </div>
                  </div>
                ) : null}
                {historyOfSelected.length === 0 ? (
                  <p className="hint" data-testid="auto-history-empty">
                    还没有运行记录。跑一次后这里会留下步骤与结果摘要（保存在本机，最近 50 条）。
                  </p>
                ) : (
                  <ol className="auto-history" data-testid="auto-history">
                    {historyOfSelected.map((entry) => {
                      const entryOutputs = Object.entries(entry.outputs ?? {})
                      return (
                        <li
                          className="auto-history-item"
                          key={entry.id}
                          data-testid="auto-history-item"
                          data-ok={entry.ok ? 'true' : 'false'}
                          data-script-id={entry.scriptId}
                        >
                          <div className="auto-history-head">
                            <span className={entry.ok ? 'auto-badge is-ok' : 'auto-badge is-fail'}>
                              {entry.ok ? '成功' : '失败'}
                            </span>
                            <span className="auto-history-time">{entry.startedAt}</span>
                            <span className="auto-history-meta">
                              {entry.steps.length} 步 · {entry.durationMs} ms
                            </span>
                            <span className="auto-history-actions">
                              <button
                                className="auto-btn"
                                data-testid="auto-history-delete"
                                disabled={historyBusy}
                                onClick={() => {
                                  setHistoryError('')
                                  setHistoryNotice('')
                                  setConfirmClearHistory(false)
                                  setConfirmDeleteRunId(entry.id)
                                }}
                              >
                                删除
                              </button>
                            </span>
                          </div>
                          {confirmDeleteRunId === entry.id ? (
                            <div className="auto-confirm" data-testid="auto-history-delete-box">
                              <p className="auto-confirm-text">
                                确定删除这条运行记录？删除后无法恢复。
                              </p>
                              <div className="auto-confirm-actions">
                                <button
                                  className="auto-btn is-danger"
                                  data-testid="auto-history-delete-confirm"
                                  disabled={historyBusy}
                                  onClick={() => void confirmDeleteRun(entry.id)}
                                >
                                  {historyBusy ? '删除中…' : '确认删除'}
                                </button>
                                <button
                                  className="auto-btn"
                                  data-testid="auto-history-delete-cancel"
                                  disabled={historyBusy}
                                  onClick={() => {
                                    setConfirmDeleteRunId('')
                                    setHistoryError('')
                                  }}
                                >
                                  取消
                                </button>
                              </div>
                            </div>
                          ) : null}
                          {!entry.ok && entry.error ? (
                            <p className="auto-error">{entry.error}</p>
                          ) : null}
                          {entry.steps.length > 0 || entryOutputs.length > 0 ? (
                            <details className="auto-history-detail" data-testid="auto-history-detail">
                              <summary>看步骤与产物</summary>
                              {entry.steps.length > 0 ? (
                                <ol className="auto-steps">
                                  {entry.steps.map((step) => {
                                    const valueText = stepValueText(step.value)
                                    return (
                                      <li
                                        className="auto-step"
                                        key={`${entry.id}-${step.index}`}
                                        data-testid="auto-history-step"
                                        data-action={step.action}
                                      >
                                        <span className="auto-step-index">{step.index}</span>
                                        <span className="auto-step-action">
                                          {actionLabel(step.action)}
                                        </span>
                                        <span className="auto-step-desc">
                                          {step.description ?? ''}
                                        </span>
                                        {valueText ? (
                                          <span className="auto-step-value">{valueText}</span>
                                        ) : null}
                                        <span className="auto-step-ms">{step.durationMs} ms</span>
                                      </li>
                                    )
                                  })}
                                </ol>
                              ) : null}
                              {entryOutputs.length > 0 ? (
                                <div className="auto-outputs">
                                  {entryOutputs.map(([key, value]) => {
                                    const path = filePathOf(value)
                                    return (
                                      <div
                                        className="auto-output"
                                        key={key}
                                        data-testid="auto-history-output"
                                        data-output-key={key}
                                      >
                                        <span className="auto-output-key">{key}</span>
                                        <span className="auto-output-value">
                                          {summarize(value)}
                                        </span>
                                        {path ? (
                                          <code className="auto-output-path">{path}</code>
                                        ) : null}
                                      </div>
                                    )
                                  })}
                                </div>
                              ) : null}
                            </details>
                          ) : null}
                        </li>
                      )
                    })}
                  </ol>
                )}
              </>
            ) : (
              <p className="hint">左侧选一个脚本，看它的变量与步骤。</p>
            )}
          </div>
        </div>
      )}

      {editorError ? (
        <p className="auto-error" data-testid="auto-editor-error">
          {editorError}
        </p>
      ) : null}

      {editor ? (
        <AutomationScriptEditor
          mode={editor.mode}
          origin={editor.origin}
          scriptId={editor.scriptId}
          suggestedId={editor.suggestedId}
          initialScript={editor.initialScript}
          sourceFile={editor.sourceFile}
          localDir={list?.localDir ?? ''}
          onCancel={() => setEditor(null)}
          onSaved={(id) => void handleSaved(id)}
        />
      ) : null}
    </section>
  )
}
