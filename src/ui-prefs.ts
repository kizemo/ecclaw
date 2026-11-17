/**
 * 界面偏好：字体族 / 界面字号 / 信息密度（第八十六阶段的新基础设施）。
 *
 * 三个偏好都落盘在 settings 的**顶层扁平键**（settings:set 是通用浅合并）：
 *   uiFont      字体族（system / mono / serif）
 *   uiFontSize  界面字号（12–16 px，整套字号等比缩放）
 *   uiDensity   信息密度（compact / normal / spacious）
 *
 * 应用机制：全部挂在 <html> 的 data-* 属性上，由 styles.css 的 token 块接管
 * （规则只覆盖 token，不改任何布局声明）：
 *   <html data-font="system" data-font-size="13" data-density="normal">
 *
 * 落盘键与渲染侧取值一一对应；脏值一律回落到默认值（不猜、不静默接受非法值）。
 */

/** 界面字体族 */
export type UiFont = 'system' | 'mono' | 'serif'

/** 信息密度档位 */
export type UiDensity = 'compact' | 'normal' | 'spacious'

/** settings 顶层扁平键 */
export const UI_FONT_KEY = 'uiFont'
export const UI_FONT_SIZE_KEY = 'uiFontSize'
export const UI_DENSITY_KEY = 'uiDensity'

/** 可选字体族 */
export const UI_FONTS: Array<{ value: UiFont; label: string }> = [
  { value: 'system', label: '系统默认（无衬线）' },
  { value: 'mono', label: '等宽' },
  { value: 'serif', label: '衬线' }
]

/** 可选界面字号（px；根字号 = 该值 → 全部 rem 字号等比缩放） */
export const UI_FONT_SIZES: number[] = [12, 13, 14, 15, 16]

/** 可选密度档位 */
export const UI_DENSITIES: Array<{ value: UiDensity; label: string }> = [
  { value: 'compact', label: '紧凑' },
  { value: 'normal', label: '常规' },
  { value: 'spacious', label: '宽松' }
]

/** 缺省值（与 styles.css 的 token 缺省一致） */
export const DEFAULT_UI_FONT: UiFont = 'system'
export const DEFAULT_UI_FONT_SIZE = 13
export const DEFAULT_UI_DENSITY: UiDensity = 'normal'

/** 三个偏好的当前值 */
export interface UiPrefs {
  font: UiFont
  fontSize: number
  density: UiDensity
}

/** 缺省偏好 */
export function defaultUiPrefs(): UiPrefs {
  return { font: DEFAULT_UI_FONT, fontSize: DEFAULT_UI_FONT_SIZE, density: DEFAULT_UI_DENSITY }
}

/** 字体族脏值 → 合法值（非法一律当系统默认） */
export function sanitizeFont(value: unknown): UiFont {
  return value === 'mono' || value === 'serif' ? value : DEFAULT_UI_FONT
}

/** 字号脏值 → 合法值（不在档位内一律当默认） */
export function sanitizeFontSize(value: unknown): number {
  const n = Number(value)
  return UI_FONT_SIZES.includes(n) ? n : DEFAULT_UI_FONT_SIZE
}

/** 密度脏值 → 合法值（非法一律当常规） */
export function sanitizeDensity(value: unknown): UiDensity {
  return value === 'compact' || value === 'spacious' ? value : DEFAULT_UI_DENSITY
}

/** 把三个偏好写到 <html> 的 data-* 属性上（CSS token 块据此切换） */
export function applyUiPrefs(prefs: UiPrefs): void {
  const el = document.documentElement
  el.dataset.font = prefs.font
  el.dataset.fontSize = String(prefs.fontSize)
  el.dataset.density = prefs.density
}

/**
 * 首帧从 URL 查询读偏好。
 * 主进程把当前设置挂在 URL 上（?theme=…&font=…&fs=…&density=…），避免首帧闪一下默认样式。
 */
export function readBootPrefs(search: string): UiPrefs {
  let q: URLSearchParams
  try {
    q = new URLSearchParams(search)
  } catch {
    return defaultUiPrefs()
  }
  return {
    font: sanitizeFont(q.get('font')),
    fontSize: sanitizeFontSize(q.get('fs')),
    density: sanitizeDensity(q.get('density'))
  }
}
