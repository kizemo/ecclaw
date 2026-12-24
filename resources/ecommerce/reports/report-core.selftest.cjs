#!/usr/bin/env node
'use strict'

/**
 * E9 经营报告纯逻辑自测（resources/ecommerce/reports/report-core.cjs）。
 * 用法：node resources/ecommerce/reports/report-core.selftest.cjs
 * 输出：stdout 最后一行为 JSON {ok, checks, failed, failedNames}；失败时 exit 1。
 * 零依赖、零网络、零 Electron。
 */

const core = require('./report-core.cjs')

const checks = []
const failedNames = []

function check(name, cond, detail) {
  checks.push(name)
  if (!cond) failedNames.push(name + (detail ? ' :: ' + String(detail).slice(0, 200) : ''))
  return Boolean(cond)
}

function throwsCode(fn, code) {
  try {
    fn()
    return false
  } catch (err) {
    return Boolean(err && err.code === code)
  }
}

function metricOf(report, key) {
  return (report.metrics || []).find((m) => m.key === key || m.name === key) || null
}

const OP_COLUMNS = ['日期', '访客数', '浏览量', '支付订单数', '支付买家数', '支付金额', '加购人数', '退款率']
const OP_ROWS = [
  ['2026-12-01', '1000', '3000', '40', '35', '8000', '120', '4.5%'],
  ['2026-12-02', '1200', '3600', '50', '44', '10000', '150', '3%']
]
const ADS_COLUMNS = ['关键词', '展现量', '点击量', '花费', '支付金额', '支付订单数', 'ROI']
const ADS_ROWS = [
  ['保温杯', '100000', '200', '1000', '800', '10', '0.8'],
  ['儿童保温杯', '50000', '100', '500', '900', '12', '1.8']
]

/* ---------------- 1. 常量与导出 ---------------- */
const expectedExports = [
  'SCHEMA',
  'INSUFFICIENT',
  'ROLES',
  'FIELDS',
  'REPORT_TYPES',
  'detectMapping',
  'applyMapping',
  'buildDataset',
  'buildMetrics',
  'buildReport',
  'datasetFingerprint',
  'reportFingerprint',
  'toMarkdown',
  'toCsvRows',
  'parseValue',
  'parseRate',
  'formatMetricValue'
]
check('core.exports', expectedExports.every((k) => k in core), expectedExports.filter((k) => !(k in core)).join(','))
check('core.schema', core.SCHEMA === 'EC_REPORT_V1', core.SCHEMA)
check('core.insufficient_text', core.INSUFFICIENT === '数据不足', core.INSUFFICIENT)
check('core.roles_5', Array.isArray(core.ROLES) && core.ROLES.length === 5, JSON.stringify(core.ROLES))
check(
  'core.role_ids',
  ['operation', 'market', 'product', 'ads', 'competitor'].every((id) => core.ROLES.some((r) => r.id === id)),
  JSON.stringify(core.ROLES.map((r) => r.id))
)
check('core.role_labels', core.ROLES.find((r) => r.id === 'operation').label === '经营数据')
check('core.fields_27', Array.isArray(core.FIELDS) && core.FIELDS.length === 27, String(core.FIELDS.length))
check('core.field_aliases', core.FIELDS.every((f) => f.key && f.label && Array.isArray(f.aliases) && f.aliases.length > 0))
check(
  'core.report_types_7',
  Array.isArray(core.REPORT_TYPES) && core.REPORT_TYPES.length === 7 &&
    ['operations', 'diagnosis', 'review', 'single', 'crowd', 'opportunity', 'ads'].every((id) =>
      core.REPORT_TYPES.some((t) => t.id === id)
    ),
  JSON.stringify(core.REPORT_TYPES.map((t) => t.id))
)
check('core.type_labels', core.REPORT_TYPES.every((t) => t.label && t.description))

/* ---------------- 2. 别名识别 ---------------- */
const dm = core.detectMapping(OP_COLUMNS)
check('mapping.operation_date', dm.mapping.date === '日期', JSON.stringify(dm.mapping.date))
check('mapping.operation_uv', dm.mapping.uv === '访客数')
check('mapping.operation_gmv', dm.mapping.gmv === '支付金额')
check('mapping.operation_cart', dm.mapping.cartUsers === '加购人数')
check('mapping.operation_refund_rate', dm.mapping.refundRate === '退款率')
check('mapping.operation_matched_8', dm.matchedCount === 8 && dm.unmapped.length === 0, JSON.stringify(dm))
const dmAds = core.detectMapping(ADS_COLUMNS)
check('mapping.ads_keyword', dmAds.mapping.keyword === '关键词')
check('mapping.ads_impressions', dmAds.mapping.impressions === '展现量')
check('mapping.ads_clicks', dmAds.mapping.clicks === '点击量')
check('mapping.ads_spend', dmAds.mapping.adSpend === '花费')
check('mapping.ads_orders', dmAds.mapping.orders === '支付订单数')
check('mapping.ads_roi', dmAds.mapping.roi === 'ROI')
const dmAlias = core.detectMapping(['统计日期', 'UV', '成交金额', '商品ID', '收货人数值', '自定义列'])
check('mapping.alias_date', dmAlias.mapping.date === '统计日期', JSON.stringify(dmAlias.mapping))
check('mapping.alias_uv', dmAlias.mapping.uv === 'UV')
check('mapping.alias_gmv', dmAlias.mapping.gmv === '成交金额')
check('mapping.alias_sold30', dmAlias.mapping.sold30 === '收货人数值')
check('mapping.unmapped_column', dmAlias.unmapped.length === 1 && dmAlias.unmapped[0] === '自定义列', JSON.stringify(dmAlias.unmapped))
const dmDup = core.detectMapping(['访客数', '访客'])
check('mapping.one_column_one_field', dmDup.mapping.uv === '访客数' && dmDup.unmapped.length === 1 && dmDup.unmapped[0] === '访客', JSON.stringify(dmDup))

/* ---------------- 3. 数值解析 ---------------- */
check('parse.comma', core.parseValue('1,234') === 1234)
check('parse.currency', core.parseValue('¥1,200.50') === 1200.5)
check('parse.percent', core.parseValue('45%') === 0.45)
check('parse.wan', core.parseValue('1.2万') === 12000)
check('parse.yi', core.parseValue('2.5亿') === 250000000)
check('parse.plus', core.parseValue('5000+') === 5000)
check('parse.dash', core.parseValue('-') === null && core.parseValue('—') === null)
check('parse.na', core.parseValue('N/A') === null && core.parseValue('null') === null)
check('parse.empty', core.parseValue('') === null && core.parseValue(null) === null && core.parseValue(undefined) === null)
check('parse.number', core.parseValue(123.5) === 123.5 && core.parseValue(NaN) === null)
check('parse.text_invalid', core.parseValue('暂无') === null)
check('parse_rate.percent', core.parseRate('4.5%') === 0.045)
check('parse_rate.plain_big', core.parseRate('4.5') === 0.045)
check('parse_rate.small', core.parseRate('0.45') === 0.45)
check('parse_rate.null', core.parseRate('') === null)
check('format.currency', core.formatMetricValue(18000, 'currency') === '¥18,000.00')
check('format.percent', core.formatMetricValue(0.040909, 'percent') === '4.09%')
check('format.ratio', core.formatMetricValue(2, 'ratio') === '2.00')
check('format.int', core.formatMetricValue(2200, 'int') === '2,200')
check('format.null', core.formatMetricValue(null, 'int') === '数据不足')

/* ---------------- 4. 数据集与指标 ---------------- */
const dsOp = core.buildDataset({ role: 'operation', name: '经营日报', columns: OP_COLUMNS, rows: OP_ROWS })
check('dataset.shape', dsOp.role === 'operation' && dsOp.roleLabel === '经营数据' && dsOp.rowCount === 2 && dsOp.columns.length === 8)
check('dataset.name', dsOp.name === '经营日报')
check('dataset.sha256', /^[a-f0-9]{64}$/.test(dsOp.sha256), dsOp.sha256)
check('dataset.missing_fields', dsOp.missingFields.includes('收藏人数') && dsOp.missingFields.includes('销量'), JSON.stringify(dsOp.missingFields))
check('dataset.unmapped', Array.isArray(dsOp.unmapped) && dsOp.unmapped.length === 0)
const mSum = (name) => (dsOp.metrics.find((m) => m.name === name) || {})
check('metric.uv_sum', mSum('uv').value === 2200 && mSum('uv').display === '2,200', JSON.stringify(mSum('uv')))
check('metric.pv_sum', mSum('pv').value === 6600)
check('metric.orders_sum', mSum('orders').value === 90)
check('metric.buyers_sum', mSum('buyers').value === 79)
check('metric.gmv_sum', mSum('gmv').value === 18000 && mSum('gmv').display === '¥18,000.00')
check('metric.cart_sum', mSum('cartUsers').value === 270)
check('metric.refund_rate_avg', Math.abs(mSum('refundRate').value - 0.0375) < 1e-9, String(mSum('refundRate').value))
check('metric.cvr_formula', Math.abs(mSum('cvr').value - 90 / 2200) < 1e-9, String(mSum('cvr').value))
check('metric.aov_formula', Math.abs(mSum('aov').value - 18000 / 79) < 1e-9, String(mSum('aov').value))
check('metric.uv_value_formula', Math.abs(mSum('uvValue').value - 18000 / 2200) < 1e-9)
check('metric.cart_rate_formula', Math.abs(mSum('cartRate').value - 270 / 2200) < 1e-9)
check('metric.source_rows_uv', JSON.stringify(mSum('uv').sourceRows) === '[1,2]', JSON.stringify(mSum('uv').sourceRows))
check('metric.source_rows_cvr', JSON.stringify(mSum('cvr').sourceRows) === '[1,2]')
const mFav = mSum('favoriteRate')
check('metric.missing_display', mFav.missing === true && mFav.value === null && mFav.display === '数据不足' && mFav.sourceRows.length === 0, JSON.stringify(mFav))
check('metric.missing_reason', Array.isArray(mFav.insufficient) && mFav.insufficient.some((x) => String(x).includes('收藏人数')), JSON.stringify(mFav.insufficient))
const mRoi = mSum('roi')
check('metric.ads_absent_roi_missing', mRoi.missing === true && mRoi.display === '数据不足', JSON.stringify(mRoi))
check('metric.pv_not_pushed_when_absent', !dsOp.metrics.some((m) => m.name === 'impressions'))
check('metric.cpc_absent', !dsOp.metrics.some((m) => m.name === 'cpc'))

const dsOnlyUv = core.buildDataset({ role: 'operation', columns: ['日期', '访客数'], rows: [['2026-12-01', '1000']] })
check('metric.uv_only_gmv_absent', !dsOnlyUv.metrics.some((m) => m.name === 'gmv'))
const uvOnlyCvr = dsOnlyUv.metrics.find((m) => m.name === 'cvr')
check('metric.uv_only_cvr_missing', Boolean(uvOnlyCvr) && uvOnlyCvr.missing === true, JSON.stringify(uvOnlyCvr))

const dsInvalidMaps = core.applyMapping(dsOp, { uv: '支付金额' })
check('remap.change_column', dsInvalidMaps.mapping.uv === '支付金额' && dsInvalidMaps.mapping.gmv === '支付金额', JSON.stringify(dsInvalidMaps.mapping))
check('remap.fingerprint_changes', dsInvalidMaps.sha256 !== dsOp.sha256)
const dsCleared = core.applyMapping(dsOp, { buyers: null })
check('remap.clear_field', dsCleared.mapping.buyers === null)
check('remap.clear_removes_metric', !dsCleared.metrics.some((m) => m.name === 'buyers'))
const aovCleared = dsCleared.metrics.find((m) => m.name === 'aov')
check('remap.aov_fallback_orders', Boolean(aovCleared) && aovCleared.missing === false && Math.abs(aovCleared.value - 18000 / 90) < 1e-9, JSON.stringify(aovCleared))

check('error.role_invalid', throwsCode(() => core.buildDataset({ role: 'bogus', columns: ['a'], rows: [] }), 'ROLE_INVALID'))
check('error.columns_empty', throwsCode(() => core.buildDataset({ role: 'operation', columns: [], rows: [] }), 'COLUMNS_EMPTY'))
check('error.rows_not_array', throwsCode(() => core.buildDataset({ role: 'operation', columns: ['a'], rows: 'x' }), 'ROWS_NOT_ARRAY'))
check('error.dataset_invalid', throwsCode(() => core.buildDataset(null), 'DATASET_INVALID'))
check('error.field_invalid', throwsCode(() => core.applyMapping(dsOp, { nope: null }), 'FIELD_INVALID'))
check('error.column_invalid', throwsCode(() => core.applyMapping(dsOp, { uv: '不存在列' }), 'COLUMN_INVALID'))

/* ---------------- 5. 报告构建：7 类 ---------------- */
const TYPE_DATASETS = {
  operations: [dsOp],
  diagnosis: [dsOp],
  review: [dsOp],
  single: [core.buildDataset({ role: 'product', columns: ['商品名称', '访客数', '支付金额'], rows: [['保温杯', '300', '2400']] })],
  crowd: [core.buildDataset({ role: 'ads', columns: ADS_COLUMNS, rows: ADS_ROWS })],
  opportunity: [core.buildDataset({ role: 'market', columns: ['搜索关键词', '排名', '访客数'], rows: [['保温杯', '1', '500']] })],
  ads: [core.buildDataset({ role: 'ads', columns: ADS_COLUMNS, rows: ADS_ROWS })]
}
let typesOk = true
let typesDetail = ''
for (const t of core.REPORT_TYPES) {
  try {
    const r = core.buildReport({ type: t.id, datasets: TYPE_DATASETS[t.id] })
    const okOne =
      r.schema === 'EC_REPORT_V1' &&
      r.type === t.id &&
      r.typeLabel === t.label &&
      /^rp-[a-z0-9]+-[a-f0-9]{4}$/.test(r.reportId) &&
      typeof r.title === 'string' && r.title.length > 0 &&
      Array.isArray(r.metrics) && r.metrics.length > 0 &&
      Array.isArray(r.diagnoses) && r.diagnoses.length > 0 &&
      Array.isArray(r.actions) && r.actions.length > 0 &&
      r.quality && r.quality.rowTraceable === true &&
      /^[a-f0-9]{64}$/.test(r.fingerprint)
    if (!okOne) {
      typesOk = false
      typesDetail = t.id + ':' + JSON.stringify({ id: r.reportId, m: r.metrics.length, d: r.diagnoses.length })
    }
  } catch (err) {
    typesOk = false
    typesDetail = t.id + ':' + (err && err.code)
  }
}
check('report.7_types_build', typesOk, typesDetail)

const report = core.buildReport({ type: 'diagnosis', title: '12 月业务诊断', notes: '夹具', datasets: [dsOp] })
check('report.meta', report.title === '12 月业务诊断' && report.notes === '夹具' && report.typeLabel === '业务诊断')
check('report.period', report.period && report.period.start === '2026-12-01' && report.period.end === '2026-12-02', JSON.stringify(report.period))
check('report.trend', report.trend.length === 2 && report.trend[0].date === '2026-12-01' && report.trend[0].gmv === 8000 && report.trend[1].orders === 50, JSON.stringify(report.trend))
check('report.metrics_flat_key', report.metrics.every((m) => m.role === 'operation' && m.roleLabel === '经营数据' && typeof m.key === 'string' && m.key.startsWith('operation.') && m.datasetId))
check('report.metrics_flat_cvr', Math.abs(metricOf(report, 'operation.cvr').value - 90 / 2200) < 1e-9)
check('report.datasets_row_hidden', report.datasets[0].rowCount === 2 && report.datasets[0].rows === undefined && report.datasets[0].sha256 === dsOp.sha256)
check('report.quality_insufficient_count', report.quality.insufficientCount === report.metrics.filter((m) => m.missing).length, String(report.quality.insufficientCount))
check('report.quality_insufficient_fields', report.quality.insufficientFields.includes('经营数据·收藏率') && report.quality.insufficientFields.includes('经营数据·投入产出比'), JSON.stringify(report.quality.insufficientFields))
check('report.quality_missing_fields', report.quality.datasetMissingFields.length === 1 && report.quality.datasetMissingFields[0].role === 'operation' && report.quality.datasetMissingFields[0].missingFields.includes('销量'))
check('report.quality_notice', String(report.quality.notice).includes('数据不足') && String(report.quality.notice).includes('不联网'))

const reportAd = core.buildReport({ type: 'ads', datasets: [TYPE_DATASETS.ads[0]] })
const adRoi = metricOf(reportAd, 'ads.roi')
check('report.ads_roi_formula', Math.abs(adRoi.value - (800 + 900) / (1000 + 500)) < 1e-9, String(adRoi.value))
const adCtr = metricOf(reportAd, 'ads.ctr')
check('report.ads_ctr_formula', Math.abs(adCtr.value - 300 / 150000) < 1e-9, String(adCtr.value))
const adCpc = metricOf(reportAd, 'ads.cpc')
check('report.ads_cpc_formula', Math.abs(adCpc.value - 1500 / 300) < 1e-9, String(adCpc.value))

/* ---------------- 6. 诊断规则 ---------------- */
function diagCodesOf(ds) {
  const r = core.buildReport({ type: 'diagnosis', datasets: [ds] })
  return { codes: r.diagnoses.map((d) => d.code), report: r }
}
const lowCvrDs = core.buildDataset({
  role: 'operation',
  columns: ['日期', '访客数', '支付订单数', '加购人数', '退款率'],
  rows: [
    ['2026-12-01', '10000', '100', '2000', '8%'],
    ['2026-12-02', '10000', '100', '2000', '4%']
  ]
})
const low = diagCodesOf(lowCvrDs)
check('diag.cvr_low', low.codes.includes('cvr_low'), low.codes.join(','))
check('diag.cart_abandon', low.codes.includes('cart_abandon'), low.codes.join(','))
check('diag.refund_high', low.codes.includes('refund_high'), low.codes.join(','))
const cvrLow = low.report.diagnoses.find((d) => d.code === 'cvr_low')
check('diag.level_high', cvrLow && cvrLow.level === 'high' && cvrLow.levelLabel === '高', JSON.stringify(cvrLow))
check('diag.metric_and_rows', cvrLow.metric === 'cvr' && cvrLow.sourceRows.length === 2, JSON.stringify(cvrLow.sourceRows))
const cartDiag = low.report.diagnoses.find((d) => d.code === 'cart_abandon')
check('diag.cart_action', Boolean(cartDiag && cartDiag.action && cartDiag.action.length > 0))

const highCvrDs = core.buildDataset({ role: 'operation', columns: ['访客数', '支付订单数'], rows: [['10000', '600']] })
const high = diagCodesOf(highCvrDs)
check('diag.cvr_high', high.codes.includes('cvr_high') && !high.codes.includes('cvr_low'), high.codes.join(','))

const normalCvrDs = core.buildDataset({ role: 'operation', columns: ['访客数', '支付订单数'], rows: [['10000', '300']] })
const normal = diagCodesOf(normalCvrDs)
check('diag.cvr_normal', normal.codes.includes('cvr_normal'), normal.codes.join(','))

const roiLow = diagCodesOf(TYPE_DATASETS.ads[0])
check('diag.roi_low', roiLow.codes.includes('roi_low'), roiLow.codes.join(','))
const roiLowDiag = roiLow.report.diagnoses.find((d) => d.code === 'roi_low')
check('diag.roi_low_high', roiLowDiag && roiLowDiag.level === 'high')

const ctrLowDs = core.buildDataset({
  role: 'ads',
  columns: ['关键词', '展现量', '点击量', '花费', '支付金额'],
  rows: [['保温杯', '100000', '200', '1000', '2000']]
})
const ctrLow = diagCodesOf(ctrLowDs)
check('diag.ctr_low', ctrLow.codes.includes('ctr_low'), ctrLow.codes.join(','))

const gmvMissingDs = core.buildDataset({ role: 'operation', columns: ['访客数'], rows: [['1000']] })
const gmvMissing = diagCodesOf(gmvMissingDs)
check('diag.gmv_missing', gmvMissing.codes.includes('gmv_missing'), gmvMissing.codes.join(','))
check('diag.data_insufficient', gmvMissing.codes.includes('data_insufficient'), gmvMissing.codes.join(','))

const steadyDs = core.buildDataset({ role: 'market', columns: ['关键词'], rows: [['保温杯']] })
const steady = diagCodesOf(steadyDs)
check('diag.baseline_steady', steady.codes.length === 1 && steady.codes[0] === 'baseline_steady', steady.codes.join(','))

const roiHealthyDs = core.buildDataset({
  role: 'ads',
  columns: ['关键词', '花费', '支付金额'],
  rows: [['保温杯', '1000', '4000']]
})
check('diag.roi_healthy', diagCodesOf(roiHealthyDs).codes.includes('roi_healthy'))

const actionsOk = low.report.actions.every((a) => typeof a.code === 'string' && ['高', '中', '低'].includes(a.priority) && typeof a.text === 'string' && Array.isArray(a.basedOn) && a.basedOn.length === 1)
check('actions.shape', actionsOk && low.report.actions.length === low.report.diagnoses.filter((d) => d.action).length)
const highAction = low.report.actions.find((a) => a.code === 'cvr_low')
check('actions.priority_high', highAction && highAction.priority === '高' && highAction.basedOn[0] === 'cvr_low')

/* ---------------- 7. 渲染：Markdown / CSV ---------------- */
const md = core.toMarkdown(report)
check('md.title', md.includes('# 12 月业务诊断'))
check('md.sections', ['## 一、数据概况', '## 二、核心指标', '## 三、业务诊断', '## 四、行动计划', '## 五、口径与限制'].every((s) => md.includes(s)))
check('md.dataset_row', md.includes('| 经营日报 | 经营数据 | 2 | 8 |'))
check('md.metrics_row', md.includes('| 经营数据·访客数 | 2,200 | 访客数 列求和 | 1,2 |') || md.includes('| 经营数据·访客数 | 2,200 |'), md.split('\n').filter((l) => l.includes('访客数')).join(' / '))
check('md.missing_row', md.includes('数据不足（缺：'))
const mdLow = core.toMarkdown(low.report)
check('md.diagnoses', mdLow.includes('【高】支付转化率偏低'))
check('md.actions', mdLow.includes('[优先级 高]'))
check('md.fingerprint', md.includes('报告指纹：' + report.fingerprint))
check('md.notice', md.includes('不联网取数'))
check('md.period', md.includes('2026-12-01 ~ 2026-12-02'))

const csv = core.toCsvRows(report)
check('csv.header', JSON.stringify(csv[0]) === JSON.stringify(['区块', '指标/项目', '数值/内容', '口径/等级', '来源行']), JSON.stringify(csv[0]))
check('csv.has_dataset', csv.some((r) => r[0] === '数据概况' && String(r[1]).includes('经营日报')))
check('csv.has_metric', csv.some((r) => r[0] === '核心指标' && r[1] === '经营数据·访客数' && r[2] === '2,200' && r[4] === '1,2'))
check('csv.has_diagnosis', csv.some((r) => r[0] === '业务诊断' && r[1] === '支付转化率处于常见区间'))
check('csv.has_action', csv.some((r) => r[0] === '行动计划'))
check('csv.has_limit', csv.some((r) => r[0] === '口径与限制' && r[1] === '数据不足项' && r[2] === String(report.quality.insufficientCount)))

/* ---------------- 8. 指纹、重算与错误码 ---------------- */
const reportAgain = core.buildReport({ type: 'diagnosis', datasets: [dsOp] })
check('fingerprint.same_input_same', reportAgain.fingerprint === report.fingerprint)
const reportOtherType = core.buildReport({ type: 'operations', datasets: [dsOp] })
check('fingerprint.type_changes', reportOtherType.fingerprint !== report.fingerprint)
const reportCleared = core.buildReport({ type: 'diagnosis', datasets: [dsCleared] })
check('fingerprint.mapping_changes', reportCleared.fingerprint !== report.fingerprint)
check('fingerprint.dataset_fn', core.datasetFingerprint(dsOp) === dsOp.sha256)
const reportFp = core.reportFingerprint(report)
check('fingerprint.report_fn', reportFp === report.fingerprint && /^[a-f0-9]{64}$/.test(reportFp))

const remapped = core.buildReport({
  type: 'diagnosis',
  datasets: [dsOp],
  reportId: 'rp-fixed-0001',
  createdAt: '2026-12-23T00:00:00.000Z',
  updatedAt: '2026-12-23T01:00:00.000Z'
})
check('remap.keep_id', remapped.reportId === 'rp-fixed-0001')
check('remap.keep_created', remapped.createdAt === '2026-12-23T00:00:00.000Z' && remapped.updatedAt === '2026-12-23T01:00:00.000Z')

const defaultTitle = core.buildReport({ type: 'operations', datasets: [dsOp] })
check('title.default_period', defaultTitle.title.includes('经营分析报告') && defaultTitle.title.includes('2026-12-01'), defaultTitle.title)
const noDateReport = core.buildReport({ type: 'opportunity', datasets: [TYPE_DATASETS.opportunity[0]] })
check('title.default_created_date', noDateReport.title.includes('产品机会报告'), noDateReport.title)
check('period.null_without_date', noDateReport.period === null, JSON.stringify(noDateReport.period))

check('error.report_type_invalid', throwsCode(() => core.buildReport({ type: 'bogus', datasets: [dsOp] }), 'REPORT_TYPE_INVALID'))
check('error.datasets_empty', throwsCode(() => core.buildReport({ type: 'operations', datasets: [] }), 'DATASETS_EMPTY'))
check('error.report_input_invalid', throwsCode(() => core.buildReport(null), 'REPORT_INPUT_INVALID'))
check('error.report_invalid_md', throwsCode(() => core.toMarkdown(null), 'REPORT_INVALID'))
check('error.report_invalid_csv', throwsCode(() => core.toCsvRows(null), 'REPORT_INVALID'))

/* ---------------- 9. 多数据集汇总 ---------------- */
const dsAds = core.buildDataset({ role: 'ads', columns: ADS_COLUMNS, rows: ADS_ROWS })
const multi = core.buildReport({ type: 'operations', datasets: [dsOp, dsAds] })
check('multi.metrics_keys', Boolean(metricOf(multi, 'operation.cvr')) && Boolean(metricOf(multi, 'ads.roi')) && Boolean(metricOf(multi, 'ads.ctr')))
check('multi.dataset_ids', multi.datasets.length === 2 && multi.datasets[0].id !== multi.datasets[1].id)
check('multi.quality_per_dataset', multi.quality.datasetMissingFields.length === 2)
check('multi.markdown_two_datasets', core.toMarkdown(multi).includes('| 经营日报 | 经营数据 |') && core.toMarkdown(multi).includes('| ads-2 | 广告投放 |') || core.toMarkdown(multi).includes('| 广告投放表 | 广告投放 |'))
check('multi.csv_two_roles', core.toCsvRows(multi).some((r) => r[0] === '核心指标' && r[1] === '广告投放·投入产出比'))

/* ---------------- 输出 ---------------- */
const result = {
  ok: failedNames.length === 0,
  checks: checks.length,
  failed: failedNames.length,
  failedNames
}
console.log(JSON.stringify(result))
process.exit(failedNames.length === 0 ? 0 : 1)
