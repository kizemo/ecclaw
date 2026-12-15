#!/usr/bin/env node
/**
 * 画布命令行工具 —— **内置画布 Agent 能力**（第九十一阶段）。
 *
 * 定位（用户口径：能力直接内置，不用可下载独立插件，不使用 MCP）：
 *   - 随 ecclaw 应用分发，**不可下载安装**；
 *   - **不新增 MCP 服务器**，宿主 MCP 工具面恒为 27 个；
 *   - 只是一个「随应用分发的命令行入口」，能力本体在 ecclaw 主进程里。
 *
 * 链路：
 *   agent（openclaw 内核自带 exec 工具）
 *     → 本 CLI（shell 执行）
 *       → 读 <stateDir>/host-bridge.json 拿 port + token
 *         → POST http://127.0.0.1:<port>/rpc  { op, params }  （头 x-ecclaw-token）
 *           → ecclaw 主进程 host-bridge.dispatch()
 *             → electron/main/canvas/service.ts → 画布落盘
 *
 * 依赖纪律：零外部依赖，只用 node 内置模块。
 */

import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const SELF = fileURLToPath(import.meta.url)

/**
 * 在 Electron 里直接跑本文件会当「应用」启动（弹窗）。
 * 用 ELECTRON_RUN_AS_NODE=1 自重 exec 一次，拿到纯 node 行为。
 */
if (process.versions.electron && !process.env.ELECTRON_RUN_AS_NODE) {
  const res = spawnSync(process.execPath, [SELF, ...process.argv.slice(2)], {
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
    stdio: 'inherit'
  })
  process.exit(typeof res.status === 'number' ? res.status : 1)
}

/** 失败退出（错误也是 JSON，方便 agent 解析） */
function fail(message, code = 2, extra = null) {
  const body = { ok: false, error: String(message), ...(extra || {}) }
  process.stdout.write(`${JSON.stringify(body, null, 2)}\n`)
  process.exit(code)
}

/**
 * 拆桥返回的业务失败信封 → CLI 级失败。
 *
 * 为什么必须拆：宿主桥对「乐观锁冲突」这类失败**不抛异常**，而是回
 * `{ ok:false, code:'conflict', error:'...' }`；如果直接原样包进 `{ok:true,result}`,
 * agent 会把冲突当成成功（这在真实使用里是最危险的一种骗人）。
 */
function unwrap(result) {
  if (result && typeof result === 'object' && !Array.isArray(result) && result.ok === false) {
    const err = new Error(String(result.error || '画布操作失败'))
    err.extra = { code: result.code, revision: result.revision }
    throw err
  }
  if (result === null) {
    const err = new Error('画布文档不存在或改名未生效')
    err.extra = { code: 'not-found' }
    throw err
  }
  return result
}

/** 极简参数解析：--key value / --flag */
function parseArgs(argv) {
  const out = { _: [] }
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i]
    if (!token.startsWith('--')) {
      out._.push(token)
      continue
    }
    const key = token.slice(2)
    const next = argv[i + 1]
    if (next === undefined || next.startsWith('--')) {
      out[key] = true
    } else {
      out[key] = next
      i += 1
    }
  }
  return out
}

/**
 * 默认桥端点文件：CLI 被装在 `<stateDir>/tools/` 下 → 上一级就是 stateDir。
 * 这样 agent 直接跑命令就能找到桥，不需要额外带 --bridge（实测踩出来的：
 * agent 进程环境里没有 ECCLAW_HOST_BRIDGE_FILE，只能靠安装位置推导）。
 */
function defaultBridgeFile() {
  return path.resolve(path.dirname(SELF), '..', 'host-bridge.json')
}

/** 桥接端点文件位置：--bridge > ECCLAW_HOST_BRIDGE_FILE > 安装位置推导 > 报错 */
function resolveBridgeFile(args) {
  const candidates = [
    typeof args.bridge === 'string' && args.bridge ? args.bridge : '',
    process.env.ECCLAW_HOST_BRIDGE_FILE || '',
    defaultBridgeFile()
  ].filter(Boolean)
  const file = candidates.find((c) => fs.existsSync(c))
  if (!file) {
    fail(
      `未找到宿主桥端点文件：请用 --bridge <host-bridge.json>，或设置环境变量 ECCLAW_HOST_BRIDGE_FILE（已尝试：${candidates.join('、') || '无'}）`
    )
  }
  if (!fs.existsSync(file)) {
    fail(`宿主桥端点文件不存在：${file}（ecclaw 是否正在运行？）`)
  }
  return file
}

/** 读端点信息（port + token） */
function readEndpoint(file) {
  let raw = ''
  try {
    raw = fs.readFileSync(file, 'utf8')
  } catch (err) {
    fail(`读取宿主桥端点文件失败：${err && err.message ? err.message : String(err)}`)
  }
  let data
  try {
    data = JSON.parse(raw)
  } catch {
    fail(`宿主桥端点文件不是合法 JSON：${file}`)
  }
  const port = Number(data && data.port)
  const token = data && typeof data.token === 'string' ? data.token : ''
  if (!Number.isInteger(port) || port <= 0 || !token) {
    fail(`宿主桥端点信息不完整（缺 port 或 token）：${file}`)
  }
  return { port, token }
}

/** POST /rpc { op, params } → { result } */
function callBridge(endpoint, op, params) {
  const body = JSON.stringify({ op, params })
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        host: '127.0.0.1',
        port: endpoint.port,
        path: '/rpc',
        method: 'POST',
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'content-length': Buffer.byteLength(body),
          'x-ecclaw-token': endpoint.token
        }
      },
      (res) => {
        const chunks = []
        res.on('data', (c) => chunks.push(c))
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8')
          let parsed
          try {
            parsed = JSON.parse(text || '{}')
          } catch {
            reject(new Error(`宿主桥返回的不是 JSON（HTTP ${res.statusCode}）：${text.slice(0, 400)}`))
            return
          }
          if (res.statusCode !== 200) {
            reject(new Error(`宿主桥返回 HTTP ${res.statusCode}：${parsed.error || text.slice(0, 400)}`))
            return
          }
          resolve(parsed.result)
        })
      }
    )
    req.on('error', (err) => reject(err))
    req.write(body)
    req.end()
  })
}

/** 解析 ops（三种输入：--opsFile / --opsBase64 / --ops） */
function resolveOps(args) {
  const raw = (() => {
    if (typeof args.opsFile === 'string' && args.opsFile) {
      const file = path.resolve(args.opsFile)
      if (!fs.existsSync(file)) fail(`ops 文件不存在：${file}`)
      return fs.readFileSync(file, 'utf8')
    }
    if (typeof args.opsBase64 === 'string' && args.opsBase64) {
      return Buffer.from(args.opsBase64, 'base64').toString('utf8')
    }
    if (typeof args.ops === 'string' && args.ops) return args.ops
    return '[]'
  })()
  let ops
  try {
    ops = JSON.parse(raw)
  } catch (err) {
    fail(`ops 不是合法 JSON：${err && err.message ? err.message : String(err)}`)
  }
  if (!Array.isArray(ops)) fail('ops 必须是数组')
  return ops
}

const HELP = `画布内置命令行工具（ecclaw 内置能力，非 MCP、非可下载插件）

用法：
  canvas-tool list
  canvas-tool create --text <文案> [--title <标题>]
  canvas-tool snapshot --documentId <id>
  canvas-tool apply --documentId <id> --operationId <id> [--baseRevision <n>]
                     (--ops <json> | --opsBase64 <b64> | --opsFile <path>)
  canvas-tool rename --documentId <id> --title <标题>
  canvas-tool selection [--documentId <id>]
  canvas-tool media --documentId <id> --mediaCode <code> [--dataUrl]
  canvas-tool import-media --documentId <id> --file <path> [--x <n>] [--y <n>]

通用参数：
  --bridge <host-bridge.json>   宿主桥端点文件（默认读环境变量 ECCLAW_HOST_BRIDGE_FILE）

所有命令在 stdout 打印 JSON；失败时打印 { "ok": false, "error": "..." } 并以非 0 退出。
`

async function main() {
  const args = parseArgs(process.argv.slice(2))
  const command = args._[0]

  if (!command || command === 'help' || args.help) {
    process.stdout.write(HELP)
    return
  }

  const bridgeFile = resolveBridgeFile(args)
  const endpoint = readEndpoint(bridgeFile)

  switch (command) {
    case 'list': {
      const result = await callBridge(endpoint, 'canvas-list', {})
      process.stdout.write(`${JSON.stringify({ ok: true, documents: result }, null, 2)}\n`)
      return
    }
    case 'create': {
      const text = typeof args.text === 'string' ? args.text : ''
      if (!text.trim()) fail('create 需要 --text <文案>')
      const params = { text }
      if (typeof args.title === 'string' && args.title) params.title = args.title
      const result = await callBridge(endpoint, 'canvas-create', params)
      process.stdout.write(`${JSON.stringify({ ok: true, document: result }, null, 2)}\n`)
      return
    }
    case 'snapshot': {
      const documentId = typeof args.documentId === 'string' ? args.documentId : ''
      if (!documentId) fail('snapshot 需要 --documentId <id>')
      const result = await callBridge(endpoint, 'canvas-snapshot', { documentId })
      process.stdout.write(`${JSON.stringify({ ok: true, snapshot: result }, null, 2)}\n`)
      return
    }
    case 'apply': {
      const documentId = typeof args.documentId === 'string' ? args.documentId : ''
      if (!documentId) fail('apply 需要 --documentId <id>')
      const operationId = typeof args.operationId === 'string' ? args.operationId : ''
      if (!operationId) fail('apply 需要 --operationId <id>（幂等键，重复提交同一 id 不会重复生效）')
      const baseRevision =
        args.baseRevision === undefined ? 0 : Number(args.baseRevision)
      if (!Number.isFinite(baseRevision)) fail('--baseRevision 必须是数字')
      const result = unwrap(
        await callBridge(endpoint, 'canvas-apply-operations', {
          documentId,
          operationId,
          baseRevision,
          ops: resolveOps(args)
        })
      )
      process.stdout.write(`${JSON.stringify({ ok: true, result }, null, 2)}\n`)
      return
    }
    case 'rename': {
      const documentId = typeof args.documentId === 'string' ? args.documentId : ''
      if (!documentId) fail('rename 需要 --documentId <id>')
      const title = typeof args.title === 'string' ? args.title : ''
      if (!title.trim()) fail('rename 需要 --title <标题>')
      const result = unwrap(await callBridge(endpoint, 'canvas-rename', { documentId, title }))
      process.stdout.write(`${JSON.stringify({ ok: true, document: result }, null, 2)}\n`)
      return
    }
    case 'selection': {
      // C47 · 第一百九十阶段：读当前会话画布 + 选中的节点（节点带 mediaCode）
      const documentId = typeof args.documentId === 'string' ? args.documentId : ''
      const params = documentId ? { documentId } : {}
      const result = await callBridge(endpoint, 'canvas-selection', params)
      process.stdout.write(`${JSON.stringify({ ok: true, ...result }, null, 2)}\n`)
      return
    }
    case 'media': {
      // 媒体编码句柄 → 素材事实（本地路径 / 像素尺寸 / 字节数）
      const documentId = typeof args.documentId === 'string' ? args.documentId : ''
      if (!documentId) fail('media 需要 --documentId <id>')
      const mediaCode = typeof args.mediaCode === 'string' ? args.mediaCode : ''
      if (!mediaCode) fail('media 需要 --mediaCode <code>')
      const params = { documentId, mediaCode }
      if (args.dataUrl === true) params.includeDataUrl = true
      const result = await callBridge(endpoint, 'canvas-media', params)
      process.stdout.write(`${JSON.stringify({ ok: true, media: result }, null, 2)}\n`)
      return
    }
    case 'import-media': {
      // 结果回写（图片）：给路径即上传，并落成一个图片节点
      const documentId = typeof args.documentId === 'string' ? args.documentId : ''
      if (!documentId) fail('import-media 需要 --documentId <id>')
      const file = typeof args.file === 'string' ? args.file : ''
      if (!file) fail('import-media 需要 --file <path>')
      const params = { documentId, filePath: file }
      if (args.x !== undefined || args.y !== undefined) {
        const x = Number(args.x)
        const y = Number(args.y)
        if (!Number.isFinite(x) || !Number.isFinite(y)) fail('--x / --y 必须是数字')
        params.position = { x, y }
      }
      const result = unwrap(await callBridge(endpoint, 'canvas-import-media', params))
      process.stdout.write(`${JSON.stringify({ ok: true, ...result }, null, 2)}\n`)
      return
    }
    default:
      fail(`未知命令：${command}\n${HELP}`)
  }
}

main().catch((err) => {
  fail(err && err.message ? err.message : String(err), 1, err && err.extra ? err.extra : null)
})
