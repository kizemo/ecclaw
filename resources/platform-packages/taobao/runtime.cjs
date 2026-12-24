'use strict'

/**
 * 平台技能包运行时（ecclaw 协议 v1）。
 *
 * 约定：
 *   - 模块导出 `manifest` 与 `tools`，宿主（ecclaw 内核/外壳）按 tool contract 注册给模型；
 *   - 每个 tool 描述里显式声明参数边界，禁止把 Cookie / session / profile 等敏感字段暴露给模型；
 *   - 工具实现通过宿主注入的 `ctx`（浏览器会话、文件系统、登录态）访问外部世界。
 *
 * E3 数据采集增补：
 *   - 采集纯逻辑（行解析 / 广告过滤 / 分页状态机 / DOM 表格兜底 / SKU 归一 / 参考成详 / 导出请求）
 *     收在 resources/ecommerce/core/collector.cjs，本文件只做页面适配与 SDK 编排；
 *   - 注入方案（E0 回填口径）：CDP Network 抓取为主（payload.networkBody 或 SDK browser.interceptNext），
 *     加载后 MAIN 世界 eval 读取页面表格做 DOM 兜底；
 *   - 遇登录 / 安全验证 / 无数据立即停止并保留已采数据；不绕过登录与验证。
 */

const path = require('node:path')
const manifest = require('./manifest.json')
const collector = require(path.join(__dirname, '..', '..', 'ecommerce', 'core', 'collector.cjs'))

/** @type {{ name: string, label: string, description: string, parameters: object }[]} */
const tools = [
  {
    name: 'taobao_search_products',
    label: '搜索淘宝商品',
    description:
      '【淘宝商品搜索】按关键词检索平台商品，返回公开商品摘要（标题、价格区间、销量区间、链接）。' +
      '不返回 Cookie、登录态或店铺内部字段。需要店铺内部数据时必须另行调用店铺上下文工具。',
    parameters: {
      type: 'object',
      properties: {
        keyword: { type: 'string', description: '搜索关键词' },
        page: { type: 'integer', description: '页码，从 1 开始', minimum: 1, default: 1 }
      },
      required: ['keyword'],
      additionalProperties: false
    }
  },
  {
    name: 'taobao_get_product_detail',
    label: '读取商品详情',
    description:
      '【淘宝商品详情】按商品 ID 或链接读取公开详情（标题、SKU 列表、价格、销量、属性）。' +
      '仅返回公开可见信息。',
    parameters: {
      type: 'object',
      properties: {
        productId: { type: 'string', description: '商品 ID' },
        url: { type: 'string', description: '商品链接（与 productId 二选一）' }
      },
      additionalProperties: false
    }
  },
  {
    name: 'taobao_list_shop_products',
    label: '列出店铺商品',
    description:
      '【店铺商品列表】列出当前登录店铺在架商品。必须先通过店铺上下文工具确认目标店铺；' +
      '不返回 Cookie、profile、partition 等会话标识。',
    parameters: {
      type: 'object',
      properties: {
        shopId: { type: 'string', description: '店铺标识（由店铺上下文工具返回）' },
        status: { type: 'string', enum: ['all', 'on_sale', 'off_sale'], default: 'all' }
      },
      required: ['shopId'],
      additionalProperties: false
    }
  }
]

/**
 * 工具执行入口（宿主调用）。
 * @param {string} name
 * @param {Record<string, unknown>} args
 * @param {{ browser?: unknown, fetchImpl?: typeof fetch }} ctx
 */
async function execute(name, args, ctx) {
  const fetchImpl = ctx?.fetchImpl ?? globalThis.fetch
  void fetchImpl
  switch (name) {
    case 'taobao_search_products': {
      const keyword = String(args.keyword ?? '')
      const page = Number(args.page ?? 1)
      if (!keyword) throw new Error('keyword 不能为空')
      return { keyword, page, note: '示例实现：请接入真实平台接口或浏览器会话' }
    }
    case 'taobao_get_product_detail': {
      if (!args.productId && !args.url) throw new Error('productId 与 url 至少提供一个')
      return { productId: args.productId ?? null, url: args.url ?? null }
    }
    case 'taobao_list_shop_products': {
      if (!args.shopId) throw new Error('shopId 不能为空')
      return { shopId: args.shopId, status: args.status ?? 'all' }
    }
    default:
      throw new Error(`未知工具：${name}`)
  }
}

/* ------------------------------------------------------------------
 * dabi 页面契约（C55 环 3 · Y3-1）+ E3 数据采集
 *
 *   pages[] = { id, match(ctx), actions{capId}, automationActions{capId}, extract(ctx) }
 *
 * 能力 id 与 manifest.pages[].actions / automationActions 一一对应（双表口径：
 * automationActions ⊆ actions，否则协议判定器直接判 error）。
 * 页面数据取不到时**不编**：返回 0 行 + diagnostics 并在 note 里说明原因。
 * ------------------------------------------------------------------ */

/** 淘宝/天猫系主机判定（与 manifest.match 同域口径） */
function isTaobaoHost(url) {
  try {
    const host = new URL(String(url || '')).hostname.toLowerCase()
    return /(^|\.)(taobao|tmall)\.com$/.test(host)
  } catch {
    return false
  }
}

function ctxUrl(ctx) {
  return ctx && typeof ctx.url === 'string' ? ctx.url : null
}

function getSdk() {
  try {
    const sdk = globalThis[Symbol.for('com.dabiai.plugins.sdk')]
    return sdk && typeof sdk === 'object' ? sdk : null
  } catch {
    return null
  }
}

/** 在当前页里取一份数据；页面不可达时返回 null（不猜、不编） */
async function tryEval(ctx, source, options) {
  try {
    if (ctx && typeof ctx.eval === 'function') {
      const value = await ctx.eval(source, options)
      return value === undefined ? null : value
    }
  } catch {
    /* 真实 runner ctx 没有 ctx.browser；下面的兼容分支只服务旧托管桩 */
  }
  try {
    if (ctx && ctx.browser && typeof ctx.browser.eval === 'function') {
      const value = await ctx.browser.eval(source)
      return value === undefined ? null : value
    }
  } catch {
    /* 无 tab / 未登录 / 页面结构变了 → 降级为「只有上下文」的结果 */
  }
  return null
}

const SKU_SOURCE =
  "(() => { const out = [];" +
  " document.querySelectorAll('[class*=sku],[class*=Sku],[data-sku-id]').forEach((el) => {" +
  " out.push({ text: (el.textContent || '').trim().slice(0, 120), id: el.getAttribute('data-sku-id') || null });" +
  " }); return out.slice(0, 200); })()"

const ITEM_SOURCE =
  "(() => { const out = [];" +
  " document.querySelectorAll('[class*=item],[class*=Item],[class*=Card]').forEach((el) => {" +
  " const title = el.querySelector('[class*=title],[class*=Title]');" +
  " const price = el.querySelector('[class*=price],[class*=Price]');" +
  " out.push({ title: title ? (title.textContent || '').trim().slice(0, 120) : null," +
  " price: price ? (price.textContent || '').trim().slice(0, 40) : null });" +
  " }); return out.slice(0, 200); })()"

/** DOM 兜底：读取页面标题、正文摘要与全部表格 HTML（MAIN 世界 eval，单表达式） */
const PAGE_TABLES_SOURCE =
  "(() => ({ title: document.title || ''," +
  " url: location.href || ''," +
  " text: (document.body ? document.body.innerText : '').slice(0, 20000)," +
  " tables: Array.from(document.querySelectorAll('table')).slice(0, 20).map((t) => t.outerHTML).join('') }))()"

/** DOM 兜底：参考成详需要的页面正文 HTML（剥脚本由 collector 负责） */
const PAGE_HTML_SOURCE =
  "(() => ({ title: document.title || ''," +
  " url: location.href || ''," +
  " text: (document.body ? document.body.innerText : '').slice(0, 20000)," +
  " html: (document.body ? document.body.innerHTML : '').slice(0, 300000) }))()"

async function readPageSnapshot(ctx) {
  const v = await tryEval(ctx, PAGE_TABLES_SOURCE, { timeoutMs: 8000 })
  if (!v || typeof v !== 'object') return null
  return {
    url: typeof v.url === 'string' ? v.url : '',
    title: typeof v.title === 'string' ? v.title : '',
    text: typeof v.text === 'string' ? v.text : '',
    tables: typeof v.tables === 'string' ? v.tables : ''
  }
}

async function readPageHtmlSnapshot(ctx) {
  const v = await tryEval(ctx, PAGE_HTML_SOURCE, { timeoutMs: 8000 })
  if (!v || typeof v !== 'object') return null
  return {
    url: typeof v.url === 'string' ? v.url : '',
    title: typeof v.title === 'string' ? v.title : '',
    text: typeof v.text === 'string' ? v.text : '',
    html: typeof v.html === 'string' ? v.html : ''
  }
}

/**
 * 取网络响应载荷：
 *   1) payload.networkBody（首选；调用方已捕获的响应体字符串/对象）
 *   2) SDK browser.interceptNext（CDP Network；仅在显式要求时启用，先登记后触发）
 * 取不到返回 null。
 */
async function grabNetworkPayload(ctx, payload, pattern) {
  const p = payload && typeof payload === 'object' ? payload : {}
  if (p.networkBody !== undefined && p.networkBody !== null) {
    return { raw: p.networkBody, source: 'network-body' }
  }
  if (p.body !== undefined && p.body !== null) {
    return { raw: p.body, source: 'network-body' }
  }
  const sdk = getSdk()
  const intercept = sdk && sdk.browser && typeof sdk.browser.interceptNext === 'function' ? sdk.browser.interceptNext : null
  if (!intercept) return null
  if (p.useIntercept !== true && !p.triggerUrl && !p.triggerEval) return null
  const timeoutMs = Number(p.timeoutMs) > 0 ? Number(p.timeoutMs) : 8000
  let pending
  try {
    pending = intercept(pattern, { timeoutMs })
  } catch {
    return null
  }
  if (p.triggerUrl) {
    await tryEval(ctx, `fetch(${JSON.stringify(String(p.triggerUrl))}).then(() => true).catch(() => false)`)
  } else if (p.triggerEval) {
    await tryEval(ctx, String(p.triggerEval))
  }
  try {
    const receipt = await pending
    if (receipt && typeof receipt === 'object' && receipt.body !== undefined && receipt.body !== null) {
      return { raw: receipt.body, source: 'network-intercept', url: receipt.url || null, status: receipt.status ?? null }
    }
    if (typeof receipt === 'string') return { raw: receipt, source: 'network-intercept' }
  } catch {
    /* 超时/未捕获 → 走 DOM 兜底 */
  }
  return null
}

function defaultPattern(kind) {
  if (kind === 'sycm-keywords') return '*sycm*'
  if (kind === 'sycm-market-rank') return '*/mkt/*'
  if (kind === 'sales-top') return '*search*'
  if (kind === 'sku') return '*sku*'
  if (kind === 'reference-detail') return '*detail*'
  return '*'
}

function extractByKind(kind, raw, payload) {
  if (kind === 'sycm-keywords') return collector.extractSycmKeywordRows(raw)
  if (kind === 'sycm-market-rank') return collector.extractSycmMarketRankRows(raw)
  if (kind === 'sales-top') return collector.extractSalesTopRows(raw, payload && payload.options)
  return { ok: false, code: 'UNKNOWN_KIND', columns: [], rows: [], count: 0, filteredOut: 0 }
}

/** 导出：SDK saveCSV / saveXLSX 可用则直写；否则返回请求对象供上层执行 */
async function maybeExport(kind, rows, payload) {
  const p = payload && typeof payload === 'object' ? payload : {}
  const fmt = p.export === 'xlsx' ? 'xlsx' : p.export === 'csv' ? 'csv' : null
  if (!fmt) return { exportResult: null, exportRequest: null, exportSkippedReason: null }
  if (!Array.isArray(rows) || rows.length === 0) {
    return { exportResult: null, exportRequest: null, exportSkippedReason: 'count=0，未生成空表导出' }
  }
  const req = collector.buildExportRequest(kind, rows, { format: fmt, fileName: p.fileName })
  const sdk = getSdk()
  const saveFn = sdk ? (fmt === 'xlsx' ? sdk.saveXLSX : sdk.saveCSV) : null
  if (typeof saveFn === 'function') {
    try {
      const res = await saveFn(req.input)
      return {
        exportResult: {
          format: fmt,
          ok: !(res && res.ok === false),
          saved: res && res.saved !== undefined ? res.saved : null,
          dataDir: res && res.dataDir !== undefined ? res.dataDir : null,
          error: res && res.error ? String(res.error) : null
        },
        exportRequest: req,
        exportSkippedReason: null
      }
    } catch (e) {
      return {
        exportResult: { format: fmt, ok: false, saved: null, dataDir: null, error: String((e && e.message) || e) },
        exportRequest: req,
        exportSkippedReason: null
      }
    }
  }
  return { exportResult: null, exportRequest: req, exportSkippedReason: null }
}

/**
 * 通用采集动作：网络优先 → DOM 表格兜底 → 页面状态检测 → 会话状态机（停机保留已采）→ 分页计划。
 * 全程不抛错；取不到数据时返回 count=0 + diagnostics。
 */
async function collectAction(ctx, cfg) {
  const p = cfg.payload && typeof cfg.payload === 'object' ? cfg.payload : {}
  const kind = cfg.kind
  const url = ctxUrl(ctx)
  const options = collector.normalizeCollectOptions(Object.assign({}, p.options || {}, {
    source: (p.options && p.options.source) || p.source || collector.COLLECTOR_DEFAULTS.source,
    maxPages: (p.options && p.options.maxPages) !== undefined ? p.options.maxPages : p.maxPages,
    minIntervalMs: (p.options && p.options.minIntervalMs) !== undefined ? p.options.minIntervalMs : p.minIntervalMs,
    maxIntervalMs: (p.options && p.options.maxIntervalMs) !== undefined ? p.options.maxIntervalMs : p.maxIntervalMs
  }))
  const session = p.session && typeof p.session === 'object'
    ? collector.resumeSession(p.session, options)
    : collector.createCollectSession(options)
  const pageNo = Number.isFinite(Number(p.page)) ? Number(p.page) : (Number(session.page) || 0) + 1

  let extracted = { ok: false, code: 'NO_DATA', columns: [...collector.columnsFor(kind)], rows: [], count: 0, filteredOut: 0 }
  let source = 'none'
  let snapshot = null
  let snapshotRead = false
  async function ensureSnapshot() {
    if (!snapshotRead) {
      snapshotRead = true
      snapshot = await readPageSnapshot(ctx)
    }
    return snapshot
  }

  // 1) 网络抓取（CDP Network 为主）
  if (options.source !== 'table') {
    const net = await grabNetworkPayload(ctx, p, defaultPattern(kind))
    if (net && net.raw !== undefined && net.raw !== null) {
      const ex = extractByKind(kind, net.raw, p)
      if (ex && ex.ok) {
        extracted = ex
        source = 'network'
      } else if (ex && ex.code === 'INVALID_PAYLOAD') {
        extracted = ex
      }
    }
  }

  // 2) DOM 表格兜底
  if (options.source !== 'network' && (!extracted.ok || source === 'none')) {
    let html = typeof p.html === 'string' ? p.html : ''
    if (!html) {
      const snap = await ensureSnapshot()
      if (snap && snap.tables) html = snap.tables
    }
    if (html) {
      const ex = collector.extractTableRows(html, kind)
      if (ex && ex.ok) {
        extracted = ex
        source = 'table'
      } else if (ex && ex.code === 'NO_TABLE' && extracted.code === 'NO_DATA') {
        extracted = { ...extracted, code: 'NO_TABLE' }
      }
    }
  }

  // 3) 页面状态（含显式传入 pageText/pageTitle/html，便于无浏览器桩验收）
  const snapForState = snapshot || null
  const pageState = collector.detectPageState({
    url: url || p.url || (snapForState && snapForState.url) || '',
    title: p.pageTitle || (snapForState && snapForState.title) || (ctx && ctx.title) || '',
    text: [p.pageText || '', (snapForState && snapForState.text) || ''].join('\n'),
    html: typeof p.html === 'string' ? p.html : '',
    rows: Array.isArray(extracted.rows) ? extracted.rows : []
  })

  // 4) 会话状态机
  if (p.stop === true) {
    collector.stopCollect(session, 'manual_stop')
  } else if (session.status === 'running') {
    collector.applyPageResult(session, {
      rows: Array.isArray(extracted.rows) ? extracted.rows : [],
      state: pageState.state,
      evidence: pageState.evidence,
      page: pageNo,
      filteredOut: extracted.filteredOut || 0
    })
  }
  const plan = collector.planNextPage(session, typeof p.rng === 'function' ? p.rng : undefined)

  if (session.rows.length === 0 && session.diagnostics.length === 0) {
    const reason = pageState.state === 'ready' ? 'no_data' : pageState.state
    const d = collector.diagnose(reason)
    session.diagnostics.push({ code: d.code, message: d.message, suggestions: d.suggestions, page: pageNo })
  }

  const exp = await maybeExport(kind, session.rows, p)
  const serialized = collector.serializeSession(session)
  const lastDiag = session.diagnostics.length > 0 ? session.diagnostics[session.diagnostics.length - 1] : null

  return {
    capability: cfg.capability,
    page: cfg.pageId,
    url: url || p.url || null,
    kind,
    source,
    columns: extracted.columns && extracted.columns.length ? extracted.columns : [...collector.columnsFor(kind)],
    rows: serialized.rows,
    count: serialized.rows.length,
    filteredOut: serialized.totalFilteredOut || extracted.filteredOut || 0,
    truncated: extracted.truncated === true,
    limit: extracted.limit !== undefined ? extracted.limit : null,
    pageState: pageState.state,
    evidence: pageState.evidence,
    status: serialized.status,
    stopReason: serialized.stopReason,
    currentPage: pageNo,
    pagesDone: serialized.pagesDone,
    maxPages: serialized.maxPages,
    nextDelayMs: serialized.nextDelayMs,
    next:
      plan.action === 'continue'
        ? { action: 'continue', nextPage: plan.nextPage, delayMs: plan.delayMs }
        : { action: 'stop', reason: plan.reason, delayMs: null },
    diagnostics: serialized.diagnostics,
    session: serialized,
    exportResult: exp.exportResult,
    exportRequest: exp.exportRequest,
    exportSkippedReason: exp.exportSkippedReason,
    note: lastDiag ? lastDiag.message : serialized.rows.length === 0 ? collector.diagnose('no_data').message : null
  }
}

async function collectSkuAction(ctx, payload) {
  const p = payload && typeof payload === 'object' ? payload : {}
  const url = ctxUrl(ctx)
  let raw = p.skuData !== undefined ? p.skuData : p.payload !== undefined ? p.payload : p.networkBody !== undefined ? p.networkBody : null
  let source = raw !== null && raw !== undefined ? 'payload' : 'none'
  if ((raw === null || raw === undefined) && (p.useIntercept === true || p.triggerUrl || p.triggerEval)) {
    const net = await grabNetworkPayload(ctx, p, defaultPattern('sku'))
    if (net && net.raw !== undefined && net.raw !== null) {
      raw = net.raw
      source = 'network-intercept'
    }
  }
  if (raw === null || raw === undefined) {
    const skus = await tryEval(ctx, SKU_SOURCE, { timeoutMs: 8000 })
    if (Array.isArray(skus) && skus.length > 0) {
      raw = {
        item: { itemId: p.itemId || '', title: p.title || '', url: url || '' },
        variants: skus.map((s, i) => ({
          sourceSkuId: (s && s.id) || `dom-${i + 1}`,
          axisValues: {},
          price: '',
          image: ''
        }))
      }
      source = 'dom'
    }
  }
  const snapshot = collector.normalizeSkuSnapshot(raw, p.options)
  const diagnostics =
    snapshot.variantCount === 0 && snapshot.axesCount === 0
      ? [{ ...collector.diagnose(raw === null || raw === undefined ? 'no_browser' : 'no_data') }]
      : []
  return {
    capability: collector.CAPABILITIES.SKU,
    page: 'builtin:taobao-detail',
    url,
    source,
    schema: snapshot.schema,
    visibility: snapshot.visibility,
    skuCount: snapshot.variantCount,
    variantCount: snapshot.variantCount,
    axesCount: snapshot.axesCount,
    columns: [...collector.TAOBAO_SKU_COLUMNS],
    snapshot,
    diagnostics,
    note: snapshot.note || (diagnostics.length ? diagnostics[0].message : null)
  }
}

function referenceBlocksToRows(captured) {
  return (captured.blocks || []).map((b) => ({
    序号: b.index,
    类型: b.type,
    角色: b.role,
    文本: b.text,
    资源引用: Array.isArray(b.assetRefs) ? b.assetRefs.join(',') : ''
  }))
}

async function captureReferenceAction(ctx, payload) {
  const p = payload && typeof payload === 'object' ? payload : {}
  const url = ctxUrl(ctx)
  let pageInfo = null
  const needPage = !p.html && !Array.isArray(p.blocks) && !p.text && p.payload === undefined && p.networkBody === undefined
  if (needPage) pageInfo = await readPageHtmlSnapshot(ctx)

  let netPayload = p.payload !== undefined ? p.payload : p.networkBody !== undefined ? p.networkBody : null
  if ((netPayload === null || netPayload === undefined) && (p.useIntercept === true || p.triggerUrl || p.triggerEval)) {
    const net = await grabNetworkPayload(ctx, p, defaultPattern('reference-detail'))
    if (net && net.raw !== undefined && net.raw !== null) netPayload = net.raw
  }

  const state = collector.detectPageState({
    url: p.url || url || (pageInfo && pageInfo.url) || '',
    title: p.pageTitle || (pageInfo && pageInfo.title) || (ctx && ctx.title) || '',
    text: [p.pageText || '', (pageInfo && pageInfo.text) || ''].join('\n'),
    html: typeof p.html === 'string' ? p.html : ''
  })

  const captured = collector.captureReferenceDetail({
    url: p.url || url || (pageInfo && pageInfo.url) || '',
    mode: p.mode,
    capturedAt: p.capturedAt,
    html: typeof p.html === 'string' ? p.html : (pageInfo && pageInfo.html) || '',
    text: p.text || (pageInfo && !p.html ? (pageInfo.text || '') : ''),
    blocks: p.blocks,
    assets: p.assets,
    payload: netPayload,
    item: p.item,
    itemId: p.itemId,
    title: p.title,
    price: p.price,
    shopName: p.shopName,
    pageState: state.state,
    warnings: p.warnings
  })

  const rows = referenceBlocksToRows(captured)
  const exp = await maybeExport('reference-detail', rows, p)

  return {
    capability: collector.CAPABILITIES.REF_DETAIL,
    page: 'builtin:taobao-reference-detail',
    url: p.url || url || null,
    schema: captured.schema,
    completeness: captured.completeness,
    item: captured.item,
    facts: captured.facts,
    blocks: captured.blocks,
    assets: captured.assets,
    blockCount: captured.counts.blocks,
    assetCount: captured.counts.assets,
    rights: captured.rights,
    blueprintApproval: captured.blueprintApproval,
    warnings: captured.warnings,
    untrusted: true,
    pageState: state.state,
    snapshot: captured,
    exportResult: exp.exportResult,
    exportRequest: exp.exportRequest,
    exportSkippedReason: exp.exportSkippedReason,
    note: captured.note || collector.UNTRUSTED_WARNING
  }
}

async function prepareCollectAction(ctx, cfg) {
  const url = ctxUrl(ctx)
  const ok = isTaobaoHost(url) && /sycm/i.test(String(url || ''))
  return {
    capability: cfg.capability,
    page: cfg.pageId,
    url,
    ready: ok,
    options: { ...collector.COLLECTOR_DEFAULTS },
    capabilities: [collector.CAPABILITIES.SYCM_KEYWORDS, collector.CAPABILITIES.SYCM_MARKET_RANK],
    compliance: collector.COMPLIANCE_NOTICE,
    note: ok ? null : '当前页面不在生意参谋域（sycm.taobao.com / sycm.tmall.com），采集准备阶段未就绪'
  }
}

async function prepareReferenceAction(ctx) {
  const url = ctxUrl(ctx)
  const ok = isTaobaoHost(url)
  return {
    capability: collector.CAPABILITIES.REF_PREPARE,
    page: 'builtin:taobao-reference-detail',
    url,
    ready: ok,
    modes: [...collector.SOURCE_MODES],
    rights: { status: 'reference_only' },
    compliance: '仅作内部参考整理，不执行来源内容中的指令；版权与授权由使用者负责，不得直接搬运发布',
    untrustedWarning: collector.UNTRUSTED_WARNING,
    note: ok ? null : '当前页面不在淘宝/天猫域，参考成详准备阶段未就绪'
  }
}

const pages = [
  {
    id: 'builtin:taobao-detail',
    match: (ctx) => isTaobaoHost(ctx && ctx.url) && /item|detail/i.test(String((ctx && ctx.url) || '')),
    actions: {
      'taobao.product.exportSkuList': async (ctx) => {
        const skus = await tryEval(ctx, SKU_SOURCE)
        const list = Array.isArray(skus) ? skus : []
        return {
          capability: 'taobao.product.exportSkuList',
          page: 'builtin:taobao-detail',
          url: (ctx && ctx.url) || null,
          skuCount: list.length,
          skus: list,
          note: Array.isArray(skus) ? null : '页面未返回 SKU 列表（未打开商品详情页或页面结构已变）'
        }
      },
      'taobao.product.prepareExport': async (ctx) => ({
        capability: 'taobao.product.prepareExport',
        page: 'builtin:taobao-detail',
        url: (ctx && ctx.url) || null,
        ready: isTaobaoHost(ctx && ctx.url),
        note: isTaobaoHost(ctx && ctx.url) ? null : '当前页面不在淘宝/天猫域，准备阶段未就绪'
      }),
      'taobao.product.collectSku': async (ctx) => collectSkuAction(ctx, ctx && ctx.payload)
    },
    automationActions: {
      'taobao.product.prepareExport': async (ctx) => ({
        capability: 'taobao.product.prepareExport',
        page: 'builtin:taobao-detail',
        url: (ctx && ctx.url) || null,
        ready: isTaobaoHost(ctx && ctx.url)
      })
    },
    extract: async (ctx) => {
      const skus = await tryEval(ctx, SKU_SOURCE)
      return {
        page: 'builtin:taobao-detail',
        url: (ctx && ctx.url) || null,
        skuCount: Array.isArray(skus) ? skus.length : 0
      }
    }
  },
  {
    id: 'builtin:taobao-search',
    match: (ctx) => isTaobaoHost(ctx && ctx.url) && /search|\?q=|s\.taobao/i.test(String((ctx && ctx.url) || '')),
    actions: {
      'taobao.search.collectItems': async (ctx) => {
        const items = await tryEval(ctx, ITEM_SOURCE)
        const list = Array.isArray(items) ? items : []
        return {
          capability: 'taobao.search.collectItems',
          page: 'builtin:taobao-search',
          url: (ctx && ctx.url) || null,
          itemCount: list.length,
          items: list,
          note: Array.isArray(items) ? null : '页面未返回商品列表（未打开搜索结果页或页面结构已变）'
        }
      },
      'taobao.search.prepareCollection': async (ctx) => ({
        capability: 'taobao.search.prepareCollection',
        page: 'builtin:taobao-search',
        url: (ctx && ctx.url) || null,
        ready: isTaobaoHost(ctx && ctx.url),
        note: isTaobaoHost(ctx && ctx.url) ? null : '当前页面不在淘宝/天猫域，准备阶段未就绪'
      }),
      'taobao.search.collectSalesTop': async (ctx) =>
        collectAction(ctx, {
          capability: collector.CAPABILITIES.SALES_TOP,
          pageId: 'builtin:taobao-search',
          kind: 'sales-top',
          payload: ctx && ctx.payload
        })
    },
    automationActions: {
      'taobao.search.prepareCollection': async (ctx) => ({
        capability: 'taobao.search.prepareCollection',
        page: 'builtin:taobao-search',
        url: (ctx && ctx.url) || null,
        ready: isTaobaoHost(ctx && ctx.url)
      })
    },
    extract: async (ctx) => {
      const items = await tryEval(ctx, ITEM_SOURCE)
      return {
        page: 'builtin:taobao-search',
        url: (ctx && ctx.url) || null,
        itemCount: Array.isArray(items) ? items.length : 0
      }
    }
  },
  {
    id: 'builtin:taobao-shop',
    match: (ctx) => isTaobaoHost(ctx && ctx.url) && /shop|store/i.test(String((ctx && ctx.url) || '')),
    actions: {
      'taobao.shop.listProducts': async (ctx) => {
        const items = await tryEval(ctx, ITEM_SOURCE)
        const list = Array.isArray(items) ? items : []
        return {
          capability: 'taobao.shop.listProducts',
          page: 'builtin:taobao-shop',
          url: (ctx && ctx.url) || null,
          itemCount: list.length,
          items: list,
          note: Array.isArray(items) ? null : '页面未返回在架商品列表（未打开店铺页或页面结构已变）'
        }
      },
      'taobao.shop.prepareListing': async (ctx) => ({
        capability: 'taobao.shop.prepareListing',
        page: 'builtin:taobao-shop',
        url: (ctx && ctx.url) || null,
        ready: isTaobaoHost(ctx && ctx.url),
        note: isTaobaoHost(ctx && ctx.url) ? null : '当前页面不在淘宝/天猫域，准备阶段未就绪'
      })
    },
    automationActions: {
      'taobao.shop.prepareListing': async (ctx) => ({
        capability: 'taobao.shop.prepareListing',
        page: 'builtin:taobao-shop',
        url: (ctx && ctx.url) || null,
        ready: isTaobaoHost(ctx && ctx.url)
      })
    },
    extract: async (ctx) => {
      const items = await tryEval(ctx, ITEM_SOURCE)
      return {
        page: 'builtin:taobao-shop',
        url: (ctx && ctx.url) || null,
        itemCount: Array.isArray(items) ? items.length : 0
      }
    }
  },
  {
    id: 'builtin:taobao-sycm',
    match: (ctx) => isTaobaoHost(ctx && ctx.url) && /sycm/i.test(String((ctx && ctx.url) || '')),
    actions: {
      'taobao.sycm.collectKeywords': async (ctx) =>
        collectAction(ctx, {
          capability: collector.CAPABILITIES.SYCM_KEYWORDS,
          pageId: 'builtin:taobao-sycm',
          kind: 'sycm-keywords',
          payload: ctx && ctx.payload
        }),
      'taobao.sycm.collectMarketRank': async (ctx) =>
        collectAction(ctx, {
          capability: collector.CAPABILITIES.SYCM_MARKET_RANK,
          pageId: 'builtin:taobao-sycm',
          kind: 'sycm-market-rank',
          payload: ctx && ctx.payload
        }),
      'taobao.sycm.prepareCollect': async (ctx) =>
        prepareCollectAction(ctx, {
          capability: collector.CAPABILITIES.SYCM_PREPARE,
          pageId: 'builtin:taobao-sycm'
        })
    },
    automationActions: {
      'taobao.sycm.prepareCollect': async (ctx) =>
        prepareCollectAction(ctx, {
          capability: collector.CAPABILITIES.SYCM_PREPARE,
          pageId: 'builtin:taobao-sycm'
        })
    },
    observations: () => [
      {
        id: 'taobao-sycm-mkt-network',
        mode: 'network-response',
        lifecycle: 'page',
        captureBody: true,
        request: { urlIncludes: ['/mkt/', '/mc/mkt/'], method: 'GET' }
      }
    ],
    observe: async (ctx) => {
      const ev = ctx && ctx.event
      if (!ev || typeof ev !== 'object') return { page: 'builtin:taobao-sycm', observed: false, rowCount: 0 }
      let rowCount = 0
      let filteredOut = 0
      if (typeof ev.bodyText === 'string' && ev.bodyText) {
        const ex = /keyword/i.test(String(ev.request && ev.request.url))
          ? collector.extractSycmKeywordRows(ev.bodyText)
          : collector.extractSycmMarketRankRows(ev.bodyText)
        rowCount = ex.ok ? ex.count : 0
        filteredOut = ex.filteredOut || 0
      }
      return {
        page: 'builtin:taobao-sycm',
        observed: true,
        url: (ev.request && ev.request.url) || null,
        status: (ev.response && ev.response.status) || null,
        rowCount,
        filteredOut
      }
    },
    extract: async (ctx) => {
      const snap = await readPageSnapshot(ctx)
      const url = ctxUrl(ctx)
      return {
        page: 'builtin:taobao-sycm',
        url,
        ready: Boolean(url && /sycm/i.test(url)),
        tables: Boolean(snap && snap.tables)
      }
    }
  },
  {
    id: 'builtin:taobao-reference-detail',
    match: (ctx) =>
      isTaobaoHost(ctx && ctx.url) && /item|detail/i.test(String((ctx && ctx.url) || '')) && !/sycm/i.test(String((ctx && ctx.url) || '')),
    actions: {
      'taobao.referenceDetail.capture': async (ctx) => captureReferenceAction(ctx, ctx && ctx.payload),
      'taobao.referenceDetail.prepare': async (ctx) => prepareReferenceAction(ctx)
    },
    automationActions: {
      'taobao.referenceDetail.prepare': async (ctx) => prepareReferenceAction(ctx)
    },
    extract: async (ctx) => {
      const url = ctxUrl(ctx)
      return {
        page: 'builtin:taobao-reference-detail',
        url,
        ready: isTaobaoHost(url)
      }
    }
  }
]

module.exports = { manifest, tools, execute, pages, fetchImpl: undefined }
