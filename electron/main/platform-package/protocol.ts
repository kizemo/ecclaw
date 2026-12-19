/**
 * 平台技能包（platform-package）同构最小协议 —— 形状判定（零 IO）。
 *
 * 协议来源（详见 docs/relay/stage-1-c55-inventory.md）：
 *   §1  达笔 3.0.28 平台包协议的一手取证（manifest 9 键 / pages 四键 / 注册表 match[]）
 *   §4.1 ecclaw 侧同构最小规范
 *   §4.2 与达笔的差异表
 *
 * 与达笔的刻意差异（ecclaw 侧）：
 *   1) match / matchPriority 放 manifest（达笔放在根注册表 index.json）；
 *      注册表仍然优先 —— 由 loader.ts 解析成最终生效的 matchPatterns。
 *   2) pages[].actions / pages[].automationActions 是 **ecclaw 侧的声明式能力镜像**：
 *      达笔的能力表只存在于 runtime.cjs 的页面对象里，宿主必须执行包才能拿到；
 *      ecclaw 要让「站点匹配 → 挂载动作集合」是**纯函数**，故把能力 id 声明在 manifest。
 *      双表口径（automationActions ⊆ actions）与达笔 resolveStrategyAutomationAction 一致：
 *      只登记单表 = 动作不生效。
 *   3) sites 是站点**种类**（taobao / tmall），仅展示元数据，**永不参与匹配**
 *      （ecclaw 既有 platform-packages.ts 曾把 sites 当域名用，是语义错，见 §3.3）。
 */

export const PACKAGE_PROTOCOL_VERSION = 1

/** 协议告警级别：error = 包不可用；warning = 可用但缺件。 */
export type PackageIssueSeverity = 'error' | 'warning'

export interface PackageIssue {
  code: string
  severity: PackageIssueSeverity
  detail: string
}

/** 页面声明（manifest.pages[] 的一项）。 */
export interface PackagePageSpec {
  id: string
  path: string
  type?: string
  docs?: string
  /** 页面动作能力 id（agent 可见的 capability 名），形如 taobao.product.exportSkuList */
  actions?: string[]
  /** 需要「准备」阶段的能力 id；必须是 actions 的子集（双表口径） */
  automationActions?: string[]
}

/** 包清单（manifest.json 的最小同构形状）。 */
export interface PackageManifestV1 {
  schemaVersion: number
  packageId: string
  displayName: string
  version: string
  platform?: string
  /** 站点种类（展示元数据，永不参与匹配） */
  sites?: string[]
  /** 主机匹配模式（apex / *.apex / 精确主机 / 中段通配） */
  match?: string[]
  /** 匹配优先级；缺省或非有限数一律按 0 处理 */
  matchPriority?: number
  pages?: PackagePageSpec[]
  minClientVersion?: string
  runtime?: string
  description?: string
}

export interface PackageManifestCheck {
  ok: boolean
  manifest?: PackageManifestV1
  issues: PackageIssue[]
}

/** 包 id：宿主侧校验口径（达笔为 ^[a-zA-Z0-9_-]+$） */
export const PACKAGE_ID_RE = /^[a-zA-Z0-9_-]+$/
/** 严格 semver */
export const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/
/** 能力 id：点分三段 <命名空间>.<域>.<动作>（达笔实测形态，如 taobao.product.collectReviews） */
export const CAPABILITY_ID_RE = /^[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+){2}$/

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function nonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

/**
 * 校验一份包清单（吃已读入的 JSON 对象，零 IO）。
 * fail-closed：任何 error 级问题都让 ok = false，调用方不得挂载该包。
 */
export function validatePackageManifest(raw: unknown): PackageManifestCheck {
  const issues: PackageIssue[] = []
  const push = (code: string, severity: PackageIssueSeverity, detail: string): void => {
    issues.push({ code, severity, detail })
  }

  if (!isPlainObject(raw)) {
    push('manifest_not_object', 'error', 'manifest 不是对象')
    return { ok: false, issues }
  }

  const schemaVersion = raw.schemaVersion
  if (schemaVersion !== PACKAGE_PROTOCOL_VERSION) {
    push('schema_version_unsupported', 'error', `schemaVersion=${String(schemaVersion)}，期望 ${PACKAGE_PROTOCOL_VERSION}`)
  }

  const packageId = raw.packageId
  if (!nonEmptyString(packageId)) {
    push('package_id_missing', 'error', 'packageId 缺失或为空')
  } else if (!PACKAGE_ID_RE.test(packageId)) {
    push('package_id_invalid', 'error', `packageId=${packageId} 不匹配 ${PACKAGE_ID_RE}`)
  }

  if (!nonEmptyString(raw.displayName)) {
    push('display_name_missing', 'error', 'displayName 缺失或为空')
  }

  if (!nonEmptyString(raw.version)) {
    push('version_missing', 'error', 'version 缺失或为空')
  } else if (!SEMVER_RE.test(raw.version)) {
    push('version_not_semver', 'error', `version=${raw.version} 不是严格 semver`)
  }

  if (raw.platform !== undefined && !nonEmptyString(raw.platform)) {
    push('platform_invalid', 'error', 'platform 必须是非空字符串')
  }

  if (raw.sites !== undefined) {
    if (!Array.isArray(raw.sites) || raw.sites.some((s) => typeof s !== 'string')) {
      push('sites_invalid', 'error', 'sites 必须是字符串数组')
    }
  }

  if (raw.match !== undefined) {
    if (!Array.isArray(raw.match) || raw.match.some((p) => !nonEmptyString(p))) {
      push('match_invalid', 'error', 'match 必须是非空字符串数组')
    }
  }

  if (raw.matchPriority !== undefined && !Number.isFinite(raw.matchPriority)) {
    push('match_priority_invalid', 'error', `matchPriority=${String(raw.matchPriority)} 非有限数（缺省按 0 处理）`)
  }

  if (raw.minClientVersion !== undefined && !nonEmptyString(raw.minClientVersion)) {
    push('min_client_version_invalid', 'error', 'minClientVersion 必须是非空字符串')
  }

  if (raw.runtime !== undefined && !nonEmptyString(raw.runtime)) {
    push('runtime_invalid', 'error', 'runtime 必须是非空字符串')
  }

  const pages: PackagePageSpec[] = []
  if (raw.pages !== undefined) {
    if (!Array.isArray(raw.pages)) {
      push('pages_invalid', 'error', 'pages 必须是数组')
    } else {
      raw.pages.forEach((page, index) => {
        if (!isPlainObject(page)) {
          push('page_not_object', 'error', `pages[${index}] 不是对象`)
          return
        }
        if (!nonEmptyString(page.id)) {
          push('page_id_missing', 'error', `pages[${index}].id 缺失或为空`)
          return
        }
        if (!nonEmptyString(page.path)) {
          push('page_path_missing', 'error', `pages[${index}].path 缺失或为空`)
          return
        }
        if (page.type !== undefined && !nonEmptyString(page.type)) {
          push('page_type_invalid', 'error', `pages[${index}].type 必须是非空字符串`)
        }
        if (page.docs !== undefined && !nonEmptyString(page.docs)) {
          push('page_docs_invalid', 'error', `pages[${index}].docs 必须是非空字符串`)
        }
        const actions = readCapabilityList(page.actions, `pages[${index}].actions`, push)
        const automationActions = readCapabilityList(
          page.automationActions,
          `pages[${index}].automationActions`,
          push
        )
        for (const capability of automationActions) {
          if (!actions.includes(capability)) {
            push(
              'action_missing_handler',
              'error',
              `pages[${index}] 能力 ${capability} 只登记在 automationActions，缺 actions 处理器（双表口径）`
            )
          }
        }
        if (page.docs === undefined) {
          push('page_docs_missing', 'warning', `pages[${index}]（${page.id}）未声明站点知识文档`)
        }
        pages.push({
          id: page.id,
          path: page.path,
          type: page.type as string | undefined,
          docs: page.docs as string | undefined,
          actions,
          automationActions
        })
      })
    }
  }

  const hasError = issues.some((issue) => issue.severity === 'error')

  // 清单即便有 error 也照样归一化返回：调用方（loader）要能继续把 docs / runtime
  // 指针一并查完，把**全部**缺陷一次报全，而不是只报第一个。
  const manifest: PackageManifestV1 = {
    schemaVersion: PACKAGE_PROTOCOL_VERSION,
    packageId: raw.packageId as string,
    displayName: raw.displayName as string,
    version: raw.version as string,
    platform: raw.platform as string | undefined,
    sites: raw.sites as string[] | undefined,
    match: raw.match as string[] | undefined,
    matchPriority: raw.matchPriority as number | undefined,
    pages,
    minClientVersion: raw.minClientVersion as string | undefined,
    runtime: raw.runtime as string | undefined,
    description: raw.description as string | undefined
  }
  return { ok: !hasError, manifest, issues }
}

function readCapabilityList(
  value: unknown,
  label: string,
  push: (code: string, severity: PackageIssueSeverity, detail: string) => void
): string[] {
  if (value === undefined) return []
  if (!Array.isArray(value) || value.some((v) => !nonEmptyString(v))) {
    push('capability_list_invalid', 'error', `${label} 必须是非空字符串数组`)
    return []
  }
  const list = value as string[]
  const seen = new Set<string>()
  for (const capability of list) {
    if (!CAPABILITY_ID_RE.test(capability)) {
      push('capability_id_invalid', 'error', `${label} 的能力 id ${capability} 不是点分三段形态`)
      continue
    }
    if (seen.has(capability)) {
      push('capability_duplicated', 'warning', `${label} 的能力 id ${capability} 重复`)
      continue
    }
    seen.add(capability)
  }
  return [...seen]
}
