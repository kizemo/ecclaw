// phase3u 端到端验证：远程包仓库灰度发布（rollout）
// 用法: node phase3u-e2e.cjs <hostServerPath> <bridgeFile>
//
// 纪律：
//  - 测试包只写 userData/platform-packages/ecclaw-graytest（只增不删）
//  - UI 测试会触发 fetchRepo 写 packageRepo.baseUrl → 结束后按原文还原设置文件
//  - 跑期间别碰 GUI 卡片
const { spawn } = require('node:child_process')
const crypto = require('node:crypto')
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')

const [script, bridgeFile] = process.argv.slice(2)
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const SETTINGS = path.join(USERDATA, 'ecclaw-settings.json')
// Electron 由 start-electron.ps1 拉起，本地包目录被 ECCLAW_LOCAL_PACKAGES_DIR 覆盖
const PKG_ROOT = path.join(
  process.env.ECCLAW_LOCAL_PACKAGES_DIR || 'C:/Users/Duanyi/AppData/Roaming/com.dabiai.desktop/platform-packages',
  'ecclaw-graytest'
)
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const BASE = 'http://127.0.0.1:8899'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* ---------------- 最小 zip 写入器（store-only） ---------------- */
const CRC_TABLE = (() => {
  const t = new Int32Array(256)
  for (let i = 0; i < 256; i++) {
    let c = i
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[i] = c
  }
  return t
})()
function crc32(buf) {
  let c = -1
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ -1) >>> 0
}
function makeZip(files) {
  const locals = []
  const centrals = []
  let offset = 0
  for (const f of files) {
    const name = Buffer.from(f.name, 'utf8')
    const data = Buffer.isBuffer(f.data) ? f.data : Buffer.from(f.data)
    const crc = crc32(data)
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(20, 4)
    local.writeUInt16LE(0x0800, 6)
    local.writeUInt32LE(crc, 14)
    local.writeUInt32LE(data.length, 18)
    local.writeUInt32LE(data.length, 22)
    local.writeUInt16LE(name.length, 26)
    locals.push(local, name, data)
    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50, 0)
    central.writeUInt16LE(20, 4)
    central.writeUInt16LE(20, 6)
    central.writeUInt16LE(0x0800, 8)
    central.writeUInt32LE(crc, 16)
    central.writeUInt32LE(data.length, 20)
    central.writeUInt32LE(data.length, 24)
    central.writeUInt16LE(name.length, 28)
    central.writeUInt32LE(offset, 42)
    centrals.push(central, name)
    offset += 30 + name.length + data.length
  }
  const cd = Buffer.concat(centrals)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(files.length, 8)
  end.writeUInt16LE(files.length, 10)
  end.writeUInt32LE(cd.length, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...locals, cd, end])
}
function pkgZip(version) {
  return makeZip([
    {
      name: 'manifest.json',
      data: JSON.stringify({
        packageId: 'ecclaw-graytest',
        displayName: '灰度测试包',
        version,
        sites: ['example.com'],
        pages: []
      })
    },
    { name: 'docs/readme.md', data: `# gray test ${version}\n` }
  ])
}

/* ---------------- 夹具 8899 ---------------- */
const zips = new Map()
for (const v of ['1.0.0', '1.1.0', '2.0.0', '3.0.0']) zips.set(`/pkg/${v}.zip`, pkgZip(v))
zips.set('/pkg/slip.zip', makeZip([{ name: '../evil.txt', data: 'x' }]))
let state = { packages: [] }
const server = http.createServer((req, res) => {
  if (req.url.startsWith('/index.json')) {
    res.writeHead(200, { 'content-type': 'application/json' })
    res.end(JSON.stringify(state))
    return
  }
  const buf = zips.get(req.url)
  if (buf) {
    res.writeHead(200, { 'content-type': 'application/zip', 'content-length': buf.length })
    res.end(buf)
    return
  }
  res.writeHead(404)
  res.end('not found')
})

/* ---------------- MCP ---------------- */
const child = spawn(process.execPath, [script], {
  env: { ...process.env, ECCLAW_HOST_BRIDGE_FILE: bridgeFile },
  stdio: ['pipe', 'pipe', 'pipe']
})
let out = ''
child.stdout.setEncoding('utf8')
child.stdout.on('data', (c) => { out += c })
child.stderr.setEncoding('utf8')
child.stderr.on('data', (c) => process.stderr.write(`[stderr] ${c}`))
let seq = 0
const waiters = new Map()
function send(method, params) {
  const id = ++seq
  child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`)
  return new Promise((resolve) => {
    const to = setTimeout(() => {
      if (waiters.delete(id)) resolve({ result: { content: [{ text: 'TIMEOUT-90s' }], isError: true } })
    }, 90000)
    waiters.set(id, (m) => { clearTimeout(to); resolve(m) })
  })
}
const timer = setInterval(() => {
  let idx
  while ((idx = out.indexOf('\n')) >= 0) {
    const line = out.slice(0, idx).trim()
    out = out.slice(idx + 1)
    if (!line) continue
    let msg
    try { msg = JSON.parse(line) } catch { continue }
    const w = waiters.get(msg.id)
    if (w) { waiters.delete(msg.id); w(msg) }
  }
}, 50)

/* ---------------- CDP ---------------- */
async function findTarget(substr) {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`${CDP}/json/list`)).json()
      const t = list.find((x) => x.type === 'page' && x.url.includes(substr))
      if (t) return t
    } catch { /* 等 */ }
    await sleep(500)
  }
  throw new Error(`CDP 目标未就绪：${substr}`)
}
function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url)
    ws.onopen = () => resolve(ws)
    ws.onerror = (e) => reject(new Error(`ws error: ${e.message ?? 'unknown'}`))
  })
}
function cdpClient(ws) {
  let id = 0
  const pending = new Map()
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data)
    if (pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
  }
  const evaluate = (expression) => new Promise((resolve) => {
    const mid = ++id
    pending.set(mid, resolve)
    ws.send(JSON.stringify({
      id: mid, method: 'Runtime.evaluate',
      params: { expression, awaitPromise: true, returnByValue: true }
    }))
  }).then((r) => {
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400))
    return r.result?.result?.value
  })
  return { evaluate }
}

/* ---------------- 断言 ---------------- */
const results = []
function record(name, ok, detail) {
  results.push({ name, ok, detail })
  console.log(`[*] ${ok ? 'PASS' : 'FAIL'} · ${name} · ${detail}`)
}

/* ---------------- 主流程 ---------------- */
;(async () => {
  await new Promise((r) => server.listen(8899, '127.0.0.1', r))
  const app = cdpClient(await connect((await findTarget('out/renderer/index.html')).webSocketDebuggerUrl))

  await send('initialize', {
    protocolVersion: '2024-11-11', capabilities: {},
    clientInfo: { name: 'ecclaw-phase3u-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('A0 MCP 工具数 = 27', tools.length === 27, `工具数=${tools.length}`)

  const evalApi = (expr) => app.evaluate(`(async () => { try { return { ok: true, value: await (${expr}) } } catch (e) { return { ok: false, error: String((e && e.message) || e) } } })()`)
  const repoIndex = async () => {
    const r = await evalApi(`window.ecclaw.packages.repoIndex(${JSON.stringify(BASE)})`)
    if (!r.ok) throw new Error(r.error)
    return r.value
  }
  const install = (version, opts) => evalApi(
    `window.ecclaw.packages.repoInstall(${JSON.stringify(BASE)}, 'ecclaw-graytest', ${version ? JSON.stringify(version) : 'undefined'}, ${JSON.stringify(opts ?? null)})`
  )
  const entryOf = (over = {}) => ({
    packageId: 'ecclaw-graytest',
    version: '1.0.0',
    channel: 'stable',
    packageUrl: `${BASE}/pkg/${over.version ?? '1.0.0'}.zip`,
    ...over
  })

  /* 客户身份：先拉一次空清单触发 clientId 惰性创建 */
  state = { packages: [] }
  await repoIndex()
  const settingsBefore = JSON.parse(fs.readFileSync(SETTINGS, 'utf8'))
  const clientId = settingsBefore.clientId
  record('A1 首次拉清单后本地生成匿名 clientId', typeof clientId === 'string' && clientId.length > 10, `clientId=${String(clientId).slice(0, 8)}…`)
  const bucketOf = (id) => Number.parseInt(
    crypto.createHash('sha256').update(`${clientId}:${id}`).digest('hex').slice(0, 8), 16
  ) % 100

  /* ============ A. 向后兼容 ============ */
  state = { packages: [entryOf()] }
  let index = await repoIndex()
  let e = index.packages[0]
  record('A2 无 rollout 字段 = 全量可见', e.eligible === true && e.eligibleReason === 'all' && e.bucket === undefined,
    `eligible=${e.eligible} reason=${e.eligibleReason} bucket=${e.bucket}`)

  const inst = await install('1.0.0')
  record('A3 无 rollout 安装成功', inst.ok === true && inst.value.version === '1.0.0', inst.ok ? `files=${inst.value.files}` : inst.error)
  const dir10 = fs.existsSync(PKG_ROOT) ? fs.readdirSync(PKG_ROOT).find((n) => n.startsWith('stable-1.0.0-')) : null
  const current = dir10 ? JSON.parse(fs.readFileSync(path.join(PKG_ROOT, 'current.json'), 'utf8')) : null
  record('A4 落盘目录 + current.json 指针正确', Boolean(dir10) && current?.dir === dir10 && current?.version === '1.0.0',
    `dir=${dir10 ?? 'none'} pointer=${current?.version}/${current?.channel}`)

  /* ============ B. 分桶确定性 ============ */
  const RID = 'gray-b-test-1'
  const myBucket = bucketOf(RID)
  state = { packages: [entryOf({ rollout: { id: RID, percent: 0 } })] }
  index = await repoIndex()
  e = index.packages[0]
  record('B1 percent=0 → 不可见且桶位正确', e.eligible === false && e.eligibleReason === 'rollout-miss' && e.bucket === myBucket,
    `eligible=${e.eligible} bucket=${e.bucket}/${myBucket} reason=${e.eligibleReason}`)

  state = { packages: [entryOf({ rollout: { id: RID, percent: 100 } })] }
  e = (await repoIndex()).packages[0]
  record('B2 percent=100 → 全员可见', e.eligible === true && e.eligibleReason === 'rollout-hit', `eligible=${e.eligible} reason=${e.eligibleReason}`)

  const b1 = (await repoIndex()).packages[0].bucket
  const b2 = (await repoIndex()).packages[0].bucket
  record('B3 同 clientId + 同 rollout.id 桶位稳定', b1 === b2 && b1 === myBucket, `两次=${b1}/${b2}`)

  state = { packages: [entryOf({ rollout: { id: RID, percent: myBucket } })] }
  const missAtBoundary = (await repoIndex()).packages[0].eligible
  state = { packages: [entryOf({ rollout: { id: RID, percent: myBucket + 1 } })] }
  const hitAtBoundary = (await repoIndex()).packages[0].eligible
  record('B4 边界：percent=bucket 不放行、percent=bucket+1 放行', missAtBoundary === false && hitAtBoundary === true,
    `bucket=${myBucket} miss=${missAtBoundary} hit=${hitAtBoundary}`)

  const otherId = 'gray-b-test-2'
  state = { packages: [entryOf({ rollout: { id: otherId, percent: 0 } })] }
  const otherBucket = (await repoIndex()).packages[0].bucket
  record('B5 换 rollout.id 重新洗牌（桶位与本地独立计算一致）', otherBucket === bucketOf(otherId), `bucket=${otherBucket}/${bucketOf(otherId)}`)

  /* ============ C. 准入强制 ============ */
  state = { packages: [entryOf({ rollout: { id: RID, percent: 0 } })] }
  const blockedInstall = await install('1.0.0')
  record('C1 percent=0 时安装被主进程拒绝（不只靠界面）',
    blockedInstall.ok === false && /灰度未放行/.test(blockedInstall.error), blockedInstall.ok ? '意外成功' : blockedInstall.error.slice(0, 120))

  state = { packages: [entryOf({ rollout: { id: RID, percent: 0, allowClientIds: [clientId] } })] }
  const allowed = (await repoIndex()).packages[0]
  record('C2 allowClientIds 强制命中（percent=0 也可见）',
    allowed.eligible === true && allowed.eligibleReason === 'allowlisted', `reason=${allowed.eligibleReason}`)

  state = { packages: [entryOf({ rollout: { id: RID, percent: 100, allowClientIds: [clientId], denyClientIds: [clientId] } })] }
  const denied = (await repoIndex()).packages[0]
  record('C3 denyClientIds 优先于 allow / percent', denied.eligible === false && denied.eligibleReason === 'denylisted',
    `eligible=${denied.eligible} reason=${denied.eligibleReason}`)

  state = { packages: [entryOf({ rollout: { id: RID, percent: 0 } })] }
  const bypassed = await install('1.0.0', { bypassRollout: true })
  record('C4 显式 bypassRollout 才可越过灰度', bypassed.ok === true && bypassed.value.version === '1.0.0',
    bypassed.ok ? 'ok' : bypassed.error)

  state = { packages: [entryOf({ rollout: { id: 'bad', percent: '10' } })] }
  const malformed = (await repoIndex()).packages[0]
  record('C5 rollout 写坏 → fail-closed（percent=0，不放行）',
    malformed.eligible === false && malformed.rollout?.percent === 0, `percent=${malformed.rollout?.percent} eligible=${malformed.eligible}`)

  /* ============ D. 选择与安全 ============ */
  state = {
    packages: [
      entryOf({ version: '1.0.0' }),
      entryOf({ version: '1.1.0', packageUrl: `${BASE}/pkg/1.1.0.zip`, rollout: { id: RID, percent: 0 } })
    ]
  }
  const auto = await install(undefined)
  record('D1 未指定版本 = 在 eligible 集合里取最高版本', auto.ok === true && auto.value.version === '1.0.0',
    auto.ok ? `version=${auto.value.version}` : auto.error)

  const pinnedBlocked = await install('1.1.0')
  record('D2 指定不可见版本仍被拒（version 不等于放行）',
    pinnedBlocked.ok === false && /灰度未放行/.test(pinnedBlocked.error), pinnedBlocked.ok ? '意外成功' : pinnedBlocked.error.slice(0, 100))

  state = { packages: [entryOf({ version: '2.0.0', packageUrl: `${BASE}/pkg/2.0.0.zip`, sha256: '0'.repeat(64) })] }
  const badSha = await install('2.0.0')
  record('D3 归档 sha256 不匹配仍被拒（安全回归）',
    badSha.ok === false && /哈希不匹配/.test(badSha.error), badSha.ok ? '意外成功' : badSha.error.slice(0, 100))

  state = { packages: [entryOf({ version: '3.0.0', packageUrl: `${BASE}/pkg/slip.zip` })] }
  const slip = await install('3.0.0')
  record('D4 zip slip 仍被拒（安全回归）',
    slip.ok === false && /路径非法|越界/.test(slip.error), slip.ok ? '意外成功' : slip.error.slice(0, 100))

  /* ============ E. 红线 ============ */
  state = {
    packages: [entryOf({ version: '1.1.0', packageUrl: `${BASE}/pkg/1.1.0.zip`, rollout: { id: RID, percent: 0 } })]
  }
  const v11 = await install('1.1.0', { bypassRollout: true })
  record('E0 越过灰度安装 1.1.0 成功（为只增不删断言铺路）', v11.ok === true && v11.value.version === '1.1.0',
    v11.ok ? 'ok' : v11.error)
  const dirs = fs.existsSync(PKG_ROOT) ? fs.readdirSync(PKG_ROOT).filter((n) => n.startsWith('stable-')) : []
  record('E1 旧版本目录只增不删（1.0.0 与 1.1.0 并存）',
    dirs.some((n) => n.startsWith('stable-1.0.0-')) && dirs.some((n) => n.startsWith('stable-1.1.0-')),
    `版本目录=${dirs.join(',')}`)

  const settingsAfter = JSON.parse(fs.readFileSync(SETTINGS, 'utf8'))
  record('E2 clientId 跨拉清单稳定，且未写入其它测试字段',
    settingsAfter.clientId === clientId && JSON.stringify(settingsAfter.packageRepo) === JSON.stringify(settingsBefore.packageRepo),
    `packageRepo=${JSON.stringify(settingsAfter.packageRepo ?? null)}`)

  /* ============ F. 界面 ============ */
  state = { packages: [entryOf({ rollout: { id: RID, percent: 0 } })] }
  // 远程包仓库面板在「平台包」页
  await app.evaluate(`(() => {
    const btn = document.querySelector('[data-testid="act-packages"]') || [...document.querySelectorAll('nav button')].find(b => b.textContent.trim() === '平台包')
    if (!btn) return 'NO_NAV'
    btn.click(); return 'OK'
  })()`)
  await sleep(500)
  await app.evaluate(`(() => {
    const el = document.querySelector('input[placeholder^="https://repo.example.com"]')
    if (!el) return 'NO_INPUT'
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
    setter.call(el, ${JSON.stringify(BASE)})
    el.dispatchEvent(new Event('input', { bubbles: true }))
    return 'OK'
  })()`)
  await sleep(300)
  await app.evaluate(`(() => {
    const btn = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === '拉取清单')
    if (!btn) return 'NO_BTN'
    btn.click(); return 'OK'
  })()`)
  await sleep(1500)
  const uiRows = await app.evaluate(`[...document.querySelectorAll('[data-testid^="repo-entry-"]')].map(el => {
    const btn = el.querySelector('button')
    const tag = el.querySelector('[data-testid^="repo-rollout-"]')
    return { tid: el.getAttribute('data-testid'), disabled: Boolean(btn && btn.disabled), text: btn ? btn.textContent.trim() : '', tag: tag ? tag.textContent.trim() : '' }
  })`)
  record('F1 界面：未灰度条目安装按钮禁用且文案「未放行」',
    Array.isArray(uiRows) && uiRows.length === 1 && uiRows[0].disabled === true && uiRows[0].text === '未放行',
    JSON.stringify(uiRows))
  record('F2 界面：显示灰度原因标签',
    Array.isArray(uiRows) && uiRows.length === 1 && /未灰度到/.test(uiRows[0].tag), uiRows?.[0]?.tag ?? 'none')

  /* 还原设置文件（UI 的 fetchRepo 会写 packageRepo.baseUrl） */
  fs.writeFileSync(SETTINGS, `${JSON.stringify(settingsBefore, null, 2)}\n`, 'utf8')
  // 还原默认视图，避免下一套件假设起始页
  await app.evaluate(`(() => {
    const btn = document.querySelector('[data-testid="act-chat"]') || [...document.querySelectorAll('nav button')].find(b => b.textContent.trim() === '对话')
    if (btn) btn.click(); return 'OK'
  })()`)

  /* ---------------- 汇总 ---------------- */
  clearInterval(timer)
  child.kill()
  server.close()
  const failed = results.filter((r) => !r.ok)
  console.log(`\n=== phase3u e2e: ${results.length - failed.length}/${results.length} 通过，FAIL=${failed.length} ===`)
  process.exit(failed.length === 0 ? 0 : 1)
})().catch((err) => {
  console.error('[fatal]', err)
  clearInterval(timer)
  try { child.kill() } catch { /* ignore */ }
  try { server.close() } catch { /* ignore */ }
  process.exit(2)
})