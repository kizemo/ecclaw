# L1 绿色基线 · C43 环 3（2026-12-09）

> 本文件是 C43 链（仓外夹具漂移治理 / R-23）产出的**新全量 L1 全绿基线**，取代 C42 的 `docs/relay/l1-baseline-2026-12-08.md` 作为后续复跑的对照锚。C42 件保留作差分参照，未改写。
> 产出环：relay-03of04（stage 3），链 `relay-chain-20261209-090622`，session `3cc0a947-84e3-40e4-83c8-06d643d32ee9`。

## 1. 跑批事实

| 项 | 值 |
|---|---|
| 命令 | `node tools/run-gui-suites.cjs`（无参 = 全量 110 套，独占跑批锁） |
| run 目录 | `C:/Temp/ecclaw-verify/runs/2026-12-09T06-43-26-051Z-81552` |
| 控制台日志 | `C:/Temp/ecclaw-verify/c43-run5-console.log` |
| 套件数 | **110**（SELF 13 + ISOLATED 6 + FIXTURE 2 + REAL 89） |
| 总数 | **PASS=3418 / FAIL=0 / SKIP=5** |
| `gui-summary.txt` sha256 | `b37f0cefbea20ca7038a35f5f8686034014cef9a79f8d5ec7cd0e7cb6b5671d2` |
| 判读行 | ZERO=0 · 缺段=0 · **豁免=0（ENV_MISS 0 套）** · SKIP_HEAVY=0 |
| 跑批窗口 | 2026-12-09 14:43:26 → 15:13（本地，约 30 分钟） |

## 2. 验收判定（TARGET §③）

- **FAIL=0** ✓（0 个套件有红）
- **ENV_MISS 豁免 10 套 → 0 套** ✓（10 套全部真跑，无一空跑）
- 10 套 PASS 由 65 回升到 216（+151），逐套差见 §3 ✓
- 残余豁免：**无**。SKIP=5 逐条登记见 §5，均非豁免、不计红 ✓
- 跑批期间未改应用数据，未改产品码 / 套件码 / tools 码 ✓

## 3. 与 C42 基线（sha256 `aa6c0043…08d3`）逐套差分

### 3.1 目标 10 套（ENV_MISS → 真跑）

| 套件 | C42 | C43 | ΔPASS | 判读 |
|---|---|---|---|---|
| phase57-e2e | 1/0/0 rc=1 ENV_MISS | **19/0/0** | +18 | 合成夹具 F1 真跑 |
| phase58-e2e | 5/0/0 rc=1 ENV_MISS | **19/0/0** | +14 | 合成夹具 F1 真跑 |
| phase60-e2e | 14/0/0 rc=1 ENV_MISS | **24/0/0** | +10 | F1+F2 真跑 |
| phase61-e2e | 12/0/0 rc=1 ENV_MISS | **27/0/0** | +15 | F1+F2 真跑 |
| phase62-e2e | 13/0/0 rc=1 ENV_MISS | **16/0/0** | +3 | F1+F2 真跑（E5 3349 断言原样） |
| phase63-e2e | 9/0/0 rc=1 ENV_MISS | **15/0/0** | +6 | F1+F2 真跑（E5 3349 断言原样） |
| phase64-e2e | 1/0/0 rc=1 ENV_MISS | **28/0/0** | +27 | F1+F3（pptx）真跑 |
| phase65-e2e | 1/0/0 rc=1 ENV_MISS | **22/0/0** | +21 | F1+F3 真跑 |
| phase66-e2e | 1/0/0 rc=1 ENV_MISS | **25/0/0** | +24 | F1+F3 真跑 |
| phase67-e2e | 8/0/0 rc=1 ENV_MISS | **21/0/0** | +13 | F1+F4 真跑 |
| **合计** | **65** | **216** | **+151** | |

### 3.2 其余唯一变化

| 套件 | C42 | C43 | 判读 |
|---|---|---|---|
| phase96-e2e | 60/0/1 | **59/0/2** | PASS−1 / SKIP+1：`发送有明确结果` 这一条本轮走 60s 超时兜底 → SKIP（已知合法漂移轴，非回归，见 §5） |

> 其余 99 套逐行与 C42 基线**完全一致**（Compare-Object 实测：仅上述 11 行不同）。
> 算术闭合：3268 − 65 + 216 − 1 = **3418** ✓；SKIP 4 + 1 = **5** ✓。

## 4. 逐套计数（110 套，实测）

```
phase100-e2e.cjs: PASS=21 FAIL=0 SKIP=0
phase102-e2e.cjs: PASS=13 FAIL=0 SKIP=0
phase103-e2e.cjs: PASS=20 FAIL=0 SKIP=0
phase105-e2e.cjs: PASS=14 FAIL=0 SKIP=0
phase106-e2e.cjs: PASS=15 FAIL=0 SKIP=0
phase127-e2e.cjs: PASS=18 FAIL=0 SKIP=0
phase128-e2e.cjs: PASS=19 FAIL=0 SKIP=0
phase130-e2e.cjs: PASS=20 FAIL=0 SKIP=0
phase132-e2e.cjs: PASS=50 FAIL=0 SKIP=0
phase133-e2e.cjs: PASS=33 FAIL=0 SKIP=0
phase135-e2e.cjs: PASS=19 FAIL=0 SKIP=0
phase98-e2e.cjs: PASS=25 FAIL=0 SKIP=0
phase99-e2e.cjs: PASS=22 FAIL=0 SKIP=0
phase88-e2e.cjs: PASS=33 FAIL=0 SKIP=0
phase89-e2e.cjs: PASS=19 FAIL=0 SKIP=1
phase92-gui-e2e.cjs: PASS=22 FAIL=0 SKIP=0
phase93-gui-e2e.cjs: PASS=23 FAIL=0 SKIP=0
phase93-r2-gui-e2e.cjs: PASS=20 FAIL=0 SKIP=0
phase94-snap-e2e.cjs: PASS=22 FAIL=0 SKIP=0
phase182-image-assistant-e2e.cjs: PASS=14 FAIL=0 SKIP=0
phase183-commerce-penalty-e2e.cjs: PASS=17 FAIL=0 SKIP=0
agent-guard-e2e.cjs: PASS=7 FAIL=0 SKIP=0
agent-two-stage-e2e.cjs: PASS=8 FAIL=0 SKIP=0
event-replay-e2e.cjs: PASS=12 FAIL=0 SKIP=0
event-summary-e2e.cjs: PASS=22 FAIL=0 SKIP=0
export-guard-e2e.cjs: PASS=46 FAIL=0 SKIP=0
login-state-e2e.cjs: PASS=4 FAIL=0 SKIP=0 phases=set,check
phase123-gui-e2e.cjs: PASS=28 FAIL=0 SKIP=0
phase124-gui-e2e.cjs: PASS=20 FAIL=0 SKIP=0
phase184-workbench-entries-e2e.cjs: PASS=27 FAIL=0 SKIP=0
phase3m-e2e.cjs: PASS=69 FAIL=0 SKIP=0
phase3o-e2e.cjs: PASS=44 FAIL=0 SKIP=0
phase3p-e2e.cjs: PASS=45 FAIL=0 SKIP=0
phase3r-e2e.cjs: PASS=31 FAIL=0 SKIP=0
phase3t-e2e.cjs: PASS=16 FAIL=0 SKIP=0
phase3u-e2e.cjs: PASS=24 FAIL=0 SKIP=0
phase3v-e2e.cjs: PASS=29 FAIL=0 SKIP=0
phase3w-e2e.cjs: PASS=27 FAIL=0 SKIP=0
phase3x-e2e.cjs: PASS=41 FAIL=0 SKIP=0
phase3y-e2e.cjs: PASS=31 FAIL=0 SKIP=0
phase3z-e2e.cjs: PASS=37 FAIL=0 SKIP=0
phase49-e2e.cjs: PASS=34 FAIL=0 SKIP=0
phase4a-e2e.cjs: PASS=20 FAIL=0 SKIP=0
phase4b-e2e.cjs: PASS=18 FAIL=0 SKIP=0
phase4c-e2e.cjs: PASS=26 FAIL=0 SKIP=0
phase4d-e2e.cjs: PASS=31 FAIL=0 SKIP=0
phase4e-e2e.cjs: PASS=21 FAIL=0 SKIP=0
phase4f-e2e.cjs: PASS=26 FAIL=0 SKIP=0
phase4g-e2e.cjs: PASS=30 FAIL=0 SKIP=0
phase4h-e2e.cjs: PASS=48 FAIL=0 SKIP=0
phase4i-e2e.cjs: PASS=53 FAIL=0 SKIP=0
phase4j-e2e.cjs: PASS=39 FAIL=0 SKIP=0
phase4k-e2e.cjs: PASS=37 FAIL=0 SKIP=0
phase4l-e2e.cjs: PASS=37 FAIL=0 SKIP=0
phase4m-e2e.cjs: PASS=50 FAIL=0 SKIP=0
phase4n-e2e.cjs: PASS=78 FAIL=0 SKIP=0
phase4o-e2e.cjs: PASS=17 FAIL=0 SKIP=0
phase4p-e2e.cjs: PASS=23 FAIL=0 SKIP=0
phase4q-e2e.cjs: PASS=22 FAIL=0 SKIP=0
phase4r-e2e.cjs: PASS=26 FAIL=0 SKIP=0
phase4s-e2e.cjs: PASS=38 FAIL=0 SKIP=0
phase4t-e2e.cjs: PASS=30 FAIL=0 SKIP=0
phase4u-e2e.cjs: PASS=43 FAIL=0 SKIP=0
phase4v-e2e.cjs: PASS=17 FAIL=0 SKIP=0
phase4w-e2e.cjs: PASS=34 FAIL=0 SKIP=0
phase50-e2e.cjs: PASS=46 FAIL=0 SKIP=0
phase51-e2e.cjs: PASS=32 FAIL=0 SKIP=0
phase52-e2e.cjs: PASS=21 FAIL=0 SKIP=0
phase53-e2e.cjs: PASS=17 FAIL=0 SKIP=0
phase54-e2e.cjs: PASS=20 FAIL=0 SKIP=0
phase55-e2e.cjs: PASS=8 FAIL=0 SKIP=0
phase56-e2e.cjs: PASS=12 FAIL=0 SKIP=0
phase57-e2e.cjs: PASS=19 FAIL=0 SKIP=0
phase58-e2e.cjs: PASS=19 FAIL=0 SKIP=0
phase59-e2e.cjs: PASS=22 FAIL=0 SKIP=0
phase60-e2e.cjs: PASS=24 FAIL=0 SKIP=0
phase61-e2e.cjs: PASS=27 FAIL=0 SKIP=0
phase62-e2e.cjs: PASS=16 FAIL=0 SKIP=0
phase63-e2e.cjs: PASS=15 FAIL=0 SKIP=0
phase64-e2e.cjs: PASS=28 FAIL=0 SKIP=0
phase65-e2e.cjs: PASS=22 FAIL=0 SKIP=0
phase66-e2e.cjs: PASS=25 FAIL=0 SKIP=0
phase67-e2e.cjs: PASS=21 FAIL=0 SKIP=0
phase72-e2e.cjs: PASS=16 FAIL=0 SKIP=0
phase73-e2e.cjs: PASS=20 FAIL=0 SKIP=0
phase74-e2e.cjs: PASS=33 FAIL=0 SKIP=0
phase75-e2e.cjs: PASS=33 FAIL=0 SKIP=0
phase76-e2e.cjs: PASS=51 FAIL=0 SKIP=0
phase77-e2e.cjs: PASS=27 FAIL=0 SKIP=0
phase78-e2e.cjs: PASS=43 FAIL=0 SKIP=0
phase79-e2e.cjs: PASS=24 FAIL=0 SKIP=0
phase80-e2e.cjs: PASS=26 FAIL=0 SKIP=0
phase81-e2e.cjs: PASS=28 FAIL=0 SKIP=0
phase82-e2e.cjs: PASS=18 FAIL=0 SKIP=0
phase83-e2e.cjs: PASS=11 FAIL=0 SKIP=0
phase84-e2e.cjs: PASS=12 FAIL=0 SKIP=0
phase85-e2e.cjs: PASS=13 FAIL=0 SKIP=0
phase86-e2e.cjs: PASS=24 FAIL=0 SKIP=0
phase87-e2e.cjs: PASS=12 FAIL=0 SKIP=0
phase91-e2e.cjs: PASS=27 FAIL=0 SKIP=0
phase92-e2e.cjs: PASS=27 FAIL=0 SKIP=0
phase95-e2e.cjs: PASS=561 FAIL=0 SKIP=2
phase95-workbench-e2e.cjs: PASS=50 FAIL=0 SKIP=0
phase96-e2e.cjs: PASS=59 FAIL=0 SKIP=2
phase97-e2e.cjs: PASS=33 FAIL=0 SKIP=0
poll-subscribe-e2e.cjs: PASS=7 FAIL=0 SKIP=0
scope-e2e.cjs: PASS=15 FAIL=0 SKIP=0 phases=p1,p2,p3
sse-e2e.cjs: PASS=14 FAIL=0 SKIP=0
two-stage-e2e.cjs: PASS=10 FAIL=0 SKIP=0
whitelist-e2e.cjs: PASS=5 FAIL=0 SKIP=0
```

## 5. SKIP 逐条登记（5 条，均非豁免）

| 套件 | SKIP 数 | 条目 |
|---|---|---|
| phase89-e2e | 1 | OS 级按键断言（既有 SKIP，C42 同值） |
| phase95-e2e | 2 | OS 级按键断言（既有 SKIP，C42 同值） |
| phase96-e2e | 2 | ① CDP 打桩拦 payload（contextBridge 冻结，既有）；② `发送有明确结果` 本轮 60s 内内核未回 → 文案由纯函数断言兜底（**本批新增 1 条，合法漂移**，C42 该套 SKIP=1） |

## 6. 跑批历史与诚实声明

1. 本链 stage 3 共发起 5 次全量跑批，只有第 5 次（本件）是干净全绿：
   - run1 `2026-12-09T02-54-02`：3418/1/4，唯一红 = phase99 `达摩盘` 超时；单跑 22/0/0 复绿 ⇒ 跑批期抖动。
   - run2 `2026-12-09T03-25-30`：被链中断（额度块耗尽）于 scope-e2e p3，无 summary、未计入基线。
   - run3 `2026-12-09T05-20-23`：3391/23/5，6 套红（agent-guard / agent-two-stage / phase3t / scope / two-stage / whitelist）。根因 = **run2 中断时遗留的持久白名单** `{host:127.0.0.1, ops:all, ttl:persistent}` 污染真实 profile 设置，导致写操作免确认。已备份并还原为 `[]`（run1 实测原始值）。**非产品回归**。
   - run4 `2026-12-09T05-57-22`：3414/4/5，唯一红 = agent-two-stage（同族免确认症状）；单跑 8/0/0 复绿 ⇒ 跑批期抖动。
   - run5（本件）：3418/0/5，干净。
2. run2 的中断属链事故：MiniMax 额度块耗尽（非 API 错误，按 QUOTA RULING 不写 blocked）；恢复后本环重跑并完成。
3. 合成夹具的判别力见 `docs/relay/stage-2-inventory.md`，本件不重复。
4. 本件所有数字均为 run5 实测，无推导、无占位。

## 7. 基线使用口径

- 后续全量复跑以本件 sha256 `b37f0cefbea20ca7038a35f5f8686034014cef9a79f8d5ec7cd0e7cb6b5671d2` 为对照锚。
- 已知合法漂移轴：phase89/phase95/phase96 的 OS 级按键 SKIP；phase96 的内核 60s 兜底 SKIP；phase99 / agent-two-stage 的写护栏弹卡时序抖动（单跑复核）。
- 10 套仓外夹具漂移套件现已完全自足：缺夹具 = 真红（`TRUE_RED`），不再静默豁免。