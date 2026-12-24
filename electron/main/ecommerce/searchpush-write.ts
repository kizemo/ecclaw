/**
 * E7：千牛搜推写护栏门（主进程）。
 *
 * 写能力（searchpush.publish.submit / searchpush.publish.retry / searchpush.material.remove）
 * 执行前必须经过这里：
 *   1) 消费一次性票据（searchpush-ticket.ts）并落 page 事件（phase=ticket）；
 *   2) 主机白名单校验（千牛域，或 fixture:true + 127.0.0.1/localhost），失败落 page 事件并拒绝；
 *   3) 经 write-guard.runWithWriteApproval 执行（ui 源直接执行并发 approval executed 事件；
 *      其他来源按写护栏模式走），结束后落 page 事件（phase=result）。
 * 任何一步失败都 fail-closed，不触达页面。
 */
import path from 'node:path'
import { pushHostEvent } from '../host-events'
import { runWithWriteApproval } from '../write-guard'
import { setSearchpushWriteGate, type RunnerResult } from '../platform-actions'
import { defaultEcommerceStateDir } from './creative-runner'
import {
  consumeTicket,
  issueTicket,
  opForCapability,
  type SearchpushTicketOp
} from './searchpush-ticket'

export interface SearchpushTicketIssueResult {
  ok: boolean
  code?: string
  message?: string
  ticket?: { id: string; op: string; shop: string; issuedAt: number; expiresAt: number }
}

/** 票据目录：state/ecommerce/searchpush（与 E6e 面板同目录） */
export function searchpushTicketDir(): string {
  return path.join(defaultEcommerceStateDir(), 'searchpush')
}

/** IPC 入口：签发一张写操作票据 */
export function searchpushIssueTicket(input: unknown): SearchpushTicketIssueResult {
  const dir = searchpushTicketDir()
  const rec = input && typeof input === 'object' ? (input as Record<string, unknown>) : {}
  const res = issueTicket(dir, rec)
  if (!res.ok || !res.ticket) return { ok: false, code: res.code, message: res.message }
  const t = res.ticket
  return {
    ok: true,
    ticket: { id: t.id, op: t.op, shop: t.shop, issuedAt: t.issuedAt, expiresAt: t.expiresAt }
  }
}

function hostAllowedForWrite(url: string, payload: unknown): boolean {
  let host = ''
  try {
    host = new URL(String(url || '')).hostname.toLowerCase()
  } catch {
    return false
  }
  if (!host) return false
  if (host === 'myseller.taobao.com' || host.endsWith('.myseller.taobao.com') || host === 'market.m.taobao.com') {
    return true
  }
  const p = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {}
  const fixture = p.fixture === true || p.fixture === 'true' || p.fixture === 1 || p.fixture === '1'
  if (fixture && (host === '127.0.0.1' || host === 'localhost')) return true
  return false
}

function ticketPrefixOf(payload: unknown): string {
  const p = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {}
  const id = typeof p.ticketId === 'string' ? p.ticketId.trim() : ''
  return id ? id.slice(0, 12) : ''
}

function valueOutcome(out: unknown): { ok: boolean; code: string } {
  if (out && typeof out === 'object' && (out as Record<string, unknown>).ok === false) {
    const rec = out as Record<string, unknown>
    return { ok: false, code: typeof rec.code === 'string' ? rec.code : 'SP_WRITE_FAILED' }
  }
  return { ok: true, code: '' }
}

/** 安装写护栏门（index.ts 在 initHostEventLog() 之后调用一次） */
export function installSearchpushWriteGate(): void {
  setSearchpushWriteGate(async (input): Promise<RunnerResult> => {
    const { capability, payload, source, url, run } = input
    const op = opForCapability(capability)
    const dir = searchpushTicketDir()
    const p = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {}
    const ticketId = typeof p.ticketId === 'string' ? p.ticketId : ''
    const prefix = ticketPrefixOf(payload)
    const consumed = op
      ? consumeTicket(dir, ticketId, op)
      : { ok: false, code: 'SP_TICKET_OP_INVALID', message: `未知写能力：${capability}` }

    pushHostEvent({
      kind: 'page',
      packageId: 'searchpush',
      pageId: capability,
      value: {
        phase: 'ticket',
        op: op ?? '',
        ticketPrefix: prefix,
        ok: consumed.ok,
        code: consumed.ok ? '' : consumed.code
      }
    })
    if (!consumed.ok) {
      const code = consumed.code ?? 'SP_TICKET_REQUIRED'
      throw new Error(`${code}: ${consumed.message ?? '票据校验失败'}`)
    }

    if (!hostAllowedForWrite(url, payload)) {
      pushHostEvent({
        kind: 'page',
        packageId: 'searchpush',
        pageId: capability,
        value: { phase: 'host', op: op ?? '', ticketPrefix: prefix, ok: false, code: 'SP_HOST_REJECTED' }
      })
      throw new Error('SP_HOST_REJECTED: 当前站点不在搜推写操作白名单内')
    }

    const result = await runWithWriteApproval<RunnerResult>(
      capability,
      { url, text: `searchpush ${capability}` },
      source,
      async () => {
        try {
          const out = await run()
          const verdict = valueOutcome(out.value)
          pushHostEvent({
            kind: 'page',
            packageId: 'searchpush',
            pageId: capability,
            value: { phase: 'result', op: op ?? '', ticketPrefix: prefix, ok: verdict.ok, code: verdict.code }
          })
          return out
        } catch (err) {
          pushHostEvent({
            kind: 'page',
            packageId: 'searchpush',
            pageId: capability,
            value: {
              phase: 'result',
              op: op ?? '',
              ticketPrefix: prefix,
              ok: false,
              code: 'SP_WRITE_FAILED',
              error: String((err as Error)?.message ?? err).slice(0, 200)
            }
          })
          throw err
        }
      }
    )
    return result
  })
}

/** 供测试/诊断使用：当前写能力对应的票据操作类型 */
export function ticketOpForCapability(capability: string): SearchpushTicketOp | null {
  return opForCapability(capability)
}
