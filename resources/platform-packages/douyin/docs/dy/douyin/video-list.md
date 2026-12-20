# 抖音 · 作品列表页（site knowledge doc）

> 本文件是平台技能包 `douyin` 的**包内站点知识文档**：agent 命中抖音系站点并被挂载本包后，
> 这段正文用来告诉它「这个页面长什么样、能做什么、坑在哪」。
> 协议：`manifest.pages[]` 的 `docs` 指针指向本文件（`docs/dy/douyin/video-list.md`）。

## 页面识别

- 典型 URL：`https://creator.douyin.com/creator-micro/content/manage`
- 页面类型：`list`（包内 page id = `builtin:douyin-video-list`）
- 站点匹配：`douyin.com` / `*.douyin.com`（`matchPriority = 20`）

## 页面结构（读 DOM 时的落点）

| 元素 | 常见选择器 | 说明 |
|---|---|---|
| 作品行 / 卡片 | `[class*=video]` `[class*=item]` | 一行 = 一个已发布作品 |
| 作品标题 | 行内 `[class*=title]` | 常被截断，完整标题以详情为准 |
| 作品 ID | 行内链接 `href` 的 `modal_id` / 路径段 | 指标查询工具需要 |
| 发布时间 | 行内 `[class*=time]` | 列表按时间倒序 |
| 公开指标 | 行内 `[class*=count]` `[class*=stat]` | 播放 / 点赞 / 评论概数 |
| 状态标记 | 行内 `[class*=status]` | 审核中 / 已发布 / 私密 |

## 本包在该页面可执行的动作

本包的 `manifest.pages[]` **未声明 `actions`**（老包口径：能力表为空时不拦截动作执行）。
包内 `runtime.cjs` 提供两个公开工具：

| 工具名 | 作用 | 备注 |
|---|---|---|
| `douyin_list_videos` | 按账号与时间范围列出已发布作品 | 参数 `days`（回溯天数，默认 30） |
| `douyin_get_video_stats` | 按作品 ID 读取完播率、互动率等指标 | 参数 `videoId`（必填）；作品 ID 从列表行链接取 |

## 坑（踩过的别再踩）

1. **翻页/滚动未加载完就取数会漏行** —— 先确认列表已加载到目标范围再提取。
2. **指标是异步展示的** —— 行内数字可能晚于卡片渲染出现，读不到先等待，不要当成 0。
3. **私密 / 审核中作品** —— 状态标记先判，不要把审核中的数据当已发布指标用。
4. **概数单位（万 / 亿）** —— 原样保留，不要自行换算成精确值。
5. **未登录看不到完整列表** —— 缺失就是缺失，**不要编数据**。
6. **站点匹配不认 `sites` 字段** —— `sites: ["douyin"]` 只是站点种类，匹配只看主机名。
