# C47 阶段 2 实施产物（画布宿主闭环落地）

- 链：`relay-chain-20261215-172652`（tag `[1215-1726]`）
- 本环：`relay-02of04`（`RELAY_STAGE=2`），session `1b73ab52-25f2-4d3e-8013-007a910f6ad6`
- 模型：MiniMax-M3.1-Flash
- 目标（C47）：把达笔 AI 3.0.28《19、无限画布》的七项核心功能，落到 ecclaw 侧的四段能力上——**画布选区读取 / 素材编码句柄 / 画布定位 / 结果回写**；全部走**既有内置画布 CLI + 既有 loopback 宿主桥**；**零新增依赖、零新增 MCP 服务器、宿主 MCP 工具面恒 27**。
- 阶段划分：stage 1 选题取证与设计 → **stage 2 实施（本环）** → stage 3 验收/门禁/L1 → stage 4 收尾。

---

## 一、结论摘要

**四段能力已在本环全部落地并通过编译与构建验证。** 选区从「渲染层 React 私有 state」升级为「主进程内存态 + 可经 CLI 读取」；媒体码从「内部定位符」升级为「可解出素材事实的句柄」；画布定位从「靠人记 documentId」升级为「按会话当前画布解析」；结果回写从「仅文本、位置靠调用方给」升级为「文本批量 + 图片本地文件直接落画布并自动避让落位」。

| 段 | 阶段 1 判定 | 本环之后 |
|---|---|---|
| 画布选区读取 | 未实现（只在 `src/views/Canvas.tsx` 渲染 state 里） | **已实现**：渲染层上报 → IPC → 主进程内存态 → 桥 op → CLI `selection` |
| 素材编码句柄 | 存在但只是内部定位符 | **已实现**：桥 op `canvas-media` → 解析出 path/宽高/字节数（可选 data URL） |
| 画布定位 | 部分（5 个桥 op / 5 条 CLI 命令，无会话→画布绑定） | **已实现**：`selection` 不带 `--documentId` 即读「用户此刻正在看的那张画布」 |
| 结果回写 | 仅文本（图片被系统文件对话框挡住） | **已实现**：CLI `import-media` 给本地路径即可落成图片节点并自动选不重叠落位 |

**红线条数未变**：宿主 MCP 工具面仍为 **27**，`canvas_*` MCP 工具仍为 **0**；`package.json` 依赖段字节未变；未新增任何 npm 依赖；链内 **零 git 写**（未 commit / push / tag / stash / checkout）。

---

## 二、写集与变更清单

写集来源：阶段 1 产物 `docs/relay/stage-1-c47-inventory.md` §5.5 声明的 stage-2 write set（含 sha256 基线）。
**写集 10 个文件在开工前的 sha256 与阶段 1 基线逐一吻合**（树未变），本环改动全部落在写集内。

### 2.1 改动文件（10 改 + 1 新）

| # | 文件 | 改动 | 改前 sha256 | 改后 sha256 |
|---|---|---|---|---|
| 1 | `electron/main/canvas/selection.ts` | **新增文件**：选区纯内存态 | （新文件，无基线） | `4cafa13615bea62c009ab9feccc3fa0dcf4cb86ed3812270272d22128d4126fb` |
| 2 | `electron/shared/types.ts` | 新增 `CanvasSelectionNode` / `CanvasSelectionState` / `CanvasMediaHandle` 三类型；`EcclawApi.canvas` 增 `setSelection` / `getSelection` | `c97c4d5157e5fd4751dffaf3f3299364a890f369bf9ece011eefbd9ac6b24eee` | `823e22b12e9d8a758dcf0491dbc1a9e6516fe000b482250ad7d82954e88f909f` |
| 3 | `electron/main/canvas/media.ts` | 新增导出 `describeMediaFile(mediaCode, includeDataUrl=false)`（复用既有 `readImageSize` / `resolveMediaPath` / `mediaDataUrl`，零新增依赖） | `0f6c5641e5704726068c39ccdb5860c077c73e6f5960b3bbd4a5b4fac2e9b5dd` | `0ee2668288da54167ac6826e792666638f4614a19dd96166f39ce6ec8a8aaaf0` |
| 4 | `electron/main/canvas/service.ts` | 新增 `getCanvasSelectionState` / `resolveCanvasMedia` / `importCanvasMedia`，私有 `pickCanvasSlot` | `842db21f3ab06d869e6004f56b8f1f1f104a3b541bc1e14f062a7a0ec9c260c5` | `09838634c2b815365efe707f670ce2f8c4aaeeb44ee1273afa19d806fa0b3c41` |
| 5 | `electron/main/canvas/index.ts` | 注册 IPC `canvas:set-selection`（→ boolean）、`canvas:get-selection`（→ `CanvasSelectionState \| null`） | `ee83e48db04338abd4fe41d8905409e9ec149ac5b618815be6349b35ea1f935f` | `41dd89b984d2930568dc3a631dee2c16242fb6dce407c846823cadc8f8848971` |
| 6 | `electron/preload/index.ts` | `canvas` 组新增 `setSelection` / `getSelection` 两条通道 | `497f4583f2cdfffa160749b2f2913aad71b81f11bece081fa55d47f98d20d2a7` | `b8bf1e0ba29bb6a97ee7091081e2b05e6e92cc88a45ba783871baf8a5d21e830` |
| 7 | `electron/main/host-bridge.ts` | 新增 **3 个桥 op**（非 MCP 工具）：`canvas-selection` / `canvas-media` / `canvas-import-media`，全部过 `assertCanvasAgentCapabilityEnabled()` | `101fa10df084dd759ca7b943bad7fcd695d2eb3815feb545b1b7c8ced879736e` | `8b9ffb82120af730bcdb9f1411c3353e682f0aded1f55d721f018b47f338acb2` |
| 8 | `resources/canvas/canvas-tool.mjs` | 新增 3 条 CLI 命令 `selection` / `media` / `import-media`；HELP 已更新 | `4eac01165d8a77d6dd196272f54844780d787f97b5a7ea65e9e5f6d1e5d7c1ca` | `e4e18ecfa96a88c593ecd0a8d155e218592624c8adf0d1015d31de64513ee562` |
| 9 | `resources/skills/canvas/SKILL.md` | 补 3 条命令说明、回写做法、使用边界；front-matter description 扩写 | `9fb728aca4db2778d77298450055309ae2280948670ee6657209a684a5b72fe5` | `a9a9f564b49284dd8d318a38f3d299a121cd794cd949f06de3ab3367880c61fd` |
| 10 | `src/views/Canvas.tsx` | 新增选区上报 `useEffect`（`selected` / `doc?.documentId` / `documentId` 变化 → `api.canvas.setSelection(docId, selected)`，失败静默）+ 卸载清空 effect | `4d069b3560969d2d13784cc64b11ffdf4ab810c2143df6bc8ae583f8ae6a71ca` | `2b5c50a6e3163bdd297423777359131797904de7970cf4682afd887adc6d0f40` |
| 11 | `src/api.ts` | re-export `CanvasMediaHandle` / `CanvasSelectionNode` / `CanvasSelectionState` | `be7cca9fd1b71bf3784fc9a879a7fddc17e241118d0946eacfcb9eb16a907870` | `801d9cad97a5a48501c4b93f719769bb276e0524bfd6d4dd11d923c55c2ef452` |

### 2.2 未触碰的基线文件（改后 sha256 仍等于阶段 1 基线）

| 文件 | sha256（改后 == 改前） |
|---|---|
| `resources/mcp/host-server.mjs` | `a663b73c…`（宿主 MCP 工具面 27 的所在文件，**未动**） |
| `electron/main/canvas/agent-tools.ts` | `eb5aa330…`（**未动**） |
| `electron/main/canvas/store.ts` | `9342d838…`（**未动**） |
| `electron/main/mcp-bridge.ts` | `925fd644…`（**未动**） |
| `resources/mcp/canvas-server.mjs` | `8679348e…`（遗留未接线的未跟踪文件，**未动、未删**） |
| `package.json` | `19527ee8…`（**零新增依赖**） |
| `tools/run-gui-suites.cjs` | `63225800…`（**未动**，留给阶段 3 登记新套件） |
| `electron/main/canvas/skill.ts` | `0158f515…`（**未动**） |

### 2.3 新增锚点行号（供阶段 3 探针直接定位）

- `electron/main/canvas/selection.ts:22` `CanvasSelectionSnapshot`；`:40` `setCanvasSelection`；`:54` `getCanvasSelectionSnapshot`；`:59` `clearCanvasSelection`
- `electron/main/canvas/service.ts:151` `getCanvasSelectionState`；`:187` `resolveCanvasMedia`；`:211` `importCanvasMedia`；`:259` `pickCanvasSlot`
- `electron/main/canvas/media.ts:110` `describeMediaFile`
- `electron/main/canvas/index.ts:227` `canvas:set-selection`；`:234` `canvas:get-selection`
- `electron/preload/index.ts:452` `setSelection`；`:455` `getSelection`
- `electron/main/host-bridge.ts:369/378/386` 三个新桥 op（`:367/372/380/388` 为四道 `assertCanvasAgentCapabilityEnabled()` 闸）
- `resources/canvas/canvas-tool.mjs:287/295/307` 三条新 CLI 命令
- `src/views/Canvas.tsx:304` 上报；`:312` 卸载清空
- `electron/shared/types.ts:1132/1150/1166/1575` 三类型与 `EcclawApi` 声明
- `src/api.ts:7/18/19/94/105/106` re-export

---

## 三、四段能力落地明细

### 3.1 画布选区读取

链路：`Canvas.tsx` 的 `selected` 变化 → `api.canvas.setSelection(documentId, nodeIds)`（preload → IPC `canvas:set-selection`）→ 主进程 `electron/main/canvas/selection.ts` 的**纯内存**单槽态 `{ documentId, nodeIds[], updatedAt }` → 桥 op `canvas-selection` → CLI `canvas-tool selection`。

关键语义：
- **只推 id，不推节点详情**：详情由主进程 `getCanvasSelectionState` **从画布文档展开**（读当前 revision 的节点表，剔除已被删掉的 id），避免渲染层与主进程各存一份真相。
- `selection` 不带 `--documentId` = 读**用户此刻正在看的那张画布**的选区；用户没开画布视图 / 没选东西 → 返回**空选区**（不是错误）。
- 选区态**只存内存**，不落盘：用户关掉应用即失效（与阶段 1 登记的"读的是主进程内存里最近一次选区上报"一致）。
- 渲染层上报**失败静默**（`.catch(() => {})`）：选区上报不得因 IPC 异常打断画布交互。

### 3.2 素材编码句柄

链路：CLI `canvas-tool media --documentId <id> --mediaCode <code>` → 桥 op `canvas-media` → `service.ts:187 resolveCanvasMedia` → `media.ts:110 describeMediaFile` → 返回 `{ mediaCode, fileName, filePath, width, height, bytes }`。

关键语义：
- **默认不给 data URL**（避免把二进制灌进上下文），确需像素时加 `--dataUrl`。
- **媒体码是文档作用域**（`<documentId>/<fileName>`）：跨文档的码**被拒**（`resolveCanvasMedia` 校验 documentId 一致）。
- 复用既有 `resolveMediaPath` / `readImageSize` / `mediaDataUrl`，**零新增依赖**。

### 3.3 画布定位

`canvas-tool selection`（不带 `--documentId`）由主进程按**当前会话打开的画布**解析 documentId；没有会话画布 → 返回空选区而非报错。
这补上了阶段 1 记录的缺口：「有 5 个桥 op / 5 条 CLI 命令，但**没有会话→画布绑定**」。

### 3.4 结果回写

- **文本**：既有 `apply` 的 `upsertNodes`（`position` 由调用方给）。
- **图片**：新增 `canvas-tool import-media --documentId <id> --file <path> [--x <y>]` → 桥 op `canvas-import-media` → `service.ts:211 importCanvasMedia`：
  1. 复用既有 `importMediaFile` 把本地图片写进画布媒体目录，取回 `mediaCode`；
  2. 走既有 `applyCanvasOperations`（**带幂等键与乐观锁**）在画布上落一个 `image` 节点；
  3. 不给 `--x/--y` 时，`service.ts:259 pickCanvasSlot` 挑一个**不与既有顶层节点重叠**的落位（既有顶层节点包围盒下沿 + 24）。

**登记不修的已知缺口（阶段 1 已识别，本环未修）**：经 CLI/桥写进画布的改动**不进界面的撤销栈**（撤销栈由界面侧写入）。这是**设计口径**，不是缺陷，本环不动。

---

## 四、实测证据（本环亲自跑出来的）

| 证据 | 命令 | 结果 |
|---|---|---|
| 主进程类型检查 | `npx tsc -p tsconfig.node.json --noEmit` | **RC 0** |
| 渲染层类型检查 | `npx tsc -p tsconfig.web.json --noEmit` | **RC 0** |
| 打包构建 | `npm run build`（electron-vite） | **RC 0**（main 687.61 kB / preload 13.62 kB / renderer 通过） |
| CLI 帮助自检 | `node resources/canvas/canvas-tool.mjs help` | 新三条命令（`selection` / `media` / `import-media`）**已出现在帮助里** |
| 宿主 MCP 工具面 | `resources/mcp/host-server.mjs` 中 `ecclaw_*` 计数 | **27**（`canvas_*` = **0**）；该文件 hash `a663b73c…` 未变 |
| 写集守卫 | `node tools/relay-chain-guard.cjs writeset --ledger=docs/relay.json --stage=2 --exempt-file=docs/relay/c47-baseline-untracked.txt` | **`WRITESET_OK mode=cumulative stage=2 checked=16 exempt=4 ignored=0`（rc=0）** |
| 工作树形态 | `git status --porcelain --untracked-files=all` | **仅** 10 个 `M`（全在写集）+ 新 `electron/main/canvas/selection.ts`；其余 untracked 为阶段 1 产物与 4 个既有遗留文件（`docs/relay.json`、`launch-ecclaw.vbs`、`resources/mcp/canvas-server.mjs`、`src/logo_ec.psd`） |

**守卫命令的 `--mode` 口径说明**：`--mode=current` 会把阶段 1 自己产出的文件判红（那些文件属于阶段 1 的写集），**按设计如此**；本环用 `cumulative` 口径（累加到阶段 1 的写集之上），故 rc=0。

---

## 五、门禁计数变化来源登记（按家规 23）

阶段 1 §6.5 预登记：本环改动了 `electron/preload/index.ts` 与 `electron/shared/types.ts` ⇒ **命中「必须跑全量 L1 并换基线」**。

| 项 | 阶段 1 计划 | 本环实际 | 说明 |
|---|---|---|---|
| 新增 testid | 至多 1 个（§6.4） | **0 个（零新增）** | 选区上报走既有 React state + 既有 IPC 通道，未新增任何界面元素；阶段 3 **断言不得新增 testid 依赖** |
| 新增 GUI 套件 | 1 个（`tools/suites/phase190-e2e.cjs`） | **0 个** | 套件登记属阶段 3 写集（`tools/run-gui-suites.cjs` 本环**未动**） |
| SELF 计数 | 111 → 112 | 待阶段 3 实测 | 阶段 3 登记后回填 |
| L1 基线 | 111 suites / 3460 PASS / 0 FAIL / 5 SKIP（C46） | **须换基线，不得沿用** | 本环动了 preload + shared types ⇒ 阶段 3 必须跑**全量 L1** 并落 `docs/relay/l1-baseline-c47.md` |
| 门禁断言总表 | 门禁表须同步 | 待阶段 3 | 阶段 3 须把本文件的「断言来源」并入门禁 |

**门禁计数变化来源（阶段 3 需登记进门禁表）**：本环改动落在 `electron/preload/index.ts`（渲染进程可用的桥面）与 `electron/shared/types.ts`（类型契约）——这两处属于「产品契约面」，按家规 23 属于**必须跑全量 L1 并换基线**的来源。故阶段 3 **不得**沿用 C46 的 111/3460/0/5。

---

## 六、红线自检

| 铁律 | 本环自检 | 证据 |
|---|---|---|
| 零新增依赖 | ✅ | `package.json` sha256 `19527ee8…` 未变；新增代码只 import `node:fs` 与仓内既有模块 |
| 零新增 MCP 服务器 | ✅ | `electron/main/mcp-bridge.ts` 未动（`925fd644…`）；`resources/mcp/host-server.mjs` 未动（`a663b73c…`），`ecclaw_*` 仍 27、`canvas_*` 仍 0；新能力全部走 **loopback 宿主桥 + 内置 CLI** |
| 节点类型不变 | ✅ | `text` / `image` / `group` 三值未动；新增节点类型仅为既有 `image` |
| 导出面不动 | ✅ | `export.ts` / `export-svg.ts` 未在写集内、未改动 |
| 链内零 git 写 | ✅ | 未执行 commit / push / tag / stash / checkout / reset / clean |
| 不删用户文件 | ✅ | 本环**未删除任何文件**（`resources/mcp/canvas-server.mjs` 等遗留文件原样保留） |
| 不越写集 | ✅ | 写集守卫 `WRITESET_OK`（rc=0） |
| 临时产物位置 | ✅ | 无临时文件落仓内/家目录；如需备份只落 `C:/Temp/ecclaw-verify/c47-backup`（全局规则 C） |
| 链内不提问 | ✅ | 本环无 `ask_user`、无人工等待 |

---

## 七、已知缺口与「登记不修」项

| 项 | 口径 | 处置 |
|---|---|---|
| CLI/桥写入不进界面撤销栈 | 撤销栈由界面侧写入，桥侧写入不入栈 | **登记不修**（阶段 1 已识别） |
| 媒体码仍是文档作用域 | `<documentId>/<fileName>`，裁剪路径会派生新码 | **登记不修**：改码格式会波及既有落盘与裁剪派生逻辑，本环不动 |
| 选区只存内存 | 关应用即失效 | **设计如此**：选区本就是"用户此刻的瞬时状态" |
| 选区只推 id | 详情从文档展开，剔除已删节点 | **设计如此**：单一真相源在画布文档 |
| `resources/mcp/canvas-server.mjs` | 遗留未接线的未跟踪文件 | **不提交、不删除、不接线**（阶段 1 已 4/4 复核定性） |

---

## 八、证据分档

**已验证（本环亲自实测）**
- 四段能力的代码落地（§2.3 锚点行号均实测命中）
- 类型检查 RC 0（node + web 两套 tsconfig）
- `npm run build` RC 0
- CLI help 列出三条新命令
- 宿主 MCP 工具面 27 / `canvas_*` 0（hash 未变）
- 写集守卫 `WRITESET_OK`（rc=0，cumulative 口径）
- 写集 10 文件改前 sha256 == 阶段 1 基线（逐一吻合）
- 8 个「不得触碰」文件改后 sha256 == 改前
- `git status` 形态符合预期

**推断（设计推理，未在真机上跑过完整交互）**
- 「用户在画布视图选中节点 → CLI `selection` 能读到」这条端到端路径：链路各段（上报 / IPC / 内存态 / 桥 / CLI）已逐段落地且编译通过，但**真机端到端未跑**（GUI 回归属阶段 3）
- `import-media` 的「自动避让落位」在真实文档上的效果：算法已实现（包围盒下沿 + 24），**未在真画布上验证**
- `media` 解出的宽高/字节数：`readImageSize` 是既有函数，本环复用未单独测

**未验证（留给阶段 3 / 真机）**
- 真机 GUI 端到端（选区上报→CLI 读出）
- 新套件 `tools/suites/phase190-e2e.cjs`（尚未创建）
- 门禁全表 + 受影响族 + **全量 L1** 与换基线
- 「Agent 画布能力（内置）」开关关着时三条新命令被拒绝的行为

---

## 九、留给阶段 3 的验收 / 探针清单

**必做（阶段 3 写集）**
1. 新建 `tools/suites/phase190-e2e.cjs`，登记进 `tools/run-gui-suites.cjs` 的 SELF 表（SELF 14→15，合计 111→112），并**同步门禁断言计数**（只改断言，不回退产品）。
2. 跑**画布受影响族**：`phase88`（画布视图）、`phase92-gui`、`phase124-gui`；再跑门禁全表。
3. 跑**全量 L1** 并**换基线**：落 `docs/relay/l1-baseline-c47.md`；**不得沿用 C46 的 111/3460/0/5**。
4. 新套件期望断言（4 组 × 6 ≈ 24 条，以实测为准）：
   - G1 选区：上报→`selection` 读出；空选区不是错误；跨文档选区为空
   - G2 媒体：`media` 解出 path/宽高/字节；默认无 dataUrl；`--dataUrl` 才给；跨文档 mediaCode 被拒
   - G3 定位：不带 `--documentId` 读会话画布；无会话画布 → 空
   - G4 回写：`import-media` 落 image 节点并给出 `mediaCode` + `position`；不给 x/y 时落位不与既有顶层节点重叠
   - 铁律断言：**宿主 MCP 工具数仍 27**；`canvas_*` MCP 工具仍 0；**节点类型仍 `text|image|group`**；**`package.json` 依赖段字节不变**
   - 开关断言：Agent 画布能力关着 → 三条命令被拒

**探针先行**（阶段 1 §7 已列，本环未跑）：先探针确认新命令在真机 CLI 上的实际返回形状，再据实写断言，**不要照抄本文档的形状描述**。

---

## 十、偏离记录

- **D-1** 阶段 1 声明的 stage-2 写集里含 `docs/relay/c47-stage2-append.json`，但**阶段 2 已在阶段 1 的 `append_stage` 里声明完毕**（ledger 已有 stage 2 = pending），故本环**不需要**再 append ⇒ 该文件**未创建**。台账只提交「done」补丁。
- **D-2** 写集守卫必须用 `--mode=cumulative`；`--mode=current` 会把阶段 1 的产物判红（属阶段 1 写集，按设计如此）。已在 §4 登记口径。
- **D-3** testid **零新增**（阶段 1 允许至多 1 个）。本环不新增任何界面元素，故阶段 3 断言**不得依赖新 testid**。

## 十一、人工待办

1. **commit / push**：链内零 git 写，10 个改动文件 + 1 个新文件 + 本产物与台账补丁**均未入库**，需人工提交（Conventional Commits）。
2. **L1 基线切换**与发布：阶段 3 换基线后，若要发版需人工裁决版本号与发布流程。
3. `resources/mcp/canvas-server.mjs` 等遗留未跟踪文件：是否清理**由人决定**，本链不删。
