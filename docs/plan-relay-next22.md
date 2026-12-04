# 计划（待起链 · C25）· 差分器显式 --scope= 路径负例

> 本文件 = 目标确认（B33）+ 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写；handoff/prompt 不提交。
> 运行时 = `cc-haha`；`status=running` 只接受人起。目标取自 `handoff-ecclaw-c24-closeout-2026-12-04.md` §5 候选池 **#2**。

## 目标确认（B33）

- **确认轮时间**：2026-12-04，激活会话内一轮合并提问（3 问：目标批次 / MaxStages / 是否并入附加环）。
- **用户裁决原文**：第一轮合并提问**超时自动选中**推荐项（#2 / 4 环 / 不并入），按家规「超时自动选中 ≠ 裁决」⇒ 激活会话**未起链**、如实汇报；用户随后明确回复「**需要我裁决的事情，你来替我决策，继续推进**」= 授权激活会话代为裁决并继续。
- **激活会话代裁决（依据上述授权）**：目标 = 候选 **#2**（差分器 `--scope=` 显式路径负例）；`MaxStages = 4`（与 C24 同口径）；**不并入**附加环（单目标成链，写集最小、判据最清晰）。
- **确认后目标句（`-Target` 用这一句，逐字，不要改写）**：
  > C25 = 差分器显式 --scope= 路径负例：把 regress-diff.cjs 在 --scope= 显式给路径时的负例行为逐条钉死为可验证断言（路径不存在 / 路径是目录 / 合法 JSON 但非对象 / 空值 / 相对路径解析口径 / 显式 scope 而不给 --logs），消掉静默回落与静默忽略，并让显式路径与自动探测两条入口在 --json 上可区分；只改 tools/**（差分器与其自测），不改产品码/套件/.ps1，不新增依赖，不放宽任何既有断言，不跑全量 L1。
- **前置实测（2026-12-04，激活会话亲核）**：`HEAD == origin/main == b020a80`；`docs/relay.json` **不存在**（C24 已 move 腾位）；`LOCK_FREE`；
  端口 9223/9231/9238/9239/8897 **FREE**，**8898 被在位夹具占用**（pid 457184 = `node tools/fixtures/fixture-server.cjs`，父进程 463188 已退出 = 孤儿残留；**仓内工具夹具，非用户实例**）；
  工作树仅 5 个链前遗留 untracked（`electron/shared/clear-data.js` · `electron/shared/types.js` · `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`）。
- 链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。

## 基线（供 C25 起点核对）

| 口径 | 值 | 来源 |
|---|---|---|
| L1 全量基线 | **3202 PASS / 0 FAIL / 4 SKIP（107 套 · 0 红套件）**；可比口径 ≈3272/0/4 | C23 环 5 终版（C24 未跑全量 L1，沿用） |
| 跑批器自测 | **159 / 0** | C24 环 3 |
| 差分器自测 | **72 / 0** | C16/C20 起不变 |
| MCP 工具数 | **27** | 不变 |
| 新增依赖 | **0** | — |
| `.ps1` | 零字节改动；`i/lf w/lf attr/text eol=lf` | `.gitattributes` 仓级保证 |

## 已知事实（环 1 起点，激活会话亲核）

### 差分器 scope 入口（`tools/regress-diff.cjs`）

- `L72-81`：`scopeOpt = opt('scope')`；`scopePath = scopeOpt`；**仅当 `!scopePath && logsDir`** 才自动探测 `<logsDir>/gui-run-scope.json`（探测时 `scopeProbed = true`）。
- `L82-90`：`JSON.parse(fs.readFileSync(scopePath,'utf8'))` 包在 try/catch ⇒ 读不出走 `scopeReadError`。
- `L366-372`：`scopeMatchesCur` 判据 = `scope.ran` 非空且与 `curSuiteSet` 逐字相等；`scopeUsable = !!scope && !scopeReadError && scopeMatchesCur`。
- `L546-549`：提示分支 = `if (scopeReadError) '[scope 读不出]'` **else if (scope && !scopeMatchesCur) '[scope 过期]'`**。

### 已定位的负例缺口（环 1 须逐条复核并裁定期望行为）

| # | 负例 | 现状（据上） | 疑点 |
|---|---|---|---|
| N1 | `--scope=` 指向**不存在**的文件 | ENOENT ⇒ `scopeReadError` ⇒ `[scope 读不出]` + 回落全量，退出码 0 | 行为存在但**显式路径**无断言覆盖 |
| N2 | `--scope=` 指向**目录** | 读目录抛错 ⇒ 同 N1 路径 | 无断言覆盖 |
| N3 | `--scope=` 指向**合法 JSON 但非对象**（`null` / `false` / `0`） | `scope` 为 falsy ⇒ `scopeUsable=false`；而 `L549` 的 else-if 要求 `scope` truthy ⇒ **既不提示也不报错，静默回落全量** | **静默回落缺口**（最可能真缺口） |
| N4 | `--scope=` **空值**（`--scope=` 无路径） | `opt('scope')` 返回 `''`（falsy）⇒ 当成「没给」⇒ 若给了 `--logs` 还会**自动探测**别的 scope | **静默忽略用户显式意图**（最危险：可能套用别的轮的 scope） |
| N5 | `--scope=` 给**相对路径** | `fs.readFileSync` 相对 **process.cwd()** 解析，与 `--logs` 目录无关 | 解析口径未定义、无断言 |
| N6 | 显式 `--scope=` 且**不给 `--logs=`** | `scopePath` 非空 ⇒ scope 照常参与判定（可 usable=true），但 stdout 的 scope 段与 `--json.scope` 语义未覆盖 | 无断言覆盖 |
| N7 | 显式 `--scope=` 且 scope **可用** | `--json.scope` 里 `probed` 应为 `false`、`path` 为用户给的值 | 无断言覆盖（现有 T15/T16/T18/T19 全走**探测**或坏 JSON 路径） |

> 差分器自测现有 scope 组：T15（探测 + 定向）、T16（探测 + 全量轮）、T18（scope 过期）、T19（scope 读不出 ⇒ 坏 JSON 内容）。**显式 `--scope=` 路径的负例组为空** = 本链动机。

### 环境事实

- 9223 = 用户自己的实例，**全程不碰**；8897/8898 = 工具夹具。
- 8898 当前被**仓内**夹具 `tools/fixtures/fixture-server.cjs`（pid 457184，父进程已退出）占用 ⇒ 属「在位夹具」；**禁止静默 kill**，由环 1 判定其是否满足在位夹具判据（属主命令行 = 仓内 fixture-server.cjs），不满足才按 C24 已建立的纪律（用仓内副本重启并断言属主命令行）处理，且必须如实登记。
- `tools/read-run-log.ps1` 是 `.ps1`（**零字节红线**）⇒ 需人工给 `-LogDir`；本链不碰它。

## C25 四环设计

### 环 1 · 取证与口径裁定（零改动）

1. 逐条复核上表 N1–N7：读码 + **实跑探针**（临时目录一律 `C:\Temp\`）确认现状，不改任何文件。
2. 对每条给出**期望行为裁定**：提示文案 / 是否回落全量口径 / 退出码 / `--json.scope` 字段取值；并裁定 N3、N4 是否必须补提示（补 = 消掉静默，不放宽任何既有判定）。
3. 给出方案：改哪些文件 / 怎么改 / 风险 / 验收判据；写集越界 ⇒ `blocked`。
4. 本环**零改动**，只落 `docs/relay/stage-1-inventory.md`（含 N1–N7 现状表 + 裁定表 + 8898 在位夹具判定结论）。

### 环 2 · 实施（显式 scope 负例落地）

- `tools/regress-diff.cjs`：按环 1 裁定落地（补提示 / 补 `--json` 可区分字段 / 明确相对路径口径），**只补不松**：既有判定（`scopeUsable` / `scopeMatchesCur` / 过期回落 / 全量轮口径）**一字不改**，既有输出格式保持向后兼容。
- `tools/regress-diff-selftest.cjs`：**只增**显式 `--scope=` 负例组（覆盖 N1–N7），**不得放宽或删除既有断言**；既有 T15/T16/T18/T19 逐字保留。
- 验收：差分器自测 ≥ 72/0（只增不松，新增负例组全绿）；老用法（无 `--logs` / 无 `--scope`）输出逐字不变。

### 环 3 · 实测对拍

- 门禁：差分器自测（≥72/0 且新增组全绿）· 跑批器自测 **159/0**；`pnpm typecheck` / `pnpm build` RC0。
- 正例：显式 `--scope=` 可用 ⇒ 定向/全量判定与探测路径**结果一致**；自动探测路径零回归。
- 负例：N1–N7 **逐条实跑取证**（提示出现 / 回落口径 / 退出码 / `--json` 字段），落盘日志留 `C:\Temp\c25-stage3-*`（**红线：不删**）。
- **不跑全量 L1**（仅 `tools/**` 改动）；L1 基线沿用 3202/0/4，若实测认为必须跑则如实写明理由。
- 跑批器自测若因 8898 在位夹具冲突失败 ⇒ 按环 1 裁定的处置执行，**不得无主静默 kill**、不得删 `C:\Temp` 遗留。

### 环 4 · 收尾交接

- 收官总账 `docs/relay/stage-4-inventory.md`；复制归档 C24 同名产物为 `docs/relay/stage-{1..4}-c24-inventory.md`（**复制不删原件**）。
- 台账两笔 patch：先 `append_stage`，再 `stage_done` + 终态 `done` + `next_session_id=""`；释放链锁。
- **交人工**：git commit + push（**禁 `git add -A`**）；活台账 `docs/relay.json` move 腾位；
  README §5.175 新增 + §8「当前状态（2026-12-04 · C25）」+ 目录行「170 个阶段」；`task.md` 第一百七十阶段。

---

## 红线（本链专用）

- 写集仅 `tools/regress-diff.cjs` + `tools/regress-diff-selftest.cjs`（+ `docs/relay/stage-*-inventory.md` 产物 + 台账 patch）。
  **产品码零改动、套件零改动、`.ps1` 零字节改动**；MCP 恒 27；零新增依赖。
- 不放宽任何既有断言；不删既有断言；既有判定与输出格式向后兼容（老用法逐字不变）。
- 禁 `git add -A`；链环不做 git 写；**9223 全程不碰**；**禁止无主静默 kill 进程**（8898 在位夹具按环 1 裁定处置）。
- 台账只经 `docs/relay/relay-ledger.ps1` 闸门（`-Patch` / `-ExpectSha256`）；`status=running` 只属于人。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 ⇒ `blocked` 停下等人。
- **额度纪律**：当前会话模型为 MiniMax 系 ⇒ 额度块纪律生效（不得与其它重活并行占用同块）；环不得因 quota-guard 提醒自停，仅真 429 / 卡死算停链条件。

## 起链（激活会话执行）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "<上面确认后目标句，逐字>" -MaxStages 4 -PlanDoc docs/plan-relay-next22.md -Runtime cc-haha -StageTitles "1. 取证与口径裁定（零改动）; 2. 实施（显式 scope 负例落地）; 3. 实测对拍（自测 + 正例 + 负例）; 4. 收尾交接"
```

⚠ 不钉 `-Model`；`-PlanDoc` 传仓库相对路径；起链后按 ACTIVATION-PROMPT STEP 2 用 `relay-spawn.ps1 -Runtime cc-haha -PromptFile docs/relay/next-relay-prompt.txt -WorkspaceDir <repo root> -Execute -AdoptLock`。

## 铁律提醒（沿用 C21–C24）

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；不得自行加长 `max_stages`。
- 每环 prompt 的 hand-off 段逐环重写（序数改 4 处：`RELAY_LINK=` / CHAIN header / `You are relay stage N` / Session naming）。
- 判「某环做完了」须三证核对（台账该环 `done` + `c25-stageN-done.json` + 产物无 `PLACEHOLDER`）；被杀环 session id 永久不可复用。
- 台账写序：`append_stage` 一笔 → `stage_done`(+`bump_current_stage`/`next_session_id`) 一笔；末环 `set_status=done` 与 `stage_done` 同笔。
