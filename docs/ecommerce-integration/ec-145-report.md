# ecclaw 工具箱 E145 报告：技能管理第一轮 —— 启用/停用开关 + 卸载用户技能（功能完善主线第二轮）

> 日期：2027-01-03（本地；探针与跑批器按 UTC 记 2027-01-02）· 批次：E145（阶段序 366）· 性质：**功能轮**
> 改共享契约三文件（`electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`）⇒ L1 全量必跑。
> 零新增 npm 依赖 · 宿主 MCP 工具数恒 27 · 未跑真站套件 · 未起接力链。

## 一、背景与选题

- 承接 E144「主线改为功能开发完善」裁决（`docs/plan-ecclaw-function-backlog-2027-01-02.md`），从 P1 清单取「技能管理」并**按子项拆轮**。
- **E145 选题**：技能管理（第一轮）——**启用/停用开关 + 卸载用户技能**。
  - 对应覆盖矩阵：「技能开关 UI 部分覆盖」「卸载 未实现」。
  - 留后续轮：「导入 SKILL.md」与「技能更新」。

## 二、L1 触发探针

- 命令：`node tools/l1-stage-count.cjs --stage=E145 --stage-ordinal=366 --json=C:/Temp/ecclaw-verify/e145/l1-stage-count-e145.json`
  （`generated_at = 2027-01-02T16:09:17.280Z`，EXIT 0；输出 `判定：已触发 ⇒ 本阶段必须跑 L1 全量`）。
- 判定：`verdict = TRIGGERED`。
  - 条件① `triggered = true`：共享契约三文件有改动（E144 feat `936deb3` 已提交；本轮又改同一组三文件 ⇒ 实打实成立）。
  - 条件②：`count = 1 / 5`（已闭合 0 + 在飞 1〔E145 · 序 366〕· 阈值 5 · 未触发）。
  - 上次 L1 全量：E144 / 序 365 / 2027-01-02 / 122 套 / 3963-0-5。
  - 台账体检：阶段标题 363 条 · 序号重复 2 组（93、3）· 轮次标题 10 条 · 序回退 47 处（噪声最大序 228 < 365 ⇒ `confined`，不影响计数）。

## 三、实现（功能闭环）

- **共享契约 `electron/shared/types.ts`**：
  - `SkillInfo` 增 `enabled: boolean`（技能是否启用）；
  - `EcclawApi.skills` 增 `setEnabled(name, enabled)` 与 `remove(name)`。
- **主进程 `electron/main/library.ts`**：
  - 停用状态落盘到 `ecclaw-settings.json` 顶层键 `skillsDisabled: string[]`（沿用 `readSettings` / `writeSettings` 既有设置机制，**按名记录、不删技能文件**，可重新启用）；
  - `readDisabledSkillNames()` 读取停用名集合；`readSkillMeta(dir, origin, disabled)` 增参并返回 `enabled: !disabled.has(name)`；`listSkills()` 读集合后计算每个技能的 `enabled`；
  - `setSkillEnabled(name, enabled)`：技能不存在抛「技能不存在」；按启用/停用增删名单，排序写盘，返回 `listSkills()`；
  - 卸载复用既有 `deleteSkill`（**只允许删除用户自建技能**；托管技能后端拒绝「只允许删除用户自建技能」）。
- **主进程 `electron/main/index.ts`**：新增 IPC `skills:set-enabled`（`setSkillEnabled(name, enabled)`）；卸载沿用既有 `skills:delete`。
- **预加载 `electron/preload/index.ts`**：`skills` 暴露 `setEnabled`（invoke `skills:set-enabled`）与 `remove`（invoke `skills:delete`）。
- **渲染侧 `src/App.tsx`（SkillsView）**：
  - 每行新增状态标签（`data-testid=skill-state-<name>`：已启用 / 已停用）与开关按钮（`data-testid=skill-toggle-<name>`：停用 / 启用）；
  - 用户技能行新增卸载按钮（`data-testid=skill-delete-<name>`：首次点击变「确认卸载」，二次点击才执行；托管技能不显示该按钮）；
  - 卸载当前正在编辑的技能时同步清空编辑器；成功 / 错误分别显示 `data-testid=skill-op-msg` / `skill-op-error`。
  - 样式复用既有 `.link` / `.tag` / `.hint` / `.error-text` 与主题变量（无裸色值，未改 `src/styles.css`）。

## 四、断言与实测（非 L1 门禁）

- **断言并入既有套件 `tools/suites/phase76-e2e.cjs`**：**+7 断言（60 → 67）** ——
  新建技能默认已启用 · 行内有开关与用户技能卸载按钮 · 停用生效并落盘 `skillsDisabled` · 重新启用后移出 `skillsDisabled` · 托管技能无卸载按钮且后端拒绝卸载 · 卸载需二次确认（首次点击变「确认卸载」且不删）· 确认卸载后从列表消失。
  - 铁律 23 登记：断言基线 `phase76-e2e.cjs` **60 → 67（+7 = 技能管理开关与卸载断言）**，变更来源写入 `docs/relay/c46-gate-baseline.md` §一百六十八。
  - 单跑首次复现失败（新增 7 条全红：`rowFound=false`）——根因：测试用 `window.ecclaw.skills.save` 直调 API 落盘、绕过前端 `onChange`，React 列表未刷新；修测试：切技能页后点顶栏刷新（`data-testid=topbar-refresh`）重拉清单 ⇒ 重跑全绿（非产品缺陷）。

| 门禁 | 结果 |
| --- | --- |
| `pnpm typecheck` | EXIT 0（tsconfig.node + tsconfig.web 均无错） |
| `pnpm build` | EXIT 0（electron-vite build：main / preload / renderer 产物刷新） |
| `pnpm test` | **12 个自测全过，失败 0**（含 `guard-git-usage-selftest` 37 用例 · `optional-packages.selftest` 14 项等） |
| `pnpm test:ecommerce` | **PASS=1574 FAIL=0 WARN=3**（与历史基线恒等） |
| `pnpm check:outconsistency` | **OK**（out/ 与工作树一致：main 1 / preload 2 / renderer 11 产物逐文件一致；resources/ 474 文件资源清单一致） |
| `pnpm test:encoding` | **PASS 237 / FAIL 0**（全部通过） |
| 单跑 `node tools/run-gui-suites.cjs phase76-e2e` | **PASS=67 FAIL=0 SKIP=0**（真实 profile 虚拟桌面实例 @9238；新增 7 条断言在真实运行应用里全过） |

- 按用户 2027-01-02 指示，本轮**不跑**视觉精度类门禁（e36 视觉审计 / 可达格网格等，已降级计划待办）；未跑真站套件 `phase3s` / `phase3q`；未出包。

## 五、L1 全量实跑与登记

- 命令：`node tools/run-gui-suites.cjs --l1-stage=E145 --l1-stage-ordinal=366`（cwd 仓库根；窗口 00:16:34 → 00:51:55 +08，**约 35 分 21 秒**；日志 `C:/Temp/ecclaw-verify/e145/l1-full-stage.out.log` 408 行 / 16,127 B）。
- 结果：**122 套 · PASS 3997 / FAIL 0 / SKIP 5 / 0 RC_FAIL（0 个套件有红）**；`=== ZERO: 0 个零断言套件 ===` · `=== 缺段: 0 个套件阶段未跑全 ===` · `=== 豁免: 0 个套件 rc≠0 但不计红 ===` · `=== SKIP_HEAVY: 0 个套件 SKIP≥PASS ===` · `=== ALL: 3997 PASS / 0 FAIL / 5 SKIP（0 个套件有红）===`（EXIT 0）。
- 自动登记：跑批器已追加 `docs/relay/l1-full-runs.json`（**19 → 20 条**），末条 = `{ stage: "E145", stage_ordinal: 366, date: "2027-01-02", suites: 122, pass: 3997, fail: 0, skip: 5, summary: "C:/Temp/ecclaw-verify/runs/2027-01-02T16-16-34-157Z-838732/gui-summary.txt" }`；summary 文件存在（5,327 B / 126 行）。
- 跑批收尾：夹具 8897（pid 738832）/ 8898（pid 836532）已回收（reclaimed，端口已释放）· 端口 9238 pids 188832 / 44768 杀掉=无、仍存活=否。
- **差分判读四栏（铁律 83）**：`node tools/regress-diff.cjs C:/Temp/ecclaw-verify/runs/2027-01-02T14-17-54-610Z-368708/gui-summary.txt C:/Temp/ecclaw-verify/runs/2027-01-02T16-16-34-157Z-838732/gui-summary.txt --logs=C:/Temp/ecclaw-verify/runs/2027-01-02T16-16-34-157Z-838732 --json=C:/Temp/ecclaw-verify/e145/regress-diff-e145.json`（EXIT 0）：
  - **新增**：`0 项`（`added = []` · `mustRecheck = []` · `newSuites = []`）。
  - **消失 / 自愈**：`0 项`（`healed = []` · `lost = []` · `sameNoise = []`）。
  - **计数变化**：套件数 122（上轮 122）· PASS 3963 → **3997**（**+34** = `phase76-e2e.cjs` 60 → 67 新增断言 +7 · `phase184-workbench-entries-e2e.cjs` 上轮跑批期掉线记 0、本轮 27/0 正常通过 +27）· FAIL 0 → **0** · `misc / missing / missingPlanned / missingOutside / leftoverLogs / logSummaryMismatch / needsHuman` 均为 `[]`。
  - **上轮口径提示**：`prevUndercount` 1 项 = `phase184-workbench-entries-e2e.cjs`「上轮摘要记 PASS=0 FAIL=0，本轮 27/0 ⇒ 上轮口径漏计（E144 跑批期 REAL 实例瞬时掉线，上轮已单跑复核 27/0/0 全绿）」——非本轮新增，不计本轮红点。
  - **红点归属**：新增红点 0 项、0 个套件有红 ⇒ 扣除新增红点后 PASS=3997 FAIL=0。

## 六、产物与提交

- **产品代码**（6 文件）：`electron/main/library.ts` · `electron/main/index.ts` · `electron/preload/index.ts` · `electron/shared/types.ts` · `src/App.tsx` · `tools/suites/phase76-e2e.cjs`。
- **文档**：新增 `docs/ecommerce-integration/ec-145-report.md`；追加 `docs/plan-ecclaw-function-backlog-2027-01-02.md`（P1 清单进度 + §五 E145 选题）· `docs/relay/c46-gate-baseline.md` §一百六十八 · `README.md` §5.358（含顶部索引行）· `task.md` 第三百六十六阶段正文；`docs/relay/l1-full-runs.json` 由跑批器自动追加（19 → 20 条）。
- **交接卡**：`handoff-ecclaw-ecommerce-e145-2027-01-03.md`（不入库）；旧卡移入 `docs/archive/handoffs/`。
- **边界**：未跑真站套件（phase3s / phase3q）· 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改 `AGENTS.md` · 未改探针工具 · 未改历史台账条目（只追加）· 精度测试线按用户指示挂起待办（E143 余额 198 / 58 格未测不动）。
- **入库回执（2027-01-03）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；4 个 commit（**不 amend**）：
  - feat `eda91c9`（6 文件：`electron/main/library.ts` + `electron/main/index.ts` + `electron/preload/index.ts` + `electron/shared/types.ts` + `src/App.tsx` + `tools/suites/phase76-e2e.cjs`）
  - docs(verify) `22631a2`（2 文件：`docs/ecommerce-integration/ec-145-report.md` + `docs/plan-ecclaw-function-backlog-2027-01-02.md`）
  - docs(ledger) `a2b6fec`（4 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md` + `docs/relay/l1-full-runs.json`）——探针 **TRIGGERED**（条件① 共享契约三文件改动 · 条件② 1 / 5）⇒ 已跑 L1 全量并登记（l1-full-runs.json 现 20 条，末条 E145 · 序 366 · 2027-01-02 · 122 套 3997/0/5；0 个套件有红）
  - docs(ledger) 回填本回执（上述 4 份带回执占位符的文件；`docs/relay/l1-full-runs.json` 无占位符）
  - `handoff-ecclaw-ecommerce-e145-2027-01-03.md` 按家规**不入库**（gitignored）。
  - **下一棒提醒**：E146 开工第一步仍走探针 `node tools/l1-stage-count.cjs --stage=E146 --stage-ordinal=367`（E145 已实跑 L1 全量并登记 ⇒ 条件② 自 E145 起重新起算；注意条件① 同日口径 —— 若 E146 仍在 2027-01-02 UTC 开工，`--since=2027-01-02` 会继续把 E145 的契约提交 `eda91c9` 计入 ⇒ 探针仍报 TRIGGERED，须按探针跑 L1 并登记，或跨日后自然消解）；主线 = 功能开发完善（下一项可做技能管理剩余子项「导入 SKILL.md」/「技能更新」，或 P1 其他项，见 `docs/plan-ecclaw-function-backlog-2027-01-02.md`）。
