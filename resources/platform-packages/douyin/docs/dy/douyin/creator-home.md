# 抖音 · 创作者中心首页（site knowledge doc）

> 本文件是平台技能包 `douyin` 的**包内站点知识文档**：agent 命中抖音系站点并被挂载本包后，
> 这段正文用来告诉它「这个页面长什么样、能做什么、坑在哪」。
> 协议：`manifest.pages[]` 的 `docs` 指针指向本文件（`docs/dy/douyin/creator-home.md`）。

## 页面识别

- 典型 URL：`https://creator.douyin.com/creator-micro/home`
- 页面类型：`dashboard`（包内 page id = `builtin:douyin-creator-home`）
- 站点匹配：`douyin.com` / `*.douyin.com`（`matchPriority = 20`）

## 页面结构（读 DOM 时的落点）

| 元素 | 常见选择器 | 说明 |
|---|---|---|
| 账号概览卡 | `[class*=home]` `[class*=overview]` | 粉丝数 / 获赞 / 作品数汇总 |
| 核心指标 | `[class*=stat]` | 播放量、互动率等概数，注意单位（万 / 亿） |
| 最近作品入口 | `[class*=video]` `[class*=work]` | 跳转作品列表页的卡片 |
| 待办 / 消息 | `[class*=notice]` `[class*=message]` | 创作者服务通知 |
| 导航栏 | `[class*=sidebar]` `[class*=nav]` | 创作者中心各子页入口 |

## 本包在该页面可执行的动作

本包的 `manifest.pages[]` **未声明 `actions`**（老包口径：能力表为空时不拦截动作执行）。
包内 `runtime.cjs` 提供两个公开工具：

| 工具名 | 作用 | 备注 |
|---|---|---|
| `douyin_list_videos` | 按账号与时间范围列出已发布作品，返回标题 / 发布时间 / 公开指标 | 参数 `days`（回溯天数，默认 30）；**不返回登录态标识与设备指纹** |
| `douyin_get_video_stats` | 按作品 ID 读取完播率、互动率等指标 | 参数 `videoId`（必填） |

## 坑（踩过的别再踩）

1. **概数不是精确值** —— 页面上的「1.2万」是展示概数，不要当精确计数。
2. **未登录拿不到创作者数据** —— 缺失就是缺失，**不要编数据**；返回空结果 + 说明是正常结果。
3. **作品列表与数据指标分属两个页面** —— 本页只做总览，明细去 `video-list` 页。
4. **电商罗盘在 `jinritemai.com` 域** —— 匹配清单同时覆盖 `*.jinritemai.com`，但本页模板只描述创作者中心。
5. **站点匹配不认 `sites` 字段** —— `sites: ["douyin"]` 只是站点种类，匹配只看主机名。
