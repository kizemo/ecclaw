# E39 执行报告 · 交互态取证第三批（11 → 13 态）+ 交互态文本判据

> 阶段：E39（顺延批次，承接 E38 交接卡 §七 第 1 条「交互态第 12~N 态：补『平台包详情』『宿主事件明细展开』」）
> 日期：2026-12-25 · 仓库：`F:\soft\00selfmade\ecclaw`
> 边界：**零产品代码改动**（`src/**` / `electron/**` / `resources/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动）· 零新增 npm 依赖 · 宿主 MCP 工具数 **27** · 零新增 GUI 套件（**122** 恒等）· 不改 E35 任何文件 · 运行期产物只落 `C:\Temp\ecclaw-verify\`。

---

## 一、目标

| # | 目标 | 验收判据 | 状态 |
|---|---|---|---|
| 1 | 新增「平台包详情」交互态 | `packages-probe`：平台包页点「探测能力」→ 卡片出现能力明细（「能力 N 项 · 页面 M 个」） | ✅ |
| 2 | 新增「宿主事件明细」交互态 | `host-replay-detail`：宿主事件页点「回放」→ `replay-kind-count`「命中 N 条」+ 事件清单 | ✅ |
| 3 | 交互态判据支持无 testid 的纯文本明细 | `expectText` + `visibleTextJs` / `scrollTextIntoViewJs`（最小面积可见匹配元素） | ✅ |
| 4 | 离线契约自检覆盖新增项 | `node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=130 / FAIL=0**（E38 117/0，+13） | ✅ |
| 5 | 端到端实跑 | 第二轮 `ok: true` / `problems: []`；门禁三项恒等（99/0 · 219/0 · 1574/0/3） | ✅ |
| 6 | 新增 3 张逐张肉眼过目 | 每张给出 PASS/FAIL + 可辨识文案（3/3 PASS） | ✅ |
| 7 | 铁律 23 登记新基线 | `docs/relay/c46-gate-baseline.md` §六十一；既有基线数值一个不改 | ✅ |
| 8 | 自动化历史清空 / 问题脚本删除确认框 | 需要先给 E35 夹具补运行历史 / 问题脚本 ⇒ **本轮未做**（诚实记账） | ⏸ |

---

## 二、改了什么

1. `tools/e37-interaction-shots.cjs`（改，26,329 B / sha256 `001B5F30…`）
   - 新增 2 个交互态：
     - `packages-probe`（view=`packages`，`expectText: '项 · 页面'`，clean/data 均必过）：`clickExactTextJs('packages', '探测能力')`；
     - `host-replay-detail`（view=`host`，`expect: 'replay-kind-count'`，`requiresData: true`，clean 豁免 / data 必过）：`clickExactTextJs('host', '回放')`。
   - 新增 `visibleTextJs(text)` 与 `scrollTextIntoViewJs(text)`：遍历 `body *` 中可见且文本包含 needle 的元素，取**面积最小**的那个判「出现」并 `scrollIntoView({block:'center'})`。
   - 捕获循环：`targetExpr = st.expect ? visibleTestIdJs(...) : visibleTextJs(st.expectText)`；报告的 `expect` 字段记 `st.expect || st.expectText`。
2. `tools/e36-visual-audit-selftest.cjs`（改，22,263 B / sha256 `6D0566DD…`）
   - 新增第 9 组「E39 交互态第三批 + 文本判据」**+13** 条（两个新 key 存在 · 总数 13 · 分层 4 条 · 文本判据 1 条 · 三档计数 3 条 · 模块源码 2 条）。
   - 原第 7 组两处「必须有 `s.expect`」放宽为「`s.expect || s.expectText`」；原第 8 组「交互态总数 11」等值改为「≥ 11」（精确值 13 归第 9 组）。
3. `docs/ecommerce-integration/ec-36-visual-audit-usage.md`（改）：13 态清单 + 文本判据口径 + 期望 PASS=130 + 产物张数。
4. `docs/relay/c46-gate-baseline.md`（改）：新增 §六十一 登记新自测基线（**既有基线数值一个未改**）。
5. `README.md`（改）：§5.252 + L269 索引行。
6. `task.md`（改）：第二百六十阶段。

### 没做什么

- 零产品代码改动；零新增依赖；零新增 GUI 套件；零字面量 PowerShell 捕获；未改 E35 文件；未跑 L1 全量（零源码 / 零套件改动 ⇒ 未达触发条件）；未跑真站套件；未出包；未 commit / 未 push（未获逐文件点名授权）。

---

## 三、交互态清单（13 态）

| # | 态 key | 形态 | 目标判据 | 档 | 干净态 | 有数据态 |
|---|---|---|---|---|---|---|
| 1 | `automation-editor` | 弹层 · 模态脚本编辑器 | `auto-ed-mask` | required | 必过 | 必过 |
| 2 | `automation-editor-invalid` | 错误态 · 表单实时校验 | `auto-ed-error` | required | 必过 | 必过 |
| 3 | `automation-delete-confirm` | 对话框 · 内联删除确认 | `auto-delete-confirm-box` | required | 豁免 | 必过 |
| 4 | `chat-side` | 二级抽屉 · 内嵌浏览器侧栏 | `chat-side` | required | 必过 | 必过 |
| 5 | `files-doc-preview` | 二级面板 · 文档预览 | `doc-preview` | required | 豁免 | 必过 |
| 6 | `canvas-export-panel` | 二级抽屉 · 导出面板 | `canvas-export-panel` | required | 豁免 | 必过 |
| 7 | `history-clear-data` | 对话框 · 删除浏览数据 | `wb-clear-data` | best-effort | 尽力而为 | 尽力而为 |
| 8 | `help-search` | 二级结果 · 帮助页搜索命中 | `help-result-0` | required | 必过 | 必过 |
| 9 | `settings-search` | 二级结果 · 设置搜索命中 | `set-hits-count` | required | 必过 | 必过 |
| 10 | `wb-menu` | 弹出菜单 · 浏览器更多菜单 | `wb-menu-clear-data` | required | 必过 | 必过 |
| 11 | `canvas-export-svg-panel` | 二级抽屉 · 导出 SVG 选项 | `canvas-export-svg-panel` | required | 豁免 | 必过 |
| 12 | `packages-probe` | 详情展开 · 平台包能力明细 | `expectText: '项 · 页面'` | required | 必过 | 必过 |
| 13 | `host-replay-detail` | 明细展开 · 宿主事件历史回放 | `replay-kind-count` | required | 豁免 | 必过 |

分组：干净态必过 **7** · 干净态豁免 **5** · 有数据态必过 **12** · 尽力而为 **1**。

- 平台包数据来源：内置包（`resources/platform-packages`：1688 / 抖音 / 观察器示例包 / 写操作示例包 / 千牛搜推 / 淘宝天猫）+ 有数据态夹具包（`demo-shop` / `demo-crm`）。夹具 runtime 只导出 `{ packageId, pages: {...对象} }`，探测契约（数组形态）读不到 ⇒ 卡片显示「能力 0 项 · 页面 0 个 · 探测提示：runtime 未导出平台包对象」；内置包显示真实能力（如 1688「能力 2 项 · 页面 0 个 · 工具：alibaba_1688_search_products、alibaba_1688_get_supply_detail」、观察器示例包「能力 1 项 · 页面 3 个」）。
- 宿主事件回放明细：有数据态夹具 12 条事件从磁盘 JSONL 读回 ⇒ `replay-kind-count` 显示「命中 12 条」+ 12 行事件（`#1 observe demo-shop 2026/12/25 17:10:00 · {...}`）。

---

## 四、结果（台账数字盘上回读）

### 4.1 门禁（三项恒等 ⇒ 零断言变更）

| 项 | 实测（第二轮） |
|---|---|
| out 自测 | **99 / 0**（exit 0 · 1,831 ms · `baselineMatch: true`） |
| GUI 跑批器自测 | **219 / 0**（exit 0 · 12,911 ms · `baselineMatch: true`） |
| ecommerce 自测 | **1574 / 0 / WARN 3**（exit 0 · 13,528 ms · `baselineMatch: true`） |

### 4.2 离线契约自检

`node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=130 / FAIL=0**（exit 0）。E38 为 117/0 ⇒ **+13**（新增第 9 组）。

### 4.3 端到端（第二轮 · 最终）

`node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e39-audit`
⇒ **`ok: true`** / `problems: []`；窗口 `2026-12-25T14:04:08.152Z → 14:09:30.775Z`（约 5 分 23 秒）；共 **49 张 PNG**（页面态 28 + 交互态 21）。

- 页面态 **28/28**（干净 14 + 有数据 14）全部字节 > 1000 ∧ U+FFFD = 0。
- 交互态：
  - 干净态 **13 条记录 = 8 张图**（7 必过全过 + 5 豁免无图 + 1 尽力而为 `history-clear-data`，`problems: []`）；
  - 有数据态 **13 张图**（12 必过全过 + 0 豁免 + 1 尽力而为，`problems: []`）。
- 新增态字节：`packages-probe` clean **327,069** / data **303,541**；`host-replay-detail` data **175,687**。
- 图像尺寸：**2522×1518 × 49 张**（`geometries` 段）。
- sha256 对照：干净 vs 有数据 `same 0 / diff 14`；干净 vs E33 `same 0 / diff 11 / 独有 3`；有数据 vs E35 `same 0 / diff 14`（`same: 0` 仍为几何差异所致，E33/E35 2520×1577 vs 本轮 2522×1518）。

### 4.4 首轮暴露文本判据命中错元素（已修并第二轮复跑坐实）

首轮实跑机器判据全过（`ok: true`），但逐张过目发现 `packages-probe` 两张图停在页面顶部——**看不到能力明细**。根因：`scrollTextIntoViewJs` / `visibleTextJs` 取第一个包含 needle 的元素，命中的是 `body` / `main` 这类外层容器（面积最大）⇒ `scrollIntoView` 等于没滚。已改为**面积最小的可见匹配元素**（最内层 `<p>`），第二轮复跑：`packages-probe` clean 255,422 → **327,069 B** / data 266,442 → **303,541 B**，画面滚到包卡片区，能力明细清晰可读。**产品代码零改动**。

### 4.5 逐张肉眼过目（新增 3 张 · 全部 PASS）

| # | 图 | 结论 | 可辨识文案 |
|---|---|---|---|
| 1 | `packages-probe`（干净） | PASS | 内置包卡片：1688「站点：1688.com、*.1688.com（优先级 10）· 页面：search、detail · 文档 2 篇 · 能力 2 项 · 页面 0 个 · 工具：alibaba_1688_search_products、alibaba_1688_get_supply_detail」；抖音「能力 2 项」；观察器示例包「能力 1 项 · 页面 3 个」；写操作示例包「能力 4 项 · 页面 1 个」；千牛搜推「能力 9 项 · 页面 4 个」；淘宝/天猫「能力 16 项 · 页面 5 个」 |
| 2 | `packages-probe`（有数据） | PASS | 另含夹具包：演示 CRM 平台包「能力 0 项 · 页面 0 个 · 探测提示：runtime 未导出平台包对象」、演示店铺平台包同为 0 项（夹具 runtime 形状声明不符，属夹具局限非产品缺陷） |
| 3 | `host-replay-detail`（有数据） | PASS | 历史回放区块：「当前 12 条，覆盖 1 天，占用 2.3 KB（明文 1 个分片 / 归档 0 个）」、「命中 12 条」、12 行事件（`#1 observe demo-shop 2026/12/25 17:10:00 · {"title":"演示商品 1","price":99,"stock":50}` …）；右侧「回放」按钮竖排为既有排版现象（E37 已记账，非本轮回归） |

---

## 五、诚实清单

① 本轮**未 commit / 未 push**（未获逐文件点名授权；E38 的 8 个文件亦仍在工作区未提交）；② 机器判据 ≠ 肉眼观感；③ 加载态未覆盖（瞬时中间帧无法确定性截停）；④ 自动化「历史清空确认框」「问题脚本删除确认框」未纳入（需先给 E35 夹具补运行历史 / 问题脚本，且会触发 E35 文件 sha256 登记更新）；⑤ 交互态没有跨轮像素基线（E38 交接卡 §七 第 2 条候选）；⑥ `packages-probe` 的文本判据是「最小面积可见匹配」启发式，产品改文案（「项 · 页面」）会失配；⑦ 夹具 runtime 与探测契约不同形状 ⇒ 夹具包能力显示 0 项，未改夹具（改 E35 需按铁律 23 更新 E35 三文件 sha256 登记）；⑧ 页面态跨轮 `same: 0` 归因几何差异，未做逐像素差分；⑨ 未跑 L1 全量；⑩ 未跑真站套件；⑪ 未出包；⑫ 权限类实测延后；⑬ 运行期产物全部落 `C:\Temp\ecclaw-verify\` ⇒ 不入库。

---

## 六、证据路径

```
C:\Temp\ecclaw-verify\e39-audit\e36-visual-audit.json      ← 最终报告（含 interaction 段 + geometries）
C:\Temp\ecclaw-verify\e39-audit\e36-visual-audit.md        ← 人可读报告
C:\Temp\ecclaw-verify\e39-audit\e36-audit-clean-shots\     ← 14 张
C:\Temp\ecclaw-verify\e39-audit\e36-audit-data-shots\      ← 14 张
C:\Temp\ecclaw-verify\e39-audit\e37-audit-interaction-clean-shots\ ← 8 张
C:\Temp\ecclaw-verify\e39-audit\e37-audit-interaction-data-shots\  ← 13 张
C:\Temp\ecclaw-verify\e39-run.out                          ← 首轮 stdout（滚动修复前）
C:\Temp\ecclaw-verify\e39-run2.out                         ← 第二轮 stdout（最终）
```

复现命令：

```powershell
cd F:\soft\00selfmade\ecclaw
node tools/e36-visual-audit-selftest.cjs
node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e39-audit
```

---

## 七、下一棒候选（沿用 E38 交接卡 §七，未做的顺延）

1. **交互态像素基线**：拿本轮 `e39-audit\e37-audit-interaction-*-shots`（干净 8 + 有数据 13）当参考基线，在编排器加交互态 clean/data 与参考目录的逐张 sha256 对照（像页面态那样）。
2. **自动化确认框补态**：先给 E35 夹具补运行历史 / 问题脚本（改 E35 需同步更新自检里的 E35 三文件 sha256 登记，按铁律 23 记账），再纳入 `auto-history-clear-confirm` / `auto-issue-delete-confirm`。
3. **加载态取证**：需产品侧加可测试 hook 或人为节流（属产品代码改动，需裁决）。
4. **宿主事件「增量事件流」的磁盘回填**：属产品行为变更，需要用户裁决。
5. **权限类实测**：需要用户授权准备环境后再做。
6. **既有排版缺陷**：平台包页右栏栅格崩坏、host 家族「回放 / 汇总」竖排、画布缩放条压节点 —— 属产品代码改动，需产品侧裁决。
