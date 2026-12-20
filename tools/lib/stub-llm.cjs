'use strict'

/**
 * 本地桩 LLM（OpenAI chat-completions 兼容端点，仅监听 127.0.0.1）。
 *
 * 用途：让依赖真实大模型的 REAL 套件（agent-guard-e2e / agent-two-stage-e2e）
 * 不再依赖外部 provider 的额度（如 aliyun-maas 30 天 quota 429）。
 * 桩只负责「按脚本发出 MCP 工具调用」，被验证的仍是 openclaw agent → MCP 桥
 * → 宿主审批卡片 → 真实点击 的整条链路。
 *
 * 脚本（mode）：
 *   - 'guard'      : 第一次请求发 ecclaw_click{selector:'#btn-increment'}，拿到工具结果后收尾。
 *   - 'two-stage'  : 第一次发 ecclaw_click；工具结果给出 pending 票据后用
 *                    ecclaw_approval_status 轮询同一 approvalId，直到终态再收尾。
 */
const http = require('node:http')

const TERMINAL_STATUSES = new Set(['executed', 'failed', 'rejected', 'timeout'])

function toolNames(tools) {
  return (Array.isArray(tools) ? tools : [])
    .map((t) => (t && t.function && t.function.name) || (t && t.name) || '')
    .filter(Boolean)
}

/** 在 tools 里按「精确名 → 以 __<suffix> / <suffix> 结尾」找 MCP 工具名。 */
function pickTool(tools, suffix) {
  const names = toolNames(tools)
  return (
    names.find((n) => n === suffix) ||
    names.find((n) => n.endsWith('__' + suffix)) ||
    names.find((n) => n.endsWith('.' + suffix)) ||
    names.find((n) => n.endsWith(suffix)) ||
    null
  )
}

function contentText(content) {
  if (typeof content === 'string') return content
  if (Array.isArray(content)) {
    return content
      .map((p) => (typeof p === 'string' ? p : (p && (p.text || p.content || '')) || ''))
      .join('\n')
  }
  if (content === undefined || content === null) return ''
  try {
    return JSON.stringify(content)
  } catch {
    return String(content)
  }
}

function readStatus(text) {
  const m = text.match(/"status"\s*:\s*"([a-zA-Z_]+)"/) || text.match(/\bstatus\s*[:=]\s*"?([a-zA-Z_]+)/)
  return m ? m[1].toLowerCase() : null
}

function readApprovalId(text) {
  const m =
    text.match(/"approvalId"\s*:\s*"([^"]+)"/) ||
    text.match(/\bapprovalId\s*[:=]\s*"?([A-Za-z0-9_-]+)/)
  return m ? m[1] : null
}

function decide(mode, body) {
  const tools = body.tools
  const messages = Array.isArray(body.messages) ? body.messages : []
  let lastUser = -1
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i] && messages[i].role === 'user') {
      lastUser = i
      break
    }
  }
  const toolMsgs = messages
    .slice(lastUser + 1)
    .filter((m) => m && m.role === 'tool')
    .map((m) => contentText(m.content))

  if (toolMsgs.length === 0) {
    const name = pickTool(tools, 'ecclaw_click')
    if (!name) return { text: '桩模型：tools 里找不到 ecclaw_click 工具。' }
    return { tool: { name, args: { selector: '#btn-increment' } } }
  }

  if (mode === 'two-stage') {
    const all = toolMsgs.join('\n')
    const approvalId = readApprovalId(all)
    const last = toolMsgs[toolMsgs.length - 1] || ''
    const status = readStatus(last)
    // 最近一次 ecclaw_click 的返回仍是 pending（尚未轮询过）→ 开始轮询 approval_status
    if (toolMsgs.length === 1 && approvalId) {
      const pollName = pickTool(tools, 'ecclaw_approval_status')
      if (pollName) return { tool: { name: pollName, args: { approvalId } } }
    }
    if (status && TERMINAL_STATUSES.has(status)) {
      return { text: `最终状态：${status}` }
    }
    // 其余情况：继续用同一 approvalId 轮询
    if (approvalId) {
      const pollName = pickTool(tools, 'ecclaw_approval_status')
      if (pollName) return { tool: { name: pollName, args: { approvalId } } }
    }
  }

  return { text: '已点击按钮，操作完成。' }
}

/**
 * 启动桩服务。
 * @param {{ mode: 'guard'|'two-stage' }} opts
 * @returns {Promise<{port:number, baseUrl:string, requestCount:number, close:()=>Promise<void>}>}
 */
function startStubLlm(opts = {}) {
  const mode = opts.mode || 'guard'
  const state = { seq: 0, requests: 0, lastError: null }

  const server = http.createServer((req, res) => {
    const chunks = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8')
        if (req.method === 'GET' && /\/models\/?(\?.*)?$/.test(req.url || '')) {
          res.writeHead(200, { 'content-type': 'application/json' })
          res.end(JSON.stringify({ object: 'list', data: [{ id: 'stub-1', object: 'model', owned_by: 'stub' }] }))
          return
        }
        if (req.method !== 'POST' || !/\/chat\/completions\/?(\?.*)?$/.test(req.url || '')) {
          res.writeHead(404, { 'content-type': 'application/json' })
          res.end(JSON.stringify({ error: { message: `stub-llm: 未处理的请求 ${req.method} ${req.url}` } }))
          return
        }
        const body = JSON.parse(raw || '{}')
        state.requests++
        const decision = decide(mode, body)
        const id = `chatcmpl-stub-${++state.seq}`
        const created = Math.floor(Date.now() / 1000)
        const model = body.model || 'stub-1'
        const stream = body.stream === true

        if (decision.tool) {
          const callId = `call_stub_${state.seq}`
          const argsJson = JSON.stringify(decision.tool.args)
          if (!stream) {
            res.writeHead(200, { 'content-type': 'application/json' })
            res.end(
              JSON.stringify({
                id,
                object: 'chat.completion',
                created,
                model,
                choices: [
                  {
                    index: 0,
                    message: {
                      role: 'assistant',
                      content: null,
                      tool_calls: [
                        { id: callId, type: 'function', function: { name: decision.tool.name, arguments: argsJson } }
                      ]
                    },
                    finish_reason: 'tool_calls'
                  }
                ],
                usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 }
              })
            )
            return
          }
          res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive' })
          const send = (obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`)
          send({
            id, object: 'chat.completion.chunk', created, model,
            choices: [{ index: 0, delta: { role: 'assistant', content: null, tool_calls: [{ index: 0, id: callId, type: 'function', function: { name: decision.tool.name, arguments: '' } }] }, finish_reason: null }]
          })
          send({
            id, object: 'chat.completion.chunk', created, model,
            choices: [{ index: 0, delta: { tool_calls: [{ index: 0, function: { arguments: argsJson } }] }, finish_reason: null }]
          })
          send({
            id, object: 'chat.completion.chunk', created, model,
            choices: [{ index: 0, delta: {}, finish_reason: 'tool_calls' }],
            usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 }
          })
          res.write('data: [DONE]\n\n')
          res.end()
          return
        }

        const text = decision.text || ''
        if (!stream) {
          res.writeHead(200, { 'content-type': 'application/json' })
          res.end(
            JSON.stringify({
              id,
              object: 'chat.completion',
              created,
              model,
              choices: [{ index: 0, message: { role: 'assistant', content: text }, finish_reason: 'stop' }],
              usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 }
            })
          )
          return
        }
        res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive' })
        const send = (obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`)
        send({ id, object: 'chat.completion.chunk', created, model, choices: [{ index: 0, delta: { role: 'assistant', content: text }, finish_reason: null }] })
        send({ id, object: 'chat.completion.chunk', created, model, choices: [{ index: 0, delta: {}, finish_reason: 'stop' }], usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 } })
        res.write('data: [DONE]\n\n')
        res.end()
      } catch (e) {
        state.lastError = e && e.stack ? e.stack : String(e)
        try {
          res.writeHead(500, { 'content-type': 'application/json' })
          res.end(JSON.stringify({ error: { message: `stub-llm error: ${String(e && e.message ? e.message : e)}` } }))
        } catch { /* 已断开 */ }
      }
    })
  })

  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const port = server.address().port
      resolve({
        port,
        baseUrl: `http://127.0.0.1:${port}`,
        get requestCount() {
          return state.requests
        },
        get lastError() {
          return state.lastError
        },
        close() {
          return new Promise((r) => server.close(() => r()))
        }
      })
    })
  })
}

/**
 * 写一份临时 openclaw 配置：保留真实配置的 mcp 等键，仅把模型换成桩 provider。
 * 返回 { configPath, cleanup }。
 */
function writeStubConfig(fs, path, stateDir, tmpDir, stubPort) {
  const realPath = path.join(stateDir, 'openclaw.json')
  const real = JSON.parse(fs.readFileSync(realPath, 'utf8'))
  const cfg = JSON.parse(JSON.stringify(real))
  // 不把真实 provider（含真实 apiKey）复制进临时配置，只留桩 provider。
  cfg.models = cfg.models || {}
  cfg.models.mode = 'merge'
  cfg.models.providers = {
    stub: {
      baseUrl: `http://127.0.0.1:${stubPort}/v1`,
      api: 'openai-completions',
      apiKey: 'stub-key-local-only',
      models: [{ id: 'stub-1', name: 'stub-1', contextWindow: 128000, maxTokens: 4096 }]
    }
  }
  cfg.agents = cfg.agents || {}
  cfg.agents.defaults = cfg.agents.defaults || {}
  cfg.agents.defaults.model = Object.assign({}, cfg.agents.defaults.model || {}, { primary: 'stub/stub-1' })
  // openclaw 2026.10.9 默认开启 Tool Search，会把 MCP 工具藏在 tool_search 目录后，
  // 桩模型看不到 ecclaw_click 等真实工具。显式关闭后 MCP 工具直接出现在 tools 数组。
  cfg.tools = Object.assign({}, cfg.tools || {}, { toolSearch: false })
  fs.mkdirSync(tmpDir, { recursive: true })
  const configPath = path.join(tmpDir, `openclaw-stub-config-${process.pid}.json`)
  fs.writeFileSync(configPath, JSON.stringify(cfg, null, 2), 'utf8')
  return {
    configPath,
    cleanup() {
      try { fs.unlinkSync(configPath) } catch { /* 已删 */ }
    }
  }
}

module.exports = { startStubLlm, writeStubConfig }
