import fs from 'node:fs'
import path from 'node:path'
import { app } from 'electron'
import { paths } from '../paths'
import {
  buildMessages,
  resolvePromptsDir,
  type LinkPromptId,
  type PromptMessage
} from './prompts'

/**
 * E4：链接企划流水线的模型调用适配。
 *
 * - 配置只读 openclaw.json（models.providers + agents.defaults.model.primary），
 *   不写配置、不保存 apiKey，错误信息里绝不回传 apiKey；
 * - OpenAI 兼容端点 POST {baseUrl}/chat/completions；anthropic-messages 端点 POST {baseUrl}/v1/messages；
 * - 构造 transport 时不联网，每次调用才读配置；
 * - unifiedTextJson 提供「统一输出合法 JSON + 重试 + 告警」包装（core 内也有同语义重试，二者都可用）。
 */

export interface ModelConfig {
  providerId: string
  model: string
  baseUrl: string
  apiKey: string
  api: 'openai-completions' | 'anthropic-messages'
}

export class ModelError extends Error {
  code: string
  constructor(code: string, message: string) {
    super(message)
    this.name = 'ModelError'
    this.code = code
  }
}

export interface ChatCallRequest {
  promptId: LinkPromptId | string
  input: unknown
  attempt?: number
}

export interface ChatTransport {
  callModel: (request: ChatCallRequest) => Promise<string>
}

export interface ChatTransportOptions {
  ecommerceDir?: string
  promptsDir?: string
  configPath?: string
  fetchImpl?: typeof fetch
  timeoutMs?: number
  temperature?: number
}

/** resources/ecommerce 根目录（可用 ECCLAW_ECOMMERCE_DIR 覆盖，便于验证与隔离） */
export function ecommerceResourcesDir(): string {
  return process.env.ECCLAW_ECOMMERCE_DIR || path.join(app.getAppPath(), 'resources', 'ecommerce')
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
}

/** openclaw 配置允许 JSONC 注释：先按 JSON 解析，失败再去注释与尾逗号 */
function parseConfigText(raw: string): Record<string, unknown> {
  const trimmed = raw.trim()
  if (!trimmed) return {}
  try {
    return JSON.parse(trimmed) as Record<string, unknown>
  } catch {
    const stripped = trimmed
      .replace(/^\s*\/\/.*$/gm, '')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/,(\s*[}\]])/g, '$1')
    return JSON.parse(stripped) as Record<string, unknown>
  }
}

export function readModelConfig(configPath?: string): ModelConfig {
  const file = configPath || paths.openclawConfigFile()
  let rawText: string
  try {
    rawText = fs.readFileSync(file, 'utf8')
  } catch {
    throw new ModelError('MODEL_CONFIG_MISSING', '未找到模型配置（openclaw.json）')
  }
  let config: Record<string, unknown>
  try {
    config = parseConfigText(rawText)
  } catch {
    throw new ModelError('MODEL_CONFIG_INVALID', '模型配置无法解析')
  }
  const agents = asRecord(config.agents)
  const defaults = asRecord(agents.defaults)
  const modelNode = asRecord(defaults.model)
  const primary = modelNode.primary
  if (typeof primary !== 'string' || !primary.trim()) {
    throw new ModelError('MODEL_CONFIG_NOT_CONFIGURED', '未配置默认模型（agents.defaults.model.primary）')
  }
  const trimmedPrimary = primary.trim()
  const slash = trimmedPrimary.indexOf('/')
  if (slash <= 0 || slash === trimmedPrimary.length - 1) {
    throw new ModelError('MODEL_CONFIG_INVALID', '默认模型格式应为 provider/model')
  }
  const providerId = trimmedPrimary.slice(0, slash)
  const model = trimmedPrimary.slice(slash + 1)
  const providers = asRecord(asRecord(config.models).providers)
  const entry = asRecord(providers[providerId])
  if (Object.keys(entry).length === 0) {
    throw new ModelError('MODEL_CONFIG_NOT_CONFIGURED', `默认模型引用的 provider 不存在：${providerId}`)
  }
  const baseUrl = entry.baseUrl
  if (typeof baseUrl !== 'string' || !/^https?:\/\//i.test(baseUrl)) {
    throw new ModelError('PROVIDER_INVALID', `provider ${providerId} 的 baseUrl 无效`)
  }
  const apiKey = entry.apiKey
  if (typeof apiKey !== 'string' || !apiKey) {
    throw new ModelError('PROVIDER_INVALID', `provider ${providerId} 缺少 apiKey`)
  }
  const apiRaw = entry.api
  if (apiRaw !== undefined && apiRaw !== 'openai-completions' && apiRaw !== 'anthropic-messages') {
    throw new ModelError('PROVIDER_INVALID', `provider ${providerId} 的 api 类型不受支持`)
  }
  const api: ModelConfig['api'] = apiRaw === 'anthropic-messages' ? 'anthropic-messages' : 'openai-completions'
  return { providerId, model, baseUrl, apiKey, api }
}

function textFromOpenAiPayload(data: unknown): string {
  const choices = asRecord(data).choices
  if (!Array.isArray(choices) || choices.length === 0) return ''
  const message = asRecord(asRecord(choices[0]).message)
  const content = message.content
  if (typeof content === 'string') return content
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        const item = asRecord(part)
        return typeof item.text === 'string' ? item.text : ''
      })
      .filter(Boolean)
      .join('')
  }
  return ''
}

function textFromAnthropicPayload(data: unknown): string {
  const content = asRecord(data).content
  if (typeof content === 'string') return content
  if (!Array.isArray(content)) return ''
  return content
    .map((part) => {
      const item = asRecord(part)
      return typeof item.text === 'string' ? item.text : ''
    })
    .filter(Boolean)
    .join('')
}

async function postJson(
  fetchImpl: typeof fetch,
  url: string,
  headers: Record<string, string>,
  body: unknown,
  signal: AbortSignal
): Promise<unknown> {
  let res: Response
  try {
    res = await fetchImpl(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal
    })
  } catch (err) {
    const name = err instanceof Error ? err.name : ''
    if (name === 'AbortError') throw new ModelError('MODEL_TIMEOUT', '模型请求超时')
    throw new ModelError('MODEL_REQUEST_FAILED', '模型请求失败（网络或传输错误）')
  }
  if (!res.ok) {
    throw new ModelError('MODEL_HTTP_ERROR', `模型接口返回 HTTP ${res.status}`)
  }
  try {
    return await res.json()
  } catch {
    throw new ModelError('MODEL_RESPONSE_INVALID', '模型响应不是合法 JSON')
  }
}

export function createChatTransport(options: ChatTransportOptions = {}): ChatTransport {
  const ecommerceDir = options.ecommerceDir ?? ecommerceResourcesDir()
  const promptsDir = options.promptsDir ?? resolvePromptsDir(ecommerceDir)
  const timeoutMs = typeof options.timeoutMs === 'number' && options.timeoutMs > 0 ? options.timeoutMs : 60000
  const temperature = typeof options.temperature === 'number' ? options.temperature : 0.2
  return {
    async callModel(request: ChatCallRequest): Promise<string> {
      const config = readModelConfig(options.configPath)
      const messages = buildMessages(promptsDir, request.promptId, request.input)
      const fetchImpl = options.fetchImpl ?? fetch
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), timeoutMs)
      try {
        if (config.api === 'anthropic-messages') {
          const system = messages.find((m) => m.role === 'system')
          const userMessages = messages.filter((m) => m.role === 'user')
          const data = await postJson(
            fetchImpl,
            `${config.baseUrl.replace(/\/+$/, '')}/v1/messages`,
            { 'x-api-key': config.apiKey, 'anthropic-version': '2023-06-01' },
            {
              model: config.model,
              max_tokens: 4096,
              temperature,
              system: system ? system.content : '',
              messages: userMessages.map((m: PromptMessage) => ({ role: 'user', content: m.content }))
            },
            controller.signal
          )
          const content = textFromAnthropicPayload(data)
          if (!content.trim()) throw new ModelError('MODEL_EMPTY_RESPONSE', '模型返回空内容')
          return content
        }
        const data = await postJson(
          fetchImpl,
          `${config.baseUrl.replace(/\/+$/, '')}/chat/completions`,
          { authorization: `Bearer ${config.apiKey}` },
          { model: config.model, messages, temperature, stream: false },
          controller.signal
        )
        const content = textFromOpenAiPayload(data)
        if (!content.trim()) throw new ModelError('MODEL_EMPTY_RESPONSE', '模型返回空内容')
        return content
      } finally {
        clearTimeout(timer)
      }
    }
  }
}

/** 严格 JSON 对象解析：去 BOM / 围栏，非对象或解析失败抛 MODEL_OUTPUT_INVALID */
export function parseStrictJson(text: string): Record<string, unknown> {
  if (typeof text !== 'string') {
    throw new ModelError('MODEL_OUTPUT_INVALID', '模型输出不是文本')
  }
  let source = text.replace(/^\uFEFF/, '').trim()
  const fence = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(source)
  if (fence) source = fence[1].trim()
  if (!source) throw new ModelError('MODEL_OUTPUT_INVALID', '模型输出为空')
  let parsed: unknown
  try {
    parsed = JSON.parse(source)
  } catch {
    throw new ModelError('MODEL_OUTPUT_INVALID', '模型输出不是合法 JSON')
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new ModelError('MODEL_OUTPUT_INVALID', '模型输出应为 JSON 对象')
  }
  return parsed as Record<string, unknown>
}

export interface UnifiedTextJsonOptions<T> {
  transport: ChatTransport
  promptId: LinkPromptId | string
  input: unknown
  validate: (value: Record<string, unknown>) => T
  maxRetries?: number
  onWarning?: (message: string) => void
}

export interface UnifiedTextJsonResult<T> {
  value: T
  attempts: number
  warnings: string[]
}

function errorCodeOf(err: Error): string {
  const code = (err as { code?: unknown }).code
  return typeof code === 'string' && code ? code : 'MODEL_CALL_FAILED'
}

/** 统一 JSON 输出包装：解析 + 校验 + 重试（maxRetries 次重试）+ 告警收集，耗尽抛最后错误 */
export async function unifiedTextJson<T>(
  options: UnifiedTextJsonOptions<T>
): Promise<UnifiedTextJsonResult<T>> {
  const maxRetries = Math.max(0, Math.floor(options.maxRetries ?? 2))
  const warnings: string[] = []
  let lastError = new ModelError('MODEL_OUTPUT_INVALID', '模型输出无效')
  for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
    try {
      const raw = await options.transport.callModel({
        promptId: options.promptId,
        input: options.input,
        attempt
      })
      const parsed = parseStrictJson(raw)
      const value = options.validate(parsed)
      return { value, attempts: attempt, warnings }
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err))
      const code = errorCodeOf(error)
      const wrapped = new ModelError(code, error.message || `模型调用失败（${code}）`)
      ;(wrapped as ModelError & { attempts?: number }).attempts = attempt
      lastError = wrapped
      const warning = `第 ${attempt} 次模型调用失败（${code}）：${error.message}`
      warnings.push(warning)
      if (options.onWarning) options.onWarning(warning)
    }
  }
  throw lastError
}
