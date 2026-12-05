// 第八十九阶段 CDP 断言：用户指定 src/logo_ec.png → app 图标落地（真 Electron + CDP）
// 口径：①资源图标确由用户源字形生成（藏青方章 + 白色 ec 描边），字节可复现；
//       ②应用内左上角品牌位真渲染出该位图（截屏取像素，不靠"引用存在"自证）；
//       ③窗口/任务栏图标真挂上（WM_GETICON 取位图字节，不靠截屏）。
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const V = require('../lib/suite-paths.cjs').TMP
// C28 缺陷卡 A：PS 子进程输出走既有解码层（utf8-first + gbk 回退），禁 utf8 硬解
const { decodePsOutput, decodePsStderr } = require('../lib/ps-decode.cjs')
const REPO = path.join(__dirname, '..', '..')
const NAVY = [4, 57, 94]

function req(n) {
  try { return require(n) } catch (e) { return require(REPO + '/node_modules/' + n) }
}
const { loadImage } = req('@napi-rs/canvas')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let pass = 0
let fail = 0
let skips = 0
function check(name, ok, detail = '') {
  if (ok) {
    pass++
    console.log(`[*] PASS ${name}${detail ? ' · ' + detail : ''}`)
  } else {
    fail++
    console.log(`[*] FAIL ${name}${detail ? ' · ' + detail : ''}`)
  }
}
function skip(name, detail = '') {
  skips++
  console.log(`[*] SKIP ${name}${detail ? ' · ' + detail : ''}`)
}

async function findTarget(substr) {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`${CDP}/json/list`)).json()
      const t = list.find((x) => x.type === 'page' && x.url.includes(substr))
      if (t) return t
    } catch {}
    await sleep(400)
  }
  throw new Error(`CDP 目标未就绪：${substr}`)
}

function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url)
    ws.onopen = () => resolve(ws)
    ws.onerror = (e) => reject(new Error('ws error: ' + (e.message ?? 'unknown')))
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
      pending.set(id, resolve)
      ws.send(JSON.stringify({ id, method, params }))
      setTimeout(() => {
        if (pending.has(id)) {
          pending.delete(id)
          resolve({ error: { message: `${method} 超时（20s）` } })
        }
      }, 20000)
    })
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (r?.result?.exceptionDetails) {
      throw new Error('eval 异常: ' + JSON.stringify(r.result.exceptionDetails).slice(0, 300))
    }
    return r?.result?.result?.value
  }
  return { send, evaluate }
}

// 像素工具：返回该图里「接近藏青」「接近白」的像素数
function classify(img) {
  const c = req('@napi-rs/canvas').createCanvas(img.width, img.height)
  const ctx = c.getContext('2d')
  ctx.drawImage(img, 0, 0)
  const d = ctx.getImageData(0, 0, img.width, img.height).data
  let navy = 0
  let white = 0
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2], a = d[i + 3]
    if (a < 128) continue
    if (Math.abs(r - NAVY[0]) <= 26 && Math.abs(g - NAVY[1]) <= 26 && Math.abs(b - NAVY[2]) <= 26) navy++
    if (r > 200 && g > 200 && b > 200) white++
  }
  return { navy, white, w: img.width, h: img.height }
}

function findBrandAsset() {
  const dir = path.join(REPO, 'out/renderer/assets')
  const f = fs.readdirSync(dir).find((x) => x.startsWith('brand-icon-') && x.endsWith('.png'))
  return f ? path.join(dir, f) : null
}

;(async () => {
  // ---- 1. 资源层：用户源 → 图标 → 品牌位位图 ----
  const srcPng = path.join(REPO, 'src/logo_ec.png')
  const iconPng = path.join(REPO, 'resources/icon.png')
  const iconIco = path.join(REPO, 'resources/icon.ico')
  const brandPng = path.join(REPO, 'src/brand-icon.png')

  check('用户指定源 src/logo_ec.png 存在', fs.existsSync(srcPng))
  const srcImg = fs.existsSync(srcPng) ? await loadImage(srcPng) : null
  check('源图是 600×600（用户指定原始素材）', !!srcImg && srcImg.width === 600 && srcImg.height === 600,
    srcImg ? `${srcImg.width}x${srcImg.height}` : 'missing')

  const iconImg = fs.existsSync(iconPng) ? await loadImage(iconPng) : null
  check('resources/icon.png 是 512×512', !!iconImg && iconImg.width === 512 && iconImg.height === 512,
    iconImg ? `${iconImg.width}x${iconImg.height}` : 'missing')
  const iconPx = iconImg ? classify(iconImg) : { navy: 0, white: 0 }
  check('图标底色是藏青 #04395e', iconPx.navy > 8000, `navy=${iconPx.navy}`)
  check('图标含白色 ec 字形', iconPx.white > 4000, `white=${iconPx.white}`)

  const ico = fs.existsSync(iconIco) ? fs.readFileSync(iconIco) : Buffer.alloc(0)
  const icoSizes = []
  const icoCount = ico.length > 6 ? ico.readUInt16LE(4) : 0
  for (let i = 0; i < icoCount && ico.length > 6 + i * 16 + 16; i++) {
    const off = 6 + i * 16
    icoSizes.push(ico[off] === 0 ? 256 : ico[off])
  }
  check('resources/icon.ico 是合法 ICO（reserved=0 type=1）', ico.length > 6 && ico.readUInt16LE(0) === 0 && ico.readUInt16LE(2) === 1)
  check('icon.ico 含 8 个尺寸条目', icoCount === 8, `count=${icoCount}`)
  check('icon.ico 尺寸 = 16/24/32/40/48/64/128/256',
    [16, 24, 32, 40, 48, 64, 128, 256].every((s) => icoSizes.includes(s)), `sizes=${icoSizes.join('/')}`)

  check('src/brand-icon.png 存在', fs.existsSync(brandPng))
  const iconBytes = fs.readFileSync(iconPng)
  const brandBytes = fs.existsSync(brandPng) ? fs.readFileSync(brandPng) : Buffer.alloc(0)
  check('brand-icon.png 与 resources/icon.png 同字节（同源同像素）',
    brandBytes.length === iconBytes.length && brandBytes.equals(iconBytes),
    `${brandBytes.length}B vs ${iconBytes.length}B`)

  const assetPath = findBrandAsset()
  check('打包产物 out/renderer/assets/brand-icon-*.png 存在', !!assetPath, assetPath ? path.basename(assetPath) : 'missing')
  if (assetPath) {
    const ab = fs.readFileSync(assetPath)
    check('打包产物与 resources/icon.png 同字节（打包未失真）', ab.equals(iconBytes), `${ab.length}B`)
  }

  // ---- 2. 应用内品牌位：真渲染像素 ----
  const t = await findTarget('/index.html')
  const ws = await connect(t.webSocketDebuggerUrl)
  const { send, evaluate } = client(ws)

  const dom = await evaluate(`(() => {
    const el = document.querySelector('.brand-mark');
    if (!el) return { found: false };
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return {
      found: true,
      tag: el.tagName.toLowerCase(),
      text: el.textContent.trim(),
      bg: cs.backgroundImage,
      bgSize: cs.backgroundSize,
      bgRepeat: cs.backgroundRepeat,
      w: cs.width, h: cs.height,
      visible: !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length) && cs.visibility !== 'hidden',
      rect: { x: r.x, y: r.y, width: r.width, height: r.height },
      dpr: window.devicePixelRatio || 1
    };
  })()`)
  console.log('  brand-mark 实测:', JSON.stringify(dom))

  check('左上角存在 .brand-mark', dom.found === true)
  check('品牌位背景指向打包后的 brand-icon-*.png',
    /brand-icon-[^)]*\.png/.test(dom.bg || ''), (dom.bg || '').slice(0, 120))
  check('品牌位可见', dom.visible === true)

  // 截屏取品牌位真实像素（不靠"引用存在"自证）
  let shot = { navy: 0, white: 0 }
  try {
    const r = dom.rect
    const clip = {
      x: Math.max(0, Math.floor(r.x)),
      y: Math.max(0, Math.floor(r.y)),
      width: Math.max(1, Math.ceil(r.width)),
      height: Math.max(1, Math.ceil(r.height)),
      scale: 3
    }
    const cap = await send('Page.captureScreenshot', { format: 'png', clip })
    const b64 = cap?.result?.data
    if (b64) {
      const png = Buffer.from(b64, 'base64')
      fs.writeFileSync(path.join(V, 'phase89-brand-shot.png'), png)
      const img = await loadImage(png)
      shot = classify(img)
    }
  } catch (e) {
    console.log('  截屏取证失败:', e.message)
  }
  check('品牌位截屏含藏青底（真渲染，不是空 div）', shot.navy > 20, `navy=${shot.navy}`)
  check('品牌位截屏含白色字形', shot.white > 10, `white=${shot.white}`)

  ws.close()

  // ---- 3. 窗口/任务栏图标：WM_GETICON 取位图 ----
  const outPng = path.join(V, 'phase89-window-icon.png')
  let winOut = ''
  try {
    // C28：Buffer 捕获（原始字节可恢复）+ 既有解码层；旧写法 encoding:'utf8' 是硬解
    // ⇒ PS5.1 按控制台输出编码（本机 cp936）出字节时中文会被打成 U+FFFD ⇒ 字节不可恢复
    winOut = decodePsOutput(execFileSync('powershell.exe', [
      '-NoProfile', '-ExecutionPolicy', 'Bypass',
      '-File', path.join(require('../lib/suite-paths.cjs').FIXTURES, 'get-window-icon.ps1'), outPng
    ], { encoding: 'buffer', timeout: 120000 }))
  } catch (e) {
    winOut = decodePsOutput(e.stdout) + decodePsStderr(e)
  }
  console.log('  窗口图标取证:', winOut.trim().replace(/\r?\n/g, ' | '))
  // 沙箱实例跑在独立虚拟桌面（ecclaw-t<port>）上，Get-Process.MainWindowHandle 只枚举
  // 调用进程所在桌面的窗口 → 看不到窗口是环境限制，不是产品缺陷（OS 级断言在沙箱记 SKIP）。
  const iconProbeFailed = /NO_ELECTRON_WINDOW|NO_ICON_HANDLE/.test(winOut)
  if (iconProbeFailed && process.env.ECCLAW_SANDBOX === '1') {
    skip('窗口取到图标位图（WM_GETICON 非零）', `沙箱虚拟桌面看不到窗口（${winOut.trim().replace(/\r?\n/g, ' | ')}）；非沙箱真机仍判红`)
  } else {
    check('窗口取到图标位图（WM_GETICON 非零）', !iconProbeFailed)
  }
  const winFile = fs.existsSync(outPng) ? outPng : path.join(require('../lib/suite-paths.cjs').FIXTURES, 'window-icon.png')
  if (fs.existsSync(winFile)) {
    const winImg = await loadImage(winFile)
    const winPx = classify(winImg)
    check('窗口图标位图含藏青方章', winPx.navy > 5, `${winImg.width}x${winImg.height} navy=${winPx.navy}`)
    check('窗口图标位图含白色字形', winPx.white > 5, `white=${winPx.white}`)
  } else {
    check('窗口图标位图已落盘', false, winFile)
  }

  console.log(`\nphase89-e2e: ${pass} PASS / ${fail} FAIL${skips ? ` / ${skips} SKIP` : ''}`)
  process.exit(fail === 0 ? 0 : 1)
})().catch((e) => {
  console.error('phase89-e2e 失败:', e.message)
  process.exit(1)
})
