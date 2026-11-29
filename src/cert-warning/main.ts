/**
 * 证书警告内部页（第一百五十三阶段 · C8，对齐达笔 browser-cert-warning）。
 *
 * 由主进程在 did-fail-load 收到 ERR_CERT_* 时 loadURL 到本页，查询参数：
 *   url  = 原始失败 URL（仅供主进程回跳）
 *   host = hostname
 *   code = did-fail-load 的 errorDescription 原文（如 ERR_CERT_AUTHORITY_INVALID）
 *
 * 文案逐字照抄达笔（docs/relay/stage-1-c8-inventory.md §1.1）；
 * 所有来自查询参数的文本一律走 textContent，绝不拼 innerHTML。
 */

declare global {
  interface Window {
    __certWarning?: { proceed: () => void; goBack: () => void }
  }
}

const MESSAGES: Record<string, string> = {
  ERR_CERT_AUTHORITY_INVALID: '该网站的安全证书不受信任 —— 由未知机构签发,或为自签名证书。',
  ERR_CERT_COMMON_NAME_INVALID: '该网站的安全证书与所访问的域名不匹配。',
  ERR_CERT_DATE_INVALID: '该网站的安全证书已过期,或本机系统时间不正确。',
  ERR_CERT_REVOKED: '该网站的安全证书已被签发机构吊销。',
  ERR_CERT_WEAK_SIGNATURE_ALGORITHM: '该网站的安全证书使用了已不再安全的签名算法。',
  ERR_CERT_INVALID: '该网站发送了无法识别或无效的安全证书。'
}

const DEFAULT_MESSAGE = '该网站的安全证书存在问题,无法验证其身份。'

function readParams(): { url: string; host: string; code: string } {
  const p = new URLSearchParams(location.search)
  return { url: p.get('url') ?? '', host: p.get('host') ?? '', code: p.get('code') ?? '' }
}

function button(testId: string, className: string, text: string, onClick: () => void): HTMLButtonElement {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = `cw-btn ${className}`.trim()
  b.setAttribute('data-testid', testId)
  b.textContent = text
  b.addEventListener('click', onClick)
  return b
}

function render(): void {
  const root = document.getElementById('root')
  if (!root) return
  const { host, code } = readParams()
  const hostLabel = host || '此网站'
  const message = MESSAGES[code] || DEFAULT_MESSAGE

  root.textContent = ''

  const card = document.createElement('section')
  card.className = 'cw-card'

  const title = document.createElement('h1')
  title.className = 'cw-title'
  title.textContent = '您的连接不是私密连接'
  card.appendChild(title)

  const msg = document.createElement('p')
  msg.className = 'cw-msg'
  msg.textContent = message
  card.appendChild(msg)

  const codeLine = document.createElement('p')
  codeLine.className = 'cw-code'
  codeLine.setAttribute('data-testid', 'cert-warning-code')
  codeLine.textContent = `NET::${code || 'ERR_CERT_INVALID'}`
  card.appendChild(codeLine)

  const actions = document.createElement('div')
  actions.className = 'cw-actions'

  const back = button('cert-warning-back', 'cw-btn-primary', '返回安全连接', () => {
    window.__certWarning?.goBack()
  })
  actions.appendChild(back)
  card.appendChild(actions)

  const details = document.createElement('div')
  details.className = 'cw-details'
  details.hidden = true

  const note = document.createElement('p')
  note.className = 'cw-detail-note'
  note.textContent = `${hostLabel} 的证书无法验证。继续前往可能让你的数据暴露给攻击者。`
  details.appendChild(note)

  const proceed = button('cert-warning-proceed', 'cw-btn-danger', `继续前往 ${hostLabel}(不安全)`, () => {
    window.__certWarning?.proceed()
  })
  details.appendChild(proceed)
  card.appendChild(details)

  const advanced = button('cert-warning-advanced', 'cw-btn-link', '高级', () => {
    details.hidden = !details.hidden
  })
  actions.appendChild(advanced)

  root.appendChild(card)
}

render()

export {}