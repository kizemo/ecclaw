// phase57 端到端：DOCX 字符级强调标记 + 表格列宽 + PPTX 占位符/几何
// 用法: node phase57-e2e.cjs [hostServerPath] [bridgeFile]
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const script = process.argv[2] || path.join(USERDATA, 'openclaw', '.openclaw', 'mcp', 'host-server.mjs')
const bridgeFile = process.argv[3] || path.join(USERDATA, 'openclaw', '.openclaw', 'host-bridge.json')
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const V = require('../lib/suite-paths.cjs').FIXTURES

const child = spawn(process.execPath, [script], {
  env: { ...process.env, ECCLAW_HOST_BRIDGE_FILE: bridgeFile },
  stdio: ['pipe', 'pipe', 'pipe']
})
let out = ''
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
child.stdout.setEncoding('utf8')
child.stdout.on('data', (c) => { out += c; pump() })
child.stderr.setEncoding('utf8')
child.stderr.on('data', (c) => process.stderr.write(`[stderr] ${c}`))

const call = async (name, args) => {
  const r = await send('tools/call', { name, arguments: args })
  try { return JSON.parse(r.result?.content?.[0]?.text ?? '{}') } catch { return {} }
}
let n = 0
let fails = 0
const record = (msg, cond, detail) => {
  n++
  console.log(`[*] ${cond ? 'PASS' : 'FAIL'} · ${msg} · ${detail ?? ''}`)
  if (!cond) fails++
}
async function preview(src, tag) {
  const name = 'ecclaw-phase57-' + tag
  fs.mkdirSync(LIB_DIR, { recursive: true })
  fs.writeFileSync(path.join(LIB_DIR, name), fs.readFileSync(src))
  const r = await call('ecclaw_document_preview', { name })
  return String(r?.text ?? '')
}

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase57-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)

  /* ---------- 1) DOCX 字符级强调（合成 Word 文档） ---------- */
  const v04 = await preview(`${V}/phase57/synthetic-v04-qa-report.docx`, 'v04.docx')
  record('合成 DOCX · 蓝/红/灰等色名标记都在',
    v04.includes('[蓝字]') && v04.includes('[红字]') && v04.includes('[灰字]'),
    `蓝=${(v04.match(/\[蓝字\]/g) || []).length} 红=${(v04.match(/\[红字\]/g) || []).length} 灰=${(v04.match(/\[灰字\]/g) || []).length}`)
  record('合成 DOCX · 白色文字不出标记（负例）', !v04.includes('[白字]'))
  record('合成 DOCX · 只出色名不漏 hex', !/\[(?:[0-9A-Fa-f]{6})\]/.test(v04))
  record('合成 DOCX · 标题行标注入射在行尾',
    v04.split('\n').includes('**合成示例医疗器械专营店** [蓝字·字号18pt] [段落格式: 居中]'))

  /* ---------- 2) 颜色 + 下划线 + 标点不留脏空格 ---------- */
  const easy = await preview('F:/soft/09hardware/易网络系列EG105GW产品EG_3.0 B11P35/易网络产品升级教程.docx', 'easy.docx')
  record('真实 DOCX · 红色标题标记', easy.split('\n').includes('**WEB升级** [红字·字号15pt]'))
  record('真实 DOCX · 下划线与颜色合并成 [蓝字·下划线]', easy.includes('[蓝字·下划线]'))
  record('真实 DOCX · 标记后紧跟标点不留空格', easy.includes('**注意**[红字]:有新版本的时候'), '标点前不应有空格')

  /* ---------- 3) DOCX 表格列宽 ---------- */
  record('合成 DOCX · 表格列宽行', v04.includes('[表格列宽] 5.08cm · 5.08cm · 5.08cm'))
  const ctrl = await preview(`${V}/phase56/ctrl56.docx`, 'ctrl56.docx')
  record('DOCX 夹具 · ctrl56 出表格列宽行', ctrl.includes('[表格列宽] 7.62cm · 7.62cm'))
  record('DOCX 夹具 · ctrl56 表格内容逐字不变', ctrl.includes('| h1 | h2 |') && ctrl.includes('| a | b |'))

  /* ---------- 4) 红线：para.docx 逐字不变（无字符级属性、无表格） ---------- */
  const para = await preview(`${V}/phase56/para.docx`, 'para.docx')
  record('红线 · para.docx 段落格式标记照旧', para.includes('本段居中 [段落格式: 居中]'))
  record('红线 · para.docx 不出字符级标记', !/\[(?:蓝|红|绿|灰|橙|黄|青|紫|粉|黑|白)字\]/.test(para))
  record('红线 · para.docx 不出表格列宽行', !para.includes('[表格列宽]'))

  /* ---------- 5) 既有夹具不误出 ---------- */
  const sect = await preview(`${V}/phase50/sect.docx`, 'sect.docx')
  record('既有 DOCX 夹具 sect 不误出字符标记', !/\[(?:蓝|红|绿|灰|橙|黄)字\]/.test(sect))
  const theme = await preview(`${V}/phase52/theme.docx`, 'theme.docx')
  record('既有 DOCX 夹具 theme 不误出字符标记', !/\[(?:蓝|红|绿|灰|橙|黄)字\]/.test(theme))

  /* ---------- 6) PPTX 占位符 + 几何 ---------- */
  const master = await preview(`${V}/phase4w/master.pptx`, 'master.pptx')
  record('PPTX · 标题/正文占位符类型', master.split('\n').includes('母版探针标题 [占位符: 标题]') &&
    master.split('\n').includes('母版探针正文 [占位符: 对象]'))
  const bodypr = await preview(`${V}/phase56/bodypr.pptx`, 'bodypr.pptx')
  record('PPTX · 形状几何（位置/尺寸 cm）', bodypr.split('\n').includes('竖排标题 [几何: 位置:2.54×2.54cm · 尺寸:5.08×7.62cm]'))
  const st4k = await preview(`${V}/struct4k.pptx`, 'struct4k.pptx')
  record('PPTX · 表格 Markdown 未被几何标记破坏', st4k.includes('| --- | --- | --- |') && st4k.includes('[占位符: 标题]'))

  console.log(`\n${n - fails}/${n} 通过`)
  child.kill()
  process.exit(fails === 0 ? 0 : 1)
}
main().catch((e) => { console.error(e); child.kill(); process.exit(1) })
