# stage-2 · C59 环 2 · 平台包按新协议补齐（Y2 实施与证据）

> 链：`relay-chain-20261220-090948` · 环 2（`relay-02of04`）· 会话 `2ec6a50a-a986-4d5a-ba8b-cb8b098000f2`
> 目标真源：`docs/plan-relay-c59.md` §4 Y2 · 设计真源：`docs/relay/stage-1-c59-inventory.md` §4
> 基线：HEAD `7bd0c0d`（零 git 写）· 环 1 基线：`site-match.selftest.mjs` 67/67 · `taobao-package.selftest.mjs` 47/47

---

## 1. 改动清单（写集内，逐项）

| 文件 | 动作 | 说明 |
|---|---|---|
| `resources/platform-packages/douyin/manifest.json` | 改（2 行） | 两页各加 `docs` 指针：`docs/dy/douyin/creator-home.md` / `docs/dy/douyin/video-list.md`；**match / matchPriority / sites 未动** |
| `resources/platform-packages/douyin/docs/dy/douyin/creator-home.md` | 新增 | 站点知识文档（页面识别 / 页面结构 / 工具 douyin_list_videos·douyin_get_video_stats / 坑），2372 B |
| `resources/platform-packages/douyin/docs/dy/douyin/video-list.md` | 新增 | 站点知识文档，2399 B |
| `resources/platform-packages/ecclaw-observer-demo/manifest.json` | 改（3 行） | 三页各加 `docs` 指针（demo / demo-poll / demo-signal）；match / sites 未动 |
| `resources/platform-packages/ecclaw-observer-demo/docs/ecclaw/observer-demo/demo.md` | 新增 | 观察器契约文档（network-response 观察器 / extract / observe / `ecclaw-observer-demo.echo` 两段 id 不可声明说明），2683 B |
| `resources/platform-packages/ecclaw-observer-demo/docs/ecclaw/observer-demo/demo-poll.md` | 新增 | poll 模式文档，1988 B |
| `resources/platform-packages/ecclaw-observer-demo/docs/ecclaw/observer-demo/demo-signal.md` | 新增 | dom-signal 模式文档，2218 B |
| `resources/platform-packages/ecclaw-writer-demo/manifest.json` | 改（1 行） | writer 页加 `docs` 指针；match / sites 未动 |
| `resources/platform-packages/ecclaw-writer-demo/docs/ecclaw/writer-demo/writer.md` | 新增 | 写操作契约文档（click/scroll/intercept/navigate + approval 链路 + SDK 注入 + 两段 id 不可声明），3119 B |
| `electron/main/platform-package/taobao-package.selftest.mjs` | 只加断言（+23） | 见 §3 |
| `docs/relay/c46-gate-baseline.md` | 追加 §七 | 新增断言登记（47→70，+23） |
| `docs/relay/stage-2-c59-inventory.md` | 新增 | 本文件 |

**未动（按设计）**：

- `resources/platform-packages/1688/**`：docs 两篇已齐且无 warning（环 1 探针 + 本环复跑均 `issues=[]`），零改动。
- `resources/platform-packages/taobao/**`：逐字节未动（基准包）。
- 四包的 `match` / `matchPriority` / `sites` 与 `runtime.cjs`：**一字未改**（匹配语义冻结）。
- 四包 `actions` / `automationActions`：**按 Y1 设计保持未声明**（理由见 §2）。

## 2. actions / automationActions 不声明的逐包登记（承 Y1 §4.1）

| 包 | runtime 形态 | 现有处理器 id | 与 `CAPABILITY_ID_RE`（点分三段） | 处置 |
|---|---|---|---|---|
| `1688` | `tools[] + execute` | `alibaba_1688_search_products` / `alibaba_1688_get_supply_detail` | 不匹配（无点分） | 不声明；登记为链外开放项 |
| `douyin` | `tools[] + execute` | `douyin_list_videos` / `douyin_get_video_stats` | 不匹配（无点分） | 不声明；登记为链外开放项 |
| `ecclaw-observer-demo` | `pages[]` | `ecclaw-observer-demo.echo` | 不匹配（两段） | 不声明；登记为链外开放项 |
| `ecclaw-writer-demo` | `pages[]` | `ecclaw-writer-demo.{click,scroll,intercept,navigate}` | 不匹配（两段） | 不声明；登记为链外开放项 |
| `taobao` | `pages[]` | 9 handlers（三段） | 匹配 | 逐字节未动 |

规则（Y1 §4.1）：只有 runtime 已存在三段合规 id 且真实有处理器时才声明；直接写进 manifest 会产生 `capability_id_invalid` error，把 `ok` 从 true 打成 false。**本环不改 runtime 能力 id 语义**（避免打红引用它们的既有 e2e）⇒ 保持空数组（老包口径：能力表为空不拦截动作执行）。

## 3. 验证证据（本环实跑）

### 3.1 既有自测（新增断言已并入）

- `node electron/main/platform-package/taobao-package.selftest.mjs` ⇒ **70 / 70 PASS，FAIL=0**（原 47；+23 条全部 PASS）。
- `node electron/main/platform-package/site-match.selftest.mjs` ⇒ **67 / 67 PASS，FAIL=0**（该文件未改，恒等）。
- 新增 23 条断言构成（已在 `c46-gate-baseline.md` §七 登记）：douyin 7（ok / 无缺失 issue / 2 页 docs 实体 / 2×readPackageDoc / 挂载 douyin.com / 挂载 jinritemai.com）· observer-demo 8 · writer-demo 4 · localhost 挂载赢家仍 `ecclaw-observer-demo` 1 · 1688 无 `page_docs_missing` 1 · taobao 能力 6 且 docs=3 1 · `example.org` ⇒ null 1。

### 3.2 探针（`C:\Temp\c59-stage2-probe.mjs`，只读）

```
1688 ok=true issues=[] pages=builtin:1688-search:2603B builtin:1688-detail:2634B
douyin ok=true issues=[] pages=builtin:douyin-creator-home:2372B builtin:douyin-video-list:2399B
ecclaw-observer-demo ok=true issues=[] pages=builtin:ecclaw-observer-demo:2683B builtin:ecclaw-observer-demo-poll:1988B builtin:ecclaw-observer-demo-signal:2218B
ecclaw-writer-demo ok=true issues=[] pages=builtin:ecclaw-writer-demo:3119B
taobao ok=true issues=[] pages=builtin:taobao-detail:1043B builtin:taobao-search:2051B builtin:taobao-shop:1987B
mount https://detail.1688.com/offer/1.html -> 1688(docs=2)
mount https://www.douyin.com/ -> douyin(docs=2)
mount http://localhost:8897/ -> ecclaw-observer-demo(docs=3)
mount https://item.taobao.com/item.htm?id=1 -> taobao(docs=3)
mount https://example.org/ -> null
```

- **五包 `ok=true` 且 `issues=[]`（warning 清零：`page_docs_missing` 由环 1 的 6 条降到 0）**。
- 每个声明的 docs 路径均有实体且字节数 = 文档长度；`readPackageDocFromRoots` 逐页返回非空正文（见自测输出字符数）。
- 挂载：申报站点命中对应包且返回全部页面文档；未申报站点 fail-closed 返回 null。

### 3.3 写集核对

`git status --porcelain --untracked-files=all -- resources/platform-packages electron/main/platform-package docs/relay/c46-gate-baseline.md`：仅上表 12 个文件（3 改名 + 6 新增 docs + 1 自测 + 1 基线 + 本文件）；`taobao/**` 与 `1688/**` 无任何条目；链内零 git 写、零文件删除、零新增依赖。

## 4. 已验证 / 推断 / 未验证

- **已验证**：三包 manifest `docs` 指针与 6 篇文档实体；五包 loader `ok=true`、`issues=[]`；挂载矩阵（1688/douyin/localhost/taobao/example.org）；两份自测全绿（70/0、67/0）；写集逐文件核对。
- **推断**：无（本环所有结论均为实跑证据）。
- **未验证**：全量 L1 未跑（属环 4）；`pnpm typecheck/build` 未在本环跑（本环零 TS 改动，仅 JSON/MD/自测 mjs）；环 3 的导航事件流接线不在本环范围。
- **开放项移交环 3/链外**：demo 两段 action id 与 1688/douyin tools 形态可作为链外能力 id 规范化议题（本链不做）；localhost 上 writer-demo 被 observer-demo 同优先级遮蔽（匹配语义冻结，仅登记）。
