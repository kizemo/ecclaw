// E3 离线回环校验：本地夹具 HTTP 服务器 + CSV/XLSX 导出产物回读 + 自动化脚本草稿校验。
// 用法：node tools/fixtures/ecommerce/roundtrip-export-check.mjs
// 纪律：只监听 127.0.0.1 随机端口、不访问外网；产物只写 C:\Temp\ecclaw-verify\e3-export-check\；
//       stdout 输出单行 JSON，由 tools/ecommerce-selftest.cjs 解析断言。

import { registerHooks, createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'electron') {
      return {
        url:
          'data:text/javascript,' +
          encodeURIComponent(
            "export const app = { getPath: () => 'C:/Temp/ecclaw-verify/selftest-user-data', getAppPath: () => process.cwd() }"
          ),
        shortCircuit: true
      }
    }
    if (specifier.startsWith('./') && !/\.[a-z]+$/i.test(specifier)) {
      try {
        return nextResolve(`${specifier}.ts`, context)
      } catch {
        /* 落到默认解析 */
      }
    }
    return nextResolve(specifier, context)
  }
})

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..', '..', '..')
const OUT_DIR = 'C:/Temp/ecclaw-verify/e3-export-check'

const require = createRequire(import.meta.url)
const collector = require(path.join(ROOT, 'resources', 'ecommerce', 'core', 'collector.cjs'))
const { start } = require(path.join(HERE, 'collector-fixture-server.cjs'))

const result = { ok: false, export: {}, scripts: {}, fixtures: {}, files: {} }

try {
  const pa = await import(pathToFileURL(path.join(ROOT, 'electron', 'main', 'platform-actions.ts')).href)
  const dp = await import(pathToFileURL(path.join(ROOT, 'electron', 'main', 'document-preview.ts')).href)
  const as = await import(pathToFileURL(path.join(ROOT, 'electron', 'main', 'automation-scripts.ts')).href)
  const buildCsvContent = pa.buildCsvContent
  const buildXlsxBytes = pa.buildXlsxBytes
  const extractXlsxFirstSheetFromBytes = dp.extractXlsxFirstSheetFromBytes
  const checkAutomationScriptDraft = as.checkAutomationScriptDraft

  /* ---------- 1. 导出产物回读（CSV / XLSX） ---------- */
  const rankFixture = JSON.parse(fs.readFileSync(path.join(HERE, 'sycm-market-rank.json'), 'utf8'))
  const rankRows = collector.extractSycmMarketRankRows(rankFixture)
  const csvReq = collector.buildExportRequest('sycm-market-rank', rankRows.rows, { format: 'csv' })
  const xlsxReq = collector.buildExportRequest('sycm-market-rank', rankRows.rows, { format: 'xlsx' })

  fs.mkdirSync(OUT_DIR, { recursive: true })

  const xlsxBytes = await buildXlsxBytes(xlsxReq.input.workbooks[0])
  const xlsxBuf = Buffer.from(xlsxBytes)
  const xlsxPath = path.join(OUT_DIR, 'sycm-market-rank.xlsx')
  fs.writeFileSync(xlsxPath, xlsxBuf)
  const back = await extractXlsxFirstSheetFromBytes(xlsxBuf)

  const csv = String(await buildCsvContent(csvReq.input.tables[0]))
  const csvPath = path.join(OUT_DIR, 'sycm-market-rank.csv')
  fs.writeFileSync(csvPath, csv, 'utf8')
  const csvHasBom = csv.charCodeAt(0) === 0xfeff
  const csvNoBom = csvHasBom ? csv.slice(1) : csv
  const csvLines = csvNoBom.split(/\r\n/)
  if (csvLines.length && csvLines[csvLines.length - 1] === '') csvLines.pop()

  result.export = {
    xlsx: {
      ok: !!back && Array.isArray(back.rows),
      sheetName: back && back.sheetName != null ? back.sheetName : null,
      columns: back && Array.isArray(back.columns) ? back.columns : [],
      rows: back && Array.isArray(back.rows) ? back.rows : [],
      truncated: !!(back && back.truncated),
      bytes: xlsxBuf.length,
      expectedColumns: collector.SYCM_MARKET_RANK_COLUMNS
    },
    csv: {
      bom: csvHasBom,
      header: csvLines[0] || '',
      lines: csvLines.length,
      bytes: Buffer.byteLength(csv, 'utf8'),
      expectedColumns: collector.SYCM_MARKET_RANK_COLUMNS,
      rowCount: rankRows.count
    }
  }
  result.files = {
    dir: OUT_DIR,
    xlsx: { path: xlsxPath, bytes: fs.existsSync(xlsxPath) ? fs.statSync(xlsxPath).size : 0 },
    csv: { path: csvPath, bytes: fs.existsSync(csvPath) ? fs.statSync(csvPath).size : 0 }
  }

  /* ---------- 2. 自动化脚本草稿校验（真实校验器） ---------- */
  for (const id of ['ecommerce-sycm-keywords', 'ecommerce-taobao-sales-top', 'ecommerce-reference-detail']) {
    const p = path.join(ROOT, 'resources', 'automation-scripts', id + '.json')
    const raw = JSON.parse(fs.readFileSync(p, 'utf8'))
    const chk = checkAutomationScriptDraft(raw)
    result.scripts[id] = {
      ok: chk.ok === true && !!(chk.script && chk.script.id === id),
      errors: chk.errors,
      warnings: chk.warnings,
      stepCount: Array.isArray(raw.steps) ? raw.steps.length : 0
    }
  }

  /* ---------- 3. 本地夹具 HTTP 服务器回环 ---------- */
  const server = await start(0)
  try {
    const base = server.url
    const getText = async (p) => {
      const r = await fetch(base + p)
      return { status: r.status, contentType: r.headers.get('content-type') || '', text: await r.text() }
    }

    const kwRes = await getText('/api/sycm-keywords.json')
    const kw = collector.extractSycmKeywordRows(kwRes.text)
    const rankRes = await getText('/api/sycm-market-rank.json')
    const rankParsed = collector.extractSycmMarketRankRows(rankRes.text)
    const salesRes = await getText('/api/taobao-sales-top.json')
    const sales = collector.extractSalesTopRows(salesRes.text)
    const skuRes = await getText('/api/sku-raw.json')
    const sku = collector.normalizeSkuSnapshot(JSON.parse(skuRes.text))
    const netHtmlRes = await getText('/pages/collector-network.html')
    const netTable = collector.extractTableRows(netHtmlRes.text, 'sales-top')
    const verifyRes = await getText('/pages/collector-verify.html')
    const verifyState = collector.detectPageState({ html: verifyRes.text })
    const loginRes = await getText('/pages/collector-login.html')
    const loginState = collector.detectPageState({ html: loginRes.text })
    const refHtmlRes = await getText('/pages/reference-detail.html')
    const refHtmlCapture = collector.captureReferenceDetail({ html: refHtmlRes.text })
    const refJsonRes = await getText('/api/reference-detail.json')
    const refJsonCapture = collector.captureReferenceDetail(JSON.parse(refJsonRes.text))
    const missing = await getText('/nope')

    result.fixtures = {
      statuses: { keywords: kwRes.status, rank: rankRes.status, network: netHtmlRes.status, missing: missing.status },
      sycmKeywords: { ok: kw.ok, count: kw.count },
      sycmMarketRank: { ok: rankParsed.ok, count: rankParsed.count, filteredOut: rankParsed.filteredOut },
      salesTop: { ok: sales.ok, count: sales.count, filteredOut: sales.filteredOut },
      table: {
        ok: netTable.ok,
        matchedBy: netTable.matchedBy,
        count: netTable.count,
        filteredOut: netTable.filteredOut,
        source: netTable.rows && netTable.rows[0] ? netTable.rows[0].数据来源 : null,
        buyersValue: netTable.rows && netTable.rows[0] ? netTable.rows[0].收货人数值 : null
      },
      verifyState: verifyState.state,
      loginState: loginState.state,
      refHtml: {
        blockCount: Array.isArray(refHtmlCapture.blocks) ? refHtmlCapture.blocks.length : 0,
        assetUrls: (refHtmlCapture.assets || []).map((a) => a.url),
        text: (refHtmlCapture.blocks || []).map((b) => b.text || '').join('\n'),
        completeness: refHtmlCapture.completeness
      },
      refJson: {
        completeness: refJsonCapture.completeness,
        blockCount: refJsonCapture.blocks.length,
        assetCount: refJsonCapture.assets.length,
        warnings: refJsonCapture.warnings,
        untrusted: refJsonCapture.untrusted === true,
        sourceMode: refJsonCapture.source && refJsonCapture.source.mode,
        blockTypes: refJsonCapture.blocks.map((b) => b.type),
        rights: refJsonCapture.rights && refJsonCapture.rights.status,
        blueprintApproval: refJsonCapture.blueprintApproval,
        assetUrls: refJsonCapture.assets.map((a) => a.url)
      },
      sku: { schema: sku.schema, axesCount: sku.axesCount, variantCount: sku.variantCount }
    }
  } finally {
    await server.close()
  }

  result.ok = true
  console.log(JSON.stringify(result))
} catch (err) {
  const out = { ok: false, error: String((err && err.stack) || err), export: result.export, scripts: result.scripts, fixtures: result.fixtures }
  console.log(JSON.stringify(out))
  process.exit(1)
}
