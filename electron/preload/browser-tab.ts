/// <reference lib="dom" />
import { contextBridge, ipcRenderer } from 'electron'

/**
 * 标签页专用 preload。
 *
 * - 第一百五十三阶段 · C8：只暴露证书警告页需要的两个无参动作（fire-and-forget）。
 *   信任边界在主进程：IPC 处理器先用 isCertWarningWebContents(sender) 校验来源。
 * - 第一百八十二阶段 · C38 环 2：图片助手只做「按需采集 + 上报」——
 *   不判业务、不下载、不改 DOM；命中白名单与图片域校验一律在主进程。
 *   采集锚点对齐达笔 3.0.28：data-itemid / data-nid / data-goods-id /
 *   data-item-id / data-product-id + mainCard / listCard / img-wrapper 族。
 */
contextBridge.exposeInMainWorld('__certWarning', {
  proceed: (): void => ipcRenderer.send('browser-cert:proceed'),
  goBack: (): void => ipcRenderer.send('browser-cert:goBack')
})

interface CollectedCard {
  identity: string
  imageUrl: string
}

/** 卡片身份键：达笔 identity 同款顺序（id → data-* → 链接 href） */
function cardIdentity(card: Element): string {
  const attr = (name: string): string => card.getAttribute(name) ?? ''
  const link = card.matches('a[href]') ? card : card.querySelector('a[href]')
  return (
    card.id ||
    attr('data-item-id') ||
    attr('data-itemid') ||
    attr('data-nid') ||
    attr('data-goods-id') ||
    attr('data-product-id') ||
    (link ? link.getAttribute('href') ?? '' : '')
  )
}

/** 图片地址：currentSrc 优先，其次 src，再次 srcset 第一项 */
function imageSource(img: HTMLImageElement): string {
  const raw = img.currentSrc || img.getAttribute('src') || ''
  if (raw) return raw
  const srcset = img.getAttribute('srcset') || ''
  const first = srcset.split(',')[0]?.trim().split(/\s+/)[0] ?? ''
  return first
}

function isVisible(el: Element): boolean {
  const style = window.getComputedStyle(el)
  if (style.visibility === 'hidden' || style.display === 'none' || style.opacity === '0') return false
  const rect = el.getBoundingClientRect()
  return rect.width > 0 && rect.height > 0
}

/**
 * 采集当前文档里可见商品卡的图片。
 * 只返回身份键 + 绝对 URL；data: / blob: 一律跳过（主进程只吃 http/https）。
 */
function collectVisibleCards(): CollectedCard[] {
  const out: CollectedCard[] = []
  const seen = new Set<string>()
  const images = Array.from(document.querySelectorAll('img'))
  for (const img of images) {
    if (!(img instanceof HTMLImageElement)) continue
    if (img.closest('[class*="videoIcon--"], [class*="videoSoundIcon--"]')) continue
    if (img.closest('[style*="visibility: hidden" i], [style*="visibility:hidden" i]')) continue
    if (!isVisible(img)) continue
    const card = img.closest(
      '[data-itemid], [data-nid], [data-goods-id], [data-item-id], [data-product-id], [class*="mainCard"], [class*="listCard"]'
    )
    if (!card) continue
    const raw = imageSource(img)
    if (!raw) continue
    let absolute = ''
    try {
      absolute = new URL(raw, document.location.href).href
    } catch {
      continue
    }
    if (!/^https?:/i.test(absolute)) continue
    if (seen.has(absolute)) continue
    seen.add(absolute)
    out.push({ identity: cardIdentity(card), imageUrl: absolute })
    if (out.length >= 30) break
  }
  return out
}

/**
 * 第一百八十三阶段 · C38 环 3：电商处罚 / 访问风险只做「采集页面文本 + 上报」。
 * 判定（域族 / 三轴 / fail-closed）一律在主进程 `browser-commerce-penalty.ts`；
 * 这里不判业务、不弹任何 UI、不改 DOM。
 */
ipcRenderer.on('commerce-penalty:scan', (_event, payload: unknown) => {
  const requestId =
    payload && typeof payload === 'object' && typeof (payload as { requestId?: unknown }).requestId === 'string'
      ? (payload as { requestId: string }).requestId
      : ''
  if (!requestId) return
  let text = ''
  try {
    text = document.body ? String(document.body.innerText || '').slice(0, 8000) : ''
  } catch {
    text = ''
  }
  ipcRenderer.send('commerce-penalty:evidence', { requestId, url: document.location.href, text })
})

ipcRenderer.on('image-assistant:collect', (_event, payload: unknown) => {
  const requestId =
    payload && typeof payload === 'object' && typeof (payload as { requestId?: unknown }).requestId === 'string'
      ? (payload as { requestId: string }).requestId
      : ''
  if (!requestId) return
  let cards: CollectedCard[] = []
  try {
    cards = collectVisibleCards()
  } catch {
    cards = []
  }
  ipcRenderer.send('image-assistant:visible-cards', { requestId, cards })
})