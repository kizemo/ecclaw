import { useMemo, useState, type JSX } from 'react'

/** 一个设置分组（骨架阶段只有标题与说明，控件用虚线占位，不接数据） */
interface SetGroup {
  title: string
  desc: string
}

/** 一个设置分类 */
interface SetSection {
  key: string
  label: string
  title: string
  desc: string
  groups: SetGroup[]
}

/** 左侧导航按「常用 / 能力 / 关于」三段分组（v2 定稿原型） */
const SECTIONS: Array<{ group: string; items: SetSection[] }> = [
  {
    group: '常用',
    items: [
      {
        key: 'general',
        label: '常规',
        title: '常规',
        desc: 'ecclaw 的基础行为。所有改动即时生效。',
        groups: [
          { title: '启动', desc: '应用启动时自动拉起内核网关。' },
          { title: '默认工作区', desc: '打开应用时默认进入的视图。' },
          { title: '更新', desc: '检查远端平台包仓库的新版本。' }
        ]
      },
      {
        key: 'appearance',
        label: '外观',
        title: '外观',
        desc: '界面配色、字号与信息密度。',
        groups: [
          { title: '主题', desc: '当前为深色主题（VS Code Dark+ 配色）。' },
          { title: '字体与字号', desc: '编辑器与消息区使用的字体。' },
          { title: '信息密度', desc: '列表与卡片的行高、间距。' }
        ]
      }
    ]
  },
  {
    group: '能力',
    items: [
      {
        key: 'providers',
        label: '模型与服务商',
        title: '模型与服务商',
        desc: '大模型 Provider、默认模型与连通性。',
        groups: [
          { title: '默认服务商', desc: '未显式指定时使用的 Provider。' },
          { title: '默认模型', desc: '新会话默认使用的模型 id。' },
          { title: '连通性测试', desc: '保存前的可用性探测策略。' }
        ]
      },
      {
        key: 'skills',
        label: '技能与平台包',
        title: '技能与平台包',
        desc: '托管技能目录、平台包仓库与灰度策略。',
        groups: [
          { title: '技能同步', desc: '平台包能力生成为托管技能的时机。' },
          { title: '平台包仓库', desc: '远程包仓库的 index.json 地址。' },
          { title: '灰度策略', desc: '按客户端分桶的发布比例。' }
        ]
      },
      {
        key: 'files',
        label: '文件库',
        title: '文件库',
        desc: '文件库目录与文档预览行为。',
        groups: [
          { title: '库目录', desc: '文件库监听的目录位置。' },
          { title: '预览行为', desc: '打开文档时是否自动渲染首页位图。' },
          { title: '文件类型', desc: '参与预览的格式范围。' }
        ]
      },
      {
        key: 'host',
        label: '宿主与护栏',
        title: '宿主与护栏',
        desc: '内嵌浏览器宿主与写操作信任规则。',
        groups: [
          { title: '写操作模式', desc: '每次询问 / 直接放行 / 全部拒绝。' },
          { title: '站点信任', desc: '按站点与路径持久化的放行规则。' },
          { title: '事件保留', desc: '宿主事件日志的保留期与导出策略。' }
        ]
      }
    ]
  },
  {
    group: '关于',
    items: [
      {
        key: 'about',
        label: '版本与诊断',
        title: '版本与诊断',
        desc: '应用版本、内核状态与诊断信息。',
        groups: [
          { title: '版本信息', desc: '应用版本与构建时间。' },
          { title: '内核状态', desc: '网关地址、端口与最近一次启动结果。' },
          { title: '诊断导出', desc: '打包导出配置与日志，便于排查。' }
        ]
      }
    ]
  }
]

const ALL_ITEMS: SetSection[] = SECTIONS.flatMap((s) => s.items)

/**
 * 设置页（第七十六阶段骨架）。
 * 左分类导航 + 搜索框 + 分组卡片；控件全部为虚线占位，不接数据。
 */
export default function Settings(): JSX.Element {
  const [activeKey, setActiveKey] = useState('general')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return SECTIONS
    return SECTIONS.map((s) => ({
      ...s,
      items: s.items.filter((i) => i.label.toLowerCase().includes(q) || i.title.toLowerCase().includes(q))
    })).filter((s) => s.items.length > 0)
  }, [query])

  const active = ALL_ITEMS.find((i) => i.key === activeKey) ?? ALL_ITEMS[0]

  return (
    <div className="settings">
      <nav className="set-nav" data-testid="set-nav">
        {filtered.map((s) => (
          <div key={s.group}>
            <div className="sec">{s.group}</div>
            {s.items.map((i) => (
              <button
                key={i.key}
                className={i.key === active.key ? 'si active' : 'si'}
                data-testid={`set-nav-${i.key}`}
                onClick={() => setActiveKey(i.key)}
              >
                {i.label}
              </button>
            ))}
          </div>
        ))}
        {filtered.length === 0 ? <p className="hint" style={{ padding: '6px 10px' }}>没有匹配的分类</p> : null}
      </nav>

      <div className="set-body">
        <h2 data-testid="set-title">{active.title}</h2>
        <p className="sub">{active.desc}</p>
        <input
          className="set-search"
          data-testid="set-search"
          placeholder="搜索设置…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {active.groups.map((g, i) => (
          <div className="set-group" key={g.title} data-testid={`set-group-${i}`}>
            <h4>{g.title}</h4>
            <p>{g.desc}</p>
            <div className="placeholder" data-testid={`set-placeholder-${i}`}>
              控件占位（骨架阶段不接数据）
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
