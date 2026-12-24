// E5 参考详情 OCR 端到端：固定中文小图夹具 → 上游正版 tesseract.js（本地 vendor，无网络）识别出字。
// 用法：node tools/fixtures/ecommerce/e5-ocr-e2e.mjs ；stdout 单行 JSON。
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '../../..')
const require = createRequire(import.meta.url)
const vendor = path.join(ROOT, 'resources/ecommerce/vendor/ocr')
const fixture = path.join(__dirname, 'e5-ocr-fixture.png')

async function main() {
  const ocrCore = require(path.join(ROOT, 'resources/ecommerce/core/reference-detail-ocr-core.cjs'))
  const coreExports = Object.keys(ocrCore).sort().join(',')
  const vendorReq = createRequire(path.join(vendor, 'node', 'anchor.cjs'))
  const T = vendorReq('tesseract.js')
  const worker = await T.createWorker('chi_sim', 1, {
    langPath: path.join(vendor, 'lang'),
    gzip: true,
    cacheMethod: 'none',
    logger: () => {}
  })
  let out
  try {
    out = await worker.recognize(fixture)
  } finally {
    await worker.terminate()
  }
  const text = String((out && out.data && out.data.text) || '').replace(/\s+/g, '')
  return {
    ok: true,
    text,
    containsExpected: text.includes('密封') || text === '空调密封圈',
    exact: text === '空调密封圈',
    confidence: out && out.data ? out.data.confidence : null,
    fixtureBytes: fs.statSync(fixture).size,
    coreExports,
    limits: ocrCore.LIMITS,
    apiTypes: ['LIMITS', 'flattenLines', 'findStop', 'mapStopToPage'].every((k) => k in ocrCore)
  }
}

main().then((res) => {
  console.log(JSON.stringify(res))
}, (err) => {
  console.log(JSON.stringify({ ok: false, error: String((err && err.stack) || err) }))
  process.exit(1)
})
