# 计划（已确认 · C22 起链）· 下一批接力候选（C22 起）

> 本文件 = 候选登记 + 目标确认（B33）+ 四环设计。起链是人的动作（本次用户已明示「已换模型，立即起链」，激活会话代为执行启动器）。链环不做 git 写；handoff/prompt 不提交。
> 运行时 = `cc-haha`；`status=running` 只接受人起。

## 目标确认（B33）

- **用户裁决（2026-12-03 20:0x，激活会话亲答，合并一轮）**：原文 =
  「C22 主线取候选池哪一项？」=「**#6 红点真因取证 (Recommended)**」；
  「额度块已用 100%（20:00 重置）…起链时机怎么裁决？」=「**已换模型，立即起链**」。
- **激活会话拍板（依据上述授权）**：C22 主线 = next18 候选池 **#6「两个既有红点（poll-subscribe 族 + C17 那 5 条）真因取证」**，
  并把重叠项 **#5（poll-subscribe watch 过滤与 watch_stop 排空，主嫌疑）** 并入取证范围。
- **额度裁决（双钉 · 钉①）**：裁决时旧块（20:00 结束）官方已用 100%、hook 硬提醒「只收尾」；用户明示
  「已换模型，立即起链」= **明示放行**。实际起链 20:01 已进入新额度块，双钉仍照钉：
  **环不得因 quota-guard / 额度提醒自停，仅真 429 / 卡死算停链条件**（钉② = `docs/relay/next-relay-prompt.txt` 的 QUOTA RULING 段）。
- **⚠ 本拍板即「人工批准写集」**：C22 写集 = 链产物 `docs/relay/stage-N-inventory.md`
  +（**仅当**环 1 裁定「套件断言脆弱」时）`tools/suites/**` 既有用例的**字节级加固**；
  **产品码零改动**（electron/**、src/**、resources/** 若需动 ⇒ 缺陷卡 + `blocked` 交人工）；
  **不放宽任何既有断言**；不新建套件文件。
- **确认后目标句（`-Target` 用这一句，逐字，不要改写）**：
  > C22 = 红点真因取证：对 L1 的 8 个既存 FAIL（poll-subscribe-e2e 族，主嫌疑 = watch 过滤与 watch_stop 排空）与 C17 那 5 条红点做清单化 + 沙箱复现 + 真因裁定（产品真缺陷 / 套件脆弱断言 / 环境时序，三选一标注，不预设结论）；仅允许对裁定为「脆弱」的套件既有断言做字节级加固（不放宽、不新建套件），产品码零改动（发现真缺陷出缺陷卡交人工）；改过套件则跑全量 L1 立新基线，否则沿用 3263/8/5。
- **前置实测（2026-12-03 20:01，激活会话亲核）**：`docs/relay.json` 不存在（已 move 为
  `docs/relay/ledger-moved-2026-12-03-phase166c21chain.json`）；链锁 `LOCK_FREE`；
  9223/9231/9238/9239/8897/8898 全 EMPTY；HEAD = `08170e3`（= origin/main，已 push）；
  `.gitattributes` 已在仓根（`*.ps1 text eol=lf`，C21 产物，禁改 `core.autocrlf`）。
- 链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。

## 基线（供 C22 起点核对）

| 口径 | 值 | 来源 |
|---|---|---|
| L1 全量基线 | **3263 PASS / 8 FAIL / 5 SKIP（107 套）** | C13 run191；C14–C21 均未触产品码 ⇒ 未变 |
| 跑批器自测 | **142 / 0** | C19 起 |
| 差分器自测 | **72 / 0** | 逐字不变 |
| MCP 工具数 | **27** | 不变 |
| 新增依赖 | **0** | — |
| 已知既存红点 | **8 个**（`poll-subscribe-e2e.cjs` 一族，时序敏感）+ **C17 那 5 条**（待环 1 清单化定位） | C13 run191 / next17 候选池 |
| `.ps1` 换行 | `i/lf w/lf attr/text eol=lf` | C21 `.gitattributes` 仓级保证 |

---

## C22 四环设计（主线 #6，吸收 #5）

### 环 1 · 红点清单化与真因取证（零改动）

1. **清单化**：从最近 L1 跑批产物（run191 及其后任何 run 的日志/差分器输出）固定 8 个 FAIL 的精确清单
   （套件 / 用例 / 断言行）；定位「C17 那 5 条」的定义出处与现状（仍红 / 已被断言刷新轮吸收 / 已修）。
   **定位不到就如实记「无法定位」，不编造。**
2. **沙箱复现**：`ECCLAW_SANDBOX=1` 下连续 ≥3 轮重跑 poll-subscribe 族套件
   （`tools/start-sandbox-electron.ps1` 起停、独立虚拟桌面、禁抢前台），记录每个红点的稳定性
   （稳定红 / 间歇红 / 与实例·端口相关）。
3. **真因取证（不预设结论）**：读产品侧 watch / poll-subscribe / watch_stop 相关代码 + 套件侧时序点，
   逐个验证主嫌疑 —— watch 过滤语义、`watch_stop` 排空（丢事件 / 乱序的竞态窗口）、轮询间隔 /
   await 顺序 / 超时预算 / 端口与实例干扰。每个红点标注**「产品真缺陷 / 套件脆弱断言 / 环境时序」三选一**。
4. **修复裁定清单**：每个红点给修复建议 + 写集归属（套件加固 = 本链可改；产品码 = 缺陷卡 + 交人工）。
   本环**零改动**，只落 `docs/relay/stage-1-inventory.md`。

### 环 2 · 按裁定实施（最小写集）

- 只落环 1 裁定为**「套件断言脆弱」**的条目：既有用例字节级加固（显式等待 / 轮询 / 顺序锚点），
  **不放宽、不删断言、不新建文件**（先例：phase104 抖动族改断言不回退产品）。
- 裁定为**「产品真缺陷」/「环境时序」**的条目：写**缺陷卡**（复现步骤 + 根因 + 修复建议 + 影响面）
  落链产物，**不动产品码**。
- 若任何红点的闭环必须改产品码 ⇒ 不改，写 `blocked_on` 交人工（写集冲突 = 停链条件）。

### 环 3 · 实测对拍

- 改动过的套件连续 ≥3 轮重跑全绿；受影响族（事件族套件）跑一轮确认无新红
  （**不重复重跑无关旧套件**）。
- 门禁：跑批器自测 **142/0**、差分器自测 **72/0**（未触碰则逐字不变）；`pnpm typecheck` / `pnpm build` 通过。
- 红线复核：`electron/**` `src/**` `resources/**` **零改动**；MCP 恒 27；零新增依赖。
- **基线裁定**：环 2 若有套件改动且红点消除 ⇒ 跑一次**全量 L1** 立新基线句（以实测为准，不虚报）；
  环 2 零改动 ⇒ 不跑 L1，沿用 3263/8/5 + 取证结论。
- 跑批纪律：**先跑自测、再补夹具**（自测 T17④ 会杀在位 8898 夹具）；GUI 回归一律沙箱；
  **9223 不碰**；端口占用判定用 **TCP connect**（禁 `cdpAlive`）。

### 环 4 · 收尾交接

- 收官总账 `docs/relay/stage-4-inventory.md`（四环总账 / 验收判据核对 / §8 诚实清单 / 下一批候选指针）。
- 台账两笔 patch（只经 `relay-ledger.ps1` 闸门；先 `append_stage` 再 `stage_done` + 终态同笔）；
  `next_session_id` 清空；释放链锁。
- 复制归档 C21 同名产物为 `docs/relay/stage-{1,2,3,4}-c21-inventory.md`（**复制不删原件**）。
- **交人工**：git commit + push；活台账 `docs/relay.json` move 腾位；README §5.172 + §8 /
  task.md 第一百六十七阶段；`plan-relay-next19.md` 随收官入库（C19–C21 惯例）。

---

## 候选池（未取用项，供后续链）

> 来源：`[NEXT18]` = `plan-relay-next18.md` 候选池未取用者。#6 已取为 C22 主线、#5 已并入 C22。

| # | 候选 | 写集风险 | 备注 |
|---|---|---|---|
| 2 | 差分器 `--scope=` 显式路径负例（缺 / 过期 / 读不出 scope 行为固化） | 低 | 可独立成链 |
| 3 | 世代清单加 `previousState`（取代靠 mtime 猜） | 低–中 | C18 已铺世代判据 |
| 1+4 | 跑批器按轮分子目录 + 自测/在位夹具秩序 | 中 | 强耦合 ⇒ 须同链做完 |
| 7 | `agent-two-stage` 超时归因 | 低 | 涉产品码 ⇒ 需确认写集边界 |
| 13 | 仓内其它 PS 捕获点普查（`tools/suites/**`、构建/CI） | 中 | 套 C20「字节级回解判定」方法论 |
| — | pwsh7 `GetEncoding(936)` 无 CodePages 机器真触发验证 | 低 | 需无 CodePages 环境 |
| 8/9/10 | 产品侧候选（phase3r 2000 上限 / whitelist 看门狗 / C12 留项） | **高** | 仍需人工批写集 |
| 新 | C22 取证产出的产品侧修复链（若环 1 裁定真缺陷） | 高 | 缺陷卡见 stage-1/2 产物 |

## 候选成链时的红线草案（沿用 C21 口径，不新增）

- 产品码红线：**MCP 恒 27**、零新增依赖、**不放宽任何既有断言**、不新建套件文件。
- 写集纪律：C22 写集 = 链产物 +（条件性）`tools/suites/**` 既有断言字节级加固；**产品码零改动**；
  **禁 `git add -A`**；`.ps1` 零字节改动（若被迫改：保 BOM / 纯 LF / 字节级插入，换行已由 `.gitattributes` 仓级保证）。
- 环境纪律：GUI 回归一律沙箱（`ECCLAW_SANDBOX=1`），禁抢用户前台，禁第二个 ecclaw 实例，**9223 不碰**。
- 台账纪律：只经 `docs/relay/relay-ledger.ps1` 闸门；回写前取 `sha256`；`status=running` 只属于人。
- **额度纪律（本次已双钉，见 §目标确认 B33）**：环不得因 quota-guard 提醒自停，仅真 429 / 卡死算停链条件。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 / 改用户全局 git 配置
  ⇒ 一律 `blocked` 停下等人。

## 起链（本次经用户裁决由激活会话执行）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "<上面确认后目标句，逐字>" -MaxStages 4 -PlanDoc docs/plan-relay-next19.md -Runtime cc-haha -StageTitles "1. 红点清单化与真因取证（poll-subscribe 族 8 FAIL + C17 5 条，沙箱复现，零改动）; 2. 按裁定实施（仅加固脆弱断言，缺陷卡交人工，产品码零改动）; 3. 实测对拍（改动套件重跑 + 门禁自测 + 条件性全量 L1）; 4. 收尾交接"
```

⚠ 不要钉 `-Model`（C13 实证钉 MiniMax 撞 429）⇒ 走应用默认模型。
⚠ `-PlanDoc` 传**仓库相对路径**（绝对路径会被拼成 `repo_root/abs_path`）。
⚠ 起链后按 `docs/AGENT-RELAY.md` §10.8 起首环：
`pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-spawn.ps1 -Runtime cc-haha -PromptFile docs/relay/next-relay-prompt.txt -WorkspaceDir F:/soft/00selfmade/ecclaw -Execute -AdoptLock`。

## 铁律提醒（沿用 C21 链）

- 台账只经闸门；闸门参数是 `-Patch` / `-ExpectSha256`（**不是** `-PatchFile` / `-Sha256`）。
- 链上各环不做 git 写；**禁 `git add -A`**；**禁删任何用户文件**；活台账的 move 是人的动作。
- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（**完成信号，不是故障**）；**不得自行加长 `max_stages`**。
- 每环 prompt 的 hand-off 段必须逐环重写（序数改 4 处：`RELAY_LINK=` / CHAIN header / `You are relay stage N` / Session naming）。
- 起点基线与环境纪律见 `AGENTS.md`、`docs/relay/stage-4-inventory.md`（C21 末环产物）。
