import { useEffect, useMemo, useState, type JSX } from 'react'
import {
  api,
  type EcommerceLinkPlanCreateInput,
  type EcommerceLinkPlanMeta,
  type EcommerceLinkPlanTableOutcome
} from '../api'

/** 允许任意字段访问的任务对象（主进程 link-plan.cjs 的结构由既有自测守护） */
type Job = Record<string, any>

const STATUS_LABEL: Record<string, string> = {
  draft: '草稿',
  estimated: '已估算',
  running: '运行中',
  paused: '已暂停',
  reviewing: '待人工复核',
  done: '已完成',
  failed: '失败',
  terminated: '已终止'
}

function statusText(status: string): string {
  return STATUS_LABEL[status] || status || '未选择'
}

/**
 * E6b：电商工具箱 · 词根/链接企划面板（消费 E4 link-plan-runner）。
 *
 * - 读两张本地 xlsx 表（关键词表 / 市场排行表，主进程解析首表）→ 新建企划任务；
 * - 估算 → 用户勾选确认门（估算指纹随确认上送）→ 启动 / 运行（模型调用经主进程 runner）；
 * - 运行控制：暂停 / 继续 / 终止；
 * - 人工复核：分页预览 20 列方案列表、更正类目、按页排除 / 恢复 / 保留、确认保留并重新编号、导出 xlsx/csv。
 */
export default function EcommerceLinkPlan(): JSX.Element {
  const [meta, setMeta] = useState<EcommerceLinkPlanMeta | null>(null)
  const [jobs, setJobs] = useState<Array<{ jobId: string; status: string; category: string; updatedAt: string }>>([])
  const [jobsDir, setJobsDir] = useState('')
  const [jobId, setJobId] = useState('')
  const [job, setJob] = useState<Job | null>(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const [category, setCategory] = useState('保温杯')
  const [srcPage, setSrcPage] = useState('保温杯')
  const [srcHot, setSrcHot] = useState('保温杯')
  const [srcUser, setSrcUser] = useState('保温杯')
  const [keywordsPath, setKeywordsPath] = useState('')
  const [marketPath, setMarketPath] = useState('')
  const [keywordsTable, setKeywordsTable] = useState<EcommerceLinkPlanTableOutcome | null>(null)
  const [marketTable, setMarketTable] = useState<EcommerceLinkPlanTableOutcome | null>(null)
  const [createError, setCreateError] = useState('')

  const [confirmChecked, setConfirmChecked] = useState(false)
  const [busy, setBusy] = useState(false)

  const [page, setPage] = useState(0)
  const [preview, setPreview] = useState<Job | null>(null)
  const [previewError, setPreviewError] = useState('')
  const [reviewError, setReviewError] = useState('')
  const [newCategory, setNewCategory] = useState('')
  const [correctResult, setCorrectResult] = useState('')
  const [keepResult, setKeepResult] = useState('')
  const [exportResult, setExportResult] = useState('')

  const status = job && typeof job.status === 'string' ? job.status : ''
  const columns: string[] = useMemo(() => {
    const fromMeta = meta && Array.isArray(meta.columns) ? meta.columns : []
    if (fromMeta.length) return fromMeta
    const firstRow = preview && Array.isArray(preview.rows) && preview.rows[0] ? preview.rows[0].row : null
    return firstRow && typeof firstRow === 'object' ? Object.keys(firstRow) : []
  }, [meta, preview])

  async function refreshList(): Promise<void> {
    const list = await api.ecommerce.linkPlanList()
    if (!list.ok) {
      setError(list.message || '任务列表加载失败')
      return
    }
    setJobs(list.jobs || [])
    if (list.jobsDir) setJobsDir(list.jobsDir)
  }

  async function loadJob(id: string): Promise<void> {
    if (!id) {
      setJob(null)
      setPreview(null)
      return
    }
    const out = await api.ecommerce.linkPlanRead(id)
    if (!out.ok || !out.job) {
      setJob(null)
      setError(out.message || `读取任务失败：${id}`)
      return
    }
    setError('')
    setJob(out.job)
    setJobId(id)
    setConfirmChecked(false)
    setPreviewError('')
    setReviewError('')
    setCorrectResult('')
    setKeepResult('')
    setExportResult('')
    setPage(0)
  }

  useEffect(() => {
    let alive = true
    void (async () => {
      try {
        const [m, list] = await Promise.all([api.ecommerce.linkPlanMeta(), api.ecommerce.linkPlanList()])
        if (!alive) return
        setMeta(m)
        setJobsDir(list.jobsDir || m.jobsDir || '')
        setJobs(list.jobs || [])
      } catch (err) {
        if (alive) setError(`面板初始化失败：${String(err)}`)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  // 进入待复核/已完成且选中任务时自动拉当前页预览（依赖任务修订号，避免动作后不刷新）
  const revision = job && typeof job.revision === 'number' ? job.revision : 0
  const selectedJobId = job && typeof job.jobId === 'string' ? job.jobId : ''
  useEffect(() => {
    if (!selectedJobId) return
    if (status !== 'reviewing' && status !== 'done') {
      setPreview(null)
      return
    }
    let alive = true
    void (async () => {
      // UI 页码是 0 基，core.previewReview 的页码是 1 基（parsePageId 只接受 1..totalPages）
      const out = await api.ecommerce.linkPlanPreview(selectedJobId, page + 1)
      if (!alive) return
      if (!out.ok || !out.preview) {
        setPreviewError(out.message || '预览加载失败')
        setPreview(null)
        return
      }
      setPreviewError('')
      setPreview(out.preview)
    })()
    return () => {
      alive = false
    }
  }, [selectedJobId, status, revision, page])

  async function handleSelectJob(id: string): Promise<void> {
    await loadJob(id)
  }

  async function handleReadTable(which: 'keywords' | 'market'): Promise<void> {
    const p = which === 'keywords' ? keywordsPath : marketPath
    const out = await api.ecommerce.linkPlanReadTable({ path: p })
    if (!out.ok) {
      setCreateError(out.message || '读取表格失败')
      return
    }
    setCreateError('')
    if (which === 'keywords') setKeywordsTable(out)
    else setMarketTable(out)
  }

  async function handleCreate(): Promise<void> {
    if (!keywordsTable || !keywordsTable.ok) {
      setCreateError('请先读取关键词表（.xlsx）')
      return
    }
    const input: EcommerceLinkPlanCreateInput = {
      category,
      keywordsTable: {
        name: keywordsTable.sheetName || 'Sheet1',
        columns: keywordsTable.columns || [],
        rows: keywordsTable.rows || []
      },
      sources: { pageCategory: srcPage, hotWordCategory: srcHot, userCategory: srcUser }
    }
    if (marketTable && marketTable.ok) {
      input.marketTable = {
        name: marketTable.sheetName || 'Sheet1',
        columns: marketTable.columns || [],
        rows: marketTable.rows || []
      }
    }
    const out = await api.ecommerce.linkPlanCreate(input)
    if (!out.ok || !out.job) {
      setCreateError(`${out.code || 'CREATE_FAILED'}：${out.message || '新建企划任务失败'}`)
      return
    }
    setCreateError('')
    const id = String(out.job.jobId || '')
    await refreshList()
    await loadJob(id)
    setNotice(`已新建词根/链接企划任务：${id}（草稿）`)
  }

  function adoptJobOutcome(out: { ok: boolean; job?: Job; code?: string; message?: string }, okText?: string): boolean {
    if (!out.ok || !out.job) {
      setError(`${out.code || 'ACTION_FAILED'}：${out.message || '操作失败'}`)
      return false
    }
    setError('')
    setJob(out.job)
    if (okText) setNotice(okText)
    void refreshList()
    return true
  }

  async function handleEstimate(): Promise<void> {
    if (!jobId) return
    setBusy(true)
    try {
      const out = await api.ecommerce.linkPlanEstimate(jobId)
      adoptJobOutcome(out, '已估算调用预算，请核对后勾选确认')
    } finally {
      setBusy(false)
    }
  }

  async function handleConfirm(): Promise<void> {
    if (!job || !jobId) return
    setBusy(true)
    try {
      const out = await api.ecommerce.linkPlanConfirm(jobId, {
        confirmedByUser: true,
        estimateFingerprint: typeof job.estimateFingerprint === 'string' ? job.estimateFingerprint : ''
      })
      if (adoptJobOutcome(out, '预算已确认，可启动运行')) setConfirmChecked(false)
    } finally {
      setBusy(false)
    }
  }

  async function handleStart(): Promise<void> {
    if (!jobId) return
    setBusy(true)
    try {
      const out = await api.ecommerce.linkPlanStart(jobId)
      adoptJobOutcome(out, '任务已启动（运行中）')
    } finally {
      setBusy(false)
    }
  }

  async function handleRun(): Promise<void> {
    if (!jobId) return
    setBusy(true)
    try {
      const out = await api.ecommerce.linkPlanRun(jobId)
      if (!out.ok || !out.job) {
        if (out.job) setJob(out.job)
        setError(`${out.code || out.outcome || 'RUN_FAILED'}：${out.message || '运行未完成'}`)
        void refreshList()
        return
      }
      setError('')
      setJob(out.job)
      setNotice(out.outcome === 'reviewing' ? '运行完成，进入人工复核' : `运行结束：${out.outcome}`)
      void refreshList()
    } finally {
      setBusy(false)
    }
  }

  async function handleControl(kind: 'pause' | 'resume' | 'terminate'): Promise<void> {
    if (!jobId) return
    setBusy(true)
    try {
      const out =
        kind === 'pause'
          ? await api.ecommerce.linkPlanPause(jobId)
          : kind === 'resume'
            ? await api.ecommerce.linkPlanResume(jobId)
            : await api.ecommerce.linkPlanTerminate(jobId, 'manual')
      adoptJobOutcome(out, kind === 'pause' ? '已暂停' : kind === 'resume' ? '已继续' : '已终止')
    } finally {
      setBusy(false)
    }
  }

  async function handlePageAction(action: 'keep' | 'exclude' | 'restore'): Promise<void> {
    if (!jobId || !preview || !preview.page) return
    const pageId = String(preview.page.id || '')
    const out = await api.ecommerce.linkPlanPageAction(jobId, action, pageId)
    if (!out.ok) {
      setReviewError(`${out.code || 'PAGE_ACTION_FAILED'}：${out.message || out.error || '页面动作失败'}`)
      return
    }
    setReviewError('')
    if (out.job) setJob(out.job)
    setNotice(
      action === 'exclude'
        ? `已排除 ${pageId}`
        : action === 'restore'
          ? `已恢复 ${pageId}`
          : `已保留 ${pageId}`
    )
    void refreshList()
  }

  async function handleCorrectCategory(): Promise<void> {
    if (!jobId) return
    const out = await api.ecommerce.linkPlanCorrectCategory(jobId, newCategory)
    if (!out.ok) {
      setCorrectResult(`类目更正失败：${out.code || 'FAILED'} ${out.message || out.error || ''}`.trim())
      return
    }
    if (out.job) setJob(out.job)
    setCorrectResult(
      `类目更正：${String(out.from ?? '')} → ${String(out.to ?? newCategory)} · 行变更 ${Number(out.rowsChanged ?? 0)} · 槽位 ${Number(out.slotCount ?? 0)}`
    )
    setNotice('类目已更正')
    void refreshList()
  }

  async function handleConfirmKeep(): Promise<void> {
    if (!jobId) return
    const out = await api.ecommerce.linkPlanConfirmKeep(jobId)
    if (!out.ok || !out.job) {
      setReviewError(`${out.code || 'CONFIRM_KEEP_FAILED'}：${out.message || out.error || '确认保留失败'}`)
      return
    }
    setReviewError('')
    setJob(out.job)
    const rows: Job[] = out.job.result && Array.isArray(out.job.result.rows) ? out.job.result.rows : []
    const firstId = rows[0] ? String(rows[0]['链接编号'] ?? '') : ''
    setKeepResult(`已确认保留 · 共 ${Number(out.rowCount ?? rows.length)} 行 · 首行编号 ${firstId}`)
    setNotice('人工复核已确认保留并重新编号')
    void refreshList()
  }

  async function handleExport(format: 'xlsx' | 'csv'): Promise<void> {
    if (!jobId) return
    const out = await api.ecommerce.linkPlanExport(jobId, format)
    if (!out.ok) {
      setExportResult(`导出失败：${out.code || 'EXPORT_FAILED'} ${out.message || ''}`.trim())
      return
    }
    setExportResult(`已导出 ${format}：${out.fileName || ''}（${Number(out.bytes ?? 0)} 字节）→ ${out.filePath || ''}`)
    setNotice(`已导出 ${String(out.format || format).toUpperCase()}`)
  }

  const estimate = job && job.estimate && typeof job.estimate === 'object' ? job.estimate : null
  const budget = job && job.budget && typeof job.budget === 'object' ? job.budget : null
  const previewPage = preview && preview.page && typeof preview.page === 'object' ? preview.page : null
  const previewRows: Job[] = preview && Array.isArray(preview.rows) ? preview.rows : []
  const pages: Job[] = preview && Array.isArray(preview.pages) ? preview.pages : []
  const canReview = status === 'reviewing' || status === 'done'

  return (
    <div className="ecom-panel" data-testid="ec-linkplan-panel">
      <section className="ecom-card">
        <h2 className="ecom-title">电商工具箱 · 词根/链接企划</h2>
        <p className="ecom-sub">
          上传关键词表与市场排行表，先估算调用预算并由你确认，再运行词根拆解 / 需求分类 / 售卖企划；结果逐页人工复核后重编号导出。
        </p>
        <p className="ecom-soft" data-testid="ecp-meta">
          {meta
            ? `方案列数：${meta.columns.length} 列 · 提示词白名单：${meta.prompts.length} 条 · 模型调用：${meta.fixture ? '离线夹具（不发起真实模型外呼）' : '本机已配置模型'}`
            : '正在加载元数据…'}
        </p>
      </section>

      {notice ? (
        <p className="ecom-notice" data-testid="ecp-notice">
          {notice}
        </p>
      ) : null}
      {error ? (
        <p className="ecom-error" data-testid="ecp-error">
          {error}
        </p>
      ) : null}

      <section className="ecom-card">
        <h3 className="ecom-sec">企划任务</h3>
        <div className="ecom-row">
          <label className="ecom-label" htmlFor="ecp-job-select">
            当前任务
          </label>
          <select
            id="ecp-job-select"
            data-testid="ecp-job-select"
            value={jobId}
            onChange={(e) => void handleSelectJob(e.target.value)}
          >
            {jobs.length === 0 ? <option value="">（暂无企划任务）</option> : null}
            {jobs.map((j) => (
              <option key={j.jobId} value={j.jobId}>
                {`${j.jobId} · ${j.category} · ${statusText(j.status)}`}
              </option>
            ))}
          </select>
          <button className="ecom-btn" data-testid="ecp-refresh" onClick={() => void refreshList()}>
            刷新列表
          </button>
        </div>
        <p className="ecom-path" data-testid="ecp-jobs-dir">
          {jobsDir ? `任务目录：${jobsDir}` : '任务目录：未加载'}
        </p>
        {job ? (
          <p className="ecom-progress" data-testid="ecp-status" data-status={status}>
            {`${statusText(status)}（${status}） · 类目：${String(job.category ?? '')} · 修订 ${String(job.revision ?? '')}`}
          </p>
        ) : null}
      </section>

      <section className="ecom-card">
        <h3 className="ecom-sec">新建企划任务</h3>
        <div className="ecom-grid">
          <label className="ecom-field">
            <span>类目</span>
            <input
              type="text"
              data-testid="ecp-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </label>
          <label className="ecom-field">
            <span>页面类目（来源一）</span>
            <input type="text" data-testid="ecp-src-page" value={srcPage} onChange={(e) => setSrcPage(e.target.value)} />
          </label>
          <label className="ecom-field">
            <span>热搜词类目（来源二）</span>
            <input type="text" data-testid="ecp-src-hot" value={srcHot} onChange={(e) => setSrcHot(e.target.value)} />
          </label>
          <label className="ecom-field">
            <span>用户类目（来源三）</span>
            <input type="text" data-testid="ecp-src-user" value={srcUser} onChange={(e) => setSrcUser(e.target.value)} />
          </label>
        </div>
        <div className="ecom-row">
          <input
            type="text"
            data-testid="ecp-keywords-path"
            placeholder="关键词表 .xlsx 路径"
            value={keywordsPath}
            onChange={(e) => setKeywordsPath(e.target.value)}
          />
          <button className="ecom-btn" data-testid="ecp-load-keywords" onClick={() => void handleReadTable('keywords')}>
            读取关键词表
          </button>
          <span className="ecom-label" data-testid="ecp-keywords-summary">
            {keywordsTable && keywordsTable.ok
              ? `已读：${keywordsTable.sheetName} · ${(keywordsTable.columns || []).length} 列 · ${keywordsTable.rowCount ?? 0} 行`
              : '未读取'}
          </span>
        </div>
        <div className="ecom-row">
          <input
            type="text"
            data-testid="ecp-market-path"
            placeholder="市场排行表 .xlsx 路径（可选）"
            value={marketPath}
            onChange={(e) => setMarketPath(e.target.value)}
          />
          <button className="ecom-btn" data-testid="ecp-load-market" onClick={() => void handleReadTable('market')}>
            读取市场表
          </button>
          <span className="ecom-label" data-testid="ecp-market-summary">
            {marketTable && marketTable.ok
              ? `已读：${marketTable.sheetName} · ${(marketTable.columns || []).length} 列 · ${marketTable.rowCount ?? 0} 行`
              : '未读取'}
          </span>
        </div>
        <div className="ecom-actions">
          <button className="ecom-btn is-primary" data-testid="ecp-create" onClick={() => void handleCreate()}>
            新建企划任务
          </button>
        </div>
        {createError ? (
          <p className="ecom-error" data-testid="ecp-create-error">
            {createError}
          </p>
        ) : null}
      </section>

      <section className="ecom-card">
        <h3 className="ecom-sec">估算与预算确认门</h3>
        <div className="ecom-actions">
          <button
            className="ecom-btn"
            data-testid="ecp-estimate"
            disabled={!jobId || busy}
            onClick={() => void handleEstimate()}
          >
            估算调用预算
          </button>
          <button
            className="ecom-btn is-primary"
            data-testid="ecp-confirm"
            disabled={!jobId || busy || !confirmChecked || status !== 'estimated'}
            onClick={() => void handleConfirm()}
          >
            确认预算并继续
          </button>
          <label className="ecom-label">
            <input
              type="checkbox"
              data-testid="ecp-confirm-check"
              checked={confirmChecked}
              onChange={(e) => setConfirmChecked(e.target.checked)}
            />
            {' '}
            我已核对估算的模型调用次数并同意继续
          </label>
        </div>
        <p className="ecom-progress" data-testid="ecp-budget-state" data-confirmed={budget && budget.confirmedByUser ? 'true' : 'false'}>
          {budget
            ? `预算：${budget.confirmedByUser ? '已确认' : '未确认'} · 模型上限 ${String(budget.maxModelCalls ?? 0)} · 运行时上限 ${String(budget.maxRuntimeCalls ?? 0)}`
            : '预算：尚未估算'}
        </p>
        <p className="ecom-soft" data-testid="ecp-estimate-box">
          {estimate
            ? `估算：关键词 ${String(estimate.keywordCount ?? 0)} · 预估链接 ${String(estimate.predictedLinks ?? 0)} · 模型调用 ${String(budget?.estimatedModelCalls ?? 0)} · 运行时调用 ${String(budget?.estimatedRuntimeCalls ?? 0)} · 指纹 ${String(job?.estimateFingerprint ?? '')}`
            : '估算结果：尚未估算'}
        </p>
      </section>

      <section className="ecom-card">
        <h3 className="ecom-sec">运行控制</h3>
        <div className="ecom-actions">
          <button className="ecom-btn" data-testid="ecp-start" disabled={!jobId || busy} onClick={() => void handleStart()}>
            启动
          </button>
          <button className="ecom-btn is-primary" data-testid="ecp-run" disabled={!jobId || busy} onClick={() => void handleRun()}>
            运行（生成方案）
          </button>
          <button className="ecom-btn" data-testid="ecp-pause" disabled={!jobId || busy} onClick={() => void handleControl('pause')}>
            暂停
          </button>
          <button className="ecom-btn" data-testid="ecp-resume" disabled={!jobId || busy} onClick={() => void handleControl('resume')}>
            继续
          </button>
          <button
            className="ecom-btn is-danger"
            data-testid="ecp-terminate"
            disabled={!jobId || busy}
            onClick={() => void handleControl('terminate')}
          >
            终止
          </button>
        </div>
      </section>

      <section className="ecom-card">
        <h3 className="ecom-sec">人工复核 · 方案列表（{columns.length} 列）</h3>
        {previewError ? (
          <p className="ecom-error" data-testid="ecp-preview-error">
            {previewError}
          </p>
        ) : null}
        {!canReview ? (
          <p className="ecom-sub" data-testid="ecp-review-hint">
            任务进入「待人工复核」后可在此预览与修正方案。
          </p>
        ) : (
          <>
            <div className="ecom-row">
              <span className="ecom-label" data-testid="ecp-page-info">
                {previewPage
                  ? `第 ${previewPage.index + 1} / ${previewPage.totalPages} 页 · 共 ${previewPage.totalRows} 行 · 本页 ${previewPage.count} 行（${previewPage.id}）`
                  : '正在加载预览…'}
              </span>
              <button
                className="ecom-btn"
                data-testid="ecp-prev-page"
                disabled={page <= 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                上一页
              </button>
              <button
                className="ecom-btn"
                data-testid="ecp-next-page"
                disabled={!previewPage || page + 1 >= Number(previewPage.totalPages || 1)}
                onClick={() => setPage((p) => p + 1)}
              >
                下一页
              </button>
            </div>
            <ul className="ecom-plan-items" data-testid="ecp-pages">
              {pages.map((p) => (
                <li
                  key={String(p.id)}
                  className={`ecom-derived-entry${p.status === 'excluded' ? ' is-stopped' : ''}`}
                  data-testid="ecp-page-item"
                  data-page-id={String(p.id)}
                  data-status={String(p.status)}
                >
                  <button
                    className="ecom-btn"
                    data-testid="ecp-page-goto"
                    data-page-id={String(p.id)}
                    onClick={() => setPage(Number(String(p.id).replace(/^page-/, '')) - 1 || 0)}
                  >
                    {`${String(p.id)} · ${String(p.from)}-${String(p.to)} 行 · ${p.status === 'excluded' ? '已排除' : p.status === 'kept' ? '已保留' : '未决定'}`}
                  </button>
                </li>
              ))}
            </ul>
            <div className="ecom-actions">
              <button className="ecom-btn" data-testid="ecp-keep" onClick={() => void handlePageAction('keep')}>
                保留本页
              </button>
              <button className="ecom-btn" data-testid="ecp-exclude" onClick={() => void handlePageAction('exclude')}>
                排除本页
              </button>
              <button className="ecom-btn" data-testid="ecp-restore" onClick={() => void handlePageAction('restore')}>
                恢复本页
              </button>
              <input
                type="text"
                data-testid="ecp-new-category"
                placeholder="更正后的类目"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              />
              <button className="ecom-btn" data-testid="ecp-correct-category" onClick={() => void handleCorrectCategory()}>
                更正类目
              </button>
            </div>
            {correctResult ? (
              <p className="ecom-soft" data-testid="ecp-correct-result">
                {correctResult}
              </p>
            ) : null}
            {reviewError ? (
              <p className="ecom-error" data-testid="ecp-review-error">
                {reviewError}
              </p>
            ) : null}
            <div className="ecom-table-wrap">
              <table className="ecom-table" data-testid="ecp-plan-table">
                <thead>
                  <tr>
                    {columns.map((c) => (
                      <th key={c} data-testid="ecp-plan-head">
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {previewRows.map((r) => (
                    <tr
                      key={`${String(r.pageId)}-${String(r.index)}`}
                      data-testid="ecp-plan-row"
                      data-link-id={String(r.linkId ?? '')}
                      data-excluded={r.excluded ? 'true' : 'false'}
                    >
                      {columns.map((c) => (
                        <td key={c}>{r.row && r.row[c] !== undefined && r.row[c] !== null ? String(r.row[c]) : ''}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="ecom-actions">
              <button className="ecom-btn is-primary" data-testid="ecp-confirm-keep" onClick={() => void handleConfirmKeep()}>
                确认保留并重新编号
              </button>
              <button className="ecom-btn" data-testid="ecp-export-xlsx" onClick={() => void handleExport('xlsx')}>
                导出 Excel
              </button>
              <button className="ecom-btn" data-testid="ecp-export-csv" onClick={() => void handleExport('csv')}>
                导出 CSV
              </button>
            </div>
            {keepResult ? (
              <p className="ecom-notice" data-testid="ecp-keep-result">
                {keepResult}
              </p>
            ) : null}
            {exportResult ? (
              <p className="ecom-soft" data-testid="ecp-export-result">
                {exportResult}
              </p>
            ) : null}
          </>
        )}
      </section>
    </div>
  )
}
