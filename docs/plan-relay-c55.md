# plan · C55 链：达笔「平台技能包（platform-packages）」同构最小体系

> 编制依据：`handoff-ecclaw-relay-c54-chainexternal-2026-12-18.md`（C54 链外收尾 · 台账已归档 · 起链位已腾空）· 逆向底账 `docs/逆向分析-dabi-vs-openclaw.md` §3.4/§4/§6 · 增量台账记忆 `ecclaw_dabi_3028_delta.md` · 宿主契约矩阵 `docs/dabi-宿主契约-覆盖矩阵-2026-11-02.md`
> 上一链：C54（`relay-chain-20261218-183916`，5 环全 done，判词 Y1–Y8 全成立，commit `b50abf6` 已 push）
> 计划文编号：C55 · 链号待启动器分配（形如 `relay-chain-2026MMDD-HHMMSS`）· max_stages **4**

---

## 1. 目标确认（B33）

- **用户明令（逐字）**：`开下一条接力链。` + `开接力链列出候选任务前，请使用非技术语言告知，在逆向达笔的整体任务中，当前的进度达到了多少百分比？`
- **用户已授权候选与环数**：见下方「候选与环数裁决」一节。
- **确认后的目标句（`-Target` 逐字使用，见 §2）**。
- **候选与环数裁决（必须如实理解）**：候选 **A 平台技能包体系** 与 **4 环** 是**确认轮超时自动选中**（用户未在时限内作答，界面返回「自动选中」），**不是用户逐字裁决**；依项目既有常驻授权「超时自动选中按默认项推进、如实记录」处理。用户对本链的**明确指令只有「开下一条接力链」这一句**；「逆向达笔整体进度约 60%」的口径说明已在本会话先行给出。
- **起链前置于本节**：`docs/relay.json` 已于 2026-12-18 22:52 由 C54 链外会话 **move 归档**到 `docs/relay/ledger-moved-2026-12-18-phase195c54chain.json`（sha256 前后不变 `F2B7AE…86CD3`）⇒ 活台账不存在 ⇒ 启动器可 bootstrap，起链位已腾空。

---

## 2. 确认后的目标句（`-Target` 逐字）

```
在 ecclaw 内实现达笔「平台技能包（platform-packages）」的同构最小体系：① 定义与达笔同构的包协议（manifest + pages + 站点知识文档 docs + 运行时入口 + 站点匹配 match/matchPriority）；② 落地 1 个真实包（淘宝/天猫：含包内站点知识文档与至少 1 个可执行动作）；③ 站点匹配驱动能力挂载（打开某站点自动挂载对应包的动作，且不新增宿主 MCP 工具面，宿主工具数恒 27）；④ 变更只落各环声明写集、链内零 git 写、门禁四表旧断言全 PASS、全量 L1 的 SKIP 与非额度型红口径不退化（额度型红允许），本链若新增套件或断言须逐条登记新基线与增量理由。
```

---

## 3. 背景与缺口（为什么是这条链）

- 达笔**最大的自研资产**是平台技能包体系：站点匹配（`match` / `matchPriority`）驱动按站点挂载能力，页面描述（`pages`）把「后台怎么操作」写成知识文档注入 agent，而不是硬编码；包从 OSS 分发、带版本渠道与灰度回滚。
- ecclaw 现状：**该体系为零**（`src/`、`electron/`、`resources/` 全域无 `platform-packages` 包协议实现；`tool-contract` 亦无）。
- 反向对照：ecclaw 已具备且**不得破坏**的既有强项 = 宿主 MCP 工具面**恒 27**（仓库铁律）· 内置技能 + 内置 CLI 路线（画布 Agent 能力走 `resources/skills/canvas/SKILL.md` + `resources/canvas/canvas-tool.mjs` 走 loopback，**不是**第二个 MCP server）· 店铺登录态 profile/partition 机制。
- 因此本链的包能力**必须走「技能 + CLI / 本地包」路线**，不得新增 MCP 工具、不得新增常驻子进程协议层。

---

## 4. 判据 Y1–Y4（逐环，可验证）

### Y1（环 1 · 取证与设计，零产品改动）
- 对达笔包协议做**一手取证**（不是抄旧文）：从本机达笔安装态 `AppData/Roaming/com.dabiai.desktop/platform-packages/`（17 个 `runtime.cjs`）与 `D:/Program Files/dabi/resources/` 取样，产出**包协议字段级清单**（manifest 必填/选填、`pages[].id/path/type/docs`、`sites`、`match` / `matchPriority` 的真实取值域与优先级规则、工具注册形态、`tool-contract` 的敏感字段边界写法）。
- 产出**同构最小规范**：ecclaw 侧包协议字段表 + 与达笔的**差异表**（哪些照抄、哪些因本地优先/零新增依赖而简化、哪些不做）。
- 产出**淘宝包的内容边界**：站点知识文档写什么、动作粒度多细、如何在**不新增 MCP 工具**的前提下暴露。
- 产出本链**判据草案**（Y2/Y3/Y4 的量化口径）。
- 交付物：`docs/relay/stage-1-c55-inventory.md`；**零产品代码改动**；探针只写 `C:\Temp`。

### Y2（环 2 · 协议最小实现）
- 实现 `electron/main/platform-package/`（新目录）与包协议加载器：能读一份**符合自定同构规范**的包（manifest + pages + docs + 动作声明），并把「站点匹配 → 挂载动作集合」这一步做成**纯函数 + 可单测**的判定。
- 站点匹配语义与达笔一致：**优先级高者优先**、未匹配时不挂任何东西（fail-closed，不猜）。
- **宿主工具面恒 27**：本环结束时 `rg` 级核对宿主 MCP 工具数仍为 27，且**未引入第二个 MCP server**。
- 交付物：`docs/relay/stage-2-c55-inventory.md` + 声明写集内的实现文件 + 单测（并入既有相关套件，不新建重复套件）。

### Y3（环 3 · 真实包落地 + 端到端）
- 落地**淘宝/天猫包**：至少 1 个包目录，含包 manifest、页面描述、站点知识文档、至少 1 个可执行动作。
- 端到端坐实：给定一个淘宝后台 URL → 站点匹配判定命中 → 对应动作集合被挂载且可执行；给定一个非淘宝 URL → **不挂载**（负例同样是判据）。
- 动作执行**复用既有能力**（浏览器宿主 `browser-host` / 画布 / 内置 CLI 路线），**不新增 MCP 工具**。
- 交付物：`docs/relay/stage-3-c55-inventory.md` + 包目录 + 声明写集内的实现/资源文件 + e2e 套件（并入既有相关套件族）。

### Y4（环 4 · 验证与收尾）
- 门禁四表旧断言**全 PASS**（guard / capture / ps-decode / wiring），本链**新增或改动**的断言逐条登记（表 + 增量理由）。
- 全量 L1：套件与断言口径**不退化**，SKIP 5 保持，**非额度型红 = 0**；额度型红（`aliyun-maas/qwen3.8-max` 月度额度）允许并在产物中标注；本链新增套件/断言**逐条登记新基线**。
- `pnpm typecheck` RC=0 · `pnpm build` RC=0。
- 链尾取样：inflight-check 全 none · 8897/8898 LISTEN=0 · electron main=0 · 真实夹具进程=0 · 锁 LOCK_FREE。
- **零 git 写**（无 commit/push/tag/stash/checkout）、**零文件删除**、`docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` / `docs/relay/*.ps1` **字节未动**。

---

## 5. 写集（各环只允许写自己的）

| 环 | 可写 | 禁写 |
|---|---|---|
| 1 | `docs/relay/stage-1-c55-inventory.md` · `C:\Temp\*` 探针 | 任何产品代码 |
| 2 | `electron/main/platform-package/**`（新） · `electron/shared/types.ts`（仅加包协议类型） · 既有相关单测/套件文件（仅加断言） · `docs/relay/stage-2-c55-inventory.md` | `electron/main/mcp-bridge.ts` 的工具注册面 · 其它产品目录 |
| 3 | `resources/platform-packages/**`（新） · 环 2 写集的追加部分 · 既有相关 e2e 套件（仅加断言） · `docs/relay/stage-3-c55-inventory.md` | 同上 |
| 4 | `docs/relay/stage-4-c55-inventory.md` · 台账 patch（经闸门） | 一切产品代码（验证环零产品改动） |

**全局红线**：宿主 MCP 工具数**恒 27**（链内任何时刻不得变）· 不新增第二个 MCP server（`resources/mcp/canvas-server.mjs` 是已否决方案 A，**不提交不删也不再评估**）· 不删用户数据 · 不改 `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` · 不改 `docs/relay/*.ps1` · 不动历史归档件（`stage-*-c5{0,1,2,3,4}-inventory.md` 与 `ledger-moved-*.json`）· 链内**零 git 写** · 环内**禁止提问、禁止改计划文**（新歧义照旧写 `blocked`）。

---

## 6. 环境与基线

- 分支 `main`，HEAD `b50abf6`（C54 已 push）；工作区仍有未提交的 `README.md` / `task.md` 改动 —— **链内不要碰**。
- L1 基线（C54 环 4 两轮实测）：112 套 · 断言总数 **3512** · SKIP **5** · 尾部 `=== ALL: 3497 PASS / 10 FAIL / 5 SKIP (2 suites red) ===`；10 红全是 `aliyun-maas/qwen3.8-max` 月度额度 429（2026-12-27 00:00 +08:00 重置）。
- 跑批前置铁律：跑批前必清 **8897/8898 + electron main = 0**；跑批期间禁手工起夹具；跑批器现已自带夹具子进程回收（C54 修好）。
- 额度：遇 429 用 `feedback_relay_429_recover` 配方（判 failed → prompt 头改回本阶段 → 显式 `--session-id` → 先 acquire 再 spawn）。
- 链树拓扑：**一次性 Windows 计划任务**（`schtasks /create /sc once` → `/run` → 8–12 秒后 `/delete`）⇒ 链不随桌面会话退出（记忆铁律：链树不能挂桌面会话）。
