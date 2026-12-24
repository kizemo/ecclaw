import type { JSX, SVGProps } from 'react'

/** 图标统一尺寸 20×20、描边 1.6（与 v2 定稿原型一致） */
export type IconProps = SVGProps<SVGSVGElement>

function base(props: IconProps): IconProps {
  return {
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    ...props
  }
}

/** 对话 */
export function IconChat(props: IconProps): JSX.Element {
  return (
    <svg {...base(props)}>
      <path d="M21 12a8 8 0 0 1-8 8H7l-4 3v-7a8 8 0 0 1 8-8h2a8 8 0 0 1 8 4z" />
    </svg>
  )
}

/** 桌面 / 工作台（第九十五阶段） */
export function IconDesktop(props: IconProps): JSX.Element {
  return (
    <svg {...base(props)}>
      <rect x="2.5" y="4" width="19" height="13" rx="1.6" />
      <path d="M9 20.5h6M12 17v3.5" />
    </svg>
  )
}

/** 首页（工作台主页磁贴页） */
export function IconHome(props: IconProps): JSX.Element {
  return (
    <svg {...base(props)}>
      <path d="M3.5 11 12 4l8.5 7" />
      <path d="M6 10v9.5h12V10" />
    </svg>
  )
}

/** 后退 */
export function IconArrowLeft(props: IconProps): JSX.Element {
  return (
    <svg {...base(props)}>
      <path d="M14.5 5 8 12l6.5 7" />
    </svg>
  )
}

/** 前进 */
export function IconArrowRight(props: IconProps): JSX.Element {
  return (
    <svg {...base(props)}>
      <path d="M9.5 5 16 12l-6.5 7" />
    </svg>
  )
}

/** 刷新 */
export function IconReload(props: IconProps): JSX.Element {
  return (
    <svg {...base(props)}>
      <path d="M20 12a8 8 0 1 1-2.6-5.9" />
      <path d="M20 4v5h-5" />
    </svg>
  )
}

/** 自定义及控制（竖排三点） */
export function IconMore(props: IconProps): JSX.Element {
  return (
    <svg {...base(props)}>
      <path d="M12 5.5v.01M12 12v.01M12 18.5v.01" />
    </svg>
  )
}

/** 新建 */
export function IconPlus(props: IconProps): JSX.Element {
  return (
    <svg {...base(props)}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

/** 关闭 */
export function IconClose(props: IconProps): JSX.Element {
  return (
    <svg {...base(props)}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

/** 固定标签页（第一百二十阶段 · 对齐达笔 setPinned） */
export function IconPin(props: IconProps): JSX.Element {
  return (
    <svg {...base(props)}>
      <path d="M9 3h6l-1 6 4 4H6l4-4-1-6z" />
      <path d="M12 13v8" />
    </svg>
  )
}

/** 静音标签页（第一百二十阶段 · 对齐达笔 setMuted） */
export function IconMute(props: IconProps): JSX.Element {
  return (
    <svg {...base(props)}>
      <path d="M11 5 6 9H2v6h4l5 4V5z" />
      <path d="M22 9l-6 6M16 9l6 6" />
    </svg>
  )
}

/** 画布（第八十八阶段） */
export function IconCanvas(props: IconProps): JSX.Element {
  return (
    <svg {...base(props)}>
      <rect x="3" y="4" width="8" height="7" rx="1.2" />
      <rect x="13" y="4" width="8" height="11" rx="1.2" />
      <rect x="3" y="13" width="8" height="7" rx="1.2" />
      <path d="M16.5 18.5h.01" />
    </svg>
  )
}

/** 大模型 */
export function IconModels(props: IconProps): JSX.Element {
  return (
    <svg {...base(props)}>
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
      <circle cx="12" cy="12" r="4" />
    </svg>
  )
}

/** 技能 */
export function IconSkills(props: IconProps): JSX.Element {
  return (
    <svg {...base(props)}>
      <path d="M4 5h7v14H4zM13 5h7v14h-7z" />
      <path d="M6 9h3M15 9h3" />
    </svg>
  )
}

/** 平台包 */
export function IconPackages(props: IconProps): JSX.Element {
  return (
    <svg {...base(props)}>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
      <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
    </svg>
  )
}

/** 自动化脚本（C64 · 终端里跑脚本） */
export function IconAutomation(props: IconProps): JSX.Element {
  return (
    <svg {...base(props)}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M7 10l2.5 2L7 14" />
      <path d="M12.5 15h4" />
    </svg>
  )
}

/** 文件库 */
export function IconFiles(props: IconProps): JSX.Element {
  return (
    <svg {...base(props)}>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
    </svg>
  )
}

/** 宿主事件 */
export function IconHost(props: IconProps): JSX.Element {
  return (
    <svg {...base(props)}>
      <path d="M3 12h4l2-7 4 14 2-7h6" />
    </svg>
  )
}

/** 设置 */
export function IconSettings(props: IconProps): JSX.Element {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z" />
    </svg>
  )
}

/** 帮助（C46 · 第一百八十九阶段） */
export function IconHelp(props: IconProps): JSX.Element {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .9-1 1.6v.3" />
      <path d="M12 17h.01" />
    </svg>
  )
}

/** 顶行工具：折叠 / 展开侧栏 */
export function IconSplit(props: IconProps): JSX.Element {
  return (
    <svg {...base({ strokeWidth: 1.7, ...props })}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M12 4v16" />
    </svg>
  )
}

/** 顶行工具：刷新 */
export function IconRefresh(props: IconProps): JSX.Element {
  return (
    <svg {...base({ strokeWidth: 1.7, ...props })}>
      <path d="M20 11a8 8 0 1 0-2.3 6.3" />
      <path d="M20 5v6h-6" />
    </svg>
  )
}

/** 活动栏：电商工具箱（E6a 数据采集面板入口） */
export function IconEcommerce(props: IconProps): JSX.Element {
  return (
    <svg {...base(props)}>
      <path d="M4.5 8h15l-1.3 10.1a1.6 1.6 0 0 1-1.6 1.4H7.4a1.6 1.6 0 0 1-1.6-1.4L4.5 8z" />
      <path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8" />
    </svg>
  )
}
