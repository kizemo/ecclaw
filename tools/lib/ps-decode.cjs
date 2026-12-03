/**
 * PowerShell 输出捕获/解码层（C19 · 单一真源）。
 *
 * 为什么需要（根因见 docs/relay/stage-1-inventory.md §4.2）：
 *   PS5.1 的中文输出（`throw "找不到 electron.exe：…"`）写 stderr 时按**控制台输出编码**
 *   出字节 —— 本机是 gb2312/GBK ⇒ Node 侧若用 `encoding: 'utf8'` 捕获，得到的是
 *   U+FFFD 替换字符，**原始字节不可恢复**（解码器已经把字节丢掉，只剩替换符）。
 *
 * 判据（Stage 1 R4，逐条写死，**不得**改成启发式猜测）：
 *   1. 先按 UTF-8 解；
 *   2. UTF-8 结果**不含 U+FFFD** ⇒ 直接返回
 *      （纯 ASCII 输出逐字不变；已是合法 UTF-8 的中文**不得**被二次重解）；
 *   3. 含 U+FFFD ⇒ 用 `TextDecoder('gbk')` 重解（Node 内置 ⇒ 零新增依赖）；
 *   4. GBK 结果**仍含 U+FFFD** ⇒ 返回 UTF-8 结果（两者都坏时不制造二次伤害）；
 *   5. 小 ICU 环境构造 gbk 解码器失败 ⇒ 降级为纯 UTF-8，**绝不抛异常**
 *      （解码失败绝不能盖掉真实错误）。
 *
 * 已知残余歧义（写在这里，不假装没有）：一段 GBK 字节若**恰好**也是合法 UTF-8，
 * 第 2 步不会产生 U+FFFD ⇒ 会按 UTF-8 解（可能解成别字）。这是「先 UTF-8 后 GBK」
 * 策略的固有代价；根治办法是**在源侧统一**（tools/start-sandbox-electron.ps1 显式
 * 设 [Console]::OutputEncoding = UTF8），本回退层只是兜底。
 */
'use strict'

/** U+FFFD（替换字符）—— 回退判据用 */
const REPLACEMENT = '\uFFFD'

/** GBK 解码器缓存（构造一次即可；小 ICU 下为 null ⇒ 降级纯 UTF-8） */
let gbkDecoder = null
let gbkProbed = false

/**
 * 取 GBK 解码器（小 ICU 降级：构造抛错 ⇒ 返回 null，**不抛**）。
 * 标签顺序 gbk → gb18030：后者是前者的超集，只在前者不可用时兜底。
 */
function getGbkDecoder() {
  if (!gbkProbed) {
    gbkProbed = true
    for (const label of ['gbk', 'gb18030']) {
      try {
        gbkDecoder = new TextDecoder(label, { fatal: false })
        break
      } catch {
        /* 试下一个标签 */
      }
    }
  }
  return gbkDecoder
}

/**
 * 把任意捕获形态规整成 Uint8Array。
 * @returns {Uint8Array|null} null = 拿不到字节（调用方按「已是字符串」处理）
 */
function toBytes(input) {
  if (input === null || input === undefined) return null
  if (typeof input === 'string') return null
  if (Buffer.isBuffer(input)) {
    return new Uint8Array(input.buffer, input.byteOffset, input.byteLength)
  }
  if (ArrayBuffer.isView(input)) {
    return new Uint8Array(input.buffer, input.byteOffset, input.byteLength)
  }
  if (typeof ArrayBuffer !== 'undefined' && input instanceof ArrayBuffer) {
    return new Uint8Array(input)
  }
  return null
}

/**
 * 解码一次 PowerShell 子进程输出（UTF-8 优先 + GBK 回退，判据见文件头）。
 *
 * @param {Buffer|Uint8Array|ArrayBuffer|string|null|undefined} input 捕获到的原始字节
 * @returns {string} 解码后的文本（**永不抛异常**）
 */
function decodePsOutput(input) {
  if (input === null || input === undefined) return ''
  // 已是字符串（可能被上游解码过）⇒ 原样返回，**不**二次解码
  if (typeof input === 'string') return input
  const bytes = toBytes(input)
  if (!bytes) return String(input)

  let utf8
  try {
    utf8 = new TextDecoder('utf-8', { fatal: false }).decode(bytes)
  } catch {
    return ''
  }
  // 判据 2：不含 U+FFFD ⇒ UTF-8 结果就是正解（ASCII 不变；合法 UTF-8 中文不被二次重解）
  if (!utf8.includes(REPLACEMENT)) return utf8

  // 判据 3/4：GBK 回退
  const dec = getGbkDecoder()
  if (!dec) return utf8
  let gbk
  try {
    gbk = dec.decode(bytes)
  } catch {
    return utf8
  }
  if (gbk.includes(REPLACEMENT)) return utf8
  return gbk
}

/**
 * 从一次失败的 PS 捕获里取出**可读**的 stderr（GBK 字节 ⇒ 正确中文）。
 *
 * @param {any} err 子进程抛出的错误对象（看它的 .stderr）
 * @returns {string} 解码后的 stderr 文本（无则空串）
 */
function decodePsStderr(err) {
  if (!err) return ''
  return decodePsOutput(err.stderr)
}

module.exports = { decodePsOutput, decodePsStderr }
