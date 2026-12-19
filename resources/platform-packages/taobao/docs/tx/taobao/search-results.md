# 淘宝/天猫 · 搜索结果页（site knowledge doc）

> 本文件是平台技能包 `taobao` 的**包内站点知识文档**：agent 命中淘宝系站点并被挂载本包后，
> 这段正文用来告诉它「这个页面长什么样、能做什么、坑在哪」。
> 协议：`manifest.pages[]` 的 `docs` 指针指向本文件（`docs/tx/taobao/search-results.md`）。

## 页面识别

- 典型 URL：`https://s.taobao.com/search?q=<关键词>`、`https://www.tmall.com/search?q=...`
- 页面类型：`search`（包内 page id = `builtin:taobao-search`）
- 站点匹配：`taobao.com` / `*.taobao.com` / `tmall.com` / `*.tmall.com`（`matchPriority = 10`）

## 页面结构（读 DOM 时的落点）

| 元素 | 常见选择器 | 说明 |
|---|---|---|
| 结果卡片 | `[class*=item]` `[class*=Card]` | 一张卡 = 一个商品位 |
| 标题 | 卡片内 `[class*=title]` `[class*=Title]` | 文本可能被 CSS 截断 |
| 价格 | 卡片内 `[class*=price]` `[class*=Price]` | 常见「¥12.90~38.00」区间写法 |

## 本包在该页面可执行的动作

| 能力 id | 作用 | 备注 |
|---|---|---|
| `taobao.search.collectItems` | 抓当前结果页的标题 / 价格摘要 | 读不到时返回 `itemCount=0` 并在 `note` 里说明原因，**不编数据** |
| `taobao.search.prepareCollection` | 准备阶段（确认当前页仍在淘宝系域） | 双表口径：同时登记在 `actions` 与 `automationActions` |

## 坑（踩过的别再踩）

1. **未登录 / 未打开搜索页时页面取不到数据** —— 动作返回空列表 + `note`，这是正常结果，不是 bug。
2. **标题被 CSS 截断** —— 抓到的文本是截断后的，别当完整标题用。
3. **价格是区间** —— 「¥12.90~38.00」要原样保留，不要自己取下限当单价。
4. **不要在搜索页做写操作** —— 搜索页只有查询动作；改价 / 下架属于店铺后台其它页面。
5. **站点匹配不认 `sites` 字段** —— `sites: ["taobao","tmall"]` 只是站点种类，匹配只看主机名。
