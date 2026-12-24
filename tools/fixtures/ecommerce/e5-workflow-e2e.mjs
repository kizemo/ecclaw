// E5 创作工作流 mock 端到端（无真实外呼、无网络）
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire, registerHooks } from 'node:module'

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'electron') {
      return {
        url: 'data:text/javascript,' + encodeURIComponent("export const app = { getPath: () => 'C:/Temp/ecclaw-verify/selftest-user-data', getAppPath: () => process.cwd() }"),
        shortCircuit: true
      }
    }
    if ((specifier.startsWith('./') || specifier.startsWith('../')) && !/\.[a-z]+$/i.test(specifier)) {
      try { return nextResolve(`${specifier}.ts`, context) } catch { /* default */ }
    }
    return nextResolve(specifier, context)
  }
})

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '../../..')
const require = createRequire(import.meta.url)
const VERIFY = process.env.ECCLAW_VERIFY_DIR || 'C:/Temp/ecclaw-verify'
const OUT = path.join(VERIFY, 'e5-check')

const workflow = require(path.join(ROOT, 'resources/ecommerce/core/creative-workflow.cjs'))
const fact = require(path.join(ROOT, 'resources/ecommerce/core/fact-guard.cjs'))
const video = require(path.join(ROOT, 'resources/ecommerce/core/video-studio.cjs'))
const knowledge = require(path.join(ROOT, 'resources/ecommerce/core/knowledge-base.cjs'))

function errCode(fn) {
  try { fn() } catch (e) { return e && e.code ? e.code : String(e) }
  return null
}
async function errCodeAsync(fn) {
  try { await fn() } catch (e) { return e && e.code ? e.code : String(e) }
  return null
}

async function main() {
  fs.rmSync(OUT, { recursive: true, force: true })
  fs.mkdirSync(OUT, { recursive: true })
  const runner = await import(pathToFileURL(path.join(ROOT, 'electron/main/ecommerce/creative-runner.ts')).href)
  const prompts = await import(pathToFileURL(path.join(ROOT, 'electron/main/ecommerce/prompts.ts')).href)
  const resourcesDir = path.join(ROOT, 'resources/ecommerce')

  const calls = []
  let controlRef = null
  const callModel = async (req) => {
    calls.push(req.promptId)
    if (req.promptId === 'image-main-options-brief') {
      return JSON.stringify({
        shortPlans: [
          { id: 'P1', title: '场景直给', summary: '正面主体加检修台场景，首屏突出适配对象' },
          { id: 'P2', title: '细节特写', summary: '边缘与截面微距，只标注肉眼可见结构' },
          { id: 'P3', title: '多角度并列', summary: '正面与侧面并列，不拼图，只用可见信息' }
        ]
      })
    }
    if (req.promptId === 'image-main-role') {
      const shot = req.input.shot
      if (controlRef && shot.shotId === 'S2') controlRef.paused = true
      return JSON.stringify({ shotId: shot.shotId, promptText: '棚拍主图，主体居中，画面干净，只展示可见结构' })
    }
    if (req.promptId === 'image-detail-role') {
      const sc = req.input.screen
      if (controlRef && sc.id === 'sc-2') controlRef.paused = true
      return JSON.stringify({ screenId: sc.id, promptText: '详情屏画面：' + sc.title })
    }
    if (req.promptId === 'image-fact-identification') {
      return JSON.stringify({
        sourceImage: req.input.sourceImage,
        facts: [{ field: '主体形状', value: '圆形环状', evidence: '画面中央外轮廓', visibility: 'visible' }],
        uncertain: [{ field: '材质成分', reason: '图片未标注材质牌号', label: '待补证据' }],
        missingImages: []
      })
    }
    throw new Error('unexpected promptId: ' + req.promptId)
  }
  const options = {
    jobsDir: path.join(OUT, 'jobs'),
    archivesDir: path.join(OUT, 'archives'),
    knowledgeDir: path.join(OUT, 'knowledge'),
    eventsFile: path.join(OUT, 'events.jsonl'),
    callModel,
    now: '2026-12-22T22:30:00.000Z'
  }

  // 1. 提示词
  const promptRes = {
    creativeCount: prompts.CREATIVE_PROMPT_IDS.length,
    roleLoaded: prompts.loadCreativePrompt(resourcesDir, 'image-main-role').length > 20,
    factLoaded: prompts.loadCreativePrompt(resourcesDir, 'image-fact-identification').length > 20,
    videoLoaded: prompts.loadCreativePrompt(resourcesDir, 'ecommerce-video-director').length > 20,
    msgsRoles: prompts.buildCreativeMessages(resourcesDir, 'image-main-options-brief', { linkId: 'L001' }).map((m) => m.role).join(','),
    msgsUserJson: JSON.parse(prompts.buildCreativeMessages(resourcesDir, 'image-main-options-brief', { linkId: 'L001' })[1].content).linkId === 'L001',
    linkRejectedOnCreative: errCode(() => prompts.loadCreativePrompt(resourcesDir, 'linkmatrix-keyword-root')),
    creativeRejectedOnLink: errCode(() => prompts.loadLinkPrompt(resourcesDir, 'image-main-role')),
    traversalCode: errCode(() => prompts.loadCreativePrompt(resourcesDir, '../index'))
  }

  // 2. 视觉二阶段 + 暂停续做
  const visualJob0 = runner.createPersistedVisualJob(options, {
    jobId: 'v1', linkId: 'L001', options: { task: 'main-image', ratio: '1:1', language: '中文简体' }
  })
  const planBeforeSelect = errCode(() => workflow.planShots(visualJob0, 2))
  const listed = runner.listPersistedVisualJobs(options)
  const shortlisted = await runner.buildPersistedVisualShortlist(options, 'v1')
  const selected = runner.selectPersistedVisualPlan(options, 'v1', 'P2')
  const planned = runner.planPersistedVisualShots(options, 'v1', 4)
  controlRef = { paused: false, terminated: false }
  const run1 = await runner.runPersistedVisualShots(options, 'v1', controlRef)
  const persistedPaused = runner.readPersistedVisualJob(options, 'v1')
  const resumed = runner.resumePersistedVisualJob(options, 'v1')
  controlRef = { paused: false, terminated: false }
  const run2 = await runner.runPersistedVisualShots(options, 'v1', controlRef)
  const visualRes = {
    createdStatus: visualJob0.status,
    createdStage: visualJob0.stage,
    planBeforeSelect,
    listedCount: listed.length,
    shortPlanCount: shortlisted.shortPlans.length,
    shortPlanIds: shortlisted.shortPlans.map((p) => p.id).join(','),
    shortPlanStatus: shortlisted.status,
    selectedStage: selected.stage,
    selectedPlanId: selected.selectedPlanId,
    selectedStatus: selected.status,
    shotPlanCount: planned.shotPlans.length,
    shotPlanSourceNotice: planned.shotPlans[0].sourceNotice === workflow.SOURCE_NOTICE,
    run1PausedStatus: run1.job.status,
    run1Completed: persistedPaused.completedShotIds.length,
    run1PersistedStatus: persistedPaused.status,
    resumedStatus: resumed.status,
    run2Ok: run2.ok,
    run2Status: run2.job.status,
    run2Completed: run2.job.completedShotIds.length,
    run2Calls: run2.modelCalls,
    totalImageRoleCalls: calls.filter((c) => c === 'image-main-role').length,
    shotResultsKeys: Object.keys(run2.job.results).join(','),
    shotResultNegCount: run2.job.results.S1.negativePrompt.length,
    shotPromptSample: run2.job.results.S1.promptText,
    modelCalls: calls.length
  }

  // 3. 详情 5–16 屏编辑 + 锁结构 + 暂停续做
  const fourScreens = [1, 2, 3, 4].map((i) => ({ id: 'sc-' + i, title: '屏' + i }))
  const detailTooFew = errCode(() => workflow.createDetailPlan({ planId: 'dx', linkId: 'L001', screens: fourScreens }))
  const detailCreated = runner.createPersistedDetailPlan(options, {
    planId: 'd1', linkId: 'L001',
    screens: [1, 2, 3, 4, 5, 6].map((i) => ({ id: 'sc-' + i, title: '屏' + i, purpose: '目的' + i, layout: '布局' + i, text: '文案' + i }))
  })
  const dEdited = runner.editPersistedDetailPlan(options, 'd1', 'edit', { screenId: 'sc-1', patch: { title: '首屏新标题' } })
  const dReordered = runner.editPersistedDetailPlan(options, 'd1', 'reorder', { screenId: 'sc-5', toIndex: 0 })
  const dCopied = runner.editPersistedDetailPlan(options, 'd1', 'copy', { screenId: 'sc-1' })
  const copiedId = dCopied.screens[dCopied.screens.findIndex((s) => s.id === 'sc-1') + 1].id
  const dRemoved = runner.editPersistedDetailPlan(options, 'd1', 'remove', { screenId: copiedId })
  const dMerged = runner.editPersistedDetailPlan(options, 'd1', 'merge', { keepId: 'sc-2', removeId: 'sc-3' })
  const lockWithoutSubjects = errCode(() => runner.editPersistedDetailPlan(options, 'd1', 'lock', {}))
  const dBound = runner.editPersistedDetailPlan(options, 'd1', 'bind', { subjects: ['product-main-01.png'], models: ['model-01.png'] })
  const dLocked = runner.editPersistedDetailPlan(options, 'd1', 'lock', {})
  const editAfterLock = errCode(() => runner.editPersistedDetailPlan(options, 'd1', 'edit', { screenId: 'sc-1', patch: { title: 'x' } }))
  controlRef = { paused: false, terminated: false }
  const dRun1 = await runner.runPersistedDetailBatch(options, 'd1', controlRef)
  const dPreviewPaused = runner.detailLongPreviewOf(options, 'd1')
  runner.resumePersistedDetailBatch(options, 'd1')
  controlRef = { paused: false, terminated: false }
  const dRun2 = await runner.runPersistedDetailBatch(options, 'd1', controlRef)
  const dPreviewDone = runner.detailLongPreviewOf(options, 'd1')
  const detailRes = {
    tooFewCode: detailTooFew,
    createdCount: detailCreated.screens.length,
    editedTitle: dEdited.screens.find((s) => s.id === 'sc-1').title,
    reorderTop: dReordered.screens[0].id,
    copiedCount: dCopied.screens.length,
    removedCount: dRemoved.screens.length,
    mergedCount: dMerged.screens.length,
    mergedTitle: dMerged.screens.find((s) => s.id === 'sc-2').title,
    lockWithoutSubjects,
    locked: dLocked.locked === true,
    lockedSubjects: dBound.subjects.length,
    editAfterLock,
    run1Status: dRun1.plan.status,
    run1Completed: dPreviewPaused.screens.filter((s) => s.done).length,
    previewPausedComplete: dPreviewPaused.complete,
    run2Ok: dRun2.ok,
    run2Status: dRun2.plan.status,
    run2Completed: dPreviewDone.screens.filter((s) => s.done).length,
    previewDoneComplete: dPreviewDone.complete,
    previewOrder: dPreviewDone.screens.map((s) => s.id).join(',')
  }

  // 4. 爆款复刻 + 风格焕新 + 场景延展
  const viral5 = workflow.createViralSeries({})
  const viral20 = workflow.createViralSeries({ count: 20 })
  const viralRes = {
    defaultCount: viral5.count,
    variants: viral5.variants.length,
    axisLength: viral5.axes.length,
    distinctAxes: new Set(viral5.variants.map((v) => v.axis)).size,
    similarityTarget: viral5.similarityTarget,
    redesignTarget: viral5.redesignTarget,
    consistency: viral5.productConsistencyMode,
    count0: errCode(() => workflow.createViralSeries({ count: 0 })),
    count21: errCode(() => workflow.createViralSeries({ count: 21 })),
    count20: viral20.variants.length
  }
  const styleDefault = workflow.createStyleRefresh({})
  const styleStable = workflow.createStyleRefresh({ strength: 'stable' })
  const styleBreak = workflow.createStyleRefresh({ strength: 'breakthrough', styleId: 'architectural-pedestal', count: 2 })
  const styleRes = {
    defaultStrength: styleDefault.strength,
    defaultTarget: styleDefault.redesignTarget,
    defaultCount: styleDefault.count,
    defaultStyle: styleDefault.styleId,
    defaultCopyMode: styleDefault.copyMode,
    styleCount: styleDefault.styleCount,
    stableTarget: styleStable.redesignTarget,
    breakTarget: styleBreak.redesignTarget,
    breakStyle: styleBreak.styleId,
    badStrength: errCode(() => workflow.createStyleRefresh({ strength: 'extreme' })),
    badStyle: errCode(() => workflow.createStyleRefresh({ styleId: 'no-such-style' })),
    badCount: errCode(() => workflow.createStyleRefresh({ count: 21 }))
  }
  const scene = workflow.validateSceneExtension({ role: 'front', category: 'material', ratio: '3:4', resolution: '4K', shots: ['macro', 'ultrawide'], textFields: { sku: 'X', materialName: '棉' } })
  const sceneRes = {
    version: scene.schemaVersion,
    negativeCount: scene.negativeCount,
    shots: scene.shots.join(','),
    category: scene.category,
    resolution: scene.resolution,
    badCategory: errCode(() => workflow.validateSceneExtension({ category: 'nope' })),
    badTextField: errCode(() => workflow.validateSceneExtension({ textFields: { unknownField: 'x' } }))
  }

  // 5. 黑名单 / 输出校验
  const validOutput = {
    schemaVersion: 'EC_VISUAL_STUDIO_V1', task: 'main-image', ratio: '1:1', language: '中文简体',
    sourceNotice: workflow.SOURCE_NOTICE,
    shortPlans: [
      { id: 'P1', title: '场景直给', summary: '正面主体加检修台场景' },
      { id: 'P2', title: '细节特写', summary: '边缘与截面微距' },
      { id: 'P3', title: '多角度并列', summary: '正面与侧面并列' }
    ]
  }
  const badOutput = JSON.parse(JSON.stringify(validOutput))
  badOutput.shortPlans[0].summary = '这里放待补证据'
  const outputRes = {
    validOk: workflow.validateVisualOutput(validOutput).ok,
    badCode: workflow.validateVisualOutput(badOutput).code,
    blacklistReject: errCode(() => workflow.assertCopyText('这是内部说明，不要外发')),
    cleanText: workflow.assertCopyText('浅色棚拍，主体居中，只呈现可见结构'),
    negativeCount: workflow.NEGATIVE.length,
    ratios: workflow.RATIOS.length,
    languages: workflow.LANGUAGES.length,
    tasks: workflow.TASKS.length
  }

  // 6. 事实护栏
  const goodFacts = [{ field: '主体形状', value: '圆形环状', evidence: '画面中央外轮廓', visibility: 'visible' }]
  const greenDraft = fact.createFactDraft({ sourceImage: 'product-main-01.png', facts: goodFacts, uncertain: [{ field: '材质成分', reason: '图片未标注', label: '待补证据' }] })
  const factRes = {
    draftStatus: greenDraft.status,
    uncertainLabel: greenDraft.uncertain[0].label,
    invisibleCode: errCode(() => fact.createFactDraft({ sourceImage: 'a.png', facts: [{ field: '材质成分', value: '硅胶', evidence: '猜测', visibility: 'visible' }] })),
    nonVisibleCode: errCode(() => fact.createFactDraft({ sourceImage: 'a.png', facts: [{ field: '主体形状', value: '圆形', evidence: 'x', visibility: 'inferred' }] })),
    marketingCode: errCode(() => fact.createFactDraft({ sourceImage: 'a.png', facts: [{ field: '主体形状', value: '高端爆款圆形', evidence: 'x', visibility: 'visible' }] })),
    missingImagesCode: errCode(() => fact.createFactDraft({ sourceImage: 'a.png', facts: goodFacts, missingImages: ['产品细节原图'] })),
    missingImagesMessage: (() => { try { fact.createFactDraft({ sourceImage: 'a.png', facts: goodFacts, missingImages: ['产品细节原图'] }) } catch (e) { return e.message } return '' })(),
    qualityReasons: {},
    cleanQuality: fact.qualityCheck('主体为圆形环状，正面清晰可见'),
    unapprovedCode: errCode(() => fact.assertApprovedFacts(greenDraft, ['圆形环状']))
  }
  const samples = {
    '换款': '把商品换款为另一款', '混入其他SKU': '画面混入其他SKU', '改色号': '商品改色号处理',
    '改变商品部件数量': '改变商品部件数量', '虚构不可见结构': '虚构不可见结构', '虚构性能或认证': '虚构性能或认证',
    '无依据的价格和促销': '无依据的价格和促销', '参考模特服装替换商品': '参考模特服装替换商品',
    '场景图商品替换商品原图': '场景图商品替换商品原图', '拼图': '做成拼图', '新增水印': '新增水印'
  }
  for (const reason of fact.REJECTION_REASONS) {
    const r = fact.qualityCheck(samples[reason])
    factRes.qualityReasons[reason] = r.ok === false && r.rejectionReasons.includes(reason)
  }
  // 事实草稿落盘 + 两段式票据 + 事件回放
  runner.createPersistedFactDraft(options, 'f1', { sourceImage: 'product-main-01.png', facts: goodFacts, uncertain: [{ field: '材质成分', reason: '图片未标注', label: '待补证据' }] })
  const approveNoConfirm = errCode(() => runner.approvePersistedFacts(options, 'f1', { approvalId: 'ticket-x', confirmedByUser: false }))
  const ticket = runner.requestPersistedFactApproval(options, 'f1')
  const approved = runner.approvePersistedFacts(options, 'f1', { confirmedByUser: true, eventId: 'ev-1' })
  const events = runner.replayPersistedApprovalEvents(options)
  const uncertainAsPoint = errCode(() => fact.assertApprovedFacts(approved.draft, ['材质成分很好']))
  const factFlowRes = {
    approveWithoutTicket: errCode(() => fact.approveFacts(greenDraft, { confirmedByUser: true })),
    approveWithoutConfirm: errCode(() => fact.approveFacts(greenDraft, { approvalId: 't', confirmedByUser: false })),
    persistedApproveNoConfirm: approveNoConfirm,
    ticketStatus: ticket.status,
    ticketApprovalId: ticket.approvalId,
    approvedStatus: approved.draft.status,
    approvalTicket: approved.draft.approvalTicket,
    eventKind: approved.event.kind,
    eventAction: approved.event.action,
    eventsReplayed: events.length,
    uncertainAsPoint,
    approvedCleanPoint: fact.assertApprovedFacts(approved.draft, ['圆形环状结构清晰'])
  }

  // 7. 视频工坊
  const videoRes = {
    images31: errCode(() => video.validateVideoParams({ mode: 'direct', images: 31 })),
    remixWithVideo: errCode(() => video.validateVideoParams({ mode: 'remix', images: 1, videos: 1, referenceFrames: 2, analysisConfirmed: true, confirmedByUser: true })),
    remixNoFrames: errCode(() => video.validateVideoParams({ mode: 'remix', images: 1, referenceFrames: 0, analysisConfirmed: true, confirmedByUser: true })),
    remix7Frames: errCode(() => video.validateVideoParams({ mode: 'remix', images: 1, referenceFrames: 7, analysisConfirmed: true, confirmedByUser: true })),
    assistNoAnalysis: errCode(() => video.validateVideoParams({ mode: 'assist', images: 1, confirmedByUser: true })),
    assistNoConfirm: errCode(() => video.validateVideoParams({ mode: 'assist', images: 1, analysisConfirmed: true })),
    directOk: video.validateVideoParams({ mode: 'omni', images: 3, videos: 1, audios: 2, audioMode: 'silent' }),
    badAudioMode: errCode(() => video.validateVideoParams({ mode: 'direct', audioMode: 'loud' })),
    badRoute: errCode(() => video.validateVideoParams({ mode: 'direct', creativeRoute: 'reference_rebuild' })),
    badResolution: errCode(() => video.validateVideoParams({ mode: 'direct', resolution: '8k' }))
  }
  const validStoryboard = {
    schemaVersion: 'ECOMMERCE_VIDEO_STORYBOARD_V1', mode: 'direct', audioMode: 'silent', hookSeconds: 2,
    selling_points: [{ image: 'a.png', point: '圆形环状结构，正面清晰可见' }],
    segments: [
      { point: '圆形环状结构，正面清晰可见', narration: '', image: 'a.png', scene: '检修台台面', motion: '镜头缓慢推近主体', person: false },
      { point: '圆形环状结构，正面清晰可见', narration: '', image: 'a.png', scene: '台面俯拍', motion: '主体静止，镜头横向移动', person: false }
    ]
  }
  const cloneSb = () => JSON.parse(JSON.stringify(validStoryboard))
  const sbHook = cloneSb(); sbHook.hookSeconds = 4
  const sbPerson = cloneSb(); sbPerson.segments = [0, 1, 2, 3].map(() => ({ point: '圆形环状结构，正面清晰可见', narration: '', image: 'a.png', scene: '台面', motion: '推近', person: true }))
  const sbScenePerson = cloneSb(); sbScenePerson.segments[0].scene = '模特手持主体'
  const sbNarr = cloneSb(); sbNarr.segments[0].narration = '你好'
  const sbUntraced = cloneSb(); sbUntraced.segments[0].point = '不存在的卖点'
  const sbUrge = cloneSb(); sbUrge.segments[0].scene = '台面 赶紧下单'
  const sbAbs = cloneSb(); sbAbs.selling_points[0].point = '最好的圆形环状结构'
  const sbMed = cloneSb(); sbMed.selling_points[0].point = '可治疗疾病'
  const sbImg = cloneSb(); sbImg.segments[0].image = 'other.png'
  const sbNarrMode = cloneSb(); sbNarrMode.audioMode = 'narration'; sbNarrMode.segments[0].narration = '口播没有引号'
  const sbCheck = (sb) => video.validateStoryboard(sb, { mode: 'direct', audioMode: sb.audioMode, mainImages: ['a.png'] })
  const sbRes = {
    validOk: sbCheck(validStoryboard).ok,
    hook4: sbCheck(sbHook).violations.map((v) => v.code).includes('HOOK_EXCEEDS_3S'),
    personTooMany: sbCheck(sbPerson).violations.map((v) => v.code).includes('PERSON_TOO_MANY'),
    scenePerson: sbCheck(sbScenePerson).violations.map((v) => v.code).includes('PERSON_IN_SCENE_WITHOUT_FLAG'),
    silentNarr: sbCheck(sbNarr).violations.map((v) => v.code).includes('NARRATION_NOT_ALLOWED'),
    untraced: sbCheck(sbUntraced).violations.map((v) => v.code).includes('SEGMENT_POINT_UNTRACED'),
    urgeOrder: sbCheck(sbUrge).violations.map((v) => v.code).includes('URGE_ORDER'),
    absolute: sbCheck(sbAbs).violations.map((v) => v.code).includes('ABSOLUTE_TERM'),
    medical: sbCheck(sbMed).violations.map((v) => v.code).includes('MEDICAL_CLAIM'),
    imageNotProvided: sbCheck(sbImg).violations.map((v) => v.code).includes('IMAGE_NOT_PROVIDED'),
    narrationQuote: sbCheck(sbNarrMode).violations.map((v) => v.code).includes('NARRATION_QUOTE_MISSING')
  }
  const vt = runner.createPersistedVideoTask(options, { taskId: 'vt1', params: { mode: 'direct', images: ['a.png'], audioMode: 'silent' }, mainImages: ['a.png'] })
  const vt2 = runner.transitionPersistedVideoTask(options, 'vt1', 'analyzing')
  const vtBad = errCode(() => runner.transitionPersistedVideoTask(options, 'vt1', 'succeeded'))
  const vtSb = runner.validatePersistedVideoStoryboard(options, 'vt1', validStoryboard)
  const videoFlowRes = {
    taskState: vt.state,
    providerModel: vt.validation.providerModel,
    transitioned: vt2.state,
    badTransition: vtBad,
    storyboardOk: vtSb.ok,
    tasks: runner.listPersistedVideoTasks(options).length
  }

  // 8. 知识库
  const draft = runner.buildPersistedKnowledgeDraft(options, {
    productIdentity: '圆形环状密封件，主体单一', brandIdentity: '自有品牌，务实风格', complianceElements: '禁用绝对化用语与医疗保健承诺，不提价格促销'
  })
  const nineFiles = Array.from({ length: 9 }, (_, i) => ({ name: `f${i}.md`, content: '内容' + i, scope: 'main-image-prompt' }))
  const tooMany = errCode(() => knowledge.importSourceFiles(nineFiles))
  const mixed = knowledge.importSourceFiles([
    { name: 'brand-tone.md', content: '浅色背景，品牌调性务实', scope: 'main-image-prompt' },
    { name: 'detail-scene.json', content: '{"scene":"检修台使用场景"}', scope: 'detail-page-prompt' },
    { name: 'bad.exe', content: 'x' },
    { name: 'broken.json', content: '{bad' }
  ])
  const kb = {
    ...draft,
    sources: mixed.imported.map((f) => ({ file: f.file, format: f.format, scope: f.scope, text: f.text }))
  }
  const validateDraft = knowledge.validateKnowledge(kb)
  const injMiss = runner.injectPersistedKnowledge(options, kb, 'main-image-prompt', { keyword: '不存在关键词' })
  const injHit = runner.injectPersistedKnowledge(options, kb, 'main-image-prompt', { keyword: '浅色' })
  const injDetail = runner.injectPersistedKnowledge(options, kb, 'detail-page-prompt', {})
  runner.savePersistedKnowledge(options, kb)
  const kbLoaded = runner.loadPersistedKnowledge(options)
  const kbRes = {
    draftFields: knowledge.FIELDS.filter((f) => typeof draft[f] === 'string').length,
    pendingField: draft.coreAudience,
    guidedSteps: Object.keys(draft.guidedSteps).length,
    tooManyCode: tooMany,
    mixedOk: mixed.ok,
    mixedImported: mixed.imported.length,
    mixedErrors: mixed.errors.map((e) => e.code).join(','),
    formats: mixed.imported.map((f) => f.format).join(','),
    validateDraft,
    injMissLinked: injMiss.linkedCount,
    injMissHit: injMiss.hitCount,
    injMissLeakDetail: injMiss.items.some((i) => String(i.text || '').includes('使用场景')),
    injHitLinked: injHit.linkedCount,
    injHitHit: injHit.hitCount,
    injHitSourceIncluded: injHit.items.some((i) => i.kind === 'source' && i.name === 'brand-tone.md'),
    injDetailHit: injDetail.hitCount,
    injDetailHasMainSource: injDetail.items.some((i) => i.name === 'brand-tone.md'),
    badScope: errCode(() => knowledge.injectScope(kb, 'bad-scope', {})),
    obsidianLocal: knowledge.validateObsidianEndpoint('http://127.0.0.1:27123'),
    obsidianExternal: errCode(() => knowledge.validateObsidianEndpoint('https://example.com')),
    savedName: kbLoaded.knowledgeBaseName,
    savedSources: kbLoaded.sources.length,
    saveInvalid: errCode(() => runner.savePersistedKnowledge(options, { ...kb, copyTone: '' }))
  }

  // 9. 档案
  runner.writePersistedArchive(options, { id: 'arc1', kind: 'image', linkId: 'L001', fileName: 'main-01.png', bytes: 1234 })
  const archives = runner.listPersistedArchives(options)
  const archiveRes = { count: archives.length, id: archives[0].id, kind: archives[0].kind }

  return {
    ok: true,
    prompts: promptRes,
    visual: visualRes,
    detail: detailRes,
    viral: viralRes,
    style: styleRes,
    scene: sceneRes,
    output: outputRes,
    fact: { ...factRes, flow: factFlowRes },
    video: { ...videoRes, storyboard: sbRes, flow: videoFlowRes },
    knowledge: kbRes,
    archives: archiveRes,
    totalCalls: calls.length
  }
}

main().then((res) => {
  console.log(JSON.stringify(res))
}, (err) => {
  console.log(JSON.stringify({ ok: false, error: String((err && err.stack) || err) }))
  process.exit(1)
})
