# 显示模式副作用处置 SOP（ecclaw 视觉审计几何轮专用）

> 适用范围：任何需要**改变用户主显示模式**（分辨率 / 刷新率）才能制造目标窗口几何的验证轮。
> 本 SOP 由 E93 的实战失败路径沉淀而成（E93 交接卡 §四 遗留 + E94 只读复核补全），供后续轮次直接照做。
> 状态：**E94 成文并入库**（文档轮，零代码改动）· 适用轮次：几何家族覆盖轮（e36 视觉审计线）。

## 零、先决判据：**能不能不改显示模式？**

**动手改显示模式之前**，必须先回答下面三问；只要有一条命中「是」，就**不得**改显示模式：

1. **目标几何在驱动枚举模式里可达吗？** —— 用 `C:\Temp\ecclaw-verify\e94\enum-display-e94.ps1`（只读，不改任何设置）枚举一遍，看目标 PNG 尺寸是否落在某个枚举模式的预测值上。
   - **E94 实测结论**：本机 132 个枚举模式中，**只有 2560×1440 与 2560×1600 两个物理高度**能落进几何家族（宽 2520–2522 × 高 1355–1577），分别得到参考几何 2522×1357 与家族内非参考几何 2522×1518 —— **两格都已被 E90 / E93 覆盖**。⇒ 家族内**任何新格都不能靠改显示模式拿到**。
2. **能不能改窗口而不改显示？** —— PNG 高度 = `ceil(视口高 × DPR)`，而视口高当前被工作区夹住（最大化）。`electron/main/index.ts` 行 358–363 的窗口创建尺寸是 **1440×900 CSS**、行 1191–1195 有 `window-toggle-maximize`（可 `unmaximize()`）⇒ 取消最大化即可得到新的家族内高度（如 1440×865 CSS ⇒ PNG 2520×1514），**零显示模式副作用**。窗口高度还能显式指定 ⇒ 可精确对到 1355–1577 内任一格。**这是 E95 的首选路径**（需代码轮验证）。
3. **这一格真的必须用显示模式吗？** —— 只有当目标几何既不在枚举集合里、又无法用窗口尺寸达成时，才进入下面的「改显示模式」流程。

## 一、切换前记录（缺一不可）

- 记录 **before-mode**：`宽×高@刷新率`（例 `2560x1440@59`）· 来源 `EnumDisplaySettings` 当前模式（`ENUM_CURRENT_SETTINGS` = -1）。
- 记录 **显示缩放**（决定 DPR）：本项目口径恒 **175% ⇒ DPR 1.75**；**改分辨率时绝不动缩放**（动缩放会改 DPR 口径，等于换了一批几何家族）。
- 记录 **驱动持久化推荐模式**：读 `HKLM\SYSTEM\CurrentControlSet\Control\Video\{5E327794-615B-11F1-9D3C-806E6F6E6963}\0000` 的 `NV_R&T`。
  - **判据**：若 `NV_R&T` **不含**目标模式 ⇒ 说明驱动持久化值仍是原模式 ⇒ **兜底①（重启回落）成立**；反之则兜底①失效，必须先确认手动还原路径。
- **兜底②可行性**（用户手动）：「设置 → 系统 → 显示 → 显示分辨率」能否选回原模式 ⇒ 用 `EnumDisplaySettings` 确认该模式**在枚举集合里**即可。

## 二、切换（唯一可用配方）

- **成功配方（E93 实测 rc=0）**：`ChangeDisplaySettings` + 目标 DEVMODE（`dmFields` 含 `DM_PELSWIDTH|DM_PELSHEIGHT|DM_BITSPERPEL|DM_DISPLAYFREQUENCY`）+ **flags = 1**（`CDS_UPDATEREGISTRY | CDS_GLOBAL`）。
  - **必须 flags=1 持久化**：临时模式（flags=0）会随进程退出被系统还原 ⇒ 审计中途窗口可能回落 ⇒ 几何漂移。
  - **必须同窗口保持**：切换与审计要在同一时间窗内完成（E93 实测 15 s 间隔采样 **29** 次全为 `2560x1600@60`，全程无漂移）。
  - **只能用枚举到的模式**：`ChangeDisplaySettings` 无法创建枚举集合之外的自定义分辨率（⇒ §四 的 1659 / 1438 两格做不了）。

## 三、采样守卫（防几何漂移）

- 审计运行期间按 **15 s** 间隔采样当前模式并落盘；任何一次 ≠ 目标模式 ⇒ 判本轮作废（几何漂移会让掩膜计数全部失真）。
- 审计产物里同时看 `pngMatch` / `widthClamped` / `heightClamped` / 探针 4 组 `changed`：`pngMatch` 必须 `true`、`changed` 必须全 `false`。

## 四、还原路径（E93 实战失败矩阵 —— **已停试，不再重试**）

| 路径 | 变体 | 实测结果 |
| --- | --- | --- |
| `ChangeDisplaySettings`（null 设备名） | fields ALL flags 1 / flags 0 / fields WH flags 1 / RESET+UPDATEREG / 2560×1440@59 ALL flags 1 | 一律 **rc = -99**（枚举失败） |
| `ChangeDisplaySettings`（具名主显示） | 2560×1440@59 flags 0/1 · 2560×1440@60 flags 0/1 · @59/@60 + F3/F4 | 一律 **rc = -1**（`DISP_CHANGE_FAILED`） |
| `ChangeDisplaySettingsEx` / 其它变体 | Ex 版 · `CDS_TEST` · 1920×1080 · 当前模式 | 一律 **rc = -1** |
| 枚举索引法 | 逐索引重设 flags=0 | 无效果（`now` 仍 2560×1600@60） |
| `SetDisplayConfig` 第一版 | 标志位有误 | 无效 |
| `SetDisplayConfig` 第二版 | 修正标志位（VALIDATE 0x1 / APPLY 0x2 / ALLOW_CHANGES 0x200 / ALLOW_ORDER 0x400 / ALLOW_ORDERCHANGES 0x800 / PATH_PERSIST_IF_REQUIRED 0x2000 / FORCE_MODE 0x4000；路径 LUID = 模式 id 作 LowPart + 适配器 HighPart） | **0xC0000005 崩溃 ⇒ 立即停试**（有实际崩溃风险，**任何轮次不得再跑**） |
| 停显示服务 + 杀应用后还原 | 2560×1440@59 / @60 | **rc = -1** |
| UI Automation 读设置窗口 | 后代枚举 | 窗口在用户会话可见，但仅 **7** 个后代、**combos = 0**，分辨率下拉框未暴露 ⇒ 打不进 |
| `computer_*` 桌面控制 | 独立后台桌面 | **看不到**用户会话里的设置窗口 |

**可用的兜底（只有这两条 + 一条认命）**：

1. **重启 / 重新登录 ⇒ 自动回落**：驱动持久化推荐模式 `NV_R&T` 仍为 `2560×1440`（**不含** 2560×1600）⇒ 重启后系统按持久化值回落。**E94 只读复核再次确认该前提仍成立**（注册表实测）。⚠ 仍属**推断**（未实际重启验证）。
2. **用户手动**：「设置 → 系统 → 显示 → 显示分辨率」选 **2560×1440**。
3. **接受现状**：对产品功能**无任何影响**；只影响 PNG 几何口径（后续几何轮须按 §零 重新核对可达性）。

## 五、失败即停规则

- 同一路径**连续两次 `rc ≠ 0`** ⇒ 停，不再换 API 试第三种（E93 的 `SetDisplayConfig` 崩溃教训）。
- **单轮内不叠加显示模式改动**：E93 的副作用未还原前，后续轮次不得再动显示模式（避免叠加、避免把「可回落」的前提搅乱）。
- 任何崩溃 / 蓝屏迹象 ⇒ 立即停并在台账如实写明，**不做二次尝试**。

## 六、动手前的四项授权前置（缺一不可）

1. **用户显式授权**改显示模式（E93 的授权原话即为「授权在更高屏幕几何下做适配端到端实测」）。
2. **before-mode 已记录**（§一）。
3. **采样守卫就位**（§三）。
4. **兜底①前提已确认**（`NV_R&T` 不含目标模式 ⇒ 重启可回落，§一）。

## 七、本 SOP 的证据

- 失败矩阵来源（E93 实测日志）：`C:\Temp\ecclaw-verify\e93\display-restore-log.txt` · `display-restore-log2.txt` · `display-restore-log3.txt` · `restore-display2-log.txt`（枚举清单 + 全部 rc）· `setdisplayconfig-log.txt`（崩溃前日志）。
- 成功配方来源（E93 实测）：`C:\Temp\ecclaw-verify\e93\display-mode-e93.txt`（before 2560x1440@59 · set rc=0 · after-set 2560x1600@60 · mid-mode 29 次恒定 · restore rc=-1 · final 2560x1600@60）。
- 可达性结论（E94 只读实测）：`C:\Temp\ecclaw-verify\e94\enum-display-e94.ps1`（5,982 B · `FD13A600288C7F56`）+ `C:\Temp\ecclaw-verify\e94\display-enum-e94.txt`（**5,455 B** / 200 行 · `B73D5BD459DFC278`）。
- 现状复核（E94 只读）：`Get-CimInstance Win32_VideoController` = **2560×1600@60**；`NV_R&T` 含 `2560,1440` 不含 `2560,1600`。
- 家族常量与 PNG 尺寸口径出处：`tools/e36-visual-audit.cjs` 行 167–168 / 行 2190–2211 / 行 556–558；窗口参数出处：`electron/main/index.ts` 行 310 / 358–363 / 376 / 1191–1195。
- 关联台账：`docs/ecommerce-integration/ec-94-report.md`（本轮报告）· `docs/ecommerce-integration/ec-93-report.md`（E93 实战）· `docs/ecommerce-integration/ec-36-visual-audit-usage.md` §五十四 / §五十五 · `docs/relay/c46-gate-baseline.md` §一百一十五 / §一百一十六。


- **入库回执（2026-12-29）**：逐文件点名 `git add --`（**禁 `git add -A` / `git add .`**）入库并已 push（`git push origin main` 成功）；3 个 commit（**不 amend**）：
  - docs(verify) `e242bee246497e7e08c92f67d91732011fad5865`（3 文件：`docs/ecommerce-integration/ec-94-report.md` + `docs/ecommerce-integration/ec-94-display-mode-sop.md` + `docs/ecommerce-integration/ec-36-visual-audit-usage.md`）
  - docs(ledger) `040b02e64ac99b65c127d397426d7eef6fe4676f`（3 文件：`docs/relay/c46-gate-baseline.md` + `README.md` + `task.md`）
  - docs(ledger) 回填本回执（6 文件：上述 6 文件）
  - `docs/relay/l1-full-runs.json` 本轮未变（未跑 L1 全量，条件② 3/5 未触发）；`handoff-ecclaw-ecommerce-e94-2026-12-29.md` 按家规**不入库**（gitignored）。
