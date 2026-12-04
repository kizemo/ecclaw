# C23 · Stage 2 —— 卡 A 实施（回放支持分页取满）

> 链 `relay-chain-20261204-002630` · 标签 `[1204-0026]` · 环 2/5（relay-02of05）· session `8b58acd2-5f86-43ef-a312-29b3a6aacf43` · 2026-12-04 00:5x
> 台账起点核验：`status=running`、`current_stage=2`、`max_stages=5` ✓；锁 00:52 `LOCK_RENEWED`（holder=本环）。
> C22 同名产物已归档为 `stage-2-c22-inventory.md`（复制不删原件）后再覆盖本文件。
> 写集纪律：产品码**仅** 2 文件（卡 A），卡 B 零触碰（分环归因）；无 git 写、未删文件、未提问。

## 1. 改动清单（按环 1 §1.2 表格逐字执行 · 2 文件 3 处）

| # | 文件:行 | 改动 | 状态 |
|---|---|---|---|
| 1 | `electron/main/host-events.ts` L409 | 钳点 `Math.min(Math.max(filter.limit ?? 200, 1), 2000)` → `…, 50000)`（默认 200 不变） | ✓ |
| 2 | `electron/main/host-events.ts` L403 注释 | 「默认 200、上限 2000」→「默认 200、上限 50000」 | ✓ |
| 3 | `resources/mcp/host-server.mjs` L424 schema description | 「最多返回多少条（默认 200，上限 2000）」→「最多返回多少条（默认 200，上限 50000；再大语料用 sinceSeq 游标分页取满）」；字段不增不减、`additionalProperties:false` 未动 | ✓ |

- `git status` 核对：产品码改动 = `electron/main/host-events.ts` + `resources/mcp/host-server.mjs` 两文件，无其它产品/套件/跑批器/`.ps1` 触碰。
- 残留核查：两文件 grep `2000` 已无回放钳点相关命中（host-server.mjs 余下 3 处为 sleep(2000)/timeoutMs/maxChars，属别工具别语义，未动）。
- 不新增参数（sinceSeq/untilSeq 游标本已存在）；返回保持数组形态；`ecclaw_events_since` 的 500 钳未动。

## 2. 验收实测（全部真实跑批，非推演）

### 2.1 编译面门禁

- `pnpm typecheck`：RC0（tsc node + web 两个 tsconfig，无错误输出）。
- `pnpm build`：成功（`✓ built`，renderer 产物正常落 out/）。

### 2.2 phase3r-e2e 单跑（沙箱 REAL 族 · 跑批器 preflight 自起夹具）

命令：`ECCLAW_LOG_DIR=C:/Temp/ecclaw-verify/c23-stage2 node tools/run-gui-suites.cjs phase3r`

**结果：`phase3r-e2e.cjs: PASS=31 FAIL=0 SKIP=0`（ALL: 31/0/0，0 红）** —— C22 基线为 30/1（C2 红），本轮转绿且**断言一字未改**（31 条全数保持）。

关键断言原文摘录（日志 `C:/Temp/ecclaw-verify/c23-stage2/gui-phase3r-e2e.log`）：

- **C2**（本卡验收锚点）：`PASS · C2 summary kinds=[approval] 的 total 与单类条数一致 · total=2330 vs 回放单类=2330` —— total（全量语义，未改）与回放取满条数对账成立。
- **B3**（并集公式两体制自洽）：`PASS · 并集 7294 条 vs 上限内期望 7294（单类 2330+4964，全量 2330+4964，回放上限 未触顶）` —— 取满后 replayCap=Infinity 分支如环 1 推演生效。
- **C1**：`PASS · byKind={"approval":2330}`；**C3**：`PASS · 全量 {"observe":4964,"approval":2330,"page":3001} vs 逐类一致`。
- **A1**：`PASS · MCP 工具数 = 27`（红线「恒 27」实测在证）。

语料现值：approval=2330（C22 时 2234，自然增长），距 50000 上限余量 ~21.5×，环 1 登记的已知边界（单类 >50000 再红）未触发。

### 2.3 跑批环境观察（如实登记）

- preflight 判 8898 `state=fresh action=started pid=55468`：C22 遗留夹具（pid 294180）已不在位（自然退出，非本环所杀——本环未 kill 任何进程），preflight 按既有逻辑自起新夹具，未违「保留不动」裁决（无可保留对象）；8897 未触。
- 9223 未碰（跑批器自起 9238 真实 profile 沙箱实例，跑完自停）；ZERO/缺段/豁免/SKIP_HEAVY 全 0。

## 3. 红线自查（本环）

- 写集 = 授权 2 文件 ✓；MCP 恒 27（A1 实测）✓；零新增依赖（package.json 未触）✓；断言零放宽、零新建套件文件（tools/ 未触）✓；`.ps1` 零字节 ✓；无 git 写 ✓；未删文件 ✓（归档为复制）；8897/9223 未触 ✓；未提问 ✓。

## 4. 交给环 3（卡 B 实施）

1. 按环 1 `stage-1-inventory.md` §2.3 表格执行（5 文件 · 双通道格式隔离）：`src/App.tsx`（按钮 + answer 第 4 参）→ `electron/preload/index.ts`（respondApproval 代理，先 grep 定位精确行）→ `electron/shared/types.ts`（签名同步）→ `electron/main/index.ts` L653 → `electron/main/write-guard.ts`（resolveWriteApproval 第 4 参 + allowSite format 选项，plain 规则判定 + 非 plain 回落对象）。
2. 按钮文本逐字 `允许并信任本页面`（approval-watcher L85 精确匹配要求）；语义 = approve + persistent + 旧格式字符串落盘。
3. 卡 A 两文件本环**严禁回改**（分环归因）；select 默认值、「允许」「拒绝」按钮、scope-e2e 操作对象、clear/guard_remove 链路不动。
4. 验收：沙箱单跑 `whitelist-e2e` 应 **5/0**（当前 1/4）；同族 `scope-e2e`（注意 REAL_PHASE_PLANS 三段 p1/p2/p3）与 `agent-guard-e2e` 不得转红；`pnpm typecheck`/`pnpm build` RC0（types.ts 在编译面）。
5. 台账两笔（append_stage 先行——stages 数组现有 2 条，先 append 环 3 条目再标 done）；产物 `docs/relay/stage-3-inventory.md`；归档 C22 同名产物 `stage-3-c22-inventory.md`（复制不删）后再覆盖；日志建议落 `C:/Temp/ecclaw-verify/c23-stage3/`。
6. 跑批前注意 8898 夹具现为 preflight 自起（pid 55468 世代），跑批器会自行判 fresh/复用；实测与方案不符 ⇒ 如实记录，授权写集内无法自洽 ⇒ blocked。
