// source: shaozhuang-ai v2.3.14 modules/searchpush/core/pilot.js | copied with developer permission (user-confirmed 2026-12-22)
'use strict';

/**
 * 纯常量抽离自 modules/searchpush/core/pilot.js（源快照 shaozhuang-ai v2.3.14）。
 *
 * pilot.js 整体不搬：它绑定厂商官网的「搜推试用」v2 接口 —— 接口路径常量、
 * 三个鉴权请求头、两个授权态存储 key，以及额度/结算逻辑，属于 SaaS 侧。
 * 这里只保留被 batch-order.js / batch-priority.js / settled-retry.js 引用的纯常量。
 *
 * 源文件 pilot.js 经打包压缩为单行（第 1 行共 17746 字符），因此按「行 1 + 字符区间」定位：
 */
// MAX_ATTEMPTS：pilot.js 第 1 行，字符 536-539（原 minified 标识符 A）
// UUID_RE：pilot.js 第 1 行，字符 568-633（原 minified 标识符 I）
// validMaxPoints：pilot.js 第 1 行，字符 3405-3453（原 minified 标识符 T）

const MAX_ATTEMPTS = 3

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

const validMaxPoints = (e) => Number.isSafeInteger(e) && e >= 1 && e <= 1e6

module.exports = { MAX_ATTEMPTS, UUID_RE, validMaxPoints }
