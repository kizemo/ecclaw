# 计划（待起链 · C40）· 宿主写操作 click 类三终态与事件落盘闭环取证（本地受控页，不碰真实站点）

> 本文件 = B33 目标确认 + 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写。
> 运行时 = `cc-haha`；`MaxStages = 4`。链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。

## 目标确认（B33）

> **本节由激活会话按 B33 追加**（时间戳 + 裁决原文 + 确认后目标句）。本文件写出时**尚未确认**。
> 下列「推荐目标」与「备选」是**代裁决候选**，不是用户逐字选定。

- **推荐目标（代裁决候选 A）**：宿主写操作 **click 类**三终态（requested / rejected / failed / timeout）与事件落盘闭环取证。
  - 理由：ecclaw 宿主写操作面已有 `scroll` 的三终态实证（phase3s / phase3q，真站淘宝），而 `click`
    在 `electron/main/host-bridge.ts` 有执行器分支（`case 'click'`），但**是否已暴露为 MCP 工具、是否被护栏覆盖、
    是否产出事件、是否有断言覆盖，均未系统核过**；真站 click 有下单风险（铁律 3 禁跑真站套件），
    ⇒ 改用 **C:/Temp 下的本地受控静态页**做四终态实测，零新增依赖、不碰真实站点。
  - 价值：宿主 27 工具的核心写操作缺口，且判据可机检验。
- **备选 B**：浏览器**密码管理器面板**（达笔 `browser-passwords-*` 仍未对齐）—— 零新增依赖，
  但涉及凭据存储，落盘形态需用户裁决，**属敏感面，本轮不默认起**。
- **备选 C**：**内置站点图标库**（达笔随包 50+ 站点 logo）—— 零新增依赖、成本最低，
  但与 ecclaw 现有 favicon 运行时取图收益重叠，**价值偏低**。
- **已排除（撞铁律）**：HEIC（`libheif-js`）· PSD/XMind 预览（`psd-wasm` / 新依赖）· 文件库 FTS5 全文检索
  （SQLite）—— **AGENTS.md 铁律 1「无新增依赖」**；画布宿主 / PDF 位图预览 —— 已落地；
  团队 / 账号 / 计费 / 遥测 —— README §8 载明**刻意不做**。
- **非目标（本链不做）**：真实站点 click 写操作闭环（下单风险，留人工）· 全量 L1 · 连接器平台 2.0（撞 MCP 恒 27）。
- **候选清单必然过期**（AGENTS.md「八步法」：已 19 次命中）⇒ **环 1 必须先探针复核**，复核不成立即 `blocked`。

- **确认后目标句（`-Target` 用这一句，逐字，单行，不换行；示例为候选 A）**：
  > C40 = 宿主写操作 click 类三终态与事件落盘闭环取证（本地受控页，不碰真实站点）：① 环 1 零产品码取证，逐面复核宿主 MCP 工具面（恒 27）中 click 是否已暴露及其参数形状、electron/main/write-guard.ts 的护栏是否对 click 生效（白名单 match×ops×ttl 的 ops 是否含 click）、electron/main/host-events.ts 是否对 click 产出 requested/executed/rejected/failed/timeout 事件并落盘、tools/suites 内既有 scroll 三终态族与 click 覆盖情况，并在 C:/Temp 下起一个自带的本地受控静态页（非淘宝、非真实站点）实测复现 click 的四终态（用户拒 → rejected、执行器抛错 → failed、超时不答复 → timeout 并 fail-closed、正常放行 → executed），逐条登记缺口、裁定最小可行边界、确切写集与可机检验收判据，产出 docs/relay/stage-1-inventory.md；若实测证明 click 已完整覆盖则写 blocked 停链并如实记录，不得为凑绿伪造缺口或放宽判定；② 环 2 实施，仅补齐环 1 证实的最小缺口（主进程 write-guard / host-bridge / host-events 三者之一或数个），零新增依赖、MCP 工具数恒 27、不改既有工具名与签名、不碰真实站点写操作；若环 1 证伪缺口则写 blocked 停链并如实记录；③ 环 3 断言与回归，向环 1 定名的既有宿主写操作族套件只增断言（四终态各一条 + 事件落盘各一条 + 白名单与超时口径），不放宽、不删改既有断言，受控页夹具只落 C:/Temp 不进仓库；④ 环 4 门禁全绿与收尾交接（capture .ps1 至少 215/0、.cjs 至少 231/0、fixture-guard 52/0、GUI 自测至少 162/0、regress-diff 185/0、chain-guard 46/46、wiring-check 12、pnpm typecheck 与 build RC0、MCP 27、9223 listeners 0；台账两笔 patch + 放锁 + 交人工 commit/push/活台账 move + README 第 5.189 节与第 8 节与目录行 183 改 184 + task.md 第一百八十四阶段；不跑全量 L1）；⑤ 贯穿全链硬约束：不改 docs/relay 下 ps1、AGENTS.md、CLAUDE.md、docs/relay/relay-runtime.json、画布与 MCP 工具面与 preload，零新增依赖，禁 git add -A 与 git add .，链环不做 git 写，5 个链前遗留 untracked 不提交也不删，9223 全程不碰，不跑真站套件 phase3s 与 phase3q。

### B33 裁决记录（激活会话追加 · 2026-12-08 10:56 +08:00）

- **起链指令**：用户在本项目会话内明确指令「本轮 = 起 C40 链」（承接 `handoff-ecclaw-c40-next-2026-12-08.md`，
  点名本计划文、`-MaxStages 4`、`-Runtime cc-haha`）。
- **确认轮（恰一轮，B33）**：2026-12-08 10:5x 合并提问「C40 目标 = 候选 A / B / C ？」——
  **超时自动选中「候选 A（推荐）」；超时自动选中 ≠ 用户裁决，未把超时当作用户作答**。
- **代裁决依据**：用户常驻授权（2026-12-04「需要我裁决的事情，你来替我决策，继续推进」；
  2026-12-05「需要我拍板的，根据你的推荐执行。立刻执行」）。授权范围 = 目标选择这类可逆裁决；
  git commit / push / 台账 move 仍在授权外，留人工验收点。
- **代裁决内容**：确认目标 = **候选 A**——「确认后目标句」一节上方逐字单行句，原样作启动器 `-Target`；
  四环设计与红线照 §2 / §3 原文，**一字未改**。
- **候选 B（密码管理器 · 敏感面）**：未经用户亲答不起；**候选 C（图标库）**：价值偏低不取。

## 1. 基线（C39 收官实测，供本链起点核对）

| 项 | 基线 |
|---|---|
| 仓库 / 分支 / HEAD | `F:\soft\00selfmade\ecclaw` · `main` · `debe55d`（origin/main 同点） |
| 活台账 | `docs/relay.json` 不存在（C39 已 move）⇒ 可 bootstrap |
| 工作树 | 仅 5 个链前遗留 untracked（不提交也不删） |
| `relay-capture-encoding-selftest.ps1` | 215 / 0 |
| `relay-capture-encoding-selftest.cjs` | 231 / 0 |
| `fixture-guard --selftest` | 52 / 0 |
| `run-gui-suites-selftest` | 162 / 0 |
| `regress-diff-selftest` | 185 / 0 |
| `relay-chain-guard --selftest` | 46 / 46 |
| `relay-wiring-check` | `action=ok checks=12` |
| `pnpm typecheck` / `pnpm build` | RC 0 / RC 0 |
| MCP 工具数 / 9223 listeners | 27 / 0 |
| 全量 L1 | 未跑；基线沿用 C23 = 3202 PASS / 0 FAIL / 4 SKIP |

## 2. 四环设计

### 环 1 · 取证裁定（零产品码 / 零工具码改动）

1. **工具面盘点**：列出宿主 MCP 工具的真实清单（工具数恒 27），确认 `click` **是否在其中**、参数形状、
   与 `scroll` 的差异。**注意**：`electron/main/host-bridge.ts` 有 `case 'click'` 只说明执行器分支存在，
   **不等于** MCP 工具面已暴露 —— 这一条必须实测核。
2. **护栏面盘点**：`electron/main/write-guard.ts` 是否对 `click` 生效（白名单 `match × ops × ttl` 的 `ops` 是否含 `click`）。
3. **事件面盘点**：`electron/main/host-events.ts` 是否对 `click` 产出 requested / executed / rejected / failed / timeout 事件并落盘。
4. **既有覆盖盘点**：`tools/suites/` 内 scroll 三终态族（phase3s / phase3q 等）与任何 click 相关覆盖，
   定出「只增断言」的插入点，**不新建重叠套件**。
5. **受控页实测**：在 `C:/Temp/` 起一个自带的静态页（可点击按钮 + 计数），用它跑 click 的四终态：
   用户拒 → `rejected`；执行器抛错 → `failed`；超时不答复 → `timeout` 且 fail-closed；正常放行 → `executed`。
   **实测前不改任何产品码**；夹具只落 `C:/Temp`，不进仓库。
6. **裁定**：最小可行边界、确切写集、可机检验收判据、非目标；产出 `docs/relay/stage-1-inventory.md`
   （同名文件已存在 ⇒ 先复制归档为 `stage-1-c39-inventory.md`，**复制不删原件**）。
7. 若实测证明 **click 已完整覆盖**（工具面 + 护栏 + 事件 + 断言四样都齐）⇒ 写 `blocked` 停链，如实记录，不为凑绿继续。

### 环 2 · 实施（仅补环 1 证实的最小缺口）

- **只改**环 1 裁定列出的文件（如 `electron/main/write-guard.ts` / `host-bridge.ts` / `host-events.ts` 之一或数个）。
- **不改**：MCP 工具名与签名（工具数恒 27）· `electron/preload/**` · 画布 · `electron-builder.yml` ·
  `docs/relay/*.ps1` · `package.json` 依赖字段。
- **验收**：受控页四终态各得预期终态与事件；既有行为零回归；`pnpm typecheck` RC0。

### 环 3 · 断言与回归

- 向环 1 定名的既有套件**只增断言**：四终态各一条 + 事件落盘各一条 + 白名单 / 超时口径；
  夹具只落 `C:/Temp/`，**不进仓库**；不放宽、不删改既有断言；门禁阈值不动。

### 环 4 · 门禁全绿与收尾交接

- **门禁**：上表全部项（`ps-decode` 只按实测如实标注，不改阈值）。
- **断言族**：受影响套件（环 1 定名的宿主写操作族）+ 既有自测；不新建重叠套件。
- **台账两笔 patch**：先 `append_stage`，再 `stage_done` + `bump_current_stage` + 终态 `done` + `next_session_id=""`；释放锁。
- **交人工**：逐文件 `git add` + commit + push（禁 `git add -A` / `git add .`）；活台账 move 腾位；
  README 目录行 183→184 + 新 `## 5.189` + §8「当前状态（2026-12-08 · C40）」；`task.md` 第一百八十四阶段。
- 末环 hand-off 段必须重写为「两笔台账 patch + 放锁 + 停止」，不得起第 5 环。

## 3. 红线（本链专用）

- **新增**：`docs/relay/stage-{1,2,3,4}-inventory.md`（含 C39 归档副本）·
  `docs/relay/c40-stage{1,2,3,4}-{append,done}.json` · `docs/relay/next-relay-prompt.txt` · 本计划文件。
- **改**：`electron/main/<环 1 定名的宿主写操作文件>` · `tools/suites/<环 1 定名的既有套件>`（**只增断言**）·
  `README.md` / `task.md`（**仅环 4**）。
- **不改**：`docs/relay/*.ps1` 一个字节 · `docs/relay/relay-runtime.json` · `AGENTS.md` · `CLAUDE.md` ·
  `docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md` · `electron/main/canvas/**` · `electron/preload/**` ·
  宿主 MCP 工具面（工具数恒 27）· `package.json` 依赖字段 ⇒ **本链无写集豁免**。
- **只读**：`C:/Temp/ecclaw-verify/`、达笔安装目录与解包树；临时产物只落 `C:/Temp/`，不写工作树。
- **诚实口径**：探针先行；实测与假设冲突以实测为准；拿不到证据一律 `blocked`，**不得伪造样本或放宽阈值**。
- 禁 `git add -A` / `git add .`；链环不做 git 写；**9223 全程不碰**；5 个链前 untracked 不提交也不删。
- **不跑真站套件 `phase3s` / `phase3q`**（铁律 3：会操作真实淘宝 / 生意参谋登录态）——真实站点 click 留人工。
- 台账只经 `docs/relay/relay-ledger.ps1` 闸门；`status=running` 只属于人。
- 人工验收点：git commit / push / tag / 发布 / 删数据 / 付费 / 改门禁阈值 / 写集冲突 ⇒ `blocked` 停下等人。
- **额度裁决（四行，逐字随 hand-off 传递）**：
  - You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
  - Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
  - If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
  - This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

## 4. 起链（激活会话执行）

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 `
  -Target "<§目标确认 的确认后目标句，逐字单行>" -MaxStages 4 `
  -PlanDoc docs/plan-relay-next36.md -Runtime cc-haha `
  -StageTitles "1. 取证裁定（click 工具面/护栏面/事件面/既有覆盖盘点 + 本地受控页四终态实测）; 2. 实施（仅补环1证实的最小缺口）; 3. 断言与回归（既有宿主写操作族套件只增断言 + C:/Temp 受控页夹具）; 4. 门禁全绿与收尾交接（台账两笔 patch + 放锁 + 交人工 commit/push/move + README 5.189 + task.md 第一百八十四阶段）"
```

退出码 0 后，按 `docs/relay/next-relay-prompt.txt` 的 `completionRule` 用 **detached `Start-Process`** 起
`tools/relay-supervisor.cjs`（不是裸驱动）；有界等待 ≤90s 核对锁 holder = 本环 session id，随后
`relay-lock.ps1 -Action adopt -SessionId <id>` 转交锁。起环失败 ⇒ 不重试，`release` 后如实汇报。

## 5. 铁律提醒

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；不得自行加长 `max_stages`。
- 末环按 C28/C29 配方「两笔台账 patch + 放锁 + 停止」。
- 判「某环做完了」三证核对（台账 `done` + `c40-stageN-done.json` + 产物无占位残留）。
- **探针先行**：环 1 未给出实测证据前不得改产品码。
