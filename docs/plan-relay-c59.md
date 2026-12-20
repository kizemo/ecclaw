# plan · C59 链：平台包体系扩面（按新协议补齐 1688/douyin/示例包 + 站点匹配接进真实浏览器事件流）

> 编制依据：`handoff-ecclaw-relay-c55-closeout-2026-12-19.md` §8 候选 B3（平台包体系扩面）+ 2026-12-20 盘上只读初查（五包 manifest 现状、`host-service.ts` 调用点、`browser-host.ts` 导航监听）
> 上一链：C58（`relay-chain-20261219-191034`，4 环全 done（环 4 曾 blocked，2026-12-19 根会话解卡收口），Y1–Y4 全成立；终态台账已 move 归档为 `docs/relay/ledger-moved-2026-12-19-phase199c58chain.json`）
> 计划文编号：C59 · 链号待启动器分配 · max_stages **4**

---

## 1. 目标确认（B33）

- **用户明令（逐字）**：`拟定新计划文，然后开始起链执行`（本项目会话内，2026-12-20）。
- **候选与环数裁决（如实记录）**：用户未逐字点名候选；按常驻授权（`feedback_delegate_decisions`）沿用 C56/C57/C58 先例，激活会话代裁「C55 §8 候选 B3 平台包体系扩面」，4 环。**非用户逐字裁决**。
- **起链前置已完成**：C58 终态台账已 move 归档（`docs/relay/ledger-moved-2026-12-19-phase199c58chain.json`，sha256 `522C428A…F9E90`）⇒ 活台账不存在 ⇒ 启动器可 bootstrap。`docs/relay/host-project.txt` **不存在** ⇒ 启动器**不传 `-ExpectedHostProject`**。当前交互会话 = `DeepSeek-Flash`（provider `MiniMax M-Plan`，providerId `dbe517a4-0796-471e-be83-d7c9e2805eba`，周额度）⇒ `docs/relay/relay-runtime.json` 的 spawn_command `-Model DeepSeek-Flash` 已一致，无需改。链锁 `LOCK_FREE`。

---

## 2. 确认后的目标句（`-Target` 逐字）

```
TARGET_C59=在 ecclaw 内推进平台包体系扩面，先取证后有改动、不改既有口径：① 一手普查五个内置平台包（1688 / douyin / ecclaw-observer-demo / ecclaw-writer-demo / taobao）相对新协议（platform-package protocol/loader 校验口径）的缺口，并核站点匹配当前只落在 host 侧调用点、未进入真实浏览器导航事件流的现状，产出逐包缺口清单与最小设计；② 按新协议补齐 1688 / douyin / 两个示例包的声明字段与包内站点知识文档，使 loader 校验通过、每个声明的 docs 路径有可读实体、既有 taobao 包与匹配语义不退化；③ 把站点匹配接进真实浏览器导航事件流（did-navigate / did-navigate-in-page），使真实导航到申报站点能命中对应包、未申报站点不误报，不新增第二个 MCP server、宿主 MCP 工具数恒 27；④ 变更只落各环声明写集、链内零 git 写、零文件删除、零新增依赖、门禁四表旧断言全 PASS、全量 L1 的 SKIP 5 与非额度型红=0 口径不退化（额度型红允许），本链若新增套件或断言须逐条登记新基线与增量理由。
```

---

## 3. 背景与缺口

- C55 §8 登记 B3「平台包体系扩面」；C56 已完成旧 `matchPackages()` 分叉收敛与 1688 docs 悬空治本（见 `docs/relay/stage-4-c56-inventory.md` §0），「按新协议补齐各包 + 站点匹配接进真实浏览器事件流」仍开放。
- 2026-12-20 盘上只读初查（非定论，以环 1 一手取证为准）：
  - `resources/platform-packages/` 五个内置包均在：`1688` · `douyin` · `ecclaw-observer-demo` · `ecclaw-writer-demo` · `taobao`。
  - manifest 现状：`taobao` 三页均带 `docs` / `actions` / `automationActions`；`1688` 两页带 `docs`（实体与内容由环 1 核）、无 `actions`；`douyin` 两页无 `docs` / `actions`；两个 demo 各页无 `docs` / `actions`。
  - 站点匹配现有调用点仅 host 侧：`electron/main/host-service.ts:212` 与 `:242`（`resolveMountForUrl`）；`electron/main/browser-host.ts` 有 `did-navigate` / `did-navigate-in-page` 监听（L851/L876 等），但未做站点匹配 ⇒ 真实导航事件流与平台包匹配尚未打通。
- 价值：平台包是达笔协议对齐面；补齐后「打开站点 → 识别可用包 / 页面知识 / 动作」的链路完整。纯增量、风险中低，延续 C56–C58 链模式。

---

## 4. 判据 Y1–Y4（逐环可验证）

### Y1（环 1 · 取证与设计，零产品改动）
- 一手核 `electron/main/platform-package/{protocol,loader,site-match,mount,adapter}.ts` 的校验/匹配口径与五个内置包（manifest + docs 实体）的逐项缺口：字段缺失、docs 路径是否悬空、actions/automationActions 缺位、版本/索引语义等，给出逐包缺口清单与补齐方案。
- 一手核真实浏览器导航事件流：`browser-host.ts` 的 `did-navigate` / `did-navigate-in-page` 等事件路径、`host-service.ts` 现有 `resolveMountForUrl` 调用点与挂载结果去向，坐实「站点匹配未进入真实浏览器事件流」的最窄接入口与不破既有事件/字段语义的最小方案，含回归验证方式。
- 产出 Y2/Y3 判据草案 + 写集；交付物 `docs/relay/stage-1-c59-inventory.md`；零产品代码改动；探针只写 `C:\Temp`。

### Y2（环 2 · 平台包按新协议补齐）
- 按 Y1 方案在声明写集内补齐 `1688` / `douyin` / `ecclaw-observer-demo` / `ecclaw-writer-demo` 的声明字段与包内站点知识文档（每个 manifest 声明的 docs 路径必须有实体且 `readPackageDoc` 可读）；loader 校验通过的包不退化；`taobao` 与既有匹配语义不变。
- 验证：`platform-package` 既有自测族及相应运行入口全绿；新增断言并入既有相关自测并逐条登记新基线与增量理由；探针证明每个内置包 ok=true、docs 可读。
- 交付物：`docs/relay/stage-2-c59-inventory.md` + 写集内改动。

### Y3（环 3 · 站点匹配接进真实浏览器事件流）
- 按 Y1 方案把 `resolveMountForUrl` 匹配接进真实浏览器导航事件流（`did-navigate` / `did-navigate-in-page`），使真实导航到申报站点能匹配到对应包、未申报站点不误报；不新增第二个 MCP server，不改变既有事件/字段语义。
- 验证：相关自测 / e2e 不退化；新增断言并入既有自测并登记新基线与增量理由；探针复现接前/接后行为。
- 交付物：`docs/relay/stage-3-c59-inventory.md` + 写集内改动。

### Y4（环 4 · 验证与收尾，零产品改动）
- 门禁四表旧断言全 PASS（guard 46/46 · capture .cjs 237/0 · capture .ps1 215/0 · ps-decode 35/0 · wiring `action=ok checks=12`）；装置族 fixture-guard / run-gui-suites-selftest / regress-diff 登记。
- 全量 L1：套件/断言口径不退化（基线 112 套 / 3514 / SKIP 5），**非额度型红 = 0**；额度型红（`aliyun-maas/qwen3.8-max` 月度额度，2026-12-27 重置）允许并标注；新增断言逐条登记新基线。
- `pnpm typecheck` RC=0 · `pnpm build` RC=0；宿主 MCP 工具数恒 27。
- 链尾取样：inflight-check 全 none · 8897/8898/9233 等 LISTEN=0 · electron main=0 · 真实夹具进程=0 · 锁 LOCK_FREE。
- **零 git 写** · **零文件删除** · `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` / `docs/relay/*.ps1` 字节未动。

---

## 5. 写集（各环只允许写自己的）

| 环 | 可写 | 禁写 |
|---|---|---|
| 1 | `docs/relay/stage-1-c59-inventory.md` · `C:\Temp\*` 探针 | 任何产品代码 |
| 2 | `resources/platform-packages/1688/**` · `resources/platform-packages/douyin/**` · `resources/platform-packages/ecclaw-observer-demo/**` · `resources/platform-packages/ecclaw-writer-demo/**` · 既有 platform-package 相关自测（仅加断言）· `docs/relay/c46-gate-baseline.md`（新增断言登记）· `docs/relay/stage-2-c59-inventory.md` | 其它产品目录 · 门禁阈值与白名单 |
| 3 | `electron/main/browser-host.ts` · `electron/main/host-service.ts` · `electron/main/platform-package/*.ts`（以环 1 设计为准，环 3 台账须显式列入）· 既有相关自测（仅加断言）· `docs/relay/c46-gate-baseline.md`（新增断言登记）· `docs/relay/stage-3-c59-inventory.md` | `electron/main/mcp-bridge.ts` 工具注册面 · 其它产品目录 · 门禁阈值与白名单 |
| 4 | `docs/relay/stage-4-c59-inventory.md` · 台账 patch（经闸门） | 一切产品代码（验证环零产品改动） |

**全局红线**：宿主 MCP 工具数**恒 27** · 不新增第二个 MCP server（`resources/mcp/canvas-server.mjs` 已否决方案 A，不提交不删不再评估）· 不删用户数据 · 不改 `docs/AGENT-RELAY.md` / `docs/RELAY-ADAPTATION.md` · 不改 `docs/relay/*.ps1` · 不动历史归档件（`stage-*-c50..c58-inventory.md` 与 `ledger-moved-*.json`）· 链内**零 git 写** · 环内**禁止提问、禁止改计划文**（新歧义照旧写 `blocked`）· 禁 `git add -A` / `git add .` · 禁新增依赖 · 不杀无关进程 · 链自有产物一律用链专属名 `stage-N-c59-inventory.md`。

---

## 6. 环境与基线

- 分支 `main`，HEAD `7bd0c0d`（origin/main 同）；工作区 tracked 干净；历史 untracked 遗留（`launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd` 等）⇒ **链内不要碰**。
- L1 基线（C58 解卡后实测，见 `docs/relay/c58-unblock-2026-12-19.md` §2）：112 套 · 断言总数 **3514** · SKIP **5** · 3499 PASS / 10 FAIL；10 红全是 `aliyun-maas/qwen3.8-max` 月度额度 429（2026-12-27 00:00 +08:00 重置）。
- 门禁基线（C58 收口实跑）：guard 46/46 · capture .cjs 237/0 · capture .ps1 215/0 · ps-decode 35/0 · wiring `action=ok checks=12` · fixture-guard 66/0 · run-gui-suites-selftest 219/0 · regress-diff 185/0 · typecheck/build RC=0 · MCP 27。
- 跑批前置铁律：跑批前必清 **8897/8898 + electron main = 0**；跑批期间禁手工起夹具；跑批器自带夹具子进程回收；门禁四表与全量 L1 **不可并发**。
- 模型：当前交互会话 = `DeepSeek-Flash`（provider `MiniMax M-Plan`，周额度）⇒ `relay-runtime.json` spawn_command `-Model DeepSeek-Flash` 已一致。
- 链树拓扑：**一次性 Windows 计划任务**（`schtasks /create /sc once` → `/run` → ~15 s 后 `/delete`）⇒ 链树脱离桌面会话。
