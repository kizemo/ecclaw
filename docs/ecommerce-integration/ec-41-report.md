# E41 执行报告 · 自动化确认框补态（E35 夹具补运行历史 + 损坏脚本，交互态 13 → 15 态）

- 日期：2026-12-26
- 承接：`handoff-ecclaw-ecommerce-e40-2026-12-25.md` §七 第 2 条「自动化确认框补态」
- 红线：零产品代码改动（`src/**` / `electron/**` / `resources/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · 零新增 GUI 套件（122 恒等）· 零字面量 PS 捕获 · 运行期产物只写 `C:\Temp\ecclaw-verify\` · GUI 走私有虚拟桌面（铁律 15）· 未获逐文件点名不 commit / push · `handoff-*.md` 不入库 · 接力 prompt 会话内直出不落盘。

---

## 一、目标

E39 / E40 的交互态清单（13 态）漏掉两个「自动化页确认框」形态，原因是 E35 数据夹具里没有触发前提（磁盘上没有运行历史、没有损坏脚本）：

1. `auto-history-clear-confirm` —— 自动化脚本页点「清空全部」→ 出现 `auto-history-clear-box` 清空确认框（只点开 + 只点「取消」）；
2. `auto-issue-delete-confirm` —— 自动化脚本页「N 个脚本有问题」区块点「删除文件」→ 出现 `auto-issue-delete-confirm` 二次确认（只点开 + 只点「取消」）。

本轮先给 E35 夹具补两项（运行历史 `automation-runs.json` + 损坏脚本），夹具 13 → **15 项**，再把两态纳入交互态清单（13 → **15 态**），端到端实跑坐实，并按铁律 23 同步自检 sha256 登记与基线记账。按用户口径本轮唯一可执行的候选（时钟噪声口径未获裁决）。

---

## 二、改了什么（盘上回读）

| 文件 | 动作 | 盘上回读 | 要点 |
|---|---|---|---|
| `tools/e35-data-fixture.cjs` | 改 | **40,507 B** / sha256 `EA172A72…`（前 8 位；全量 `EA172A722AD137C9B098631055BFE3AEA6AE7C0F50EAFDA37B8314593F8464EC`） | `EXPECTED_ITEM_COUNT` 13 → 15；`RUN_HISTORY_BASENAME = 'automation-runs.json'`、`BROKEN_SCRIPT_REL = automation-scripts/_broken/演示损坏脚本.json`（导出）；`writeDataFixture` 新写两条运行历史（`demo-run-crm-001` → `demo-crm-lead-export` ok:true / `demo-run-shop-001` → `demo-shop-sales-top` ok:false 带 error，各含 id/name/startedAt/finishedAt/durationMs/source/variables/steps/outputs）+ 一份故意坏 JSON（缺逗号 + 截断，`JSON.parse` 必败）；`validateDataFixture` 新增 7 类检查（历史可解析 / 每条必备字段 / scriptId 指向已登记脚本 / 默认选中脚本有历史 / 损坏脚本存在 / 故意不可解析 / 位于本地脚本目录内） |
| `tools/e35-data-selftest.cjs` | 改 | **5,642 B** / `5CB15836…` | 夹具条目数断言 13 → **15** |
| `tools/e37-interaction-shots.cjs` | 改 | **27,272 B** / `1C0A1501…` | `INTERACTION_STATES` 追加第 14 / 15 态（`auto-history-clear-confirm` / `auto-issue-delete-confirm`）：view `automation`、tier `required`、`requiresData: true`、expect 分别为 `auto-history-clear-box` / `auto-issue-delete-confirm`、动作 `clickFirstTestIdJs('auto-history-clear')` / `clickFirstTestIdJs('auto-issue-delete')`、cleanup 只点「取消」（`auto-history-clear-cancel` / `auto-issue-delete-cancel`） |
| `tools/e36-visual-audit.cjs` | 改 | **41,456 B** / `25D19899…` | 仅文案：5 处「13 项夹具」→「15 项夹具」（含报告标题「有数据态逐页截图（隔离 + 15 项夹具）」）；逻辑一字未动 |
| `tools/e36-visual-audit-selftest.cjs` | 改 | **31,372 B** / `9B3A9234…` | `E35_LOCKED` 同步三文件 sha256（fixture `EA172A72…` / pageshots `86F4C931…` 不变 / selftest `5CB15836…`）；第 9 组计数随功能调整（交互态总数 15、干净豁免 7、干净必过 7、有数据必过 14）；新增第 11 组「E41 自动化确认框补态」**+25 条**（15 → 逐项见 §4.1） |
| `docs/ecommerce-integration/ec-36-visual-audit-usage.md` | 改 | 见 §六 | 标题 / 阶段 / 上游补齐 E41；`--interaction` 流程改 15 态；新增 E41 段落；§四产物张数改 15 条记录；§5.2 表格补两行 + 标题 13 → 15 态；§5.3 加「默认参考仍是 E39 13 态 ⇒ 新两态落 onlyA」口径；§六 期望 PASS 155 → 180；§七 E35 守护口径与「只点取消」补两新态 |
| `docs/ecommerce-integration/ec-41-report.md` | **新增** | 本文件（§一–§七） | |
| `docs/relay/c46-gate-baseline.md` | 改（新增 §六十三） | 既有基线数值一个未改 | 登记 e36 selftest 155 → 180（+25，E41 新第 11 组）· e35-data-selftest 95 → 102（+7）· 端到端实测 |
| `README.md` | 改（§5.254 + L269 索引行） | 截至 §5.254 | |
| `task.md` | 改（第二百六十二阶段） | 本阶段 | |

---

## 三、交互态对照实测（端到端）

本轮端到端窗口 `2026-12-25T16:12:31.696Z → 2026-12-25T16:18:04.458Z`（约 5 分 33 秒），**`ok: true` / `problems: []`**：

- 页面态：干净 14 / 有数据 14；
- 交互态：干净 **15 条记录**（7 必过全过 + 7 豁免 + 1 尽力而为）⇒ 落图 **8 张**；有数据 **15 条记录**（14 必过全过 + 1 尽力而为）⇒ 落图 **15 张**（含新增 2 张）；
- 合计 **51 张 PNG**，全部 **2520×1577**。

### 新增两态判据（盘上回读报告 JSON）

| 态 key | triggered | appeared | textLen | replacementChars | 字节 |
|---|---|---|---|---|---|
| `auto-history-clear-confirm` | true | true | 1882 | 0 | 305,446 |
| `auto-issue-delete-confirm` | true | true | 1824 | 0 | 299,865 |

干净态两态均 `skipped: true`（`requiresData` ⇒ 干净态磁盘无数据，豁免、无图）。

### 两态逐张肉眼过目（看着的确对）

- `page-auto-history-clear-confirm.png`：顶部红框「1 个脚本有问题 · 演示损坏脚本.json Expected ',' or '}' after property value in JSON at position 53 (line 4 column 3)」，右栏「最近运行记录」有成功一条（2026-12-25 10:15:00 · 5 步 · 4200 ms），其下方**清空确认框**「确定清空全部运行历史？所有脚本的本机运行记录都会被删除，无法恢复（脚本文件与已保存的产物不受影响）」+「确认清空」「取消」两个按钮。
- `page-auto-issue-delete-confirm.png`：同一红框右侧变为「确认删除」「取消」两个按钮，确认框文案在侧（问题区块内联展开），其余布局未塌陷。

### 跨轮对照（如实记）

| 对照 | same | diff | onlyA | onlyB |
|---|---|---|---|---|
| 交互态 干净 vs 有数据 | 1（`page-history-clear-data.png`） | 7 | 0 | 7 |
| 交互态 有数据 vs E39 参考目录 | **0** | **13** | 2（`page-auto-history-clear-confirm.png` / `page-auto-issue-delete-confirm.png`） | 0 |
| 交互态 干净 vs E39 参考目录 | **0** | **8** | 0 | 0 |
| 页面态 干净 vs 有数据 | 0 | 14 | 0 | 0 |
| 页面态 有数据 vs 默认参考（`e35-shots`） | 11 | 3（`page-automation.png` / `page-desktop.png` / `page-packages.png`） | 0 | 0 |
| 页面态 干净 vs 默认参考（`e33-shots`） | 8 | 3 同左 | 3（`page-host-replay.png` / `page-host-summary.png` / `page-host-summary-block.png`） | 0 |

**关键发现（口径级）——窗口几何跨轮漂移**：本轮全部 51 张图 **2520×1577**；E39 / E40 参考目录（`C:\Temp\ecclaw-verify\e39-audit\e37-audit-interaction-{data,clean}-shots\`）里的图是 **2522×1518**。实测抽查：E40 的 `page-help-search.png` = 2522×1518，本轮 = 2520×1577。⇒ 交互态跨轮 sha 全 diff（13/13、8/8）**主因是窗口几何变了，不能当内容回归**；与 E40 的「有数据 12 同 1 异 / 干净 7 同 1 异」不可直接比。相反，默认数据参考 `e35-shots` 的 `page-desktop.png` / `page-packages.png` / `page-automation.png` 都是 2520×1577（与本轮同几何）：
- `page-automation.png`：281,003 → **297,445 B**（+16,442）——本轮夹具补了运行历史 + 损坏脚本，页面多出「1 个脚本有问题」红框与「最近运行记录」——**预期变化**；
- `page-desktop.png`：142,439 → **143,677 B**（+1,238）——同为 2520×1577，差异属内容级（工作台时钟 / 随时间变化的显示），**推断**非回归、未逐像素比对；
- `page-packages.png`：272,586 → **272,688 B**（+102）——尺寸一致、字节极接近，属内容级小差异（**推断**非回归、未逐像素比对）。

> 待办口径：跨轮像素基线若要继续稳定可用，要么固定窗口几何（产品侧 hook，需裁决），要么在对照里显式记「参考几何与本轮几何」并在不一致时降级提示（工具侧改动，下一棒可选）。本轮未改对照逻辑，只如实记录。

---

## 四、实测（台账数字一律盘上回读）

### 4.1 离线自检

| 套件 | 本轮 | 上轮（E40） / 原（E35） | 增量 | 说明 |
|---|---|---|---|---|
| `node tools/e35-data-selftest.cjs` | **PASS=102 FAIL=0** | E35 登记 95/0 | **+7** | 新增夹具 15 项与 E41 七类检查（校验归入 `'自动化脚本'` 组 ⇒ 沿用原 groupMap） |
| `node tools/e36-visual-audit-selftest.cjs` | **PASS=180 FAIL=0** | E40 155/0 | **+25** | 新增第 11 组「E41 自动化确认框补态」 |

第 11 组 +25 条明细：两 key 各 4 条（存在 / 有数据必过 / 干净豁免 / `requiresData`+`tier`）共 8；三档计数 eq（交互态 15、干净豁免 7、干净必过 7、有数据必过 14）共 4；两态 `expect` / action 含 testid / cleanup 共 6；夹具离线写入校验 7 条（`writeDataFixture` → 15 项、runs 覆盖两脚本、runs 字段齐全、broken 存在、broken 不可解析、`validateDataFixture` ok、`judgeInteractionShots` 15 态合成全过）；末尾 `fs.rmSync(dir)` 清理。另同步：第 9 组计数标签改「E41 起 15（原 13）/ 豁免 7（原 5）/ 有数据必过 14（原 12）」、第 8 组标签改「E41 起为 15」、`E35_LOCKED` 三 sha 更新。

### 4.2 收口门禁（三项恒等 ⇒ 零断言变更）

| 门禁 | 本轮 | 基线 | 判定 | 耗时 |
|---|---|---|---|---|
| `out-consistency-check --selftest` | **99 / 0** | 99 / 0 | `baselineMatch: true` | 1,806 ms |
| `run-gui-suites-selftest` | **219 / 0** | 219 / 0 | `baselineMatch: true` | 13,103 ms |
| `ecommerce-selftest` | **1574 / 0 / WARN 3** | 1574 / 0 / 3 | `baselineMatch: true` | 14,612 ms |

### 4.3 端到端

`node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e41-audit`：

- 报告 JSON `e36-visual-audit.json` **64,642 B**；人读 `.md` **8,643 B**；
- `ok: true` / `problems: []` / `error: ""`；
- 页面态 28/28（干净 14 + 有数据 14）；交互态干净 15 条记录（落图 8）、有数据 15 条记录（落图 15）；合计 **51 张**，`geometries` = `{"size":"2520×1577","count":51}`；
- 数据夹具 `fixture: 15`。

### 4.4 恒等项

- 宿主 MCP 工具数 **27**（`resources/mcp/host-server.mjs` 一字未动）；
- L1 全量套件数 **122**（零套件改动，本轮未跑 L1）；
- 零产品代码改动（`git status` 仅 5 个 `tools/*.cjs` 改动 + 文档）；
- 零新增 npm 依赖。

---

## 五、诚实清单

① 本轮**未 commit / 未 push**（未获逐文件点名授权）；开工时工作区干净，HEAD `c6440b2`，`origin/main` **ahead 87 / behind 0**；
② 跨轮交互态 sha 对照本轮**全 diff**，主因是窗口几何漂移（2522×1518 → 2520×1577），**未**做「几何不一致降级提示」，只如实记录；同轮干净 vs 有数据对照有效（same 1 / diff 7 / onlyB 7）；
③ 页面态 `page-desktop.png` / `page-packages.png` 两处小字节 diff 未逐像素比对（**推断**属内容级 / 时间驱动，非回归）；
④ 新两态逐张肉眼过目已做（两张），其余同轮图靠 sha256 与机器判据；
⑤ 新两态在干净态均豁免（`requiresData`），干净态截图 8 张不含它们，属设计口径；
⑥ 窗口几何漂移根因**未验证**（推断为系统缩放 / 窗口装饰高度或主窗尺寸环境变化，主窗写死 1440×900，同 exe 文件版本 0.2.0、mtime 2026-12-25 10:43:34 未变）；
⑦ 未跑 L1 全量（零源码 / 零套件改动）；未跑真站套件（`phase3s` / `phase3q`，铁律 3）；未出包（复用既有安装件）；
⑧ 夹具里 `演示损坏脚本.json` 是**故意**坏 JSON（缺逗号 + 截断），只在隔离 profile 的 `C:\Temp\ecclaw-verify\...` 下生成，不写真实 profile；
⑨ 运行期产物全部落 `C:\Temp\ecclaw-verify\`（铁律 5 ⇒ 不入库）；
⑩ 未读别的项目交接卡，全部结论只写进本仓库 `docs/` 与 `task.md`。

---

## 六、证据路径

### 6.1 仓内（工作区现状 · 未提交）

| 文件 | 动作 | 盘上回读 |
|---|---|---|
| `tools/e35-data-fixture.cjs` | 改 | 40,507 B / `EA172A72…` |
| `tools/e35-data-selftest.cjs` | 改 | 5,642 B / `5CB15836…` |
| `tools/e37-interaction-shots.cjs` | 改 | 27,272 B / `1C0A1501…` |
| `tools/e36-visual-audit.cjs` | 改 | 41,456 B / `25D19899…` |
| `tools/e36-visual-audit-selftest.cjs` | 改 | 31,372 B / `9B3A9234…` |
| `docs/ecommerce-integration/ec-41-report.md` | **新增** | 本文件 |
| `docs/ecommerce-integration/ec-36-visual-audit-usage.md` | 改 | 见 §二 |
| `docs/relay/c46-gate-baseline.md` | 改（新增 §六十三） | 既有数值未改 |
| `README.md` | 改（§5.254 + L269） | 截至 §5.254 |
| `task.md` | 改（第二百六十二阶段） | 本阶段 |

### 6.2 仓外（`C:\Temp\ecclaw-verify\`，铁律 5 ⇒ 不入库）

```
e41-audit\e36-visual-audit.json                 ← 64,642 B（含 6 份对照）
e41-audit\e36-visual-audit.md                   ← 8,643 B
e41-audit\e36-audit-clean-shots\page-*.png      ← 14 张
e41-audit\e36-audit-data-shots\page-*.png       ← 14 张
e41-audit\e37-audit-interaction-clean-shots\    ← 8 张（15 条记录 = 7 必过 + 7 豁免 + 1 尽力而为）
e41-audit\e37-audit-interaction-data-shots\     ← 15 张（含 page-auto-history-clear-confirm.png / page-auto-issue-delete-confirm.png）
e39-audit\e37-audit-interaction-{clean,data}-shots\  ← 默认交互参考（E39 产物，2522×1518）
e35-shots\                                      ← 默认页面数据参考（2520×1577）
e33-shots\                                      ← 默认页面干净参考
```

### 6.3 复现命令

```powershell
Set-Location F:\soft\00selfmade\ecclaw
node tools/e35-data-selftest.cjs
node tools/e36-visual-audit-selftest.cjs
node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e41-audit
```

---

## 七、下一棒候选

1. **窗口几何漂移口径**（本轮新暴露，推荐先做工具侧、零产品改动）：在交互态对照里显式记「参考几何 vs 本轮几何」，几何不一致时在报告与 stdout 标记 `geometryMismatch` 并降级（不把全 diff 当回归）；并可选把 E41 产物（15 态 / 2520×1577）另存为新默认参考。
2. **时钟噪声口径裁决**（E40 §七 第 1 条，仍挂）：`page-wb-menu.png` 时钟每轮恒 diff ⇒ (a) 登记白名单；(b) 测试环境冻结时钟（产品侧 hook，需裁决）；(c) 给 `wb-menu` 增加内容判据。
3. **加载态取证**：需要产品侧加可测试 hook 或人为节流（属产品代码改动，需裁决）。
4. **宿主事件「增量事件流」磁盘回填**：属产品行为变更，需裁决。
5. **权限类实测**：需用户授权准备环境后再做。
6. **既有排版缺陷**：平台包页右栏栅格崩坏、host 家族「回放 / 汇总」竖排、画布缩放条压节点 —— 属产品代码改动，需产品侧裁决。
