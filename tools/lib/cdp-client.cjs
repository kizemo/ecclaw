/**
 * CDP 客户端小工具（第一百二十六阶段入仓）。
 *
 * 之前 7 个自带实例的 GUI 套件各抄了一份 connect / client / findTarget —— 改一处要改七处。
 * 本文件抽出公共部分：
 *   - `connect(url)`：开 WebSocket
 *   - `client(ws)`：`send(method, params)` + `evaluate(expression)`
 *
 * 口径（承前几阶段的老坑）：
 *   ① `send` 一律带 15s 超时 → 超时返回 `{ __timeout: true }` 而不是永远挂着；
 *   ② `evaluate` 用 `returnByValue + awaitPromise` → 表达式里的 async 能取到结果；
 *   ③ 断言前请用「轮询等期望状态」，别只判「主区非空」。
 */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** 连接 CDP WebSocket */
function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url)
    ws.onopen = () => resolve(ws)
    ws.onerror = () => reject(new Error('ws error'))
  })
}

/**
 * 包一层 request/response。
 *
 * @param {WebSocket} ws
 * @returns {{ send: (method: string, params?: object) => Promise<any>, evaluate: (expr: string, timeoutMs?: number) => Promise<any> }}
 */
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
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const id = ++seq
      const to = setTimeout(() => {
        if (pending.has(id)) {
          pending.delete(id)
          resolve({ __timeout: true, method })
        }
      }, 15000)
      pending.set(id, (m) => {
        clearTimeout(to)
        resolve(m)
      })
      ws.send(JSON.stringify({ id, method, params }))
    })
  const evaluate = async (expression, timeoutMs = 20000) => {
    const p = send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    const r = timeoutMs
      ? await Promise.race([p, sleep(timeoutMs).then(() => ({ __timeout: true }))])
      : await p
    if (r && r.__timeout) return { __timeout: true }
    if (r?.result?.exceptionDetails) {
      throw new Error('eval 异常: ' + JSON.stringify(r.result.exceptionDetails).slice(0, 300))
    }
    return r?.result?.result?.value
  }
  return { send, evaluate }
}

/**
 * 轮询等待某条件成立（比 sleep 固定时长更抗抖动 —— AGENTS.md 跑批期抖动族 SOP）。
 *
 * @param {() => any} fn 返回真值即算成功
 * @param {number} [timeoutMs]
 * @param {number} [stepMs]
 */
async function waitFor(fn, timeoutMs = 20000, stepMs = 300) {
  const deadline = Date.now() + timeoutMs
  for (;;) {
    let v = null
    try {
      v = await fn()
    } catch {
      v = null
    }
    if (v) return v
    if (Date.now() > deadline) return null
    await sleep(stepMs)
  }
}

module.exports = { connect, client, waitFor, sleep }
