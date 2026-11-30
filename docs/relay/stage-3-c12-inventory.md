# Stage 3 · C12 验证与门禁（全量 L1）[1130-1757]

> 链：relay-chain-20261130-175753 · link relay-03of04 · 会话 d43969e8-9dd7-4412-ab88-f88d0d9bd6fa
> 基线 run188 = 107 套 / 3175 PASS / 0 FAIL / 4 SKIP（2026-11-30 17:26）
> 输入：`docs/relay/stage-1-inventory.md`（16 行差量表 + 七条裁定）、`docs/relay/stage-2-inventory.md`（实施表 + 偏差 + 8 条预判风险）
> 时间：2026-11-30 20:45 (+08)

## 0. 本环结论（先看这段）

**全量 L1 绿**：107 套 / **3206 PASS / 0 FAIL / 5 SKIP**，0 个套件有红，跑批退出码 0。
与基线 run188 逐套差分：105/107 套完全一致，仅 2 套有差，且**两处差都不是回归**：

| 套件 | run188 | run190 | 差 | 归因 |
|---|---|---|---|---|
| phase95-e2e | 529 P / 0 F / 2 S | 561 P / 0 F / 2 S | **+32 PASS** | stage 2 新增的 32 条 C12 断言全数通过（21 静态 + 11 真开分离窗 CDP 动态），**纯增量**，无旧断言丢失、无新断言红 |
| phase96-e2e | 60 P / 0 F / 1 S | 59 P / 0 F / 2 S | **−1 PASS / +1 SKIP** | **条件断言被跳过**，不是断言丢失、更不是产品回归：少的那 1 条是「发送有明确结果（不能静默吞掉）」的**在线**半边，本轮内核在 60s 窗口内没回 ⇒ 命中套件自带的 skipCheck 分支 |

**产品码零改动、套件零改动**（本环未改任何产品文件，也未改任何套件文件）——
因为没有出现需要靠改断言才能变绿的红点，**不迁就任何断言**。

## 1. 环境纪律（跑批前置检查）

| 检查项 | 结果 |
|---|---|
| 夹具 8897 / 8898 | 全程 LISTENING（PID 217420 / 206492），**跑批前已在位，未重启** |
| 残留沙箱实例 | 跑批前 `netstat` 查 9238 / 9223 → 无残留；跑批后再次查 → 无残留 |
| 第二实例 | **未起**。全量跑批全程只有一个跑批器（`tools/run-gui-suites.cjs` 自带互斥锁 `gui-runner.lock`），REAL 族自起沙箱实例 @9238（虚拟桌面）并在收尾停掉 |
| 抢前台 | `ECCLAW_SANDBOX=1` 由跑批器注入，OS 级真按键断言按铁律 15 记 SKIP |
| 构建新鲜度 | 跑批前 `out/main/index.js` 含 `window-toggle-fullscreen` ⇒ 跑的就是 stage 2 的代码 |
| 产物落盘 | 跑批产物一律落 `C:/Temp/ecclaw-verify/`（仓库外），仅差分表与日志副本入 `docs/relay/` |

## 2. 全量 L1 结果（run190）

```
ECCLAW_SANDBOX=1 node tools/run-gui-suites.cjs
窗口：2026-11-30 20:08 起跑 → 20:38 收尾（约 30 分钟）
退出码 0
=== ALL: 3206 PASS / 0 FAIL / 5 SKIP（0 个套件有红）===
```

run190 原始 summary 已归档为 `docs/relay/stage-3-l1-summary.txt`；跑批 stdout 归档为 `docs/relay/stage-3-l1-stdout.log`。

## 3. 逐套差分（`node tools/regress-diff.cjs`）

```
node tools/regress-diff.cjs C:/Temp/ecclaw-verify/gui-summary-run188.txt \
  C:/Temp/ecclaw-verify/gui-summary.txt --logs=C:/Temp/ecclaw-verify/run190-logs \
  --prefix=run190 --related=phase95,phase96 --json=docs/relay/stage-3-regress-diff.json
```

| 判读项 | 结果 |
|---|---|
| 套件数 | 107（上轮 107） |
| 原始计数 | PASS=3206 FAIL=0（上轮 PASS=3175 FAIL=0） |
| **新增红点** | **0 项** |
| **待单跑复核清单** | **0 项** |
| 红点自愈 | 0 项 |
| PASS 减少但 FAIL 未增 | 1 项（phase96；原始日志有 2 条 SKIP ⇒ **条件断言跳过，非回归**） |
| 计数口径漏计 | 8 项（详见 §6.2，**与 run188 同形，stage 2 之前就存在**） |
| 扣除新增红点后 | PASS=3206 FAIL=0 |

差分表（仅 2 套有差，其余 105 套逐行相同）：

| # | 套件 | 上轮 (run188) | 本轮 (run190) | 差 | 判读 |
|---|---|---|---|---|---|
| 1 | phase95-e2e.cjs | 529 / 0 / 2 | 561 / 0 / 2 | +32 PASS | 本轮改动面相关族 ⇒ 已单跑复核：**32 条 C12 断言全 PASS**，与 stage 2 记录逐条对齐 |
| 2 | phase96-e2e.cjs | 60 / 0 / 1 | 59 / 0 / 2 | −1 PASS / +1 SKIP | 条件断言 SKIP ⇒ 非回归（§4.2） |

## 4. 两处差分的归因

### 4.1 phase95-e2e：+32 PASS = stage 2 新增断言全通过（是增量，不是回归）

- 跑批日志里 `C12` 断言行数 = **32**，与 stage 2 记录的「32 条（21 静态 + 11 动态）」**逐条对齐**，FAIL = 0。
- 561 − 529 = 32 ⇒ **纯增量**：既没有旧断言消失，也没有新断言红。
- 2 条 SKIP 与 run188 完全相同（OS 级真按键路径 / C10 R2 动态观察），**非新增**。

### 4.2 phase96-e2e：−1 PASS / +1 SKIP = 条件断言跳过（**不是产品回归**）

**原始日志铁证**（`docs/relay/stage-3-phase96-run190.log`）：

```
[*] SKIP CDP 打桩拦 payload（window.ecclaw 被 contextBridge 冻结：writable=false/configurable=false） · patched=frozen
[*] PASS 发送按钮可点
[*] PASS 气泡里只显示用户原话（上下文不塞进气泡） · bubble="PH96-ASK-mx39273b"
[*] SKIP 发送有明确结果（内核在跑但 60s 内没回 —— 文案由纯函数断言兜底） · botBefore=0
```

- **少的那 1 条 PASS = 「发送有明确结果（显式失败提示 or 真实回复），不能静默吞掉」**。
  `botBefore=0` ⇒ 60s 轮询窗口内**既没等到助手气泡、也没等到显式失败气泡** ⇒ 命中套件**自带**的 `skipCheck` 分支。
  该分支的设计意图（套件注释原文）：「内核在跑但 60s 内没回 —— 文案由纯函数断言兜底」。
- **「不能静默吞掉」这条产品保证本身仍被覆盖**：同一段的纯函数断言
  「消息拼装函数可加载（生产代码同款）」与 4 条 payload 断言**全部 PASS**，
  失败文案的生产代码同款实现（`src/views/chat-payload.ts`）由 node 侧直接加载断言。
  ⇒ **丢的是「在线」半边，不是这条保证本身。**
- **不是跑批期抖动**：按 AGENTS.md「跑批期抖动族处理 SOP」做**单跑复核**——
  `node tools/run-gui-suites.cjs phase96` 独立起实例重跑，结果**逐条相同**（59 / 0 / 2，同样的两条 SKIP，
  日志 `docs/relay/stage-3-phase96-recheck.log`）。
  ⇒ 不是抖动，是一个**持续存在的环境态**。
- **不是 stage 2 的回归**，三条独立理由：
  1. **机制不可达**：stage 2 写集 = `electron/main/index.ts`（4 个窗口控制 `ipcMain.handle`）、
     `electron/preload/index.ts`（新增 `window` 命名空间）、`src/browser-detached.html` / `.css` / `main.ts`（分离窗 UI）、
     `tools/suites/phase95-e2e.cjs`。**没有一行触及 chat / 内核 / provider 路径。**
  2. **触发面不可达**：全仓 grep —— 引用 `browser-detached` / `wb-reload` / `host.stop` / `browser:cmd:*` 的**只有 phase95 一个套件**；
     phase96 走的是多账号保活 + 对话栏 + 内核，**全程不开分离窗**。
  3. **独立批次同形**：本机另一个独立跑批 `run189`（19:49，stage 2 代码已生效）给出**逐行相同**的 phase96 差分
     （60/0/1 → 59/0/2）。⇒ 该差分随「当前环境态」出现，不随某次改动出现。
- **内核侧未继续深挖（诚实记录）**：尝试在 `openclaw.sqlite` 查 `worker_inference_turns` 找该次推理轮次，
  该表**为空**（count=0）⇒ 不是本 chat 流走的落库路径，内核侧根因未定位。
  不把「不确定」写成「已定性」。

**处置：不改套件、不改产品。**
既非跑批抖动、也非产品缺陷；加固断言或放宽窗口都属于「为绿而绿」。如实记为残余风险（§6.1），交人工在活内核上复验一次。

## 5. stage 2 预判风险逐条核对

| # | stage 2 预判 | 实况 | 处置 |
|---|---|---|---|
| 1 | 有套件断言 `browser:cmd:*` 条数 ⇒ 会红 | **未红**。全仓只有 `phase95-e2e.cjs:3211` 一处计数断言，stage 2 已改为「恰好 7 条」 | 无需处置 |
| 2 | 有套件快照 IPC 通道全清单 ⇒ 会红 | **未红**。无第二处清单快照断言 | 无需处置 |
| 3 | 台账：stage 3 的 id 已在册、stage 4 的 id 未在册 | 已复核：`stages[]` 有 id=1/2/3（3 为 pending）。**stage 4 的 id=4 仍缺** ⇒ **下一环必须先 append_stage(4) 再 stage_done=4** | 交 stage 4（§9） |
| 4 | `electron/shared/types.ts` 未动 ⇒ 形状断言应不受影响 | 确认：本环零产品改动，types.ts 仍与 HEAD 一致 | 无需处置 |
| 5 | `src/lib/tab-groups.ts` 含字面 NUL ⇒ ripgrep 视作 binary | 确认存在，**未「修」**、未触碰该文件 | 无需处置 |
| 6 | 夹具 8897/8898 必须先起、禁第二实例 | 已守：两端口全程 LISTENING，跑批前无残留实例，跑批期间未起第二实例 | 已守 |
| 7 | phase95 有一条断言等真实 6s 慢响应 ⇒ 吃 6.5s 墙钟 | 已含在 run190 耗时里（全批 30 分钟），未超时 | 已守 |
| 8 | OS 级窗口态（最小化/最大化/全屏）真机未点过 | 确认：本环**只验证命令接线**，**未**声称 OS 级窗口态已验证 | 如实保留 |

## 6. 残余风险与遗留（交 stage 4 / 人工）

### 6.1 残余风险（本环不能关掉）

1. **phase96 的「在线」半条断言当前处于 SKIP 态** ⇒ 「发送必须给出可见结果、不能静默吞掉」这条保证
   在**当前环境**未被在线验证（run188 时它是在线 PASS 的）。**需要人工在活内核上复验一次。**
   本环**不**放宽窗口、**不**改断言来掩盖。
2. **分离窗的 OS 级窗口态仍未在真机点过**（stage 2 已知限制 1，本环维持）：最小化 / 最大化 / 全屏三个按钮的**接线**已验证，
   **真机效果**未验证。
3. **分离窗失焦降灰未人工目视**（stage 2 已知限制 3）：只验了 CSS 规则与 `data-window-focus` 上报。
4. **`DetachedWindowControls` 类型在 preload 与分离窗渲染侧各声明一份**（stage 2 偏差 1，未消）：types.ts 不在本链写集内，
   收口需人工批准写集 ⇒ **留 stage 4 / 下一链**。
5. **分离窗仍无拖拽区**（stage 2 已知限制 2）：属独立议题，本链未裁定。

### 6.2 遗留（发现即登记，不在本环处置）

1. **8 个套件在 summary 里是 `PASS=0 FAIL=0`，其中 3 个 `rc=1`**（agent-guard / agent-two-stage / login-state /
   phase4v / poll-subscribe / scope / two-stage / whitelist）：它们**不输出 `[*] PASS/FAIL` 格式**，
   跑批器的正则计数器数不到 ⇒ 在合计里既不贡献 PASS 也不贡献 FAIL，**失败会静默**。
   `regress-diff` 只能靠原始日志回捞 1 个（phase4v 实为 17/0）。
   **与 run188 逐行同形** ⇒ stage 2 之前就存在，**非本链引入**；修它要改 8 个套件的输出格式或跑批器计数口径，
   超出本环写集 ⇒ 登记为后续链候选。
2. **`tools/regress-diff.cjs` 的日志名约定与跑批器不一致**：差分器按 `<prefix>-<summary 名>.log` 找原始日志，
   跑批器写的是 `gui-<套件名去 .cjs>.log` ⇒ 不给 `--logs` 时差分器**读不到**原始日志，
   会把「条件断言 SKIP」误判成「断言缺失 / 必须单跑复核」。
   本环用一次性重命名目录（`C:/Temp/ecclaw-verify/run190-logs/`，**未改仓库任何文件**）绕过，
   差分结论才正确。**修差分器不在本环写集内** ⇒ 登记为后续链候选。

## 7. 本环写集自证

```
git status --short
?? docs/relay.json                 （台账，经闸门改）
?? docs/relay/stage-3-regress-diff.json
?? docs/relay/stage-3-l1-summary.txt
?? docs/relay/stage-3-l1-stdout.log
?? docs/relay/stage-3-phase96-run190.log
?? docs/relay/stage-3-phase96-recheck.log
（其余 5 个 ?? 为本链之前就存在的未跟踪文件，与本环无关）
```

- **产品码零改动、套件零改动**：`git diff` 对产品码路径与套件路径**均为空** —— 本环没有出现需要改断言才能变绿的红点。
- 唯一被改动的跟踪文件 = **本文件** `docs/relay/stage-3-inventory.md`（覆盖 C11 链同名 stage-3 产物；
  该文件已 tracked ⇒ git 历史可回溯）。覆盖沿用本链既定惯例（stage-1-inventory.md / stage-2-inventory.md
  同样被 C12 链覆写并提交）。
- 未执行任何 git 写操作（commit / push / tag / stash / checkout 全未执行）。
- `docs/relay.json` 只经 `docs/relay/relay-ledger.ps1` 闸门改。

## 8. 门禁证据（最终树实测）

| 门 | 结果 |
|---|---|
| `pnpm typecheck`（tsc node + web） | **RC=0**（日志 `C:/Temp/ecclaw-verify/run190-typecheck.log`） |
| `pnpm build` | **RC=0**，✓ built in 827ms（`out/main/index.js` 658,742 B / `out/preload/index.js` 12,936 B / `out/renderer/browser-detached.html` 6,177 B） |
| `node --check tools/suites/phase95-e2e.cjs` | **RC=0** |
| MCP 工具数 | **27**（`resources/mcp/host-server.mjs` 工作树 27 == HEAD 27） |
| 零新增依赖 | `package.json` 未动 |
| 会话持久化语义 | `host-session` / `host-history` / `host-downloads` / `host-clear-data-prefs` / `browserTabGroups` / `browserTabOrder` **零改动**（本环零产品改动） |
| git 写操作 | **无**（人工验收点） |

## 9. Stage 4 输入

1. **必读**：`docs/relay/stage-1-inventory.md`、`docs/relay/stage-2-inventory.md`、本文件。
2. **台账必做**：stage 4 的 id=4 **尚未在册** ⇒ 先 `append_stage(id=4, status=pending)`，再 `stage_done=4`。
3. **收尾必做**：`README.md` 新阶段小节 + §8 当前状态；`task.md` 新阶段；终版 handoff（仓根，不提交）；下一链候选。
4. **人工验收点**（stage 4 也不做，留在人工）：git commit / push / tag；发布产物。
5. **建议下一链候选**（按优先级）：
   - ① phase96 那 8 个「数不到」套件的输出格式 / 跑批器计数口径（**静默失败**是真正的风险面）；
   - ② `tools/regress-diff.cjs` 的日志名约定（误判「必须单跑复核」）；
   - ③ `DetachedWindowControls` 类型收口进 `electron/shared/types.ts`（需人工批准写集）；
   - ④ 分离窗拖拽区 + 竖排标签栏族（stage 1 判定的 11 项不做项里，挑回有依赖的）。

## 10. 非技术说明

这一轮是「**全面体检**」：把仓库里 107 组自动检查从头到尾跑了一遍，专门看上一阶段（给独立小窗补红绿灯按钮和停止加载）有没有碰坏别的地方。

**结果：没有碰坏。** 3206 项检查全部通过，0 项失败。新增的 32 项检查正是这次新功能自己的验收项（红绿灯按钮、Alt 加最大化、置顶按钮的读屏标注、加载中切停止按钮），条条通过。

体检里只有一处**数字看着少了 1 条**，查下来不是坏了：有一条检查是「发消息后必须给出看得见的回应，不能悄悄吞掉」。
这条要等真的 AI 内核回应才算数，而这一轮跑批时内核在 60 秒内没吭声，于是这条检查按它自己写好的规则**标成「跳过」而不是「失败」**——
这条规则是之前就写好的，不是这次改的。单独重跑一遍，现象一模一样，说明不是跑批时手忙脚乱造成的假象。
更关键的是：这次改的是「独立小窗的按钮」，跟「发消息给内核」这条线八竿子打不着，而且本机另一轮独立跑批也出现同样现象。
所以结论是环境状态问题，不是产品缺陷，**没有为了让数字好看去改检查规则，也没有动产品代码**。

顺带登记了两个老账给下一轮：① 有 8 组检查的输出格式跑批器数不到，**万一它们失败会没人看见**（这个更该修）；
② 差分工具找原始日志的文件名约定跟跑批器不一致，会把「跳过」误报成「断言丢了」。

## 11. 编码自检

- 本文件：UTF-8 无 BOM + LF。

---

*生成于 relay stage 3 · 链 relay-chain-20261130-175753 · 会话 d43969e8-9dd7-4412-ab88-f88d0d9bd6fa*
