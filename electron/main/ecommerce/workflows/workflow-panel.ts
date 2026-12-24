/**
 * E10：电商联动工作流 · 面板 IPC 落地层。
 *
 * 统一返回 { ok, code?, message?, ... }，不抛异常穿过 IPC；所有读写都在本机状态目录。
 * 不额外暴露「跳过确认门」的入口：确认必须显式走 workflowConfirm。
 */

import * as core from './workflow-core'
import type { Workflow } from './workflow-core'
import type { EcommerceWorkflowOutcome, EcommerceWorkflowSummary } from '../../../shared/types'
import {
  advanceWorkflow,
  createWorkflow as createRunner,
  defaultWorkflowsDir,
  listWorkflows,
  loadWorkflow,
  readWorkflowEvents,
  runWorkflow,
  saveWorkflow,
  type CreateWorkflowInput
} from './workflow-runner'

function errorOutcome(err: unknown): EcommerceWorkflowOutcome {
  const info = core.errorInfo(err)
  return { ok: false, code: info.code, message: info.message }
}

function wfJson(wf: Workflow): Record<string, any> {
  return wf as unknown as Record<string, any>
}

function okOutcome(wf: Workflow, extra: Partial<EcommerceWorkflowOutcome> = {}): EcommerceWorkflowOutcome {
  if (wf.status === 'failed') {
    return {
      ok: false,
      code: 'WF_FAILED',
      message: wf.note || '工作流失败',
      workflow: wfJson(wf),
      ...extra
    }
  }
  return { ok: true, workflow: wfJson(wf), ...extra }
}

function summaryOf(wf: Workflow): EcommerceWorkflowSummary {
  const stageDef = wf.stages.find((st) => st.id === wf.currentStage)
  return {
    id: wf.id,
    name: wf.name,
    status: wf.status,
    statusLabel: core.STATUS_LABELS[wf.status] || wf.status,
    currentStage: wf.currentStage,
    currentStageLabel: stageDef ? stageDef.label : core.STAGE_LABELS[wf.currentStage] || wf.currentStage,
    collectJobId: wf.input.collectJobId,
    category: wf.input.category,
    keywordsCount: wf.artifacts.keywordsCount,
    planJobId: wf.artifacts.planJobId,
    planStatus: wf.artifacts.planStatus,
    queueBatchId: wf.artifacts.queueBatchId,
    queueShop: wf.artifacts.queueShop,
    createdAt: wf.createdAt,
    updatedAt: wf.updatedAt,
    eventCount: wf.events.length
  }
}

export function workflowMeta(): EcommerceWorkflowOutcome {
  try {
    return {
      ok: true,
      meta: {
        stages: core.STAGES.map((id) => ({ id, label: core.STAGE_LABELS[id] })),
        statuses: core.STATUSES.map((id) => ({ id, label: core.STATUS_LABELS[id] })),
        gates: core.GATES.map((id) => ({ id, label: core.GATE_LABELS[id] })),
        workflowsDir: defaultWorkflowsDir()
      }
    }
  } catch (err) {
    return errorOutcome(err)
  }
}

export function workflowList(): EcommerceWorkflowOutcome {
  try {
    return {
      ok: true,
      workflows: listWorkflows().map(summaryOf),
      workflowsDir: defaultWorkflowsDir()
    }
  } catch (err) {
    return errorOutcome(err)
  }
}

export function workflowRead(id: string): EcommerceWorkflowOutcome {
  try {
    const wf = loadWorkflow(String(id ?? ''))
    const fileEvents = readWorkflowEvents(String(id ?? ''))
    const events = fileEvents.length ? fileEvents : wf.events
    return {
      ok: true,
      workflow: wfJson(wf),
      events: events as unknown as Array<Record<string, any>>,
      allowed: core.allowedActions(wf),
      pendingGate: core.pendingGate(wf) as unknown as Record<string, any> | null
    }
  } catch (err) {
    return errorOutcome(err)
  }
}

export function workflowReplay(id: string): EcommerceWorkflowOutcome {
  try {
    const wf = loadWorkflow(String(id ?? ''))
    const fileEvents = readWorkflowEvents(String(id ?? ''))
    const events = fileEvents.length ? fileEvents : wf.events
    const verify = core.verifyReplay(wf)
    const fromFile = core.replayEvents(events)
    const mismatches = verify.mismatches.slice()
    if (fromFile.status !== wf.status) {
      mismatches.push(`file:status 回放=${fromFile.status} 实际=${wf.status}`)
    }
    if (fromFile.currentStage !== wf.currentStage) {
      mismatches.push(`file:currentStage 回放=${fromFile.currentStage} 实际=${wf.currentStage}`)
    }
    return {
      ok: true,
      workflow: wfJson(wf),
      verify: {
        ok: mismatches.length === 0,
        mismatches,
        eventsCount: events.length,
        lastSeq: fromFile.lastSeq,
        replayed: verify.replayed
      }
    }
  } catch (err) {
    return errorOutcome(err)
  }
}

export function workflowCreate(input: CreateWorkflowInput): EcommerceWorkflowOutcome {
  try {
    const wf = createRunner(input && typeof input === 'object' ? input : {})
    return { ok: true, workflow: wfJson(wf) }
  } catch (err) {
    return errorOutcome(err)
  }
}

export async function workflowRun(id: string): Promise<EcommerceWorkflowOutcome> {
  try {
    const wf = loadWorkflow(String(id ?? ''))
    await runWorkflow(wf)
    return okOutcome(wf, { stopped: wf.status })
  } catch (err) {
    return errorOutcome(err)
  }
}

export async function workflowAdvance(id: string): Promise<EcommerceWorkflowOutcome> {
  try {
    const wf = loadWorkflow(String(id ?? ''))
    await advanceWorkflow(wf)
    return okOutcome(wf, { stopped: wf.status })
  } catch (err) {
    return errorOutcome(err)
  }
}

export function workflowPause(id: string): EcommerceWorkflowOutcome {
  try {
    const wf = loadWorkflow(String(id ?? ''))
    core.pauseWorkflow(wf, Date.now())
    saveWorkflow(wf)
    return okOutcome(wf, { stopped: wf.status })
  } catch (err) {
    return errorOutcome(err)
  }
}

export async function workflowResume(id: string): Promise<EcommerceWorkflowOutcome> {
  try {
    const wf = loadWorkflow(String(id ?? ''))
    core.resumeWorkflow(wf, Date.now())
    saveWorkflow(wf)
    if (wf.status === 'running') await runWorkflow(wf)
    return okOutcome(wf, { stopped: wf.status })
  } catch (err) {
    return errorOutcome(err)
  }
}

export function workflowTerminate(id: string, reason?: string): EcommerceWorkflowOutcome {
  try {
    const wf = loadWorkflow(String(id ?? ''))
    const why = typeof reason === 'string' && reason.trim() ? reason.trim() : '用户终止'
    core.terminateWorkflow(wf, why, Date.now())
    saveWorkflow(wf)
    return okOutcome(wf, { stopped: wf.status })
  } catch (err) {
    return errorOutcome(err)
  }
}

export async function workflowConfirm(
  id: string,
  kind: string,
  confirmation: Record<string, unknown>
): Promise<EcommerceWorkflowOutcome> {
  try {
    const wf = loadWorkflow(String(id ?? ''))
    const conf =
      confirmation && typeof confirmation === 'object' && !Array.isArray(confirmation)
        ? (confirmation as Record<string, unknown>)
        : {}
    core.confirmGate(wf, String(kind ?? ''), conf, Date.now())
    saveWorkflow(wf)
    await runWorkflow(wf)
    return okOutcome(wf, { stopped: wf.status })
  } catch (err) {
    return errorOutcome(err)
  }
}
