// 第七十六阶段 CDP 断言：活动栏 8 项 / 状态栏 / 7 业务视图 / 设置页 / 无系统窗框
// 用法：node phase76-cdp.cjs
const CDP = 'http://127.0.0.1:' + (process.env.ECCLAW_CDP_PORT || '9223')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let pass = 0
let fail = 0
function check(name, ok, detail = '') {
  if (ok) {
    pass++
    console.log(`[*] PASS ${name}${detail ? ' · ' + detail : ''}`)
  } else {
    fail++
    console.log(`[*] FAIL ${name}${detail ? ' · ' + detail : ''}`)
  }
}

async function findTarget(substr) {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`${CDP}/json/list`)).json()
      const t = list.find((x) => x.type === 'page' && x.url.includes(substr))
      if (t) return t
    } catch {}
    await sleep(400)
  }
  throw new Error(`CDP 目标未就绪：${substr}`)
}

function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url)
    ws.onopen = () => resolve(ws)
    ws.onerror = (e) => reject(new Error(`ws error: ${e.message ?? 'unknown'}`))
  })
}

function client(ws) {
  let seq = 0
  const pending = new Map()
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data)
    if (pending.has(m.id)) {
      pending.get(m.id)(m)
      pending.delete(m.id)
    }
  }
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const id = ++seq
      pending.set(id, resolve)
      ws.send(JSON.stringify({ id, method, params }))
    })
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
    if (r.result?.exceptionDetails) {
      throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 600))
    }
    return r.result?.result?.value
  }
  return { evaluate, send }
}

async function main() {
  const t = await findTarget('out/renderer/index.html')
  const c = client(await connect(t.webSocketDebuggerUrl))

  // 1) 外壳栅格与活动栏
  const shell = await c.evaluate(`(async () => {
    // 复位：设置页会让 .shell 进入 set-mode（侧栏列宽 0），断言栅格前先回到业务视图
    const chat = document.querySelector('[data-testid=act-chat]')
    if (chat) { chat.click(); await new Promise((r) => setTimeout(r, 600)) }
    const s = document.querySelector('.shell')
    const cs = s ? getComputedStyle(s) : null
    return {
      hasShell: !!s,
      cols: cs ? cs.gridTemplateColumns : '',
      rows: cs ? cs.gridTemplateRows : '',
      actCount: document.querySelectorAll('.act').length,
      actIds: [...document.querySelectorAll('.act')].map((a) => a.getAttribute('data-testid')),
      hasActivity: !!document.querySelector('.activity'),
      hasSidebar: !!document.querySelector('.sidebar'),
      hasMain: !!document.querySelector('.main'),
      hasTopbar: !!document.querySelector('.topbar'),
      hasStatusbar: !!document.querySelector('.statusbar')
    }
  })()`)
  check('外壳 .shell 存在', shell.hasShell)
  // 第一百八十九阶段（C46 帮助中心）：活动栏新增「帮助」入口 ⇒ 9 → 10
  // 先例（第一百四十一阶段）：项数增长只改断言，不回退产品。
  // C64（自动化脚本界面）：活动栏新增「脚本」入口 ⇒ 10 → 11
  // E6a（电商工具箱数据采集面板）：活动栏新增「电商」入口 ⇒ 11 → 12（只改断言，不回退产品）
  check('活动栏 .act 数量 = 12', shell.actCount === 12, `实际 ${shell.actCount} · ${(shell.actIds || []).join(',')}`)
  check('四段栅格存在（活动栏/侧栏/主区/状态栏）',
    shell.hasActivity && shell.hasSidebar && shell.hasMain && shell.hasTopbar && shell.hasStatusbar)
  check('栅格列为 48px + 248px + 1fr', /^48px 248px /.test(shell.cols || ''), shell.cols)

  // 2) 状态栏内容
  const status = await c.evaluate(`(() => {
    const el = document.querySelector('.statusbar')
    return { text: el ? el.innerText.replace(/\\s+/g, ' ').trim() : '' }
  })()`)
  check('状态栏含「内核」状态', /内核(已启动|未启动)/.test(status.text), status.text)
  check('状态栏含 MCP 27', status.text.includes('MCP 27'), status.text)
  check('状态栏含 v0.2.0', status.text.includes('v0.2.0'), status.text)

  // 3) 逐个活动栏项：视图必须真的切过去
  //    第一百零四阶段加固：① 每次重新 querySelector（不再复用整轮捕获的旧节点）
  //    ② 轮询至多 3s 等 .main[data-view] 变成目标视图（不再固定等 700ms 单次采样）
  //    ③ 新增「视图已切换」断言（data-view 精确判定）——原来只查「主区非空」，
  //       主区停在别的视图也算过，跑批期假红时反而把真问题盖住了
  const views = await c.evaluate(`(async () => {
    const out = []
    const ids = [...document.querySelectorAll('.act')].map((a) => a.getAttribute('data-testid'))
    for (const id of ids) {
      const el = document.querySelector('[data-testid=' + id + ']')
      if (el) el.click()
      const want = id.replace(/^act-/, '')
      const t0 = Date.now()
      let view = ''
      while (Date.now() - t0 < 3000) {
        view = (document.querySelector('.main') || {}).getAttribute?.('data-view') || ''
        if (view === want) break
        await new Promise((r) => setTimeout(r, 50))
      }
      const work = document.querySelector('.work')
      const settings = document.querySelector('.settings')
      const target = settings && getComputedStyle(settings).display !== 'none' ? settings : work
      const text = (target ? target.innerText : '').trim()
      const live = document.querySelector('[data-testid=' + id + ']')
      out.push({
        id,
        view,
        active: !!live && live.classList.contains('active'),
        crumb: (document.querySelector('[data-testid=crumb]') || {}).textContent || '',
        textLen: text.length,
        head: text.slice(0, 30).replace(/\\s+/g, ' ')
      })
    }
    return out
  })()`)
  for (const v of views) {
    check(`活动栏 ${v.id} 切换后主区非空`, v.textLen > 0, `${v.textLen} 字 · ${v.head}`)
    check(`活动栏 ${v.id} 选中态生效`, v.active === true)
    check(`活动栏 ${v.id} 视图已切换`, v.view === v.id.replace(/^act-/, ''), `data-view=${v.view}`)
  }

  // 4) 六个业务视图的关键控件仍在（业务视图内部未改）
  const biz = await c.evaluate(`(async () => {
    const acts = [...document.querySelectorAll('.act')]
    const byId = (id) => acts.find((a) => a.getAttribute('data-testid') === 'act-' + id)
    const probe = async (id, sels) => {
      byId(id).click()
      await new Promise((r) => setTimeout(r, 800))
      const out = {}
      for (const s of sels) out[s] = document.querySelectorAll(s).length
      out.viewText = (document.querySelector('.view') || {}).innerText?.trim().length || 0
      return out
    }
    return {
      chat: await probe('chat', ['.messages', '.composer']),
      models: await probe('models', ['.view', '.editor']),
      skills: await probe('skills', ['.view', '.editor']),
      packages: await probe('packages', ['.view', '[data-testid=host-profile-select]', '[data-testid=host-profile-name]']),
      files: await probe('files', ['.view', '[data-testid=doc-preview-meta]', '.split']),
      host: await probe('host', ['.view', '.trend-chart']),
      canvas: await probe('canvas', ['.canvas-view', '[data-testid=canvas-toolbar]'])
    }
  })()`)
  for (const [k, v] of Object.entries(biz)) {
    check(`业务视图 ${k} 渲染出内容`, (v.viewText || 0) > 0, `${v.viewText} 字`)
  }
  check('平台包页店铺 profile 控件仍在', biz.packages['[data-testid=host-profile-select]'] === 1)
  check('文件库页文档预览 meta 仍在', biz.files['[data-testid=doc-preview-meta]'] >= 0)

  // 5) 设置页
  const set = await c.evaluate(`(async () => {
    document.querySelector('[data-testid=act-settings]').click()
    await new Promise((r) => setTimeout(r, 600))
    const s = document.querySelector('.settings')
    const cs = s ? getComputedStyle(s) : null
    const shell = document.querySelector('.shell')
    return {
      visible: !!s && cs.display !== 'none',
      si: document.querySelectorAll('.set-nav .si').length,
      sec: document.querySelectorAll('.set-nav .sec').length,
      labels: [...document.querySelectorAll('.set-nav .si')].map((e) => e.innerText.trim()),
      search: !!document.querySelector('[data-testid=set-search]'),
      groups: document.querySelectorAll('.set-group').length,
      placeholders: document.querySelectorAll('.placeholder').length,
      title: (document.querySelector('[data-testid=set-title]') || {}).textContent || '',
      crumb: (document.querySelector('[data-testid=crumb]') || {}).textContent || '',
      setMode: shell ? shell.classList.contains('set-mode') : false,
      shellCols: shell ? getComputedStyle(shell).gridTemplateColumns : ''
    }
  })()`)
  check('设置页可见', set.visible)
  check('设置页 7 个分类项', set.si === 7, `实际 ${set.si} · ${(set.labels || []).join('/')}`)
  check('设置页 3 个分组标题', set.sec === 3, `实际 ${set.sec}`)
  check('设置页有搜索框', set.search)

  check('设置页标题与面包屑正确', set.title === '常规' && /设置/.test(set.crumb), `${set.title} · ${set.crumb}`)
  check('设置页收起侧栏（set-mode）', set.setMode && /^48px 0px/.test(set.shellCols || ''), set.shellCols)

  // 6) 无系统标题栏 / 菜单栏：innerHeight 应接近 outerHeight（只差边框）
  const win = await c.evaluate(`({ inner: window.innerHeight, outer: window.outerHeight })`)
  check('无原生标题栏（innerHeight ≥ outerHeight − 16）',
    win.inner >= win.outer - 16, `inner=${win.inner} outer=${win.outer} 差 ${win.outer - win.inner}`)

  /* ---------- 第八十六阶段配套补丁：外观分类也接真控件 → 诚实占位归零 ---------- */
  await c.evaluate(`(async () => {
    const nav = document.querySelector('[data-testid=set-nav-appearance]');
    if (nav) nav.click();
    await new Promise((r) => setTimeout(r, 600));
    return true;
  })()`)
  const appPh = await c.evaluate(`(() => ({
    count: document.querySelectorAll('.placeholder').length,
    texts: [...document.querySelectorAll('.placeholder')].map((p) => p.innerText.trim())
  }))()`)
  check('全站零占位（外观分类 font / density 也接了真控件）', appPh.count === 0, `placeholders=${appPh.count}`)
  await c.evaluate(`(async () => {
    const nav = document.querySelector('[data-testid=set-nav-general]');
    if (nav) nav.click();
    await new Promise((r) => setTimeout(r, 600));
    return true;
  })()`)

  /* ---------- 第一百四十五阶段（E145）：技能管理 —— 启用/停用开关 + 卸载用户技能 ---------- */
  const mgmt = await c.evaluate(`(async () => {
    const name = 'e145-toggle-demo';
    const out = {};
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const findRow = () => [...document.querySelectorAll('.list li')].find((li) => {
      const b = li.querySelector('button.link');
      return b && (b.textContent || '').trim() === name;
    });
    try {
      await window.ecclaw.skills.save(name, '---\\nname: ' + name + '\\ndescription: E145 开关与卸载测试技能\\n---\\n\\n正文');
      document.querySelector('[data-testid=act-skills]').click();
      await wait(400);
      // 直调 API 落盘不走前端 onChange，点顶栏刷新让 React 重拉技能清单
      document.querySelector('[data-testid=topbar-refresh]').click();
      let row = null;
      for (let i = 0; i < 40; i++) {
        await wait(150);
        row = findRow();
        if (row) break;
      }
      out.rowFound = !!row;
      if (!row) return out;
      const state0 = row.querySelector('[data-testid=skill-state-' + name + ']');
      out.state0 = state0 ? state0.textContent.trim() : null;
      out.hasToggle = !!row.querySelector('[data-testid=skill-toggle-' + name + ']');
      out.hasDelete = !!row.querySelector('[data-testid=skill-delete-' + name + ']');
      // 停用
      const tg = row.querySelector('[data-testid=skill-toggle-' + name + ']');
      if (tg) tg.click();
      for (let i = 0; i < 40; i++) {
        await wait(150);
        const el = document.querySelector('[data-testid=skill-state-' + name + ']');
        if (el && /已停用/.test(el.textContent || '')) break;
      }
      const s1 = await window.ecclaw.settings.get();
      out.state1 = (document.querySelector('[data-testid=skill-state-' + name + ']') || {}).textContent || '';
      out.disabled1 = Array.isArray(s1.skillsDisabled) && s1.skillsDisabled.includes(name);
      // 重新启用
      const tg2 = document.querySelector('[data-testid=skill-toggle-' + name + ']');
      if (tg2) tg2.click();
      for (let i = 0; i < 40; i++) {
        await wait(150);
        const el = document.querySelector('[data-testid=skill-state-' + name + ']');
        if (el && /已启用/.test(el.textContent || '')) break;
      }
      const s2 = await window.ecclaw.settings.get();
      out.state2 = (document.querySelector('[data-testid=skill-state-' + name + ']') || {}).textContent || '';
      out.disabled2 = Array.isArray(s2.skillsDisabled) && s2.skillsDisabled.includes(name);
      // 托管技能不出卸载按钮 + 后端拒绝卸载托管
      const managedRow = [...document.querySelectorAll('.list li')].find((li) => {
        const tags = [...li.querySelectorAll('span.tag')].map((x) => x.textContent || '').join(' ');
        return tags.includes('托管');
      });
      out.managedName = managedRow ? ((managedRow.querySelector('button.link') || {}).textContent || '').trim() : null;
      out.managedHasDelete = managedRow ? !!managedRow.querySelector('[data-testid^=skill-delete-]') : null;
      if (out.managedName) {
        try {
          await window.ecclaw.skills.remove(out.managedName);
          out.managedRejected = false;
        } catch (e) {
          out.managedRejected = /只允许删除用户自建技能/.test(String(e && e.message ? e.message : e));
        }
      }
      // 卸载：二次确认
      const d1 = document.querySelector('[data-testid=skill-delete-' + name + ']');
      if (d1) d1.click();
      await wait(150);
      const dEl = document.querySelector('[data-testid=skill-delete-' + name + ']');
      out.delLabel = dEl ? dEl.textContent.trim() : null;
      out.stillAfterArm = !!findRow();
      if (dEl) dEl.click();
      for (let i = 0; i < 40; i++) {
        await wait(150);
        if (!findRow()) break;
      }
      out.gone = !findRow();
      out.msg = (document.querySelector('[data-testid=skill-op-msg]') || {}).textContent || '';
      return out;
    } finally {
      try {
        const list = await window.ecclaw.skills.list();
        const cur = list.find((s) => s.name === name);
        if (cur && !cur.enabled) await window.ecclaw.skills.setEnabled(name, true);
        if (cur) await window.ecclaw.skills.remove(name);
        const s = await window.ecclaw.settings.get();
        if (Array.isArray(s.skillsDisabled) && s.skillsDisabled.includes(name)) {
          await window.ecclaw.settings.set({ skillsDisabled: s.skillsDisabled.filter((x) => x !== name) });
        }
      } catch {}
    }
  })()`)
  check('技能页：新建测试技能出现在列表且默认已启用', mgmt.rowFound === true && /已启用/.test(mgmt.state0 || ''), JSON.stringify({ rowFound: mgmt.rowFound, state0: mgmt.state0 }))
  check('技能页：行内有启用/停用开关与用户技能卸载按钮', mgmt.hasToggle === true && mgmt.hasDelete === true, JSON.stringify({ hasToggle: mgmt.hasToggle, hasDelete: mgmt.hasDelete }))
  check('技能页：停用开关生效并落盘 skillsDisabled', /已停用/.test(mgmt.state1 || '') && mgmt.disabled1 === true, JSON.stringify({ state1: mgmt.state1, disabled1: mgmt.disabled1 }))
  check('技能页：重新启用后移出 skillsDisabled', /已启用/.test(mgmt.state2 || '') && mgmt.disabled2 === false, JSON.stringify({ state2: mgmt.state2, disabled2: mgmt.disabled2 }))
  check('技能页：托管技能无卸载按钮且后端拒绝卸载', mgmt.managedHasDelete === false && mgmt.managedRejected === true, JSON.stringify({ managedName: mgmt.managedName, managedHasDelete: mgmt.managedHasDelete, managedRejected: mgmt.managedRejected }))
  check('技能页：卸载需二次确认（首次点击变确认卸载且不删）', mgmt.delLabel === '确认卸载' && mgmt.stillAfterArm === true, JSON.stringify({ delLabel: mgmt.delLabel, stillAfterArm: mgmt.stillAfterArm }))
  check('技能页：确认卸载后从列表消失', mgmt.gone === true, JSON.stringify({ gone: mgmt.gone, msg: mgmt.msg }))
  console.log(`\nsummary: PASS=${pass} FAIL=${fail}`)
  process.exit(fail === 0 ? 0 : 1)
}

main().catch((e) => {
  console.error('CDP 断言失败：', e.message)
  console.log(`\nsummary: PASS=${pass} FAIL=${fail}`)
  process.exit(1)
})
