# Stage 4 · C12 收尾与交接 [1130-1757]

> 链：relay-chain-20261130-175753 · link relay-04of04 · 会话 5d2222ed-3cef-43ee-91ec-e8e415db41e8
> 计划：`docs/plan-relay-next9.md`（Stage 4 · 收尾与交接）
> 输入：`docs/relay/stage-1-inventory.md`（16 行差量表 + 七条裁定）·
> `docs/relay/stage-2-inventory.md`（实施表 + 偏差 + 门禁）· `docs/relay/stage-3-inventory.md`（run190 全量 L1 + 逐套差分）
> 时间：2026-11-30 20:5x (+08)

## 0. 本环结论（先看这段）

C12 **四环全部收官，产品侧已建成并已验证**：分离窗补上了达笔同款的**红绿灯窗口按钮组**（关闭 / 最小化 / 缩放），
缩放按达笔口径分流（Alt+点击 = 最大化、普点 = 全屏）；置顶按钮补上无障碍属性；加载中「刷新」临时变「停止」。
本环**只做收尾**（README / task.md / handoff / 台账），**零产品码改动、零套件改动、零 git 写操作**。

验证结论一句话：**全量 L1 run190 = 107 套 / 3206 PASS / 0 FAIL / 5 SKIP，退出码 0，零个套件有红**；
与基线 run188（3175 / 0 / 4）逐套对拍，105/107 套**逐字一致**，只有 2 套有差，且**两处都不是回归**。

留给人工的**未结项 5 条**（本环不处置，全部如实记录）：phase96 在线半条断言当前是 SKIP 态 · 分离窗的
OS 级窗口态（最小化/最大化/全屏）未在真机点过 · 失焦降灰未人工目视 · `DetachedWindowControls` 类型仍两处声明 ·
分离窗仍无拖拽区。

## 1. C12 四环交付全景

| 环 | 产物 | 做了什么 | 关键证据 |
|---|---|---|---|
| **stage 1** 取证与范围裁定（产品码零改动） | `docs/relay/stage-1-inventory.md` | 解包达笔 asar 读渲染层 chunk 真身（`mermaid-GHXKKRXX-BVo0TXde.js`，1,200,790 B），列出分离窗专属控件 5 项 + 共用控件清单，逐项对拍出 **16 行差量表**，给出「做 5 项（3 项并成 1 个组件批次）/ 不做 11 项」与**七条裁定** | 裁定 4 = **新增 IPC ⇒ 必须全量 L1**；裁定 5 = 零新依赖 + MCP 恒 27；裁定 6 = 会话持久化语义零改动；裁定 7 = 不碰标签分组与拖拽 |
| **stage 2** 实施 | `docs/relay/stage-2-inventory.md` | 落地 4 个裁定项（A/B 窗口按钮组含缩放语义与视觉 · C 置顶按钮无障碍属性 · D 加载中切「停止」）；新增 4 个 `browser:cmd:window-*` IPC；`close` 走既有 `mergePanel` 语义 | 产品码 **6 文件 +462/−6**；**32 条新 C12 断言**（21 静态 + 11 真开分离窗 CDP）全 PASS；typecheck / build / `node --check` RC=0；phase95 = 611 / 0 / 2 |
| **stage 3** 验证与门禁（全量 L1） | `docs/relay/stage-3-inventory.md` | 跑全量 L1 并逐套差分归因 | **run190 = 107 / 3206 / 0 / 5**，退出码 0；逐套差分见 §3；**产品码零改动、套件零改动、无一条断言被放宽** |
| **stage 4** 收尾与交接（本环） | `docs/relay/stage-4-inventory.md` + README §5.162 + task.md 第一百五十七阶段 + 仓根 handoff | 更新 README 新阶段小节与 §8 当前状态；写 task.md 阶段条目；写终版 handoff（仓根、不提交）；台账经闸门置 `status=done` | 见 §5、§6 |

### 1.1 C12 立项范围与最终交付的对照

stage 1 裁定「做」5 项（#1/#2/#3 三项合并为**同一个组件批次 A/B**、#4、#5）⇒ **最终落地 4 个可验收条目**：

| # | 交付物 | 落点 | 验收 |
|---|---|---|---|
| A/B | 分离窗**红绿灯窗口按钮组**（关闭 / 最小化 / 缩放；12px 三色圆点；聚焦彩色 / 失焦降灰；hover 才显符号；容器与按钮 `no-drag`）+ **缩放语义分流**（Alt = 最大化，否则全屏） | `electron/main/index.ts`（4 个 `ipcMain.handle`）· `electron/preload/index.ts`（`window` 命名空间）· `src/browser-detached.html` / `.css` / `main.ts` | 静态 21 条 + 动态 11 条（C12 断言全 PASS） |
| C | 置顶按钮 `aria-label` / `aria-pressed`（随 `snap.alwaysOnTop` 同步） | `src/browser-detached.html` / `main.ts` | 含在 32 条内 |
| D | 加载中「刷新」切「停止」（由既有 `HostTabInfo.loading` 驱动，走既有 `host:stop`，**零新 IPC 语义**） | `src/browser-detached.html` / `main.ts` | 含在 32 条内，且有**服务端侧铁证**（`slowHits=1, slowDelivered=0` ⇒ 响应从未送达 ⇒ 加载真被 abort） |

stage 1 判「不做」的 11 项**维持不做**，理由逐条在 `stage-1-inventory.md` §3 留档（宿主无该能力 / 超本链范围 / 渲染模型改造），
其中 #6–#9（标签条双击最大化、竖排标签栏本体、竖排固定区、竖排窗口按钮容器）留作后续链候选（见 §7）。

## 2. 产品改动与不变式（链级汇总）

**产品码改动（本链唯一的代码改动，全部在 stage 2）**：

```
electron/main/index.ts                    |  29 ++++
electron/preload/index.ts                  |  23 +++-
src/browser-detached.html                  |  61 ++++++++-
src/browser-detached/browser-detached.css |  56 +++++++++++
src/browser-detached/main.ts               |  84 ++++++++++++-
tools/suites/phase95-e2e.cjs              | 215 +++++++++++++++++++++++++++++-
```

- 零新增依赖（`package.json` 全程未动）；MCP 工具数**恒 27**（新增的是内部 IPC，不注册 MCP 工具）。
- **会话持久化语义零改动**：`host-session` / `host-history` / `host-downloads` / `host-clear-data-prefs` /
  `browserTabGroups` / `browserTabOrder` 一律未动；`close` 走 `mergePanel` ⇒ **不销毁标签页、不清会话**。
- **标签分组与拖拽零改动**（`src/lib/tab-groups.ts` 未碰；`dragRef` / `groupDragRef` 互斥与运行时 `tabGroupOf`
  优先归属两条不变量零回归）。
- **stage 2 记录的唯一偏差**：`electron/shared/types.ts` 不在本链写集内 ⇒ `DetachedWindowControls` 在
  `electron/preload/index.ts` 与 `src/browser-detached/main.ts` **各声明一份同名同形**。⇒ 见 §6 人工验收点。
- **stage 2 记录的第二处偏差**：套件里「`browser:cmd:*` 恰好 3 条」的计数断言按家规「改断言、不回退产品」
  更新为「恰好 7 条」（C12 合法新增 4 条通道）——**不是测试放宽，是口径随契约更新**。

## 3. 验证证据（全量 L1 run190 · 逐套差分）

### 3.1 总量

```
ECCLAW_SANDBOX=1 node tools/run-gui-suites.cjs
2026-11-30 20:08 起跑 → 20:38 收尾（约 30 分钟）
退出码 0
=== ALL: 3206 PASS / 0 FAIL / 5 SKIP（0 个套件有红）===
```

| | 套件 | PASS | FAIL | SKIP |
|---|---|---|---|---|
| 基线 run188 | 107 | 3175 | 0 | 4 |
| **run190** | **107** | **3206** | **0** | **5** |
| 差 | 0 | **+31** | 0 | **+1** |

产物：`docs/relay/stage-3-l1-summary.txt`（原始 summary）、`docs/relay/stage-3-regress-diff.json`（差分表）、
`docs/relay/stage-3-l1-stdout.log`、`docs/relay/stage-3-phase96-run190.log`、`docs/relay/stage-3-phase96-recheck.log`。

### 3.2 逐套差分（`node tools/regress-diff.cjs`）

**105/107 套逐行完全一致**，只有 2 套有差：

| # | 套件 | run188 | run190 | 差 | 归因 |
|---|---|---|---|---|---|
| 1 | phase95-e2e | 529 / 0 / 2 | 561 / 0 / 2 | **+32 PASS** | **纯增量** = stage 2 新增的 32 条 C12 断言全通过（21 静态 + 11 真开分离窗 CDP）。无旧断言丢失、无新断言红。2 条 SKIP 与 run188 同形（OS 级真按键路径 / C10 R2 动态观察） |
| 2 | phase96-e2e | 60 / 0 / 1 | 59 / 0 / 2 | **−1 PASS / +1 SKIP** | **条件断言被跳过，不是回归**：少的那 1 条是「发送有明确结果（不能静默吞掉）」的**在线**半边，本轮内核在 60s 窗口内没回 ⇒ 命中套件自带的 `skipCheck` 分支（`botBefore=0`） |

差分器判读：**新增红点 0 项 · 待单跑复核清单 0 项 · 红点自愈 0 项**；
「PASS 减少但 FAIL 未增」1 项（phase96，原始日志有 2 条 SKIP ⇒ 条件跳过）；
「计数口径漏计」8 项（见 §4.2）。

### 3.3 两处差分的归因（phase96 为何不是回归）

1. **不是跑批期抖动**：按 AGENTS.md「跑批期抖动族处理 SOP」做**单跑复核** ——
   `node tools/run-gui-suites.cjs phase96` 独立起实例重跑，结果**逐条相同**（59 / 0 / 2，同两条 SKIP）⇒ **持续存在的环境态**。
2. **不是 stage 2 的回归**，三条独立理由：
   - **机制不可达**：stage 2 写集 6 个文件，**没有一行触及 chat / 内核 / provider 路径**；
   - **触发面不可达**：全仓 grep 引用 `browser-detached` / `wb-reload` / `host.stop` / `browser:cmd:*` 的**只有 phase95 一个套件**，
     phase96 全程**不开分离窗**；
   - **独立批次同形**：本机另一个独立跑批 run189（19:49，stage 2 代码已生效）给出**逐行相同**的 phase96 差分 ⇒
     该差分随「当前环境态」出现，不随某次改动出现。
3. **丢的是「在线」半边，不是这条保证本身**：同一段的纯函数断言（消息拼装函数可加载 + 4 条 payload 断言）**全部 PASS**，
   失败文案的生产代码同款实现由 node 侧直接加载断言。
4. **内核侧未继续深挖（诚实记录）**：`openclaw.sqlite` 的 `worker_inference_turns` 表**为空**（count=0）⇒ 不是本 chat 流走的落库路径，
   **内核侧根因未定位**。**不把「不确定」写成「已定性」。**

**处置：不改套件、不改产品、不放宽窗口。** 该条如实记为残余风险（§4.1），交人工在活内核上复验一次。

### 3.4 门禁证据（stage 3 在最终树实测）

| 门 | 结果 |
|---|---|
| `pnpm typecheck`（tsc node + web） | **RC=0** |
| `pnpm build` | **RC=0**（`out/main/index.js` 658,742 B · `out/preload/index.js` 12,936 B · `out/renderer/browser-detached.html` 6,177 B） |
| `node --check tools/suites/phase95-e2e.cjs` | **RC=0** |
| MCP 工具数 | **27**（工作树 27 == HEAD 27） |
| 零新增依赖 | `package.json` 未动 |
| git 写操作 | **无**（人工验收点） |

### 3.5 环境纪律（链级）

夹具 8897 / 8898 全程 LISTENING、**跑批前已在位且未重启**；跑批前后 `netstat` 查 9238 / 9223 均无残留实例；
跑批全程**只有一个跑批器**（`tools/run-gui-suites.cjs` 自带互斥锁 `gui-runner.lock`），未起第二实例；
产物一律落 `C:/Temp/ecclaw-verify/`（仓库外），仅差分表与日志副本入 `docs/relay/`。

## 4. 残余风险与遗留

### 4.1 残余风险（本链不能关掉，全部交人工）

1. **phase96 的「在线」半条断言当前处于 SKIP 态** ⇒「发送必须给出可见结果、不能静默吞掉」这条保证在**当前环境**
   未被在线验证（run188 时它是在线 PASS 的）。**需要人工在活内核上复验一次。**
2. **分离窗的 OS 级窗口态未在真机点过**（stage 2 已知限制 1，stage 3 维持）：最小化 / 最大化 / 全屏三个按钮的
   **接线**已验证（命令齐备、按 `event.sender` 解析到本窗、渲染层按 Alt 分流正确），**真机效果未验证**。
3. **失焦降灰未人工目视**（stage 2 已知限制 3）：只验了 CSS 规则与 `data-window-focus` 上报。
4. **`DetachedWindowControls` 仍两处声明**（stage 2 偏差 1）：`electron/shared/types.ts` 不在本链写集内，
   收口需人工批准写集。
5. **分离窗仍无拖拽区**（stage 2 已知限制 2）：属独立议题，本链未裁定。

### 4.2 两条**先前就存在**的工具链遗留（stage 3 发现并登记，本环不处置）

> 两条**与 run188 逐行同形** ⇒ **本链之前就存在，非本链引入**；修它们要改 8 个套件的输出格式或跑批器 / 差分器，
> 超出本环写集 ⇒ 登记为下一链候选（§7）。

1. **8 个套件在 summary 里是 `PASS=0 FAIL=0`，其中 3 个 `rc=1`**（agent-guard / agent-two-stage / login-state /
   phase4v / poll-subscribe / scope / two-stage / whitelist）：它们**不输出 `[*] PASS/FAIL` 格式**，跑批器的正则计数器数不到
   ⇒ 在合计里**既不贡献 PASS 也不贡献 FAIL**，**失败会静默**。`regress-diff` 只能靠原始日志回捞 1 个（phase4v 实为 17/0）。
   **这是当前跑批体系真正的风险面** —— 一个套件全炸，账面上看不见。
2. **`tools/regress-diff.cjs` 的日志名约定与跑批器不一致**：差分器按 `<prefix>-<summary 名>.log` 找原始日志，
   跑批器写的是 `gui-<套件名去 .cjs>.log` ⇒ 不给 `--logs` 时差分器**读不到**原始日志，
   会把「条件断言 SKIP」误判成「断言缺失 / 必须单跑复核」。
   stage 3 用一次性重命名目录（`C:/Temp/ecclaw-verify/run190-logs/`，**未改仓库任何文件**）绕过。

## 5. 本环改动清单

| 文件 | 改动 | 是否入库 |
|---|---|---|
| `docs/relay/stage-4-inventory.md` | **本文件**（stage-4 交付物，覆盖 C11 链同名文件，沿用本链惯例） | 待人工 commit |
| `README.md` | 新增 **§5.162** C12 阶段小节；更新 **§8 当前状态** | 待人工 commit |
| `task.md` | 新增 **第一百五十七阶段** 条目 | 待人工 commit |
| `handoff-ecclaw-c12-closeout-2026-11-30.md` | 终版 handoff（仓根） | **不入库**（家规：handoff 不入库） |
| `docs/relay/stage-4-append-patch.json` / `docs/relay/stage-4-close-patch.json` | 台账补丁（ASCII JSON） | 待人工 commit |
| `docs/relay.json` | 台账（**只经 `docs/relay/relay-ledger.ps1` 闸门改**） | 待人工 commit |
| 产品码 / 套件 | **零改动**（本环未碰任何产品文件或套件文件） | — |

**git 写操作（commit / push / tag / stash / checkout）本环一律未执行** —— 属人工验收点。

工作树实况（`git status --short`，本环收尾时）：

```
 M docs/relay/stage-3-inventory.md      （stage 3 产物，覆盖 C11 链同名文件，未提交）
?? docs/relay.json                       （台账，经闸门改）
?? docs/relay/stage-3-l1-summary.txt
?? docs/relay/stage-3-regress-diff.json
?? docs/relay/stage-4-append-patch.json
?? docs/relay/stage-4-close-patch.json
（其余 ?? 为本链之前就存在的未跟踪文件：electron/shared/clear-data.js · electron/shared/types.js ·
  launch-ecclaw.vbs · resources/mcp/canvas-server.mjs · src/logo_ec.psd —— 与本链无关）
```

**注意**：`docs/relay/stage-3-l1-stdout.log` 与两份 phase96 日志不在上表 ⇒ 它们被 `.gitignore` 收录，
跑批原始日志留在本地即可，差分表与 summary 副本入 `docs/relay/` 供回溯。

## 6. 留给人工的验收点（本环不处置）

| # | 验收点 | 说明 | 风险等级 |
|---|---|---|---|
| 1 | **git commit / push / tag** | C12 的产品码已由人工提交（`cd4a34b`）、stage 1 裁定已提交（`4574510`）；**stage 2/3/4 产物与 README/task.md 更新仍在工作树未提交**。发布产物（v0.1.0 已发，本轮无新包）同属人工动作 | 中（收尾动作，非缺陷） |
| 2 | **phase96 在线半条断言在活内核上复验一次** | 「发送有明确结果，不能静默吞掉」当前是 SKIP；需人工在活内核上跑一次 `node tools/run-gui-suites.cjs phase96` | **高**（唯一一条产品保证当前未被在线验证） |
| 3 | **分离窗 OS 级窗口态在真机点一遍** | 最小化 / 最大化 / 全屏三键只验了接线，未验真机效果 | 中 |
| 4 | **分离窗失焦降灰人工目视** | 只验了 CSS + `data-window-focus` 上报 | 低 |
| 5 | **`DetachedWindowControls` 收口进 `electron/shared/types.ts`** | 需**人工批准写集**（types.ts 不在本链写集内）⇒ 本环**只登记为候选，未动手** | 低（类型重复，改一处须同步另一处） |
| 6 | 分离窗拖拽区 | 独立议题，C12 未裁定 ⇒ 下一链候选 | 低 |

## 7. 下一链候选（按优先级）

| 优先级 | 候选 | 为什么排这个位置 | 备注 |
|---|---|---|---|
| **①** | **8 个「数不到」的套件的输出格式 / 跑批器计数口径**（agent-guard · agent-two-stage · login-state · phase4v · poll-subscribe · scope · two-stage · whitelist） | **静默失败是真风险面**：套件全炸时账面上 PASS=0 FAIL=0，差分器只能回捞 1 个。这不是排期问题，是**验证体系的可信度问题** | 两条路：改 8 个套件输出 `[*] PASS/FAIL`，或改跑批器计数口径（更省，但要先探针确认跑批器有没有别的依赖） |
| **②** | **`tools/regress-diff.cjs` 的日志名约定**（差分器找 `<prefix>-<suite>.log`，跑批器写 `gui-<suite>.log`） | 会把「条件 SKIP」误报成「必须单跑复核」⇒ **污染下一轮的判读**。修一处命名即可，成本最低 | stage 3 用一次性重命名目录绕过、未改仓库文件 ⇒ 本候选**确证未修** |
| **③** | **`DetachedWindowControls` 收口进 `electron/shared/types.ts`** | 本链留下的唯一技术债；**需人工批准写集**才能做 | 一行接口上提 + 两侧改引用 |
| **④** | **分离窗拖拽区 + 竖排标签栏族** | stage 1 判定的 11 项不做项里，**挑回有依赖**的那些：#7 竖排标签栏本体（收起窄栏 + 宽度条 160–400）· #8 竖排固定区 · #9 竖排窗口按钮容器 · #6 标签条空白双击 = 最大化（须与标签双击关闭手势族同批验证）。**注意依赖**：#9 的 `.vertical-window-actions` 承载的正是本链新增的红绿灯组 ⇒ 与 C12 有耦合 | 渲染模型改造，性质近 B33 候选甲；建议单独成链 |
| **⑤** | 书签 / 浏览器菜单 / 独立窗口族 / 打开主页 / 商家账号切换 | stage 1 已判：宿主**无浏览器书签后端**、达笔走**独立 HTML 窗口族**、主页内容策略需单独立项 | 需先立项，不是「顺手做」 |
| **⑥** | 明文密码页 | **安全红线，不做** | 永久不做 |
| **⑦** | 已保存密码 | 无后端，不做 | 需先做后端 |

## 8. 非技术说明

这四轮做完了一件事：**把「弹出来的那个独立浏览器小窗」补成了达笔那样的完整窗口**。

拆开说：

- **第一轮（只查不动手）**：把参照产品在这个小窗里提供的所有按钮列成清单，跟我们的逐项对拍，共 16 处不同。
  结论是：真正必须补的只有**一类**——我们的小窗把系统标题栏藏了，所以「最小化 / 最大化」这些最基本操作在界面上一个都找不到，
  用户只能靠「合并回主窗口」离开。其余 11 处要么我们这边**还没有对应的底层能力**（比如浏览器书签），
  要么范围太大，这一轮先不做但已经登记在册。
- **第二轮（动手）**：给这个小窗装上了自己的三个圆点按钮（红 = 关窗、黄 = 最小化、绿 = 放大，跟 Mac 上常见的那套一样），
  按住 Alt 点绿点是「铺满屏幕」、普通点是「全屏」；鼠标移上去才显示里面的符号；窗口不在焦点上时三个点一起变灰。
  另外，页面正在加载时，工具栏上的「刷新」会临时变成「叉号（停止）」，点它能立刻掐断这次加载——
  测的时候用一个故意慢 6 秒才回应的假网页验证过：**服务器确实收到了请求，但回应始终没送出去**，说明加载是真被掐断的。
  还有，右上角的「置顶」按钮现在会被读屏软件念出「已按下 / 未按下」。
- **第三轮（全面体检）**：把仓库里 107 组自动检查从头到尾跑了一遍，专门看这一轮有没有碰坏别的地方。
  **没有碰坏**：3206 项检查全部通过，0 项失败。新增的 32 项检查正是这次新功能自己的验收项，条条通过。
  体检里只有一处**数字看着少了 1 条**，查下来不是坏了：有一条检查是「发消息后必须给出看得见的回应，不能悄悄吞掉」，
  这条要等真的 AI 内核回应才算数，而这一轮跑批时内核在 60 秒内没吭声，于是按它自己写好的规则**标成「跳过」而不是「失败」**。
  这条规则是之前就写好的，不是这次改的；单独重跑一遍现象一模一样，说明不是跑批时手忙脚乱造成的假象；
  更关键的是这次改的是「小窗的按钮」，跟「发消息给内核」八竿子打不着，本机另一轮独立跑批也出现同样现象。
  所以这是环境状态问题，不是产品缺陷——**没有为了让数字好看去改检查规则，也没有动产品代码**。
- **第四轮（这一轮，收尾）**：更新项目文档、交接说明和台账账本，把这轮做完的事、还没做完的事、下一轮该干什么都写清楚。

**还留了什么给人工？** 三件小事：①「发消息必须有可见回应」那条检查要在**真内核**上再跑一次才算数；
②小窗的最小化 / 最大化 / 全屏三个按钮要在**真机**上手点一遍（无人值守的跑批环境点不动系统级窗口）；
③那个按钮组的类型声明在两个文件里各写了一份，想合并成一个需要先批准改动范围。

另外登记了两条老账给下一轮：**① 有 8 组检查的输出格式跑批器数不到，万一它们失败会没人看见**（这个更该修）；
**② 差分工具找原始日志的文件名约定跟跑批器不一致，会把「跳过」误报成「断言丢了」**。

## 9. 本环写集自证

- 产品码 / 套件：**零改动**（`git diff` 对产品与套件路径均为空）。
- 跟踪文件改动仅限：`README.md`、`task.md`、`docs/relay/stage-3-inventory.md`（stage 3 留下的未提交覆盖）、
  新增 `docs/relay/stage-4-inventory.md` 与两份补丁 JSON。
- `docs/relay.json` **只经 `docs/relay/relay-ledger.ps1` 闸门改**（两次提交：先 `append_stage(4)`，再
  `stage_done=4` + `bump_current_stage` + `set_status=done` + `next_session_id=""`）。
- **终态自检**：`relay-ledger.ps1 -Action status` 打印 `status=done current_stage=5 max_stages=4
  stages=1:done,2:done,3:done,4:done all_done=true open_stages=0`；
  `-Action doctor` 报 2 条 finding（`current_stage=5 > max_stages=4` 的 `beyond_stage_cap` +
  `stage_missing=5`）——**这两条是终态形状的正常产物，不是故障**：AGENT-RELAY.md §4 第 4 步明写
  「全部阶段完成（current_stage > max_stages 且 stages 全 done）⇒ 写 done，同样不建会话」，
  doctor 没有「链条已完成」这个概念，故把「当前阶段号没有对应 stage」当成矛盾。
  真正的自证是 `stages` 四条全 done + `open_stages=0` + `blocked_on` 为空。
- 未执行任何 git 写操作（commit / push / tag / stash / checkout 全未执行）。
- handoff 写在**仓根**且**不入库**（家规：`handoff-*.md` / `prompt-*.md` 不入库）。

### 9.1 编码自检

- 本文件：UTF-8 无 BOM + LF。

---

*生成于 relay stage 4 · 链 relay-chain-20261130-175753 · 会话 5d2222ed-3cef-43ee-91ec-e8e415db41e8*
