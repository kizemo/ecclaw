// 两段式写操作确认 · 端到端验证（MCP 工具 + 渲染进程用户应答 + fixture 服务端计数）
// 用法: node two-stage-e2e.cjs <scriptPath> <bridgeFile> <allow|deny>
const { spawn } = require('node:child_process')
const path = require('node:path')

const [script, bridgeFile, action] = process.argv.slice(2)
const WANT = action === 'deny' ? '拒绝' : '允许'
const HERE = __dirname

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* C13：逐条判定 → 跑批器可计数（[*] PASS/FAIL），判据与条数零改动 */
const results = []
const record = (name, ok, detail) => {
  results.push({ name, ok, detail })
  console.log(`[*] ${ok ? 'PASS' : 'FAIL'} · ${name}${detail ? ` · ${detail}` : ''}`)
}

async function stats() {
  try {
    const r = await fetch('http://127.0.0.1:8897/api/writer/stats')
    return await r.json()
  } catch (e) {
    return { error: String(e) }
  }
}

// ---- 1) 看门狗：轮询渲染进程，出现卡片就点「允许 / 拒绝」 ----
const watcher = spawn(process.execPath, [path.join(HERE, 'approval-watcher.cjs'), WANT, '60'], {
  stdio: ['ignore', 'pipe', 'pipe']
})
let watcherOut = ''
watcher.stdout.setEncoding('utf8')
watcher.stdout.on('data', (c) => {
  watcherOut += c
})

// ---- 2) MCP 客户端 ----
const child = spawn(process.execPath, [script], {
  env: { ...process.env, ECCLAW_HOST_BRIDGE_FILE: bridgeFile },
  stdio: ['pipe', 'pipe', 'pipe']
})
let out = ''
child.stdout.setEncoding('utf8')
child.stdout.on('data', (c) => {
  out += c
})
child.stderr.on('data', (c) => process.stderr.write(`[stderr] ${c}`))

let seq = 0
const waiters = new Map()
function send(method, params) {
  const id = ++seq
  const payload = { jsonrpc: '2.0', id, method }
  if (params) payload.params = params
  child.stdin.write(`${JSON.stringify(payload)}\n`)
  return new Promise((resolve) => {
    const to = setTimeout(() => {
      if (waiters.delete(id)) resolve({ result: { content: [{ text: 'TIMEOUT-90s' }], isError: true } })
    }, 90000)
    waiters.set(id, (m) => { clearTimeout(to); resolve(m) })
  })
}
function pump() {
  let idx
  while ((idx = out.indexOf('\n')) >= 0) {
    const line = out.slice(0, idx).trim()
    out = out.slice(idx + 1)
    if (!line) continue
    let msg
    try {
      msg = JSON.parse(line)
    } catch {
      continue
    }
    const w = waiters.get(msg.id)
    if (w) {
      waiters.delete(msg.id)
      w(msg)
    }
  }
}
const timer = setInterval(pump, 50)
function payload(msg) {
  const text = (msg.result?.content ?? []).map((c) => c.text).join('\n')
  if (msg.result?.isError) throw new Error(`工具报错：${text}`)
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

;(async () => {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-two-stage-e2e', version: '0.1.0' }
  })
  const list = await send('tools/list', {})
  const tools = list.result?.tools ?? []
  const before = await stats()
  const tStart = new Date().toISOString() // C40 环 3：事件回放窗口起点（只收本轮事件，躲历史截断）

  await send('tools/call', { name: 'ecclaw_open_page', arguments: { url: 'http://127.0.0.1:8897/' } })

  const t0 = Date.now()
  const click = await send('tools/call', {
    name: 'ecclaw_click',
    arguments: { selector: '#btn-increment' }
  })
  const ticket = payload(click)
  const elapsed = Date.now() - t0
  const ok1 = ticket && ticket.status === 'pending' && typeof ticket.approvalId === 'string'
  console.log(`[1] ecclaw_click 返回耗时 ${elapsed}ms → ${JSON.stringify(ticket)}`)
  console.log(`    断言 status=pending 且带 approvalId = ${ok1}`)
  record('ecclaw_click 返回 pending 票据且带 approvalId', ok1, `status=${ticket?.status} approvalId=${String(ticket?.approvalId).slice(0, 40)}`)

  let final = null
  const seen = []
  for (let i = 0; i < 60; i++) {
    const rec = payload(
      await send('tools/call', {
        name: 'ecclaw_approval_status',
        arguments: { approvalId: ticket.approvalId }
      })
    )
    if (seen[seen.length - 1] !== rec?.status) {
      seen.push(rec?.status)
      console.log(`    [${((Date.now() - t0) / 1000).toFixed(1)}s] status = ${rec?.status}`)
    }
    if (rec && rec.status !== 'pending' && rec.status !== 'approved') {
      final = rec
      break
    }
    await sleep(800)
  }
  console.log(`[2] 最终票据 = ${JSON.stringify(final)}`)

  await sleep(1200)
  const after = await stats()
  watcher.kill()
  await sleep(300)
  console.log(`[3] fixture 服务端计数 before=${before.echoCount} after=${after.echoCount}`)
  console.log(`[4] 看门狗：${watcherOut.replace(/\s+/g, ' ').trim().slice(0, 400)}`)

  const expectExecuted = action !== 'deny'
  const ok2 = expectExecuted
    ? final?.status === 'executed' && after.echoCount === before.echoCount + 1
    : final?.status === 'rejected' && after.echoCount === before.echoCount
  console.log(`断言整体通过 = ${ok2}`)
  record(
    expectExecuted ? '票据终态 executed 且 fixture 计数 +1' : '票据终态 rejected 且 fixture 计数不变',
    ok2,
    `final=${final?.status} before=${before.echoCount} after=${after.echoCount}`
  )
  /* ---- C40 环 3 新增断言（只增不改）：四终态事件落盘回放 + failed / 反向 / timeout 半程场景 ----
     裁定与判据源 docs/relay/stage-1-inventory.md §6；串行单卡（approval-watcher 应答全部可见卡片，
     环 1 §5 实测），每场景恰有一张在飞卡。timeout 不实等 10min（PENDING_TIMEOUT_MS 硬编码），
     半程断言「无应答恒 pending + 计数不变」，10min→timeout 终态由环 1 run2 实测证据背书。 */
  const normEvents = (r) => (Array.isArray(r) ? r : (r?.events ?? r?.items ?? []))
  const approvalEvents = async (id) => {
    if (!id) return []
    const r = payload(await send('tools/call', {
      name: 'ecclaw_event_replay',
      arguments: { kinds: ['approval'], sinceAt: tStart, limit: 500 }
    }))
    return normEvents(r).filter(
      (e) => e?.kind === 'approval' && e?.value?.approvalId === id && e?.value?.op === 'click'
    )
  }
  const stagesOf = (evs) => evs.map((e) => e?.value?.stage).filter(Boolean).sort()
  const pollFinal = async (id, maxIters = 60) => {
    for (let i = 0; i < maxIters; i++) {
      const rec = payload(await send('tools/call', { name: 'ecclaw_approval_status', arguments: { approvalId: id } }))
      if (rec && rec.status !== 'pending' && rec.status !== 'approved') return rec
      await sleep(800)
    }
    return null
  }

  // ① 主场景（本轮模式）终态事件落盘回放：op=click 且恰 requested+终态 两条
  const wantMain = expectExecuted ? 'executed' : 'rejected'
  const evMain = await approvalEvents(ticket.approvalId)
  const stMain = stagesOf(evMain)
  record(
    `主场景落盘回放 · op=click requested+${wantMain}`,
    stMain.length === 2 && stMain.includes('requested') && stMain.includes(wantMain),
    `stages=[${stMain.join(',')}] approvalId=${ticket.approvalId}`
  )

  // ② 落盘回放与内存事件流一致（同票据同 seq 集合；replay 读盘、events_since 读内存环）
  const seqDisk = evMain.map((e) => e.seq).sort((a, b) => a - b).join(',')
  let okCons = false
  let memSeq = ''
  if (evMain.length) {
    const mem = normEvents(payload(await send('tools/call', {
      name: 'ecclaw_events_since',
      arguments: { sinceSeq: Math.min(...evMain.map((e) => e.seq)) - 1, kinds: ['approval'], limit: 200 }
    }))).filter((e) => e?.value?.approvalId === ticket.approvalId && e?.value?.op === 'click')
    memSeq = mem.map((e) => e.seq).sort((a, b) => a - b).join(',')
    okCons = memSeq === seqDisk
  }
  record('主场景 approval 事件落盘与内存 seq 一致', okCons, `disk=[${seqDisk}] mem=[${memSeq}]`)

  // ③ 反向场景（allow 轮跑 rejected / deny 轮跑 executed）⇒ 每轮都覆盖四终态
  const crossDeny = expectExecuted
  const crossWant = crossDeny ? '拒绝' : '允许'
  const beforeX = await stats()
  const wX = spawn(process.execPath, [path.join(HERE, 'approval-watcher.cjs'), crossWant, '60'], {
    stdio: ['ignore', 'pipe', 'pipe']
  })
  await sleep(400)
  const clickX = payload(await send('tools/call', { name: 'ecclaw_click', arguments: { selector: '#btn-increment' } }))
  const finalX = await pollFinal(clickX?.approvalId)
  wX.kill()
  await sleep(300)
  const afterX = await stats()
  const xOk = crossDeny
    ? finalX?.status === 'rejected' && afterX.echoCount === beforeX.echoCount
    : finalX?.status === 'executed' && afterX.echoCount === beforeX.echoCount + 1
  record(
    crossDeny ? '反向场景 rejected 终态且 fixture 计数不变' : '反向场景 executed 终态且 fixture 计数 +1',
    xOk,
    `final=${finalX?.status} before=${beforeX?.echoCount} after=${afterX?.echoCount}`
  )
  const stX = stagesOf(await approvalEvents(clickX?.approvalId))
  const crossTerm = crossDeny ? 'rejected' : 'executed'
  record(
    `反向场景落盘回放 · op=click requested+${crossTerm}`,
    stX.length === 2 && stX.includes('requested') && stX.includes(crossTerm),
    `stages=[${stX.join(',')}]`
  )

  // ④ failed 场景：批准 + 不存在 selector → 执行器抛错 → failed，计数不变
  const beforeF = await stats()
  const wF = spawn(process.execPath, [path.join(HERE, 'approval-watcher.cjs'), '允许', '60'], {
    stdio: ['ignore', 'pipe', 'pipe']
  })
  await sleep(400)
  const clickF = payload(await send('tools/call', { name: 'ecclaw_click', arguments: { selector: '#ghost-c40-not-exist' } }))
  const finalF = await pollFinal(clickF?.approvalId)
  wF.kill()
  await sleep(300)
  const afterF = await stats()
  record(
    'failed 场景票据终态 failed 且 fixture 计数不变',
    finalF?.status === 'failed' && afterF.echoCount === beforeF.echoCount,
    `final=${finalF?.status} before=${beforeF?.echoCount} after=${afterF?.echoCount}`
  )
  const stF = stagesOf(await approvalEvents(clickF?.approvalId))
  record(
    'failed 场景落盘回放 · op=click requested+failed',
    stF.length === 2 && stF.includes('requested') && stF.includes('failed'),
    `stages=[${stF.join(',')}]`
  )

  // ⑤ timeout 半程（fail-closed）：无任何看门狗应答 → 票据恒 pending 且执行器从未执行
  const beforeT = await stats()
  const clickT = payload(await send('tools/call', { name: 'ecclaw_click', arguments: { selector: '#btn-increment' } }))
  let pendingKept = clickT?.status === 'pending' && !!clickT?.approvalId
  for (let i = 0; i < 6; i++) {
    await sleep(2000)
    const rec = payload(await send('tools/call', { name: 'ecclaw_approval_status', arguments: { approvalId: clickT?.approvalId } }))
    if (rec?.status !== 'pending') pendingKept = false
  }
  const afterT = await stats()
  record(
    '无应答票据恒 pending 且 fixture 计数不变（timeout 半程，10min 终态由环 1 实测背书）',
    pendingKept && afterT.echoCount === beforeT.echoCount,
    `polls=6×2s pendingKept=${pendingKept} before=${beforeT?.echoCount} after=${afterT?.echoCount}`
  )
  const stT = stagesOf(await approvalEvents(clickT?.approvalId))
  record(
    '无应答票据落盘仅 requested 无终态事件',
    stT.length === 1 && stT[0] === 'requested',
    `stages=[${stT.join(',')}]`
  )

  // 收尾：就地拒绝仍在飞票据，防其后套件的看门狗误答（环 1 §5 串行单卡坑）
  const wC = spawn(process.execPath, [path.join(HERE, 'approval-watcher.cjs'), '拒绝', '10'], { stdio: 'ignore' })
  await sleep(6000)
  wC.kill()

  const nPass = results.filter((r) => r.ok).length
  const nFail = results.length - nPass
  console.log(`断言合计：${nPass} PASS / ${nFail} FAIL`)
  clearInterval(timer)
  child.kill()
  process.exit(nFail ? 1 : 0)
})().catch((e) => {
  console.error(e)
  watcher.kill()
  child.kill()
  process.exit(1)
})
