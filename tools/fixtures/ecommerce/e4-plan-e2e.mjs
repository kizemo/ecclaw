// E4 端到端离线校验：自造 xlsx 夹具 → 词根/需求/售卖企划（mock 模型）→ 20 列清单 → 人工复核 → 导出回读。
// 用法：node tools/fixtures/ecommerce/e4-plan-e2e.mjs
// 纪律：不联网（fetchImpl 为内存 mock，baseUrl 用 .invalid 占位）；产物只写 C:\Temp\ecclaw-verify\e4-plan-check\；
//       stdout 输出单行 JSON，由 tools/ecommerce-selftest.cjs 解析断言。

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
const OUT_DIR = 'C:/Temp/ecclaw-verify/e4-plan-check'
const JOBS_DIR = path.join(OUT_DIR, 'jobs')

const result = {
  ok: false,
  prompts: {},
  model: {},
  job: {},
  gates: {},
  stream: {},
  review: {},
  export: {},
  determinism: false,
  files: {}
}

const DEMAND_TYPES = ['品类', '属性', '人群', '功能', '场景', '风格', '品牌', '定制']

function demandTypeOf(root) {
  if (root.includes('大容量') || root.includes('便携')) return '属性'
  if (root.includes('儿童')) return '人群'
  if (root.includes('礼物')) return '场景'
  if (root.includes('保温杯')) return '品类'
  return '属性'
}

function splitRoots(keyword) {
  const parts = []
  const order = [
    ['大容量', '属性'],
    ['儿童', '人群'],
    ['礼物', '场景'],
    ['便携', '属性'],
    ['保温杯', '品类']
  ]
  let rest = keyword
  for (const [root, type] of order) {
    if (rest.includes(root)) {
      parts.push({ r: root, t: type })
      rest = rest.replace(root, '')
    }
  }
  if (rest) parts.push({ r: rest, t: '属性' })
  return parts
}

function planTemplate(category) {
  return {
    版本: 'MARKETING_PLAN_V1',
    商品定义: category,
    总主张: {
      主标题: '一整天都暖和',
      副标题: '便携不漏水',
      用户受益: '随时喝热水',
      竞争理由: '双层真空锁温',
      证据标签: ['材质']
    },
    论点数量: 6,
    论点: Array.from({ length: 6 }, (_, i) => ({
      角色: i < 2 ? '结果利益' : i < 4 ? '竞争差异' : '决策保障',
      短标题: '短标题' + (i + 1),
      明确解释: '解释' + (i + 1),
      支撑理由: '理由',
      论据: ['论据'],
      证据需求: ['证据'],
      视觉证明: '图'
    })),
    场景承接: [{ 短文案: '通勤路上' }]
  }
}

async function main() {
  const pa = await import(pathToFileURL(path.join(ROOT, 'electron', 'main', 'platform-actions.ts')).href)
  const dp = await import(pathToFileURL(path.join(ROOT, 'electron', 'main', 'document-preview.ts')).href)
  const runner = await import(
    pathToFileURL(path.join(ROOT, 'electron', 'main', 'ecommerce', 'link-plan-runner.ts')).href
  )
  const prompts = await import(
    pathToFileURL(path.join(ROOT, 'electron', 'main', 'ecommerce', 'prompts.ts')).href
  )
  const modelClient = await import(
    pathToFileURL(path.join(ROOT, 'electron', 'main', 'ecommerce', 'model-client.ts')).href
  )

  const buildXlsxBytes = pa.buildXlsxBytes
  const buildCsvContent = pa.buildCsvContent
  const extractXlsxFirstSheetFromBytes = dp.extractXlsxFirstSheetFromBytes
  const core = runner.loadLinkPlanCore(path.join(ROOT, 'resources', 'ecommerce'))

  fs.rmSync(OUT_DIR, { recursive: true, force: true })
  fs.mkdirSync(JOBS_DIR, { recursive: true })

  /* ---------- 0. 提示词白名单 ---------- */
  const ecommerceDir = path.join(ROOT, 'resources', 'ecommerce')
  const systemRoot = prompts.loadLinkPrompt(ecommerceDir, 'linkmatrix-keyword-root')
  const systemClassify = prompts.loadLinkPrompt(ecommerceDir, 'linkmatrix-demand-classify')
  const systemBrief = prompts.loadLinkPrompt(ecommerceDir, 'linkmatrix-selling-brief')
  let blockedCode = ''
  try {
    prompts.loadLinkPrompt(ecommerceDir, '../openclaw.json')
  } catch (err) {
    blockedCode = err && err.code ? String(err.code) : ''
  }
  let notAllowedCode = ''
  try {
    prompts.loadLinkPrompt(ecommerceDir, 'image-main-role')
  } catch (err) {
    notAllowedCode = err && err.code ? String(err.code) : ''
  }
  const messages = prompts.buildMessages(ecommerceDir, 'linkmatrix-demand-classify', { roots: ['保温杯'] })
  result.prompts = {
    count: prompts.LINK_PROMPT_IDS.length,
    allowed: systemRoot.length > 0 && systemClassify.length > 0 && systemBrief.length > 0,
    keywordPromptOk: systemRoot.includes('词根拆解'),
    classifyPromptOk: systemClassify.includes('需求类型'),
    briefPromptOk: systemBrief.includes('电商创意总监'),
    roles: messages.map((m) => m.role).join(','),
    userJson: messages[1] && messages[1].content === JSON.stringify({ roots: ['保温杯'] }),
    traversalCode: blockedCode,
    notAllowedCode
  }

  /* ---------- 1. 夹具 xlsx 回读 ---------- */
  const kwBytes = fs.readFileSync(path.join(HERE, 'e4-word-roots.xlsx'))
  const marketBytes = fs.readFileSync(path.join(HERE, 'e4-market-rank.xlsx'))
  const kwFirst = await extractXlsxFirstSheetFromBytes(kwBytes)
  const marketFirst = await extractXlsxFirstSheetFromBytes(marketBytes)
  const kwTableRaw = { sheets: [{ name: kwFirst.sheetName, columns: kwFirst.columns, rows: kwFirst.rows }] }
  const marketTableRaw = {
    sheets: [{ name: marketFirst.sheetName, columns: marketFirst.columns, rows: marketFirst.rows }]
  }
  const parsedKw = core.parseTable(kwTableRaw, 'keywords')
  result.fixtures = {
    kwSheet: kwFirst.sheetName,
    kwColumns: kwFirst.columns,
    marketSheet: marketFirst.sheetName,
    marketColumnCount: marketFirst.columns.length,
    kwParsed: parsedKw.records.length,
    kwCounts: parsedKw.counts
  }

  /* ---------- 2. 模型配置（占位端点，fetch 为内存 mock） ---------- */
  const configPath = path.join(OUT_DIR, 'mock-openclaw.json')
  fs.writeFileSync(
    configPath,
    JSON.stringify(
      {
        models: {
          providers: {
            mock: {
              baseUrl: 'https://mock.invalid/v1',
              apiKey: 'test-key-placeholder',
              api: 'openai-completions',
              models: [{ id: 'mock-chat', name: 'mock-chat' }]
            }
          }
        },
        agents: { defaults: { model: { primary: 'mock/mock-chat' } } }
      },
      null,
      2
    ),
    'utf8'
  )

  let missingCode = ''
  try {
    modelClient.readModelConfig(path.join(OUT_DIR, 'no-such-config.json'))
  } catch (err) {
    missingCode = err && err.code ? String(err.code) : ''
  }
  const readCfg = modelClient.readModelConfig(configPath)
  const unified = await modelClient.unifiedTextJson({
    transport: {
      callModel: async (req) => {
        if (req.attempt === 1) return 'not json at all'
        return '```json\n{"a":1}\n```'
      }
    },
    promptId: 'linkmatrix-demand-classify',
    input: {},
    validate: (value) => value
  })
  const httpBadTransport = modelClient.createChatTransport({
    ecommerceDir,
    configPath,
    fetchImpl: async () => ({ ok: false, status: 401, json: async () => ({}) })
  })
  let httpErrorCode = ''
  let httpErrorMsg = ''
  try {
    await httpBadTransport.callModel({ promptId: 'linkmatrix-demand-classify', input: { roots: [] } })
  } catch (err) {
    httpErrorCode = err && err.code ? String(err.code) : ''
    httpErrorMsg = err && err.message ? String(err.message) : ''
  }
  result.model = {
    configModel: readCfg.model,
    configApi: readCfg.api,
    missingCode,
    unifiedAttempts: unified.attempts,
    unifiedWarnings: unified.warnings.length,
    unifiedValue: unified.value,
    httpErrorCode,
    httpErrorMsg,
    httpLeaksKey: httpErrorMsg.includes('test-key-placeholder')
  }

  /* ---------- 3. mock fetch：按 system 文本识别三种提示词 ---------- */
  const called = []
  const fetchCalls = []
  const fetchImpl = async (url, init) => {
    fetchCalls.push({ url, method: init && init.method })
    const payload = JSON.parse(init.body)
    const msgs = Array.isArray(payload.messages) ? payload.messages : []
    const systemMsg = msgs.find((m) => m.role === 'system')
    const userMsg = msgs.find((m) => m.role === 'user')
    const system = systemMsg ? systemMsg.content : ''
    const input = JSON.parse(userMsg ? userMsg.content : '{}')
    let content = ''
    if (system.includes('词根拆解')) {
      called.push('keyword-root')
      const map = {}
      for (const keyword of input.keywords || []) map[keyword] = splitRoots(keyword)
      content = JSON.stringify(map)
    } else if (system.includes('需求类型')) {
      called.push('demand-classify')
      const map = {}
      for (const root of input.roots || []) map[root] = demandTypeOf(root)
      content = JSON.stringify(map)
    } else if (system.includes('电商创意总监')) {
      called.push('selling-brief')
      const map = {}
      for (const combo of input.combos || []) map[combo.comboId] = planTemplate(input.category || '保温杯')
      content = '```json\n' + JSON.stringify(map) + '\n```'
    } else {
      throw new Error('unexpected prompt')
    }
    return { ok: true, status: 200, json: async () => ({ choices: [{ message: { content } }] }) }
  }

  const baseOpts = {
    jobsDir: JOBS_DIR,
    ecommerceDir,
    configPath,
    fetchImpl,
    now: '2026-12-22T02:00:00.000Z'
  }

  /* ---------- 4. 创建 → 估算 → 确认门 → 运行 ---------- */
  const spec = (jobId) => ({
    jobId,
    category: '保温杯',
    tables: { keywords: kwTableRaw, market: marketTableRaw },
    sources: { pageCategory: '保温杯', hotWordCategory: '保温杯', userCategory: '保温杯' },
    options: { retries: 1 }
  })
  const created = runner.createPersistedJob(baseOpts, spec('e4-e2e-1'))
  const jobFile = path.join(JOBS_DIR, 'e4-e2e-1.json')
  const listed = runner.listPersistedJobs(baseOpts)
  const estimated = runner.estimatePersistedJob(baseOpts, 'e4-e2e-1')

  let startBeforeConfirm = ''
  try {
    runner.startPersistedJob(baseOpts, 'e4-e2e-1')
  } catch (err) {
    startBeforeConfirm = err && err.code ? String(err.code) : ''
  }
  let confirmFalse = ''
  try {
    runner.confirmPersistedBudget(baseOpts, 'e4-e2e-1', { confirmedByUser: false })
  } catch (err) {
    confirmFalse = err && err.code ? String(err.code) : ''
  }
  let confirmFpBad = ''
  try {
    runner.confirmPersistedBudget(baseOpts, 'e4-e2e-1', {
      confirmedByUser: true,
      estimateFingerprint: 'deadbeef'
    })
  } catch (err) {
    confirmFpBad = err && err.code ? String(err.code) : ''
  }
  let runBeforeConfirm = ''
  try {
    await runner.runPersistedJob(baseOpts, 'e4-e2e-1')
  } catch (err) {
    runBeforeConfirm = err && err.code ? String(err.code) : ''
  }

  const confirmed = runner.confirmPersistedBudget(baseOpts, 'e4-e2e-1', {
    confirmedByUser: true,
    estimateFingerprint: estimated.estimateFingerprint
  })
  const started = runner.startPersistedJob(baseOpts, 'e4-e2e-1')
  const run = await runner.runPersistedJob(baseOpts, 'e4-e2e-1')
  const job = run.job

  result.gates = {
    createdStatus: created.status,
    jobFileExists: fs.existsSync(jobFile),
    listedCount: listed.length,
    listedFirstStatus: listed[0] ? listed[0].status : '',
    estimateModelCalls: estimated.budget.estimatedModelCalls,
    estimateRuntimeCalls: estimated.budget.estimatedRuntimeCalls,
    fingerprintPresent: typeof estimated.estimateFingerprint === 'string' && estimated.estimateFingerprint.length > 0,
    startBeforeConfirm,
    confirmFalse,
    confirmFpBad,
    runBeforeConfirm,
    confirmedByUser: confirmed.budget.confirmedByUser === true,
    startedStatus: started.status,
    runOutcome: run.outcome,
    runOk: run.ok,
    modelCalls: job.usage ? job.usage.modelCalls : null,
    runtimeCalls: job.usage ? job.usage.runtimeCalls : null,
    fetchCount: fetchCalls.length,
    called: called.join(',')
  }

  const rows = job.result && Array.isArray(job.result.rows) ? job.result.rows : []
  result.job = {
    status: job.status,
    rowCount: rows.length,
    columns: core.COLUMNS.length,
    row0Keys: rows[0] ? Object.keys(rows[0]) : [],
    row0LinkId: rows[0] ? rows[0]['链接编号'] : '',
    lastLinkId: rows[rows.length - 1] ? rows[rows.length - 1]['链接编号'] : '',
    links: job.result ? job.result.links : null,
    aiUsed: job.result ? job.result.aiUsed : null,
    fileName: job.result ? job.result.fileName : '',
    titleFailures: job.result && Array.isArray(job.result.titleFailures) ? job.result.titleFailures.length : null,
    sheets: job.result && Array.isArray(job.result.sheets) ? job.result.sheets.length : 0
  }
  const expectedColumns = core.COLUMNS
  result.job.rowKeysMatchColumns =
    rows[0] &&
    JSON.stringify(Object.keys(rows[0])) === JSON.stringify(expectedColumns) &&
    rows.every((r) => JSON.stringify(Object.keys(r)) === JSON.stringify(expectedColumns))

  /* ---------- 5. 确定性：同一输入第二次运行结果一致 ---------- */
  const created2 = runner.createPersistedJob(baseOpts, spec('e4-e2e-2'))
  const estimated2 = runner.estimatePersistedJob(baseOpts, 'e4-e2e-2')
  runner.confirmPersistedBudget(baseOpts, 'e4-e2e-2', {
    confirmedByUser: true,
    estimateFingerprint: estimated2.estimateFingerprint
  })
  runner.startPersistedJob(baseOpts, 'e4-e2e-2')
  const run2 = await runner.runPersistedJob(baseOpts, 'e4-e2e-2')
  const rows2 = run2.job.result && Array.isArray(run2.job.result.rows) ? run2.job.result.rows : []
  result.determinism =
    created2.status === 'draft' &&
    run2.outcome === 'reviewing' &&
    JSON.stringify(rows) === JSON.stringify(rows2)

  /* ---------- 6. 人工复核：预览 / 类目更正 / 排除-恢复 / 确认重编号 ---------- */
  const preview = runner.previewPersistedJob(baseOpts, 'e4-e2e-1', 1)
  const categoryAttempt = runner.correctPersistedCategory(baseOpts, 'e4-e2e-1', '密封件')
  const excluded = runner.excludePersistedPage(baseOpts, 'e4-e2e-1', 'page-1')
  let keepConflict = ''
  try {
    runner.keepPersistedPage(baseOpts, 'e4-e2e-1', 'page-1')
  } catch (err) {
    keepConflict = err && err.code ? String(err.code) : ''
  }
  let exportBeforeConfirm = ''
  try {
    runner.exportPersistedJob(baseOpts, 'e4-e2e-1', 'xlsx')
  } catch (err) {
    exportBeforeConfirm = err && err.code ? String(err.code) : ''
  }
  const restored = runner.restorePersistedPage(baseOpts, 'e4-e2e-1', 'page-1')
  const confirmedKeep = runner.confirmPersistedKeep(baseOpts, 'e4-e2e-1')
  const doneJob = confirmedKeep.job
  const doneRows =
    doneJob && doneJob.result && Array.isArray(doneJob.result.rows) ? doneJob.result.rows : []

  result.review = {
    previewPageId: preview.page ? preview.page.id : '',
    previewRows: preview.rows ? preview.rows.length : 0,
    previewTotalPages: preview.page ? preview.page.totalPages : 0,
    categoryOk: categoryAttempt.ok === true,
    categoryCode: categoryAttempt.code,
    excludedOk: excluded.ok === true,
    excludedPages: excluded.job ? excluded.job.manualReview.excludedPages : [],
    keepConflict,
    exportBeforeConfirm,
    restoredPages: restored.job ? restored.job.manualReview.excludedPages : null,
    confirmOk: confirmedKeep.ok === true,
    confirmStatus: doneJob ? doneJob.status : '',
    confirmRowCount: confirmedKeep.rowCount,
    confirmLinkIds: doneRows.map((r) => r['链接编号']).join(','),
    confirmedKeepFlag: doneJob ? doneJob.manualReview.confirmedKeep : null
  }

  /* ---------- 7. 导出：xlsx/csv 回读 + EC_LINK_PLAN_V1 输出形状 ---------- */
  const xReq = runner.exportPersistedJob(baseOpts, 'e4-e2e-1', 'xlsx')
  const cReq = runner.exportPersistedJob(baseOpts, 'e4-e2e-1', 'csv')
  const xlsxSpec = xReq.input.workbooks[0]
  const xlsxBytesOut = await buildXlsxBytes(xlsxSpec)
  const xlsxOutPath = path.join(OUT_DIR, xlsxSpec.fileName)
  fs.writeFileSync(xlsxOutPath, Buffer.from(xlsxBytesOut))
  const xlsxBack = await extractXlsxFirstSheetFromBytes(Buffer.from(xlsxBytesOut))

  const csvSpec = cReq.input.tables[0]
  const csvTextRaw = String(await buildCsvContent(csvSpec))
  const csvOutPath = path.join(OUT_DIR, csvSpec.fileName)
  fs.writeFileSync(csvOutPath, csvTextRaw, 'utf8')
  const csvHasBom = csvTextRaw.charCodeAt(0) === 0xfeff
  const csvBody = csvHasBom ? csvTextRaw.slice(1) : csvTextRaw
  const csvLines = csvBody.split(/\r\n/).filter((line, i, arr) => line !== '' || i < arr.length - 1)
  while (csvLines.length && csvLines[csvLines.length - 1] === '') csvLines.pop()

  const planOutput = runner.planOutputOfPersistedJob(baseOpts, 'e4-e2e-1')
  result.export = {
    xlsxOp: xReq.op,
    xlsxFormat: xReq.format,
    xlsxFileName: xlsxSpec.fileName,
    xlsxSheetName: xlsxSpec.sheets[0].name,
    xlsxSpecColumns: xlsxSpec.sheets[0].columns.length,
    xlsxSpecRows: xlsxSpec.sheets[0].rows.length,
    xlsxBackColumns: xlsxBack.columns.length,
    xlsxBackColumn0: xlsxBack.columns[0],
    xlsxBackRows: xlsxBack.rows.length,
    xlsxBackFirstCell: xlsxBack.rows[0] ? xlsxBack.rows[0][0] : '',
    xlsxBackLastCell: xlsxBack.rows[xlsxBack.rows.length - 1]
      ? xlsxBack.rows[xlsxBack.rows.length - 1][0]
      : '',
    csvOp: cReq.op,
    csvFormat: cReq.format,
    csvFileName: csvSpec.fileName,
    csvSpecColumns: csvSpec.columns.length,
    csvSpecRows: csvSpec.rows.length,
    csvHasBom,
    csvLineCount: csvLines.length,
    csvHeader: csvLines[0],
    csvFirstLine: csvLines[1] || '',
    outputKeys: Object.keys(planOutput),
    outputColumns: Array.isArray(planOutput.columns) ? planOutput.columns.length : 0,
    outputRows: Array.isArray(planOutput.rows) ? planOutput.rows.length : 0,
    outputRowKeys: planOutput.rows && planOutput.rows[0] ? Object.keys(planOutput.rows[0]).length : 0,
    outputManualReviewKeys: planOutput.manualReview ? Object.keys(planOutput.manualReview) : [],
    outputBudgetKeys: planOutput.budget ? Object.keys(planOutput.budget) : []
  }
  result.files = {
    jobFile: jobFile.replace(/\\/g, '/'),
    xlsxOut: xlsxOutPath.replace(/\\/g, '/'),
    csvOut: csvOutPath.replace(/\\/g, '/'),
    xlsxBytes: Buffer.from(xlsxBytesOut).byteLength,
    csvBytes: Buffer.byteLength(csvTextRaw, 'utf8')
  }

  /* ---------- 8. 暂停 / 继续 / 终止（持久化状态机） ---------- */
  runner.createPersistedJob(baseOpts, spec('e4-e2e-3'))
  const e3est = runner.estimatePersistedJob(baseOpts, 'e4-e2e-3')
  runner.confirmPersistedBudget(baseOpts, 'e4-e2e-3', {
    confirmedByUser: true,
    estimateFingerprint: e3est.estimateFingerprint
  })
  runner.startPersistedJob(baseOpts, 'e4-e2e-3')
  const paused = runner.pausePersistedJob(baseOpts, 'e4-e2e-3')
  const resumed = runner.resumePersistedJob(baseOpts, 'e4-e2e-3')
  const terminated = runner.terminatePersistedJob(baseOpts, 'e4-e2e-3', 'selftest')
  const persisted3 = runner.readPersistedJob(baseOpts, 'e4-e2e-3')
  result.stream = {
    pausedStatus: paused.status,
    resumedStatus: resumed.status,
    terminatedStatus: terminated.status,
    persistedStatus: persisted3.status,
    persistedResultNull: persisted3.result === null
  }

  /* ---------- 9. 非法类目 → 人工更正为合法类目（真实评估器路径） ---------- */
  const badSpec = { ...spec('e4-e2e-4'), category: '123' }
  runner.createPersistedJob(baseOpts, badSpec)
  const badEst = runner.estimatePersistedJob(baseOpts, 'e4-e2e-4')
  runner.confirmPersistedBudget(baseOpts, 'e4-e2e-4', {
    confirmedByUser: true,
    estimateFingerprint: badEst.estimateFingerprint
  })
  runner.startPersistedJob(baseOpts, 'e4-e2e-4')
  const badRun = await runner.runPersistedJob(baseOpts, 'e4-e2e-4')
  const fixedCat = runner.correctPersistedCategory(baseOpts, 'e4-e2e-4', '保温杯')
  const fixedPersisted = runner.readPersistedJob(baseOpts, 'e4-e2e-4')
  result.correction = {
    badStatus: badRun.outcome,
    ok: fixedCat.ok === true,
    from: fixedCat.from || '',
    to: fixedCat.to || (fixedCat.job ? fixedCat.job.category : ''),
    persistedCategory: fixedPersisted.category,
    corrections: fixedPersisted.manualReview
      ? fixedPersisted.manualReview.categoryCorrections
      : []
  }

  result.ok = true
}

let finished = false
function finish() {
  if (finished) return
  finished = true
  fs.mkdirSync(OUT_DIR, { recursive: true })
  try {
    fs.writeFileSync(path.join(OUT_DIR, 'e4-plan-e2e-result.json'), JSON.stringify(result, null, 2), 'utf8')
  } catch {
    /* 结果落盘失败不影响 stdout 输出 */
  }
  console.log(JSON.stringify(result))
}
main().then(finish, (err) => {
  result.error = err && err.stack ? String(err.stack) : String(err)
  result.ok = false
  finish()
})
