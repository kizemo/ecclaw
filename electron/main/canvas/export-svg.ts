import fs from 'node:fs'
import path from 'node:path'
import { resolveMediaPath, mediaDataUrl } from './media'
import { computeDrawOrder } from '../../shared/canvas-layer'
import {
  DEFAULT_PADDING,
  PALETTE,
  canvasModule,
  contentBBox,
  nodeRect,
  normalizeCrop,
  normalizeNodeIds,
  resolveCjkFamily,
  resolveExportSubset
} from './export'
import type { CanvasDocument, CanvasSvgExportOptions, CanvasSvgExportResult } from '../../shared/types'

/**
 * 画布导出 SVG（第一百三十三阶段 · 矢量导出）。
 *
 * 与 PNG 的差别：
 *   - PNG 是位图（主进程用 @napi-rs/canvas 光栅化）→ 放大会糊；
 *   - SVG 是矢量（文本 + 内嵌 data URI 图片）→ 放大不糊，且可被 Figma / AI / 印刷链路直接吃。
 *
 * 语义与 phase132 的 PNG 导出**保持一致**（同一套坐标 / 同一套配色 / 同一套「透明底 = 只导作品本身」口径）：
 *   - 透明底 → 不画节点底板 / 边框 / 分组脚手架，只留作品本身；
 *   - 留白 padding 同样夹紧 0~200；
 *   - **没有倍率**：SVG 是矢量，尺寸由 width/height + viewBox 决定，放大不糊 → 倍率语义无意义。
 *
 * 关键事实（与 PNG 导出同源，见 export.ts 注释）：
 *   - 泛型字体 `sans-serif` 画中文 = 豆腐块 → 必须**显式写族名**；
 *   - SVG 里的字体是「由阅读方渲染」→ 写族名 + sans-serif 兜底。
 */

/** XML 文本转义 */
function esc(text: string): string {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** 字体族串（显式族名 + sans-serif 兜底；不写族名 → 中文豆腐块） */
function fontFamilyAttr(family: string): string {
  if (!family || family === 'sans-serif') return "'sans-serif'"
  return `'${family}', sans-serif`
}

/**
 * 规整 SVG 导出参数（IPC 边界：外来值一律夹紧，非法值回落缺省，不猜）。
 *
 * 与 `normalizePngExportOptions` 同口径，只是**没有 scale**。
 */
export function normalizeSvgExportOptions(raw: unknown): CanvasSvgExportOptions {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const pad = Number(o.padding)
  return {
    background: o.background === 'transparent' ? 'transparent' : 'white',
    padding: Number.isFinite(pad) ? Math.min(200, Math.max(0, Math.round(pad))) : DEFAULT_PADDING,
    nodeIds: normalizeNodeIds(o.nodeIds)
  }
}

/**
 * 按像素宽度折行（与 PNG 导出同语义：中文按字断行）。
 *
 * 量宽用 @napi-rs/canvas 的 measureText（既有依赖，零新增依赖）；
 * 量不到（模块不可用）→ 退化为「只按显式换行断行」，不猜。
 */
function makeWrapper(family: string): (text: string, maxWidth: number, size: number) => string[] {
  try {
    const ctx = canvasModule().createCanvas(8, 8).getContext('2d')
    return (text, maxWidth, size) => {
      ctx.font = `${size}px "${family}"`
      const lines: string[] = []
      for (const raw of String(text ?? '').split(/\r?\n/)) {
        if (raw === '') {
          lines.push('')
          continue
        }
        let cur = ''
        for (const ch of raw) {
          const next = cur + ch
          if (cur && ctx.measureText(next).width > maxWidth) {
            lines.push(cur)
            cur = ch
          } else {
            cur = next
          }
        }
        lines.push(cur)
      }
      return lines
    }
  } catch {
    return (text) => String(text ?? '').split(/\r?\n/)
  }
}

/** 把一份文档渲染成 SVG 文本（不落盘） */
export async function renderCanvasSvg(
  doc: CanvasDocument,
  options?: CanvasSvgExportOptions
): Promise<{ text: string; width: number; height: number }> {
  if (!doc || !Array.isArray(doc.nodes)) throw new Error('画布文档不存在')
  // 选中子集（第一百三十七阶段）：bbox / 连线 / 节点都只看这些节点
  const subset = resolveExportSubset(doc, options?.nodeIds)
  const nodes = subset ? doc.nodes.filter((n) => subset.has(n.id)) : doc.nodes
  const bbox = contentBBox(doc, subset)
  if (!bbox) throw new Error('画布里没有可导出的内容')

  const padding = Math.max(0, options?.padding ?? DEFAULT_PADDING)
  // 透明底语义沿用 phase132 定稿：只导出「作品本身」（不画节点底板 / 边框 / 分组脚手架）
  const transparent = options?.background === 'transparent'
  const width = Math.max(1, Math.ceil(bbox.w + padding * 2))
  const height = Math.max(1, Math.ceil(bbox.h + padding * 2))
  const offsetX = padding - bbox.x
  const offsetY = padding - bbox.y

  const family = resolveCjkFamily()
  const familyAttr = fontFamilyAttr(family)
  const wrap = makeWrapper(family)

  const parts: string[] = []
  parts.push(
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`
  )
  // 白底 → 整张铺底色；透明底 → 不铺（SVG 天然透明）
  if (!transparent) {
    parts.push(`<rect x="0" y="0" width="${width}" height="${height}" fill="${PALETTE.white}"/>`)
  }

  // ---- 连线（先画，压在节点下面）----
  const rects = new Map<string, { x: number; y: number; w: number; h: number }>()
  for (const node of nodes) rects.set(node.id, nodeRect(doc, node))
  for (const edge of doc.edges ?? []) {
    const a = rects.get(edge.source)
    const b = rects.get(edge.target)
    if (!a || !b) continue
    parts.push(
      `<line x1="${a.x + a.w / 2 + offsetX}" y1="${a.y + a.h / 2 + offsetY}" ` +
        `x2="${b.x + b.w / 2 + offsetX}" y2="${b.y + b.h / 2 + offsetY}" ` +
        `stroke="${PALETTE.edge}" stroke-width="1"/>`
    )
  }

  // ---- 节点（按文档顺序画；父节点一定先于子节点）----
  const ordered = computeDrawOrder(nodes)
  for (const node of ordered) {
    const r = rects.get(node.id)
    if (!r || r.w <= 0 || r.h <= 0) continue
    const x = r.x + offsetX
    const y = r.y + offsetY

    if (node.type === 'group') {
      // 分组是编辑器脚手架 → 透明底导出时整块不画
      if (!transparent) {
        parts.push(
          `<rect x="${x}" y="${y}" width="${r.w}" height="${r.h}" fill="${PALETTE.groupFill}" ` +
            `stroke="${PALETTE.groupBorder}" stroke-width="1" stroke-dasharray="5 4"/>`
        )
        parts.push(
          `<text x="${x + 8}" y="${y + 4}" font-family="${familyAttr}" font-size="11" ` +
            `fill="${PALETTE.body}" dominant-baseline="hanging">${esc(node.data?.title || '分组')}</text>`
        )
      }
      continue
    }

    if (node.type === 'image') {
      const code = node.data?.mediaCode
      if (!code) throw new Error(`图片节点缺少媒体引用：${node.id}`)
      const url = mediaDataUrl(code)
      if (!url) throw new Error(`图片缺失：${code}`)
      const file = resolveMediaPath(code)
      if (!file || !fs.existsSync(file)) throw new Error(`图片缺失：${code}`)
      const mod = canvasModule()
      if (!mod.loadImage) throw new Error('图片解码不可用（缺少 @napi-rs/canvas loadImage）')
      const img = await mod.loadImage(file)
      const iw = img.width || 1
      const ih = img.height || 1
      if (!transparent) {
        parts.push(
          `<rect x="${x}" y="${y}" width="${r.w}" height="${r.h}" fill="${PALETTE.nodeFill}" ` +
            `stroke="${PALETTE.nodeBorder}" stroke-width="1"/>`
        )
      }
      // 内嵌 data URI + 嵌套 <svg viewBox> 做裁剪（viewBox = 源图裁剪区；meet = contain 适配，与 PNG 一致）
      const crop = normalizeCrop(node.data?.crop)
      const sx = crop.x * iw
      const sy = crop.y * ih
      const sw = Math.max(1, crop.w * iw)
      const sh = Math.max(1, crop.h * ih)
      parts.push(
        `<svg x="${x}" y="${y}" width="${r.w}" height="${r.h}" viewBox="${sx} ${sy} ${sw} ${sh}" ` +
          `preserveAspectRatio="xMidYMid meet">` +
          `<image href="${url}" x="0" y="0" width="${iw}" height="${ih}" preserveAspectRatio="none"/>` +
          `</svg>`
      )
      continue
    }

    // text 节点
    if (!transparent) {
      parts.push(
        `<rect x="${x}" y="${y}" width="${r.w}" height="${r.h}" fill="${PALETTE.nodeFill}" ` +
          `stroke="${PALETTE.nodeBorder}" stroke-width="1"/>`
      )
    }
    const title = node.data?.title || ''
    if (title) {
      parts.push(
        `<text x="${x + 10}" y="${y + 8}" font-family="${familyAttr}" font-size="13" font-weight="600" ` +
          `fill="${PALETTE.title}" dominant-baseline="hanging">${esc(title)}</text>`
      )
    }
    const bodyLines = wrap(node.data?.text || '', Math.max(20, r.w - 20), 12)
    let ty = y + (title ? 28 : 8)
    for (const line of bodyLines) {
      if (ty > y + r.h - 6) break
      parts.push(
        `<text x="${x + 10}" y="${ty}" font-family="${familyAttr}" font-size="12" ` +
          `fill="${PALETTE.body}" dominant-baseline="hanging">${esc(line)}</text>`
      )
      ty += 18
    }
  }

  parts.push('</svg>')
  return { text: parts.join('\n'), width, height }
}

/** 把一份文档导出成 SVG 文件（落盘） */
export async function exportCanvasSvg(
  doc: CanvasDocument,
  filePath: string,
  options?: CanvasSvgExportOptions
): Promise<CanvasSvgExportResult> {
  const target = String(filePath ?? '')
  if (!target) throw new Error('导出路径为空')
  const { text, width, height } = await renderCanvasSvg(doc, options)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, text, 'utf8')
  return { filePath: target, width, height, bytes: Buffer.byteLength(text, 'utf8') }
}
