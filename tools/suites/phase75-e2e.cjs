// phase75 端到端：CSV 预览支持（真 Electron + MCP stdio）
// 用法: node phase75-e2e.cjs [host-server路径] [host-bridge.json路径]
// 默认走部署副本（注册时从仓库拷贝过去的那份）—— 忘了重新注册就会在这里现形
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const USERDATA = require('../lib/suite-paths.cjs').USERDATA
const script = process.argv[2] || path.join(USERDATA, 'openclaw', '.openclaw', 'mcp', 'host-server.mjs')
const bridgeFile = process.argv[3] || path.join(USERDATA, 'openclaw', '.openclaw', 'host-bridge.json')
const LIB_DIR = path.join(USERDATA, 'openclaw', '.openclaw', 'file-library', 'files')
const REPO_SERVER = path.join(path.join(__dirname, '..', '..'), 'resources', 'mcp', 'host-server.mjs')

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
    waiters.set(id, (m) => {
      clearTimeout(to)
      resolve(m)
    })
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
    } catch {
      /* 忽略非 JSON 行 */
    }
  }
}
child.stdout.setEncoding('utf8')
child.stdout.on('data', (c) => {
  out += c
  pump()
})
child.stderr.setEncoding('utf8')
child.stderr.on('data', (c) => process.stderr.write(`[stderr] ${c}`))

const callRaw = async (name, args) => {
  const r = await send('tools/call', { name, arguments: args })
  try {
    return JSON.parse(r.result?.content?.[0]?.text ?? '{}')
  } catch {
    return {}
  }
}
let n = 0
let fails = 0
const record = (msg, cond, detail) => {
  n++
  console.log(`[*] ${cond ? 'PASS' : 'FAIL'} · ${msg} · ${detail ?? ''}`)
  if (!cond) fails++
}
function putFixture(tag, buf) {
  fs.mkdirSync(LIB_DIR, { recursive: true })
  const name = 'ecclaw-phase75-' + tag
  fs.writeFileSync(path.join(LIB_DIR, name), buf)
  return name
}
async function previewBuf(tag, buf) {
  const name = putFixture(tag, buf)
  return callRaw('ecclaw_document_preview', { name })
}
const md5 = (f) => {
  try {
    return crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex')
  } catch {
    return 'missing'
  }
}
const marker = (t) => {
  const m = ((t || '').split('\n')[0] || '').match(/^\[CSV\] 编码: (.+?) · 分隔符: (.+?) · (\d+) 行 · (\d+) 列$/)
  return m ? { enc: m[1], delim: m[2], rows: Number(m[3]), cols: Number(m[4]) } : null
}

/** 手写最小 N 页 PDF（无依赖；xref 偏移算准） */
function makePdf(pages) {
  const objs = []
  const kids = []
  for (let i = 1; i <= pages; i++) kids.push(`${2 * i + 2} 0 R`)
  objs[1] = '<< /Type /Catalog /Pages 2 0 R >>'
  objs[2] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${pages} >>`
  objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  for (let i = 1; i <= pages; i++) {
    const content = `BT /F1 12 Tf 20 100 Td (PHASE75 PAGE ${i}) Tj ET`
    objs[2 * i + 2] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Resources << /Font << /F1 3 0 R >> >> /Contents ${2 * i + 3} 0 R >>`
    objs[2 * i + 3] = `<< /Length ${content.length} >>\nstream\n${content}\nendstream`
  }
  let pdf = '%PDF-1.4\n'
  const offsets = []
  for (let i = 1; i < objs.length; i++) {
    if (!objs[i]) continue
    offsets[i] = pdf.length
    pdf += `${i} 0 obj\n${objs[i]}\nendobj\n`
  }
  const maxObj = objs.length - 1
  const xrefAt = pdf.length
  pdf += `xref\n0 ${maxObj + 1}\n0000000000 65535 f \n`
  for (let i = 1; i <= maxObj; i++) pdf += `${String(offsets[i] ?? 0).padStart(10, '0')} 00000 n \n`
  pdf += `trailer\n<< /Size ${maxObj + 1} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`
  return Buffer.from(pdf, 'latin1')
}

async function main() {
  await send('initialize', {
    protocolVersion: '2024-11-11',
    capabilities: {},
    clientInfo: { name: 'ecclaw-phase75-e2e', version: '0.1.0' }
  })
  const tools = (await send('tools/list', {})).result?.tools ?? []
  record('MCP 工具数仍 = 27（本阶段不加工具）', tools.length === 27, `工具数=${tools.length}`)
  const docTool = tools.find((t) => t.name === 'ecclaw_document_preview')
  const desc = docTool?.description || ''
  record('工具说明写明支持 CSV', /XLSX \/ CSV/.test(desc), desc.slice(0, 60))
  record('工具说明写明 CSV 编码/分隔符自动识别', /CSV：编码与分隔符自动识别/.test(desc), '')
  record('部署副本 = 仓库最新（改完必须重新注册/重启才生效）',
    md5(script) === md5(REPO_SERVER), `部署=${md5(script).slice(0, 8)} 仓库=${md5(REPO_SERVER).slice(0, 8)}`)

  /* ---------- 1) 逗号 CSV ---------- */
  {
    const r = await previewBuf('comma.csv', Buffer.from('a,b,c\n1,2,3\n', 'utf8'))
    const m = marker(r.text)
    record('逗号 CSV · kind = csv', r.kind === 'csv', `kind=${r.kind}`)
    record('逗号 CSV · 标记行含编码/分隔符/行数/列数',
      !!m && m.enc === 'UTF-8' && m.delim === '逗号' && m.rows === 2 && m.cols === 3, m ? JSON.stringify(m) : 'no marker')
    record('逗号 CSV · 正文是 Markdown 表格', /\| a \| b \| c \|/.test(r.text || '') && /\| 1 \| 2 \| 3 \|/.test(r.text || ''), '')
    record('逗号 CSV · 无错误', !r.error, String(r.error))
  }
  /* ---------- 2) 竖线 CSV ---------- */
  {
    const r = await previewBuf('pipe.csv', Buffer.from('a|b|c\n1|2|3\n', 'utf8'))
    const m = marker(r.text)
    record('竖线 CSV · 分隔符识别为竖线', !!m && m.delim === '竖线', m ? JSON.stringify(m) : 'no marker')
  }
  /* ---------- 3) 分号 / 制表符 CSV ---------- */
  {
    const r1 = await previewBuf('semi.csv', Buffer.from('a;b\n1;2\n', 'utf8'))
    const r2 = await previewBuf('tab.csv', Buffer.from('a\tb\n1\t2\n', 'utf8'))
    record('分号 CSV · 分隔符识别为分号', marker(r1.text)?.delim === '分号', JSON.stringify(marker(r1.text)))
    record('制表符 CSV · 分隔符识别为制表符', marker(r2.text)?.delim === '制表符', JSON.stringify(marker(r2.text)))
  }
  /* ---------- 4) GBK 字节 ---------- */
  {
    const buf = Buffer.concat([Buffer.from('a,b\n', 'ascii'), Buffer.from([0xd6, 0xd0, 0xce, 0xc4])])
    const r = await previewBuf('gbk.csv', buf)
    const m = marker(r.text)
    record('GBK CSV · 编码识别为 GB18030', !!m && m.enc === 'GB18030', m ? JSON.stringify(m) : 'no marker')
    record('GBK CSV · 中文没变乱码', /\| 中文 \|/.test(r.text || ''), JSON.stringify((r.text || '').slice(0, 60)))
  }
  /* ---------- 5) UTF-8 BOM ---------- */
  {
    const buf = Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from('a,b\n1,2\n', 'utf8')])
    const r = await previewBuf('bom.csv', buf)
    const m = marker(r.text)
    record('BOM CSV · 编码识别为 UTF-8（含 BOM）', !!m && m.enc === 'UTF-8（含 BOM）', m ? JSON.stringify(m) : 'no marker')
    record('BOM CSV · 正文没有残留 U+FEFF', !(r.text || '').includes('\ufeff'), '')
  }
  /* ---------- 6) 引号内含分隔符与换行 ---------- */
  {
    const r = await previewBuf('quoted.csv', Buffer.from('"x,y",b\n"line1\nline2",c\n', 'utf8'))
    record('引号 CSV · 格内分隔符保留', /\| x,y \| b \|/.test(r.text || ''), JSON.stringify((r.text || '').slice(0, 80)))
    record('引号 CSV · 格内换行变 <br>', /\| line1<br>line2 \| c \|/.test(r.text || ''), JSON.stringify((r.text || '').slice(0, 120)))
  }
  /* ---------- 7) 列数不齐 ---------- */
  {
    const r = await previewBuf('ragged.csv', Buffer.from('a,b,c\n1,2\n', 'utf8'))
    const m = marker(r.text)
    record('列数不齐 · 列数取最大', !!m && m.cols === 3, m ? JSON.stringify(m) : 'no marker')
    record('列数不齐 · 缺的列补空', /\| 1 \| 2 \|  \|/.test(r.text || ''), JSON.stringify((r.text || '').slice(0, 80)))
  }
  /* ---------- 8) 空 CSV ---------- */
  {
    const r = await previewBuf('empty.csv', Buffer.alloc(0))
    record('空 CSV · kind 仍是 csv', r.kind === 'csv', `kind=${r.kind}`)
    record('空 CSV · 给「没有可抽取的文字」', /没有可抽取的文字/.test(String(r.error || '')), String(r.error))
  }
  /* ---------- 9) 真实语料（只读复制进文件库） ---------- */
  {
    const real = path.join(__dirname, '..', '..')
    let realCsv = ''
    const roots = ['F:/soft']
    for (const root of roots) {
      const stack = [root]
      while (stack.length && !realCsv) {
        const dir = stack.pop()
        let es = []
        try { es = fs.readdirSync(dir, { withFileTypes: true }) } catch { continue }
        for (const e of es) {
          if (e.name === 'node_modules' || e.name === '.git' || e.name === 'AppData') continue
          const p = path.join(dir, e.name)
          try {
            if (e.isDirectory()) stack.push(p)
            else if (/\.csv$/i.test(e.name) && fs.statSync(p).size > 1000) { realCsv = p; break }
          } catch {}
        }
      }
      if (realCsv) break
    }
    if (realCsv) {
      const name = putFixture('real.csv', fs.readFileSync(realCsv))
      const r = await callRaw('ecclaw_document_preview', { name })
      const m = marker(r.text)
      record('真实 CSV · kind = csv', r.kind === 'csv', `${path.basename(realCsv)} kind=${r.kind}`)
      record('真实 CSV · 有标记行且行列数 > 1', !!m && m.rows > 1 && m.cols > 1, m ? JSON.stringify(m) : 'no marker')
      record('真实 CSV · 正文是表格且无乱码', /\|/.test(r.text || '') && !(r.text || '').includes('\ufffd'), '')
    } else {
      record('真实 CSV · kind = csv', false, 'F:/soft 下没找到 >1KB 的 csv')
    }
  }
  /* ---------- 10) 清单模式：CSV 也进清单且 kind 正确 ---------- */
  {
    const list = await callRaw('ecclaw_document_preview', {})
    const items = Array.isArray(list) ? list : []
    const csvItems = items.filter((x) => String(x.name).endsWith('.csv'))
    record('清单模式 · CSV 在清单里', csvItems.length > 0, `csv 条数=${csvItems.length}`)
    record('清单模式 · CSV 的 kind = csv', csvItems.every((x) => x.kind === 'csv'), JSON.stringify(csvItems[0]?.kind))
  }
  /* ---------- 11) 回归：PDF 仍走原路径 ---------- */
  {
    const r = await previewBuf('three.pdf', makePdf(3))
    record('回归 · PDF · kind = pdf', r.kind === 'pdf', `kind=${r.kind}`)
    record('回归 · PDF · pages[] 长度 3', r.pages?.length === 3, `n=${r.pages?.length}`)
    record('回归 · PDF · 正文有页标记与正文', /\[第 1 页\]/.test(r.text || '') && /PHASE75 PAGE 1/.test(r.text || ''), '')
    record('回归 · PDF · 正文里没有 CSV 标记', !/\[CSV\]/.test(r.text || ''), '')
  }
  /* ---------- 12) 回归：Office 档不受影响 ---------- */
  {
    const list = await callRaw('ecclaw_document_preview', {})
    const items = Array.isArray(list) ? list : []
    const docxNames = items.map((x) => String(x.name)).filter((nm) => /\.docx$/i.test(nm))
    let docxName = ''
    let docxText = ''
    for (const nm of docxNames) {
      const g = await callRaw('ecclaw_document_preview', { name: nm })
      if ((g.text || '').trim()) { docxName = nm; docxText = g.text || ''; break }
    }
    if (docxName) {
      const g = await callRaw('ecclaw_document_preview', { name: docxName })
      record('回归 · Office 档 · kind = docx', g.kind === 'docx', `${docxName} kind=${g.kind}`)
      record('回归 · Office 档 · pages[] 为空数组', Array.isArray(g.pages) && g.pages.length === 0, '')
      record('回归 · Office 档 · 正文里没有 CSV 标记', !/\[CSV\]/.test(docxText), '')
    } else {
      record('回归 · Office 档 · kind = docx', false, '文件库里找不到非空 docx')
    }
  }

  console.log(`\n${n - fails}/${n} 通过`)
  child.kill()
  process.exit(fails === 0 ? 0 : 1)
}
main().catch((e) => {
  console.error(e)
  child.kill()
  process.exit(1)
})
