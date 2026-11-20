/**
 * 对话消息拼装（第九十六阶段：页面内容喂 Agents）。
 *
 * 单独成文件的原因：**这个函数必须可被独立断言** —— 它决定「浏览器页面上下文」
 * 到底有没有真的进到发给内核的那条消息里（e2e 直接跑它，不用起内核、不用打桩）。
 *
 * 协议不变：消息仍是**纯文本**（内核侧 chat:send 只收一个字符串），
 * 上下文块放在前面，用户原话放在后面。
 */

/** 附加到对话的页面（对应主进程返回的 HostContentExtract 的子集） */
export interface AttachedPage {
  title: string
  url: string
  text: string
}

/**
 * 拼一条发给内核的消息。
 *
 * - 没有附加页面 → 原样返回用户输入（**不塞任何多余内容**）；
 * - 附加了页面 → `[浏览器页面上下文]` 块（标题 / URL / 正文）+ 空行 + 用户原话。
 */
export function buildChatPayload(text: string, attach: AttachedPage | null): string {
  const body = (attach?.text ?? '').trim()
  if (!attach || !body) return text
  return `[浏览器页面上下文]\n标题：${attach.title || '(无标题)'}\nURL：${attach.url}\n${body}\n\n${text}`
}

/**
 * 失败时的助手气泡文案。
 *
 * 同样单独成纯函数的原因：**失败提示必须显式**（不能静默吞掉），但「内核在不在跑」
 * 取决于运行环境 —— 真机 e2e 里内核可能正在跑真模型、回复时间不可控，
 * 所以把这条文案抽出来在 node 侧直跑断言（生产代码同款），
 * e2e 里另有一条「真发一次」的兜底观察。
 */
export function buildErrorMessage(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err)
  return `调用失败：${msg}`
}
