import { useCallback, useEffect, useMemo, useState, type JSX } from 'react'
import { api } from '../api'

/**
 * 自动化脚本编辑器（C65）—— 让普通用户**在界面里**新建 / 改脚本，不用手写 JSON 文件。
 *
 * 三层结构：
 * - 基础信息（id / 名称 / 说明 / 平台 / 起始地址）⇒ 表单
 * - 变量（key / 名称 / 必填 / 默认值 / 占位提示）⇒ 表单行
 * - 步骤（动作 / 描述 / 等待 / 参数）⇒ 表单行 + 参数 JSON 文本
 *
 * 校验在**主进程**做（与运行时同源）：结构、动作白名单、模板变量、fn 语法。
 * 这里只做「参数 JSON 能不能解析」这一层本地快检 + 把主进程的错误原样显示出来。
 *
 * 保存落盘位置：**本地脚本目录**（`automation-scripts`）。内置脚本只读 ⇒ 编辑它等于
 * 「在本地目录存一份副本」，id 建议加 `-copy` 后缀，原脚本不受影响。
 */

/* ---------------- 动作字典（界面侧唯一源） ---------------- */

/** 动作名 → 中文（未知动作原样显示） */
export const AUTOMATION_ACTION_LABELS: Record<string, string> = {
  wait: '等一下',
  click: '点击',
  scroll: '滚动页面',
  waitForNavigation: '等新页面',
  execute: '页面内取数',
  assertPageState: '检查页面状态',
  saveMarkdown: '存为 Markdown'
}

export function actionLabel(action: string): string {
  return AUTOMATION_ACTION_LABELS[action] ?? action
}

/** 新增一步时的默认参数模板（照着填即可） */
export const ACTION_TEMPLATES: Record<
  string,
  { description: string; duration: string; params: Record<string, unknown> }
> = {
  wait: { description: '等页面渲染', duration: '1000', params: {} },
  click: { description: '点击目标', duration: '', params: { target: { selector: '' } } },
  scroll: { description: '滚动页面', duration: '', params: { deltaY: 400 } },
  waitForNavigation: {
    description: '等新页面落地',
    duration: '',
    params: { urlIncludes: '', timeoutMs: 10000 }
  },
  execute: {
    description: '在页面里取数',
    duration: '',
    params: {
      saveAs: 'article',
      fn: '(ctx) => ({ title: ctx.page.title, url: ctx.page.url, contentText: document.body.innerText })'
    }
  },
  assertPageState: {
    description: '确认页面不是错误页',
    duration: '',
    params: { failWhen: [], errorMessage: '', timeoutMs: 3000 }
  },
  saveMarkdown: {
    description: '存成 Markdown 进文件库',
    duration: '',
    params: { inputFrom: 'article', defaultDir: 'snapshots' }
  }
}

/* ---------------- 草稿模型 ---------------- */

export interface EditorVariable {
  key: string
  label: string
  type: string
  required: boolean
  placeholder: string
  defaultValue: string
}

export interface EditorStep {
  action: string
  description: string
  duration: string
  timeout: string
  postWait: string
  paramsText: string
}

export interface EditorDraft {
  id: string
  name: string
  description: string
  platform: string
  startUrl: string
  variables: EditorVariable[]
  steps: EditorStep[]
}

/** 新建脚本的起始模板 */
export function newScriptDraft(): EditorDraft {
  const execParams = ACTION_TEMPLATES.execute?.params ?? {}
  const saveParams = ACTION_TEMPLATES.saveMarkdown?.params ?? {}
  return {
    id: '',
    name: '',
    description: '',
    platform: 'local',
    startUrl: '',
    variables: [
      {
        key: 'url',
        label: '网址',
        type: 'string',
        required: true,
        placeholder: 'https://example.com/article',
        defaultValue: ''
      }
    ],
    steps: [
      { action: 'wait', description: '等页面渲染', duration: '1000', timeout: '', postWait: '', paramsText: '{}' },
      {
        action: 'execute',
        description: '抓标题与正文',
        duration: '',
        timeout: '',
        postWait: '',
        paramsText: JSON.stringify(execParams, null, 2)
      },
      {
        action: 'saveMarkdown',
        description: '存进文件库',
        duration: '',
        timeout: '',
        postWait: '',
        paramsText: JSON.stringify(saveParams, null, 2)
      }
    ]
  }
}

function formatDuration(value: unknown): string {
  if (typeof value === 'number') return String(value)
  if (Array.isArray(value)) return JSON.stringify(value)
  return ''
}

/** 脚本原文 → 表单草稿 */
export function scriptToDraft(raw: Record<string, unknown> | null | undefined): EditorDraft {
  const obj = raw ?? {}
  const variables: EditorVariable[] = Array.isArray(obj.variables)
    ? obj.variables.map((item) => {
        const v = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>
        return {
          key: String(v.key ?? ''),
          label: String(v.label ?? ''),
          type: String(v.type ?? ''),
          required: v.required === true,
          placeholder: String(v.placeholder ?? ''),
          defaultValue: v.default === undefined || v.default === null ? '' : String(v.default)
        }
      })
    : []
  const steps: EditorStep[] = Array.isArray(obj.steps)
    ? obj.steps.map((item) => {
        const s = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>
        const params =
          s.params && typeof s.params === 'object' && !Array.isArray(s.params) ? s.params : {}
        return {
          action: String(s.action ?? 'wait'),
          description: String(s.description ?? ''),
          duration: formatDuration(s.duration),
          timeout: s.timeout === undefined || s.timeout === null ? '' : String(s.timeout),
          postWait: s.postWait === undefined || s.postWait === null ? '' : String(s.postWait),
          paramsText: JSON.stringify(params, null, 2)
        }
      })
    : []
  return {
    id: String(obj.id ?? ''),
    name: String(obj.name ?? ''),
    description: String(obj.description ?? ''),
    platform: String(obj.platform ?? 'local'),
    startUrl: String(obj.startUrl ?? ''),
    variables,
    steps
  }
}

/** 表单草稿 → 脚本 JSON（附本地快检错误） */
export function draftToScript(draft: EditorDraft): {
  script: Record<string, unknown>
  errors: string[]
} {
  const errors: string[] = []
  const variables: Record<string, unknown>[] = []
  draft.variables.forEach((v, i) => {
    const out: Record<string, unknown> = { key: v.key.trim() }
    if (v.label.trim()) out.label = v.label.trim()
    if (v.type.trim()) out.type = v.type.trim()
    if (v.required) out.required = true
    if (v.placeholder.trim()) out.placeholder = v.placeholder.trim()
    if (v.defaultValue.trim()) out.default = v.defaultValue
    if (!v.key.trim()) errors.push(`第 ${i + 1} 个变量没填名字`)
    variables.push(out)
  })

  const steps: Record<string, unknown>[] = []
  draft.steps.forEach((s, i) => {
    const out: Record<string, unknown> = { action: s.action.trim() }
    if (s.description.trim()) out.description = s.description.trim()
    const dur = s.duration.trim()
    if (dur) {
      const num = Number(dur)
      if (Number.isFinite(num)) {
        out.duration = num
      } else {
        try {
          const parsed = JSON.parse(dur) as unknown
          if (Array.isArray(parsed)) out.duration = parsed
          else errors.push(`第 ${i + 1} 步的等待时间要填数字，或像 [800, 1600] 这样的数组`)
        } catch {
          errors.push(`第 ${i + 1} 步的等待时间不是数字，也不是合法的 JSON 数组`)
        }
      }
    }
    const timeout = s.timeout.trim()
    if (timeout) {
      const num = Number(timeout)
      if (Number.isFinite(num)) out.timeout = num
      else errors.push(`第 ${i + 1} 步的超时要是数字`)
    }
    const postWait = s.postWait.trim()
    if (postWait) {
      const num = Number(postWait)
      if (Number.isFinite(num)) out.postWait = num
      else errors.push(`第 ${i + 1} 步的额外等待要是数字`)
    }
    const pt = s.paramsText.trim()
    if (pt) {
      try {
        const parsed = JSON.parse(pt) as unknown
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          errors.push(`第 ${i + 1} 步的参数得是一个 JSON 对象（像 { "selector": "#go" }）`)
        } else {
          out.params = parsed
        }
      } catch (err) {
        errors.push(
          `第 ${i + 1} 步的参数不是合法 JSON：${err instanceof Error ? err.message : String(err)}`
        )
      }
    }
    steps.push(out)
  })

  const script: Record<string, unknown> = {
    id: draft.id.trim(),
    name: draft.name.trim() || draft.id.trim(),
    steps
  }
  if (draft.description.trim()) script.description = draft.description.trim()
  if (draft.platform.trim()) script.platform = draft.platform.trim()
  if (draft.startUrl.trim()) script.startUrl = draft.startUrl.trim()
  if (variables.length > 0) script.variables = variables
  return { script, errors }
}

/* ---------------- 编辑器 ---------------- */

export type AutomationEditorMode = 'new' | 'edit' | 'copy'

export interface AutomationScriptEditorProps {
  mode: AutomationEditorMode
  /** 来源：local = 本地目录（可直接改）；bundled = 内置（只能复制到本地改） */
  origin: 'local' | 'bundled'
  /** 被编辑的脚本 id（copy 模式下用来生成建议 id） */
  scriptId: string
  /** 建议使用的 id（新建时为空；复制内置脚本时为 `xxx-copy`） */
  suggestedId: string
  /** 原脚本 JSON（新建时为空） */
  initialScript: Record<string, unknown> | null
  /** 原脚本文件绝对路径（编辑本地脚本时写回同一个文件） */
  sourceFile: string
  /** 本地脚本目录（告诉用户存哪儿） */
  localDir: string
  onCancel: () => void
  onSaved: (scriptId: string) => void
}

export default function AutomationScriptEditor(props: AutomationScriptEditorProps): JSX.Element {
  const { mode, origin, scriptId, suggestedId, initialScript, sourceFile, localDir, onCancel, onSaved } =
    props
  const [draft, setDraft] = useState<EditorDraft>(() => {
    if (mode === 'new') return newScriptDraft()
    const base = scriptToDraft(initialScript)
    if (mode === 'copy') base.id = suggestedId
    return base
  })
  const [errors, setErrors] = useState<string[]>([])
  const [warnings, setWarnings] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  const idLocked = mode === 'edit'

  const patch = useCallback((next: Partial<EditorDraft>): void => {
    setDraft((prev) => ({ ...prev, ...next }))
  }, [])

  /* 实时校验：参数 JSON 本地快检；其余交主进程（与运行时同源） */
  useEffect(() => {
    const { script, errors: localErrors } = draftToScript(draft)
    if (localErrors.length > 0) {
      setErrors(localErrors)
      setWarnings([])
      return
    }
    let cancelled = false
    const timer = setTimeout(() => {
      void api.automation
        .validate(script)
        .then((res) => {
          if (cancelled) return
          setErrors(res.errors)
          setWarnings(res.warnings)
        })
        .catch((err: unknown) => {
          if (cancelled) return
          setErrors([err instanceof Error ? err.message : String(err)])
        })
    }, 350)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [draft])

  const setVariable = (index: number, next: Partial<EditorVariable>): void => {
    setDraft((prev) => ({
      ...prev,
      variables: prev.variables.map((v, i) => (i === index ? { ...v, ...next } : v))
    }))
  }
  const addVariable = (): void => {
    setDraft((prev) => ({
      ...prev,
      variables: [
        ...prev.variables,
        { key: '', label: '', type: 'string', required: false, placeholder: '', defaultValue: '' }
      ]
    }))
  }
  const removeVariable = (index: number): void => {
    setDraft((prev) => ({
      ...prev,
      variables: prev.variables.filter((_v, i) => i !== index)
    }))
  }

  const setStep = (index: number, next: Partial<EditorStep>): void => {
    setDraft((prev) => ({
      ...prev,
      steps: prev.steps.map((s, i) => (i === index ? { ...s, ...next } : s))
    }))
  }
  const addStep = (action = 'wait'): void => {
    const tpl = ACTION_TEMPLATES[action] ?? ACTION_TEMPLATES.wait
    setDraft((prev) => ({
      ...prev,
      steps: [
        ...prev.steps,
        {
          action,
          description: tpl?.description ?? '',
          duration: tpl?.duration ?? '',
          timeout: '',
          postWait: '',
          paramsText: JSON.stringify(tpl?.params ?? {}, null, 2)
        }
      ]
    }))
  }
  const changeStepAction = (index: number, action: string): void => {
    const tpl = ACTION_TEMPLATES[action]
    setStep(index, {
      action,
      description: tpl?.description ?? '',
      duration: tpl?.duration ?? '',
      paramsText: JSON.stringify(tpl?.params ?? {}, null, 2)
    })
  }
  const removeStep = (index: number): void => {
    setDraft((prev) => ({
      ...prev,
      steps: prev.steps.filter((_s, i) => i !== index)
    }))
  }

  const save = async (): Promise<void> => {
    const { script, errors: localErrors } = draftToScript(draft)
    if (localErrors.length > 0) {
      setErrors(localErrors)
      return
    }
    setSaving(true)
    setSaveError('')
    try {
      // 编辑已有本地脚本 ⇒ 写回同一个文件（文件名未必等于 id）
      const targetFile = mode === 'edit' && origin === 'local' ? sourceFile : ''
      const res = await api.automation.save(script, targetFile)
      if (!res.ok) {
        setErrors(res.errors)
        return
      }
      onSaved(res.id ?? String(script.id ?? ''))
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : String(err))
    } finally {
      setSaving(false)
    }
  }

  const actionOptions = useMemo(() => Object.keys(ACTION_TEMPLATES), [])

  return (
    <div className="auto-ed-mask" data-testid="auto-ed-mask">
      <div className="auto-ed" data-testid="auto-ed">
        <div className="auto-ed-head">
          <h2 className="auto-ed-title">
            {mode === 'new' ? '新建脚本' : mode === 'copy' ? '复制到本地并编辑' : '编辑脚本'}
          </h2>
          <p className="hint auto-ed-sub">
            {mode === 'copy'
              ? '内置脚本是只读的；保存会在本地目录存一份副本，原脚本不变。'
              : `保存后会写到本地脚本目录：${localDir || '（未知）'}`}
          </p>
        </div>

        <div className="auto-ed-body">
          <section className="auto-ed-sec">
            <h3 className="auto-section">基础信息</h3>
            <div className="auto-ed-grid">
              <label className="auto-var">
                <span className="auto-var-label">脚本 ID（唯一）</span>
                <input
                  type="text"
                  data-testid="auto-ed-id"
                  placeholder="my-script"
                  value={draft.id}
                  readOnly={idLocked}
                  onChange={(e) => patch({ id: e.target.value })}
                />
              </label>
              <label className="auto-var">
                <span className="auto-var-label">名称</span>
                <input
                  type="text"
                  data-testid="auto-ed-name"
                  placeholder="给我起个名字"
                  value={draft.name}
                  onChange={(e) => patch({ name: e.target.value })}
                />
              </label>
              <label className="auto-var">
                <span className="auto-var-label">说明</span>
                <input
                  type="text"
                  data-testid="auto-ed-desc"
                  placeholder="这条脚本干什么用"
                  value={draft.description}
                  onChange={(e) => patch({ description: e.target.value })}
                />
              </label>
              <label className="auto-var">
                <span className="auto-var-label">平台</span>
                <input
                  type="text"
                  data-testid="auto-ed-platform"
                  placeholder="local"
                  value={draft.platform}
                  onChange={(e) => patch({ platform: e.target.value })}
                />
              </label>
              <label className="auto-var is-wide">
                <span className="auto-var-label">起始地址（可写 {'{{变量}}'}）</span>
                <input
                  type="text"
                  data-testid="auto-ed-starturl"
                  placeholder="{{url}}"
                  value={draft.startUrl}
                  onChange={(e) => patch({ startUrl: e.target.value })}
                />
              </label>
            </div>
          </section>

          <section className="auto-ed-sec">
            <h3 className="auto-section">
              变量
              <button className="auto-ed-mini" data-testid="auto-ed-var-add" onClick={addVariable}>
                + 加一个变量
              </button>
            </h3>
            {draft.variables.length === 0 ? (
              <p className="hint">没有变量：调用方无法传参。</p>
            ) : (
              <div className="auto-ed-rows">
                {draft.variables.map((v, i) => (
                  <div className="auto-ed-row is-var" key={`var-${i}`} data-testid="auto-ed-var-row">
                    <input
                      type="text"
                      data-testid={`auto-ed-var-key-${i}`}
                      placeholder="变量名 url"
                      value={v.key}
                      onChange={(e) => setVariable(i, { key: e.target.value })}
                    />
                    <input
                      type="text"
                      data-testid={`auto-ed-var-label-${i}`}
                      placeholder="显示名 网址"
                      value={v.label}
                      onChange={(e) => setVariable(i, { label: e.target.value })}
                    />
                    <input
                      type="text"
                      data-testid={`auto-ed-var-default-${i}`}
                      placeholder="默认值"
                      value={v.defaultValue}
                      onChange={(e) => setVariable(i, { defaultValue: e.target.value })}
                    />
                    <label className="auto-ed-check">
                      <input
                        type="checkbox"
                        data-testid={`auto-ed-var-required-${i}`}
                        checked={v.required}
                        onChange={(e) => setVariable(i, { required: e.target.checked })}
                      />
                      必填
                    </label>
                    <button
                      className="auto-ed-mini is-danger"
                      data-testid={`auto-ed-var-del-${i}`}
                      onClick={() => removeVariable(i)}
                    >
                      删
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="auto-ed-sec">
            <h3 className="auto-section">
              步骤
              <button className="auto-ed-mini" data-testid="auto-ed-step-add" onClick={() => addStep('wait')}>
                + 加一步
              </button>
            </h3>
            {draft.steps.length === 0 ? (
              <p className="hint">至少要有一个步骤。</p>
            ) : (
              <div className="auto-ed-rows">
                {draft.steps.map((s, i) => (
                  <div className="auto-ed-row is-step" key={`step-${i}`} data-testid="auto-ed-step-row">
                    <select
                      data-testid={`auto-ed-step-action-${i}`}
                      value={s.action}
                      onChange={(e) => changeStepAction(i, e.target.value)}
                    >
                      {actionOptions.map((a) => (
                        <option key={a} value={a}>
                          {actionLabel(a)}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      data-testid={`auto-ed-step-desc-${i}`}
                      placeholder="这一步在做什么"
                      value={s.description}
                      onChange={(e) => setStep(i, { description: e.target.value })}
                    />
                    <input
                      type="text"
                      data-testid={`auto-ed-step-duration-${i}`}
                      placeholder="等待 1000"
                      value={s.duration}
                      onChange={(e) => setStep(i, { duration: e.target.value })}
                    />
                    <button
                      className="auto-ed-mini is-danger"
                      data-testid={`auto-ed-step-del-${i}`}
                      onClick={() => removeStep(i)}
                    >
                      删
                    </button>
                    <textarea
                      className="auto-ed-params"
                      data-testid={`auto-ed-step-params-${i}`}
                      placeholder='参数 JSON，如 { "target": { "selector": "#go" } }'
                      value={s.paramsText}
                      onChange={(e) => setStep(i, { paramsText: e.target.value })}
                    />
                  </div>
                ))}
              </div>
            )}
          </section>

          {errors.length > 0 ? (
            <div className="auto-ed-errors" data-testid="auto-ed-errors">
              <strong className="auto-issues-title">有 {errors.length} 处要改</strong>
              {errors.map((err, i) => (
                <p className="auto-error" data-testid="auto-ed-error" key={`err-${i}`}>
                  {err}
                </p>
              ))}
            </div>
          ) : (
            <p className="auto-ed-ok" data-testid="auto-ed-ok">
              校验通过，可以保存。
            </p>
          )}

          {warnings.length > 0 ? (
            <div className="auto-ed-warnings" data-testid="auto-ed-warnings">
              {warnings.map((w, i) => (
                <p className="hint" key={`warn-${i}`}>
                  {w}
                </p>
              ))}
            </div>
          ) : null}

          {saveError ? (
            <p className="auto-error" data-testid="auto-ed-save-error">
              {saveError}
            </p>
          ) : null}
        </div>

        <div className="auto-ed-foot">
          <button data-testid="auto-ed-cancel" onClick={onCancel}>
            取消
          </button>
          <button
            className="primary auto-btn"
            data-testid="auto-ed-save"
            disabled={saving || errors.length > 0}
            onClick={() => void save()}
          >
            {saving ? '保存中…' : '保存到本地目录'}
          </button>
        </div>
      </div>
    </div>
  )
}
