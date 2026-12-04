# 计划（待起链 · C23 候选）· 缺陷卡 A + B 产品修复链

> 本文件 = 候选登记 + 目标确认（B33）+ 五环设计。**起链是人的动作**；链环不做 git 写；handoff/prompt 不提交。
> 运行时 = `cc-haha`；`status=running` 只接受人起。
> 本链与 C9–C22 的根本差别：**首次授权产品码写集**（缺陷卡 A/B 修复），红线口径按下方 §红线重写。

## 目标确认（B33）

- **确认轮时间**：2026-12-04 00:1x，激活会话内一轮合并提问，用户亲答。
- **用户裁决原文（四问四答）**：
  1. 「缺陷卡 A（phase3r C2：event_summary.total 不设上限 vs event_replay 单类上限 2000）产品侧口径怎么统一？」
     =「**回放支持分页取满**」。
  2. 「缺陷卡 B（whitelist-e2e 票据终态不推进 + 白名单不落盘）本链授权到哪一步？」
     =「**全链授权产品码修复**」。
  3. 「本链范围与起链时机？」=「**立即起链 · 5 环**」。
  4. 「8897/8898 上 C22 遗留的 node 夹具（pid 274084 / 294180）怎么处理？」=「**保留不动**」。
- **激活会话拍板（依据上述授权）**：C23 主线 = 缺陷卡 A + 卡 B 的**产品侧修复**；
  环 5 吸收 stage-4 §8 候选「poll-subscribe P3 排干锚点加固」（套件写集，低风险）。
- **写集授权（本次 B33 即人工批准写集）**：
  - 卡 A：`event_replay` 侧支持分页/循环取满（`resources/mcp/host-server.mjs` 及桥/服务侧相应实现）；
    **summary 语义不得改坏**（total 仍为全量计数），对账口径靠「回放能取满」达成，**不放宽 phase3r 断言**。
  - 卡 B：`electron/main` 票据状态机终态推进（requested → executed / rejected / timeout）+ whitelist 持久化写点。
  - 环 5：`tools/suites/poll-subscribe-e2e.cjs` 排干锚点加固（**不放宽、不删断言、不新建套件文件**）。
  - 链产物：`docs/relay/stage-N-inventory.md`。
- **确认后目标句（`-Target` 用这一句，逐字，不要改写）**：
  > C23 = 缺陷卡 A + B 产品修复链：卡 A 按「回放支持分页取满」统一 event_summary.total 与 event_replay 单类 2000 上限的对账口径（产品侧，total 仍为全量语义，不放宽 phase3r 断言）；卡 B 修复 whitelist 路径票据终态推进与白名单持久化落盘链路（产品侧，electron/main）；不改 MCP 工具数（恒 27）、不新增依赖、不放宽任何既有断言、不新建套件文件；卡 A/B 断言转绿须以实测为证（whitelist-e2e 单跑应 5/0），并跑全量 L1 立新基线；环 5 做 poll-subscribe P3 排干锚点加固（套件写集，断言名与语义零改动）。
- **前置实测（2026-12-04 00:1x，激活会话亲核）**：
  - HEAD = `5623282` = `origin/main`（逐字相同）；
  - `docs/relay.json` **不存在**（已 move 为 `docs/relay/ledger-moved-2026-12-04-phase167c22chain.json`）⇒ start-relay 前置满足；
  - 链锁 `LOCK_FREE`；
  - 端口 9223 / 9231 / 9238 / 9239 全 EMPTY；**8897 / 8898 OCCUPIED**（C22 环 3 遗留 node 夹具，pid 274084 / 294180，起于 2026-12-03 23:02）—— 用户裁决「保留不动」，故**跑批前须先确认 preflight 是否会与之抢端口**（C22 已知「双实例假红」坑），冲突时如实登记不得静默 kill。
  - 工作树 untracked 6 个（`.watch-state.json` + 5 个链前遗留），**不提交不删除**。
- **起链授权（追加 · 2026-12-04 00:25）**：激活会话实测当前额度块为 **MiniMax 97%**（块结束 05:00），按家规「≥95% 立即停、不新起任务」曾**暂缓起链**，并落 `handoff-ecclaw-c23-b33-2026-12-04.md`。用户随后明示
  「**已经更改了模型，请继续任务**」= 明示放行（记忆 `feedback_quota_handoff_resume.md`：用户说「已换模型继续」即放行，不再劝停）。
  复核当前运行时：`ANTHROPIC_MODEL=qwen3.8-max`、`CC_HAHA_TRACE_PROVIDER_NAME=阿里云百炼` ⇒ 按 **2026-12-03 额度块豁免裁决**（非 MiniMax ⇒ 不受额度块限制，额度钩子亦按环境变量自动识别为非 MiniMax 放行），本链起链与运行均不受 MiniMax 额度块约束。
- **前置复核（2026-12-04 00:25，起链前重测）**：`docs/relay.json` 仍不存在 ✓；`LOCK_FREE` ✓；
  9223 / 9231 / 9238 / 9239 全 EMPTY ✓；8897 / 8898 仍 OCCUPIED（C22 遗留夹具，裁决保留不动）。
- 链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。

## 基线（供 C23 起点核对）

| 口径 | 值 | 来源 |
|---|---|---|
| L1 全量基线 | **3196 PASS / 6 FAIL / 4 SKIP（107 套）**；可比口径 **≈3266 / 6 / 4** | C22 环 3 实测（`docs/relay/stage-4-inventory.md` §5.1） |
| 产品既存红 | **5 条**（phase3r 1 + whitelist 4） | C22 §7 基线句 |
| poll-subscribe | 6 PASS / 1 FAIL（P3 满负载锚点脆弱） | C22 §6.1 |
| 跑批器自测 | **142 / 0** | 逐字不变 |
| 差分器自测 | **72 / 0** | 逐字不变 |
| MCP 工具数 | **27** | 不变 |
| 新增依赖 | **0** | — |
| `.ps1` 换行 | `i/lf w/lf attr/text eol=lf` | C21 `.gitattributes` 仓级保证 |

---

## C23 五环设计（主线 = 卡 A + 卡 B 产品修复；环 5 = P3 套件加固）

### 环 1 · 行级根因下钻与修复方案（零改动）

1. **卡 A**：读 `resources/mcp/host-server.mjs` 的 `ecclaw_event_replay` / `ecclaw_event_summary` 实现与 schema，
   下钻到行级：确认 `limit` 上限 2000 的落点、`total` 的计数来源、分页所需的最小契约增量（参数 + 返回游标/是否还有更多）。
2. **卡 B**：读 `electron/main` 票据状态机与 whitelist 持久化写点，下钻到行级：定位票据停 `pending` 的断点、
   `final=undefined` 的成因、白名单落盘为空 `[]` 的写点缺失/时序；核对 phase3n 记忆「护栏卡不弹两因（hostWriteGuard 遗留、默认仅本次）」。
3. **修复方案**：每个缺陷给「改哪些文件 / 怎么改 / 风险 / 验收判据」；写集若超出本计划授权范围 ⇒ `blocked` 交人工。
4. 本环**零改动**（产品码与套件均不写），只落 `docs/relay/stage-1-inventory.md`。

### 环 2 · 卡 A 实施（回放支持分页取满）

- 产品侧实现：让 `event_replay` 可分页/循环取满（契约最小增量；`total` 语义保持全量，不改为截断）。
- **MCP 工具数恒 27**（改既有工具参数/返回，不新增工具）；零新增依赖。
- 验收：`phase3r-e2e` C2 断言转绿（单跑实测），**断言一字不改**。

### 环 3 · 卡 B 实施（票据终态 + 白名单落盘）

- 产品侧实现：票据终态推进（requested → executed / rejected / timeout）+ whitelist 持久化写点。
- 验收：`whitelist-e2e` 单跑应 **5/0**（当前 1/4）；同族 `agent-guard-e2e` 不得转红。

### 环 4 · 实测对拍 + 全量 L1 立新基线

- 门禁：跑批器自测 **142/0**、差分器自测 **72/0**；`pnpm typecheck` / `pnpm build` RC0。
- **全量 L1**（本链改了产品码，必跑）：立新基线句，预期 FAIL 5 → 0（若卡 A/B 全修）；**以实测为准，不虚报**。
- 红线复核：MCP 恒 27、零新增依赖、无断言放宽、无新建套件文件。
- 跑批纪律：先跑自测再补夹具；GUI 回归一律沙箱；**9223 不碰**；端口判定用 TCP connect；8897/8898 在位夹具冲突如实登记。

### 环 5 · poll-subscribe P3 排干锚点加固（套件写集）+ 收尾交接

- 加固 `tools/suites/poll-subscribe-e2e.cjs` P3：排干锚点改为 **stop 时刻活尾**（而非 `afterSeq=0` 最旧保留事件）或增大有界预算；
  **断言名与判定语义零改动、不放宽、不删、不新建套件文件**。三证核对：满负载全量 L1 下 P3 转绿。
- 收官总账 `docs/relay/stage-5-inventory.md`；台账两笔 patch（先 `append_stage` 再 `stage_done` + 终态同笔）；
  `next_session_id` 清空；释放链锁；复制归档 C22 同名产物为 `docs/relay/stage-{1..5}-c22-inventory.md`（复制不删原件）。
- **交人工**：git commit + push（**禁 `git add -A`**）；活台账 `docs/relay.json` move 腾位；README §5.173 + §8 / task.md 第一百六十八阶段。

---

## 候选池（未取用项，供后续链）

| # | 候选 | 写集风险 | 备注 |
|---|---|---|---|
| 2 | 差分器 `--scope=` 显式路径负例 | 低 | 可独立成链 |
| 3 | 世代清单加 `previousState` | 低–中 | C18 已铺判据 |
| 1+4 | 跑批器按轮分子目录 + 自测/在位夹具秩序 | 中 | 强耦合 ⇒ 须同链 |
| 7 | `agent-two-stage` 超时归因 | 低 | 涉产品码 |
| 13 | 仓内其它 PS 捕获点普查 | 中 | 套 C20 字节级方法论 |
| — | 7 套 ENV_MISS 仓外夹具补齐（`F:\soft\v0.4-话术质检报告-2026-07-06.docx`、`F:\soft\02office\rime\weasel\...\Inside Spirit X3.pptx`） | 低 | 需人工提供外部文件 |
| 10 | C12 留项 | 高 | 需人工批写集 |

## 红线（本链专用口径）

- **产品码写集已授权（卡 A + 卡 B）**，但仅限实现上述两处修复所必需的文件；越界（改 MCP 工具数 / 新增依赖 / 改门禁阈值 / 动 `.ps1`）⇒ `blocked`。
- **不放宽任何既有断言**（尤其 phase3r C2、whitelist 四条）；不新建套件文件；不删任何文件。
- MCP 恒 27；零新增依赖；`.ps1` 零字节改动。
- 禁 `git add -A`；链环不做 git 写；**禁杀 8897/8898 在位夹具**（用户裁决「保留不动」）。
- 台账只经 `docs/relay/relay-ledger.ps1` 闸门（`-Patch` / `-ExpectSha256`）；`status=running` 只属于人。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 ⇒ `blocked` 停下等人。
- **额度纪律**：环不得因 quota-guard 提醒自停，仅真 429 / 卡死算停链条件（沿用 C22 双钉口径）。

## 起链（须由用户下达指令后，激活会话执行）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "<上面确认后目标句，逐字>" -MaxStages 5 -PlanDoc docs/plan-relay-next20.md -Runtime cc-haha -StageTitles "1. 行级根因下钻与修复方案（卡 A/B，零改动）; 2. 卡 A 实施（回放支持分页取满）; 3. 卡 B 实施（票据终态 + 白名单落盘）; 4. 实测对拍 + 全量 L1 立新基线; 5. poll-subscribe P3 锚点加固 + 收尾交接"
```

⚠ 不要钉 `-Model`（C13 实证钉 MiniMax 撞 429）⇒ 走应用默认模型。
⚠ `-PlanDoc` 传**仓库相对路径**。
⚠ 起链后按 `docs/AGENT-RELAY.md` §10.8 起首环：
`pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-spawn.ps1 -Runtime cc-haha -PromptFile docs/relay/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock`。
⚠ 起链时机与额度：曾按 MiniMax 额度块 97% 暂缓，2026-12-04 00:25 用户明示「已换模型继续」放行（当前 provider = 阿里云百炼 / qwen3.8-max，按 2026-12-03 豁免裁决不受额度块约束）⇒ **本会话执行起链**。

## 铁律提醒（沿用 C22 链）

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；**不得自行加长 `max_stages`**。
- 每环 prompt 的 hand-off 段必须逐环重写（序数改 4 处：`RELAY_LINK=` / CHAIN header / `You are relay stage N` / Session naming）。
- 判「某环做完了」须三证核对（台账该环 `done` + 有 `c23-stageN-done.json` + 产物无 `PLACEHOLDER`）；被杀环的 session id 永久不可复用。
