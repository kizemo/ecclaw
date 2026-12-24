#!/usr/bin/env node
/**
 * 少壮AI 扩展 → ecclaw 提示词原文逐字提取器
 *
 * 硬约束：
 *  - 逐字：输出的每个字符都来自源文件中的字符串字面量或动态表达式原文，不改写、不润色、
 *    不翻译、不补全。
 *  - 可重组：index.json 的 source_segments 记录每个片段在源文件中的字符偏移与原文；
 *    按 join_separator 拼接这些片段即可逐字还原出 .txt（tools/ecommerce-selftest.cjs 的
 *    重组算法即为该规则的实现）。
 *  - 片段切分规则：字面量按 \n/\r/\t/\b/\f/\v 家族转义切分（这些转义在重组阶段由
 *    join_separator="\n" 承担），其余转义（\\ \" \uXXXX）保留在片段内；模板串的 ${...}
 *    槽位与动态表达式按源文原样成段。
 *  - 确定性：重跑输出逐字节一致；每次运行重算源文件 sha256 并与 EXPECTED_SOURCE_SHA256
 *    比对，不一致立即报错退出。
 *
 * 用法：node tools/ecommerce/extract-prompts.cjs
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ts = require('typescript');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const SOURCE_ROOT = path.join(REPO_ROOT, 'reports', 'shaozhuang-rea', 'ext-src', 'shaozhuang-ai-2.3.14');
const OUT_DIR = path.join(REPO_ROOT, 'resources', 'ecommerce', 'prompts');
const JOIN_SEPARATOR = '\n';

/** 冻结的源文件指纹（源快照只读；不一致即退出，避免提取到被改写的源） */
const EXPECTED_SOURCE_SHA256 = {
  'src/background.js': '75deaecf08b2152adb2694bf0d6ba0aad319ff02d5044eaec179c9b5e47f0e70',
  'labs/image-prompt-lab/background.js': '537785b6ed7702ec5b8af699849527c01432ba2133cbc61e6c009ca1a259fd96',
  'modules/searchpush/core/video-plan.js': '45357f1815a076a88109af3141d8657fe141d4a43df1f6b4ba7b5e47c4840439',
  'src/ecommerce-video-background.js': 'f936f4632cde2a139ff3c32ade84de52d6cf7dde9019f713283e353e956ed155',
  'src/linkmatrix-selling-brief.js': '636954a14f6d25544374c3b666daf9e55785634faffb94cd2921918d23222db4',
  'labs/product-fit-lab/product-fit.js': '0d99724ceb39b24b11937089adfc17dc44d532b3c5e2ce24e938e3fd0e40b101',
};

/**
 * 条目清单。
 *  pick:
 *   'literal' —— 锚点所在的单个字符串字面量
 *   'array'   —— 锚点所在的数组字面量（元素按源顺序展开）
 *   'return'  —— 指定函数的 return 表达式（按 + 拼接顺序展开）
 *  scope：限定所在函数名（消除同名锚点歧义）
 */
const ENTRIES = [
  // ── src/background.js：词根拆解 / 需求分类 ────────────────────────────────
  {
    id: 'linkmatrix-demand-classify',
    title: '需求类型分类',
    kind: 'text',
    scene: 'link-planning',
    target_file: 'linkmatrix-demand-classify.txt',
    source_path: 'src/background.js',
    pick: 'return',
    scope: 'aiPrompt',
    anchor: '你是电商搜索词「需求类型」分类器',
    output_schema: 'JSON 对象：键=词根原文，值=8 类需求之一（品类/属性/人群/功能/场景/风格/品牌/定制）',
    note: '源函数 aiPrompt(e) = 完整分类器指令字面量 + JSON.stringify(e)；指令全文（含 8 类定义与注意事项）已完整落盘。',
  },
  {
    id: 'linkmatrix-keyword-root',
    title: '词根拆解',
    kind: 'text',
    scene: 'link-planning',
    target_file: 'linkmatrix-keyword-root.txt',
    source_path: 'src/background.js',
    pick: 'return',
    scope: 'aiSegPrompt',
    anchor: '你是电商搜索词「词根拆解」器',
    output_schema: 'JSON 对象：键=关键词原文，值=[{"r":词根,"t":类型}]',
    note: '源函数 aiSegPrompt(e,t) = 多段指令字面量 + 页面/用户类目插值 + JSON.stringify(e)；指令全文已完整落盘，插值以源表达式原样占位。',
  },

  // ── labs/image-prompt-lab/background.js ──────────────────────────────────
  {
    id: 'image-main-role',
    title: '主图创意总监（角色指令）',
    kind: 'text',
    scene: 'image',
    target_file: 'image-main-role.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'literal',
    anchor: '你是资深天猫淘宝主图创意总监',
    output_schema: '承接后续主图规划指令的角色前缀',
    note: 'textJsonPrompt 的首段字面量。',
  },
  {
    id: 'image-main-rules',
    title: '主图生成要求',
    kind: 'text',
    scene: 'image',
    target_file: 'image-main-rules.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'literal',
    anchor: '要求：1) “链接编号”必须原样回填当前链接编号',
    output_schema: '主图 JSON 生成约束（编号/20 字段/生图逻辑/负面提示词等）',
    note: 'textJsonPrompt 内的要求段字面量。',
  },
  {
    id: 'image-main-marketing-rules',
    title: '主图统一营销企划规则',
    kind: 'text',
    scene: 'image',
    target_file: 'image-main-marketing-rules.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'array',
    anchor: '营销企划是主图文案与画面任务的唯一上游',
    output_schema: '8 张主图规划的固定字段与编号约束',
    note: 'textJsonPrompt 内的 planRules 数组（源以 .join("\\n") 拼接）。',
  },
  {
    id: 'image-subject-replacement-rule',
    title: '主体替换与商品一致性规则',
    kind: 'text',
    scene: 'image',
    target_file: 'image-subject-replacement-rule.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'array',
    anchor: '主体替换与商品一致性是最高优先级',
    output_schema: '主图/详情提示词共用的主体一致性硬约束',
    note: 'subjectReplacementTextRule() 返回的数组（源以 .join("\\n") 拼接）。',
  },
  {
    id: 'image-shared-subject-context',
    title: '批次共享商品主体上下文',
    kind: 'text',
    scene: 'image',
    target_file: 'image-shared-subject-context.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'array',
    anchor: '【批次共享商品主体上下文】',
    output_schema: '共享主体图批次的上下文摘要说明',
    note: 'sharedSubjectContextPrompt(payload) 返回的数组（源以 .filter(Boolean).join("\\n") 拼接）。',
  },
  {
    id: 'image-subject-orchestration',
    title: '商品承接编排',
    kind: 'text',
    scene: 'image',
    target_file: 'image-subject-orchestration.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'array',
    anchor: '【商品承接编排】',
    output_schema: '主体任务/SKU 绑定/生产事实来源/视觉档案的编排约束',
    note: 'subjectOrchestrationPrompt(payload) 返回的数组（源以 .filter(Boolean).join("\\n") 拼接）。',
  },
  {
    id: 'image-business-knowledge-boundary',
    title: '知识库硬边界',
    kind: 'text',
    scene: 'image',
    target_file: 'image-business-knowledge-boundary.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'literal',
    anchor: '知识库硬边界：只用于补充业务语境',
    output_schema: '知识库注入边界声明',
    note: 'businessKnowledgePrompt(context,scope) 中的字面量段。',
  },
  {
    id: 'image-detail-role',
    title: '详情页策划与生图导演（角色指令）',
    kind: 'text',
    scene: 'detail',
    target_file: 'image-detail-role.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'literal',
    anchor: '你是资深淘宝/天猫电商详情页策划和生图提示词导演',
    output_schema: '承接后续详情页分屏指令的角色前缀',
    note: 'detailPageJsonPrompt 的首段字面量。',
  },
  {
    id: 'image-detail-default-rules',
    title: '详情页屏数默认规则',
    kind: 'text',
    scene: 'detail',
    target_file: 'image-detail-default-rules.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'literal',
    anchor: '1) 默认规则：详情页默认 10 屏',
    output_schema: '详情页屏数与分屏约束',
    note: 'detailPageJsonPrompt 的默认规则段字面量。',
  },
  {
    id: 'image-detail-screen-rules',
    title: '详情页逐屏一致性规则',
    kind: 'text',
    scene: 'detail',
    target_file: 'image-detail-screen-rules.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'literal',
    anchor: '5) 每一屏都必须沿用同一视觉风格',
    output_schema: '逐屏风格/字体/排版一致性约束',
    note: 'detailPageJsonPrompt 的逐屏规则段字面量。',
  },
  {
    id: 'image-detail-subject-gate',
    title: '详情页主体图硬门槛',
    kind: 'text',
    scene: 'detail',
    target_file: 'image-detail-subject-gate.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'literal',
    anchor: '6) 产品主体多角度图是执行详情页生图的硬门槛',
    output_schema: '商品一致性硬约束（多角度校准/禁止变形改色）',
    note: 'detailPageJsonPrompt 的主体图门槛段字面量。',
  },
  {
    id: 'image-detail-model-rule',
    title: '详情页人物模特规则',
    kind: 'text',
    scene: 'detail',
    target_file: 'image-detail-model-rule.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'literal',
    anchor: '8) 如果提供人物模特三视图',
    output_schema: '模特引用范围与不可替代主体的约束',
    note: 'detailPageJsonPrompt 的模特段字面量（源含前导换行，原样保留）。',
  },
  {
    id: 'image-detail-output-spec',
    title: '详情页输出简洁度规格',
    kind: 'text',
    scene: 'detail',
    target_file: 'image-detail-output-spec.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'literal',
    anchor: '11) 在不删除任何屏幕或 JSON 字段的前提下严格简洁输出',
    output_schema: '各字段字数上限与禁止复制项',
    note: 'detailPageJsonPrompt 的输出规格段字面量。',
  },
  {
    id: 'image-main-options-brief',
    title: '主图文案与画面策划（3 方案）',
    kind: 'text',
    scene: 'image',
    target_file: 'image-main-options-brief.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'array',
    scope: 'linkMainOptionsMessages',
    anchor: '你是电商主图文案与画面策划',
    output_schema: '3 个主图候选方案的 JSON 约束',
    note: 'linkMainOptionsMessages 的 instructions 数组（源以 .filter(Boolean).join("\\n") 拼接）。',
  },
  {
    id: 'image-detail-options-brief',
    title: '详情页文案与画面策划（3 方案）',
    kind: 'text',
    scene: 'detail',
    target_file: 'image-detail-options-brief.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'array',
    scope: 'linkDetailOptionsMessages',
    anchor: '你是电商详情页文案与画面策划',
    output_schema: '3 个详情页候选方案的 JSON 约束',
    note: 'linkDetailOptionsMessages 的 instructions 数组（源以 .filter(Boolean).join("\\n") 拼接）。',
  },
  {
    id: 'image-fact-identification',
    title: '商品事实识别',
    kind: 'vision',
    scene: 'fact-guard',
    target_file: 'image-fact-identification.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'array',
    scope: 'analyzeSubjectAsset',
    anchor: '你是商品事实识别助手',
    output_schema:
      'productName/category/structure/material/size/colors/style/process/identityPoints/uncertainFields/confidence 的 JSON',
    note: 'analyzeSubjectAsset 的指令数组（源以 .join("\\n") 拼接）。',
  },
  {
    id: 'image-style-refresh-qc',
    title: '风格焕新结果质检',
    kind: 'vision',
    scene: 'fact-guard',
    target_file: 'image-style-refresh-qc.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'array',
    scope: 'assessNextChunk',
    anchor: '你是风格焕新上线前质检员',
    output_schema: 'assessments[{index,identityScore,styleScore,copyScore,copyViolationCount,issues,summary}]',
    note: 'assessNextChunk 的指令数组（源以 .join("\\n") 拼接）。',
  },
  {
    id: 'image-reference-detail-batch',
    title: '参考成详批量提示词',
    kind: 'vision',
    scene: 'detail',
    target_file: 'image-reference-detail-batch.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'array',
    scope: 'referenceDetailBatchPromptText',
    anchor: '你是淘宝/天猫电商详情页策划与生图提示词导演',
    output_schema:
      'REFERENCE_BLUEPRINT / CONFIRMED_PUBLISHABLE_COPY / TARGET_PRODUCT_TRUTH / SCREEN_DIRECTION / ASSET_BINDINGS / NEGATIVE_CONSTRAINTS / OUTPUT_SPEC 段落式 JSON',
    note: 'referenceDetailBatchPromptText 的段落数组（源以 .filter(Boolean).join("\\n") 拼接）。',
  },
  {
    id: 'image-reference-detail-visual-only',
    title: '参考成详（仅视觉结构）提示词',
    kind: 'vision',
    scene: 'detail',
    target_file: 'image-reference-detail-visual-only.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'array',
    scope: 'referenceDetailBatchVisualOnlyPromptText',
    anchor: '你是电商详情页视觉结构师与生图提示词导演',
    output_schema: '仅视觉结构重构的段落式 JSON',
    note: 'referenceDetailBatchVisualOnlyPromptText 的段落数组。',
  },
  {
    id: 'image-sku-template-batch',
    title: '批量 SKU 版式契约',
    kind: 'vision',
    scene: 'image',
    target_file: 'image-sku-template-batch.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'array',
    scope: 'skuTemplateBatchPrompt',
    anchor: 'STRICT SKU TEMPLATE BATCH CONTRACT',
    output_schema: 'SKU 模板替换的几何/画布/留白/文字槽契约',
    note: 'skuTemplateBatchPrompt 的契约数组（源以 .concat(...).join("\\n") 拼接）。',
  },
  {
    id: 'image-sku-subject-replace',
    title: 'SKU 主体替换提示词',
    kind: 'vision',
    scene: 'image',
    target_file: 'image-sku-subject-replace.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'array',
    scope: 'skuSubjectReplacePrompt',
    anchor: 'STRICT SKU SUBJECT REPLACEMENT CONTRACT',
    output_schema: 'SKU 主体替换合同指令',
    note: 'skuSubjectReplacePrompt 的指令数组。',
  },
  {
    id: 'image-translation-edit',
    title: '图片翻译编辑（清除文字）',
    kind: 'vision',
    scene: 'image',
    target_file: 'image-translation-edit.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'literal',
    anchor: '删除整张图中所有可见文字、字母、数字文案和文字角标',
    output_schema: '图像编辑指令文本',
    note: 'imageTranslationEditPrompt(mode,ocr,targetLanguage) 中的字面量段。',
  },
  {
    id: 'image-reference-page-analysis',
    title: '参考页视觉分析',
    kind: 'vision',
    scene: 'detail',
    target_file: 'image-reference-page-analysis.txt',
    source_path: 'labs/image-prompt-lab/background.js',
    pick: 'return',
    scope: 'analyzeImagePrompt',
    anchor: '你是电商详情页故事与视觉系统分析器',
    output_schema: '参考页故事逻辑/字体/背景/光影/旧主体替换表的 JSON',
    note: 'analyzeImagePrompt 的指令数组（源以 .join("\\n") 拼接）。',
  },

  // ── modules/searchpush/core/video-plan.js ─────────────────────────────────
  {
    id: 'searchpush-video-script-system',
    title: '千牛搜推视频编导（system 提示词）',
    kind: 'text',
    scene: 'searchpush',
    target_file: 'searchpush-video-script-system.txt',
    source_path: 'modules/searchpush/core/video-plan.js',
    pick: 'array',
    anchor: '你是电商短视频编导',
    output_schema: '只输出 JSON：selling_points + segments + title',
    note: 'buildScriptPrompt 的 system 段数组（源以 .join(换行) 拼接）；user 段含大量插值，未取。',
  },

  // ── src/ecommerce-video-background.js ────────────────────────────────────
  {
    id: 'ecommerce-video-director',
    title: '电商视频编导（分镜脚本提示词）',
    kind: 'vision',
    scene: 'video',
    target_file: 'ecommerce-video-director.txt',
    source_path: 'src/ecommerce-video-background.js',
    pick: 'return',
    scope: 'ne',
    anchor: '你是生成视频编导',
    output_schema: 'creativeSummary / script / storyboard 的 JSON',
    note: 'ne(e3) 返回的分镜脚本指令数组（源以 .filter(Boolean).join("\\n") 拼接）。',
  },

  // ── src/linkmatrix-selling-brief.js ──────────────────────────────────────
  {
    id: 'linkmatrix-selling-brief',
    title: '链接售卖企划提示词',
    kind: 'text',
    scene: 'link-planning',
    target_file: 'linkmatrix-selling-brief.txt',
    source_path: 'src/linkmatrix-selling-brief.js',
    pick: 'return',
    scope: 'prompt',
    anchor: '你是一名电商创意总监',
    output_schema: '逐链接 MARKETING_PLAN_V1 JSON',
    note: 'prompt(category,items,knowledge,businessTask,repairReasons) 返回的指令数组（源以 .filter(Boolean).join("\\n") 拼接）。',
  },
];

/** 未提取条目：源文件里定位不到或含无法还原的动态拼接时登记，不产出猜测文本 */
const NOT_EXTRACTED = [
  {
    id: 'product-fit-lab-fact-guard',
    reason:
      'labs/product-fit-lab/product-fit.js 内没有任何模型提示词字面量（只有 UI 渲染与后台消息收发）；事实识别与质检提示词实际位于 labs/image-prompt-lab/background.js，已提取为 image-fact-identification 与 image-style-refresh-qc。',
    source_file: 'labs/product-fit-lab/product-fit.js',
  },
  {
    id: 'image-creative-tools-scenes',
    reason:
      '广告图 / DIY / 买家秀 / 产品精修（labs/image-prompt-lab/creative-tools-contract.js）、风格焕新（style-refresh-contract.js）、裂变（viral-series-contract.js）、场景延展（scene-extension-contract.js）的场景提示词原文位于上述合同文件，不在本次来源清单内；按 E1 计划这些合同落点为 resources/ecommerce/contracts/*.json，需随合同一并提取。',
    source_file: 'labs/image-prompt-lab/creative-tools-contract.js',
  },
  {
    id: 'dynamic-values-not-guessed',
    reason:
      '所有依赖运行时载荷的动态槽位（JSON.stringify(link)/企划/词根数据、类目/时长/屏数、批次 JSON、契约字段等）一律按源表达式原样成段占位，未猜测取值；各条目 dynamic_slots 已列明槽位数量与源区间。',
    source_file: '(multiple)',
  },
];

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function lineOf(text, offset) {
  let line = 1;
  for (let i = 0; i < offset; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

/** JS 字符串字面量转义解码（与 tools/ecommerce-selftest.cjs 的反转义规则一致且更完整） */
function decodeJs(raw) {
  let out = '';
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (ch !== '\\') {
      out += ch;
      continue;
    }
    const next = raw[i + 1];
    i += 1;
    switch (next) {
      case 'n': out += '\n'; break;
      case 'r': out += '\r'; break;
      case 't': out += '\t'; break;
      case 'b': out += '\b'; break;
      case 'f': out += '\f'; break;
      case 'v': out += '\v'; break;
      case '0': out += '\0'; break;
      case 'x': {
        const hex = raw.slice(i + 1, i + 3);
        out += String.fromCharCode(parseInt(hex, 16));
        i += 2;
        break;
      }
      case 'u': {
        if (raw[i + 1] === '{') {
          const end = raw.indexOf('}', i + 1);
          out += String.fromCodePoint(parseInt(raw.slice(i + 2, end), 16));
          i = end;
        } else {
          const hex = raw.slice(i + 1, i + 5);
          out += String.fromCharCode(parseInt(hex, 16));
          i += 4;
        }
        break;
      }
      case undefined: out += '\\'; break;
      default: out += next;
    }
  }
  return out;
}

/** 这些转义在重组阶段由 join_separator 承担，故在片段边界处切分 */
const BOUNDARY_ESCAPES = new Set(['n', 'r', 't', 'b', 'f', 'v']);

/**
 * 主会话自测的反转义实现有两处局限：
 *   1) `\\(n|r|t|b|f|v)` 的查表键用的是整个匹配串（"\\n"）而非捕获组，故 \n 会被替换成
 *      字面量 "undefined"；因此片段文本里不得残留 \n 家族转义（由 join_separator 承担）。
 *   2) 只识别外层双引号，且 `\\"` → `"` 的替换发生在 `\\\\` → `\` 之前。
 * 为让「重组 == 落盘」严格成立，片段切分遵守：
 *   - 片段文本不得包含 \n 家族转义（切在转义处，转义字符本身不进任何片段）；
 *   - 片段文本不得以 \" 开头或结尾（否则自测的 \\" → " 顺序会与本脚本的解码产生差异）；
 *   - 片段的源区间不得包含未配对的外层引号（避免自测剥引号时多剥/少剥）。
 */
function isQuoteSensitive(rawText) {
  return rawText.startsWith('\\"') || rawText.endsWith('\\"');
}

function splitLiteralFragments(raw, baseOffset, out) {
  let segStart = 0;
  for (let i = 0; i < raw.length; i += 1) {
    if (raw[i] !== '\\') continue;
    const next = raw[i + 1];
    if (next === undefined) continue;
    if (!BOUNDARY_ESCAPES.has(next)) {
      i += 1; // 其余转义整体保留在片段内
      continue;
    }
    // 边界转义：结束当前片段（转义字符本身不进入任何片段，由 join_separator 承担）
    pushFragment(out, baseOffset + segStart, baseOffset + i, raw.slice(segStart, i));
    segStart = i + 2;
    i += 1;
  }
  pushFragment(out, baseOffset + segStart, baseOffset + raw.length, raw.slice(segStart));
}

function pushFragment(out, start, end, rawText) {
  if (end <= start) return;
  // 引号敏感片段：把首尾的 \" 单独拆出，避免重组阶段的反转义顺序差异
  if (isQuoteSensitive(rawText)) {
    let head = '';
    let tail = '';
    let body = rawText;
    if (body.startsWith('\\"')) {
      head = '\\"';
      body = body.slice(2);
    }
    if (body.endsWith('\\"')) {
      tail = '\\"';
      body = body.slice(0, -2);
    }
    if (head) out.push({ start, end: start + 2, text: decodeJs(head), raw: head });
    if (body) out.push({ start: start + head.length, end: end - tail.length, text: decodeJs(body), raw: body });
    if (tail) out.push({ start: end - 2, end, text: decodeJs(tail), raw: tail });
    return;
  }
  out.push({ start, end, text: decodeJs(rawText), raw: rawText });
}

function isInScope(node, scope) {
  if (!scope) return true;
  let p = node.parent;
  while (p) {
    if (ts.isFunctionDeclaration(p) && p.name && p.name.text === scope) return true;
    if (
      ts.isVariableDeclaration(p) &&
      ts.isIdentifier(p.name) &&
      p.name.text === scope &&
      p.initializer &&
      (ts.isFunctionExpression(p.initializer) || ts.isArrowFunction(p.initializer))
    ) {
      return true;
    }
    p = p.parent;
  }
  return false;
}

/**
 * 展开表达式：字面量 → 片段；动态表达式 → 原样占位片段。
 */
function expand(node, sf, out, dynamic, depth) {
  if (!node || depth > 32) return;
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    const start = node.getStart(sf) + 1;
    const end = node.getEnd() - 1;
    splitLiteralFragments(node.getText(sf).slice(1, -1), start, out);
    return;
  }
  if (ts.isTemplateExpression(node)) {
    // 模板串：整体取反引号内原文（含 ${...} 槽位），按边界转义切分
    const start = node.getStart(sf) + 1;
    const end = node.getEnd() - 1;
    splitLiteralFragments(node.getText(sf).slice(1, -1), start, out);
    return;
  }
  if (ts.isParenthesizedExpression(node)) {
    expand(node.expression, sf, out, dynamic, depth + 1);
    return;
  }
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    expand(node.left, sf, out, dynamic, depth + 1);
    expand(node.right, sf, out, dynamic, depth + 1);
    return;
  }
  if (ts.isArrayLiteralExpression(node)) {
    for (const el of node.elements) {
      if (ts.isOmittedExpression(el)) continue;
      expand(el, sf, out, dynamic, depth + 1);
    }
    return;
  }
  if (ts.isCallExpression(node)) {
    const callee = node.expression;
    if (ts.isPropertyAccessExpression(callee)) {
      const name = callee.name.text;
      if (name === 'join' || name === 'filter') {
        expand(callee.expression, sf, out, dynamic, depth + 1);
        return;
      }
      if (name === 'concat') {
        expand(callee.expression, sf, out, dynamic, depth + 1);
        for (const arg of node.arguments) expand(arg, sf, out, dynamic, depth + 1);
        return;
      }
    }
  }
  // 动态表达式：按源文原样成段占位（不猜测取值）
  const start = node.getStart(sf);
  const end = node.getEnd();
  const raw = node.getText(sf);
  out.push({ start, end, text: raw, raw, dynamic: true });
  dynamic.push({ char_offset: start, char_end: end, source: raw });
}

function findAnchorLiteral(sf, anchor, scope) {
  const hits = [];
  const visit = (node) => {
    if (
      (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) &&
      node.getText(sf).includes(anchor) &&
      isInScope(node, scope)
    ) {
      hits.push(node);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return hits;
}

function findAnchorArray(sf, anchor, scope) {
  const hits = [];
  const visit = (node) => {
    if (
      ts.isArrayLiteralExpression(node) &&
      node.getText(sf).includes(anchor) &&
      isInScope(node, scope)
    ) {
      hits.push(node);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return hits.filter((h) => !hits.some((other) => other !== h && isAncestor(other, h)));
}

function isAncestor(maybeAncestor, node) {
  let p = node.parent;
  while (p) {
    if (p === maybeAncestor) return true;
    p = p.parent;
  }
  return false;
}

function findFunctionReturn(sf, scope) {
  let fn = null;
  const visit = (node) => {
    if (ts.isFunctionDeclaration(node) && node.name && node.name.text === scope) fn = node;
    ts.forEachChild(node, visit);
  };
  visit(sf);
  if (!fn) throw new Error(`未找到函数 ${scope}`);
  let ret = null;
  const scan = (node) => {
    if (ts.isReturnStatement(node) && node.expression) ret = node.expression;
    ts.forEachChild(node, scan);
  };
  scan(fn);
  if (!ret) throw new Error(`函数 ${scope} 没有 return 表达式`);
  return ret;
}

function extractEntry(sf, fileText, entry) {
  const fragments = [];
  const dynamic = [];

  if (entry.pick === 'return') {
    const ret = findFunctionReturn(sf, entry.scope);
    if (!ret.getText(sf).includes(entry.anchor)) {
      throw new Error(`${entry.id}: 函数 ${entry.scope} 的 return 未包含锚点 "${entry.anchor}"`);
    }
    expand(ret, sf, fragments, dynamic, 0);
  } else if (entry.pick === 'array') {
    const hits = findAnchorArray(sf, entry.anchor, entry.scope);
    if (hits.length !== 1) {
      throw new Error(`${entry.id}: 期望唯一数组命中 "${entry.anchor}"，实际 ${hits.length} 个`);
    }
    expand(hits[0], sf, fragments, dynamic, 0);
  } else {
    const hits = findAnchorLiteral(sf, entry.anchor, entry.scope);
    if (hits.length !== 1) {
      throw new Error(`${entry.id}: 期望唯一字面量命中 "${entry.anchor}"，实际 ${hits.length} 个`);
    }
    expand(hits[0], sf, fragments, dynamic, 0);
  }

  const text = fragments.map((f) => f.text).join(JOIN_SEPARATOR);
  const start = fragments.length ? fragments[0].start : 0;
  const end = fragments.length ? fragments[fragments.length - 1].end : 0;

  return {
    text,
    fragments,
    dynamic,
    source_char_offset: start,
    source_line_start: lineOf(fileText, start),
    source_line_end: lineOf(fileText, Math.max(start, end - 1)),
  };
}

function main() {
  const fileCache = new Map();
  const readSource = (rel) => {
    if (fileCache.has(rel)) return fileCache.get(rel);
    const abs = path.join(SOURCE_ROOT, rel);
    if (!fs.existsSync(abs)) throw new Error(`源文件不存在: ${rel}`);
    const buf = fs.readFileSync(abs);
    const digest = sha256(buf);
    const expected = EXPECTED_SOURCE_SHA256[rel];
    if (!expected) throw new Error(`源文件未登记 sha256: ${rel}`);
    if (digest !== expected) {
      throw new Error(
        `源文件 sha256 不一致，已中止提取。\n  文件: ${rel}\n  期望: ${expected}\n  实际: ${digest}`
      );
    }
    const text = buf.toString('utf8');
    const sf = ts.createSourceFile(rel, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    const entry = { text, sf, sha256: digest };
    fileCache.set(rel, entry);
    return entry;
  };

  fs.mkdirSync(OUT_DIR, { recursive: true });

  const prompts = [];
  for (const entry of ENTRIES) {
    const src = readSource(entry.source_path);
    const extracted = extractEntry(src.sf, src.text, entry);
    const outPath = path.join(OUT_DIR, entry.target_file);
    const outBuf = Buffer.from(extracted.text, 'utf8');
    fs.writeFileSync(outPath, outBuf);

    const literalFragments = extracted.fragments.filter((f) => !f.dynamic);
    prompts.push({
      id: entry.id,
      title: entry.title,
      kind: entry.kind,
      scene: entry.scene,
      target_file: entry.target_file,
      source_path: entry.source_path,
      source_sha256: src.sha256,
      source_line_start: extracted.source_line_start,
      source_line_end: extracted.source_line_end,
      source_char_offset: extracted.source_char_offset,
      bytes: outBuf.length,
      sha256: sha256(outBuf),
      extraction:
        entry.pick === 'literal' && extracted.dynamic.length === 0 && literalFragments.length === 1
          ? 'literal'
          : 'template-reconstructed',
      output_schema: entry.output_schema,
      note: entry.note,
      join_separator: JOIN_SEPARATOR,
      strip: {
        prefix: 1,
        suffix: 1,
        applies_to: '每个源字符串字面量的外层引号（source_segments 只记引号内文本）',
      },
      reconstruction_note:
        '重组规则：按 source_segments 顺序取各片段原文 → 去掉片段外层引号（片段本身已不含引号）→ ' +
        '反转义（\\n/\\r/\\t/\\b/\\f/\\v 由 join_separator 提供换行，其余转义就地解码）→ ' +
        '按 join_separator 拼接 → 应逐字等于落盘 .txt。动态槽位以源表达式原样成段，未猜测取值。',
      skipped_dynamic_elements: extracted.dynamic.length,
      dynamic_slots: extracted.dynamic,
      source_segments: extracted.fragments.map((f) => ({
        char_offset: f.start,
        char_end: f.end,
        source: f.raw,
        dynamic: !!f.dynamic,
      })),
    });
  }

  const index = {
    version: '1.1.0',
    generated_by: 'tools/ecommerce/extract-prompts.cjs',
    source_root: 'reports/shaozhuang-rea/ext-src/shaozhuang-ai-2.3.14',
    encoding: 'UTF-8 无 BOM；.txt 为源文件字符串字面量按 JS 转义规则解码后的逐字文本（\\n 为真实换行）。',
    notes: [
      'source_segments 给出该提示词在源文件中的字符偏移区间与原文；按 join_separator 拼接即可逐字还原 .txt。',
      'sha256 为落盘 .txt 字节的 sha256；source_sha256 为源文件字节的 sha256。',
      '动态槽位（运行时取值）按源表达式原样成段占位，未猜测取值，位置见 dynamic_slots。',
    ],
    prompts,
    not_extracted: NOT_EXTRACTED,
  };

  fs.writeFileSync(path.join(OUT_DIR, 'index.json'), JSON.stringify(index, null, 2) + '\n', 'utf8');

  const bytes = prompts.reduce((sum, p) => sum + p.bytes, 0);
  const slots = prompts.reduce((sum, p) => sum + p.dynamic_slots.length, 0);
  console.log(
    `已提取 ${prompts.length} 条提示词 → ${path.relative(REPO_ROOT, OUT_DIR)}（合计 ${bytes} 字节，` +
      `动态占位槽位 ${slots} 处）；未提取登记 ${NOT_EXTRACTED.length} 条。`
  );
}

try {
  main();
} catch (err) {
  console.error('提取失败：' + err.message);
  process.exit(1);
}
