// 内嵌浏览器宿主的验证用页面（本地 fixture）：
//  1) DOM 结构可读（h1 / li[data-ecclaw-item]）
//  2) 页面内 stub 掉 databank.tmall.com 的 fetch，让真实 dabi 数据查询表达式能在页面里跑通
//  3) 提供 /api/demo/echo 真实 JSON 接口 + 页面内定时请求，供 observe（网络事件通道）验证
//  4) 第十五阶段：?setcookie=NAME=VALUE 下发 cookie；页面把收到的 cookie 回显出来
//     —— 用来证明「不同 partition（店铺登录态 profile）之间的登录态互不串味」
const http = require('node:http')

const PORT = 8898

const PAGE = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>ECCLAW 宿主验证页</title>
</head>
<body>
<h1>ECCLAW 内嵌浏览器宿主验证页</h1>
<p id="ecclaw-cookie">COOKIE:__ECCLAW_COOKIE__</p>
<ul id="list">
  <li data-ecclaw-item="101">连衣裙 · 女装/连衣裙</li>
  <li data-ecclaw-item="102">T恤 · 男装/T恤</li>
  <li data-ecclaw-item="103">外套 · 男装/外套</li>
</ul>
<p><a href="/other.html">另一个页面</a> · <a href="/third.html">第三个页面</a></p>
<script>
  // 让真实 dabi 数据查询表达式（包内用 document + fetch(credentials:'include')）
  // 在页面里跑通：返回与 databank list-leaf-category 结构一致的数据。
  // 只拦截 databank，其余请求走真实网络（observe 通道需要真实响应）。
  window.__ecclawFetchCalls = []
  const realFetch = window.fetch.bind(window)
  window.fetch = async function (url, init) {
    const href = String(url)
    window.__ecclawFetchCalls.push({ url: href, method: (init && init.method) || 'GET' })
    if (href.includes('databank.tmall.com') || href.includes('/api/paasapi')) {
      const body = {
        errCode: 0,
        errMsg: 'ok',
        data: [
          { leaf: true, cateId: '101', cateName: '连衣裙', cateFullName: '女装/连衣裙', cateLevel: 3 },
          { leaf: true, cateId: '102', cateName: 'T恤', cateFullName: '男装/T恤', cateLevel: 3 }
        ]
      }
      return new Response(JSON.stringify(body), {
        status: 200,
        headers: { 'content-type': 'application/json' }
      })
    }
    return realFetch(url, init)
  }

  // observe 通道：定时打真实接口，供 CDP Network 域捕获响应体
  window.__ecclawEchoCalls = []
  async function pollEcho() {
    try {
      const r = await realFetch('/api/demo/echo?probe=' + Date.now(), { headers: { 'x-ecclaw-probe': '1' } })
      const j = await r.json()
      window.__ecclawEchoCalls.push(j)
    } catch (e) {
      window.__ecclawEchoCalls.push({ error: String(e) })
    }
  }
  window.__ecclawPollEcho = pollEcho
  setInterval(pollEcho, 1200)
</script>
</body>
</html>`

const server = http.createServer((req, res) => {
  const url = req.url || '/'
  // 第十五阶段：?setcookie=NAME=VALUE → 下发一个 cookie（模拟「在这一家店登录了」）
  const setCookie = /[?&]setcookie=([^&]+)/.exec(url)?.[1]
  const received = req.headers.cookie || ''
  if (setCookie) {
    // 默认写 persistent cookie（Max-Age=86400）—— 与第十阶段 login-state 验证同口径，
    // 才能断言「重启后登录态仍在」。?maxage=0 → session cookie（Chromium 重启即丢，仅作对照）。
    const maxAge = /[?&]maxage=(\d+)/.exec(url)?.[1]
    const attr = maxAge === '0' ? '' : `; Max-Age=${maxAge ?? 86400}`
    res.setHeader('Set-Cookie', `${setCookie}; Path=/${attr}`)
  }
  if (url.startsWith('/api/demo/echo')) {
    const body = JSON.stringify({
      ok: true,
      path: '/api/demo/echo',
      query: url.split('?')[1] || '',
      method: req.method,
      marker: 'ecclaw-observer-demo',
      seq: Date.now()
    })
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(body)
    return
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
  res.end(PAGE.replace('__ECCLAW_COOKIE__', received))
})

server.listen(PORT, '127.0.0.1', () => {
  console.log('fixture server on http://127.0.0.1:' + PORT + '/fixture.html (also /demo)')
})
