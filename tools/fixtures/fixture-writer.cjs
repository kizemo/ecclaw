// 宿主「写操作」通道的验证用页面（本地 fixture，端口 8899）：
//  1) #btn-increment —— 点击后计数 +1，并打一次真实接口 /api/writer/echo
//  2) #scroll-box —— 可滚动容器（验证 browser.scroll 的 target 语义）
//  3) #nav-link —— 指向 /writer-target（验证 browser.waitForNavigation）
const http = require('node:http')

const PORT = 8897

/** 服务端点击计数（页面刷新不清零） */
let echoCount = 0
const echoes = []

const WRITER_PAGE = `<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"><title>ECCLAW 写操作验证页</title></head>
<body>
<h1>ECCLAW 写操作验证页</h1>
<p>计数：<span id="count">0</span></p>
<button id="btn-increment" type="button">加一</button>
<div id="scroll-box" style="height:160px; overflow:auto; border:1px solid #999; width:420px">
  <div style="height:1200px">滚动容器内容<br>line2<br>line3</div>
</div>
<p><a id="nav-link" href="/writer-target">跳到目标页</a></p>
<script>
  window.__ecclawCount = 0
  window.__ecclawEchoCalls = []
  document.getElementById('btn-increment').addEventListener('click', function () {
    window.__ecclawCount += 1
    document.getElementById('count').textContent = String(window.__ecclawCount)
    fetch('/api/writer/echo?from=click&n=' + window.__ecclawCount)
      .then(function (r) { return r.json() })
      .then(function (j) { window.__ecclawEchoCalls.push(j) })
      .catch(function (e) { window.__ecclawEchoCalls.push({ error: String(e) }) })
  })
</script>
</body>
</html>`

const TARGET_PAGE = `<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"><title>ECCLAW 目标页</title></head>
<body><h1>ECCLAW 目标页</h1><p id="target">已跳转</p></body>
</html>`

const server = http.createServer((req, res) => {
  const url = req.url || '/'
  if (url.startsWith('/api/writer/stats')) {
    // 服务端计数：页面刷新不会清零，用来证明「点击真的发生过」
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ echoCount, echoes }))
    return
  }
  if (url.startsWith('/api/writer/echo')) {
    echoCount += 1
    echoes.push({ at: Date.now(), query: url.split('?')[1] || '' })
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({
      ok: true,
      path: '/api/writer/echo',
      query: url.split('?')[1] || '',
      marker: 'ecclaw-writer-demo',
      seq: Date.now()
    }))
    return
  }
  if (url.startsWith('/set-probe')) {
    // 登录态持久化验证：种一个 cookie，重启宿主后应仍在
    res.writeHead(200, {
      'content-type': 'text/html; charset=utf-8',
      'set-cookie': 'ecclaw_probe=probe-20261102; Path=/; Max-Age=86400'
    })
    res.end('<!doctype html><meta charset="utf-8"><body><div id="probe">probe 已设置</div></body>')
    return
  }
  if (url.startsWith('/api/writer/probe')) {
    // 回显浏览器带来的 cookie（验证登录态是否跨重启保留）
    const c = req.headers.cookie ?? ''
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
    res.end('<!doctype html><meta charset="utf-8"><body><div id="probe">' + c + '</div></body>')
    return
  }
  if (url.startsWith('/writer-target')) {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
    res.end(TARGET_PAGE)
    return
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
  res.end(WRITER_PAGE)
})

server.listen(PORT, '127.0.0.1', () => {
  console.log('writer fixture server on http://127.0.0.1:' + PORT + '/writer')
})
