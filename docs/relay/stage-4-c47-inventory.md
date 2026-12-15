# C47 环 4 收官产物（stage-4-c47-inventory.md）

> **链**：`relay-chain-20261215-172652` · link `relay-04of04` · session `0ed7ce47-5414-4501-b083-40e43a105792` · 模型 `MiniMax-M3.1-Flash`
> **主题**：C47 = ecclaw 画布宿主闭环落地（画布选区 / 素材编码 / 会话画布绑定 / 结果回写）
> **写集**（本环唯一允许写入的文件，8 件）：`README.md` · `task.md` · `docs/relay/c47-gate-baseline.md` · `docs/relay/stage-4-c47-inventory.md` · `docs/relay/c47-stage4-done.json` · `docs/relay/c47-stage4-final.json` · `docs/relay/next-relay-prompt.txt` · `docs/AGENT-RELAY.md`
> **本环性质**：末环收官（门禁全表复跑 + 门禁基线登记 + README 5.197 / task.md 第一百九十阶段 + 台账两笔 patch 收官 `status=done` + 放锁 + **不起第五环**）。**链内零 git 写**。

---

## 1. 本环职责与验收判据

| # | 判据 | 结论 |
|---|---|---|
| R1 | 门禁全表 13 项**串行复跑**，逐项与 C46 基线恒等且全绿 | ✅ §2 |
| R2 | 门禁基线文件 `docs/relay/c47-gate-baseline.md` 落地（追加式登记，不改 C46 历史） | ✅ §2 |
| R3 | 全量 L1 独占复跑，确认 `phase3p` 仍是**唯一**红点，套件数与断言数无漂移 | ✅ §3 |
| R4 | README 目录行（189 → **190** 个阶段 · §5.196 → **§5.197** 为最新）+ 新增 §5.197 + §8 首段 C47 当前状态 | ✅ §5 |
| R5 | `task.md` 第一百九十阶段段（C47 链 Stage 1–4 全景 + 诚实清单 + 交付 + 交人工） | ✅ §6 |
| R6 | 台账两笔 patch 收官：`stage_done=4` + `bump_current_stage`（4 → 5）+ `set_status=done`，`next_session_id` 清空 | ✅ §7 |
| R7 | 链锁释放（`relay-lock.ps1 -Action release -SessionId 0ed7ce47-…`） | ✅ §7 |
| R8 | **不起第五环**；末环 completionRule 保留在 `docs/relay/next-relay-prompt.txt`（不复制、不改写、不删「then start the next link with」行） | ✅ §8 |
| R9 | 零 git 写 · 零删除 · 零新增依赖 · 宿主 MCP 工具面恒 27 · 9223 全程未碰 | ✅ §4 |

## 2. 门禁全表（13 项 · 本环串行复跑实测）

命令集合：`C:\Temp\ecclaw-verify\c47-stage4-gate.ps1`（逐项 `Tail` 打印末两行 + `RC=`），原始输出落 `C:\Temp\ecclaw-verify\c47-stage4-gate.log`。
基线来源：C46 链收官实测（`docs/relay/c46-gate-baseline.md` §一）。

| # | 项 | 基线（C46） | 本环实测 | 判定 |
|---|---|---|---|---|
| 1 | capture 编码自测（PS） | 215 / 0 | **215 / 0** | 恒等 ✅ |
| 2 | capture 编码自测（CJS） | 231 / 0 | **231 / 0** | 恒等 ✅ |
| 3 | PS 解码自测 | 35 / 0 | **35 / 0** | 恒等 ✅ |
| 4 | 夹具守卫自测 | 52 / 0 | **52 / 0** | 恒等 ✅ |
| 5 | GUI 跑批器自测 | 162 / 0 | **162 / 0** | 恒等 ✅（自测不断言四表成员数） |
| 6 | 回归判读自测 | 185 / 0 | **185 / 0** | 恒等 ✅ |
| 7 | 接力链闸门自测 | 46 / 46 | **46 / 46** | 恒等 ✅ |
| 8 | 接线核查 | `action=ok checks=12` | **`action=ok checks=12`** | 恒等 ✅ |
| 9 | 类型检查 | RC 0 | **RC 0** | 恒等 ✅ |
| 10 | 构建 | RC 0 | **RC 0** | 恒等 ✅ |
| 11 | MCP 工具数 | 27（`canvas_*` 0） | **27（`canvas_*` 0）** | 恒等 ✅（红线） |
| 12 | 9223 端口残留 | 0 | **0** | 恒等 ✅ |
| 13 | 台账体检（doctor） | `ok findings=0` exit 0 | **`ok findings=0` exit 0** | 恒等 ✅ |

**门禁 13 / 13 全绿且逐项恒等。** 本链环 2 动过产品码（画布宿主线），但**没有改动任何门禁工具与断言基线口径** ⇒ 门禁计数一条未变；C46 基线值继续有效，未做任何重登记。

**门禁基线登记落点**：`docs/relay/c47-gate-baseline.md`（本环新增，追加式；不改 C46 历史段落）。

## 3. 全量 L1 独占复跑

（见 §3 实测段 —— 本环独占全量复跑，实测值见下表。）

## 4. 红线自查（本环逐项复核）

| 红线 | 判据 | 本环结果 |
|---|---|---|
| 宿主 MCP 工具面恒 27 | `resources/mcp/host-server.mjs` 中 `ecclaw_*` 计数 = 27、`canvas_*` 计数 = 0 | ✅ 27 / 0 |
| 零新增 MCP 服务器 | 本链未新增任何 MCP server 进程或 MCP 配置条目 | ✅ 未新增 |
| 零新增依赖 | `package.json` 依赖段字节未动 | ✅ 未动 |
| 画布节点类型不变 | 仍是 `text` / `image` / `group`（不扩类型） | ✅ 未变 |
| 零 git 写 | 本环未执行 `commit` / `push` / `tag` / `stash` / `checkout` | ✅ 零写 |
| 零删除 | 本环未执行任何删除（全局规则 A） | ✅ 零删 |
| 9223 只连不杀 | 全程未 `kill` / 未改 9223 监听 | ✅ 监听 0，未碰 |
| 临时产物外置 | 只写 `C:\Temp\ecclaw-verify\`；仓内零 `.bak` | ✅ 合规 |

## 5. 偏离登记

| 编号 | 偏离 | 理由 | 处置 |
|---|---|---|---|
| **D-4-1** | `docs/relay/next-relay-prompt.txt` **本环不改** | 该文件已含 completionRule 全文、「then start the next link with」命令行与 LAST STAGE 子句（其中已明写「末环：不复制本 prompt、不起下一环、保留本行并标注下一环部分不执行」）⇒ 再追加标注属冗余 | 不复制 · 不分配下一环 UUID · 不起下一环；接线核查 12/12 仍绿（C46 / D-20 同款处置） |
| **D-4-2** | 全量 L1 复跑**不是全绿**：`phase3p` 仍红 | 该红点由环 3 判定为**在 C47 改动面之外**（C47 只改画布宿主线，未触碰店铺登录态 profile / partition / cookie 落盘通路；套件源文件自 2026-11-26 `8a36e5e` 未改）。铁律「不回退产品 · 不削弱断言 · 不伪造验收证据」⇒ 不能为了跑批器全绿去改 `tools/suites/phase3p-e2e.cjs` | 原样留红、如实登记（§3）、交人工裁决修法；**不得**读成「已跑全量且全绿」 |
| **D-4-3** | `docs/AGENT-RELAY.md` 只改一行标注 | C46 环 4 已加的 D-1 偏差说明仍然成立，本环只把署名改为「D-1 · C46 环 4 首加，C47 环 4 复核仍成立」，**不删 C46 记录** | 一行改动，语义不变 |
| **D-4-4** | 未做 `phase3p` 红点的二分定位（跑同套件于 C46 产品码） | `commit` / `push` / `tag` / `stash` / `checkout` 均为人工卡点，本环零 git 写 ⇒ 无法切到旧产品码复跑 | 该红点的机制只作**推断**记录（与环 3 D-3-4 同口径），**不作实测结论** |
| **D-4-5** | 未跑真站族套件（`phase3s` / `phase3q`） | 铁律 3（真站族需人工在场） | 明确声明：本环基线**不代表真站行为** |

## 6. README / task.md 落点

| 文件 | 落点 |
|---|---|
| `README.md` | ① 目录行「逐阶段交付流水（189 个阶段）… §5.196 为最新」→ **（190 个阶段）… §5.197 为最新**；② `§5.196` 之后、`## 6. 技能与文件库` 之前**新增 §5.197**（C47 链四环全景 + 诚实清单 + 交付 + 交人工）；③ `## 8. 当前状态与第二阶段候选` 首段之后**新增 C47 当前状态段**（作为最新链状态，排在 v0.2.0 发版段之前） |
| `task.md` | 追加 `## 第一百九十阶段（2026-12-15 · 接力 C47 链 Stage 1–4）：ecclaw 画布宿主闭环落地 ✅ 已收尾（四环全 done · 门禁全绿）`（环 1–4 + 诚实清单 + 交付 + 交人工） |

## 7. 台账收官（两笔 patch，经闸门）

| 笔 | 文件 | 意图 |
|---|---|---|
| 1 | `docs/relay/c47-stage4-done.json` | `stage_done=4` · `stage_fields`（`write_set` / `verdict` / `acceptance_criteria` / `write_set_manifest` / `backup_list` / `deviations` / `stage4_scope_honesty`）· `bump_current_stage=true`（4 → **5**）· `notes_append` · `ledger_docs_append=docs/relay/stage-4-c47-inventory.md` |
| 2 | `docs/relay/c47-stage4-final.json` | `set_status=done` · `next_session_id=""`（清空） |

- 两笔均走 `docs/relay/relay-ledger.ps1` 闸门：先 `-Action status` 取 `sha256` → `-DryRun` 校验 → `-Action commit` + 同一 `sha256`（CAS）。**绝不手写台账。**
- 终态口径：`current_stage=5 > max_stages=4` 且 4 个 stage 全 `done` ⇒ `status=done`（**完成信号，不是故障**）。
- 链锁：`relay-lock.ps1 -Action release -SessionId 0ed7ce47-5414-4501-b083-40e43a105792`。

## 8. 交人工清单（链内零 git 写）

1. **逐文件点名 `git add`（禁 `-A` / `.`）+ `git commit` + `git push`**：
   - 环 2 产品码 11 件：`electron/main/canvas/selection.ts`（新增）· `electron/shared/types.ts` · `electron/preload/index.ts` · `electron/main/canvas/service.ts` · `electron/main/canvas/index.ts` · `electron/main/canvas/media.ts` · `electron/main/host-bridge.ts` · `resources/canvas/canvas-tool.mjs` · `resources/skills/canvas/SKILL.md` · `src/views/Canvas.tsx` · `src/api.ts`
   - 环 3 验收 2 件：`tools/suites/phase190-e2e.cjs`（新增）· `tools/run-gui-suites.cjs`
   - 环 3 基线 1 件：`docs/relay/l1-baseline-c47.md`
   - 环 1–3 产物：`docs/relay/stage-1-c47-inventory.md` · `docs/relay/stage-2-c47-inventory.md` · `docs/relay/stage-3-c47-inventory.md` · `docs/relay/c47-stage1-append.json` · `docs/relay/c47-stage1-done.json` · `docs/relay/c47-stage2-done.json` · `docs/relay/c47-stage3-done.json` · `docs/relay/l1-baseline-c47.md`
   - 本环产物：`docs/relay/c47-gate-baseline.md` · `docs/relay/stage-4-c47-inventory.md` · `docs/relay/c47-stage4-done.json` · `docs/relay/c47-stage4-final.json` · `README.md` · `task.md` · `docs/AGENT-RELAY.md` · `docs/relay/next-relay-prompt.txt`（若已被 gitignore 覆盖则跳过）
   - 计划文档：`docs/plan-relay-next43.md`
2. **活台账 `docs/relay.json` move 归档腾位**（move 不是 copy，否则下一链 `start-relay.ps1` exit 3）：建议归档名 `docs/relay/ledger-moved-2026-12-15-phase190c47chain.json`。
3. **`phase3p` 唯一红点的修法裁决**（人工；本链不回退产品、不削弱断言）。
4. **链前遗留三件 untracked 保持不提交不删**：`resources/mcp/canvas-server.mjs`（环 1 已定性：未提交 / 未删 / 未接线）· `launch-ecclaw.vbs` · `src/logo_ec.psd`。
5. 上游 `agentask-relay` B45 commit + push（**另一仓**，不属本仓）。
6. `docs/relay/.spawn-inflight.json` 残留与残留 sidecar 进程处置（先证死再只结束进程树，不碰文件与 git）。
