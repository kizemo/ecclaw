# 搜推发布页（builtin:searchpush-publish）

适用页面：千牛搜推图文发布页（`myseller.taobao.com` / `market.m.taobao.com`），以及本地夹具页（`fixture:true` 且主机为 `127.0.0.1` / `localhost`）。

## 能力

- `searchpush.publish.prepare`（读）：报告发布表单就绪状态（标题框、富文本容器、文件输入个数、提交按钮、主机白名单、`maxImageBytes`、`ready`）。不点击、不输入。
- `searchpush.publish.submit`（写，op=`publish`）：**必须携带票据**；表单就绪时点击「确认」并回读帖子编号；拿不到编号时如实返回 `lookupRequired:true`，由调用方回查素材列表。
- `searchpush.publish.retry`（写，op=`retry`）：**必须携带票据**；按 `mode`（`retry-original` / `retry-regenerate`）重试发布。
- `searchpush.publish.readback`（读）：按 `postId` / `cid` 回读发布结果。

## 入参

`payload: { ticketId?: string, fixture?: boolean, postId?: string, cid?: string, mode?: 'retry-original' | 'retry-regenerate' }`

## 边界

- 不自动上传文件（图片上传由浏览器通道承载，本包只读表单状态并做带票据的提交/重试）。
- 视频生成依赖 ffmpeg.wasm，本阶段未批准 ⇒ 相关能力暂不支持。
- 遇验证码 / 风控拦截态立即停止，不做绕过。
