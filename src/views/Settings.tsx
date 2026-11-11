import { useEffect, useMemo, useState, type JSX } from 'react'
import { api, type AllowRule, type GatewayStatus, type ModelProvider, type WriteGuardMode } from '../api'

/** 界面主题（深色 / 浅色）—— 与 settings 文件里的 uiTheme 对应 */
export type UiTheme = 'dark' | 'light'

/** 一个设置分组 */
interface SetGroup {
  /** 稳定 key：控件按 key 挂载（真控件） */
  key: string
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

/** 搜索命中的一个分组（分类 › 分组） */
interface SetHit {
  /** 所属分类 key */
  sectionKey: string
  /** 所属分类名（显示用） */
  sectionLabel: string
  /** 分组 key */
  groupKey: string
  /** 分组标题（显示用） */
  groupTitle: string
  /** 分组描述（只有描述命中时作为「为什么命中」显示） */
  groupDesc: string
  /** 分组在该分类内的序号（跳转定位用） */
  groupIndex: number
  /** 排序权重：0 = 标题前缀命中，1 = 标题包含，2 = 仅描述命中 */
  rank: number
  /** 标题是否命中（决定命中项要不要补描述摘要） */
  titleHit: boolean
}

/** 把命中的关键词包成 <mark>（大小写不敏感，只高亮第一处） */
function highlightHit(text: string, query: string): JSX.Element | string {
  if (!query) return text
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx < 0) return text
  return (
    <>
      {text.slice(0, idx)}
      <mark className="set-hl">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  )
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
          { key: 'startup', title: '启动', desc: '应用启动时自动拉起内核网关。' },
          { key: 'defaultView', title: '默认工作区', desc: '打开应用时默认进入的视图。' },
          { key: 'update', title: '更新', desc: '检查远端平台包仓库的新版本。' }
        ]
      },
      {
        key: 'appearance',
        label: '外观',
        title: '外观',
        desc: '界面配色、字号与信息密度。',
        groups: [
          { key: 'theme', title: '主题', desc: '界面配色方案（深色 / 浅色），立即生效并记住。' },
          { key: 'font', title: '字体与字号', desc: '编辑器与消息区使用的字体。' },
          { key: 'density', title: '信息密度', desc: '列表与卡片的行高、间距。' }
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
          { key: 'defaultProvider', title: '默认服务商', desc: '未显式指定时使用的 Provider。' },
          { key: 'defaultModel', title: '默认模型', desc: '新会话默认使用的模型 id。' },
          { key: 'connectivity', title: '连通性测试', desc: '保存前的可用性探测策略。' }
        ]
      },
      {
        key: 'skills',
        label: '技能与平台包',
        title: '技能与平台包',
        desc: '托管技能目录、平台包仓库与灰度策略。',
        groups: [
          { key: 'skillSync', title: '技能同步', desc: '把平台包能力生成到托管技能目录（手动触发）。' },
          { key: 'packageRepo', title: '平台包仓库', desc: '远程包仓库的 index.json 地址。' },
          { key: 'rollout', title: '灰度策略', desc: '按客户端分桶的发布比例。' }
        ]
      },
      {
        key: 'files',
        label: '文件库',
        title: '文件库',
        desc: '文件库目录与文档预览行为。',
        groups: [
          { key: 'libraryDir', title: '库目录', desc: '文件库监听的目录位置。' },
          { key: 'previewBehavior', title: '预览行为', desc: '打开文档时是否自动渲染首页位图。' },
          { key: 'fileTypes', title: '文件类型', desc: '参与预览的格式范围。' }
        ]
      },
      {
        key: 'host',
        label: '宿主与护栏',
        title: '宿主与护栏',
        desc: '内嵌浏览器宿主与写操作信任规则。',
        groups: [
          { key: 'writeMode', title: '写操作模式', desc: '每次询问 / 直接放行 / 全部拒绝。' },
          { key: 'siteTrust', title: '站点信任', desc: '按站点与路径持久化的放行规则。' },
          { key: 'eventRetention', title: '事件保留', desc: '宿主事件日志的保留期与导出策略。' }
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
          { key: 'version', title: '版本信息', desc: '应用版本与构建时间。' },
          { key: 'kernel', title: '内核状态', desc: '网关地址、端口与最近一次启动结果。' },
          { key: 'diagnostics', title: '诊断导出', desc: '打包导出配置与日志，便于排查。' }
        ]
      }
    ]
  }
]

const ALL_ITEMS: SetSection[] = SECTIONS.flatMap((s) => s.items)

/** 写操作三档策略的界面文案 */
const GUARD_MODE_TEXT: Record<WriteGuardMode, string> = {
  ask: '每次询问（默认）',
  allow: '直接放行',
  deny: '全部拒绝'
}

/** 设置页外部要用的东西：主题与默认工作区由外壳持有（App.tsx），这里只负责改它们 */
interface SettingsProps {
  theme: UiTheme
  onThemeChange: (next: UiTheme) => void
  defaultView: string
  onDefaultViewChange: (next: string) => void
  /** 可选的业务视图（活动栏那几项） */
  viewOptions: Array<{ key: string; label: string }>
  appVersion: string
}

/**
 * 设置页（第七十六阶段骨架 → 第七十七阶段接真数据）。
 * 左分类导航 + 搜索框 + 分组卡片；有真实后端支撑的分组接真控件，
 * 没有后端支撑的分组保留占位（明确写「尚未接入」，不做假开关）。
 */
export default function Settings(props: SettingsProps): JSX.Element {
  const { theme, onThemeChange, defaultView, onDefaultViewChange, viewOptions, appVersion } = props
  const [activeKey, setActiveKey] = useState('general')
  const [query, setQuery] = useState('')
  /** 模型与服务商 */
  const [providers, setProviders] = useState<ModelProvider[]>([])
  /** 宿主与护栏 */
  const [guardMode, setGuardMode] = useState<WriteGuardMode>('ask')
  const [rules, setRules] = useState<AllowRule[]>([])
  /** 技能与平台包 */
  const [repoUrl, setRepoUrl] = useState('')
  const [repoMsg, setRepoMsg] = useState('')
  const [repoBusy, setRepoBusy] = useState(false)
  /** 已安装平台包数量（技能同步分组的状态行） */
  const [pkgCount, setPkgCount] = useState<number | null>(null)
  const [syncBusy, setSyncBusy] = useState(false)
  const [syncMsg, setSyncMsg] = useState('')
  /** 版本与诊断 */
  const [gateway, setGateway] = useState<GatewayStatus | null>(null)
  const [modelMsg, setModelMsg] = useState('')

  /** 搜索：命中的分组（分类名/分类标题搜不到时，靠分组标题与描述兜住） */
  const hitGroups = useMemo<SetHit[]>(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    const out: SetHit[] = []
    for (const s of SECTIONS) {
      for (const i of s.items) {
        i.groups.forEach((g, gi) => {
          const title = g.title.toLowerCase()
          const titleHit = title.includes(q)
          const descHit = g.desc.toLowerCase().includes(q)
          if (!titleHit && !descHit) return
          out.push({
            sectionKey: i.key,
            sectionLabel: i.label,
            groupKey: g.key,
            groupTitle: g.title,
            groupDesc: g.desc,
            groupIndex: gi,
            rank: title.startsWith(q) ? 0 : titleHit ? 1 : 2,
            titleHit
          })
        })
      }
    }
    // 标题前缀 > 标题包含 > 仅描述命中；同档保持定义顺序（sort 稳定 + 显式序号兜底）
    return out
      .map((h, idx) => ({ h, idx }))
      .sort((a, b) => a.h.rank - b.h.rank || a.idx - b.idx)
      .map((x) => x.h)
  }, [query])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return SECTIONS
    const hitSections = new Set(hitGroups.map((h) => h.sectionKey))
    return SECTIONS.map((s) => ({
      ...s,
      items: s.items.filter(
        (i) =>
          i.label.toLowerCase().includes(q) ||
          i.title.toLowerCase().includes(q) ||
          i.desc.toLowerCase().includes(q) ||
          hitSections.has(i.key)
      )
    })).filter((s) => s.items.length > 0)
  }, [query, hitGroups])

  /** 当前分类：被搜索过滤掉时落到第一个命中分类（派生，不改 state） */
  const active = useMemo(() => {
    const kept = filtered.some((s) => s.items.some((i) => i.key === activeKey))
    if (kept) return ALL_ITEMS.find((i) => i.key === activeKey) ?? ALL_ITEMS[0]
    return filtered[0]?.items[0] ?? ALL_ITEMS[0]
  }, [filtered, activeKey])

  /** 当前分类里命中的分组（卡片高亮） */
  const hitGroupKeys = useMemo(
    () => new Set(hitGroups.filter((h) => h.sectionKey === active.key).map((h) => h.groupKey)),
    [hitGroups, active.key]
  )

  /** 点命中项 → 跳到该分类并闪一下该分组 */
  const [jumpTo, setJumpTo] = useState<SetHit | null>(null)
  useEffect(() => {
    if (!jumpTo || jumpTo.sectionKey !== active.key) return
    const el = document.querySelector(`[data-testid="set-group-${jumpTo.groupIndex}"]`)
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    el?.classList.add('hit-flash')
    const timer = setTimeout(() => {
      el?.classList.remove('hit-flash')
      setJumpTo(null)
    }, 1200)
    return () => clearTimeout(timer)
  }, [jumpTo, active.key])

  // 真实数据：模型服务商 / 护栏策略与站点信任 / 网关状态 / 已存的仓库地址
  useEffect(() => {
    void api.providers.list().then(setProviders)
    void api.host.writeGuardMode().then(setGuardMode)
    void api.host.guardAllowlist().then(setRules)
    void api.gateway.status().then(setGateway)
    void api.settings.get().then((settings) => {
      const saved = settings.packageRepo as { baseUrl?: string } | undefined
      if (saved?.baseUrl) setRepoUrl(saved.baseUrl)
    })
    void api.packages
      .list()
      .then((list) => setPkgCount(list.length))
      .catch(() => setPkgCount(null))
  }, [])

  /** 当前默认模型（内核只有一个全局默认：agents.defaults.model.primary） */
  const defaultModel = useMemo(() => {
    const p = providers.find((x) => x.defaultModel)
    return p ? { providerId: p.id, modelId: p.defaultModel as string, label: `${p.label} · ${p.defaultModel}` } : null
  }, [providers])

  /** 可选的「服务商 / 模型」组合（下拉用序号做 value，避免模型 id 含 / 时解析歧义） */
  const modelChoices = useMemo(
    () =>
      providers.flatMap((p) =>
        p.models.map((m) => ({ providerId: p.id, modelId: m, label: `${p.label} · ${m}` }))
      ),
    [providers]
  )

  const pickModel = async (index: string): Promise<void> => {
    const choice = modelChoices[Number(index)]
    if (!choice) return
    setModelMsg('')
    try {
      setProviders(await api.providers.setDefaultModel(choice.providerId, choice.modelId))
      setModelMsg(`内核默认模型已设为 ${choice.providerId}/${choice.modelId}`)
    } catch (err) {
      setModelMsg(`设置默认失败：${(err as Error).message}`)
    }
  }

  const pickGuardMode = async (mode: WriteGuardMode): Promise<void> => {
    setGuardMode(await api.host.setWriteGuardMode(mode))
  }

  /** 手动全量同步：每个已安装平台包 → 托管技能目录（与「平台包」视图同一后端） */
  const syncSkills = async (): Promise<void> => {
    setSyncBusy(true)
    setSyncMsg('')
    try {
      const results = await api.packages.syncSkills()
      const ok = results.filter((r) => r.skillPath).length
      const failed = results.filter((r) => r.error)
      setSyncMsg(
        failed.length
          ? `已生成 ${ok} 个托管技能；失败 ${failed.length} 个：${failed
              .map((r) => `${r.packageId}（${r.error}）`)
              .join('、')}`
          : `已生成 ${ok} 个托管技能（可在「技能」视图查看）`
      )
    } catch (err) {
      setSyncMsg(`同步失败：${(err as Error).message}`)
    } finally {
      setSyncBusy(false)
    }
  }

  const saveRepo = async (): Promise<void> => {
    setRepoBusy(true)
    setRepoMsg('')
    try {
      await api.settings.set({ packageRepo: { baseUrl: repoUrl.trim() } })
      setRepoMsg('已保存平台包仓库地址')
    } catch (err) {
      setRepoMsg(`保存失败：${(err as Error).message}`)
    } finally {
      setRepoBusy(false)
    }
  }

  const testRepo = async (): Promise<void> => {
    setRepoBusy(true)
    setRepoMsg('')
    try {
      const index = await api.packages.repoIndex(repoUrl.trim())
      setRepoMsg(`连通正常，远端清单 ${index.packages.length} 个包`)
    } catch (err) {
      setRepoMsg(`拉取清单失败：${(err as Error).message}`)
    } finally {
      setRepoBusy(false)
    }
  }

  /** 有真实后端支撑的分组 → 真控件；其余 → 占位（明确写「尚未接入」） */
  const renderControl = (g: SetGroup): JSX.Element | null => {
    switch (g.key) {
      case 'defaultView':
        return (
          <div className="set-row" data-testid="set-ctl-defaultView">
            <label htmlFor="set-default-view">默认视图</label>
            <select
              id="set-default-view"
              value={defaultView}
              onChange={(e) => onDefaultViewChange(e.target.value)}
            >
              {viewOptions.map((v) => (
                <option key={v.key} value={v.key}>
                  {v.label}
                </option>
              ))}
            </select>
            <span className="set-msg">下次打开应用时直接进入该视图</span>
          </div>
        )
      case 'theme':
        return (
          <div className="set-row" data-testid="set-ctl-theme">
            <label htmlFor="set-theme">配色</label>
            <select id="set-theme" value={theme} onChange={(e) => onThemeChange(e.target.value === 'light' ? 'light' : 'dark')}>
              <option value="dark">深色（VS Code Dark+）</option>
              <option value="light">浅色（VS Code Light Modern）</option>
            </select>
            <span className="set-msg">立即生效并记住</span>
          </div>
        )
      case 'defaultModel':
        return (
          <div className="set-row" data-testid="set-ctl-defaultModel">
            <label htmlFor="set-default-model">默认模型</label>
            <select
              id="set-default-model"
              value={defaultModel ? String(modelChoices.findIndex((c) => c.providerId === defaultModel.providerId && c.modelId === defaultModel.modelId)) : ''}
              onChange={(e) => void pickModel(e.target.value)}
            >
              <option value="">未设置</option>
              {modelChoices.map((c, i) => (
                <option key={`${c.providerId}/${c.modelId}`} value={String(i)}>
                  {c.label}
                </option>
              ))}
            </select>
            <span className="set-msg">{defaultModel ? `当前：${defaultModel.label}` : '当前未设置默认模型'}</span>
            {modelMsg ? <p className="set-msg">{modelMsg}</p> : null}
          </div>
        )
      case 'skillSync':
        return (
          <div className="set-row" data-testid="set-ctl-skillSync">
            <label>托管技能</label>
            <button
              className="primary"
              data-testid="set-sync-skills"
              disabled={syncBusy}
              onClick={() => void syncSkills()}
            >
              {syncBusy ? '同步中…' : '立即同步'}
            </button>
            <span className="set-msg" data-testid="set-sync-msg">
              {syncMsg ||
                (pkgCount === null
                  ? '正在读取平台包…'
                  : `已安装 ${pkgCount} 个平台包；安装后需手动生成托管技能`)}
            </span>
          </div>
        )
      case 'packageRepo':
        return (
          <>
            <div className="set-row" data-testid="set-ctl-packageRepo">
              <label htmlFor="set-repo-url">仓库地址</label>
              <input
                id="set-repo-url"
                type="text"
                value={repoUrl}
                placeholder="https://…/index.json"
                onChange={(e) => setRepoUrl(e.target.value)}
              />
              <button className="primary" disabled={repoBusy} onClick={() => void saveRepo()}>
                保存
              </button>
              <button className="ghost" disabled={repoBusy} onClick={() => void testRepo()}>
                测试连接
              </button>
            </div>
            {repoMsg ? <p className="set-msg">{repoMsg}</p> : null}
          </>
        )
      case 'writeMode':
        return (
          <div className="set-row" data-testid="set-ctl-writeMode">
            <label htmlFor="set-write-mode">写操作</label>
            <select
              id="set-write-mode"
              value={guardMode}
              onChange={(e) => void pickGuardMode(e.target.value as WriteGuardMode)}
            >
              {(Object.keys(GUARD_MODE_TEXT) as WriteGuardMode[]).map((m) => (
                <option key={m} value={m}>
                  {GUARD_MODE_TEXT[m]}
                </option>
              ))}
            </select>
            <span className="set-msg">改动页面的操作（点按 / 滚动）按此策略处理</span>
          </div>
        )
      case 'siteTrust':
        return (
          <div data-testid="set-ctl-siteTrust">
            <p className="set-value">
              已持久化信任 {rules.length} 个站点
              {rules.length === 0 ? '（暂无）' : ''}
            </p>
            {rules.length > 0 ? (
              <ul className="set-list">
                {rules.map((r, i) => (
                  <li key={`${r.host}-${i}`}>{r.host}</li>
                ))}
              </ul>
            ) : null}
          </div>
        )
      case 'version':
        return (
          <div className="set-row" data-testid="set-ctl-version">
            <label>应用版本</label>
            <span className="set-value">{appVersion}</span>
          </div>
        )
      case 'kernel':
        return (
          <div data-testid="set-ctl-kernel">
            <p className="set-value">
              {gateway ? (gateway.running ? '内核已启动' : '内核未启动') : '状态未知'}
              {gateway?.port ? ` · 端口 ${gateway.port}` : ''}
              {gateway?.baseUrl ? ` · ${gateway.baseUrl}` : ''}
              {gateway?.version ? ` · 版本 ${gateway.version}` : ''}
            </p>
            {gateway?.error ? <p className="set-msg err">{gateway.error}</p> : null}
          </div>
        )
      default:
        return null
    }
  }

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
        {hitGroups.length > 0 ? (
          <div data-testid="set-hits">
            <p className="set-hits-count" data-testid="set-hits-count">
              {hitGroups.length} 项命中
            </p>
            <ul className="set-hits">
              {hitGroups.map((h) => (
                <li key={`${h.sectionKey}-${h.groupKey}`}>
                  <button
                    className="set-hit"
                    data-testid={`set-hit-${h.sectionKey}-${h.groupKey}`}
                    data-rank={h.rank}
                    onClick={() => {
                      setActiveKey(h.sectionKey)
                      setJumpTo(h)
                    }}
                  >
                    <span className="where">{h.sectionLabel}</span>
                    <span className="what">
                      {highlightHit(h.groupTitle, query.trim())}
                      {h.titleHit ? null : (
                        <span className="why">{highlightHit(h.groupDesc, query.trim())}</span>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {active.groups.map((g, i) => (
          <div
            className={hitGroupKeys.has(g.key) ? 'set-group hit' : 'set-group'}
            key={g.key}
            data-testid={`set-group-${i}`}
          >
            <h4>{g.title}</h4>
            <p>{g.desc}</p>
            {renderControl(g) ?? (
              <div className="placeholder" data-testid={`set-placeholder-${i}`}>
                尚未接入（无后端支撑）
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
