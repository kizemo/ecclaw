# C38 环 3 · 电商账号处罚与访问风险检测（三叉正交轴 + fail-closed + 只观察）

> 链 `relay-chain-20261207-100858` · tag `1207-1008` · 环 `relay-03of05` · 会话 `19d9bbbb-9b6e-4671-a938-e2b3e8a541d2`
> 上游：`docs/relay/stage-1-inventory.md` R1 表与 §3（环 3 边界）。计划真源：`docs/plan-relay-next34.md` §2 环 3。
> C37 同名产物已先复制为 `docs/relay/stage-3-c37-inventory.md`（内容原样，未改一字），随后本文件才覆盖 `stage-3-inventory.md`。
> 本环落产品码；画布通道零改动（`electron/main/canvas/**` 未出现在 `git diff --stat` 中）。

## 1. 结论（一句话）

按 stage-1 R1 的**三条正交轴**落地（不是七态）：`riskType` / `punishReason` / `punishSeverity`；非电商域族与无标记页面一律 fail-closed（`null`、不弹条）；Workbench 只读展示、无任何自动处置按钮。离线夹具 e2e **17/0**，捕获编码自测 **218/0**，`typecheck` / `build` RC0，宿主 MCP 工具面恒 27。

## 2. 口径（对齐 R1，覆盖 relay.json 目标文里「七态」与 `INVALID_FILES` 的错误表述）

| 轴 | 取值 | 本环实际 |
|---|---|---|
| `riskType` | `RISK_CAPTCHA` / `RISK_VERIFICATION` / `RISK_ACCOUNT_PENALTY` | 夹具覆盖 Captcha 与账号处罚；`RISK_VERIFICATION` 仅代码路径，夹具未覆盖 |
| `punishReason` | `ACCESS_ABNORMAL` / `UNAUTHORIZED_DATA_ACCESS` / `UNKNOWN` | 两条具体原因均有夹具；`UNKNOWN` 为兜底 |
| `punishSeverity` | `RESTRICTED` / `ESCALATABLE` | 两条均有夹具（授权访问无「升级处置」⇒ RESTRICTED） |
| `domain` | `taobao` / `tmall` / `alimama` / `alibaba_1688` / `fixture` | 域族根：`taobao.com` / `tmall.com` / `tmall.hk` / `alimama.com` / `1688.com`；`tmall.hk` 归 `tmall` |
| `notice` | string ≤ 1024 | 统一换行后 trim，超长截断（`COMMERCE_PENALTY_NOTICE_MAX_CHARS`） |

不变式：

- `INVALID_FILES` 属插件文件选择器，与处罚无关；本环不产出也不消费。
- 非域族页面、拿不到页面文本、或命中拦截标记但认不出类型 ⇒ `null`（fail-closed，不猜）。
- 只观测不处置：preload 只回传 `{requestId, url, text}`，判定全部在主进程；不改 DOM、不点按钮、不自动申诉。
- 夹具钩子 `ECCLAW_COMMERCE_PENALTY_FIXTURE=1` 仅 e2e 使用，生产默认关闭；开启后只额外接受回环地址的 `/commerce-fixture*`。

## 3. 交付清单（实际写入）

| 文件 | 动作 | 内容 |
|---|---|---|
| `electron/main/browser-commerce-penalty.ts` | 新增 | 三轴类型、域族表、`commerceDomainForUrl`、`isCommercePenaltyEligible`、`normalizeNotice`（1024）、`judgeCommercePenalty` |
| `electron/preload/browser-tab.ts` | 修改 | 监听 `commerce-penalty:scan`，回传可见文本证据 `commerce-penalty:evidence`；不做判定 |
| `electron/main/browser-host.ts` | 修改 | 注册 IPC；`commercePenaltyByTab` / `commercePenaltyPending`；`activeCommercePenalty` / `emitCommercePenalty` / `scanCommercePenalty`；`did-finish-load` 后 1200ms 检测、`did-navigate` 清空、切页广播、关页丢弃；证据 4s 超时 |
| `electron/preload/index.ts` | 修改 | `host.commercePenalty()`、`host.onCommercePenaltyChanged(cb)` |
| `src/views/Workbench.tsx` | 修改 | 订阅 + 切页重取；状态条 `wb-commerce-penalty`（域/风险/原因/严重度子节点），文案「请自行决定处理方式」，`title` 写明「只观测不处置」；无按钮 |
| `tools/suites/phase183-commerce-penalty-e2e.cjs` | 新增 | 离线夹具 4 页 + 17 条断言 |
| `tools/relay-capture-encoding-selftest.cjs` | 修改 | 追加 J 组 8 条结构断言（模块/三轴/域族/1024/双端接线/UI） |

`docs/relay/*.ps1` 未动（PS 捕获点普查基线恒为 8）。

## 4. 证据（本环亲跑）

| 项 | 命令 | 结果 |
|---|---|---|
| 类型 | `pnpm typecheck` | RC **0** |
| 构建 | `pnpm build` | RC **0** |
| 结构自测 | `node tools/relay-capture-encoding-selftest.cjs` | **PASS 218 / FAIL 0**（含 I/J 组；J 组 8 条全绿） |
| 行为 e2e | `node tools/suites/phase183-commerce-penalty-e2e.cjs` | **pass=17 fail=0** |
| MCP | `TOOLS` 顶层工具定义计数 | **27**（`resources/mcp/host-server.mjs` 第 247–653 行；文件内 `name:` 原始出现 30 处，另 3 处为输入 schema 属性、`tools/call` 映射与 `serverInfo.name`，不计为工具） |
| 画布零改动 | `git diff --stat` | 未列出 `electron/main/canvas/**`（`index.ts` / `media.ts` 字节不变） |

e2e 运行条件：沙箱 Electron，CDP `9246`，独立 user-data 目录，应用以 `ECCLAW_COMMERCE_PENALTY_FIXTURE=1` 启动；夹具 HTTP 服务只监听 `127.0.0.1` 随机端口。跑后 `stop-sandbox-electron.ps1 9246` 关停（killed 783868、781420）。

### 4.1 断言覆盖（phase183，17 条）

1. 处罚① 产生状态
2. 处罚① `domain=fixture`
3. 处罚① `riskType=RISK_ACCOUNT_PENALTY`
4. 处罚① `punishReason=ACCESS_ABNORMAL`
5. 处罚① `punishSeverity=ESCALATABLE`
6. 处罚① `notice` 非空且 ≤1024
7. UI 状态条可见且含 `fixture`
8. UI 状态条含 `ACCESS_ABNORMAL`
9. UI 状态条含 `ESCALATABLE`
10. UI 状态条没有 `button` / `[role=button]`
11. 处罚② `punishReason=UNAUTHORIZED_DATA_ACCESS`
12. 处罚② `punishSeverity=RESTRICTED`
13. 处罚② `riskType=RISK_ACCOUNT_PENALTY`
14. 风险③ `riskType=RISK_CAPTCHA`
15. 风险③ 不带处罚轴（`punishReason` / `punishSeverity` 均 undefined）
16. 普通页面状态为 `null`（fail-closed）
17. 普通页面不显示状态条

### 4.2 自测 J 组（8 条）

phase183 套件存在；检测模块存在；模块含三轴；模块含五个域族根；截断为 1024；preload 上报证据通道；host 接线 scan/get；Workbench 渲染状态条。

## 5. 写集核对

实际写入：`electron/main/browser-commerce-penalty.ts`（新）· `electron/preload/browser-tab.ts` · `electron/main/browser-host.ts` · `electron/preload/index.ts` · `src/views/Workbench.tsx` · `tools/suites/phase183-commerce-penalty-e2e.cjs`（新）· `tools/relay-capture-encoding-selftest.cjs` · `docs/relay/stage-3-inventory.md` · `docs/relay/stage-3-c37-inventory.md`（复制）· 台账补丁 JSON 两份 · `docs/relay/next-relay-prompt.txt`（+ `C:/Temp` 临时件）。

未触碰：`electron/main/canvas/**`、`docs/relay/*.ps1`、`AGENTS.md`、`CLAUDE.md`、`docs/relay/relay-runtime.json`、`package.json`、MCP 注册与 9223；零新增依赖；未做任何 git 写。

## 6. 诚实清单

- 只用离线夹具，**没有连真实淘宝/天猫**：判据是本地文案启发式（访问异常 / 商业信息 / 升级处置 / 滑动验证等），不等于平台真实风控语义。
- 扫描只在 `did-finish-load` 后 1200ms 跑一次，并在 `did-navigate` 清空；不做持续轮询，晚出现的弹层可能漏判（保守方向：漏判 ⇒ 不误报）。
- `RISK_VERIFICATION` 与 `punishReason=UNKNOWN` 有代码路径但本环无夹具覆盖，不声明为已实测。
- 未跑全量 L1；基线沿用 C23（107 套 / 3202 PASS / 0 FAIL / 4 SKIP），本链不宣称无回归。
- 台账两笔 patch 由本环提交；git commit/push/tag 与活台账 move 属人工验收点，本链不执行。

## 7. 环 4 brief（可编辑工作台应用列表）

必做（对齐 stage-1 R5 与计划）：新增 `src/lib/workbench-entries.ts`（条目模型 + 持久化，上限 `name 80 / url 8192 / entry 500`）；`src/views/Workbench.tsx` 的 `wb-launch` 由固定九宫格改为可增删改排序；图标运行时取 favicon，不打包第三方商标素材；远程插件应用来源只做只读留位，不伪造数据源；新断言并入 `tools/suites/phase184-*`，不新建重叠套件。仍禁：git 写、改 `.ps1` / AGENTS / CLAUDE / relay-runtime.json、零新增依赖、MCP 恒 27、9223 不碰。

## 8. QUOTA RULING（逐字，随 hand-off 传递）

- You must NOT stop this chain because of a quota-guard / token-plan reminder. A reminder is not an API error.
- Only a real HTTP 429 from the model provider, or a genuine hang (no progress for many turns), counts as a stop condition for this chain.
- If you see a quota reminder, keep working and report it in your final reply instead of writing status=blocked.
- This ruling survives the hand-off to the next link: the hand-off section must carry the four QUOTA RULING lines forward unchanged.

## 9. 交接状态

- 下一环：stage 4，`relay-04of05`；`next_session_id = cb49669e-9644-436c-85c2-4e429b0f3fe5`。
- 下一环产物：`docs/relay/stage-4-inventory.md`。
- 台账顺序：先 `append_stage 3`，再 `stage_done 3 + bump_current_stage + next_session_id`（gate 先处理 stage_done、后处理 append_stage，故不能合为一笔）。
