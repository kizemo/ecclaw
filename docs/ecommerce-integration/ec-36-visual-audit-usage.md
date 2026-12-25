# E36 / E37 / E38 / E39 / E40 · 装机后全量界面取证 —— 一条命令用法与跨机复现说明

> 适用仓库：`ecclaw`（Electron 桌面端） · 阶段：E36（一条命令）/ E37（`--interaction` 交互态档）/ E38（交互态第二批 7→11 态 + 像素尺寸记账）/ E39（交互态第三批 11→13 态 + 文本判据）/ E40（交互态跨轮像素基线：干净 ⇄ 有数据、有数据 ⇄ 参考目录、干净 ⇄ 参考目录） · 日期：2026-12-25
> 上游：[ec-35-report.md](./ec-35-report.md) · [ec-35-data-fixture-repro.md](./ec-35-data-fixture-repro.md) · [ec-37-report.md](./ec-37-report.md) · [ec-38-report.md](./ec-38-report.md) · [ec-39-report.md](./ec-39-report.md) · [ec-40-report.md](./ec-40-report.md)

---

## 一、这东西解决什么问题

E24 / E30 / E33 / E34 / E35 各自造了一台取证机器：有人跑空态截图、有人跑有数据态截图、有人只跑门禁。
每台机器的入口、目录、端口、判据都不一样，换一台机器复现就得重新读代码。

E36 把它们合成**一条命令**：

```
门禁 → 干净态截图 → 有数据态截图 → 机器判据 → 逐张 sha256 对照 → JSON + Markdown 双份报告
```

E37 在同一条命令上**追加一档「交互态」**（显式开关 `--interaction`）：在页面里真的点开抽屉 / 对话框 / 弹层 /
表单校验错误态，每态追加一张截图 + 一条机器判据（**零产品代码改动**）：

```
… → 交互态截图（干净态 13 态 + 有数据态 13 态）→ 交互态机器判据 → 同一份 JSON + Markdown 报告
```

E38 在同一档上把交互态清单从 **7 态扩到 11 态**（新增帮助页搜索命中 · 设置搜索命中 · 工作台更多菜单 · 画布导出 SVG 选项），
并补两处取证记账：① 截图前把目标元素 `scrollIntoView`（E37 发现校验错误文案可能落在模态滚动区之外）；
② 每张图记录 PNG 像素尺寸（`width` / `height` + 报告「图像像素尺寸」汇总行），让「sha256 diff 是尺寸导致还是内容导致」一眼可判。

E39 再把交互态清单从 **11 态扩到 13 态**（新增平台包「探测能力」后的能力明细展开 · 宿主事件「回放」后的历史明细清单），
并给交互态判据补一条**文本判据**（`expectText`：产品侧没有 testid 的纯文本明细，按「可见元素文本包含 needle」判目标出现，仍零产品代码改动）。

E40 给交互态补上**跨轮像素基线**（此前只有页面态有）：编排器在报告里新增三份交互态逐张 sha256 对照 ——
「干净态 ⇄ 有数据态」「有数据态 ⇄ 参考目录」「干净态 ⇄ 参考目录」；参考目录默认取 E39 实跑产物
`<TMP>\e39-audit\e37-audit-interaction-{clean,data}-shots`（可用 `--interaction-clean-ref` /
`--interaction-data-ref` 覆盖）；参考目录不存在时对应项为 `null`（不拿缺目录冒充「全 diff」）。

命令跑完，产物里既有「机器能判的结论」，也有「机器判不了的诚实口径」。

---

## 二、前置条件

| 项 | 要求 | 说明 |
|---|---|---|
| Node | ≥ 18（本机实测 22.x） | 仓库已有依赖即可，**零新增 npm 依赖** |
| 被测物 | 已安装的 `ecclaw.exe`（用户级安装目录） | 不给 `--exe` 时走共享库默认（仓内 electron 或 `ECCLAW_APP_EXE`） |
| 端口 | 9424 / 9425（干净态）、9414 / 9415（有数据态） | 四个端口互不相同；被占用时脚本报「端口被占」并退出 |
| 端口（`--interaction`） | 9434 / 9435（交互干净态）、9404 / 9405（交互有数据态） | 与上面四个**再加四个**，八个互不相同 |
| 桌面 | Windows + 私有虚拟桌面能力 | 脚本会自建私有桌面，**不抢用户前台** |
| 真站凭据 | **不需要** | 本套件不碰 `phase3s` / `phase3q` 真站套件 |

**不需要管理员权限**；不写真实用户 profile；不写 `%APPDATA%`；不写仓库目录。

---

## 三、一条命令

```powershell
cd <仓库根>
node tools/e36-visual-audit.cjs --exe "C:\Users\<用户名>\AppData\Local\Programs\ecclaw\ecclaw.exe"
```

加上交互态（E37）：

```powershell
node tools/e36-visual-audit.cjs --exe "C:\Users\<用户名>\AppData\Local\Programs\ecclaw\ecclaw.exe" --interaction
```

第一次建议先跑离线自检（秒级、零 GUI）：

```powershell
node tools/e36-visual-audit-selftest.cjs
```

### 参数

| 参数 | 默认 | 说明 |
|---|---|---|
| `--exe <path>` | 共享库默认 | 被测安装件 exe 绝对路径 |
| `--out <dir>` | `<TMP>\e36-audit` | 报告与截图输出根目录 |
| `--skip-gates` | 否 | 跳过三项收口门禁（只想重拍截图时用） |
| `--skip-clean` | 否 | 跳过干净态取证 |
| `--skip-data` | 否 | 跳过有数据态取证 |
| `--interaction` | **否（默认不跑）** | 追加「交互态」取证档（E37：抽屉 / 对话框 / 弹层 / 校验错误态） |
| `--compare <dir>` | `<TMP>\e35-shots` | 有数据态图与该目录逐张 sha256 对照 |
| `--clean-ref <dir>` | `<TMP>\e33-shots` | 干净态图与该目录逐张 sha256 对照 |
| `--interaction-data-ref <dir>` | `<TMP>\e39-audit\e37-audit-interaction-data-shots` | 交互态有数据态图与该目录逐张 sha256 对照（E40） |
| `--interaction-clean-ref <dir>` | `<TMP>\e39-audit\e37-audit-interaction-clean-shots` | 交互态干净态图与该目录逐张 sha256 对照（E40） |
| `--strict-baseline` | 否 | 门禁计数与基线不一致**也**判失败（默认只记录不判失败） |

### 子命令式组合（常见场景）

```powershell
# 只重拍两组截图，不重跑门禁
node tools/e36-visual-audit.cjs --exe "<exe>" --skip-gates

# 只跑门禁，零 GUI
node tools/e36-visual-audit.cjs --skip-clean --skip-data

# 只跑交互态（门禁 + 干净/有数据两档都跳过）
node tools/e36-visual-audit.cjs --exe "<exe>" --interaction --skip-clean --skip-data --skip-gates

# 与别的机器的产物对拍
node tools/e36-visual-audit.cjs --exe "<exe>" --compare "D:\某目录\e35-shots" --clean-ref "D:\某目录\e33-shots"
```

---

## 四、产物清单

`<TMP>` = `C:\Temp\ecclaw-verify`（可用环境变量 `ECCLAW_VERIFY_DIR` 覆盖）。

```
<TMP>\e36-audit\
├─ e36-visual-audit.json          ← 机器可读全量报告（含 interaction 段）
├─ e36-visual-audit.md            ← 人可读报告（八节，含「四、交互态取证」）
├─ e36-audit-clean-shots\         ← 干净态截图（page-*.png）
├─ e36-audit-data-shots\          ← 有数据态截图（page-*.png）
├─ e37-audit-interaction-clean-shots\  ← 交互态（干净态）截图，最多 13 张（豁免态无图）
└─ e37-audit-interaction-data-shots\   ← 交互态（有数据态）截图，13 张
```

隔离目录（每次重跑自动重建，不污染真实 profile）：

```
<TMP>\e36-audit-clean-userdata\        <TMP>\e36-audit-clean-downloads\
<TMP>\e36-audit-data-userdata\         <TMP>\e36-audit-data-downloads\
<TMP>\e37-audit-interaction-clean-userdata\   <TMP>\e37-audit-interaction-clean-downloads\
<TMP>\e37-audit-interaction-data-userdata\    <TMP>\e37-audit-interaction-data-downloads\
```

私有虚拟桌面名：`ecclaw-e36-audit-clean` / `ecclaw-e36-audit-data` /
`ecclaw-e37-audit-interaction-clean` / `ecclaw-e37-audit-interaction-data`（预热用 `-prime` 后缀）。

---

## 五、判据口径（分层，别混淆）

### 5.1 页面级（E36）

| 图组 | 张数 | 干净态 | 有数据态 | 判据 |
|---|---|---|---|---|
| 主应用页面 | 11 | 必过 | 必过 | 导航点中 ∧ 视图激活 ∧ 字节 > 1000 ∧ U+FFFD = 0 |
| 宿主事件补拍 | 3 | **豁免** | 必过 | 同上 |

11 个主页面：`desktop` `chat` `models` `skills` `packages` `automation` `files` `host` `canvas` `help` `settings`。

3 张补拍：`host-replay` `host-summary` `host-summary-block`。

**为什么干净态豁免补拍**：干净态磁盘上没有事件数据，「回放 / 汇总」可能点不中、汇总区块可能根本不存在。
这是**环境缺口**，不是产品缺陷 ⇒ 豁免项只进报告的 `excused` 清单，**不判失败**，但也**不算通过**。

### 5.2 交互态（E37 起 `--interaction`，E39 扩到 13 态）

13 个交互态，分三档：

| 态 key | 形态 | 判据档 | 干净态 | 有数据态 |
|---|---|---|---|---|
| `automation-editor` | 弹层 · 模态脚本编辑器 | required | 必过 | 必过 |
| `automation-editor-invalid` | 错误态 · 表单实时校验 | required | 必过 | 必过 |
| `automation-delete-confirm` | 对话框 · 内联删除确认 | required | **豁免**（无脚本可删） | 必过 |
| `chat-side` | 二级抽屉 · 内嵌浏览器侧栏 | required | 必过 | 必过 |
| `files-doc-preview` | 二级面板 · 文档预览 | required | **豁免**（无文件） | 必过 |
| `canvas-export-panel` | 二级抽屉 · 导出面板 | required | **豁免**（无文档） | 必过 |
| `history-clear-data` | 对话框 · 删除浏览数据 | **best-effort** | 尽力而为 | 尽力而为 |
| `help-search` | 二级结果 · 帮助页搜索命中 | required | 必过 | 必过 |
| `settings-search` | 二级结果 · 设置搜索命中 | required | 必过 | 必过 |
| `wb-menu` | 弹出菜单 · 浏览器更多菜单 | required | 必过 | 必过 |
| `canvas-export-svg-panel` | 二级抽屉 · 导出 SVG 选项 | required | **豁免**（无文档） | 必过 |
| `packages-probe` | 详情展开 · 平台包能力明细（点「探测能力」→ 卡片出现「能力 N 项 · 页面 M 个」） | required | 必过 | 必过 |
| `host-replay-detail` | 明细展开 · 宿主事件历史回放（点「回放」→ `replay-kind-count` 命中 N 条） | required | **豁免**（无事件） | 必过 |

- **必过（required）**：触发成功 ∧ 目标元素出现（可见且有文本）∧ 字节 > 1000 ∧ U+FFFD = 0。任一不满足即计入 `problems`。
  *目标判据两种*：`expect`（testid，可见且 textContent 非空）或 `expectText`（E39 起；可见元素的文本包含该串，用于产品侧没有 testid 的纯文本明细）。
- **豁免（excused）**：干净态磁盘上根本没有触发前提（无脚本 / 无文件 / 无文档）⇒ **环境缺口，不是产品缺陷**；
  只进报告的 `excused` 清单，**不判失败**，但也**不算通过**。
- **尽力而为（best-effort）**：`history-clear-data` 靠 CDP 键盘（Ctrl+H）打开历史面板，键盘投递在某些桌面环境下不稳
  ⇒ **不判失败**，但**必须记账**（进报告 `bestEffort` 段，记触发成功与否、失败原因）。

### 5.3 交互态跨轮像素基线（E40）

报告第五节「逐张 sha256 对照」在原有页面态三行之外，新增交互态三行（JSON 字段）：

| 报告行 | JSON 字段 | 对照对象 |
|---|---|---|
| 交互态 · 干净态 vs 有数据态 | `compareInteractionCleanVsData` | 本次干净态目录 ⇄ 本次有数据态目录 |
| 交互态 · 有数据态 vs 参考目录 | `compareInteractionDataVsRef` | 本次有数据态目录 ⇄ `--interaction-data-ref`（默认 E39 产物） |
| 交互态 · 干净态 vs 参考目录 | `compareInteractionCleanVsRef` | 本次干净态目录 ⇄ `--interaction-clean-ref`（默认 E39 产物） |

- 同名 PNG 配对比对 sha256（与页面态同一套 `compareDirs`）；`same` / `diff` / `onlyA` / `onlyB` 四个清单进 JSON 与 Markdown。
- **参考目录不存在 ⇒ 对应字段为 `null`**（不是空对照、不是「全 diff」）；缺干净态时干净侧两项为 `null`。
- diff 的判读口径不变：先看报告第五节「图像像素尺寸」行 —— 尺寸变了 ⇒ 字节级必然全不同，属几何变化而非内容回归。

**门禁基线只是对照列**：`out` / `gui` / `ecom` 三项的基线值写在报告里供人比对；
除非显式加 `--strict-baseline`，否则基线演进**不会**让本工具变砖。

---

## 六、跨机复现

1. **装同版本**。被测 exe 必须是同一版本；界面像素级差异会体现在 sha256 对照的 `diff` 列表里。
2. **装 Node ≥ 18**，把仓库拉到同一分支。
3. **跑离线自检**（秒级）：
   ```powershell
   node tools/e36-visual-audit-selftest.cjs     # 期望 PASS=155 FAIL=0，退出码 0
   ```
4. **跑一条命令**：
   ```powershell
   node tools/e36-visual-audit.cjs --exe "<本机安装件 ecclaw.exe 绝对路径>" --interaction
   ```
5. **对拍**：把本机 `<TMP>\e36-audit\` 整目录拷到另一台机，用 `--compare` / `--clean-ref` 指过去重跑，
   或直接用 `Get-FileHash` 逐张比：
   ```powershell
   Get-ChildItem <TMP>\e36-audit\e36-audit-data-shots\*.png | ForEach-Object {
     $n = $_.Name
     $p = "<对方目录>\$n"
     $a = (Get-FileHash $_.FullName -Algorithm SHA256).Hash
     if (Test-Path $p) {
       $b = (Get-FileHash $p -Algorithm SHA256).Hash
       if ($a -eq $b) { "SAME $n" } else { "DIFF $n" }
     } else { "ONLY-LOCAL $n" }
   }
   ```
6. **异机差异的正常来源**（不是缺陷）：字体渲染、窗口尺寸、系统主题、时钟（汇总区块里带时间戳）。

---

## 七、已知边界（如实记账）

- **肉眼判据不能被机器替代**。脚本只判「字节 / U+FFFD / 导航点中 / 视图激活 / 目标元素出现」；
  「中文无豆腐块 / 无乱码 / 无黑图 / 无布局塌陷 / 无控件重叠或截断」仍然要**逐张打开 PNG 用眼睛过**。
- **对话页恒为空态**：`openclaw` CLI 不在 PATH ⇒ 无内核产生消息；`api.chat.history` 仅内存 Map 不落盘 ⇒ 属环境缺口。
- **宿主事件「增量事件流」首屏恒空**：只读内存环形缓冲、启动时不由磁盘回填 ⇒ 有数据的只有「历史回放」「事件汇总」「落盘概况」三块。
- **不跑真站套件**：`phase3s` / `phase3q` 需要真实店铺凭据，本套件不涉及。
- **不改 E35 任何文件**：E35 台账里登记了三个文件的 sha256，E36 / E37 只能**复用**它们，
  自检里有一条断言专门盯这件事（哈希对不上 ⇒ 自检失败）。
- **交互态只覆盖「能安全触发」的面**：凡是需要真实账号、真站点、真删除的交互不在本套件内；
  `automation-delete-confirm` 只点开确认框并**点「取消」**，不真删；`history-clear-data` 只打开弹窗并**点「取消」**，不真清数据。
- **交互态的 best-effort 一档不参与成败判定**：键盘投递不稳时它只记账、不判失败；
  读报告时要看 `interaction.bestEffort` 段，别把它当成「测过了」。
- **截图前滚入视野 ≠ 肉眼可见**：E38 起每态截图前会把目标元素 `scrollIntoView`，但排版遮挡 / 控件溢出仍只能逐张肉眼看。
- **像素尺寸是字节级对照的前提**：每张图记录 `width` / `height`，报告第五节有「图像像素尺寸」汇总行；
  跨轮 sha256 `same: 0` 时先比对这一行（窗口几何变 ⇒ 全部字节必然不同），别直接当内容回归。

---

## 八、退出码

| 退出码 | 含义 |
|---|---|
| 0 | 全部通过（`ok: true`） |
| 1 | 有问题（`problems` 非空）—— 看报告**第六节「问题清单」** |
| 2 | 起步失败（例如 exe 不存在） |

报告第三节以后是给人看的；机器请直接读 `e36-visual-audit.json`。
