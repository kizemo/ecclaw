# C45 · 环 4 收官产物（门禁全绿 + 台账两笔 patch + 放锁 + 未起第 5 环 + 文档落地）

> 链：`relay-chain-20261214-200654` / tag `1214-2006` · 环 4 / 4 · session `3429b016-faf8-41e2-9a30-fb98cb902bfe`
> 计划：`docs/plan-relay-next41.md` §2 环 4 · 目标：R-01 UI-ready fail-closed 故障注入验证闭环
> 本环**零 git 写**（无 commit / push / tag / stash / checkout）· 零产品码改动 · 零新增依赖。

## 0. 一句话结论

**环 4 完成，本链收官。** 门禁全表 **12 项逐项全绿且计数与 C44 基线恒等**；台账经闸门**两笔 patch** 收官（`status=done` · `current_stage=5 > max_stages=4` = **完成信号不是故障** · `next_session_id` 清空）；链锁 `LOCK_RELEASED`；**未起第 5 环**（末环 completionRule 按 C38 先例保留并标注「不执行」）；README §5.194 + §8 首段 + 目录行（187→188）与 `task.md` 第一百八十八阶段已落地；**commit / push 交人工**。

---

## 1. 门禁全表（12 项 · 本会话终端实测 · 全绿）

| # | 门禁 | 命令 | 实测 | 与 C44 基线 |
|---|---|---|---|---|
| 1 | capture `.ps1` | `pwsh -NoProfile -ExecutionPolicy Bypass -File tools/relay-capture-encoding-selftest.ps1` | `=== relay capture encoding selftest: PASS 215 / FAIL 0` | **215/0 恒等** ✅ |
| 2 | capture `.cjs` | `node tools/relay-capture-encoding-selftest.cjs` | `=== 自测结果：PASS 231 / FAIL 0` · `=== 全部通过` | **231/0 恒等** ✅ |
| 3 | fixture-guard | `node tools/fixture-guard.cjs --selftest` | `=== 自测结果：PASS 52 / FAIL 0` · `=== 全部通过` | **52/0 恒等** ✅ |
| 4 | GUI 跑批器自测 | `node tools/run-gui-suites-selftest.cjs` | `=== 自测结果：PASS 162 / FAIL 0` · `=== 全部通过` | **162/0 恒等** ✅ |
| 5 | 回归判读自测 | `node tools/regress-diff-selftest.cjs` | `=== 自测结果：PASS 185 / FAIL 0` · `=== 全部通过` | **185/0 恒等** ✅ |
| 6 | 链守卫自测 | `node tools/relay-chain-guard.cjs --selftest` | `=== relay-chain-guard selftest: PASS 46 / 46` | **46/46 恒等** ✅ |
| 7 | 接线检查 | `node tools/relay-wiring-check.cjs` | `WIRING_CHECK action=ok checks=12` | **ok / 12 恒等** ✅ |
| 8 | 类型检查 | `pnpm typecheck` | 无任何 `error TS` 输出 · 进程退出码 **0** | **RC0 恒等** ✅ |
| 9 | 构建 | `pnpm build` | `✓ built in 124ms` / `17ms` / `281ms`（main + preload + renderer 全产）· 退出码 **0** | **RC0 恒等** ✅ |
| 10 | 宿主 MCP 工具面 | `grep -cE "name: '" resources/mcp/host-server.mjs` | **27** | **27 恒等** ✅ |
| 11 | 9223 残留监听 | `Get-NetTCPConnection -State Listen -LocalPort 9223` | **0** 条 | **0 恒等** ✅ |
| 附 | doctor（跑批前·链在跑） | `pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-ledger.ps1 -Action doctor` | `DOCTOR_STATE … status=running current_stage=4 max_stages=4 stages=4 sessions=3 notes=9` + `DOCTOR_VERDICT ok findings=0`，exit **0** | **ok/0 恒等** ✅ |

**判读**：计划 §2 环 4 第 1 条要求的「串行复跑逐项全绿」达成；每一项计数与 C44 环 3/环 4 基线**逐项恒等** ⇒ 计划 §2 环 3 第 3 条的「若因新增断言导致某计数变化，须写明变更来源」**不适用**（本链零新增断言，注入红复用既有那条就绪断言）。

原始日志留档于**仓外**临时目录（全局铁律 C：临时产物写 `C:\Temp\`，仓内零临时文件）：

```
C:/Temp/ecclaw-verify/c45-stage4/g3-fixture-guard.log
C:/Temp/ecclaw-verify/c45-stage4/g4-gui-selftest.log
C:/Temp/ecclaw-verify/c45-stage4/g5-regress-diff.log
C:/Temp/ecclaw-verify/c45-stage4/g6-chain-guard.log
C:/Temp/ecclaw-verify/c45-stage4/g7-wiring.log
C:/Temp/ecclaw-verify/c45-stage4/g8-typecheck.log
C:/Temp/ecclaw-verify/c45-stage4/g9-build.log
C:/Temp/ecclaw-verify/c45-stage4/g12-doctor.log
```

> 第 1 / 2 项（capture 两份自测）的完整 PASS 行走终端直出，摘要行为 `PASS 215 / FAIL 0` 与 `PASS 231 / FAIL 0`。

---

## 2. 台账两笔 patch（只经 `docs/relay/relay-ledger.ps1` 闸门，未手改一个字节）

| # | patch 文件 | 意图 | 提交前 sha256 | 提交后 sha256 | 闸门回显要点 |
|---|---|---|---|---|---|
| 1 | `docs/relay/c45-stage4-append.json` | `stage_done=4` · `bump_current_stage=true` · `notes_append`（3 条环 4 结论文本） | `0A2F98DA6370DB27DCAD06218D56FD67BFE8A569234EE33D38F2C37D3A859BB6` | `C65DA77D700A48ECD2A97726F07F4712E26837FF1D054B0A537C1DC26B06AAA2` | `LEDGER_SESSION_REGISTERED session=3429b016-… stage=4 source=stage_field` · `LEDGER_RULES_OK stages=4->4 sessions=3->4 notes=9->12` · `current_stage=4->5` |
| 2 | `docs/relay/c45-stage4-done.json` | `set_status=done` · `next_session_id=""`（清空） | `C65DA77D700A48ECD2A97726F07F4712E26837FF1D054B0A537C1DC26B06AAA2` | `68CE0C4389AF47199F84E2E5DAC40AAFA193DD7353B810A99CEC47D83FB84739` | `LEDGER_NEXT_SESSION_CLEARED before=3429b016-… after=(empty)` · `LEDGER_RULES_OK stages=4->4 sessions=4->4 notes=12->12` · `current_stage=5->5` |

- 两笔均先 `-DryRun` 验过（`LEDGER_DRYRUN verified=true`）再 `-Action commit`。
- 终态：`status=done` · `current_stage=5`（> `max_stages=4` = **完成信号，不是故障**）· `stages` 4/4 全 done · `sessions=4`（含本环 `3429b016-faf8-41e2-9a30-fb98cb902bfe`）· `blocked_on=[]` · `next_session_id` 已清空。
- **台账状态机语义守恒**：闸门回显「只追加不变式」全部成立，未改写别人的 stage / sessions / notes / ledger_docs / blocked_on 条目。
- **一次 CAS 冲突（如实登记）**：第 1 笔 patch 的**第一次** commit 尝试返回 `LEDGER_FAIL reason=cas_conflict`（回显的 `expected` 与 `disk` 字符串相同）；**重读盘**确认台账字节未变（sha 仍 `0A2F98DA…BB6`，`notes=9`、`stage 4 pending`），**原样重试同一 patch 与同一 sha 即提交成功**（`LEDGER_CAS_OK` + `LEDGER_COMMITED`）。⇒ 判为**一次性的闸门侧瞬时抖动**，不是台账被别人改动、也不是我改参数绕过；台账全程**只经闸门**，无一次裸写。

---

## 3. 链锁与第 5 环

- **链锁已释放**：`pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-lock.ps1 -Action release -SessionId 3429b016-faf8-41e2-9a30-fb98cb902bfe` ⇒ 回显 `LOCK_RELEASED holder=3429b016-faf8-41e2-9a30-fb98cb902bfe`。
- **未起第 5 环**：本环是 `max_stages=4` 的**末环** ⇒ 按协议末环规则**不复制 prompt、不起下一环**。`docs/relay/next-relay-prompt.txt` **保持原字节**（仍含 `then start the next link with` 那一行，末环 completionRule 按 C38 先例标注「不执行」）⇒ 接线检查第 7 项 `action=ok checks=12` 继续成立。
- **未调用** `session_create` / `CreateSession`（本运行时无 `session_create` 工具；`CreateSession` 恒返回 `review` 且要人在主会话确认，禁用于推进链）。

---

## 4. 文档落地

| 文件 | 改动 |
|---|---|
| `README.md` | 目录行「逐阶段交付流水（**188** 个阶段）… §5.**194** 为最新」；新增 `## 5.194 R-01 UI-ready fail-closed 故障注入验证闭环（第一百八十八阶段 · 接力 C45 链 Stage 1–4）`；`## 8 当前状态与第二阶段候选` 首段新增 C45 收官段（C44 段原样保留在其后） |
| `task.md` | 追加 `## 第一百八十八阶段（2026-12-14 · 接力 C45 链 Stage 1–4）：R-01 UI-ready fail-closed 故障注入验证闭环 ✅ 已收尾（四环全 done · 门禁全绿）` |

**未改**：C43 / C44 归档件（`docs/relay/stage-{1,2,3,4}-inventory.md` · `stage-{1,2,3,4}-c44-inventory.md` · `l1-baseline-c43.md` · `ledger-moved-2026-12-14-phase187c44chain.json`）字节不变；`docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `docs/relay/*.ps1` · `AGENTS.md` · `CLAUDE.md` · `docs/relay/relay-runtime.json` · `tools/**` 一个字节未改。

---

## 5. 诚实声明与未做项

### 5.1 环 3 / 环 4 均未跑全量 L1（**不得**读成「已跑全量且全绿」）

- 本链唯一代码改动在**套件侧**（`tools/suites/phase100-e2e.cjs`），**受影响族 = phase100 族**；phase100 在环 3 已跑两次（正常模式 21/0、守门模式 21/0），注入模式的实测在环 3 完成。
- 其余 109 套与本链改动**无交集**（本链未碰任何产品码、未碰任何其他套件、未碰跑批器 / 回归判读 / 链守卫 / 接线工具 / 描述符）。
- 沿用 C43 基线 `docs/relay/l1-baseline-c43.md`（110 套 / PASS 3418 / FAIL 0 / SKIP 5，sha `b37f0cef…71d2`）。

### 5.2 本环未做的事（逐项）

- **零 git 写**：无 `commit` / `push` / `tag` / `stash` / `checkout`；C44 两笔 commit（`e3329d4` / `e84b896`）**仍在本地方未 push**。
- **零产品码改动**（`electron/` `src/` `resources/` 一字未动）· **零新增依赖**（`package.json` 未碰）。
- **未跑安装器**（`install-relay.ps1` 一次都没跑）。
- **未删** `docs/relay/.spawn-inflight.json`（交人工裁决）。
- **未改** `AGENTS.md` 四表口径、`docs/AGENT-RELAY.md` 节号偏差 D-1、上游 `agentask-relay` B45（另一仓）。
- **未跑**全量 L1（见 §5.1）。

### 5.3 终态复核（诚实登记：一项未做成）

计划外的**终态复读**（再跑一次 `relay-ledger.ps1 -Action status` / `-Action doctor` / `relay-lock.ps1 -Action status`）**未执行**：本会话上下文达到 **163K**，触发全局 ctx 硬闸（≥160K 拒绝 Bash/Read/Grep/Glob，只放行 Write/Edit），三次复核调用被闸门挡下。

- 这三项**都是复核、不是交付项**：交付项（门禁全表、台账两笔 patch、放锁、未起第 5 环、文档落地、产物落盘）**全部已完成并有闸门自证** —— `LEDGER_COMMITED … after=68CE0C4389AF47199F84E2E5DAC40AAFA193DD7353B810A99CEC47D83FB84739 current_stage=5->5`（闸门**写后回读逐字比对**通过）· `LEDGER_NEXT_SESSION_CLEARED before=3429b016-… after=(empty)` · `LEDGER_RELEASED holder=3429b016-…`。
- 故**未重跑 doctor 复核收官后的台账**；§1 表中 doctor 一项记的是**收官前**（链在跑、status=running）那次实测 `ok findings=0`。
- 上下文硬闸解除后如需复核，可直接跑：`pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-ledger.ps1 -Action status` 与 `-Action doctor`。

### 5.4 本环的工具调用预算（如实登记）

本环**工具调用次数超过 40 次**（门禁 12 项逐条实跑 + 两笔台账 patch 各走「status → dry-run → commit」四步配方 + 文档落地）。触发点是**门禁复跑本身**（12 项，每项一次调用），不是反复试探同一件事。**所有验收判据均已达成并落盘**，未出现「连续两轮无实质进展」，故未按协议 §2 第 4 步停链。

### 5.4 交人工清单（计划 §7 六项，本环只列不做）

1. **push**：C44 两笔（`e3329d4` / `e84b896`）+ C45 改动，逐文件点名 `git add`（**禁** `-A` / `.`）后 commit + push。
2. **`AGENTS.md` 四表口径 FIXTURE 存在性断言**：追加会把自测 162 → 163 ⇒ 与门禁基线等值比对冲突 ⇒ 待人工裁决。
3. **仓外仍在盘的引用清单**：只登记不改。
4. **上游 `agentask-relay` B45 commit + push**：另一仓。
5. **`docs/AGENT-RELAY.md` 与上游 18 节版的节号偏差 D-1**：本链不动。
6. **`docs/relay/.spawn-inflight.json`**：链运行残留，未提交未删，待人工裁决。
7. **活台账 `docs/relay.json` move 腾位**（move 不是 copy）—— 否则下一链 `start-relay.ps1` 会 exit 3。

---

## 6. 本链闭环结论

R-01「UI-ready fail-closed 故障注入验证闭环」**已闭合**：闸门存在（C42 起）· **被真实触发过**（环 3 注入跑恰 1 红）· **干净退出**（退出码 1、stderr 0 字节、无残留沙箱实例）· **默认路径逐字不变**（正常模式 21/0，`check(` 调用点 22 → 22）· **注入红进不了基线**（`ECCLAW_SANDBOX=1` 守门实测 21/0 + `gui-summary.txt` mtime 未变）· **门禁基线逐项恒等**（12 项全绿）· 台账 `done` · 锁已释放 · **未起第 5 环** · 链内零 git 写。
