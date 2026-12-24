import { useCallback, useEffect, useState, type JSX } from 'react'

/* ============================================================================
 * E6e：电商工具箱 · 搜推发布/清理面板 + 支持诊断面板（原生第五页签）。
 *
 * - 离线演练：起跑批次 / 删除素材只登记本地状态与日志，不触达千牛或任何真站；
 * - 接口直接走 window.ecclaw.ecommerce.*（同 E6d，不在 src/api.ts 加方法）；
 *   本地窄类型自包含，不 import electron/shared/types；
 * - 业务错误一律 { ok:false, code, message }，界面原样透出错误码与中文提示；
 * - 所有 input/select 受控，所有按钮点击处理器 async，失败不抛到 React 边界。
 * ==========================================================================*/

type Batch = {
  id: string
  mode: 'all' | 'specified'
  ids: string[]
  images: number
  maxPerItem: number
  maxPosts: number | null
  budget: number | null
  status: 'running' | 'paused' | 'archived'
  progress: { done: number; total: number }
  createdAt: number
  updatedAt: number
}

type Review = {
  id: string
  item: string | null
  kinds: string[]
  source: string
  reason: string
  detail: Record<string, any> | null
  addedAt: number
  status: 'open' | 'confirmed'
  readback: any
  confirmedAt: number | null
  disposition: 'retrying' | 'abandoned' | null
}

type OldGroup = {
  id: string
  item: string
  label: string
  status: 'pending' | 'parked' | 'kept'
}

type PruneStatus = 'idle' | 'scanned' | 'await_verify' | 'confirmed' | 'await_readback' | 'cleared'

type PruneScan = {
  scanId: string
  status: 'scanned' | 'confirmed' | 'await_verify'
  ageDays: number
  at: number
  expiresAt: number
  total: number
  unread: number
  list: {
    item: string
    cid: string
    title: string
    label: string
    support: string
    ageDays: number
    reason: string
  }[]
  counts: { featured: number; nonFeatured: number; unsure: number; aged: number; toDelete: number }
  verifyBlocked: boolean
}

type PrunePending = {
  pendingId: string
  scanId: string
  item: string
  cid: string
  title: string
  at: number
  status: 'await_readback'
}

type Prune = {
  status: PruneStatus
  scan: PruneScan | null
  pending: PrunePending | null
  history: { pendingId: string; cid: string; item: string; stillThere: boolean; state: 'still-present' | 'gone'; at: number }[]
}

type State = {
  shop: string
  shops: string[]
  batches: Batch[]
  reviews: Review[]
  oldGroups: OldGroup[]
  prune: Prune
  logs: { ts: number; action: string; code: string; brief: string }[]
  logCount: number
}

type Meta = {
  version: string
  offline: boolean
  banner: string
  batchModes: { id: 'all' | 'specified'; label: string }[]
  limits: {
    imagesMin: number
    imagesMax: number
    maxPerItemMax: number
    maxPostsMax: number
    budgetMax: number
    ageMinDays: number
    ageMaxDays: number
    logDays: number
    logMax: number
    previewTtlMs: number
    folderListMax: number
  }
  batchStatuses: string[]
  pruneStatuses: string[]
  reviewModes: { id: 'original' | 'giveUp'; label: string }[]
  oldGroupActions: { id: 'park' | 'keep'; label: string }[]
  browsers: string[]
  screenshotNote: string
  sourceNotice: string
  dirs: { stateFile: string; exportDir: string }
}

type Outcome = {
  ok: boolean
  code?: string
  message?: string
  meta?: Meta
  state?: State
  batch?: Batch
  plan?: { batchId: string; lines: string[] }
  prune?: Prune
  readback?: { state: 'still-present' | 'gone'; action: 'retain' | 'removed'; note: string }
  brief?: Record<string, any>
  text?: string
  file?: string
  count?: number
}

type SearchPushApi = {
  searchpushMeta: () => Promise<Outcome>
  searchpushLoad: () => Promise<Outcome>
  searchpushSwitchShop: (shopRef: string) => Promise<Outcome>
  searchpushSaveBatch: (input: Record<string, any>) => Promise<Outcome>
  searchpushBatchPlan: (batchId: string) => Promise<Outcome>
  searchpushBatchControl: (batchId: string, action: string) => Promise<Outcome>
  searchpushRemoveBatch: (batchId: string) => Promise<Outcome>
  searchpushResolveReview: (input: Record<string, any>) => Promise<Outcome>
  searchpushOldGroupAction: (input: Record<string, any>) => Promise<Outcome>
  searchpushPruneScan: (input: Record<string, any>) => Promise<Outcome>
  searchpushPruneConfirm: (input: Record<string, any>) => Promise<Outcome>
  searchpushPruneDelete: (input: Record<string, any>) => Promise<Outcome>
  searchpushPruneReadback: (input: Record<string, any>) => Promise<Outcome>
  searchpushDiagnose: (input: Record<string, any>) => Promise<Outcome>
  searchpushExportLogs: () => Promise<Outcome>
  searchpushClearHistory: () => Promise<Outcome>
}

const API_KEYS = [
  'searchpushMeta',
  'searchpushLoad',
  'searchpushSwitchShop',
  'searchpushSaveBatch',
  'searchpushBatchPlan',
  'searchpushBatchControl',
  'searchpushRemoveBatch',
  'searchpushResolveReview',
  'searchpushOldGroupAction',
  'searchpushPruneScan',
  'searchpushPruneConfirm',
  'searchpushPruneDelete',
  'searchpushPruneReadback',
  'searchpushDiagnose',
  'searchpushExportLogs',
  'searchpushClearHistory'
] as const

const FALLBACK_BANNER =
  '离线演练模式：未接千牛浏览器自动化（E7 接入），本页写操作只登记本地状态与日志，不触达真站。'
const FALLBACK_SCREENSHOT_NOTE =
  '脱敏截图本期未接（需 E7 页面自动化）；接入后仅任务专用千牛页面、遮盖文字与图片、30 分钟后清除'
const FALLBACK_BATCH_MODES: { id: 'all' | 'specified'; label: string }[] = [
  { id: 'all', label: '全店在售' },
  { id: 'specified', label: '指定商品' }
]
const FALLBACK_REVIEW_MODES: { id: 'original' | 'giveUp'; label: string }[] = [
  { id: 'original', label: '用原图重试' },
  { id: 'giveUp', label: '放弃等待' }
]
const FALLBACK_OLD_GROUP_ACTIONS: { id: 'park' | 'keep'; label: string }[] = [
  { id: 'park', label: '暂不发布' },
  { id: 'keep', label: '保留旧单另开任务' }
]
const FALLBACK_BROWSERS = ['chrome', 'edge', 'electron']

function searchpushApi(): SearchPushApi {
  const w = window as any
  const ecom = w && w.ecclaw ? w.ecclaw.ecommerce : null
  if (!ecom) throw new Error('window.ecclaw.ecommerce 不可用（请从桌面端启动）')
  for (const key of API_KEYS) {
    if (typeof ecom[key] !== 'function') throw new Error('缺少接口：ecommerce.' + key)
  }
  return ecom as SearchPushApi
}

function msgOf(err: unknown): string {
  const e = err as { message?: string } | null
  return e && e.message ? String(e.message) : String(err)
}

function errNotice(code: string, message: string): { code: string; text: string } {
  return { code, text: `${code}：${message}` }
}

function intOrText(raw: string): number | string {
  const s = raw.trim()
  if (/^\d+$/.test(s)) {
    const n = Number(s)
    if (Number.isSafeInteger(n)) return n
  }
  return s
}

function optionalInt(raw: string): number | string | null {
  const s = raw.trim()
  if (s === '') return null
  return intOrText(s)
}

function batchStatusLabel(b: Batch): string {
  if (b.status === 'paused') return '已暂停'
  if (b.status === 'archived') return '已归档'
  const done = b.progress ? b.progress.done : 0
  const total = b.progress ? b.progress.total : 0
  if (total <= 0) return '草稿/待跑'
  if (done >= total) return '已完成'
  return '进行中'
}

function dispositionLabel(d: Review['disposition']): string {
  if (d === 'retrying') return '重试原图中（retrying）'
  if (d === 'abandoned') return '已放弃等待（abandoned）'
  return '待核对'
}

function oldGroupStatusLabel(s: OldGroup['status']): string {
  if (s === 'parked') return '已暂不发布（parked）'
  if (s === 'kept') return '已保留旧单另开任务（kept）'
  return '待处理（pending）'
}

function pruneStatusLabel(s: PruneStatus): string {
  switch (s) {
    case 'scanned':
      return '已扫描，待核对'
    case 'await_verify':
      return '平台验证中，已暂停（请完成验证后重新扫描）'
    case 'confirmed':
      return '已确认，可删除'
    case 'await_readback':
      return '已登记删除，待回查'
    case 'cleared':
      return '回查完成（已清除）'
    default:
      return '空闲（尚未扫描）'
  }
}

export default function EcommerceSearchPush(): JSX.Element {
  const [meta, setMeta] = useState<Meta | null>(null)
  const [state, setState] = useState<State | null>(null)
  const [notice, setNotice] = useState<{ code: string; text: string } | null>(null)

  const [shopInput, setShopInput] = useState('')

  const [batchMode, setBatchMode] = useState<'all' | 'specified'>('all')
  const [batchIds, setBatchIds] = useState('')
  const [batchImages, setBatchImages] = useState('3')
  const [batchMaxPerItem, setBatchMaxPerItem] = useState('1')
  const [batchMaxPosts, setBatchMaxPosts] = useState('')
  const [batchBudget, setBatchBudget] = useState('')
  const [batchError, setBatchError] = useState<{ code: string; text: string } | null>(null)
  const [plan, setPlan] = useState<{ batchId: string; lines: string[] } | null>(null)

  const [riskAck, setRiskAck] = useState(false)

  const [pruneAge, setPruneAge] = useState('90')
  const [pruneMaterials, setPruneMaterials] = useState('')
  const [pruneVerifyBlocked, setPruneVerifyBlocked] = useState(false)
  const [confirmCount, setConfirmCount] = useState('')
  const [confirmError, setConfirmError] = useState<{ code: string; text: string } | null>(null)
  const [deleteAck, setDeleteAck] = useState(false)
  const [deleteError, setDeleteError] = useState<{ code: string; text: string } | null>(null)
  const [readbackResult, setReadbackResult] = useState<Outcome['readback'] | null>(null)

  const [diagTaskId, setDiagTaskId] = useState('')
  const [diagErrorCode, setDiagErrorCode] = useState('')
  const [diagControls, setDiagControls] = useState('')
  const [diagReadback, setDiagReadback] = useState('')
  const [diagBrowser, setDiagBrowser] = useState('electron')
  const [diag, setDiag] = useState<{ brief: Record<string, any>; text: string } | null>(null)

  const [exportResult, setExportResult] = useState<{ file: string; count: number } | null>(null)

  const refresh = useCallback(async (okText: string): Promise<void> => {
    let api: SearchPushApi
    try {
      api = searchpushApi()
    } catch (err) {
      setNotice(errNotice('SP_TRANSPORT_ERROR', msgOf(err)))
      return
    }
    try {
      const metaOut = await api.searchpushMeta()
      if (!metaOut || metaOut.ok !== true) {
        const code = metaOut && metaOut.code ? metaOut.code : 'SP_ERROR'
        setNotice(errNotice(code, metaOut && metaOut.message ? metaOut.message : '读取面板元数据失败'))
        return
      }
      setMeta(metaOut.meta || null)
      const stateOut = await api.searchpushLoad()
      if (!stateOut || stateOut.ok !== true) {
        const code = stateOut && stateOut.code ? stateOut.code : 'SP_ERROR'
        setNotice(errNotice(code, stateOut && stateOut.message ? stateOut.message : '读取面板状态失败'))
        return
      }
      setState(stateOut.state || null)
      setNotice({ code: '', text: okText })
    } catch (err) {
      setNotice(errNotice('SP_TRANSPORT_ERROR', msgOf(err)))
    }
  }, [])

  useEffect(() => {
    void refresh('已加载搜推面板（离线演练）')
  }, [refresh])

  async function runAction(
    fn: (api: SearchPushApi) => Promise<Outcome>,
    okText?: string,
    onOk?: (out: Outcome) => string | void
  ): Promise<boolean> {
    let api: SearchPushApi
    try {
      api = searchpushApi()
    } catch (err) {
      setNotice(errNotice('SP_TRANSPORT_ERROR', msgOf(err)))
      return false
    }
    try {
      const out = await fn(api)
      if (!out || out.ok !== true) {
        const code = out && out.code ? out.code : 'SP_ERROR'
        const message = out && out.message ? out.message : '操作失败'
        setNotice(errNotice(code, message))
        return false
      }
      if (out.state) setState(out.state)
      const custom = onOk ? onOk(out) : undefined
      setNotice({
        code: '',
        text: okText || (typeof custom === 'string' && custom ? custom : '') || out.message || '操作成功'
      })
      return true
    } catch (err) {
      setNotice(errNotice('SP_TRANSPORT_ERROR', msgOf(err)))
      return false
    }
  }

  const resetShopLocal = (): void => {
    setPlan(null)
    setBatchError(null)
    setConfirmCount('')
    setConfirmError(null)
    setDeleteAck(false)
    setDeleteError(null)
    setReadbackResult(null)
  }

  const handleReload = async (): Promise<void> => {
    let api: SearchPushApi
    try {
      api = searchpushApi()
    } catch (err) {
      setNotice(errNotice('SP_TRANSPORT_ERROR', msgOf(err)))
      return
    }
    try {
      const out = await api.searchpushLoad()
      if (!out || out.ok !== true) {
        const code = out && out.code ? out.code : 'SP_ERROR'
        setNotice(errNotice(code, out && out.message ? out.message : '重新读取状态失败'))
        return
      }
      setState(out.state || null)
      resetShopLocal()
      setNotice({ code: '', text: '已重新读取当前店铺状态' })
    } catch (err) {
      setNotice(errNotice('SP_TRANSPORT_ERROR', msgOf(err)))
    }
  }

  const handleSwitchShop = async (): Promise<void> => {
    await runAction(
      (api) => api.searchpushSwitchShop(shopInput),
      undefined,
      (out) => {
        setShopInput('')
        setPlan(null)
        setBatchError(null)
        setConfirmCount('')
        setConfirmError(null)
        setDeleteAck(false)
        setDeleteError(null)
        setReadbackResult(null)
        setNotice({ code: '', text: '已切换店铺：' + (out.state ? out.state.shop : '') })
      }
    )
  }

  const handleSaveBatch = async (): Promise<void> => {
    const ids = batchIds
      .split(/[\s,;，；]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
    const payload: Record<string, any> = {
      mode: batchMode,
      ids,
      images: intOrText(batchImages),
      maxPerItem: intOrText(batchMaxPerItem),
      maxPosts: optionalInt(batchMaxPosts),
      budget: optionalInt(batchBudget)
    }
    let api: SearchPushApi
    try {
      api = searchpushApi()
    } catch (err) {
      const n = errNotice('SP_TRANSPORT_ERROR', msgOf(err))
      setNotice(n)
      setBatchError(n)
      return
    }
    try {
      const out = await api.searchpushSaveBatch(payload)
      if (!out || out.ok !== true) {
        const code = out && out.code ? out.code : 'SP_BATCH_INVALID'
        const message = out && out.message ? out.message : '保存批次失败'
        const n = errNotice(code, message)
        setBatchError(n)
        setNotice(n)
        return
      }
      if (out.state) setState(out.state)
      setBatchError(null)
      setNotice({ code: '', text: '已保存批次配置：' + (out.batch ? out.batch.id : '') })
    } catch (err) {
      const n = errNotice('SP_TRANSPORT_ERROR', msgOf(err))
      setNotice(n)
      setBatchError(n)
    }
  }

  const handleBatchPlan = async (batchId: string): Promise<void> => {
    await runAction(
      (api) => api.searchpushBatchPlan(batchId),
      '已生成续跑顺序',
      (out) => {
        setPlan(out.plan || null)
      }
    )
  }

  const handleBatchControl = async (
    batchId: string,
    action: 'pause' | 'resume' | 'archive'
  ): Promise<void> => {
    const labels: Record<string, string> = {
      pause: '已暂停批次',
      resume: '已继续批次',
      archive: '已归档批次'
    }
    await runAction((api) => api.searchpushBatchControl(batchId, action), labels[action])
  }

  const handleBatchRemove = async (batchId: string): Promise<void> => {
    await runAction(
      (api) => api.searchpushRemoveBatch(batchId),
      '已删除归档批次',
      () => {
        setPlan((prev) => (prev && prev.batchId === batchId ? null : prev))
      }
    )
  }

  const handleResolveReview = async (id: string, mode: 'original' | 'giveUp'): Promise<void> => {
    if (!riskAck) {
      setNotice(
        errNotice('SP_RISK_NOT_ACKED', '请先勾选风险提示：两种处理都可能重复发布；重新生图另扣费')
      )
      return
    }
    await runAction(
      (api) => api.searchpushResolveReview({ id, mode, riskAck: true }),
      undefined,
      () => (mode === 'original' ? '已登记：用原图重试' : '已登记：放弃等待')
    )
  }

  const handleOldGroup = async (id: string, action: 'park' | 'keep'): Promise<void> => {
    await runAction(
      (api) => api.searchpushOldGroupAction({ id, action }),
      undefined,
      () => (action === 'park' ? '已暂不发布该旧图组' : '已保留旧单并新建一条批次草稿')
    )
  }

  const handlePruneScan = async (): Promise<void> => {
    let materials: unknown
    try {
      materials = JSON.parse(pruneMaterials)
    } catch {
      setNotice(errNotice('SP_PRUNE_MATERIALS_INVALID', '素材清单不是合法 JSON'))
      return
    }
    await runAction(
      (api) =>
        api.searchpushPruneScan({
          ageDays: pruneAge,
          materials,
          verifyBlocked: pruneVerifyBlocked
        }),
      undefined,
      (out) => {
        setConfirmCount('')
        setConfirmError(null)
        setDeleteAck(false)
        setDeleteError(null)
        setReadbackResult(null)
        const p = out.prune || (out.state ? out.state.prune : null)
        const scan = p ? p.scan : null
        if (scan && scan.status === 'await_verify') {
          return '平台验证中，扫描已暂停：请完成平台验证后重新扫描'
        }
        if (scan) return `只读扫描完成：待核对 ${scan.list.length} 条（未读 ${scan.unread} 条）`
      }
    )
  }

  const handlePruneConfirm = async (): Promise<void> => {
    let api: SearchPushApi
    try {
      api = searchpushApi()
    } catch (err) {
      const n = errNotice('SP_TRANSPORT_ERROR', msgOf(err))
      setNotice(n)
      setConfirmError(n)
      return
    }
    try {
      const out = await api.searchpushPruneConfirm({ count: confirmCount })
      if (!out || out.ok !== true) {
        const code = out && out.code ? out.code : 'SP_PRUNE_STATE'
        const message = out && out.message ? out.message : '确认清单失败'
        const n = errNotice(code, message)
        setConfirmError(n)
        setNotice(n)
        return
      }
      if (out.state) setState(out.state)
      setConfirmError(null)
      setDeleteAck(false)
      setDeleteError(null)
      setNotice({ code: '', text: '已确认清单条数，可执行删除' })
    } catch (err) {
      const n = errNotice('SP_TRANSPORT_ERROR', msgOf(err))
      setNotice(n)
      setConfirmError(n)
    }
  }

  const handlePruneDelete = async (): Promise<void> => {
    let api: SearchPushApi
    try {
      api = searchpushApi()
    } catch (err) {
      const n = errNotice('SP_TRANSPORT_ERROR', msgOf(err))
      setNotice(n)
      setDeleteError(n)
      return
    }
    try {
      const out = await api.searchpushPruneDelete({ ackIrreversible: deleteAck })
      if (!out || out.ok !== true) {
        const code = out && out.code ? out.code : 'SP_PRUNE_STATE'
        const message = out && out.message ? out.message : '删除登记失败'
        const n = errNotice(code, message)
        setDeleteError(n)
        setNotice(n)
        return
      }
      if (out.state) setState(out.state)
      setDeleteAck(false)
      setDeleteError(null)
      setReadbackResult(null)
      setNotice({ code: '', text: '已登记删除，进入待回查（核对之前不会再删任何素材）' })
    } catch (err) {
      const n = errNotice('SP_TRANSPORT_ERROR', msgOf(err))
      setNotice(n)
      setDeleteError(n)
    }
  }

  const handlePruneReadback = async (stillThere: boolean): Promise<void> => {
    await runAction(
      (api) => api.searchpushPruneReadback({ stillThere }),
      undefined,
      (out) => {
        const rb = out.readback || null
        setReadbackResult(rb)
        if (rb) {
          return rb.state === 'still-present'
            ? '回查已登记：素材仍在（删除未生效，保留待人工核对）'
            : '回查已登记：素材已不在（删除已生效）'
        }
      }
    )
  }

  const handleDiagnose = async (): Promise<void> => {
    await runAction(
      (api) =>
        api.searchpushDiagnose({
          taskId: diagTaskId,
          errorCode: diagErrorCode,
          controls: diagControls,
          readback: diagReadback,
          browser: diagBrowser
        }),
      undefined,
      (out) => {
        setDiag({ brief: out.brief || {}, text: out.text || '' })
        return out.message || '已生成脱敏简报'
      }
    )
  }

  const handleExportLogs = async (): Promise<void> => {
    await runAction(
      (api) => api.searchpushExportLogs(),
      undefined,
      (out) => {
        const file = out.file || ''
        const count = typeof out.count === 'number' ? out.count : 0
        setExportResult({ file, count })
        return `已导出 ${count} 条流程日志`
      }
    )
  }

  const handleClearHistory = async (): Promise<void> => {
    await runAction(
      (api) => api.searchpushClearHistory(),
      undefined,
      (out) => {
        setPlan(null)
        setBatchError(null)
        return out.message || '已清除本店历史任务记录'
      }
    )
  }

  const prune = state ? state.prune : null
  const pruneStatus: PruneStatus = prune ? prune.status : 'idle'
  const scan = prune ? prune.scan : null
  const pending = prune ? prune.pending : null
  const batches = state ? state.batches : []
  const openReviews = state ? state.reviews.filter((r) => r.status === 'open') : []
  const oldGroups = state ? state.oldGroups : []
  const batchModes = meta ? meta.batchModes : FALLBACK_BATCH_MODES
  const reviewModes = meta ? meta.reviewModes : FALLBACK_REVIEW_MODES
  const oldGroupActions = meta ? meta.oldGroupActions : FALLBACK_OLD_GROUP_ACTIONS
  const browsers = meta && meta.browsers && meta.browsers.length > 0 ? meta.browsers : FALLBACK_BROWSERS
  const limits = meta ? meta.limits : null
  const reviewLabel = (id: 'original' | 'giveUp'): string => {
    const hit = reviewModes.find((m) => m.id === id)
    return hit ? hit.label : id === 'original' ? '用原图重试' : '放弃等待'
  }
  const oldActionLabel = (id: 'park' | 'keep'): string => {
    const hit = oldGroupActions.find((m) => m.id === id)
    return hit ? hit.label : id === 'park' ? '暂不发布' : '保留旧单另开任务'
  }

  return (
    <div className="ecvk-panel ecsp-panel" data-testid="ecsp-panel">
      <div className="ecvk-card ecsp-card">
        <h3>搜推发布 / 清理（离线演练）</h3>
        <p className="ecvk-notice ecsp-banner" data-testid="ecsp-offline-banner">
          {meta ? meta.banner : FALLBACK_BANNER}
        </p>
        <div className="ecsp-row">
          <span className="ecvk-label">当前店铺：</span>
          <span className="ecvk-chip ecsp-chip" data-testid="ecsp-shop-ref">
            {state ? state.shop : '—'}
          </span>
          <input
            className="ecvk-input ecsp-input"
            data-testid="ecsp-shop-input"
            type="text"
            value={shopInput}
            placeholder="shop-b"
            onChange={(e) => setShopInput(e.target.value)}
          />
          <button
            type="button"
            className="ecvk-btn"
            data-testid="ecsp-shop-switch"
            onClick={handleSwitchShop}
          >
            切换店铺
          </button>
          <button type="button" className="ecvk-btn" data-testid="ecsp-reload" onClick={handleReload}>
            重新读取
          </button>
        </div>
        <p
          className="ecvk-notice ecsp-notice"
          data-testid="ecsp-notice"
          data-code={notice && notice.code ? notice.code : undefined}
        >
          {notice ? notice.text : '就绪'}
        </p>
        {meta ? (
          <p className="ecvk-hint ecsp-hint">
            {`searchpush core 版本 ${meta.version}；${meta.sourceNotice}`}
          </p>
        ) : null}
      </div>

      <div className="ecsp-stack">
        <section className="ecvk-card ecsp-card" data-testid="ecsp-batch-section">
          <h3>批次配置与进度</h3>
          <div className="ecsp-row">
            <label className="ecvk-field ecsp-field">
              <span>批次模式</span>
              <select
                className="ecvk-select ecsp-select"
                data-testid="ecsp-batch-mode"
                value={batchMode}
                onChange={(e) => setBatchMode(e.target.value === 'specified' ? 'specified' : 'all')}
              >
                {batchModes.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="ecvk-field ecsp-field">
              <span>每条图文图片数（3–9）</span>
              <input
                className="ecvk-input ecsp-input"
                data-testid="ecsp-batch-images"
                type="text"
                value={batchImages}
                onChange={(e) => setBatchImages(e.target.value)}
              />
            </label>
            <label className="ecvk-field ecsp-field">
              <span>每商品最多补条数（1–9）</span>
              <input
                className="ecvk-input ecsp-input"
                data-testid="ecsp-batch-max-per-item"
                type="text"
                value={batchMaxPerItem}
                onChange={(e) => setBatchMaxPerItem(e.target.value)}
              />
            </label>
            <label className="ecvk-field ecsp-field">
              <span>本次最多发（留空＝按空位补齐）</span>
              <input
                className="ecvk-input ecsp-input"
                data-testid="ecsp-batch-max-posts"
                type="text"
                value={batchMaxPosts}
                onChange={(e) => setBatchMaxPosts(e.target.value)}
              />
            </label>
            <label className="ecvk-field ecsp-field">
              <span>本批预算/调用上限（选填）</span>
              <input
                className="ecvk-input ecsp-input"
                data-testid="ecsp-batch-budget"
                type="text"
                value={batchBudget}
                onChange={(e) => setBatchBudget(e.target.value)}
              />
            </label>
          </div>
          <label className="ecvk-field ecsp-field">
            <span>指定商品 ID（空格或逗号分隔，仅「指定商品」模式使用）</span>
            <textarea
              className="ecvk-textarea ecsp-textarea"
              data-testid="ecsp-batch-ids"
              value={batchIds}
              placeholder="700001 700002"
              onChange={(e) => setBatchIds(e.target.value)}
            />
          </label>
          <div className="ecsp-row">
            <button
              type="button"
              className="ecvk-btn"
              data-testid="ecsp-batch-save"
              onClick={handleSaveBatch}
            >
              保存批次配置
            </button>
          </div>
          <p
            className="ecvk-notice ecsp-error"
            data-testid="ecsp-batch-error"
            data-code={batchError ? batchError.code : undefined}
          >
            {batchError ? batchError.text : ''}
          </p>

          <div className="ecvk-list ecsp-list" data-testid="ecsp-batch-list">
            {batches.length === 0 ? (
              <p className="ecvk-empty">当前店铺暂无批次</p>
            ) : (
              batches.map((b) => (
                <div
                  key={b.id}
                  className="ecvk-item ecsp-item"
                  data-testid="ecsp-batch-row"
                  data-batch-id={b.id}
                  data-status={b.status}
                >
                  <span>{b.id}</span>
                  <span>{batchStatusLabel(b)}</span>
                  <span>{b.mode === 'specified' ? '指定商品' : '全店在售'}</span>
                  <span>{`图片 ${b.images} 张`}</span>
                  <span>{`每商品上限 ${b.maxPerItem}`}</span>
                  <span>{`最多发 ${b.maxPosts === null ? '按空位补齐' : b.maxPosts}`}</span>
                  <span>{`预算 ${b.budget === null ? '未填' : b.budget}`}</span>
                  <span data-testid="ecsp-batch-progress">
                    {`${b.progress ? b.progress.done : 0} / ${b.progress ? b.progress.total : 0}`}
                  </span>
                  <button
                    type="button"
                    className="ecvk-btn"
                    data-testid="ecsp-batch-plan-btn"
                    onClick={async () => {
                      await handleBatchPlan(b.id)
                    }}
                  >
                    续跑顺序
                  </button>
                  <button
                    type="button"
                    className="ecvk-btn"
                    data-testid="ecsp-batch-pause-btn"
                    onClick={async () => {
                      await handleBatchControl(b.id, 'pause')
                    }}
                  >
                    暂停
                  </button>
                  <button
                    type="button"
                    className="ecvk-btn"
                    data-testid="ecsp-batch-resume-btn"
                    onClick={async () => {
                      await handleBatchControl(b.id, 'resume')
                    }}
                  >
                    继续
                  </button>
                  <button
                    type="button"
                    className="ecvk-btn"
                    data-testid="ecsp-batch-archive-btn"
                    onClick={async () => {
                      await handleBatchControl(b.id, 'archive')
                    }}
                  >
                    归档
                  </button>
                  <button
                    type="button"
                    className="ecvk-btn ecsp-btn"
                    data-kind="danger"
                    data-testid="ecsp-batch-remove-btn"
                    onClick={async () => {
                      await handleBatchRemove(b.id)
                    }}
                  >
                    删除
                  </button>
                </div>
              ))
            )}
          </div>
          <pre className="ecvk-result ecsp-pre" data-testid="ecsp-batch-plan">
            {plan ? plan.lines.join('\n') : '尚未生成续跑顺序'}
          </pre>
        </section>

        <section className="ecvk-card ecsp-card" data-testid="ecsp-review-section">
          <h3>待核对发布</h3>
          <p className="ecvk-hint ecsp-hint" data-testid="ecsp-review-risk-note">
            提交结果不明只回查原帖；两种处理都可能重复发布；重新生图另扣费（另消耗额度）。
          </p>
          <label className="ecvk-check">
            <input
              type="checkbox"
              data-testid="ecsp-review-risk-ack"
              checked={riskAck}
              onChange={(e) => setRiskAck(e.target.checked)}
            />
            我已了解风险：两种处理都可能重复发布，重新生图另扣费
          </label>
          <div className="ecvk-list ecsp-list" data-testid="ecsp-review-list">
            {openReviews.map((r) => (
              <div
                key={r.id}
                className="ecvk-item ecsp-item"
                data-testid="ecsp-review-row"
                data-review-id={r.id}
                data-disposition={r.disposition || ''}
              >
                <span>{r.id}</span>
                <span>{`商品 ${r.item || '—'}`}</span>
                <span>{`原因：${r.reason}`}</span>
                <span className="ecvk-chip ecsp-chip">{dispositionLabel(r.disposition)}</span>
                {r.disposition === null ? (
                  <>
                    <button
                      type="button"
                      className="ecvk-btn"
                      data-testid="ecsp-review-retry-original"
                      onClick={async () => {
                        await handleResolveReview(r.id, 'original')
                      }}
                    >
                      {reviewLabel('original')}
                    </button>
                    <button
                      type="button"
                      className="ecvk-btn"
                      data-testid="ecsp-review-give-up"
                      onClick={async () => {
                        await handleResolveReview(r.id, 'giveUp')
                      }}
                    >
                      {reviewLabel('giveUp')}
                    </button>
                  </>
                ) : null}
              </div>
            ))}
          </div>
          {openReviews.length === 0 ? (
            <p className="ecvk-empty" data-testid="ecsp-review-empty">
              当前店铺没有待核对发布
            </p>
          ) : null}
        </section>

        <section className="ecvk-card ecsp-card" data-testid="ecsp-oldgroup-section">
          <h3>未完成旧图组</h3>
          <div className="ecvk-list ecsp-list" data-testid="ecsp-oldgroup-list">
            {oldGroups.map((g) => (
              <div
                key={g.id}
                className="ecvk-item ecsp-item"
                data-testid="ecsp-oldgroup-row"
                data-group-id={g.id}
                data-status={g.status}
              >
                <span>{g.id}</span>
                <span>{`商品 ${g.item}`}</span>
                <span>{g.label}</span>
                <span className="ecvk-chip ecsp-chip">{oldGroupStatusLabel(g.status)}</span>
                {g.status === 'pending' ? (
                  <>
                    <button
                      type="button"
                      className="ecvk-btn"
                      data-testid="ecsp-oldgroup-park"
                      onClick={async () => {
                        await handleOldGroup(g.id, 'park')
                      }}
                    >
                      {oldActionLabel('park')}
                    </button>
                    <button
                      type="button"
                      className="ecvk-btn"
                      data-testid="ecsp-oldgroup-keep"
                      onClick={async () => {
                        await handleOldGroup(g.id, 'keep')
                      }}
                    >
                      {oldActionLabel('keep')}
                    </button>
                  </>
                ) : null}
              </div>
            ))}
          </div>
          {oldGroups.length === 0 ? (
            <p className="ecvk-empty" data-testid="ecsp-oldgroup-empty">
              当前店铺没有未完成旧图组
            </p>
          ) : null}
        </section>

        <section className="ecvk-card ecsp-card" data-testid="ecsp-prune-section">
          <h3>清理：只读扫描 / 确认 / 删除 / 回查</h3>
          <div className="ecsp-row">
            <label className="ecvk-field ecsp-field">
              <span>年龄天数（1–365）</span>
              <input
                className="ecvk-input ecsp-input"
                data-testid="ecsp-prune-age"
                type="text"
                value={pruneAge}
                onChange={(e) => setPruneAge(e.target.value)}
              />
            </label>
            <label className="ecvk-check">
              <input
                type="checkbox"
                data-testid="ecsp-prune-verify-blocked"
                checked={pruneVerifyBlocked}
                onChange={(e) => setPruneVerifyBlocked(e.target.checked)}
              />
              模拟平台验证中（暂停扫描）
            </label>
            <button
              type="button"
              className="ecvk-btn"
              data-testid="ecsp-prune-scan"
              onClick={handlePruneScan}
            >
              只读扫描素材
            </button>
          </div>
          <label className="ecvk-field ecsp-field">
            <span>素材清单（JSON 数组：item / cid / title / publishedAt / texts）</span>
            <textarea
              className="ecvk-textarea ecsp-textarea"
              data-testid="ecsp-prune-materials"
              value={pruneMaterials}
              placeholder='[{"item":"700001","cid":"cid-1","title":"示例素材","publishedAt":1700000000000,"texts":["非精选"]}]'
              onChange={(e) => setPruneMaterials(e.target.value)}
            />
          </label>
          <div className="ecsp-row">
            <span className="ecvk-chip ecsp-chip" data-testid="ecsp-prune-status" data-status={pruneStatus}>
              {pruneStatusLabel(pruneStatus)}
            </span>
            {scan ? (
              <span
                className="ecvk-chip ecsp-chip"
                data-testid="ecsp-prune-count"
                data-count={String(scan.list.length)}
              >
                {`待核对清单：${scan.list.length} 条`}
              </span>
            ) : null}
          </div>

          <div className="ecvk-list ecsp-list" data-testid="ecsp-prune-preview">
            {scan && scan.status !== 'await_verify'
              ? scan.list.map((it) => (
                  <div
                    key={it.cid}
                    className="ecvk-item ecsp-item"
                    data-testid="ecsp-prune-item"
                    data-cid={it.cid}
                  >
                    <span>{`内容 ID ${it.cid}`}</span>
                    <span>{`商品 ${it.item}`}</span>
                    <span>{`标题 ${it.title || '—'}`}</span>
                    <span>{`标签 ${it.label || '未知'} / 扶持 ${it.support || '未知'}`}</span>
                    <span>{`发布 ${it.ageDays} 天`}</span>
                    <span>{`原因 ${it.reason}`}</span>
                  </div>
                ))
              : null}
          </div>
          {scan && scan.status !== 'await_verify' ? (
            <p className="ecvk-hint ecsp-hint">
              {`扫描共 ${scan.total} 条，未读 ${scan.unread} 条，待删 ${scan.list.length} 条；清单有效至 ${new Date(scan.expiresAt).toLocaleTimeString()}`}
            </p>
          ) : null}

          {scan && scan.status === 'scanned' ? (
            <div className="ecsp-row">
              <label className="ecvk-field ecsp-field">
                <span>核对条数（填写清单条数）</span>
                <input
                  className="ecvk-input ecsp-input"
                  data-testid="ecsp-prune-confirm-count"
                  type="text"
                  value={confirmCount}
                  onChange={(e) => setConfirmCount(e.target.value)}
                />
              </label>
              <button
                type="button"
                className="ecvk-btn"
                data-testid="ecsp-prune-confirm"
                onClick={handlePruneConfirm}
              >
                确认清单条数
              </button>
            </div>
          ) : null}
          <p
            className="ecvk-notice ecsp-error"
            data-testid="ecsp-prune-confirm-error"
            data-code={confirmError ? confirmError.code : undefined}
          >
            {confirmError ? confirmError.text : ''}
          </p>

          {scan && scan.status === 'confirmed' ? (
            <>
              <p className="ecsp-warn" data-testid="ecsp-prune-irreversible-note">
                删除操作不可撤回：确认后仅登记本地删除状态并进入待回查。
              </p>
              <label className="ecvk-check">
                <input
                  type="checkbox"
                  data-testid="ecsp-prune-delete-ack"
                  checked={deleteAck}
                  onChange={(e) => setDeleteAck(e.target.checked)}
                />
                我已确认删除不可撤回
              </label>
              <div className="ecsp-row">
                <button
                  type="button"
                  className="ecvk-btn ecsp-btn"
                  data-kind="danger"
                  data-testid="ecsp-prune-delete"
                  onClick={handlePruneDelete}
                >
                  执行删除（离线登记）
                </button>
              </div>
            </>
          ) : null}
          <p
            className="ecvk-notice ecsp-error"
            data-testid="ecsp-prune-delete-error"
            data-code={deleteError ? deleteError.code : undefined}
          >
            {deleteError ? deleteError.text : ''}
          </p>

          {pending ? (
            <>
              <div className="ecvk-result ecsp-result" data-testid="ecsp-prune-pending">
                {`待回查素材：内容 ID ${pending.cid}（商品 ${pending.item}${pending.title ? '，' + pending.title : ''}）`}
              </div>
              <p className="ecsp-warn" data-testid="ecsp-prune-await-note">
                待回查期间：核对之前不会再删任何素材，请先在千牛侧核对后回报结果。
              </p>
              <div className="ecsp-row">
                <button
                  type="button"
                  className="ecvk-btn"
                  data-testid="ecsp-prune-readback-still"
                  onClick={async () => {
                    await handlePruneReadback(true)
                  }}
                >
                  回查：素材还在
                </button>
                <button
                  type="button"
                  className="ecvk-btn"
                  data-testid="ecsp-prune-readback-gone"
                  onClick={async () => {
                    await handlePruneReadback(false)
                  }}
                >
                  回查：素材已不在
                </button>
              </div>
            </>
          ) : null}
          {readbackResult ? (
            <div
              className="ecvk-result ecsp-result"
              data-testid="ecsp-prune-readback-result"
              data-state={readbackResult.state}
              data-action={readbackResult.action}
            >
              {`回查结果：${readbackResult.state} / ${readbackResult.action} —— ${readbackResult.note}`}
            </div>
          ) : null}
        </section>

        <section className="ecvk-card ecsp-card" data-testid="ecsp-support-section">
          <h3>支持诊断</h3>
          <div className="ecsp-row">
            <label className="ecvk-field ecsp-field">
              <span>任务号</span>
              <input
                className="ecvk-input ecsp-input"
                data-testid="ecsp-diag-task"
                type="text"
                value={diagTaskId}
                placeholder="仅字母数字_-"
                onChange={(e) => setDiagTaskId(e.target.value)}
              />
            </label>
            <label className="ecvk-field ecsp-field">
              <span>错误码</span>
              <input
                className="ecvk-input ecsp-input"
                data-testid="ecsp-diag-code"
                type="text"
                value={diagErrorCode}
                placeholder="如 SP_ERROR"
                onChange={(e) => setDiagErrorCode(e.target.value)}
              />
            </label>
            <label className="ecvk-field ecsp-field">
              <span>控件数量</span>
              <input
                className="ecvk-input ecsp-input"
                data-testid="ecsp-diag-controls"
                type="text"
                value={diagControls}
                placeholder="0"
                onChange={(e) => setDiagControls(e.target.value)}
              />
            </label>
            <label className="ecvk-field ecsp-field">
              <span>回查结果</span>
              <input
                className="ecvk-input ecsp-input"
                data-testid="ecsp-diag-readback"
                type="text"
                value={diagReadback}
                placeholder="如：素材已不在"
                onChange={(e) => setDiagReadback(e.target.value)}
              />
            </label>
            <label className="ecvk-field ecsp-field">
              <span>浏览器类型</span>
              <select
                className="ecvk-select ecsp-select"
                data-testid="ecsp-diag-browser"
                value={diagBrowser}
                onChange={(e) => setDiagBrowser(e.target.value)}
              >
                {browsers.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="ecvk-btn"
              data-testid="ecsp-diag-run"
              onClick={handleDiagnose}
            >
              生成脱敏简报
            </button>
          </div>
          <div className="ecvk-result ecsp-result" data-testid="ecsp-diag-brief">
            <pre className="ecsp-pre" data-testid="ecsp-diag-brief-text">
              {diag ? diag.text : ''}
            </pre>
          </div>
          <p className="ecvk-hint ecsp-hint" data-testid="ecsp-diag-screenshot-note">
            {meta ? meta.screenshotNote : FALLBACK_SCREENSHOT_NOTE}
          </p>
          <div className="ecsp-row">
            <span className="ecvk-chip ecsp-chip" data-testid="ecsp-diag-log-count">
              {`流程记录 ${state ? state.logCount : 0} 条（最近 ${limits ? limits.logDays : 7} 天，最多 ${limits ? limits.logMax : 1200} 条）`}
            </span>
            <button
              type="button"
              className="ecvk-btn"
              data-testid="ecsp-diag-export-logs"
              onClick={handleExportLogs}
            >
              导出流程日志
            </button>
            <button
              type="button"
              className="ecvk-btn ecsp-btn"
              data-kind="danger"
              data-testid="ecsp-clear-history"
              onClick={handleClearHistory}
            >
              清除本店历史任务
            </button>
          </div>
          <p className="ecvk-result ecsp-result" data-testid="ecsp-diag-export-result">
            {exportResult ? `已导出 ${exportResult.count} 条：${exportResult.file}` : '尚未导出日志'}
          </p>
          <p className="ecvk-hint ecsp-hint" data-testid="ecsp-clear-history-note">
            仅清除历史任务记录，保留待核对发布与待回查条目
          </p>
        </section>
      </div>
    </div>
  )
}
