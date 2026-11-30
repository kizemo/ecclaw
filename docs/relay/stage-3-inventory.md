# Stage 3 · C13 全量 L1 门禁与口径换算 [1130-2110]

> 链 `relay-chain-20261130-211002` · link `relay-03of04` · 会话 `d756e1c0-54f2-4673-b27d-a7d15491dd3e`
> 写集：本产物 + 台账；**产品码 / 套件 / 跑批器 / 差分器零改动**；本环无任何 git 写操作。

## 0. 执行记录

- 夹具 8897(PID 217420)/8898(PID 206492) 在听；9223 空闲 ⇒ 跑批器自起 9238 沙箱实例，未碰用户实例。
- 全量一轮：`ECCLAW_LOG_DIR=C:/Temp/ecclaw-verify/c13-stage3-logs node tools/run-gui-suites.cjs`
  - 23:23:04 → 23:55:50（约 33 分钟）；控制台 `C:/Temp/ecclaw-verify/c13-stage3-console.log`；
    summary `.../c13-stage3-logs/gui-summary.txt`；差分 JSON `.../c13-stage3-diff.json`。
- 持锁者同 session 定期 renew（23:24/23:26/23:31/23:36/23:47），未撞 TTL。
- 跑批器 exit 1（`bad=3`，按 Stage 1 §4.5 属预期：红已可见）。

## 1. 门禁结果（实跑）

```
=== ZERO: 0 个零断言套件 ===
=== 缺段: 0 个套件阶段未跑全 ===
=== 豁免: 3 个套件 rc≠0 但不计红 ===   (phase64/65/66 · ENV_MISS 仓外夹具)
=== SKIP_HEAVY: 0 ===
=== ALL: 3263 PASS / 8 FAIL / 5 SKIP（3 个套件有红）===
```

- 红：`phase3r`(1) + `poll-subscribe`(3) + `whitelist`(4) = 8 FAIL。
- SKIP=5（phase89 1 + phase95 2 + phase96 2），与 run190 同分布；SKIP 不计红。

## 2. 逐套差分（run190 → 本轮）

命令：`node tools/regress-diff.cjs <run190-summary> <本轮 summary> --logs=C:/Temp/ecclaw-verify/c13-stage3-difflogs --prefix=gui --json=...`
（差分器日志名 bug 未修 ⇒ 在 `C:/Temp` 镜像 `gui-<suite>.log` 为 `gui-<suite>.cjs.log` 后喂 `--logs`，仓库零改动。）

```
套件数 107（上轮 107） · PASS=3263 FAIL=8（上轮 3206/0）
新增红点 3：phase3r 31/0→30/1 · poll-subscribe 0/0→4/3 · whitelist 0/0→1/4（均 ②′ 数不同）
红点自愈 0 · 无 PASS 减少项 · 无计数漏计 · 无新增/缺失套件
```

⇒ **98 套逐字一致**（计数与 rc 全同），phase3r 1 套变化已归因，8 套口径换算。计划里的「99 套」把 phase3r 误归不变组。

## 3. 8 套口径换算（63 定义 / 65 执行）

| 套件 | run190 | 本轮 | 定义 | 执行 | rc |
|---|---|---|---|---|---|
| agent-guard | 0/0 | **7/0** | 7 | 7 | 0 |
| agent-two-stage | 0/0 | **8/0** | 8 | 8 | 0 |
| login-state | 0/0 rc=1 | **4/0** | 2 | **4** | **0** |
| phase4v | 0/0 | **17/0** | 17 | 17 | 0 |
| poll-subscribe | 0/0 rc=1 | **4/3** | 7 | 7 | 1 |
| scope | 0/0 | **15/0** | 15 | 15 | 0 |
| two-stage | 0/0 | **2/0** | 2 | 2 | 0 |
| whitelist | 0/0 rc=1 | **1/4** | 5 | 5 | 1 |
| **合计** | 0/0 | **58/7** | **63** | **65** | — |

65 = 63 − 2 + 4（login-state `set/check` 双段执行）。58+7=65，无第 64 条定义、无凑数断言。
`scope` 跑全 `p1,p2,p3`，`login-state` 跑全 `set,check`（实例按计划重启），**缺段=0**。

## 4. 新 L1 基线（口径更新，不是回归）

```
run190  3206 PASS / 0 FAIL / 5 SKIP
+8 套    +58 PASS / +7 FAIL（65 执行）
+phase3r  -1 PASS / +1 FAIL（数据量跨限，§5.1）
=新基线  3263 PASS / 8 FAIL / 5 SKIP（107 套 · 3 红 · ZERO=0 · 缺段=0）
```

只按 8 套换算为 `3264/7/5`，与 Stage 1 §6 悲观预测 ≈3262/7 同量级。旧账 0 FAIL 是计数口径造成的**不可见**，不是零缺陷。

## 5. 红套件归因（不回退产品迁就断言）

1. **phase3r 30/1（新增红 · 断言脆弱）**：`C2 summary total 与单类条数一致` → `total=2029 vs 回放=2000`。
   回放 `limit` 被夹到 `[1,2000]`（`electron/main/host-events.ts`），C2 拿全量 summary 比被截断回放
   （`tools/suites/phase3r-e2e.cjs:243-245`）；run190 时 1926 未触顶故通过。C1/D1/D3/D4 批准类计数均 2029，产品自洽。
   判定：断言脆弱，非产品回归；不在写集 ⇒ 不修，登记下一链候选（改为与逐类 summary 或 cap 比较）。
2. **poll-subscribe 4/3（既有真红 · 产品语义/竞态）**：`next_event#1` 得 `kind=page`（watch 未过滤 page/open）、
   UI 事件页无 observe、`watch_stop` 后残留 5 条 `null=false`。run190 同 3 红；Stage 2 单跑曾 5/2（okStop 有竞态）。
   判定：C13 前被 `PASS=0 FAIL=0` 遮蔽的既有红；下一链查 watch 过滤与排空语义。
3. **whitelist 1/4（既有真红 · 看门狗/装置）**：首条 `pending+approvalId` 绿；票据终态 `null`、白名单 `[]`、
   二次点击仍 `pending`、计数 128→128、`[7] 看门狗输出为空`。scope 用自带点击装置可执行 ⇒ 弹卡链路可用，
   失败集中在 `approval-watcher.cjs` 未点到「允许并信任本页面」。判定：疑似测试装置失效，证据不足以判产品缺陷。
4. **phase64/65/66 1/0 rc=1（ENV_MISS）**：`ENOENT` 指向仓外 `F:\soft\02office\rime\weasel\...\Inside Spirit X3.pptx`；
   跑批器单列进「豁免」段，不计 bad、不隐身。处置：书面登记为环境项（搬夹具进 `tools/fixtures/` 属人工决定）。

## 6. rc=1 套件结案（6 套）

- `login-state` rc 1→**0**（phase 接线后 4/0）；`poll-subscribe` rc=1 真红 3；`whitelist` rc=1 真红 4；
  `phase64/65/66` rc=1 均 ENV_MISS 豁免。**无「rc=1 但账面全绿」**。

## 7. phase96 现状（只记录）

`phase96-e2e.cjs: PASS=59 FAIL=0 SKIP=2`，与 run190 逐字相同；两条 SKIP 仍是 CDP 打桩被冻结、
内核 60s 未回（纯函数兜底）。持续环境态，未新增未修复，SKIP 不计红。

## 8. 验收自检与偏离

- ✅ 夹具/单实例/全量一轮/带 `--logs` 差分/新基线换算/rc=1 结案/phase96 记录/零产品改动。
- ⚠️ **A. 字面「8 套 FAIL=0」未达成**：实为 58/7；其中 3+4 条是 run190 原始日志已存在的 latent 红
  （Stage 1 §6 预判 ≈7 FAIL），C13 只让它们可见；修它们需动产品/看门狗，超出写集。不为凑绿回退断言。
- ⚠️ **B. phase3r 新增 1 红**：断言脆弱（§5.1），非本链引入，不在写集 ⇒ 只归因不修。
- ⚠️ **C. 差分器日志名**（候选②）：仍按 `<prefix>-<name>.log` 找，跑批器写 `gui-<name>.log`；
  本环用 `C:/Temp` 镜像规避，仓库零改动。
- ⚠️ **D. whitelist 看门狗**：未在活界面人工目视复验（会抢前台，属人工验收点），不下产品结论。

## 9. 下一环交接

- stage 4 必做：更新 `README.md`（新阶段小节 + §8 当前状态）与 `task.md`（新阶段），写入**新基线
  3263 PASS / 8 FAIL / 5 SKIP**、3 红与 3 个 ENV_MISS 豁免；台账置 `status=done`；写终版 handoff（仓根、不提交）。
- 下一链候选：① `regress-diff.cjs` 日志名（最低成本）② `phase3r` C2 的 2000 上限口径
  ③ `whitelist` 看门狗/票据终态诊断 ④ `poll-subscribe` watch 过滤与 `watch_stop` 排空
  ⑤ C12 留项（DetachedWindowControls 收口、分离窗拖拽区 + 竖排标签栏族）。
- 人工验收点：本环无 commit / push / tag / stash / checkout；工作树改动见台账与 `git status`。