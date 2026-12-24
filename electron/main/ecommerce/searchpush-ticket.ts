/**
 * E7：千牛搜推写操作票据（纯 Node，不 import electron）。
 *
 * 口径：
 * - 只有三类写操作需要票据：publish / prune-delete / retry；
 * - 票据落 state/ecommerce/searchpush/tickets.json（临时文件 + rename 原子写）；
 * - 单次使用：消费即写 usedAt；过期 / 已用 / 操作不匹配全部 fail-closed；
 * - 票据 id = spt-<32hex>；shop 缺省 shop-default；TTL 缺省 10 分钟，夹取 5–30 分钟。
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

export const SEARCHPUSH_TICKET_OPS = ['publish', 'prune-delete', 'retry'] as const
export type SearchpushTicketOp = (typeof SEARCHPUSH_TICKET_OPS)[number]

/** 写能力 → 票据操作类型（runtime 与写护栏门共用） */
export const SEARCHPUSH_WRITE_CAPABILITIES: Record<string, SearchpushTicketOp> = {
  'searchpush.publish.submit': 'publish',
  'searchpush.publish.retry': 'retry',
  'searchpush.material.remove': 'prune-delete'
}

export interface SearchpushTicket {
  id: string
  op: SearchpushTicketOp
  shop: string
  issuedAt: number
  expiresAt: number
  usedAt?: number
}

export interface SearchpushTicketResult {
  ok: boolean
  code?: string
  message?: string
  ticket?: SearchpushTicket
}

const DEFAULT_TTL_MS = 10 * 60_000
const MIN_TTL_MS = 5 * 60_000
const MAX_TTL_MS = 30 * 60_000
const MAX_TICKETS = 200
const KEEP_USED_MS = 30 * 60_000
const SHOP_RE = /^[A-Za-z0-9_-]{1,40}$/

export function isSearchpushWriteCapability(capability: string): boolean {
  return Object.prototype.hasOwnProperty.call(SEARCHPUSH_WRITE_CAPABILITIES, String(capability))
}

export function opForCapability(capability: string): SearchpushTicketOp | null {
  return SEARCHPUSH_WRITE_CAPABILITIES[String(capability)] ?? null
}

export function searchpushTicketsFile(dir: string): string {
  return path.join(dir, 'tickets.json')
}

function isOp(value: unknown): value is SearchpushTicketOp {
  return typeof value === 'string' && (SEARCHPUSH_TICKET_OPS as readonly string[]).includes(value)
}

export function loadTickets(dir: string): SearchpushTicket[] {
  try {
    const raw = fs.readFileSync(searchpushTicketsFile(dir), 'utf8')
    const parsed = JSON.parse(raw)
    const list = parsed && Array.isArray(parsed.tickets) ? parsed.tickets : parsed
    if (!Array.isArray(list)) return []
    return list.filter((t): t is SearchpushTicket => {
      if (!t || typeof t !== 'object') return false
      const r = t as Record<string, unknown>
      return (
        typeof r.id === 'string' &&
        r.id.length >= 8 &&
        isOp(r.op) &&
        typeof r.shop === 'string' &&
        typeof r.issuedAt === 'number' &&
        typeof r.expiresAt === 'number'
      )
    })
  } catch {
    return []
  }
}

function saveTickets(dir: string, list: SearchpushTicket[]): void {
  fs.mkdirSync(dir, { recursive: true })
  const file = searchpushTicketsFile(dir)
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`
  const sorted = [...list].sort((a, b) => a.issuedAt - b.issuedAt)
  const kept = sorted.slice(-MAX_TICKETS)
  fs.writeFileSync(tmp, JSON.stringify({ version: 1, tickets: kept }, null, 2), 'utf8')
  fs.renameSync(tmp, file)
}

function pruneTickets(list: SearchpushTicket[], now: number): SearchpushTicket[] {
  return list.filter((t) => {
    if (t.usedAt) return now - t.usedAt < KEEP_USED_MS
    return t.expiresAt > now
  })
}

/** 签发一张写操作票据 */
export function issueTicket(dir: string, input: Record<string, unknown>, now = Date.now()): SearchpushTicketResult {
  const op = input?.op
  if (!isOp(op)) {
    return { ok: false, code: 'SP_TICKET_OP_INVALID', message: `票据操作类型非法：${String(op)}（允许 publish / prune-delete / retry）` }
  }
  const shop = input?.shop === undefined || input?.shop === '' ? 'shop-default' : String(input.shop)
  if (!SHOP_RE.test(shop)) {
    return { ok: false, code: 'SP_TICKET_SHOP_INVALID', message: '店铺标识不合法（只允许 1–40 位字母数字下划线连字符）' }
  }
  const rawTtl = Number(input?.ttlMs)
  const ttlMs = Number.isFinite(rawTtl) && rawTtl > 0 ? Math.min(MAX_TTL_MS, Math.max(MIN_TTL_MS, Math.floor(rawTtl))) : DEFAULT_TTL_MS
  const list = pruneTickets(loadTickets(dir), now)
  const ticket: SearchpushTicket = {
    id: `spt-${crypto.randomBytes(16).toString('hex')}`,
    op,
    shop,
    issuedAt: now,
    expiresAt: now + ttlMs
  }
  saveTickets(dir, [...list, ticket])
  return { ok: true, ticket }
}

/** 消费一张票据（单次使用；任何不满足都 fail-closed） */
export function consumeTicket(dir: string, ticketId: string, op: SearchpushTicketOp, now = Date.now()): SearchpushTicketResult {
  if (typeof ticketId !== 'string' || ticketId.trim().length < 8) {
    return { ok: false, code: 'SP_TICKET_REQUIRED', message: '写操作必须携带有效票据（ticketId）' }
  }
  const id = ticketId.trim()
  const all = loadTickets(dir)
  const found = all.find((t) => t.id === id)
  if (!found) {
    return { ok: false, code: 'SP_TICKET_INVALID', message: '票据不存在（可能签发目录不同或票据已清理）' }
  }
  if (found.usedAt) {
    return { ok: false, code: 'SP_TICKET_USED', message: '票据已被使用（单次有效）' }
  }
  if (!(found.expiresAt > now)) {
    return { ok: false, code: 'SP_TICKET_EXPIRED', message: '票据已过期' }
  }
  if (found.op !== op) {
    return { ok: false, code: 'SP_TICKET_OP_MISMATCH', message: `票据操作类型不匹配：票据=${found.op}，本次=${op}` }
  }
  const next = all.map((t) => (t.id === id ? { ...t, usedAt: now } : t))
  saveTickets(dir, next)
  return { ok: true, ticket: { ...found, usedAt: now } }
}
