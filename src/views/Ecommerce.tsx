import { useEffect, useMemo, useState, type JSX } from 'react'
import {
  api,
  type EcommerceCollectDerivedPlanOutcome,
  type EcommerceCollectDiagnoseOutcome,
  type EcommerceCollectJob,
  type EcommerceCollectJobOutcome,
  type EcommerceCollectPageInput,
  type EcommerceCollectPageOutcome,
  type EcommerceCollectorMeta
} from '../api'
import EcommerceLinkPlan from './EcommerceLinkPlan'
import EcommerceCreative from './EcommerceCreative'
import EcommerceVideoKnowledge from './EcommerceVideoKnowledge'
import EcommerceSearchPush from './EcommerceSearchPush'
import EcommerceReports from './EcommerceReports'
import EcommerceWorkflows from './EcommerceWorkflows'

/** 电商工具箱外壳：数据采集（E6a）/ 词根·链接企划（E6b）/ 图像·详情工作台（E6c）/ 视频工坊·知识库（E6d）/ 搜推发布·清理（E6e）/ 经营报告（E9）/ 联动工作流（E10）七个面板切换 */
export default function Ecommerce(): JSX.Element {
  const [tab, setTab] = useState<'collect' | 'linkplan' | 'creative' | 'videokb' | 'searchpush' | 'reports' | 'workflow'>('collect')
  return (
    <div className="ecom-view" data-testid="ecom-view">
      <div className="ecom-tabs" data-testid="ec-tabs">
        <button
          className={`ecom-btn ec-tab${tab === 'collect' ? ' is-active' : ''}`}
          data-testid="ec-tab-collect"
          data-active={tab === 'collect' ? 'true' : 'false'}
          onClick={() => setTab('collect')}
        >
          数据采集
        </button>
        <button
          className={`ecom-btn ec-tab${tab === 'linkplan' ? ' is-active' : ''}`}
          data-testid="ec-tab-linkplan"
          data-active={tab === 'linkplan' ? 'true' : 'false'}
          onClick={() => setTab('linkplan')}
        >
          词根/链接企划
        </button>
        <button
          className={`ecom-btn ec-tab${tab === 'creative' ? ' is-active' : ''}`}
          data-testid="ec-tab-creative"
          data-active={tab === 'creative' ? 'true' : 'false'}
          onClick={() => setTab('creative')}
        >
          图像/详情
        </button>
        <button
          className={`ecom-btn ec-tab${tab === 'videokb' ? ' is-active' : ''}`}
          data-testid="ec-tab-videokb"
          data-active={tab === 'videokb' ? 'true' : 'false'}
          onClick={() => setTab('videokb')}
        >
          视频/知识库
        </button>
        <button
          className={`ecom-btn ec-tab${tab === 'searchpush' ? ' is-active' : ''}`}
          data-testid="ec-tab-searchpush"
          data-active={tab === 'searchpush' ? 'true' : 'false'}
          onClick={() => setTab('searchpush')}
        >
          搜推
        </button>
        <button
          className={`ecom-btn ec-tab${tab === 'reports' ? ' is-active' : ''}`}
          data-testid="ec-tab-reports"
          data-active={tab === 'reports' ? 'true' : 'false'}
          onClick={() => setTab('reports')}
        >
          经营报告
        </button>
        <button
          className={`ecom-btn ec-tab${tab === 'workflow' ? ' is-active' : ''}`}
          data-testid="ec-tab-workflow"
          data-active={tab === 'workflow' ? 'true' : 'false'}
          onClick={() => setTab('workflow')}
        >
          联动工作流
        </button>
      </div>
      {tab === 'collect' ? (
        <EcommerceCollectPanel />
      ) : tab === 'linkplan' ? (
        <EcommerceLinkPlan />
      ) : tab === 'creative' ? (
        <EcommerceCreative />
      ) : tab === 'videokb' ? (
        <EcommerceVideoKnowledge />
      ) : tab === 'searchpush' ? (
        <EcommerceSearchPush />
      ) : tab === 'reports' ? (
        <EcommerceReports />
      ) : (
        <EcommerceWorkflows />
      )}
    </div>
  )
}

/** 数据来源文案（options.source → 中文） */
const SOURCE_LABEL: Record<string, string> = { table: '页面表格', network: '接口 JSON', auto: '自动' }

/** 结果表最大显示行数（超出请导出全量） */
const MAX_DISPLAY_ROWS = 200

/**
 * E6a：电商工具箱 · 数据采集面板。
 *
 * - 新建采集任务（类型 / 来源二选一 / 时间档 / 翻页随机间隔 / 最多页数）；
 * - 离线导入接口 JSON 或表格 HTML 走主进程 runner 解析（与「从当前页面采集」共用同一套解析/会话/诊断）；
 * - 进度、结果表、导出 Excel/CSV/复制/清空、诊断（「采集不到数据时点我」）；
 * - 衍生采集（逐词搜索分析相关词，每词上限 50 页，可加自定义衍生词）。
 */
function EcommerceCollectPanel(): JSX.Element {
  const [meta, setMeta] = useState<EcommerceCollectorMeta | null>(null)
  const [jobs, setJobs] = useState<EcommerceCollectJob[]>([])
  const [jobsDir, setJobsDir] = useState('')
  const [jobId, setJobId] = useState('')
  const [notice, setNotice] = useState('')
  const [configError, setConfigError] = useState('')
  const [payload, setPayload] = useState('')
  const [word, setWord] = useState('')
  const [diag, setDiag] = useState<EcommerceCollectDiagnoseOutcome | null>(null)

  const [kind, setKind] = useState('sycm-keywords')
  const [source, setSource] = useState<'table' | 'network'>('table')
  const [dateType, setDateType] = useState('30天')
  const [minInterval, setMinInterval] = useState('5000')
  const [maxInterval, setMaxInterval] = useState('12000')
  const [maxPages, setMaxPages] = useState('0')

  const [derivedWords, setDerivedWords] = useState('')
  const [derivedCustom, setDerivedCustom] = useState('')
  const [derivedMax, setDerivedMax] = useState('50')
  const [derivedPlan, setDerivedPlan] = useState<EcommerceCollectDerivedPlanOutcome | null>(null)
  const [derivedError, setDerivedError] = useState('')

  useEffect(() => {
    let alive = true
    void (async () => {
      try {
        const [m, list] = await Promise.all([api.ecommerce.collectorMeta(), api.ecommerce.collectorList()])
        if (!alive) return
        setMeta(m)
        const listDates = m.dateTypes || []
        const di = listDates.find((d) => d.type === m.defaultDateType) || listDates[0]
        if (di) setDateType(di.label)
        setJobs(list.jobs || [])
        setJobsDir(list.jobsDir || '')
        if (list.jobs && list.jobs.length > 0) setJobId(list.jobs[0].id)
      } catch (err) {
        if (alive) setConfigError(`加载采集面板失败：${String(err)}`)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  const activeJob = useMemo(() => jobs.find((j) => j.id === jobId) || null, [jobs, jobId])

  const refreshJobs = async (selectId?: string): Promise<void> => {
    const list = await api.ecommerce.collectorList()
    setJobs(list.jobs || [])
    setJobsDir(list.jobsDir || '')
    if (selectId) setJobId(selectId)
  }

  const applyJobOutcome = async (out: EcommerceCollectJobOutcome): Promise<void> => {
    const j = out.job
    if (j) {
      setJobs((prev) => {
        const exists = prev.some((x) => x.id === j.id)
        return exists ? prev.map((x) => (x.id === j.id ? j : x)) : [j, ...prev]
      })
      setJobId(j.id)
    }
    await refreshJobs(j?.id)
  }

  const handleSelectJob = (id: string): void => {
    setJobId(id)
    setDiag(null)
    setNotice('')
    setWord('')
  }

  const handleCreate = async (): Promise<void> => {
    const min = Number(minInterval)
    const max = Number(maxInterval)
    const mp = Number(maxPages)
    if (!Number.isFinite(min) || !Number.isFinite(max) || !Number.isFinite(mp)) {
      setConfigError('翻页间隔与最多采集页数必须是数字（页数 0 表示不限）')
      return
    }
    const out = await api.ecommerce.collectorCreate({
      kind: kind as EcommerceCollectJob['kind'],
      source,
      dateType,
      minIntervalMs: min,
      maxIntervalMs: max,
      maxPages: mp
    })
    if (!out.ok || !out.job) {
      setConfigError(out.message || '新建采集任务失败')
      return
    }
    setConfigError('')
    await applyJobOutcome(out)
    setNotice(`已新建采集任务：${out.job.kindLabel}（${out.job.date.label}）`)
  }

  const handleImport = async (): Promise<void> => {
    const job = activeJob
    if (!job) {
      setNotice('请先新建或选择一个采集任务')
      return
    }
    if (!payload.trim()) {
      setNotice('请先粘贴接口 JSON 或页面表格 HTML')
      return
    }
    const input: EcommerceCollectPageInput = { payload }
    if (job.mode === 'derived') input.word = word.trim()
    const out: EcommerceCollectPageOutcome = await api.ecommerce.collectorSubmitPage(job.id, input)
    if (out.job) await applyJobOutcome(out)
    if (!out.ok) setNotice(out.message || `导入失败（${out.code || 'ERROR'}）`)
    else setNotice(`已导入第 ${out.job?.pagesDone ?? '?'} 页：新增 ${out.parsed?.count ?? 0} 行，共 ${out.job?.rows.length ?? 0} 行`)
  }

  const handleRunPage = async (): Promise<void> => {
    const job = activeJob
    if (!job) {
      setNotice('请先新建或选择一个采集任务')
      return
    }
    const out = await api.ecommerce.collectorRun(job.id, undefined, job.mode === 'derived' ? word.trim() : undefined)
    if (out.job) await applyJobOutcome(out)
    if (!out.ok) setNotice(out.message || '从当前页面采集失败')
    else setNotice(`已从当前页面采集：新增 ${out.parsed?.count ?? 0} 行`)
  }

  const handleStop = async (): Promise<void> => {
    const job = activeJob
    if (!job) return
    const out = await api.ecommerce.collectorStop(job.id)
    if (out.job) await applyJobOutcome(out)
    setNotice('已停止采集（保留已采数据）')
  }

  const handleClear = async (): Promise<void> => {
    const job = activeJob
    if (!job) return
    const out = await api.ecommerce.collectorClear(job.id)
    if (out.job) await applyJobOutcome(out)
    setDiag(null)
    setNotice('已清空采集结果（配置保留）')
  }

  const handleDiagnose = async (): Promise<void> => {
    const job = activeJob
    if (!job) {
      setNotice('请先新建或选择一个采集任务')
      return
    }
    const out = await api.ecommerce.collectorDiagnose(job.id)
    setDiag(out)
    setNotice(out.ok ? '诊断：未发现异常' : `诊断：${out.message}`)
  }

  const handleExport = async (fmt: 'xlsx' | 'csv'): Promise<void> => {
    const job = activeJob
    if (!job) {
      setNotice('请先新建或选择一个采集任务')
      return
    }
    const out = await api.ecommerce.collectorExport(job.id, fmt)
    if (!out.ok) {
      setNotice(out.message || '导出失败：暂无可导出的采集数据')
      return
    }
    setNotice(`已导出 ${String(out.format || fmt).toUpperCase()}：${out.filePath || out.fileName || ''}`)
  }

  const handleCopy = async (): Promise<void> => {
    const job = activeJob
    if (!job) return
    if (!job.rows.length) {
      setNotice('暂无可复制数据')
      return
    }
    const lines = [
      job.columns.join('\t'),
      ...job.rows.map((r) => job.columns.map((c) => String((r as Record<string, unknown>)[c] ?? '')).join('\t'))
    ]
    const text = lines.join('\n')
    let copied = false
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text)
        copied = true
      }
    } catch {
      copied = false
    }
    if (!copied) {
      try {
        const ta = document.createElement('textarea')
        ta.value = text
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.select()
        copied = document.execCommand('copy')
        document.body.removeChild(ta)
      } catch {
        copied = false
      }
    }
    setNotice(copied ? `已复制 ${job.rows.length} 行（含表头）` : '复制失败，请改用导出')
  }

  const handleDerivedPlan = async (): Promise<void> => {
    const mp = Number(derivedMax)
    const out = await api.ecommerce.collectorDerivedPlan({
      words: derivedWords,
      customWords: derivedCustom,
      maxPagesPerWord: Number.isFinite(mp) && mp > 0 ? mp : 50
    })
    setDerivedPlan(out)
    setDerivedError(out.ok ? '' : out.message || (out.errors && out.errors[0]) || '衍生词填写有误')
  }

  const handleDerivedCreate = async (): Promise<void> => {
    const min = Number(minInterval)
    const max = Number(maxInterval)
    if (!Number.isFinite(min) || !Number.isFinite(max)) {
      setConfigError('翻页间隔必须是数字')
      return
    }
    const mp = Number(derivedMax)
    const out = await api.ecommerce.collectorDerivedCreate({
      kind: kind as EcommerceCollectJob['kind'],
      source,
      dateType,
      minIntervalMs: min,
      maxIntervalMs: max,
      words: derivedWords,
      customWords: derivedCustom,
      maxPagesPerWord: Number.isFinite(mp) && mp > 0 ? mp : 50
    })
    if (!out.ok || !out.job) {
      setDerivedError(out.message || '新建衍生采集任务失败')
      return
    }
    setDerivedError('')
    await applyJobOutcome(out)
    setNotice(`已新建衍生采集任务：${out.job.kindLabel}（${out.job.derived?.entries.length ?? 0} 个词）`)
  }

  const dateLabels = [meta?.dateUnchanged || '不改动', ...(meta?.dateTypes || []).map((d) => d.label)]

  return (
    <div className="ecom-panel" data-testid="ec-collect-panel">
      <section className="ecom-card">
        <h2 className="ecom-title">电商工具箱 · 数据采集</h2>
        <p className="ecom-sub">在已打开的目标页面采集公开数据，整理后导出；遇登录或安全验证立即停止并保留已采结果。</p>
        {meta ? (
          <p className="ecom-soft" data-testid="ec-compliance">
            {meta.complianceNotice}
          </p>
        ) : null}
      </section>

      {notice ? (
        <p className="ecom-notice" data-testid="ec-notice">
          {notice}
        </p>
      ) : null}

      <section className="ecom-card">
        <h3 className="ecom-sec">任务</h3>
        <div className="ecom-row">
          <label className="ecom-label" htmlFor="ec-job-select">
            当前任务
          </label>
          <select
            id="ec-job-select"
            data-testid="ec-job-select"
            value={jobId}
            onChange={(e) => handleSelectJob(e.target.value)}
          >
            {jobs.length === 0 ? <option value="">（暂无采集任务）</option> : null}
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {`${j.kindLabel}${j.mode === 'derived' ? '（衍生）' : ''} · ${j.rows.length} 行 · ${j.status === 'running' ? '采集中' : '已停止'}`}
              </option>
            ))}
          </select>
        </div>
        <p className="ecom-path" data-testid="ec-jobs-dir">
          {jobsDir ? `任务目录：${jobsDir}` : '任务目录：未加载'}
        </p>
      </section>

      <section className="ecom-card">
        <h3 className="ecom-sec">新建采集任务</h3>
        <div className="ecom-grid">
          <label className="ecom-field">
            <span>采集类型</span>
            <select data-testid="ec-kind" value={kind} onChange={(e) => setKind(e.target.value)}>
              {(meta?.kinds || []).map((k) => (
                <option key={k.kind} value={k.kind}>
                  {k.label}
                </option>
              ))}
            </select>
          </label>
          <div className="ecom-field">
            <span>数据来源</span>
            <div className="ecom-radios">
              <label>
                <input
                  type="radio"
                  name="ec-source"
                  data-testid="ec-source-table"
                  checked={source === 'table'}
                  onChange={() => setSource('table')}
                />
                页面表格
              </label>
              <label>
                <input
                  type="radio"
                  name="ec-source"
                  data-testid="ec-source-network"
                  checked={source === 'network'}
                  onChange={() => setSource('network')}
                />
                接口 JSON
              </label>
            </div>
          </div>
          <label className="ecom-field">
            <span>时间档</span>
            <select data-testid="ec-date-type" value={dateType} onChange={(e) => setDateType(e.target.value)}>
              {dateLabels.map((label) => (
                <option key={label} value={label}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="ecom-field">
            <span>最短间隔 (ms)</span>
            <input
              type="number"
              data-testid="ec-min-interval"
              value={minInterval}
              onChange={(e) => setMinInterval(e.target.value)}
            />
          </label>
          <label className="ecom-field">
            <span>最长间隔 (ms)</span>
            <input
              type="number"
              data-testid="ec-max-interval"
              value={maxInterval}
              onChange={(e) => setMaxInterval(e.target.value)}
            />
          </label>
          <label className="ecom-field">
            <span>最多采集页数（0=不限）</span>
            <input
              type="number"
              data-testid="ec-max-pages"
              value={maxPages}
              onChange={(e) => setMaxPages(e.target.value)}
            />
          </label>
        </div>
        <div className="ecom-actions">
          <button className="ecom-btn is-primary" data-testid="ec-create" onClick={() => void handleCreate()}>
            新建采集任务
          </button>
        </div>
        {configError ? (
          <p className="ecom-error" data-testid="ec-config-error">
            {configError}
          </p>
        ) : null}
      </section>

      {activeJob ? (
        <section className="ecom-card">
          <h3 className="ecom-sec">
            当前任务 · {activeJob.kindLabel}
            {activeJob.mode === 'derived' ? '（衍生）' : ''}
          </h3>
          <p className="ecom-options" data-testid="ec-options">
            {`${activeJob.kindLabel} · 来源 ${SOURCE_LABEL[activeJob.options.source] || activeJob.options.source} · 时间档 ${activeJob.date.label} · 间隔 ${activeJob.options.minIntervalMs}–${activeJob.options.maxIntervalMs} ms · ${activeJob.maxPages > 0 ? `最多 ${activeJob.maxPages} 页` : '不限页数'}`}
          </p>
          <div className="ecom-progress" data-testid="ec-progress" data-status={activeJob.status}>
            <span data-testid="ec-status">状态：{activeJob.status === 'running' ? '采集中' : '已停止'}</span>
            <span data-testid="ec-page">当前页：{activeJob.page}</span>
            <span data-testid="ec-pages-done">已完成页数：{activeJob.pagesDone}</span>
            <span data-testid="ec-row-count">已采行数：{activeJob.rows.length}</span>
            <span data-testid="ec-max-pages-show">
              页数上限：{activeJob.maxPages > 0 ? activeJob.maxPages : '不限'}
            </span>
            <span data-testid="ec-next-delay">
              下次间隔：
              {activeJob.nextDelayMs !== null && activeJob.nextDelayMs !== undefined
                ? `${activeJob.nextDelayMs} ms`
                : '—'}
            </span>
            <span data-testid="ec-stop-reason">停止原因：{activeJob.stopReason || '—'}</span>
          </div>
          {activeJob.derived ? (
            <div className="ecom-derived-progress">
              {(activeJob.derived.entries || []).map((e) => (
                <div
                  key={e.word}
                  className={`ecom-derived-entry${e.status === 'running' ? '' : ' is-stopped'}`}
                  data-testid="ec-derived-entry"
                  data-word={e.word}
                  data-status={e.status}
                >
                  {`${e.word} · ${e.custom ? '自定义' : '关键词'} · ${e.pagesDone}/${e.maxPages} 页 · ${e.rowCount} 行 · ${e.status === 'running' ? '进行中' : `已停止（${e.stopReason || ''}）`}`}
                </div>
              ))}
            </div>
          ) : null}

          <div className="ecom-import">
            <label className="ecom-field">
              <span>粘贴接口 JSON 或页面表格 HTML（离线导入 / 调试采集）</span>
              <textarea
                data-testid="ec-payload"
                rows={6}
                value={payload}
                onChange={(e) => setPayload(e.target.value)}
                placeholder='{"code":0,"data":{"list":[...]}} 或 <table>...</table>'
              />
            </label>
            {activeJob.mode === 'derived' ? (
              <label className="ecom-field">
                <span>当前衍生词</span>
                <input
                  type="text"
                  data-testid="ec-word"
                  value={word}
                  onChange={(e) => setWord(e.target.value)}
                  placeholder="保温杯"
                />
              </label>
            ) : null}
            <div className="ecom-actions">
              <button className="ecom-btn is-primary" data-testid="ec-import" onClick={() => void handleImport()}>
                导入这一页
              </button>
              <button className="ecom-btn" data-testid="ec-run-page" onClick={() => void handleRunPage()}>
                从当前页面采集
              </button>
              <button className="ecom-btn" data-testid="ec-stop" onClick={() => void handleStop()}>
                停止采集
              </button>
              <button className="ecom-btn is-danger" data-testid="ec-clear" onClick={() => void handleClear()}>
                清空结果
              </button>
            </div>
          </div>

          <div className="ecom-actions">
            <button className="ecom-btn" data-testid="ec-export-xlsx" onClick={() => void handleExport('xlsx')}>
              导出 Excel
            </button>
            <button className="ecom-btn" data-testid="ec-export-csv" onClick={() => void handleExport('csv')}>
              导出 CSV
            </button>
            <button className="ecom-btn" data-testid="ec-copy" onClick={() => void handleCopy()}>
              复制数据
            </button>
            <button className="ecom-btn" data-testid="ec-diagnose" onClick={() => void handleDiagnose()}>
              采集不到数据时点我
            </button>
          </div>

          {diag ? (
            <div
              className={`ecom-diag${diag.ok ? ' is-ok' : ''}`}
              data-testid="ec-diag"
              data-ok={diag.ok ? 'true' : 'false'}
              data-code={diag.code}
            >
              <p className="ecom-diag-message" data-testid="ec-diag-message">
                {diag.message}
              </p>
              {Array.isArray(diag.suggestions) && diag.suggestions.length > 0 ? (
                <ul className="ecom-diag-suggestions">
                  {diag.suggestions.map((s, i) => (
                    <li key={i} data-testid="ec-diag-suggestion">
                      {s}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}

          <div className="ecom-table-wrap">
            <table className="ecom-table" data-testid="ec-table">
              <thead>
                <tr>
                  {activeJob.columns.map((c) => (
                    <th key={c} data-testid="ec-col">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {activeJob.rows.length === 0 ? (
                  <tr>
                    <td className="ecom-empty" colSpan={Math.max(1, activeJob.columns.length)}>
                      暂无采集数据
                    </td>
                  </tr>
                ) : (
                  activeJob.rows.slice(0, MAX_DISPLAY_ROWS).map((row, i) => (
                    <tr key={i} data-testid="ec-row">
                      {activeJob.columns.map((c) => (
                        <td key={c}>{String((row as Record<string, unknown>)[c] ?? '')}</td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            {activeJob.rows.length > MAX_DISPLAY_ROWS ? (
              <p className="ecom-sub">
                仅显示前 {MAX_DISPLAY_ROWS} 行，共 {activeJob.rows.length} 行；导出可拿全量。
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      <section className="ecom-card">
        <h3 className="ecom-sec">衍生采集（逐词搜索分析相关词）</h3>
        <p className="ecom-sub">
          按关键词或自定义衍生词逐个采集，每个词单独计页（上限 {meta?.derivedMaxPagesPerWord ?? 50} 页/词），结果附带「衍生词」列。
        </p>
        <div className="ecom-grid">
          <label className="ecom-field">
            <span>关键词（逗号 / 换行分隔）</span>
            <textarea
              data-testid="ec-derived-words"
              rows={3}
              value={derivedWords}
              onChange={(e) => setDerivedWords(e.target.value)}
              placeholder="保温杯，咖啡杯"
            />
          </label>
          <label className="ecom-field">
            <span>自定义衍生词（逗号 / 换行分隔）</span>
            <textarea
              data-testid="ec-derived-custom"
              rows={3}
              value={derivedCustom}
              onChange={(e) => setDerivedCustom(e.target.value)}
              placeholder="户外水壶"
            />
          </label>
          <label className="ecom-field">
            <span>每词最多页数（≤ {meta?.derivedMaxPagesPerWord ?? 50}）</span>
            <input
              type="number"
              data-testid="ec-derived-max-pages"
              value={derivedMax}
              onChange={(e) => setDerivedMax(e.target.value)}
            />
          </label>
        </div>
        <div className="ecom-actions">
          <button className="ecom-btn" data-testid="ec-derived-plan" onClick={() => void handleDerivedPlan()}>
            生成衍生计划
          </button>
          <button className="ecom-btn is-primary" data-testid="ec-derived-create" onClick={() => void handleDerivedCreate()}>
            新建衍生采集任务
          </button>
        </div>
        {derivedError ? (
          <p className="ecom-error" data-testid="ec-derived-error">
            {derivedError}
          </p>
        ) : null}
        {derivedPlan && derivedPlan.ok ? (
          <div className="ecom-plan" data-testid="ec-derived-plan-list">
            <p className="ecom-plan-summary" data-testid="ec-derived-plan-summary">
              {`共 ${(derivedPlan.entries || []).length} 个词，每词最多 ${derivedPlan.maxPagesPerWord ?? 50} 页，合计上限 ${derivedPlan.totalPagesUpperBound ?? 0} 页`}
            </p>
            <ul className="ecom-plan-items">
              {(derivedPlan.entries || []).map((e) => (
                <li
                  key={e.word}
                  data-testid="ec-derived-plan-item"
                  data-word={e.word}
                  data-custom={e.custom ? 'true' : 'false'}
                >
                  {`${e.word} · ${e.custom ? '自定义' : '关键词'} · 最多 ${e.maxPages} 页`}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>
    </div>
  )
}
