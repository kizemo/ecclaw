# 计划（待起链 · C29）· 接力驱动重跑自愈 + 编码边界残余收口

> 本文件 = 目标确认（B33）草稿 + 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写；handoff/prompt 不提交。
> 运行时 = `cc-haha`；`status=running` 只接受人起。主线取自 C28 收官交接（`handoff-ecclaw-c28-closeout-2026-12-05.md` §4）与环 4 实测踩到的两个运行坑。
> ✅ **B33 裁决已落定（2026-12-05，激活会话代裁决，依据见 §目标确认（B33））**；确认后目标句见该节，逐字用于起链。

## 0. C27 遗留开放项的闭环结论（2026-12-05 核验，**不再单独立项**）

| # | C27 开放项 | 现状 | 证据 |
|---|---|---|---|
| 1 | 缺陷卡 A（`phase89-e2e.cjs:219` utf8 硬解） | ✅ 已修 | `tools/suites/phase89-e2e.cjs:226` `encoding:'buffer'`；`:223` / `:228` `decodePsOutput` / `decodePsStderr`；C28 环 2 落地 |
| 2 | SOP 追加 C27 结论 | ✅ 已追加 | `docs/PS-ENCODING-SOP.md:181` `## 7.`（append-only；`git diff --numstat` = 63/0） |
| 3 | 环 1 §8 双轴口径风险 | ✅ 已裁决消解 | SOP `:199` §7.2「双轴口径升为常驻判据」；`docs/plan-relay-next25.md` §目标确认（B33）采纳 |
| 4 | C27 新发现：驱动自身毁字节点 | ✅ 已修 | `docs/relay/relay-spawn.ps1` C28 捕获助手块（CP-01/02/03 字节保真） |

**残余 1 项，转入 C29 环 2**：新 `.cjs` 登记进 `tools/ps-decode-selftest.cjs` ⑨ 组白名单（基线 8→9）。这是本链**唯一**允许修改既有断言常量的地方（用户 2026-12-05 明确授权）。

## 目标确认（B33）

- **确认轮时间**：2026-12-05（激活会话内）。
- **激活指令原文（逐字）**：
  - 2026-12-05 首轮：「1. C29请撰写计划 2. C27遗留的开放问题，按你的推荐方案执行」
  - 2026-12-05 追加轮：「请使用非技术语言，简要描述C29计划目标。然后开始执行C29计划。」
- **裁决依据**：用户已于 2026-12-05 明确下达「开始执行C29计划」＝ 家规 §A 激活触发（「继续接力 / 自动推进」）；
  且用户此前已给出**常驻代裁决授权**（「需要我裁决的事情，你来替我决策，继续推进」）⇒ 本轮三项裁决由激活会话
  按推荐方案代为落定，**不另开 `ask_user` 轮**（家规 B33「一轮确认」额度未消耗；裁决依据已如实记录，不视作用户逐字答复）。
- **裁决结果（3 问合并代决）**：
  1. **主线** = 取「驱动重跑自愈 + 编码边界残余收口」，不继续产品功能线。✅
  2. **写集** = 授权 `docs/relay/*.ps1`（含 `relay-lock.ps1` 仅在环 1 证明必要时）+
     `tools/ps-decode-selftest.cjs`（仅 ⑨ 组基线常量）+ 两份 `tools/relay-capture-encoding-selftest.*` +
     `docs/PS-ENCODING-SOP.md`（append-only）。✅
  3. **锁 FREE 自愈口径** = 采用**推荐**口径：「驱动把已知 session id 传给 prespawn；若锁脚本不支持则输出 `SPAWN_HINT`
     且保持 exit 6 语义」；**不**采用「驱动自动 acquire 锁」（会改变锁语义）。✅
  4. `MaxStages = 4`。✅
- **建议问题（3 问，合并一轮）**（已由上述代裁决落定，保留备查）：
  1. 主线是否取「驱动重跑自愈 + 编码残余收口」（推荐），而非继续产品功能线？
  2. 写集是否授权 `docs/relay/*.ps1`（含 `relay-lock.ps1` 仅在环 1 证明必要时）+ `tools/ps-decode-selftest.cjs`（仅 ⑨ 组基线常量）+ 两份 `tools/relay-capture-encoding-selftest.*` + `docs/PS-ENCODING-SOP.md`（append-only）？
  3. 锁 FREE 时的自愈口径：**推荐**「驱动把已知 session id 传给 prespawn；若锁脚本不支持则输出 `SPAWN_HINT` 且保持 exit 6 语义」；**不推荐**「驱动自动 acquire 锁」（会改变锁语义）。
- **推荐裁决（依用户常驻授权「需要我裁决的事情，你来替我决策」）**：① 取驱动重跑自愈主线；② 写集如上；③ 采用推荐口径；`MaxStages = 4`。
- **确认后目标句（`-Target` 用这一句，逐字，不要改写）**：
  > C29 = 接力驱动重跑自愈 + 编码边界残余收口：① 修 `docs/relay/relay-spawn.ps1` 的两个重跑坑 ——
  > 坑 A：驱动不读 prompt 的 `RELAY_SESSION_ID=`，session id 优先级须改为
  > 显式 `-SessionId` > 台账 `next_session_id` > prompt `RELAY_SESSION_ID=` > 新 UUID；
  > 坑 B：锁 FREE 时 prespawn 报 `missing_session`，驱动须把已知 session id 传给 prespawn，
  > 若锁脚本不支持则该能力在环 1 裁定后最小扩展（仅传参，不改锁语义），仍不可行则输出
  > `SPAWN_HINT` 且保持 exit 6 语义；② 把 `tools/relay-capture-encoding-selftest.cjs` 登记进
  > `tools/ps-decode-selftest.cjs` ⑨ 组白名单（普查基线 8→9，**仅此一处**允许改既有断言常量，其余只增）；
  > ③ 复核并登记 CP-06/07/11 三个潜在捕获点与历史 mojibake 产物处置策略（只写策略，不修历史文件）；
  > 只改 docs/relay/** + tools/** + docs/PS-ENCODING-SOP.md（append-only），产品码零改动、零新增依赖、
  > 既有断言只增不放宽不改语义（⑨ 组基线常量除外）；改 .ps1 须字节级插入、CRLF=0、源码注释 ASCII、
  > 改前留 C:/Temp 可回滚副本；环 3 必须假工作区干跑，不得真起第二条链、不得占真锁；
  > 不跑全量 L1，L1 基线沿用 3202 PASS / 0 FAIL / 4 SKIP。
- **前置实测（2026-12-05 收尾后，激活会话亲核）**：
  - `docs/relay.json` **不存在**（已 move 为 `docs/relay/ledger-moved-2026-12-05-phase173c28chain.json`）⇒ 起链不会被 exit 3 挡；
  - `relay-lock.ps1 -Action status` ⇒ **`LOCK_FREE`**；
  - `git rev-parse HEAD origin/main` ⇒ 两值**逐字相同** = `10765037457f5af248c2f44db0fa6c7b45397219`；
  - 工作树仅 5 个链前遗留 untracked（**不提交也不删**）。
- 链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。

## 基线（供 C29 起点核对，**勿沿用旧数**）

| 口径 | 值 | 来源 |
|---|---|---|
| L1 全量基线 | **3202 PASS / 0 FAIL / 4 SKIP（107 套）**；可比口径 ≈3272/0/4 | C23 环 5；C24–C28 未跑全量 L1，沿用 |
| relay-capture PS 自测 | **42 / 0** | C28 环 3/4 |
| relay-capture Node 自测 | **40 / 0** | C28 环 3/4 |
| PS 解码自测（⑨ 组基线 8） | **34 / 0** | C27 环 2（C29 将改常量为 9） |
| 夹具守卫 / 跑批器 / 差分器 | **52 / 0 · 162 / 0 · 185 / 0** | C26–C28 |
| typecheck / build | RC0 | C28 环 4 |
| MCP 工具数 | **27** | 红线，不得增减 |
| 新增依赖 | **0** | — |

## 已知事实（C28 环 3/4 实测，可直接复核）

### 事实 1 · 坑 A：驱动不读 prompt 的 `RELAY_SESSION_ID=`

- `docs/relay/relay-spawn.ps1:388-425` 的 session id 优先级 = 显式 `-SessionId` > 台账 `next_session_id` > 新 UUID。
- 重跑被杀环时只改 prompt **无效**（台账 `next_session_id` 仍是死 id，实测 `SPAWN_SESSION_ID source=ledger id=<死 id>`）。
- 目标：把 prompt 的 `RELAY_SESSION_ID=` 作为第 3 优先级；**不得**覆盖显式参数或非空台账 id。

### 事实 2 · 坑 B：锁 FREE 时 prespawn 拒绝起环

- 驱动调 `relay-lock.ps1 -Action prespawn -Stage 0` **不传 `-SessionId`**；锁 FREE（holder 空）⇒
  `SPAWN_REFUSED reason=missing_session` + `FAIL reason=lock_prespawn_failed exit=6`。
- 正常链流程锁由上一环持有，故从不触发；**只有重跑被杀环才会撞到**。
- 目标：驱动在已知 session id 时把 id 传给 prespawn；环 1 先核 `relay-lock.ps1` 是否已支持该参数，
  不支持才做**最小传参扩展**（不改 acquire/release/adopt 语义，不改锁文件格式）。

### 事实 3 · ⑨ 组普查基线

- `tools/ps-decode-selftest.cjs` ⑨ 组静态扫 `tools/**`（排除 `suites/` 与自身）中「首参是字符串字面量 powershell/pwsh」的调用，断言基线 **= 8 处**。
- C28 新 `.cjs` 运行时解析 PS 名（不命中字面量规则），故基线仍 8；本链要**正式登记**该文件与基线 9。
- 这只允许改**基线常量与白名单条目**；⑨ 组其它断言（无 utf8 硬解、全部落在登记文件内）**只增不改**。

### 事实 4 · 潜在捕获点与历史产物

- `relay-watch.ps1:226/232`、`start-relay.ps1:543` 为潜在面（当前载荷 ASCII；abort 分支可能回显中文）。
- 历史 `docs/relay/relay-spawn-output/*.txt` 的 mojibake **不可逆**（GBK 反演仍留 49/48 个 `?`）⇒ 只写处置策略，**不修历史文件、不声称已修**。

## C29 四环设计

### 环 1 · 取证与口径裁定（零改动）

1. 在 `C:/Temp/c29-stage1-probe/` 建**假工作区**复现坑 A / 坑 B：假台账 + 假 prompt + 脚本副本，**不占真锁、不真起链**。
2. 核 `docs/relay/relay-lock.ps1` 的 prespawn 参数面：是否接受 `-SessionId`；不支持则给出最小扩展方案与兼容面清单
   （acquire / release / adopt / renew 语义、锁文件格式、TTL 心跳）。
3. 静态复核 CP-06/07/11 的载荷面，登记潜在风险与建议（只登记，非现存缺陷）。
4. 产出 `docs/relay/stage-1-inventory.md`（⚠ 先把 C28 同名产物复制为 `stage-1-c28-inventory.md`，**复制不删原件**）。

### 环 2 · 实施（驱动自愈 + 白名单登记 + 只增断言）

- `relay-spawn.ps1`：session id 优先级加 prompt 回退；prespawn 传已知 id；必要时 `SPAWN_HINT`。
- `relay-lock.ps1`（**仅当环 1 证明必要**）：prespawn 接受 `-SessionId`，语义不变。
- `tools/ps-decode-selftest.cjs`：⑨ 组白名单 + 基线 8→9（唯一允许的既有常量变更）。
- 两份 `relay-capture-encoding-selftest.*`：**只增**断言组（优先级、prompt 回退、prespawn 传参、SPAWN_HINT、白名单登记）。
- `docs/PS-ENCODING-SOP.md`：append-only 追加重跑自愈口径（既有行一字不改）。
- 字节纪律：字节级插入 · CRLF=0 · 非 ASCII=0 · 无 BOM；改前留 `C:/Temp/c29-stage2-rollback/`。

### 环 3 · 实测对拍（干跑）

- 假工作区三场景：① 显式 `-SessionId`；② 台账 `next_session_id` 非空；③ 仅 prompt `RELAY_SESSION_ID=`（新能力）。
- 锁 FREE 场景：prespawn 拿到已知 id ⇒ 不再 `missing_session`；仍不可行时必须出现 `SPAWN_HINT` 且 exit 6。
- 零回归：既有 session_id / thread_id 正则、`SPAWN_OUTPUT` 尾 20 行、退出码 2/3/4/0、锁 permit nonce 逐字不变。
- 门禁：relay-capture `.ps1` / `.cjs`（只增后数字须 ≥42 / ≥40）· ps-decode（34 + 新条目 = 35/0）·
  fixture-guard 52/0 · run-gui-suites 162/0 · regress-diff 185/0 · typecheck / build RC0 · MCP 27 · 8898/9223 监听 0。
- **不得真起第二条链、不得占真锁**；9223 全程不碰；8898 在位夹具不得无主静默 kill。
- 不跑全量 L1 ⇒ 基线沿用 3202/0/4。

### 环 4 · 收尾交接

- 收官总账 `docs/relay/stage-4-inventory.md`；复制归档 C28 四份同名产物为 `stage-{1,2,3,4}-c28-inventory.md`（复制不删原件 + sha256 核对）。
- 台账两笔 patch：先 `append_stage`，再 `stage_done` + `bump_current_stage` + 终态 `done` + `next_session_id=""`；释放锁。
- **交人工**：git commit + push（**禁 `git add -A`**）；活台账 move 腾位；README 目录行 + `## 5.179` + §8「当前状态（… · C29）」；`task.md` 第一百七十四阶段。

---

## 红线（本链专用）

- 写集：`docs/relay/*.ps1`（限 session id 优先级 / prespawn 传参）+ `tools/ps-decode-selftest.cjs`（仅 ⑨ 组常量与白名单）+
  `tools/relay-capture-encoding-selftest.*`（只增）+ `docs/PS-ENCODING-SOP.md`（append-only）+ `docs/relay/stage-*-inventory.md` + 台账 patch。
  **产品码零改动**；MCP 恒 27；零新增依赖。
- **只增不松**：除 ⑨ 组基线常量外，既有断言一条不放宽、一条不删；`tools/lib/ps-decode.cjs` 语义一字不改。
- **改 `.ps1` 纪律**：字节级插入 · CRLF 计数=0 · 源码注释 ASCII · 改前留 `C:\Temp` 可回滚副本。
- **驱动自举风险**：`relay-spawn.ps1` 是起链驱动本身 ⇒ 改坏则下一环起不来 ⇒ 环 2 留副本、环 3 必须干跑。
- **锁纪律**：环 3 干跑用假工作区/脚本副本，**不占真锁**；不改 acquire/release/adopt/renew 语义与锁文件格式。
- **判据纪律**：方向 A（PS→Node，U+FFFD）与方向 D（CLI→PS，mojibake）分别判定；D 轴唯一判据 = 能否还原原中文。
- **历史产物**：只写处置策略，不修、不声称修复历史 `relay-spawn-output/*.txt`。
- 禁 `git add -A`；链环不做 git 写；**9223 全程不碰**；禁止无主静默 kill 进程。
- 台账只经 `docs/relay/relay-ledger.ps1` 闸门（`-Patch` / `-ExpectSha256`）；`status=running` 只属于人。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 ⇒ `blocked` 停下等人。
- **额度纪律**：环不得因 quota-guard 提醒自停；仅真 429 / 卡死算停链条件。
- `C:\Temp\c29-*` 与既有 `C:/Temp/c27-*` / `c28-*` 证据一律不删；5 个链前遗留 untracked 不提交也不删。

## 起链（激活会话执行，B33 裁决后）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 -Target "<上面确认后目标句，逐字>" -MaxStages 4 -PlanDoc docs/plan-relay-next26.md -Runtime cc-haha -StageTitles "1. 取证与口径裁定（零改动：坑 A/B 复现 + prespawn 参数面 + 潜在点复核）; 2. 实施（驱动自愈 + ⑨ 组登记 + 只增断言 + SOP 追加）; 3. 实测对拍（假工作区三场景 + 锁 FREE 自愈 + 门禁全绿）; 4. 收尾交接"
```

⚠ 不钉 `-Model`；`-PlanDoc` 传**仓库相对路径**；起链后按 `docs/relay/ACTIVATION-PROMPT.txt` STEP 2 用
`relay-spawn.ps1 -Runtime cc-haha -PromptFile docs/relay/next-relay-prompt.txt -WorkspaceDir <repo root> -Execute -AdoptLock`。

## 铁律提醒（沿用 C21–C28）

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；不得自行加长 `max_stages`。
- 每环 prompt 的 hand-off 段逐环重写；末环按 C28 配方改为「两笔台账 patch + 放锁 + 停止」，不得造第 5 环。
- 判「某环做完了」须三证核对（台账该环 `done` + `c29-stageN-done.json` + 产物无占位残留标记）；被杀环 session id 永久不可复用。
- 台账写序：`append_stage` 一笔 → `stage_done`（+`bump_current_stage`/`next_session_id`）一笔；末环 `set_status=done` 与 `stage_done` 同笔。