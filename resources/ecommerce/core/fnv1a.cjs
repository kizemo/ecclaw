// source: shaozhuang-ai v2.3.14 labs/image-prompt-lab/link-main-copy-contract.js | copied with developer permission (user-confirmed 2026-12-22)
'use strict';

// 适配说明：FNV-1a 32 位稳定哈希与其依赖的稳定序列化，逐字取自 link-main-copy-contract.js 的
// plain / hash / stable 三个函数，供内部词黑名单与去重共用。
// 源实现是纯计算逻辑，不触碰任何宿主 API，无需参数化。

/* ---- 逐字搬运自源文件 ---- */
function plain(value){return!!value&&typeof value==="object"&&!Array.isArray(value)}

function hash(value){var h=2166136261;for(var i=0;i<value.length;i++){h^=value.charCodeAt(i);h=Math.imul(h,16777619)}return value.length+":"+(h>>>0).toString(16)}

function stable(value){if(Array.isArray(value))return"["+value.map(stable).join(",")+"]";if(plain(value))return"{"+Object.keys(value).sort().filter(function(key){return value[key]!==void 0}).map(function(key){return JSON.stringify(key)+":"+stable(value[key])}).join(",")+"}";return JSON.stringify(value==null?null:value)}

/* ---- 导出 ---- */
const FNV1A_OFFSET_BASIS = 2166136261;
const FNV1A_PRIME = 16777619;

module.exports = {
  plain,
  hash,
  stable,
  fnv1a: hash,
  stableStringify: stable,
  FNV1A_OFFSET_BASIS,
  FNV1A_PRIME
};
