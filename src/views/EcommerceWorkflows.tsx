import { useEffect, useState, type JSX } from 'react'

/* ============================================================================
 * E10：电商工具箱 · 联动工作流面板（原生第七页签）。
 *
 * - 串联 ecclaw 自有产物：采集结果 → 整理去重 → 链接企划 → 人工复核 → 发布队列；
 * - 三道人工确认门（budget / review / queue）：未确认不写任何下游产物；
 * - 暂停 / 恢复 / 终止 / 断点续跑；每步事件落盘（jsonl）可回放校验；
 * - 全部本地读写，不联网、不接第三方账号；接口走 window.ecclaw.ecommerce.workflow*。
 * ==========================================================================*/

type MetaItem = { id: string; label: string }
type WorkflowMeta = { stages: MetaItem[]; statuses: MetaItem[]; gates: MetaItem[]; workflowsDir: string }
type WfStage = {
  id: string
  label: string
  status: string
  startedAt: number | null
  finishedAt: number | null
  note: string
}
type WfGate = {
  kind: string
  label: string
  status: string
  requestedAt: number
  confirmedAt: number | null
  payload: Record<string, unknown>
  confirmation: Record<string, unknown> | null
}
type WfEvent = { seq: number; ts: number; type: string; stage: string; message: string }
type WfArtifacts = {
  collectJobId?: string
  collectKind?: string
  keywordsCount?: number
  planJobId?: string
  planStatus?: string
  queueBatchId?: string
  queueShop?: string
}
type Wf = {
  id: string
  name: string
  status: string
  currentStage: string
  input: { collectJobId: string; category: string; name?: string }
  stages: WfStage[]
  gates: Record<string, WfGate | undefined>
  artifacts: WfArtifacts
  events: WfEvent[]
  note: string
  createdAt: number
  updatedAt: number
}
type WfSummary = {
  id: string
  name: string
  status: string
  statusLabel: string
  currentStage: string
  currentStageLabel: string
  collectJobId: string
  category: string
  keywordsCount: number
  planJobId: string
  planStatus: string
  queueBatchId: string
  queueShop: string
  createdAt: number
  updatedAt: number
  eventCount: number
}
type WfVerify = { ok: boolean; mismatches: string[]; eventsCount: number; lastSeq: number }
type WfOutcome = {
  ok: boolean
  code?: string
  message?: string
  meta?: WorkflowMeta
  workflows?: WfSummary[]
  workflowsDir?: string
  workflow?: Wf
  events?: WfEvent[]
  allowed?: string[]
  pendingGate?: WfGate | null
  verify?: WfVerify
  stopped?: string
}
type WfApi = {
  workflowMeta(): Promise<WfOutcome>
  workflowList(): Promise<WfOutcome>
  workflowRead(id: string): Promise<WfOutcome>
  workflowReplay(id: string): Promise<WfOutcome>
  workflowCreate(input: { collectJobId: string; category: string; name?: string }): Promise<WfOutcome>
  workflowRun(id: string): Promise<WfOutcome>
  workflowAdvance(id: string): Promise<WfOutcome>
  workflowPause(id: string): Promise<WfOutcome>
  workflowResume(id: string): Promise<WfOutcome>
  workflowTerminate(id: string, reason?: string): Promise<WfOutcome>
  workflowConfirm(id: string, kind: string, confirmation: Record<string, unknown>): Promise<WfOutcome>
}

const ecWf = () => window.ecclaw.ecommerce as unknown as WfApi

async function run(fn: () => Promise<WfOutcome>): Promise<WfOutcome> {
  try {
    return await fn()
  } catch (err) {
    return { ok: false, code: 'WF_IPC_ERROR', message: String((err as Error)?.message || err) }
  }
}

function errText(res: WfOutcome, fallback: string): string {
  return `[${res.code || 'WF_ERROR'}] ${res.message || fallback}`
}

const STAGE_STATUS_LABEL: Record<string, string> = {
  pending: '待执行',
  running: '执行中',
  done: '已完成',
  failed: '失败'
}

export default function EcommerceWorkflows(): JSX.Element {
  const [meta, setMeta] = useState<WorkflowMeta | null>(null)
  const [workflows, setWorkflows] = useState<WfSummary[]>([])
  const [workflowsDir, setWorkflowsDir] = useState('')
  const [selectedId, setSelectedId] = useState('')
  const [wf, setWf] = useState<Wf | null>(null)
  const [events, setEvents] = useState<WfEvent[]>([])
  const [allowed, setAllowed] = useState<string[]>([])
  const [pendingGate, setPendingGate] = useState<WfGate | null>(null)
  const [verify, setVerify] = useState<WfVerify | null>(null)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const [collectJobId, setCollectJobId] = useState('')
  const [category, setCategory] = useState('保温杯')
  const [name, setName] = useState('')

  const [queueMode, setQueueMode] = useState<'specified' | 'all'>('specified')
  const [queueIds, setQueueIds] = useState('')
  const [queueImages, setQueueImages] = useState('1')
  const [queueMaxPerItem, setQueueMaxPerItem] = useState('1')
  const [terminateReason, setTerminateReason] = useState('')

  const applyRead = (res: WfOutcome): void => {
    if (res.workflow) setWf(res.workflow)
    setEvents(Array.isArray(res.events) ? res.events : [])
    setAllowed(Array.isArray(res.allowed) ? res.allowed : [])
    setPendingGate(res.pendingGate || null)
    setVerify(null)
  }

  const refreshList = async (): Promise<WfSummary[]> => {
    const l = await run(() => ecWf().workflowList())
    if (l.ok && Array.isArray(l.workflows)) {
      setWorkflows(l.workflows)
      if (l.workflowsDir) setWorkflowsDir(l.workflowsDir)
      return l.workflows
    }
    return []
  }

  const openWorkflow = async (id: string, quiet = false): Promise<void> => {
    if (!id) return
    setSelectedId(id)
    const r = await run(() => ecWf().workflowRead(id))
    if (!r.ok) {
      if (!quiet) setNotice(errText(r, '读取工作流失败'))
      return
    }
    applyRead(r)
  }

  useEffect(() => {
    let alive = true
    void (async () => {
      const m = await run(() => ecWf().workflowMeta())
      if (!alive) return
      if (m.ok && m.meta) {
        setMeta(m.meta)
        if (m.meta.workflowsDir) setWorkflowsDir(m.meta.workflowsDir)
      } else {
        setNotice(errText(m, '工作流元信息加载失败'))
      }
      const l = await run(() => ecWf().workflowList())
      if (!alive) return
      if (l.ok && Array.isArray(l.workflows)) {
        setWorkflows(l.workflows)
        if (l.workflowsDir) setWorkflowsDir(l.workflowsDir)
        const first = l.workflows[0]
        if (first) {
          setSelectedId(first.id)
          const r = await run(() => ecWf().workflowRead(first.id))
          if (alive && r.ok) applyRead(r)
        }
      } else {
        setNotice(errText(l, '工作流列表加载失败'))
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  const afterChange = async (res: WfOutcome, okText: string): Promise<void> => {
    const cur = selectedId || (wf && wf.id) || ''
    await refreshList()
    if (cur) await openWorkflow(cur, true)
    if (!res.ok) setNotice(errText(res, '操作失败'))
    else setNotice(okText)
  }

  const handleCreate = async (): Promise<void> => {
    const job = collectJobId.trim()
    if (!job) {
      setNotice('请填写采集任务 ID（采集结果文件编号）')
      return
    }
    const cat = category.trim()
    if (!cat) {
      setNotice('请填写类目')
      return
    }
    setBusy(true)
    const created = await run(() =>
      ecWf().workflowCreate({ collectJobId: job, category: cat, name: name.trim() || undefined })
    )
    if (!created.ok || !created.workflow) {
      setBusy(false)
      setNotice(errText(created, '新建工作流失败'))
      return
    }
    const newId = created.workflow.id
    setSelectedId(newId)
    const ran = await run(() => ecWf().workflowRun(newId))
    const listed = await refreshList()
    const read = await run(() => ecWf().workflowRead(newId))
    setBusy(false)
    if (read.ok) applyRead(read)
    if (!ran.ok) {
      setNotice(errText(ran, '工作流已创建，但运行失败'))
    } else {
      const st = (read.ok && read.workflow && read.workflow.status) || (ran.workflow && ran.workflow.status) || ''
      const n = listed.length
      setNotice(
        `已创建工作流 ${newId}（共 ${n} 个）并运行至：${st === 'awaiting_confirm' ? '等待人工确认' : st === 'done' ? '已完成' : st || '未知'}`
      )
    }
  }

  const handleAction = async (
    fn: () => Promise<WfOutcome>,
    okText: (res: WfOutcome) => string,
    fallbackErr: string
  ): Promise<void> => {
    const id = selectedId || (wf && wf.id) || ''
    if (!id) {
      setNotice('请先选择或新建工作流')
      return
    }
    setBusy(true)
    const res = await run(fn)
    await afterChange(res, res.ok ? okText(res) : errText(res, fallbackErr))
    setBusy(false)
  }

  const handleConfirm = async (): Promise<void> => {
    const id = selectedId || (wf && wf.id) || ''
    if (!id || !pendingGate) {
      setNotice('当前没有待确认的确认门')
      return
    }
    const kind = pendingGate.kind
    let confirmation: Record<string, unknown>
    if (kind === 'queue') {
      const imgs = Number(queueImages)
      const maxPer = Number(queueMaxPerItem)
      if (!Number.isFinite(imgs) || !Number.isFinite(maxPer)) {
        setNotice('图片数与每商品最多补条数必须是数字')
        return
      }
      const ids = queueIds
        .split(/[\s,，;；]+/)
        .map((s) => s.trim())
        .filter(Boolean)
      if (queueMode === 'specified' && ids.length === 0) {
        setNotice('指定商品模式必须填写至少一个商品 ID')
        return
      }
      confirmation = {
        mode: queueMode,
        ids: queueMode === 'specified' ? ids.join(',') : '',
        images: imgs,
        maxPerItem: maxPer
      }
    } else {
      confirmation = { confirmedByUser: true, note: kind === 'budget' ? '用户确认预算' : '用户复核确认保留' }
    }
    setBusy(true)
    const res = await run(() => ecWf().workflowConfirm(id, kind, confirmation))
    await afterChange(
      res,
      res.ok
        ? `已确认「${pendingGate.label}」，当前状态：${res.stopped === 'done' ? '已完成' : res.stopped === 'awaiting_confirm' ? '等待人工确认' : res.stopped || '已推进'}`
        : errText(res, '确认失败')
    )
    setBusy(false)
  }

  const handleReplay = async (): Promise<void> => {
    const id = selectedId || (wf && wf.id) || ''
    if (!id) return
    setBusy(true)
    const res = await run(() => ecWf().workflowReplay(id))
    setBusy(false)
    if (!res.ok || !res.verify) {
      setNotice(errText(res, '回放校验失败'))
      return
    }
    setVerify(res.verify)
    setNotice(res.verify.ok ? '回放一致：事件流可完整复算状态与阶段' : `回放不一致：${res.verify.mismatches.join('；')}`)
  }

  const statusLabels: Record<string, string> = {
    draft: '草稿',
    running: '运行中',
    paused: '已暂停',
    awaiting_confirm: '等待人工确认',
    done: '已完成',
    failed: '失败',
    terminated: '已终止'
  }
  const statusLabel = (s: string): string => {
    const hit = meta && meta.statuses.find((x) => x.id === s)
    return hit ? hit.label : statusLabels[s] || s
  }
  const stageLabel = (s: string): string => {
    const hit = meta && meta.stages.find((x) => x.id === s)
    if (hit) return hit.label
    const inWf = wf && wf.stages.find((x) => x.id === s)
    return inWf ? inWf.label : s
  }

  return (
    <div className="ecom-panel" data-testid="ecw-panel">
      <section className="ecom-card">
        <h2 className="ecom-title">电商工具箱 · 联动工作流</h2>
        <p className="ecom-sub">
          把「采集结果 → 整理去重 → 链接企划 → 人工复核 → 发布队列」串成一条本地流水线：每步落盘可回放，确认门未确认不写任何下游产物。
        </p>
        <p
          className="ecom-soft"
          data-testid="ecw-meta"
          data-stages={meta ? String(meta.stages.length) : ''}
          data-statuses={meta ? String(meta.statuses.length) : ''}
          data-gates={meta ? String(meta.gates.length) : ''}
        >
          {meta
            ? `阶段 ${meta.stages.length} 个 · 状态 ${meta.statuses.length} 种 · 确认门 ${meta.gates.length} 道：${meta.gates.map((g) => g.label).join(' / ')}`
            : '元信息加载中…'}
        </p>
        <p className="ecom-path" data-testid="ecw-workflows-dir">
          {`工作流目录：${workflowsDir || '未加载'}`}
        </p>
      </section>

      {notice ? (
        <p className="ecom-notice" data-testid="ecw-notice">
          {notice}
        </p>
      ) : null}

      <section className="ecom-card">
        <h3 className="ecom-sec">新建联动工作流</h3>
        <div className="ecom-grid">
          <label className="ecom-field">
            <span>采集任务 ID</span>
            <input
              data-testid="ecw-collect-job"
              value={collectJobId}
              onChange={(e) => setCollectJobId(e.target.value)}
              placeholder="collect-..."
            />
          </label>
          <label className="ecom-field">
            <span>类目</span>
            <input data-testid="ecw-category" value={category} onChange={(e) => setCategory(e.target.value)} />
          </label>
          <label className="ecom-field">
            <span>工作流名称（可选）</span>
            <input data-testid="ecw-name" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
        </div>
        <div className="ecom-actions">
          <button
            className="ecom-btn is-primary"
            data-testid="ecw-create"
            disabled={busy}
            onClick={() => void handleCreate()}
          >
            新建并运行
          </button>
        </div>
      </section>

      <section className="ecom-card">
        <h3 className="ecom-sec">工作流列表（{workflows.length}）</h3>
        <div className="ecom-row">
          <label className="ecom-label" htmlFor="ecw-select">
            当前工作流
          </label>
          <select
            id="ecw-select"
            data-testid="ecw-select"
            value={selectedId}
            onChange={(e) => void openWorkflow(e.target.value)}
          >
            {workflows.length === 0 ? <option value="">（暂无工作流）</option> : null}
            {workflows.map((w) => (
              <option key={w.id} value={w.id}>
                {`${w.name} · ${w.statusLabel} · ${w.currentStageLabel}`}
              </option>
            ))}
          </select>
          <button
            className="ecom-btn"
            data-testid="ecw-refresh"
            disabled={busy}
            onClick={() => {
              void (async () => {
                setBusy(true)
                const list = await refreshList()
                const id = selectedId || (list[0] && list[0].id) || ''
                if (id) await openWorkflow(id, true)
                setBusy(false)
                setNotice('已刷新工作流列表')
              })()
            }}
          >
            刷新
          </button>
        </div>
      </section>

      {wf ? (
        <>
          <section className="ecom-card" data-testid="ecw-detail">
            <h3 className="ecom-sec">
              当前工作流 · <span data-testid="ecw-wf-name">{wf.name}</span>
            </h3>
            <div className="ecom-progress">
              <span data-testid="ecw-wf-id">{wf.id}</span>
              <span data-testid="ecw-status" data-status={wf.status}>
                状态：{statusLabel(wf.status)}
              </span>
              <span data-testid="ecw-stage" data-stage={wf.currentStage}>
                当前阶段：{stageLabel(wf.currentStage)}
              </span>
              <span data-testid="ecw-allowed">{`可执行动作：${allowed.length ? allowed.join(' / ') : '无'}`}</span>
            </div>
            {wf.note ? (
              <p className="ecom-options" data-testid="ecw-note">
                {wf.note}
              </p>
            ) : null}
            <p className="ecom-options">
              {'产物：关键词数 '}
              <span data-testid="ecw-keywords-count">{String(wf.artifacts.keywordsCount ?? 0)}</span>
              {' · 链接企划 '}
              <span data-testid="ecw-plan-job">{wf.artifacts.planJobId || '—'}</span>
              {'（'}
              <span data-testid="ecw-plan-status">{wf.artifacts.planStatus || '—'}</span>
              {'） · 队列批次 '}
              <span data-testid="ecw-queue-batch">{wf.artifacts.queueBatchId || '—'}</span>
              {' · 店铺 '}
              <span data-testid="ecw-queue-shop">{wf.artifacts.queueShop || '—'}</span>
            </p>

            <div className="ecom-grid" data-testid="ecw-stage-list">
              {wf.stages.map((st) => (
                <div
                  key={st.id}
                  className="ecom-field"
                  data-testid="ecw-stage-item"
                  data-stage={st.id}
                  data-status={st.status}
                >
                  <span>{`${st.label} · ${STAGE_STATUS_LABEL[st.status] || st.status}`}</span>
                  {st.note ? <span className="ecom-soft">{st.note}</span> : null}
                </div>
              ))}
            </div>

            <div className="ecom-actions">
              <button
                className="ecom-btn is-primary"
                data-testid="ecw-run"
                disabled={busy}
                onClick={() =>
                  void handleAction(() => ecWf().workflowRun(wf.id), (r) => `运行结束：${statusLabel(String(r.stopped || ''))}`, '运行失败')
                }
              >
                运行
              </button>
              <button
                className="ecom-btn"
                data-testid="ecw-advance"
                disabled={busy}
                onClick={() =>
                  void handleAction(() => ecWf().workflowAdvance(wf.id), (r) => `已推进一步：${statusLabel(String(r.stopped || ''))}`, '推进失败')
                }
              >
                推进一步
              </button>
              <button
                className="ecom-btn"
                data-testid="ecw-pause"
                disabled={busy}
                onClick={() => void handleAction(() => ecWf().workflowPause(wf.id), () => '已暂停（可恢复续跑）', '暂停失败')}
              >
                暂停
              </button>
              <button
                className="ecom-btn"
                data-testid="ecw-resume"
                disabled={busy}
                onClick={() =>
                  void handleAction(() => ecWf().workflowResume(wf.id), (r) => `已恢复：${statusLabel(String(r.stopped || ''))}`, '恢复失败')
                }
              >
                恢复
              </button>
              <input
                data-testid="ecw-terminate-reason"
                value={terminateReason}
                onChange={(e) => setTerminateReason(e.target.value)}
                placeholder="终止原因（可选）"
              />
              <button
                className="ecom-btn"
                data-testid="ecw-terminate"
                disabled={busy}
                onClick={() =>
                  void handleAction(
                    () => ecWf().workflowTerminate(wf.id, terminateReason.trim() || undefined),
                    () => '已终止（终态，不可再运行）',
                    '终止失败'
                  )
                }
              >
                终止
              </button>
            </div>
          </section>

          {pendingGate ? (
            <section
              className="ecom-card"
              data-testid="ecw-gate"
              data-kind={pendingGate.kind}
              data-status={pendingGate.status}
            >
              <h3 className="ecom-sec">人工确认门 · {pendingGate.label}</h3>
              <p className="ecom-options" data-testid="ecw-gate-message">
                {String(pendingGate.payload.message || '等待人工确认后才会写入下游产物')}
              </p>
              <p className="ecom-path" data-testid="ecw-gate-payload">
                {JSON.stringify(pendingGate.payload)}
              </p>
              {pendingGate.kind === 'queue' ? (
                <div className="ecom-grid">
                  <label className="ecom-field">
                    <span>批次模式</span>
                    <select
                      data-testid="ecw-queue-mode"
                      value={queueMode}
                      onChange={(e) => setQueueMode(e.target.value === 'all' ? 'all' : 'specified')}
                    >
                      <option value="specified">指定商品</option>
                      <option value="all">全店在售</option>
                    </select>
                  </label>
                  <label className="ecom-field">
                    <span>商品 ID（逗号/空格分隔）</span>
                    <input data-testid="ecw-queue-ids" value={queueIds} onChange={(e) => setQueueIds(e.target.value)} />
                  </label>
                  <label className="ecom-field">
                    <span>每条图文图片数</span>
                    <input
                      type="number"
                      data-testid="ecw-queue-images"
                      value={queueImages}
                      onChange={(e) => setQueueImages(e.target.value)}
                    />
                  </label>
                  <label className="ecom-field">
                    <span>每商品最多补条数</span>
                    <input
                      type="number"
                      data-testid="ecw-queue-max-per-item"
                      value={queueMaxPerItem}
                      onChange={(e) => setQueueMaxPerItem(e.target.value)}
                    />
                  </label>
                </div>
              ) : null}
              <div className="ecom-actions">
                <button
                  className="ecom-btn is-primary"
                  data-testid="ecw-gate-confirm"
                  disabled={busy}
                  onClick={() => void handleConfirm()}
                >
                  确认并继续
                </button>
              </div>
            </section>
          ) : null}

          <section className="ecom-card">
            <h3 className="ecom-sec">
              事件流（<span data-testid="ecw-event-count">{events.length}</span> 条）
            </h3>
            <div className="ecom-actions">
              <button className="ecom-btn" data-testid="ecw-replay" disabled={busy} onClick={() => void handleReplay()}>
                回放校验
              </button>
            </div>
            {verify ? (
              <p
                className="ecom-options"
                data-testid="ecw-replay-result"
                data-ok={verify.ok ? 'true' : 'false'}
              >
                {verify.ok
                  ? `回放一致（${verify.eventsCount} 条事件，末 seq ${verify.lastSeq}）`
                  : `回放不一致：${verify.mismatches.join('；')}`}
              </p>
            ) : null}
            <div data-testid="ecw-events">
              {events.map((e) => (
                <p
                  key={e.seq}
                  className="ecom-path"
                  data-testid="ecw-event-item"
                  data-type={e.type}
                  data-seq={String(e.seq)}
                  data-stage={e.stage}
                >
                  {`#${e.seq} [${e.type}] ${e.stage} · ${e.message}`}
                </p>
              ))}
            </div>
          </section>
        </>
      ) : null}
    </div>
  )
}
