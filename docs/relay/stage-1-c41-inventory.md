# C41 环 1 · 取证裁定（L1 全量回归基线刷新与累积回归差分判定）

- 链 ID：`relay-chain-20261208-161945` · 链标签 `[1208-1619]`
- 环次：`relay-01of04`（stage 1）· session `fbf5bad8-b7a6-4bac-b21e-74b2be1a04d2`
- 目标批次：`docs/plan-relay-next37.md`（C41）
- 产物件：`docs/relay/stage-1-inventory.md`（本件）
- 本环写集：`docs/relay/stage-1-inventory.md` + 台账补丁 + 下一环 prompt 文件；**零产品码改动**

---

## 0. 结论摘要

| 项 | 结论 |
| --- | --- |
| C23 基线保全 | **成立**：107 套 / PASS=3202 / FAIL=0 / SKIP=4，逐套复算与 task.md、README 记录逐字相等，sha256 `4be18d8f…58e7` |
| 本轮全量跑批 | **成功产出** summary：110 套 / PASS=3228 / FAIL=27 / SKIP=5（3 个套件有红） |
| 红点总数 | 27 条，全部落在 3 个套件内（phase100 6 条、phase182 7 条、phase183 14 条） |
| 真回归 | **0 条**（详见 §6 归属表；3 个红套件全部单跑复核后归为环境性 / 既有抖动 / 套件新增） |
| 移交判定 | **环 2 无真回归可修** ⇒ 按目标书 §② 末句「若环 1 未证实任何真回归则写 blocked 停链并如实记录」处理 |
| 附带发现 | 跑批装置对 `phase182`/`phase183` 的**夹具钩子实例缺口**（见 §6 F-01），属跑批器装置问题、非产品码缺陷；是否纳入下一批由人工裁决 |

> 判定口径：红点归属四档 = 真回归 / 环境性 / 既有抖动 / 套件新增。本环只出证据与判定表，**零产品码改动**。

---

## 1. 台账与锁校验（开工前）

| 项 | 实测值 |
| --- | --- |
| `docs/relay.json` | `status=running` · `current_stage=1` · `max_stages=4` · `next_session_id=fbf5bad8-…4d2` |
| 台账 sha256（开工时） | `FA6B09CCCB7FB02529033AD6DF5444491EE84A20124C960149445B9DB2F69105` |
| 链锁 | `LOCK_STATE state=LIVE holder=fbf5bad8-b7a6-4bac-b21e-74b2be1a04d2 stage=1`（开工后 renew 两次，末次 16:35:43） |
| 跑批器锁 | `C:/Temp/ecclaw-verify/gui-runner.lock` **不存在** ⇒ 无并发跑批 |
| 端口（跑批前） | 9223 / 9231 / 9238 均空闲 |
| 构建一致性 | `out/` 产物时间 12:27:32 晚于全部 `electron/` `src/` 源文件；`find electron src -type f -newer out/main` 零命中 ⇒ 构建与源码一致，无需重建 |
| 工作树（开工时） | 仅 7 项 untracked：`docs/plan-relay-next37.md` · `docs/relay.json` · `electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`（**链前遗留，不提交也不删**） |

## 2. C23 基线保全复核（逐套复算，只读）

审计器（只读，不改任何仓内文件）：`C:/Temp/ecclaw-verify/c41-stage1-summary-audit.cjs`

| 项 | 实测 |
| --- | --- |
| 基线件 | `C:/Temp/ecclaw-verify/c23-stage5/l1/gui-summary.txt` |
| sha256 | `4be18d8f2718ca3f51eee42b30a2e83d11c5e931a9faeab7f09558e9ecd958e7` |
| 字节 | 6009 |
| 逐套复算 | **107 套 / PASS=3202 / FAIL=0 / SKIP=4** |
| 零断言套件 | 0 |
| SKIP 分布 | phase89 S1 · phase95 S2 · phase96 S1 |
| 豁免套件（class=ENV_MISS） | 10 套（phase57/58/60/61/62/63/64/65/66/67） |

**结论**：C23 基线**成立**，与 `task.md` / `README` 记录逐字相等。基线件已复制到本轮 run 目录（`baseline-c23-summary.txt`）防 `C:/Temp` 被清。

**旁证（同链更早一轮，不作基线）**：`c23-stage4/l1/gui-summary.txt` = 107 套 / 3200 PASS / **1 FAIL** / 5 SKIP，sha256 `e3303a7febdf93af168c967f07da61b023fd76a531d74f2dd40cfff7e3a87474`；唯一红点 `poll-subscribe-e2e.cjs FAIL=1`（ENV_MISS 豁免族）。该件**不作基线**，如实登记。

## 3. 套件表与真站套件核验

| 项 | 实测 |
| --- | --- |
| `tools/suites/` 文件数 | 111 |
| 跑批器三表划分（实测） | **SELF(13) + ISOLATED(6) + REAL(91) = 110 套**（`approval-watcher.cjs` 在仓但不在三表 ⇒ 不参与跑批） |
| 真站套件 | `phase3s` / `phase3q` **仓内零命中**（全 tools 目录仅 `phase3r-e2e.cjs:426` 注释提及 phase3q）⇒ 全量跑批天然不碰真站套件 |

## 4. 本轮全量跑批

| 项 | 实测 |
| --- | --- |
| 命令 | `node tools/run-gui-suites.cjs`（无参 = 全量，独占跑批锁） |
| 窗口 | 16:23 启动 → 16:54 完成 |
| run 目录 | `C:/Temp/ecclaw-verify/runs/2026-12-08T08-23-14-979Z-108996` |
| 产出 | `gui-summary.txt`（sha256 `1c3603f636fbaa8553e42e3d727221a41cc0a11229b3fa2e720729b3a8eb60bd`）+ 110 个 `gui-*.log` + `gui-run-scope.json` |
| 计数 | **110 套 / PASS=3228 / FAIL=27 / SKIP=5**（3 个套件有红） |
| 完整性 | ZERO=0 · 缺段=0 · 豁免=10 · SKIP_HEAVY=0 |
| 跑批器退出码 | 1（= 存在红点，非崩溃；summary 已完整落盘） |

## 5. 逐套差分（C23 基线 → 本轮）

差分器：`node tools/regress-diff.cjs`（既有工具，`--logs` 指本轮 run 目录）+ 只读紧凑差分器 `C:/Temp/ecclaw-verify/c41-stage1-delta.cjs`

| 类别 | 套件 | 基线 → 本轮 | 判读 |
| --- | --- | --- | --- |
| 套件新增 | `phase182-image-assistant-e2e.cjs` | 不存在 → P7/F7/S0 | C38 新增套件（离线夹具族） |
| 套件新增 | `phase183-commerce-penalty-e2e.cjs` | 不存在 → P3/F14/S0 | C38 新增套件（离线夹具族） |
| 套件新增 | `phase184-workbench-entries-e2e.cjs` | 不存在 → P27/F0/S0 | C38 新增套件（本轮即绿） |
| 新增红点 | `phase100-e2e.cjs` | P19/F0 → P3/F6 | 同名数不同 ⇒ **必须单跑复核**（AGENTS.md ②′）→ §7 复核为绿 ⇒ 既有抖动 |
| PASS 减 / FAIL 未增 | `phase67-e2e.cjs` | P17/F0 → P8/F0 | 断言未跑到（夹具缺失提前退出），FAIL 恒 0 ⇒ 环境性（ENV_MISS 豁免族） |
| PASS 减 / FAIL 未增 | `phase96-e2e.cjs` | P60/F0/S1 → P59/F0/S2 | PASS+SKIP 恒为 61 ⇒ 条件断言跳过，非回归 |
| 改善 | `phase50-e2e.cjs` | P39 → P46 | 计数上移 |
| 改善 | `two-stage-e2e.cjs` | P2 → P10 | 对应 commit `cd3bbc4`（C40 环 3 新增 129 行断言） |
| SKIP 变化 | `phase96-e2e.cjs` | SKIP 1 → 2 | 同上 |
| class 变化 | `phase100-e2e.cjs` | class `-` → `FAIL` | 同新增红点条目 |
| 差分器「待单跑复核清单」 | phase100、phase67（2 项） | — | 均已按 §7 完成单跑复核 |

**全量逐套差分表**（基线 107 套 + 本轮新增 3 套，共 110 行）见文末附录（由只读脚本生成）。

## 6. 红点归属初判表（每条红点按四档归属）

判读依据 = `AGENTS.md` 红点归属四档：真回归 / 环境性 / 既有抖动 / 套件新增。

| 红点 ID | 套件 | 条数 | 失败断言要点 | 归属 | 证据 |
| --- | --- | --- | --- | --- | --- |
| R-01 | `phase100-e2e.cjs` | 6 | 初始显示首页磁贴 / 「+」开出标签页 n=0 / 新标签 about:blank url=undefined / 空白新标签显示快捷入口首页 / 磁贴数=14 n=0 / 地址栏不露 about:blank；随后 `TypeError: Cannot read properties of null (reading 'disabled')` | **既有抖动** | 单跑复核 P19/F0（= C23 基线水平）；批量跑批窗口内偶发 |
| R-02~R-08 | `phase182-image-assistant-e2e.cjs` | 7 | 取图 `{"ok":false,"reason":"not-eligible","message":"当前页面不是淘宝 / 天猫搜索页"}` · 新增图片节点 added=0 · 画布文档 before=233 after=233 · 画布无图片节点 · mediaCode 缺失 · 像素尺寸不可读 | **环境性**（套件新增） | 批量跑批未启用 `ECCLAW_IMAGE_ASSISTANT_FIXTURE=1` 夹具钩子，套件连到非夹具实例 ⇒ 夹具页不可达；按 C38 口径单跑（夹具实例 @9245）P14/F0 |
| R-09~R-22 | `phase183-commerce-penalty-e2e.cjs` | 14 | 处罚① 产生状态 null · 域族 null · riskType · reason=ACCESS_ABNORMAL · severity=ESCALATABLE · notice 空 · UI 状态条不可见 · UI 含 ACCESS_ABNORMAL · UI 含 ESCALATABLE · 处罚② 原因 UNAUTHORIZED_DATA_ACCESS null · severity RESTRICTED · riskType RISK_ACCOUNT_PENALTY · 风险③ RISK_CAPTCHA null · 不带处罚轴（仅「普通页面 fail-closed」PASS） | **环境性**（套件新增） | 批量跑批未启用 `ECCLAW_COMMERCE_PENALTY_FIXTURE=1` 夹具钩子 ⇒ 夹具页未注入；按 C38 口径单跑（夹具实例 @9246）**P17/F0**（与 C38 记录逐字相同） |
| R-23 | `phase67-e2e.cjs` | 0（PASS 17→8） | 无 FAIL；豁免路径变更 | **环境性** | FAIL 恒 0；rc=1 class=ENV_MISS（仓外夹具缺失豁免）；C23 豁免路径 `F:\soft\v0.4-话术质检报告-2026-07-06.docx` → 本轮 `F:\soft\01design\ckeditor5-48.4.0\…\CKEditor5.PFO.Sample.Recognition_of_Achievement.docx`（路径变化 ⇒ 断言未跑到，非产品回归） |

**归属汇总**：真回归 **0** 条；环境性 **22** 条（R-02~R-22，均为套件新增 + 夹具钩子未启用）；既有抖动 **6** 条（R-01）；PASS 口径差异 1 项（R-23，FAIL 恒 0）。

**附带发现（非红点登记，属跑批装置缺口）**：
- **F-01**：`tools/run-gui-suites.cjs` 的 SELF/ISOLATED/REAL 三表均**未包含** `phase182` / `phase183`，两套件被归入 REAL 族；跑批器起 REAL 实例时**不注入** `ECCLAW_IMAGE_ASSISTANT_FIXTURE` / `ECCLAW_COMMERCE_PENALTY_FIXTURE` ⇒ 每轮全量跑批稳定复现 21 条假红。C38 记录的两套件绿值均为**手工起夹具实例单跑**所得（`docs/relay/stage-2-c38-inventory.md:71`、`docs/relay/stage-3-c38-inventory.md:54`）。
- **F-02**：`phase182` 首轮夹具单跑出现 1 条 `图片下载无失败 · failed=1`，第二轮同口径 P14/F0 ⇒ 该条属**既有抖动**（下载竞态），非回归。

## 7. 单跑复核证据（AGENTS.md ②′ 必做）

| 复核 | 命令 / 口径 | 结果 | 结论 |
| --- | --- | --- | --- |
| phase100 + phase67 | `node tools/run-gui-suites.cjs phase100 phase67` | phase100 **P19/F0/S0**（= C23 基线 19/0）；phase67 **P8/F0/S0 rc=1 class=ENV_MISS**（豁免不计红） | phase100 = 既有抖动；phase67 = 环境性（FAIL 恒 0） |
| phase182（夹具口径） | 沙箱实例 @9245 + `ECCLAW_IMAGE_ASSISTANT_FIXTURE=1` + `ECCLAW_CDP_PORT=9245` → `node tools/suites/phase182-image-assistant-e2e.cjs` | 第 1 轮 **P13/F1**（唯一红：图片下载 failed=1）；第 2 轮 **P14/F0** | 批量红 = 环境性；残余 1 红 = 既有抖动（复跑即消） |
| phase183（夹具口径） | 沙箱实例 @9246 + `ECCLAW_COMMERCE_PENALTY_FIXTURE=1` + `ECCLAW_CDP_PORT=9246` → `node tools/suites/phase183-commerce-penalty-e2e.cjs` | **P17/F0**（与 C38 `pass=17 fail=0` 逐字相同） | 批量红 = 环境性（夹具未启用） |
| phase100（SELF 族批量复跑） | `node tools/run-gui-suites.cjs --only=self` | 见 §10 追加段 | 批量上下文下是否复现 |

复跑脚本（只读探针 + 临时件，全部落 `C:/Temp/ecclaw-verify`）：`c41-fixture-rerun.ps1`（起夹具实例 → 等 CDP → 跑套件 → 停实例）。跑后 9245/9246 沙箱实例均已停（killed pid 见命令输出），无残留监听。

## 8. 诚实口径声明

- 本环**只跑了 1 次全量跑批**（110 套，无遗漏、无并发），其余均为**针对性单跑复核**；未把任何未跑的套件/门禁写成已跑。
- 本环**未跑**任何门禁项（capture .ps1 / .cjs / fixture-guard / GUI 自测 / regress-diff / chain-guard / wiring-check / typecheck / build / MCP 计数）—— 门禁全绿属环 4 职责。
- 本环**零产品码改动**：未触碰 `electron/`、`src/`、`resources/`、`package.json`、preload、MCP 工具面（恒 27）、门禁阈值与白名单；未跑真站套件；未改用户真实 profile 数据；未做任何 git 写操作。
- 本轮新基线的 **27 条红中 21 条来自夹具钩子未启用（R-02~R-22）**、6 条来自批量窗口抖动（R-01）；因此本轮 summary **不能直接当作「全绿新基线」**使用，其计数与 sha256 只能作为**当轮实测记录**（见 §9 移交判定）。
- C23 基线件（107 套 / 3202 / 0 / 4，sha256 `4be18d8f…58e7`）**未被改动**，仍是唯一「全绿」历史基线。

## 9. 移交判定（对环 2 / 人工）

1. **环 1 判定的真回归 = 0 条** ⇒ 按目标书 §② 末句，**环 2 无可修对象**，链应写 `blocked` 停链并如实记录，不得为「凑工作量」制造改动面。
2. **未结项（供下一批裁决）**：
   - F-01：跑批器缺 `phase182`/`phase183` 的夹具实例注入 ⇒ 每轮全量跑批稳定复现 21 条假红，新基线无法全绿。修法方向：跑批器为这两套件起专用夹具实例（夹具 env + 独立 CDP 9245/9246 + 独立 user-data），或把两套件移出 L1 批次口径并单列。属**跑批装置**改动，非产品码。
   - R-01：phase100 在批量窗口偶发 `null.disabled` 崩溃（单跑不复现）⇒ 建议下一批做批量上下文复现定位（不改产品码前先取证）。
   - R-23：phase67 夹具路径漂移 ⇒ 建议下一批把仓外夹具路径收敛到仓内可控夹具。
3. **本环产出件**：`docs/relay/stage-1-inventory.md`（本件）；C40 同名件已另存为 `docs/relay/stage-1-c40-inventory.md`（原件未删）。

## 10. 附录 · 全量逐套差分表（基线 C23 → 本轮）

| 套件 | 基线 P/F/S | 本轮 P/F/S | ΔP | ΔF | ΔS | 标记 |
| --- | --- | --- | --- | --- | --- | --- |
| agent-guard-e2e.cjs | 7/0/0 | 7/0/0 | 0 | 0 | 0 | — |
| agent-two-stage-e2e.cjs | 8/0/0 | 8/0/0 | 0 | 0 | 0 | — |
| event-replay-e2e.cjs | 12/0/0 | 12/0/0 | 0 | 0 | 0 | — |
| event-summary-e2e.cjs | 22/0/0 | 22/0/0 | 0 | 0 | 0 | — |
| export-guard-e2e.cjs | 46/0/0 | 46/0/0 | 0 | 0 | 0 | — |
| login-state-e2e.cjs | 4/0/0 | 4/0/0 | 0 | 0 | 0 | — |
| phase100-e2e.cjs | 19/0/0 | 3/6/0 | -16 | +6 | 0 | 新增红点 · 红点 |
| phase102-e2e.cjs | 13/0/0 | 13/0/0 | 0 | 0 | 0 | — |
| phase103-e2e.cjs | 20/0/0 | 20/0/0 | 0 | 0 | 0 | — |
| phase105-e2e.cjs | 14/0/0 | 14/0/0 | 0 | 0 | 0 | — |
| phase106-e2e.cjs | 15/0/0 | 15/0/0 | 0 | 0 | 0 | — |
| phase123-gui-e2e.cjs | 28/0/0 | 28/0/0 | 0 | 0 | 0 | — |
| phase124-gui-e2e.cjs | 20/0/0 | 20/0/0 | 0 | 0 | 0 | — |
| phase127-e2e.cjs | 18/0/0 | 18/0/0 | 0 | 0 | 0 | — |
| phase128-e2e.cjs | 19/0/0 | 19/0/0 | 0 | 0 | 0 | — |
| phase130-e2e.cjs | 20/0/0 | 20/0/0 | 0 | 0 | 0 | — |
| phase132-e2e.cjs | 50/0/0 | 50/0/0 | 0 | 0 | 0 | — |
| phase133-e2e.cjs | 33/0/0 | 33/0/0 | 0 | 0 | 0 | — |
| phase135-e2e.cjs | 19/0/0 | 19/0/0 | 0 | 0 | 0 | — |
| phase182-image-assistant-e2e.cjs | — | 7/7/0 | — | — | — | 新增套件 · 红点 |
| phase183-commerce-penalty-e2e.cjs | — | 3/14/0 | — | — | — | 新增套件 · 红点 |
| phase184-workbench-entries-e2e.cjs | — | 27/0/0 | — | — | — | 新增套件 |
| phase3m-e2e.cjs | 69/0/0 | 69/0/0 | 0 | 0 | 0 | — |
| phase3o-e2e.cjs | 44/0/0 | 44/0/0 | 0 | 0 | 0 | — |
| phase3p-e2e.cjs | 45/0/0 | 45/0/0 | 0 | 0 | 0 | — |
| phase3r-e2e.cjs | 31/0/0 | 31/0/0 | 0 | 0 | 0 | — |
| phase3t-e2e.cjs | 16/0/0 | 16/0/0 | 0 | 0 | 0 | — |
| phase3u-e2e.cjs | 24/0/0 | 24/0/0 | 0 | 0 | 0 | — |
| phase3v-e2e.cjs | 29/0/0 | 29/0/0 | 0 | 0 | 0 | — |
| phase3w-e2e.cjs | 27/0/0 | 27/0/0 | 0 | 0 | 0 | — |
| phase3x-e2e.cjs | 41/0/0 | 41/0/0 | 0 | 0 | 0 | — |
| phase3y-e2e.cjs | 31/0/0 | 31/0/0 | 0 | 0 | 0 | — |
| phase3z-e2e.cjs | 37/0/0 | 37/0/0 | 0 | 0 | 0 | — |
| phase49-e2e.cjs | 34/0/0 | 34/0/0 | 0 | 0 | 0 | — |
| phase4a-e2e.cjs | 20/0/0 | 20/0/0 | 0 | 0 | 0 | — |
| phase4b-e2e.cjs | 18/0/0 | 18/0/0 | 0 | 0 | 0 | — |
| phase4c-e2e.cjs | 26/0/0 | 26/0/0 | 0 | 0 | 0 | — |
| phase4d-e2e.cjs | 31/0/0 | 31/0/0 | 0 | 0 | 0 | — |
| phase4e-e2e.cjs | 21/0/0 | 21/0/0 | 0 | 0 | 0 | — |
| phase4f-e2e.cjs | 26/0/0 | 26/0/0 | 0 | 0 | 0 | — |
| phase4g-e2e.cjs | 30/0/0 | 30/0/0 | 0 | 0 | 0 | — |
| phase4h-e2e.cjs | 48/0/0 | 48/0/0 | 0 | 0 | 0 | — |
| phase4i-e2e.cjs | 53/0/0 | 53/0/0 | 0 | 0 | 0 | — |
| phase4j-e2e.cjs | 39/0/0 | 39/0/0 | 0 | 0 | 0 | — |
| phase4k-e2e.cjs | 37/0/0 | 37/0/0 | 0 | 0 | 0 | — |
| phase4l-e2e.cjs | 37/0/0 | 37/0/0 | 0 | 0 | 0 | — |
| phase4m-e2e.cjs | 50/0/0 | 50/0/0 | 0 | 0 | 0 | — |
| phase4n-e2e.cjs | 78/0/0 | 78/0/0 | 0 | 0 | 0 | — |
| phase4o-e2e.cjs | 17/0/0 | 17/0/0 | 0 | 0 | 0 | — |
| phase4p-e2e.cjs | 23/0/0 | 23/0/0 | 0 | 0 | 0 | — |
| phase4q-e2e.cjs | 22/0/0 | 22/0/0 | 0 | 0 | 0 | — |
| phase4r-e2e.cjs | 26/0/0 | 26/0/0 | 0 | 0 | 0 | — |
| phase4s-e2e.cjs | 38/0/0 | 38/0/0 | 0 | 0 | 0 | — |
| phase4t-e2e.cjs | 30/0/0 | 30/0/0 | 0 | 0 | 0 | — |
| phase4u-e2e.cjs | 43/0/0 | 43/0/0 | 0 | 0 | 0 | — |
| phase4v-e2e.cjs | 17/0/0 | 17/0/0 | 0 | 0 | 0 | — |
| phase4w-e2e.cjs | 34/0/0 | 34/0/0 | 0 | 0 | 0 | — |
| phase50-e2e.cjs | 39/0/0 | 46/0/0 | +7 | 0 | 0 | PASS 增 |
| phase51-e2e.cjs | 32/0/0 | 32/0/0 | 0 | 0 | 0 | — |
| phase52-e2e.cjs | 21/0/0 | 21/0/0 | 0 | 0 | 0 | — |
| phase53-e2e.cjs | 17/0/0 | 17/0/0 | 0 | 0 | 0 | — |
| phase54-e2e.cjs | 20/0/0 | 20/0/0 | 0 | 0 | 0 | — |
| phase55-e2e.cjs | 8/0/0 | 8/0/0 | 0 | 0 | 0 | — |
| phase56-e2e.cjs | 12/0/0 | 12/0/0 | 0 | 0 | 0 | — |
| phase57-e2e.cjs | 1/0/0 | 1/0/0 | 0 | 0 | 0 | 豁免 ENV_MISS |
| phase58-e2e.cjs | 5/0/0 | 5/0/0 | 0 | 0 | 0 | 豁免 ENV_MISS |
| phase59-e2e.cjs | 22/0/0 | 22/0/0 | 0 | 0 | 0 | — |
| phase60-e2e.cjs | 14/0/0 | 14/0/0 | 0 | 0 | 0 | 豁免 ENV_MISS |
| phase61-e2e.cjs | 12/0/0 | 12/0/0 | 0 | 0 | 0 | 豁免 ENV_MISS |
| phase62-e2e.cjs | 13/0/0 | 13/0/0 | 0 | 0 | 0 | 豁免 ENV_MISS |
| phase63-e2e.cjs | 9/0/0 | 9/0/0 | 0 | 0 | 0 | 豁免 ENV_MISS |
| phase64-e2e.cjs | 1/0/0 | 1/0/0 | 0 | 0 | 0 | 豁免 ENV_MISS |
| phase65-e2e.cjs | 1/0/0 | 1/0/0 | 0 | 0 | 0 | 豁免 ENV_MISS |
| phase66-e2e.cjs | 1/0/0 | 1/0/0 | 0 | 0 | 0 | 豁免 ENV_MISS |
| phase67-e2e.cjs | 17/0/0 | 8/0/0 | -9 | 0 | 0 | PASS 减 · 豁免 ENV_MISS |
| phase72-e2e.cjs | 16/0/0 | 16/0/0 | 0 | 0 | 0 | — |
| phase73-e2e.cjs | 20/0/0 | 20/0/0 | 0 | 0 | 0 | — |
| phase74-e2e.cjs | 33/0/0 | 33/0/0 | 0 | 0 | 0 | — |
| phase75-e2e.cjs | 33/0/0 | 33/0/0 | 0 | 0 | 0 | — |
| phase76-e2e.cjs | 51/0/0 | 51/0/0 | 0 | 0 | 0 | — |
| phase77-e2e.cjs | 27/0/0 | 27/0/0 | 0 | 0 | 0 | — |
| phase78-e2e.cjs | 43/0/0 | 43/0/0 | 0 | 0 | 0 | — |
| phase79-e2e.cjs | 24/0/0 | 24/0/0 | 0 | 0 | 0 | — |
| phase80-e2e.cjs | 26/0/0 | 26/0/0 | 0 | 0 | 0 | — |
| phase81-e2e.cjs | 28/0/0 | 28/0/0 | 0 | 0 | 0 | — |
| phase82-e2e.cjs | 18/0/0 | 18/0/0 | 0 | 0 | 0 | — |
| phase83-e2e.cjs | 11/0/0 | 11/0/0 | 0 | 0 | 0 | — |
| phase84-e2e.cjs | 12/0/0 | 12/0/0 | 0 | 0 | 0 | — |
| phase85-e2e.cjs | 13/0/0 | 13/0/0 | 0 | 0 | 0 | — |
| phase86-e2e.cjs | 24/0/0 | 24/0/0 | 0 | 0 | 0 | — |
| phase87-e2e.cjs | 12/0/0 | 12/0/0 | 0 | 0 | 0 | — |
| phase88-e2e.cjs | 33/0/0 | 33/0/0 | 0 | 0 | 0 | — |
| phase89-e2e.cjs | 19/0/1 | 19/0/1 | 0 | 0 | 0 | — |
| phase91-e2e.cjs | 27/0/0 | 27/0/0 | 0 | 0 | 0 | — |
| phase92-e2e.cjs | 27/0/0 | 27/0/0 | 0 | 0 | 0 | — |
| phase92-gui-e2e.cjs | 22/0/0 | 22/0/0 | 0 | 0 | 0 | — |
| phase93-gui-e2e.cjs | 23/0/0 | 23/0/0 | 0 | 0 | 0 | — |
| phase93-r2-gui-e2e.cjs | 20/0/0 | 20/0/0 | 0 | 0 | 0 | — |
| phase94-snap-e2e.cjs | 22/0/0 | 22/0/0 | 0 | 0 | 0 | — |
| phase95-e2e.cjs | 561/0/2 | 561/0/2 | 0 | 0 | 0 | — |
| phase95-workbench-e2e.cjs | 50/0/0 | 50/0/0 | 0 | 0 | 0 | — |
| phase96-e2e.cjs | 60/0/1 | 59/0/2 | -1 | 0 | +1 | PASS 减 |
| phase97-e2e.cjs | 33/0/0 | 33/0/0 | 0 | 0 | 0 | — |
| phase98-e2e.cjs | 25/0/0 | 25/0/0 | 0 | 0 | 0 | — |
| phase99-e2e.cjs | 22/0/0 | 22/0/0 | 0 | 0 | 0 | — |
| poll-subscribe-e2e.cjs | 7/0/0 | 7/0/0 | 0 | 0 | 0 | — |
| scope-e2e.cjs | 15/0/0 | 15/0/0 | 0 | 0 | 0 | — |
| sse-e2e.cjs | 14/0/0 | 14/0/0 | 0 | 0 | 0 | — |
| two-stage-e2e.cjs | 2/0/0 | 10/0/0 | +8 | 0 | 0 | PASS 增 |
| whitelist-e2e.cjs | 5/0/0 | 5/0/0 | 0 | 0 | 0 | — |

> 合计：基线 107 套 / P3202 F0 S4；本轮 110 套 / P3228 F27 S5。

## 11. 补充复核（SELF 族批量上下文 + phase96 单跑）

| 复核 | 命令 / run 目录 | 结果 | 结论 |
| --- | --- | --- | --- |
| SELF 族批量复跑 | `node tools/run-gui-suites.cjs --only=self` · run 目录 `C:/Temp/ecclaw-verify/runs/2026-12-08T09-00-12-203Z-344280` | 13 套 / **287 PASS / 0 FAIL / 0 SKIP**（其中 phase100 = 19/0） | phase100 在**批量上下文**下同样不复现红点 ⇒ R-01 判「既有抖动」成立（非真回归） |
| phase96 单跑 | `node tools/run-gui-suites.cjs phase96` · run 目录 `C:/Temp/ecclaw-verify/runs/2026-12-08T09-06-21-406Z-384400` | **P60 / F0 / S1**（= C23 基线 60/0/1） | 本轮批量 59/0/2 为**条件断言跳过**（SKIP 顶替一条 PASS），非回归 |

> 两项补充复核后，环 1 判定不变：**真回归 = 0 条**，27 条红全部归入环境性 / 既有抖动 / PASS 口径差异。

## 12. 台账与锁处置（已执行）

| 项 | 实测 |
| --- | --- |
| 台账 patch 1 | `docs/relay/p41-stage1-a.json`（append_stage id=1 + notes×3）⇒ CAS ok，after sha `7A850F82…4E45` |
| 台账 patch 2 | `docs/relay/p41-stage1-b.json`（stage_done=1 + stage_fields + set_status=blocked + blocked_on_append×6 + next_session_id="" + notes×1）⇒ CAS ok，after sha `CC6A10A6B2F0026719D8C2CEF241F4D57CE1E152D6D669B026C1A365E634EB5E` |
| 台账终态 | `status=blocked` · `current_stage=1`（未 bump）· `stages[0].status=done` · `sessions=[fbf5bad8-…4d2]` · `blocked_on=6 条` · `next_session_id` 已清空 |
| 链锁 | `LOCK_RELEASED holder=fbf5bad8-b7a6-4bac-b21e-74b2be1a04d2` ⇒ 链锁已交还 |
| 下一环 | **未起**（blocked 分支禁止起新会话）；`docs/relay/next-relay-prompt.txt` 未改 |
| 端口残留 | 9223 / 9231 / 9238 / 9245 / 9246 **全部空闲**；8897 / 8898 为跑批器跨轮共享 mock 夹具服务（设计如此，未动） |
| 人工收尾待办 | 逐文件点名 `git add`（禁 `-A` / `.`）+ commit + push；**活台账 `docs/relay.json` 必须 move（不是 copy）** 腾位；README / task.md 阶段条目本链未写（属环 4 职责，环 4 未启动） |
| 交接件 | `handoff-ecclaw-c41-stage1-blocked-2026-12-08.md` · `prompt-ecclaw-c41-next.md`（仓根） |
