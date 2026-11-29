# Stage 3 · C8 验证与门禁（全量 L1 run184）

> 链 `relay-chain-20261129-120638`（tag `1129-1206`）· stage 3/4 · 2026-11-29
> 计划：`docs/plan-relay-next5.md` §Stage 3 · 基线：run183 = 3076 PASS / 0 FAIL / 3 SKIP（107 套）
> 本阶段产品码零改动（只验证与前两阶段写集）。

## 1. 门禁

| 项 | 结果 | 日志 |
|---|---|---|
| `pnpm typecheck` | RC=0 | `C:/Temp/ecclaw-verify/stage2-c8-typecheck.log`（stage 2 记录，本轮工作树未再变更产品码） |
| `pnpm build` | RC=0；产物含 `out/renderer/cert-warning.html`、`out/preload/browser-tab.js` | `C:/Temp/ecclaw-verify/stage2-c8-build.log` |
| 契约扫描 | 仅 C8 写集，无无关 IPC | 见 §1.1 |

### 1.1 写集（与 stage 1 裁定一致）

新增：`electron/main/cert-exceptions.ts`、`electron/preload/browser-tab.ts`、`src/cert-warning.html`、`src/cert-warning/main.ts`、`src/cert-warning/cert-warning.css`
修改：`electron/main/browser-host.ts`、`electron/main/host-service.ts`、`electron/main/index.ts`、`electron.vite.config.ts`、`tools/suites/phase95-e2e.cjs`

新增 IPC：`browser-cert:proceed`、`browser-cert:goBack`（主进程校验发送方必须是处于证书警告页的宿主标签页）。
`electron/shared/clear-data.js`、`electron/shared/types.js`、`src/logo_ec.psd` 为链前已存在 untracked，未触碰。

## 2. 全量 L1 run184f（权威轮）

- 命令：`ECCLAW_SANDBOX=1 node tools/run-gui-suites.cjs`（SELF + ISOLATED + REAL 一次跑完）
- 日志：`C:/Temp/ecclaw-verify/stage3-c8-l1-run184f.log`，runner pid 865012，21:31–21:54
- **结果：`=== ALL: 3070 PASS / 0 FAIL / 3 SKIP（0 个套件有红）===`，107/107 套，掉线 0 次**

### 2.1 与 run183 逐套对拍

107 套全部出现，逐字一致者未列出；差异共 4 套：

| 套件 | run183 | run184f | 判定 |
|---|---|---|---|
| phase95-e2e | 358/0/1 | 424/0/1 | **预期**：C8 新增 66 条断言，SKIP=1 不变 |
| phase64-e2e | 28/0 | 1/0 rc=1 | 外部夹具缺失，见 §2.2 |
| phase65-e2e | 22/0 | 1/0 rc=1 | 同上 |
| phase66-e2e | 25/0 | 1/0 rc=1 | 同上 |

总账：3076 − 72（phase64/65/66 早退少的 75→3） + 66（phase95 新增）= **3070**，闭口。

### 2.2 phase64/65/66 早退判定（非产品、非 C8）

三套均在 `previewFull` 读外部夹具时 `ENOENT`：
`F:\soft\02office\rime\weasel\deps\boost_1_84_0\libs\spirit\doc\x3\cppnow_2013\Inside Spirit X3.pptx`
该文件在本轮机器上已不存在（run183 时存在）。失败为 `FAIL=0 rc=1`（未产生失败断言），属**外部夹具缺口**，与 C8 写集无关。

## 3. 已知红与环境项

| 项 | 本轮 | 判定 |
|---|---|---|
| phase105 | 单跑 **14/0**（`stage3-c8-solo-phase105c.log`） | 早前 12/2（会话文件损坏 / file:// 恢复）确认是 sandbox 实例 kill 不净、后续用例连到前一实例的 **harness 假红**；干净机器复跑全绿 |
| phase106 | 单跑 **15/0** | 早前 0/7 是 phase105 残留占端口的级联假红 |
| phase81 | **28/0**，与基线逐字一致 | 本轮未触发 3200 ms PDF 抖动，不放宽阈值 |
| phase97 | **33/0**，与基线逐字一致 | Stage 2 的 CLI 探针曾报 `openai` route auth RC=1（环境缺口，1.5s 返回不再挂死）；全量表内 33/0 |
| SKIP=3 | phase89 / phase95 / phase96 各 1 | 与 run183 完全相同；OS 级按键类断言 SKIP 不算回归 |

## 4. 作废轮说明（run184c，如实记录）

首轮 REAL 全表（`stage3-c8-l1-real-run184c.log`）得 1779/88/3、7 套红（phase123/49/51/52/91/92/sse）。
红点集中在 `宿主桥接请求失败：connect ECONNREFUSED` 与 `[ecclaw-mcp] 事件推送通道断开`。
根因：控制侧遗留的第二个真实 profile 实例 @9223（pid 68380）与跑批实例 @9238 抢写同一个 `host-bridge.json`，端口互指到已销毁的宿主桥。
处置：精确 PID 杀掉 68380 → run184d（单实例）2644/0/2、drops=0 → run184f 全量 3070/0/3。
**run184c 不作为验收依据；run184f 为权威轮。**

环境侧另记：跑批器 `cdpAlive()` 用 `powershell.exe` 探活（15 s 上限），本机冷启动曾达 8–33 s，会误判「实例掉线」；run184d/f 在单实例、低负载下 0 误判（未改跑批器）。

## 5. 候选清单刷新

- **C9（分离窗口 / 工具栏）**：仍需先补窗口生命周期取证，本链不立。
- **C2（拖拽让位预览）**：phase152 已落地主路径，剩余 4 条口径留在候选池。
- **C1（安全红线）**：不做。
- **C4–C7**：已与达笔对齐，无新增缺口。
- **C10**：无后端能力，不做。

## 6. 结论

- 全量 L1 run184：**3070 PASS / 0 FAIL / 3 SKIP，107 套，零新红**。
- 唯一 PASS 数量差异均可归因（C8 新增断言 +66；外部夹具缺失 −72）。
- 契约无无关变更，C8 写集与 stage 1 裁定一致。
- **Stage 3 验收达成**，可推进 stage 4（收尾与交接）。