# E35 有数据态取证套件 · 跨机复现说明

> 配套文档：`docs/ecommerce-integration/ec-35-report.md`（执行报告 · 契约 · 实测证据）。
> 目标读者：想在自己机器上复现「主应用有数据态逐页截图」的任何人。**不需要真实店铺凭据**，**不碰真实用户 profile**。

## 一、前置条件

| 条件 | 说明 |
|---|---|
| Node.js | 仓内工具均为 `.cjs`，用仓内既有的 Node 跑即可（无需新增依赖） |
| 被测物 | 用户级安装件 `ecclaw.exe`（本机路径：`C:\Users\Duanyi\AppData\Local\Programs\ecclaw\ecclaw.exe`，**249,788,928 B**）。**不给 `--exe` 时**走共享库默认（仓库内 electron） |
| 权限 | 普通用户即可；GUI 走**私有虚拟桌面**，**不抢用户前台** |
| 磁盘 | 运行期产物根默认 `C:\Temp\ecclaw-verify\`（约几十 MB） |
| 端口 | 默认 **9414**（预热）+ **9415**（截图实例），可用参数改 |
| 禁止 | 不要指向真实 profile `%APPDATA%\ecclaw` —— 隔离守卫会**直接拒绝**（fail-closed） |

## 二、三条命令

### ① 离线契约自检（秒级 · 零 GUI · 零 Electron）

```powershell
node tools/e35-data-selftest.cjs
```

期望：`PASS=95 FAIL=0`，退出码 0。覆盖 T1–T10（隔离守卫 + 5 条负例 / 13 项夹具落盘 / Provider / 平台包 / 自动化脚本 / 画布 / 宿主事件 / 技能 契约 + 零字面量 PS 捕获 + 无写死盘符路径）。

### ② 端到端有数据态逐页截图（约 2–4 分钟）

```powershell
node tools/e35-data-pageshots.cjs --exe "<安装件 ecclaw.exe 的绝对路径>"
```

期望：进程退出码 0，标准输出 `ok: true`，并打印「报告已落盘：…\e35-pageshots.json」。产物：

- `C:\Temp\ecclaw-verify\e35-shots\page-*.png` —— **14 张**（11 个主应用页面 + 文件库点开条目 + 宿主事件「回放」「汇总」「汇总区块滚动补拍」），均为 **2520 × 1577**
- `C:\Temp\ecclaw-verify\e35-shots\e35-pageshots.json` —— 机器可读报告（每页 `clicked` / `active` / `textLen` / `replacementChars` / `bytes` / `file`）

### ③ 单独生成夹具（调试用 · 一般不需要）

```powershell
node tools/e35-data-fixture.cjs --userdata "C:\Temp\ecclaw-verify\e35-shots-userdata" --clean --validate
```

## 三、参数表

### `tools/e35-data-pageshots.cjs`

| 参数 | 默认值 | 说明 |
|---|---|---|
| `--port <n>` | `9415` | 截图实例的 CDP 端口 |
| `--prime-port <n>` | `9414` | 骨架预热实例的 CDP 端口 |
| `--out <dir>` | `<TMP>\e35-shots` | 截图与报告输出目录 |
| `--userdata <dir>` | `<TMP>\e35-shots-userdata` | 隔离 user-data 目录（**必须过隔离守卫**） |
| `--downloads <dir>` | `<TMP>\e35-downloads` | 隔离下载目录 |
| `--desktop <name>` | `ecclaw-e35-shots` | 私有虚拟桌面名（预热用 `<name>-prime`） |
| `--exe <path>` | 共享库默认 | 被测 exe 绝对路径 |
| `--skip-prime` | 关 | 跳过「起一次实例让应用自建骨架」 |
| `--skip-fixture` | 关 | 不写夹具，直接用现成的隔离 profile |

### `tools/e35-data-fixture.cjs`

| 参数 | 默认值 | 说明 |
|---|---|---|
| `--userdata <dir>` | 必填 | 隔离 user-data 目录（**必须过隔离守卫**） |
| `--clean` | 关 | 先清空该目录再写夹具 |
| `--prime` | 关 | 先起一次隔离实例让应用自建骨架，再覆盖写夹具 |
| `--validate` | 关 | 写完后跑离线契约校验并打印结果 |
| `--json` | 开 | 以 JSON 输出结果 |

## 四、目录约定

| 路径 | 来源 | 可覆盖方式 |
|---|---|---|
| 运行期产物根 `TMP` | `tools/lib/suite-paths.cjs` | 环境变量 `ECCLAW_VERIFY_DIR`（默认 `C:/Temp/ecclaw-verify`） |
| 真实 profile `USERDATA` | `tools/lib/suite-paths.cjs` | 环境变量 `ECCLAW_USERDATA_DIR`（默认 `%APPDATA%/ecclaw`）—— **夹具绝不允许写这里** |
| 夹具 `FIXTURES` | `tools/lib/suite-paths.cjs` | 同上 |

**隔离守卫**（`assertIsolatedTarget`，在任何写盘之前生效，违反即抛错）：

1. 必须是绝对路径；
2. 必须位于 `TMP` 之下；
3. 不得位于仓库内；
4. 不得位于真实 profile 或 `%APPDATA%` 内。

## 五、判据

### 机器判据（脚本内置，决定退出码）

`ok = true` 当且仅当：

- 无 `error`；
- 截图数 = **14**（`expectedShotCount`）；
- 11 个主页面全部 `clicked: true` ∧ `active: true` ∧ `bytes > 1000` ∧ `replacementChars === 0`；
- 3 张额外补拍全部 `clicked: true` ∧ `bytes > 1000` ∧ `replacementChars === 0`。

### 人工判据（真正决定「观感是否合格」）

**逐张打开 PNG 人工过目**，五项：

1. 中文**无豆腐块**（□ / 口口口）；
2. **无乱码**；
3. **无黑图**；
4. **无布局塌陷**（卡片阵列 / 列表 / 长文档流正常）；
5. **无控件重叠或截断**。

> `innerText` 长度与 U+FFFD（`\uFFFD`）计数只作**辅助记录**，**不作验收判据**（本项目拿不到 webview console 是常态，走截图不走 console 断言）。

## 六、排错速查

| 症状 | 原因 | 处理 |
|---|---|---|
| `夹具阶段失败：…` | 目标目录没过隔离守卫 | 检查 `--userdata` 是否在 `<TMP>` 之下 |
| `实例启动失败：…` | 端口被占 / exe 路径错 | 换 `--port` / `--prime-port`；核对 `--exe` |
| `CDP 目标未就绪` | 实例没起来或没渲染出页面 | 看 `<TMP>\e35-shots\` 是否有 PNG；先单独跑 ① 确认夹具 OK |
| `主导航未就绪` | 应用首屏没渲染出 `act-desktop` | 确认被测物是正式安装件而非残包 |
| 截图张数不足 14 | 中途某页 `clicked`/`active` 失败 | 看 JSON 里 `error` 与每页 `extras` |
| `killElectronByUserDataDir` 杀不掉安装件 | 该函数只匹配 `electron.exe` | **安装件实例一律用 `stopSandboxInstance(pid)`**（截图器已在模块作用域自动回收） |

## 七、这条链踩过的坑（别重犯）

1. **应用启动初始化会冲掉预置的 `openclaw.json` / `ecclaw-settings.json`** ⇒ 必须「先起一次实例让应用自建骨架 → 杀掉 → 再覆盖写」（`--skip-prime` 会破坏这个前提）。
2. **「事件汇总」区块在首屏折叠下方** ⇒ 需 `scrollIntoView({block:'start'})` 补拍，否则该区块不入镜。
3. **`回放` / `汇总` 按钮没有 `data-testid`** ⇒ 按 `textContent.trim()` 精确匹配；**文件库条目是 `button.link`** ⇒ 按文件名文本匹配。
4. **「增量事件流」首屏恒空** —— 只读内存环形缓冲、启动时不由磁盘回填 ⇒ 有数据的只有「历史回放」「事件汇总」「落盘概况」三块。
5. **对话页恒空态** —— `openclaw` CLI 不在 PATH ⇒ 无内核产生消息；`api.chat.history` 仅内存 Map 不落盘。
6. **不撞两条普查基线** —— 新增 `tools/**` 文件必须 **零字面量 PowerShell 捕获**（否则撞 `ps-decode-selftest` 的 8 处普查），且**不得命名 `*-e2e.cjs`**（否则被 `run-gui-suites.cjs` 当成 GUI 套件，破坏套件数基线）。

## 八、复现后请回填

复现完成后请把下列数字**盘上回读**后回填台账，**不要抄别人的记录**：

- `e35-pageshots.json` 的 `ok` / `shotCount` / 每页 `bytes` / `replacementChars`；
- 三项收口门禁的 `PASS` / `FAIL` / `WARN`（`out-consistency-check --selftest` · `run-gui-suites-selftest` · `ecommerce-selftest`）；
- 宿主 MCP 工具数（`resources/mcp/host-server.mjs` 的 TOOLS 数组内 4 空格缩进 `name:` 条目计数）；
- 逐张 PNG 的人工过目结论（哪几张通过 / 有无红点）。
