# 夹具 · 商品详情页操作知识

入口：`https://fixture.example.com/item/<id>`

1. 打开商品详情页，等待价格与 SKU 区渲染完成。
2. 读取标题 / 价格 / SKU 列表 → 能力 `fixture.product.readDetail`。
3. 导出 SKU 清单 → 能力 `fixture.product.exportSkuList`（需先完成导出准备阶段）。
