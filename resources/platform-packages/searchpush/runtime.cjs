'use strict'
/**
 * 千牛搜推平台包 runtime（E7）。
 *
 * 红线：
 * - 不发起任何外部网络请求（纯页面状态读写）；
 * - 写操作双防线：本 runtime 校验 ticketId + 主机白名单，主进程写护栏门再做一次票据消费与审批事件；
 * - 真实千牛域只做只读能力或带票据写能力；夹具通道要求 payload.fixture===true 且主机为 127.0.0.1/localhost。
 */
const manifest = require('./manifest.json')

const MAX_IMAGE_BYTES = 26214400
const DAY_MS = 86400000
const DEFAULT_AGE_DAYS = 90

const SEL = {
  tile: '[class*="MaterialCell_materialCell"]',
  copyId: '[class*="CopyId_value"]',
  tileTitle: '[class*="MaterialCell_title"]',
  tagList: '[class*="ContentTagList_tagList"]',
  tag: '[class*="ContentTag"]',
  deleteCtrl: '[data-searchpush-delete]',
  dialog: '[role="dialog"], [aria-modal="true"], [class*="Dialog"], [class*="dialog"], [class*="Modal"], [class*="modal"]',
  productRow: '[class*="ProductCell_container"]',
  productTitle: '[class*="ProductCell_title"]',
  titleInput: 'input[placeholder*="上限为20"], input[placeholder*="中文字符"]',
  richText: '[class*="richText-container"]',
  submitBtn: '[data-searchpush-submit]'
}

function payloadOf(ctx) {
  let p = ctx && ctx.payload
  if (typeof p === 'string') {
    try { p = JSON.parse(p) } catch { p = {} }
  }
  return p && typeof p === 'object' ? p : {}
}

function hostOf(url) {
  try { return new URL(String(url || '')).hostname.toLowerCase() } catch { return '' }
}

function hostAllowed(url, payload) {
  const h = hostOf(url)
  if (!h) return false
  if (h === 'myseller.taobao.com' || h.endsWith('.myseller.taobao.com') || h === 'market.m.taobao.com') return true
  const p = payload && typeof payload === 'object' ? payload : {}
  const fixture = p.fixture === true || p.fixture === 'true' || p.fixture === 1 || p.fixture === '1'
  if (fixture && (h === '127.0.0.1' || h === 'localhost')) return true
  return false
}

function ticketOk(payload) {
  const id = payload && payload.ticketId
  return typeof id === 'string' && id.trim().length >= 8
}

function ageDaysOf(payload) {
  const raw = Number(payload && payload.ageDays)
  if (!Number.isFinite(raw)) return DEFAULT_AGE_DAYS
  return Math.min(365, Math.max(1, Math.floor(raw)))
}

/** 逐条标签文本单独判定（禁止拼串）——与 contracts.cjs QSP.PRUNE.label 同口径 */
function labelOf(text) {
  const t = String(text == null ? '' : text).replace(/\s+/g, '').trim()
  if (!t) return ''
  if (/^非精选$/.test(t)) return 'no'
  if (/精选$/.test(t)) return 'yes'
  return ''
}

function supportOf(text) {
  const t = String(text == null ? '' : text).replace(/\s+/g, '').trim()
  if (!t) return ''
  if (/^已完成流量扶持$/.test(t)) return 'ended'
  if (/流量加权中/.test(t)) return 'boosting'
  if (/流量扶持中|流量加权/.test(t)) return 'on'
  return ''
}

function truthyFlag(v) {
  return v === true || v === 1 || v === '1' || v === 'true'
}

async function evalInPage(ctx, body, payload, timeoutMs) {
  if (!ctx || typeof ctx.eval !== 'function') throw new Error('SP_PAGE_UNAVAILABLE: 当前上下文不支持页面求值')
  const pjson = JSON.stringify(JSON.stringify(payload == null ? {} : payload))
  const source = `(function(){var P=JSON.parse(${pjson});${body}})()`
  const v = await ctx.eval(source, { timeoutMs: timeoutMs || 15000 })
  return v === undefined ? null : v
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, Number(ms) || 0)))
}

/* ---------------- 页面求值体 ---------------- */

const SCAN_BODY = `
  var norm = function (s) { return String(s == null ? '' : s).replace(/\\s+/g, ' ').trim(); };
  var tiles = Array.prototype.slice.call(document.querySelectorAll(${JSON.stringify(SEL.tile)}));
  var list = [];
  for (var i = 0; i < tiles.length; i++) {
    var t = tiles[i];
    var cidEl = t.querySelector(${JSON.stringify(SEL.copyId)});
    var cid = cidEl ? norm(cidEl.textContent) : '';
    if (!cid && t.getAttribute('data-cid')) cid = norm(t.getAttribute('data-cid'));
    var titleEl = t.querySelector(${JSON.stringify(SEL.tileTitle)});
    var title = titleEl ? norm(titleEl.textContent) : '';
    if (!title && t.getAttribute('data-searchpush-title')) title = norm(t.getAttribute('data-searchpush-title'));
    var pubRaw = t.getAttribute('data-published-at');
    var pubEl = t.querySelector('[data-published-at]');
    if (!pubRaw && pubEl) pubRaw = pubEl.getAttribute('data-published-at');
    var publishedAt = null;
    if (pubRaw != null && /^[0-9]+$/.test(String(pubRaw).trim())) {
      var n = Number(String(pubRaw).trim());
      if (n > 0) publishedAt = n;
    }
    var tagEls = Array.prototype.slice.call(t.querySelectorAll(${JSON.stringify(SEL.tagList)} + ' [class*="ContentTag"]'));
    if (tagEls.length === 0) {
      tagEls = Array.prototype.slice.call(t.querySelectorAll(${JSON.stringify(SEL.tagList)} + ' span, ' + ${JSON.stringify(SEL.tagList)} + ' div'));
    }
    var texts = [];
    var seen = {};
    for (var j = 0; j < tagEls.length; j++) {
      var tx = norm(tagEls[j].textContent);
      if (tx && !seen[tx]) { seen[tx] = 1; texts.push(tx); }
    }
    list.push({ cid: cid, title: title, publishedAt: publishedAt, texts: texts });
  }
  return { url: location.href, count: tiles.length, list: list };
`

const READBACK_BODY = `
  var norm = function (s) { return String(s == null ? '' : s).replace(/\\s+/g, ' ').trim(); };
  var targets = Array.isArray(P.cids) ? P.cids.map(function (x) { return norm(x); }).filter(Boolean) : [];
  if (P.cid) targets.push(norm(P.cid));
  targets = targets.filter(function (x, i) { return x && targets.indexOf(x) === i; });
  var tiles = Array.prototype.slice.call(document.querySelectorAll(${JSON.stringify(SEL.tile)}));
  var present = [];
  for (var i = 0; i < tiles.length; i++) {
    var c = tiles[i].querySelector(${JSON.stringify(SEL.copyId)});
    var cid = c ? norm(c.textContent) : norm(tiles[i].getAttribute('data-cid'));
    if (cid && present.indexOf(cid) < 0) present.push(cid);
  }
  var found = targets.filter(function (c) { return present.indexOf(c) >= 0; });
  var missing = targets.filter(function (c) { return present.indexOf(c) < 0; });
  return { url: location.href, scanned: tiles.length, present: present, targets: targets, found: found, missing: missing };
`

const REMOVE_CLICK_BODY = `
  var norm = function (s) { return String(s == null ? '' : s).replace(/\\s+/g, ' ').trim(); };
  var cid = norm(P.cid);
  var tiles = Array.prototype.slice.call(document.querySelectorAll(${JSON.stringify(SEL.tile)}));
  var tile = null;
  for (var i = 0; i < tiles.length; i++) {
    var c = tiles[i].querySelector(${JSON.stringify(SEL.copyId)});
    var cc = c ? norm(c.textContent) : norm(tiles[i].getAttribute('data-cid'));
    if (cc === cid) { tile = tiles[i]; break; }
  }
  if (!tile) return { found: false, clicked: false, url: location.href };
  var btn = tile.querySelector(${JSON.stringify(SEL.deleteCtrl)});
  if (!btn) {
    var all = Array.prototype.slice.call(tile.querySelectorAll('button, a, [role="button"]'));
    for (var k = 0; k < all.length; k++) {
      if (/删除/.test(norm(all[k].textContent))) { btn = all[k]; break; }
    }
  }
  if (!btn) return { found: true, clicked: false, url: location.href };
  btn.click();
  return { found: true, clicked: true, url: location.href };
`

const CONFIRM_BODY = `
  var norm = function (s) { return String(s == null ? '' : s).replace(/\\s+/g, ' ').trim(); };
  var dialogs = Array.prototype.slice.call(document.querySelectorAll(${JSON.stringify(SEL.dialog)}));
  if (dialogs.length === 0) return { dialog: false, confirmed: false };
  for (var i = 0; i < dialogs.length; i++) {
    var btns = Array.prototype.slice.call(dialogs[i].querySelectorAll('button, [role="button"], a'));
    for (var j = 0; j < btns.length; j++) {
      var tx = norm(btns[j].textContent);
      if (/^(确认|确定|删除|确认删除|确定删除)$/.test(tx)) {
        btns[j].click();
        return { dialog: true, confirmed: true };
      }
    }
  }
  return { dialog: true, confirmed: false };
`

const PUBLISH_PREPARE_BODY = `
  var norm = function (s) { return String(s == null ? '' : s).replace(/\\s+/g, ' ').trim(); };
  var titleEl = document.querySelector(${JSON.stringify(SEL.titleInput)});
  var richEl = document.querySelector(${JSON.stringify(SEL.richText)});
  var fileInputs = document.querySelectorAll('input[type="file"]').length;
  var btns = Array.prototype.slice.call(document.querySelectorAll('button, [role="button"], a'));
  var submit = document.querySelector(${JSON.stringify(SEL.submitBtn)});
  if (!submit) {
    for (var i = 0; i < btns.length; i++) {
      if (/^(确认|发布|确认发布)$/.test(norm(btns[i].textContent))) { submit = btns[i]; break; }
    }
  }
  var postEl = document.querySelector('[data-post-id]');
  return {
    url: location.href,
    hasTitle: !!titleEl,
    titleValue: titleEl ? norm(titleEl.value || titleEl.textContent) : '',
    hasRichText: !!richEl,
    richTextLength: richEl ? norm(richEl.textContent).length : 0,
    fileInputs: fileInputs,
    hasSubmit: !!submit,
    postId: postEl ? norm(postEl.getAttribute('data-post-id')) : ''
  };
`

const PUBLISH_SUBMIT_BODY = `
  var norm = function (s) { return String(s == null ? '' : s).replace(/\\s+/g, ' ').trim(); };
  var titleEl = document.querySelector(${JSON.stringify(SEL.titleInput)});
  var richEl = document.querySelector(${JSON.stringify(SEL.richText)});
  var submit = document.querySelector(${JSON.stringify(SEL.submitBtn)});
  if (!submit) {
    var btns = Array.prototype.slice.call(document.querySelectorAll('button, [role="button"], a'));
    for (var i = 0; i < btns.length; i++) {
      if (/^(确认|发布|确认发布)$/.test(norm(btns[i].textContent))) { submit = btns[i]; break; }
    }
  }
  var ready = !!(titleEl && richEl && submit);
  if (!ready) return { ready: false, clicked: false };
  submit.click();
  return { ready: true, clicked: true };
`

const PUBLISH_POSTID_BODY = `
  var norm = function (s) { return String(s == null ? '' : s).replace(/\\s+/g, ' ').trim(); };
  var el = document.querySelector('[data-post-id]');
  var postId = el ? norm(el.getAttribute('data-post-id')) : '';
  if (!postId) {
    var btn = document.querySelector(${JSON.stringify(SEL.submitBtn)});
    if (btn) postId = norm(btn.getAttribute('data-post-id'));
  }
  var all = Array.prototype.slice.call(document.querySelectorAll('[data-post-id]'));
  var postIds = [];
  for (var i = 0; i < all.length; i++) {
    var v = norm(all[i].getAttribute('data-post-id'));
    if (v && postIds.indexOf(v) < 0) postIds.push(v);
  }
  return { url: location.href, postId: postId, postIds: postIds };
`

const PUBLISH_READBACK_BODY = `
  var norm = function (s) { return String(s == null ? '' : s).replace(/\\s+/g, ' ').trim(); };
  var wantPost = norm(P.postId);
  var wantCid = norm(P.cid);
  var postIds = [];
  var els = Array.prototype.slice.call(document.querySelectorAll('[data-post-id]'));
  for (var i = 0; i < els.length; i++) {
    var v = norm(els[i].getAttribute('data-post-id'));
    if (v && postIds.indexOf(v) < 0) postIds.push(v);
  }
  var tiles = Array.prototype.slice.call(document.querySelectorAll(${JSON.stringify(SEL.tile)}));
  var present = [];
  for (var j = 0; j < tiles.length; j++) {
    var c = tiles[j].querySelector(${JSON.stringify(SEL.copyId)});
    var cid = c ? norm(c.textContent) : norm(tiles[j].getAttribute('data-cid'));
    if (cid && present.indexOf(cid) < 0) present.push(cid);
    var pid = norm(tiles[j].getAttribute('data-post-id'));
    if (pid && postIds.indexOf(pid) < 0) postIds.push(pid);
  }
  var found = false;
  if (wantPost) found = postIds.indexOf(wantPost) >= 0;
  else if (wantCid) found = present.indexOf(wantCid) >= 0;
  else found = postIds.length > 0 || present.length > 0;
  return { url: location.href, found: found, postId: wantPost || postIds[0] || '', postIds: postIds, present: present };
`

const PRODUCT_LIST_BODY = `
  var norm = function (s) { return String(s == null ? '' : s).replace(/\\s+/g, ' ').trim(); };
  var cells = Array.prototype.slice.call(document.querySelectorAll(${JSON.stringify(SEL.productRow)}));
  var list = [];
  var seen = {};
  for (var i = 0; i < cells.length; i++) {
    var cell = cells[i];
    var row = cell.closest('tr') || cell;
    var idEl = row.querySelector(${JSON.stringify(SEL.copyId)}) || cell.querySelector(${JSON.stringify(SEL.copyId)});
    var itemId = idEl ? norm(idEl.textContent) : norm(row.getAttribute('data-item-id'));
    if (!itemId) continue;
    if (seen[itemId]) continue;
    seen[itemId] = 1;
    var titleEl = row.querySelector(${JSON.stringify(SEL.productTitle)}) || row.querySelector('[data-title]');
    var title = titleEl ? norm(titleEl.textContent) : '';
    if (!title && titleEl) title = norm(titleEl.getAttribute('data-title'));
    if (!title && row.getAttribute('data-title')) title = norm(row.getAttribute('data-title'));
    list.push({ itemId: itemId, title: title });
  }
  return { url: location.href, count: list.length, list: list };
`

/* ---------------- 能力实现 ---------------- */

async function materialScan(ctx) {
  const P = payloadOf(ctx)
  const ageDays = ageDaysOf(P)
  const now = Date.now()
  let raw = null
  try {
    raw = await evalInPage(ctx, SCAN_BODY, P)
  } catch (err) {
    return { ok: false, code: 'SP_SCAN_FAILED', message: String((err && err.message) || err), url: String((ctx && ctx.url) || '') }
  }
  const tiles = raw && Array.isArray(raw.list) ? raw.list : []
  let featured = 0
  let nonFeatured = 0
  let unsure = 0
  let unread = 0
  let aged = 0
  let labelCount = 0
  const list = []
  for (let i = 0; i < tiles.length; i++) {
    const t = tiles[i] || {}
    const texts = Array.isArray(t.texts) ? t.texts : []
    let label = ''
    let support = ''
    for (let j = 0; j < texts.length; j++) {
      const l = labelOf(texts[j])
      if (!label && l) label = l
      const s = supportOf(texts[j])
      if (!support && s) support = s
    }
    if (label) labelCount++
    if (label === 'yes') featured++
    else if (label === 'no') nonFeatured++
    else unsure++

    const publishedAt = typeof t.publishedAt === 'number' && t.publishedAt > 0 && Math.floor(t.publishedAt) === t.publishedAt ? t.publishedAt : null
    let age = null
    let eligible = false
    let reason = ''
    let unreadItem = false
    if (publishedAt === null) {
      unread++
      unreadItem = true
    } else {
      age = Math.floor((now - publishedAt) / DAY_MS)
      if (age < 0) {
        unread++
        unreadItem = true
      } else {
        const reasons = []
        if (label === 'no') reasons.push('非精选')
        if (support === 'ended') reasons.push('已完成流量扶持')
        if (age >= ageDays) aged++
        if (reasons.length > 0 && age >= ageDays) {
          eligible = true
          reason = reasons.join('+')
        }
      }
    }
    list.push({
      cid: String(t.cid || ''),
      title: String(t.title || ''),
      publishedAt,
      texts,
      label,
      support,
      ageDays: age,
      unread: unreadItem,
      eligible,
      reason
    })
  }
  const verifyBlocked = truthyFlag(P.verifyBlocked)
  const allLabelsEmpty = tiles.length > 0 && labelCount === 0
  const blocked = verifyBlocked || allLabelsEmpty
  const toDelete = blocked ? 0 : list.filter((x) => x.eligible).length
  return {
    ok: true,
    capability: 'searchpush.material.scan',
    url: raw && raw.url ? raw.url : String((ctx && ctx.url) || ''),
    count: tiles.length,
    total: tiles.length,
    unread,
    list: blocked ? [] : list,
    counts: { featured, nonFeatured, unsure, aged, toDelete },
    blocked,
    verifyBlocked,
    allLabelsEmpty,
    ageDays,
    at: now
  }
}

async function materialReadback(ctx) {
  const P = payloadOf(ctx)
  let raw = null
  try {
    raw = await evalInPage(ctx, READBACK_BODY, P)
  } catch (err) {
    return { ok: false, code: 'SP_READBACK_FAILED', message: String((err && err.message) || err), url: String((ctx && ctx.url) || '') }
  }
  const found = raw && Array.isArray(raw.found) ? raw.found : []
  const missing = raw && Array.isArray(raw.missing) ? raw.missing : []
  const targets = raw && Array.isArray(raw.targets) ? raw.targets : []
  return {
    ok: true,
    capability: 'searchpush.material.readback',
    url: raw && raw.url ? raw.url : String((ctx && ctx.url) || ''),
    cid: targets[0] || '',
    targets,
    scanned: raw && typeof raw.scanned === 'number' ? raw.scanned : 0,
    present: raw && Array.isArray(raw.present) ? raw.present : [],
    found,
    missing,
    stillThere: targets.length > 0 ? found.length > 0 : false
  }
}

async function materialRemove(ctx) {
  const P = payloadOf(ctx)
  const url = String((ctx && ctx.url) || '')
  if (!ticketOk(P)) return { ok: false, code: 'SP_TICKET_REQUIRED', message: '删除素材必须携带有效票据（ticketId）', url }
  if (!hostAllowed(url, P)) return { ok: false, code: 'SP_HOST_REJECTED', message: '当前站点不在搜推写操作白名单内', url }
  const cid = String(P.cid || '').trim()
  if (!cid) return { ok: false, code: 'SP_CID_NOT_FOUND', message: '缺少素材编号 cid', url }
  let click = null
  try {
    click = await evalInPage(ctx, REMOVE_CLICK_BODY, { cid })
  } catch (err) {
    return { ok: false, code: 'SP_REMOVE_FAILED', message: String((err && err.message) || err), url }
  }
  if (!click || !click.found) return { ok: false, code: 'SP_CID_NOT_FOUND', message: `页面上未找到素材 ${cid}`, cid, url }
  if (!click.clicked) return { ok: false, code: 'SP_DELETE_CONTROL_NOT_FOUND', message: `素材 ${cid} 未找到删除控件`, cid, url }
  await sleep(200)
  let confirm = null
  try {
    confirm = await evalInPage(ctx, CONFIRM_BODY, {})
  } catch {
    confirm = { dialog: false, confirmed: false }
  }
  if (confirm && confirm.dialog && !confirm.confirmed) {
    return { ok: false, code: 'SP_DELETE_CONFIRM_NOT_FOUND', message: '出现确认框但未找到确认按钮（拒绝无确认删除）', cid, url }
  }
  await sleep(150)
  let back = null
  try {
    back = await evalInPage(ctx, READBACK_BODY, { cid })
  } catch {
    back = null
  }
  const present = back && Array.isArray(back.present) ? back.present : []
  const stillThere = present.indexOf(cid) >= 0
  return {
    ok: true,
    capability: 'searchpush.material.remove',
    url: back && back.url ? back.url : url,
    cid,
    removed: !stillThere,
    stillThere,
    dialogConfirmed: !!(confirm && confirm.confirmed),
    scanned: back && typeof back.scanned === 'number' ? back.scanned : 0
  }
}

async function publishPrepare(ctx) {
  const P = payloadOf(ctx)
  const url = String((ctx && ctx.url) || '')
  const allowed = hostAllowed(url, P)
  let raw = null
  try {
    raw = await evalInPage(ctx, PUBLISH_PREPARE_BODY, P)
  } catch (err) {
    return { ok: false, code: 'SP_PREPARE_FAILED', message: String((err && err.message) || err), url, hostAllowed: allowed }
  }
  const hasTitle = !!(raw && raw.hasTitle)
  const hasRichText = !!(raw && raw.hasRichText)
  const hasSubmit = !!(raw && raw.hasSubmit)
  const ready = allowed && hasTitle && hasRichText && hasSubmit
  return {
    ok: true,
    capability: 'searchpush.publish.prepare',
    url: raw && raw.url ? raw.url : url,
    hasTitle,
    titleValue: raw && raw.titleValue ? raw.titleValue : '',
    hasRichText,
    richTextLength: raw && typeof raw.richTextLength === 'number' ? raw.richTextLength : 0,
    fileInputs: raw && typeof raw.fileInputs === 'number' ? raw.fileInputs : 0,
    hasSubmit,
    hostAllowed: allowed,
    maxImageBytes: MAX_IMAGE_BYTES,
    ready,
    postId: raw && raw.postId ? raw.postId : '',
    note: allowed ? '' : '当前页面不在千牛搜推白名单内（夹具页需 fixture:true）'
  }
}

async function publishSubmitInternal(ctx, capability, extra) {
  const P = payloadOf(ctx)
  const url = String((ctx && ctx.url) || '')
  if (!ticketOk(P)) return { ok: false, code: 'SP_TICKET_REQUIRED', message: '发布/重试写操作必须携带有效票据（ticketId）', url }
  if (!hostAllowed(url, P)) return { ok: false, code: 'SP_HOST_REJECTED', message: '当前站点不在搜推写操作白名单内', url }
  let click = null
  try {
    click = await evalInPage(ctx, PUBLISH_SUBMIT_BODY, P)
  } catch (err) {
    return { ok: false, code: 'SP_SUBMIT_FAILED', message: String((err && err.message) || err), url }
  }
  if (!click || !click.ready) {
    return { ok: false, code: 'SP_FORM_NOT_READY', message: '发布表单未就绪（缺少标题框 / 富文本 / 提交按钮），拒绝提交', url }
  }
  await sleep(300)
  let post = null
  try {
    post = await evalInPage(ctx, PUBLISH_POSTID_BODY, {})
  } catch {
    post = null
  }
  const postId = post && post.postId ? String(post.postId) : null
  const base = {
    capability,
    url: post && post.url ? post.url : url,
    postId,
    postIds: post && Array.isArray(post.postIds) ? post.postIds : [],
    lookupRequired: !postId,
    note: postId ? '' : '未收到帖子编号，需回查素材列表'
  }
  if (capability === 'searchpush.publish.retry') {
    const rawMode = String((P && P.mode) || 'retry-original')
    const mode = rawMode === 'retry-regenerate' ? 'retry-regenerate' : 'retry-original'
    return Object.assign({ ok: true, retried: true, mode }, base)
  }
  return Object.assign({ ok: true, submitted: true }, base)
}

async function publishReadback(ctx) {
  const P = payloadOf(ctx)
  let raw = null
  try {
    raw = await evalInPage(ctx, PUBLISH_READBACK_BODY, P)
  } catch (err) {
    return { ok: false, code: 'SP_READBACK_FAILED', message: String((err && err.message) || err), url: String((ctx && ctx.url) || '') }
  }
  const found = !!(raw && raw.found)
  return {
    ok: true,
    capability: 'searchpush.publish.readback',
    url: raw && raw.url ? raw.url : String((ctx && ctx.url) || ''),
    found,
    postId: raw && raw.postId ? String(raw.postId) : '',
    postIds: raw && Array.isArray(raw.postIds) ? raw.postIds : [],
    present: raw && Array.isArray(raw.present) ? raw.present : [],
    stillThere: found
  }
}

async function productList(ctx) {
  let raw = null
  try {
    raw = await evalInPage(ctx, PRODUCT_LIST_BODY, {})
  } catch (err) {
    return { ok: false, code: 'SP_PRODUCT_LIST_FAILED', message: String((err && err.message) || err), url: String((ctx && ctx.url) || '') }
  }
  const list = raw && Array.isArray(raw.list) ? raw.list : []
  return {
    ok: true,
    capability: 'searchpush.product.list',
    url: raw && raw.url ? raw.url : String((ctx && ctx.url) || ''),
    count: list.length,
    list
  }
}

async function guangheStatus(ctx) {
  return {
    ok: true,
    capability: 'searchpush.guanghe.status',
    adapted: false,
    code: 'SP_GUANGHE_NOT_ADAPTED',
    message: '光合发布页适配未在本阶段启用（E7 仅交付千牛搜推主链路）',
    url: String((ctx && ctx.url) || '')
  }
}

/* ---------------- 页面匹配 ---------------- */

function pageMatch(token, ctx) {
  let u = null
  try {
    u = new URL(String((ctx && ctx.url) || ''))
  } catch {
    return false
  }
  const h = u.hostname.toLowerCase()
  const p = (u.pathname || '').toLowerCase()
  const real = h === 'myseller.taobao.com' || h.endsWith('.myseller.taobao.com') || h === 'market.m.taobao.com'
  const local = h === '127.0.0.1' || h === 'localhost'
  if (!real && !local) return false
  if (token === 'product') return p.indexOf('product') >= 0 || p.indexOf('sell') >= 0
  return p.indexOf(token) >= 0
}

const pages = [
  {
    id: 'builtin:searchpush-material',
    match: (ctx) => pageMatch('material', ctx),
    actions: {
      'searchpush.material.scan': materialScan,
      'searchpush.material.readback': materialReadback,
      'searchpush.material.remove': materialRemove
    }
  },
  {
    id: 'builtin:searchpush-publish',
    match: (ctx) => pageMatch('publish', ctx),
    actions: {
      'searchpush.publish.prepare': publishPrepare,
      'searchpush.publish.submit': (ctx) => publishSubmitInternal(ctx, 'searchpush.publish.submit'),
      'searchpush.publish.retry': (ctx) => publishSubmitInternal(ctx, 'searchpush.publish.retry'),
      'searchpush.publish.readback': publishReadback
    }
  },
  {
    id: 'builtin:searchpush-product',
    match: (ctx) => pageMatch('product', ctx),
    actions: {
      'searchpush.product.list': productList
    }
  },
  {
    id: 'builtin:searchpush-guanghe',
    match: (ctx) => pageMatch('guanghe', ctx),
    actions: {
      'searchpush.guanghe.status': guangheStatus
    }
  }
]

module.exports = { manifest, pages }
