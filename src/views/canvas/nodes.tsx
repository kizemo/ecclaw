import { useEffect, useState, type JSX } from 'react'
import type { NodeProps } from '@xyflow/react'
import { api, type CanvasNodeData } from '../../api'

/**
 * 画布节点组件（第八十八阶段）。
 *
 * 色值一律走 src/styles.css 里的 CSS 变量（渲染侧 .tsx 零裸 hex 不变量）。
 * 图片节点只拿到 mediaCode 引用，真实图片运行时再向主进程要 data URL。
 */

/** 文本节点（多行文案，中文友好） */
export function CanvasTextNode({ data, selected }: NodeProps): JSX.Element {
  const d = data as CanvasNodeData
  return (
    <div
      className={`cnode cnode-text${selected ? ' is-sel' : ''}`}
      data-testid="canvas-node-text"
    >
      <div className="cnode-head">{d.title || '文本'}</div>
      <div className="cnode-body">{d.text || ''}</div>
    </div>
  )
}

/** 图片节点（媒体引用 → 运行时向主进程要 data URL） */
export function CanvasImageNode({ data, selected }: NodeProps): JSX.Element {
  const d = data as CanvasNodeData
  const [src, setSrc] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let alive = true
    if (!d.mediaCode) {
      setSrc(null)
      return
    }
    setFailed(false)
    void api.canvas.mediaData(d.mediaCode).then((url) => {
      if (!alive) return
      setSrc(url)
      if (!url) setFailed(true)
    })
    return () => {
      alive = false
    }
  }, [d.mediaCode])

  return (
    <div
      className={`cnode cnode-image${selected ? ' is-sel' : ''}`}
      data-testid="canvas-node-image"
    >
      {src ? (
        <img className="cnode-img" src={src} alt={d.title || '图片'} draggable={false} />
      ) : (
        <div className="cnode-img-missing">{failed ? '图片读不到' : '加载中…'}</div>
      )}
      {d.title ? <div className="cnode-head">{d.title}</div> : null}
    </div>
  )
}

/** 分组容器（可装子节点） */
export function CanvasGroupNode({ data, selected }: NodeProps): JSX.Element {
  const d = data as CanvasNodeData
  return (
    <div
      className={`cnode cnode-group${selected ? ' is-sel' : ''}`}
      data-testid="canvas-node-group"
    >
      <span className="cnode-group-label">{d.title || '分组'}</span>
    </div>
  )
}
