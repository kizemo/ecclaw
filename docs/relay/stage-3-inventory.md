# Stage 3 · C11 验证与门禁（全量 L1）[1130-1449]

> 链：relay-chain-20261130-144912 · link relay-03of04 · 基线 run186 = 3148 PASS / 0 FAIL / 5 SKIP（107 套）
> 输入：`docs/relay/stage-1-inventory.md`（J1–J7）+ `docs/relay/stage-2-inventory.md`（实施与风险 §6）
> 本环：只做验证与归因；产品修复 1 处（stage 2 回归），其余改动全在套件。无 git 写操作。
> 时间：2026-11-30 17:30 (+08)。

## 1. 环境纪律

- 夹具 8897/8898 全程 LISTENING；跑批前无残留 Electron 实例，跑批期间不并行第二实例。
- 全量跑批 `ECCLAW_SANDBOX=1 node tools/run-gui-suites.cjs`（真实 profile 自起沙箱实例 @9238，虚拟桌面）。
- 聚焦跑批 5 轮（run187b–run187f）只在 phase95-e2e 单套件上收敛断言；每轮先 `node --check`。
- 日志：`C:/Temp/ecclaw-verify/run187{b,c,d,e,f}-console.log`、`run188-console.log`、`gui-summary-run18{6,8}.txt`（仓库外）。

## 2. 门禁（最终树实测）

| 门 | 结果 | 证据 |
|---|---|---|
| `pnpm typecheck` | RC=0 | `final-typecheck.log` |
| `pnpm build` | RC=0 | `final-build.log` |
| `node --check tools/suites/phase95-e2e.cjs` | RC=0 | 终端 |
| `git diff --check` | RC=0（仅 LF/CRLF 提示） | `final-diffcheck.log` |
| **全量 L1** | **3175 PASS / 0 FAIL / 4 SKIP · 107 套 · 0 红** | `gui-summary-run188.txt` |
| 新套件 | 0（断言并入既有 phase95-e2e） | git status |
| MCP 工具数 | 27 未变（本环未注册 MCP） | stage 2 同口径 |
| 新增依赖 | 0（package.json / lock 未动） | git status |

## 3. 逐套件 diff vs run186

```
BASE 107 suites / CUR 107 suites
CUR TOTAL: 3175 PASS / 0 FAIL / 4 SKIP
DIFFS:
phase95-e2e.cjs: 503/0/2 -> 529/0/2
phase96-e2e.cjs: 59/0/2 -> 60/0/1
REDS: none
```

- **phase95 +26 PASS**：C11 A（7 条）+ B①–B④（含素材/坐标/漂移守卫）净增断言。
- **phase96 59/2→60/1**：其中一条 SKIP 是「发送有明确结果（内核在跑但 60s 内没回）」的条件跳过；本轮内核在预算内应答 → 转 PASS。与 stage 2/3 改动无交集（phase96 是保活/侧栏浏览器），属环境方差，非回归。
- 其余 105 套逐字一致。

## 4. run187 首轮 10 FAIL 的归因（已全部结案）

1. **产品回归（stage 2 B② 引入）**：`src/views/Workbench.tsx` 的 `collectDropZones()` 用 `[data-group-id]` 成员包围盒时把**被拖标签自己**（跟随指针平移后的 rect）算进本组落点区 → 拖到空白仍命中「本组 members」判成 `self`，标签永远移不出分组。级联 8 条红（成员数 2/4、无未分组素材对、B①/B② 素材、pinned 素材 null）。
   - 修复：`collectDropZones(excludeTabId?)` 过滤 `data-tab-id === excludeTabId` 的成员元素；`resolveDrop` 传入 `tabId`（Workbench.tsx:1330-1356）。修复后 drop-to-blank 正常移出。
2. **断言过期（套件侧）**：两条「被拖者自身不让位（tx = 0）」与 B② 跟随特性冲突 → 改为断言 `tx ≈ 指针位移`（组档/单标签档各一条）。产品语义不变：被拖者跟随、其余让位。
3. **B④ 取证选错对象（套件侧）**：测试量最上方徽标 g1，而让位只作用于相邻 g3；DBG 证明 `g3 translateY(116px)`、`g1 none`。改为量相邻上一枚徽标。

## 5. 收敛过程中的套件加固（后续轮次）

- **遗留分组污染**：`browserTabGroups` 是浅合并键，中断轮次可能把测试分组残留进 settings（本轮见到 93 条 entries / 6 组）→ p142 段前置「无分组」分支不成立（5 条红）。套件在 p142 前新增**每轮环境净化**：逐个徽标 → 面板 → 删除分组 → 确认，直到 `[data-group-chip]` 为 0，并显式断言「遗留分组已清空」；收尾仍按原值还原。
- **B② 归零断言时序**：松手 reset 走 React 提交 + 过渡样式，单次读取会抓到中间值（-156）→ 改为轮询至 `transform` 为 none/单位矩阵。
- **B③ 素材选取**：原用 `c2Slots` 槽位归类，会与异步 panel-snapshot 刷新赛跑（观察到素材 gid 与拖拽时 `data-group-id` 漂移）；且若选中标签条最左组，往左拖是空操作（F===I 本就不让位）。改为按 DOM `data-group-id` 权威取组、跳过「首成员即首个 live 槽位」的组，并加「拖拽期间素材归属未漂移」守卫。终态 `chip=92 expect=92` PASS。

## 6. 写集自证

- `git diff --stat`：9 文件，+509/−27 —— types.ts、browser-host.ts、index.ts、preload/index.ts、Workbench.tsx、tab-groups.ts、browser-detached/main.ts、styles.css、phase95-e2e.cjs。
- 本环相对 stage 2 起点的增量：`Workbench.tsx` drop-zone 剔除被拖者（产品修复）；`phase95-e2e.cjs` 断言收敛与环境净化（套件）。
- 写集外产品码零改动；docs 仅本文件（+ `docs/relay.json` 仅经闸门）。
- 未执行任何 git 写操作（commit/push/tag/stash/checkout 全未执行）。
- 仓库内 `electron/shared/{types,clear-data}.js`、`src/logo_ec.psd` 为历史遗留未跟踪物，非本环产物。

## 7. 残余风险

1. 套件收尾会把原值（含历史残留组）写回 settings → 下一轮仍靠环境净化自洽；若净化路径改动需与 p142 同步。
2. B③ 依赖「存在非最左的 ≥2 成员组」；极端素材不足时该 check 会红而不是 SKIP（目前素材充足，连跑 5 轮稳定）。
3. phase96 条件 SKIP 随内核响应时间波动；SKIP≠回归，红才是门禁。

## 8. Stage 4 输入

- 必读：本文件 + stage 1（J1–J7）+ stage 2（实施/风险）。
- 收尾口径：README §5 追加本轮小节（版本行按现规则递增）、`task.md` 第一百五十六阶段、台账 done、handoff（不提交）。
- 交付物：`docs/relay/stage-4-inventory.md`。

## 9. 编码自检

- 本文件：UTF-8 无 BOM + LF。