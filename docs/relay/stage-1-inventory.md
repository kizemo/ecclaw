# C42 环 1 · 取证复现（F-01 修法设计 + R-01 批量上下文复现）

- 链 ID：`relay-chain-20261208-171434` · 链标签 `[1208-1714]`
- 环次：`relay-01of04`（stage 1）· session `db5c18c4-3967-4041-9aa3-d2be7a180416`
- 目标批次：`docs/plan-relay-next38.md`（C42）· 上游输入 = C41 链 `blocked_on` 6 条未结项
- 产物件：`docs/relay/stage-1-inventory.md`（本件）· C41 同名件已**复制**归档为 `docs/relay/stage-1-c41-inventory.md`（原件未删）
- 本环写集：`docs/relay/stage-1-inventory.md` · `docs/relay/stage-1-c41-inventory.md` · 台账补丁 · 下一环 prompt 文件；**零产品码 / 零工具码改动**

---

## 0. 结论摘要

| 项 | 结论 |
| --- | --- |
| F-01（夹具实例缺口） | **成立且可修**：`phase182`/`phase183` 被归入 REAL 族，REAL 实例**不注入**夹具 env ⇒ 每轮全量稳定复现 **21 条假红**（本环实测再次复现，见 §3） |
| `launch-sandbox-instance.cjs` 可复用性 | **成立**：支持「独立 CDP 端口 + 独立 user-data + 虚拟桌面」⇒ 9245 / 9246 专用夹具实例可直接复用既有库，无需新起装置 |
| F-01 修法 | **声明式夹具实例族**（第 4 张表 + 跑批器起停专用实例），产品码零改动、覆盖不减（裁定沿用计划书 B33 代裁决①） |
| R-01（phase100 批量抖动） | **本环未复现**：单跑 P19/F0、本轮全量批次窗口 P19/F0（C41 曾复现 P3/F6，原始 log 存证在案）⇒ 归属 **既有抖动（harness 时序脆弱）**，**非产品缺陷** |
| R-01 修法 | **断言加固（只增）**：加 UI 就绪门 + 断言 click 生效 + `wb-back` 取值 null-safe；**不放宽、不删改**任何既有断言 |
| R-23（phase67 仓外夹具漂移） | **仍然存在且加剧**：3 个仓外绝对路径中 **2 个已不存在**；本链**不修**，如实登记 |
| 本轮全量跑批 | **成功产出**：110 套 / **PASS=3244 / FAIL=21 / SKIP=5**；21 条红**全部**落在 phase182(7)+phase183(14) 两个套件内 |
| 真回归 | **0 条**（phase100 本轮绿；phase67/phase96 与 C23 同为 PASS 口径差异，FAIL 恒 0） |

> 判定口径：红点归属四档 = 真回归 / 环境性 / 既有抖动 / 套件新增（沿用 C41 环 1 口径）；AGENTS.md:18 的「单跑复核」义务已履行。

---

## 1. 台账与锁校验（开工前）

| 项 | 实测值 |
| --- | --- |
| `docs/relay.json` | `status=running` · `current_stage=1` · `max_stages=4` · `next_session_id=db5c18c4-…0416` ⇒ 三项校验全过 |
| 台账 sha256（开工时） | `B086FB5D58278B695EDE0C7EFCAE77FCE422FA82C24F01D4DBA67C7AAC09E0D9` |
| 链锁 | `LOCK_STATE state=LIVE holder=db5c18c4-3967-4041-9aa3-d2be7a180416 stage=1`；本环 renew 两次（17:18:25 · 17:29:40，TTL 1800 s） |
| 跑批器锁 | `C:/Temp/ecclaw-verify/gui-runner.lock` **不存在** ⇒ 无并发跑批 |
| 端口（跑批前） | 9223 / 9231 / 9234 / 9238 / 9245 / 9246 / 9247 **全部空闲**（netstat 零命中）⇒ 不碰用户已开着的实例 |
| 构建一致性 | `find electron src -type f -newer out/main` **零命中** ⇒ `out/` 与源码一致，无需重建 |
| 工作树（开工时） | 5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）**不提交也不删**；本链新增 3 项（`docs/plan-relay-next38.md` · `docs/relay.json` · `docs/relay/stage-1-c41-inventory.md`） |

---

## 2. F-01 取证（跑批装置夹具实例缺口）

### 2.1 三表实测

`tools/run-gui-suites.cjs` 的表定义（源码位置）：

| 表 | 定义位置 | 成员 | 实例契约 |
| --- | --- | --- | --- |
| SELF | `run-gui-suites.cjs:78-81` | 13 个（phase98/99/100/102/103/105/106/127/128/130/132/133/135） | 套件**自己起**沙箱实例（phase100 用 9234 + 独立 user-data） |
| ISOLATED | `run-gui-suites.cjs:84-86` | 6 个（phase88/89/92-gui/93-gui/93-r2-gui/94-snap） | 跑批器起**一个**隔离实例 @9231，全族共用，套件只连 CDP |
| REAL | 兜底式（`!SELF && !ISOLATED`） | **91** 个（实测 `--list` 口径） | 连**真实 profile** 实例：优先复用用户 9223，否则自起 @9238 |

**实测结论 ①**：`phase182-image-assistant-e2e.cjs` 与 `phase183-commerce-penalty-e2e.cjs` **既不在 SELF 也不在 ISOLATED** ⇒ 被兜底式归入 **REAL 族**（本轮跑批日志实测两套件的抬头即 `（真实 profile）`）。`phase184-workbench-entries-e2e.cjs` 同属 REAL 族，但它**自带实例**（自建 user-data + CDP 9247），所以不受 REAL 实例状态影响 ⇒ 本轮 P27/F0。

### 2.2 夹具 env 未注入（根因）

- 产品侧读取点（主进程，**进程启动时读取**，故必须由实例的启动环境携带）：
  - `electron/main/browser-image-assistant.ts:76` —— `isFixtureSearchPage()`：`ECCLAW_IMAGE_ASSISTANT_FIXTURE !== '1'` ⇒ 本机回环 `/search` **不被当搜索页**；同文件 `:102` `isAllowedImageUrl()` 的 fixture 分支同样关着。
  - `electron/main/browser-commerce-penalty.ts:71` —— `ECCLAW_COMMERCE_PENALTY_FIXTURE !== '1'` ⇒ 本机回环 `/commerce-fixture` **不进电商处罚检测**。
- 跑批器给 REAL 族套件的环境变量（`run-gui-suites.cjs:1105-1109`）= `{...baseEnv, ECCLAW_CDP_PORT, ECCLAW_HOST_BRIDGE_FILE}`；`baseEnv`（`:932-938`）= `{...process.env, ECCLAW_SANDBOX:'1', ECCLAW_LOCAL_PACKAGES_DIR}`。
  ⇒ **两处都不含 `ECCLAW_IMAGE_ASSISTANT_FIXTURE` / `ECCLAW_COMMERCE_PENALTY_FIXTURE`**（全仓 grep 仅命中产品侧读取点与两套件注释，无任何跑批器注入点）。
- **实测结论 ②**：REAL 实例不注入夹具 env ⇒ 两套件连的是普通（非夹具）实例 ⇒ 夹具页不可达 ⇒ 断言批量假红。**每轮全量稳定复现 21 条**（本环 §3 再次实测）。

### 2.3 `launch-sandbox-instance.cjs` 可复用性

`tools/lib/launch-sandbox-instance.cjs` 现有能力（源码核对）：

| 能力 | 位置 | 对 F-01 的价值 |
| --- | --- | --- |
| `launchSandboxInstance({port, desktopName, downloadsDir, userDataDir, localPackagesDir, timeoutMs})` | `:48-98` | **独立 CDP 端口 + 独立 `--user-data-dir` + 独立虚拟桌面**（不抢前台，铁律 15）⇒ 9245 / 9246 专用夹具实例**可直接复用** |
| `waitForCdpTarget(port, matcher)` | `:108-129` | 等实例就绪 |
| `stopSandboxInstance(pid)` / `stopSandboxPort(port)` | `:132-168` | 只杀自己起的实例（按 pid / 按调试端口），不误杀用户实例 |
| `resetTempDir(dir)` / `ensureTempDir(dir)` | `:171-213` | user-data 复位；临时产物只落 `C:/Temp/ecclaw-verify`（铁律 5） |
| 启动器 | `tools/start-sandbox-electron.ps1` | `CreateProcess(env=NULL)` ⇒ **实例继承跑批器进程环境** ⇒ 夹具 env 必须**只**注入到该实例 |

**实测结论 ③**：可复用。唯一需要补的口子是「**只给这一个实例**加 env」——现有 API 没有 env 注入口（`localPackagesDir` 是写 `process.env` 的特例，属全局副作用）。修法见 §6。

---

## 3. 本轮全量跑批（实测）

| 项 | 实测 |
| --- | --- |
| 命令 | `node tools/run-gui-suites.cjs`（无参 = 全量，独占跑批锁） |
| run 目录 | `C:/Temp/ecclaw-verify/runs/2026-12-08T09-18-24-341Z-547288` |
| `gui-summary.txt` sha256 | `4d491dbccd56749b0b39dd8bf6065033eda21305a83ca8cb2c596a0ca1061675` |
| 计数 | **110 套 / PASS=3244 / FAIL=21 / SKIP=5** |
| 红点分布 | **phase182 = 7 条**（`取图返回成功 not-eligible` · `新增图片节点≥1 added=0` · `新建了画布文档 before=235 after=235` · `画布里有图片节点 nodes=0` · `图片节点带 mediaCode` · `图片像素尺寸可读` · `无商品图页原因是 no-cards`）；**phase183 = 14 条**（处罚① 状态/域族/riskType/reason/severity/notice 全 null + UI 三条 + 处罚② 三条 + 风险③ 两条）⇒ **合计 21 条 = 夹具钩子未启用的环境性假红** |
| 其余完整性 | ZERO=0 · 缺段=0 · 豁免=10（ENV_MISS）· SKIP_HEAVY=0 · phase184=P27/F0 · phase100=**P19/F0** |
| 跑批器退出码 | 1（= 存在红点，非崩溃；summary 已完整落盘） |

### 逐套差分（C23 基线 → 本轮）

差分器：`C:/Temp/ecclaw-verify/c41-stage1-delta.cjs`（只读紧凑差分器，C41 留存）

| 项 | C23 基线 | 本轮 |
| --- | --- | --- |
| 套件数 | 107 | 110（新增 phase182 / phase183 / phase184） |
| PASS / FAIL / SKIP | 3202 / 0 / 4 | 3244 / 21 / 5 |
| sha256 | `4be18d8f…58e7` | `4d491dbc…1675` |
| 计数变化套件 | — | `phase50` 39→46 · `two-stage` 2→10（断言增强，C38/C40 交付）· `phase67` 17→8（PASS 减，FAIL 恒 0，ENV_MISS 豁免）· `phase96` 60/0/1→59/0/2（条件断言跳过顶替一条 PASS） |
| 新增红点套件 | — | **无**（21 条红全在「本轮新增套件」phase182/phase183 内） |
| `phase100` | 19/0/0 | **19/0/0**（本轮绿 ⇒ R-01 未复现） |

---

## 4. R-01 取证（phase100 `null.disabled` 抖动）

### 4.1 C41 的失败签名（原始 log 存证）

`C:/Temp/ecclaw-verify/runs/2026-12-08T08-23-14-979Z-108996/gui-phase100-e2e.log`（C41 全量轮）：

```
[*] PASS 初始无标签页 · n=0
[*] FAIL 初始显示首页磁贴
[*] PASS 首页不占 viewport
[*] FAIL 「+」开出一个标签页 · n=0
[*] FAIL 新标签是 about:blank · url=undefined
[*] FAIL 空白新标签显示快捷入口首页
[*] PASS 空白新标签不占 viewport
[*] FAIL 空白新标签磁贴数=14 · n=0
[*] FAIL 地址栏不露 about:blank（留空） · got=null
e2e 崩溃：… TypeError: Cannot read properties of null (reading 'disabled')
    at F:\soft\00selfmade\ecclaw\tools\suites\phase100-e2e.cjs:88:34
断言合计：3 PASS / 6 FAIL / 0 SKIP
```

### 4.2 静态根因定位（读源码）

`tools/suites/phase100-e2e.cjs`：

- `:53-57` 起实例 → `waitForCdpTarget` → connect → **固定 `sleep(1200)`** → `:70` `click('act-desktop')`（点击助手**找不到按钮时返回 false，但返回值从不被断言**）。
- 失败 log 里 `window.ecclaw.host.tabs()` **返回了 0**（preload 存活）而所有工作台 DOM 查询（`wb-home` / `wb-tab-add` / `wb-back`）**全部为空** ⇒ **React 外壳尚未挂载**，第一次点击是**静默 no-op**，其后 6 条断言连环失败。
- `:88` `document.querySelector('[data-testid="wb-back"]').disabled` —— 元素不存在时**直接解引用 null** ⇒ 硬崩（把「UI 没就绪」放大成「套件崩溃」，后续断言全部不再执行）。

⇒ **套件侧三处脆弱点**：(a) 无 UI 就绪门；(b) 点击失败被静默吞掉；(c) null 解引用崩溃。**产品侧无缺陷证据**：凡是套件等到 UI 就绪的运行，19/19 全绿。

### 4.3 复现尝试（本环实测，诚实登记）

| 复核 | 命令 / 上下文 | 结果 | 结论 |
| --- | --- | --- | --- |
| 单跑 | `node tools/run-gui-suites.cjs phase100`（run `…T09-17-50-214Z-532936`） | **P19 / F0 / S0** | 单独跑不复现 |
| 全量批次窗口 | `node tools/run-gui-suites.cjs`（run `…T09-18-24-341Z-547288`） | **P19 / F0 / S0** | **本轮全量批次窗口亦不复现**（C41 同口径曾 P3/F6） |
| 就绪时延探针（idle） | `C:/Temp/ecclaw-verify/c42-stage1-readiness-probe.cjs`（4 次冷启动，逐次**先验端口已死**再起实例） | 启动→CDP 目标可见 11132–11375 ms；目标可见→`act-desktop` 出现 **3–11 ms**；启动→外壳就绪 11142–11381 ms | 常态下「目标可见」时外壳**已就绪**，就绪余量充足 |
| 就绪时延探针（contended） | 同上，另开 **3 个 Electron 实例常驻**（模拟批次上下文） | 启动→外壳就绪 11287–11551 ms；外壳就绪余量 3–13 ms；无陈旧浏览器复用（stale=0） | **简单资源竞争未复现**该时序 |

> 探针 v1（`c42-stage1-readiness-probe.cjs` 首版）测得 3–10 ms，与「冷启动 11 s」自相矛盾 ⇒ 经复核为**端口上残留实例**导致的假读数，已作废；v2 加了「每次起实例前证明端口已死 + 比对 browser ws id」的守卫后数据才可用。此事记在案，避免后人误用 v1 结论。

### 4.4 R-01 裁定

- **归属 = 既有抖动（harness 时序脆弱），非产品缺陷**。
- 依据：① 产品侧证据缺席（UI 就绪时 19/19 全绿）；② 失败签名只可能由「外壳未挂载 + 静默 no-op 点击 + null 解引用」产生；③ 本环 8 次受控启动（4 idle + 4 contended）都落在就绪余量充足的区间，**本轮无法按需复现**；④ C41 的失败 log 是唯一现场存证。
- **诚实口径**：R-01 **本轮未复现**；下文 §7 的加固是**防御性**的（把「崩溃」变成「确定性失败」并把「点击没生效」显式断言出来），**不能声称已消除该抖动**；真正的验证在环 3 的全量复跑。

---

## 5. R-23 核对（phase67 仓外夹具路径漂移）

`tools/suites/phase67-e2e.cjs` 的仓外绝对路径与**本轮实测存在性**：

| 路径 | 用途 | 本轮实测 |
| --- | --- | --- |
| `F:/soft/v0.4-话术质检报告-2026-07-06.docx`（`:154`） | 旧 C23 基线路径 | **已不存在** ⇒ phase57/58/60/61/62/63 六套 ENV_MISS 豁免 |
| `F:/soft/01design/ckeditor5-48.4.0/…/CKEditor5.PFO.Sample.Recognition_of_Achievement.docx`（`:104`） | 正例 docx | **已不存在** ⇒ phase67 本轮 ENV_MISS 豁免（PASS 17→8） |
| `F:/soft/00selfmade/cpp-handbook/…/memboard.docx`（`:105`） | 负例 docx | **存在** |

- 另：`phase64/65/66` 引用的 `F:\soft\02office\rime\…\Inside Spirit X3.pptx` 本轮同样缺失（ENV_MISS）。
- 与 C23 基线相比：**豁免套件集合仍为同样 10 套**（phase57–67），FAIL 恒 0 ⇒ **口径无变化**；但 phase67 的**断言覆盖已从 17 条掉到 8 条**（漂移加剧）。
- **裁定：本链不修**（计划书 §环 1 第 3 条「默认不在本链修，如实登记即可」）⇒ 登记为**未结项**，移交后续批次（修法方向：仓外绝对路径收敛到仓内 `tools/fixtures/`）。

---

## 6. F-01 最小修法设计（声明式夹具实例机制 · 交环 2 实施）

> 目标（计划书 §环 2 + B33 代裁决①）：**覆盖不减**（两套件仍在 L1 批次口径内）、**产品码零改动**、改动只落在 `tools/`、默认关闭不影响其它套件与既有三表。

### 6.1 数据结构（跑批器内新增第 4 张表）

```js
/* 声明式夹具实例族（C42 · F-01）：套件声明所需 env / CDP 端口；跑批器据此起停专用实例 */
const FIXTURE_INSTANCES = [
  { key: 'phase182', env: { ECCLAW_IMAGE_ASSISTANT_FIXTURE: '1' }, port: 9245 },
  { key: 'phase183', env: { ECCLAW_COMMERCE_PENALTY_FIXTURE: '1' }, port: 9246 }
]
```

- 成员按 `suiteKey()`（去 `-e2e.cjs` 后缀）与套件表对齐 ⇒ 该族套件**从 REAL 族移出**（REAL 91→89，FIXTURE 2），其余套件归属**逐条不变**。
- `--list` 增加一行 `FIXTURE(2): phase182, phase183`；`--only=fixture` 可单跑该族。
- **默认关闭口径**：产品侧两个夹具钩子**默认关**（`!== '1'` 即不生效），跑批器**只**给本族专用实例注入 env ⇒ 其它套件 / 其它实例 / 真实 profile **一律不受影响**。
- **急停开关（建议）**：`ECCLAW_FIXTURE_INSTANCES=0` ⇒ 跳过本族（并在日志显著标注「夹具实例族已关闭 ⇒ phase182/phase183 预期红」），避免装置故障时整轮不可跑。

### 6.2 实例生命周期（跑批器职责）

对每条声明（顺序写在 ISOLATED 族之后、REAL 族之前）：

1. `precleanPort(port, '夹具实例自起前', {record: recordPortResidue})` —— 与 ISOLATED 族同款端口预检。
2. `resetTempDir(C:/Temp/ecclaw-verify/l1-fixture-<key>-userdata)` → `launchSandboxInstance({ port, desktopName:'ecclaw-t'+port, downloadsDir, userDataDir, localPackagesDir })`（**复用既有库**，零新增装置）。
3. 套件环境 = `{...baseEnv, ...entry.env, ECCLAW_CDP_PORT: String(port)}` ⇒ 套件**只连 CDP、不自己起实例**（与 ISOLATED 族同契约；两套件源码本来就按 `ECCLAW_CDP_PORT` 读端口，**无需改套件**）。
4. `finally`：`stopSandboxInstance(pid)` + `releasePortWithFallback(port)` + `recordPortResidue(...)` ⇒ **端口与进程零残留**（环 4 要核「跑批后 9245/9246/9223 无残留监听」）。
5. 端口占用 / 起实例失败 ⇒ **fail-closed**：该族套件记红并写明原因，**不得**静默跳过（否则又是假绿）。

### 6.3 env 注入口径（关键取舍）

- 现状：`launchSandboxInstance` 没有 env 注入口；`localPackagesDir` 是写 `process.env` 的特例（全局副作用）。
- 建议：**给 `launch-sandbox-instance.cjs` 增一个可选 `env` 参数**（追加式、向后兼容、默认不传 ⇒ 现有调用方行为逐字不变），把 `{...process.env, ...opts.env}` 传给 powershell 子进程 ⇒ **只有该实例**带夹具 env，**不污染跑批器进程环境**、不外溢到 REAL / ISOLATED 实例。
- 备选（不推荐）：在调用前后手工 set/restore `process.env` —— 能work但属全局可变状态，且窗口期内其它 spawn 理论上会继承。

### 6.4 预期效果（交环 3 验收）

| 套件 | 修前 | 修后预期 |
| --- | --- | --- |
| `phase182-image-assistant-e2e.cjs` | P7 / F7 | **P14 / F0**（C38 夹具口径单跑实测值） |
| `phase183-commerce-penalty-e2e.cjs` | P3 / F14 | **P17 / F0**（C38 夹具口径单跑实测值） |
| 合计 | FAIL=21 | **FAIL=0**（全量 L1 目标绿线） |

> 取值来源：C41 环 1 §7 单跑复核记录（`docs/relay/stage-1-c41-inventory.md:118-119`）—— 均为**手工起夹具实例**单跑所得，本链要把它固化成**跑批器可机检口径**。

### 6.5 环 2 写集（每个文件对应 C41 未结项）

| 文件 | 改动 | 对应 C41 未结项 |
| --- | --- | --- |
| `tools/run-gui-suites.cjs` | 新增 FIXTURE 族表 + 起停循环 + `--list`/`--only` 支持 | F-01 |
| `tools/lib/launch-sandbox-instance.cjs` | **只增**可选 `env` 参数（默认不传 ⇒ 行为不变） | F-01（env 只注入专用实例） |
| `tools/suites/phase100-e2e.cjs` | **只增**就绪门 + click 生效断言 + `wb-back` null-safe | R-01 |

**不改**：`docs/relay/*.ps1` · `AGENTS.md` · `CLAUDE.md` · `docs/relay/relay-runtime.json` · `electron/preload/**` · `electron/main/canvas/**` · 宿主 MCP 工具面（恒 27）· `package.json` 依赖字段 · 门禁阈值与白名单 · `phase182`/`phase183` 套件源码（**不需要改**）。

---

## 7. R-01 最小修法设计（断言加固 · 交环 2 实施）

判为既有抖动 ⇒ **只做断言加固，不动产品码**；原则：**只增不放宽不删改**（既有断言的语义与期望值一字不动）。

| # | 位置 | 加固（只增） | 目的 |
| --- | --- | --- | --- |
| 1 | `phase100-e2e.cjs` connect 之后 | 加**就绪门**：轮询 `[data-testid="act-desktop"]` 存在（上限 15 s） | 消除「外壳未挂载即断言」 |
| 2 | 就绪门之后 | 加**断言**：就绪门未通过 ⇒ 新增一条 FAIL「工作台外壳未就绪」并**停止后续断言**（fail-closed，不产生误导性连锁红） | 把静默 no-op 变显式失败 |
| 3 | `click('act-desktop')` 之后 | 加**断言**：点击助手返回 true（新增断言） | 点击没生效不再是静默 |
| 4 | `:88` `wb-back` 取值 | 取值改 null-safe（元素缺失 ⇒ `null`）⇒ 断言 `=== true` 仍**原样保留** | 「UI 没就绪」从**崩溃**降为**确定性 FAIL** |

- **不放宽**：既有 19 条断言的期望值与语义一字不改；`disabled === true` 仍是 `true` 才算过。
- **不改产品码**：不动 `electron/**` 任何一行。
- **诚实口径**：加固后**仍可能出现**一条新的失败（UI 长时间不就绪）——那时是**真信息**（而不是崩溃），不再污染后续断言。
- **验收**：环 2 定向复跑 phase100（≥3 次）全绿；环 3 全量跑批 phase100 = P19/F0。

---

## 8. 诚实口径声明

- 本环**跑过 1 次全量 L1**（110 套，独占跑批锁，无并发）+ **1 次单跑 phase100** + **8 次受控冷启动探针**；**未**跑任何门禁项（capture .ps1 / .cjs / fixture-guard / GUI 自测 / regress-diff / chain-guard / wiring-check / typecheck / build / MCP 计数）—— 门禁属环 4 职责。
- 本环**零产品码改动**：未触碰 `electron/`、`src/`、`resources/`、`package.json`、preload、MCP 工具面（恒 27）、门禁阈值与白名单；**零工具码改动**；未跑真站套件（`phase3s`/`phase3q` 仓内零命中）；未改用户真实 profile 数据；未做任何 git 写操作。
- **R-01 本轮未复现**：全量批次窗口与单跑均 P19/F0；上文 §7 的加固是防御性的，**不声称已消除抖动**。
- 本轮 summary **不是「全绿新基线」**：21 条红仍全部来自 F-01（夹具钩子未启用）；C23 基线件（107 套 / 3202 / 0 / 4，sha256 `4be18d8f…58e7`）**未被改动**，仍是唯一「全绿」历史基线。
- 临时产物只落 `C:/Temp/ecclaw-verify/`（探针 `c42-stage1-readiness-probe.cjs`、本轮 run 目录）；仓内只新增 `docs/relay/stage-1-c41-inventory.md` 与本件。

---

## 9. 移交环 2（必做清单）

1. 实现 §6 的声明式夹具实例机制（`tools/run-gui-suites.cjs` + `tools/lib/launch-sandbox-instance.cjs` 只增 `env` 参数）。
2. 实现 §7 的 R-01 断言加固（`tools/suites/phase100-e2e.cjs`，只增）。
3. 定向复跑：phase182 / phase183（夹具口径）⇒ P14/F0、P17/F0；phase100 连跑 ≥3 次 ⇒ 全绿。
4. `pnpm typecheck` RC0；`tools/run-gui-suites-selftest.cjs` 与 `tools/fixture-guard.cjs` 自测仍全绿；MCP 工具数恒 27。
5. **不**改：`docs/relay/*.ps1` · `AGENTS.md` · `CLAUDE.md` · `relay-runtime.json` · preload · 画布 · 宿主工具面 · 门禁阈值与白名单 · `package.json` 依赖字段；**零新增依赖**；**禁** `git add -A` / `git add .`；链环**零 git 写**。
6. 环 3 才做全量 L1 复跑与新基线落盘（`docs/relay/l1-baseline-2026-12-08.md`，逐套计数 + sha256 + run 目录）；若仍有红点 ⇒ 如实登记并写 `blocked`，**不得伪造全绿基线**。

---

## 10. 台账与锁处置（本环末）

见本环末尾的台账 patch 记录（C42 `stage1-append` / `stage1-done` 两笔，经 `docs/relay/relay-ledger.ps1` 闸门，append-only）；链锁在起下一环时由 spawn 驱动转交。
