# 搜推素材页（builtin:searchpush-material）

适用页面：千牛卖家中心搜推素材列表页（`myseller.taobao.com` / `market.m.taobao.com`），以及本地夹具页（`fixture:true` 且主机为 `127.0.0.1` / `localhost`）。

## 能力

- `searchpush.material.scan`（读）：扫描素材 tile，读取编号、标题、发布时间与标签；逐条判定「非精选 / 已完成流量扶持」并计算可清理（`eligible`）。资格口径与面板 `searchpushPruneScan` 一致：`publishedAt` 非正整数计入 `unread` 并跳过；`age >= ageDays` 且命中理由才可清理；验证拦截态或页面全部标签为空 ⇒ `blocked:true` 且清空待清理列表。
- `searchpush.material.readback`（读）：按 `cid` 或 `cids` 回读素材是否仍存在。
- `searchpush.material.remove`（写，op=`prune-delete`）：**必须携带票据** `ticketId`；点击该素材的删除控件，若出现确认框再点确认，最后回读 tile 是否消失。禁止无确认删除；页面出现验证拦截时不做任何继续点击。

## 入参

`payload: { ageDays?: number(1-365, 默认 90), verifyBlocked?: boolean, fixture?: boolean, ticketId?: string, cid?: string, cids?: string[] }`

## 返回要点

`scan` → `{ ok, count, total, unread, list[{ cid, title, publishedAt, texts, label, support, ageDays, eligible, reason }], counts{ featured, nonFeatured, unsure, aged, toDelete }, blocked, verifyBlocked, ageDays }`

`remove` 无票据/非白名单主机时由运行时与主进程写护栏门双防线拒绝（`SP_TICKET_REQUIRED` / `SP_HOST_REJECTED`），不触发任何 DOM 点击。
