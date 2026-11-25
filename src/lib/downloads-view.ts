import type { HostDownloadItem } from '../../electron/shared/types'
import {
  historyDateLabel,
  historyDayKey,
  historyDayPrefix
} from './history-view'

/**
 * 下载内容页的纯逻辑（第一百二十二阶段 · 对齐达笔 browser-downloads 页）。
 *
 * 全部函数**无 DOM / 无 electron 依赖** → 可在纯 node 里直接 require 做秒级自测。
 * 日期分组 / 高亮复用 history-view（达笔两页同族组件）。
 */

/** 下载页的一行（与主进程 HostDownloadItem 同形） */
export type DownloadRow = HostDownloadItem

/** 按天分组后的一组（与 HistoryGroup 同构，锚时间 = startedAt） */
export interface DownloadGroup {
  key: string
  /** 今天 / 昨天（其余为空） */
  prefix: string
  /** 组标题：`YYYY年M月D日星期X` */
  date: string
  items: DownloadRow[]
}

/**
 * 按天分组（达笔 browser-downloads 同款：今天/昨天前缀 + 日期标题）。
 * 时间锚 = 开始时间 startedAt（达笔按 startedAt 排序）；相邻同 key 归一组。
 */
export function groupDownloadsByDay(rows: DownloadRow[], now = Date.now()): DownloadGroup[] {
  const groups: DownloadGroup[] = []
  for (const row of rows) {
    const key = historyDayKey(row.startedAt)
    const last = groups[groups.length - 1]
    if (last && last.key === key) {
      last.items.push(row)
      continue
    }
    groups.push({
      key,
      prefix: historyDayPrefix(row.startedAt, now),
      date: historyDateLabel(row.startedAt),
      items: [row]
    })
  }
  return groups
}

/** 按查询词过滤（文件名 / 来源域名 / 下载地址 小写包含） */
export function filterDownloadRows(rows: DownloadRow[], query: string): DownloadRow[] {
  const q = (query ?? '').trim().toLowerCase()
  if (!q) return rows
  return rows.filter(
    (r) =>
      r.filename.toLowerCase().includes(q) ||
      (r.sourcePageDomain ?? '').toLowerCase().includes(q) ||
      (r.url ?? '').toLowerCase().includes(q)
  )
}

/**
 * 人话字节数（1024 进制）：<10 保留 1 位小数、≥10 取整；0 → '0 B'。
 * 自测钉死：512→'512 B'、1536→'1.5 KB'、3MiB→'3 MB'。
 */
export function humanSize(bytes: number): string {
  const n = Number.isFinite(bytes) && bytes > 0 ? bytes : 0
  const units = ['B', 'KB', 'MB', 'GB']
  let v = n
  let i = 0
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024
    i += 1
  }
  if (i === 0) return `${Math.floor(v)} ${units[i]}`
  // 整数值不带小数；<10 保留 1 位小数；≥10 取整（floor，不虚报进度）
  const text = Number.isInteger(v) ? String(v) : v < 10 ? v.toFixed(1) : String(Math.floor(v))
  return `${text} ${units[i]}`
}

/** 完成度（0–100 取整）；totalBytes<=0（大小未知）→ null */
export function downloadPercent(row: DownloadRow): number | null {
  if (!(row.totalBytes > 0)) return null
  return Math.min(100, Math.floor((row.receivedBytes / row.totalBytes) * 100))
}

/**
 * 行状态文案（对齐达笔：已完成带大小、下载中带进度、大小未知兜底）。
 */
export function downloadStatusText(row: DownloadRow): string {
  switch (row.state) {
    case 'completed':
      return `${row.totalBytes > 0 ? humanSize(row.totalBytes) : '大小未知'} · 已完成`
    case 'cancelled':
      return '已取消'
    case 'interrupted':
      return '已中断'
    case 'progressing': {
      const pct = downloadPercent(row)
      return pct !== null
        ? `${pct}% · ${humanSize(row.receivedBytes)} / ${humanSize(row.totalBytes)}`
        : `下载中 · ${humanSize(row.receivedBytes)}`
    }
    default:
      return row.state
  }
}
