/**
 * 第一百一十七阶段：书签操作纯函数（**无 DOM 依赖** → node 里可直接 require 做秒级自测）。
 *
 * 对齐达笔 `bookmark-ctx` / `bookmark-menu` 动作全集（探针取证见 handoff §2）：
 *   - 「打开所有书签(N)」：递归收集该文件夹（含所有子文件夹）里的书签 URL
 *   - 「修改…」：改名称 / 改网址
 *   - 「在新标签页中打开」：URL 合法性判定（只认 http/https，与 phase116 导入口径一致）
 */

export interface BookmarkLike {
  title: string
  url: string
  /** 所属文件夹 id（缺省 = 书签栏根） */
  folderId?: string
}

export interface BookmarkFolderLike {
  id: string
  title: string
  parentId?: string
}

/** 收集 folderId 及其全部子孙文件夹的 id（含自身） */
export function collectFolderIds(folders: BookmarkFolderLike[], folderId: string): string[] {
  const ids = new Set<string>([folderId])
  let grew = true
  while (grew) {
    grew = false
    for (const f of folders) {
      if (f.parentId && ids.has(f.parentId) && !ids.has(f.id)) {
        ids.add(f.id)
        grew = true
      }
    }
  }
  return [...ids]
}

/** 文件夹内书签 URL（递归含子文件夹；顺序 = 书签表原序） */
export function collectFolderBookmarkUrls(
  folders: BookmarkFolderLike[],
  bookmarks: BookmarkLike[],
  folderId: string
): string[] {
  const ids = new Set(collectFolderIds(folders, folderId))
  return bookmarks.filter((b) => b.folderId !== undefined && ids.has(b.folderId)).map((b) => b.url)
}

/** 文件夹内书签数（达笔「打开所有书签(N)」的 N） */
export function countFolderBookmarks(
  folders: BookmarkFolderLike[],
  bookmarks: BookmarkLike[],
  folderId: string
): number {
  return collectFolderBookmarkUrls(folders, bookmarks, folderId).length
}

/** 只认 http/https（与 phase116 导入口径一致） */
export function isHttpBookmarkUrl(value: string): boolean {
  const v = value.trim()
  if (!v) return false
  try {
    const parsed = new URL(v)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * 提交「修改…」：按 url 定位并改标题 / 改网址（folderId 保持不变）。
 * 空标题回落原标题；空网址回落原网址（不允许把书签改成空地址）。
 * 目标不存在时原样返回。
 */
export function applyBookmarkEdit(
  bookmarks: BookmarkLike[],
  url: string,
  patch: { title: string; url: string }
): BookmarkLike[] {
  const nextTitle = patch.title.trim()
  const nextUrl = patch.url.trim()
  let changed = false
  const next = bookmarks.map((b) => {
    if (b.url !== url) return b
    const title = nextTitle || b.title
    const u = nextUrl || b.url
    if (title === b.title && u === b.url) return b
    changed = true
    return b.folderId !== undefined ? { title, url: u, folderId: b.folderId } : { title, url: u }
  })
  return changed ? next : bookmarks
}
