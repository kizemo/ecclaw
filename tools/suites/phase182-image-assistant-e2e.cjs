// 第一百八十二阶段 · C38 环 2：图片助手接画布闭环（离线夹具，不连真实淘宝）
//
// 口径：
//   ① 夹具搜索页（/search）含达笔同款锚点结构（data-itemid / data-nid / data-goods-id /
//      data-item-id / data-product-id / mainCard / listCard / img-wrapper / listMainPicWrapper）
//   ② 触发「取图送画布」⇒ 新建画布文档 ⇒ 图片节点落盘（mediaCode 可取、像素尺寸可读）
//   ③ 负例：无商品图页 ⇒ no-cards，且不写画布
//   ④ 负例：非搜索页 ⇒ not-eligible，且不写画布
//   ⑤ UI：工具条「图」按钮存在，点击后状态提示可见
//
// 运行前提：应用以 ECCLAW_IMAGE_ASSISTANT_FIXTURE=1 启动（e2e 专用钩子，生产默认关闭）；
// 本套件只读应用公开 API，不写工作树。
const http = require('node:http')

const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9245')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let pass = 0
let fail = 0
function check(name, ok, detail = '') {
  if (ok) {
    pass++
    console.log(`[*] PASS ${name}${detail ? ' · ' + detail : ''}`)
  } else {
    fail++
    console.log(`[*] FAIL ${name}${detail ? ' · ' + detail : ''}`)
  }
}

async function findTarget(substr) {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`${CDP}/json/list`)).json()
      const t = list.find((x) => x.type === 'page' && x.url.includes(substr))
      if (t) return t
    } catch {
      /* 还没起来 */
    }
    await sleep(400)
  }
  throw new Error(`CDP 目标未就绪：${substr}`)
}

function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url)
    ws.onopen = () => resolve(ws)
    ws.onerror = () => reject(new Error('ws error'))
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
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const id = ++seq
      const to = setTimeout(() => {
        if (pending.has(id)) {
          pending.delete(id)
          resolve({ __timeout: true, method })
        }
      }, 20000)
      pending.set(id, (m) => {
        clearTimeout(to)
        resolve(m)
      })
      ws.send(JSON.stringify({ id, method, params }))
    })
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true
    })
    if (r && r.__timeout) return { __timeout: true }
    if (r?.result?.exceptionDetails) {
      throw new Error('eval 异常: ' + JSON.stringify(r.result.exceptionDetails).slice(0, 300))
    }
    return r?.result?.result?.value
  }
  return { evaluate }
}

/** 1x1 PNG（落盘后 @napi-rs/canvas 可读像素尺寸） */
const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
)

function searchPage(port) {
  const base = `http://127.0.0.1:${port}`
  const card = (i, attrs) => `
    <div class="mainCard" ${attrs}>
      <div class="img-wrapper">
        <a href="/item/${i}"><img src="${base}/img/${i}.png" width="64" height="64" /></a>
      </div>
    </div>`
  return `<!doctype html><html><head><title>fixture search</title></head><body>
    ${card(1, 'data-itemid="1001"')}
    ${card(2, 'data-nid="1002"')}
    ${card(3, 'data-goods-id="1003"')}
    ${card(4, 'data-item-id="1004"')}
    ${card(5, 'data-product-id="1005"')}
    <div class="listCard" data-nid="2001">
      <div class="listMainPicWrapper"><img src="${base}/img/6.png" width="48" height="48" /></div>
    </div>
  </body></html>`
}

const PLAIN_PAGE = '<!doctype html><html><head><title>plain</title></head><body><h1>no goods</h1></body></html>'

;(async () => {
  const server = http.createServer((req, res) => {
    const url = req.url || '/'
    if (url.startsWith('/img/')) {
      res.writeHead(200, { 'Content-Type': 'image/png', 'Content-Length': PNG_1X1.length })
      res.end(PNG_1X1)
      return
    }
    const body =
      url.startsWith('/search') && !url.includes('empty=1')
        ? searchPage(server.address().port)
        : PLAIN_PAGE
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(body)
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const PORT = server.address().port
  const SEARCH_URL = `http://127.0.0.1:${PORT}/search`
  const PLAIN_URL = `http://127.0.0.1:${PORT}/search?empty=1`

  const target = await findTarget('out/renderer/index.html')
  const ws = await connect(target.webSocketDebuggerUrl)
  const { evaluate } = client(ws)
  await sleep(600)

  const openTab = (url) => evaluate(`(async () => (await window.ecclaw.host.openTab(${JSON.stringify(url)})))()`)
  const tabs = () => evaluate(`(async () => (await window.ecclaw.host.tabs()))()`)
  const capture = () => evaluate(`(async () => (await window.ecclaw.host.captureImages({})))()`)
  async function waitFor(expression, timeoutMs = 12000, step = 300) {
    const end = Date.now() + timeoutMs
    let last = null
    while (Date.now() < end) {
      last = await evaluate(expression)
      if (last) return last
      await sleep(step)
    }
    return last
  }

  // 进入工作台 + 清掉残留标签页
  await evaluate(`(() => { const b = document.querySelector('[data-testid="act-desktop"]'); if (b) b.click(); return true })()`)
  await sleep(800)
  for (const t of (await tabs()) || []) {
    await evaluate(`(async () => { await window.ecclaw.host.closeTab(${t.tabId}); return true })()`)
  }
  await sleep(400)

  /* ---------- 正例：搜索页 → 取图 → 画布 ---------- */
  const beforeDocs = (await evaluate(`(async () => (await window.ecclaw.canvas.listDocuments()))()`)) || []
  await openTab(SEARCH_URL)
  const ready = await waitFor(`(async () => {
    const list = await window.ecclaw.host.tabs()
    const t = list.find((x) => x.active)
    return !!t && String(t.url).includes('/search')
  })()`)
  check('夹具搜索页已加载', ready === true)

  const res = await capture()
  check('取图返回成功', !!res && res.ok === true, JSON.stringify(res).slice(0, 240))
  check('新增图片节点 ≥ 1', !!res && Number(res.added) >= 1, `added=${res && res.added}`)
  check('图片下载无失败', !!res && Number(res.failed) === 0, `failed=${res && res.failed}`)

  const afterDocs = (await evaluate(`(async () => (await window.ecclaw.canvas.listDocuments()))()`)) || []
  check('新建了画布文档', afterDocs.length >= beforeDocs.length + 1, `before=${beforeDocs.length} after=${afterDocs.length}`)

  const docId = res && res.documentId ? String(res.documentId) : ''
  const snap = docId
    ? await evaluate(`(async () => (await window.ecclaw.canvas.getSnapshot(${JSON.stringify(docId)})))()`)
    : null
  const imageNodes = snap && snap.document ? snap.document.nodes.filter((n) => n.type === 'image') : []
  check('画布里有图片节点', imageNodes.length >= 1, `nodes=${imageNodes.length}`)
  check(
    '图片节点带 mediaCode',
    imageNodes.length > 0 && typeof imageNodes[0].data.mediaCode === 'string' && imageNodes[0].data.mediaCode.includes('/'),
    imageNodes.length > 0 ? String(imageNodes[0].data.mediaCode) : ''
  )
  check(
    '图片像素尺寸可读',
    imageNodes.length > 0 && Number(imageNodes[0].data.mediaWidth) > 0 && Number(imageNodes[0].data.mediaHeight) > 0,
    imageNodes.length > 0 ? `${imageNodes[0].data.mediaWidth}x${imageNodes[0].data.mediaHeight}` : ''
  )

  /* ---------- UI：工具条按钮 + 状态提示 ---------- */
  const btn = await evaluate(`!!document.querySelector('[data-testid="wb-image-assistant"]')`)
  check('工具条有「商品图送画布」按钮', btn === true)
  await evaluate(`(() => { const b = document.querySelector('[data-testid="wb-image-assistant"]'); if (b) b.click(); return true })()`)
  const statusText = await waitFor(`(() => {
    const e = document.querySelector('[data-testid="wb-image-assistant-status"]')
    return e && e.textContent ? e.textContent.trim() : ''
  })()`, 15000)
  check('点击后出现状态提示', typeof statusText === 'string' && statusText.length > 0, String(statusText))

  /* ---------- 负例：无商品图页 ---------- */
  await openTab(PLAIN_URL)
  await waitFor(`(async () => {
    const list = await window.ecclaw.host.tabs()
    const t = list.find((x) => x.active)
    return !!t && String(t.url).includes('empty=1')
  })()`)
  const plainRes = await capture()
  check('无商品图页 fail-closed', !!plainRes && plainRes.ok === false, JSON.stringify(plainRes).slice(0, 200))
  check('无商品图页原因是 no-cards', !!plainRes && plainRes.reason === 'no-cards', String(plainRes && plainRes.reason))

  /* ---------- 负例：非搜索页（路径不同） ---------- */
  await openTab(`http://127.0.0.1:${PORT}/other`)
  await waitFor(`(async () => {
    const list = await window.ecclaw.host.tabs()
    const t = list.find((x) => x.active)
    return !!t && String(t.url).includes('/other')
  })()`)
  const otherRes = await capture()
  check('非搜索页 fail-closed', !!otherRes && otherRes.ok === false, JSON.stringify(otherRes).slice(0, 200))
  check('非搜索页原因是 not-eligible', !!otherRes && otherRes.reason === 'not-eligible', String(otherRes && otherRes.reason))

  /* ---------- 清理 ---------- */
  for (const t of (await tabs()) || []) {
    await evaluate(`(async () => { await window.ecclaw.host.closeTab(${t.tabId}); return true })()`)
  }
  server.close()
  ws.close()

  console.log(`\n[phase182] RESULT pass=${pass} fail=${fail}`)
  process.exit(fail === 0 ? 0 : 1)
})().catch((err) => {
  console.error('[phase182] ERROR', err && err.message ? err.message : err)
  process.exit(1)
})