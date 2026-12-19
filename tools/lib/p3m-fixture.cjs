/**
 * phase3m 夹具：自播种的「3 天趋势窗口」（日期炸弹处置 · 2026-12-17）
 *
 * —— 为什么要有这个模块（背景，别删）——
 *   老夹具是「人工播种一次、日期写死 2026-09-18」的一次性产物（仓内只有一份只读
 *   meta 记着它的绝对路径）。宿主的保留策略是**按文件名里的日期判龄**
 *   （electron/main/host-events.ts 的 sweepDisk：明文 14 天 → 压成 .gz；
 *   归档 90 天 → 删除）⇒ 到了 2026-12-17，这条夹具被策略删干净了
 *   ⇒ phase3m 套件 23 条红（夹具不存在 ⇒ 回放 / 导出 / 趋势全空）。
 *   根因不是产品回归，是夹具本身是个「会过期的一次性产物」。
 *
 * —— 这里的约定（每条都有理由，别随手改）——
 *   1. 窗口锚点 = **今天往前 30 天**（UTC）：
 *      - 文件名日期离今天足够远 ⇒ 90 天归档策略删不到它；
 *      - 它不是今天 ⇒ 宿主当天写事件时不会把新事件追加进这个文件
 *        （appendToDisk 按「事件当天」挑分片，同日同名的 .gz 会被误当目标）。
 *   2. pkg 带锚点（`__p3m_trend__v2@<d0>`）：
 *      昨天播种的夹具文件里装的是昨天的 pkg ⇒ 汇总按 pkg 过滤时只看得见今天这一份
 *      ⇒ 跨天互不干扰，day 桶恒为 3 个。旧夹具文件由**宿主自己的 90 天策略**回收
 *      （我们不删用户目录里的任何文件）。
 *      **v2 后缀不是装饰**：旧版夹具（v1）把数据写进了宿主的日归档槽位
 *      （`events-DAY.jsonl.gz`），那份残留的 pkg 是 `__p3m_trend__@<d0>`（无 v2）——
 *      若夹具沿用同名 pkg，宿主按 pkg 汇总会把「残留 + 新文件」算成双倍
 *      （day 桶 6/0/10 ⇒ phase3m 必红）。换代包名 ⇒ 旧残留天然不串味，
 *      且**不需要删用户目录里的任何文件**。
 *      **v3 后缀（C58 · 环 2 改名后的迁移缺口）**：C58 起夹具改落独立命名空间
 *      `fixture-events-<day>`，但 C58 前播种器用高 part 分片（`.99`）写进宿主
 *      `events-*` 命名空间，若同一锚点日既有旧分片又有新文件，两份 pkg 都是
 *      `__p3m_trend__v2@<d0>` ⇒ 按 pkg 过滤会读成双份。换代到 v3 ⇒ 旧 `.99`
 *      残留天然不串味，同样不删用户目录里的任何文件（同 v1→v2 先例）。
 *   3. **归档形态（.gz）由本模块直接写**：
 *      宿主只在**启动时**压缩明文（initHostEventLog → sweepDisk）⇒ 套件跑前
 *      无法保证明文已被压成 .gz（老夹具就是靠「上次启动顺手压掉」才稳定）。
 *      直接写 .gz ⇒ 断言恒定，且「读路径认 .gz」（回放 / 导出 / 趋势都走 .gz）保持覆盖。
 *   4. seq 用 1..8（低水位）：
 *      不顶高宿主的 seq 续号起点，也不影响任何以「落盘最大 seq」为基准的断言
 *      （phase3o 的 diskMaxSeq 只扫明文 .jsonl，压根看不见 .gz）。
 *   5. kind 用 'observe'（产品只有 observe / approval / page 三种）：
 *      夹具事件必须是**产品认识的 kind** —— 导出面板按 kind 分组，标签表只有
 *      「观察事件 / 写操作审计 / 页面事件 / 混合」四种（phase3t C4 断言）⇒
 *      自造 kind（如 'fixture'）会让导出面板多出一组无标签分组 ⇒ **phase3t 必红**
 *      （2026-12-17 实测：kind='fixture' ⇒ phase3t C4 FAIL）。
 *      用 'observe' 不影响任何计数口径断言（phase3r 的 observe/approval 口径全是
 *      相对比较；phase3t 只看 page 计数）。
 */
const fs = require('node:fs')
const path = require('node:path')
const zlib = require('node:zlib')
const { USERDATA, FIXTURES } = require('./suite-paths.cjs')

const SPEC = JSON.parse(fs.readFileSync(path.join(FIXTURES, 'p3m-fixture-meta.json'), 'utf8'))

const DAY_MS = 86_400_000

/**
 * 夹具命名空间隔离（C58 · 环 2：夹具与宿主日归档**物理隔离**）。
 *
 * 宿主的落盘文件名口径（electron/main/host-events.ts 的 LOG_FILE_RE）：
 *   `events-DAY.jsonl`（当天第 0 片）· `events-DAY.N.jsonl`（第 N 片）· 末尾 `.gz`（归档）。
 * 宿主的日归档槽位就是 `events-DAY.jsonl.gz` —— 旧版夹具（`.99` 分片）虽换了分片号，
 * 仍落在宿主 `events-*` 命名空间里：宿主清理 / 压缩 / 容量淘汰按 `events-*` 正则扫盘，
 * 迟早会碰夹具；夹具播种同样与宿主共享槽位语义。
 * 现在夹具改用**独立命名空间**：
 *   `fixture-events-<day>.jsonl` / `fixture-events-<day>.jsonl.gz`
 * 文件名永不匹配宿主 LOG_FILE_RE ⇒ 夹具播种物理上无法覆盖宿主日归档。
 * 宿主侧用 FIXTURE_FILE_RE 把这些文件**只读可见**（回放 / 汇总 / 导出仍能读到），
 * 但写 / 压缩 / 清理 / 容量淘汰只认宿主命名空间（fixture === false）。
 */

/** UTC 日期串（YYYY-MM-DD） */
function dayOf(ms) {
  return new Date(ms).toISOString().slice(0, 10)
}

/**
 * 算出「这一轮」夹具的全部口径（日期 / pkg / 路径 / 事件）。
 * 纯函数，不碰磁盘 —— 可以单独 require 出来做秒级自测。
 */
function resolveFixture(now = new Date()) {
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  const anchor = todayUtc - SPEC.anchorOffsetDays * DAY_MS
  const days = [dayOf(anchor), dayOf(anchor + DAY_MS), dayOf(anchor + 2 * DAY_MS)]
  const pkg = `${SPEC.pkgPrefix}@${days[0]}`
  const dir = path.join(USERDATA, 'host-events')
  const events = SPEC.stamps.map((s, i) => ({
    seq: SPEC.seqBase + i,
    kind: SPEC.kind,
    packageId: pkg,
    at: `${days[s.day]}T${s.time}Z`
  }))
  return {
    d0: days[0],
    d1: days[1],
    d2: days[2],
    pkg,
    count: SPEC.stamps.length,
    plain: path.join(dir, `fixture-events-${days[0]}.jsonl`),
    gz: path.join(dir, `fixture-events-${days[0]}.jsonl.gz`),
    stamps: events.map((e) => e.at),
    events
  }
}

/**
 * 播种（幂等：同一轮反复跑写的是同一个文件）。
 * 返回本轮夹具口径 —— 调用方拿到的对象字段与老 meta.json 完全同形。
 */
function seedFixture(now = new Date()) {
  const fx = resolveFixture(now)
  const body = fx.events.map((e) => JSON.stringify(e)).join('\n') + '\n'
  fs.mkdirSync(path.dirname(fx.gz), { recursive: true })
  // 原子写（临时名 → rename）：夹具是**宿主之外**的写者。同一锚点日上一轮已播种过同名文件时，
  // 原地覆写不改目录项（目录 mtime/ctime 不变、长度也可能相同）⇒ 宿主启动时建立的聚合索引
  // 会被目录指纹快路径（host-events.ts · indexMatchesDisk）判成「盘没变」而不重建
  // ⇒ 汇总按 pkg 过滤时只看得见旧内容（C58 实测：v3 换代后 trend 仍全空）。
  // rename 产生目录项变更 ⇒ 目录指纹变化 ⇒ 宿主回落逐文件精确校验并重建索引。
  const tmp = `${fx.gz}.tmp-${process.pid}`
  fs.writeFileSync(tmp, zlib.gzipSync(Buffer.from(body, 'utf8')))
  fs.renameSync(tmp, fx.gz)
  return fx
}

module.exports = { resolveFixture, seedFixture, SPEC }
