# 电商工具箱 E40 执行报告 · 交互态跨轮像素基线（2026-12-25）

> 阶段：E40（顺延批次，承接 E39 交接卡 §七 第 1 条「交互态像素基线」）
> 仓库：`F:\soft\00selfmade\ecclaw`
> 铁律唯一源：`AGENTS.md` · 本轮**零产品代码改动**（`src/**` / `electron/**` / `resources/**` / `electron-builder.yml` / `package.json` / `electron.vite.config.ts` 一字未动）

---

## 一、目标

E39 已把 `--interaction` 交互态清单做到 **13 态**，但交互态**没有跨轮像素基线**（页面态从 E36 起就有 `--compare` / `--clean-ref` 逐张 sha256 对照）。本轮：

1. 在编排器物化三份交互态逐张 sha256 对照：干净态 ⇄ 有数据态、有数据态 ⇄ 参考目录、干净态 ⇄ 参考目录；
2. 参考目录默认取 E39 实跑产物（`<TMP>\e39-audit\e37-audit-interaction-{clean,data}-shots`），CLI 可覆盖；
3. 报告（JSON + Markdown + stdout 摘要）呈现对照结果；参考目录不存在 ⇒ 对应字段 `null`（不拿缺目录冒充「全 diff」）；
4. 离线自检覆盖新增逻辑；端到端实跑拿回真实基线对照并判读差异。

---

## 二、改了什么（盘上回读）

| 文件 | 动作 | 盘上回读 |
|---|---|---|
| `tools/e36-visual-audit.cjs` | 改 | 41,456 B / sha256 `0B452BFB…` |
| `tools/e36-visual-audit-selftest.cjs` | 改 | 27,186 B / sha256 `85EE62F8…` |
| `docs/ecommerce-integration/ec-36-visual-audit-usage.md` | 改 | 15,430 B / sha256 `EC05DA65…` |
| `docs/ecommerce-integration/ec-40-report.md` | **新增** | 本文件 |
| `docs/relay/c46-gate-baseline.md` | 改（新增 §六十二） | 既有基线数值一个未改 |
| `README.md` | 改（§5.253 + L269 索引行） | 见文件 |
| `task.md` | 改（第二百六十一阶段） | 见文件 |

编排器改动细目：

- 新增常量 `INTERACTION_REFS = { clean: <TMP>\e39-audit\e37-audit-interaction-clean-shots, data: <TMP>\e39-audit\e37-audit-interaction-data-shots }`；
- 新增纯函数 `compareInteractionDirs(baseDir, { hasClean, hasData, dataRefDir, cleanRefDir })`，复用页面态的 `compareDirs`（同名 PNG 逐一 sha256）；参考目录不存在时对应项 `null`；缺干净态时干净侧两项 `null`；
- `runVisualAudit` 报告新增三字段：`compareInteractionCleanVsData` · `compareInteractionDataVsRef` · `compareInteractionCleanVsRef`（仅 `--interaction` 档产出）；
- `renderMarkdown` 第五节新增三行（含 diff 清单 / 仅对方有 / 仅本方有）；
- CLI 新增 `--interaction-data-ref <dir>` / `--interaction-clean-ref <dir>` 与 usage 说明；
- stdout JSON 摘要新增三字段；`module.exports` 新增 `compareInteractionDirs` · `INTERACTION_REFS`。
- **未改** `tools/e37-interaction-shots.cjs`（26,329 B / `001B5F30…` 与 E39 一致）；**未改** E35 三文件；**未新增套件**（122 恒等）。

---

## 三、交互态对照实测（端到端第二轮即首轮成功，无返工）

| 对照 | 参考 | same | diff | 仅本方有 | 仅对方有 |
|---|---|---|---|---|---|
| 交互态 · 干净态 vs 有数据态 | 本次另一档 | **1** | **7** | 0 | **5** |
| 交互态 · 有数据态 vs 参考目录 | `e39-audit\e37-audit-interaction-data-shots`（13 张） | **12** | **1** | 0 | 0 |
| 交互态 · 干净态 vs 参考目录 | `e39-audit\e37-audit-interaction-clean-shots`（8 张） | **7** | **1** | 0 | 0 |

- 干净 vs 有数据：`same 1` = `page-history-clear-data.png`（删除浏览数据弹窗两档一致）；`diff 7` = 有差异的 7 个态（编辑器 / 校验错误 / 侧栏 / 两处搜索 / 平台包探测 / 更多菜单）；`仅对方有 5` = 干净态豁免的 5 个态（无数据不出图）。
- **跨轮唯一 diff = `page-wb-menu.png`**（干净态与有数据态各 1 张）。
- 页面态三份对照与 E39 口径一致：干净 vs 有数据 same 0 / diff 14；有数据 vs `e35-shots` same 0 / diff 14；干净 vs `e33-shots` same 0 / diff 11 / 仅本轮有 3。

### 唯一 diff 的判读（已肉眼过目 + 记录对照）

| 项 | E39 参考 | E40 本次 |
|---|---|---|
| `wb-menu` 有数据态字节 | 181,031 | 179,964 |
| `wb-menu` 干净态字节 | 179,134 | 178,490 |
| 文本长度（有数据 / 干净） | 622 / 613 | 622 / 613（逐字相同） |
| 尺寸 | 2522×1518 | 2522×1518 |
| 画面差异 | 工作台左上角时钟 **22:09** | 工作台左上角时钟 **22:22** |

→ 差异来源是**工作台桌面上显示的实时时钟**（两次实跑相隔约 13 分钟），属**时钟驱动的时间显示**，**不是布局或内容回归**；菜单本体、卡片、状态栏其余像素逐字节一致。其余 12 张（有数据）/ 7 张（干净）与 E39 参考**逐字节相同**，证明交互态取证在当前安装件上可复现。

---

## 四、实测（台账数字一律盘上回读）

### 4.1 离线自检

`node tools/e36-visual-audit-selftest.cjs` ⇒ **PASS=155 / FAIL=0**（exit 0）。E39 为 130/0 ⇒ **+25**（第 10 组「E40 交互态像素基线」）。

### 4.2 收口门禁（三项恒等 ⇒ 零断言变更）

| 项 | 实测 | 基线 | 基线一致 | 耗时 |
|---|---|---|---|---|
| out 自测 | **99 / 0** | 99/0 | true | 1,994 ms |
| GUI 跑批器自测 | **219 / 0** | 219/0 | true | 14,237 ms |
| ecommerce 自测 | **1574 / 0 / WARN 3** | 1574/0/3 | true | 15,751 ms |

WARN 3 = E1 既有 `prompts:*reconstructed_diff`。

### 4.3 端到端

`node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e40-audit`
⇒ **`ok: true`** / **`problems: []`**；窗口 `2026-12-25T14:17:31.686Z → 14:22:58.369Z`（约 5 分 27 秒）；**49 张 PNG**（页面态 14 + 14，交互态 8 + 13），全部 **2522×1518**；报告 `e36-visual-audit.json` 60,556 B / `e36-visual-audit.md` 8,019 B。

- 页面态 28/28（干净 14 + 有数据 14）。
- 交互态干净：13 条记录 = 8 张图 = 7 必过全过 + 5 豁免 + 1 尽力而为（`history-clear-data`，`problems: []`）；有数据：13 张 = 12 必过全过 + 0 豁免 + 1 尽力而为（`problems: []`）。

### 4.4 恒等项

- 宿主 MCP 工具数 **27**（盘上回读 `resources/mcp/host-server.mjs`）；GUI 套件数 **122** 恒等；零产品代码改动；零新增 npm 依赖；零字面量 PowerShell 捕获；未跑 L1 全量（零源码 / 零套件改动 ⇒ 未达触发条件）；未跑真站套件；未出包。

---

## 五、诚实清单

1. 本轮**未 commit / 未 push**（未获逐文件点名授权）；开工时工作区干净——E38/E39 已在先前提交 `6a99a4e` / `6856249` / `4da3440` 入库（`origin/main` ahead 84，未 push）。
2. 机器判据 ≠ 肉眼观感：本轮只对唯一 diff（`wb-menu`）做了肉眼对照；其余「逐字节相同」来自 sha256，不是逐张重看。
3. 参考基线捕获于**同一台机器同一安装件**；跨机 / 跨版本 sha256 必然不同（时钟、字体、窗口几何、系统主题），参考目录不存在时对照字段为 `null`。
4. 交互态基线仍含**时间敏感元素**（工作台桌面时钟）⇒ 每轮 `wb-menu` 两张预计恒 diff；后续若要「零噪声基线」，需产品侧可测试冻结时钟或截图前遮钟（属产品代码改动，需裁决）。
5. 未纳入：自动化「历史清空确认框」「问题脚本删除确认框」（需先给 E35 夹具补运行历史 / 问题脚本）。
6. 加载态未覆盖；权限类实测延后；对话页恒空态；宿主事件「增量事件流」首屏恒空。
7. 新自检只覆盖离线契约（合成 PNG 目录 + 渲染 + CLI 接线字符串），不连任意真实目录（默认参考目录的真实张数由端到端实跑体现）。
8. 运行期产物全部落 `C:\Temp\ecclaw-verify\`（铁律 5）⇒ 不入库。

---

## 六、证据路径

- 仓外：`C:\Temp\ecclaw-verify\e40-audit\`（`e36-visual-audit.json` 60,556 B / `e36-visual-audit.md` 8,019 B · 4 个图组 49 张 PNG · 4 组隔离 profile）· `C:\Temp\ecclaw-verify\e40-run.out`（stdout，2,311 B）。
- 参考目录：`C:\Temp\ecclaw-verify\e39-audit\e37-audit-interaction-clean-shots\`（8 张）· `...\e37-audit-interaction-data-shots\`（13 张）。
- 复现命令：

```powershell
cd F:\soft\00selfmade\ecclaw
node tools/e36-visual-audit-selftest.cjs
node tools/e36-visual-audit.cjs --exe "C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction --out C:\Temp\ecclaw-verify\e40-audit
```

---

## 七、下一棒候选（沿用 E39 交接卡 §七，已做项划掉）

1. ~~交互态像素基线~~（E40 已做；唯一噪声 = 工作台时钟）。
2. 自动化确认框补态：先给 E35 夹具补运行历史 / 问题脚本（改 E35 需同步更新自检里 E35 三文件 sha256 登记）。
3. 加载态取证：需产品侧可测试 hook 或人为节流（产品代码改动，需裁决）。
4. 宿主事件「增量事件流」的磁盘回填（产品行为变更，需用户裁决）。
5. 权限类实测（需用户授权准备环境）。
6. 既有排版缺陷（平台包右栏栅格崩坏 / host 家族竖排 / 画布缩放条压节点）——产品侧裁决。
7. （可选）给时钟类噪声做「时间敏感区域豁免」：例如对 `wb-menu` 采用内容判据而非字节像素基线，或允许登记「预期 diff 白名单」（需产品/口径裁决，本轮未做）。
