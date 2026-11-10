#!/usr/bin/env node
/**
 * 选题普查工具（ecclaw 第六十九阶段起固化）
 *
 * 用途：以前每轮选题都要手写一份探针脚本，逐轴试、逐轴过期。
 *       这个工具把「语料现状 + 结构元素频次 + 候选轴命中」一次跑完，
 *       选题前先跑它，避免重走已证伪的老路。
 *
 * 用法：
 *   node tools/axe-census.cjs [根目录=../..]      # 默认扫 F:/soft
 *   node tools/axe-census.cjs --json out.json     # 额外落盘 JSON
 *
 * 只读：只读文件、不写语料目录、不碰真实档内容。
 */
'use strict'
const fs = require('node:fs')
const path = require('node:path')

const ROOT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'F:/soft'
const JSON_OUT = (() => {
  const i = process.argv.indexOf('--json')
  return i >= 0 ? process.argv[i + 1] : null
})()

const SKIP = new Set([
  'node_modules', '.git', 'AppData', 'dist', 'build', 'out', 'tsout',
  '$RECYCLE.BIN', 'System Volume Information', '.pnpm-store'
])

const byExt = { docx: [], xlsx: [], pptx: [], pdf: [] }
;(function walk(d) {
  let es
  try { es = fs.readdirSync(d, { withFileTypes: true }) } catch { return }
  for (const e of es) {
    if (SKIP.has(e.name)) continue
    const p = path.join(d, e.name)
    try {
      if (fs.statSync(p).isDirectory()) walk(p)
      else {
        const m = /\.(docx|xlsx|pptx|pdf)$/i.exec(e.name)
        if (m) byExt[m[1].toLowerCase()].push(p)
      }
    } catch { /* 读不到就跳过 */ }
  }
})(ROOT)

// 同一份文件的多个副本按文件名去重（语料里常见同名多份）
function dedupe(list) {
  const m = new Map()
  for (const p of list) if (!m.has(path.basename(p))) m.set(path.basename(p), p)
  return [...m.values()]
}

function census(files, pick, topN) {
  const cnt = new Map()
  const filesHit = new Map()
  let n = 0
  for (const f of files) {
    let zip
    try { zip = unzipSync(fs.readFileSync(f)) } catch { continue }
    const parts = Object.keys(zip).filter(pick)
    if (!parts.length) continue
    n++
    const xml = parts.map((p) => strFromU8(zip[p])).join('\n')
    for (const m of xml.matchAll(/<([A-Za-z_][\w.-]*:)?([A-Za-z_][\w.-]*)/g)) {
      const local = m[2]
      cnt.set(local, (cnt.get(local) || 0) + 1)
      if (!filesHit.has(local)) filesHit.set(local, new Set())
      filesHit.get(local).add(path.basename(f))
    }
  }
  return {
    档数: n,
    元素: [...cnt]
      .sort((a, b) => b[1] - a[1])
      .slice(0, topN)
      .map(([k, v]) => ({ 元素: k, 处数: v, 档数: filesHit.get(k).size }))
  }
}

// fflate 在仓库 node_modules 里
let unzipSync, strFromU8
try {
  const ff = require('fflate')
  unzipSync = ff.unzipSync
  strFromU8 = ff.strFromU8
} catch {
  console.error('需要 fflate：pnpm i（或在仓库根目录运行本脚本）')
  process.exit(2)
}

const OUT = {
  根目录: ROOT,
  语料: {
    docx: dedupe(byExt.docx).length,
    xlsx: dedupe(byExt.xlsx).length,
    pptx: dedupe(byExt.pptx).length,
    pdf: dedupe(byExt.pdf).length
  },
  docx: census(dedupe(byExt.docx), (p) => p === 'word/document.xml', 80),
  xlsx: census(dedupe(byExt.xlsx), (p) => /^xl\/worksheets\/sheet\d+\.xml$/.test(p), 40),
  pptx: census(dedupe(byExt.pptx), (p) => /^ppt\/slides\/slide\d+\.xml$/.test(p), 40)
}

if (JSON_OUT) {
  fs.writeFileSync(JSON_OUT, JSON.stringify(OUT, null, 2), 'utf8')
  console.log(`JSON 已落盘：${JSON_OUT}`)
}
console.log(`■ 语料（${ROOT}，同名副本已去重）：`, JSON.stringify(OUT.语料))
for (const [k, label] of [['docx', 'DOCX document.xml'], ['xlsx', 'XLSX worksheets'], ['pptx', 'PPTX slides']]) {
  console.log(`\n■ ${label} 元素频次（${OUT[k].档数} 档）`)
  for (const r of OUT[k].元素) console.log(`   ${String(r.处数).padStart(7)} · ${String(r.档数).padStart(3)} 档  ${r.元素}`)
}
