'use strict'

/**
 * 夹具包的运行时入口（协议自测用；不随应用分发）。
 * 形状对齐 ecclaw 平台包运行时：导出 manifest / tools / execute。
 */
const manifest = require('./manifest.json')

const tools = [
  {
    name: 'fixture_read_detail',
    label: '读取商品详情',
    description: '夹具实现：读取商品详情',
    parameters: { type: 'object', properties: {}, additionalProperties: false }
  }
]

async function execute(name) {
  return { name, note: 'fixture' }
}

module.exports = { manifest, tools, execute }
