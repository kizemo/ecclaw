# 计划（候选 · 未起链）· 下一批接力候选（C20 起）

> **本文件只是候选登记，起链是人的动作。** 本链（C19）末环只写本文档，**未起链、未写接力 prompt、未动台账终态以外的东西**。
> 运行时 = `cc-haha`；`status=running` 只接受人起；链环不做 git 写；handoff/prompt 不提交。
> 起链时机建议：**额度块刷新后**（顶格起链 = 429 打停整链，C15 教训）。

## 目标确认（B33）

- **待追加**：本文档建好时用户尚未明示起链。按 `docs/AGENT-RELAY.md` §14，起链前需把用户裁决**只追加**进本节
  （时间戳 + 裁决原文 + 确认后目标句），随后以确认后的目标句作 `-Target` 跑启动器。
- **前置实测（2026-12-03，C19 末环核过，非裁决）**：
  - 活台账 `docs/relay.json` 存在（C19 链已 `status=done`）⇒ **起链前必须由人 move 走**（否则 `start-relay.ps1` `exit 3`）；
    归档副本已备好：`docs/relay/ledger-archived-2026-12-03-phase164c19chain.json`。
  - 链锁：C19 末环已 `release` ⇒ `LOCK_FREE`（起链前仍需复核）。
  - 端口 9223 / 9231 / 9238 / 9239 / 8897 / 8898 **全部 EMPTY**；残留 electron.exe **0**。
  - 工作树：改动仍在**未 commit** 状态（C19 的 4 个 `tools/` 改动 + 1 个新文件 + `docs/relay/*` 产物），
    另有 5 个「不提交也不删」的历史遗留未跟踪文件。
  - HEAD 仍为 `f83fa0f`（C19 未做任何 git 写）。
- 计划文档内容属人工验收点：链上各环**禁止提问、禁止改计划内容**，中途新歧义一律写 `blocked`。
- **用户裁决（2026-12-03 收尾会话，AskUserQuestion 亲选）**：原文 =「#11+#12（推荐）」。
  **确认后目标句**：**C20 = C19 读码规程的仓内常驻载体**（候选 #11：方向 C「PS 读 UTF-8 产物」给仓内可读性载体
  ——不动 summary 格式，另给 docs 操作规程或只读小工具；候选 #12：方向 B「PS 捕获 Node 输出」的正确做法写进
  常驻文档一处）。**产品码、套件、summary 格式、差分器零改动**。
  ⚠ 本裁决仅确认**主线选题**；用户尚未明示「启动接力链」⇒ 起链仍待用户在额度块刷新后（15:00 起）
  在本项目会话内明示指令。
- **用户裁决（2026-12-03 13:2x 续，激活会话亲答）**：原文 =「起 C20 链：按 … #11+#12 目标句跑 start-relay.ps1
  （不钉 -Model，-PlanDoc 传仓库相对路径），复核锁/端口后起首环」+「**已经更换模型，不要管额度，继续执行**」。
  **额度裁决口径**：首环链 `relay-chain-20261203-132012` 曾因 quota-guard 顶格自停 `blocked`（链 1203-1320，
  台账已归档 `docs/relay/ledger-moved-2026-12-03-c20blocked-1203-1320.json`）；用户随后明示换模型 + 忽略块用量。
  ⇒ **链上各环不得再以 quota-guard 的 ≥95%/100% 提醒为由自行 blocked**，额度决策已由人裁决完毕；
  仅当 API 实际 429 打停（非提醒）时才按家规停下写 blocked。

## 基线（供下一链起点核对）

| 口径 | 值 | 来源 |
|---|---|---|
| L1 全量基线 | **3263 PASS / 8 FAIL / 5 SKIP（107 套）** | C13 run191；C14–C19 均未触产品码 ⇒ **未变** |
| 跑批器自测 | **142 / 0** | C19 起（基线 110 + T18 组 32） |
| 差分器自测 | **72 / 0** | 逐字不变 |
| MCP 工具数 | **27** | 不变 |
| 新增依赖 | **0** | C19 只用 Node 内置 `TextDecoder` |
| 已知既存红点 | 8 个（其中 `poll-subscribe-e2e.cjs` 一族**时序敏感**：C13 4/3 ↔ C19 5/2） | C13 run191 / C19 stage 3 |

---

## 候选清单（14 条）

> 来源标记：`[C18]` = C18 收官 §5 未取用者 · `[PLAN]` = `docs/plan-relay-next16.md` Stage 4 已登记 · `[C19]` = **C19 本链新发现**。
> 「写集风险」列标明该候选是否需要**人工批准写集**（链环不得自行扩大写集）。

### A 组 · 跑批器与差分器（工具侧，历史上最常被取用）

| # | 候选 | 来源 | 写集风险 | 备注 |
|---|---|---|---|---|
| 1 | **跑批器按轮分子目录**（每轮一个 `gui-run-<prefix>/`，保住 `gui-runner.lock` 的跨轮互斥 + 差分器三道校验口径） | `[PLAN]` ⑥ | 中（改跑批器主文件 + 差分器读路径） | 与候选 7、13 强耦合，建议同一链内做 |
| 2 | **差分器 `--scope=` 显式路径负例**（缺 scope / 过期 scope / 读不出 scope 的行为差异固化） | `[PLAN]` ⑦ | 低（只改 `tools/regress-diff*.cjs` + 自测） | 可独立成链 |
| 3 | **世代清单加 `previousState`**（`fixture-generation.json` 记录上一代状态，取代「靠 mtime 猜」） | `[PLAN]` ⑨ | 低–中（改 `tools/fixture-guard.cjs`） | C18 已铺世代判据，此项是加固 |
| 4 | **自测与在位夹具的秩序**（跑批器自测 T17 ④ 会杀掉在位的 8898 夹具 ⇒ 迫使「先跑自测、再补夹具」） | `[PLAN]` ⑩ | 中（改自测或改夹具守卫） | **C19 已再次实测到该现象**（8898 夹具在位 → 跑完自测变 EMPTY）⇒ 现象复现，候选仍有效 |

### B 组 · 既存红点取证

| # | 候选 | 来源 | 写集风险 | 备注 |
|---|---|---|---|---|
| 5 | **`poll-subscribe` watch 过滤与 `watch_stop` 排空** | `[PLAN]` ③ | 低（取证为主） | 与候选 6 重叠：这是那族红点的**主嫌疑** |
| 6 | **两个既有红点（`poll-subscribe` 族 + C17 那 5 条）的真因取证** | `[PLAN]` ⑧⑪ | 低 | C19 stage 3 已确认「同源既存红 + 一条时序敏感由红转绿」 |
| 7 | **`agent-two-stage` 超时归因** | `[PLAN]` ④ | 低 | 与产品码相关 ⇒ 需确认写集边界 |

### C 组 · 产品侧候选（**均需人工批准写集**）

| # | 候选 | 来源 | 写集风险 | 备注 |
|---|---|---|---|---|
| 8 | **`phase3r` C2 的 2000 上限口径** | `[PLAN]` ① | 高（触产品码） | |
| 9 | **`whitelist` 看门狗 / 票据终态** | `[PLAN]` ② | 高（触产品码） | |
| 10 | **C12 留项** | `[PLAN]` ⑤ | 高（**明确需人工批准写集**） | |

### D 组 · **C19 本链新发现**（4 条）

| # | 候选 | 来源 | 写集风险 | 说明 |
|---|---|---|---|---|
| 11 | **方向 C 的「仓内可读性载体」缺口**：产物已是 UTF-8，但 PS5.1 默认 `Get-Content` 仍乱码（C19 R3 裁定「不改 summary」）。候选做法 = **不动 summary 格式**，另给一份**读法说明/小工具**（如 `docs/` 操作规程或 `tools/read-summary.ps1`），让「人工在 PS 里读日志」不再踩坑 | `[C19]` | 低（新增 docs 或只读工具，不动 summary / 不动差分器） | **与 C19 §5 的人工规程配套**：规程目前只在 `docs/relay/stage-4-inventory.md` 里（链产物），仓内**没有常驻载体** ⇒ 下次会话看不到 |
| 12 | **方向 B 的「规程载体」缺口**：同上 —— PS 捕获 Node 输出的正确做法（`-Encoding UTF8` / `[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)`）目前**只存在于链产物**，仓内无常驻说明 | `[C19]` | 低–中（写 `CLAUDE.md` / `AGENTS.md` / `docs/` 一处） | C17-7.3 的乱码属**仓外**问题 ⇒ 仓内唯一能做的持久化手段就是「把规程写进常驻文档」 |
| 13 | **仓内其它 PS 捕获点的普查**：C19 只收敛了 `tools/run-gui-suites.cjs` 与 `tools/lib/launch-sandbox-instance.cjs`；`tools/suites/**`、构建/CI 脚本、`tools/lib/**` 其余文件**尚未普查**（C19 写集禁改套件） | `[C19]` | 中（普查后可能触套件） | 普查阶段**零改动**，只出清单；统一改造另立链 |
| 14 | **`.ps1` 的 `core.autocrlf` 归一化隐患**：git 提示 `tools/start-sandbox-electron.ps1` 等 4 个文件「LF will be replaced by CRLF the next time Git touches it」。工作副本当前 `crlf=0`（PS5.1 正常），但**未来 checkout 后可能变 CRLF** ⇒ 触碰 phase92 同款「吞 LF ⇒ 端口漂 / 多实例假红」风险。候选做法 = `.gitattributes` 固定 `.ps1` 为 `-text`/LF | `[C19]` | **高**（`.gitattributes` 属仓级配置 ⇒ 需人工批准写集；改错会影响全仓换行口径） | **价值最高的新发现**：它把 phase92 那类「多实例假红」的口子从「人为手改」升级为「git 一次 checkout 就能触发」 |

---

## 建议主线（供人工挑选，本文件不自行决定）

- **低风险、纯工具侧、可独立闭环**：候选 **2 + 3**（差分器 `--scope=` 负例 + 世代清单 `previousState`），
  或 **5 + 6**（既存红点取证；取证阶段零写集风险）。
- **最该优先的「低成本高价值」**：候选 **11 + 12**（把 C19 的两条规程变成**仓内常驻载体**）——
  它们是 C19 的**未竟事项**，且不触产品码、不触套件。
- **最该由人先拍板写集**：候选 **14**（`.gitattributes`）与 **10**（C12 留项）——
  两者的写集都超出链环默认授权范围，必须人工明示。
- **耦合度提示**：候选 **1**（按轮分子目录）会牵动 **7**（三道校验口径）与 **4**（夹具/自测秩序）⇒ 建议同链内一次性做完，别拆成三链。

## 候选成链时的红线草案（沿用 C19 口径，不新增）

- 产品码红线：**MCP 恒 27**、零新增依赖、**不放宽任何既有断言**、不新建套件文件。
- 写集纪律：候选 8/9/10/14 明确**需人工批准写集**，未获批不得起链。
- 环境纪律：跑 GUI 回归一律沙箱（`ECCLAW_SANDBOX=1` + `tools/start-sandbox-electron.ps1`），禁抢用户前台，
  禁第二个 ecclaw 实例，**9223 不碰**；端口占用判定用 **TCP connect**（禁 `cdpAlive`）。
- 跑批顺序：**先跑自测、再补夹具**（自测 T17 ④ 会杀在位夹具 —— C19 再验一次）。
- 改 `.ps1` 铁律：**保 BOM / 纯 LF / 字节级插入**（phase92 教训）。
- 台账纪律：只经 `docs/relay/relay-ledger.ps1` 闸门；回写前取 `sha256`；`status=running` 只属于人。
- 额度纪律：起链放在**额度块刷新后**（C15 教训 = 顶格起链 429 打停整链）。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 ⇒ 一律 `blocked` 停下等人。

## 起链（**人执行**，本文档确认后）

> 命令模板（**占位**）：起链前须（1）把活台账 `docs/relay.json` move 走；（2）把用户裁决只追加进本文件 §目标确认（B33）；
> （3）复核额度 / 锁 / 端口；（4）用确认后的目标句作 `-Target` 跑启动器。

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "<确认后的目标句>" -MaxStages <N> -PlanDoc docs/plan-relay-next17.md -Runtime cc-haha -StageTitles "<逐条阶段标题>"
```

⚠ 不要钉 `-Model`（C13 实证钉 MiniMax 撞 429）⇒ 走应用默认模型。
⚠ `-PlanDoc` 传**仓库相对路径**（绝对路径会被拼成 `repo_root/abs_path`）。
⚠ 起链后按 `docs/AGENT-RELAY.md` §10.8 起首环：`docs/relay/relay-spawn.ps1 -Runtime cc-haha -PromptFile docs/relay/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock`。

## 铁律提醒（沿用 C19 链）

- 台账只经闸门；闸门参数是 `-Patch` / `-ExpectSha256`（**不是** `-PatchFile` / `-Sha256`）。
- 链上各环不做 git 写；**禁 `git add -A`**。
- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（**完成信号，不是故障**）；**不得自行加长 `max_stages`**。
- 末环收尾两件套：`ledger-archived-*.json`（**复制**）＋ `plan-relay-next*.md`（只写文档）；**活台账的 move 是人的动作**。
- 起点基线与环境纪律见 `AGENTS.md`、`docs/relay/stage-4-inventory.md`（C19 末环产物）。
