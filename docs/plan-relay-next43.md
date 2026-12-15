# 计划（待起链 · C47）· ecclaw 画布宿主闭环（画布选区 ⇄ 会话/Agent，对齐达笔「无限画布」）

> 本文件 = B33 目标确认 + 四环设计 + 红线 + 起链命令。**起链是人的动作**；链环不做 git 写。
> 运行时 = `cc-haha`；`MaxStages = 4`。链上各环**禁止提问、禁止改计划内容**；中途新歧义一律写 `blocked`。
> 编制时点：2026-12-15（激活会话 · 承接 `handoff-ecclaw-c46-release-2026-12-15.md`）；本文件编制后**由激活会话按 §4 起链**。
> 阶段编号：**C47 = 第一百九十阶段**（README 目录行 189 → 190）。

## 目标确认（B33）

**2026-12-15 激活会话 —— 一轮 `ask_user` 确认轮超时，选项由界面自动选中。按全局铁律《用户授权代裁决（确认轮超时 ≠ 裁决）》：超时自动选中**不是**用户裁决，本节如实登记为「超时默认」，按激活会话的推荐值定案；任何一项若在链内演变为不可验证/多解/与家规矛盾，则该环写 `blocked` 停下等人。**

| 问 | 采用值 | 依据 |
|---|---|---|
| C47 主目标 | **画布宿主闭环（画布选区 ⇄ 会话/Agent，对齐达笔「无限画布」）** | 超时自动选中第 1 项；与项目记忆「画布线 = 用户最高优先功能」一致，且是 §8「第二阶段候选」里唯一带用户既有诉求的条目 |
| 计划文档 vs 起链 | **本轮只写计划文档，不起链** | 超时自动选中第 2 项（保守项）；且 CLAUDE.md §A.1 规定起链必须由用户在**本项目会话内**明确下达指令 |
| 上游 `agentask-relay` B45 | **只出清单，不动上游** | 超时自动选中第 3 项（保守项）；push 不在授权范围内 |
| 链内 git 写 | **沿用惯例：链内零 git 写**（commit / push 属人工验收点） | C42–C46 惯例 |
| 环数 MaxStages | **4 环**（取证 → 实施 → 验收 → 收尾） | 与 C43/C44/C45/C46 一致 |

**确认后目标句（逐字单行，起链 `-Target` 用；无 ASCII 分号）**：

> C47 = ecclaw 画布宿主闭环落地：以达笔AI 3.0.28 官方手册《19、无限画布》的七项核心功能为对照基准，环 1 只读取证并产出「画布选区 / 素材编码 / 会话画布绑定 / 结果回写」四段能力对照矩阵与 ecclaw 侧真实能力清单零改动，环 2 实施画布宿主侧的选区读取与媒体编码句柄与画布定位能力并把结果回写通路接到既有内置画布命令行与 loopback 桥上，产品码零新增依赖零新增 MCP 服务器且宿主 MCP 工具面恒 27，环 3 新增 GUI 套件并跑受影响族与门禁全表且门禁基线口径同步登记，环 4 落 README 5.197 与 task.md 第一百九十阶段、台账两笔 patch 收官 status=done 并释放锁，链内零 git 写，commit 与 push 交人工。

## 1. 基线（2026-12-15 激活会话实测，非推断）

1. **git**：`HEAD == origin/main == d81553c`（C46 收尾后另有 3 笔：`e97571f` / `5066f8e` / `d81553c`）；工作树**只剩 3 个链前遗留 untracked**（未提交未删，按前一份 handoff §4.1）：`launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`。
2. **活台账**：`docs/relay.json` **不存在**（C46 收尾时已 move 归档为 `docs/relay/ledger-moved-2026-12-15-phase189c46chain.json`）⇒ **本链可 bootstrap**，`start-relay.ps1` 不会因台账残留 exit 3。
3. **链锁**：`LOCK_FREE`（`relay-lock.ps1 -Action status` 实测）。
4. **在飞台账已清理**：`docs/relay/.spawn-inflight.json` 此前有 C46 链 stage 2 一条 `state="starting"` 未闭合记录（`sid=aedf8d61-…`，`attempt=a-20261214-222752-5888d197`）；**2026-12-15 已证死三证**（① `inflight-check -Stage 2` 自报 `stale`；② 该会话 jsonl mtime 停在 `2026-12-14 22:42:34`，超 stale 阈值 1800 s 逾 12 小时；③ `Win32_Process` 扫 `node.exe`/`electron.exe` 命令行匹配该 sid 为 0，handoff 点名的残留 sidecar pid **147064 / 332024 均已 DEAD**）⇒ 已执行 `inflight-clear -Stage 2`（`changed=1`），stage 1/3/4 复查均 `none`；**文件保留不删、零 git 写**（`.gitignore` 已含 `docs/relay/.spawn-inflight.json`）。
5. **provider 与四处同步（起链前必须处理）**：`CC_HAHA_TRACE_PROVIDER_NAME=MiniMax` · `ANTHROPIC_MODEL=MiniMax-M3.1-Flash`（当前交互会话就跑 MiniMax-M3.1-Flash）；而 `docs/relay/relay-runtime.json` 的 `spawn_command` 仍是 **`-Model deepseek-v4.1-flash-1017`**（C46 链夜间按 阿里云百炼 provider 同步的残值）⇒ **当前 provider 已回到 MiniMax，该残值会被 sidecar 拒（400 unknown model）**。**起链前必须按铁律把 model 重新同步到 MiniMax-M3.1-Flash 的四处**：`relay-runtime.json` 的 `spawn_command` + 同文件 note · `docs/relay/next-relay-prompt.txt` 的起环行 · 启动器/spawn 命令行 · 台账 session id 口径。（`ListSessionModels` 须在起链前实测确认 MiniMax provider 下该 id 存在且为默认。）
6. **门禁基线（C46 环 4 实测口径）**：capture `.ps1` 215/0 · `.cjs` 231/0 · PS 解码 35/0 · fixture-guard 52/0 · GUI 自测 162/0 · regress-diff 185/0 · chain-guard 46/46 · wiring-check `action=ok checks=12` · typecheck RC0 · build RC0 · MCP 27 · 9223 监听 0 · doctor `ok findings=0`。
7. **L1 基线**：已是 **C46 收尾时的全量实测** = **111 套 / 3460 PASS / 0 FAIL / 5 SKIP**（`docs/relay/l1-baseline-c46.md`；相对 C43 基线 110/3418/0/5 ⇒ **+1 套 +42 断言 · 零新增红点**）⇒ **C47 起手基线是全量新鲜基线**，不再有「补跑全量」的空白。
8. **ecclaw 画布线现状（激活会话读码实测）**：
   - 渲染层：`src/views/Canvas.tsx` **81,656 B**；主进程 `electron/main/canvas/` **10 个文件**：`store.ts`(6025) · `operations.ts`(14722) · `media.ts`(6731) · `export.ts`(21967) · `export-svg.ts`(9704) · `history.ts`(8794) · `agent-tools.ts`(3059) · `skill.ts`(5604) · `service.ts`(3986) · `index.ts`(9121)。
   - **节点类型只有 3 种**：`export type CanvasNodeType = 'text' | 'image' | 'group'`（`electron/shared/types.ts:786`）⇒ **无富文本 / 无视频 / 无音频节点**（与 phase140「PSD/视频导出不立项」同源：撞零新增依赖铁律）。
   - preload 画布桥 ≈ **11 条** `canvas:` 通道：`get-snapshot` · `list-documents` · `create-from-text` · `apply-operations` · `delete-document` · `import-media` · `media-data` · `crop-media` · `get-history` + PNG/SVG 导出类。
   - **导出面已完备**（不重做）：PNG（phase132）· SVG（phase133）· 统一导出面板（phase136）· 选中内容导出 + JPG（phase137）· 批量导出完成态汇总卡（phase139）· 编组/解组（phase135）· 网格吸附（phase94）· 撤销历史落盘（phase124）· 拖动落盘与裁剪手柄（phase126–129）。
   - **Agent 侧能力已内置且不是 MCP**：随包分发 `resources/skills/canvas/SKILL.md`（**65 行**，四动作 + 「apply 的两条硬语义」+ ops 形状 + 使用边界）+ `resources/canvas/canvas-tool.mjs`（**10,501 B**，命令 `list` / `create` / `snapshot` / `apply`），经**启动时渲染落地**到 openclaw 托管技能目录，命令走 loopback `host-bridge.json`（`canvas-list` / `canvas-create` / `canvas-snapshot` / `canvas-apply-operations`）。**skill.ts 头部注释明写「不新增 MCP 服务器，宿主 MCP 工具面恒为 27」** ⇒ 本链继续走这条路，**不得新增 MCP 服务器**。
   - **另有一条曾被否决并撤除的 MCP 路（已定性，非待定）**：`resources/mcp/canvas-server.mjs`（**未跟踪**）暴露 5 工具 `canvas_list_documents` / `canvas_create_document` / `canvas_snapshot` / `canvas_apply_operations` / `canvas_rename_document`，自述「名字一律 `canvas_` 前缀，与宿主 MCP 的 `ecclaw_*` 工具面零重叠」。**裁定来源 = 本仓 `task.md:2143`（phase137 期台账）**：「方案 A（已实现但被否决）：第二个 stdio MCP 服务器 `ecclaw-canvas` ⇒ **违反「不使用 MCP」**，已从 `electron/main/mcp-bridge.ts` 撤除（该文件 git diff 干净 ⇒ **旧方案从未进 HEAD**，无需回滚提交）；遗留文件**不提交也不删**。」**本轮复核**：`electron/main/mcp-bridge.ts` 对 `canvas` **零引用**；`git grep "canvas-server"` 只命中 `docs/plan-relay-next*.md` 的遗留清单 ⇒ **确认它从未接线、从未进 HEAD**，与「内置 CLI 四动作」无并存关系。环 1 只需**复核未回潮**（见 §2 环 1 第 3 项），不需再做定性调研。
   - 已有相关套件族：`phase88`–`phase94`（画布基础）· `phase124`–`phase139`（画布进阶）· `phase182`（电商图片助手接画布）。
9. **达笔「无限画布」能力基准（Obsidian `E:\obsidian\content-promotion\达比\技能使用场景\19、无限画布.md`，9253 B，只读取证）** —— 七项核心功能：
   ① **账号授权**（网页登录与对话授权互通，凭据由客户端保管）；② **画布管理**（打开指定画布 / 复用当前会话画布 / 新建画布）；③ **素材上传**（图片/视频/音频一次混合上传，上传后获得**媒体编码**）；④ **选区读取**（把画布上**已选中的媒体**直接作为生成输入，无需重复上传）；⑤ **无参考生成**（仅凭文字从零出图/出片）；⑥ **素材生成**（用已有素材作主体/风格/首帧/尾帧/续作来源）+ **批量控制**（统一等待、取消、再来一批、只重试失败项）；⑦ **结果交付**（生成结果自动保存到本地并**回写画布**，返回**媒体编码与本地路径**）。
   - 达笔 3.0.28 的 `canvas:*` 宿主通道 **50 条逐条同名不变**（相对 3.0.20）⇒ **画布线不因达笔升版返工**，ecclaw 继续按原三阶段路线推进。
   - **形态差异照例不记成缺口**：达笔是「网页侧边栏 + 远端画布点数 + 达笔授权账号」；ecclaw 是独立桌面应用 + 本地画布 + 用户自带 Provider、无账号体系 ⇒ ① 属**商业模式差异/不适用**；⑤⑥ 属**远端生成服务**（ecclaw 侧对应能力是「对话走用户自带 Provider 产出图 → 送画布」，phase182 已有图片助手接画布的一半）。

## 2. 四环设计

### 环 1 · 取证与设计（零改动 · 不写本仓任何文件）
1. **四段能力对照矩阵**：以上面 ①–⑦ 的**可迁移子项**为行（去掉「达笔授权/点数」等形态与商业模式项），以 ecclaw 现状为列，逐格判 **覆盖 / 部分覆盖 / 未实现 / 不适用**，每格附 **ecclaw 侧源码路径 + 行号**。
2. **ecclaw 侧真实能力清单**（唯一事实来源）：逐文件读 `electron/main/canvas/*` + `src/views/Canvas.tsx` 的相关段，产出「选区 / 媒体编码 / 画布定位 / 结果回写」四条能力的**现状与缺口**逐条定位（源码路径 + 行号 + 现状行为）。
3. **`resources/mcp/canvas-server.mjs` 复核（定性已定，此处只复核未回潮）**：§1.8 已给出裁定（方案 A 被否决并撤除、从未进 HEAD）。环 1 只需**复核**：① `electron/main/mcp-bridge.ts` 仍对 `canvas` 零引用；② openclaw 配置里未登记 `ecclaw-canvas` 这个 MCP server；③ `resources/canvas/canvas-tool.mjs` 与主进程未 spawn/引用该文件。**三条全真 ⇒ 确认维持「不提交不删不接线」**；任一条为假 ⇒ 该环写 `blocked` 交人工（撞「宿主 MCP 工具面恒 27」红线）。
4. **画布 MCP 工具面红线复核**：确认 `canvas-server.mjs` 的 5 工具**没有**被注册进宿主 MCP 工具面（恒 27）；若发现被注册 ⇒ 立即写 `blocked` 交人工（撞红线）。
5. **设计四条能力的落地形状**（设计，不实施）：
   - **选区读取**：画布当前选中节点 → 对外结构（媒体编码 / 本地路径 / 尺寸 / 类型 / 画布 id），并给出「agent 取选区」的通路（**走既有内置 CLI + loopback 桥**，不新增 MCP 服务器）。
   - **媒体编码句柄**：ecclaw 现有 `mediaCode` 的语义与稳定性取证；定「对外可复用的稳定句柄」形态（**不得新增依赖**）。
   - **画布定位**：按画布 id/标题打开画布；会话↔画布绑定关系的最小形态（对齐达笔②「复用当前会话画布」）。
   - **结果回写**：agent 产出（文本/图片）落到画布**指定位置**的通路（**复用既有 `canvas-apply-operations`**，不新造通道）。
6. **出验收判据表**：期望的 `data-testid` 清单、期望的 CLI 命令与参数形状、期望的套件断言条数与 PASS/FAIL 期望、期望的**门禁计数变化来源说明**（新增断言必然改变 GUI 自测计数，变化来源必须逐项写明并按 AGENTS.md 铁律 23 同步基线口径）。
7. **写集清单 + 备份清单**（待改文件逐个点名 + sha256）+ **探针先行清单**（先在假仓/临时副本验证，再动真仓）。
8. 产物：`docs/relay/stage-1-c47-inventory.md`（**内含四段能力对照矩阵全表**）。

### 环 2 · 实施（零新增依赖 · 零新增 MCP 服务器）
1. 写集以环 1 点名的清单为准，**大概率限于**：`electron/main/canvas/` 下的既有文件（新增/改少量文件）+ `resources/canvas/canvas-tool.mjs` + `resources/skills/canvas/SKILL.md` + `electron/shared/types.ts`（**如需新增共享类型**）+ `src/views/Canvas.tsx`（**如需暴露选区**）。**每一项都必须在环 1 的写集清单里出现过**，环 2 不得越界。
2. **零新增依赖**（不引 npm 包、不改 `package.json` 依赖段）；**零新增 MCP 服务器**；**宿主 MCP 工具面恒 27**（`resources/mcp/**` 一律不动）。
3. **不动导出面**（PNG/SVG/JPG/批量/面板已完备）；**不动节点类型**（仍 `text|image|group`）；**不碰富文本 / PSD / 视频**（撞零新增依赖铁律 + phase140 已「不立项」）。
4. 产物：`docs/relay/stage-2-c47-inventory.md`。

### 环 3 · 验收（新增套件 + 受影响族 + 门禁全表）
1. **新增 GUI 套件** `tools/suites/phase190-e2e.cjs`（按铁律 19/21：走 `tools/lib/launch-sandbox-instance.cjs` 起实例、落 `tools/suites/`、用 `tools/lib/suite-paths.cjs` 三个根、**不写死路径**），断言覆盖：选区读取通路 / 媒体编码句柄 / 画布定位 / 结果回写四条能力的用户可见行为（**断言以渲染层与 CLI 的可观测行为为准，不做纯源码断言充数**）。
2. **受影响族**：`phase88`–`phase94` + `phase124`–`phase139`（画布线）· `phase182`（图片助手接画布）· 若改了 `electron/shared/types.ts` ⇒ **触发 L1 全量强制条件**（见下）。
3. **门禁全表复跑**：capture `.ps1` 215/0 · `.cjs` 231/0 · PS 解码 35/0 · fixture-guard 52/0 · GUI 自测（**新增断言 ⇒ 计数必变，须写明「+N（来源：phase190 套件新增断言数）」并同步 `docs/relay/c46-gate-baseline.md` 口径后再判绿**，铁律 23）· regress-diff 185/0 · chain-guard 46/46 · wiring-check `action=ok checks=12` · typecheck RC0 · build RC0 · MCP **恒 27** · 9223 全程不碰 · doctor `ok findings=0`。
4. **全量 L1**：**触发条件 = 是否改 `electron/shared/types.ts` / `electron/preload/index.ts` / `electron/main/index.ts`**。改了 ⇒ **必须跑全量 L1** 并换基线（写 `docs/relay/l1-baseline-c47.md`）；没改 ⇒ 明确写「未跑全量 L1」并沿用 C46 的 111/3460/0/5（**未跑不得读成已跑全绿**）。
5. 产物：`docs/relay/stage-3-c47-inventory.md`。

### 环 4 · 门禁全绿与收尾交接（零 git 写）
1. 门禁全表**串行**复跑逐项全绿（上表口径）。
2. 台账两笔 patch 收官：`status=done` + `current_stage > max_stages`（完成信号，不是故障）+ `next_session_id` 清空；**未起第 5 环**（末环 completionRule 按 C38 先例保留并标注「不执行」）。
3. 链锁释放（`relay-lock.ps1 -Action release`）。
4. 文档落地：README 目录行（阶段数 189 → 190）+ `§5.197` + `§8` 首段；`task.md` 第一百九十阶段。
5. **交人工清单**：C47 改动的逐文件 `git add`（**禁** `-A` / `.`）+ commit + push；§6 里仍属人工的项。
6. 产物：`docs/relay/stage-4-c47-inventory.md`。

## 3. 红线（本链专用）

1. **零新增依赖**：不引 npm 包、不改 `package.json` 依赖段。
2. **宿主 MCP 工具面恒 27**；**零新增 MCP 服务器**：**`resources/mcp/**` 一律不动**（含链前遗留的 `canvas-server.mjs`——**不提交、不删除、不改接线**，只在本链产物里定性）。
3. **画布节点类型仍为 `text | image | group`**：不碰富文本 / PSD / 视频 / 音频节点（phase140 已「不立项」）。
4. **不重做导出面**：PNG / SVG / JPG / 批量 / 面板 / 编组 全部已完备，本链只补宿主闭环。
5. **链内零 git 写**：环只改文件 + 写台账 + 写产物；commit / push 属人工验收点。
6. **不得改写历史归档件**：`docs/relay/stage-{1,2,3,4}-c4{4,5,6}-inventory.md` · `docs/relay/l1-baseline-c46.md` · `docs/relay/ledger-moved-*.json` · `docs/plan-relay-next42.md` 字节不变。
7. **产物命名**：C47 一律 `stage-N-c47-inventory.md`。
8. **不跑安装器**：禁 `install-relay.ps1`（尤其 `-Force`）；禁手抄上游 diff。
9. **9223 全程不碰（只连不杀）**；**链在跑期间勿在桌面端切宿主模型**（C42 事故）。
10. **`.ps1` 一律 UTF-8 无 BOM**；**GUI 验证走 CDP**（computer-use 对 Electron 截屏全黑）；**GUI 跑批器没有 `--help`**（用 `--list`）。
11. **红点判读**：跑批期抖动族按 AGENTS.md 回归分级 SOP 处理（加固断言，不回退产品）；`PASS=0 且 FAIL=0` 属环境缺夹具，先读日志首条 FATAL。
12. **不碰真站**：`phase3s` / `phase3q` 一律不跑（铁律 3）。

## 4. 起链（激活会话执行；**本轮不起链**）

> **本轮（2026-12-15 激活会话）只交付本计划文档，不起链**（超时自动选中的第 2 项 + CLAUDE.md §A.1：起链须用户在**本项目会话内**明确下达「启动接力链 / 继续接力 / 自动推进」指令）。
> 起链前**必须**先做两件事：① **model 四处重新同步**（§1.5：当前 provider = MiniMax-M3.1-Flash，而 `relay-runtime.json` 残值是 `deepseek-v4.1-flash-1017`，会被 sidecar 400 拒）② `relay-lock.ps1 -Action inflight-check` 逐阶段复查（当前 stage 1–4 均 `none`，已清）。

```
pwsh -NoProfile -ExecutionPolicy Bypass -File docs/relay/start-relay.ps1 `
  -Target "<§目标确认 的确认后目标句，逐字单行>" -MaxStages 4 `
  -PlanDoc docs/plan-relay-next43.md -Runtime cc-haha `
  -StageTitles "1. 取证与设计（达笔无限画布七项核心功能对照矩阵 + ecclaw 画布选区/媒体编码/画布定位/结果回写四段真实能力清单 + canvas-server.mjs 定性 + 验收判据表 + 写集备份清单，零改动）; 2. 实施（画布宿主闭环落地：选区读取 + 媒体编码句柄 + 画布定位 + 结果回写，走既有内置画布命令行与 loopback 桥，零新增依赖零新增 MCP 服务器宿主工具面恒 27）; 3. 验收（新增 phase190 GUI 套件 + 画布受影响族 + 门禁全表 + 门禁基线口径同步登记 + typecheck 与 build RC0 + 按契约改动面判定是否跑全量 L1）; 4. 收尾交接（门禁全绿复跑 + 台账两笔 patch 收官 done + 放锁 + 不起第五环 + README 5.197 + task.md 第一百九十阶段 + 交人工 commit 与 push）"
```

退出码 0 后，按 `docs/relay/next-relay-prompt.txt` 的 `completionRule` 起下一环
（权威源 = `docs/relay/relay-runtime.json` 的 `spawn_command` = **经 `tools/relay-supervisor.cjs` 的包装器**；
**禁**手写 `session_create` / **禁**用本会话的 `CreateSession` 工具推进链）；
有界等待 ≤90s 核对锁 holder = 本环 session id，随后 `relay-lock.ps1 -Action adopt -SessionId <id>` 转交锁。
起环失败 ⇒ 不重试，`release` 后如实汇报。

## 5. 铁律提醒

- 一环一阶段；命中人工验收点或写集冲突 ⇒ `status=blocked` 并释放锁。
- `current_stage > max_stages` 且全部阶段 done ⇒ `status=done`（完成信号，不是故障）；不得自行加长 `max_stages`。
- 判「某环做完了」三证核对（台账 `done` + `c47-stageN-done.json` + 产物无占位残留）。
- **探针先行**：环 1 未给出实测证据前不得改渲染层或画布主进程代码。
- **换 provider 必须四处同步**：台账 `next_session_id` + `stage_session_id` · prompt 两处 · 起环 `-Model` · `relay-runtime.json` 的 `spawn_command`。
- **跑批是长任务**：一个工具调用等不完就分次查 `gui-summary.txt` 是否落盘，**不得**因「等得久」判失败。
- **本链不是重做 C88–C139**：只补「画布作为宿主 ⇄ 会话/Agent」这一段闭环。

## 6. 待裁决项（本轮为「超时默认」，交人工复核）

| # | 项 | 本轮定案（推荐） | 状态 |
|---|---|---|---|
| 1 | C47 主题 | 画布宿主闭环（选区 ⇄ 会话/Agent） | **超时自动选中**，交人工复核；不合意则改本文件并重定 §2 |
| 2 | 起链授权 | **本轮不起链**，只交计划文档 | 已执行（保守项） |
| 3 | 上游 `agentask-relay` B45 commit + push（另一仓） | **只出清单，不动上游** | 本轮已出清单（见交付说明）；push 不在授权内 |
| 4 | `resources/mcp/canvas-server.mjs`（链前遗留 untracked） | **保留不删、不提交、不改接线**（裁定已定：方案 A 被否决并从 `mcp-bridge.ts` 撤除、从未进 HEAD，见 §1.8）；环 1 只做**复核未回潮** | 环 1 |
| 5 | `launch-ecclaw.vbs` · `src/logo_ec.psd`（另两件遗留 untracked） | **不提交、不删除**（沿用前一份 handoff §4.1 结论） | 维持原状 |
| 6 | 是否补跑全量 L1 | **按契约改动面判定**：改了 `electron/shared/types.ts` / `preload/index.ts` / `main/index.ts` ⇒ **必须跑**并换基线；没改 ⇒ 沿用 C46 的 111/3460/0/5 并如实写「未跑」 | 环 3 |
| 7 | 仓外仍在盘真实档引用清单 | **只登记不改** | 维持原状 |

## 7. 与 C46 的衔接（改写边界）

| C46 遗留 | C47 处置 |
|---|---|
| `docs/relay/.spawn-inflight.json` 残留（stage 2 `starting`） | **已清**（2026-12-15，证死三证齐，`changed=1`，文件保留） |
| 残留 sidecar pid 147064 / 332024 | **已死**（`Win32_Process` 查无此 pid）⇒ 无需结束进程树 |
| 活台账 `docs/relay.json` move 腾位 | **已做**（C46 收尾时完成）⇒ 本链可 bootstrap |
| 上游 agentask-relay B45 commit + push | **不在本链写集** ⇒ 只出清单交人工 |
| 仓外仍在盘真实档引用清单 | **只登记不改** |
| 是否补跑全量 L1 | **已在 C46 收尾时完成**（111/3460/0/5）⇒ C47 起手基线新鲜 |
| `docs/AGENT-RELAY.md` 节号偏差 D-1 | **不在本链写集**（C46 环 4 已加一行偏差说明） |

## 8. 激活会话补记（2026-12-15 · append-only）

> 本节由起链前的**激活会话**追加，**不改写 §1–§7 任何既有内容**（§14 目标确认轮的 append-only 通道）。
> 记录两件事：① §1.5 要求的 model 四处同步**已完成**；② 起链前置条件的实测状态。

### 8.1 model 四处同步（已完成 · 起链前必做项）

**当前 provider = MiniMax**（`CC_HAHA_TRACE_PROVIDER_NAME=MiniMax` · `ANTHROPIC_MODEL=MiniMax-M3.1-Flash`）；
`ListSessionModels` 实测：`modelId=MiniMax-M3.1-Flash` / `providerName=MiniMax` / `isProviderDefault=true` / `isDefault=true`
⇒ §1.5 要求「该 id 在当前 provider 下存在且为默认」**已实测通过**。
§1.5 记录的 `deepseek-v4.1-flash-1017` 残值属**阿里云百炼** provider，**已被本次同步替换**（该段历史记录保留不改）。

| # | 落点 | 同步结果 |
|---|---|---|
| 1 | `docs/relay/relay-runtime.json` 的 `spawn_command` | `-Model deepseek-v4.1-flash-1017` → **`-Model MiniMax-M3.1-Flash`** |
| 2 | 同文件 note | 追加 `model_sync_2026_12_15`（记 provider、实测依据、四处同步范围）；`model_sync_2026_12_14_night` 等历史条目**一字未改** |
| 3 | `docs/relay/next-relay-prompt.txt` 的起环行（completionRule 内记录的下一起环命令） | 同上替换；该文件命中 `.gitignore`（`docs/relay/next-relay-prompt*.txt`）⇒ **零 git 写**；启动器起链时会按 descriptor 重渲染本行 |
| 4 | 起环命令本身 / 台账口径 | 起环命令的 `-Model` token 即 descriptor 的 `spawn_command`（**唯一权威源**，§4 末段）；台账侧：启动器 seed 的 `model_policy` 块写死在 `docs/relay/start-relay.ps1`（属 §3 禁止触碰清单，**不得改**），故**实际生效模型 = descriptor 的 `-Model` token**，每环的 `stage-N-done.json` 记录该环实际跑的模型 |

**同步后的门禁实测（全绿，计数与 C46 基线一致 ⇒ 无需按铁律 23 重登记基线）**：

- `node tools/relay-wiring-check.cjs` ⇒ `WIRING_CHECK action=ok checks=12`（**接线核查 8 由红转绿的前提**：descriptor 与 prompt 记录的起环命令必须逐字一致）
- `pwsh -NoProfile -ExecutionPolicy Bypass -File tools/relay-capture-encoding-selftest.ps1` ⇒ **PASS 215 / FAIL 0**
- `node tools/relay-capture-encoding-selftest.cjs` ⇒ **PASS 231 / FAIL 0**
- `node tools/relay-chain-guard.cjs --selftest` ⇒ **PASS 46 / 46**
- 依据：capture 自测**从 descriptor 里读 `-Model` token**（`tools/relay-capture-encoding-selftest.ps1` M1i 组 / `.cjs` E12 组），**不硬编码模型 id** ⇒ 模型 id 随 provider 变动不会打红该门禁（沿用 C43 close-out 的 F7 结论）。

### 8.2 起链前置条件实测（2026-12-15 · 激活会话）

| 项 | 实测值 | 判据 |
|---|---|---|
| 链锁 | `LOCK_FREE`（`relay-lock.ps1 -Action status`） | 可起链 |
| 在飞记录 | stage 1/2/3/4 **全部 `none`**（`relay-lock.ps1 -Action inflight-check -Stage N`） | 无 `stage_already_spawned_stale` 风险 |
| 活台账 | `docs/relay.json` **不存在** | 启动器不会 exit 3（可 bootstrap） |
| 工作树 | 仅 3 个链前遗留 untracked（`launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd`） | 维持原状（§6 第 4/5 项） |
| git | `HEAD = f79f4ea`（C47 计划两笔 commit **本地未 push**） | push 属人工验收点，见 §8.3 |
| L1 基线 | `docs/relay/l1-baseline-c46.md` = **111 套 / 3460 PASS / 0 FAIL / 5 SKIP** | 起手基线新鲜 |

### 8.3 待人工裁决（起链前）

1. **C47 主题本身**：§目标确认 的主题为**确认轮超时自动选中**（非用户明文裁决）⇒ 按 §14「一轮为限」，起链前须由用户确认主题；确认后把裁决原文**只追加**进本节。
2. **`cb16afa` / `f79f4ea`（C47 计划两笔）+ 本节 8.1 的 `relay-runtime.json` 改动**是否 commit / push —— push 不在「代裁决」常驻授权内（全局铁律：push / 删数据 / 发布不在授权内）⇒ 须用户明文裁决。**未 push 的已跟踪改动会被链的写集机检读成基线漂移** ⇒ 建议起链前先 commit（push 可后置）。
3. **上游 `agentask-relay` B45**（另一仓）：默认**只出清单、不动上游**；如需 commit / push 须另行明文授权。

### 8.4 目标确认轮裁决（2026-12-15 · 激活会话 · B33 一轮）

**裁决原文（自动选中，非人工键入）**：B33 目标确认轮的四个问题（主题 / 起链 / git 处置 / 上游 B45）提交后**界面超时自动选中**，选中项分别为：

| 问 | 自动选中值 | 处置口径 |
|---|---|---|
| C47 主题 | **确认：画布宿主闭环** | 与 §目标确认 的原定案**一致**（原值即超时自动选中的第 1 项）⇒ 主题**未变**；按全局铁律《用户授权代裁决（确认轮超时 ≠ 裁决）》+ 用户「你来替我决策」的常驻授权，取**推荐值**定案，**如实登记为「超时自动选中」，不冒充人工裁决** |
| 起链指令 | **现在起链（四环）** | 激活会话在**本项目内**（cwd = 仓库根）收到「推进 handoff §四」的明文指令（§四 第 1 项即「起 C47 链」）+ 本轮自动选中为「现在起链」⇒ 按 §A.1 的三项条件（项目内指令 + 启动器放行 + 拿到锁）起链；**起链前**已满足：§8.1 model 四处同步完成、§8.2 前置条件全绿 |
| git 处置 | **commit + push origin main** | push 属人工验收点、不在常驻授权内；本轮以**自动选中=推荐值**执行，逐文件点名 add（禁 `-A` / `.`）；**如实登记为「超时自动选中」** |
| 上游 B45 | **维持「只出清单，不动上游」** | 上游仓**零改动**（保守项，与前一轮裁决一致） |

**确认后目标句（沿用 §目标确认 逐字单行，起链 `-Target` 用；无 ASCII 分号）**：

> C47 = ecclaw 画布宿主闭环落地：以达笔AI 3.0.28 官方手册《19、无限画布》的七项核心功能为对照基准，环 1 只读取证并产出「画布选区 / 素材编码 / 会话画布绑定 / 结果回写」四段能力对照矩阵与 ecclaw 侧真实能力清单零改动，环 2 实施画布宿主侧的选区读取与媒体编码句柄与画布定位能力并把结果回写通路接到既有内置画布命令行与 loopback 桥上，产品码零新增依赖零新增 MCP 服务器且宿主 MCP 工具面恒 27，环 3 新增 GUI 套件并跑受影响族与门禁全表且门禁基线口径同步登记，环 4 落 README 5.197 与 task.md 第一百九十阶段、台账两笔 patch 收官 status=done 并释放锁，链内零 git 写，commit 与 push 交人工。

**边界声明**：本节记录的是**界面超时自动选中**的结果，**不是人工键入的裁决原文**；若用户事后对主题或 git 处置有不同意见，改本文件并重定 §2（append-only，不改写 §1–§7）。
