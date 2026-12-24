#!/usr/bin/env node
/**
 * ecclaw 画布 MCP 服务（stdio transport）—— **独立于宿主 MCP 服务的第二个服务器**。
 *
 * 为什么是第二个服务器（不是往 ecclaw-host 里加工具）：
 *   - 宿主 MCP 服务的工具面恒为 27 个（铁律），画布工具**不并入**；
 *   - 对标达笔（dabi）逆向结论：达笔的画布 Agent 能力放在**独立的可插拔层**
 *     （独立的 `canvas:*` 能力集 + 可下载的 wasm 插件），核心工具面保持不变；
 *   - 因此 ecclaw 的画布工具面 = **第二个 MCP server（ecclaw-canvas）**，
 *     默认关闭（对齐达笔「插件需显式下载/启用」的可选层语义），
 *     用户在画布视图里用「Agent 画布工具」开关显式启用。
 *
 * 桥接方式与宿主 MCP 服务完全一致（同一套 host-bridge.json 协议）：
 *   agent（openclaw）→ 本进程（MCP stdio）→ ecclaw 主进程 loopback HTTP 桥
 *   → 画布能力（list / create / snapshot / apply-operations / rename）
 *
 * 端点信息从 ECCLAW_HOST_BRIDGE_FILE 指向的 JSON 里读（port + token）。
 *
 * 注意：stdout 只能出现 MCP 协议消息，任何日志都走 stderr。
 */

import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'

const SERVER_NAME = 'ecclaw-canvas'
const SERVER_VERSION = '0.1.0'

/* ------------------------------ 桥接端点 ------------------------------ */

function readEndpoint() {
  const candidates = []
  if (process.env.ECCLAW_HOST_BRIDGE_FILE) candidates.push(process.env.ECCLAW_HOST_BRIDGE_FILE)
  const home = process.env.HOME || process.env.USERPROFILE || ''
  if (home) candidates.push(path.join(home, '.openclaw', 'host-bridge.json'))
  for (const file of candidates) {
    try {
      const raw = JSON.parse(fs.readFileSync(file, 'utf8'))
      if (raw && typeof raw.port === 'number' && typeof raw.token === 'string') return raw
    } catch {
      /* 试下一个 */
    }
  }
  throw new Error(
    'ecclaw 宿主桥接不可用：找不到 host-bridge.json（ECCLAW_HOST_BRIDGE_FILE 未设置，或文件不可读）。' +
      '宿主需要先启动 ecclaw 桌面端。'
  )
}

function callBridge(op, params) {
  return new Promise((resolve, reject) => {
    let ep
    try {
      ep = readEndpoint()
    } catch (err) {
      reject(err)
      return
    }
    const body = JSON.stringify({ op, params: params || {} })
    const req = http.request(
      {
        host: '127.0.0.1',
        port: ep.port,
        path: '/rpc',
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'content-length': Buffer.byteLength(body),
          'x-ecclaw-token': ep.token
        }
      },
      (res) => {
        // 分块收字节、收齐再一次性解码（多字节字符被 TCP 分块劈开会解成 U+FFFD）
        const chunks = []
        res.on('data', (chunk) => {
          chunks.push(chunk)
        })
        res.on('end', () => {
          let data = ''
          try {
            data = Buffer.concat(chunks).toString('utf8')
          } catch {
            reject(new Error('宿主返回的字节无法解码'))
            return
          }
          let parsed = null
          try {
            parsed = JSON.parse(data)
          } catch {
            reject(new Error(`宿主返回非 JSON（HTTP ${res.statusCode}）：${data.slice(0, 400)}`))
            return
          }
          if (res.statusCode !== 200) {
            const message = parsed && parsed.error ? parsed.error : `HTTP ${res.statusCode}`
            reject(new Error(message))
            return
          }
          resolve(parsed && 'result' in parsed ? parsed.result : parsed)
        })
      }
    )
    req.on('error', (err) => reject(new Error(`宿主桥接请求失败：${err.message}`)))
    req.end(body)
  })
}

/* ------------------------------ 工具声明 ------------------------------ */

/**
 * 画布工具族（5 个）。
 *
 * 名字一律 `canvas_` 前缀，与宿主 MCP 的 `ecclaw_*` 工具面**零重叠**。
 */
const TOOLS = [
  {
    name: 'canvas_list_documents',
    description:
      '列出用户的全部画布文档（documentId / 标题 / 节点数 / 版本号 / 更新时间）。' +
      '先用它拿到 documentId，再调 canvas_snapshot 或 canvas_apply_operations。只读。',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false }
  },
  {
    name: 'canvas_create_document',
    description:
      '用一段文案新建一份画布文档（自动生成标题，标题可显式指定）。' +
      '返回新文档的 documentId / 标题 / 节点数 / 版本号。',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: '初始文本节点的内容（可空字符串）' },
        title: { type: 'string', description: '可选：文档标题（不给则取文案首行）' }
      },
      required: ['text'],
      additionalProperties: false
    }
  },
  {
    name: 'canvas_snapshot',
    description:
      '取一份画布文档的当前快照：标题、版本号、全部节点（id / 类型 / 坐标 / 父节点 / 尺寸 / 数据）' +
      '与全部连线（id / 起点 / 终点）。只读。',
    inputSchema: {
      type: 'object',
      properties: { documentId: { type: 'string', description: '画布文档 id' } },
      required: ['documentId'],
      additionalProperties: false
    }
  },
  {
    name: 'canvas_apply_operations',
    description:
      '提交一批画布操作（整批原子应用）。' +
      'operationId 是幂等键（重复投递不会重复应用）；baseRevision 是乐观锁' +
      '（必须等于快照里的当前 revision，否则整批被拒并返回 code=conflict，不会部分应用）。' +
      'ops 是操作项数组，每项形如：' +
      '{type:"upsertNodes", nodes:[{id,type:"text"|"image"|"group",position:{x,y},data:{},parentId,width,height}]} / ' +
      '{type:"patchNodes", patches:[{id,title,text,position,parentId,width,height}]} / ' +
      '{type:"removeNodes", nodeIds:[...]} / ' +
      '{type:"upsertEdges", edges:[{id,source,target}]} / {type:"removeEdges", edgeIds:[...]}。' +
      '成功返回新的 revision（后续操作用它当 baseRevision）。',
    inputSchema: {
      type: 'object',
      properties: {
        documentId: { type: 'string', description: '画布文档 id' },
        operationId: { type: 'string', description: '幂等键（同一次操作重投用同一个）' },
        baseRevision: { type: 'number', description: '乐观锁基准（= 快照里的当前 revision）' },
        ops: {
          type: 'array',
          description: '操作项数组（整批原子应用）',
          items: { type: 'object' }
        }
      },
      required: ['documentId', 'operationId', 'baseRevision', 'ops'],
      additionalProperties: false
    }
  },
  {
    name: 'canvas_rename_document',
    description: '改一份画布文档的标题，返回改后的文档信息。',
    inputSchema: {
      type: 'object',
      properties: {
        documentId: { type: 'string', description: '画布文档 id' },
        title: { type: 'string', description: '新标题（空字符串会被忽略）' }
      },
      required: ['documentId', 'title'],
      additionalProperties: false
    }
  }
]

function pick(obj, key) {
  const v = obj && obj[key]
  return v === undefined || v === null ? undefined : v
}

/* ------------------------------ 工具实现 ------------------------------ */

async function runTool(name, args) {
  const a = args && typeof args === 'object' ? args : {}
  switch (name) {
    case 'canvas_list_documents':
      return callBridge('canvas-list', {})
    case 'canvas_create_document':
      return callBridge('canvas-create', {
        text: String(pick(a, 'text') ?? ''),
        title: pick(a, 'title')
      })
    case 'canvas_snapshot':
      return callBridge('canvas-snapshot', { documentId: String(pick(a, 'documentId') ?? '') })
    case 'canvas_apply_operations':
      return callBridge('canvas-apply-operations', {
        documentId: String(pick(a, 'documentId') ?? ''),
        operationId: String(pick(a, 'operationId') ?? ''),
        baseRevision: Number(pick(a, 'baseRevision') ?? 0),
        ops: Array.isArray(pick(a, 'ops')) ? pick(a, 'ops') : []
      })
    case 'canvas_rename_document':
      return callBridge('canvas-rename', {
        documentId: String(pick(a, 'documentId') ?? ''),
        title: String(pick(a, 'title') ?? '')
      })
    default:
      throw new Error(`未知工具：${name}`)
  }
}

/* ------------------------------ JSON-RPC ------------------------------ */

function send(message) {
  process.stdout.write(`${JSON.stringify(message)}\n`)
}

function sendResult(id, result) {
  send({ jsonrpc: '2.0', id, result })
}

function sendError(id, code, message) {
  send({ jsonrpc: '2.0', id, error: { code, message } })
}

async function handle(msg) {
  const { id, method, params } = msg
  const isNotification = id === undefined || id === null

  try {
    if (method === 'initialize') {
      const version =
        params && typeof params.protocolVersion === 'string' && params.protocolVersion
          ? params.protocolVersion
          : '2024-11-05'
      sendResult(id, {
        protocolVersion: version,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: SERVER_NAME, version: SERVER_VERSION }
      })
      return
    }
    if (method === 'notifications/initialized' || method === 'initialized') return
    if (method === 'ping') {
      if (!isNotification) sendResult(id, {})
      return
    }
    if (method === 'tools/list') {
      sendResult(id, { tools: TOOLS })
      return
    }
    if (method === 'tools/call') {
      const name = params && params.name ? String(params.name) : ''
      const args = params && params.arguments ? params.arguments : {}
      try {
        const result = await runTool(name, args)
        sendResult(id, {
          content: [{ type: 'text', text: JSON.stringify(result ?? null, null, 2) }],
          isError: false
        })
      } catch (err) {
        sendResult(id, {
          content: [{ type: 'text', text: `工具执行失败：${(err && err.message) || String(err)}` }],
          isError: true
        })
      }
      return
    }
    if (isNotification) return
    sendError(id, -32601, `不支持的方法：${method}`)
  } catch (err) {
    if (isNotification) return
    sendError(id, -32603, (err && err.message) || String(err))
  }
}

let buffer = ''
process.stdin.setEncoding('utf8')
process.stdin.on('data', (chunk) => {
  buffer += chunk
  let index = buffer.indexOf('\n')
  while (index >= 0) {
    const line = buffer.slice(0, index).trim()
    buffer = buffer.slice(index + 1)
    if (line) {
      try {
        const msg = JSON.parse(line)
        void handle(msg)
      } catch {
        /* 忽略非 JSON 行 */
      }
    }
    index = buffer.indexOf('\n')
  }
})
process.stdin.on('end', () => process.exit(0))
process.on('uncaughtException', (err) => {
  process.stderr.write(`[ecclaw-canvas-mcp] ${err && err.stack ? err.stack : String(err)}\n`)
})
