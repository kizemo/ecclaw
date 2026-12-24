// E9 经营报告夹具生成：用 ecclaw 自己的 XLSX 构建器写三张自造表。
// 用法：node tools/fixtures/ecommerce/e9-fixtures-build.mjs [输出目录]
// 产物（默认同目录）：
//   e9-operation.xlsx         经营日报（8 列 2 行，字段可全部自动识别）
//   e9-ads.xlsx               广告投放表（7 列 2 行）
//   e9-operation-partial.xlsx 经营简表（3 列 2 行，用于缺字段 / 数据不足场景）

import { registerHooks } from 'node:module'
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
    if (
      (specifier.startsWith('./') || specifier.startsWith('../')) &&
      !/\.[a-z]+$/i.test(specifier)
    ) {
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
const OUT_DIR = path.resolve(process.argv[2] || HERE)
fs.mkdirSync(OUT_DIR, { recursive: true })

const operationSheet = {
  name: '经营日报',
  columns: ['日期', '访客数', '浏览量', '支付订单数', '支付买家数', '支付金额', '加购人数', '退款率'],
  rows: [
    ['2026-12-01', '1000', '3000', '10', '9', '1980', '120', '1.5%'],
    ['2026-12-02', '1200', '3600', '24', '20', '4600', '150', '2%']
  ]
}

const adsSheet = {
  name: '广告投放',
  columns: ['关键词', '展现量', '点击量', '花费', '支付金额', '支付订单数', 'ROI'],
  rows: [
    ['保温杯', '20000', '1000', '500', '3000', '30', '6'],
    ['大容量保温杯', '30000', '1800', '800', '6400', '64', '8']
  ]
}

const partialSheet = {
  name: '经营简表',
  columns: ['日期', '访客数', '支付金额'],
  rows: [
    ['2026-12-01', '1000', '1980'],
    ['2026-12-02', '1200', '4600']
  ]
}

const pa = await import(pathToFileURL(path.join(ROOT, 'electron', 'main', 'platform-actions.ts')).href)

const outputs = {}
for (const [fileName, sheet] of [
  ['e9-operation.xlsx', operationSheet],
  ['e9-ads.xlsx', adsSheet],
  ['e9-operation-partial.xlsx', partialSheet]
]) {
  const bytes = await pa.buildXlsxBytes({ fileName, sheets: [sheet] })
  const buf = Buffer.from(bytes)
  fs.writeFileSync(path.join(OUT_DIR, fileName), buf)
  outputs[fileName] = buf.byteLength
}

console.log(JSON.stringify({ ok: true, dir: OUT_DIR, outputs }))
