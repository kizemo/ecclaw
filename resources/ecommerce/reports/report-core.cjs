'use strict'

/**
 * E9 经营报告工作台 · 纯逻辑核心（零宿主依赖，可直接 require）。
 *
 * 结构：
 *   事实层  parseValue / sumField / avgField —— 只从输入表明细行取值，空值/非数值一律跳过；
 *   映射层  detectMapping / applyMapping —— 中文列名别名识别 + 人工校正（可置空）；
 *   指标层  buildMetrics —— 每个指标带 value/display/formula/sourceRows；缺字段 ⇒ 数据不足，不估算；
 *   报告层  buildReport —— 7 类报告模板 + 确定性诊断规则 + 行动计划 + 质量声明；
 *   渲染层  toMarkdown / toCsvRows —— 导出文本（均含来源行与数据不足清单）。
 *
 * 铁律：不联网、不接第三方接口/账号、不造数、不估算；缺失即标「数据不足」。
 */

const crypto = require('node:crypto')

const SCHEMA = 'EC_REPORT_V1'
const INSUFFICIENT = '数据不足'

const ROLES = [
  { id: 'operation', label: '经营数据' },
  { id: 'market', label: '市场排行' },
  { id: 'product', label: '商品数据' },
  { id: 'ads', label: '广告投放' },
  { id: 'competitor', label: '竞品数据' }
]

/** 规范字段（key）→ 中文标签 + 可识别列名别名（按顺序优先精确匹配） */
const FIELDS = [
  { key: 'date', label: '日期', aliases: ['日期', '统计日期', '时间', '日期范围'] },
  { key: 'keyword', label: '关键词', aliases: ['关键词', '搜索关键词', '词', '词根'] },
  { key: 'itemId', label: '商品ID', aliases: ['商品ID', '宝贝ID', '商品编号', '链接ID', '商品id'] },
  { key: 'itemName', label: '商品名称', aliases: ['商品名称', '商品标题', '宝贝名称', '标题', '商品名'] },
  { key: 'shopName', label: '店铺名称', aliases: ['店铺名称', '店铺', '卖家', '店铺名'] },
  { key: 'price', label: '价格', aliases: ['价格', '入口价格', '入口价格值', '价格值', '成交均价', '件单价', '客单价'] },
  { key: 'uv', label: '访客数', aliases: ['访客数', '访客', 'UV', '独立访客'] },
  { key: 'pv', label: '浏览量', aliases: ['浏览量', 'PV', '浏览量(PV)', '浏览次数'] },
  { key: 'impressions', label: '展现量', aliases: ['展现量', '曝光量', '展现次数', '曝光次数'] },
  { key: 'clicks', label: '点击量', aliases: ['点击量', '点击次数', '点击数'] },
  { key: 'orders', label: '支付订单数', aliases: ['支付订单数', '订单数', '支付子订单数', '成交订单数', '订单量', '成交订单'] },
  { key: 'buyers', label: '支付买家数', aliases: ['支付买家数', '买家数', '成交人数', '支付人数'] },
  { key: 'gmv', label: '支付金额', aliases: ['支付金额', '成交金额', '销售额', 'GMV', '支付金额(元)'] },
  { key: 'refund', label: '退款金额', aliases: ['退款金额', '退款'] },
  { key: 'refundRate', label: '退款率', aliases: ['退款率', '退款金额占比'] },
  { key: 'cartUsers', label: '加购人数', aliases: ['加购人数', '加购数', '加购件数'] },
  { key: 'favoriteUsers', label: '收藏人数', aliases: ['收藏人数', '收藏数'] },
  { key: 'sales', label: '销量', aliases: ['销量', '支付件数', '成交件数', '件数'] },
  { key: 'adSpend', label: '推广花费', aliases: ['花费', '消耗', '推广花费', '总花费', '花费(元)'] },
  { key: 'ctr', label: '点击率', aliases: ['点击率', 'CTR'] },
  { key: 'cpc', label: '点击单价', aliases: ['平均点击花费', '点击单价', 'PPC', 'CPC'] },
  { key: 'roi', label: '投入产出比', aliases: ['ROI', '投入产出比', '支付ROI'] },
  { key: 'cvr', label: '转化率', aliases: ['转化率', '支付转化率', 'CVR', '成交转化率'] },
  { key: 'audience', label: '人群', aliases: ['人群', '人群名称', '人群标签', '定向人群'] },
  { key: 'rank', label: '排名', aliases: ['排名', '排行'] },
  { key: 'sold30', label: '收货/月销人数', aliases: ['收货人数', '收货人数值', '月销', '月销人数'] },
  { key: 'status', label: '状态', aliases: ['状态', '计划状态'] }
]

const FIELD_BY_KEY = {}
for (const f of FIELDS) FIELD_BY_KEY[f.key] = f
const FIELD_KEYS = new Set(Object.keys(FIELD_BY_KEY))

/** 各角色「应有关键字段」（仅用于数据概况提示缺失，不阻塞计算） */
const ROLE_FIELDS = {
  operation: ['date', 'uv', 'pv', 'orders', 'buyers', 'gmv', 'sales', 'cartUsers', 'favoriteUsers', 'refund', 'refundRate'],
  market: ['rank', 'keyword', 'itemId', 'itemName', 'shopName', 'price', 'sold30'],
  product: ['itemId', 'itemName', 'price', 'sales', 'gmv', 'orders', 'uv'],
  ads: ['audience', 'keyword', 'impressions', 'clicks', 'adSpend', 'ctr', 'cpc', 'roi', 'gmv', 'orders'],
  competitor: ['keyword', 'itemName', 'shopName', 'price', 'sold30', 'rank']
}

const REPORT_TYPES = [
  { id: 'operations', label: '经营分析', description: '流量、成交与转化核心指标汇总及诊断', roles: ['operation', 'ads', 'product'] },
  { id: 'diagnosis', label: '业务诊断', description: '围绕转化、退款、投放等异常规则产出诊断与行动清单', roles: ['operation', 'ads'] },
  { id: 'review', label: '看板复盘', description: '按日期汇总趋势并复盘阶段表现', roles: ['operation', 'market'] },
  { id: 'single', label: '单品突破', description: '聚焦单品/商品表的流量、成交与价格带表现', roles: ['product', 'operation'] },
  { id: 'crowd', label: '人群计划', description: '按人群/定向维度评估投放效率与加购转化', roles: ['ads', 'operation'] },
  { id: 'opportunity', label: '产品机会', description: '结合市场排行与关键词寻找需求缺口', roles: ['market', 'competitor'] },
  { id: 'ads', label: '广告投放分析', description: '展现、点击、花费与 ROI 投放效率评估', roles: ['ads'] }
]

const RATE_FIELDS = new Set(['refundRate', 'ctr', 'cvr'])

function coreError(code, message) {
  const err = new Error(message)
  err.code = code
  return err
}

function norm(value) {
  return String(value == null ? '' : value)
    .replace(/\s+/g, '')
    .toLowerCase()
}

function roleLabelOf(role) {
  const r = ROLES.find((x) => x.id === role)
  return r ? r.label : role
}

function fieldLabelOf(key) {
  const f = FIELD_BY_KEY[key]
  return f ? f.label : key
}

/* ------------------------------ 映射层 ------------------------------ */

/**
 * 中文列名别名识别：字段 key → 命中的列名（未命中为 null）。
 * 同一列只归属一个字段（按 FIELDS 顺序先到先得），其余列进 unmapped。
 */
function detectMapping(columns) {
  const cols = Array.isArray(columns) ? columns.map((c) => String(c == null ? '' : c)) : []
  const normCols = cols.map(norm)
  const mapping = {}
  const used = new Set()
  for (const f of FIELDS) {
    mapping[f.key] = null
    for (const alias of f.aliases) {
      const na = norm(alias)
      const idx = normCols.findIndex((c, i) => c !== '' && c === na && !used.has(i))
      if (idx >= 0) {
        mapping[f.key] = cols[idx]
        used.add(idx)
        break
      }
    }
  }
  const unmapped = cols.filter((_, i) => !used.has(i))
  return { mapping, unmapped, matchedCount: used.size }
}

function patchMapping(columns, baseMapping, patch) {
  const mapping = Object.assign({}, detectMapping(columns).mapping)
  if (baseMapping && typeof baseMapping === 'object') {
    for (const [field, col] of Object.entries(baseMapping)) {
      if (!FIELD_KEYS.has(field)) continue
      if (col === null || col === undefined || col === '') mapping[field] = null
      else if (columns.includes(String(col))) mapping[field] = String(col)
    }
  }
  if (patch && typeof patch === 'object') {
    for (const [field, col] of Object.entries(patch)) {
      if (!FIELD_KEYS.has(field)) throw coreError('FIELD_INVALID', `字段名不合法：${field}`)
      if (col === null || col === undefined || col === '') {
        mapping[field] = null
        continue
      }
      const c = String(col)
      if (!columns.includes(c)) throw coreError('COLUMN_INVALID', `列不存在：${c}`)
      mapping[field] = c
    }
  }
  return mapping
}

/* ------------------------------ 取值层 ------------------------------ */

function parseValue(raw) {
  if (raw === null || raw === undefined) return null
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null
  let s = String(raw).trim()
  if (!s) return null
  if (/^(-|—|--|N\/A|null)$/i.test(s)) return null
  let pct = false
  if (s.endsWith('%')) {
    pct = true
    s = s.slice(0, -1)
  }
  let mult = 1
  if (s.endsWith('万')) {
    mult = 10000
    s = s.slice(0, -1)
  } else if (s.endsWith('亿')) {
    mult = 1e8
    s = s.slice(0, -1)
  }
  s = s.replace(/[,，\s¥￥]/g, '').replace(/\+$/, '')
  const n = Number(s)
  if (!Number.isFinite(n)) return null
  const v = n * mult
  return pct ? v / 100 : v
}

function parseRate(raw) {
  const v = parseValue(raw)
  if (v === null) return null
  if (typeof raw === 'string' && raw.includes('%')) return v
  if (Math.abs(v) > 1) return v / 100
  return v
}

function formatMetricValue(value, scale) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return INSUFFICIENT
  const v = Number(value)
  if (scale === 'currency') {
    return '¥' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }
  if (scale === 'percent') return (v * 100).toFixed(2) + '%'
  if (scale === 'ratio') return v.toFixed(2)
  if (scale === 'int') return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return String(v)
}

function columnIndexOf(dataset, field) {
  const col = dataset.mapping[field]
  if (!col) return -1
  return dataset.columns.indexOf(col)
}

function sumField(dataset, field) {
  const idx = columnIndexOf(dataset, field)
  if (idx < 0) return { present: false, value: null, rows: [] }
  let sum = 0
  const rows = []
  dataset.rows.forEach((r, i) => {
    const v = parseValue(Array.isArray(r) ? r[idx] : null)
    if (v !== null) {
      sum += v
      rows.push(i + 1)
    }
  })
  if (rows.length === 0) return { present: true, value: null, rows: [] }
  return { present: true, value: sum, rows }
}

function avgField(dataset, field, rateLike) {
  const idx = columnIndexOf(dataset, field)
  if (idx < 0) return { present: false, value: null, rows: [] }
  let sum = 0
  const rows = []
  dataset.rows.forEach((r, i) => {
    const raw = Array.isArray(r) ? r[idx] : null
    const v = rateLike ? parseRate(raw) : parseValue(raw)
    if (v !== null) {
      sum += v
      rows.push(i + 1)
    }
  })
  if (rows.length === 0) return { present: true, value: null, rows: [] }
  return { present: true, value: sum / rows.length, rows }
}

function unionRows(a, b) {
  return Array.from(new Set([...(a || []), ...(b || [])])).sort((x, y) => x - y)
}

/* ------------------------------ 数据集层 ------------------------------ */

function buildDataset(input) {
  if (!input || typeof input !== 'object') throw coreError('DATASET_INVALID', '数据集格式无效')
  const role = String(input.role || '')
  if (!ROLES.some((r) => r.id === role)) throw coreError('ROLE_INVALID', `数据集角色不合法：${role}`)
  const columns = Array.isArray(input.columns) ? input.columns.map((c) => String(c == null ? '' : c)) : []
  if (columns.length === 0) throw coreError('COLUMNS_EMPTY', '数据集缺少表头列')
  if (input.rows !== undefined && !Array.isArray(input.rows)) throw coreError('ROWS_NOT_ARRAY', '数据集行不是数组')
  const rows = (Array.isArray(input.rows) ? input.rows : []).map((r) =>
    Array.isArray(r) ? r.map((x) => (x == null ? '' : String(x))) : []
  )
  const mapping = patchMapping(columns, input.mapping || null, null)
  const dataset = {
    id: String(input.id || `${role}-1`),
    role,
    roleLabel: roleLabelOf(role),
    name: String(input.name || `${roleLabelOf(role)}表`),
    columns,
    rows,
    rowCount: rows.length,
    mapping,
    unmapped: detectMapping(columns).unmapped
  }
  dataset.missingFields = (ROLE_FIELDS[role] || [])
    .filter((k) => !mapping[k])
    .map((k) => fieldLabelOf(k))
  dataset.metrics = buildMetrics(dataset)
  dataset.sha256 = datasetFingerprint(dataset)
  return dataset
}

function applyMapping(dataset, patch) {
  if (!dataset || typeof dataset !== 'object') throw coreError('DATASET_INVALID', '数据集格式无效')
  if (!Array.isArray(dataset.columns)) throw coreError('COLUMNS_EMPTY', '数据集缺少表头列')
  const mapping = patchMapping(
    dataset.columns.map((c) => String(c == null ? '' : c)),
    dataset.mapping || null,
    patch
  )
  return buildDataset(Object.assign({}, dataset, { mapping }))
}

/* ------------------------------ 指标层 ------------------------------ */

function buildMetrics(dataset) {
  const has = (f) => Boolean(dataset.mapping[f])
  const out = []

  const push = (name, label, value, rows, formula, scale, missing, insufficient) => {
    out.push({
      name,
      label,
      value: missing ? null : value,
      display: missing ? INSUFFICIENT : formatMetricValue(value, scale),
      unit: scale,
      formula,
      sourceRows: missing ? [] : rows,
      missing: Boolean(missing),
      insufficient: missing ? insufficient || [] : []
    })
  }

  const pushSum = (name, label, scale) => {
    const s = sumField(dataset, name)
    if (!s.present) return
    if (s.value === null) {
      push(name, label, null, [], `${dataset.mapping[name]} 列求和`, scale, true, [`${label}（列已映射但无有效数值）`])
      return
    }
    push(name, label, s.value, s.rows, `${dataset.mapping[name]} 列求和`, scale, false)
  }

  const pushAvg = (name, label, scale, rateLike) => {
    const a = avgField(dataset, name, rateLike)
    if (!a.present) return
    if (a.value === null) {
      push(name, label, null, [], `${dataset.mapping[name]} 列平均`, scale, true, [`${label}（列已映射但无有效数值）`])
      return
    }
    push(name, label, a.value, a.rows, `${dataset.mapping[name]} 列平均`, scale, false)
  }

  /** 缺字段原因（字段未映射 / 已映射但无有效数值） */
  const reasonOf = (names) => {
    const miss = []
    for (const n of names) {
      const label = fieldLabelOf(n)
      if (!has(n)) miss.push(label)
      else {
        const s = sumField(dataset, n)
        if (s.value === null) miss.push(`${label}（无有效数值）`)
      }
    }
    return miss
  }

  pushSum('uv', '访客数', 'int')
  pushSum('pv', '浏览量', 'int')
  pushSum('orders', '支付订单数', 'int')
  pushSum('buyers', '支付买家数', 'int')
  pushSum('gmv', '支付金额', 'currency')
  pushSum('sales', '销量', 'int')
  pushSum('cartUsers', '加购人数', 'int')
  pushSum('favoriteUsers', '收藏人数', 'int')
  pushSum('refund', '退款金额', 'currency')
  pushSum('sold30', '收货/月销人数', 'int')
  pushSum('adSpend', '推广花费', 'currency')
  pushSum('impressions', '展现量', 'int')
  pushSum('clicks', '点击量', 'int')
  if (has('price')) pushAvg('price', '平均价格', 'currency', false)

  /* 支付转化率：订单数 ÷ 访客数；缺任一侧回退到「转化率」列平均；再缺 ⇒ 数据不足 */
  if (has('cvr') || has('orders') || has('uv')) {
    const u = sumField(dataset, 'uv')
    const o = sumField(dataset, 'orders')
    if (u.value !== null && o.value !== null && u.value > 0) {
      push('cvr', '支付转化率', o.value / u.value, unionRows(u.rows, o.rows), '支付订单数合计 ÷ 访客数合计', 'percent', false)
    } else if (has('cvr')) {
      const a = avgField(dataset, 'cvr', true)
      if (a.value === null) {
        push('cvr', '支付转化率', null, [], '转化率列平均', 'percent', true, ['转化率（列已映射但无有效数值）'])
      } else {
        push('cvr', '支付转化率', a.value, a.rows, `${dataset.mapping.cvr} 列平均`, 'percent', false)
      }
    } else {
      const miss = reasonOf(['orders', 'uv'])
      if (u.present && o.present && (u.value === null || u.value === 0)) miss.push('访客数（合计为 0，无法计算）')
      push('cvr', '支付转化率', null, [], '支付订单数合计 ÷ 访客数合计', 'percent', true, miss.length ? miss : ['支付订单数', '访客数'])
    }
  }

  /* 客单价：支付金额 ÷ 支付买家数（缺买家数回退订单数） */
  if (has('gmv') || has('buyers') || has('orders')) {
    const g = sumField(dataset, 'gmv')
    const b = sumField(dataset, 'buyers')
    const o = sumField(dataset, 'orders')
    const denom = b.value !== null && b.value > 0 ? b : o.value !== null && o.value > 0 ? o : null
    if (g.value !== null && denom) {
      push(
        'aov',
        '客单价',
        g.value / denom.value,
        unionRows(g.rows, denom.rows),
        denom === b ? '支付金额合计 ÷ 支付买家数合计' : '支付金额合计 ÷ 支付订单数合计',
        'currency',
        false
      )
    } else {
      const miss = []
      if (g.value === null) miss.push(has('gmv') ? '支付金额（无有效数值）' : '支付金额')
      if (!denom) miss.push(!has('buyers') && !has('orders') ? '支付买家数/支付订单数' : '支付买家数/支付订单数（无有效数值）')
      push('aov', '客单价', null, [], '支付金额合计 ÷ 支付买家数合计', 'currency', true, miss)
    }
  }

  /* 访客价值：支付金额 ÷ 访客数 */
  if (has('gmv') || has('uv')) {
    const g = sumField(dataset, 'gmv')
    const u = sumField(dataset, 'uv')
    if (g.value !== null && u.value !== null && u.value > 0) {
      push('uvValue', '访客价值', g.value / u.value, unionRows(g.rows, u.rows), '支付金额合计 ÷ 访客数合计', 'currency', false)
    } else {
      const miss = []
      if (g.value === null) miss.push(has('gmv') ? '支付金额（无有效数值）' : '支付金额')
      if (u.value === null) miss.push(has('uv') ? '访客数（无有效数值或合计为 0）' : '访客数')
      push('uvValue', '访客价值', null, [], '支付金额合计 ÷ 访客数合计', 'currency', true, miss)
    }
  }

  /* 加购率 / 收藏率 */
  if (has('cartUsers') || has('uv')) {
    const c = sumField(dataset, 'cartUsers')
    const u = sumField(dataset, 'uv')
    if (c.value !== null && u.value !== null && u.value > 0) {
      push('cartRate', '加购率', c.value / u.value, unionRows(c.rows, u.rows), '加购人数合计 ÷ 访客数合计', 'percent', false)
    } else {
      const miss = []
      if (c.value === null) miss.push(has('cartUsers') ? '加购人数（无有效数值）' : '加购人数')
      if (u.value === null) miss.push(has('uv') ? '访客数（无有效数值或合计为 0）' : '访客数')
      push('cartRate', '加购率', null, [], '加购人数合计 ÷ 访客数合计', 'percent', true, miss)
    }
  }
  if (has('favoriteUsers') || has('uv')) {
    const f = sumField(dataset, 'favoriteUsers')
    const u = sumField(dataset, 'uv')
    if (f.value !== null && u.value !== null && u.value > 0) {
      push('favoriteRate', '收藏率', f.value / u.value, unionRows(f.rows, u.rows), '收藏人数合计 ÷ 访客数合计', 'percent', false)
    } else {
      const miss = []
      if (f.value === null) miss.push(has('favoriteUsers') ? '收藏人数（无有效数值）' : '收藏人数')
      if (u.value === null) miss.push(has('uv') ? '访客数（无有效数值或合计为 0）' : '访客数')
      push('favoriteRate', '收藏率', null, [], '收藏人数合计 ÷ 访客数合计', 'percent', true, miss)
    }
  }

  /* 退款率：优先用「退款率」列平均；否则 退款金额 ÷ 支付金额 */
  if (has('refundRate') || has('refund') || has('gmv')) {
    const a = has('refundRate') ? avgField(dataset, 'refundRate', true) : { present: false, value: null, rows: [] }
    if (a.value !== null) {
      push('refundRate', '退款率', a.value, a.rows, `${dataset.mapping.refundRate} 列平均`, 'percent', false)
    } else {
      const r = sumField(dataset, 'refund')
      const g = sumField(dataset, 'gmv')
      if (r.value !== null && g.value !== null && g.value > 0) {
        push('refundRate', '退款率', r.value / g.value, unionRows(r.rows, g.rows), '退款金额合计 ÷ 支付金额合计', 'percent', false)
      } else {
        const miss = []
        if (!has('refund') && !has('refundRate')) miss.push('退款率/退款金额')
        if (!has('gmv') && !has('refundRate')) miss.push('支付金额')
        if (has('refundRate') && a.value === null) miss.push('退款率（列已映射但无有效数值）')
        if (has('refund') && r.value === null) miss.push('退款金额（无有效数值）')
        if (has('gmv') && g.value === null) miss.push('支付金额（无有效数值）')
        push('refundRate', '退款率', null, [], '退款金额合计 ÷ 支付金额合计', 'percent', true, miss.length ? miss : ['退款率'])
      }
    }
  }

  /* 点击率：点击量 ÷ 展现量；回退「点击率」列平均 */
  if (has('ctr') || has('impressions') || has('clicks')) {
    const i = sumField(dataset, 'impressions')
    const c = sumField(dataset, 'clicks')
    if (i.value !== null && c.value !== null && i.value > 0) {
      push('ctr', '点击率', c.value / i.value, unionRows(i.rows, c.rows), '点击量合计 ÷ 展现量合计', 'percent', false)
    } else {
      const a = has('ctr') ? avgField(dataset, 'ctr', true) : { present: false, value: null, rows: [] }
      if (a.value !== null) {
        push('ctr', '点击率', a.value, a.rows, `${dataset.mapping.ctr} 列平均`, 'percent', false)
      } else {
        const miss = []
        if (!has('impressions') && !has('ctr')) miss.push('展现量/点击率')
        if (!has('clicks') && !has('ctr')) miss.push('点击量')
        if (has('ctr') && a.value === null) miss.push('点击率（列已映射但无有效数值）')
        if (has('impressions') && i.value === null) miss.push('展现量（无有效数值）')
        if (has('clicks') && c.value === null) miss.push('点击量（无有效数值）')
        push('ctr', '点击率', null, [], '点击量合计 ÷ 展现量合计', 'percent', true, miss.length ? miss : ['点击量', '展现量'])
      }
    }
  }

  /* 点击单价：推广花费 ÷ 点击量；回退「点击单价/CPC」列平均 */
  if (has('cpc') || has('adSpend') || has('clicks')) {
    const s = sumField(dataset, 'adSpend')
    const c = sumField(dataset, 'clicks')
    if (s.value !== null && c.value !== null && c.value > 0) {
      push('cpc', '点击单价', s.value / c.value, unionRows(s.rows, c.rows), '推广花费合计 ÷ 点击量合计', 'currency', false)
    } else {
      const a = has('cpc') ? avgField(dataset, 'cpc', false) : { present: false, value: null, rows: [] }
      if (a.value !== null) {
        push('cpc', '点击单价', a.value, a.rows, `${dataset.mapping.cpc} 列平均`, 'currency', false)
      } else {
        const miss = []
        if (!has('adSpend') && !has('cpc')) miss.push('推广花费/点击单价')
        if (!has('clicks') && !has('cpc')) miss.push('点击量')
        if (has('cpc') && a.value === null) miss.push('点击单价（列已映射但无有效数值）')
        if (has('adSpend') && s.value === null) miss.push('推广花费（无有效数值）')
        if (has('clicks') && c.value === null) miss.push('点击量（无有效数值）')
        push('cpc', '点击单价', null, [], '推广花费合计 ÷ 点击量合计', 'currency', true, miss.length ? miss : ['推广花费', '点击量'])
      }
    }
  }

  /* 投入产出比：支付金额 ÷ 推广花费；回退「ROI」列平均 */
  if (has('roi') || has('adSpend') || has('gmv')) {
    const g = sumField(dataset, 'gmv')
    const s = sumField(dataset, 'adSpend')
    if (g.value !== null && s.value !== null && s.value > 0) {
      push('roi', '投入产出比', g.value / s.value, unionRows(g.rows, s.rows), '支付金额合计 ÷ 推广花费合计', 'ratio', false)
    } else {
      const a = has('roi') ? avgField(dataset, 'roi', false) : { present: false, value: null, rows: [] }
      if (a.value !== null) {
        push('roi', '投入产出比', a.value, a.rows, `${dataset.mapping.roi} 列平均`, 'ratio', false)
      } else {
        const miss = []
        if (!has('adSpend') && !has('roi')) miss.push('推广花费/投入产出比')
        if (!has('gmv') && !has('roi')) miss.push('支付金额')
        if (has('roi') && a.value === null) miss.push('投入产出比（列已映射但无有效数值）')
        if (has('adSpend') && s.value === null) miss.push('推广花费（无有效数值）')
        if (has('gmv') && g.value === null) miss.push('支付金额（无有效数值）')
        push('roi', '投入产出比', null, [], '支付金额合计 ÷ 推广花费合计', 'ratio', true, miss.length ? miss : ['支付金额', '推广花费'])
      }
    }
  }

  return out
}

/* ------------------------------ 诊断层 ------------------------------ */

function levelLabel(level) {
  if (level === 'high') return '高'
  if (level === 'warn') return '中'
  return '低'
}

function buildDiagnoses(metrics) {
  const SIGNAL_PRIORITY = ['operation', 'product', 'ads', 'market', 'competitor']
  const signals = {}
  for (const role of SIGNAL_PRIORITY) {
    for (const m of metrics) {
      if (m.role === role && !signals[m.name]) signals[m.name] = m
    }
  }
  const out = []
  const push = (code, level, title, detail, action, metricName, rows) => {
    out.push({
      code,
      level,
      levelLabel: levelLabel(level),
      title,
      detail,
      action,
      metric: metricName || null,
      sourceRows: Array.isArray(rows) ? rows : []
    })
  }

  const cvr = signals.cvr
  if (cvr && !cvr.missing) {
    if (cvr.value < 0.02) {
      push(
        'cvr_low',
        'high',
        '支付转化率偏低',
        `支付转化率 ${cvr.display} 低于 2% 参考线`,
        '检查主图/详情卖点与人群匹配度，优先优化点击后承接页与价格竞争力',
        'cvr',
        cvr.sourceRows
      )
    } else if (cvr.value >= 0.05) {
      push(
        'cvr_high',
        'info',
        '支付转化率表现良好',
        `支付转化率 ${cvr.display} 达到 5% 以上`,
        '梳理高转化来源词与人群，优先扩量并沉淀为可复用链接',
        'cvr',
        cvr.sourceRows
      )
    } else {
      push(
        'cvr_normal',
        'info',
        '支付转化率处于常见区间',
        `支付转化率 ${cvr.display} 位于 2%–5% 之间`,
        '保持当前承接页结构，围绕高转化人群做小幅放量',
        'cvr',
        cvr.sourceRows
      )
    }
    const cart = signals.cartRate
    if (cart && !cart.missing && cart.value >= 0.1 && cvr.value < 0.02) {
      push(
        'cart_abandon',
        'high',
        '加购多但成交少',
        `加购率 ${cart.display} 较高，但支付转化率仅 ${cvr.display}`,
        '针对加购人群做优惠/提醒触达，检查运费与规格选择阻力',
        'cartRate',
        cart.sourceRows
      )
    }
  }

  const refund = signals.refundRate
  if (refund && !refund.missing && refund.value > 0.05) {
    push(
      'refund_high',
      'high',
      '退款率偏高',
      `退款率 ${refund.display} 高于 5% 参考线`,
      '复核近 30 天退款原因排行，校正详情页描述与发货时效',
      'refundRate',
      refund.sourceRows
    )
  }

  const roi = signals.roi
  if (roi && !roi.missing) {
    if (roi.value < 1.5) {
      push(
        'roi_low',
        'high',
        '投放 ROI 偏低',
        `投入产出比 ${roi.display} 低于 1.5`,
        '收缩低效计划，把预算集中到 ROI ≥ 2 的定向与关键词',
        'roi',
        roi.sourceRows
      )
    } else if (roi.value >= 3) {
      push(
        'roi_healthy',
        'info',
        '投放 ROI 健康',
        `投入产出比 ${roi.display} 达到 3 以上`,
        '在保证投产的情况下逐步放量，观察边际 ROI 变化',
        'roi',
        roi.sourceRows
      )
    }
  }

  const ctr = signals.ctr
  if (ctr && !ctr.missing && ctr.value < 0.005) {
    push(
      'ctr_low',
      'warn',
      '点击率偏低',
      `点击率 ${ctr.display} 低于 0.5% 参考线`,
      '优化创意主图与标题，测试更高点击率的定向',
      'ctr',
      ctr.sourceRows
    )
  }

  if (signals.uv && !signals.gmv) {
    push(
      'gmv_missing',
      'warn',
      '有流量但缺少成交金额',
      `访客数合计 ${signals.uv.display}，但未提供支付金额列，无法评估产出`,
      '补充支付金额/订单字段后重新生成报告',
      'uv',
      signals.uv.sourceRows
    )
  }

  const missingMetrics = metrics.filter((m) => m.missing)
  if (missingMetrics.length > 0) {
    push(
      'data_insufficient',
      'warn',
      `存在 ${missingMetrics.length} 项指标数据不足`,
      `缺失项：${missingMetrics.map((m) => `${m.roleLabel}·${m.label}`).join('、')}；未做任何估算`,
      '在映射校正中补齐对应列，或从数据源导出包含该字段的报表后重新生成',
      null,
      []
    )
  }

  if (out.length === 0) {
    push(
      'baseline_steady',
      'info',
      '核心指标未触发异常规则',
      '当前提供的字段在参考区间内，未发现结构性风险',
      '保持按周复盘，持续观察指标波动',
      null,
      []
    )
  }

  return out
}

function buildActions(diagnoses) {
  const priorityOf = (level) => (level === 'high' ? '高' : level === 'warn' ? '中' : '低')
  return diagnoses
    .filter((d) => d.action)
    .map((d) => ({
      code: d.code,
      priority: priorityOf(d.level),
      title: d.title,
      text: d.action,
      basedOn: [d.code],
      sourceRows: d.sourceRows || []
    }))
}

/* ------------------------------ 报告层 ------------------------------ */

function datasetFingerprint(dataset) {
  const payload = JSON.stringify({
    role: dataset.role,
    columns: dataset.columns,
    rows: dataset.rows,
    mapping: dataset.mapping
  })
  return crypto.createHash('sha256').update(payload, 'utf8').digest('hex')
}

function reportFingerprint(report) {
  const payload = JSON.stringify({
    type: report.type,
    datasets: report.datasets.map((d) => ({ role: d.role, sha256: d.sha256 }))
  })
  return crypto.createHash('sha256').update(payload, 'utf8').digest('hex')
}

function computePeriod(datasets) {
  let start = ''
  let end = ''
  for (const ds of datasets) {
    const idx = columnIndexOf(ds, 'date')
    if (idx < 0) continue
    for (const r of ds.rows) {
      const raw = String(Array.isArray(r) ? r[idx] : '').trim()
      if (!raw) continue
      if (!start || raw < start) start = raw
      if (!end || raw > end) end = raw
    }
  }
  return start || end ? { start, end } : null
}

function computeTrend(datasets) {
  const out = []
  for (const ds of datasets) {
    const dateIdx = columnIndexOf(ds, 'date')
    if (dateIdx < 0) continue
    const sums = {}
    for (const field of ['uv', 'gmv', 'orders']) {
      const idx = columnIndexOf(ds, field)
      if (idx >= 0) sums[field] = idx
    }
    if (Object.keys(sums).length === 0) continue
    const buckets = new Map()
    ds.rows.forEach((r) => {
      const date = String(Array.isArray(r) ? r[dateIdx] : '').trim()
      if (!date) return
      const bucket = buckets.get(date) || { date, rows: [] }
      bucket.rows.push(r)
      buckets.set(date, bucket)
    })
    for (const [date, bucket] of buckets) {
      const entry = { date, role: ds.role, roleLabel: ds.roleLabel }
      for (const [field, idx] of Object.entries(sums)) {
        let total = 0
        let count = 0
        for (const r of bucket.rows) {
          const v = parseValue(r[idx])
          if (v !== null) {
            total += v
            count += 1
          }
        }
        entry[field] = count > 0 ? total : null
        if (count === 0) entry[field] = null
      }
      out.push(entry)
    }
    break
  }
  return out.sort((a, b) => String(a.date).localeCompare(String(b.date)))
}

function defaultTitle(typeDef, period, createdAt) {
  if (period && (period.start || period.end)) {
    return `${typeDef.label}报告（${period.start || '?'} ~ ${period.end || '?'}）`
  }
  return `${typeDef.label}报告（${String(createdAt).slice(0, 10)}）`
}

function buildReport(input) {
  if (!input || typeof input !== 'object') throw coreError('REPORT_INPUT_INVALID', '报告输入无效')
  const typeDef = REPORT_TYPES.find((t) => t.id === input.type)
  if (!typeDef) throw coreError('REPORT_TYPE_INVALID', `报告类型不合法：${String(input.type)}`)
  const rawDatasets = Array.isArray(input.datasets) ? input.datasets : []
  if (rawDatasets.length === 0) throw coreError('DATASETS_EMPTY', '至少需要一个数据集')
  const datasets = rawDatasets.map((d, i) =>
    buildDataset(Object.assign({}, d, { id: d && d.id ? d.id : `${(d && d.role) || 'ds'}-${i + 1}` }))
  )
  const createdAt = input.createdAt || new Date().toISOString()
  const updatedAt = input.updatedAt || createdAt
  const reportId =
    input.reportId ||
    'rp-' + Date.now().toString(36) + '-' + crypto.randomBytes(2).toString('hex')
  const period = computePeriod(datasets)
  const title = String(input.title || '').trim() || defaultTitle(typeDef, period, createdAt)

  const metrics = []
  for (const ds of datasets) {
    for (const m of ds.metrics) {
      metrics.push(
        Object.assign(
          {
            key: `${ds.role}.${m.name}`,
            role: ds.role,
            roleLabel: ds.roleLabel,
            datasetId: ds.id
          },
          m
        )
      )
    }
  }
  const diagnoses = buildDiagnoses(metrics)
  const actions = buildActions(diagnoses)
  const missingMetrics = metrics.filter((m) => m.missing)
  const quality = {
    insufficientCount: missingMetrics.length,
    insufficientFields: missingMetrics.map((m) => `${m.roleLabel}·${m.label}`),
    datasetMissingFields: datasets.map((ds) => ({
      role: ds.role,
      roleLabel: ds.roleLabel,
      name: ds.name,
      missingFields: ds.missingFields
    })),
    rowTraceable: true,
    notice:
      '所有数值均由输入表明细行汇总/计算，来源行号可回溯核对；缺失字段一律标注「数据不足」，不做估算、不联网取数。'
  }

  const report = {
    schema: SCHEMA,
    reportId,
    type: typeDef.id,
    typeLabel: typeDef.label,
    typeDescription: typeDef.description,
    title,
    notes: String(input.notes || ''),
    createdAt,
    updatedAt,
    period,
    datasets: datasets.map((ds) => ({
      id: ds.id,
      role: ds.role,
      roleLabel: ds.roleLabel,
      name: ds.name,
      columns: ds.columns,
      rowCount: ds.rowCount,
      mapping: ds.mapping,
      unmapped: ds.unmapped,
      missingFields: ds.missingFields,
      metrics: ds.metrics,
      sha256: ds.sha256
    })),
    metrics,
    trend: computeTrend(datasets),
    diagnoses,
    actions,
    quality
  }
  report.fingerprint = reportFingerprint(report)
  return report
}

/* ------------------------------ 渲染层 ------------------------------ */

function mdCell(value) {
  return String(value == null ? '' : value).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ')
}

function toMarkdown(report) {
  if (!report || typeof report !== 'object') throw coreError('REPORT_INVALID', '报告对象无效')
  const lines = []
  lines.push(`# ${report.title}`)
  lines.push('')
  lines.push(`- 报告编号：${report.reportId}`)
  lines.push(`- 报告类型：${report.typeLabel}（${report.type}）`)
  lines.push(`- 生成时间：${report.createdAt}`)
  lines.push(`- 数据区间：${report.period ? `${report.period.start} ~ ${report.period.end}` : '未提供日期字段，未计算区间'}`)
  if (report.notes) lines.push(`- 备注：${report.notes}`)
  lines.push('- 口径声明：本报告基于本机输入表纯本地计算生成，不联网取数、不接入任何第三方账号；指标均标注来源行，缺字段一律记为「数据不足」，不做估算。')
  lines.push('')

  lines.push('## 一、数据概况')
  lines.push('')
  lines.push('| 数据集 | 角色 | 行数 | 列数 | 缺失字段 |')
  lines.push('| --- | --- | --- | --- | --- |')
  for (const ds of report.datasets) {
    lines.push(
      `| ${mdCell(ds.name)} | ${mdCell(ds.roleLabel)} | ${ds.rowCount} | ${ds.columns.length} | ${mdCell(
        ds.missingFields.length ? ds.missingFields.join('、') : '无'
      )} |`
    )
  }
  lines.push('')

  lines.push('## 二、核心指标')
  lines.push('')
  lines.push('| 指标 | 数值 | 口径 | 来源行 |')
  lines.push('| --- | --- | --- | --- |')
  for (const m of report.metrics) {
    const formula = m.missing
      ? `数据不足（缺：${m.insufficient.join('、')}）`
      : m.formula
    lines.push(
      `| ${mdCell(`${m.roleLabel}·${m.label}`)} | ${mdCell(m.display)} | ${mdCell(formula)} | ${
        m.sourceRows.length ? m.sourceRows.join(',') : '—'
      } |`
    )
  }
  lines.push('')

  lines.push('## 三、业务诊断')
  lines.push('')
  if (report.diagnoses.length === 0) lines.push('- 无')
  for (const d of report.diagnoses) {
    lines.push(`- 【${d.levelLabel}】${d.title}：${d.detail}${d.sourceRows.length ? `（来源行：${d.sourceRows.join(',')}）` : ''}`)
  }
  lines.push('')

  lines.push('## 四、行动计划')
  lines.push('')
  if (report.actions.length === 0) lines.push('1. 暂无')
  report.actions.forEach((a, i) => {
    lines.push(`${i + 1}. [优先级 ${a.priority}] ${a.text}（依据：${a.basedOn.join(',')}）`)
  })
  lines.push('')

  lines.push('## 五、口径与限制')
  lines.push('')
  lines.push(`- 数据不足项：${report.quality.insufficientCount} 项${report.quality.insufficientFields.length ? `（${report.quality.insufficientFields.join('、')}）` : ''}`)
  for (const item of report.quality.datasetMissingFields) {
    if (item.missingFields.length) {
      lines.push(`- ${item.roleLabel}·${item.name} 缺少关键字段：${item.missingFields.join('、')}（未估算）`)
    }
  }
  lines.push(`- ${report.quality.notice}`)
  lines.push(`- 报告指纹：${report.fingerprint}`)
  lines.push('')
  return lines.join('\n')
}

function toCsvRows(report) {
  if (!report || typeof report !== 'object') throw coreError('REPORT_INVALID', '报告对象无效')
  const rows = [['区块', '指标/项目', '数值/内容', '口径/等级', '来源行']]
  for (const ds of report.datasets) {
    rows.push([
      '数据概况',
      `${ds.roleLabel}·${ds.name}`,
      `${ds.rowCount} 行 / ${ds.columns.length} 列`,
      ds.missingFields.length ? `缺失字段：${ds.missingFields.join('、')}` : '关键字段完整',
      ''
    ])
  }
  for (const m of report.metrics) {
    rows.push([
      '核心指标',
      `${m.roleLabel}·${m.label}`,
      m.display,
      m.missing ? `数据不足（缺：${m.insufficient.join('、')}）` : m.formula,
      m.sourceRows.join(',')
    ])
  }
  for (const d of report.diagnoses) {
    rows.push(['业务诊断', d.title, d.detail, d.levelLabel, d.sourceRows.join(',')])
  }
  for (const a of report.actions) {
    rows.push(['行动计划', a.title, `${a.priority}优先级：${a.text}`, a.basedOn.join(','), ''])
  }
  rows.push([
    '口径与限制',
    '数据不足项',
    String(report.quality.insufficientCount),
    report.quality.notice,
    ''
  ])
  return rows
}

module.exports = {
  SCHEMA,
  INSUFFICIENT,
  ROLES,
  FIELDS,
  REPORT_TYPES,
  detectMapping,
  applyMapping,
  buildDataset,
  buildMetrics,
  buildReport,
  datasetFingerprint,
  reportFingerprint,
  toMarkdown,
  toCsvRows,
  parseValue,
  parseRate,
  formatMetricValue
}
