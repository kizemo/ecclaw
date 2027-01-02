// 第八十一阶段 CDP 断言：CSV 预览路由补齐 + 设置页文件库三组接真数据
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
    ws.onerror = (e) => reject(new Error('ws error: ' + (e.message ?? 'unknown')))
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
    if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 600))
    return r.result?.result?.value
  }
  return { evaluate }
}

const openFiles = `(async () => {
  document.querySelector('[data-testid=act-files]').click();
  await new Promise((r) => setTimeout(r, 900));
  return true;
})()`

const openSettings = `(async () => {
  document.querySelector('[data-testid=act-settings]').click();
  await new Promise((r) => setTimeout(r, 800));
  return true;
})()`

/** 切到设置页的某个分类（左侧导航 testid = set-nav-<sectionKey>） */
const pickSection = `(async () => {
  const hit = document.querySelector('[data-testid=set-nav-files]');
  if (!hit) return false;
  hit.click();
  await new Promise((r) => setTimeout(r, 700));
  return true;
})()`

/** 改受控 select（容器 testid → 里面的 select；原生 setter + change 事件） */
const setSelect = (value) => `(async () => {
  const box = document.querySelector('[data-testid=set-ctl-previewBehavior]');
  const el = box ? box.querySelector('select') : null;
  if (!el) return false;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
  setter.call(el, ${JSON.stringify(value)});
  el.dispatchEvent(new Event('change', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 800));
  return el.value === ${JSON.stringify(value)};
})()`

/** 第一百一十一阶段：直接走 IPC 还原全局设置（不依赖设置页 UI 是否就绪） */
const forceAutoRenderOn = `(async () => {
  await window.ecclaw.settings.set({ previewAutoRender: true });
  const s = await window.ecclaw.settings.get();
  return s.previewAutoRender === true;
})()`

/** 第一百一十一阶段：轮询等设置页「文件库」分类与预览行为下拉就绪（跑批期固定 800ms 不够） */
const ensurePreviewSelect = `(async () => {
  for (let i = 0; i < 40; i++) {
    const box = document.querySelector('[data-testid=set-ctl-previewBehavior]');
    if (box && box.querySelector('select')) return true;
    const nav = document.querySelector('[data-testid=set-nav-files]');
    if (nav) nav.click();
    await new Promise((r) => setTimeout(r, 250));
  }
  return false;
})()`

async function main() {
  const target = await findTarget('index.html')
  const ws = await connect(target.webSocketDebuggerUrl)
  const c = client(ws)

  // 第一百一十一阶段：整段包 try/finally —— 本套件会切全局设置 previewAutoRender，
  // 中途断言失败/抛错都必须还原，否则会污染后续轮次（phase110 实证：phase4e/phase3w 假红）。
  try {

  /* ---------- 1. 文件库列表：CSV 拿到预览标签 ---------- */
  await c.evaluate(openFiles)
  const listInfo = await c.evaluate(`(() => {
    const btns = [...document.querySelectorAll('.list button.link')];
    const tagsOf = (b) => (b && b.parentElement)
      ? [...b.parentElement.querySelectorAll('span.tag')].map((t) => t.textContent)
      : [];
    const csv = btns.find((b) => /\\.csv$/i.test(b.textContent || ''));
    const pdf = btns.find((b) => /\\.pdf$/i.test(b.textContent || ''));
    return {
      totalRows: btns.length,
      csvTags: tagsOf(csv),
      pdfTags: tagsOf(pdf),
      csvName: csv ? csv.textContent : null
    };
  })()`)
  check('文件库列表有 CSV 条目', !!listInfo.csvName, listInfo.csvName || '')
  check('CSV 行带「CSV 预览」标签', listInfo.csvTags.includes('CSV 预览'), JSON.stringify(listInfo.csvTags))
  check('PDF 行仍带「PDF 预览」标签（未回归）', listInfo.pdfTags.includes('PDF 预览'), JSON.stringify(listInfo.pdfTags))

  /* ---------- 2. 点开 CSV → 走预览引擎 ---------- */
  const csvOpen = await c.evaluate(`(async () => {
    const btn = [...document.querySelectorAll('.list button.link')].find((b) => /\\.csv$/i.test(b.textContent || ''));
    if (!btn) return { error: 'no csv row' };
    btn.click();
    await new Promise((r) => setTimeout(r, 1800));
    const prev = document.querySelector('[data-testid=doc-preview]');
    const meta = document.querySelector('[data-testid=doc-preview-meta]');
    const text = document.querySelector('[data-testid=doc-preview-text]');
    return {
      previewBlockExists: !!prev,
      meta: meta ? meta.textContent : null,
      textHead: text ? (text.textContent || '').slice(0, 120) : null
    };
  })()`)
  check('点开 .csv 出现文档预览块', csvOpen.previewBlockExists === true, JSON.stringify(csvOpen.meta))
  check('CSV 预览元信息是「CSV · 表格预览」', /CSV · 表格预览/.test(csvOpen.meta || ''), csvOpen.meta || '')
  check('CSV 正文走结构化预览（[CSV] 头）', /^\[CSV\]/.test((csvOpen.textHead || '').trim()), (csvOpen.textHead || '').slice(0, 60))

  /* ---------- 3. PDF 仍正常预览（对照组，选体积够大的正常档，排除 37 B 的坏档） ---------- */
  const pickBigPdf = `(async () => {
    const btns = [...document.querySelectorAll('.list button.link')];
    const row = btns
      .filter((b) => /\\.pdf$/i.test(b.textContent || ''))
      .map((b) => b.parentElement)
      .find((li) => {
        const t = [...li.querySelectorAll('span.tag')].map((x) => x.textContent || '').join(' ');
        const m = /([\\d.]+)\\s*(B|KB|MB)/i.exec(t);
        if (!m) return false;
        const n = parseFloat(m[1]);
        const unit = m[2].toUpperCase();
        return unit === 'MB' ? n > 0.2 : unit === 'KB' ? n > 100 : n > 100000;
      });
    const btn = row ? row.querySelector('button.link') : null;
    if (!btn) return { error: 'no big pdf row' };
    btn.click();
    await new Promise((r) => setTimeout(r, 3200));
    const prev = document.querySelector('[data-testid=doc-preview]');
    const meta = document.querySelector('[data-testid=doc-preview-meta]');
    const img = document.querySelector('[data-testid=doc-preview-image]');
    return {
      clicked: btn.textContent,
      previewBlockExists: !!prev,
      meta: meta ? meta.textContent : null,
      hasBitmap: !!img
    };
  })()`
  const pdfOpen = await c.evaluate(pickBigPdf)
  check('PDF 仍走预览（对照不回归）', pdfOpen.previewBlockExists === true, pdfOpen.meta || '')
  check('PDF 默认自动渲染首页位图', pdfOpen.hasBitmap === true, pdfOpen.clicked || '')

  /* ---------- 4. 设置页 → 文件库分类 ---------- */
  await c.evaluate(openSettings)
  const picked = await c.evaluate(pickSection)
  check('能切到「文件库」分类', picked === true)

  const libUi = await c.evaluate(`(() => {
    const dir = document.querySelector('[data-testid=set-lib-filesdir]');
    const sum = document.querySelector('[data-testid=set-lib-summary]');
    const types = document.querySelector('[data-testid=set-file-types]');
    const other = document.querySelector('[data-testid=set-filetype-other]');
    const ctl = document.querySelector('[data-testid=set-ctl-previewBehavior]');
    const sel = ctl ? ctl.querySelector('select') : null;
    const placeholders = document.querySelectorAll('[data-testid^=set-placeholder-]').length;
    const item = (id) => {
      const el = document.querySelector('[data-testid=' + id + ']');
      return el ? el.textContent.trim() : null;
    };
    return {
      dirText: dir ? dir.textContent : null,
      sumText: sum ? sum.textContent : null,
      typesText: types ? types.textContent : null,
      otherText: other ? other.textContent : null,
      selValue: sel ? sel.value : null,
      selOptions: sel ? [...sel.options].map((o) => o.value) : [],
      placeholdersInCategory: placeholders,
      pdf: item('set-filetype-pdf'), docx: item('set-filetype-docx'),
      xlsx: item('set-filetype-xlsx'), pptx: item('set-filetype-pptx'), csv: item('set-filetype-csv')
    };
  })()`)
  check('库目录显示真实路径', /file-library[\\\\/]files/.test(libUi.dirText || ''), libUi.dirText || '')
  check('库目录显示文件数与体积', /\d+ 个文件/.test(libUi.sumText || ''), libUi.sumText || '')
  check('文件类型列出 PDF', /PDF · \d+ 个/.test(libUi.pdf || ''), libUi.pdf || '')
  check('文件类型列出 DOCX', /DOCX · \d+ 个/.test(libUi.docx || ''), libUi.docx || '')
  check('文件类型列出 PPTX', /PPTX · \d+ 个/.test(libUi.pptx || ''), libUi.pptx || '')
  check('文件类型列出 XLSX', /XLSX · \d+ 个/.test(libUi.xlsx || ''), libUi.xlsx || '')
  check('文件类型列出 CSV 且计数 ≥ 1', /CSV · [1-9]\d* 个/.test(libUi.csv || ''), libUi.csv || '')
  check('非预览格式单列', /其他格式 · \d+ 个/.test(libUi.otherText || ''), libUi.otherText || '')
  check('预览行为有真开关（on / off）', JSON.stringify(libUi.selOptions) === '["on","off"]', JSON.stringify(libUi.selOptions))
  check('预览行为缺省为开', libUi.selValue === 'on', String(libUi.selValue))
  check('文件库分类占位归零', libUi.placeholdersInCategory === 0, `placeholders=${libUi.placeholdersInCategory}`)

  /* ---------- 5. 关掉自动渲染 → PDF 不再自动渲染首页位图 ---------- */
  const offApplied = await c.evaluate(setSelect('off'))
  const persistedOff = await c.evaluate(`(async () => {
    const s = await window.ecclaw.settings.get();
    return { value: s.previewAutoRender, type: typeof s.previewAutoRender };
  })()`)
  check('开关可切到 off', offApplied === true)
  check('off 已落盘（settings 顶层扁平键）', persistedOff.value === false, JSON.stringify(persistedOff))

  const pdfNoBitmap = await c.evaluate(`(async () => {
    document.querySelector('[data-testid=act-files]').click();
    await new Promise((r) => setTimeout(r, 900));
    const btns = [...document.querySelectorAll('.list button.link')];
    const row = btns
      .filter((b) => /\\.pdf$/i.test(b.textContent || ''))
      .map((b) => b.parentElement)
      .find((li) => {
        const t = [...li.querySelectorAll('span.tag')].map((x) => x.textContent || '').join(' ');
        const m = /([\\d.]+)\\s*(B|KB|MB)/i.exec(t);
        if (!m) return false;
        const n = parseFloat(m[1]);
        const unit = m[2].toUpperCase();
        return unit === 'MB' ? n > 0.2 : unit === 'KB' ? n > 100 : n > 100000;
      });
    const btn = row ? row.querySelector('button.link') : null;
    if (!btn) return { error: 'no big pdf row' };
    btn.click();
    await new Promise((r) => setTimeout(r, 3200));
    return {
      clicked: btn.textContent,
      previewBlockExists: !!document.querySelector('[data-testid=doc-preview]'),
      hasBitmap: !!document.querySelector('[data-testid=doc-preview-image]')
    };
  })()`)
  check('关掉后 PDF 仍有预览文本', pdfNoBitmap.previewBlockExists === true, JSON.stringify(pdfNoBitmap))
  check('关掉后 PDF 不再自动渲染首页位图', pdfNoBitmap.hasBitmap === false, `hasBitmap=${pdfNoBitmap.hasBitmap}`)

  /* ---------- 6. 打开回来（并恢复缺省） ---------- */
  await c.evaluate(openSettings)
  const sectionReady = await c.evaluate(ensurePreviewSelect)
  check('设置页文件库分类就绪（轮询）', sectionReady === true)
  const onApplied = await c.evaluate(setSelect('on'))
  check('开关可切回 on（UI 操作生效）', onApplied === true)
  const persistedOn = await c.evaluate(`(async () => {
    const s = await window.ecclaw.settings.get();
    return s.previewAutoRender;
  })()`)
  check('开关可切回 on 且已落盘', persistedOn === true, String(persistedOn))

  await c.evaluate(openFiles)
  const pdfBitmapBack = await c.evaluate(pickBigPdf)
  check('打开后 PDF 自动渲染首页位图（恢复旧行为）', pdfBitmapBack.hasBitmap === true, pdfBitmapBack.clicked || '')

  /* ---------- 7. 文件库右键菜单（第一百四十四阶段）：重命名 / 复制副本 / 在文件夹中显示 / 删除 ---------- */
  const renameBase = 'phase81-ren-' + Date.now()
  const ctxMenu = await c.evaluate(`(async () => {
    const li = [...document.querySelectorAll('.list li')].find((x) => {
      const b = x.querySelector('button.link');
      return b && /[.][a-z0-9]+$/i.test((b.textContent || '').trim());
    });
    if (!li) return { error: 'no file row' };
    const name = li.querySelector('button.link').textContent.trim();
    li.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 40, clientY: 40 }));
    await new Promise((r) => setTimeout(r, 150));
    const menu = document.querySelector('[data-testid=file-ctx-menu]');
    const items = menu ? [...menu.querySelectorAll('[role=menuitem]')].map((b) => (b.textContent || '').trim()) : [];
    const backdrop = document.querySelector('[data-testid=file-ctx-backdrop]');
    if (backdrop) backdrop.click();
    await new Promise((r) => setTimeout(r, 100));
    const closedByBackdrop = !document.querySelector('[data-testid=file-ctx-menu]');
    const more = document.querySelector('[data-testid^=file-more-]');
    if (more) more.click();
    await new Promise((r) => setTimeout(r, 120));
    const openedByMore = !!document.querySelector('[data-testid=file-ctx-menu]');
    const bd2 = document.querySelector('[data-testid=file-ctx-backdrop]');
    if (bd2) bd2.click();
    return { name, menuOpen: !!menu, items, closedByBackdrop, openedByMore };
  })()`)
  check('右键文件行弹出菜单', ctxMenu.menuOpen === true, JSON.stringify(ctxMenu))
  check(
    '菜单含重命名/复制副本/在文件夹中显示/删除',
    ['重命名', '复制副本', '在文件夹中显示', '删除（移入回收站）'].every((t) => (ctxMenu.items || []).some((i) => i.includes(t))),
    JSON.stringify(ctxMenu.items)
  )
  check('点遮罩关闭菜单', ctxMenu.closedByBackdrop === true)
  check('行内「⋯」按钮也能打开菜单', ctxMenu.openedByMore === true)

  const dup = await c.evaluate(`(async () => {
    const li = [...document.querySelectorAll('.list li')].find((x) => {
      const b = x.querySelector('button.link');
      return b && /[.][a-z0-9]+$/i.test((b.textContent || '').trim()) && !/-副本/.test(b.textContent || '');
    });
    if (!li) return { error: 'no file row' };
    const name = li.querySelector('button.link').textContent.trim();
    li.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 40, clientY: 40 }));
    await new Promise((r) => setTimeout(r, 150));
    const btn = document.querySelector('[data-testid=file-ctx-duplicate]');
    if (!btn) return { error: 'no duplicate item', name };
    btn.click();
    const base = name.replace(/[.][a-z0-9]+$/i, '');
    let copyName = null;
    for (let i = 0; i < 40; i++) {
      await new Promise((r) => setTimeout(r, 150));
      const names = [...document.querySelectorAll('.list li button.link')].map((b) => (b.textContent || '').trim());
      copyName = names.find((n) => n !== name && n.startsWith(base + '-副本')) || null;
      if (copyName) break;
    }
    const msgEl = document.querySelector('[data-testid=file-op-msg]');
    return { name, base, copyName, msg: msgEl ? msgEl.textContent : null };
  })()`)
  check('复制副本生成 base-副本.ext', !!dup.copyName, JSON.stringify(dup))

  const ren = await c.evaluate(`(async () => {
    const copyName = ${JSON.stringify(dup.copyName)};
    const row = [...document.querySelectorAll('.list li')].find((li) => {
      const b = li.querySelector('button.link');
      return b && (b.textContent || '').trim() === copyName;
    });
    if (!row) return { error: 'no copy row' };
    row.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 40, clientY: 40 }));
    await new Promise((r) => setTimeout(r, 150));
    document.querySelector('[data-testid=file-ctx-rename]').click();
    await new Promise((r) => setTimeout(r, 120));
    const input = document.querySelector('[data-testid=file-rename-input]');
    if (!input) return { error: 'no rename input' };
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, ${JSON.stringify(renameBase)});
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 80));
    document.querySelector('[data-testid=file-rename-save]').click();
    let newName = null;
    for (let i = 0; i < 40; i++) {
      await new Promise((r) => setTimeout(r, 150));
      const names = [...document.querySelectorAll('.list li button.link')].map((b) => (b.textContent || '').trim());
      newName = names.find((n) => n.startsWith(${JSON.stringify(renameBase)} + '.') || n === ${JSON.stringify(renameBase)}) || null;
      if (newName) break;
    }
    const names = [...document.querySelectorAll('.list li button.link')].map((b) => (b.textContent || '').trim());
    const msgEl = document.querySelector('[data-testid=file-op-msg]');
    return { newName, oldGone: !names.includes(copyName), msg: msgEl ? msgEl.textContent : null };
  })()`)
  check('重命名副本为新基名且保留扩展名', !!ren.newName && ren.oldGone === true, JSON.stringify(ren))

  const conflict = await c.evaluate(`(async () => {
    const target = ${JSON.stringify(ren.newName)};
    const origBase = ${JSON.stringify(dup.base)};
    const row = [...document.querySelectorAll('.list li')].find((li) => {
      const b = li.querySelector('button.link');
      return b && (b.textContent || '').trim() === target;
    });
    if (!row) return { error: 'no renamed row' };
    row.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 40, clientY: 40 }));
    await new Promise((r) => setTimeout(r, 150));
    document.querySelector('[data-testid=file-ctx-rename]').click();
    await new Promise((r) => setTimeout(r, 120));
    const input = document.querySelector('[data-testid=file-rename-input]');
    if (!input) return { error: 'no rename input' };
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, origBase);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 80));
    document.querySelector('[data-testid=file-rename-save]').click();
    let err = null;
    for (let i = 0; i < 40; i++) {
      await new Promise((r) => setTimeout(r, 150));
      const el = document.querySelector('[data-testid=file-op-error]');
      if (el) { err = el.textContent; break; }
    }
    const cancel = document.querySelector('[data-testid=file-rename-cancel]');
    if (cancel) cancel.click();
    await new Promise((r) => setTimeout(r, 100));
    const names = [...document.querySelectorAll('.list li button.link')].map((b) => (b.textContent || '').trim());
    return { err, stillExists: names.includes(target) };
  })()`)
  check('重命名撞名被拒（同名文件已存在）且文件仍在', /同名文件已存在/.test(conflict.err || '') && conflict.stillExists === true, JSON.stringify(conflict))

  const del = await c.evaluate(`(async () => {
    const target = ${JSON.stringify(ren.newName)};
    const findRow = () => [...document.querySelectorAll('.list li')].find((li) => {
      const b = li.querySelector('button.link');
      return b && (b.textContent || '').trim() === target;
    });
    const row = findRow();
    if (!row) return { error: 'no renamed row' };
    row.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 40, clientY: 40 }));
    await new Promise((r) => setTimeout(r, 150));
    const btn = document.querySelector('[data-testid=file-ctx-delete]');
    if (!btn) return { error: 'no delete item' };
    btn.click();
    await new Promise((r) => setTimeout(r, 150));
    const btn2 = document.querySelector('[data-testid=file-ctx-delete]');
    const label1 = btn2 ? (btn2.textContent || '').trim() : null;
    const stillThereAfterFirst = !!findRow();
    if (btn2) btn2.click();
    let gone = false;
    for (let i = 0; i < 40; i++) {
      await new Promise((r) => setTimeout(r, 150));
      gone = !findRow();
      if (gone) break;
    }
    const msgEl = document.querySelector('[data-testid=file-op-msg]');
    return { label1, stillThereAfterFirst, gone, msg: msgEl ? msgEl.textContent : null };
  })()`)
  check('删除需二次确认（首次点击变确认文案且不删）', /确认删除/.test(del.label1 || '') && del.stillThereAfterFirst === true, JSON.stringify(del))
  check('确认删除后副本从列表消失（移入回收站）', del.gone === true, JSON.stringify(del))

  } finally {
    // 第一百一十一阶段：无条件还原全局设置（不依赖上面的 UI 流程是否成功）
    try {
      const restored = await c.evaluate(forceAutoRenderOn)
      if (restored !== true) fail++
      console.log(`[*] RESTORE previewAutoRender=true · ${restored === true}`)
    } catch (e) {
      fail++
      console.log(`[*] RESTORE FAILED · ${e && e.message ? e.message : e}`)
    }
    try { ws.close() } catch {}
  }

  console.log(`\n=== phase81 e2e: ${pass} PASS / ${fail} FAIL ===`)
  process.exit(fail ? 1 : 0)
}

main().catch((err) => {
  console.error('E2E ERROR:', err && err.message ? err.message : err)
  console.log(`\n=== phase81 e2e: ${pass} PASS / ${fail} FAIL ===`)
  process.exit(1)
})
