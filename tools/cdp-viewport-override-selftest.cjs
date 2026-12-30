/**
 * E95 · 渲染视口覆盖库离线自检
 *
 * 定位：**离线**（零 GUI / 零 Electron / 零网络）地校验 E95 新增的
 * `tools/lib/cdp-viewport-override.cjs`（渲染视口覆盖）与其接线契约，秒级可跑。
 *
 * 覆盖：
 *   T1 目标 PNG 解析（parseTargetPng）
 *   T2 可达区间推算（planViewports：DPR 1.75 下 2520×1558 ⇒ 视口 1440×890）
 *   T3 候选组合（combineCandidates）
 *   T4 PNG IHDR 读宽高（pngSize）
 *   T5 视口夹取上下限（MIN_VIEWPORT / MAX_VIEWPORT）
 *   T6 假 CDP 客户端：命中 ⇒ exact=true；不命中 ⇒ **fail-closed**（error 非空）
 *   T7 清除覆盖（clearViewportOverride：成功 / 报错 / 抛错 / 缺 client 四条路径）
 *   T8 接线契约（e35 / e37 / e36 三处源码里必须存在 fail-closed 与 --target-png 口径）
 *   T9 覆盖生效前记录真实桌面工作区（E98：preOverrideScreen）
 *
 * 用法：node tools/cdp-viewport-override-selftest.cjs
 * 退出码：0 = 全过；1 = 有失败项。
 */
'use strict'

const fs = require('node:fs')
const path = require('node:path')
const {
  parseTargetPng,
  planViewports,
  combineCandidates,
  pngSize,
  applyViewportOverride,
  clearViewportOverride,
  MIN_VIEWPORT,
  MAX_VIEWPORT
} = require('./lib/cdp-viewport-override.cjs')

const REPO_ROOT = path.resolve(__dirname, '..')

let pass = 0
let fail = 0
const failures = []
function ok(name, cond, extra) {
  if (cond) {
    pass++
  } else {
    fail++
    failures.push(name + (extra ? '：' + extra : ''))
  }
}
function eq(name, got, want) {
  ok(name, got === want, '实际 ' + JSON.stringify(got) + ' 期望 ' + JSON.stringify(want))
}

/** 造一个只有 IHDR 的最小 PNG 缓冲（够 pngSize 读宽高） */
function fakePng(w, h) {
  const b = Buffer.alloc(24)
  b.writeUInt32BE(w, 16)
  b.writeUInt32BE(h, 20)
  return b
}

/** 假 CDP client：evaluate 回报固定视口；captureScreenshot 回报固定 PNG 像素 */
function fakeClient(opts) {
  const o = opts || {}
  const calls = []
  return {
    calls,
    async evaluate() {
      return JSON.stringify({ w: o.innerW || 1441, h: o.innerH || 867, dpr: o.dpr || 1.75, vvW: 0, vvH: 0 })
    },
    async send(method, params) {
      calls.push({ method, params })
      if (method === 'Page.captureScreenshot') {
        return { result: { data: fakePng(o.pngW || 2520, o.pngH || 1558).toString('base64') } }
      }
      if (method === 'Emulation.setDeviceMetricsOverride') {
        if (o.setError) return { error: { code: -32000, message: 'boom' } }
        return { result: {} }
      }
      return { result: {} }
    }
  }
}

async function main() {
  /* ================= T1 目标 PNG 解析 ================= */
  eq('T1:2520x1558 解析宽', (parseTargetPng('2520x1558') || {}).w, 2520)
  eq('T1:2520x1558 解析高', (parseTargetPng('2520x1558') || {}).h, 1558)
  eq('T1:大写 X 解析宽', (parseTargetPng('2520X1558') || {}).w, 2520)
  eq('T1:星号解析高', (parseTargetPng('2520*1558') || {}).h, 1558)
  eq('T1:非法文本返回 null', parseTargetPng('abc'), null)
  eq('T1:空串返回 null', parseTargetPng(''), null)
  eq('T1:null 返回 null', parseTargetPng(null), null)
  eq('T1:缺高返回 null', parseTargetPng('2520'), null)
  eq('T1:对象入参取 w/h', JSON.stringify(parseTargetPng({ w: 2520, h: 1558 })), JSON.stringify({ w: 2520, h: 1558 }))
  eq('T1:零值对象返回 null', parseTargetPng({ w: 0, h: 10 }), null)

  /* ================= T2 可达区间推算 ================= */
  const p1 = planViewports({ w: 2520, h: 1558 }, 1.75)
  ok('T2:DPR 1.75 下目标可达', p1.reachable === true, p1.reason)
  eq('T2:可达宽候选唯一 1440', JSON.stringify(p1.ws), JSON.stringify([1440]))
  eq('T2:可达高候选唯一 890', JSON.stringify(p1.hs), JSON.stringify([890]))
  const p2 = planViewports({ w: 2520, h: 2500 }, 1.75)
  ok('T2:不可达时 reachable=false', p2.reachable === false)
  ok('T2:不可达时给出原因', typeof p2.reason === 'string' && p2.reason.length > 0)
  const p3 = planViewports(null, 1.75)
  ok('T2:非法目标 ⇒ 不可达', p3.reachable === false)
  const p4 = planViewports({ w: 2520, h: 1558 }, 0)
  ok('T2:DPR 非法回落 1 仍可达', p4.reachable === true, p4.reason)
  const p5 = planViewports({ w: 99999, h: 100 }, 1)
  ok('T2:超出视口上限 ⇒ 不可达', p5.reachable === false)
  const p6 = planViewports({ w: 100, h: 100 }, 1)
  ok('T2:低于视口下限 ⇒ 不可达', p6.reachable === false)

  /* ================= T3 候选组合 ================= */
  const cands = combineCandidates({ ws: [1440, 1441], hs: [890, 891] }, 4)
  eq('T3:候选个数', cands.length, 4)
  eq('T3:首个候选宽', cands[0].w, 1440)
  eq('T3:首个候选高', cands[0].h, 890)
  eq('T3:宽在外层循环', combineCandidates({ ws: [1, 2], hs: [7] }, 4)[1].w, 2)
  eq('T3:limit=1 只给一个', combineCandidates({ ws: [1, 2], hs: [7, 8] }, 1).length, 1)

  /* ================= T4 PNG IHDR ================= */
  eq('T4:读 PNG 宽', pngSize(fakePng(2520, 1558)).width, 2520)
  eq('T4:读 PNG 高', pngSize(fakePng(2520, 1558)).height, 1558)
  eq('T4:短缓冲返回 0', pngSize(Buffer.alloc(4)).width, 0)
  eq('T4:null 返回 0', pngSize(null).height, 0)

  /* ================= T5 视口夹取上下限 ================= */
  eq('T5:视口下限宽', MIN_VIEWPORT.w, 320)
  eq('T5:视口下限高', MIN_VIEWPORT.h, 240)
  eq('T5:视口上限宽', MAX_VIEWPORT.w, 6000)
  eq('T5:视口上限高', MAX_VIEWPORT.h, 4000)

  /* ================= T6 假 CDP 客户端：命中 / 不命中 ================= */
  const c1 = fakeClient({ pngW: 2520, pngH: 1558 })
  const r1 = await applyViewportOverride({ c: c1, targetPng: '2520x1558', settleMs: 1, maxAttempts: 1 })
  ok('T6:命中目标 ⇒ ok=true', r1.ok === true, r1.error)
  ok('T6:命中目标 ⇒ exact=true', r1.exact === true)
  eq('T6:命中目标 ⇒ 实测 PNG 宽', (r1.achievedPng || {}).w, 2520)
  eq('T6:命中目标 ⇒ 实测 PNG 高', (r1.achievedPng || {}).h, 1558)
  ok('T6:命中目标 ⇒ 调过 setDeviceMetricsOverride', c1.calls.some((x) => x.method === 'Emulation.setDeviceMetricsOverride'))
  ok('T6:命中目标 ⇒ 调过 captureScreenshot', c1.calls.some((x) => x.method === 'Page.captureScreenshot'))
  eq('T6:命中目标 ⇒ DPR 记录为 1.75', r1.dpr, 1.75)

  /* dvs=true 出图不符 ⇒ 改试 dvs=false 后命中（两档各试一遍的兜底） */
  let lastDvs = null
  const calls2 = []
  const c2 = {
    calls: calls2,
    async evaluate() {
      return JSON.stringify({ w: 1441, h: 867, dpr: 1.75 })
    },
    async send(method, params) {
      calls2.push({ method, params })
      if (method === 'Emulation.setDeviceMetricsOverride') {
        lastDvs = params.dontSetVisibleSize
        return { result: {} }
      }
      if (method === 'Page.captureScreenshot') {
        const w = lastDvs ? 2522 : 2520
        const h = lastDvs ? 1518 : 1558
        return { result: { data: fakePng(w, h).toString('base64') } }
      }
      return { result: {} }
    }
  }
  const r2 = await applyViewportOverride({ c: c2, targetPng: '2520x1558', settleMs: 1, maxAttempts: 1 })
  ok('T6:第一档出图不符 ⇒ 换第二档后命中', r2.exact === true, r2.error)
  eq('T6:命中时采用 dontSetVisibleSize=false', r2.dontSetVisibleSize, false)

  /* 不命中 ⇒ fail-closed */
  const c3 = fakeClient({ pngW: 100, pngH: 50 })
  const r3 = await applyViewportOverride({ c: c3, targetPng: '2520x1558', settleMs: 1, maxAttempts: 1 })
  ok('T6:未命中 ⇒ ok=false', r3.ok === false)
  ok('T6:未命中 ⇒ exact=false', r3.exact === false)
  ok('T6:未命中 ⇒ error 非空', typeof r3.error === 'string' && r3.error.length > 0)

  /* 参数错误 ⇒ 同样 fail-closed（error 非空） */
  const r4 = await applyViewportOverride({ c: null, targetPng: '2520x1558' })
  ok('T6:缺 CDP client ⇒ error 非空', typeof r4.error === 'string' && r4.error.length > 0)
  const r5 = await applyViewportOverride({ c: fakeClient({}), targetPng: '不是尺寸' })
  ok('T6:非法目标 ⇒ error 非空', typeof r5.error === 'string' && r5.error.length > 0)

  /* ================= T7 清除覆盖 ================= */
  const r6 = await clearViewportOverride({ send: async () => ({ result: {} }) })
  ok('T7:清除成功', r6.ok === true, r6.error)
  const r7 = await clearViewportOverride({ send: async () => ({ error: { code: -32000, message: 'x' } }) })
  ok('T7:清除报错 ⇒ ok=false', r7.ok === false)
  const r8 = await clearViewportOverride({
    send: async () => {
      throw new Error('boom')
    }
  })
  ok('T7:清除抛错 ⇒ ok=false', r8.ok === false)
  const r9 = await clearViewportOverride(null)
  ok('T7:缺 client ⇒ ok=false', r9.ok === false)

  /* ================= T8 接线契约 ================= */
  const e35 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e35-data-pageshots.cjs'), 'utf8')
  const e37 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e37-interaction-shots.cjs'), 'utf8')
  const e36 = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'e36-visual-audit.cjs'), 'utf8')
  const lib = fs.readFileSync(path.join(REPO_ROOT, 'tools', 'lib', 'cdp-viewport-override.cjs'), 'utf8')
  ok('T8:e35 接入 applyViewportOverride', e35.includes('applyViewportOverride'))
  ok('T8:e35 接入 clearViewportOverride', e35.includes('clearViewportOverride'))
  ok('T8:e35 fail-closed 文案在位', e35.includes('视口覆盖未命中目标 PNG'))
  ok('T8:e37 接入 applyViewportOverride', e37.includes('applyViewportOverride'))
  ok('T8:e37 接入 clearViewportOverride', e37.includes('clearViewportOverride'))
  ok('T8:e37 fail-closed 文案在位', e37.includes('视口覆盖未命中目标 PNG'))
  ok('T8:e36 CLI 暴露 --target-png', e36.includes('--target-png'))
  ok('T8:e36 CLI 把 target-png 交给编排器', e36.includes("targetPng: args['target-png']"))
  eq(
    'T8:e36 三层取证各转交一次 viewportOverride',
    (e36.match(/viewportOverride: o\.viewportOverride/g) || []).length,
    3
  )
  eq(
    'T8:e36 四个取证调用点各传一次 viewportOverride',
    (e36.match(/viewportOverride,?\n/g) || []).length >= 4,
    true
  )
  ok('T8:库头写明覆盖期间「工作区」不等于真实桌面工作区', lib.includes('工作区'))
  ok('T8:库头写明零窗口外框改动', lib.includes('outerWidth/outerHeight'))
  const libMod = require('./lib/cdp-viewport-override.cjs')
  eq(
    'T8:库导出集合稳定（9 项）',
    Object.keys(libMod).sort().join(','),
    [
      'MAX_VIEWPORT',
      'MIN_VIEWPORT',
      'applyViewportOverride',
      'clearViewportOverride',
      'combineCandidates',
      'measureViewport',
      'parseTargetPng',
      'planViewports',
      'pngSize'
    ]
      .sort()
      .join(',')
  )

  /* ================= T9 覆盖前记录真实桌面工作区（E98） ================= */
  function fakeScreenClient(opts) {
    const o = opts || {}
    const calls = []
    let overridden = false
    return {
      calls,
      async evaluate(expr) {
        const s = String(expr || '')
        if (s.indexOf('window.screen') >= 0) {
          return JSON.stringify({
            w: o.screenW || 1463,
            h: o.screenH || 915,
            aw: overridden ? (o.screenW || 1463) : (o.realAw || 1463),
            ah: overridden ? (o.screenH || 915) : (o.realAh || 867),
            al: 0,
            at: 0
          })
        }
        return JSON.stringify({ w: o.innerW || 1441, h: o.innerH || 867, dpr: o.dpr || 1.75, vvW: 0, vvH: 0 })
      },
      async send(method, params) {
        calls.push({ method, params })
        if (method === 'Emulation.setDeviceMetricsOverride') {
          overridden = true
          return { result: {} }
        }
        if (method === 'Page.captureScreenshot') {
          return { result: { data: fakePng(o.pngW || 2520, o.pngH || 1558).toString('base64') } }
        }
        return { result: {} }
      }
    }
  }
  const cs9 = fakeScreenClient({})
  const rs9 = await applyViewportOverride({ c: cs9, targetPng: '2520x1558', settleMs: 1, maxAttempts: 1 })
  eq('T9:覆盖前记录真实工作区宽', (rs9.preOverrideScreen || {}).aw, 1463)
  eq('T9:覆盖前记录真实工作区高', (rs9.preOverrideScreen || {}).ah, 867)
  ok('T9:覆盖生效动作已发出（记录的是覆盖前值）', cs9.calls.some((x) => x.method === 'Emulation.setDeviceMetricsOverride'))
  ok('T9:库头写明 E98 覆盖档工作区口径', lib.includes('preOverrideScreen'))
  eq('T9:库导出集合仍为 9 项（measureScreen 不外露）', Object.keys(require('./lib/cdp-viewport-override.cjs')).length, 9)

  /* ================= T10 round 取整口径（E111） ================= */
  const pr1 = planViewports({ w: 2520, h: 1357 }, 1.75)
  ok('T10:幻影高度 1357 不可达', pr1.reachable === false, pr1.reason)
  const pr2 = planViewports({ w: 2520, h: 1574 }, 1.75)
  ok('T10:幻影高度 1574 不可达', pr2.reachable === false, pr2.reason)
  const pr3 = planViewports({ w: 2520, h: 1363 }, 1.75)
  ok('T10:round-only 高度 1363 可达', pr3.reachable === true, pr3.reason)
  eq('T10:高 1363 视口候选 779', JSON.stringify(pr3.hs), JSON.stringify([779]))
  const pr4 = planViewports({ w: 2520, h: 1573 }, 1.75)
  ok('T10:round-only 高度 1573 可达', pr4.reachable === true, pr4.reason)
  eq('T10:高 1573 视口候选 899', JSON.stringify(pr4.hs), JSON.stringify([899]))
  ok('T10:库头写明 round 取整口径', lib.includes('round(视口 CSS × DPR)'))
  ok('T10:库内 pick 用 round 精确复核', lib.includes('Math.round(v * d) !== T'))

  console.log('')
  console.log(`PASS=${pass} FAIL=${fail}`)
  if (fail > 0) {
    console.log('失败明细：')
    for (const f of failures) console.log('  - ' + f)
    process.exitCode = 1
  }
}

main().catch((e) => {
  console.error(String((e && e.stack) || e))
  process.exit(1)
})
