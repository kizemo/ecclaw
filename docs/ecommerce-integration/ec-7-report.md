# E7 交付报告：千牛搜推素材发布与清理自动化（2026-12-23）

> 合同单一真源：`docs/ecommerce-integration/ec-7-design.md`（7,738 B，sha256 前16 `856556D63D572AB0`）。
> 下游台账：`docs/relay/c46-gate-baseline.md` §四十、`task.md` 第二百二十八阶段、仓库根 `handoff-ecclaw-ecommerce-e7-2026-12-23.md`（gitignored）。
> 红线：不接 `shaozhuangai.com`；零真站 / 零真实外呼；所有写操作经写护栏门 + host-events 落事件；禁无确认删除；不绕验证码/风控；真实千牛验证不进自动化套件；ffmpeg.wasm 未批 ⇒ 视频生成暂不支持。

## 一、交付物（盘上回读，2026-12-23）

| 文件 | 字节 | sha256(前16) | 说明 |
|---|---:|---|---|
| `docs/ecommerce-integration/ec-7-design.md` | 7,738 | `856556D63D572AB0` | **新增**：E7 合同（范围 / 平台包协议 / 9 条能力语义 / 票据与写护栏门 / 接线最小改动 / 验收门禁 / 明确不做） |
| `resources/platform-packages/searchpush/manifest.json` | 1,760 | `BADCA14A99561880` | **新增**：平台包清单（packageId `searchpush` v0.1.0；platform `qianniu-searchpush`；matchPriority 20；4 页共 9 条能力） |
| `resources/platform-packages/searchpush/runtime.cjs` | 24,736 | `AF0F81BE21EB93F9` | **新增**：平台包运行时（`module.exports={manifest,pages}`；materialScan / materialReadback / materialRemove / publishPrepare / publishSubmitInternal / publishReadback / productList / guangheStatus / pageMatch） |
| `resources/platform-packages/searchpush/docs/material.md` | 1,631 | `6FD61959B870F156` | **新增**：素材页能力文档 |
| `resources/platform-packages/searchpush/docs/publish.md` | 1,347 | `71A06679B384F303` | **新增**：发布页能力文档 |
| `resources/platform-packages/searchpush/docs/product.md` | 503 | `04D63DD303FAC608` | **新增**：商品页能力文档 |
| `resources/platform-packages/searchpush/docs/guanghe.md` | 522 | `3B7BD405E10D8474` | **新增**：光合页能力文档（诚实标注 `adapted:false` / `SP_GUANGHE_NOT_ADAPTED`） |
| `electron/main/ecommerce/searchpush-ticket.ts` | 5,712 | `35A63C2481AC6643` | **新增**：写操作票据（`SEARCHPUSH_TICKET_OPS` / `SEARCHPUSH_WRITE_CAPABILITIES` / `issueTicket` / `consumeTicket`；单次使用；TTL 默认 10 分钟，夹 5–30 分钟） |
| `electron/main/ecommerce/searchpush-write.ts` | 5,944 | `DCAD9C40D5E245FB` | **新增**：写护栏门（`installSearchpushWriteGate`：consumeTicket → host 白名单 → `runWithWriteApproval` → host-events page 事件 phase=ticket/host/result） |
| `electron/main/platform-actions.ts` | 40,996 | `1274A68BA198ECA7` | 扩展：`setSearchpushWriteGate`；`runPageAction` 写能力无 gate 拒 `SP_TICKET_REQUIRED`，有 gate 走 gated |
| `electron/main/write-guard.ts` | 28,890 | `2CB5FA7A622838A7` | 扩展：`MUTATING_OPS` 增 3 项（`searchpush.publish.submit` / `searchpush.publish.retry` / `searchpush.material.remove`）；`source==='ui'` 记 executed 事件不弹窗 |
| `electron/main/index.ts` | 55,461 | `24F29EA287101976` | 扩展：`app.whenReady()` 中 `installSearchpushWriteGate()`；第 17 条本地 IPC `ecommerce:searchpush-issue-ticket`（不进 MCP 工具面） |
| `electron/preload/index.ts` | 41,150 | `553BACBC02BB3BEB` | 扩展：`ecommerce.searchpushIssueTicket` |
| `electron/shared/types.ts` | 90,957 | `B0CF5C1FCCC7E801` | 扩展：`EcclawApi.ecommerce.searchpushIssueTicket`、`EcommerceSearchPushOutcome.ticket?` |
| `tools/fixtures/searchpush-fake/material.html` | 3,489 | `86910B222B7D49D5` | **新增**：素材页夹具（4 素材 / 标签 / 删除对话框） |
| `tools/fixtures/searchpush-fake/publish.html` | 1,303 | `FFE73359A39E5907` | **新增**：发布页夹具（标题 / 富文本 / 图片 / 确认提交） |
| `tools/fixtures/searchpush-fake/product.html` | 790 | `5F1AC5B9431FF4A0` | **新增**：商品页夹具（2 行商品 700001 / 700002） |
| `resources/automation-scripts/ecommerce-searchpush-material-scan.json` | 3,280 | `33D2DC573E969549` | **新增**：只读编排（扫描素材并落快照） |
| `resources/automation-scripts/ecommerce-searchpush-publish-graphic.json` | 3,036 | `57DC437A4AE56960` | **新增**：只读编排（发布表单快照） |
| `electron/main/platform-package/searchpush-package.selftest.mjs` | 18,338 | `8C6FADD52C4DD3BA` | **新增**：平台包自测 69 检查 / 0 失败 / RC=0 |
| `tools/ecommerce-selftest.cjs` | 132,522 | `592369CBEDB0C8D3` | 扩展：新增 `runE7`（spawn 平台包自测；6 个 E7 文件存在 + 禁词零命中） |
| `tools/suites/phase198-ecommerce-searchpush-automation-e2e.cjs` | 22,412 | `A9AFDC98352AA8C7` | **新增**：沙箱 GUI e2e（本地 127.0.0.1 夹具服务器 + CDP 9272；21 断言，实跑 PASS=21 / FAIL=0 / SKIP=0） |
| `tools/run-gui-suites.cjs` | 69,935 | `5E6F6C03B9099BD3` | 扩展：`SELF` 表登记 `phase198-ecommerce-searchpush-automation` |

零新增 npm 依赖；MCP 工具面仍 27；不接 `shaozhuangai.com`；未 commit / 未 push。

## 二、机制（E7）

- **平台包 `searchpush`**：`resources/platform-packages/searchpush/`，`matchPriority 20` 覆盖 `taobao`(10) 命中 `myseller.taobao.com` / `*.myseller.taobao.com` / `market.m.taobao.com`；4 页（material / publish / product / guanghe）共 9 条能力：只读 6 条（`material.scan` / `material.readback` / `publish.prepare` / `publish.readback` / `product.list` / `guanghe.status`）+ 写 3 条（`material.remove` / `publish.submit` / `publish.retry`）。
- **双防线**：runtime 侧 `ticketOk`（ticketId ≥ 8 字符）与 `hostAllowed`（myseller 域，或夹具模式 + 127.0.0.1/localhost）；主进程 `searchpush-write.ts` gate 侧再消费票据 + 白名单校验 + `runWithWriteApproval` + host-events `packageId:'searchpush'` 的 page 事件（`phase:'ticket' | 'host' | 'result'`）。
- **票据**：`<userData>/openclaw/.openclaw/ecommerce/searchpush/tickets.json`（`{version:1, tickets}`）；`issueTicket(dir,{op,shop,ttlMs})`，TTL 默认 600,000ms（夹 300,000–1,800,000）；错误码 `SP_TICKET_OP_INVALID` / `SP_TICKET_SHOP_INVALID` / `SP_TICKET_REQUIRED` / `SP_TICKET_INVALID` / `SP_TICKET_USED` / `SP_TICKET_EXPIRED` / `SP_TICKET_OP_MISMATCH`；成功消费写 `usedAt`。
- **写护栏门**：`runPageAction` 对写能力：无 gate ⇒ `{ok:false, error:'SP_TICKET_REQUIRED: ...'}`；有 gate ⇒ 先 `consumeTicket`、再 `hostAllowedForWrite`、再 `runWithWriteApproval(capability, op, {url,text}, source, runner)`，失败在 catch 中返回 `{ok:false,error}`。运行时层业务失败（如 `SP_CID_NOT_FOUND` / `SP_FORM_NOT_READY`）保持 `{ok:true, value:{ok:false,code}}` 形态。
- **写能力落审计**：`write-guard.ts` 的 `MUTATING_OPS` 增 `searchpush.publish.submit` / `searchpush.publish.retry` / `searchpush.material.remove`；`source==='ui'` 直接执行并 `emitApprovalEvent({stage:'executed', op, url, host, source, via:'ui', ok:true, result})`。
- **素材清理资格**（runtime `materialScan`）：`verifyBlocked` 或整批标签全空 ⇒ `blocked=true`、`list=[]`、`toDelete=0`；否则按「非精选 / 已完成流量扶持 / 逾期 ageDays」判定，eligible 项写 reason（如「非精选」「已完成流量扶持」）；`toDelete` 为 eligible 计数。
- **发布**：`publish.prepare` 返回 `ready/hostAllowed/hasTitle/hasRichText/hasSubmit/fileInputs/maxImageBytes:26214400/note`；`publish.submit` 成功返回 `submitted:true, postId`；`publish.retry` 返回 `retried:true, mode`（`retry-original` / 其它）。
- **光合**：未适配，`guanghe.status` 返回 `{adapted:false, code:'SP_GUANGHE_NOT_ADAPTED'}`。
- **自动化脚本**：仅只读编排（`material-scan` wait→assertPageState→execute saveAs→saveMarkdown；`publish-graphic` execute saveAs），写点击不入脚本。

## 三、真机 GUI e2e（`phase198-ecommerce-searchpush-automation-e2e.cjs`，PASS=21 / FAIL=0 / SKIP=0）

沙箱实例（CDP 9272，隔离 profile `C:\Temp\ecclaw-verify\phase198-userdata`，桌面名 `ecclaw-t9272`），本地 `node:http` 静态服务器（127.0.0.1:0）服务三份夹具；动作经 `window.ecclaw.packages.runAction('searchpush', cap, payloadJson)`，开页经 `window.ecclaw.host.open(url)`（agent 标签页链路），票据经 `window.ecclaw.ecommerce.searchpushIssueTicket`。

覆盖（21 项）：
1. 平台包注册：`packages.list` 含 `manifest.packageId='searchpush'` / `version='0.1.0'`（origin `bundled`）。
2. `packages.capabilities()` 含 9 条能力。
3. `product.list` 读出 700001 / 700002（商品甲 / 商品乙）。
4. `material.scan {fixture:true, ageDays:90}`：count=4、featured 1 / nonFeatured 2 / unsure 1 / aged 1 / toDelete 1、blocked=false；cid-1 eligible 且 reason 含「非精选」「已完成流量扶持」；cid-2 为精选。
5. `verifyBlocked:true` ⇒ blocked=true / toDelete=0 / list=[]。
6. 无票 `material.remove` ⇒ `res.ok===false`，error 含 `SP_TICKET_REQUIRED`；readback cid-1 `stillThere=true`。
7. 非法 op 签票 ⇒ `SP_TICKET_OP_INVALID`。
8. 签发 `prune-delete` 票据：`spt-` 前缀 / op / shop=`shop-default` / `expiresAt > issuedAt` / ttl=600000。
9. 带票 remove：removed=true / dialogConfirmed=true / stillThere=false；回查 cid-1 不在；重扫 count=3 / toDelete=0。
10. 同票重用 ⇒ `res.ok=false` 含 `SP_TICKET_USED`，cid-2 仍在；磁盘 `tickets.json` 该票 `usedAt` 已写。
11. `publish.prepare`：ready=true / hostAllowed=true / hasTitle / hasRichText / hasSubmit / fileInputs=1 / maxImageBytes=26214400。
12. 签票 `publish-submit` ⇒ submit 返回 submitted=true / postId=`post-1001`；readback found=true / stillThere=true。
13. 发布票打 retry ⇒ `SP_TICKET_OP_MISMATCH`；另签 retry 票 ⇒ retried=true / mode=`retry-original`。
14. hostEvents：page 事件（packageId `searchpush`）含无票 ticket `ok=false code=SP_TICKET_REQUIRED`、remove/submit result ok=true 且 ticketPrefix 匹配票据前 12 位；approval executed（via=ui, ok=true）覆盖 `searchpush.material.remove` / `searchpush.publish.submit` / `searchpush.publish.retry`。
15. 零外呼：CDP Network 捕获 taobao / alicdn 0 条。

## 四、门禁实测

| 项 | 实测（2026-12-23） |
|---|---|
| `npx tsc --noEmit` | **TSC_RC=0** |
| `npx electron-vite build` | **BUILD_RC=0**（1.27s） |
| 门禁自测 | `node tools/run-gui-suites-selftest.cjs` ⇒ **PASS 219 / FAIL 0**（exit 0；日志 `C:\Temp\ecclaw-verify\e7-selftest-guisuites.log`） |
| 电商自测 | `node tools/ecommerce-selftest.cjs` ⇒ **PASS=1476 FAIL=0 WARN=3**（exit 0；日志 `C:\Temp\ecclaw-verify\e7-selftest-ecommerce.log`） |
| 平台包自测 | `searchpush-package.selftest.mjs` ⇒ **69 checks / 0 failed / RC=0**（由 ecommerce-selftest 的 `runE7` 驱动） |
| 本轮新增套件 | `phase198-ecommerce-searchpush-automation-e2e.cjs` ⇒ **PASS=21 FAIL=0 SKIP=0**（exit 0；日志 `C:\Temp\ecclaw-verify\e7-phase198.log`） |
| L1 全量 `node tools/run-gui-suites.cjs`（第二轮·干净） | **120 套 · 3915 PASS / 0 FAIL / 5 SKIP / 0 个套件有红**（健康度 零断言 0 · 缺段 0 · 豁免 0 · SKIP_HEAVY 0；22:37:10→23:19:19，退出码 0；跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-23T14-37-07-422Z-29584`，日志 `C:\Temp\ecclaw-verify\e7-l1b.log`，`gui-summary.txt` 124 行；其中 `phase197-ecommerce-searchpush-ui-e2e.cjs: PASS=63 FAIL=0 SKIP=0`、`phase198-ecommerce-searchpush-automation-e2e.cjs: PASS=21 FAIL=0 SKIP=0`） |
| L1 首轮（断言过期记录） | **3914 PASS / 1 FAIL / 5 SKIP / 1 个套件有红**（唯一红点 `phase197`：E6e 旧断言「资源目录无 `runtime.cjs`」与 E7 新增的平台包 `resources/platform-packages/searchpush/runtime.cjs` 冲突，属断言过期而非产品缺陷；改为「面板源码不 require/import `runtime.cjs`」后单跑复核 **PASS=63 / FAIL=0**，日志 `C:\Temp\ecclaw-verify\e7-phase197-single.log`；跑批目录 `C:\Temp\ecclaw-verify\runs\2026-12-23T13-52-54-395Z-40864`，日志 `C:\Temp\ecclaw-verify\e7-l1-full.log`；据「0 个套件有红」口径重跑第二轮） |
| 差分器 `node tools/regress-diff.cjs` | **DIFF_RC=0**（套件数 118→120 · 原始 PASS 3831→3915 · FAIL 0→0 · 新增红点 0 项（必须单跑复核 0 项） · 待单跑复核清单 0 项 · 红点自愈 0 项 · 本轮新增套件 2 项 `phase197-ecommerce-searchpush-ui-e2e.cjs PASS=63 FAIL=0`、`phase198-ecommerce-searchpush-automation-e2e.cjs PASS=21 FAIL=0` · 扣除新增红点后 PASS=3915 FAIL=0；基线 `C:\Temp\ecclaw-verify\runs\2026-12-23T08-00-50-896Z-9016\gui-summary.txt`；输出 `C:\Temp\ecclaw-verify\e7-regress-diff.txt`） |

## 五、诚实清单（E7）

1. 全部真站能力只在**本地夹具**（127.0.0.1）上验证，未对真实千牛站点做任何外呼；`material` / `publish` 选择器基于夹具与已收集的页面结构，未在真站回归。
2. 光合页未适配：`guanghe.status` 返回 `adapted:false` / `SP_GUANGHE_NOT_ADAPTED`，无任何能力。
3. 视频素材生成未做（ffmpeg.wasm 未批）；`publish.prepare` 只统计 `fileInputs` 并给出 `maxImageBytes=26214400`，不校验真实上传。
4. 平台包动作只打 **agent 标签页**（`window.ecclaw.host.open()` 设置 `agentTabId`）；工作台 `host.openTab()` 只改 `activeTabId`，不会改变动作目标页。phase198 因此改用 `host.open` 开夹具页（套件设计修正，非产品缺陷）。
5. 票据签发 IPC `ecommerce:searchpush-issue-ticket` 是本地 17 条 IPC 之一，不进 MCP 工具面；票据文件在 `<userData>/openclaw/.openclaw/ecommerce/searchpush/tickets.json`，单机本地存储。
6. 自动化脚本仅只读编排，不含写点击；写操作只能由带票的能力调用触发。
7. 界面/页面断言均为 DOM/事件断言，未逐像素肉眼验收。
8. 首轮 L1 有 1 个红点：`phase197` 的 E6e 旧断言「资源目录无 `runtime.cjs`」被 E7 新增的平台包 `runtime.cjs` 打破（断言过期），改为「面板源码不 require/import `runtime.cjs`」后单跑 63/0、第二轮全量全绿。
9. 未 commit / 未 push；零新增 npm 依赖；MCP 仍 27（未触碰工具注册表）；零新增 MCP server；不接 `shaozhuangai.com`。
