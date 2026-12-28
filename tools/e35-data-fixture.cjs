/**
 * E35 · 有数据态夹具生成器（仓内化复现套件 · 第 1 件）
 *
 * 背景：E34 用仓外一次性脚本造了 13 份自造夹具并跑出 14 张「有数据态」截图。
 * 仓外脚本换机即丢 ⇒ 本阶段把夹具**搬进仓内**，让任何一台机器都能一条命令
 * 复现同样的「有数据态」界面取证。
 *
 * 三条硬规矩：
 *   ① 靶子一律自造夹具；绝不写真实 profile、绝不碰用户真实数据；
 *   ② 运行期产物只落 TMP 根（tools/lib/suite-paths.cjs ⇒ 铁律 5）；
 *   ③ 路径根一律从 suite-paths 取；**不写死**用户目录与临时目录字面量。
 *
 * 本文件**零字面量 PowerShell 捕获点**（起实例只走仓内共享库
 * tools/lib/launch-sandbox-instance.cjs）⇒ 不撞 ps-decode-selftest 的普查基线（8 处）。
 *
 * 用法：
 *   node tools/e35-data-fixture.cjs --userdata <隔离目录> [--clean] [--prime] [--validate] [--json]
 */
'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { REPO_ROOT, USERDATA, TMP } = require('./lib/suite-paths.cjs')
const {
  launchSandboxInstance,
  stopSandboxInstance,
  killElectronByUserDataDir
} = require('./lib/launch-sandbox-instance.cjs')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* ================= 隔离守卫（fail-closed） ================= */

const normalize = (p) => String(p || '').replace(/\\/g, '/').replace(/\/+$/, '')

/** child 是否在 parent 之内（含相等） */
function isUnder(child, parent) {
  const c = normalize(child).toLowerCase()
  const p = normalize(parent).toLowerCase()
  if (!c || !p) return false
  return c === p || c.startsWith(p + '/')
}

/**
 * 目标目录必须满足：绝对路径 ∧ 落在 TMP 根下 ∧ 不在仓库内
 * ∧ 不在真实 profile / %APPDATA% 内。任一条不满足 ⇒ 抛错（fail-closed），
 * 绝不「降级放行」（破坏性靶子必须是自造夹具）。
 *
 * @param {string} dir
 * @returns {string} 规范化后的绝对路径
 */
function assertIsolatedTarget(dir) {
  if (!dir || typeof dir !== 'string') throw new Error('隔离守卫：目标目录为空')
  if (!path.isAbsolute(dir)) throw new Error('隔离守卫：目标目录必须是绝对路径：' + dir)
  const target = normalize(path.resolve(dir))
  const tmpRoot = normalize(TMP)
  const repo = normalize(REPO_ROOT)
  const realProfile = normalize(USERDATA)
  const appData = normalize(process.env.APPDATA || '')
  if (isUnder(target, repo)) throw new Error('隔离守卫：拒绝写入仓库目录内：' + target)
  if (realProfile && isUnder(target, realProfile))
    throw new Error('隔离守卫：拒绝写入真实用户 profile：' + target)
  if (appData && isUnder(target, appData))
    throw new Error('隔离守卫：拒绝写入 %APPDATA% 内：' + target)
  if (!isUnder(target, tmpRoot))
    throw new Error(
      '隔离守卫：目标目录必须位于运行期产物根 TMP 下：' + tmpRoot + '（当前：' + target + '）'
    )
  return path.resolve(dir)
}

/* ================= 小工具 ================= */

function mkdir(p) {
  fs.mkdirSync(p, { recursive: true })
}

function writeJson(p, obj) {
  mkdir(path.dirname(p))
  fs.writeFileSync(p, `${JSON.stringify(obj, null, 2)}\n`, 'utf8')
}

function writeText(p, text) {
  mkdir(path.dirname(p))
  fs.writeFileSync(p, text, 'utf8')
}

function readJson(p) {
  try {
    return { ok: true, value: JSON.parse(fs.readFileSync(p, 'utf8')) }
  } catch (e) {
    return { ok: false, value: null, error: String((e && e.message) || e) }
  }
}

function listDirs(dir) {
  try {
    return fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort()
  } catch {
    return []
  }
}

function listFiles(dir, ext) {
  try {
    return fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isFile() && (!ext || e.name.toLowerCase().endsWith(ext.toLowerCase())))
      .map((e) => e.name)
      .sort()
  } catch {
    return []
  }
}

/**
 * 清空隔离目录（先按 user-data 目录终止残留 electron，再删）。
 *
 * 注意：安装件的主进程名是 ecclaw.exe，不是 electron.exe ⇒
 * `killElectronByUserDataDir` 命中不到它；安装件实例由 `stopSandboxInstance`
 * 按 pid 杀进程树（那是唯一可靠的回收路径）。这里只是兜底。
 */
function resetIsolatedDir(dir) {
  const target = assertIsolatedTarget(dir)
  let warning = ''
  try {
    killElectronByUserDataDir(target)
  } catch {
    /* 没有残留实例 */
  }
  try {
    fs.rmSync(target, { recursive: true, force: true })
  } catch (e) {
    warning = '清理目录失败（可能有残留实例占着文件）：' + String((e && e.message) || e)
  }
  fs.mkdirSync(target, { recursive: true })
  return { dir: target, warning }
}

/* ================= 夹具内容（E34 原样迁移 · 文案改为 E35） ================= */

/** 夹具事件命名空间（宿主只读、不写、不压、不删） */
const EVENT_FIXTURE_BASENAME = 'fixture-events-2026-12-25.jsonl'

/** E41：自动化运行历史夹具文件名（落在 stateDir 下） */
const RUN_HISTORY_BASENAME = 'automation-runs.json'

/** E41：故意损坏的自动化脚本（相对 userData 根；位于本地脚本目录内的子目录 ⇒ 可删除） */
const BROKEN_SCRIPT_REL = path.join('automation-scripts', '_broken', '演示损坏脚本.json')

/**
 * 写 15 项自造夹具到隔离 user-data 目录（E41 起 15 项：原 13 项 + 运行历史 + 损坏脚本）。
 *
 * 写盘契约（逐条读仓内源码核实过）：
 *   - Provider：openclaw.json 的 models.providers.<id> 只允许
 *     baseUrl / apiKey / api / models；显示名、默认模型、local 标记在 ecclaw-settings.json 的 providerMeta；
 *   - 平台包：<userData>/platform-packages/<pkgId>/manifest.json + runtime.cjs + docs/*.md；
 *     能力 id 点分三段（<packageId>.<pageId>.<action>）；automationActions ⊆ actions；docs 指针文件必须存在；
 *   - 自动化脚本：<userData>/automation-scripts/<id>.json（DSL）；
 *   - 运行历史：<state>/automation-runs.json（数组；每条含 id/scriptId/name/ok/startedAt/finishedAt/
 *     durationMs/source/variables/steps/outputs；默认选中脚本必有记录）；
 *   - 损坏脚本：<userData>/automation-scripts/_broken/演示损坏脚本.json（故意不可解析 ⇒ 进 issues 列表）；
 *   - 文件库：<state>/file-library/files/<name>；
 *   - 画布：<state>/canvas/<documentId>.json；
 *   - 宿主事件：<userData>/host-events/fixture-events-*.jsonl；
 *   - 用户技能：<state>/user-skills/<name>/SKILL.md（frontmatter: name / description）。
 *
 * @param {string} userDataDir 隔离 user-data 目录（必须在 TMP 根下）
 * @param {object} [opts]
 * @param {boolean} [opts.clean] 先清空目录再写
 * @returns {object} manifest
 */
function writeDataFixture(userDataDir, opts) {
  const o = opts || {}
  const root = assertIsolatedTarget(userDataDir)
  if (o.clean) resetIsolatedDir(root)

  const stateDir = path.join(root, 'openclaw', '.openclaw')
  const written = []
  const put = (rel, kind) => written.push({ file: rel, kind })

  /* (A) 假 Provider —— openclaw.json 只放上游 schema 允许的字段 */
  const openclawConfig = {
    models: {
      mode: 'merge',
      providers: {
        'local-demo': {
          baseUrl: 'http://127.0.0.1:11434/v1/',
          api: 'openai-completions',
          apiKey: 'demo-local-key',
          models: [
            { id: 'demo-chat-8b', name: '演示对话模型 8B' },
            { id: 'demo-embed', name: '演示向量模型' }
          ]
        },
        'remote-demo': {
          baseUrl: 'https://demo.example.invalid/v1/',
          api: 'anthropic-messages',
          apiKey: 'demo-remote-key',
          models: [
            { id: 'demo-text', name: '演示文本模型' },
            { id: 'demo-vision', name: '演示视觉模型' }
          ]
        }
      }
    },
    agents: { defaults: { model: { primary: 'local-demo/demo-chat-8b' } } },
    gateway: { mode: 'local' }
  }
  writeJson(path.join(stateDir, 'openclaw.json'), openclawConfig)
  put(path.join('openclaw', '.openclaw', 'openclaw.json'), 'provider-config')

  const settings = {
    providerMeta: {
      'local-demo': {
        label: '本地演示模型（OpenAI 兼容）',
        defaultModel: 'demo-chat-8b',
        local: true
      },
      'remote-demo': {
        label: '远端演示服务（Anthropic 兼容）',
        defaultModel: 'demo-text',
        local: false
      }
    }
  }
  writeJson(path.join(root, 'ecclaw-settings.json'), settings)
  put('ecclaw-settings.json', 'provider-meta')

  /* (B) 本地平台包 */
  const pkgDemoShop = {
    schemaVersion: 1,
    packageId: 'demo-shop',
    displayName: '演示店铺平台包',
    version: '1.2.0',
    platform: 'demo-shop',
    sites: ['demo-shop'],
    match: ['*.demo-shop.test'],
    matchPriority: 5,
    description: 'E35 自造夹具：用于有数据态界面取证的演示店铺包。',
    runtime: 'runtime.cjs',
    pages: [
      {
        id: 'home',
        path: '/home',
        type: 'list',
        docs: 'docs/home.md',
        actions: ['demo-shop.home.exportList'],
        automationActions: ['demo-shop.home.exportList']
      },
      {
        id: 'detail',
        path: '/detail',
        type: 'detail',
        docs: 'docs/detail.md',
        actions: ['demo-shop.detail.read', 'demo-shop.detail.export'],
        automationActions: ['demo-shop.detail.read']
      }
    ]
  }
  const shopDir = path.join(root, 'platform-packages', 'demo-shop')
  writeJson(path.join(shopDir, 'manifest.json'), pkgDemoShop)
  writeText(
    path.join(shopDir, 'runtime.cjs'),
    `'use strict'\n// E35 自造夹具运行时（演示店铺）\nmodule.exports = {\n  packageId: 'demo-shop',\n  pages: { home: { observe: () => ({ title: '演示首页', items: 3 }) } }\n}\n`
  )
  writeText(
    path.join(shopDir, 'docs', 'home.md'),
    '# 演示店铺首页\n\n- 首页：展示当天的推荐商品列表。\n- 列表项支持导出。\n'
  )
  writeText(
    path.join(shopDir, 'docs', 'detail.md'),
    '# 演示商品详情页\n\n- 详情页：展示价格、库存与评价摘要。\n- 导出动作会生成 Markdown 文件。\n'
  )
  put(path.join('platform-packages', 'demo-shop', 'manifest.json'), 'platform-package')

  const pkgDemoCrm = {
    schemaVersion: 1,
    packageId: 'demo-crm',
    displayName: '演示 CRM 平台包',
    version: '0.9.1',
    platform: 'demo-crm',
    sites: ['demo-crm'],
    match: ['*.demo-crm.test'],
    matchPriority: 1,
    description: 'E35 自造夹具：用于有数据态界面取证的演示 CRM 包。',
    runtime: 'runtime.cjs',
    pages: [
      {
        id: 'leads',
        path: '/leads',
        type: 'table',
        docs: 'docs/leads.md',
        actions: ['demo-crm.leads.read', 'demo-crm.leads.export'],
        automationActions: ['demo-crm.leads.read']
      }
    ]
  }
  const crmDir = path.join(root, 'platform-packages', 'demo-crm')
  writeJson(path.join(crmDir, 'manifest.json'), pkgDemoCrm)
  writeText(
    path.join(crmDir, 'runtime.cjs'),
    `'use strict'\n// E35 自造夹具运行时（演示 CRM）\nmodule.exports = { packageId: 'demo-crm', pages: {} }\n`
  )
  writeText(
    path.join(crmDir, 'docs', 'leads.md'),
    '# 演示线索列表\n\n- 列表：展示近 30 天新增线索。\n- 支持导出为 Markdown。\n'
  )
  put(path.join('platform-packages', 'demo-crm', 'manifest.json'), 'platform-package')

  /* (C) 本地自动化脚本 */
  const scriptShop = {
    id: 'demo-shop-sales-top',
    platform: 'demo-shop',
    name: '演示店铺销量榜抓取',
    description: '打开演示店铺销量榜页并导出为 Markdown。',
    startUrl: 'https://demo-shop.test/top?page={{page}}',
    variables: [
      { key: 'page', label: '页码', type: 'text', required: true, placeholder: '1' }
    ],
    steps: [
      { action: 'wait', description: '等待列表渲染', duration: 800 },
      { action: 'click', description: '点击销量榜入口', params: { selector: '#top-sales' } },
      { action: 'waitForNavigation', description: '等待列表页跳转', timeout: 15000 },
      { action: 'saveMarkdown', description: '保存当前页正文', params: { fileName: '演示销量榜' } }
    ]
  }
  writeJson(path.join(root, 'automation-scripts', 'demo-shop-sales-top.json'), scriptShop)
  put(path.join('automation-scripts', 'demo-shop-sales-top.json'), 'automation-script')

  const scriptCrm = {
    id: 'demo-crm-lead-export',
    platform: 'demo-crm',
    name: '演示 CRM 线索导出',
    description: '按负责人导出演示线索列表。',
    startUrl: 'https://demo-crm.test/leads?owner={{owner}}',
    variables: [
      { key: 'owner', label: '负责人', type: 'text', required: true, placeholder: '张三' }
    ],
    steps: [
      { action: 'wait', description: '等待筛选器就绪', duration: 600 },
      { action: 'click', description: '点击查询', params: { selector: '#search' } },
      { action: 'waitForNavigation', description: '等待结果页', timeout: 15000 },
      { action: 'assertPageState', description: '校验结果表出现', params: { type: 'selector', selector: '#result-table' } },
      { action: 'saveMarkdown', description: '保存线索列表', params: { fileName: '演示线索列表' } }
    ]
  }
  writeJson(path.join(root, 'automation-scripts', 'demo-crm-lead-export.json'), scriptCrm)
  put(path.join('automation-scripts', 'demo-crm-lead-export.json'), 'automation-script')

  /* (C2) E41：运行历史（让「清空运行历史」按钮与确认框有数据；默认选中脚本必有记录） */
  const runHistory = [
    {
      id: 'demo-run-crm-001',
      scriptId: 'demo-crm-lead-export',
      name: '演示 CRM 线索导出',
      ok: true,
      startedAt: '2026-12-25 10:15:00',
      finishedAt: '2026-12-25T02:15:04.200Z',
      durationMs: 4200,
      source: 'manual',
      variables: { owner: '张三' },
      steps: [
        { index: 1, action: 'wait', description: '等待筛选器就绪', durationMs: 620 },
        { index: 2, action: 'click', description: '点击查询', durationMs: 180 },
        { index: 3, action: 'waitForNavigation', description: '等待结果页', durationMs: 1200 },
        { index: 4, action: 'assertPageState', description: '校验结果表出现', durationMs: 120 },
        { index: 5, action: 'saveMarkdown', description: '保存线索列表', durationMs: 480 }
      ],
      outputs: { markdown: '演示线索列表.md' }
    },
    {
      id: 'demo-run-shop-001',
      scriptId: 'demo-shop-sales-top',
      name: '演示店铺销量榜抓取',
      ok: false,
      error: '演示夹具：等待列表页跳转超时（等待 15000 ms）',
      startedAt: '2026-12-25 09:40:00',
      finishedAt: '2026-12-25T01:40:16.500Z',
      durationMs: 16500,
      source: 'manual',
      variables: { page: '1' },
      steps: [
        { index: 1, action: 'wait', description: '等待列表渲染', durationMs: 810 },
        { index: 2, action: 'click', description: '点击销量榜入口', durationMs: 150 },
        { index: 3, action: 'waitForNavigation', description: '等待列表页跳转', durationMs: 15000 }
      ],
      outputs: {}
    }
  ]
  writeJson(path.join(stateDir, RUN_HISTORY_BASENAME), runHistory)
  put(path.join('openclaw', '.openclaw', RUN_HISTORY_BASENAME), 'automation-run-history')

  /* (C3) E41：故意损坏的脚本（JSON 截断 ⇒ 不进脚本清单，进 issues 列表并显示「删除文件」） */
  writeText(
    path.join(root, BROKEN_SCRIPT_REL),
    '{\n  "id": "demo-broken-script",\n  "name": "演示损坏脚本"\n  "steps": [\n}\n'
  )
  put(BROKEN_SCRIPT_REL, 'automation-script-broken')

  /* (D) 文件库文档 */
  const csvSales = [
    '日期,渠道,订单数,销售额,客单价',
    '2026-12-20,演示旗舰店,128,24680.50,192.82',
    '2026-12-21,演示旗舰店,143,28120.00,196.64',
    '2026-12-22,演示专营店,97,15330.00,158.04',
    '2026-12-23,演示专营店,112,19040.00,170.00',
    '2026-12-24,演示旗舰店,156,31250.00,200.32',
    ''
  ].join('\n')
  writeText(path.join(stateDir, 'file-library', 'files', '演示销量日报.csv'), csvSales)
  put(path.join('openclaw', '.openclaw', 'file-library', 'files', '演示销量日报.csv'), 'library-file')

  const csvChannel = [
    '渠道,负责人,本期新增线索,转化率,状态',
    '演示旗舰店,张三,86,12.8%,正常',
    '演示专营店,李四,54,9.6%,观察中',
    '演示分销渠道,王五,31,6.2%,正常',
    ''
  ].join('\n')
  writeText(path.join(stateDir, 'file-library', 'files', '演示渠道明细.csv'), csvChannel)
  put(path.join('openclaw', '.openclaw', 'file-library', 'files', '演示渠道明细.csv'), 'library-file')

  /* (E) 画布文档 */
  const canvasBoard = {
    documentId: 'demo-board',
    title: '演示运营看板',
    revision: 7,
    updatedAt: '2026-12-25T10:20:00.000Z',
    appliedOperationIds: ['op-demo-1', 'op-demo-2'],
    nodes: [
      {
        id: 'n1',
        type: 'text',
        position: { x: 40, y: 40 },
        data: { title: '今日概览', text: '演示店铺今日成交 412 单，销售额 6.28 万元。' },
        parentId: null
      },
      {
        id: 'n2',
        type: 'text',
        position: { x: 40, y: 200 },
        data: { title: '风险提示', text: '演示专营店库存周转偏慢，需要补货。' },
        parentId: null
      },
      {
        id: 'g1',
        type: 'group',
        position: { x: 380, y: 40 },
        data: { title: '渠道分组' },
        parentId: null,
        width: 320,
        height: 200
      },
      {
        id: 'n3',
        type: 'text',
        position: { x: 20, y: 20 },
        data: { title: '旗舰店', text: '演示旗舰店：成交 284 单。' },
        parentId: 'g1'
      }
    ],
    edges: [{ id: 'e1', source: 'n1', target: 'n2' }]
  }
  writeJson(path.join(stateDir, 'canvas', 'demo-board.json'), canvasBoard)
  put(path.join('openclaw', '.openclaw', 'canvas', 'demo-board.json'), 'canvas-doc')

  const canvasFlow = {
    documentId: 'demo-flow',
    title: '演示采集流程',
    revision: 3,
    updatedAt: '2026-12-24T16:40:00.000Z',
    appliedOperationIds: [],
    nodes: [
      {
        id: 'f1',
        type: 'text',
        position: { x: 60, y: 60 },
        data: { title: '步骤一', text: '打开演示店铺销量榜页面。' },
        parentId: null
      },
      {
        id: 'f2',
        type: 'text',
        position: { x: 60, y: 220 },
        data: { title: '步骤二', text: '导出为 Markdown 并落进文件库。' },
        parentId: null
      }
    ],
    edges: [{ id: 'fe1', source: 'f1', target: 'f2' }]
  }
  writeJson(path.join(stateDir, 'canvas', 'demo-flow.json'), canvasFlow)
  put(path.join('openclaw', '.openclaw', 'canvas', 'demo-flow.json'), 'canvas-doc')

  /* (F) 宿主事件夹具（命名空间：可读，宿主永不写/不压/不删） */
  const eventDir = path.join(root, 'host-events')
  mkdir(eventDir)
  const eventLines = []
  const kinds = ['observe', 'observe', 'observe', 'observe', 'observe', 'observe', 'observe', 'observe', 'approval', 'approval', 'page', 'page']
  const pages = ['home', 'home', 'detail', 'detail', 'home', 'detail', 'home', 'detail', 'home', 'detail', 'home', 'detail']
  const hours = ['09', '09', '10', '10', '11', '11', '14', '14', '15', '15', '16', '16']
  for (let i = 0; i < kinds.length; i++) {
    const at = `2026-12-25T${hours[i]}:${String(10 + i * 3).padStart(2, '0')}:00.000Z`
    const ev = {
      seq: i + 1,
      kind: kinds[i],
      packageId: 'demo-shop',
      pageId: pages[i],
      observationId: `obs-demo-${String(i + 1).padStart(3, '0')}`,
      value:
        kinds[i] === 'observe'
          ? { title: `演示商品 ${i + 1}`, price: 99 + i * 10, stock: 50 - i }
          : kinds[i] === 'approval'
            ? { action: 'export', approvedBy: '演示审核员', result: '通过' }
            : { url: 'https://demo-shop.test/detail', title: `演示详情页 ${i + 1}` },
      at
    }
    eventLines.push(JSON.stringify(ev))
  }
  writeText(path.join(eventDir, EVENT_FIXTURE_BASENAME), `${eventLines.join('\n')}\n`)
  put(path.join('host-events', EVENT_FIXTURE_BASENAME), 'host-events-fixture')

  /* (G) 用户技能 */
  writeText(
    path.join(stateDir, 'user-skills', 'demo-shop-ops', 'SKILL.md'),
    [
      '---',
      'name: demo-shop-ops',
      'description: 演示店铺运营技能：抓取销量榜并导出 Markdown。',
      '---',
      '',
      '# 演示店铺运营技能',
      '',
      '1. 打开演示店铺销量榜页面。',
      '2. 等待列表渲染完成。',
      '3. 导出为 Markdown 存进文件库。',
      ''
    ].join('\n')
  )
  put(path.join('openclaw', '.openclaw', 'user-skills', 'demo-shop-ops', 'SKILL.md'), 'user-skill')

  writeText(
    path.join(stateDir, 'user-skills', 'demo-crm-review', 'SKILL.md'),
    [
      '---',
      'name: demo-crm-review',
      'description: 演示 CRM 线索复核技能：按负责人核对新增线索。',
      '---',
      '',
      '# 演示 CRM 线索复核技能',
      '',
      '1. 按负责人筛选线索列表。',
      '2. 核对转化率并记录异常。',
      ''
    ].join('\n')
  )
  put(path.join('openclaw', '.openclaw', 'user-skills', 'demo-crm-review', 'SKILL.md'), 'user-skill')

  const manifest = {
    ok: true,
    userData: root,
    stateDir,
    itemCount: written.length,
    written
  }
  return manifest
}

/* ================= 离线契约校验（零 GUI / 零 Electron） ================= */

const ALLOWED_PROVIDER_KEYS = ['baseUrl', 'apiKey', 'api', 'models']
const ALLOWED_PROVIDER_META_KEYS = ['label', 'defaultModel', 'local']
const EVENT_KIND_WHITELIST = ['observe', 'approval', 'page']
const EXPECTED_ITEM_COUNT = 15

/**
 * 校验隔离目录里的夹具是否符合仓内写盘契约。
 * **纯文件 IO**：不起 GUI、不起 Electron ⇒ 任何机器上秒级可跑。
 *
 * @param {string} userDataDir
 * @returns {{ ok: boolean, checks: Array<{group:string,name:string,ok:boolean,detail:string}> }}
 */
function validateDataFixture(userDataDir) {
  const checks = []
  const add = (group, name, cond, detail) =>
    checks.push({
      group,
      name,
      ok: Boolean(cond),
      detail: detail === undefined || detail === null ? '' : String(detail)
    })

  const root = path.resolve(userDataDir)
  const stateDir = path.join(root, 'openclaw', '.openclaw')

  /* ---- 落盘 ---- */
  const openclaw = readJson(path.join(stateDir, 'openclaw.json'))
  add('落盘', 'openclaw.json 存在且可解析', openclaw.ok, openclaw.error || 'openclaw/.openclaw/openclaw.json')
  const settings = readJson(path.join(root, 'ecclaw-settings.json'))
  add('落盘', 'ecclaw-settings.json 存在且可解析', settings.ok, settings.error || 'ecclaw-settings.json')

  /* ---- Provider ---- */
  const providers = (openclaw.value && openclaw.value.models && openclaw.value.models.providers) || {}
  const providerIds = Object.keys(providers)
  add('Provider', '至少 2 个假 Provider', providerIds.length >= 2, 'providers=' + providerIds.join(','))
  for (const id of providerIds) {
    const p = providers[id] || {}
    const extra = Object.keys(p).filter((k) => !ALLOWED_PROVIDER_KEYS.includes(k))
    add('Provider', `provider「${id}」字段白名单（${ALLOWED_PROVIDER_KEYS.join('/')}）`, extra.length === 0, '越界字段=' + extra.join(','))
    const models = Array.isArray(p.models) ? p.models : []
    add(
      'Provider',
      `provider「${id}」至少 1 个模型且 id/name 齐全`,
      models.length >= 1 && models.every((m) => m && m.id && m.name),
      'models=' + models.length
    )
  }
  add(
    'Provider',
    'models.mode = merge',
    (openclaw.value && openclaw.value.models && openclaw.value.models.mode) === 'merge',
    String(openclaw.value && openclaw.value.models && openclaw.value.models.mode)
  )
  const primary = String(
    (openclaw.value &&
      openclaw.value.agents &&
      openclaw.value.agents.defaults &&
      openclaw.value.agents.defaults.model &&
      openclaw.value.agents.defaults.model.primary) ||
      ''
  )
  const [primaryProvider, primaryModel] = primary.split('/')
  add('Provider', 'agents.defaults.model.primary = <provider>/<model>', !!primaryProvider && !!primaryModel, primary)
  add(
    'Provider',
    'primary 指向已登记的 provider 与模型',
    !!(providers[primaryProvider] &&
      (providers[primaryProvider].models || []).some((m) => m.id === primaryModel)),
    primary
  )
  const providerMeta = (settings.value && settings.value.providerMeta) || {}
  for (const id of providerIds) {
    const m = providerMeta[id]
    add('Provider', `providerMeta 覆盖 provider「${id}」`, !!m, '已登记=' + Object.keys(providerMeta).join(','))
    if (!m) continue
    const extra = Object.keys(m).filter((k) => !ALLOWED_PROVIDER_META_KEYS.includes(k))
    add('Provider', `providerMeta「${id}」字段白名单`, extra.length === 0, '越界字段=' + extra.join(','))
    const modelIds = (providers[id].models || []).map((x) => x.id)
    add(
      'Provider',
      `providerMeta「${id}」defaultModel 属于该 provider 的模型`,
      modelIds.includes(m.defaultModel),
      String(m.defaultModel)
    )
  }

  /* ---- 平台包 ---- */
  const pkgRoot = path.join(root, 'platform-packages')
  const pkgDirs = listDirs(pkgRoot)
  add('平台包', '至少 2 个本地平台包', pkgDirs.length >= 2, pkgDirs.join(','))
  const packageIds = []
  for (const d of pkgDirs) {
    const dir = path.join(pkgRoot, d)
    const man = readJson(path.join(dir, 'manifest.json'))
    add('平台包', `平台包「${d}」manifest.json 可解析`, man.ok, man.error || '')
    if (!man.ok) continue
    const mf = man.value
    packageIds.push(mf.packageId)
    add('平台包', `平台包「${d}」packageId 与目录名一致`, mf.packageId === d, String(mf.packageId))
    add('平台包', `平台包「${d}」schemaVersion = 1`, mf.schemaVersion === 1, String(mf.schemaVersion))
    add(
      '平台包',
      `平台包「${d}」runtime 文件存在`,
      !!mf.runtime && fs.existsSync(path.join(dir, mf.runtime)),
      String(mf.runtime)
    )
    const pages = Array.isArray(mf.pages) ? mf.pages : []
    add('平台包', `平台包「${d}」至少 1 个页面`, pages.length >= 1, 'pages=' + pages.length)
    for (const pg of pages) {
      const tag = `平台包「${d}」页面「${pg && pg.id}」`
      add('平台包', `${tag}字段齐全（id/path/type/docs）`, !!(pg && pg.id && pg.path && pg.type && pg.docs), '')
      add('平台包', `${tag}docs 指针文件存在`, !!pg && !!pg.docs && fs.existsSync(path.join(dir, pg.docs)), String(pg && pg.docs))
      const actions = Array.isArray(pg && pg.actions) ? pg.actions : []
      const auto = Array.isArray(pg && pg.automationActions) ? pg.automationActions : []
      add('平台包', `${tag}actions 非空`, actions.length >= 1, 'actions=' + actions.length)
      const bad = actions.filter(
        (a) => String(a).split('.').length !== 3 || !String(a).startsWith(`${mf.packageId}.`)
      )
      add('平台包', `${tag}能力 id 点分三段且带包名前缀`, bad.length === 0, '不合规=' + bad.join(','))
      const notSubset = auto.filter((a) => !actions.includes(a))
      add('平台包', `${tag}automationActions ⊆ actions`, notSubset.length === 0, '越界=' + notSubset.join(','))
    }
  }

  /* ---- 自动化脚本 ---- */
  const scriptDir = path.join(root, 'automation-scripts')
  const scriptFiles = listFiles(scriptDir, '.json')
  add('自动化脚本', '至少 2 个自动化脚本', scriptFiles.length >= 2, scriptFiles.join(','))
  for (const f of scriptFiles) {
    const j = readJson(path.join(scriptDir, f))
    add('自动化脚本', `脚本「${f}」可解析`, j.ok, j.error || '')
    if (!j.ok) continue
    const s = j.value
    add(
      '自动化脚本',
      `脚本「${f}」id 命名合法（^[a-z0-9][a-z0-9-]*$）`,
      /^[a-z0-9][a-z0-9-]*$/.test(String((s && s.id) || '')),
      String(s && s.id)
    )
    add(
      '自动化脚本',
      `脚本「${f}」platform 指向已登记平台包`,
      packageIds.includes(s && s.platform),
      String(s && s.platform)
    )
    const vars = Array.isArray(s && s.variables) ? s.variables : []
    add(
      '自动化脚本',
      `脚本「${f}」variables[].key 命名合法`,
      vars.every((v) => /^[A-Za-z_][A-Za-z0-9_]*$/.test(String((v && v.key) || ''))),
      vars.map((v) => v && v.key).join(',')
    )
    const steps = Array.isArray(s && s.steps) ? s.steps : []
    add(
      '自动化脚本',
      `脚本「${f}」steps 非空且每步有 action`,
      steps.length >= 1 && steps.every((st) => !!(st && st.action)),
      'steps=' + steps.length
    )
  }

  /* ---- E41：运行历史 + 故意损坏脚本（issues 夹具） ---- */
  const knownScriptIds = scriptFiles
    .map((f) => readJson(path.join(scriptDir, f)))
    .filter((j) => j.ok && j.value && j.value.id)
    .map((j) => j.value.id)
  const runsFile = path.join(stateDir, RUN_HISTORY_BASENAME)
  const runsJson = readJson(runsFile)
  add('自动化脚本', '运行历史 automation-runs.json 存在且可解析', runsJson.ok, runsJson.error || '')
  const runs = Array.isArray(runsJson.value) ? runsJson.value : []
  add(
    '自动化脚本',
    '运行历史每条含必备字段（id/scriptId/name/ok/startedAt/durationMs/steps/outputs）',
    runs.length >= 2 &&
      runs.every(
        (r) =>
          r &&
          typeof r.id === 'string' &&
          typeof r.scriptId === 'string' &&
          typeof r.name === 'string' &&
          typeof r.ok === 'boolean' &&
          typeof r.startedAt === 'string' &&
          typeof r.durationMs === 'number' &&
          Array.isArray(r.steps) &&
          r.outputs &&
          typeof r.outputs === 'object'
      ),
    'runs=' + runs.length
  )
  add(
    '自动化脚本',
    '运行历史 scriptId 指向已登记脚本',
    runs.length >= 2 && runs.every((r) => knownScriptIds.includes(r.scriptId)),
    runs.map((r) => r && r.scriptId).join(',')
  )
  add(
    '自动化脚本',
    '默认选中脚本（脚本名排序第一个）有运行历史',
    !!knownScriptIds[0] && runs.some((r) => r && r.scriptId === knownScriptIds[0]),
    'default=' + String(knownScriptIds[0] || '')
  )
  const brokenFile = path.join(root, BROKEN_SCRIPT_REL)
  const brokenExists = fs.existsSync(brokenFile)
  add('自动化脚本', '损坏脚本（issue 夹具）存在', brokenExists, BROKEN_SCRIPT_REL.replace(/\\/g, '/'))
  const brokenJson = readJson(brokenFile)
  add(
    '自动化脚本',
    '损坏脚本故意不可解析（触发 issues 列表）',
    brokenExists && !brokenJson.ok,
    brokenJson.ok ? '竟然可解析' : '按预期解析失败'
  )
  add(
    '自动化脚本',
    '损坏脚本位于本地脚本目录内（界面显示删除按钮）',
    brokenExists && isUnder(path.dirname(brokenFile), scriptDir),
    path.dirname(brokenFile).replace(/\\/g, '/')
  )

  /* ---- 文件库 ---- */
  const libDir = path.join(stateDir, 'file-library', 'files')
  const libFiles = listFiles(libDir)
  add('文件库', '至少 2 份文件库文档', libFiles.length >= 2, libFiles.join(','))
  for (const f of libFiles) {
    let size = 0
    try {
      size = fs.statSync(path.join(libDir, f)).size
    } catch {
      size = 0
    }
    add('文件库', `文件库文档「${f}」非空`, size > 0, size + ' B')
  }

  /* ---- 画布 ---- */
  const canvasDir = path.join(stateDir, 'canvas')
  const canvasFiles = listFiles(canvasDir, '.json')
  add('画布', '至少 2 份画布文档', canvasFiles.length >= 2, canvasFiles.join(','))
  for (const f of canvasFiles) {
    const j = readJson(path.join(canvasDir, f))
    add('画布', `画布文档「${f}」可解析`, j.ok, j.error || '')
    if (!j.ok) continue
    const c = j.value
    const base = f.replace(/\.json$/i, '')
    add(
      '画布',
      `画布文档「${f}」documentId 合法且与文件名一致`,
      /^[a-z0-9][a-z0-9-]*$/.test(String((c && c.documentId) || '')) && c && c.documentId === base,
      String(c && c.documentId)
    )
    const nodes = Array.isArray(c && c.nodes) ? c.nodes : []
    add(
      '画布',
      `画布文档「${f}」nodes 非空且字段齐全`,
      nodes.length >= 1 && nodes.every((n) => n && n.id && n.type && n.position && n.data),
      'nodes=' + nodes.length
    )
    const ids = nodes.map((n) => n.id)
    const edges = Array.isArray(c && c.edges) ? c.edges : []
    add(
      '画布',
      `画布文档「${f}」edges 端点都存在`,
      edges.every((e) => e && ids.includes(e.source) && ids.includes(e.target)),
      'edges=' + edges.length
    )
  }

  /* ---- 宿主事件 ---- */
  const evDir = path.join(root, 'host-events')
  const evFiles = listFiles(evDir, '.jsonl')
  add('宿主事件', '宿主事件夹具文件存在', evFiles.length >= 1, evFiles.join(','))
  for (const f of evFiles) {
    add(
      '宿主事件',
      `事件文件「${f}」在 fixture-events-*.jsonl 命名空间内`,
      /^fixture-events-\d{4}-\d{2}-\d{2}\.jsonl$/.test(f),
      f
    )
    let lines = []
    try {
      lines = fs
        .readFileSync(path.join(evDir, f), 'utf8')
        .split(/\r?\n/)
        .filter((x) => x.trim())
    } catch {
      lines = []
    }
    let parsed = 0
    let seqOk = true
    let kindOk = true
    let pkgOk = true
    let last = 0
    for (const ln of lines) {
      let o = null
      try {
        o = JSON.parse(ln)
      } catch {
        seqOk = false
        continue
      }
      parsed++
      if (Number(o.seq) !== last + 1) seqOk = false
      last = Number(o.seq)
      if (!EVENT_KIND_WHITELIST.includes(o.kind)) kindOk = false
      if (packageIds.length && !packageIds.includes(o.packageId)) pkgOk = false
    }
    add(
      '宿主事件',
      `事件文件「${f}」每行都是合法 JSON 且非空`,
      lines.length > 0 && parsed === lines.length,
      'lines=' + lines.length + ' parsed=' + parsed
    )
    add('宿主事件', `事件文件「${f}」seq 从 1 起严格递增`, seqOk, 'lastSeq=' + last)
    add(
      '宿主事件',
      `事件文件「${f}」kind 在白名单内（${EVENT_KIND_WHITELIST.join('/')}）`,
      kindOk,
      ''
    )
    add('宿主事件', `事件文件「${f}」packageId 指向已登记平台包`, pkgOk, '')
  }

  /* ---- 技能 ---- */
  const skillDir = path.join(stateDir, 'user-skills')
  const skillDirs = listDirs(skillDir)
  add('技能', '至少 2 个用户技能', skillDirs.length >= 2, skillDirs.join(','))
  for (const d of skillDirs) {
    const p = path.join(skillDir, d, 'SKILL.md')
    const exists = fs.existsSync(p)
    add('技能', `技能「${d}」有 SKILL.md`, exists, p)
    if (!exists) continue
    const txt = fs.readFileSync(p, 'utf8')
    const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(txt)
    add('技能', `技能「${d}」frontmatter 可解析`, !!fm, '')
    const name = fm ? (/^name:\s*(.+)$/m.exec(fm[1]) || [])[1] : ''
    const desc = fm ? (/^description:\s*(.+)$/m.exec(fm[1]) || [])[1] : ''
    add('技能', `技能「${d}」frontmatter 含 name 与 description`, !!name && !!desc, String(name || ''))
    add('技能', `技能「${d}」name 与目录名一致`, String(name || '').trim() === d, String(name || ''))
  }

  /* ---- 条目总数 ---- */
  const runItemCount = (runsJson.ok ? 1 : 0) + (brokenExists ? 1 : 0)
  const total =
    providerIds.length +
    pkgDirs.length +
    scriptFiles.length +
    libFiles.length +
    canvasFiles.length +
    evFiles.length +
    skillDirs.length +
    runItemCount
  add(
    '落盘',
    `夹具条目总数 = ${EXPECTED_ITEM_COUNT}`,
    total === EXPECTED_ITEM_COUNT,
    `provider=${providerIds.length} package=${pkgDirs.length} script=${scriptFiles.length} library=${libFiles.length} canvas=${canvasFiles.length} events=${evFiles.length} skill=${skillDirs.length} runHistory=${runsJson.ok ? 1 : 0} brokenScript=${brokenExists ? 1 : 0} ⇒ ${total}`
  )

  const failed = checks.filter((c) => !c.ok)
  return { ok: failed.length === 0, total: checks.length, failed: failed.length, checks }
}

/* ================= 预热骨架（让应用先自建 user-data 骨架） ================= */

/**
 * 起一次隔离实例，让应用自己把 user-data 骨架建出来，然后杀掉。
 *
 * 为什么必须先预热：应用启动时的初始化会**冲掉**预置的 openclaw.json /
 * ecclaw-settings.json ⇒ 夹具必须「先起一次 → 杀掉 → 再覆盖写」。
 *
 * @param {object} opts
 * @param {string} opts.userDataDir 隔离 user-data 目录
 * @param {string} [opts.downloadsDir]
 * @param {number} [opts.port]
 * @param {string} [opts.desktopName]
 * @param {string} [opts.exePath] 安装件 exe（不给 ⇒ 走共享库默认：仓内 electron 或 ECCLAW_APP_EXE）
 * @param {number} [opts.settleMs] 起实例后等待骨架落盘的时间
 * @param {number} [opts.cooldownMs] 杀实例后的冷却
 */
async function primeUserDataSkeleton(opts) {
  const o = opts || {}
  const userDataDir = assertIsolatedTarget(o.userDataDir)
  const downloadsDir = o.downloadsDir || path.join(TMP, 'e35-downloads')
  const port = Number(o.port || 9414)
  const desktopName = o.desktopName || 'ecclaw-e35-prime'
  fs.mkdirSync(downloadsDir, { recursive: true })
  const inst = launchSandboxInstance({
    port,
    desktopName,
    downloadsDir,
    userDataDir,
    exePath: o.exePath || '',
    scope: 'self',
    requirePortFree: true,
    timeoutMs: o.timeoutMs || 180000
  })
  await sleep(o.settleMs || 12000)
  stopSandboxInstance(inst.pid)
  await sleep(o.cooldownMs || 3000)
  return { ok: true, pid: inst.pid, port, desktopName, userDataDir }
}

/* ================= CLI ================= */

function parseArgs(argv) {
  const out = {}
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a.startsWith('--')) {
      const key = a.slice(2)
      const next = argv[i + 1]
      if (next !== undefined && !next.startsWith('--')) {
        out[key] = next
        i++
      } else {
        out[key] = true
      }
    }
  }
  return out
}

function usage() {
  return [
    'E35 有数据态夹具生成器',
    '',
    '用法：',
    '  node tools/e35-data-fixture.cjs --userdata <隔离目录> [--clean] [--prime] [--validate] [--json]',
    '',
    '参数：',
    '  --userdata <dir>  隔离 user-data 目录（必须在运行期产物根 TMP 下，否则拒绝写入）',
    '  --clean           先清空该目录再写夹具',
    '  --prime           先起一次隔离实例让应用自建骨架（再覆盖写夹具）',
    '  --validate        写完后跑离线契约校验并打印结果',
    '  --json            以 JSON 输出结果（默认也输出 JSON）',
    ''
  ].join('\n')
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  if (args.help) {
    console.log(usage())
    return
  }
  const userDataDir = path.resolve(
    String(args.userdata || path.join(TMP, 'e35-fixture-userdata'))
  )
  assertIsolatedTarget(userDataDir)

  let prime = null
  if (args.prime) {
    prime = await primeUserDataSkeleton({
      userDataDir,
      port: Number(args.port || 9414),
      desktopName: String(args.desktop || 'ecclaw-e35-prime'),
      exePath: String(args.exe || '')
    })
  }
  const manifest = writeDataFixture(userDataDir, { clean: Boolean(args.clean) })
  const validation = args.validate ? validateDataFixture(userDataDir) : null
  const out = {
    ok: !validation || validation.ok,
    userData: manifest.userData,
    itemCount: manifest.itemCount,
    prime,
    validation
  }
  console.log(JSON.stringify(out, null, 2))
  if (!out.ok) process.exitCode = 1
}

if (require.main === module) {
  main().catch((err) => {
    console.error(String((err && err.stack) || err))
    process.exit(1)
  })
}

module.exports = {
  BROKEN_SCRIPT_REL,
  EVENT_FIXTURE_BASENAME,
  EXPECTED_ITEM_COUNT,
  RUN_HISTORY_BASENAME,
  assertIsolatedTarget,
  isUnder,
  normalize,
  primeUserDataSkeleton,
  resetIsolatedDir,
  validateDataFixture,
  writeDataFixture
}
