# 计划（待起链 · C24）· 跑批器按轮分子目录 + 自测/在位夹具秩序

> 本文件 = 目标确认（B33）+ 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写；handoff/prompt 不提交。
> 运行时 = `cc-haha`；`status=running` 只接受人起。主线取自 C23 计划 §候选池 **#1+4**（强耦合，须同链）。

## 目标确认（B33）

- **确认轮时间**：2026-12-04 09:5x，激活会话内一轮合并提问。
- **用户裁决原文**：第一轮合并提问超时自动选中推荐项、未构成直接作答 ⇒ 激活会话不起链并如实汇报；
  用户随后明确回复「**按 #1+4 起链**」= 目标裁决原文。
- **确认后目标句（`-Target` 用这一句，逐字，不要改写）**：
  > C24 = 跑批器按轮分子目录 + 自测/在位夹具秩序：让每轮跑批产出可区分的独立日志目录（共享锁/世代状态仍留在稳定根），并修复自测会带走 8898 在位夹具的秩序问题；只改 `tools/**`，不改产品码/套件/`.ps1`，不新增依赖，不放宽任何既有断言，不跑全量 L1。
- **前置实测（2026-12-04 09:5x，激活会话亲核）**：HEAD = `origin/main` = `73fb3c1`；`docs/relay.json` 不存在；`LOCK_FREE`；
  9223/9231/9238/9239/8897/8898 全空闲；工作树仅 5 个链前遗留 untracked（`.watch-state.json` 已入 `.gitignore`）。
- 链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。

## 基线（供 C24 起点核对）

| 口径 | 值 | 来源 |
|---|---|---|
| L1 全量基线 | **3202 PASS / 0 FAIL / 4 SKIP（107 套 · 0 红套件）**；可比口径 ≈3272/0/4 | C23 环 5 终版 |
| 跑批器自测 | **142 / 0** | C21 环 3 |
| 差分器自测 | **72 / 0** | C16/C20 不变 |
| MCP 工具数 | **27** | 不变 |
| 新增依赖 | **0** | — |
| `.ps1` | 零字节改动；`i/lf w/lf attr/text eol=lf` | `.gitattributes` 仓级保证 |

## 已知事实（环 1 起点）

- `tools/run-gui-suites.cjs:40`：`LOG_DIR = process.env.ECCLAW_LOG_DIR || 'C:/Temp/ecclaw-verify'`；
  `LOCK_FILE`、`gui-runner.lock`、`gui-summary.txt`、`gui-<suite>.log`、`gui-run-scope.json`、`gui-run-abort.json`、
  `fixture-generation.json` 全部落在同一个 `LOG_DIR`。
- **关键约束**：跑批互斥锁必须跨轮共享（若随每轮子目录走 ⇒ 并发闸门失效）⇒ 环 1 必须裁定「共享根 vs 每轮产物目录」的分界。
- 差分器 `tools/regress-diff.cjs` 以目录内 `gui-summary.txt` + `gui-<suite>.log` 为输入 ⇒ 新目录必须可被显式指定且提示清楚。
- C18 已知：跑一次自测会带走在位的 8898 夹具；C23 误跑批遗留半程日志混在根目录即本候选动机。
- 8897/8898 是**工具夹具**，9223 是**用户实例**（全程不碰）；在位夹具冲突如实登记，禁止静默 kill 用户实例。

## C24 四环设计

### 环 1 · 取证与口径裁定（零改动）

1. 全量定位 `LOG_DIR` / `ECCLAW_TEMP_ROOT` 的消费点（锁、世代清单、范围、summary、日志、abort、差分器输入），
   区分「必须跨轮共享」与「可每轮独立」；给出目录布局（默认值与 `ECCLAW_LOG_DIR` 显式覆盖的语义、旧目录兼容）。
2. 定位自测（`tools/run-gui-suites-selftest.cjs` T17④ 等）导致 8898 在位夹具消失的确切调用点与判据；
   给出确定性修复方案（自测改端口/自测后自动重启夹具/跑批 preflight 强制世代校验与自愈，三选一并论证）。
3. 方案须含：改哪些文件 / 怎么改 / 风险 / 验收判据；写集越界 ⇒ `blocked`。
4. 本环**零改动**，只落 `docs/relay/stage-1-inventory.md`。

### 环 2 · 实施（按轮分目录 + 夹具秩序）

- `tools/run-gui-suites.cjs`：每轮独立产物目录；共享锁/世代状态留稳定根；stdout 明确打印本轮目录；兼容 `ECCLAW_LOG_DIR`。
- 自测/在位夹具秩序：按环 1 裁定落地，保证「跑完自测后**新跑批仍能拿到新鲜夹具**」（不得把修复做成静默 kill 用户实例）。
- `tools/run-gui-suites-selftest.cjs`：只增断言覆盖新目录布局与秩序（**不得放宽既有断言**）。
- 验收：自测 ≥ 142/0（只增不松）；新目录产物齐全；差分器仍能消费。

### 环 3 · 实测对拍

- 门禁：跑批器自测（≥142/0）、差分器自测 72/0；`pnpm typecheck` / `pnpm build` RC0。
- 正例：真跑一轮 ⇒ 新目录内 `gui-summary.txt` + `gui-<suite>.log` + 锁/范围文件位置符合裁定；差分器可直接消费。
- 负例：目录不可写、锁被占、在位夹具陈旧/陌生、`ECCLAW_LOG_DIR` 显式覆盖。
- **不跑全量 L1**（仅 tools 改动）；L1 基线沿用 3202/0/4，若实测发现必须跑则如实写明理由。

### 环 4 · 收尾交接

- 收官总账 `docs/relay/stage-4-inventory.md`；复制归档 C23 同名产物为 `docs/relay/stage-{1..4}-c23-inventory.md`（复制不删原件）。
- 台账两笔 patch：先 `append_stage`，再 `stage_done` + 终态 `done` + `next_session_id=""`；释放链锁。
- **交人工**：git commit + push（**禁 `git add -A`**）；活台账 `docs/relay.json` move 腾位；
  README §5.174 + §8「当前状态（2026-12-04 · C24）」+ 目录行「169 个阶段」；`task.md` 第一百六十九阶段。

---

## 红线（本链专用）

- 写集仅 `tools/**`（跑批器/自测/夹具校验及其 lib）；**产品码零改动、套件零改动、`.ps1` 零字节改动**。
- 不放宽任何既有断言；不新建套件文件；MCP 恒 27；零新增依赖。
- 禁 `git add -A`；链环不做 git 写；**9223 全程不碰**；不让修复变成「静默 kill 在位夹具」。
- 台账只经 `docs/relay/relay-ledger.ps1` 闸门（`-Patch` / `-ExpectSha256`）；`status=running` 只属于人。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 ⇒ `blocked` 停下等人。
- **额度纪律**：当前 `ANTHROPIC_MODEL=deepseek-v4.1-flash-1017`、provider=阿里云百炼（非 MiniMax）⇒ 按额度块豁免裁决执行；
  环不得因 quota-guard 提醒自停，仅真 429 / 卡死算停链条件。

## 起链（激活会话执行）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "<上面确认后目标句，逐字>" -MaxStages 4 -PlanDoc docs/plan-relay-next21.md -Runtime cc-haha -StageTitles "1. 取证与口径裁定（零改动）; 2. 实施（按轮分目录 + 夹具秩序）; 3. 实测对拍（自测 + 真跑 + 负例）; 4. 收尾交接"
```

⚠ 不钉 `-Model`；`-PlanDoc` 传仓库相对路径；起链后按 ACTIVATION-PROMPT STEP 2 用 `relay-spawn.ps1 -Runtime cc-haha -PromptFile docs/relay/next-relay-prompt.txt -WorkspaceDir <repo root> -Execute -AdoptLock`。

## 铁律提醒（沿用 C21–C23）

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；不得自行加长 `max_stages`。
- 每环 prompt 的 hand-off 段逐环重写（序数改 4 处：`RELAY_LINK=` / CHAIN header / `You are relay stage N` / Session naming）。
- 判「某环做完了」须三证核对（台账该环 `done` + `c24-stageN-done.json` + 产物无 `PLACEHOLDER`）；被杀环 session id 永久不可复用。
- 台账写序：`append_stage` 一笔 → `stage_done`(+`bump_current_stage`/`next_session_id`) 一笔；末环 `set_status=done` 与 `stage_done` 同笔。