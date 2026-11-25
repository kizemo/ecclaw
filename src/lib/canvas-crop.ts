/**
 * 画布图片裁剪（第一百二十三阶段）· 纯函数。
 *
 * 裁剪框是**相对源图的归一化比例**（0..1，左上角为原点），不是像素 ——
 * 这样节点被缩放、导出成不同尺寸的 PNG 时同一份裁剪都成立。
 *
 * 语义只有一处真源：**裁剪区域 contain 进节点框**。
 * 渲染侧（nodes.tsx）与导出（export.ts）用同一套映射 → 屏幕看到什么，导出就是什么。
 */

/** 归一化裁剪框（相对源图比例） */
export interface CropBox {
  /** 左边界（占源图宽度比例） */
  x: number
  /** 上边界（占源图高度比例） */
  y: number
  /** 宽度（占源图宽度比例） */
  w: number
  /** 高度（占源图高度比例） */
  h: number
}

/** 整图（不裁剪） */
export const FULL_CROP: CropBox = { x: 0, y: 0, w: 1, h: 1 }

/** 节点框里怎么摆这张图（px） */
export interface CropFit {
  /** 渲染出来的整图宽 */
  width: number
  /** 渲染出来的整图高 */
  height: number
  /** 整图左上角在节点框里的位置 */
  left: number
  top: number
  /** 源图 → 渲染 px 的缩放比 */
  scale: number
}

/** 夹到 0..1 */
function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0
  return v < 0 ? 0 : v > 1 ? 1 : v
}

/** 规整裁剪框：夹紧、保证 w/h > 0、不得越界 */
export function normalizeCrop(crop: CropBox | null | undefined): CropBox {
  if (!crop) return { ...FULL_CROP }
  const x = clamp01(crop.x)
  const y = clamp01(crop.y)
  const w = Math.min(clamp01(crop.w), 1 - x)
  const h = Math.min(clamp01(crop.h), 1 - y)
  return { x, y, w: Math.max(w, 0.0001), h: Math.max(h, 0.0001) }
}

/**
 * 裁剪区域在节点框里的摆放（contain 语义）。
 *
 * 裁剪框整块 contain 进节点框；整图按同一比例渲染并偏移，让裁剪区域落在框中央。
 */
export function fitCrop(
  boxW: number,
  boxH: number,
  natW: number,
  natH: number,
  crop: CropBox | null | undefined
): CropFit {
  const c = normalizeCrop(crop)
  const nw = natW > 0 ? natW : 1
  const nh = natH > 0 ? natH : 1
  const cropW = Math.max(c.w * nw, 0.0001)
  const cropH = Math.max(c.h * nh, 0.0001)
  const scale = boxW > 0 && boxH > 0 ? Math.min(boxW / cropW, boxH / cropH) : 0
  return {
    width: nw * scale,
    height: nh * scale,
    left: (boxW - cropW * scale) / 2 - c.x * nw * scale,
    top: (boxH - cropH * scale) / 2 - c.y * nh * scale,
    scale
  }
}

/** 整图 contain 进节点框（裁剪态用：用户要先看全图再框选） */
export function fitWhole(boxW: number, boxH: number, natW: number, natH: number): CropFit {
  return fitCrop(boxW, boxH, natW, natH, FULL_CROP)
}

/** 节点框里的像素矩形 → 归一化裁剪框（按整图 contain 映射） */
export function pxToCrop(
  rect: { left: number; top: number; width: number; height: number },
  boxW: number,
  boxH: number,
  natW: number,
  natH: number
): CropBox {
  const fit = fitWhole(boxW, boxH, natW, natH)
  const nw = natW > 0 ? natW : 1
  const nh = natH > 0 ? natH : 1
  const sx = fit.scale > 0 ? fit.scale : 1
  const x = clamp01((rect.left - fit.left) / (sx * nw))
  const y = clamp01((rect.top - fit.top) / (sx * nh))
  const w = clamp01(rect.width / (sx * nw))
  const h = clamp01(rect.height / (sx * nh))
  return normalizeCrop({ x, y, w: Math.min(w, 1 - x), h: Math.min(h, 1 - y) })
}

/** 归一化裁剪框 → 节点框里的像素矩形（按整图 contain 映射；裁剪态画选区用） */
export function cropToPx(
  crop: CropBox,
  boxW: number,
  boxH: number,
  natW: number,
  natH: number
): { left: number; top: number; width: number; height: number } {
  const fit = fitWhole(boxW, boxH, natW, natH)
  const nw = natW > 0 ? natW : 1
  const nh = natH > 0 ? natH : 1
  const sx = fit.scale > 0 ? fit.scale : 1
  return {
    left: fit.left + crop.x * nw * sx,
    top: fit.top + crop.y * nh * sx,
    width: crop.w * nw * sx,
    height: crop.h * nh * sx
  }
}
