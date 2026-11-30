# Stage 4 · C13 收尾与交接 [1130-2110]

> 链 `relay-chain-20261130-211002` · link `relay-04of04` · 会话 `e3d41758-b60a-4509-81ea-a248a468ffff`
> 计划 `docs/plan-relay-next10.md`（Stage 4 · 收尾与交接）。
> 写集：本产物 + `README.md` + `task.md` + 台账；终版 handoff 写仓根**不提交**。
> 本环无产品码 / 套件 / 跑批器 / 差分器改动，无任何 git 写操作，无起环（末阶段）。

## 1. 本链做了什么（四环总账）

| 环 | 产物 | 结论 |
|---|---|---|
| stage 1 | `stage-1-inventory.md` | 静默失败面双真因：跑批器只认 `[*] PASS/FAIL/SKIP`（`tools/run-gui-suites.cjs`）且 `bad` 只按 FAIL 计数；8 套件自定格式 ⇒ `PASS=0 FAIL=0`。裁定 ①套件统一输出 + ②跑批器兜底**两条都做**，另修 phase 接线与零断言套件。写集 9 文件。 |
| stage 2 | `stage-2-inventory.md` | 9 文件落地（8 套件 + 跑批器）：逐断言 `[*] PASS/FAIL`、`agent-guard` +7 / `agent-two-stage` +8 条取自既有 `out.*` 的断言、`scope` 缺段显式红、跑批器 RED/ZERO/ENV_MISS/缺段/REAL 多阶段计划。产品码零改动；typecheck/build 通过；8 套单跑 59/6/0。 |
| stage 3 | `stage-3-inventory.md` | 全量 L1 一轮：107 套 / **3263 PASS / 8 FAIL / 5 SKIP**，ZERO=0、缺段=0、ENV_MISS 豁免 3；逐套差分 98 套逐字一致，8 套口径换算（63 定义 / 65 执行），phase3r 1 新增红已归因。 |
| stage 4 | 本文件 | 文档与台账收尾；链 `status=done`，stages 1–4 全 done。 |

## 2. 新 L1 基线（口径更新，不是回归）

```
run190（旧口径）     3206 PASS / 0 FAIL / 5 SKIP（107 套）
+8 套计入            +58 PASS / +7 FAIL（63 定义 / 65 执行）
+phase3r 数据跨限     -1 PASS / +1 FAIL（断言脆弱，非产品回归）
=新基线              3263 PASS / 8 FAIL / 5 SKIP（107 套 · 3 套有红 · ZERO=0 · 缺段=0）
```

- 旧账 `0 FAIL` 是**计数口径造成的不可见**，不是零缺陷；8 套中 7 条红与 phase3r 1 条红在 run190 原始日志里就已存在（前者被 `PASS=0 FAIL=0` 遮蔽）。
- 3 个 ENV_MISS 豁免：`phase64/65/66` rc=1（夹具在仓外 `F:\soft\02office\rime\...\Inside Spirit X3.pptx`），单列「豁免」段，不计红、不隐身。

## 3. 红套件归因（不回退产品迁就断言）

1. `phase3r` 30/1：C2 拿全量 summary（2029）比回放（limit 夹到 2000）；run190 数据量 1926 未触顶。**断言脆弱**，改为对逐类 summary 或 cap 比较 → 下一链候选。
2. `poll-subscribe` 4/3：`next_event#1` 得 `kind=page`、UI 事件页无 observe、`watch_stop` 后残留 5 条。**既有真红**（产品语义 / 竞态），需查 watch 过滤与排空。
3. `whitelist` 1/4：票据终态 `null`、白名单 `[]`、二次点击仍 `pending`、`[7]` 看门狗输出为空。**疑似测试装置失效**（`approval-watcher.cjs` 未点到「允许并信任本页面」），不下产品结论。

## 4. 验收自检

- ✅ 全量 L1 一轮完成，夹具 8897/8898 在听、跑批期间无第二个 ecclaw 实例、锁 5 次续心跳未撞 TTL。
- ✅ 无「rc=1 但账面全绿」：login-state rc 1→0；poll-subscribe / whitelist rc=1 真红；phase64/65/66 ENV_MISS 豁免。
- ✅ 断言强度零放宽：8 套只改输出格式 + 计数口径，63 条定义全部来自既有观测；无新套件、零新依赖、MCP 恒 27。
- ✅ README §5.163 + §8、task.md 新阶段、本文件、终版 handoff 落盘。
- ⚠️ 字面「8 套 FAIL=0」未达成（58/7），原因与归因见 §3；修它们需动产品/看门狗，超出本链写集。
- ⚠️ `tools/regress-diff.cjs` 日志名约定仍未修（下一链候选 ①）。
- ⚠️ whitelist 看门狗未在活界面人工目视（会抢前台，属人工验收点）。

## 5. 下一链候选（按优先级）

1. `tools/regress-diff.cjs` 日志名约定：按 `<prefix>-<suite>.log` 找，跑批器写 `gui-<suite>.log` → 条件 SKIP 被误报「必须单跑复核」。成本最低，本链已确证未修。
2. `phase3r` C2 的 2000 上限口径（断言与 `host-events.ts` 回放 cap 对齐）。
3. `whitelist` 看门狗 / 票据终态诊断（`approval-watcher.cjs`）。
4. `poll-subscribe` watch 过滤与 `watch_stop` 排空语义。
5. C12 留项：`DetachedWindowControls` 收口进 `electron/shared/types.ts`（需人工批准写集）、分离窗拖拽区 + 竖排标签栏族。

## 6. 交人工

- **git 写操作（commit / push / tag）属人工验收点**：本链全部产物（8 套件 + 跑批器 + 本链 4 份 inventory + README/task.md）仍在工作树，未提交。
- 终版 handoff：`handoff-ecclaw-c13-closeout-2026-12-01.md`（仓根，不提交）。
- 跑 L1 前先起 8897/8898 夹具；跑批期间禁第二个 ecclaw 实例。