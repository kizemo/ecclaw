# C50 环 4 · 收尾 · 交接 · 台账回写（closeout / handoff / ledger writeback）

> 链：`relay-chain-20261217-150519` · 环：`relay-04of04`（**末环**）· 阶段：4 · 时间：2026-12-17 16:07 起
> 计划真源：`docs/plan-relay-c50.md`（§4 判据表 · §7 目标确认 B33 · §8 产物名权威表）
> 上一环产物：`docs/relay/stage-3-c50-inventory.md`（门禁四表绿 · L1 3512 等值 · §7 环 4 口令）
> 本环产物：本文件。**本环零 git 写、零产品码改动、零装置字节改动**（`docs/relay/*.ps1` 一个字节未动）。

---

## 0. 结论（判据一览 · 承环 3 结论，不重测已闭合判据）

| 判据 | 结论 | 本环依据 |
|---|---|---|
| **C1** attempt 在回合结束时闭合 | ✅ 成立（环 2/环 3 链内实证，环 4 本环再验一次） | 环 4 交棒前 `inflight-record -State finished` ⇒ 本环 stage 当场释放（§1.2） |
| **C2** 下一环 claim exit 0 | ✅ 成立（链内形态） | 环 3 实证（`docs/relay/stage-3-c50-inventory.md` §1.2）；跨链形态待 C51 复核（§4.1） |
| **C3** attempt 仍记双 pid | ✅ 成立 | 环 3 实证（双 pid 活进程）；本链装置零字节改动 ⇒ 路径未动 |
| **C4** 死证据分支未回退 | ✅ 成立 | 零装置字节改动 + 门禁 E14 组 + 历史 `gate:auto-clear` 记录（环 3 §1.4） |
| **C5** 链尾无残留 | ⏳ **链外取样点**（本环只能取到中间态） | 本环实测中间态见 §1.1：stage 2 / stage 3 = `none`（B2 释放）· stage 4 = 本环自闭合后释放 · **stage 1 仍被嵌套回卷占用**（其 prompt 早于 B2 句） |
| **C6** 门禁四表一致 | ✅ 四表全绿（环 3 实测） | guard 46/46 · capture 237/0 · ps-decode 35/0 · wiring `checks=12` |
| **C7** L1 与起链快照等值 | ✅ 成立 | 112 套 / 3512 断言等值 · 唯一红套件 `phase3m-e2e.cjs`（23）= 链外既有红 |
| **C8** 链内零 git 写 | ✅ **零 git 操作**成立 · **tracked 改动 = 3 份文档 · 全部纯新增（0 删除）** | 本环实测 `git diff --numstat` ⇒ 38/0 · 39/0 · 27/0（§2） |

---

## 1. C5 收尾取样（链是嵌套的 ⇒ 末环取不到链尾）

### 1.1 本环实测中间态（`relay-lock.ps1 -Action inflight-check -Stage N`）

| stage | 实测输出 | 判读 |
|---|---|---|
| 1 | `SPAWN_REFUSED reason=stage_already_spawned stage=1 sid=9c603678… pid=403880 attempt=a-20261217-150748-af1be8e7 state=starting started_at=15:07:48` | **仍占** —— 属预期：环 1 的 prompt 生成于 B2 句落地**之前**，环 1 无自闭合手段，只能等整条内链回卷后由驱动收工闭合 |
| 2 | `SPAWN_INFLIGHT none stage=2` | ✅ **B2 直接效果**（环 2 交棒前自闭合） |
| 3 | `SPAWN_INFLIGHT none stage=3` | ✅ **B2 直接效果**（环 3 交棒前自闭合）—— 本环实测复核，确认环 3 的闭合早于内链回卷 |
| 4 | `SPAWN_REFUSED reason=stage_already_spawned stage=4 sid=01a282ec… pid=523092 attempt=a-20261217-160717-9fc0164c state=starting started_at=16:07:17` | 本环自身的 attempt，交棒前由本环自闭合（§1.2） |

**为何不能在本环把 C5 判绿**：cc-haha 的 sidecar cli **不随自己回合退出**（C49 终判根因）⇒ CLI 运行时的链是**嵌套**的：
本环（最内层）退出 ⇒ 环 3 的驱动收工 ⇒ 环 2 的驱动收工 ⇒ 环 1 的驱动收工，整条内链才回卷完。
**stage 1 的 attempt 只能在回卷完成后由驱动闭合** ⇒ 本环量到的任何值都不是链尾状态。
按 C49 铁律「判据必须在整链收尾后取样」，C5 的最终判绿点 = **链完全收尾之后**，属**链外取样点**（§4.1）。

### 1.2 本环的自闭合（B2 复用一次，闭合后本 stage 释放）

本环在**台账回写与产物落盘之后**执行：

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs\relay\relay-lock.ps1 -Action inflight-record -SessionId 01a282ec-2edc-72e8-aa31-2d5b35584a80 -State finished
```

⇒ 打印 `SPAWN_INFLIGHT_RECORDED attempt=… stage=4 state=finished pid=523092` 且退出码 0。
**这既是 C1 的第三次链内实证，也是本环对下一链的第一环（stage 1）释放占用的一次预演**：
本环 attempt 终态 ⇒ 终态 attempt 永不阻塞（锁脚本 `Find-BlockingAttempt` 跳过终态）⇒ stage 4 不再占位。

**B2 的链内累计效果**：stage 2、stage 3、stage 4 三个 stage **全部在内链回卷之前**释放；
只有 stage 1（prompt 早于 B2 句）仍靠驱动回卷收工。⇒ **B2 对「本次起链之后的每一环」都生效**，
**对「本次起链之前已渲染 prompt 的那一环」不生效**（这是 §4.1 跨链可达性要复核的点）。

---

## 2. C8 收口（链内零 git 写 · 字面口径与原意口径并列）

### 2.1 本环实测工作树（`git status --porcelain --untracked-files=all`）

```
 M docs/AGENT-RELAY.md        ← 环 2 追加 §15（跨链持久载体）
 M docs/RELAY-ADAPTATION.md   ← 环 2 追加 §14（项目裁决登记）
 M docs/plan-relay-c50.md     ← 起链**前** B33 目标确认追加（激活会话/人工）
?? docs/relay.json            ← 活台账（未跟踪）
?? docs/relay/stage-1-c50-inventory.md
?? docs/relay/stage-2-c50-inventory.md
?? docs/relay/stage-3-c50-inventory.md
?? docs/relay/stage-4-c50-inventory.md   ← 本环产物
?? launch-ecclaw.vbs          ← 链外既有未跟踪件
?? resources/mcp/canvas-server.mjs  ← 链外既有未跟踪件
?? src/logo_ec.psd            ← 链外既有未跟踪件
```

### 2.2 改动形态取证（本环新做）

`git diff --numstat -- docs/AGENT-RELAY.md docs/RELAY-ADAPTATION.md docs/plan-relay-c50.md`：

```
38	0	docs/AGENT-RELAY.md
39	0	docs/RELAY-ADAPTATION.md
27	0	docs/plan-relay-c50.md
```

⇒ **三份文档全部是纯新增（added>0，deleted=0）**，**既无一行既有内容被改写，也无一行被删除**。

### 2.3 两个口径并列登记（不掩盖，承环 2 §4.1 / 环 3 §4.1 的裁决请求）

| 口径 | 判据式 | 结论 |
|---|---|---|
| **字面口径** | 「`git status` 相对起链快照**无新增 tracked 改动**」 | ❌ **不成立** —— 相对起链快照多了 3 份 tracked 文档改动（全部纯新增） |
| **原意口径** | 「链内**零 git 写**」＝ 没有 commit / push / tag / stash / checkout | ✅ **成立** —— 全链零 git 写操作（本环只跑只读的 `git status` / `git diff` / `git ls-files`） |
| **中间口径（本环新增，供裁决参考）** | 「tracked 改动必须**全部是纯新增**（deleted=0），且改动内容**全部是 C50 目标本身的载体**」 | ✅ **成立** —— 38/0 · 39/0 · 27/0，三份文档承载的正是 B2 规则的跨链持久载体与 B33 目标确认 |

**结论**：字面口径与原意口径**不一致，如实并列登记**，不替人工裁决。字面口径之所以不成立，是因为
**跨链载体只可能落在受版本管理的文档里**（`docs\relay\*.ps1` 在禁止触碰清单内，且是链内**零字节改动**的装置），
目标（让下一链首环拿得到规则）优先于代理判据。**建议人工裁决措辞**：C8 判据式改为
「链内**零 git 写**；tracked 改动若存在，必须全部为**纯新增**且为**目标载体**」。

---

## 3. 链尾台账回写（两笔 patch · 走闸门）

本环是末环，回写顺序严格按协议（`docs/AGENT-RELAY.md` §2 第 3 步 + 环 2 §4.6 / 环 3 §4 的分两笔配方）：

| # | patch | 意图 | 为什么分开 |
|---|---|---|---|
| A | `docs/relay/patch-c50-stage4-a.json` | `append_stage`（id=4，本环阶段行：title / deliverable / acceptance） | 闸门对**新建阶段行**要求先 `append_stage` 声明 `pending`；同笔带 `stage_done` 会被拒（`stage_not_found`） |
| B | `docs/relay/patch-c50-stage4-b.json` | `stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id=""` + `sessions_append`（本环会话 id）+ `notes_append`（本环收尾结论） | `set_status=done` 要求**所有** stage 都是 `done` ⇒ 必须先有 A 的阶段行 |

- `stage_done` 提交时闸门**自己**登记会话流水；本环仍显式带 `sessions_append`，因为 `set_status=done` 使闸门
  走 `chain_not_running` 回落分支而**跳过**自动登记（闸门只追加、去重 ⇒ 重复无害）。
- **`stage_session_id`（闸门唯一允许的「改写」键）本环未用 —— 新发现**：闸门的执行顺序是
  `stage_done` → `stage_session_id` 重绑 → `append_stage`，**重绑发生在 `append_stage` 之前**
  ⇒ 同一笔里新建的 stage 4 行在重绑那一刻还查不到（会判 `stage_not_found` exit 3）；
  而 `stage_session_id` 与 `stage_done` 同笔也被拒（`stage_session_id_with_stage_done` exit 2）⇒
  真要用它必须写成**三笔**（append_stage → stage_session_id → stage_done）。
  本环走**两笔**配方：stage 4 行**不带** `session_id`（与 stage 1–3 行同形），会话流水由
  `sessions_append` 显式登记（闸门的自动登记因 `set_status=done` 走 `chain_not_running` 回落而被跳过，见上）。
  ⇒ 这一条并入 §4.4 的台账配方文案裁决。
- `next_session_id=""` 表示**清空**：本链是末环，没有下一环（不存在 `relay-05of04`），指针必须撤掉，
  否则下一条链起链时会撞 `FAIL reason=chain_already_running`（台账闸门）。
- 回写后：`status=done` · `current_stage=5 > max_stages=4`（**完成信号，不是故障**）· 四阶段全 `done` · `blocked_on` 空。

**末环纪律**：**不复制 prompt**（`docs/relay/next-relay-prompt.txt` 不改内容指向下一环）· **不起下一环**。
prompt 文件里「then start the next link with …」那一行**按末环条款标记为不执行**（保留原句以过接线检查），
本环**不运行** `relay-supervisor.cjs`。

---

## 4. 开放项（交人工 · 链内不提问）

### 4.1 C5 / C2 跨链形态 —— 链外取样点（本链不可自证）

- **C5 链尾无残留**：需在**整链回卷完成后**复核「四阶段在飞全 `none` + 链进程 0」。
  本环实测中间态见 §1.1（stage 2/3 已释放、stage 4 交棒前自闭合、stage 1 待回卷收工）。
  **本环退出后由驱动逐层回卷** ⇒ 回卷完成后 stage 1 的 `a-20261217-150748-af1be8e7` 应转 `finished`。
- **C2 跨链形态**：目标句里的「**下一链第一环** `inflight-claim` 能 exit 0」需要**下一条链**起链才能验证。
  本链只能证明链内形态（§1.2：交棒前自闭合 ⇒ stage 当场释放 ⇒ 下一环 claim 不受阻）。
  **C51 起链后须复核**：C51 首环（stage 1）claim 是否 exit 0（不应撞 `SPAWN_REFUSED reason=stage_already_spawned` exit 5）。

### 4.2 启动器文案未对齐（承环 2 §4.2 / 环 3 §5.2 · 需写集豁免）

`docs/relay/start-relay.ps1` 的 CLI 分支 completion rule 仍是旧文案 ⇒ **下一条链的首环 prompt 不自带 B2 句**，
靠 `docs/AGENT-RELAY.md` §15 兜底。**本链未实施**（`docs\relay\*.ps1` 属禁止触碰清单）。
**建议人工裁决**：比照 C33 §10 的追加式豁免，在启动器里**追加一行** B2 句（只增不改）。

### 4.3 C8 判据口径裁决（§2.3 · 承环 2 §4.1 / 环 3 §4.1）

字面口径不成立、原意口径成立、中间口径成立 —— 请人工选定措辞（建议取中间口径）。

### 4.4 台账配方文案裁决（承环 2 §4.6）

协议正文（`docs/AGENT-RELAY.md` §2 第 3 步）给的示例配方是**单笔 patch**，
但闸门对**新建阶段行**要求**先 `append_stage` 再 `stage_done`**（否则 `stage_not_found`）⇒ 实际需两笔。
建议人工在协议正文补一句「新建阶段行时分两笔」。

### 4.5 装置观察（登记，不改）

`relay-spawn.ps1:956` 的 spawn 输出文件头写的是脚本参数 `$Stage`（本链为 `0`），而 claim 用解析后的
`$resolvedStage`（本链为 4）⇒ `docs/relay/relay-spawn-output/<sid>.txt` 首行显示 `stage=0`。
**不影响任何判据**（attempt 记录为准），仅读证据时易误读。

### 4.6 链外既有红（不在 C50 处置）

`phase3m-e2e.cjs` 的 23 条红 = 夹具写死 `2026-09-18` 被宿主「按文件名日期」的 90 天归档策略删除
⇒ **夹具日期炸弹**，非产品回归，**处置不在 C50**（登记为链外开放项）。

---

## 5. 三档标注

- **已验证（链内实证）**：C1（环 2 / 环 3 / 环 4 三次自闭合）· C2 链内形态 · C3 双 pid 活进程 · C4 死证据分支未回退 ·
  C6 门禁四表绿 · C7 L1 3512 等值 · C8 原意口径（零 git 写）+ 中间口径（三份文档纯新增，deleted=0）·
  §1.1 中间态在飞表 · §3 台账两笔配方。
- **推断（真链端到端待验）**：跨链首环 claim 形态（§4.1）· §15 在下一条链首环的遵从度 ·
  R3 的驱动侧二次覆盖（只影响 `ended_at` 时间戳，不影响 stage 释放）。
- **未验证（且本链不取证）**：`--output-format stream-json` 是否被 sidecar 支持（既不采用 A'，故不取证）·
  启动器文案对齐（需豁免）· 驱动侧「已闭合则跳过」守卫（R3 变体）· **C5 的链尾最终判绿（链外取样点）**。

---

## 6. 交接人工的动作清单

1. **git 提交**（人工验收点，链内不做）：`docs/AGENT-RELAY.md` §15 · `docs/RELAY-ADAPTATION.md` §14 ·
   `docs/plan-relay-c50.md` §7 · 四份 `docs/relay/stage-{1,2,3,4}-c50-inventory.md` · `docs/relay.json`（收官态）。
   **禁** `git add -A` / `git add .`；按名逐个 add。
2. **链外取样**：整链回卷完成后复核 C5（四阶段在飞全 `none`、链进程 0、stage 1 attempt 转 `finished`）。
3. **C51 起链**：首环 claim stage 1 是否 exit 0（跨链形态的第一次真链验证）。
4. **裁决**：§4.2 启动器写集豁免 · §4.3 C8 口径 · §4.4 台账配方文案 · §4.6 phase3m 夹具日期炸弹处置。
