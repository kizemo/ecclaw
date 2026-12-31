# E124 · 文档与开发环境规范化轮（阶段序 345 · 2026-12-31）

> 目标（用户原话）：「请规范 MCode 项目文档，对缺失的文档进行补充，冗余和重复文档进行删除。确保项目推进符合 MCode 的规范和最优化实践。」
> 本轮**零产品代码改动**，只动文档 / 工具 / 仓根卫生。

## 一、背景与目标

- **背景**：E123 收尾时提出「项目是否撰写了 MCode 对应格式的项目文档、是否需要优化」的复盘问题；E124 承接该问，把 MCode 侧的项目说明、项目 Hook 与测试入口补齐，并把仓根堆积的冗余 / 重复文档清掉。
- **目标三件事**：① 补齐缺失文档（对齐 agents.md spec + MCode 官方规范）；② 删除冗余与重复文档；③ 收尾按家规完成（四段文档 + 三段提交 + push + 交接卡 + 会话内 prompt + 非技术简述）。
- **开工探针**：`node tools/l1-stage-count.cjs --stage=E124 --stage-ordinal=345 --json=C:/Temp/ecclaw-verify/e124/l1-stage-count-e124.json` ⇒ **EXIT 0**（**4294 B** / 187 行 / sha16 `5AC7FC071694BC96` · `verdict = NOT_TRIGGERED`）⇒ 条件① 未触发（`changed=[]`）· 条件② **3 / 5**（closed 2 + in-flight 1）⇒ **不跑 L1 全量、不登记** `docs/relay/l1-full-runs.json`（仍 11 条 / 3228 B / sha256 `5670C8499D8ACCFF710EAAC6D6F8FC494274A68494D16AAD16D4AD71295C3F5C`）。

## 二、规范取证（官方依据）

| 依据 | 结论 |
|---|---|
| `init` skill（agents.md spec） | 六段：**Setup commands / Project layout / Code style / Testing instructions / PR & commit conventions / Security**；「Keep it tight — aim for under 80 lines」；文件已存在时不得擅自覆写 ⇒ 本轮取「**顶部追加、原家规不动**」 |
| MCode 官方文档索引 `https://agent.minimaxi.com/docs/llms.txt` | 项目级 Hook 官方路径 **`<project root>/.minimax/hooks.json`**（用户级 `{{DATA_DIR}}/hooks.json`）；事件表含 `PreToolUse` 等；`exit 2` = 阻止且 stderr 作原因；写完项目 Hook 需用户在 **设置 → 钩子 → 项目** 手动开启 |
| 官方记忆页 | 明示「**记忆不能替代项目文档**」⇒ 项目文档仍须落仓根 `AGENTS.md` |
| **纠错** | 官方**没有** `.mcode/` 目录约定 ⇒ **E123 交接卡「新建 `.mcode/`」的建议作废**，本轮改用 `.minimax/`（自造目录不符合「符合 MCode 规范」） |

## 三、补充缺失文档

| 文件 | 动作 | 盘上状态 |
|---|---|---|
| `AGENTS.md` | 顶部新增 `# ecclaw · agents.md 项目说明` + spec 六段，**家规原文一字未改**（中间 `---` 分隔） | 34635 B / 193 行 |
| `.minimax/hooks.json` | 新建：`PreToolUse` matcher=`bash` → `node tools/guard-git-usage.cjs`，timeout 5 | 361 B |
| `.minimax/README.md` | 新建：官方路径说明 + 启用方式 + 5 条护栏规则表 + 边界 | 2170 B |
| `tools/guard-git-usage.cjs` | 新建护栏脚本：命中禁用 git 写法 ⇒ `exit 2` + stderr 原因 | 3764 B |
| `tools/guard-git-usage-selftest.cjs` | 新建护栏自测（19 用例），并入 `pnpm test` | 2873 B |
| `tools/run-selftests.cjs` | 新建 `pnpm test` 真实入口（11 个静态自测） | 2136 B |
| `package.json` | 新增 `test` / `test:encoding` / `test:ecommerce` | scripts 10 项 / 1544 B |
| `docs/archive/README.md` | 新建：归档区说明（历史交接卡去哪、为何 gitignored） | — |

**未做**：`package.json` **不写** `packageManager`（pnpm 12 会把自身各平台二进制写进 `pnpm-lock.yaml` = 新增依赖，违反铁律 1）⇒ 锁文件已按字节还原、`git status` 对其 **clean**。

## 四、清理冗余与重复文档

清单：`C:\Temp\ecclaw-verify\e124\delete-manifest.txt`（251 行 · 精确路径 · **无通配符**）⇒ 已按全局红线**点名 + 二次确认**（用户选「全执行」）后执行。

| 组 | 对象 | 数量 | 处置 | 可恢复性 |
|---|---|---|---|---|
| A | 仓根 `prompt-*.md` | 141 | → 回收站 | gitignored ⇒ **不可从 git 恢复**（但走回收站可还原） |
| B | 仓根 384 B 空壳 `handoff-*.md` | 32 | → 回收站 | 内容为空骨架（hook 自动创建，抽查确认无实际内容） |
| C | `docs\plan-relay-next*.md` | 44 / 652.8 KB | `git rm` | **已入库 ⇒ git 历史可恢复** |
| D | `docs/hero-v2.png` | 1 | `git rm` | 与 `docs/hero.png` 逐字节相同 ⇒ 已入库可恢复 |
| E | `.claude\worktrees\` 陈旧 worktree | 13 | `git worktree remove --force` + 13 个已合并分支删除 | 各分支 **ahead=0**（无未合并提交）；各自未跟踪交接卡**先留底**再删 |
| — | 有内容 `handoff-*.md` | 546 | **搬移**到 `docs/archive/handoffs/` | **不删**，内容保留（另 13 份 worktree 留底 ⇒ 归档共 559 份） |
| — | 仓根散落日志 `fixture-writer-81.log` / `p88-w1.log` | 2 | 移入 `reports/` | 不删 |

## 五、护栏脚本与自测（防假阴性）

- 首轮用 PowerShell 管道测法判「护栏全失效」是**假阴性**（管道被 `Select-Object -First 1` 提前掐断 ⇒ 退出码与输出双双失真）。
- 改用 `spawnSync` 确定性喂参：17 个命令用例 + 2 个 fail-open 载荷用例 = **19**；实测 **8 个禁用写法全部 `exit=2`**、**5 个点名写法 `exit=0`**、**2 个异常载荷 `exit=0`**。
- 教训入仓：自测已并入 `pnpm test`（`tools/guard-git-usage-selftest.cjs`）⇒ 护栏此后有回归守卫，不会再退化成空壳。

## 六、门禁

- `pnpm test` ⇒ **TEST_EXIT=0**（11 个静态自测全绿：l1-stage-count / l1-record-run / regress-diff / e35-data / e36-visual-audit / reachable-grid / target-reachability / cdp-viewport-override / ps-decode / run-gui-suites / guard-git-usage）。
- out 一致性 ⇒ **OUT_EXIT=0**：`OK：out/ 与当前工作树一致（构建指纹逐文件核对通过；resources/ 资源清单亦一致）。（`package.json` 变更曾触发 `[source-drift]`，已 `pnpm build` 重建后转绿）
- 编码自测 ⇒ **ENC_EXIT=0** · 电商门禁 ⇒ **ECOM_EXIT=0**（WARN 3 = 既有 `reconstructed_diff` 噪声，非本轮新增）· 出包残留检查 ⇒ **PRE_EXIT=0**。
- 探针自测 T12 / T13 / T14 仍绿（家规 ↔ 工具互锁断言只查子串与单行匹配）。
- **落盘后复跑探针**：`node tools/l1-stage-count.cjs --stage=E124 --stage-ordinal=345 --json=C:/Temp/ecclaw-verify/e124/l1-stage-count-e124-after.json` ⇒ **EXIT 0** · `verdict = NOT_TRIGGERED` · 条件② **3 / 5**（台账写入后 E124 转为已闭合 ⇒ `closed_count=3` · `in_flight_count=0`）· 条件① `changed=0` ⇒ **仍未触发 L1 全量**，登记结论不变。

## 七、边界与未做

- 零产品代码改动 ⇒ 无新增断言组、**无基线变更登记**（铁律 23）；条件② 3/5 ⇒ 未跑 L1 全量；未跑 L0（无受影响族）· 未跑真站套件 · 未出包 · 未起接力链（`docs/relay.json` 不存在）· 未改历史台账条目（只追加）。
- **`.minimax/hooks.json` 默认不生效** ⇒ 需用户在 设置 → 钩子 → 项目 手动开启，**下一轮对话**起生效。
- 删除动作的不可恢复部分仅 A / B 两组（gitignored + 空壳），且走的是回收站（可还原）。

## 八、交付与入库

- **本轮产物**：`docs/ecommerce-integration/ec-124-report.md`（本文件）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §八十五 · `docs/relay/c46-gate-baseline.md` §一百四十六 · `README.md` §5.337 + 索引行改截至 §5.337 · `task.md` 第三百四十五阶段 · `AGENTS.md`（顶部六段 + 铁律 25）· `.minimax/*` · `tools/guard-git-usage*.cjs` · `tools/run-selftests.cjs` · `docs/archive/README.md` · 删除 44 份 `plan-relay-next*.md` + 1 份 `hero-v2.png` + 13 worktree + 13 分支 · 回收站 141 prompt + 32 空壳 · 归档 559 份交接卡。· **删除合计 244 项**（141 + 32 + 44 + 1 + 13 + 13）。
- **提交序列**：`chore(tools)` → `docs(agents)` → `chore(docs)` → **docs(verify)** → **docs(ledger)** → **docs(ledger) 回填 hash**（三段收官序列逐文件点名 `git add --` · **禁 `git add -A` / `git add .`** · **不 amend**）。
- `docs/relay/l1-full-runs.json` **未动**（本轮未跑 L1，仍 11 条）。`handoff-ecclaw-ecommerce-e124-2026-12-31.md` 按家规**不入库**（gitignored）。
- **入库回执**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push；提交序列 **chore(tools) → docs(agents) → chore(docs) → docs(verify) → docs(ledger) → docs(ledger) 回填 hash（首批 3 份）→ docs(ledger) 回填 hash（末批 2 份）**（**不 amend**）；逐文件清单与 hash 见本节末回填块。
  - **入库回执（2026-12-31）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push --ipv4 origin main`）；**7 个 commit（不 amend）**：
    - chore(tools) `7ccf5644058288b077c331fcc43cc8373c1df904`（6 文件：`.minimax/hooks.json` + `.minimax/README.md` + `tools/guard-git-usage.cjs` + `tools/guard-git-usage-selftest.cjs` + `tools/run-selftests.cjs` + `package.json`）
    - docs(agents) `848c0fe7a136680ac78525b96c7d07225facf717`（1 文件：`AGENTS.md`：agents.md spec 六段 + 铁律 25 + README §5.x 换行口径订正为 LF）
    - chore(docs) `1f5b28af466cd20696b25b0106d75d5584599d26`（47 文件：`.gitignore` + `docs/archive/README.md` + 44 份 `docs/plan-relay-next*.md` 与 `docs/hero-v2.png` 删除）
    - docs(verify) `30f9b2126661d868a7c5c7838d5bc042c2e3b0bb`（2 文件：`docs/ecommerce-integration/ec-124-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
    - docs(ledger) `2a69b0de82f18702a6bfc8dc045a41d593a84505`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`；本轮未跑 L1 ⇒ `docs/relay/l1-full-runs.json` 未动，仍 11 条）
    - docs(ledger) 回填本回执 `9006a6681a134999929c3d771bad6c1b0b0db63b`（首批 3 份：`ec-124-report.md` + `ec-36-visual-audit-usage.md` + `c46-gate-baseline.md`）
    - docs(ledger) 回填本回执（末批 2 份：`README.md` §5.337 + `task.md` 第三百四十五阶段）—— 本次提交
    - `handoff-ecclaw-ecommerce-e124-2026-12-31.md` 按家规**不入库**（gitignored）；`docs/archive/handoffs/`（559 份历史交接卡）已 gitignore。
