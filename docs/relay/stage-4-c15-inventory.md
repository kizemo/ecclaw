# Stage 4 · C15 收尾与交接 [1201-1334]

> 链 `relay-chain-20261201-133408` · link `relay-04of04` · 会话 `68bcffff-2047-44bc-8af1-5c556b02287d`
> 计划 `docs/plan-relay-next12.md`（Stage 4 · 收尾与交接）。
> 写集：`docs/relay/stage-4-inventory.md`（本文件）· `README.md`（§5.165 + §8）· `task.md`（第一百六十阶段）·
> 台账（经 `docs/relay/relay-ledger.ps1` 闸门）；终版 handoff / prompt 写仓根**不提交**。
> 本环零产品码 / 零套件 / 零跑批器 / 零差分器改动、零套件运行、无 git 写操作、**不起下一环**（末阶段）。
> ⚠ 本文件覆盖了 C14 的同名产物；C14 版已按仓内既有惯例归档为 `docs/relay/stage-4-c14-inventory.md`
> （与 stage 1 / 2 / 3 处理 C14 同名产物同惯例），旧内容另在 git `c222aea`。

---

## 1. 本链做了什么（四环总账）

| 环 | 产物 | 结论 |
|---|---|---|
| stage 1 | `stage-1-inventory.md` | 取证与口径裁定（产品码零改动）：C13 `4a648fe` **未完全修复**候选① —— 静默 0/0 主面已消，但**残留 3 条缺口逐条复现**（R1 `SKIP=` 只在 skip>0 时写 · R2 rc=0 套件的 stderr 从不捕获 · R3 全 SKIP 套件落 ZERO 而 reason 不带 `SKIP=n`）。裁定 **K1–K7** 写死计数口径；**命名裁定 = 不改名**（`gui-<base>.log` 被差分器首选候选逐字命中，改名波及 107 份归档日志与既有消费者）；写死 stage 2 写集（2 文件）。 |
| stage 2 | `stage-2-inventory.md` | 实施（**2 文件**：`tools/run-gui-suites.cjs` 改 +153/−93、`tools/run-gui-suites-selftest.cjs` 新增 226 行）。K1–K7 全部落地（双流捕获 / summary 与日志收尾行恒写 `SKIP=` 含 0 / ZERO reason 追加 `SKIP=n` / 纯函数提到模块作用域 + `module.exports` + `require.main` 守卫）；CLI 行为不变；自测 **42/42**；差分器自测仍 **37/37**；typecheck / build 绿；产品码零改动。 |
| stage 3 | `stage-3-inventory.md` | 实测对拍（8 套定向重跑，夹具 8897/8898 在位、`ECCLAW_SANDBOX=1`、沙箱 REAL 实例 @9238）：**计数只增字段不改判定** —— 逐套 PASS/FAIL 与改前 HEAD 跑批器**逐字相同**；summary 8/8 行恒带 `SKIP=`；日志 21 条收尾行恒带 `/ N SKIP`（改前 21 条全缺）；ZERO=0、裸 `PASS=0 FAIL=0` 行 0 条；差分器两轮三桶皆空；唯一新增红点 `agent-two-stage` 单跑复核 8/0 绿 ⇒ 判**抖动族、非回归**。**零代码改动**。 |
| stage 4 | 本文件 | 文档与台账收尾；链 `status=done`，stages 1–4 全 done，`current_stage` 保持 4（无幻影 stage 5），`next_session_id` 清空；**未起新会话**。 |

**本链产品码 / 套件 / 差分器零改动**（stage 3 §8 实测 `git diff --stat HEAD -- tools/ docs/` 只显示跑批器（stage 2 产物）+ 三份 inventory）。

---

## 2. 目标达成情况（对照 `docs/plan-relay-next12.md` Stage 4 验收）

| 计划验收项 | 状态 | 证据 |
|---|---|---|
| `README.md` 新阶段小节 + §8 当前状态 | ✅ | §5.165（第一百六十阶段 · 接力 C15 链 Stage 1–4）+ §8 首段改写 |
| `task.md` 新阶段条目 | ✅ | 第一百六十阶段（2026-12-01 · 接力 C15 链 Stage 4/4） |
| 台账经闸门置 `status=done`（与 `stage_done` 同一笔） | ✅ | 一笔 patch：`stage_done=4` + `stage_fields` + `ledger_docs_append` + `notes_append` + `set_status=done` + `next_session_id=""`（**无 `bump_current_stage`** ⇒ `current_stage` 保持 4 / `max_stages` 保持 4；`stage_done=4` 与 `set_status=done` 必须同笔，否则闸门按 `status_done_but_stages_open` 拒） |
| 终版 handoff + 下一链候选 | ✅ | `handoff-ecclaw-c15-closeout-2026-12-01.md` + `prompt-ecclaw-c15-next.md`（仓根，**不入库**） |
| 未执行的 git 写留给人工验收点 | ✅ | 本链全部改动仍在工作树未 commit（见 §6） |
| 下一链候选登记（C14 遗留 ②③④⑤⑥ + 本链 F1–F5） | ✅ | §5（11 条） |
| 链锁释放 | ✅ | `relay-lock.ps1 -Action release -SessionId 68bcffff-…` |
| 全量 L1 | **不跑**（有据） | 工具侧改动不触产品码 ⇒ stage 1 §6.4 / stage 2 / 3 均记 `l1_baseline_impact: none`；**L1 基线维持 3263 PASS / 8 FAIL / 5 SKIP（107 套）不变** |

---

## 3. 本链修了什么（一句话版）

**跑批器对「数不出断言」的套件不再产出无标注的 `PASS=0 FAIL=0` 行，且 `SKIP=` 恒写（含 0）⇒ 「字段缺席 ≠ 0」的三态歧义消除。**

C15 让 `tools/run-gui-suites.cjs` 的计数口径自证可信（K1–K7）：

- **K2 双流捕获**：改 `execFileSync` 为 `spawnSync` 合并 stdout+stderr（stdout 在前、stderr 追加），`rc = status ?? 1`、`timedOut = signal 或 ETIMEDOUT`、超时 10 分钟、`maxBuffer` 64 MB、`windowsHide` 保留 ⇒ **rc=0 套件在 stderr 上的 `[*]` 标记不再漏计**（R2）。
- **K3 summary 行**：`PASS= FAIL= SKIP=` **恒写**（`SKIP=0` 也写，字段序不变、SKIP 紧跟 FAIL）；`rc=` 仅 rc≠0；`RC_FAIL=1` 仅 RED 且 FAIL=0；`class=` 非 GREEN 全写；**裸 `PASS=0 FAIL=0` 且无 `class=` 的行禁止出现**（R1）。
- **K4 日志收尾行恒写 `/ N SKIP`**（含 0）⇒ 「日志口径 == summary 口径」恒成立，差分器「收尾行优先」不再需要 summary 兜底。
- **K6 ZERO reason 追加 `SKIP=n`**（skip>0 时）⇒ 全 SKIP 套件不再被误读成「零断言」（R3）。
- **命名裁定：不改** —— `gui-<base>.log` 保持不变（stage 3 实测差分器日志来源 **8/8 命中** `gui-<base>.log`）。

实测（stage 3 · 8 套真实重跑 · 改前 vs 改后 vs run191 三方对拍）：

- **计数只变准不变少**：8 套逐套 PASS/FAIL 与改前 **逐字相同**（唯一例外是 `agent-two-stage` 的抖动，见下）。
- **可见差异**：summary 8/8 行恒带 `SKIP=`（改前 0/8）；日志 21 条收尾行恒带 `/ N SKIP`（改前 0/21）。
- **静默面归零**：ZERO=0、裸 0/0 行 0 条；差分器「计数口径漏计」「上轮口径漏计」「需人工确认」**三桶皆空**。
- **唯一新增红点 `agent-two-stage`（8/0 → 3/5）**：日志 `agentTimeout=true` / `exitCode=TIMEOUT`，**单跑复核 8/0 绿** ⇒ 判**抖动族（非回归）**，不回退 C15 改动。
- 自测 **42/42**（跑批器新件）+ **37/37**（差分器禁改件）；typecheck / build 绿；产品码 / 套件 / 差分器零改动。

---

## 4. 本链新发现（5 条，均已转下一链候选，本链未动手）

| 编号 | 发现 | 性质 | 下一链候选 |
|---|---|---|---|
| **F1** | 跑批器**不创建** `ECCLAW_LOG_DIR`：目录不存在时 `acquireRunnerLock` 抛 `ENOENT`（`tools/run-gui-suites.cjs:148`），整轮以「跑批器崩溃」exit 2 收场 | 工具缺口（一行可修） | 下一链：取锁前 `mkdir LOG_DIR` |
| **F2** | `agent-two-stage` 套件在 agent 子进程超时时红（`"agentTimeout": true`），连带 4 条下游断言红 ⇒ 差分器判「必须单跑复核」 | 套件抖动族 | 下一链：把超时归因（提供商时延 / 配额）写进套件注释，或超时记 SKIP 而非 FAIL |
| **F3** | `whitelist`（1 PASS / 4 FAIL）与 `poll-subscribe`（5 PASS / 2 FAIL）三轮稳定复现的既有红点 | 既有噪声红点 | 与 C14 候选 ④⑤ 合并处理 |
| **F4** | 定向重跑场景下差分器「本轮缺失套件 99 项」是**噪声**（定向 8 套 vs 上轮 107 套） | 工具缺口 | 下一链：差分器加「定向重跑模式」（按参数集比对，不报缺失） |
| **F5** | 多段套件（`scope` / `login-state`）**段间控制台行**仍条件写 `SKIP=`（`run-gui-suites.cjs:656`），只有最终 summary 行与日志收尾行恒写 | 口径不对称（人读行） | 可不改；若改须同步 K3 措辞 |

---

## 5. 下一链候选（按优先级，登记在仓 + handoff）

1. **跑批器 `ECCLAW_LOG_DIR` 不自建**（C15-F1）—— 一行可修，但**先与候选 ② 同轮做**（都在 `tools/run-gui-suites.cjs`）。
2. **差分器加同轮校验 / 提示**（C14 遗留 ② · C14-F1：根目录 `gui-*.log` 跨轮混合，用错目录会把别的轮的数写进这轮）。
3. **差分器「定向重跑模式」**（C15-F4：缺失 99 项是噪声）。
4. `phase3r` C2 的 2000 上限口径（断言与 `host-events.ts` 回放 cap 对齐；run190 数据量 1926 未触顶）。
5. `whitelist` 看门狗 / 票据终态诊断（`approval-watcher.cjs` 未点到「允许并信任本页面」）+ `poll-subscribe` watch 过滤与 `watch_stop` 排空（C15-F3）。
6. `agent-two-stage` 超时归因 / 超时记 SKIP（C15-F2）。
7. C12 留项：`DetachedWindowControls` 收口进 `electron/shared/types.ts`（**需人工批准写集**）、分离窗拖拽区 + 竖排标签栏族。

> 明文密码页 = 安全红线不做；已保存密码 = 无后端不做。
> C14 候选 ①（跑批器日志命名统一 + 计数口径统一）**已在本链完成**（命名裁定为「不改」，计数口径已统一），不再留作候选。

---

## 6. 交人工（git 写操作 = 人工验收点）

- **本链全部改动仍在工作树未 commit**：
  - `tools/run-gui-suites.cjs`（改）+153/−93
  - `tools/run-gui-suites-selftest.cjs`（新增，226 行）
  - `docs/relay/stage-1-inventory.md` / `stage-2-inventory.md` / `stage-3-inventory.md` / `stage-4-inventory.md`（改）
  - `docs/relay/stage-{1,2,3,4}-c14-inventory.md`（C14 归档副本，新增）
  - `docs/plan-relay-next12.md`（计划文档，新增）、`docs/relay.json`（台账，新增）
  - `docs/relay/c15-stage-*.json`（台账 patch，新增）
  - `README.md`（§5.165 + §8）、`task.md`（第一百六十阶段）
  - **禁 `git add -A`**：工作树另有 5 个「不提交也不删」的历史遗留未跟踪文件
    （`electron/shared/types.js`、`electron/shared/clear-data.js`、`src/logo_ec.psd`、
    `launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`），按文件名单逐个 `git add`。
  - 台账归档（按前几链惯例）：`docs/relay.json` 归档为
    `docs/relay/ledger-archive-2026-12-01-phase160c15chain.json` 后再入库（**agent 不代做**）。
- 终版 handoff：`handoff-ecclaw-c15-closeout-2026-12-01.md`；接力 prompt：`prompt-ecclaw-c15-next.md`（**两者均不入库**）。
- 台账遗留：`blocked_on[0]`（quota exhausted）已于 2026-12-01 15:0x 由人工授权恢复后失效；闸门对 `blocked_on` **只允许追加不允许删除** ⇒ 该条目仍在数组中，**由人工手删**（agent 不得手改台账）。
- 跑 GUI 回归前先起 8897/8898 夹具；跑批期间禁第二个 ecclaw 实例；跑批期间持锁者同 session id 定期 `relay-lock.ps1 -Action renew` 续心跳（TTL 1800s）。

---

## 7. 残余风险

1. **F1 未修**：`ECCLAW_LOG_DIR` 指向不存在目录时跑批器仍会崩溃（exit 2），本轮实测撞过一次。
2. **K2 的双流合并改变了「stderr 计数」的语义**：rc=0 的套件若在 stderr 打 `[*]` 标记，现在会计入 PASS/FAIL（改前不计入）。本轮 8 套实测**逐套计数与改前逐字相同**（stderr 无标记），但这是**行为面**变化，下一链若有套件靠 stderr 打标记需复核。
3. **`agent-two-stage` 抖动未定性**：单跑绿、批内红 ⇒ 判为抖动族，但**根因（提供商时延 / 配额）未取证**，不排除是真实不稳定。
4. **未跑全量 L1**（工具侧改动不触产品码，以空 diff 复核）⇒ L1 基线沿用 3263 PASS / 8 FAIL / 5 SKIP（107 套），**未变**。
5. **定向重跑只覆盖 8 套**：其余 99 套的 summary 行「恒带 SKIP=」是**代码路径级保证**（同一 `buildSummaryLine`），未逐套实测。

---

## 8. 本阶段结论

1. C15 目标达成：跑批器计数口径统一（K1–K7），「摘要 0/0 ⇒ 真失败静默」的面消除（ZERO=0、裸 0/0 行 0 条、三桶皆空）；`SKIP=` 恒写（含 0）消除「字段缺席 ≠ 0」歧义；**日志命名按裁定不改**，在真实数据上闭环（差分器日志来源 8/8 命中 `gui-<base>.log`）。
2. **红点归属**：唯一新增红点 `agent-two-stage` 单跑复核 8/0 绿 ⇒ 抖动族、非回归，不回退 C15；既有红点 `poll-subscribe` / `whitelist` 三轮同数。
3. 自测 42/42 + 37/37 PASS、typecheck / build 通过、产品码 / 套件 / 差分器零改动、零新增依赖、MCP 工具恒 27、不跑全量 L1。
4. 全程**零 git 写**；台账经闸门**一笔**置 `status=done`（`stage_done=4` + `set_status=done` + `next_session_id=""`，**不 bump current_stage**）；链锁已释放；链终止，**未起新会话**。
