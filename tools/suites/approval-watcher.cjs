// 确认卡片看门狗：轮询渲染进程，出现 .approval-card 就点「允许」（或指定按钮），最多等 maxSec 秒。
// 用法: node approval-watcher.cjs [allow|deny] [maxSec]
// 第一百三十阶段迁入仓内：端口跟随 ECCLAW_CDP_PORT（原写死 9222 → 跑批连的是 9238，看门狗会连错实例）
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9222')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const want = process.argv[2] || '允许'
const maxSec = Number(process.argv[3] || 180)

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
  // 目标重建 / 渲染进程卡死时 send 永不回 → 必须有超时（否则看门狗会把整批跑批挂住）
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
  const target = await findAppTarget()
  const app = client(await connect(target.webSocketDebuggerUrl))
  const out = { cardSeen: false, cards: [], answered: 0 }
  const t0 = Date.now()
  let lastCard = null
  while ((Date.now() - t0) / 1000 < maxSec) {
    let card = null
    try {
      card = await app.evaluate(
        "(() => { const c=document.querySelector('.approval-card'); return c ? c.textContent.trim() : null })()"
      )
    } catch {
      /* 目标重建时重连一次即可 */
      continue
    }
    if (card && card !== lastCard) {
      lastCard = card
      const at = new Date().toISOString()
      // 只认「还带按钮」的卡片（pending）；已答复的卡片按钮已消失，不能再点
      const action = await app.evaluate(
        `(() => { const cards=[...document.querySelectorAll('.approval-card')]; const c=cards.find(c=>[...c.querySelectorAll('button')].some(b=>b.textContent.trim()==='${want}')); if(!c) return 'NO_PENDING_CARD'; const b=[...c.querySelectorAll('button')].find(b=>b.textContent.trim()==='${want}'); b.click(); return 'CLICKED' })()`
      )
      if (action === 'NO_PENDING_CARD') {
        await sleep(700)
        lastCard = null
        continue
      }
      out.cardSeen = true
      out.cards.push({ at, text: card, action })
      out.answered += action === 'CLICKED' ? 1 : 0
      if (action !== 'CLICKED') break
      await sleep(500)
      lastCard = null
      continue
    }
    await sleep(700)
  }
  console.log(JSON.stringify(out, null, 2))
  process.exit(out.cardSeen ? 0 : 3)
}

main().catch((e) => {
  console.error('watcher 失败：', e.message)
  process.exit(1)
})
