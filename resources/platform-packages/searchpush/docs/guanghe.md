# 光合发布页（builtin:searchpush-guanghe）

适用页面：光合平台发布页（本阶段**未适配**）。

## 状态

- `searchpush.guanghe.status`（读）：诚实返回 `{ ok: true, adapted: false, code: "SP_GUANGHE_NOT_ADAPTED", message: "光合发布页适配未在本阶段启用（E7 仅交付千牛搜推主链路）", url }`。

## 边界

本阶段不实现光合发布页的真实选择器与写入动作，不伪装已适配；后续阶段如需适配，须先更新本文件与合同再实现。
