import { useCallback, useEffect, useState, type JSX } from 'react'
import { api, type EcommerceCreativeMeta, type EcommerceCreativeOutcome } from '../api'

/** 允许任意字段访问的任务对象（主进程 creative-panel / creative-runner 的结构由既有自测守护） */
type Job = Record<string, any>
type JobsBundle = { visual?: Job[]; details?: Job[]; facts?: Job[]; videos?: Job[] }

/**
 * E6c：电商工具箱 · 图像/详情工作台（消费 E5 creative-runner + fact-guard + OCR 核心）。
 *
 * - 视觉二阶段：新建任务 → 产出 3 个短方案 → 用户选中方案 → 逐张规划 → 执行 / 暂停 / 继续；
 * - 详情 5–16 屏：新建 → 改文案 / 移动 / 复制 / 删除 / 合并 / 绑定主体 → 锁结构 → 批量生成 / 暂停 / 继续 → 长图预览；
 * - 事实护栏：草稿 → 识别 → 申请票据 → 用户勾选确认 → 批准 / 驳回 → 事件回放；生成后质检；
 * - 档案库列表 + 参考图 OCR（本机 vendor tesseract.js，零网络）。
 * - 所有动作经主进程 IPC（ecommerce:creative-*），不外呼真实付费模型（沙箱以 ECCLAW_CREATIVE_FIXTURE=1 注入夹具）。
 */
export default function EcommerceCreative(): JSX.Element {
  const [meta, setMeta] = useState<EcommerceCreativeMeta | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [jobs, setJobs] = useState<JobsBundle>({})
  const [jobsDir, setJobsDir] = useState('')
  const [archivesDir, setArchivesDir] = useState('')

  const [visualId, setVisualId] = useState('v1')
  const [visualLink, setVisualLink] = useState('L001')
  const [visualShots, setVisualShots] = useState('2')
  const [visualJob, setVisualJob] = useState<Job | null>(null)

  const [detailId, setDetailId] = useState('d1')
  const [detailLink, setDetailLink] = useState('L001')
  const [screenId, setScreenId] = useState('sc-1')
  const [editText, setEditText] = useState('主体实物正面展示（页面修订）')
  const [reorderId, setReorderId] = useState('sc-5')
  const [reorderTo, setReorderTo] = useState('0')
  const [copyId, setCopyId] = useState('sc-1')
  const [removeId, setRemoveId] = useState('sc-6')
  const [mergeKeep, setMergeKeep] = useState('sc-1')
  const [mergeRemove, setMergeRemove] = useState('sc-6')
  const [subjects, setSubjects] = useState('主体-密封圈.png')
  const [models, setModels] = useState('')
  const [detailPlan, setDetailPlan] = useState<Job | null>(null)
  const [preview, setPreview] = useState<Job | null>(null)

  const [factDraftId, setFactDraftId] = useState('f1')
  const [factSource, setFactSource] = useState('subject.png')
  const [factRecord, setFactRecord] = useState<Job | null>(null)
  const [ticket, setTicket] = useState<Job | null>(null)
  const [rejectReason, setRejectReason] = useState('证据不足')
  const [confirmChecked, setConfirmChecked] = useState(false)
  const [events, setEvents] = useState<Job[]>([])
  const [qualityText, setQualityText] = useState('主体形状为圆形环状，适配空调密封圈')
  const [quality, setQuality] = useState<Job | null>(null)

  const [archives, setArchives] = useState<Job[]>([])
  const [ocrPath, setOcrPath] = useState('')
  const [ocr, setOcr] = useState<{ ok: boolean; text: string } | null>(null)

  const applyJobs = useCallback((out: EcommerceCreativeOutcome): void => {
    if (out.jobs) setJobs(out.jobs as JobsBundle)
    if (out.jobsDir) setJobsDir(out.jobsDir)
    if (out.archivesDir) setArchivesDir(out.archivesDir)
  }, [])

  const refreshAll = useCallback(async (): Promise<void> => {
    try {
      const [m, list, arch] = await Promise.all([
        api.ecommerce.creativeMeta(),
        api.ecommerce.creativeListJobs(),
        api.ecommerce.creativeListArchives()
      ])
      setMeta(m)
      applyJobs(list)
      if (arch.ok && Array.isArray(arch.archives)) setArchives(arch.archives as Job[])
      else if (!arch.ok && arch.code) setError(`${arch.code}: ${arch.message || ''}`)
    } catch (err) {
      setError(String(err))
    }
  }, [applyJobs])

  useEffect(() => {
    void refreshAll()
  }, [refreshAll])

  async function act(fn: () => Promise<EcommerceCreativeOutcome>): Promise<EcommerceCreativeOutcome | null> {
    setError('')
    setNotice('')
    try {
      const out = await fn()
      if (!out.ok) {
        const msg = `${out.code || 'CREATIVE_ERROR'}: ${out.message || ''}`.trim()
        if (out.code && out.code.endsWith('_PAUSED')) setNotice(msg)
        else setError(msg)
      } else if (out.message) {
        setNotice(out.message)
      } else if (out.code && out.code.endsWith('_PAUSED')) {
        setNotice(`${out.code}: ${out.message || ''}`.trim())
      }
      if (out.job) setVisualJob(out.job as Job)
      if (out.plan) {
        setDetailPlan(out.plan as Job)
        setPreview(null)
      }
      if (out.preview) setPreview(out.preview as Job)
      if (out.record) {
        const rec = out.record as Job
        setFactRecord(rec)
        setTicket((rec.ticket as Job) || null)
        setConfirmChecked(false)
        if (rec.draftId) setFactDraftId(String(rec.draftId))
      }
      if (out.ticket) {
        const t = out.ticket as Job
        setTicket(t)
        setFactRecord((prev) => (prev ? { ...prev, ticket: t } : prev))
      }
      if (out.result) {
        const r = out.result as Job
        if (r.draft) {
          setFactRecord((prev) => ({
            ...(prev || { draftId: factDraftId }),
            draft: r.draft
          }))
        }
        if (r.event) setEvents((prev) => [...prev, r.event as Job])
      }
      if (out.quality) setQuality(out.quality as Job)
      if (out.events) setEvents(out.events as Job[])
      if (out.archives) setArchives(out.archives as Job[])
      return out
    } catch (err) {
      setError(String(err))
      return null
    }
  }

  function currentVisualId(): string {
    return visualJob && visualJob.jobId ? String(visualJob.jobId) : visualId.trim()
  }
  function currentPlanId(): string {
    return detailPlan && detailPlan.planId ? String(detailPlan.planId) : detailId.trim()
  }
  function currentDraftId(): string {
    return factRecord && factRecord.draftId ? String(factRecord.draftId) : factDraftId.trim()
  }

  /* ---------------- 视觉 ---------------- */
  async function onVisualCreate(): Promise<void> {
    await act(() =>
      api.ecommerce.creativeCreateVisual({ jobId: visualId.trim(), linkId: visualLink.trim() || 'L001' })
    )
  }
  async function onVisualShortlist(): Promise<void> {
    const id = currentVisualId()
    await act(() => api.ecommerce.creativeShortlist(id))
  }
  async function onVisualSelect(planId: string): Promise<void> {
    const id = currentVisualId()
    await act(() => api.ecommerce.creativeSelectPlan(id, planId))
  }
  async function onVisualPlanShots(): Promise<void> {
    const id = currentVisualId()
    const count = Number(visualShots)
    await act(() => api.ecommerce.creativePlanShots(id, Number.isFinite(count) ? count : 1))
  }
  async function onVisualRun(): Promise<void> {
    const id = currentVisualId()
    await act(() => api.ecommerce.creativeRunVisual(id))
  }
  async function onVisualPause(): Promise<void> {
    const id = currentVisualId()
    await act(() => api.ecommerce.creativePauseVisual(id))
  }
  async function onVisualResume(): Promise<void> {
    const id = currentVisualId()
    await act(() => api.ecommerce.creativeResumeVisual(id))
  }

  /* ---------------- 详情 ---------------- */
  async function onDetailCreate(): Promise<void> {
    await act(() =>
      api.ecommerce.creativeCreateDetail({ planId: detailId.trim(), linkId: detailLink.trim() || 'L001' })
    )
  }
  async function onDetailEdit(): Promise<void> {
    const id = currentPlanId()
    await act(() =>
      api.ecommerce.creativeEditDetail(id, 'edit', { screenId: screenId.trim(), patch: { text: editText } })
    )
  }
  async function onDetailReorder(): Promise<void> {
    const id = currentPlanId()
    await act(() =>
      api.ecommerce.creativeEditDetail(id, 'reorder', {
        screenId: reorderId.trim(),
        toIndex: Number(reorderTo)
      })
    )
  }
  async function onDetailCopy(): Promise<void> {
    const id = currentPlanId()
    await act(() => api.ecommerce.creativeEditDetail(id, 'copy', { screenId: copyId.trim() }))
  }
  async function onDetailRemove(): Promise<void> {
    const id = currentPlanId()
    await act(() => api.ecommerce.creativeEditDetail(id, 'remove', { screenId: removeId.trim() }))
  }
  async function onDetailMerge(): Promise<void> {
    const id = currentPlanId()
    await act(() =>
      api.ecommerce.creativeEditDetail(id, 'merge', {
        keepId: mergeKeep.trim(),
        removeId: mergeRemove.trim()
      })
    )
  }
  async function onDetailBind(): Promise<void> {
    const id = currentPlanId()
    const subjList = subjects
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const modelList = models
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    await act(() => api.ecommerce.creativeEditDetail(id, 'bind', { subjects: subjList, models: modelList }))
  }
  async function onDetailLock(): Promise<void> {
    const id = currentPlanId()
    await act(() => api.ecommerce.creativeEditDetail(id, 'lock', {}))
  }
  async function onDetailRun(): Promise<void> {
    const id = currentPlanId()
    await act(() => api.ecommerce.creativeRunDetail(id))
  }
  async function onDetailPause(): Promise<void> {
    const id = currentPlanId()
    await act(() => api.ecommerce.creativePauseDetail(id))
  }
  async function onDetailResume(): Promise<void> {
    const id = currentPlanId()
    await act(() => api.ecommerce.creativeResumeDetail(id))
  }
  async function onDetailPreview(): Promise<void> {
    const id = currentPlanId()
    await act(() => api.ecommerce.creativeLongPreview(id))
  }

  /* ---------------- 事实 ---------------- */
  async function onFactCreate(): Promise<void> {
    await act(() =>
      api.ecommerce.creativeFactDraft({
        draftId: factDraftId.trim(),
        sourceImage: factSource.trim() || 'subject.png'
      })
    )
  }
  async function onFactIdentify(): Promise<void> {
    await act(() =>
      api.ecommerce.creativeFactIdentify(factDraftId.trim(), {
        sourceImage: factSource.trim() || 'subject.png'
      })
    )
  }
  async function onFactRequest(): Promise<void> {
    const id = currentDraftId()
    await act(() => api.ecommerce.creativeFactRequestApproval(id))
  }
  async function onFactApprove(): Promise<void> {
    const id = currentDraftId()
    const approvalId = ticket && ticket.approvalId ? String(ticket.approvalId) : undefined
    await act(() =>
      api.ecommerce.creativeFactApprove(id, { approvalId, confirmedByUser: true })
    )
  }
  async function onFactReject(): Promise<void> {
    const id = currentDraftId()
    const approvalId = ticket && ticket.approvalId ? String(ticket.approvalId) : undefined
    await act(() => api.ecommerce.creativeFactReject(id, { reason: rejectReason, approvalId }))
  }
  async function onFactReplay(): Promise<void> {
    await act(() => api.ecommerce.creativeFactReplay())
  }
  async function onQualityCheck(): Promise<void> {
    await act(() => api.ecommerce.creativeQualityCheck(qualityText))
  }

  async function onArchivesRefresh(): Promise<void> {
    await act(() => api.ecommerce.creativeListArchives())
  }

  async function onOcrRun(): Promise<void> {
    setError('')
    setNotice('')
    setOcr(null)
    try {
      const out = await api.ecommerce.creativeOcrReference({ path: ocrPath.trim() })
      if (out.ok && out.ocr) {
        setOcr({
          ok: true,
          text: `${String(out.ocr.text || '')}（置信度 ${String(out.ocr.confidence ?? '-')}，${String(out.ocr.bytes ?? 0)} 字节）`
        })
      } else {
        const msg = `${out.code || 'OCR_FAILED'}: ${out.message || ''}`
        setOcr({ ok: false, text: msg })
        setError(msg)
      }
    } catch (err) {
      setOcr({ ok: false, text: String(err) })
      setError(String(err))
    }
  }

  return (
    <section className="ecpc-wrap" data-testid="ec-creative-panel">
      <header className="ecpc-head">
        <div className="ecpc-title">图像 / 详情工作台</div>
        <button className="btn" data-testid="ecpc-refresh" onClick={() => void refreshAll()}>
          刷新
        </button>
      </header>
      <div className="ecpc-meta" data-testid="ecpc-meta" data-fixture={String(!!(meta && meta.fixture))}>
        {meta
          ? `提示词 ${meta.prompts.length} 条 · 离线夹具 ${meta.fixture ? '开启' : '关闭'} · 方案上限 ${meta.limits.shortPlans} · 详情 ${meta.limits.detailMinScreens}-${meta.limits.detailMaxScreens} 屏`
          : '未加载元数据'}
      </div>
      <div className="ecpc-path" data-testid="ecpc-jobs-dir">
        任务目录：{jobsDir || '-'}
      </div>
      <div className="ecpc-path" data-testid="ecpc-archives-dir">
        档案目录：{archivesDir || '-'}
      </div>
      <div className="ecpc-error" data-testid="ecpc-error">
        {error}
      </div>
      <div className="ecpc-notice" data-testid="ecpc-notice">
        {notice}
      </div>

      <section className="ecpc-card">
        <h3>视觉二阶段（方案 → 选中 → 逐张规划 → 执行）</h3>
        <div className="ecpc-row">
          <label>
            任务 ID
            <input
              className="ecpc-input"
              data-testid="ecpc-visual-id"
              value={visualId}
              onChange={(e) => setVisualId(e.target.value)}
            />
          </label>
          <label>
            链接 ID
            <input
              className="ecpc-input"
              data-testid="ecpc-visual-link"
              value={visualLink}
              onChange={(e) => setVisualLink(e.target.value)}
            />
          </label>
          <label>
            分镜数
            <input
              className="ecpc-input"
              data-testid="ecpc-visual-shots"
              value={visualShots}
              onChange={(e) => setVisualShots(e.target.value)}
            />
          </label>
        </div>
        <div className="ecpc-row">
          <button className="btn" data-testid="ecpc-visual-create" onClick={() => void onVisualCreate()}>
            新建视觉任务
          </button>
          <button className="btn" data-testid="ecpc-visual-shortlist" onClick={() => void onVisualShortlist()}>
            产出 3 个方案
          </button>
          <button className="btn" data-testid="ecpc-visual-plan-shots" onClick={() => void onVisualPlanShots()}>
            逐张规划
          </button>
          <button className="btn" data-testid="ecpc-visual-run" onClick={() => void onVisualRun()}>
            执行
          </button>
          <button className="btn" data-testid="ecpc-visual-pause" onClick={() => void onVisualPause()}>
            请求暂停
          </button>
          <button className="btn" data-testid="ecpc-visual-resume" onClick={() => void onVisualResume()}>
            继续
          </button>
        </div>
        <div
          className="ecpc-status"
          data-testid="ecpc-visual-status"
          data-job-id={visualJob ? String(visualJob.jobId) : ''}
          data-stage={visualJob ? String(visualJob.stage) : ''}
          data-status={visualJob ? String(visualJob.status) : ''}
        >
          {visualJob
            ? `任务 ${String(visualJob.jobId)} · 阶段 ${String(visualJob.stage)} · 状态 ${String(visualJob.status)}`
            : '未选择视觉任务'}
        </div>
        <div className="ecpc-sub" data-testid="ecpc-visual-meta">
          {visualJob
            ? `已选方案 ${visualJob.selectedPlanId ? String(visualJob.selectedPlanId) : '无'} · 分镜 ${(visualJob.shotPlans || []).length} 张`
            : ''}
        </div>
        <div className="ecpc-list">
          {visualJob && Array.isArray(visualJob.shortPlans)
            ? visualJob.shortPlans.map((p: Job) => (
                <div className="ecpc-item" key={String(p.id)} data-testid="ecpc-visual-plan" data-plan-id={String(p.id)}>
                  <span>
                    {String(p.id)} · {String(p.title)} — {String(p.summary)}
                  </span>
                  <button
                    className="btn"
                    data-testid="ecpc-visual-select-plan"
                    data-plan-id={String(p.id)}
                    onClick={() => void onVisualSelect(String(p.id))}
                  >
                    选中
                  </button>
                </div>
              ))
            : null}
        </div>
        <div className="ecpc-list">
          {visualJob && Array.isArray(visualJob.shotPlans)
            ? visualJob.shotPlans.map((shot: Job) => {
                const r = visualJob.results ? visualJob.results[String(shot.shotId)] : null
                return (
                  <div
                    className="ecpc-item"
                    key={String(shot.shotId)}
                    data-testid="ecpc-visual-shot"
                    data-shot-id={String(shot.shotId)}
                    data-done={String(!!r)}
                  >
                    <span>
                      {String(shot.shotId)} · {String(shot.planTitle || '')} · {r ? String(r.promptText || '') : '待执行'}
                    </span>
                  </div>
                )
              })
            : null}
        </div>
        <div className="ecpc-sub">视觉任务列表（{Array.isArray(jobs.visual) ? jobs.visual.length : 0}）</div>
        <div className="ecpc-list">
          {(jobs.visual || []).map((j: Job) => (
            <div
              className="ecpc-item ecpc-click"
              key={String(j.jobId)}
              data-testid="ecpc-visual-job-item"
              data-job-id={String(j.jobId)}
              onClick={() => {
                setVisualJob(j)
                setVisualId(String(j.jobId))
              }}
            >
              <span>
                {String(j.jobId)} · {String(j.stage)} · {String(j.status)}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="ecpc-card">
        <h3>详情 5–16 屏（编辑 / 锁结构 / 批量生成 / 长图预览）</h3>
        <div className="ecpc-row">
          <label>
            方案 ID
            <input
              className="ecpc-input"
              data-testid="ecpc-detail-id"
              value={detailId}
              onChange={(e) => setDetailId(e.target.value)}
            />
          </label>
          <label>
            链接 ID
            <input
              className="ecpc-input"
              data-testid="ecpc-detail-link"
              value={detailLink}
              onChange={(e) => setDetailLink(e.target.value)}
            />
          </label>
          <button className="btn" data-testid="ecpc-detail-create" onClick={() => void onDetailCreate()}>
            新建详情方案
          </button>
        </div>
        <div className="ecpc-row">
          <label>
            分屏 ID
            <input
              className="ecpc-input"
              data-testid="ecpc-detail-screen"
              value={screenId}
              onChange={(e) => setScreenId(e.target.value)}
            />
          </label>
          <label>
            文案
            <input
              className="ecpc-input"
              data-testid="ecpc-detail-edit-text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
            />
          </label>
          <button className="btn" data-testid="ecpc-detail-edit" onClick={() => void onDetailEdit()}>
            改文案
          </button>
        </div>
        <div className="ecpc-row">
          <label>
            移动分屏
            <input
              className="ecpc-input"
              data-testid="ecpc-detail-reorder-id"
              value={reorderId}
              onChange={(e) => setReorderId(e.target.value)}
            />
          </label>
          <label>
            目标下标
            <input
              className="ecpc-input"
              data-testid="ecpc-detail-reorder-to"
              value={reorderTo}
              onChange={(e) => setReorderTo(e.target.value)}
            />
          </label>
          <button className="btn" data-testid="ecpc-detail-reorder" onClick={() => void onDetailReorder()}>
            移动
          </button>
        </div>
        <div className="ecpc-row">
          <label>
            复制来源
            <input
              className="ecpc-input"
              data-testid="ecpc-detail-copy-id"
              value={copyId}
              onChange={(e) => setCopyId(e.target.value)}
            />
          </label>
          <button className="btn" data-testid="ecpc-detail-copy" onClick={() => void onDetailCopy()}>
            复制分屏
          </button>
          <label>
            删除分屏
            <input
              className="ecpc-input"
              data-testid="ecpc-detail-remove-id"
              value={removeId}
              onChange={(e) => setRemoveId(e.target.value)}
            />
          </label>
          <button className="btn" data-testid="ecpc-detail-remove" onClick={() => void onDetailRemove()}>
            删除分屏
          </button>
        </div>
        <div className="ecpc-row">
          <label>
            合并保留
            <input
              className="ecpc-input"
              data-testid="ecpc-detail-merge-keep"
              value={mergeKeep}
              onChange={(e) => setMergeKeep(e.target.value)}
            />
          </label>
          <label>
            合并移除
            <input
              className="ecpc-input"
              data-testid="ecpc-detail-merge-remove"
              value={mergeRemove}
              onChange={(e) => setMergeRemove(e.target.value)}
            />
          </label>
          <button className="btn" data-testid="ecpc-detail-merge" onClick={() => void onDetailMerge()}>
            合并
          </button>
        </div>
        <div className="ecpc-row">
          <label>
            主体图（逗号分隔）
            <input
              className="ecpc-input"
              data-testid="ecpc-detail-subjects"
              value={subjects}
              onChange={(e) => setSubjects(e.target.value)}
            />
          </label>
          <label>
            模特图（逗号分隔）
            <input
              className="ecpc-input"
              data-testid="ecpc-detail-models"
              value={models}
              onChange={(e) => setModels(e.target.value)}
            />
          </label>
          <button className="btn" data-testid="ecpc-detail-bind" onClick={() => void onDetailBind()}>
            绑定主体
          </button>
        </div>
        <div className="ecpc-row">
          <button className="btn" data-testid="ecpc-detail-lock" onClick={() => void onDetailLock()}>
            锁结构
          </button>
          <button className="btn" data-testid="ecpc-detail-run" onClick={() => void onDetailRun()}>
            批量生成
          </button>
          <button className="btn" data-testid="ecpc-detail-pause" onClick={() => void onDetailPause()}>
            请求暂停
          </button>
          <button className="btn" data-testid="ecpc-detail-resume" onClick={() => void onDetailResume()}>
            继续
          </button>
          <button className="btn" data-testid="ecpc-detail-preview" onClick={() => void onDetailPreview()}>
            长图预览
          </button>
        </div>
        <div
          className="ecpc-status"
          data-testid="ecpc-detail-plan"
          data-plan-id={detailPlan ? String(detailPlan.planId) : ''}
          data-status={detailPlan ? String(detailPlan.status) : ''}
          data-locked={String(!!(detailPlan && detailPlan.locked))}
        >
          {detailPlan
            ? `方案 ${String(detailPlan.planId)} · ${(detailPlan.screens || []).length} 屏 · 状态 ${String(detailPlan.status)} · ${detailPlan.locked ? '已锁定' : '可编辑'}`
            : '未选择详情方案'}
        </div>
        {detailPlan && detailPlan.subjects && detailPlan.subjects.length > 0 ? (
          <div className="ecpc-sub" data-testid="ecpc-detail-bound">
            主体：{(detailPlan.subjects || []).join('、')} · 模特：{(detailPlan.models || []).join('、') || '无'}
          </div>
        ) : null}
        <div className="ecpc-list">
          {detailPlan && Array.isArray(detailPlan.screens)
            ? detailPlan.screens.map((s: Job, i: number) => {
                const r = detailPlan.results ? detailPlan.results[String(s.id)] : null
                return (
                  <div
                    className="ecpc-item"
                    key={String(s.id)}
                    data-testid="ecpc-detail-screen-item"
                    data-screen-id={String(s.id)}
                    data-index={String(s.index ?? i)}
                  >
                    <span>
                      {String(s.id)} · {String(s.title)} · {String(s.text || '')}
                      {r && r.promptText ? ' · ' + String(r.promptText) : ''}
                    </span>
                  </div>
                )
              })
            : null}
        </div>
        <div className="ecpc-preview" data-testid="ecpc-detail-preview-box">
          {preview
            ? `完成 ${(preview.screens || []).filter((s: Job) => s.done).length}/${(preview.screens || []).length}`
            : '未生成预览'}
        </div>
        <div className="ecpc-list">
          {preview && Array.isArray(preview.screens)
            ? preview.screens.map((s: Job) => (
                <div
                  className="ecpc-item"
                  key={String(s.id)}
                  data-testid="ecpc-detail-preview-item"
                  data-screen-id={String(s.id)}
                  data-done={String(!!s.done)}
                >
                  <span>
                    {String(s.id)} · {String(s.title)} · {s.done ? '已完成' : '未完成'}
                  </span>
                </div>
              ))
            : null}
        </div>
        <div className="ecpc-sub">详情方案列表（{(jobs.details || []).length}）</div>
        <div className="ecpc-list">
          {(jobs.details || []).map((p: Job) => (
            <div
              className="ecpc-item ecpc-click"
              key={String(p.planId)}
              data-testid="ecpc-detail-plan-item"
              data-plan-id={String(p.planId)}
              onClick={() => {
                setDetailPlan(p)
                setDetailId(String(p.planId))
                setPreview(null)
              }}
            >
              <span>
                {String(p.planId)} · {(p.screens || []).length} 屏 · {String(p.status)}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="ecpc-card">
        <h3>事实护栏（识别 → 草稿 → 申请 → 用户确认 → 批准 / 驳回 → 回放）</h3>
        <div className="ecpc-row">
          <label>
            草稿 ID
            <input
              className="ecpc-input"
              data-testid="ecpc-fact-draft-id"
              value={factDraftId}
              onChange={(e) => setFactDraftId(e.target.value)}
            />
          </label>
          <label>
            主体图
            <input
              className="ecpc-input"
              data-testid="ecpc-fact-source"
              value={factSource}
              onChange={(e) => setFactSource(e.target.value)}
            />
          </label>
          <button className="btn" data-testid="ecpc-fact-create" onClick={() => void onFactCreate()}>
            新建草稿
          </button>
          <button className="btn" data-testid="ecpc-fact-identify" onClick={() => void onFactIdentify()}>
            识别事实
          </button>
        </div>
        <div className="ecpc-row">
          <button className="btn" data-testid="ecpc-fact-request" onClick={() => void onFactRequest()}>
            申请批准
          </button>
          <label className="ecpc-check">
            <input
              type="checkbox"
              data-testid="ecpc-fact-confirm-check"
              checked={confirmChecked}
              onChange={(e) => setConfirmChecked(e.target.checked)}
            />
            本人已核对事实真实
          </label>
          <button
            className="btn"
            data-testid="ecpc-fact-approve"
            disabled={!(confirmChecked && ticket && ticket.approvalId)}
            onClick={() => void onFactApprove()}
          >
            批准
          </button>
          <label>
            驳回原因
            <input
              className="ecpc-input"
              data-testid="ecpc-fact-reject-reason"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
          </label>
          <button className="btn" data-testid="ecpc-fact-reject" onClick={() => void onFactReject()}>
            驳回
          </button>
          <button className="btn" data-testid="ecpc-fact-replay" onClick={() => void onFactReplay()}>
            回放事件
          </button>
        </div>
        <div
          className="ecpc-status"
          data-testid="ecpc-fact-draft"
          data-draft-id={factRecord ? String(factRecord.draftId) : ''}
          data-status={factRecord && factRecord.draft ? String(factRecord.draft.status) : ''}
        >
          {factRecord && factRecord.draft
            ? `草稿 ${String(factRecord.draftId)} · 状态 ${String(factRecord.draft.status)} · 主体图 ${String(factRecord.draft.sourceImage || '')}`
            : '未选择事实草稿'}
        </div>
        <div className="ecpc-list">
          {(factRecord && factRecord.draft && Array.isArray(factRecord.draft.facts) ? factRecord.draft.facts : []).map(
            (f: Job, i: number) => (
              <div className="ecpc-item" key={'f' + String(i)} data-testid="ecpc-fact-item">
                <span>
                  {String(f.field)}：{String(f.value)}（依据：{String(f.evidence)}）
                </span>
              </div>
            )
          )}
          {(factRecord && factRecord.draft && Array.isArray(factRecord.draft.uncertain)
            ? factRecord.draft.uncertain
            : []
          ).map((u: Job, i: number) => (
            <div className="ecpc-item ecpc-muted" key={'u' + String(i)} data-testid="ecpc-fact-uncertain">
              <span>
                {String(u.field)}：{String(u.reason)}（{String(u.label || '待补证据')}）
              </span>
            </div>
          ))}
        </div>
        {ticket && ticket.approvalId ? (
          <div className="ecpc-sub" data-testid="ecpc-fact-ticket" data-approval-id={String(ticket.approvalId)}>
            审批单 {String(ticket.approvalId)} · {String(ticket.status || '')}
          </div>
        ) : null}
        <div className="ecpc-sub">事件（{events.length}）</div>
        <div className="ecpc-list" data-testid="ecpc-fact-events">
          {events.map((ev: Job, i: number) => (
            <div
              className="ecpc-item"
              key={'e' + String(i)}
              data-testid="ecpc-fact-event"
              data-action={String(ev.action || ev.kind || '')}
            >
              <span>
                {String(ev.action || ev.kind || '')} · {String(ev.sourceImage || '')} · {String(ev.at || '')}
              </span>
            </div>
          ))}
        </div>
        <div className="ecpc-sub">事实草稿列表（{(jobs.facts || []).length}）</div>
        <div className="ecpc-list">
          {(jobs.facts || []).map((r: Job) => (
            <div
              className="ecpc-item ecpc-click"
              key={String(r.draftId)}
              data-testid="ecpc-fact-draft-item"
              data-draft-id={String(r.draftId)}
              onClick={() => {
                setFactRecord(r)
                setFactDraftId(String(r.draftId))
                setTicket(r.ticket || null)
                setConfirmChecked(false)
              }}
            >
              <span>
                {String(r.draftId)} · {String(r.draft && r.draft.status)}
              </span>
            </div>
          ))}
        </div>
        <div className="ecpc-row">
          <label>
            质检文本
            <input
              className="ecpc-input"
              data-testid="ecpc-quality-text"
              value={qualityText}
              onChange={(e) => setQualityText(e.target.value)}
            />
          </label>
          <button className="btn" data-testid="ecpc-quality-check" onClick={() => void onQualityCheck()}>
            质检
          </button>
        </div>
        <div className="ecpc-status" data-testid="ecpc-quality-result" data-ok={quality ? String(!!quality.ok) : ''}>
          {quality ? (quality.ok ? '质检通过' : `拒收：${(quality.rejectionReasons || []).join(' / ')}`) : '未质检'}
        </div>
      </section>

      <section className="ecpc-card">
        <h3>档案库</h3>
        <div className="ecpc-row">
          <button className="btn" data-testid="ecpc-archives-refresh" onClick={() => void onArchivesRefresh()}>
            刷新档案
          </button>
        </div>
        <div className="ecpc-list" data-testid="ecpc-archives">
          {archives.length === 0 ? (
            <div className="ecpc-sub" data-testid="ecpc-archives-empty">
              暂无档案
            </div>
          ) : (
            archives.map((a: Job, i: number) => {
              const id = String(a.archiveId ?? a.id ?? a.name ?? i)
              return (
                <div className="ecpc-item" key={id} data-testid="ecpc-archive-item" data-archive-id={id}>
                  <span>
                    {id} · {String(a.kind || a.type || '')} · {String(a.createdAt || a.at || '')}
                  </span>
                </div>
              )
            })
          )}
        </div>
      </section>

      <section className="ecpc-card">
        <h3>参考图 OCR（本机 tesseract.js · chi_sim）</h3>
        <div className="ecpc-row">
          <label>
            图片路径
            <input
              className="ecpc-input"
              data-testid="ecpc-ocr-path"
              value={ocrPath}
              onChange={(e) => setOcrPath(e.target.value)}
            />
          </label>
          <button className="btn" data-testid="ecpc-ocr-run" onClick={() => void onOcrRun()}>
            识别图片文字
          </button>
        </div>
        <div className="ecpc-status" data-testid="ecpc-ocr-result" data-ok={ocr ? String(ocr.ok) : ''}>
          {ocr ? ocr.text : '未识别'}
        </div>
      </section>
    </section>
  )
}
