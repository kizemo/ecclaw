import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'

/**
 * E4：链接企划流水线的提示词加载器。
 *
 * 只允许白名单内的 E1 落盘提示词（resources/ecommerce/prompts/*.txt）。
 * 提示词原文是源抽取的逐字文本，作为 system 消息原样传入，不修改 E1 文件；
 * 业务数据放 user 消息（JSON），避免把动态槽位当模板改写。
 */

export const LINK_PROMPT_IDS = [
  'linkmatrix-keyword-root',
  'linkmatrix-demand-classify',
  'linkmatrix-selling-brief'
] as const

export type LinkPromptId = (typeof LINK_PROMPT_IDS)[number]

/** E5：创作工作流可用提示词（全部为 E1 落盘提示词中除链接企划外的 25 条） */
export const CREATIVE_PROMPT_IDS = [
  'image-main-role', 'image-main-rules', 'image-main-marketing-rules', 'image-subject-replacement-rule',
  'image-shared-subject-context', 'image-subject-orchestration', 'image-business-knowledge-boundary',
  'image-detail-role', 'image-detail-default-rules', 'image-detail-screen-rules', 'image-detail-subject-gate',
  'image-detail-model-rule', 'image-detail-output-spec', 'image-main-options-brief', 'image-detail-options-brief',
  'image-fact-identification', 'image-style-refresh-qc', 'image-reference-detail-batch',
  'image-reference-detail-visual-only', 'image-sku-template-batch', 'image-sku-subject-replace',
  'image-translation-edit', 'image-reference-page-analysis', 'searchpush-video-script-system',
  'ecommerce-video-director'
] as const

export type CreativePromptId = (typeof CREATIVE_PROMPT_IDS)[number]

export function isCreativePromptId(id: string): id is CreativePromptId {
  return (CREATIVE_PROMPT_IDS as readonly string[]).includes(id)
}

export interface PromptMessage {
  role: 'system' | 'user'
  content: string
}

interface PromptIndexEntry {
  id?: unknown
  target_file?: unknown
  sha256?: unknown
}

export class PromptError extends Error {
  code: string
  constructor(code: string, message: string) {
    super(message)
    this.name = 'PromptError'
    this.code = code
  }
}

const SAFE_ID = /^[a-z0-9][a-z0-9-]{0,63}$/

export function isLinkPromptId(id: string): id is LinkPromptId {
  return (LINK_PROMPT_IDS as readonly string[]).includes(id)
}

/** 兼容传 resources/ecommerce 或 resources/ecommerce/prompts 两种入口 */
export function resolvePromptsDir(dir: string): string {
  const resolved = path.resolve(dir)
  if (path.basename(resolved) === 'prompts') return resolved
  if (fs.existsSync(path.join(resolved, 'index.json'))) return resolved
  return path.join(resolved, 'prompts')
}

function readPromptIndex(promptsDir: string): PromptIndexEntry[] {
  const indexPath = path.join(promptsDir, 'index.json')
  let parsed: { prompts?: unknown }
  try {
    parsed = JSON.parse(fs.readFileSync(indexPath, 'utf8')) as { prompts?: unknown }
  } catch {
    throw new PromptError('PROMPT_INDEX_INVALID', '提示词索引不可读')
  }
  return Array.isArray(parsed.prompts) ? (parsed.prompts as PromptIndexEntry[]) : []
}

function loadWhitelistedPrompt(dir: string, id: string): string {
  if (!SAFE_ID.test(id)) {
    throw new PromptError('PROMPT_NOT_ALLOWED', `不在白名单内的提示词：${id}`)
  }
  const promptsDir = resolvePromptsDir(dir)
  const entries = readPromptIndex(promptsDir)
  const entry = entries.find((item) => item && item.id === id)
  if (!entry || typeof entry.target_file !== 'string' || !entry.target_file) {
    throw new PromptError('PROMPT_NOT_FOUND', `提示词索引缺少 ${id}`)
  }
  const target = path.resolve(promptsDir, entry.target_file)
  const rel = path.relative(promptsDir, target)
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new PromptError('PROMPT_PATH_INVALID', `提示词路径越界：${id}`)
  }
  let buf: Buffer
  try {
    buf = fs.readFileSync(target)
  } catch {
    throw new PromptError('PROMPT_NOT_FOUND', `提示词文件不存在：${id}`)
  }
  if (typeof entry.sha256 === 'string' && /^[a-f0-9]{64}$/i.test(entry.sha256)) {
    const actual = createHash('sha256').update(buf).digest('hex')
    if (actual !== entry.sha256.toLowerCase()) {
      throw new PromptError('PROMPT_INTEGRITY_FAILED', `提示词内容校验失败：${id}`)
    }
  }
  const text = buf.toString('utf8').replace(/^\uFEFF/, '').trim()
  if (!text) throw new PromptError('PROMPT_EMPTY', `提示词内容为空：${id}`)
  return text
}

/** 读取链接企划白名单提示词（E4） */
export function loadLinkPrompt(dir: string, id: string): string {
  if (!isLinkPromptId(id)) {
    throw new PromptError('PROMPT_NOT_ALLOWED', `不在白名单内的提示词：${id}`)
  }
  return loadWhitelistedPrompt(dir, id)
}

/** 读取创作工作流白名单提示词（E5） */
export function loadCreativePrompt(dir: string, id: string): string {
  if (!isCreativePromptId(id)) {
    throw new PromptError('PROMPT_NOT_ALLOWED', `不在白名单内的提示词：${id}`)
  }
  return loadWhitelistedPrompt(dir, id)
}

/** 组装 [system 提示词原文, user JSON 入参] 两条消息 */
export function buildMessages(dir: string, promptId: string, input: unknown): PromptMessage[] {
  const system = loadLinkPrompt(dir, promptId)
  return [
    { role: 'system', content: system },
    { role: 'user', content: JSON.stringify(input === undefined ? null : input) }
  ]
}

export function buildCreativeMessages(dir: string, promptId: string, input: unknown): PromptMessage[] {
  const system = loadCreativePrompt(dir, promptId)
  return [
    { role: 'system', content: system },
    { role: 'user', content: JSON.stringify(input === undefined ? null : input) }
  ]
}
