# 搜推商品列表页（builtin:searchpush-product）

适用页面：千牛搜推选品 / 商品列表页，以及本地夹具页（`127.0.0.1` / `localhost` 的 `product.html`）。

## 能力

- `searchpush.product.list`（读）：读取商品行（商品编号 + 标题），仅返回页面上真实可见的内容，不做推断。

## 返回要点

`{ ok: true, capability, url, count, list: [{ itemId, title }] }`

## 边界

只读；不点击任何商品行，不发起任何网络请求。
