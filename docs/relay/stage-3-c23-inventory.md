# C23 环 3 产物 — 卡 B 实施（票据终态推进 + 白名单持久化落盘）

> 链 relay-chain-20261204-002630 · 环 3/5 · session 7ab2d98e-5323-47a3-9007-0a920114443e · 2026-12-04
> 依据：环 1 `stage-1-inventory.md` §2.3 修复表（5 文件 · 双通道格式隔离）+ 环 2 next_stage_hint。
> C22 同名产物已归档为 `stage-3-c22-inventory.md`（复制不删）后覆盖本文件。

## 1. 改动清单（5 文件 · 全部按 §2.3 表格执行 · 零偏差）

| # | 文件 | 实际改动 |
|---|---|---|
| 1 | `src/App.tsx` | ① L386-388 `answer` 加可选第 4 参 `legacyTrust?: boolean`，透传 `api.host.respondApproval(id, approved, scope, legacyTrust)`；② L711-713「允许」按钮后追加专用按钮 `<button className="primary" onClick={() => void answer(req.id, true, 'persistent', true)}>允许并信任本页面</button>`（文本逐字，满足 approval-watcher L85 `textContent.trim()===want` 精确匹配） |
| 2 | `electron/preload/index.ts` | L236-237 `respondApproval` 代理加可选第 4 参 `legacyTrust?: boolean`，invoke 第 5 实参 `legacyTrust === true` |
| 3 | `electron/shared/types.ts` | L1352-1353 `respondApproval` 签名同步（`legacyTrust?: boolean`）+ 注释注明用途 |
| 4 | `electron/main/index.ts` | L650-654 IPC `host:write-approval-respond` handler 加第 5 参 → `resolveWriteApproval(id, approved, scope ?? 'once', legacyTrust === true)` |
| 5 | `electron/main/write-guard.ts` | ① `allowSite`（L285-）opts 加 `format?: 'string'\|'rule'`（缺省 = 原对象格式，现行为零变化）：plain 判定 `match==='domain' ∧ ops==='all' ∧ ttl==='persistent' ∧ !path`；`format='string'` 且 plain → 读盘上 **raw 原样** 追加 host 字符串（`[...(Array.isArray(raw)?raw:[]), host]`）；非 plain 即使传 'string' 也回落对象；去重仍按规范化 `sameRule` 判。② `resolveWriteApproval`（L537-）加第 4 参 `legacyTrust = false`；approved ∧ scope≠'once' 时 `allowSite(url, {...scopeRule(...), ...(legacyTrust ? {format:'string' as const} : {})})` |

**不动**（逐字执行环 2 hint 禁令）：select 默认 `'once'`、既有「允许」「拒绝」按钮、`clear`/`guard_remove` 链路、`scopeRule` 映射、读取端 `writeGuardAllowlist`（原生双格式兼容，无需改）、卡 A 文件（`host-events.ts` / `host-server.mjs` 本环零触碰——工作区里它们的未提交改动是环 2 遗留，分环归因清晰）。

## 2. 实测验收（真跑取证，非推演）

| 项 | 结果 | 对照 |
|---|---|---|
| `pnpm typecheck` | RC0（两个 tsconfig） | types.ts 在编译面 ⇒ 必跑项 ✅ |
| `pnpm build` | success（main 659.36 kB / preload 12.97 kB / renderer 1434.11 kB） | ✅ |
| **whitelist-e2e 沙箱单跑** | **5 PASS / 0 FAIL / 0 SKIP** | C22 基线 1/4 ⇒ **卡 B 四缺陷全部转绿** ✅ |
| scope-e2e（REAL p1/p2/p3） | p1 6/0 + p2 4/0 + p3 5/0 = **15/0** | L273「persistent 已落盘为对象条目」保持绿 ⇒ **双通道格式隔离实证成立** ✅ |
| agent-guard-e2e | **7/0** | want='允许' 精确匹配与新按钮不冲突 ✅ |

- whitelist-e2e 五断言逐条：①首次 pending+approvalId（原绿）②票据终态 executed 且计数 +1（按钮→watcher CLICKED→resolveWriteApproval→runner 执行）③`wl.includes('127.0.0.1')` 字符串落盘 ④二次点击直接 executed 不弹卡（isSiteAllowed 经规范化读取端放行）⑤计数再 +1。
- 命令：`ECCLAW_LOG_DIR=C:/Temp/ecclaw-verify/c23-stage3 node tools/run-gui-suites.cjs whitelist` 及 `... scope agent-guard`。
- 日志：`C:/Temp/ecclaw-verify/c23-stage3/`（gui-whitelist-e2e.log、gui-scope-e2e.log、gui-agent-guard-e2e.log、gui-run-scope.json、gui-summary.txt、fixture-generation.json、fixture-8897.err.log）。
- 跑批器隔离两次打印「已还原写操作白名单（防跨套件污染）」⇒ snapshot/restore 机制生效，真实 profile 未被本环残留污染。
- 夹具/端口：8897 preflight 自起（pid 70744，第二跑 restarted pid 22012）；9238 真实 profile 沙箱实例由 runner 自起自停；8898 本跑未涉及、9223 未触；**无任何 kill**。

## 3. 边界与残余风险（如实登记）

1. **去重跳过边界**：若盘上 raw 已有等价规则（对象形式），`sameRule` 去重会跳过写入 ⇒ raw 不会追加字符串（该 profile 状态下 whitelist-e2e ③ 会红）。当前真实 profile 实测为空 `[]`（本环两跑均然），未触发；runner snapshot/restore 保证跨套件顺序隔离。此为环 1 §2.3 方案原文语义（「去重仍按规范化 sameRule 判」），非本环引入。
2. **双格式并存**：历史对象条目与新字符串条目可并存于同一数组；读取端 L240-257 原生兼容，信任可视化经规范化渲染同形。环 1 已判残余风险低，本环实测（scope p1-p3 + whitelist 交叉跑）无异常。
3. **新按钮全局出现**：所有 pending 卡都多一个 primary 按钮；文本精确匹配族套件（'允许'/'拒绝'）实测不冲突（agent-guard 7/0）；人工 UI 属增量、可整体回退。
4. **写集扩展授权**：`src/App.tsx` + preload + types 超出计划字面「electron/main」——沿用环 1 §2.4 已记录的授权论证（B33 Q2「全链授权产品码修复」+ 红线「仅限修复所必需文件」为行为清单非目录清单），本环在该授权内执行，留人工复盘；改动全增量（默认路径零行为变化）。

## 4. 红线自查（本环）

MCP 工具数恒 27（`host-server.mjs` 零触碰）✓；零新增依赖（package.json 未动）✓；断言零放宽、套件文件零编辑（whitelist/scope/agent-guard/watcher 原文未动）✓；零新建套件 ✓；无 git 写（全部改动在未提交工作区，`git status` 复核 = 5 个授权文件 + 环 2 遗留 2 文件 + docs/relay 产物）✓；未删文件（归档 = 复制）✓；未提问 ✓；8897/8898 夹具未杀 ✓。

## 5. 交给环 4（实测对拍 + 全量 L1 立新基线）

1. 门禁自测：跑批器 **142/0**、差分器 **72/0**（C22 口径逐字不变）。
2. `pnpm typecheck` / `pnpm build` RC0 重跑留证（本环已过，环 4 按章程再证）。
3. **全量 L1**（107 套，日志落 `C:/Temp/ecclaw-verify/c23-stage4/l1/`）：预期 **FAIL 6 → 1**——C22 基线 3196/6/4 中 5 条产品红（phase3r C2 1 条已由环 2 修 + whitelist 4 条已由本环修）应全绿；余 1 条 = poll-subscribe P3 脆弱取样锚点（C22 裁定「非产品泄漏」，仅满负载/积压复红，**环 5 负责加固**）——本轮若复红如实记录即可，不属环 4 修范围；若 P3 未复红则 FAIL=0。可比口径 ≈3266/6/4（7 套 ENV_MISS 系仓外夹具缺失 −70 PASS，与本链无关）。
4. 差分器对拍 vs C22 基线（run191 谱系）：**新增红必须 0**；phase3r 预期 30/1→31/0、whitelist 预期 1/4→5/0。
5. 红线复核：MCP 恒 27、零新增依赖、断言零放宽、零新建套件、门禁阈值不动、`.ps1` 不动。
6. 台账两笔（**append 先行**——stages 数组现有 3 条目）；产物 `stage-4-inventory.md`；**先归档 C22 同名产物 `stage-4-c22-inventory.md`（复制不删）再覆盖**。
7. 实测与预期不符（whitelist 全量下仍红 / 出现新族红 / 差分器报新增红）⇒ 逐字记录；授权写集内无法自洽 ⇒ blocked。本环改动文件清单（供环 4 归因）：`src/App.tsx`、`electron/preload/index.ts`、`electron/shared/types.ts`、`electron/main/index.ts`、`electron/main/write-guard.ts`（环 2：`electron/main/host-events.ts`、`resources/mcp/host-server.mjs`）。
