# ecclaw 电商工具箱 E112 报告：e36 覆盖路径期望 PNG 口径修正（分数 visualViewport 反推 ⇒ 整数覆盖视口 × DPR）+ 两格端到端复测

> 日期：2026-12-30 · 阶段序：**333** · 性质：**代码轮**（`tools/**` 改动 **2 文件** · `src/**` / `electron/**` / `resources/**` **全未动** · 零新增 npm 依赖 · 宿主 MCP 工具数恒 **27** · GUI 套件数 **122** 恒等 · 视口覆盖库导出数恒 **9** · e36 导出数恒 **63** · 新增可达性库导出数恒 **5**）· 上一棒：`handoff-ecclaw-ecommerce-e111-2026-12-30.md` · 登记：`docs/relay/c46-gate-baseline.md` §一百三十四

## 一、背景与选题

E111 收口时把「e36 的 `expectedPng` 在 CDP 覆盖路径下有 1 px 诊断偏差」**登记在案但未修**，并在 §九 明确写「**若下一棒开代码轮，这是首选候选**」。**E112 就是那一轮**（E111 §九 候选 3，代码轮）。

家规（`AGENTS.md`）要点：MCP 工具数恒 27、无新增依赖；禁 `git add -A` / `git add .`，只逐文件点名 `git add --`；Conventional Commits；收官三段提交 docs(verify) → docs(ledger) → docs 回填 hash，**不 amend**；`handoff-*.md` / `prompt-*.md` 不提交；接力 prompt **会话内直出**（只写指针、不复述本卡正文）；每轮收尾必须附「非技术语言简述」。

---

## 二、本轮最重要的一条结论：偏差只出在「覆盖路径」，且真值口径与库口径**已经同源**

### 2.1 E111 的实测根因（盘上复算，来源 `C:/Temp/ecclaw-verify/e111/audit-2520x1363/e36-visual-audit.json`）

| 项 | E111 RUN A 实测值 |
| --- | --- |
| `inner`（整数视口） | **1440 × 779** |
| `visualViewport` | 1440 × **779.4285888671875**（**分数**） |
| DPR | 1.75 |
| 旧 `expectedPng` | `round(vvH × dpr)` = round(779.4285… × 1.75) = **2520 × 1364** |
| 实测 PNG | **2520 × 1363**（28 张全命中） |
| 旧 `pngMatch` | **false** |

**机制**：Chromium 在 `Emulation.setDeviceMetricsOverride` 生效期间，把设备像素**上取整**后再除回 DPR ⇒ `visualViewport` 高度变成分数 779.4285…（= 1364 / 1.75）；而**真实 PNG 由整数视口决定**（round(779 × 1.75) = round(1363.25) = **1363**）⇒ 用分数 `vv` 反推必然大 1 px。E111 RUN C 的 `vv` 恰为整数 774 ⇒ 期望 = 实测 ⇒ `pngMatch=true`，**反证偏差只在 `vv` 为分数时出现**。

### 2.2 三条物理路径的口径归属（**E112 裁决 · 成文避免下阶段重复讨论**）

| 路径 | 触发条件 | 期望 PNG 口径 | 归属 |
| --- | --- | --- | --- |
| **① CDP 覆盖路径** | `viewportOverride.exact === true` | **round(整数覆盖视口 CSS × DPR)** | **E112 改为此口径**（与 `planViewports` 同源） |
| **② 物理窗口路径** | 无覆盖（E44「窗口被工作区夹住」） | round(visualViewport CSS × DPR) | E111 已裁决**不改**（`expectedPngFromInner` 用 `ceil(inner×DPR)`，是另一条线） |
| **③ 无 visualViewport 兜底** | 探针取不到 `vv` | ceil(inner CSS × DPR) | E44 原行为，**不改** |

**关键**：路径①的期望值改成与 `tools/lib/cdp-viewport-override.cjs` 的 `planViewports` **同一个真源**（round(视口 × DPR)）⇒ 覆盖库说「这个尺寸可达」与 e36 报告说「期望 PNG 是多少」从此**不会再互相打架**。

### 2.3 影响面（E111 已 grep 确认，本轮复核仍成立）

`pngMatch` 只出现在 `tools/e36-visual-audit.cjs` 的 **JSON 诊断字段**与 `geometryCause.explanation` 说明文字 ⇒ **不进 `problems`、不改 `ok`** ⇒ 不影响任何门禁判定。**本轮改的是「诊断值算错」，不是「门禁判错」** ⇒ 属于**精确性修复**，不改变任何既有门禁语义。

---

## 三、代码改动（`tools/**` 2 文件）

`git diff --stat -- tools/` ⇒ **2 files changed**（只动 `tools/**` ⇒ 无需 build / 无需出包 / 无 L0 受影响族）。

| 文件 | 改动 |
| --- | --- |
| `tools/e36-visual-audit.cjs` | ① `summarizeGeometryProbe` 新增 `opts.overrideViewport`：覆盖路径期望值改 `round(覆盖视口 × DPR)`，非覆盖路径**逐字沿用**旧口径；② 新增 `expectedPngSource` 诊断字段（`override-viewport` / `visual-viewport` / `inner-ceil`）；③ 新增内部函数 `resolveOverrideViewport(rep)`（从分组报告的 `viewportOverride` 取整数覆盖视口，`exact !== true` 一律不采信）；④ `collectGeometryProbes` 把覆盖视口传进摘要；⑤ usage 与诚实口径清单补 E112 条目；⑥ stdout 摘要带 `expectedPngSource`。**导出集合恒 63 项不变**（`resolveOverrideViewport` 不导出） |
| `tools/e36-visual-audit-selftest.cjs` | **新增第 22 组「E112 覆盖路径期望 PNG 口径」**（**18 条**断言） |

### 3.1 改法要点

```js
const hasOverride = ovW > 0 && ovH > 0
const expectedW = hasOverride ? Math.round(ovW * dpr)
                              : (vvW > 0 ? Math.round(vvW * dpr) : Math.ceil(innerW * dpr))
```

- 覆盖视口**只取整数**（`viewportOverride.viewport` = 覆盖库请求的整数 CSS 视口，E111 实测 `{w:1440,h:779}`）⇒ 与 `planViewports` 的 `round(v × d)` 完全同源。
- `exact !== true`（覆盖未命中）⇒ **不采信**覆盖视口 ⇒ 回退旧口径 ⇒ **不会用一条假数据掩盖差异**。
- **`expectedPngFromInner` 不改**（E111 §3.4 已成文裁决：它对应物理窗口路径的 `ceil`，改它会把真实夹窗测量夹具改成假数据）。
- 物理窗口路径（路径②③）**逐字不变** ⇒ E44/E45/E98 的既有断言全部保持通过（本轮自测实测证明）。

---

## 四、探针（开工判定）

`node tools/l1-stage-count.cjs --stage=E112 --stage-ordinal=333 --json=C:/Temp/ecclaw-verify/e112/l1-stage-count-e112.json` ⇒ **EXIT 0**（JSON 落盘目录需先建，首次因目录不存在报 ENOENT、已补建后复跑）：

- **条件① 未触发**（三文件 `changed []` · `git_status ok` —— 本轮只动 `tools/**`）。
- **条件② 未触发**：**1 / 5**（上次 L1 = E111 序 332 · 已闭合 **0** + 在飞 **1**（E112 序 333））。
- **判定：未触发 ⇒ 本阶段按 L0 受影响族即可** ⇒ **不跑 L1 全量、不登记 `docs/relay/l1-full-runs.json`**（仍 9 条）。
- 台账体检：阶段标题 **330** 条 · 序号重复 **2** 组（序 93 / 序 3）· 序回退 **47** 处（噪声最大序 228 < 基线序 332 ⇒ confined）· `docs/relay.json` 不存在 ⇒ 非接力链。

**注意（与 E111 §九 候选 3 的差异 · 如实记录）**：E111 写「改 `expectedPng` 必须重跑 e36 自测 **+ L1 全量**」；本轮**按探针实测判定为 NOT_TRIGGERED**（条件② 1/5）⇒ **未跑 L1 全量**。理由：家规规定 L1 触发判定**一律走探针**、不人工核；且本轮只改 `tools/**` 的**诊断字段**，产品源码零改动、`tools/suites/**` 对 e36 零引用（grep 实测无命中）⇒ 无受影响族。**e36 自测（993 → 1011）已按家规实跑。**

---

## 五、门禁基线（铁律 23）

**一套变更断言组**（登记「基线值 + 变更来源」后判绿）：

| 门禁 | 旧 → 新 | 变更来源 |
| --- | --- | --- |
| `tools/e36-visual-audit-selftest.cjs` | **993 / 0 → 1011 / 0** | **新增第 22 组「E112 覆盖路径期望 PNG 口径」18 条**：覆盖路径期望 2520×1363 · 覆盖路径 pngMatch=true · 来源标 override-viewport · 文案写「覆盖视口 CSS × DPR · round」· 不给覆盖视口时旧口径 2520×1364 且 pngMatch 仍 false · 来源标 visual-viewport · 无 vv 时 ceil(inner×DPR) 且来源标 inner-ceil · `collectGeometryProbes` 覆盖路径期望 2520×1363 且 pngMatch=true · 覆盖未命中（exact=false）回退旧口径 · 物理窗口路径口径不变 2522×1357 且 pngMatch=true · `expectedPngFromInner` 口径不变（ceil）· stdout 带 expectedPngSource · usage 含 E112 且顺序在 E44 之前 · 诚实口径清单含 E112 整行 · 导出数仍 63 |

**计数上升全部来自新增断言组**，不是靠回退产品或削弱断言凑旧值。

### 5.1 其余门禁逐项恒等复核

| 门禁 | 结果 | 备注 |
| --- | --- | --- |
| 视口覆盖库自测 | **76 / 0** | 未受影响 |
| 可达格清单自测 | **53 / 0** | 未受影响 |
| 新增可达性自测 | **99 / 0** | 未受影响 |
| e35 数据自测 | **102 / 0** | 未受影响 |
| out 门禁 | **99 / 0** | 内嵌门禁（两格实跑输出） |
| gui 门禁 | **245 / 0** | 内嵌门禁 |
| ecommerce 门禁 | **1574 / 0 WARN 3** | 内嵌门禁 · WARN 数与历史一致 |
| ps-decode 自测 | **35 / 0** | 恒等 |
| L1 探针自测 | **110 / 0** | 恒等 |
| 登记工具自测 | **56 / 0** | 恒等 |
| 差分器自测 | **198 / 0** | 恒等 |

- **导出数不变**：e36 **63** · 视口覆盖库 **9** · 新增可达性库 **5** · GUI 套件 **122** · 宿主 MCP 工具数 **27**。

---

## 六、端到端实测（两格 · 顺序执行 · 沙箱起停走 `tools/lib/launch-sandbox-instance.cjs`）

命令：`node tools/e36-visual-audit.cjs --target-png <WxH> --out C:/Temp/ecclaw-verify/e112/audit-<WxH>`。

**选题依据**：

- RUN A · **2520×1363** —— E111 的**问题格**（分数 `vv` ⇒ 旧口径报 1364、`pngMatch=false`）⇒ 本轮修法的**核心验证格**：修好后期望值应变成 1363、`pngMatch` 应翻成 **true**。
- RUN B · **2520×1355** —— E111 的**已测格回归**（`vv` 恰为整数 774、旧口径本就是 true）⇒ 验证修法**没有破坏**已有的正确路径。

（两格均取 E111 同一批视口，**未改窗口、未改显示设置**，便于与 E111 逐字对照。）

### 6.1 实测总表（盘上回读 · 收官回填）

| 项 | RUN A（2520×1363 · 问题格） | RUN B（2520×1355 · 回归格 · 最终复核） |
| --- | --- | --- |
| 退出码 / `ok` / `problems` | **EXIT 0 / `ok=true` / `problems=[]` / `error=""`** | **EXIT 0 / `ok=true` / `problems=[]` / `error=""`** |
| 实测视口 `inner` | **1440 × 779** | **1440 × 774** |
| `visualViewport`（分数） | 1440 × **779.4285888671875** | 1440 × **774.2857055664062** |
| DPR | 1.75 | 1.75 |
| 期望 PNG（新口径） | **2520 × 1363**（`expectedPngSource=override-viewport`） | **2520 × 1355**（`expectedPngSource=override-viewport`） |
| 实测 PNG | **2520 × 1363** | **2520 × 1355** |
| **`pngMatch`** | **true**（E111 旧口径 1364 / false ⇒ 1 px 偏差修好） | **true** |
| `expectedPngFromInner`（未改） | 2520 × 1364（`ceil(779×1.75)` 仍按旧口径） | 2520 × 1355 |
| 几何自检 | `widthClamped=false` · `heightClamped=false` · `consistent=true` · probeCount 4 / groupCount 2 | `widthClamped=false` · `heightClamped=false` · probeCount 4 / groupCount 2 |
| 截图 | clean 14 + data 14 共 **28 张全部 2520×1363** | 共 **28 张全部 2520×1355** |
| 内嵌门禁 | out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** | out **99/0** · gui **245/0** · ecom **1574/0 WARN 3** |
| 差异 / 噪声 | `compareDataVsRef.geometryMismatch=true`（参考目录 2520×1577 几何不同 ⇒ 降级、非内容回归）· knownNoiseRegionEscapes 1 条（escapedCount=2：page-desktop 11 px + page-packages 11 px） | 同左（参考目录 2520×1577）· escapes [] |

- **explanation 实测文案（RUN A）**：`内视口 1440×779 CSS · 屏幕 2195×1235 / 工作区 2195×1235 CSS（覆盖档读数 · 真实桌面工作区 2195×1187 CSS） · DPR 1.75 · ⇒ 期望 PNG 2520×1363（= 覆盖视口 CSS × DPR · round） · 实测 PNG 2520×1363 ✓ · 窗口未被工作区夹住`
- **产物路径**：RUN A `C:/Temp/ecclaw-verify/e112/audit-2520x1363/` · RUN B 复核 `C:/Temp/ecclaw-verify/e112/audit-2520x1355-rerun/`（首跑 `audit-2520x1355/`）· 门禁日志 `C:/Temp/ecclaw-verify/e112/gate-*.log`。
- **RUN B 首跑 EXIT 1 的归因与复核**：首跑唯一 problem =「门禁 gui 退出码 1」（gui **244/1**；out 99/0、ecom 1574/0 正常），几何与 `pngMatch` 全对 ⇒ 单跑 `tools/run-gui-suites-selftest.cjs` **3 连 245/0**（`gui-recheck-{1,2,3}.log`）· 该自测对 e36/e35/e37 **零 import** · 无残留实例/端口 ⇒ 判为与并行门禁批次相关的**间歇性抖动**；随后**单格重跑复核**（`audit-2520x1355-rerun/`）**EXIT 0 / `ok=true` / `problems=[]` / gui 245/0** ⇒ 归因成立，不改产品代码。

---

## 七、诚实清单

1. **本轮改的是诊断精度，不是门禁语义**：`pngMatch` 从 E111 起就只进 JSON 诊断与说明文字 ⇒ 本轮**没有**让任何原本失败的轮次变成通过，也**没有**放松任何断言或门禁。
2. **覆盖路径的期望值改成「与覆盖库同源」**：改完之后 e36 报告的期望值与 `planViewports` 的可达判定用同一个公式 ⇒ 两者不再可能互相打架；但这也意味着 **e36 的期望值不再独立于覆盖库**（它变成同源复述）—— 好处是不会自相矛盾，代价是它**不再是一条独立的交叉验证**。这一取舍是**有意的**：E110/E111 两轮实测已把「运行时真值 = round(视口×DPR)」钉死（8/8 拟合 + 2 格精确命中），独立验证的价值已被更硬的实测证据取代。
3. **`expectedPngFromInner` 仍与 `expectedPng` 不同源**：前者 `ceil(inner×DPR)`（物理窗口路径真值，E111 §3.4 裁决）、后者按路径取 `round` ⇒ 两个字段在覆盖路径下可能差 1 px（覆盖路径 `inner` 恰等于覆盖视口）。这是**三条物理路径各自的口径**，不是 bug，**已成文**。
4. **L1 全量本轮未跑**：探针判定 NOT_TRIGGERED（条件② 1/5）⇒ 与 E111 §九 候选 3 里「需重跑 L1 全量」的预估不同，**以探针实测为准**（家规：判定一律走探针）。
5. **物理窗口路径未变**：E44/E45/E98 的既有断言与实测值逐字未变 ⇒ 本轮**没有**把「覆盖路径的正确」外推成「所有路径都改」。

---

## 八、交付与入库

- **新增**：`docs/ecommerce-integration/ec-112-report.md`（本文）
- **改**：`docs/ecommerce-integration/ec-36-visual-audit-usage.md` §七十三 · `docs/relay/c46-gate-baseline.md` §一百三十四 · `README.md` §5.325 + 索引行改截至 §5.325 · `task.md` 第三百三十三阶段
- **不入库**：`handoff-ecclaw-ecommerce-e112-2026-12-30.md`（本卡 · `.gitignore:25 handoff-*.md`）

### 8.1 入库回执（2026-12-30）

- 逐文件点名 `git add --`（禁 `git add -A` / `git add .`）入库并已 push；3 个 commit（**不 amend**）：
  - fix(tools) `da3da54e351c1b3b9932545db4ec8cd77c992edc`（4 文件：`tools/e36-visual-audit.cjs` + `tools/e36-visual-audit-selftest.cjs` + `docs/ecommerce-integration/ec-112-report.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `32a0359cdca412e930ec0bd84dd86abe5d939e4b`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（上述带回执占位符的文件 + docs/ecommerce-integration/ec-112-report.md）
