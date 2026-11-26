// phase49 端到端：DOCX 修订日期 / XLSX 合并单元格 / XLSX 工作表保护 /
//                DOCX 图片尺寸 / PPTX 图片尺寸 / 图表次轴+类型（工具面 / 抽取）
// 用法: node phase49-e2e.cjs [hostServerPath] [bridgeFile]
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const script = process.argv[2] || path.join(USERDATA, 'openclaw', '.openclaw', 'mcp', 'host-server.mjs')
const bridgeFile = process.argv[3] || path.join(USERDATA, 'openclaw', '.openclaw', 'host-bridge.json')
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const P49 = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'phase49')
const V = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'phase4v')
const W = path.join(require('../lib/suite-paths.cjs').FIXTURES, 'phase4w')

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
  const payload = { jsonrpc: '2.0', id, method }
  if (params) payload.params = params
  child.stdin.write(`${JSON.stringify(payload)}\n`)
  return new Promise((resolve) => {
    const to = setTimeout(() => {
      if (waiters.delete(id)) resolve({ result: { content: [{ text: 'TIMEOUT-90s' }] }, isError: true })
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
    try {
      const m = JSON.parse(line)
      if (m.id !== undefined && waiters.has(m.id)) waiters.get(m.id)(m)
    } catch {}
  }
}
child.stdout.on('data', pump)
const call = async (name, args) => {
  const r = await send('tools/call', { name, arguments: args })
  try { return JSON.parse(r.result?.content?.[0]?.text ?? '{}') } catch { return {} }
}
let n = 0, fails = 0
const record = (msg, cond, detail) => {
  n++
  console.log(`[*] ${cond ? 'PASS' : 'FAIL'} · ${msg} · ${detail ?? ''}`)
  if (!cond) fails++
}
async function preview(src, tag) {
  const name = 'ecclaw-phase49-' + tag
  fs.mkdirSync(LIB_DIR, { recursive: true })
  fs.writeFileSync(path.join(LIB_DIR, name), fs.readFileSync(src))
  const r = await call('ecclaw_document_preview', { name })
  return String(r?.text ?? '')
}

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase49-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) DOCX 修订日期 ---------- */
  const rev = await preview(`${P49}/rev.docx`, 'rev.docx')
  record('插入修订带日期', rev.includes('[修订+alice(2026-11-01T08:30:00Z): INS_BODY_TEXT]'))
  record('删除修订带日期', rev.includes('[修订-bob(2026-11-02T09:00:00Z): DEL_BODY_TEXT]'))
  record('修订标记仍是 2 个', (rev.match(/\[修订[+-]/g) || []).length === 2, `count=${(rev.match(/\[修订[+-]/g) || []).length}`)

  /* ---------- 2) 红线：无 w:date → 旧口径逐字不变 ---------- */
  const revNo = await preview(`${P49}/rev_nodate.docx`, 'rev-nodate.docx')
  record('红线 · 无日期的插入修订仍是旧口径', revNo.includes('[修订+alice: INS_BODY_TEXT]'))
  record('红线 · 无日期的删除修订仍是旧口径', revNo.includes('[修订-bob: DEL_BODY_TEXT]'))
  record('红线 · 无日期时不得出现括号日期', !revNo.includes('(2026-'))

  /* ---------- 3) XLSX 合并单元格 + 工作表保护 ---------- */
  const mg = await preview(`${P49}/merged.xlsx`, 'merged.xlsx')
  record('合并区域逐个列出', mg.includes('[合并单元格] A1:B2 · C5:E5'))
  record('受保护的工作表在表头标注', mg.includes('[工作表 S1(受保护)]'))
  record('合并单元格行跟在工作表数据之后', mg.indexOf('[合并单元格]') > mg.indexOf('MERGED_TOP'))
  const many = await preview(`${P49}/manymerge.xlsx`, 'manymerge.xlsx')
  record('超过 30 处只报总数', many.includes('...(共35处)'))
  record('截断后只列 30 处', (many.match(/[A-Z]+\d+:[A-Z]+\d+/g) || []).length === 30, `count=${(many.match(/[A-Z]+\d+:[A-Z]+\d+/g) || []).length}`)

  /* ---------- 4) 红线：无 mergeCells / 无保护 → 不出新标记 ---------- */
  const arr = await preview(`${V}/array.xlsx`, 'array.xlsx')
  record('红线 · 无合并单元格部件不出行', !arr.includes('[合并单元格]'))
  record('红线 · 无 sheetProtection 部件不标注', !arr.includes('(受保护)'))
  record('红线 · 普通工作表表头不变', arr.includes('[工作表 数据]'))

  /* ---------- 5) DOCX 图片尺寸 ---------- */
  const pic = await preview(`${P49}/pic.docx`, 'pic.docx')
  record('DOCX 图片带显示尺寸', pic.includes('[图片: DOCX_PIC_ALT (8.89×6.67cm · 1×1px)]'))
  record('DOCX 图片仍只出一行', pic.split('\n').filter((l) => l.startsWith('[图片:')).length === 1)

  /* ---------- 6) PPTX 图片尺寸 ---------- */
  const pp = await preview(`${P49}/pic.pptx`, 'pic.pptx')
  record('PPTX 图片带显示尺寸', pp.includes('[图片: PPTX_PIC_ALT (12.7×12.7cm · 1×1px)]'))
  record('PPTX 正文仍在', pp.includes('SLIDE_ONE_TEXT'))

  /* ---------- 7) 红线：读不到尺寸 → 保持原样 ---------- */
  const picNo = await preview(`${P49}/pic_noextent.docx`, 'pic-noext.docx')
  record('红线 · DOCX 无 wp:extent → 只出 alt', picNo.split('\n').filter((l) => l.startsWith('[图片:'))[0] === '[图片: DOCX_PIC_ALT]', JSON.stringify(picNo))
  record('红线 · DOCX 无 wp:extent → 不出尺寸', !picNo.includes('cm)'))
  const ppNo = await preview(`${P49}/pic_noextent.pptx`, 'pic-noext.pptx')
  record('红线 · PPTX 无 a:ext → 只出 alt', ppNo.split('\n').filter((l) => l.startsWith('[图片:'))[0] === '[图片: PPTX_PIC_ALT]', JSON.stringify(ppNo))
  record('红线 · PPTX 无 a:ext → 不出尺寸', !ppNo.includes('cm)'))

  /* ---------- 8) 图表次轴 + 类型 ---------- */
  const combo = await preview(`${P49}/combo_full.xlsx`, 'combo-full.xlsx')
  record('组合图出类型修饰', combo.includes('[图表类型] 组合: 堆积柱形 + 折线'))
  record('次值轴标题追加在坐标轴行末', combo.includes('[坐标轴] 类别轴: CAT_AX_T · 数值轴: MAIN_VAL_AX_T · 次数值轴: SECOND_VAL_AX_T'))
  record('图表标题仍在', combo.includes('[图表: COMBO_TITLE]'))
  record('主绘制组系列不受影响', combo.includes('[图表系列] s1: c1=10, c2=20, c3=30'))
  record('次绘制组系列不受影响', combo.includes('[图表系列] l1: c1=1.1, c2=2.2, c3=3.3'))

  /* ---------- 9) 红线：单组 clustered / 无标签图 → 逐字不变 ---------- */
  const ch = await preview(`${W}/chart.xlsx`, 'chart.xlsx')
  record('红线 · 单组 clustered 图不出类型行', !ch.includes('[图表类型]'))
  record('红线 · 单根值轴不出次轴', !ch.includes('次数值轴'))
  record('红线 · 图表标签行逐字不变', ch.includes('[图表标签] 数据标签: 数值 · 图例: 底部'))
  const plainCh = await preview(`${W}/plainchart.xlsx`, 'plainchart.xlsx')
  record('红线 · 普通图不出类型行', !plainCh.includes('[图表类型]'))
  record('红线 · 普通图不出标签行', !plainCh.includes('[图表标签]'))
  record('红线 · 普通图标题仍在', plainCh.includes('[图表: 无图例探针图]'))

  console.log(`phase49 e2e: ${n - fails}/${n} 通过`)
  child.kill()
  process.exit(fails ? 1 : 0)
}
main().catch((e) => { console.error('ERROR', e); child.kill(); process.exit(1) })
