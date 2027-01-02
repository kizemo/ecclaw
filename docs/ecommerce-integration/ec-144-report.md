# ecclaw 工具箱 E144 报告：主线计划调整（界面精度测试降级为计划待办）+ 文件库右键菜单（功能完善主线首轮）

> 日期：2027-01-02 · 批次：E144（阶段序 365）· 性质：**功能轮（含主线计划调整）** · 改共享契约三文件
> （`electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`）⇒ L1 全量必跑。
> 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · 未跑真站套件 · 未起接力链。

## 一、背景与选题

- **用户 2027-01-02 指示（原文）**：「之前已经讨论过，并得到你的认可，当前花费大量时间用在界面精度测试，是时间的浪费，应该推动整体开发向前进，先完成主要任务，让软件功能得到完善。精度测试等细节，可以放入计划待办中，待后期再完善。请调整计划推进任务。」
- **裁决落盘**：`docs/plan-ecclaw-function-backlog-2027-01-02.md`（本轮新增）——
  - 界面精度测试（全新高度六格 / 像素审计 / 掩码 / 像素基线）**降级为计划待办**（存档入口：`tools/reachable-grid.cjs`、`C:/Temp/ecclaw-verify/e143/reachable-grid-e143-final.json`、c46 §一百六十六；E143 余额 198 / 58 格未测 / 29 高度未测），不再作每轮默认主线；
  - **主线 = 功能开发完善**：按覆盖矩阵（`docs/relay/stage-1-c46-inventory.md` §2/§3）与 README「未实现（下一轮候选）」整理 P1/P2/P3 功能缺口清单，每轮挑一项有界缺口做闭环；
  - 达比主线两项（站点知识文档 331 份悬空指针、动作执行需自有宿主契约）继续挂起等外部输入，不硬造；零网络铁律 / 商业形态项（计费、遥测、远控通道等）不排入。
- **E144 选题**：文件库右键菜单 —— **重命名 / 复制副本 / 在文件夹中显示 / 删除（移入回收站）**。
  覆盖矩阵点名两行：「右键菜单 未实现」「复制 部分覆盖」；删除做成可恢复（系统回收站）而非永久删除。
- 原交接卡（E143）推荐的「全新高度第二十七批六格」依用户指示**作废/降级**为待办。

## 二、L1 触发探针

- 命令：`node tools/l1-stage-count.cjs --stage=E144 --stage-ordinal=365 --json=C:/Temp/ecclaw-verify/e144/l1-stage-count-e144.json`
  （开工探针 2027-01-02T14:11:24.967Z 落盘；输出 `判定：已触发 ⇒ 本阶段必须跑 L1 全量`，EXIT 0）。
- 判定：`verdict = TRIGGERED`。
  - 条件① `triggered = true`：共享契约三文件命中 E140 同日提交 `525c7ee`（开工时属同日程粒度假阳）；**本轮又实际改了共享契约三文件** ⇒ 条件① 实打实成立。
  - 条件②：`count = 1 / 5`（已闭合 0 + 在飞 1 E144 · 序 365）· 阈值 5 · 未触发。
  - 上次 L1 全量：E143 / 序 364 / 2027-01-02 / 122 套 / 3981-0-5。
  - 台账体检：阶段标题 362 条 · 序号重复 2 组 · 轮次标题 10 条 · 序回退 47 处（噪声最大序 228 < 364 ⇒ `confined`，不影响计数）。

## 三、实现（功能闭环）

- **主进程 `electron/main/library.ts`**：
  - `resolveLibraryFile(filePath)`：把路径解析到 `<state>/file-library/files` 内并确认是现存文件；越界抛「路径越界」，不存在抛 `code=FILE_NOT_FOUND`。
  - `renameLibraryFile(filePath, newBase)`：只改基名、保留原扩展名；基名走既有 `assertSafeFileBase` 校验（非法抛 `FILENAME_INVALID`）；目标已存在时拒绝覆盖（`code=FILE_EXISTS`「同名文件已存在」）。
  - `duplicateLibraryFile(filePath)`：生成 `base-副本.ext` / `base-副本-2.ext`… 递增，不覆盖已有文件（与 `saveLibraryFile` 同口径）。
- **主进程 `electron/main/index.ts`**：新增 IPC —— `files:rename`、`files:duplicate`、`files:delete`（`shell.trashItem` 移入系统回收站，可恢复）、`files:reveal`（`shell.showItemInFolder`）。
- **共享契约**：`electron/preload/index.ts` 暴露 `files.rename / duplicate / remove / reveal`；`electron/shared/types.ts` 的 `files` API 类型同步补齐。
- **渲染侧 `src/App.tsx`（FilesView）**：
  - 文件行 `onContextMenu` 右键与行内「⋯」按钮均可打开菜单；遮罩点击 / 右键关闭；
  - 菜单四项：重命名（行内输入框，Enter 保存 / Esc 取消，只编辑基名不编辑扩展名）、复制副本、在文件夹中显示、删除（首次点击变「确认删除（移入回收站）」，二次点击才执行）；
  - 操作成功后重拉 `api.files.list()` 刷新列表；成功 / 错误分别显示 `data-testid=file-op-msg` / `file-op-error`；重命名当前打开文件时同步更新标题；删除当前打开文件时清空预览区。
- **样式 `src/styles.css`**：`.file-ctx-menu` / `.file-ctx-backdrop` / `.file-rename` / `.file-more`，全部使用主题变量（无裸色值）。
- **断言并入既有套件 `tools/suites/phase81-e2e.cjs`（铁律：不另起重叠套件）**：**+9 断言（28 → 37）** ——
  右键弹菜单 · 菜单四项齐全 · 遮罩关闭 · 「⋯」按钮也能打开 · 复制副本生成 `base-副本.ext` · 重命名新基名且保留扩展名 · 重命名撞名被拒（同名文件已存在）且文件仍在 · 删除二次确认（首次点击不删）· 确认删除后副本从列表消失（移入回收站）。
  - 铁律 23 登记：断言基线 `phase81-e2e.cjs` **28 → 37（+9 = 文件库右键菜单断言）**，变更来源写入 `docs/relay/c46-gate-baseline.md` §一百六十七。

## 四、实测（非 L1 门禁）

| 门禁 | 结果 |
| --- | --- |
| `pnpm typecheck` | EXIT 0（tsconfig.node + tsconfig.web 均无错） |
| `pnpm build` | EXIT 0（electron-vite build：main / preload / renderer 产物刷新） |
| `pnpm test` | **12 个自测全过，失败 0**（含 `guard-git-usage-selftest` 37 用例 · `optional-packages.selftest` 14 项等） |
| `pnpm test:ecommerce` | **PASS=1574 FAIL=0 WARN=3**（与历史基线恒等） |
| `pnpm check:outconsistency` | **OK**（out/ 与工作树一致：main 1 / preload 2 / renderer 11 个产物逐文件一致；resources/ 474 文件资源清单一致） |
| `pnpm test:encoding` | **PASS 237 / FAIL 0**（全部通过） |
| 单跑 `node tools/run-gui-suites.cjs phase81` | **PASS=37 FAIL=0 SKIP=0**（真实 profile 虚拟桌面实例 @9238；新增 9 条断言在真实运行应用里全过） |

- 按用户 2027-01-02 指示，本轮**不跑**视觉精度类门禁（e36 视觉审计 / 可达格网格等，已降级计划待办）；未跑真站套件 `phase3s` / `phase3q`；未出包。

## 五、L1 全量实跑与登记

- 命令：`node tools/run-gui-suites.cjs --l1-stage=E144 --l1-stage-ordinal=365`（cwd 仓库根；窗口 22:17:54 → 22:59:09 +08，**约 41 分 15 秒**；日志 `C:/Temp/ecclaw-verify/e144/l1-full-stage.out.log` 410 行 / 16,151 B）。
- 结果：**122 套 · PASS 3963 / FAIL 0 / SKIP 5 / 1 RC_FAIL（1 个套件有红）**；`=== ZERO: 0 个零断言套件 ===` · `=== 缺段: 0 个套件阶段未跑全 ===` · `=== 豁免: 0 个套件 rc≠0 但不计红 ===` · `=== SKIP_HEAVY: 0 个套件 SKIP≥PASS ===` · `=== ALL: 3963 PASS / 0 FAIL / 5 SKIP / 1 RC_FAIL（1 个套件有红）===`（EXIT 1，全量跑完）。
- 自动登记：跑批器已追加 `docs/relay/l1-full-runs.json`（**18 → 19 条**），末条 = `{ stage: "E144", stage_ordinal: 365, date: "2027-01-02", suites: 122, pass: 3963, fail: 0, skip: 5, summary: "C:/Temp/ecclaw-verify/runs/2027-01-02T14-17-54-610Z-368708/gui-summary.txt" }`；summary 文件存在（5,356 B / 127 行）。
- **唯一红点与单跑复核**：`phase184-workbench-entries-e2e.cjs` ⇒ **PASS=0 FAIL=0 SKIP=0 rc=1 RC_FAIL=1 class=TRUE_RED**，该套件日志（`gui-phase184-workbench-entries-e2e.log`）为 `[phase184] ERROR CDP 目标未就绪：9238 / out/renderer/index.html`，跑批日志紧随其后 `!! REAL 实例 @9238 已掉线 → 重启` ⇒ 根因 = 跑批期 REAL 实例瞬时掉线（非本轮改动导致）⇒ **单跑复核** `node tools/run-gui-suites.cjs phase184-workbench-entries` ⇒ **PASS=27 FAIL=0 SKIP=0**（与 E143 同值 27）⇒ 判为**跑批期抖动**，不回退产品。
- 跑批收尾：夹具 8897（pid 303580）/ 8898（pid 368724）已回收（reclaimed，端口已释放）· 端口 9238 pid 662848 仍存活=否。
- **差分判读四栏（铁律 83）**：`node tools/regress-diff.cjs C:/Temp/ecclaw-verify/runs/2027-01-02T13-19-36-965Z-645140/gui-summary.txt C:/Temp/ecclaw-verify/runs/2027-01-02T14-17-54-610Z-368708/gui-summary.txt --logs=C:/Temp/ecclaw-verify/runs/2027-01-02T14-17-54-610Z-368708 --json=C:/Temp/ecclaw-verify/e144/regress-diff-e144.json`（EXIT 0）：
  - **新增**：`0 项`（`added = []` · `mustRecheck = []` · `newSuites = []`）。
  - **消失 / 自愈**：`0 项`（`healed = []` · `lost = []` · `sameNoise = []`）。
  - **计数变化**：套件数 122（上轮 122）· PASS 3981 → **3963**（**+9** = `phase81-e2e.cjs` 28 → 37 新增断言全过；**−27** = `phase184-workbench-entries-e2e.cjs` 跑批期掉线未打断言、E143 同套件 27；净 −18）· FAIL 0 → **0** · `missing / missingPlanned / missingOutside / leftoverLogs / logSummaryMismatch` 均为 `[]`；`misc` 1 项 = phase184「摘要记 PASS=0 日志校正」提示。
  - **红点归属**：FAIL 口径新增红点 0 项；1 项 **RC_FAIL** 红点（phase184）= **跑批期抖动**（单跑全绿 27/0/0）⇒ 扣除新增红点后 PASS=3963 FAIL=0。

## 六、产物与提交

- **产品代码**（7 文件）：`electron/main/library.ts` · `electron/main/index.ts` · `electron/preload/index.ts` · `electron/shared/types.ts` · `src/App.tsx` · `src/styles.css` · `tools/suites/phase81-e2e.cjs`。
- **文档**：新增 `docs/plan-ecclaw-function-backlog-2027-01-02.md` · `docs/ecommerce-integration/ec-144-report.md`；追加 `docs/relay/c46-gate-baseline.md` §一百六十七 · `README.md` §5.357（含顶部索引行）· `task.md` 第三百六十五阶段正文；`docs/relay/l1-full-runs.json` 由跑批器自动追加。
- **交接卡**：`handoff-ecclaw-ecommerce-e144-2027-01-02.md`（不入库）；旧卡移入 `docs/archive/handoffs/`。
- **边界**：未跑真站套件（phase3s / phase3q）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改探针工具 · 未改历史台账条目（只追加）· 精度测试线按用户指示挂起待办（E143 余额 198 / 58 格未测不动）。
- **入库回执**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；4 个 commit（**不 amend**）：
  - feat `936deb3`（7 文件：`electron/main/library.ts` + `electron/main/index.ts` + `electron/preload/index.ts` + `electron/shared/types.ts` + `src/App.tsx` + `src/styles.css` + `tools/suites/phase81-e2e.cjs`）
  - docs(verify) `74e912a`（2 文件：`docs/ecommerce-integration/ec-144-report.md` + `docs/plan-ecclaw-function-backlog-2027-01-02.md`）
  - docs(ledger) `c3d7f94`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`）——探针 **TRIGGERED**（条件① 共享契约三文件改动 · 条件② 1 / 5）⇒ 已跑 L1 全量并登记（l1-full-runs.json 现 19 条，末条 E144 · 序 365 · 2027-01-02 · 122 套 3963/0/5；唯一红点 phase184-workbench-entries-e2e.cjs = 跑批期抖动，单跑复核 27/0/0 全绿）
  - docs(ledger) 回填本回执（上述 4 份带回执占位符的文件）
  - `handoff-ecclaw-ecommerce-e144-2027-01-02.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E145 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E145 --stage-ordinal=366`；主线 = 功能开发完善（选题见 `docs/plan-ecclaw-function-backlog-2027-01-02.md` 的 P1/P2 清单），界面精度测试按用户指示挂起待办。
