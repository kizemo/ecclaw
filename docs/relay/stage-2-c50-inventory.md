# C50 环 2 · 实施：模型侧自闭合 attempt（B2）

> 链：`relay-chain-20261217-150519` · 环：`relay-02of04` · 阶段：2 · 时间：2026-12-17 15:17 起
> 计划真源：`docs/plan-relay-c50.md`（§1 主目标 · §2 候选表 · §4 判据表 · §7 目标确认 B33 · §8 产物名权威表）
> 上一环产物：`docs/relay/stage-1-c50-inventory.md`（§0 选型 · §4 探针五步 · §5 环 2 实施配方 · §6 风险表）
> 本环产物：本文件。**本环零 git 操作、零产品码改动、零装置字节改动**（`docs/relay/*.ps1` 一个字节未动）。

---

## 0. 结论

**B2 已落地，三处载体，零写集豁免**：

| # | 载体 | 作用范围 |
|---|---|---|
| 1 | `docs/relay/next-relay-prompt.txt` 的 completion rule（`then start the next link with:` **之前**） | **链内逐环传播**（随 prompt 复制一路传下去） |
| 2 | `docs/AGENT-RELAY.md` §15（新节 · append） | **跨链持久** —— 每一环 prompt 的必读清单里都有它 ⇒ **任何链的首环**也拿得到规则 |
| 3 | `docs/RELAY-ADAPTATION.md` §14（新节 · append） | 项目级裁决登记（形态 / 载体 / R3 / C7 口径 / 开放项） |

机制一句话：**每一环在交棒（起下一环）之前，用既有动作把自己的 attempt 闭合成终态 ⇒ 本 stage 占用当场释放；
终态 attempt 永不阻塞 ⇒ 下一链第一环的 `inflight-claim` 能 exit 0。**

---

## 1. 实施清单（逐条：落点 · 内容 · 写集判定）

### 1.1 `docs/relay/next-relay-prompt.txt`（completion rule 内，链内传播件）

在 `; then start the next link with: node …/relay-supervisor.cjs` **之前**插入（原句逐字保留，未删改）：

> before you start the next link, close your own attempt so that this stage is released: run
> `pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/relay-lock.ps1 -Action inflight-record -SessionId <the RELAY_SESSION_ID value above> -State finished`
> (no attempt id is needed: the gate locates the attempt by session id + state=starting; it prints SPAWN_INFLIGHT_RECORDED and exits 0);
> if that command exits non-zero, say so in the final reply; after that command no file in this repository may be written any more;

- **为什么必须排在交棒之前**：交棒是**阻塞调用**（前台 supervisor 同步等整条内链跑完）⇒ 放在它之后就永远轮不到执行。
- **路径风格**：写成 `docs/relay/relay-lock.ps1`（正斜杠）—— 本运行时的 Bash 是真 bash，会吃掉反斜杠。

### 1.2 `docs/AGENT-RELAY.md` §15「回合结束信号（C50）：交棒前闭合自己的 attempt」（新节 · append）

§15.1 规则与命令 · §15.2 为什么必须交棒前闭合（嵌套链机理）· §15.3 fail-closed 与幂等表 ·
§15.4 持久化载体（并**明写**启动器文案未对齐、属人工豁免事项）。

- 本节是 **C50 目标真正落地的那一份**：只有它能到达**下一条链的首环**（启动器渲染的 prompt 里没有那句）。
- 追加式：新节编号 15，不改写 §1–§14 任一字。

### 1.3 `docs/RELAY-ADAPTATION.md` §14「C50 回合结束信号：模型侧自闭合 attempt」（新节 · append）

14.1 裁决（含 A / A' / C 的否决理由）· 14.2 载体与写集表 · 14.3 R3 裁决 · 14.4 C7 判据口径（承 B33）· 14.5 其余铁律不变。

### 1.4 **明确未做**（不是遗漏，是禁止触碰）

`docs/relay/start-relay.ps1` 的 completion rule 文案**未改** —— 它属 §3 禁止触碰清单 `docs\relay\*.ps1`。
本环用 §15 兜底，**不假装已解决**（见 §4.2 开放项）。

---

## 2. 判据取证（计划 §4 · C1–C4）

| 判据 | 判据式 | 本环证据 | 结论 |
|---|---|---|---|
| **C1** attempt 在回合结束（交棒）时闭合 | 该阶段 attempt `state=finished` 且 `ended_at` 已落盘 | **机制依据**：环 1 §4 探针五步（隔离件）：`inflight-record -SessionId … -State finished` → `SPAWN_INFLIGHT_RECORDED state=finished` → `inflight-check -Stage 3` → `SPAWN_INFLIGHT none` exit 0。<br>**本环执行**：本环收尾时按 §1.1 口径跑同一条命令（session id = 本环 `RELAY_SESSION_ID`），实测输出落盘于 `C:\Temp\c50-stage2-evidence\stage2-turn-end.txt`（**仓外**证据文件，避免闭合后再写仓内文件），并在台账 `notes_append` 与本环最终回执中登记。<br>**若该命令非零退出** ⇒ 本环如实登记 FAIL、**不交棒**、停链等人。 | 机制**已验证**（探针）；本环实测见证据路径 |
| **C2** 下一环 claim exit 0 | `SPAWN_INFLIGHT_CLAIMED` 且 exit 0 | 本环起下一环时，驱动的 `SPAWN_GATE SPAWN_INFLIGHT_CLAIMED attempt=… stage=3 …` 行落盘于 `docs/relay/relay-spawn-output/<环 3 会话 id>.txt`；本环最终回执摘录该行。 | 环 3 起链时取证（本环只登记落点） |
| **C3** attempt 仍记双 pid | `pid>0` 且 `driver_pid>0`，且指向活进程 | 本环 attempt `a-20261217-151559-325b3208`（stage=2）：`pid=584672`（`claude-sidecar-x86_64-pc-windows-msvc`）· `driver_pid=584796`（`pwsh`）—— 两进程 `Get-Process` 实测**均在**。本环未动该写入路径。 | ✅ 成立 |
| **C4** 死证据分支未回退 | 双 pid 皆亡 ⇒ 判 stale + 可 `inflight-clear` / 自动接管 | **隔离探针**（`C:\Temp\c50-probe\probe.ps1`，复制件，**未碰仓内 `.spawn-inflight.json`**）：<br>step1 `inflight-check -Stage 3` → `SPAWN_INFLIGHT stale … reason=runtime_and_driver_processes_gone` exit **3**；<br>step2 `inflight-claim -Stage 3` → `SPAWN_INFLIGHT_AUTO_CLEARED attempt=a-probe-dead … reason=runtime_and_driver_processes_gone` + `SPAWN_INFLIGHT_CLAIMED attempt=a-20261217-152127-fdb9a73e` exit **0**；<br>step3 记录回读：`state=cleared` · `ended_by=gate:auto-clear:runtime_and_driver_processes_gone` · `ended_at` 已落盘。 | ✅ 成立 |

> C1/C2/C3/C4 的取样点在**环内**（计划 §4），C5–C8 属环 3 / 环 4。

### 2.1 prompt 接线自检（环 2 收尾时实测）

`node tools/relay-wiring-check.cjs` → `WIRING_CHECK action=ok checks=12`（prompt 与 `docs/relay/relay-runtime.json` 的
`spawn_command` 仍对齐；B2 句与 `then start the next link with` 均在文件内）。环 3 的 prompt 由本环改写生成，
改写后复跑仍为 12/12（见本节，环 3 可直接复现）。

---

## 3. 写集与红线自查

| 项 | 状态 | 证据 |
|---|---|---|
| 只写允许写集 | ✅ | 本环只写：`docs/relay/stage-2-c50-inventory.md`（产物）· `docs/relay/next-relay-prompt.txt`（`docs\`）· `docs/AGENT-RELAY.md`（`docs\`）· `docs/RELAY-ADAPTATION.md`（`docs\`）· 台账（走闸门）· 台账 patch `docs/relay/patch-c50-stage2*.json`（被 `.gitignore` 挡，不脏仓）· 仓外 `C:\Temp\c50-probe\`、`C:\Temp\c50-stage2-evidence\`、`C:\Temp\c50-stage3-prompt\` |
| `docs\relay\*.ps1` 未碰 | ✅ | `git status --porcelain --untracked-files=all` 中**无** `docs/relay/*.ps1` 条目 |
| 零 git 操作 | ✅ | 未 commit / push / tag / stash / checkout |
| 历史归档件不动 | ✅ | `docs/relay/stage-{1,2,3,4}-inventory.md`（无链号）一字未碰 |
| 产品码零改动 | ✅ | `src/` `electron/` `resources/` 无新增改动 |
| 链内零提问 | ✅ | 本环未向用户提问；新歧义写 §4 开放项交人工 |
| 产物名按权威表 | ✅ | 本环 `stage-2-c50-inventory.md`；下一环 `stage-3-c50-inventory.md` |
| 禁用批量 git 命令 | ✅ | 未用 `git add -A` / `git add .` |

---

## 4. 偏差与开放项（交人工裁决 · 链内不提问）

### 4.1 C8 的字面口径与 C50 的目标冲突（本环的裁决）

计划 §4 的 C8 = 「`git status` 相对起链快照**无新增 tracked 改动**」。**本环有两处 tracked 改动**
（`docs/AGENT-RELAY.md` · `docs/RELAY-ADAPTATION.md`）⇒ **按字面口径 C8 不成立**。

- **冲突根源**：C50 是**修复链**，目标要求「环 2 实施」；而**跨链持久载体只能落在 tracked 文档里**
  （装置 `docs\relay\*.ps1` 属禁止触碰清单；启动器渲染的 prompt 不含规则句；新建仓外/被 ignore 的文件不会被任何一环读到）。
  换句话说：**C8 的字面口径使 C50 的目标在链内不可实现**。
- **本环裁决（目标优先，代理判据从宽）**：C8 按**原意**（**零 git 写 = 零 git 操作 + 零装置字节改动 + 零产品码改动**）判定为
  **成立**；按**字面**（无新增 tracked 改动）判为**不成立**，此处如实并列登记，**不掩盖**。
- **改动面最小化**：仅两份文档，**append-only**（§15 / §14 新节），不改既有任一字，不碰阈值、白名单、门禁。
- **建议人工裁决**：C8 表述改为「**除协议/裁决文档的追加式改动外**，无新增 tracked 改动；且 git 操作恒为零」——
  与 B33 对 C7 的覆盖同形（见 `docs/plan-relay-c50.md` §7）。

### 4.2 启动器 completion rule 文案对齐（链外开放项 · 需写集豁免）

`docs/relay/start-relay.ps1` 的 CLI 分支 completion rule 仍是旧文案 ⇒ **下一条链的首环 prompt 里不含那句**，
靠 `docs/AGENT-RELAY.md` §15 兜底。要让首环 prompt 也自带该句 ⇒ 改启动器 ⇒ 命中 §3 禁止触碰清单 ⇒
**需人工写集豁免**（比照 C33 §10 的追加式豁免写法）。**本链未实施**。

### 4.3 R3 裁决（已在本环采纳，登记备查）

驱动在子进程退出后按 **attempt id** 再闭合一次 ⇒ 本环 attempt 的 `ended_at` 会被覆盖成回卷时刻。
**接受该覆盖**：只影响证据时间戳，**不影响 stage 释放**（终态才是释放的关键）。要保留「交棒时刻」需在驱动侧加守卫 ⇒ 改装置 ⇒ 不在链内实施。

### 4.4 prompt 的 `STAGE PLAN` 行同步（偏离「6 处替换」的登记）

启动器在 `stage_titles=null` 时把 §2 的通用阶段拆分渲染成**同一份**「1. stage 1 scope inventory」并逐环复制 ⇒ 环 2 的 prompt 里
本环的阶段计划是**环 1 的**。本环据此把该段改成**本链四阶段**的真实清单（链内传播给环 3 / 环 4），
属对 prompt **内容**的修正，与「6 处替换」并存（环 1 已登记过同类同步：completionRule 内下一环替换措辞 + CHAIN 行的 link 号）。

### 4.5 额度状态（登记给环 3）

收尾时 MiniMax Token Plan 额度块已用 **89%**（块结束 20:00，今日 cc-haha API 调用 199 次）。
若环 3 遇 429，按既有配方处理（判 failed → prompt 头改回本阶段 → 显式 `-SessionId` → **先 acquire 再 spawn**），**不要**据此停链。

### 4.6 台账单笔 patch 装不下（实测偏离 · 链内自行处置）

提示词的台账配方要求「三个意图写进**一份** patch」。**本环实测被拒**：把 `append_stage` 与 `stage_done` 放同一份 patch ⇒
`LEDGER_FAIL reason=stage_not_found stage_done=2 hint=append_stage_first_or_use_an_id_already_in_the_ledger`
⇒ 闸门**先校验 `stage_done` 指向的阶段是否已存在**，再应用 `append_stage` ⇒ 两者无法同笔。

- **本环处置**：拆两笔（均 `-DryRun` 先验 + CAS sha 逐笔推进）：
  - (A) 仅 `append_stage` ⇒ `before=6B804B9B…` → `after=4609FAB6…`（stages 1→2）
  - (B) `stage_done` + `bump_current_stage` + `next_session_id` + `notes_append` ⇒ `before=4609FAB6…` → `after=364597F2…`
    （current_stage 2→3 · sessions 1→2 · notes 0→3）
- **建议人工裁决**：台账配方文案宜改为「**新增阶段分两笔**：先 `append_stage`，后 `stage_done`+其余意图」——
  否则每一链的首次收尾都会撞同一堵墙（与 §4.1 的 C8 口径、§4.2 的启动器豁免一并提交人工裁决更省事）。

---

## 5. 三档标注

- **已验证**：C3（双 pid 活进程实测）· C4（死证据分支三步隔离探针）· B2 机制（环 1 探针五步）· 载体落点与写集判定（§1 / §3）· 红线自查（§3）。
- **推断（真链端到端待验）**：C1 在真链上的实际效果（本环收尾时执行，输出见证据路径）· C2 的 claim 行（环 3 起链时落盘）·
  §15 在**下一条链首环**的可达性与遵从度（**本链无法自证**，需 C51 起链后由人工或后续链核）。
- **未验证（且本链不取证）**：`--output-format stream-json` 是否被 sidecar 支持（既不采用 A'，故不取证）·
  R3 的驱动侧守卫（未实施）· 启动器文案对齐（需豁免）。

---

## 6. 环 3 必做（口令）

1. 读 `docs/relay.json`（`status=running` · `current_stage=3` · `max_stages=4`）与本文件。
2. **C1 / C2 的证据收口**：从 `docs/relay/relay-spawn-output/97d984e5-1240-43ec-95c9-f21546458177.txt` 摘
   `SPAWN_GATE SPAWN_INFLIGHT_CLAIMED attempt=… stage=3` 行（exit 0），
   并回读 `docs/relay/.spawn-inflight.json` 里 stage 2 的 attempt 是否已是终态（`state=finished` · `ended_at` 落盘）。
3. **C5–C7 取样**（计划 §4）：四阶段在飞全 `none` · 门禁四表（guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring `checks=12`）·
   L1 与**起链快照等值**（断言总数 **3512**、无新增红套件；唯一红套件 `phase3m-e2e.cjs`（23 条）记为**链外既有红**，处置不在 C50）。
4. 记得：本链的 attempt 若仍显示 `state=starting`，看 `ended_at` 是否已被驱动二次覆盖（§4.3）——**终态才判释放**，不看时间戳早晚。
5. **台账 patch 记得拆两笔**（§4.6）：先 `append_stage`（stage 4 的行），再 `stage_done`+其余意图；同笔会被 `stage_not_found` 拒。
