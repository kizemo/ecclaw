// E4 夹具生成：用 ecclaw 自己的 XLSX 构建器写两张自造表。
// 用法：node tools/fixtures/ecommerce/e4-fixtures-build.mjs
// 产物：同目录 e4-word-roots.xlsx（关键词词根表）/ e4-market-rank.xlsx（市场排行表）。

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

const keywordSheet = {
  name: '关键词词根',
  columns: ['关键词', '搜索人气'],
  rows: [
    ['保温杯', '12000'],
    ['大容量保温杯', '8000'],
    ['儿童保温杯', '5000'],
    ['礼物保温杯', '3000'],
    ['便携保温杯', '4000'],
    ['', ''],
    ['保温杯', '9000']
  ]
}

const marketSheet = {
  name: '市场排行',
  columns: [
    '排名',
    '搜索关键词',
    '商品ID',
    '商品名称',
    '商品链接',
    '商品图片',
    '店铺名称',
    '收货人数',
    '收货人数值',
    '店铺类型',
    '入口价格',
    '入口价格值',
    '卖点',
    '数据来源'
  ],
  rows: [
    [
      1,
      '保温杯',
      '1001',
      '304不锈钢保温杯大容量',
      'https://e.com/1',
      '',
      '甲店',
      '5000+',
      '5000',
      '天猫',
      '59',
      '59',
      '24小时保温',
      '市场排行'
    ],
    [
      2,
      '儿童保温杯',
      '1002',
      '儿童吸管保温杯',
      'https://e.com/2',
      '',
      '乙店',
      '3000+',
      '3000',
      '淘宝',
      '49',
      '49',
      '防摔',
      '市场排行'
    ],
    [
      3,
      '保温杯',
      '1003',
      '便携保温杯',
      'https://e.com/3',
      '',
      '丙店',
      '2000+',
      '2000',
      '天猫',
      '39',
      '39',
      '轻便',
      '市场排行'
    ]
  ]
}

const pa = await import(pathToFileURL(path.join(ROOT, 'electron', 'main', 'platform-actions.ts')).href)

const outputs = {}
for (const [fileName, sheet] of [
  ['e4-word-roots.xlsx', keywordSheet],
  ['e4-market-rank.xlsx', marketSheet]
]) {
  const bytes = await pa.buildXlsxBytes({ fileName, sheets: [sheet] })
  const buf = Buffer.from(bytes)
  fs.writeFileSync(path.join(HERE, fileName), buf)
  outputs[fileName] = buf.byteLength
}

console.log(JSON.stringify({ ok: true, outputs }))
