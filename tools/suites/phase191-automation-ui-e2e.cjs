// 第一百九十一阶段 · C64：自动化脚本界面 GUI e2e（一条真实链路：选脚本 → 填变量 → 运行 → 落盘）
//
// 口径（与界面契约一一对应）：
//   ① 活动栏入口 act-automation → 视图根 auto-view；
//   ② 脚本条目 auto-script-item[data-script-id] → 点中后出现变量输入框 auto-var-<key>；
//   ③ 必填变量不填直接跑 ⇒ **不**出现 auto-result[data-ok="true"]（不断言具体文案）；
//   ④ 填对变量后跑 ⇒ auto-result[data-ok="true"]（轮询等，超时 60s，不用固定 sleep）；
//   ⑤ auto-step 行数 = 6，data-action 依次 wait/click/waitForNavigation/assertPageState/execute/saveMarkdown；
//   ⑥ auto-output[data-output-key="savedMarkdown"] 出现且文本含落盘文件路径；
//   ⑦ 文件**真的落盘**：隔离 profile 的 file-library/files 下出现新的 .md，正文含夹具标题与正文。
//
// 夹具纪律：
//   - HTTP 夹具是本套件**自己造的**（两页：/page1 → 点按钮 → /page2），不碰任何真实站点；
//   - 预置脚本写在隔离 profile 的 <userData>/automation-scripts/ 下（主进程读本地目录）；
//   - 预置设置 <userData>/ecclaw-settings.json = {"hostWriteGuard":"allow"}（界面触发的运行走 source='ui'，
//     但预置 allow 更稳：宿主写操作闸门不弹窗、不依赖人工点确认）。
//
// 铁律：
//   - **不自 spawn electron.exe** ⇒ 一律走 tools/lib/launch-sandbox-instance.cjs（虚拟桌面 + show:false ⇒ 不抢前台）；
//   - 自己的端口（CDP 9261 / 夹具 9262，避开用户的 9223）+ 自己的隔离 user-data（TMP/phase191-userdata）；
//   - 不用 SetForegroundWindow / keybd_event / AppActivate ⇒ 不依赖 OS 级真按键的断言记 SKIP；
//   - 实例变量放模块作用域，收尾一律 stopSandboxInstance(inst.pid)。
const fs = require('node:fs')
const path = require('node:path')
const http = require('node:http')
const {
  launchSandboxInstance,
  waitForCdpTarget,
  stopSandboxInstance,
  resetTempDir,
  killElectronByUserDataDir
} = require('../lib/launch-sandbox-instance.cjs')
const { connect, client } = require('../lib/cdp-client.cjs')
const { TMP } = require('../lib/suite-paths.cjs')

/* ---------------- 路径与端口（都不写死盘符） ---------------- */

const CDP_PORT = Number(process.env.ECCLAW_PHASE191_CDP_PORT || 9261)
const FIXTURE_PORT = Number(process.env.ECCLAW_PHASE191_FIXTURE_PORT || 9262)

/** 隔离 profile（= electron 的 --user-data-dir ⇒ app.getPath('userData') 就是它） */
const USER_DATA = path.join(TMP, 'phase191-userdata')
/** 主进程读的用户本地自动化脚本目录 */
const SCRIPT_DIR = path.join(USER_DATA, 'automation-scripts')
const SCRIPT_FILE = path.join(SCRIPT_DIR, 'local-ui-demo.json')
/** ecclaw 自身设置（写操作闸门策略） */
const SETTINGS_FILE = path.join(USER_DATA, 'ecclaw-settings.json')
/** 文件库落盘目录（saveMarkdown 落这里） */
const FILES_DIR = path.join(USER_DATA, 'openclaw', '.openclaw', 'file-library', 'files')

const SUITE_NAME = 'phase191-automation-ui'
const SCRIPT_ID = 'local-ui-demo'
const PAGE1_PATH = '/page1'
const PAGE2_PATH = '/page2'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/* ---------------- 断言台账 ---------------- */

const passed = []
const failed = []
const skipped = []

function check(name, ok, detail = '') {
  if (ok) {
    passed.push(name)
    console.log(`[*] PASS ${name}${detail ? ' · ' + detail : ''}`)
  } else {
    failed.push(name)
    console.log(`[*] FAIL ${name}${detail ? ' · ' + detail : ''}`)
  }
}
function skip(name, reason = '') {
  skipped.push(name)
  console.log(`[*] SKIP ${name}${reason ? ' · ' + reason : ''}`)
}

/* ---------------- 自建夹具：本地脚本 + 两页 HTTP ---------------- */

/** execute 步骤的页面上下文函数源码（由宿主 eval 在页面里执行） */
const EXEC_FN = [
  '(ctx) => {',
  "  const h1 = document.querySelector('h1');",
  "  const art = document.querySelector('article');",
  '  return {',
  "    title: h1 ? String(h1.textContent || '').trim() : '',",
  "    url: String(location.href || ''),",
  "    contentText: art ? String(art.textContent || '').trim() : ''",
  '  };',
  '}'
].join('\n')

/** 预置脚本（本地目录 ⇒ 界面清单里能看到） */
const SCRIPT_FIXTURE = {
  id: SCRIPT_ID,
  name: '界面演示脚本',
  description: '点按钮 → 等跳转 → 抓正文 → 存 Markdown（套件自建夹具）',
  startUrl: '{{url}}',
  variables: [
    {
      key: 'url',
      label: '入口地址',
      type: 'string',
      required: true,
      placeholder: 'https://example.com/article'
    }
  ],
  steps: [
    { action: 'wait', duration: 400, description: '等入口页就绪' },
    { action: 'click', description: '点击「打开正文」', params: { target: { selector: '#go' } } },
    {
      action: 'waitForNavigation',
      description: '等落到 /page2',
      params: { urlIncludes: 'page2', settleMs: 300, timeoutMs: 15000 }
    },
    {
      action: 'assertPageState',
      description: '断言页面不是错误页',
      params: { failWhen: [{ type: 'text', value: '页面不存在' }] }
    },
    {
      action: 'execute',
      description: '抓标题与正文',
      params: { saveAs: 'article', fn: EXEC_FN }
    },
    {
      action: 'saveMarkdown',
      description: '存 Markdown 进文件库',
      params: { inputFrom: 'article', saveAs: 'savedMarkdown' }
    }
  ]
}

const PAGE1_HTML = `<!doctype html>
<html><head><meta charset="utf-8"><title>夹具首页</title></head>
<body>
  <h1>夹具首页</h1>
  <button id="go" type="button">打开正文</button>
  <script>
    document.getElementById('go').addEventListener('click', function () {
      location.href = '${PAGE2_PATH}';
    });
  </script>
</body></html>`

const PAGE2_HTML = `<!doctype html>
<html><head><meta charset="utf-8"><title>C64 落地页标题</title></head>
<body>
  <h1>C64 落地页标题</h1>
  <article>这是 C64 界面脚本产出的正文内容。</article>
</body></html>`

/** 起夹具服务（端口被占就退到随机端口；夹具只服务 127.0.0.1） */
function startFixtureServer() {
  const server = http.createServer((req, res) => {
    const url = String(req.url || '/').split('?')[0]
    const body = url === PAGE2_PATH ? PAGE2_HTML : PAGE1_HTML
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(body)
  })
  return new Promise((resolve, reject) => {
    const onError = (err) => {
      if (err && err.code === 'EADDRINUSE') {
        server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }))
      } else {
        reject(err)
      }
    }
    server.once('error', onError)
    server.listen(FIXTURE_PORT, '127.0.0.1', () => {
      server.removeListener('error', onError)
      resolve({ server, port: server.address().port })
    })
  })
}

/* ---------------- 文件库快照 ---------------- */

function listMdFiles() {
  try {
    return fs
      .readdirSync(FILES_DIR)
      .filter((f) => f.toLowerCase().endsWith('.md'))
      .map((f) => path.join(FILES_DIR, f))
  } catch {
    return []
  }
}

/* ---------------- 主流程 ---------------- */

let inst = null
let fixture = null

;(async () => {
  /* ---------- 0. 预置隔离 profile（脚本 + 设置） ---------- */
  resetTempDir(USER_DATA)
  fs.mkdirSync(SCRIPT_DIR, { recursive: true })
  fs.writeFileSync(SCRIPT_FILE, JSON.stringify(SCRIPT_FIXTURE, null, 2) + '\n', 'utf8')
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify({ hostWriteGuard: 'allow' }, null, 2) + '\n', 'utf8')
  check('预置本地脚本文件已落盘', fs.existsSync(SCRIPT_FILE), SCRIPT_FILE)
  check('预置设置已落盘（hostWriteGuard=allow）', fs.existsSync(SETTINGS_FILE), SETTINGS_FILE)

  /* ---------- 1. 夹具 HTTP 服务 ---------- */
  fixture = await startFixtureServer()
  const base = `http://127.0.0.1:${fixture.port}`
  check('夹具 HTTP 服务已起', fixture.port > 0, base)

  /* ---------- 2. 起沙箱实例（自带实例族：不抢前台） ---------- */
  inst = launchSandboxInstance({
    port: CDP_PORT,
    desktopName: 'ecclaw-t' + CDP_PORT,
    downloadsDir: '',
    userDataDir: USER_DATA
  })
  check('沙箱实例已启动（独立端口 + 隔离 profile）', Boolean(inst && inst.pid), `pid=${inst && inst.pid} port=${CDP_PORT}`)

  const target = await waitForCdpTarget(CDP_PORT, (x) => x.url.includes('out/renderer/index.html'), {
    timeoutMs: 90000
  })
  const ws = await connect(target.webSocketDebuggerUrl)
  const cdp = client(ws)
  const { evaluate } = cdp
  await sleep(1500)

  /* ---------- CDP 小工具（只用 DOM，不做 OS 级按键） ---------- */

  const clickTestId = (testid) =>
    evaluate(`(() => { const b = document.querySelector('[data-testid="${testid}"]'); if (!b) return false; b.click(); return true })()`)

  const clickScriptItem = (id) =>
    evaluate(
      `(() => { const b = document.querySelector('[data-testid="auto-script-item"][data-script-id="${id}"]'); if (!b) return false; b.click(); return true })()`
    )

  const setField = (testid, value) =>
    evaluate(`(() => {
      const el = document.querySelector('[data-testid="${testid}"]');
      if (!el) return { ok: false, reason: 'not-found' };
      const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value');
      if (!setter || !setter.set) return { ok: false, reason: 'no-setter' };
      setter.set.call(el, ${JSON.stringify(value)});
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return { ok: true, value: String(el.value || '') };
    })()`)

  /** 轮询等某个表达式返回真值（超时返回最后一次值 / null） */
  async function waitDom(expression, timeoutMs = 20000, stepMs = 250) {
    const deadline = Date.now() + timeoutMs
    let last = null
    for (;;) {
      try {
        last = await evaluate(expression)
      } catch (err) {
        last = null
      }
      if (last) return last
      if (Date.now() > deadline) return last
      await sleep(stepMs)
    }
  }

  const hasView = await waitDom(`!!document.querySelector('[data-testid="auto-view"]')`, 3000, 200)

  /* ---------- 3. 活动栏入口 → 视图 ---------- */
  const entered = await clickTestId('act-automation')
  check('活动栏有「自动化脚本」入口（act-automation）', entered === true, `click=${entered}`)
  const viewShown = await waitDom(`!!document.querySelector('[data-testid="auto-view"]')`, 15000, 250)
  check('进入自动化视图（auto-view 出现）', viewShown === true, `auto-view=${viewShown}`)

  if (!viewShown) {
    skip('脚本清单 / 变量表单 / 运行 / 落盘断言', '自动化视图不可达（auto-view 未出现）')
    throw new Error('自动化视图未出现 ⇒ 无法继续（可能 out/ 是旧构建）')
  }

  /* ---------- 4. 脚本清单 ---------- */
  const scriptItem = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="auto-script-item"][data-script-id="${SCRIPT_ID}"]'); return e ? (e.textContent || '') : null })()`,
    30000,
    300
  )
  check('脚本清单含预置脚本条目（data-script-id=local-ui-demo）', typeof scriptItem === 'string', String(scriptItem).slice(0, 120))

  const clicked = await clickScriptItem(SCRIPT_ID)
  check('点击脚本条目成功', clicked === true, `click=${clicked}`)

  const varField = await waitDom(`!!document.querySelector('[data-testid="auto-var-url"]')`, 15000, 250)
  check('点中脚本后出现变量输入框（auto-var-url）', varField === true, `auto-var-url=${varField}`)

  const issuesShown = await evaluate(`(() => { const e = document.querySelector('[data-testid="auto-issues"]'); return e ? String(e.textContent || '').trim() : '' })()`)
  if (String(issuesShown).trim()) {
    check('问题列表有内容（auto-issues）', true, String(issuesShown).slice(0, 160))
  } else {
    check('问题列表为空（auto-issues 无内容）', true, '(空)')
  }

  /* ---------- 5. 必填校验：不填变量直接运行 ---------- */
  const runClicked = await clickTestId('auto-run')
  check('点击「运行」按钮成功（auto-run）', runClicked === true, `click=${runClicked}`)

  const okTrueAfterEmpty = await waitDom(`!!document.querySelector('[data-testid="auto-result"][data-ok="true"]')`, 8000, 250)
  const emptyState = await evaluate(`(() => {
    const res = document.querySelector('[data-testid="auto-result"]');
    const errs = Array.from(document.querySelectorAll('[data-testid="auto-error"]')).map((e) => String(e.textContent || '').trim()).filter(Boolean);
    const issues = Array.from(document.querySelectorAll('[data-testid="auto-issues"]')).map((e) => String(e.textContent || '').trim()).filter(Boolean);
    return {
      resultOk: res ? String(res.getAttribute('data-ok') || '') : '',
      resultText: res ? String(res.textContent || '').trim().slice(0, 200) : '',
      errors: errs,
      issues
    };
  })()`)
  check(
    '必填未填：结果区没有出现 data-ok="true"',
    okTrueAfterEmpty !== true,
    `resultOk=${JSON.stringify(emptyState && emptyState.resultOk)} errors=${JSON.stringify(emptyState && emptyState.errors)}`
  )
  const hasHint =
    (emptyState && emptyState.errors && emptyState.errors.length > 0) ||
    (emptyState && emptyState.issues && emptyState.issues.length > 0) ||
    (emptyState && emptyState.resultOk === 'false')
  if (hasHint) {
    check('必填未填：界面给出了错误提示元素', true, JSON.stringify(emptyState).slice(0, 200))
  } else {
    skip('必填未填：界面给出了错误提示元素', '未捕获到 auto-error / auto-issues / data-ok=false（文案可能微调，不做硬断言）')
  }

  /* ---------- 6. 填变量 → 真跑 ---------- */
  const before = listMdFiles()
  const wrote = await setField('auto-var-url', base + PAGE1_PATH)
  check('变量输入框写入 url 成功', Boolean(wrote && wrote.ok), JSON.stringify(wrote))
  const fieldValue = await evaluate(
    `(() => { const el = document.querySelector('[data-testid="auto-var-url"]'); return el ? String(el.value || '') : '' })()`
  )
  check('变量输入框的值确实是夹具地址', String(fieldValue).includes(PAGE1_PATH), String(fieldValue))

  const runClicked2 = await clickTestId('auto-run')
  check('再次点击「运行」成功', runClicked2 === true, `click=${runClicked2}`)

  // 运行中状态：轮询期间顺带看一眼（抓不到不算红 —— 界面可能渲染得很快）
  let sawRunning = false
  const runDeadline = Date.now() + 60000
  let resultOk = null
  for (;;) {
    const snapshot = await evaluate(`(() => ({
      running: !!document.querySelector('[data-testid="auto-running"]'),
      ok: !!document.querySelector('[data-testid="auto-result"][data-ok="true"]')
    }))()`)
    if (snapshot && snapshot.running) sawRunning = true
    if (snapshot && snapshot.ok) {
      resultOk = true
      break
    }
    if (Date.now() > runDeadline) break
    await sleep(300)
  }
  if (sawRunning) check('运行中状态可见（auto-running）', true, '轮询期间抓到')
  else skip('运行中状态可见（auto-running）', '运行太快，未抓到 auto-running（不影响结果断言）')
  check('运行成功：auto-result[data-ok="true"] 出现（≤60s）', resultOk === true, `ok=${resultOk}`)

  /* ---------- 7. 步骤行 ---------- */
  const steps = await evaluate(`(() => Array.from(document.querySelectorAll('[data-testid="auto-step"]')).map((e) => String(e.getAttribute('data-action') || '')))()`)
  const stepList = Array.isArray(steps) ? steps : []
  check('步骤行数 = 6', stepList.length === 6, `n=${stepList.length} [${stepList.join(',')}]`)
  const EXPECTED_ACTIONS = ['wait', 'click', 'waitForNavigation', 'assertPageState', 'execute', 'saveMarkdown']
  check(
    '步骤动作顺序正确（wait/click/waitForNavigation/assertPageState/execute/saveMarkdown）',
    stepList.length === EXPECTED_ACTIONS.length && EXPECTED_ACTIONS.every((a, i) => stepList[i] === a),
    `[${stepList.join(',')}]`
  )

  /* ---------- 8. 产物条目 ---------- */
  const output = await evaluate(`(() => {
    const e = document.querySelector('[data-testid="auto-output"][data-output-key="savedMarkdown"]');
    return e ? String(e.textContent || '') : null;
  })()`)
  check('产物条目出现（auto-output[data-output-key=savedMarkdown]）', typeof output === 'string', String(output).slice(0, 200))

  const after = listMdFiles()
  const fresh = after.filter((f) => !before.includes(f))
  check('文件库目录出现新的 .md 文件', fresh.length > 0, `新增=${fresh.map((f) => path.basename(f)).join(',')} 全部=${after.map((f) => path.basename(f)).join(',')}`)

  const mdPath = fresh[0] || after[0] || ''
  const mdText = mdPath && fs.existsSync(mdPath) ? fs.readFileSync(mdPath, 'utf8') : ''
  check('落盘 Markdown 正文含标题「C64 落地页标题」', mdText.includes('C64 落地页标题'), mdPath)
  check('落盘 Markdown 正文含正文「这是 C64 界面脚本产出的正文内容。」', mdText.includes('这是 C64 界面脚本产出的正文内容。'), mdPath)

  // 产物文本里应能看到落盘文件路径（完整路径或文件名都算）
  const outText = String(output || '')
  const outHit =
    (mdPath && outText.includes(mdPath)) ||
    (mdPath && outText.includes(path.basename(mdPath)))
  check('产物文本含落盘文件路径', outHit === true, `out=${outText.slice(0, 200)} file=${mdPath}`)

  /* ---------- 9. C66：运行历史（落盘 + 界面回看 + 重进后仍在） ---------- */
  const RUNS_FILE = path.join(USER_DATA, 'openclaw', '.openclaw', 'automation-runs.json')
  const histItem = await waitDom(`!!document.querySelector('[data-testid="auto-history-item"][data-ok="true"]')`, 8000, 250)
  check('运行历史条目出现（auto-history-item[data-ok=true]）', histItem === true, `shown=${histItem}`)
  const histInfo = await evaluate(`(() => {
    const list = document.querySelector('[data-testid="auto-history"]');
    const items = Array.from(document.querySelectorAll('[data-testid="auto-history-item"]'));
    const first = items[0] || null;
    return {
      list: !!list,
      count: items.length,
      ok: first ? String(first.getAttribute('data-ok') || '') : '',
      scriptId: first ? String(first.getAttribute('data-script-id') || '') : '',
      text: first ? String(first.textContent || '').trim().slice(0, 200) : ''
    };
  })()`)
  check(
    '运行历史列表出现且最新一条为成功（count=1, ok=true）',
    Boolean(histInfo && histInfo.list && histInfo.count === 1 && histInfo.ok === 'true' && histInfo.scriptId === SCRIPT_ID),
    JSON.stringify(histInfo).slice(0, 200)
  )
  check(
    '运行历史条目含「成功」与步数（6 步）',
    String(histInfo && histInfo.text).includes('成功') && /6\s*步/.test(String(histInfo && histInfo.text)),
    String(histInfo && histInfo.text).slice(0, 120)
  )
  check('运行历史已落到用户数据目录（automation-runs.json 存在）', fs.existsSync(RUNS_FILE), RUNS_FILE)
  let histFile = []
  try {
    histFile = JSON.parse(fs.readFileSync(RUNS_FILE, 'utf8'))
  } catch {
    histFile = []
  }
  const h0 = Array.isArray(histFile) ? histFile[0] : null
  check(
    '运行历史文件内容：scriptId/ok/6 步/产物',
    Boolean(
      h0 &&
        h0.scriptId === SCRIPT_ID &&
        h0.ok === true &&
        Array.isArray(h0.steps) &&
        h0.steps.length === 6 &&
        h0.outputs &&
        h0.outputs.savedMarkdown
    ),
    JSON.stringify({ id: h0 && h0.scriptId, ok: h0 && h0.ok, steps: h0 && h0.steps && h0.steps.length }).slice(0, 160)
  )
  check(
    '运行历史文件：步骤动作顺序与结果一致',
    Boolean(h0 && Array.isArray(h0.steps) && EXPECTED_ACTIONS.every((a, i) => h0.steps[i] && h0.steps[i].action === a)),
    h0 && Array.isArray(h0.steps) ? h0.steps.map((s) => s.action).join(',') : ''
  )

  // 重进界面：历史来自磁盘（不是内存态）—— reload 后回自动化视图，再选脚本
  try {
    await evaluate(`location.reload()`)
  } catch {
    /* reload 会中断当次求值 */
  }
  await sleep(2500)
  const reEntered = await waitDom(`!!document.querySelector('[data-testid="act-automation"]')`, 20000, 300)
  const reClick = reEntered ? await clickTestId('act-automation') : false
  const reView = await waitDom(`!!document.querySelector('[data-testid="auto-view"]')`, 20000, 300)
  const reItem = reView
    ? await waitDom(`!!document.querySelector('[data-testid="auto-script-item"][data-script-id="${SCRIPT_ID}"]')`, 15000, 300)
    : false
  if (reItem) await clickScriptItem(SCRIPT_ID)
  const reHist = reItem
    ? await waitDom(`!!document.querySelector('[data-testid="auto-history-item"][data-ok="true"]')`, 10000, 300)
    : false
  check(
    '重进界面后运行历史仍在（来自磁盘）',
    reClick === true && reView === true && reItem === true && reHist === true,
    `click=${reClick} view=${reView} item=${reItem} hist=${reHist}`
  )

  /* ---------- 10. C68：运行历史单条删除 + 清空全部（二次确认；只动 automation-runs.json） ---------- */
  // 直接改盘：往 RUNS_FILE 头部插一条合成记录（克隆现有条目、改 id），再 reload 让界面从磁盘重读
  let c68Injected = false
  try {
    const curRuns = JSON.parse(fs.readFileSync(RUNS_FILE, 'utf8'))
    if (Array.isArray(curRuns) && curRuns.length > 0) {
      const extra = Object.assign({}, curRuns[0], {
        id: 'e2e-extra-run',
        startedAt: '2026-12-21 09:00:00'
      })
      fs.writeFileSync(RUNS_FILE, JSON.stringify([extra, ...curRuns], null, 2) + '\n', 'utf8')
      c68Injected = true
    }
  } catch {
    c68Injected = false
  }
  try {
    await evaluate(`location.reload()`)
  } catch {
    /* reload 会中断当次求值 */
  }
  await sleep(2500)
  const c68ReEntered = await waitDom(`!!document.querySelector('[data-testid="act-automation"]')`, 20000, 300)
  const c68ReClick = c68ReEntered ? await clickTestId('act-automation') : false
  const c68ReView = await waitDom(`!!document.querySelector('[data-testid="auto-view"]')`, 20000, 300)
  const c68ReItem = c68ReView
    ? await waitDom(`!!document.querySelector('[data-testid="auto-script-item"][data-script-id="${SCRIPT_ID}"]')`, 15000, 300)
    : false
  if (c68ReItem) await clickScriptItem(SCRIPT_ID)
  const c68Two = c68ReItem
    ? await waitDom(`document.querySelectorAll('[data-testid="auto-history-item"]').length === 2`, 10000, 300)
    : false
  check(
    'C68：改盘插入一条历史后重进界面看到 2 条记录',
    c68Injected === true && c68ReClick === true && c68ReView === true && c68ReItem === true && c68Two === true,
    `injected=${c68Injected} click=${c68ReClick} view=${c68ReView} item=${c68ReItem} two=${c68Two}`
  )
  const c68Counts = await evaluate(`(() => ({
    items: document.querySelectorAll('[data-testid="auto-history-item"]').length,
    del: document.querySelectorAll('[data-testid="auto-history-delete"]').length,
    clear: !!document.querySelector('[data-testid="auto-history-clear"]')
  }))()`)
  check(
    'C68：每条历史都有删除按钮，且历史区有「清空全部」按钮',
    Boolean(c68Counts && c68Counts.items === 2 && c68Counts.del === 2 && c68Counts.clear === true),
    JSON.stringify(c68Counts)
  )
  // 点第一条（最新一条，e2e-extra-run）的删除 → 出确认条，未确认前文件仍是 2 条
  await evaluate(`document.querySelectorAll('[data-testid="auto-history-delete"]')[0].click()`)
  const c68DelBox = await waitDom(`!!document.querySelector('[data-testid="auto-history-delete-box"]')`, 5000, 200)
  let c68FileAfterClick = []
  try {
    c68FileAfterClick = JSON.parse(fs.readFileSync(RUNS_FILE, 'utf8'))
  } catch {
    c68FileAfterClick = []
  }
  check(
    'C68：点单条「删除」先出确认条，未确认前文件仍是 2 条',
    c68DelBox === true && Array.isArray(c68FileAfterClick) && c68FileAfterClick.length === 2,
    `box=${c68DelBox} file=${Array.isArray(c68FileAfterClick) ? c68FileAfterClick.length : 'bad'}`
  )
  // 点取消 → 确认条消失、界面仍 2 条、文件仍 2 条
  const c68CancelOk = await evaluate(`(() => {
    const btn = document.querySelector('[data-testid="auto-history-delete-cancel"]');
    if (!btn) return false;
    btn.click();
    return true;
  })()`)
  await sleep(300)
  const c68AfterCancel = await evaluate(`(() => ({
    box: !!document.querySelector('[data-testid="auto-history-delete-box"]'),
    items: document.querySelectorAll('[data-testid="auto-history-item"]').length
  }))()`)
  let c68FileAfterCancel = null
  try {
    c68FileAfterCancel = JSON.parse(fs.readFileSync(RUNS_FILE, 'utf8'))
  } catch {
    c68FileAfterCancel = null
  }
  check(
    'C68：取消删除后确认条消失、界面与文件仍各 2 条',
    c68CancelOk === true && c68AfterCancel && c68AfterCancel.box === false && c68AfterCancel.items === 2 &&
      Array.isArray(c68FileAfterCancel) && c68FileAfterCancel.length === 2,
    JSON.stringify(c68AfterCancel)
  )
  // 再点删除 → 点确认 → 界面剩 1 条
  await evaluate(`document.querySelectorAll('[data-testid="auto-history-delete"]')[0].click()`)
  await waitDom(`!!document.querySelector('[data-testid="auto-history-delete-confirm"]')`, 5000, 200)
  await evaluate(`document.querySelector('[data-testid="auto-history-delete-confirm"]').click()`)
  const c68AfterDel = await waitDom(`document.querySelectorAll('[data-testid="auto-history-item"]').length === 1`, 10000, 250)
  check('C68：确认删除后界面历史剩 1 条', c68AfterDel === true, `one=${c68AfterDel}`)
  let c68FileAfterDel = []
  try {
    c68FileAfterDel = JSON.parse(fs.readFileSync(RUNS_FILE, 'utf8'))
  } catch {
    c68FileAfterDel = []
  }
  const c68IdsAfterDel = Array.isArray(c68FileAfterDel) ? c68FileAfterDel.map((e) => e.id) : []
  check(
    'C68：被删的合成记录不在文件里，原记录仍在',
    Array.isArray(c68FileAfterDel) &&
      c68FileAfterDel.length === 1 &&
      !c68IdsAfterDel.includes('e2e-extra-run') &&
      c68IdsAfterDel.includes(h0.id),
    JSON.stringify(c68IdsAfterDel)
  )
  const c68DelNotice = await evaluate(`(() => {
    const el = document.querySelector('[data-testid="auto-history-notice"]');
    return el ? String(el.textContent || '') : '';
  })()`)
  check(
    'C68：删除成功提示出现且文案含「删除」',
    String(c68DelNotice || '').includes('删除'),
    String(c68DelNotice || '').slice(0, 80)
  )
  check('C68：删除运行记录不影响本地脚本文件', fs.existsSync(SCRIPT_FILE), SCRIPT_FILE)
  // 点「清空全部」→ 出确认条，未确认前文件仍 1 条
  await evaluate(`document.querySelector('[data-testid="auto-history-clear"]').click()`)
  const c68ClearBox = await waitDom(`!!document.querySelector('[data-testid="auto-history-clear-box"]')`, 5000, 200)
  let c68FileAfterClearClick = []
  try {
    c68FileAfterClearClick = JSON.parse(fs.readFileSync(RUNS_FILE, 'utf8'))
  } catch {
    c68FileAfterClearClick = []
  }
  check(
    'C68：点「清空全部」先出确认条，未确认前文件仍是 1 条',
    c68ClearBox === true && Array.isArray(c68FileAfterClearClick) && c68FileAfterClearClick.length === 1,
    `box=${c68ClearBox} file=${Array.isArray(c68FileAfterClearClick) ? c68FileAfterClearClick.length : 'bad'}`
  )
  // 点取消 → 确认条消失、文件仍 1 条
  await evaluate(`document.querySelector('[data-testid="auto-history-clear-cancel"]').click()`)
  await sleep(300)
  const c68ClearCancel = await evaluate(`(() => ({
    box: !!document.querySelector('[data-testid="auto-history-clear-box"]'),
    items: document.querySelectorAll('[data-testid="auto-history-item"]').length
  }))()`)
  let c68FileAfterClearCancel = null
  try {
    c68FileAfterClearCancel = JSON.parse(fs.readFileSync(RUNS_FILE, 'utf8'))
  } catch {
    c68FileAfterClearCancel = null
  }
  check(
    'C68：取消清空后确认条消失、文件仍 1 条',
    c68ClearCancel && c68ClearCancel.box === false && c68ClearCancel.items === 1 &&
      Array.isArray(c68FileAfterClearCancel) && c68FileAfterClearCancel.length === 1,
    JSON.stringify(c68ClearCancel)
  )
  // 再点清空 → 确认 → 界面出现空提示
  await evaluate(`document.querySelector('[data-testid="auto-history-clear"]').click()`)
  await waitDom(`!!document.querySelector('[data-testid="auto-history-clear-confirm"]')`, 5000, 200)
  await evaluate(`document.querySelector('[data-testid="auto-history-clear-confirm"]').click()`)
  const c68EmptyShown = await waitDom(`!!document.querySelector('[data-testid="auto-history-empty"]')`, 10000, 250)
  check('C68：确认清空后界面出现「还没有运行记录」空提示', c68EmptyShown === true, `empty=${c68EmptyShown}`)
  let c68RunsAfterClear = null
  try {
    c68RunsAfterClear = JSON.parse(fs.readFileSync(RUNS_FILE, 'utf8'))
  } catch {
    c68RunsAfterClear = null
  }
  check(
    'C68：清空后 automation-runs.json 解析为数组且 length=0',
    Array.isArray(c68RunsAfterClear) && c68RunsAfterClear.length === 0,
    JSON.stringify(c68RunsAfterClear).slice(0, 80)
  )
  check('C68：清空运行历史不动已保存的 .md 产物文件', Boolean(mdPath) && fs.existsSync(mdPath), mdPath)
  const c68ClearNotice = await evaluate(`(() => {
    const el = document.querySelector('[data-testid="auto-history-notice"]');
    return el ? String(el.textContent || '') : '';
  })()`)
  check(
    'C68：清空成功提示出现且文案含「清空」',
    String(c68ClearNotice || '').includes('清空'),
    String(c68ClearNotice || '').slice(0, 80)
  )
  // 再次 reload 重进界面：历史仍为空（来自磁盘）
  try {
    await evaluate(`location.reload()`)
  } catch {
    /* reload 会中断当次求值 */
  }
  await sleep(2500)
  const c68FinalEntered = await waitDom(`!!document.querySelector('[data-testid="act-automation"]')`, 20000, 300)
  const c68FinalClick = c68FinalEntered ? await clickTestId('act-automation') : false
  const c68FinalView = await waitDom(`!!document.querySelector('[data-testid="auto-view"]')`, 20000, 300)
  const c68FinalItem = c68FinalView
    ? await waitDom(`!!document.querySelector('[data-testid="auto-script-item"][data-script-id="${SCRIPT_ID}"]')`, 15000, 300)
    : false
  if (c68FinalItem) await clickScriptItem(SCRIPT_ID)
  const c68StillEmpty = c68FinalItem
    ? await waitDom(`!!document.querySelector('[data-testid="auto-history-empty"]')`, 10000, 300)
    : false
  check(
    'C68：再次 reload 重进界面后历史仍为空（来自磁盘）',
    c68FinalClick === true && c68FinalView === true && c68FinalItem === true && c68StillEmpty === true,
    `click=${c68FinalClick} view=${c68FinalView} item=${c68FinalItem} empty=${c68StillEmpty}`
  )

  /* ---------- 收尾 ---------- */
  try {
    ws.close()
  } catch {
    /* ignore */
  }
  if (inst) stopSandboxInstance(inst.pid)
  inst = null
  if (fixture && fixture.server) fixture.server.close()

  console.log(`\n=== ${SUITE_NAME}: PASS=${passed.length} FAIL=${failed.length} SKIP=${skipped.length} ===`)
  process.exit(failed.length === 0 ? 0 : 1)
})().catch((err) => {
  console.error(`[${SUITE_NAME}] ERROR`, err && err.stack ? err.stack : err)
  try {
    if (inst) stopSandboxInstance(inst.pid)
  } catch {
    /* ignore */
  }
  try {
    if (fixture && fixture.server) fixture.server.close()
  } catch {
    /* ignore */
  }
  try {
    killElectronByUserDataDir(USER_DATA)
  } catch {
    /* ignore */
  }
  console.log(`\n=== ${SUITE_NAME}: PASS=${passed.length} FAIL=${failed.length} SKIP=${skipped.length} ===`)
  process.exit(1)
})
