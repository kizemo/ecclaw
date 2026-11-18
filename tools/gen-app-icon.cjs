// 第八十九阶段：由用户指定源 src/logo_ec.png 生成 app 图标资源（零新增依赖）
//   源：src/logo_ec.png（600×600 RGBA 透明底，近黑 #0b0b0b 描边字形）
//   产出：resources/icon.png (512×512) / resources/icon.ico (8 尺寸) / src/brand-icon.png（与 icon.png 同字节）
//   配方：藏青方章 #04395e（rounded rect 28..483 / rx=108）作底，把源图 alpha 通道当遮罩重染纯白字形叠上去。
//   用法：node tools/gen-app-icon.cjs
const fs = require('node:fs')
const path = require('node:path')

const REPO = path.join(__dirname, '..')
const { createCanvas, loadImage } = require(path.join(REPO, 'node_modules/@napi-rs/canvas'))

const SRC = path.join(REPO, 'src/logo_ec.png')
const OUT_PNG = path.join(REPO, 'resources/icon.png')
const OUT_ICO = path.join(REPO, 'resources/icon.ico')
const OUT_BRAND = path.join(REPO, 'src/brand-icon.png')

const BADGE = { r: 4, g: 57, b: 94 }        // #04395e == --brand-badge == --accent-soft
const WHITE = { r: 255, g: 255, b: 255 }
const MASTER = 512                          // icon.png 基准边长
const BADGE_INSET = 28                      // 方章 bbox 28..483
const BADGE_RADIUS = 108                    // 256 视口 rx=54 ×2
const GLYPH_W = 400                         // 字形目标宽（方章内左右各留 28）
const ICO_SIZES = [16, 24, 32, 40, 48, 64, 128, 256]

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.arcTo(x + w, y, x + w, y + r, r)
  ctx.lineTo(x + w, y + h - r)
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r)
  ctx.lineTo(x + r, y + h)
  ctx.arcTo(x, y + h, x, y + h - r, r)
  ctx.lineTo(x, y + r)
  ctx.arcTo(x, y, x + r, y, r)
  ctx.closePath()
}

// 取源图 alpha 遮罩（只留字形轮廓，丢掉源图自带的近黑填色）
async function buildGlyphMask() {
  const img = await loadImage(SRC)
  const w = img.width, h = img.height
  const c = createCanvas(w, h)
  const ctx = c.getContext('2d')
  ctx.drawImage(img, 0, 0)
  const data = ctx.getImageData(0, 0, w, h).data
  let minX = w, minY = h, maxX = -1, maxY = -1
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 8) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }
  const gw = maxX - minX + 1, gh = maxY - minY + 1
  const mask = createCanvas(gw, gh)
  const mctx = mask.getContext('2d')
  const out = mctx.createImageData(gw, gh)
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      const si = ((y + minY) * w + (x + minX)) * 4
      const di = (y * gw + x) * 4
      out.data[di] = WHITE.r; out.data[di + 1] = WHITE.g; out.data[di + 2] = WHITE.b
      out.data[di + 3] = data[si + 3]
    }
  }
  mctx.putImageData(out, 0, 0)
  return { mask, gw, gh, bbox: [minX, minY, maxX, maxY], srcSize: [w, h] }
}

function renderIcon(size, glyph) {
  const c = createCanvas(size, size)
  const ctx = c.getContext('2d')
  const s = size / MASTER
  ctx.fillStyle = 'rgb(' + BADGE.r + ',' + BADGE.g + ',' + BADGE.b + ')'
  roundedRect(ctx, BADGE_INSET * s, BADGE_INSET * s, (MASTER - 2 * BADGE_INSET) * s, (MASTER - 2 * BADGE_INSET) * s, BADGE_RADIUS * s)
  ctx.fill()
  const targetW = GLYPH_W * s
  const targetH = (glyph.gh / glyph.gw) * targetW
  ctx.drawImage(glyph.mask, (size - targetW) / 2, (size - targetH) / 2, targetW, targetH)
  return c
}

function pngBytes(canvas) {
  if (typeof canvas.toBuffer === 'function') return canvas.toBuffer('image/png')
  return Buffer.from(canvas.encode('png'))
}

(async () => {
  const glyph = await buildGlyphMask()
  console.log('源图 ' + glyph.srcSize.join('x') + '  字形 bbox=' + glyph.bbox.join(',') + '  尺寸=' + glyph.gw + 'x' + glyph.gh)

  const masterPng = pngBytes(renderIcon(MASTER, glyph))
  fs.writeFileSync(OUT_PNG, masterPng)
  fs.writeFileSync(OUT_BRAND, masterPng)
  console.log('写入 ' + OUT_PNG + ' = ' + masterPng.length + ' B')
  console.log('写入 ' + OUT_BRAND + ' = ' + masterPng.length + ' B（同字节）')

  const entries = ICO_SIZES.map((size) => ({ size, buf: pngBytes(renderIcon(size, glyph)) }))
  const header = Buffer.alloc(6 + entries.length * 16)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(entries.length, 4)
  let offset = header.length
  entries.forEach((e, i) => {
    const o = 6 + i * 16
    header.writeUInt8(e.size >= 256 ? 0 : e.size, o)
    header.writeUInt8(e.size >= 256 ? 0 : e.size, o + 1)
    header.writeUInt8(0, o + 2)
    header.writeUInt8(0, o + 3)
    header.writeUInt16LE(1, o + 4)
    header.writeUInt16LE(32, o + 6)
    header.writeUInt32LE(e.buf.length, o + 8)
    header.writeUInt32LE(offset, o + 12)
    offset += e.buf.length
  })
  const ico = Buffer.concat([header, ...entries.map((e) => e.buf)])
  fs.writeFileSync(OUT_ICO, ico)
  console.log('写入 ' + OUT_ICO + ' = ' + ico.length + ' B  条目=' + entries.map((e) => e.size).join('/'))

  const back = await loadImage(OUT_PNG)
  const icoBuf = fs.readFileSync(OUT_ICO)
  console.log('复验 icon.png=' + back.width + 'x' + back.height +
    '  ico reserved=' + icoBuf.readUInt16LE(0) + ' type=' + icoBuf.readUInt16LE(2) + ' count=' + icoBuf.readUInt16LE(4))
  console.log('复验 ico 条目尺寸=' + entries.map((e, i) => {
    const o = 6 + i * 16
    const w = icoBuf[o] === 0 ? 256 : icoBuf[o]
    const h = icoBuf[o + 1] === 0 ? 256 : icoBuf[o + 1]
    return w + 'x' + h + '(' + icoBuf.readUInt32LE(o + 8) + 'B)'
  }).join(' '))
})().catch((e) => { console.error(e); process.exit(1); })
