// agent 真调用写操作（两段式）：openclaw agent --local 通过 MCP 工具 ecclaw_click 点页面，
// 工具立即返回 pending 票据 → 脚本在渲染进程点「允许」→ agent 用 ecclaw_approval_status 轮询 → 拿到结果。
// 用法: node agent-two-stage-e2e.cjs
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const SP = require('../lib/suite-paths.cjs')
const { startStubLlm, writeStubConfig } = require('../lib/stub-llm.cjs')

const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const STATE = path.join(SP.USERDATA, 'openclaw', '.openclaw')
const ROOT = path.join(SP.USERDATA, 'openclaw')
const REPO = path.join(__dirname, '..', '..')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const MESSAGE =
  '用 MCP 工具 ecclaw-host__ecclaw_click 点击验证页上的按钮，selector 参数填 #btn-increment。' +
  '（页面在 http://127.0.0.1:8897/，如果还没打开就用 ecclaw_open_page 打开它。）' +
  '重要：ecclaw_click 会返回 {status:"pending", approvalId}，这是两段式确认 —— ' +
  '请用 ecclaw-host__ecclaw_approval_status 传入该 approvalId，每隔 2 秒轮询一次，' +
  '直到 status 变成 executed / failed / rejected / timeout 为止，再据实汇报最终状态。' +
  '完成后只回复一句话说明最终结果。'

async function findAppTarget() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`${CDP}/json/list`)).json()
      const t = list.find((x) => x.type === 'page' && x.url.includes('out/renderer/index.html'))
      if (t) return t
    } catch {}
    await sleep(500)
  }
  throw new Error('CDP 主应用目标未就绪')
}

function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url)
    ws.onopen = () => resolve(ws)
    ws.onerror = (e) => reject(new Error(`ws error: ${e.message ?? 'unknown'}`))
  })
}

function client(ws) {
  let seq = 0
  const pending = new Map()
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data)
    if (pending.has(m.id)) {
      pending.get(m.id)(m)
      pending.delete(m.id)
    }
  }
  // 第一百三十阶段迁入仓内：目标重建 / 渲染进程卡死时 send 永不回 → 必须有超时，
  // 否则整套挂死会连带把整批跑批卡住（实测卡了 15 分钟才被跑批器超时杀掉）。
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const id = ++seq
      const to = setTimeout(() => {
        if (pending.has(id)) {
          pending.delete(id)
          resolve({ __timeout: true })
        }
      }, 10000)
      pending.set(id, (m) => {
        clearTimeout(to)
        resolve(m)
      })
      ws.send(JSON.stringify({ id, method, params }))
    })
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
    if (r && r.__timeout) return undefined
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300))
    return r.result?.result?.value
  }
  return { evaluate }
}

async function main() {
  const ws = await connect((await findAppTarget()).webSocketDebuggerUrl)
  const app = client(ws)

  const mode = await app.evaluate('window.ecclaw.host.writeGuardMode()')
  if (mode !== 'ask') {
    await app.evaluate("window.ecclaw.host.setWriteGuardMode('ask')")
  }
  const before = await (await fetch('http://127.0.0.1:8897/api/writer/stats')).json()

  // 不再依赖外部 provider 额度（aliyun-maas 30 天 quota 429）：用本地桩模型驱动同一条链路。
  const stub = await startStubLlm({ mode: 'two-stage' })
  const stubCfg = writeStubConfig(fs, path, STATE, SP.TMP, stub.port)

  const child = spawn(
    process.execPath,
    [`${REPO}/node_modules/openclaw/openclaw.mjs`, 'agent', '--local', '--json', '--message', MESSAGE,
     '--session-id', 'ecclaw-two-stage-e2e'],
    {
      cwd: REPO,
      env: {
        ...process.env,
        HOME: ROOT,
        USERPROFILE: ROOT,
        OPENCLAW_STATE_DIR: STATE,
        OPENCLAW_CONFIG_PATH: stubCfg.configPath,
        ECCLAW_DESKTOP: '1'
      }
    }
  )
  let stdout = ''
  let stderr = ''
  child.stdout.setEncoding('utf8')
  child.stderr.setEncoding('utf8')
  child.stdout.on('data', (c) => (stdout += c))
  child.stderr.on('data', (c) => (stderr += c))

  const out = { mode, before, cardSeen: null, cardText: null, approved: false }

  // 轮询：出现「还带按钮」的卡片就点「允许」
  const watcher = (async () => {
    const deadline = Date.now() + 240000
    for (let i = 0; i < 200; i++) {
      if (Date.now() > deadline) break
      await sleep(1000)
      const card = await app.evaluate(
        "(() => { const cards=[...document.querySelectorAll('.approval-card')]; const c=cards.find(c=>[...c.querySelectorAll('button')].some(b=>b.textContent.trim()==='允许')); return c ? c.textContent.trim() : null })()"
      )
      if (card) {
        out.cardSeen = true
        out.cardText = card
        const r = await app.evaluate(
          "(() => { const cards=[...document.querySelectorAll('.approval-card')]; const c=cards.find(c=>[...c.querySelectorAll('button')].some(b=>b.textContent.trim()==='允许')); if(!c) return 'NOT_FOUND'; const b=[...c.querySelectorAll('button')].find(b=>b.textContent.trim()==='允许'); b.click(); return 'CLICKED' })()"
        )
        out.approved = r === 'CLICKED'
        return
      }
    }
  })()

  // agent 子进程必须有上限：openclaw agent --local 可能一直不退出 → 同样会挂死整批
  const AGENT_TIMEOUT_MS = 240000
  const exit = await new Promise((resolve) => {
    const killer = setTimeout(() => {
      out.agentTimeout = true
      try { child.kill() } catch { /* 已退出 */ }
      resolve('TIMEOUT')
    }, AGENT_TIMEOUT_MS)
    child.on('exit', (code) => { clearTimeout(killer); resolve(code) })
    child.on('error', (e) => { clearTimeout(killer); resolve('ERROR:' + e.message) })
  })
  await watcher
  out.exitCode = exit
  out.stdout = stdout.slice(-6000)
  out.stderr = stderr.slice(-2500)
  out.mcpErrorCount = (stderr.match(/MCP error/g) || []).length
  out.after = await (await fetch('http://127.0.0.1:8897/api/writer/stats')).json()
  out.pendingLeft = await app.evaluate('window.ecclaw.host.pendingApprovals().then(a=>a.length)')
  console.log(JSON.stringify(out, null, 2))

  // ---- C13：把「已经采集到的字段」变成「判定」（判据全部取自已采集的 out.* 字段）----
  let nPass = 0
  let nFail = 0
  const record = (name, ok, detail) => {
    if (ok) nPass++
    else nFail++
    console.log(`[*] ${ok ? 'PASS' : 'FAIL'} · ${name}${detail ? ` · ${detail}` : ''}`)
  }
  record('护栏处于 ask 档', out.mode === 'ask', `mode=${out.mode}`)
  record('确认卡片出现', out.cardSeen === true, `cardSeen=${out.cardSeen}`)
  record(
    '卡片文案含目标选择器',
    typeof out.cardText === 'string' && out.cardText.includes('#btn-increment'),
    `cardText=${String(out.cardText).slice(0, 80)}`
  )
  record('「允许」被点到', out.approved === true, `approved=${out.approved}`)
  record(
    'agent 子进程正常退出',
    out.exitCode === 0 && !out.agentTimeout,
    `exitCode=${out.exitCode}${out.agentTimeout ? '（超时）' : ''}`
  )
  record('无遗留待批', out.pendingLeft === 0, `pendingLeft=${out.pendingLeft}`)
  record(
    '页面真被点了',
    out.after?.echoCount === out.before?.echoCount + 1,
    `before=${out.before?.echoCount} after=${out.after?.echoCount}`
  )
  record('无 MCP 报错', out.mcpErrorCount === 0, `mcpErrorCount=${out.mcpErrorCount}`)
  console.log(`断言合计：${nPass} PASS / ${nFail} FAIL`)

  // WebSocket 不关 + 成功路径不 exit → Node 事件循环不退出 → 套件永久挂死（实测卡了 15 分钟）
  try { ws.close() } catch { /* 已断开 */ }
  try { stubCfg.cleanup() } catch { /* 已删 */ }
  try { await stub.close() } catch { /* 已关闭 */ }
  process.exit(nFail ? 1 : 0)
}

main().catch((e) => {
  console.error('验证失败：', e.stack ?? e.message)
  process.exit(1)
})
