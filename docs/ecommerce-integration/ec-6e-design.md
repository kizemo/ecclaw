# E6e 合同：搜推发布/清理面板 + 支持诊断面板

> 2026-12-23 · 本文件是 E6e 的合同单一真源。实现、IPC、视图、e2e 套件、台账与验收一律以本文为准；若实测与本文冲突，**以 core 实测为准并回改本文**（同 ec-6d-design.md 裁决）。

## 一、目标与范围

E6e 是 E6 的第五个子阶段（计划 §E6e，主计划 `docs/plan-shaozhuangai-ecommerce-integration-2026-12-22.md:337`）：

> 搜推发布/清理面板 + 支持诊断面板（随 E7）：批次配置、进度、待核对发布、未完成旧图组、清理只读扫描/确认/回查状态、脱敏简报与日志导出（7 天 ≤1200 条）。

**本期交付边界（离线面板 + 状态机）**：

- **只做面板与本地状态机**：E7（千牛搜推自动化平台包，`resources/platform-packages/searchpush/runtime.cjs`）尚未开始，本期不接真站、不驱动浏览器、不触达千牛/光合，任何写动作（起跑批次、删除素材）**只登记本地状态与流程日志**。
- 界面顶部必须有 `ecsp-offline-banner` 横幅明示「离线演练模式：未接千牛浏览器自动化（E7 接入），本页写操作只登记本地状态与日志，不触达真站」。这一点写进验收。
- 面板覆盖六项能力：
  1. **批次配置**：全店在售 / 指定商品；每条图文 N 张图；每商品最多补 M 条；本次最多发（留空＝按空位补齐）；本批预算/调用上限（选填）。
  2. **进度**：批次列表 + 状态（草稿/待跑/进行中/已暂停/已完成/已归档）+ 进度数字；「按续跑顺序排列」只读预演（复用 core `batch-order` 纯逻辑）。
  3. **待核对发布**：列出提交结果不明、待核对的发布条目；「用原图重试」与「放弃等待」两条路都要先勾选风险提示（两种都可能重复发布；重新生图另扣费/另消耗）。文案保留「提交结果不明时只回查原帖」语义。
  4. **未完成旧图组**：列出未完成的旧图组；两条路「暂不发布」/「保留旧单另开任务」。
  5. **清理**：只读扫描（年龄天数 + 素材清单）→ 列出清单与内容 ID、条数 → 用户核对条数并确认 → 删除（二次确认，明示「不可撤回」）→ 进入「待回查」，界面明示「核对之前不会再删任何素材」（此时再删被拒）→ 回报回查结果（还在/不在）→ 给出判定。扫描遇平台验证 ⇒ 状态 `await_verify` 暂停等人，不得产出清单。
  6. **支持诊断**：脱敏简报（任务号、错误码、版本、系统与浏览器类型、控件数量、回查结果）+ 流程日志本机保留最近 7 天、最多 1200 条、可导出；脱敏截图本期**不做**（未接页面自动化），界面明示并写入诚实清单。
- 店铺隔离：状态按店铺分桶（`shops[shopRef]`），切店后进度随当前店铺、切回可继续；「清除本店历史任务」保留待核对发布记录（模拟「保留已生成素材与待核记录」——本离线面板没有已生成素材实体，仅保留待核记录并在界面注明）。

**红线（承 AGENTS.md / 主计划）**：不接 `shaozhuangai.com`；零真实模型外呼；零访真站；不新增 npm 依赖；宿主 MCP 工具数恒 27；零新增 MCP server。界面不出现「少壮AI」作为产品名；若 core 返回的商家文件夹名/诊断文案中出现该词，只作为数据原样透出并在合同记明来源。

## 二、架构与文件归属

### 2.1 新增文件

| 文件 | 职责 |
|---|---|
| `electron/main/ecommerce/searchpush-panel.ts` | 主进程面板与状态机：读写 `<state>/ecommerce/searchpush/state.json`；调用 searchpush core 纯逻辑；导出 `searchpush*` 函数（outcome 形状，内部吞异常不跨 IPC 抛） |
| `src/views/EcommerceSearchPush.tsx` | 原生第五页签视图（两分区：搜推发布/清理 + 支持诊断），**直接**用 `window.ecclaw.ecommerce.*`（同 E6d，不在 `src/api.ts` 加方法） |
| `tools/suites/phase197-ecommerce-searchpush-ui-e2e.cjs` | 沙箱 GUI e2e（CDP 9271 / 隔离 profile `C:\Temp\ecclaw-verify\phase197-userdata`） |
| `docs/ecommerce-integration/ec-6e-design.md` | 本文件 |

### 2.2 修改文件

| 文件 | 改动 |
|---|---|
| `electron/shared/types.ts` | 新增 `EcommerceSearchPushOutcome`、`EcommerceSearchPushMeta`；`EcclawApi.ecommerce` 增补 `searchpush*` 方法签名 |
| `electron/preload/index.ts` | `ecommerce` 块新增 `ecommerce:searchpush-*` 通道方法（不解包 outcome） |
| `electron/main/index.ts` | 注册全部 `ipcMain.handle('ecommerce:searchpush-*')`；异常在面板函数内转 outcome，handler 不 try/catch |
| `src/views/Ecommerce.tsx` | 第五页签 `ec-tab-searchpush`（文案「搜推」），tab 联合类型加 `searchpush`，条件渲染链加分支 |
| `src/styles.css` | 新增 `.ecsp-*` 段（追加在 `.ecvk-*` 段之后） |
| `tools/run-gui-suites.cjs` | `SELF` 数组追加 `'phase197-ecommerce-searchpush-ui'`（唯一登记点） |
| `docs/ecommerce-integration/ec-6-report.md` | 追加 `§十` E6e 交付记录 |
| `docs/relay/c46-gate-baseline.md` | 追加 `§三十九` E6e 基线登记（铁律 23） |
| `task.md` | 追加 `第二百二十七阶段` |
| `handoff-ecclaw-ecommerce-e6e-2026-12-23.md`（仓库根，gitignored） | 交接文档 |

`tools/ecommerce-selftest.cjs` 与 `tools/run-gui-suites-selftest.cjs` **不需要**为新套件登记（前者只扫 `resources/`，后者是纯函数自测，均不枚举 GUI 套件）。

### 2.3 状态落盘

- 状态目录：`defaultEcommerceStateDir()`（= `<stateDir>/ecommerce`，`paths.openclawStateDir()` 派生）下的 `searchpush/`。
- 主文件：`<stateDir>/ecommerce/searchpush/state.json`，原子写（写 `.tmp` 再 `renameSync` 覆盖）。缺失时视为空状态并创建（不落盘直到首次写动作）。
- 导出目录：`<stateDir>/ecommerce/searchpush/exports/`，导出文件 `logs-<epochMs>.json`。
- 状态顶点（schema v1）：

```json
{
  "v": 1,
  "currentShop": "<shopRef>",
  "shops": {
    "<shopRef>": {
      "batches": [],
      "reviews": [],
      "oldGroups": [],
      "prune": { "scan": null, "pending": null, "history": [] },
      "logs": []
    }
  }
}
```

- **流程日志**：每次写动作/关键状态迁移追加一条 `{ts, action, code, brief}`（脱敏：只放动作名、结果码、≤120 字摘要；绝不写入 Key/口令/完整页面文本）。裁剪规则：`ts >= now - 7d`，截断到最近 **1200** 条（保留最新），两个阈值写进 meta 并由套件断言。
- 数据只经主进程读写；渲染层拿到的永远是 outcome 快照。

### 2.4 复用 searchpush core（E1 搬运产物）

**实际调用**（均在 2026-12-23 用 node 探针实测过输入/输出，见 §3.4）：

- `resources/platform-packages/searchpush/core/prune.cjs`：`cleanAgeDays`（清理龄期 1–365 白名单）、`confirmOk`（核对条数门）；常量 `AGE_MAX_DAYS`(365)、`LIST_VALID_MS`(1800000)、`FOLDER_LIST_MAX`(500)。
- `resources/platform-packages/searchpush/core/review.cjs`：`newEntry` / `addEntries` / `openEntries`（待核对发布条目结构与去重）。
- `resources/platform-packages/searchpush/core/support-feedback.cjs`：`feedbackCode`（错误码白名单归一：`^[A-Z][A-Z0-9_]{0,63}$` 或 3 个小写特例）、`SUPPORT_ERRORS`（错误码→中文文案表）。
- `resources/platform-packages/searchpush/contracts.cjs`：`VERSION`(1.9.80)、`MIN_IMAGES`(3)、`MAX_IMAGES`(9)、`MAX_POSTS_PER_ITEM`(9)；`QSP.PRUNE.label(text)`（`yes|no|unsure|''`）与 `QSP.PRUNE.support(text)`（`ended|boosting|dup|unsure|''`）用于素材标签归类。

**口径借用、不直接调用**（原因随附）：

- `prune.buildPreview`：探针表明它依赖真实页面的 tile 标签形状（`tags[].kind/name` 与 带图标的 `tagNames` 分类），离线构造恒得 `blocked:"no-featured-seen"`、`list:[]`。因此清理扫描用面板自建模型 + `QSP.PRUNE.label/support` 归类 + `confirmOk` 门，`expiresAt` 沿用 `LIST_VALID_MS` 语义。
- `prune.judgeReadback`：需要原始素材行与回查行两套完整 tile，离线无法稳定构造 ⇒ 回查判定用面板的两态模型（见 §3.4）。
- `material-recovery.remainingOriginals/recoveryPlan`：需要完整任务状态（`originals.groups`、`taskShop`、`qsp_pilot_jobs` 等）⇒ 旧图组用面板模型，文案口径沿用「暂不发布 / 保留旧单另开任务」。
- `batch-order.itemOrder/continuableOrder`：前者是批次字段合并器、后者要完整任务对象 ⇒ 续跑顺序由面板确定性规则给出（见 §3.4）。

**不加载** `resources/platform-packages/searchpush/runtime.cjs`（尚不存在，E7 新建）、不碰 `chrome.*`/DOM、不发任何网络请求。

## 三、IPC 合同（16 通道）

通道前缀：`ecommerce:searchpush-`。全部返回统一 outcome 形状（**业务错误不跨 IPC 抛**，一律 `{ok:false,code,message}`）；成功载荷字段见下表。preload 不解包；`electron/main/index.ts` 逐条 `ipcMain.handle`，handler 不 try/catch（同 E6d）。

### 3.1 outcome 类型（写进 `electron/shared/types.ts`）

```ts
export interface EcommerceSearchPushOutcome {
  ok: boolean
  code?: string
  message?: string
  meta?: EcommerceSearchPushMeta
  state?: EcommerceSearchPushState
  batch?: EcommerceSearchPushBatch
  plan?: { batchId: string; lines: string[] }
  prune?: EcommerceSearchPushPrune
  readback?: { state: 'still-present' | 'gone'; action: 'retain' | 'removed'; note: string }
  brief?: Record<string, any>
  text?: string
  file?: string
  count?: number
}
```

`EcommerceSearchPushState`（`searchpushLoad` / 每个写动作成功后的 `state`）：

```ts
export interface EcommerceSearchPushState {
  shop: string
  shops: string[]
  batches: EcommerceSearchPushBatch[]          // 当前店铺
  reviews: EcommerceSearchPushReview[]         // 当前店铺
  oldGroups: EcommerceSearchPushOldGroup[]     // 当前店铺
  prune: EcommerceSearchPushPrune              // 当前店铺
  logs: { ts: number; action: string; code: string; brief: string }[]   // 已裁剪
  logCount: number
}

export interface EcommerceSearchPushBatch {
  id: string
  mode: 'all' | 'specified'
  ids: string[]
  images: number            // 3..9
  maxPerItem: number        // 1..9
  maxPosts: number | null   // 留空＝按空位补齐
  budget: number | null     // 1..1000000
  status: 'running' | 'paused' | 'archived'
  progress: { done: number; total: number }
  createdAt: number
  updatedAt: number
}

export interface EcommerceSearchPushReview {
  id: string
  item: string | null
  kinds: string[]           // 来自 core newEntry（默认 ['any']）
  source: string
  reason: string
  detail: Record<string, any> | null
  addedAt: number
  status: 'open' | 'confirmed'      // core 语义
  readback: any
  confirmedAt: number | null
  disposition: 'retrying' | 'abandoned' | null   // 面板附加字段
}

export interface EcommerceSearchPushOldGroup {
  id: string
  item: string
  label: string
  status: 'pending' | 'parked' | 'kept'
}

export interface EcommerceSearchPushPrune {
  scan: null | {
    scanId: string
    status: 'scanned' | 'confirmed' | 'await_verify'
    ageDays: number
    at: number
    expiresAt: number
    total: number
    unread: number
    list: { item: string; cid: string; title: string; label: string; support: string; ageDays: number; reason: string }[]
    counts: { featured: number; nonFeatured: number; unsure: number; aged: number; toDelete: number }
    verifyBlocked: boolean
  }
  pending: null | { pendingId: string; scanId: string; item: string; cid: string; title: string; at: number; status: 'await_readback' }
  history: { pendingId: string; cid: string; item: string; stillThere: boolean; state: 'still-present' | 'gone'; at: number }[]
}
```

### 3.2 通道清单（必须一字不差）

| # | 通道 | preload 方法 | 面板导出 | 参数 | 成功载荷 |
|---|---|---|---|---|---|
| 1 | `ecommerce:searchpush-meta` | `searchpushMeta()` | `searchpushMeta` | — | `meta` |
| 2 | `ecommerce:searchpush-load` | `searchpushLoad()` | `searchpushLoad` | — | `state` |
| 3 | `ecommerce:searchpush-switch-shop` | `searchpushSwitchShop(shopRef)` | `searchpushSwitchShop` | `shopRef: string` | `state` |
| 4 | `ecommerce:searchpush-save-batch` | `searchpushSaveBatch(input)` | `searchpushSaveBatch` | `input: {mode, ids?, images, maxPerItem, maxPosts?, budget?}` | `batch, state` |
| 5 | `ecommerce:searchpush-batch-plan` | `searchpushBatchPlan(batchId)` | `searchpushBatchPlan` | `batchId: string` | `plan, state` |
| 6 | `ecommerce:searchpush-batch-control` | `searchpushBatchControl(batchId, action)` | `searchpushBatchControl` | `batchId: string, action: 'pause'\|'resume'\|'archive'` | `batch, state` |
| 7 | `ecommerce:searchpush-remove-batch` | `searchpushRemoveBatch(batchId)` | `searchpushRemoveBatch` | `batchId: string` | `state` |
| 8 | `ecommerce:searchpush-resolve-review` | `searchpushResolveReview(input)` | `searchpushResolveReview` | `input: {id, mode:'original'\|'giveUp', riskAck}` | `state` |
| 9 | `ecommerce:searchpush-oldgroup-action` | `searchpushOldGroupAction(input)` | `searchpushOldGroupAction` | `input: {id, action:'park'\|'keep'}` | `state` |
| 10 | `ecommerce:searchpush-prune-scan` | `searchpushPruneScan(input)` | `searchpushPruneScan` | `input: {ageDays, materials, verifyBlocked?}` | `prune, state` |
| 11 | `ecommerce:searchpush-prune-confirm` | `searchpushPruneConfirm(input)` | `searchpushPruneConfirm` | `input: {count}` | `prune, state` |
| 12 | `ecommerce:searchpush-prune-delete` | `searchpushPruneDelete(input)` | `searchpushPruneDelete` | `input: {ackIrreversible}` | `prune, state` |
| 13 | `ecommerce:searchpush-prune-readback` | `searchpushPruneReadback(input)` | `searchpushPruneReadback` | `input: {stillThere}` | `prune, readback, state` |
| 14 | `ecommerce:searchpush-diagnose` | `searchpushDiagnose(input)` | `searchpushDiagnose` | `input: {taskId, errorCode, controls, readback, browser}` | `brief, text` |
| 15 | `ecommerce:searchpush-export-logs` | `searchpushExportLogs()` | `searchpushExportLogs` | — | `file, count, state` |
| 16 | `ecommerce:searchpush-clear-history` | `searchpushClearHistory()` | `searchpushClearHistory` | — | `state` |

`EcclawApi.ecommerce` 新增 16 个方法，签名与上表 preload 方法一致（参数逐项 `string`/`Record<string, any>`，返回 `Promise<EcommerceSearchPushOutcome>`）。

### 3.3 错误码口径

| 错误码 | 触发条件 |
|---|---|
| `SP_BATCH_IDS_REQUIRED` | `mode=specified` 且 `ids` 去空后为空 |
| `SP_BATCH_IDS_INVALID` | `ids` 中含非 `/^\d{3,20}$/` 的项 |
| `SP_BATCH_INVALID` | `mode` 非枚举 / `images` 不在 3–9 / `maxPerItem` 不在 1–9 / `maxPosts` 非空且非 1–999 / `budget` 非空且不在 1–1000000 |
| `SP_BATCH_STATE` | 批次状态非法迁移（如 `archived → resume`）、批次不存在、非 `archived` 删除 |
| `SP_RISK_NOT_ACKED` | 待核对发布两条路未带 `riskAck:true` |
| `SP_REVIEW_NOT_FOUND` | 待核对条目不存在或已处置 |
| `SP_OLDGROUP_STATE` | 旧图组不存在或已处置 |
| `SP_PRUNE_AGE_INVALID` | `cleanAgeDays(ageDays)===0` |
| `SP_PRUNE_MATERIALS_INVALID` | `materials` 非数组／含非对象／缺 `item`、`cid` 或 `publishedAt` 非正整数 |
| `SP_CONFIRM_MISMATCH` | `confirmOk(preview,count)` 为 false |
| `SP_IRREVERSIBLE_NOT_ACKED` | 删除未带 `ackIrreversible:true` |
| `SP_PRUNE_AWAIT_READBACK` | 存在待回查条目时再次删除 |
| `SP_PRUNE_STATE` | 清理状态机非法迁移（未扫描确认就删、无待回查就回查等） |
| `SP_SHOP_INVALID` | `shopRef` 空/含非法字符（仅允许 `/^[A-Za-z0-9_-]{1,40}$/`） |
| `SP_TRANSPORT_ERROR` | 视图层 `ipcRenderer.invoke` 抛错时本地置码 |
| `SP_ERROR` | 面板内部未预期异常兜底 |

### 3.4 core 调用实测口径（2026-12-23 探针）

- `review.newEntry({id, item, kinds=['any'], source, reason, detail=null, now})` ⇒ `{id, item, kinds, source, reason, addedAt, status:'open', readback:null, confirmedAt:null}`；`id` 为空抛 `review-id`。`kinds` 只保留 `['image','video','any']` 内的值，空则回退 `['any']`。
- `review.addEntries(list, entries)` ⇒ `{list, added:number}`，按 `id` 去重（已存在不追加）。
- `review.openEntries(list)` ⇒ `entries.filter(e => e.status === 'open')`。
- 面板对 `disposition` 的处理：`retry-original` ⇒ 原条目 `disposition='retrying'` 且用 `addEntries` 追加一条 `id='retry-<epochMs>-<原id>'`、`source='retry-original'` 的新 `open` 条目；`giveUp` ⇒ 原条目 `disposition='abandoned'`。待核对待办数 = `openEntries(reviews).filter(e => !e.disposition).length`。
- `prune.cleanAgeDays(v)` ⇒ 合法返回 1..365 整数，否则 `0`。`prune.AGE_MAX_DAYS=365`、`LIST_VALID_MS=1800000`、`FOLDER_LIST_MAX=500`。
- `prune.confirmOk(preview, count)` ⇒ `!!preview && preview.list.length > 0 && String(count).trim() === String(preview.list.length)`。面板传入 `{list: scan.list}`。
- `QSP.PRUNE.label(text)` ⇒ `'yes' | 'no' | 'unsure' | ''`（`/^(平台|官方)?精选(素材|内容)?$/` → yes；`/^(非|未|不是)精选(素材|内容)?$/` → no；含「精选」其余 → unsure）；`QSP.PRUNE.support(text)` ⇒ `'ended' | 'boosting' | 'dup' | 'unsure' | ''`。
- `support-feedback.feedbackCode(s)` ⇒ 合法码原样返回，否则 `''`（合法：`^[A-Z][A-Z0-9_]{0,63}$` 或 `material-search-incomplete` / `row-not-found` / `sell-enumeration-incomplete`）。
- `QSP.VERSION='1.9.80'`、`MIN_IMAGES=3`、`MAX_IMAGES=9`、`MAX_POSTS_PER_ITEM=9`、`MAX_IMAGE_BYTES=26214400`。
- 探针失败路径（不采用）：`prune.buildPreview` 对离线构造的 tile（`tags:[{kind:'featured',drawn:true}]` / `{name:'ContentTagList_featured'}` / texts 「精选」「非精选」）恒返回 `blocked:'no-featured-seen'`、`list:[]`。

**面板自建规则（确定性，写进这里作为实现依据）**：

1. **清理扫描**：`materials` 每项 `{item, cid, title?, publishedAt, texts?: string[]}`。**逐个 `text` 文案**调 `QSP.PRUNE.label(text)` / `QSP.PRUNE.support(text)`，各取**首个非空结果**作为该素材的 `label/support`（2026-12-23 回改：core 的 `label/support` 用 `^…$` 锚定，是「单条标签文案」语义；先前写成「texts 拼接后调用」会让多标签素材如 `['非精选','已完成流量扶持']` 全串失配、错失入选，实测被 phase197 抓住）；`publishedAt` 缺失或非正整数 ⇒ 计入 `unread`、不入选；`ageDays = floor((now - publishedAt)/86400000)`；入选条件：`ageDays >= ageDays`（`ageDays` 来自参数）且（`label==='no'` 或 `support==='ended'`）。`verifyBlocked` 或整批 `label` 全为空 ⇒ 状态 `await_verify`（不产清单）；否则 `scanned`。`expiresAt = at + LIST_VALID_MS`。`scanId = 'scan-' + at`。
2. **批次续跑顺序**（`batch-plan`）：`specified` ⇒ 按 `ids` 去重后输入顺序；`all` ⇒ 提示「全店在售：范围在执行时由平台枚举，离线只给占位顺序 `（全店）`」。每项输出一行 `item:<id> ×<maxPerItem>`，末行 `total=<n>`；`lines` 为字符串数组。
3. **进度**：`total = maxPosts ?? (mode==='specified' ? ids.length * maxPerItem : 0)`，`done` 初始 `0`；`pause` 仅 `running→paused`，`resume` 仅 `paused→running`，`archive` 可从 `running|paused` 迁移，其它一律 `SP_BATCH_STATE`；删除仅 `archived`。
4. **回查判定**：`stillThere===true` ⇒ `{state:'still-present', action:'retain', note:'素材仍在：删除未生效，请人工核对后再处理'}`；`false` ⇒ `{state:'gone', action:'removed', note:'该内容 ID 已不在素材行中：删除已生效'}`。两者都把待回查条目移入 `prune.history` 并把 `pending` 置空。
5. **脱敏简报**：白名单键 `taskId`（仅保留 `[A-Za-z0-9_-]{1,40}`，否则 `''`）、`errorCode`（`feedbackCode()` 归一，空则 `'UNRECOGNIZED'`）、`version`（core VERSION）、`system`（`os.platform()`/`os.release()`）、`browser`（枚举 `chrome|edge|electron`）、`controls`（非负整数，否则 `0`）、`readback`（截断 60 字并剔除 `token/cookie/session/密码` 等子串，命中则置 `'[已脱敏]'`）。`text` 是 7 行 `key: value` 文本。
6. **日志裁剪**：`logs = logs.filter(l => l.ts >= now - 7*864e5)`，再 `logs.slice(-1200)`（保留最新）。每次写动作追加 `{ts, action, code:'OK'|错误码, brief}`。

## 四、meta 返回形状

```ts
export interface EcommerceSearchPushMeta {
  version: string                 // '1.9.80'
  offline: boolean                // true
  banner: string                  // '离线演练模式：未接千牛浏览器自动化（E7 接入），本页写操作只登记本地状态与日志，不触达真站。'
  batchModes: { id: 'all' | 'specified'; label: string }[]   // 全店在售 / 指定商品
  limits: {
    imagesMin: number             // 3
    imagesMax: number             // 9
    maxPerItemMax: number         // 9
    maxPostsMax: number           // 999
    budgetMax: number             // 1000000
    ageMinDays: number            // 1
    ageMaxDays: number            // 365
    logDays: number               // 7
    logMax: number                // 1200
    previewTtlMs: number          // 1800000
    folderListMax: number         // 500
  }
  batchStatuses: string[]         // ['running','paused','archived']
  pruneStatuses: string[]         // ['idle','scanned','await_verify','confirmed','await_readback','cleared']
  reviewModes: { id: 'original' | 'giveUp'; label: string }[]
  oldGroupActions: { id: 'park' | 'keep'; label: string }[]
  browsers: string[]              // ['chrome','edge','electron']
  screenshotNote: string          // '脱敏截图本期未接（需 E7 页面自动化）；接入后仅任务专用千牛页面、遮盖文字与图片、30 分钟后清除'
  sourceNotice: string            // '业务口径来自本地 searchpush core（E1 搬运）；面板为离线演练，不访问千牛或任何真站'
  dirs: { stateFile: string; exportDir: string }
}
```

## 五、视图合同

### 5.1 组件形态

- 组件：`src/views/EcommerceSearchPush.tsx`（默认导出 `EcommerceSearchPush`），挂到 `Ecommerce.tsx` 第五页签，按钮 `data-testid="ec-tab-searchpush"`，文案「搜推」。
- 接口访问：沿用 E6d 写法——组件内定义窄类型 `SearchPushApi` + `searchpushApi()` 取 `window.ecclaw.ecommerce`；`window.ecclaw.ecommerce` 缺失时报错显示在 `ecsp-notice`。**不在 `src/api.ts` 加方法**。
- 布局：单列两分区（`ecsp-batch-section` / `ecsp-review-section` / `ecsp-oldgroup-section` / `ecsp-prune-section` 为搜推区，`ecsp-support-section` 为支持诊断区），分区标题用 `<h3>`；不用弹窗、不用路由。
- 状态：`state | null`、`meta | null`、`notice`（`{code, text} | null`）、各表单受控字段、`prune` 局部状态。首屏并行拉 `searchpushMeta()` + `searchpushLoad()`；任何 IPC 返回 `ok:false` 一律写 `ecsp-notice`（`data-code=code`）并停止后续动作。
- 所有 `input/select` 一律受控；所有按钮点击处理器 `async`，失败不抛到 React 边界。

### 5.2 data-testid 全清单（e2e 依赖，必须一字不差）

**公共**：`ecsp-panel`、`ecsp-offline-banner`、`ecsp-notice`、`ecsp-shop-ref`、`ecsp-shop-input`、`ecsp-shop-switch`、`ecsp-reload`

**批次**：`ecsp-batch-section`、`ecsp-batch-mode`、`ecsp-batch-ids`、`ecsp-batch-images`、`ecsp-batch-max-per-item`、`ecsp-batch-max-posts`、`ecsp-batch-budget`、`ecsp-batch-save`、`ecsp-batch-error`、`ecsp-batch-list`、`ecsp-batch-row`（带 `data-batch-id`）、`ecsp-batch-plan-btn`、`ecsp-batch-pause-btn`、`ecsp-batch-resume-btn`、`ecsp-batch-archive-btn`、`ecsp-batch-remove-btn`、`ecsp-batch-plan`、`ecsp-batch-progress`（行内进度数字）

**待核对发布**：`ecsp-review-section`、`ecsp-review-list`、`ecsp-review-row`（带 `data-review-id`）、`ecsp-review-risk-note`、`ecsp-review-risk-ack`、`ecsp-review-retry-original`、`ecsp-review-give-up`、`ecsp-review-empty`

**未完成旧图组**：`ecsp-oldgroup-section`、`ecsp-oldgroup-list`、`ecsp-oldgroup-row`（带 `data-group-id`）、`ecsp-oldgroup-park`、`ecsp-oldgroup-keep`、`ecsp-oldgroup-empty`

**清理**：`ecsp-prune-section`、`ecsp-prune-age`、`ecsp-prune-materials`、`ecsp-prune-verify-blocked`、`ecsp-prune-scan`、`ecsp-prune-status`（带 `data-status`）、`ecsp-prune-preview`、`ecsp-prune-item`（带 `data-cid`）、`ecsp-prune-count`（带 `data-count`）、`ecsp-prune-confirm-count`、`ecsp-prune-confirm`、`ecsp-prune-confirm-error`、`ecsp-prune-irreversible-note`、`ecsp-prune-delete-ack`、`ecsp-prune-delete`、`ecsp-prune-delete-error`、`ecsp-prune-pending`、`ecsp-prune-await-note`、`ecsp-prune-readback-still`、`ecsp-prune-readback-gone`、`ecsp-prune-readback-result`（带 `data-state`）

**支持诊断**：`ecsp-support-section`、`ecsp-diag-task`、`ecsp-diag-code`、`ecsp-diag-controls`、`ecsp-diag-readback`、`ecsp-diag-browser`、`ecsp-diag-run`、`ecsp-diag-brief`、`ecsp-diag-brief-text`、`ecsp-diag-screenshot-note`、`ecsp-diag-log-count`、`ecsp-diag-export-logs`、`ecsp-diag-export-result`、`ecsp-clear-history`、`ecsp-clear-history-note`

### 5.3 必备行为（e2e 断言依据）

- **离线横幅**：`ecsp-offline-banner` 文案含「离线」与「不触达真站」，常驻。
- **店铺**：`ecsp-shop-ref` 显示当前 `shopRef`；`ecsp-shop-input` + `ecsp-shop-switch` 调 `searchpushSwitchShop`；切换后整页按新店重渲。
- **批次表单校验**：`mode=specified` 且 IDs 为空 → `SP_BATCH_IDS_REQUIRED`；IDs 含非数字 → `SP_BATCH_IDS_INVALID`；`images` 须为 `MIN_IMAGES..MAX_IMAGES`（3–9）、`maxPerItem` 须为 `1..MAX_POSTS_PER_ITEM`（1–9）、`maxPosts` 留空或正整数、`budget` 留空或 1..1000000（core `validMaxPoints` 上限 1e6）→ 越界/必填错报 `SP_BATCH_INVALID`。`ecsp-batch-error` 显示 `${code}：${message}` 且 `data-code=code`，失败清空 `data-code`。
- **批次行**：`ecsp-batch-row[data-batch-id]` 显示状态与 `ecsp-batch-progress` 文本 `已发 / 计划`；`ecsp-batch-plan-btn` 调 `searchpushBatchPlan` 并把续跑顺序文本（`item:…` 顺序列表，来自 core）写入 `ecsp-batch-plan`；`ecsp-batch-pause-btn`/`resume-btn`/`archive-btn` 只在合法状态可用（非法迁移后端拒 `SP_BATCH_STATE`）；`ecsp-batch-remove-btn` 仅草稿/已归档可删。
- **待核对**：`ecsp-review-risk-note` 常驻文案含「都可能重复发布」「重新生图另扣费」「提交结果不明只回查原帖」。未勾 `ecsp-review-risk-ack` 点 `ecsp-review-retry-original` / `ecsp-review-give-up` → 本地即拒并写 `ecsp-notice`（`SP_RISK_NOT_ACKED`），后端同码兜底。勾选后：重试原图 → 该行状态 `retrying`，新增一条记录；放弃等待 → `abandoned`。无 open 条目时显示 `ecsp-review-empty`。
- **旧图组**：每行 `ecsp-oldgroup-row[data-group-id]` 两个按钮：`ecsp-oldgroup-park`（暂不发布 → `parked`）、`ecsp-oldgroup-keep`（保留旧单另开任务 → `kept` 并新建一条批次草稿）；空时 `ecsp-oldgroup-empty`。
- **清理状态机**：`idle → scanned → confirmed → await_readback → cleared`，另有 `await_verify` 旁支。
  - `ecsp-prune-scan`：`age` 非法/空 → `SP_PRUNE_AGE_INVALID`；`materials` 非法 JSON 或非数组 → `SP_PRUNE_MATERIALS_INVALID`；`verifyBlocked=1` → 返回 `status=await_verify`，`ecsp-prune-status[data-status="await_verify"]`，文案含「暂停」与「验证」，`ecsp-prune-count[data-count="0"]`、不渲染 `ecsp-prune-item`。
  - 成功 → `status=scanned`，`ecsp-prune-item[data-cid]` 每条一个，`ecsp-prune-count[data-count=N]`。
  - `ecsp-prune-confirm`：核对条数与清单条数不一致 → `SP_CONFIRM_MISMATCH` 写 `ecsp-prune-confirm-error`；一致 → `confirmed`。
  - `confirmed` 时渲染 `ecsp-prune-irreversible-note`（文案含「不可撤回」）、`ecsp-prune-delete-ack`、`ecsp-prune-delete`。
  - `ecsp-prune-delete`：未勾 ack → `SP_IRREVERSIBLE_NOT_ACKED`（`ecsp-prune-delete-error`）；存在待回查 → `SP_PRUNE_AWAIT_READBACK`（`ecsp-prune-delete-error`）；否则 → `await_readback`，`ecsp-prune-pending` 显示待回查内容 ID，`ecsp-prune-await-note` 文案含「核对之前不会再删任何素材」，`ecsp-prune-preview` 清空。
  - 待回查时：`ecsp-prune-readback-still` / `ecsp-prune-readback-gone` → 结果写入 `ecsp-prune-readback-result[data-state]`（「还在」→ `still-present`，`action:'retain'`；「不在」→ `gone`，`action:'removed'`；与 §3.4 第 4 条一致），状态回 `cleared`；`ecsp-prune-pending` 清空（移入 `prune.history`）。
- **诊断**：`ecsp-diag-run` 收集 5 个输入调 `searchpushDiagnose`；`ecsp-diag-brief-text` 显示脱敏简报文本；`ecsp-diag-log-count` 显示 `流程记录 N 条（最近 7 天，最多 1200 条）`；`ecsp-diag-export-logs` 调 `searchpushExportLogs`，结果写 `ecsp-diag-export-result`（含导出文件绝对路径与条数）；`ecsp-clear-history` 调 `searchpushClearHistory`，`ecsp-clear-history-note` 常驻「仅清除历史任务记录，保留待核对发布与待回查条目」。`ecsp-diag-screenshot-note` 常驻文案含「脱敏截图」与「E7」。

### 5.4 样式

`src/styles.css` 追加 `.ecsp-*` 段（在 `.ecvk-*` 段之后）：复用 `.ecvk-panel` 的卡片/表格风格，只写布局差异（分区列、状态徽标 `data-status` 着色、横幅底色）。不引入新的全局样式变量。

## 六、验收判据

**逐条对照（每一条都必须在 `phase197` 有 `check(...)` 断言，或在诚实清单显式登记）**：

1. 第五页签可打开；`ecsp-panel`、`ecsp-offline-banner`（含「离线」「不触达真站」）、`ecsp-notice` 存在。
2. 批次：全店在售保存成功并落盘 `state.json`；`specified` 空 ID → `SP_BATCH_IDS_REQUIRED`；非数字 ID → `SP_BATCH_IDS_INVALID`；图片 0/10 → `SP_BATCH_INVALID`；预算 0 / 1000001 → `SP_BATCH_INVALID`。
3. 进度与续跑：`ecsp-batch-plan` 出现 `item:` 顺序；`pause → resume → archive` 成功；`archive → resume` 拒 `SP_BATCH_STATE`；`ecsp-batch-progress` 显示 `n / m`。
4. 待核对：未勾选风险两条路均拒 `SP_RISK_NOT_ACKED`；勾选后 `retry-original` → `retrying` 且新增一条；`give-up` → `abandoned`。
5. 旧图组：`park` → `parked`；`keep` → `kept` 且新增一条批次草稿。
6. 清理：扫描产出 `ecsp-prune-item` 与计数；`verifyBlocked` → `await_verify` 不产清单；确认条数不符拒 `SP_CONFIRM_MISMATCH`；未 ack 删除拒 `SP_IRREVERSIBLE_NOT_ACKED`；ack 删除 → `await_readback` 且 `ecsp-prune-await-note` 可见；`await_readback` 期间再次 `searchpushPruneDelete` → 拒 `SP_PRUNE_AWAIT_READBACK`；回查「还在」→ `data-state="still-present"` 且 `action="retain"`（删除未生效、素材仍在）；回查「不在」→ `data-state="gone"` 且 `action="removed"`（删除已生效）；两者在 `data-state` 上可区分，状态回 `cleared`。
7. 诊断：脱敏简报含 6 个白名单键（taskId / errorCode / version / system / browser / controls / readback 中实际存在的）；把 `token=SECRET-TOKEN-123` 喂进任务号与错误码后，简报文本不出现 `SECRET-TOKEN-123` 原文（脱敏）；导出日志落盘到 `exports/logs-<ts>.json` 且 `count` 与 `ecsp-diag-log-count` 一致。
8. 日志上限：状态内预置 1300 条日志（含 5 条 8 天前）→ 读取后 `count=1200` 且早于 7 天的条目不存在。
9. 持久化：操作后重新 `searchpushLoad`（reload 按钮 / 重启）批次、待核对、待回查仍在。
10. 店铺隔离：切到 `shop-b` 列表清空；切回默认店数据仍在。
11. 清除本店历史：归档批次与 logs 消失，`reviews` 与 `prune.pending` 保留（`ecsp-clear-history-note` 常驻）。
12. 零外呼：面板不加载 `runtime.cjs`、不发起网络请求（套件对 `taobao.com / alicdn.com` 请求计数为 0；`resources/platform-packages/searchpush/` 下只有 `core/*.cjs` 与 `contracts.cjs` 被引用）。
13. 门禁全绿：§7 全部步骤达到期望值。

### 6.1 诚实清单（必须原样写进 ec-6-report.md）

- 离线面板：起跑批次/删除素材只登记本地状态与日志，未验证真实千牛提交、删除、回查。
- 脱敏截图未实现（需 E7 页面自动化）。
- 「回查」由用户在本地回报（面板不抓千牛素材页）。
- 批次进度不是真实发布进度（本地状态机 + 本地记录）。
- 界面为 DOM 断言，未逐像素肉眼验收。
- core 函数未经真实页面状态驱动，仅以离线数据探针验证。

## 七、门禁执行顺序

1. `pnpm typecheck` → RC=0，日志 `C:\Temp\ecclaw-verify\e6e-typecheck.log`
2. `npx electron-vite build` → RC=0，日志 `C:\Temp\ecclaw-verify\e6e-build.log`
3. `node tools/run-gui-suites-selftest.cjs` → 期望 PASS 219 / FAIL 0
4. `node tools/ecommerce-selftest.cjs` → 期望 PASS=1469 FAIL=0 WARN=3
5. `node tools/suites/phase197-ecommerce-searchpush-ui-e2e.cjs`（单跑）→ 期望 FAIL=0，日志 `C:\Temp\ecclaw-verify\e6e-phase197.log`
6. L1 全量（后台跑，写 ack 文件登记 `task_id` 与 `until_ms`）→ 日志 `C:\Temp\ecclaw-verify\e6e-l1.log`
7. `node tools/regress-diff.cjs <E6d 基线 gui-summary.txt> <本轮 gui-summary.txt> --related=... --logs=... --prefix=run…` → 期望 `DIFF_RC=0`
8. 三份台账（`docs/ecommerce-integration/ec-6-report.md` §十、`docs/relay/c46-gate-baseline.md` §三十九、`task.md` 第二百二十七阶段）数字当场盘上回读 + 回读复核
9. `handoff-ecclaw-ecommerce-e6e-2026-12-23.md`（仓库根，gitignored）+ 最终回答（非技术简述 + 一句话接力 prompt）
