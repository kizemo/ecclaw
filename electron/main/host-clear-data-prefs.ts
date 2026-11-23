import fs from 'node:fs'
import path from 'node:path'
import { paths } from './paths'
import {
  DEFAULT_CLEAR_DATA_PREFS,
  normalizeClearDataPrefs,
  type ClearDataPrefs
} from '../shared/clear-data'

/**
 * 「删除浏览数据」的偏好存储（第一百一十九阶段 · 对齐达笔 browser-clear-data-prefs.json）。
 *
 * 达笔铁证（`C:/Temp/ecclaw-verify/phase119-probe{,2}.cjs`，达笔 asar 362 个 js）：
 *   - 落盘位置 `paths.openclawStateDir()/browser-clear-data-prefs.json`（与 browser-history.json 同级）；
 *     ecclaw 同款落 `<openclawStateDir>/host-clear-data-prefs.json`（与 host-history.json 同风格）；
 *   - 读：文件缺失 / JSON 坏了 / 字段不合法 → 一律回落缺省（达笔 `isValidPrefs` 全字段校验）；
 *   - 写：`.tmp` + `rename` 原子替换，写失败不抛；
 *   - **只在用户点「删除数据」时落盘**（达笔 `clearBrowsingData` 开头 `clearDataPrefs.set({...})`）；
 *     取消弹窗不写 → 「取消」不会污染下次打开的初始状态。
 *
 * 红线：
 *   - 只存勾选状态 / 时间范围 / Cookie 范围（**不存站点、不存任何浏览内容**）；
 *   - 读坏文件不抛（回缺省），写失败不抛（偏好丢失只是回到缺省）。
 */

/** 偏好文件路径 */
export function hostClearDataPrefsFile(): string {
  return path.join(paths.openclawStateDir(), 'host-clear-data-prefs.json')
}

/** 读偏好：文件缺失 / 坏了 / 字段不合法 → 缺省 */
export function loadHostClearDataPrefs(): ClearDataPrefs {
  try {
    const raw = fs.readFileSync(hostClearDataPrefsFile(), 'utf8')
    return normalizeClearDataPrefs(JSON.parse(raw))
  } catch {
    return { ...DEFAULT_CLEAR_DATA_PREFS }
  }
}

/** 写偏好（原子替换；失败不抛） */
export function saveHostClearDataPrefs(prefs: ClearDataPrefs): void {
  try {
    const file = hostClearDataPrefsFile()
    fs.mkdirSync(path.dirname(file), { recursive: true })
    const payload = normalizeClearDataPrefs(prefs)
    const tmp = `${file}.tmp`
    fs.writeFileSync(tmp, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
    fs.renameSync(tmp, file)
  } catch {
    /* 落盘失败不抛：偏好只是初始状态，回缺省即可 */
  }
}
