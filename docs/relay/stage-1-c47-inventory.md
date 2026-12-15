# C47 环 1 · 取证与设计（画布宿主闭环 · 四段能力对照矩阵）

- 链 ID：`relay-chain-20261215-172652` · 链标签 `[1215-1726]`
- 环次：`relay-01of04`（stage 1）· session `8b19e4c5-b075-4e19-b513-51c8735717b9`
- 目标批次：`docs/plan-relay-next43.md`（C47）· 阶段数 4 · 计划文档 §2 环 1
- 产物：`docs/relay/stage-1-c47-inventory.md`（本件）· 同名落点 `docs/relay/stage-1-inventory.md`（台账 `ledger_docs` 登记路径）
- **本环零改动**：产品码（`electron/` `src/` `resources/`）· 工具码（`tools/`）· 门禁脚本（`docs/relay/*.ps1`）**一个字节未动**
- **链内零 git 写**：本环只落盘本产物 + 台账补丁 + 下一环 prompt
- 上一链同路径产物（C43 环 1）**已复制归档**为 `docs/relay/stage-1-c43-inventory.md`（原件未删、未改写，沿用 C43 环 1 归档惯例）

---

## §0 结论摘要

1. **达笔七项核心功能里，可迁移子项共 9 条**（去掉「达笔授权 / 画布点数」等形态与商业模式项）。逐条对拍 ecclaw 现状：**覆盖 2 · 部分覆盖 4 · 未实现 2 · 不适用 1**。
2. **ecclaw 侧四段能力现状**（逐行读码，见 §3）：
   - **画布选区读取 = 未实现**。选区只活在渲染层 React state（`src/views/Canvas.tsx:214`），由 `onSelectionChange`（`:1275-1281`）写入，**从不进任何 IPC / 宿主桥 / CLI**；
   - **媒体编码句柄 = 部分可用**。`mediaCode` 真实存在且**内容寻址**（`electron/main/canvas/media.ts:70-77`），但**文档作用域**（`<documentId>/<fileName>`）且**无任何命令能把它解析成路径/尺寸/字节数**；
   - **画布定位 = 部分覆盖**。agent 可 `list` → `snapshot`，但**无「当前会话画布」绑定**、**无 title→id 直达**、**无 UI 聚焦**；
   - **结果回写 = 文本可 / 图片不可**。`canvas-apply-operations` 已支持 `upsertNodes` 带 `position`（**文本回写现成**），但**图片回写无路径**（`canvas:import-media` 是系统文件对话框）。
3. **`resources/mcp/canvas-server.mjs` 未回潮（4 条实测全绿）**：MCP 桥对 `canvas` **零引用** · openclaw 配置**只登记 `ecclaw-host` 一个 server** · `canvas-server.mjs` 在 `electron/ resources/ src/ tools/` **零引用**（仅历史文档提及）⇒ **维持「不提交、不删除、不接线」**。
4. **宿主 MCP 工具面实测恒 27**：`resources/mcp/host-server.mjs` 的 `name: 'ecclaw_*'` 声明**逐条清点 = 27**，**无 `canvas_*` 工具** ⇒ 红线未破。
5. **阶段 2 落地方案 = 「1 条渲染层推送 + 2 条 preload 通道 + 2 个宿主桥 op + 3 条 CLI 命令」**，**零新增依赖 · 零新增 MCP 服务器 · 宿主桥 op 不是 MCP 工具（MCP 面恒 27 不受影响）**。
6. **副作用（必须提前登记）**：方案**必然改动 `electron/preload/index.ts` 与 `electron/shared/types.ts`** ⇒ 按计划 §2 环 3 第 4 条**触发「必须跑全量 L1 并换基线」**。阶段 3 **不得**沿用 C46 的 111/3460/0/5 冒充已跑。
7. **已知缺口（本链不修，防越界）**：CLI/宿主桥写入**不进撤销栈**（历史由渲染层 `canvas:save-history` 写，`electron/preload/index.ts:421-422`）。

---

## §1 基线与本环实测

| 项 | 实测值 | 来源 |
|---|---|---|
| 台账 | `status=running` `current_stage=1` `max_stages=4` `stages=0` | `relay-ledger.ps1 -Action status`（sha256 `87D6A8E8…A953E`） |
| 链锁 | `LOCK_STATE state=LIVE holder=8b19e4c5-b075-4e19-b513-51c8735717b9 stage=1 ttl_s=5400` | `relay-lock.ps1 -Action status` |
| git | `HEAD=9d2c01430704a05e858d1085d596fe83c2eed8d7` | `git rev-parse HEAD` |
| 工作树 | 仅 4 项 untracked：`docs/relay.json`（活台账）· `launch-ecclaw.vbs` · `resources/mcp/canvas-server.mjs` · `src/logo_ec.psd` | `git status --porcelain --untracked-files=all` |
| 门禁基线 | capture PS 215/0 · capture CJS 231/0 · PS 解码 35/0 · fixture-guard 52/0 · GUI 自测 162/0 · regress-diff 185/0 · chain-guard 46/46 · wiring `action=ok checks=12` · typecheck RC0 · build RC0 · MCP 27 · 9223 = 0 · doctor `ok findings=0` | `docs/relay/c46-gate-baseline.md`（C46 环 3/环 4 实测，**本环未复跑**） |
| L1 基线 | **111 套 / 3460 PASS / 0 FAIL / 5 SKIP** | `docs/relay/l1-baseline-c46.md`（沿用，**本环未复跑**） |
| 达笔基准 | 《19、无限画布》七项核心功能（Obsidian `达比/技能使用场景/19、无限画布.md`，9,253 B，只读） | 计划 §1.9 + 本环复读原文 |

> **本环未复跑任何门禁**（只读取证环，零改动）⇒ 上表门禁/L1 数值**全部为沿用值**，不是本环实测。阶段 3/4 必须逐项实跑。

---

## §2 达笔七项核心功能 → ecclaw 覆盖对照矩阵

行 = 达笔七项里的**可迁移子项**（去掉「达笔授权 / 画布点数」等形态与商业模式项）；列 = ecclaw 现状判定 + 源码路径行号。

| # | 达笔能力（子项） | ecclaw 判定 | ecclaw 侧证据（路径:行） | 缺口一句话 |
|---|---|---|---|---|
| ① | **账号授权**（网页登录 ⇄ 对话授权互通） | **不适用** | ecclaw 无账号体系（用户自带 Provider），授权落在 `electron/main/openclaw-config.ts` 的 provider 配置 | 形态/商业模式差异，不记缺口 |
| ②-a | **画布管理 · 打开指定画布**（按链接/编码） | **部分覆盖** | CLI `snapshot --documentId`（`resources/canvas/canvas-tool.mjs:249-255`）· 桥 `canvas-snapshot`（`electron/main/host-bridge.ts:351-353`）· UI 打开按 id（`src/views/Canvas.tsx:458-491`） | agent 能**读**不能**开/聚焦 UI**；无 title→id 直达命令 |
| ②-b | **画布管理 · 复用当前会话画布** | **未实现** | 无「会话↔画布」绑定：UI 侧只有 `canvasDocId`（`src/App.tsx:256`、`:488`、`:640`），**不通知主进程** | agent 不知道用户当下在看哪张画布 |
| ②-c | **画布管理 · 新建画布** | **覆盖** | CLI `create`（`canvas-tool.mjs:240-248`）· 桥 `canvas-create`（`host-bridge.ts:343-350`）· `createCanvasDocument`（`electron/main/canvas/service.ts:34`） | — |
| ③-a | **素材上传**（图片/视频/音频混合上传，无文件数限制） | **部分覆盖** | 仅图片、单文件：`importMediaFile`（`electron/main/canvas/media.ts:63`）· 入口是**系统文件对话框**（`electron/main/canvas/index.ts:66-77`） | 无「给路径即上传」通路 ⇒ **agent 产出的图片无法进画布**（④/⑦ 的根因） |
| ③-b | **素材上传后获得媒体编码** | **覆盖** | `mediaCode`（`electron/shared/types.ts:1117`，格式注释 `:818`）· 生成点 `media.ts:70-77` · 裁剪派生新码 `media.ts:174` | 编码**文档作用域**（`<documentId>/<fileName>`），无跨文档稳定句柄 |
| ④ | **选区读取**（已选中媒体直接作为生成输入，无需重复上传） | **未实现** | 选区只在渲染层：`const [selected, setSelected] = useState<string[]>([])`（`src/views/Canvas.tsx:214`）· 唯一写入口 `onSelectionChange`（`:1275-1281`）· **无任何 IPC 携带选区** | agent 无法知道用户选了什么 |
| ⑤ | **无参考生成**（仅凭文字从零出图/出片） | **不适用**（形态差异） | 远端生成服务；ecclaw 侧对应 = 对话走用户自带 Provider 产出图 → 送画布（`electron/main/browser-image-assistant.ts:210-273` 为既有先例） | 本链只补「产出后回写」这一段 |
| ⑥-a | **素材生成**（已有素材作主体/风格/首帧/尾帧/续作来源） | **部分覆盖** | 图片助手接画布已有（`phase182` 套件 `tools/suites/phase182-image-assistant-e2e.cjs`）· 但素材**取自浏览器/磁盘**，取自**画布选区**无通路 | 依赖 ④ 打通 |
| ⑥-b | **批量控制**（统一等待 / 取消 / 再来一批 / 只重试失败项） | **未实现** | 远端任务编排；ecclaw 侧无对应任务队列 | 属远端服务能力，本链不立项 |
| ⑦ | **结果交付**（结果存本地 + **回写画布** + 返回**媒体编码与本地路径**） | **部分覆盖** | **文本回写已现成**：桥 `canvas-apply-operations`（`host-bridge.ts:354-362`）+ `upsertNodes` 带 `position`（`electron/main/canvas/operations.ts:160-177`、`types.ts:844`）· **图片回写无路径**（③-a）· 导出只返回**路径不返回 mediaCode**（`electron/main/canvas/export.ts:523`、`export-svg.ts:236`） | 「回写 + 媒体编码 + 本地路径」三件套只成立 1/3 |

**判定合计**：覆盖 **2**（②-c、③-b）· 部分覆盖 **4**（②-a、③-a、⑥-a、⑦）· 未实现 **3**（②-b、④、⑥-b）· 不适用 **2**（①、⑤）。
（③④ 之外，⑥-b 属远端服务编排，与①⑤同性质。）

---

## §3 ecclaw 侧四段真实能力清单（唯一事实来源：逐行读码）

### 3.1 画布选区读取 —— **未实现**

| 现状 | 证据 |
|---|---|
| 选区状态声明 | `src/views/Canvas.tsx:214` `const [selected, setSelected] = useState<string[]>([])`（形状 = **节点 id 字符串数组**） |
| 镜像 ref | `src/views/Canvas.tsx:268` `selectedRef` · 同步 effect `:291-293` |
| 边选区 | `src/views/Canvas.tsx:216` `selectedEdgeIds` |
| 派生量 | `selectedImageNode` `:588-592` · `selectedGroup` `:782-785` · `selectedGroups` `:901-904` · `groupable` `:898` |
| **唯一用户交互写入口** | `onSelectionChange` `src/views/Canvas.tsx:1275-1281`（点击 / 框选 / 多选 / 编组选择全走它）· 挂载 `:1985` |
| 程序化写 | 载入重置 `:467` · 编组后选中新组 `:861` · 解组保留 `:892` |
| **选区从不进 IPC** | 视图对 `window.*` 的使用全是 DOM 语义（`clearTimeout/setTimeout/addEventListener/window.confirm`），**无 `ipcRenderer.send`、无推送订阅**；preload 画布通道清单里**没有任何一条携带选区**（`electron/preload/index.ts:394-450`） |
| 选区唯一“外泄”路径 | 导出范围：`exportNodeIds` `src/views/Canvas.tsx:1068-1071` 在 scope=`selected` 时返回 `selected`，作为 `nodeIds` 传给 `exportPng`（`:1096`）/ `exportSvg`（`:1169`） |

**缺口**：没有任何通道让主进程/宿主桥/CLI 知道「用户此刻选中了哪些节点」。

### 3.2 素材编码（媒体编码句柄） —— **部分可用**

| 现状 | 证据 |
|---|---|
| 类型 | `CanvasNodeData.mediaCode?: string` `electron/shared/types.ts:821` · `CanvasMediaInfo.mediaCode: string` `types.ts:1117` |
| 格式 | `<documentId>/<fileName>`（`types.ts:818`、`:1116`） |
| 生成 | `electron/main/canvas/media.ts:77` `const mediaCode = \`${documentId}/${fileName}\`` · 文件名 = 内容 sha1 前 16 位 + 扩展名（`media.ts:70-71`）⇒ **内容寻址**（同文档内同字节 ⇒ 同码） |
| 裁剪派生 | `media.ts:174`（裁剪产出**新** mediaCode ⇒ 句柄按节点实例区分） |
| 落盘位置 | `<appData>/canvas/<documentId>/media/<sha1><ext>`（`media.ts:72-75` + `electron/main/canvas/store.ts:38`） |
| 节点只存引用 | 节点/文档里**不存绝对路径、不存 dataUrl**（`types.ts:1123-1124`；`store.ts:122-128` 落盘 JSON） |
| 路径反解 | `resolveMediaPath` `media.ts:37-45`（主进程内可用） |

**缺口**：agent 侧**无任何命令**能把 mediaCode 解析成（本地路径 / 尺寸 / 字节数 / dataURL）；编码**跨文档不通用**（前缀含 documentId）；无「媒体编码 → 素材」的对话级引用（达笔 `用媒体Code：HY58yJDa` 那种）。

### 3.3 画布定位 —— **部分覆盖**

| 现状 | 证据 |
|---|---|
| UI 侧当前画布 | `src/App.tsx:256` `canvasDocId` state · `:488` 赋值 · `:640` 传给 `<CanvasView documentId=…>` |
| 视图侧 | prop `documentId` `src/views/Canvas.tsx:189` · 当前文档 id `currentDocId` `:1485` · 标题 state `:229`（快照回填 `:464`）· 按 id 打开 `loadDoc` `:458-491` |
| 文档清单 | `listCanvasDocuments` `electron/main/canvas/service.ts:55` · 元数据 `documentId/title/revision/nodeCount/updatedAt`（`types.ts:992`） |
| CLI | `list`（`canvas-tool.mjs:235-239`）· `create` · `snapshot` · `apply` · `rename`（`canvas-tool.mjs:275-283`）—— **共 5 条命令** |
| 宿主桥 op | `canvas-list` / `canvas-create` / `canvas-snapshot` / `canvas-apply-operations` / `canvas-rename`（`electron/main/host-bridge.ts:338/343/351/354/363`），**每个都过 `assertCanvasAgentCapabilityEnabled()`**（`electron/main/canvas/agent-tools.ts:78`） |

**缺口**：① 无「当前会话画布」概念（UI 打开的画布**不通知**主进程）；② 无 title→id 直达命令（agent 只能自己 `list` 后人工匹配）；③ 无「打开/聚焦某画布」的通路（agent 不能把用户带到那张画布）。

### 3.4 结果回写 —— **文本可 / 图片不可**

| 现状 | 证据 |
|---|---|
| 写入入口（现成） | `upsertNodes` `electron/main/canvas/operations.ts:160-177` · 节点 `position` 是**调用方给定**（`types.ts:844`）· `patchNodes` 也支持 position（`operations.ts:179-217`） |
| 桥 op | `canvas-apply-operations` `electron/main/host-bridge.ts:354-362` · 载荷整形 `canvasApplyPayload` `:165`（返回 `ok/revision/duplicate/error/code/nodeCount/edgeCount`） |
| CLI | `apply --documentId --operationId [--baseRevision] --ops` `canvas-tool.mjs:256-274`（**幂等键 + 乐观锁**两条硬语义写在 `resources/skills/canvas/SKILL.md:37-44`） |
| 视图侧同族先例 | 新文本节点 `src/views/Canvas.tsx:788-801`（`upsertNodes` `:800`）· 导入图片节点 `:907-943`（`:936`，`mediaCode` `:928`）· 主进程写画布先例 `electron/main/browser-image-assistant.ts:210-273`（位置 `:234`） |
| 图片回写缺口 | `canvas:import-media`（`electron/main/canvas/index.ts:66-77`）是**系统文件对话框**（用户在 UI 里点）；**宿主桥与 CLI 都没有「给路径导媒体」的 op/命令** |
| 导出侧 | `exportCanvasPng` `export.ts:523` / `exportCanvasSvg` `export-svg.ts:236` **只返回 filePath**，不返回 mediaCode（达笔 ⑦ 要「媒体编码 + 本地路径」双返回） |
| 撤销语义 | 历史文件在 `<canvasDir>/<docId>/history.json`（`electron/main/canvas/history.ts:182`），由**渲染层**写（`canvas:save-history` `electron/preload/index.ts:421-422`）⇒ **CLI/桥写入不进撤销栈** |

---

## §4 `resources/mcp/canvas-server.mjs` 定性复核（4 条实测）

裁定来源沿用 `task.md:2143`（phase137 期台账）：方案 A（第二个 stdio MCP 服务器 `ecclaw-canvas`）**已被用户否决并从 `electron/main/mcp-bridge.ts` 撤除，从未进 HEAD**。本环**只复核未回潮**：

| # | 复核项 | 实测 | 判定 |
|---|---|---|---|
| 1 | `electron/main/mcp-bridge.ts` 对 `canvas` 的引用 | `Grep -i canvas` ⇒ **No matches found**；该文件只登记 `MCP_SERVER_NAME = 'ecclaw-host'`（`:20`）与 `host-server.mjs` 拷贝（`:36`） | ✅ 未回潮 |
| 2 | openclaw 配置里是否登记 `ecclaw-canvas` | `C:\Users\Duanyi\AppData\Roaming\ecclaw\openclaw\.openclaw\openclaw.json` 的 `mcp.servers` **只有 1 个 server**（`:36-41`，command = `…\ecclaw.exe`） | ✅ 未回潮 |
| 3 | `resources/canvas/canvas-tool.mjs` 与主进程是否 spawn/引用 `canvas-server.mjs` | 全仓 `Grep -i "canvas-server\|ecclaw-canvas"`：命中**仅** `task.md:2143` · `README.md:5325` · `docs/plan-relay-next*.md`（历史文档）；**`electron/` `resources/` `src/` `tools/` 零命中** | ✅ 未回潮 |
| 4 | 宿主 MCP 工具面 | `resources/mcp/host-server.mjs` 的 `name: 'ecclaw_*'` 声明**逐条清点 = 27**（`:247 :254 :264 :274 :291 :306 :320 :336 :352 :362 :377 :405 :430 :460 :495 :505 :513 :528 :536 :543 :567 :588 :606 :622 :637 :648 :653`），**无 `canvas_*` 工具** | ✅ 恒 27 |

**裁定**：维持「**不提交、不删除、不接线**」。`resources/mcp/**` 本链**一律不动**（计划 §3 红线 2）。

---

## §5 四条能力的落地形状设计（阶段 2 实施指引，不实施）

> 约束：**零新增依赖**（不改 `package.json` 依赖段）· **零新增 MCP 服务器** · **宿主 MCP 工具面恒 27** · 走**既有内置 CLI + loopback 桥**（`resources/canvas/canvas-tool.mjs` → `host-bridge.json` → `electron/main/host-bridge.ts` → `electron/main/canvas/service.ts`）。

### 5.1 选区读取（对齐达笔 ④）

- **形状**：渲染层在选区变化时**推送** `{documentId, nodeIds[]}` 到主进程；主进程持有**内存态**的「最近选区」；宿主桥读它并**展开成节点详情**。
- **为何必须改渲染层**：选区只存在于 React state（`Canvas.tsx:214`），**没有任何现成通道**能把它送出去 ⇒ 新增 1 个 preload 推送通道是**不可回避**的最小代价。
- **新增 preload 通道（2 条）**：
  - `canvas:set-selection`（渲染层 → 主进程）：`(documentId: string, nodeIds: string[])` → `boolean`
  - `canvas:get-selection`（主进程读）：`(documentId?: string)` → `CanvasSelectionState | null`
- **主进程**：新增 `electron/main/canvas/selection.ts`（**纯内存**，不落盘 ⇒ 不污染 settings / 不进历史）。
- **宿主桥 op（+1，非 MCP 工具）**：`canvas-selection` ⇒ `{documentId, title, nodeIds, nodes:[{id,type,mediaCode,title,text,position,width,height}]}`（每节点带 `mediaCode` ⇒ 直接满足达笔「上传后获得媒体编码」的复用语义）。
- **CLI（+1）**：`canvas-tool selection [--documentId <id>]` ⇒ `{ok:true, documentId, title, nodeIds, nodes}`。

### 5.2 媒体编码句柄（对齐达笔 ③-b）

- **形状**：**复用现有 `mediaCode`**，不发明新编码（避免造第二个稳定句柄概念）；补一个「解析」命令，把句柄还原成 agent 可用的素材事实。
- **新增宿主桥 op（+1）**：`canvas-media` ⇒ `(documentId, mediaCode)` → `{mediaCode, fileName, width, height, bytes, dataUrl?}`（主进程用 `resolveMediaPath` `media.ts:37` 反解；dataUrl 复用 `mediaDataUrl` `media.ts:89`）。
- **CLI（+1）**：`canvas-tool media --documentId <id> --mediaCode <code>`。
- **稳定性口径（如实登记）**：`mediaCode` **文档作用域**（前缀含 documentId）⇒ 对话级跨文档复用**不成立**；本链**不**改编码格式（改格式 = 迁移全部既有画布文档 + 破坏历史引用，风险远大于收益）。

### 5.3 画布定位（对齐达笔 ②）

- **形状**：三件事分层做，**本链只补 agent 可用的最小面**：
  1. **当前会话画布** ⇒ 复用 §5.1 的推送通道，把 `documentId` 一并带上去 ⇒ `selection` 命令不传 `--documentId` 时返回「用户当前打开的画布」（= 达笔 ②-b「复用当前会话画布」的等价物）；
  2. **按 id 打开** ⇒ 已有 `snapshot --documentId`（读），**「聚焦 UI」本链不做**（需要窗口/路由联动，收益低、风险高）；
  3. **按标题定位** ⇒ `list` 已返回 `title` + `documentId` ⇒ agent 可自行匹配；**不新增 title→id 命令**（避免与 §5.1 的 `selection` 重复面）。

### 5.4 结果回写（对齐达笔 ⑦）

- **形状**：
  - **文本回写**：**零改动复用** `canvas-apply-operations` + `upsertNodes`（`position` 调用方给定）—— CLI `apply` 已具备；
  - **图片回写**：新增 **1 个宿主桥 op `canvas-import-media`**（参数 `{documentId, filePath, position?}`）⇒ 主进程调 `importMediaFile`（`media.ts:63`）拿到 `mediaCode` ⇒ 再 `upsertNodes` 写一个 `type:'image'` 节点（`data.mediaCode` + `data.mediaWidth/Height`）。
    - **默认落点策略**：`position` 缺省时由主进程算一个不重叠的空位（现有渲染层有 `placeFreeSlot` `Canvas.tsx:701-766` 可参考算法，**不搬渲染层代码**，主进程自己算：取现有节点包围盒下沿 + 间距）；
  - **返回双份事实**：op 返回 `{mediaCode, nodeId, position}` ⇒ 同时满足达笔 ⑦ 的「媒体编码 + 本地路径」（路径由 mediaCode 反解，媒体文件落 `<appData>/canvas/<docId>/media/`）。
- **CLI（+1）**：`canvas-tool import-media --documentId <id> --file <path> [--x n] [--y n]`。
- **不做**：撤销栈打通（历史由渲染层写）—— 本链登记为已知缺口。

### 5.5 阶段 2 写集（本环点名，阶段 2 不得越界）

| 文件 | 改动性质 | sha256（链起手实测，备份基线） |
|---|---|---|
| `electron/shared/types.ts` | 新增共享类型（`CanvasSelectionState` / `CanvasSelectedNode` / `CanvasMediaHandle` 等） | `c97c4d5157e5fd4751dffaf3f3299364a890f369bf9ece011eefbd9ac6b24eee` |
| `electron/preload/index.ts` | 新增 2 条 `canvas:` 通道 + `api.canvas` 方法 | `497f4583f2cdfffa160749b2f2913aad71b81f11bece081fa55d47f98d20d2a7` |
| `electron/main/canvas/selection.ts` | **新增文件**：选区内存态 | 新文件（无基线） |
| `electron/main/canvas/service.ts` | 新增 `getCanvasSelection` / `resolveCanvasMedia` / `importCanvasMedia` 服务函数 | `842db21f3ab06d869e6004f56b8f1f1f104a3b541bc1e14f062a7a0ec9c260c5` |
| `electron/main/canvas/index.ts` | 注册 2 个 `ipcMain.handle('canvas:…')` | `ee83e48db04338abd4fe41d8905409e9ec149ac5b618815be6349b35ea1f935f` |
| `electron/main/canvas/media.ts` | 若需导出 `resolveMediaPath` / `importMediaFile` 的可复用入口（**尽量零改**） | `0f6c5641e5704726068c39ccdb5860c077c73e6f5960b3bbd4a5b4fac2e9b5dd` |
| `electron/main/host-bridge.ts` | 新增 3 个桥 op（`canvas-selection` / `canvas-media` / `canvas-import-media`） | `101fa10df084dd759ca7b943bad7fcd695d2eb3815feb545b1b7c8ced879736e` |
| `resources/canvas/canvas-tool.mjs` | 新增 3 条 CLI 命令（`selection` / `media` / `import-media`）+ HELP 更新 | `4eac01165d8a77d6dd196272f54844780d787f97b5a7ea65e9e5f6d1e5d7c1ca` |
| `resources/skills/canvas/SKILL.md` | 补 3 条命令说明与 ops 语义 | `9fb728aca4db2778d77298450055309ae2280948670ee6657209a684a5b72fe5` |
| `src/views/Canvas.tsx` | 选区/当前文档变化时推送；可选新增一个状态栏 testid | `4d069b3560969d2d13784cc64b11ffdf4ab810c2143df6bc8ae583f8ae6a71ca` |
| `src/api.ts` | 新增 `api.canvas.setSelection` 等前端声明 | `be7cca9fd1b71bf3784fc9a879a7fddc17e241118d0946eacfcb9eb16a907870` |
| `tools/suites/phase190-e2e.cjs` | **新增文件**（阶段 3） | 新文件 |
| `tools/run-gui-suites.cjs` | 阶段 3：`phase190` 登记进 `SELF` 表 | `632258005f5ed6c3c0b563fdbaefb659cfb444d342b6e0ea9fc92a522034f7d3` |

**不得触碰**：`resources/mcp/**`（含 `canvas-server.mjs`）· `package.json` 依赖段 · `docs/relay/*.ps1` · `electron/main/mcp-bridge.ts` · `src/logo_ec.psd` · `launch-ecclaw.vbs` · 历史归档件（计划 §3 红线 6）。
**不需改**：`electron/main/canvas/store.ts`（`9342d838…`）· `skill.ts`（`0158f515…`）· `agent-tools.ts`（`eb5aa330…`）· `resources/mcp/host-server.mjs`（`a663b73c…`）—— **列此四项是为了锁住「MCP 面恒 27 / 不新增 MCP 服务器 / 不动安装器」的可核验基线**。

---

## §6 验收判据表（阶段 3 判绿用）

### 6.1 新增 GUI 套件 `tools/suites/phase190-e2e.cjs`

- 落点：`tools/suites/`（铁律 19/21）· 用 `tools/lib/suite-paths.cjs` 三个根 · 实例走 `tools/lib/launch-sandbox-instance.cjs`（自带实例族，**不吃** `ECCLAW_CDP_PORT`）· **不写死路径**。
- 断言**以渲染层与 CLI 的可观测行为为准**，**不做纯源码断言充数**。
- 计划断言数：**4 组 × 6 ≈ 24 条**（阶段 3 实测为准，登记时**写死实测值 + 来源**，不预设）。

| 组 | 判据（用户可见行为） | 期望 |
|---|---|---|
| A 选区读取 | UI 选中 N 个节点 ⇒ `canvas-tool selection` 返回同 N 个 nodeIds，且节点带 `mediaCode`（图片节点） | PASS |
| A | 未打开画布 / 无选区 ⇒ 返回空选区且**不报错**（`ok:true`） | PASS |
| A | `selection` 的 `documentId` 与 UI 当前画布一致（会话↔画布绑定） | PASS |
| B 媒体编码 | `canvas-tool media --mediaCode <code>` 返回的 `mediaCode` 与节点 `data.mediaCode` 一致，且给出 `fileName/width/height/bytes` | PASS |
| B | 媒体文件真实落盘于 `<appData>/canvas/<docId>/media/` 且可读 | PASS |
| B | 裁剪后 mediaCode 变化（派生新句柄），旧句柄仍可解析 | PASS |
| C 画布定位 | `canvas-tool list` 每项含 `documentId/title/nodeCount` ⇒ 标题可定位到 id | PASS |
| C | `canvas-tool selection` 不带 `--documentId` ⇒ 返回当前会话画布的 id + 标题 | PASS |
| C | `canvas-tool create` 新建画布后 `list` 可见（既有能力回归） | PASS |
| D 结果回写 | `import-media --file <png>` ⇒ `snapshot` 出现 `type:'image'` 节点，带 `mediaCode` 与 `position` | PASS |
| D | `import-media` 不给 `--x/--y` ⇒ 落点不与既有节点重叠（默认空位策略生效） | PASS |
| D | `apply` 文本回写后 `snapshot` 出现该文本节点（既有能力回归） | PASS |
| D | 同一 `operationId` 重复 `apply` ⇒ `duplicate:true`（幂等回归） | PASS |
| D | `apply` 用过期 `baseRevision` ⇒ `code:"conflict"`（乐观锁回归） | PASS |
| E 红线 | 宿主 MCP 工具数仍 **27** | PASS |
| E | 节点类型仍只有 `text/image/group`（无富文本/视频） | PASS |
| E | `package.json` 依赖段字节不变（零新增依赖） | PASS |

### 6.2 期望的 CLI 命令与参数形状（阶段 2 实现须逐字对齐）

```
canvas-tool selection [--documentId <id>]
  → { ok:true, documentId, title, nodeIds:[...], nodes:[{id,type,mediaCode,title,text,position,width,height}] }
canvas-tool media --documentId <id> --mediaCode <code>
  → { ok:true, media:{ mediaCode, fileName, width, height, bytes } }
canvas-tool import-media --documentId <id> --file <path> [--x <n>] [--y <n>]
  → { ok:true, mediaCode, nodeId, position:{x,y} }
```
既有 5 条命令（`list` / `create` / `snapshot` / `apply` / `rename`）**签名一字不变**（回归保护）。

### 6.3 期望的宿主桥 op（**不是 MCP 工具**，MCP 面恒 27 不变）

| op | 参数 | 返回要点 |
|---|---|---|
| `canvas-selection` | `{documentId?}` | 当前会话画布 + 选区节点详情（含 `mediaCode`） |
| `canvas-media` | `{documentId, mediaCode}` | 媒体句柄解析结果 |
| `canvas-import-media` | `{documentId, filePath, position?}` | `{mediaCode, nodeId, position}` |

全部必须过 `assertCanvasAgentCapabilityEnabled()`（`electron/main/canvas/agent-tools.ts:78`），与既有 5 个 op 同口径。

### 6.4 期望的 `data-testid` 清单

- **复用既有（阶段 2 原则上不新增 testid）**：`canvas-status`（`Canvas.tsx:1964`）· `canvas-export-scope-selected`（`:1730`）· `canvas-node-image` / `canvas-node-text`（`src/views/canvas/nodes.tsx:422` / `:178`）· `canvas-canvas`（`:1972`）· `canvas-docs`（`:1496`）。
- **允许新增（上限 1 个，须在阶段 2 产物里点名）**：`canvas-selection-info`（工具栏/状态栏显示「当前选区 N 项 / 媒体编码」）。
  **若阶段 2 不新增任何 testid，也须在本表登记为「零新增」**。

### 6.5 门禁计数变化来源（铁律 23：先登记再判绿）

| # | 项 | C46 基线 | C47 预期 | 变化来源 |
|---|---|---|---|---|
| 1 | capture PS | 215/0 | 215/0 | 无 |
| 2 | capture CJS | 231/0 | 231/0 | 无 |
| 3 | PS 解码 | 35/0 | 35/0 | 无 |
| 4 | fixture-guard | 52/0 | 52/0 | 无 |
| 5 | **GUI 跑批器自测** | 162/0 | **162/0** | 自测**不断言四表成员数**（C46 §一 第 5 行先例）⇒ **不变**；但 `--list` 口径 **SELF 14 → 15**、**合计 111 → 112**（来源：`phase190` 登记进 `SELF` 表） |
| 6 | regress-diff | 185/0 | 185/0 | 无 |
| 7 | chain-guard | 46/46 | 46/46 | 无 |
| 8 | wiring-check | `ok checks=12` | 同 | 无 |
| 9 | typecheck | RC 0 | RC 0 | 无 |
| 10 | build | RC 0 | RC 0 | 无 |
| 11 | **MCP 工具数** | **27** | **27** | 无（宿主桥 op ≠ MCP 工具；`resources/mcp/**` 一律不动） |
| 12 | 9223 监听 | 0 | 0 | 无 |
| 13 | doctor | `ok findings=0` | 同 | 无 |
| **L1** | 全量 L1 | 111 套 / 3460 / 0 / 5（**沿用**） | **必须实跑并换基线** | **触发条件命中**：阶段 2 改 `electron/preload/index.ts` 与 `electron/shared/types.ts`（计划 §2 环 3 第 4 条）⇒ 预期 112 套 / (3460 + phase190 断言数) / 0 / ? ⇒ **实测为准，不得预设**；新基线落 `docs/relay/l1-baseline-c47.md` |

---

## §7 探针先行清单（阶段 2/3 动手前必须先跑）

| # | 探针 | 目的 | 落点 |
|---|---|---|---|
| P1 | 在**假仓/临时副本**里起一个最小 Electron 实例，用 CDP 点选 2 个节点 → 读渲染层 `selected` 是否与 UI 一致 | 证明「选区可从渲染层取出」而不是从 DOM 反推 | 假仓副本（**不动真仓**） |
| P2 | `canvas-tool apply` 打一条 `upsertNodes`（含 position）到一张**测试画布** ⇒ 读 `snapshot` 验证落点 | 证明文本回写通路现成可用（不再实现） | 测试画布 |
| P3 | `importMediaFile` 直接调用（不经 UI 对话框）落一张 png ⇒ 读 mediaCode 与文件落盘 | 证明图片回写只需一次服务函数封装 | 测试画布 |
| P4 | `canvas-media` 解析既有画布里的 mediaCode ⇒ 比对 `resolveMediaPath` 得到的字节数 | 证明句柄可反解 | 既有测试画布 |
| P5 | 阶段 2 改完 preload 后，跑 `phase88` / `phase92-gui` / `phase124-gui`（ISOLATED 族）各 1 轮 | 证明新增通道**未破坏**既有画布套件（先于全量 L1） | 跑批器定向 |
| P6 | `node tools/run-gui-suites.cjs --list` 比对四表成员数 | 确认 `phase190` 登记口径（SELF 15 / 合计 112） | 跑批器 |

> 探针纪律：探针**先于**改动；探针在**假仓/临时副本**做，**不污染**真仓与真实 profile；9223 **全程不碰**（只连不杀）。

---

## §8 红线自检（本环）

| 红线 | 本环状态 |
|---|---|
| 零新增依赖 | ✅ 本环零改动；阶段 2 写集**不含** `package.json` |
| 宿主 MCP 工具面恒 27 / 零新增 MCP 服务器 | ✅ 实测 27（§4 第 4 条）；`resources/mcp/**` 不在写集 |
| 节点类型仍 `text\|image\|group` | ✅ 不在写集（`types.ts` 只**新增**类型，不改联合类型） |
| 不重做导出面 | ✅ `export.ts` / `export-svg.ts` **不在写集** |
| 链内零 git 写 | ✅ 本环只落盘产物 + 台账补丁 + 下一环 prompt |
| 不改历史归档件 | ✅ **已复原**：`docs/relay/stage-1-inventory.md`（git 已跟踪的旧归档件）一度被本链产物覆盖写入，**本环发现后已用 `git show HEAD:` 逐字节写回**，`git status --porcelain` 该路径**已无 `M`**（sha256 与 HEAD 一致：`c41b16f9…`）。旧内容另存未跟踪副本 `docs/relay/stage-1-c43-inventory.md`（sha256 同为 `c41b16f9…`），**未删除任何文件**（红线 A） |
| 产物命名 | ✅ `stage-1-c47-inventory.md`（计划 §3 红线 7）。**不再**写 `stage-1-inventory.md`（该路径是 git 已跟踪的旧归档件，C46 环 1 偏离 D-1 先例：宁可不写，也不改写历史归档） |
| 不跑安装器 | ✅ 未触碰 `docs/relay/*.ps1` |
| 9223 全程不碰 | ✅ 本环无 GUI 操作 |
| `.ps1` UTF-8 无 BOM | ✅ 本环未写任何 `.ps1` |
| 红点判读 | N/A（本环零改动） |
| 不碰真站 | ✅ 未跑 `phase3s` / `phase3q` |

---

## §9 证据分档（三档口径）

- **已验证（本环实测）**：台账/锁状态 · `HEAD` 与工作树 · `mcp-bridge.ts` 对 canvas 零引用 · openclaw 配置只登记 `ecclaw-host` · `canvas-server.mjs` 在代码树零引用 · MCP 工具 27 · preload 画布通道清单 · `mediaCode` 生成/格式/落盘 · 选区仅存渲染层 · 桥 op 5 个 · CLI 5 条命令 · 写集基线 sha256（§5.5）。
- **推断（读码推导，未跑起来）**：§5 的全部落地形状（新增通道 / 桥 op / CLI 命令的签名与返回）—— 阶段 2 须按此实现并自证。
- **未验证**：本环**未跑任何门禁 / 未跑 L1 / 未开 GUI** ⇒ §1 的门禁与 L1 数值**全部沿用 C46 实测**，不得当本环实测引用；达笔 3.0.28 `canvas:*` 50 通道「逐条同名不变」沿用计划 §1.8 的记录，本环未复核。

---

## §10 交人工复核项（链内不裁决）

1. **产物命名单一口径（已定案，非待裁决）**：本环按计划 §3 红线 7 落 `docs/relay/stage-1-c47-inventory.md`，其余三环同名 `stage-2/3/4-c47-inventory.md`。**不再**写 `stage-1-inventory.md`：该路径是 git 已跟踪的旧归档件，本环一度覆盖写入后已逐字节复原（`git show HEAD:`），旧内容另存未跟踪副本 `docs/relay/stage-1-c43-inventory.md`（未删除，红线 A）。台账 `ledger_docs` 默认项（`docs\relay\stage-1-inventory.md`）**保持不动**（C46 先例），本链四份产物由 `ledger_docs_append` 追加登记。
2. **「宿主桥 op ≠ MCP 工具」的口径**：本链新增 3 个桥 op（`canvas-selection` / `canvas-media` / `canvas-import-media`），**它们走 HTTP loopback 桥，不是 MCP 工具** ⇒ MCP 面恒 27 成立。若人工认为「桥 op 也算工具面」，本链须改设计（交人工裁决，链内不改计划）。
3. **CLI 写入不进撤销栈**：已知缺口，本链不修（登记在 §3.4 / §5.4）。
4. **媒体编码跨文档不可复用**：已知限制，本链不改编码格式（理由见 §5.2）。
