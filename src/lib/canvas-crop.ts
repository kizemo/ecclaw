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

/**
 * 选区是否仍是「整图」预设（±0.5px）。
 *
 * 整图选区谈不上整体移动（夹进节点框后位移为 0），而它铺满裁剪遮罩又会把
 * 「空白处按下 → 重新框选」的落点全截走 → 未裁剪过的图将永远画不出新框
 * （第一百二十八阶段回归，第一百二十三轮套件复现）。裁剪组件按本判据把
 * 整图选区上的按下让位给重新框选。
 */
export function isFullSel(
  sel: PixelRect | null,
  boxW: number,
  boxH: number,
  natW: number,
  natH: number,
  eps = 0.5
): boolean {
  if (!sel || boxW <= 0 || boxH <= 0 || natW <= 0 || natH <= 0) return false
  const full = cropToPx(FULL_CROP, boxW, boxH, natW, natH)
  return (
    Math.abs(sel.left - full.left) <= eps &&
    Math.abs(sel.top - full.top) <= eps &&
    Math.abs(sel.width - full.width) <= eps &&
    Math.abs(sel.height - full.height) <= eps
  )
}

/* ------------------------------------------------------------------------- *
 * 裁剪选区手柄（第一百二十八阶段）
 *
 * 以前只能「重新框选」；现在既有选区可以**自由拉伸 / 整体移动**。
 * 这两个函数是纯计算（不改状态）→ 可秒级自测。
 * ------------------------------------------------------------------------- */

/** 像素矩形（节点框坐标系） */
export interface PixelRect {
  left: number
  top: number
  width: number
  height: number
}

/** 八个手柄：四角 + 四边 */
export type CropHandle = 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'e' | 'w'

/** 手柄顺序（渲染与测试都用这个顺序） */
export const CROP_HANDLES: CropHandle[] = ['nw', 'ne', 'sw', 'se', 'n', 's', 'e', 'w']

/** 选区最小边长（px）—— 拖过头时兜底 */
export const MIN_CROP_SEL = 8

/** 夹到 [min, max] */
function clampNum(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min
  return v < min ? min : v > max ? max : v
}

/**
 * 夹进节点框内（不越界）。
 *
 * 关键：**对边不动**。手柄被拖出框时，只有手柄那一侧贴边，
 * 另一侧（锚点角）必须留在原处 —— 早先的实现把宽度原样保留，
 * 左手柄往左拖过头时选区会朝右生长（右边界漂移），手感是错的。
 */
function clampRect(r: PixelRect, boxW: number, boxH: number): PixelRect {
  const right = r.left + r.width
  const bottom = r.top + r.height
  const left = clampNum(r.left, 0, Math.max(0, boxW))
  const top = clampNum(r.top, 0, Math.max(0, boxH))
  const clampedRight = clampNum(right, left, Math.max(left, boxW))
  const clampedBottom = clampNum(bottom, top, Math.max(top, boxH))
  return {
    left,
    top,
    width: clampedRight - left,
    height: clampedBottom - top
  }
}

/**
 * 按手柄拉伸选区。
 *
 * - `dx` / `dy` = 相对**按下那一刻**的位移（节点框 px）
 * - 反向拖过头 → 选区翻转（边跟着走，不跳变）
 * - 越界 / 太小 → 夹紧（夹在节点框内，且不小于 MIN_CROP_SEL）
 */
export function resizeCropSel(
  sel: PixelRect,
  handle: CropHandle,
  dx: number,
  dy: number,
  boxW: number,
  boxH: number
): PixelRect {
  let { left, top, width, height } = sel
  if (handle.indexOf('w') >= 0) {
    left += dx
    width -= dx
  }
  if (handle.indexOf('e') >= 0) width += dx
  if (handle.indexOf('n') >= 0) {
    top += dy
    height -= dy
  }
  if (handle.indexOf('s') >= 0) height += dy

  // 反向拖过 → 翻转
  if (width < 0) {
    left += width
    width = -width
  }
  if (height < 0) {
    top += height
    height = -height
  }
  if (width < MIN_CROP_SEL) width = MIN_CROP_SEL
  if (height < MIN_CROP_SEL) height = MIN_CROP_SEL

  return clampRect({ left, top, width, height }, boxW, boxH)
}

/** 整体移动选区（不越出节点框） */
export function moveCropSel(
  sel: PixelRect,
  dx: number,
  dy: number,
  boxW: number,
  boxH: number
): PixelRect {
  const width = Math.min(sel.width, Math.max(0, boxW))
  const height = Math.min(sel.height, Math.max(0, boxH))
  return {
    left: clampNum(sel.left + dx, 0, Math.max(0, boxW - width)),
    top: clampNum(sel.top + dy, 0, Math.max(0, boxH - height)),
    width,
    height
  }
}
