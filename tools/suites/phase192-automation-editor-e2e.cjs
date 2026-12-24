// 第一百九十二阶段 · C65：界面里新建 / 编辑自动化脚本 GUI e2e（一条真实链路：建 → 校验 → 存 → 改 → 复制）
//
// 口径（与界面契约一一对应）：
//   ① 活动栏入口 act-automation → 视图根 auto-view；清单里能看到内置脚本 web-article；
//   ② 头部「新建脚本」auto-new → 编辑器 auto-ed 出现，模板起步：1 个变量 + 3 步（wait/execute/saveMarkdown）；
//   ③ 草稿非法时错误列表 auto-ed-error 出现，且「保存到本地目录」按钮是禁用的；
//   ④ 填好 id / 名称 / 起始地址后 auto-ed-ok 出现（主进程校验通过），保存按钮解禁；
//   ⑤ 增删变量行 / 步骤行 ⇒ 行数实时变化；
//   ⑥ 保存后编辑器关闭、清单出现新条目，**文件真的落盘**（<userData>/automation-scripts/<id>.json）；
//   ⑦ 编辑已有本地脚本 ⇒ 写回同一个文件（目录里不出现第二份）；
//   ⑧ 内置脚本只读 ⇒ 进的是「复制到本地并编辑」，id 建议 <id>-copy，落盘副本、内置原文件不变；
//   ⑨ 点「取消」⇒ 不落盘。
//
// 夹具纪律：
//   - 本套件**不跑脚本、不联网**（只验「建 / 改 / 存」这条链）；
//   - 隔离 profile（TMP/phase192-userdata）+ 自己的 CDP 端口（9263），不碰用户真实 profile；
//   - 自 spawn electron.exe 一律不做 ⇒ 走 tools/lib/launch-sandbox-instance.cjs（虚拟桌面 + show:false）；
//   - 不用 SetForegroundWindow / keybd_event / AppActivate ⇒ 只做 DOM 级断言。
const fs = require('node:fs')
const path = require('node:path')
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

const CDP_PORT = Number(process.env.ECCLAW_PHASE192_CDP_PORT || 9263)

/** 隔离 profile（= electron 的 --user-data-dir ⇒ app.getPath('userData') 就是它） */
const USER_DATA = path.join(TMP, 'phase192-userdata')
/** 主进程读写的用户本地自动化脚本目录（= paths.localAutomationScriptsDir） */
const SCRIPT_DIR = path.join(USER_DATA, 'automation-scripts')
/** ecclaw 自身设置（写操作闸门策略） */
const SETTINGS_FILE = path.join(USER_DATA, 'ecclaw-settings.json')

const SUITE_NAME = 'phase192-automation-editor'
/** 套件自己造的脚本 id（本地目录） */
const NEW_ID = 'e2e-made'
/** 内置脚本 id（随包，只读） */
const BUNDLED_ID = 'web-article'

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

/* ---------------- 主流程 ---------------- */

let inst = null

;(async () => {
  /* ---------- 0. 预置隔离 profile ---------- */
  resetTempDir(USER_DATA)
  fs.mkdirSync(SCRIPT_DIR, { recursive: true })
  fs.writeFileSync(
    SETTINGS_FILE,
    JSON.stringify({ hostWriteGuard: 'allow' }, null, 2) + '\n',
    'utf8'
  )
  check('隔离 profile 已建（本地脚本目录存在）', fs.existsSync(SCRIPT_DIR), SCRIPT_DIR)
  check('预置设置已落盘（hostWriteGuard=allow）', fs.existsSync(SETTINGS_FILE), SETTINGS_FILE)

  /* ---------- 1. 起沙箱实例（自带实例族：不抢前台） ---------- */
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

  const fieldValue = (testid) =>
    evaluate(
      `(() => { const el = document.querySelector('[data-testid="${testid}"]'); return el ? String(el.value || '') : '' })()`
    )

  const countTestId = (testid) =>
    evaluate(`document.querySelectorAll('[data-testid="${testid}"]').length`)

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

  /** 轮询等某个表达式变成假值（超时返回 false） */
  async function waitGone(expression, timeoutMs = 20000, stepMs = 250) {
    const deadline = Date.now() + timeoutMs
    for (;;) {
      let v = true
      try {
        v = await evaluate(expression)
      } catch (err) {
        v = true
      }
      if (!v) return true
      if (Date.now() > deadline) return false
      await sleep(stepMs)
    }
  }

  /** 等保存按钮解禁（有错时按钮禁用；校验有 350ms 防抖，状态会晚一点更新） */
  async function waitSaveEnabled(timeoutMs = 20000, stepMs = 200) {
    const deadline = Date.now() + timeoutMs
    let last = null
    for (;;) {
      last = await evaluate(
        `(() => { const b = document.querySelector('[data-testid="auto-ed-save"]'); return b ? b.disabled === false : null })()`
      )
      if (last === true) return true
      if (Date.now() > deadline) return last
      await sleep(stepMs)
    }
  }

  /** 抓编辑器当前状态（失败时取证用） */
  const editorState = () =>
    evaluate(`(() => ({
      editor: !!document.querySelector('[data-testid="auto-ed"]'),
      saveDisabled: (() => { const b = document.querySelector('[data-testid="auto-ed-save"]'); return b ? b.disabled === true : null })(),
      errors: Array.from(document.querySelectorAll('[data-testid="auto-ed-error"]')).map((e) => String(e.textContent || '').trim()),
      saveError: (() => { const e = document.querySelector('[data-testid="auto-ed-save-error"]'); return e ? String(e.textContent || '').trim() : '' })(),
      ok: !!document.querySelector('[data-testid="auto-ed-ok"]'),
      scriptIds: Array.from(document.querySelectorAll('[data-testid="auto-script-item"]')).map((e) => String(e.getAttribute('data-script-id') || ''))
    }))()`)

  /* ---------- 2. 活动栏入口 → 视图 ---------- */
  const entered = await clickTestId('act-automation')
  check('活动栏有「自动化脚本」入口（act-automation）', entered === true, `click=${entered}`)
  const viewShown = await waitDom(`!!document.querySelector('[data-testid="auto-view"]')`, 15000, 250)
  check('进入自动化视图（auto-view 出现）', viewShown === true, `auto-view=${viewShown}`)

  if (!viewShown) {
    skip('新建 / 校验 / 落盘 / 编辑 / 复制断言', '自动化视图不可达（auto-view 未出现）')
    throw new Error('自动化视图未出现 ⇒ 无法继续（可能 out/ 是旧构建）')
  }

  /* ---------- 3. 内置脚本在清单里 ---------- */
  const bundledItem = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="auto-script-item"][data-script-id="${BUNDLED_ID}"]'); return e ? String(e.textContent || '') : null })()`,
    30000,
    300
  )
  check('清单里能看到内置脚本（data-script-id=web-article）', typeof bundledItem === 'string', String(bundledItem).slice(0, 120))

  /* ---------- 4. 新建入口 → 编辑器（模板起步） ---------- */
  const newClicked = await clickTestId('auto-new')
  check('点击「新建脚本」成功（auto-new）', newClicked === true, `click=${newClicked}`)
  const editorShown = await waitDom(`!!document.querySelector('[data-testid="auto-ed"]')`, 15000, 250)
  check('编辑器弹层出现（auto-ed）', editorShown === true, `auto-ed=${editorShown}`)
  if (!editorShown) throw new Error('编辑器未出现 ⇒ 无法继续')

  const titleText = await evaluate(
    `(() => { const e = document.querySelector('[data-testid="auto-ed"] .auto-ed-title'); return e ? String(e.textContent || '').trim() : '' })()`
  )
  check('编辑器标题是「新建脚本」', titleText.includes('新建脚本'), titleText)

  const varRows = await countTestId('auto-ed-var-row')
  check('模板起步：默认 1 个变量行', varRows === 1, `rows=${varRows}`)
  const stepRows = await countTestId('auto-ed-step-row')
  check('模板起步：默认 3 个步骤行', stepRows === 3, `rows=${stepRows}`)
  const stepActions = await evaluate(
    `(() => Array.from(document.querySelectorAll('[data-testid="auto-ed-step-action-0"], [data-testid="auto-ed-step-action-1"], [data-testid="auto-ed-step-action-2"]')).map((e) => String(e.value || '')))()`
  )
  check(
    '模板三步动作依次是 wait / execute / saveMarkdown',
    Array.isArray(stepActions) &&
      stepActions.length === 3 &&
      stepActions[0] === 'wait' &&
      stepActions[1] === 'execute' &&
      stepActions[2] === 'saveMarkdown',
    JSON.stringify(stepActions)
  )

  /* ---------- 5. 非法草稿 ⇒ 报错 + 保存按钮禁用 ---------- */
  const errorShown = await waitDom(`!!document.querySelector('[data-testid="auto-ed-error"]')`, 15000, 250)
  check('草稿没填完时错误列表出现（auto-ed-error）', errorShown === true, `auto-ed-error=${errorShown}`)
  const errorTexts = await evaluate(
    `(() => Array.from(document.querySelectorAll('[data-testid="auto-ed-error"]')).map((e) => String(e.textContent || '').trim()))()`
  )
  check('错误文案是中文提示（不是英文报错）', Array.isArray(errorTexts) && errorTexts.length > 0 && /[一-龥]/.test(errorTexts.join(' ')), JSON.stringify(errorTexts).slice(0, 160))

  const saveDisabled = await evaluate(
    `(() => { const b = document.querySelector('[data-testid="auto-ed-save"]'); return b ? b.disabled === true : null })()`
  )
  check('有错时「保存到本地目录」是禁用的', saveDisabled === true, `disabled=${saveDisabled}`)

  /* ---------- 6. 填 id / 名称 / 起始地址 ⇒ 校验通过 ---------- */
  const setId = await setField('auto-ed-id', NEW_ID)
  check('脚本 ID 写入成功', Boolean(setId && setId.ok), JSON.stringify(setId))
  const setName = await setField('auto-ed-name', '套件造的脚本')
  check('脚本名称写入成功', Boolean(setName && setName.ok), JSON.stringify(setName))
  const setUrl = await setField('auto-ed-starturl', '{{url}}')
  check('起始地址写入成功', Boolean(setUrl && setUrl.ok), JSON.stringify(setUrl))

  const okShown = await waitDom(
    `!!document.querySelector('[data-testid="auto-ed-ok"]') && !document.querySelector('[data-testid="auto-ed-error"]')`,
    20000,
    250
  )
  check('填完必填项后校验通过（auto-ed-ok）', okShown === true, `ok=${okShown}`)
  const saveEnabled = await evaluate(
    `(() => { const b = document.querySelector('[data-testid="auto-ed-save"]'); return b ? b.disabled === false : null })()`
  )
  check('校验通过后「保存到本地目录」解禁', saveEnabled === true, `disabled=${saveEnabled === null ? 'n/a' : !saveEnabled}`)

  /* ---------- 7. 增删变量行 / 步骤行 ---------- */
  await clickTestId('auto-ed-var-add')
  const varRows2 = await waitDom(`document.querySelectorAll('[data-testid="auto-ed-var-row"]').length === 2`, 8000, 200)
  check('加一个变量 ⇒ 变量行变 2 行', varRows2 === true, `rows=${await countTestId('auto-ed-var-row')}`)
  await clickTestId('auto-ed-var-del-1')
  const varRows3 = await waitDom(`document.querySelectorAll('[data-testid="auto-ed-var-row"]').length === 1`, 8000, 200)
  check('删掉那个变量 ⇒ 变量行回到 1 行', varRows3 === true, `rows=${await countTestId('auto-ed-var-row')}`)

  await clickTestId('auto-ed-step-add')
  const stepRows2 = await waitDom(`document.querySelectorAll('[data-testid="auto-ed-step-row"]').length === 4`, 8000, 200)
  check('加一步 ⇒ 步骤行变 4 行', stepRows2 === true, `rows=${await countTestId('auto-ed-step-row')}`)
  await clickTestId('auto-ed-step-del-3')
  const stepRows3 = await waitDom(`document.querySelectorAll('[data-testid="auto-ed-step-row"]').length === 3`, 8000, 200)
  check('删掉那一步 ⇒ 步骤行回到 3 行', stepRows3 === true, `rows=${await countTestId('auto-ed-step-row')}`)

  /* ---------- 8. 保存 ⇒ 真的落盘 ---------- */
  const saveEnabledNow = await waitSaveEnabled(20000, 200)
  check('保存前按钮已解禁（等校验收敛）', saveEnabledNow === true, `enabled=${saveEnabledNow}`)
  const saveClicked = await clickTestId('auto-ed-save')
  check('点击「保存到本地目录」成功（auto-ed-save）', saveClicked === true, `click=${saveClicked}`)

  const editorGone = await waitGone(`!!document.querySelector('[data-testid="auto-ed"]')`, 20000, 250)
  const diag1 = await editorState()
  check('保存后编辑器关闭', editorGone === true, JSON.stringify(diag1).slice(0, 400))

  const newItem = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="auto-script-item"][data-script-id="${NEW_ID}"]'); return e ? String(e.textContent || '') : null })()`,
    20000,
    250
  )
  check('清单出现新脚本条目（data-script-id=e2e-made）', typeof newItem === 'string', String(newItem).slice(0, 120))
  check('新条目标记为「本地」', typeof newItem === 'string' && newItem.includes('本地'), String(newItem).slice(0, 120))

  const savedFile = path.join(SCRIPT_DIR, `${NEW_ID}.json`)
  const savedExists = fs.existsSync(savedFile)
  check('文件真的落盘（本地目录/e2e-made.json）', savedExists, savedFile)
  if (savedExists) {
    const raw = JSON.parse(fs.readFileSync(savedFile, 'utf8'))
    check('落盘内容：id 与名称正确', raw.id === NEW_ID && raw.name === '套件造的脚本', JSON.stringify({ id: raw.id, name: raw.name }))
    check('落盘内容：3 个步骤（模板那三步）', Array.isArray(raw.steps) && raw.steps.length === 3, `steps=${Array.isArray(raw.steps) ? raw.steps.length : 'n/a'}`)
    check('落盘内容：变量保留 1 个', Array.isArray(raw.variables) && raw.variables.length === 1, `vars=${Array.isArray(raw.variables) ? raw.variables.length : 'n/a'}`)
  }

  /* ---------- 9. 编辑已有本地脚本 ⇒ 写回同一个文件 ---------- */
  const clickedItem = await clickScriptItem(NEW_ID)
  check('点中新脚本条目成功', clickedItem === true, `click=${clickedItem}`)
  const editBtn = await waitDom(`!!document.querySelector('[data-testid="auto-edit"]')`, 10000, 250)
  check('详情区出现「编辑脚本」按钮（auto-edit）', editBtn === true, `auto-edit=${editBtn}`)

  const editClicked = await clickTestId('auto-edit')
  check('点击「编辑脚本」成功', editClicked === true, `click=${editClicked}`)
  const editEditor = await waitDom(`!!document.querySelector('[data-testid="auto-ed"]')`, 15000, 250)
  check('编辑器重新打开（auto-ed）', editEditor === true, `auto-ed=${editEditor}`)

  const editTitle = await evaluate(
    `(() => { const e = document.querySelector('[data-testid="auto-ed"] .auto-ed-title'); return e ? String(e.textContent || '').trim() : '' })()`
  )
  check('编辑器标题是「编辑脚本」', editTitle.includes('编辑脚本'), editTitle)

  const idLocked = await evaluate(
    `(() => { const el = document.querySelector('[data-testid="auto-ed-id"]'); return el ? el.readOnly === true : null })()`
  )
  check('编辑模式下脚本 ID 锁定（只读）', idLocked === true, `readOnly=${idLocked}`)
  const editIdValue = await fieldValue('auto-ed-id')
  check('编辑模式带出原脚本 ID', editIdValue === NEW_ID, editIdValue)

  const rename = await setField('auto-ed-name', '改名后的脚本')
  check('改名称写入成功', Boolean(rename && rename.ok), JSON.stringify(rename))
  const okShown2 = await waitDom(
    `!!document.querySelector('[data-testid="auto-ed-ok"]') && !document.querySelector('[data-testid="auto-ed-error"]')`,
    20000,
    250
  )
  check('改完名字仍校验通过', okShown2 === true, `ok=${okShown2}`)

  await waitSaveEnabled(20000, 200)
  await clickTestId('auto-ed-save')
  const editorGone2 = await waitGone(`!!document.querySelector('[data-testid="auto-ed"]')`, 20000, 250)
  check('改完保存后编辑器关闭', editorGone2 === true, JSON.stringify(await editorState()).slice(0, 300))

  const jsonFiles = fs.existsSync(SCRIPT_DIR) ? fs.readdirSync(SCRIPT_DIR).filter((f) => f.endsWith('.json')) : []
  check('本地目录里没有多出第二份同名脚本', jsonFiles.length === 1 && jsonFiles[0] === `${NEW_ID}.json`, jsonFiles.join(','))
  if (savedExists) {
    const raw2 = JSON.parse(fs.readFileSync(savedFile, 'utf8'))
    check('原文件被改成新名字（写回同一文件）', raw2.name === '改名后的脚本', JSON.stringify({ name: raw2.name }))
  }

  /* ---------- 10. 内置脚本只读 ⇒ 复制到本地并编辑 ---------- */
  const bundledClicked = await clickScriptItem(BUNDLED_ID)
  check('点中内置脚本条目成功', bundledClicked === true, `click=${bundledClicked}`)
  const editBtn2 = await waitDom(`!!document.querySelector('[data-testid="auto-edit"]')`, 10000, 250)
  check('内置脚本也有「编辑脚本」入口', editBtn2 === true, `auto-edit=${editBtn2}`)
  await clickTestId('auto-edit')
  const copyEditor = await waitDom(`!!document.querySelector('[data-testid="auto-ed"]')`, 15000, 250)
  check('内置脚本点编辑后编辑器打开', copyEditor === true, `auto-ed=${copyEditor}`)

  const copyTitle = await evaluate(
    `(() => { const e = document.querySelector('[data-testid="auto-ed"] .auto-ed-title'); return e ? String(e.textContent || '').trim() : '' })()`
  )
  check('内置脚本进的是「复制到本地并编辑」', copyTitle.includes('复制'), copyTitle)
  const copyId = await fieldValue('auto-ed-id')
  check('建议 ID 带 -copy 后缀', copyId === `${BUNDLED_ID}-copy`, copyId)
  const copyIdLocked = await evaluate(
    `(() => { const el = document.querySelector('[data-testid="auto-ed-id"]'); return el ? el.readOnly === true : null })()`
  )
  check('复制模式下 ID 可改（不只读）', copyIdLocked === false, `readOnly=${copyIdLocked}`)

  const okShown3 = await waitDom(
    `!!document.querySelector('[data-testid="auto-ed-ok"]') && !document.querySelector('[data-testid="auto-ed-error"]')`,
    20000,
    250
  )
  check('内置脚本内容能通过校验', okShown3 === true, `ok=${okShown3}`)

  await waitSaveEnabled(20000, 200)
  await clickTestId('auto-ed-save')
  const editorGone3 = await waitGone(`!!document.querySelector('[data-testid="auto-ed"]')`, 20000, 250)
  check('副本保存后编辑器关闭', editorGone3 === true, JSON.stringify(await editorState()).slice(0, 300))

  const copyFile = path.join(SCRIPT_DIR, `${BUNDLED_ID}-copy.json`)
  check('副本真的落盘（web-article-copy.json）', fs.existsSync(copyFile), copyFile)
  const copyItem = await waitDom(
    `(() => { const e = document.querySelector('[data-testid="auto-script-item"][data-script-id="${BUNDLED_ID}-copy"]'); return e ? String(e.textContent || '') : null })()`,
    20000,
    250
  )
  check('清单出现副本条目（web-article-copy）', typeof copyItem === 'string', String(copyItem).slice(0, 120))

  /* ---------- 11. 取消 ⇒ 不落盘 ---------- */
  await clickTestId('auto-new')
  const editorAgain = await waitDom(`!!document.querySelector('[data-testid="auto-ed"]')`, 15000, 250)
  check('再次点「新建脚本」编辑器打开', editorAgain === true, `auto-ed=${editorAgain}`)
  await setField('auto-ed-id', 'e2e-cancel')
  await setField('auto-ed-name', '取消用')
  const okShown4 = await waitDom(
    `!!document.querySelector('[data-testid="auto-ed-ok"]') && !document.querySelector('[data-testid="auto-ed-error"]')`,
    20000,
    250
  )
  check('取消用例的草稿也校验通过', okShown4 === true, `ok=${okShown4}`)
  const cancelClicked = await clickTestId('auto-ed-cancel')
  check('点击「取消」成功（auto-ed-cancel）', cancelClicked === true, `click=${cancelClicked}`)
  const editorGone4 = await waitGone(`!!document.querySelector('[data-testid="auto-ed"]')`, 15000, 250)
  check('取消后编辑器关闭', editorGone4 === true, `gone=${editorGone4}`)
  const cancelFile = path.join(SCRIPT_DIR, 'e2e-cancel.json')
  check('取消后没有落盘（e2e-cancel.json 不存在）', !fs.existsSync(cancelFile), cancelFile)

  /* ---------- 12. C67 删除本地脚本（二次确认 · 内置不可删 · 坏脚本可删） ---------- */
  await clickScriptItem(BUNDLED_ID)
  const bundledHasEdit = await waitDom(`!!document.querySelector('[data-testid="auto-edit"]')`, 10000, 250)
  check('C67：内置脚本可查看（详情有编辑入口）', bundledHasEdit === true, `edit=${bundledHasEdit}`)
  const builtinNoDelete = await evaluate(`document.querySelectorAll('[data-testid="auto-delete"]').length`)
  check('C67：内置脚本没有删除按钮', builtinNoDelete === 0, `count=${builtinNoDelete}`)

  await clickScriptItem(NEW_ID)
  const localDeleteShown = await waitDom(`!!document.querySelector('[data-testid="auto-delete"]')`, 10000, 250)
  check('C67：本地脚本显示「删除脚本」按钮', localDeleteShown === true, `shown=${localDeleteShown}`)
  await clickTestId('auto-delete')
  const confirmShown = await waitDom(`!!document.querySelector('[data-testid="auto-delete-confirm-box"]')`, 10000, 250)
  check('C67：点删除后先弹确认条', confirmShown === true, `confirm=${confirmShown}`)
  check('C67：未确认前文件还在', fs.existsSync(savedFile), savedFile)
  const cancelDel = await clickTestId('auto-delete-cancel')
  check('C67：点「取消」成功', cancelDel === true, `click=${cancelDel}`)
  const confirmGone = await waitGone(`!!document.querySelector('[data-testid="auto-delete-confirm-box"]')`, 10000, 250)
  check('C67：取消后确认条消失', confirmGone === true, `gone=${confirmGone}`)
  check('C67：取消后文件仍在（不误删）', fs.existsSync(savedFile), savedFile)

  await clickTestId('auto-delete')
  await waitDom(`!!document.querySelector('[data-testid="auto-delete-confirm"]')`, 10000, 250)
  const confirmedDel = await clickTestId('auto-delete-confirm')
  check('C67：点「确认删除」成功', confirmedDel === true, `click=${confirmedDel}`)
  const entryGone = await waitGone(
    `!!document.querySelector('[data-testid="auto-script-item"][data-script-id="${NEW_ID}"]')`, 20000, 250)
  check('C67：删除后清单条目消失', entryGone === true, `gone=${entryGone}`)
  check('C67：删除后本地文件真的没了', !fs.existsSync(savedFile), savedFile)
  check('C67：只删选中的那份，另一份本地脚本不受影响', fs.existsSync(copyFile), copyFile)
  const deleteDone = await waitDom(`!!document.querySelector('[data-testid="auto-delete-done"]')`, 10000, 250)
  check('C67：界面给出「已删除」提示', deleteDone === true, `done=${deleteDone}`)

  const brokenFile = path.join(SCRIPT_DIR, 'e2e-broken.json')
  fs.writeFileSync(brokenFile, '{bad json', 'utf8')
  await clickTestId('auto-refresh')
  const issueShown = await waitDom(`!!document.querySelector('[data-testid="auto-issue-delete"]')`, 15000, 250)
  check('C67：写坏的本地脚本出现在问题列表并带删除按钮', issueShown === true, `issue=${issueShown}`)
  await clickTestId('auto-issue-delete')
  const issueConfirmShown = await waitDom(`!!document.querySelector('[data-testid="auto-issue-delete-confirm"]')`, 10000, 250)
  check('C67：问题条目删除也要二次确认', issueConfirmShown === true, `confirm=${issueConfirmShown}`)
  check('C67：问题条目未确认前文件还在', fs.existsSync(brokenFile), brokenFile)
  await clickTestId('auto-issue-delete-confirm')
  const issueGone = await waitGone(`!!document.querySelector('[data-testid="auto-issue-delete"]')`, 20000, 250)
  check('C67：确认后问题条目消失', issueGone === true, `gone=${issueGone}`)
  check('C67：写坏的脚本文件被删除', !fs.existsSync(brokenFile), brokenFile)

  /* ---------- 收尾 ---------- */
  try {
    ws.close()
  } catch {
    /* ignore */
  }
  if (inst) stopSandboxInstance(inst.pid)
  inst = null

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
    killElectronByUserDataDir(USER_DATA)
  } catch {
    /* ignore */
  }
  console.log(`\n=== ${SUITE_NAME}: PASS=${passed.length} FAIL=${failed.length} SKIP=${skipped.length} ===`)
  process.exit(1)
})
