# E6 阶段报告：电商工具箱原生界面与画布/文件库集成（E6a 数据采集面板 + E6b 词根/链接企划面板已交付；E6c–E6e 待续）

> 阶段：E6（依赖 E3 / E4 / E5 已验收）。已交付 **E6a 数据采集面板**（上轮）与 **E6b 词根/链接企划面板**（本轮，见 §七）；E6c 图像/详情工作台、E6d 视频工坊 + 知识库、E6e 搜推发布/清理 + 支持诊断 均已交付（见 §八 / §九 / §十）。
> 写集（E6a）：`electron/main/ecommerce/collector-runner.ts`（新）· `electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts` · `src/api.ts` · `src/views/Ecommerce.tsx`（新）· `src/views/icons.tsx` · `src/styles.css` · `src/App.tsx` · `tools/suites/phase193-ecommerce-collect-ui-e2e.cjs`（新）· `tools/run-gui-suites.cjs`（`SELF` 表登记）· `tools/suites/phase76-e2e.cjs` / `phase95-e2e.cjs`（**只改计数断言 11 → 12**）· `docs/relay/c46-gate-baseline.md` · 本文件。
> 写集（E6b）：`electron/main/ecommerce/link-plan-panel.ts`（新）· `electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/index.ts` · `src/api.ts` · `src/views/Ecommerce.tsx`（页签外壳）· `src/views/EcommerceLinkPlan.tsx`（新）· `src/styles.css` · `tools/suites/phase194-ecommerce-linkplan-ui-e2e.cjs`（新）· `tools/run-gui-suites.cjs`（`SELF` 表登记）· `tools/suites/phase77-e2e.cjs`（**只改计数断言 9 → 10**）· `docs/relay/c46-gate-baseline.md` · 本文件。
> 改动命中 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts` ⇒ **触发 L1 全量口径**；**最终 L1 全量已跑**（116 套 · 3718 PASS / 0 FAIL / 5 SKIP，`L1_EXIT=0`，见 §五 / §七）。
> 红线：不接 shaozhuangai.com 任何接口/账号/积分/授权/计费；界面全部 ecclaw 命名；零真实付费模型外呼、零访真站（全夹具/离线）；`package.json` / `pnpm-lock.yaml` 字节未动（零新增 npm 依赖）；**宿主 MCP 工具数仍 27**、零新增 MCP server；**未 commit / 未 push**。

## 一、目标

把 E3 `resources/ecommerce/core/collector.cjs` 的采集合同接到原生界面，打通「主进程 runner + IPC + preload + React 视图 + 沙箱 GUI e2e」闭环：

1. **来源二选一**：页面表格（表格 HTML）/ 接口 JSON（载荷文本）；三类采集（`sycm-keywords` / `sycm-market-rank` / `sales-top`）。
2. **时间档**：30天 / 7天 / 日 / 周 / 月 / 不改动（`dateType` 由 core `normalizeDateRange` 校验，非法值被主进程拒 `DATE_TYPE_INVALID`）。
3. **翻页随机间隔**：min/max 毫秒（自动归一交换），**最多采集页数**（0 = 不限）。
4. **结果操作**：导出 Excel / 导出 CSV / 复制 / 清空；进度面板展示状态、页码、已采页数、行数、下次翻页延迟、停止原因。
5. **诊断**：「采集不到数据时点我」按钮 → `data-code` + 消息 + 建议列表（`INVALID_PAYLOAD` / `MAX_PAGES_REACHED` / `no_data` / `ok` 等）。
6. **衍生采集**：逐词搜索分析相关词（每词上限 50 页）；自定义衍生词与关键词合并去重；独立衍生任务与导出（带「衍生词」列）。
7. **离线可测路径**：面板支持粘贴接口 JSON / 表格 HTML 经 IPC 提交主进程 runner 解析；「从当前页面采集」走 `hostRunAction('taobao', capability, payloadJson, url)`（e2e 不点该按钮）。
8. **入口**：活动栏新增「电商」入口（`.act` 11 → 12）；单入口 `ecommerce` 视图，E6b–E6d 后续在该视图内扩展 tab。

## 二、交付物（盘上回读，2026-12-23；E6a 交付时快照）

| 文件 | 字节 | sha256(前16) | 说明 |
|---|---:|---|---|
| `electron/main/ecommerce/collector-runner.ts` | 37,133 | `139CD0354791248A` | 新增：主进程采集 runner，13 个 IPC 后端函数 + `loadCollectorCore` |
| `electron/shared/types.ts` | 75,035 | `F320D42998D47B6F` | 扩展：Ecommerce 契约类型 + `EcclawApi.ecommerce`（13 方法） |
| `electron/preload/index.ts` | 27,848 | `1A3A9082F9767C51` | 扩展：`ecommerce` 13 通道（`ecommerce:collector-*`） |
| `electron/main/index.ts` | 43,843 | `B2F66C09DECFD9A5` | 扩展：注册 13 个 `ipcMain.handle('ecommerce:collector-*')`；`collector-run` 注入 `hostRunAction('taobao', ...)` |
| `src/api.ts` | 5,009 | `C563D015B1F682D5` | 扩展：导入/转出全部 Ecommerce 类型 |
| `src/views/Ecommerce.tsx` | 24,454 | `5C7F45A3277B1962` | 新增：数据采集面板（全部计划 `data-testid` 到位） |
| `src/views/icons.tsx` | 6,444 | `5E828436BBC10506` | 扩展：`IconEcommerce` |
| `src/styles.css` | 93,160 | `C469B4D747E271A7` | 扩展：`.ecom-*` 样式段 |
| `src/App.tsx` | 67,181 | `53A47D98EBE24349` | 扩展：`View` 加 `'ecommerce'`、`NAV` / `SIDE_META` / key 校验 / 主区渲染（7 处） |
| `tools/suites/phase193-ecommerce-collect-ui-e2e.cjs` | 27,406 | `FFA3C94577467BA6` | 新增：沙箱 GUI e2e（CDP 9267，44 断言） |
| `tools/run-gui-suites.cjs` | 69,746 | `6E40DC8708EA522D` | 扩展：`SELF` 表登记 `phase193-ecommerce-collect-ui` |
| `tools/suites/phase76-e2e.cjs` | 10,948 | `ADBD0EDBA4359654` | **只改计数断言**：活动栏 `.act` 11 → 12 |
| `tools/suites/phase95-e2e.cjs` | 243,810 | `92466CD5A494ECC6` | **只改计数断言**：`viewMembers` 11 → 12 |

> E6b 之后 `types.ts` / `preload/index.ts` / `main/index.ts` / `api.ts` / `Ecommerce.tsx` / `styles.css` / `run-gui-suites.cjs` 均被再次扩展，**最新字节与 sha256 见 §七**（E6a 表为交付时快照）。

## 三、接线与机制

- **主进程 runner `collector-runner.ts`**：
  - 常量 `KIND_META`（`sycm-keywords` / `sycm-market-rank` / `sales-top` 及 capability）、`DERIVED_MAX_PAGES_PER_WORD=50`、`DERIVED_WORD_MAX_LEN=64`、`STOP_TO_DIAG`、`CODE_TO_KIND`。
  - 导出：`loadCollectorCore`、`defaultCollectJobsDir()` = `<openclawStateDir>/ecommerce/collect-jobs`、`defaultCollectExportsDir()` = `<openclawStateDir>/ecommerce/exports`、`collectorMeta`、`createCollectJob`、`listCollectJobs`、`readCollectJob`、`submitCollectPage`、`planNextCollectJob`、`runCollectFromPage`、`stopCollectJob`、`clearCollectJob`、`diagnoseCollectJob`、`exportCollectJob`、`planDerivedCollect`、`createDerivedJob`。
  - 任务持久化 `<openclawStateDir>/ecommerce/collect-jobs/`，导出落 `<openclawStateDir>/ecommerce/exports/`（重名自动 `-2` / `-3` 去重）。
  - **无效载荷不终止任务**：push `INVALID_PAYLOAD` 诊断、保持 `running`，消息「接口 JSON 解析失败，请检查内容是否为合法 JSON 数据」。
  - **停止语义**：登录/验证/无数据/达最大页数按 core `applyPageResult` 停采；`STOP_TO_DIAG` 映射诊断码。
  - **诊断优先级**：`stopped` + `stopReason` → `STOP_TO_DIAG`；`rows==0` → 最后诊断码映射或 `no_data`；`rows>0` → `core.diagnose('ok')`「未发现异常」。
  - **衍生采集**：独立 job（`mode:'derived'`，id 带 `-d`），`session.maxPages=0`，每词 entries 独立计页（超限拒绝 `DERIVED_PAGE_LIMIT`，消息「衍生词「X」已达页数上限（N 页）」），行附加「衍生词」列；自定义衍生词与关键词合并去重（关键词优先）；导出带「衍生词」列，文件名 `<prefix>-derived.<fmt>`。
  - **修复 bug（E6a 本轮实测发现）**：`exportCollectJob` 衍生导出原读 `core.FILE_PREFIX[raw.kind]`，但 `resources/ecommerce/core/collector.cjs` 的 `module.exports` **未导出 `FILE_PREFIX`** ⇒ 衍生导出抛异常无落盘。改为 `String(core.defaultFileName(raw.kind, fmt) || 'ec-collect.csv').replace(/\.(csv|xlsx)$/i, '') || 'ec-collect'`，重建后衍生 CSV 正常产出 `sycm-keywords-derived.csv`。
- **IPC / preload**：13 通道 `ecommerce:collector-{meta,list,read,create,submit-page,plan-next,run,stop,clear,diagnose,export,derived-plan,derived-create}`；`collector-run` 注入 `runAction: (capability, payloadJson, targetUrl) => hostRunAction('taobao', capability, payloadJson, targetUrl)`。
- **视图 `Ecommerce.tsx`**：全部计划 `data-testid` 到位；复制走 clipboard + textarea 回退，notice 文案「已复制 N 行（含表头）」/「复制失败，请改用导出」；options 文案 `kindLabel · 来源 X · 时间档 Y · 间隔 min–max ms · 最多 N 页/不限页数`；衍生摘要 `共 N 个词，每词最多 M 页，合计上限 T 页`；衍生 item `word · 自定义|关键词 · 最多 M 页`；表格最多渲染 200 行。
- **时间档口径**：`DATE_TYPE_MAP = {'30天':'recent30','7天':'recent7',日:'day',周:'week',月:'month'}`（core `collector.cjs:1345`），`normalizeDateRange` 错误消息「日期类型只支持 30天 / 7天 / 日 / 周 / 月 / 不改动」；`collectorMeta` 展示 5 项标签 + `dateUnchanged:'不改动'` + 默认 `recent30` + `derivedMaxPagesPerWord:50`。

## 四、Y6 验收判据逐条（E6a 部分）

| # | 判据 | 证据（实测） | 结论 |
|---|---|---|---|
| 1 | 来源二选一（页面表格/接口 JSON）、时间档 6 档、间隔归一、最多页数（0=不限） | phase193：元数据 3 类型 / 6 时间档 / 来源 radio / 合规提示；IPC 非法日期 `DATE_TYPE_INVALID`；新建 network 任务间隔 9000/3000 归一为 3000–9000、最多 3 页；不限页数任务（不改动/不限页数）选项条展示「不限页数」 | 通过 |
| 2 | 页面表格 HTML（12 列中文表头）与接口 JSON 均可解析入库 | 夹具 JSON 导入 3 行 / 首行含 `316L不锈钢保温杯 500ml` / `pagesDone 1` / `nextDelay ms`；重复导入去重仍 3 行 `pagesDone 2`；第 3 页含新行 4 行 → `stopped` / `max_pages`；table 来源 12 列 HTML 解析 1 行「表格商品 500ml」 | 通过 |
| 3 | 导出 Excel / CSV / 复制 / 清空 | xlsx 落盘 PK 头 2183 字节；csv BOM `EF BB BF` + 含「排名」+ 首行商品；复制提示（沙箱内走 textarea 回退「复制失败，请改用导出」）；清空后 0 行 / 0 页 / `running`；stop 后 `manual_stop` | 通过 |
| 4 | 诊断入口（采集不到数据时点我） | 无效 JSON 导入不终止 + 诊断 `INVALID_PAYLOAD` 2 条建议；`max_pages` 停采 → 诊断 `MAX_PAGES_REACHED`「已达最大采集页数，停止翻页」 | 通过 |
| 5 | 衍生采集（逐词搜索分析相关词，上限 50 页/词，自定义衍生词） | 衍生计划 3 词 `["保温杯","咖啡杯","户外水壶"]`（去重、`户外水壶 custom=true`、夹逼 50 页、摘要共 3 个词/每词最多 50 页/合计上限 150 页）；空词报错含「至少」；新建衍生任务 2 词、`ec-word` 出现；保温杯 1/2→2/2 去重仍 3 行且会话仍 `running` → 第 3 次被拒「衍生词「保温杯」已达页数上限（2 页）」；户外水壶 1/2 共 6 行；衍生 CSV `sycm-keywords-derived.csv` 含「衍生词」「户外水壶」「排名」 | 通过 |
| 6 | 持久化：刷新重进任务在册 | `location.reload()` 后磁盘 4 个任务、下拉 4 项、默认选中衍生任务 6 行 2 词条 | 通过 |
| 7 | 沙箱 GUI 回归 + 门禁自测 + 电商自测 | phase193 **PASS=44 FAIL=0 SKIP=0**；`run-gui-suites-selftest.cjs` **PASS 219 / FAIL 0**；`ecommerce-selftest.cjs` **PASS=1469 FAIL=0 WARN=3**（WARN 为 E1 既有 `prompts:*reconstructed_diff`）；`pnpm typecheck` RC=0；`npx electron-vite build` RC=0 | 通过 |
| 8 | 计数断言同步（只改断言不回退产品） | phase76 `.act` 11 → 12、phase95 `viewMembers` 11 → 12（全仓库仅这两处计数断言）；经跑批器实跑见 §五 | 通过（见 §五 实测） |
| 9 | E6b 词根/链接企划面板 | 已于本轮交付，见 §七（phase194 PASS=34/0/0；L1 全量 116 套 3718/0/5） | 通过 |
| 10 | E6c–E6e | 尚未开始 | 待续 |

## 五、测试与门禁

| 门禁 | 结果 | 证据 |
|---|---|---|
| `pnpm typecheck` | **RC=0**（node + web 双 tsconfig；E6b 后复测） | 本轮实测 |
| `npx electron-vite build` | **RC=0**（E6b 代码后重建；out/main、out/preload、out/renderer 生成；仅既有 `INEFFECTIVE_DYNAMIC_IMPORT` 警告） | 日志 `C:\Temp\ecclaw-verify\e6b-build.log` |
| `node tools/suites/phase193-ecommerce-collect-ui-e2e.cjs` | **PASS=44 FAIL=0 SKIP=0** | 沙箱 CDP 9267 + 隔离 profile `C:\Temp\ecclaw-verify\phase193-userdata`；导出落 `<profile>/openclaw/.openclaw/ecommerce/exports/` |
| `node tools/suites/phase194-ecommerce-linkplan-ui-e2e.cjs` | **PASS=34 FAIL=0 SKIP=0** | 沙箱 CDP 9268 + 隔离 profile `C:\Temp\ecclaw-verify\phase194-userdata`；启动 env `ECCLAW_LINKPLAN_FIXTURE=1`；日志 `C:\Temp\ecclaw-verify\e6b-phase194.log` |
| `node tools/run-gui-suites-selftest.cjs` | **PASS 219 / FAIL 0**（exit 0） | 登记 phase194 后实测 |
| `node tools/ecommerce-selftest.cjs` | **PASS=1469 FAIL=0 WARN=3**（exit 0） | 3 条 WARN 为既有 `prompts:*reconstructed_diff` |
| `node tools/run-gui-suites.cjs phase76-e2e` | **PASS=60 FAIL=0 SKIP=0**（exit 0） | 日志 `C:\Temp\ecclaw-verify\e6a-p76.log`（跑批目录 `runs\2026-12-22T16-19-50-811Z-643288`） |
| `node tools/run-gui-suites.cjs phase95-e2e` | **PASS=561 FAIL=0 SKIP=2**（exit 0） | 日志 `C:\Temp\ecclaw-verify\e6a-p95.log`（跑批目录 `runs\2026-12-22T16-20-24-421Z-648616`） |
| `node tools/run-gui-suites.cjs phase77-e2e` | **PASS=27 FAIL=0 SKIP=0**（exit 0） | 修复计数断言后单跑；日志 `C:\Temp\ecclaw-verify\e6b-phase77.log`（跑批目录 `runs\2026-12-23T00-44-59-899Z-64768`） |
| **L1 全量（E6b 构建）** | **116 套 · 3718 PASS / 0 FAIL / 5 SKIP** · `L1_EXIT=0` | 跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-23T00-45-38-279Z-8624`；日志 `C:\Temp\ecclaw-verify\l1-final-e6b.log`；健康度 零断言 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0 |
| `node tools/regress-diff.cjs`（基线 114 套 / 3637 PASS / 0 FAIL / 5 SKIP） | **DIFF_RC=0**：套件数 114→116 · 原始 PASS 3637→3718 · FAIL 0→0 · 新增红点 0 项 · 红点自愈 0 项 · 本轮新增套件 2 项（phase193 44/0、phase194 34/0）· **扣除「新增红点」后 PASS=3718 FAIL=0** | 基线 `C:\Temp\ecclaw-verify\runs\2026-12-22T00-06-14-111Z-51656\gui-summary.txt`（`docs/relay/c46-gate-baseline.md:457`）；输出 `C:\Temp\ecclaw-verify\e6b-regress-diff.txt` |

**诚实清单**：
1. **E6a 构建上的 L1 遗留已补齐**：上一轮在 E6a 构建上补跑 L1 全量得 `ALL: 3683 PASS / 1 FAIL / 5 SKIP`，唯一红点 `phase77-e2e.cjs`（断言「默认工作区是 9 个业务视图（不含设置）」，E6a 新增 `ecommerce` 后实为 10）。本轮**只改断言**（9 → 10，且 `includes('ecommerce') && !includes('settings')`），未回退产品；单跑 27/0/0，最终 E6b 构建 L1 全量 116 套 3718/0/5 全绿、差分新增红点 0。
2. **phase76 / phase95 直接运行报「CDP 目标未就绪」是用法错误**：这两套属共享实例族，套件本身只连 `ECCLAW_CDP_PORT`（默认 9223），须经 `node tools/run-gui-suites.cjs <name>` 起沙箱实例；改经跑批器后 phase76 已 exit 0（E6a 记录）。
3. **衍生导出 FILE_PREFIX 缺陷**：首轮 phase193 43 PASS / 1 FAIL 暴露 `core.FILE_PREFIX` 未导出；已在 runner 内改用 `core.defaultFileName` 推导前缀，产品侧修复后 44/0/0，非测试侧放宽。
4. **「从当前页面采集」按钮未在 e2e 点击**：该路径触发 `hostRunAction('taobao', ...)`（真实能力通道），离线 e2e 按计划不点；只验证了 IPC 注入接线与 typecheck。
5. **复制按钮在沙箱内走回退**：沙箱无剪贴板焦点，实测提示为「复制失败，请改用导出」；「已复制 N 行（含表头）」路径未在真实桌面验证。
6. 衍生导出 xlsx 与普通 xlsx 的列对齐沿用 core 导出，e2e 仅验了主任务 xlsx 与衍生 CSV。
7. **E6b 相关诚实项见 §七 诚实清单（E6b）**。

## 六、下阶段（E6c–E6e）待办

- **E6c 图像 / 详情工作台**：消费 E5 `creative-runner.ts` 视觉二阶段（3 方案选中 → 逐张规划）、详情 5–16 屏编辑、事实护栏两段式票据、OCR 入口。
- **E6d 视频工坊 + 知识库**：三模式参数表单、分镜 JSON 编辑与合规校验、视频任务台账；知识库三步底稿、≤8 文件导入、三作用域注入。
- **E6e 搜推发布 / 清理 + 支持诊断**：E2 搜推与清理能力接界面 + 统一支持诊断面板（归类现有诊断码）。
- 每个子阶段须：新增 `data-testid` 与沙箱 GUI e2e（登记 `tools/run-gui-suites.cjs` SELF 表）、同步计数断言（如新增活动栏/视图枚举）、登记 `docs/relay/c46-gate-baseline.md`、不削减既有断言。
- 仍遵守红线：不接 shaozhuangai.com、不新增 MCP 工具（27）与 npm 依赖、不发起真实付费外呼、不访真站。

## 七、E6b 词根/链接企划面板（2026-12-23 已交付）

### 交付物（盘上回读，2026-12-23）

| 文件 | 字节 | sha256(前16) | 说明 |
|---|---:|---|---|
| `electron/main/ecommerce/link-plan-panel.ts` | 16,976 | `8CF5D8F6439CBD84` | **新增**：主进程企划面板后端（封装 E4 `link-plan-runner.ts`；17 个导出函数 `linkPlanMeta/List/Read/ReadTable/Create/Estimate/Confirm/Start/Run/Pause/Resume/Terminate/Preview/CorrectCategory/PageAction/ConfirmKeep/Export` + `linkPlanFixtureEnabled`；`ECCLAW_LINKPLAN_FIXTURE=1` 注入确定性 mock `callModel`；任务目录 `<state>/ecommerce/jobs`、导出 `<state>/ecommerce/exports`） |
| `electron/shared/types.ts` | 79,016 | `ED30A2B87C8B4D42` | 扩展：E6b 13 个导出类型（`EcommerceLinkPlan{TableInput,CreateInput,JobOutcome,ListOutcome,ReadOutcome,TableOutcome,PreviewOutcome,CategoryOutcome,PageOutcome,ConfirmKeepOutcome,ExportOutcome,RunOutcome,Meta}`）+ `EcclawApi.ecommerce.linkPlan*` 17 方法 |
| `electron/preload/index.ts` | 30,895 | `6553DF44DD71495D` | 扩展：17 条 `ecommerce:linkplan-*` 通道 |
| `electron/main/index.ts` | 46,410 | `499394F180AA1F31` | 扩展：17 条 `ipcMain.handle('ecommerce:linkplan-*')`；`preview` 透传可选 `page`（数值才传，否则 undefined） |
| `src/api.ts` | 5,855 | `1BF59DD7E421049C` | 扩展：`import type` 与转出补全 13 个 `EcommerceLinkPlan*` 类型 |
| `src/views/Ecommerce.tsx` | 25,557 | `AA3802305038B9B0` | 改为页签外壳：数据采集 / 词根·链接企划（`ec-tab-collect` / `ec-tab-linkplan`），原采集面板改名 `EcommerceCollectPanel` |
| `src/views/EcommerceLinkPlan.tsx` | 27,081 | `55408F5A5E2CE6FB` | **新增**：词根/链接企划面板（20 列方案列表 + 分页 + 估算/预算确认门 + 启动/暂停/继续/终止 + 人工复核更正类目/排除/恢复/重新编号 + 导出 xlsx/csv；50 个 `data-testid`） |
| `src/styles.css` | 93,879 | `6F1586260E548D8F` | 扩展：`.ecp-*` 样式段 |
| `tools/suites/phase194-ecommerce-linkplan-ui-e2e.cjs` | 22,745 | `A106F8D53249DFF8` | **新增**：沙箱 GUI e2e（CDP 9268，隔离 profile `C:\Temp\ecclaw-verify\phase194-userdata`，34 断言） |
| `tools/run-gui-suites.cjs` | 69,784 | `7180E5C2730E3835` | 扩展：`SELF` 表登记 `phase194-ecommerce-linkplan-ui` |
| `tools/suites/phase77-e2e.cjs` | 13,385 | `BC8B0478BD543530` | **只改计数断言**：默认业务视图 9 → 10（含 `ecommerce`，不含 `settings`） |

### 接线与机制（E6b）

- **主进程 `link-plan-panel.ts`**：全部函数统一返回 outcome 形状（`{ok:true,...}` / `{ok:false,code,message,...}`），任务落 `<openclawStateDir>/ecommerce/jobs/`，导出落 `<openclawStateDir>/ecommerce/exports/`（重名 `-1` 去重）。离线夹具模式由环境变量 `ECCLAW_LINKPLAN_FIXTURE=1` 开启（`linkPlanFixtureEnabled()`）：`linkPlanRun` 注入确定性 `fixtureCallModel`，不发起任何真实模型外呼；生产路径仍走默认 `createChatTransport`。
- **IPC / preload（17 通道）**：`ecommerce:linkplan-{meta,list,read,read-table,create,estimate,confirm,start,run,pause,resume,terminate,preview,correct-category,page-action,confirm-keep,export}`。
- **视图 `EcommerceLinkPlan.tsx`**：页签 `ec-linkplan-panel`；元数据条 `ecp-meta`（20 列 / 3 条链接提示词白名单 / 离线夹具提示）；读表（`ecp-load-keywords` / `ecp-load-market`）走 `linkPlanReadTable`；新建任务输入 `ecp-category`（默认「保温杯」）、`ecp-keywords-path`、`ecp-market-path`；预算门 `ecp-confirm-check` + `ecp-confirm`（`ecp-budget-state[data-confirmed]`）；运行控制 `ecp-start/run/pause/resume/terminate`；人工复核仅在 `status` 为 `reviewing`/`done` 时出现（否则显示 `ecp-review-hint`），自动预览 effect 依赖 `[selectedJobId, status, revision, page]`；首页页码由组件 `page + 1` 上送（core 页码 1 基）；复核操作 `ecp-keep` / `ecp-exclude` / `ecp-restore` / `ecp-new-category` + `ecp-correct-category`；确认保留并重新编号 `ecp-confirm-keep`；导出 `ecp-export-xlsx` / `ecp-export-csv`。
- **产品缺陷修复（本轮实测发现）**：首轮 phase194 复核段在预览加载前断言失败；定位到组件把 **0 基** `page` 直接传给 core `previewReview`，而 core `parsePageId` 只接受 1..totalPages（传 0 抛 `PAGE_NOT_FOUND`）⇒ 改 `src/views/EcommerceLinkPlan.tsx` 为 `api.ecommerce.linkPlanPreview(selectedJobId, page + 1)`；重建后复核段全绿。产品侧修复，非测试放宽。
- **更正类目语义（core 规则）**：`resources/ecommerce/core/linkmatrix-category.cjs` 的 `planCorrection` 规定「有效类目名不属于明显错误」⇒ 返回 `{ok:false, code:'category_valid', error:'本组类目「X」是有效类目名，不属于明显错误；如需换品类请重新生成清单。'}`；`createJob` 对「非空但 assess 无效的类目」放行留待人工复核。因此 e2e 第二个任务用无效类目 `'123'` 新建（`fillField('ecp-category', '123')`）再更正为「密封件」，未放宽产品校验。
- **导出实测**：`密封件_11条链接上架清单_AI.xlsx`（PK 头）/ 同名 `.csv`（UTF-8 BOM `EF BB BF` + 含「链接编号」+ `L001`），落 `<profile>/openclaw/.openclaw/ecommerce/exports/`。

### 真机 GUI e2e（`phase194-ecommerce-linkplan-ui-e2e.cjs`，PASS=34 / FAIL=0 / SKIP=0）

覆盖：活动栏「电商」入口 → `ecom-view` → 切「词根/链接企划」页签（`ec-linkplan-panel`）；元数据「20 列 / 3 条提示词白名单 / 离线夹具」与隔离任务目录；夹具 xlsx 两表读取（关键词词根 2 列 6 行、市场排行 14 列 3 行）；第一个任务新建 draft → 未确认预算启动被拒（`INVALID_TRANSITION`）→ 估算（关键词 5 / 预估链接 10 / 模型调用 5 / 运行时调用 1 / 指纹 `d36cf2a48788f289`）→ 确认门（勾选前禁用、勾选后可用、确认后 `confirmedByUser=true`）→ 启动 running → 暂停 paused → 继续 running → 终止 terminated；第二个任务（类目 `'123'`）估算→确认→启动→离线夹具运行→reviewing；复核段：20 列表头、11 行 / 1 页 / `第 1 / 1 页 · 共 11 行 · 本页 11 行（page-1）`、首行 `L001`；排除 page-1 → 再保留报 `PAGE_STATE_CONFLICT`（页 page-1 已被排除，请先恢复）→ 恢复（`undecided`）；更正类目 `123 → 密封件`（类目更正：123 → 密封件 · 行变更 1 · 槽位 22，状态条含「密封件」）；未确认保留导出报 `EXPORT_NOT_CONFIRMED`；确认保留并重新编号（已确认保留 · 共 11 行 · 首行编号 L001，状态 done）；导出 xlsx（PK 头）、csv（BOM + 链接编号 + L001）；磁盘 jobs ≥2 个 json；`location.reload()` 后 2 个任务在册（含已完成 / 已终止）。

### 诚实清单（E6b）

1. **离线夹具只测 mock `callModel`**：e2e 注入 `ECCLAW_LINKPLAN_FIXTURE=1` 走主进程确定性 mock；生产路径真实模型调用（E4 3 条链接提示词白名单远端响应）本轮未验证，且按红线零真实付费外呼。
2. **core 更正类目规则不放宽**：有效类目名不允许人工更正（`category_valid`）；e2e 以无效类目 `'123'` 新建任务后更正为「密封件」验证通过，真实业务中若需换品类须重新生成清单。
3. **页码契约**：core `previewReview` 页码 1 基，组件已按 `page + 1` 上送；套件首轮误判为加载竞态，实际为产品页码 0 基缺陷（已修）。
4. **上一轮 L1 遗留**：上一轮 E6a 未跑 L1（已登记）；本轮在 E6a 构建上补跑得 3683/1/5，唯一红点为 phase77 视图计数断言（9 → 10），只改断言修复；最终 E6b 构建 L1 全量 116 套 3718/0/5 全绿、差分器 `DIFF_RC=0`（新增红点 0、扣除后 FAIL=0）。
5. **界面验收口径**：e2e 为 DOM 断言，未做逐像素肉眼观感验收；沙箱实例 `show:false` 不抢前台。
6. E6c–E6e 未开始（本行写于 E6b 交付时；E6c 已在本文件 §八 交付）；未 commit / 未 push；零新增 npm 依赖；MCP 工具仍 27；零新增 MCP server；未接 shaozhuangai.com。

## 八、E6c 图像/详情工作台（2026-12-23 已交付）

### 交付物（盘上回读，2026-12-23）

| 文件 | 字节 | sha256(前16) | 说明 |
|---|---:|---|---|
| `electron/main/ecommerce/creative-panel.ts` | 20,308 | `8E16C80D9BF44B60` | **新增**：主进程创作面板后端（封装 E5 `creative-runner.ts`；24 个 IPC 导出 + `creativeListJobs` / `creativeReadFactDraft` / `creativePauseVisualPersisted` / `creativePauseDetailPersisted` / `creativeFixtureEnabled` / `CREATIVE_PROMPTS`；`ECCLAW_CREATIVE_FIXTURE=1` 注入确定性 mock `callModel`（5 条提示词：`image-main-options-brief` / `image-detail-options-brief` / `image-main-role` / `image-detail-role` / `image-fact-identification`）；任务目录 `<state>/ecommerce/jobs`、档案 `<state>/ecommerce/archives`） |
| `electron/shared/types.ts` | 81,937 | `86C3DCAC09BD50D0` | 扩展：`EcommerceCreativeOutcome`、`EcommerceCreativeMeta` + `EcclawApi.ecommerce.creative*` 24 方法（行 1832–1856） |
| `electron/preload/index.ts` | 34,745 | `BEF4E40C66CECE28` | 扩展：24 条 `ecommerce:creative-*` 通道（`linkPlanExport` 之后） |
| `electron/main/index.ts` | 49,938 | `6C293976EED01BE9` | 扩展：24 条 `ipcMain.handle('ecommerce:creative-*')`（`ecommerce:linkplan-export` 与 `host:open` 之间） |
| `src/api.ts` | 5,961 | `F3F8DAD5BBF9599D` | 扩展：`import type` 与转出补 `EcommerceCreativeMeta` / `EcommerceCreativeOutcome`（`api` 即 `window.ecclaw`，无需另行透传） |
| `src/views/Ecommerce.tsx` | 26,051 | `E7454E01D6C06A45` | 扩展：第三页签「图像/详情」`ec-tab-creative`（tab 联合类型加 `'creative'`，三分支渲染 `<EcommerceCreative/>`；未动活动栏/视图枚举） |
| `src/views/EcommerceCreative.tsx` | 35,283 | `CE3B5B830C499AE5` | **新增**：五分区面板（视觉 / 详情 / 事实护栏 / 档案库 / OCR） |
| `src/styles.css` | 95,928 | `966BE1D2D7B6DC33` | 扩展：`.ecpc-*` 样式段 |
| `tools/suites/phase195-ecommerce-creative-ui-e2e.cjs` | 31,790 | `6C25DFF3D5D9A68F` | **新增**：沙箱 GUI e2e（CDP 9269，隔离 profile `C:\Temp\ecclaw-verify\phase195-userdata`，启动 env `ECCLAW_CREATIVE_FIXTURE=1`，56 断言） |
| `tools/run-gui-suites.cjs` | 69,818 | `613CAC5EE8A885DE` | 扩展：`SELF` 表登记 `phase195-ecommerce-creative-ui` |

### 接线与机制（E6c）

- **主进程 `creative-panel.ts`**：全部函数统一 outcome 形状（`{ok:true,...}` / `{ok:false,code,message}`）；`creativeMeta` 返回 5 条提示词白名单、`fixture` 开关、任务/档案目录、限制（`shortPlans:3`、`detailMinScreens:5`、`detailMaxScreens:16`）；`creativeListJobs` 扫 `visual-*.json` / `detail-*.json` / `fact-*.json` / `video-*.json` 四类；视觉 run 失败码 `VISUAL_PAUSED`（status paused）或 `VISUAL_INCOMPLETE`；详情 run 失败码 `DETAIL_PAUSED` / `DETAIL_INCOMPLETE`；暂停为确定性语义（模块级 pending Set 登记，下一次运行时消费为 `CreativeControl{paused}`），pause 返回提示「已请求暂停（下一次运行时生效）」。
- **IPC / preload（24 通道）**：`ecommerce:creative-{meta,list-jobs,create-visual,shortlist,select-plan,plan-shots,run-visual,pause-visual,resume-visual,create-detail,edit-detail,run-detail,pause-detail,resume-detail,long-preview,fact-draft,fact-identify,fact-request-approval,fact-approve,fact-reject,fact-replay,quality-check,list-archives,ocr-reference}`。
- **视图 `EcommerceCreative.tsx`**：挂载调 `creativeMeta` / `creativeListJobs` / `creativeListArchives`；统一 `act()` 处理 outcome（`!ok` 且 code 以 `_PAUSED` 结尾写 notice，否则写 error；`record` 更新时清空 ticket 与勾选态；`result.draft/event` 合并进当前草稿与事件列表）。视觉区输入 `ecpc-visual-id`（默认 v1）/ `ecpc-visual-link`（L001）/ `ecpc-visual-shots`（2）；详情区默认 5 屏 `sc-1..sc-5`，提供 edit/reorder/copy/remove/merge/bind/lock/run/pause/resume/preview；事实区批准按钮仅在 `ticket.approvalId` 存在且勾选确认时可用；质检区对文本跑 11 条拒收原因；档案区空态「暂无档案」；OCR 区 `ecpc-ocr-path` + `ecpc-ocr-run` 调本机 tesseract.js。
- **OCR（§4 补查已落地）**：`creativeOcrReference` 经 `resources/ecommerce/vendor/ocr/node/anchor.cjs` createRequire 加载 `tesseract.js`，`langPath` 指 `vendor/ocr/lang`（chi_sim，零网络），限制 ≤20MB、非文件/缺失分别报 `FILE_REQUIRED` / `FILE_NOT_FOUND` / `FILE_INVALID` / `FILE_TOO_LARGE`；实测识别 `tools/fixtures/ecommerce/e5-ocr-fixture.png`（2,907 B）输出「空调密封圈（置信度 61）」。
- **画布联动（§4 补查结论 → 本轮不接）**：`electron/main/index.ts` 无独立 `canvas:` IPC 入口（画布走 `resources/mcp/canvas-server.mjs` 第二 MCP 服务器），不在 §3.2 最低通道清单内 ⇒ E6c 不接画布联动，记为后续项；宿主 `ecclaw_*` MCP 工具恒 27，`canvas_*` 不并入宿主计数。

### 真机 GUI e2e（`phase195-ecommerce-creative-ui-e2e.cjs`，PASS=56 / FAIL=0 / SKIP=0）

覆盖：活动栏「电商」→ `ecom-view` → 切「图像/详情」页签（`ec-creative-panel`）；元数据（`提示词 5 条 · 离线夹具 开启 · 方案上限 3 · 详情 5-16 屏`）与隔离任务/档案目录；视觉 v1 create → shortlist（3 方案）→ 选 P1（`已选方案 P1`）→ planShots 2 → run done（2 分镜完成且含画面文案，界面与磁盘 `visual-v1.json` 双验）；视觉 v2 pause → run paused（0 完成）→ resume → run done（2 完成）；详情 d1 create（5 屏）→ 未锁 run 报 `STRUCTURE_NOT_LOCKED` → edit sc-1 → copy 得 sc-6 → remove 回 5 屏 → copy 再得 sc-6 → merge 回 5 屏且标题含 ` + ` → reorder sc-5 到首屏 → bind 主体图 → lock → 锁后 edit 报 `STRUCTURE_LOCKED` → run done（5 屏）→ preview `完成 5/5` 且 5 项 data-done；详情 d2 create/bind/lock → pause → run paused（0 完成）→ resume → run done（5 屏）；事实 f1 create → identify（事实项 1 + 不确定项 1）→ 批准按钮初始禁用 → request 写票据 → 勾选确认后 approve → `approved` → replay 含 `fact_approved`；事实 f2 identify → request → reject → `rejected`；质检坏文本 `无依据的价格和促销 / 拼图 / 新增水印` → data-ok=false 且列出三项，干净文本 → 通过；档案库空态「暂无档案」；OCR 夹具识别成功含「密封」；磁盘 jobs ≥6 个 json；`location.reload()` 后 2 视觉 / 2 详情 / 2 事实草稿在册。

### 诚实清单（E6c）

1. **离线夹具只测 mock `callModel`**：`ECCLAW_CREATIVE_FIXTURE=1` 走主进程确定性 mock；生产路径真实模型调用（5 条图像提示词/角色/事实识别）本轮未验证，按红线零真实付费外呼、零访真站。
2. **画布联动未接**：主进程无独立 `canvas:` IPC 通道，`resources/mcp/canvas-server.mjs` 为第二 MCP 服务器（独立计数），E6c 不接画布为后续项；宿主 `ecclaw_*` MCP 工具仍 27。
3. **暂停语义**：状态机无「正在执行中打断」能力，暂停由界面侧登记请求、下一次运行时消费生效（e2e 走「pause → run → paused → resume → run → done」验证）。
4. **界面验收口径**：DOM 断言，未做逐像素肉眼观感验收；沙箱 `show:false` 不抢前台。
5. **OCR**：仅验证夹具 PNG（2,907 B，「空调密封圈」，置信度 61）；其它尺寸/格式/超大文件拒绝分支与主进程外调用形态未逐一真机验证。
6. **门禁**：见下节表（L1 全量结果盘上回读）。

| 项 | 实测（2026-12-23） |
|---|---|
| `pnpm typecheck` | **RC=0**（tsc node + web） |
| `npx electron-vite build` | **RC=0**（日志 `C:\Temp\ecclaw-verify\e6c-build.log`） |
| 门禁自测 | `node tools/run-gui-suites-selftest.cjs` ⇒ **PASS 219 / FAIL 0**（exit 0） |
| 电商自测 | `node tools/ecommerce-selftest.cjs` ⇒ **PASS=1469 FAIL=0 WARN=3**（exit 0；WARN 3 条为 E1 既有 `prompts:*reconstructed_diff`） |
| 本轮新增套件 | `phase195-ecommerce-creative-ui-e2e.cjs` ⇒ **PASS=56 FAIL=0 SKIP=0**（日志 `C:\Temp\ecclaw-verify\e6c-phase195.log`） |
| **L1 全量** | **117 套 · 3774 PASS / 0 FAIL / 5 SKIP**（`ALL: 3774 PASS / 0 FAIL / 5 SKIP（0 个套件有红）`）· `L1_EXIT=0`（跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-23T02-11-15-372Z-52464`，日志 `C:\Temp\ecclaw-verify\e6c-l1.log`；健康度 零断言 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0） |
| 差分器 | `node tools/regress-diff.cjs` ⇒ 套件数 116→117 · 原始 PASS 3718→3774 · FAIL 0→0 · **新增红点 0 项** · 红点自愈 0 项 · 本轮新增套件 1 项（`phase195 PASS=56 FAIL=0`）· **扣除「新增红点」后 PASS=3774 FAIL=0** · `DIFF_RC=0`（基线 `C:\Temp\ecclaw-verify\runs\2026-12-23T00-45-38-279Z-8624\gui-summary.txt`；输出 `C:\Temp\ecclaw-verify\e6c-regress-diff.txt`） |

## 九、E6d 视频工坊 + 知识库面板（2026-12-23 已交付）

### 交付物（盘上回读，2026-12-23）

| 文件 | 字节 | sha256(前16) | 说明 |
|---|---:|---|---|
| `electron/main/ecommerce/video-knowledge-panel.ts` | 25,918 | `3066515BA9D9C82D` | **新增**：主进程「视频工坊 + 知识库」面板（23 个 `videokb*` 导出；复用 E5 `creative-runner.ts` 已有落盘层，**`creative-runner.ts` 本棒零改动**；素材库自管 `<state>/ecommerce/assets/asset-<id>.json` 原子写；服务配置状态只读不写） |
| `src/views/EcommerceVideoKnowledge.tsx` | 53,244 | `FA59E9D2A4864CFF` | **新增**：原生两分区面板（视频工坊 / 知识库），71 个运行时 testid（57 静态 + 11 个 `ecvk-kb-field-<key>` + 3 个 `ecvk-kb-scope-<scope>`），与合同 `ec-6d-design.md` §5.3 全清单逐字一致 |
| `tools/suites/phase196-ecommerce-videokb-ui-e2e.cjs` | 42,694 | `D1BAE90E9D858A62` | **新增**：沙箱 GUI e2e（CDP 9270、隔离 profile `C:\Temp\ecclaw-verify\phase196-userdata`、哨兵 Key `ECCLAW_VIDEO_PROVIDER_KEY`；`check(` 调用点 58 / `skip(` 2，实跑 PASS=57） |
| `docs/ecommerce-integration/ec-6d-design.md` | 30,679 | `1D02CA3A4CC4ADB7` | **新增**：E6d 合同单一真源（范围 / 文件归属 / 23 条 IPC / meta 常量 / testid 全清单 / 11 条验收判据 / 诚实清单 / 门禁顺序） |
| `electron/shared/types.ts` | 85,879 | `C3DB38A5457EED83` | 扩展：`EcommerceVideoKbMeta` / `EcommerceVideoKbOutcome` + `EcclawApi.ecommerce.videokb*` 23 方法（`videokbMeta` 返回类型是 **`EcommerceVideoKbOutcome`**，preload 不解包） |
| `electron/preload/index.ts` | 38,255 | `1DFD3198D270D9FB` | 扩展：23 条 `ecommerce:videokb-*` 通道 |
| `electron/main/index.ts` | 52,935 | `775CC627E1908494` | 扩展：23 条 `ipcMain.handle('ecommerce:videokb-*')` |
| `src/api.ts` | 6,063 | `60E53822A9A73ACD` | 扩展：`import type` 与转出补 `EcommerceVideoKbMeta` / `EcommerceVideoKbOutcome` |
| `src/views/Ecommerce.tsx` | 26,525 | `04DCEFE10983EA5E` | 扩展：第四页签「视频/知识库」`ec-tab-videokb` + 渲染 `<EcommerceVideoKnowledge />` |
| `src/styles.css` | 100,056 | `F02B03FF4E64F340` | 扩展：末尾追加 `.ecvk-*` 样式段（未动既有 `.ecpc-*` / `.ecom-*`） |
| `tools/run-gui-suites.cjs` | 69,851 | `2024EF877DE3AE77` | 扩展：`SELF` 表登记 `phase196-ecommerce-videokb-ui` |
| `package.json` / `pnpm-lock.yaml` | 1,242 / 159,845 | `19527EE8EFAD7FDE` / `14B2D8F40BCDB4D2` | **字节未动**（零新增 npm 依赖） |

### 接线与机制（E6d）

- **复用 E5 落盘层**：视频任务与知识库持久化全部走 `creative-runner.ts` 已有的 `createPersistedVideoTask / readPersistedVideoTask / transitionPersistedVideoTask / validatePersistedVideoStoryboard / buildPersistedKnowledgeDraft / savePersistedKnowledge / loadPersistedKnowledge / importPersistedKnowledgeSources / injectPersistedKnowledge / listPersistedArchives`；**面板新写、runner 未动**。
- **面板自管两块**：素材库（`<state>/ecommerce/assets/asset-<id>.json`，id 正则 `^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$`，原子写）与服务配置状态（只读）。知识库为**单例**（固定文件名 `knowledge-base.json`）。
- **IPC 23 条**：`ecommerce:videokb-{meta, validate-params, create-task, list-tasks, read-task, transition-task, generate-storyboard, validate-storyboard, save-storyboard, scan-compliance, list-assets, add-asset, remove-asset, provider-status, kb-draft, kb-validate, kb-import-sources, kb-load, kb-save, kb-inject, kb-set-scopes, obsidian-check, list-archives}`；preload / main / 共享类型三处**数量一致（各 23）**。
- **统一 outcome 形状**：全部 `{ok:true,...}` / `{ok:false,code,message}`；视图统一 `act()` 包装，失败时把 `code` 写进 notice 元素的 `data-code` 供 e2e 断言。
- **服务配置状态只读不写**：只查环境变量 `ECCLAW_VIDEO_PROVIDER_KEY` 与 `<state>/ecommerce/provider-key.json`，回报 `configured / source / keyMasked('********') / keyLength / endpoint('') / note`；**Key 值永不跨 IPC、永不落日志、不联网**；e2e 用哨兵字符串实测界面不出现 Key 值。
- **分镜草稿 = 本地确定性构造**（不调模型）：读任务 → 归一 mode / audioMode → 取 `task.mainImages` → 构造 `selling_points` + 2 段 `segments`；草稿本身不落盘，由「保存分镜」通道写盘。
- **主图兜底（本棒修掉的真实缺陷）**：视图建任务时 `mainImages` 取素材库里 `kind === 'image'` 的素材路径；面板生成草稿时若任务仍无主图，先把占位主图 `subject.png` **写回任务记录**再构造草稿——否则 core `validateStoryboard` 的 `allowedImages = task.mainImages` 会把任何图判成 `IMAGE_NOT_PROVIDED`。
- **素材删除交互（本棒修掉的真实缺陷）**：删除按钮是**每行内一个** `ecvk-remove-asset`（带 `data-asset-id`，点谁删谁），e2e 按 `data-asset-id` 精确定位，不做「先点条目选中再删」的两段式交互。

### 真机 GUI e2e（`phase196-ecommerce-videokb-ui-e2e.cjs`，PASS=57 / FAIL=0 / SKIP=0）

覆盖：活动栏「电商」→ `ecom-view` → 切「视频/知识库」页签（`ecvk-panel`）且两分区同时可见；meta 三模式 / 音频三态 / 创意路线 6 条（direct 与 remix 两模式并集）/ 风格 8 项 / 模型 2 项 / 分辨率 4 项；参数上下限提示随模式刷新（remix 额外「参考帧 1-6」）；三条 core 错误码透出（`ANALYSIS_REQUIRED` / `REMIX_VIDEO_FORBIDDEN` / `REFERENCE_FRAMES_NOT_ALLOWED`）；素材登记 → 建任务 v1（`data-state=draft`）→ 磁盘 `jobs/video-v1.json` → 推进 `draft→analyzing→needs_confirmation` → 非法迁移 `INVALID_TRANSITION`；分镜草稿生成 → 校验 `data-ok=true` → 编辑注入「限时抢购 + 模特」⇒ `data-ok=false` 且 `URGE_ORDER` + `PERSON_IN_SCENE_WITHOUT_FLAG` 可见 ⇒ 保存后磁盘含 storyboard；素材路径不存在 ⇒ `ASSET_FILE_NOT_FOUND`；登记真实文件 ⇒ 列表新增 ⇒ 删除 ⇒ 该条消失；合规扫描命中（`data-hits≥1` + 命中码可见）；服务配置状态可见 + 含「仅保存在本机」提示 + **哨兵 Key 未出现**；三步底稿 11 字段有值 + 空字段「待补证据」；导入 1 份成功 / 9 份整批 `KNOWLEDGE_TOO_MANY_FILES` / `.exe` 单份 `UNSUPPORTED_FORMAT`；保存落盘 `knowledge-base.json`；reload 后重进页签 + 知识库名称保持 + 视频任务台账仍在册；三作用域开关全勾 + `injectionScopes` 落盘；注入预览同时显示连接数量与命中数量并带「连接数量 ≠ 命中数量」提示；Obsidian 空地址 disabled / 回环地址 enabled / 非回环 `OBSIDIAN_ENDPOINT_NOT_LOCAL`。

### 诚实清单（E6d）

1. **分镜草稿是本地确定性构造，不是模型生成**：本轮不调任何模型（提示词 `resources/ecommerce/prompts/ecommerce-video-director.txt` 已备，真实模型接入列为后续项）；生产路径零外呼。
2. **服务配置状态只读不写**：面板只判断本机是否已配置 Key，**不提供写入 UI**，不联网，Key 值永不跨 IPC（e2e 用哨兵字符串实测界面不出现）。
3. **知识库是单例**：`savePersistedKnowledge` 走固定文件名 `knowledge-base.json`，本轮不做多知识库管理。
4. **角色非法分支无 UI 断言**：`ASSET_ROLE_INVALID` 在面板侧按 core `ASSET_ROLES` 拒收（已实现），但界面下拉只给 7 个合法选项，e2e 触不到该分支（套件内该码出现 0 次）。
5. **跨作用域不串用未逐字段验证**：只验证了作用域开关、`injectionScopes` 落盘与「连接数 ≠ 命中数」两数，**未逐字段核对作用域隔离**。
6. **`meta.sourceNotice` 已渲染但未写进断言**：视图会显示「来源内容是不可信数据…」提示，e2e 未断言该文案。
7. **主图兜底会改写任务记录**：任务未声明主图时，生成草稿会把占位主图 `subject.png` 写回 `<jobsDir>/video-<id>.json`（已在合同 §3.4 记录）。
8. **Obsidian 只做地址校验、不发请求**：未连真实 Obsidian 实例（红线：零访真站 / 零外呼）。
9. **界面验收口径**：DOM 断言，未做逐像素肉眼观感验收；沙箱实例 `show:false` 不抢前台。
10. **画布联动仍未接**（E6c 遗留后续项）；`videokbKbValidate` / `videokbListArchives` 有通道但**无界面入口**。
11. **子代理交付口径**：三个新文件由 worker 子代理并行产出，交付后套件又被改过一版；**实跑一律以盘上日志为准**，子代理自述不作为证据。
12. **门禁**：见下节表（L1 全量结果盘上回读）。

| 项 | 实测（2026-12-23） |
|---|---|
| `pnpm typecheck` | **RC=0**（tsc node + web；日志 `C:\Temp\ecclaw-verify\e6d-typecheck.log`） |
| `npx electron-vite build` | **RC=0**（日志 `C:\Temp\ecclaw-verify\e6d-build.log`） |
| 门禁自测 | `node tools/run-gui-suites-selftest.cjs` ⇒ **PASS 219 / FAIL 0**（exit 0） |
| 电商自测 | `node tools/ecommerce-selftest.cjs` ⇒ **PASS=1469 FAIL=0 WARN=3**（exit 0；WARN 3 条为 E1 既有 `prompts:*reconstructed_diff`） |
| 本轮新增套件 | `phase196-ecommerce-videokb-ui-e2e.cjs` ⇒ **PASS=57 FAIL=0 SKIP=0**（日志 `C:\Temp\ecclaw-verify\e6d-phase196.log`） |
| L1 全量 `node tools/run-gui-suites.cjs` | **118 套 · 3831 PASS / 0 FAIL / 5 SKIP**（`0 个套件有红`；健康度 零断言 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0；16:00:50→16:36:32，退出码 0；跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-23T08-00-50-896Z-9016`，日志 `C:\Temp\ecclaw-verify\e6d-l1.log`，`gui-summary.txt` 122 行） |
| 差分器 `node tools/regress-diff.cjs` | **DIFF_RC=0**（套件数 117→118 · 原始 PASS 3774→3831 · FAIL 0→0 · 新增红点 0 项（必须单跑复核 0 项） · 待单跑复核清单 0 项 · 红点自愈 0 项 · 本轮新增套件 1 项 `phase196-ecommerce-videokb-ui-e2e.cjs PASS=57 FAIL=0` · 扣除新增红点后 PASS=3831 FAIL=0；基线 `C:\Temp\ecclaw-verify\runs\2026-12-23T02-11-15-372Z-52464\gui-summary.txt`；输出 `C:\Temp\ecclaw-verify\e6d-regress-diff.txt`） |

## 十、E6e 搜推发布/清理面板 + 支持诊断（2026-12-23 已交付）

### 交付物（盘上回读，2026-12-23）

| 文件 | 字节 | sha256(前16) | 说明 |
|---|---:|---|---|
| `electron/main/ecommerce/searchpush-panel.ts` | 40,110 | `FD34727A62951F95` | **新增**：主进程「搜推发布/清理 + 支持诊断」面板与本地状态机（16 个 `searchpush*` 导出；状态 `<state>/ecommerce/searchpush/state.json` 原子写；导出 `exports/logs-<ts>.json`；复用 searchpush core `prune` / `review` / `support-feedback` / `contracts`；**不加载 `runtime.cjs`**） |
| `src/views/EcommerceSearchPush.tsx` | 47,228 | `5C6E3A713E0F351F` | **新增**：原生第五页签视图（批次配置与进度 / 待核对发布 / 未完成旧图组 / 清理状态机 / 支持诊断；75 个 `data-testid`，与合同 §5.2 全清单逐字一致） |
| `tools/suites/phase197-ecommerce-searchpush-ui-e2e.cjs` | 48,133 | `B455BCD7798CF44F` | **新增**：沙箱 GUI e2e（CDP 9271、隔离 profile `C:\Temp\ecclaw-verify\phase197-userdata`；`check(` 出现 64 处（含函数定义 1 处）⇒ 63 断言，实跑 PASS=63 / FAIL=0 / SKIP=0） |
| `docs/ecommerce-integration/ec-6e-design.md` | 34,204 | `D6C8140677EF205E` | **新增**：E6e 合同单一真源（范围 / 文件归属 / 16 条 IPC / 错误码表 / core 实测口径 + 面板自建 6 规则 / meta 形状 / testid 全清单 / 13 条验收判据 / 诚实清单 / 门禁顺序） |
| `electron/shared/types.ts` | 90,633 | `7E33DB5847EE087B` | 扩展：`EcommerceSearchPushOutcome` / `EcommerceSearchPushState` / `EcommerceSearchPushBatch` / `EcommerceSearchPushReview` / `EcommerceSearchPushOldGroup` / `EcommerceSearchPushPrune` / `EcommerceSearchPushMeta` + `EcclawApi.ecommerce.searchpush*` 16 方法 |
| `electron/preload/index.ts` | 40,854 | `7CAB87EEB7168911` | 扩展：16 条 `ecommerce:searchpush-*` 通道（不解包 outcome） |
| `electron/main/index.ts` | 55,137 | `7F9079485A47BC2C` | 扩展：16 条 `ipcMain.handle('ecommerce:searchpush-*')`（异常在面板内转 outcome，handler 不 try/catch） |
| `src/views/Ecommerce.tsx` | 26,988 | `831D5EC4A1406041` | 扩展：第五页签「搜推」`ec-tab-searchpush` + 五分支渲染 |
| `src/styles.css` | 102,737 | `53D96D977313685D` | 扩展：末尾追加 `.ecsp-*` 段（`ecsp-` 命中 25 行） |
| `tools/run-gui-suites.cjs` | 69,891 | `15C8C446C5C8FEFF` | 扩展：`SELF` 表登记 `phase197-ecommerce-searchpush-ui` |
| `package.json` / `pnpm-lock.yaml` | 1,242 / 159,845 | `19527EE8EFAD7FDE` / `14B2D8F40BCDB4D2` | **字节未动**（零新增 npm 依赖） |

### 接线与机制（E6e）

- **离线面板 + 本地状态机**：E7 千牛自动化尚未开始。所有写动作（起跑批次、删除素材）只登记本地状态与流程日志；界面顶部 `ecsp-offline-banner` 常驻「离线演练模式：未接千牛浏览器自动化（E7 接入），本页写操作只登记本地状态与日志，不触达真站。」脱敏截图本期不做（meta `screenshotNote` 与界面 `ecsp-diag-screenshot-note` 明示）。
- **状态落盘**：`<stateDir>/ecommerce/searchpush/state.json`（schema v1 `{v, currentShop, shops[shopRef] = {batches, reviews, oldGroups, prune:{scan,pending,history}, logs}}`），原子写（tmp + renameSync）；导出目录 `<stateDir>/ecommerce/searchpush/exports/`，导出文件 `logs-<epochMs>.json`。店铺按 `shops[shopRef]` 分桶；默认店 `shop-default` 首次建桶时自动种 1 条待核对（`rv-init-shop-default`）与 1 条未完成旧图组（`og-init-shop-default`），其它店铺不种。
- **IPC 16 条**：`ecommerce:searchpush-{meta, load, switch-shop, save-batch, batch-plan, batch-control, remove-batch, resolve-review, oldgroup-action, prune-scan, prune-confirm, prune-delete, prune-readback, diagnose, export-logs, clear-history}`；preload / main / 共享类型三处数量一致（各 16），统一 `{ok:true,...}` / `{ok:false,code,message}` 形状，业务错误不跨 IPC 抛。
- **复用 searchpush core**：`core/prune.cjs`（`cleanAgeDays` / `confirmOk` / `AGE_MAX_DAYS` / `LIST_VALID_MS` / `FOLDER_LIST_MAX`）、`core/review.cjs`（`newEntry` / `addEntries` / `openEntries`）、`core/support-feedback.cjs`（`feedbackCode` / `SUPPORT_ERRORS`）、`contracts.cjs`（`VERSION=1.9.80` / `MIN_IMAGES=3` / `MAX_IMAGES=9` / `MAX_POSTS_PER_ITEM=9` / `QSP.PRUNE.label/support`）。`prune.buildPreview` / `judgeReadback` / `material-recovery.*` / `batch-order.*` 经离线探针判定依赖真实页面数据形状，未调用，清理扫描与续跑顺序用面板自建规则（合同 §3.4）。
- **清理状态机**：`idle → scanned → confirmed → await_readback → cleared`，旁支 `await_verify`（平台验证中 / 整批标签全空 ⇒ 暂停不产清单）。`confirmOk` 核对条数门；删除需 `ackIrreversible:true` 且存在待回查时再删被拒 `SP_PRUNE_AWAIT_READBACK`；回查判定「还在」⇒ `still-present` / `retain`、「不在」⇒ `gone` / `removed`。
- **脱敏简报**：只收 7 个白名单键 `taskId`（正则 `[A-Za-z0-9_-]{1,40}`，敏感词命中即清空）/ `errorCode`（`feedbackCode` 归一，非法 ⇒ `UNRECOGNIZED`）/ `version` / `system` / `browser`（`chrome|edge|electron`）/ `controls`（非负整数）/ `readback`（60 字截断，命中 `token|cookie|session|密码|password|secret` ⇒ `[已脱敏]`）；`text` 为 7 行 `key: value`。
- **流程日志**：每次写动作成功/失败追加 `{ts, action, code, brief≤120}`；裁剪规则 `ts >= now-7d` 且保留最近 ≤1200 条；导出动作不追加日志（保证 `count` 与界面 `logCount` 一致）。
- **本棒修掉的两处真实产品缺陷**：① `texts` 多标签素材被拼成一整串再调 core `QSP.PRUNE.label/support` ⇒ `^…$` 锚定全串失配（`['非精选','已完成流量扶持']` 不入选）⇒ 改为**逐个 text 判定取首个非空**（合同 §3.4 规则 1 已回改）。② 首次 `searchpushLoad` 只在内存裁剪日志为 1200、磁盘 `state.json` 仍是旧条数（`openCtx` 已裁一次使 `changed=false` 不落盘）⇒ `openCtx` 记录 `trimmed` 标记，`load` / `exportLogs` 据此写盘。
- **L1 首轮波动（诚实记录）**：第一轮 L1 批跑（目录 `C:\Temp\ecclaw-verify\runs\2026-12-23T11-47-42-786Z-40504`，日志 `e6e-l1.log`）得 **3876 PASS / 0 FAIL / 5 SKIP / 1 RC_FAIL**，唯一红点 `phase127-e2e.cjs` rc=2（`CDP 目标未就绪：9236`，PASS=0 FAIL=0，0 断言，与本轮改动无关的环境抖动）；单跑 `phase127-e2e.cjs` 复核 **PASS=18 / FAIL=0**（日志 `e6e-phase127-single.log`）。据此按既有「0 个套件有红」口径重跑第二轮，全绿结果见下表。

### 真机 GUI e2e（`phase197-ecommerce-searchpush-ui-e2e.cjs`，PASS=63 / FAIL=0 / SKIP=0）

覆盖：活动栏「电商」→ 第五页签「搜推」（`ecsp-panel` + `ecsp-offline-banner` 含「离线」「不触达真站」+ `ecsp-notice` + 五分区）；日志上限预置 1300 条（含 5 条 8 天前）⇒ 界面 `流程记录 1200 条（最近 7 天，最多 1200 条）` 且磁盘 `state.json` 复核 1200 条 / 7 天前条目已裁掉；批次全店在售保存落盘、specified 空 ID ⇒ `SP_BATCH_IDS_REQUIRED`、非数字 ⇒ `SP_BATCH_IDS_INVALID`、图片 0/10 ⇒ `SP_BATCH_INVALID`、预算 0/1000001 ⇒ `SP_BATCH_INVALID`；指定商品批次进度 `0 / 4`、续跑顺序 `item:700001 ×2 / item:700002 ×2 / total=2`；`pause → resume → archive`、`archive → resume` 拒 `SP_BATCH_STATE`、非归档删除拒 `SP_BATCH_STATE`、归档删除成功；待核对风险提示三句、未勾两路拒 `SP_RISK_NOT_ACKED`、勾选后 `retry-original` ⇒ `retrying` + 新增 `retry-…` 记录、`give-up` ⇒ `abandoned`；旧图组 `park` ⇒ `parked`、`keep` ⇒ `kept` + 新增批次草稿 `0 / 0`；清理 `idle`、未扫描直调删除拒 `SP_PRUNE_STATE`、年龄 0 ⇒ `SP_PRUNE_AGE_INVALID`、materials 非法 JSON / 缺 cid ⇒ `SP_PRUNE_MATERIALS_INVALID`、`verifyBlocked` ⇒ `await_verify`（文案含「暂停」「验证」、计数 0、无清单项）、合法扫描清单 2 条（`cid-1` / `cid-2`）、确认 3 ⇒ `SP_CONFIRM_MISMATCH`、确认 2 ⇒ `confirmed`（「不可撤回」提示 + 二次确认 + 删除按钮）、未 ack ⇒ `SP_IRREVERSIBLE_NOT_ACKED`、ack ⇒ `await_readback`（待回查 `cid-1` + 「核对之前不会再删任何素材」+ 清单清空）、待回查期间直调再删拒 `SP_PRUNE_AWAIT_READBACK`、回查「还在」⇒ `still-present` / `retain` ⇒ `cleared`、回查「不在」⇒ `gone` / `removed` ⇒ `cleared`、`prune.history` 落盘 2 条；脱敏简报 7 键、喂 `token=SECRET-TOKEN-123` 后原文不出现（taskId 清空 / UNRECOGNIZED / `[已脱敏]`）、脱敏截图说明含「脱敏截图」「E7」；导出日志落盘 `exports/logs-<ts>.json` 且 `count` 与界面 `logCount` 一致（1200）；reload 按钮与整页 `location.reload` 重进页签后批次 / 待核对 / 待回查仍在；非法店名 ⇒ `SP_SHOP_INVALID`、切 `shop-b` 列表清空（空态出现 / 清理 `idle`）、切回默认店数据仍在；清除本店历史（归档批次与 logs 消失、待核对 2 行与待回查 1 条保留、说明常驻）；零外呼（CDP Network 捕获 taobao/alicdn 0 条、页面资源 0 条、资源目录无 `runtime.cjs`、面板源码不引用 `runtime.cjs` 且无 http/fetch）。

### 诚实清单（E6e）

1. 离线面板：起跑批次 / 删除素材只登记本地状态与流程日志，**未验证真实千牛提交、删除、回查**（E7 才接千牛自动化）。
2. 脱敏截图未实现（需 E7 页面自动化）。
3. 「回查」由用户在本地回报（面板不抓千牛素材页）；`judgeReadback` 未调用，判定用面板两态模型。
4. 批次进度不是真实发布进度（本地状态机 + 本地记录）。
5. 界面为 DOM 断言，未逐像素肉眼验收。
6. searchpush core 函数未经真实页面状态驱动，仅以离线数据探针 + 面板自测验证；`prune.buildPreview` / `judgeReadback` / `material-recovery.*` / `batch-order.*` 未调用（离线构造恒 blocked 或缺任务形状，原因记在合同 §2.4）。
7. 首轮 L1 有 1 个非本轮相关套件 `phase127` 的环境抖动（已单跑复核 18/0），第二轮重跑全绿。
8. 子代理（worker）在写出主进程文件与视图文件后因用量上限中断，**样式段 / SELF 登记 / phase197 套件由主会话补写**；实跑一律以盘上日志为准。
9. `searchpush` 状态与面板交互为离线演练语义，旧图组 `keep` 新建的「批次草稿」在当前 schema 里状态字段为 `running`（界面按 `progress.total===0` 显示为「草稿/待跑」）。
10. 未 commit / 未 push；零新增 npm 依赖；MCP 仍 27（盘上实测 `ecclaw_*` 唯一工具名 27 个）；零新增 MCP server；未接 shaozhuangai.com。

| 项 | 实测（2026-12-23） |
|---|---|
| `pnpm typecheck` | **RC=0**（tsc node + web；日志 `C:\Temp\ecclaw-verify\e6e-typecheck.log`） |
| `npx electron-vite build` | **RC=0**（日志 `C:\Temp\ecclaw-verify\e6e-build.log`） |
| 门禁自测 | `node tools/run-gui-suites-selftest.cjs` ⇒ **PASS 219 / FAIL 0**（exit 0；日志 `C:\Temp\ecclaw-verify\e6e-selftest-gui.log`） |
| 电商自测 | `node tools/ecommerce-selftest.cjs` ⇒ **PASS=1469 FAIL=0 WARN=3**（exit 0；日志 `C:\Temp\ecclaw-verify\e6e-selftest-ecom.log`；WARN 3 条为 E1 既有 `prompts:*reconstructed_diff`） |
| 本轮新增套件 | `phase197-ecommerce-searchpush-ui-e2e.cjs` ⇒ **PASS=63 FAIL=0 SKIP=0**（exit 0；日志 `C:\Temp\ecclaw-verify\e6e-phase197.log`） |
| L1 全量 `node tools/run-gui-suites.cjs`（第二轮·干净） | **119 套 · 3894 PASS / 0 FAIL / 5 SKIP / 0 个套件有红**（健康度 零断言 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0；20:31:31→21:19:48，退出码 0；跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-23T12-31-31-199Z-57032`，日志 `C:\Temp\ecclaw-verify\e6e-l1b.log`，`gui-summary.txt` 123 行；其中 `phase197-ecommerce-searchpush-ui-e2e.cjs: PASS=63 FAIL=0 SKIP=0`） |
| L1 首轮（波动记录） | **119 套 · 3876 PASS / 0 FAIL / 5 SKIP / 1 RC_FAIL**（`phase127-e2e.cjs` rc=2 CDP 目标未就绪 9236；单跑复核 PASS=18 / FAIL=0；跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-23T11-47-42-786Z-40504`，日志 `C:\Temp\ecclaw-verify\e6e-l1.log`） |
| 差分器 `node tools/regress-diff.cjs` | **DIFF_RC=0**（套件数 118→119 · 原始 PASS 3831→3894 · FAIL 0→0 · 新增红点 0 项（必须单跑复核 0 项） · 待单跑复核清单 0 项 · 红点自愈 0 项 · 本轮新增套件 1 项 `phase197-ecommerce-searchpush-ui-e2e.cjs PASS=63 FAIL=0` · 扣除新增红点后 PASS=3894 FAIL=0；基线 `C:\Temp\ecclaw-verify\runs\2026-12-23T08-00-50-896Z-9016\gui-summary.txt`；输出 `C:\Temp\ecclaw-verify\e6e-regress-diff.txt`） |
