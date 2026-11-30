# stage 4 · C9 分离窗口 / 工具栏 —— 收尾与交接

> 链：`relay-chain-20261130-005351`（chain_tag `1130-0053`）· stage 4 of 4（终环）
> 本环 session：`7b2f9c41-3ad6-4e58-9b07-5d1c8a4f26e3` · 日期：2026-11-30
> 计划：`docs/plan-relay-next6.md` §Stage 4 · 阶段号：**第一百五十四阶段 / README §5.159**

---

## 1. 链路终态（先结论）

1. **四环全闭合**：stage 1 取证与 15 条裁定（产品码零改动）→ stage 2 实施（新建 3 + 改动 8）→
   stage 3 全量 L1 门禁（权威轮 **run185b = 3116 PASS / 0 FAIL / 4 SKIP，107 套，0 套件红**）→
   stage 4 收尾（本文件 + README §5.159 + task.md 第一百五十四阶段 + 终版 handoff）。
2. **台账终态**：`status=done`、stages 1–4 全 `done`、`current_stage=4`、`max_stages=4`、
   `next_session_id` 清空（终环不起下一环）。回写只经 `docs/relay/relay-ledger.ps1` 闸门。
3. **git 基线**：C9 写集 18 文件已由人 commit 并 push（`42527fa`，后续 `030f5e5` / `8914448` / `8b9de5a`
   为 repo 整备）；**本收尾环产物（README / task.md / 本文件）待人工 commit**（铁律：git 写是人工验收点）。
4. **L1 基线推进**：run184f（3070/0/3）→ **run185b（3116/0/4）**；净增 +46 PASS 恰为 C9 新断言
   （`phase95-e2e.cjs` 425 → 471），+1 SKIP 为 phase96 OS 级真按键环境差异。

## 2. 交付内容（C9 做成了什么）

- **分离窗口**：工作台浏览器面板可一键分离为**第二个 BrowserWindow**（无边框自绘 chrome、1080×720 /
  min 800×600、show:false→show+focus、alwaysOnTop 默认 true + level floating、无 parent / 无独立
  partition、落位主窗 bounds +48px 并 clamp）+ 第二渲染入口（`src/browser-detached.html` /
  `src/browser-detached/main.ts` / `src/browser-detached/browser-detached.css`）。
- **换父不重载**：标签页 view 以同一批 webContents `removeChildView→addChildView` 换父 ⇒ 不 reload、
  登录态天然共享（分离窗不新建 partition）。
- **模式状态机**：`embedded / detached` 宿主级单例（住主进程单例 `BrowserHost`，本链不做 hidden）；
  不是第 10 个 View，`View` 枚举与 `data-view` 语义未动。
- **跨窗同步**：主进程单点广播 `broadcastToHostWindows` + 全量快照 `browser:panel-snapshot`；
  无 BroadcastChannel、无新状态层；既有 8 条 main→renderer 推送全部广播化（单窗时与旧行为等价），
  设置项不广播。
- **`host:set-viewport` 按窗口分槽**：payload 增可选窗口标识，缺省=主窗 ⇒ 旧调用零改动。
- **工具栏**：分离窗内浏览器 chrome（沿用 `wb-*`；detached 态追加 `#btn-pin-on-top` /
  `#btn-detach-merge`；`#tab-strip` 挂 `data-mode`）；**无独立工具栏窗口**（达笔证伪）。
- **命令集合恰好 3 条**：`browser:cmd:detach` / `browser:cmd:merge` / `browser:cmd:toggle-always-on-top`
  （扁平、幂等、`ipcMain.handle`）。
- **不变量**：MCP 工具数恒 27；零新增运行时依赖；断言并入既有 `tools/suites/phase95-e2e.cjs`
  （未新建套件文件）。

## 3. 门禁证据

| 项 | 结果 |
|---|---|
| `pnpm typecheck` | RC=0（0 error） |
| `pnpm build` | 成功；产物含 `out/renderer/browser-detached.html` 2.77 kB + js 7.50 kB + css 6.93 kB |
| 全量 L1（stage 3 两轮） | run185a 3085/15/4（15 红全部归因：缺夹具 / 多实例假红 / 1 脆弱断言 / 1 既有竞态，**无一为 C9 功能缺陷**）→ **run185b 权威轮 3116 / 0 / 4（107 套，0 套件红）** |
| 证据文件 | `C:/Temp/ecclaw-verify/gui-summary.txt`、`stage3-c9-l1-run185b.log`、`gui-summary-run184f-baseline.txt` |

## 4. stage 2 的 4 条偏离 —— 判定：**全部采纳保留，不回改**（stage 3 §7 复核）

| 偏离 | 判定 |
|---|---|
| ① 分离窗直接关闭 = 合并回主窗（而非销毁标签页） | 采纳。销毁会连带销毁用户浏览状态；合并语义与达笔一致且规避 R2 悬空窗口 |
| ② 分离窗 `sandbox:false`（达笔为 true） | 采纳。两窗共用同一 preload，sandbox 语义须一致；主窗同款；标签页 view 仍 `sandbox:true` |
| ③ 分组数据主进程只读解析渲染侧落盘态 | 采纳。避免 main→src 反向耦合；权威口径仍在 `src/lib/tab-groups.ts`；坏数据 fail-closed |
| ④ 写审批广播到两窗（主进程仍唯一裁决） | 采纳。裁定 8 允许 8 条推送全广播化；票据不双开、无双写 |

## 5. 写集外修复（链上唯一产品码改动，stage 3 所为，须点名）

- **文件**：`electron/main/browser-host.ts`（3 处：`HostTab.intendedUrl` 字段 + `persistNow()` 兜底 +
  `openTab()` 建页立刻落盘）。
- **性质**：**既有缺陷**（非 C9 引入，C9 只是放大器）——`schedulePersist` 400ms 去抖 + 只记
  `wc.getURL()` http/https ⇒ 开页后 ~400ms 内关实例，该页不落盘 ⇒ **跨重启丢标签（数据丢失级）**。
- **为何写集外**：它是 run185a 里 phase95 的真红，不修则门禁永不转绿、链无法收尾；修复方向是
  **增强产品**（落盘更早更全），不是回退产品迁就旧断言，符合计划 §Stage 3 的偏离条款。
- **复测**：探针 `c9-p144-repro2.cjs`（kill delay=0）修前只剩 `/p144`、修后两标签俱在；
  run185b 全量 0 FAIL 佐证。证书警告页语义（第一百五十三阶段）不受影响。

## 6. 遗留登记（→ 下一链候选）

1. **R6**：分离态页内查找 `host:find-command` 有去无回 —— 分离窗无查找条，Ctrl+F 无可见反馈（达笔有）。
2. **R2**：主窗关闭而分离窗仍开着时，`window-all-closed` 不触发 ⇒ 进程留存；现有防护只保证「不卡窗口、
   不误并」，进程处置口径未定。
3. **R1 根除项（非缺陷，登记备查）**：分离窗分组归属按 `tabGroupKey(partition,url)` 对拍，导航到写回
   之间存在**瞬时掉组/闪烁**（补偿链：主窗写回 effect + `settings:set` 重广播快照）。根除需快照载荷扩到
   运行时 tabId→groupId 归属（属裁定 8 同步范围调整），本链不做。
4. **环境纪律（写死，后续跑 L1 必守）**：跑批前**先起 8897 / 8898 两个夹具**
   （`C:/Temp/ecclaw-verify/fixture-writer.cjs` / `fixture-server.cjs`，否则 6 个套件必红）；
   跑批期间**不得有第二个 ecclaw 实例**（双实例抢 host-bridge = 假红，run185a 已实证）。
5. 备查：run185b 中 2 套 `rc=1 / PASS=0`（`poll-subscribe` / `whitelist`，依赖真实 profile 常驻，
   run185a 同形，非本链引入）。

## 7. 下一链候选

- **C9 遗留环**：R6 分离窗查找条（含可见反馈闭环）+ R2 主窗关闭后分离窗进程处置 —— 两条同源
  （分离窗生命周期），适合并为一环小链。
- **C2 剩余 4 条口径**（第一百五十二阶段遗留）：落点细条坐标换算口径 / 达笔 `deltaX` 跟随指针档取证 /
  `--group-preview-*` 精确裁切值与 `c{id}` 补偿位移 / 竖排整组档。
- 安全红线不变：明文密码页不做；已保存密码无后端不做。
- 立项时先跑探针并起 `start-relay.ps1`（`status=running` 只接受人起）。

## 8. 本环写集自证

改动 = 写集 5 项，逐项：`docs/relay/stage-4-c9-closeout.md`（本文件，新建）· `README.md`（§5.159 +
导航行 + §8 状态行）· `task.md`（第一百五十四阶段节）· `docs/relay.json`（仅经闸门）·
`handoff-ecclaw-phase154-final-2026-11-30.md`（根目录，**不提交**，铁律 9）。
产品码零改动；无 git 写操作；无起环（终环）；锁本环 renew 两次、收尾 release。
