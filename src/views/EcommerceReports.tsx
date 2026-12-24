import { useCallback, useEffect, useState, type JSX } from 'react'

/* ============================================================================
 * E9：电商工具箱 · 经营报告面板（原生第六页签）。
 *
 * - 数据来源全部是用户本机导出的 xlsx / csv 文件；纯本地确定性计算，
 *   不联网取数、不调用模型、不接入任何第三方账号；
 * - 字段自动识别 + 人工校正（映射可改可清空），缺失字段一律标「数据不足」；
 * - 指标标注来源行号，输入文件变化后报告标记失效（stale），可重新生成；
 * - 报告落文件库（report.json + inputs.json），可导出 md / csv / xlsx；
 * - 接口直接走 window.ecclaw.ecommerce.reports*，本地窄类型自包含。
 * ==========================================================================*/

type ReportType = { id: string; label: string; description: string; roles: string[] }
type ReportRole = { id: string; label: string }
type ReportField = { key: string; label: string; aliases: string[] }
type ReportsMeta = {
  schema: string
  types: ReportType[]
  roles: ReportRole[]
  fields: ReportField[]
  insufficientText: string
  notice: string
  dirs: { reportsDir: string; exportsDir: string }
}
type ReportTable = {
  fileName: string
  filePath: string
  columns: string[]
  rows: string[][]
  rowCount: number
  sha256: string
  sheetName?: string
  truncated?: boolean
}
type ReportMetric = {
  key: string
  name: string
  label: string
  value: number | null
  display: string
  unit: string
  formula: string
  sourceRows: number[]
  missing: boolean
  insufficient: string[]
  role: string
  roleLabel: string
  datasetId: string
}
type ReportDiagnosis = {
  code: string
  level: string
  levelLabel: string
  title: string
  detail: string
  action: string
  metric: string | null
  sourceRows: number[]
}
type ReportAction = {
  code: string
  priority: string
  title: string
  text: string
  basedOn: string[]
  sourceRows: number[]
}
type ReportDataset = {
  id: string
  role: string
  roleLabel: string
  name: string
  columns: string[]
  rowCount: number
  mapping: Record<string, string | null>
  unmapped: string[]
  missingFields: string[]
  metrics: Array<Record<string, unknown>>
  sha256: string
}
type Report = {
  schema: string
  reportId: string
  type: string
  typeLabel: string
  typeDescription: string
  title: string
  notes: string
  createdAt: string
  updatedAt: string
  period: { start: string; end: string } | null
  datasets: ReportDataset[]
  metrics: ReportMetric[]
  trend: Array<Record<string, unknown>>
  diagnoses: ReportDiagnosis[]
  actions: ReportAction[]
  quality: {
    insufficientCount: number
    insufficientFields: string[]
    datasetMissingFields: Array<{ role: string; roleLabel: string; name: string; missingFields: string[] }>
    rowTraceable: boolean
    notice: string
  }
  fingerprint: string
}
type ReportSummary = {
  reportId: string
  type: string
  typeLabel: string
  title: string
  createdAt: string
  updatedAt: string
  period: { start: string; end: string } | null
  datasetCount: number
  metricCount: number
  insufficientCount: number
  stale: boolean
  changed: Array<Record<string, unknown>>
}
type ReportOutcome = {
  ok: boolean
  code?: string
  message?: string
  meta?: ReportsMeta
  reports?: ReportSummary[]
  report?: Report
  stale?: boolean
  changed?: Array<Record<string, unknown>>
  reportId?: string
  fingerprint?: string
  table?: ReportTable
  mapping?: Record<string, string | null>
  unmapped?: string[]
  matchedCount?: number
  missingFields?: string[]
  exported?: { format: string; fileName: string; filePath: string; bytes: number }
  reportsDir?: string
  exportsDir?: string
}
type DatasetDraft = {
  key: string
  role: string
  name: string
  path: string
  columns: string[]
  rowCount: number
  sha256: string
  mapping: Record<string, string | null>
  unmapped: string[]
  missingFields: string[]
}

const ecReports = () => window.ecclaw.ecommerce

async function run(fn: () => Promise<unknown>): Promise<ReportOutcome> {
  try {
    return (await fn()) as ReportOutcome
  } catch (err) {
    return {
      ok: false,
      code: 'REPORT_IPC_ERROR',
      message: String((err as Error)?.message || err)
    }
  }
}

function errText(res: ReportOutcome, fallback: string): string {
  return `[${res.code || 'REPORT_ERROR'}] ${res.message || fallback}`
}

function changedText(changed: Array<Record<string, unknown>>): string {
  return changed
    .map((c) => {
      const role = String(c.role || '')
      const name = String(c.name || '')
      const reason = String(c.reason || '')
      const p = String(c.path || '')
      return `${role}·${name}：${reason === 'missing' ? '文件缺失' : '内容已变化'}（${p}）`
    })
    .join('；')
}

export default function EcommerceReports(): JSX.Element {
  const [meta, setMeta] = useState<ReportsMeta | null>(null)
  const [reports, setReports] = useState<ReportSummary[]>([])
  const [report, setReport] = useState<Report | null>(null)
  const [stale, setStale] = useState(false)
  const [changed, setChanged] = useState<Array<Record<string, unknown>>>([])
  const [selectedId, setSelectedId] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [reportType, setReportType] = useState('operations')
  const [title, setTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [role, setRole] = useState('operation')
  const [pathInput, setPathInput] = useState('')
  const [drafts, setDrafts] = useState<DatasetDraft[]>([])
  const [exportPath, setExportPath] = useState('')

  const applyReport = useCallback((res: ReportOutcome): void => {
    if (res.report) {
      setReport(res.report)
      setSelectedId(res.report.reportId)
    }
    setStale(Boolean(res.stale))
    setChanged(Array.isArray(res.changed) ? res.changed : [])
  }, [])

  const refreshList = useCallback(async (): Promise<ReportSummary[]> => {
    const l = await run(() => ecReports().reportsList())
    if (l.ok && Array.isArray(l.reports)) {
      setReports(l.reports)
      return l.reports
    }
    return []
  }, [])

  useEffect(() => {
    let alive = true
    void (async () => {
      const m = await run(() => ecReports().reportsMeta())
      if (!alive) return
      if (m.ok && m.meta) {
        setMeta(m.meta)
        if (m.meta.types.some((t) => t.id === 'operations')) setReportType('operations')
        else if (m.meta.types[0]) setReportType(m.meta.types[0].id)
        if (m.meta.roles.some((r) => r.id === 'operation')) setRole('operation')
        else if (m.meta.roles[0]) setRole(m.meta.roles[0].id)
      } else {
        setNotice(errText(m, '报告元信息加载失败'))
      }
      const l = await run(() => ecReports().reportsList())
      if (!alive) return
      if (l.ok && Array.isArray(l.reports)) {
        setReports(l.reports)
        const first = l.reports[0]
        if (first) {
          const r = await run(() => ecReports().reportsRead(first.reportId))
          if (alive && r.ok && r.report) applyReport(r)
        }
      }
    })()
    return () => {
      alive = false
    }
  }, [applyReport])

  const openReport = async (id: string): Promise<void> => {
    if (!id) return
    setBusy(true)
    const r = await run(() => ecReports().reportsRead(id))
    setBusy(false)
    if (!r.ok) {
      setNotice(errText(r, '读取报告失败'))
      return
    }
    applyReport(r)
    setExportPath('')
    setNotice(`已加载报告：${r.report?.title || id}`)
  }

  const reloadCurrent = async (): Promise<void> => {
    setBusy(true)
    const list = await refreshList()
    const id = (report && report.reportId) || selectedId || (list[0] && list[0].reportId) || ''
    if (!id) {
      setBusy(false)
      setNotice('暂无报告')
      return
    }
    const r = await run(() => ecReports().reportsRead(id))
    setBusy(false)
    if (!r.ok) {
      setNotice(errText(r, '读取报告失败'))
      return
    }
    applyReport(r)
    setNotice(r.stale ? '输入文件已变化：报告已标记失效，请重新生成' : '输入文件未变化：报告有效')
  }

  const addDataset = async (): Promise<void> => {
    const p = pathInput.trim()
    if (!p) {
      setNotice('请填写本地 xlsx / csv 文件路径')
      return
    }
    setBusy(true)
    const res = await run(() => ecReports().reportsReadTable({ path: p }))
    if (!res.ok || !res.table) {
      setBusy(false)
      setNotice(errText(res, '读取表格失败'))
      return
    }
    const table = res.table
    const pm = await run(() =>
      ecReports().reportsPreviewMapping({ role, columns: table.columns, mapping: res.mapping || {} })
    )
    setBusy(false)
    const draft: DatasetDraft = {
      key: `ds-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      role,
      name: table.fileName,
      path: table.filePath,
      columns: table.columns,
      rowCount: table.rowCount,
      sha256: table.sha256,
      mapping: pm.ok && pm.mapping ? pm.mapping : res.mapping || {},
      unmapped: pm.ok && pm.unmapped ? pm.unmapped : res.unmapped || [],
      missingFields: pm.ok && pm.missingFields ? pm.missingFields : []
    }
    setDrafts((prev) => [...prev, draft])
    setPathInput('')
    setNotice(
      `已读取 ${table.fileName}：${table.rowCount} 行 / ${table.columns.length} 列，已识别 ${res.matchedCount || 0} 个字段`
    )
  }

  const removeDraft = (index: number): void => {
    setDrafts((prev) => prev.filter((_, i) => i !== index))
  }

  const changeDraftRole = async (index: number, nextRole: string): Promise<void> => {
    const target = drafts[index]
    if (!target) return
    const pm = await run(() =>
      ecReports().reportsPreviewMapping({ role: nextRole, columns: target.columns, mapping: target.mapping })
    )
    setDrafts((prev) =>
      prev.map((d, i) =>
        i === index
          ? {
              ...d,
              role: nextRole,
              mapping: pm.ok && pm.mapping ? pm.mapping : d.mapping,
              unmapped: pm.ok && pm.unmapped ? pm.unmapped : d.unmapped,
              missingFields: pm.ok && pm.missingFields ? pm.missingFields : d.missingFields
            }
          : d
      )
    )
  }

  const changeDraftMapping = async (index: number, fieldKey: string, col: string): Promise<void> => {
    const target = drafts[index]
    if (!target) return
    const nextMapping = { ...target.mapping, [fieldKey]: col || null }
    const pm = await run(() =>
      ecReports().reportsPreviewMapping({ role: target.role, columns: target.columns, mapping: nextMapping })
    )
    setDrafts((prev) =>
      prev.map((d, i) =>
        i === index
          ? {
              ...d,
              mapping: pm.ok && pm.mapping ? pm.mapping : nextMapping,
              unmapped: pm.ok && pm.unmapped ? pm.unmapped : d.unmapped,
              missingFields: pm.ok && pm.missingFields ? pm.missingFields : d.missingFields
            }
          : d
      )
    )
  }

  const generate = async (): Promise<void> => {
    if (drafts.length === 0) {
      setNotice('请先至少添加一个数据表')
      return
    }
    setBusy(true)
    const res = await run(() =>
      ecReports().reportsGenerate({
        type: reportType,
        title: title.trim(),
        notes: notes.trim(),
        datasets: drafts.map((d) => ({ role: d.role, name: d.name, path: d.path, mapping: d.mapping }))
      })
    )
    setBusy(false)
    if (!res.ok || !res.report) {
      setNotice(errText(res, '生成报告失败'))
      return
    }
    applyReport(res)
    setExportPath('')
    await refreshList()
    setNotice(`报告已生成：${res.report.title}（${res.report.reportId}）`)
  }

  const remap = async (roleId: string, fieldKey: string, col: string): Promise<void> => {
    if (!report) return
    setBusy(true)
    const res = await run(() =>
      ecReports().reportsRemap(report.reportId, {
        datasets: [{ role: roleId, mapping: { [fieldKey]: col || null } }]
      })
    )
    setBusy(false)
    if (!res.ok || !res.report) {
      setNotice(errText(res, '映射校正失败'))
      return
    }
    applyReport(res)
    await refreshList()
    setNotice(`已校正字段映射：${fieldKey} → ${col || '（不映射，数据不足）'}`)
  }

  const doExport = async (fmt: string): Promise<void> => {
    if (!report) return
    setBusy(true)
    const res = await run(() => ecReports().reportsExport(report.reportId, fmt))
    setBusy(false)
    if (!res.ok || !res.exported) {
      setNotice(errText(res, '导出失败'))
      return
    }
    setExportPath(res.exported.filePath)
    setNotice(`已导出 ${res.exported.fileName}（${res.exported.bytes} 字节）`)
  }

  const periods = report && report.period ? `${report.period.start} ~ ${report.period.end}` : '未提供日期字段'

  return (
    <div className="ecom-panel" data-testid="ec-reports-panel">
      <div className="ecom-card">
        <div className="ecom-title">经营报告工作台</div>
        <div className="ecom-sub">
          {meta ? meta.notice : '加载中…'}
        </div>
        {meta ? (
          <div className="ecom-path">
            报告目录：{meta.dirs.reportsDir} ｜ 导出目录：{meta.dirs.exportsDir}
          </div>
        ) : null}
      </div>

      <div className="ecom-card">
        <div className="ecom-sec">① 选择报告类型与输入表</div>
        <div className="ecom-row">
          <div className="ecom-field">
            <div className="ecom-label">报告类型</div>
            <select
              data-testid="ecrp-type"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
            >
              {(meta ? meta.types : []).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="ecom-field">
            <div className="ecom-label">报告标题（可留空自动生成）</div>
            <input
              data-testid="ecrp-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例如：12 月经营分析"
            />
          </div>
          <div className="ecom-field">
            <div className="ecom-label">备注（可留空）</div>
            <input
              data-testid="ecrp-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="写入报告元信息"
            />
          </div>
        </div>
        <div className="ecom-row">
          <div className="ecom-field">
            <div className="ecom-label">数据角色</div>
            <select data-testid="ecrp-role" value={role} onChange={(e) => setRole(e.target.value)}>
              {(meta ? meta.roles : []).map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <div className="ecom-field">
            <div className="ecom-label">本机导出文件路径（xlsx / csv）</div>
            <input
              data-testid="ecrp-path"
              type="text"
              value={pathInput}
              onChange={(e) => setPathInput(e.target.value)}
              placeholder="例如：C:\data\operation.xlsx"
            />
          </div>
          <div className="ecom-actions">
            <button
              className="ecom-btn"
              data-testid="ecrp-add-dataset"
              disabled={busy}
              onClick={() => {
                void addDataset()
              }}
            >
              读取并添加数据表
            </button>
            <button
              className="ecom-btn"
              data-testid="ecrp-generate"
              disabled={busy}
              onClick={() => {
                void generate()
              }}
            >
              生成报告
            </button>
          </div>
        </div>
        <div className="ecom-notice" data-testid="ecrp-notice">
          {notice}
        </div>
        {meta ? (
          <div className="ecom-soft">
            只读本机文件，不联网、不调用模型；缺失字段一律标「{meta.insufficientText}」，不做估算。
          </div>
        ) : null}
      </div>

      <div className="ecom-card">
        <div className="ecom-sec">② 待生成数据集（{drafts.length}）</div>
        {drafts.length === 0 ? <div className="ecom-soft">尚未添加数据表。</div> : null}
        {drafts.map((d, i) => (
          <div
            className="ecom-card"
            key={d.key}
            data-testid={`ecrp-dataset-${i}`}
            data-role={d.role}
            data-rowcount={String(d.rowCount)}
          >
            <div className="ecom-row">
              <div className="ecom-field">
                <div className="ecom-label">数据表</div>
                <div className="ecom-soft">
                  {d.name}（{d.rowCount} 行 / {d.columns.length} 列）
                </div>
                <div className="ecom-path">{d.path}</div>
              </div>
              <div className="ecom-field">
                <div className="ecom-label">角色</div>
                <select
                  data-testid={`ecrp-dataset-role-${i}`}
                  value={d.role}
                  onChange={(e) => {
                    void changeDraftRole(i, e.target.value)
                  }}
                >
                  {(meta ? meta.roles : []).map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="ecom-actions">
                <button
                  className="ecom-btn"
                  data-testid={`ecrp-dataset-remove-${i}`}
                  onClick={() => removeDraft(i)}
                >
                  移除
                </button>
              </div>
            </div>
            <div className="ecom-soft">
              缺失字段：{d.missingFields.length ? d.missingFields.join('、') : '无'}｜未识别列：
              {d.unmapped.length ? d.unmapped.join('、') : '无'}
            </div>
            {meta ? (
              <div className="ecom-grid">
                {meta.fields.map((f) => (
                  <div className="ecom-field" key={f.key}>
                    <div className="ecom-label">{f.label}</div>
                    <select
                      data-testid={`ecrp-map-${i}-${f.key}`}
                      value={d.mapping[f.key] || ''}
                      onChange={(e) => {
                        void changeDraftMapping(i, f.key, e.target.value)
                      }}
                    >
                      <option value="">（不映射）</option>
                      {d.columns.map((col, ci) => (
                        <option key={`${col}-${ci}`} value={col}>
                          {col}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <div className="ecom-card">
        <div className="ecom-sec">③ 已保存报告</div>
        <div className="ecom-row">
          <div className="ecom-field">
            <div className="ecom-label">选择报告</div>
            <select
              data-testid="ecrp-report-select"
              value={selectedId}
              onChange={(e) => {
                void openReport(e.target.value)
              }}
            >
              <option value="">（暂无报告）</option>
              {reports.map((r) => (
                <option key={r.reportId} value={r.reportId}>
                  {r.title}（{r.typeLabel}）{r.stale ? ' [数据已变化]' : ''}
                </option>
              ))}
            </select>
          </div>
          <div className="ecom-actions">
            <button
              className="ecom-btn"
              data-testid="ecrp-reload"
              disabled={busy}
              onClick={() => {
                void reloadCurrent()
              }}
            >
              刷新并校验输入
            </button>
          </div>
        </div>
      </div>

      {report ? (
        <div className="ecom-card" data-testid="ecrp-report">
          <div className="ecom-sec">④ 报告看板</div>
          <div className="ecom-row">
            <div className="ecom-field">
              <div className="ecom-label">报告编号</div>
              <div className="ecom-path" data-testid="ecrp-report-id">
                {report.reportId}
              </div>
            </div>
            <div className="ecom-field">
              <div className="ecom-label">标题</div>
              <div className="ecom-soft" data-testid="ecrp-report-title">
                {report.title}
              </div>
            </div>
            <div className="ecom-field">
              <div className="ecom-label">类型</div>
              <div className="ecom-soft" data-testid="ecrp-report-type">
                {report.typeLabel}
              </div>
            </div>
          </div>
          <div className="ecom-row">
            <div className="ecom-field">
              <div className="ecom-label">生成时间</div>
              <div className="ecom-soft" data-testid="ecrp-report-created">
                {report.createdAt}
              </div>
            </div>
            <div className="ecom-field">
              <div className="ecom-label">数据区间</div>
              <div className="ecom-soft" data-testid="ecrp-report-period">
                {periods}
              </div>
            </div>
            <div className="ecom-field">
              <div className="ecom-label">输入校验</div>
              <div
                className={stale ? 'ecom-error' : 'ecom-soft'}
                data-testid="ecrp-report-stale"
                data-stale={stale ? 'true' : 'false'}
              >
                {stale ? `数据已变化（报告失效）${changed.length ? '：' + changedText(changed) : ''}` : '输入未变化（报告有效）'}
              </div>
            </div>
          </div>
          <div className="ecom-soft" data-testid="ecrp-quality">
            数据不足项：{report.quality.insufficientCount} 项
          </div>
          <div className="ecom-soft" data-testid="ecrp-missing">
            {report.quality.insufficientFields.length ? report.quality.insufficientFields.join('、') : '无数据不足项'}
          </div>

          <div className="ecom-sec">核心指标（数值可回溯来源行）</div>
          <table className="ecom-soft" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left' }}>指标</th>
                <th style={{ textAlign: 'left' }}>数值</th>
                <th style={{ textAlign: 'left' }}>口径</th>
                <th style={{ textAlign: 'left' }}>来源行</th>
              </tr>
            </thead>
            <tbody>
              {report.metrics.map((m) => (
                <tr
                  key={m.key}
                  data-testid={`ecrp-metric-row-${m.role}-${m.name}`}
                  data-missing={m.missing ? 'true' : 'false'}
                >
                  <td>
                    {m.roleLabel}·{m.label}
                  </td>
                  <td data-testid={`ecrp-metric-${m.role}-${m.name}`}>{m.display}</td>
                  <td>{m.missing ? `数据不足（缺：${m.insufficient.join('、')}）` : m.formula}</td>
                  <td data-testid={`ecrp-metric-src-${m.role}-${m.name}`}>
                    {m.sourceRows.length ? m.sourceRows.join(',') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="ecom-sec">业务诊断</div>
          {report.diagnoses.length === 0 ? <div className="ecom-soft">无</div> : null}
          {report.diagnoses.map((d, i) => (
            <div
              className="ecom-soft"
              key={`${d.code}-${i}`}
              data-testid="ecrp-diagnosis"
              data-code={d.code}
              data-level={d.level}
            >
              【{d.levelLabel}】{d.title}：{d.detail}
              {d.sourceRows.length ? `（来源行：${d.sourceRows.join(',')}）` : ''}
            </div>
          ))}

          <div className="ecom-sec">行动计划</div>
          {report.actions.length === 0 ? <div className="ecom-soft">暂无</div> : null}
          {report.actions.map((a, i) => (
            <div className="ecom-soft" key={`${a.code}-${i}`} data-testid="ecrp-action" data-code={a.code}>
              [{a.priority}] {a.text}（依据：{a.basedOn.join(',')}）
            </div>
          ))}

          <div className="ecom-sec">字段映射校正（基于已保存输入表；改后立即重算）</div>
          {report.datasets.map((rd) => (
            <div
              className="ecom-card"
              key={rd.id}
              data-testid={`ecrp-report-dataset-${rd.role}`}
              data-missing={rd.missingFields.join('、')}
            >
              <div className="ecom-soft">
                {rd.roleLabel}·{rd.name}（{rd.rowCount} 行 / {rd.columns.length} 列）｜缺失字段：
                {rd.missingFields.length ? rd.missingFields.join('、') : '无'}
              </div>
              {meta ? (
                <div className="ecom-grid">
                  {meta.fields.map((f) => (
                    <div className="ecom-field" key={f.key}>
                      <div className="ecom-label">{f.label}</div>
                      <select
                        data-testid={`ecrp-remap-${rd.role}-${f.key}`}
                        value={rd.mapping[f.key] || ''}
                        onChange={(e) => {
                          void remap(rd.role, f.key, e.target.value)
                        }}
                      >
                        <option value="">（不映射）</option>
                        {rd.columns.map((col, ci) => (
                          <option key={`${col}-${ci}`} value={col}>
                            {col}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ))}

          <div className="ecom-sec">导出（可被文档预览回读）</div>
          <div className="ecom-actions">
            <button
              className="ecom-btn"
              data-testid="ecrp-export-md"
              disabled={busy}
              onClick={() => {
                void doExport('md')
              }}
            >
              导出 Markdown
            </button>
            <button
              className="ecom-btn"
              data-testid="ecrp-export-csv"
              disabled={busy}
              onClick={() => {
                void doExport('csv')
              }}
            >
              导出 CSV
            </button>
            <button
              className="ecom-btn"
              data-testid="ecrp-export-xlsx"
              disabled={busy}
              onClick={() => {
                void doExport('xlsx')
              }}
            >
              导出 XLSX
            </button>
          </div>
          <div className="ecom-path" data-testid="ecrp-export-path">
            {exportPath}
          </div>
        </div>
      ) : null}
    </div>
  )
}
