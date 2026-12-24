// E10：电商联动工作流纯逻辑核心自测（Node 直接剥离 TS 类型运行，无外部依赖）
// 用法：node electron/main/ecommerce/workflows/workflow-core.selftest.mjs
// 末尾输出一行 JSON：{ ok, checks, failed, failedNames }
import * as core from './workflow-core.ts'

let checks = 0
const failedNames = []
function ok(cond, name, detail) {
  checks += 1
  if (!cond) {
    failedNames.push(name)
    console.log(`[FAIL] ${name}${detail ? ' · ' + detail : ''}`)
  }
}
function eq(actual, expected, name) {
  ok(actual === expected, name, `actual=${String(actual)} expected=${String(expected)}`)
}
function throwsCode(fn, code, name) {
  let caught = null
  try {
    fn()
  } catch (err) {
    caught = err
  }
  const got = caught && caught.code ? String(caught.code) : caught ? 'NO_CODE' : 'NO_THROW'
  ok(got === code, name, `got=${got} expected=${code}${caught ? ' msg=' + String(caught.message || '').slice(0, 80) : ''}`)
}

let clock = 1000
const tick = () => (clock += 10)
const snap = (wf) => ({
  status: wf.status,
  currentStage: wf.currentStage,
  stages: wf.stages.map((st) => `${st.id}:${st.status}`),
  gates: Object.keys(wf.gates)
    .sort()
    .map((k) => `${k}:${wf.gates[k].status}`)
})
function replayMatches(wf, name) {
  const check = core.verifyReplay(wf)
  ok(check.ok, name, JSON.stringify(check.mismatches))
}

/* ---------- 0. 常量 ---------- */
eq(core.SCHEMA, 'EC_WORKFLOW_V1', 'schema')
eq(core.STAGES.join(','), 'ingest,organize,plan,review,queue', 'stages.order')
eq(core.GATES.join(','), 'budget,review,queue', 'gates.order')
ok(core.STATUSES.length === 7, 'statuses.count=7', String(core.STATUSES.length))
ok(core.STAGES.every((s) => typeof core.STAGE_LABELS[s] === 'string' && core.STAGE_LABELS[s]), 'stage.labels')
ok(core.GATES.every((g) => typeof core.GATE_LABELS[g] === 'string' && core.GATE_LABELS[g]), 'gate.labels')
ok(core.STATUSES.every((s) => typeof core.STATUS_LABELS[s] === 'string' && core.STATUS_LABELS[s]), 'status.labels')

/* ---------- 1. 创建校验 ---------- */
throwsCode(() => core.createWorkflow({ id: '', collectJobId: 'x', category: 'c', now: 1 }), 'WF_ID_REQUIRED', 'create.id_required')
throwsCode(() => core.createWorkflow({ id: 'wf1', collectJobId: '', category: 'c', now: 1 }), 'WF_INPUT_INVALID', 'create.collect_required')
throwsCode(() => core.createWorkflow({ id: 'wf1', collectJobId: 'x', category: '  ', now: 1 }), 'WF_INPUT_INVALID', 'create.category_required')

const wf0 = core.createWorkflow({ id: 'wf-t0', collectJobId: 'collect-a', category: '保温杯', now: 100 })
eq(wf0.schema, core.SCHEMA, 'create.schema')
eq(wf0.status, 'draft', 'create.status')
eq(wf0.currentStage, 'ingest', 'create.current_stage')
eq(wf0.name, '联动任务-collect-a', 'create.default_name')
eq(wf0.stages.length, 5, 'create.stage_count')
ok(wf0.stages.every((st) => st.status === 'pending' && st.startedAt === null && st.finishedAt === null), 'create.stages_pending')
eq(wf0.events.length, 1, 'create.events_1')
eq(wf0.events[0].type, 'created', 'create.event_type')
eq(wf0.events[0].seq, 1, 'create.event_seq')
eq(wf0.artifacts.collectJobId, 'collect-a', 'create.artifact_collect')
eq(wf0.artifacts.keywordsCount, 0, 'create.artifacts_zero')
eq(core.allowedActions(wf0).join(','), 'start,terminate', 'allowed.draft')
ok(core.verifyReplay(wf0).ok, 'replay.create')

const optSrc = { budget: 5 }
const wf0b = core.createWorkflow({ id: 'wf-t0b', collectJobId: 'c', category: '杯', name: '自定义', options: optSrc, now: 1 })
optSrc.budget = 99
eq(wf0b.input.options.budget, 5, 'create.options_cloned')
eq(wf0b.name, '自定义', 'create.custom_name')

/* ---------- 2. 完整主链（五阶段 + 三门） ---------- */
let wf = core.createWorkflow({ id: 'wf-happy', collectJobId: 'collect-wf-001', category: '保温杯', now: tick() })
core.startWorkflow(wf, tick())
eq(wf.status, 'running', 'happy.started')
eq(core.allowedActions(wf).join(','), 'advance,pause,terminate', 'allowed.running')
throwsCode(() => core.startWorkflow(wf, tick()), 'WF_STATUS_INVALID', 'happy.start_twice')

// 阶段 1 ingest
throwsCode(() => core.startStage(wf, 'organize', tick()), 'WF_STAGE_OUT_OF_ORDER', 'happy.out_of_order')
throwsCode(() => core.startStage(wf, 'nope', tick()), 'WF_STAGE_UNKNOWN', 'happy.unknown_stage')
core.startStage(wf, 'ingest', tick())
eq(core.stageState(wf, 'ingest').status, 'running', 'happy.ingest_running')
ok(core.stageState(wf, 'ingest').startedAt === wf.updatedAt, 'happy.ingest_started_at')
throwsCode(() => core.completeStage(wf, 'organize', null, tick()), 'WF_STAGE_OUT_OF_ORDER', 'happy.complete_out_of_order')
core.completeStage(wf, 'ingest', { note: '读到 4 行', artifacts: { collectKind: 'sycm-keywords' } }, tick())
eq(core.stageState(wf, 'ingest').status, 'done', 'happy.ingest_done')
eq(wf.currentStage, 'organize', 'happy.advance_to_organize')
eq(wf.artifacts.collectKind, 'sycm-keywords', 'happy.artifact_collect_kind')
eq(core.stageState(wf, 'ingest').note, '读到 4 行', 'happy.stage_note')
replayMatches(wf, 'replay.after_ingest')
throwsCode(() => core.completeStage(wf, 'ingest', null, tick()), 'WF_STAGE_OUT_OF_ORDER', 'happy.no_recomplete')

// 阶段 2 organize
core.startStage(wf, 'organize', tick())
core.completeStage(
  wf,
  'organize',
  { artifacts: { keywords: [{ keyword: '保温杯', row: 1 }, { keyword: '儿童保温杯', row: 2 }], keywordsCount: 2 } },
  tick()
)
eq(wf.currentStage, 'plan', 'happy.advance_to_plan')
eq(wf.artifacts.keywordsCount, 2, 'happy.keywords_count')
replayMatches(wf, 'replay.after_organize')

// 阶段 3 plan → 预算门
core.startStage(wf, 'plan', tick())
throwsCode(() => core.confirmGate(wf, 'budget', {}, tick()), 'WF_STATUS_INVALID', 'gate.confirm_before_request')
throwsCode(() => core.requestGate(wf, 'bogus', {}, tick()), 'WF_GATE_UNKNOWN', 'gate.unknown_kind')
core.requestGate(wf, 'budget', { planJobId: 'plan-x', estimate: { calls: 2 } }, tick())
eq(wf.status, 'awaiting_confirm', 'gate.awaiting')
eq(core.pendingGate(wf).kind, 'budget', 'gate.pending_budget')
eq(core.allowedActions(wf).join(','), 'confirm,pause,terminate', 'allowed.awaiting')
throwsCode(() => core.requestGate(wf, 'budget', {}, tick()), 'WF_STATUS_INVALID', 'gate.request_when_awaiting')
throwsCode(() => core.startStage(wf, 'plan', tick()), 'WF_STATUS_INVALID', 'gate.no_stage_while_awaiting')
ok(wf.gates.budget.payload.planJobId === 'plan-x' && wf.gates.review === undefined, 'gate.payload_stored')
replayMatches(wf, 'replay.awaiting_budget')

// 暂停 / 恢复（在等待确认时）
const beforePause = snap(wf)
core.pauseWorkflow(wf, tick())
eq(wf.status, 'paused', 'pause.from_awaiting')
eq(core.allowedActions(wf).join(','), 'resume,terminate', 'allowed.paused')
throwsCode(() => core.requestGate(wf, 'budget', {}, tick()), 'WF_STATUS_INVALID', 'pause.no_request')
throwsCode(() => core.confirmGate(wf, 'budget', {}, tick()), 'WF_STATUS_INVALID', 'pause.no_confirm')
core.resumeWorkflow(wf, tick())
eq(wf.status, 'awaiting_confirm', 'resume.back_to_awaiting')
eq(core.pendingGate(wf).kind, 'budget', 'resume.pending_preserved')
ok(JSON.stringify(snap(wf)) === JSON.stringify(beforePause), 'pause_resume_roundtrip')
replayMatches(wf, 'replay.after_pause_resume')

// 确认预算门 → 回到 running
core.confirmGate(wf, 'budget', { confirmedByUser: true }, tick())
eq(wf.status, 'running', 'gate.confirmed_running')
eq(core.pendingGate(wf), null, 'gate.none_pending')
throwsCode(() => core.confirmGate(wf, 'budget', {}, tick()), 'WF_STATUS_INVALID', 'gate.double_confirm')
ok(wf.gates.budget.status === 'confirmed' && wf.gates.budget.confirmedAt !== null, 'gate.budget_confirmed_meta')
eq(wf.gates.budget.confirmation.confirmedByUser, true, 'gate.confirmation_stored')
core.completeStage(wf, 'plan', { artifacts: { planJobId: 'plan-x', planStatus: 'reviewing' } }, tick())
eq(wf.currentStage, 'review', 'happy.advance_to_review')
replayMatches(wf, 'replay.after_plan')

// 阶段 4 review → 复核门
core.startStage(wf, 'review', tick())
core.requestGate(wf, 'review', { planJobId: 'plan-x' }, tick())
core.confirmGate(wf, 'review', { confirmedByUser: true, keep: true }, tick())
core.completeStage(wf, 'review', { artifacts: { planStatus: 'done' } }, tick())
eq(wf.currentStage, 'queue', 'happy.advance_to_queue')
replayMatches(wf, 'replay.after_review')

// 阶段 5 queue → 发布队列门
core.startStage(wf, 'queue', tick())
core.requestGate(wf, 'queue', { planJobId: 'plan-x', waitingFor: 'queue-confirm' }, tick())
eq(wf.status, 'awaiting_confirm', 'queue.awaiting')
core.confirmGate(wf, 'queue', { mode: 'specified', ids: ['7001001'], images: 1, maxPerItem: 1 }, tick())
core.completeStage(wf, 'queue', { artifacts: { queueBatchId: 'spb-1', queueShop: 'shop-default' } }, tick())
eq(wf.currentStage, 'queue', 'happy.last_stage_stays')
eq(core.stageState(wf, 'queue').status, 'done', 'happy.queue_done')
throwsCode(() => core.finishWorkflow({ ...wf, stages: wf.stages.map((st) => (st.id === 'queue' ? { ...st, status: 'running' } : st)) }, tick()), 'WF_STAGE_UNFINISHED', 'finish.unfinished')
core.finishWorkflow(wf, tick())
eq(wf.status, 'done', 'happy.finished')
eq(core.allowedActions(wf).join(','), '', 'allowed.done')
eq(wf.artifacts.queueBatchId, 'spb-1', 'happy.queue_batch')
eq(wf.artifacts.queueShop, 'shop-default', 'happy.queue_shop')
const types = wf.events.map((ev) => ev.type)
ok(types[0] === 'created' && types[types.length - 1] === 'completed', 'happy.event_ends', types.join(','))
for (const t of ['started', 'stage-start', 'stage-done', 'confirm-requested', 'confirmed', 'paused', 'resumed', 'completed']) {
  ok(types.includes(t), 'happy.event_has:' + t, types.join(','))
}
ok(wf.events.every((ev, i) => ev.seq === i + 1), 'happy.seq_dense_increasing')
ok(wf.events.every((ev, i) => i === 0 || ev.ts >= wf.events[i - 1].ts), 'happy.ts_monotonic')
replayMatches(wf, 'replay.happy_full')
ok(core.verifyReplay(wf).replayed.gates.budget === 'confirmed', 'replay.gates_budget_confirmed')
ok(core.verifyReplay(wf).replayed.gates.queue === 'confirmed', 'replay.gates_queue_confirmed')
eq(core.verifyReplay(wf).replayed.stages.filter((st) => st.status === 'done').length, 5, 'replay.stages_all_done')
throwsCode(() => core.terminateWorkflow(wf, 'x', tick()), 'WF_STATUS_INVALID', 'done.no_terminate')
throwsCode(() => core.pauseWorkflow(wf, tick()), 'WF_STATUS_INVALID', 'done.no_pause')
throwsCode(() => core.failStage(wf, 'queue', 'X', 'y', tick()), 'WF_STATUS_INVALID', 'done.no_fail')

/* ---------- 3. 暂停 / 恢复（运行中） ---------- */
let wf2 = core.createWorkflow({ id: 'wf-p', collectJobId: 'collect-b', category: '杯', now: tick() })
core.startWorkflow(wf2, tick())
core.startStage(wf2, 'ingest', tick())
core.pauseWorkflow(wf2, tick())
ok(core.stageState(wf2, 'ingest').status === 'running', 'pause.stage_kept_running')
throwsCode(() => core.startStage(wf2, 'ingest', tick()), 'WF_STATUS_INVALID', 'pause.no_start_stage')
throwsCode(() => core.completeStage(wf2, 'ingest', null, tick()), 'WF_STATUS_INVALID', 'pause.no_complete')
throwsCode(() => core.pauseWorkflow(wf2, tick()), 'WF_STATUS_INVALID', 'pause.twice')
core.resumeWorkflow(wf2, tick())
eq(wf2.status, 'running', 'resume.running')
core.completeStage(wf2, 'ingest', null, tick())
eq(wf2.currentStage, 'organize', 'resume.continue_stage')
replayMatches(wf2, 'replay.running_pause')

/* ---------- 4. 终止 ---------- */
let wf3 = core.createWorkflow({ id: 'wf-term-draft', collectJobId: 'c', category: 'k', now: tick() })
core.terminateWorkflow(wf3, '用户取消', tick())
eq(wf3.status, 'terminated', 'term.draft')
eq(wf3.note, '用户取消', 'term.reason')
throwsCode(() => core.terminateWorkflow(wf3, 'again', tick()), 'WF_STATUS_INVALID', 'term.twice')
throwsCode(() => core.startWorkflow(wf3, tick()), 'WF_STATUS_INVALID', 'term.no_start')
throwsCode(() => core.resumeWorkflow(wf3, tick()), 'WF_STATUS_INVALID', 'term.no_resume')
eq(core.allowedActions(wf3).join(','), '', 'allowed.terminated')
replayMatches(wf3, 'replay.terminated')

let wf4 = core.createWorkflow({ id: 'wf-term-run', collectJobId: 'c', category: 'k', now: tick() })
core.startWorkflow(wf4, tick())
core.startStage(wf4, 'ingest', tick())
core.requestGate(wf4, 'budget', {}, tick())
core.terminateWorkflow(wf4, '人工停链', tick())
eq(wf4.status, 'terminated', 'term.awaiting')
ok(core.stageState(wf4, 'ingest').status === 'running', 'term.keeps_stage')
throwsCode(() => core.confirmGate(wf4, 'budget', {}, tick()), 'WF_STATUS_INVALID', 'term.no_confirm')
replayMatches(wf4, 'replay.terminated_awaiting')

/* ---------- 5. 失败 ---------- */
let wf5 = core.createWorkflow({ id: 'wf-fail', collectJobId: 'c', category: 'k', now: tick() })
core.startWorkflow(wf5, tick())
core.startStage(wf5, 'ingest', tick())
core.failStage(wf5, 'ingest', 'COLLECT_NOT_FOUND', '采集任务不存在', tick())
eq(wf5.status, 'failed', 'fail.status')
eq(core.stageState(wf5, 'ingest').status, 'failed', 'fail.stage_failed')
ok(wf5.note.includes('COLLECT_NOT_FOUND'), 'fail.note')
throwsCode(() => core.pauseWorkflow(wf5, tick()), 'WF_STATUS_INVALID', 'fail.no_pause')
throwsCode(() => core.resumeWorkflow(wf5, tick()), 'WF_STATUS_INVALID', 'fail.no_resume')
eq(core.allowedActions(wf5).join(','), 'terminate', 'allowed.failed')
replayMatches(wf5, 'replay.failed')

/* ---------- 6. 回放健壮性 ---------- */
const tampered = JSON.parse(JSON.stringify(wf))
tampered.stages[0].status = 'pending'
const bad = core.verifyReplay(tampered)
ok(!bad.ok && bad.mismatches.some((m) => m.startsWith('stage:ingest')), 'replay.detects_tamper', JSON.stringify(bad.mismatches))
const tampered2 = JSON.parse(JSON.stringify(wf))
tampered2.status = 'paused'
ok(!core.verifyReplay(tampered2).ok, 'replay.detects_status_tamper')
throwsCode(() => core.replayEvents([{ seq: 1, ts: 1, type: 'created', stage: 'ingest', message: '' }, { seq: 1, ts: 1, type: 'started', stage: 'ingest', message: '' }]), 'WF_EVENT_ORDER', 'replay.order_enforced')
throwsCode(() => core.replayEvents([{ seq: 1, ts: 1, type: 'created', stage: 'ingest', message: '' }, { seq: 2, ts: 1, type: 'mystery', stage: 'ingest', message: '' }]), 'WF_EVENT_UNKNOWN', 'replay.unknown_event')
throwsCode(() => core.replayEvents([{ seq: 1, ts: 1, type: 'stage-start', stage: 'nope', message: '' }]), 'WF_STAGE_UNKNOWN', 'replay.unknown_stage')
throwsCode(() => core.replayEvents([{ seq: 1, ts: 1, type: 'confirm-requested', stage: 'plan', message: '', data: { kind: 'bad' } }]), 'WF_GATE_UNKNOWN', 'replay.unknown_gate')
throwsCode(() => core.replayEvents('nope'), 'WF_EVENTS_INVALID', 'replay.invalid_input')
eq(core.replayEvents([...wf.events].reverse()).status, 'done', 'replay.sorts_by_seq')
eq(core.replayEvents([]).status, 'draft', 'replay.empty_is_draft')
const err = core.errorInfo(Object.assign(new Error('x'), { code: 'BAD_CODE' }))
eq(err.code, 'WF_ERROR', 'error_info.fallback_code')
eq(core.errorInfo(Object.assign(new Error('y'), { code: 'WF_TEST' })).code, 'WF_TEST', 'error_info.keeps_code')

/* ---------- 7. 阶段标签顺序与克隆隔离 ---------- */
ok(wf.stages.map((st) => st.id).join(',') === core.STAGES.join(','), 'stages.order_matches')
const payloadRef = { deep: { n: 1 } }
let wf6 = core.createWorkflow({ id: 'wf-c', collectJobId: 'c', category: 'k', now: tick() })
core.startWorkflow(wf6, tick())
core.startStage(wf6, 'ingest', tick())
core.requestGate(wf6, 'queue', payloadRef, tick())
payloadRef.deep.n = 2
eq(wf6.gates.queue.payload.deep.n, 1, 'gate.payload_cloned')

const result = { ok: failedNames.length === 0, checks, failed: failedNames.length, failedNames }
console.log(JSON.stringify(result))
process.exit(failedNames.length === 0 ? 0 : 1)
