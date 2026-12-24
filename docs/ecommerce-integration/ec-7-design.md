# E7 合同 · 千牛搜推素材发布与清理自动化

- 阶段：E7（docs/plan-shaozhuangai-ecommerce-integration-2026-12-22.md §E7）
- 日期：2026-12-23
- 上游：E6e（离线面板 + 支持诊断，phase197，16 条 `ecommerce:searchpush-*` IPC）
- 本阶段目标：把「千牛搜推素材发布 / 清理」从离线状态机推进到**可回放、带票据门、可被自动化脚本编排**的平台包能力；不接真站、不接 `shaozhuangai.com`。

## 1. 红线（继承 plan §E7 第 365/371 行）

1. 不接 `shaozhuangai.com`，零真站、零真实外呼（夹具只走本地回环）。
2. 所有发布 / 删除 / 重试写操作必须：先经 `write-guard.ts` 开票据审批路径，再由 `host-events.ts` 落事件，便于回放审计。
3. 禁止无确认删除；不绕过验证码 / 风控（遇到验证拦截态记 `await_verify`，不做任何继续动作）。
4. ffmpeg.wasm 未批准前，视频生成类能力不在本阶段启用（标为暂不支持，不假装支持）。
5. 真实千牛验证不进入自动化套件（L1 无真站断言）。

## 2. 交付物

| 类别 | 文件 |
| --- | --- |
| 平台包 | `resources/platform-packages/searchpush/manifest.json`、`runtime.cjs`、`docs/{material,publish,product,guanghe}.md` |
| 票据模块（纯 Node） | `electron/main/ecommerce/searchpush-ticket.ts` |
| 写护栏门 | `electron/main/ecommerce/searchpush-write.ts` + `platform-actions.ts` 的 gate 接线 + `write-guard.ts` 写操作登记 |
| IPC / preload / types | `ecommerce:searchpush-issue-ticket`（第 17 条，仅本地，不进 MCP 工具面） |
| 自动化脚本 | `resources/automation-scripts/ecommerce-searchpush-material-scan.json`、`ecommerce-searchpush-publish-graphic.json`（只读编排，不含写点击） |
| 夹具 | `tools/fixtures/searchpush-fake/{material,publish,product}.html` |
| 测试 | `electron/main/platform-package/searchpush-package.selftest.mjs`（接入 `tools/ecommerce-selftest.cjs`）、`tools/suites/phase198-ecommerce-searchpush-automation-e2e.cjs`（登记 `tools/run-gui-suites.cjs` 的 SELF 表） |
| 报告 / 台账 | `docs/ecommerce-integration/ec-7-report.md`、`docs/relay/c46-gate-baseline.md` §四十、`task.md` |

## 3. 平台包协议

- `schemaVersion: 1`、`packageId: "searchpush"`、`version: "0.1.0"`、`matchPriority: 20`（高于 taobao 的 10，保证 `myseller.taobao.com` 命中时挂 searchpush）。
- `match: ["myseller.taobao.com", "*.myseller.taobao.com", "market.m.taobao.com"]`。
- 4 个页面，每个页面 docs 指针真实存在且非空；能力 id 均为点分三段；`automationActions ⊆ actions`。
  - `builtin:searchpush-material`：`searchpush.material.scan/readback/remove`（自动化含 scan/readback）。
  - `builtin:searchpush-publish`：`searchpush.publish.prepare/submit/retry/readback`（自动化含 prepare/readback）。
  - `builtin:searchpush-product`：`searchpush.product.list`。
  - `builtin:searchpush-guanghe`：`searchpush.guanghe.status`（诚实返回 adapted:false）。

## 4. 能力语义（runtime.cjs）

- 读能力经 `ctx.eval` 一次性在页面求值，失败不编造，返回 `ok:true` 且带空结果或明确状态。
- `searchpush.material.scan`：**镜像 E6e `searchpushPruneScan` 口径**——逐条标签文本单独判定（禁止拼串）；`publishedAt` 非正整数计入 `unread` 并跳过；`age >= ageDays` 且命中理由（非精选 / 已完成流量扶持）为可清理；`verifyBlocked` 或页面全部标签为空 ⇒ `blocked:true`、清空 list、`toDelete=0`。
- `searchpush.material.readback`：按 cid 回读是否仍在页面上。
- `searchpush.material.remove`（写，op=`prune-delete`）：点删除控件 → 若弹确认框再点确认 → 回读 tile 是否消失；找不到 cid 返回 `SP_CID_NOT_FOUND`。
- `searchpush.publish.prepare`（读）：报告标题框 / 富文本 / 文件输入个数 / 提交按钮 / 主机白名单 / `maxImageBytes` / `ready`。
- `searchpush.publish.submit`（写，op=`publish`）：表单就绪则点「确认」，回读帖子编号；拿不到编号返回 `lookupRequired:true` 不编造。
- `searchpush.publish.retry`（写，op=`retry`）：按 `mode`（`retry-original` / `retry-regenerate`）重试。
- `searchpush.publish.readback`（读）：按 `postId`/`cid` 回读是否已发布。
- `searchpush.product.list`（读）：商品列表（itemId + title）。
- `searchpush.guanghe.status`：`adapted:false` + `SP_GUANGHE_NOT_ADAPTED`，不伪装适配。
- **双防线**：runtime 自身校验 `payload.ticketId`（字符串 ≥8 位）与主机白名单（千牛域，或 `fixture:true` + `127.0.0.1/localhost`）；未过返回 `SP_TICKET_REQUIRED` / `SP_HOST_REJECTED`，不触 DOM。

## 5. 票据与写护栏门

- `searchpush-ticket.ts`：SQLite 不涉及，落 `state/ecommerce/searchpush/tickets.json`（临时文件 + rename 原子写）。
  - `issueTicket(dir, input, now)`：op ∈ `publish/prune-delete/retry`；shop 缺省 `shop-default`（`^[A-Za-z0-9_-]{1,40}$`）；TTL 缺省 10 分钟、夹取 5–30 分钟；清过期 / 已用；上限 200 条；id `spt-<32hex>`。
  - `consumeTicket(dir, ticketId, op, now)`：单次使用；错误码 `SP_TICKET_REQUIRED / SP_TICKET_INVALID / SP_TICKET_USED / SP_TICKET_EXPIRED / SP_TICKET_OP_MISMATCH`。
- `platform-actions.ts`：`runPageAction` 对写能力（`searchpush.publish.submit/retry`、`searchpush.material.remove`）必须走 `searchpushWriteGate`；门未安装 ⇒ fail-closed 抛 `SP_TICKET_REQUIRED: 未安装搜推写护栏门…`。读能力路径不变。
- `searchpush-write.ts`：`installSearchpushWriteGate()`：
  1. `consumeTicket` → 无论成败落 `page` 事件（`phase:'ticket'`，只记 ticket 前 12 位，不落全量票据）。
  2. 主机白名单校验（同上）→ 失败落 `phase:'host'` 事件并抛 `SP_HOST_REJECTED`。
  3. 校验通过后调 `runWithWriteApproval(capability, {url, text}, source, run)`；`source==='ui'` 直接执行并发 `approval` executed 事件；其他来源按 `write-guard` 现有模式（allow / 站点白名单 / deny / 等确认）走。
  4. 执行结束落 `page` 事件（`phase:'result'`，ok/code）。
- `write-guard.ts`：`MUTATING_OPS` 增补上述三个写能力，使 `runWithWriteApproval` 不再提前直通，审批事件可审计。
- `index.ts`：`app.whenReady()` 中 `initHostEventLog()` 之后调用 `installSearchpushWriteGate()`。

## 6. 接线与最小改动

- 新增 IPC `ecommerce:searchpush-issue-ticket`（渲染侧取票）；preload 加 `searchpushIssueTicket`；types 加同签名与 `ticket?` 字段。
- E6e 离线面板与 phase197 断言**不改**；面板不做 live 切换，报告诚实列明。
- 真实写操作通道：`packages.runAction('searchpush', <写能力>, JSON.stringify({ticketId, fixture?...}))`；渲染侧先经 `ecommerce:searchpush-issue-ticket` 取票。

## 7. 验收（门禁顺序）

1. `npx tsc --noEmit`（typecheck）
2. `npx electron-vite build`
3. `node tools/run-gui-suites-selftest.cjs`、`node tools/ecommerce-selftest.cjs`
4. `node tools/suites/phase198-ecommerce-searchpush-automation-e2e.cjs` 单跑
5. L1 全量后台跑 + 写 ack，记录跑批目录
6. `node tools/regress-diff.cjs <基线> <本轮>` 期望 `DIFF_RC=0`
7. 计数变化（套件 119→120）登记 `docs/relay/c46-gate-baseline.md` §四十，不得改产品凑数。

## 8. 明确不做

- 不接真站、不发真实请求、不绕过验证码 / 风控。
- 不接 `shaozhuangai.com` 任何域名。
- 不启用 ffmpeg.wasm 视频生成、不启用光合真实发布。
- 不新增 npm 依赖；不改变 MCP 工具数（恒 27）。
- 不 commit / 不 push（直至逐文件点名）。
