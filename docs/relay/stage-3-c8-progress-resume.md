# Stage 3 · C8 验证与门禁 —— 续跑交接（resume · 2026-11-29 19:10）

> 链 `relay-chain-20261129-120638`（tag `1129-1206`）· stage 3/4 · 交付 `docs/relay/stage-3-c8-l1-diff.md`
> 计划：`docs/plan-relay-next5.md` §Stage 3 · 基线：`C:/Temp/ecclaw-verify/run183-full.log`（3076/0/3 · 107 套）
> 中断原因：**MiniMax 额度 82%（20:00 块）+ 上下文 151K**，按家规写 handoff 换新会话续跑；非验收失败。

## 1. 已完成（有效数据）

| 项 | 结果 | 日志（`C:/Temp/ecclaw-verify/`） |
|---|---|---|
| `pnpm typecheck` | RC=0 | `stage3-c8-typecheck.log` |
| `pnpm build` | RC=0（含 cert-warning.html / browser-tab.js） | `stage3-c8-build.log` |
| 契约扫描 | 仅 C8 写集（electron 3 改 2 新 + src 证书页 + vite 配置 + phase95 套件断言）；无无关 IPC | 见会话记录 |
| SELF 13 套 | 除 phase105=8/3、phase106=0/7 外全绿 | `stage3-c8-l1-run184.log` |
| ISOLATED 6 套 | 全绿（88=33/0、89=19/0/1S、92=22/0、93=23/0、93r2=20/0、94=22/0） | `stage3-c8-l1-iso.log` |
| phase105 单跑 ×2 | 均 12/2（同两红：会话文件损坏、file:// 恢复）；根因=沙箱实例 kill 不净（跑完残留 20 个 electron，测试④⑤连到③实例）**测试机 harness 缺陷，非 C8**；但相对 run183 是新红，须如实写 | `stage3-c8-solo-phase105*.log` |
| phase106 单跑 | 15/0（0/7 = phase105 残留占 9233 的级联假红） | `stage3-c8-solo-phase106.log` |
| REAL 候选红（环境噪声下采集，待复核） | export-guard 30/10（弹卡 TIMEOUT，多实例 split-brain 所致）；phase3p 15/1；phase3r 27/4 | `stage3-c8-l1-real2.log`、`stage3-c8-l1-real-c01/c02.log` |

## 2. 环境病灶（关键，直接影响 L1 可行性）

- 机器 CPU 持续 ~99%；WmiPrvSE 单进程累计 CPU 20 万秒，`powershell.exe -NoProfile` 冷启动 **8–33 秒**。
- 跑批器 `cdpAlive()` 每次 spawn powershell（timeout 15 s）→ 0 套至数套后误判「实例掉线」：
  - 自起模式（@9238）：误判会 `stopPort`+重启；`stopPort` 的 powershell 也慢（60 s 上限），超时即实例堆积（实测 33 个 main）→ 宿主桥 split-brain → 弹卡类套件假红。
  - 复用模式（@9223）：误判直接「跳过本族剩余套件」，不可用。
- 已确认 9223 曾出现被杀后自动复活的实例（外部自启），故**不要用复用模式**。
- 结论：L1 可跑但极慢（约 5 分钟/套）且易被环境噪声污染；每个新红必须单跑复核后才可判定，**不得改跑批器/套件等待与阈值**。

## 3. 正在跑的采集（WMI 直挂，跨会话存活）

- 进程：`Invoke-CimMethod Win32_Process Create` 启动的 `cmd /c ... node tools/run-gui-suites.cjs --only=real`，日志
  `C:/Temp/ecclaw-verify/stage3-c8-l1-real-run184c.log`，模式=**自起沙箱实例 @9238**。
- 监控：日志出现 `=== ALL:` 或 node runner 消失即结束；`^>>>` 行数=已完成套件数（88 套）。
- 若 runner 已死而日志无 `=== ALL:`：清场后重跑（先 `Stop-Process` 所有 electron + 确认 node runner=0，再执行同一条 WMI 命令，日志换 `...run184d.log`）。
- 前一轮分块数据（`stage3-c8-l1-real-c01.log` 10 套完成、`c02` 完成 phase3p/phase3r）可作旁证，但正式对拍以 run184c 为准；其红点也需单跑复核。

## 4. REAL 完成后必做

1. `PowerShell` 解析 run183 与 run184c 的 `^>>> (\S+): PASS=(\d+) FAIL=(\d+)`（只打印差异套件与总计，省上下文）。
2. 新红逐套单跑（`ECCLAW_SANDBOX=1 node tools/run-gui-suites.cjs <suite 名>`，WMI 或后台起，日志落 `C:/Temp`）；判据=单跑结果 + 是否触 C8 路径（证书/警告页/preload 桥）→ 归因写清。
3. phase81（PDF 冷缓存 3200 ms 抖动）、phase97（先跑 CLI 探针，Stage 2 记录 kernel 1.5 s RC=1 openai route auth，不再挂死）按计划独立判定。
4. 写交付物 `docs/relay/stage-3-c8-l1-diff.md`（UTF-8 无 BOM + LF）：契约扫描、门禁表、逐套 diff、phase105/106 判定、phase81/97 判定、候选清单刷新（C9 分离窗口/工具栏需先补生命周期取证；C2 剩余 4 条口径；C1 安全红线不做；C4–C7 已对齐；C10 无后端不做）。

## 5. 台账与本环收尾（只经 relay-ledger.ps1 两段式）

- 已分配本 resume 环 session：`6c7d5434-2576-4061-ae3e-3191a55204ba`（台账 next_session_id 已指向它）。
- Stage 3 验收达成后：
  - `relay-ledger.ps1 -Action status` 取 sha256 → 写 ASCII patch（`docs/relay/p-n153-s3done.json`）：
    `stage_done=3` + `bump_current_stage=true` + `next_session_id=<新 UUID，给 stage 4>` → `-DryRun` → `-Action commit -ExpectSha256 <sha>`。
  - 写 `docs/relay/next-relay-prompt-s4.txt`（RELAY_STAGE=4 / relay-04of04 / 新 UUID / artifact `docs/relay/stage-4-c8-closeout.md`）。
  - `docs/relay/relay-spawn.ps1 -Runtime cc-haha -PromptFile docs/relay/next-relay-prompt-s4.txt -WorkspaceDir F:\soft\00selfmade\ecclaw -SessionId <新 UUID> -Execute -AdoptLock`；**绝不 CreateSession / session_create**。
  - 收尾：停 9223/9238 实例与 8897/8898 mock（Stop-Process，非删文件）；锁 adopt 新 id。
- 若最终仍有无法归因的新红或 L1 无法完成：按停链分支写 `set_status=blocked` + `blocked_on_append`（写明缺什么）+ `next_session_id=""`，`relay-lock.ps1 -Action release`，不起下一环，如实汇报。

## 6. 铁律（未变）

产品码零改动；禁 `git add -A`/commit/push/tag/stash/checkout/reset/clean；禁新建套件；禁真站 phase3s/phase3q；
禁改跑批器/套件等待与阈值；中间产物只落 `C:/Temp`；写文档 UTF-8 无 BOM + LF；台账严禁手改；
ctx ≥160K 硬闸门（只放行 Write/Edit，PowerShell 可用但输出要小）；额度 ≥80% 只收尾并 handoff。
## 7. 控制器续跑记录（2026-11-29 19:40）

- 台账已提交 `p-n153-s3-resume.json`：next_session_id=6c7d5434-2576-4061-ae3e-3191a55204ba（新 sha 13A013BB…）。
- REAL 采集 run184c（PID 62316，WMI 直挂）进行中，19:40 时 13/88 套、1 次掉线。
- **掉线误判实证**：19:23 日志报 `REAL 实例 @9238 已掉线 → 重启`，但 listener 80764（19:07 启动）全程存活未退出；重启产物 74316 始终未绑定端口（owner 仍为 80764），已按精确 PID 杀掉（只杀 non-listener main）。⇒ 掉线=`cdpAlive()` 的 powershell.exe 15s 超时误判（本机冷启动 8–33s），**非应用退出、非 C8**。
- 后台看门狗 `C:/Temp/ecclaw-verify/watch-real184c.ps1` 运行中：每分钟记录进度并回收 >180s 的 non-listener 9238 main；日志 `stage3-watch-report.txt`。
- 剩余判读步骤：等 `=== ALL:` → 跑 `C:/Temp/ecclaw-verify/diff-real.ps1` 逐套对拍 → 清空全部 electron 后 phase105 干净单跑（验证 12/2 是否为③实例残留所致的 harness 假红）→ phase81/97 独立判定 → 写交付物与台账。

## 8. run184c 作废 + run184d 重跑（2026-11-29 21:12）

- run184c 完成：`1779 PASS / 88 FAIL / 3 SKIP（7 个套件有红）`，日志 `stage3-c8-l1-real-run184c.log`，耗时 19:07–21:05。**此轮作废**。
- 红套件：phase123(1F)、phase49(24F)、phase51(26F)、phase52(13F)、phase91(17F)、phase92(4F)、sse(3F)。
- 根因实证：多个红点报 `宿主桥接请求失败：connect ECONNREFUSED 127.0.0.1:64202/55386` 与 `[ecclaw-mcp] 事件推送通道断开`；三个 DOCX 预览套件均引用 bridge（各 3 处）。**同时存在第二个真实 profile 实例 @9223（pid 68380，我 19:05 起的「稳定实例」）与跑批实例 @9238 抢写同一 `host-bridge.json`** → 端口指向被另一实例替换/销毁 → 整族 bridge 假红。run183 无此第二实例。
- 处置：精确 PID 杀掉 68380（9223 已无监听、mains=0、gui-runner.lock 不存在）→ 21:12 用 WMI 起 **run184d**（runner pid=46832，日志 `stage3-c8-l1-real-run184d.log`，看门狗 `watch-real184d.ps1`/`stage3-watch-report-d.txt`），单实例自起 @9238。
- 判读铁律不变：run184d 逐套对拍 run183；仍红则单跑复核；phase105 干净单跑放在全部实例清空后。

## 9. run184d 干净结果 + 全量 run184f（2026-11-29 21:35）

- **run184d（单实例，无 9223 干扰）**：`2644 PASS / 0 FAIL / 2 SKIP（0 套红）`，drops=0，日志 `stage3-c8-l1-real-run184d.log`。对拍 run183：仅 phase95 358→424（C8 新增断言 66 条，SKIP=1 不变）为预期差异；phase64/65/66 因外部夹具缺失 `F:\soft\02office\rime\weasel\...\Inside Spirit X3.pptx` ENOENT 早退（PASS=1 FAIL=0 rc=1，FAIL=0 不计红，外部夹具缺口非产品）；其余 REAL 套件逐字一致。
- **phase105 干净单跑**：`14 PASS / 0 FAIL`（日志 `stage3-c8-solo-phase105c.log`）⇒ 之前 12/2 确认是③实例残留的 harness 假红，新红清除。phase106 早前单跑 15/0。
- 21:31 起 **全量 L1 run184f**（SELF+ISOLATED+REAL 一次跑完）：runner pid=865012，日志 `stage3-c8-l1-run184f.log`，看门狗 `watch-full184f.ps1`/`stage3-watch-report-f.txt`（含 9233/9238 双端口回收）。
- 完成后：整表对拍 run183（3076/0/3/107 套）→ 写 `stage-3-c8-l1-diff.md` → 台账 stage_done=3 + 起 stage 4。
