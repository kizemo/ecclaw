# 淘宝/天猫 · 店铺页（site knowledge doc）

> 本文件是平台技能包 `taobao` 的**包内站点知识文档**：agent 命中淘宝系站点并被挂载本包后，
> 这段正文用来告诉它「店铺页能读到什么、能做什么、坑在哪」。
> 协议：`manifest.pages[]` 的 `docs` 指针指向本文件（`docs/tx/taobao/shop.md`）。

## 页面识别

- 典型 URL：`https://shop<id>.taobao.com/...`、`https://<brand>.tmall.com/...`
- 页面类型：`shop`（包内 page id = `builtin:taobao-shop`）
- 站点匹配同搜索页（`taobao.com` 系 + `tmall.com` 系）

## 页面结构

| 元素 | 常见选择器 | 说明 |
|---|---|---|
| 在架商品位 | `[class*=item]` `[class*=Card]` | 店铺首页通常只铺一部分商品 |
| 商品标题 | `[class*=title]` `[class*=Title]` | 同搜索页，可能被截断 |
| 价格 | `[class*=price]` `[class*=Price]` | 同搜索页，可能是区间 |

## 本包在该页面可执行的动作

| 能力 id | 作用 | 备注 |
|---|---|---|
| `taobao.shop.listProducts` | 列出当前店铺页可见的在架商品摘要 | 只读；读不到时返回 `itemCount=0` + `note` |
| `taobao.shop.prepareListing` | 准备阶段（确认当前页仍在淘宝系域） | 双表口径：同时登记在 `actions` 与 `automationActions` |

## 坑

1. **店铺页 ≠ 卖家后台** —— 店铺页是买家视角的商品陈列页；「在售商品管理 / 改价 / 发货」在
   `seller.taobao.com` 等后台域，本包当前**不覆盖**后台页面，遇到后台 URL 一律按「未挂载」处理。
2. **只铺一部分商品** —— 店铺首页拿到的不是全量在架商品，别当全量清单。
3. **不要在店铺页做写操作** —— 本包在店铺页只有只读动作。
4. **未登录时页面可能跳登录页** —— 动作会返回空结果 + `note`，不要重试刷接口。
5. **站点匹配不认 `sites` 字段** —— 匹配只看主机名（`match` / `matchPriority`）。
