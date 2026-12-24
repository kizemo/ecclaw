import {
  checkReport,
  defaultExportsDir,
  defaultReportsDir,
  exportReport,
  generateReport,
  listReports,
  loadReportCore,
  readReport,
  readTableFile,
  remapReport
} from './report-runner'
import type {
  EcommerceReport,
  EcommerceReportSummary,
  EcommerceReportsChanged,
  EcommerceReportsOutcome
} from '../../../shared/types'

/**
 * E9：电商经营报告工作台 · 面板 IPC 落地层。
 *
 * - 业务错误一律转 { ok:false, code, message }，不跨 IPC 抛；
 * - 全程纯本地：只读用户本机导出的 xlsx/csv，不联网、不调用模型；
 * - 报告字段映射预览复用核心 detectMapping / buildDataset。
 */

const NOTICE =
  '纯本地确定性计算：不联网取数、不调用模型、不接入任何第三方账号；字段自动识别 + 可人工校正，缺失字段一律标注「数据不足」，不做估算；每个指标标注来源行号。'

function errorOf(err: unknown): { code: string; message: string } {
  const e = err as { code?: string; message?: string } | null
  return {
    code: e && e.code ? String(e.code) : 'REPORT_ERROR',
    message: e && e.message ? String(e.message) : String(err)
  }
}

function fail(err: unknown): EcommerceReportsOutcome {
  const e = errorOf(err)
  return { ok: false, code: e.code, message: e.message }
}

/**
 * 报告核心 `resources/ecommerce/reports/report-core.cjs` 是无类型声明的 JS，
 * 运行器统一以 `Plain`（Record<string, any>）透传；这里在 IPC 边界做一次显式收敛，
 * 让共享契约的类型能落到渲染层。**不改变任何运行时行为**（纯类型层动作）。
 */
function toReport(value: unknown): EcommerceReport {
  return value as EcommerceReport
}

function toSummaries(value: unknown): EcommerceReportSummary[] {
  return value as EcommerceReportSummary[]
}

function toChanged(value: unknown): EcommerceReportsChanged[] {
  return value as EcommerceReportsChanged[]
}

export function reportsMeta(): EcommerceReportsOutcome {
  try {
    const core = loadReportCore()
    return {
      ok: true,
      meta: {
        schema: String(core.SCHEMA),
        types: core.REPORT_TYPES,
        roles: core.ROLES,
        fields: core.FIELDS,
        insufficientText: String(core.INSUFFICIENT),
        notice: NOTICE,
        dirs: { reportsDir: defaultReportsDir(), exportsDir: defaultExportsDir() }
      }
    }
  } catch (err) {
    return fail(err)
  }
}

export function reportsList(): EcommerceReportsOutcome {
  try {
    const result = listReports()
    return { ok: true, reports: toSummaries(result.reports), reportsDir: result.reportsDir }
  } catch (err) {
    return fail(err)
  }
}

export function reportsRead(reportId: string): EcommerceReportsOutcome {
  try {
    const result = readReport(String(reportId ?? ''))
    return {
      ok: true,
      report: toReport(result.report),
      stale: result.stale,
      changed: toChanged(result.changed),
      reportId: String(result.report.reportId || ''),
      reportsDir: result.reportsDir
    }
  } catch (err) {
    return fail(err)
  }
}

export function reportsReadTable(input: Record<string, any>): EcommerceReportsOutcome {
  try {
    const core = loadReportCore()
    const table = readTableFile(String((input && input.path) || ''))
    const detected = core.detectMapping(table.columns) as {
      mapping: Record<string, string | null>
      unmapped: string[]
      matchedCount: number
    }
    return {
      ok: true,
      table,
      mapping: detected.mapping,
      unmapped: detected.unmapped,
      matchedCount: detected.matchedCount
    }
  } catch (err) {
    return fail(err)
  }
}

export function reportsPreviewMapping(input: Record<string, any>): EcommerceReportsOutcome {
  try {
    const core = loadReportCore()
    const role = String((input && input.role) || '')
    const columns = Array.isArray(input && input.columns) ? input.columns : []
    const mapping = input && input.mapping && typeof input.mapping === 'object' ? input.mapping : null
    const ds = core.buildDataset({
      role,
      name: (input && input.name) || '预览',
      columns,
      rows: [],
      mapping
    }) as {
      mapping: Record<string, string | null>
      unmapped: string[]
      missingFields: string[]
    }
    return {
      ok: true,
      mapping: ds.mapping,
      unmapped: ds.unmapped,
      missingFields: ds.missingFields
    }
  } catch (err) {
    return fail(err)
  }
}

export function reportsGenerate(input: Record<string, any>): EcommerceReportsOutcome {
  try {
    const result = generateReport((input || {}) as any)
    return {
      ok: true,
      report: toReport(result.report),
      reportId: String(result.report.reportId || ''),
      stale: result.stale,
      changed: toChanged(result.changed),
      reportsDir: result.reportsDir
    }
  } catch (err) {
    return fail(err)
  }
}

export function reportsRemap(reportId: string, input: Record<string, any>): EcommerceReportsOutcome {
  try {
    const result = remapReport(String(reportId ?? ''), (input || {}) as any)
    return {
      ok: true,
      report: toReport(result.report),
      reportId: String(result.report.reportId || ''),
      stale: result.stale,
      changed: toChanged(result.changed),
      reportsDir: result.reportsDir
    }
  } catch (err) {
    return fail(err)
  }
}

export function reportsCheck(reportId: string): EcommerceReportsOutcome {
  try {
    const result = checkReport(String(reportId ?? ''))
    return {
      ok: true,
      reportId: result.reportId,
      stale: result.stale,
      changed: toChanged(result.changed),
      fingerprint: result.fingerprint,
      reportsDir: result.reportsDir
    }
  } catch (err) {
    return fail(err)
  }
}

export function reportsExport(reportId: string, format?: string): EcommerceReportsOutcome {
  try {
    const result = exportReport(String(reportId ?? ''), format)
    return {
      ok: true,
      exported: result,
      reportId: String(reportId ?? ''),
      exportsDir: defaultExportsDir()
    }
  } catch (err) {
    return fail(err)
  }
}
