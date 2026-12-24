/**
 * E10：电商联动工作流 · 纯逻辑核心（状态机 + 事件回放）。
 *
 * - 无 IO、无 electron 依赖：可在主进程被运行器引用，也可被 Node 直接自测；
 * - 五个阶段固定顺序：采集接入（ingest）→ 整理（organize）→ 链接企划（plan）→
 *   人工复核（review）→ 发布队列（queue）；
 * - 三道人工确认门（budget / review / queue）：未确认不写任何下游产物；
 * - 每次状态变更都追加一条事件（seq 严格递增），replayEvents 仅凭事件流即可复算
 *   状态 / 当前阶段 / 各阶段状态 / 各确认门状态，供「每步事件落盘可回放」验收；
 * - 暂停 / 恢复 / 终止 / 失败：均为显式状态迁移，终态（done / terminated）不可再迁移。
 */

export const SCHEMA = 'EC_WORKFLOW_V1'

export const STAGES = ['ingest', 'organize', 'plan', 'review', 'queue'] as const
export type WorkflowStage = (typeof STAGES)[number]

export const STAGE_LABELS: Record<WorkflowStage, string> = {
  ingest: '采集结果接入',
  organize: '整理去重',
  plan: '生成链接企划',
  review: '人工复核',
  queue: '进入发布队列'
}

export const STATUSES = [
  'draft',
  'running',
  'paused',
  'awaiting_confirm',
  'done',
  'failed',
  'terminated'
] as const
export type WorkflowStatus = (typeof STATUSES)[number]

export const STATUS_LABELS: Record<WorkflowStatus, string> = {
  draft: '草稿',
  running: '运行中',
  paused: '已暂停',
  awaiting_confirm: '等待人工确认',
  done: '已完成',
  failed: '失败',
  terminated: '已终止'
}

export type StageStatus = 'pending' | 'running' | 'done' | 'failed'

export const GATES = ['budget', 'review', 'queue'] as const
export type GateKind = (typeof GATES)[number]

export const GATE_LABELS: Record<GateKind, string> = {
  budget: '确认链接企划预算',
  review: '人工复核并确认保留',
  queue: '确认写入发布队列'
}

export interface WorkflowInput {
  collectJobId: string
  category: string
  name: string
  options: Record<string, unknown>
}

export interface WorkflowStageState {
  id: WorkflowStage
  label: string
  status: StageStatus
  startedAt: number | null
  finishedAt: number | null
  note: string
}

export interface WorkflowGate {
  kind: GateKind
  label: string
  status: 'pending' | 'confirmed'
  requestedAt: number
  confirmedAt: number | null
  payload: Record<string, unknown>
  confirmation: Record<string, unknown> | null
}

export interface WorkflowArtifacts {
  collectJobId: string
  collectKind: string
  keywords: Array<{ keyword: string; row: number }>
  keywordsCount: number
  planJobId: string
  planStatus: string
  queueBatchId: string
  queueShop: string
}

export interface WorkflowEvent {
  seq: number
  ts: number
  type: string
  stage: string
  message: string
  data?: Record<string, unknown>
}

export interface Workflow {
  schema: string
  id: string
  name: string
  createdAt: number
  updatedAt: number
  status: WorkflowStatus
  currentStage: WorkflowStage
  input: WorkflowInput
  stages: WorkflowStageState[]
  gates: Partial<Record<GateKind, WorkflowGate>>
  artifacts: WorkflowArtifacts
  events: WorkflowEvent[]
  note: string
}

export interface CreateWorkflowSpec {
  id: string
  collectJobId: string
  category: string
  name?: string
  options?: Record<string, unknown>
  now: number
}

export interface ReplayedState {
  status: WorkflowStatus
  currentStage: WorkflowStage
  stages: Array<{ id: WorkflowStage; status: StageStatus }>
  gates: Record<string, string>
  lastSeq: number
}

export interface ReplayCheck {
  ok: boolean
  mismatches: string[]
  replayed: ReplayedState
}

export type WorkflowAction = 'start' | 'advance' | 'pause' | 'resume' | 'confirm' | 'terminate'

export function coreError(code: string, message: string): Error {
  const err = new Error(message) as Error & { code?: string }
  err.code = code
  return err
}

function codeOf(err: unknown): string {
  const e = err as { code?: unknown } | null
  return e && e.code ? String(e.code) : 'WF_ERROR'
}

export function errorInfo(err: unknown): { code: string; message: string } {
  const e = err as { message?: unknown } | null
  const raw = codeOf(err)
  return {
    code: /^WF_[A-Z_]+$/.test(raw) ? raw : 'WF_ERROR',
    message: e && e.message ? String(e.message) : String(err)
  }
}

function cloneValue<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function stageIndex(stage: string): number {
  return (STAGES as readonly string[]).indexOf(stage)
}

function requireStage(stage: string): WorkflowStage {
  const idx = stageIndex(stage)
  if (idx < 0) throw coreError('WF_STAGE_UNKNOWN', `未知阶段：${stage || '（空）'}`)
  return STAGES[idx]
}

function requireGate(kind: string): GateKind {
  const idx = (GATES as readonly string[]).indexOf(kind)
  if (idx < 0) throw coreError('WF_GATE_UNKNOWN', `未知确认门：${kind || '（空）'}`)
  return GATES[idx]
}

function touch(wf: Workflow, now: number): void {
  wf.updatedAt = Number.isFinite(now) ? now : Date.now()
}

function appendEvent(
  wf: Workflow,
  type: string,
  stage: string,
  message: string,
  data: Record<string, unknown> | undefined,
  now: number
): void {
  const seq = wf.events.length > 0 ? wf.events[wf.events.length - 1].seq + 1 : 1
  const ev: WorkflowEvent = {
    seq,
    ts: Number.isFinite(now) ? now : Date.now(),
    type,
    stage,
    message
  }
  if (data && Object.keys(data).length > 0) ev.data = cloneValue(data)
  wf.events.push(ev)
  touch(wf, now)
}

function assertNotTerminal(wf: Workflow, action: string): void {
  if (wf.status === 'done') throw coreError('WF_STATUS_INVALID', `工作流已完成，不能再执行：${action}`)
  if (wf.status === 'terminated') throw coreError('WF_STATUS_INVALID', `工作流已终止，不能再执行：${action}`)
}

function assertStatus(wf: Workflow, expected: WorkflowStatus, action: string): void {
  if (wf.status !== expected) {
    throw coreError(
      'WF_STATUS_INVALID',
      `当前状态为 ${STATUS_LABELS[wf.status]}（${wf.status}），不能执行：${action}`
    )
  }
}

/* ------------------------------ 生命周期 ------------------------------ */

export function createWorkflow(spec: CreateWorkflowSpec): Workflow {
  const collectJobId = String((spec && spec.collectJobId) || '').trim()
  const category = String((spec && spec.category) || '').trim()
  const id = String((spec && spec.id) || '').trim()
  if (!id) throw coreError('WF_ID_REQUIRED', '缺少工作流编号')
  if (!collectJobId) throw coreError('WF_INPUT_INVALID', '请选择或填写采集任务编号')
  if (!category) throw coreError('WF_INPUT_INVALID', '请填写企划类目')
  const now = Number.isFinite(Number(spec.now)) ? Number(spec.now) : Date.now()
  const rawName = spec && spec.name ? String(spec.name).trim() : ''
  const options =
    spec && spec.options && typeof spec.options === 'object' && !Array.isArray(spec.options)
      ? cloneValue(spec.options)
      : {}
  const stages: WorkflowStageState[] = STAGES.map((stage) => ({
    id: stage,
    label: STAGE_LABELS[stage],
    status: 'pending',
    startedAt: null,
    finishedAt: null,
    note: ''
  }))
  const wf: Workflow = {
    schema: SCHEMA,
    id,
    name: rawName || `联动任务-${collectJobId}`,
    createdAt: now,
    updatedAt: now,
    status: 'draft',
    currentStage: STAGES[0],
    input: { collectJobId, category, name: rawName || `联动任务-${collectJobId}`, options },
    stages,
    gates: {},
    artifacts: {
      collectJobId,
      collectKind: '',
      keywords: [],
      keywordsCount: 0,
      planJobId: '',
      planStatus: '',
      queueBatchId: '',
      queueShop: ''
    },
    events: [],
    note: ''
  }
  appendEvent(wf, 'created', 'ingest', `创建工作流：采集任务 ${collectJobId} · 类目 ${category}`, {
    collectJobId,
    category
  }, now)
  return wf
}

export function startWorkflow(wf: Workflow, now: number): Workflow {
  assertStatus(wf, 'draft', 'start')
  wf.status = 'running'
  appendEvent(wf, 'started', wf.currentStage, '开始运行', undefined, now)
  return wf
}

export function startStage(wf: Workflow, stage: string, now: number): Workflow {
  assertStatus(wf, 'running', 'start-stage')
  const id = requireStage(stage)
  if (wf.currentStage !== id) {
    throw coreError('WF_STAGE_OUT_OF_ORDER', `当前阶段是 ${STAGE_LABELS[wf.currentStage]}，不能跳到 ${STAGE_LABELS[id]}`)
  }
  const st = wf.stages.find((item) => item.id === id)
  if (!st) throw coreError('WF_STAGE_UNKNOWN', `未知阶段：${id}`)
  if (st.status === 'done') throw coreError('WF_STAGE_DONE', `阶段已完成：${STAGE_LABELS[id]}`)
  st.status = 'running'
  if (st.startedAt === null) st.startedAt = Number.isFinite(now) ? now : Date.now()
  appendEvent(wf, 'stage-start', id, `开始阶段：${STAGE_LABELS[id]}`, { stage: id }, now)
  return wf
}

export function completeStage(
  wf: Workflow,
  stage: string,
  patch: { note?: string; artifacts?: Partial<WorkflowArtifacts> } | null,
  now: number
): Workflow {
  assertStatus(wf, 'running', 'complete-stage')
  const id = requireStage(stage)
  if (wf.currentStage !== id) {
    throw coreError('WF_STAGE_OUT_OF_ORDER', `当前阶段是 ${STAGE_LABELS[wf.currentStage]}，不能完成 ${STAGE_LABELS[id]}`)
  }
  const st = wf.stages.find((item) => item.id === id)
  if (!st) throw coreError('WF_STAGE_UNKNOWN', `未知阶段：${id}`)
  if (st.status !== 'running') throw coreError('WF_STAGE_NOT_RUNNING', `阶段尚未开始：${STAGE_LABELS[id]}`)
  st.status = 'done'
  st.finishedAt = Number.isFinite(now) ? now : Date.now()
  if (patch && typeof patch.note === 'string') st.note = patch.note
  const applied: Record<string, unknown> = {}
  if (patch && patch.artifacts && typeof patch.artifacts === 'object') {
    const keys = Object.keys(patch.artifacts) as Array<keyof WorkflowArtifacts>
    for (const key of keys) {
      const value = patch.artifacts[key]
      if (value !== undefined) {
        ;(wf.artifacts as unknown as Record<string, unknown>)[key] = cloneValue(value)
        applied[key] = value
      }
    }
  }
  const idx = stageIndex(id)
  const next = idx + 1 < STAGES.length ? STAGES[idx + 1] : id
  wf.currentStage = next
  const data: Record<string, unknown> = { stage: id, nextStage: next }
  if (Object.keys(applied).length > 0) data.artifacts = applied
  appendEvent(wf, 'stage-done', id, `阶段完成：${STAGE_LABELS[id]}`, data, now)
  return wf
}

export function failStage(wf: Workflow, stage: string, code: string, message: string, now: number): Workflow {
  assertNotTerminal(wf, 'fail-stage')
  const id = requireStage(stage)
  const st = wf.stages.find((item) => item.id === id)
  if (!st) throw coreError('WF_STAGE_UNKNOWN', `未知阶段：${id}`)
  st.status = 'failed'
  st.finishedAt = Number.isFinite(now) ? now : Date.now()
  st.note = String(message || '')
  wf.status = 'failed'
  wf.note = `${code || 'WF_ERROR'}：${message || '阶段失败'}`
  appendEvent(wf, 'stage-failed', id, `阶段失败：${STAGE_LABELS[id]} · ${code || 'WF_ERROR'}`, { stage: id, code: code || 'WF_ERROR', message: message || '' }, now)
  return wf
}

export function requestGate(wf: Workflow, kind: string, payload: Record<string, unknown> | null, now: number): Workflow {
  assertStatus(wf, 'running', 'request-gate')
  const g = requireGate(kind)
  const existing = wf.gates[g]
  if (existing && existing.status === 'pending') {
    throw coreError('WF_GATE_PENDING', `确认门已在等待确认：${GATE_LABELS[g]}`)
  }
  const ts = Number.isFinite(now) ? now : Date.now()
  wf.gates[g] = {
    kind: g,
    label: GATE_LABELS[g],
    status: 'pending',
    requestedAt: ts,
    confirmedAt: null,
    payload: payload && typeof payload === 'object' ? cloneValue(payload) : {},
    confirmation: null
  }
  wf.status = 'awaiting_confirm'
  appendEvent(wf, 'confirm-requested', wf.currentStage, `等待人工确认：${GATE_LABELS[g]}`, {
    kind: g,
    payload: payload && typeof payload === 'object' ? cloneValue(payload) : {}
  }, ts)
  return wf
}

export function confirmGate(wf: Workflow, kind: string, confirmation: Record<string, unknown> | null, now: number): Workflow {
  assertStatus(wf, 'awaiting_confirm', 'confirm')
  const g = requireGate(kind)
  const gate = wf.gates[g]
  if (!gate) throw coreError('WF_GATE_MISSING', `确认门尚未请求：${GATE_LABELS[g]}`)
  if (gate.status !== 'pending') throw coreError('WF_GATE_ALREADY_CONFIRMED', `确认门已确认过：${GATE_LABELS[g]}`)
  const ts = Number.isFinite(now) ? now : Date.now()
  gate.status = 'confirmed'
  gate.confirmedAt = ts
  gate.confirmation = confirmation && typeof confirmation === 'object' ? cloneValue(confirmation) : {}
  wf.status = 'running'
  appendEvent(wf, 'confirmed', wf.currentStage, `人工已确认：${GATE_LABELS[g]}`, {
    kind: g,
    confirmation: confirmation && typeof confirmation === 'object' ? cloneValue(confirmation) : {}
  }, ts)
  return wf
}

export function pauseWorkflow(wf: Workflow, now: number): Workflow {
  if (wf.status !== 'running' && wf.status !== 'awaiting_confirm') {
    throw coreError('WF_STATUS_INVALID', `当前状态为 ${STATUS_LABELS[wf.status]}，不能暂停`)
  }
  const prev = wf.status
  wf.status = 'paused'
  appendEvent(wf, 'paused', wf.currentStage, '已暂停（可从断点恢复）', { prev }, now)
  return wf
}

export function resumeWorkflow(wf: Workflow, now: number): Workflow {
  assertStatus(wf, 'paused', 'resume')
  const pending = pendingGate(wf)
  wf.status = pending ? 'awaiting_confirm' : 'running'
  appendEvent(wf, 'resumed', wf.currentStage, pending ? `已恢复，继续等待确认：${pending.label}` : '已恢复运行', {
    status: wf.status
  }, now)
  return wf
}

export function terminateWorkflow(wf: Workflow, reason: string, now: number): Workflow {
  assertNotTerminal(wf, 'terminate')
  const why = String(reason || '').trim()
  wf.status = 'terminated'
  wf.note = why
  appendEvent(wf, 'terminated', wf.currentStage, why ? `已终止：${why}` : '已终止', { reason: why }, now)
  return wf
}

export function finishWorkflow(wf: Workflow, now: number): Workflow {
  assertStatus(wf, 'running', 'finish')
  const unfinished = wf.stages.filter((st) => st.status !== 'done')
  if (unfinished.length > 0) {
    throw coreError('WF_STAGE_UNFINISHED', `仍有未完成阶段：${unfinished.map((st) => st.label).join('、')}`)
  }
  wf.status = 'done'
  appendEvent(wf, 'completed', wf.currentStage, '全部阶段完成', undefined, now)
  return wf
}

/* ------------------------------ 查询辅助 ------------------------------ */

export function pendingGate(wf: Workflow): WorkflowGate | null {
  for (const kind of GATES) {
    const gate = wf.gates[kind]
    if (gate && gate.status === 'pending') return gate
  }
  return null
}

export function stageState(wf: Workflow, stage: string): WorkflowStageState | null {
  const id = requireStage(stage)
  return wf.stages.find((st) => st.id === id) || null
}

export function allowedActions(wf: Workflow): WorkflowAction[] {
  if (wf.status === 'draft') return ['start', 'terminate']
  if (wf.status === 'running') return ['advance', 'pause', 'terminate']
  if (wf.status === 'awaiting_confirm') return ['confirm', 'pause', 'terminate']
  if (wf.status === 'paused') return ['resume', 'terminate']
  if (wf.status === 'failed') return ['terminate']
  return []
}

/* ------------------------------ 事件回放 ------------------------------ */

function gateKindOfEvent(ev: WorkflowEvent): GateKind {
  const raw = ev.data && typeof ev.data === 'object' ? String(ev.data.kind || '') : ''
  return requireGate(raw)
}

export function replayEvents(events: WorkflowEvent[]): ReplayedState {
  if (!Array.isArray(events)) throw coreError('WF_EVENTS_INVALID', '事件列表必须是数组')
  const state: ReplayedState = {
    status: 'draft',
    currentStage: STAGES[0],
    stages: STAGES.map((id) => ({ id, status: 'pending' as StageStatus })),
    gates: {},
    lastSeq: 0
  }
  const sorted = [...events].sort((a, b) => a.seq - b.seq)
  for (const ev of sorted) {
    if (!ev || typeof ev !== 'object') throw coreError('WF_EVENTS_INVALID', '事件必须是对象')
    const seq = Number(ev.seq)
    if (!Number.isFinite(seq) || seq <= state.lastSeq) {
      throw coreError('WF_EVENT_ORDER', `事件序号必须严格递增（遇到 seq=${String(ev.seq)}）`)
    }
    state.lastSeq = seq
    const stage = typeof ev.stage === 'string' ? ev.stage : ''
    switch (ev.type) {
      case 'created': {
        state.status = 'draft'
        state.currentStage = STAGES[0]
        state.stages = STAGES.map((id) => ({ id, status: 'pending' as StageStatus }))
        state.gates = {}
        break
      }
      case 'started': {
        state.status = 'running'
        break
      }
      case 'stage-start': {
        const target = state.stages.find((st) => st.id === stage)
        if (!target) throw coreError('WF_STAGE_UNKNOWN', `事件引用了未知阶段：${stage || '（空）'}`)
        target.status = 'running'
        state.currentStage = target.id
        break
      }
      case 'stage-done': {
        const target = state.stages.find((st) => st.id === stage)
        if (!target) throw coreError('WF_STAGE_UNKNOWN', `事件引用了未知阶段：${stage || '（空）'}`)
        target.status = 'done'
        const idx = stageIndex(target.id)
        state.currentStage = idx + 1 < STAGES.length ? STAGES[idx + 1] : target.id
        break
      }
      case 'stage-failed': {
        const target = state.stages.find((st) => st.id === stage)
        if (!target) throw coreError('WF_STAGE_UNKNOWN', `事件引用了未知阶段：${stage || '（空）'}`)
        target.status = 'failed'
        state.status = 'failed'
        break
      }
      case 'confirm-requested': {
        const kind = gateKindOfEvent(ev)
        state.gates[kind] = 'pending'
        state.status = 'awaiting_confirm'
        break
      }
      case 'confirmed': {
        const kind = gateKindOfEvent(ev)
        state.gates[kind] = 'confirmed'
        state.status = 'running'
        break
      }
      case 'paused': {
        state.status = 'paused'
        break
      }
      case 'resumed': {
        const hasPending = Object.keys(state.gates).some((key) => state.gates[key] === 'pending')
        state.status = hasPending ? 'awaiting_confirm' : 'running'
        break
      }
      case 'terminated': {
        state.status = 'terminated'
        break
      }
      case 'completed': {
        state.status = 'done'
        break
      }
      default:
        throw coreError('WF_EVENT_UNKNOWN', `未知事件类型：${String(ev.type)}`)
    }
  }
  return state
}

export function verifyReplay(wf: Workflow): ReplayCheck {
  const mismatches: string[] = []
  let replayed: ReplayedState
  try {
    replayed = replayEvents(wf.events)
  } catch (err) {
    const info = errorInfo(err)
    return {
      ok: false,
      mismatches: [`replay-error:${info.code}`],
      replayed: {
        status: 'draft',
        currentStage: STAGES[0],
        stages: STAGES.map((id) => ({ id, status: 'pending' as StageStatus })),
        gates: {},
        lastSeq: 0
      }
    }
  }
  if (replayed.status !== wf.status) mismatches.push(`status:${wf.status}!=${replayed.status}`)
  if (replayed.currentStage !== wf.currentStage) {
    mismatches.push(`currentStage:${wf.currentStage}!=${replayed.currentStage}`)
  }
  for (const st of wf.stages) {
    const r = replayed.stages.find((item) => item.id === st.id)
    if (!r || r.status !== st.status) mismatches.push(`stage:${st.id}:${st.status}!=${r ? r.status : 'missing'}`)
  }
  for (const kind of GATES) {
    const gate = wf.gates[kind]
    const forward = gate ? gate.status : ''
    const back = replayed.gates[kind] || ''
    if (forward !== back) mismatches.push(`gate:${kind}:${forward || 'none'}!=${back || 'none'}`)
  }
  return { ok: mismatches.length === 0, mismatches, replayed }
}
