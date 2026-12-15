/**
 * 帮助中心内容（C46 · 第一百八十九阶段）
 *
 * 唯一事实来源 = 环 1 取证清单 docs/relay/stage-1-c46-inventory.md §3。
 * 规则：只写源码里真实存在的能力；不写「即将支持」「TODO」式承诺。
 * 约束：编译期字面量（随渲染层 bundle 内嵌）、零新增依赖、零网络、零远程资源。
 */

/** 内容块类型（六种，零依赖自渲染） */
export type HelpBlock =
  | { kind: 'para'; title?: string; text: string }
  | { kind: 'list'; title?: string; items: string[] }
  | { kind: 'steps'; title?: string; items: string[] }
  | { kind: 'table'; title?: string; head: string[]; rows: string[][] }
  | { kind: 'keys'; title?: string; rows: { keys: string; where: string; what: string }[] }
  | { kind: 'faq'; title?: string; items: { q: string; a: string }[] }

/** 一个章节 */
export type HelpSection = {
  id: string
  title: string
  summary: string
  blocks: HelpBlock[]
}

/** 搜索命中项 */
export type HelpHit = {
  sectionId: string
  sectionTitle: string
  /** -1 = 命中章节本身；>=0 = 命中该章节第 N 个块 */
  blockIndex: number
  /** 结果项标题（章节 › 块标题） */
  label: string
  /** 结果项摘要（已截断） */
  snippet: string
  /** 锚点 slug（章节 id + 块序号） */
  slug: string
}

/** 块的标题（没有显式标题时退回块类型名） */
const BLOCK_KIND_NAME: Record<HelpBlock['kind'], string> = {
  para: '说明',
  list: '清单',
  steps: '步骤',
  table: '表格',
  keys: '快捷键',
  faq: '常见问题'
}

/** 块的可搜索正文（平铺为纯文本） */
export function blockText(block: HelpBlock): string {
  switch (block.kind) {
    case 'para':
      return block.text
    case 'list':
    case 'steps':
      return block.items.join('\n')
    case 'table':
      return [block.head.join(' '), ...block.rows.map((r) => r.join(' '))].join('\n')
    case 'keys':
      return block.rows.map((r) => `${r.keys} ${r.where} ${r.what}`).join('\n')
    case 'faq':
      return block.items.map((i) => `${i.q} ${i.a}`).join('\n')
  }
}

/** 块的显示标题 */
export function blockLabel(block: HelpBlock): string {
  return block.title ?? BLOCK_KIND_NAME[block.kind]
}

/** 锚点 slug：章节 id + 块序号（目录 / 搜索结果 / 正文三处指向同一锚点） */
export function blockSlug(sectionId: string, index: number): string {
  return `${sectionId}-${index}`
}

/** 章节内容 */
export const HELP_SECTIONS: HelpSection[] = [
  {
    id: 'getting-started',
    title: '快速开始',
    summary: '配置服务商、启动内核、发出第一条消息，三步跑通 ecclaw。',
    blocks: [
      {
        kind: 'para',
        title: '帮助中心本身',
        text: '这一页是 ecclaw 的离线帮助：内容随应用打包内嵌，不联网也能读完。左侧活动栏每个图标对应一个视图，最底部的图标是设置。'
      },
      {
        kind: 'steps',
        title: '三步起步',
        items: [
          '打开「大模型」页，添加一个服务商（Provider），并把其中一个模型设为默认模型。',
          '点击状态栏左侧的「内核未启动」，把内核启动起来。',
          '切到「对话」页，用 Ctrl+Enter（Mac 为 ⌘+Enter）发出第一条消息。'
        ]
      },
      {
        kind: 'para',
        title: '对话页空态原文',
        text: '还没有对话。先在「大模型」页配置一个 Provider，再启动内核。'
      },
      {
        kind: 'list',
        title: '视图导览',
        items: [
          '桌面：内嵌浏览器工作台（标签页 / 书签栏 / 历史记录 / 下载内容 / 页内查找）。',
          '对话：内核对话界面，可挂附件、可转到画布。',
          '大模型：服务商与默认模型的配置。',
          '技能：技能列表与 YAML 编辑器。',
          '平台包：宿主能力包、探测能力、生成 Agent 技能。',
          '文件库：本地文件与多格式预览。',
          '宿主事件：宿主事件流、回放、汇总与导出。',
          '画布：文本 / 图片 / 分组的无限画布与导出。',
          '帮助：就是这一页。'
        ]
      }
    ]
  },
  {
    id: 'workbench',
    title: '桌面与工作台',
    summary: '「桌面」是内嵌浏览器：标签页与标签组、书签栏、历史记录、下载内容、页内查找、多账号隔离。',
    blocks: [
      {
        kind: 'list',
        title: '标签页与标签组',
        items: [
          '标签页可横排或竖排，在设置里切换标签页位置。',
          '标签组支持 9 色标记，标签可拖进组内。',
          '整组可以一次关闭；单成员组的拖拽等于拖整组。',
          '分组与标签顺序跨重启保留。',
          '标签可以固定与静音。'
        ]
      },
      {
        kind: 'list',
        title: '书签栏',
        items: [
          '书签栏可以显示或隐藏。',
          '支持导入 HTML 书签文件。',
          '书签可拖拽排序，也可以拖进书签文件夹。',
          '书签可以删除。',
          '尾部放不下的书签折叠进「隐藏的书签」菜单。'
        ]
      },
      {
        kind: 'list',
        title: '面板',
        items: [
          '历史记录页按 URL 聚合访问记录。',
          '下载内容页列出下载任务。',
          '页内查找在当前页面里找文本。',
          '首页磁贴是打开新标签页的快捷入口。',
          '「分离窗」把当前页面开到独立窗口里。'
        ]
      },
      {
        kind: 'list',
        title: '账号与浏览数据',
        items: [
          '账号菜单按 partition 隔离浏览器账号与登录态。',
          '「删除浏览数据」对话框按时间范围清理，时间范围语义是「删最近、留更早」。',
          '该对话框在设置里可以记住时间范围等偏好，只在真正执行时才落盘。'
        ]
      }
    ]
  },
  {
    id: 'chat',
    title: '对话',
    summary: '内核对话界面：发送、附件、转到画布、侧边浏览器。',
    blocks: [
      {
        kind: 'list',
        title: '发送',
        items: [
          'Ctrl+Enter 发送消息（Mac 为 ⌘+Enter）。',
          '输入框下方是附件区，可以挂文件。'
        ]
      },
      {
        kind: 'list',
        title: '与画布互通',
        items: [
          '「在画布中新建」把当前内容转成画布文档并跳过去。'
        ]
      },
      {
        kind: 'list',
        title: '侧边浏览器',
        items: [
          '对话页右侧有侧边浏览器，可以打开网页。',
          '侧边页面可以「存为 Markdown」落到文件库。'
        ]
      }
    ]
  },
  {
    id: 'models',
    title: '大模型与服务商',
    summary: '自己带 Provider：增删改、设默认、测连接，配置写进 openclaw.json。',
    blocks: [
      {
        kind: 'list',
        title: '服务商',
        items: [
          '可以添加、编辑、删除服务商。',
          '可以把其中一个模型设为默认模型，状态栏会显示默认模型。',
          '「测试连接」会真的发一次请求并回报结果。',
          '接口类型支持 OpenAI 兼容与 Anthropic 兼容两种。',
          '可以勾选本地推理端点。'
        ]
      },
      {
        kind: 'para',
        title: '配置落点',
        text: '服务商与模型配置写入内核配置的 models.providers 段；默认模型另有一份设置键。'
      },
      {
        kind: 'para',
        title: '没有账号体系',
        text: 'ecclaw 不做登录、不做订阅、不做计费：模型由你自己的服务商提供，密钥由你自己保管。'
      }
    ]
  },
  {
    id: 'skills',
    title: '技能与平台包',
    summary: '技能页写技能，平台包页管宿主能力包。',
    blocks: [
      {
        kind: 'list',
        title: '技能页',
        items: [
          '技能列表区分「用户」与「托管」两种来源。',
          '页内内置 YAML 编辑器，可以直接改技能内容。',
          '保存后落到 user-skills 目录。',
          '没有技能时列表显示「暂无技能」。'
        ]
      },
      {
        kind: 'list',
        title: '平台包页',
        items: [
          '「重新扫描」重新扫描本地已安装的宿主能力包。',
          '「探测能力」列出这个包实际暴露的能力。',
          '「生成 Agent 技能」把宿主能力包转成技能。',
          '远程包仓库带灰度标签，可以按灰度范围判断要不要升。',
          '平台包页同时承载宿主的写操作模式与信任规则。'
        ]
      }
    ]
  },
  {
    id: 'guard',
    title: '宿主写操作与信任范围',
    summary: '宿主对网页的写操作默认 fail-closed：没授权就不执行。',
    blocks: [
      {
        kind: 'list',
        title: '写操作模式三档',
        items: [
          '每次询问：每次写操作都要人工确认。',
          '直接放行：不再逐次询问。',
          '全部拒绝：一律不写。'
        ]
      },
      {
        kind: 'list',
        title: '信任范围',
        items: [
          '批准时可以选信任范围：仅本次、本会话、持久。',
          '信任规则与白名单按路径和操作类型匹配。',
          '被拒绝、超时、失败的票据都会记录下来，可在宿主事件页回放。'
        ]
      },
      {
        kind: 'list',
        title: '登录态',
        items: [
          '店铺登录态以 profile 形式保存，一份 profile 对应一个分区。',
          '换分区会重建视图，不同账号之间互不串味。'
        ]
      },
      {
        kind: 'list',
        title: '宿主动作',
        items: [
          '打开并读 DOM',
          '执行数据查询',
          '执行页面动作',
          '执行页面提取',
          '执行页面观察'
        ]
      }
    ]
  },
  {
    id: 'files',
    title: '文件库',
    summary: '本地文件列表 + 多格式预览：PDF / DOCX / PPTX / XLSX / CSV / 文本 / 图片。',
    blocks: [
      {
        kind: 'list',
        title: '支持的格式',
        items: [
          'PDF、DOCX、PPTX、XLSX、CSV。',
          '纯文本与图片。',
          '其它格式没有预览能力，列表里只显示文件本身。'
        ]
      },
      {
        kind: 'list',
        title: '预览',
        items: [
          '预览区显示文档属性（meta）。',
          'PDF 有目录大纲，可以按章节跳转。',
          '支持翻页、跳页与缩放，缩放有固定倍率档位。',
          'PDF 左侧有缩略图窗格。',
          '打开文档时是否自动渲染首页位图可在设置里开关。'
        ]
      },
      {
        kind: 'para',
        title: '空态',
        text: '文件库为空时列表显示「文件库为空」。'
      }
    ]
  },
  {
    id: 'host',
    title: '宿主事件与 MCP',
    summary: '宿主事件的观察、回放、汇总与导出；MCP 工具数恒为 27。',
    blocks: [
      {
        kind: 'list',
        title: '事件',
        items: [
          '持续观察（watch）拉取增量事件流。',
          '历史回放可以按序重看已发生的事件。',
          '事件汇总按包、类型与天分维度统计，并给出趋势图。',
          '导出支持 JSONL 与 CSV，可以按 kind 拆分。',
          '导出物有清单，可以删除。'
        ]
      },
      {
        kind: 'list',
        title: '护栏可视化',
        items: [
          '信任规则与白名单在界面里可视化，能看到当前放行范围。',
          '待确认的写操作在活动栏图标上带徽标，数量在状态栏可见。'
        ]
      },
      {
        kind: 'para',
        title: 'MCP 工具数',
        text: '宿主对外暴露的 MCP 工具数固定为 27，状态栏右侧常驻显示这个数字；它不随设置变化。'
      }
    ]
  },
  {
    id: 'canvas',
    title: '画布',
    summary: '文本 / 图片 / 分组三种节点，多文档，编组与导出面板。',
    blocks: [
      {
        kind: 'list',
        title: '节点类型',
        items: ['文本', '图片', '分组']
      },
      {
        kind: 'list',
        title: '多文档',
        items: [
          '画布可以新建多份文档，每份独立保存。',
          '工具栏可以切换当前文档、删除文档。'
        ]
      },
      {
        kind: 'list',
        title: '工具栏',
        items: [
          '新建文本 / 新建分组 / 编组 / 解组',
          '导入图片 / 裁剪图片 / 派生新图 / 取消裁剪',
          '删除选中 / 置顶 / 上移 / 置底',
          '撤销 / 重做',
          '标题 / 保存 / 导出'
        ]
      },
      {
        kind: 'list',
        title: '导出面板',
        items: [
          '格式：PNG / JPG / SVG。',
          '范围：全部 / 选中 / 仅图片。',
          '背景：背景色或留白（留白即透明底，只导作品本身）。',
          '倍率可调，导出尺寸随倍率放大。'
        ]
      },
      {
        kind: 'list',
        title: '控件条与视图',
        items: [
          '平移 / 框选 / 缩放 / 适配视图。',
          '视图三态：完整 → 聚焦 → 精简。',
          '网格吸附可开关，网格间距是 20。'
        ]
      }
    ]
  },
  {
    id: 'settings',
    title: '设置速查',
    summary: '设置页是 3 个导航组、7 个 section、21 个分组；没有后端的分组会明写「尚未接入」。',
    blocks: [
      {
        kind: 'para',
        title: '结构',
        text: '设置页分 3 个导航组：常用 / 能力 / 关于；每个导航组下有 7 个 section，每个 section 下有 3 个分组，合计 21 个分组。'
      },
      {
        kind: 'table',
        title: '7 个 section 一览',
        head: ['section', '装什么'],
        rows: [
          ['常规', '主题、字体、字号、界面密度、默认工作区'],
          ['外观', '浅色 / 深色主题与界面外观偏好'],
          ['模型与服务商', '默认模型、服务商相关偏好'],
          ['技能与平台包', '技能与宿主能力包相关偏好'],
          ['文件库', '文件库目录与预览偏好'],
          ['宿主与护栏', '信任规则、白名单、可写目录'],
          ['版本与诊断', '版本号与诊断导出']
        ]
      },
      {
        kind: 'para',
        title: '「尚未接入」是什么意思',
        text: '没有后端支撑的分组会显式显示「尚未接入（无后端支撑）」。这不是 bug，而是刻意不摆一个点了没反应的开关。'
      },
      {
        kind: 'list',
        title: '设置是怎么存的',
        items: [
          '设置是顶层扁平的键值对，落在用户数据目录的 ecclaw-settings.json。',
          '主进程按同一份设置同步原生窗口配色，界面主题与窗口底色始终一致。'
        ]
      }
    ]
  },
  {
    id: 'shortcuts',
    title: '快捷键速查',
    summary: '以下是应用里真实存在的全部绑定，按作用域分区；它们在对应视图内生效。',
    blocks: [
      {
        kind: 'keys',
        title: '真实存在的绑定',
        rows: [
          { keys: 'Ctrl+Enter', where: '对话', what: '发送消息' },
          { keys: 'Ctrl+Shift+A', where: '工作台', what: '搜索标签页' },
          { keys: 'Ctrl+Shift+T', where: '工作台', what: '重开最近关闭的标签页' },
          { keys: 'Ctrl+Shift+B', where: '工作台', what: '显示 / 隐藏书签栏' },
          { keys: 'Ctrl+Shift+R', where: '工作台', what: '刷新当前页面' },
          { keys: 'Ctrl+Shift+Delete', where: '工作台', what: '删除浏览数据' },
          { keys: 'Ctrl+H', where: '工作台', what: '打开历史记录' },
          { keys: 'Ctrl+J', where: '工作台', what: '打开下载内容' },
          { keys: 'Ctrl+F', where: '工作台 / 分离窗', what: '页内查找' },
          { keys: 'Ctrl+G', where: '工作台 / 分离窗', what: '跳到下一个匹配' },
          { keys: 'Ctrl+Shift+G', where: '工作台', what: '跳到上一个匹配' },
          { keys: 'Esc', where: '工作台', what: '关闭搜索面板 / 查找栏' },
          { keys: 'Tab', where: '画布', what: '视图三态（完整 → 聚焦 → 精简）' },
          { keys: 'H', where: '画布', what: '平移模式' },
          { keys: 'V', where: '画布', what: '框选模式' },
          { keys: 'G', where: '画布', what: '网格吸附开关' },
          { keys: 'Ctrl + 滚轮', where: '画布', what: '缩放' },
          { keys: 'Enter', where: '画布文本节点', what: '提交文本' }
        ]
      },
      {
        kind: 'para',
        title: '不存在的绑定',
        text: 'ecclaw 没有注册全局快捷键，也没有菜单加速键表。不存在 F1 打开帮助、不存在 Ctrl+1 到 Ctrl+9 切换视图、不存在 Ctrl+, 打开设置。'
      }
    ]
  },
  {
    id: 'faq',
    title: '常见问题',
    summary: '起步、离线、内核与模型、权限与护栏、文件与画布五类高频问题。',
    blocks: [
      {
        kind: 'faq',
        title: '起步与离线',
        items: [
          {
            q: '第一次用要先做什么？',
            a: '先在「大模型」页添加一个服务商并把某个模型设为默认模型，再启动内核，最后去「对话」页发消息。'
          },
          {
            q: '帮助内容需要联网吗？',
            a: '不需要。帮助内容是编译期写死的数据，随渲染层打包内嵌，断网也能完整浏览和搜索。'
          },
          {
            q: 'ecclaw 有账号吗？',
            a: '没有应用账号体系。模型来自你自己的服务商，ecclaw 不做登录、不做订阅、不做计费。'
          }
        ]
      },
      {
        kind: 'faq',
        title: '内核与模型',
        items: [
          {
            q: '状态栏显示「内核未启动」怎么办？',
            a: '先确认「大模型」页里已有服务商且默认模型已设置（状态栏会显示默认模型），再点状态栏启动内核。'
          },
          {
            q: '换模型去哪里改？',
            a: '在「大模型」页编辑服务商或改默认模型；也可以在设置页的「模型与服务商」里改默认模型。'
          },
          {
            q: '支持哪些接口类型？',
            a: 'OpenAI 兼容与 Anthropic 兼容两种，也支持勾选本地推理端点。'
          }
        ]
      },
      {
        kind: 'faq',
        title: '权限与护栏',
        items: [
          {
            q: '宿主操作页面被拦住了怎么办？',
            a: '平台包页与宿主事件页会出现待确认卡片，批准时可以选信任范围（仅本次 / 本会话 / 持久），也可以把写操作模式改成「每次询问」。'
          },
          {
            q: '为什么有的设置项写着「尚未接入（无后端支撑）」？',
            a: '那个分组还没有后端能力。宁可写明，也不摆一个点了没反应的假开关。'
          },
          {
            q: '浏览器里已登录，宿主却读不到登录态？',
            a: '登录态按分区隔离。请确认你在同一个账号（同一个分区）里操作，换分区等于换账号。'
          }
        ]
      },
      {
        kind: 'faq',
        title: '文件与画布',
        items: [
          {
            q: '哪些文件能预览？',
            a: 'PDF、DOCX、PPTX、XLSX、CSV，以及纯文本与图片。其它格式只出现在列表里，没有预览。'
          },
          {
            q: '画布里怎么裁剪图片？',
            a: '选中图片后点「裁剪图片」，拖拽裁剪手柄确认，再点「取消裁剪」退出裁剪态。'
          },
          {
            q: '怎么导出透明底的图？',
            a: '导出面板选 PNG，并把背景选成留白 —— 留白即透明底，只导作品本身。'
          }
        ]
      },
      {
        kind: 'faq',
        title: '技能与任务',
        items: [
          {
            q: '技能可以改吗？',
            a: '可以。技能页内置 YAML 编辑器，保存后落到 user-skills；托管来源的技能由后端管理，页面上没有改写入口。'
          },
          {
            q: '有定时任务吗？',
            a: '没有。ecclaw 没有调度型任务模块，刷新与重跑一类操作要手工触发。'
          },
          {
            q: '有远控通道（微信 / 飞书 / 钉钉）吗？',
            a: '没有。ecclaw 的写操作走应用内的护栏与票据，不做外部消息通道。'
          }
        ]
      }
    ]
  }
]

/** 索引条目（模块作用域内构建一次，零 IO） */
type IndexEntry = {
  sectionId: string
  sectionTitle: string
  blockIndex: number
  label: string
  text: string
}

/** 全文索引：章节标题 + 章节摘要 + 每个块的标题与正文（纯小写平铺） */
const HELP_INDEX: IndexEntry[] = (() => {
  const out: IndexEntry[] = []
  for (const section of HELP_SECTIONS) {
    out.push({
      sectionId: section.id,
      sectionTitle: section.title,
      blockIndex: -1,
      label: section.title,
      text: `${section.title} ${section.summary}`.toLowerCase()
    })
    section.blocks.forEach((block, i) => {
      out.push({
        sectionId: section.id,
        sectionTitle: section.title,
        blockIndex: i,
        label: blockLabel(block),
        text: `${blockLabel(block)} ${blockText(block)}`.toLowerCase()
      })
    })
  }
  return out
})()

/** 搜索结果上限（够用且不刷屏） */
const MAX_HITS = 40

/**
 * 本地全文搜索：命中章节标题 / 章节摘要 / 块标题 / 块正文。
 * 纯字符串包含判断，零依赖、零网络。
 */
export function searchHelp(query: string): HelpHit[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const hits: HelpHit[] = []
  for (const entry of HELP_INDEX) {
    if (!entry.text.includes(q)) continue
    const section = HELP_SECTIONS.find((s) => s.id === entry.sectionId)
    if (!section) continue
    const raw =
      entry.blockIndex < 0
        ? section.summary
        : blockText(section.blocks[entry.blockIndex])
    const snippet = raw.length > 90 ? `${raw.slice(0, 90)}…` : raw
    hits.push({
      sectionId: entry.sectionId,
      sectionTitle: entry.sectionTitle,
      blockIndex: entry.blockIndex,
      label:
        entry.blockIndex < 0
          ? entry.sectionTitle
          : `${entry.sectionTitle} › ${entry.label}`,
      snippet,
      slug: entry.blockIndex < 0 ? entry.sectionId : blockSlug(entry.sectionId, entry.blockIndex)
    })
    if (hits.length >= MAX_HITS) break
  }
  return hits
}
